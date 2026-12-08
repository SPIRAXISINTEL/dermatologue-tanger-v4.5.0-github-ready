# v0.5.8 — Correction des 404 sur les guides existants

## Constat public pendant cette intervention
Les quatre guides signalés et /conseils/ renvoyaient HTTP 404 avec le texte brut « Not found ». /api/config répondait maintenant 200 JSON et /seo-manifest.json répondait 200 avec le dernier manifeste. Ce n'est donc plus la panne globale d'API observée précédemment. Aucun secret ni contenu médical privé n'a été demandé.

## Défaut corrigé
functions/conseils/[[path]].js était conçu comme un repli D1 appelé APRES les assets par worker/index.js. Mais Cloudflare Pages peut aussi l'exécuter directement AVANT les fichiers statiques. Il ignorait alors les guides pré-rendus ; l'index sans slug et les guides absents de la table D1 renvoyaient 404.
La précédente recette portait sur le Worker autonome, où cet ordre était déjà correct. Cela ne couvrait pas le mode Pages : cette lacune de validation est corrigée dans v058.

## Fichiers fonctionnels modifiés
- functions/conseils/[[path]].js : accepter le contexte complet, appeler context.next() si disponible (Pages), retourner la réponse statique si elle n'est pas 404, puis seulement chercher un vrai article publié D1. Pas de fetch vers sa propre URL publique, donc pas de boucle récursive.
- Même fichier : gestion HEAD explicite, sans corps de réponse.
- functions/ar/conseils/[[path]].js : même comportement pour les pages arabes.
Les refus 401/403, redirections et erreurs amont sont conservés, pas contournés en passant par D1. Un article réellement absent reste 404.

## Déploiement ciblé recommandé
Si votre site actuel est déjà déployé et son API fonctionne, utiliser le petit ZIP CORRECTIF-ROUTAGE-PAGES-v058.zip fourni avec la livraison : remplacer le handler FR et ajouter le handler AR dans la même branche et le même répertoire racine que votre projet actuel. Ne pas renommer les doubles crochets.
Conserver vos SITE_URL, D1, secrets, domaines et politiques Access actuels. Aucun SQL nécessaire. Ne rejouer aucune migration et ne pas créer des articles D1 pour remplacer les guides statiques.
Relancer le build puis le déploiement du projet qui dessert réellement dermatologue-tanger.com. Vérifier le nouveau commit et l'absence d'échec. Si le mode de déploiement est Pages, il doit compiler functions/ à partir du dépôt ; publier uniquement un dist statique ne suffit pas pour l'application complète. Si le mode est Worker, conserver l'entrée worker/index.js.
Ne supprimer ni le projet ni les bindings et ne basculer aucun domaine pour ce correctif isolé.

## Archive complète
Le grand ZIP contient tout le projet v057 et le correctif v058, ainsi que les tests. Les versions package sont 0.5.8. Les guides, images, catalogues et code clinique/PDF sont conservés. Les notices historiques sont sous docs/historique ; la présente notice prévaut pour ce correctif.
ATTENTION : pour déployer l'archive complète sur un nouvel environnement, renseigner l'origine exacte avec scripts/configure-target.mjs et vérifier D1/Access/Turnstile. Le SITE_URL du modèle conserve l'ancienne valeur tant que vous ne le configurez pas. Ne pas remplacer une configuration de production fonctionnelle par les valeurs de modèle.
La validation médicale/FR-AR reste obligatoire avant d'approuver servicePagesApproved. Ce correctif technique ne la remplace pas.

## Validation effectuée
- 69 tests unitaires sous Node 24 réussis, dont 5 tests Pages spécifiques.
- Build et seo:check réussis : 26 URL statiques, 32 pages, aucun problème bloquant.
- Wrangler Worker dry-run réussi.
- Recette sous wrangler pages dev dans un espace local sans configuration Worker : les 26 pages répondent HTTP 200, sitemap 26 URL, un article inexistant répond 404. Aucun binding D1 requis pour lire les guides statiques ; aucune base distante utilisée.
- Intégrations agenda et clinique réussies.
- Aucun déploiement distant réalisé : les URL publiques resteront en erreur jusqu'à votre publication du correctif sur le projet qui les reçoit.

## Vérifier après déploiement
Exécuter pour chacun des quatre guides et pour /conseils/ :
```
curl -sS -D - https://dermatologue-tanger.com/conseils/acne-adulte/
curl -sS -D - https://dermatologue-tanger.com/conseils/taches-pigmentaires/
curl -sS -D - https://dermatologue-tanger.com/conseils/protection-solaire/
curl -sS -D - https://dermatologue-tanger.com/conseils/preparer-rendez-vous-dermatologue/
curl -sS -D - https://dermatologue-tanger.com/conseils/
```
Attendu : HTTP 200, Content-Type text/html et contenu du guide ou de l'index. Vérifier aussi /ar/conseils/ et un guide arabe. Une erreur peut disparaître en navigation privée si votre navigateur l'avait conservée ; ne purger un cache Cloudflare ciblé qu'après confirmation du bon déploiement si l'ancienne réponse persiste.
Si une de ces URL reste 404, relever statut, Content-Type, corps de réponse et commit déployé. Vérifier que les fichiers functions/ modifiés appartiennent bien au projet attaché au domaine. Ne pas tenter de corriger avec du SQL.
