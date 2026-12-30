# Build Your Personality

Discover Your Avatar Identity now opens a three-stage build. Trait and action chips are based on the 16 existing behavioral dimensions. Values use established motivation labels, without requiring the visitor to interpret psychology terms. Some choices, such as adventure, have relatively little scene evidence and may add context without affecting a specific match. The public entrance and Personality DNA comparison are unchanged apart from the selector stacking fix. The earlier [questionnaire, scorer and validation](adaptive_personality_quiz.md) remain available in source and research.

The [chip catalog](../scripts/identity-builder/options.mjs) guides visitors toward three to six traits, three to six actions, and two to four values. The interface permits fewer, with stage minimums of two, two and one. Directions not selected are absent. Synonyms give an axis a single direction, and weight is tapered for related dimensions. If choices point both ways, the axis stays unresolved unless a follow-up separates the possibilities. The matching engine compares five or more common observed axes and enforces the two-episode eligibility floor. There are 49 potentially eligible dossiers, exactly as in the earlier instrument. Related values deduplicate against the same documented motive. A small weight capped at .02 can distinguish otherwise similar behavioral candidates with independently matched values. Behavioral evidence alone controls the supported-match label.

Up to three optional follow-ups reuse the prior question bank. They explore unused axes where closely ranked candidates vary and where more than one dossier supplies evidence. Already decisive axes are discounted. The flow stops on low information gain or the hard cap. A visitor may skip to the reveal. Selecting Back or Edit Choices preserves the chips while clearing follow-ups that would depend on those decisions.

The reveal groups close results, labels supported versus exploratory counterparts, and never splits a group to fill five portraits. Exploratory results still require the evidence eligibility floor, two concrete shared traits and sufficient observed behavioral agreement. Explanations cite the user's actual chips or follow-up words, plus the character's relevant decisions. The optional evidence drawer shows episode links. Traits with contradictory inputs and missing evidence do not become weak matches by default. All inputs are held in browser memory.

## Held-out comparison

The [validation export](../data/public/personality_builder_validation.json) uses the same globally withheld episodes and reference eligibility rules as the previous adaptive questionnaire. One split interleaves odd and even chapters. The other separates first and second halves within each book. Synthetic chip choices are inferred from held-out observed directions and motivation tags, never from the reference identity's scores. An unknown response does not count as a selection. The earlier instrument derives four-choice responses from the same held-out evidence. These are different response encodings for the same scene material. The results do not establish that asking people to self-select traits is more accurate.

Fractional expected hits use a shared rule for exact ties. The visible result column counts lists that include the held-out source character.

| Split and version | Top one | Top three | Top five | Source shown |
|---|---:|---:|---:|---:|
| Odd/even, previous questionnaire | 4 | 11 | 13 | 12 / 65 |
| Odd/even, chips only | 5 | 12 | 16 | 14 / 65 |
| Odd/even, chips with follow-ups | 7 | 12 | 16 | 14 / 65 |
| Contiguous, previous questionnaire | 0 | 5 | 6 | 3 / 66 |
| Contiguous, chips only | 0 | 8 | 14 | 7 / 66 |
| Contiguous, chips with follow-ups | 1 | 7 | 13 | 7 / 66 |

Follow-ups improved top one and left the number of source characters shown unchanged. They reduced top-three and top-five recovery in the contiguous split compared with chips alone. The behavior-only ranking earned top-five results of 17 and 12, compared with 16 and 13 for the values-aware ranking. Values are helpful for explanation. Their measurable ranking benefit is inconsistent. Retain optional follow-ups for clarification and continue to evaluate whether they improve a human session.

Removing one chip preserved at least one displayed result in 428 of 489 odd/even trials and 424 of 500 contiguous trials. It triggered abstention in 51 and 69 respectively. Reordering selected chips preserved the identity list and state in all 131 synthetic cases. A deterministic fixture returns two tied closest portraits and three tied next-closest portraits. The suite also covers sparse responses, contradictory selections, evidence references, genuine ties too large to fit, and the follow-up limit.

## Playtest and reproduction

The design target is one to two minutes. That timing is a goal, not a measured result. In the existing human playtest plan, compare the chip flow with the preserved situational quiz. Check whether people read the labels consistently, whether they recognize themselves in the explanation, how often contradictory chips feel context-specific, and whether follow-ups are useful enough to justify the extra effort. Record completion time, no-result rates and the distribution of characters shown. Human playtesting remains outstanding.

Run the static benchmark with `node scripts/identity-builder/validate.mjs` and run its tests with `node --test tests/test_identity_builder.mjs tests/test_adaptive_quiz.mjs`. The engine reads only the existing public profile and evidence data. Private dialogue and real respondent data are not exported.
