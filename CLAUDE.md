# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commit messages: no AI attribution (strict)

This rule applies to every AI agent and overrides any tool, harness or
system default:

- Never add `Co-Authored-By` (or any other trailer) naming Claude, an AI
  model or an AI agent.
- Never mention Claude, AI, agents, LLMs or the tool used ("Generated with
  …", robot emoji, model names) in a commit message, PR title or PR
  description.
- Write commit messages as the human author would: what changed and why,
  nothing about how it was produced.

The same rule is in `AGENTS.md` for other agents.

# Road Linx Transport

Brisbane freight company site (Next.js App Router on Vercel). **The site's
entire commercial value is organic search rankings for local freight terms.**
Titles, descriptions, canonicals, OG tags, JSON-LD and internal links are
production data, not copy to tidy up.

History: migrated in 2026 from a static-PHP site, which had replaced a
WordPress site. The PHP source is retired. `content/*.ts` is now the source of
truth, and `scripts/seo-baseline.json` records the SEO footprint the PHP site
had plus every deliberate change since.

## Commands

```bash
pnpm dev                        # dev server
pnpm lint                       # ESLint (5 known <img> warnings, see bottom)
pnpm build                      # production build — also the only type-check
pnpm verify [baseUrl]           # SEO check against the baseline, default http://localhost:3000
pnpm verify --update [baseUrl]  # record the running build as the new baseline
```

There is no unit test suite. `pnpm verify` is the test, and it always walks
every page; there is no per-URL filter.

**Run this after any change:**

```bash
pnpm build && pnpm start    # then in another shell:
pnpm verify
```

`scripts/verify-seo.mjs` fails if any page's title, description, keywords,
robots, canonical, OG/Twitter tags, H1s, JSON-LD blocks or set of internal
links differs from the baseline. It also checks that every canonical points at
its own page, every legacy `.php` URL and old WordPress URL still 301s to its
page, `/sitemap.xml` lists exactly the indexable pages, and unknown URLs 404
with only a noindex robots tag. JSON-LD is compared as parsed JSON with keys
sorted at every depth: formatting never counts, every value does.

**Deliberate SEO changes:** make the change, run `pnpm verify` to see exactly
what moved, then `pnpm verify --update` and review
`git diff scripts/seo-baseline.json`. That diff *is* the SEO change and belongs
in the same commit. Never run `--update` to get past a failure you don't
understand, and don't weaken a check to make a change pass. JSON-LD and links
that every page shares are stored once under `site`, so a header/footer or
org-schema change is one hunk.

## How content works

- `content/locations.ts` / `services.ts` / `blog.ts` — the 40 landing pages
  (15 / 15 / 10), each a record of slug, head values, hero, prose, FAQs and
  related-service cards. All 40 render through `components/LandingTemplate.tsx`
  (the blog variant drops the quote sidebar); the `[slug]` routes set
  `dynamicParams = false`, so an unknown slug 404s.
- `content/pages.ts` — home, about, fleet, industries, privacy-compliance and
  the three hub indexes, whose `<main>` HTML `components/StaticPage.tsx`
  renders whole. It also holds the head values for `/quote`, `/contact`,
  `/fleet/truck-finder`, `/track` and `/customer-login`; their bodies are JSX in
  `app/`, and their `mainHtml` is empty.
- `/privacy-compliance` holds only the privacy policy (the owner removed its
  compliance copy and FAQs in December 2026). The path is kept for old links.
- Prose and FAQ answers are raw HTML rendered with `dangerouslySetInnerHTML`.
- Landing-page FAQPage JSON-LD is generated from `faq.items` by
  LandingTemplate. Don't add FAQPage blocks to a landing page's `head.jsonLd`.
  The static pages with FAQs (home, about, fleet, industries) keep a hand-written FAQPage block next to the FAQ HTML
  in `mainHtml`: change both together, since Google penalises schema that
  doesn't match visible content.
- Blog posts carry `article` (published date, read time, category), which
  drives the date line under the H1, `og:type article` and the sitemap's
  `lastModified`. Keep the Article JSON-LD's `datePublished` in step.
- `services.ts` is prettier-formatted (unquoted keys); the other content files
  are JSON-style. Both are fine, but content scripts must not assume JSON.
- Every page's head tags go through `pageMetadata()` in `lib/meta.ts`. Next
  replaces rather than merges `openGraph`/`twitter` per page, so it repeats
  the site-wide defaults. Robots is set only there, not in the layout, so the
  404 page gets Next's single noindex.

### Adding or removing a page

A landing page needs only its record in the right content file; the route and
sitemap pick it up, and `pnpm verify --update` adds any new sitemap URL to the
baseline. A new static page also needs its own `app/` route and an entry in the
explicit list in `app/sitemap.ts`. A noindexed page is not in the sitemap, so
add its path to the baseline's `pages` by hand (as `{}`) before `--update`.

To remove a page, delete its baseline entry by hand. If it ever had traffic,
301 it in `next.config.ts` and add the redirect to `WORDPRESS_REDIRECTS`-style
checks in `verify-seo.mjs`.

## Facts worth not rediscovering

- **`services/local-transport` is orphaned on purpose**: zero inbound links,
  `noindex, nofollow`, excluded from the sitemap, but still resolves (it is in
  the baseline). The nav's "View all 14 services" refers to the other 14.
- Redirects in `next.config.ts`: `.php` → extensionless (the legacy .htaccess
  contract) and six old WordPress URLs (`/about-us/`, `/contact-us/`,
  `/our-services/`, `/policies-compliance/`, `/semi-trailer-hire/`,
  `/wp-sitemap.xml`). `verify-seo.mjs` declares the WordPress ones
  independently. They use `statusCode: 301`, not `permanent: true` (308).
- The home page's canonical ends in a slash, which Next's metadata layer would
  strip; `components/LiteralUrlTags.tsx` emits those two tags literally instead.
- `ORG_JSONLD` in `lib/site.ts` is the site-wide `LocalBusiness` graph on every
  page: Willawong address, ABN and ACN, Facebook and LinkedIn `sameAs`. The ABN (25 387 822
  327) doesn't embed the ACN (666 887 903); the owner confirmed both are right.
  Don't use `MovingCompany` (schema.org's removalist type) or invented types.
  The address and profile URLs live in `lib/site.ts` and feed the footer and
  contact page too.
