"""Build the Cloudflare static assets using the Python standard library."""
import base64
import shutil
from pathlib import Path

root = Path(__file__).resolve().parent
src, out = root/'src', root/'dist'
out.mkdir(exist_ok=True)
modules = """mode scene fields loop models route game resize ui fishing lake swans album
school hall desk giants synth gear impact arenas city rift riftui weather campus fair tour pocket station
depot counter byname medals mobile controls arrival story feature echoes cityfilm input""".split()
values = {
    'THREE': '/*'+(root/'lib/LICENSE').read_text()+'*/\n'+(root/'lib/three.min.js').read_text(),
    'PLAN': base64.b64encode((src/'plan.webp').read_bytes()).decode(),
    'CODE': '\n'.join((src/(name+'.js')).read_text() for name in modules),
}
html = (src/'index.html').read_text()
for key, value in values.items():
    html = html.replace('{{'+key+'}}', value)
(out/'index.html').write_text(html)
for name in ('teaser.m4a','opening.m4a','promo.m4a','echoes.m4a','fresh.m4a','city.m4a','cover.jpg','campus.bin.gz'):
    shutil.copyfile(src/name, out/name.removesuffix('.gz'))
