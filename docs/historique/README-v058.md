# Dr Yassir Chaibi — v0.5.8, routage des guides corrigé

Projet complet conservant les optimisations v057, l'agenda, le back-office et les PDF.

**Lire [LIRE-EN-PREMIER-v058.md](LIRE-EN-PREMIER-v058.md).**

## Correctif principal
Cloudflare Pages exécute les Functions avant les fichiers statiques. Le handler `/conseils/*` doit donc appeler `context.next()` avant sa recherche d'article D1. Sans cela, les guides pré-rendus et l'index peuvent répondre 404 alors qu'ils existent dans dist.
Le Worker autonome avait déjà la bonne priorité et n'était pas couvert par ce défaut. La version précédente ne testait pas ce chemin Pages : v058 ajoute 5 tests et une recette réelle sous Pages Functions.

## Mise à jour ciblée, recommandée si votre configuration actuelle fonctionne
Remplacer `functions/conseils/[[path]].js` et ajouter `functions/ar/conseils/[[path]].js`, puis reconstruire/redéployer le projet actuel. Pas de modification SQL, de secrets ou de domaine pour ce correctif. Ne pas effacer la base articles pour résoudre un 404 de guide statique.

## Projet complet
```
npm ci
npm test
npm run build
npm run seo:check
```
69 tests réussis sous Node 24. Recette Pages locale réelle : 26 pages HTTP 200, sitemap 26 URL, article inconnu 404. Agenda et clinique testés séparément. Aucun déploiement distant effectué.
Pour une nouvelle installation complète, renseigner l'origine exacte et les bindings de votre environnement ; voir la notice actuelle et les détails v057 dans docs/historique. Les anciennes valeurs du fichier de configuration ne doivent pas écraser une configuration de production déjà correcte.
