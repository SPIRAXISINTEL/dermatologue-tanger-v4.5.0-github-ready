# Livraison v0.5.7 — correctifs SEO, images et fraîcheur

## Ce que contient ce ZIP
Projet source complet et propre : base fournie sur Drive (v055), avec les correctifs agenda/sitemap v056 conservés, puis optimisations v057. Comparaison effectuée : le ZIP fourni correspondait à notre v055, hors différence de fichier CI sans changement de commandes. Aucun contenu distant inconnu n'a été fusionné aveuglément.
Anciennes notices déplacées dans docs/historique : ne pas suivre leurs instructions de migration ou anciennes URL. README et cette notice prévalent.

## Changements effectivement réalisés
1. Suppression des images data URI dans le HTML et le JavaScript des accueils/en-tête. Les mêmes URL sont utilisées par le pré-rendu serveur et l'hydratation React.
2. Génération déterministe de 14 fichiers image sous public/img/content, avec empreinte SHA-256 dans le nom. Cache long immutable pour les réponses réussies ; fichiers originaux conservés dans src/assets. Pas de suppression d'illustrations ni de changement de charte.
3. Alternatives textuelles descriptives FR/AR sur les 16 balises image des accueils (14 fichiers distincts). Dimensions, chargement différé des illustrations et priorité du portrait principal conservés.
4. Espaces typographiques autour des sauts de ligne des titres français ; un lecteur texte ne concatène plus « Tanger,Dr ».
5. Modification réelle des accueils consignée dans site.homeUpdated au 2026-12-02, date de cette intervention selon l'horloge de session : alternatives textuelles et espacement ont réellement changé. Propagation vers sitemap lastmod, JSON-LD dateModified et og:updated_time. Ce n'est ni une date de publication originale, ni une relecture du médecin. Ne pas remplacer par la date du build à chaque déploiement. Les guides n'ont pas reçu de fausses dates et reviewedAt reste nul en l'absence de validation.
6. Favicon local sur accueils et gabarits ; plus de favicon data URI dans les fichiers d'entrée.
7. Titre SEO court explicite pour le guide cicatrices ; autres titres/métadescriptions, JSON-LD, hreflang et ancres corrigés dans les versions précédentes conservés.
8. Vraie page 404 bilingue avec liens utiles et noindex ; recette HTTP locale vérifiant le statut 404, sans transformer l'erreur en faux 200.
9. CSP minimale appliquée dans le Worker et les en-têtes statiques : object-src 'none'; base-uri 'self'; frame-ancestors 'self'. Ce socle ne bloque volontairement pas les scripts existants et n'est pas une CSP stricte complète contre les injections. Turnstile, Access et les fonctionnalités existantes ne sont pas désactivés.
10. Contrôle SEO renforcé : existence des images locales, refus des images inline sur l'accueil, avertissement si accueil >50 Kio. Correctifs v056 conservés : états de chargement/erreur/réessai du formulaire, JSON vérifié avant parsing, repli sitemap complet si manifeste indisponible.

## Résultats mesurés, pas promesses
Comparaison de builds locaux avec les mêmes dépendances, à partir du ZIP Drive fourni :
- Accueil FR : 330453 → 45152 octets de HTML, soit -86,3 %.
- Accueil AR : 333269 → 48163 octets, soit -85,5 %.
Les images sont maintenant téléchargées séparément et mises en cache : cela ne veut PAS dire que tous leurs octets ont disparu du transfert initial. Le portrait de 55 Ko environ reste à charger ; les illustrations hors écran sont différées. Mesures détaillées : docs/MESURES-BUILD.json.
64 tests unitaires sous Node 24, build, contrôle SEO (26 URL statiques / 32 pages), intégrations agenda/clinique et Wrangler dry-run réussis. Recette HTTP réelle du Worker local : les 26 pages indexables répondent 200, les 14 images répondent 200 avec cache, /api/config répond JSON, 404 personnalisée renvoie 404. Contrôles de permissions conservés.
Pas de nouveau score Lighthouse, pas de nouvelle mesure mobile navigateur, pas de vérification de connexion médecin sur l'environnement distant. Gros chunk PDF hérité encore signalé par Vite. Les avertissements de sources/relecture médicale absentes restent honnêtement visibles au build ; SEO_STRICT n'est pas annoncé réussi.

