# v0.6.5 — Archive complète avec build de production et contrôle obligatoire

Cette archive contient les sources complètes ET dist/ déjà construit pour https://dermatologue-tanger.com. Les sept pages validées sont intégrées et leurs fichiers HTML finaux ont été vérifiés, pas uniquement les modèles ou le runtime local.

## Contrôle automatique intégré
Chaque npm run build exécute désormais scripts/verify-release.mjs à la fin. Il fait échouer la construction si l’un des points suivants manque : sept fichiers attendus, H1 unique correspondant à chaque chemin, titres et HTML distincts, au moins 700 mots dans le contenu principal, canonical correspondant au chemin, JSON-LD parsable unique, noopener pour les liens externes concernés, cibles internes existantes, absence des anciennes destinations légales .html, page 404 et absence du catch-all fautif ciblé. Le résultat est dans docs/VERIFICATION-ARCHIVE-v065.json.
Pour cibler explicitement le domaine public et lancer ces contrôles : npm run build:production. npm run verify:release permet de revérifier un dist existant. Node 24 recommandé ; npm ci avant construction.

## Publication sans casser les connexions
- Garder les bindings, secrets, variables et réglages de votre environnement de production.
- Le modèle wrangler.jsonc hérité reste inchangé et pointe encore vers un workers.dev ; ne pas l’utiliser à la place de votre vraie configuration. Le dist fourni et build:production ciblent explicitement le domaine public. Le runtime publié doit lui aussi garder son SITE_URL réel.
- Publier le projet complet via votre pipeline existant, avec dist comme répertoire de sortie pour Pages et les fonctions du projet conservées. Ne pas remplacer tout le site par une archive contenant seulement sept pages. Ne pas servir admin comme simple fichier public sans le middleware et Cloudflare Access.
- Pour Worker : garder la configuration/bindings de production, lier ASSETS au dist complet et conserver worker/index.js. Aucun changement DNS nécessaire.
- Aucun SQL ni migration nécessaire. Ne pas rejouer les migrations.
- Les fichiers CSP et leurs hashes doivent accompagner le HTML généré. Ne pas éditer les scripts inline de dist sans reconstruire.

## Contrôles réussis
95 tests unitaires, build ciblant le domaine public, contrôle obligatoire des sept artefacts finaux, SEO 32 pages/26 URL sans blocage, intégrations agenda/clinique et dry-run Worker. Les protections, données et fonctions existantes sont conservées.
Cette validation ne signifie pas « aucun risque possible » : les avertissements historiques non bloquants restent documentés (accueil arabe >50 Kio ; anciens guides sans date de relecture ou sources attestées). Les services externes Instagram/Sahha peuvent limiter les robots. Le score Seobility, l’affichage visuel navigateur, les cookies Cloudflare et la configuration distante ne sont pas certifiés par ces tests.
Aucun déploiement, commit distant, changement DNS, secret ou écriture D1 effectué. Après publication, vérifier les sept URL publiques et relancer le crawl. Ne pas annoncer une correction distante sur la seule base du ZIP.

Les notices v064 et antérieures restent des références historiques ; la présente notice décrit ce nouveau paquet. Le dossier editorial/a-valider contient les anciennes propositions sources : les versions actives validées sont dans content/pages et content/service-release.mjs.
