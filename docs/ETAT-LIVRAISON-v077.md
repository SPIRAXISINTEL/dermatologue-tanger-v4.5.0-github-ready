# v0.7.7 — index Conseils FR/AR harmonisés

Même structure : fil d’Ariane, H1, une introduction courte, six cartes illustrées et avertissement. Le long texte arabe avant la grille n’est plus injecté. RTL, labels traduits, routes autonomes, canonical/hreflang et métadonnées CollectionPage conservés. Le contenu long reste en source éditoriale.

123 tests automatisés PASS ; build production et 78 scénarios HTTP statiques PASS ; audit SEO 88 pages sans blocage ; Wrangler dry-run PASS. 24 scénarios de lecture des conseils FR/AR desktop/mobile PASS : grille 3 colonnes desktop / 1 colonne mobile, ouverture/fermeture des six lecteurs, liens propres, RTL et absence de débordement/erreurs JS. HTML autonome mis à jour pour validation, formulaire démo sans envoi.

Corrections v076 conservées : trois rubriques en grilles comme Chirurgie, publications dynamiques retirées, formulaire complet visible, menu fixe, footer sans logo. Les tests de non-régression restent inclus dans les 123 tests.

Aucun déploiement, push ou changement du site distant. Réservation réelle soumise aux conditions de configuration et de validation du README ; PUBLIC_BOOKING_REVIEWED=false.
