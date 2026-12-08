# Carnet de bord : Poil & Velours

🇫🇷 Français · [🇬🇧 English](LOGBOOK.md)

Tout ce qui a été construit, modifié et décidé sur le site, dans l'ordre. Chaque étape a été vérifiée sur ordinateur et sur téléphone, sans erreur dans la console et sans débordement horizontal.

## 26 novembre 2026 : démarrage

**Décisions**
- Site vitrine pour un salon de toilettage, réalisé pour un client.
- Technique : React, Vite et Tailwind CSS.
- Rien n'est créé sur Supabase ni Netlify tant que le client n'est pas au courant. Les tests se font seulement en aperçu.
- Design : trois pistes proposées (doux et haut de gamme, clair et pratique, ludique et chaleureux). Choix retenu : **« Doux et haut de gamme »**, d'après le modèle easylog d'Uberdesigner (style Soft light).

**v1 : première maquette**
- Page d'accueil, présentation des soins, du salon et formulaire de rendez-vous.
- Formulaire conforme au RGPD : case de consentement, durée de conservation (12 mois), mentions légales et politique de confidentialité, champ caché anti-spam.
- Toutes les infos du salon regroupées dans `src/content.ts`.
- Grille de tarifs avec un bouton qui y mène, et liste déroulante des formules dans le formulaire.
- Assistant « en interne, pas branché en API » : un assistant à règles, sans IA externe, qui répond aux questions et guide la prise de rendez-vous.
- Planning du salon (`#planning`) où arrivent les demandes.

**Curseur et accueil**
- Curseur en traces de pattes. La tête de chien a été refusée, les bulles sont gardées.
- Le chien dessiné de l'accueil a été refusé. Une vraie photo a été demandée.

**Menu et rubriques**
- Menu réparé, ramené à **trois rubriques** : Soins & tarifs, Le salon, Rendez-vous.
- Défilement doux avec Lenis.

**Version téléphone**
- Mise en page téléphone soignée, avec menu plein écran et barre de navigation collante.

**L'assistante s'appelle Lou**
- Prénoms proposés : Plume, Nala, Lou, Milo. Choix : **Lou**.

**Style 3D**
- Cartes, grilles et boutons en relief, façon réalité augmentée : inclinaison au survol, boutons qui s'enfoncent.
- Les cartes de soins se retournent pour montrer le détail complet : pour qui, étapes du soin, durée et prix.
- Boutons réparés.

**Lou répond avec les fiches**
- Lou s'appuie sur les cartes de soins pour répondre : prix, durée, étapes, pour quel animal.
- Elle comprend les fautes de frappe et les synonymes.

**Créneaux selon la durée des soins**
- Les heures proposées dépendent de la durée du soin choisi.
- Pause de 12h30 à 13h30 et 15 minutes entre deux animaux (valeurs d'exemple à confirmer avec le salon).
- Frise de la journée qui montre les créneaux libres et pris.

**Trio d'animaux dans l'accueil**
- Photo fournie : un golden retriever, un shih tzu et un chat, détourée.
- Le grand titre passe derrière les animaux.
- Droits de la photo à vérifier avant la mise en ligne.

**v11 : photo et questions sur le pelage**
- Le formulaire et Lou demandent s'il y a des nœuds, la date du dernier toilettage et, pour un chien, sa taille.
- Une fourchette de prix est affichée selon les réponses.
- Photo de l'animal en option : réduite en JPEG et sans données GPS. Lou n'analyse pas la photo, c'est la toiletteuse qui confirme.
- Mention de la photo ajoutée dans la politique de confidentialité.
- Suppléments d'exemple, à valider par le salon : nœuds +15 € ou +30 à 45 €, dernier toilettage ancien +0 à 10 € ou +10 à 20 €.

**v12 : réseaux sociaux**
- Liens Instagram, Facebook, TikTok et YouTube dans l'en-tête, dans le menu téléphone et dans la barre collante.
- Adresses d'exemple, à remplacer. Les réseaux à garder restent à choisir.

## 27 novembre 2026

**v13 : site en trois langues**
- Français, espagnol et anglais, avec les boutons FR · ES · EN dans l'en-tête et le menu téléphone.
- La langue est choisie automatiquement selon le navigateur, puis retenue.
- Environ 340 textes traduits, dates et heures au format de chaque langue.
- Lou comprend et répond en espagnol et en anglais.
- Le planning du salon reste en français.
- Un test vérifie qu'aucune traduction ne manque.
- Traductions à faire relire par une personne qui parle chaque langue.

## 3 décembre 2026

**Mise sur GitHub**
- Projet envoyé sur GitHub, dans le dépôt `untxia/Poils-Velours`.
- README en français et en anglais, et ce carnet de bord dans les deux langues.

## 5 au 8 décembre 2026

**Préparation de la mise en ligne**
- Fiche à remettre au salon : tout ce qu'il faut confirmer ou corriger ([FICHE-SALON.md](FICHE-SALON.md)).
- Audit sécurité et RGPD : le code est sain ; quatre points bloquent une vraie mise en ligne (demandes gardées dans le navigateur, planning public, mentions légales, hébergeurs) ([AUDIT-SECURITE.md](AUDIT-SECURITE.md)).

**Maquette en ligne sur Vercel**
- Adresse : https://poils-velours.vercel.app, mise à jour à chaque envoi sur GitHub.
- Visible par tous, avec les infos d'exemple. Les demandes de rendez-vous restent dans le navigateur du visiteur et n'arrivent pas au salon.
- Le site définitif du salon sera hébergé à son nom.

## Reste à faire avant la mise en ligne

- Vraies infos du salon : nom, adresse, SIRET, horaires, tarifs, pauses et suppléments.
- Droits de la photo d'accueil.
- Réseaux sociaux à garder et leurs vraies adresses.
- Relecture des traductions.
- Hébergement (Netlify) et base de données (Supabase, région UE) au nom du salon, pour que les demandes de rendez-vous arrivent vraiment au salon par e-mail.
