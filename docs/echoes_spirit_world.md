# Echoes Across Generations

The hub opens two Spirit World portals. The Spirit Crossing panorama is original generated project artwork. The portals reuse the project's grove illustration and Spirit Crossing panorama. Portraits come from the existing Character Chronicles collection. CSS supplies the paths, sigils, particles and reveal effects.

| Portal | Public experience |
|---|---|
| Personality DNA | Two portrait selectors cover all 50 researched characters. A compact chart prioritizes named traits with evidence in multiple episodes for both profiles. Shared tendencies, differences and inferred motivations are visible without opening panels. Optional story evidence links to episodes. |
| Discover Your Avatar Identity | Build Your Personality offers three selection stages for traits, actions and values, with up to three optional follow-ups. The reveal shows up to five supported or exploratory matches, preserves close-score groups and can abstain. Character Chronicles opens from a match and returns to the same reveal. |

## Evidence and matching

Personality DNA uses complete-series character dossiers derived from 282 coded episode observations. Missing traits stay out of the chart. Aang's planning and duty assessments each draw on one coded episode and remain available as scene-specific observations in the evidence panel. Motives and values are interpretations. The archive retains the 87 book profiles, 51 series profiles, reviewed parallels and character development research. See the [personality research](personality_echoes_final.md).

The builder maps chips to the same approved behavioral dimensions and motivation labels, with no character-specific votes. Unselected traits remain unknown and duplicate directions do not stack. Opposing selections can remain unresolved or be clarified in a follow-up. Evidence-weighted similarity uses observed overlap, with related axes moderated and values contributing a small auxiliary weight. The supported label uses behavioral evidence alone. The engine retains explainable exploratory candidates separately when evidence permits. An omitted tie is reported rather than split to force five portraits. Read the [scoring details and model comparison](build_your_personality.md).

On identical globally withheld episode splits, the builder showed the source character in 14 of 65 odd/even cases and seven of 66 contiguous cases. The prior questionnaire showed the source in 12 and three respectively. Follow-ups improved top-one recovery but did not improve source inclusion in the displayed results. These synthetic tests measure agreement with coded scenes. Human playtesting remains necessary. The prior [questionnaire and research](adaptive_personality_quiz.md) are retained internally.

## Final validation

- TypeScript and Vite production build passed.
- 37 Python tests and 12 Node tests passed.
- Chrome checks covered both selector menus over the chart at 1440×900, 1280×720, 768×1024, 390×844 and 320×640. They covered selection, conflicting chips, backtracking, optional follow-ups, tied results, evidence and Character Chronicles return navigation.
- Smoke checks covered landing and hub navigation, the atlas, library, Character Chronicles and Master the Elements.
- The production personality asset matches the approved static archive byte-for-byte. The public bundle does not require private inputs, credentials or a backend. Choice state lives in the current page.

The earlier vocabulary explorations and their [research](echoes_across_generations.md) remain part of the project. The final UI uses behavioral evidence rather than vocabulary matching.
