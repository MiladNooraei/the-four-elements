# Character Chronicles • coverage and design decision

Audit only. The [current gallery notes](character_chronicles.md) describe a prototype. No identity, edge or statistic has been promoted to production here.

## How many portraits?

Plan for **roughly 200 identities** in the first evidence pass, with no ceiling. Start with the [100 records](../data/processed/phase2b/characters.csv) (40 Aang only, 50 Korra only, 10 shared). The prototype illustrates 32 and anchors 66 moments. That leaves 68 existing identities without art. A further 101 candidate rows have same-episode credit support. If all survive review as distinct additions, 201 portraits would require 169 new illustrations assuming all 32 are reusable. This is workload planning, not a census.

|Additional speaker candidates|Aang|Korra|Total|
|---|---:|---:|---:|
|Same episode guest credit|60|41|101|
|Character index only as corroboration|20|5|25|
|Speaker label alone|4|3|7|

[Speaker review ledger](character_audit/candidates.csv) • [Supplementary leads](character_audit/supplement.csv) • [Relationship ledger](character_audit/pairs.csv)

The 133 speaker rows and 12 supplements yield 245 review slots including the existing roster. Some may collapse or split. Counting the whole queue as distinct would budget 213 additional paintings. Do not order art for unresolved identities. Keep one portrait key per stable ID across series, with optional age variants. Check each existing likeness against the identity, age, costume and silhouette. Use consistent painterly light, crop, gold frame and species-specific compositions. Create original portraits or obtain licensed art. No source photos or screenshots were imported into the app. Use a clearly provisional ornamental seal while art is pending.

## Evidence and gaps

