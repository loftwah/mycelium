"""Restore Paperwork's original launcher without navigating the PDF frame."""
import base64
import hashlib
import subprocess
from pathlib import Path


def restore_launcher(root, original):
    here = Path(__file__).resolve().parent
    index = root / 'index.html'
    launcher = root / 'brand/launcher.js'
    logo = here / 'maestro-ink.svg'

    def check(file, expected):
        if hashlib.sha256(file.read_bytes()).hexdigest() != expected:
            raise ValueError('Review the Paperwork launcher input ' + file.name)

    for file in (index, launcher):
        check(file, original['projects/paperwork/bundle/' + file.relative_to(root).as_posix()])

    # Public app-composer-paperwork 804cbede68ce9a21d41fff03abe3184ecb5ddd8c.
    # Keep the MIT notice beside the patch. No network is needed at build time.
    subprocess.run(['patch', '-p1', '-i', str(here / 'launcher.patch')],
                   cwd=launcher.parent, check=True)
    check(launcher, '5b435ef1e3986406082229f245e70c3bd7046c468d8441e373125738bd44b182')
    check(logo, 'f01ae15db472c781dea2b61341455a025e774105f64b911eb24a5ff17fc05354')
    code = launcher.read_text()
    icon = 'data:image/svg+xml;base64,' + base64.b64encode(logo.read_bytes()).decode()
    code = code.replace('new URL("maestro-ink.svg", assetBase).href', '"' + icon + '"')
    # Rows move between the filtered list and detached groups. Set the link
    # attributes when binding the row, including those initially out of view.
    code = code.replace('function bindRow(entry) {', '''
    function external(link) {
        if (!link || link.protocol !== "https:") return;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
    }
    function bindRow(entry) {
        external(entry.querySelector("a"));
''').replace('dialog.append(footer);', '''
    dialog.append(footer);
    for (const link of dialog.querySelectorAll("a[href]")) external(link);
''')
    launcher.write_text(code)
    html = index.read_text()
    css = '<link rel="stylesheet" href="./brand/launcher.css" />'
    if html.count(css) != 1 or 'src="./brand/launcher.js"' in html:
        raise ValueError('Review the Paperwork launcher script')
    html = html.replace(css, css + '\n    <script src="./brand/launcher.js" defer></script>')
    index.write_text(html.replace('Find an app or task<input', 'Open a site in a new tab<input'))
    return [launcher, index]
