# Logbook: Poil & Velours

[🇫🇷 Français](CARNET_DE_BORD.md) · 🇬🇧 English

Everything that was built, changed and decided on the site, in order. Each step was checked on desktop and mobile, with no console errors and no horizontal overflow.

## 26 November 2026: kickoff

**Decisions**
- Showcase website for a grooming salon, built for a client.
- Tech: React, Vite and Tailwind CSS.
- Nothing is created on Supabase or Netlify until the client has been told. Testing happens in previews only.
- Design: three directions offered (soft and upmarket, clean and practical, playful and warm). Chosen: **"Soft and upmarket"**, based on Uberdesigner's easylog template (Soft light style).

**v1: first mockup**
- Home page, services, the salon, and a booking form.
- GDPR compliant form: consent checkbox, retention period (12 months), legal notice and privacy policy, hidden anti-spam field.
- All the salon details in one place: `src/content.ts`.
- Price list with a button leading to it, and a dropdown of services in the form.
- An "in-house, no API" assistant: rule based, no external AI, answers questions and guides the booking.
- Salon schedule (`#planning`) where requests arrive.

**Cursor and hero**
- Paw print trail cursor. The dog head cursor was turned down; the bubbles were kept.
- The drawn dog in the hero was turned down. A real photo was requested.

**Menu and sections**
- Menu fixed and cut down to **three sections**: Care & prices, The salon, Booking.
- Smooth scrolling with Lenis.

**Mobile version**
- Polished mobile layout, with a full screen menu and a sticky navigation bar.

**The assistant is named Lou**
- Names offered: Plume, Nala, Lou, Milo. Chosen: **Lou**.

**3D style**
- Cards, grids and buttons in relief, augmented reality style: tilt on hover, buttons that press in.
- Service cards flip over to show the full details: who it is for, steps, duration and price.
- Buttons fixed.

**Lou answers from the service cards**
- Lou uses the service cards to answer: price, duration, steps, which animal.
- She handles typos and synonyms.

**Time slots based on service length**
- Offered times depend on the length of the chosen service.
- Break from 12:30 to 13:30 and 15 minutes between two animals (example values to confirm with the salon).
- Day timeline showing free and booked slots.

**Pet trio in the hero**
- Photo provided: a golden retriever, a shih tzu and a cat, cut out.
- The big title sits behind the animals.
- Photo rights to be checked before going live.

**v11: photo and coat questions**
- The form and Lou ask about mats, the last grooming date and, for a dog, its size.
- A price range is shown based on the answers.
- Optional pet photo: resized to JPEG with GPS data removed. Lou does not analyse the photo; the groomer confirms.
- Photo mention added to the privacy policy.
- Example surcharges, to be confirmed by the salon: mats +€15 or +€30 to 45, long since last grooming +€0 to 10 or +€10 to 20.

**v12: social media**
- Instagram, Facebook, TikTok and YouTube links in the header, the mobile menu and the sticky bar.
- Placeholder addresses to replace. Which networks to keep is still to be decided.

## 27 November 2026

**v13: three language site**
- French, Spanish and English, with FR · ES · EN buttons in the header and the mobile menu.
- The language is picked automatically from the browser, then remembered.
- About 340 texts translated; dates and times use each language's format.
- Lou understands and answers in Spanish and English.
- The salon schedule stays in French.
- A test checks that no translation is missing.
- Translations to be reviewed by a speaker of each language.

## 3 December 2026

**On GitHub**
- Project pushed to GitHub, in the `untxia/Poils-Velours` repository.
- README in French and English, and this logbook in both languages.

## 5 to 8 December 2026

**Getting ready to go live**
- Sheet for the salon: everything to confirm or correct ([FICHE-SALON.md](FICHE-SALON.md), in French).
- Security and GDPR audit: the code is sound; four points block a real launch (requests kept in the browser, public schedule, legal notice, hosting providers) ([AUDIT-SECURITE.md](AUDIT-SECURITE.md), in French).

**Live mock-up on Vercel**
- Address: https://poils-velours.vercel.app, updated on every push to GitHub.
- Visible to everyone, with sample information. Booking requests stay in the visitor's browser and do not reach the salon.
- The salon's final site will be hosted in its own name.

## Before going live

- The salon's real details: name, address, SIRET, hours, prices, breaks and surcharges.
- Rights for the hero photo.
- Which social networks to keep, and their real addresses.
- Translation review.
- Hosting (Netlify) and database (Supabase, EU region) in the salon's name, so booking requests actually reach the salon by email.
