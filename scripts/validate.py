import csv
import json
import hashlib
from collections import Counter
from pathlib import Path
from identity import index_names

root = Path('data')
meta = json.loads((root/'provenance.json').read_text())
tables = {}
for file, info in meta['outputs'].items():
    path = root/'processed'/file
    assert hashlib.sha256(path.read_bytes()).hexdigest() == info['sha256']
    with path.open() as f:
        rows = list(csv.DictReader(f))
    assert len(rows) == info['rows']
    tables[path.stem] = rows
    print(file, len(rows), info['bytes'], {k:v for k,v in info['blanks'].items() if v})
ep = tables['episodes']
assert len(ep)==len(set(x['episode_id'] for x in ep))==113
assert [x['episode_id'] for x in ep]==[x['episode_id'] for x in tables['transcript_coverage']]
ids = {r['qid'] for r in tables['entities'] if r['kind']=='character'}
assert ids == {r['qid'] for r in tables['series_links']}
assert ids == {r['qid'] for r in tables['names'] if r['primary']=='1'}
claims = tables['statements']
print('multi-ID labels',[k for k,v in index_names(tables['names']).items() if len(v)>1])
print('repeated triples',len(claims)-len({(x['subject'],x['property'],x['target']) for x in claims}))
print('unreferenced,qualified',sum(x['references']=='0' for x in claims),sum(x['qualified']=='1' for x in claims))
print('properties',Counter(x['property'] for x in claims))
for s in ('ATLA','LOK'):
    links = [x for x in tables['series_links'] if x['series']==s]
    people = {x['qid'] for x in links}
    print(s,len(people),Counter((x['listed'],x['appears_statement']) for x in links))
    a = [x for x in ep if x['series']==s]
    print('books',Counter(x['book'] for x in a),'distinct titles',len({x['title'] for x in a}),
          'residual prefixes',sum(x['title'].startswith('Book ') for x in a))
    tv=[x for x in tables['voice_credits'] if x['series']==s]
    print('credits',len(tv),len({x['id'] for x in tv}),[(x['name'],x['status']) for x in tv if x['candidate'] not in people])
    for g in ('ability','membership','relationship','history','geography','attribute','P27','P172'):
        rows=[x for x in claims if x['subject'] in people and g in (x['category'],x['property'])]
        print(g,len(rows),len({x['subject'] for x in rows}))
print('overall',Counter(x['category'] for x in claims))
print('sources',len(meta['requests']),sum(x['bytes'] for x in meta['requests']))
