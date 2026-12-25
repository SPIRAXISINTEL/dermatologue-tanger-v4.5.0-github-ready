# Livraison actuelle — WhatsApp, indexation et photos conservées

## Modifications
- WhatsApp : https://wa.me/212639320407 ; affichage +212 639 32 04 07 / 06 39 32 04 07. Le fixe 05 39 32 04 07 reste inchangé.
- Six pages légales FR/AR : remplacement de noindex par index, follow, max-image-preview:large ; canonical absolu sans .html ; ajout au manifeste et au sitemap, désormais 88 URLs.
- robots.txt source : sitemap sur le domaine de production.
- Aucune modification des images, de la mise en page, des textes hors numéro WhatsApp, des dépendances, secrets, bindings, migrations ou paramètres distants.
- Protection noindex conservée pour administration, API privées, previews techniques et 404. La présence de ces protections dans le ZIP est normale.

## Diagnostic réel du site public
20 URLs d’articles FR/AR vérifiées (incluant toutes celles fournies et deux contreparties) : 200, meta index, aucun en-tête X-Robots-Tag noindex. Il n’y avait donc pas de nouveau correctif noindex à inventer pour ces articles. L’ancienne erreur des chapitres est déjà corrigée dans cette base. Une ancienne entrée Search Console ne prouve pas qu’elle est encore présente.
Six pages légales : encore noindex sur le site en ligne lors du contrôle ; corrigé dans cet export, pas déployé.
Les alias .html renvoient au contenu légal et doivent continuer à rediriger vers la version sans extension ; canonical ajouté sur la destination. www redirige vers le domaine principal avec une page indexable ; aucun changement de ce Worker séparé.
Les avertissements de relecture/version préparatoire présents dans les pages légales ne sont ni supprimés ni assimilés à une validation juridique.

## Après déploiement
1. Utiliser le workflow Cloudflare Pages existant : Node 24, commande habituelle et dossier de sortie dist. Conserver fonctions, bindings et secrets existants.
2. Vérifier les URLs de production via l’inspection en direct de Search Console : réponse 200, indexation autorisée et canonical attendu.
3. Pour les articles : demander une nouvelle indexation sur les principales pages corrigées historiquement, puis utiliser « Valider la correction » dans le rapport concerné.
4. Vérifier/soumettre https://dermatologue-tanger.com/sitemap.xml (88 URLs dans cet export).
5. Les alias .html et www sont des redirections : ne pas chercher à indexer ces doublons ; inspecter la destination canonique.
Le traitement dépend de Google ; aucune garantie de délai ou d’indexation. Aucune action Search Console, aucun déploiement, commit, push, changement DNS ou Cloudflare distant effectué ici.

## ZIP et HTML : même build
Sources complètes, fonctions Pages existantes et dist reconstruit sont inclus. preview/site-preview.html est identique au fichier séparé Validation-WhatsApp-SEO-FR-AR.html. Export visuel autonome : 88 routes FR/AR et images intégrées, généré à partir de ce dist. Les formulaires sont désactivés dans cet aperçu uniquement. Ce n’est pas un déploiement de production et il ne reproduit pas les services réseau privés.
Ne pas remplacer le projet Pages avec fonctions par un simple site statique dist : les API dépendent des fonctions et bindings existants.

## Validation
- Build réussi, 130 tests réussis.
- SEO : 88 pages contrôlées, 88 URLs de sitemap, aucune erreur bloquante. Les pages légales n’ont pas de données structurées : avertissement non bloquant conservé.
- 90 fichiers HTML comparés à la livraison photos : aucun changement de texte hors WhatsApp.
- Tous les fichiers image source identiques à la livraison photos.
- Ancien numéro WhatsApp absent des HTML/JS/JSON de dist.
- 96 fenêtres de lecture FR/AR vérifiées sur ordinateur/mobile ; aperçu HTML autonome testé.
- Logs et réponse live : docs/validation-whatsapp-seo/. Résultat comparatif : docs/WHATSAPP-SEO-ACCEPTANCE.json.
- Dépendances verrouillées inchangées : l’installation précédente signalait une vulnérabilité high ; pas de mise à niveau dans cette tâche ciblée ni de nouvelle certification sécurité.

Les documents de versions antérieures conservés dans docs sont historiques. Ce fichier décrit cette livraison.
