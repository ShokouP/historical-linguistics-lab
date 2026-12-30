/* SPDX-License-Identifier: LicenseRef-MITNC-1.0 */
const trails13=[
 {title:'切韵四声',list:[97,98,99,100],desc:'前三字共用 tuŋ。比较平、上、去的音高，再听“啄”怎样以 -k 收尾。'},
 {title:'“好”的两读',list:[3,4,103,104,259,260],desc:'前两条比较上古韵尾，中间两条比较切韵上去声，末两条采用《中原音韵》的调形示意。'},
 {title:'历代“東”',list:[1,53,97,157,221,255],desc:'从上古到元代的几种分析。留空的调值表示只比较音段。'},
 {title:'入声分化',list:[269,274],desc:'宁继福栏“白”“百”的音段同为 pai。“白”入作阳，“百”入作上。'},
 {title:'塞音尾',list:[128,101,100],desc:'依次比较“立”的 -p、“日”的 -t 和“啄”的 -k。'},
 {title:'鼻音尾',list:[133,115,97],desc:'依次听“林” -m、“山” -n 和“東” -ŋ。注意韵腹也有差别。'}
];
const yn13=(x,k)=>Number.isInteger(+x)&&+x>=0&&+x<k?+x:0;
const visible13=(i,n)=>+i>=0&&+i<n&&Number.isInteger(+i);
function graph13(tone,measured,g,small=false){
 const w=310,h=small?76:108,left=23,right=296,top=9,bottom=h-13;
 const x=p=>left+(right-left)*p,y=k=>clamp13(bottom-(k-1)*(bottom-top)/4,2,h-5);
 const stroke=(list,cls)=>{
  let d='',valid=false;
  for(let i=0;i<list.length;i++){
   if(list[i]==null){valid=false;continue}
   d+=(valid?'L':'M')+x(i/(list.length-1)).toFixed(1)+' '+y(list[i]).toFixed(1)+' ';valid=true
  }
  return '<path class="'+cls+'" d="'+d+'" fill="none"/>'
 };
 const line=measured?measured.map(a=>a==null?null:3+12*Math.log2(a/(g?211:124))/2.7):[];
 return '<svg class="pitchGraph13" role="img" aria-label="'+e((tone?'调值 '+tone:'未指定调值')+(measured?'，实测基频轨迹':'，相对音高预览'))+'" viewBox="0 0 '+w+' '+h+'">'+
  [5,4,3,2,1].map(k=>'<text x="5" y="'+(y(k)+3.4)+'">'+k+'</text><line x1="'+left+'" x2="'+right+'" y1="'+y(k)+'" y2="'+y(k)+'"/>').join('')+
  (tone?stroke(Array.from({length:61},(_,i)=>voiceLevel13(tone,i/60)),measured?'pitchGoal13':'pitchLine13'):'')+
  (line.length?stroke(line,'pitchLine13'):'')+'</svg>'
}
function graphCard13(id){
 const r=studio13.panel[id],v=arts.u[id],line=r.traces[sex13];
 const c=r.category||'音段',hz=line?line.filter(z=>z!==null):[];
 const labels=hz.length?Math.round(Math.min(...hz))+'–'+Math.round(Math.max(...hz))+' Hz':'';
 const x=heardBtn13([voiceId13(id)],r.char+' · '+v.join(''),r.era+' · '+r.source+'。'+spare13(r.scheme,v),'试听','prime13','',r.char);
 return '<div class="hero13" data-slot="'+id+'"><div class="heroTop13"><div class="heroGlyph13 han">'+e(r.char)+'</div><div class="heroData13"><div class="xNote13">'+e(r.era)+'　'+e(r.source)+'</div><div class="heroIpa13">'+raw(v[0])+(v[1]?'<sup>'+v[1]+'</sup>':'')+'<span>'+e(c)+'</span></div><div class="xNote13">原式 '+raw(r.raw)+(r.fan?'　'+e(r.fan):'')+'</div></div>'+x+'</div>'+
  '<div class="graphBox13"><div class="xSpread13"><b>音高轨迹</b><span>'+e(labels)+'</span></div>'+graph13(v[1],line,sex13)+
  '<div class="legend13">'+(line?'<span><i></i>实测</span>':'')+(v[1]?'<span><i class="target13"></i>目标 '+v[1]+'</span>':'<span>未指定调值</span>')+'<small>横轴为有声段的相对时间</small></div></div>'+
  '<div class="heroOps13">'+heardBtn13(['u'+2*id,'u'+(2*id+1)],r.char+' · '+v.join(''),'同一读式，先男声、后女声。','男女对听','soft13','',r.char)+
  xbtn13('Open',artIcon13('pen')+'按此自拟',id,'soft13','',' data-glyph="'+e(r.char)+'" data-title="'+e(r.source+' · '+r.raw)+'"')+jump('time',r.char,'查字表','xBtn13 light13')+'</div></div>'
}
function series13(){
 const sel=yn13(state.series,trails13.length),q=trails13[sel],seq=q.list.map(n=>n-1);
 const idx=seq.includes(+state.idx)?+state.idx:seq[0];
 return '<div class="xScroll13">'+segment13('S_Group',trails13.map((x,i)=>[i,x.title]),sel,'trailSelect13')+'</div>'+
 '<div class="studyGrid13"><section class="paper13"><div class="xSpread13"><h2>'+e(q.title)+'</h2>'+
 heardBtn13(seq.map(i=>voiceId13(i)),q.title,q.desc,'连续对听','soft13','trail')+'</div>'+
 '<div class="trail13">'+seq.map((k,j)=>{
  const r=studio13.panel[k],v=arts.u[k];
  return '<div id="serietrailx'+j+'" class="case13 '+(k===idx?'activeCase13':'')+'">'+xbtn13('S_Select','<b class="han">'+e(r.char)+'</b><span class="caseWord13">'+raw(v.join(''))+'<small>'+e(r.source==='unt'?r.era:r.source)+'</small></span><span class="caseTone13">'+e(r.category||'音段')+'</span>',k,'pick13','',' aria-pressed="'+(k===idx)+'"')+
  heardBtn13([voiceId13(k)],r.char+' · '+v.join(''),r.era+' · '+r.source+'。'+spare13(r.scheme,v),'','', '',r.char)+'</div>'
 }).join('')+'</div><p class="xNote13 studyHint13">'+e(q.desc)+'</p></section><section class="paper13">'+graphCard13(idx)+'</section></div>'
}
function indexPage13(){
 const q=state.q||'',key=normIPA13(plainTone13(q.replace(/^\*/,'')).toLowerCase());
 const keys=ask(q).ch;
 const seq=studio13.panel.map((r,i)=>i).filter(i=>{
  if(!q)return true;
  const r=studio13.panel[i],u=arts.u[i];
  return keys.has(r.char)||[r.raw,r.char,r.era,r.source,r.category,r.position,u.join('')].some(v=>v&&normIPA13(String(v).toLowerCase()).includes(key))
 });
 const count=seq.length,limit=12,p=Math.min(Math.max(1,state.p),Math.max(1,Math.ceil(count/limit)));
 const picks=seq.slice((p-1)*limit,p*limit),cur=picks.includes(+state.idx)?+state.idx:picks[0];
 return '<div class="studyGrid13"><section class="paper13"><form id="studyFind13" class="xSearch13">'+icon('search')+'<input id="studyTerm13" type="search" maxlength="80" placeholder="查字、音标、调值、方案" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="查找三百音" value="'+e(q)+'"><button>查找</button></form>'+
 '<div class="xSpread13"><b>示范音节　'+count+' / 300</b>'+xbtn13('S_Search','看全部','','light13')+'</div>'+
 '<div class="studyList13">'+picks.map(k=>{
  const r=studio13.panel[k],u=arts.u[k];
  return '<div class="case13 '+(k===cur?'activeCase13':'')+'">'+xbtn13('S_Select','<b class="han">'+e(r.char)+'</b><span class="caseWord13">'+raw(u.join(''))+'<small>'+e(r.era+' · '+r.source)+'</small></span><span class="caseTone13">'+e(r.category||'音段')+'</span>',k,'pick13')+heardBtn13([voiceId13(k)],r.char+' · '+u.join(''),r.era+' · '+r.source+'。'+spare13(r.scheme,u),'','','',r.char)+'</div>'
 }).join('')+'</div>'+
 (count?'<div class="xSpread13 pag13">'+xbtn13('S_Page','上一页',p-1,'','',''+(p===1?' disabled':''))+'<span>'+p+' / '+Math.ceil(count/limit)+'</span>'+xbtn13('S_Page','下一页',p+1,'','',p*limit>=count?' disabled':'')+'</div>':'<p>三百音里没有这条示范。完整字表还可以继续查。</p>')+
 '<div class="xLine13">'+jump('time',q,'查完整字表','xBtn13')+jump('custom',ask(q).h?q:'','转到自主拟音','xBtn13 soft13',ask(q).h?{view:'source'}:{ipa:q})+'</div></section>'+
 (count?'<section id="studioFocus13" class="paper13">'+graphCard13(cur)+'</section>':'')+'</div>'
}
function poemCustom13(book,line){
 const p=studio13.books[book],l=p.voices[sex13].lines[line];
 const ipa=l.words.map(q=>q[1]+q[2]).join(' ');
 stopAudio();
 return render({t:'custom',q:l.text,ipa,base:ipa,origin:'《'+p.name+'》 · 切韵系教学读法',sex:String(sex13)})
}
function poemView13(){
 const books=studio13.books,j=yn13(state.bookid,books.length),b=books[j],verses=b.voices[sex13],base=(j*2+sex13)*5;
 const label='《'+b.name+'》',note='切韵系教学读法 · 诗句有独立的节奏和停顿。';
 return segment13('S_Book',books.map((v,i)=>[i,v.name]),j,'bookPicker13')+
 '<section class="paper13 poem13"><div class="poetHead13"><div><h2>'+e(b.name)+'</h2><span>唐　'+e(b.by)+'</span></div>'+heardBtn13(['j'+base],label,note,'听全诗','prime13')+'</div>'+
 verses.lines.map((l,r)=>'<div class="poemLine13"><div class="poemWords13">'+l.words.map((w,i)=>'<span id="vword'+r+'x'+i+'"><b class="han">'+e(w[0])+'</b>'+raw(w[1]+w[2])+'</span>').join('')+'</div>'+
 '<div class="poemOps13">'+heardBtn13(['j'+(base+r+1)],l.text,note,'','')+xbtn13('S_Line',artIcon13('pen',16),r,'light13','按这句自拟')+'</div></div>').join('')+
 '<p class="xNote13">诗读采用切韵系的教学读法。点击笔形按钮可逐字改音，自拟区会按音节读出，不保留原诗的整句节奏。</p></section>'
}
function studioView13(Q){
 const page=['index','poem','freq'].includes(state.view)?state.view:'series';
 return '<div class="desk13"><div class="deskTitle13"><div><h1>试听室</h1><span>SkTTS 1.0 Beta</span></div><div class="studyVoice13">'+vox13()+ratePicker13()+'</div></div>'+
 segment13('S_View',[['series','分组对听'],['index','三百音'],['poem','古诗试读'],['freq','五千字']],page,'deskModes13 studioTabs13')+
 (page==='freq'?freqPage13():page==='index'?indexPage13():page==='poem'?poemView13():series13())+
 '<div class="xEnd13">'+xbtn13('Draft',artIcon13('pen')+'自主拟音','','light13')+jump('verse','','诗词创作','xBtn13 light13')+xbtn13('VoiceInfo','音源与许可','','light13')+'</div></div>'
}
function mountStudio13(){
 mountFreq13();
 const on=document.querySelector('.trailSelect13 .sel13'),bar=document.querySelector('.desk13>.xScroll13');
 if(on&&bar){
  const view=bar.getBoundingClientRect(),selected=on.getBoundingClientRect();
  if(selected.right>view.right||selected.left<view.left)bar.scrollLeft+=selected.left-view.left-view.width*.30
 }
 if($('studyFind13'))$('studyFind13').onsubmit=ev=>{
  ev.preventDefault();$('studyTerm13').blur();studioAction13('Search',$('studyTerm13').value.trim())
 }
}
async function studioAction13(a,v){
 if(a==='FreqInfo')return freqInfo13();
 if(a==='Freq')return render({t:'studio',view:'freq',q:v,p:1});
 if(a==='View')return render({t:'studio',q:'',view:v},false);
 if(a==='Group')return render({t:'studio',q:'',series:v},false);
 if(a==='Select'){
  await render({...state,idx:v},false,'replace');
  const focus=$('studioFocus13')||document.querySelector('.hero13');
  if(focus&&innerWidth<750&&focus.getBoundingClientRect().top>innerHeight*.85)focus.scrollIntoView({block:'nearest'});return
 }
 if(a==='Page')return render({...state,p:+v,idx:''});
 if(a==='Search')return render({t:'studio',view:'index',q:v});
 if(a==='Book')return render({...state,bookid:v},false);
 if(a==='Line')return poemCustom13(yn13(state.bookid,studio13.books.length),+v)
}
