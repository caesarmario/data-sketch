# Data Sketch

Visual data engineering lessons by Mario Caesar. Standalone home for the gallery previously hosted at caesarmar.io/data-sketch.

Production: https://datasketch.caesarmar.io/. Changes in the current development branch remain local until release approval.

## Newsletter

The `/newsletter` page embeds the official Data Sketch beehiiv signup form and
links to two randomly selected published lessons per page visit. The pair stays
fixed while the form loads or the page rerenders; refresh selects again. Episodes
still marked upcoming are excluded. Native HTML and Markdown retain two fixed
published examples for no-JavaScript access and indexing. Subscribe links appear in the header and
after each lesson; the portfolio links to the same page. `/privacy` explains the
subscription data flow. Form configuration and public copy live in
`newsletter.config.mjs`. See [integration and verification](docs/newsletter-integration.md)
for the release order and the email-delivery checks that remain outstanding.

## Episode 05-09 content update

Version `1.0.2`, build `v2026.10.19`: nine published episodes and two asset-free
teasers (10-11). The five new lessons cover safe publishing, reconciliation,
late-arriving data, freshness, and partitioning. Episode 01-04 content, source
links, and original image bytes are preserved.

New diagram derivatives are 1080 x 1350 JPEGs, with no crop or artwork edits.
The supplied LinkedIn shortlinks are kept exactly as provided; their redirects
include highlighted-post parameters that must not be discarded by guessing a
cleaner destination. Lesson dates retain the month precision of the diagrams.
See [content mapping and local verification](docs/episodes-05-09-update.md) for
asset sizes, test results, and remaining browser/release gates.

## Local development

Use Node.js 22 or newer and npm. Run `npm ci`, then `npm run dev` (port 8081).

Run `npm run typecheck`, `npm run lint`, `npm run seo:generate`, `npm run build`, `npm test`, and `npm run seo:check` before release. Tests require a current build. `npm run preview` serves the build on port 4181.

With dev and preview running, `npm run test:http` checks both Data Sketch servers.
Leave `PORTFOLIO_DEV_URL` and `PORTFOLIO_PREVIEW_URL` unset for this content batch;
the optional legacy migration checks are outside its scope.

## Architecture

- React + TypeScript + Vite + Tailwind, with locally served IBM Plex Sans and Space Grotesk.
- `src/data/sketches.ts` owns episode content. Published entries require an image, local lesson path and LinkedIn URL; upcoming entries cannot reference an unreleased asset or live link.
- `site.routes.mjs` is the typed public-route manifest used by rendering, metadata, sitemap and delivery rules. The site prerenders the gallery, ten published lesson pages, newsletter and privacy pages.
- One responsive DOM grid, accessible sort controls, noninteractive upcoming episodes, CSS interaction motion, and green ASCII-first images with one top-left Decode reveal at 1.8× on every refresh, including cached files. Gallery episodes 01–09, lesson diagrams and newsletter samples share this lifecycle. See [preview loading](docs/ascii-preview-loading.md).
- `src/entry-server.tsx` renders each manifest route during the build; `src/main.tsx` hydrates the matching page. No server runtime is deployed.
- `site.config.mjs` owns site identity and SEO values. `scripts/seo.mjs` adapts the portfolio's metadata, escaping, and generated routing/header patterns.
- `public/` contains only Data Sketch assets, fonts, favicon, OG artwork and generated SEO files. There is no Supabase, resume, PDF viewer, affiliate banner, or authentication dependency.

## Publishing an episode

1. Add only the released image under `public/images/data-sketch/` with a descriptive lowercase filename. Keep unreleased images outside the repo's public directory.
2. Change the corresponding data entry to `status: 'published'` and provide its final metadata, alt text, image and LinkedIn URL. Preserve the episode ID.
3. Add the published lesson copy and route metadata without inventing details that are absent from the diagram or source caption. Set the episode's `modifiedAt` to the website editorial update date, separately from its publication month. Update `contentUpdated` for gallery changes, regenerate SEO and run all checks.
4. Verify the diagram is readable, fully visible and keyboard-accessible at mobile, tablet and desktop sizes. The gallery and its Markdown default to latest first. Sort controls appear as Latest first, then Episode order; only published episodes change order, with upcoming episodes always at the end. Newsletter uses the same outer shell as the gallery and privacy page, with the privacy page's 760px content measure.

