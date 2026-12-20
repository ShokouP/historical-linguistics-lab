"""Group selected, unchanged recordings into small, addressable local assets."""
from pathlib import Path
import base64,hashlib,gzip,json,sys
ROOT=Path(__file__).resolve().parents[1]/'recordings'
def write(path,obj):
    raw=json.dumps(obj,ensure_ascii=False,separators=(',',':')).encode()
    path.write_bytes(gzip.compress(raw,compresslevel=6,mtime=0) if path.suffix=='.gz' else raw+b'\n')
def read(path):
    return json.loads(path.read_text('utf-8-sig'))
def pack(modern,other):
    ROOT.mkdir(parents=True,exist_ok=True)
    cmn,offsets,creds=[read(modern/x) for x in ('manifest.json','trim.json','credits.json')]
    more=read(other/'manifest.json')
    catalog={'m':{},'other':{},'items':[]}
    ix=0
    block=[]
    def add(path):
        nonlocal ix,block
        if len(block)==32:
            write(ROOT/f'h{ix:03}.gz',block)
            ix+=1;block=[]
        raw=path.read_bytes()
        assert len(raw)>512 and raw[:4] in (b'RIFF',b'OggS',b'fLaC') or path.suffix=='.mp3' and len(raw)>512
        block.append(base64.b64encode(raw).decode())
        catalog['items'].append([path.name,hashlib.sha256(raw).hexdigest()])
        return ix*32+len(block)-1
    for k,v in sorted(cmn.items()):
        path=modern/v
        assert modern.resolve() in path.resolve().parents
        which=next(i for i,r in enumerate(creds['sources']) if v.startswith(r['path']))
        catalog['m'][k]=[add(path),offsets.get(k,0),which]
    for row in more:
        path=other/row['path']
        assert other.resolve() in path.resolve().parents
        key=row['lang']+'|'+row['word']
        assert key not in catalog['other']
        catalog['other'][key]=add(path)
    if block:write(ROOT/f'h{ix:03}.gz',block)
    write(ROOT/'human.json',catalog)
    write(ROOT/'credits.json',{'cmn':creds,'other':more})
    print(len(cmn),len(more),ix+1)
if __name__=='__main__':
    if len(sys.argv)!=3:raise SystemExit('pass the curated Mandarin and other recording directories')
    pack(*map(Path,sys.argv[1:]))
