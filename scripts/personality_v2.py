"""Offline character matching from curated observations, without dialogue ingestion."""
import csv
import json
import math
from collections import Counter, defaultdict
from itertools import combinations
from statistics import mean

from personality import BOOKS, EVIDENCE, PUBLIC, ROOT, read

EXTRA = ROOT / "scripts/evidence/personality_expansion.psv"
# Inherited rows can be corrected here without rewriting the archived baseline.
REVIEWED_OVERRIDES = {
    ("Tenzin", "LOK-B01-E06"): {
        "signals": "risk-,duty+,strategy+",
        "motivation": "protect others",
        "event": "Tenzin argues that the arena should close following Amon's threat.",
        "interpretation": "He favors reducing the immediate danger. Lin's security plan reflects a different decision.",
        "context": "work",
    },
    ("Opal Beifong", "LOK-B03-E07"): {
        "episode": "LOK-B03-E06",
        "event": "Opal decides to leave Zaofu to study airbending at the Northern Air Temple.",
        "interpretation": "She chooses training away from family support and familiar surroundings.",
        "context": "training",
    },
    ("Shiro Shinobi", "LOK-B01-E06"): {
        "signals": "duty+",
        "interpretation": "His performance supports a narrow reading of professional follow-through.",
        "context": "work",
    },
}
DIMENSIONS = {
    "care": ("Instrumental choices", "Protective concern", "Whose costs does the character accept or disregard?"),
    "risk": ("Preserves safety", "Accepts personal danger", "What risk does the character choose when a safer path is available?"),
    "regulation": ("Acts while emotionally reactive", "Pauses or acts deliberately", "How does the character respond to provocation or distress?"),
    "agency": ("Defers to others", "Acts on own judgment", "Who sets the terms of a consequential choice?"),
    "loyalty": ("Breaks or deprioritizes a commitment", "Upholds a commitment at a cost", "What does the character do when a relationship conflicts with another goal?"),
    "ambition": ("Declines or limits advancement", "Pursues greater influence or achievement", "Does the character seek to extend the scope of power or accomplishment?"),
    "lead": ("Follows or delegates direction", "Coordinates and guides others", "Does the character organize others rather than merely hold a title?"),
    "strategy": ("Acts without checking or planning", "Plans, tests or uses leverage", "Does the action account for indirect effects or competing options?"),
    "flex": ("Sticks with an approach", "Revises an approach", "What changes after feedback or new evidence?"),
    "play": ("Sets levity aside", "Uses humor, play or performance", "Does the character bring room for play to the situation?"),
    "ideal": ("Makes an instrumental compromise", "Maintains a principle at a cost", "How does the character navigate a specific constraint versus a stated value?"),
    "forgive": ("Withholds trust or seeks accountability", "Reopens a relationship after harm", "What changes when the character has reason to blame someone?"),
    "duty": ("Sets an obligation aside", "Accepts responsibility at a cost", "What obligation does the action honor or leave unmet?"),
    "recognition": ("Steps away from attention or status", "Seeks credit, approval or status", "How does the character act when recognition is on offer?"),
    "resolution": ("Escalates or coerces", "Seeks dialogue or de-escalation", "How does the character address another party's resistance?"),
}
FAMILIES = (
    ("care", "loyalty", "forgive"), ("risk", "regulation", "resolution"),
    ("agency", "ambition", "recognition"), ("lead", "strategy", "flex"),
    ("ideal", "duty"), ("play",),
)
FAMILY_WEIGHTS = {axis: 1 / len(group) for group in FAMILIES for axis in group}
SERIES = ("ATLA", "LOK")
SCOPES = ("all", "opposite", *SERIES, *BOOKS)


