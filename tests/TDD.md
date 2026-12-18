# TDD evidence

## Initial RED — 2026-09-26

Behavior tests were authored and started before index.html, styles or application JavaScript existed. The initial run reported seven failures: missing profile, missing projects, unavailable motion control, unavailable mobile menu, missing no-JS cases, accessibility defects on the 404 response, and missing public manifest. The local full output is in ignored `tests/red.log`.

The tests specify visitor behavior: real contact links, filters and project dates, motion controls, keyboard and responsive navigation, no-JS access, WCAG AA checks and the distribution boundary.

The repository was initialized after the user requested local Git. The test commit on `feature/pixel-space-portfolio` precedes the implementation commit. No implementation was committed to main before the feature suite passed.

## English and JavaScript localization RED

The user changed the primary language to English and requested Spanish from the start, then clarified that localization should use JavaScript without duplicated HTML. Tests were updated before that implementation. `red-english.log`, `red-i18n.log` and `red-js-i18n.log` retain the failing local runs. The current contract tests English at `/`, Spanish messages at `/es/`, matching catalog keys, English programming examples, and an English no-JS fallback on both routes.

## Review and route RED

The expanded suite observed two material failures before their fixes: missing production rewrite rules and featured project metadata preceding its heading. `tests/red-review.log` reports 12 passing and 2 failing tests. A separate catalog-failure regression verifies that English remains readable and recovery is explained.

The test launcher uses the configured executable, bundled Playwright Chromium when installed, or an available system Chrome. Browsers always use isolated headless test contexts; no authenticated user session is used.

## Final GREEN

All 14 behavior tests pass. Automated WCAG A/AA checks report no violations for the tested desktop surface. Functional checks cover English and Spanish, catalog failure, English no-JS fallback, keyboard access, manual pause, reduced motion, native details, filtering and overflow at 320, 390, 768, 1280, 1440 and 1920px.

The build produces 15 allowlisted files with exactly one HTML document and both message catalogs. Direct local-server checks return 200 for `/` and `/es/`, and 404 for an ignored authenticated research capture.

The independent impeccable reviewer initially requested hierarchy and provenance fixes. Both were corrected, regression checks passed, and the verdict pass scored both resolved with disposition `ship` at that fix-list scope. The mechanical detector ran once and returned no regex findings; parser coverage was degraded, so it is not treated as a complete audit.

Final commits and merge are performed only after GREEN. No pull requests, remote pushes or publication are part of this work.

## Terminal-in-space redesign RED

The user rejected the light reading fields and green accents, and pinned a terminal-like interface inside continuous space across the whole website. Tests were changed before the redesign. The local `red-terminal.log` records failures for the old marketing heading, light surfaces, missing fixed starfield, missing command input and missing localized command recovery. Existing project, language, accessibility and no-JS contracts remain in place.

## Profile corrections RED

Additional tests first failed for the missing X links and the outdated toolbox. The implementation adds X in the introduction and footer, and updates the tool list exactly to the user's declarations. The dedicated failing output is retained locally in `red-profile-corrections.log`.

## Terminal redesign GREEN

All 19 tests pass for the corrected terminal-in-space surface. Coverage includes continuous dark section surfaces, the fixed cosmic backdrop below the hero, real and localized command navigation, unknown-command recovery, safe input handling, X links and the current declared toolbox, plus all prior language, accessibility, keyboard, responsive and fallback contracts.

The independent finish reviewer returned `ship` for the complete corrected surface, with no material fixes. The visible background below the hero is confirmed by additional journey/contact viewport captures. The detector ran once with degraded parser coverage; its findings were solely mismatches against the intentionally superseded design record, which is replaced at finish.

## Supplied artwork and animated hero RED

The user supplied a specific 416×256 pixel-art black hole, requested two thirds of the desktop hero width, removal of orbital labels and removal of the pause control. Tests first observed three failures: the old pause control remained, the art occupied about 37% of the hero, and the supplied image fallback was missing. New checks compare animated frames and require a stable reduced-motion frame.

## Fully procedural artwork RED

The user clarified that the attachment is reference only and the artwork must be recreated entirely in code. Tests now reject any reference bitmap request or image element, require a procedural renderer and a code-drawn no-JS fallback, and retain the two-thirds composition and reduced-motion checks.

## Complete responsive framing RED → GREEN

