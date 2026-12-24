# Livraison actuelle — correctif parse5 et vérification SEO

Cette livraison remplace Dr-Chaibi-CLOUDFLARE-FINAL-GA4-GSC.zip. Elle conserve les photos, leurs variantes responsives, WhatsApp +212 661 71 24 84, GA4 direct G-294BWGM9W6 avec consentement et les corrections de routage précédentes.

## Correctif de sécurité appliqué
- parse5 : **7.3.0 → 8.1.1**, version exacte déclarée dans package.json et verrouillée dans package-lock.json.
- Dépendance transitive requise entities : **6.0.1 → 9.0.0**.
- Aucune copie parse5 vulnérable dans l’arbre de dépendances installé ou verrouillé ; aucune mise à niveau forcée générale.
- L’API parse/parseFragment utilisée reste compatible avec l’application et les offsets exacts servant aux empreintes CSP sont vérifiés.
- Trois tests ajoutés : verrouillage de la version corrigée, absence de crash sur deux low-surrogates consécutifs, conservation exacte du texte des scripts autour de ces caractères.
- Installation propre npm ci réussie. npm audit complet : **0 vulnérabilité connue** lors du contrôle. Cela ne constitue pas une garantie d’absence de toute faille.

L’ancienne note de vulnérabilité high conservée dans les guides historiques est remplacée par ce résultat. GitHub Dependabot doit réévaluer les alertes après intégration de package.json ET package-lock.json dans votre dépôt ; aucun commit ni push n’a été effectué ici.

## Deux avertissements Backlinko : résultat de vérification
Aucun manque de canonical ou sitemap n’a été reproduit sur le site public.
- https://dermatologue-tanger.com/ : 200 et un seul canonical https://dermatologue-tanger.com/ dans le HTML brut du head.
- https://dermatologue-tanger.com/ar/ : 200 et un seul canonical https://dermatologue-tanger.com/ar/.
- /robots.txt : 200, format texte, déclaration Sitemap: https://dermatologue-tanger.com/sitemap.xml.
- /sitemap.xml : 200, Content-Type XML, document XML analysable contenant au moins les 88 URLs publiques attendues.
- Contrôles répétés avec trois chaînes User-Agent : navigateur, Googlebot et SemrushBot. Tous réussissent. Cela ne prouve pas le comportement depuis les adresses IP réelles de ces robots ou du service Backlinko.
- Preuves : docs/validation-parse5-patched/parse5-live-seo-evidence.json.

Aucun canonical supplémentaire ni redirection improvisée n’a été ajouté. Les avertissements du service tiers ne suffisent pas à prouver un défaut actuel ; leur cause précise n’est pas établie. Après déploiement, relancer un nouveau contrôle de l’URL HTTPS canonique exacte. Ne pas modifier Cloudflare/DNS ou supprimer des protections sur la seule base d’un score.
Le résultat GTmetrix fourni est celui de votre capture, pas une nouvelle mesure réalisée par cet export. Aucun nouveau score GTmetrix/Lighthouse ou délai d’indexation garanti.

## Validation de cette version
- **144 tests réussis** ; build réussi ; aucune erreur SEO bloquante.
- 88 pages publiques testées sur workerd local : 200, pas de noindex, canonical attendu.
- Sitemap 200 ; ancien sitemap en redirection pertinente d’une étape ; vidéos retirées en 410.
- Navigateur FR/AR, mobile/bureau : aucune erreur pageerror ; aucun appel Google avant consentement ; acceptation, refus, retrait et exclusion des pages médicales vérifiés avec Google intercepté.
- Compilation Worker wrangler deploy --dry-run réussie : aucun déploiement distant.
- 91 règles d’en-têtes et 10 règles de redirection conservées.
- Les textes médicaux, images originales, sources applicatives, réglages GA4, canonicals, sitemap et redirections sont identiques à la précédente livraison ; seuls les deux packages, leurs fichiers de dépendances, les tests et rapports sont modifiés.
- Les avertissements non bloquants de poids HTML et de données structurées absentes sur les pages légales restent visibles.

Aucune donnée patient envoyée. Aucun événement Google réel, accès Search Console, changement de compte GA4 ou validation juridique certifié. Le secret Measurement Protocol communiqué précédemment est exclu ; il doit être révoqué par son propriétaire.

## Cloudflare Pages
1. Utiliser ce dépôt complet avec le projet Pages existant. **Node 24**, npm ci, commande de build habituelle et sortie **dist**.
2. Inclure package.json et package-lock.json corrigés dans la mise à jour Git. Si une ancienne version est toujours installée après mise à jour du dépôt, effacer le cache de build Pages puis reconstruire.
3. Conserver fonctions Pages, bindings D1, variables et secrets existants. Ne pas remplacer l’application avec API par un simple dépôt statique du dossier dist.
4. Aucune migration distante nouvelle. Les migrations existantes ont servi uniquement à une base locale de test.
5. Après déploiement, revérifier les URLs canoniques, /robots.txt et /sitemap.xml, puis demander une nouvelle analyse SEO/Dependabot. Google reste décisionnaire pour l’indexation.

## Aperçu
preview/site-preview.html est identique au fichier séparé Validation-SEO-PARSE5-PATCHED-FR-AR.html, généré depuis ce dist. Même présentation des 88 routes publiques ; version visuelle autonome, sans soumission de formulaire ni Analytics actif. Les en-têtes et redirections HTTP s’évaluent sur le runtime Cloudflare, pas dans ce fichier hors ligne.
Les documents de versions antérieures inclus sont historiques ; ce fichier décrit la livraison actuelle.
