"""Resolve GitHub identities from public HTML. No token, asset download or catalog edits."""
import csv
import json
import re
import time
import argparse
from pathlib import Path
from urllib.request import build_opener, Request, HTTPRedirectHandler
from urllib.error import HTTPError, URLError
from census import ROOT, key, canon, safe

def allowed(u):
    return re.fullmatch(r'https://github\.com/[a-z0-9][a-z0-9-]*/[a-z0-9_.-]+',u,re.I) and '..' not in u

class ReposOnly(HTTPRedirectHandler):
    def redirect_request(self,req,fp,code,msg,headers,newurl):
        if not allowed(newurl):
            raise ValueError('Unexpected redirect')
        return super().redirect_request(req,fp,code,msg,headers,newurl)

def identity(s):
    def attr(name):
        m=re.search('repository_'+name+'" content="([^"]+)"',s)
        return m[1] if m else ''
    rid,nwo,fork=attr('id'),attr('nwo'),attr('is_fork')
    if not rid.isdigit() or not allowed('https://github.com/'+nwo):
        return '','','inconclusive'
    state='archived' if 'This repository has been archived' in s else ('fork' if fork=='true' else 'project' if fork=='false' else 'inconclusive')
    return rid,'https://github.com/'+nwo,state

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('directory_report',type=Path)
    ap.add_argument('cache',type=Path)
    ap.add_argument('report',type=Path)
    ap.add_argument('--fetch',type=int,default=0,help='Maximum number of missing HTML pages to retrieve')
    args=ap.parse_args()
    args.cache.mkdir(exist_ok=True,parents=True)
    with args.directory_report.open(encoding='utf-8-sig') as f:
        refs={r['Repositorio_provavel'] for r in csv.DictReader(f) if r['Estado']=='external_lead' and allowed(r['Repositorio_provavel'])}
    known={canon(m['url']):m['id'] for m in (json.loads(p.read_text(encoding='utf8')) for p in (ROOT/'data/mods').glob('*.json'))}
    opener=build_opener(ReposOnly())
    ids={}
    for u in sorted(known):
        p=args.cache/key(u)
        if p.is_file():
            rid,_,_=identity(p.read_text(errors='replace'))
            if rid: ids[rid]=known[u]
    seen={}
    with args.report.open('x',encoding='utf-8-sig',newline='') as f:
        w=csv.writer(f)
        w.writerow('Referencia ID_GitHub Canonico Estado ID_Vanta Mesmo_ID'.split())
        for u in sorted(refs):
            path=args.cache/key(u)
            status=path.with_suffix('.status')
            if not path.exists() and args.fetch>0:
                args.fetch-=1
                try:
                    with opener.open(Request(u,headers={'User-Agent':'VantaMods public repository review/1.0'}),timeout=15) as res:
                        if res.status!=200 or res.headers.get_content_type()!='text/html':raise ValueError()
                        data=res.read(4000001)
                        if len(data)>4000000:raise ValueError()
                        path.write_bytes(data)
                except HTTPError as e:
                    status.write_text(str(e.code))
                    if e.code in (403,429,503):args.fetch=0
                except (ValueError,URLError,TimeoutError):
                    status.write_text('inconclusive')
                time.sleep(1)
            if not path.exists():
                code=status.read_text().split(' ')[0] if status.exists() else 'missing'
                w.writerow([u,'','','inconclusive-'+safe(code),'',''])
                continue
            rid,dest,state=identity(path.read_text(errors='replace'))
            match=known.get(canon(dest),ids.get(rid,''))
            w.writerow([u,rid,dest,state,match,seen.get(rid,'')])
            if rid:seen.setdefault(rid,u)

if __name__=='__main__':
    main()
