/* SPDX-License-Identifier: LicenseRef-MITNC-1.0 */
function choices13(){
 return [['m2','中古 · 潘悟云'],['p','文献上古音 · PBOC'],...O.cols.map((t,i)=>t&&i?[String(i),t]:null).filter(Boolean),
  ...middleSets.columns.slice(0,6).map((v,i)=>['m'+i,v.period+' · '+v.name]).filter(r=>r[0]!=='m2'),
  ...nearSets.columns.slice(0,3).map((v,i)=>['n'+i,'中原音韵 · '+v.name.split(' · ')[0]]),['all','跨方案选读'],['own','我的单字拟音']]
}
function selectedSys13(){
 const x=state.scheme;
 return choices13().some(z=>z[0]===x)?x:'m2'
}
function formsFor13(ch,scheme){
 if(scheme==='own')return personalOptions13(ch);
 const bag=[],seen=new Map(),codes=scheme==='all'?choices13().map(k=>k[0]).filter(s=>s!=='all'&&s!=='own'):[scheme];
 function add(sys,glyph,raw,pos,other='',flag='',print=''){
  if(!raw||/[ⓧⓍ]/.test(flag))return;
  const obj=at13(sys,raw,pos);if(!obj)return;
  const sid=obj[0],nm=print||sys,term=phoneticLabel13(sid),sig=sys+'|'+pos+'|'+term+'|'+raw;
  if(seen.has(sig)){
   const r=bag[seen.get(sig)];
   if(other&&!r.details.includes(other)){
    r.details.push(other);r.context+=(r.context?' / ':'')+other
   }
   return
  }
  seen.set(sig,bag.length);
  const context=(glyph!==ch?'按 '+glyph+'　':'')+(pos||'')+(other?' · '+other:'');
  bag.push({sid,details:other?[other]:[],code:sys,name:nm,raw,glyph,term,context,obj,flag:obj[3],note:readingNote13(obj,sys)})
 }
 for(const sys of codes){
  for(const c of uniq([ch,...alt(ch),ch.normalize('NFC')])){
   const before=bag.length;
   if(sys==='p'){
    for(const i of indices(byPB,c)){
     const r=PB[i];
     add(sys,r[0],r[1],r[5]||'','','','文献上古音')
    }
   }else if(/^m[0-5]$/.test(sys)){
    const j=+sys[1],col=middleSets.columns[j];
    for(const i of indices(byMC,c)){
     const r=M.g[i];add(sys,r[7],middleSets.rows[i][j],r[4]||'',mcNames[r[0]]+' '+(fqText(r)||r[6]||''),'',col.period+' · '+col.name)
    }
   }else if(/^n[0-2]$/.test(sys)){
    const j=+sys[1],name=nearSets.columns[j].name.split(' · ')[0];
    const direct=indices(nearHeads,c),inBook=direct.length>0;
    const parts=inBook?direct:indices(byMC,c).map(i=>i+nearStart);
    for(const i of parts){
     const r=nearSets.rows[i];if(!r)continue;
     for(const v of r[j+4].split(' / '))add(sys,r[1],v,r[2],inBook?'原表':'据中古地位推导','',name)
    }
   }else{
    const j=+sys,r=O.a[byO.get(c)];
    if(r&&r[j])r[j].forEach((v,k)=>add(sys,r[0],v,'','',oldFlag(r,j,k),selected[j-1]))
   }
   if(bag.length>before)break
  }
 }
 return bag
}
function sourcePage13(){
 return '<section class="paper13 take13"><form id="fromChar13" class="xSearch13">'+icon('search')+'<input id="sourceQ13" placeholder="粘贴汉字、整首诗或长文" autocomplete="off" type="search" aria-label="从字表取音的汉字" value="'+e(state.q||'')+'"><button>取音</button></form>'+
 '<div class="xScroll13 examples13">'+[['好','n1'],['東董凍啄','m2'],['白日依山盡','m2'],['水','p']].map(([q,v])=>xbtn13('Example',e(q),q,'light13','',' data-code="'+v+'"')).join('')+'</div>'+
 field13('sourceScheme13','取音方案',choices13(),selectedSys13())+'<div id="sourceRows13"></div></section>'
}
// A voice change, a pager or a dialog may request a redraw before “取音”.
// Keep the live field authoritative until its text has actually been submitted.
function sourcePending13(){
 const field=$('sourceQ13');
 if(!field)return '';
 if(field.dataset.composing)return '请先完成文字输入。';
 return field.value.trim()!==(state.q||'').replace(/[\r\n]/g,'').trim()?'文字已改变，点“取音”列出对应读法。':''
}
function mountSource13(){
 const field=$('sourceQ13'),scheme=$('sourceScheme13');
 let pendingScheme=false;
 const update=()=>{
  stopAudio();
  if(pendingScheme&&!field.dataset.composing){
   pendingScheme=false;sourceStart13=0;
   const q=field.value.trim();
   setDraftState13({q,scheme:scheme.value,picked:'',filled:''},false);
   $('q').value=q
  }
  sourceBody13()
 };
 field.addEventListener('compositionstart',()=>{field.dataset.composing='1';update()});
 field.addEventListener('compositionend',()=>{delete field.dataset.composing;update()});
 field.oninput=ev=>{if(!ev.isComposing||!field.dataset.composing)update()};
 $('fromChar13').onsubmit=ev=>{
  ev.preventDefault();
  if(field.dataset.composing)return;
  field.blur();newSource13(field.value.trim(),selectedSys13())
 };
 scheme.onchange=()=>{pendingScheme=true;update()};
 sourceBody13()
}
function sourceLookup13(){
 const pending=sourcePending13();if(pending)return {error:pending};
 const q=(state.q||'').trim(),scheme=selectedSys13(),word=Array.from(q).filter(isHan);
 if(!q)return {error:'输入一个汉字或一句诗，选择时代和构拟方案。遇到多音字可以先对听再选读。'};
 if(!isSource13(q)||word.length===0)return {error:'请在这里输入汉字。国际音标请填在“音标编辑”里。'};
 const picks=(state.picked||'').split('.'),manual=(state.filled||'').split('.');
 const byGlyph=new Map();
 let result=word.map((c,i)=>{
  if(!byGlyph.has(c))byGlyph.set(c,formsFor13(c,scheme));
  const options=byGlyph.get(c).slice();
  let sel=picks[i]?Number(picks[i])-1:options.length===1&&!options[0].flag?0:-1;
  let previous=-1;
  if(/^u[0-9]*$/.test(picks[i]||'')){
   const j=Number(picks[i].slice(1))-1;
   if(visible13(j,options.length)&&!options[j].personal)previous=j;
   const p=phones13().single(manual[i]||'');
   sel=-1;
   if(!p.error){
    sel=options.findIndex(r=>r.personal&&r.term===p.value);
    if(sel===-1){sel=options.length;options.push(myChoice13(c,p.value,'本次自填'))}
   }
  }
  return {glyph:c,options,previous,selected:visible13(sel,options.length)?sel:-1}
 });
 return {result,word:word.join(''),scheme}
}
function sourceBody13(){
 const dest=$('sourceRows13');if(!dest)return;
 const x=sourceLookup13();if(x.error){dest.innerHTML='<p class="xNote13 info13">'+e(x.error)+'</p>';return}
 const n=x.result.filter(r=>r.selected<0).length;
 const count=x.result.length;sourceStart13=withinPage13(sourceStart13,count,sourceStep13);
 const cards=x.result.slice(sourceStart13,sourceStart13+sourceStep13).map(({glyph,options,selected},offset)=>{
  const i=offset+sourceStart13;
  const choices=options.map((o,j)=>{
   const show=(o.raw!==o.term?'原式 '+o.raw+'　':'')+o.context;
   return '<div class="choice13 '+(selected===j?'chosen13':'')+'">'+xbtn13('Choose','<span class="optMark13"></span><span class="readChoice13">'+raw(o.term)+
    (o.flag?'<em>存疑</em>':'')+(x.scheme==='all'?'<small>'+e(o.name)+'</small>':'')+(show?'<small>'+e(show)+'</small>':'')+'</span>',i+':'+j,'choiceText13','',' aria-pressed="'+(selected===j)+'"')+
    (o.personal?xbtn13('PreviewOwn',horn,i+':'+j,'soft13','试听自拟读法',' aria-label="试听自拟读法"'):betaButton13(o.obj,o.name,o.raw,o.code,'',glyph))+'</div>'
  }).join('');
  return '<article class="sourceItem13" id="sourceAt13x'+i+'"><div class="sourceGlyph13">'+(count>sourceStep13?'<span>第 '+(i+1)+' 字</span>':'')+'<b class="han">'+e(glyph)+'</b>'+(options.length>1?'<span>'+options.length+' 读</span>':'')+xbtn13('Hand','自填',i,'hand13 light13','',' aria-label="自填第 '+(i+1)+' 字 '+e(glyph)+' 的读法"')+'</div>'+
   '<div class="options13">'+(choices||'<div class="emptySource13">'+(x.scheme==='own'?'没有已保存的单字拟音。可点左边的“自填”。':'这栏缺读音，可自填一个音节。'+jump('time',glyph,'查看原表','plain'))+'</div>')+'</div></article>'
 }).join('');
 const msg=n?'还有 '+n+' 个字待选。多音字不会自动代选。':x.result.map(r=>r.options[r.selected].term).join(' ');
 const pager=pageBar13('MoreSource',sourceStart13,count,sourceStep13,'字');
 const top=count>=4?'<div class="sourceSummary13"><span>共 '+count+' 字　'+(n?n+' 字待选':'全部已选')+'</span>'+(n?xbtn13('NextUnchosen','定位待选字','','soft13'):xbtn13('ChooseAll',artIcon13('pen')+'带入全文','','prime13'))+'</div>':'';
 dest.innerHTML=(x.scheme==='own'?'<p class="xNote13">只列出在本机保存、关联一个汉字且只有一个音节的方案。可逐字补音，当前选择的声线适用于整组。</p>':'')+top+pager+'<div class="sourceList13">'+cards+'</div>'+pager+'<div class="takeFooter13"><div class="summary13">'+(n?e(msg):raw(clip(msg,150)))+'</div><div class="xLine13">'+
 xbtn13('ChooseAll',artIcon13('pen')+'带入编辑','','prime13','',n?' disabled':'')+
 (state.ipa?xbtn13('AppendAll','追加到末尾','','soft13','',n?' disabled':''):'')+xbtn13('UseAll','跨方案选读','','light13')+'</div></div>';
 if(typeof mountVerseReturn13==='function')mountVerseReturn13(dest,x)
}
function newSource13(q,scheme){
 const field=$('sourceQ13');
 if(field?.dataset.composing)return;
 if(!q)return notice('请先填入要查的汉字。');
 if(q===state.q&&scheme===selectedSys13()){
  if(field)field.value=q;
  return sourceBody13()
 }
 sourceStart13=0;
 return render({...state,t:'custom',q,picked:'',filled:'',scheme,view:'source'},false)
}
function sourceSelect13(v){
 const x=sourceLookup13();if(x.error)return;
 const [i,j]=v.split(':').map(Number);if(!x.result[i]?.options[j])return;
 rememberSource13(x,i,x.result[i].options[j])
}
function applySource13(append){
 const x=sourceLookup13();if(x.error)return notice(x.error);
 if(x.result.some(r=>r.selected<0))return notice('请为每个字选好读法。');
 const forms=x.result.map(r=>r.options[r.selected]);
 const ipa=[append?state.ipa||'':'',forms.map(v=>v.term).join(' ')].join(' ').trim();
 const result=phones13().batch(ipa);
 if(result.some(t=>t.error))return notice(result.find(t=>t.error).error);
 const own=forms.flatMap((o,i)=>o.personal?[(i+1)+o.glyph]:[]);
 const source=uniq(forms.filter(o=>!o.personal).map(v=>v.name)).join(' / ');
 const personal=own.length===forms.length?'个人自拟':own.length?'自填 '+own.join('、'):'';
 const origin=[personal,source].filter(Boolean).join('　·　');
 const earlier=forms.map((o,i)=>o.personal?x.result[i].options[x.result[i].previous]?.term:o.term);
 const base=append?state.base||'':earlier.every(Boolean)?earlier.join(' '):ipa;
 return render({t:'custom',q:append?'':x.word,ipa,origin:append?(own.length?'组合读式 · 含个人自拟':'组合读式'):clip(origin,90),base,scheme:x.scheme,sex:String(sex13),gap:state.gap})
}

