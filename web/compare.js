const nameL=l=>X.L[l][6]||X.L[l][2]||X.L[l][1];
const labelP=i=>X.P[i][5]||X.P[i][2]||X.P[i][1];
const nameS=i=>X.S[X.P[i][0]].name;
const aMark=r=>/remove|wrong|incorrect|should be replaced|待核/i.test(r[6]||'');
function buildForms(){
 if(index.form)return;
 index.form=F.map(rs=>rs.map(r=>low(r[1])+'\n'+low(r[2])+'\n'+fold((r[3]||'').replace(/\s/g,''))));
}
function conceptRank(Q,i,what=''){
 if(!Q.q)return 0;let p=X.P[i],z=index.P[i],a=Q.a;
 if(!what||what==='sense'){
  if(z[0]===a||z[1]===a||z[2]===a||(' '+z[3]+' ').includes(' '+a+' '))return 0;
  if(p[0]===0&&String(i+1)===a)return 0;
  if((p[3]&&p[3]===a.replace(/^c(?:id)?[:# ]?/,''))||p[0]===0&&a==='#'+(i+1)||z[4]===a)return 1;
  if(z[0].startsWith(a)||z[1].startsWith(a)||z[2].startsWith(a))return 2;
  if(z[0].includes(a)||z[1].includes(a)||z[2].includes(a)||z[3].includes(a))return 4;
 }
 return 99;
}
const isGroup=(pi,r)=>!!r[5]&&(X.P[pi][0]!==0||r[5]!=='0');
function compareResults(Q,s={},brief=false){
 if(!s.ci&&!s.cid&&(!s.mode||s.mode==='sense')&&/[,，、;；]/.test(Q.q)&&Q.q.split(/[,，、;；]/).filter(x=>x.trim()).length>1)return multiCompare(Q,s);

 let only=s.mode||'',byValue=!only||only==='form'||only==='char',src=s.src??'',include=s.ci===undefined&&!s.cid,where=s.lang?fold(s.lang).split(/[,，、;；|]+/).map(w=>w.trim()).filter(Boolean):[];
 let filterLang=where.length||s.lid!==undefined,filterRow=!!s.mark||!!s.cog||filterLang;
 let allowed=filterLang?index.L.map((n,i)=>s.lid!==undefined?i===+s.lid:where.some(w=>n.includes(w))):null;
 let pinrows=new Map(),ranks=new Map(),nrows=0;
 if(Q.q&&byValue&&include)buildForms();
 const allpi=s.ci!==undefined?[+s.ci].filter(i=>X.P[i]):s.cid?indices(byCid,s.cid):list(X.P.length);
 let orders=[];
 const a=Q.a.replace(/\s/g,'');
 for(let i of allpi){
  let p=X.P[i],rs=F[i];if(src!==''&&p[0]!==+src)continue;
  let rank=include?conceptRank(Q,i,only):0,requireMatch=rank===99;
  if(requireMatch&&!byValue&&only!=='lang'&&only!=='id'&&only!=='group')continue;
  let pick=null;
  if(requireMatch||filterRow){
   pick=[];
   for(let j=0;j<rs.length;j++){
    let r=rs[j],li=r[0];
    if(filterLang&&!allowed[li]||s.cog&&s.cog!==r[5]||s.mark==='group'&&!isGroup(i,r)||s.mark==='loan'&&!r[8]||s.mark==='nol'&&r[8]||s.mark==='han'&&!r[3]||s.mark==='note'&&!r[6]||s.mark==='ok'&&aMark(r))continue;
    if(requireMatch){
     if(only==='group'){if(r[5]!==Q.q)continue;rank=0}
     else if(only==='lang'){if(s.whole?!index.L[li].split('\n').includes(Q.a):!index.L[li].includes(Q.a))continue;rank=0}
     else if(only==='id'){if(s.whole?!(low(r[4])===Q.a||low(r[7])===Q.a):!low(r[4]+' '+r[7]).includes(Q.a))continue;rank=0}
     else{
      let str=index.form[i][j];
      if(only==='char'){if(!r[3]||!str.split('\n')[2]?.includes(a))continue}
      else if(!str.includes(Q.a)&&!(r[3]&&str.endsWith('\n'+a)))continue;
      let exact=('\n'+str+'\n').includes('\n'+Q.a+'\n')||str.endsWith('\n'+a);if(s.whole&&!exact)continue;
      rank=Math.min(rank,exact?1:6);
     }
    }
    pick.push(j)
   }
   if(!pick.length)continue;
   pinrows.set(i,pick);
  }
  if(rank>90)continue;
  if(s.whole&&rank>1)continue;
  ranks.set(i,rank);(orders[rank]||(orders[rank]=[])).push(i);nrows+=pick?pick.length:rs.length;
 }
 let ids=orders.flat();
 return {ids,pinrows,nrows,ranks,idx:i=>pinrows.get(i)||list(F[i].length)};
}
function cmpLang(li){
 let l=X.L[li];return btn('sample',e(nameL(li)),'titlebtn',li)+(l[6]&&l[2]!==l[6]?minor(e(l[2])):'')
}
function cmpForm(x,r,full=false){
 let v=r[1]||r[2],cl=aMark(r)?tag('原注存疑','warm'):'';
 return nat(v)+(r[3]?'　'+qbtn(r[3].replace(/\s/g,''),'plain han'):'')+(r[8]?' '+tag('标为借用','warm'):'')+(cl?' '+cl:'')+(full&&r[2]&&r[2]!==v?minor('整理形 '+raw(r[2])):'')
}
const cmpGroup=(i,r)=>isGroup(i,r)?tag(r[5],X.P[i][0]?'grey':''):none;
function compareHead(i,extra=true){
 let p=X.P[i],count=p[3]?indices(byCid,p[3]).length:0;
 return '<div class="line"><h3>'+jump('cmp',labelP(i),e(labelP(i)),'titlebtn',{ci:i,focus:1})+'　<span class="hint">'+e(p[2])+'</span></h3><div class="actions">'+
 (count>1?jump('cmp',labelP(i),'同编号 '+count+' 项','mini',{cid:p[3],focus:1}):'')+(extra?jump('cmp',labelP(i),'本表 '+F[i].length+' 条 '+icon('next'),'mini',{ci:i,focus:1}):'')+'</div></div>'+
 minor((p[0]===0?'教材第 '+(i+1)+' 项 · ':'')+e(nameS(i))+(p[3]?'　Concepticon '+e(p[3])+' · '+e(p[4]):'')+'　'+e(p[6]))
}
function sampleFew(i,idx,max=5){
 let prefs=[32,33,31,37,41,18,20,4],ranks=idx.slice();
 if(X.P[i][0]===0)ranks.sort((a,b)=>{let key=j=>prefs.includes(F[i][j][0])?prefs.indexOf(F[i][j][0]):100;return key(a)-key(b)});
 return ranks.slice(0,max);
}
function cmpCard(i,res,small=false){
 let ids=res.idx(i),show=sampleFew(i,ids,small?4:5),p=X.P[i],rs=F[i];
 return '<article class="cardrow">'+compareHead(i)+'<div class="samples">'+show.map(j=>{let r=rs[j];return btn('form',e(nameL(r[0]))+' '+cmpFormPlain(r,i),'sample',i+':'+j)}).join('')+'</div>'+
 (ids.length!==rs.length?minor('当前匹配 '+N(ids.length)+' 条，展开可查看这个义项在原表中的全部记录。'):'')+'</article>'
}
function cmpFormPlain(r,pi){return nat((pi!=null&&X.P[pi][0]!==0&&r[2])?r[2]:r[1]||r[2])+(r[3]?' '+e(r[3]):'')+(aMark(r)?' '+tag('注','warm'):'')}
function cmpRows(listing,mini=false){
 return table(mini?['样本','词形','分组','出处']:['义项 / 资料','样本','原词形 / 整理形','表内分组','记录'],listing.map(([i,j])=>{
  let p=X.P[i],r=F[i][j],li=r[0];
  let a=[cmpLang(li),cmpForm(i,r,!mini),cmpGroup(i,r),btn('form',r[6]?'原注与出处':'详情','plain',i+':'+j)];
  if(!mini)a.unshift(jump('cmp',labelP(i),e(labelP(i)),'titlebtn',{ci:i,focus:1})+minor(e(p[2]))+minor(e(nameS(i))));
  return a
 }),'stacky compare')
}
function cmpOptions(){
 return sel('src','词表',[['','全部 '+C.sources+' 份'],...X.S.map((s,i)=>[i,s.name+' · '+N(s.nForms)])],state.src)+
 sel('mode','搜索',[['','义项与词形'],['sense','义项 / 编号'],['form','仅反查词形'],['char','原字栏'],['lang','样本名 / 代码'],['id','记录号 / 出处'],['group','表内分组号']],state.mode)+
 field('lang','样本','如 拉萨,古藏,古缅')+sel('mark','筛选',[['','全部记录'],['group','有比较组'],['loan','标为借用'],['nol','排除已标借用'],['han','有原字'],['note','有注释'],['ok','隐藏部分疑项']],state.mark)+check('whole','只看整项',state.whole);
}
const fHeaders=['来源','版本','义项 ID','中文检索词','中文来源','英文义','Concepticon ID','Concepticon 名','样本名','原样本名','样本 ID','Glottocode','ISO','原词形','整理形','原字','表内分组','借用标志','注释','来源键','记录 ID'];
function fCsv(i,j){
 let r=F[i][j],p=X.P[i],s=X.S[p[0]],l=X.L[r[0]];
 return [s.name,s.version,p[1],labelP(i),p[6],p[2],p[3],p[4],l[6],l[2],l[1],l[3],l[4],r[1],r[2]||r[1],r[3],r[5],p[0]===0?(r[8]?'true':'false'):'',r[6],r[7],r[4]]
}
function relatedVoices(Q){
 if(!D||!Q.q||!voices||!Q.hanOnly&&!Q.p)return '';
 if(!index.spoken)index.spoken=D.rows.filter(r=>Object.hasOwn(voices.other,r[0]+'|'+r[1]));
 let rows=[],seen=new Set();
 for(const r of index.spoken){
  const id=r[0]+'|'+r[1];
  if(seen.has(id)||![r[3],r[4]].some(v=>v.split(/[；;•，,、/]/).some(part=>fold(part)===Q.a)))continue;
  seen.add(id);
  rows.push(fieldSound(r[0],r[1],dName(r[0])+' · '+r[1]));
  if(rows.length>=4)break
 }
 if(!rows.length)return '';
 return '<div class="relatedVoices">'+hint('双语词典里义项相同的真人录音。录音者与下表的调查样本可能不同。')+'<div class="chiprow">'+rows.join('')+jump('dic',Q.q,'查录音词条','plain',{heard:1})+'</div></div>'
}
function cmpView(Q){
 if(state.view==='matrix')return matrixView(Q);
 if(state.view==='course')return courseView();
 let res=compareResults(Q,state),ids=res.ids,pin=state.ci!==undefined?X.P[+state.ci]:null,cid=state.cid||'';
 let asRows=!!(state.focus||state.view==='rows'||pin||state.cog||cid||state.lid!==undefined);
 let view=asRows?ids.flatMap(i=>res.idx(i).map(j=>[i,j])):ids;
 let p=page(view,asRows?'条记录':'个义项');
 let opts=cmpOptions();index.firstSrc=pin?pin[0]:X.P[ids[0]]?.[0]??0;index.formMode=!!(!state.mode&&ids.length&&conceptRank(Q,ids[0])===99);
 let row=toggle('view','','按义项',!asRows)+toggle('view','rows','逐条看',asRows)+toggle('view','matrix','样本并排',false)+jump('cmp','','教材练习','sub',{view:'course',unit:'a'});
 let detail='';
 if(pin){
  let i=+state.ci;detail='<article class="cardrow cfirst">'+compareHead(i,false)+'<div class="chiprow" style="margin-top:10px">'+jump('cmp',Q.q||labelP(i),'← 查看全部匹配')+btn('csource','词表说明','chip',pin[0])+jump('dic',labelP(i),'查双语词典')+(PUBLIC?'':jump('root',labelP(i),'查词根索引'))+'</div></article>';
  if(i<250&&O){let sag=O.sag.filter(x=>+x[0]===i+1);if(sag.length)detail+='<div class="cardrow compact">'+details('对读 Sagart 与 Ma 的上古词表',sagBox(sag))+'</div>'}
 }else if(cid)detail='<div class="cardrow cfirst">'+tag('Concepticon '+cid)+'　'+e(X.P[ids[0]]?.[4]||'')+'　'+jump('cmp',Q.q,'返回关键词','plain')+hint('下面各表共用此概念编号。仍需核对义项范围和语言样本，同一材料可能被多次采用。')+'</div>';
 if(state.lid!==undefined&&X.L[+state.lid])detail+='<div class="note">样本限定为 '+em(nameL(+state.lid))+'　'+btn('set','解除限定','plain','lid=')+'</div>';
 if(state.cog)detail+='<div class="note">当前表内分组 '+em(state.cog)+'　'+btn('set','解除限定','plain','cog=')+'</div>';
 let count=N(ids.length)+' 个来源内义项 · '+N(res.nrows)+' 条词形';
 fileOut('跨语对照',fHeaders,function*(){for(let i of ids)for(let j of res.idx(i))yield fCsv(i,j)});
 return pane(title('跨语对照',count,sectionActions(p.n),1)+panescope(opts)+relatedVoices(Q)+
 '<div class="bar options"><div class="tabs">'+row+'</div>'+btn('samples','浏览 '+C.samples+' 个样本','plain')+'</div>'+detail+
 '<div class="noproof">分组编号只在各自词表和分析方法内有效。义项相同可以用来找材料，同源关系还要检验成组的语音对应。</div>'+
 (p.n?(asRows?cmpRows(p.ids):p.ids.map(i=>cmpCard(i,res)).join(''))+p.ctrl:empty(Q,'可换用近义词、英文词义，或检查样本和词表筛选。若想查日常词语，可转到双语词典。'))+
 chapterLinks()+foot('同一义项下的不同说法分别计数。原表中词形与整理形不同时会分列。来源字串、原注、参考文献键及表内分组请点“详情”。'))
}
function matrixView(Q){
 let src=X.S[+state.src]?+state.src:0,ls=list(X.L.length).filter(i=>X.L[i][0]===src);
 let chosen=state.picks?uniq(state.picks.split(',').map(Number)).filter(i=>ls.includes(i)).slice(0,8):[];
 if(!chosen.length)chosen=src===0?[32,33,31,37,41]:ls.slice(0,5);
 let res=compareResults(Q,{src:String(src),mode:state.mode||'sense',whole:state.whole}),p=page(res.ids,'个义项');
 const row=i=>[labelP(i),X.P[i][2],...chosen.map(li=>F[i].filter(r=>r[0]===li).map(r=>(src!==0&&r[2]?r[2]:r[1]||r[2])+(r[3]?' '+r[3]:'')+(r[8]?'〔借用〕':'')).join(' / ')),X.S[src].name,X.S[src].version,X.P[i][1],X.P[i][3],X.S[src].url];
 fileOut('样本并排_'+X.S[src].id,['中文检索词','英文义',...chosen.map(nameL),'来源','版本','义项 ID','Concepticon ID','来源网址'],()=>mapped(res.ids,row));
 let controls=sel('src','词表',X.S.map((s,i)=>[i,s.name]),src)+sel('mode','搜索',[['sense','按义项'],['form','按词形定位义项']],state.mode||'sense')+check('whole','只看整项',state.whole)+btn('pickLang','自选样本 · '+chosen.length+'/8','btn',src+':'+chosen.join(','))+toggle('picks','','恢复推荐',false,'plain');
 return pane(title('样本并排',N(res.ids.length)+' 项 · '+e(X.S[src].name),sectionActions(p.n),1)+panescope(controls)+
 '<div class="bar options"><div class="tabs">'+toggle('view','','按义项')+toggle('view','rows','逐条看')+toggle('view','matrix','样本并排',true)+jump('cmp','','教材练习','sub',{view:'course',unit:'a'})+'</div>'+hint('同一格可有多个说法。教材表显示原词形，扩展表优先显示整理形。点词形查看原记录。')+'</div>'+
 (p.n?table(['义项',...chosen.map(i=>e(nameL(i)))],p.ids.map(i=>[jump('cmp',labelP(i),e(labelP(i)),'titlebtn',{ci:i,focus:1})+minor(e(X.P[i][2])),...chosen.map(li=>F[i].map((r,j)=>r[0]===li?'<div>'+btn('form',cmpFormPlain(r,i),'titlebtn',i+':'+j)+'</div>':'').join(''))]),'oc matrix')+p.ctrl:empty(Q,'当前词表没有相应的义项。请换到其他词表，或直接清空搜索框查看整张比较表。'))+
 foot('各表使用自己的问题清单，样本并排限于同一词表。跨表对读请点义项旁的“同编号”。横线表示这个格子没有词形记录。'))
}
function pickLang(v){
 let [src,ls]=v.split(':'),arr=ls.split(',').map(Number);
 let html='<div class="actions">'+btn('applyLang','应用所选样本','btn primary')+btn('clearLang','清空勾选','btn')+hint('选 1 至 8 个，将按勾选顺序排列。')+'</div>';
 html+='<div id="checklist" class="picklist" data-order="'+e(ls)+'">'+X.L.map((r,i)=>r[0]===+src?'<label><input type="checkbox" data-lang="'+i+'"'+(arr.includes(i)?' checked':'')+'>'+e(nameL(i))+(r[6]?minor(e(r[2])):'')+'</label>':'').join('')+'</div>';
 modal('样本并排 · '+X.S[src].name,html)
}
function openSamples(){
 let html=hint('点样本名查看该样本的所有记录。地点名、历史层次和现代语言按资料原表分列。')+X.S.map((s,i)=>details(e(s.name)+' · '+s.nLanguages+' 个样本','<div class="chiprow">'+X.L.map((r,li)=>r[0]===i?jump('cmp','',e(nameL(li)),'chip',{lid:li,view:'rows'}):'').join('')+'</div>',i===0)).join('');
 modal('按样本浏览','<div class="ref">'+html+'</div>');
}
async function sampleDetail(li){
 await init('cmp');let l=X.L[li];return [nameL(li),kv('样本名',e(l[2]))+kv('原表 ID',e(l[1]))+kv('表内分类',e(l[5]))+kv('Glottocode',l[3]?url('https://glottolog.org/resource/languoid/id/'+l[3],l[3]):'')+kv('ISO 639-3',e(l[4]))+
 kv('资料',btn('csource',e(X.S[l[0]].name),'plain',l[0]))+'<div class="chiprow" style="margin-top:15px">'+jump('cmp','', '浏览这个样本的词形','btn primary',{lid:li,view:'rows'})+jump('cmp','', '与其他样本并排','btn',{view:'matrix',src:l[0],picks:li})+'</div>'];
}
async function formDetail(v){
 await init('forms');let [i,j]=v.split(':').map(Number),p=X.P[i],r=F[i][j],l=X.L[r[0]],s=X.S[p[0]];
 let html='<div class="line"><h2 class="hword">'+nat(r[1]||r[2])+'</h2>'+copyBtn(r[1]||r[2])+'</div>'+
 (aMark(r)?'<div class="noproof">原注含更正、移除或存疑提示。引用时请先读下方原注。</div>':'')+
 group('词形记录',kv('样本',cmpLang(r[0]))+kv('原表词形',nat(r[1]),true)+kv('整理形',nat(r[2]||r[1]))+kv('原字记录',r[3]?nat(r[3])+'　'+jump('all',r[3].replace(/\s/g,''),'全库反查','plain'):'')+kv('表内分组',isGroup(i,r)?cmpGroup(i,r)+'　'+jump('cmp','','查本表此分组','plain',{src:p[0],cog:r[5],view:'rows'}):'未标组')+kv('借用标记',p[0]===0?(r[8]?'原表标为借用':'原表未标为借用'):'')+kv('原注',e(r[6]))+kv('来源键',e(r[7]))+kv('行 ID',e(r[4])))+
 group('义项与出处',kv('原义与检索词',e(p[2]+' · '+p[5])+minor(e(p[6])))+kv('检索别称',p[7]?e(uniq(p[7].split(' ')).join(' ')):'')+kv('原义项 ID',e(p[1]))+kv('Concepticon',p[3]?url('https://concepticon.clld.org/parameters/'+p[3],p[3]+' '+p[4]):'')+kv('词表',btn('csource',e(s.name),'plain',p[0]))+hint(e(s.note||'')))+
 '<div class="chiprow">'+jump('cmp',labelP(i),'本表全部样本','btn',{ci:i,focus:1})+jump('cmp',r[1]||r[2],'反查这个词形','btn',{mode:'form'})+jump('dic',labelP(i),'查双语词典','btn')+(p[3]?jump('cmp',labelP(i),'跨表同编号','btn',{cid:p[3],focus:1}):'')+'</div>';
 return [nameL(r[0])+' · '+labelP(i),html]
}
