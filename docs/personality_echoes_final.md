# Final Phase 8 personality model validation

## Recommendation

Lead with reviewed story parallels and book-to-book character journeys. Offer automated comparison as an exploration of evidenced behavior, with motivations and values shown separately. Use the 14-question quiz as an entertainment prototype that can return a small group or abstain. The quiz's improvement on the original held-out sample does not resolve the much weaker result when episodes are withheld globally.

## What changed

The [second-pass research](personality_echoes_v2.md) is preserved, including the original 271 observations. The new export has the same 50 canonical characters, 87 book profiles and 51 series profiles. It includes a revised coding layer on the 271 observations and 11 separately marked supplemental observations. All 282 linked actions are represented. The base event wording and episode IDs were retained. New scenes span four crises, four work or public-responsibility moments and three social moments. Selective additions include Kuei sharing a plan with apparent allies, Eska accepting a separation, Kya treating an injured ally, and Mai setting a boundary with Zuko.

The review used a deterministic six-action sample per book, 42 total. First, recode the action notes without viewing the previous signals or interpretation. Then expose the prior assignments and adjudicate against the action and episode. This is a distinct AI review procedure using the same underlying material. It is not independent human validation or a fresh viewing of every episode.

- Eleven signal sets agree exactly. Of 88 jointly selected axes, 87 agree in direction. Forty original axis assignments were absent in the fresh coding, and 32 axes were added. Thirty-one revised signal sets were adopted. This indicates a larger problem with deciding **which axis is supported** than with deciding the sign once the axis is selected.
- In *The Puppetmaster*, Katara's emergency use of bloodbending was previously coded as maintaining her principles. The revised sign takes her ordinary constraint against the technique as the reference. Her commitment to protect her friends remains separately coded. Which principle is specified changes the reading.
- Kuei's departure after a coup supports retreat in that moment. It does not establish voluntary neglect of duty. Iroh counseling a would-be mugger is a more directly observable example of de-escalation. Zuko's disguise as the Blue Spirit supports strategy and risk without relying on assumptions about empathy.
- The sparse additions were checked locally against the speaker index. Mai's conversation was moved to *The Boiling Rock, Part 2* after the episode check. Scene checks also included [Kuei in the official combined Guru and Crossroads listing](https://www.paramountplus.com/shows/video/1az1BzRKdS0aqq__WuUzq_PXHIQ8LhQQ/), [Mai at the Boiling Rock](https://www.themarysue.com/avatar-the-last-airbender-newbie-recap-the-boiling-rock-part-2/), [Kya's rescue context](https://en.wikipedia.org/wiki/Light_in_the_Dark_%28The_Legend_of_Korra%29), and [Iroh and Zuko during the siege](https://en.wikipedia.org/wiki/The_Siege_of_the_North). Presence checks verify coverage and help catch misplacements. They do not independently prove intent.

The inherited 16 dimensions remain. Strategic thinking, independence and leadership describe different actions. Family weighting limits overlap from related dimensions. Motivational and value-theme comparisons use tagged action readings and give no numerical moral score. For example, two characters can both act boldly but have conflicting purposes. Value themes only describe interpretations supported by the texts about the action. The export includes shared tags and tags evidenced only for one side so a missing observation is not presented as opposition.

Review found that negative-end or less dramatic evidence is still sparse. The updated ledger has 111 risk-acceptance versus 12 risk-avoidance signals, and 109 self-directed versus five deferential signals. These are coding frequencies in selected scenes. They reflect story exposure and scene selection, not an estimate of personalities in the fictional population. The supplementary scenes help distinguish some supporting characters but do not erase protagonist or crisis bias.

## Algorithms and held-out design

Weighted Manhattan compares absolute ordinal deviations. Weighted Euclidean penalizes large disagreements. Cosine compares direction and can give a high score to profiles that share signs despite differences in strength. Evidence-aware Manhattan shrinks agreement toward .5 using shared support. It does not fill missing traits. Family weighting reduces the influence of related axes. Equal-weight Manhattan and shared-evidence volume provide simple baselines, alongside a most-observed reference and chance.

The original benchmark's 19 source profiles and within-character held-out episodes were reproduced. Because those per-character splits can reuse an episode for another character, a stricter benchmark holds out all even or all odd chapters across every character within each book and reverses the split. Reference and held-out sets are episode-disjoint across the roster. The before-and-after comparison uses the intersection of eligible reference identities and the same 64 held-out character-series cases. Recoding and selective scene additions were not independently sampled, and this is an internal comparison rather than external validation. Candidates and top-one/top-three metrics use canonical identity. Ties receive fractional expected credit under uniform ordering. No tie is broken to reproduce an expected match. Chance assumes a uniform order across the reference cast with zero credit when the target has no reference profile.

The values below are expected hits out of all 64 cases, including abstentions. The most-observed and chance baselines score all cases with an eligible reference roster, so they do not receive the quiz's abstention advantage.

| Condition | Fractional top one | Fractional top three |
|---|---:|---:|
| Random | 1.37 | 4.10 |
| Most observed | 2.00 | 6.00 |
| Before review, evidence-aware behavior | 6.83 | 16.50 |
| After review, evidence-aware behavior | 4.50 | 14.50 |
| After review, weighted Manhattan behavior | 2.80 | 7.40 |
| After review, weighted Euclidean behavior | 1.80 | 8.40 |
| After review, weighted cosine behavior | 1.80 | 8.40 |
| After review, evidence-volume-only behavior | 1.70 | 8.97 |
| Short quiz, shared-evidence volume only | 1.45 | 6.94 |
| Short quiz, evidence-aware with eight directional responses | 3.83 | 7.00 |
| Short quiz, evidence-aware with six directional responses | 4.83 | 8.40 |

Evidence-aware behavior performed best overall among tested behavioral metrics on this ledger, but the **review did not improve full-behavior recovery**. Retaining a stricter semantic interpretation is preferable to restoring unsupported codes to gain benchmark hits. Short-quiz evidence weighting improves on simple distances and baselines on this split. Its absolute recovery is still low. Shared-evidence volume alone is competitive with simpler behavioral distances at top three, so a plausible-looking result may be driven by coverage.

Among 6,200 final numerical comparisons, 4,243 use only four or five common axes. There are 1,160 maximum Manhattan agreements, and only 11 have at least eight axes. Coarsening profile averages to integer categories increases these maximum ties to 1,217. Coarse coding contributes, but so does narrow and selectively positive evidence. Changing weights shifted the close band for 39 of 62 scored held-out behavior cases. For nine, at least one single-axis omission could produce a wholly disjoint band. This supports displaying ties together and exposing confidence and coverage, with no artificial score offsets.

## Reviewed parallels and development

The static file contains 15 editorial parallels covering **23 unique characters**, with separate shared behavior, differences, motivations, value-theme labels, reliability notes and episode evidence. The curated examples were selected to illustrate meaningful similarities and failures of similarity. They do not alter the model scores.

| Case | Shared decision pattern | Important difference |
|---|---|---|
| Zuko and Mako | Take the dangerous role to protect someone | Zuko's allegiance changes. Mako's rescue extends a prior family commitment. |
| Katara and Jinora | Act against forced detention | Katara mobilizes prisoners directly. Jinora supplies reconnaissance to a group rescue. |
| Aang and Korra | End a confrontation while preserving the opponent's life | Aang holds to a pre-existing boundary. Korra rescues her adversary and opens a conversation. |
| Sokka and Bolin | Find an escape from a seemingly stuck tactical problem | Analysis of a machine and improvisation with a new ability are different methods. |
| Mai and Zhu Li | Refuse compliance despite personal risk | Mai acts openly for friends. Zhu Li uses covert sabotage to stop a weapon. |
| Iroh and Asami | Leave room for repair rather than retaliate | One approaches a stranger as a mentor. The other is renegotiating trust within her own family. |
| Azula and Kuvira | Put someone in danger when control is threatened | The events differ in motive and scale, and Kuvira later relinquishes power. |
| Sokka and Asami | Use technical skill in service of a rescue or defense | Sokka builds a battle solution with others. Asami maintains transport and escapes under pressure. |
| Suki and Mako | Continue rescue work after plans falter | Suki's immediate concern is her separated teammates. Mako is protecting a person assigned to him. |
| Wan and Aang | Use an unconventional route around a binding dilemma | Wan accepts a lasting union. Aang preserves a boundary against killing. The observed overlap is narrow. |
| Yue and Tonraq | Accept danger out of an obligation | A communal and spiritual sacrifice differs from a direct rescue of family. |
| Sokka and Toph in Earth | Find an internal weakness in what seems like a solid obstacle | Sokka is solving a problem for a city's defense. Toph is extending a skill to escape captivity. |
| Katara and Aang in Fire | Face someone responsible for grave harm without killing | Personal reckoning and stopping a continuing military threat have different stakes. |
| Opal and Lin in Balance | Take risks to free their family | They bring different relationship histories, and the same episode is not independent evidence. |
| Tarrlok and Amon in Air | Use a public audience as leverage | Political pressure and an organized attack are different actions, with different costs. |

The journey timelines preserve continuity alongside change. Zuko is willing to accept risk early and late, while the people and obligations behind that risk change. Korra can act early on principle and still react impulsively. By Balance she can seek help from an enemy and listen to an opponent, without ceasing to act decisively. The new Eska example gives a more limited supporting-character contrast within Spirits, from directing anger at Korra after the failed wedding to parting with Bolin without escalating the argument.

## Recommended quiz

The [14-item bank](../scripts/evidence/personality_quiz_final.psv) uses dilemmas such as a contested ferry slot, conflicting obligations, losing credit at a public meeting and choosing how to address a broken commitment. There are no character references in the choices. Respondents may skip a question or choose that the answer depends on context. Those options contribute no directional score. The short quiz measures 14 of the 16 dimensions. Ambition remains available on the character profile. The bank omits ambition and keeps recognition and leadership separate. It does not directly assess an individual's private emotions.

The prototype needs six directional answers and at least four shared, evidenced axes for a candidate. It uses evidence-aware distance, offers up to three close candidates, and abstains if the best agreement is too weak or the close band is too broad. It never arbitrarily trims exact ties. The result can name one to three tendencies aligned with the respondent's answers, a meaningful difference when observed, and the scene that supports it. Evidence references use actions consistent with the cited direction. The score is not a consumer-facing percentage. Live answer collection and backend services are unnecessary.

On the same 19 cases as the prior quiz, the source moved from **2 in the result band to 6** with the shorter instrument, changed matcher and six-direction gate. The new quiz returned a result for eight of the 19. These changes were tested as a package. Improvement cannot be attributed to shorter wording alone. On the global episode-disjoint split, the stricter result band returned a result for **18 of 64** cases and included the source identity for five. Four matched the exact source series profile. Fractional rank recovery and visible result band recovery differ because the latter can abstain.

In 141 directional-answer perturbations starting from cases with a displayed result, removal kept at least one candidate in 71, and reversing one answer kept at least one in 64. Removal triggered abstention in 68 and flipping triggered it in 51. The display band contains 17 distinct identities across the 18 cases that received results. Varrick and Hakoda occur most often in these synthetic outcomes. All 64 global cases preserved their status and identity set under reordered questions, answers and references. Synthetic consistency here checks implementation and internal sensitivity. It cannot establish that real users interpret the scenarios consistently.

## Human playtesting protocol

1. Recruit 8–12 volunteer fans with varied familiarity across the two series. Use an opt-in, anonymous session. Ask each person to narrate what trade-off they see in each scenario and flag answers that sound obviously virtuous or give away a character. Randomize option order.
2. Let them complete the quiz before seeing any score or expected match. Have them rate whether each explanation fits their reasoning, whether the cited scene supports the claim and whether a contrasting trait was useful. Keep an option to decline a result altogether.
3. Ask them to retry a short, paraphrased subset several days later. Check changes caused by framing or one answer, and record how often asking for another scenario is more satisfying than showing an unstable match.
4. Separately have two reviewers code a set of unseen, balanced canon scenes without knowing the current profiles or fan pairings. Record agreement about both which traits apply and the sign. Include minor characters and low-stakes scenes, with disagreements adjudicated before adding them to the reference set.
5. Review no-result rates and overrepresented characters alongside satisfaction. Change questions with interpretation problems, not merely those that lower recovery against the current character labels.

## Reproduction

The [final static export](../data/public/personality_final.json) contains observations, profiles, coverage, methodological diagnostics, pairwise numeric summaries, reviewed parallels, journeys and the quiz. Previous [v2 profiles](../data/public/personality_profiles_v2.json) and the [vocabulary research](identity_echoes_research.md) remain available. Regenerate with `.venv/bin/python scripts/personality_final.py` and verify with `PYTHONPATH=scripts .venv/bin/python -m unittest discover -s tests`. The build reads the approved static metadata and original evidence curation files. It does not need dialogue access or an API to reproduce the export.
