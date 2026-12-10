# v0.7.1 — Menu de référence et fond Flow

Version complète issue de v070. Sources et dist inclus. Aucun déploiement, push Git, changement DNS ou écriture D1 distante.

## Menu
Barre blanche unique de 71 px de haut, à 4 px du haut, bords arrondis, identité à gauche, neuf rubriques avec icônes puis utilitaires à droite. Espacements et proportions ajustés sur la capture `image-55.png` (1214 px de large). La barre tient sur une seule ligne dès 1200 px, sur l’accueil, les pages internes et légales FR/AR. En dessous, mise en page tablette et menu mobile conservés : on ne comprime pas les neuf liens dans 390 px.

## Fond fourni
- Adaptation du vrai moteur de `flow-bg.html` et de son illustration incorporée, convertie en WebP fingerprinté. Aucune image générée.
- Calque décoratif fixe derrière les pages publiques, légèrement transparent pour préserver les textes. Portrait du docteur conservé.
- Aucun clic intercepté par le canvas ; fenêtres de lecture opaques, menu et contrôles au-dessus.
- Bouton pause/reprise accessible en FR/AR. Animation limitée à 30 images/seconde, densité et résolution réduites pour limiter la charge, suspension en onglet masqué.
- Si « réduire les animations » est activé, fond fixe par défaut ; lancement possible seulement par action explicite. Une activation de la préférence pendant la lecture stoppe l’animation.
- Script Cloudflare Insights/token de statistiques du fichier fourni non repris. Aucun nouvel appel externe nécessaire au fond.
- Sans JavaScript : contenu, menu et liens de lecture statiques conservés ; absence d’animation.
- Dossier `content-sources/flow-v071/` : HTML, capture et rapport PDF originaux privés, jamais copiés dans dist. Ne pas publier ce dossier.

## PDF joint
Il s’agit d’un rapport d’audit SEO, et non d’un dépôt source. Il a été lu à titre de diagnostic ; cette version ne réécrit pas les textes médicaux pour ajouter des mots-clés et ne transforme pas les illustrations décoratives en contenus significatifs.

Le rapport compte les ALT vides parmi les ALT manquants. Les images décoratives ont volontairement `alt=""` : conserver cette règle d’accessibilité plutôt qu’inventer une description répétitive. Le canvas est lui aussi décoratif et masqué aux technologies d’assistance.

Les 48 liens de lecture introduits en v070 restent `noindex, follow`, hors sitemap : cela explique l’augmentation des URL non analysables de l’audit et n’est pas une erreur de routage. Les quatre hubs restent indexables. Les remarques éditoriales/hiérarchie de titres du PDF ne sont pas annoncées comme corrigées par cette livraison visuelle. Un nouvel audit du site distant ne reflétera ces fichiers qu’après un éventuel déploiement autorisé.

## Vérifications de cette archive
- Build production Node 24 : PASS.
- 108 tests automatisés : PASS.
- 81 scénarios navigateur : cartes, fenêtres, URL, historique, langues, clavier et absence de JS : PASS.
- 37 scénarios supplémentaires : fond et pause, réglage d’animation réduite, menu et absence de chevauchement, largeurs 1440/1366/1214/1024/768/390, FR/AR, accueil/services/légal : PASS.
- 78 pages testées en HTTP statique : titres, langues/RTL, contenu servi identique au disque, chemins inconnus 404 : PASS.
- SEO : 86 pages, zéro erreur bloquante ; seuls les avertissements historiques de taille HTML des deux accueils restent.
- Liens : 88 HTML, 4095 liens, aucun sans nom accessible.
- Intégrations agenda/clinique SQLite et compilation Worker à blanc : PASS. Aucun test distant Access/Turnstile ni déploiement.
- Sources médicales, configuration, Worker, fonctions, migrations et comportement des popups comparés à v070 : inchangés (rapport de préservation joint).

## Utilisation
Node 24 : `npm ci`, puis `npm run build:production`. `dist/` est déjà compilé. Ne publier que les fichiers destinés à l’hébergement, jamais l’archive entière ou les sources privées. Playwright et Chromium sont optionnels pour rejouer les recettes navigateur, pas pour le build.

Pas de migration nécessaire. Ne pas rejouer les migrations existantes ; statut distant de 0005 toujours inconnu. Réserves juridiques/CNDP et dates/sources médicales à valider, sans invention. Vérifier SITE_URL et les variables Cloudflare avant tout déploiement explicitement autorisé.
