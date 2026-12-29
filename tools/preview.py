"""Serve only digest-checked UI files from locally built Fungi Apps."""
import hashlib, html, json, mimetypes, re, sys
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit
BASE=Path(__file__).resolve().parent.parent
def index(base):
    assets={}
    titles={}
    for pkg in sorted(base.glob('*/package.json')):
        path=pkg.parent
        if not (path/'dist/release.json').exists():continue
        info=json.loads(pkg.read_text())
        if not info.get('fungi'):continue
        slug=path.name
        if not re.fullmatch('[a-z0-9-]+',slug):raise ValueError(slug)
        release=json.loads((path/'dist/release.json').read_text())
        if release['appId']!=info['fungi']['appId']:raise ValueError(slug+' identity mismatch')
        def read(o):
            key=o['artifactRef'].split(':')[-1]
            if not re.fullmatch('[a-z0-9.-]+',key) or key.startswith('.'):raise ValueError('Invalid artifact')
            f=path/'dist/artifacts'/key
            if f.is_symlink() or f.resolve().parent!=(path/'dist/artifacts').resolve():raise ValueError('Unexpected path')
            data=f.read_bytes()
            if 'sha256:'+hashlib.sha256(data).hexdigest()!=o.get('digest',o.get('artifactDigest')):raise ValueError(key)
            return data
        release_ui=json.loads(read(release['artifact']))['ui']
        manifest=json.loads(read(release_ui))
        for a in manifest['assets']:
            data=read(a)
            if len(data)!=a['byteLength'] or 'sha256:'+hashlib.sha256(data).hexdigest()!=a['digest']:raise ValueError(a['path'])
            url='/'+slug+'/'+a['path'].lstrip('/')
            if '..' in url or url in assets:raise ValueError(url)
            assets[url]=(a.get('contentType') or mimetypes.guess_type(url)[0] or 'application/octet-stream',data)
        assets['/'+slug+'/']=assets['/'+slug+'/index.html']
        titles[slug]=info['fungi']['app']['displayName']
    return assets,titles
def serve(port):
    assets,titles=index(BASE)
    if not titles:sys.exit('Build at least one App first.')
    nav=''.join(f'<a href="/{slug}/"><small>{i:02}</small> {html.escape(title)} <span>↗</span></a>' for i,(slug,title) in enumerate(titles.items(),1))
    page='''<!doctype html><html lang=en><title>Mycelium · Private trials</title><meta name=viewport content="width=device-width,initial-scale=1"><style>body{max-width:780px;margin:auto;font:17px system-ui;background:#eef1f5;color:#121820;padding:4vw}h1{font-size:clamp(48px,10vw,84px);letter-spacing:-.075em;margin:0}nav{border-top:4px solid;margin-top:28px}a{display:flex;align-items:center;gap:18px;font:bold 24px system-ui;padding:12px 6px;color:inherit;border-bottom:1px solid;text-decoration:none}a:hover,a:focus{background:#c9fa52}small{font:16px monospace}span{margin-left:auto;color:#2247df}</style><main><h1>Mycelium</h1>Private browser trials · Save your work before closing a tab.<nav>'''+nav+'</nav></main></html>'
    assets['/']=('text/html; charset=utf-8',page.encode())
    class Handler(BaseHTTPRequestHandler):
        def do_GET(self):
            if self.headers.get('Host')!=f'127.0.0.1:{port}':return self.send_error(403)
            pair=assets.get(urlsplit(self.path).path)
            if not pair:return self.send_error(404)
            mime,data=pair
            self.send_response(200)
            self.send_header('Content-Type',mime)
            self.send_header('Referrer-Policy','no-referrer')
            self.send_header('Content-Length',str(len(data)))
            self.send_header('Cache-Control','no-store')
            self.end_headers()
            self.wfile.write(data)
        def log_message(self,*args):pass
    with ThreadingHTTPServer(('127.0.0.1',port),Handler) as http:
        print(f'{len(titles)} Apps at http://127.0.0.1:{port}/',flush=True)
        http.serve_forever()
if __name__=='__main__':serve(19476)
