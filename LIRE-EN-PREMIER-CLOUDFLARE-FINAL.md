# Export final Cloudflare — GA4 direct et URLs Search Console

## Configuration retenue
GA4 direct : **G-294BWGM9W6**, uniquement après consentement. Aucun conteneur GTM installé et aucun secret Measurement Protocol inclus. Révoquer le secret communiqué dans la conversation ; aucune API Measurement Protocol n’est nécessaire à l’intégration navigateur.
Les photos, variantes responsives, corrections performance, WhatsApp +212 661 71 24 84 et textes approuvés sont conservés. Aucun changement de dépendances ni de configuration Cloudflare distante.

## Corrections de routage de cette livraison
| Ancienne URL | Réponse préparée |
|---|---|
| /sitemap-cms.xml | 301 vers /sitemap.xml |
| /articles et /articles/ | 301 vers /conseils/ |
| /ar/articles et /ar/articles/ | 301 vers /ar/conseils/ |
| /Dermatologue et /Dermatologue/ | 301 vers /docteur/ |
| /index.html | 301 vers / |
| /ar/index.html et /ar | 301 vers /ar/ |
| /videos/ et variantes exactes | 410 Gone : aucune page vidéo publiée n’existe dans la source fournie |

Les règles existent dans public/_redirects pour les alias fixes Pages et dans shared/legacy-public-routes.js, utilisé par le middleware Pages et le Worker. Les pages 410 réutilisent la présentation 404 sans créer de contenu fictif. Une URL réellement inconnue reste 404. Le support 410 dépend des fonctions/Worker, pas d’un hébergement statique seul.
Aucune redirection globale de tous les liens cassés vers l’accueil : ce serait un risque de soft-404. Pour restaurer une véritable page vidéo indexable, fournir des vidéos et un contenu validé au lieu de modifier le statut de la page d’erreur.

## Diagnostic des exemples Search Console
Les réponses de production observées sont archivées dans docs/validation-finale-gsc/exact-gsc-live-check.json. Elles ne sont pas une consultation de votre compte Search Console.
- Les 20 articles pédiatrie/laser contrôlés permettent déjà l’indexation en production, et les six pages légales aussi. Leurs canonical et protections de cette livraison sont conservés ; aucun nouveau faux correctif noindex ajouté.
- /index.html et /ar/index.html redirigent déjà en production avec 308 vers les destinations correctes. « Page avec redirection » est attendu pour ces doublons, qui ne doivent pas être indexés séparément.
- http://dermatologue-tanger.com/ redirige vers HTTPS. http://www.dermatologue-tanger.com/ traverse actuellement deux 301 puis arrive sur l’accueil HTTPS principal : pas de boucle reproduite. Le Worker www séparé, DNS, règles HTTPS et configuration distante ne sont pas modifiés. Une seule étape serait une optimisation de configuration, pas une obligation pour l’indexation.
- /ar redirige déjà correctement vers /ar/ en production. Aucune boucle reproduite.
- /medecine-esthetique-tanger/injections-esthetiques/ renvoie 200, index et canonical correct. Il est inclus au sitemap. « Explorée, actuellement non indexée » relève de la sélection de Google ; pas de garantie d’indexation ni de modification médicale artificielle.
- /sitemap.xml renvoie du XML 200. Ce fichier se soumet dans le rapport Sitemaps ; ce n’est pas une page destinée aux résultats de recherche. Son absence des résultats n’est pas une erreur à corriger.
- Les quatre 404 listés ont été reproduits : anciens sitemap, hub articles, URL médecin et vidéos. Trois ont un remplacement pertinent ; le dernier est retiré explicitement avec 410.

Les exclusions privées et techniques restent intentionnelles : admin, API, 404/410, lecteurs JSON, document technique Analytics et previews. Ne pas chercher à supprimer tout noindex du dépôt.

## Déploiement Cloudflare Pages
1. Décompresser ce ZIP complet et mettre à jour le dépôt utilisé par le projet Pages existant. Aucun commit/push n’a été effectué par l’assistant.
2. Utiliser Node 24, votre commande de build habituelle et le dossier de sortie **dist**. Conserver les fonctions Pages, bindings D1, variables, secrets Turnstile et contrôles de sécurité existants.
3. Ne pas téléverser uniquement dist comme un site statique en pensant conserver les API et le statut 410 : ils nécessitent les fonctions ou le Worker existants. La source complète est incluse pour reconstruire le projet.
4. Aucune migration distante n’est ajoutée ou exécutée. Les cinq migrations existantes ont été appliquées seulement à une base SQLite/D1 locale de test, nécessaire au sitemap dynamique.
5. Après déploiement, vérifier en production : anciens sitemap/articles/médecin en 301, /videos/ en 410, pages canoniques en 200 et index, /sitemap.xml en XML 200.
6. Dans Search Console : soumettre https://dermatologue-tanger.com/sitemap.xml, inspecter les DESTINATIONS canoniques en direct, demander l’indexation des pages prioritaires puis utiliser Valider la correction pour les catégories réellement corrigées. Les doublons redirigés et pages retirées doivent rester exclus, même après réussite technique.

Google peut conserver temporairement les exemples et décide de l’indexation. Aucun délai ou positionnement garanti. Aucune action Search Console distante effectuée.

## Analytics et vie privée
L’intégration et la notice de la livraison performance sont conservées : aucun appel Google avant accord, refus et retrait accessibles. Mesure limitée aux pages accueil/contact avec métadonnées génériques, sans formulaire ni parcours médical, dans un document technique séparé.
Valider le traitement et la notice avec le responsable du cabinet avant déploiement. Vérifier dans la propriété GA4 les réglages de mesure améliorée, rétention et publicité. Aucun réglage du compte Google n’a été modifié ici ; aucune réception d’événement réelle n’est certifiée. Les tests interceptent Google pour ne pas produire de faux trafic. Voir LIRE-EXPORT-PERFORMANCE-SEO.md pour les limites détaillées.

## Preuves de validation
- Build réussi ; **141 tests réussis**.
- Runtime Cloudflare local workerd : **88 pages publiques** en 200, sans noindex et avec canonical attendu.
- Six alias vérifiés : une seule redirection, destination finale 200.
- /videos/ =410 ; URL inconnue =404.
- Tests de parité Worker/Pages pour les redirections et 410.
- Navigateur FR/AR, mobile/bureau : aucune erreur JavaScript, aucun appel Google avant accord ; acceptation, refus, retrait et absence de suivi sur l’article médical testés.
- Vérification SEO : sitemap 88 URLs, aucune erreur bloquante. Les avertissements de taille HTML et d’absence de données structurées sur les pages légales restent visibles.
- workerd accepte 10 règles de redirection et 91 règles d’en-têtes.
- Sources médicales, photos, copie et dépendances inchangées par rapport à la livraison performance.
- La vulnérabilité high signalée lors de l’installation antérieure reste hors de cette correction ciblée. Ne pas assimiler ces tests à une certification de sécurité complète.

## Aperçu HTML
preview/site-preview.html est identique au fichier séparé Validation-FINALE-GA4-SEO-FR-AR.html : 88 routes publiques, mêmes photos et styles que ce dist. Il s’agit d’un export visuel autonome ; les redirections HTTP, services réseau, envois et Analytics ne s’exécutent pas comme sur le runtime Cloudflare.
Les documents conservés de livraisons précédentes sont historiques ; ce fichier décrit l’export actuel.
