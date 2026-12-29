# Phase 4 · Whose voice carries the story?

29 December 2026 · Animated ATLA and LOK only. [Compact analytical data](../data/public/analysis.json) · [Field guide](../data/public/README.md) · [Model diagnostics](../data/processed/model_checks.json) · [Resampling checks](../data/processed/contrasts.json)

**All 113 episodes now have substantial speaker-labelled material.** The strongest experiences are the shifts in Zuko's and Tenzin's dialogue shares and the vocabulary links between episodes. The data cannot tell us how popular a character is or reliably describe their emotional state.

## Recovery and provenance

A single public Avatar Wiki MediaWiki API query returned five revisions. The HTML terms and robots pages returned 403 during access checks. No challenge was bypassed. The public API and its site licence metadata responded successfully. Each article had three tables. The first held only the opening recap, the second contained episode dialogue and directions, and the final table was ancillary material. This layout plausibly explains the old one-row records. The specific cause of the original scraper failure is unconfirmed.

| Episode | Source revision | Spoken rows including opening | Words | Stage rows set aside |
|---|---|---:|---:|---:|
| Spirits 7 · Beginnings, Part 1 | [3063138](https://avatar.fandom.com/wiki/Transcript:Beginnings,_Part_1?oldid=3063138) | 171 | 1,741 | 48 |
| Spirits 10 · A New Spiritual Age | [3040711](https://avatar.fandom.com/wiki/Transcript:A_New_Spiritual_Age?oldid=3040711) | 126 | 1,908 | 30 |
| Spirits 11 · Night of a Thousand Stars | [3040719](https://avatar.fandom.com/wiki/Transcript:Night_of_a_Thousand_Stars?oldid=3040719) | 158 | 2,245 | 48 |
| Change 1 · A Breath of Fresh Air | [3043544](https://avatar.fandom.com/wiki/Transcript:A_Breath_of_Fresh_Air?oldid=3043544) | 179 | 2,468 | 37 |
| Balance 4 · The Calling | [3040520](https://avatar.fandom.com/wiki/Transcript:The_Calling?oldid=3040520) | 190 | 2,260 | 40 |

Each page title matched the TVmaze-derived episode key. All five opening records matched the old token sequences. Replacing the original five once added 819 rows and 10,622 words to the observed corpus, or 824 rows and 10,948 words to the previously screened corpus. All five pages have a community help marker. Transcript fidelity, speaker assignments and missing lines have not been independently checked against audiovisual masters. Coverage means substantial text for every episode, not a verbatim guarantee.

[Recovery manifest](../data/phase4_sources.json) records exact revision IDs, source pages, timestamps and hashes. [Previous inputs](../data/dialogue_sources.json) document Avery Robbins' Appa via TidyTuesday and BrunoBVR/projectATLA. Credit Avatar Wiki contributors via the revision and history links. The wiki reports CC BY-SA for eligible contributions. The prior [limitations](dialogue_decision.md) on underlying script rights remain. API access and private processing do not settle publication rights. No transcript, sequential text or line-level score appears in the aggregate file. No deployment has taken place.

## Corpus and identity review

| Book | Episodes | Rows | Words | Distinct normalized labels | Candidate IDs | Lead word share | Mean episode share |
|---|---:|---:|---:|---:|---:|---:|---:|
| Water | 20 | 3,498 | 37,800 | 127 | 24 | 20.48% | 20.59% |
| Earth | 20 | 3,186 | 37,082 | 168 | 26 | 12.61% | 12.24% |
| Fire | 21 | 3,308 | 40,407 | 153 | 35 | 13.28% | 13.08% |
| **ATLA** | **61** | **9,992** | **115,289** | **366** | **45** | **15.42%** | **15.27%** |
| Air | 12 | 1,913 | 23,827 | 112 | 22 | 19.57% | 18.94% |
| Spirits | 14 | 2,281 | 28,629 | 135 | 29 | 14.02% | 13.89% |
| Change | 13 | 2,168 | 27,535 | 121 | 37 | 15.00% | 14.44% |
| Balance | 13 | 2,082 | 29,932 | 110 | 37 | 14.31% | 15.28% |
| **LOK** | **52** | **8,444** | **109,923** | **371** | **53** | **15.54%** | **15.54%** |

18,436 rows and 225,212 word tokens. Unicode letter runs with internal hyphens and apostrophes count as words. The analysis retains group speech, narration and legitimate repeats in total volume. Speaker labels are not unique individuals. Word shares pool all retained words, while episode means give every episode equal weight.

Mapped 8,243 ATLA rows (82.5%) and 7,357 LOK rows (87.1%) to provisional IDs. The remainder includes 34 and 37 group rows respectively. No joint line was credited in full to multiple speakers. Young versions of Zuko, Azula and others were joined to their character, while stage actors remained separate. The earlier Lee alias produced 17 questionable Zuko assignments in Zuko Alone. These are withheld. Wu is resolved separately by series. Iroh assignments distinguish the two generations using episode context and remain provisional. Nine unsuffixed Baatar rows remain ambiguous. No independently labelled evaluation set exists. Mapping rates measure coverage, not accuracy.

## Which changes survive scrutiny?

* **Zuko's voice expands in Fire.** From 4.43% in Earth to 14.37% in Fire, a gain of 9.94 percentage points. Resampling episodes gives a 95% sensitivity interval of +4.06 to +16.18 points. His share in Fire exceeds Aang's 13.28% in the observed text. This does not establish a difference in screen time.
* **Tenzin recedes in Balance.** His share falls from 10.11% in Air to 2.80% in Balance. The estimated decline spans 2.88–11.58 points under episode resampling. This supports a shift in who speaks. It does not by itself explain the shift.
* **Aang and Korra both speak most proportionally in Book One.** Aang's first-to-last decline spans 1.68–12.37 points. Korra's spans −2.14 to +11.92, so her apparent decline is sensitive to which chapters are included. The two series totals are close. Removing the five recovered chapters changes Korra's share from 15.54% to 15.70%. Excluding only the known five recaps and the two long ATLA opening Katara records gives series shares of 15.59% and 15.46% respectively. This is a limited sensitivity check, not universal narration removal.
* **Rows and words can tell different stories.** Sokka has 1,639 rows against Aang's 1,797 but 18,221 words against 17,782. Bolin has 721 rows against Mako's 818 but 10,138 words against 8,877. Neither small share difference survives the resampling check (Sokka minus Aang −2.86 to +3.73 points, Bolin minus Mako −0.84 to +3.13). Use a measure toggle, not a definitive ranking.

These are exploratory descriptions of a finite corpus. For each contrast, 4,000 episode bootstrap draws resample numerator and denominator jointly, pairing speakers within episodes and sampling different books separately. Book-level lead intervals use 2,000 draws. Resampling measures dependence on episode mix. It does not correct source errors, account for serial dependence or support population-level causal claims. No confirmatory multiple-testing claims are made.

## Vocabulary, concepts and language patterns

Expected distinct words in 200 draws without replacement (hypergeometric rarefaction) controls sample size. Mean episode scores are 134.40 for ATLA and 135.07 for LOK. This small difference offers little basis for a series ranking. Character scores use pooled character text. Sokka averages 139.81 versus Aang's 134.41, and Bolin 138.37 versus Mako's 135.36. Names, settings and subject matter influence these measures. They do not measure intelligence or writing quality.

For distinctive vocabulary, compare each character's token rate to the rest of the same series. Rank positive log rate ratios divided by the approximate Poisson standard error. Require at least ten uses by the speaker, five elsewhere and a score above 1.96. Remove common function words and many roster names. Show at most four isolated words. This is a descriptive filter, not a significance test. Examples include Sokka's plan and eclipse, Toph's feet and rock, Mako's police, and Tenzin's training and airbenders. Character rows per episode and punctuation depend on transcription practice. A question mark is a formatting observation, not proof of uncertainty.

### Six concept dictionaries per 1,000 words

| Book | Family | Spirits | Conflict | Learning | Power | Trust |
|---|---:|---:|---:|---:|---:|---:|
| Water | 5.61 | 1.72 | 2.94 | 3.02 | 1.40 | 1.69 |
| Earth | 5.18 | 0.43 | 3.56 | 1.78 | 1.73 | 2.35 |
| Fire | 5.94 | 0.87 | 3.51 | 2.50 | 1.39 | 2.33 |
| Air | 6.34 | 0.59 | 1.93 | 2.60 | 1.51 | 2.56 |
| Spirits | 7.93 | 9.08 | 4.47 | 2.03 | 1.99 | 1.99 |
| Change | 6.43 | 1.49 | 1.60 | 1.60 | 1.63 | 2.03 |
| Balance | 4.18 | 2.87 | 3.71 | 1.70 | 3.11 | 1.84 |

Spirit vocabulary occurs in all 14 Spirits episodes. Its rate remains 9.03 without the identified recaps. Family terms occur in 60/61 ATLA and 51/52 LOK chapters. Power vocabulary peaks in Balance, but control and power can describe bending as well as government. The [exact dictionaries](../scripts/analysis4.py) are analyst-selected English word sets. They measure literal mentions, miss synonyms and negation, and should not be labelled as verified thematic importance.

## Episode similarity and topic validation

Episode-level TF-IDF uses 3,044 alphabetical features, sublinear term frequency, a minimum of three episodes and a maximum document frequency of 75%. Common words and many character names are removed. Cosine similarity estimates lexical overlap. It does not infer character interaction or plot causality.

* Beginnings Parts 1 and 2 are the strongest within-series pair (0.3972). The recovered chapter's proximity is a useful sanity check.
* City of Walls and Secrets and The Earth Queen lead the cross-series links (0.2265). The Blind Bandit and A Leaf in the Wind (0.2150) share competition vocabulary. The Spirit World and The Southern Lights (0.2152) share solstice and spirit vocabulary.
* Removing identified openings and all Shiro Shinobi lines while retaining the fitted vocabulary and IDF preserves 110/113 within-series and 104/113 cross-series nearest neighbors. This tests dependence on the announcer, including genuine commentary. Low absolute scores and incidental shared words make these suggestions for exploration.
* Truncated SVD at 25 dimensions retains about 31% of variance and 63% of full-space top-five neighbors. Two axes retain only 10% of neighbors. Use full-space links rather than interpreting distances in a flat map.

Nonnegative matrix factorization was fitted at three resolutions. Each run matches components to the reference fit by maximum total cosine similarity using the Hungarian algorithm. Five new seeds assess optimizer sensitivity. Eight 90-episode subsets without replacement test corpus sensitivity with the vocabulary held fixed.

| Components | Mean seed agreement | Mean subset agreement | Weakest component subset mean |
|---:|---:|---:|---:|
| 5 | 1.00 | 0.93 | 0.88 |
| 8 | 0.84 | 0.84 | 0.65 |
| 12 | 0.91 | 0.85 | 0.51 |

The five-component fit is most stable. Inspection of leading words and four high-weight episodes per component gives a coherent spirit/portal cluster and a Republic City competition/Equalist cluster. Another mixes water, village and generic social vocabulary. The leading examples separate strongly by series and book. Treat the components as searchable lexical clusters, not a universal narrative taxonomy. No independent fan ratings or topic labels were available.

## Why sentiment stays out

VADER mean row polarity across books was +0.07, +0.08, +0.07 for ATLA and +0.10, +0.08, +0.09, +0.10 for LOK. On original rows with a single direction of selected positive or negative stage cues, ATLA produced 319 agreeing, 152 opposite and 253 neutral scores. LOK produced 200 agreeing, 113 opposite and 150 neutral. Agreement including neutral failures is 44.1% and 43.2%. The absolute compound threshold was 0.05. This check uses the original source rows and excludes the new wiki context. Stage cues can describe someone other than the speaker, laughter can be hostile, and polarity is not emotion. This is a diagnostic, not accuracy against human labels. Do not publish emotion arcs or interpret small changes in book means.

## Recommended experiences

1. **Voices through the books.** Move along a seven-book path, switching between word share and speaking rows. Feature Zuko and Tenzin, show episode sensitivity and leave suppressed profiles unranked.
2. **Echoes across generations.** Select an episode and follow one within-series and one cross-series link. Use a few isolated shared terms and an original written explanation. Prioritize links stable under the narrator check.
3. **A journey into the Spirit World.** Tie the recovered Wan chapters to the official historical timeline. Show the Spirits vocabulary peak and episode breadth, with editorial context on what the dictionary misses.
4. **Character language portraits.** Pair the existing profiles with equal-volume vocabulary scores and distinctive terms. Separate observed language from personality. Defer interaction graphs until reliable scene and addressee evidence exists.

No interface, publication or deployment was created.
