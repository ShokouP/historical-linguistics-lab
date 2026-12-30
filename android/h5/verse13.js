/* SPDX-License-Identifier: LicenseRef-MITNC-1.0
   Sentence patterns only. Examples are written for this editor, not copied from the speech bank. */
const verseForms13=[
 ["wj","五言","五言绝句","5555",0,"过桥","夜静溪桥小，风来水月分。船头灯一动，惊起半江云。"],
 ["wl","五言","五言律诗","55555555",0,"山居","小院连山色，柴门对晚晴。云从檐下过，泉在竹边鸣。叶落棋盘静，风来月影明。山翁无别事，独坐数秋声。"],
 ["w","五言","五言自由行","5",0,"归舟","水上生明月，舟中有故人。相逢无一语，先问旧时春。春在门前树，开花又一轮。"],
 ["qj","七言","七言绝句","7777",0,"夜渡","一叶轻舟过小桥，满船星影入秋潮。忽然两岸无灯火，只有青山水底摇。"],
 ["ql","七言","七言律诗","77777777",0,"晚春","一夜轻雷过小楼，满城春水向东流。青苔自上无人径，白鸟双飞古渡头。庭外落花知雨重，书中折柳记前游。平安欲寄三行字，唤住桥南一叶舟。"],
 ["q","七言","七言自由行","7",0,"放纸船","雨后山家开竹门，一溪新水过前村。儿童折纸为船放，小犬相随到柳根。船到桥南人不见，满溪花影过黄昏。"],
 ["yjn","词牌","忆江南","35775",0,"春信","春来早，池水碧于天。小院无人风自扫，桃花有意倚墙眠。香到石阶前。"],
 ["rml","词牌","如梦令","6656226",0,"听雨","小雨藏身何处？一院青苔无语。风入竹林时，又落两三行雨。轻数，轻数，一滴一声归路。"],
 ["hxs","词牌","浣溪沙","777777",3,"纸舟","小雨初晴燕子低，两行新柳拂长堤。纸舟一叶下清溪。船上不曾题一字，风来却有白云随。过桥还带落花飞。"],
 ["bsz","词牌","卜算子","55755575",4,"寄书","门外一江潮，案上灯花小。欲寄平安只两行，写到东方晓。春水送归舟，隔岸青山绕。一纸家书向北飞，燕子应先到。"],
 ["psm","词牌","菩萨蛮","77555555",4,"山村","山村一夜春风起，吹来万点桃花雨。花落小溪中，桥边流水红。隔林闻笑语，试问春何处？人指竹篱边，新茶一缕烟。"],
 ["xjy","词牌","西江月","66766676",4,"花香","竹外一声鸡唱，溪头几户炊烟。小桥新雨水连天。白鸟低飞不见。树下卖花人过，门前小女争先。挑来一朵压诗笺。香到明年开卷。"],
 ["free","自由","自由诗","",0,"河边","我在河边写信，写到故乡的名字，风翻了一页，水面就多了一行春天。"]
].map(([id,group,name,pattern,splitAt,title,example])=>({
 id,group,name,splitAt,title,example,lengths:Array.from(pattern,Number)
}));
const verseThemes13=[['paper','宣纸'],['ink','墨色'],['red','朱砂']];
function verseForm13(id){return verseForms13.find(f=>f.id===id)||verseForms13[0]}
function verseTarget13(form,i){return form.lengths.length===1?form.lengths[0]:form.lengths[i]}

