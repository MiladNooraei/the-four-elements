"""One bounded MediaWiki query, private cache only."""
import os,json,hashlib
from pathlib import Path
import requests
from dialogue import read
from datetime import datetime,timezone
root=Path('data/private/phase4')
ids=['LOK-B02-E07','LOK-B02-E10','LOK-B02-E11','LOK-B03-E01','LOK-B04-E04']
titles={'Transcript:'+x['title']:x['episode_id'] for x in read(Path('data/processed/episodes.csv')) if x['episode_id'] in ids}
if __name__=='__main__':
    os.umask(0o077)
    root.mkdir(exist_ok=True,mode=0o700)
    target=root/'revisions.json'
    if not target.exists():
        r=requests.get('https://avatar.fandom.com/api.php',params=dict(action='query',format='json',prop='revisions',
            rvprop='ids|timestamp|content',rvslots='main',revids='3043544|3040711|3063138|3040719|3040520'),timeout=25,allow_redirects=False)
        print(r.status_code,len(r.content))
        r.raise_for_status()
        j=r.json()['query']['pages']
        target.write_text(json.dumps(dict(url=r.url,utc=datetime.now(timezone.utc).isoformat(),pages=j)))
    for page in json.loads(target.read_text())['pages'].values():
        print(page['title'],len(str(page)))
