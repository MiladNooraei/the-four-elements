# The Four Elements

**An interactive journey through the world, stories, and characters of Avatar.**

![Python 3.13](https://img.shields.io/badge/Python-3.13-3776AB?style=flat-square&logo=python&logoColor=white) ![scikit-learn](https://img.shields.io/badge/scikit--learn-NLP-F7931E?style=flat-square&logo=scikitlearn&logoColor=white) ![React 19](https://img.shields.io/badge/React-19-087EA4?style=flat-square&logo=react&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white) ![Vite 8](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)

[**Explore the Live Experience**](https://miladnooraei.github.io/the-four-elements/) · [![Live website](https://img.shields.io/badge/Website-Live-23775C?style=flat-square)](https://miladnooraei.github.io/the-four-elements/)

[Explore the experience](#explore-the-experience) · [The project in numbers](#the-project-in-numbers) · [Behind the experience](#behind-the-experience) · [Getting started](#getting-started)

I’ve always loved the Avatar universe, especially *Avatar: The Last Airbender* and *The Legend of Korra*. I’m fascinated by the ways their characters grow into and out of the roles they inherit, by how bending shapes everything from everyday life to politics, and by the questions the two series ask about power, responsibility, and forgiveness. There is a lot to return to in those stories, even when I already know how they end.

I built **The Four Elements** to bring that interest together with my background in data science, research, and interactive development. I wanted the structure of the project to invite curiosity. A map could lead to an episode, an episode could change how I read a character, and that character could lead to a connection I’d missed. That idea became a place to explore at your own pace, with the research available wherever a finding raises another question.

![Choose Your Path hub showing six illustrated gateways for the world atlas, books, characters, bending, personality comparisons, and Avatar history](docs/readme/experience-hub.jpeg)

*The six gateways as captured in the local preview.*

## Explore the experience

### Explore the World

Travel between the nations on an illustrated atlas, switch between Aang’s and Korra’s eras, then look closer at Republic City or enter the Spirit World. Select a place to see the characters, episodes, and events that give it meaning. The atlas follows **21 curated locations** across the world map, city, and spirit scenes. Pan and zoom controls keep the focus on the illustration while location records connect back to the shared episode and character data. The coastlines, borders, and distances are illustrative. [Atlas research and artwork](docs/world_atlas.md)

![Illustrated world atlas in Korra’s era showing the nations, Republic City, and selectable locations](docs/readme/explore-the-world.jpeg)

### Journey Through the Books

Open one of **seven illustrated books** in the enchanted library and watch its cover become the reader. Each book combines original summaries for its episodes with views of whose dialogue carries the story and what language stands out. Across **113 chapters**, you can move from a single episode’s word totals to a character’s share of an entire book. Distinctive vocabulary and exploratory topic clusters give you ways to follow patterns across chapters. [Reader design and analytical methods](docs/journey_through_the_books.md)

![Enchanted library presenting the seven illustrated book covers in Aang’s and Korra’s collections](docs/readme/journey-through-the-books.jpeg)

### Character Chronicles

Explore **261 character profiles** on a continuous illustrated Character Wall or follow **345 curated relationships** in an orbitable 3D constellation. Search for a character in either view and open a profile to see their biography, connections, episode references, and dialogue journey where the evidence supports one. The links are classified through story research and episode evidence. The constellation keeps unconnected characters discoverable, and the wall offers a readable route through the same collection with a keyboard. [Character coverage, relationship evidence, and network design](docs/character_chronicles.md)

![Hall of Characters relationship constellation with illustrated portraits linked around Aang and Korra](docs/readme/character-chronicles.jpeg)

### Master the Elements

Follow the four elemental trees from foundational disciplines to specialised techniques, then explore Energybending, spiritual practices, and the separate Avatar State chamber. The catalogue contains **41 ability entries** and **53 distinct featured practitioners** across episode-linked examples. Compare how a technique appears across generations, such as metalbending’s journey from Toph’s discovery to a taught discipline. The classifications distinguish techniques, spiritual abilities, and non-bending skills, while the Avatar State chamber traces the role of Raava through seven portraits and their stories. [Bending catalogue, classifications, and sources](docs/master_the_elements.md)

![Illustrated gateways for Water, Earth, Fire, and Air above the Energybending and Avatar State entrances](docs/readme/master-the-elements.jpeg)

### Echoes Across Generations

Enter two Spirit World portals. **Personality DNA** compares **50 researched characters** through named traits, inferred motivations, and episode-backed examples. **Discover Your Avatar Identity** lets you choose traits, actions, and values, answer up to three optional follow-ups, and see up to five character matches with explanations tied to your choices. The matching runs locally in the browser and can report a tie, an exploratory match, or insufficient evidence. The profiles are evidence-informed interpretations of fictional behaviour. The project includes computational checks against held-out scene evidence, and human playtesting is still outstanding. These experiences have no scientific or clinical validation as psychological assessments. [Personality research](docs/personality_echoes_final.md) · [Matching methodology and validation](docs/build_your_personality.md)

![Personality DNA comparing Aang and Korra through their portraits, trait chart, and shared and contrasting behaviours](docs/readme/echoes-across-generations.jpeg)

### The Avatar Legacy

Turn an illuminated reincarnation wheel, visit the **14 documented Avatar profiles**, and meet the six **Other Known Avatars** whose exact positions in the cycle remain uncertain. **Through the Ages** follows **46 historical events across six eras**, from Wan closing the spirit portals to Korra’s decision to leave them open. In the lantern-lit Sanctuary, **Words of Wisdom** offers **32 original reflections across eight themes**, including loss, identity, and forgiveness. Browse the full gallery or reveal the day’s reflection and follow its source back to the scene that inspired it. [Historical research, succession evidence, and publication review](docs/avatar_legacy_research.md)

![Avatar Cycle reincarnation wheel with Wan’s profile, the historical gap, and six Other Known Avatars cards](docs/readme/the-avatar-legacy.jpeg)

## The project in numbers

| World and story | Characters and abilities | History and research |
| :--- | :--- | :--- |
| **2** animated series | **261** character profiles | **14** documented Avatars |
| **7** books | **345** curated relationships | **46** historical events |
| **113** episodes | **41** ability entries | **32** original wisdom reflections |
| **225,212** dialogue word tokens analysed | **53** featured practitioners | **62** automated tests |

Coverage spans 61 episodes of *Avatar: The Last Airbender* and 52 of *The Legend of Korra*. The history also draws on selected canonical extensions. The numbers describe the project’s corpus and curated records. The test total is **45 Python tests and 17 Node.js tests**. [Episode index](frontend/src/books/chapters.json) · [Analytical export](data/public/analysis.json) · [Test suites](tests/)

## Behind the experience

### Turning a fragmented record into something explorable

The project began with source comparison. Episode metadata, dialogue tables, character indexes, and published story references disagree in structure and detail. I used stable episode and character IDs so the same person or event could carry evidence across different experiences. Cleaning classified stage directions separately, reconciled aliases in episode context, and kept group speech and unresolved labels visible in the totals. Five Korra episode records initially contained only recaps. Matching their openings against pinned wiki revisions made it possible to recover the main dialogue tables without counting the recaps twice. The resulting corpus has substantial dialogue for every episode. It has not been checked line by line against the recordings. [Data source audit](docs/data_source_audit.md) · [Corpus recovery and identity checks](docs/phase4_report.md)

### Testing what the dialogue can tell us

Character dialogue shares are useful for following how a story allocates speech. Zuko’s share rises from **4.43% in Earth to 14.37% in Fire**, while Tenzin’s falls from **10.11% in Air to 2.80% in Balance**. Both shifts persist when episodes are resampled. I used equal-volume vocabulary comparisons to reduce the effect of text length, TF-IDF to look for episodes with shared vocabulary, and nonnegative matrix factorisation to explore lexical clusters. Topic stability was tested across different seeds and subsets of episodes. A separate sentiment experiment agreed too weakly with contextual cues to support emotional trajectories, so I left them out of the experience. [NLP methodology](docs/nlp_methodology.md) · [Results and sensitivity checks](docs/phase4_report.md)

### Giving different kinds of evidence their own place

Family ties, rivalries, and mentorships are curated from story evidence. The graph layout uses those connections to organise the view, and the distance between two portraits is a visual choice. Personality comparisons use a separate archive with **282 coded observations** across **16 behavioural dimensions**. Matching weighs the traits supported on both sides, keeps missing evidence open, and records ties and conflicting signals. Legacy records distinguish direct succession, relative precedence, and uncertain placement. Those distinctions matter because an attractive visual can otherwise make a tentative claim look settled. [Relationship sources](docs/character_chronicles.md#sources-and-interpretation) · [Personality scoring](docs/build_your_personality.md) · [Chronology and sources](docs/avatar_legacy_research.md)

### Building a browser experience around the research

Python and Node.js process the source ledgers offline and produce small, reproducible exports. In the browser, React and TypeScript load experiences on demand and share character keys, episode references, and curated data. Component state tracks the current exhibit, selection, and return path. The frontend runs as a static site. It needs no account, live source API, or application server.

The character constellation calculates a deterministic 3D layout and projects it through an orbit camera. Canvas draws its connections, while interactive portrait controls stay in the document. Distant nodes simplify as the camera moves, and redraws are queued when the view changes. Illustrated WebP scenes, SVG emblems, and CSS motion give each room a distinct look. Responsive layouts, focus restoration, touch controls, keyboard navigation, and reduced-motion alternatives keep the exhibits usable without relying on a single input or animation. [Constellation implementation](frontend/src/characters/Network.tsx) · [Main app navigation](frontend/src/App.tsx)

## Technology stack

| Area | Used in the project |
| :--- | :--- |
| **Data science and processing** | ![Python 3.13](https://img.shields.io/badge/Python-3.13-3776AB?style=flat-square&logo=python&logoColor=white) ![scikit-learn](https://img.shields.io/badge/scikit--learn-NLP-F7931E?style=flat-square&logo=scikitlearn&logoColor=white) Python, NumPy, SciPy, and scikit-learn for corpus analysis. Requests and mwparserfromhell support the source and recovery workflows. |
| **Frontend development** | ![React](https://img.shields.io/badge/React-19-087EA4?style=flat-square&logo=react&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white) React, TypeScript, and CSS for the interface and local application state. Fontsource serves Cinzel, Inter, and Cormorant Garamond from the app’s own assets. |
| **Visualization and animation** | Canvas 2D and custom 3D projection for the relationship network. SVG, CSS transitions, and browser animation frames for atlas controls, book openings, and atmosphere. |
| **Testing and validation** | Python’s `unittest`, Node’s `node:test`, TypeScript checks, byte-for-byte export checks, and Chrome interaction reviews. |
| **Development and delivery** | ![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white) Git and GitHub for version control, npm with a lockfile, Vite for local development and static builds, and GitHub Actions and GitHub Pages for deployment. |

[Python dependency pins](requirements-phase4.txt) · [Frontend dependencies and scripts](frontend/package.json) · [Vite configuration](frontend/vite.config.ts)

## Sources, interpretation, and publication

| Source | Role |
| :--- | :--- |
| **Official Avatar material** | The original animated episodes are the primary story references. The Avatar Studios timeline, novels such as *The Dawn of Yangchen* and *The Reckoning of Roku*, and Dark Horse comics such as *The Rift* and *Turf Wars* support selected historical claims. The adult Aang film’s production records help identify some earlier Avatars. [Official timeline](https://www.avatarstudiosofficial.com/timeline/) · [Legacy source audit](docs/avatar_legacy_research.md) |
| **Episode and identity metadata** | TVmaze episode and cast metadata was selected and normalised under CC BY-SA 4.0. Wikidata’s CC0 structured claims were used as leads and cross-checked against other evidence. [TVmaze licensing](https://www.tvmaze.com/api#licensing) · [Wikidata licensing](https://www.wikidata.org/wiki/Wikidata:Licensing) · [Metadata attribution and transformations](data/README.md) |
| **Dialogue sources** | Avery Robbins’s Appa data via TidyTuesday supplied Aang’s dialogue. BrunoBVR’s projectATLA supplied Korra’s dialogue and a cross-check for Aang. Avatar Wiki contributors supplied five pinned recovery revisions. [Appa](https://github.com/averyrobbins1/appa) · [TidyTuesday dataset](https://github.com/rfordatascience/tidytuesday/tree/main/data/2020/2020-08-11) · [projectATLA](https://github.com/BrunoBVR/projectATLA) · [Recovery manifest](data/phase4_sources.json) |

- **Evidence and interpretation.** Episode references and source ledgers make the joins traceable. Conflicting identities and gaps in canon are surfaced or left unassigned. Relationship categories, personality readings, and the interpretation of historical events involve editorial judgment. Wisdom entries use original wording inspired by specific scenes, with episode links for context. They contain no verbatim dialogue.
- **Dialogue and privacy.** The public repository and browser build use non-reconstructive aggregates and original editorial text. Raw transcripts and line-level intermediates are excluded because access to a community transcript or a dataset licence does not grant redistribution rights in the underlying scripts. Word share measures observed speech in the corpus. It cannot establish screen time, popularity, or a character’s emotional state. [Dialogue rights assessment](docs/dialogue_decision.md) · [Public data contract](data/public/README.md)
- **Artwork and typography.** The environments and portraits are original project illustrations that include AI-assisted work. The screenshot above comes from the local interface. It shows project artwork and contains no frames from the series. The exhibit notes document the artwork’s creation and reuse. Self-hosted fonts include their SIL Open Font License notices. [Portrait provenance](docs/character_chronicles.md) · [Legacy artwork and prompts](docs/avatar_legacy_artwork.md) · [Font licences](frontend/public/licenses/)

*The Four Elements is an unofficial fan project. It is independent of Avatar Studios, Nickelodeon, and Paramount. Rights in the Avatar franchise remain with their respective owners.*

## Getting started

### Clone and run locally

Use **Node.js 24 with npm** for the frontend and JavaScript tests, and **Python 3.13** for the data workflows and Python tests. The checked workflow runs on Node.js 24.14.0 and Python 3.13.2. The frontend builds from the checked-in datasets and works without private dialogue.

```sh
git clone https://github.com/MiladNooraei/the-four-elements.git
cd the-four-elements
npm --prefix frontend ci
npm --prefix frontend run dev
```

Open the local URL printed by Vite.

### Run tests and build the static site

Run from the repository root. The shell commands below use a POSIX virtual environment.

```sh
python3.13 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements-phase4.txt
python scripts/validate.py
python scripts/avatar_legacy.py --check
PYTHONPATH=scripts python -m unittest discover -s tests
node --test tests/*.mjs
npm --prefix frontend run build
```

The build writes to `frontend/dist/`. Use `npm --prefix frontend run preview` to inspect the production build locally.

### Deployment

Pushes to `main` trigger GitHub Actions. The workflow runs both test suites, installs locked frontend dependencies with `npm ci` on Node.js 24.14.0, and builds Vite with the `/the-four-elements/` base path. After the build succeeds, GitHub Pages publishes `frontend/dist/`. [Deployment workflow](.github/workflows/deploy-pages.yml)

### Rebuild public exports

Run these commands from the repository root. They use checked-in records and can run offline.

```sh
python scripts/phase3.py                           # Metadata-only coverage table
python scripts/avatar_legacy.py                   # Avatar profiles, timeline, and wisdom
node scripts/adaptive/build.mjs                   # Personality archive from curated evidence
node scripts/identity-builder/validate.mjs        # Matching validation results
```

Recomputing the dialogue totals, vocabulary results, or reader aggregates requires separately authorised access to the pinned private inputs. The public snapshots are sufficient to run the app and verify the exported results. [Full analytical reproduction and input boundaries](docs/phase4_report.md) · [Data workflow guide](data/README.md)

## Final Reflection

I started with questions about dialogue and ended up making something that brought together Avatar, data science, software development, visual storytelling, and interactive design. I could spend one afternoon checking which episodes supported a detail and the next deciding where a visitor might encounter it in a constellation, an atlas, or a book. Both kinds of work changed how I understood the material.

What matters most to me is that someone can follow their own curiosity through a world I’ve loved for years. They might come to look up one character and leave with an episode they want to revisit, a connection they hadn’t considered, or a reflection they’ll think about later. Giving people room to make those discoveries is what made building The Four Elements worth it.