## Pourquoi certaines alertes d'audit ne doivent pas être « corrigées » à l'aveugle
- « On-Page SEO Checker » a analysé « Just a moment… / Performing security verification », pas la page réelle. Son titre, noindex et absence de description décrivent une page de challenge Cloudflare. Vérifier les événements WAF et règles de bots, avec ajustement ciblé pour crawlers légitimes ; ne pas autoriser globalement un simple User-Agent ni retirer Access de l'administration.
- Les six pages légales préparatoires restent volontairement noindex et hors sitemap. Cela ne rend pas toutes les pages du site invisibles. Un self-canonical ne supprime pas l'effet du noindex ; il n'impose pas de rendre ces textes préparatoires indexables.
- /admin doit rester protégé et non indexé. Les avertissements d'un scanner à ce sujet ne justifient pas de publier le back-office.
- Les rapports mentionnent cinq URL conseils en erreur. Le build ET la recette HTTP locale valident toutes les 26 URL. Sur le domaine, contrôler qu'il reçoit le bon Worker et la bonne version, vérifier les collisions avec des contenus D1 et l'absence de challenge. Ne pas retirer des guides existants du sitemap pour masquer un mauvais routage.
- Les descriptions très courtes signalées sur deux guides ne correspondent pas aux pages statiques de ce build. Vérifier la réponse effectivement servie, et si des articles D1 anciens sont utilisés par un autre runtime. Ne pas modifier les patients ni vider la table articles.
- Les scores de visibilité IA et estimations des audits ne sont pas des garanties vérifiées. Certains rapports sont datés du 8 décembre 2026, postérieur à la date de session : aucune date de contenu n'est empruntée à ces documents.
- Un seul CSS principal bloquant est conservé pour éviter un affichage sans style et des décalages de mise en page. Pas d'installation WP Rocket : ce site n'est pas WordPress.
- Aucune installation automatique de Google Analytics : décision de mesure, confidentialité et consentement nécessaire sur un site médical.
- Aucun profil Instagram/Facebook inventé : URLs réelles non fournies. Le visuel social joint ne fournit pas ces URLs ; charte et footer conservés. WhatsApp existant inchangé.

