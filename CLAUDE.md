# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install        # install dependencies
npm run dev        # dev server (Vite, serves index.html which mounts src/main.js)
npm run build      # vite build (lib mode) + scripts/copy-index.js → dist/paywall.js, dist/paywall.css, dist/index.html
npm run preview    # preview the production build
```

There are no tests and no linter configured.

## What this is

An embeddable subscription paywall widget for daily-breathing.com. Vue 3 + Vite, deployed on Vercel at `https://web-paywall.vercel.app`. Third-party sites embed it by loading `paywall.js`/`paywall.css` and placing a `<div data-daily-breathing-paywall="...">` (auto-init) or calling `window.initDailyBreathingPaywall(containerId)` (manual init). `vercel.json` sets `Access-Control-Allow-Origin: *` so the bundle can be loaded cross-origin.

Embed options are read from `data-*` attributes on the container element and passed to the Vue app via `provide('paywallConfig', ...)` in `widget.js` (and `main.js` for dev). Currently: `data-plans="monthly" | "yearly" | "monthly,yearly"` filters which durations `SubscriptionFlow.vue` shows (absent = show all), and `data-promo-id` (Stripe promotion code ID, applied at checkout) + `data-promo-code`/`data-promo-percent` (display only) configure the promotion (absent = no promo). New embed options should follow this same attribute → provide/inject pattern.

## Architecture

**Two entry points:**
- `src/main.js` — dev only; mounts the app on `#app` in `index.html`.
- `src/widget.js` — the production build entry (`vite.config.js` lib mode, IIFE format). Defines `window.initDailyBreathingPaywall`, auto-initializes on `[data-daily-breathing-paywall]` elements, and uses a MutationObserver + retries to handle containers added after load. A global `window._dailyBreathingPaywallInitialized` flag prevents double-mounting.

**UI flow:** `SubscriptionFlow.vue` contains essentially the whole product: plan selection → account creation (Supabase signUp with an auto-generated password) or OTP email sign-in (`OtpInput.vue`) → Stripe Checkout redirect. Returning from checkout is detected via `?checkout=success|cancel` URL params in `onMounted`. `Paywall.vue` is an older, unused variant (nothing imports it).

**Company codes (Teams):** `App.vue` switches between `SubscriptionFlow.vue` and `TeamsFlow.vue` (link below the plans, or `?team=CODE`). `TeamsFlow.vue` always signs in with an emailed 6-digit code, also for new accounts, because the backend only accepts a login that proved the mailbox. It never touches Stripe Checkout: `src/services/teams.js` calls the `start-teams-pilot` edge function, which holds all rules. Texts (NL/EN) are in `src/teamsTexts.js`. Never route an invalid company code to the normal checkout.

**Backend is entirely Supabase Edge Functions** (not in this repo), invoked via `supabase.functions.invoke` from `src/services/stripe.js`: `get-stripe-prices`, `create-stripe-checkout-session`, `create-stripe-portal-session`, `get-stripe-subscription`. Checkout requires an authenticated Supabase session.

**Hardcoded business config:**
- Stripe product ID: `productId` in `src/services/stripe.js`
- Success/cancel URLs point to `daily-breathing.com/welcome/` and `/register`
- Promotions are NOT hardcoded (anymore): they come from `data-promo-*` embed attributes (see above). Keep it that way — a hardcoded promo once went stale, got deployed months later alongside an unrelated change, and broke checkout on every embedding page because Stripe rejected the expired promotion code ID.

**Environment variables** (see `.env.example`, which is authoritative): `VITE_STRIPE_PUBLISHABLE_KEY`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.

## Gotchas

- **A local `npm run build` without the `VITE_*` env vars silently produces a broken bundle.** There is no `.env` in the repo. Vite statically replaces `import.meta.env.VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY` with `undefined`, which turns the guard at the top of `src/services/supabase.js` into an unconditional `throw` — and esbuild's minifier then eliminates everything after it as unreachable, including the entire widget (`window.initDailyBreathingPaywall` itself). The build still succeeds with no warning; the output just quietly lacks the app (~241 kB instead of ~258 kB). To verify a local build, set the env vars (dummy values are fine for checking the bundle): `VITE_SUPABASE_URL=https://example.supabase.co VITE_SUPABASE_ANON_KEY=x VITE_STRIPE_PUBLISHABLE_KEY=pk_test_x npm run build`. Real builds happen on Vercel where the env vars are configured.

- The README's setup section is outdated: it mentions `VITE_REVENUECAT_PUBLIC_API_KEY`, but billing is Stripe-only. `src/services/revenuecat.js` is dead code — nothing imports it and `@revenuecat/purchases-js` isn't even in `package.json` (importing it would break the build).
- Styling lives in scoped `<style>` blocks inside the components (Poppins font, orange `#F24301` accent), not in `src/style.css` (which is minimal). `cssCodeSplit: false` merges everything into `paywall.css`.
- `dist/index.html` (copied by `scripts/copy-index.js`) is what Vercel serves at the root URL as a demo page.
