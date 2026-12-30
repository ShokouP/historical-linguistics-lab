/* SPDX-License-Identifier: LicenseRef-MITNC-1.0 */
const rateOptions13=()=>rates13.map(v=>'<option value="'+v+'"'+(player.rate===v?' selected':'')+'>'+rateLabel13(v)+'</option>').join('');
const speedIcon13='<svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4.3 18a9 9 0 1 1 15.4 0H4.3ZM12 14l5-6M7 10l1 1m4-5v1"/><circle cx="12" cy="14" r="1.15"/></svg>';
function ratePicker13(){
 return '<label class="ratePicker13" title="播放速度">'+speedIcon13+
 '<select data-pace13 aria-label="播放速度">'+rateOptions13()+'</select></label>'
}
function choicesRate13(current){
 return rates13.map(v=>'<button type="button" data-rate13="'+v+'" aria-label="'+(v===1?'原速':v+' 倍速')+'" aria-pressed="'+(v===current)+'">'+rateLabel13(v)+'</button>').join('')
}
function paintRate13(){
 const current=rateLabel13(player.rate);
 const button=$('soundSpeed');
 if(button){
  button.title='播放速度 · '+current;
  button.setAttribute('aria-label','播放速度，当前 '+current);
  if(mobile.systemRates)button.value=String(player.rate);
  else $('soundRate13').textContent=current;
  document.querySelectorAll('#soundRates13 [data-rate13]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.rate13===player.rate)))
 }
 document.querySelectorAll('select[data-pace13]').forEach(el=>{el.value=String(player.rate)})
}
function closeRates13(refocus=false){
 const panel=$('soundPop13');if(!panel||panel.hidden)return false;
 panel.hidden=true;
 panel.textContent='';
 $('soundSpeed').setAttribute('aria-expanded','false');
 if(refocus)$('soundSpeed').focus({preventScroll:true});
 return true
}
function chooseRate13(value){
 const rate=validRate13(value);
 if(rate===player.rate){paintRate13();return}
 const session=player.session13;
 const cursor=session?.cursor();
 player.rate=rate;keepLocal13('pace13',String(rate));paintRate13();
 if(session&&cursor)return playClips(session.spec,cursor)
}
function wireRates13(){
 const button=$('soundSpeed'),panel=$('soundPop13');
 document.addEventListener('change',ev=>{
  const el=ev.target;
  if(el.matches('select[data-pace13],select#soundSpeed'))chooseRate13(el.value)
 });
 paintRate13();
 // WebView uses the same single-choice Android dialog as the header control.
 // The new value is committed only on selection, so system Back is a no-op.
 if(mobile.systemRates)return;
 button.onclick=()=>{
  if(closeRates13())return;
  button.setAttribute('aria-expanded','true');
  panel.hidden=false;
  panel.innerHTML='<div id="soundRates13" class="rates13" role="toolbar" aria-label="选择播放速度">'+choicesRate13(player.rate)+'</div>';
  panel.querySelector('[aria-pressed="true"]').focus({preventScroll:true})
 };
 panel.onclick=event=>{
  const b=event.target.closest('[data-rate13]');if(!b)return;
  closeRates13(true);chooseRate13(b.dataset.rate13)
 };
 document.addEventListener('click',ev=>{
  if(!panel.hidden&&!button.contains(ev.target)&&!panel.contains(ev.target))closeRates13()
 },true);
 document.addEventListener('keydown',ev=>{
  if(panel.hidden)return;
  if(ev.key==='Escape'){ev.preventDefault();ev.stopImmediatePropagation();closeRates13(true);return}
  const group=$('soundRates13');
  if(!group||!group.contains(ev.target))return;
  const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}[ev.key];
  if(delta){
   const i=rates13.indexOf(+ev.target.dataset.rate13);
   group.children[(i+delta+rates13.length)%rates13.length].focus({preventScroll:true});ev.preventDefault()
  }
 },true);
 $('listening').addEventListener('focusout',ev=>{
  if(ev.relatedTarget&&!$('listening').contains(ev.relatedTarget))closeRates13()
 });
}
function audioCard(){
 player.rate=validRate13(readLocal13('pace13','1'));
 const el=document.createElement('div');
 const chevron='<svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M2 8l4-4 4 4"/></svg>';
 const menu=mobile.systemRates?
  '<label class="speedNative13"><select id="soundSpeed">'+rateOptions13()+'</select>'+chevron+'</label>':
  '<button type="button" id="soundSpeed" aria-expanded="false" aria-controls="soundPop13"><span id="soundRate13"></span>'+chevron+'</button>';
 el.setAttribute('aria-label','点读播放器');el.setAttribute('role','region');el.id='listening';el.hidden=true;
 el.innerHTML='<div class="saybody"><div class="sayhead"><span id="soundKind"></span><span id="soundStatus" role="status"></span>'+
 '<button type="button" id="soundAbout" aria-label="音源与说明">音源</button><button type="button" id="soundQuit" aria-label="收起点读并停止">×</button></div>'+
 '<div class="sayTitle13"><div class="sayname" id="soundCaption"></div><span aria-hidden="true" id="soundNow13"></span></div><div id="soundNote"></div>'+
 (mobile.systemRates?'':'<div id="soundPop13" hidden></div>')+
 '<div class="saytools">'+
 '<button type="button" id="soundPause" hidden>暂停</button>'+
 '<button type="button" id="soundAgain" title="从头重播" aria-label="重播"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10a9 9 0 1 1 1.7 7M3 4v6h6"/></svg><span>重播</span></button>'+
 menu+
 '<button type="button" id="soundStop" title="停止" aria-label="停止" hidden><svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><rect x="3" y="3" width="14" height="14" rx="2"/></svg><span>停止</span></button>'+
 '<button type="button" id="soundSwitch" hidden>换声</button><button type="button" id="soundMake" hidden>按此自拟</button></div></div>';
 document.body.appendChild(el);
 $('soundQuit').onclick=()=>stopAudio();
 $('soundStop').onclick=()=>stopAudio(false);
 $('soundPause').onclick=togglePlayback13;
 $('soundAgain').onclick=()=>playClips(player.last);
 $('soundMake').onclick=()=>importPlaying13(player.last);
 $('soundSwitch').onclick=()=>swapPlaying13(player.last);
 $('soundAbout').onclick=()=>{const s=player.last;stopAudio();showDetail(audioSources,s)};
 wireRates13();
 document.addEventListener('click',ev=>{
  const b=ev.target.closest('[data-hear]');
  if(!b||b.disabled)return;
  ev.preventDefault();ev.stopPropagation();
  if(b===player.button){stopAudio(false);return}
  playClips(heard13(b))
 },true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAudio()});
 window.addEventListener('pagehide',()=>stopAudio());
 $('drawer').addEventListener('close',()=>{if(!drawerOpen13()&&el.parentElement===$('drawer'))stopAudio()})
}
function drawerOpen13(){return $('drawer').open}
function movePlayer(){
 const bar=$('listening');
 if(!bar||bar.hidden)return;
 const host=drawerOpen13()?$('drawer'):document.body;
 if(bar.parentElement!==host)host.appendChild(bar)
}
