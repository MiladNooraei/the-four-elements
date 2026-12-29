"""Offline Phase 4 analysis. Only fixed-schema numeric summaries and single common terms are exported."""
import os, json, re, math
from collections import Counter,defaultdict
import numpy as np
from scipy.special import gammaln
from scipy.optimize import linear_sum_assignment
from sklearn.decomposition import NMF,TruncatedSVD
from sklearn.feature_extraction.text import ENGLISH_STOP_WORDS,TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from threadpoolctl import threadpool_limits
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer
from prepare4 import root, roster, read, meta, tokens, ids, write
from local_study import korra,raw

themes={
'family':'family families father fathers dad daddy mother mothers mom mommy parents brother brothers sister sisters son sons daughter daughters uncle aunt grandfather grandmother grandpa grandma',
'spirits':'spirit spirits spiritual spiritually meditate meditation',
'conflict':'war wars battle battles fight fighting attack attacks attacked attacking army armies invasion invade enemy enemies',
'learning':'learn learned learning teach teaches teaching teacher teachers taught train trained training practice practicing lesson lessons',
'power':'power powers powerful control authority rule ruler ruling lead leader leaders leadership command',
'trust':'trust trusted trusting believe believes believed believing lie lied lying truth honest honesty betray betrayed betrayal',
}
themes={k:set(v.split()) for k,v in themes.items()}
lead={'ATLA':'Q1640011','LOK':'Q2536755'}
episodes={x['episode_id']:x for x in read(meta/'episodes.csv')}
public=meta.parent/'public'
stop=set(ENGLISH_STOP_WORDS)|set("oh yeah hey just gonna got don't i'm i'll i've you're he's she's that's it's like want know right really going come did way need think let's okay ok look yes tell said say good little does sure gonna can't didn't there's you've won't we're we'll gotta doesn't time thing things don't we're gonna stop help i'd ve ll don got ya ha uh um".split())
for x in roster.values():
    for w in tokens(x['name']):
        if w not in {'earth','king','master','spirit','queen','prince','general','aunt','kingdom','lord','fire'}:stop.add(w)
stop.update("suyin lin beifong wu ba sing se varrick asami korra aang airbender avatar".split())


def diversity(words,n=200):
    # Expected distinct types in a simple random sample without replacement.
    N=len(words)
    if N<n:return None
    f=np.array(list(Counter(words).values()))
    prob=np.exp(gammaln(N-f+1)-gammaln(N-f-n+1)-gammaln(N+1)+gammaln(N-n+1))
    return round(float(sum(1-prob)),2)


def words(rows):
    return [w for r in rows for w in r['t']]


def rate(rows,q):
    return 100*sum(len(r['t']) for r in rows if r['q']==q)/sum(len(r['t']) for r in rows)


def r2(x):return round(float(x),2)


def distinctive(w,others,n):
    c,b=Counter(w),Counter(others)
    ranks=[]
    for t,k in c.items():
        if t in stop or len(t)<4 or not t.isalpha() or k<10 or b[t]<5:continue
        z=math.log((k/len(w))/(b[t]/len(others)))/math.sqrt(1/k+1/b[t])
        if z>1.96:ranks.append((z,t))
    return [t for z,t in sorted(ranks,reverse=True)[:n]]


def recap(r):
    return (r['origin']=='wiki' and r['record']=='1') or (
        r['e'] in ('ATLA-B01-E01','ATLA-B01-E02') and r['s']=='katara' and r['record']==first[r['e']])


