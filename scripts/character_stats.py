"""Reconcile series-qualified profiles with local dialogue and export counts only."""
import csv
import json
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
HALL = ROOT / 'frontend/src/characters'


def generate():
    data = json.loads((ROOT / 'data/public/analysis.json').read_text())
    people = json.loads((HALL / 'hall.json').read_text())['people']
    totals = Counter()
    with (ROOT / 'data/private/phase4/normalized.csv').open() as f:
        for row in csv.DictReader(f):
            totals[row['q'], row['e']] += int(row['words'])
    result = {}
    for person in people:
        key = person['id']
        for series in person['series']:
            profile = next((c for c in data['characters'] if c['scope']==series and c['id']==key), None)
            if not profile:
                continue
            episodes = {e['episode']: totals[key,e['episode']] for e in data['episodes']
                        if e['episode'].startswith(series+'-')}
            assert sum(episodes.values()) == profile['words']
            result.setdefault(key, {}).update(episodes)
    return result


if __name__ == '__main__':
    counts = generate()
    (HALL / 'words.json').write_text(json.dumps(counts,separators=(',',':'))+'\n')
    print(len(counts), 'characters with qualifying series data')
