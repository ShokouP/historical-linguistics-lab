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
 return {ids,label:el.dataset.caption,note:el.dataset.annotation,button:el,glyph:el.dataset.symbol||'',seq:el.dataset.seq||'',steps:el.dataset.steps13?JSON.parse(el.dataset.steps13):null}
}
function sexOf13(id){
 return id[0]==='u'?+id.slice(1)%2:id[0]==='j'?Math.floor(+id.slice(1)/5)%2:null
}
function swapPlaying13(spec){
 if(!spec)return;
 if(spec.plans){
  const gender=1-spec.gender;
  changeVoice13(gender,false);
  return playClips({...spec,gender})
 }
 const ids=spec.ids.map(k=>{
  let n=+k.slice(1);
  if(k[0]==='u')return 'u'+(n^1);
  if(k[0]==='j')return 'j'+((Math.floor(n/5)^1)*5+n%5);
  return k
 });
 const g=sexOf13(ids[0]);if(g==null)return;
 const fromHero=spec.button?.closest('.heroTop13');
 changeVoice13(g,false);
 const button=fromHero?document.querySelector('.hero13 .heroTop13 [data-hear]'):spec.button;
 return playClips({...spec,ids,button})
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
 const glyph=spec.glyph||singleGlyph13(),target=singleGlyph13();
 return openCustom13(sid,target&&glyph.includes(target)?target:glyph,spec.label)
}
function finishPlayer13(message){
 player.session13=null;
 player.live=[];
 clearPlayhead13();
 if(player.button?.isConnected)player.button.setAttribute('aria-pressed','false');
 player.button=null;
 if(!$('listening'))return;
 $('soundNow13').textContent='';
 $('soundPause').hidden=true;$('soundPause').textContent='暂停';
 $('soundStop').hidden=true;
 $('soundStatus').textContent=message
}
function stopAudio(hide=true){
 player.token++;
 for(const source of player.live){
  source.onended=null;
  try{source.stop()}catch(ex){}
  try{source.disconnect()}catch(ex){}
 }
 finishPlayer13(hide?'':'已停止');
 closeRates13();
 if(hide&&$('listening'))$('listening').hidden=true
}
function failPlayback13(session,ex,index=1){
 if(player.session13!==session)return;
 stopAudio(false);
 $('soundStatus').textContent=index>1?'播放中断':'无法播放';
 $('soundNote').textContent=ex?.help13?ex.message:arts?.preview?'预览仅载入原版 300 条核验音频。':
  (index>1?'第 '+index+' 个音节无法解码。':'')+'请检查系统的音频解码和播放设置，或重新打开应用。未调用外部服务。'
}
async function audioContext13(paused=false){
 const AC=window.AudioContext||window.webkitAudioContext;
 if(!AC)throw Error('当前系统不支持音频播放');
 if(!player.ctx||player.ctx.state==='closed')player.ctx=new AC();
 const ac=player.ctx;
 if(paused&&ac.state==='running')await ac.suspend();
 else if(!paused&&ac.state!=='running')await ac.resume();
 return ac
}
function secondsGap13(spec){
 return spec.plans?(spec.gap==null?.17:spec.gap):spec.ids[0][0]==='u'?.32:.06
}
async function playClips(spec,resume={index:0,offset:0,delay:0,paused:false}){
 stopAudio(false);
 if(!spec||!spec.ids.length)return;
 const session={spec,rate:player.rate,paused:resume.paused,ready:false,cursor:()=>resume};
 player.session13=session;
 player.last=spec;player.button=spec.button;
 if(player.button?.isConnected)player.button.setAttribute('aria-pressed','true');
 const bar=$('listening');bar.hidden=false;movePlayer();
 const type=spec.ids[0][0],isManual=!!spec.plans,mixed=!isManual&&new Set(spec.ids.map(sexOf13)).size>1;
 const g=isManual?spec.gender:sexOf13(spec.ids[0]);
 const sex=mixed?'男女声':vName13[g];
 $('soundKind').textContent=spec.verse?'诗词创作 · '+sex:isManual?'自主拟音 · '+sex:type==='u'||type==='j'?'SkTTS 1.0 Beta · '+sex:type==='g'?'AI 合成讲解 · MiniMax':'真人录音';
 $('soundMake').hidden=isManual||!(type==='u'&&(spec.ids.length===1||mixed&&spec.ids.every(k=>Math.floor(+k.slice(1)/2)===Math.floor(+spec.ids[0].slice(1)/2)))||type==='j'&&+spec.ids[0].slice(1)%5>0&&!mixed);
 $('soundSwitch').hidden=!isManual&&(g==null||mixed);
 $('soundSwitch').textContent='换'+(vName13[1-g]||'声');
 $('soundCaption').textContent=clip(spec.label||'',96);
 $('soundNote').textContent=spec.note||'';
 $('soundStatus').textContent='读取中';
 $('soundStop').hidden=false;
 paintRate13();
 try{
  const ac=await audioContext13(resume.paused);
  if(session!==player.session13)return;
  await queueClips13(session,ac,resume)
 }catch(ex){failPlayback13(session,ex)}
}
