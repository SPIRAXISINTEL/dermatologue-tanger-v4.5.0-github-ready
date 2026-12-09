# v0.6.4 — Publication intégrée des sept contenus autorisés

## Ce qui change
Vous avez explicitement confirmé « OUI VALIDE FAIRE TOUT » après la question sur la validation médicale et les actes réellement proposés. Les six pages de services FR/AR et le contenu long de l’index arabe sont maintenant intégrés au générateur, et non laissés uniquement en brouillons. L’autorisation est enregistrée dans content/service-release.mjs. Aucun diplôme, résultat garanti, tarif, note ou avis n’a été inventé. Aucune date de relecture médicale n’a été ajoutée arbitrairement aux articles historiques.

Les corps des trois services sont dans content/pages/<slug>.<lang>.html. Leurs H1, titres SEO et descriptions sont dans serviceMetadata, appliqués au registre. L’index arabe reste une CollectionPage avec ses cartes de guides existantes, enrichie par arabicHubHTML. Chaque page possède un seul H1 ; l’en-tête, le footer, le sélecteur FR/AR, la barre sociale et les fonctions du site sont conservés.

Les sept propositions fournies étaient plus courtes que les quantités annoncées dans le texte collé, notamment en arabe. Des sections pratiques distinctes de préparation, d’information avant décision et d’usage raisonné des guides ont été ajoutées. Les six services renvoient chacun aux deux autres services et au guide de préparation. La typographie du téléphone arabe est corrigée, les demandes de rendez-vous ne sont pas présentées comme des réservations automatiquement confirmées. Quelques généralisations de soin ont été nuancées, sans prescription individualisée.

## Volumes réels
Comptage simple du texte HTML dépouillé des balises, avant chrome commun (les méthodes des outils SEO peuvent différer) :
- Dermatologie médicale FR : environ 926 mots.
- Chirurgie dermatologique FR : environ 778 mots.
- Médecine esthétique FR : environ 756 mots.
- Dermatologie médicale AR : environ 768 mots.
- Chirurgie dermatologique AR : environ 759 mots.
- Médecine esthétique AR : environ 732 mots.
- Corps éditorial de /ar/conseils/ : environ 732 mots, auxquels s’ajoutent les cartes de guides.
Tous dépassent 700 mots. La première page dépasse légèrement la cible indicative 700–900 ; son contenu utile n’a pas été supprimé pour respecter un compteur artificiel.

## Construction et configuration
Node 24 recommandé. Sur v063 : extraire le correctif à la racine, puis :
```
npm ci
npm test
SITE_URL=https://dermatologue-tanger.com npm run build
npm run seo:check
```
L’environnement SITE_URL du build doit correspondre au vrai domaine, comme les variables du runtime publié. Le correctif ne remplace ni wrangler.jsonc ni shared/site-config.js : les réglages de production sont préservés. Le modèle hérité du projet complet contient toujours une origine workers.dev : ne pas l’utiliser à la place de votre origine réelle.
Le verrou de build hérité accepte maintenant l’autorisation explicite serviceReleaseApproved pour cette publication validée. Il n’est pas nécessaire d’écraser tout site-config.js pour activer les six services. L’autorisation ne valide pas automatiquement d’autres futurs contenus.
Aucun SQL, migration ou changement de binding nécessaire. Ne pas lancer db:remote ni rejouer les migrations pour cette mise à jour.

## Fichiers de publication
Le projet complet contient les sources de toutes les pages et fonctions ; son build de production a été testé. Le ZIP complémentaire SEPT-PAGES contient sept vrais documents HTML complets aux chemins :
- dermatologie-medicale-tanger/index.html
- chirurgie-dermatologique-tanger/index.html
- medecine-esthetique-tanger/index.html
- ar/dermatologie-medicale-tanger/index.html
- ar/chirurgie-dermatologique-tanger/index.html
- ar/medecine-esthetique-tanger/index.html
- ar/conseils/index.html
Ce ne sont pas de simples fragments dont il faut recopier le commentaire dans le head. Ces fichiers générés sont fournis pour contrôle ou fusion dans un site complet existant. NE PAS déployer uniquement le ZIP des sept pages sur le projet entier : il ne remplace pas les autres pages, images, fonctions, API ou protections Access. Recommandation : reconstruire et publier le projet complet via votre pipeline existant. Les empreintes CSP doivent correspondre au nouveau HTML : conserver le _headers généré et le middleware/runtime du projet. Une fusion isolée impose aussi la mise à jour des règles de hashes ; ne pas mélanger un ancien _headers avec des scripts inline nouveaux.

