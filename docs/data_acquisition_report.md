# Phase 2 acquisition · 29 December 2026

> **Phase 3 supersedes earlier scope decisions.** Both animated series are included. See [current validation and permissions](dialogue_validation_report.md).


**Acquired licensed metadata for both shows. Held back dialogue.** The [Phase 1 audit](data_source_audit.md) and [feasibility report](project_feasibility.md) remain unchanged.

13 cached requests, 1,674,520 decoded response bytes, seven exports totalling 115,640 bytes. [Manifest with exact queries, revisions and hashes](../data/provenance.json) · [Commands and attribution](../data/README.md) · [Dictionary](data_dictionary.md).

## Rights decisions

| Source | Local processing | Public redistribution | Aggregate publication |
|---|---|---|---|
| [TVmaze API](https://www.tvmaze.com/api#licensing) | Selected episode and cast metadata obtained | Adapted tables under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), credit and mark changes | Credit source, apply ShareAlike where output is adapted material |
| [Wikidata structured data](https://www.wikidata.org/wiki/Wikidata:Licensing) | CC0 statements obtained | Structured facts reusable, retain provenance | Permitted within CC0 scope |
| [projectATLA](https://github.com/BrunoBVR/projectATLA) | No full acquisition. GitHub licence field still null. No verified script permission | Withhold both series and pickles | Unresolved. Review input rights and proposed output separately |
| [Appa](https://github.com/averyrobbins1/appa) and [TidyTuesday](https://github.com/rfordatascience/tidytuesday/tree/main/data/2020/2020-08-11) | Only prior schema and count evidence used | No dialogue, descriptions or IMDb ratings copied | Unresolved for derived script results |
| [Avatar Wiki](https://www.fandom.com/licensing), Last Airbender API, Kaggle character scrape and K location list | No bulk acquisition. Community content, scraper code, images and underlying expression have different provenance | Withhold pending item-specific rights and attribution review | Unassessed, no reliance on scraped values |

The [GitHub default](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository) and compiler licence cannot supply missing rightsholder permissions. Under the [Australian Copyright Act](https://www.legislation.gov.au/C1968A00063/latest/text), research fair dealing depends on circumstances. A portfolio, copying entire scripts and commercial availability warrant specific review. No conclusion that private copying is automatically allowed. Establish lawful access, terms and permission or applicable exception first. If cleared, assess whether released tables, filters or combinations could reproduce substantial expression. No transcripts, images, scene text or dialogue-derived exports included.

## Acquisition choices and remaining searches

TVmaze shows 555 and 178 supply regular chapters and voice credits. Wikidata Q11572 and Q18790 independently confirm series totals. Start with P674, then supplement using a bounded P1080 universe query for selected names and places plus Hiroshi Sato from a related entity. Require relevant evidence for scope. Removed Kiyi and Kuzon from exports for insufficient direct series evidence. The final selection is intentionally partial. No Seven Havens series or episode acquisition. Metadata caches are ignored and can include incidental cross-continuity statements on shared entities. No adaptation-specific branch was imported as a series.

Repeated [Kaggle](https://www.kaggle.com/api/v1/datasets/list?search=legend%20of%20korra) and [Hugging Face](https://huggingface.co/api/datasets?search=legend%20of%20korra) catalogue searches for “legend of korra” and “korra dialogue”. Kaggle surfaced the mixed comics character file already audited. Hugging Face returned empty lists for those terms. Further repository searches found no verified cleared paired transcript replacement. Wikidata name searches did not identify reliable matches for Naga or Gran Gran, or a structured war chronology. Harmonic Convergence returned an episode, insufficient evidence for a historical event record. These searches are bounded.

Use a plain authorised export of both shows if obtainable. Confirm compiler and underlying rights separately. Keep restricted inputs outside public version control. The optional importer handles both known CSV layouts without loading pickle. No messages were sent to rights holders.

## Phase 2B update · 29 December 2026

**Decision.** No sufficiently documented paired script licence was located. The 14-episode transcript pilot was not run. A separate synopsis coverage check ran for the planned six ATLA and eight LOK chapters and the full 113-episode catalogue. No new scripts, subtitles, artwork or clips were acquired. The original snapshot is retained. Use [Phase 2B exports](../data/processed/phase2b) and [manifest](../data/phase2b.json) alongside it.

### Bounded dialogue search

| Lead | Result and decision |
|---|---|
| [Kaggle](https://www.kaggle.com/api/v1/datasets/list?search=korra%20transcript) | No matches on “korra transcript”. Prior A-only copies include a probable projectATLA duplicate. No independent paired source identified |
| [Hugging Face search](https://huggingface.co/api/datasets?search=airbender) | Six hits. Inspected [one image dataset](https://huggingface.co/datasets/lumenggan/avatar-the-last-airbender), its [tagged version](https://huggingface.co/datasets/lumenggan/avatar-the-last-airbender-tagged) and [another image repository](https://huggingface.co/datasets/sdfbdgbn/avatar-the-last-airbender). No usable scripts in those cards |
| [TV Dialogue](https://huggingface.co/datasets/sedthh/tv_dialogue/blob/main/README.md) | Distinguishes dialogue collections from scene-rich scripts. No paired Avatar listing verified. MIT tag does not settle underlying rights |
| [GitHub](https://github.com/BrunoBVR/projectATLA) | Indexed search again surfaced projectATLA, with speaker and episode fields but no verified scene ID or rights grant. Direct search API returned 403. No repeated attempts |
| [Zenodo search](https://zenodo.org/search?q=%22legend%20of%20korra%22) and [Amon discourse study](https://jba.stba-jia.ac.id/jba/article/view/153) | No reusable paired corpus established. Zenodo API probe was inconclusive. A study of selected speech does not license a corpus |

No result establishes permission for local script processing, republication or script-derived public analytics. This is a bounded negative finding. [Paramount licensing](https://www.paramount.com/paramount-media-networks-clip-licensing) is a possible routing contact for permission questions, not a script licence. No contact made. Confirm rights in the transcription and underlying work separately, including retention, text mining and publication. Review statutory grounds with qualified advice before relying on [Australian research fair dealing](https://www.legislation.gov.au/C1968A00063/latest/text). No paid route used.

### Acquired alternatives and boundaries

* [TVmaze ATLA](https://api.tvmaze.com/shows/555/episodes) and [LOK](https://api.tvmaze.com/shows/178/episodes) supply descriptions for every episode under the [API licence](https://www.tvmaze.com/api#licensing). Kept summaries in ignored local caches only, extracted counts, entity candidates and selected evidence. Retain attribution and ShareAlike for published adaptations. These editorial descriptions are unsuitable as a proxy for dialogue.
* [Wikidata](https://www.wikidata.org/wiki/Wikidata:Licensing) P1441 claims were joined to seven season IDs using P527/P1545. A reverse lookup did not yield useful additional named individuals. A bounded season-plus-ordinal query for episode matches returned no rows. No inference from position or episode titles alone.
* [Avatar Studios timeline](https://www.avatarstudiosofficial.com/timeline/) provided official episode and book anchors, Avatar eras and selected corroboration. Only concise factual annotations, no copied timeline prose, graphics or map. No general licence inferred.
* [Character reference](https://en.wikipedia.org/wiki/List_of_Avatar:_The_Last_Airbender_characters) supplied individually reviewed secondary leads including named spirits, relatives, Red Lotus members and political figures. Store the locator and link with each annotation. No bulk article extraction. Source links are live, not revision-pinned. Retain attribution to Wikipedia contributors and observe [CC BY-SA terms](https://en.wikipedia.org/wiki/Wikipedia:Copyrights) for adaptations. Verify secondary claims against episodes before treating them as confirmed. This is not a clearance of franchise content or an assertion that official source pages are open data.

The nine supplemental CSVs total 83,009 bytes. The manifest records evidence hashes and the Phase 2 manifest hash. The manual review files are inputs, not a claim that later web pages will be unchanged.
