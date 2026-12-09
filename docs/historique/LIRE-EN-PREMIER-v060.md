# v0.6.0 — Réseaux sociaux et annuaires

## Ajouts
La barre après le sélecteur de langue comprend Instagram, Facebook puis une icône ouvrant « Annuaires » : Sahha, Doctori, CIOC Trade, Cabdivin et DabaDoc. Le lien Cabdivin fourni deux fois est dédupliqué.
Intégration dans l'en-tête React (accueils et pages légales) et dans les en-têtes HTML des guides FR/AR. Icônes SVG locales, libellés accessibles traduits, focus visible, menu natif details utilisable au clavier, liens externes en nouvel onglet avec noopener/noreferrer. Styles adaptatifs et RTL conservés.
Aucun iframe, SDK social, import d'avis, pixel ni cookie social ajouté. Le chargement du site ne contacte pas ces plateformes ; le clic ouvre leur site, soumis à leurs propres règles.
Les sept liens fournis complètent le sameAs de Person sans écraser les liens configurés. Aucune certification ou recommandation des annuaires n'est revendiquée.

## Installation
- Projet complet : conserver vos réglages de production avant tout remplacement. L'archive inclut les configurations de modèle héritées.
- Correctif v059 vers v060 : extraire à la racine du projet v059. Il exclut wrangler.jsonc et shared/site-config.js et préserve donc ces configurations. Exécuter npm ci, npm test, npm run build puis suivre votre procédure habituelle de publication.
- Node 24 recommandé. Aucun SQL, migration, changement DNS ou secret nécessaire.
- Aucun déploiement distant effectué. Les sources de l'agenda, dossiers, PDF et catalogues ne sont pas modifiées.
- Les choix v059 sont conservés : CSP renforcée Report-Only, pages légales préparatoires noindex, protection privée. Notice précédente : LIRE-EN-PREMIER-v059.md.

## Contrôles effectués
79 tests réussis ; build ; contrôle SEO de 32 pages et 26 URL sitemap sans blocage ; intégrations agenda et clinique ; dry-run Worker. Présence des sept destinations contrôlée dans les accueils et guides HTML générés. Les deux fichiers de configuration sont identiques à v059.
Avertissement SEO non bloquant : accueil arabe légèrement au-dessus du seuil interne de 50 Kio après ajout de la barre. Aucun gain LCP ou score Lighthouse mesuré.
Pas de recette visuelle navigateur ni de test Turnstile de production effectué pour cette version : après publication, vérifier FR/AR sur mobile et ordinateur, ouverture des annuaires et fonctionnement de l'agenda.
Facebook, Doctori, Cabdivin et DabaDoc répondaient lors du contrôle HTTP initial. Instagram limitait les requêtes (429) ; Sahha et CIOC Trade renvoyaient une protection (403). Leurs URL fournies sont conservées : ces réponses ne prouvent pas l'absence des profils.
