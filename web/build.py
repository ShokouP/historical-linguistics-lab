"""Build an offline single HTML reader. Python 3.10+, standard library only."""
from pathlib import Path
import base64,json,re,sys,gzip,hashlib,argparse
WEB=Path(__file__).resolve().parent
ROOT=WEB.parent
sys.path.insert(0,str(ROOT/'research'))
import check
def read(path):
    return path.read_text('utf-8-sig')
def compact(v):
    return json.dumps(v,ensure_ascii=False,separators=(',',':'))
def gz(v):
    return gzip.compress(compact(v).encode(),compresslevel=7,mtime=0)
def assets(base,rec,extra=None):
    out={}
    for p in sorted(base.glob('*.gz')):
        if p.stem in ('humidx','creditsrec','histidx','research','late','eras','trans','gloss','midperiod','guide'):continue
        if re.fullmatch('(?:[hvz][0-9]{3}|intro_[a-z]+)',p.stem):continue
        out[p.stem]=p
    out['pboc']=WEB/'data/pboc.gz'
    out['indic']=gz(json.loads(read(ROOT/'research/han/indic-review.json')))
    out['research']=gz(check.compute(base))
    for name,f in [('late','late/late'),('midperiod','late/midperiod'),('eras','data'),('trans','transcriptions'),('gloss','glosses')]:
        out[name]=gz(json.loads(read(ROOT/'periods'/(f+'.json'))))
    human=json.loads(read(rec/'human.json'))
    out['humidx']=gz({'m':human['m'],'other':human['other']})
    out['creditsrec']=gz(json.loads(read(rec/'credits.json')))
    for path in (rec,rec/'history'):
        out.update({p.stem:p for p in sorted(path.glob('*.gz')) if re.fullmatch(r'[hv][0-9]{3}|histidx|pbvoice|intro_[a-z]+',p.stem)})
    out['guide']=gz(json.loads(read(rec/'guide.json')))
    if extra:
        out.update({p.stem:p for p in sorted(extra.glob('*.gz')) if re.fullmatch(r'z[0-9]{3}|histidx',p.stem)})
    idx=json.loads(gzip.decompress(out['histidx'].read_bytes()))
    if not extra:
        assert idx['count']==idx['open'] and idx['run']=='OC26D' and len(idx['modes'])==idx['count'] and len(idx['pboc'])==101
        assert all(not k[0].isdigit() or k.startswith(('3:','7:')) for k in idx['entries'])
    assert all(n in out for n in ('mid','old','aliases','forms','cedict','v000','h000','histidx','humidx','pbvoice'))
    assert len([k for k in out if re.fullmatch('h[0-9]{3}',k)])==(len(human['items'])+31)//32
    return out
def build(output,base=None,counts=None,extra=None):
    if base is None:base=WEB/'data'
    if counts is None:counts=json.loads(read(base/'counts.json'))
    if not extra:assert counts['pair'] and counts['old']==7662 and counts['roots']==counts['bs']==counts['moe']==0
    counts=dict(counts,pboc=11353)
    files=assets(base,ROOT/'recordings',extra)
    html=read(WEB/'page.html')
    code='\n'.join(read(WEB/(part+'.js')) for part in 'base old pboc compare lesson dictionary other overview credits keys sound time evidence main'.split())
    # Carry both notices in the reader script shared by the HTML and Android builds.
    notices={name:read(ROOT/name) for name in ('LICENSE','LICENSE-MIT.txt')}
    marker='/* @project-notices */'
    assert code.count(marker)==1
    code=code.replace(marker,'const atlasLicenses='+compact(notices)+';',1)
    css='\n'.join(read(WEB/(part+'.css')) for part in 'ui polish study'.split())
    license_text=read(WEB/'vendor/pako.lic')
    replacements={'CSS':css,'FONTS':read(WEB/'fonts.css'),'COUNTS':compact(counts),'ZLIB':'/*! '+license_text+' */\n'+read(WEB/'vendor/pako.js'),'APP':code}
    for k,v in replacements.items():
        assert '</script' not in v.lower()
        assert html.count('@@'+k+'@@')==1
        html=html.replace('@@'+k+'@@',v)
    a,b=html.split('@@BLOBS@@')
    output.parent.mkdir(exist_ok=True,parents=True)
    with output.open('wb')as f:
        f.write(a.encode())
        for k,p in sorted(files.items()):
            assert re.fullmatch('[a-z0-9_]+',k)
            data=p.read_bytes()if isinstance(p,Path)else p
            assert data[:2]==b'\x1f\x8b'
            f.write(f'<script type="application/octet-stream" id="data-{k}">'.encode())
            f.write(base64.b64encode(data))
            f.write(b'</script>\n')
        f.write(b.encode())
    print(output.name,output.stat().st_size,len(files),'blocks',flush=True)
if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--output',type=Path,default=ROOT/'dist/atlas.html')
    build(p.parse_args().output)
