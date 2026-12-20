"""Prepare Pages Advanced Mode with the same D1 binding as the Worker."""
import json
import shutil
from pathlib import Path
from build import root, out

config = json.loads((root / 'wrangler.jsonc').read_text())
pages = root / 'pages'
pages.mkdir(exist_ok=True)
base = {k: config[k] for k in ('name','compatibility_date','d1_databases')}
base['pages_build_output_dir']='assets'
(pages/'wrangler.jsonc').write_text(json.dumps(base,indent=2)+'\n')
assets=pages/'assets'
assets.mkdir(exist_ok=True)
for f in ['index.html','game.js','plan.webp',*[f'route-{i}.bin' for i in range(12)],'cover.jpg','campus.bin','teaser.m4a','opening.m4a','promo.m4a','echoes.m4a','fresh.m4a','city.m4a']:
    shutil.copyfile(out/f,assets/f)
shutil.copyfile(root/'worker.js',assets/'_worker.js')
(assets/'_routes.json').write_text(json.dumps({'version':1,'include':['/api/*'],'exclude':[]}))
