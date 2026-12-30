# Character personality matching research, second pass

## Coverage and research workflow

The Voices remains the authoritative roster. The second pass preserves its **50 unique characters**, **87 book profiles** and **51 series profiles**. Toph has series profiles in both generations. Evidence has grown from 134 to **271 curated observations**, a net addition of 137. All book profiles now draw on at least two distinct episodes. Counts below distinguish unique episodes per profile from ledger rows, since an episode can support more than one decision.

| Scope | Characters | Character-episode coverage | Profiles with three or more episodes |
|---|---:|---:|---:|
| Water | 7 | 28 | 7 |
| Earth | 12 | 39 | 8 |
| Fire | 12 | 40 | 10 |
| Air | 9 | 30 | 8 |
| Spirits | 14 | 37 | 6 |
| Change | 15 | 42 | 10 |
| Balance | 18 | 54 | 13 |
| ATLA series | 19 | 107 | 14 |
| LOK series | 32 | 163 | 24 |

Book profiles use only observations from that book. Series profiles aggregate the relevant book-level means for each dimension, giving each observed book equal weight rather than letting a dialogue-heavy book dominate. These are series-level summaries of the sections covered by the roster and ledger, not a complete inventory of a character's life. The series view should always expose its covered books and link to the underlying observations.

Research used the local chapter index and summaries, locally stored speaker-labelled transcripts for identity and targeted scene checks, Character Chronicles for canonical identity and relationship context, and episode guides and recaps for targeted cross-checks. The extra evidence covers 58 crisis scenes, 53 social scenes, 18 work scenes and 11 training scenes, including recoded legacy rows. Most inherited entries were not categorized in the first pass. Canonical actions, proposed interpretations and inferred motivations are separate fields. No transcript or transcript excerpts are included in the artifacts and the public-data build reads only metadata and the original hand-curated scene paraphrases.

## Anchors and aggregation

Each dimension is a deliberate contrast describing **behavior in evidence**, with −1 for the first anchor and +1 for the second. Intermediate profile values arise from mixed evidence. No score is assigned when there is none. Low risk-taking, little pursuit of recognition or withholding forgiveness are not treated as defects.

| Dimension | First anchor | Second anchor |
|---|---|---|
| Compassion | Treats people instrumentally | Acts to protect others |
| Risk posture | Preserves safety | Accepts personal risk |
| Emotional regulation | Acts reactively under emotion | Responds with deliberation |
| Independence | Defers a decision | Uses own judgment |
| Loyalty | Breaks or deprioritizes a commitment | Upholds commitment at a cost |
| Ambition | Limits or declines advancement | Seeks greater influence or achievement |
| Leadership | Follows or delegates direction | Organizes and guides others |
| Strategic thinking | Acts before checking or planning | Plans, tests or applies leverage |
| Adaptability | Holds course despite new information | Revises the approach |
| Playfulness | Sets levity aside | Uses humor, play or performance |
| Principle versus pragmatism | Accepts an instrumental compromise | Maintains a principle at a cost |
| Forgiveness | Withholds trust or seeks accountability | Reopens a connection after harm |
| Duty | Sets an obligation aside | Accepts responsibility at a cost |
| Recognition | Steps away from attention or status | Seeks credit, approval or status |
| Conflict resolution | Escalates or coerces | Seeks dialogue or de-escalation |

The Big Five provided a cross-check against coding only heroic or antagonistic actions. For instance, deliberation and duty touch on conscientiousness, while adaptation is related to openness. The rubric avoids importing a questionnaire meant for human respondents or equating public performance with extraversion. Recognition differs from ambition, duty from loyalty, and forgiveness from simply sparing someone. Low-end anchors require positive evidence of the corresponding choice. Silence, forced compliance and mere role occupancy are insufficient. Multiple observations in one episode are averaged before weighting episodes. Each score carries its episode count, book count, evidence pointers and a flag when opposite signals were coded. There are 67 profile-dimension records with opposing signals.

## Similarity and validation

The Python model measures observed behavioral agreement using absolute distance on shared axes. The primary confidence weight is the square root of the smaller count of supporting episodes, capped at three. Two alternatives give each related group of traits equal opportunity to influence the comparison or use RMS distance to penalize large differences more heavily. Further checks use only axes repeated in both profiles, omit one episode at a time, or remove every jointly referenced episode to check for common scene context. Missing axes are excluded, never filled with zero. No vocabulary features enter the model.

