// Isolated world. Mounts the transcript card into YouTube's right column (#secondary).
(function () {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  let reqSeq = 0;
  let panel = null;
  let segments = [];
  let expanded = false;
  let lastVideo = null;
  let loadToken = 0; // guards against stale async results

  // ---- messaging with MAIN-world inject.js ----------------------------------
  function getTracks() {
    return new Promise((resolve) => {
      const reqId = ++reqSeq;
      const onMsg = (e) => {
        if (e.source !== window || e.data?.__ytt !== 'res' || e.data.reqId !== reqId) return;
        window.removeEventListener('message', onMsg);
        resolve({ videoId: e.data.videoId, pot: e.data.pot, apiKey: e.data.apiKey, tracks: e.data.tracks || [] });
      };
      window.addEventListener('message', onMsg);
      window.postMessage({ __ytt: 'req', reqId }, '*');
      setTimeout(() => { window.removeEventListener('message', onMsg); resolve({ tracks: [] }); }, 3000);
    });
  }

  // Segments intercepted from YouTube's own get_transcript / timedtext requests.
  window.addEventListener('message', (e) => {
    if (e.source !== window || e.data?.__ytt !== 'segments') return;
    if (e.data.videoId && currentVideoId() && e.data.videoId !== currentVideoId()) return;
    if (!Array.isArray(e.data.segments) || !e.data.segments.length) return;
    if (segments.length && expanded) return; // already have a good render
    segments = finalize(e.data.segments);
    renderSegments();
    closeNativePanel();
  });

  // Hide YouTube's native transcript panel (we render our own card instead).
  function closeNativePanel() {
    document.querySelector('ytd-engagement-panel-section-list-renderer[visibility="ENGAGEMENT_PANEL_VISIBILITY_EXPANDED"][target-id*="transcript"] #visibility-button button')?.click();
  }

  const currentVideoId = () => { try { return new URL(location.href).searchParams.get('v'); } catch { return null; } };
  const isWatch = () => location.pathname === '/watch' && currentVideoId();
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  function dedupe(arr) {
    const seen = new Set(); const out = [];
    for (const s of arr) { const k = Math.round(s.start) + '|' + s.text; if (!seen.has(k)) { seen.add(k); out.push(s); } }
    return out.sort((a, b) => a.start - b.start);
  }

  // Merge tiny per-caption segments into readable blocks (~one phrase each),
  // keeping the first segment's timecode for click-to-seek.
  const GROUP_SECONDS = 12;
  const GROUP_MAXCHARS = 260;
  function group(arr) {
    const out = [];
    let cur = null;
    for (const s of arr) {
      if (!cur) { cur = { start: s.start, text: s.text }; continue; }
      const tooLong = (s.start - cur.start) >= GROUP_SECONDS || (cur.text.length + s.text.length) > GROUP_MAXCHARS;
      const sentenceEnd = /[.!?…]$/.test(cur.text) && (s.start - cur.start) >= 4;
      if (tooLong || sentenceEnd) { out.push(cur); cur = { start: s.start, text: s.text }; }
      else { cur.text += ' ' + s.text; }
    }
    if (cur) out.push(cur);
    return out;
  }

  const finalize = (arr) => group(dedupe(arr));

  // ---- transcript acquisition -----------------------------------------------
  // InnerTube mobile clients return caption baseUrls that work WITHOUT a pot token
  // and WITHOUT login. We cascade clients for resilience: per yt-dlp, ANDROID_VR and
  // TV have never been gated behind a subs pot, so they are the safest primaries;
  // ANDROID / IOS are kept as further fallbacks.
  const INNERTUBE_CLIENTS = [
    { clientName: 'ANDROID_VR', clientVersion: '1.60.19', androidSdkVersion: 32,
      userAgent: 'com.google.android.apps.youtube.vr.oculus/1.60.19 (Linux; U; Android 12L; eureka-user Build/SQ3A.220605.009.A1) gzip' },
    { clientName: 'ANDROID', clientVersion: '20.10.38', androidSdkVersion: 30,
      userAgent: 'com.google.android.youtube/20.10.38 (Linux; U; Android 11) gzip' },
    { clientName: 'IOS', clientVersion: '20.10.4', deviceModel: 'iPhone16,2',
      userAgent: 'com.google.ios.youtube/20.10.4 (iPhone16,2; U; CPU iOS 18_3_2 like Mac OS X)' },
  ];

  async function fetchInnertube(videoId, apiKey, preferLang) {
    const url = 'https://www.youtube.com/youtubei/v1/player' + (apiKey ? '?key=' + apiKey : '');
    const hl = (navigator.language || 'en').slice(0, 2);
    let lastErr;
    for (const client of INNERTUBE_CLIENTS) {
      try {
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ context: { client: { ...client, hl, gl: 'US' } }, videoId }),
        });
        const j = await res.json();
        const list = j?.captions?.playerCaptionsTracklistRenderer?.captionTracks || [];
        if (!list.length) { lastErr = new Error('no tracks (' + client.clientName + ')'); continue; }
        const isAsr = (t) => (t.kind || '') === 'asr' || (t.vssId || '').startsWith('a.');
        const track =
          (preferLang && list.find((t) => t.languageCode === preferLang && !isAsr(t))) ||
          list.find((t) => !isAsr(t)) ||
          (preferLang && list.find((t) => t.languageCode === preferLang)) ||
          list[0];
        let h = track.baseUrl.replace(/[&?]fmt=[^&]*/g, '');
        h += (h.includes('?') ? '&' : '?') + 'fmt=json3';
        const cr = await fetch(h, { credentials: 'include' });
        const txt = await cr.text();
        const segs = (JSON.parse(txt).events || [])
          .filter((ev) => ev.segs)
          .map((ev) => ({ start: (ev.tStartMs || 0) / 1000, text: ev.segs.map((s) => s.utf8 || '').join('').replace(/\n/g, ' ').trim() }))
          .filter((s) => s.text);
        if (!segs.length) { lastErr = new Error('empty (' + client.clientName + ')'); continue; }
        return segs;
      } catch (e) { lastErr = e; }
    }
    throw lastErr || new Error('innertube failed');
  }

  async function fetchTimedtext(track, pot) {
    let url = track.baseUrl + (track.baseUrl.includes('fmt=') ? '' : '&fmt=json3');
    if (pot && !/[?&]pot=/.test(url)) url += `&potc=1&pot=${encodeURIComponent(pot)}&c=WEB`;
    const res = await fetch(url, { credentials: 'include' });
    const body = await res.text();
    if (!body.trim()) throw new Error('empty');
    const doc = body.trim().startsWith('{')
      ? (JSON.parse(body).events || []).filter((ev) => ev.segs).map((ev) => ({ start: (ev.tStartMs || 0) / 1000, text: ev.segs.map((s) => s.utf8 || '').join('').replace(/\n/g, ' ').trim() })).filter((s) => s.text)
      : [...new DOMParser().parseFromString(body, 'text/xml').querySelectorAll('text')].map((n) => { const ta = document.createElement('textarea'); ta.innerHTML = n.textContent || ''; return { start: parseFloat(n.getAttribute('start') || '0'), text: ta.value.replace(/\s+/g, ' ').trim() }; }).filter((s) => s.text);
    if (!doc.length) throw new Error('empty');
    return doc;
  }

  // Open YouTube's native transcript panel — this makes YouTube issue an
  // authenticated get_transcript request that inject.js intercepts for us.
  async function triggerNativePanel() {
    if (document.querySelector('ytd-transcript-segment-renderer')) return scrapePanel();
    $('#expand')?.click(); await sleep(300);
    const btn = [...document.querySelectorAll('button, ytd-button-renderer')]
      .find((b) => /^afficher la transcription|^show transcript/i.test((b.getAttribute('aria-label') || b.textContent || '').trim()));
    if (btn) btn.click();
    // Wait for either intercepted segments (handled by listener) or native DOM nodes.
    for (let i = 0; i < 24 && !segments.length; i++) {
      await sleep(250);
      if (document.querySelector('ytd-transcript-segment-renderer')) return scrapePanel();
    }
    return segments.length ? segments : null;
  }

  function scrapePanel() {
    const nodes = document.querySelectorAll('ytd-transcript-segment-renderer');
    const out = [...nodes].map((n) => {
      const ts = ($('.segment-timestamp', n)?.textContent || '0:00').trim();
      const text = ($('.segment-text', n)?.textContent || '').replace(/\s+/g, ' ').trim();
      return { start: tsToSec(ts), text };
    }).filter((s) => s.text);
    // hide the native panel again
    document.querySelector('ytd-engagement-panel-section-list-renderer[visibility="ENGAGEMENT_PANEL_VISIBILITY_EXPANDED"] #visibility-button button')?.click();
    return out;
  }

  async function load() {
    if (!panel) return;
    const token = ++loadToken;
    segments = [];
    setStatus('Chargement…', true);

    const { tracks, pot, apiKey } = await getTracks();
    if (token !== loadToken) return;
    const videoId = currentVideoId();
    const preferLang = tracks.length ? pickOriginalTrack(tracks).lang : undefined;

    // 1) InnerTube mobile clients (ANDROID_VR → ANDROID → IOS) — pot-free.
    try {
      const segs = await fetchInnertube(videoId, apiKey, preferLang);
      if (token !== loadToken) return;
      segments = finalize(segs); renderSegments(); return;
    } catch { /* fall through */ }

    // 2) Direct caption fetch (works when a valid pot was captured).
    if (tracks.length) {
      try {
        const segs = await fetchTimedtext(pickOriginalTrack(tracks), pot);
        if (token !== loadToken) return;
        segments = finalize(segs); renderSegments(); return;
      } catch { /* fall through */ }
    }
    // 3) Provoke YouTube's authenticated request + intercept (pot-proof).
    try {
      const segs = await triggerNativePanel();
      if (token !== loadToken) return;
      if (segs && segs.length) { segments = finalize(segs); renderSegments(); return; }
    } catch { /* fall through */ }

    if (token !== loadToken) return;
    if (!segments.length) setStatus('Transcription indisponible pour cette vidéo.');
  }

  // Original-language track = first non-ASR; else first track.
  function pickOriginalTrack(list) {
    return list.find((t) => !t.kind) || list[0];
  }

  // ---- UI --------------------------------------------------------------------
  function buildPanel() {
    panel = document.createElement('div');
    panel.id = 'ytt-card';
    panel.innerHTML = `
      <div id="ytt-head">
        <span class="ytt-logo">▦</span>
        <span id="ytt-title">Transcription</span>
        <span id="ytt-meta"></span>
      </div>
      <button id="ytt-copy"><span class="ytt-ci">⧉</span> Copier la transcription</button>
      <button id="ytt-toggle"><span id="ytt-chev">▾</span> <span id="ytt-toggle-lbl">Afficher la transcription</span></button>
      <div id="ytt-status"></div>
      <div id="ytt-body"></div>`;
    $('#ytt-copy', panel).onclick = copyAll;
    $('#ytt-toggle', panel).onclick = toggleExpand;
    return panel;
  }

  function mount() {
    if (!isWatch()) return false;
    const host = $('#secondary-inner') || $('#secondary');
    if (!host) return false;
    if (panel && host.contains(panel)) return true;
    if (!panel) buildPanel();
    host.insertBefore(panel, host.firstChild);
    return true;
  }

  function renderSegments() {
    if (!panel) return;
    setStatus('');
    $('#ytt-meta', panel).textContent = segments.length ? `${segments.length} lignes` : '';
    const body = $('#ytt-body', panel);
    body.innerHTML = '';
    const frag = document.createDocumentFragment();
    for (const s of segments) {
      const row = document.createElement('div');
      row.className = 'ytt-seg';
      row.innerHTML = `<a class="ytt-t">${fmtTime(s.start)}</a><span class="ytt-x"></span>`;
      row.querySelector('.ytt-x').textContent = s.text;
      row.onclick = () => seek(s.start);
      frag.appendChild(row);
    }
    body.appendChild(frag);
  }

  function toggleExpand() {
    expanded = !expanded;
    panel.classList.toggle('ytt-expanded', expanded);
    $('#ytt-chev', panel).textContent = expanded ? '▴' : '▾';
    $('#ytt-toggle-lbl', panel).textContent = expanded ? 'Masquer la transcription' : 'Afficher la transcription';
  }

  function copyAll() {
    if (!segments.length) return;
    navigator.clipboard.writeText(asText()).then(() => {
      const b = $('#ytt-copy', panel);
      b.classList.add('ytt-ok');
      const lbl = b.querySelector('.ytt-ci'); const old = lbl.textContent; lbl.textContent = '✓';
      setTimeout(() => { b.classList.remove('ytt-ok'); lbl.textContent = old; }, 1200);
    });
  }

  const asText = () => segments.map((s) => `[${fmtTime(s.start)}] ${s.text}`).join('\n');

  function seek(sec) { const v = document.querySelector('video'); if (v) { v.currentTime = sec; v.play?.(); } }

  function setStatus(msg, loading) {
    if (!panel) return;
    const el = $('#ytt-status', panel);
    el.textContent = msg || '';
    el.classList.toggle('ytt-loading', !!loading);
    el.style.display = msg ? '' : 'none';
  }

  function fmtTime(sec) {
    sec = Math.max(0, Math.floor(sec));
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s).padStart(2, '0');
  }
  function tsToSec(ts) { const p = ts.split(':').map(Number); return p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p[0] * 60 + p[1]; }

  // ---- lifecycle (YouTube SPA) ----------------------------------------------
  async function ensure() {
    if (!isWatch()) { if (panel) { panel.remove(); panel = null; lastVideo = null; } return; }
    let ok = mount();
    for (let i = 0; i < 20 && !ok; i++) { await sleep(250); ok = mount(); }
    if (!ok) return;
    const v = currentVideoId();
    if (v !== lastVideo) { lastVideo = v; expanded = false; panel.classList.remove('ytt-expanded'); load(); }
  }

  chrome.runtime.onMessage.addListener((m) => { if (m.type === 'YTT_TOGGLE') { if (!panel) ensure(); else toggleExpand(); } });

  window.addEventListener('yt-navigate-finish', ensure);
  document.addEventListener('yt-navigate-finish', ensure);
  window.addEventListener('load', ensure);
  ensure();
})();
