# Pite San (ပိုက်ဆံ)

Pite San is a calm, bilingual (English / မြန်မာ) personal-finance PWA for everyday spending, multi-currency accounts, shared bills, and simple monthly budgets. It is local-first: your ledger stays on your device unless you choose to sign in and sync it to your own private cloud workspace.

Built with care by **Peter Kyaw** for community use.

## Features

- **Bilingual throughout** — switch between English and Burmese instantly, including custom bilingual category labels, receipts, and Myanmar-friendly typography.
- **Accounts & Contacts** — track cash, bank, e-wallet, savings, and Contact/Person ledgers for lent, owed, or shared money. Contacts get playful pastel avatars or initials.
- **Smart Quick-Log** — type or dictate entries like `coffee 25k yesterday` or `မနေ့က ကော်ဖီ ၂၅၀၀၀`. Understands Burmese Unicode digits (`၀–၉`), Burmese keywords, gift entries, and multi-currency amounts.
- **Voice capture with graceful fallback** — live speech works in English and supported Burmese browsers. If `my-MM` recognition is unavailable or returns no speech, Pite San offers a one-tap switch to the English mic or guides you to your phone keyboard's Burmese voice typing inside Smart Quick-Log.
- **Monthly insights & budgets** — see spending by category, set an overall limit and per-category monthly limits, and watch calm progress bars turn warm amber at 80% usage.
- **Budget Templates** — apply one-tap salary presets calculated from this month's logged income:
  - **50 / 30 / 20 Balanced** — needs / wants / savings
  - **Student / Tight Budget** — 65% essentials, 15% study/transport, 10% fun, 10% savings
  - **Aggressive Saver** — 45% needs, 15% wants, 40% savings
- **Custom categories** — add bilingual names, choose from 30+ curated icons, and pick pastel accent tones.
- **Split bills & WhatsApp vouchers** — split equally or by item, track repayments, and export clean PNG receipts or date-range statements to share on WhatsApp.
- **Cloud sync & backup** — optional Firebase sign-in syncs your workspace only to your own authenticated account. Offline JSON backup export/restore is always available.
- **Personal touches** — light/dark modes, four themes, tactile sound and haptics, PWA install support, and four bundled Myanmar fonts.

## Tech Stack

- **React 19** + **TypeScript**
- **Vite 6** with Tailwind CSS v4
- **Framer Motion** for spring animations and tactile feedback
- **Lucide React** for icons
- **Zod** for runtime data validation
- **Firebase Auth + Firestore** for optional cloud sync
- **Vitest** + Testing Library for tests

## Getting Started

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. The app works immediately in local-only mode without any environment variables.

### Optional Firebase Setup

Cloud sync is optional. To enable sign-in and sync:

```bash
cp .env.example .env.local
```

Fill in the `VITE_FIREBASE_*` values from **Firebase Console → Project Settings → Your apps → SDK setup and configuration**. Without these values, the app safely falls back to local storage.

### Scripts

```bash
npm run dev         # Start development server
npm run build       # Type-check and build production bundle
npm run preview     # Preview production build
npm run test        # Run Vitest suite
npm run lint        # Run ESLint
```

## Privacy & Local-First Design

- Your financial entries stay under your control. Local workspace data (accounts, transactions, categories, split bills, budgets, settings) is stored in your browser on your device.
- If you enable cloud sync, data is stored in your own Firestore workspace and locked to your authenticated UID by security rules.
- An optional Gemini API key used for Smart Quick-Log refinement is saved only in local device storage.
- You can export a JSON backup at any time or wipe local and cloud data from Settings.

## Author

Made by **Peter Kyaw** for community use.

---

© 2026 Peter Kyaw · Pite San (ပိုက်ဆံ)
