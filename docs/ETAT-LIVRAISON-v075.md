# v0.7.5 — correction formulaire complet et menu

Référence : HTML Validation-Dermatologie-Conseils-Popups fourni par le client. Menu : mêmes libellés et hrefs ; sur les pages internes, les ancres reviennent à l’accueil de la même langue. Les menus ne déclenchent plus les popups de cartes.

Formulaire réel complet restauré dans les sources et le build : coordonnées, motif, message, agenda et vérification Turnstile. Visible même si le service est inactif ; pas d’envoi tant que la configuration ne l’autorise pas. Garde explicite PUBLIC_BOOKING_REVIEWED=false, en plus des flags existants et des secrets requis. Aucun environnement distant activé.

120 tests automatisés PASS. 32 destinations de menu PASS. 48 scénarios de popups PASS. 4 parcours de formulaire FR/AR desktop/mobile PASS avec API/Turnstile simulés. Écriture motif/message testée avec une base simulée, réponse pending vérifiée ; aucune donnée patient ni envoi réel. Build production, contrôle HTTP statique 78 scénarios, audit SEO 88 pages sans blocage, Wrangler dry-run PASS.

Les textes arabes existants et dates/sources de relecture médicale restent à valider. La politique de confidentialité est préparatoire : conservation, destinataires, hébergement, conformité, D1 et Access à vérifier avant activation. Aucun push, migration distante, changement DNS ou déploiement.
