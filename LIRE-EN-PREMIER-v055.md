# v0.5.5 — Projet complet : correctifs SEO et préparation déploiement

Cette notice prévaut sur les anciennes pour cette livraison. Aucun déploiement ni accès distant D1 effectué.

## 1. Ce qui est corrigé
- Ancres génériques des pages services remplacées par des libellés descriptifs FR/AR.
- Liens des guides pré-rendus vers les véritables pages services au lieu des sections de l'accueil, quand une correspondance exacte existe.
- Libellés des liens entre guides déduits des titres existants, sans changer les fenêtres de lecture d'origine.
- H1 de huit entrées signalées : enrichissement descriptif FR/AR sans bourrage de mots-clés. Relecture arabe native toujours nécessaire.
- Liens de traduction : nom accessible contextualisé ; libellés visibles conventionnels conservés.
- MedicalSpecialty JSON-LD : valeur Dermatologic au lieu de Dermatology. Pas de certification par un validateur externe revendiquée.
- Métadescriptions des quatre pages légales signalées allongées sans prétendre que les textes sont juridiquement validés. Elles restent noindex et hors sitemap.
- Liens de suggestions vers grains-de-beaute non publié remplacés dans le registre par un guide déjà publié.
- Lien WhatsApp des pages contact aligné avec api.whatsapp.com pour éviter la redirection wa.me. Pas de test réseau de disponibilité Meta revendiqué.
- Illustrations décoratives à alt vide conservées, et aria-hidden ajouté : ne pas inventer de descriptions ni répéter les légendes adjacentes pour satisfaire un scanner.
- Nom Worker aligné avec le nom attendu dans vos journaux. Identifiant D1 remplacé par celui que vous avez fourni : f66b8595-d025-44e5-bc89-a32f69909509. A CONFIRMER dans votre compte avant déploiement ; non vérifié à distance.
- Script de réparation additive du catalogue de 6105 références ajouté, séparé des migrations originales.
- Link headers et Content Signals de v054 conservés. Markdown reste un réglage Cloudflare externe, non activé par cette archive.

## 2. Configuration obligatoire AVANT déploiement
L'URL exacte du NOUVEAU Worker n'a pas été fournie. Pour ne pas en inventer une, SITE_URL conserve temporairement l'ancienne valeur de v054. Ne pas déployer tel quel sur un autre hôte.
Depuis le dossier du projet, avec l'origine exacte copiée depuis Cloudflare :
```
node scripts/configure-target.mjs https://NOM-EXACT.SOUS-DOMAINE-EXACT.workers.dev
```
Remplacer tout l'exemple par l'adresse réelle. Ce script ne fait que modifier wrangler.jsonc localement ; aucun appel réseau. Reporter la même origine dans une éventuelle variable SITE_URL de build Cloudflare, puis committer. Sans slash final.
Le domaine final n'est pas activé. servicePagesApproved reste false : validation médecin et relecture FR/AR avant bascule hors workers.dev. L'activation du domaine nécessite une recette séparée.
Conserver DB et ASSETS comme bindings, pas variables texte. Vérifier que la base visée est celle contenant vos données et appartient au compte de déploiement.

