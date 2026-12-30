# Phase 4 · Analytical data contract

Use [analysis.json](analysis.json) for the current 113-episode corpus. Earlier CSVs below are historical. All exports remain local review candidates. Do not deploy private resources. The analytical object contains no transcript strings, text sequences, embeddings or line records.

| Array | Grain and fields |
|---|---|
| books | Nine records. ATLA and LOK are pooled series summaries. The other seven scopes use SERIES-Bnn. Episodes, rows, words, normalized labels, mapped rows, distinct candidate IDs and group rows describe coverage. lead_pct is pooled protagonist word share, episode_mean equally weights chapters, lo/hi are bootstrap sensitivity bounds, without_recovered and intro_sensitivity are alternate shares. lex200 averages the episode vocabulary metric. Six concept fields give hits per 1,000 tokens, suffix _episodes counts chapters with a hit, _trim excludes selected openings |
| characters | 145 scope–ID profiles. Join id to phase2b/characters.csv. Keep series and individual books separate. Each has at least 30 rows, 200 words and three episodes. pct is share of all words in scope. lex200 is expected unique words drawn from 200 tokens. question_pct counts rows containing a question mark. terms is an optional list of isolated distinctive words for series profiles with 100+ rows. Missing profiles are not evidence of silence |
| episodes | 113 records keyed by episode, join to episodes.csv episode_id for labels. Includes total rows, words, lead_pct, lex200 and recovered flag |
| neighbors | 226 directed suggestions. One same-series and one cross-series match per episode. source and target are episode keys. cosine is lexical similarity, robust indicates an unchanged closest match after narrator/opening sensitivity testing. terms are isolated high-contribution words. Reciprocal links are possible |
| topics | Five unlabeled lexical clusters. Five high-weight terms and four episode examples per cluster. No emotions, plot categories or causal relationships are implied |

All percentages use 0–100. Cosines use 0–1 for these nonnegative features. Suppressed values should remain absent. Display visible source and uncertainty notes. [Methodology and interpretation](../../docs/phase4_report.md).

Recovered text credits Avatar Wiki contributors via the five [revision links](../../docs/phase4_report.md) and [source manifest](../phase4_sources.json). The wiki reports CC BY-SA for eligible contributions. Earlier sources and limitations are listed below. Do not assume clearance for scripts or artwork.

## Historical exports

### Coverage aggregates · both series

Source metadata from [TVmaze](https://www.tvmaze.com/api#licensing) for [Avatar](https://api.tvmaze.com/shows/555/episodes) and [Korra](https://api.tvmaze.com/shows/178/episodes), adapted under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Keep this credit, change notice and licence link with reuse. Names and place matching used [Wikidata](https://www.wikidata.org/wiki/Wikidata:Licensing) structured data and the [Phase 2B reference annotations](../README.md). No endorsement implied.

coverage.csv groups 29 December 2026 metadata by book and series. All denotes pooled episodes. Exclude those rows when summing books. summary_tokens counts whitespace-separated synopsis tokens after HTML removal. The median is across episodes. Name and place columns count episodes with at least one provisional name or place/polity match.

dialogue_aggregates.csv contains only counts and percentages. Observed measures use all labelled word-bearing entries. Screened excludes five Korra chapters with a single row each. Normalized labels count distinct strings. Candidate IDs are provisional roster matches. Mapped rows, repeat flags and lead statistics use screened data. Lead rows and words refer to the normalized protagonist label. lead_word_pct is its percentage of all screened words. Series totals pool chapters. Do not sum unique labels or IDs across books.

Dialogue sources are Avery Robbins' [Appa](https://github.com/averyrobbins1/appa) via [TidyTuesday](https://github.com/rfordatascience/tidytuesday/tree/main/data/2020/2020-08-11) and [BrunoBVR/projectATLA](https://github.com/BrunoBVR/projectATLA). The TVmaze licence above applies to the metadata adaptation. No additional rights in TV scripts are claimed. These files are staged locally for review only. No deployment or publication is authorised by this notice.

## Avatar Legacy

[Avatar Legacy research](../../docs/avatar_legacy_research.md) documents the sources, evidence boundaries and exhibition proposals for [the static research export](avatar_legacy.json). The Avatar Legacy exhibit uses this export for Avatar profiles, historical events and original scene-based wisdom. Generate or check the export offline with `python3 scripts/avatar_legacy.py` or `python3 scripts/avatar_legacy.py --check` from the repository root.
