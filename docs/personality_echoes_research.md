# Personality and character identity research

## Exact reader roster

The Voices uses the approved analytical export's character rows for each book, sorted by attributed words, with six visible per page. The build reads all rows before pagination and joins their canonical IDs to Character Chronicles. This yields **50 distinct characters**, **87 book profiles**, and **51 character-series profiles**. Toph has eligible rows in both series. Series profiles synthesize the evidence from the character's qualifying books only. They do not describe unreviewed appearances in other chapters or eras.

| Book | Roster | With at least two coded episodes |
|---|---:|---:|
| Water | 7 | 7 |
| Earth | 12 | 8 |
| Fire | 12 | 9 |
| Air | 9 | 5 |
| Spirits | 14 | 5 |
| Change | 15 | 4 |
| Balance | 18 | 8 |

The complete membership, display names, book assignments and evidence are in [the static export](../data/public/personality_echoes.json). This is the roster from The Voices rather than a full cast census. Ranking eligibility is evaluated separately from inclusion in the research.

## Evidence framework

The rubric codes decisions in context. It does not infer stable psychological traits, emotional diagnoses or moral worth. An episode event, an original interpretation and a proposed motivation label are stored separately. Motivations are analyst interpretations unless independently confirmed by a character's actions or explicit account. They remain descriptive and are excluded from the numerical score.

| Dimension | Observed ends | What remains outside the measure |
|---|---|---|
| Protective concern | Instrumental treatment ↔ behavior that protects others | Inferred inner empathy |
| Risk posture | Risk avoidance ↔ risk acceptance | Bravery as a moral judgment |
| Regulation | Reactive response ↔ deliberate restraint | Emotional intensity, disclosure or mental health |
| Agency | Deference ↔ self-directed action | Formal position and structural freedom |
| Adaptation | Holding course ↔ revising approach | General intelligence or a skill ranking |
| Conflict response | Coercion or escalation ↔ dialogue or restraint | Whether a decision was justified |

Leadership, loyalty, discipline and emotional openness can appear in the event notes and motivations. They are not separate numeric axes in this first rubric. Coding leadership from titles or emotional openness from isolated confessions would create misleading comparisons, and coding discipline twice would favor it in the similarity measure.

Each event contributes −1 or +1 for supported behavioral signals. An axis without observations is absent. A mean of zero represents offsetting evidence, not missing data. Book assignments use the episode's release book. Flashbacks are cited to the episode that presents them and should be read in that context rather than as a timestamp for internal change. Each axis links to the evidence rows used and identifies whether it has single-episode or multiple-episode support. Only the multi-episode tag reflects recurrence, and neither tag implies independent verification.

