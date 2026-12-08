# Dr Yassir Chaibi — v0.5.7, projet complet optimisé

React + Cloudflare Workers + D1, français/arabe. Site public, agenda, back-office, dossiers, catalogues et PDF deux modes conservés.

**Commencer par [LIRE-EN-PREMIER-v057.md](LIRE-EN-PREMIER-v057.md).** Les anciens guides sont archivés dans `docs/historique/` et ne constituent pas la procédure actuelle.

## Résumé
- Images externalisées et fingerprintées, alternatives textuelles FR/AR.
- HTML généré fourni → nouveau : FR 330453 → 45152 octets ; AR 333269 → 48163 octets. Pas une mesure Lighthouse ni du trafic réel.
- Signaux de modification de l'accueil correspondant aux modifications effectives de cette version, sans fausses dates de relecture médicale.
- 64 tests, build et SEO vérifiés ; 26 URL statiques, 32 pages contrôlées.
- Recette HTTP du Worker local : 26 pages, 14 images, configuration JSON et 404 personnalisée.

## Construire
Node 22.12+ (validé sous Node 24).
```
npm ci
npm test
npm run build
npm run seo:check
npm run check:worker
```

Configurer la véritable origine cible avant tout déploiement :
```
node scripts/configure-target.mjs https://ADRESSE-EXACTE-DU-WORKER.workers.dev
```
Remplacer l'exemple, vérifier D1/Access/Turnstile. Le domaine final reste soumis à validation éditoriale. Aucun déploiement ou changement de domaine n'a été réalisé par l'assistant.

## Données et sécurité
Aucune migration nécessaire pour ces optimisations. Ne pas rejouer 0001–0004. La réparation facultative du catalogue se trouve dans `maintenance/reparer-catalogue-seulement.sql`, après diagnostic et sauvegarde de la bonne base. Aucun secret dans GitHub, aucun SQL pour créer les secrets.

Les PDF sont des spécimens ; les médicaments sont issus d'un référentiel historique de 2014. Les sources/relectures manquantes restent signalées. Pas de certification médicale, juridique ou de sécurité.
