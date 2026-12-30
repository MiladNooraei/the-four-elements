# The Four Elements

An independent study of how dialogue shifts across the three books of *Avatar: The Last Airbender* and the four books of *The Legend of Korra*. The analytical foundation is complete. This repository contains Python workflows, source records, validation results and compact aggregate datasets. The React frontend includes the interactive world atlas, enchanted library, [Character Chronicles](docs/character_chronicles.md), [Master the Elements](docs/master_the_elements.md), [Echoes Across Generations](docs/echoes_spirit_world.md) and [The Avatar Legacy](docs/avatar_legacy_research.md).

[Full analytical report](docs/phase4_report.md) · [Aggregate data](data/public/analysis.json) · [Field guide](data/public/README.md) · [Source audit](docs/data_source_audit.md)

## Local preview

Run `npm ci` in `frontend/`, then `npm run dev`. Use `npm run build` to check TypeScript and produce the static bundle. No private dialogue files are needed for the interface.

Choose **Character Chronicles** from the hub to explore 261 profiles and 345 documented or editorially classified relationships. Search either view by name. The network supports orbit, pan and zoom, while the continuous portrait wall provides a keyboard-friendly alternative. [Implementation notes](docs/character_chronicles.md) describe the evidence, original artwork, navigation and limitations.

Choose **Master the Elements** to explore the four elemental trees, Energybending and the Avatar State. The five trees connect 41 entries to episode examples and practitioner profiles. **Across generations** compares the people featured in those examples. It cannot establish how common an ability is. The separate Avatar State gateway follows seven named Avatars from Wan to Korra and explains the role of Raava.

Choose **Echoes Across Generations** for two Spirit World portals. **Personality DNA** compares the complete-series profiles of 50 characters through named traits and episode-backed examples. **Discover Your Avatar Identity** builds a profile from selected traits, actions, and values. Its optional follow-ups and character matching run locally in the browser. The results distinguish supported and exploratory matches and can leave ties unresolved. See the [matching methodology and held-out comparisons](docs/build_your_personality.md).

Choose **The Avatar Legacy** for three temple exhibits. **The Avatar Cycle** covers 14 documented Avatars. Eight appear on the rotating wheel, which marks the gap after Wan, and six appear in **Other Known Avatars**, including Luyu. Only six links assert direct succession. **Through the Ages** connects 46 events across six eras, including Wan closing the spirit portals and Korra reopening them. **Words of Wisdom** offers 32 original reflections across eight themes. Browse them through the Sanctuary and daily reveal or through the complete, filterable **All Wisdom** gallery.

The Legacy sources include the two animated series, Avatar Studios, published novels and comics, and production evidence from the adult Aang film. The exhibit distinguishes well-documented events, original interpretations and gaps in the record. Explore the [source audit and implementation notes](docs/avatar_legacy_research.md), [artwork provenance](docs/avatar_legacy_artwork.md) and [static dataset](data/public/avatar_legacy.json).

## Coverage

| Animated series | Books | Episodes with substantial dialogue | Speaker-labelled rows | Word tokens |
|---|---:|---:|---:|---:|
| Avatar: The Last Airbender | 3 | 61/61 | 9,992 | 115,289 |
| The Legend of Korra | 4 | 52/52 | 8,444 | 109,923 |
| **Total** | **7** | **113/113** | **18,436** | **225,212** |

Five Korra chapters initially contained only a recap. The recovery workflow matched each opening to its existing record and incorporated the main transcript table once. The current JSON supersedes the 108-episode screening results in the historical CSVs. All 113 episode IDs have substantial text, but full fidelity to the recordings remains unverified. Seven Havens is deferred.

## Findings

- Zuko's share of spoken words rose from 4.43% in Earth to 14.37% in Fire. Tenzin's fell from 10.11% in Air to 2.80% in Balance. Both changes persisted in episode-level resampling.
- Aang and Korra accounted for 15.42% and 15.54% of their respective series' words. Dialogue volume measures speech, not popularity, screen time or character development.
- *City of Walls and Secrets* and *The Earth Queen* were the closest cross-series pair by TF-IDF cosine similarity. Similarity measures shared vocabulary and can suggest chapters worth comparing.
- The five-component topic model was the most stable of three tested resolutions. Sentiment agreement with contextual stage cues was too weak to support emotional trajectories.

