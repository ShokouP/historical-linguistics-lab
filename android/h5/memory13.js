/* SPDX-License-Identifier: LicenseRef-MITNC-1.0
   Personal assignments belong to the user's bookmark store. Do not mutate source rows. */
function myForms13(Q){
 if(!Q||!Q.q||!Q.hanOnly)return [];
 return savedPlans13().map(key=>({key,item:cut(key)})).filter(x=>x.item.q&&
  (x.item.q===Q.q||Q.chars.length===1&&Array.from(Q.q).filter(isHan).length===1&&Q.ch.has(x.item.q)))
}
function myBlock13(Q){
 const matches=myForms13(Q);
 if(!matches.length)return '';
 const rows=matches.slice(0,5).map(({key,item})=>{
  const plans=phones13().batch(item.ipa),ok=!plans.some(q=>q.error);
  return '<div class="bookmarkLine13">'+btn('go','<b>'+e(item.name||item.q)+'</b>'+raw(item.ipa)+(item.memo?'<small>'+e(clip(item.memo,60))+'</small>':''),'readShelf13',key)+
    (ok?xbtn13('PlaySaved',horn+vName13[+item.sex===1?1:0],key,'soft13'):'<span class="xNote13">需编辑</span>')+'</div>'
 }).join('');
 return '<section class="paper13 myBlock13"><div class="xSpread13"><h2>我的拟音</h2>'+xbtn13('Shelf','所有方案 '+savedPlans13().length,'','light13')+'</div>'+rows+
 '<div class="xNote13">本机个人读法，独立于各家原表。</div></section>'
}
function playSaved13(serial,button){
 if(button===player.button){stopAudio(false);return}
 if(!favorites.includes(serial))return notice('该方案已经移出收藏。');
 const x=cut(serial);if(x.t!=='custom')return;
 const plans=phones13().batch(x.ipa);if(plans.some(p=>p.error))return notice('这份方案含有待修改的读式。');
 playClips({ids:plans.map((_,j)=>'c'+j),plans,gender:x.sex==='1'?1:0,label:(x.name||clip(x.q,28))+' · '+clip(x.ipa,108),
  note:'本机自拟 · '+uniq(plans.map(p=>p.label)).join('、')+'。未添加连续变调。',gap:pause13(x.gap),button,saved:true})
}
const pause13=gap=>gap==='short'?.06:gap==='wide'?.38:.18;
function sourceCompare13(){
 const holder=$('compare13');if(!holder)return;
 const base=state.base||'';
 const old=phones13().batch(base);
 const now=units13.map(p=>p.value).join(' ');
 const ok=!!base&&now!==base&&!old.some(q=>q.error)&&!units13.some(q=>q.error);
 holder.hidden=!ok;
 if(!ok){holder.innerHTML='';return}
 holder.innerHTML='<div><small>起始读法 · 当前为自拟</small>'+raw(clip(base,110))+'</div>'+xbtn13('Compare',artIcon13('link',17)+'前后对听','','soft13')
}
function compare13(el){
 if(player.button===el){stopAudio(false);return}
 const left=phones13().batch(state.base),right=units13.slice();
 const plans=left.concat(right);if(plans.some(q=>q.error))return;
 const labels=right.map(q=>q.value).join(' ');
 playClips({ids:plans.map((_,j)=>'c'+j),plans,gender:sex13,label:'原　'+clip(state.base,70)+'　→　改　'+clip(labels,70),
   note:'先听起始读法，停顿后听当前方案。'+uniq(plans.map(q=>q.label)).join('、')+'。',gap:gap13(),button:el,split:left.length})
}
function refreshPersonal13(){
 if(state.t==='all'&&$('myBlock13'))$('myBlock13').innerHTML=myBlock13(ask(state.q))
}
function addMissing13(record){
 const r=PB[record];if(!r||pbRecording(r)!==null)return;
 const raw=r[1]||'';
 render({t:'custom',q:r[0],ipa:raw,blank:raw?'':'yes',sex:String(sex13),origin:'文献上古音 · 原式'+(raw?' '+raw:'空缺')+'，请自行补定'})
}
