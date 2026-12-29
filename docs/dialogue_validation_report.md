# Local dialogue validation · 29 December 2026

> **Historical snapshot.** The [Phase 4 report](../docs/phase4_report.md) and [aggregate JSON](../data/public/analysis.json) supersede earlier dialogue coverage and analytical totals.

**Acquired and processed privately.** All seven pinned GitHub raw URLs returned HTTP 200 without authentication or redirects. File sizes matched catalogue values. [Source URLs, timestamps and SHA-256](../data/dialogue_sources.json) identify each input. No access block was encountered. Existing copyright uncertainties remain. This run records user-directed local research and does not assert new rights or clearance for public distribution.

## Observed corpus

[Episode QA](../data/processed/dialogue_coverage.csv) · [Series and book aggregates](../data/public/dialogue_aggregates.csv)

| Series / book | Screened / indexed | Observed speech rows | Observed words | Normalized labels | Screened rows | Screened words | Candidate IDs |
|---|---:|---:|---:|---:|---:|---:|---:|
| ATLA Water | 20/20 | 3,498 | 37,800 | 127 | 3,498 | 37,800 | 24 |
| ATLA Earth | 20/20 | 3,186 | 37,082 | 168 | 3,186 | 37,082 | 25 |
| ATLA Fire | 21/21 | 3,308 | 40,407 | 153 | 3,308 | 40,407 | 35 |
| **ATLA** | **61/61** | **9,992** | **115,289** | **366** | **9,992** | **115,289** | **44** |
| LOK Air | 12/12 | 1,913 | 23,827 | 112 | 1,913 | 23,827 | 22 |
| LOK Spirits | 11/14 | 1,829 | 22,929 | 91 | 1,826 | 22,735 | 26 |
| LOK Change | 12/13 | 1,990 | 25,130 | 107 | 1,989 | 25,067 | 35 |
| LOK Balance | 12/13 | 1,893 | 27,741 | 103 | 1,892 | 27,672 | 35 |
| **LOK** | **47/52** | **7,625** | **99,627** | **311** | **7,620** | **99,301** | **50** |

All book, chapter and title mappings reconciled with the project episode spine, allowing punctuation, spacing and title-token ordering differences. projectATLA ordinal and book/chapter fields agree. Screened means more than one usable row here. There is no claim that all other dialogue survived extraction. Normalized labels include groups, roles and variants. Candidate IDs count distinct mapped roster identities in the screened subset. Neither measure is a verified census of speaking individuals.

### Critical Korra omissions

Each chapter below has only one Shiro Shinobi record and no scene rows. Static inspection of the alternate projectATLA episode dictionary also found one-row dimensions at these five ordinals. The dictionary is another representation of the source, not independent corroboration against the show.

| Key | Episode | Words excluded |
|---|---|---:|
| LOK-B02-E07 | Beginnings, Part 1 | 65 |
| LOK-B02-E10 | A New Spiritual Age | 64 |
| LOK-B02-E11 | Night of a Thousand Stars | 65 |
| LOK-B03-E01 | A Breath of Fresh Air | 63 |
| LOK-B04-E04 | The Calling | 69 |

The remaining episodes have at least 97 retained Korra rows or 65 Aang rows. A short chapter is not necessarily incomplete. Compare the five gaps against a permitted replacement before any complete-series claim. Do not impute speech or treat them as zero.

### Dialogue and speaker QA

* [Avery Robbins' Appa](https://github.com/averyrobbins1/appa) via [TidyTuesday](https://github.com/rfordatascience/tidytuesday/tree/main/data/2020/2020-08-11) supplied 13,385 rows. All 3,393 Scene Description labels coincide with missing character_words. The companion file has 7,626 description entries. No one-to-many join. 373 distinct raw speech labels become 366 after normalization.
* [BrunoBVR/projectATLA](https://github.com/BrunoBVR/projectATLA) Aang CSV contains 13,369 rows including 3,392 blank speakers. Of 9,977 labelled rows, 9,953 match TidyTuesday by episode and case-folded token sequence, 9,933 also match normalized speaker (99.56% of the comparator, 99.41% of TidyTuesday). Count multiset intersections per episode. The 20 label differences involve Old Wanderer versus Kay-fon (11), Yugoda versus Yagoda (8) and one Katara flashback qualifier. These differences merit review. Shared wiki provenance makes agreement an internal consistency check, not ground truth.
* projectATLA Korra contains 9,695 rows. Exclude 2,068 missing speakers as possible descriptions or unattributed material. Two additional named entries contain only bracketed content after processing. This explains the drop from 7,627 labelled rows to 7,625 usable rows. No second independent Korra corpus was used.
* Screened provisional mappings cover 8,150/9,992 ATLA and 6,681/7,620 LOK rows. Remaining ATLA rows comprise 1,822 unmatched and 20 group flags. LOK has 876 unmatched, 48 ambiguous, 12 group flags and three series conflicts (Zhao). Keep ambiguous Korra-era Iroh and Baatar labels unresolved. Series-specific shorthand and name matches are candidates only. No manual full-series adjudication or verified speaker accuracy percentage.
* 23 ATLA and five screened LOK repeat flags compare episode, normalized label and trimmed source text. Keep all until contextual review. Stage cues embedded in projectATLA text can suppress repeat matches. Possible omissions include unlabelled speech. The screened totals still include group speech, recaps and unmatched labels.

## Storage and usage boundary

Raw files, converted tables and line-level checks stay under Git-ignored data/private, with owner-only directory access. No script text, sequences, token lists or private files in the aggregate export. Do not serve this repository. Keep any future release limited to reviewed non-reconstructive outputs. See [previous rights assessment](dialogue_decision.md) for the distinction between Appa MIT, TidyTuesday CC0, projectATLA's missing licence and underlying TV rights. No new permission was inferred from access.

The old transcript_coverage.csv remains a frozen pre-acquisition snapshot for hash verification. Use dialogue_coverage.csv for current status.