## Methods and limits

The pipeline maps episode keys, separates stage directions, resolves aliases by series and episode, and preserves ambiguous and collective labels. Provisional character IDs cover 82.5% of ATLA rows and 87.1% of Korra rows. Shares retain unresolved speakers in the denominator. Recaps, transcription conventions and differing episode lengths can affect comparisons.

Analyses include episode-block bootstrapping, expected vocabulary diversity at 200 words, distinctive term rates, six concept dictionaries, TF-IDF similarity, truncated SVD, nonnegative matrix factorization and VADER diagnostics. The two-dimensional projection lost most local neighbors, so the dataset uses full-space links. See [model checks](data/processed/model_checks.json) and [contrast intervals](data/processed/contrasts.json).

## Reproduction

Run from the repository root. Tested with Python 3.13.2 on macOS. Keep Python assertions enabled. These commands install dependencies and check the distributed snapshots without fetching transcripts.

```sh
python3.13 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements-phase4.txt
python -m pip check
python scripts/validate.py
python scripts/phase3.py
PYTHONPATH=scripts python -m unittest discover -s tests
node --test tests/*.mjs
python scripts/avatar_legacy.py --check
npm --prefix frontend run build
```

The Phase 3 command rebuilds synopsis coverage only. The tests check the saved Phase 4 aggregates and use synthetic parser fixtures. All requirements for the analytical workflow are in [requirements-phase4.txt](requirements-phase4.txt), which includes [requirements.txt](requirements.txt).

### Private rebuild

Full reproduction requires separate lawful access to the exact private inputs. Keep them in a protected, non-synced workspace. The repository does not include transcripts, line-level reviews, serialized dialogue objects, caches or fitted model files. Do not run external pickles.

With authorised access only, the acquisition helpers are `scripts/fetch_local.py` for the pinned source files and `scripts/recover.py` for the five MediaWiki revisions. Skip network retrieval when the private caches are present. Run the following offline sequence with the virtual environment active.

```sh
python scripts/local_study.py
python scripts/prepare4.py
python scripts/analysis4.py
python scripts/check4.py
PYTHONPATH=scripts python -m unittest discover -s tests
```

The first command creates a private audit directory and refreshes the historical coverage tables. Preparation checks episode and revision alignment. The last two analysis scripts regenerate the JSON and diagnostics. Source availability, package versions and numerical libraries can affect reproducibility. Historical metadata refresh instructions are in the [data guide](data/README.md).

## Attribution and distribution

- [Avery Robbins' Appa](https://github.com/averyrobbins1/appa) via [TidyTuesday](https://github.com/rfordatascience/tidytuesday/tree/main/data/2020/2020-08-11) supplied Aang dialogue. [BrunoBVR/projectATLA](https://github.com/BrunoBVR/projectATLA) supplied Korra dialogue and an Aang cross-check. See [input hashes](data/dialogue_sources.json).
- Avatar Wiki contributors supplied the five [recovered revisions](data/phase4_sources.json). The wiki reports CC BY-SA for eligible contributions.
- [TVmaze](https://www.tvmaze.com/api#licensing) episode and cast metadata were selected, normalized and aggregated under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). [Wikidata contributors](https://www.wikidata.org/wiki/Wikidata:Licensing) supplied CC0 structured claims. See [metadata provenance](data/provenance.json), [secondary evidence](data/phase2b.json) and [attribution notes](data/README.md).

Repository and software licences, attribution and public access do not clear underlying television rights. The [rights assessment](docs/dialogue_decision.md) documents unresolved questions. The public bundle contains non-reconstructive analytical outputs and original editorial text. Words of Wisdom presents original scene summaries and reflections with episode and source links. Review source terms and output rights separately before release. Never serve the repository, private inputs or intermediate files.
