/* SPDX-License-Identifier: LicenseRef-MITNC-1.0 */
// Each "next" from the local document chooser admits precisely one block.
// PCM, decoded clips and encoded data all have bounded working sets, even for long texts.
function safeStem13(v,fallback='自拟音节'){
 const name=String(v||'').replace(/[\/\\<>:"|?*\x00-\x1F\u007F]/g,'').trim().replace(/[. ]+$/,'');
 return Array.from(name||fallback).slice(0,35).join('')
}
function fileReady13(){
 if(saveBusy13||mobile.saving||mobile.importText!==null){notice('请等待当前文件操作完成。');return false}
 if(!mobile.port){notice('保存文件需要在已安装的应用中操作。');return false}
 return true
}
function abortExport13(x,ex){
 if(mobile.saving!==x)return;
 nativeSend('abort');
 endMobile(ex?.help13?ex.message:'未能完整写入。请检查可用存储空间，再试一次。')
}
function binaryBlock13(x,bytes){
 if(mobile.saving!==x)return;
 if(!bytes.length||bytes.length>24576)throw Error('block size');
 if(!nativeSend('data',btoa(String.fromCharCode.apply(null,bytes))))throw Error('write')
}
function finishExport13(){
 if(!nativeSend('finish'))throw Error('save')
}
function readRange13(blob){
 return new Promise((resolve,reject)=>{
  const reader=new FileReader();
  reader.onload=()=>resolve(new Uint8Array(reader.result));
  reader.onerror=reader.onabort=()=>reject(Error('image buffer'));reader.readAsArrayBuffer(blob)
 })
}
async function saveVerseImage13(canvas,filename){
 if(!fileReady13())return false;
 saveBusy13=true;
 try{
  mobileProgress('准备高清诗笺…');
  const image=await new Promise((resolve,reject)=>canvas.toBlob(b=>b&&b.size?resolve(b):reject(Error('image')),'image/png'));
  const name=safeStem13(String(filename||'').replace(/\.png$/i,''),'诗笺')+'.png';
  if(nativeSend('save',name)){mobile.saving={image,offset:0};return true}
  return false
 }catch(ex){notice('图片未能生成，请换用较短的篇幅后再试。');return false}
 finally{saveBusy13=false;mobileProgress('')}
}
async function pumpPng13(x){
 if(x.busy||mobile.saving!==x)return;
 x.busy=true;
 try{
  if(x.offset>=x.image.size)return finishExport13();
  const bytes=await readRange13(x.image.slice(x.offset,x.offset+24576));
  if(mobile.saving!==x)return;
  x.offset+=bytes.length;
  mobileProgress('正在保存诗笺 '+Math.floor(x.offset*100/x.image.size)+'%');
  binaryBlock13(x,bytes)
 }catch(ex){abortExport13(x,ex)}finally{x.busy=false}
}
function chooseMp313(spec=null,filename=''){
 if(!fileReady13())return false;
 const plans=(spec?spec.plans:units13).slice();
 if(!plans.length||plans.some(q=>!q||q.error)){notice('请先检查音节。');return false}
 const job=spec?{...spec,plans}:{plans,gender:sex13,gap:gap13()};
 const title=filename||state.name||state.q||'自拟音节';
 let rate=player.rate;
 modal('导出 MP3',
  '<section class="mp3Form13"><div class="mp3Title13">'+e(clip(title,55))+'</div>'+
  '<div class="xNote13">'+vName13[job.gender]+' · '+plans.length+' 个音节 · 24 kHz</div>'+
  '<h3>导出速度</h3><div id="mp3Rates13" class="rates13" role="group" aria-label="导出速度">'+choicesRate13(rate)+'</div>'+
  '<p class="xNote13">默认跟随试听速度。改速只对本次导出生效，停顿按比例调整。变速尽量保持原调，细听声调建议用 1×。</p>'+
  '<div class="mp3Footer13">'+btn('close','取消','xBtn13 light13')+
  '<button id="saveMp313" type="button" class="xBtn13 prime13" aria-label="保存 MP3 · '+rateLabel13(rate)+'">'+artIcon13('download',17)+'<span id="mp3Label13" aria-live="polite" aria-atomic="true">保存 MP3 · '+rateLabel13(rate)+'</span></button></div></section>');
 const group=$('mp3Rates13'),save=$('saveMp313');
 group.onclick=event=>{
  const b=event.target.closest('[data-rate13]');
  if(!b)return;
  rate=validRate13(b.dataset.rate13);
  group.querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
  // WebView 83 can cache the button name when only its nested text changes.
  const caption='保存 MP3 · '+rateLabel13(rate);
  save.setAttribute('aria-label',caption);
  $('mp3Label13').textContent=caption
 };
 save.onclick=()=>{
  if(save.disabled||!$('drawer').open)return;
  save.disabled=true;close();exportMp313(job,title,rate)
 };
 return true
}
async function exportMp313(spec=null,filename='',speed=player.rate){
 const rate=validRate13(speed);
 if(!fileReady13())return false;
 const plans=spec?spec.plans.slice():units13.slice();
 if(!plans.length||plans.some(z=>!z||z.error)){notice('请先检查音节。');return false}
 saveBusy13=true;stopAudio();
 const gender=spec?spec.gender:sex13;
 const title=filename||state.name||state.q;
 const fn=(spec?.verse?'诗读_':'汉藏自拟_')+safeStem13(title)+'_'+vName13[gender]+(rate===1?'':'_'+rate+'x')+'.mp3';
 try{
  const AC=window.OfflineAudioContext||window.webkitOfflineAudioContext;
  if(!AC||!window.lamejs?.Mp3Encoder)cannot13('当前系统缺少 MP3 编码支持。请检查 Android WebView。');
  const ac=new AC(1,24000,24000);
  if(ac.sampleRate!==24000)cannot13('系统未能创建 24 kHz 音频环境。');
  const x={mp3stream:true,ac,plans,gender,rate,gap:spec?.gap??gap13(),gaps:spec?.gaps,index:0,
   encoder:new window.lamejs.Mp3Encoder(1,24000,96),bytes:new Uint8Array(0),flushed:false,pcmFrames:0,emitted:0,buffers:new Map()};
  if(nativeSend('save',fn)){mobile.saving=x;return true}
  return false
 }catch(ex){notice(ex?.help13?ex.message:'未能准备 MP3。请重新打开应用后再试。');return false}
 finally{saveBusy13=false}
}
function collectMp313(x,chunk){
 if(!chunk.length)return;
 const b=new Uint8Array(x.bytes.length+chunk.length);
 b.set(x.bytes);b.set(chunk,x.bytes.length);x.bytes=b
}
async function encodeNext13(x){
 const p=x.plans[x.index];
 const key=p.value+'|'+p.units.join('/')+'|'+p.kind;
 if(!x.buffers.has(key)){
  const original=await planBuffer13(p,x.gender,x.ac);
  if(mobile.saving!==x)return;
  const paced=await tempoBuffer13(x.ac,original,x.rate,()=>mobile.saving===x);
  if(mobile.saving!==x||!paced)return;
  x.buffers.set(key,paced);
  if(x.buffers.size>10)x.buffers.delete(x.buffers.keys().next().value)
 }
 if(mobile.saving!==x)return;
 const {b,trim}=x.buffers.get(key);
 if(b.sampleRate!==24000||b.numberOfChannels!==1)cannot13('音频格式不匹配。');
 const pcm=b.getChannelData(0).subarray(Math.round((trim||0)*24000));
 const tail=x.index===x.plans.length-1?0:Math.round(rateTime13(gapAfter13(x,x.index),x.rate)*24000);
 if(tail<0||tail>48000||!pcm.length)cannot13('音节间隔或长度超出范围。');
 const v=new Int16Array(pcm.length+tail);
 for(let j=0;j<pcm.length;j++)v[j]=Math.round(clamp13(pcm[j],-1,1)*32767);
 x.pcmFrames+=v.length;
 // A single encoder runs from the first to the last syllable. Never append separate MP3 files.
 const more=[];
 for(let j=0;j<v.length;j+=1152){
  const chunk=x.encoder.encodeBuffer(v.subarray(j,j+1152));
  if(chunk.length)more.push(new Uint8Array(chunk))
 }
 const block=new Uint8Array(more.reduce((a,k)=>a+k.length,0));
 let t=0;for(const k of more){block.set(k,t);t+=k.length}
 collectMp313(x,block);x.index++
}
async function pumpMp313(x){
 if(x.busy||mobile.saving!==x)return;
 x.busy=true;
 const limit=23040; // 80 complete MPEG-2 Layer III frames at 24 kHz and 96 kbit/s
 try{
  while(x.bytes.length<limit&&!x.flushed){
   if(x.index<x.plans.length){
    const start=performance.now();
    await encodeNext13(x);
    if(mobile.saving!==x)return;
    mobileProgress('导出 MP3 · '+rateLabel13(x.rate)+'　'+x.index+' / '+x.plans.length+' 音节');
    if(performance.now()-start>12||x.index%3===0)await new Promise(r=>setTimeout(r,0));
    if(mobile.saving!==x)return
   }else{
    collectMp313(x,new Uint8Array(x.encoder.flush()));x.flushed=true;
    x.buffers.clear();x.encoder=null;
    if(x.bytes.length%288||x.emitted+x.bytes.length===0)throw Error('encoder frame')
   }
  }
  if(!x.bytes.length&&x.flushed)return finishExport13();
  const send=x.bytes.subarray(0,Math.min(limit,x.bytes.length));
  if(send.length%288)throw Error('frame');
  x.bytes=x.bytes.slice(send.length);x.emitted+=send.length;
  binaryBlock13(x,send)
 }catch(ex){abortExport13(x,ex)}finally{x.busy=false}
}
