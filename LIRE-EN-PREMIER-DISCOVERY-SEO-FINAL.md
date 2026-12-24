# Livraison actuelle : découverte canonical et sitemap sur Cloudflare Pages

## Ce qui a réellement été constaté
Les deux avertissements Backlinko ne sont pas reproduits dans les réponses publiques : canonical présent une seule fois dans le head HTML des accueils FR/AR ; /sitemap.xml renvoie 200 et du XML valide ; /robots.txt le déclare déjà.
La réponse de production contrôlée ne publie en revanche que llms.txt dans l’en-tête HTTP Link. Le Worker possédait déjà des indices sitemap/robots, mais le middleware Pages n’en faisait pas autant. Cette différence est corrigée sans prétendre qu’elle explique à elle seule le diagnostic Backlinko.
Preuves de l’état observé avant modification : docs/validation-discovery-final/canonical-discovery-before.json.

## Modifications ciblées
- Nouveau shared/public-discovery.js, commun au Worker et au middleware Pages.
- En-têtes HTTP Link sitemap, robots et llms cohérents entre les deux runtimes.
- En-tête Link rel="canonical" construit depuis l’unique canonical du head HTML réel, et non depuis l’URL d’un alias.
- L’en-tête canonical exige une URL HTTPS de l’origine configurée. Pas d’indice canonical ajouté sur les réponses privées, erreurs, documents noindex ou previews noindex ; pas d’URL externe inventée.
- GET et HEAD pris en charge, y compris quand la réponse HEAD ne contient pas de corps. Les réponses publiques GET sont conservées octet pour octet. Les styles, titres, contenus et images ne sont pas réécrits.
- Conservation des en-têtes Link existants, sans doublon créé pour une relation déjà présente.
- Les relations sitemap/robots dans Link sont des indices complémentaires ; elles ne remplacent ni la déclaration Sitemap de robots.txt ni la soumission dans Google Search Console.

Exemple attendu après déploiement pour l’accueil :
Link: <https://dermatologue-tanger.com/>; rel="canonical"
Link: <https://dermatologue-tanger.com/sitemap.xml>; rel="sitemap"; type="application/xml"
Les navigateurs/clients peuvent afficher ces valeurs réunies sur une seule ligne Link, séparées par des virgules.

## Validation
- Build réussi ; **149 tests réussis**.
- **Cloudflare Pages réel en local** : 88 pages publiques contrôlées avec GET et HEAD, soit **176 contrôles** ; canonical HTTP = canonical HTML attendu, un seul canonical HTML, indice sitemap présent, statut 200 et pas de noindex public.
- /sitemap.xml : 200, XML analysable, 88 URLs publiques.
- Pas d’indice canonical HTTP sur API, admin, page technique Analytics ou page d’erreur.
- Tests de parité du code commun sur Worker et Pages ; lecture du head, rejet des canonicals ambigus/externes et préservation des en-têtes existants testés.
- Navigateur FR/AR mobile/bureau : aucune erreur pageerror ; GA4 ne charge pas avant accord ; acceptation, refus, retrait et exclusion des pages médicales testés avec les appels Google interceptés.
- **parse5 8.1.1 conservé ; npm audit : 0 vulnérabilité connue** au contrôle. Package.json et lockfile corrigés de la livraison précédente sont inclus.
- Aucune modification des textes médicaux, photos, variantes responsives, WhatsApp, paramètres GA4 ou règles de redirection dans cette correction.
- Les avertissements SEO internes non bloquants, dont poids HTML et données structurées absentes sur les pages légales, ne sont pas masqués.

## Limites des captures d’écran et du score
Le tableau page par page montre lui-même des statuts self-canonical et une présence au sitemap sur de nombreuses lignes. Les libellés et URLs sont tronqués ; certaines cellules affichent du texte mal décodé, ce qui peut venir de l’import CSV et ne prouve pas une erreur d’encodage du site. Les images ne permettent pas de vérifier chaque lien externe ou chaque avertissement.
Cette livraison ne prétend pas corriger tous les avertissements de ces tableaux. Pour traiter les autres cas URL par URL, fournir les CSV/XLSX d’origine, notamment les listes des liens externes cassés et les détails des avertissements. Aucun contenu médical, témoignage, schéma sans rapport ou date de relecture n’est ajouté pour faire monter un score.
Un contrôle tiers peut utiliser une réponse mise en cache, une autre URL ou rencontrer une protection réseau ; aucune de ces causes n’est démontrée ici. Relancer une nouvelle analyse après déploiement de cette livraison. Aucun score parfait ou résultat d’indexation garanti.

## Déploiement
1. Mettre à jour le dépôt utilisé par Cloudflare Pages avec les sources complètes de ce ZIP. Aucun commit ni push n’a été exécuté ici.
2. Node 24, npm ci, votre commande de build habituelle et sortie dist. Conserver fonctions Pages, bindings et secrets existants. Les changements de découverte sont dans les fonctions et le Worker : téléverser uniquement dist comme un site statique ne les applique pas.
3. Pas de changement DNS, règle Cloudflare distante, Worker www séparé ou migration distante. Le test Pages utilise une base locale déjà initialisée ; aucune nouvelle migration fournie.
4. Après déploiement, vérifier la source de l’accueil et les en-têtes avec GET/HEAD, /robots.txt et /sitemap.xml. Soumettre le sitemap canonique dans Search Console et relancer le contrôle tiers.
5. GA4 direct G-294BWGM9W6 reste soumis au consentement et aux conditions de la notice de confidentialité déjà livrée. Aucun secret Measurement Protocol ou conteneur GTM ajouté ; révoquer le secret précédemment communiqué.

## Contenu du ZIP
Sources complètes, fonctions, dist reconstruit et preview/site-preview.html, identique au fichier séparé Validation-SEO-DISCOVERY-FINALE-FR-AR.html. L’aperçu reproduit l’apparence des 88 routes mais ne reproduit pas les en-têtes/redirections HTTP ni les API et désactive les envois/Analytics.
Message de commit proposé : GIT-COMMIT-MESSAGE.txt. Diff et preuves : docs/validation-discovery-final/.
Les anciens guides et journaux conservés sont historiques ; ce fichier décrit cette livraison.