def evidence_data():
    voices = read("data/public/analysis.json")["characters"]
    roster = {book: [row["id"] for row in sorted(voices, key=lambda row: -row["words"])
                     if row["scope"] == book] for book in BOOKS}
    people = {p["id"]: p["name"] for p in read("frontend/src/characters/hall.json")["people"]}
    names = {name: pid for pid, name in people.items()}
    episodes = {e["id"]: e for e in read("frontend/src/books/chapters.json")}
    ledger = []
    grouped = defaultdict(list)
    seen = set()
    for path in (EVIDENCE, EXTRA):
        with path.open() as stream:
            for row in csv.DictReader(stream, delimiter="|"):
                if path == EVIDENCE:
                    row.update(REVIEWED_OVERRIDES.get((row["character"], row["episode"]), {}))
                episode = row["episode"]
                book = episode.rsplit("-", 1)[0]
                pid = names[row["character"]]
                assert pid in roster[book] and episode in episodes
                key = (pid, episode, row["event"])
                assert key not in seen
                seen.add(key)
                signals = {}
                for signal in row["signals"].split(","):
                    axis, sign = signal[:-1], signal[-1]
                    assert axis in DIMENSIONS and axis not in signals and sign in "+-"
                    signals[axis] = 1 if sign == "+" else -1
                for scope in (book, book.split("-")[0]):
                    grouped[(pid, scope)].append(len(ledger))
                ledger.append({
                    "character": pid, "episode": episode,
                    "context": row.get("context", "legacy"), "action": row["event"],
                    "reading": row["interpretation"], "inferredMotive": row["motivation"],
                    "episodeSource": episodes[episode]["source"], "signals": signals,
                })
    return roster, {pid: people[pid] for pid in sorted({p for ids in roster.values() for p in ids})}, ledger, grouped


def summarize(indices, ledger):
    """Average within episode, then within book. Series gives each observed book equal weight."""
    by_axis = defaultdict(lambda: defaultdict(list))
    for i in indices:
        row = ledger[i]
        for axis, value in row["signals"].items():
            by_axis[axis][row["episode"]].append((value, i))
    output = {}
    for axis, episodes in sorted(by_axis.items()):
        by_book = defaultdict(list)
        for episode, votes in episodes.items():
            by_book[episode.rsplit("-", 1)[0]].append(mean(v for v, _ in votes))
        flat = [entry for votes in episodes.values() for entry in votes]
        directions = {v for v, _ in flat}
        output[axis] = {
            "value": round(mean(mean(v) for v in by_book.values()), 4),
            "episodes": len(episodes),
            "books": len(by_book),
            "mixed": len(directions) > 1,
            "observations": [i for _, i in flat],
        }
    return output


def scores(left, right):
    shared = sorted(left.keys() & right.keys())
    if len(shared) < 3:
        return None
    distances = {axis: abs(left[axis]["value"] - right[axis]["value"]) / 2 for axis in shared}
    weights = {
        axis: math.sqrt(min(3, left[axis]["episodes"], right[axis]["episodes"]))
        for axis in shared
    }
    distance = sum(distances[k] * weights[k] for k in shared) / sum(weights.values())
    family = sum(distances[k] * FAMILY_WEIGHTS[k] for k in shared) / sum(FAMILY_WEIGHTS[k] for k in shared)
    return (
        round(1 - distance, 4), round(1 - family, 4),
        round(1 - math.sqrt(mean(d ** 2 for d in distances.values())), 4),
    )


def profile_variants(profile, ledger):
    indices = profile["observations"]
    episodes = {ledger[i]["episode"] for i in indices}
    return [summarize([i for i in indices if ledger[i]["episode"] != omitted], ledger)
            for omitted in sorted(episodes)]


