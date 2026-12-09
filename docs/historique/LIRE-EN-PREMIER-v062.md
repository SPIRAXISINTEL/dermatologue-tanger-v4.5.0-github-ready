# v0.6.2 — JSON-LD bilingue et liens internes

## Livrables
Projet complet React + Cloudflare Workers/Pages issu de v061, sans refonte graphique ni changement de logique agenda/clinique. Correctif v061 → v062 fourni séparément : il ne remplace ni wrangler.jsonc ni shared/site-config.js.
Les sources complètes incluent tous les actifs, modèles, migrations et notices. Aucun node_modules, cache Wrangler, base locale, jeton Git ou dossier .git inclus. Les anciennes notices sont des références historiques : commencer par celle-ci.

## Ce qui a été corrigé
- Coordonnées explicitement fournies : latitude 35.77872434473916, longitude -5.809560229387601. Stockées dans shared/identity-config.js, utilisées par le générateur commun sur les pages FR/AR, y compris les réponses dynamiques.
- Physician : geo, alternateName dans l’autre langue, sameAs avec Maps en premier puis les cinq références sociales/annuaires retenues. Person : alternateName et les cinq références, sans Maps. CIOC Trade et Cabdivin retirés de ces deux tableaux JSON-LD ; les liens visibles du menu des annuaires sont conservés, conformément à l’intégration sociale précédente.
- Physician, Person et WebSite gardent les mêmes @id dans les deux langues ; leurs URL d’entité pointent vers la racine. Les WebPage ont chacune leur URL FR/AR. Adresse et ville localisées en arabe ; téléphone et horaires inchangés.
- Le JSON-LD de l’accueil utilise le titre et la description réels des modèles SEO, pas un second jeu de chaînes divergent. Un seul graphe JSON-LD par page. Ne pas coller un bloc supplémentaire par-dessus le générateur existant.
- ProfilePage /docteur/ conserve mainEntity vers Person. mainEntityOfPage n’est plus ajouté aux pages de présentation/service/contact ; il est limité aux articles. La présence d’un Person dans @graph ne suffit pas à transformer une page en ProfilePage : le médecin n’a donc pas été supprimé artificiellement.
- Textes de navigation des sections de l’accueil distingués des pages autonomes : « Le cabinet », « Nos expertises », « Nos conseils » et équivalents arabes. Destinations et structure de l’en-tête inchangées.
- Liens de langue des pages HTML : nom accessible et texte complémentaire hors écran précisent le titre de la page traduite ; le libellé visible de langue reste compact. Les CTA des articles CMS portent aussi le titre en complément hors écran.

## Lecture correcte du rapport fourni
Le PDF joint s’intitule « Identical anchor text for different pages » : il répertorie six groupes de textes réutilisés, notamment Français/العربية. Il ne démontre pas à lui seul l’existence d’ancres vides ni une pénalité Google. Un sélecteur de langue répété ou un lien Accueil répété est une navigation normale ; il n’est pas pertinent de rendre tous les mots du site artificiellement uniques.
Le texte « no anchor text » collé séparément ne précise pas pour chaque entrée le lien HTML source concerné. Une URL découverte via sitemap, hreflang ou une référence JSON-LD n’est pas une ancre HTML sans texte. Le nouveau contrôle inventorie les vrais éléments <a>, leur texte/alt image et leur nom accessible : docs/LIENS-v062.csv et docs/CONTROLE-LIENS-v062.json. Résultat : 796 liens, 34 fichiers HTML, aucun lien sans nom accessible. Certaines icônes ont volontairement un aria-label plutôt qu’un texte visible.
Les six pages légales restent préparatoires, accessibles, noindex et hors sitemap selon votre choix. « Page is not relevant » dans l’outil n’est pas une raison de supprimer ces pages ou de les indexer. Il faut relancer le crawl après publication pour actualiser les observations anciennes.

## Vérification des coordonnées / Maps
Le lien Maps fourni a été ouvert et mène à une fiche du Dr Yassir Chaibi à l’adresse et au téléphone du cabinet. L’URL finale de la fiche contient une position de lieu proche (35.7786993, -5.8095569), à environ trois mètres des coordonnées transmises. Les coordonnées EXACTES que vous avez fournies sont conservées ; ne pas confondre le centre d’affichage de la carte avec le pin du lieu. Le lien court existant n’a pas été remplacé par une URL comportant des paramètres temporaires. Aucun avis ni note Google importé.

## Dates et promesses non reprises
Le texte collé proposait dateModified=2026-12-08, postérieure à la date de session (2 décembre 2026). Aucune nouvelle date future ou date de relecture médicale n’a été créée. La valeur historique homeUpdated de la configuration est conservée, à faire confirmer comme date réelle de mise à jour éditoriale ; le build ne la change pas automatiquement. geo et sameAs décrivent l’entité : ils ne garantissent ni position locale, ni délai d’indexation, ni rich result. Aucune validation externe Schema.org/Google Rich Results ni soumission Search Console n’est revendiquée.

## Installation sûre
1. Sauvegarder le projet et les réglages de production.
2. Sur v061, extraire le correctif sans configuration. Pour une autre version, utiliser le complet en conservant explicitement ses réglages.
3. Avec Node 24 : npm ci ; npm test ; npm run build ; npm run seo:check. Contrôle optionnel des liens : python scripts/audit-links.py.
4. Vérifier SITE_URL : le modèle wrangler.jsonc hérité pointe sur un workers.dev, pas sur le domaine public. Ne jamais écraser une configuration de production correcte avec ce modèle. Une construction avec ce modèle génère les URL du modèle ; la production doit utiliser son origine réelle.
5. Le verrou éditorial hérité servicePagesApproved=false n’a pas été contourné : un build ciblant un domaine de production requiert toujours validation des textes FR/AR et configuration correspondante. Ne pas marquer cette validation comme effectuée si elle ne l’est pas.
6. Publier selon votre procédure habituelle, puis vérifier les deux accueils, les pages docteur, articles, choix de langue, liens sociaux et l’agenda/Turnstile. Les hashes CSP sont recalculés au build et à l’exécution : ne pas modifier manuellement un script inline après génération sans reconstruire.

Les exports exports/jsonld/fr.json, ar.json et leurs versions .html sont générés explicitement pour https://dermatologue-tanger.com, indépendamment du modèle de déploiement. Ils servent au contrôle ou à une intégration externe ; le projet les génère déjà automatiquement via shared/seo-layout.js. Ne pas les injecter une seconde fois. Leur date suit la configuration historique, sans faux rafraîchissement.

## Contrôles effectués
88 tests unitaires réussis ; build ; SEO 32 pages / 26 URL sitemap sans blocage ; intégrations agenda et clinique ; compilation Worker dry-run. Contrôle de 796 liens sur 34 fichiers HTML : zéro nom accessible manquant. Les JSON-LD FR/AR exportés sont parsés et contrôlés par tests (IDs, coordonnées exactes, tableaux sameAs, alternateName, ProfilePage et noms des pages).
Les protections v061 sont conservées, dont recherche patient POST sans nom/CIN dans l’URL, CSP renforcée Report-Only et protection Access. Les modules cliniques, PDF, SQL et API de rendez-vous n’ont pas été modifiés par v062.
Limites : pas de recette visuelle navigateur ni test de déploiement distant. Avertissement non bloquant HTML accueil arabe >50 Kio conservé. Pas de migration SQL, changement DNS, secret, base distante ou déploiement effectué. Les jetons Git copiés dans le message n’ont pas été utilisés ni inclus : les révoquer s’ils sont encore valides.
