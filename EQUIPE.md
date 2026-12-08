# Équipe du projet : Poil & Velours

## But
Préparer la mise en ligne du site vitrine du salon de toilettage (déjà construit, avec des valeurs d'exemple) : obtenir les vraies infos du client, puis auditer et fiabiliser avant livraison.

## Décisions validées
- Rien n'est créé sur Supabase ni Netlify tant que le client n'a pas donné son accord (carnet de bord, 26/11/2026).
- Équipe de la phase « avant mise en ligne » choisie le 05/12/2026 et validée par l'utilisateur.
- 05/12/2026 : `npm install` fait ; tests OK, build OK (JS 471 Ko, 152 Ko gzip ; photo 204 Ko), lint : 5 avertissements.

## Agents
| Agent | Mission | Livrable | Statut |
|---|---|---|---|
| entzule | Lister ce qu'il faut demander au salon | docs/FICHE-SALON.md | fait le 05/12, vérifié (161 lignes, 10 rubriques) |
| securite (Atezain) | Audit RGPD et sécurité | docs/AUDIT-SECURITE.md | fait le 06/12 : 4 bloquants (tous liés à la mise en ligne réelle), points revérifiés |
| relecteur (Begirale) | Relecture du code avant livraison | compte rendu | à faire |
| seo-auditor (plugin searchfit-seo) | Audit SEO local et multilingue | compte rendu | à faire |
| eleanitz | Première relecture ES et EN | corrections dans src/i18n | à faire |
| berde | Alléger le site | liste de gains | à faire |

Plus tard, avec l'accord du client : backend, base-donnees, deploiement, puis froga à la livraison.

## Prochaine étape
Lire les rendus d'entzule et de securite, puis lancer relecteur, seo-auditor, eleanitz et berde.

## Non vérifié / à décider
- 08/12 : maquette en ligne sur https://poils-velours.vercel.app (projet créé par l'utilisateur dans l'équipe Vercel « driftjoy's projects », offre Hobby, relié à GitHub). Le connecteur Vercel de Claude n'a pas les droits (403) : vérifications faites par GitHub et curl.
- Fiche salon à remettre au client (envoi par l'utilisateur).
- Incohérences d'exemple : résumé « Mar–Sam · 9h–19h » alors que le samedi ferme à 17h ; Démêlage « 30 min » sur la carte mais « par tranche de 15 min » dans la grille.
- Bilatu et Zaindari (dépôts privés) pourraient remplacer seo-auditor et securite : à cloner si l'utilisateur le souhaite.
- Avertissements de lint : App.tsx:27 (ref lue pendant le rendu), Footer.tsx:55 et Planning.tsx:50 (Date pendant le rendu), Planning.tsx:46 (setState dans un effet), tests/i18n.check.ts:38.
