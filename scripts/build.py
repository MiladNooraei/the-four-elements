"""Rebuild public metadata and audit tables from licensed sources."""
import csv
import hashlib
import json
import re
from pathlib import Path
from acquire import (series, episodes, shows, credits, cast, geo, labels, label,
                     values, properties, manifest)
from identity import index_names, resolve, key

out = Path('data/processed')
out.mkdir(exist_ok=True, parents=True)
outputs = {}


def save(name, rows, unique):
    path = out / (name + '.csv')
    assert len({tuple(r[k] for k in unique) for r in rows}) == len(rows), name
    with path.open('w', newline='', encoding='utf8') as file:
        writer = csv.DictWriter(file, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)
    outputs[path.name] = dict(rows=len(rows), bytes=path.stat().st_size,
                              sha256=hashlib.sha256(path.read_bytes()).hexdigest(),
                              blanks={k:sum(x[k] in ('',None) for x in rows) for k in rows[0]})


counts = {'ATLA':[20,20,21], 'LOK':[12,14,13,13]}
books = {'ATLA':'Water Earth Fire'.split(), 'LOK':'Air Spirits Change Balance'.split()}
episode_rows, links, people, names, claims, tv = [], [], [], [], [], []
objects = labels | cast | geo
groups = {'relationship':'P22 P25 P26 P40 P3373 P1038 P451 P802 P1066 P7047',
          'history':'P1365 P1366 P3701', 'ability':'P2563', 'membership':'P463',
          'geography':'P17 P131 P36 P551 P1001'}
categories = {p:g for g,props in groups.items() for p in props.split()}
for s,(qid,num) in shows.items():
    item = series[qid]
    total = int(item['claims']['P1113'][0]['mainsnak']['datavalue']['value']['amount'])
    expected = {(b,n) for b,size in enumerate(counts[s],1) for n in range(1,size+1)}
    assert len(episodes[s]) == total == len(expected)
    assert {(e['season'],e['number']) for e in episodes[s]} == expected
    for e in episodes[s]:
        b,n = e['season'],e['number']
        title = re.sub(r'^Book [^:]+: .*? - Chapter [^:]+: ', '', e['name'])
        episode_rows.append(dict(episode_id=f'{s}-B{b:02}-E{n:02}',series=s,book=b,
            book_name=books[s][b-1],chapter=n,ordinal=sum(counts[s][:b-1])+n,
            title=title,source_title=e['name'],airdate=e['airdate'],minutes=e['runtime'],
            tvmaze_id=e['id'],url=e['url']))
    listed = {v for v,c in values(item,'P674')}
    for q,x in cast.items():
        appears = qid in {v for v,c in values(x,'P1441')}
        if appears or q in listed:
            links.append(dict(series=s,qid=q,listed=int(q in listed),appears_statement=int(appears),
                              evidence='both' if appears and q in listed else 'single_direction'))
assert len({e['tvmaze_id'] for e in episode_rows}) == 113
for q,x in (cast | geo).items():
    people.append(dict(qid=q,name=label(x),kind='character' if q in cast else 'place_or_polity',
                       revision=x['lastrevid']))
    if q in cast:
        for name in sorted({label(x)} | {a['value'] for a in x.get('aliases',{}).get('en',[])}):
            names.append(dict(qid=q,name=name,normalized=key(name),primary=int(name==label(x))))
    for p in properties if q in cast else ['P17','P131','P36']:
        for v,c in values(x,p):
            if v in ('Q125150000','Q125379157'):
                continue
            claims.append(dict(subject=q,category=categories.get(p,'attribute'),property=p,
                predicate={'P17':'country','P131':'located in administrative entity','P36':'capital'}.get(p)
                or label(labels[p]),target=v,target_label=label(objects[v]),statement=c['id'],
                rank=c['rank'],references=len(c.get('references',[])),
                qualified=int(bool(c.get('qualifiers'))),
                qualifiers=json.dumps({k:[sn.get('datavalue',{}).get('value',sn['snaktype'])
                    for sn in group] for k,group in c.get('qualifiers',{}).items()},sort_keys=True)))
index = index_names(names)
for s,rows in credits.items():
    for r in rows:
        q,status = resolve(r['name'],index)
        tv.append(dict(series=s,**r,candidate=q,status=status))
save('episodes',episode_rows,['episode_id'])
save('entities',people,['qid'])
save('series_links',links,['series','qid'])
save('names',names,['qid','name'])
save('statements',claims,['statement'])
save('voice_credits',tv,['series','id','person'])
save('transcript_coverage',[dict(episode_id=e['episode_id'],status='not_acquired_rights_pending',
     rows='',words='',distinct_speakers='') for e in episode_rows],['episode_id'])
Path('data/provenance.json').write_text(json.dumps(dict(requests=manifest,
    revisions={q:x['lastrevid'] for q,x in (objects|series).items()},
    outputs=outputs,licensing='See data/README.md for attribution, transformations and scope.'),
    indent=2,sort_keys=True)+'\n')
print({k:v['rows'] for k,v in outputs.items()})
