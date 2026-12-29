# Phase 3 · Analytical protocol

> **Historical snapshot.** The [Phase 4 report](../docs/phase4_report.md) and [aggregate JSON](../data/public/analysis.json) supersede earlier dialogue coverage and analytical totals.

## Current local run

Run from the project root with Python 3.13 and requests. The seven pinned files already exist locally. scripts/fetch_local.py retrieves missing inputs only. Use normal Python with assertions enabled. Run `python3 scripts/local_study.py` to repeat the private audit. Each run creates another owner-only audit directory. Never upload its contents. The raw manifest is checked before processing. Static pickletools opcode inspection reads only the pinned Korra object's string memo and little-endian numeric arrays. No unpickling, remote code or notebook execution. The decoder rejects a changed Korra hash.

The driver builds source-specific maps, calls dialogue.run for all three inputs and records row-level flags, normalized tables and QA privately. The Aang comparator never contributes additional speech. Source record numbers and hashes preserve provenance. Inputs are channelled into a common episode ID, record, speaker label, candidate ID, status, words, repeat flag and text schema.

Use TidyTuesday character_words, translating its NA scene convention, or projectATLA script after removing square-bracket spans. Omit empty labels and stage-only text. Count Unicode letter sequences with internal apostrophes or hyphens. Normalize names with NFKC, case folding, whitespace and terminal colon cleanup. Series-aware candidate mappings cover Bumi, Kya, ATLA Iroh and Kuei, and LOK Lin, Suyin, Opal, Wu and Hiroshi. Do not infer that every name denotes one person. Recompute distinct counts per scope. Exclude only the five identified one-row episodes from screened totals. The lead measure uses exact normalized Aang or Korra labels divided by all screened words, including unresolved labels. It excludes joint or alternative labels from the numerator.

scripts/phase3.py rebuilds the separate synopsis aggregates. The local study creates only count-based exports outside private storage and a source manifest. Tests run with `PYTHONPATH=scripts python3 -m unittest discover -s tests`.

### Optional manual adjudication after this automated run

The prior standalone CSV command below supports future separately permitted inputs. Its manual review stage has not been applied to the current totals. Use an external private working directory for adjudication.

1. Prepare a UTF-8 mapping CSV with columns book,chapter,episode_id covering the complete expected series. Include mappings for absent chapters. Use exact source values and verify multipart titles. Use a pilot-only input if permission is limited. Distinguish out-of-sample mappings from unexpected missing files in the register.
2. Run `python3 scripts/dialogue.py INPUT.csv MAP.csv SOURCE_PERMISSION_ID --rights-cleared --private-dir EXTERNAL_DIR`. Use Appa-derived book_num,chapter_num,character,character_words or projectATLA Book,ep_number,Character,script. Never append the scene table to spoken rows. Each run writes a new input-hash directory and records file and map hashes. Use separate output roots for revisions. Treat CSV text as untrusted.
3. Review review.csv privately. Source and record number preserve order. Normalize Unicode, spacing, apostrophes and case for alias lookup. Shared names such as Iroh or Bumi require context. Group lines, unmatched speakers, stage descriptions, parentheticals, bracket problems, missing values, cross-series conflicts and possible repeats need adjudication. Exact repeated text within an episode and speaker is a flag only. Keep intentional repetition. Check raw text when stage removal is uncertain. Correct parsing upstream and rebuild before accepting mis-segmented speech.
4. Supply a private decisions CSV with record,decision,speaker_id,review_sha256. One row per record. Use the SHA-256 of review.csv in each row. Valid decisions are speech, stage, duplicate, exclude and unresolved. Speech requires a reviewed ID from the expanded series roster. Leave uncertain identities unresolved. Record reasons and reviewer separately. Run `python3 scripts/review_totals.py EXTERNAL_DIR/INPUT_SHA256 DECISIONS.csv`. It verifies alignment and produces private reviewed_totals.csv by episode, book and series. Counts include accepted individual speech only. Unresolved rows and missing coverage must accompany any interpretation. Empty counts indicate no accepted evidence. Distinct IDs are recomputed per scope. Words use Unicode letter runs allowing internal apostrophes and hyphens. Report dialogue turns separately because transcript segmentation varies.
5. No automated release of these totals. Perform a separate rights, small-cell and reconstruction review before designing future public exports.

## Validation design

Start with the first and last episodes of all seven books if authorised (14 episodes). Review Earth 10 and 15 separately for known extraction differences. Compare opening, middle and closing material with authorised reference evidence. Log missing, extra, split, merged and misattributed turns, narration, flashbacks, recaps and group utterances. Check samples of apparent matches as well as flagged rows. Measure attribution agreement among checked turns and coverage among reference turns with per-series denominators. Use an independent second reviewer for ambiguous cases. Distinguish unreviewed material from verified absence.

Compare the two Aang sources by episode, ordered speaker and locally normalized text. Inspect disagreements, avoid treating shared transcription errors as independent evidence and do not extend Aang's error rates to Korra. Require a complete crosswalk, documented exceptions, reviewed nonempty speech and comparable exclusion rules before full-series claims.

## Analytical gates

| Technique | Measurement and limit |
|---|---|
| Prominence | Compare share of accepted words alongside share of turns, attribution coverage and episode distributions. Frequency cannot establish popularity, agency or screen time |
| Vocabulary | Rates per 1,000 accepted words and matched token budgets for diversity. Recheck after removal of recaps, names and repeated formulae |
| Development | Use sourced decisions and consequences as anchors. Language changes are contextual evidence, insufficient on their own to establish growth |
| Themes | Start with independently coded themes. Compare a simple lexical baseline and exploratory topic models by episode. Test seed stability and hold out whole episodes. Keep topic terms private pending review |
| Emotion | Defer automated trajectories until human labels distinguish irony, speaker stance and scene tone. Validate by series. Polarity cannot establish emotional state |
| Interaction | Require reliable scene boundaries and addressees. Adjacent speakers and co-mentions alone do not establish directed edges |
| Cross-series | Show each book separately, use within-series episode progress, and compare both episode-weighted and pooled token rates. Check sensitivity to missing chapters and different line splitting. No conclusions if source effects dominate |
