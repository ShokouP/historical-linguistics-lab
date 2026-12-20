from pathlib import Path
import csv, re, json, hashlib, unicodedata
from urllib.parse import quote
from urllib.request import urlopen

base=Path(__file__).resolve().parent
raw=base/'source'
raw.mkdir(exist_ok=True)
hashes=json.loads((base/'source-hashes.json').read_text('utf-8'))
for name,digest in hashes.items():
    path=raw/name
    if path.is_file():
        content=path.read_bytes()
    else:
        ident=8046301 if name.endswith('Han.csv') else 15192241
        url=f'https://zenodo.org/api/records/{ident}/files/{quote(name)}/content'
        with urlopen(url,timeout=40) as stream:
            content=stream.read()
    if hashlib.sha256(content).hexdigest()!=digest:
        raise ValueError(f'Unexpected source file: {name}')
    if not path.is_file():
        path.write_bytes(content)

def read(p):
    with p.open(encoding='utf-8-sig',newline='') as f:
        for n,l in enumerate(csv.reader(f),1):
            yield n,[unicodedata.normalize('NFC',c.strip()) for c in l]

def output(key,datum):
    print(key, len(datum['rows']))
    (base/(key+'.json')).write_text(json.dumps(datum,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf-8')

def han_ok(l):
    if not re.fullmatch(r'[1-3]-[0-9]+[ab]?',l[0]):return False
    if not re.fullmatch(r'[\u3400-\u9fff\U00020000-\U0002a6df]+',l[1]):return False
    if re.search('[\ue000-\uf8ff\ufffd]|#NAME|#VALUE|#REF|#ERROR',''.join(l)):return False
    if not l[2] or not l[3] or not l[6] or re.search(r'[!?]',l[2]+l[3]):return False
    if l[6].lstrip(', ').startswith('='):return False
    if not re.search(r'(?:HHS|SJ|HS)\s*[0-9]+',l[5]):return False
    if not (l[5].startswith('[') and l[5].endswith(']')):return False
    m=re.fullmatch(r'(\d{1,3})\s*(?:-\s*(\d{1,3}))?\s*(B\.\s*)?C\.E\.\s*(?:,\s*ca\.?)?',l[4])
    if not m:return False
    years=[int(x)*(-1 if m[3] else 1) for x in m.group(1,2) if x]
    lo,hi={'1':(-2000,-221),'2':(-202,8),'3':(25,220)}[l[0][0]]
    if not all(lo<=y<=hi for y in years):return False
    # Keep each source's complete readings, including the part after "<".
    lead=l[3].split('<')[0].strip().rstrip(',')
    if any(not re.fullmatch(r'[\w\u0300-\u036f]+',p) for p in lead.split('-')):return False
    if len(lead.split('-'))!=len(l[1]) or '...' in l[3]:return False
    if l[0] in ('2-90','2-97'):return False  # conflicting chronology in free text
    return True

rows=[]
for i,p in enumerate(sorted(raw/name for name in hashes if name.endswith('Han.csv')),1):
    for n,l in read(p):
        if not han_ok(l):continue
        assert str(i)==l[0][0]
        l[2]=l[2].rstrip(',')
        l[6]=l[6].lstrip(', ')
        rows.append((l+[''])[:8]+[n])
assert len(set(r[0] for r in rows))==len(rows)==271
output('transcriptions',dict(
    title='Selection of Han dynasty transcriptions of foreign names and words',
    author='Axel Schuessler、Nathan Hill（2023，v1）',
    url='https://zenodo.org/records/8046301',
    license='Other (Public Domain)',
    note='1、2、3 开头的条号分别来自先汉、西汉、东汉表。原表以假设的汉代读法比较各期译名，< 后可列更早的拟式。所标年代多按接触或文献估计，可相差十余年或更多。SJ、HS、HHS 分别指《史记》《汉书》《后汉书》。仅选有估年、书中位置和完整读法的条目，保留原表拼音、释义和异说。',
    fields=['原条号','汉字','原表拼音','汉代拟音及附注','原表估年','原表出处','英文释义及注','另注','原 CSV 记录号'],
    rows=rows))

def sound(l):
    if len(l)<12 or any(l[12:]):return False
    if not re.fullmatch('[0-9]+[a-z]?',l[0]):return False
    if not re.search(r'[0-9]',l[1]) or re.search(r'[?*]',l[1]):return False
    if l[2]==l[7]:return False
    if any(not re.fullmatch(r'[\u3400-\u9fff\U00020000-\U0002fa1f]',l[j]) for j in (2,7)):return False
    for j in (4,9):
        if not re.fullmatch(r'[a-zńŋśźɑɔəɛɡɣɨʔʰḍṇṣṭẓ\u0323]+[ᴮᶜꟲ]?',l[j]):return False
        if not re.search(r'[aeiouɑɔəɛɨ]',l[j]):return False
    return True

grows=[]
for name,p in zip(['杜子春','郑兴','郑众','白虎通义','许慎（一）','许慎（二）'],sorted(raw/name for name in hashes if name.endswith('edited).csv'))):
    for n,l in read(p):
        if not sound(l):continue
        grows.append([name,l[0],l[1],l[2],l[4],l[7],l[9],n])
assert len(set((r[0],r[1]) for r in grows))==len(grows)==521

output('glosses',dict(
    title='Selection of Han dynasty paronomastic glosses',
    author='Lughaidh Flanagan、Xinyu Liu、Nathan Hill、Phoebe Kelly（2025-04-10）',
    url='https://zenodo.org/records/15192241',
    license='Other (Public Domain)',
    note='据柯蔚南（W. South Coblin）1983 年专书附录整理。保留原表次序和两列 LHan 后汉拟音，只选定位清楚、两端各有一个字和一个完整拟式的记录。字对可提示音近关系，不能据此断言同音或同源。许慎部分未收全。拟音来自许思莱 2009 年著作的整理版，符号与另行出版的后汉字表可能不同。',
    fields=['资料组','组内编号','原表定位','原表第一字','后汉拟音','原表第二字','后汉拟音','原 CSV 记录号'],
    rows=grows))
