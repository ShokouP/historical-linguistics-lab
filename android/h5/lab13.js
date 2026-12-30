/* SPDX-License-Identifier: LicenseRef-MITNC-1.0 */
let units13=[],selected13=0,fromIME13=false,saveBusy13=false,pairedGlyphs13=[];
const demoIPA13='tuŋ33 tuŋ35 tuŋ51 tuk3';
const value13=()=>$('ipa13')?$('ipa13').value.trim():state.ipa||'';
const savedPlans13=()=>favorites.filter(s=>cut(s).t==='custom'&&cut(s).ipa);
function remembered13(){
 const {name,q,ipa,origin,base,memo,uid,scheme,gap,unpaired}=state;
 return {t:'custom',name,q,ipa,origin,base,memo,sex:String(sex13),uid,scheme,gap,unpaired}
}
// Position labels are trustworthy for a one-to-one reading, not after a
// structural edit. Keep that distinction across draft reloads and bookmarks.
function invalidateAlignment13(){if(state.q)state.unpaired='1'}
function restoreAlignment13(){delete state.unpaired}
function alignGlyphs13(next,typed){
 if(!state.q||state.unpaired||!isSource13(state.q))return [];
 const chars=Array.from(state.q).filter(isHan);
 if(typed){
  let changes=0;
  if(next.length!==units13.length||next.some((x,i)=>x.input!==units13[i].input&&++changes>1)){
   invalidateAlignment13();return []
  }
 }
 return chars.length===next.length?chars:[]
}
function rememberDraft13(){
 if(state.t!=='custom'||state.view==='source')return;
 keepLocal13('last13',serialize(remembered13()))
}
function lastDraft13(){
 const r=readLocal13('last13');if(!r)return null;
 const item=cut(r);return item.t==='custom'&&item.ipa?item:null
}
function refreshShelf13(){
 refreshPersonal13();
 if($('planTotal13'))$('planTotal13').textContent=String(savedPlans13().length);
 if(state.t==='custom'&&$('ipa13'))saveStatus13()
}
function activeID13(){
 if(!state.uid)return '';
 return savedPlans13().find(z=>cut(z).uid===state.uid)||''
}
function saveStatus13(){
 const v=$('save13');if(!v)return;
 const id=activeID13();
 v.textContent=id?(id===serialize(remembered13())?'已保存':'保存修改'):'保存方案'
}
function customView13(Q){
 const source=state.view==='source';
 const head='<div class="deskTitle13"><div><h1>自主拟音</h1><span>SkTTS 1.0 Beta</span></div><div class="studyVoice13">'+vox13()+ratePicker13()+'</div></div>';
 const tabs=segment13('Mode',[['edit','音标编辑'],['source','从字表取音']],source?'source':'edit','deskModes13')+
 xbtn13('Shelf',artIcon13('shelf',17)+'我的方案 <span id="planTotal13">'+savedPlans13().length+'</span>','','light13 shelfT13');
 return '<div class="desk13 lab13">'+head+'<div class="modeLine13">'+tabs+'</div>'+
 (source?sourcePage13():editPage13())+'<div class="xEnd13">'+xbtn13('IPAHelp',artIcon13('help',16)+'用法','','light13')+
 xbtn13('VoiceInfo','音源与许可','','light13')+jump('studio','','试听室 →','xBtn13 light13')+'</div></div>'
}
function editPage13(){
 const value=state.ipa||(!state.blank&&!state.q?demoIPA13:'');
 const ph='例如 kʰaːŋ51 或 tuŋ33 tuŋ35';
 const name=state.name||state.q||'';
 const reference=state.origin||'';
 return '<div class="editorGrid13"><section class="paper13 composer13"><div class="xSpread13"><h2>'+(name?e(clip(name,24)):'音节序列')+'</h2>'+
 '<div class="xLine13">'+xbtn13('Reset','清空','','light13')+xbtn13('Config',artIcon13('set',17)+'间隔','','light13')+'</div></div>'+
 (reference?'<div class="ref13"><span>参考　'+e(reference)+'</span>'+(state.base?xbtn13('Original','还原读式','','light13'):'')+'</div>':'')+
 (state.memo?'<p class="memo13">'+e(state.memo)+'</p>':'')+
 '<label class="notation13"><span class="hiddenLabel13">音标与调值</span><textarea id="ipa13" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" rows="3" placeholder="'+e(ph)+'">'+e(value)+'</textarea></label>'+
 '<div class="keys13">'+['ʰ','ŋ','ʔ','ə','ɑ','ɨ','ɕ','ʷ','ː'].map(k=>xbtn13('Key',raw(k),k,'key13')).join('')+xbtn13('Keys','更多','','light13')+'</div>'+
 '<div class="xNote13 noteLine13"><span>空格分音节，末尾可填调值</span><span id="count13"></span></div>'+
 '<div id="navigate13"></div><div id="row13" class="chips13"></div><div id="error13" role="status"></div><div id="compare13" hidden></div>'+
 '<div class="primaryLine13">'+xbtn13('Play',artIcon13('play')+'<span id="playText13">试听</span>','','prime13 big13','',' id="play13"')+
 xbtn13('Save',artIcon13('saved')+'<span id="save13">保存方案</span>','','soft13 big13','',' id="savePlan13"')+'</div>'+
 '<div class="bottomTools13">'+xbtn13('Copy',icon('copy')+'复制音标','','light13')+xbtn13('Mp3',artIcon13('download',16)+'导出 MP3','','light13','',' id="mp313"')+
 xbtn13('Examples','换个例子','','light13')+'</div></section>'+
 '<section class="paper13 tune13" id="tuner13"></section></div>'
}
function selectedPlan13(){return units13[clamp13(selected13,0,Math.max(0,units13.length-1))]}
function toneRead13(v){
 return v?raw(v+' '+toneLine13(v)):'未指定'
}
function exactNote13(r){
 if(r.label==='分段示读')return '<b>分段示读</b>　原式有两个主要元音，分段录制。请用 '+raw(phoneticLabel13(r.units[0]))+' 分别设置调值。';
 if(r.label==='独立分段')return '<b>独立分段</b>　直接取用双段读式中单独录好的这一段。';
 return '<b>整音节</b>　音段和调值都匹配已有录音。'
}
function renderTuner13(){
 const paper=$('tuner13');if(!paper)return;
 const r=selectedPlan13(),valid=r&&!r.error;
 const existing=valid?phones13().decompose(r.ipa):null;
 const body=existing||{a:'t',v:'u',c:'ŋ',long:false};
 const bank=studio13.vocab,tone=valid?r.tone:'',num=units13.length;
 const selectSegs='<div class="parts13">'+field13('start13','声母',[['','零声母'],...bank.on],body.a)+field13('vowel13','韵腹',bank.v,body.v)+field13('end13','韵尾',bank.c.map(v=>v||['','无']),body.c)+
 '<label class="long13"><input id="long13" type="checkbox"'+(body.long?' checked':'')+'><span>长音</span></label></div>';
 const glyph=pairedGlyphs13[selected13];
 const title=valid?'第 '+(selected13+1)+' 音节'+(glyph?' · <span class="han">'+e(glyph)+'</span>':''):'声韵选择';
 const main='<div class="xSpread13"><div class="tuningID13"><h2>'+title+'</h2>'+(valid?'<span class="method13 '+r.kind+'13">'+e(r.label)+'</span>':'')+'</div>'+
 '<div class="xLine13">'+(valid?xbtn13('Solo',horn+'单听','','soft13'):'')+xbtn13('Add',artIcon13('plus',16)+'加音节','','light13')+'</div></div>';
 const text=valid?'<div class="inspection13"><div class="focusIPA13">'+raw(r.ipa)+'<sup>'+e(tone)+'</sup></div><div class="targetLabel13">'+toneRead13(tone)+'</div></div>':'';
 const maker=existing||!valid?selectSegs+(!existing?xbtn13('UseParts','填入这个音节','','soft13'):''):
  '<details class="replace13"><summary>复合音段 · 换用声韵选择</summary>'+selectSegs+xbtn13('UseParts','替换这个音节','','soft13')+'</details>';
 const tips=valid?'<div class="origin13">'+(r.kind==='exact'?exactNote13(r):'<b>片段来源</b>　'+raw(r.from)+'。'+(r.kind==='join'?'在共同元音内衔接。':'')+(r.retune?(tone?'按设定的调形调整有声段。':'淡化录音原调，保留轻微起伏。'):'')+(r.lengthen?'延长韵腹。':''))+
  (r.notes.length?'<p>'+e(r.notes.join('。')+'。')+'</p>':'')+'</div>':'';
 const toneTools=valid?'<div class="toneSection13"><div class="xSpread13"><label for="valueTone13">五度调值 <small>1 低　5 高</small></label><input id="valueTone13" value="'+e(tone)+'" placeholder="未指定" inputmode="numeric" maxlength="3" autocomplete="off"></div>'+
 '<div class="tonePreset13">'+['','22','33','35','51','215'].map(k=>xbtn13('Tone',k||'留空',k,k===tone?'sel13':'','',' aria-pressed="'+(k===tone)+'"')).join('')+'</div>'+
 '<div id="contour13">'+(tone?graph13(tone,null,sex13,true):'<p class="xNote13 info13">这里只比较音段。需要声调时，请填相对调值。</p>')+'</div></div>':'';
 const controls=num>1||valid?'<div class="bottomTools13">'+xbtn13('Left','左移','','light13','',selected13===0?' disabled':'')+
 xbtn13('Right','右移','','light13','',selected13===num-1?' disabled':'')+
 xbtn13('Repeat','复制此音','','light13','',valid?'':' disabled')+xbtn13('Remove','移除','','light13 danger13')+'</div>':'';
 paper.innerHTML=main+text+maker+toneTools+tips+controls;
 if(existing){
  for(const id of ['start13','vowel13','end13','long13'])$(id).onchange=()=>applyParts13()
 }
 if($('valueTone13')){
  const input=$('valueTone13');
  input.oninput=()=>{
   const value=input.value;
   if(!/^[1-5]{0,3}$/.test(value)){
    input.setAttribute('aria-invalid','true');$('contour13').innerHTML='<p class="errorText13">调值只接受 1 至 5，共一至三位。</p>';
    for(const k of ['play13','mp313','savePlan13'])$(k).disabled=true;
    return
   }
   input.removeAttribute('aria-invalid');replaceTone13(value,true)
  };
  input.onblur=()=>{
   if(input.isConnected&&input.getAttribute('aria-invalid')){input.value=selectedPlan13()?.tone||'';refreshInput13()}
  }
 }
}
function syncTuner13(){
 const r=selectedPlan13();
 if(!r||r.error||!$('valueTone13'))return renderTuner13();
 const t=r.tone;
 const elt=document.querySelector('.targetLabel13');
 if(elt)elt.innerHTML=toneRead13(t);
 const sup=document.querySelector('.focusIPA13 sup');if(sup)sup.textContent=t;
 document.querySelectorAll('.tonePreset13 button').forEach(k=>{
  k.classList.toggle('sel13',k.dataset.v===t);k.setAttribute('aria-pressed',String(k.dataset.v===t))
 });
 $('contour13').innerHTML=t?graph13(t,null,sex13,true):'<p class="xNote13 info13">不指定历史调值，只比较音段。</p>';
 const badge=document.querySelector('#tuner13 .method13');
 if(badge){badge.textContent=r.label;badge.className='method13 '+r.kind+'13'}
 const note=document.querySelector('#tuner13 .origin13');
 if(note)note.innerHTML=(r.kind==='exact'?exactNote13(r):'原片段 '+raw(r.from)+'。'+(r.retune?t?'按所选调值调整。':'淡化原调。':'')+(r.lengthen?'延长韵腹。':''))+(r.notes.length?'<p>'+e(r.notes.join('。')+'。')+'</p>':'')
}
function refreshInput13(keepTone=false,typed=false){
 const area=$('ipa13');if(!area)return;
 const v=area.value.trim();
 const next=phones13().batch(v);
 pairedGlyphs13=alignGlyphs13(v?next:[],typed);
 units13=next;selected13=clamp13(selected13,0,Math.max(0,units13.length-1));
 const fault=units13.findIndex(q=>q.error);
 renderChips13(selected13);
 $('count13').textContent=(v?units13.length:0)+' 个音节';
 $('error13').innerHTML=fault<0||!v?'':'<p class="errorText13">第 '+(fault+1)+' 音节　'+e(units13[fault].error)+(units13.length>1?xbtn13('Locate','定位',fault,'light13'):'')+'</p>';
 $('playText13').textContent=units13.length>1?'连续试听':'试听';
 for(const id of ['play13','savePlan13','mp313'])$(id).disabled=!v||fault>=0;
 const q={ipa:v,blank:v?'':'yes'};setDraftState13(q);
 if(keepTone)syncTuner13();else renderTuner13();
 sourceCompare13();
 saveStatus13()
}
function captureIndex13(){
 const a=$('ipa13');if(!a)return;
 const prefix=a.value.slice(0,a.selectionStart);
 const found=prefix.split(/[\s,，、；;。·]+/).filter(Boolean);
 let n=Math.max(0,found.length-1);
 if(/[\s,，、；;。·]$/.test(prefix))n++;
 selected13=n
}
function mountLab13(){
 if(state.view==='source'){sourceStart13=0;mountSource13();return}
 selected13=0;fromIME13=false;chipStart13=0;
 const a=$('ipa13');
 if(!a)return;
 const typing=()=>{if(!fromIME13){stopAudio();captureIndex13();refreshInput13(false,true)}};
 a.addEventListener('compositionstart',()=>{fromIME13=true;stopAudio()});
 a.addEventListener('compositionend',()=>{fromIME13=false;typing()});
 a.oninput=ev=>{if(!ev.isComposing)typing()};
 a.onkeydown=ev=>{
  if(ev.key==='Enter'&&(ev.ctrlKey||ev.metaKey)&&!ev.isComposing&&!fromIME13){ev.preventDefault();if(!$('play13').disabled)$('play13').click()}
 };
 a.onclick=a.onkeyup=ev=>{
  if(fromIME13)return;
  const old=selected13;captureIndex13();if(old!==selected13)refreshInput13()
 };
 refreshInput13()
}
function assign13(seq,idx=selected13,keepTone=false){
 if(!seq.length)invalidateAlignment13();
 const text=seq.join(' ');
 stopAudio();const area=$('ipa13');area.value=text;
 selected13=Math.max(0,Math.min(idx,seq.length-1));
 const x=seq.slice(0,selected13+1).join(' ').length;
 area.setSelectionRange(x,x);refreshInput13(keepTone)
}
function texts13(){return value13().split(/[\s,，、；;。·]+/).filter(Boolean)}
function replaceTone13(t,keep=false){
 const r=selectedPlan13();if(!r||r.error||!/^[1-5]{0,3}$/.test(t))return;
 const v=texts13();v[selected13]=r.ipa+t;assign13(v,selected13,keep)
}
function applyParts13(){
 const x=texts13();
 x[selected13]=$('start13').value+$('vowel13').value+($('long13').checked?'ː':'')+$('end13').value+(selectedPlan13()?.tone||'');
 assign13(x)
}
function enterSymbol13(t){
 const a=$('ipa13');if(!a)return;
 const l=a.selectionStart,h=a.selectionEnd,v=a.value;
 if(t==='⌫'){
  const z=l===h?Array.from(v.slice(0,l)).slice(0,-1).join('').length:l;
  a.setRangeText('',z,h,'end')
 }else a.setRangeText(t,l,h,'end');
 stopAudio();captureIndex13();refreshInput13(false,true)
}
