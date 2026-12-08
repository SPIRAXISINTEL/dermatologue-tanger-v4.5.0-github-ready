# Dr Yassir Chaibi — v0.5.9 : sécurité observée, SEO public et images adaptatives

Projet complet React + Cloudflare Workers/Pages, D1, FR/AR. Agenda, dossiers, PDF et référentiels conservés. Aucun déploiement distant effectué.

**Commencer par [LIRE-EN-PREMIER-v059.md](LIRE-EN-PREMIER-v059.md).** Les anciennes notices restent dans docs/historique.

## Choix respectés
- Contenus publics indexables en production ; préproductions workers.dev/pages.dev noindex.
- Six pages légales préparatoires conservées noindex et hors sitemap, avec leurs canoniques retirés selon votre choix.
- CSP stricte uniquement Report-Only ; CSP minimale existante conservée. Pas d'activation stricte avant test navigateur/Turnstile.
- Aucun DNS, cookie Cloudflare, secret ou donnée D1 modifié.

## Ajouts
- Images portrait adaptées aux écrans et miniature d'en-tête.
- llms.txt public optionnel, limité aux pages et guides existants, sans fausse promesse de classement.
- En-têtes de sécurité cohérents sous Worker ET Pages Functions ; protection serveur de l'HTML admin sous Pages.
- Correctif de routage Pages v058 conservé.

## Validation
75 tests unitaires, build Node 24, SEO, intégrations agenda/clinique et dry-run Worker réussis. Recette HTTP Pages locale réelle : 26 pages publiques, six pages légales noindex sans canonical, CSP Report-Only, llms.txt et refus de l'admin sans identité.

## Construire
```
npm ci
npm test
npm run build
npm run seo:check
```
Pour un site v058 déjà configuré, préférer le ZIP de mise à jour sans configuration : il ne remplace ni wrangler.jsonc ni shared/site-config.js. Pour l'archive complète, conserver/adapter explicitement votre SITE_URL réel et vos bindings avant tout déploiement ; ne pas remettre les valeurs de modèle à la place d'une configuration de production correcte.

**Aucun SQL nécessaire. Pas de garantie d'indexation, de vitesse LCP réelle ou de positionnement.**
