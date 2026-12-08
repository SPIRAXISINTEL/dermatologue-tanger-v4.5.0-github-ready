# v0.5.9 — Sécurité sans casser Turnstile ; SEO public et performance

## Situation constatée et choix confirmé
Lors de la vérification publique précédant ce correctif, l'accueil répondait 200 avec 16 images/16 alternatives non vides, aucune image data URI et une CSP minimale présente. /api/config et le guide acné répondaient 200. Les alertes « CSP absente » et « 2/16 alt » fournies ne décrivaient donc plus ces réponses.
Les six textes légaux étaient encore marqués préparatoires. Vous avez choisi de les garder non indexés. Ce choix est conservé : ils restent accessibles aux patients mais hors sitemap. Le maintien du noindex est intentionnel, pas un défaut à masquer. Le site public peut être indexable sans que ses pages légales préparatoires ou son administration le soient.

## 1. CSP : le renforcement est Report-Only
CSP appliquée existante, inchangée :
```
Content-Security-Policy: object-src 'none'; base-uri 'self'; frame-ancestors 'self'
```
Nouvelle politique de diagnostic uniquement :
```
Content-Security-Policy-Report-Only: default-src 'self'; script-src 'self' https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com; connect-src 'self' https://challenges.cloudflare.com; img-src 'self' data:; style-src 'self' 'unsafe-inline'; font-src 'self'; media-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'
```
La seconde politique ne bloque pas les ressources : elle permet d'observer les violations. Ne pas copier ses directives dans l'en-tête appliqué avant recette navigateur réelle. La CSP minimale n'est pas une protection XSS complète.
Fichiers : shared/security-headers.js ; worker/index.js ; functions/_middleware.js ; public/_headers. Pour le build statique, _headers est bien sous public/ afin d'être copié dans dist, pas simplement à la racine du dépôt. Les réponses dynamiques reçoivent aussi les en-têtes par le runtime.
Aucun collecteur de rapports configuré : lire les violations dans la console navigateur. Aucun rapport contenant potentiellement une URL privée n'est envoyé à un service tiers. Un futur collecteur demanderait une politique de minimisation et de conservation spécifique.
Test à faire après déploiement : navigation FR/AR, recherche et fenêtres de lecture, agenda, arrivée à l'étape Turnstile, émission/expiration/rechargement du challenge, demande test humaine autorisée, connexion Access, génération de PDF. Examiner les origines réellement nécessaires, y compris les scripts éventuellement injectés par Cloudflare. N'autoriser que ce qui est justifié ; ne pas ajouter * ni unsafe-eval pour faire disparaître les messages. Les tests serveur ne remplacent pas cette recette navigateur.

