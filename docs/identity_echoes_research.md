# Echoes of Identity research

## Eligibility and sources

The local study uses the screened 113-episode corpus described in the [Phase 4 report](phase4_report.md) and the approved [Echoes audit](echoes_across_generations.md). Appa/TidyTuesday supplies Aang-era dialogue. projectATLA and five pinned Avatar Wiki recoveries supply Korra-era dialogue. Series and transcription source are largely confounded. Substantial episode coverage does not certify verbatim completeness or accurate attribution.

Join resolved speaker IDs to the 261 Character Chronicles profiles. Hold out group, review and ambiguous rows and known recaps. For each speaker keep episode samples of at least 30 attributed words to avoid very short appearances dominating equal-episode rates. The working gates are 1,200 retained words across six episodes for a complete series, or 600 across four episodes for a book. The book floor supports the 600-token sensitivity budget. The series floor asks for more evidence over a longer interval. They are operational gates rather than guarantees of reliable rankings.

| Scope | Lenient | Working | Strict |
|---|---:|---:|---:|
| Aang series | 12 | 8 | 7 |
| Water | 7 | 6 | 6 |
| Earth | 10 | 9 | 7 |
| Fire | 11 | 8 | 7 |
| Korra series | 22 | 18 | 14 |
| Air | 10 | 9 | 8 |
| Spirits | 12 | 10 | 9 |
| Change | 13 | 11 | 10 |
| Balance | 14 | 13 | 9 |

Lenient uses 1,000 words/five episodes for series and 500/three for books. Strict uses 1,500/eight and 800/five. The working cohort has 92 profiles across 36 unique characters. The complete-series cohorts contain 26 unique characters. A character can qualify in an individual book without qualifying for their whole series. A book switch changes the evidence used for language measures and does not date the existing character attributes or relationships.

## Separate evidence for each comparison

**Dialogue vocabulary.** Use sublinear TF-IDF and cosine for descriptive candidate retrieval. Fit document frequency on eligible complete-series profiles so repeated book samples do not drive weights. Require a term in at least three series profiles and at most 70% of them. Filter common vocabulary and many names. Recalculate using all recognized roster-name tokens removed, then with IDF turned off. The stricter filter may remove words that are also ordinary vocabulary. The cosine describes overlap in the retained words and is best shown as a score on a 0–1 scale rather than a percentage match.

**Stability.** Draw 24 episode resamples per profile and compare 600 words sampled without replacement from each resample using strict TF-IDF. If the resampled token total is too low, draw from the full profile for that replicate. The export includes the 10th and 90th percentiles of the equal-budget comparisons, and directional top-three frequencies within each exact target scope. These ranges describe scores at a lower token budget, not confidence intervals around the full-profile cosine. Top-three frequencies exclude the same canonical identity. A whole-universe explorer can use one complete-series entry per identity, showing each match's tested scope and avoiding comparisons between nested slices of the same dialogue. Rank support currently refers to exact destination scopes, not a global combined candidate pool. The episode bootstrap does not remove source bias, storyline dependence or shared scene context. Same-character book-to-book comparisons are valid descriptive contrasts, while a book against its own series shares evidence.

**Communication and thematic vocabulary.** Compare selected function-word families and existing validated dictionary categories using per-1,000-word rates averaged across eligible episodes. Exact matches omit contractions and miss context. These are interpretable side-by-side descriptors, not inputs to a composite personality or topic-similarity score.

**Character attributes and network.** The roster contains 168 known nation values, 89 nonempty affiliation fields, 103 populated bending classifications beyond Unknown and 38 named special abilities. The 345 documented ties touch 184 characters. For structured comparisons, show exact shared attributes and known differences by field. Set intersection and Jaccard are suitable within a normalized field such as bending. Preserve missing and unknown values, and retain affiliation labels rather than assuming different free-text labels are equivalent. For relationships, show typed counts and optional overlap of normalized bond-type distributions, computed by summing the smaller share for each type. This describes the curated record, not how socially similar characters are. For example Aang/Korra and Zuko/Mako both have about .70 bond-type overlap, with degrees 40/25 and 25/9 respectively. Nearly equal proportions conceal very different coverage. Do not combine lexical, canon and network values or treat missing ties as evidence of absence.