The user identified cropped outer matter, particularly on mobile, and requested additional separation from the terminal. A new test checks that the canvas stays inside viewports from 320 to 1920px and that all four edges retain a transparent five-pixel margin. The implementation fits the complete tilted disk bounds, softly terminates its outer wisps inside those bounds, and increases desktop/mobile spacing.

## Explicit applied research RED

The user asked to foreground the 2018 wellbeing work as research and the foundation of scientific/statistical practice, including helping establish Chile's second Happiness Management Department and serving as Happiness Director. Tests first require a dedicated visible section, real PDF source, English/Spanish research framing and terminal navigation, independent of the education disclosure.

## SEM emphasis RED

A dedicated heading check first fails until the research explicitly foregrounds Structural Equation Modeling (SEM) in both English and Spanish.

## Final research GREEN

All 27 tests pass. The research is visible outside the education disclosure, accessible through navigation and commands, available without JavaScript, and consistently framed in English/Spanish as applied research and scientific/statistical foundations. SEM has a dedicated heading; the clinical leadership contribution and the public research source are explicit. Quantitative results retain sample sizes and model interpretation.

The test harness closes contexts after every case, including failures, and runs ordinary functional checks with reduced motion; the dedicated animation test exercises live rendering and verifies actual canvas pixels. This avoids GPU context accumulation and timing failures unrelated to visitor behavior.

## SEM model results RED

The user reprioritized model results over simple annual averages. New checks require the failed global PERMA fit, all five component-level standardized associations, fit indices and the absence of the annual-mean table. The source includes positive relationships at -0.251 (p=0.013), alongside the four associations summarized in the abstract.

## GitHub Pages root RED

The user authorized pushing to diorrego/diorrego and publishing main at the repository root without query parameters. New tests require assets and catalogs to resolve under the GitHub Pages project prefix and language changes to keep the same clean URL. The static host uses one content HTML; languages change in place rather than requiring server rewrites.

## Social metadata and punctuation RED

The user requires raw English/Spanish JPG previews with English primary, complete social metadata, and no em dash in website or metadata. Tests require canonical/OG/X tags, the correct localized JPG URLs, actual JPEG signatures and a punctuation audit of the HTML, both catalogs and rendered metadata.

## Fixed mobile navigation RED

The user's screenshots showed a menu that moved the hero and a trigger next to the wordmark. The new test first failed on the trigger position. The implementation aligns the trigger to the right and opens a fixed disclosure panel, leaving header and hero dimensions unchanged. Escape, link selection, language selection and outside clicks close the panel.

## Public LLM overview RED

The new test first failed because the footer had no llms.txt link. It requires the overview at the local root and GitHub Pages project root, text/plain delivery, the official Markdown outline, a public research source and an accessible public profile companion. No query parameters or private documents are used.

## Canonical sitemap RED

A new public-endpoint test first received 404 for sitemap.xml. The static XML now uses the Sitemap 0.9 namespace and lists the single canonical portfolio URL. Spanish shares the same document and URL, so no duplicate locale route or query URL is listed.

## Final harness corrections

Full-suite verification exposed an asynchronous locale-switch assertion, a case-sensitive title assertion and a delayed favicon request from a preceding navigation. The checks now await the language update, compare the intended title without case sensitivity and start the project-hosting test at the project mount. Public behavior requirements remain unchanged.

## Publication GREEN

All 34 tests pass in the final suite (`tests/green-final.log`, ignored). The build emits 21 allowlisted files with one HTML document, matching language catalogs, both raw social JPGs and the public llms.txt/profile.md/sitemap.xml endpoints. JPEGs are verified as 1200x630 and their provenance scan reports two rasters with zero missing records. The public HTML, catalogs, scripts and text metadata contain no em dash.

The user has explicitly authorized pushing to diorrego/diorrego, configuring GitHub Pages from main at `/`, and completing the repository description, homepage, topics and README. This authorization supersedes the earlier local-only publication boundary.

## Final finish review

The independent Impeccable reviewer returned `ship` after the final desktop/mobile/Spanish captures were refreshed. Its full review confirms persistence, the pinned terminal-in-space world, fixed mobile navigation, explicit qualified SEM results, raw social previews and public metadata endpoints. No material fixes remain at that review scope. Capture artifacts are retained only in ignored review storage.

## Account-root publication correction RED to GREEN

