# Discover Your Avatar Identity

## Recommendation

Pilot 20 core questions with up to five follow-ups, evidence-aware scoring and an explicit no-match state. Fixed 25 performed better on top-five recovery in both synthetic splits. Adaptive runs averaged about 22 prompts and improved on fixed 20 in some measures. The case for adaptivity is a shorter exploration of the unresolved dimensions, with no demonstrated accuracy advantage over fixed 25. Legacy 14 is an important control because it was stronger on contiguous-episode recovery.

## Coverage and question design

The [final personality research](personality_echoes_final.md) remains intact, including the 50 characters, 87 book profiles, 51 series profiles, 282 observations, reviewed parallels and development summaries. The archived report described 16 dimensions, while its JSON has 15. The adaptive dataset preserves those 15 and adds perspective-taking. The new dimension asks whether the observed choice starts from one's own account or seeks to understand how someone else sees the situation. It differs from compassion, which codes whom the action protects. The overlay codes 19 existing observations across 13 characters, four with repeated evidence. No new scenes were added.

The export consolidates complete-series data into one dossier per character. Toph's qualifying books across both generations contribute to one dossier. Observations are averaged within episode, then book, with the books weighted equally. Book-specific tendencies and their evidence remain available. Forty-nine dossiers can qualify. Shiro Shinobi has two coded traits, so the quiz abstains from representing him as a full match. Candidates need two evidenced episodes and at least five dimensions shared with a respondent. Poorly observed dimensions are never filled with zeros.

The [authored question bank](../scripts/evidence/adaptive_quiz_bank.psv) contains 48 short prompts, three per dimension. The 20 core questions cover all 16 dimensions, including second items for care, flexibility, duty and conflict resolution. Each option maps to one of −1, −.35, +.35 and +1, with the order varied across questions. The respondent can skip outside the four choices. Some answers explicitly prioritize a motivation and supply a label for use in explanations. These are not direct character votes. Each user trait averages answered choices, preserves the original answer IDs, and flags when choices point in both directions. Radar axes have signed tendencies, anchor labels, response counts and null for missing information.

## Scoring and adaptivity

The policy uses Manhattan distance over shared axes, weighted by the square root of capped episode support. Mixed user responses count less. Agreement shrinks toward .5 when support is thin. This is a penalty on weak evidence and not an assignment of neutral traits where evidence is absent. The results require 12 scored answers and eight observed respondent dimensions. Scores and thresholds are internal heuristics, not clinically calibrated percentages.

After all core questions are offered, consider close leading candidates, including exact ties at the shortlist boundary. Forecast a four-option distribution for each candidate from its documented trait. Compare disagreement among those distributions with their average uncertainty. The selector discounts an item when evidence is sparse or its dimension has already been probed. It asks the highest-information unused question and recomputes after the answer. It stops when remaining prompts cannot meet the response requirement, one candidate is distinct, overlapping traits offer little information, or five follow-ups have been issued. Identical candidate dossiers do not produce a manufactured discriminating question.

The engine tests weighted Manhattan, weighted RMS, cosine, dimension-family weights, unweighted distance, support alone and an additive motivation variant. With fixed 20 on odd/even episodes, top-three expected hits were 11 with evidence weighting, 7.63 with weighted Manhattan, 6.63 with RMS, cosine or family weighting, two with evidence volume alone and nine with the motivation variant. The motivation variant gained one top-five hit in that split but lost two top-three hits. Keep motivations separate from the ranking and state that the character's motive is an interpretation.

## Result explanations

The result generator offers up to five candidates in close-score bands. If the boundary would cut a band in half, it shows fewer and reports the tie. A leading band with more than five profiles yields ambiguity. Each result is traceable to the respondent's actual choice labels, coded tendencies, episode observations and relevant inferred motives. It contrasts tendencies when the evidence supports a meaningful difference. Fourth and fifth cards use shorter cues. Per-candidate ranges show how the position changes when a shared trait is removed, with counts of usable checks. The summary names distinct traits illustrated by up to three different characters.

[Two five-result examples and two incomplete or ambiguous examples](../data/public/personality_adaptive_examples.json) are executable synthetic fixtures rather than representative respondents.

| Synthetic run | Result bands | Example explanation |
|---|---|---|
| 20 core, no useful follow-up | Tonraq first. Zhu Li, Mai, Earth King Kuei and Lin Beifong share the next band. | Giving up a ferry seat and staying with a learner support the concern parallel with Tonraq. Choosing only a guided shortcut contrasts with his willingness to take personal risks. Taking responsibility for an independent approach connects with Zhu Li sabotaging Kuvira's weapon while appearing to cooperate. |
| 20 core and four follow-ups | Meelo first, Zuko second, then Eska, Jet and Zhao in a shared band. | Correcting blame immediately and expressing a reaction before pausing point toward a quick response. Meelo's response to criticism of his self-portrait illustrates the comparison. Zuko's infiltration of Zhao's stronghold illustrates appetite for personal risk. Shared recognition is a separate suggestion and does not transfer either character's wider motives to the visitor. |

## Held-out tests

