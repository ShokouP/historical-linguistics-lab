let tstart=performance.now();
function nav(){
 let t=state.t,tip=sample[t]||sample.all;
 $('tabs').innerHTML=[['all',tabs.all],['time',tabs.time],['evidence',tabs.evidence],...Object.entries(tabs).slice(1)].map(([k,v])=>btn('tab',v,t===k?'on':'',k,'',t===k?' aria-current="page"':'')).join('');
 let x=$('tabs').querySelector('.on');if(x){let n=$('tabs');if(x.offsetLeft-n.scrollLeft<0||x.offsetLeft+x.offsetWidth>n.scrollLeft+n.clientWidth)n.scrollLeft=x.offsetLeft-n.clientWidth*.35}
 $('tips').innerHTML='<span>试着查</span>'+tip.map((w,i)=>jump(t,w,e(w),i>5?'omit':'')).join('')+jump(t,'','浏览全部','')+btn('keyboard','音标输入','keyact','','',' aria-controls="tipkeys" aria-expanded="'+(!$('tipkeys').hidden)+'"')+
 '<span class="push">离线可用　·　按 / 聚焦搜索</span>';
}
function reportError(err,modalErr=false){
 console.error(err);let html='<div class="empty"><h2>暂时无法读取这份资料</h2><p>'+e(err?.message||err)+'</p>'+jump('all','水','返回首页','btn')+'</div>';
 if(modalErr)modal('读取提示',html);else{$('out').innerHTML=pane(html);$('out').setAttribute('aria-busy','false')}
}
async function render(next,move=true,record='push',from=''){
 clearTimeout(delay);close();let id=++ticket,oldT=state.t;
 state=cut(serialize(next));let {t,q}=state;
 if($('q').value!==q)$('q').value=q;
 let path='#'+serialize(state);
 if(record&&location.hash!==path){try{history[record==='push'?'pushState':'replaceState'](null,'',path)}catch{}}
 if(oldT!==t||!$('tabs').children.length)nav();
 currentExport=null;
 if(move)window.scrollTo(0,0);
 let busy=$('out');busy.setAttribute('aria-busy','true');
 let ms=setTimeout(()=>{if(ticket===id)busy.innerHTML=pane(waitbox())},190);
 try{
  let needs=[t];if(t==='time'||t==='oc')needs.push('pboc');if(t==='all'||t==='mc')needs.push('time');if(t==='cmp')needs.push('dic');if(t==='cmp'||t==='all')needs.push('forms');if(t==='hz'||t==='cmp')needs.push('oc');
  await Promise.all([audioInit(),...needs.map(init)]);
  if(id!==ticket)return;
  let Q=ask(q);
  let view={time:timeView,evidence:evidenceView,all:overview,oc:ocView,pboc:pbView,mc:mcView,cmp:cmpView,dic:dView,hz:hzView,word:wordsView,root:rootView,bud:bView,tg:tgView}[t];
  let html=await view(Q,id);if(id!==ticket)return;
  busy.innerHTML=html;busy.setAttribute('aria-busy','false');
  document.title=(q?q+' · ':'')+tabs[t]+' | 汉藏语言对照大全';
  if(from){let el=document.querySelector('[data-text="'+from+'"]');if(el){el.focus({preventScroll:true});el.setSelectionRange(el.value.length,el.value.length)}}
  if(!window.firstLoad)window.firstLoad=performance.now();
 }catch(err){if(id===ticket)reportError(err)}
 finally{clearTimeout(ms)}
}
function set(k,v,from=''){
 let s={...state,[k]:v,p:1};
 if(k==='pick'&&!s.q)delete s.status;
 if(k==='view'){for(let z of ['focus','ci','cid','cog','lid'])delete s[z];if(v==='matrix'){if(!s.src)s.src=String(index.firstSrc||0);s.mode=['form','char'].includes(s.mode)||index.formMode?'form':'sense';for(let z of ['mark','lang'])delete s[z]}}
 if(k==='src'){for(let z of ['ci','cog','lid','picks'])delete s[z];if(!s.cid)delete s.focus}
 if(k==='mode'&&s.view!=='matrix'){for(let z of ['ci','cid','focus','cog','lid'])delete s[z]}
 if(k==='book'||k==='what'){delete s.group;if(k==='book')delete s.what}
 if(k==='field'&&(v==='full'||v==='bpmf'||v==='en'))delete s.source;
 if(k==='cols'&&!from)delete s.open;
 render(s,false,from?'replace':'push',from)
}
function search(store='push'){
 if(composition)return;let q=$('q').value.trim();if(q===state.q&&store!=='push')return;
 let s=state.t==='evidence'&&state.topic==='case'?{t:'evidence',topic:'endings',q,p:1}:state.view==='course'&&q?{t:'cmp',q,p:1}:{...state,q,p:1};
 if(q!==state.q)for(let k of ['ci','cid','group','focus','cog'])delete s[k];
 render(s,true,store)
}
function pageTo(v){
 let p=v==='pick'?+$('jumpTo').value:+v;if(!p||!isFinite(p))p=1;
 p=Math.min(+$('jumpTo').max,Math.max(1,Math.floor(p)));render({...state,p})
}
async function showDetail(fn,v){
 let id=++modalID;try{let [name,html]=await fn(v);if(id===modalID)modal(name,html)}catch(err){if(id===modalID)reportError(err,true)}
}
const popups={erasources:openEraDetails,sourcesaudio:audioSources,ocdetail:oldDetail,pbdetail:pbDetail,mcdetail:mcDetail,rootdetail:rootDetail,bdetail:bDetail,tgdetail:tgDetail,hdetail:hDetail,wdetail:wDetail,ddetail:dDetail,sample:sampleDetail,form:formDetail,csource:cmpSourceDetail,dsource:dicSourceDetail,sources:help};
async function action(d,v,el){
 if(Object.hasOwn(popups,d)){await showDetail(popups[d],v);return}
 switch(d){
  case 'keyboard':showKeys();break;
  case 'key':virtualKey(v,false);break;
  case 'erase':virtualKey('',true);break;
  case 'go':render(cut(v));break;
  case 'tab':render({t:v,q:v==='evidence'?'':$('q').value.trim()});break;
  case 'page':pageTo(v);break;
  case 'close':close();break;
  case 'back':back();break;
  case 'top':window.scrollTo(0,0);break;
  case 'copy':await copyText(v);break;
  case 'export':await exportNow();break;
  case 'clear':render({t:state.t,q:state.q});break;
  case 'set':{let i=v.indexOf('=');set(v.slice(0,i),v.slice(i+1));break}
  case 'fav':toggleFav(v);break;
  case 'remove':toggleFav(v);openSaved(true);break;
  case 'savefav':saveFile(JSON.stringify({app:'汉藏语言对照大全',items:favorites},null,2),'汉藏对照收藏.json','application/json');break;
  case 'importfav':$('favFile').click();break;
  case 'samples':openSamples();break;
  case 'resetLesson':render({t:'cmp',q:'',view:'course',unit:state.unit||'a'});break;
  case 'pickLang':pickLang(v);break;
  case 'clearLang':document.querySelectorAll('[data-lang]').forEach(x=>x.checked=false);$('checklist').dataset.order='';break;
  case 'applyLang':{let list=$('checklist').dataset.order;if(!list)return notice('请至少勾选一个样本');set('picks',list);break}
  case 'readme':{let b=await load('notes');modal('资料整理说明','<pre class="sourcepre expanded">'+e(b[v]||'')+'</pre>');break}
  case 'bib':{let text=await load('bib');modal('比较词表参考文献','<div class="hint">按 Ctrl+F 搜索来源键。各词表的键名互相独立。</div><pre class="sourcepre expanded">'+e(text)+'</pre>');break}
 }
}
document.addEventListener('click',ev=>{
 let el=ev.target.closest('[data-do]');if(el&&!el.disabled){ev.preventDefault();action(el.dataset.do,el.dataset.v||'',el).catch(err=>reportError(err,true))}
});
$('home').onclick=()=>render({t:'all',q:'水'});
$('help').onclick=()=>showDetail(help,'all');
$('saved').onclick=()=>openSaved();
$('drawer').addEventListener('cancel',()=>{hist=[];modalID++});
$('drawer').addEventListener('click',ev=>{if(ev.target===$('drawer')){let r=ev.target.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)close()}});
$('query').addEventListener('submit',ev=>{ev.preventDefault();clearTimeout(delay);search()});
function requestInput(){clearTimeout(delay);if(!composition)delay=setTimeout(()=>search('replace'),state.field==='full'?700:250)}
$('q').addEventListener('input',requestInput);
$('q').addEventListener('compositionstart',()=>{composition=true;clearTimeout(delay)});
$('q').addEventListener('compositionend',()=>{composition=false;requestInput()});
document.addEventListener('keydown',ev=>{
 if(ev.isComposing||ev.keyCode===229)return;
 if(ev.key==='Escape'&&!$('listening').hidden){ev.preventDefault();stopAudio();return}
 if($('drawer').open)return;
 if((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()==='k'||ev.key==='/'&&!ev.target.closest('input,select,textarea')){ev.preventDefault();$('q').focus();$('q').select()}
 if(ev.target.id==='jumpTo'&&ev.key==='Enter'){ev.preventDefault();pageTo('pick')}
 if(ev.target.dataset.text&&ev.key==='Enter'){ev.preventDefault();set(ev.target.dataset.text,ev.target.value.trim(),ev.target.dataset.text)}
});
document.addEventListener('input',ev=>{
 let t=ev.target,k=t.dataset.text;if(!k||ev.isComposing)return;clearTimeout(delay);delay=setTimeout(()=>{if(t.isConnected)set(k,t.value.trim(),k)},430);
});
document.addEventListener('change',async ev=>{
 let el=ev.target,k=el.dataset.field;
 if(k){set(k,el.type==='checkbox'?(el.checked?'1':''):el.value);return}
 if(el.dataset.col){
  let ids=Array.from(document.querySelectorAll('input[data-col]:checked'),el=>el.dataset.col);if(!ids.length){el.checked=true;notice('至少保留一个来源');return}
  render({...state,cols:ids.join(','),open:1,p:1},false);return
 }
 if(el.dataset.lang){
  let box=$('checklist'),order=box.dataset.order.split(',').filter(x=>x!=='');
  if(el.checked){if(order.length>=8){el.checked=false;notice('最多并排显示 8 个样本');return}order.push(el.dataset.lang)}else order=order.filter(x=>x!==el.dataset.lang);
  box.dataset.order=order.join(',');return
 }
 if(el.id==='favFile'&&el.files?.[0]){
  try{
   if(el.files[0].size>2000000)throw Error();
   let d=JSON.parse(await el.files[0].text());
   if(d.app!=='汉藏语言对照大全'||!Array.isArray(d.items))throw Error();
   let ids=savedSearches(d.items).map(x=>serialize(cut(x)));
   favorites=uniq(favorites.concat(ids));try{localStorage.setItem(lsname,JSON.stringify(favorites))}catch{permanent=false}
   favCount();openSaved(true);notice(permanent?'收藏已合并':'收藏已合并，仅本次打开时有效');
   document.querySelectorAll('#out button.fav').forEach(x=>x.outerHTML=favButton());
  }catch{notice('请使用本程序导出的收藏 JSON')}
 }
});
window.addEventListener('popstate',()=>render(location.hash?cut(location.hash.slice(1)):{t:'all',q:'水'},true,false));
favCount();render(location.hash?cut(location.hash.slice(1)):state,false,'replace');
