# v0.5.6 — Agenda : diagnostic de routage et corrections SEO

Cette notice prévaut sur les anciennes. Archive source complète, pas seulement un patch. Aucun déploiement ni modification Cloudflare/D1 distante effectué.

## Constat réseau pendant cette intervention
Une requête curl publique sur https://dermatologue-tanger.com/api/config a reçu HTTP 404 avec une page HTML « Page introuvable ». La même vérification du sitemap public a retourné uniquement 2 URL. /seo-manifest.json répondait pourtant 200 avec les nouvelles pages.
Un autre client HTTP a reçu 403 : cela peut dépendre du filtrage et du client ; ce seul résultat ne permet pas d'en identifier la cause.
Ces observations montrent que l'API attendue n'est pas servie correctement sur le domaine. Elles ne prouvent ni que D1 est vide ni que Turnstile est incorrect. L'association exacte domaine/Pages/Worker ne peut être déterminée sans accès au compte.

## Action Cloudflare obligatoire : un ZIP ne rattache pas un domaine
1. Dans Workers & Pages, identifier le projet qui reçoit actuellement dermatologue-tanger.com. Vérifier notamment si le domaine est encore sur le projet Pages « derma » évoqué précédemment.
2. Déployer ce projet comme WORKER : commande build npm run build, déploiement npx wrangler deploy, nom dermatologue-tanger-v4-5-0-github-ready. Ne pas utiliser un déploiement de fichiers dist seuls.
3. Avant cela, configurer l'origine de test exacte : node scripts/configure-target.mjs https://ADRESSE-EXACTE.workers.dev (remplacer l'exemple). Vérifier SITE_URL de build et runtime, D1, secrets Access, RATE_LIMIT_SALT, clés Turnstile et hôte autorisé.
4. Tester d'abord le Worker par son URL workers.dev : /api/config doit être 200 application/json ; /api/availability?date=AAAA-MM-JJ doit fournir un objet JSON slots. Aucun contournement Access, Turnstile ou autorisation légale.
5. La bascule du domaine final nécessite validation des textes et consentements, servicePagesApproved:true réellement justifié, puis SITE_URL=https://dermatologue-tanger.com et rebuild. Après préparation, transférer le domaine de l'ancien projet vers le bon Worker dans Cloudflare, en contrôlant apex/www et la continuité de service. Ne pas attacher une route /api/* à un Worker dont SITE_URL reste workers.dev : les écritures et la validation hostname Turnstile seraient refusées. Préférer un hôte cohérent pour l'ensemble du site.
6. Ne pas protéger tout /api/* par un écran de connexion : /api/config, /api/availability et la soumission publique doivent rester joignables selon leurs contrôles applicatifs. Protéger /admin, /admin/*, /api/admin, /api/admin/* avec Access. Si une règle WAF/challenge intercepte l'API publique, faire un ajustement ciblé après analyse des événements, jamais désactiver globalement la sécurité.
7. Retester depuis le domaine final avec node scripts/check-live.mjs https://dermatologue-tanger.com. Ce test est en lecture seule : il ne crée pas de rendez-vous et ne prouve pas que la soumission fonctionne. Effectuer ensuite un test humain autorisé avec Turnstile, puis vérifier et annuler la demande test depuis l'administration.

## Corrections de code
- Chargement de configuration distinct des états désactivé et erreur. Le rendu initial n'affirme plus à tort que les demandes sont désactivées avant la réponse API.
- Réessai du chargement config sans recharger toute la page.
- Vérification Content-Type JSON avant parsing ; message compréhensible si la route renvoie HTML/404 ; pas de bascule silencieuse vers un autre serveur.
- Agenda : validation de la forme slots, conservation du rechargement, horaires réels et confirmation humaine obligatoire.
- Sitemap : repli complet sur le registre statique publié si ASSETS/manifeste indisponible, au lieu de seulement deux URL. 26 URL, sans brouillons ni pages légales noindex, sans dates inventées. Ce repli n'est pas une preuve que toutes les pages existent sur un mauvais déploiement ; corriger le routage et vérifier les URL.
- Titres SEO distincts des H1 : page arabe docteur sans nom répété, guide FR taches raccourci. Aucun nouveau contenu médical inventé.
- Libellés de listes des guides : span typographique plutôt que strong systématique. Avertissements médicaux importants conservés, sans changement des textes.
- Liens de guides libellés chirurgie dirigés vers la page chirurgie, pas esthétique.
- Nouveau script de recette publique et 4 nouveaux tests.

## SEO : ce qui n'est pas un défaut à masquer
Les sélecteurs de langue peuvent garder Français/العربية et la navigation ses libellés cohérents. Les coordonnées et avertissements répétés sont utiles. Les illustrations décoratives à alt vide sont valides lorsque la légende adjacente fournit le contexte. Ne pas allonger artificiellement une page contact ou supprimer des titres structurants pour un score. Les alertes de validation Schema du PDF ne fournissent pas le détail des erreurs : le parsing JSON et les corrections locales ne valent pas certification externe.
Les rapports fournis sont des relevés externes datés ; pas une garantie de score futur. Les 4 blocs répétés et la brièveté des pages nécessitent un jugement éditorial, pas une réécriture médicale automatique. Pas de promesse de « tout SEO corrigé », de classement, ni de score 100.

## Base, secrets et fonctionnalités conservés
Voir LIRE-EN-PREMIER-v055.md pour la liste exhaustive des variables et la réparation catalogue. DB fourni f66b8595-d025-44e5-bc89-a32f69909509 : toujours à vérifier dans le compte cible. Aucun SQL supplémentaire nécessaire pour la réparation de routage/API.
maintenance/reparer-catalogue-seulement.sql reste disponible uniquement pour le catalogue manquant, après vérification et sauvegarde. Ne pas rejouer 0001–0004 ni appliquer toutes les migrations. Le SQL n'active pas une API absente.
SITE_URL conserve l'ancienne valeur tant que vous n'avez pas exécuté la configuration locale. Ne pas déployer à un autre hôte sans adaptation. Les textes FR/AR restent à valider avant production. Médicaments 2014 historiques, PDF spécimens et deux modes conservés.
Agenda, permissions, dossiers patients, historique, PDF et référentiels conservés. Notifications toujours désactivées. Pas de suppression de vidéos/sections, pas de faux service agent.

## Validation
60 tests unitaires sous Node 24 réussis ; build Node 24 réussi ; contrôle SEO : 26 URL statiques et 32 pages, aucun problème bloquant ni avertissement de titres/descriptions. Intégrations agenda et clinique réussies. Wrangler dry-run réussi. Avertissements de sources/relecture médicale absentes conservés au build ; mode strict non déclaré réussi. Gros chunk hérité toujours signalé.
Aucun test navigateur connecté, aucune écriture D1 distante, aucun déploiement réel ni score Lighthouse revendiqué.

## Commandes
npm ci
npm test
npm run build
npm run seo:check
npm run check:worker
node scripts/check-live.mjs https://VOTRE-HOTE-EXACT

Ne jamais committer les sauvegardes D1 ni secrets. Lors d'un upload manuel GitHub, supprimer aussi les anciens fichiers obsolètes (functions/articles/).
