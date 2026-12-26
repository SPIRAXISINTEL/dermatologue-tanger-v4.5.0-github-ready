# Nouveau tableau de bord /admin/

## Déployer (dans cet ordre, AVANT de pousser sur GitHub si Cloudflare déploie à chaque push)

    npm ci
    npx wrangler d1 export DB --remote --output=sauvegarde-avant-0006.sql   # hors du dépôt ensuite : données patients
    npx wrangler r2 bucket create cnss-dossiers                            # R2 doit être activé sur le compte
    npx wrangler d1 migrations list DB --remote                            # seule 0006_cabinet.sql doit apparaître
    npm run db:remote
    npm run build:production && npm test
    npx wrangler deploy

Si la liste montre aussi 0001 à 0005 alors que la base est déjà remplie, ne pas appliquer : les migrations
ont été jouées à la main et il faut d'abord les marquer comme appliquées.

Les secrets existants sont réutilisés : CF_ACCESS_ISSUER, CF_ACCESS_AUD, CMS_ROLES_JSON.
Le bucket R2 doit rester privé (pas d'accès public r2.dev ni de domaine).

## Ce qui est branché
- Demandes du formulaire public et agenda : table `appointments` (mêmes règles de conflit et notifications).
- Patients : `clinical_patients` (partagés avec /admin/avance/) + `cabinet_beneficiaries`.
- Consultations et feuilles : `cabinet_consultations`, `cabinet_dossiers`. Elles sont distinctes
  des consultations validées de /admin/avance/.
- Archives des feuilles : R2 `dossiers/<id>/<date>/` (HTML + instantané JSON, SHA-256).
- Rôles : donnés par Cloudflare Access ; les droits du secrétariat sont enregistrés dans D1.

## Limites
Chargement : 2000 patients, 500 rendez-vous (confirmés : 60 derniers jours), 1000 consultations et feuilles.