There are **134 coded character-episode observations**. The project chapter IDs and TVmaze episode links anchor every row. The writer's own paraphrases and interpretation notes are in the [evidence table](../scripts/evidence/personality.psv). Canon anchors include the original episodes, the [ATLA official episode guide](https://www.paramountplus.com/shows/avatar-the-last-airbender/episodes/3/) and the [Korra official episode guide](https://www.paramountplus.com/shows/the-legend-of-korra/episodes/). Episode-level spot checks include the [Guru and Crossroads](https://www.paramountplus.com/shows/video/1az1BzRKdS0aqq__WuUzq_PXHIQ8LhQQ/), [Boiling Rock](https://www.paramountplus.com/shows/video/JLFDdeO2BBb_An5Uxc0UjiTaFhegsOj7/), [Original Airbenders](https://www.paramountplus.com/shows/video/kL3tJBOWxgB58vwMBhJhIv9IQEn_ywhO/), [Operation Beifong](https://www.paramountplus.com/shows/video/GKp1CCWTZiwsD6bvTfoXwv2cg9bSTzmb/), and [The Last Stand](https://www.paramountplus.com/shows/video/cbBIvFrhoyHkLGthoALBz0V8MVatMk__/). Recaps supplement the short official summaries for details such as [Asami's visit to Hiroshi](https://animesuperhero.com/legend-korra-enemy-gates-episode-44-recap/) and [the siblings' search for Korra](https://www.themarysue.com/the-legend-of-korra-the-calling/). Eska's decision to release Bolin is in Darkness Falls according to the [scene index](https://sceneclip.com/the-legend-of-korra/s02e13-darkness-falls/15-bolin-tricks-eska-into-freeing-them/) and is anchored to [that episode](https://www.paramountplus.com/shows/video/7IsxOSZIVz43SmK6tJzVSDJGk6cS4nd4/). Provider listings sometimes combine chapters. Exported chapter IDs follow the project's existing 113-episode index.

AI-assisted coding is provisional. Official episode metadata verifies identity and placement. Short synopses do not independently corroborate every detailed action. A second reviewer and episode rewatch would be needed to verify the full ledger and measure coding agreement. A single narrow appearance, such as Shiro calling a match, supports a narrow observation about his work. It does not support a full personality assessment.

## Similarity and sensitivity

The offline prototype uses normalized absolute distance over observed shared axes, inverted to an agreement score. At least three common dimensions and at least two episode observations per profile are required. Missing dimensions are excluded. Book versus containing series comparisons for the same character are skipped because the same evidence would be counted twice. Distinct books for the same character can be compared when they meet the gate.

The export records equal weights, a grouped alternative that shares one dimension's influence between regulation and conflict response, a stricter comparison requiring multiple episodes on both sides for every shared axis, and the range when dropping one observation at a time. The omission check holds the three-axis requirement and can use a remaining single-scene profile to diagnose dependence. The range covers calculable results only, with lost results reported separately.

| Diagnostic | Result |
|---|---:|
| Pairs meeting the initial gate | 2,841 |
| At maximum agreement on their observed overlap | 1,193 |
| Pairs still calculable with three repeatedly evidenced axes on both sides | 178 |
| Pairs losing calculable overlap when at least one scene is omitted | 2,099 |
| Exact-scope searches with at least three eligible candidates | 703 |
| Searches with tied leaders | 519 |
| Searches whose leader set changes under grouped weights | 30 |
| Searches with no repeatedly evidenced candidate | 583 |

Maximum agreement can mean agreement on just three selected observations, and ties remain common even under stricter rules. The material favors dramatic acts of agency, protection and risk. The ledger has 98 self-directed versus three deferential signals and 70 risk-acceptance versus two risk-avoidance signals. These imbalances are evidence of sampling bias, not the population distribution of traits. Genre, narrative roles, exposure and the annotator's choice of turning points confound comparisons. The numerical outputs are research diagnostics. Do not show a percentage match or a default ranked leaderboard.

A next research pass should stratify by book, protagonist status, low-stakes versus crisis scenes and moments that challenge the expected characterization. Have two readers code counterexamples independently from definitions and reconcile disagreement. Evaluate axis agreement and the stability of candidate groups before exposing automated ranks.

## Story parallels and evolution

- **Earth-era Iroh and series Asami** reach maximum overlap on the four observed common axes, but lack a strict repeated-evidence comparison. Iroh treats a mugger as someone who can take a different path in *The Tales of Ba Sing Se*. Asami reopens contact with Hiroshi in *Enemy at the Gates*. Both choose conversation over retaliation. Iroh approaches a stranger as a mentor, while Asami is deciding whether to repair a relationship with her father. The parallel is contextual and limited.
- **Mai in Fire and Zhu Li in Balance** share a supported pattern of self-directed resistance within a hierarchy. Mai protects Zuko and his allies at the Boiling Rock at great personal cost. Zhu Li covertly sabotages the weapon and later demands an equal partnership with Varrick. Mai's rescue and Zhu Li's sabotage have different motives and tactics. Their score ties multiple other candidates and does not survive the strict support gate.
- **Azula in Fire and Kuvira in Balance** both use coercion under threat and show self-directed control. Azula aims at Katara when challenged in a duel, while Kuvira fires on the building holding Baatar Jr. to protect her campaign. Their objectives and relationships to the people endangered differ. This is a three-axis maximum-overlap result shared by other contenders, with no repeated-only score. It describes the selected actions, not their whole personalities.
- **Zuko across books** acts independently throughout. In Water he saves his crew but separately infiltrates Zhao's stronghold to keep his claim to the Avatar. In Earth he protects a family before siding with Azula in Ba Sing Se. In Fire he breaks with Ozai and shields Katara. The change in the purpose of his risk-taking is narratively clearer than changes in his nearest counterpart. Water and Fire produce many tied candidates and Earth lacks strict support for its matches.
- **Korra from Air to Balance** retains the willingness to act and take risks. Her Air evidence shows independent action and quick confrontation, alongside adaptability in the arena. In Balance she asks Zaheer for help and protects Kuvira from the spirit weapon. These are differences in how and when she responds, not a measured increase in compassion across every scene.
- **Varrick from Spirits to Balance** remains inventive and self-directed. The Spirits evidence centers on exploiting a business crisis. The Balance observations include resisting weapon production and changing his relationship with Zhu Li. The Spirits profile has only one scene in this ledger, so the change is an episode-backed editorial contrast without a pair score.

## Four future experiences

**Echoes of Identity.** Lead with curated story parallels and contrasting decisions. Let viewers filter by book or generation and open both supporting events. Offer related candidates only where there is evidence to explain them and present ties and sparse support openly.

**Personality DNA.** Allow independent scope selection. Use behavioral evidence on both sides of each axis, including contradicting observations and missing evidence. Distinguish motivations shared by the interpretations from motivations that diverge in context. Keep the label metaphorical and avoid numerical certainty.

**The Journey Within.** Use an episode-linked timeline of repeated dilemmas, such as whom to protect, whether to compromise and how to respond under pressure. Show changes in evidence and motive before attempting to show any change in nearest matches.

**Discover Your Avatar Identity.** Prototype 12 original scenarios, two per axis, with both options carrying a plausible benefit and cost. Randomize option order without changing the coding. Let users skip any question, require adequate overlapping responses and report two or three story echoes when the choices do not distinguish a single result. Offer one explanation, one difference and a link to the supporting moment for each result. Keep scoring local and avoid storing answers. Do not choose a canon character based on an unsupported interpretation or present a psychological diagnosis.

Suggested item blueprint for playtesting:

| Signal | First situation | Second situation |
|---|---|---|
| Protective concern | A project is almost complete when a stranger needs help. Choose between protecting the team's commitment or pausing to offer help. | Limited supplies must last for a journey. Choose between reserving the margin for the group or sharing it with a delayed traveler. |
| Risk posture | You can take an untested shortcut or a reliable route that might miss a deadline. | A rare invitation has no clear plan for returning. Choose between trying it now or waiting for a clearer plan. |
| Regulation | A teammate takes credit for your work in public. Choose between correcting the record immediately or speaking to them later. | A rehearsal goes badly just before opening. Choose between making quick changes or taking time to assess why. |
| Agency | Your group picks a plan you disagree with. Choose between working within it or proposing to take responsibility for a different route. | A mentor suggests a path that suits your strengths but not your curiosity. Choose between following their guidance or trying your own project. |
| Adaptation | New information conflicts with an itinerary people already agreed to. Choose between keeping the plan for predictability or revising it. | An experiment fails halfway through. Choose between repeating it more carefully or testing a different method. |
| Conflict response | Two groups need the same room. Choose between asking an organizer to enforce the booking or proposing a swap directly. | A member keeps breaking a shared rule. Choose between applying the agreed consequence now or meeting to renegotiate expectations. |

The items test prospective decisions in constrained settings, not the moral worth of either answer. They need playtesting for desirability bias, reading comprehension, restatement consistency and sensitivity to option order. The present character data is too sparse and skewed to release an automated quiz match. Prototype the experience first and measure outcome diversity and sensitivity before recommending a result rule.

## Reproduction

Run `.venv/bin/python scripts/personality.py` from the project root, then `PYTHONPATH=scripts .venv/bin/python -m unittest discover -s tests`. The build uses only static metadata and the original evidence table. It does not use raw dialogue or live services. The existing [vocabulary similarity study](identity_echoes_research.md) remains supplementary.
