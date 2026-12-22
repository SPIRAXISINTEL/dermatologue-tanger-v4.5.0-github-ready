# Export photos — Cloudflare Pages

Base : SPIRAXISINTEL/dermatologue-tanger-v4.5.0-github-ready, commit 56b60a3876976123a28f06ddd26e83a753a6f4fc.

38 images WebP issues de drpictures.zip, associées aux sujets des articles FR/AR. Les maquettes servent de référence, leurs textes ne sont pas importés. Trois photos disponibles uniquement dans les maquettes sont extraites sans texte. Portrait du médecin, logo et fond conservés.

Les changements de code concernent uniquement les références et l’affichage des images dans les cartes, articles et fenêtres de lecture. Aucun changement de configuration Cloudflare, formulaire, migration, dépendances ou texte médical. Tests des anciennes images actualisés.

## Cloudflare
Archive complète avec sources, fonctions Pages et dist reconstruit. Projet Pages existant : conserver les bindings, secrets et paramètres existants ; Node 24 ; commande de build habituelle ; sortie dist. Aucun commit, push ou déploiement effectué.
Ne pas remplacer l’application Pages et ses fonctions par un simple téléversement statique de dist : les API nécessitent les fonctions et bindings existants. Reconstruire depuis les sources sur votre workflow Pages habituel.

## Aperçu HTML
preview/site-preview.html, également fourni séparément sous Validation-Photos-Articles-FR-AR.html : export autonome de 82 routes publiques FR/AR, avec photos intégrées, navigation et fenêtres de lecture. Validation visuelle uniquement ; envoi de formulaires désactivé. Sélecteur supérieur pour consulter chaque article.

## Contrôles
- 90 HTML comparés au build original : aucun changement de texte, hors scripts/styles.
- content/readers-v074.json : seules les propriétés image changent, autres propriétés identiques.
- Build réussi ; 130 tests réussis ; SEO : 88 pages / 82 URLs sans problème bloquant.
- 96 fenêtres de lecture FR/AR sur ordinateur et mobile : photos chargées.
- Export HTML autonome testé : FR/AR, photos et fenêtre de lecture hors ligne.
- npm ci signale une vulnérabilité high dans les dépendances verrouillées existantes. Aucun upgrade dans cette mission visuelle ; cet export ne constitue pas une nouvelle certification de sécurité.

Correspondances et contrôle texte : docs/ARTICLE-PICTURES-*.json ; diff scripts : docs/ARTICLE-PICTURES-SOURCE.diff ; journaux : docs/validation-photos/.
Les anciens documents conservés décrivent leurs versions historiques ; ce document décrit cet export photos.