The exploratory gate requires two episodes on each side and three shared dimensions. A narrower recommendation band additionally requires five common axes, two repeatedly observed axes, no loss of coverage when dropping one episode, and a minimum .70 in both alternative metrics and the worst omission run. This is a presentation gate, not a statistical significance threshold. Within-scope scores near the top are grouped within .025, with broader support placed first in the group. The all-roster view uses one series profile per identity favoring greater coded episode coverage. The opposite-generation view uses the other complete-series cohort. Same-character book comparisons are supported, but a book is not compared to a containing series because of shared evidence.

| Check | Result |
|---|---:|
| Eligible pair comparisons | 8,111 |
| Comparisons retained under repeated-only axis coverage | 900 |
| Pairs losing coverage after at least one episode omission | 3,886 |
| Pairs citing at least one of the same episodes | 926 |
| Pairs still comparable after removing all shared episodes | 498 of 926 |
| Target-scope searches with at least three candidate pairs | 1,110 |
| Searches with tied primary leaders | 625 |
| Searches with a change in their leading candidates under a different metric | 99 |
| Scope queries returning at least one supported story candidate | 613 |
| Pairs passing the recommendation gate at 4 / 5 / 6 common axes | 726 / 550 / 320 |

The five-axis recommendation setting improves coverage over the six-axis setting without exposing all low-dimensional matches. Exploratory comparisons remain available for assessment. The model's candidate groups include shared and contrasting dimensions, evidence IDs, and shared or differing inferred motivations. Some pairs lack an observed difference on overlapping axes. The export leaves that contrast unspecified and includes evidence gaps. It does not invent one to make the narrative more compelling.

### Critical review and bias checks

