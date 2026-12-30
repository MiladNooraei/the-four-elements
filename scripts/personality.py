"""Build episode-grounded interpretive profiles using public metadata and original notes."""
import csv
import json
from collections import Counter, defaultdict
from itertools import combinations
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "data/public"
EVIDENCE = ROOT / "scripts/evidence/personality.psv"
AXES = {
    "care": ["instrumental treatment", "protective concern"],
    "risk": ["risk avoidance", "risk acceptance"],
    "regulation": ["reactive response", "deliberate restraint"],
    "agency": ["deference", "self-directed action"],
    "flex": ["holding course", "revising approach"],
    "resolution": ["coercion or escalation", "dialogue or restraint"],
}
BOOKS = {
    "ATLA-B01": "Water", "ATLA-B02": "Earth", "ATLA-B03": "Fire",
    "LOK-B01": "Air", "LOK-B02": "Spirits", "LOK-B03": "Change", "LOK-B04": "Balance",
}
# Related axes share influence in the grouped alternative.
GROUP_WEIGHTS = dict(care=1, risk=1, regulation=.5, agency=1, flex=1, resolution=.5)


def read(path):
    return json.loads((ROOT / path).read_text())


def summarize(indices, evidence):
    votes = defaultdict(list)
    for idx in indices:
        for key, value in evidence[idx]["signals"].items():
            votes[key].append((value, idx))
    return {key: {
        "direction": sum(value for value, _ in entries) / len(entries),
        "evidence": [idx for _, idx in entries],
        "quality": "multiple_episodes" if len({evidence[i]["episode"] for _, i in entries}) > 1 else "single_episode",
    } for key, entries in sorted(votes.items())}


def comparison(a, b, weights=None, policy="observed"):
    overlap = sorted(a.keys() & b.keys())
    if policy == "repeated":
        overlap = [k for k in overlap if a[k]["quality"] == b[k]["quality"] == "multiple_episodes"]
    if len(overlap) < 3:
        return None
    weights = weights or dict.fromkeys(AXES, 1)
    distances = [(abs(a[k]["direction"] - b[k]["direction"]) / 2, weights[k]) for k in overlap]
    return 1 - sum(d * w for d, w in distances) / sum(w for _, w in distances)


def repeated_score(a, b):
    score = comparison(a, b, policy="repeated")
    return None if score is None else round(score, 3)


def sensitivity(profiles, comparisons):
    """Compare sets of tied leaders at the same profile and target scope."""
    queries = defaultdict(list)
    for result in comparisons:
        i, j = result["a"], result["b"]
        queries[i, profiles[j]["scope"]].append((j, result))
        queries[j, profiles[i]["scope"]].append((i, result))

    def leaders(candidates, measure):
        usable = [(i, row[measure]) for i, row in candidates if row[measure] is not None]
        best = max((v for _, v in usable), default=None)
        return {i for i, v in usable if v == best}

    qualifying = [candidates for candidates in queries.values() if len(candidates) >= 3]
    return {
        "queriesWithThreeCandidates": len(qualifying),
        "tiedLeaders": sum(len(leaders(c, "similarity")) > 1 for c in qualifying),
        "changedLeaderSetWithGroupedWeights": sum(
            leaders(c, "similarity") != leaders(c, "groupedWeights") for c in qualifying
        ),
        "noRepeatedEvidenceComparison": sum(not leaders(c, "repeatedOnly") for c in qualifying),
        "maximumOverlapPairs": sum(r["similarity"] == 1 for r in comparisons),
        "pairsLosingCoverageOnSceneOmission": sum(
            r["leaveOneEligible"][0] < r["leaveOneEligible"][1] for r in comparisons
        ),
    }


def generate():
    voices = read("data/public/analysis.json")["characters"]
    people = {p["id"]: p["name"] for p in read("frontend/src/characters/hall.json")["people"]}
    names = {name: pid for pid, name in people.items()}
    episodes = {e["id"]: e for e in read("frontend/src/books/chapters.json")}
    roster = {scope: [p["id"] for p in sorted(voices, key=lambda p: -p["words"]) if p["scope"] == scope]
              for scope in BOOKS}
    expected = {(pid, scope) for scope, ids in roster.items() for pid in ids}
    index = defaultdict(list)
    evidence = []
    seen = set()
    with EVIDENCE.open() as file:
        for row in csv.DictReader(file, delimiter="|"):
            name, ep = row["character"], row["episode"]
            pid, scope = names[name], ep.rsplit("-", 1)[0]
            assert (pid, scope) in expected and ep in episodes and (pid, ep) not in seen
            seen.add((pid, ep))
            raw = row["signals"].split(",")
            signals = {token[:-1]: 1 if token[-1] == "+" else -1 for token in raw}
            assert len(signals) == len(raw) and set(signals) <= AXES.keys()
            assert all(token[-1] in "+-" for token in raw)
            assert all(row[k].strip() for k in ("event", "interpretation", "motivation"))
            for period in (scope, scope.split("-")[0]):
                index[(pid, period)].append(len(evidence))
            evidence.append({
                "id": pid, "episode": ep, "signals": signals,
                "motivation": row["motivation"], "event": row["event"],
                "interpretation": row["interpretation"], "episodeSource": episodes[ep]["source"],
            })
    assert expected <= index.keys()
    profiles = []
    for (pid, scope), indices in sorted(index.items()):
        profiles.append({
            "id": pid, "scope": scope, "evidence": indices, "axes": summarize(indices, evidence),
            "motivations": dict(sorted(Counter(evidence[i]["motivation"] for i in indices).items())),
            "quality": "limited" if len(indices) == 1 else "provisional",
        })
    results = []
    for (i, a), (j, b) in combinations(enumerate(profiles), 2):
        if a["id"] == b["id"] and set(a["evidence"]) & set(b["evidence"]):
            continue
        if min(len(a["evidence"]), len(b["evidence"])) < 2:
            continue
        axes_a, axes_b = a["axes"], b["axes"]
        score = comparison(axes_a, axes_b)
        if score is None:
            continue
        variants = [
            comparison(summarize([n for n in p["evidence"] if n != omitted], evidence), other["axes"])
            for p, other in ((a,b), (b,a)) for omitted in p["evidence"]
        ]
        available = [v for v in variants if v is not None]
        results.append({
            "a": i, "b": j, "sharedAxes": sorted(axes_a.keys() & axes_b.keys()),
            "similarity": round(score, 3),
            "groupedWeights": round(comparison(axes_a, axes_b, GROUP_WEIGHTS), 3),
            "repeatedOnly": repeated_score(axes_a, axes_b),
            "leaveOneRange": [round(min(available), 3), round(max(available), 3)] if available else None,
            "leaveOneEligible": [len(available), len(variants)],
            "sharedMotivations": sorted(a["motivations"].keys() & b["motivations"].keys()),
        })
    return {
        "version": 1, "axes": AXES, "books": BOOKS, "roster": roster,
        "people": {pid: people[pid] for pid in sorted({pid for pid, _ in expected})},
        "evidence": evidence, "profiles": profiles, "comparisons": results,
        "sensitivity": sensitivity(profiles, results),
    }


if __name__ == "__main__":
    data = generate()
    target = PUBLIC / "personality_echoes.json"
    target.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":"), allow_nan=False) + "\n")
    print(*(f"{len(data[key])} {key}" for key in ("people", "evidence", "profiles", "comparisons")), sep=" · ")
