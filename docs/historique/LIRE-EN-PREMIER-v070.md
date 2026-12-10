# v0.7.0 — Grilles illustrées et fenêtres de lecture

Archive complète, sources et dist, issue de v069. Aucun déploiement, push Git, changement DNS ou écriture D1 distante.

## Résultat
- Les quatre pages pédiatrie, lasers, chirurgie et esthétique présentent chacune six cartes, dans la grille de l’index conseils.
- Clic : lecture interne dans une fenêtre native accessible, fond assombri, transition douce, fermeture, défilement interne si nécessaire, focus clavier, Échap, restauration du focus et respect du réglage « réduire les animations ».
- L’adresse change sans rechargement. Précédent/suivant restaure la lecture. Exemple : `/dermatologie-pediatrique-tanger/nourrisson-eczema/`.
- 24 rubriques, soit 48 adresses FR/AR pré-générées : les liens directs et le rechargement fonctionnent sur les fichiers statiques, sans routage de type SPA. Sans JavaScript, les cartes restent de vrais liens vers une fenêtre ouverte et lisible, avec un lien de retour.
- Identifiants en minuscules ASCII et barre finale. La casse de l’exemple utilisateur n’est pas une URL supplémentaire publiée.
- Même menu horizontal blanc à neuf rubriques, menu mobile, footer, images et textes médicaux conservés. Le choix de langue suit la rubrique actuellement ouverte.

## Choix SEO
Les quatre pages principales restent indexables et présentes au sitemap. Les adresses de lecture contiennent le même hub et ses contenus ; elles sont donc `noindex, follow`, sans canonical ni hreflang, et exclues du sitemap pour éviter une multiplication de pages dupliquées. Elles restent partageables. Il ne s’agit pas de nouveaux articles médicaux rédigés ni de nouvelles illustrations.

## Fichiers clés
- `shared/service-chapters.js` : titres des cartes, adresses stables et découpage des textes existants sans perte.
- `shared/seo-layout.js` : rendu commun du hub et des lectures directes.
- `src/service-popups.js` : amélioration progressive, historique et gestion du clavier.
- `src/legal.jsx`, `src/SiteHeader.jsx`, `shared/navigation-state.js` : initialisation et langue/menu sur les liens internes.
- `shared/public-chrome.css` : grille et fenêtres responsive.
- `scripts/build-content.mjs` : génération des 48 adresses de lecture en plus des pages historiques.
- `tests/service-chapters-v070.test.mjs`, `scripts/browser-v070.mjs` : non-régression et recette navigateur.

## Vérifications
- Build production avec Node 24 : PASS.
- 106 tests unitaires : PASS.
- HTTP statique : 78 pages distinctes, titres/langues/RTL et empreintes identiques au disque ; lectures directes et rubriques inconnues 404 : PASS.
- 81 scénarios Chromium : 1440, 1366, 768 et 390 px, FR/AR, clavier, précédent/suivant, rechargement, toutes les adresses de lecture, fonctionnement sans JavaScript : PASS.
- SEO : 86 pages, aucun problème bloquant ; avertissements de taille sur les deux accueils déjà connus.
- Liens : 88 fichiers HTML, 4095 liens, aucun lien sans nom accessible.
- Intégrations agenda et dossier clinique sur SQLite local : PASS.
- Worker : compilation `deploy --dry-run` PASS, aucun déploiement réel.
- Sources médicales et sous-systèmes agenda/admin/Worker comparés à v069, détail dans `docs/PRESERVATION-v070.json`.

## Utilisation
Node 24 (`.nvmrc`) : `npm ci`, puis `npm run build:production`. L’archive contient déjà `dist/` pour inspection. Ne pas publier l’archive entière ni `content-sources/` : ce dossier contient les originaux privés. Playwright/Chromium est une dépendance optionnelle de recette, non livrée dans node_modules et non nécessaire au build.

Aucune migration nécessaire. Ne pas rejouer les migrations existantes. Le statut distant de 0005 reste inconnu. Les réserves juridiques/CNDP et les dates/sources médicales manquantes restent à valider, sans invention. Aucun test distant Access/Turnstile effectué. Avant un éventuel déploiement autorisé, vérifier SITE_URL et les variables Cloudflare.
