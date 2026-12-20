'use strict';
const PUBLIC=!!COUNT.pair;
const $=s=>document.getElementById(s), C=COUNT, cache=new Map(), chunks=[], index={}, N=n=>Number(n).toLocaleString('en-US'), list=n=>Array.from({length:n},(_,i)=>i);
const e=v=>String(v??'').replace(/[&<>"']/g,a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[a]));
const clip=(v,n=80)=>[...String(v||'')].slice(0,n).join('')+([...String(v||'')].length>n?'…':'');
const raw=(x)=>'<span class="ipa">'+e(x)+'</span>', nat=v=>'<span class="native'+(/[\u0F00-\u0FFF]/.test(v)?' tib':'')+'">'+e(v)+'</span>';
const em=v=>'<span class="hit">'+e(v)+'</span>', none='<span class="dash0">—</span>', tag=(v,c='')=>'<span class="tag '+c+'">'+e(v)+'</span>', hint=v=>'<div class="hint">'+v+'</div>', minor=v=>'<div class="minor">'+v+'</div>';
const icon=id=>'<svg class="ic" aria-hidden="true"><use href="#i-'+id+'"/></svg>';
const btn=(d,html,cl='btn',v='',title='',extra='')=>'<button type="button" data-do="'+d+'" data-v="'+e(v)+'" class="'+cl+'"'+(title?' title="'+e(title)+'" aria-label="'+e(title)+'"':'')+extra+'>'+html+'</button>';
const url=(u,txt='资料页')=>/^https?:\/\//i.test(u||'')?'<a target="_blank" rel="noopener noreferrer" href="'+e(u)+'">'+e(txt)+' ↗</a>':e(txt);
const pane=(html,cls='')=>'<section class="pane '+cls+'">'+html+'</section>', title=(t,count='',act='',lv=2)=>'<div class="bar"><h'+lv+'>'+t+(count?'<small>'+count+'</small>':'')+'</h'+lv+'><div class="actions">'+act+'</div></div>';
const group=(name,s)=>'<section class="dgroup"><h3>'+name+'</h3>'+s+'</section>', details=(name,t,open=false)=>'<details'+(open?' open':'')+'><summary>'+name+'</summary>'+t+'</details>', foot=s=>'<div class="note foot">'+s+'</div>', para=s=>'<p>'+s+'</p>';
const kv=(label,v,always=false)=>v||always?'<div class="kv"><dt>'+label+'</dt><dd>'+(v||none)+'</dd></div>':'';
function table(headers,rows,cl='stacky'){
 return '<div class="table"><table class="'+cl+'"><thead><tr>'+headers.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(a=>'<tr>'+a.map((x,i)=>'<td data-h="'+e(headers[i].replace(/<[^>]*>/g,''))+'"><div>'+(x||none)+'</div></td>').join('')+'</tr>').join('')+'</tbody></table></div>';
}
const tick=()=>new Promise(ok=>setTimeout(ok,0));
async function unzip(k){
 const node=$('data-'+k);if(!node)throw Error('未找到数据 '+k);
 const src=node.textContent.trim();let b;
 if(Uint8Array.fromBase64)b=Uint8Array.fromBase64(src);
 else {let a=atob(src);b=new Uint8Array(a.length);for(let i=0;i<a.length;i++)b[i]=a.charCodeAt(i)}
 if(typeof DecompressionStream==='function'){
  try{return await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).json()}catch(err){}
 }
 return JSON.parse(new TextDecoder().decode(fflate.gunzipSync(b)));
}
function load(k){
 if(!cache.has(k)){
  if(k.startsWith('moe_')){chunks.push(k);if(chunks.length>6)cache.delete(chunks.shift())}
  cache.set(k,unzip(k).catch(err=>{cache.delete(k);throw err}));
 }
 return cache.get(k);
}
const tabs={all:'全库总览',oc:'历代拟音',mc:'中古韵书',cmp:'跨语对照',dic:'双语词典',root:'词根索引',hz:'汉字检索',word:'汉语辞典',bud:'佛典译音'};
if(PUBLIC)delete tabs.root;
if(C.tg)tabs.tg='西夏字';
const sizes={tg:32,oc:25,mc:26,cmp:40,dic:32,root:35,hz:45,word:36,bud:24};
const selected=['王力系','郑张尚芳','许思莱 OCM','白一平・沙加尔','李方桂','白一平 1992','许氏后汉音','许氏混编','周法高','金理新','斯氏晚期','斯氏诗韵'];
const oldnames=['','王力系','郑张尚芳','许思莱 OCM（最简上古音）','白一平、沙加尔','李方桂','白一平 1992 系','许思莱后汉音','RIME 许氏混编','周法高','金理新','斯塔罗斯金 · 晚期上古','斯塔罗斯金 · 诗经韵脚'];
const basics=PUBLIC?[3,7]:[1,2,3,4], allcol=PUBLIC?[3,7]:list(12).map(n=>n+1);
const sample={tg:['水','天','山','一','𗋽','U+17000'],all:['水','鱼','马','東冬','天地玄黄','ཆུ','မီး','dragon'],oc:['水','五魚','東冬','愛','天地玄黄','*s.turʔ','*k.ruk','ŋʔ'],mc:['東','德红切','端一東平','tuwng','江','風','支韻'],cmp:['水','火','五，鱼，六','除夕','太阳','三','tɕʰu','water'],dic:['水','火','谢谢','電腦','ཆུ','བོད','မီး','river'],root:['水','星','五','*s-kəw','river','WIND'],hz:['马','發','行','U+6771','shui3','木','dragon'],word:['水','水火','黄河','红楼梦','shui3','dragon','bonfire'],bud:['安世高','支娄迦谶','佛','菩薩','拘利','bodhisattva','T101']};
if(PUBLIC){sample.oc=['水','五魚','東冬','愛','天地玄黄','*lhuiʔ','*śuiᴮ','*tôŋ'];delete sample.root}
let state={t:'all',q:'水',p:1},ticket=0,currentExport=null,delay,notification,hist=[],modalID=0,composition=false;
let A,H,O,M,X,F,D,W,T,R,B,byH,byO,byMC,byML,byY,byGroup,byFQ,byAuth,bySag,byCid,OCcols,MX,hasFonts;
const isHan=s=>/\p{Unified_Ideograph}|[〇々\uF900-\uFAFF\u{2F800}-\u{2FA1F}]/u.test(s), cp=c=>c?'U+'+c.codePointAt(0).toString(16).toUpperCase().padStart(4,'0'):'';
const low=s=>{let v=String(s??'').normalize('NFC').toLowerCase().replace(/[’‘]/g,"'").trim();return v.replace(/[་།]+$/g,'')||v};
const simple=s=>String(s??'').replace(/\p{Unified_Ideograph}/gu,x=>A.simpler[x]||x), fold=s=>simple(low(s)), alt=c=>A.alt[c]||[], uniq=a=>[...new Set(a)];
function py(s){return String(s||'').toLowerCase().replace(/u:/g,'v').normalize('NFD').replace(/u\u0308/g,'v').replace(/[\u0300-\u036f0-5\s'·‐\-.,]/g,'')}
function tones(s){
 let z=String(s||'').toLowerCase().replace(/u:/g,'v').normalize('NFD').replace(/u\u0308/g,'v');
 return z.split(/[\s/·’',.-]+/).map(w=>{let t=/[\u0304\u0301\u030c\u0300]/.exec(w);return (w.replace(/[\u0300-\u036f]/g,'')+(t?'\u0304\u0301\u030c\u0300'.indexOf(t[0])+1:'')).replace(/5$/,'')}).join('')
}
function hd(s){let m=/^(?:U\+|0x)([a-f\d]{4,6})$/i.exec(s);return m&&parseInt(m[1],16)<=0x10ffff?String.fromCodePoint(parseInt(m[1],16)):s}
function ask(s){
 const input=hd(s.trim()),q=input.replace(/[^\uF900-\uFAFF\u{2F800}-\u{2FA1F}]+/gu,w=>w.normalize('NFC')),a=fold(q),chars=uniq([...q].filter(isHan)),h=!!chars.length,hanOnly=h&&/^[\p{Unified_Ideograph}〇々\uF900-\uFAFF\u{2F800}-\u{2FA1F}\s，、；。！？.,;！·]+$/u.test(q);
 let ch=new Map();if(hanOnly){chars.forEach((c,i)=>{if(!ch.has(c))ch.set(c,i*2);[...alt(c),c.normalize('NFC')].forEach(x=>{if(!ch.has(x))ch.set(x,i*2+1)})})}
 let latin=!h&&/^[\u00c0-\u024fa-zA-Z0-5'\s:·\-\u0300-\u036f]+$/.test(q);
 return {q,a,h,code:/^(?:U\+|0x)[a-f0-9]{4,6}$/i.test(s.trim()),hanOnly,ch,chars,p:latin?py(q):'',tone:latin&&/[1-5\u0300\u0301\u0304\u030c]/.test(q.normalize('NFD'))?tones(q):'',variants:chars.length===1&&hanOnly?[...ch.keys()]:[],fq:a.replace(/[切反]$/,'')};
}
function score(v,q){return !v||!q?99:v===q?0:v.startsWith(q)?2:v.includes(q)?4:99}
function scan(n,fn){
 let r=[];for(let i=0;i<n;i++){let s=fn(i);if(s>=0&&s<99)(r[s]||(r[s]=[])).push(i)}
 return r.flat();
}
function mmap(rows,pick){let m=new Map();rows.forEach((r,i)=>{let k=pick(r,i);if(!m.has(k))m.set(k,[]);m.get(k).push(i)});return m}
function joinKey(row,cols){let str='';for(let i of cols)if(row[i])str+=row[i]+'\n';return fold(str)}
const prepared={};
function init(k){if(!prepared[k])prepared[k]=initialize(k).catch(x=>{delete prepared[k];throw x});return prepared[k]}
async function initialize(k){
 await (A?null:load('aliases').then(x=>{A=x}));
 if(k==='time'){await timeInit()}
 else if(k==='evidence'){await evidenceInit()}
 else if(k==='hz'){
  H=await load('chars');byH=new Map(H.map((r,i)=>[r[0],i]));
 }else if(k==='oc'){
  await init('hz');O=await load('old');byO=new Map(O.a.map((r,i)=>[r[0],i]));byAuth=mmap(O.auth,r=>r[0]);bySag=mmap(O.sag,r=>r[2]);O.sag.forEach((r,i)=>{if(r[2].includes('='))for(let c of r[2].split('=')){if(!bySag.has(c))bySag.set(c,[]);bySag.get(c).push(i)}});
 }else if(k==='mc'){
  M=await load('mid');M.g.forEach((r,i)=>{if(!r[0])r.ml=M.mli[i]});byMC=mmap(M.g,r=>r[7]);M.g.forEach((r,i)=>{let ch=uniq([...r[7]].filter(isHan));if(r[7].length>1&&!r[0]&&/[〈［｛]/.test(r[7]))for(let c of ch){if(!byMC.has(c))byMC.set(c,[]);byMC.get(c).push(i)}});byML=mmap(M.m,r=>r[0]);byY=mmap(M.y,r=>r[0]);byGroup=mmap(M.g,r=>r[0]+':'+r[1]);byFQ=mmap(M.fq,r=>r[0]);
 }else if(k==='cmp'){
  X=await load('cmp');byCid=mmap(X.P,r=>r[3]);index.P=X.P.map(r=>[fold(r[5]),low(r[2]),low(r[4]),fold(r[7]||''),low(r[1])]);index.L=X.L.map(r=>joinKey(r,[1,2,3,4,5,6]));
 }else if(k==='forms'){await init('cmp'); F=await load('forms')}
 else if(k==='word'){[T,W]=await Promise.all([PUBLIC?[]:load('moe'),load('cedict')])}
 else if(k==='dic'){D=await load('dic')}
 else if(k==='root'){R=await load('roots');index.root=R.rows.map(r=>[fold(r[5]),low(r[2]),low(r[3])])}
 else if(k==='bud'){B=await load('buddhist');index.bud=B.map(r=>fold(r.join('\n')+' '+translator(r[0])))}
 else if(k==='tg'){await tgInit()}
 else if(k==='all'){await Promise.all(Object.keys(tabs).filter(x=>x!=='all').map(init))}
}
function pinyin(c){let r=H?.[byH?.get(c)];return r?(r[1]||r[12].split(' ')[0]||''):''}
function indices(m,c){return m.get(c)||[]}
function token(t,q,other={}){return new URLSearchParams({t,q,...other}).toString()}
const jump=(t,q,label,cl='chip',other={},title='')=>btn('go',label,cl,token(t,q,other),title);
const qbtn=(c,cl='char han')=>jump('all',c,e(c),cl,{},'查全库 · '+c);
const toggle=(k,val,label,active=false,cl='sub')=>btn('set',label,cl+(active?' active':''),k+'='+val,'',' aria-pressed="'+!!active+'"');
const check=(k,label,v)=>'<label><input type="checkbox" data-field="'+k+'"'+(v?' checked':'')+'>'+label+'</label>';
function sel(k,label,values,value=''){return '<label>'+label+'<select data-field="'+k+'" aria-label="'+e(label||'选择范围')+'">'+values.map(([v,tx])=>'<option value="'+e(v)+'"'+(String(v)===String(value)?' selected':'')+'>'+e(tx)+'</option>').join('')+'</select></label>'}
function field(k,label,pl){return '<label>'+label+'<input class="field" data-text="'+k+'" aria-label="'+e(label)+'" placeholder="'+e(pl)+'" value="'+e(state[k]||'')+'"></label>'}
function cut(s){let a={};for(let [k,v]of new URLSearchParams(s))if(/^[a-zA-Z]{1,15}$/.test(k)&&v&&v.length<=300&&k!=='constructor')a[k]=v;
 if(PUBLIC){
  // Old links and imported searches may refer to tables outside this edition.
  if(a.t==='root')a={t:'all',q:a.q||''};
  if(a.t==='oc'){
   if(!['char','sound','py'].includes(a.kind))delete a.kind;
   if(!allcol.includes(+a.column))delete a.column;
   delete a.four;delete a.cols;delete a.open;
  }
  if(a.t==='word'){
   if(!['title','py','en'].includes(a.field))delete a.field;
   delete a.source;
  }
  if(a.t==='dic'&&a.db==='HT')delete a.db;
 }
 return {...a,t:Object.hasOwn(tabs,a.t)?a.t:'all',q:(a.q||'').trim().slice(0,200),p:Math.max(1,Math.trunc(+a.p)||1)}}
function serialize(s){let t=new URLSearchParams();for(let k of Object.keys(s).sort())if(s[k]&&!(k==='p'&&s[k]==1))t.set(k,s[k]);return t.toString()}
function notice(msg){clearTimeout(notification);let el=$('toast');($('drawer').open?$('drawer'):document.body).append(el);el.textContent=msg;el.hidden=false;notification=setTimeout(()=>{el.hidden=true},2400)}
function close(){stopAudio();modalID++;hist=[];if($('drawer').open)$('drawer').close()}
function modal(name,html,push=true){
 stopAudio();let d=$('drawer');if(d.open&&push)hist.push([$('drawerTitle').textContent,$('detail').innerHTML,d.scrollTop]);
 $('drawerTitle').textContent=name;$('detail').innerHTML=html;$('dback').hidden=!hist.length;
 if(!d.open)d.showModal();d.scrollTop=0;$('dclose').focus({preventScroll:true});
}
function back(){let h=hist.pop();if(!h)return close();modal(h[0],h[1],false);$('drawer').scrollTop=h[2]}
function waitbox(s='正在读取本地资料…'){return '<div class="loading"><div class="spin"></div>'+s+'</div>'}
function panescope(s){return '<div class="scopeline">'+s+'</div>'}
const copyBtn=v=>btn('copy',icon('copy'),'square',v,'复制到剪贴板');
const infoBtn=(t)=>btn('sources',icon('ref')+'来源','plain',t);
const exBtn=()=>btn('export',icon('export')+'导出 CSV','btn');
function empty(q,s=''){
 return '<div class="empty"><h2>'+(q.q?'这里没有匹配记录':'当前筛选没有结果')+'</h2><p>'+ (s||'可试试单字、另一种写法、英文词义或清除筛选。某份词表未收录，不能据此断定一种语言没有这个词。')+'</p><div class="line">'+
 (state.t!=='all'&&q.q?jump('all',q.q,'全库查找','btn primary'):'')+btn('clear','清除筛选','btn')+jump(state.t,'','浏览全部','btn')+'</div></div>';
}
function page(ids,unit='条'){
 let n=ids.length,size=sizes[state.t]||30,max=Math.max(1,Math.ceil(n/size)),p=Math.min(max,state.p),start=(p-1)*size;
 let ctrl=max===1?'':'<div class="pager"><div class="push">'+N(start+1)+'–'+N(Math.min(n,start+size))+' / '+N(n)+' '+unit+'</div>'+
 btn('page','首页','mini',1,'',p===1?' disabled':'')+btn('page','上一页','btn',p-1,'',p===1?' disabled':'')+'<label>第 <input class="field" id="jumpTo" aria-label="页码" inputmode="numeric" type="number" min="1" max="'+max+'" value="'+p+'"> / '+N(max)+' 页</label>'+btn('page','跳转','mini','pick')+btn('page','下一页','btn',p+1,'',p===max?' disabled':'')+btn('page','末页','mini',max,'',p===max?' disabled':'')+'</div>';
 return {n,ids:ids.slice(start,start+size),ctrl};
}
const sectionActions=(len)=>favButton()+(len?exBtn():'')+btn('clear','清除筛选','plain')+infoBtn(state.t);
function fileOut(name,heads,seq){
 currentExport={name,heads,seq};
}
function saveFile(data,name,mime='text/plain;charset=utf-8'){
 let u=URL.createObjectURL(new Blob([data],{type:mime})),a=document.createElement('a');a.href=u;a.download=name;a.style.display='none';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),15000);
}
function safeCsv(r){return r.map(x=>{let v=String(x??'');if(/^\s*[=+\-@\t\r]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'}).join(',')}
async function exportNow(){
 const x=currentExport;if(!x)return;
 let csv=['\uFEFF'+safeCsv(x.heads)],i=0,query=state.q||'全表';
 for(let r of x.seq()){csv.push(safeCsv(r));if(++i%12000===0){notice('正在整理 '+N(i)+' 条记录');await tick()}}
 saveFile(csv.join('\r\n'),'汉藏对照_'+x.name+'_'+query.replace(/[<>:"/\\|?*\x00-\x1f]/g,'').slice(0,32)+'.csv','text/csv;charset=utf-8');notice('已导出 '+N(i)+' 条。引用或转发请保留署名并核对来源许可。');
}
function* mapped(arr,fn){for(let x of arr)yield fn(x)}
const legacySaved='ht.archive.v2.saved',lsname=PUBLIC?legacySaved+'.public':legacySaved;
function savedSearches(rows){
 if(!Array.isArray(rows))return [];
 let ids=rows.filter(x=>typeof x==='string'&&x.length<1800);
 if(PUBLIC)ids=ids.filter(v=>new URLSearchParams(v).has('t')).map(x=>serialize(cut(x)));
 return uniq(ids)
}
let favorites=[],permanent=true;
try{
 let rawSaved=localStorage.getItem(lsname);
 // Read the legacy list once. Never overwrite the complete edition's storage.
 if(PUBLIC&&rawSaved===null)rawSaved=localStorage.getItem(legacySaved);
 favorites=savedSearches(JSON.parse(rawSaved||'[]'));
 if(PUBLIC&&rawSaved!==null)localStorage.setItem(lsname,JSON.stringify(favorites))
}catch{permanent=false}
function starId(){let s={...state,p:1};return serialize(s)}
function favButton(){let id=starId(),yes=favorites.includes(id);return btn('fav',icon('star')+(yes?'已收藏':'收藏检索'),'btn fav'+(yes?' on':''),id)}
function favCount(){$('nSaved').textContent=favorites.length?N(favorites.length):''}
function toggleFav(id){
 let j=favorites.indexOf(id);if(j<0)favorites.unshift(id);else favorites.splice(j,1);
 try{localStorage.setItem(lsname,JSON.stringify(favorites))}catch{permanent=false}
 favCount();document.querySelectorAll('#out button.fav').forEach(x=>{x.outerHTML=favButton()});notice(permanent?(j<0?'已收藏这次检索':'已移出收藏'):'浏览器禁止保存，收藏仅在本次打开时有效');
}
function openSaved(reset=false){
 let rows=favorites.map(v=>{let s=cut(v);return [btn('go',e(s.q||'全部记录'),'titlebtn',v),e(tabs[s.t])+(Object.keys(s).length>3?' · 含筛选':''),btn('remove','移出','plain',v)]});
 modal('我的收藏 · '+rows.length,hint('收藏保存在当前浏览器，建议导出备份。'+(PUBLIC?'公开版单独保存收藏。从旧版导入时，未收录的栏目改为全库查询，不适用的筛选会移除。':'保存内容包括检索词、栏目和筛选条件。'))+(rows.length?table(['检索词','范围','操作'],rows):'<div class="empty">点击结果标题旁的“收藏检索”保存常用查询。</div>')+'<div class="actions" style="margin-top:18px">'+(rows.length?btn('savefav','导出收藏','btn'):'')+btn('importfav','导入收藏','btn')+'<input id="favFile" type="file" accept=".json" hidden></div>',!reset)
}
async function copyText(s){
 try{await navigator.clipboard.writeText(s)}catch{
 let ta=document.createElement('textarea');ta.value=s;ta.style.cssText='position:fixed;left:0;top:0;opacity:0';($('drawer').open?$('drawer'):document.body).append(ta);ta.select();let ok=document.execCommand('copy');ta.remove();if(!ok)return modal('选取文字复制','<pre class="sourcepre">'+e(s)+'</pre>')}
 notice('已复制');
}

