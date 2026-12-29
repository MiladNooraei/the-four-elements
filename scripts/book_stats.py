"""Rebuild the reader's count-only supplement from the local Phase 4 snapshot."""
import json
from collections import Counter, defaultdict
from pathlib import Path
from analysis4 import distinctive, public, read, root, tokens


def generate():
    data = json.loads((public / 'analysis.json').read_text())
    counts = defaultdict(Counter)
    vocab = defaultdict(list)
    for row in read(root / 'normalized.csv'):
        episode = row['e']
        counts[episode][row['q']] += int(row['words'])
        vocab[episode.rsplit('-', 1)[0]].extend(tokens(row['text']))
    assert set(counts) == {e['episode'] for e in data['episodes']}
    for e in data['episodes']:
        assert sum(counts[e['episode']].values()) == e['words']
    output = {}
    for scope, words in sorted(vocab.items()):
        ids = sorted(e for e in counts if e.startswith(scope + '-'))
        speakers = {}
        for c in data['characters']:
            if c['scope'] == scope:
                values = [counts[e][c['id']] for e in ids]
                assert sum(values) == c['words']
                speakers[c['id']] = values
        others = [t for key, group in vocab.items()
                  if key != scope and key.split('-')[0] == scope.split('-')[0] for t in group]
        here, rest = Counter(words), Counter(others)
        terms = [dict(word=w, hits=here[w], elsewhere=rest[w])
                 for w in distinctive(words, others, 6)]
        output[scope] = dict(ids=ids, speakers=speakers, terms=terms)
    return output


if __name__ == '__main__':
    path = Path(__file__).resolve().parents[1] / 'frontend/src/books/counts.json'
    path.write_text(json.dumps(generate(), separators=(',', ':')) + '\n')
