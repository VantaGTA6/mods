"""Read-only discovery queue for Vanta. Python 3.10+, standard library."""
import argparse
import csv
import hashlib
import html
import json
import re
import unicodedata
from collections import Counter, defaultdict
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
FORGE = re.compile(r'https://(?:github\.com|gitlab\.com|codefloe\.com|git\.gtahub\.st|codeberg\.org)/[\w.-]+/[\w.-]+', re.I)
COMMON = {'vise','kerosene','vicehook','openviii','viper','vimp','opensix','pengvin','larp','vodka','darner','scripthookvi','victory'}
def key(url):
    return hashlib.sha256(url.encode()).hexdigest()[:24]

def canon(url):
    return url.lower().rstrip('/.,)').removesuffix('.git')

def fold(s):
    return re.sub('[^a-z0-9]', '', unicodedata.normalize('NFKD', html.unescape(s).casefold()))

def title(s):
    return fold(re.sub(r'\b(?:grand theft auto (?:6|vi)|gta\s*(?:vi|6)|mod|vise|vodka|v?\d+\.\d+(?:\.\d+)*)\b','',s,flags=re.I))

def keys(n):
    return {v for v in (title(n),title(re.split(r' — | – | - |: |\[|\(',n)[0])) if len(v)>=5}

def safe(v):
    return "'"+v if v.lstrip().startswith(('=','+','-','@')) else v

def read_page(cache,u):
    path=cache/key(u)
    status=path.with_suffix('.status')
    code=status.read_text().split(' ')[0] if status.exists() else 'cache'
    if not path.is_file() or path.stat().st_size>4000000:
        return code if status.exists() else 'missing', '', []
    raw=path.read_text(errors='replace')
    head=re.search('<title[^>]*>(.*?)</title>',raw,re.S|re.I)
    heading=html.unescape(head[1]).strip() if head else ''
    if not heading or re.search('just a moment|not found|access denied|attention required|security check|captcha',heading,re.I):
        return 'inconclusive',heading,[]
    raw=html.unescape(unquote(raw.replace(r'\/','/')))
    preferred=re.findall(r'"isBasedOn"\s*:\s*"(https://[^"]+)"',raw)
    result=[]
    for link in preferred+[raw]:
        for ref in FORGE.findall(link):
            if canon(ref) not in result:
                result.append(canon(ref))
    return code,heading,[r for r in result if fold(r.split('/')[-1]) not in COMMON]

def inspect_rows(records,cache,mods):
    index=defaultdict(set)
    owners=defaultdict(set)
    known={}
    for m in mods:
        u=canon(m['url'])
        known[u]=m['id']
        for t in (m['name'],m['id'],u.split('/')[-1]):
            for k in keys(t):
                index[k].add(m['id'])
        for a in m['authors']:
            if len(fold(a['name']))>=3:
                owners[fold(a['name'])].add(m['id'])
    output=[]
    for r in records:
        u,n,a=r['Pagina'],r['Titulo'],r.get('Autor','')
        code,head,refs=read_page(cache,u)
        ts=keys(n)
        labels=set().union(*(index[k] for k in ts))
        author=owners[fold(a)]
        direct={ref for ref in refs if ref in known}
        links={known[ref] for ref in direct}
        strong=links.intersection(labels|author)
        best=[ref for ref in refs if keys(ref.split('/')[-1])&ts or (len(fold(a))>=3 and fold(ref.split('/')[-2])==fold(a))]
        target=best[0] if len(best)==1 else refs[0] if len(refs)==1 else ''
        if code not in ('200','cache'):
            status='inconclusive'
        elif strong:
            status='likely_existing'
        elif links or labels:
            status='possible_overlap'
        elif target:
            status='external_lead'
        elif refs:
            status='multiple_refs'
        else:
            status='no_repo_link'
        output.append([r.get('Fonte',''),n,a,u,code,head,status,target,' | '.join(sorted(labels|links)),' | '.join(refs)])
    groups=Counter(r[7] for r in output if r[7])
    return [r+[str(groups[r[7]])] for r in output]

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('file',type=Path)
    parser.add_argument('cache',type=Path)
    parser.add_argument('report',type=Path)
    parser.add_argument('--pending',action='store_true')
    args=parser.parse_args()
    with args.file.open(encoding='utf-8-sig') as fp:
        records=[r for r in csv.DictReader(fp) if not args.pending or r.get('Triagem','').startswith('sem correspond')]
    mods=[json.loads(p.read_text(encoding='utf8')) for p in sorted((ROOT/'data/mods').glob('*.json'))]
    rows=inspect_rows(records,args.cache,mods)
    with args.report.open('x',encoding='utf-8-sig',newline='') as f:
        w=csv.writer(f)
        w.writerow('Fonte Titulo Autor Pagina HTTP Titulo_pagina Estado Repositorio_provavel IDs_revisar Referencias Ocorrencias'.split())
        w.writerows([safe(v) for v in r] for r in rows)
    print(len(rows),dict(Counter(r[6] for r in rows)))
if __name__=='__main__':
    main()
