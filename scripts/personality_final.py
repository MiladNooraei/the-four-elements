"""Final offline personality review and benchmark. Preserves the v2 research snapshot."""
import csv
import json
import math
from collections import Counter, defaultdict
from itertools import combinations
from statistics import mean

from personality import PUBLIC, ROOT, read
from personality_quiz import compare as legacy_quiz, eligible_profiles, prototype_answers, question_bank
from personality_v2 import DIMENSIONS, FAMILY_WEIGHTS, SERIES, summarize

EVIDENCE = ROOT / "scripts/evidence"
MODES = ("manhattan", "euclidean", "cosine", "evidence", "family", "equal")
QUIZ_AXES = {"care", "risk", "regulation", "agency", "loyalty", "strategy", "flex",
             "play", "ideal", "forgive", "duty", "recognition", "resolution", "lead"}
MIN_SHARED = 4
MIN_ANSWERS = 6
BAND = .035


def rows(name):
    with (EVIDENCE / name).open() as stream:
        return list(csv.DictReader(stream, delimiter="|"))


def signals(text):
    result = {token[:-1]: int(token[-1] == "+") * 2 - 1 for token in text.split(",")}
    assert set(result) <= DIMENSIONS.keys() and all(t[-1] in "+-" for t in text.split(","))
    return result


def reviewed_data(base):
    ledger = [dict(row) for row in base["evidence"]]
    audit = []
    for row in rows("personality_review_v3.psv"):
        i = int(row["index"])
        original = ledger[i]["signals"]
        fresh = signals(row["recode"])
        agreement = sum(original.get(k) == fresh.get(k) for k in original.keys() & fresh.keys())
        audit.append({"index": i, "original": original, "recoded": fresh, "decision": row["decision"],
                      "reason": row["review"], "sharedSigns": agreement})
        if row["decision"] == "adopt":
            ledger[i]["signals"] = fresh
    names = {name: pid for pid, name in base["people"].items()}
    episodes = {r["id"]: r for r in read("frontend/src/books/chapters.json")}
    grouped = {(p["character"], p["scope"]): list(p["observations"]) for p in base["profiles"]}
    for row in rows("personality_selective_v3.psv"):
        pid = names[row["character"]]
        episode = row["episode"]
        scopes = episode.rsplit("-", 1)[0], episode.split("-")[0]
        for scope in scopes:
            grouped[pid, scope].append(len(ledger))
        ledger.append({
            "character": pid, "episode": episode, "context": row["context"],
            "action": row["event"], "reading": row["interpretation"],
            "inferredMotive": row["motivation"], "episodeSource": episodes[episode]["source"],
            "signals": signals(row["signals"]), "supplemental": True,
        })
    profiles = [make_profile(pid, scope, indices, ledger) for (pid, scope), indices in grouped.items()]
    return ledger, profiles, audit


def make_profile(pid, scope, indices, ledger):
    episodes = sorted({ledger[i]["episode"] for i in indices})
    return {"character": pid, "scope": scope, "observations": indices,
            "episodeCount": len(episodes), "axes": summarize(indices, ledger),
            "coveredBooks": sorted({e.rsplit("-", 1)[0] for e in episodes}),
            "inferredMotives": dict(Counter(ledger[i]["inferredMotive"] for i in indices))}


def distance(left, right, mode):
    common = sorted(left.keys() & right.keys())
    if len(common) < MIN_SHARED:
        return None
    x = [left[k]["value"] for k in common]
    y = [right[k]["value"] for k in common]
    support = [math.sqrt(min(3, left[k]["episodes"], right[k]["episodes"])) for k in common]
    weights = [w * FAMILY_WEIGHTS[k] for k, w in zip(common, support)] if mode == "family" else support
    if mode == "equal":
        weights = [1] * len(common)
    total = sum(weights)
    errors = [abs(a - b) / 2 for a, b in zip(x, y)]
    if mode == "cosine":
        norm = math.sqrt(sum(w*a*a for w,a in zip(weights,x)) * sum(w*b*b for w,b in zip(weights,y)))
        return (1 + sum(w*a*b for w,a,b in zip(weights,x,y)) / norm) / 2 if norm else None
    if mode == "euclidean":
        return 1 - math.sqrt(sum(w * d*d for w,d in zip(weights,errors)) / total)
    agreement = 1 - sum(w*d for w,d in zip(weights,errors)) / total
    if mode == "coverage":
        return total
    if mode == "evidence":
        # Conservative shrinkage of the agreement, not imputation of absent traits.
        return .5 + (agreement - .5) * total / (total + 4)
    return agreement