def build_pairs(profiles, ledger):
    variants = [profile_variants(p, ledger) for p in profiles]
    result = []
    for (i, left), (j, right) in combinations(enumerate(profiles), 2):
        if min(left["episodeCount"], right["episodeCount"]) < 2:
            continue
        if left["character"] == right["character"] and set(left["observations"]) & set(right["observations"]):
            continue
        a, b = left["axes"], right["axes"]
        measures = scores(a, b)
        if not measures:
            continue
        shared = sorted(a.keys() & b.keys())
        repeated = [k for k in shared if min(a[k]["episodes"], b[k]["episodes"]) >= 2]
        omissions = [scores(v, b) for v in variants[i]] + [scores(a, v) for v in variants[j]]
        available = [v[0] for v in omissions if v is not None]
        repeated_score = scores({k: a[k] for k in repeated}, {k: b[k] for k in repeated})
        overlap = (
            {ledger[n]["episode"] for n in left["observations"]}
            & {ledger[n]["episode"] for n in right["observations"]}
        )
        isolated = [
            [n for n in p["observations"] if ledger[n]["episode"] not in overlap]
            for p in (left, right)
        ]
        separate = None
        if overlap and all(len({ledger[n]["episode"] for n in selection}) >= 2 for selection in isolated):
            separate = scores(*(summarize(selection, ledger) for selection in isolated))
        # The minimum is a stability check, not a confidence limit.
        minimum, maximum = (min(available), max(available)) if available else (None, None)
        result.append({
            "a": i, "b": j, "score": measures[0], "familyWeighted": measures[1], "rms": measures[2],
            "axisCount": len(shared), "repeatedAxes": len(repeated), "repeatedScore": repeated_score[0] if repeated_score else None,
            "sharedEpisodeCount": len(overlap), "withoutSharedEpisodes": separate[0] if separate else None,
            "omissionSpan": [minimum, maximum], "omissionsUsable": len(available), "omissions": len(omissions),
        })
    return result


def explain(pair, profiles, ledger):
    a, b = (profiles[pair[k]] for k in ("a", "b"))
    left, right = a["axes"], b["axes"]
    shared = left.keys() & right.keys()
    close = sorted((k for k in shared if left[k]["value"] * right[k]["value"] > 0),
                   key=lambda k: (-min(left[k]["episodes"], right[k]["episodes"]),
                                  abs(left[k]["value"] - right[k]["value"]), k))
    different = sorted((k for k in shared if abs(left[k]["value"] - right[k]["value"]) >= .5),
                       key=lambda k: (-abs(left[k]["value"] - right[k]["value"]), k))

    def best(p, axis):
        record = p[axis]
        return min(record["observations"], key=lambda i: (abs(ledger[i]["signals"][axis] - record["value"]),
                                                           ledger[i]["context"] == "legacy", i))

    def detail(k):
        return {"axis": k, "observations": [best(left, k), best(right, k)]}

    return {
        "shared": [detail(k) for k in close[:2]], "differences": [detail(k) for k in different[:2]],
        "sharedInferredMotives": sorted(a["inferredMotives"].keys() & b["inferredMotives"].keys()),
        "evidenceGaps": [sorted(p["axes"].keys() - q["axes"].keys())
                         for p, q in ((a, b), (b, a))],
        "otherInferredMotives": [sorted(p["inferredMotives"].keys() - q["inferredMotives"].keys())
                                 for p, q in ((a, b), (b, a))],
    }


def match_groups(profiles, pairs, ledger):
    pair_index = {}
    for i, p in enumerate(pairs):
        pair_index[(p["a"], p["b"])] = i
    by_character = defaultdict(list)
    for i, p in enumerate(profiles):
        by_character[p["character"]].append(i)
    explanations = {}

    def evidence_supported(pair):
        low = pair["omissionSpan"][0]
        return (pair["axisCount"] >= 5 and pair["repeatedAxes"] >= 2
                and pair["omissionsUsable"] == pair["omissions"]
                and low is not None and min(low, pair["familyWeighted"], pair["rms"]) >= .7)

    groups = []
    changes = Counter()
    for anchor, a in enumerate(profiles):
        for scope in SCOPES:
            destination = ("LOK" if a["scope"].startswith("ATLA") else "ATLA") if scope == "opposite" else scope
            candidates = []
            for identity, entries in by_character.items():
                if identity == a["character"]:
                    continue
                if destination == "all":
                    eligible = [i for i in entries if profiles[i]["scope"] in SERIES] or entries
                    eligible = [max(eligible, key=lambda i: profiles[i]["episodeCount"])]
                else:
                    eligible = [i for i in entries if profiles[i]["scope"] == destination]
                for target in eligible:
                    index = pair_index.get(tuple(sorted((anchor, target))))
                    if index is not None:
                        candidates.append((target, index))
            if not candidates:
                continue
            stronger = [(target, idx) for target, idx in candidates if evidence_supported(pairs[idx])]
            pool = stronger or candidates
            if len(pool) >= 3:
                changes["queriesWithThreeCandidates"] += 1
                peaks = [{i for i, p in pool if pairs[p][key] >= max(pairs[r][key] for _, r in pool) - .00001}
                         for key in ("score", "familyWeighted", "rms")]
                changes["tiedPrimaryLeaders"] += len(peaks[0]) > 1
                changes["changedLeaderSet"] += not peaks[0] == peaks[1] == peaks[2]
            # Keep close candidates together. Display order inside a band is evidence breadth.
            best = max(pairs[idx]["score"] for _, idx in pool)
            band = [(target, idx) for target, idx in pool if best - pairs[idx]["score"] <= .0251]
            band.sort(key=lambda entry: (-pairs[entry[1]]["repeatedAxes"], -pairs[entry[1]]["axisCount"], entry[0]))
            for _, idx in band:
                if idx not in explanations:
                    explanations[idx] = explain(pairs[idx], profiles, ledger)
            groups.append({
                "anchor": anchor, "scope": scope, "available": len(candidates),
                "supported": len(stronger), "band": [idx for _, idx in band],
                "quality": "supported_story_candidates" if stronger else "exploratory_only",
            })
    return groups, explanations, dict(changes)


