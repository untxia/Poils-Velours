# Audit sécurité et RGPD : Poil & Velours

*Agent securite (Atezain), 6 décembre 2026. Lecture seule : aucun fichier du site n'a été modifié. Points clés revérifiés à la main dans le code.*

## Résumé
- Côté navigateur, le code est propre : pas d'injection HTML, `npm audit` ne trouve aucune faille et aucun secret n'a été trouvé dans l'historique git.
- Le site n'est pas prêt pour une vraie mise en ligne. Les demandes restent dans le navigateur du visiteur et n'arrivent pas au salon. Le planning est ouvert à tous. Les mentions légales et la politique de confidentialité sont incomplètes.
- Avant de brancher Supabase, il faudra vérifier les données côté serveur, freiner le spam, effacer les vieilles données côté serveur et héberger les polices sur le site.

## Constats

| Niveau | Où | Risque | Correction proposée |
|---|---|---|---|
| **Bloquant** | `src/lib/planning.ts:61-78`, `Booking.tsx:111`, `assistant.ts:380` | Les demandes (nom, téléphone, photo) sont gardées dans le localStorage du visiteur et n'arrivent jamais au salon, alors que le site affiche « Demande envoyée ». | Envoyer la demande à Supabase (UE) par une fonction serveur, ne rien garder dans le navigateur, retirer la mention « Maquette… » (`Booking.tsx:404`). |
| **Bloquant** | `App.tsx:17`, `Footer.tsx:60`, `pages/Planning.tsx` | Le planning (`#planning`) est public. | Connexion réservée au salon et règles RLS ; retirer « Ajouter des exemples » (`Planning.tsx:94`) et le lien du pied de page. |
| **Bloquant** | `content.ts:18-22`, `Legal.tsx:21` | Mentions légales incomplètes (raison sociale, SIRET, responsable, téléphone de l'hébergeur) et bandeau « Modèle à compléter » encore affiché. | Remplir avec `docs/FICHE-SALON.md`, retirer le bandeau. |
| **Bloquant** | `Legal.tsx:74` | La politique dit « hébergées dans l'UE », alors que l'hébergeur du site (américain) traite au moins les adresses IP. | Lister les prestataires, indiquer le transfert hors UE et son cadre, remplacer le texte entre crochets. |
| Important | `index.html:9-11` | Google Fonts envoie l'IP de chaque visiteur à Google sans qu'il en soit informé. | Héberger les polices sur le site. |
| Important | `assistant.ts:373` | Lou accepte tout message qui *commence* par « si », « ok » ou « yes ». Par exemple, « si je peux changer l'heure ? » envoie la demande. | N'accepter que la réponse exacte, ou seulement le bouton « Oui, envoyer ». |
| Important | `Booking.tsx:109`, `planning.ts:138` | L'anti-spam n'est vérifié que dans le navigateur. Du spam pourrait bloquer des créneaux. | Limite d'envois et champ piège vérifiés côté serveur ; captcha européen si besoin. |
| Important | `Booking.tsx:94-105`, `Planning.tsx:117,166` | Champs vérifiés seulement dans le navigateur. Le champ photo peut contenir n'importe quelle URL. | Vérifications côté serveur et contraintes CHECK en base. |
| Important | `planning.ts:136-139` | Le calcul des créneaux lit toutes les réservations. | Fonction en base qui ne renvoie que les plages occupées. |
| Important | `planning.ts:102`, `Planning.tsx:45` | L'effacement après 12 mois ne tourne que dans le navigateur. | Tâche planifiée côté base (`pg_cron`). |
| Important | `planning.ts:24`, `photo.ts:16` | La photo serait stockée en base64 dans la réservation. | Stockage Supabase privé, liens à durée courte. |
| Important | `Legal.tsx:78` | Le droit à la portabilité n'est pas mentionné. | L'ajouter. |
| Conseil | `Booking.tsx:390`, `Legal.tsx:67` | La case parle de « consentement » alors que la base légale est la prise de rendez-vous. | « J'ai pris connaissance de la politique de confidentialité ». |
| Conseil | `photo.ts:3-16` | EXIF et GPS sont retirés dans le navigateur, mais pas en cas d'envoi direct. | Réencoder aussi côté serveur. |
| Conseil | `content.ts:93-96` | Liens des réseaux sociaux d'exemple (`noopener` bien présent). | Mettre les vrais comptes. |
| Conseil | `.gitignore` | `.env` est ignoré. | Ne jamais mettre la clé `service_role` dans une variable `VITE_*`. |
| Conseil | Hébergeur | Les formulaires et statistiques intégrés à l'hébergeur stockeraient des données aux États-Unis. | Ne pas les utiliser ; protéger les aperçus reliés à la vraie base. |

## Points RGPD
- **Cookies** : aucun traceur. Seule la langue choisie est gardée, ce qui ne demande pas de consentement.
- **Minimisation** : le site ne demande que le nécessaire. L'e-mail, la race, la remarque et la photo sont facultatifs.
- **Conservation** : 12 mois après le rendez-vous, c'est raisonnable. Proposer environ 1 mois pour les demandes non confirmées et 30 jours après le rendez-vous pour les photos.
- **Transfert hors UE** : l'hébergeur et Google Fonts sont américains. Il faut l'indiquer dans la politique et signer les accords de traitement (DPA).
- **Droits** : tous sont présents sauf la portabilité.
- **Photo** : ajouter « Évitez qu'une personne apparaisse sur la photo », avec une durée de conservation propre.

## En-têtes de sécurité à prévoir à la mise en ligne
`Content-Security-Policy` (en commençant par le mode Report-Only), `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`. `img-src` doit autoriser `data:` et `blob:`. Si Google Fonts est gardé, il faut aussi autoriser ses domaines.

## Non vérifié
- Le comportement dans un navigateur (la CSP n'a pas été testée).
- Les accords de l'hébergeur.
- Toute la partie serveur, qui n'existe pas encore.
- Les traductions juridiques en anglais et en espagnol.
