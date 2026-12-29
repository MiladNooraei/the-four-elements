"""Private post-adjudication QA. No public export."""
import argparse
import csv
import hashlib
import os
from collections import defaultdict
from pathlib import Path
from dialogue import read, ROOT, METADATA, WORD


def totals(folder, decisions):
    if any(x.resolve().is_relative_to(ROOT) for x in (folder,decisions)):
        raise ValueError('Keep reviews outside this project')
    review=read(folder/'review.csv')
    choices=read(decisions)
    by_record={x['record']:x for x in choices}
    if not review or len(by_record)!=len(choices) or len(review)!=len(choices):
        raise ValueError('One decision per input row required')
    episodes=read(METADATA/'episodes.csv')
    series=review[0]['episode_id'].split('-')[0]
    expected={x['episode_id'] for x in episodes if x['series']==series}
    ids={x['id'] for x in read(METADATA/'phase2b/characters.csv') if series in x['series'].split('|')}
    speech=defaultdict(list)
    present=set()
    digest=hashlib.sha256((folder/'review.csv').read_bytes()).hexdigest()
    for i,r in enumerate(review,1):
        d=by_record.get(str(i))
        e=r['episode_id']
        if not d or r['record']!=str(i) or e not in expected or d['review_sha256']!=digest:
            raise ValueError(f'Check decision alignment at record {i}')
        present.add(e)
        decision=d['decision']
        if decision=='speech':
            words=len(WORD.findall(r['text_without_brackets']))
            if not words or d['speaker_id'] not in ids or r['status']=='stage':
                raise ValueError(f'Invalid speech decision at {i}')
            speech[e].append((d['speaker_id'],words))
        elif decision not in {'stage','duplicate','exclude','unresolved'}:
            raise ValueError(f'Unknown decision at {i}')
    groups=defaultdict(list)
    for e in sorted(expected):
        for scope in (series,e.rsplit('-',1)[0],e):
            groups[scope].append(e)
    rows=[]
    for scope,keys in groups.items():
        included=[pair for e in keys for pair in speech[e]]
        rows.append(dict(scope=scope,expected=len(keys),source_present=len(present.intersection(keys)),
            with_accepted_speech=sum(bool(speech[e]) for e in keys),
            accepted_rows=len(included) if included else None,
            accepted_words=sum(n for _,n in included) if included else None,
            distinct_accepted_ids=len({q for q,_ in included}) if included else None,
            unresolved=sum(by_record[r['record']]['decision']=='unresolved' for r in review if r['episode_id'] in keys)))
    if not rows:
        raise ValueError('No matching series')
    with (folder/'reviewed_totals.csv').open('x',newline='') as f:
        w=csv.DictWriter(f,fieldnames=list(rows[0]))
        w.writeheader()
        w.writerows(rows)
    return rows


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder',type=Path)
    parser.add_argument('decisions',type=Path)
    args=parser.parse_args()
    os.umask(0o077)
    totals(args.folder,args.decisions)
