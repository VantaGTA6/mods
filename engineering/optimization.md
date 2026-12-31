# Vanta Mods engineering handoff · 31 December 2026

Local branch `optimization/performance-seo-overhaul` started from `4c1ffcc`. Implementation `64ac7ec` and tuning `945a28e`. No production changes. No catalog records, original URLs, licenses or preview attributions edited. Keep this folder outside the Pages artifact. The next integration decision belongs to the maintainer.

## Lab baseline and final candidate

All pairs show medians and [min–max] over five runs per variant where a range is available. These are synthetic lab data. They are not field p75, real-user INP or a guarantee of a search result or Discord preview. Timing data includes machine noise. Tests ran on local Linux with Node 24.24 and headless Chromium 158. The final release candidate was separately tested on Windows with Node 22.18 and Chrome 159. No other browser engine was verified.

### Lighthouse 13.9.1 mobile simulation

Use separate clean working trees. Serve baseline docs and candidate _site in turn with Python http.server bound to loopback port 9087. Run Lighthouse five times per tree with default simulated throttling and performance, accessibility, best-practices and SEO categories. Only local responses were available in this environment. External GitHub images returned network errors in both sets. This exercises the fallback state, including the skyline LCP, not the full live artwork. Do not compare these numbers to the fixture bench below. The slower first paint and Speed Index are real tradeoffs in this sample. The skyline was preloaded after the LCP discovery audit flagged the CSS background. Intermediate median LCP before preloading and final object-shape tuning was 2934 ms.

| Indicator | 4c1ffcc | 945a28e |
|---|---:|---:|
| performance | 77 | 100 [93–100] |
| accessibility | 100 | 100 |
| best-practices | 96 | 96 |
| seo | 100 | 100 |
| first-contentful-paint (ms) | 903.38 [903.06–906.69] | 1,255.93 [902.78–1,266.8] |
| largest-contentful-paint (ms) | 3,784.82 [3,779.09–3,795.83] | 1,384.06 [1,202.78–3,130.8] |
| cumulative-layout-shift | 0.2338 | 0.003 [0–0.003] |
| speed-index (ms) | 906.67 [903.28–915.55] | 1,255.93 [903.31–1,266.8] |
| total-blocking-time (ms) | 19 [15.5–48.5] | 7 [1.5–29] |

### Loopback HTTP and Chrome Performance API

Run `node tools/bench.cjs PATH LABEL` against a copy of the original docs and the new _site. Set CHROME_PATH. Use the two pinned Vanta PNGs as local fixtures under ignored reports/ (explorer-archive-browser.png and world-editor.png) for the same scenario. Other origin images are deliberately unavailable. Each cold navigation uses a fresh browser context and the warm sample revisits the same URL. Local responses use gzip and max-age 600. Network sizes sum Resource Timing values, including headers where reported. External responses without timing permission do not contribute their actual image bytes. Warm transfer of zero is a local cache observation. Heap is sampled without forcing collection here. Search measures the synchronous input handler for “vehicle”, including ranking and DOM update. Filter measures opening the sheet, detail measures dispatch through the first result. Neither is INP. Long task count and paint timing cover the initial observation window, not a full session.

#### 1440 px · cold

| Indicator | 4c1ffcc | 945a28e |
|---|---:|---:|
| lcp (ms) | 164 [116–184] | 116 [68–124] |
| cls | 0.1643 | 0.0011 [0–0.0011] |
| fcp (ms) | 56 [52–84] | 116 [68–124] |
| ttfb (ms) | 3.9 [2.4–7.8] | 2.6 [2.4–7.7] |
| dcl (ms) | 86 [66.5–99.6] | 71.8 [49.7–127] |
| script (ms) | 31.52 [29–46.4] | 32.39 [22.42–41.58] |
| long | 1 [0–1] | 0 [0–1] |
| requests | 16 | 16 |
| transfer (bytes) | 182,658 | 148,785 |
| decoded (bytes) | 924,615 | 632,326 |
| js (bytes) | 850,066 | 572,761 |
| css (bytes) | 36,374 | 36,391 |
| dom | 1,368 | 710 |
| heap (bytes) | 2,837,384 [2,805,864–2,863,916] | 2,843,528 [2,819,500–2,863,588] |
| search (ms) | 4.6 [4.2–6.7] | 8.7 [7.9–9.9] |
| filter (ms) | 11.1 [10.6–20.7] | 10.1 [9.7–18.2] |
| detail (ms) | 10.3 [9.1–15.7] | 10 [7.8–15.5] |

#### 1440 px · warm

