# The Four Elements · Data source audit

> **Phase 3 supersedes earlier scope decisions.** Both animated series are included. See [current validation and permissions](dialogue_validation_report.md).


Checked 29 December 2026. A = animated Avatar: The Last Airbender (2005), K = The Legend of Korra. Only the seven books and relevant backstory count. Exclude adaptations, pilots, games, comics-only material, supplementary shows and Seven Havens.

**Finding.** There is a credible paired corpus candidate. Both title lists match the wiki after disambiguation. Neither the completeness of the spoken lines nor permission to copy them follows from that match. Start with episode metadata.

## What was verified

Anonymous GETs, repository trees, small episode indexes, category listings, headers and bounded file samples. No corpus was saved or executed. Sizes below are decimal, from file metadata or decoded response lengths, not compressed network traffic. Live counts can change. Unknown means unmeasured, never zero. Links target source pages and machine-readable requests. Pin revisions before reuse.

| Source | A / K coverage and scale | Reproducibility and public use |
|---|---|---|
| [TVmaze API](https://www.tvmaze.com/api) | 61 / 52 regular episodes measured | Best episode reference. Attribute and comply with ShareAlike for reused data |
| [Wikidata](https://www.wikidata.org/wiki/Wikidata:Licensing) | Both series, 29 / 35 character statements on series items | CC0 structured statements, useful for IDs, incomplete cast |
| [projectATLA](https://github.com/BrunoBVR/projectATLA) | 9,977 / 7,627 line-table index entries | Best matched NLP lead, unsafe serialization and unresolved rights |
| [Appa](https://github.com/averyrobbins1/appa) and [TidyTuesday](https://github.com/rfordatascience/tidytuesday/tree/main/data/2020/2020-08-11) | 13,385 A source rows, no K | One lineage. Convenient validation sample if cleared |
| [Avatar Wiki](https://avatar.fandom.com/wiki/Avatar_Wiki) | 61 / 52 matched transcript titles plus lore | Mutable primary fan compilation, verify each revision and rights layer |
| [Last Airbender API](https://github.com/paigeegorry/last-airbender-api) | Mixed, 497 documented | Discovery only, incomplete relationship fields |
| Kaggle and independent location list below | Mixed characters, A transcripts, K locations | Secondary leads, no verified independent paired dialogue corpus |

## Episode backbone

* TVmaze returned JSON arrays for [A 555](https://api.tvmaze.com/shows/555/episodes) (67,204 B, 20/20/21) and [K 178](https://api.tvmaze.com/shows/178/episodes) (37,234 B, 12/14/13/13). Use id, season, number, name, airdate, runtime and source URL. Keep multipart chapters separate. A title search selected live action 38753. Resolve by [A IMDb ID](https://api.tvmaze.com/lookup/shows?imdb=tt0417299) and [K IMDb ID](https://api.tvmaze.com/lookup/shows?imdb=tt1695360). Titles include variable chapter prefixes. Airdate is not story time. Keep summaries and images out. Preserve source links, changes and the [API licence](https://www.tvmaze.com/api#licensing) with any published adaptation. Review the scope of ShareAlike before combining datasets.
* Wikidata [A](https://www.wikidata.org/wiki/Q11572) and [K](https://www.wikidata.org/wiki/Q18790) returned [A claims](https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=claims&ids=Q11572) (159 kB) and [K claims](https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=claims&ids=Q18790) (82 kB) with a descriptive User-Agent. Special:EntityData JSON returned 403 in the initial probe. Read claims → property → mainsnak → datavalue, preserving rank, qualifiers and references. P1113 gives 61/52, P527 has 3/4 parts and P674 has 29/35 statements, not distinct verified speakers. [Korra character](https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=claims&ids=Q2536755) is a separate 31 kB entity. No episode-level completeness claim. Save revision IDs. CC0 does not cover linked artwork.

## Paired scripts and quality checks

[BrunoBVR/projectATLA tree](https://github.com/BrunoBVR/projectATLA/tree/699a23266d36c86124bf7d94e8353c3b4ff6c5cb/data). Inspected pandas pickle protocol 4 opcodes statically with pickletools, up to 4 kB per large file, plus tiny title indexes. Counts are serialized index dimensions, not audited usable rows. Never load external pickles with pickle.load, pandas.read_pickle or a repository notebook. Prefer an author-supplied plain export with documented permissions, or a permitted independent extraction.

| Object | A download · rows · bytes | K download · rows · bytes |
|---|---|---|
| Episode index | [ep_names](https://raw.githubusercontent.com/BrunoBVR/projectATLA/main/data/ep_names.data) · 61 · 2,529 | [korra_ep_names](https://raw.githubusercontent.com/BrunoBVR/projectATLA/main/data/korra_ep_names.data) · 52 · 2,084 |
| Script with descriptions | [df_atla](https://raw.githubusercontent.com/BrunoBVR/projectATLA/main/data/df_atla.data) · 13,369 · 2,246,842 | [df_atlk](https://raw.githubusercontent.com/BrunoBVR/projectATLA/main/data/df_atlk.data) · 9,695 · 1,608,368 |
| Lines | [df_lines](https://raw.githubusercontent.com/BrunoBVR/projectATLA/main/data/df_lines.data) · 9,977 · 1,596,370 | [df_lines_korra](https://raw.githubusercontent.com/BrunoBVR/projectATLA/main/data/df_lines_korra.data) · 7,627 · 1,322,486 |

Episode fields are Episode, ep_number, Book. Scripts have Character, script, ep_number, Book, total_number. Line tables add script_clean, polarity, subjectivity, word_count. Recompute measures consistently. Check numbering and order before joining. [A CSV](https://raw.githubusercontent.com/BrunoBVR/projectATLA/main/data/ATLA-episodes-scripts.csv) is 1,997,776 B with the five script columns and an initial blank speaker. No corresponding K CSV found in that tree. Dictionaries, line tables and app assets are alternate representations. GitHub reported no licence. [Default rights apply](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository) even before underlying TV rights are considered.

**Independent check of listing coverage.** Compare the two unique title vectors with [A category JSON](https://avatar.fandom.com/api.php?action=query&format=json&list=categorymembers&cmlimit=150&cmtitle=Category:Avatar:_The_Last_Airbender_episode_transcripts) and [K category JSON](https://avatar.fandom.com/api.php?action=query&format=json&list=categorymembers&cmlimit=150&cmtitle=Category:The_Legend_of_Korra_episode_transcripts). A returned 93 members (6,937 B), K 110 (8,056 B). Respectively 90 and 106 were in namespace 116. Remove Transcript prefix, lowercase and retain ASCII alphanumerics. Exact matches were 59/61 and 50/52. Resolve only Jet, Lake Laogai, The Revelation and Harmonic Convergence with the wiki's trailing “(episode)”. All 113 now match. Exclude commentary and unmatched extras. This is a shared wiki lineage, not independent confirmation of transcription accuracy.

[Page info sample](https://avatar.fandom.com/api.php?action=query&format=json&prop=info&titles=Transcript:Welcome_to_Republic_City%7CTranscript:The_Last_Stand%7CTranscript:The_Boy_in_the_Iceberg) returned pageid, title, lastrevid and length (about 39–45 kB for K finale and A premiere). [HTML sample](https://avatar.fandom.com/wiki/Transcript:Welcome_to_Republic_City) returned 403. [Revision request example](https://avatar.fandom.com/api.php?action=query&format=json&prop=revisions&revids=3044929&rvprop=ids%7Ccontent&rvslots=main) is a template, not tested for body access. No bulk access assumed.

## A-only comparison

[Appa documentation](https://github.com/averyrobbins1/appa/blob/master/man/appa.Rd) reports 13,385 × 12, [R data](https://raw.githubusercontent.com/averyrobbins1/appa/master/data/appa.rda) 780,175 B, commit c7ce69d14cb0ef8962de8798ebb79db18316247b. [Package metadata](https://github.com/averyrobbins1/appa/blob/master/DESCRIPTION) declares MIT. [TidyTuesday conversion](https://github.com/rfordatascience/tidytuesday/blob/main/data/2020/2020-08-11/readme.md) splits this into two reachable CSVs.

* [avatar.csv](https://raw.githubusercontent.com/rfordatascience/tidytuesday/main/data/2020/2020-08-11/avatar.csv) 3,661,874 B, expected 13,385 rows from the conversion. Verified id, book, book_num, chapter, chapter_num, character, full_text, character_words, writer, director, imdb_rating.
* [scene_description.csv](https://raw.githubusercontent.com/rfordatascience/tidytuesday/main/data/2020/2020-08-11/scene_description.csv) 358,453 B, id and scene_description. Count unknown. Unnested non-null descriptions can multiply lines on join. Keep separate. Do not count full_text and character_words together.

A 16-row difference from projectATLA's script index warrants reconciliation, not a missing-line estimate. These are wiki derivatives. The TidyTuesday repository CC0 label, package MIT and included IMDb ratings do not establish downstream rights to all contents.

## Characters, places and history

* [Live character JSON](https://last-airbender-api.fly.dev/api/v1/characters) returned 20 objects in 5,067 B including Bolin, Kuruk and collective labels. [Page 25](https://last-airbender-api.fly.dev/api/v1/characters?page=25) returned 17 in 4,121 B, consistent with 497 documented, not a unique-person census. [Old endpoint](https://last-airbender-api.herokuapp.com/api/v1/characters) returned 404. Sample keys include _id, name, allies, enemies, affiliation, photoUrl. Free-text groups, sparse lists, no observed episode validity or reliable bending classification. Absence of an edge is unknown. Repository MIT does not clear images or imported data. No guaranteed stable snapshot.
* [Korra location project](https://github.com/iwaykul/Legend-of-Korra-Data-Vis) has a reachable [text list](https://raw.githubusercontent.com/iwaykul/Legend-of-Korra-Data-Vis/master/location_by_episode.txt) of 52 lines, 2,458 B. Episode ordinal followed by comma-separated labels, mixing city, venue and moving objects. No verified coordinates, timestamps, exhaustiveness or matching A series. No repository licence found. Use as a lead only.
* Wiki JSON category probes below use pageid, ns, title. Each count includes direct members only, sometimes subcategories. Follow continuation only if authorised. These are discovery indexes across continuities, not verified facts. Pages require individual sourcing, disambiguation and manual coding.

| Category download | Observed members / approximate size | Limitation |
|---|---|---|
| [Characters](https://avatar.fandom.com/api.php?action=query&format=json&list=categorymembers&cmlimit=150&cmtitle=Category:Characters) | 150 sampled / 6.9 kB | Pilot and Netflix variants |
| [Avatars](https://avatar.fandom.com/api.php?action=query&format=json&list=categorymembers&cmlimit=150&cmtitle=Category:Avatars) | 18 / 0.85 kB | Not 18 distinct incarnations |
| [Bending arts](https://avatar.fandom.com/api.php?action=query&format=json&list=categorymembers&cmlimit=150&cmtitle=Category:Bending_arts) | 13 / 0.75 kB | No person-by-episode mastery table |
| [Locations](https://avatar.fandom.com/api.php?action=query&format=json&list=categorymembers&cmlimit=150&cmtitle=Category:Locations) | 150 sampled / 8 kB | No common spatial reference |
| [Events](https://avatar.fandom.com/api.php?action=query&format=json&list=categorymembers&cmlimit=150&cmtitle=Category:Events) | 109 / 6.8 kB | No consistent dates or causal edges |

## Other leads

Kaggle public metadata and file lists responded. Sizes are uncompressed catalogue values. Archive links are acquisition candidates only, login requirements, row counts and exact column headers remain untested. Licences below are uploader labels.

| Catalogue and archive | Inventory and decision |
|---|---|
| [Uurdilber](https://www.kaggle.com/datasets/uurdilber/avatar-universe-character-dataset-atlalokcomics) · [download](https://www.kaggle.com/api/v1/datasets/download/uurdilber/avatar-universe-character-dataset-atlalokcomics) | A/K plus comics, avatar_characters_data.csv 231 kB, empty README. Describes aliases, nationality, affiliations, allies, enemies, succession, appearances and voice cast. Wiki scrape, BY-SA 4.0 claimed. Verify attribution chain, missingness and continuity before use |
| [Brunovr](https://www.kaggle.com/datasets/brunovr/avatar-the-last-airbender-complete-transcript) · [download](https://www.kaggle.com/api/v1/datasets/download/brunovr/avatar-the-last-airbender-complete-transcript) | A, same filename and byte count as projectATLA CSV. Probable duplicate, no hash comparison. CC0 claim does not clear scripts |
| [Ekrembayar](https://www.kaggle.com/datasets/ekrembayar/avatar-the-last-air-bender) · [download](https://www.kaggle.com/api/v1/datasets/download/ekrembayar/avatar-the-last-air-bender) | A, four CSVs for avatar, scenes, series names and avatar_data, 4.36 MB. Possible Appa overlap, licence unknown |
| [Gomesfernandes](https://www.kaggle.com/datasets/gomesfernandes/avatar-the-last-airbender-transcripts-subtitles) · [download](https://www.kaggle.com/api/v1/datasets/download/gomesfernandes/avatar-the-last-airbender-transcripts-subtitles) | A, episode CSVs, 737 kB. BY-SA 3.0 claimed. Speaker alignment and chapter completeness unverified |

[Hugging Face search](https://huggingface.co/api/datasets?search=korra), Kaggle and GitHub searches did not establish a second rights-cleared K line dataset. This is not proof of absence. Generic subtitles need edition, language, timing, speaker and rights checks. [Iroh quote API repository](https://github.com/Alondono97/thedragonofthe.rest) lists a [1,419 B text file](https://raw.githubusercontent.com/Alondono97/thedragonofthe.rest/HEAD/lib/the_dragon_of_the_rest/quotes.txt), count unknown, both series claimed. Selection bias and quote rights rule it out.

## Rights and release boundaries

[Wiki site information](https://avatar.fandom.com/api.php?action=query&meta=siteinfo&siprop=rightsinfo&format=json) returned CC-BY-SA without a version. Check [Fandom licensing](https://www.fandom.com/licensing), [reuse guidance](https://support.fandom.com/hc/en-us/articles/360035075654-I-want-to-reuse-text-or-images-from-a-Fandom-wiki) and [terms](https://www.fandom.com/terms-of-use) at acquisition. Record contributor history, revision, licence version, exceptions, modifications and attribution for any reused original community material. Automated access terms remain unresolved. Respect blocks and rate limits. Community licensing does not establish permission for underlying dialogue, frames, artwork, maps or audio.

For an Australian starting point see the [Copyright Act 1968](https://www.legislation.gov.au/C1968A00063/latest/text), especially ss 14, 40 and 103C, and [Attorney-General guidance](https://www.ag.gov.au/rights-and-protections/copyright/copyright-basics). Research or study fair dealing is fact-specific. Consider purpose, nature, availability at an ordinary commercial price, market effect and amount/substantiality. Whole-series copying for a public portfolio needs separate assessment from private study. Do not assume an automatic text-mining exception, a universal safe percentage or that lawful viewing authorises extraction. Confirm jurisdiction, source terms and permission or applicable exception before copying. Seek qualified advice if relying on an exception.

Non-expressive counts and independently written analysis can reduce publication risk. They do not cure unauthorised acquisition. Review release files independently for substantial expression, reconstructability, database obligations and attribution. Keep raw data, caches, examples, line sequences, rare phrases, concordances, embeddings and trained text generators out of public artifacts. No public transcript lookup. Publish methodology and permitted aggregates only after review. Without a lawful input path, use metadata and original, evidence-linked human annotations.