// Offsets use UTF-16 for setSelectionRange. Counts and audio positions use Unicode code points.
function verseRows13(text){
 const ends=/[，,。．.；;！？?!：:／/\r\n\u2028\u2029]+/gu;
 const rows=[];let start=0,n=0;
 for(;;){
  const m=ends.exec(text),raw=text.slice(start,m?m.index:text.length),line=raw.trim();
  if(line){
   const chars=Array.from(line),han=chars.filter(isHan);
   const other=chars.filter(c=>!isHan(c)&&!/[\s、·…—「」『』（）()《》〈〉“”‘’〔〕【】﹑～˙"']/u.test(c));
   const from=start+raw.indexOf(line);
   if(han.length||other.length){
    rows.push({line,han,other,from,to:from+line.length,offset:n,mark:m?m[0].trim():''});
    n+=han.length
   }else if(rows.length&&/^[」』）》〉”’〕】"']+$/u.test(line)){
    const prev=rows[rows.length-1];
    prev.line+=line;prev.to=from+line.length
   }
  }
  if(!m)break;
  start=ends.lastIndex
 }
 return rows
}
function verseJoin13(lines,form,marks=[]){
 const points={yjn:'，。，，。',rml:'，。，。，，。',hxs:'，。。，。。',xjy:'，。。。，。。。'};
 return lines.map((line,i)=>{
  const punct=marks[i]||((i===lines.length-1)?'。':(points[form.id]||'')[i]||(i%2?'。':'，'));
  return (i&&i===form.splitAt?'\n':'')+line+punct
 }).join('\n')
}
function verseReflow13(rows,form){
 // Only redivide plain Han. Keep embedded punctuation, quotations and mixed text intact.
 if(!form.lengths.length||rows.some(r=>r.line.replace(/\s/g,'')!==r.han.join('')))
  return verseJoin13(rows.map(r=>r.line),form,rows.map(r=>r.mark));
 const chars=[],marks=new Map();
 for(const r of rows){
  for(const ch of r.han)chars.push(ch);
  if(r.mark)marks.set(chars.length,r.mark)
 }
 const lines=[],punct=[];
 for(let i=0;i<chars.length;){
  const size=form.lengths[lines.length%form.lengths.length];
  lines.push(chars.slice(i,i+size).join(''));i=Math.min(chars.length,i+size);
  punct.push(marks.get(i))
 }
 return verseJoin13(lines,form,punct)
}

function blankVerse13(v={}){
 const pick=k=>typeof v?.[k]==='string'?v[k]:'';
 return {form:verseForm13(v?.form).id,title:pick('title'),author:pick('author'),text:pick('text'),
  scheme:pick('scheme')||'m2',theme:verseThemes13.some(a=>a[0]===v?.theme)?v.theme:'paper',
  picked:pick('picked').split('.').every(x=>/^u?[0-9]*$/.test(x))?pick('picked'):'',filled:pick('filled')}
}
let verseBook13,verseStored13;
function verseBank13(){
 const raw=readLocal13('verse13');
 if(!verseBook13||raw!==verseStored13){
  let v;
  try{v=JSON.parse(raw)}catch(ex){}
  verseStored13=raw;
  verseBook13={current:blankVerse13(v?.current),saved:Array.isArray(v?.saved)?v.saved.map(blankVerse13):[]}
 }
 return verseBook13
}
function verseHas13(v){return !!(v.title.trim()||v.author.trim()||v.text.trim())}
// The source editor can return a reading only to the unchanged draft that opened it.
// A new tab, a reloaded page or an unrelated source lookup has no matching in-memory visit.
let verseVisit13;
function verseVisitStart13(draft,piece,at){
 const id=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);
 const snapshot=JSON.stringify(draft);
 verseVisit13={id,q:piece.lines.join('，'),at,picked:piece.picked,filled:piece.filled,snapshot,stored:readLocal13('verse13')};
 return id
}
function mountVerseReturn13(dest,lookup){
 const visit=verseVisit13;
 if(!visit||!dest||!lookup?.result||state.t!=='custom'||state.view!=='source'||state.verseid!==visit.id)return;
 const row=document.createElement('div'),button=document.createElement('button'),note=document.createElement('span');
 row.className='vReturn13';button.className='xBtn13 soft13';button.type='button';
 button.id='verseReturn13';button.textContent='带回诗稿';
 note.textContent='保留逐字选读和自填音。';
 row.append(button,note);dest.insertBefore(row,dest.firstChild);
 button.onclick=async()=>{
  const bank=verseBank13();
  if(verseVisit13!==visit||state.verseid!==visit.id||state.q!==visit.q||$('sourceQ13')?.value.trim()!==visit.q||
     lookup.word!==Array.from(visit.q).filter(isHan).join(''))return notice('诗句已变动，未覆盖原稿。请从诗稿重新校音。');
  if(JSON.stringify(bank.current)!==visit.snapshot||readLocal13('verse13')!==visit.stored)
   return notice('原稿已修改，未覆盖。请从诗稿重新校音。');
  if(lookup.scheme==='own'||lookup.scheme==='all')return notice('请选定一套字表再带回，或在这里带入编辑。');
  const picked=[],filled=[];
  for(const r of lookup.result){
   const choice=r.options[r.selected];
   if(choice?.personal){
    picked.push(r.previous>=0?'u'+(r.previous+1):'u');filled.push(choice.term)
   }else{
    picked.push(r.selected<0?'':String(r.selected+1));filled.push('')
   }
  }
  bank.current={...bank.current,scheme:lookup.scheme,picked:picked.join('.').replace(/\.+$/,''),filled:filled.join('.').replace(/\.+$/,'')};
  const prior=visit.picked.split('.'),terms=visit.filled.split('.');
  const changed=picked.findIndex((value,i)=>(value||'0')!==prior[i]||filled[i]!==(terms[i]||''));
  verseVisit13=null;stopAudio();
  await render({t:'verse',q:''},true,'replace');
  if($('verseAudioHint13')){
   (verseAt13(changed<0?visit.at:changed)||$('verseAudioHint13')).scrollIntoView({block:'center'});notice('选读已带回诗稿。')
  }
 }
}
function verseChoice13(rows,oldRows,picked,before=Infinity){
 // A changed span loses its readings. Both unchanged ends, including homographs, keep theirs.
 if(!picked)return '';
 const a=oldRows.flatMap(r=>r.han),b=rows.flatMap(r=>r.han);
 const old=picked.split('.'),cur=[];
 let start=0;
 while(start<before&&start<a.length&&a[start]===b[start]){cur[start]=old[start];start++}
 for(let i=a.length-1,j=b.length-1;i>=start&&j>=start&&a[i]===b[j];i--,j--)cur[j]=old[i];
 return cur.join('.').replace(/\.+$/,'')
}
// On the first tap reserve space for the floating controls. Prefer showing
// the whole reading card, or just the scored text on a shorter screen.
// Do not pull the page back after a user scroll, pause or speed change.
function revealVerse13(){
 const box=$('verseRecite13'),bar=$('listening');
 if(!box||box.hidden||!bar||bar.hidden)return;
 const rect=box.getBoundingClientRect(),controls=bar.getBoundingClientRect();
 if(rect.right<=controls.left||rect.left>=controls.right)return;
 const top=12,end=controls.top-12;
 if(end-top<80)return;
 const card=box.closest('.vAudio13')?.getBoundingClientRect();
 const target=card&&card.height<=end-top?card:rect;
 const dy=Math.min(target.top-top,Math.max(0,target.bottom-end));
 if(Math.abs(dy)>1)window.scrollBy(0,Math.round(dy))
}
function verseAt13(i){
 const box=$('verseRecite13');if(!box||box.hidden)return null;
 if(!$('verseGlyph13x'+i))box.showPart?.(i);
 const glyph=$('verseGlyph13x'+i);
 if(glyph&&(glyph.offsetTop<box.scrollTop||glyph.offsetTop+glyph.offsetHeight>box.scrollTop+box.clientHeight))
  box.scrollTop=Math.max(0,glyph.offsetTop-8);
 return glyph
}
function versePage13(){
 const groups=[...new Set(verseForms13.map(f=>f.group))];
 const forms=groups.map(name=>'<optgroup label="'+name+'">'+verseForms13.filter(f=>f.group===name)
  .map(f=>'<option value="'+f.id+'">'+f.name+'</option>').join('')+'</optgroup>').join('');
 const schemes=choices13().filter(([k])=>k!=='all'&&k!=='own');
 const themes=verseThemes13.map(([id,label])=>'<button type="button" class="xBtn13" data-verse-theme="'+id+'"><i aria-hidden="true"></i>'+label+'</button>').join('');
 const keyRow=['，','。','？','！','换行'].map((v,i)=>'<button type="button" class="xBtn13" data-verse-mark="'+i+'">'+v+'</button>').join('');
 const btn=(id,label,style='',key='')=>'<button type="button" id="verse'+id+'13" class="xBtn13 '+style+'">'+(key?artIcon13(key,17):'')+label+'</button>';
 const seed=typeof composePoem13!=='function'?'':'<div class="vSeed13">'+
  '<label><span>主题</span><select id="verseSeed13" aria-label="起稿主题">'+['江夜','春山','秋思','送别'].map(v=>'<option>'+v+'</option>').join('')+'</select></label>'+
  btn('Compose','本地起稿','soft13','pen')+'</div>';
 return '<div class="desk13" id="verseDesk13">'+
 '<div class="deskTitle13"><div><h1>诗词创作</h1><span id="verseStatus13" role="status"></span></div>'+
 '<div class="vTools13">'+btn('New','新作','light13','plus')+btn('Drafts','草稿 <span id="verseSaved13"></span>','','saved')+'</div></div>'+
 '<section id="verseShelf13" class="paper13" hidden><div class="xSpread13"><h2>本机草稿</h2>'+btn('Keep','另存当前稿','soft13')+'</div>'+
 '<p class="xNote13">当前稿自动保留。新作、载入示例或换稿时，原稿会留在这里。</p><div id="verseEntries13"></div></section>'+
 '<div class="vGrid13"><section class="paper13 vSheet13" aria-label="写作">'+
 '<div class="vBar13"><label><span class="hiddenLabel13">诗体或词牌</span><select id="verseForm13">'+forms+'</select></label>'+
 '<div class="vTools13">'+btn('Undo','撤销','light13')+btn('Example','载入示例','light13','book')+'</div></div>'+
 '<div class="vHeading13"><label><span class="hiddenLabel13">题目</span><input id="verseTitle13" placeholder="题目" autocomplete="off"></label>'+
 '<label><span class="hiddenLabel13">署名</span><input id="verseAuthor13" placeholder="署名" autocomplete="off"></label></div>'+
 '<div class="vRule13"><span id="verseRule13"></span><output id="verseCount13" for="verseText13"></output></div>'+
 '<label class="vBody13"><span class="hiddenLabel13">正文</span><textarea id="verseText13" rows="4" aria-describedby="verseHint13" spellcheck="false" autocomplete="off" placeholder="写下诗句，或粘贴全文&#10;用逗号、句号或换行分句"></textarea></label>'+
 '<div class="vMarks13">'+keyRow+btn('Format','按谱分句','light13')+'</div>'+
 '<div id="verseMeter13" aria-label="逐句字数"></div><p id="verseHint13" class="xNote13" aria-live="polite"></p>'+
 seed+'<p class="xNote13 vCaption13">'+(seed?'本机按所选句式起稿。':'')+'只校字数，平仄和押韵请自校。</p></section>'+
 '<div class="vOutputs13"><section class="paper13 vAudio13">'+
 '<div class="xSpread13 vAudioHead13"><h2>拟音朗读</h2><div class="vVoice13">'+vox13()+ratePicker13()+'</div></div>'+
 '<div class="vTuning13">'+field13('verseScheme13','取音方案',schemes,'m2','aria-label="取音方案"')+
 '<label class="vIpaSwitch13"><input type="checkbox" id="verseShowIpa13" aria-controls="verseRecite13" checked>显示音标</label></div>'+
 '<div id="verseRecite13" role="region" tabindex="0" aria-label="逐字读音与跟读" hidden></div><div id="verseRepage13" class="vPages13" hidden></div>'+
 '<p id="verseAudioHint13" class="xNote13" role="status"></p>'+
 '<details id="verseReadings13" hidden><summary id="verseAltLabel13"></summary><div id="verseReadingRows13"></div></details>'+
 '<div class="vActions13">'+btn('Play','试听全文','prime13 big13','play')+btn('Mp3','导出 MP3','soft13 big13','download')+'</div>'+
 '<div class="vFoot13">'+btn('Source','按字校音与补音','light13','pen')+xbtn13('VoiceInfo','音源与许可','','light13')+'</div></section>'+
 '<section class="paper13 vArt13"><div class="xSpread13"><h2>诗笺</h2><span class="xNote13">图片不带句末标点</span></div>'+
 '<div class="vThemes13" role="group" aria-label="诗笺配色">'+themes+'</div>'+
 '<div class="vActions13">'+btn('Preview','预览诗笺','big13')+btn('SaveImage','导出图片','soft13 big13','download')+'</div>'+
 '<p class="xNote13" id="verseImageHint13" role="status"></p><div id="verseImage13" hidden></div>'+
 '</section></div></div></div>'
}

function initVerse13(){
 const root=$('verseDesk13');if(!root)return;
 const el=name=>$('verse'+name+'13');
 const bank=verseBank13(),text=el('Text'),shelf=el('Shelf'),reader=el('Readings');
 const cutText=(s,n)=>Array.from(s).slice(0,n).join('');
 let v=bank.current,form=verseForm13(v.form),rows=[],undo=null,meterAt=0,choiceAt=0;
 let audioReady=false,audioBusy=false,choices=[],cache=new Map(),audioScheme='';
 const recite=el('Recite'),showIpa=el('ShowIpa');
 showIpa.checked=readLocal13('verseIpa13')!=='off';
 recite.classList.toggle('vNoIpa13',!showIpa.checked);
 showIpa.onchange=()=>{
  const anchor=recite.querySelector('.phonNow')||Array.from(recite.querySelectorAll('[data-glyph]')).find(g=>g.offsetTop+g.offsetHeight>recite.scrollTop);
  recite.classList.toggle('vNoIpa13',!showIpa.checked);
  if(anchor)verseAt13(+anchor.dataset.index);
  keepLocal13('verseIpa13',showIpa.checked?'on':'off')
 };
 let recitation=[],readingStart=0;
 let picture=null,pictureEpoch=0,pictureBusy=false;
 const current=()=>root.isConnected&&$('verseDesk13')===root;
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 function archive(){
  if(!verseHas13(v)||bank.saved.some(d=>same(v,d)))return false;
  bank.saved.unshift({...v});return true
 }
 function persist(){
  bank.current=v;
  const raw=JSON.stringify(bank),stored=keepLocal13('verse13',raw);
  if(stored)verseStored13=raw;
  const status=el('Status'),label=stored?(verseHas13(v)?'草稿已存本机':'本机自动存稿'):'暂存本次，未写入本机';
  if(status.textContent!==label)status.textContent=label;
  status.classList.toggle('vWarn13',!stored);
  el('Saved').textContent=bank.saved.length||'';
  el('Keep').disabled=!verseHas13(v)
 }
 function showShelf(){
  el('Drafts').setAttribute('aria-expanded',String(!shelf.hidden));
  if(shelf.hidden)return;
  el('Entries').innerHTML=bank.saved.map((d,i)=>{
   const name=d.title.trim()||'无题',sample=d.text.trim().replace(/\s+/g,' ');
   return '<div class="vEntry13"><button type="button" data-verse-open="'+i+'"><span>'+e(cutText(name,32))+'</span><small>'+
    e([verseForm13(d.form).name,cutText(d.author.trim(),14),cutText(sample,36)].filter(Boolean).join(' · '))+'</small></button>'+
    '<button type="button" class="xBtn13 light13 danger13" data-verse-delete="'+i+'">删除</button></div>'
  }).join('')||'<p class="xNote13 vEmpty13">还没有其他稿件。</p>'
 }
 function paintDraft(){
  form=verseForm13(v.form);
  el('Title').value=v.title;el('Author').value=v.author;text.value=v.text;
  el('Form').value=v.form;el('Scheme').value=v.scheme;
  if(el('Scheme').selectedIndex<0){v.scheme='m2';el('Scheme').value=v.scheme;v.picked=v.filled=''}
  el('Undo').hidden=!undo;reader.open=false;
  rows=verseRows13(v.text);meterAt=choiceAt=readingStart=0;
  frame();meter();checkAudio();clearPicture();themeButtons();showShelf();persist()
 }
 function replace(next,stash=true,remember=true){
  next=blankVerse13(next);
  if(same(next,v)){notice('当前就是这一稿。');return}
  stopAudio();
  if(stash)archive();
  undo=remember?{...v}:null;
  v=next;shelf.hidden=true;paintDraft()
 }
 function frame(){
  const n=form.lengths.length,fixed=n>1;
  const rule=form.splitAt?'双调 · 上下片各 '+form.splitAt+' 句':
   form.group==='词牌'?'单调 · '+n+' 句':fixed?n+' 句 · 每句 '+form.lengths[0]+' 字':
   n?'每句 '+form.lengths[0]+' 字 · 句数不限':'句数、字数不限';
  el('Rule').textContent=rule;
  el('Format').textContent=form.group==='自由'?'整理标点':'按谱分句';
  text.rows=Math.max(4,n>1?n+(form.splitAt?1:0):Math.min(8,Math.max(4,rows.length)))
 }
 function meter(){
  const pattern=form.lengths,fixed=pattern.length>1,goal=pattern.reduce((a,b)=>a+b,0);
  const total=rows.reduce((n,r)=>n+r.han.length,0);
  el('Count').textContent=rows.length+' 句 · '+total+(fixed?' / '+goal:'')+' 字';
  const count=Math.max(rows.length,pattern.length),size=16;
  meterAt=Math.min(Math.max(0,meterAt),Math.max(0,Math.floor((count-1)/size))*size);
  let cards='';
  for(let i=meterAt;i<Math.min(meterAt+size,count);i++){
   const r=rows[i],want=verseTarget13(form,i),n=r?.han.length||0;
   const tone=!r?'vEmptyMeter13':want&&want!==n||fixed&&!want?'vMismatch13':'vFit13';
   const label='第 '+(i+1)+' 句，'+n+' 字'+(want?'，应为 '+want+' 字':fixed?'，超出句式':'');
   if(form.splitAt&&(i===0||i===form.splitAt))cards+='<span class="vPart13">'+(i?'下片':'上片')+'</span>';
   cards+='<button type="button" data-verse-line="'+i+'" class="vCell13 '+tone+'" title="'+label+'" aria-label="'+label+'">'+
    '<small>'+(i+1)+'</small><span>'+(r?n:'–')+(want?'/'+want:' 字')+'</span></button>'
  }
  if(count>size)cards+='<div class="vPages13">'+pager('meter',meterAt,size,count,'句')+'</div>';
  el('Meter').innerHTML=cards;
  el('Meter').classList.toggle('vSplit13',!!form.splitAt&&count<=pattern.length);
  el('Meter').style.setProperty('--verse-parts',String(form.splitAt||4));
  const bad=rows.findIndex((r,i)=>verseTarget13(form,i)&&r.han.length!==verseTarget13(form,i));
  const diff=fixed?pattern.length-rows.length:0;
  const problems=[];
  if(bad>=0){
   const n=rows[bad].han.length-verseTarget13(form,bad);
   problems.push('第 '+(bad+1)+' 句'+(n>0?'多':'少')+' '+Math.abs(n)+' 字')
  }
  if(diff&&rows.length)problems.push((diff>0?'还差 ':'多出 ')+Math.abs(diff)+' 句');
  if(form.id==='rml'&&rows[5]&&rows[4].han.join('')!==rows[5].han.join(''))problems.push('本式第 5、6 句相叠');
  const hint=el('Hint');
  hint.classList.toggle('vWarn13',!!problems.length);
  hint.textContent=problems.length?problems.join('，')+'。':!rows.length?
   (form.id==='rml'?'本式第 5、6 句相叠。':'标点不计字数。'):(fixed?'句数和句长相符。':pattern.length?'句长相符。':'')+'点字数可定位到该句。';
  el('Format').disabled=!rows.length
 }
 function pager(kind,at,limit,count,unit){
  const go=(name,pos,off)=>'<button type="button" class="xBtn13 light13" data-verse-'+kind+'="'+pos+'"'+(off?' disabled':'')+'>'+name+'</button>';
  return go('上一组',at-limit,!at)+'<span>'+(at+1)+'–'+Math.min(at+limit,count)+' / '+count+' '+unit+'</span>'+go('下一组',at+limit,at+limit>=count)
 }
 function focusLine(i){
  const r=rows[i],from=r?.from??text.value.length,to=r?.to??from;
  text.focus();text.setSelectionRange(from,to);
  const before=text.value.slice(0,from).split('\n').length-1;
  text.scrollTop=Math.max(0,(before-1)*parseFloat(getComputedStyle(text).lineHeight))
 }
 function format(){
  if(!rows.length)return;
  const next=verseReflow13(rows,form);
  if(next===v.text)return notice('已按当前句式排列。');
  const reread=verseRows13(next);
  replace({...v,text:next,picked:verseChoice13(reread,rows,v.picked),filled:verseChoice13(reread,rows,v.filled)},false)
 }
 function example(){
  const sample=verseRows13(form.example);
  replace({form:v.form,theme:v.theme,scheme:v.scheme,title:form.title,
   text:verseJoin13(sample.map(r=>r.line),form,sample.map(r=>r.mark))})
 }
 async function generate(){
  if(typeof composePoem13!=='function')return;
  const snapshot=JSON.stringify(v),button=el('Compose');
  const lengths=form.lengths.length===1?Array(4).fill(form.lengths[0]):form.lengths.length?form.lengths.slice():[5,7,5,7];
  button.disabled=true;
  try{
   const seed=await composePoem13({theme:el('Seed').value,form:form.name,lengths});
   if(!current()||JSON.stringify(v)!==snapshot)return;
   if(!Array.isArray(seed?.lines)||seed.lines.length!==lengths.length||
     !seed.lines.every((line,i)=>typeof line==='string'&&Array.from(line).filter(isHan).length===lengths[i]))throw Error('句长不符');
   replace({form:v.form,theme:v.theme,scheme:v.scheme,title:seed.title||'',text:verseJoin13(seed.lines,form)});
   button.textContent='再起一稿';
   el('Title').scrollIntoView({block:'nearest'})
  }catch(ex){if(current())notice('这次未能按句式起稿，原稿已保留。')}
  finally{button.disabled=false}
 }

 // Keep the original 1-based option number so a manual choice survives the trip to the IPA editor.
 function readings(ch,preferred=''){
  if(!cache.has(ch)){
   const src=formsFor13(ch,v.scheme),seen=new Set(),list=[];
   src.forEach((o,i)=>{
    const key=o.sid+'|'+o.flag;
    if(!seen.has(key)){seen.add(key);list.push({o,num:i+1})}
   });
   cache.set(ch,{src,list})
  }
  const {src,list}=cache.get(ch);
  const num=Number(preferred),opt=src[num-1];
  if(!opt||list.some(item=>item.num===num))return list;
  // The source editor distinguishes different dictionary rows even when the recording is identical.
  return list.map(item=>item.o.sid===opt.sid&&item.o.flag===opt.flag?{num,o:opt}:item)
 }
 function audioButtons(){
  el('Play').disabled=el('Mp3').disabled=audioBusy||!audioReady;
  el('Source').disabled=audioBusy||!rows.some(r=>r.han.length)||rows.some(r=>r.other.length);
  el('AudioHint').classList.toggle('vWarn13',!!rows.length&&!audioReady)
 }
 function checkAudio(){
  if(v.scheme!==audioScheme){cache.clear();audioScheme=v.scheme}
  const missing=new Set(),foreign=new Set(),picked=v.picked.split('.'),filled=v.filled.split('.');
  let n=0,selected=0,flags=0,personal=0;
  choices=[];recitation=[];
  rows.forEach((r,line)=>{
   r.other.forEach(c=>foreign.add(c));
   r.han.forEach((ch,j)=>{
    const i=n++,glyph={ch,line,j,end:j===r.han.length-1?r.mark:''};
    recitation.push(glyph);
    const listed=readings(ch,picked[i]);
    let options=listed;
    if(filled[i]){
     const plan=phones13().single(filled[i]);
     if(!plan.error){
      const num=/^u/.test(picked[i]||'')?picked[i]:'u'+(Number(picked[i])||'');
      options=options.concat({num,o:{personal:true,term:plan.value,context:'本次自填',plan}})
     }
    }
    if(!options.length){missing.add(ch);glyph.missing=true;return}
    const manual=options.find(x=>String(x.num)===picked[i]),chosen=manual||options[0];
    // Display the very same reading we send to verseReading13. Zero keeps
    // the implicit first reading undecided in the separate source editor.
    glyph.term=chosen.o.term;
    glyph.pick=(manual||chosen.o.personal||listed.length===1&&!chosen.o.flag)?chosen.num:0;
    glyph.note=chosen.o.personal?'自填音':chosen.o.flag?'原式存疑':'';
    if(chosen.o.flag)flags++;
    if(chosen.o.personal)personal++;
    if(options.length>1||chosen.o.flag||chosen.o.personal){
     if(manual)selected++;
     glyph.choice=choices.length;glyph.selected=!!manual;
     choices.push({ch,line,j,i,options,chosen,manual:!!manual})
    }
   })
  });
  const summary=[],sample=set=>Array.from(set).slice(0,8).join('、')+(set.size>8?'等 '+set.size+' 字':'');
  if(!rows.length)summary.push('输入正文后即可试听和导出。');
  if(foreign.size)summary.push('无法朗读「'+sample(foreign)+'」，请改用汉字。');
  if(missing.size)summary.push('本方案缺音「'+sample(missing)+'」，'+(foreign.size?'可换方案或按字补音。':'点红字补音或换方案。'));
  if(!missing.size&&!foreign.size&&n)summary.push(n+' 字均有读音。');
  if(personal)summary.push('含 '+personal+' 处自填音。');
  if(choices.length>selected&&!foreign.size)summary.push('点下划线选读，默认首读。');
  if(flags)summary.push(flags+' 处原式存疑。');
  audioReady=n>0&&!missing.size&&!foreign.size;
  el('AudioHint').textContent=summary.join('');
  reader.hidden=!choices.length||!!foreign.size;
  el('AltLabel').textContent='逐字选读 · '+choices.length+' 处'+(selected?'，已选 '+selected+' 处':'');
  choiceAt=Math.max(0,Math.min(choiceAt,Math.floor((choices.length-1)/8)*8));
  recite.hidden=!n||!!foreign.size;
  if(recite.hidden){recite.textContent='';el('Repage').hidden=true}
  else showPart(readingStart);
  if(reader.open)showReadings();else el('ReadingRows').textContent='';
  audioButtons()
 }
 function showPart(i){
  const size=160,count=recitation.length;
  readingStart=Math.floor(Math.max(0,Math.min(i,count-1))/size)*size;
  let html='',last=-1;
  recitation.slice(readingStart,readingStart+size).forEach((g,index)=>{
   if(last!==g.line){
    html+=(last<0?'':'</span>')+'<span class="vRun13">';last=g.line
   }
   const pos=readingStart+index,action=g.missing?'补音':g.choice!=null?'选读':'';
   const tag=action?'button':'span',cls=g.missing?' vMissing13':g.selected?' vPicked13':'';
   const label='第 '+(g.line+1)+' 句第 '+(g.j+1)+' 字 '+g.ch+'，'+(g.term||'缺音')+(g.note?'，'+g.note:'');
   const attr=g.missing?' data-verse-absent="'+pos+'"':g.choice!=null?' data-verse-alt="'+g.choice+'" aria-controls="verseReadings13"':'';
   const ipa=g.missing?'<span class="vGap13">缺音</span>':
    '<span class="vIpa13 ipa" dir="ltr">'+e(g.term).replace(/([1-5]+)$/,'<span class="vTone13">$1</span>')+'</span>';
   html+='<'+tag+' id="verseGlyph13x'+pos+'" data-index="'+pos+'" data-glyph="'+e(g.ch)+'" class="vGlyph13'+cls+'"'+
    (action?' type="button" aria-label="'+e(label+'，'+action)+'"'+attr:'')+'>'+
    '<span class="vChar13">'+e(g.ch)+'</span>'+(g.end?'<span class="vMark13">'+e(g.end)+'</span>':'')+ipa+'</'+tag+'>'
  });
  recite.innerHTML=html+(html?'</span>':'');
  const pages=el('Repage');
  pages.hidden=count<=size;
  pages.innerHTML=pages.hidden?'':pager('part',readingStart,size,count,'字');
  recite.scrollTop=0
 }
 recite.showPart=showPart;
 recite.onclick=ev=>{
  const absent=ev.target.closest('[data-verse-absent]');
  if(absent)return audio('source',+absent.dataset.verseAbsent);
  const b=ev.target.closest('[data-verse-alt]');if(!b)return;
  const index=+b.dataset.verseAlt;
  choiceAt=Math.floor(index/8)*8;
  reader.open=true;showReadings();
  const sel=reader.querySelector('[data-verse-pick="'+choices[index].i+'"]');
  if(sel){sel.focus({preventScroll:true});sel.scrollIntoView({block:'nearest'})}
 };
 el('Repage').onclick=ev=>{
  const b=ev.target.closest('[data-verse-part]');if(b)showPart(+b.dataset.versePart)
 };
 function showReadings(){
  const size=8;
  const controls=choices.length>size?'<div class="vPages13">'+pager('reads',choiceAt,size,choices.length,'处')+'</div>':'';
  el('ReadingRows').innerHTML=choices.slice(choiceAt,choiceAt+size).map(({ch,line,j,i,options,chosen,manual})=>{
   const label='第 '+(line+1)+' 句第 '+(j+1)+' 字 '+ch;
   // A distinct default lets the user confirm the first option, or clear a choice.
   const first=options[0].o,o=chosen.o;
   const menu=options.map(({num,o})=>'<option value="'+num+'"'+(manual&&chosen.num===num?' selected':'')+'>'+
    e(o.term+(o.flag?' · 存疑':'')+(o.context?'　'+cutText(o.context,56):''))+'</option>').join('')+
    (first.personal?'':'<option value=""'+(manual?'':' selected')+'>'+e(first.term+' · 默认首读'+(first.flag?' · 存疑':''))+'</option>')+
    (o.personal?'<option value="edit">修改自填音…</option>':'');
   return '<div class="vReading13"><span><b>'+e(ch)+'</b><small>'+(line+1)+'句'+(j+1)+'字</small></span>'+
    '<select aria-label="'+e(label)+'" data-verse-pick="'+i+'">'+menu+'</select>'+
    (o.personal?'<button type="button" class="hear" data-verse-ear="'+i+'" aria-label="试听自填读法">'+horn+'</button>':
      betaButton13(o.obj,o.name,o.raw,o.code,'',ch))+'</div>'
  }).join('')+controls
 }
 function selectReading(field){
  const i=+field.dataset.versePick,choice=choices.find(r=>r.i===i);
  if(!choice)return;
  if(field.value==='edit'&&choice.chosen.o.personal){
   field.value=String(choice.chosen.num);
   return audio('source',i)
  }
  if(field.value&&!choice.options.some(o=>String(o.num)===field.value))return;
  stopAudio();
  const picked=v.picked.split('.');picked[i]=field.value;
  v.picked=picked.join('.').replace(/\.+$/,'');persist();checkAudio();
  verseAt13(i);
  reader.querySelector('[data-verse-pick="'+i+'"]')?.focus({preventScroll:true})
 }
 async function audio(action,missingAt){
  if(audioBusy||action!=='source'&&!audioReady)return;
  const lines=rows.map(r=>r.han.join(''));
  const payload={title:v.title.trim(),author:v.author.trim(),lines,scheme:v.scheme,splitAt:form.splitAt,
   filled:v.filled,picked:recitation.map(g=>g.pick||0).join('.')};
  audioBusy=true;audioButtons();
  try{
   if(action==='source'){
    const verseid=verseVisitStart13(v,payload,missingAt??readingStart);
    await verseToSource13({...payload,verseid});
    if(missingAt!=null&&state.t==='custom'&&state.verseid===verseid&&$('sourceRows13')){
     focusPart13(missingAt,true);manualModal13(missingAt)
    }
   }
   else await verseAudio13(payload,action==='download')
  }catch(ex){if(current())notice(ex?.message||'无法处理这篇拟音，请按字核对。')}
  finally{audioBusy=false;if(current())audioButtons()}
 }

 function themeButtons(){
  root.querySelectorAll('[data-verse-theme]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.verseTheme===v.theme)))
 }
 function imageButtons(){
  el('SaveImage').disabled=el('Preview').disabled=!rows.length||pictureBusy
 }
 function clearPicture(){
  pictureEpoch++;picture=null;pictureBusy=false;
  const holder=el('Image');holder.hidden=true;holder.textContent='';
  el('ImageHint').textContent='';imageButtons()
 }
 async function showImage(save){
  if(!rows.length||pictureBusy)return;
  const epoch=pictureEpoch,holder=el('Image'),msg=el('ImageHint');
  const spec={title:v.title.trim(),author:v.author.trim(),form:form.name,theme:v.theme,
   lines:rows.map(r=>r.line),splitAt:form.splitAt};
  const filename='诗笺-'+cutText(spec.title||form.name,48).replace(/[\\/:*?"<>|\x00-\x1f]/g,'_')+'.png';
  pictureBusy=true;imageButtons();msg.classList.remove('vWarn13');
  try{
   if(!picture){
    msg.textContent='正在排版…';
    const canvas=await renderVerseImage13(spec);
    if(!current()||epoch!==pictureEpoch)return;
    picture=canvas;canvas.setAttribute('role','img');
    canvas.setAttribute('aria-label',[spec.title||'无题',spec.author,spec.form,verseThemes13.find(a=>a[0]===spec.theme)[1]+'诗笺'].filter(Boolean).join(' · '));
    holder.textContent='';holder.appendChild(canvas);holder.hidden=false
   }
   msg.textContent=picture.width+' × '+picture.height+' · PNG';
   if(save)await saveVerseImage13(picture,filename);
   else holder.scrollIntoView({block:'nearest'})
  }catch(ex){
   if(current()&&epoch===pictureEpoch){
    msg.classList.add('vWarn13');msg.textContent=ex?.message||'诗笺制作失败，原稿已保留。'
   }
  }finally{if(current()&&epoch===pictureEpoch){pictureBusy=false;imageButtons()}}
 }
 function chooseTheme(theme){
  if(v.theme===theme)return;
  const update=!!picture||pictureBusy;
  v.theme=theme;persist();themeButtons();clearPicture();
  if(update)showImage(false)
 }

 let inputFrom;
 text.onbeforeinput=()=>{inputFrom=text.selectionStart};
 function edit(){
  const next=text.value;
  const start=inputFrom;inputFrom=undefined;
  if(v.title===el('Title').value&&v.author===el('Author').value&&v.text===next)return;
  v.title=el('Title').value;v.author=el('Author').value;
  if(next!==v.text){
   const parsed=verseRows13(next);
   const before=start==null?Infinity:Array.from(v.text.slice(0,Math.min(start,text.selectionStart))).filter(isHan).length;
   v.picked=verseChoice13(parsed,rows,v.picked,before);v.filled=verseChoice13(parsed,rows,v.filled,before);v.text=next;rows=parsed;
   if(rows.length>16){
    const pos=rows.findIndex(r=>r.to>=text.selectionStart);
    meterAt=Math.floor((pos<0?rows.length-1:pos)/16)*16
   }
   stopAudio();meter();checkAudio()
  }
  clearPicture();persist()
 }
 for(const input of [text,el('Title'),el('Author')]){
  input.oninput=ev=>{if(!ev.isComposing)edit()};
  input.oncompositionend=edit;input.onchange=edit
 }
 el('Form').onchange=ev=>{
  stopAudio();
  v.form=ev.target.value;form=verseForm13(v.form);
  meterAt=0;frame();meter();clearPicture();persist()
 };
 el('Scheme').onchange=ev=>{
  stopAudio();
  if(v.picked){undo={...v};el('Undo').hidden=false}
  v.scheme=ev.target.value;
  v.picked=v.picked.split('.').map(c=>c[0]==='u'?'u':'').join('.').replace(/\.+$/,'');
  choiceAt=0;checkAudio();persist()
 };
 el('Drafts').setAttribute('aria-controls','verseShelf13');
 el('Drafts').onclick=()=>{shelf.hidden=!shelf.hidden;showShelf()};
 el('Keep').onclick=()=>{
  const added=archive();persist();showShelf();
  if(!added)notice('已有相同草稿。')
 };
 el('Entries').onclick=ev=>{
  const b=ev.target.closest('button');if(!b)return;
  const idx=+(b.dataset.verseOpen??b.dataset.verseDelete),next=bank.saved[idx];if(!next)return;
  if(b.dataset.verseOpen!=null){replace(next);return}
  if(!b.dataset.confirm){b.dataset.confirm='1';b.textContent='确认删除';return}
  bank.saved.splice(idx,1);persist();showShelf()
 };
 el('New').onclick=()=>{
  if(verseHas13(v))replace({form:v.form,theme:v.theme,scheme:v.scheme});
  el('Title').focus()
 };
 el('Undo').onclick=()=>{if(undo)replace(undo,true,false)};
 el('Example').onclick=example;
 el('Format').onclick=format;
 if(el('Compose'))el('Compose').onclick=generate;
 root.querySelectorAll('[data-verse-mark]').forEach(b=>{
  b.onmousedown=ev=>ev.preventDefault();
  b.onclick=()=>{
   text.focus();
   const k=+b.dataset.verseMark,at=text.selectionEnd;
   const replace=k!==4&&/[，,。．.；;！？?!：:／/]/u.test(text.value.charAt(at));
   text.setRangeText(['，','。','？','！','\n'][k],at,at+(replace?1:0),'end');
   edit()
  }
 });
 el('Meter').onclick=ev=>{
  const b=ev.target.closest('button');if(!b)return;
  if(b.dataset.verseMeter!=null){meterAt=+b.dataset.verseMeter;meter()}
  else if(b.dataset.verseLine!=null)focusLine(+b.dataset.verseLine)
 };
 // A pending toggle can arrive after the draft has opened the single-word editor.
 reader.ontoggle=()=>{if(current()&&reader.open&&!el('ReadingRows').children.length)showReadings()};
 function markChoice(ev){
  const i=ev.target.dataset.versePick;
  if(i!=null)$('verseGlyph13x'+i)?.classList.toggle('vChoosing13',ev.type==='focusin')
 }
 reader.addEventListener('focusin',markChoice);
 reader.addEventListener('focusout',markChoice);
 reader.onchange=ev=>{if(ev.target.dataset.versePick!=null)selectReading(ev.target)};
 reader.onclick=ev=>{
  const ear=ev.target.closest('[data-verse-ear]');
  if(ear){
   if(ear===player.button)return stopAudio(false);
   const item=choices.find(r=>r.i===+ear.dataset.verseEar),o=item?.chosen.o;
   if(o?.personal)playClips({ids:['c0'],plans:[o.plan],gender:sex13,label:item.ch+'　'+o.term,note:'本次自填',button:ear});
   return
  }
  const b=ev.target.closest('[data-verse-reads]');
  if(b){choiceAt=+b.dataset.verseReads;showReadings()}
 };
 el('Play').onclick=()=>audio('play');
 el('Mp3').onclick=()=>audio('download');
 el('Source').onclick=()=>audio('source');
 root.querySelectorAll('[data-verse-theme]').forEach(b=>b.onclick=()=>chooseTheme(b.dataset.verseTheme));
 el('Preview').onclick=()=>showImage(false);
 el('SaveImage').onclick=()=>showImage(true);
 paintDraft()
}
