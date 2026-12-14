# Daily Breathing - Web Paywall

Vue + Vite frontend for RevenueCat web billing, hosted on Vercel. Can be embedded as a widget on any website.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

3. Add your environment variables to `.env`:
```
VITE_REVENUECAT_PUBLIC_API_KEY=your_revenuecat_public_api_key_here
VITE_SUPABASE_URL=https://olptyvvgdjxkdftibss.supabase.co
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

## Development

Run the development server:
```bash
npm run dev
```

## Build

Build for production:
```bash
npm run build
```

This creates embeddable files:
- `dist/paywall.js` - JavaScript bundle
- `dist/paywall.css` - Stylesheet

## Deploy to Vercel

1. Push your code to a Git repository
2. Import the project in Vercel
3. Add these environment variables in Vercel dashboard:
   - `VITE_REVENUECAT_PUBLIC_API_KEY`
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Deploy!

## Embedding the Widget

After deployment, embed the widget on any website:

```html
<!-- Add to your HTML -->
<link rel="stylesheet" href="https://web-paywall.vercel.app/paywall.css">
<script src="https://web-paywall.vercel.app/paywall.js"></script>

<!-- Option 1: Auto-initialize -->
<div data-daily-breathing-paywall="paywall-container"></div>

<!-- Option 2: Manual initialization -->
<div id="my-paywall"></div>
<script>
  window.initDailyBreathingPaywall('my-paywall');
</script>
```

### Widget options

Set these as `data-*` attributes on the container element (works with both auto and manual initialization):

- `data-plans` — which subscription durations to show: `monthly`, `yearly`, or `monthly,yearly`. Omit to show all available plans.
- `data-promo-id` — Stripe promotion code ID (`promo_...`, found under Product catalog → Coupons → your coupon → Promotion codes) to apply automatically at checkout. Omit for no promotion.
- `data-promo-code` — the human-readable promo code (e.g. `WINBACK50`) to show in the banner. Display only; optional.
- `data-promo-percent` — the discount percentage (e.g. `50`) used to show strikethrough prices and "X% off" in the banner. Display only; optional.

```html
<!-- Only show the yearly plan -->
<div data-daily-breathing-paywall="paywall-container" data-plans="yearly"></div>

<!-- Yearly plan with the WINBACK50 promotion applied at checkout -->
<div data-daily-breathing-paywall="paywall-container"
     data-plans="yearly"
     data-promo-id="promo_1UBJ5pBZoGV3errSxYwbYRIW"
     data-promo-code="WINBACK50"
     data-promo-percent="50"></div>
```

See `embed-example.html` for a complete example.

## Company codes (Daily Breathing for Teams)

Below the plans is a link "Do you have a company code?". An employee enters the code, proves their email address with a 6-digit code, and gets Premium for a fixed number of days without a price or a payment card. It stops by itself.

`/register?team=CODE` opens this screen with the code filled in, so a company can share one link. The texts are Dutch when the browser is set to Dutch, otherwise English.

All rules (valid, expired, full, work email only, once per account) live in the Supabase edge function `start-teams-pilot`, which must be deployed before this screen works. How to set up a code in Stripe is described at the top of that function.
