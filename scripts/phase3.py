"""Offline, metadata-only export. No private dialogue input is accepted."""
import csv
import hashlib
import json
from pathlib import Path
from statistics import median

DATA = Path('data')
BASE = DATA/'processed'
EXPECTED = {'ATLA': [('Water',20),('Earth',20),('Fire',21)],
            'LOK': [('Air',12),('Spirits',14),('Change',13),('Balance',13)]}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def load(path, info):
    require(hashlib.sha256(path.read_bytes()).hexdigest()==info['sha256'],str(path))
    with path.open() as f:
        rows = list(csv.DictReader(f))
    keyed = {r['episode_id']:r for r in rows}
    require(len(keyed)==len(rows)==info['rows'],'Duplicate or missing episode')
    return keyed


def build():
    meta = json.loads((DATA/'provenance.json').read_text())['outputs']
    extra = json.loads((DATA/'phase2b.json').read_text())['outputs']
    episodes = load(BASE/'episodes.csv',meta['episodes.csv'])
    summaries = load(BASE/'phase2b/synopsis_coverage.csv',extra['synopsis_coverage'])
    ledger = load(BASE/'transcript_coverage.csv',meta['transcript_coverage.csv'])
    expected = {f'{s}-B{b:02}-E{n:02}':(s,b,name,n)
                for s,books in EXPECTED.items() for b,(name,size) in enumerate(books,1)
                for n in range(1,size+1)}
    require(expected.keys()==episodes.keys()==summaries.keys()==ledger.keys(),'Episode key mismatch')
    for eid,(s,b,name,n) in expected.items():
        x = episodes[eid]
        require((x['series'],int(x['book']),x['book_name'],int(x['chapter']))==(s,b,name,n),eid)
        require(ledger[eid]['status']=='not_acquired_rights_pending' and
                all(ledger[eid][field]=='' for field in ('rows','words','distinct_speakers')),
                'Rights or coverage changed. Review separately before rebuilding.')
        require(int(summaries[eid]['summary_tokens'])>0,eid)
    result=[]
    for s,books in EXPECTED.items():
        for b,name in enumerate(['All']+[x[0] for x in books]):
            rows=[summaries[e] for e,(series,num,_,_) in expected.items() if series==s and (not b or b==num)]
            lengths=[int(x['summary_tokens']) for x in rows]
            result.append(dict(series=s,book=name,episodes=len(rows),summary_tokens=sum(lengths),
                median_summary_tokens=median(lengths),episodes_with_name_match=sum(int(x['name_ids'])>0 for x in rows),
                episodes_with_place_match=sum(int(x['place_ids'])>0 for x in rows),
                ))
    return result


if __name__=='__main__':
    rows=build()
    path=DATA/'public'/'coverage.csv'
    path.parent.mkdir(exist_ok=True)
    with path.open('w',newline='') as f:
        w=csv.DictWriter(f,fieldnames=list(rows[0]))
        w.writeheader()
        w.writerows(rows)
