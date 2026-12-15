# Dr Yassir Chaibi — v0.7.4

Sources Git + build Cloudflare Workers / Static Assets / D1. Aucun déploiement, push Git, changement DNS ou migration distante effectué pour cette livraison.

## Modifications intégrées

- Identité FR/AR corrigée, logo officiel du menu et favicon conservés dans leurs couleurs d’origine.
- Palette marine #14304F, ivoire #F4F1EA, or décoratif #C9A227, sans texte doré.
- Menu compact centré et sticky ; recherche, langues et réseaux conservés ; accès professionnel public et vidéos de démonstration retirés.
- Six rubriques Dermatologie et six conseils en fenêtres internes accessibles, bilingues/RTL, fermeture Échap, focus restauré et historique du navigateur.
- Vrais liens `href` internes : clic ordinaire = popup ; ouverture dans un nouvel onglet et accès direct = page HTML autonome. Les articles ne dépendent pas du JavaScript pour être lus. Les routes possèdent canonical et métadonnées ; leur publication/indexation n’est pas attestée.
- Nouvelle route FR/AR : `/dermatologie-medicale-tanger/surveillance-grains-de-beaute/`, ajoutée au sitemap et au manifeste SEO.
- Texte public français des quatre chapitres du PDF intégré (médical, pédiatrique, lasers, esthétique). Notes d’agence exclues des lecteurs. Arabe existant conservé pour relecture ; chirurgie et surveillance issus du contenu existant. Cette intégration ne constitue pas une validation médicale.
- FAQ et Contact à onglets conservés ; logo du footer supprimé.

## Réservation : distinction importante

`validation/Validation-Finale-Sans-Logo-Footer.html` est l’aperçu autonome approuvé, avec formulaire RDV de démonstration (motif/message), sans envoi ni stockage.

**Le site généré pour Cloudflare conserve le contact téléphonique/WhatsApp et la collecte publique suspendue.** Les API publiques de réservation restent bloquées même avec d’anciens flags distants. Le formulaire de démonstration n’est volontairement pas mis en production. Les modules d’administration/agenda/dossier clinique restent dans les sources ; leurs connexions et sécurités doivent être configurées et vérifiées séparément. Aucun accès professionnel n’est affiché dans le menu public.

## Installation et tests

Node.js **24** (voir `.nvmrc`). Depuis la racine extraite :

```sh
npm ci
npm run build:production
npm test
npm run seo:check
npm run check:worker
```

Le build crée `dist/`, les routes autonomes, sitemap, manifeste et hashes CSP, puis exécute ses vérifications d’artefacts et son contrôle HTTP statique. Les tests doivent être lancés **après le build** car ils contrôlent ses fichiers.

Résultats de cette livraison dans `docs/` : 118 tests automatisés passés ; 48 scénarios de popups FR/AR desktop/mobile passés ; trois accès directs testés sans JavaScript ; audit SEO de 88 pages sans blocage ; compilation Worker à blanc réussie. Les tests historiques ont été adaptés pour retirer l’attente d’une section vidéo supprimée et attendre le refus 503 de la réservation suspendue. Aucun test distant du compte Cloudflare, d’Access, D1 ou des notifications n’a été effectué.

L’audit signale encore les dates de relecture médicale et sources bibliographiques manquantes pour certains conseils. À compléter avant publication définitive. L’absence de blocage technique n’est pas une certification juridique, médicale ou de sécurité.

## Git

Le ZIP ne contient ni `.git`, ni `node_modules`, ni credentials. `.gitignore` exclut dépendances, build, données privées, exports et aperçu autonome.

```sh
git init
git add .
git commit -m "Release v0.7.4 — popups, SEO, sticky menu, footer"
# Ajouter ensuite votre propre URL de dépôt : git remote add origin ...
# Puis pousser vers la branche souhaitée.
```

Le workflow GitHub Actions inclus valide le projet sous Node 24 sur push/PR. **Il ne déploie pas.** Aucun dépôt n’a été créé ou modifié à distance.

## Cloudflare — configuration obligatoire avant déploiement

L’architecture est **Workers avec Static Assets + D1**, et non un simple upload de `dist/` dans Pages. Utiliser seulement Pages statique ne reprendrait pas l’administration et les API protégées du Worker.

1. Dans `wrangler.jsonc`, choisir un nom de Worker adapté et **remplacer `REPLACE_WITH_YOUR_D1_DATABASE_ID` par l’ID réel de votre base autorisée**. Le binding doit rester `DB`. Aucun ancien ID de base n’est repris dans la configuration de livraison.
2. Vérifier `vars.SITE_URL` (origine HTTPS, sans slash final) et la variable d’environnement de build `SITE_URL`. Le défaut est le domaine du projet, sans attester de son raccordement actuel. `node scripts/configure-target.mjs https://VOTRE-WORKER.VOTRE-SOUS-DOMAINE.workers.dev` change uniquement la configuration locale.
3. Les valeurs livrées sont `BOOKING_ENABLED=false`, `NOTIFICATIONS_ENABLED=false`, `LEGAL_READY=false`. L’activation légale et des fonctionnalités privées ne doit intervenir qu’après vos vérifications réelles. Ces changements sont préparés localement, non appliqués au compte.
4. Pour un **nouvel environnement vide uniquement**, créer une base avec `npx wrangler d1 create NOM`, reporter l’ID retourné puis appliquer les migrations après examen. Sur une base existante, vérifier les migrations et sauvegarder avant toute action. **Ne pas recréer ni réinitialiser une base de production.** Les scripts `maintenance/` ne sont jamais exécutés automatiquement.
5. Configurer Cloudflare Access pour `/admin*` et `/api/admin*` avec les véritables issuer/audience, rôles et utilisateurs. Définir les secrets côté Cloudflare (`wrangler secret put ...`), jamais dans Git. Le fichier `.dev.vars.example` contient uniquement des exemples. Ne pas activer les notifications ou la collecte publique par simple copie de credentials.
6. Sur Workers Builds connecté à votre dépôt : Node 24, build `npm run build:production && npm test && npm run seo:check`, déploiement `npx wrangler deploy`. Ou depuis une machine autorisée, après tous les contrôles : `npm run deploy:full`. **Ces commandes de publication ne sont pas exécutées dans cette livraison.**
7. Vérifier ensuite les routes, Access, API, D1, headers, domaine, HTTPS, noindex des previews, sitemap et protections avant raccordement DNS. Les changements ne sont pas en ligne tant que vous n’avez pas déployé.

Pour la prévisualisation locale complète : copier `.dev.vars.example` vers `.dev.vars`, remplacer les exemples utiles, puis `npm run preview`. Ne jamais committer `.dev.vars`. Les previews `workers.dev` gardent une protection noindex côté Worker.

## Organisation

- `src/readers-v074.js` : amélioration progressive des liens en fenêtres internes.
- `content/readers-v074.json` : textes et provenance des 24 lecteurs FR/AR.
- `shared/readers-v074.css` : styles validés, sticky et footer.
- `scripts/finalize-v074.mjs` : routes et contenu PDF autonomes, sitemap et manifeste après génération standard.
- `src/`, `shared/`, `content/`, `functions/`, `worker/`, `migrations/` : projet complet.
- `dist/` : build précompilé fourni dans le ZIP, reproductible et ignoré par Git.
- `validation/` : aperçu autonome pour comparaison, ignoré par Git.
- `docs/` : rapports locaux de cette livraison.
- `SHA256SUMS.txt` : contrôle d’intégrité des fichiers livrés.
