/* SPDX-License-Identifier: LicenseRef-MITNC-1.0 */
function gapAfter13(spec,i){
 if(i+1===spec.split)return .55;
 const v=spec.gaps?.[i];
 return Number.isFinite(v)?v:secondsGap13(spec)
}
function position13(spec,i){
 if(spec.verse)return verseAt13(i);
 if(spec.plans){
  if(spec.saved||!$('ipa13'))return null;
  const k=spec.one??(i-(spec.split||0)+(spec.startAt||0));
  if(k<0)return $('compare13');
  if(!$('plan'+k))renderChips13(k);
  return $('plan'+k)
 }
 return spec.seq?$('serie'+spec.seq+'x'+i):null
}
function timedPoem13(id){
 if(!id.startsWith('j'))return null;
 const k=+id.slice(1),j=Math.floor(k/10),part=k%5;
 const poem=studio13.books[j].voices[sexOf13(id)],words=[];
 poem.lines.forEach((line,r)=>{
  if(part&&r!==part-1)return;
  const base=part?0:line.s;
  line.words.forEach((v,i)=>words.push({
   begin:(base+v[4])/1000,end:(base+v[5])/1000,
   node:'vword'+r+'x'+i,text:v[0]+'　'+v[1]+v[2]
  }))
 });
 return words
}
async function togglePlayback13(){
 const session=player.session13,ac=player.ctx,b=$('soundPause');
 if(!session||!ac||!session.ready||session.toggling)return;
 session.toggling=true;
 try{
  if(ac.state==='running')await ac.suspend();else await ac.resume();
  if(player.session13!==session)return;
  session.paused=ac.state!=='running';
  b.textContent=session.paused?'继续':'暂停';
  session.refresh()
 }catch(ex){if(player.session13===session)notice('无法切换暂停状态，请重新播放。')}
 finally{session.toggling=false}
}
// The cursor is in original time, even within a syllable or gap.
async function queueClips13(session,ac,resume){
 const {spec,rate}=session,n=spec.ids.length;
 const here=()=>player.session13===session;
 const tracks=new Map(),status=$('soundStatus'),current=$('soundNow13');
 const words=timedPoem13(spec.ids[0]);
 let next=resume.index,at=0,busy=false,finished=next,last=next-1;
 let active=null,highlight='',prevStatus='';
 function inTrack(){
  const t=ac.currentTime;
  for(const tr of tracks.values())if(t>=tr.at&&t<tr.end)return tr;
  return null
 }
 session.cursor=()=>{
  const t=ac.currentTime,paused=session.ready?ac.state!=='running':session.paused;
  for(const tr of tracks.values()){
   if(t<tr.end)return {index:tr.i,offset:tr.offset+Math.max(0,t-tr.at)*rate,
    delay:Math.max(0,tr.at-t)*rate,paused}
  }
  if(!session.ready)return {...resume,paused};
  if(last+1<n)return {index:last+1,offset:0,delay:Math.max(0,at-t)*rate,paused};
  return null
 };
 function showStatus(i){
  const word=session.paused?'已暂停':'播放中',count=n>1?(i+1)+' / '+n:'';
  const message=count?(session.paused?'已暂停 · '+count:count):word;
  if(message!==prevStatus){status.textContent=message;prevStatus=message}
 }
 function paint(){
  if(!here())return;
  const tr=inTrack(),t=tr?tr.offset+(ac.currentTime-tr.at)*rate:0;
  const word=words&&tr?words.find(w=>t>=w.begin&&t<w.end):null;
  const key=word?word.node:tr&&!words?String(tr.i):'';
  if(key!==highlight||active&&!active.isConnected){
   if(active)active.classList.remove('phonNow');
   highlight=key;
   active=word?$(word.node):tr&&!words?position13(spec,tr.i):null;
   if(active)active.classList.add('phonNow');
   let label='';
   if(word)label=word.text;
   else if(tr&&spec.plans&&(n>1||spec.verse)){
    const glyph=active?.dataset.glyph||active?.querySelector('.unitGlyph13 b')?.textContent||'';
    label=(glyph?glyph+'　':'')+spec.plans[tr.i].value
   }else if(tr&&n>1&&spec.ids[tr.i].startsWith('u')){
    label=(spec.steps?.[tr.i]?spec.steps[tr.i]+' · ':'')+phoneticLabel13(Math.floor(+spec.ids[tr.i].slice(1)/2))
   }
   if(label)current.textContent=label
  }
  if(tr)showStatus(tr.i);
  frame13=session.paused?0:requestAnimationFrame(paint)
 }
 session.refresh=()=>{
  if(!here())return;
  if(frame13)cancelAnimationFrame(frame13);
  showStatus(inTrack()?.i??Math.min(finished,n-1));
  paint()
 };
 async function fill(){
  if(busy||!here())return;
  busy=true;
  try{
   // Bound decoding to five clips, including in long manuscripts.
   while(next<n&&tracks.size<5&&here()){
    const i=next++;
    const raw=spec.plans?await planBuffer13(spec.plans[i],spec.gender,ac):await decodeClip(spec.ids[i],ac);
    if(!here())return;
    const sound=await tempoBuffer13(ac,raw,rate,here);
    if(!here()||!sound)return;
    const {b,trim=0}=sound;
    const offset=i===resume.index?Math.min(resume.offset,Math.max(0,(b.duration-trim)*rate-.001)):0;
    const start=trim+offset/rate;
    const src=ac.createBufferSource();src.buffer=b;
    // A suspended context has a fixed clock. Never add pre-roll to its
    // cursor, or each speed change would move the first word farther away.
    const now=ac.currentTime,lead=session.paused?0:.012;
    at=session.ready?Math.max(now+lead,at):now+Math.max(lead,resume.delay/rate);
    const tr={i,at,offset,end:at+b.duration-start};
    tracks.set(i,tr);last=i;
    src.onended=()=>{
     if(!here())return;
     tracks.delete(i);
     try{src.disconnect()}catch(ex){}
     const index=player.live.indexOf(src);if(index>=0)player.live.splice(index,1);
     if(++finished===n){finishPlayer13('已播完');return}
     fill()
    };
    player.live.push(src);
    if(start>trim+.001){
     const gain=ac.createGain();src.connect(gain);gain.connect(ac.destination);
     gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(1,at+.005)
    }else src.connect(ac.destination);
    src.start(at,start);
    at=tr.end+rateTime13(gapAfter13(spec,i),rate);
    if(!session.ready){
     session.ready=true;
     const pause=$('soundPause');
     pause.textContent=session.paused?'继续':'暂停';
     pause.hidden=!session.paused&&n<2&&raw.b.duration-(raw.trim||0)<1.4;
     showStatus(i);paint();
     if(spec.verse&&!resume.paused&&!resume.index&&!resume.offset&&!resume.delay)revealVerse13()
    }
   }
  }catch(ex){
   if(here())failPlayback13(session,ex,Math.max(1,next))
  }finally{busy=false}
 }
 await fill()
}