def profiles(data):
    rng=np.random.default_rng(73)
    summary=[];people=[]
    for s,q in lead.items():
        series=[r for r in data if r['e'].startswith(s)]
        books=sorted(set(r['book'] for r in series))
        for b in [s]+books:
            rows=[r for r in series if r['e'].startswith(b)]
            eps=sorted(set(r['e'] for r in rows))
            w=words(rows)
            counts=Counter(w)
            by_ep=[[r for r in rows if r['e']==e] for e in eps]
            numer=np.array([sum(len(r['t']) for r in rr if r['q']==q) for rr in by_ep])
            denom=np.array([len(words(rr)) for rr in by_ep])
            ix=rng.integers(0,len(eps),(2000,len(eps)))
            lo,hi=np.percentile(100*numer[ix].sum(1)/denom[ix].sum(1),[2.5,97.5])
            # Sensitivity to introductions and narrator-heavy episodes
            trimmed=[r for r in rows if not recap(r)]
            row=dict(scope=b,episodes=len(eps),rows=len(rows),words=len(w),labels=len(set(r['s'] for r in rows)),
                mapped=sum(bool(r['q']) for r in rows),candidate_ids=len(set(r['q'] for r in rows if r['q'])),
                group_rows=sum(r['status']=='group' for r in rows),
                lead_pct=r2(rate(rows,q)),episode_mean=r2(np.mean(100*numer/denom)),lo=r2(lo),hi=r2(hi),
                without_recovered=r2(rate([r for r in rows if r['e'] not in ids],q)),
                intro_sensitivity=r2(rate(trimmed,q)),lex200=r2(np.mean([diversity(words(rr)) for rr in by_ep])))
            for k,v in themes.items():
                hits=[sum(t in v for t in words(rr)) for rr in by_ep]
                row[k]=r2(1000*sum(hits)/len(w))
                row[k+'_episodes']=sum(h>0 for h in hits)
                row[k+'_trim']=r2(1000*sum(t in v for t in words(trimmed))/len(words(trimmed)))
            summary.append(row)
            for who,amt in Counter(r['q'] for r in rows if r['q']).most_common():
                rr=[r for r in rows if r['q']==who]
                ww=words(rr)
                if amt<30 or len(ww)<200 or len({r['e'] for r in rr})<3:continue
                terms=distinctive(ww,[t for r in rows if r['q']!=who for t in r['t']],4) if b==s and amt>=100 else []
                people.append(dict(scope=b,id=who,name=roster[who]['name'],rows=amt,words=len(ww),
                    pct=r2(100*len(ww)/len(w)),lex200=diversity(ww),words_per_row=r2(len(ww)/amt),
                    question_pct=r2(100*sum('?' in r['text'] for r in rr)/amt),terms=terms))
    return summary,people


def similarity(data):
    labels=list(episodes)
    docs=[' '.join(t for r in data if r['e']==e for t in r['t'] if len(t)>2 and t not in stop and t.isalpha()) for e in labels]
    vec=TfidfVectorizer(min_df=3,max_df=.75,sublinear_tf=True)
    X=vec.fit_transform(docs)
    svd=TruncatedSVD(n_components=25,random_state=73)
    z=svd.fit_transform(X)
    sim=cosine_similarity(X)
    alt=[' '.join(t for r in data if r['e']==e and not recap(r) and r['s']!='shiro shinobi'
                 for t in r['t'] if len(t)>2 and t not in stop and t.isalpha()) for e in labels]
    masked=cosine_similarity(vec.transform(alt))
    low=cosine_similarity(z)
    def top(mat): return np.argsort(-mat,axis=1)[:,1:6]
    recall=np.mean([len(set(a)&set(b))/5 for a,b in zip(top(sim),top(low))])
    # Project to two axes for diagnostics only.
    recall2=np.mean([len(set(a)&set(b))/5 for a,b in zip(top(sim),top(cosine_similarity(z[:,:2])))])
    edges=[]
    for i,e in enumerate(labels):
        for cross in (False,True):
            candidates=[j for j,f in enumerate(labels) if i!=j and (e.split('-')[0]!=f.split('-')[0])==cross]
            j=max(candidates,key=lambda j:sim[i,j])
            shared=X[i].multiply(X[j]).toarray()[0]
            terms=[vec.get_feature_names_out()[u] for u in shared.argsort()[::-1] if shared[u]>0][:3]
            edges.append(dict(source=e,target=labels[j],cosine=round(float(sim[i,j]),4),cross=cross,
                              robust=bool(j==max(candidates,key=lambda j:masked[i,j])),terms=terms))
    stats=dict(features=X.shape[1],svd25_variance=r2(svd.explained_variance_ratio_.sum()),recall25=r2(recall),recall2=r2(recall2))
    vocab=vec.get_feature_names_out()
    topics=[]
    for k in (5,8,12):
        def fit(seed,docs):
            model=NMF(n_components=k,init='random',random_state=seed,max_iter=700,tol=.0005)
            model.fit(docs)
            return model.components_
        H=fit(73,X)
        if k==5:
            from scipy.optimize import nnls
            weights=np.stack([nnls(H.T,x)[0] for x in X.toarray()])
            for i,h in enumerate(H):
                topics.append(dict(terms=list(vocab[h.argsort()[::-1][:5]]),
                                   examples=[labels[j] for j in weights[:,i].argsort()[::-1][:4]]))
        def compare(h):
            sim=cosine_similarity(H,h)
            i,j=linear_sum_assignment(-sim)
            return sim[i,j]
        seed_test=np.array([compare(fit(seed,X)) for seed in range(5)])
        sub_test=np.array([compare(fit(seed,X[np.random.default_rng(seed).choice(len(labels),90,replace=False)])) for seed in range(8)])
        stats[str(k)]=dict(seed=r2(seed_test.mean()),subset=r2(sub_test.mean()),weakest=r2(sub_test.mean(axis=0).min()))
        print(k,stats[str(k)],[' '.join(vocab[h.argsort()[-4:]]) for h in H])
    return edges,stats,topics


