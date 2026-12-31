"""Explicit online audit only. Requires curl and current Pillow, no deploy writes."""
import collections
import concurrent.futures
import datetime
import hashlib
import io
import json
import pathlib
import re
import subprocess
import urllib.parse
import warnings
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / 'reports'
OUT.mkdir(exist_ok=True)
CREDITS = (ROOT / 'docs/preview-credits.txt').read_text('utf8').casefold()
Image.MAX_IMAGE_PIXELS = 25_000_000
warnings.simplefilter('error', Image.DecompressionBombWarning)


def data(filename):
    raw = (ROOT / 'docs' / filename).read_text('utf8')
    return json.loads(raw.split(' = ', 1)[1].strip().rstrip(';'))


projects = {m['id']: m for m in data('data.js')}


def inspect(item):
    key, url = item
    project = projects[key]
    row = dict(id=key, url=url, project=project['url'], project_license=project['license'],
               author=[a['name'] for a in project['authors']], status='unresolved')
    parsed = urllib.parse.urlsplit(url)
    parts = parsed.path.split('/')
    repo = 'https://github.com/' + '/'.join(parts[1:3])
    row['credit_match'] = (repo.casefold() in CREDITS or project['name'].casefold() in CREDITS)
    row['repository_match'] = project['url'].casefold().split('/tree/')[0] == repo.casefold()
    row['use'] = 'external only'
    if (parsed.scheme != 'https' or parsed.netloc != 'raw.githubusercontent.com'
            or len(parts) < 5 or not re.fullmatch('([0-9a-f]{40}|[0-9a-f]{64})', parts[3])
            or not row['repository_match'] or '..' in parts):
        row['status'] = 'review source'
        return row
    # No redirect following. Keep upstream bytes in memory only for this check.
    proc = subprocess.run(['curl', '-q', '--proto', '=https', '-sS', '--max-time', '18',
                           '--connect-timeout', '6', '--max-filesize', '16777216',
                           '-w', '\n%{http_code}\t%{content_type}', url], capture_output=True)
    body, _, meta = proc.stdout.rpartition(b'\n')
    if proc.returncode:
        row['status'] = {28: 'timeout', 63: 'size limit'}.get(proc.returncode, 'transport error')
        return row
    code, mime = meta.decode('utf8', 'replace').split('\t', 1)
    row.update(http=int(code), mime=mime.split(';')[0])
    if code != '200':
        row['status'] = {'404': 'missing or private', '403': 'forbidden', '429': 'rate limited',
                         '410': 'gone'}.get(code, 'HTTP failure')
        return row
    try:
        with Image.open(io.BytesIO(body), formats=['PNG', 'JPEG', 'WEBP']) as image:
            image.load()
            row.update(width=image.width, height=image.height, format=image.format,
                       bytes=len(body), sha256=hashlib.sha256(body).hexdigest())
            row['status'] = 'ok' if row['mime'] == Image.MIME.get(image.format) else 'check MIME'
    except (Image.DecompressionBombError, Image.DecompressionBombWarning):
        row['status'] = 'pixel limit'
    except (OSError, ValueError, SyntaxError):
        row['status'] = 'invalid image'
    return row


if __name__ == '__main__':
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
        rows = list(pool.map(inspect, data('previews.js').items()))
    hashes = collections.defaultdict(list)
    for row in rows:
        if 'sha256' in row:
            hashes[row['sha256']].append(row['id'])
    report = dict(utc=datetime.datetime.now(datetime.timezone.utc).isoformat(), rows=rows,
                  duplicates=[ids for ids in hashes.values() if len(ids) > 1],
                  statuses=collections.Counter(r['status'] for r in rows))
    (OUT / 'media-audit.json').write_text(json.dumps(report, indent=2), 'utf8')
    print(report['statuses'], report['duplicates'])
