# v0.7.10 — formulaire, isolation SEO des chapitres et motifs CodeQL

## Changement important : activation demandée et confirmée
Vous avez confirmé que le bouton était désactivé, et que D1, Turnstile et les prérequis de confidentialité/protection des données ont été configurés et validés. Sur cette base, les variables du Worker dans wrangler.jsonc sont maintenant :

```
BOOKING_ENABLED=true
AGENDA_ENABLED=true
LEGAL_READY=true
PUBLIC_BOOKING_REVIEWED=true
NOTIFICATIONS_ENABLED=false
```

Ce sont vos confirmations, pas une certification médicale/juridique ou un contrôle indépendant du compte Cloudflare. Aucun secret, déploiement distant ou migration distante effectué ici.

## IMPORTANT : Worker et Pages n’héritent pas forcément des mêmes variables
### Si le domaine est servi par le Worker
Déployer la nouvelle version via le pipeline existant. Le nom du Worker et le D1 fourni restent inchangés. Les quatre indicateurs true sont dans wrangler.jsonc ; les paramètres Turnstile et RATE_LIMIT_SALT déjà présents dans le Worker doivent être conservés. Les secrets ne sont pas dans le ZIP.

### Si le domaine est servi par Cloudflare Pages
Les variables wrangler du Worker ne suffisent PAS à modifier l’environnement de Pages Functions. Dans les paramètres **Production** du projet Pages qui sert le domaine, vérifier :
- binding D1 `DB` vers la base existante fournie ;
- les quatre indicateurs ci-dessus à la chaîne `true` ;
- variable publique `TURNSTILE_SITE_KEY` ;
- secrets `TURNSTILE_SECRET_KEY` et `RATE_LIMIT_SALT` ;
- `SITE_URL=https://dermatologue-tanger.com` ;
- migrations D1 déjà appliquées conformément à votre confirmation ;
- nouveau déploiement après modification des variables/bindings.

Ne pas appliquer l’activation de production aux copies de prévisualisation par défaut. Vérifier quel déploiement sert effectivement le domaine ; Pages et Worker n’ont pas automatiquement les mêmes secrets. Ne pas coller de secrets dans Git ou dans une conversation.

## Vérification indispensable après votre publication
Ouvrir `https://dermatologue-tanger.com/api/config` :
- `bookingEnabled:true`, `agendaEnabled:true`, `serviceStatus:"ready"` : les prérequis de configuration sont présents ; cela ne certifie pas leur validité ni le schéma D1.
- `serviceStatus:"not_activated"` : au moins un des quatre indicateurs n’est pas true sur le déploiement réellement servi.
- `serviceStatus:"configuration_required"` : indicateurs true, mais DB ou clé/secret requis absent. Le formulaire affiche maintenant un avis technique distinct.
- 404/500/503 : examiner le routage et les journaux du déploiement concerné.

Nouvelle route privée : `/api/admin/booking-readiness`, protégée par Cloudflare Access et le rôle doctor. Elle renvoie uniquement des booléens de présence/configuration et de disponibilité des tables/colonnes requises ; aucun secret ni donnée patient. Les anciennes configurations sans Access continuent de refuser l’accès. Pas de route de diagnostic publique exposant les secrets.

Les contrôles Turnstile (hostname et action booking), origine, anti-spam, limites, validation des champs et D1 restent requis. **Aucun contournement de Turnstile**. Une demande enregistrée reste pending, ne réserve pas le créneau et ne confirme pas un rendez-vous. Les notifications email/WhatsApp restent désactivées : l’enregistrement D1 ne signifie pas envoi d’email.

## SEO : correction structurelle du nouveau rapport PDF
Le rapport fourni contient 82 pages contrôlées, 56 alertes de contenu dupliqué, 1 547 blocs répétés et 80 indicateurs Schema Validation. Il montre que rendre les chapitres indexables n’était pas suffisant.

Nouveau rendu :
- hub : introduction + six cartes et six coquilles de fenêtres vides ; AUCUN article complet caché dans le HTML ou dans des templates ;
- URL de chapitre : un seul chapitre, sans les cinq autres articles ni la grille complète ;
- popup : chargement d’un fragment JSON public de première partie au clic, cache en mémoire, repli vers la vraie page en cas d’échec ;
- liens directs et chapitre déjà lisible sans JavaScript conservés ;
- fichiers reader.json exclus de l’indexation par en-tête, absents du sitemap ;
- H1 courts contextualisés, suppression de titres répétés, alternatives des illustrations de contenu renseignées ; les images réellement décoratives gardent une alternative vide et un marquage explicite ;
- indexation des 48 chapitres, canonical, hreflang et sitemap conservés ; protections admin/API, pages juridiques préparatoires et previews workers.dev/pages.dev inchangées.

Tests HTML5 locaux : 48 corps de chapitres distincts, aucun article complet sur les hubs, un seul corps de chapitre sur chaque URL et aucun titre principal répété dans les pages publiques. Ceci ne garantit pas que Seobility mettra tous ses compteurs à zéro : les blocs de navigation communs restent normaux. Refaire le crawl APRÈS publication. Les détails des alertes Schema Validation ne sont pas fournis dans le PDF ; une validation détaillée reste à effectuer. Pas de fausse date de relecture ou source médicale inventée.

## Cinq motifs CodeQL signalés
1. shared/security-headers.js : extraction des scripts par parseur HTML5 parse5, et non filtrage par expression régulière. Les hashes utilisent les offsets exacts du HTML livré. Ce helper n’est PAS un sanitizer.
2. tests/seo.test.mjs : extraction JSON-LD par le même parseur.
3. tests/identity-anchors.test.mjs : idem.
4. tests/seo-optimization.test.mjs : comparaison exacte du champ médical dans le graphe JSON-LD.
5. tests/audit-hardening.test.mjs : comparaison exacte du jeton de source CSP, pas recherche d’une sous-chaîne d’URL.

Tests ajoutés pour casse/espaces de fermeture de script, attribut contenant >, scripts externes, commentaires et templates inertes. Dépendance parse5 et lockfile inclus. Audit npm des dépendances de production : 0 vulnérabilité au moment du contrôle.

**CodeQL n’a pas été exécuté ici et les alertes privées GitHub n’ont pas été consultées.** Remplacer les fichiers du dépôt, puis laisser GitHub relancer l’analyse pour confirmer leur fermeture. Aucun masquage ou suppression des règles d’analyse.

## Construire et tester
Node 24 recommandé, minimum 22.12.
```
npm ci
npm run check:deployment
npm run build:production
npm test
npm run seo:check
npm run test:integration
npm run check:worker
```
CI build : `npm run build:production` ; déploiement Worker : `npm run deploy`.
Pages : build identique, sortie dist, fonctions dans functions ; variables de production à configurer séparément comme indiqué ci-dessus.

Test HTTP du Worker local sans secrets : appliquer les migrations LOCALES avec `npm run db:local` (aucune action distante), lancer `npx wrangler dev --local --port 8771`, puis `WORKER_TEST_ORIGIN=http://127.0.0.1:8771 npm run test:worker-http`. L’absence de clés locales doit rester bloquante. Ne pas placer des clés de test dans la configuration de production.

Preuves dans `docs/validation-v0710/`. Les notices v0.7.8/v0.7.9 sont historiques ; leurs indicateurs false sont remplacés par le présent document et wrangler.jsonc.
