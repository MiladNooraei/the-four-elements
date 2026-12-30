"""Compare character language offline and export only aggregate features and scores."""
import json
from collections import Counter, defaultdict
from itertools import combinations
from pathlib import Path

import numpy as np
from sklearn.feature_extraction import DictVectorizer
from sklearn.feature_extraction.text import TfidfTransformer
from sklearn.metrics.pairwise import cosine_similarity
from threadpoolctl import threadpool_limits

import analysis4 as base
from echoes import FUNCTION_WORDS

HALL = Path("frontend/src/characters/hall.json")
SERIES_MIN = (1200, 6)
BOOK_MIN = (600, 4)
DRAWS = 24
BUDGET = BOOK_MIN[0]


def corpus():
    base.first = {}
    people = {p["id"]: p for p in json.loads(HALL.read_text())["people"]}
    profiles = defaultdict(lambda: defaultdict(Counter))
    for row in base.read(base.root / "normalized.csv"):
        base.first.setdefault(row["e"], row["record"])
        identity = row["q"]
        if identity not in people or row["status"] in {"review", "ambiguous", "group"} or base.recap(row):
            continue
        episode = row["e"]
        for scope in (episode.split("-")[0], episode.rsplit("-", 1)[0]):
            profiles[(identity, scope)][episode].update(base.tokens(row["text"]))
    eligible = {}
    for key, episodes in sorted(profiles.items()):
        tokens, minimum = BOOK_MIN if "-B" in key[1] else SERIES_MIN
        episodes = {e: c for e, c in episodes.items() if sum(c.values()) >= 30}
        if len(episodes) >= minimum and sum(map(Counter.total, episodes.values())) >= tokens:
            eligible[key] = list(episodes.values())
    return eligible


def pooled(episodes):
    result = Counter()
    for counts in episodes:
        result.update(counts)
    return result


def rounded(value):
    return round(float(value), 4)


def generate():
    profiles = corpus()
    names = {
        term for p in json.loads(HALL.read_text())["people"]
        for term in base.tokens(p["name"])
    }
    people = list(profiles)
    full = [pooled(episodes) for episodes in profiles.values()]
    # Learn document frequency from series profiles so a character's book
    # excerpts do not inflate the apparent prevalence of their vocabulary.
    training = [c for (_, scope), c in zip(people, full) if "-B" not in scope]
    frequency = Counter(word for counts in training for word in counts)
    vocabulary = {
        w for w, n in frequency.items() if 3 <= n <= .7 * len(training)
        and w.isalpha() and len(w) >= 3 and w not in base.stop
    }
    rng = np.random.default_rng(812)
    alphabet = sorted({w for c in full for w in c})

    def sample(counts):
        quantities = np.array([counts[w] for w in alphabet])
        return dict(zip(alphabet, rng.multivariate_hypergeometric(quantities, BUDGET)))

    def model(terms, weighting):
        vectorizer = DictVectorizer()
        def restrict(counts):
            return {w: n for w, n in counts.items() if w in terms and n}
        tfidf = TfidfTransformer(sublinear_tf=True, use_idf=weighting)
        tfidf.fit(vectorizer.fit_transform([restrict(c) for c in training]))
        def evaluate(counts):
            return cosine_similarity(tfidf.transform(vectorizer.transform([restrict(c) for c in counts])))
        return evaluate

    standard = model(vocabulary, True)
    strict = model(vocabulary - names, True)
    normalized = model(vocabulary - names, False)
    primary = standard(full)
    alternatives = [strict(full), normalized(full)]
    draws = []
    for _ in range(DRAWS):
        resampled = []
        for episodes in profiles.values():
            resample = pooled(episodes[i] for i in rng.integers(len(episodes), size=len(episodes)))
            resampled.append(sample(resample if resample.total() >= BUDGET else pooled(episodes)))
        draws.append(strict(resampled))
    lower, upper = np.quantile(draws, [.1, .9], axis=0)
    # Rank against the exact destination scope, with the same identity excluded.
    support_counts = np.zeros(primary.shape)
    scopes = sorted({scope for _, scope in people})
    for matrix in draws:
        for i, (identity, _) in enumerate(people):
            for scope in scopes:
                candidates = [j for j, (other, target) in enumerate(people)
                              if target == scope and other != identity]
                if len(candidates) >= 3:
                    leaders = sorted(candidates, key=lambda j: (-matrix[i, j], j))[:3]
                    if len(leaders) == 3 and matrix[i, leaders[-1]] > 0:
                        support_counts[i, leaders] += 1
    supported = support_counts / DRAWS

    def feature_rates(episodes, dictionaries):
        return {key: rounded(np.mean([1000 * sum(c[t] for t in terms) / c.total() for c in episodes]))
                for key, terms in dictionaries.items()}

    records = [{
        "character": key[0], "scope": key[1], "words": counts.total(),
        "episodes": len(profiles[key]),
        "language": feature_rates(profiles[key], FUNCTION_WORDS),
        "mentions": feature_rates(profiles[key], base.themes),
    } for key, counts in zip(people, full)]
    pairs = [[i, j, rounded(primary[i, j]), rounded(alternatives[0][i, j]),
              rounded(alternatives[1][i, j]), rounded(lower[i, j]), rounded(upper[i, j]),
              rounded(supported[i, j]), rounded(supported[j, i])]
             for i, j in combinations(range(len(records)), 2)]
    return {
        "version": 1, "profiles": records,
        "pair_columns": ["a", "b", "cosine", "strict_cosine", "no_idf_cosine",
                         "resampled_p10", "resampled_p90", "a_scope_top_three", "b_scope_top_three"],
        "pairs": pairs,
    }


if __name__ == "__main__":
    with threadpool_limits(limits=1):
        output = generate()
    path = base.public / "identity_echoes.json"
    path.write_text(json.dumps(output, separators=(",", ":"), allow_nan=False) + "\n")
    print(f"{len(output['profiles'])} profiles, {len(output['pairs'])} pairs, {path.stat().st_size} bytes")
