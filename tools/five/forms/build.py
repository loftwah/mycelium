"""Embed the release's own static fonts for repeated in-tab PDF opens."""
from delivery import adapt
import base64, hashlib, json, shutil, subprocess, sys
from pathlib import Path

here = Path(__file__).resolve().parents[1]
src, out = (Path(a).resolve() for a in sys.argv[1:])
project = out.with_name(out.name + '-source')
shutil.copytree(src / 'projects/paperwork', project)
root = project / 'bundle'
entry = root / 'assets/index-DTp8k685.js'
original = json.loads((here / 'input/input.json').read_bytes())['files']

def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

fonts = {}
for path in [root / 'fonts/SpaceGrotesk.ttf', *sorted((root / 'pdf-assets/standard_fonts').glob('*.ttf'))]:
    relative = path.relative_to(root).as_posix()
    if digest(path) != original['projects/paperwork/bundle/' + relative]:
        raise ValueError('Unexpected font ' + relative)
    fonts[relative] = base64.b64encode(path.read_bytes()).decode('ascii')
if len(fonts) != 5 or digest(entry) != original['projects/paperwork/bundle/assets/' + entry.name]:
    raise ValueError('Review new Paperwork inputs before adapting')

code = entry.read_text()
# PDF.js can issue its own worker or XHR request. Resolve its known font
# assets before the transport choice, preserving the original fallback.
for before, after in [
    ('useSystemFonts:!1,stopAtErrors:!0,cMapUrl:', 'useWorkerFetch:!1,useSystemFonts:!1,stopAtErrors:!0,cMapUrl:'),
    ('async _fetch(e,t){let n=await He(e,', 'async _fetch(e,t){const font=paperworkFont(e);if(font)return font;let n=await He(e,'),
    ('await fetch(`./fonts/SpaceGrotesk.ttf`)', 'await paperworkResource(`./fonts/SpaceGrotesk.ttf`)'),
]:
    if code.count(before) != 1:
        raise ValueError('Review the PDF font loader')
    code = code.replace(before, after)
prefix = '''
const paperworkFonts = new Map(Object.entries(FONT_DATA).map(([key,value])=>
  [new URL(key,document.baseURI).href,value]));
function paperworkFont(path){
  const encoded=paperworkFonts.get(new URL(path,document.baseURI).href);
  if(!encoded)return null;
  return Uint8Array.from(atob(encoded),ch=>ch.charCodeAt(0));
}
async function paperworkResource(path){
  const bytes=paperworkFont(path);
  if(!bytes)return fetch(path);
  return new Response(bytes,{headers:{"Content-Type":"font/ttf"}});
}
'''.replace('FONT_DATA', json.dumps(fonts, separators=(',', ':')))
entry.write_text(prefix + adapt(code))
(project / 'changed.sha256').write_text(f'{digest(entry)}  bundle/assets/{entry.name}\n')
subprocess.run(['node',here/'rebuild.mjs','paperwork',project,out,here/'legacy',here.parents[1]/'spin-draw'],check=True)
