"""Bounded enrichment using local Phase 2 snapshot and licensed episode summaries."""
import csv
import html
import json
import hashlib
import re
from pathlib import Path
from datetime import datetime, timezone
import requests
from acquire import cast, series, shows, values, episodes, label

out = Path('data/processed')
sources = []
texts = {}
for s,(_,num) in shows.items():
    path = Path(f'data/raw/{s}_synopses.json')
    url = f'https://api.tvmaze.com/shows/{num}/episodes'
    if not path.exists():
        response = requests.get(url,timeout=20)
        response.raise_for_status()
        path.write_text(json.dumps(dict(url=url,utc=datetime.now(timezone.utc).isoformat(),
            summaries={str(x['id']):x['summary'] for x in response.json()})))
    blob = json.loads(path.read_text())
    rows = blob.pop('summaries')
    assert blob['url']==url and set(rows)=={str(x['id']) for x in episodes[s]}
    sources.append(dict(blob,sha256=hashlib.sha256(path.read_bytes()).hexdigest(),license='CC BY-SA 4.0'))
    for e in episodes[s]:
        eid = f"{s}-B{e['season']:02}-E{e['number']:02}"
        texts[eid] = html.unescape(re.sub('<[^>]+>',' ',rows[str(e['id'])])).strip()

dest = Path('data/processed/phase2b')
dest.mkdir(exist_ok=True)
evidence = Path('scripts/evidence')
outputs = {}


def read(path):
    with path.open(encoding='utf8') as f:
        return list(csv.DictReader(f))


def save(name, rows, keys):
    assert len({tuple(r[k] for k in keys.split()) for r in rows}) == len(rows), name
    path = dest/(name+'.csv')
    with path.open('w',newline='',encoding='utf8') as f:
        w = csv.DictWriter(f,fieldnames=list(rows[0]))
        w.writeheader()
        w.writerows(rows)
    outputs[name] = dict(rows=len(rows),bytes=path.stat().st_size,
                         sha256=hashlib.sha256(path.read_bytes()).hexdigest())


urls = {'W':'https://en.wikipedia.org/wiki/List_of_Avatar:_The_Last_Airbender_characters',
        'O':'https://www.avatarstudiosofficial.com/timeline/'}
ep_urls = {x['episode_id']:x['url'] for x in read(out/'episodes.csv')}


def cited(name):
    rows = read(evidence/(name+'.csv'))
    for r in rows:
        s = r['source']
        r['url'] = ep_urls[r['locator']] if s=='TV' else urls[s]
        r['basis'] = {'W':'secondary','O':'official','TV':'synopsis'}[s]
    return rows


characters = cited('characters')
links = read(out/'series_links.csv')
registry = [dict(id=q,name=label(x),series='|'.join(l['series'] for l in links if l['qid']==q),
                 source='WD',locator=str(x['lastrevid']),
                 url='https://www.wikidata.org/wiki/'+q,basis='structured_claim') for q,x in cast.items()]
registry.extend(characters)
ids = {x['id'] for x in registry}
save('characters',registry,'id')
facts = cited('facts')
assert all(x['subject'] in ids for x in facts)
save('facts',facts,'subject relation target')
events = cited('events')
assert all(any(e==x['scope'] or e[:-4]==x['scope'] for e in texts) for x in events)
save('events',events,'scope event')
roles = cited('episode_roles')
assert all(r['id'] in ids and r['episode_id'] in texts for r in roles)
save('episode_roles',roles,'episode_id id')
triples = {(x['subject'],x['property'],x['target']):x for x in read(out/'statements.csv')}
checks = cited('checks')
for r in checks:
    old = triples[r['subject'],r['property'],r['target']]
    assert old['references']=='0'
    r['statement'] = old['statement']
    r['assessment'] = 'order_consistent' if r['property']=='P1365' else 'corroborated'
save('checks',checks,'statement')

books = {v:f"{s}-B{int(c['qualifiers']['P1545'][0]['datavalue']['value']):02}"
         for s,(q,_) in shows.items() for v,c in values(series[q],'P527')}
