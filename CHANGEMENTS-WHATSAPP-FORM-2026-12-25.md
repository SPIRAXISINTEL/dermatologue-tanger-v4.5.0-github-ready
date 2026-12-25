# Changements — WhatsApp + formulaire (25/12/2026, corrigé)

## 1. WhatsApp : nouveau numéro partout
- Ancien : `https://wa.me/212661712484` (`06 61 71 24 84` / `+212 661 71 24 84`)
- **Nouveau : `https://wa.me/212639320407` (`06 39 32 04 07` / `+212 639 32 04 07`)**
- Le fixe du secrétariat est **inchangé** : `05 39 32 04 07` (`tel:+212539320407`).
  WhatsApp reste donc un numéro distinct du fixe.
- Remplacé dans le code runtime et le contenu publié FR + AR :
  `src/main.jsx`, `src/main-ar.jsx`, `src/patient-articles.js`,
  `shared/site-config.js`, `shared/practical-pages.js`,
  `shared/public-chrome.generated.js` (régénéré au build),
  `content/pages/*.html`, `content/readers-v074.json`,
  `public/mentions-legales.html`, `public/confidentialite.html` (+ versions `/ar/`),
  et les guides `LIRE-*.md` à la racine.
- Non touchés (archives/audits historiques) : `docs/complete-seo-validation/`,
  `content-sources/`, `SHA256SUMS.txt`.
- Vérification build : `dist/` contient uniquement `wa.me/212639320407`
  pour WhatsApp, et les liens `tel:+212539320407` restent sur le fixe.

## 2. Formulaire de rendez-vous — champs supprimés (UI uniquement)
Fichier : `src/AppointmentRequest.jsx`, étape 1 « Faisons connaissance. »
- **Supprimé :** `E-mail *` (`name="email"`)
- **Supprimé :** `Motif de consultation *` (`name="reason"`, liste « Choisir un motif »)
- Restent : `Nom complet *`, `Téléphone *` (maintenant en pleine largeur), `Message facultatif`
- Validation étape 1 limitée à nom + téléphone (+ message) ; l'accusé de
  confidentialité à l'étape 3 ne mentionne plus « le motif » (FR + AR).
- Le payload envoie toujours `email:''` et `reason:''`.

### ⚠️ Backend non modifié (choix « UI only »)
`functions/api/[[path]].js` (création de rendez-vous) exige toujours un e-mail
valide et un motif dans la liste. **En production, un envoi réel sera donc
refusé (400) tant que ce contrôle n'est pas assoupli.** La prévisualisation
HTML autonome fonctionne, car l'envoi y est désactivé.
Pour activer complètement la suppression, remplacer dans `functions/api/[[path]].js`
le bloc `email`/`reason` par une version optionnelle, ex. :
```js
const email = typeof d.email === 'string' ? d.email.trim() : '';
if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail('E-mail invalide.');
const reason = typeof d.reason === 'string' ? d.reason : '';
const message = d.message == null ? '' : d.message;
if ((reason && !reasons.some(r => r[0] === reason)) || typeof message !== 'string' || message.length > 1000) fail('Motif ou message invalide.');
```
Les colonnes DB `email` et `consultation_reason` ont déjà `DEFAULT ''` :
aucune migration nécessaire.

## 3. Tests mis à jour
- `tests/practical-pages-v072.test.mjs` : carte WhatsApp attendue `639 32 04 07`.
- `tests/service-cards-v076.test.mjs`, `tests/validation-v073.test.mjs` :
  le formulaire ne doit plus contenir `name="reason"` ni `name="email"`,
  mais toujours `name="phone"` et `name="message"`.

## 4. Vérifications effectuées
- `npm run preview:html` → `preview/site-preview.html` :
  uniquement `wa.me/212639320407`, aucun champ email/reason.
- `npm run build` → PASS (prerender FR/AR, vérification statique HTTP : 78 pages).
- `npm test` → **161/161 PASS**.

## 5. Pour appliquer sur GitHub
1. Dézipper `dermatologue-tanger-github-ready.zip` (racine = `package.json`, `src/`, …).
2. Remplacer le contenu du dépôt GitHub par ces fichiers (ou committer le diff).
3. Message de commit suggéré :
   `WhatsApp 212639320407 partout ; retirer E-mail et Motif du formulaire (UI)`
4. Déploiement habituel : `npm ci && npm run build:production` (ou le pipeline existant).
   Ne pas committer `node_modules/`, `dist/`, `.prerender/` (déjà dans `.gitignore`).
