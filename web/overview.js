const counts=()=>({pboc:[C.pboc,'字音记录'],oc:[C.old,'字头'],mc:[C.middle,'韵书字次'],cmp:[C.forms,'词形'],dic:[C.dic,'词典记录'],hz:[C.chars,'字头'],word:[C.moe+C.cedict,'辞书记录'],root:[C.roots,'词根条目'],bud:[C.bud,'译音'],tg:[C.tg,'字头']});
const desc={pboc:'PBOC · 按字音分读，查义项、谐声域、押韵标记和逐字考释。',oc:'并读王力、郑张、许氏与白沙等来源，查原表读法和附注。',mc:'按字头、反切、韵目或音韵地位查两部韵书，追索小韵和原释。',cmp:'查同一意思在各地的说法，或从词形反查。可自选样本并排比较。',dic:'原文、拉丁转写、汉英词义双向查找，保留词性、出处和标记。',root:'查看 STEDT 公开词根的拟形、词义、构拟层次和原条编号。',hz:'查多音字、粤拼、笔画、部首、码位与日韩越读音。',word:'查汉语词头、中英文义、汉语拼音和注音，另可检索辞典原文。',bud:'对读安世高、支娄迦谶和康孟详等译经团队的音译材料。',tg:'按西夏字、汉语检索词、拟音或书目编号定位资料。'};
if(PUBLIC){
 desc.oc='对读许思莱的上古音和后汉音，按字头核对各读法的原表行号。';
 desc.word='查 CC-CEDICT 的繁简词头、普通话拼音和英文义。';
 delete desc.root;
}
function hero(Q,hits){
 let h=Q.hanOnly&&Q.chars.length===1&&[...Q.q].length===1?H[byH.get(Q.q)]:null,c=h?.[0];
 let large=h?'<div class="huge han">'+e(c)+'</div>':'';
 let hd=h?e(c)+'　'+raw(pinyin(c)||cp(c))+(h[2]?'<span class="minor">　粤拼 '+e(h[2])+'</span>':''):Q.q?nat(clip(Q.q,25)):'浏览全部资料';
 let brief=h?[radical(h)?radical(h)+'部':'',h[4]?h[4]+' 画':'',cp(c),clip(h[3],65)].filter(Boolean).map(x=>e(x)).join('　'):Q.q?'在 '+hits+' 类资料中找到相关记录。下方先列命中样例，进入各栏可展开、筛选和导出。':'从资料类型进入，或在搜索框输入一个词。';
 let extra=h?modernSound(pinyin(c),c,'听今音')+btn('hdetail','字形与读音 '+icon('next'),'plain',byH.get(c)):'';
 let rel=h?alt(c).filter(x=>x!==c).slice(0,8):[];
 return pane(large+'<div class="leadinfo"><div class="eyebrow">'+(h?'单字检索':'全库检索')+'</div><h1>'+hd+'</h1><p>'+brief+'</p>'+
 (rel.length?'<div class="il" style="margin-top:6px">'+hint('相关字形')+rel.map(x=>qbtn(x,'chip')).join('')+'</div>':'')+(extra?'<div class="il" style="margin-top:7px">'+extra+'</div>':'')+'</div><div class="actions">'+favButton()+'</div>','lead')
}
function browseAll(){
 let ct=counts();
 return pane(title('分期拟音与证据核对','按材料浏览',btn('sourcesaudio','音源与许可','plain'))+timeLinks('')+'<div class="evTools">'+studyGo('endings','','韵尾与声调')+studyGo('gloss','','东汉声训')+studyGo('trans','','汉代音译')+studyGo('case','','貳的异文')+jump('dic','','真人录音','chip',{heard:1})+'</div>')+pane(title('资料目录','按栏目浏览全部收录内容',infoBtn('all'),1)+'<div class="catalog">'+Object.keys(tabs).filter(k=>k!=='all').map(k=>jump(k,'','<div><h2>'+e(tabs[k])+'</h2><div class="nums">'+N(ct[k][0])+' '+ct[k][1]+'</div>'+hint(desc[k])+'</div>'+icon('next'),'catlink')).join('')+'</div>'+foot('各库按各自统计单位计数。一次调查、一个词条或一个汉字可能在几个库里重复出现。'))
}
function rightSide(Q,m){
 let ct=counts(),keys=Object.keys(tabs).filter(k=>k!=='all');
 let top=pane('<div class="sidehead"><h2>各库命中</h2></div><div class="sidelinks">'+keys.map(k=>jump(k,Q.q,'<span><strong>'+e(tabs[k])+'</strong></span><em>'+N(m[k]?.n||0)+' '+(k==='cmp'?'项':k==='hz'||k==='oc'||k==='tg'?'字头':'条')+'</em>'+icon('next'),'',{},'进入'+tabs[k])).join('')+'</div><div class="dash">计数含繁简关联与部分匹配。不同资料的计量单位和收录范围各有区别。</div>');
 let guide=Q.q==='水'?(PUBLIC?'<h3>“水”的两期拟音</h3><p>上古音表列 *lhuiʔ，后汉音表列 *śuiᴮ 和 *tśuiᴮ。点“水”查看各读法的原表行号。跨语对照里还可以比较不同语言的水字说法。</p>':'<h3>读懂“水”的三种证据</h3><p>字头表记录各家如何拟音。比较词表显示不同语言怎样说“水”。词根索引还列出研究者提出的多条解释，适用范围各有不同。</p>')+jump('cmp','水','并排看五个样本 '+icon('next'),'plain',{view:'matrix',src:0}):
 '<h3>从词义到词形</h3><p>按义项找出相近材料后，可以并排看几个样本的原词形，检查哪些读音反复对应。一个相像的词还不足以确定同源关系。</p>'+jump('cmp','五','并排看“五” '+icon('next'),'plain',{view:'matrix',src:0});
 return top+pane(guide,'tipbox')+pane('<div class="sidehead"><h2>资料范围</h2></div><div class="sidefacts">'+
 [['比较词表',C.sources+' 份'],['来源内样本',N(C.samples)+' 个'],['比较词形',N(C.forms)+' 条'],['双语词头',N(C.heads)+' 个'],['上古与后汉拟音',N(C.ocs)+' 条'],[PUBLIC?'两期均收':'四家齐全',N(PUBLIC?C.pair:C.four)+' 个字头'],[PUBLIC?'汉语词头':'汉语词目并集',N(C.wordunion)+' 个']].map(a=>'<div class="line"><span>'+a[0]+'</span><strong>'+a[1]+'</strong></div>').join('')+'</div><div class="dash">'+btn('sources','阅读收录说明与版本 '+icon('next'),'plain')+'</div>');
}
function overview(Q){
 if(!Q.q)return browseAll();
 let oc=ocMatches(Q),pb=pbMatches(Q),mc=mcMatches(Q),cmp=compareResults(Q,{},true),dic=dMatches(Q),root=PUBLIC?[]:rootMatches(Q),hz=hzMatches(Q),words=wMatches(Q),bud=bMatches(Q),tg=C.tg?tgMatches(Q):[];
 let first=cmp.ids[0],primary=first!=null&&X.P[first][0]===0&&cmp.ranks.get(first)===0;
 let m={
  oc:{n:oc.length,label:'历代拟音',v:()=>missing(Q,oc,i=>O.a[i][0])+ocTable(oc.slice(0,5))+foot(PUBLIC?'点字头可查看两期拟音的原表行号和标注。横线表示本栏未收。':'点击字头可核查 12 个来源栏、分读、原注和作者表。空白表示本栏未收。')},
  pboc:{n:pb.length,label:pbHeading,v:()=>pbTable(pb.slice(0,4),true)},
  mc:{n:mc.ids.length,label:'中古韵书',v:()=>mcTable(mc.ids.slice(0,4),true)},
  cmp:{n:cmp.ids.length,label:'跨语对照',note:N(cmp.ids.length)+' 个义项 · '+N(cmp.nrows)+' 条词形',v:()=>{
   if(primary){
    let p=X.P[first],ls=sampleFew(first,cmp.idx(first),5);
    return '<div class="matchline"><div>'+tag('教材 #'+(first+1))+'　<b>'+e(p[5])+'</b> · '+e(p[2])+'</div><div class="il">'+jump('cmp',labelP(first),'本表 '+F[first].length+' 条','plain',{ci:first,focus:1})+(p[3]?jump('cmp',labelP(first),'同编号跨表','plain',{cid:p[3],focus:1}):'')+'</div></div>'+relatedVoices(Q)+cmpRows(ls.map(j=>[first,j]),true)+foot('沙加尔等 250 词表 · 编号是这份词表的分析，点击“详情”可查看出处与原注。');
   }
   return cmp.ids.slice(0,2).map(i=>cmpCard(i,cmp,true)).join('')
  }},
  dic:{n:dic.length,label:'双语词典',v:()=>dTable(dic.slice(0,4),true)},
  hz:{n:hz.length,label:'汉字与读音',v:()=>hzTable(hz.slice(0,4))},
  root:{n:root.length,label:'词根索引',v:()=>rootTable(root.slice(0,3),true)+foot('这里显示词根假说的索引。相同的检索义不构成同源证明。')},
  word:{n:words.length,label:'汉语辞典',v:()=>wTable(words.slice(0,5),true)},
  bud:{n:bud.length,label:'佛典译音',v:()=>bTable(bud.slice(0,3),true)},
  tg:{n:tg.length,label:'西夏字索引',v:()=>tgTable(tg.slice(0,3),true)}
 };
 let keys=Object.keys(m).filter(k=>m[k].n&&tabs[k]);
 let priority=(k)=>{
  if(k==='tg'&&/[\u{17000}-\u{18DFF}]/u.test(Q.q))return -9;
  if(k==='pboc'&&(Q.hanOnly&&Q.chars.length===1||Q.q.startsWith('*')))return -.75;
  if(k==='cmp'&&primary&&Q.hanOnly)return -.5;
  if(k==='oc'&&Q.hanOnly&&oc.length&&Q.chars.length===1)return -1;
  if(k==='mc'&&/(?:切|反|韻|韵)$/.test(Q.q))return -7;
  if(k==='bud'&&B[bud[0]]&&budStrong(bud[0],Q))return -5;
  if(k==='cmp'&&primary&&!Q.hanOnly)return -6;
  if(k==='oc'&&Q.q.startsWith('*'))return -8;
  if(k==='root'&&Q.q.startsWith('*')&&R.rows[root[0]]&&low(protoStr(R.rows[root[0]]))===Q.a)return -9;
  if(k==='dic'&&dic.length&&(low(D.rows[dic[0]][1])===Q.a||Q.chars.length>1&&fold(D.rows[dic[0]][3])===Q.a))return -6;
  if(k==='word'&&Q.chars.length>1&&wTitle(words[0])?.split(' / ').some(x=>fold(x)===Q.a))return -4;
  if(k==='cmp'&&Q.chars.length>1&&cmp.ranks.get(first)===0)return -5;
  if(k==='hz'&&Q.hanOnly&&Q.chars.length<=1)return 2;
  return 0;
 };
 keys.sort((a,b)=>priority(a)-priority(b));
 let html=hero(Q,keys.length)+sonicPreview(Q);
 if(!keys.length&&PUBLIC)html+=pane(empty(Q,'试试单字、未加声调的拼音、原文或英文义。'));
 else if(!keys.length)html+=pane(empty(Q,'试试单字、未加声调的拼音、原文或英语。也可在汉语辞典查释义与例证全文。')+'<div class="note">'+jump('word',Q.q,'查辞典释义和引文','btn',{field:'full'})+'</div>');
 else html+=keys.map(k=>{
  let v=m[k],note=v.note||N(v.n)+(k==='oc'||k==='hz'||k==='tg'?' 个字头':' 条');
  return pane(title(v.label,note,jump(k,Q.q,'查看全部 '+icon('next'),'plain',{},'查看全部'+tabs[k]))+v.v())
 }).join('');
 return '<div class="grid"><div class="flow">'+html+'</div><aside class="flow right">'+rightSide(Q,m)+'</aside></div>'
}