## 3. Variables Cloudflare
Variables texte requises : SITE_URL (origine exacte), BOOKING_ENABLED=true, AGENDA_ENABLED=true, CLINICAL_ENABLED=true, LEGAL_READY=true seulement si consentements et textes validés sinon false, NOTIFICATIONS_ENABLED=false, TURNSTILE_SITE_KEY (vraie clé publique du widget autorisé sur cet hôte).
Secrets : CF_ACCESS_AUD (AUD de l'application Access), CF_ACCESS_ISSUER (https://VOTRE-EQUIPE.cloudflareaccess.com), CMS_ROLES_JSON (objet email en minuscules -> doctor/secretary/moderator), RATE_LIMIT_SALT (générer avec openssl rand -hex 32), TURNSTILE_SECRET_KEY.
L'absence de secrets dans le tableau de build ne prouve pas leur absence. Vérifier dans Settings > Variables and Secrets. Ne pas partager les valeurs.
Protéger /admin, /admin/*, /api/admin et /api/admin/* par Access, vérifier les politiques e-mail et les domaines Turnstile.
Facultatif notifications, laisser absent si désactivé : RESEND_API_KEY (secret), RDV_FROM, RDV_TO, DOCTOR_EMAIL. WhatsApp : WHATSAPP_TOKEN (secret), WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_GRAPH_VERSION, WHATSAPP_TEMPLATE_FR, WHATSAPP_TEMPLATE_AR, WHATSAPP_LANGUAGE_FR, WHATSAPP_LANGUAGE_AR. Utiliser uniquement de vrais identifiants/modèles approuvés, jamais des valeurs factices.

## 4. Réparer la table catalogue manquante
Ne rejouer aucune migration 0001–0004 et ne pas utiliser db:remote / migrations apply en bloc.
1. Exécuter maintenance/diagnostic-lecture-seule.sql dans la console de la bonne base.
2. Si les tables patients/agenda/consultations ne sont pas présentes, arrêter : ce fichier n'installe pas toute l'application et ne restaure pas une ancienne base.
3. Sauvegarder la base avant écriture :
```
npx wrangler d1 export dermatologue-tanger-cms --remote --output=./sauvegarde-privee-avant-reparation.sql
```
4. Après confirmation de la cible et des prérequis, utiliser UNIQUEMENT le correctif :
```
npx wrangler d1 execute dermatologue-tanger-cms --remote --file=./maintenance/reparer-catalogue-seulement.sql
```
Alternative console : le fichier SQL complet est inclus, mais fait environ 3 Mo ; préférer Wrangler plutôt qu'un collage géant. Ne pas exécuter ensuite 0005 en plus.
Ce correctif utilise CREATE IF NOT EXISTS et INSERT OR IGNORE. Il préserve les lignes existantes et ne modifie aucune table patients/rendez-vous. Un schéma de catalogue incompatible doit être analysé séparément ; les comptages ne prouvent pas la justesse de chaque ligne préexistante.
Comptages attendus : cim10 100, ngap 88, medications 5917. Le fichier finit par la requête de vérification.
Les données restent historiques : médicaments 2014, CIM10 sélection fournie, pas une base médicale actuelle certifiée. Sauvegardes privées à ne pas committer dans GitHub.

## 5. Tests réalisés
- 56 tests unitaires réussis.
- Build et seo:check réussis : 26 URL statiques (hors D1), 32 pages contrôlées, aucun avertissement de titres/descriptions au contrôle technique standard.
- Avertissements de sources et relecture médicale absentes au build conservés ; SEO_STRICT n'est pas déclaré réussi.
- Intégrations clinique/agenda sous Node 22 réussies.
- Wrangler deploy --dry-run réussi (ne valide ni existence de la base distante ni secrets ni permissions Cloudflare).
- Réparation SQL testée deux fois sur SQLite local : 100/88/5917, sans doublons.
- Code clinique/PDF, migration 0005 et recherche référentiels comparés à v054 : inchangés.
- Aucun nouveau test visuel navigateur, test de connexion réel ni score Lighthouse revendiqué. Gros chunk JS hérité toujours présent ; pas de gain de performance mesuré annoncé.

## 6. Limites de l'audit fourni
Rapports et CSV joints étudiés comme données fournies, pas comme mesure live indépendante. Le rapport porte la date du 6 décembre 2026, postérieure au 2 décembre 2026 de cette session ; ses relevés ne sont pas présentés comme des faits actuels vérifiés.
Le PDF annonce deux URL au sitemap alors que le projet en génère 26 : vérifier /sitemap.xml sur la version réellement déployée, sa configuration et le cache du scanner après publication.
Les mêmes ancres de navigation et les sélecteurs de langue sur plusieurs pages ne prouvent pas une cannibalisation. Ils sont conservés lorsqu'ils sont utiles. Le nombre de titres, les coordonnées répétées, les avertissements médicaux, les images décoratives et la brièveté d'une page contact ne sont pas corrigés artificiellement.
Aucune suppression de vidéos, de sections, de lien d'administration ou d'accès existant. Pas de contenu médical inventé, pas de fausses dates/sources, pas de promesse de score 100 ou classement.

## 7. Commandes de contrôle
Node 22.12+ ; Node 24 autorisé par engines.
```
npm ci
npm test
npm run build
npm run seo:check
npm run check:worker
```
Après votre déploiement : contrôler FR/AR, sitemap 26 URL, robots Content-Signal, Link sur HTML 200, noindex workers.dev, accès admin refusé sans identité, formulaires Turnstile, disponibilité agenda et comptages du catalogue.
Appliquer les suppressions Git en plus des uploads : functions/articles/ reste absent dans cette archive et doit l'être dans le dépôt cible.
