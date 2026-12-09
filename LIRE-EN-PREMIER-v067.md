# Dr Chaibi — v0.6.7 · Livraison complète FR/AR

## Cette livraison

Projet React / Cloudflare Workers, sources complètes et build `dist/` pour **https://dermatologue-tanger.com**. Aucun déploiement, push Git, changement DNS, écriture D1 ou modification des accès distants n’a été réalisé.

- Contenus publics FR/AR de `dr.zip` intégrés aux URL existantes : accueil, dermatologie médicale, chirurgie, esthétique, contact.
- Trois nouvelles pages bilingues : `/lasers-medicaux-tanger/`, `/dermatologie-pediatrique-tanger/`, `/faq-preparer-consultation/`, et leurs équivalents `/ar/`.
- Une seule page enfant par langue : version révisée `Page_Dermatologie_Enfant`, pas le document pédiatrique ancien. Aucun doublon d’URL enfant créé.
- Accueil adapté aux composants existants : hero, six cartes, approche, étapes, FAQ ; textes longs des domaines dans les pages de lecture. Navigation complétée par de vrais liens HTML.
- CSS, palette sauge/crème, images, composants de navigation, vidéo gauche / six thèmes / trois dernières, formulaire de rendez-vous, administration, guides et fonctionnalités cliniques conservés.
- Mentions/confidentialité : extraits publics sûrs, sans champs incomplets ni consignes d’agence. Les **six pages légales FR/AR restent noindex, sans canonical et hors sitemap**, selon le choix précédent. L’ancre de paramètres cookies reste fonctionnelle.
- Pas de dates de relecture médicale, de qualifications, de références CNDP ni de notes Google inventées. Les coordonnées de prestataires, formalités et durées non confirmées ne sont pas présentées comme validées.

Les instructions de l’audit Word demandaient notamment des suppressions de fonctions et des changements de design : elles n’ont pas été appliquées car elles contredisent la demande explicite de conserver l’UX/UI et les fonctions. Les versions de novembre de certaines autres pages mentionnées par l’audit n’étaient pas dans l’archive ; seules les versions effectivement reçues ont été utilisées.

## Utilisation locale (Node 24 conseillé)

```sh
npm ci
npm test
npm run build:production
npm run seo:check
npm run check:worker
npm run test:integration
npm run test:clinical
```

`npm run build:production` génère les URL canoniques de dermatologue-tanger.com. Il exécute obligatoirement les contrôles de pages finales et le serveur HTTP de test lisant les fichiers de `dist` sans fallback SPA. `npm run dev` lance la prévisualisation React ; elle ne remplace pas le test du Worker et de ses bindings.

## Git / intégration continue

Importer les fichiers à la racine du dépôt existant. Conserver ses paramètres et secrets ; aucun jeton Git ou Cloudflare n’est livré. `node_modules/`, caches, `.dev.vars`, `.env`, bases locales et `dist/` sont ignorés par Git. Le ZIP contient néanmoins `dist/` comme export compilé.

La nouvelle action `.github/workflows/ci.yml` vérifie tests, build production, SEO et compilation Worker à blanc sur Node 24. **Elle ne déploie pas** et n’exige aucun secret Cloudflare pour ces contrôles. Les intégrations SQLite locales peuvent être lancées séparément avec les commandes ci-dessus.

## Cloudflare — publication ultérieure uniquement sur décision du cabinet

C’est un **projet Worker avec assets**, pas seulement un dossier à téléverser sur un hébergement statique. `dist/` permet de servir les pages publiques, mais l’agenda, l’administration et les API nécessitent le Worker et les bindings.

- Entrée : `worker/index.js` ; assets : `dist` ; configuration : `wrangler.jsonc`.
- Build Cloudflare : `npm ci && npm run build:production` avec Node 24.
- Commande de publication, uniquement lorsque vous la décidez : `npm run deploy` après build et contrôles. Ne pas cumuler une publication automatique Git et une autre procédure sans le vouloir.
- La configuration historique Worker est conservée. **Avant une publication future**, vérifier le Worker cible et la variable runtime `SITE_URL=https://dermatologue-tanger.com`, sans créer de nouveau domaine ni modifier le DNS existant. Vérifier les bindings D1, les paramètres Access et Turnstile déjà utilisés par le cabinet. Le build n’authentifie pas les services distants.
- Ne pas remplacer les paramètres de sécurité Access/cookies à l’aveugle. La CSP stricte reste en **Report-Only**.
- **Aucune migration requise pour v067. Ne pas lancer `db:remote`, ni une application globale des migrations. Ne jamais rejouer 0001–0004. État distant de 0005 non vérifié.** Les intégrations ont utilisé des bases SQLite de test, pas la base réelle.
- Aucun fichier `_redirects` catch-all n’est ajouté. Le Worker et la configuration assets gèrent les routes ; les chemins inconnus doivent rester de vraies 404.

## Résultats et limites

- 98 tests automatisés : PASS.
- Build de production : PASS.
- HTTP statique `dist` : 17 pages, titres attendus, langue, RTL, un H1, empreintes distinctes et octets identiques aux fichiers ; deux chemins inconnus FR/AR en 404.
- Contrôle SEO : 38 pages contrôlées, 32 URL au sitemap, aucun blocage.
- Agenda et clinique sur SQLite de test : PASS.
- Compilation Worker `--dry-run` : PASS ; aucun déploiement.
- Liens internes : 905 liens sur 40 fichiers HTML, aucun lien sans nom accessible dans l’audit fourni.
- CSS, en-tête et fichiers cliniques/agenda comparés à v066 : voir `docs/PRESERVATION-v067.json`.

**Points restant à valider :** accueil arabe supérieur à 50 Kio ; sources et dates de relecture manquantes sur certains guides historiques, sans date fabriquée. Les vidéos non fournies restent dans leur emplacement et leur état de disponibilité existant. Les détails juridiques/CNDP/prestataires ne sont pas certifiés. Pas de recette navigateur interactive complète, de validation Search Console ni de contrôle distant Access/Turnstile dans cette livraison. Un build local ne garantit ni les classements ni l’indexation ; la recette après une éventuelle publication devra vérifier aussi le cache et la configuration réelle.

Rapports : `docs/STATIC-HTTP-v067.json`, `VERIFICATION-ARCHIVE-v067.json`, `DIST-LISTING-v067.txt`, `ROUTING-FILES-v067.txt`, `IMPORT-CABINET-v067.json`, `RELEASE-v067.json` et journaux `docs/recette-v067/`.

Les documents originaux et notes d’agence restent dans `content-sources/cabinet-v067/`, hors de `public/` et de `dist/` : ne pas les copier sur le site public. Les anciennes notices sont archivées dans `docs/historique/` et ne remplacent pas cette notice.