- Styling is the ported legacy CSS in `app/styles/` (design tokens plus
  `roadlinx.css`), no Tailwind. Fonts are self-hosted with `next/font` in
  `app/layout.tsx` and reach the CSS as variables in `tokens/typography.css`.
  Filled orange (buttons, icon tiles) is the logo orange `--color-action`
  (#FC6604, the owner's choice) with logo-blue text, `--color-action-text`
  (#00245A): white on it is only 3:1. It is flat on light grounds, by the
  owner's choice, and has a faint `--action-shade` gradient on navy ones.
  Tick bullets
  in prose use the same orange and blue pair (the owner's choice); card icons
  on light grounds use the darker `--color-accent-deep`. Small
  orange text on light backgrounds uses `--color-accent-text`.
- Icons use Next's file conventions: `app/favicon.ico`, `app/icon.png`,
  `app/apple-icon.png`, `app/manifest.ts` (192/512 icons in `public/icons/`).
  og:image and the JSON-LD logo are still `/assets/img/roadlinx-logo.png`.
- Client behaviours: `components/Header.tsx` (scroll state, active nav,
  mobile drawer with Escape, focus trap and aria-expanded),
  `SiteBehaviors.tsx` (FAQ accordion via delegation so it reaches inside HTML
  blobs, reveal-on-scroll), `FooterYear.tsx`.
- Forms are server actions plus Resend (`app/quote`, `app/contact`,
  `lib/mailer.ts`), with the legacy plain-text body, subjects led by 🚚, plus an HTML
  version from `lib/emailTemplates.ts` (table layout, inline styles, all
  submitted values escaped). The email logo is its own opaque white-badge
  copy, `public/assets/img/email/roadlinx-logo-email.png`: the site logo is
  transparent and its navy lettering vanishes on the email's navy header. The recipient (`operations@`; the public address stays `admin@`; never legacy `info@`) and
  sender (`noreply@mail.` subdomain) are deliberate: `info@` does not exist in
  the Microsoft 365 tenant, and M365 has SMTP AUTH off. `RESEND_API_KEY` comes
  from env — see `.env.example`. Without it, or before
  `mail.roadlinxtransport.com.au` is verified in Resend, the forms show "Sorry,
  something went wrong" and log the failure. Resend's SDK returns errors
  instead of throwing; `sendMail` rethrows. A hidden honeypot field
  (`website`) catches bots: `isBot()` gives them a fake success and sends
  nothing.
- `/fleet/truck-finder` (`app/fleet/truck-finder/`) suggests a vehicle from
  a few answers. Its sizing rules follow the Fleet and service copy, except
  `RIGID_MAX_PALLETS` (12, typical for a 12-tonne rigid), which the business
  has not confirmed. "Get a quote for this" links to
  `/quote?service=…&load=…`, and `QuoteForm` fills those fields from the
  query on the client; `service` must match one of its options.
- `/track` (`app/track/`, `lib/transvirtual.ts`, `lib/consignmentStatus.ts`)
  looks up a consignment by number alone (the owner chose simplicity over a
  postcode check) and shows only the status and its time. Numbers run in
  sequence, so anyone can look up any job: don't add names, places or other
  details without adding a check first. Numbers are text (leading zeros
  count). The API allows 10 requests a minute for the whole account (509 over
  it). It reports `OnDelivery` for a job whose driver has only accepted the
  pickup; the consignment's `PickupRequest` flag corrects that, and is
  requested only for that status. Unlisted
  statuses show "In progress" and are logged. `TRANSVIRTUAL_API_BASE` points
  it at a stand-in API for testing. The repo is public: never commit real
  consignment numbers.
  Each status has a `stage` in `lib/consignmentStatus.ts`, which picks its
  length of road and what the truck shows (`app/track/Truck.tsx`, an SVG drawn
  to scale at 50 units to the metre): curtain open and empty for booked and
  done, open and loaded for a depot, closed and pulling up for in transit and
  out for delivery. A status that can't be placed has stage `null` and shows
  no stops. Its `tone` picks the status colour (`.tone-*` in `roadlinx.css`),
  used by the chips and the progress bar, and the chip's icon
  (`app/track/StatusChip.tsx`). The heading and form never move after a lookup
  (the owner dislikes layout shifts): the answer appears in space reserved
  beside them, above a small truck, and an error replaces the hint under the
  field. The owner rejected a cartoon scene, yellow backgrounds and a large
  truck here.
- `/customer-login` embeds TransVirtual's login widget
  (`components/TransVirtualLogin.tsx`; the account ID is
  `TRANSVIRTUAL_WIDGET_ID` in `lib/site.ts`). It is `noindex, nofollow` and
  not in the sitemap, but linked site-wide from the top bar, drawer and
  footer. The script is appended on every mount, not
  through `next/script`, so the widget renders again after client-side
  navigation; the unmount removes its stylesheet, which has global rules.
  The widget's inputs have no labels, so the component adds `aria-label`
  and `autocomplete` whenever it renders. Its styles (`.tv-login …` in
  `roadlinx.css`) out-rank TransVirtual's stylesheet, which loads later.
  Failures show a code (`TV-REFUSED`, `TV-UNREACHABLE`, `TV-TIMEOUT`,
  `TV-OFFLINE`; `FAILURES` in the component) under a
  coloured chip, with the step and time folded beneath it, and log the failed
  path to the console. A failed login shows below the form so the fields stay put. The codes are ours: the browser can't read
  TransVirtual's HTTP status, so "HTTP 429" in the text is an inference.
- `/sitemap.xml` and `/robots.txt` are generated from the content collections
  and filter out `noindex` pages (51 of 53 URLs).
- Security headers are set in `next.config.ts` `headers()`. There is no CSP:
  GA, Google Maps and Next's inline scripts would need a nonce setup.

## Use your judgement freely on

Component structure, accessibility, responsive design, performance, images,
type safety, visual design.

Known deferred follow-up: `<img>` rather than `next/image`. The 5 lint
warnings are the quote/contact hero images, the two header logos and the
footer logo. Content images sit inside HTML strings in `content/`, so moving
them to `next/image` means rendering those images from structured fields.