## 2. Pages et Worker : sécurité cohérente
Le nouveau middleware Pages applique le même socle/en-tête Report-Only aux réponses statiques ET dynamiques, avec nosniff, Referrer-Policy, Permissions-Policy et X-Frame-Options.
Sous Pages, /admin et /admin/* sont maintenant aussi vérifiés côté serveur avec authenticate avant de servir l'HTML, comme l'était déjà le Worker. Sans configuration Access valide ou sans identité signée, l'accès est refusé (401/503) plutôt que de publier le shell admin. Les API privées gardent leurs autorisations existantes.
ATTENTION : si votre administration Pages ne disposait pas des secrets CF_ACCESS_AUD, CF_ACCESS_ISSUER et CMS_ROLES_JSON corrects dans cet environnement, corriger cette configuration ; ne pas retirer le middleware pour ouvrir l'administration. Conserver la protection Cloudflare Access externe sur /admin, /admin/*, /api/admin et /api/admin/*.
/api/config, /api/availability et les demandes publiques restent soumis à leurs contrôles applicatifs, pas à une connexion administrateur. Les réponses API sont no-store et noindex. Les aperçus pages.dev/workers.dev sont noindex. Les contenus publics sur le domaine de production ne reçoivent pas de noindex global.

## 3. Indexation Google et découverte IA
Les 26 URL publiques restent dans le sitemap, avec canonical/hreflang et métadonnées. Les canoniques et hreflang SEO des six pages légales noindex ont été retirés ; les liens de navigation de changement de langue restent disponibles. Le contrôle SEO n'exige plus une canonical sur une page explicitement noindex, mais continue de l'exiger sur les pages indexables. Cela ne transforme pas les textes légaux en textes juridiquement validés.
robots.txt conserve les préférences search=yes, ai-input=yes, ai-train=no et le blocage des zones privées. Les lecteurs IA de contenu public ne doivent pas obtenir d'accès aux données médicales privées.
llms.txt est généré avec les seules pages/guides réellement publiés, des liens FR/AR, le sitemap et une réserve médicale. Il est annoncé par un lien HTTP describedby. C'est une aide facultative de découverte, pas une norme imposée par Google ni une garantie de citation ou de classement. Aucun faux serveur MCP, OAuth ou API d'agent ajouté.
L'accès réel des crawlers dépend aussi de Cloudflare : vérifier les événements de bots/WAF si un outil reçoit « Just a moment… ». Ne pas autoriser aveuglément un simple User-Agent et ne pas désactiver toutes les protections.
Après déploiement, contrôler les URL puis soumettre /sitemap.xml dans les outils Google/Bing que vous gérez. Pour Google, utiliser l'inspection d'URL et une demande d'indexation lorsque pertinente. Pas d'utilisation abusive d'API d'indexation hors de leur périmètre. Aucun envoi IndexNow ni soumission distante effectué par l'assistant.

## 4. Vitesse : images adaptatives et chiffres honnêtes
L'optimisation v057 du HTML est conservée. Mesures du build v059 : accueil FR 45390 octets ; AR 48401 octets. Cela reste sous 50 Kio, contre environ 330/333 Ko dans le ZIP initial fourni. Les images sont désormais des téléchargements séparés, pas des octets disparus.
Portrait original : 55416 octets. Nouvelle version 480 px : 20724 octets ; 768 px : 39078 octets ; miniature d'en-tête 96 px : 1974 octets. Les accueils FR/AR utilisent srcset/sizes, un portrait eager à priorité haute et des illustrations hors écran différées. Le navigateur choisit selon sa résolution ; un écran haute densité peut toujours utiliser l'original. Pas de promesse d'économie fixe pour tous les visiteurs.
Les images sont fingerprintées et mises en cache. Les variantes sont fournies : aucune dépendance Python/Pillow à installer pour construire le projet. Le générateur Node prépare les URL au build.
Un seul CSS principal est conservé pour éviter un affichage sans style/du CLS. Le gros module PDF hérité reste différé et signalé par Vite. Aucun score Lighthouse ni LCP réel amélioré n'est annoncé sans nouvelle mesure après déploiement : les 3,8 s du rapport ne sont pas une nouvelle mesure de cette version. Cible LCP <=2,5 s, à vérifier sur plusieurs passages comparables et, si disponibles, les données de terrain.

## 5. DNS et cookies : aucune modification aveugle
SPF/DMARC/CAA/DNSSEC : vous indiquez que la configuration est déjà effectuée ; elle n'a pas été modifiée. Les valeurs copiées du rapport, notamment le DS, n'ont pas été vérifiées. Ne pas publier un ancien DS sans comparaison avec les clés actives et le registre : une incohérence DNSSEC peut rendre le domaine injoignable.
Le code applicatif inspecté ne crée pas de cookie avec Set-Cookie ou document.cookie. Le déploiement Cloudflare peut en créer plusieurs selon les fonctionnalités activées (Access, protection anti-bot, etc.) ; il n'est donc pas établi que CF_Authorization soit le seul cookie présent. Ne pas essayer de réécrire ses attributs depuis React. Demander au scanner le nom, l'origine et les attributs du cookie incriminé avant tout correctif HttpOnly. Aucun nouveau cookie de test ni cookie applicatif ajouté.

## 6. Validation et limites
75 tests unitaires Node 24 ; build ; seo:check : 26 URL, 32 pages et aucun problème bloquant ; intégrations agenda/clinique et Wrangler dry-run réussis. Six nouveaux tests : Report-Only non imposé, indexation public/préproduction, refus admin Pages, six pages légales, poids des variantes, contenu llms public.
Recette HTTP réelle sous Pages Functions local : 26 pages publiques 200, six pages légales noindex sans canonical, CSP Report-Only et minimale correctes, images adaptatives dans le HTML, llms.txt accessible, API no-store, administration refusée sans identité.
Code clinique, code PDF et migration 0005 comparés à v058 : inchangés. Pas de déploiement distant, pas de changement DNS, pas d'écriture D1 et pas de recette Turnstile de production revendiquée. Les avertissements de sources/relecture médicale manquantes restent visibles et ne sont pas supprimés artificiellement.

## 7. Mettre à jour sans écraser votre configuration
Pour votre v058 déjà configurée, préférer MISE-A-JOUR-v058-vers-v059-SANS-CONFIG.zip : déposer les fichiers modifiés dans la branche actuelle. Il exclut wrangler.jsonc, shared/site-config.js, secrets et données. Vos paramètres d'origine et votre validation de publication restent ceux de votre dépôt. Ne pas appliquer ce petit ZIP à une version antérieure sans vérifier les prérequis ; utiliser alors l'archive complète et sa procédure.
Pour une installation complète : conserver/adapter l'origine SITE_URL réellement utilisée, bindings D1/ASSETS et secrets. Le modèle wrangler.jsonc conserve encore l'ancienne URL tant que vous ne le configurez pas avec scripts/configure-target.mjs ; ne pas remplacer une configuration de production correcte par le modèle. Vérifier aussi toute variable SITE_URL de build. servicePagesApproved reste soumis à une validation réelle des textes FR/AR ; le correctif sécurité n'approuve pas des contenus médicaux.
Ne pas changer les DNS ou le projet attaché au domaine pour cette mise à jour de sécurité si le routage v058 fonctionne déjà.

## 8. Commandes et vérification après votre déploiement
```
npm ci
npm test
npm run build
npm run seo:check
npm run check:worker
```
Puis :
```
curl -sSI https://dermatologue-tanger.com/
curl -sS https://dermatologue-tanger.com/robots.txt
curl -sS https://dermatologue-tanger.com/sitemap.xml
curl -sS https://dermatologue-tanger.com/llms.txt
node scripts/check-live.mjs https://dermatologue-tanger.com
```
Vérifier séparément l'en-tête Content-Security-Policy-Report-Only (strict) et Content-Security-Policy (socle minimal). Vérifier tous les guides signalés auparavant, les six textes légaux, puis la console navigateur et Turnstile avant toute promotion de la politique stricte.

## 9. Données
Aucun SQL nécessaire pour cette livraison. Ne pas rejouer 0001–0004 ni appliquer les migrations en bloc. Le correctif facultatif de catalogue manquant reste dans maintenance, uniquement après diagnostic/sauvegarde de la bonne base. Aucun secret en SQL. Médicaments 2014 historiques, PDF CNSS/CNOPS spécimens, deux modes et signatures/cachets vierges conservés. Les anciennes notices sont archivées dans docs/historique et ne remplacent pas celle-ci.
