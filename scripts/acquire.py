"""Run from the project root. Cache a metadata-only snapshot."""
import json
import hashlib
import time
from pathlib import Path
from datetime import datetime, timezone

import requests
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

raw = Path('data/raw')
session = requests.Session()
session.headers['User-Agent'] = 'FourElementsResearch/0.2 (https://github.com/MiladNooraei/the-four-elements)'
session.mount('https://', HTTPAdapter(max_retries=Retry(total=3, backoff_factor=1,
                                                       status_forcelist=[429, 502, 503, 504])))
manifest = []


def fetch(name, url, params=None):
    path = raw / (name + '.json')
    req = requests.Request('GET', url, params=params).prepare().url
    if not path.exists():
        time.sleep(.4)
        response = session.get(req, timeout=45)
        response.raise_for_status()
        data = response.json()
        if isinstance(data, dict) and 'error' in data:
            raise ValueError(data['error'])
        if name.endswith('_cast'):
            data = [dict(id=x['character']['id'], name=x['character']['name'],
                         url=x['character']['url'], person=x['person']['id']) for x in data]
        elif params is None:
            data = [{key: x[key] for key in ('id','season','number','name','airdate','runtime','url')}
                    for x in data]
        path.write_text(json.dumps(dict(url=req, retrieved=datetime.now(timezone.utc).isoformat(),
                                        bytes=len(response.content), data=data), ensure_ascii=False))
    record = json.loads(path.read_text())
    assert record.pop('url') == req, 'Use a fresh cache for a new query'
    data = record.pop('data')
    manifest.append(dict(record, url=req, cache=path.name,
                         license='CC0-1.0' if params else 'CC-BY-SA-4.0',
                         sha256=hashlib.sha256(path.read_bytes()).hexdigest()))
    return data


def entities(ids, prefix, props):
    ids = sorted(set(ids))
    result = {}
    for n in range(0, len(ids), 35):
        data = fetch(prefix + str(n), 'https://www.wikidata.org/w/api.php',
                     dict(action='wbgetentities', format='json', languages='en',
                          props=props, ids='|'.join(ids[n:n+35])))
        result.update(data['entities'])
    return result


def values(item, prop):
    for claim in item.get('claims', {}).get(prop, []):
        snak = claim['mainsnak']
        if claim['rank'] != 'deprecated' and snak.get('datatype') == 'wikibase-item' and 'datavalue' in snak:
            yield snak['datavalue']['value']['id'], claim


shows = {'ATLA': ('Q11572',555), 'LOK': ('Q18790',178)}
raw.mkdir(parents=True, exist_ok=True)
episodes = {s: fetch(s, f'https://api.tvmaze.com/shows/{num}/episodes') for s, (_,num) in shows.items()}
series = entities([q for q,_ in shows.values()], 'series', 'info|claims|labels')
cast = entities([v for item in series.values() for v,_ in values(item,'P674')],
                'cast', 'info|claims|labels|aliases|descriptions')
properties = 'P2563 P27 P172 P463 P1365 P1366 P551 P106 P22 P25 P26 P40 P3373 P1038 P451 P802 P1066 P7047 P3701 P9071 P1001 P39'.split()
targets = {v for x in cast.values() for p in properties for v,_ in values(x,p)}
labels = entities((targets - cast.keys()) | set(properties), 'terms', 'labels|info')
credits = {s: fetch(s+'_cast', f'https://api.tvmaze.com/shows/{num}/cast') for s,(_,num) in shows.items()}
places = ['Spirit World','Ba Sing Se','Foggy Swamp','Lake Laogai','Omashu',"Serpent's Pass",
          'Water Tribe','Fire Nation','Air Nomads','Earth Kingdom','United Republic of Nations',
          'Republic City','Zaofu']
extra = ['Suki','Appa','Momo','Pabu','Eska','Desna','Baatar Jr.','Huan','Wei','Wing','Yangchen',
         'Lao Beifong','Mechanist','Earth King','Kuzon','Kya']
query = """SELECT DISTINCT ?item ?name WHERE { ?item wdt:P1080 wd:Q56886698 ; rdfs:label ?name .
VALUES ?name { """ + ' '.join(json.dumps(x)+'@en' for x in places+extra) + ' } }'
rows = fetch('universe','https://query.wikidata.org/sparql',
             dict(format='json',query=query))['results']['bindings']
world = entities([x['item']['value'].split('/')[-1] for x in rows] + ['Q104699335'],
                 'world','info|claims|labels|aliases|descriptions')


def label(x):
    return x.get('labels',{}).get('en',{}).get('value','')


geo = {q:x for q,x in world.items() if label(x) in places}
cast.update({q:x for q,x in world.items() if q not in geo})
# No direct series appearance statement and insufficient scope evidence.
for q in ('Q125150000','Q125379157'):
    cast.pop(q,None)
more = {v for x in cast.values() for p in properties for v,_ in values(x,p)}
labels.update(entities(more - labels.keys() - cast.keys() - geo.keys(), 'extra','info|labels'))
if __name__ == '__main__':
    print(len(manifest), 'cached metadata requests. Run scripts/build.py to export.')