def questions():
    items = [
        {"id": f"s{i + 1:02}", "axis": row["axis"], "scenario": row["scenario"],
         "options": [{"text": row["minus"], "value": -1}, {"text": row["plus"], "value": 1}]}
        for i, row in enumerate(rows("personality_quiz_final.psv"))
    ]
    assert len(items) == len(QUIZ_AXES) and {q["axis"] for q in items} == QUIZ_AXES
    return items


def quiz_vector(answers, items):
    allowed = {item["id"]: item["axis"] for item in items}
    answered = {}
    for item, response in answers.items():
        if item not in allowed or response is None:
            continue
        if response not in (-1, 0, 1):
            raise ValueError("Expected a pole, varies, or skip")
        # "Depends" counts as a response but supplies no directional evidence.
        if response:
            answered[allowed[item]] = {"value": response, "episodes": 1}
    return answered


def infer_choices(profile, items, cutoff=.35):
    return {q["id"]: (1 if x >= cutoff else -1 if x <= -cutoff else 0)
            for q in items if (x := profile["axes"].get(q["axis"], {}).get("value")) is not None}


def rank(vector, references, mode):
    scores = {}
    for profile in references:
        value = distance(vector, profile["axes"], mode)
        if value is None:
            continue
        cid = profile["character"]
        # Same identity must occupy at most one candidate slot.
        if cid not in scores or value > scores[cid][0]:
            scores[cid] = (value, profile)
    return sorted(scores.values(), key=lambda entry: -entry[0])


def result_band(ranked, minimum=.64):
    if not ranked or ranked[0][0] < minimum:
        return [], "weak"
    group = [p for score, p in ranked if ranked[0][0] - score <= BAND]
    return (group, "plausible") if len(group) <= 3 else ([], "ambiguous")


def match_quiz(answers, items, references, mode="evidence", ledger=None):
    vector = quiz_vector(answers, items)
    if len(vector) < MIN_ANSWERS:
        return {"status": "more_evidence_needed", "results": []}
    ranked = rank(vector, references, mode)
    group, status = result_band(ranked)
    results = []
    for p in group:
        common = sorted(vector.keys() & p["axes"].keys())
        same = [k for k in common if vector[k]["value"] * p["axes"][k]["value"] >= .5]
        different = [k for k in common if vector[k]["value"] * p["axes"][k]["value"] <= -.5]
        observations = []
        if ledger is not None:
            for axis, keys in ((1, same[:2]), (-1, different[:1])):
                for k in keys:
                    choices = [i for i in p["axes"][k]["observations"]
                               if ledger[i]["signals"][k] == axis * vector[k]["value"]]
                    if choices:
                        observations.append({"axis": k, "index": choices[0], "role": "shared" if axis == 1 else "difference"})
        results.append({"character": p["character"], "scope": p["scope"], "sharedTendencies": same[:3],
                        "contrastingTendencies": different[:2], "evidence": observations})
    return {"status": status, "results": results}


def split(profiles, ledger, parity, old=False):
    reference, queries = [], []
    for p in profiles:
        if p["scope"] not in SERIES:
            continue
        by_book = defaultdict(set)
        for i in p["observations"]:
            ep = ledger[i]["episode"]
            by_book[ep.rsplit("-", 1)[0]].add(ep)
        if old:
            training = {ep for eps in by_book.values() for ep in sorted(eps)[::2]}
        else:
            training = {ep for eps in by_book.values() for ep in eps if int(ep[-2:]) % 2 == parity}
        for dest, train in ((reference, True), (queries, False)):
            selected = [i for i in p["observations"] if (ledger[i]["episode"] in training) == train]
            row = make_profile(p["character"], p["scope"], selected, ledger)
            if row["episodeCount"] >= (3 if old and train else 2):
                dest.append(row)
    if old:
        keys = {(p["character"], p["scope"]) for p in reference}
        queries = [p for p in queries if (p["character"], p["scope"]) in keys]
    return reference, queries


