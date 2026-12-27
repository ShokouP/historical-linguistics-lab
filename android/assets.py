from pathlib import Path as P
import hashlib,json,re,gzip,base64,subprocess as sp,os
from integrate13 import skin13,script13
from voicebank import install
if not __debug__:raise RuntimeError('Run Python without -O')
p=P(os.environ.get('ATLAS_INPUT','../dist/atlas.html'))
out=P('release/assets');out.mkdir(exist_ok=True,parents=True)
def write(k,v):
 f=out/k;f.parent.mkdir(exist_ok=True,parents=True)
 if type(v)==str:v=v.encode('utf8')
 if f.exists() and f.read_bytes()==v:return
 f.write_bytes(v)
def load(p):return P(p).read_text('utf-8-sig')
def patch_str(s,a,b,count=None):
 assert a in s,a[:75];return s.replace(a,b,-1 if count is None else count)
def section(s,a,b,content):
 i=s.index(a);j=s.index(b,i+len(a));return s[:i]+content+'\n'+s[j:]
# Consume large data elements as bytes to keep the packaging step memory bounded.
blob=p.read_bytes()
first=blob.index(b'<script type="application/octet-stream"')
last=blob.rindex(b'<script>')
source=(blob[:first]+blob[last:]).decode('utf-8-sig')
count,fflate,js=re.findall('<script>(.*?)</script>',source,re.S)
css,fonts=re.findall('<style>(.*?)</style>',source,re.S)
cnt=json.loads(count.removeprefix('const COUNT=').strip(';'))
assert cnt['forms']==278330 and cnt['old']==7662 and cnt.get('pair')
chunks=re.finditer(rb'id="data-([0-9a-z_]+)">([A-Za-z0-9+=/]+)</script>',blob)
checks={}
for match in chunks:
 k=match[1].decode('ascii');data=base64.b64decode(match[2],validate=True)
 assert k not in checks
 if not re.fullmatch(r'[vz][0-9]{3}|pbvoice',k):write('data/'+k+'.gz',data)
 checks[k]=hashlib.sha256(data).hexdigest()
assert {'old','late','histidx','guide','midperiod','humidx','gloss','research','trans','creditsrec'}<=checks.keys()
assert {'pboc','indic','pbvoice'} <= checks.keys()
assert len(checks)==195
if cnt.get('pair'):
 assert not any(re.fullmatch('z[0-9]{3}',k) or k.startswith('moe') for k in checks)
 assert json.loads(gzip.decompress((out/'data/histidx.gz').read_bytes()))['count']==14594
del blob,chunks
checks=install(out,checks)

P('release/source.json').write_text(json.dumps(checks,indent=2),'utf8')
for j,t in enumerate(re.findall(r'url\(data:font/woff2;base64,([A-Za-z0-9+=/]+)\)',fonts)):
 write('font/'+str(j)+'.woff2',base64.b64decode(t,validate=True));fonts=fonts.replace('url(data:font/woff2;base64,'+t+')','url("font/'+str(j)+'.woff2")')
assert j==10
newcss=fonts+'\n'+css+'\n'+load('phone.css')
newcss=newcss.replace('overflow:clip','overflow:hidden;overflow:clip')
P('release/base13.css').write_text(newcss,'utf8')
write('atlas.css',skin13(newcss))
write('fflate.js',fflate)
top=source[:source.index('<style>')]
body=source[source.index('</head>'):source.index('<style>',source.index('</head>'))]
top=re.sub('(<meta http-equiv="Content-Security-Policy" content=")[^"]+(">)',r"""\1default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; connect-src 'self'; form-action 'none'; base-uri 'none'; object-src 'none'; frame-src 'none'\2""",top)
body=body.replace('汉藏语言对照大全　·　1.2.0　/　SkTTS v0.7','汉藏语言对照大全　·　安卓离线版 1.2.0 · SkTTS v0.7')
body=body.replace('正在打开本地索引…','正在打开本地词表…')
mark=load('icons/mark.svg').strip()
logo=body.index('<svg ',body.index('<button id="home"'))
body=body[:logo]+mark+body[body.index('</svg>',logo)+6:]
assert body.count(mark)==1