## Representative checks

| Candidate or comparison | Observed result | Interpretation |
|---|---|---|
| Aang and Korra | Cosine .503. From Korra's side, Katara .508 and Sokka .504 are also close. Aang reaches the ATLA top three in 14/24 equal-budget draws. | Both Avatars share four bending elements. Korra uses more spirit words, 6.42 versus 2.37 per 1,000. The nearly tied lexical scores do not justify crowning a single counterpart. |
| Zuko and Mako | Cosine .347. They share firebending, with lightning redirection recorded for Zuko and generation for Mako. | Zuko uses more family terms, 21.68 versus 3.54 per 1,000. Canonical common ground does not make them strong lexical neighbors. |
| Azula and Kuvira | Cosine .213, strict .211. | Their observed vocabulary has different concentrations. Azula uses more family words, 13.18 versus 2.41, and Kuvira more power terms, 8.55 versus 2.25. A generic antagonist label should not determine the ranking. |
| Mako and Sokka | Cosine .440, strict .439; Sokka reaches Mako's ATLA top three in 17/24 draws. | Unexpected candidate that survives both vocabulary filters. Their recorded abilities differ, so it is useful as an invitation to compare dialogue rather than as a claim of interchangeable narrative roles. |
| Zuko across books | Water's closest full-series ATLA candidate is Sokka at .285, narrowly ahead of Katara at .284. Earth favors Iroh at .294 and Iroh reaches its top three in 21/24 draws. Fire has a near tie between Sokka and Aang at .446 each and their order reverses under strict filtering. | Iroh as an Earth candidate fits their shared exile context, which can itself drive language overlap. Zuko's family vocabulary falls from 30.24 per 1,000 in Water to 13.20 in Fire while trust rises from .73 to 3.55. These direct changes are clearer than most rank changes. |

Spot checks use the approved identities, documented connections, differences in known abilities, and measured category rates. They provide context and failure examples, not a human-labelled similarity benchmark. Words such as power and control can refer to bending or government. Book-specific profiles primarily describe speech in the scenes measured.

## Export and presentation

[identity_echoes.json](../data/public/identity_echoes.json) contains profile IDs, scopes, support counts, fixed-category rates and compact pair score arrays. It contains no speaker lines, quotations, token lists, fitted feature vectors, or restricted source files. Regenerate from the project root with `PYTHONPATH=scripts .venv/bin/python scripts/identity_echoes.py`. The existing [episode research](echoes_across_generations.md), source manifests and [publication limitations](dialogue_decision.md) still apply.

For Echoes of Identity, center the selected portrait and present a few evidence-backed candidates with their scope, support and relevant shared or differing measures. Group near ties and explicitly flag unstable or small candidate sets. For Compare Your Characters, allow independent character and book selections against the eligible roster and show dialogue, documented attributes and relationships as separate perspectives. Preserve Threads of Destiny as the third gateway when the frontend redesign is approved.

## Implemented interface

Echoes of Identity uses one candidate per identity in the all-character view. A complete-series profile takes precedence over a book profile, otherwise the eligible book with the most words represents that identity. Exact-book filters rank profiles in the selected book. The opposite-generation filter uses the complete series on the other side. Close-score groups span at most 0.01 cosine and are a presentation rule rather than a statistical tie test. The all-character view has no combined-pool resampling estimate. Match details disclose that limitation and show available evidence for the exact-scope views.

Compare Your Characters can select book profiles independently, including two books for the same character. It displays numeric language rates in paired bars that are scaled within each metric and flags the shared evidence when comparing a book with its containing series. The interface offers separate canonical abilities, affiliations and relationship counts without computing an overall score. Following a Character Chronicles link opens the selected profile and preserves both comparison selections on return. Threads of Destiny retains the same standalone vocabulary aggregate and heatmap.
