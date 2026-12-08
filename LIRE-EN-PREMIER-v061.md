# v0.6.1 — Correctifs de l’audit, sans modification distante

## Installation
Projet complet React/Cloudflare fourni avec sources, actifs et guides existants. Le correctif v060 → v061 exclut wrangler.jsonc et shared/site-config.js : extraire à la racine du projet v060, puis npm ci, npm test, npm run build. Publier selon votre procédure habituelle. Node 24 recommandé. Aucun SQL ni migration nécessaire. Aucun déploiement, changement DNS, secret, cookie Cloudflare ou écriture D1 distante effectué.

## Traitement de chaque alerte

### target=_blank / noopener — corrigé dans les sources
Tous les anciens rel=noreferrer des composants React portent maintenant explicitement noopener noreferrer, y compris carte, WhatsApp, politique de confidentialité et liens de l’administration. noreferrer protège déjà contre window.opener dans les navigateurs modernes, mais l’attribut explicite évite l’alerte du scanner. Les liens sociaux v060 étaient déjà protégés.

### CSP nonce/hash — empreintes ajoutées, politique stricte toujours Report-Only
Les scripts inline réellement présents (notamment JSON-LD) sont hachés SHA-256 à partir des octets servis. Le build génère les règles statiques Pages par chemin ; Worker et middleware Pages calculent les empreintes des réponses HTML, y compris les articles dynamiques. Pas de nonce fixe, pas de hash fictif, pas de unsafe-eval ajouté. Les modules locaux et Turnstile conservent leurs origines explicites.
La CSP appliquée reste object-src 'none'; base-uri 'self'; frame-ancestors 'self'. Le script-src renforcé avec empreintes reste UNIQUEMENT Report-Only, conformément au choix précédent. Un scanner qui exige des hashes dans la politique appliquée peut donc continuer à avertir. Ne pas annoncer cette alerte entièrement éliminée. Avant de renforcer la politique appliquée : recette navigateur réelle FR/AR, lecture, agenda/Turnstile, Access et PDF, y compris les scripts injectés par Cloudflare. Aucun collecteur de rapports externe.

### security.txt — publié dans le build
/.well-known/security.txt (emplacement standard) et /security.txt sont fournis. Contact : téléphone public existant du cabinet, sans inventer une adresse e-mail ou un programme de bug bounty. Expiration : 1 novembre 2027 ; renouveler avant cette date et faire confirmer au cabinet la réception/orientation des signalements. Ce fichier n’accorde aucune autorisation de test intrusif ; ne jamais transmettre de données de patients dans un signalement.

### Cookies de session / préfixes — non confirmé sur le déploiement
L’application ne crée pas de cookie de session. Zéro cookie __Host-/__Secure- n’est pas un échec si aucune session applicative n’est créée. Pas de faux cookie ajouté pour améliorer un score. Les cookies Cloudflare Access/protection sont gérés par Cloudflare : ne pas les renommer ou modifier aveuglément. Toute future session applicative devra utiliser Secure, HttpOnly, SameSite adapté, et si possible __Host- avec Path=/ et sans Domain.

### CORS wildcard/réflexif — retiré de la couche applicative
Le code v060 ne déclarait pas Access-Control-Allow-Origin: *. Le middleware et le Worker retirent désormais tous les Access-Control-Allow-* hérités de leurs réponses, sans refléter Origin. Le fichier _headers retire aussi ACAO/ACAC des actifs. Les API sont same-origin ; les contrôles Origin/JSON existants sur les écritures sont conservés. Si une règle Cloudflare en aval réinjecte un wildcard, la corriger dans le compte Cloudflare après identification de l’URL concernée : le projet ne peut pas contrôler une transformation appliquée après son exécution.

