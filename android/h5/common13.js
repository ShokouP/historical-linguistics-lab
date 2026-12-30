/* SPDX-License-Identifier: LicenseRef-MITNC-1.0 */
const art13={
 play:'<path d="M7 5l12 7-12 7z" fill="currentColor"/>',
 sound:'<path d="M3 10v4m4-8v12m5-16v20m5-15v10m4-8v6"/>',
 pen:'<path d="M14 6l4 4M5 15L17 3l4 4L9 19l-6 2 2-6M12 21h9"/>',
 saved:'<path d="M6 4h12v17l-6-4-6 4z"/>',
 plus:'<path d="M5 12h14M12 5v14"/>',
 ear:'<path d="M6 8a6.5 6.5 0 0 1 13 0c0 5-4 5-5.5 9-1.5 5-7 5-8.5.5M9 9a3.5 3.5 0 0 1 7 0M10 10c2 .5 2 3 0 4"/>',
 link:'<path d="M5 6h15m-4-4 4 4-4 4M19 18H4m4-4-4 4 4 4"/>',
 download:'<path d="M12 2v13m-5-5 5 5 5-5M4 15v5h16v-5"/>',
 set:'<path d="M4 7h6m4 0h6M4 17h10m4 0h2"/><circle cx="12" cy="7" r="2"/><circle cx="16" cy="17" r="2"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.9.4-1 .7-1 1.7m0 3v.2"/>',
 shelf:'<path d="M4 4v16m4-16v16m3-13v13m3-16 6 15"/>',
 book:'<path d="M2 5c4-1 7 0 10 2 3-2 6-3 10-2v14c-4-1-7 0-10 2-3-2-6-3-10-2zm10 2v14"/>'
};
const artIcon13=(k,size=19)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+art13[k]+'</svg>';
const xbtn13=(d,label,v='',cls='',title='',other='')=>btn('ax'+d,label,'xBtn13 '+cls,v,title,other);
const segment13=(d,choices,active,cls='')=>'<div class="xSeg13 '+cls+'">'+choices.map(([v,name])=>xbtn13(d,e(name),v,String(v)===String(active)?'sel13':'','',' aria-pressed="'+(String(v)===String(active))+'"')).join('')+'</div>';
const field13=(id,name,items,value,opts='')=>'<label class="xField13"><span>'+e(name)+'</span><select id="'+id+'" '+opts+'>'+items.map(x=>{
 const [val,display]=Array.isArray(x)?x:[x,x];return '<option value="'+e(val)+'"'+(val===value?' selected':'')+'>'+e(display)+'</option>'
}).join('')+'</select></label>';
const vox13=()=>segment13('Sex',[[0,'男声'],[1,'女声']],sex13,'voicePick13');
const heardBtn13=(ids,label,note,title,cls='',seq='',glyph='')=>soundButton(ids,label,note,title,'recon xHear13 '+cls).replace('data-hear=','data-seq="'+e(seq)+'" data-symbol="'+e(glyph)+'" data-hear=');
function singleGlyph13(){
 const q=Array.from(state.q||'').filter(isHan);
 return q.length===1?q[0]:''
}
function launch13(Q){
 const c=Q.hanOnly?Q.q:'';
 return '<div class="launch13">'+jump('custom',c,artIcon13('pen')+'<span><b>自主拟音</b><small>选字取音或手填 IPA</small></span>'+icon('next'),'launchTile13',{view:c?'source':''})+
 jump('studio','',artIcon13('sound')+'<span><b>试听室</b><small>三百音与古诗试读</small></span>'+icon('next'),'launchTile13')+
 jump('verse','',artIcon13('book')+'<span><b>诗词创作</b><small>五七言、词牌与诗笺</small></span>'+icon('next'),'launchTile13 poemEntry13')+'</div>'+freqEntry13()
}
function setDraftState13(extra,remember=true){
 if(state.t!=='custom')return;
 state=cut(serialize({...state,...extra}));
 if(remember)rememberDraft13();
 storePath13(state,'replace');
}
function changeVoice13(n,redraw=true){
 if(n!==0&&n!==1)return;
 sex13=n;keepLocal13('voice13',String(n));
 document.querySelectorAll('.voicePick13 button').forEach(b=>{
  const active=+b.dataset.v===n;b.classList.toggle('sel13',active);b.setAttribute('aria-pressed',String(active))
 });
 if(state.t==='custom'){setDraftState13({sex:String(n)});saveStatus13()}
 if(!redraw&&state.t==='studio'){
  const hero=document.querySelector('.hero13');
  if(hero)hero.outerHTML=graphCard13(+hero.dataset.slot)
 }
 if(redraw){
  stopAudio();
  if(state.t==='studio')render({...state},false,'replace');
  else if(state.t==='custom'&&state.view==='source')sourceBody13()
 }
}
function openCustom13(sid,c='',title=''){
 if(!Number.isInteger(sid)||!arts.u[sid])return;
 const ipa=phoneticLabel13(sid);
 const q=Array.from(c).filter(isHan).join('');
 stopAudio();return render({t:'custom',q,ipa,origin:clip(title,70),base:ipa,sex:String(sex13)})
}
function beforePage13(oldT,t){
 if(player.button||oldT!==t||!$('listening').hidden)stopAudio();
 const own=t==='custom'||t==='studio'||t==='verse';
 document.body.dataset.audiopage=own?t:'';
 $('q').placeholder=own?(t==='custom'?'输入汉字查读音，或直接填 IPA':'查字、音标或方案'):'查字、词义、拟音或原文';
 if(own)$('tipkeys').hidden=true;
 if(t==='custom'&&/^[01]$/.test(state.sex||''))sex13=+state.sex
}
function afterPage13(t){
 if(t==='custom')mountLab13();
 if(t==='studio')mountStudio13();
 if(t==='verse')initVerse13()
}
function switchPage13(v){
 if(v==='custom'){
  if(state.t==='custom')return state.view==='source'?labAction13('Mode','edit'):render({...state,view:'',p:1});
  const saved=lastDraft13();
  if(saved)return render(saved);
  return render({t:'custom',q:'',sex:String(sex13)})
 }
 if(v==='studio'||v==='verse')return render({t:v,q:''});
 const q=state.t==='custom'&&!state.q?state.name||'水':$('q').value.trim();
 return render({t:v,q:v==='evidence'?'':q})
}
function takeSearch13(q,store){
 if(state.t==='verse'){render({t:'all',q},true,store);return true}
 if(state.t==='custom'){
  if(ask(q).h)render({...state,view:'source',q,p:1,picked:'',filled:''},true,store);
  else render({t:'custom',q:'',ipa:q,sex:String(sex13)},true,store);
  return true
 }
 if(state.t==='studio'){render({t:'studio',q,view:state.view==='freq'?'freq':q?'index':'',p:1},true,store);return true}
 return false
}
async function action13(d,v,el){
 const a=d.slice(2);
 if(a==='Sex')return changeVoice13(+v);
 if(a==='Draft')return switchPage13('custom');
 if(a==='Open')return openCustom13(+v,el.dataset.glyph||'',el.dataset.title||'');
 if(a==='VoiceInfo'){stopAudio();return showDetail(audioSources,{ids:[]})}
 if(a==='IPAHelp')return instructions13();
 if(a.startsWith('S_'))return studioAction13(a.slice(2),v,el);
 return labAction13(a,v,el)
}
function instructions13(){
 modal('自主拟音用法',group('输入一个或多个音节',
  para('输入 tuŋ35 或 [tuŋ˧˥]。数字 1 到 5 从低到高，最多三位。若只想听音段，可以留空。星号表示构拟，音节间留空格。')+
  para('用 ʰ 标送气，例如 tʰa。长音符 ː 跟在元音后面。辅音连续书写。C、问号、括号和上标可能有多种解释，需先明确实际音段。')+
  para('多音字可在“从字表取音”选定方案后逐字选读，再带入编辑。字表保留原式，自拟区使用可试听的音段和调值。编辑不会修改文献。')+
  para('每个字下方有“自填”，可以补缺或替换同一句中的某一个字。若替换前全句都已有选读，带入编辑后可用“前后对听”比较。单字对应单个音节的方案还会列在“我的单字拟音”中。'))+
 group('三种声音来源',
  para('整音节来自已录好的 SkTTS 1.0 Beta 对应读式。音标和调值同时匹配才标为整音节。')+
  para('改调与延长只改变有声段。遇到没有无调录音的音节，选择“留空”会弱化原有调形。')+
  para('音段拼接在两个片段的共同元音中找相近的声带振动周期后衔接。清浊、送气、长短与韵尾都可能有近似。缺少可用片段时会标出问题。'))+
 group('保存和使用',
  para('音节数量不限。长文本分段显示，试听和保存 MP3 会按顺序处理全文。可以从选中的音节开始读，也可在播放时暂停。连续试听未计算自然连读、句调或变调。')+
  para('方案和备注只存本机，收藏页的 JSON 备份包括所有已保存方案。未保存的草稿仅保留最近一份。MP3 默认采用试听速度，保存前可单独选速。引用请保留原方案、SkTTS 版本和自拟说明。')+xbtn13('VoiceInfo','音源和许可')))
}
