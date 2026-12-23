# Livraison actuelle : performance, SEO technique et Analytics facultatif

Base : livraison PHOTOS-WHATSAPP-SEO, incluant les photos choisies et WhatsApp +212 661 71 24 84. Aucun commit, push, déploiement ou changement distant Cloudflare/DNS/GA4 effectué.

## Corrections vérifiées
1. **Erreur React #418** reproduite sur le site public, mobile et bureau. Cause traitée : date courante rendue à la compilation et recalculée à l’ouverture. L’état initial est désormais identique côté serveur/client ; la date Casablanca est initialisée après montage. Les protections de rendez-vous, Turnstile et D1 restent inchangées.
2. **Ressources bloquantes** : CSS public initial intégré au HTML, sans masquer le contenu ni différer ses styles essentiels. Scripts module conservés, déjà différés nativement. Fond animé non essentiel chargé après load et pendant une période idle. Test navigateur local : aucune ressource externe initiale marquée render-blocking. Ce choix supprime un aller-retour CSS mais augmente le HTML : avertissement interne >50 Kio conservé, aucun score Lighthouse inventé.
3. **Images responsives** : mêmes photographies, variantes WebP avec srcset/sizes, dimensions source correctes sur les cartes, articles directs et lecteurs. Portrait : dimensions intrinsèques corrigées ; les zones object-fit:cover restent des recadrages, pas des déformations. 12 images de cartes : originaux 1 053 692 octets contre 135 632 octets pour les variantes 400 px (-87,1 %). Cela ne représente pas le poids total d’une page et varie selon écran/DPR.
4. **Cache** : réponses 200 pour /assets/, /img/content/ et /img/responsive/ mises en cache long terme ; pas de cache immutable ajouté aux erreurs ou API privées.
5. **Robots** : extension Content-Signal convertie en commentaire pour les validateurs ne reconnaissant que les directives standard. Ce commentaire conserve une préférence documentaire ; il ne constitue pas une interdiction technique d’entraînement IA. Allow/Disallow publics-privés et sitemap de production conservés. Aucun changement de réglage Cloudflare Managed robots effectué.
6. **Métadonnées FR de l’accueil** : « Dermatologie à Tanger | Dermatologue Dr Yassir Chaibi » (53 caractères) ; description cohérente. Le terme dermatologie figure déjà dans un H2 : pas besoin de modifier le texte visible pour obtenir l’alignement. Article médical, qualifications, sources et dates de relecture : aucun ajout inventé.

## Constatations qui n’étaient pas des erreurs actuelles
Le site public renvoyait déjà 200 pour /robots.txt et /sitemap.xml, déclarait ce sitemap dans robots.txt et possédait un canonical exact sur l’accueil. Le script principal était déjà de type module, donc différé. Les exclusions /admin et /api sont normales et conservées. Les dates/relectures médicales manquantes et les sources non fournies restent signalées ; elles ne sont pas fabriquées pour améliorer une note.

## Google Analytics 4 : G-294BWGM9W6
- Aucun script, iframe ou appel Google Analytics avant acceptation explicite ; refus et acceptation aussi accessibles ; bouton Cookies sur les pages publiques pour retirer l’accord.
- Choix mémorisé localement 180 jours. Refus/retrait retire l’iframe et supprime les cookies _ga accessibles au site. Aucun cookie de sécurité Cloudflare n’est désactivé.
- Mesure volontairement limitée à l’accueil et au contact. Pas de chargement Google sur les pages de pathologies, articles médicaux, services, espace professionnel ou formulaires privés.
- Le tag est chargé dans un document technique vide séparé, et non dans le document contenant le formulaire de rendez-vous. Métadonnées envoyées : URL générique https://dermatologue-tanger.com/ et titre générique. Aucun chemin médical, paramètre URL, motif, message, nom, téléphone, e-mail, photo, résultat de consultation ou événement de soumission n’est transmis par l’intégration.
- Publicité, signaux Google et personnalisation désactivés dans la configuration livrée. Aucun événement personnalisé de conversion médicale n’est créé. Les rapports ne distinguent donc pas les parcours médicaux et ne constituent pas une attribution complète des conversions ou des sources IA.
- Notice cookies FR/AR mise à jour pour ne plus affirmer qu’aucun analytics n’est intégré ; avertissements de validation juridique conservés.
- **Avant déploiement**, faire valider la notice et le traitement GA4 par le responsable du cabinet, puis vérifier les réglages de la propriété : mesure améliorée, rétention minimale appropriée, absence de fonctionnalités publicitaires et d’identifiants utilisateurs. Aucun réglage du compte Google n’a été modifié ici. Le navigateur du visiteur expose nécessairement des informations réseau à Google après accord ; ne pas qualifier l’intégration de totalement anonyme.
- Tests effectués avec Google intercepté : ils prouvent le déclenchement après choix et les paramètres générés, pas la réception dans votre tableau de bord. Après déploiement approuvé, vérifier les visites consenties via Temps réel/DebugView, sans données patient.

## Résultats
- Build réussi ; 136 tests réussis.
- SEO : 89 HTML contrôlés, sitemap de 88 URLs publiques, aucune erreur bloquante. Le 89e document est la page technique Analytics, volontairement noindex et hors sitemap.
- Local workerd : 91 règles _headers acceptées, sous la limite Cloudflare de 100.
- Navigateurs FR/AR, mobile/bureau : aucune erreur pageerror ; consentement, refus, retrait testés ; aucun appel Google avant accord, aucun suivi d’article médical.
- 24 contrôles d’images sur l’accueil mobile/bureau ; variantes responsives effectivement chargées.
- 96 fenêtres de lecture photo FR/AR testées ; aperçu autonome testé hors ligne avec ses variantes responsives.
- Textes médicaux source, photographies originales, texte visible de l’accueil et package-lock inchangés. Seules les métadonnées et la notice cookies explicitement autorisées changent, outre l’initialisation technique de la date.
- Aucune soumission de patient, vérification Turnstile réelle ou validation de réception Analytics effectuée.
- Aucun nouveau score Core Web Vitals/Lighthouse de production annoncé. Le gain réel nécessite un déploiement puis des mesures terrain. Le jeu de dépendances verrouillées reste inchangé ; la vulnérabilité high signalée à l’installation précédente n’est pas corrigée dans cette tâche ciblée.

## ZIP et aperçu
Sources complètes, fonctions Pages et dist sont inclus. Conserver votre workflow Cloudflare Pages : Node 24, commande habituelle et sortie dist, avec les bindings/secrets existants. Ne pas transformer l’application en simple site statique sans fonctions.
preview/site-preview.html est le même fichier que Validation-Performance-SEO-FR-AR.html, généré depuis ce dist. Il permet de valider visuellement 88 routes, les langues et les fenêtres de lecture. Les fonctions réseau, Analytics et envois sont désactivés dans cet export hors ligne ; ce n’est pas un clone du runtime de production.

Rapports et diff : docs/validation-performance/ ; correspondances des variantes : docs/RESPONSIVE-IMAGES.json.
Les guides de versions antérieures conservés sont historiques. Ce document décrit la livraison actuelle.
