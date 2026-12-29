# Phase 2 quality report · 29 December 2026

> **Phase 3 supersedes earlier scope decisions.** Both animated series are included. See [current validation and permissions](dialogue_validation_report.md).


## Coverage and missingness

| Measure | ATLA | LOK |
|---|---:|---:|
| Episode metadata | 61/61 | 52/52 |
| Chapters per book | 20, 20, 21 | 12, 14, 13, 13 |
| Wiki title matches from Phase 1 | 61/61 | 52/52 |
| Episodes with locally inspected full text | 0/61 | 0/52 |
| Episodes with verified complete transcripts | Unknown | Unknown |
| Phase 1 script index entries including descriptions | 13,369 | 9,695 |
| Phase 1 line-table index entries | 9,977 | 7,627 |
| Verified dialogue rows | Unmeasured | Unmeasured |
| Words | Unmeasured | Unmeasured |
| Distinct speakers | Unmeasured | Unmeasured |
| Speaker attribution accuracy | Untested | Untested |

The index dimensions are observations from static file headers, not counts of validated utterances. The [113-row coverage ledger](../data/processed/transcript_coverage.csv) marks every chapter rights-pending. No dialogue deduplication, speech rates or comparative narrative inferences are justified. Matching titles are evidence of page availability only.

Phase 1 found the same five script and nine line-table fields for both series. Aang has an additional CSV. Korra had only serialized objects in that repository. TidyTuesday separates character_words from full_text and explodes descriptions into another table. Appa documents 13,385 Aang rows, 16 more than the projectATLA script index. Different splitting, stage treatment or revisions could explain this. Row-level differences and K formatting consistency remain untested. Do not append the two sources or use the 16 as an error count.

## Identity and evidence

| Measure | ATLA | LOK |
|---|---:|---:|
| Selected Wikidata character IDs | 36 | 48 |
| Supported by both P674 and P1441 | 28 | 35 |
| Additional P1441 only | 8 | 13 |
| TVmaze credits / distinct character IDs | 13 / 12 | 19 / 19 |
| Unique-name candidate credits | 10 | 16 |
| Ambiguous / unmatched credits | 2 / 1 | 2 / 1 |
| Characters with ability statements | 18/36 | 32/48 |
| Characters with outgoing relationship statements | 23/36 | 41/48 |
| Characters with formal membership | 3/36 | 3/48 |
| Characters with citizenship | 19/36 | 8/48 |
| Characters with historical links | 5/36 | 6/48 |
| Characters with residence or jurisdiction | 3/36 | 0/48 |

Counts describe the selected IDs, not all named characters. Nine IDs occur in both series. Claims are attached to people across their history, not dated to the series in each column. The denominators overlap. A claim may reflect other continuity or a later period. Do not interpret an absent ability as evidence of a non-bender.

75 unique character IDs and 13 places or polities. 120 character labels and aliases. Six normalized keys map to multiple IDs (Baatar, Bumi, Kya, General Iroh, Iroh, The Avatar). Preserve these until episode evidence resolves them. Two ATLA Iroh voice credits share one TVmaze character ID but different person IDs. Gran Gran and Naga lack matches, LOK Bumi and Kya are ambiguous. The longer Varrick credit matches an English alias. Names alone cannot validate speakers.

## Integrity and limitations

| CSV | Rows | Bytes |
|---|---:|---:|
| episodes | 113 | 23,836 |
| entities | 88 | 3,588 |
| names | 120 | 3,711 |
| series_links | 84 | 2,351 |
| statements | 538 | 73,419 |
| voice_credits | 32 | 3,654 |
| transcript_coverage | 113 | 5,081 |

No repeated primary keys, missing chapters, duplicate TVmaze episode IDs, repeated normalized chapter titles within a series after prefix stripping, or repeated subject-property-target triples. Only blank export fields are six unresolved credit candidates and three unmeasured transcript metrics per episode. These structural checks cannot detect absent entities or false source assertions.

