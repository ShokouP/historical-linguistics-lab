"""Check the published, stand-alone edition without external services or packages."""
import argparse,base64,gzip,hashlib,json,re,zipfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def unpack(raw):
    return json.loads(gzip.decompress(raw))
def audio(data):
    return base64.b64decode(data,validate=True)
def verify(path,apk):
    html=path.read_bytes()
    blobs={}
    for x in re.finditer(rb'id="data-([a-z0-9_]+)">([A-Za-z0-9+/=]+)</script>',html):
        key=x[1].decode()
        assert key not in blobs
        blobs[key]=audio(x[2])
    assert len(blobs)==195
    assert not any(re.fullmatch(r'z\d{3}|moe(_\d+)?',k) for k in blobs)
    assert b"connect-src 'none'" in html
    common=json.loads(re.search(rb'const COUNT=([^;]+);',html)[1])
    assert (common['old'],common['pair'],common['forms'])==(7662,7522,278330)
    assert not any(common[k] for k in ['roots','moe','bs'])
    def load(k):return unpack(blobs[k])
    for p in (ROOT/'web/data').glob('*.gz'):assert blobs[p.stem]==p.read_bytes()
    pb=load('pboc')
    assert pb['version']=='26.11.21' and len(pb['rows'])==11353
    assert len({r[0] for r in pb['rows']})==10045 and common['pboc']==11353
    assert [r[1] for r in pb['rows'] if r[0]=='行']==['gˤaŋ','gˤaŋh','gˤraŋ','gˤraŋh']
    assert load('indic')==json.loads((ROOT/'research/han/indic-review.json').read_text('utf-8-sig'))
    old=load('old')
    assert not old['auth'] and all(not any(r[j]for j in (1,2,4,5,6,8,9,10,11,12))for r in old['a'])
    assert sum(len(r[3])+len(r[7]) for r in old['a'])==20114
    mid=load('mid')['g']
    late=load('late')['rows'];e=load('midperiod')['rows']
    assert len(e)==len(mid)==42568 and len(late)==48445
    assert all(r[0]==-1 for r in late[:5877])
    for i,g in enumerate(mid):
        assert [i,g[7],g[4],g[5]]==late[i+5877][:4]
        assert len(e[i])==7 and all(e[i])
    assert sum('學' in r[1] for r in late[:5877])==2
    assert len(load('trans')['rows'])==271
    assert len(load('eras')['periods'])==8
    pairs=load('gloss')['rows']
    research=load('research')
    g=research['glosses']
    assert len(pairs)==521 and len(g['rows'])==232
    for i,l,r in g['rows']:
        assert [mid[l][7],mid[r][7]]==[pairs[i][3],pairs[i][5]]
    assert sum(mid[l][4][-2]==mid[r][4][-2]for _,l,r in g['rows'])==173
    assert (g['stress']['size'],g['stress']['same'])==(226,173)
    assert [(a['j'],a['end'],a['cuts']['agree'],a['cuts']['single'])for a in research['markers']]==[(3,'ʔ',817,840),(3,'s',415,420),(3,'h',460,474)]
    assert [i+2 for i,r in enumerate(load('buddhist')) if '貳' in r[6]]==[375]
    human=json.loads((ROOT/'recordings/human.json').read_bytes())
    assert len(human['m'])==1694 and len(human['other'])==79
    assert len(load('creditsrec')['other'])==79 and load('humidx')['other']==human['other']
    dic=load('dic')['rows']
    assert set(human['other'])<={r[0]+'|'+r[1]for r in dic}
    for i,(_,digest) in enumerate(human['items']):
        if i%32==0:batch=load(f'h{i//32:03}')
        assert hashlib.sha256(audio(batch[i%32])).hexdigest()==digest
    hist=load('histidx')
    entries=hist['entries']
    assert hist['run']=='OC26D' and hist['model']=='SkTTS v0.7'
    assert len(hist['modes'])==14594 and set(hist['modes'])==set('DAR')
    forms=hist['pboc']
    assert len(forms)==101 and set(forms.values())==set(range(101))
    hits=[r for r in pb['rows'] if r[1] in forms]
    assert len(hits)==376 and len({r[0] for r in hits})==374
    clips=load('pbvoice')
    assert len(clips)==101
    for s in clips:
        b=audio(s)
        assert len(b)>1800 and b[0]==255 and b[1]&224==224
    assert len(entries)==35789 and hist['open']==hist['count']==14594
    assert set(k.split(':')[0] for k in entries)==set('3 7 m0 m1 m2 m3 m4 m5 n0 n1 n2'.split())
    assert {r[0] for r in entries.values()}==set(range(hist['count']))
    assert all(str(j)+':'+s in entries for r in old['a']for j in (3,7)for s in r[j])
    n=0
    for i in range((hist['count']+hist['batch']-1)//hist['batch']):
        chunk=load(f'v{i:03}')
        for v in chunk:
            raw=audio(v)
            assert len(raw)>500 and raw[0]==255 and raw[1]&224==224
            n+=1
    assert n==hist['count']
    assert set(load('guide'))=={'old','mid','late','case'}
    for k in load('guide'):
        data=audio(load('intro_'+k)[0])
        assert data.startswith(b'ID3') and len(data)>40000
    assert not any(k in html for k in (b'api.minimax',b'/t2a_v2',b'Authorization: Bearer',b'sk-api-',b'HZVoice.render',b'speechSynthesis'))
    print(f'OK | {len(blobs)} blocks | 14594 rebuilt sounds + 101 PBOC slots | 1773 real recordings | 4 narrated lessons')
    if apk:
        with zipfile.ZipFile(apk)as z:
            assert z.testzip() is None
            assert len(z.namelist())==len(set(z.namelist()))
            assert not any(x.endswith(('.p12','.jks','.pem','.dpapi','.key','.so')) for x in z.namelist())
            assert {f'assets/data/{k}.gz'for k in blobs}=={x for x in z.namelist()if x.startswith('assets/data/')}
            for k,data in blobs.items():assert z.read('assets/data/'+k+'.gz')==data
            for k in [b'api.minimax',b'sk-api-',b't2a_v2',b'HZVoice.render',b'android/speech/tts']:
                assert k not in z.read('assets/atlas.js')+z.read('classes.dex')
            assert 'android.permission.INTERNET'.encode('utf-16le')not in z.read('AndroidManifest.xml')
        print('APK content OK | SHA256',hashlib.sha256(apk.read_bytes()).hexdigest())
if __name__=='__main__':
    if not __debug__:raise SystemExit('Do not disable assertions')
    p=argparse.ArgumentParser()
    p.add_argument('--html',type=Path,default=ROOT/'dist/atlas.html')
    p.add_argument('--apk',type=Path)
    a=p.parse_args()
    verify(a.html,a.apk)
