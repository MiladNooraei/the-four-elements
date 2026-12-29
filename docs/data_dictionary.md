# Data dictionary

> **Historical snapshot.** The [Phase 4 report](../docs/phase4_report.md) and [aggregate JSON](../data/public/analysis.json) supersede earlier dialogue coverage and analytical totals.

All tables are UTF-8 CSVs in [processed](../data/processed). Empty means unavailable or not measured. Numeric flags describe presence in the selected source. A zero flag never proves a fact false in the story. ATLA and LOK refer only to the animated Aang and Korra series.

| Table and key | Fields and meaning |
|---|---|
| episodes · episode_id | SERIES-Bnn-Enn, one-based book and chapter, ordinal within series, series code, book_name from Phase 1, title with chapter prefix removed, source_title unchanged, airdate ISO date, minutes scheduled runtime, tvmaze_id and url. No story chronology inferred |
| entities · qid | Wikidata item, English name, kind character or place_or_polity, revision number. Names are not keys |
| series_links · series + qid | listed = series P674 points to character. appears_statement = character P1441 points to series. evidence indicates both directions or one. Neither implies speech |
| names · qid + name | English label or alias, primary flag, normalized lookup string using Unicode NFKC, case folding, whitespace and apostrophe normalization, edge colon removal. Retain every candidate ID |
| voice_credits · series + id + person | TVmaze character id, credited person ID, character name and url. candidate is a Wikidata ID only for a unique normalized name. status is candidate, ambiguous or unmatched. Never a verified episode speaker |
| statements · statement | Wikidata statement GUID, subject QID, category, property PID, predicate in English, target QID and target_label, rank, references count, qualified flag and qualifiers JSON keyed by PID. Targets may be external concepts. Direction follows source |
| transcript_coverage · episode_id | status of acquisition, rows of dialogue, words and distinct_speakers. All counts intentionally null pending authorisation and review |

Relationships include parents, children, siblings, spouses, partners, relatives, enemies and teachers/students. P463 membership is separate from P27 citizenship and P172 ethnicity. P2563 covers abilities, including non-elemental ones. History includes P3701 incarnation and P1365/P1366 succession. Geography covers country, administrative location, capital, residence and jurisdiction. Excludes deprecated claims and non-item main values. Inspect https://www.wikidata.org/wiki/Property:P2563 or substitute the PID. Resolve a source revision through https://www.wikidata.org/wiki/Special:PermanentLink/REVISION using the subject revision.

[Manifest](../data/provenance.json) records request URLs, UTC retrieval times, decoded response bytes, licence identifiers, local cache filenames and SHA-256 of cache envelopes including timestamps. Revisions map entity/property IDs to revision numbers. Outputs record SHA-256 of CSV bytes, row counts, byte sizes and column blank counts. Consult [licensing notes](../data/README.md) for transformations.

**Private importer only.** Record is the one-based CSV data row. Review preserves source reference, episode ID, speaker, candidate, text after bracket removal, bracket flag, token count and possible_repeat (same episode, normalized speaker and trimmed source text). Metrics count each status, repeats and candidate-only words and distinct QIDs per episode. Words are Unicode letter runs allowing internal apostrophes and hyphens. Unbalanced brackets, parentheses, groups, missing or unknown speakers, conflicting series and ambiguous labels need review. Stage-only and empty rows are distinguished. A candidate is provisional. Never sum distinct speakers across episodes.

## Phase 2B supplement

[Additional tables](../data/processed/phase2b) join on episode_id or character id. Source codes WD, TV, O and W mean Wikidata, TVmaze, Avatar Studios and Wikipedia respectively. locator identifies an item revision, episode, timeline entry or named article entry. basis records the evidence class, not certainty.

| File | Interpretation |
|---|---|
| characters | Use in place of the baseline character subset, not appended to it. Q IDs are Wikidata entities and C IDs are stable local additions. Pipe-delimited series membership indicates selected scope |
| facts | Subject ID, relation and human-readable target. Targets are labels, not foreign keys. Avoid automatic merges by text |
| checks | Join statement to statements.csv. Assessment distinguishes supporting descriptions from timeline order consistency |
| events | Scope is a reveal episode or book. Place is optional and blank if unrecorded. Rows are unordered |
| episode_roles | Episode, ID and source-supported role including retrospective references. No general presence flag |
| book_claims | Character ID, book key, book QID, source statement GUID and reference count from P1441 |
| mentions | Episode, character ID, literal match count, provisional status and source URL |
| place_mentions | Episode, place/polity ID, exact name count and source URL |
| synopsis_coverage | Whitespace tokens after HTML removal, distinct character and place IDs detected, pilot flag for first/last chapter of each book |

No missing pair implies absence. Phase 2B identity corrections affect future matching. Historical source labels in names.csv remain intact.

## Initial ATLA scope

atla_index_check.csv keys on episode_id. project_title_match and kaggle_title_match indicate exact equality after lowercasing and removing non-ASCII-alphanumeric characters. Winter Solstice title order accounts for the two zeros per source. kaggle_bytes is catalogue size, not word count. dialogue_verified stays unknown until line-level evidence is available.
