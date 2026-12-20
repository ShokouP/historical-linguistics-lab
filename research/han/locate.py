"""Recheck exact Chinese strings against a pinned CBETA transcription, never save the text in the report."""
from pathlib import Path
import csv, gzip, hashlib, io, json, re, argparse
from collections import Counter
from urllib.request import urlopen
from concurrent.futures import ThreadPoolExecutor

HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[1]
PIN="1756c865ed6e2def8f3ca9f12f5a4ed3a9c17a70"
ARCH="https://raw.githubusercontent.com/cbeta-git/xml-p5/"+PIN+"/T/"
NUMS="01n0013 01n0014 01n0031 01n0032 01n0036 01n0048 01n0057 01n0098 02n0099 02n0101 02n0109 02n0112 02n0150A 03n0184 04n0196 08n0224 10n0280 11n0313 13n0397 13n0418 14n0458 15n0603 15n0604 15n0607 15n0626 25n1508 28n1557".split()
FILES={k[3:].lstrip('0'):'T'+k for k in NUMS}
BTD="https://zenodo.org/api/records/14885154/files/chinese_transcription_of_buddhist_terms_late_han%20+%20gandhari%20IPA%20+%20OC.csv/content"
TSV_SHA="e015fcd2750d65590ad5bca65d0d7e2d9bef531e716aa4c07318c2c474d69d8b"
SCOPE=re.compile(r'T(\d+[Aa]?)\.([0-9]{1,4})(?:\.?([abc])(\d{1,2})|\.([123]))')
def data():
    return json.loads(gzip.decompress((ROOT/'web/data/buddhist.gz').read_bytes()))
def source(rows,local):
    blob=(local/'buddhist.csv').read_bytes() if local else urlopen(BTD,timeout=65).read()
    assert hashlib.sha256(blob).hexdigest()==TSV_SHA
    b=list(csv.reader(io.StringIO(blob.decode('utf-8-sig')),delimiter='\t'))[1:]
    assert len(b)==len(rows)==409 and all(len(r)==17 for r in rows)
    changes=[(i,j)for i,(s,t) in enumerate(zip(b,rows),2) for j,v in enumerate(t)if v!=s[j]]
    assert changes==[(199,4)]
    assert b[197][4].count('\ufffd')==3 and rows[197][4].startswith('koḍ²i')
    return changes
def compact(x):
    return ''.join(c for c in x if 0x3400<=ord(c)<=0x9fff or 0xf900<=ord(c)<=0xfaff or 0x20000<=ord(c)<=0x323af)
def read_file(pair,local):
    key,name=pair
    raw=(local/(name+'.xml')).read_bytes() if local else urlopen(ARCH+name[:3]+'/'+name+'.xml',timeout=80).read()
    text=raw.decode('utf-8-sig').split('<body>')[-1].split('</body>')[0]
    parts=re.split(r'<lb\b(?=[^>]*\bed="T")(?=[^>]*\bn="(\d{4}[abc]\d\d)")[^>]*/>', text)
    lines=[]
    for label,chunk in zip(parts[1::2],parts[2::2]):
        chunk=re.sub(r'<note\b[^>]*>.*?</note>','',chunk,flags=re.S)
        chunk=re.sub(r'<!--.*?-->|<[^>]+>','',chunk,flags=re.S)
        lines.append((label,compact(chunk)))
    assert lines, name
    return key, (lines,hashlib.sha256(raw).hexdigest())
def inspect(row, corpus):
    loc=row[1]
    label=row[6]
    if any(c in label for c in '[]()⿰/'):return ['complex']
    if not loc:return ['blank']
    if not compact(label)or compact(label)!=label:return ['complex']
    # The purpose here is retrieval, not a decision about attribution or variants.
    # Do not silently repair missing separators or volume labels.
    candidates=[]
    for n,page,c,line,v in SCOPE.findall(loc):
        if n not in corpus: continue
        pre=page.zfill(4)+(c or 'abc'[int(v)-1])
        target=pre+(line.zfill(2) if line else '')
        lines=corpus[n][0]
        found=[]
        for j,(pos,t) in enumerate(lines):
            more=t+''.join(item[1] for item in lines[j+1:j+3])
            index=more.find(label)
            if 0<=index<len(t):
                found.append(pos)
        hit=next((z for z in found if z.startswith(target)),None)
        near=next((z for z in found if z.startswith(pre)),None)
        best=hit or near or (found[0]if found else '')
        ranks=0 if hit and line else 1 if hit else 2 if near else 3 if best else 4
        candidates.append((ranks,n,target,best))
    if not candidates:return ['unparsed']
    rank,n,target,hit=min(candidates,key=lambda p:p[0])
    return [['line','column','near','elsewhere','absent'][rank],FILES[n],target,hit]
def reproduce(local=None,src=None):
    rows=data()
    source(rows,src)
    with ThreadPoolExecutor(3)as pool:
        corpus=dict(pool.map(lambda pair:read_file(pair,local),FILES.items()))
    checked=[inspect(row,corpus)for row in rows]
    return {'commit':PIN,'sha':{FILES[k]:v[1]for k,v in corpus.items()},'rows':checked}
if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--xml',type=Path)
    p.add_argument('--tsv-dir',type=Path)
    p.add_argument('--write',action='store_true')
    p.add_argument('--show',action='store_true')
    args=p.parse_args()
    results=reproduce(args.xml,args.tsv_dir)
    out=HERE/'loci.json'
    if args.write:
        out.write_text(json.dumps(results,ensure_ascii=False,indent=1)+'\n',encoding='utf8')
    assert results==json.loads(out.read_bytes())
    print(Counter(r[0]for r in results['rows']))
    if args.show:
        for i,(a,r)in enumerate(zip(data(),results['rows']),2):
            if r[0] in ('absent','near','elsewhere','unparsed'):print(i,a[6],a[1][:22],*r)
