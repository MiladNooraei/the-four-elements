"""Build text-free Phase 8 aggregates from the private Phase 4 corpus."""
import json
from collections import Counter, defaultdict
from pathlib import Path

import numpy as np
from sklearn.decomposition import TruncatedSVD
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from threadpoolctl import threadpool_limits
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer

import analysis4 as base

ROUND = 5
SERIES = ("ATLA", "LOK")
FUNCTION_WORDS = {
    "first_person": {"i", "me", "my", "mine", "myself"},
    "second_person": {"you", "your", "yours", "yourself"},
    "collective": {"we", "us", "our", "ours", "ourselves"},
    "contrast": {"but", "however", "although", "yet"},
}


def aggregate():
    rows = base.read(base.root / "normalized.csv")
    base.first = {}
    grouped = defaultdict(list)
    for row in rows:
        base.first.setdefault(row["e"], row["record"])
        row["t"] = base.tokens(row["text"])
        row["book"] = row["e"].rsplit("-", 1)[0]
        assert len(row["t"]) == int(row["words"])
        grouped[row["e"]].append(row)
    keys = sorted(grouped)
    assert set(keys) == set(base.episodes) and len(keys) == 113
    trimmed = {e: [r for r in grouped[e] if not base.recap(r)] for e in keys}
    vader = SentimentIntensityAnalyzer()
    diagnostics = {}
    contrasts = {}
    episode_stats = {}
    for e in keys:
        rr = grouped[e]
        words = base.words(rr)
        mapped = Counter()
        for r in rr:
            if r["q"] and r["status"] != "group":
                mapped[r["q"]] += len(r["t"])
        covered = sum(mapped.values())
        episode_stats[e] = {
            "words": len(words), "rows": len(rr), "mapped_words": covered,
            "top_three_share": round(sum(sorted(mapped.values())[-3:]) / covered, ROUND) if covered else None,
            "diversity_200": base.diversity(words),
            "duplicate_label_text_rows": len(rr) - len({(r["s"], r["text"]) for r in rr}),
            "source_rows": dict(Counter(r["origin"] for r in rr)),
        }
        scores = np.array([vader.polarity_scores(r["text"])["compound"] for r in trimmed[e]])
        diagnostics[e] = (float(scores.mean()), float(np.average(scores, weights=[len(r["t"]) for r in trimmed[e]])))
    rng = np.random.default_rng(82)
    for field in ("top_three_share", "diversity_200"):
        variants = {}
        for label, exclude in (("all", set()), ("without_recovery", set(base.ids))):
            a, b = [np.array([episode_stats[e][field] for e in keys if e.startswith(s) and e not in exclude]) for s in SERIES]
            draws = rng.choice(b, (3000, len(b))).mean(1) - rng.choice(a, (3000, len(a))).mean(1)
            variants[label] = {
                "means": [round(float(x.mean()), ROUND) for x in (a, b)],
                "difference_interval": np.round(np.quantile(draws, [.025, .975]), ROUND).tolist(),
            }
        contrasts[field] = variants

    books = {}
    for book in sorted({r["book"] for r in rows}):
        entries = [e for e in keys if e.startswith(book)]
        books[book] = {"episodes": len(entries), "threads": {}}
        for name, vocabulary in base.themes.items():
            per_episode = [Counter(base.words(trimmed[e])) for e in entries]
            rates = [1000 * sum(c[w] for w in vocabulary) / sum(c.values()) for c in per_episode]
            books[book]["threads"][name] = {
                "episodes_with_mentions": sum(x > 0 for x in rates),
                "median_per_1000": round(float(np.median(rates)), ROUND),
                "without_recovery_median": round(float(np.median([x for e, x in zip(entries, rates) if e not in base.ids])), ROUND),
            }

    speakers = defaultdict(lambda: defaultdict(Counter))
    for e in keys:
        for row in trimmed[e]:
            if row["q"] and row["status"] != "group":
                speakers[row["q"]][e].update(row["t"])
    hall = json.loads(Path("frontend/src/characters/hall.json").read_text())
    roster = {p["id"] for p in hall["people"]}
    voices = {}
    for person in sorted(speakers.keys() & roster):
        samples = speakers[person]
        if len(samples) < 8 or sum(sum(c.values()) for c in samples.values()) < 2000:
            continue
        voices[person] = {}
        for label, terms in FUNCTION_WORDS.items():
            rates = np.array([1000 * sum(c[t] for t in terms) / sum(c.values()) for c in samples.values() if sum(c.values()) >= 30])
            if len(rates) >= 8:
                draws = rng.choice(rates, (2000, len(rates))).mean(1)
                voices[person][label] = {
                    "episodes": len(rates), "per_1000": round(float(rates.mean()), ROUND),
                    "interval": np.round(np.quantile(draws, [.025, .975]), ROUND).tolist(),
                }
    voices = {p: metrics for p, metrics in voices.items() if metrics}

    matrices = []
    for corpus, min_df in ((grouped, 3), (trimmed, 3), (trimmed, 5)):
        docs = [" ".join(w for w in base.words(corpus[e]) if w.isalpha() and w not in base.stop) for e in keys]
        x = TfidfVectorizer(min_df=min_df, max_df=.75, sublinear_tf=True).fit_transform(docs)
        matrices.append(cosine_similarity(x))
    matrices.append(cosine_similarity(TruncatedSVD(25, random_state=82).fit_transform(x)))
    neighbors = {}
    for i, e in enumerate(keys):
        candidates = [j for j, other in enumerate(keys) if other.split("-")[0] != e.split("-")[0]]
        ranks = Counter()
        for matrix in matrices:
            for j in sorted(candidates, key=lambda j: (-matrix[i, j], keys[j]))[:5]:
                ranks[j] += 1
        neighbors[e] = [
            {"episode": keys[j], "variants": votes, "cosine": round(float(matrices[1][i, j]), ROUND)}
            for j, votes in sorted(ranks.items(), key=lambda item: (-item[1], -matrices[1][i, item[0]], keys[item[0]]))
            if votes >= 3
        ][:3]
    archive = json.loads((base.meta / "model_checks.json").read_text())
    affect = {
        "status": "withheld",
        "cue_check": archive["affect"]["cue_check"],
        "episode_weighting_absolute_difference_median": round(float(np.median([abs(a-b) for a,b in diagnostics.values()])), ROUND),
        "episode_weighting_sign_disagreements": sum(bool(np.sign(a) != np.sign(b)) for a,b in diagnostics.values()),
    }
    return dict(version=1, episodes=episode_stats, comparisons=contrasts, books=books, voices=voices,
                neighbors=neighbors, affect=affect, topic_diagnostics=archive["models"])


if __name__ == "__main__":
    with threadpool_limits(limits=1):
        result = aggregate()
    target = base.public / "echoes.json"
    target.write_text(json.dumps(result, separators=(",", ":"), allow_nan=False) + "\n")
    print(target, target.stat().st_size)
