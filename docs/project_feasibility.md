# The Four Elements · Phase 1 decision

> **Phase 3 supersedes earlier scope decisions.** Both animated series are included. See [current validation and permissions](dialogue_validation_report.md).


**Proceed with planning for both series. Hold full acquisition.** The [source audit](data_source_audit.md) supports a complete episode framework and a promising, conditional route to comparative NLP. There is no verified open, safe-to-load, redistribution-cleared paired script dataset. A balanced narrative study can still work without scripts.

## Coverage and confidence

| Series | Confirmed episode counts by book | Matched wiki titles | Candidate line index | Main gap |
|---|---|---|---|---|
| Aang | Water 20, Earth 20, Fire 21 | 61/61 | 9,977 | Different preprocessing across A sources |
| Korra | Air 12, Spirits 14, Change 13, Balance 13 | 52/52 | 7,627 | No equivalent plain CSV verified |

The counts represent different units. A wiki title is evidence of a page, an index entry is evidence of a row. Neither measures verified speech. The two series have different lengths and book structures. Keep both visible independently and report denominators. Never fill a missing episode with zero or substitute an A-only result for the combined project.

## Feature feasibility

| Experience | Decision | Evidence or work required |
|---|---|---|
| Seven-book episode journey | Supported | TVmaze numbering and Wikidata totals agree. Check source credits and multipart titles |
| Speaker focus and vocabulary over time | Conditional NLP pilot | Need lawful paired text, ordered lines, alias review and comparable cleaning. Speech share measures dialogue, not screen time |
| Recurring themes across generations | Conditional with manual validation | Define themes from reviewed evidence, check context, negation and ambiguous terms. Human annotations can stand alone |
| Character development | Manual with optional NLP | Cite turning points and choices by episode. Compare language around those moments. Sentiment is not character growth |
| Selected profiles and relationships | Manual | Verify identity, role, relationship type, direction, start/end and evidence. Co-occurrence alone cannot establish friendship |
| Four nations and selected locations | Manual | Separate origin, allegiance, residence and scene setting. Use original schematic work if later approved |
| Bending and specialised abilities | Manual | Build sourced hierarchy, distinguish demonstrated, mentioned and disputed skills. Allow multiple elements and unknowns |
| Previous Avatars and historical links | Manual | Limit to relevant backstory. Record event order separately from reveal episode and preserve uncertain dates |
| Exhaustive world map, movement paths, complete social graph | Defer | Unequal place coverage, no validated coordinates or complete time-resolved edges, map rights unresolved |
| Quote search, script downloads, voice clips, official stills | Defer | No established distribution rights |
| Personality prediction or automated emotional arcs | Defer | No validated labels, severe speaker and episode confounding |

## Recommended sequence after approval

1. **Start with provenance.** Retain series ID, book, chapter, canonical internal ID, source title, URL, revision or retrieval date, checksum, licence and permitted uses. Use separate source tables. Confirm the 113 unique keys and seven expected counts. Keep TVmaze attribution and terms attached. Avoid merging its descriptions into original writing.
2. **Resolve K first.** Establish an authorised source for both series. Prefer the same extraction process. Seek a safe plain export with provenance or permission for specific wiki revisions. A compiler's consent alone cannot grant third-party rights. If K fails, pause comparative text work. Keep all restricted inputs outside Git and synchronised folders. Exclude them from logs, notebook output and external NLP services.
3. **Test a matched sample before scaling.** Proposed pilot of first and last chapters per book, six A and eight K. Include a mid-book check where formats differ. Verify opening and closing coverage, line order, scene boundaries, alias collisions, combined speakers, narration, recaps, repeated intros, flashbacks and bracketed actions against authorised evidence. Record errors and exclusions by episode. Preserve speaker labels separately from canonical IDs. Do not silently remove deliberate repeated dialogue.
4. **Validate coverage across the full corpus only if cleared.** Require one reconciled transcript per key for complete-series claims. Report missing episodes, empty text, unknown speakers, duplicates and token counts by book. Investigate outliers and spot-check both high- and low-volume speakers. Compare A discrepancies against Appa on shared chapters without appending duplicate rows. Stop or narrow claims if gaps systematically affect either series.
5. **Test a compact narrative question.** One candidate is how the language of responsibility changes across each protagonist's journey. Write a coding guide with inclusion and exclusion criteria. Sample episodes from every book, manually tag local examples, independently double-code a subset where possible and review disagreements. Compare interpretable word families or TF-IDF with coded themes on held-out episodes, reporting precision and recall by series. Drop weak proxies. Separate protagonist speech from ensemble speech. Compare rates per 1,000 spoken tokens and episode-level distributions, with raw denominators and sensitivity to recaps. Align relative progress within books without implying equivalent plot events.
6. **Review publication separately.** Allowlist coarse counts, rates, uncertainty, independently written observations and cleared identifiers. Merge sparse cells and test whether filters or differences expose lines. Inspect generated files, repository history and browser payloads before release. Publish processing code, versioned manifests, exclusions and checks where permitted. Restricted inputs mean independent reproduction requires equivalent lawful access.

**Fallback.** Use the same seven-book structure with original episode-level tags for decisions, conflicts and consequences, linked to episode IDs and reviewer notes. Distinguish unknown from absent. Label this as human-coded narrative analysis. Postpone NLP until comparable, permitted inputs exist. No feature selection, frontend or deployment is implied by this recommendation.
