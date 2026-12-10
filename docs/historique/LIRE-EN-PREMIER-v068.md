# v0.6.8 — Illustrations et habillage commun à toutes les pages

**Projet complet : sources + dist. Aucun déploiement distant, push Git, changement DNS ou écriture D1 réalisé.**

## Modifications demandées

- `/conseils/` et `/ar/conseils/` : les six illustrations originales de l’accueil, sans nouvelle image ni duplication des fichiers ; cartes de lecture en trois colonnes sur ordinateur, deux sur tablette et une sur mobile.
- Les six articles FR/AR (dont `/conseils/chute-de-cheveux/`) affichent la même illustration que leur carte et que l’accueil. Leurs aperçus Open Graph et leur image Article JSON-LD utilisent aussi cette illustration.
- Menu commun à neuf rubriques : Le cabinet, Nos expertises, Pédia-dermato, Lasers, Chirurgie, Esthétique, Nos conseils, Vidéos, FAQ. Même composant React sur accueil, services, articles et pages légales ; déclinaison arabe et menu mobile conservés.
- Recherche, informations du cabinet, accès professionnel, réseaux sociaux et changement de langue conservés. Le changement de langue conserve le chemin complet de l’article. La rubrique courante est signalée dans le menu.
- Bloc contact sauge + footer crème issus du HTML de l’accueil, repris sur les pages et sous-pages, avec horaires, WhatsApp, itinéraire, liens légaux et retour en haut. Les liens sont absolus pour fonctionner à toute profondeur d’URL.

Les textes médicaux, chemins existants, titres SEO, canonical, hreflang, sitemap, agenda, clinique, Worker et configuration Cloudflare sont conservés. Voir `docs/PRESERVATION-v068.json` pour la comparaison des sources avec v067. Les six pages légales restent noindex et hors sitemap.

## Construction et Git

Node 24 recommandé (`.nvmrc`).

```sh
npm ci
npm test
npm run build:production
npm run seo:check
npm run check:worker
npm run test:integration
npm run test:clinical
```

La CI Git incluse ne déploie pas. Le ZIP inclut `dist/` compilé pour dermatologue-tanger.com ; Git l’ignore et le reconstruit. Ne pas servir le projet entier : seuls les assets de `dist/` sont publics et les API nécessitent le Worker existant avec ses bindings.

Le build génère `shared/public-chrome.generated.js` depuis le vrai composant `SiteHeader` et le bloc contact/footer rendu par l’accueil. Ce gabarit est également utilisable par le Worker pour les articles D1. Ne pas modifier le fichier généré à la main ; modifier les composants/source puis reconstruire. `shared/public-chrome.css` cadre les pages de lecture. `shared/article-images.js` fait correspondre les URL d’articles aux images originales fingerprintées.

**Aucune migration D1 nécessaire. Ne pas lancer `db:remote`, ni appliquer globalement les migrations. Ne jamais rejouer 0001–0004 ; l’état distant de 0005 n’a pas été vérifié.** Pas de changement de DNS, Access ou Turnstile à réaliser pour ce correctif visuel. La CSP reste en Report-Only. La configuration historique Worker est conservée ; avant une éventuelle publication décidée par le cabinet, vérifier le Worker cible et la variable runtime SITE_URL déjà utilisée, sans créer de domaine concurrent.

Pour une publication future autorisée : build production et contrôles avant `npm run deploy`. Rien n’est automatiquement publié par l’extraction du ZIP ni par la CI fournie.

## Recette locale

- **102 tests automatisés : PASS.**
- **30 pages distinctes servies depuis dist en HTTP : PASS**, titre/langue/RTL/H1/empreinte/octets disque contrôlés ; chemins inconnus FR/AR : 404.
- **21 cas Chromium : PASS**, sur 1440, 768 et 390 px : accueil, index conseils, article cheveux, versions arabes, service laser et mentions légales. Images chargées, neuf liens de menu, recherche, langues et menu mobile fonctionnels, aucune erreur JavaScript de page ni débordement horizontal détecté.
- Intégrations agenda et clinique sur SQLite de test : PASS.
- Compilation Worker à blanc : PASS, aucun déploiement.
- SEO : 38 pages contrôlées, 32 URL au sitemap, aucun blocage.
- 1359 liens sur 40 fichiers HTML : aucun lien sans nom accessible.

Les avertissements de taille HTML sur les accueils FR/AR et ceux sur les sources/dates de relecture des guides historiques restent documentés. Aucune date médicale, qualification ou référence CNDP n’a été inventée. Les contenus juridiques détaillés restent soumis à validation ; pas de garantie de classement SEO.

Rapports : `docs/STATIC-HTTP-v068.json`, `BROWSER-v068.json`, `PRESERVATION-v068.json`, `VERIFICATION-ARCHIVE-v068.json`, `RELEASE-v068.json`, `DIST-LISTING-v068.txt` et `docs/recette-v068/`. Captures locales : `docs/previews-v068/`.

La recette navigateur a utilisé Chromium local, pas le serveur public ni les protections distantes. Le script optionnel `scripts/browser-v068.mjs` nécessite Playwright (non ajouté aux dépendances de production) et un serveur HTTP local sur le port 8118 servant `dist/`. Pour le reproduire : installer Playwright localement, ses navigateurs/dépendances, démarrer ce serveur puis lancer le script. Les tests habituels/build n’ont pas besoin de Playwright.

Les instructions précédentes de v067, archivées dans `docs/historique/`, détaillent l’import des documents médicaux. Les notes d’agence restent privées dans `content-sources/`, jamais copiées dans `dist/`.