def fractional_hit(ranked, label, k):
    """Expected hit with uniform ordering within a numerical tie."""
    if not ranked:
        return 0.
    for score, profile in ranked:
        if profile["character"] == label:
            ahead = sum(s > score + 1e-9 for s, _ in ranked)
            tied = sum(abs(s - score) <= 1e-9 for s, _ in ranked)
            return min(1., max(0, k - ahead) / tied)
    return 0.


def metrics(cases):
    total = len(cases)
    return {
        "cases": total, "scored": sum(bool(ranked) for _, ranked in cases),
        "top1": round(sum(fractional_hit(r, k, 1) for k, r in cases), 4),
        "top3": round(sum(fractional_hit(r, k, 3) for k, r in cases), 4),
        "tiedFirst": sum(len(r) >= 2 and abs(r[0][0] - r[1][0]) < 1e-9 for _, r in cases),
        "sourceScorable": sum(any(p["character"] == k for _, p in r) for k, r in cases),
    }


def benchmark(folds, items, quiz=False, cut=.35, allow=MIN_ANSWERS):
    cases = defaultdict(list)
    random_hits = [0., 0.]
    for references, queries in folds:
        candidates = {p["character"] for p in references}
        index = {}
        for profile in references:
            pid = profile["character"]
            count = profile["episodeCount"]
            if pid not in index or count > index[pid][0]:
                index[pid] = (count, profile)
        simple = sorted(index.values(), key=lambda item: -item[0])
        for p in queries:
            label = p["character"]
            vector = quiz_vector(infer_choices(p, items, cutoff=cut), items) if quiz else p["axes"]
            confident = not quiz or len(vector) >= allow
            for name in (*MODES, "coverage"):
                cases[name].append((label, rank(vector, references, name) if confident else []))
            cases["mostObserved"].append((label, simple))
            if label in candidates:
                for i in range(2):
                    random_hits[i] += min(i * 2 + 1, len(candidates)) / len(candidates)
    return {**{name: metrics(entries) for name, entries in cases.items()},
            "randomExpected": {"top1": round(random_hits[0],4), "top3": round(random_hits[1],4)}}


def perturb(folds, items):
    counts = Counter()
    asked = Counter()
    outcomes = Counter()
    for references, queries in folds:
        for p in queries:
            def run(answers):
                result = match_quiz(answers, items, references)
                return {q["character"] for q in result["results"]}
            choices = infer_choices(p, items)
            prior = run(choices)
            counts["cases"] += 1
            if not prior:
                counts["abstained"] += 1
                continue
            outcomes.update(sorted(prior))
            counts["sourceInBand"] += p["character"] in prior
            reference = match_quiz(choices, items, references)
            counts["sourceScopeInBand"] += any(
                result["character"] == p["character"] and result["scope"] == p["scope"]
                for result in reference["results"]
            )
            for q, value in choices.items():
                if not value:
                    continue
                asked[q] += 1
                removed = run({**choices, q: None})
                flipped = run({**choices, q: -value})
                counts["attempts"] += 1
                counts["removalKeepsOverlap"] += bool(prior & removed)
                counts["flipKeepsOverlap"] += bool(prior & flipped)
                counts["removalAbstains"] += not removed
                counts["flipAbstains"] += not flipped
    return {**counts, "distinctOutcomes": len(outcomes),
            "outcomes": dict(outcomes.most_common()), "directionalAnswersTested": dict(asked)}