538 non-deprecated item claims comprise 259 relationships, 149 other attributes, 96 abilities across 12 labels, 17 incarnation/succession links, 12 geographical claims and five memberships. The 12 geographical claims include nine place-to-place links. **512 of 538 have no attached reference.** References on the remaining 26 were not independently vetted. 88 claims have qualifiers, retained as JSON. Inverse family edges and successive incarnations are not independent observations. Do not flatten typed relationships into interaction frequencies.

Run [validation](../scripts/validate.py) after the build. Three automated tests cover normalized collisions, bracket and speaker handling, both CSV formats, repeated rows and missing chapters using non-story inputs. Cached rebuild matched the manifest hash. Real transcript QA remains blocked. After clearance, reconcile the complete episode map, verify openings and endings, review all flags, sample candidate attributions across each book and check recaps, narration, group lines, quotations and repeated speech before computing totals.

## Phase 2B update · 29 December 2026

The preceding tables describe the preserved baseline. The [expanded registry](../data/processed/phase2b/characters.csv) now contains **100 IDs**, including 25 new named characters. ATLA has 50 series links, LOK 60 and ten IDs are shared. The new records come from 18 secondary entries, six TVmaze summaries and one official timeline entry. The shared count describes catalogue evidence, not verified appearances across generations. The seven existing Avatar identities remain distinct. Wan Shi Tong adds a cross-generation spirit, not another Avatar.

| Measurement | ATLA | LOK |
|---|---:|---:|
| New series links | 14 | 12 |
| Book claims by book | 10 / 10 / 11 | 11 / 13 / 19 / 19 |
| Unique people or spirits with book claims | 15 | 27 |
| Nonempty synopses | 61/61 | 52/52 |
| Whitespace tokens, total | 4,206 | 801 |
| Median tokens per synopsis (range) | 67 (24–126) | 15 (4–35) |
| Distinct episode–character name pairs | 210 | 82 |
| IDs matched in at least one synopsis | 30 | 19 |
| Episodes with a character name match | 61 | 49 |
| Episodes with a place or polity name match | 30 | 16 |
| Pilot summaries / tokens / character pairs | 6 / 393 / 22 | 8 / 142 / 12 |
| Acquired episodes of dialogue | 0/61 | 0/52 |
| Dialogue rows, words, speakers | Unknown | Unknown |

LOK B01E10, B03E03 and B03E06 have no matched character names. This is a retrieval gap. No episode is known to be character-free. The first and last chapters of every book form the pilot. Short LOK summaries sharply reduce retrieval opportunity. No raw comparison measures narrative differences.

**Evidence quality.** All 93 book claims lack attached references. Separately, 19 of the original 512 unreferenced triples were checked. Five match official descriptions directly (including reciprocal siblings and Kuvira's metalbending), two have synopsis support and seven have secondary support. Five succession edges agree with official era order, which alone cannot establish adjacency. Do not infer a direct Wan–Yangchen transition. No Wikidata reference counts were overwritten. 493 triples remain outside this review. Reciprocal claims are not independent evidence.

**Enrichment.** 46 additional annotations (six official, three synopsis-based and 37 secondary), 11 event anchors, 17 selected episode roles across ten episodes and 61 episode–place/polity matches. The annotations include lavabending, combustionbending, family, membership, mentorship and opposition. They are not 46 new independent Wikidata statements. Do not count location references as travel. A place name can identify an institution or political group.

**Identity controls.** The original Earth King item has an Earth Queen alias. Retain the raw evidence but exclude that alias from automatic resolution. The expanded match uses Hou-Ting instead. Longest-name matching prevents Wan Shi Tong from becoming Wan. Iroh is restricted to observed ATLA summary contexts and Bumi has explicit episode-specific handling. These rules do not generalize to transcripts. LOK B04E01 references Zaheer in a retrospective clause, illustrating why even correct mentions do not prove presence. Unmatched spelling variants and pronouns reduce recall. No mention precision estimate is claimed.

Build assertions check key uniqueness, book mapping, ID references, 113 summary joins and 14 pilot flags. All four unit tests passed and the expanded manifest matched on two cached builds.
