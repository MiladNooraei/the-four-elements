"""Static situational quiz prototype and synthetic robustness checks."""
import csv
import json
from collections import defaultdict
from statistics import mean

from personality import PUBLIC, ROOT
from personality_v2 import DIMENSIONS, FAMILY_WEIGHTS, SERIES, summarize

QUESTIONS = ROOT / "scripts/evidence/personality_quiz.psv"
MIN_AXES = 8
MIN_EPISODES = 3
BAND = .035


def question_bank():
    questions = []
    with QUESTIONS.open() as stream:
        for i, row in enumerate(csv.DictReader(stream, delimiter="|")):
            options = [{"text": row["minus"], "value": -1}, {"text": row["plus"], "value": 1}]
            if i % 2:
                options.reverse()
            questions.append({"id": f"q{i+1:02}", "axis": row["axis"], "scenario": row["scenario"], "options": options})
    assert len(questions) == 2 * len(DIMENSIONS)
    return questions


def answer_profile(answers, questions):
    by_axis = defaultdict(list)
    for q in questions:
        answer = answers.get(q["id"])
        if answer is None:
            continue
        if answer not in (-1, 1):
            raise ValueError("An answer must be an option direction or skipped")
        by_axis[q["axis"]].append(answer)
    return {axis: mean(values) for axis, values in by_axis.items()}


def eligible_profiles(profiles):
    return [
        p for p in profiles if p["scope"] in SERIES and p["episodeCount"] >= MIN_EPISODES
        and len(p["axes"]) >= MIN_AXES
    ]


def compare(answers, questions, eligible):
    traits = answer_profile(answers, questions)
    if sum(answers.get(q["id"]) in (-1, 1) for q in questions) < 16:
        return []
    scores = []
    for p in eligible:
        common = p["axes"].keys() & traits.keys()
        if len(common) < MIN_AXES:
            continue
        weights = {axis: FAMILY_WEIGHTS[axis] * min(2, p["axes"][axis]["episodes"]) for axis in sorted(common)}
        distance = sum(weights[k] * abs(p["axes"][k]["value"] - traits[k]) / 2 for k in weights)
        scores.append({"character": p["character"], "scope": p["scope"],
                       "score": 1 - distance / sum(weights.values()), "axes": sorted(common)})
    scores.sort(key=lambda r: (-r["score"], -len(r["axes"]), r["character"], r["scope"]))
    return [r for r in scores if scores[0]["score"] - r["score"] <= BAND]


def prototype_answers(profile, questions):
    """Discretize evidence averages onto the paired quiz choices."""
    answers = {}
    for i, q in enumerate(questions):
        axis = q["axis"]
        if axis not in profile["axes"]:
            continue
        value = profile["axes"][axis]["value"]
        # A pair can encode a negative, mixed, or positive response.
        answers[q["id"]] = (1 if value > 0 else -1) if abs(value) >= .5 else (1 if i % 2 else -1)
    return answers


def evaluate(eligible, questions):
    results = dict(prototypes=0, sourceInBand=0, uniqueSource=0, flips=0,
                   overlappingBands=0, sourceRetainedOnFlip=0, noMatchAfterSkips=0)
    winners = set()
    broad_reference = []
    for p in eligible:
        answers = prototype_answers(p, questions)
        source = (p["character"], p["scope"])

        def band(response):
            return {(r["character"], r["scope"]) for r in compare(response, questions, eligible)}

        baseline = band(answers)
        results["prototypes"] += 1
        results["sourceInBand"] += source in baseline
        results["uniqueSource"] += baseline == {source}
        winners.update(baseline)
        for q in sorted(answers):
            mutated = dict(answers)
            mutated[q] *= -1
            shifted = band(mutated)
            results["flips"] += 1
            results["overlappingBands"] += bool(baseline & shifted)
            results["sourceRetainedOnFlip"] += source in shifted
        skipped = dict(answers)
        for q in sorted(skipped)[::4]:
            skipped[q] = None
        results["noMatchAfterSkips"] += not band(skipped)

    # Fixed synthetic preferences, independent of character scores.
    for style, favored in {
        "cautious coordinator": {"risk": -1, "strategy": 1, "lead": 1, "regulation": 1, "duty": 1},
        "independent improviser": {"agency": 1, "flex": 1, "risk": 1, "play": 1, "recognition": -1},
        "patient reconciler": {"resolution": 1, "forgive": 1, "care": 1, "duty": 1, "regulation": 1},
        "public organizer": {"lead": 1, "ambition": 1, "duty": 1, "strategy": 1, "recognition": 1},
    }.items():
        answers = {q["id"]: favored.get(q["axis"], 1 if i % 2 else -1) for i, q in enumerate(questions)}
        group = [(r["character"], r["scope"]) for r in compare(answers, questions, eligible)]
        broad_reference.append({"pattern": style, "group": sorted(group)})
    results["prototypeOutcomeCoverage"] = len(winners)
    results["independentSyntheticPatterns"] = broad_reference
    return results


def separated_episode_check(profiles, ledger, questions):
    """No episode supplies both a synthetic respondent and their own candidate template."""
    references = []
    held_out = []
    for profile in profiles:
        if profile["scope"] not in SERIES:
            continue
        by_book = defaultdict(set)
        for i in profile["observations"]:
            ep = ledger[i]["episode"]
            by_book[ep.rsplit("-", 1)[0]].add(ep)
        left = {ep for episodes in by_book.values() for ep in sorted(episodes)[::2]}
        right = {ep for episodes in by_book.values() for ep in sorted(episodes)[1::2]}
        if len(left) < MIN_EPISODES or len(right) < 2:
            continue
        for ids, collection in ((left, references), (right, held_out)):
            selection = [i for i in profile["observations"] if ledger[i]["episode"] in ids]
            collection.append({**profile, "axes": summarize(selection, ledger), "episodeCount": len(ids)})
    active = eligible_profiles(references)
    active_ids = {(p["character"], p["scope"]) for p in active}
    results = dict(candidateTemplates=len(active), possibleHeldOutProfiles=len(held_out),
                   returned=0, sourceTemplateEligible=0, sourceInBand=0)
    for p in held_out:
        source = (p["character"], p["scope"])
        results["sourceTemplateEligible"] += source in active_ids
        group = compare(prototype_answers(p, questions), questions, active)
        results["returned"] += bool(group)
        results["sourceInBand"] += any((r["character"], r["scope"]) == source for r in group)
    return results



def generate(profiles, ledger):
    questions = question_bank()
    eligible = eligible_profiles(profiles)
    return {
        "version": 1, "status": "unvalidated_entertainment_prototype", "questions": questions,
        "minimumAnswers": 16, "minimumSharedAxes": MIN_AXES, "bandWidth": BAND,
        "eligible": [{"character": p["character"], "scope": p["scope"]} for p in eligible],
        "diagnostics": evaluate(eligible, questions),
        "disjointEpisodeCheck": separated_episode_check(profiles, ledger, questions),
    }


if __name__ == "__main__":
    dataset = json.loads((PUBLIC / "personality_profiles_v2.json").read_text())
    output = generate(dataset["profiles"], dataset["evidence"])
    (PUBLIC / "personality_quiz.json").write_text(json.dumps(output, ensure_ascii=False, separators=(",", ":")) + "\n")
    print(len(output["eligible"]), output["diagnostics"], output["disjointEpisodeCheck"])
