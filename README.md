# Readoh Consulting Services website

Ben Chiedu's solo delivery consulting site, built from the *Readoh Consulting Services website build specification
v1.0* (6 December 2026) and the *Readoh Device Resolutions* standard. Readoh Consulting Services, a Readoh company.

```
npm start      # builds the pages, then serves http://localhost:8000
npm test       # booking rules and lifecycle tests
npm run build  # rebuild public/ only
python tools/build-images.py   # header icon and 1200x630 share image, from brand-source/
```

No dependencies: Node 20+ only.

Graphics: Semantic UI 2.5.0 (MIT), self-hosted in `public/assets/vendor/semantic-ui/`. Only its icon, progress, statistic
and label styles are included, and only Home and How I work load them (`semantic: true` in the page file).
`public/assets/css/semantic-theme.css` colours them to the Readoh palette in light and dark.

**Live preview:** https://mekschiedu.github.io/readoh-consulting/ is published by
`.github/workflows/pages.yml` on every push to `main`. GitHub Pages has no server, so in the preview the booking
calendar uses the standard availability rules in the browser, and the booking and contact forms validate but
don't send anything (a notice on those pages says so). Run `npm start` for the full flow.

## How it fits together

- `src/pages/*.js`: one file per page, holding the spec's copy word for word. `src/content/services.js` holds the
  eight services; `src/content/structured-data.js` the JSON-LD.
- `build.js`: wraps each page in the shared header, drawer, footer and sticky "Book a call" bar, and writes
  `public/` plus `sitemap.xml`, `robots.txt` and `site.webmanifest`.
- `server.js`: serves `public/` with clean URLs and security headers (CSP, no framing), and the API:
  `GET /api/availability`, `POST /api/bookings`, `GET|POST /api/approval`, `GET|POST /api/respond`, `POST /api/contact`.
- `lib/booking.js`: the request-and-approve booking flow from spec Section 10 (implementation option B):
  working windows, 15-minute buffers, 24 hours' notice, a 6-week horizon, pending holds that expire after 24 hours,
  a reminder to Ben after 12, decline with three alternatives, "suggest another time" with 48-hour holds,
  one-click confirmation for the visitor, cancellation by either side, .ics files, and UK time throughout (GMT/BST).

## Placeholders (spec Section 15)

`site.config.json` holds the open facts. While a value is `null` the site shows the spec's yellow
`[square-bracket placeholder]`. Fill it in and run `npm run build`. Other placeholders live in the page copy where the
spec put them: `[confirm role]`, `[year]`, `[Dates to confirm]`, `[confirm name]`, provider names in the privacy
notice, and the working windows in `lib/booking.js` (`RULES.windows`).

## Before launch: what's stubbed

| Piece | Now | To go live |
|---|---|---|
| Email | Written to `data/outbox/*.txt` (with .ics attachments) | Connect Resend or Postmark in `lib/notify.js` |
| SMS to Ben | Appended to `data/outbox/sms.log` | Connect Twilio (UK sender ID) in `lib/notify.js`; set `BEN_SMS_TO` |
| Ben's calendar | `data/busy.json` stands in for free/busy; approved calls go to `data/calendar.json` | Microsoft Graph free/busy and event creation |
| Teams link | `MEETING_URL` env var, or a placeholder line in the email | Created per call by Microsoft Graph |
| Approval login | The SMS link carries a random token (only its SHA-256 hash is stored) | Add Ben's passkey or login session on `/approve`, as the spec asks |
| Storage | JSON files in `data/` (git-ignored) | Postgres in a UK/EU region (e.g. Supabase), same fields |
| Spam | Honeypot field and 5 requests per IP per hour | Add Cloudflare Turnstile |
| Analytics | None. Setting `plausibleDomain` loads Plausible; events are already tagged | Choose a cookie-free provider |

The spec recommends launching on Cal.com ("requires confirmation") for speed (option A). This build is option B,
so the designed copy and approve-on-phone flow work as specified; the adapters above are where the real services
plug in.

Environment variables: `PORT` (8000), `BASE_URL` (used in SMS and email links), `BEN_SMS_TO`, `MEETING_URL`, `DATA_DIR`.
