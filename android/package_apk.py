from pathlib import Path as P
from zipfile import ZipFile, ZIP_DEFLATED, ZIP_STORED
import hashlib,json,sys
out=P("release")
assert (out/"final13.ok").read_text("ascii")==hashlib.sha256((out/"source.json").read_bytes()).hexdigest()
checks=json.loads((out/'source.json').read_text('utf8'))
with ZipFile(out/'resources.apk','r')as resources,ZipFile(out/'raw.apk','w')as z:
 for r in resources.infolist():z.writestr(r,resources.read(r))
 z.write(out/'dex/classes.dex','classes.dex',compress_type=ZIP_DEFLATED)
 for p in sorted((out/'assets').rglob('*')):
  if p.is_file():
   if p.suffix=='.gz':
    if p.parent!=out/'assets/data' or p.stem not in checks:continue
    assert checks[p.stem]==hashlib.sha256(p.read_bytes()).hexdigest()
   elif p.name not in ('atlas.css','atlas.js','fflate.js','lamejs.js','lame-source.zip','index.html') and not (p.parent==out/'assets/font' and p.suffix=='.woff2' and p.stem in map(str,range(11))):continue
   z.write(p,str(p.relative_to(out)).replace('\\','/'),compress_type=ZIP_STORED if p.suffix in ('.gz','.woff2')else ZIP_DEFLATED)
print('Android archive', (out/'raw.apk').stat().st_size)

with ZipFile(out/'raw.apk')as z:
 assert {s.split('/')[-1][:-3]for s in z.namelist()if s.startswith('assets/data/')}==checks.keys()