## Routage : aucun blocage identique démontré
Le dernier contrôle public avant cette intégration a trouvé quatre URL arabes différentes : 200, titres, H1, tailles et SHA-256 différents. Le texte collé affirmant quatre copies de la même page n’était donc pas confirmé. Aucun catch-all vers une seule page arabe ajouté, aucun correctif arbitraire de production.
Recette v064 sur un vrai runtime Wrangler local : les sept URL répondent directement 200 avec des H1/titres et empreintes différents, des canoniques https://dermatologue-tanger.com conformes et des corps principaux de plus de 700 mots. /ar/conseils/ ne cible pas طنجة dans son titre/H1. Résultats : docs/SEPT-PAGES-v064.json.

## Validation
95 tests unitaires réussis ; build ciblant explicitement le domaine public ; SEO 32 pages/26 URL sitemap sans blocage ; intégrations agenda et clinique ; Worker dry-run. Inventaire : 779 liens sur 34 fichiers HTML, aucun lien sans nom accessible.
Liens externes du chrome des sept pages contrôlés : Cabdivin, DabaDoc, Doctori, Facebook = 200 ; Sahha = 403, Instagram = 429. Ces deux restrictions/challenges ne prouvent pas la suppression des profils. Leurs liens fournis sont conservés ; il serait faux d’annoncer « zéro 4xx » ou de désactiver les protections pour obtenir un score. Détails : docs/LIENS-EXTERNES-v064.json. CIOC reste supprimé.
Avertissement non bloquant conservé : accueil arabe au-dessus du seuil interne de 50 Kio. Les anciens guides non concernés peuvent rester courts et sans date de relecture attestée. Les six pages légales restent noindex et hors sitemap.
Pas de recette visuelle navigateur, pas de validation externe Rich Results/Schema.org, pas de nouveau crawl Seobility ou garantie de 100 %, de score Content >90 %, de rich result ou de position locale.

## Étapes externes restant à effectuer
1. Commit/push via votre dépôt et vérifier que le build est bien publié en Production, pas seulement en Preview. Aucun commit précis ni déploiement distant n’a été confirmé par cet assistant.
2. Recontrôler les sept URL après publication ; ne pas confondre succès local et publication effective.
3. Dans les outils de validation, vérifier le HTML public final ; dans Search Console, inspecter les URL canoniques HTTPS et demander l’indexation si pertinent. Demander l’indexation d’un http://www redirigé n’est pas un moyen de corriger robots.txt : contrôler plutôt le fichier robots et la destination canonique. Le rapport exact et l’URL affectée sont nécessaires pour diagnostiquer toute alerte restante.
4. Fiche Google : ne modifier le nom que pour refléter le nom réellement utilisé par le cabinet et sa signalétique, pas pour forcer une égalité de chaînes avec le JSON-LD. Choisir uniquement les catégories/services réellement applicables. Les avis doivent être sollicités de manière neutre, sans sélection des seuls patients satisfaits, récompense ni divulgation de données de santé.
5. Mesurer le nouveau score et les impressions après indexation. Aucun suivi automatique ni contrôle à une date future n’est programmé.

Aucun déploiement, changement DNS, fiche Google, Search Console, secret ou base distante modifié. Les jetons Git copiés n’ont pas été utilisés ou enregistrés ; les révoquer s’ils restent valides. Les archives ne contiennent ni .git ni credentials, node_modules, cache Wrangler ou base locale.
