"""Compare rendered output from the same fictional four-page workflow and engine."""
import hashlib
import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory

from pypdf import PdfReader


def pages(pdf):
    if len(PdfReader(pdf).pages) != 4:
        raise ValueError('Expected the four-page interactive fixture')
    with TemporaryDirectory() as tmp:
        rendered = Path(tmp, 'page')
        subprocess.run(['pdftoppm', '-png', '-scale-to', '1600', pdf, rendered], check=True)
        return [hashlib.sha256(rendered.with_name(f'page-{n}.png').read_bytes()).hexdigest()
                for n in range(1, 5)]


if __name__ == '__main__':
    original, candidate = map(Path, sys.argv[1:])
    if original.samefile(candidate):
        raise ValueError('Supply separate original and candidate downloads')
    before, after = pages(original), pages(candidate)
    changed = [i for i in range(1, 5) if before[i - 1] != after[i - 1]]
    print(json.dumps(dict(original=before, candidate=after, differentPages=changed), indent=2))
    if changed:
        sys.exit('Inspect the pages that differ')