The user corrected the required production URL to https://diorrego.github.io/. Tests were updated first and failed on the canonical/social metadata, llms.txt profile link and sitemap location. The implementation corrects all public absolute URLs, structured data, Markdown companions, README links and social-preview artwork. The account-site repository diorrego/diorrego.github.io publishes main from `/`; the profile repository mirrors the source and README.

All 34 behavior tests pass in tests/green-account-root.log (ignored), and the standalone build contains 21 allowlisted files. Both 1200x630 JPGs were regenerated with the account-root footer URL and embedded provenance. No UI layout or research claims changed.

## Profile repository separation RED

The user requested that diorrego/diorrego contain only a profile introduction README. Before removing project files in the separate profile clone, an artifact check required git ls-files to equal README.md alone and failed on the existing website tree. The website source remains in diorrego/diorrego.github.io; this workspace's origin now targets that repository. The profile has its own clone and feature branch, without rewriting history.

## Profile repository separation GREEN

The profile artifact check now confirms a single tracked README.md, a personal introduction, direct contact and a working banner hosted by the website. It rejects project setup instructions, obsolete URL paths and em dashes. The profile commit tree contains only README.md. The website's 34 behavior tests and 21-file build pass after updating repository instructions; its source publishes only to the account-site origin. GitHub descriptions and profile topics now reflect the separate purposes, without SEM research in the website's About description.

## OnPuck project RED to GREEN

The user asked to include OnPuck in the portfolio. Facts come only from the public site https://www.onpuck.com/: Diego is "Co-founder, engineer" with Paula Riquelme, woku is the lab, the evidence workflow was applied there with human-led interviews, and the simulator is a separate research prototype whose blind prediction of a live A/B test passed and held in 4 of 5 reruns while another missed.

Tests were written first. They require OnPuck as a featured product directly after woku, its public role and canonical link, product filtering, an honest story that keeps the miss and claims no customers, Spanish localization, no-JS access, the 2026 journey and About mentions, the meta description, and OnPuck entries in llms.txt and profile.md. Existing counts moved from 9 to 10 projects and from 3 to 4 featured rows. The local `red-onpuck.log` (ignored) reports 28 passing and 9 failing tests.

After implementation, all 37 tests pass (`green-onpuck.log`, ignored) and the build emits 21 allowlisted files. Desktop 1440px, Spanish 390px and English 320px captures show the new row matching the incumbent featured pattern with no horizontal overflow. No new styles, assets or social previews were needed.

## Telar project RED to GREEN

The user asked to place Telar in Projects, directly below OnPuck. Facts come only from the public repository https://github.com/diorrego/telar: a method and open framework with which an agent-assisted software workshop models its own rules, Apache 2.0, created in November 2026 with Diego as its only contributor, in its design phase with no framework code yet.

Tests were written first. They require Telar as the featured row directly after OnPuck, the tool filter, its role and repository link, an honest story that states the design phase and missing code, Spanish localization, no-JS access, and entries in llms.txt and profile.md. Existing counts moved from 10 to 11 projects, 3 to 4 tools and 4 to 5 featured rows. The first run reported 30 passing and 9 failing tests.

After implementation, all 39 tests pass and the build emits 21 allowlisted files. Desktop 1440px, Spanish 390px and English 320px captures show the new row matching the incumbent featured pattern with no horizontal overflow. No new styles, assets or social previews were needed.

## Pixel black hole on first paint RED to GREEN

The user reported that, on load, the hero first showed smooth concentric rings before the pixel-art disk. The rings are the no-JS SVG fallback, painted until `main.js` had fetched the locale catalog and only then started the renderer.

A test was written first. It holds `js/black-hole.js` and `locales/en.json`, requires that the rings are not painted while scripts load, and that the pixel disk is ready while the copy catalog is still pending. The SVG must keep its accessible name. The first run reported 39 passing and 1 failing test ("smooth rings painted while scripts load").

The fix hides the rings with opacity under `@media (scripting: enabled)` until a renderer is chosen, starts the renderer before awaiting the locale, and marks the SVG renderer when neither WebGL nor 2D canvas is available. No-JS visitors still see the rings. Reverting only the `main.js` reorder makes the new test time out. All 40 tests pass and the build emits 21 allowlisted files. Desktop 1440px and mobile 390px captures with a delayed catalog show the pixel disk and no rings.

