"""Private dialogue integration for the fixed two-series snapshots."""
import hashlib, os, re, json
from collections import Counter
import mwparserfromhell as mw
from recover import root, ids, titles
from dialogue import WORD, STAGE, key, read
from local_study import write, meta, aliases
from identity import index_names,resolve

groups=set('automatons|rebels|reporters|class|colonists|fangirls|fire nation kids|firebenders|joo dees|ladies|spectators|village kids|villagers|airbenders|all refugees|barbarians|metalbending cops|northern protesters|other prisoners|platypus bears|recruits|soldiers|children|crowd|both|everyone|all|tenzin\'s children'.split('|'))
old=read(meta/'names.csv')
roster={x['id']:x for x in read(meta/'phase2b/characters.csv')}
names=index_names(old+[dict(qid=i,name=r['name']) for i,r in roster.items()])
irohs={'01-10','01-11','01-12','02-05','02-14','04-11'}


def identify(e,s):
    series=e.split('-')[0]
    s=key(s).rstrip(',')
    if s in groups or re.search(r',|&|\band\b',s):return '','group'
    if '/' in s or s=='lee':return '','review'
    if s.startswith(('actor ','actress ')):return '','role'
    if s=='iroh' and series=='LOK':
        return ('Q125537676' if e[5:7]+'-'+e[-2:] in irohs else 'Q2008721'),'episode_rule'
    if s in ('young zuko','young azula','young katara','young mai','young ty lee','young unalaq','old wan'):
        s=s.split(' ',1)[1]
    if series=='ATLA' and s in ('wu','yu'):return {'wu':'C003','yu':'C010'}[s],'episode_rule'
    if s in aliases[series]:return aliases[series][s],'series_alias'
    q,status=resolve(s,names)
    if q and series not in roster[q]['series'].split('|'):return '','review'
    return q,status


def tokens(t):
    return WORD.findall(t.lower().replace('’',"'"))


def parse(page):
    rev=page['revisions'][0]
    text=rev['slots']['main']['*']
    tables=re.findall(r'(?ms)^\{\|[^\n]*\n(.*?)^\|}',text)
    assert len(tables)==3
    spoken=[]
    counts=Counter()
    for i,t in enumerate(tables):
        for r in re.split(r'(?m)^\|-.*$',t):
            if not r.strip():continue
            cells=re.split(r'(?m)^[!|]',r.strip())
            assert len(cells)==3 and not cells[0]
            if not r.strip().startswith('!'):
                if i==2: continue
                assert not cells[1].strip()
                counts['stage']+=1
                continue
            speaker=key(cells[1])
            txt=mw.parse(cells[2]).strip_code().strip()
            txt=' '.join(STAGE.sub(' ',txt).split())
            assert not re.search(r'[\[\]{}<>]',txt)
            if not tokens(txt):
                counts['empty']+=1
                continue
            assert speaker and i!=2
            spoken.append((speaker,txt))
    assert spoken[0][0]=='shiro shinobi' and len(spoken)>70
    return spoken,counts


def main():
    os.umask(0o077)
    prior=read(meta/'dialogue_coverage.csv')
    runs=sorted(p for p in root.parent.glob('audit-*') if (p/'episode_qa.csv').exists() and read(p/'episode_qa.csv')==prior)
    if not runs:raise ValueError('Run local_study.py first')
    orig=[]
    for n in ('tidy','korra'):
        orig.extend(read(runs[-1]/(n+'_normalized.csv')))
    pages=json.loads((root/'revisions.json').read_text())
    inputs={}
    manifest=[]
    for p in pages['pages'].values():
        eid=titles[p['title']]
        spoken,c=parse(p)
        prev=[r for r in orig if r['episode_id']==eid]
        assert len(prev)==1
        rev=p['revisions'][0]
        inputs[eid]=spoken
        manifest.append(dict(episode=eid,revision=rev['revid'],timestamp=rev['timestamp'],
            url='https://avatar.fandom.com/wiki/'+p['title'].replace(' ','_')+'?oldid='+str(rev['revid']),
            speaker_rows=len(spoken),stage_rows=c['stage'],empty=c['empty'],
            recap_match=tokens(prev[0]['text'])==tokens(spoken[0][1]),
            sha256=hashlib.sha256(rev['slots']['main']['*'].encode()).hexdigest()))
    assert set(inputs)==set(ids)
    output=[]
    for r in orig:
        e=r['episode_id']
        for n,(s,t) in enumerate(inputs.get(e,[(r['speaker'],r['text'])]),1):
            q,status=identify(e,s)
            output.append(dict(e=e,s=s,q=q,status=status,words=len(tokens(t)),text=t,
                origin='wiki' if e in ids else 'tidy' if e.startswith('ATLA') else 'project',
                record=n if e in ids else r['source_record']))
    assert len(set(x['e'] for x in output))==113
    source_file=meta.parent/'phase4_sources.json'
    previous=json.loads(source_file.read_text())['recovered']
    assert {x['episode']:x['sha256'] for x in manifest}=={x['episode']:x['sha256'] for x in previous}
    assert all(x['recap_match'] for x in manifest)
    write(root/'normalized.csv',output)
    for r in manifest:print(r['episode'],r['speaker_rows'],r['stage_rows'],r['empty'],r['recap_match'])
    for s in ('ATLA','LOK'):
        rows=[r for r in output if r['e'].startswith(s)]
        print(s,len(rows),sum(x['words'] for x in rows),len(set(x['q'] for x in rows if x['q'])),sum(bool(x['q']) for x in rows),Counter(x['status'] for x in rows))

if __name__=='__main__':main()
