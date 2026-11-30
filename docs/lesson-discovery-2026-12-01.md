# Lesson discovery and reading performance

## Why this batch

The November exports showed 26 Google Search impressions and no clicks (7-26 November).
Umami recorded 18 visits with a lesson view out of 33 measured visits (8-26 November).
Seventeen visits started on a lesson and none visited two distinct lessons. These
numbers are a baseline, not proof of completed reads, subscriptions, or a ranking issue.
The reports use different populations and windows; do not pool their totals.

- Show the first published gallery diagram and each lesson's main diagram without
  an ASCII cover. Keep the existing reveal for secondary images, the no-motion
  behavior, the failed-image fallback, and the original artwork.
- Keep the main card action on LinkedIn. Make the sibling `Read lesson` link easier
  to find. Episodes 02 and 03 now answer their main question in the first paragraph
  and link to two already published topics. HTML and Markdown use the same episode
  relation IDs. Only these lessons, the gallery, and the updated privacy page get new
  editorial dates; month-only publication dates, titles and sources are unchanged.

## Pilot distribution

Use these exact canonical URLs only after release and approval to distribute them.
Do not add campaign tags to internal links, metadata, the sitemap, or the original
LinkedIn links. Alias paths are not campaign destinations.

```text
LinkedIn post body:
https://datasketch.caesarmar.io/sketches/full-refresh-vs-incremental-load/?utm_source=linkedin&utm_medium=social&utm_campaign=lesson-discovery&utm_content=post-body

Newsletter body:
https://datasketch.caesarmar.io/sketches/join-duplication-debugging/?utm_source=newsletter&utm_medium=email&utm_campaign=lesson-discovery&utm_content=newsletter-body
```

Only these combinations survive on the initial Umami pageview. Incomplete,
duplicated or extra UTM keys cause the entire tag set to be dropped. Other URL
queries and hashes are removed. External referrers retain only their origin;
internal referrers retain only a known page path. `lesson_link_click` carries a
published `slug` and `placement` of `gallery` or `related`. Clicks are best-effort,
do not delay navigation, and do not prove the destination loaded. No signup
fields, custom visitor IDs, or newsletter embed events are sent to Umami.
Cloudflare remains the source for field performance, not campaign attribution.

## Verification

Baseline: `7c89341`. Compare production builds served locally in fresh Chromium
contexts at 390 x 844, CPU throttle 4x, 140 ms latency and 200 KiB/s download.
Five cold navigations per build and route. Measure when the loaded native image
is in view and visible without a cover. External scripts are blocked for timing.

| Page | Baseline median | Updated median | Improvement |
| --- | ---: | ---: | ---: |
| Gallery | 3,223 ms | 2,357 ms | 866 ms |
| Full Refresh vs Incremental Load | 2,554 ms | 1,674 ms | 880 ms |
| Join Duplication Debugging Workflow | 2,552 ms | 1,676 ms | 876 ms |

No layout shift was observed in these runs. Chromium's LCP candidate changed
from the scaffold to the image, so the LCP values are not a direct before/after
comparison. Gallery raw HTML shrank by 14,333 bytes, but locally gzipped HTML
grew by 526 bytes. The gain is faster access to the diagram, not lower transfer
size on every route. This lab test does not establish production CWV.

Typecheck, lint, build, 76 tests, SEO, and dev/preview HTTP checks passed.
Chromium checks at 320, 375, 768, 1024 and 1440 px covered keyboard sorting,
focus, reduced motion, hydration, and responsive layout. Separate checks
covered failed images and no-JS content. A local production-build fixture used
the real vendor scripts and intercepted every collector write: five pageviews
and two lesson events for the tested navigation, both approved campaign tags,
no simulated email or URL secrets in the Umami payload, and a working
Cloudflare beacon. No analytics dashboard or live deploy was used for QA.

## After an approved release

1. Verify the deploy preview remains noindex with no analytics and an empty
   sitemap. Verify public route statuses, content and SEO again on production.
   Record the date of the production release and the date each pilot link is shared.
2. Compare 28 complete days before and after. Keep matching property, bot filters
   and source timezone settings. The November files are partial baseline evidence,
   not a complete 28-day comparator. If fewer than 100 visits are measured,
   extend the post-release window to 56 days and use a comparable prior window
   if available; otherwise report direction and counts, not a reliable lift.
3. In Umami, count distinct visit IDs with any canonical lesson pageview and
   divide by all measured visits in the same window. Also report visits landing
   on a lesson and visits with at least two distinct lesson paths. Ignore query
   tags when counting distinct paths; use them separately in the UTM report.
4. In Search Console, compare Web clicks and impressions for the two exact
   canonical page filters. Only examine query intent with that page filter set;
   do not infer query-to-page joins from separate tables. In Cloudflare, watch
   sample counts and P75 LCP by URL against 2.5 seconds. Do not treat a handful of
   samples as site-wide performance or track newsletter signups through clicks.