This was a second review pass by the same AI-assisted researcher. It was not independent annotation. The speaker-index check found mapped rows for every added observation after fixes. Speaker presence is an indexing check, not confirmation of action or intent, and it can miss nonverbal scenes. Targeted cue checks were performed locally without copying any dialogue. The review relocated Lin's prison rescue to [Out of the Past](https://en.wikipedia.org/wiki/Out_of_the_Past_%28The_Legend_of_Korra%29), Bumi's address to Aang's statue to [Civil Wars, Part 2](https://sceneclip.com/the-legend-of-korra/s02e04-civil-wars-part-2/11-bumi-and-kya-reconcile/), and moved Opal's decision to train to [Old Wounds](https://comicbook.com/comicbook/news/legend-of-korra-book-3-chapters-6-and-7-old-wounds-and-original/). It removed an ambiguous claim about Asami's forgiveness after the premiere and a weak inference about Tenzin mentoring Opal in Zaofu. Other spot checks used the [official ATLA Earth guide](https://www.paramountplus.com/shows/avatar-the-last-airbender/episodes/2/), [Korra guide](https://www.paramountplus.com/shows/the-legend-of-korra/episodes/), [Reunion](https://www.paramountplus.com/shows/video/fqBnAfWsY5hoHPNodUXbC87MFvbjE8ZP/), [The Last Stand](https://www.paramountplus.com/shows/video/cbBIvFrhoyHkLGthoALBz0V8MVatMk__/) and recaps for [Mai and Zuko's scene](https://www.themarysue.com/avatar-the-last-airbender-newbie-recap-nightmares-and-daydreams/) and [Eska's attack after the wedding](https://sceneclip.com/the-legend-of-korra/s02e05-peacekeepers/17-korra-attacked-by-twins/).

Episode availability still favors recurring leads. Action drama favors risky and self-directed choices, especially in the inherited data, and some rare axes such as willingness to share leadership or stepping away from advancement have little negative-end evidence. A low score on one dimension does not mean that a character lacks the corresponding capacity. Nominal matches can come from shared norms for protectors and ensemble leads. For instance, Water Zuko and series Varrick emerge from the model as possible lookalikes on their observed choices. Their common tactical initiative has a plausible basis, but crew protection, approval and opportunistic profit are different enough that this is not a recommended overall analogy. A future independent review should double-code a mixture of held-out quiet scenes, tough choices and counterexamples, assess agreement by axis, and explicitly check for role and gender stereotypes.

## Representative result set

The export includes **11 separately written parallels covering 18 characters**, with scene-specific motives, differences and confidence notes. The full results live next to the 8,111 computed comparisons, so examples do not overwrite model outputs.

| Pair | Why it is worth exploring | What limits the match |
|---|---|---|
| Zuko / Mako | Protecting an ally or sibling at personal risk | Their loyalty changes in different ways. Agreement is .77 and falls to .69 under RMS. |
| Katara / Jinora | Helping people escape coercion | Katara infiltrates and mobilizes prisoners, while Jinora contributes a targeted skill to a team operation. Agreement is .87 but RMS is .62. |
| Aang / Korra | Resolving a final confrontation while leaving the opponent alive | Aang preserves a moral prohibition, while Korra combines rescue and direct contact with Kuvira. This compelling finale parallel coexists with dissimilar reactions elsewhere. |
| Sokka / Bolin | Resourceful responses when allies are trapped | Sokka plans how to disable the drill. Bolin improvises under pressure when discovering lavabending. RMS puts the broader pair at .50. |
| Mai / Zhu Li | Defying authority at personal cost | Personal rescue and covert sabotage involve different stakes and only four common scored axes. |
| Iroh / Asami | Reopening a constructive path after harm | A stranger's attempted mugging and a parent's betrayal create very different obligations. |
| Azula / Kuvira | Coercion and escalation when control is threatened | Their motives and consequences differ. Kuvira eventually surrenders. |
| Sokka / Asami | Using technical know-how to keep a group moving | Useful unexpected match with nine common axes and seven repeated. The profile agreement of .91 falls to .66 under RMS, indicating important differences. |
| Suki / Mako | Rescue efforts that continue after plans falter | Love for a teammate, professional duty and family loyalty can lead to similar observable choices. |
| Wan / Aang | Finding an unconventional way through an Avatar dilemma | Only four common axes and thin repeated evidence. |
| Yue / Tonraq | Accepting danger when others depend on them | Yue takes a final civic and spiritual obligation, while Tonraq undertakes a rescue for his daughter. |

There are also 11 development summaries with separate continuity and change fields. Zuko's shift in what motivates risk-taking and Korra's willingness in Balance to seek an adversary's help illustrate the feature more clearly than a ranking change. Tenzin's flexibility with Jinora in Spirits is followed by rigidity with recruits in Change. This counterexample prevents an overly linear reading of his development.

## Quiz prototype and decision

The quiz contains **30 original situations**, two per axis, with alternating option orientation and a skip path. The same axis anchors apply to choices, but taking an option is a self-report preference rather than canon observation. Contrasting choices yield a mixed response. The scorer compares only shared dimensions using related-trait weights and capped evidence support. The pilot requires 16 responses across at least eight shared dimensions and reference profiles with three episodes and eight coded axes. It returns a close band within .035 of the top score and stores no responses. Use character names only after the choices are made. A short result must explain a shared choice, a contrast and the supporting canon axis, and describe the output as entertainment.

| Synthetic check | Outcome |
|---|---:|
| Eligible complete-series templates | 24 |
| Same-data prototype recovery | 24 in the band, 15 unique |
| One-answer flips retaining at least one result from the original band | 458 of 478 |
| One-answer flips retaining the source template | 425 of 478 |
| Prototypes returning no match after dropping roughly one quarter of answers | 13 of 24 |
| Disjoint-episode reference templates | 13 |
| Disjoint-episode response profiles returning a result | 7 of 19 |
| Disjoint-episode responses recovering their source in the band | 2 of 19 |

Same-data recovery is an optimistic smoke test. The disjoint-episode check builds reference profiles from alternating episodes in each book and synthetic answers from the other episodes. This stresses transfer within the ledger, not accuracy on real visitors. Several synthetic preferences collapse to the same candidate. The cautious coordinator and patient reconciler patterns both returned Ty Lee. Small changes are generally stable inside the same coded sample, but that does not establish that the system distinguishes identities reliably. I recommend an optional prototype with broad story echoes and a no-match state after playtesting. Avoid a definitive quiz identity result until the held-out check and human usability checks improve.

## Artifacts and reproduction

- [Profiles, evidence, candidate bands and editorial comparisons](../data/public/personality_profiles_v2.json)
- [Quiz question bank and diagnostics](../data/public/personality_quiz.json)
- [Original evidence expansion](../scripts/evidence/personality_expansion.psv)
- [Prior personality research](personality_echoes_research.md) and [vocabulary research](identity_echoes_research.md)

Run `.venv/bin/python scripts/personality_v2.py` followed by `.venv/bin/python scripts/personality_quiz.py` and `PYTHONPATH=scripts .venv/bin/python -m unittest discover -s tests`. Both builds are deterministic and offline. The redesigned frontend can use the editorial parallels and development timelines first, use model candidates as explainable leads, and keep exact numerical diagnostics in Method. No frontend code was changed in this research pass.
