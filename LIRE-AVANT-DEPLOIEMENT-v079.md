# v0.7.9 — ZIP complet, testé via le Worker

Cette livraison remplace v0.7.8. Sources, build dist, Worker, fonctions API, migrations et tests sont inclus. Aucun secret, node_modules ou base locale dans le ZIP.

## Vérifications nouvelles par rapport à v0.7.8
Le dry-run v0.7.8 n’était pas un test HTTP réel du Worker. v0.7.9 a été exécuté dans Wrangler/workerd local :
- 82 URL publiques réellement interrogées via le Worker, pas un serveur statique : HTTP 200, H1 unique, canonical, JSON-LD et aucun noindex indésirable.
- 48 chapitres FR/AR présents dans ces 82 URL et dans le sitemap du Worker.
- Assets JS/CSS référencés par ces pages accessibles via le Worker.
- API /api/config HTTP 200 ; envoi non activé ; POST de rendez-vous bloqué avec 503 comme prévu.
- Admin protégé, pages juridiques préparatoires noindex et routes inconnues 404.
- 96 scénarios de popups et 32 destinations du menu testés dans un navigateur servi par ce Worker.
- 4 parcours de formulaire testés avec API/Turnstile simulés ; cela ne prouve PAS une soumission D1 réelle.

## Correctif Cloudflare supplémentaire
Le fichier généré _headers dépassait 100 règles, et Cloudflare en ignorait la fin. Les alias /index.html redondants ont été retirés de ce fichier : 89 règles acceptées au démarrage de Wrangler, sans avertissement de dépassement. Le Worker et le middleware Pages conservent l’ajout des en-têtes de sécurité et des hashes CSP aux réponses. Nouveau test de non-régression de la limite.

## Noindex : distinction essentielle
- Domaine de production dermatologue-tanger.com : les pages publiques et chapitres sont préparés pour être indexables.
- *.workers.dev et *.pages.dev : l’en-tête X-Robots-Tag: noindex, nofollow est VOLONTAIRE pour éviter l’indexation des copies de prévisualisation. Tester ces copies dans un audit ne donne donc pas le même résultat que le domaine principal.
- API, admin et textes juridiques préparatoires : protections noindex conservées.
- Le fichier d’en-têtes ne constitue pas à lui seul une garantie de bonne configuration des règles Cloudflare du compte : vérifier aussi toute règle distante personnalisée.

Ne pas utiliser le domaine workers.dev comme domaine SEO final. Rattacher le domaine principal au Worker voulu dans Cloudflare et vérifier la réponse de ce domaine après publication. Ne pas faire desservir la même route par deux anciens déploiements Pages/Worker en concurrence.

## Installation et CI
Node 24 recommandé (minimum 22.12).
```sh
npm ci
npm run check:deployment
npm run build:production
npm test
npm run seo:check
npm run check:worker
```
Build CI : `npm run build:production`.
Déploiement CI : `npm run deploy`.
Worker attendu : `dermatologue-tanger-v4-5-0-github-ready`.
D1 DB : `dermatologue-tanger-cms`, UUID `f66b8595-d025-44e5-bc89-a32f69909509`.

Reproduire le test HTTP local dans deux terminaux :
```sh
npx wrangler dev --local --port 8770
```
```sh
npm run test:worker-http
```

## Ce qui reste à vérifier dans votre compte
Aucun accès au compte Cloudflare ni déploiement distant n’a été effectué. Le succès local ne prouve pas les permissions du jeton CI, l’existence/les migrations de la base distante ou les secrets. Lire également **LIRE-AVANT-DEPLOIEMENT-v078.md** pour les étapes D1 et l’activation sécurisée.

BOOKING_ENABLED, LEGAL_READY et PUBLIC_BOOKING_REVIEWED restent false. Ne pas les déclarer true sans validation réelle. Le formulaire complet est conservé, mais l’envoi réel n’est pas activé dans cette livraison. La vérification du schéma distant, Turnstile et la protection des données de santé restent indispensables.

## Audit PDF SEO fourni
Les correctifs v0.7.8 sont conservés : indexation des chapitres, métadonnées ciblées, sitemap statique et dynamique cohérents, illustrations des cartes renseignées, popups inactifs dans des templates, répétitions FAQ réduites et page de surveillance recentrée. Les 88 HTML passent le contrôle SEO local sans problème bloquant.

Cela ne signifie pas « toutes les alertes du PDF ont disparu » : les 32 alertes Schema Validation ne sont pas détaillées dans ce rapport, les relectures/sources médicales restent à fournir, les alternatives vides des images réellement décoratives sont intentionnelles, et un index court n’a pas à être rempli artificiellement à 500 mots. Les performances distantes et l’indexation effective par Google demandent un nouvel audit sur le domaine publié.

Preuves : `docs/validation-v079/`. Aucun push, migration distante ou déploiement n’a été lancé.
