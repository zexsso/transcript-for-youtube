# Chrome Web Store — fiche & checklist

Tout le texte à coller dans le Developer Console + ce qu'il faut pour passer la review.

## Identité

- **Nom** (≤45 car.) : `Transcript for YouTube`
- **Résumé court** (≤132 car.) :
  `Affiche la transcription des vidéos YouTube dans une carte intégrée. Timecodes cliquables, copie en un clic.`
- **Catégorie** : Productivité (Productivity)
- **Langue** : Français (ajouter Anglais si tu traduis)

## Description détaillée (à coller)

```
Transcript for YouTube ajoute une carte de transcription directement dans la page
de la vidéo YouTube, à droite, qui s'intègre au design de YouTube (thème clair/sombre).

Fonctions :
• Transcription complète dans la langue d'origine de la vidéo
• Timecodes cliquables : un clic saute à ce moment de la vidéo
• Bouton « Copier la transcription » en un clic
• Affichage repliable pour ne pas encombrer la page
• Aucun compte, aucune inscription, 100 % gratuit

Confidentialité : aucune donnée collectée. L'extension fonctionne uniquement sur
youtube.com et récupère la transcription directement depuis YouTube. Rien n'est
envoyé à un serveur tiers.
```

## Objectif unique (Single purpose — champ obligatoire)

```
Afficher la transcription de la vidéo YouTube en cours et permettre de la copier.
```

## Justification des permissions (champ obligatoire)

- **activeTab** :
  ```
  Utilisé uniquement au clic sur l'icône de l'extension pour détecter si l'onglet
  actif est une page YouTube et afficher/replier la transcription.
  ```
- **Host permission `https://www.youtube.com/*`** :
  ```
  Nécessaire pour injecter l'interface de transcription dans la page YouTube et
  récupérer la transcription depuis les serveurs de YouTube. L'extension ne
  s'exécute sur aucun autre site.
  ```
- **Remote code** : Non. Tout le code est inclus dans le paquet, aucun script distant.

## Confidentialité (onglet Privacy — déclarations data)

Cocher **« I do not collect or use ... »** pour toutes les catégories. Résumé :
- Ne collecte AUCUNE donnée utilisateur.
- Ne vend pas de données, pas d'usage hors objectif, pas de credit scoring.
- **Privacy policy URL** : (obligatoire) → héberge `store/privacy-policy.html` et colle l'URL.

## Assets visuels

- **Icône 128×128** : `icons/icon128.png` ✓
- **Capture d'écran** (≥1, 1280×800 ou 640×400) : `store/screenshot-1280x800.png` ✓
- (Optionnel) petite/grande vignette promo — pas obligatoire.

## Où héberger la privacy policy (URL publique requise)

Option simple et gratuite :
1. GitHub Pages : push le repo, active Pages, l'URL devient
   `https://<user>.github.io/<repo>/store/privacy-policy.html`
2. Ou un Gist public / Google Sites / Notion page publique avec le même contenu.

## Checklist anti-rejet

- [x] Permissions minimales (`activeTab` + host youtube uniquement)
- [x] Pas de permission inutilisée (`storage`/`scripting` retirées)
- [x] Pas de code distant
- [x] Zip propre (sans `ui/`, `.mcp.json`, `memory/`, `node_modules`)
- [ ] Privacy policy hébergée + URL renseignée
- [ ] 1 capture 1280×800 uploadée
- [ ] Single purpose + justifs permissions remplies
- [ ] Nom n'usurpe pas la marque YouTube (« for YouTube » = OK, ne pas mettre le logo YouTube)
```
```

## Le paquet à uploader

`store/transcript-for-youtube-v1.0.0.zip` (généré). Contenu : `manifest.json`, `src/`, `icons/`.
