# Tableau de bord et D1

Flux : formulaire `/#rendez-vous` → `POST /api/appointments` → table D1 `appointments` → `/admin/`.
Les autres menus affichent les modules de `/admin/avance/` dans le tableau de bord.

    npm ci
    npm run db:remote
    npx wrangler secret put TURNSTILE_SECRET_KEY
    npx wrangler secret put TURNSTILE_SITE_KEY
    npx wrangler secret put CF_ACCESS_ISSUER
    npx wrangler secret put CF_ACCESS_AUD
    npm run build:production && npx wrangler deploy
    npx wrangler d1 execute DB --remote --file=sql/commandes-d1.sql

Les rôles des utilisateurs restent ceux de la configuration existante (voir functions/_lib/security.js).
Vérifier : https://dermatologue-tanger.com/api/config doit indiquer `serviceStatus: ready`.