## Déploiement : étapes obligatoires
Aucune modification distante n'a été effectuée. Le ZIP ne rattache pas le domaine à votre Worker.
1. Confirmer dans le compte Cloudflare cible la base D1 f66b8595-d025-44e5-bc89-a32f69909509 et ses données. Identifiant fourni par vous, non vérifié à distance. Ne pas recréer une base portant simplement le même nom.
2. Configurer l'origine exacte de préproduction (sans inventer le sous-domaine) :
```
node scripts/configure-target.mjs https://ADRESSE-EXACTE.workers.dev
```
SITE_URL conserve encore l'ancienne URL dans wrangler.jsonc tant que cette commande n'a pas été exécutée. Ne pas déployer sur un autre hôte sans l'adapter. Une variable SITE_URL de l'environnement de build Cloudflare doit avoir la même valeur.
3. Vérifier les variables/secrets de la section suivante, l'application Access sur l'hôte cible et les domaines autorisés Turnstile.
4. Build npm run build ; déploiement npx wrangler deploy sur le Worker dermatologue-tanger-v4-5-0-github-ready. Ne pas publier seulement dist dans un projet Pages alors que vous attendez le runtime Worker.
5. Tester /api/config et /api/availability sur l'hôte Worker ; utiliser node scripts/check-live.mjs https://VOTRE-HOTE-EXACT (lecture seule).
6. Avant domaine final : validation réelle des textes FR/AR par médecin/relecteur, consentements, puis servicePagesApproved:true dans shared/site-config.js. Ce garde-fou n'a pas été contourné. Aligner ensuite SITE_URL=https://dermatologue-tanger.com, reconstruire, préparer la bascule du domaine du projet actuel vers le bon Worker et vérifier apex/www. Pas de bascule automatique.
7. Garder publics /api/config et /api/availability selon leurs contrôles ; protéger /admin, /admin/*, /api/admin et /api/admin/* avec Access. Ne jamais contourner Turnstile pour la soumission publique.
8. Recette après déploiement : accueil FR/AR, images externes, données fraîches accueil, sitemap26+, toutes ses pages 200 sans noindex (hors préproduction), pages légales accessibles mais noindex/hors sitemap, blocage admin sans connexion, parcours humain Turnstile et confirmation des demandes.

## Toutes les variables utilisées
Textes : SITE_URL ; BOOKING_ENABLED=true ; AGENDA_ENABLED=true ; CLINICAL_ENABLED=true ; LEGAL_READY=true seulement après validation réelle sinon false ; NOTIFICATIONS_ENABLED=false ; TURNSTILE_SITE_KEY (clé publique réelle).
Secrets : CF_ACCESS_AUD (AUD de l'application Access), CF_ACCESS_ISSUER (https://VOTRE-EQUIPE.cloudflareaccess.com), CMS_ROLES_JSON (objet email en minuscules -> doctor, secretary ou moderator ; un rôle par email), RATE_LIMIT_SALT (openssl rand -hex 32), TURNSTILE_SECRET_KEY.
Facultatifs, à laisser absents tant que notifications désactivées : RESEND_API_KEY (secret), RDV_FROM, RDV_TO, DOCTOR_EMAIL ; WHATSAPP_TOKEN (secret), WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_GRAPH_VERSION, WHATSAPP_TEMPLATE_FR, WHATSAPP_TEMPLATE_AR, WHATSAPP_LANGUAGE_FR, WHATSAPP_LANGUAGE_AR. Utiliser uniquement vos vraies valeurs. Le tableau des bindings d'un build ne prouve pas l'absence des secrets.
DB et ASSETS sont des liaisons, pas des variables texte. Les secrets ne se créent pas en SQL et ne doivent pas être partagés ou committés.

## SQL et conservation des données
AUCUNE migration nécessaire pour cette optimisation SEO. Ne pas rejouer 0001–0004, ni exécuter toutes les migrations. Les patients, rendez-vous et le code PDF sont conservés.
Si clinical_reference_catalog manque toujours : exécuter maintenance/diagnostic-lecture-seule.sql sur la bonne base, vérifier que les tables cliniques existent, sauvegarder puis seulement utiliser maintenance/reparer-catalogue-seulement.sql.
```
npx wrangler d1 export dermatologue-tanger-cms --remote --output=./sauvegarde-privee-avant-reparation.sql
npx wrangler d1 execute dermatologue-tanger-cms --remote --file=./maintenance/reparer-catalogue-seulement.sql
```
Confirmer la cible avant les commandes distantes. Le correctif est additif et préserve les lignes existantes. Ne pas appliquer ensuite la migration 0005 en plus. Résultats attendus : cim10=100, ngap=88, medications=5917. Une base vide nécessite un diagnostic distinct ; ne pas improviser l'installation.
Les médicaments restent historiques (2014), les PDF CNSS/CNOPS restent des spécimens avec signatures/cachets vierges et deux modes. Aucun R2 ajouté.

## ZIP propre et GitHub
Racine avec README et notice actuelle ; anciens documents dans docs/historique. Aucun node_modules, dist, cache Wrangler, fichier .env réel ou sauvegarde privée dans l'archive. Les assets versionnés sont générés au build et fournis pour un démarrage cohérent. Conserver vos secrets et appliquer les suppressions Git (notamment functions/articles/ obsolète), car un upload manuel ne supprime pas les anciens fichiers.