| Indicator | 4c1ffcc | 945a28e |
|---|---:|---:|
| lcp (ms) | 104 [84–116] | 100 [96–180] |
| cls | 0.0111 [0.0111–0.0111] | 0 |
| fcp (ms) | 104 [84–116] | 100 [96–180] |
| ttfb (ms) | 1.7 [1.4–3.9] | 1.9 [1.9–2.5] |
| dcl (ms) | 49.2 [39.1–61.2] | 48.6 [41.8–67.1] |
| script (ms) | 13.35 [12.54–16.09] | 10.52 [8.67–14.17] |
| long | 0 | 0 |
| requests | 16 | 16 |
| transfer (bytes) | 0 | 0 |
| decoded (bytes) | 924,615 | 632,326 |
| js (bytes) | 850,066 | 572,761 |
| css (bytes) | 36,374 | 36,391 |
| dom | 1,368 | 710 |
| heap (bytes) | 4,714,816 [4,691,400–4,738,540] | 3,858,856 [3,837,512–3,935,300] |
| search (ms) | 4.3 [4–6.2] | 7.5 [6.1–8.5] |
| filter (ms) | 11.6 [8.8–16] | 10 [7.2–11] |
| detail (ms) | 8.8 [7–15] | 8.3 [5.5–9.2] |

#### 390 px · cold

| Indicator | 4c1ffcc | 945a28e |
|---|---:|---:|
| lcp (ms) | 108 [100–172] | 64 [56–116] |
| cls | 0.1504 [0–0.1504] | 0.0029 [0–0.0029] |
| fcp (ms) | 44 [40–124] | 64 [56–116] |
| ttfb (ms) | 2.6 [2.1–4.6] | 3.1 [2.6–3.2] |
| dcl (ms) | 66.1 [62.9–77.8] | 67.5 [52.9–74] |
| script (ms) | 29.78 [28.2–33.63] | 25.19 [21.11–29.32] |
| long | 0 [0–1] | 0 |
| requests | 12 | 12 |
| transfer (bytes) | 182,658 | 148,785 |
| decoded (bytes) | 924,615 | 632,326 |
| js (bytes) | 850,066 | 572,761 |
| css (bytes) | 36,374 | 36,391 |
| dom | 1,360 | 702 |
| heap (bytes) | 2,845,812 [2,820,840–2,884,004] | 2,858,280 [2,843,596–2,880,068] |
| search (ms) | 4.3 [3.9–4.9] | 7.7 [7.3–10.2] |
| filter (ms) | 10.4 [9.8–11] | 9.9 [9.6–10.8] |
| detail (ms) | 9.6 [9–15.3] | 8.6 [8–9.5] |

#### 390 px · warm

| Indicator | 4c1ffcc | 945a28e |
|---|---:|---:|
| lcp (ms) | 64 [64–72] | 72 [56–96] |
| cls | 0 | 0 |
| fcp (ms) | 64 [64–72] | 72 [56–96] |
| ttfb (ms) | 1.8 [1.5–2.3] | 1.9 [1.8–3.9] |
| dcl (ms) | 31.9 [29.6–33.9] | 31.9 [28.2–43.8] |
| script (ms) | 11.29 [11.17–11.72] | 8.01 [7.94–11.75] |
| long | 0 | 0 |
| requests | 12 | 12 |
| transfer (bytes) | 0 | 0 |
| decoded (bytes) | 924,615 | 632,326 |
| js (bytes) | 850,066 | 572,761 |
| css (bytes) | 36,374 | 36,391 |
| dom | 1,360 | 702 |
| heap (bytes) | 4,703,376 [4,686,148–4,714,088] | 3,884,280 [3,866,508–3,927,408] |
| search (ms) | 4.3 [3.8–4.6] | 6.8 [6.4–17.7] |
| filter (ms) | 9.3 [8.3–14.9] | 7 [6.6–9.2] |
| detail (ms) | 7.7 [6.2–12.4] | 5.3 [4.8–8.2] |

## Scale and scenarios

One run of the production-shaped fixture harness per size on Windows Chrome, 1366 × 768. Documents and all fixture arrays are isolated in the browser. Real IDs are retained for 900 rows, with extra rows repeated under synthetic IDs only in tests. Each series uses 25 synchronous input samples (exact, partial, typo, miss and reset repeated five times), five filter openings and two navigation rounds of 24 batch actions, page returns, view toggles and three open/back cycles each. KiB after explicit GC. Timers and garbage collection can influence task counts. This is a bounded stress test, not an hours-long leak test.

| Rows | Data bytes | DOMContentLoaded ms | Query median / p95 ms | Filter median ms | Heap KiB initial / round 1 / 2 | Long tasks / max ms |
|---:|---:|---:|---:|---:|---:|---:|
|900|464691|67|2.4 / 6.7|6.1|1806 / 2339 / 2342|1 / 64|
|1000|518279|49|2.4 / 5|5.2|1847 / 2395 / 2415|1 / 65|
|2000|1037063|99|3.6 / 7.3|6.4|2272 / 3108 / 3112|0 / 0|
|5000|2597402|142|3.1 / 8.2|7.2|3595 / 5267 / 5270|1 / 51|
|10000|5192499|221|4 / 13.2|9.2|5760 / 8858 / 8866|1 / 73|

