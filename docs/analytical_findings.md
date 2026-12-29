# Phase 3 · Findings and experience recommendations

> **Historical snapshot.** The [Phase 4 report](../docs/phase4_report.md) and [aggregate JSON](../data/public/analysis.json) supersede earlier dialogue coverage and analytical totals.

## Dialogue findings from the local run

[Book-level counts](../data/public/dialogue_aggregates.csv) · [Validation and gaps](dialogue_validation_report.md)

**Recommended experience: whose voice carries each book?** Aang's exact label accounts for 17,782 of 115,289 screened words (15.42%). Korra's accounts for 15,588 of 99,301 (15.70%) across 47 retained episodes. This near match does not establish equal prominence. The omissions are concentrated in particular Korra books and the sources use different editorial conventions.

| Series | Book 1 | Book 2 | Book 3 | Book 4 |
|---|---:|---:|---:|---:|
| Aang | 20.48% | 12.61% | 13.28% | — |
| Korra | 19.57% | 15.28% | 13.62% | 14.59% |

Each lead has their largest observed word share in the first book. Show independent trajectories with missing chapters marked, a denominator and a source note. The percentages describe pooled words, not average episode shares, popularity or development. Exact-label coverage excludes variant and group speakers. Retest after reviewing aliases and replacing incomplete chapters.

Aang is the stronger starting point for exploratory vocabulary and episode themes given the second-source agreement. For Korra, restrict exploration to screened chapters and explicitly flag the missing first half of Beginnings. Retain the historical reveal experience below as context. Defer dialogue networks and emotion curves until scene boundaries and human validation are available.

## What the metadata shows

[Reproducible coverage table](../data/public/coverage.csv) · [Sources and licence](../data/public/README.md)

| Series and book | Episodes | Median synopsis tokens | Episodes with a name match | Episodes with a place or polity match |
|---|---:|---:|---:|---:|
| ATLA Water | 20 | 88.5 | 20 | 10 |
| ATLA Earth | 20 | 68.5 | 20 | 13 |
| ATLA Fire | 21 | 53 | 21 | 7 |
| LOK Air | 12 | 14 | 11 | 2 |
| LOK Spirits | 14 | 15 | 14 | 3 |
| LOK Change | 13 | 14 | 11 | 2 |
| LOK Balance | 13 | 18 | 13 | 9 |

The Aang summaries contain 4,206 whitespace tokens across 61 episodes. Korra has 801 across 52. Their respective episode medians are 67 and 15. Even the shortest ATLA book median exceeds the longest LOK book median. A model trained on these descriptions could learn differences in editorial detail instead of story content. Restrict synopsis NLP to search and review assistance.

At least one character name matched in 61/61 ATLA and 49/52 LOK summaries. Three unmatched LOK chapters need manual review. A retrospective reference to Zaheer in Balance 1 illustrates why a match cannot establish an appearance. Place matches cluster in Balance (9/13 versus 7/39 across earlier Korra books). This is a property of the descriptions and matching vocabulary, insufficient evidence for a change in travel or setting.

The earlier [evidence snapshot](data_quality_report.md) contains 100 selected character IDs, 11 event anchors and 17 role annotations across ten episodes. All 93 book-level appearance claims lack attached references. Most underlying Wikidata statements also lack references. These are research leads, not an exhaustive character census.

## Recommended experiences in priority order

1. **When the past comes to light.** Connect [official timeline](https://www.avatarstudiosofficial.com/timeline/) anchors to the episodes that reveal them. Start with Kyoshi and Chin in Earth 5, Roku and Sozin in Fire 6, and Wan and Vaatu in Spirits 7–8. Separate chronology from reveal order. Leave unknown dates blank.
2. **Seven-book journey.** Use the validated 20/20/21 and 12/14/13/13 chapter structures as navigation. Offer selected independently written and sourced turning points. Keep uncoded episodes visible without inventing interpretations.
3. **Selected character and ability connections.** Show individually corroborated relationships, mentorship and bending evidence with sources, period and confidence. Do not infer missing abilities or turn family links into conversational edges.

Before extending the study, check vocabulary and sensitivity against the [validation protocol](nlp_methodology.md). Reconsider topic modelling only after evaluating both sources' coverage. Defer emotion curves and inferred interaction networks. No frontend is included in this phase.
