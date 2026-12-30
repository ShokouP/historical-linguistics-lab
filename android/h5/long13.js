/* SPDX-License-Identifier: LicenseRef-MITNC-1.0
   Window the UI, never the input or its plans. Use a small fragment for large local drafts. */
let chipStart13=0,sourceStart13=0;
const chipStep13=18,sourceStep13=16;
function isSource13(s){
 if(!s)return false;
 let found=false;
 for(const c of s){
  if(isHan(c)){found=true;continue}
  if(!/[\s，、；。！？,.!?;·：:…—「」『』（）()《》〈〉“”‘’〔〕【】、﹑．～﹒、˙○﹔﹕﹖﹗、\uFEFF]/u.test(c))return false
 }
 return found
}
function withinPage13(id,n,size){
 return Math.max(0,Math.floor(Math.min(Math.max(0,n-1),Math.max(0,Math.trunc(id)||0))/size)*size)
}
function pageBar13(cmd,start,total,limit,measure){
 if(total<=limit)return '';
 const end=Math.min(total,start+limit);
 return '<div class="partNav13">'+
  xbtn13(cmd,'上一段',Math.max(0,start-limit),'light13','',start?'':' disabled')+
  xbtn13('Jump',String(start+1)+'–'+end+' / '+total+' '+measure,cmd,'position13','跳到指定位置')+
  xbtn13(cmd,'下一段',end,'light13','',end<total?'':' disabled')+
 '</div>'
}
function renderChips13(at){
 if(!$('ipa13')||!$('row13'))return;
 const n=value13()?units13.length:0;
 chipStart13=withinPage13(at,n,chipStep13);
 const tools=n>chipStep13?pageBar13('More',chipStart13,n,chipStep13,'音节'):'';
 $('navigate13').innerHTML=tools+(n>1&&selected13>0?xbtn13('StartHere','从第 '+(selected13+1)+' 个音节开始听','','light13 startFrom13','',' id="startHere13"'):'');
 $('row13').innerHTML=units13.slice(chipStart13,Math.min(chipStart13+chipStep13,n)).map((q,index)=>{
  const i=index+chipStart13,glyph=pairedGlyphs13[i],label=q.value||q.input||'?';
  const number='<small>'+String(i+1).padStart(2,'0')+'</small>';
  const head=glyph?'<span class="unitGlyph13">'+number+'<b class="han">'+e(glyph)+'</b></span>':number;
  const name=glyph?' aria-label="第 '+(i+1)+' 音节 '+e(glyph)+' '+e(label)+'"':'';
  return xbtn13('Pick',head+raw(label),i,'unitChip13 '+(glyph?'paired13 ':'')+(q.error?'bad13 ':'')+(i===selected13?'sel13':''),'',' id="plan'+i+'" aria-pressed="'+(i===selected13)+'"'+name)
 }).join('')
}
function focusPart13(i,source){
 if(source){
  const seq=sourceLookup13();if(seq.error)return;
  const item=clamp13(i,0,seq.result.length-1);
  sourceStart13=withinPage13(item,seq.result.length,sourceStep13);
  sourceBody13();
  const el=$('sourceAt13x'+item);
  if(el){
   el.scrollIntoView({block:'center'});
   el.classList.add('arrived13');setTimeout(()=>el.classList.remove('arrived13'),1600)
  }
 }else{
  const item=clamp13(i,0,units13.length-1);
  labAction13('Pick',String(item));
  $('plan'+item)?.scrollIntoView({block:'center'})
 }
}
function movePart13(a,v){
 if(a==='MoreSource'||a==='More'||a==='Locate')return focusPart13(+v,a==='MoreSource');
 if(a==='NextUnchosen'){
  const q=sourceLookup13();if(q.error)return;
  const i=q.result.findIndex(z=>z.selected<0);
  if(i>=0)return focusPart13(i,true);
  return
 }
 const source=v==='MoreSource',n=source?sourceLookup13().result?.length:units13.length;
 if(!n)return;
 const caption=source?'字':'音节';
 if(a==='Jump'){
  modal('跳到指定位置','<div class="form13"><label>第几个'+caption+'（1 至 '+n+'）<input id="jumpAt13" type="number" inputmode="numeric" min="1" max="'+n+'" value="'+((source?sourceStart13:selected13)+1)+'"></label>'+xbtn13('JumpGo','定位',v,'prime13')+'</div>');
  const input=$('jumpAt13');input.focus();input.select();
  input.onkeydown=ev=>{if(ev.key==='Enter'){ev.preventDefault();movePart13('JumpGo',v)}};
  return
 }
 if(a==='JumpGo'){
  const i=Number($('jumpAt13')?.value);
  if(!Number.isInteger(i)||i<1||i>n)return notice('请填 1 至 '+n+' 的整数。');
  close();focusPart13(i-1,source)
 }
}
function storePath13(s,op){
 const full=serialize(s);
 let path='#'+full,extra=null;
 if(s.t==='custom'&&full.length>3300){
  // Android may drop long URL fragments while rebuilding an Activity. The history
  // entry and the most recent local draft keep the complete text, including IPA.
  const slot=s.view==='source'?'sources13':'latest13';
  path='#t=custom&draft='+slot;
  extra={hz13:full,slot};
  try{sessionStorage.setItem(lsname+'.'+slot,full)}catch(ex){}
 }
 if(location.hash===path&&!extra)return;
 try{history[op==='push'?'pushState':'replaceState'](extra,'',path)}catch(ex){
  try{history.replaceState(null,'',path)}catch(e){}
 }
}
function readPath13(){
 const s=cut(location.hash.slice(1));
 if(s.t!=='custom'||!['sources13','latest13'].includes(s.draft))return s;
 const prior=history.state;let value=prior?.slot===s.draft?prior.hz13:'';
 if(!value)try{value=sessionStorage.getItem(lsname+'.'+s.draft)}catch(ex){}
 if(value){const d=cut(value);if(d.t==='custom')return d}
 return lastDraft13()||{t:'custom',q:'',blank:'yes'}
}
