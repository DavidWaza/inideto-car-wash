# Inideto Wash — Next.js + Tailwind

Abuja's mobile car-wash marketplace, restructured from a single 7,900-line
`index.html` into a component-based **Next.js (App Router) + TypeScript +
Tailwind CSS v4** application. **All booking logic, pricing, slot/zone rules,
and edge cases are preserved** — they've been lifted into typed, testable
modules instead of inline scripts.

## Quick start

```bash
cp .env.example .env.local   # fill in your keys (a wired .env.local is already included)
npm install
npm run dev                  # http://localhost:3000
```

Build for production:

```bash
npm run build && npm start
```

> **Add the image assets.** Copy the original `/images/*` files into
> `public/images/` (see `public/images/README.txt`) and a `favicon.png` into
> `public/`. Without them the layout works but car/hero images 404.

## Environment

All backend config moved out of the source into environment variables
(`.env.example` documents them; `.env.local` is pre-filled with the original
values so it stays wired):

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase client |
| `NEXT_PUBLIC_SUPABASE_FUNCTIONS_URL` | Brevo email edge functions |
| `NEXT_PUBLIC_POSTHOG_KEY` / `NEXT_PUBLIC_POSTHOG_HOST` | Product analytics |
| `NEXT_PUBLIC_GTAG_ID` | Google Ads / gtag |
| `NEXT_PUBLIC_SITE_URL` | Canonical / OG / WhatsApp links |

The WhatsApp + rate-limit helpers still call `/.netlify/functions/*`; deploy
those functions alongside, or point them elsewhere in `src/lib/netlify.ts`.

## Architecture

```
src/
  app/
    layout.tsx          # fonts (next/font), SEO metadata, JSON-LD, gtag
    page.tsx            # Providers → AppShell
    providers.tsx       # BookingProvider + ModalProvider
    globals.css         # Tailwind v4 tokens + reworked type hierarchy
    partners/page.tsx   # /partners route
  context/
    BookingContext.tsx  # the booking state machine (selections, gating,
                        #   screen routing, draft autosave, session restore)
    ModalContext.tsx    # legal / help modal state
  lib/                  # pure domain logic (no React)
    constants.ts        # zones A–E, services, slots, car types, coords
    pricing.ts          # exact price formula (multi-vehicle, monthly, zone)
    format.ts           # ₦ formatting, date keys, booking-code generator
    db.ts               # all Supabase queries (bookings, washers, ratings…)
    supabase.ts brevo.ts netlify.ts analytics.ts storage.ts structuredData.ts
  components/
    AppShell.tsx        # renders the active screen + persistent chrome
    Hero, TopBar, IntroOverlay, PolicyBanner, TrustStrip,
    ReturningBanner, ReturningBookerPanel, BookingLookupScreen,
    InidetoPromise, Footer, HelpModal, LegalModal, Analytics
    ui/                 # Field, Modal primitives (accessible)
    booking/            # WaterQuestion, CarTypeSelection, PersonalDetails,
                        #   Calendar (+TimePicker+SlotVerify), LivePriceBox,
                        #   WasherCheckPanel, BookingForm
    screens/            # Payment, PaymentPending, Receipt, Tracking, PostRating
```

### Logic preserved 1:1

- **Pricing** — base + car-type adjustment, 15%/25% multi-vehicle discounts,
  monthly extra-car pricing, zone transport surcharge (`lib/pricing.ts`).
- **Calendar / slots** — 30-day window, `SLOT_CAPACITY` 5, daily capacity,
  zone-scoped counts, past-time 1-hour buffer, blocked + full states.
- **Gating** — water → car type → date/slot → **live slot verification** →
  washer check → terms → submit. The hard "verify before pay" gate is intact.
- **Payment → pending → receipt** — Supabase insert/upsert with duplicate
  fallback, washer-job creation, 5s status poll, once-only Brevo emails.
- **Tracking** — Leaflet map, 8s DB polling, geolocation sharing, and the
  6-second simulation fallback when no real GPS arrives.
- **Edge cases** — no-water WhatsApp bounce, network-failure-allows-with-warning
  on slot verify, empty washer zone → waitlist, geolocation denial, returning
  customer detection, draft autosave + session restore.

### Accessibility & optimization

- `next/font` (Syne + DM Sans) — no layout shift, self-hosted.
- `next/image` for hero + car illustrations.
- Reworked, role-based type scale (`.type-display` … `.type-caption`) with
  consistent weights, line-heights and letter-spacing — brand colours unchanged.
- Semantic landmarks, skip link, focus-visible rings, `aria-*` on every
  control, `role="radiogroup"`/`radio` selections, `prefers-reduced-motion`
  support, modals with Escape/scroll-lock/focus management.
- JSON-LD (AutoWash + FAQPage + WebSite) and full OpenGraph metadata retained.

## Not yet ported (by request — "customer flow first, admin later")

The password-gated **admin dashboard** (bookings, analytics, payouts, washers,
ratings, disputes, reschedule, zones, hours, busy mode) is the next phase. Its
Supabase data layer already lives in `src/lib/db.ts`, so the admin UI can be
built on top without touching the customer flow.