def separate_lenses(a, b):
    left, right = set(a["inferredMotives"]), set(b["inferredMotives"])
    # Values are narrowly supported decision themes, not alternate personality scores.
    categories = {
        "protect others": "protection", "protect family": "family care", "family": "family care",
        "fairness": "fair treatment", "justice": "accountability", "preserve life": "preserve life",
        "preserve balance": "balance", "duty": "obligation", "public service": "public obligation",
        "freedom": "individual freedom", "liberation": "liberation", "loyalty": "loyalty",
    }
    va, vb = ({categories[k] for k in motives if k in categories} for motives in (left, right))
    return {"motivesShared": sorted(left & right), "motivesOnly": [sorted(left-right), sorted(right-left)],
            "valueThemesShared": sorted(va & vb), "valueThemesOnly": [sorted(va-vb), sorted(vb-va)],
            "valueEvidence": "Inferred labels mapped to narrow value themes, not clinical or moral ratings."}


def additional_parallels(base, profiles, ledger):
    profile_index = {(p["character"], p["scope"]): i for i, p in enumerate(profiles)}
    names = {name: pid for pid, name in base["people"].items()}
    output = []
    for row in rows("personality_parallels_v3.psv"):
        indices = [profile_index[names[row[side]], row[side + "_scope"]] for side in ("left", "right")]
        evidence = [
            next(i for i in profiles[idx]["observations"] if ledger[i]["episode"] == row[side + "_episode"])
            for idx, side in zip(indices, ("left", "right"))
        ]
        output.append({"profiles": indices, "observations": evidence, "parallel": row["parallel"],
                       "difference": row["difference"], "reliability": row["caveat"]})
    return output


def weight_sensitivity(folds):
    queries = changed = removed = 0
    for references, items in folds:
        for q in items:
            vector = q["axes"]
            reference = rank(vector, references, "evidence")
            if not reference:
                continue

            def leaders(items):
                return {p["character"] for s,p in items if items[0][0] - s <= BAND}

            initial = leaders(reference)
            queries += 1
            changed += initial != leaders(rank(vector, references, "family"))
            alterations = []
            for axis in vector:
                smaller = {k:v for k,v in vector.items() if k != axis}
                alternatives = rank(smaller, references, "evidence")
                if alternatives:
                    alterations.append(bool(initial & leaders(alternatives)))
            removed += bool(alterations) and not all(alterations)
    return {"scoredQueries": queries, "differentWeightBands": changed,
            "atLeastOneAxisOmissionDisjoint": removed}


def response_consistency(folds, items, ledger):
    checked = positive = 0
    for references, examples in folds:
        for example in examples:
            answers = infer_choices(example, items)
            prior = match_quiz(answers, items, references, ledger=ledger)
            reordered = match_quiz(dict(reversed(list(answers.items()))), list(reversed(items)),
                                    list(reversed(references)), ledger=ledger)
            # An individual may have eligible profiles in two generations. Their underlying
            # scope choices can tie, so compare character bands independently of display order.
            ids = {p["character"] for p in prior["results"]}
            checks = {p["character"] for p in reordered["results"]}
            assert prior["status"] == reordered["status"] and ids == checks
            checked += 1
            positive += bool(ids)
    return {"orderInvariant": checked, "casesWithResult": positive}



def pair_diagnostics(base):
    coarse = Counter()
    pairs = []
    for (i,a),(j,b) in combinations(enumerate(base),2):
        common = a["axes"].keys() & b["axes"].keys()
        if a["character"] == b["character"] and set(a["observations"]) & set(b["observations"]):
            continue
        result = distance(a["axes"], b["axes"], "manhattan")
        if result is None:
            continue
        modes = {mode: round(value, 4) if (value := distance(a["axes"], b["axes"], mode)) is not None else None for mode in MODES}
        pairs.append([i,j,len(common),*[modes[name] for name in MODES]])
        coarse["fourOrFiveAxes"] += len(common) <= 5
        coarse["perfectManhattan"] += result > .99999
        coarse["perfectWithEightAxes"] += result > .99999 and len(common) >= 8
        median = Counter((round(a["axes"][k]["value"]), round(b["axes"][k]["value"])) for k in common)
        coarse["perfectAfterCoarsening"] += all(x == y for x,y in median)
    return pairs, coarse


