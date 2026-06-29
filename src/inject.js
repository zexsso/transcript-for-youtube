// MAIN world, document_start. Two jobs:
//  1. Expose page-internal data (caption tracks, latest pot token) on request.
//  2. Intercept YouTube's OWN authenticated requests (get_transcript / timedtext)
//     and forward the parsed transcript to the content script. This sidesteps the
//     "pot" (proof-of-origin) requirement because YouTube makes the signed request.
(function () {
  'use strict';

  let latestPot = null; // harvested from any timedtext URL YouTube fetches

  function post(type, payload) { window.postMessage({ __ytt: type, ...payload }, '*'); }

  function currentVideoId() {
    try { return new URL(location.href).searchParams.get('v'); } catch { return null; }
  }

  function tracksFromPlayerResponse() {
    const pr = window.ytInitialPlayerResponse;
    const list = pr?.captions?.playerCaptionsTracklistRenderer?.captionTracks;
    return {
      videoId: pr?.videoDetails?.videoId || currentVideoId(),
      pot: latestPot,
      apiKey: window.ytcfg?.data_?.INNERTUBE_API_KEY || null,
      defaultAudio: pr?.captions?.playerCaptionsTracklistRenderer?.audioTracks?.[0]?.defaultCaptionTrackIndex,
      tracks: Array.isArray(list) ? list.map((t) => ({
        baseUrl: t.baseUrl,
        lang: t.languageCode,
        kind: t.kind || '',
      })) : [],
    };
  }

  // ---- response parsers ------------------------------------------------------
  function fromGetTranscript(json) {
    const segs = [];
    (function walk(o) {
      if (!o || typeof o !== 'object') return;
      if (o.transcriptSegmentRenderer) {
        const r = o.transcriptSegmentRenderer;
        const text = (r.snippet?.runs || []).map((x) => x.text).join('').replace(/\s+/g, ' ').trim();
        if (text) segs.push({ start: (+r.startMs || 0) / 1000, text });
        return;
      }
      for (const k in o) walk(o[k]);
    })(json);
    return segs;
  }

  function fromJson3(json) {
    const out = [];
    for (const ev of json.events || []) {
      if (!ev.segs) continue;
      const text = ev.segs.map((s) => s.utf8 || '').join('').replace(/\n/g, ' ').trim();
      if (text) out.push({ start: (ev.tStartMs || 0) / 1000, text });
    }
    return out;
  }

  function fromXml(xml) {
    const doc = new DOMParser().parseFromString(xml, 'text/xml');
    const ta = document.createElement('textarea');
    return [...doc.querySelectorAll('text')].map((n) => {
      ta.innerHTML = n.textContent || '';
      return { start: parseFloat(n.getAttribute('start') || '0'), text: ta.value.replace(/\s+/g, ' ').trim() };
    }).filter((s) => s.text);
  }

  function handleTimedtext(url, body) {
    try {
      const u = new URL(url, location.origin);
      const pot = u.searchParams.get('pot');
      if (pot) latestPot = pot;
      if (!body || !body.trim()) return;
      const segs = body.trim().startsWith('{') ? fromJson3(JSON.parse(body)) : fromXml(body);
      if (segs.length) post('segments', { source: 'timedtext', videoId: u.searchParams.get('v'), segments: segs });
    } catch { /* ignore */ }
  }

  function handleTranscript(json) {
    const segs = fromGetTranscript(json);
    if (segs.length) post('segments', { source: 'get_transcript', videoId: currentVideoId(), segments: segs });
  }

  // Harvest the pot YouTube minted itself (player responses carry it under
  // serviceIntegrityDimensions.poToken) so we can reuse it for caption fetches.
  function handlePlayer(json) {
    try {
      const pot = json?.serviceIntegrityDimensions?.poToken ||
        json?.streamingData?.serviceIntegrityDimensions?.poToken;
      if (pot) latestPot = pot;
    } catch { /* ignore */ }
  }

  // ---- network interception --------------------------------------------------
  const origFetch = window.fetch;
  window.fetch = function (...args) {
    const p = origFetch.apply(this, args);
    try {
      const url = (typeof args[0] === 'string' ? args[0] : args[0]?.url) || '';
      if (/\/youtubei\/v1\/get_transcript/.test(url)) p.then((r) => r.clone().json().then(handleTranscript).catch(() => {}));
      else if (/\/youtubei\/v1\/player/.test(url)) p.then((r) => r.clone().json().then(handlePlayer).catch(() => {}));
      else if (/\/api\/timedtext/.test(url)) p.then((r) => r.clone().text().then((t) => handleTimedtext(url, t)).catch(() => {}));
    } catch { /* ignore */ }
    return p;
  };

  const XOpen = XMLHttpRequest.prototype.open;
  const XSend = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function (m, url, ...rest) { this.__yttUrl = url; return XOpen.call(this, m, url, ...rest); };
  XMLHttpRequest.prototype.send = function (...a) {
    const url = this.__yttUrl || '';
    if (/\/youtubei\/v1\/get_transcript|\/youtubei\/v1\/player|\/api\/timedtext/.test(url)) {
      this.addEventListener('load', () => {
        try {
          const txt = this.responseText || '';
          if (/get_transcript/.test(url)) handleTranscript(JSON.parse(txt));
          else if (/\/player/.test(url)) handlePlayer(JSON.parse(txt));
          else handleTimedtext(url, txt);
        } catch { /* ignore */ }
      });
    }
    return XSend.apply(this, a);
  };

  // ---- requests from content script -----------------------------------------
  window.addEventListener('message', (e) => {
    if (e.source !== window || !e.data || e.data.__ytt !== 'req') return;
    post('res', { reqId: e.data.reqId, ...tracksFromPlayerResponse() });
  });
})();
