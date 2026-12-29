"""Paired, episode-block sensitivity checks for the reported contrasts."""
from analysis4 import *
from prepare4 import identify


def paired(rows,q,other=None,book1=None,book2=None):
    values=defaultdict(lambda:np.zeros(2))
    for r in rows:
        w=int(r['words'])
        values[r['e']]+=np.array([w*((r['q']==q)-(other is not None and r['q']==other)),w])
    rng=np.random.default_rng(420)
    def boot(prefix):
        a=np.array([v for k,v in values.items() if k.startswith(prefix)])
        sums=a[rng.integers(len(a),size=(4000,len(a)))].sum(1)
        return 100*sums[:,0]/sums[:,1]
    delta=boot(book1 or '')-(boot(book2) if book2 else 0)
    return [r2(v) for v in np.percentile(delta,[2.5,97.5])]


if __name__=='__main__':
    rows=read(root/'normalized.csv')
    result={}
    for series,q,other in [('ATLA','Q2060477','Q1640011'),('LOK','Q19839921','Q19007298')]:
        sub=[r for r in rows if r['e'].startswith(series)]
        result[series+'_within']=paired(sub,q,other)
        result[series+'_lead_first_last']=paired(sub,lead[series],book1=series+'-B01',book2=series+('-B03' if series=='ATLA' else '-B04'))
    result['zuko_fire_earth']=paired(rows,'Q1997841',book1='ATLA-B03',book2='ATLA-B02')
    result['tenzin_air_balance']=paired(rows,'Q2417573',book1='LOK-B01',book2='LOK-B04')
    print(result)
    (meta/'contrasts.json').write_text(json.dumps(result,indent=2))
