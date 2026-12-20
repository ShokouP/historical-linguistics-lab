function pscore(v,Q,exact=false){
 if(!v||!Q.p)return 99;
 return Math.min(...v.split(/[\s,\/]+/).map(s=>{let z=Q.tone?tones(s):py(s),q=Q.tone||Q.p;return z===q?0:(!exact&&z.startsWith(q)?3:99)}));
}
function orderHead(ids,Q,fn){
 if(Q.hanOnly&&Q.ch.size>1)ids.sort((i,j)=>{let get=x=>x===Q.q?-1:Q.ch.has(x)?Q.ch.get(x):1e5;return get(fn(i))-get(fn(j))});
 return ids;
}
const cleanOC=v=>v.normalize('NFC').replace(/^\*/,'').replace(/❓\uFE0F?$/,'').trim();
const hitOC=(v,q,ex=false)=>ex?!!cleanOC(q)&&cleanOC(v)===cleanOC(q):low(v).includes(low(q));
function authorHit(j,Q,s){
 let r=O.auth[j];if(s.kind==='bsoc')return hitOC(s.exact?r[4].split(/\s/)[0]:r[4],Q.q,!!s.exact);
 return exactPart(low(r[5]),Q.a)<90;
}
function ocExtras(r,cols,Q,s){
 if(!Q.q||Q.h||Q.code)return [];
 let hit=[];
 if(!s.kind||s.kind==='sound')for(let j of allcol){
  if(cols.includes(j)||s.column&&+s.column!==j)continue;
  for(let v of r[j])if(hitOC(v,Q.q,!!s.exact))hit.push([oldnames[j],v])
 }
 if(!s.kind||s.kind==='gloss'||s.kind==='bsoc'){
  for(let j of indices(byAuth,r[0]))if(authorHit(j,Q,s))hit.push([s.kind==='bsoc'?'白沙作者表':'白沙英义',O.auth[j][s.kind==='bsoc'?4:5]])
 }
 return hit;
}
function ocMatches(Q,s={}){
 let exact=s.exact,source=+s.column||0,kind=s.kind||'',ids;
 if(!Q.hanOnly&&!index.oc){index.oc=O.a.map(r=>low(r.slice(1).flat().join('\n')));index.au=O.a.map(r=>low(indices(byAuth,r[0]).map(i=>O.auth[i][5]).join('\n')))}
 ids=scan(O.a.length,i=>{
  let r=O.a[i],c=r[0];
  if(((PUBLIC?s.pair:s.four)&&!basics.every(x=>r[x].length))||(source&&!r[source]?.length))return 99;
  if(!Q.q)return 0;
  if(!kind||kind==='char'){
   if(c===Q.q)return 0;if(!exact&&!Q.code&&Q.ch.has(c))return 1;
   if(!exact&&Q.h&&c.length>1&&fold(c).includes(Q.a))return 3;
   if(Q.hanOnly||kind==='char'||Q.code)return 99;
  }
  if(!kind||kind==='sound'){
   let text=source?low(r[source].join('\n')):index.oc?.[i]||'';
   if(exact){
    let term=cleanOC(Q.q);if(term&&(source?r[source]:r.slice(1).flat()).some(f=>cleanOC(f)===term))return 0;
   }else if(text.includes(Q.a)){let eq=('\n'+text+'\n').includes('\n'+Q.a+'\n')||('\n'+text+'\n').includes('\n*'+Q.a+'\n');if(eq)return 0;if(!exact)return 5}
  }
  if((!kind||kind==='py')&&Q.p){
   let hr=H[byH.get(c)];if(hr&&pscore(hr[1]+' '+hr[12],Q,true)===0)return 1;
  }
  if((!kind||kind==='gloss')&&index.au?.[i]?.includes(Q.a))return exactPart(index.au[i],Q.a);
  if(kind==='bsoc'&&indices(byAuth,c).some(j=>authorHit(j,Q,s)))return 0;
  return 99;
 });
 return orderHead(ids,Q,i=>O.a[i][0]);
}
function rcell(r,j,compact=false){
 let flags=O.flag[r[0]]||[];
 return r[j].map((v,k)=>{let f=flags.filter(x=>x[0]===j&&x[1]===k).map(x=>x[2]).join('；');
 let note=(state.t==='oc'||state.t==='all')&&(!state.kind||state.kind==='sound')&&(!state.column||+state.column===j)&&state.q&&!isHan(state.q)&&hitOC(v,state.q,!!state.exact)?' found':'';
 return '<div class="reading'+note+'">'+raw(v)+oldSound(j,v,f)+(f?'<span class="warn" title="'+e(f)+'">注</span>':'')+'</div>'}).join('')||none
}
function displayPy(c,Q,kind){
 let b=H[byH.get(c)];if(!b)return '';let all=uniq((b[1]+' '+b[12]).trim().split(/\s+/).filter(Boolean));
 if(Q.p&&(!kind||kind==='py')){let yes=all.filter(z=>pscore(z,Q,true)===0);if(yes.length)return yes.join(' / ')}
 return all.length>1?all.join(' / '):all[0]||'';
}
function ocTable(ids,cols=basics){
 let Q=ask(state.q),show=(state.t==='oc'||state.t==='all')&&Q.q&&!Q.h;
 let extra=ids.map(i=>show?ocExtras(O.a[i],cols,Q,state):[]),any=extra.some(x=>x.length>0);
 return table(['字头',...(any?['其他命中项']:[]),...cols.map(i=>selected[i-1])],ids.map((i,k)=>{let r=O.a[i];return [btn('ocdetail',e(r[0]),'char han',i,'逐条核查 · '+r[0])+'<div class="pron">'+e(displayPy(r[0],Q,state.kind)||([...r[0]].length===1?cp(r[0]):''))+'</div>',...(any?[extra[k].map(x=>minor(e(x[0]))+raw(x[1])).join('')]:[]),...cols.map(j=>rcell(r,j))]}),'oc soundTable');
}
const ocCross=(c)=>'<div class="chiprow">'+jump('all',c,'查全库')+pbChip(c,'文献上古音')+jump('mc',c,'中古韵书')+jump('hz',c,'汉字')+jump('word',c,'查词语')+jump('cmp',c,'跨语对照')+'</div>';
function missing(Q,ids,fn){
 if(!Q.hanOnly||Q.chars.length<2)return '';if(state.t==='oc'&&state.exact)return '<div class="note">当前按整串字头匹配。取消精确选项即可逐字检索。</div>';
 let set=new Set(ids.map(fn)),no=Q.chars.filter(c=>![c,...alt(c)].some(x=>set.has(x)));
 return '<div class="note">按输入顺序逐字查找，重字只列一次。'+(no.length?'当前范围未命中 '+no.map(x=>qbtn(x,'plain')).join('、')+'。':'')+'</div>';
}
function ocView(Q){
 let ids=ocMatches(Q,state),p=page(ids,'个字头');
 let cols=state.cols?uniq(state.cols.split(',').map(Number).filter(i=>allcol.includes(i))):basics.slice();
 if(!cols.length)cols=basics.slice();if(+state.column&&allcol.includes(+state.column)&&!cols.includes(+state.column))cols.push(+state.column);
 let controls=sel('kind','检索范围',[['','自动识别'],['char','字头 / 逐字'],['sound','拟音片段'],['py','现代拼音'],...(PUBLIC?[]:[['gloss','白沙英文义'],['bsoc','白沙作者表拟音']])],state.kind)+sel('column','限定来源',[['',PUBLIC?'上古与后汉':'全部 12 栏'],...allcol.map(i=>[i,oldnames[i]+' · '+N(C.columns[i-1])])],state.column)+(PUBLIC?check('pair','仅看两期均收',state.pair):check('four','仅看四家齐全',state.four))+check('exact','精确字头或音形（区分大小写）',state.exact);
 let withcols=PUBLIC?'':'<div class="checks">'+toggle('cols','','常用四家',cols.join()==='1,2,3,4')+toggle('cols',allcol.join(),'全部 12 栏',cols.length===12)+toggle('cols','3,7,8','许氏各表',cols.join()==='3,7,8')+toggle('cols','5,6,4','李方桂与白氏两版',cols.join()==='5,6,4')+details('自选列 · '+cols.length,'<div class="checks checkset">'+allcol.map(i=>'<label><input type="checkbox" data-col="'+i+'"'+(cols.includes(i)?' checked':'')+'>'+e(oldnames[i])+'</label>').join('')+'</div>',!!state.open)+'</div>';
 let context={...state};fileOut('历代拟音',['原字头','现代拼音提示','其他命中项',...cols.map(i=>oldnames[i]),'标注'],()=>mapped(ids,i=>{let r=O.a[i];return [r[0],displayPy(r[0],Q,context.kind),ocExtras(r,cols,Q,context).map(x=>x.join(' ')).join(' / '),...cols.map(j=>r[j].join(' / ')),(O.flag[r[0]]||[]).filter(f=>cols.includes(f[0])).map(f=>oldnames[f[0]]+' '+(f[1]+1)+' '+f[2]).join(' | ')]}));
 return pane(timeLinks(Q.q,'old')+pbChip(Q.q,'PBOC · 文献上古音与考释')+title('上古与后汉拟音',N(p.n)+' 个字头 · 全表 '+N(C.old),sectionActions(p.n),1)+panescope(controls)+
 (withcols?'<div class="bar options">'+withcols+'</div>':'')+(state.kind==='bsoc'?'<div class="note">显示作者表原拟音与补注。精确模式按原栏首个拟式查找，旁边的白沙简表可能与作者表有别。</div>':'')+missing(Q,ids,i=>O.a[i][0])+
 (p.n?ocTable(p.ids,cols)+p.ctrl:empty(Q))+foot(PUBLIC?'点字头核对许思莱两表的原行号。精确查拟音可省去星号，英文字母区分大小写。横线表示本栏未收。各栏的多读按原表顺序排列，同一行中的读法不一定对应同一词义。':'点字头看全部资料、原书索引与标注。拟音默认检索 12 栏，白沙作者表的补充读法可切换字段另查。精确查音形时可省星号和末尾的 ❓，字母大小写有别。横线只表示本栏未收。各栏多读按原表次序排列，横向同一行未必对应同一词义。')+
 (cols.length>4?foot('表格可横向滚动。后汉音与上古音分期不同，许氏混编、许氏原表和斯氏两栏之间有重复材料。'):''));
}
function sagBox(rows){
 return rows.map(r=>'<div class="entry">'+tag('教材 #'+r[0])+' '+e(r[1])+'　'+e(r[2])+' '+raw(r[3]||'—')+(r[4]?hint(e(r[4])):'')+minor('Sagart 与 Ma 2020 · PDF 第 '+r[5]+' 页　'+jump('cmp','', '定位此概念','plain',{ci:r[0]-1,focus:1}))+'</div>').join('')
}
async function oldDetail(i){
 await init('pboc');let [L,S]=await Promise.all([load('line'),load('oldsource')]),r=O.a[i],c=r[0],flags=O.flag[c]||[],lines=L[c]||[];
 let rows=allcol.filter(j=>r[j].length).map(j=>[e(oldnames[j]),r[j].map((v,k)=>{let f=flags.filter(x=>x[0]===j&&x[1]===k).map(x=>x[2]).join('；');
 return '<div class="entry">'+raw(v)+oldSound(j,v,f)+' '+btn('copy',icon('copy'),'plain',v,'复制拟音')+(f?'<div class="hint rust">'+e(f)+'</div>':'')+
 minor('原表行 '+lines.filter(x=>x[0]===j&&x[1]===k).map(x=>x[2]).join('、'))+'</div>'}).join(''),url(S[j].url,S[j].file)+minor(e(S[j].version))]);
 let au=indices(byAuth,c),sa=indices(bySag,c);
 let html=ocCross(c)+timeLinks(c)+pbLinks(c)+group('各栏读法与原文件位置',table(['来源','拟音与行号','转录版本'],rows));
 if(au.length)html+=group('白一平、沙加尔作者表 · '+au.length+' 条',hint('作者表保留词义、补注与改拟。上方的简表另据 RIME 转录。')+au.map(i=>{let a=O.auth[i];return '<div class="sourcebox"><b>'+e(a[1]||c)+'</b>　'+raw(a[4])+oldSound(4,a[4])+'　'+e(a[5])+kv('中古音',raw(a[2]+' '+a[3]))+kv('书目索引',e('GSR '+a[6]+'　《汉语大字典》'+a[7]))+kv('作者表',url('https://sites.lsa.umich.edu/ocbaxtersagart/','2015-10-13 表')+' 第 '+(i+2)+' 行　'+e(a[10]))+'</div>'}).join(''));
 if(sa.length)html+=group('250 词表里的上古形式',sagBox(sa.map(i=>O.sag[i])));
 html+=group('核查提示',hint('字形相同也可能分属几个词。形式前的星号表示拟测，方括号、圆括号和字母的含义须查各家说明。')+infoBtn('oc'));
 return ['拟音详查 · '+c,html]
}
const mcNames=['广韵','王三'];
function mcKeys(){if(index.mc)return;
 index.mc=M.g.map(r=>[fold(r[5]).replace(/[切反]$/,''),fold(r[4]),fold(r[3]),low(r[17]||'')]);index.ml=M.m.map(r=>joinKey(r,[1,2,3]));
}
function mcMatches(Q,s={}){
 let part=s.book||'',field=s.what||'',m=part==='ml'?'m':part==='yj'?'y':part==='jia'?'y2':'g',ids;
 if(s.group)return {m:'g',ids:indices(byGroup,s.group)};
 if(!Q.q){ids=m==='g'?(part==='0'||part==='1'?scan(M.g.length,i=>M.g[i][0]===+part?0:99):list(M.g.length)):list(M[m].length);return {m,ids}}
 if(m==='y'||m==='y2'||m==='m'){
  if(m==='m')mcKeys();ids=scan(M[m].length,i=>{let r=M[m][i];if(Q.ch.has(r[0])||r[0]===Q.q)return 0;
   if(m==='m')return low(r[1])===Q.a?0:Q.fq&&index.ml[i].includes(Q.fq)?2:99;
   return r[1]===Q.a?2:99});return {m,ids:orderHead(ids,Q,i=>M[m][i][0])}
 }
 let readFq=Q.hanOnly&&Q.chars.length>=2&&/[切反]$/.test(Q.q),yun=Q.hanOnly&&Q.chars.length>=2&&/[韻韵]$/.test(Q.q);
 let head=!field&&!readFq&&!yun,canChar=field==='head'||head;
 if((!field||field==='head')&&Q.hanOnly&&Q.chars.length===1){
  ids=uniq([...Q.ch.keys()].flatMap(c=>indices(byMC,c))).filter(i=>!part||M.g[i][0]===Number(part));return {m,ids};
 }
 mcKeys();
 if(field==='def'&&!index.mcdef)index.mcdef=M.g.map(r=>fold(r[9]));
 let ml=(!part&&!field&&!Q.h)?new Set(M.m.map((r,j)=>low(r[1]).includes(Q.a)?j:null).filter(x=>x!=null)):null;
 let canCombo=!field&&Q.h&&Q.chars.length>1&&index.mc.some((z,i)=>(!part||M.g[i][0]===Number(part))&&(z[0]===Q.fq||z[1]===Q.a||z[2]===Q.a.replace(/韵$/,'')));
 ids=scan(M.g.length,i=>{
  let r=M.g[i],z=index.mc[i];if(part&&r[0]!==Number(part))return 99;
  if(canChar&&r[7]===Q.q)return 0;
  if(!field||field==='fq'){
   if(z[0]===Q.fq&&Q.fq)return 1;if(field==='fq'&&z[0].includes(Q.fq)&&Q.fq)return 3;
  }
  if(!field||field==='place'){if(z[1]===Q.a)return 1;if(field==='place'&&z[1].includes(Q.a))return 3}
  if((field==='rh'||yun)&&z[2]===Q.a.replace(/韵$/,''))return 1;
  if(field==='def')return index.mcdef[i].includes(Q.a)?4:99;
  if(field==='no')return r[1]===Q.q?0:99;
  if(!field&&!Q.h&&(z[3].includes(Q.a)||ml?.has(r.ml)))return 2;
  return canChar&&!canCombo&&Q.ch.has(r[7])?3:99;
 });
 return {m,ids:orderHead(ids,Q,i=>M.g[i][7])};
}
const fqText=r=>r[5]?r[5]+(r[0]||/[切反]$/.test(r[5])?'':'切'):r[6]||'';
function mcSpelling(r){
 if(r[0]===1)return r[17]||'';
 return r.ml>=0?M.m[r.ml][1]:''
}
function mcTable(ids,short=false){
 let headers=['字头','韵书与小韵','反切 / 直音','音韵地位','转写'];if(!short)headers.push('原注摘录');
 return table(headers,ids.map(i=>{let r=M.g[i],sy=mcSpelling(r);
 let a=[btn('mcdetail',e(r[7]),'char han',i,'释义与同小韵字')+demonstration('m2',middleSets.rows[i][2],'中古 · 潘悟云'),jump('mc',r[7],mcNames[r[0]]+' #'+e(r[1]),'plain',{group:r[0]+':'+r[1]})+minor('韵目 '+e(r[3])),r[5]?jump('mc',fqText(r),e(fqText(r)),'plain',{what:'fq'}):e(r[6]),jump('mc',r[4],e(r[4]),'plain',{what:'place'}),sy?raw(sy)+minor(r[0]?'切韵拼音':'PHONO-ML'):none];if(!short)a.push('<div class="extract">'+e(clip(r[9],42)||'—')+'</div>'+btn('mcdetail','查看详情','plain',i));return a
 }),'stacky mc');
}
function mcView(Q){
 let z=mcMatches(Q,state),ids=z.ids,p=page(ids),m=z.m;
 let scope=sel('book','材料',[['','两部韵书'],['0','《广韵》'],['1','王三'],['ml','PHONO-ML 中古转写'],['yj','《韵镜》古逸丛书本'],['jia','《韵镜》嘉吉本 · 残表']],state.book)+
 (m==='g'?sel('what','检索字段',[['','自动识别'],['head','按字头 / 逐字'],['fq','反切上下字'],['place','音韵地位片段'],['rh','韵目'],['no','小韵号'],['def','释义原文']],state.what):hint(m==='m'?'输入字头、反切、转写或六元组。':'输入字头或转号。'));
 let listTable='';
 if(m==='g'){
  listTable=p.n?mcTable(p.ids):'';
  fileOut('中古韵书',['韵书','字头','小韵','序号','韵目','音韵地位','反切','直音','转写','转写来源','PHONO-ML 参考号','字头说明','释义','释义参照','页号','行号'],()=>mapped(ids,i=>{let r=M.g[i];return [mcNames[r[0]],r[7],r[1],r[2],r[3],r[4],r[5],r[6],mcSpelling(r),r[0]?'切韵拼音':r.ml>=0?'PHONO-ML':'',r.ml>=0?M.m[r.ml][4]:'',r[8],r[9],r[10],r[13],r[14]]}));
 }else{
  let h=m==='m'?['字头','转写','反切','六元组','参考号']:['字头','转号','上位','右位'];
  listTable=table(h,p.ids.map(i=>{let r=M[m][i];return [qbtn(r[0]),...r.slice(1).map(v=>raw(v))]})); fileOut(m==='m'?'中古转写':'韵镜',h,()=>mapped(ids,i=>M[m][i]));
 }
 let gr=state.group&&ids.length?M.g[ids[0]]:null;
 return pane(timeLinks(Q.q,'mid')+title(gr?'同小韵 · '+mcNames[gr[0]]+' '+e(gr[7])+' #'+e(gr[1]):m==='m'?'PHONO-ML 中古转写':m==='y'?'韵镜 · 古逸丛书本':m==='y2'?'韵镜 · 嘉吉本（未完）':'中古韵书',N(p.n)+' 条',sectionActions(p.n),1)+panescope(scope)+
 (gr?'<div class="note">'+jump('mc',state.q,'← 返回字头检索','plain')+'　小韵首字和次序按所选韵书排列。</div>':'')+
 (p.n?listTable+p.ctrl:empty(Q))+foot('点字头看原文，点小韵号看同音小组，点反切或音韵地位可反查。王三为王仁昫《刊谬补缺切韵》第三种本。两部韵书的编号独立。')+
 foot('《广韵》按字头、反切、声母及声调匹配 PHONO-ML，仅连入唯一结果。两表编号独立。王三取原数据切韵拼音。两种转写按各自规则读。'));
}
async function mcDetail(i){
 await init('time');let r=M.g[i],c=r[7],g=r[0]+':'+r[1],sib=indices(byGroup,g),ml=indices(byML,c),y=indices(byY,c);
 let html='<div class="chiprow">'+qbtn(c)+jump('oc',c,'对照上古音')+jump('mc',c,'全部中古读音')+jump('mc',c,'同小韵 '+N(sib.length)+' 字次','chip',{group:g})+'</div>'+
 group('中古音值示意 · 潘悟云',raw(middleSets.rows[i][2])+demonstration('m2',middleSets.rows[i][2],'中古 · 潘悟云')+eraGo('mid',c,'对照七栏','plain'))+group('原表记录',kv('书名与编号',e(mcNames[r[0]]+' · 小韵 '+r[1]+' · 序号 '+r[2]))+kv('韵目',jump('mc',r[3],e(r[3]),'plain',{what:'rh'}))+kv('音韵地位',jump('mc',r[4],e(r[4]),'plain',{what:'place'}))+kv('反切 / 直音',e(fqText(r)),true)+kv('转写',raw(mcSpelling(r)||'—'))+kv('字头说明',e(r[8]))+kv('释义',e(r[9]),true)+kv('释义参照',e(r[10]))+(r[0]?kv('底本位置',e('第 '+r[13]+' 页，第 '+r[14]+' 行，第 '+r[15]+' 字'))+kv('铃木编号',e(r[11]+' / '+r[12])):''));
 let ids=r[0]?[]:indices(byFQ,r[1]);
 if(r[0]&&M.wf[r[1]]!=null){
  let v=M.wfs[M.wf[r[1]]];
  html+=group('王三反切附表 · 校后资料',table(['被切字','上字','下字'],[[0,1,2].map(j=>qbtn(v[10+j])+' '+e(v.slice(13+j*6,19+j*6).join('')))])+kv('切韵拼音',raw(v[36]))+kv('unt 拟音 L',e(v[37]))+kv('unt 通俗拟音',e(v[38]))+kv('附表小韵号',e(v[0]))+kv('铃木字头 ID',e(v[1]))+kv('附表标注',e(v[31]))+kv('其他备注',e(v[53]))+hint('据首字铃木 ID 和切韵拼音连到附表，各表小韵号可能不同。'));
 }
 if(ids.length)html+=group('反切用字的音韵地位',table(['被切字','上字','下字'],ids.map(j=>{let f=M.fq[j];return [0,1,2].map(k=>qbtn(f[k+1])+' '+e(f[k+4]))})));
 html+=group('本小韵收字','<div class="chiprow">'+sib.map(j=>btn('mcdetail',e(M.g[j][7]),'chip',j)).join('')+'</div>');
 if(ml.length)html+=group('PHONO-ML 同字记录',table(['中古转写','反切','六元组','参考号'],ml.map(j=>M.m[j].slice(1).map(v=>raw(v)))));
 if(!r[0]&&r.ml>=0)html+=hint('与本条字头、反切、声母、声调相符的转写记录为 PHONO-ML #'+e(M.m[r.ml][4])+'。');
 let yy=M.y2.filter(q=>q[0]===c);
 if(yy.length)html+=group('韵镜 · 嘉吉本同字位置（未完）',table(['转号','上位','右位'],yy.map(j=>j.slice(1).map(v=>e(v)))));
 if(y.length)html+=group('韵镜 · 古逸丛书本同字位置',table(['转号','上位','右位'],y.map(j=>M.y[j].slice(1).map(v=>e(v)))));
 return [mcNames[r[0]]+' · '+c+'　'+fqText(r),html+infoBtn('mc')];
}