def editorial_records(profiles, ledger, people):
    names = {name: pid for pid, name in people.items()}
    evidence_lookup = {}
    for i, row in enumerate(ledger):
        evidence_lookup.setdefault((row["character"], row["episode"]), i)
    profiles_lookup = {(p["character"], p["scope"]): i for i, p in enumerate(profiles)}
    directory = EXTRA.parent
    parallels = []
    with (directory / "personality_parallels.psv").open() as stream:
        for row in csv.DictReader(stream, delimiter="|"):
            ids = [names[row[side]] for side in ("left", "right")]
            entries = [profiles_lookup[pid, row[side + "_scope"]] for pid, side in zip(ids, ("left", "right"))]
            observations = [evidence_lookup[pid, row[side + "_episode"]] for pid, side in zip(ids, ("left", "right"))]
            assert all(i in profiles[j]["observations"] for i, j in zip(observations, entries))
            parallels.append({
                "profiles": entries, "observations": observations, "parallel": row["parallel"],
                "difference": row["difference"], "reliability": row["caveat"],
            })
    journeys = []
    with (directory / "personality_journeys.psv").open() as stream:
        for row in csv.DictReader(stream, delimiter="|"):
            pid = names[row["character"]]
            journeys.append({
                "character": pid, "observations": [evidence_lookup[pid, row[k]] for k in ("earlier", "later")],
                "continuity": row["continuity"], "change": row["change"], "limit": row["limit"],
            })
    return parallels, journeys



def generate():
    roster, people, ledger, grouped = evidence_data()
    profiles = []
    for (pid, scope), indices in sorted(grouped.items()):
        episodes = {ledger[i]["episode"] for i in indices}
        bases = sorted({e.rsplit("-", 1)[0] for e in episodes})
        profiles.append({
            "character": pid, "scope": scope, "coveredBooks": bases,
            "episodeCount": len(episodes), "observations": indices, "axes": summarize(indices, ledger),
            "inferredMotives": dict(Counter(ledger[i]["inferredMotive"] for i in indices)),
        })
    pairs = build_pairs(profiles, ledger)
    groups, explanations, sensitivity = match_groups(profiles, pairs, ledger)
    parallels, journeys = editorial_records(profiles, ledger, people)
    return {
        "version": 2, "books": BOOKS, "roster": roster, "people": people, "dimensions": DIMENSIONS,
        "evidence": ledger, "profiles": profiles, "pairs": pairs, "candidateGroups": groups,
        "explanations": explanations, "sensitivity": sensitivity,
        "reviewedParallels": parallels, "journeys": journeys,
    }


if __name__ == "__main__":
    data = generate()
    path = PUBLIC / "personality_profiles_v2.json"
    path.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":"), allow_nan=False) + "\n")
    print(" / ".join(f"{len(data[key])} {key}" for key in ("people", "evidence", "profiles", "pairs", "candidateGroups")))
    print(data["sensitivity"])
