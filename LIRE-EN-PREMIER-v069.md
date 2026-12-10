# v0.6.9 — Menu homogène et illustrations individuelles

Livraison complète sources + dist, basée sur v0.6.8. **Aucun déploiement, push Git, changement DNS ou écriture D1 distante réalisé.**

## Modifications

- Découpe des cinq planches JPEG fournies en **20 illustrations individuelles** : esthétique, laser, enfant, chirurgie et FAQ/contact. Conversion WebP, dimensions explicites, cache fingerprinté et chargement différé. Aucune régénération des illustrations.
- Quatre illustrations dans les sections pertinentes de chaque page esthétique, laser, pédiatrie, chirurgie, FAQ et contact, en français et en arabe. Les visuels FAQ/contact sont réutilisés, sans fichiers en double.
- Texte médical et hiérarchie des titres conservés : insertion décorative adjacente aux passages correspondants. Les images ont un texte alternatif vide pour éviter de répéter le titre voisin aux lecteurs d’écran.
- Menu à neuf rubriques avec icônes, sous forme de **barre blanche unique sur grand écran à partir de 1360 px**, comme la référence. Rubrique active vert foncé, identité, recherche, langue, accès professionnel, informations et réseaux sociaux conservés.
- Mise en page tablette adaptée ; menu dépliant sur mobile. Même composant et même habillage pour accueil, services, articles, index conseils et pages légales FR/AR.
- Illustrations historiques des six guides, footer sauge/crème, textes, URL, métadonnées et fonctions v068 conservés.

## Fichiers

- `shared/section-illustrations.js` : association des illustrations aux paragraphes/sections FR/AR ; utilisée aussi par le rendu Worker.
- `src/assets/illustration-*.webp` : vingt découpes individuelles.
- `public/img/content/` : assets fingerprintés générés au build.
- `src/styles.css` et `shared/public-chrome.css` : menu responsive et habillage.
- `shared/public-chrome.generated.js` : généré au build à partir du vrai menu et du footer de l’accueil ; ne pas modifier manuellement.
- `content-sources/illustrations-v069/` : originaux privés et référence visuelle du menu, hors `dist`.
- `docs/ILLUSTRATIONS-v069.json` : provenance, coordonnées de découpe et empreintes.
- `docs/previews-v069/` : captures navigateur locales, dont `apercu-menu-article.png` et `apercu-laser-illustrations.png`.

## Installation, Git et Cloudflare

Node 24 conseillé. Sources et configuration Worker complets, CI Git sans déploiement automatique. Le ZIP inclut `dist/`, mais Git le reconstruit.

```sh
npm ci
npm test
npm run build:production
npm run seo:check
npm run check:worker
npm run test:integration
npm run test:clinical
```

La construction production cible `https://dermatologue-tanger.com`. Le Worker existant et ses bindings sont nécessaires pour l’administration et les demandes de rendez-vous ; ne pas utiliser un hébergement statique seul pour ces fonctions. Les configurations historiques sont conservées. Toute publication future doit être décidée séparément par le cabinet, après vérification du Worker cible et de ses paramètres existants.

**Aucune migration D1 nécessaire. Ne pas lancer db:remote ou une application globale des migrations. Ne pas rejouer 0001–0004 ; état distant de 0005 non vérifié.** Aucun changement DNS ou Access nécessaire pour ce correctif visuel. CSP stricte conservée en Report-Only.

Les six pages légales restent noindex et hors sitemap. Aucune date de relecture médicale, référence CNDP, qualification ou note d’avis inventée.

## Recette

- **104 tests automatisés : PASS.**
- **30 pages distinctes servies en HTTP depuis dist : PASS**, titres, langue/RTL, H1, empreintes et octets disque ; chemins inconnus FR/AR : 404.
- **52 cas Chromium : PASS** sur 1440, 1366, 768 et 390 px. Contrôles du menu neuf rubriques, images chargées, recherche, langue et version mobile ; aucune erreur JavaScript de page ni débordement horizontal détecté. Vérification de la barre sur une seule ligne aux largeurs desktop testées.
- Quatre illustrations présentes sur chacune des douze pages FR/AR ciblées ; test vérifiant que leur suppression redonne exactement le HTML médical source.
- Agenda et clinique sur SQLite de test : PASS.
- Compilation Worker à blanc : PASS ; aucun déploiement.
- SEO : 38 pages contrôlées, 32 URL au sitemap, aucun blocage.
- Audit de 1359 liens : aucun lien sans nom accessible.

Rapports : `docs/STATIC-HTTP-v069.json`, `BROWSER-v069.json`, `RELEASE-v069.json`, `PRESERVATION-v069.json`, `VERIFICATION-ARCHIVE-v069.json`, et journaux `docs/recette-v069/`.

Les avertissements existants sur la taille HTML des accueils FR/AR et les sources/dates de relecture de certains guides restent documentés. Les contrôles navigateur sont locaux, pas une validation du domaine public, d’Access ou de Turnstile distant. Aucun classement SEO garanti.

Pour reproduire la recette navigateur optionnelle : installer Playwright et Chromium localement (`npm install --no-save --package-lock=false playwright`, puis `npx playwright install --with-deps chromium`), servir `dist/` sur le port 8118 et lancer `node scripts/browser-v069.mjs`. Cela n’est pas nécessaire pour les tests habituels et ne fait pas partie des dépendances de production.

Les notices précédentes sont conservées dans `docs/historique/`. Ne publier ni les sources du projet ni les notes privées : les assets publics proviennent uniquement de `dist/` et le Worker assure les API.
