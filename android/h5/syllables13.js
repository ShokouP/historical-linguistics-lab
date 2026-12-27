/* SPDX-License-Identifier: LicenseRef-MITNC-1.0
   Deterministic IPA lookup and composition. No nearest spelling fallback. */
const pitches13='˩˨˧˦˥';
const toneLine13=t=>Array.from(t||'',d=>pitches13[+d-1]||'').join('');
const normIPA13=t=>String(t).replace(/g/g,'ɡ').normalize('NFC');
const letters13=s=>s.replace(/[\u0361\u035c]/g,'');
const plainTone13=x=>x.replace(/[˥˦˧˨˩]/g,m=>String(1+pitches13.indexOf(m)));
const voiceLevel13=(tone,p)=>{
 if(!tone)return 3.10-.25*p;
 let v=tone.length===1?tone+tone:tone;
 let u=Math.max(0,Math.min(1,(p-.11)/.78))*(v.length-1);
 if(v==='215')u=u<=.7?u/.7:1+(u-.7)/1.3;
 const i=Math.min(Math.floor(u),v.length-2),a=u-i;
 return +v[i]+a*a*(3-2*a)*(v[i+1]-v[i])
};
const frequency13=(tone,p,gender)=>(gender===0?124:211)*Math.pow(2,(voiceLevel13(tone,p)-3)*2.7/12);
function note13(s){
 const alerts=[];
 if(s.includes('ɢ'))alerts.push('ɢ 借用 ɡ 的音色');
 if(/[ɮɬ]/.test(s))alerts.push('边擦音借用擦音与边音的过渡');
 if(s.includes('ʲ'))alerts.push('腭化以短介音近似');
 if(s.includes('ˤ'))alerts.push('咽化以元音共振峰的变化近似');
 if(s.includes('ʷ'))alerts.push('圆唇化用短过渡近似');
 if(s.includes('̠'))alerts.push('后移附标保留在音标里，未单独量化');
 if(s.includes('ː'))alerts.push('长元音仅示意相对时长');
 if(s.includes('̥'))alerts.push('清化与气流有近似');
 if(/[bdɡɢ]$/.test(s))alerts.push('浊塞尾的闭塞与清浊尚难精确控制');
 return alerts
}
function parse13(input){
 const text=String(input||'').trim();
 const error=msg=>({input:text,error:msg});
 if(!text)return error('请先填一个音节，可从下方选择声母、韵腹和韵尾。');
 if(text.length>36)return error('单个音节太长。多音节之间请留一个空格。');
 let body=text.replace(/^\*/,'');
 if(/^[\/\[]/.test(body)){
  const m=body.match(/^(?:\[([^\[\]]+)\]|\/([^\/]+)\/)([0-9˥˦˧˨˩]*)$/);
  if(!m)return error('请配对使用 [ ] 或 / /，一个音节用一对。');
  body=(m[1]||m[2]).replace(/^\*/,'')+m[3]
 }
 if(/[¹²³⁴⁵]/.test(body))return error('上标可能表示调类。要指定五度调值，请用普通数字 1 至 5。');
 if(/[˥˦˧˨˩]/.test(body)&&/[0-9]/.test(body))return error('调值请只写一遍，用数字或调号任选一种。');
 body=plainTone13(body).replace(/:/g,'ː');
 let tone=(body.match(/[0-9]+$/)||[''])[0];
 if(tone.length>3||/[06789]/.test(tone))return error('调值用 1 至 5 的数字，最多三位，如 35、215。');
 let ip=body.slice(0,body.length-tone.length);
 if(/[0-9]/.test(ip))return error('调值放在音节末尾。连续读多个音节时，请用空格分开。');
 if(ip.includes('\u0361')||ip.includes('\u035c')){
  if(/[\u0361\u035c]/.test(ip.replace(/(?:t[\u0361\u035c][sɕʂʃ]|d[\u0361\u035c][zʑʐʒ])/g,'')))return error('连音符只用于受支持的塞擦音，如 t͡s。');
  ip=letters13(ip)
 }
 const ipa=normIPA13(ip);
 if(!ipa)return error('调值前请加上音段。');
 if(/[\[\/\]?？(){}<>＊*~｜|+]/.test(ipa))return error('请先选定一种读法，去掉存疑标记并补全音段。');
 if(/[A-Z]/.test(ipa))return error('请用完整音标。C、X、H 等简写需要先解释为具体音段或调值。');
 if(/[\u3400-\u9fff]/.test(ipa))return error('汉字可在“从字表取音”里选读法。这里填国际音标。');
 if(/[.-]/.test(ipa))return error('复辅音请连写。音节之间用空格，原表的分界符不会自动并入音段。');
 return {input:text,ipa,tone,value:ipa+tone}
}
function catalogue13(units,vocab,separated={},fragments={}){
 const head=units.length,parts=Object.keys(fragments);
 if(parts.length)units=units.concat(parts.map(k=>[k,'']));
 const forms=new Map(),vs=new Set(vocab.v.concat(['ʉ'])),canonical=new Map();
 const canon=s=>s.replace(/ʷʰ/g,'ʰʷ');
 units.forEach(([ip,t],id)=>{
  const ipa=normIPA13(ip);
  let f=forms.get(ipa);if(!f){f=new Map();forms.set(ipa,f);if(!canonical.has(canon(ipa)))canonical.set(canon(ipa),f)}
  if(!f.has(t))f.set(t,id)
 });
 function get(ipa){return forms.get(ipa)||canonical.get(canon(ipa))}
 function pick(map,tone){
  if(!map)return -1;
  if(map.has(tone))return map.get(tone);
  let best=-1,d=Infinity;
  map.forEach((id,t)=>{
   let cost=t?.06:0;
   for(const p of [0,.25,.4,.60,.8,1])cost+=Math.pow(voiceLevel13(tone,p)-voiceLevel13(t,p),2);
   if(cost<d){best=id;d=cost}
  });
  return best
 }
 function single(text){
  let r=parse13(text);if(r.error)return r;
  const {ipa,tone}=r,notes=note13(ipa);
  let map=get(ipa),base=ipa,lengthen=false;
  if(!map&&ipa.includes('ː')){
   const z=ipa.indexOf('ː');
   if(z===0||!vs.has(ipa[z-1])||ipa.lastIndexOf('ː')!==z)return {...r,error:'长音符 ː 紧跟一个元音，如 aː。'};
   base=ipa.replace('ː','');map=get(base);lengthen=true
  }
  if(map){
   const id=pick(map,tone),[ip,t]=units[id];
   const retune=t!==tone;
   if(separated[id]&&(retune||lengthen))return {...r,error:'这个读式分两段，请分开填写调值，例如 '+separated[id].join(' ')+'。'};
   const label=separated[id]?'分段示读':id>=head&&!lengthen&&!retune?'独立分段':retune&&lengthen?'改调 · 延长':retune?(tone?'调整调形':'淡化原调'):lengthen?'延长韵腹':'整音节';
   return {...r,units:[id],base,lengthen,retune,notes,kind:lengthen||retune?'modify':'exact',label,from:ip+t}
  }
  const pos=Array.from(base,(c,i)=>vs.has(c)?i:-1).filter(j=>j!==-1);
  if(!pos.length)return {...r,error:'没有找到可用的韵腹。可用 a、ɑ、ə、i、u 等元音。'};
  if(pos.length>1)return {...r,error:'库内没有这个复元音组合。请选择已有整音节，或改用单韵腹。'};
  const j=pos[0],l=base.slice(0,j+1),v=base[j],u=base.slice(j);
  const li=pick(get(l),''),ri=pick(get(u),'');
  if(li===-1||ri===-1||!j||u.length<2){
   let cause=li===-1&&ri===-1?'这一组声韵':li===-1?'起音 '+l:'韵尾组合 '+u;
   if(/ph|kh|th/.test(base))cause+='（送气请用 ʰ）';
   return {...r,error:cause+' 缺少同元音录音。请按下方声韵表修改。'}
  }
  const from=[li,ri].map(i=>units[i].join('')).join(' + ');
  return {...r,base,lengthen,units:[li,ri],retune:!!tone||!!units[li][1]||!!units[ri][1],notes,kind:'join',label:'音段拼接',vowel:v,from}
 }
 function batch(text){
  const t=String(text||'').trim();
  let parts=t.split(/[\s,，、；;。·]+/).filter(Boolean);
  if(!parts.length)return [single('')];
  const cache=new Map();
  return parts.map(w=>{
   if(!cache.has(w))cache.set(w,single(w));return cache.get(w)
  })
 }
 function decompose(ipa){
  for(const v of vocab.v){
   const i=ipa.indexOf(v);if(i===-1)continue;
   const a=ipa.slice(0,i),r=ipa.slice(i+1),long=r.startsWith('ː'),c=long?r.slice(1):r;
   if((a===''||vocab.on.includes(a))&&vocab.c.includes(c))return {a,v,c,long}
  }
  return null
 }
 return {single,batch,decompose,get,fragment:sid=>sid>=head?fragments[parts[sid-head]]:null}
}
let phoneIndex13;
function phones13(){
 if(!phoneIndex13)phoneIndex13=catalogue13(arts.u,studio13.vocab,arts.separated,arts.fragments);
 return phoneIndex13
}
