# YT Transcript

Extension Chrome (Manifest V3) qui affiche la transcription des vidéos YouTube dans une carte ancrée à droite de la vidéo (colonne `#secondary`).

- Gros bouton **Copier la transcription**
- **Afficher / Masquer** la transcription (repliée par défaut)
- Timecodes cliquables (saut dans la vidéo), heures gérées (`1:02:05`)
- Langue originale de la vidéo (pas de traduction, pas de recherche)

## Installation (extension non empaquetée)

1. Ouvre `chrome://extensions`
2. Active **Mode développeur** (coin haut-droit)
3. **Charger l'extension non empaquetée** → sélectionne le dossier `D:\Documents\DEV\YTranscript`
4. Ouvre une vidéo `https://www.youtube.com/watch?v=...` (connecté à ton compte)

La carte apparaît en haut de la colonne de droite. Clic sur l'icône de la barre d'outils = replier/déplier.

## Comment ça marche

Le client **WEB** de YouTube exige désormais un token `pot` (proof-of-origin) pour
`timedtext`, et `get_transcript` exige une session connectée. Du coup un fetch direct des
caption tracks WEB renvoie une réponse vide (200, `content-length: 0`).

**Astuce clé : le client InnerTube `ANDROID`** renvoie des `baseUrl` de sous-titres qui
fonctionnent **sans token `pot` et sans connexion**. C'est la méthode principale.

- `src/content.js` (monde ISOLATED) : monte la carte, et pour charger la transcription :
  1. POST `youtubei/v1/player` avec `clientName:"ANDROID"` → `captionTracks` → fetch
     `baseUrl&fmt=json3` (pot-free, marche déconnecté). Voie principale.
  2. fetch direct du caption track WEB (avec `pot` capturé) — voie de secours
  3. ouvre le panneau natif de YouTube → YouTube émet un `get_transcript` signé → intercepté
  4. fallback : scrape du panneau natif (`ytd-transcript-segment-renderer`)
- `src/inject.js` (monde MAIN, `document_start`) : expose les données page (caption tracks,
  clé API, `pot`) et **intercepte les requêtes authentifiées de YouTube** (monkeypatch
  `fetch` + `XMLHttpRequest` sur `get_transcript`/`timedtext`) pour la voie 3.
- `src/background.js` : clic sur l'icône → toggle de la carte.

## Fichiers

```
manifest.json
src/inject.js       interception réseau + données page (MAIN world)
src/content.js      UI carte + orchestration (ISOLATED world)
src/content.css     style de la carte
src/background.js    toggle via icône toolbar
icons/              16/48/128
```

## Si ça ne charge pas

- Vérifie que tu es **connecté** à YouTube (déconnecté, YouTube bloque les transcriptions).
- La vidéo doit avoir une transcription (bouton "Afficher la transcription" dans la description).
- `chrome://extensions` → bouton **Actualiser** sur l'extension après toute modif.
