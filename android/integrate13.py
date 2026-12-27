# SPDX-License-Identifier: LicenseRef-MITNC-1.0
"""Fail on upstream layout changes. Keep public and personal tables separate."""
from pathlib import Path

UI=Path(__file__).resolve().with_name('h5')

def load(p):
 return Path(p).read_text(encoding='utf-8-sig')

def sub(s,a,b,n=1):
 if s.count(a)!=n:
  raise ValueError('Unexpected template fragment: '+a[:90])
 return s.replace(a,b)

def skin13(s):return s+'\n'+load(UI/'style13.css')+'\n\n'+load(UI/'listen13.css')+'\n'+load(UI/'verse13.css')
def block(s,a,b,t):
 assert s.count(a)==1 and s.count(b)==1,(a,s.count(a),b,s.count(b))
 i=s.index(a);j=s.index(b,i+len(a));return s[:i]+t+'\n'+s[j:]
def script13(s):
 # Add non-enumerable, deep-linkable views before favorites are migrated.
 s=sub(s,"Object.defineProperties(tabs,{time:{value:'分期拟音'},evidence:{value:'证据核对'}});","")
 s=sub(s,"if(PUBLIC)delete tabs.root;","""if(PUBLIC)delete tabs.root;
Object.defineProperties(tabs,{time:{value:'分期拟音'},evidence:{value:'证据核对'},studio:{value:'试听室'},custom:{value:'自主拟音'},verse:{value:'诗词创作'}});""")
 s=sub(s,"sample.time=[","""sample.studio=['東','好','tuŋ','白','ŋ','入'];
sample.verse=[];
sample.custom=['東','好','白日依山盡','tuŋ35','kʰaːŋ51'];
sample.time=[""")
 s=sub(s,"['all',tabs.all],['time',tabs.time]","['all',tabs.all],['custom',tabs.custom],['verse',tabs.verse],['studio',tabs.studio],['time',tabs.time]")
 # Long drafts and plans keep the complete source and IPA across storage and navigation.
 s=sub(s,"let a={};for(let [k,v]of new URLSearchParams(s))if(/^[a-zA-Z]{1,15}$/.test(k)&&v&&v.length<=300&&k!=='constructor')a[k]=v;", """let a={},fields=new URLSearchParams(s),own=fields.get('t')==='custom';
 for(let [k,v]of fields)if(/^[a-zA-Z]{1,15}$/.test(k)&&v&&(v.length<=300||own&&['q','ipa','base','picked','filled'].includes(k))&&k!=='constructor')a[k]=v;""")
 s=sub(s,"q:(a.q||'').trim().slice(0,200)","q:a.t==='custom'?(a.q||'').trim():(a.q||'').trim().slice(0,200)")
 s=sub(s,"typeof x==='string'&&x.length<1800","typeof x==='string'&&(x.length<1800||new URLSearchParams(x).get('t')==='custom')")
 s=sub(s,"let path='#'+serialize(state);\n if(record&&location.hash!==path){try{history[record==='push'?'pushState':'replaceState'](null,'',path)}catch{}}","if(record)storePath13(state,record);")
 s=sub(s,"location.hash?cut(location.hash.slice(1))","location.hash?readPath13()",2)
 s=sub(s,"document.title=(q?q+' · ':'')+tabs[t]","document.title=(q?clip(q,48)+' · ':'')+tabs[t]")
 s=sub(s,"let needs=[t];","let needs=[t];if(t==='custom'||t==='studio'||t==='verse')needs.push('time','pboc');")
 s=sub(s,"let view={time:timeView,","let view={verse:()=>versePage13(),studio:studioView13,custom:customView13,time:timeView,")
 s=sub(s,"let html=hero(Q,keys.length)+sonicPreview(Q);","let html=hero(Q,keys.length)+launch13(Q)+'<div id=\"myBlock13\">'+myBlock13(Q)+'</div>'+sonicPreview(Q);")
 s=sub(s,"if(oldT!==t||!$('tabs').children.length)nav();","beforePage13(oldT,t);if(oldT!==t||!$('tabs').children.length)nav();")
 s=sub(s,'busy.innerHTML=html;makeFilters();','busy.innerHTML=html;makeFilters();afterPage13(t);')
 s=sub(s,"if(q===state.q&&store!=='push')return;","""if(q===state.q&&store!=='push')return;
 if(takeSearch13(q,store))return;""")
 s=sub(s,"case 'tab':render({t:v,q:v==='evidence'?'':$('q').value.trim()});break;","case 'tab':switchPage13(v);break;")
 s=sub(s,"async function action(d,v,el){","async function action(d,v,el){\n if(d.startsWith('ax')){await action13(d,v,el);return}")
 s=sub(s,"btn('go',e(s.q||'全部记录'),'titlebtn',v),e(tabs[s.t])+(Object.keys(s).length>3?' · 含筛选':'')","btn('go',e(s.t==='custom'?s.name||s.q||s.ipa||'自拟方案':s.q||'全部记录'),'titlebtn',v),e(tabs[s.t])+(s.t==='custom'?' · '+e(clip(s.ipa||'',34)):Object.keys(s).length>3?' · 含筛选':'')")
 s=sub(s,"case 'remove':toggleFav(v);openSaved(true);break;","case 'remove':toggleFav(v);refreshShelf13();openSaved(true);break;")
 s=sub(s,"raw(v)+oldSound(j,v,f)","raw(v)+oldSound(j,v,f,'',r[0])",2)
 s=sub(s,"oldFlag(r,j,k)]),j===7?'后汉':'']));","oldFlag(r,j,k)]),j===7?'后汉':'']),'',c);")
 s=sub(s,"(sys&&!sound?minor('暂无录音'):!sys?minor('音位'):'')","(sys&&!sound?manualMissing13(sys,value,f,glyph):!sys?minor('音位'):'')")
 s=sub(s,"function displayCells(cells){","function displayCells(cells,position='',glyph=''){")
 s=sub(s,"demonstration(sys,value,(tab||'')+' '+label,f)","demonstration(sys,value,(tab||'')+' '+label,f,'',position,glyph)")
 s=sub(s,"items.map(([v])=>[sys,v,'',name])","items.map(([v])=>[sys,v,'',name,r[2]])")
 s=sub(s,"+e(r[2])+'</b></div>'+displayCells(cells)","+e(r[2])+'</b></div>'+displayCells(cells,r[2],r[1])")
 s=sub(s,"+btn('mcdetail','原释','plain',i)+'</div>'+displayCells(cells)","+btn('mcdetail','原释','plain',i)+'</div>'+displayCells(cells,'',r[7])")
 s=sub(s,"点读为合成音段示意。多读时请按词义选取。","点读按各栏方案合成，有调值的读式会标出调形。多音字请按词义选读。")
 s=sub(s,"let voices,arts,guideBook;","let voices,arts,guideBook,studio13;")
 s=sub(s,"[voices,arts,guideBook]=await Promise.all(['humidx','histidx','guide'].map(load));","[voices,arts,guideBook,studio13]=await Promise.all(['humidx','histidx','guide','studio13'].map(load));")
 s=block(s,'function soundRoute(i)','async function decodeClip(id,ac)',load(UI/'sound13.js'))
 s=sub(s,"if(id[0]==='p'||id[0]==='b'){","if(id[0]==='u'){")
 s=sub(s,"if(player.decoded.has(id))return player.decoded.get(id);","const key13=ac.sampleRate+':'+id;if(player.decoded.has(key13))return player.decoded.get(key13);")
 s=sub(s,"player.decoded.set(id,out);","player.decoded.set(key13,out);")
 s=sub(s,'<button id="soundStop">停止</button>','<button id="soundPause" hidden>暂停</button><button id="soundStop">停止</button>')
 s=sub(s,"$('soundStop').onclick=()=>stopAudio(false);","$('soundPause').onclick=togglePlayback13; $('soundStop').onclick=()=>stopAudio(false);")
 s=block(s,"async function playClips(spec)","function audioCard(){",load(UI/'play13.js'))
 s=sub(s,"function stopAudio(hide=true){","function stopAudio(hide=true){\n clearPlayhead13();if($('soundPause')){$('soundPause').hidden=true;$('soundPause').textContent='暂停'}")
 s=sub(s,'<button id="soundAbout">音源与说明</button>','<button id="soundMake" hidden>按此自拟</button><button id="soundSwitch" hidden>换声</button><button id="soundAbout">音源</button>')
 s=sub(s,"$('soundQuit').onclick=()=>stopAudio();","""$('soundQuit').onclick=()=>stopAudio();
 $('soundMake').onclick=()=>importPlaying13(player.last);
 $('soundSwitch').onclick=()=>swapPlaying13(player.last);""")
 s=sub(s,"playClips({ids:el.dataset.hear.split(','),label:el.dataset.caption,note:el.dataset.annotation,button:el})","playClips(heard13(el))")
 s=block(s," return ['点读说明与许可',top+group('怎样比较音值'"," group('普通话真人录音 · '"," return ['点读说明与许可',top+voiceCredits13()+")
 s=block(s,'function pbButton(r){','function pbSound(r){',"""function pbButton(r){
 const x=pbRecording(r);if(x===null)return xbtn13('PBManual','自行补音',PB.indexOf(r),'light13');
 return betaButton13(x,'文献上古音 · '+r[0],'*'+r[1],'p','',r[0])
}""")
 s=sub(s,"101 种简单拟式配有 OC26D 整音节示意，按原式对应 376 条、374 个字形。无对应音频时不显示按钮。","高频版按整条原式配音。'+N(Object.keys(arts.pboc).length)+' 种拟式对应 '+N(arts.pbHit||11214)+' 条、'+N(arts.pbShapes||9919)+' 个字形。其余条目保留原文，可自行补音。")
 s=sub(s,"有点读 · 376 条","有点读 · '+N(arts.pbHit||11214)+' 条")
 s=sub(s,"可听 376 条拟音示意","可听 '+N(arts.pbHit||11214)+' 条拟音示意")
 s=sub(s,"return raw((r[3]?'*':'')+r[1])+(r[3]?'':minor('原栏存记 · 未定'))","return raw((r[3]?'*':'')+r[1])+(r[3]?(pbRecording(r)===null?minor('原式待核 · 未配音'):''):minor('原栏存记 · 未定'))")
 s=sub(s,'audioCard();','\n'.join(load(UI/f)for f in ['syllables13.js','dsp13.js','long13.js','common13.js','studio13.js','fromtext13.js','lab13.js','options13.js','memory13.js','freq13.js','queue13.js','export13.js','verseaudio13.js','verseseed13.js','verseart13.js','verse13.js'])+'\naudioCard();')
 s=s.replace('安卓离线版 1.2.0 · SkTTS v0.7','安卓离线版 1.3.0 高频字版 · SkTTS 1.0 Beta')
 for obs in ['v0.7','OC26D','pbvoice','1.2.0','SkTTS Next','R124']:
  assert obs not in s,obs
 return s
