# SEO vérifié — correctif ciblé

Base : dernière archive DISCOVERY fournie dans cette conversation, et non une nouvelle copie GitHub. Modification de production : ajout des trois liens hreflang réciproques dans les six pages légales publiques. Aucun texte médical, photo, mise en page ou paramètre Cloudflare modifié. Canonicals sans slash des pages légales conservés. Avertissements de brouillon juridique conservés.

## Validation
- Build réussi, 155 tests réussis, contrôle SEO sans problème bloquant.
- Les six fichiers HTML générés ont un canonical unique, trois hreflang et restent indexables.
- Audit du site en ligne : 88 URL du sitemap en HTTP 200, canonical propre et au moins un lien HTML entrant depuis une autre page du sitemap. Aucun titre ou description dupliqué détecté. Ces constats correspondent au crawl enregistré, pas à une garantie pour tous les robots.
- Les deux pages prétendument absentes et le favicon existent. Redirection HTTP vers HTTPS constatée. Aucun challenge reproduit pendant ce crawl.
- Avertissements restants : taille HTML de l’accueil, absence de données structurées sur certaines pages légales. Pas de contenu inventé pour satisfaire un outil.

## Cloudflare : investigation à effectuer dans le tableau de bord
1. Reproduire le blocage avec l’outil concerné ; noter heure UTC, URL, statut et identifiant CF-Ray, sans collecter de données patient.
2. Retrouver l’événement dans Security Events et identifier précisément produit, règle et action. Un titre « Just a moment » ne permet pas d’accuser Bot Fight Mode.
3. Vérifier la provenance des robots avec les fonctions de vérification Cloudflare ; un User-Agent Googlebot seul ne prouve rien.
4. Examiner les erreurs 504 avec Ray ID, date, URL, réponse edge/origine et journaux disponibles. Le total Early Hints communiqué n’a pas été vérifié ; ne pas conclure à sa cause.
5. Si une règle bloque un client légitime, proposer une exception étroite, temporaire et réversible adaptée au produit. Ne pas autoriser globalement tous les User-Agent ni désactiver les protections admin/API, Turnstile ou D1.
6. Retester le robot affecté, robots.txt, sitemap et URLs FR/AR après toute modification approuvée. Une requête de validation dans Search Console ne garantit pas l’indexation.

Aucun déploiement, commit, push, réglage DNS ou changement distant effectué. Projet Pages derma, sortie dist et configuration existante conservés. Aperçu HTML visuel uniquement, envois désactivés. Les preuves et logs figurent dans docs/validation-live-verified/. Les preuves plus anciennes concernent les versions précédentes ; aucun nouveau test navigateur ou test runtime Cloudflare n’est revendiqué pour cette version.