assert set(books.values())=={e[:-4] for e in texts}
appearances = [dict(id=q,book=books[v],book_qid=v,statement=c['id'],references=len(c.get('references',[])))
               for q,x in cast.items() for v,c in values(x,'P1441') if v in books]
save('book_claims',appearances,'id book')

# Explicit, reviewed surface forms for this synopsis snapshot only.
forms = {r['name']:r['id'] for r in registry if r['name'] not in ('Iroh','Bumi','Kya','Baatar')}
forms.update({'Toph':'Q12879','Asami':'Q6389561','Lin':'Q5976592','Opal':'Q104831857',
              'Earth Queen':'C017','King Bumi':'Q125506116','Uncle Iroh':'Q2008721'})
rx = re.compile(r"(?<!\w)("+'|'.join(map(re.escape,sorted(list(forms)+['Iroh','Bumi'],key=len,reverse=True)))+r")(?!\w)")
mentions, places, lengths = [], [], []
from collections import Counter
from statistics import median
place_names = {r['name']:r['qid'] for r in read(out/'entities.csv') if r['kind']=='place_or_polity'}
for e,text in texts.items():
    assert text
    series_id = e.split('-')[0]
    matches = Counter()
    for match in rx.finditer(text):
        token = match[0]
        if token=='Iroh':
            assert series_id=='ATLA'
            ident = 'Q2008721'
        elif token=='Bumi':
            ident = {'ATLA-B02-E03':'Q125506116','LOK-B03-E07':'Q105027826'}[e]
        else:
            ident = forms[token]
        matches[ident]+=1
    for ident,n in matches.items():
        assert ident in ids
        mentions.append(dict(episode_id=e,id=ident,count=n,status='name_match',url=ep_urls[e]))
    for name,q in place_names.items():
        n = len(re.findall(r'\b'+re.escape(name)+r'\b',text))
        if n:
            places.append(dict(episode_id=e,id=q,count=n,url=ep_urls[e]))
    lengths.append(dict(episode_id=e,summary_tokens=len(text.split()),name_ids=len(matches),
                        place_ids=sum(x['episode_id']==e for x in places),
                        pilot=int(e==min(k for k in texts if k[:-4]==e[:-4]) or
                                  e==max(k for k in texts if k[:-4]==e[:-4]))))
assert sum(x['pilot'] for x in lengths)==14
assert not any(x['id']=='Q55686773' and x['episode_id'].startswith('ATLA') for x in mentions)
save('mentions',mentions,'episode_id id')
save('place_mentions',places,'episode_id id')
save('synopsis_coverage',lengths,'episode_id')
manifest = dict(inputs=sources,reviewed='2026-12-29',references=urls,
    baseline_sha256=hashlib.sha256(Path('data/provenance.json').read_bytes()).hexdigest(),
    evidence={p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in evidence.glob('*.csv')},
    outputs=outputs)
Path('data/phase2b.json').write_text(json.dumps(manifest,sort_keys=True,indent=2)+'\n')
if __name__=='__main__':
    print({k:v['rows'] for k,v in outputs.items()})
    for s in shows:
        a = [x for x in lengths if x['episode_id'].startswith(s)]
        m = [x for x in mentions if x['episode_id'].startswith(s)]
        b = [x for x in appearances if x['book'].startswith(s)]
        print(s,'registry',sum(s in x['series'] for x in registry),'books',Counter(x['book'] for x in b),
              'book refs',sum(bool(x['references']) for x in b),'unique IDs',len({x['id'] for x in b}),
              'mention pairs',len(m),'distinct',len({x['id'] for x in m}),
              'episodes',sum(x['name_ids']>0 for x in a),'places',sum(x['place_ids']>0 for x in a),
              'tokens',sum(x['summary_tokens'] for x in a),median(x['summary_tokens'] for x in a),
              'pilot',sum(x['summary_tokens'] for x in a if x['pilot']))
        print('outside series',[(r['name'],x['episode_id']) for x in m for r in registry if r['id']==x['id'] and s not in r['series']])
