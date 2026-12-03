# Poil & Velours : site d'un salon de toilettage

🇫🇷 Français · [🇬🇧 English](README.en.md)

Site vitrine d'un salon de toilettage pour chiens et chats, avec une demande de rendez-vous en ligne conforme au RGPD et Lou, une assistante intégrée qui fonctionne sans IA externe.

**👉 [Voir le site (aperçu)](https://claude.ai/artifact/BXF1R2h2nKNXUuzC7Fkzz4)**

> Le nom « Poil & Velours », l'adresse, les tarifs et les liens des réseaux sociaux sont des **exemples** à remplacer par les vraies infos du salon.

## Ce que fait le site

- **Trois rubriques** : Soins & tarifs, Le salon, Rendez-vous, avec un défilement doux.
- **Cartes de soins en 3D** qui se retournent pour montrer le détail de chaque prestation.
- **Grille de tarifs** et estimation du prix selon le pelage (nœuds, date du dernier toilettage, taille du chien).
- **Formulaire de rendez-vous** : créneaux calculés selon la durée du soin, photo de l'animal en option (réduite et sans données GPS), consentement RGPD, protection anti-spam.
- **Lou, l'assistante** : répond aux questions à partir des cartes de soins et guide la prise de rendez-vous. Elle fonctionne entièrement dans le navigateur, sans API ni IA externe.
- **Planning du salon** (`#planning`) où arrivent les demandes.
- **Trois langues** : français, espagnol et anglais, choisies automatiquement selon le navigateur.
- **Liens vers les réseaux sociaux** dans l'en-tête.
- **Version téléphone** soignée, avec menu plein écran.
- **Mentions légales et politique de confidentialité**.

## Technique

React 19, Vite, TypeScript, Tailwind CSS v4, gsap et Lenis.

| Où | Quoi |
| --- | --- |
| `src/content.ts` | Toutes les infos du salon : nom, horaires, soins, tarifs, réseaux |
| `src/components/` | Les blocs de la page (en-tête, soins, formulaire, Lou…) |
| `src/lib/assistant.ts` | Le cerveau de Lou |
| `src/lib/planning.ts` | Calcul des créneaux |
| `src/lib/i18n.ts`, `src/i18n/` | Les traductions |
| `src/pages/` | Mentions légales et planning du salon |
| `tests/` | Tests de Lou et des traductions |
| `docs/` | Carnet de bord du projet |

## Commandes

```bash
npm install
npm run dev           # site en local
npm test              # tests de Lou et des traductions
npm run build         # version à mettre en ligne (dossier dist)
npm run build:apercu  # aperçu en un seul fichier HTML (dossier dist-apercu)
```

## Reste à faire avant la mise en ligne

- Infos réelles du salon : nom, adresse, SIRET, horaires, tarifs, pauses et suppléments.
- Droits de la photo d'accueil.
- Réseaux sociaux à garder et leurs vraies adresses.
- Relecture des traductions par une personne qui parle chaque langue.
- Hébergement et base de données (Netlify, Supabase) au nom du salon, pour que les demandes arrivent vraiment au salon.

## Carnet de bord

Tout ce qui a été construit et modifié : [docs/CARNET_DE_BORD.md](docs/CARNET_DE_BORD.md).