- Matched the complete [episode key set](../data/processed/episodes.csv) against local speaker records and nonempty [TVmaze guest credits](https://www.tvmaze.com/api#guest-cast) for 61 + 52 episodes. Fetch https://api.tvmaze.com/episodes/{tvmaze_id}/guestcast using that table. 404 distinct guest labels include generic roles. Credits omit regulars and can include performers, inaccurate roles and variants. Only 77 episodes supplied at least one matching **new** speaker candidate. This measures discovery, not completeness. TVmaze-derived credit/episode data in the ledgers is attributed to [TVmaze](https://www.tvmaze.com/api#licensing) under [CC BY-SA](https://creativecommons.org/licenses/by-sa/4.0/). Retain attribution and share alike on reuse.
- Reviewed 366 and 371 distinct normalized speaker labels respectively. Shortlisted plausible individual names and distinctive recurring titles. Excluded crowds, unassigned generic roles, staged impersonations and ambiguous fragments. Compare case-insensitively after removing punctuation, selected ranks and titles, splitting semicolon credits and reconciling Yagoda/Yugoda and Lightning Bold/Bolt Zolt. Guest match requires at least one episode intersection. The last column gives **only** those intersections. Other episode IDs are label occurrences, never certified appearances. Sources can share upstream errors. No text, line order or dialogue excerpts exported.
- The [Last Airbender API](https://last-airbender-api.fly.dev/api/v1/characters?perPage=500) returned 497 mixed-media entries. Name agreement helps prioritise research only. Its lists of allies and enemies lack per-edge evidence. [Avatar Wiki](https://avatar.fandom.com/wiki/Category:Characters) returned a partial 500-entry category batch spanning other media. Article links include unrelated navigation. Section requests were blocked. Neither was used as a cast census or artwork source.
- High-priority omissions include Koh, Teo, Smellerbee, Longshot, Yakone, Skoochy, Saikhan and Lightning Bolt Zolt. Check the supplemental credits for Oogi, Poki, Mula, Bum-Ju, Juicy, Lefty and Crazy Yoo. Official channel features identify [Bosco](https://www.youtube.com/watch?v=moSmilG3lb8) and [Ran and Shaw](https://www.youtube.com/watch?v=a5ITNmnS680). Record each dragon teaching Aang and Zuko in ATLA-B03-E13 after assigning IDs. These four potential links are outside the existing-ID ledger.
- Still check Tui, La, Nyla, Flopsie, Hawky, Druk, Tom-Tom, Kuzon, Laghima, Oma and Shu against episode evidence. Separate depicted, credited, mentioned, flashback and historical-only records. Distinguish the existing Wan, Yangchen, Kuruk, Kyoshi and Roku from later franchise additions. A silent character can be missing from both searches. Review episode by episode before claiming completeness. Keep unresolved Hippo, Ping, Poi, Shuzumu, Macao, Mushi and Zhu Guan rows provisional.

## Identity decisions and analytics

Preserve separate keys for King Bumi and Aang’s son, the two Kyas, and Baatar and Baatar Jr. Their credits overlap in Korra book four, so episode alone cannot split the Baatars. TVmaze supports the existing General Iroh mapping in Korra 1.10–12, 2.05, 2.14 and 4.11 and Uncle Iroh in 2.10, 2.13 and 3.11. Preserve cross-series IDs. Review Zhao in LOK-B02-E13 against Q1808839 before widening its series tag.

Resolve Noatak to Amon, Kuei to Earth King, and age variants to the original individual. Review Jee, Lao, Poppy, Ming Hua and P-Li against existing records. Keep Dock/Xu together. Treat Blue Spirit as a disguise and distinguish Katara from the Painted Lady spirit. Joo Dee is a shared role. Keep Nuktuk, Juji and Roh-Tan out of ordinary speaker totals pending [performer review](https://atla.vvd.world/e7a325). Do not merge Lee, Captain Li and Lo’s companion Li. Hold ambiguous Lily/Song labels in Korra and keep the two Yung rows separate for verification.

91 existing IDs receive some speaker assignment. Only 56 distinct IDs qualify in [published analytics](../data/public/analysis.json), representing 23 Aang and 35 Korra series profiles and 87 book profiles. All 58 series totals reconciled with private attributed word sums. The prototype uses 25 IDs. Reuse validated totals by ID and series. Recompute and recheck affected totals after any speaker correction. Mark insufficient data explicitly. Never infer silence, importance or relationships from a missing profile.

## Relationships and attributes

The pair ledger collapses direction for counting only. Read direction and qualifiers from the original records. Each tier excludes pairs already listed above it.

|Evidence|Additional pairs|Cumulative people connected|
|---|---:|---:|
|[Prototype](../frontend/src/characters/hall.json)|50|32|
|[Sourced facts](../data/processed/phase2b/facts.csv)|14|49|
|[Wikidata review only](../data/processed/statements.csv)|103|81|

The first 50 include 21 family, 8 rivalry, 5 friendship, 5 teaching, 4 companionship, 3 romance, 2 succession and 2 spiritual connections. Check direction and episode basis before release. Additional anchors include Roku–Sozin and Chin–Kyoshi from the [official timeline](https://www.avatarstudiosofficial.com/timeline/). Secondary claims include Pakku–Kanna, Poppy–Toph and three Red Lotus allies of Zaheer. Verify individually. Never count reciprocal statements twice. Of 259 Wikidata relationship statements only 16 have references. There are 133 distinct in-roster pairs, 29 overlapping the prototype. Do not publish the review tier by default or assume Mai is Izumi’s mother.

Wikidata supplies 96 ability statements across 42 subjects (two referenced statements) and five membership statements (none referenced). The additional fact sheet covers nine subjects with abilities and eight with membership, leadership, captaincy, affiliation or cofounder records. These counts overlap. Preserve unknowns separately from non-benders. Store each assertion with source, locator, time scope, direction, evidence status and stable IDs. Keep political membership separate from nation, residence and ancestry.

## Proposed experience, pending approval

1. Open in the existing palace on a single network. Place confirmed family and teaching clusters around shared generational anchors. Keep unconnected portraits on a searchable outer arc without invented lines. Use a stable precomputed layout, visible-area rendering, curved animated gold links and zoom-dependent labels. Emphasize direct neighbours on focus. Offer pan, pinch, wheel, keyboard movement, fit and return.
2. Switch to a continuous wall of the same identities, with lazy portrait loading and only nearby rows mounted. Preserve focus, scroll anchor, filters and network camera independently. Keep a keyboard-accessible list equivalent. Both series start visible. Series, nation, ability and relationship filters are optional. Explain unknown values and allow clearing filters.
3. Open a side panel or mobile sheet over either view. Show sourced moments, directional bonds and eligible word-share journeys. Follow links with a reversible focus history. Closing restores the original position. Honour reduced motion and keep Cinzel, Inter, palace lighting and ornamentation. No pagination or forced era selection.
4. After approval, verify IDs and edges before producing portraits in batches. Prioritise cross-generation families and underrepresented companions, spirits and minor characters. Expand the same ledger as evidence improves. No minimum word count for inclusion in the archive.
