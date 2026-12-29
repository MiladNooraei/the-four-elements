# Explore the World

The atlas is a curated index of story connections. An episode can explain a site's history without taking place there. A character connection does not imply an on-screen appearance in every cited episode. The displays span whole series, including finale spoilers. They do not represent a single year.

## Records and checks

The static records in `frontend/src/world/places.json` extend the project's geography without changing the earlier extraction. Each ID has a scene, a region, illustration coordinates, original editorial text and one or more dated story contexts. ATLA and LOK identify the series. The map starts with ATLA stories. LOK adds Zaofu and Republic City and shows earlier context explicitly where a new story is unavailable. City landmarks use LOK only. Spirit World entries span both series independently of the map switch.

Each story lists character IDs from `data/public/analysis.json`, episode IDs, TVmaze links and season references. Episode metadata comes from `data/processed/episodes.csv`. The frontend resolves names and episode word totals through the existing public loader. The processed CSV is not shipped. From the repository root run `python3 -m unittest discover -s tests -p test_atlas.py` to check joins and era boundaries. The tests do not establish canon.

## Editorial sources

- [Avatar Studios timeline](https://www.avatarstudiosofficial.com/timeline/) and the prior event ledger in `data/processed/phase2b/events.csv` for historical anchors, including the iceberg, Kyoshi's separation of the island and Korra's conflicts.
- [World overview](https://en.wikipedia.org/wiki/World_of_Avatar%3A_The_Last_Airbender), [Korra setting](https://en.wikipedia.org/wiki/The_Legend_of_Korra) and [Magpie Games era guide](https://magpiegames.com/blogs/avatar-legends-the-rpg/avatar-legends-why-the-korra-era-is-such-a-great-era-for-play) for the four nations and the postwar republic. Regional orientation was cross-checked against [the geography overview](https://popovicdev.github.io/Avatar/) and [the geographic reference section in this secondary guide](https://static1.squarespace.com/static/5984ff533e00bec843b8f96a/t/697abe0ea46b641b42b0737a/1769651726990/Crossroads%2Bof%2BDestiny%2BAn%2BAvatar_%2BThe%2BLast%2BAirbender%2BCrisis.pdf#page=16). The guide's roleplaying scenarios are excluded.
- The cited episodes are the primary story references. Season summaries in the JSON provide secondary checks, including the Eastern Air Temple, the Sato family, the spirit library and the finale portal. [Memorial description](https://www.bigbadtoystore.com/product/legend-korra-avatar-aang-memorial-statue-7371?variation=13109) supports the island setting. TVmaze episode metadata is attributed under [CC BY-SA](https://www.tvmaze.com/api#licensing). Retain attribution and share-alike terms when reusing that metadata.

## Illustration boundaries

The three original generated WebP backgrounds and procedural overlays are illustrative. No official map, frame or character artwork was embedded. Coordinates are percentages of each painting. Coastlines, the extent of the Republic highlight, skylines, the symbolic memorial and landmark spacing are artistic choices. No travel distances or exact borders can be inferred. The Spirit World is a separate symbolic landscape. The atlas includes no scripts, quotations or private analytical intermediates.

## Asset credits

The project generated the three background illustrations with OpenAI image generation specifically for this atlas. The world map (`atlas.webp`), city (`harbor.webp`) and forest (`grove.webp`) live in [the frontend assets directory](../frontend/src/assets/). The atmospheric effects and symbolic overlays are original CSS and SVG. The illustrations are unofficial fan interpretations. Rights in the underlying franchise remain with their respective owners.

Fontsource supplies the self-hosted fonts under the SIL Open Font License 1.1. The build includes the full notices for [Cinzel](../frontend/public/licenses/cinzel.txt), [Inter](../frontend/public/licenses/inter.txt) and [Cormorant Garamond](../frontend/public/licenses/cormorant-garamond.txt).
