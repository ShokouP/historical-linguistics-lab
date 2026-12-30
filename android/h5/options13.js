/* SPDX-License-Identifier: LicenseRef-MITNC-1.0 */
function saveModal13(){
 const id=activeID13();
 const ipa=units13.map(x=>x.value).join(' ');
 modal(id?'编辑已存方案':'保存自拟方案',
 '<div class="form13"><p class="summary13">'+raw(clip(ipa,150))+'</p><label>方案名<input maxlength="32" id="planName13" placeholder="例如　東字平上去对比" value="'+e(state.name||clip(state.q||ipa,30))+'"></label>'+
 '<label>关联汉字或原句（可选）<input id="planGlyph13" value="'+e(state.q||'')+'" placeholder="可填整句，查字时同时显示"></label><label>备注（可选）<textarea maxlength="92" id="memo13" placeholder="可记录参考文献、年代和自己的修改">'+e(state.memo||'')+'</textarea></label>'+
 '<p class="xNote13">保存到本机收藏，包含音标、调值、声线和音节间隔。导出收藏 JSON 时一并备份。</p>'+
 '<div class="xLine13">'+xbtn13('Commit',id?'更新这份方案':'保存到我的方案',id?'same':'new','prime13')+(id?xbtn13('Commit','另存为新方案','new','soft13'):'')+'</div></div>')
}
function commit13(mode){
 const name=$('planName13').value.trim(),memo=$('memo13').value.trim(),old=activeID13();
 const uid=mode==='same'&&old?state.uid:Date.now().toString(36)+'-'+Math.floor(Math.random()*100000).toString(36);
 if(!name)return notice('请填写方便回查的名称。');
 const words=$('planGlyph13').value.trim();
 if(words&&!isSource13(words))return notice('请填汉字、句子或留空。');
 const q=Array.from(words).filter(isHan).join('');
 const data={...remembered13(),name,memo,uid,q};
 if(q!==Array.from(state.q||'').filter(isHan).join(''))delete data.unpaired;
 let value=serialize(data);
 const items=mode==='same'&&old?favorites.map(x=>x===old?value:x):[value,...favorites];
 const json=JSON.stringify(items);
 try{localStorage.setItem(lsname,json)}
 catch(ex){return notice('本机空间不足或无法写入，本次未保存。')}
 favorites=items;favCount();close();render(data,false,'replace');notice(mode==='same'?'已更新方案':'已保存到我的方案')
}
function listShelf13(){
 const picks=savedPlans13();
 const rows=picks.map(v=>{
  const r=cut(v);
  return '<article class="saved13">'+btn('go','<b>'+e(r.name||r.q||'自拟读法')+'</b><span>'+raw(clip(r.ipa,100))+'</span>'+(r.memo?'<small>'+e(r.memo)+'</small>':''),'readShelf13',v)+
   '<small>'+vName13[r.sex==='1'?1:0]+'</small></article>'
 }).join('');
 modal('我的方案 · '+picks.length,(rows||'<p class="info13">还没有保存的方案。在音标编辑页点“保存方案”即可保留读法。</p>')+
  '<p class="xNote13">选择一条可继续编辑或另存。所有方案都列在收藏中，在那里可以移出方案、导入和导出备份。</p>'+
  '<div class="xLine13">'+xbtn13('New','新建方案','','prime13')+xbtn13('Saved','管理与备份','','soft13')+'</div>')
}
function gap13(){return pause13(state.gap)}
function intervalDialog13(){
 modal('音节间隔','<p>下方为原速时的停顿。试听和 MP3 会按各自所选倍速同步调整读音和停顿。</p>'+
 segment13('Gap',[['short','紧凑 60 ms'],['mid','常规 180 ms'],['wide','对听 380 ms']],state.gap||'mid','gaps13')+
 '<p class="xNote13">连续试听保留各音节标出的调值，未模拟自然变调。</p>')
}
function keysDialog13(){
 const v=studio13.vocab;
 const gr=(label,list)=>'<div class="keyBlock13"><h3>'+e(label)+'</h3><div class="keys13">'+list.map(k=>xbtn13('Insert',raw(k),k,'key13')).join('')+'</div></div>';
 modal('音标键盘','<div class="keyboard13"><div class="inputPreview13" id="kprev13">'+raw(value13())+'</div>'+
 '<div class="xLine13">'+xbtn13('Insert','空格',' ','soft13')+xbtn13('Insert','⌫','⌫','soft13','删除一个字符')+btn('close','完成','xBtn13 prime13')+'</div></div>'+
 gr('调值与附标',[...'12345˩˨˧˦˥ʰʷˤʲːʱ','̥'])+gr('元音',v.v)+gr('声母',v.on)+gr('韵尾',v.c.filter(Boolean))+
 '<p class="xNote13">在输入框中点选插入位置。完整读式还可以直接粘贴。</p>')
}
function examples13(){
 const examples=[
  ['平、上、去、入','tuŋ33 tuŋ35 tuŋ51 tuk3','東董凍啄','潘悟云 · 切韵'],
  ['起首送气','pa pʰa ta tʰa ka kʰa','','自拟对照'],
  ['软腭音与小舌音','kɪ kʰɪ qɪ qʰɪ','','自拟对照 · 每对先不送气，后送气'],
  ['塞擦音送气 · 试辨','tʃɒ tʃʰɒ tʃɔ tʃʰɔ','','自拟对照 · 女声两组送气差异仍需听辨'],
  ['鼻音尾与塞音尾','am ap an at aŋ ak','','自拟对照'],
  ['同一音段换调','taŋ22 taŋ35 taŋ51 taŋ215','','自拟对照'],
  ['短音与长音','ka kʰa kaː kʰaː','','自拟对照'],
  ['“好”的两读','xɑu215 xɑu51','好','宁继福 · 中原音韵']
 ];
 modal('选择一个起点','<div class="exampleCards13">'+examples.map(([label,ipa,q,origin])=>jump('custom',q,'<b>'+e(label)+'</b>'+raw(ipa),'readShelf13',{ipa,origin,base:ipa,sex:String(sex13)})).join('')+'</div><p class="xNote13">点开可逐音修改。自拟对照仅供试音，ʰ 表示送气。塞擦音本身含有摩擦声，女声两组的送气差异仍需听辨。</p>')
}
function playManual13(one,el,start=false){
 const startAt=start?selected13:0;
 const plans=one?[selectedPlan13()]:units13.slice(startAt);
 if(plans.some(q=>!q||q.error))return notice('请先修正标出的音节。');
 if(el===player.button){stopAudio(false);return}
 const types=uniq(plans.map(p=>p.label)).join(' · ');
 const words=plans.map(u=>u.value).join(' ');
 const note=types+'。'+(plans.length>1?'逐音节顺读，未模拟连读变调。':'')+uniq(plans.flatMap(u=>u.notes)).slice(0,2).join('。');
 playClips({ids:plans.map((_,i)=>'c'+i),plans,gender:sex13,one:one?selected13:null,startAt,label:clip(words,90),note,button:el,gap:gap13()})
}
function labAction13(a,v,el){
 if(['More','MoreSource','Locate','Jump','JumpGo','NextUnchosen'].includes(a))return movePart13(a,v);
 if(a==='Mode'){
  if(v==='source')return render({...state,view:'source',picked:'',filled:''},false);
  const prior=lastDraft13();
  return render(prior||{t:'custom',ipa:state.ipa||demoIPA13,q:'',sex:String(sex13)},false)
 }
 if(a==='PlaySaved')return playSaved13(v,el);
 if(a==='PBManual')return addMissing13(+v);
 if(a==='Compare')return compare13(el);
 if(a==='UseAll')return newSource13($('sourceQ13').value.trim(),'all');
 if(a==='Example')return newSource13(v,el.dataset.code);
 if(a==='Hand')return manualModal13(+v);
 if(a==='HandKey'||a==='UseOwn')return handChange13(a,v);
 if(a==='HandOK')return commitHand13(+v);
 if(a==='PreviewOwn')return previewChoice13(v,el);
 if(a==='Choose')return sourceSelect13(v);
 if(a==='ChooseAll'||a==='AppendAll')return applySource13(a==='AppendAll');
 if(a==='Save')return saveModal13();
 if(a==='Commit')return commit13(v);
 if(a==='Shelf')return listShelf13();
 if(a==='Saved')return openSaved();
 if(a==='Config')return intervalDialog13();
 if(a==='Gap'){setDraftState13({gap:v});saveStatus13();close();return}
 if(a==='New')return render({t:'custom',q:'',blank:'yes',sex:String(sex13)});
 if(a==='Copy')return copyText(value13());
 if(a==='Examples')return examples13();
 if(a==='Keys')return keysDialog13();
 if(a==='Insert'){enterSymbol13(v);$('kprev13').innerHTML=raw(value13());return}
 if(a==='Key')return enterSymbol13(v);
 if(a==='Play'||a==='Solo')return playManual13(a==='Solo',el);
 if(a==='Mp3')return chooseMp313();
 if(a==='StartHere')return playManual13(false,el,true);
 if(a==='UseParts')return applyParts13();
 if(a==='Tone')return replaceTone13(v);
 if(a==='Pick'){
  if(player.session13||!$('listening').hidden)stopAudio();selected13=+v;const a=$('ipa13');
  if(a){
   const re=/[^\s,，、；;。·]+/g;let m,i=0;
   while((m=re.exec(a.value))){if(i===selected13){a.setSelectionRange(m.index,m.index+m[0].length);break}i++}
  }
  return refreshInput13()
 }
 if(a==='Original'&&state.base){restoreAlignment13();return assign13(state.base.split(/\s+/),0)}
 if(a==='Reset')return assign13([],0);
 const x=texts13(),i=selected13;
 if(a==='Remove'){invalidateAlignment13();x.splice(i,1);return assign13(x,i)}
 if(a==='Repeat'||a==='Add'){
  invalidateAlignment13();const at=a==='Repeat'?i+1:x.length;
  x.splice(at,0,a==='Repeat'?x[i]:'a');return assign13(x,at)
 }
 if(a==='Left'||a==='Right'){
  const other=i+(a==='Right'?1:-1);
  if(other>=0&&other<x.length){invalidateAlignment13();[x[other],x[i]]=[x[i],x[other]];return assign13(x,other)}
 }
}
