# Current consolidated SEO release

Read **REMEDIATION-COMPLETE-SEO.md** first. Historical instructions below are retained for context. Do not migrate Pages/Worker hosting based on audit assumptions.

# Livraison courante : v0.7.10

**Lire LIRE-AVANT-DEPLOIEMENT-v0710.md en priorité.** Activation du formulaire selon votre confirmation ; isolation SEO des chapitres ; correction des cinq motifs CodeQL fournis. Les notices ci-dessous sont historiques.

# Livraison courante : v0.7.9 — Worker testé en HTTP local

Commencer par **LIRE-AVANT-DEPLOIEMENT-v079.md**. Les notes suivantes sont historiques.

# Livraison courante : v0.7.8

Lire **LIRE-AVANT-DEPLOIEMENT-v078.md** en priorité. Les notes ci-dessous sont historiques.

# v0.7.7 — même UX Conseils en FR et AR

Correction de `/ar/conseils/` : même structure de gabarit que `/conseils/` — fil d’Ariane, titre, courte introduction, six cartes illustrées, avertissement. Plus de long article avant la grille arabe. RTL et traductions conservés ; liens, routes autonomes, canonical/hreflang et lecture en popup inchangés. Le texte long reste dans les sources éditoriales, sans être injecté dans l’index.

Le contrôle 700 mots reste appliqué aux pages de services ; il est remplacé pour l’index Conseils arabe par un contrôle de grille (six cartes) et de concision, conformément à l’UX demandée. Aucun changement distant du site : ce ZIP doit être déployé sur l’environnement autorisé pour rendre la correction visible en ligne.

Toutes les corrections précédentes sont conservées : rubriques en cartes, formulaire complet visible avec activation sécurisée requise, menu/ancres, footer sans logo et publications dynamiques retirées. Voir ci-dessous les instructions Git/Cloudflare et la distinction aperçu/site réel.

# Correction v0.7.7 — cartes de rubriques et publications retirées

- Pédia-dermato, Lasers, Esthétique : introduction + six cartes illustrées, à l’identique du fonctionnement de Chirurgie, FR/AR.
- Chaque carte ouvre son article dans un popup accessible ; href et route autonome conservés pour accès direct et SEO.
- Correction : la finalisation du build ne remplace plus ces trois grilles par un bloc de texte intégral. Les textes PDF des fenêtres d’accueil restent conservés ; les cartes internes utilisent les chapitres médicaux existants.
- Suppression de la section dynamique « ARTICLES VALIDÉS — Les publications du cabinet » sur les accueils FR/AR. Les six conseils, leurs pages et les articles administrables ne sont pas supprimés.
- Menu/ancres v0.7.5, formulaire complet visible, logo du footer retiré et protections d’activation conservés.
- Aucun déploiement. Lire les conditions d’activation du formulaire ci-dessous.

# Dr Yassir Chaibi — v0.7.7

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

## Formulaire réel restauré — v0.7.7

Le formulaire complet FR/AR est maintenant **visible dans le site généré**, avec nom, téléphone, email, motif, message facultatif, créneau et vérification. Il ne disparaît plus lorsque le service est inactif : un avis explique le statut et l’envoi reste bloqué.

Les API existantes d’agenda et d’enregistrement D1 sont reconnectées dans le code. Une requête valide enregistre une **demande en attente**, pas un rendez-vous confirmé. Le motif/message ne sont pas ajoutés aux notifications externes génériques. Tests locaux avec D1/Turnstile simulés : payload complet, enregistrement et référence pending vérifiés. Aucun appel de réservation réel effectué.

