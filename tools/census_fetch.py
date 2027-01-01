"""Optional, bounded refresh of public directory HTML for census.py."""
import argparse
import csv
import re
import ssl
import time
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener

from census import key

HOSTS={'libertycity.net','gtaviki.com','vicemods.net'}

def allowed(url):
    u=urlsplit(url)
    return (u.scheme=='https' and u.netloc in HOSTS and not u.query and not u.fragment
            and '..' not in u.path and not re.search(r'(?i)download|[\\%]',u.path)
            and (re.fullmatch(r'/files/(?:gta-6/)?[0-9]+-[\w.-]+\.html',u.path)
                 if u.netloc=='libertycity.net' else re.fullmatch(r'/mods/(?:[0-9]+/)?[\w.-]+/?',u.path)))

class DirectoryOnly(HTTPRedirectHandler):
    def redirect_request(self,req,fp,code,msg,headers,newurl):
        if not allowed(newurl) or urlsplit(req.full_url).netloc!=urlsplit(newurl).netloc:
            raise ValueError('Out-of-scope redirect')
        return super().redirect_request(req,fp,code,msg,headers,newurl)

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('file',type=Path)
    parser.add_argument('cache',type=Path)
    parser.add_argument('--limit',type=int,default=50)
    parser.add_argument('--pending',action='store_true')
    args=parser.parse_args()
    args.cache.mkdir(parents=True,exist_ok=True)
    opener=build_opener(DirectoryOnly())
    paused=set()
    count=0
    with args.file.open(encoding='utf-8-sig') as f:
        for r in csv.DictReader(f):
            if count>=args.limit: break
            if args.pending and not r.get('Triagem','').startswith('sem correspond'): continue
            u=r['Pagina']
            path=args.cache/key(u)
            host=urlsplit(u).hostname
            if not allowed(u) or path.exists() or host in paused: continue
            count+=1
            try:
                with opener.open(Request(u,headers={'User-Agent':'VantaMods public directory review/1.0'}),timeout=15) as res:
                    if res.status!=200 or res.headers.get_content_type()!='text/html':
                        raise ValueError('Not an HTML page')
                    data=res.read(4000001)
                    if len(data)>4000000: raise ValueError('Page too large')
                    path.with_suffix('.partial').write_bytes(data)
                    path.with_suffix('.partial').replace(path)
                    status='200'
            except HTTPError as e:
                status=str(e.code)
                if e.code in (403,429,503): paused.add(host)
            except (URLError,ValueError,TimeoutError,ssl.SSLError):
                status='inconclusive'
            path.with_suffix('.status').write_text(status)
            time.sleep(1)
    print(count,'requests. Paused hosts:',sorted(paused))

if __name__=='__main__':
    main()
