# Livraison v0.7.6

Correction ciblée : trois pages Pédia-dermato, Lasers et Esthétique conservent leurs grilles de six cartes et leurs articles en popup en FR/AR. Chirurgie conservée comme référence. Le hook final de build ne remplace plus ces grilles par un bloc de texte. Les textes PDF d’accueil sont conservés ; les chapitres des pages internes sont issus des textes existants.

Section dynamique « ARTICLES VALIDÉS — Les publications du cabinet » retirée de l’accueil FR/AR, sans supprimer les conseils ni les routes d’articles ou le CMS.

122 tests automatisés PASS ; 96 scénarios de popups de chapitres (4 services × 6 cartes × 2 langues × 2 largeurs) PASS. URL interne correcte, ouverture, contenu, Échap et retour à la rubrique testés ; formulaire complet et six conseils conservés, section publications absente même avec API préremplie. Build et vérifications HTTP 78 scénarios PASS ; audit SEO 88 pages sans blocage ; Worker dry-run PASS.

Aucun déploiement ni activation de collecte. D1, Access, Turnstile, secrets, conservation et conditions de traitement à configurer et vérifier avant activation. PUBLIC_BOOKING_REVIEWED=false. Formulaire complet visible dans le site généré, envois bloqués avant configuration. L’HTML autonome inclus reste une démo sans envoi.
