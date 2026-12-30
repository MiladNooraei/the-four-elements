# Master the Elements

From Choose Your Path, select Master the Elements. The four arches lead to elemental trees. The Energybending gateway beside Avatar State also contains a separately classified set of spiritual practices and physical counters. Select Origins for the underlying discipline, a branch for story examples, or Across generations for the comparison. A portrait opens the same profile, connections and word-share journey used in Character Chronicles. Escape steps back through the current context.

## Navigating the completed sanctuary

The six gateways share one screen. The Avatar State gateway opens a portrait circle alongside the five tree experiences. Its seven profiles reuse the character roster and do not add to the 41 tree entries. Select the central seal for an explanation or a portrait for an individual account. Return from Character Chronicles to the same panel, then close it to continue exploring. Keyboard users can tab between controls, activate them with Enter or Space and use Escape to return one level at a time.

## Coverage and data model

The [curated catalog](../frontend/src/elements/arts.json) joins [261 existing profiles](../frontend/src/characters/hall.json) by stable identity key and the [113-chapter index](../frontend/src/books/chapters.json) by episode key. The source profiles and analytical counts are unchanged. Of the 96 ability statements in the [structured claim table](../data/processed/statements.csv), only two carry references. The table is a discovery aid. A claim alone was insufficient for automatic assignment. In particular, Azula’s redirection outside the television sample and Wan receiving elemental powers are not examples of those characters demonstrating lightning redirection or energybending in these series.

|Gateway|Entries|Origin roster|Distinct people in examples|Aang-series examples, people|Korra-series examples, people|
|---|---:|---:|---:|---:|---:|
|Water|8|26|15|6|10|
|Earth|9|30|18|8|11|
|Fire|7|29|13|8|5|
|Air|7|25|9|1|8|
|Energy and spirit|10|2|11|4|8|

Across the roots, 89 distinct profiles have an elemental or energy association. The 94 episode examples feature 53 distinct profiles. The union covers 92 profiles. Origin references and examples together point to 61 distinct episodes. Totals overlap across branches, including Avatars who practise more than one discipline. The remaining profiles have no entry here. Absence does not establish inability.

The root rosters preserve the explicit elemental tags in the Hall, including animals, historical accounts and Avatar associations. Additional root associations include Due in the swamp (ATLA-B02-E04), Long Feng at Lake Laogai (ATLA-B02-E17), Ghashiun and Sha-Mo in the desert (ATLA-B02-E11), the legend of Oma and Shu (ATLA-B02-E02), Chit Sang at the Boiling Rock (ATLA-B03-E14), Hide at school (ATLA-B03-E02), Shyu at the solstice (ATLA-B01-E08) and Kuzon in Aang’s recollection (ATLA-B01-E13). Root membership is broader than demonstrated technique use. The energy root identifies Aang and Korra. Spirit travellers, teachers and non-benders in that gateway do not inherit energybending.

The 41 entries comprise 11 subskills, 19 techniques, five spiritual abilities, three uses of energybending, one bloodbending application and two non-bending skills. These are editorial distinctions for exploration. Spiritbending is water-based. Jinora’s projection appears alongside air training with a spiritual label. Chi blocking and the electrified glove provide comparisons. Amon’s suppression and Aang’s removal are separate. Avatar State and cosmic projection are not classified as new elements.

## Interpretation

Each light counts a distinct profile linked to an entry by at least one scene from that series. The series comes from the episode, including flashbacks, rather than the character’s birth generation. Repeated appearances count once in the entry. A profile can contribute to both series. The gateway headline deduplicates across its branches. A dash means the catalog has no example there. These comparisons have no population denominator. They do not measure prevalence, power, screen time or frequency of use. No dialogue inference or raw text is involved.

* Metalbending goes from Toph’s individual breakthrough to a police tool, an art form and a taught practice. The examples identify one person in the earlier series and eight in the later series, including Toph again.
* Lightning generation has three profiles in each series. The workplace scene in Republic City documents an industrial use even though these counts are equal.
* Bloodbending examples shift from two practitioners in Hama’s story to three members of Yakone’s family. The point of comparison is the changed constraint around the full moon.
* Laghima is a historical reference in a Korra episode. The two flight examples do not imply two contemporary practitioners. Group scenes identify selected participants. Many unnamed background benders and incidental moves have no independent profile.

