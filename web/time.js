/* The two reading desks have independent row counts and search scopes. */
Object.defineProperties(tabs,{time:{value:'分期拟音'},evidence:{value:'证据核对'}});
sample.time=['水','學','行','冬終','清青','銘名','火化','東','馬'];
sample.evidence=['事','水','清青','禮履','冬終','貳','安息','身毒'];
sizes.time=10;sizes.evidence=25;
let middleSets,nearSets,earlySets,nearHeads,nearStart;
async function timeInit(){
 await Promise.all([init('oc'),init('mc'),audioInit()]);
 [middleSets,nearSets,earlySets]=await Promise.all(['midperiod','late','eras'].map(load));
 if(!nearHeads){
  nearStart=nearSets.rows.findIndex(x=>x[0]!==-1);
  if(nearStart!==5877||M.g.length!==middleSets.rows.length||nearSets.rows.length-nearStart!==M.g.length)throw Error('分期索引与韵书版本不一致');
  nearHeads=new Map();
  for(let i=0;i<nearStart;i++){
   for(const c of uniq([...nearSets.rows[i][1]].filter(isHan))){
    if(!nearHeads.has(c))nearHeads.set(c,[]);
    nearHeads.get(c).push(i)
   }
  }
 }
}
function eraGo(era,q,text,cl='chip',opt={}){
 return jump('time',q,text,cl,{era,...opt})
}
function studyGo(topic,q,text,cl='chip',opt={}){
 return jump('evidence',q,text,cl,{topic,...opt})
}
function timeLinks(q,which=''){
 return '<div class="eraSwitch">'+[['old','上古拟音'],['mid','中古拟音'],['late','近古拟音']].map(([p,v])=>eraGo(p,q,v,p===which?'active':'')).join('')+'</div>'
}
function oldFlag(r,j,k){
 return (O.flag[r[0]]||[]).filter(x=>x[0]===j&&x[1]===k).map(x=>x[2]).join(' / ')
}
function singleEntry(c,db){
 const hits=uniq([c,...alt(c)]).flatMap(x=>indices(db,x));
 return hits.length?hits[0]:null
}
function findHero(c){
 const oi=byO.get(c)??alt(c).map(k=>byO.get(k)).find(i=>i!=null);
 const o=O.a[oi],mi=singleEntry(c,byMC),ni=singleEntry(c,nearHeads);
 const spec=[];
 if(o){
  const j=(PUBLIC?[3]:[1,2,3,4]).find(j=>o[j]?.length===1&&arts.entries[j+':'+o[j][0]]&&!/[ⓧⓍ]/.test(oldFlag(o,j,0)));
  if(j)spec.push(['old','上古',o[0],selected[j-1],j,o[j][0],o[j].length,oldFlag(o,j,0)])
 }
 if(mi!=null){
  const r=M.g[mi],n=new Set(indices(byMC,r[7]).map(i=>M.g[i][4])).size;
  spec.push(['mid','中古',r[7],'潘悟云','m2',middleSets.rows[mi][2],n,''])
 }
 if(ni!=null){
  const r=nearSets.rows[ni],n=indices(nearHeads,[...r[1]][0]).length;
  spec.push(['late','近古',r[1],'unt · 原表','n2',r[6],n,''])
 }
 return spec
}
function sonicPreview(q){
 if(!q.hanOnly||q.chars.length!==1||!middleSets)return '';
 const c=q.chars[0],rows=findHero(c);
 if(!rows.length)return '';
 const seq=rows.filter(x=>x[6]===1).map(x=>[x[4],x[5],x[7],x[1]+' '+x[3]]);
 let all=rows.some(x=>x[6]>1);
 return pane('<div class="listenHead"><div><h2>分期点读</h2><span>合成示意 · '+(all?'多读请先选读法':'各期各选一例')+'</span></div>'+
 (!all&&seq.length>1?listenList(seq,c+' · 分期对听','顺次对听'):btn('sourcesaudio','音源说明','plain'))+'</div>'+
 '<div class="hearPeriods">'+rows.map(([era,eraLabel,han,name,sys,value,n,flag])=>{
 let other=han!==c?' · '+han:'';
 let b=n>1?'':demonstration(sys,value,eraLabel+' '+name,flag);
 return '<div>'+eraGo(era,c,'<b>'+eraLabel+e(other)+'</b><small>'+e(name)+'</small>','hearTop')+
 '<div class="listenValue">'+(n>1?eraGo(era,c,n+' 种记录 ›','chooseRead'):raw(value)+(b||minor('暂无录音')))+'</div></div>'
 }).join('')+'</div>'+hint('各栏采用不同方案。听到的差异既可能来自时代，也可能来自构拟方法。')+
 '<div class="chiprow">'+eraGo('old',c,'全部分期 '+icon('next'),'plain')+studyGo('endings',c,'核对韵尾与调类','plain')+studyGo('gloss','', '查东汉声训','plain')+'</div>','soundPreview')
}
function oldChronology(){
 return '<div class="chronology">'+earlySets.periods.map((p,j)=>details('<span class="periodName">'+e(p.name)+'</span><span class="dates">'+e(p.dates)+'</span>',
  para(e(p.description))+para(e(p.evidence))+hint(e(p.limit))+
  '<div class="chiprow">'+p.refs.map(r=>url(r.url,r.title)).join('　')+'</div>'+
  (j===4?studyGo('trans','', '西汉译名','btn',{dynasty:2}):j===5?studyGo('gloss','','东汉声训','btn')+studyGo('trans','','东汉译名','btn',{dynasty:3}):'')
 )).join('')+'</div>'
}
function eraDetails(){
 let mid=middleSets.columns.map(c=>'<div class="entry"><b>'+e(c.period+' · '+c.name)+'</b>'+para(e(c.detail))+url(c.ref,'推导规则')+'</div>').join('');
 let near=nearSets.columns.map(v=>'<div class="entry"><b>'+e(v.name)+'</b>　'+e(v.detail)+'</div>').join('');
 const sources=nearSets.sources.map(s=>'<div class="entry">'+url(s.url,s.name)+'　'+e(s.license)+minor(e(s.detail))+'</div>').join('');
 return group('上古与汉代',para('王力系、郑张、许氏 OCM 和白沙各有一套对上古系统的分析。四栏横向比较，不能从左到右当作年代。后汉音另列。'+(PUBLIC?'公开版可逐字对读的是许氏 OCM 和后汉两表。':''))+infoBtn('oc'))+
 group('中古与北宋',para('陆法言《切韵》成书于 601 年。北宋《广韵》编成于 1008 年，仍保存更早的韵书传统。韵书年代和方案所模拟的目标时期必须分开。')+url('https://xbzs.ecnu.edu.cn/CN/html/2019-2-59.htm','《切韵》《广韵》《中原音韵》与分期')+mid)+group('近古 · 中原音韵',near+para('推导栏的 ¹、²、³、⁴ 依次标阴平、阳平、上声和去声，ʼ 标古入声来源。原表的调类列单独保存。'))+group('版本、算法与底表',sources)+btn('sourcesaudio','点读说明与许可','btn')
}
async function openEraDetails(){
 await init('time');return ['分期与拟音方案',eraDetails()]
}
function lateMatches(Q,filter){
 let ids=scan(nearSets.rows.length,i=>{
  const r=nearSets.rows[i],book=r[0]<0?'book':'model';
  if(filter&&filter!==book)return 99;
  if(!Q.q)return 0;
  if(Q.ch.has(r[1]))return Q.ch.get(r[1])===0?0:1;
  if(Q.hanOnly&&i<nearStart&&[...r[1]].some(c=>Q.ch.has(c)))return 2;
  if(Q.hanOnly&&[...Q.q].length===1)return 99;
  return fold(r.slice(1).join('\n')).includes(Q.a)?4:99
 });
 let a=ids.filter(i=>i<nearStart),b=ids.filter(i=>i>=nearStart);
 return {ids:a.concat(b),book:a.length,model:b.length}
}
function midMatches(Q){
 if(!Q.q)return list(M.g.length);
 if(Q.hanOnly&&Q.chars.length<=4){
  let hits=uniq([...Q.ch.keys()].flatMap(k=>indices(byMC,k)));
  if(hits.length&&([...Q.q].length===1||!/[切反平上去入韻韵]$/.test(Q.q)))return hits
 }
 const ids=mcMatches(Q).ids;
 const extra=Q.h?[]:scan(M.g.length,i=>middleSets.rows[i].some(v=>low(v).includes(Q.a))?0:99);
 return uniq([...ids,...extra])
}
function displayCells(cells){
 return '<div class="acGrid">'+cells.map(([label,sys,items,tab])=>'<div class="acCell">'+
 '<div class="acLabel">'+(tab?'<small>'+e(tab)+'</small>':'')+e(label)+'</div>'+
 items.map(([value,f])=>{
 let sound=sys?demonstration(sys,value,(tab||'')+' '+label,f):'';
 return '<div class="acPron">'+raw(value)+sound+(sys&&!sound?minor('暂无录音'):!sys?minor('音位'):'')+'</div>'+
 (f?minor(e(f)):'')
 }).join('')+'</div>').join('')+'</div>'
}
function oldCard(i){
 const r=O.a[i],c=r[0],cols=allcol.filter(j=>r[j].length);
 const sys=PUBLIC?[3,7]:[1,2,3,4,7];
 const focus=sys.filter(j=>cols.includes(j)),others=cols.filter(j=>!focus.includes(j));
 const fields=js=>displayCells(js.map(j=>[selected[j-1],j,r[j].map((v,k)=>[v,oldFlag(r,j,k)]),j===7?'后汉':'']));
 const plays=focus.filter(j=>r[j].length===1).map(j=>[j,r[j][0],oldFlag(r,j,0)]);
 return '<article class="timeMatch"><div class="entryHeader">'+btn('ocdetail',e(c),'char han',i)+
 '<div class="acTop"><b>'+e(pinyin(c)||'上古拟音')+'</b>'+minor(cols.length+' 个来源栏 · '+r.slice(1).flat().length+' 个读项')+'</div>'+
 listenList(plays,c+' · 单读栏对听','对听单读栏')+btn('ocdetail','原表行号','plain',i)+'</div>'+fields(focus)+pbInline(c)+
 (others.length?details('其他来源栏 · '+others.length,fields(others),!focus.length):'')+'</article>'
}
function middleDisplay(i,choice=''){
 let r=M.g[i],values=middleSets.rows[i],cols=middleSets.columns,js=cols.map((z,j)=>j);
 if(choice)js=js.filter(j=>cols[j].period===choice);
 const cells=js.map(j=>[cols[j].name,j===6?null:'m'+j,[[values[j],'']],cols[j].period]);
 const seq=js.filter(j=>j!==6).map(j=>['m'+j,values[j],'',cols[j].period+' '+cols[j].name]);
 return '<article class="timeMatch"><div class="entryHeader">'+btn('mcdetail',e(r[7]||'□'),'char han',i)+
 '<div class="acTop"><b>'+e(r[4])+'</b>'+minor(e(mcNames[r[0]]+' #'+r[1]+' · '+(fqText(r)||r[6]||'无反切')))+'</div>'+
 listenList(seq,r[7]+' · '+r[4],'对听音值')+btn('mcdetail','原释','plain',i)+'</div>'+displayCells(cells)+
 (nearSets.notes[nearStart+i]?hint(e(nearSets.notes[nearStart+i])):'')+
 '<div class="chiprow">'+eraGo('late',r[7],'查看近古','plain')+jump('mc',r[7],'同小韵','plain',{group:r[0]+':'+r[1]})+'</div></article>'
}
function lateDisplay(i){
 const r=nearSets.rows[i],direct=r[0]<0,cols=nearSets.columns;
 const cells=cols.map((x,j)=>[x.name.split(' · ')[0],j<3?'n'+j:null,r[j+4].split(' / ').map(v=>[v,'']),j<3?'音值':'']);
 const seq=cells.slice(0,3).flatMap(([name,sys,items])=>items.map(([v])=>[sys,v,'',name]));
 return '<article class="timeMatch"><div class="entryHeader">'+qbtn(r[1])+'<div class="acTop">'+tag(direct?'整理表收字':'按中古地位推导',direct?'':'grey')+
 minor(e(direct?'《中原音韵》整理表 · 第 '+(i+1)+' 条':mcNames[M.g[r[0]][0]]+' #'+M.g[r[0]][1]+' · '+(r[3]||'无反切')))+'</div>'+
 listenList(seq,r[1]+' · 近古音值','对听音值')+(!direct?btn('mcdetail','查中古依据','plain',r[0]):'')+'</div>'+
 '<div class="placeDetail">'+(direct?'原表地位':'推导起点')+'　<b>'+e(r[2])+'</b></div>'+displayCells(cells)+
 (nearSets.notes[i]?hint('校注　'+e(nearSets.notes[i])):'')+'</article>'
}
function timeView(Q){
 const era=['old','mid','late'].includes(state.era)?state.era:'old';
 const isOld=era==='old',mid=era==='mid',near=era==='late';
 const heading=isOld?'上古与后汉':mid?'中古至北宋':'近古 · 元代中原音';
 const scope=['book','model'].includes(state.scope)?state.scope:'';
 const periods=uniq(middleSets.columns.map(c=>c.period));
 const period=periods.includes(state.period)?state.period:'';
 const books=near?lateMatches(Q,scope):null;
 let ids=isOld?ocMatches(Q):mid?midMatches(Q):books.ids;
 let pageSet=page(ids,isOld?'个字头':'条');
 if(isOld)fileOut('上古与后汉',['原字头',...allcol.map(j=>oldnames[j])],()=>mapped(ids,i=>[O.a[i][0],...allcol.map(j=>O.a[i][j].join(' / '))]));
 if(mid){
  const js=middleSets.columns.map((x,j)=>j).filter(j=>!period||middleSets.columns[j].period===period);
  fileOut('中古及北宋',['韵书','小韵','字头','地位','反切',...js.map(j=>middleSets.columns[j].period+' '+middleSets.columns[j].name),'校注'],()=>mapped(ids,i=>{let r=M.g[i];return [mcNames[r[0]],r[1],r[7],r[4],r[5],...js.map(j=>middleSets.rows[i][j]),nearSets.notes[nearStart+i]||'']}))
 }
 if(near)fileOut('近古中原音',['类型','行序','字头','原地位或推导起点','反切',...nearSets.columns.map(c=>c.name),'注释'],()=>mapped(ids,i=>[i<nearStart?'整理表':'模型',i+1,...nearSets.rows[i].slice(1),nearSets.notes[i]||'']));
 let controls=mid?sel('period','时期',[['','全部时期'],...periods.map(p=>[p,p])],period):
 near?sel('scope','材料',[['','整理表与推导'],['book','只看整理表收字'],['model','只看推导']],scope):
 jump('oc',Q.q,'按来源查拟音','plain')+pbChip(Q.q,'PBOC 文献上古音')+studyGo('trans',Q.q,'汉代音译','plain')+studyGo('gloss',Q.q,'东汉声训','plain');
 let body=isOld?para('各家方案在同一字头下并列。一个字可能兼有几个词义，横向读一行时要核对原注。后汉音单列。')+
 details('从晚商到南北朝 · 八组材料与年代',oldChronology()):
 mid?para('隋《切韵》（601 年）的三栏是平行方案。盛唐、中唐和北宋各用一套模型。北宋两栏分别显示表层音值与底层音位。')+hint('依《广韵》和王三的音韵地位逐条推导。三等、四等是韵图分类，不能直接换算成现代介音。'):
 para('先查周德清《中原音韵》（1324 年）整理表的收字，再看根据中古地位推导的可能读法。推导的 ʼ 表示古入声来源，不能读成喉塞音。')+
 hint('本次命中整理表 '+N(books.book)+' 条，推导 '+N(books.model)+' 条。音位栏保留原分析，只有音值栏配音。');
 const rows=pageSet.ids.map(i=>isOld?oldCard(i):mid?middleDisplay(i,period):lateDisplay(i)).join('');
 return pane(timeLinks(Q.q,era)+title(heading,N(ids.length)+(isOld?' 个字头':' 条'),favButton()+(ids.length?exBtn():'')+btn('erasources','方案来源','plain'),1)+
 '<div class="eraIntro">'+body+'<div class="chiprow">'+controls+listenGuide(era)+'</div></div>'+
 '<div class="timeLegend">点读为合成音段示意。多读时请按词义选取。'+btn('sourcesaudio','点读说明','plain')+'</div>'+
 (rows||empty(Q,'此栏没有对应项。可试繁体字，或改用音值片段。'))+pageSet.ctrl,'timePane')
}
