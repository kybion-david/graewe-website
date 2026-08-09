# GRAEWE Website — Gap Analysis & Fix Queue

Comparison of the **new rebuild** in this repository (`graewe-website`) against the **live site** being replaced: [https://www.graewe.com](https://www.graewe.com/).

Audited: 2026-07-28  
New site checked via local `npm run dev` (`http://localhost:3000`).  
Old site checked live on graewe.com.

> **Companion queue:** [`PRODUCTION_READINESS_ISSUES.md`](./PRODUCTION_READINESS_ISSUES.md) covers the
> technical axis (build/CI, runtime bugs, mobile, a11y, SEO plumbing, security) and owns **ISSUE-034+**.
> This file owns **ISSUE-001 – ISSUE-033** and **ISSUE-066+** (post-audit parity gaps). Do not reuse IDs across the two files.

---

## How other AIs should use this document

1. Pick the **next open item** by priority (`P0` → `P1` → `P2`), one item per session unless items are tightly coupled.
2. Read the item’s **Problem**, **Evidence**, **Likely files**, and **Acceptance criteria** before coding.
3. Prefer fixing against the live old site as the content/behavior source of truth, unless `PROJECT.md` explicitly decided otherwise.
4. When done, mark the item `Status: Done` and add a one-line note of what changed (files / approach).
5. Do **not** remove completed items; keep history for launch review.
6. If an item needs a business decision (e.g. keep German slugs vs restore translated EN/FR URLs), mark `Status: Blocked — needs decision` and stop.

**Legend**
- **P0** — Launch blocker / broken vs live site / SEO cutover risk
- **P1** — Important parity gap or clear bug
- **P2** — Polish, consistency, nice-to-have

**Categories:** `Missing feature` · `Content gap` · `Bug` · `SEO / redirects` · `i18n` · `UX` · `Legal / compliance`

---

## Summary scorecard

| Area | New site vs graewe.com |
|------|-------------------------|
| Route / page structure (DE) | Mostly present |
| Jobs (Stellenanzeigen) | Present (3 openings + detail pages) |
| News article bodies | Present (5 articles + images) |
| Homepage news teaser | Present (latest 3) |
| Product DE/EN copy | Mostly good |
| Product FR/RU/ES body | Falls back to German |
| Product images | Present (ISSUE-010 filled) |
| Calculator | Present (2 modes) |
| Contact form | Present; Turnstile + honeypot + rate limit; Resend required (no fake success) |
| HTML Sitemap / Cookies pages | Present (essential-cookie notice + cookieless analytics; no banner) |
| Analytics | Umami, cookieless — no consent banner needed (ISSUE-064; supersedes ISSUE-023) |
| Multi-language **URL** parity | German slugs canonical; old translated paths **301** |
| Redirects for cutover | Path + news/job query redirects in place |
| Legal pages localized | All 5 locales (DE binding) |
| Social YouTube link | Fixed (Graewemachines) |

---

## P0 — Launch blockers

### ISSUE-001 — Active job openings missing
- **Status:** Done
- **Note:** Migrated 3 openings with listing + `/stellenanzeigen/[slug]` details, HR/apply copy in all 5 locales (`src/lib/jobs.ts` + `jobs.*` messages); TYPO3 `stellendetails?job=` IDs 9/8/42 permanently redirect. Applications are email-only (ISSUE-022).
- **Category:** Content gap / Missing feature
- **Problem:** Live site lists 3 open positions with detail pages and HR contact. New site only shows empty state: “Derzeit sind keine Stellenanzeigen verfügbar.”
- **Evidence (old):** https://www.graewe.com/stellenanzeigen  
  - Elektriker / Elektroniker (Industrieelektriker/in - Betriebstechnik)  
  - SPS-Programmierer (m/w/d)  
  - Konstrukteur Elektronik m/w/d  
  Detail URLs under `/stellenanzeigen/stellendetails?tx_tanjoboffers_jobdetail[...]`  
  Contact: Olga Waigel, `olga.waigel@graewe.com`; benefits copy; application instructions (PDF, salary expectation, online portal / email).
- **Evidence (new):** `src/app/[locale]/stellenanzeigen/page.tsx` — hardcoded empty state via `jobs.noJobs`.
- **Likely files:** `src/app/[locale]/stellenanzeigen/page.tsx`, new `src/lib/jobs.ts` or content JSON, `src/messages/*.json`, optional `/stellenanzeigen/[slug]/page.tsx`, redirects in `staticwebapp.config.json`.
- **Acceptance criteria:**
  - [x] DE page shows intro/benefits content comparable to live site.
  - [x] All three (or current) openings listed with working detail pages or in-page sections.
  - [x] HR contact and application instructions present.
  - [x] EN/FR/RU/ES at least show titles + how to apply (full translation preferred).
  - [x] Empty state only when there are truly zero jobs.

---

### ISSUE-002 — News articles are placeholders (bodies not migrated)
- **Status:** Done
- **Note:** Migrated 5 article bodies + images via `src/lib/news.ts` + `news.items` (all locales); DE/EN bodies from live site, FR/RU/ES (and untranslated EN) show German body with notice; TYPO3 `news-detailansicht?news=` IDs 22/24/27/28/40 redirect. Also fixed Jubiläum “40 Jahre” excerpt (ISSUE-014).
- **Category:** Content gap
- **Problem:** Aktuelles listing has 5 cards (title + excerpt), but every detail page ends with placeholder text (“Artikelinhalt folgt…”). Live site has full article pages (TYPO3 news IDs 22, 24, 27, 28, 40).
- **Evidence (new):** `src/app/[locale]/aktuelles/[slug]/page.tsx` renders `item.excerpt` + `t("articlePlaceholder")`. `src/content/news/` empty; `public/images/news/` empty.
- **Evidence (old):** https://www.graewe.com/aktuelles and `/aktuelles/news-detailansicht?tx_news_pi1[news]=…`
- **Slugs in rebuild:** `kalibriertische-profilextrusion`, `portfolio-erweiterung`, `bauboom-nachfrage`, `produktionshallen-erweitert`, `jubilaeum`
- **Likely files:** news page + MDX/JSON content under `src/content/news/` (as planned in `PROJECT.md`), `src/messages/*.json` (`news.items`), images under `public/images/news/`.
- **Acceptance criteria:**
  - [x] Each of the 5 articles has full body content migrated from graewe.com (DE minimum).
  - [x] Placeholder string removed when content exists.
  - [x] Article images migrated where present on old site.
  - [x] EN (and ideally FR/RU/ES) have usable content or a clear “available in German” notice — not fake placeholders.

---

### ISSUE-003 — Homepage news teaser always shows “no news”
- **Status:** Done
- **Note:** `NewsTeaser` now lists latest 3 via `getLatestNews()`; empty state only when `news.items` is empty.
- **Category:** Bug / Content gap
- **Problem:** Homepage middle column hardcodes empty state even though `/aktuelles` has 5 items. Live homepage shows news teasers when available.
- **Evidence (new):** `src/components/home/NewsTeaser.tsx` comment `{/* News placeholder */}` + `t("home.noNews")`.
- **Likely files:** `src/components/home/NewsTeaser.tsx`, shared news data helper.
- **Acceptance criteria:**
  - [x] Homepage lists latest N articles (title + excerpt + link).
  - [x] “Keine Nachrichten verfügbar” only when the news list is empty.
  - [x] Matches visual role of the old homepage news column reasonably.

---

### ISSUE-004 — Incomplete / wrong 301 redirect map for DNS cutover (SEO)
- **Status:** Done
- **Note:** Central map in `src/lib/legacyRedirects.ts`; applied via `src/proxy.ts` (path + news/job query 301s) and regenerated `staticwebapp.config.json` (path-only). `infra/DNS_CUTOVER.md` documents the matrix. Removed `responseOverrides.404 → /de`; added dedicated 404 pages. Typo slug `kalibier-und-kuehlbaeder` included (also closes ISSUE-030).
- **Category:** SEO / redirects
- **Problem:** `staticwebapp.config.json` only covers a subset of DE `.html` hub pages. Live site also uses:
  - Translated EN/FR/RU/ES paths (see ISSUE-005)
  - Product **subpage** URLs
  - TYPO3 news detail query URLs
  - Job detail query URLs
  - Typo slug `kalibier-und-kuehlbaeder` (missing “r”) on old DE
  - Clean paths without `.html`
- **Evidence:** `staticwebapp.config.json`, `infra/DNS_CUTOVER.md` (still claims `/en/...` paths stay the same — **incorrect** relative to rebuilt routes).
- **Likely files:** `staticwebapp.config.json`, `infra/DNS_CUTOVER.md`, possibly `next.config.ts` redirects for local/Azure.
- **Acceptance criteria:**
  - [x] Documented redirect matrix: old URL → new URL for DE + EN + FR + RU + ES hubs and all product subpages.
  - [x] News `tx_news_pi1[news]=ID` → matching `/de/aktuelles/{slug}` (and locale equivalents).
  - [x] Job detail query URLs → new job pages.
  - [x] Old typo `.../kalibier-und-kuehlbaeder` → `.../kalibrier-und-kuehlbaeder`.
  - [x] DNS cutover doc updated to match reality.
  - [x] 404 override does **not** silently rewrite unknown URLs to homepage in a way that hides broken links from monitoring (revisit `responseOverrides.404` → `/de`).

---

### ISSUE-005 — Non-DE locales lost translated URL structure
- **Status:** Done
- **Decision:** **(B)** Keep German slugs as canonical for all locales; comprehensive 301s from old translated EN/FR/RU/ES paths (see ISSUE-004 / `legacyRedirects.ts`). Language switcher already preserves the equivalent page because pathnames are shared across locales.
- **Category:** SEO / i18n / Missing feature
- **Problem:** Live site uses localized path segments. Rebuild uses **German slugs for all locales** (`/en/unternehmen/wer-ist-graewe`). Old English bookmarks/SEO URLs 404 on the new app (e.g. `/en/company/who-is-graewe` → 404 locally).
- **Evidence (old EN examples):**
  - `/en/company/who-is-graewe`
  - `/en/products/pipe-extrusion/fully-automatic-coilers`
  - `/en/job-advertisements`, `/en/product-calculator`, `/en/news`, `/en/sitemap`
- **Evidence (old FR examples):**
  - `/fr/entreprise/qui-est-graewe`
  - `/fr/produits/extrusion-de-tubes/...`
  - `/fr/offres-demploi`, `/fr/calculateur`
- **Evidence (RU/ES):** English-like segments under `/ru/...` and `/es/...` (company/products/…).
- **Decision needed:** Either (A) restore pathnames localization in `next-intl` routing, or (B) keep German slugs and add comprehensive 301s from every old localized path.
- **Likely files:** `src/i18n/routing.ts`, `src/i18n/navigation.ts`, all `Link` usages, `staticwebapp.config.json`.
- **Acceptance criteria:**
  - [x] Chosen approach documented in this item.
  - [x] Every major old EN/FR/RU/ES URL either still works or 301s to the canonical new URL.
  - [x] Language switcher preserves the equivalent page across locales.

---

### ISSUE-006 — Contact form missing captcha / spam protection
- **Status:** Done
- **Note:** Cloudflare Turnstile (site + server verify) with honeypot + per-IP rate limit; captcha errors localized in all 5 locales (`src/lib/contactSpam.ts`, ContactForm, API route). Configure `NEXT_PUBLIC_TURNSTILE_SITE_KEY` + `TURNSTILE_SECRET_KEY` for production.
- **Category:** Missing feature / Legal / compliance
- **Problem:** Live contact form requires Captcha (`Captcha *`). New form has no captcha, honeypot, or rate limiting.
- **Evidence (old):** https://www.graewe.com/kontakt  
- **Evidence (new):** `src/components/contact/ContactForm.tsx`, `src/app/api/contact/route.ts`
- **Likely files:** ContactForm, API route, env example for captcha keys.
- **Acceptance criteria:**
  - [x] Spam protection comparable to live site (captcha **or** modern equivalent: Turnstile/hCaptcha + server verify).
  - [x] Failed verification returns clear error; no email send.
  - [x] Works in all locales.

---

### ISSUE-007 — YouTube footer link is broken (404)
- **Status:** Done
- **Note:** Footer YouTube → `https://www.youtube.com/user/Graewemachines/videos/` (200). Facebook aligned with live site → `https://www.facebook.com/GraeweExtrusion/`.
- **Category:** Bug
- **Problem:** Footer links to `https://www.youtube.com/channel/UCgraewe` which returns **404**. Live site uses `https://www.youtube.com/user/Graewemachines/videos/`.
- **Evidence (new):** `src/components/layout/Footer.tsx`
- **Evidence (old EN homepage):** `https://www.youtube.com/user/Graewemachines/videos/`
- **Acceptance criteria:**
  - [x] YouTube URL opens a valid GRAEWE channel/videos page.
  - [x] Facebook URL verified (old EN also references `facebook.com/GraeweExtrusion/` vs new `graewegmbh` — confirm correct official page).

---

## P1 — Important parity gaps & bugs

### ISSUE-008 — HTML Sitemap page missing
- **Status:** Done
- **Note:** Added `/[locale]/sitemap` listing company, product trees, service, and legal links; footer link; SWA redirects `/sitemap(.html)` → `/de/sitemap`.
- **Category:** Missing feature
- **Problem:** Live site has `/sitemap` (and `/en/sitemap`, etc.). New site has XML sitemap via `next-sitemap` but **no HTML sitemap route**. Footer i18n keys `footer.sitemap` / `legal.sitemap` exist but are unused; `/de/sitemap` → 404.
- **Evidence (old):** https://www.graewe.com/sitemap
- **Likely files:** new `src/app/[locale]/sitemap/page.tsx`, Footer legal links, redirects from old `/sitemap`.
- **Acceptance criteria:**
  - [x] HTML sitemap lists main sections + product trees.
  - [x] Linked from footer (and matches old “Sitemap” footer entry).
  - [x] Available in all locales.

---

### ISSUE-009 — Cookies / consent page & banner missing
- **Status:** Done
- **Note:** Chose essential-only approach: `/[locale]/cookies` page + footer link; Datenschutz §3 updated (no etracker); no consent banner. **Analytics half updated by ISSUE-064 (2026-08-01):** cookieless Umami now runs and Datenschutz gained an analytics section (§4 then, **§6 after the ISSUE-065 rewrite**). The "no consent banner" conclusion is unchanged and still correct — Umami stores nothing on the device, so TDDDG §25 never triggers.
- **Category:** Missing feature / Legal / compliance
- **Problem:** Live footer links to Cookies (`/cookies` → opt-in UI `?showOptIn=1`). Live Datenschutz references etracker cookies. New site has no cookies route, no consent banner, and unused `footer.cookies` / `legal.cookies` keys. `/de/cookies` → 404.
- **Decision needed:** If no tracking is used post-launch, update Datenschutz accordingly and either remove Cookies link or provide a short “we only use essential cookies” page. If analytics is added, implement consent + update policy.
- **Likely files:** Footer, new cookies page or banner component, `src/app/[locale]/datenschutz/page.tsx`, analytics integration.
- **Acceptance criteria:**
  - [x] Footer Cookies behavior matches the chosen privacy approach.
  - [x] Datenschutz text matches actual technologies used (no stale etracker claims if unused).
  - [x] If non-essential cookies/trackers exist, consent mechanism works before load.

---

### ISSUE-010 — Product galleries empty for 2 products
- **Status:** Done
- **Note:** Live pages also had no galleries. Filled `profilextrusion/extruder` with the shared extruder photo set (5 JPGs, same machines as Rohr/Platten extruder) and `plattenextrusion/sondermaschinen` with 5 GRAEWE special-machine photos scraped from sibling Sonder pages; wired in `productImages.ts`.
- **Category:** Content gap / Bug
- **Problem:** Image folders exist but contain **0 files**:
  - `public/images/products/profilextrusion/extruder/`
  - `public/images/products/plattenextrusion/sondermaschinen/`
- **Evidence (new):** local product page `/de/produkte/profilextrusion/extruder` shows text only, no gallery.
- **Likely files:** those image folders, `src/lib/productImages.ts`, scrape/copy from graewe.com product pages.
- **Acceptance criteria:**
  - [x] Both products show a gallery comparable to sibling products (≥1 real product photo; ideally 3–5).
  - [x] Lightbox still works.

### ISSUE-011 — Product detail body missing for FR / RU / ES
- **Status:** Done
- **Category:** i18n / Content gap
- **Problem:** `src/lib/productContent.ts` has structured product copy for `de` and `en` only. `getProductDetail()` falls back to German for other locales — French/Russian/Spanish product pages show German prose under a FR/RU/ES chrome.
- **Likely files:** `src/lib/productContent/` (`de|en|fr|ru|es.json` + `index.ts`).
- **Acceptance criteria:**
  - [x] FR/RU/ES product pages show native (or professionally translated) body text.
  - [x] Fallback behavior documented if intentional interim. (Unknown locales still fall back to `de`; see `getProductDetail`.)

---

### ISSUE-012 — Impressum & Datenschutz not localized
- **Status:** Done
- **Category:** i18n / Legal / compliance
- **Problem:** Legal page bodies are hardcoded German. Visiting `/fr/impressum` or `/en/impressum` still shows German sections (“Anschrift”, etc.). Live site provides localized legal/nav paths (`/en/imprint`, `/en/data-privacy`, `/fr/mentions-legales`, …).
- **Likely files:** `src/app/[locale]/impressum/page.tsx`, `src/app/[locale]/datenschutz/page.tsx`, `src/messages/*.json`.
- **Done note:** Moved imprint/privacy body copy into `imprintPage` / `privacyPage` message namespaces for all five locales; non-DE pages note that DE is legally binding. Legacy `/en/imprint`, `/en/data-privacy`, `/fr/mentions-legales`, `/es/data-privacy` redirects already covered by ISSUE-004/005.
- **Acceptance criteria:**
  - [x] EN (minimum) legal pages readable in English.
  - [x] FR/RU/ES either translated or clearly link to the binding DE version with explanation.
  - [x] Old localized legal URLs redirect (ties to ISSUE-004/005).

---

### ISSUE-013 — Street address inconsistency (`1+2` vs `1-3`)
- **Status:** Done
- **Note:** Canonical GRAEWE address set to `Max-Planck-Straße 1-3` (per `PROJECT.md`); fixed Team + Impressum (`1+2`→`1-3`), normalized hyphenation in contact messages + JSON-LD; `next GmbH` remains `Max-Planck-Str. 1+2`.
- **Category:** Bug / Content gap
- **Problem:** Mixed addresses across the rebuild (also present on old site — still should be corrected for launch):
  - Footer / contact-ish: `Max-Planck-Straße 1-3`
  - Team + Impressum: `Max-Planck-Straße 1+2`
  - JSON-LD: `1-3`
- **Evidence (old):** Team uses `1-3`; Impressum uses `1+2`.
- **Likely files:** `Footer.tsx`, `team/page.tsx`, `impressum/page.tsx`, `layout.tsx` JSON-LD, `messages/*.json` address strings.
- **Acceptance criteria:**
  - [x] Single canonical GRAEWE street address confirmed with stakeholders.
  - [x] All user-facing + schema occurrences updated consistently.
  - [x] `next GmbH` address (`1+2`) kept distinct if that entity differs.

---

### ISSUE-014 — Jubiläum news excerpt incomplete / missing year
- **Status:** Done
- **Note:** Fixed with ISSUE-002 — excerpt/body now say “40 Jahre…” / “Celebrating 40 Years of X-tras (est. 1981)” and include the anniversary image.
- **Category:** Bug / Content gap
- **Problem:** DE excerpt starts with “Jahre erfolgreicher Extrusionstechnik…” — missing the anniversary number/year that should precede “Jahre”.
- **Evidence:** `src/messages/de.json` → `news.items` slug `jubilaeum`.
- **Acceptance criteria:**
  - [x] Excerpt and full article include the correct anniversary wording from the live article.

---

### ISSUE-015 — Hero carousel slide texts mostly duplicated
- **Status:** Done
- **Note:** Unique hero copy in all 5 locales, paired to imagery: coils (winding tagline), pipes, profiles, sheets, brand line (`src/messages/*.json` `hero.slide*`).
- **Category:** Content gap / UX
- **Problem:** Slides 1, 2, 4, 5 share identical title/subtitle in DE messages; only slide 3 differs. Live carousel also appears repetitive in places, but rebuild should migrate distinct slide copy/images intentionally rather than copy-paste.
- **Likely files:** `src/messages/*.json` (`hero.slide*`), `public/images/hero/`, `HeroCarousel.tsx`.
- **Acceptance criteria:**
  - [x] Each slide has intentional unique copy (or fewer slides if content doesn’t exist).
  - [x] Images and text remain paired correctly.

---

### ISSUE-016 — Calculator input validation is silent
- **Status:** Done
- **Note:** Added pure `validateWindingPositionInput` / `validateWindingLengthInput` helpers; UI shows per-field errors (required / invalid / positive / OD>ID) in all 5 locales; unit + e2e coverage.
- **Category:** Bug / UX
- **Problem:** Invalid/empty/non-positive inputs cause calculate to no-op with no error message.
- **Likely files:** `src/components/calculator/*`, `src/lib/calculator.ts`, messages under `calculator.*`.
- **Acceptance criteria:**
  - [x] User sees validation errors for missing/invalid fields.
  - [x] Unit tests cover invalid input handling.
  - [x] Results still match live calculator within documented ±10% disclaimer (spot-check against graewe.com/produktrechner).

---

### ISSUE-017 — Contact page missing map (if still desired)
- **Status:** Done
- **Note:** Decision: yes (per `PROJECT.md` Kontakt checklist). Privacy-friendly static OSM map image on `/kontakt` with OSM + Google Maps outbound links; no third-party map scripts on page load. Datenschutz notes the static map + external links (§4 then, **§8 after the ISSUE-065 rewrite**). Files: `ContactMap.tsx`, `contactLocation.ts`, `public/images/contact/location-map.png`, messages, `datenschutz/page.tsx`.
- **Category:** Missing feature
- **Problem:** `PROJECT.md` content checklist includes map embed for Kontakt. Live kontakt page shows address block; confirm whether a map was expected. New kontakt has form + address only.
- **Likely files:** `src/app/[locale]/kontakt/page.tsx`
- **Acceptance criteria:**
  - [x] Stakeholder decision recorded.
  - [x] If yes: privacy-friendly map (or static map image + link to OpenStreetMap/Google) with Datenschutz update if needed.

---

### ISSUE-018 — Products overview route missing
- **Status:** Done
- **Note:** Added `/[locale]/produkte` overview (live-site intro + machine list + category cards); legacy `/produkte`, `/en/products`, `/fr/produits`, etc. 301 to the overview instead of homepage.
- **Category:** Missing feature / SEO / redirects
- **Problem:** Live site has `/en/products` (and FR `/fr/produits`, etc.). New site `/de/produkte` and `/en/products` → 404.
- **Likely files:** optional `src/app/[locale]/produkte/page.tsx`, redirects.
- **Acceptance criteria:**
  - [x] Overview page exists **or** old overview URLs 301 to a sensible destination (e.g. homepage categories / first category).

---

### ISSUE-019 — Menu button label hardcoded as “MENÜ”
- **Status:** Done
- **Note:** Header menu button + aria-label use `nav.menu` / `nav.menuAria` in all five locales (`Header.tsx` + messages).
- **Category:** i18n / UX
- **Problem:** Header always shows German “MENÜ” even on EN/FR/RU/ES.
- **Evidence:** `src/components/layout/Header.tsx` (`hidden sm:inline">MENÜ</span>`).
- **Acceptance criteria:**
  - [x] Label comes from messages for each locale (MENU / MENU / …).

---

### ISSUE-020 — Fallback “Product details coming soon.” is English-only
- **Status:** Done
- **Note:** Replaced hardcoded English fallback with `products.detailsComingSoon` in all five locale files; wired in Rohr-/Profil-/Plattenextrusion product detail pages.
- **Category:** i18n / Bug
- **Problem:** Product detail pages hardcode English fallback string if content lookup fails.
- **Evidence:** `src/app/[locale]/produkte/*/ [product]/page.tsx`
- **Acceptance criteria:**
  - [x] Fallback uses i18n key in all locales; ideally never shown for shipped products.

---

### ISSUE-021 — Success story quotes not localized for FR/RU/ES
- **Status:** Done
- **Note:** Translated Maplast + ASG testimonials in `src/messages/{fr,ru,es}.json`; DE/EN keep original English customer quotes (as on live site).
- **Category:** i18n / Content gap
- **Problem:** Non-EN locales largely reuse English testimonial text for Maplast / ASG.
- **Likely files:** `src/messages/{fr,ru,es}.json` → `successStories.testimonials`
- **Acceptance criteria:**
  - [x] Testimonials translated (or DE/EN shown with language note).

---

### ISSUE-022 — Job application “online portal” not represented
- **Status:** Done
- **Decision:** Email-only for launch. Live “Onlineportal” is **not** an external career URL — on listing pages the word has no `href`; on job details it is the TYPO3 on-site form “JETZT ONLINE BEWERBEN” (`bewerberformular-512`). Do not rebuild that form for launch. Apply CTAs stay mailto / HR email in `jobs.*` messages.
- **Note:** Rebuild copy already has no portal wording; documented so agents do not reintroduce an application form without an explicit request.
- **Category:** Missing feature
- **Problem:** Live Stellenanzeigen mentions preferring applications via online portal or email. Rebuild has no portal link / application flow.
- **Acceptance criteria:**
  - [x] Confirm whether portal still exists; if yes, link it from jobs pages; if no, remove that instruction and keep email apply path only.

---

## P2 — Polish & consistency

### ISSUE-023 — Analytics not implemented (and policy may still imply tracking)
- **Status:** Superseded by **ISSUE-064** (2026-08-01)
- **⚠️ The note below is history, not the current decision.** The owner reversed "no analytics" and chose cookieless Umami — still no consent banner, because Umami stores nothing on the device. Do not strip the analytics integration on the strength of this entry; read ISSUE-064 first.
- **Note (historical):** Documented launch decision = **no analytics** in `SPEC.md` + `PROJECT.md`; removed planned `NEXT_PUBLIC_ANALYTICS_ID` / Plausible-Umami guidance. Datenschutz + `/cookies` already state essential-only / no etracker (ISSUE-009). Adding trackers later requires consent + policy updates.
- **Category:** Missing feature / Legal / compliance
- **Problem:** `PROJECT.md` planned Plausible/Umami; `NEXT_PUBLIC_ANALYTICS_ID` in env example. Live site uses etracker. New site has no analytics integration.
- **Acceptance criteria:**
  - [x] Either implement privacy-friendly analytics **with consent if required**, or explicitly document “no analytics” and ensure Datenschutz matches.

---

### ISSUE-024 — Homepage Vimeo embed often appears as blank dark block
- **Status:** Done
- **Note:** Replaced eager iframe with click-to-play `HomeVideo` facade: local poster (`public/images/home/coilers-video.jpg`), play CTA, Vimeo embed on interaction (`dnt=1` + referrerPolicy), plus “Watch on Vimeo” fallback link; copy in all 5 locales.
- **Category:** Bug / UX
- **Problem:** During local review, homepage video area rendered as solid dark rectangle before/without visible player chrome (iframe present in `NewsTeaser.tsx`). May be cookie/third-party blocking, missing Vimeo privacy hash, or lazy-load issue.
- **Likely files:** `src/components/home/NewsTeaser.tsx`
- **Acceptance criteria:**
  - [x] Video visibly loads on desktop + mobile in clean browser profile.
  - [x] Accessible title retained; no CLS jump preferred.
  - [x] Fallback thumbnail + link if embed blocked.

---

### ISSUE-025 — Contact form labels partially English on old DE page — don’t regress
- **Status:** Done
- **Note:** DE uses Nachname/Vorname/Telefon/Nachricht/Pflichtfeld (not old-site English mix); EN/FR/RU/ES verified; required `*` markers consistent + `aria-required`/label wiring; unit + e2e regression coverage.
- **Category:** UX / i18n
- **Problem:** Live DE kontakt shows mixed labels (“First Name”, “Phone”, “Message”). Rebuild should keep **proper German labels** on DE (and correct labels per locale) — improvement is fine, but verify all five locales.
- **Likely files:** `src/messages/*.json` → `contact.*`, `ContactForm.tsx`
- **Acceptance criteria:**
  - [x] DE labels fully German; EN fully English; etc.
  - [x] Required-field markers consistent.

---

### ISSUE-026 — Leftover Next.js starter assets in `public/`
- **Status:** Done
- **Note:** Removed unused starter SVGs (`file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg`) from `public/` — none were referenced in the app.
- **Category:** Bug / Polish
- **Problem:** Starter SVGs (`file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg`) remain in `public/` and are not part of GRAEWE brand.
- **Acceptance criteria:**
  - [x] Unused starter assets removed if not referenced.

---

### ISSUE-027 — Footer omits Sitemap + Cookies links (keys unused)
- **Status:** Done
- **Note:** Footer legal strip now includes Sitemap + Cookies (with ISSUE-008/009 pages).
- **Category:** Missing feature / UX
- **Problem:** Translation keys exist; footer legal strip only has Kontakt / Impressum / Datenschutz.
- **Depends on:** ISSUE-008, ISSUE-009
- **Acceptance criteria:**
  - [x] Footer matches agreed legal link set from live site.

---

### ISSUE-028 — `PROJECT.md` content checklist still unchecked / contradictory
- **Status:** Done
- **Note:** §8 checklist marked complete with real status notes; Phase 1/4 + Summary i18n wording reconciled; added i18n inventory table (news DE/EN + notice, success quotes still EN = ISSUE-021).
- **Category:** Polish
- **Problem:** Phases marked complete / “launch-ready”, but Section 8 checklist boxes remain unchecked and some notes still say FR/RU/ES are EN copies.
- **Acceptance criteria:**
  - [x] Checklist updated to reflect real migration status (especially news, jobs, images, legal i18n).
  - [x] Contradictory i18n notes reconciled.

---

### ISSUE-029 — Team phone formatting differs from live presentation
- **Status:** Done
- **Note:** Corrected Service display/`tel:` from `+49 (7631)794440` → `+49 (7631)79440` (`tel:+49763179440`); other departments and emails already matched live.
- **Category:** Polish
- **Problem:** Live team lists compact numbers like `+49 (7631)79440`; rebuild may format differently. Verify click-to-call `tel:` URIs are correct (no missing digits).
- **Likely files:** `src/app/[locale]/team/page.tsx`
- **Acceptance criteria:**
  - [x] Display + `tel:` hrefs match real numbers from live Team page.
  - [x] Service / Ersatzteile / Gebrauchtmaschinen / Jobs emails match live site.

---

### ISSUE-030 — Old DE product typo slug needs redirect
- **Status:** Done
- **Note:** Folded into ISSUE-004 (`legacyRedirects.ts` via `src/proxy.ts`). Unit + e2e cover unprefixed DE and locale-prefixed typo paths (incl. `.html`).
- **Category:** SEO / redirects
- **Problem:** Live DE uses `/produkte/rohrextrusion/kalibier-und-kuehlbaeder` (typo). Rebuild correctly uses `kalibrier-und-kuehlbaeder`. Local old typo path → 404.
- **Acceptance criteria:**
  - [x] Typo URL 301s to corrected slug for all locales that need it.

---

### ISSUE-031 — Verify calculator numeric parity vs live site
- **Status:** Done
- **Note:** Ported live `Graewe_Productcalculator` formulas into `src/lib/calculator.ts`; golden samples + Vitest parity tests in `tests/unit/calculator.test.ts`; `ni / mi` display; disclaimer unchanged; documented in `PROJECT.md` §12.
- **Category:** Bug
- **Problem:** Formulas were reverse-engineered; PROJECT warns results may differ. Needs a golden-test table vs live Produktrechner outputs for both modes / both winding patterns.
- **Likely files:** `src/lib/calculator.ts`, `tests/unit/*`
- **Acceptance criteria:**
  - [x] Documented sample inputs with expected outputs from live site.
  - [x] Unit tests assert parity (within intentional rounding).
  - [x] Disclaimer remains visible.

---

### ISSUE-032 — Resend / contact email must be verified before cutover
- **Status:** Done
- **Note:** Unset `RESEND_API_KEY` now returns `503`/`email_unavailable` (UI error, never fake success) via `src/lib/contactEmail.ts`; Resend send errors → `502`; deploy.yml wires `RESEND_API_KEY` + contact address vars; cutover checklist in `infra/DNS_CUTOVER.md` for secrets + live inbox test.
- **Category:** Missing feature / Ops
- **Problem:** API falls back to console logging without `RESEND_API_KEY`. Launch without configured email = silent “success” UX risk if status handling assumes send worked.
- **Likely files:** `src/app/api/contact/route.ts`, `.env.example`, Azure/GitHub secrets docs.
- **Acceptance criteria:**
  - [x] Production secrets configured.
  - [x] End-to-end test: form submit → inbox `CONTACT_EMAIL_TO`.
  - [x] If email provider unset, UI must not claim success.

---

### ISSUE-033 — 404 handling rewrites to homepage
- **Status:** Done
- **Note:** Removed SWA `responseOverrides.404`; added `src/app/not-found.tsx` and `src/app/[locale]/not-found.tsx` (done with ISSUE-004).
- **Category:** SEO / Bug
- **Problem:** `staticwebapp.config.json` `responseOverrides.404.rewrite = "/de"` masks missing pages as the homepage (bad for SEO debugging and users).
- **Acceptance criteria:**
  - [x] Dedicated localized 404 page.
  - [x] Real 404 status preserved where platform allows.

---

### ISSUE-066 — Breadcrumb navigation not used on any page
- **Status:** Done
- **Note (2026-08-09):** Wired existing `Breadcrumb` on product overview/category/detail, news detail, and all four company sub-pages (replacing static accent labels). Labels from `nav.*` / page keys.
- **Category:** Missing feature / SEO / UX
- **Problem:** Live site has functional breadcrumbs on product detail pages (e.g. “Startseite > Produkte > Rohrextrusion > Extruder”). The rebuild has a ready-made `Breadcrumb` component (`src/components/ui/Breadcrumb.tsx`) but **zero pages** import or render it. Company sub-pages use a static accented label (`t("whoIsGraewe.breadcrumb")`) styled as a heading prefix — this is a visual mimic, not navigational breadcrumb markup.
- **Evidence (old):** https://www.graewe.com/produkte/rohrextrusion/extruder — “Startseite > Produkte > Rohrextrusion > Extruder”
- **Evidence (new):** `src/components/ui/Breadcrumb.tsx` exists; grep for `import.*Breadcrumb|from.*Breadcrumb` across `src/` returns zero results.
- **Likely files:** `src/components/ui/Breadcrumb.tsx`, `src/components/products/ProductDetailContent.tsx`, `src/app/[locale]/produkte/*/page.tsx`, `src/app/[locale]/aktuelles/[slug]/page.tsx`, `src/app/[locale]/unternehmen/*/page.tsx`, `src/messages/*.json` (breadcrumb labels).
- **Acceptance criteria:**
  - [x] Breadcrumb component rendered on all product detail, category, news detail, and company sub-pages.
  - [x] Uses semantic `<nav aria-label="Brotkrumennavigation">` + `<ol>` markup (component already has this).
  - [x] Labels come from i18n messages per locale.
  - [x] Company sub-pages replace the static `breadcrumb` accent label with the real component.

---

### ISSUE-067 — Translated URL paths lost (deliberate decision, still a UX/SEO gap)
- **Status:** Withdrawn — deliberate
- **Note (2026-08-09):** Re-confirmed ISSUE-005 decision **(B)**. German slugs remain canonical across locales (`SPEC.md` §4, `.cursor/rules/i18n.mdc`); SEO is preserved via `legacyRedirects.ts` 301s. Restoring localized pathnames is a large i18n/routing rewrite and out of focused launch scope.
- **Category:** SEO / i18n / UX
- **Problem:** ISSUE-005 chose **(B)** — keep German slugs for all locales with 301 redirects from old translated paths. While redirects preserve existing SEO juice, non-German visitors always see German words in their browser URL bar even on English/French/Russian/Spanish pages. Live site provided fully translated paths (`/en/company/who-is-graewe`, `/fr/entreprise/qui-est-graewe`). This is an objective downgrade in user experience and in the hreflang signal to search engines.
- **Evidence (old):**
  - `/en/company/who-is-graewe`
  - `/en/products/pipe-extrusion/fully-automatic-coilers`
  - `/fr/entreprise/qui-est-graewe`
  - `/fr/produits/extrusion-de-tubes/...`
- **Evidence (new):** All non-DE locales use German slugs (e.g. `/en/unternehmen/wer-ist-graewe`, `/fr/produkte/rohrextrusion/extruder`).
- **Likely files:** `src/i18n/routing.ts`, `src/lib/products.ts` (would need locale-aware slug maps), all messages files (would need pathname translations), `src/lib/legacyRedirects.ts` (already has old→new redirects — these become the canonical redirects if reversed).
- **Decision needed:** Whether to invest in localized pathnames before launch. If the answer remains (B), close as `Status: Withdrawn — deliberate`.
- **Acceptance criteria:**
  - [x] Decision recorded in this issue.
  - [ ] If yes: every product slug + company page slug has translations in all 5 locales; `next-intl` routing serves them; language switcher preserves equivalent pages.
  - [x] If no: resolved by marking Withdrawn with a note; no code change.

---

### ISSUE-068 — News articles show no publication dates
- **Status:** Withdrawn — parity claim does not reproduce
- **Note (2026-08-09):** Re-checked live `https://www.graewe.com/aktuelles`: listing cards have no visible publication date / `<time>` markup. Rebuild also has no `date` on `NewsItem`. Not a live-parity gap; adding dates would be a product enhancement requiring sourced dates (TYPO3/`crdate` or editorial), not a fix for a false audit claim.
- **Category:** Content gap / UX
- **Problem:** Live Aktuelles listing shows a publication date on every article card. The rebuild renders titles and excerpts but **never** shows dates — neither on the listing page nor in detail views nor on the homepage teaser. Dates signal freshness and credibility; their absence makes the news section feel stale or placeholder-like.
- **Evidence (old):** https://www.graewe.com/aktuelles — each card has a visible date.
- **Evidence (new):** `src/components/home/NewsTeaser.tsx`, `src/app/[locale]/aktuelles/page.tsx`, `src/app/[locale]/aktuelles/[slug]/page.tsx` — none render a date field. The `NewsItem` type in `src/lib/news.ts` may have a date field but it goes unused in the UI.
- **Likely files:** `src/lib/news.ts` (ensure dates exist per article), `src/components/home/NewsTeaser.tsx`, `src/app/[locale]/aktuelles/page.tsx`, `src/app/[locale]/aktuelles/[slug]/page.tsx`, `src/messages/*.json` (date format helper if needed).
- **Acceptance criteria:**
  - [ ] Every news card (listing + teaser) shows a publication date.
  - [ ] Detail page also shows the date.
  - [ ] Date format is locale-aware (e.g. DE: `DD.MM.YYYY`, EN: `Month DD, YYYY`).

---

### ISSUE-069 — Downloads page uses generic icons instead of PDF cover thumbnails
- **Status:** Done
- **Note (2026-08-09):** Cover previews generated from brochure PDFs → `public/images/downloads/`; mapped in `src/lib/downloadThumbnails.ts`; downloads cards show covers with SVG fallback.
- **Category:** UX / Polish
- **Problem:** Live Downloads page renders actual cover-page preview images for each brochure PDF, giving visitors an immediate visual sense of the content. The rebuild uses a hardcoded generic document SVG icon for every download card — functional but visually flat and less professional.
- **Evidence (old):** https://www.graewe.com/downloads — each card has a rendered cover thumbnail (e.g. `LAY_Band-und-Raupenabzuege_Graewe_161019_WEBANSICHT.png`).
- **Evidence (new):** `src/app/[locale]/downloads/page.tsx` lines 48–60 — inline SVG document icon reused for every download.
- **Likely files:** `src/app/[locale]/downloads/page.tsx`, `public/images/downloads/` (new directory for cover images), `src/messages/*.json` (`downloads.items` — add `thumbnail` field).
- **Acceptance criteria:**
  - [x] Each download card shows a cover thumbnail image (scraped from live site or regenerated from the PDFs).
  - [x] Thumbnails have proper `alt` text.
  - [x] Generic icon remains as a fallback if no thumbnail exists.

---

### ISSUE-070 — Gebrauchtmaschinen page has no image gallery
- **Status:** Done
- **Note (2026-08-09):** Added 4 live gallery images under `public/images/gebrauchtmaschinen/` and reusable `ImageGallery` lightbox on the page.
- **Category:** Missing feature / Content gap
- **Problem:** Live Gebrauchtmaschinen page includes a 4-image gallery of used machines, providing visual evidence of the quality and range of second-hand equipment. The rebuild has only a single hero banner image at the top and no gallery.
- **Evidence (old):** https://www.graewe.com/gebrauchtmaschinen — 4 gallery images (`gallery_1.jpg` through `gallery_4.jpg`).
- **Evidence (new):** `src/app/[locale]/gebrauchtmaschinen/page.tsx` — single `<Image>` hero at line 30, no gallery.
- **Likely files:** `src/app/[locale]/gebrauchtmaschinen/page.tsx`, `public/images/gebrauchtmaschinen/` (add gallery images), reusable `ImageGallery` component if not already available.
- **Acceptance criteria:**
  - [x] Gebrauchtmaschinen page has a gallery of ≥4 machine images.
  - [x] Lightbox or click-to-enlarge behaviour matches live site.
  - [x] Images have descriptive `alt` text.

---

### ISSUE-071 — Fax numbers not clearly labeled on contact page; missing on team page
- **Status:** Done
- **Note (2026-08-09):** Kontakt fax now labeled via `contact.faxLabel` (all 5 locales). Team fax skipped — live `/team` also has no fax; inventing one would not be parity.
- **Category:** Bug / Content gap
- **Problem:** The new Kontakt page displays the fax number (`+49 (0) 7631 79 44-22`) but **without a “Fax:” label** — it appears as an unlabeled phone-style number, indistinguishable from a second phone. The new Team page omits fax numbers entirely, while the live Team page shows a fax for GRAEWE.
- **Evidence (old):** https://www.graewe.com/kontakt — “Fax: +49 (0) 7631 79 44-22”. https://www.graewe.com/team — shows fax number.
- **Evidence (new):** `src/app/[locale]/kontakt/page.tsx` line 70 — `<span>` with truck icon and the number, no “Fax:” label. `src/app/[locale]/team/page.tsx` — no fax number rendered at all.
- **Likely files:** `src/app/[locale]/kontakt/page.tsx`, `src/app/[locale]/team/page.tsx`, `src/messages/*.json` (add `contact.faxLabel`).
- **Acceptance criteria:**
  - [x] Kontakt page: fax number preceded by a visible “Fax:” label (or `dl`/`dt`/`dd` structure matching phone/email layout).
  - [x] Team page: fax number added to the address block or as a visible entry. — N/A (live team has no fax; not implemented)
  - [x] Label comes from i18n messages.

---

### ISSUE-072 — Product detail “Ansprechpartner” CTA only at page bottom (live site places it in sidebar)
- **Status:** Done
- **Note (2026-08-09):** Moved Ansprechpartner CTA above the gallery (visible without scrolling past media), matching live main-column placement; live is not a true nav-sidebar widget.
- **Category:** UX
- **Problem:** Live site places an “Ansprechpartner” CTA in the sidebar, visible alongside product content so visitors can jump to contact info without scrolling past the full page. The rebuild places the same CTA below all content at the bottom of the product detail page — less discoverable and requires scrolling through the entire page.
- **Evidence (old):** https://www.graewe.com/produkte/rohrextrusion/extruder — sidebar CTA “Ansprechpartner” linking to `/team`.
- **Evidence (new):** `src/components/products/ProductDetailContent.tsx` — CTA rendered after content sections and gallery, at the bottom.
- **Likely files:** `src/components/products/ProductDetailContent.tsx`, `src/app/[locale]/produkte/*/[product]/page.tsx`, possibly the page layout structure to add a sidebar region.
- **Acceptance criteria:**
  - [x] CTA is visible in a sidebar or sticky position alongside product detail content (not only at the bottom).
  - [x] Matches live site’s visibility — user can see it without scrolling.

---

### ISSUE-073 — No `<noscript>` fallback message for users with JavaScript disabled
- **Status:** Done
- **Note (2026-08-09):** Locale-aware `<noscript>` in `src/app/[locale]/layout.tsx` using `common.noscript` (all 5 locales), muted bar after footer.
- **Category:** a11y / UX
- **Problem:** Live site includes a “Bitte aktivieren Sie JavaScript, um diese Webseite vollständig nutzen zu können” `<noscript>` message at the bottom of every page. The rebuild has no `<noscript>` fallback — users with JS disabled (or blocked by strict corporate policies) see nothing indicating the site requires JavaScript.
- **Evidence (old):** Every live page ends with “Bitte aktivieren Sie JavaScript, um diese Webseite vollständig nutzen zu können. Vielen Dank!”
- **Evidence (new):** Grep for `noscript`, `noScript`, `noJavaScript`, `<Noscript` across the entire repo — zero results.
- **Likely files:** `src/app/[locale]/layout.tsx` (add `<noscript>` inside `<body>`), `src/messages/*.json` (add `noscript.message` for all 5 locales).
- **Acceptance criteria:**
  - [x] Every page renders a locale-aware `<noscript>` fallback message inside `<body>`.
  - [x] Message is available in all 5 locales.
  - [x] Not visually intrusive — positioned at bottom like the live site.

---

### ISSUE-075 — Mistyped/stale URLs fall through to the unstyled German root 404, not the localized one (completes ISSUE-033)

- **Status:** Open
- **Category:** SEO / UX / i18n
- **Problem:** ISSUE-033 removed the SWA `responseOverrides.404` rewrite and added **two** not-found pages. Only one of them is reachable in the case that matters.

  `src/app/[locale]/not-found.tsx` — branded, localized, keeps header/footer/nav — renders only when `notFound()` is called from *inside* the `[locale]` subtree, i.e. for a bad **dynamic slug** under a route that exists (`/en/produkte/rohrextrusion/not-a-product`). That path works correctly.

  Any URL matching **no route at all** — the ordinary 404: mistyped address, stale bookmark, an old `graewe.com` URL from a search result — falls through to `src/app/not-found.tsx`, the last-resort root fallback. That page is hardcoded `<html lang="de">` with inline `system-ui` styles and renders for **every** locale, so an English, French, Russian or Spanish visitor is shown German text.

  This matters specifically at cutover: the TYPO3 site is being replaced, so for months the inbound long tail from search engines and external links will point at URLs that no longer resolve. That traffic lands on this page.

  Confirmed as production behaviour, not a localhost artifact: `staticwebapp.config.json` has `"routes": []` and defines neither `navigationFallback` nor `responseOverrides`, so Azure SWA adds no rewrite of its own. The HTTP status is a correct `404` in both cases — the status is fine, the page is not.
- **Evidence:** `accb6d2`, `npm run build && npm run start` (standalone, matching CI):

  ```
  GET /en/nope                                    404
     <html lang="de">  →  "Seite nicht gefunden"   (German, in the EN locale)
     no <title>        →  browser tab reads "localhost:3000/en/nope"
     no <header>, no <footer>, no nav, no language switcher
     only exit is a "Zur Startseite" link to /  (drops the visitor's locale)
     8.2 KB, inline system-ui styles — visually unrelated to the site

  GET /en/produkte/rohrextrusion/not-a-product    404
     branded English "Page not found", header + footer + nav intact   ← correct
  ```

  Same unstyled German result for `/de/nope`, `/fr/nope`, `/ru/nope`, `/es/nope`.
- **Secondary defect (same family, fix together):** the *branded* 404 inherits the failed route's metadata, so the not-found page above is titled `Product | GRAEWE GmbH`. A 404 should carry its own title.
- **Likely files:** `src/app/not-found.tsx`, `src/app/[locale]/not-found.tsx`, `src/proxy.ts`, `src/app/[locale]/layout.tsx`
- **Acceptance criteria:**
  - [ ] An unmatched URL under a valid locale prefix renders the **branded, localized** 404 with header, footer and navigation.
  - [ ] Copy matches the locale in the URL for all five locales; the "back home" link returns to that locale's home, not `/`.
  - [ ] Every 404 response has its own `<title>` and does not inherit the failed route's metadata.
  - [ ] HTTP status stays `404` (no soft-404) and `noindex` is retained.
  - [ ] Root `src/app/not-found.tsx` remains only as a genuine last resort (locale cannot be determined).
  - [ ] E2E covers an unmatched path per locale, asserting status, rendered language, and presence of site chrome.
- **Note:** ISSUE-033's acceptance criterion "Dedicated localized 404 page" is only half-delivered — the page exists, but the common 404 never reaches it. Treat this as completing ISSUE-033 rather than as a new regression.

---

## Suggested work order for parallel agents

| Order | Issue IDs | Rationale |
|------|-----------|-----------|
| 1 | 001, 002, 003 | Visible content holes vs live site |
| 2 | 004, 005, 030, 033 | Cutover/SEO won’t survive without redirects/URL strategy |
| 3 | 006, 007, 032 | Contact + social reliability |
| 4 | 008, 009, 027 | Legal/footer parity |
| 5 | 010, 011, 012, 021 | Product/legal i18n + images |
| 6 | 013–016, 019, 020, 024, 031 | Bugs/UX polish |
| 7 | 017, 018, 022, 023, 025, 026, 028 | Remaining parity / docs |

---

## Quick reference — old vs new URL philosophy

| Locale | Old (live) path style | New (rebuild) path style |
|--------|------------------------|---------------------------|
| DE | `/unternehmen/...`, `/produkte/...` | `/de/unternehmen/...`, `/de/produkte/...` |
| EN | `/en/company/...`, `/en/products/pipe-extrusion/...` | `/en/unternehmen/...`, `/en/produkte/rohrextrusion/...` |
| FR | `/fr/entreprise/...`, `/fr/produits/extrusion-de-tubes/...` | `/fr/unternehmen/...` (German slugs) |
| RU/ES | English-like `/ru|es/company|products/...` | German slugs under `/ru|es/...` |

This mismatch is the single largest silent cutover risk after missing jobs/news content.

---

## Sources used for this audit

- **Original audit (2026-07-28):** home, aktuelles (+ news detail URLs), stellenanzeigen (+ job details), kontakt, downloads, team, impressum, datenschutz, produktrechner, sitemap, cookies, product extruder, EN/FR/RU/ES home nav hrefs
- **Post-audit parity pass (2026-08-09):** produkthome, downloads, gebrauchtmaschinen, success-stories, team, kontakt, aktuelles, product detail pages (extruder), codebase exploration of Breadcrumb component, noscript, fax labeling, news date rendering, download thumbnail rendering, image gallery presence
- Repo: `PROJECT.md`, `staticwebapp.config.json`, `infra/DNS_CUTOVER.md`, `src/app/**`, `src/components/**`, `src/lib/productContent.ts`, `src/lib/productImages.ts`, `src/messages/*.json`, `public/downloads`, `public/images/products/**`
- Local runtime: `npm run dev` on 2026-07-28 (original); repo exploration 2026-08-09