## Stable hero card while scripts load RED to GREEN

The user reported that the hero card grows and jumps right after loading. The terminal row was removed with `hidden` until `terminal.js` ran, the vertically centered card then grew and moved up, and the CTA swapped from the stale HTML text "Explore my projects" to the catalog's "Open projects". On mobile the full navigation also collapsed behind the menu button only once `.js` was set.

A test was written first. It holds `js/black-hole.js`, which blocks the module graph, and at 1440px and 390px requires the card's top, height and CTA text to be identical before and after scripts run, with the terminal input not usable until its script is ready. The first run failed at 1440px (height 355 to 498, top 232 to 160, CTA text changed). After reserving the terminal row it still failed at 390px (top 185 to 107) because of the header collapse.

The fix reserves the terminal row with `visibility: hidden` and collapses the mobile menu from first paint, both under `@media (scripting: enabled)`, and aligns the HTML CTA with the English catalog, the only HTML text that differed. Without JavaScript the navigation stays visible and the terminal stays removed. All 41 tests pass and the build emits 21 allowlisted files. A 390px loading versus loaded capture shows the same card geometry.

## Usable header and art when scripts never run RED to GREEN

Review found that the loading reservations above were keyed to `@media (scripting: enabled)`, which stays true when an extension blocks scripts by policy or a module fails to load. At 390px the navigation stayed `display: none`, the menu trigger stayed invisible, the hero art stayed transparent and the terminal row stayed an empty gap.

A test was written first. At 390px it requires visible navigation links, the painted SVG art and a removed terminal row with JavaScript disabled, with a `script-src 'none'` policy, and after `js/black-hole.js` fails to load. The first run reported 41 passing and 1 failing test ("navigation hidden: scripts blocked by policy").

The fix moves the reservations behind a `js-loading` class that a one-line inline script sets, so they apply only when scripts really run, and releases it after 4 seconds if `main.js` never finishes. Removing only the timer makes the module-failure case fail. The two loading tests now assert their own page errors, and `main.js` requests the copy catalog before painting the art. All 42 tests pass and the build emits 21 allowlisted files.

## Light jet into the black hole RED to GREEN

The user asked for a cone of light that falls into the black hole as its own animation, separate from the disk renderer. It must pass behind the text, sit in the background over the disk, meet the disk exactly at the hole and run off the viewport, following their low-fidelity mockup.

A test was written first. At 1440px and 390px with reduced motion, it compares the painted page with and without the jet layer. It requires jet light on a viewport edge, light over the disk next to the hole, no change inside the shadow, and at most a quarter of the peak change inside the hero card. It also requires the jet to stay still with reduced motion and to flow when motion is allowed. The first run failed ("jet layer", 0 !== 1).

The fix adds a decorative `.light-jet` with two CSS cones in the scene. They have the same origin as the disk, are angled 51 degrees as in the mockup, and are four art widths long so they always outrun the viewport. A mask ends them at the shadow edge and fades them as they leave. The scene no longer isolates its stacking, so the jet paints above the canvas but below every text block in `main`. `main` clips the overflow so it adds no scrolling. Two inward pulse trains animate `translate` only and pause unless the scene is `running`. All 43 tests pass and the build emits 21 allowlisted files. Desktop 1440px and mobile 390px captures, at the top of the page and scrolled, show the jet behind the card, over the disk, into the shadow and off-screen.

## Realistic light jet across the navbar RED to GREEN

The user reviewed the CSS jet in the browser. It was cut at the navbar, and its stepped bands looked like a railway track instead of matching the black hole's realism. The jet must cross the navbar's background under its letters.

The test was updated first. On desktop it requires jet light inside the header box at the top of the page. Motion is now measured on the jet's canvas pixels, which must change when motion is allowed and stay identical with reduced motion. The first run failed ("jet must cross the navbar at the top of the page (0)").

The jet is now a WebGL renderer in `js/light-jet.js`. It reuses the disk's noise and WebGL setup, which `black-hole.js` now exports, at the disk's pixel density. Its shader has a textured core, filamentary sheath, a bloom at the disk, inward-flowing knots and the disk's exact horizon test. `main` clips only sideways, and the header is transparent while the page is at the top. All 43 tests pass and the build emits 22 allowlisted files, including the new module. Desktop 1440px and mobile 390px captures, at the top and scrolled, show the jet through the navbar under the links, over the disk, into the shadow and off-screen.

