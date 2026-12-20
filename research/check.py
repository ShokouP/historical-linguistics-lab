"""Audit final markers and phonetic glosses. No network or model weights."""
import argparse, collections, gzip, json, random, re
from pathlib import Path
BASE=Path(__file__).resolve().parent.parent
SEED=8046301
REPS=4999
TONES='平上去入'
def read(p):
    data=p.read_bytes()
    if p.suffix=='.gz':
        data=gzip.decompress(data)
    return json.loads(data)
def load_g(data):
    rows=read(data/'mid.gz')['g']
    index=collections.defaultdict(list)
    for i,r in enumerate(rows):
        if r[0]!=0:continue
        assert r[4][-1] in TONES
        if len(r[7])==1:
            index[r[7]].append(i)
    return rows, index
def endings(data,rows,index):
    o=read(data/'old.gz')
    allrows=[]
    for j in (2,3,4):
        if not o['cols'][j]:continue
        for ending,aim in (('ʔ','上'),('s','去'),('h','去')):
            if j!=3 and ending=='h':continue
            cuts=collections.Counter()
            entries=[]
            for i,r in enumerate(o['a']):
                c=r[0]
                if not any(x.endswith(ending) for x in r[j]):continue
                cuts['start']+=1
                if len(c)!=1:cuts['compound']+=1;continue
                if len(r[j])!=1:cuts['many']+=1;continue
                if any(z[0]==j for z in o['flag'].get(c,[])):cuts['note']+=1;continue
                if c not in index:cuts['missing']+=1;continue
                gs=index[c]
                s=set(rows[g][4][-1] for g in gs)
                tones=''.join(x for x in TONES if x in s)
                entries.append([i,tones,gs])
                if len(s)>1:
                    cuts['ambig']+=1
                    cuts['included']+=int(aim in s)
                else:
                    cuts['single']+=1
                    cuts[tones]+=1
                    cuts['agree']+=int(tones==aim)
                    if len(gs)==1:
                        cuts['sole']+=1
                        cuts['soleok']+=int(tones==aim)
            assert cuts['start']==sum(cuts[k] for k in ('single','ambig','compound','many','note','missing'))
            samples=' '.join(o['a'][i][0]+t for i,t,_ in entries if len(t)==1 and t!=aim)
            print(j,ending,dict(cuts),samples[:80])
            if cuts['single']:allrows.append(dict(j=j,end=ending,aim=aim,cuts=cuts,rows=entries))
    return allrows
def random_baseline(examples,tone_control=False):
    rng=random.Random(SEED)
    bins=collections.defaultdict(list)
    for group,l,r in examples:
        key=(group,l[2],r[2]) if tone_control else group
        bins[key].append((l,r))
    obs=[sum(a[k]==b[k] for _,a,b in examples) for k in range(4)]
    expectations=[0.]*4
    draws=[[] for k in range(4)]
    pairs=[list(map(list,zip(*v)))for v in bins.values()]
    for a,b in pairs:
        for k in range(4):
            counts=collections.Counter(x[k] for x in b)
            expectations[k]+=sum(counts[x[k]] for x in a)/len(a)
    for _ in range(REPS):
        v=[0]*4
        for a,b in pairs:
            rng.shuffle(b)
            for l,r in zip(a,b):
                v[0]+=l[0]==r[0]
                v[1]+=l[1]==r[1]
                v[2]+=l[2]==r[2]
                v[3]+=l[3]==r[3]
        for k in range(4):draws[k].append(v[k])
    result=[]
    for k,d in enumerate(draws):
        d.sort()
        result.append([obs[k],round(expectations[k],3),d[int(REPS*.025)],d[int(REPS*.975)],
                       1+sum(x>=obs[k] for x in d)])
    return dict(test=result,free=sum(len(a)for a,_ in pairs if len(a)>1),groups=len(pairs))
def glosses(rows,index):
    pairs=read(BASE/'periods/glosses.json')['rows']
    entries=[];eligible=[];seen=set();cuts=collections.Counter()
    def code(i):
        pos=rows[i][4]
        return pos[0],pos[-2],pos[-1],pos[-2:]
    for i,r in enumerate(pairs):
        c,d=r[3],r[5]
        key=tuple(sorted((c,d)))
        cuts['start']+=1
        if c==d:cuts['self']+=1;continue
        if key in seen:cuts['repeat']+=1;continue
        seen.add(key)
        if not(index.get(c) and index.get(d)):cuts['missing']+=1;continue
        if not len(index[c])==len(index[d])==1:cuts['many']+=1;continue
        g,h=index[c][0],index[d][0]
        cuts['eligible']+=1
        entries.append([i,g,h])
        eligible.append((r[0],code(g),code(h)))
    assert sum(cuts.values())==2*len(pairs)
    basic=random_baseline(eligible)
    control=random_baseline(eligible,True)
    groups=[]
    for name in sorted(set(x[0]for x in eligible)):
        sub=[x for x in eligible if x[0]==name]
        n=len(sub)
        same=sum(a[1]==b[1] for _,a,b in sub)
        expected=sum(a[1]==b[1] for _,a,_ in sub for _,_,b in sub)/n
        groups.append([name,n,same,round(expected,3)])
    print('glosses',dict(cuts),basic,control,groups)
    suspect=[121,124,360,377,500,512]
    sub=[e for (i,g,h),e in zip(entries,eligible) if i not in suspect]
    assert len(eligible)-len(sub)==len(suspect)
    stress=dict(exclude=suspect,size=len(sub),same=sum(a[1]==b[1] for _,a,b in sub))
    print('sensitivity only',stress)
    return dict(cuts=cuts,basic=basic,control=control,groups=groups,rows=entries,reps=REPS,seed=SEED,stress=stress)
def compute(data):
    rows,index=load_g(data)
    return dict(markers=endings(data,rows,index),glosses=glosses(rows,index))
if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--data',type=Path,default=BASE/'web/data')
    parser.add_argument('--out',type=Path,default=BASE/'dist/research.json')
    args=parser.parse_args()
    result=compute(args.data)
    args.out.parent.mkdir(parents=True,exist_ok=True)
    args.out.write_text(json.dumps(result,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf8')
