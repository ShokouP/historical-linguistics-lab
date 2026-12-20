function dIndex(){
 if(index.d)return;index.d=D.rows.map(r=>[low(r[1]),low(r[2]),fold(r[3]),low(r[4])]);
 index.dlangs={};D.rows.forEach(r=>index.dlangs[r[0]]=(index.dlangs[r[0]]||0)+1);
}
function exactPart(t,a){
 if(!t||!a)return 99;if(t===a)return 0;
 let i=t.indexOf(a);if(i<0)return 99;
 const sep=/[\s,;，；。·•、\/:：()（）\[\]“”‘’.?!！？」｜|]/u;
 let first=i;for(;i>=0;i=t.indexOf(a,i+1)){
  if((!i||sep.test(t[i-1]))&&(i+a.length===t.length||sep.test(t[i+a.length])))return 1;
 }
 return first===0?2:4;
}
const scoreText=(z,q)=>z===q?0:z.startsWith(q)?2:z.includes(q)?4:99;
function dMatches(Q,s={}){
 dIndex();let col=s.where||'',q=Q.a;
 return scan(D.rows.length,i=>{
  let r=D.rows[i];if(s.heard&&!Object.hasOwn(voices.other,r[0]+'|'+r[1]))return 99;if(s.dlang&&r[0]!==s.dlang||s.db&&r[5]!==s.db||s.zh&&!r[3])return 99;if(!Q.q)return 0;
  let z=index.d[i],score=99;
  if(!col||col==='orig')score=Math.min(score,s.whole?(z[0]===q?0:99):scoreText(z[0],q));
  if(!col||col==='roman')score=Math.min(score,s.whole?(z[1].split(' / ').includes(q)?0:99):scoreText(z[1],q));
  if(!col||col==='cn')score=Math.min(score,exactPart(z[2],q));
  if(!col||col==='en')score=Math.min(score,exactPart(z[3],q));
  if(col==='pron')score=exactPart(fold(r[6]),q);
  if(s.whole&&score>1)return 99;
  if(Q.h&&score<=1&&r[0]==='bo')return 0;
  return score
 });
}
const dName=k=>D.meta.languages[k]||k;
function entryLink(r){
 let s=D.meta.sources[r[5]];return s?.entry_prefix?url(s.entry_prefix+encodeURIComponent(r[s.entry_field||1].replaceAll(' ','_'))+(s.entry_suffix||''),'原词历史与署名'):'';
}
function dTable(ids,short=false){
 return table(short?['语言','词形','释义']:['语言','词形与转写','中文 / 英文义','来源'],ids.map(i=>{
  let r=D.rows[i],s=D.meta.sources[r[5]];
  let a=[btn('ddetail',e(dName(r[0])),'plain',i),btn('ddetail',nat(r[1]),'titlebtn',i)+fieldSound(r[0],r[1])+(r[2]?hint(raw(r[2])):''),e(clip(r[3],short?38:155))+(r[4]?'<div class="'+(r[3]?'hint':'')+'">'+e(clip(r[4],short?60:190))+'</div>':'')+(!short&&r[6]?minor(nat(clip(r[6],90))):'')];
  if(!short)a.push(btn('ddetail','查看词条','plain',i)+minor(e(s.name)));return a
 }),'stacky tblword');
}
function dView(Q){
 let ids=dMatches(Q,state),p=page(ids);
 let control=sel('dlang','语言',[['','全部 '+N(C.dlangs)+' 个标签'],...Object.keys(index.dlangs).sort((a,b)=>index.dlangs[b]-index.dlangs[a]).map(k=>[k,dName(k)+' · '+N(index.dlangs[k])])],state.dlang)+sel('db','来源',[['','全部 '+N(C.dsrc)+' 组'],...Object.entries(D.meta.sources).map(([k,s])=>[k,s.name])],state.db)+sel('where','字段',[['','词形与释义'],['orig','原词形'],['roman','拉丁转写'],['cn','中文义'],['en','英文义'],['pron','词性与附注']],state.where)+check('zh','有中文义',state.zh)+check('whole','只看整词',state.whole)+check('heard','有真人录音',state.heard);
 fileOut('双语词典',['语言','原词','拉丁转写','中文义','英文义','词性和注释','来源','版本','来源网址','许可'],()=>mapped(ids,i=>{let r=D.rows[i],s=D.meta.sources[r[5]];return [dName(r[0]),...r.slice(1,5),r[6],s.name,s.version,s.entry_prefix?s.entry_prefix+encodeURIComponent(r[s.entry_field||1].replaceAll(' ','_'))+(s.entry_suffix||''):s.url,s.license]}));
 return pane(title('双语词典',N(p.n)+' 条 · 全库 '+N(C.heads)+' 个分语种词头',sectionActions(p.n),1)+panescope(control)+'<div class="recordnav">'+jump('dic','','浏览真人录音 · '+Object.keys(voices.other).length+' 个词头','plain',{heard:1})+btn('sourcesaudio','音源说明','plain')+'</div>'+(p.n?dTable(p.ids)+p.ctrl:empty(Q))+foot('可从汉语、英文、原文或拉丁转写查找。藏文末尾的音节点可省略，EWTS 转写依照拼写，不能直接当作现代读音。释义、反向对译和同一义集里的词均按来源分别列出。'));
}
async function dDetail(i){
 await init('dic');let r=D.rows[i],s=D.meta.sources[r[5]],k=r[5],gl=r[3]||r[4],keys=uniq(gl.split(/[；;•、，,。\/]/).map(x=>x.trim()).filter(x=>x&&x.length<20)).slice(0,12);
 let html='<div class="line"><h2 class="hword">'+nat(r[1])+'</h2>'+(fieldSound(r[0],r[1],'听录音')||minor('暂无录音'))+copyBtn(r[1])+'</div>'+kv('语种 / 标签',e(dName(r[0])+' · '+r[0]))+kv('转写',r[2]?raw(r[2]):'')+kv('中文义',e(r[3]))+kv('英文义',e(r[4]))+kv('词性与附注',r[6]?nat(r[6]):'')+kv('来源',btn('dsource',e(s.name),'plain',k)+'　'+entryLink(r))+kv('许可标注',url(s.license_url,s.license))+hint(e(s.changes||''))+
 group('继续查找','<div class="chiprow">'+jump('dic',r[1],'相同词形','chip',{where:'orig',whole:1})+jump('cmp',r[1],'比较表反查','chip',{mode:'form'})+jump('dic','','该语种全部记录','chip',{dlang:r[0]})+'</div>')+(keys.length?group('按义检索全库','<div class="chiprow">'+keys.map(x=>jump('all',x,e(x))).join('')+'</div>'):'');
 return [dName(r[0])+' · 词条',html];
}
function radical(r){
 let x=r?.[5]?.split(' ')[0]||'',a=x.split('.');return A.radicals[a[0]]||A.radicals[a[0].replace(/'/g,'')]||'';
}
function hzMatches(Q,s={}){
 let mode=s.mode||'',rnum=s.rad||'',stroke=s.stroke||'';
 if(Q.code&&!mode&&!rnum&&!stroke&&!s.pyonly&&!s.onlyoc)return byH.has(Q.q)?[byH.get(Q.q)]:[];
 if(Q.hanOnly&&(!mode||mode==='char')&&!rnum&&!stroke&&!s.pyonly&&!s.onlyoc){
  return uniq([byH.get(Q.q),...[...Q.ch.keys()].map(x=>byH.get(x))]).filter(v=>v!=null)
 }
 if(mode==='def'||!Q.h&&Q.q&&!mode){if(!index.hdef)index.hdef=H.map(r=>low(r[3]))}
 let ids=scan(H.length,i=>{
  let r=H[i],c=r[0];
  if(stroke&&!r[4].split(' ').includes(stroke)||rnum&&!r[5].split(' ').some(x=>x.split('.')[0]===rnum)||s.pyonly&&!r[1]&&!r[12]||s.onlyoc&&!byO.has(c))return 99;
  if(!Q.q)return 0;
  if(!mode||mode==='char'){
   if(c===Q.q||Q.ch.has(c))return 0;if(Q.hanOnly||mode==='char')return 99;
  }
  if(!mode||mode==='py'){if(Q.p&&(r[1]||r[12])&&pscore(r[1]+' '+r[12],Q,true)===0)return 1}
  if((!mode||mode==='jyut')&&r[2]&&(low(r[2]).split(' ').includes(Q.a)||low(r[2]).replace(/\d/g,'').split(' ').includes(Q.a)))return 2;
  if(!mode||mode==='def')return exactPart(index.hdef?.[i],Q.a);
  if(mode==='asia')return exactPart(joinKey(r,[8,9,10]),Q.a);
  if(mode==='fq')return Q.fq&&fold(r[6]).includes(Q.fq)?1:99;
  if(mode==='rad')return radical(r)===Q.q||r[5].startsWith(Q.q+'.')?0:99;
  return 99
 });
 return orderHead(ids,Q,i=>H[i][0])
}
function hzTable(ids){
 return table(['字头','普通话 / 多音提示','粤拼','部首 / 总笔画','英文释义','关联资料'],ids.map(i=>{let r=H[i],c=r[0];return [btn('hdetail',e(c),'char han',i)+minor(cp(c)),pyList(r[1]+' '+r[12],c),e(r[2]),e((radical(r)||'—')+'　'+(r[4]||'—')),e(clip(r[3],192)),(byO.has(c)?btn('ocdetail','拟音','mini',byO.get(c))+' ':'')+jump('mc',c,'中古','mini')+' '+btn('hdetail','详情','plain',i)]}),'stacky');
}
function hzView(Q){
 let ids=hzMatches(Q,state),p=page(ids,'字');
 let ctrls=sel('mode','搜索',[['','字形 / 拼音 / 粤拼 / 英义'],['char','字形或码位'],['py','普通话拼音'],['jyut','粤拼'],['def','英文释义'],['asia','日韩越音'],['fq','反切'],['rad','部首字或编号']],state.mode)+sel('rad','部首',[['','所有部首'],...Object.entries(A.radicals).map(([n,c])=>[n,n+' '+c])],state.rad)+sel('stroke','总笔画',[['','不限'],...uniq(H.map(r=>r[4].split(' ')[0]).filter(Boolean)).sort((a,b)=>a-b).map(n=>[n,n+' 画'])],state.stroke)+check('pyonly','有拼音',state.pyonly)+check('onlyoc','有拟音',state.onlyoc);
 fileOut('汉字',['字头','码位','普通话','补充读音','粤拼','英文释义','总笔画','部首余笔','反切','唐音','越南语','日语','韩语','汉语大字典读音'],()=>mapped(ids,i=>{let r=H[i];return [r[0],cp(r[0]),r[1],r[12],r[2],r[3],...r.slice(4,12)]}));
 return pane(title('汉字检索',N(p.n)+' 个字头 · 其中部分仅有字形和部首数据',sectionActions(p.n),1)+panescope(ctrls)+missing(Q,ids,i=>H[i][0])+(p.n?hzTable(p.ids)+p.ctrl:empty(Q))+foot('输入 U+6771 可以定位“東”。查部首时可清空搜索框，再选部首和笔画。部首余笔按 Unihan 原值显示，点字头可查汉字的其他读音和相近字形。'));
}
async function hDetail(i){
 await init('oc');let r=H[i],c=r[0],others=alt(c),oid=byO.get(c);
 let html='<div class="line"><span class="hword han">'+e(c)+'</span>'+copyBtn(c)+'</div>'+kv('Unicode',url('https://www.unicode.org/cgi-bin/GetUnihanData.pl?codepoint='+c.codePointAt(0).toString(16),cp(c)))+
 kv('相关字形',others.map(x=>qbtn(x)).join('　'))+kv('部首及总笔画',e((radical(r)||'—')+' · '+(r[4]||'—')+' 画'))+kv('部首余笔',e(r[5]))+kv('普通话',pyList(r[1],c))+kv('多音提示',r[12]?pyList(r[12],c):'')+kv('粤拼',e(r[2]))+kv('英文释义',e(r[3]))+kv('反切',e(r[6]))+kv('唐音字段',e(r[7]))+kv('越南语',e(r[8]))+kv('日语',e(r[9]))+kv('韩语',e(r[10]))+kv('大字典索引',e(r[11]))+
 (oid!=null?group('本字拟音',ocTable([oid])):'')+group('关联栏目',ocCross(c))+
 hint('相关字形来自繁简关系与异写索引，不能据此判定同一词或同一读法。读音未收录的字仍可按码位、笔画或部首查找。');
 return ['汉字 · '+c,html]
}
function wordIndex(Q,s){
 if((Q.h||s.ft)&&!index.wcn){index.wcn=T.map(r=>simple(r[0]));index.cch=W.map(r=>simple(r[1]))}
 if(Q.p&&!index.wpy){
  index.wpy=T.map(r=>r[1].split(' / ').map(py).join('/'));index.cpy=W.map(r=>py(r[2]));
 }
 if(!Q.h&&Q.q&&!index.cen)index.cen=W.map(r=>low(r[3]));
}
function wMatches(Q,s={}){
 wordIndex(Q,s);let exact=s.wmatch==='exact',start=s.wmatch==='start',part=s.source||'',area=s.field||'',a=Q.a;
 let n=T.length,cn=!!(Q.h||Q.q&&/[0-9]/.test(Q.q));
 return scan(n+W.length,x=>{
  let m=x<n,i=m?x:x-n,r=m?T[i]:W[i];if(part==='cc'&&m||part==='moe'&&!m)return 99;
  if(!Q.q)return 0;
  let rank=99;
  if(!area||area==='title'){
   if(r[0]===Q.q||!m&&r[1]===Q.q)return 0;
   if(cn){let v=m?index.wcn?.[i]||r[0]:index.cch?.[i]||r[1];rank=Math.min(score(v,a),score(r[0],Q.q));if(rank===0)return 1}
   else if(!Q.p&&r[0].includes(Q.q))rank=2;
  }
  if(Q.p&&(!area||area==='py')){
   let v=m?index.wpy[i]:index.cpy[i],z=Q.p;
   if(v.includes(z)){
    let match=v===z||m&&('/'+v+'/').includes('/'+z+'/');
    if(Q.tone){let tt=m?r[1].split(' / ').map(tones):[tones(r[2])];match=tt.includes(Q.tone);
     if(!match&&!tt.some(t=>t.includes(Q.tone)))v=''}
    if(v)rank=Math.min(rank,match?0:v.startsWith(z)?2:4)
   }
  }
  if(m&&(!area||area==='bpmf')&&r[2].includes(Q.q))rank=Math.min(rank,score(r[2],Q.q));
  if(!m&&(!area||area==='en')&&!Q.h&&index.cen){let v=index.cen[i];if(v.includes(a))rank=Math.min(rank,exactPart(v,a))}
  return exact&&rank>1||start&&rank>2?99:rank
 });
}
function wTitle(x){
 let m=x<T.length,r=m?T[x]:W[x-T.length];return r[0]+(!m&&r[1]!==r[0]?' / '+r[1]:'')
}
function wTable(ids,short=false){
 return table(['词目',PUBLIC?'拼音':'拼音或注音',PUBLIC?'辞书 / 英文义':'辞书 / 释义'],ids.map(x=>{
  let m=x<T.length,r=m?T[x]:W[x-T.length];
  return [btn('wdetail',e(wTitle(x)),'titlebtn wordtitle',x),raw(m?r[1]:r[2])+modernSound(m?r[1]:r[2],wTitle(x))+(m&&!short?minor(e(r[2])):''),m?tag('國語辭典')+'　'+btn('wdetail','义项与例证 '+icon('next'),'plain',x):tag('CC-CEDICT','grey')+' '+e(clip(r[3],short?67:164))]
 }),'stacky tblword');
}
const textFields=['def','type','quote','example','link','synonyms','antonyms'];
const seq=x=>Array.isArray(x)?x:x?[x]:[];
let fullCache;
async function fullMoe(Q,id){
 if(!Q.q)return list(T.length);
 if(fullCache?.a===Q.a)return fullCache.ids;
 const ids=[];let n=Math.ceil(T.length/1536);
 for(let k=0;k<n;k++){
  if(id!==ticket)return [];
  if(k%4===0)$('out').innerHTML=pane(waitbox('检索《國語辭典》释义及例证… '+Math.round(k/n*100)+'%'));
  let rr=await load('moe_'+k);
  rr.forEach((r,j)=>{if(r.heteronyms.some(h=>h.definitions.some(d=>textFields.some(key=>seq(d[key]).some(v=>fold(v).includes(Q.a))))))ids.push(k*1536+j)});
 }
 fullCache={a:Q.a,ids};return ids
}
async function wordsView(Q,id){
 let ft=!PUBLIC&&state.field==='full',ids=ft?await fullMoe(Q,id):wMatches(Q,state);
 if(id!==ticket)return '';
 let p=page(ids,'条');
 if(PUBLIC){
  let controls=sel('field','范围',[['','词目、拼音和英文义'],['title','汉语词目'],['py','拼音'],['en','英文义']],state.field)+sel('wmatch','匹配',[['','包含'],['start','只看前缀'],['exact','整项']],state.wmatch);
  fileOut('汉语辞典',['来源','繁体','简体','拼音','英文义','许可','词典网址'],()=>mapped(ids,x=>['CC-CEDICT',...W[x],'CC BY-SA 4.0','https://www.mdbg.net/chinese/dictionary?page=cc-cedict']));
  return pane(title('汉语辞典',N(p.n)+' 条 · CC-CEDICT',sectionActions(p.n),1)+panescope(controls)+(p.n?wTable(p.ids)+p.ctrl:empty(Q))+foot('点词目查繁简字形、拼音和英文义。来源为 CC-CEDICT 社区，整理后的词典数据沿用 CC BY-SA 4.0。'));
 }
 let controls=sel('field','范围',[['','词目、拼音、注音和英义'],['title','汉语词目'],['py','拼音'],['bpmf','注音'],['en','英文义'],['full','國語辭典释义与例证全文']],state.field)+
 (ft?hint('全文检索含释义、引文、例句及相关词，结果按原表顺序排列。'):sel('source','辞书',[['','两部辞书'],['moe','重編國語辭典修訂本'],['cc','CC-CEDICT']],state.source)+sel('wmatch','匹配',[['','包含'],['start','只看前缀'],['exact','整项']],state.wmatch));
 fileOut('汉语辞典索引',['来源','原词目','简体栏','拼音','注音','英文义'],()=>mapped(ids,x=>{let m=x<T.length,r=m?T[x]:W[x-T.length];return m?['教育部《重編國語辭典修訂本》',r[0],'',r[1],r[2],'']:['CC-CEDICT',r[0],r[1],r[2],'',r[3]]}));
 return pane(title('汉语辞典',N(p.n)+' 条 · 两部辞书分列',sectionActions(p.n),1)+panescope(controls)+(p.n?wTable(p.ids)+p.ctrl:empty(Q))+foot('点词目打开原条。繁简只用来扩展检索，词条按来源保留。导出为词目索引，汉语长释文与例证仅供阅读。')+foot('教育部《重編國語辭典修訂本》第六版 · CC BY-ND 3.0 TW　｜　CC-CEDICT 社区 · CC BY-SA 4.0'));
}
async function wDetail(x){
 await init('word');let m=x<T.length,i=m?x:x-T.length,r=m?(await load('moe_'+Math.floor(i/1536)))[i%1536]:W[i],w=m?r.title:r[0];
 let body='';
 if(m){
  body=hint('教育部《重編國語辭典修訂本》· 民國 110 年 11 月第六版　'+url('https://dict.revised.moe.edu.tw/search.jsp?word='+encodeURIComponent(w),'在线查考'))+
  (r.radical?kv('部首 / 笔画',e(r.radical+'　'+r.stroke_count+' 畫　部首外 '+r.non_radical_stroke_count+' 畫')):'')+
  r.heteronyms.map((h,j)=>group((r.heteronyms.length>1?j+1+'　':'')+e(h.pinyin||'')+modernSound(h.pinyin,w)+'　'+e(h.bopomofo||''),h.definitions.map((d,k)=>
   '<div class="def">'+(d.type?tag(d.type)+' ':'')+'<b>'+(k+1)+'. </b>'+e(d.def)+seq(d.quote).map(v=>'<blockquote>'+e(v)+'</blockquote>').join('')+seq(d.example).map(v=>'<blockquote>'+e(v)+'</blockquote>').join('')+
   (d.link?hint(seq(d.link).map(v=>e(v)).join('　')):'')+(d.synonyms?kv('相似詞',e(d.synonyms)):'')+(d.antonyms?kv('相反詞',e(d.antonyms)):'')+'</div>').join(''))).join('')+hint('原条按字段排版，文字保留原貌。'+url('https://creativecommons.org/licenses/by-nd/3.0/tw/','CC BY-ND 3.0 TW'));
 }else{
  body=kv('繁体 / 简体',e(r[0]+' / '+r[1]))+kv('拼音',raw(r[2])+modernSound(r[2],r[0]))+group('英文义',r[3].split('/').map((t,j)=>'<div class="def"><b>'+(j+1)+'. </b>'+e(t)+'</div>').join(''))+hint(url('https://www.mdbg.net/chinese/dictionary?page=worddict&wdrst=0&wdqb='+encodeURIComponent(r[0]),'CC-CEDICT 社区')+'　'+url('https://creativecommons.org/licenses/by-sa/4.0/','CC BY-SA 4.0'));
 }
 return [wTitle(x),body+group('继续查找','<div class="chiprow">'+jump('all',w,'查全库')+jump('dic',w,'双语对译')+jump('oc',w,'逐字拟音')+jump('mc',w,'逐字中古音','chip',{what:'head'})+copyBtn(w)+'</div>')];
}
