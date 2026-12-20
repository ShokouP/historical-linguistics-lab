function rootMatches(Q,s={}){
 let a=Q.a.replace(/^\*/,'');
 return scan(R.rows.length,i=>{
  let r=R.rows[i],z=index.root[i];if(s.rg&&s.rg!==r[1]||s.topic&&s.topic!==r[4].split('.')[0])return 99;
  if(!Q.q)return 0;
  if(s.rmode==='gloss')return Math.min(exactPart(z[0],Q.a),exactPart(z[2],Q.a));
  if(s.rmode==='proto')return score(z[1],a);
  if(r[0]===Q.a.replace(/^#/,'')||z[1]===a)return 0;
  if(Q.a.startsWith('*'))return score(z[1],a);
  return Math.min(exactPart(z[0],a),exactPart(z[2],a),score(z[1],a))
 })
}
const protoStr=r=>(r[2].startsWith('*')?'':'*')+r[2],rootUrl=r=>'https://larc-iu.github.io/stedt/etymon/'+r[0];
function rootTable(ids,small=false){
 return table(small?['拟形','检索义','英语原义']:['编号','层次','拟形','中文检索提示','英文原义','文献'],ids.map(i=>{
  let r=R.rows[i],gr=R.groups[r[1]],z=btn('rootdetail',raw(protoStr(r)),'titlebtn',i);
  return small?[z,e(clip(r[5],44)),e(clip(r[3],53))]:[btn('rootdetail','#'+e(r[0]),'plain',i),tag(gr[0]),z,e(r[5]),e(r[3]),url(rootUrl(r),'STEDT')]
 }),'stacky')
}
function rootView(Q){
 let ids=rootMatches(Q,state),p=page(ids),groups=uniq(R.rows.map(r=>r[1])).sort((a,b)=>R.groups[a][0].localeCompare(R.groups[b][0]));
 let top=uniq(R.rows.map(r=>r[4].split('.')[0]).filter(Boolean)).sort((a,b)=>+a-+b);
 let opt=sel('rmode','字段',[['','拟形、词义和编号'],['gloss','中英文义'],['proto','只查拟形']],state.rmode)+sel('rg','构拟层次',[['','全部层次'],...groups.map(x=>[x,R.groups[x].join(' · ')])],state.rg)+sel('topic','主题号',[['','全部主题'],...top.map(x=>[x,x+' '+(R.topics[x+'.0']||'')])],state.topic);
 fileOut('词根文献索引',['编号','层次缩写','组名','拟形','英文原义','辅助检索词','主题号','原条页面'],()=>mapped(ids,i=>{let r=R.rows[i];return [r[0],...R.groups[r[1]],protoStr(r),r[3],r[5],r[4],rootUrl(r)]}));
 return pane(title('STEDT 词根索引',N(p.n)+' 条 · '+groups.length+' 个层次标签',sectionActions(p.n),1)+panescope(opt)+'<div class="noproof">词根是研究者提出的构拟。即使中文检索词相同，层次和所指也可能不同。此处收录公开条目的定位信息，详细论证请查原条。</div>'+(p.n?rootTable(p.ids)+p.ctrl:empty(Q))+foot('可输入 *s-kəw 或 #189。中文只作检索提示，英文标签保留来源用语。主题和分组沿用数据库，不代表统一的语系分支方案。'));
}
async function rootDetail(i){
 await init('root');let r=R.rows[i],g=R.groups[r[1]];
 let html='<div class="line"><h2>'+raw(protoStr(r))+'</h2>'+copyBtn(protoStr(r))+'</div>'+kv('层次或组别',e(g.join(' · ')))+kv('英文原义',e(r[3]))+kv('检索提示',e(r[5]))+kv('主题',e((r[4]+' '+(R.topics[r[4]]||'')).trim()))+kv('原条',url(rootUrl(r),'STEDT #'+r[0]))+
 group('按义查比较材料','<div class="chiprow">'+uniq(r[5].split(/\s+·\s+|\s+/)).filter(Boolean).map(w=>jump('cmp',w,e(w))).join('')+'</div>')+
 group('使用限制',hint('星号表示拟构。从中文检索提示跳到词表，是为了找同一意义范围内的材料。需另据音义对应判定哪些形式可以联系。')+infoBtn('root'));
 return ['STEDT · #'+r[0],html]
}
const trnames={'An Shigao':'安世高','Lokakṣema':'支娄迦谶','Kang Mengxiang':'康孟详'};
const translator=s=>trnames[s]||s;
const bfields=['译经团队','文献位置','梵语','巴利语','犍陀罗语','犍陀罗语试拟 IPA','汉译字形','许氏后汉音','上古音','Coblin 拟音','中古音','拼音','Coblin 术语表号','Karashima 页码','Karashima 位置','英文义','Nattier 注'];
function bMatches(Q,s={}){
 return scan(B.length,i=>{let r=B[i];if(s.tr&&s.tr!==r[0])return 99;if(!Q.q)return 0;
 if(s.bf)return score(fold(r[+s.bf]),Q.a);
 return fold(r[6])===Q.a||low(r[2])===Q.a?0:index.bud[i].includes(Q.a)?3:99})
}
function bTable(ids,short=false){
 return table(short?['汉译','梵语','译经团队']:['汉译字形','梵语 / 巴利语','犍陀罗语试拟','后汉音','译经团队 / 位置'],ids.map(i=>{
  let r=B[i],a=btn('bdetail',e(r[6]||'原条 '+(i+1)),'titlebtn wordtitle',i);
  return short?[a,raw(r[2]),e(translator(r[0]))]:[a,raw(r[2]||'—')+(r[3]?hint(raw(r[3])):''),raw(r[5]||'—'),raw(r[7]||'—'),e(translator(r[0]))+minor(e(r[1]))]
 }),'stacky')
}
function bView(Q){
 let ids=bMatches(Q,state),p=page(ids);
 fileOut('佛典译音',bfields,()=>mapped(ids,i=>B[i]));
 return pane(title('汉末佛典译音',N(p.n)+' 条',sectionActions(p.n),1)+panescope(sel('tr','译经团队',[['','全部'],...Object.entries(trnames)],state.tr)+sel('bf','字段',[['','全字段'],...bfields.map((f,i)=>[i,f]).slice(1)],state.bf))+
 (p.n?bTable(p.ids)+p.ctrl:empty(Q))+foot('据 Julien Baley 的译音资料。汉译栏保留异写和括注。音译能反映特定时代对声音的理解，借用关系本身不能证明两种语言有谱系关系。'))
}
async function bDetail(i){
 await init('bud');let r=B[i];
 return [translator(r[0])+' · '+r[6],r.map((v,j)=>v?kv(bfields[j],j===0?e(translator(v)+' · '+v):j===6?e(v):raw(v)):'').join('')+
 group('逐字查音','<div class="chiprow">'+uniq([...r[6]].filter(isHan)).map(c=>qbtn(c)).join('')+'</div>')+hint('犍陀罗语 IPA 为试拟。原表行号 '+(+i+2)+'。')+infoBtn('bud')]
}
let G;
const tgNames=['西夏字','码位','书目编号','部件序号.总笔画','中文维基原义','英文维基原义','李范文','Miyake 2019','克恰诺夫','索夫罗诺夫','西田龙雄','数值','英文义辅助中译','中文修订号','字典索引','文献定位','部件结构','汉语检索词（索引）','日文维基原义','日文修订号'];
async function tgInit(){G=await load('tangut');index.tg=G.rows.map(r=>[joinKey(r,[0,1,2,14,15]),joinKey(r,[4,5,12,17,18]),joinKey(r,[6,7,8,9,10]),joinKey(r,[3,16])])}
function tgMatches(Q,s={}){
 return scan(G.rows.length,i=>{
  let r=G.rows[i],z=index.tg[i];if(s.gl&&!r[4]&&!r[5]&&!r[12]&&!r[17]&&!r[18]||s.sound&&!r[6]&&!r[7]&&!r[8]&&!r[9]&&!r[10])return 99;
  if(!Q.q)return 0;if(Q.q===r[0]&&(!s.tgf||s.tgf==='0'))return 0;
  if(Q.code)return 99;
  if((!s.tgf||s.tgf==='1')&&[4,5,12,17,18].some(j=>fold(r[j])===Q.a))return 0;
  if(s.tgf)return exactPart(z[+s.tgf],Q.a)+1;
  return 1+Math.min(...z.map(v=>exactPart(v,Q.a)))
 })
}
const tangutChar=(r,i)=>btn('tgdetail',nat(r[0]),'tgchar',i,r[1]+' · 查看索引');
function tgGloss(r){return [r[4],r[12],r[17],r[5],r[18]].filter(Boolean)[0]||''}
function tgTable(ids,mini=false){
 return table(mini?['西夏字','义项提示','李范文']:['西夏字','书目编号','汉语检索词 / 释义','李范文','Miyake 2019','详情'],ids.map(i=>{let r=G.rows[i];
 let keys=uniq([r[17],r[4],r[12],r[5]].filter(Boolean));
 return mini?[tangutChar(r,i),e(clip(tgGloss(r),60)),raw(r[6]||'—')]:[tangutChar(r,i)+minor(e(r[1])),e(clip(r[2],75)),e(clip(keys.join(' · ')||r[18],98)),raw(r[6]||'—'),raw(r[7]||'—'),btn('tgdetail','字书索引','plain',i)]
 }),'stacky');
}
function tgView(Q){
 let ids=tgMatches(Q,state),p=page(ids);
 fileOut('西夏字索引',tgNames,()=>mapped(ids,i=>G.rows[i]));
 return pane(title('西夏字索引',N(p.n)+' 个字头 · 拟音与部分释义',sectionActions(p.n),1)+panescope(sel('tgf','检索字段',[['','全部'],['0','字形 / 编号 / 文献'],['1','汉英日义'],['2','拟音'],['3','部件与结构']],state.tgf)+check('gl','有检索义',state.gl)+check('sound','有拟音',state.sound))+
 (p.n?tgTable(p.ids)+p.ctrl:empty(Q))+foot('编号用来定位字书。L2008 是李范文《夏汉字典》2008 年版的字号。汉语检索词是索引，详细材料、各家拟音和出处请点单字查阅。少数字形缺少可用字体，请按码位核对。数字点号前为部件序号，点号后为总笔画。'))
}
async function tgDetail(i){
 await init('tg');let r=G.rows[i],w=encodeURIComponent(r[0]);
 return ['西夏文 · '+r[1],'<div class="line"><h2 class="hword">'+nat(r[0])+'</h2>'+copyBtn(r[0])+'</div>'+
 group('字书编号与检索义',[1,2,3,11,17,4,5,12,18].map(k=>r[k]?kv(tgNames[k],e(r[k])):'').join(''))+
 group('各家拟音与转写',[6,7,8,9,10].map(k=>kv(tgNames[k],r[k]?raw(r[k]):none)).join(''))+
 group('字书定位',[14,15,16].map(k=>r[k]?kv(tgNames[k],nat(r[k])):'').join(''))+
 group('维基词典与修订记录',kv('英文',url('https://en.wiktionary.org/wiki/'+w,'英文词条'))+(r[4]?kv('中文',url('https://zh.wiktionary.org/w/index.php?title='+w+'&oldid='+encodeURIComponent(r[13]),'中文词条')+' '+e(r[13])):'')+(r[18]?kv('日文',url('https://ja.wiktionary.org/w/index.php?title='+w+'&oldid='+encodeURIComponent(r[19]),'日文词条')+' '+e(r[19])):''))+
 '<div class="chiprow">'+infoBtn('tg')+uniq([r[4],r[12],r[17],r[5]].filter(Boolean).flatMap(w=>w.split(/[｜、，；,;|]/)).map(x=>x.trim()).filter(x=>x&&x.length<=25)).slice(0,7).map(g=>jump('cmp',g,'跨语查“'+e(g)+'”')).join('')+'</div>']
}