The previous implementation retained every visited card. The new UI uses 18-card batches with a tested 144-card ceiling, then explicit previous/next buttons. This preserves variable heights and normal keyboard navigation. The original growing-card test now traverses all results and checks the unique IDs across pages. Static discovery uses HTML links independent of UI paging. At 5k–10k the initial data and setup costs are the main risk. At 10k the old facet algorithm exceeded 50 ms in isolation. See [search](search.md) for 30-run distributions. First ranked queries take longer than literal substring tests. Revisit sharding or workers if mobile traces exceed budgets. No service worker was added, to avoid stale data and a new update lifecycle.

## Validation matrix

- VERIFIED locally. 25 Node tests, all five end-to-end widths, 13 reflow widths (320, 360, 375, 390, 412, 768, 1024, 1280, 1366, 1440, 1920, 2560, 3440), desktop and mobile axe scans of home, list, detail, Portuguese and multiplayer. No matching automated violations. A retry initially failed with focus on Refresh. Initial feed rendering now bypasses deferred automatic updates. Card accessible names now derive from visible link text. This is not WCAG certification. Real assistive technology and non-Chromium engines remain untested.
- VERIFIED locally. Windows Chrome loopback at /mods/ returned 900 catalog records. Both pinned Editor’s Pick images decoded at 1917×1042 and 1919×1037. No feed requests before Multiplayer. One live request on entry and three visible logo loads in the snapshot. No-script requests for Vanta Explorer, category directory, multiplayer and 404.html returned their expected headings. Only the hosted deployment can verify automatic 404 routing.
- VERIFIED. 900 project pages, 24 category/directory routes, 116 author pages, one multiplayer guide and home. 1042 canonical sitemap entries. Separate noindex 404. 1686 packaged files, 16,169,857 bytes before the optional server snapshot. [Static generation details](static.md). English-only static content, no synthetic localized duplicates, no root robots policy. Legacy hashes and queries still open in the interactive app.
- VERIFIED. Initial scripts now use minification, a shape-stable row decoder with full-record equality validation, hash-versioned references and deferred server code. data.js changed from 712677 to 464691 bytes (96460 to 86649 via local gzip). At 900 records, packaged script limit 655000 bytes, stylesheet limit 41000, combined local gzip limit 160000. Scale-aware ceilings in tools/package.cjs. The public baseline data.js response advertised max-age=600. Compression and cache headers on Pages are host-controlled.
- VERIFIED locally. Fresh lockfile and npm ci --ignore-scripts. Pinned test tools include Puppeteer Core 26.3.0, axe-core 4.14.1, Terser 5.51.4 and clean-css 5.3.3. Initial npm audit reported five high-severity development dependency entries. New lockfile returned zero at review time. No runtime npm modules, new privileges or paid services. CSP on the app permits inline styles for dynamic colors, not arbitrary inline scripts. Publication uses an explicit asset list, generated routes and an isolated build directory on a clean CI runner. No reports/ or engineering/ in the artifact.
- PARTIAL. 276 upstream previews independently decoded, 624 illustrations retained, three local brand WebP variants. [Media audit](media.md). Unresolved third-party rights prevent blanket mirroring. GitHub URLs were kept intact. The first-party PNG pair alone still weighs 4,548,837 bytes when both are fetched. No measured reduction is claimed for remote preview bytes.
- EXISTING. Offline catalog data, IDs, user pins, reviewed credits, filters, direct hashes, language, server snapshot and the dynamic picker remain. New automatic polling pauses for hidden views or active reading and backs off with jitter after failures.
- DEFERRED. Real-user metrics, operational Pages checks, Discord unfurls, Google indexing, DNS-level directives, hours-long soak, live repository-wide license review, independent in-game verification. None are inferred from unit tests.

## Review queue · 30–31 December

Primary URLs for 900 records checked by HEAD across both environments (220 Linux and 680 Windows). 896 direct 200 responses. One 301, revolut-gta6, resolves by GET and GitHub API to maintress/Vaultline-GTA6, not archived at check time. Three 404 responses repeated by public web GET and GitHub REST API: interactme, scooter-bros-garage, the-horde. Absence versus private access is unresolved. No records removed or silently renamed. These probes do not cover every author, release or evidence URL. Daily monitoring is advisory, separate from build validation. Two title matches gta6wheel / gta6-wheel have distinct authors and implementations. Review release metadata for leonida-motels. No confirmed duplicates.

## Maintenance and rollback

Five incremental local runs including Node startup. Old data-only build 186 ms median [176–233]. New build with offline media checks and generated routes 625 ms [586–961]. Packaging with validation, compression and routes 1153 ms [1028–1376]. The stages now do different work. Deploy duration is unknown.

Use Node >=22.12, npm ci --ignore-scripts, npm run build, npm run pages, npm test, then npm run ui, npm run quality and npm run scale with SITE_ROOT=_site and CHROME_PATH configured. See README for updates and the media audit for approved assets. Use a fresh output tree if retired routes are flagged. Never upload reports. For review compare git diff 4c1ffcc..HEAD. To abandon the local version return to the untouched main worktree. After a future integration revert the integration commit or the feature commits newest first and rerun the validated pipeline. Never rewrite shared history. Before publishing, obtain specific approval, then confirm the workflow, a permanent route, fallback delivery, redirected URLs, live logos and the sitemap from a clean client.
