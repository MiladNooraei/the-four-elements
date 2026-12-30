"""Build the offline Phase 9 research export from curated source records."""

import argparse
import csv
import json
import re
from collections import Counter
from itertools import zip_longest
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]
EXPORT = ROOT / "data/public/avatar_legacy.json"
EVIDENCE = ROOT / "scripts/evidence/legacy"

ERAS = {
    "ancient": "The age of lion turtles",
    "earlier": "The earlier Avatars",
    "war": "The Hundred Year War",
    "rebuilding": "Reconstruction and a shared capital",
    "republic": "An industrial and spiritual crossroads",
    "change": "A world remade",
}
THEMES = {
    "love-friendship": "Love and friendship",
    "destiny-identity": "Destiny and identity",
    "loss-grief": "Loss and grief",
    "hope-perseverance": "Hope and perseverance",
    "balance-peace": "Balance and peace",
    "redemption-forgiveness": "Redemption and forgiveness",
    "courage-fear": "Courage and fear",
    "acceptance-growth": "Acceptance and personal growth",
}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def rows(directory, filename):
    with (directory / filename).open(encoding="utf-8", newline="") as handle:
        reader = csv.DictReader(handle, delimiter="|")
        for record in reader:
            require(
                None not in record and all(value is not None for value in record.values()),
                f"{filename}:{reader.line_num}: wrong number of columns",
            )
            yield {key: value.strip() for key, value in record.items()}


def indexed(records, key="id"):
    result = {}
    for record in records:
        value = record[key]
        require(value and value not in result, f"Missing or duplicate {key}: {value}")
        result[value] = record
    return result


def links(value, index):
    values = value.split(",") if value else []
    require(len(values) == len(set(values)), f"Duplicate reference: {value}")
    require(all(key in index for key in values), f"Invalid reference: {value}")
    return values


def https(url):
    parsed = urlparse(url)
    return parsed.scheme == "https" and bool(parsed.hostname) and parsed.username is None


