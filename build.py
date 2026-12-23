"""Build the small web shell and the standalone game bundle."""
import base64
import json
import shutil
from pathlib import Path

root = Path(__file__).resolve().parent
src, out = root/'src', root/'dist'
out.mkdir(exist_ok=True)
modules = """mode scene loop models route game resize ui fishing lake swans album
school hall desk giants synth gear impact arenas city rift riftui weather campus fair tour pocket station
depot counter byname medals mobile controls arrival story feature echoes cityfilm input""".split()
def encoded(name):
    return base64.b64encode((src/name).read_bytes()).decode()

fields=(src/'fields.js').read_text()
routes=json.loads(fields.split('=',1)[1])
for i,b64 in enumerate(routes):
    (out/f'route-{i}.bin').write_bytes(base64.b64decode(b64))
code='\n'.join((src/(name+'.js')).read_text() for name in modules)
three='/*'+(root/'lib/LICENSE').read_text()+'*/\n'+(root/'lib/three.min.js').read_text()
def page(offline=False):
    boot=(src/'boot.js').read_text()
    size=(src/'campus.bin.gz').stat().st_size
    mesh="Promise.resolve(Uint8Array.from(atob('"+encoded('campus.bin.gz')+"'),c=>c.charCodeAt(0)))" if offline else 'null'
    boot+=f'\nconst splashLoad=startLoading({size},{mesh});'
    plan='data:image/webp;base64,'+encoded('plan.webp') if offline else 'plan.webp'
    bundle=three+"\n;\nconst plan=new Image();plan.src='"+plan+"';\n"+(fields if offline else 'const paths=null')+';\n'+code
    if offline:
        script='<script>'+bundle+'</script>'
    else:
        (out/'game.js').write_text(bundle)
        script="""<script src="game.js?v=1.6.1" defer onerror="splashLoad.fail('游戏文件下载失败，请重新载入')"></script>"""
    html=(src/'index.html').read_text()
    return html.replace('{{LOADING}}',(src/'loading.html').read_text()).replace('{{BOOT}}',boot).replace('{{SCRIPT}}',script)

(out/'index.html').write_text(page())
for name in ('teaser.m4a','opening.m4a','promo.m4a','echoes.m4a','fresh.m4a','city.m4a','cover.jpg','plan.webp','campus.bin.gz'):
    shutil.copyfile(src/name, out/name.removesuffix('.gz'))
