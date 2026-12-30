/* SPDX-License-Identifier: LicenseRef-MITNC-1.0 */
const vName13=['男声','女声'];
function readLocal13(key,fallback=''){
 try{return localStorage.getItem(lsname+'.'+key)||fallback}catch(ex){return fallback}
}
function keepLocal13(key,x){
 try{localStorage.setItem(lsname+'.'+key,x);return true}catch(ex){return false}
}
let sex13=readLocal13('voice13')==='1'?1:0;
const voiceId13=(sid,g=sex13)=>'u'+(sid*2+g);
function phoneticLabel13(sid){return arts.separated?.[sid]?.join(' ')||arts.u[sid].join('')}
function at13(sys,v,pos=''){
 if(!arts||!v)return null;
 if(sys==='p')return Object.hasOwn(arts.pboc,v)?arts.pboc[v]:null;
 const k=sys+':'+v;
 if(pos&&sys==='n1'&&!/[¹²³⁴]ʼ?$/.test(v))return arts.placed[k+'|'+pos]||null;
 return (pos&&arts.placed[k+'|'+pos])||arts.entries[k]||null
}
function spare13(sys,syllable){
 return sys==='m2'?'按本栏调号示意。':
 sys==='m3'||sys==='m4'?'按该期方案标出的相对调值示意。':
 sys==='n1'?'调形采用本版的宁继福方案读法。':
 !syllable[1]?'只比较音段，不指定词汇声调。':'调值按读式示意。'
}
function readingNote13(x,sys){
 const notes=(x[2]||[]).map(i=>arts.explanations[i]).join('');
 const q=arts.u[x[0]];
 return (x[3]===2?'仅演示可解析部分。':x[3]?'此式存疑。':'')+(!q[1]?'只比较音段，未指定调值。':spare13(sys,q))+notes
}
function betaButton13(x,name,value,sys,text='',glyph=''){
 const s=x[0],u=arts.u[s];if(!u)return '';
 return soundButton([voiceId13(s)],name+' · '+value+'　['+phoneticLabel13(s)+']',readingNote13(x,sys),text,'recon')
 .replace('data-hear=', 'data-auto13="1" data-symbol="'+e(glyph)+'" data-hear=')
}
function demonstration(sys,value,name,flag='',text='',pos='',glyph=''){
 const item=at13(sys,value,pos);
 if(!item||/[ⓧⓍ]/.test(flag))return '';
 const note=flag&&/[Ⓛ❓]/.test(flag)?'原表标记 '+flag+'。':'';
 return betaButton13(item,name,value,sys,text,glyph).replace('data-annotation="','data-annotation="'+e(note))
}
function manualMissing13(sys,value,flag='',glyph=''){
 if(!value||!glyph||/[ⓧⓍ]/.test(flag))return minor('未配音');
 const origin=String(selected[+sys-1]||'原表')+' · '+value+'，请自行补定';
 return jump('custom',glyph,'自行补音','xBtn13 light13',{origin:clip(origin,95),ipa:clip(value,85),sex:String(sex13)})
}
function oldSound(j,value,flag='',text='',glyph=''){
 const sound=demonstration(j,value,selected[j-1],flag,text,'',glyph);
 if(sound||!glyph)return sound;
 return manualMissing13(j,value,flag,glyph)
}
function listenGuide(k,label='听讲解'){
 const a=guideBook?.[k];if(!a)return '';
 return soundButton(['g'+k],a.title,a.text,label+' · AI','guideAudio')
}
function listenList(rows,label,text='顺次对听'){
 const picked=rows.filter(([sys,v,flag,,pos])=>sys&&v&&!/[ⓧⓍ]/.test(flag||'')&&at13(sys,v,pos));
 if(picked.length<2)return '';
 const used=picked.map(([sys,v,,,pos])=>at13(sys,v,pos));
 return soundButton(used.map(x=>voiceId13(x[0])),label,picked.map(([sys,v,flag,name],j)=>(name||selected[sys-1])+' '+v+' ['+phoneticLabel13(used[j][0])+']').join(' → ')+'。按表中顺序播放。',text,'recon').replace('data-hear=','data-auto13="1" data-steps13="'+e(JSON.stringify(picked.map(([sys,,,name])=>name||selected[sys-1]||'')))+'" data-hear=')
}
function resolveClip(id){
 const num=+id.slice(1),head=id[0];
 const z=n=>('00'+Math.floor(n)).slice(-3);
 if(/^u[0-9]+$/.test(id)&&Number.isInteger(num)&&num>=0&&num<2*arts.count)
  return ['s'+('000'+Math.floor(num/arts.batch)).slice(-4),num%arts.batch,0];
 if(/^j[0-9]+$/.test(id)&&Number.isInteger(num)&&num>=0&&num<30)
  return ['j'+Math.floor(num/5),num%5,0];
 if(head==='h'&&num>=0&&num<Object.keys(voices.m).length+Object.keys(voices.other).length&&Number.isInteger(num)){
  if(!voices.trim)voices.trim=new Map(Object.values(voices.m).map(x=>[x[0],x[1]]));
  return ['h'+z(num/32),num%32,Math.max(0,(voices.trim.get(num)||0)-24)/1000]
 }
 if(head==='g'&&Object.hasOwn(guideBook,id.slice(1)))return ['intro_'+id.slice(1),0,0];
 throw Error('无对应音频')
}
function voiceCredits13(){
 const repo='https://github.com/ShokouP/ShokouTTSv0.5',root=repo+'/blob/v1.0.0-beta/sktts/';
 const src=url(root+'SOURCES.md','语料、模型与署名'),cc=url('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0');
 return group('历史拟音与自主拟音',
  para('字音和诗读用 '+url(repo+'/releases/tag/v1.0.0-beta','SkTTS 1.0 Beta')+' 预制。自拟区还可以在本机调整音高、时长，或在相同的元音内连接两个录音片段。应用不会上传文字或调用语音服务。')+
  para('这些音频用来比较语音假设。上古音没有可直接录得的范本，字表中的空白和存疑记号仍以原文为准。没有调值时不按普通话补调。调值数字 1 到 5 由低到高。调号、调类、相对调值各有依据，应结合原栏阅读。')+
  para('清浊、送气、塞音尾、复辅音、喉部动作与音长都有近似。变速尽量保持原调。快放时收尾和调形可能较难分辨，比较音值请用 1×。自拟句子按音节依次读出，不推断变调和连读。')+
  para('《登鹳雀楼》《春晓》《江雪》采用切韵系教学读法。唐代各地的实际读音仍有待考证。诗句韵律及用字说明见'+src+'。'))+
 group('本机导出 MP3',para('编码器采用 '+url('https://github.com/shijinyu/lamejs','@breezystack/lamejs 1.2.7')+'，基于 '+url('https://lame.sourceforge.io/','LAME')+'。编码器适用 LGPL-3.0，安装包 assets/lame-source.zip 含对应源码、许可及替换说明。'))+
 group('合成音的来源与许可',
  para('SkTTS 及一安有权许可的原创程序与文字适用 LicenseRef-MITNC-1.0。既有授权继续有效。各项上游材料保留原许可。'+src+'。')+
  para('基于 hexgrad 的 '+url('https://huggingface.co/hexgrad/Kokoro-82M/tree/f3ff3571791e39611d31c381e3a41a3af07b4987','Kokoro-82M')+' 与 kokoro 0.9.4。底座适用 Apache-2.0。男女声由固定合成声线组合，安装包不含模型权重。')+
  para('Nulll 的 PBOC 26.11.21、'+url('https://github.com/jyutnet/jyutnet-cantonese-syllables','粵音資料集叢')+'、Google FLEURS（Conneau 等，2022）等依 '+cc+' 署名。训练与测试曾裁切、重采样和提取现代语音特征。许思莱、NK2028、Mishiro、unt 等的资料与方案见“说明与来源”及'+src+'。真人片段另列。')+
  details('离线查阅原许可与语料声明',para('以下文件随 SkTTS 1.0 Beta 保存。其中的发行说明针对语音项目，词典与其他资料的许可另见本应用“说明与来源”。')+studio13.rights.map(([name,body])=>details(e(name),'<pre class="sourcepre expanded">'+e(body)+'</pre>')).join('')))
}
