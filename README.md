# 7-cup

Landing page for the **International 7 Cup 2027** (Grand Stadium of Marrakech) — built with Next.js 15 (App Router), French and English.

```bash
npm install
npm run dev     # http://localhost:3000  →  redirects to /fr
npm run build   # static site in out/
```

## Deploy (Cloudflare Pages, static export)

The site is a static export (`output: 'export'`): `npm run build` writes plain HTML/CSS/JS to `out/`.

Cloudflare dashboard → Workers & Pages → Create → **Pages** → Connect to Git → `celbarrah/7-cup`:

| Setting | Value |
| --- | --- |
| Framework preset | None |
| Build command | `npm run build` |
| Build output directory | `out` |

Node 22 is pinned in `.node-version`.

**Domain:** Pages project → Custom domains → add `infos.ic7m.com` (DNS at Infomaniak: `CNAME infos → 7-cup.pages.dev`).

Redirects and headers live in `public/_redirects` and `public/_headers` (read by Cloudflare Pages). `/thank-you` is `public/thank-you.html`, which sends the visitor to `/fr/thank-you` or `/en/thank-you` based on the `ic7m_lang` cookie. Images in `public/` are served as-is (already compressed WebP).

## Routes

| URL | What |
| --- | --- |
| `/` | redirects to `/fr` |
| `/fr`, `/en` | landing page |
| `/thank-you` | post-booking redirect — sends the visitor to `/fr/thank-you` or `/en/thank-you` based on the language they booked in |
| `/sitemap.xml`, `/robots.txt`, `/manifest.webmanifest` | generated from `app/sitemap.ts`, `app/robots.ts`, `app/manifest.ts` |
| `/feed.xml` → `/fr/feed.xml`, `/en/feed.xml` | RSS 2.0 feeds |

**Booking calendar setting:** in the calendar's confirmation settings, set *Redirect to URL* to `https://infos.ic7m.com/thank-you`.

## Where things live

- `lib/i18n.ts` — **all copy, FR + EN** (edit text here)
- `app/[lang]/page.tsx` — landing page sections
- `app/[lang]/thank-you/page.tsx` — confirmation page (pushes a `booking_confirmed` event to the GTM dataLayer)
- `app/globals.css` — design system (glass, honeycomb, orange glow)
- `lib/config.ts` — site URL, booking calendar, Mux video, tracking IDs, contact details
- `lib/seo.ts` — schema.org JSON-LD graph (Organization, WebSite, WebPage, SportsEvent + Offer, FAQPage)
- `public/og/` — 1200×630 social share images (FR/EN)

## Performance choices

- Pages are statically prerendered; CSS is inlined (no render-blocking stylesheet); fonts self-hosted via `next/font` (2 display files only).
- Hero video (Mux HLS): desktop streams after load + idle; phones wait for the first scroll/touch.
- Testimonial videos are click-to-play — zero video bytes until clicked. `hls.js` is loaded on demand (full build: Mux serves audio as a separate track).
- Booking calendar loads on intent (CTA hover/tap), proximity, or shortly after the first interaction.
- Google Tag Manager (`GTM-TZJZ9LX9`) is the only tag in the code and loads after the page `load` event; all pixels (Meta, GA4, LinkedIn…) are managed inside GTM. On a confirmed booking the site pushes `{ event: "booking_confirmed" }` to the dataLayer (use it as the trigger for Schedule).
- Off-screen sections use `content-visibility: auto`; costly continuous effects are disabled on phones.

Lighthouse (production build): mobile ~90 performance, 100 accessibility / best practices / SEO; desktop 99 performance.
