# v0.6.6 — Test HTTP du dist statique et diagnostic vérifiable

## Diagnostic
Le nouveau contrôle public de /, /ar/ et des sept pages retourne neuf titres/H1/contenus différents, avec les pages arabes en arabe. Le catch-all signalé n’est pas reproduit ; aucune cause distante identifiée et aucune correction de routage spéculative appliquée. Le résultat brut est inclus dans docs/PUBLIC-HTTP-v066.json. Aucun rollback ou déploiement distant effectué.

## Test ajouté demandé
scripts/test-static-dist.mjs démarre un serveur HTTP éphémère qui lit exclusivement les fichiers de dist sur disque. Il n’utilise ni Vite, ni Worker, ni routeur applicatif ni fallback SPA. Neuf requêtes vérifient le statut 200, le titre exact attendu pour chaque chemin, la langue/RTL, un H1 unique, des SHA-256 distincts et l’égalité exacte des octets HTTP avec le fichier disque. Deux URL inconnues FR/AR doivent retourner 404. Le serveur est arrêté après le test.
Le test est obligatoire à la fin de chaque build, après verify-release.mjs. Un échec bloque la construction. Exécution séparée : npm run test:static-dist. Résultat : docs/STATIC-HTTP-v066.json.

## Preuves incluses
- docs/DIST-LISTING-v066.txt : les 34 fichiers HTML construits.
- docs/ROUTING-FILES-v066.txt : no _redirects ; no _routes.json.
- docs/STATIC-HTTP-v066.json : neuf pages statiques différentes servies par HTTP et deux 404.
- docs/PUBLIC-HTTP-v066.json : observation réelle du domaine public, indépendante des tests locaux.
Le listing et les résultats sont produits depuis les artefacts finaux, pas un serveur de développement. Dist est inclus dans le ZIP et cible https://dermatologue-tanger.com.

## Construire / publier
Node 24 ; npm ci ; npm test ; npm run build:production ; npm run seo:check.
95 tests unitaires, build, vérifications d’artefacts, test HTTP statique, SEO sans blocage, intégrations agenda/clinique et dry-run Worker réussis. L’avertissement non bloquant de taille HTML arabe reste documenté ; aucun score SEO parfait ou risque zéro garanti.
Conserver vos variables et bindings de production. Le modèle wrangler.jsonc hérité est inchangé ; ne pas l’imposer à la place de votre configuration réelle. Build:production cible le vrai domaine. Pages : sortie dist avec fonctions et middleware conservés ; Worker : dist comme ASSETS avec worker/index.js. Ne pas remplacer le site entier par sept fichiers isolés, ne pas publier admin sans Access et authentification serveur. Ne pas modifier DNS/D1 ou rejouer des migrations pour cette version. Aucun secret inclus.

Si un outil voit encore une page différente : conserver son heure, URL exacte, HTML brut reçu et en-têtes. Un rapport de titres identiques ne suffit pas à identifier une règle de compte Cloudflare, un cache intermédiaire ou un défaut de l’outil. Ne pas confondre _routes.json (sélection d’exécution Functions) et une réécriture d’URL ; ne pas modifier ses motifs au hasard. Le présent ZIP ne modifie pas les règles du compte Cloudflare. Les fonctionnalités cliniques, les contenus validés et les protections v065 sont inchangés.
