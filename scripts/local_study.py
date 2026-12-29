"""Private processing of fixed snapshots. Only group counts leave private storage."""
import csv, hashlib, json, os, pickletools, re, struct, tempfile
from collections import Counter, defaultdict
from pathlib import Path
import dialogue as d
from dialogue import read,key,WORD
from identity import resolve,index_names

private=Path('data/private')
raw=private/'raw'
meta=Path('data/processed')


def write(path,rows):
    with path.open('w',newline='',encoding='utf8') as f:
        w=csv.DictWriter(f,fieldnames=list(rows[0]))
        w.writeheader()
        w.writerows(rows)


def korra():
    # Version-specific static decoding. No unpickler, imports or callable dispatch from data.
    data=(raw/'df_atlk.data').read_bytes()
    if hashlib.sha256(data).hexdigest()!='456faea4fe64ebb5e74608e43fe2274d1d919a1e0fb5ccf71a723416b6c63245':
        raise ValueError('Snapshot changed')
    memo,strings,nums=[],[],[]
    for i,(op,v,_) in enumerate(pickletools.genops(data)):
        if op.name=='MEMOIZE':
            memo.append(last)
        if 173<=i<=30275:
            if op.name in ('BINGET','LONG_BINGET'):
                v=memo[v]
            elif op.name not in ('SHORT_BINUNICODE','BINUNICODE','BINFLOAT'):
                if op.name not in ('MARK','APPENDS','MEMOIZE','FRAME'):
                    raise ValueError(op.name)
                continue
            if isinstance(v,float) and v!=v: v=''
            if not isinstance(v,str): raise ValueError('Bad string')
            strings.append(v)
        if op.name=='BINBYTES':
            nums.extend(struct.unpack('<%dq'%(len(v)//8),v))
        last=v
    n=9695
    assert len(strings)==2*n and len(nums)==3*n
    return [dict(Character=strings[i],script=strings[n+i],ep_number=nums[i],Book=nums[n+i],total_number=nums[2*n+i]) for i in range(n)]


def prepare():
    os.umask(0o077)
    inputs=json.loads((raw/'manifest.json').read_text())
    assert len(inputs)==7
    for name,r in inputs.items():
        assert hashlib.sha256((raw/name).read_bytes()).hexdigest()==r['sha256']
    root=Path(tempfile.mkdtemp(dir=private,prefix='audit-'))
    d.PRIVATE=root
    write(root/'korra.csv',korra())
    eps=read(meta/'episodes.csv')
    result={}
    for label,s,path in [('tidy','ATLA',raw/'avatar.csv'),('cross','ATLA',raw/'ATLA-episodes-scripts.csv'),('korra','LOK',root/'korra.csv')]:
        sub=[x for x in eps if x['series']==s]
        m=root/(label+'_map.csv')
        write(m,[dict(book=x['book'],chapter=x['chapter'],episode_id=x['episode_id']) for x in sub])
        original=read(path)
        if label!='tidy':
            file='korra_ep_names.data' if s=='LOK' else 'ep_names.data'
            titles=[v for op,v,pos in pickletools.genops((raw/file).read_bytes()) if isinstance(v,str)][25:]
            titles=titles[:titles.index('0.14.1')]
            assert len(titles)==len(sub)
        for r in original:
            if label=='tidy':
                b,c,title=r['book_num'],r['chapter_num'],r['chapter']
                ep=next(x for x in sub if x['book']==b and x['chapter']==c)
            else:
                j=int(r['total_number'])-1
                ep,title=sub[j],titles[j]
                assert (ep['book'],ep['chapter'])==(r['Book'],r['ep_number'])
            norm=lambda t:sorted(re.findall('[a-z0-9]+',t.lower()))
            if norm(title)!=norm(ep['title']) and ''.join(re.findall('[a-z0-9]',title.lower()))!=''.join(re.findall('[a-z0-9]',ep['title'].lower())):
                print(label,ep['episode_id'],title[:60],ep['title'])
                raise ValueError('Title mismatch')
        d.run(path,m,inputs['df_atlk.data' if label=='korra' else path.name]['url'])
        records=read(root/hashlib.sha256(path.read_bytes()).hexdigest()/'review.csv')
        result[label]=records
        print(label,len(records),Counter(x['status'] for x in records))
    return root,result

# Resolutions are provisional, constrained by series. LOK Iroh and Baatar remain ambiguous.
aliases={
 'ATLA':{'iroh':'Q2008721','bumi':'Q125506116','kya':'Q125597065','kuei':'Q6107348'},
 'LOK':{'lin':'Q5976592','suyin':'Q104831881','opal':'Q104831857','wu':'C016',
        'hiroshi':'Q104699335','kya':'Q105273534','bumi':'Q105027826'}}


def clean(rows):
    records=[]
    for r in rows:
        e=r['episode_id']
        s=e.split('-')[0]
        name=key(r['speaker'])
        if not name or r['status'] in ('stage','empty'): continue
        q=aliases[s].get(name,r['candidate'] if r['status']=='candidate' else '')
        records.append(dict(episode_id=e,source_record=r['record'],speaker=name,identity=q,
             status='series_alias' if name in aliases[s] else r['status'],
             words=int(r['word_count']),repeat=int(r['possible_repeat']),text=r['text_without_brackets']))
    return records


def intersect(a,b):
    def bag(rows,speaker):
        return Counter((r['episode_id'],r['speaker'] if speaker else '',
                        tuple(WORD.findall(r['text'].lower()))) for r in rows)
    return [sum((bag(a,x)&bag(b,x)).values()) for x in (False,True)]


def main():
    root,data=prepare()
    episodes=read(meta/'episodes.csv')
    dictionary=list(pickletools.genops((raw/'korra_episodes_dict.data').read_bytes()))
    starts=[i for i,(op,v,p) in enumerate(dictionary) if op.name=='SHORT_BINUNICODE' and v.isdigit()]
    assert len(starts)==52
    singles={int(dictionary[i][1])+1 for i in starts if dictionary[i+69][1]==1}
    assert singles=={19,22,23,27,43}
    assert len(read(raw/'scene_description.csv'))==7626
    assert all((x['character']=='Scene Description')==(x['character_words']=='NA') for x in read(raw/'avatar.csv'))
    groups=[]
    ledger=[]
    cleaned={k:clean(v) for k,v in data.items()}
    for name,rows in cleaned.items():
        write(root/(name+'_normalized.csv'),rows)
    for s,src in [('ATLA','tidy'),('LOK','korra')]:
        sub=[e for e in episodes if e['series']==s]
        for e in sub:
            eid=e['episode_id']
            rows=[x for x in cleaned[src] if x['episode_id']==eid]
            assert rows
            short=s=='LOK' and int(e['ordinal']) in singles
            assert short==(len(rows)==1)
            if short: assert rows[0]['speaker']=='shiro shinobi'
            ledger.append(dict(episode_id=eid,status='one_row_excluded' if short else 'present_unverified',
                rows=len(rows),words=sum(x['words'] for x in rows),distinct_labels=len({x['speaker'] for x in rows})))
        excluded={x['episode_id'] for x in ledger if x['status']=='one_row_excluded'}
        for book in ['All']+list(dict.fromkeys(x['book_name'] for x in sub)):
            keys={x['episode_id'] for x in sub if book in ('All',x['book_name'])}
            allrows=[x for x in cleaned[src] if x['episode_id'] in keys]
            use=[x for x in allrows if x['episode_id'] not in excluded]
            mapped=[x for x in use if x['identity']]
            protagonist='aang' if s=='ATLA' else 'korra'
            lead=[x for x in use if x['speaker']==protagonist]
            groups.append(dict(series=s,book=book,episodes=len(keys),screened_episodes=len(keys-excluded),
                observed_rows=len(allrows),observed_words=sum(x['words'] for x in allrows),
                normalized_labels=len({x['speaker'] for x in allrows}),
                screened_rows=len(use),screened_words=sum(x['words'] for x in use),
                screened_labels=len({x['speaker'] for x in use}),candidate_ids=len({x['identity'] for x in mapped}),
                mapped_rows=len(mapped),repeat_flags=sum(x['repeat'] for x in use),
                lead_rows=len(lead),lead_words=sum(x['words'] for x in lead),
                lead_word_pct=round(100*sum(x['words'] for x in lead)/sum(x['words'] for x in use),2)))
    assert len(ledger)==113 and len(groups)==9
    write(root/'episode_qa.csv',ledger)
    write(meta/'dialogue_coverage.csv',ledger)
    write(Path('data/public/dialogue_aggregates.csv'),groups)
    Path('data/dialogue_sources.json').write_text(json.dumps(json.loads((raw/'manifest.json').read_text()),indent=2)+'\n')
    print('ATLA normalized overlap, text then speaker+text:',intersect(cleaned['tidy'],cleaned['cross']))
    for src,rows in cleaned.items():
        print(src,Counter(x['status'] for x in rows),len(set(x['speaker'] for x in rows)))
    print('Private run',root)


if __name__=='__main__':
    main()