function myChoice13(glyph,term,context){
 return {glyph,term,raw:term,name:'个人自拟',code:'own',personal:true,flag:'',context}
}
function personalOptions13(glyph){
 const out=[],seen=new Set();
 for(const key of savedPlans13()){
  const rec=cut(key);
  if(rec.q!==glyph)continue;
  const p=phones13().batch(rec.ipa);
  if(p.length!==1||p[0].error||seen.has(p[0].value))continue;
  const term=p[0].value;
  seen.add(term);
  out.push(myChoice13(glyph,term,'我的方案 · '+(rec.name||glyph)))
 }
 return out
}
function rememberSource13(x,idx,chosen){
 const pending=sourcePending13();if(pending)return notice(pending);
 const filled=[],picked=[];
 x.result.forEach((r,i)=>{
  const o=i===idx?chosen:r.options[r.selected];
  if(o?.personal){
   const last=r.options[r.selected];
   const prior=last&&!last.personal?r.selected:r.previous;
   filled.push(o.term);picked.push(prior>=0?'u'+(prior+1):'u')
  }
  else{filled.push('');picked.push(String(o?r.options.indexOf(o)+1:0))}
 });
 const value=filled.join('.').replace(/\.+$/,'');

 stopAudio();setDraftState13({filled:value,picked:picked.join('.')},false);sourceBody13()
}
function manualModal13(i){
 const x=sourceLookup13(),r=x.result?.[i];if(!r)return;
 const old=r.options[r.selected],v=old?.term||'';
 const alternatives=personalOptions13(r.glyph);
 const saved=alternatives.length?'<div class="handSaved13"><h3>从我的方案选</h3>'+alternatives.map(o=>xbtn13('UseOwn',raw(o.term)+'<small>'+e(o.context)+'</small>',o.term,'readShelf13')).join('')+'</div>':'';
 modal('自填读法 · 第 '+(i+1)+' 字「'+r.glyph+'」',
  '<div class="form13 own13"><label>一个音节，可附调值<input id="hand13" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="36" placeholder="例如 kʰaːŋ35" value="'+e(v)+'"></label>'+
  '<div class="keys13">'+['ʰ','ŋ','ʔ','ə','ɑ','ɨ','ː'].map(k=>xbtn13('HandKey',raw(k),k,'key13')).join('')+'</div>'+
  '<p id="handMsg13" aria-live="polite"></p><div class="xLine13">'+xbtn13('HandOK','使用这个读法',i,'prime13','',' id="handCommit13"')+btn('close','取消','xBtn13 light13')+'</div>'+
  '<p class="xNote13">只替换本次取音中的这个字。其他位置已选的读法会保留，原表不变。</p>'+saved+'</div>');
 const el=$('hand13');
 el.oninput=()=>{
  const p=phones13().single(el.value),msg=$('handMsg13');
  $('handCommit13').disabled=!!p.error;
  msg.className=p.error&&el.value.trim()?'errorText13':'xNote13';
  msg.textContent=p.error?(el.value.trim()?p.error:'可以手填音标，或从已保存的读法中选一个。'):p.label+'　'+p.value+(p.notes.length?'　'+p.notes.join('。'):'')
 };
 el.onkeydown=ev=>{if(ev.key==='Enter'&&!ev.isComposing){ev.preventDefault();$('handCommit13').click()}};
 el.setSelectionRange(v.length,v.length);el.oninput()
}
function handChange13(a,v){
 const el=$('hand13');if(!el)return;
 if(a==='UseOwn'){el.value=v;el.setSelectionRange(v.length,v.length)}
 else if(a==='HandKey'&&el.value.length<36)el.setRangeText(v,el.selectionStart,el.selectionEnd,'end');
 el.oninput()
}
function commitHand13(i){
 const x=sourceLookup13(),r=x.result?.[i],p=phones13().single($('hand13')?.value);
 if(!r||p.error)return;
 close();rememberSource13(x,i,myChoice13(r.glyph,p.value,'本次自填'))
}
function previewChoice13(v,el){
 if(el===player.button)return stopAudio(false);
 const [i,j]=v.split(':').map(Number),x=sourceLookup13(),o=x.result?.[i]?.options[j];
 if(!o?.personal)return;
 const p=phones13().single(o.term);if(p.error)return notice(p.error);
 return playClips({ids:['c0'],plans:[p],gender:sex13,label:o.glyph+'　'+p.value,note:'个人自拟 · '+p.label+(p.notes.length?'。'+p.notes.join('。'):'')+'。',gap:gap13(),button:el})
}