Upcoming cards are generated from the published entries to fill the final
three-column desktop row. Ten published episodes leave two `???` cards; eleven
leave one; twelve start a new row of three. Keep the existing card design and
responsive column counts. Only add an episode after its LinkedIn post is verified
live, with the full caption, complete artwork and actual post link.

The preview-row correction ships together with episode 11 after its LinkedIn
publication was verified.

The topic filter intentionally remains off. Do not introduce a CMS, lightbox or GSAP without a separate brief.

## Editorial dates and SEO

Lesson sitemap `lastmod` and Article `dateModified` read the episode's `modifiedAt`.
Gallery uses the latest published editorial date or `siteConfig.contentUpdated`.
Editing one episode must not refresh every other lesson's date. Meaningful changes
to a lesson's text, metadata, diagram or shared rendered content require updating
the affected dates; formatting and builds do not. No daily datePublished is inferred.

Gallery metadata and the visible intro read `site.config.mjs`. Image sitemap
entries contain the image location without deprecated image caption tags; alt
text and ImageObject captions remain available. The 404 page is a static,
font-complete document and does not need the React bundle or client JavaScript.

## Hosting and analytics

Use the existing Data Sketch Netlify site connected to this repository. Build: `npm run build`. Publish: `dist`. Production branch: `main` after release approval. Never reuse the portfolio Netlify site or create a duplicate site for a content update.

Deploy previews and branch deploys emit `noindex, nofollow` in HTML and response headers, omit analytics and contain an empty sitemap. Crawling remains allowed so crawlers can read noindex. Unknown routes return actual 404; HTML aliases redirect to their clean canonical paths. `humans.txt` and `llms.txt` are public text files but stay outside the sitemap.

`site.config.mjs` holds the dedicated public Umami website ID and Cloudflare
beacon token. They are site identifiers, not credentials. The owner-supplied IDs
are the source of truth; the old optional `CLOUDFLARE_WEB_ANALYTICS_TOKEN` environment
variable is no longer required or read. Production builds emit one loader, which
starts the two deferred classic scripts only on `datasketch.caesarmar.io`.
Development/preview builds omit it, and localhost or other hostnames cannot start it.
Umami keeps only approved campaign tags on the initial landing pageview and
records one best-effort event for a gallery or related lesson link. It drops
other URL queries, hashes, external referrer paths and unapproved event data.
No signup-input tracking is implemented. The privacy page names both providers
and links to their policies. See [lesson discovery](docs/lesson-discovery-2026-12-01.md)
for the pilot URLs, measurement definitions and release checks.

Build `v2026.11.08` adds the newsletter randomization and analytics integration.
See [implementation and verification](docs/newsletter-random-analytics.md).

DNS, custom domain, HTTPS, Search Console submission and actual analytics verification are manual release gates. See [migration runbook](docs/migration.md).

## Brand assets

The supplied 2145 x 186 PNG header wordmark is preserved unchanged. Current brand
sources are `design/brand/favicon-source.png` and `design/brand/og-image-source.png`.
The favicon trims transparent margins, preserves source alpha, and adds only
transparent padding while keeping the artwork's proportions. Outputs are a real 16/32/48 ICO, 16/32/96 PNGs,
and a 180 px Apple icon. The gallery OG is the approved 1200 x 630 PNG; lesson
OG cards remain their individual diagrams.

Run `node scripts/generate-brand-assets.mjs` with Sharp available in the offline
tooling environment (or through NODE_PATH) to regenerate the committed outputs.
Sharp is not added to the site runtime or build. See [brand source notes](design/brand/README.md).
`design/og-image.svg` and `public/favicon.svg` are retained as legacy assets only:
do not export the old SVG over the current PNG or advertise the old icon in HTML.

See [SEO, brand and 404 audit](docs/seo-brand-404-audit-2026-10-19.md) for this
batch's evidence, Lighthouse results, and remaining production checks.

## Verification boundary

Local browser QA on 2026-10-02 covered the 320, 375, 768, 1024 and 1440 px layouts, responsive gallery columns, pointer sorting, a direct lesson load, hydration console output, and the back-to-top focus return. A full keyboard-only pass, browser-emulated reduced motion, failed-image recovery, and the deployed production build remain release gates. Static and HTTP tests do not replace those checks.
