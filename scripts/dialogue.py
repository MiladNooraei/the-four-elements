"""Offline QA for an authorised CSV. No downloader, pickle loader or public export."""
import argparse
import os
import csv
import hashlib
import re
from collections import Counter, defaultdict
from pathlib import Path
from identity import index_names, resolve, key

WORD = re.compile(r"[^\W\d_]+(?:['’\-][^\W\d_]+)*")
STAGE = re.compile(r'\[[^\[\]]*\]')
PRIVATE = None
ROOT = Path(__file__).resolve().parents[1]
METADATA = Path('data/processed')


def read(path):
    with path.open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def classify(text, speaker, names):
    clean = ' '.join(STAGE.sub(' ',text).split())
    if '[' in clean or ']' in clean or '(' in clean or ')' in clean:
        return 'review_format',clean,''
    if not clean:
        return ('stage' if text.strip() else 'empty'),'',''
    if not key(speaker):
        return 'missing_speaker',clean,''
    if key(speaker) in {'scene description','stage direction','description','scene'}:
        return 'review_scene',clean,''
    q,status = resolve(speaker, names)
    if re.search(r'[,/&]|\band\b', speaker, re.I):
        return 'group',clean,''
    return status,clean,q


def run(path, mapping, source):
    if PRIVATE is None or any(p.resolve().is_relative_to(ROOT) and
            not p.resolve().is_relative_to(ROOT/'data/private') for p in (path,mapping,PRIVATE)):
        raise ValueError('Use data/private or external private storage')
    aliases = read(METADATA/'names.csv')
    ids = {r['episode_id']:r['series'] for r in read(METADATA/'episodes.csv')}
    links = {(r['series'],r['qid']) for r in read(METADATA/'series_links.csv')}
    expanded = METADATA/'phase2b/characters.csv'
    if expanded.exists():
        for x in read(expanded):
            if x['id'].startswith('C'):
                aliases.append(dict(qid=x['id'],name=x['name']))
                links.update((s,x['id']) for s in x['series'].split('|'))
    names = index_names(aliases)
    crosswalk = {}
    for x in read(mapping):
        k = (x['book'],x['chapter'])
        eid = x['episode_id']
        if eid not in ids or k in crosswalk or eid in crosswalk.values():
            raise ValueError('Invalid or repeated episode mapping')
        crosswalk[k] = eid
    if len({ids[e] for e in crosswalk.values()}) != 1:
        raise ValueError('Supply one series per file')
    series = ids[next(iter(crosswalk.values()))]
    if set(crosswalk.values()) != {e for e,s in ids.items() if s==series}:
        raise ValueError('Expected all episode mappings for this series')
    rows = read(path)
    if not rows:
        raise ValueError('Empty source')
    fields = set(rows[0])
    if {'Character','script','Book','ep_number'} <= fields:
        b,n,sp,txt = 'Book','ep_number','Character','script'
    elif {'character','character_words','book_num','chapter_num'} <= fields:
        b,n,sp,txt = 'book_num','chapter_num','character','character_words'
    else:
        raise ValueError('Expected projectATLA script or TidyTuesday avatar CSV')
    digest = hashlib.sha256(path.read_bytes()).hexdigest()
    dest = PRIVATE/digest
    dest.mkdir(mode=0o700,parents=True,exist_ok=False)
    seen, counts, speakers = Counter(),defaultdict(Counter),defaultdict(set)
    with (dest/'review.csv').open('w',newline='',encoding='utf8') as f:
        w = csv.writer(f)
        w.writerow(['source','record','episode_id','speaker','candidate','status','possible_repeat',
                    'text_without_brackets','word_count','had_brackets'])
        for i,r in enumerate(rows,1):
            if None in r or any(r[k] is None for k in (b,n,sp,txt)):
                raise ValueError(f'Malformed CSV record {i}')
            eid = crosswalk[r[b],r[n]]
            text = r[txt]
            if txt=='character_words' and text.strip()=='NA':
                text = ''
            status,clean,q = classify(text,r[sp],names)
            if txt=='character_words' and not text.strip() and key(r[sp])=='scene description':
                status = 'stage'
            if status=='candidate' and not WORD.search(clean):
                status,q = 'review_format',''
            if q and (ids[eid],q) not in links:
                status = 'series_mismatch'
            signature = eid,key(r[sp]),r[txt].strip()
            repeat = int(seen[signature]>0)
            seen[signature]+=1
            words = len(WORD.findall(clean))
            w.writerow([source,i,eid,r[sp],q,status,repeat,clean,words,int('[' in r[txt])])
            a = counts[eid]
            a['records']+=1
            a[status]+=1
            a['repeat_flags']+=repeat
            if status=='candidate':
                a['candidate_words']+=words
                speakers[eid].add(q)
    with (dest/'metrics.csv').open('w',newline='') as f:
        w = csv.writer(f)
        keys = sorted(set().union(*counts.values()))
        w.writerow(['episode_id','coverage','candidate_speakers',*keys])
        for e in sorted(crosswalk.values()):
            w.writerow([e,'present_unverified' if e in counts else 'missing',
                        len(speakers[e]) if e in counts else '',
                        *[counts[e][k] if e in counts else '' for k in keys]])
    (dest/'source.txt').write_text(source+'\n'+digest+'\nmap sha256 '+
                                  hashlib.sha256(mapping.read_bytes()).hexdigest()+'\n')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('file',type=Path)
    parser.add_argument('mapping',type=Path)
    parser.add_argument('source',help='Provenance and permission record identifier')
    parser.add_argument('--rights-cleared',action='store_true',required=True)
    parser.add_argument('--private-dir',type=Path,required=True)
    args = parser.parse_args()
    os.umask(0o077)
    PRIVATE = args.private_dir
    run(args.file,args.mapping,args.source)
