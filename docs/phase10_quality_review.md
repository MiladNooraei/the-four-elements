# Phase 10 · Website-wide quality review

The production build runs as a static site from `/the-four-elements/`. The landing page, hub and all six experiences were exercised on that path. The review preserves the approved illustrations, layouts and analytical results. The changes address navigation focus, search accessibility, preview reliability and avoidable rendering work.

## Issues resolved

| Finding | Correction |
| --- | --- |
| The development server returned HTTP 403 for the shared personality builder module. | Vite now allows the specific public export and the two client-side scoring files outside the frontend directory. The production scoring method is the same. |
| Character Chronicles mounted all 261 Wall tiles before the Wall was opened, alongside all 261 network portraits. The browser queued offscreen images before the network had positioned them. Typing in search also rerendered the network. | The Wall mounts on first use and stays mounted to retain scroll position. The camera reveals portraits after projection so only visible portraits start to load. The network and Wall skip unrelated renders. The camera loop caches shared projection values and skips unchanged opacity and highlight writes. |
| The landing particle loop rewrote CSS parallax properties while the pointer was idle. | The loop updates those properties only when the rendered offset changes. Particle movement and pointer response use the approved animation. |
| Returning to the hub placed focus on its title. Two reader shortcuts discarded focus when they replaced their content. | Focus returns to the originating hub gateway. Reader shortcuts focus the selected section control. |
| The Hall information dialog lacked an accessible name. An empty character search exposed a listbox with no options. The profile skipped a heading level. | The dialog has a programmatic name, the search announces its empty status separately and the heading hierarchy is continuous. |
| The atlas story used a complementary landmark inside another landmark. Several analytical control groups had names without a grouping role. | The atlas story is a named section. The reader, character reveal and historical navigation expose named groups. The wisdom counter announces complete reflection numbers. |
| A static browser requested a missing favicon. A legacy research link pointed to a retired Arts Law PDF. | The site has a lightweight inline elemental favicon. The research note links to the current Arts Law writers’ guidance. |

## Performance

The baseline was commit `371f7a3`. Both builds were served from the same repository subpath over local HTTP and measured with browser caching disabled. Timings are medians of three Chromium runs. Desktop landing measurements used 1440 × 900, 25 ms latency and 1.5 MB/s down. The mobile preset used 390 × 844, 120 ms latency, 200 kB/s down and 4× CPU throttling. The camera benchmark used 4× CPU throttling at 1440 × 900 with reduced motion. It issued repeated keyboard orbit input, with separate tests for pointer drag and touch. All time values include headless browser overhead.

| Measure | Baseline | Revised |
| --- | ---: | ---: |
| Desktop first contentful paint | 256 ms | 256 ms |
| Throttled mobile first contentful paint | 1,520 ms | 1,532 ms |
| Desktop artwork ready for the entrance animation | 652 ms | 652 ms |
| Throttled mobile artwork ready for the entrance animation | 3,278 ms | 3,286 ms |
| Parallax CSS setter calls during one idle second with motion enabled | 60 | 0 |
| Character Network DOM nodes after opening | 2,707 | 1,673 |
| Character Network JavaScript heap after garbage collection | 7.09 MB | 6.31 MB |
| Main-thread task time during the scripted network entry | 661 ms | 542 ms |
| Character Network frame interval, 95th percentile under sustained orbit | 250 ms | 150 ms |

The network saves 38% of browser DOM nodes at entry and about 11% of measured JS heap. Wall opening creates all its tiles on first use. Network readiness in the scripted harness varied from 0.50 to 0.56 seconds after the gateway click on the revised build, versus 0.64 to 0.69 seconds on the baseline. Landing timings were effectively flat. Measured cumulative layout shift stayed below 0.004. A responsive art preload made the background available a little sooner while delaying the first text paint under throttling. Portrait layer promotion also made the tested orbit less smooth. Both experiments were discarded.

The camera stress case still drops frames under 4× throttling. The Character Wall and named search provide accessible, less demanding paths to the same profiles. These tests use emulation. They cannot establish performance across physical phones, GPUs and browsers.

### Build footprint

Sizes are decimal bytes on disk. Gzip figures are Vite’s estimates and will depend on the host’s transfer encoding.

| Asset group | Size |
| --- | ---: |
| Entire build | 15.18 MB |
| 271 WebP illustrations | 13.66 MB |
| JavaScript across all 12 chunks | 607 kB |
| Initial JavaScript chunk | 231.45 kB, 73.46 kB gzip |
| Shared portrait and character chunk, loaded by the relevant experiences | 182.32 kB, 28.76 kB gzip |
| CSS across all nine stylesheets | 145 kB |
| Ten self-hosted font files | 357 kB |
| Three public JSON snapshots | 395 kB |

The landing page selects one responsive hero asset. Expensive exhibits are route-lazy and individual portrait images use native lazy loading. The largest single file is the atlas illustration at about 700 kB. The full build footprint is the collection across all exhibits, and does not represent the initial download.

One additional Chromium pass measured transfers from the already-open hub into each exhibit with the HTTP cache disabled. The numbers include assets requested during the entrance. Details and later interactions can request more files.

| Experience entrance | Baseline requests and transfer | Revised requests and transfer |
| --- | ---: | ---: |
| Explore the World | 5 · 895 kB | 5 · 895 kB |
| Journey Through the Books | 7 · 1.25 MB | 7 · 1.25 MB |
| Character Chronicles | 240 · 6.06 MB | 81 · 3.70 MB |
| Master the Elements | 14 · 1.84 MB | 14 · 1.84 MB |
| Echoes Across Generations | 4 · 866 kB | 4 · 866 kB |
| The Avatar Legacy | 10 · 1.07 MB | 10 · 1.07 MB |

