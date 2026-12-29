"""Audit episode metadata only. Never deserialize third-party pickle objects."""
import csv
import pickletools
import re
from pathlib import Path
from collections import Counter

import requests

project = 'https://raw.githubusercontent.com/BrunoBVR/projectATLA/699a23266d36c86124bf7d94e8353c3b4ff6c5cb/data/ep_names.data'
kaggle = 'https://www.kaggle.com/api/v1/datasets/list/gomesfernandes/avatar-the-last-airbender-transcripts-subtitles?pageSize=100'


def small(url, limit):
    with requests.get(url, stream=True, timeout=20) as response:
        response.raise_for_status()
        data = response.raw.read(limit+1, decode_content=True)
        if len(data)>limit:
            raise ValueError('Unexpected index size')
        return data


def norm(title):
    return re.sub('[^a-z0-9]', '', title.lower())


def main():
    import json
    strings = [v for _,v,_ in pickletools.genops(small(project,3000)) if isinstance(v,str)]
    titles = strings[strings.index('The Boy in the Iceberg'):strings.index('0.14.1')]
    assert len(set(titles))==len(titles)==61
    catalog = json.loads(small(kaggle,100000))
    assert not catalog.get('hasNextPageToken')
    files = {}
    for item in catalog['datasetFiles']:
        _,b,c,title = item['name'][:-4].split('_',3)
        key = int(b),int(c)
        assert key not in files
        files[key] = title,item['totalBytes']
    assert files.pop((3,0))[0]=='Escape_from_the_Spirit_World'
    with Path('data/processed/episodes.csv').open() as f:
        episodes = [x for x in csv.DictReader(f) if x['series']=='ATLA']
    assert len(episodes)==len(files)==61
    rows = []
    for e,title in zip(episodes,titles):
        b,c = int(e['book']),int(e['chapter'])
        name,size = files[b,c]
        assert size>0
        rows.append(dict(episode_id=e['episode_id'],project_title_match=int(norm(title)==norm(e['title'])),
                         kaggle_title_match=int(norm(name)==norm(e['title'])),
                         kaggle_bytes=size,dialogue_verified='unknown'))
        if not all([rows[-1]['project_title_match'],rows[-1]['kaggle_title_match']]):
            print(e['episode_id'],e['title'],title,name)
    print(Counter(x['episode_id'][:8] for x in rows),sum(x['kaggle_bytes'] for x in rows))
    with Path('data/processed/atla_index_check.csv').open('w',newline='') as f:
        w=csv.DictWriter(f,fieldnames=list(rows[0]))
        w.writeheader()
        w.writerows(rows)


if __name__=='__main__':
    main()
