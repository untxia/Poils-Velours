# Poil & Velours: a pet grooming salon website

[🇫🇷 Français](README.md) · 🇬🇧 English

Showcase website for a dog and cat grooming salon, with a GDPR compliant online booking request and Lou, a built-in assistant that works without any external AI.

**👉 [View the site (preview)](https://claude.ai/artifact/BXF1R2h2nKNXUuzC7Fkzz4)**

> The name "Poil & Velours", the address, the prices and the social media links are **placeholders** to be replaced with the salon's real details.

## What the site does

- **Three sections**: Care & prices, The salon, Booking, with smooth scrolling.
- **3D service cards** that flip over to show the details of each service.
- **Price list** and a price estimate based on the coat (mats, last grooming date, dog size).
- **Booking form**: time slots computed from the length of the service, optional pet photo (resized, GPS data removed), GDPR consent, anti-spam protection.
- **Lou, the assistant**: answers questions from the service cards and guides the booking. She runs entirely in the browser, with no API and no external AI.
- **Salon schedule** (`#planning`) where requests arrive.
- **Three languages**: French, Spanish and English, picked automatically from the browser.
- **Social media links** in the header.
- **Polished mobile version**, with a full screen menu.
- **Legal notice and privacy policy**.

## Tech

React 19, Vite, TypeScript, Tailwind CSS v4, gsap and Lenis.

| Where | What |
| --- | --- |
| `src/content.ts` | All the salon details: name, hours, services, prices, social links |
| `src/components/` | Page blocks (header, services, form, Lou…) |
| `src/lib/assistant.ts` | Lou's brain |
| `src/lib/planning.ts` | Time slot computation |
| `src/lib/i18n.ts`, `src/i18n/` | Translations (French text is the key) |
| `src/pages/` | Legal notice and salon schedule |
| `tests/` | Tests for Lou and the translations |
| `docs/` | Project logbook |

## Commands

```bash
npm install
npm run dev           # local site
npm test              # Lou and translation tests
npm run build         # production build (dist folder)
npm run build:apercu  # single HTML file preview (dist-apercu folder)
```

## Before going live

- The salon's real details: name, address, SIRET, hours, prices, breaks and surcharges.
- Rights for the hero photo.
- Which social networks to keep, and their real addresses.
- Translations reviewed by a speaker of each language.
- Hosting and database (Netlify, Supabase) in the salon's name, so requests actually reach the salon.

## Logbook

Everything that was built and changed: [docs/LOGBOOK.md](docs/LOGBOOK.md).