## Identical compositing in Safari RED to GREEN

In production, the user reported that Safari on iPhone showed a dark box behind the black hole, and Safari on desktop and iPhone showed a flat, saturated jet. Chrome and Firefox looked right. Both WebGL contexts used `premultipliedAlpha: false`, and Safari composited their output as premultiplied anyway. Transparent disk pixels with dark colour painted a box, and the jet's translucent sheath was added at full strength. On iPhone, scrolled text also showed through the header, which only needs to be transparent where the jet reaches it.

A test was written first. It requires both art contexts to be premultiplied, with no pixel whose colour exceeds its alpha, and a solid header on phones at the top of the page. The first run failed ("space-canvas context must be premultiplied", "mobile header stays solid").

Both shaders now output premultiplied colour into premultiplied contexts, and the transparent header applies above 760px only. All 44 tests pass and the build emits 22 allowlisted files. Chrome captures at 1440px and 390px look unchanged. Safari itself was not available locally.

## Infall, outflow and depth RED to GREEN

The user forwarded two viewer comments on the black hole. The swirl read as matter flying outward instead of falling in. The jets flowed into the hole, though jets are what the hole expels. Both cones sat on top of the disk, so the hole had no depth. The user asked for the lower cone to pass behind the disk while still showing through translucent spots in the halo.

Tests were written first. A new test reads the disk and each jet layer twice, 150 ms apart, and weighs the correlation at positive lags against negative lags. Static content cancels out, so only the direction of travel remains. It requires the disk texture to orbit counter-clockwise, the direction in which its arms wind inward, and each jet's plasma to move away from its bright hole end. The jet footprint test now requires one layer per cone. Inside the disk, the lower cone must add less than half the upper cone's light, with a peak above 24 through the halo's gaps. The compositing test covers three art canvases. The first run failed ("one layer per cone", 1 !== 2; disk shift -9; 2 !== 3 canvases).

The disk's noise now rotates counter-clockwise, in WebGL and in the Canvas 2D fallback. Jet knots travel outward. The jet is split into two 1560×224 cones that pivot on the hole: the lower one is painted before the disk canvas and the upper one after it. The disk's alpha now ramps over the dim purple and red heat bands, which keeps the orange body opaque and the outer halo translucent. In a first pass the halo stayed opaque and the lower cone was invisible inside the disk at 390px. Restoring the old signs makes every direction negative. All 45 tests pass and the build emits 22 allowlisted files. Chrome captures at 1440px and 390px show the lower cone glinting through the halo and emerging at the disk's edge.

## Upper cone into the middle of the hole RED to GREEN

Reviewing the running site, the user asked for the upper cone's light to enter the middle of the hole instead of stopping at the shadow's edge.

The jet footprint test was changed first. It used to require no jet light inside the shadow; it now requires a change above 24 within 0.015 art widths of the hole's centre at 1440px and 390px. The first run failed on the shadow assertion.

The jet shader no longer applies the disk's horizon test, so the upper cone tapers over the shadow to a needle point at the centre. The lower cone needs no mask because the opaque shadow, painted above it, hides it. All 45 tests pass and the build emits 22 allowlisted files. A zoomed 1440px capture shows the upper needle ending at the centre of the shadow.

## Deterministic flow-direction test

The direction test measured disk rotation in real time and failed in about 3 of 8 full-suite runs. With Playwright's controlled clock, the fine motion on the outer rings proved to be the arms' clockwise pattern, which is their inward drift, while the noise texture turns counter-clockwise. A rotation measurement cannot tell them apart. The test now installs a controlled clock, steps it 100 ms at a time and measures what visitors read as infall: texture travelling along 24 rays toward the hole. It also requires each jet's plasma to travel away from the hole. The clock is paused after loading, because Playwright otherwise lets it flow, and screenshots and pixel reads advanced it about 5.8 times faster than the steps. At true 100 ms steps the fine grain reads as outward travel: its differential rotation shears it into trailing spirals that cross a fixed ray moving outward. The disk rays are therefore band-passed to the scale of the spiral arms, which visibly drift inward. Three consecutive runs pass, and so does the full suite. The radial check does not, by itself, catch a reversed orbit, because the arms also drift inward in that case; the orbit direction is covered by the shader comment and DESIGN.md.