## Sources and limitations

The primary references are the animated episodes identified on each record. The accompanying [TVmaze links](https://www.tvmaze.com/api#licensing) identify the episodes and retain the project’s metadata attribution and share-alike terms. Synopses alone do not verify every action. Episode locators were checked against the chapter table, with targeted checks against local scene cues and published material. There has been no exhaustive frame-by-frame verification. The entries use short original descriptions. The names of some moves are descriptive labels, not an official taxonomy.

Further reference material includes the [Avatar Studios timeline](https://www.avatarstudiosofficial.com/timeline/), [Nickelodeon’s Aang profile](https://www.nick.com/info-page/udnx2v/aang) and the following official channel compilations and clips. These are reference links only. No external clips or stills are embedded.

- [Bending forms](https://www.youtube.com/watch?v=H9fBxL4pBvE), [Wan and the Avatar State](https://www.youtube.com/watch?v=0qkCq6sqBuE) and [Aang restoring Korra’s bending](https://www.youtube.com/watch?v=jGJNf5j7XLg)
- [Healing](https://www.youtube.com/watch?v=5OY5JOcwVeA) and [bloodbending](https://www.youtube.com/watch?v=ygf9cukqHW8)
- [Toph’s discovery](https://www.youtube.com/watch?v=LlsFHIjGEA0), [lavabending](https://www.youtube.com/watch?v=SZj0GMB1h0o) and [Bolin’s first use](https://www.youtube.com/watch?v=gCbmriyBPVc)
- [Dragon teachers](https://www.youtube.com/watch?v=a5ITNmnS680) and [lightning redirection](https://www.youtube.com/watch?v=NqPFaIb73hE)
- [Jinora’s spiritual development](https://www.youtube.com/watch?v=4hIFm3Nd4zI), [Zaheer’s airbending](https://www.youtube.com/watch?v=dWp9uONEvWA) and [the rescue vortex](https://www.youtube.com/watch?v=PreU8RaRxiI)

## Implementation and checks

The five environment WebPs come from two original OpenAI-generated still illustrations made for this project, a quadriptych and a sanctuary interior. Each quarter was extracted and encoded separately with Sharp. SVG emblems were drawn for the project. CSS provides atmospheric motion and a reduced-motion mode. Existing [portrait provenance](character_chronicles.md) and [font licenses](../frontend/public/licenses/) still apply. No new runtime packages or remote asset fetches are required.

Use `PYTHONPATH=scripts .venv/bin/python -m unittest discover -s tests` from the repository root and `npm run build` in frontend. Tests validate stable IDs, episode references, classifications and example counts. They cannot establish fictional canon. Production Chrome checks exercised each tree, origin roster, ability panel, comparison and each distinct featured profile. Additional checks cover phone, tablet and desktop viewports. Responsive emulation does not measure performance on physical mobile hardware.

## Avatar State gateway

The dedicated gateway uses the seven named Avatar profiles in the two-series roster. It leaves the existing Energy & Spirit tree and its comparison counts intact. The central seal explains Raava, the danger of dying in the State and the loss of access to earlier lives. Each portrait opens a separate account with episode references and a route to Character Chronicles.

[Avatar Studios’ timeline](https://www.avatarstudiosofficial.com/timeline/) establishes the ordering and the gap between Wan and Yangchen. The arrangement starts with Wan at lower left and proceeds clockwise to Korra. It omits intervening unnamed lives. Fire refers to Wan’s first element, before national affiliations. The era labels give relative context without assigning dates. The [episode-linked records](../frontend/src/elements/avatars.json) draw on Roku’s demonstration in ATLA-B02-E01, Aang’s consultation in ATLA-B03-E19, Wan’s account in LOK-B02-E07–08 and the events of LOK-B02-E13–14 and LOK-B03-E13, among others. See also [the official Avatar State compilation](https://www.youtube.com/watch?v=0qkCq6sqBuE).

The sanctuary interior and original Hall portraits are reused. The luminous eyes are static highlights positioned for each illustration. The central SVG seal, four coloured currents and particles are decorative. Reduced motion disables their animation. No chronology outside the named roster or additional franchise material was added.
