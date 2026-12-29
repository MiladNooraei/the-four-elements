"""Fixed public snapshots, private local research only."""
import os, hashlib, json
from pathlib import Path
from datetime import datetime, timezone
import requests

base='https://raw.githubusercontent.com/'
tidy=base+'rfordatascience/tidytuesday/16d1730d725ebda7d60573a4732284675c8b2447/data/2020/2020-08-11/'
project=base+'BrunoBVR/projectATLA/699a23266d36c86124bf7d94e8353c3b4ff6c5cb/data/'
files={'avatar.csv':3661874,'scene_description.csv':358453,'ATLA-episodes-scripts.csv':1997776,
       'korra_episodes_dict.data':1562261,'df_atlk.data':1608368,'korra_ep_names.data':2084,'ep_names.data':2529}
if __name__=='__main__':
    os.umask(0o077)
    root=Path('data/private/raw')
    root.mkdir(parents=True,exist_ok=True)
    manifest={}
    for name,size in files.items():
        url=(tidy if name.endswith('.csv') and not name.startswith('ATLA') else project)+name
        path=root/name
        if not path.exists():
            a=requests.get(url,timeout=40,allow_redirects=False)
            print(name,a.status_code,len(a.content),flush=True)
            if a.status_code!=200 or len(a.content)!=size:
                continue
            path.write_bytes(a.content)
        data=path.read_bytes()
        if len(data)!=size: raise ValueError(name)
        manifest[name]=dict(url=url,bytes=size,sha256=hashlib.sha256(data).hexdigest(),
                            local_mtime=datetime.fromtimestamp(path.stat().st_mtime,timezone.utc).isoformat())
    (root/'manifest.json').write_text(json.dumps(manifest,indent=2))
