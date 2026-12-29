# Phase 2 metadata snapshot · 29 December 2026

> **Historical snapshot.** The [Phase 4 report](../docs/phase4_report.md) and [aggregate JSON](../data/public/analysis.json) supersede earlier dialogue coverage and analytical totals.

[Data dictionary](../docs/data_dictionary.md) · [Provenance](provenance.json) · [Quality](../docs/data_quality_report.md)

**Attribution and changes.** Episode and voice credit metadata © [TVmaze](https://www.tvmaze.com/api#licensing), [Aang](https://www.tvmaze.com/shows/555/avatar-the-last-airbender) and [Korra](https://www.tvmaze.com/shows/178/the-legend-of-korra), used under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Fields selected, titles simplified, IDs, book labels and candidate identity links added. The adapted episodes.csv, voice_credits.csv and episode-based transcript_coverage.csv are shared under that licence. Retain credit, licence, source and change notices with reuse. No endorsement implied.

Structured item claims, names and IDs from [Wikidata contributors](https://www.wikidata.org/wiki/Wikidata:Licensing), CC0 1.0. Filtered by scope and property, flattened and grouped in entities.csv, series_links.csv, names.csv and statements.csv. These notices grant no rights to underlying scripts, art or branding.

## Reproduce from the project root

Tested with Python 3.13.2. For a new environment use a virtual environment and install requirements.txt. Use normal Python execution with assertions enabled.

```sh
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install -r requirements.txt
python3 scripts/acquire.py
python3 scripts/build.py
python3 scripts/validate.py
PYTHONPATH=scripts python3 -m unittest discover -s tests
```

The acquisition module fills missing data/raw cache entries when loaded, including by build.py. Build replaces processed CSVs and provenance. Validation reads existing exports offline. Archive the current snapshot before a refresh and use a fresh working copy with an empty raw directory. Never mix different query definitions in the same cache. Live sources change. The manifest pins observations, not guaranteed historical API availability. Keep raw responses and caches local. The TVmaze cache retains only selected metadata. No external artwork is fetched.

## Optional authorised CSV review

There is no transcript fetch step. Only use scripts/dialogue.py after documenting the rights basis, source version and allowed use. Never unpickle third-party files. Use a separate protected working copy outside synced folders and restrict local file permissions. Git ignore rules are not access control.

Supply one UTF-8 CSV per series and a reviewed CSV mapping book,chapter,episode_id containing every expected episode, including absent ones. The first two fields are exact source strings, not guessed ordinals. For projectATLA use Book,ep_number,Character,script. For TidyTuesday use book_num,chapter_num,character,character_words. Never join its scene table into speech totals. Run only on a permitted copy with:

```sh
python3 scripts/dialogue.py INPUT.csv MAP.csv SOURCE_PERMISSION_ID --rights-cleared --private-dir EXTERNAL_DIR
```

Private review files under EXTERNAL_DIR/INPUT_SHA256 contain text. Preserve prior reviews separately before rerunning. Do not distribute them. Check complete mapping against episodes.csv, source scope, manual speaker evidence and row order before interpreting metrics. A failed run may leave a partial private file. Do not open untrusted CSVs as spreadsheet formulas.

## Phase 2B companion snapshot

Run python3 scripts/expand.py after the baseline build. Two TVmaze requests fill missing ignored synopsis caches. Other inputs are baseline Wikidata records and manually reviewed, source-linked CSVs in scripts/evidence. [Supplemental manifest](phase2b.json) and [tables](processed/phase2b) are separate from the baseline. Refreshing live data requires review of name rules, source claims and IDs before reuse.

TVmaze contributors supplied the underlying episode metadata for both shows linked above. Derived counts, name matches, role annotations and mixed-source tables retain [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) attribution and change notices. Secondary annotations credit [Wikipedia contributors](https://en.wikipedia.org/wiki/List_of_Avatar:_The_Last_Airbender_characters). Official factual locators credit [Avatar Studios](https://www.avatarstudiosofficial.com/timeline/). No licence to redistribute official source material is asserted. Wikidata-only book claims use CC0. Review mixed-source rights before release.

## Final ATLA index audit

Run python3 scripts/check_dialogue_index.py after the baseline build. Only the small projectATLA title index and Kaggle file catalogue are requested. No pickle deserialization or transcript download. The resulting processed/atla_index_check.csv uses TVmaze episode keys with attribution and CC BY-SA 4.0 terms above. [Sources and manual reconciliation](../docs/dialogue_decision.md).

## Phase 3

Both animated series are included. See [current methodology](../docs/nlp_methodology.md) for offline processing and [public data](public/README.md) for distribution boundaries.

## Local dialogue update

The [current report](../docs/dialogue_validation_report.md) supersedes pre-acquisition statements above. Use [dialogue provenance](dialogue_sources.json) and the [current methodology](../docs/nlp_methodology.md). All raw and intermediate text is private. The existing snapshot builder still reproduces historical tables only.