### Cookie avant consentement — non attribuable sans nom du cookie
Recette HTTP locale : aucun Set-Cookie sur les neuf réponses contrôlées. Cela ne prouve pas l’absence de cookie navigateur en production. Aucun pixel social, analytics ou stockage facultatif n’a été ajouté. Turnstile est chargé à l’étape de vérification du formulaire. Le cookie observé par le scanner peut venir d’une protection réseau ; son nom, domaine, initiateur et sa finalité sont nécessaires pour conclure. Si un traceur facultatif est injecté dans Cloudflare, un gestionnaire de tags ou une autre couche, le désactiver avant tout consentement puis offrir refus/retrait. Ne pas remplacer ce travail par une bannière qui ne bloque rien.

### Données personnelles dans les URL — fuite potentielle concrète corrigée
La recherche privée de patients utilisait GET patients?q=nom/CIN. L’interface utilise maintenant POST patients/search avec la recherche dans le corps JSON, sans paramètres URL. L’ancien endpoint GET reste disponible pour la liste sans paramètres, mais rejette toute query string. Autorisations, contrôles d’origine d’écriture, taille du corps, requêtes SQL liées et audit de lecture conservés. Les réponses privées portent no-store et Referrer-Policy: no-referrer ; les fetch admin utilisent aussi no-store/no-referrer.
Le lien WhatsApp utilise désormais wa.me avec le numéro public existant, sans texte prérempli dans la query string. Les demandes publiques de rendez-vous étaient déjà envoyées par POST. Les noms du médecin dans ses profils publics et le téléphone public dans un lien de contact ne sont pas des données de patient ni la preuve d’un appel de suivi. Aucun tracking trouvé dans les sources ; le signalement exact reste nécessaire pour attribuer l’alerte du scanner. Les identifiants techniques de dossier restent dans les routes privées : ce correctif ne prétend pas supprimer toute métadonnée des journaux. Ne pas journaliser les corps POST privés dans les outils d’observabilité.

### Politique / paramètres cookies — lien explicite et contenu FR/AR
Le lien existant du footer devient « Politique et paramètres des cookies », traduit en arabe ; les guides HTML utilisent aussi ce libellé. Une section #parametres explique l’absence de catégories facultatives dans le code livré, les services techniques, les paramètres navigateur et les conditions d’un futur suivi facultatif. Aucun faux interrupteur de consentement. Les six pages légales restent préparatoires/noindex selon votre choix, sans prétendre à une validation juridique.

### Styles de boutons — harmonisation ciblée
Les CTA textuels et actions de formulaire utilisent des tokens communs de rayon, couleur et focus. Les boutons icônes, cartes interactives, onglets et liens secondaires restent distincts par fonction ; les uniformiser tous casserait la hiérarchie du site. Le nombre estimé de styles par un scanner n’est pas une mesure de conformité. Pas de refonte ni suppression de section.

### Thème navigateur — corrigé
color-scheme: light ajouté aux pages publiques, modèles et CSS ; l’espace professionnel conserve dark, cohérent avec son interface. theme-color existant conservé.

## Validation et limites
85 tests passent ; build et contrôle SEO (32 pages, 26 URL sitemap) sans blocage ; intégrations agenda et clinique passent, avec recherche patient POST, rejet de l’ancienne query, validation et restrictions de rôles. Dry-run Worker réussi. Recette HTTP sur véritable runtime Wrangler local : neuf réponses 200 après redirections canoniques, security.txt aux deux chemins, hashes correspondant aux scripts exacts servis, noopener, color-scheme, absence de CORS permissif et absence de Set-Cookie applicatif. Résultats : docs/RECETTE-v061.json.
Avertissement SEO non bloquant conservé : HTML accueil arabe légèrement au-dessus du seuil interne de 50 Kio. Pas de mesure Lighthouse/LCP, pas de recette visuelle navigateur, pas de test du cookie Cloudflare ou du Turnstile de production. Les alertes dépendantes du déploiement doivent être revérifiées après publication avec l’URL et le rapport détaillé.
