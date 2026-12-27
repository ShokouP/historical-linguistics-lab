/* SPDX-License-Identifier: LicenseRef-MITNC-1.0 */
function gapAfter13(spec,i){
 if(i+1===spec.split)return .55;
 const v=spec.gaps?.[i];
 return Number.isFinite(v)?v:secondsGap13(spec)
}
async function togglePlayback13(){
 const ac=player.ctx,token=player.token,btn=$('soundPause');
 if(!ac||!player.live.length)return;
 try{
  if(ac.state==='running')await ac.suspend();else await ac.resume();
  if(token!==player.token)return;
  btn.textContent=ac.state==='running'?'暂停':'继续';
  if(ac.state!=='running')$('soundStatus').textContent='已暂停';
  else $('soundStatus').textContent='播放中'
 }catch(ex){notice('无法切换暂停状态，请重新播放。')}
}
// Retain a small look-ahead window. The next item is scheduled against the
// audio clock, including when the user has paused the context.
async function queueLong13(spec,ac,token){
 const n=spec.plans.length,rate=player.rate;
 let at=0,i=0,busy=false,current=null,finished=0;
 const tracks=new Map(),bar=$('soundStatus');
 const here=()=>player.token===token;
 function paint(){
  if(!here())return;
  let q=null;
  for(const tr of tracks.values())if(ac.currentTime>=tr.start&&ac.currentTime<tr.end){q=tr;break}
  if(current!==q){
   if(current?.el)current.el.classList.remove('phonNow');
   current=q;
   if(q){
    const ix=q.i-(spec.split||0)+(spec.startAt||0);
    if(!spec.verse&&ix>=0&&$('ipa13')&&!$('plan'+ix))renderChips13(ix);
    q.el=spec.verse?(typeof verseAt13==='function'?verseAt13(q.i):$('verseGlyph13x'+q.i)):ix<0?$('compare13'):$('plan'+ix);
    if(q.el)q.el.classList.add('phonNow');
    if(ac.state==='running')bar.textContent=(q.i+1)+' / '+n
   }
  }
  frame13=requestAnimationFrame(paint)
 }
 function failed(ex){
  if(!here())return;
  stopAudio(false);bar.textContent='播放中断';
  $('soundNote').textContent=ex?.help13?ex.message:'第 '+(finished+1)+' 个音节无法解码。请检查音频设置后重试。'
 }
 async function fill(){
  if(!here()||busy)return;
  busy=true;
  try{
   while(i<n&&here()&&tracks.size<5){
    const pos=i++,{b,trim}=await planBuffer13(spec.plans[pos],spec.gender,ac);
    if(!here())return;
    const s=ac.createBufferSource();s.buffer=b;s.playbackRate.value=rate;s.connect(ac.destination);
    at=Math.max(ac.currentTime+.045,at);
    const tr={i:pos,start:at,end:at+(b.duration-trim)/rate};
    tracks.set(pos,tr);
    s.onended=()=>{
     if(!here())return;
     tracks.delete(pos);try{s.disconnect()}catch(ex){}
     const k=player.live.indexOf(s);if(k>=0)player.live.splice(k,1);
     if(++finished===n){
      bar.textContent='已播完';clearPlayhead13();$('soundPause').hidden=true;
      if(player.button?.isConnected)player.button.setAttribute('aria-pressed','false');
      player.button=null
     }else fill()
    };
    player.live.push(s);s.start(at,trim);
    at=tr.end+gapAfter13(spec,pos)
   }
  }catch(ex){failed(ex)}finally{busy=false}
 }
 $('soundPause').hidden=false;bar.textContent='1 / '+n;
 paint();await fill()
}
