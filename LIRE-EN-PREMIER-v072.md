# v0.7.2 — FAQ et Contact : vrais onglets avec icônes

Livraison complète issue de v071, sources et dist inclus. Aucun déploiement, push Git, changement DNS ou écriture D1 distante.

## Modifications demandées
- `/faq-preparer-consultation/` : quatre onglets à icônes — Bien se préparer, Selon votre motif, Questions pratiques, Après la consultation.
- `/contact/` : cinq onglets à icônes — Coordonnées, Rendez-vous, WhatsApp, Questions fréquentes, Horaires & accès.
- Même fonctionnement sous `/ar/`, sens de lecture RTL, libellés traduits. Les textes existants FR/AR restent la source de contenu, sans réécriture médicale ni ajout d’une traduction médicale manquante.
- Cartes numérotées, encadrés sauge/crème/pêche, coordonnées actionnables, boutons téléphone/WhatsApp/Maps et accordéons reprennent le langage visuel des deux HTML fournis. Les étapes numérotées sont affichées dans l’ordre 01–04, y compris lorsque la source arabe était ordonnée différemment.
- Un seul panneau visible à la fois avec JavaScript. Sélection active vert foncé et icônes fines.
- Menu blanc fourni, fond Flow, footer, URLs principales, métadonnées, sitemap, grilles et fenêtres des quatre services conservés. Le menu rendu côté serveur est identique à celui de v071.
- Horaires et accès repris des données publiques déjà présentes dans le footer et le modèle Contact fourni. Aucune nouvelle carte embarquée ni nouveau service externe.
- Avertissement d’urgence de Contact visible quel que soit l’onglet choisi. Aucun nouveau formulaire ni mécanisme de réservation ; les demandes restent soumises aux canaux et règles existants.

## Interaction et accessibilité
- Vrais onglets ARIA : tablist/tab/tabpanel, un seul élément dans l’ordre de tabulation, panneau au clavier, flèches adaptées au RTL, Home/End, Entrée et Espace.
- Ancres partageables : par exemple `/contact/#whatsapp` ou `/faq-preparer-consultation/#questions`. Rechargement et précédent/suivant restaurent le panneau ; le choix de langue conserve son fragment.
- Sur mobile, seule la barre des onglets défile horizontalement, sans débordement du document. Les cartes passent en deux ou une colonne selon leur contenu.
- Animations discrètes désactivées si « réduire les animations » est demandé.
- Sans JavaScript : tous les panneaux restent lisibles et les liens deviennent des ancres ordinaires. Les accordéons natifs fonctionnent toujours. Le HTML initial contient tous les textes.
- Pour l’impression, les panneaux sont tous affichés.

## Fichiers clés
- `shared/practical-pages.js` : partition des contenus existants, cartes, SVG décoratifs et onglets FR/AR.
- `shared/practical-pages.css` : styles limités aux deux pages, sans redéfinition globale du menu.
- `src/practical-tabs.js` : sélection, historique, ancres et clavier.
- `src/legal.jsx`, `shared/seo-layout.js`, `scripts/build.mjs` : initialisation et rendu statique/Worker partagé.
- `src/SiteHeader.jsx` : seul ajustement fonctionnel du menu, conservation du fragment lors du changement de langue sur les pages pratiques.
- `tests/practical-pages-v072.test.mjs` : présence de chaque paragraphe/titre source, actions correctes dans les deux langues et absence de scripts importés.
- `content-sources/practical-v072/` : références originales privées. Leurs scripts Cloudflare Challenge ne sont pas repris dans l’application ni dans dist.

## Recette de cette version
- Build production Node 24 : PASS.
- 111 tests : PASS.
- 20 scénarios onglets : quatre largeurs (1440/1214/768/390), deux langues, deux pages, activation de chaque panneau, clavier, rechargement, historique, changement de langue et fonctionnement sans JavaScript : PASS.
- 81 scénarios de non-régression grilles/fenêtres de lecture : PASS.
- 37 scénarios fond Flow/menu : PASS. Total navigateur : 138 scénarios.
- 78 pages HTTP statiques : titres/langues/RTL, lectures directes, fichiers servis identiques au disque et chemins inconnus 404 : PASS.
- SEO : 86 pages, zéro erreur bloquante ; avertissements historiques de taille des deux accueils seulement.
- Liens : 88 HTML, 4131 liens, aucun lien sans nom accessible.
- Intégrations agenda et clinique sur SQLite local : PASS.
- Worker compilé à blanc (`deploy --dry-run`) : PASS, aucun déploiement.
- Textes sources, Worker/API/fonctions/migrations/configuration, moteur Flow, styles du menu et moteur des fenêtres comparés à v071 : inchangés. Détail dans `docs/PRESERVATION-v072.json`.

## Utilisation et réserves
Node 24 : `npm ci`, puis `npm run build:production`. `dist/` est déjà généré. Playwright/Chromium est optionnel pour rejouer les tests navigateur, pas pour compiler.

Ne pas publier l’archive entière ni les sources privées : ne publier que les artefacts prévus par la configuration d’hébergement. Pas de migration nécessaire. Ne pas rejouer les migrations existantes ; statut distant de 0005 inconnu. Les réserves juridiques/CNDP et dates/sources médicales restent à valider. Aucun test distant Access/Turnstile effectué. Avant un éventuel déploiement autorisé, vérifier SITE_URL et les variables Cloudflare.
