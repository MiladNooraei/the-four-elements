# Echoes Across Generations

## Corpus audit

The private Phase 4 corpus joins all 113 episode IDs in the TVmaze-derived metadata across seven books. Presence means that substantial speaker-labelled material survived the pipeline. It does not establish line-by-line completeness against the broadcasts.

| Series | Episodes | Spoken rows | Words | Words per episode range | Mapped word share | Repeated label and text rows |
|---|---:|---:|---:|---:|---:|---:|
| ATLA | 61 | 9,992 | 115,289 | 828–2,540 | 82.55% | 24 |
| LOK | 52 | 8,444 | 109,923 | 1,022–3,125 | 89.05% | 18 |

ATLA uses Appa via TidyTuesday. LOK uses projectATLA for 7,620 retained rows and five pinned Avatar Wiki revisions for 824. The [source manifest](../data/dialogue_sources.json), [recovery manifest](../data/phase4_sources.json) and [Phase 4 audit](phase4_report.md) record source URLs, versions, parser differences and recovery evidence. Stage directions and malformed input are handled upstream. Label and text repeats within an episode may be intentional and remain in the totals. Source and series are largely confounded. Rows can reflect different segmentation practices, so comparable statistics primarily use words and episode-level summaries. The known recap rule is targeted and does not identify every possible recap.

Identity spot checks found 17 ambiguous Lee rows withheld rather than assigned to Zuko, separate Wu IDs across series, two distinct Iroh identities in Korra based on episode context, and nine unassigned Baatar rows. Group lines are excluded from character measures. Review remains provisional without an independent speaker-labelled reference. The lower ATLA attribution coverage can bias concentration estimates in either direction.

## Methods, findings and recommended visualizations

### Two Worlds, Two Generations

The top three resolved speakers account for an average of **71.6% of mapped words per ATLA episode versus 60.2% in LOK**. The LOK minus ATLA difference spans −15.7 to −6.9 percentage points over episode bootstrap resamples, and −16.7 to −7.6 after omitting the five recoveries. This describes how attributed speech is distributed. Unmapped labels, source conventions and episode dependence limit any claim about authorial intent or ensemble size. Vocabulary rarefaction estimates 134.4 versus 135.1 distinct words in a 200-token sample. The resampling interval for the difference crosses zero. A split-screen sequence of episode distributions would show the concentration difference without repeating character rankings from the library.

### Emotional Journeys

VADER was run on individual retained rows after known recap removal, then pooled by episode both equally per row and weighted by word count. These approaches disagreed on polarity sign in **13 of 113 episodes**, with a median absolute difference of 0.043 compound points. The prior stage-cue check agrees with selected positive or negative cues on 319 of 724 ATLA rows and 200 of 463 LOK rows, including neutral predictions in the denominators. Cues can describe someone else or indicate hostile laughter. Sarcasm, negation across turns and fantasy terms remain failure modes, and the corpus has no independently annotated emotion labels. Episode and book scores are withheld from the export. Defer emotional trajectories until a representative contextual annotation study is available.

### Threads of Destiny

Six Phase 4 dictionaries supply literal mention counts. The export adds episode breadth and median episode rates per 1,000 words after the targeted recap exclusion, with a second median omitting the recovered episodes. Spirit words occur in **14 of 14 Spirits chapters**. The median is 10.49 mentions per 1,000 words and 9.16 after withholding recoveries. Use threads that can be followed across books and emphasize the difference between one concentrated chapter and a book-wide pattern. Words such as power or control can refer to bending or politics, so dictionary rates are insufficient for contextual theme labels.

The prior NMF seed and subsample diagnostics are included for comparison. Five topics produced a mean matched subsample cosine of .93 and weakest component mean of .88 versus .51 at twelve topics. Stability does not independently verify interpretation. Phase 8 adds breadth and recovery sensitivity, while the Phase 4 topic discovery remains exploratory and can reflect series-specific settings. The frontend can draw on the existing topic artifact where useful without repeating the library's topic presentation.

### Voices of the World

The export covers **19 roster-linked speakers** with sufficient observations. Rates of selected first-person, second-person, collective and contrast words use equal episode weight, require at least 2,000 pooled words and at least eight episodes with 30 attributed words, and include bootstrap intervals. Exact token matching misses contractions. For example Aang and Korra have overlapping intervals on first-person rates, so the point estimates offer weak grounds for a contrast. Show side-by-side language profiles and uncertainty, using the distinctive-word lists from Phase 4 sparingly rather than repeating prominence charts. Similar-looking linguistic profiles are descriptive and do not imply personality or influence. Character similarity rankings and new distinctive-term inventories are deferred.

### Parallel Destinies

Every episode has at least one cross-series candidate that placed in the opposite series' top five in at least three of four variants. These use sublinear unigram TF-IDF and cosine over the full corpus, known-recap removal, a stricter document-frequency cutoff and a 25-component latent semantic model. Variants share source text and vocabulary assumptions. Votes measure retrieval robustness rather than independent evidence. No embedding model or runtime service is needed.

Manual plot-context checks illustrate when the candidates work. *City of Walls and Secrets* and *The Earth Queen* both center on Ba Sing Se and the reach of its authorities. *The Blind Bandit* and *A Leaf in the Wind* use competitive bending as a setting for contrasting approaches to technique. *Remembrances* and *The Puppetmaster* also score strongly, but the former is retrospective and the latter focuses on Hama and bloodbending. That link is a weak story parallel and illustrates the need to review candidates before editorial use. Use paired episode cards with original context for reviewed matches and label the full list as lexical neighbors.

## Reproduction and publication

From the repo root, run `PYTHONPATH=scripts .venv/bin/python scripts/echoes.py` with the existing Phase 4 dependencies and private normalized input. Then run `PYTHONPATH=scripts .venv/bin/python -m unittest discover -s tests`. Episode-resampling intervals describe sensitivity to episode mix, with independent draws within each compared group. They do not correct transcription bias or serial dependence. The document volumes differ and episodes are the sampling units.

[echoes.json](../data/public/echoes.json) is a standalone static payload. It contains IDs, source identifiers, numeric summaries, dictionary labels and model diagnostics. It contains no quotations, token sequences, per-line scores, term vectors or private files. Underlying rights and source limitations are documented in the [dialogue decision](dialogue_decision.md). The export contract test verifies episode and character references and rejects free-text values.

## Earlier frontend prototype

The character-focused redesign supersedes the speaker-share and paired-episode views. The approved heatmap and the research on this page remain available. See the [identity research and implementation](identity_echoes_research.md).

Echoes is a lazy-loaded destination off Choose Your Path. It reuses the project's eras panorama, existing chapter-cover art, portraits and landscape illustrations. Episode cards use atmospheric project artwork as visual context. The three public experiences are Two Worlds, Two Generations, Threads of Destiny and Parallel Destinies. The validated language profiles remain in the static analytical export for future use.

Speaker share uses paired hero portraits and proportional rings. The episode explorer is optional and the vocabulary-diversity finding is in the Method panel. The heatmap uses fixed frequency bands across all books, with coverage shown separately for the selected cell. The Method panel provides the existing exploratory topic clusters. Reviewed narrative pairs open by default. Automated vocabulary matches are optional and their scores are shown in Method.

The library accepts an optional starting episode ID. The originating Echoes view stays mounted while visitors follow the link so returning preserves their selection.