html=top+'<link rel="stylesheet" href="atlas.css">\n'+body+'''
<div id="atlasProgress" role="status" hidden><i class="spin"></i><span id="atlasProgressMsg"></span></div>
<script src="fflate.js"></script><script src="atlas.js"></script>
</body></html>
'''
assert 'unsafe-inline' not in html.partition('script-src')[2].split(';')[0]
html=html.replace('汉字、词义、拼音、拟音、原文','查字、词义、拟音或原文')
html=html.replace('离 线 点 读 版','公 开 点 读 版' if cnt.get('pair') else '离 线 点 读 版')
html=html.replace('1.2.0','1.3.0').replace('SkTTS v0.7','SkTTS 1.0 Beta')
assert '1.2.0'not in html and 'v0.7'not in html
mp3code=P('vendor/lamejs.js').read_bytes()
mp3src=P('vendor/lame-source.zip').read_bytes()
write('lamejs.js',mp3code)
write('lame-source.zip',mp3src)
assert html.count('<script src="fflate.js"></script>')==1
html=html.replace('<script src="fflate.js"></script>', '<script src="fflate.js"></script><script src="lamejs.js"></script>')
write('index.html',html)
js=section(js,'async function unzip(k)','function load(k)','')
js=section(js,'function saveFile(data','function safeCsv(r)','')
js=section(js,'async function exportNow()','function* mapped(','')
js=section(js,'async function copyText(s)','function pscore(','')
js=patch_str(js,"case 'importfav':$('favFile').click();break;","case 'importfav':readMobileFavorites();break;")
js=section(js," if(el.id==='favFile'","window.addEventListener('popstate'",'});')
js=js.replace('本文件供个人离线研习','本应用供个人离线研习').replace('当前浏览器，移动或重命名文件后可能无法读取。请及时导出备份。','本机应用内。清除数据或卸载前请导出备份。可导入网页版的收藏 JSON。')
js=js.replace('本机浏览器，可另存 JSON 备份。','本机应用内，卸载前请导出 JSON 备份。').replace('按 / 或 Ctrl+K 返回搜索框，按 Esc 关闭详情。','按手机返回键可关闭详情或回到上一次查询。导出与备份时，可在系统文件选择器里指定保存位置。')
js=js.replace("离线可用　·　按 / 聚焦搜索","离线可用").replace("'+(yes?'已收藏':'收藏检索')","'+(yes?'已收藏':'收藏检索')")
js=js.replace('收藏保存在当前浏览器，建议导出备份。','收藏保存在本机应用内。卸载前请导出备份。').replace('浏览器禁止保存','当前无法保存')
js=js.replace('本文件用浏览器内置','本应用优先用系统网页组件内置')
js=js.replace("let top='<div class=\"ref\"><div class=\"noproof\">", """let top='<div class="ref"><div class="line" style="margin-bottom:12px"><b>汉藏语言对照大全</b>'+tag('安卓离线版 1.2.0 · SkTTS v0.7')+'</div><div class="noproof">""")
js=js.replace('按 / 聚焦搜索','轻触搜索框开始')
# Ranges avoid requiring a current Unicode property table on older Android System WebView versions.
han=r'\u3400-\u4DBF\u4E00-\u9FFF\u{20000}-\u{2EE5F}\u{30000}-\u{3347F}'
js=js.replace(r'[\p{Unified_Ideograph}',r'['+han)
js=js.replace(r'\p{Unified_Ideograph}','['+han+']')
js=js.replace(r'\p{M}',r'[\u0300-\u036f]')
# Gzip resources never traverse the network. Native export uses an acknowledged, bounded stream.
js=patch_str(js,"busy.innerHTML=html;busy.setAttribute","busy.innerHTML=html;makeFilters();busy.setAttribute")
js=patch_str(js,"ev.preventDefault();clearTimeout(delay);search()","ev.preventDefault();clearTimeout(delay);search();$('q').blur()")
P("release/base13.js").write_text(js,"utf8")
P("release/count13.js").write_text(count,"utf8")
js=script13(js)
entry=count+'\n'+load('bridge.js')+'\n'+load('filter.js')+'\n'+js
P('release/input.js').write_text(entry,'utf8')
sp.run([os.environ.get('ESBUILD','esbuild.exe' if os.name=='nt' else 'esbuild'),'release/input.js','--target=chrome58','--charset=utf8','--legal-comments=inline','--outfile=release/assets/atlas.js'],check=True)
sp.run(['node.exe' if os.name=='nt' else 'node','--check','release/assets/atlas.js'],check=True)
print('Assets:',len(checks),'data,',j+1,'fonts',sum(f.stat().st_size for f in out.rglob('*')if f.is_file()),flush=True)

P("release/final13.ok").write_text(hashlib.sha256(P("release/source.json").read_bytes()).hexdigest(),"ascii")
