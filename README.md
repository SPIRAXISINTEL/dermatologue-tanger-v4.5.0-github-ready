# v0.7.2 — FAQ et Contact à onglets

Voir **LIRE-EN-PREMIER-v072.md** et `docs/*v072*` pour la livraison actuelle. Les rapports v071 et antérieurs sont historiques. Aucun déploiement.

# v0.7.1 — Menu et fond Flow

Voir **LIRE-EN-PREMIER-v071.md** et `docs/*v071*` pour la livraison actuelle. Rapports v070 et antérieurs historiques. Aucun déploiement.

# v0.7.0 — Grilles et fenêtres de lecture

Voir **LIRE-EN-PREMIER-v070.md** et `docs/*v070*` pour la livraison actuelle. Les rapports v069/v068 sont historiques. Aucun déploiement.

> **Version actuelle 0.6.9 : [LIRE-EN-PREMIER-v069.md](LIRE-EN-PREMIER-v069.md). Menu homogène et illustrations individuelles. Aucun déploiement distant.**

> **Version actuelle : 0.6.8 — Lire [LIRE-EN-PREMIER-v068.md](LIRE-EN-PREMIER-v068.md). Habillage commun, illustrations originales, aucun déploiement distant.**

> **Livraison actuelle : v0.6.7. Lire [LIRE-EN-PREMIER-v067.md](LIRE-EN-PREMIER-v067.md) avant toute manipulation. Aucun déploiement distant effectué. Aucune migration D1 requise.**

# Dr Chaibi — v0.6.6 : sources + dist testés via HTTP statique

Commencer par [LIRE-EN-PREMIER-v066.md](LIRE-EN-PREMIER-v066.md).

Le build vérifie obligatoirement les fichiers générés ET neuf réponses HTTP issues uniquement de dist. Aucun serveur de développement. Tests et listing inclus.

```bash
npm ci
npm test
npm run build:production
npm run seo:check
```

Aucun déploiement distant effectué. Le catch-all signalé n’est pas reproduit sur le domaine public au dernier contrôle. Conserver les réglages de production.

---
## Documentation précédente
# Dr Yassir Chaibi — v0.6.5 : archive vérifiée, sources + dist de production

**Commencer par [LIRE-EN-PREMIER-v065.md](LIRE-EN-PREMIER-v065.md).**

95 tests réussis. Le build contrôle désormais obligatoirement les sept fichiers HTML finaux et échoue en cas de mapping incorrect, contenu dupliqué ou cible interne manquante.

```bash
npm ci
npm test
npm run build:production
npm run seo:check
```

Le dist fourni cible https://dermatologue-tanger.com. Conserver la configuration et les secrets réels de production ; aucun déploiement distant effectué.

---
## Documentation de la version précédente
# Dr Yassir Chaibi — v0.6.4 : sept contenus validés intégrés

Projet complet React + Cloudflare Workers/Pages, D1, FR/AR. Agenda, dossiers, PDF et référentiels conservés. Aucun déploiement distant effectué.

**Commencer par [LIRE-EN-PREMIER-v064.md](LIRE-EN-PREMIER-v064.md).** Les anciennes notices restent dans docs/historique.

## Choix respectés
- Contenus publics indexables en production ; préproductions workers.dev/pages.dev noindex.
- Six pages légales préparatoires conservées noindex et hors sitemap, avec leurs canoniques retirés selon votre choix.
- CSP stricte uniquement Report-Only ; CSP minimale existante conservée. Pas d'activation stricte avant test navigateur/Turnstile.
- Aucun DNS, cookie Cloudflare, secret ou donnée D1 modifié.

## Ajouts v064
- Sept contenus autorisés intégrés : six services FR/AR et index arabe enrichi, tous >700 mots.
- Métadonnées et H1 uniques, maillage interservices et guides, canoniques de production contrôlées.
- Construire explicitement avec SITE_URL=https://dermatologue-tanger.com pour la production.

## Historique v063 (brouillons alors non autorisés)
- Liens légaux directs, index conseils ciblés FR/AR, préparation spécifique cheveux et suppression du lien CIOC signalé.
- Sept propositions éditoriales conservées hors publication dans editorial/a-valider/. Aucun remplissage pour atteindre 500 mots ni score de 100 % promis.

## Acquis v062
- Coordonnées fournies, sameAs sur Physician/Person, alternateName bilingues et identifiants communs.
- Liens contextuels, ProfilePage nettoyée et inventaire des liens sans ancres accessibles manquantes.
- Exports JSON-LD FR/AR pour le domaine public sous exports/jsonld/.

## Acquis v061
- noopener explicite, security.txt, CORS applicatif same-origin, thème public clair, politique cookies explicite.
- Recherche patient POST sans nom/CIN dans l’URL ; hashes exacts des scripts dans la CSP Report-Only.
- Cookies Cloudflare et alerte de suivi à attribuer sur le déploiement : voir la notice, sans garantie artificielle de score.

## Acquis v060
- Barre Instagram/Facebook après les langues, menu de cinq annuaires, FR/AR, sans widget ni suivi.

## Acquis conservés
- Images portrait adaptées aux écrans et miniature d'en-tête.
- llms.txt public optionnel, limité aux pages et guides existants, sans fausse promesse de classement.
- En-têtes de sécurité cohérents sous Worker ET Pages Functions ; protection serveur de l'HTML admin sous Pages.
- Correctif de routage Pages v058 conservé.

## Validation
95 tests unitaires, build Node 24, SEO, intégrations agenda/clinique et dry-run Worker réussis. Recette HTTP Pages locale réalisée sur v059 : 26 pages publiques, six pages légales noindex sans canonical, CSP Report-Only, llms.txt et refus de l'admin sans identité.

## Construire
```
npm ci
npm test
npm run build
npm run seo:check
```
Pour un site v063 déjà configuré, préférer le ZIP de mise à jour sans configuration : il ne remplace ni wrangler.jsonc ni shared/site-config.js. Pour l'archive complète, conserver/adapter explicitement votre SITE_URL réel et vos bindings avant tout déploiement ; ne pas remettre les valeurs de modèle à la place d'une configuration de production correcte.

**Aucun SQL nécessaire. Pas de garantie d'indexation, de vitesse LCP réelle ou de positionnement.**