**Activation distante non effectuée.** Pour accepter des demandes réelles, les conditions suivantes sont toutes nécessaires : DB correctement liée/migrée, `BOOKING_ENABLED=true`, `AGENDA_ENABLED=true`, `LEGAL_READY=true`, **`PUBLIC_BOOKING_REVIEWED=true`**, clés Turnstile réelles et `RATE_LIMIT_SALT` secret. Le nouveau flag reste false dans le ZIP : il empêche qu’une ancienne configuration active la collecte par inadvertance. La validation juridique/médicale, les accès, les règles de conservation et le domaine Turnstile doivent être vérifiés avant cette bascule. Le simple fait de copier le ZIP ne suffit pas à activer la collecte.

`validation/Validation-v077-Conseils-FR-AR.html` conserve l’aperçu autonome de comparaison, avec formulaire de démonstration sans envoi. Ce fichier n’est pas le site de production et n’est pas déployé dans dist.

## Menu et ancres corrigés

Le menu reprend exactement les destinations du HTML joint : Cabinet → `#docteur`, Dermatologie → `#dermatologie`, puis Pédia-dermato, Lasers, Chirurgie, Esthétique, Conseils et FAQ → leurs pages respectives. Sur les pages internes, les ancres reviennent à la bonne page d’accueil FR/AR. **Les liens du menu ne sont plus interceptés par le gestionnaire de popups** : Chirurgie ouvre bien la page de chirurgie ; seules les cartes et liens de lecture concernés ouvrent les lecteurs. Logo, recherche, informations et langues conservés. Footer sans logo.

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

Résultats de cette livraison dans `docs/` : 120 tests automatisés passés ; 48 scénarios de popups FR/AR desktop/mobile passés ; 32 destinations du menu et 4 parcours complets du formulaire testés ; trois accès directs testés sans JavaScript ; audit SEO de 88 pages sans blocage ; compilation Worker à blanc réussie. Les tests historiques ont été adaptés pour retirer l’attente d’une section vidéo supprimée et attendre le refus 503 de la réservation suspendue. Aucun test distant du compte Cloudflare, d’Access, D1 ou des notifications n’a été effectué.

L’audit signale encore les dates de relecture médicale et sources bibliographiques manquantes pour certains conseils. À compléter avant publication définitive. L’absence de blocage technique n’est pas une certification juridique, médicale ou de sécurité.

## Git

Le ZIP ne contient ni `.git`, ni `node_modules`, ni credentials. `.gitignore` exclut dépendances, build, données privées, exports et aperçu autonome.

```sh
git init
git add .
git commit -m "Release v0.7.7 — popups, SEO, sticky menu, footer"
# Ajouter ensuite votre propre URL de dépôt : git remote add origin ...
# Puis pousser vers la branche souhaitée.
```

Le workflow GitHub Actions inclus valide le projet sous Node 24 sur push/PR. **Il ne déploie pas.** Aucun dépôt n’a été créé ou modifié à distance.

## Cloudflare — configuration obligatoire avant déploiement

L’architecture est **Workers avec Static Assets + D1**, et non un simple upload de `dist/` dans Pages. Utiliser seulement Pages statique ne reprendrait pas l’administration et les API protégées du Worker.

1. Dans `wrangler.jsonc`, choisir un nom de Worker adapté et **remplacer `REPLACE_WITH_YOUR_D1_DATABASE_ID` par l’ID réel de votre base autorisée**. Le binding doit rester `DB`. Aucun ancien ID de base n’est repris dans la configuration de livraison.
2. Vérifier `vars.SITE_URL` (origine HTTPS, sans slash final) et la variable d’environnement de build `SITE_URL`. Le défaut est le domaine du projet, sans attester de son raccordement actuel. `node scripts/configure-target.mjs https://VOTRE-WORKER.VOTRE-SOUS-DOMAINE.workers.dev` change uniquement la configuration locale.
3. Les valeurs livrées sont `BOOKING_ENABLED=false`, `NOTIFICATIONS_ENABLED=false`, `LEGAL_READY=false`, `PUBLIC_BOOKING_REVIEWED=false`. L’activation légale et des fonctionnalités privées ne doit intervenir qu’après vos vérifications réelles. Ces changements sont préparés localement, non appliqués au compte.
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