def legacy_check(base):
    refs, query = split(base["profiles"], base["evidence"], 0, old=True)
    ref = eligible_profiles(refs)
    items = question_bank()
    successes = sum(
        any(r["character"] == profile["character"] and r["scope"] == profile["scope"]
            for r in legacy_quiz(prototype_answers(profile, items), items, ref))
        for profile in query
    )
    return refs, query, {"cases": len(query), "sourceInBand": successes}


def generate():
    base = json.loads((PUBLIC / "personality_profiles_v2.json").read_text())
    ledger, profiles, audit = reviewed_data(base)
    legacy_ref, legacy_query, legacy = legacy_check(base)
    old_global = [split(base["profiles"], base["evidence"], i) for i in range(2)]
    new_global = [split(profiles, ledger, i) for i in range(2)]
    # Compare before and after on exactly the same held-out identity/scope cases and reference roster.
    common_folds = [[], []]
    for original, revised in zip(old_global, new_global):
        old_refs, old_query = original
        new_refs, new_query = revised
        for slot, old, new in ((0, old_refs,new_refs), (1,old_query,new_query)):
            common = {(p["character"],p["scope"]) for p in old} & {(p["character"],p["scope"]) for p in new}
            if slot == 0:
                old_keep = [p for p in old if (p["character"],p["scope"]) in common]
                new_keep = [p for p in new if (p["character"],p["scope"]) in common]
            else:
                common_folds[0].append((old_keep,[p for p in old if (p["character"],p["scope"]) in common]))
                common_folds[1].append((new_keep,[p for p in new if (p["character"],p["scope"]) in common]))
    items = questions()
    pairs, coarse = pair_diagnostics(profiles)
    reviewed = []
    for entry in [*base["reviewedParallels"], *additional_parallels(base, profiles, ledger)]:
        a,b = (profiles[i] for i in entry["profiles"])
        reviewed.append({**entry, **separate_lenses(a,b)})
    rankings = {
        "legacyCheck": legacy,
        "legacyCasesShortQuiz": benchmark([(legacy_ref, legacy_query)], items, quiz=True),
        "legacyCasesShortQuizBand": perturb([(legacy_ref, legacy_query)], items),
        "beforeBehavior": benchmark(common_folds[0], items),
        "afterBehavior": benchmark(common_folds[1], items),
        "afterQuiz": benchmark(common_folds[1], items, quiz=True),
        "quizRequireEight": benchmark(common_folds[1], items, quiz=True, allow=8),
        "quizHigherPolarityCutoff": benchmark(common_folds[1], items, quiz=True, cut=.6),
        "traitWeightAndOmission": weight_sensitivity(common_folds[1]),
        "responseConsistency": response_consistency(common_folds[1], items, ledger),
    }
    quiz = [{
        "id": q["id"], "axis": q["axis"], "scenario": q["scenario"],
        "options": [*q["options"], {"text": "It depends. Give me another situation.", "value": 0}],
    } for q in items]
    for i,q in enumerate(quiz):
        if i % 2:
            q["options"][:2] = reversed(q["options"][:2])
    return {
        "version": 3, "people": base["people"], "roster": base["roster"], "books": base["books"],
        "evidence": ledger, "profiles": profiles, "dimensions": DIMENSIONS,
        "pairColumns": ["a", "b", "sharedAxes", *MODES], "pairs": pairs,
        "reviewedParallels": reviewed, "journeys": base["journeys"], "recodingAudit": audit,
        "quiz": {"questions": quiz, "minimumDirectionalAnswers": MIN_ANSWERS, "band": BAND, "maxResults": 3,
                 "method": "evidence", "diagnostics": perturb(common_folds[1], items)},
        "validation": {**rankings, "tieDiagnostics": dict(coarse)},
    }


if __name__ == "__main__":
    data = generate()
    output = PUBLIC / "personality_final.json"
    output.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":"), allow_nan=False) + "\n")
    print(len(data["profiles"]), len(data["evidence"]), len(data["pairs"]))
    print(json.dumps(data["validation"], indent=1))
    print(data["quiz"]["diagnostics"])
