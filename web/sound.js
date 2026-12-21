/* The client plays mastered clips referenced by the catalogue. No TTS service. */
let voices,arts,guideBook;
async function audioInit(){
 if(!voices)[voices,arts,guideBook]=await Promise.all(['humidx','histidx','guide'].map(load));
}
const player={ctx:null,token:0,bank:new Map(),decoded:new Map(),live:[],last:null,rate:1,button:null};
const horn='<svg class="ic" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3zM15.8 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg>';
function soundButton(ids,label,note='',text='',mode=''){
 let accessible='点读 · '+label;
 return '<button class="hear '+(text?'withText ':'')+mode+'" type="button" data-hear="'+e(ids.join(','))+'" data-caption="'+e(label)+'" data-annotation="'+e(note)+'" title="'+e(accessible)+'" aria-label="'+e(accessible)+'" aria-pressed="false">'+horn+(text?'<span>'+e(text)+'</span>':'')+'</button>'
}
function spellKey(text){
 let a=String(text).toLowerCase().replace(/u:/g,'ü').replace(/v/g,'ü').normalize('NFD').replace(/u\u0308/g,'v');
 let n=a.match(/[1-5]$/), marks=a.match(/[\u0304\u0301\u030c\u0300]/g)||[];
 if(n&&marks.length||marks.length>1)return '';
 let tone=n?n[0]:marks.length?String('\u0304\u0301\u030c\u0300'.indexOf(marks[0])+1):'5';
 let letters=a.replace(/[\u0304\u0301\u030c\u0300]/g,'').replace(/[1-5]$/,'');
 let id=letters+tone;
 return /^[a-z]+[1-5]$/.test(id)&&voices.m[id]?id:''
}
function modernSound(spelling,word='',text=''){
 if(!voices||!spelling)return '';
 const a=spelling.trim().split(/[\s'’·-]+/),keys=a.map(spellKey);
 if(!a.length||a.length>24||keys.some(x=>!x))return '';
 const ids=keys.map(k=>'h'+voices.m[k][0]);
 return soundButton(ids,'普通话 · '+(word?word+'  ':'')+spelling,ids.length>1?'真人单音节逐字播放，不含自然连读与变调。':'真人单音节 · Audio-CMN',text)
}
function pyList(s,c=''){
 return uniq(s.split(/\s+/).filter(Boolean)).map(w=>'<span class="sline">'+raw(w)+modernSound(w,c)+'</span>').join(' ')||none
}
function fieldSound(lang,word,text=''){
 const i=voices?.other[lang+'|'+word];
 if(i==null)return '';
 return soundButton(['h'+i],(D?dName(lang):lang)+' · '+word,'真人录音 · 按语种和词头匹配。方言、语境或词义可能与词条不同。',text)
}
function soundRoute(i){
 const path=arts?.modes?.[i];
 return path==='D'?'OC26D 整音节':path==='A'?'规则发音与 OC26D 韵尾校正':'规则发音与神经声码器'
}
function demonstration(sys,value,name,flag='',text=''){
 const item=arts?.entries[sys+':'+value];
 if(!item||/[ⓧⓍ]/.test(flag))return '';
 const [id,ipa,ids,unc]=item;
 const notes=ids.map(i=>arts.explanations[i]).join('');
 const info='SkTTS v0.7 · '+soundRoute(id)+'。'+(unc===2?'部分音段 · ':unc?'有疑点 · ':'')+
  (sys==='m2'?'五度调号按相对音高近似。':'比较音段用，不据调类猜测调值。')+notes;
 return soundButton(['p'+id],name+' · '+value+'  ['+ipa+']',info,text,'recon')
}
function oldSound(j,value,flag='',text=''){
 return demonstration(j,value,selected[j-1],flag,text)
}
function listenGuide(k,label='听讲解'){
 const a=guideBook?.[k];if(!a)return '';
 return soundButton(['g'+k],a.title,a.text,label+' · AI','guideAudio')
}
function listenList(rows,label,text='顺次对听'){
 const picked=rows.filter(a=>a[0]&&a[1]&&!/[ⓧⓍ]/.test(a[2]||'')&&arts.entries[a[0]+':'+a[1]]);
 if(picked.length<2)return '';
 const used=picked.map(([sys,v])=>arts.entries[sys+':'+v]);
 return soundButton(used.map(x=>'p'+x[0]),label,picked.map(([sys,v,flag,name])=>(name||selected[sys-1])+' '+v).join(' → ')+'。按表中顺序播放，音段为近似值。',text,'recon')
}
function resolveClip(id){
 const num=+id.slice(1), head=id[0];
 const z=n=>('00'+Math.floor(n)).slice(-3);
 if(head==='b'&&num>=0&&num<101&&Number.isInteger(num))return ['pbvoice',num,.035];
 if(head==='p'&&num>=0&&num<arts.count&&Number.isInteger(num)){
  const pub=num<arts.open, idx=pub?num:num-arts.open;
  return [(pub?'v':'z')+z(idx/arts.batch),idx%arts.batch,.035]
 }
 if(head==='h'&&num>=0&&num<Object.keys(voices.m).length+Object.keys(voices.other).length&&Number.isInteger(num)){
  if(!voices.trim)voices.trim=new Map(Object.values(voices.m).map(x=>[x[0],x[1]]));
  return ['h'+z(num/32),num%32,Math.max(0,(voices.trim.get(num)||0)-24)/1000]
 }
 if(head==='g'&&Object.hasOwn(guideBook,id.slice(1)))return ['intro_'+id.slice(1),0,0];
 throw Error('无对应音频')
}
async function decodeClip(id,ac){
 if(player.decoded.has(id))return player.decoded.get(id);
 const [part,n,trim]=resolveClip(id);
 if(!player.bank.has(part)){
  player.bank.set(part,unzip(part).catch(ex=>{player.bank.delete(part);throw ex}));
  if(player.bank.size>4)player.bank.delete(player.bank.keys().next().value);
 }
 const arr=await player.bank.get(part),data=atob(arr[n]),bytes=new Uint8Array(data.length);
 for(let i=0;i<bytes.length;i++)bytes[i]=data.charCodeAt(i);
 const b=await ac.decodeAudioData(bytes.buffer);
 // Level only the simulated sounds for comfortable comparisons.
 if(id[0]==='p'||id[0]==='b'){
  const p=b.getChannelData(0);let peak=0,energy=0;
  for(let n=0;n<p.length;n++){peak=Math.max(peak,Math.abs(p[n]));energy+=p[n]*p[n]}
  const gain=Math.min(1.65,.82/Math.max(.0001,peak),.119/Math.max(.001,Math.sqrt(energy/p.length)));
  for(let n=0;n<p.length;n++)p[n]*=gain
 }
 const out={b,trim:trim<b.duration-.12?trim:0};
 player.decoded.set(id,out);if(player.decoded.size>24)player.decoded.delete(player.decoded.keys().next().value);
 return out
}
function stopAudio(hide=true){
 player.token++;
 for(const source of player.live){source.onended=null;try{source.stop()}catch{}try{source.disconnect()}catch{}}
 player.live=[];
 if(player.button?.isConnected)player.button.setAttribute('aria-pressed','false');
 player.button=null;
 const bar=$('listening');
 if(bar){if(hide)bar.hidden=true;else $('soundStatus').textContent='已停止'}
}
function movePlayer(){
 const bar=$('listening');
 if(!bar||bar.hidden)return;
 const host=$('drawer').open?$('drawer'):document.body;
 if(bar.parentElement!==host)host.appendChild(bar);
}
async function playClips(spec){
 stopAudio();const token=player.token;
 if(!spec||!spec.ids.length||spec.ids.length>24)return;
 player.last=spec;player.button=spec.button;player.button?.setAttribute('aria-pressed','true');
 const bar=$('listening');bar.hidden=false;movePlayer();
 const type=spec.ids[0][0];
 $('soundKind').textContent=(type==='p'||type==='b')?'SkTTS v0.7 · 合成示意':type==='g'?'AI 合成讲解 · MiniMax':'真人录音';
 $('soundCaption').textContent=spec.label;
 $('soundNote').textContent=spec.note+(player.rate!==1?'　慢放会降低音高。':'');
 $('soundStatus').textContent='读取中';
 $('soundSpeed').textContent=player.rate===1?'1×':'0.8×';
 try{
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!AC)throw Error('当前系统不支持音频播放');
  if(!player.ctx||player.ctx.state==='closed')player.ctx=new AC();
  const ac=player.ctx;
  if(ac.state!=='running')await ac.resume();
  const buf=await Promise.all(spec.ids.map(k=>decodeClip(k,ac)));
  if(token!==player.token)return;
  let t=ac.currentTime+.03,played=0;
  $('soundStatus').textContent=buf.length===1?'播放中':'1 / '+buf.length;
  for(const {b,trim}of buf){
   const item=ac.createBufferSource();item.buffer=b;item.playbackRate.value=player.rate;item.connect(ac.destination);
   item.onended=()=>{
    if(token!==player.token)return;
    try{item.disconnect()}catch{}
    if(++played<buf.length){$('soundStatus').textContent=(played+1)+' / '+buf.length;return}
    player.live=[];$('soundStatus').textContent='已播完';
    player.button?.setAttribute('aria-pressed','false');player.button=null;
   };
   player.live.push(item);item.start(t,trim);
   t+=(b.duration-trim)/player.rate+((type==='p'||type==='b')?.32:.06)
  }
 }catch(ex){
  if(token!==player.token)return;
  stopAudio(false);$('soundStatus').textContent='无法播放';
  $('soundNote').textContent='请检查系统的音频解码和播放设置。未调用外部服务。'
 }
}
function audioCard(){
 const el=document.createElement('div');
 el.setAttribute('aria-label','点读播放器');el.setAttribute('role','region');el.id='listening';el.hidden=true;
 el.innerHTML='<div class="saybody"><div class="sayhead"><span id="soundKind"></span><span id="soundStatus" role="status"></span><button id="soundQuit" aria-label="收起点读并停止">×</button></div><div class="sayname" id="soundCaption"></div><div id="soundNote"></div><div class="saytools"><button id="soundAgain">重播</button><button id="soundSpeed" title="切换速度并从头播放，慢速会降低音高" aria-label="切换速度，慢速会降低音高">1×</button><button id="soundStop">停止</button><button id="soundAbout">音源与说明</button></div></div>';
 document.body.appendChild(el);
 $('soundQuit').onclick=()=>stopAudio();
 $('soundStop').onclick=()=>stopAudio(false);
 $('soundAgain').onclick=()=>playClips(player.last);
 $('soundSpeed').onclick=()=>{player.rate=player.rate===1?.8:1;playClips(player.last);};
 $('soundAbout').onclick=()=>{let s=player.last;stopAudio();showDetail(audioSources,s)};
 document.addEventListener('click',ev=>{
  const el=ev.target.closest('[data-hear]');
  if(!el)return;
  ev.preventDefault();ev.stopPropagation();
  if(el===player.button){stopAudio(false);return}
  playClips({ids:el.dataset.hear.split(','),label:el.dataset.caption,note:el.dataset.annotation,button:el})
 },true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAudio()});
 window.addEventListener('pagehide',()=>stopAudio());
 $('drawer').addEventListener('close',()=>{if(el.parentElement===$('drawer'))stopAudio()})
}
function creditsOf(a){
 return '<div class="sourcebox">'+url(a.url,a.title)+para(e(a.copyright||a.author)+' · '+url(a.license_url,a.license))+hint(e(a.notes||''))+'</div>'
}
async function audioSources(s){
 const meta=await load('creditsrec'),a=meta.cmn;
 const ids=s&&s.ids?s.ids:[];
 const highlights=ids.filter(x=>x[0]==='h').map(x=>+x.slice(1)-Object.keys(voices.m).length).filter(x=>x>=0);
 const top=highlights.map(i=>creditsOf(meta.other[i])).join('');
 return ['点读说明与许可',top+group('怎样比较音值',para('所有音频已在制包前录好或生成。仅播放条目绑定的固定片段，不上传检索词。不同方案即使拼写接近，也可能表达不同的分析。没有录音的异读留空。')+
 para('本版用 '+url('https://github.com/ShokouP/ShokouTTSv0.5/releases/tag/v0.7.0','SkTTS v0.7')+' 预制。OC26D 整音节示意按已验证的简单音段匹配。其他读式用规则控制音段、附标与时长，以神经声码器重合成，部分韵尾还参考 OC26D 的频谱。单条播放时可见生成方法。复辅音、清化、咽化和塞尾均有近似。')+
 para('潘悟云栏按原栏五度调号示意相对升降。其余各栏只演示音段，不按现代字音补调值。相同的音段可共用一段音频，不能据此判断原有区别不存在。音位栏不按字面点读。慢放会降低音高，请在原速下比较。'))+
 para('SkTTS 模型与新示意中一安有权许可的原创部分适用 LicenseRef-MITNC-1.0。旧版授权继续有效。现代参照与上游数据保留各自许可。'+url('https://github.com/ShokouP/ShokouTTSv0.5/blob/v0.7.0/oc26d/SOURCES.md','语料与处理说明')+'　'+url('https://github.com/jyutnet/jyutnet-cantonese-syllables','粵音資料集叢')+'、Google FLEURS（Conneau 等，2022）、PBOC（Nulll，26.11.21）按 '+url('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0')+' 署名。现代音节与语句曾经裁切、重采样和统计。真人录音及讲解另见下方。')+
 group('普通话真人录音 · '+N(Object.keys(voices.m).length)+' 段',para(e(a.citation))+url(a.version_url,'固定版本')+'　'+url(a.license_url,'CC BY-SA 4.0')+para(e(a.notes))+a.sources.map(creditsOf).join(''))+
 group('其他语言真人录音 · '+meta.other.length+' 段',para('保留原文件。音源逐条标注，点词形还可查词典。同一书写形式可能有不同读法。')+details('逐条查看署名与许可',meta.other.map((z,i)=>fieldSound(z.lang,z.word,z.word)+creditsOf(z)).join('')))+
 group('普通话讲解',para('本项目撰写文稿，使用 MiniMax 合成讲解。成品中的讲解均标明 AI 合成。')+Object.keys(guideBook).map(k=>para(listenGuide(k,guideBook[k].title)+' '+e(guideBook[k].text))).join(''))]
}
audioCard();