Character Chronicles transferred 39% less on entry. The original WebP files are byte-identical to the baseline. Image loads now spread across exploration as the camera reveals more of the network.

## Functional, responsive and accessibility checks

- Chromium covered 98 screen states at 1440 × 900, 1280 × 720, 768 × 1024, 390 × 844 and 360 × 800. No unintended page-level horizontal scrolling or missing image requests were found. Illustrated backgrounds intentionally extend beyond clipped stage edges. Longer reading, details and gallery views scroll within their intended layout.
- The browser walkthrough tested the landing and hub, keyboard focus and return, close buttons and dialogs, moving between location markers, map search and pinch zoom, book navigation and analytical sections, the 3D network and the Wall, bending details, both Personality DNA search controls, the adaptive builder, Avatar succession, the historical journey and the wisdom gallery. WebKit 26.0 independently checked all six entries plus 113 episode selections, 261 profiles, 690 directional relationship entries, 41 ability entries, seven Avatar State portraits, 14 Avatar profiles, 46 historical events and all 32 wisdom reflections in both views.
- Scripted pointer input passed 30 rapid moves among the six hub gateways, 12 Spirit World retargets, a drag in the Character Network and a two-touch atlas pinch. A deterministic personality builder path passed two follow-up questions and displayed five selectable, evidence-backed counterparts.
- Axe-core reported zero violations in 32 scans, including the opening views, search suggestions, dialogs and representative mobile comparisons. Illustrated and translucent backgrounds require manual contrast review. Automated scans do not establish full WCAG conformance. Physical-device checks and screen-reader walkthroughs remain open.
- The production entry was refreshed on the repository subpath and loaded its fonts, artwork and JSON there. Navigation is in-app state. Refresh opens the landing page. There are no per-exhibit URLs. The application requires no backend, sign-in or runtime AI service.

## Data, reproducibility and publication

| Catalogue | Verified count |
| --- | ---: |
| Animated series, books and episodes | 2 · 7 · 113 |
| Character profiles and curated relationships | 261 · 345 |
| Bending ability entries and featured practitioners | 41 · 53 |
| Personality research roster and eligible identity outcomes | 50 · 49 |
| Documented Avatars | 14 |
| Historical events and eras | 46 · 6 |
| Wisdom reflections and themes | 32 · 8 |

The episode metadata and analytical IDs agree. Automated checks cover reference integrity in the atlas, reader, character catalogue, bending evidence, personality evidence and historical ledgers. Dialogue shares describe attributed words. Personality scores are interpretations of curated scenes. Relationships require documented evidence and uncertain Avatar successions remain explicit.

The four documented offline rebuilds reproduced their checked-in outputs byte for byte. These cover metadata coverage, Avatar Legacy, adaptive personality and identity-builder validation. Recomputing the underlying dialogue research still requires authorized local inputs. [Reproduction instructions](../README.md#rebuild-public-exports)

The public bundle contains the checked-in analysis and personality exports and the curated Avatar Legacy catalogue. The file and signature review found no raw transcripts, private intermediates, temporary captures or common credential signatures in the reviewed tracked paths or build. A local comparison found zero 12-word sequences shared with individual rows of the existing 18,436-row private corpus. It checks for accidental text overlap within that corpus. The production build carries three SIL Open Font License notices. Automated checks cannot establish rights in all underlying material. Illustrations include original AI-assisted project work and the franchise rights and unofficial fan-project disclaimer remain documented. Wisdom uses original editorial wording. [Public data contract](../data/public/README.md) · [Artwork provenance](avatar_legacy_artwork.md) · [Project sourcing and disclaimer](../README.md#sources-interpretation-and-publication) · [Font notices](../frontend/public/licenses/)

The internal link check found no missing relative paths. The external check used bounded HEAD requests across 312 source links. It returned 186 successes, 78 rate limits, 25 forbidden responses, 18 not-found responses and five server errors. Most not-found responses were archived acquisition candidates or region-specific links. The sole not-found link in the app’s catalogue was the Paramount+ film listing, which was independently verified in public search but may return a regional or automated-request error. The retired Arts Law link was updated. An automated HTTP response cannot establish viewer access across regions or validate the underlying canonical claim. [Paramount+ film listing](https://www.paramountplus.com/movies/video/ALVE01KRF3YJMCEJB92T78193MJ4HP/) · [Paramount press release](https://www.paramountpressexpress.com/paramount-plus/shows/avatar-aang-the-last-airbender/releases/?view=113032-yip-yip-avatar-aang-the-last-airbender-premieres-july-25-globally-on-paramount)

## Validation and release assessment

All 62 repository tests passed, along with the metadata validator, Avatar Legacy freshness check and the TypeScript and Vite production build. The locked frontend dependencies returned zero npm audit advisories during the review. The restarted development preview at `http://127.0.0.1:5174/` was checked in WebKit through both Echoes portals and the builder’s adaptive reveal. It returns HTTP 200 for the shared scoring module and HTTP 403 for the local transcript path. Screenshots of keyboard focus restoration and the empty-search state are saved in the Git-ignored local `temp/phase10-review/` directory.

The static build is ready for a GitHub Pages deployment review. Before launch, live hosting, CDN delivery and the final URL still need verification. The remaining product risks are sustained orbit on slower devices, assistive technology coverage and external citations that can be rate-limited or restricted by region. Deployment requires approval.