Two global splits remove the same episodes for every character before building the reference dossiers. The odd/even split interleaves chapters. The contiguous split tests first versus second halves within each book. Both directions are evaluated. The prototype answers are created only from held-out episodes. Unknown responses are skipped, so issued-item counts differ from scored answers. The archived 14-question method is rerun on these folds with its original directional-answer rule. This comparison is distinct from the earlier 19-case benchmark. Exact ties receive fractional expected recovery credit. Rows include abstentions and character identities absent from the reference fold.

| Split and model | Cases scored | Top one | Top three | Top five | Cases with shown result / source shown | Mean prompts |
|---|---:|---:|---:|---:|---:|---:|
| Odd/even, legacy 14 | 36 / 65 | 3.83 | 8.40 | 11.73 | 19 / 4 | 14.00 |
| Odd/even, fixed 20 | 21 / 65 | 5.00 | 11.00 | 12.00 | 21 / 11 | 20.00 |
| Odd/even, fixed 25 | 23 / 65 | 4.00 | 11.00 | 14.00 | 23 / 12 | 25.00 |
| Odd/even, adaptive | 22 / 65 | 4.00 | 11.00 | 13.00 | 22 / 12 | 21.98 |
| Contiguous, legacy 14 | 41 / 66 | 0.44 | 7.00 | 10.97 | 22 / 4 | 14.00 |
| Contiguous, fixed 20 | 14 / 66 | 1.00 | 4.00 | 4.00 | 14 / 2 | 20.00 |
| Contiguous, fixed 25 | 22 / 66 | 0.00 | 6.00 | 7.00 | 22 / 5 | 25.00 |
| Contiguous, adaptive | 19 / 66 | 0.00 | 5.00 | 6.00 | 19 / 3 | 21.76 |

Uniform random expected top-one, top-three and top-five totals were 1.41/4.22/7.04 on odd/even and 1.31/3.92/6.53 on contiguous. Ranking only by the number of observed episodes returned 2/6/10 in both. Adaptive improved top-three recovery for one contiguous case and none of the odd/even cases receiving follow-ups. Fixed 25 gave stronger top-five coverage, and legacy 14 remained the strongest on contiguous top five. Relative to fixed 20, adaptive showed one additional correct source in each split. A stricter adaptive start gate, which would not ask follow-ups when the core had insufficient answers, reduced coverage.

### Robustness, redundancy and bias

For odd/even cases with an initial displayed adaptive result, reversing one answer preserved at least one candidate in 273 of 291 trials and preserved the first-listed candidate in 161. Removing an answer preserved candidate overlap in 254 of 291 trials and the first listed in 235. Nine flips and 37 removals caused abstention. The issued questions were held fixed in those tests. Answer key ordering and option-display ordering did not change the result in tested cases.

Adaptive lists covered 24 distinct characters in odd/even and 21 in contiguous. Aang and Korra occupied 15 of 85 odd/even slots and eight of 65 contiguous slots. In odd/even the source appeared for one of 40 cases with two or three held-out episodes and 11 of 25 cases with at least four. Contiguous counts were zero of 36 and three of 30. This is a marked evidence-coverage skew. The shrinkage prevents sparse profiles ranking solely on a few perfect agreements, but the cost is more abstentions and lower representation for lightly observed characters.

Care and independence are coded for 43 characters each, while ambition is coded for 10, forgiveness for 11 and perspective-taking for 13. Descriptive correlations on jointly observed dossiers include care versus conflict response at .81 across 29, and flexibility versus perspective-taking at .79 across 11. The latter sample is small and affected by scene selection. The family-weighted method did not improve recovery. Report question redundancy and desirability as playtesting questions, since synthetic answers derive from shared traits and cannot validate whether real people interpret the items differently.

## Human playtesting

Recruit 8–12 volunteers with different levels of familiarity. Randomly assign adaptive and fixed 25, and rotate legacy 14 as a control when a second session is possible. Record completion time, comprehension, skips, frustration and whether any choice is too obviously desirable. Ask participants to explain the difference they see between nearby response options. After the reveal, ask which part of each explanation fits their reasoning, whether the episode example follows from it and whether a no-result state felt reasonable. Do not use a favorite character as ground truth.

Repeat a paraphrased subset after a short delay to check consistency. Compare satisfaction, dropout and repeated candidate distribution across arms. Have two separate reviewers code a balanced set of unreviewed observation notes or scenes without seeing the scores. Measure coding agreement and repeat evaluation on genuinely new adjudicated evidence before making accuracy claims.

## Reproduce

From the root run:

```sh
node scripts/adaptive/build.mjs
node scripts/adaptive/validate.mjs
node scripts/adaptive/examples.mjs
node --test tests/test_adaptive_quiz.mjs
PYTHONPATH=scripts .venv/bin/python -m unittest discover -s tests
```

The [bank and dossiers](../data/public/personality_adaptive.json), [validation diagnostics](../data/public/personality_adaptive_validation.json), and [example outcomes](../data/public/personality_adaptive_examples.json) are static. The reusable [scoring module](../scripts/adaptive/model.mjs) is pure JavaScript with no runtime I/O, backend calls or response storage. Exports include original episode paraphrases, profile features and synthetic fixtures. The build does not read private transcript files.