def affect(data):
    vader=SentimentIntensityAnalyzer()
    scores=defaultdict(list)
    for r in data:
        scores[r['book']].append(vader.polarity_scores(r['text'])['compound'])
    # Independent stage-cue proxy, restricted to the same record and unambiguous cue polarity.
    validation=defaultdict(list)
    for series,rows in [('ATLA',read(raw/'avatar.csv')),('LOK',korra())]:
        for r in rows:
            if series=='ATLA':
                if r['character_words']=='NA':continue
                text=r['full_text']
            else:
                if not r['Character']:continue
                text=r['script']
            cues=' '.join(re.findall(r'\[([^\]]+)\]',text)).lower()
            pos=bool(re.search(r'\b(smiling|smiles|laughs|laughing|grins|cheerfully|happily|excitedly)\b',cues))
            neg=bool(re.search(r'\b(angrily|angry|sadly|sobbing|crying|cries|frowns|furiously|annoyed)\b',cues))
            speech=re.sub(r'\[[^\]]+\]',' ',text).strip()
            if pos==neg or not speech:continue
            val=vader.polarity_scores(speech)['compound']
            validation[series].append('neutral' if abs(val)<.05 else 'agree' if (val>0)==pos else 'opposite')
    return dict(book_proxy={b:r2(np.mean(v)) for b,v in scores.items()},
                cue_check={s:dict(Counter(v)) for s,v in validation.items()})


if __name__=='__main__':
    os.umask(0o077)
    data=read(root/'normalized.csv')
    first={}
    for r in data:
        first.setdefault(r['e'],r['record'])
        r['book']=r['e'].rsplit('-',1)[0]
        r['t']=tokens(r['text'])
        assert int(r['words'])==len(r['t'])
    assert set(episodes)==set(r['e'] for r in data)
    summary,people=profiles(data)
    with threadpool_limits(limits=1):
        edges,stats,topics=similarity(data)
    trajectory=[]
    for e in episodes:
        rr=[r for r in data if r['e']==e]
        who=lead[e.split('-')[0]]
        trajectory.append(dict(episode=e,words=len(words(rr)),rows=len(rr),lead_pct=r2(rate(rr,who)),
                               lex200=diversity(words(rr)),recovered=e in ids))
    diagnostic=dict(models=stats,affect=affect(data))
    print(diagnostic)
    (meta/'model_checks.json').write_text(json.dumps(diagnostic,indent=2))
    (public/'analysis.json').write_text(json.dumps(dict(books=summary,characters=people,neighbors=edges,topics=topics,episodes=trajectory),separators=(',',':')))
