# Poil & Velours, site du salon de toilettage

Site vitrine d'un salon de toilettage avec prise de rendez-vous conforme au RGPD.

- React, Vite, TypeScript et Tailwind CSS v4 (animations avec gsap et Lenis).
- Trois langues : français, espagnol et anglais (`src/lib/i18n.ts`, dictionnaires dans `src/i18n/`).
- Lou, l'assistante intégrée, fonctionne entièrement en interne : pas d'API ni d'IA externe (`src/lib/assistant.ts`).
- Les tarifs, horaires, prestations et réseaux sociaux se modifient dans `src/content.ts`.

## Commandes

```bash
npm install
npm run dev           # site en local
npm test              # tests de Lou et des traductions
npm run build         # version à mettre en ligne (dossier dist)
npm run build:apercu  # aperçu en un seul fichier HTML (dossier dist-apercu)
```

## Reste à faire avant la mise en ligne

- Infos réelles du salon (adresse, horaires, tarifs, pauses et suppléments).
- Droits des photos.
- Réseaux sociaux à garder et leurs vraies adresses.
- Relecture des traductions par une personne qui parle chaque langue.
- Hébergement et base de données (Netlify, Supabase) au nom du salon.