def build(evidence=EVIDENCE):
    chapters = indexed(json.loads((ROOT / "frontend/src/books/chapters.json").read_text()))
    hall = indexed(json.loads((ROOT / "frontend/src/characters/hall.json").read_text())["people"], "name")
    recognized_avatars = indexed(json.loads((ROOT / "frontend/src/elements/avatars.json").read_text()))
    atlas = indexed(json.loads((ROOT / "frontend/src/world/places.json").read_text()))
    sources = indexed(rows(evidence, "sources.psv"))
    source_kinds = {"official", "novel", "comic", "film", "author", "secondary", "community"}
    for source in sources.values():
        require(source["kind"] in source_kinds and https(source["url"]), f"Bad source: {source['id']}")

    episode_sources = {
        key: {"id": key, "kind": "episode", "title": episode["title"], "url": episode["source"]}
        for key, episode in chapters.items()
    }
    require(all(https(record["url"]) for record in episode_sources.values()), "Invalid episode source URL")
    references = sources | episode_sources
    require(len(references) == len(sources) + len(episode_sources), "Source ID collision")

    def evidence_refs(value):
        keys = links(value, references)
        categories = [references[key]["kind"] for key in keys]
        require(any(kind not in {"secondary", "community"} for kind in categories), f"No primary anchor: {value}")
        require("community" not in categories, f"Community source used as canon: {value}")
        return keys

    avatars = indexed(rows(evidence, "avatars.psv"))
    for avatar in avatars.values():
        avatar_id = avatar["id"]
        require(avatar["element"] in {"", "Fire", "Air", "Water", "Earth"}, f"Invalid element: {avatar_id}")
        require(avatar["coverage"] in {"profile", "attestation"}, f"Invalid coverage: {avatar_id}")
        names = links(avatar["character"], hall)
        if names:
            require(
                names == [avatar["name"]] and hall[names[0]]["id"] in recognized_avatars,
                f"Wrong character identity: {avatar_id}",
            )
        avatar["characterId"] = hall[names[0]]["id"] if names else None
        del avatar["character"]
        avatar["sourceRefs"] = evidence_refs(avatar.pop("refs"))
        avatar["editorialReading"] = avatar.pop("reading") or None
        for field in ("element", "origin", "decision", "legacy"):
            avatar[field] = avatar[field] or None
        require(avatar["known"] and avatar["limits"], f"Missing claim or caveat: {avatar_id}")

    details = indexed(rows(evidence, "profile_details.psv"), "avatar")
    require(details.keys() == avatars.keys(), "Avatar profile details mismatch")
    for avatar_id, detail in details.items():
        avatars[avatar_id]["perspective"] = {
            "temperament": detail["temperament"] or None,
            "philosophy": detail["philosophy"] or None,
            "struggle": detail["struggle"] or None,
            "sourceRefs": evidence_refs(detail["refs"]),
        }

    succession = []
    successors = {}
    predecessors = set()
    for edge in rows(evidence, "succession.psv"):
        first, following = edge["from"], edge["to"]
        require(first in avatars and following in avatars, f"Unknown Avatar in succession: {edge}")
        require(first not in successors and following not in predecessors, f"Ambiguous succession: {edge}")
        require(
            avatars[first]["coverage"] == avatars[following]["coverage"] == "profile",
            f"Succession placed an attested-only identity: {edge}",
        )
        successors[first] = following
        predecessors.add(following)
        succession.append({"from": first, "to": following, "sourceRefs": evidence_refs(edge["refs"])})
    require("wan" not in successors and "wan" not in predecessors, "Unknown link to first Avatar")
    require("korra" not in successors, "Succession continues past scope")
    for first in successors:
        visited = set()
        while first in successors:
            require(first not in visited, "Circular succession")
            visited.add(first)
            first = successors[first]

    memories = indexed(rows(evidence, "memories.psv"))
    for memory in memories.values():
        require(
            memory["rememberedAvatar"] in avatars and memory["witnessAvatar"] in avatars
            and memory["rememberedAvatar"] != memory["witnessAvatar"],
            f"Invalid past-life connection: {memory['id']}",
        )
        require(memory["kind"] in {"guidance", "inherited-memory", "historical-knowledge"}, "Bad connection kind")
        memory["sourceRefs"] = evidence_refs(memory.pop("refs"))

    events = indexed(rows(evidence, "events.psv"))
    seen = {}
    latest_era = -1
    for event in events.values():
        era = event["era"]
        require(era in ERAS, f"Unknown era: {era}")
        era_order = tuple(ERAS).index(era)
        require(era_order >= latest_era, f"Event outside era order: {event['id']}")
        latest_era = era_order
        require(event["precision"] in {"relative", "approximate", "uncertain"}, f"Bad precision: {event['id']}")
        event["after"] = links(event["after"], seen)
        event["characterIds"] = [hall[name]["id"] for name in links(event.pop("people"), hall)]
        event["avatarIds"] = links(event.pop("avatars"), avatars)
        event["placeIds"] = links(event.pop("places"), atlas)
        event["sourceRefs"] = evidence_refs(event.pop("refs"))
        require(event["when"] and event["event"] and event["consequence"], f"Incomplete event: {event['id']}")
        seen[event["id"]] = event

    wisdom = indexed(rows(evidence, "wisdom.psv"))
    wisdom_groups = {theme: [] for theme in THEMES}
    for entry in wisdom.values():
        theme, episode = entry["theme"], entry.pop("episode")
        require(theme in THEMES and episode in chapters, f"Bad theme or episode: {entry['id']}")
        entry["episodeId"] = episode
        character = entry.pop("character")
        require(character in hall, f"Unresolved character: {character}")
        entry["characterId"] = hall[character]["id"]
        context = entry.pop("context")
        require(context and all(entry[key] for key in ("meaning", "emotional", "reflection")), f"Incomplete wisdom: {entry['id']}")
        crosschecks = links(entry.pop("crosscheck"), sources)
        require(all(sources[key]["kind"] == "secondary" for key in crosschecks), "Invalid scene crosscheck")
        entry["scene"] = {"description": context, "sourceRefs": evidence_refs(",".join([episode, *crosschecks]))}
        entry["interpretation"] = {
            "meaning": entry.pop("meaning"),
            "emotionalSignificance": entry.pop("emotional"),
            "reflection": entry.pop("reflection"),
        }
        entry["communityRefs"] = links(entry.pop("community"), sources)
        require(all(sources[key]["kind"] == "community" for key in entry["communityRefs"]), "Invalid community reference")
        wisdom_groups[theme].append(entry["id"])
    require(all(wisdom_groups.values()), "A wisdom theme is empty")
    daily_order = [key for group in zip_longest(*wisdom_groups.values()) for key in group if key is not None]

    anonymous = {
        "sourceRefs": evidence_refs("ATLA-B01-E03,ATLA-B02-E01,studio"),
        "description": "Temple statues and past-life visions depict unnamed Avatars. The studio timeline describes over ninety lives between Wan and Yangchen, without identifying them individually.",
        "limits": "No count is derived from the illustrations. Repeated or ambiguous depictions do not receive invented identities or exact succession positions.",
    }
    used = set(anonymous["sourceRefs"])
    for group in (avatars.values(), succession, memories.values(), events.values()):
        for record in group:
            used.update(record["sourceRefs"])
    for avatar in avatars.values():
        used.update(avatar["perspective"]["sourceRefs"])
    for entry in wisdom.values():
        used.update(entry["scene"]["sourceRefs"])
        used.update(entry["communityRefs"])
    require(set(sources) <= used, f"Unused sources: {sorted(set(sources) - used)}")
    for identifier in [*sources, *avatars, *events, *memories, *wisdom]:
        require(re.fullmatch(r"[a-z0-9_-]+", identifier), f"Unsafe ID: {identifier}")

    return {
        "schemaVersion": 2,
        "series": ["ATLA", "LOK"],
        "eraLabels": ERAS,
        "themeLabels": THEMES,
        "avatars": list(avatars.values()),
        "directSuccession": succession,
        "pastLifeConnections": list(memories.values()),
        "anonymousEvidence": anonymous,
        "events": list(events.values()),
        "wisdom": list(wisdom.values()),
        "dailyWisdomOrder": daily_order,
        "sources": [references[key] for key in sorted(used)],
        "coverage": {
            "avatarTiers": dict(Counter(avatar["coverage"] for avatar in avatars.values())),
            "eventEras": dict(Counter(event["era"] for event in events.values())),
            "wisdomThemes": {theme: len(group) for theme, group in wisdom_groups.items()},
            "wisdomSeries": dict(Counter(entry["episodeId"].split("-")[0] for entry in wisdom.values())),
        },
    }


def render(evidence=EVIDENCE):
    return json.dumps(build(evidence), ensure_ascii=False, indent=2) + "\n"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Verify that the public export is current")
    args = parser.parse_args()
    content = render()
    if args.check:
        require(EXPORT.read_text(encoding="utf-8") == content, "Avatar Legacy export is stale")
        print("Avatar Legacy export verified.")
        return
    EXPORT.write_text(content, encoding="utf-8")
    print(f"Avatar Legacy export written ({len(content.encode('utf-8')):,} bytes).")


if __name__ == "__main__":
    main()
