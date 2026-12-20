"""Verify the 409 immutable source rows, editorial overlay and location report."""
import argparse, csv, re, sys
from collections import Counter
from pathlib import Path
import json,gzip
HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[1]
def protect(v):
    s=str(v)
    return "'"+s if re.match(r'^\s*[=+\-@\t\r]',s)else s

def verify(target=None,xml=None):
    b=json.loads(gzip.decompress((ROOT/'web/data/buddhist.gz').read_bytes()))
    notes=json.loads((HERE/'indic-review.json').read_bytes())
    loc=json.loads((HERE/'loci.json').read_bytes())
    assert len(b)==len(notes['loci'])==409 and notes['loci']==loc['rows']
    assert len(loc['sha'])==27 and len({r[6]for r in b})==384
    assert all(len(row)==17 for row in b)
    assert Counter(t[0]for t in loc['rows'])==dict(line=166,column=161,near=7,elsewhere=8,absent=43,unparsed=12,complex=9,blank=3)
    m=notes['rows']
    assert Counter(t['level']for t in m.values())=={'校订':20,'定位':26,'对照':21,'待考':56}
    assert {int(i)for i,t in m.items() if '1'in t['changes']}=={5,17,21,30,32,34,40,62,64,70,72,137,158,159,171,186,273,279,283,290,302,309,313,323,345,347,362,363,396}
    assert sum(len(t.get('checks',[])) for t in m.values())==46
    assert {int(i)for i,t in m.items() if '2'in t['changes']}=={3,58,93,118,149,150,153,180,255,262,288,290,357,359,360}
    assert {int(i)for i,t in m.items() if '3'in t['changes']}=={109,123,153,174,300,357,358,359,360}
    assert all(re.fullmatch(r'https://[^\\\s]+',u)for n,u in notes['refs'].values())
    checked={}
    if xml:
        sys.path.insert(0,str(HERE))
        import locate
        for n,x in locate.FILES.items():
            _,(lines,digest)=locate.read_file((n,x),xml)
            checked[x]=dict(lines)
            assert digest==loc['sha'][x]
    fresh=[]
    for i,r in enumerate(b,2):
        t=m.get(str(i))
        q=r[:]
        if t:
            assert [r[0],r[1],r[6]]==t['key'] and all(j in notes['refs']for j in t['refs'])
            assert bool(set(t['changes'])&{'2','3'})==(t['level']=='校订')
            for ref in t.get('checks',[]):
                vol,at=ref.split('.')
                assert any(notes['refs'][slug][1].endswith('/'+vol+'_p'+at)for slug in t['refs'])
                if xml:
                    group=checked[vol]
                    labels=list(group)
                    idx=labels.index(at)
                    text=''.join(group[k] for k in labels[idx:idx+3])
                    assert 0<=text.find(t['variant']or r[6])<len(group[at]),(i,ref,r[6])
            for k,(a,z)in t['changes'].items():
                assert k in {'1','2','3'}and r[int(k)]==a and a!=z and z
                q[int(k)]=z
            if t['variant'] and xml:
                vol,at=t['at'].split('.')
                labels=list(checked[vol]); idx=labels.index(at)
                text=''.join(checked[vol][k] for k in labels[idx:idx+3])
                assert t['variant']in text,(i,at,t['variant'],text[:40])
        fresh.append(q)
    assert fresh[1][2]=='vijñānānantyāyatana' and b[1][2]=='vijñānāntyāyatana'
    assert fresh[1][3:5]==['viññāṇañcāyatana','viṃñanaṃcayadana']
    assert fresh[39][2:5]==['(ā)yatana','(ā)yatana','(a)yadana']
    assert fresh[357][2]=='apramāṇābha' and all(fresh[j-2][2]=='apramāṇaśubha'for j in (357,358,360))
    assert fresh[178][2]=="naivasaṃ (jñānāsaṃjñāyatanopaga)"
    assert fresh[357][3]=="appamāṇābha" and all(fresh[j-2][3]=="appamāṇasubha" for j in (357,358,360))
    assert all(t.get("aliases",{}).keys() <= {"1","2","3"} for t in m.values())
    assert all(r[4:]==v[4:]for r,v in zip(b,fresh))
    assert sum(a!=b0 for a,b0 in zip(b,fresh))==48
    for i,ref in [(34,'T101.496b13f'),(279,'T224.470a27'),(313,'T224.426a24'),(347,'T224.426c21')]:
        assert fresh[i-2][1].split(';')[0]==ref
    if target:
        how={'line':'引行命中','column':'引栏命中','near':'同栏另行','elsewhere':'同经他处','absent':'同字串未命中','blank':'缺定位','complex':'异写或括注另核','unparsed':'未作行栏匹配'}
        with target.open('w',encoding='utf-8-sig',newline='')as f:
            w=csv.writer(f)
            w.writerow(['原表行号','状态','汉译字形（底本）','校记索引','梵语显示','梵语原表','巴利语显示','巴利语原表','犍陀罗语（原表）','试拟 IPA（原表）','译经团队（底本）','文献位置（底本）','文献位置（显示）','经本对照字串','校读位置','位置比对','自动匹配参考位置','校记','依据','底本与许可'])
            for i,(r,q,l) in enumerate(zip(b,fresh,loc['rows']),2):
                t=m.get(str(i),{})
                w.writerow(map(protect,[i,t.get('level','未加校记'),r[6],t.get('label',''),q[2],r[2],q[3],r[3],r[4],r[5],r[0],r[1],q[1],t.get('variant',''),t.get('at',''),how[l[0]],(l[1]+'.'+l[3])if len(l)>1 and l[3]else'',t.get('note',''),' | '.join(notes['refs'][k][1]for k in t.get('refs',[])),f"Julien Baley · {notes['source']} · CC BY 4.0 · 原表附校记"]))
        with target.open('r',encoding='utf-8-sig',newline='')as f:
            check=list(csv.reader(f))
        assert len(check)==410 and all(len(z)==20 for z in check)
        assert check[2][4:6]==['vijñānānantyāyatana','vijñānāntyāyatana']
    print('OK | 409 rows, 123 notes, 29 location changes, 20 revised Indic entries, 15 Sanskrit, 9 Pali, 4 shared. All 409 Gāndhārī fields kept.')
if __name__=='__main__':
    if not __debug__:raise SystemExit('Assertions required')
    p=argparse.ArgumentParser()
    p.add_argument('--csv',type=Path)
    p.add_argument('--xml',type=Path)
    args=p.parse_args()
    verify(args.csv,args.xml)
