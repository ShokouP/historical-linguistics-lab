/* SPDX-License-Identifier: LicenseRef-MITNC-1.0 */
let frame13=0;
function clearPlayhead13(){
 if(frame13){cancelAnimationFrame(frame13);frame13=0}
 document.querySelectorAll('.phonNow').forEach(x=>x.classList.remove('phonNow'))
}
function heard13(el){
 let ids=el.dataset.hear.split(',');
 if(el.dataset.auto13||new Set(ids.map(sexOf13)).size===1)ids=ids.map(k=>{
  const n=+k.slice(1);
  if(k[0]==='u')return voiceId13(Math.floor(n/2));
  if(k[0]==='j')return 'j'+(10*Math.floor(n/10)+5*sex13+n%5);
  return k
 });
 return {ids,label:el.dataset.caption,note:el.dataset.annotation,button:el,glyph:el.dataset.symbol||'',seq:el.dataset.seq||''}
}
function sexOf13(id){
 return id[0]==='u'?+id.slice(1)%2:id[0]==='j'?Math.floor(+id.slice(1)/5)%2:null
}
function swapPlaying13(spec){
 if(!spec)return;
 if(spec.plans){
  const gender=1-spec.gender;
  changeVoice13(gender,false);
  return playClips({...spec,gender,button:null})
 }
 const ids=spec.ids.map(k=>{
  let n=+k.slice(1);
  if(k[0]==='u')return 'u'+(n^1);
  if(k[0]==='j')return 'j'+((Math.floor(n/5)^1)*5+n%5);
  return k
 });
 const g=sexOf13(ids[0]);if(g==null)return;
 changeVoice13(g,false);
 return playClips({...spec,ids,button:null})
}
function importPlaying13(spec){
 if(!spec||spec.plans)return;
 const ids=spec.ids;
 if(ids[0][0]==='j'){
  const j=+ids[0].slice(1),l=j%5;
  if(!l)return;
  return poemCustom13(Math.floor(j/10),l-1)
 }
 const sid=Math.floor(+ids[0].slice(1)/2);if(!arts.u[sid])return;
 return openCustom13(sid,spec.glyph||singleGlyph13(),spec.label)
}
function playhead13(spec,ac,tracks,token,rate){
 const marked=[];
 if(spec.ids[0][0]==='j'){
  const k=+spec.ids[0].slice(1),j=Math.floor(k/10),part=k%5;
  const poet=studio13.books[j].voices[sexOf13(spec.ids[0])];
  poet.lines.forEach((l,r)=>{
   if(part&&r!==part-1)return;
   l.words.forEach((v,i)=>marked.push([tracks[0][0]+((part?0:l.s)+v[4])/(1000*rate),tracks[0][0]+((part?0:l.s)+v[5])/(1000*rate),'vword'+r+'x'+i]))
  })
 }else if(spec.plans||spec.seq){
  for(let i=0;i<tracks.length;i++)marked.push([tracks[i][0],tracks[i][1],spec.verse?'verseGlyph13x'+i:spec.plans?(spec.split&&i<spec.split?'compare13':'plan'+(spec.one==null?i-(spec.split||0)+(spec.startAt||0):spec.one)):'serie'+spec.seq+'x'+i])
 }
 if(!marked.length)return;
 let active=null;
 function step(){
  if(player.token!==token)return;
  const q=marked.find(x=>ac.currentTime>=x[0]&&ac.currentTime<x[1]);
  const el=q?$(q[2]):null;
  if(el!==active){if(active)active.classList.remove('phonNow');if(el)el.classList.add('phonNow');active=el}
  if(ac.currentTime<tracks[tracks.length-1][1])frame13=requestAnimationFrame(step)
  else clearPlayhead13()
 }
 step()
}
async function audioContext13(){
 const AC=window.AudioContext||window.webkitAudioContext;
 if(!AC)throw Error('当前系统不支持音频播放');
 if(!player.ctx||player.ctx.state==='closed')player.ctx=new AC();
 const ac=player.ctx;
 if(ac.state!=='running')await ac.resume();
 return ac
}
function secondsGap13(spec){
 return spec.plans?(spec.gap==null?.17:spec.gap):spec.ids[0][0]==='u'?.32:.06
}
async function playClips(spec){
 stopAudio();const token=player.token;
 if(!spec||!spec.ids.length)return;
 player.last=spec;player.button=spec.button;
 if(player.button)player.button.setAttribute('aria-pressed','true');
 const bar=$('listening');bar.hidden=false;movePlayer();
 const type=spec.ids[0][0],isManual=!!spec.plans,mixed=new Set(spec.ids.map(sexOf13)).size>1;
 const g=isManual?spec.gender:sexOf13(spec.ids[0]);
 const sex=mixed?'男女声':vName13[g];
 $('soundKind').textContent=spec.verse?'诗词创作 · '+sex:isManual?'自主拟音 · '+sex:type==='u'||type==='j'?'SkTTS 1.0 Beta · '+sex:type==='g'?'AI 合成讲解 · MiniMax':'真人录音';
 $('soundMake').hidden=isManual||!(type==='u'&&(spec.ids.length===1||mixed&&spec.ids.every(k=>Math.floor(+k.slice(1)/2)===Math.floor(+spec.ids[0].slice(1)/2)))||type==='j'&&+spec.ids[0].slice(1)%5>0&&!mixed);
 $('soundSwitch').hidden=!isManual&&(g==null||mixed);
 $('soundSwitch').textContent='换'+(vName13[1-g]||'声');
 $('soundCaption').textContent=clip(spec.label||'',96);
 $('soundNote').textContent=(spec.note||'')+(player.rate!==1?'　慢放会降低音高。':'');
 $('soundStatus').textContent='读取中';
 $('soundSpeed').textContent=player.rate===1?'1×':'0.8×';
 try{
  const ac=await audioContext13();if(token!==player.token)return;
  let buf=[];
  if(isManual&&spec.plans.length>6)return await queueLong13(spec,ac,token);
  if(isManual)buf=await customBuffers13(spec,ac,token);
  else{
   for(let j=0;j<spec.ids.length;j+=4){
    buf.push(...await Promise.all(spec.ids.slice(j,j+4).map(k=>decodeClip(k,ac))));
    if(token!==player.token)return
   }
  }
  if(token!==player.token)return;
  if(buf.length!==spec.ids.length)throw Error('分段数不符');
  let time=ac.currentTime+.045,played=0;const tracks=[],rate=player.rate;
  $('soundPause').hidden=buf.length<2&&buf[0].b.duration<2;
  $('soundStatus').textContent=buf.length===1?'播放中':'1 / '+buf.length;
  for(const {b,trim}of buf){
   const item=ac.createBufferSource();item.buffer=b;item.playbackRate.value=rate;item.connect(ac.destination);
   item.onended=()=>{
    if(token!==player.token)return;
    try{item.disconnect()}catch(ex){}
    if(++played<buf.length){$('soundStatus').textContent=(played+1)+' / '+buf.length;return}
    player.live=[];$('soundStatus').textContent='已播完';clearPlayhead13();$('soundPause').hidden=true;
    if(player.button?.isConnected)player.button.setAttribute('aria-pressed','false');player.button=null
   };
   tracks.push([time,time+(b.duration-trim)/rate]);player.live.push(item);item.start(time,trim);
   time+=(b.duration-trim)/rate+gapAfter13(spec,tracks.length-1)
  }
  playhead13(spec,ac,tracks,token,rate)
 }catch(ex){
  if(token!==player.token)return;
  stopAudio(false);$('soundStatus').textContent='无法播放';
  $('soundNote').textContent=ex&&ex.help13?ex.message:arts?.preview?'预览仅载入原版 300 条核验音频。':'请检查系统的音频解码和播放设置，或重新打开应用。未调用外部服务。'
 }
}
