/* SPDX-License-Identifier: LicenseRef-MITNC-1.0
   Offline, mono time-domain pitch-synchronous overlap-add for the marked vowel.
   Onsets and releases outside the marked window are copied at their original rate. */
const clamp13=(x,l,h)=>x<l?l:x>h?h:x;
function ease13(x){x=clamp13(x,0,1);return x*x*(3-2*x)}
function sample13(x,t){
 const a=Math.floor(t);
 return a<0||a>=x.length-1?(x[a]||0):x[a]+(t-a)*(x[a+1]-x[a])
}
function cannot13(text){const ex=Error(text);ex.help13=true;throw ex}
function section13(data,sr,meta){
 if(!meta||meta.length!==3)cannot13('找不到该音节的韵腹标记，请检查安装包是否完整。');
 const lo=Math.max(0,Math.round(meta[0]*sr/1000)),hi=Math.min(data.length-1,Math.round(meta[1]*sr/1000)),line=meta[2].map(x=>x/10);
 const start=line.findIndex(v=>v>0),last=line.length-1-line.slice().reverse().findIndex(v=>v>0);
 if(start<0||last-start<4||hi-lo<.062*sr)cannot13('这个音节的有声段太短，暂不改调。可以使用原录音。');
 for(let i=0;i<line.length;i++){
  if(i<start)line[i]=line[start];
  else if(i>last)line[i]=line[last];
  else if(!line[i]){
   let end=i+1;while(!line[end]&&end<last)end++;
   for(let j=i;j<end;j++)line[j]=line[i-1]+(line[end]-line[i-1])*(j-i+1)/(end-i+1)
  }
 }
 const at=t=>sample13(line,clamp13((t-lo)/(hi-lo),0,1)*(line.length-1));
 const s=Math.round(lo+(hi-lo)*start/(line.length-1)),e=Math.round(lo+(hi-lo)*last/(line.length-1));
 if(e-s<.057*sr)cannot13('缺少稳定的周期段，不能安全地改变音高。请改用整音节。');
 return {x:data,sr,a:s,b:e,at,lag:s-lo,fall:hi-e,steadyStart:meta[2].slice(0,5).every(h=>h>0)}
}
function match13(x,tx,y,ty,mid,width,radius,stride=2){
 const step=Math.max(1,Math.round(stride));
 const near=Math.max(width,ty-radius),far=Math.min(y.length-1-width,ty+radius);
 let best=-2,cut=ty,energy=1,similar=0;
 const search=(L,H,gran,inc)=>{
  for(let i=L;i<=H;i+=gran){
   let zz=1e-12,ww=1e-12,zw=0;
   for(let j=-width;j<=width;j+=inc){
    const z=x[tx+j],w=y[i+j];
    zz+=z*z;ww+=w*w;zw+=z*w
   }
   const ncc=zw/Math.sqrt(zz*ww);
   const score=ncc-mid*Math.abs(i-ty)/Math.max(1,radius);
   if(score>best){best=score;cut=i;energy=Math.sqrt(zz/ww);similar=ncc}
  }
 };
 search(near,far,step,step);
 const c=cut;best=-2;
 search(Math.max(near,c-step-1),Math.min(far,c+step+1),1,1);
 return {cut,energy,similar}
}
function join13(L,R){
 if(L.sr!==R.sr)cannot13('采样率不一致，请重新打开应用。');
 const sr=L.sr,x=L.x,y=R.x;
 const dx=L.b-L.a,dy=R.b-R.a;
 const w=Math.max(1,Math.round(Math.min(dx*.16,dy*.16,sr*.014)));
 let best=null,quality=-3;
 // Match nearby phases within the shared vowel, not at the burst or nasal tail.
 const check=(f,rights)=>{
  const mid=Math.round(L.a+dx*f),p=Math.round(sr/L.at(mid));
  for(const h of rights){
   if(f-h<-.09||f-h>.31)continue;
   const target=Math.round(R.a+dy*h),radius=Math.min(Math.round(p*.9),Math.round(dy*.16));
   const q=match13(x,mid,y,target,.025,w,radius,Math.round(sr/16000));
   const merit=q.similar-.09*Math.abs(Math.log(q.energy))-.016*(Math.abs(.51-f)+Math.abs(.4-h));
   if(merit>quality){best={...q,mid,target};quality=merit}
  }
 }
 for(const f of [.51,.44,.57])check(f,[.4,.33,.47]);
 // For weakly correlated fricative transitions try other glottal phases inside the vowel.
 // Keep the full original overlap and bound the difference in vowel durations.
 if(quality<.31){
  const right=[.28,.315,.382,.423,.451,.51,.542,.588,.645];
  for(const f of [.35,.388,.421,.463,.486,.542,.598,.626,.665,.69])check(f,right)
 }
 const {cut,energy,mid,similar}=best;
 if(!Number.isFinite(quality)||energy<.10||energy>9||similar<.04)cannot13('两个片段的元音暂时无法平稳衔接，请改选整音节或相同韵腹的其他读式。');
 const off=mid-cut,z=new Float32Array(y.length+off);
 z.set(x.subarray(0,mid-w));
 const gain=clamp13(energy,.63,1.64),rho=clamp13(similar,0,1);
 for(let i=mid-w;i<=mid+w;i++){
  const p=.5-.5*Math.cos(Math.PI*(i-mid+w)/(2*w)),q=1-p;
  z[i]=(q*x[i]+p*y[i-off]*gain)/Math.sqrt(q*q+p*p+2*rho*p*q)
 }
 for(let i=mid+w+1;i<z.length;i++)z[i]=y[i-off]*(gain+(1-gain)*ease13((i-mid-w)/(sr*.067)));
 const at=t=>{
  const p=ease13((t-mid+w)/(2*w));return L.at(t)*(1-p)+R.at(t-off)*p
 };
 return {x:z,sr,a:L.a,b:R.b+off,at,lag:L.lag,fall:R.fall,steadyStart:L.steadyStart,correlation:similar,splice:mid}
}
function epochs13(v){
 const {x,sr,a,b,at}=v;
 const mid=Math.floor((a+b)/2),T=Math.round(sr/at(mid));
 let top=0,seed=mid;
 for(let t=Math.max(2,mid-T);t<=Math.min(x.length-2,mid+T);t++){
  const amp=Math.abs(x[t]+x[t-1]*.5+x[t+1]*.5);
  if(amp>top){top=amp;seed=t}
 }
 const seek=direction=>{
  let u=seed,m=[];
  for(let iter=0;iter<320;iter++){
   const period=sr/at(u+direction*.5*sr/at(u)),next=Math.round(u+direction*period);
   if(next<a-1.1*period||next>b+1.1*period||next<1||next>=x.length-1)break;
   const w=Math.floor(Math.min(period*.58,x.length-1-u,u,x.length-1-next,next));
   const step=next<a||next>b||w<8?next:match13(x,u,x,next,.105,w,Math.max(1,Math.round(period*.15)),Math.max(2,Math.round(sr/13000))).cut;
   if((step-u)*direction<period*.63)break;
   m.push(step);u=step
  }
  return m
 };
 const t=seek(-1).reverse().concat(seed,seek(1));if(t.length<5)cannot13('有声周期不足，无法稳定改变调形。请先使用原录音。');
 return t
}
function edgeFrame13(v,origin,side,cycles){
 const {sr,at,x}=v,T=sr/at(origin),offset=Math.round(T),w=Math.max(8,Math.round(T*.40));
 const room=side>0?x.length-1-origin:origin;
 let margin=0;
 for(let j=0;j<=Math.ceil(cycles*4);j++){
  const d=Math.round(T*j/4);
  if(d+w>=room)break;
  let dot=0,u=0,f=0;const t=origin+side*d,m=t-side*offset;
  for(let k=-w;k<=w;k+=2){
   const z=x[t+k],a=x[m+k];
   dot+=z*a;u+=z*z;f+=a*a
  }
  if(u<.000003*w||f<.000003*w||dot<0.3*Math.sqrt(u*f))break;
  margin=d
 }
 return margin
}
function retime13(v,tone,gender,long,retune){
 if(!long&&!retune)return new Float32Array(v.x);
 const {x,sr,at}=v,d=v.b-v.a;
 const a=v.a-edgeFrame13(v,v.a,-1,2.2),b=v.b+edgeFrame13(v,v.b,1,2.8);
 const ticks=epochs13({...v,a,b});
 const add=long?Math.round(Math.min(sr*.105,d*.44)):0;
 const n=x.length+add,end=b+add,out=new Float32Array(n),weight=new Float32Array(end-a+1);
 out.set(x.subarray(0,a));out.set(x.subarray(b+1),end+1);
 const beginStretch=d*.26,stopStretch=d*.68;
 const original=t=>{
  const q=t-v.a;
  if(q<=beginStretch)return t;
  if(q>=stopStretch+add)return t-add;
  return v.a+beginStretch+(q-beginStretch)*(stopStretch-beginStretch)/(stopStretch-beginStretch+add)
 };
 const target=t=>retune?frequency13(tone,(t-v.a)/(d+add),gender):at(original(t));
 // During a partly unvoiced attack or coda, use complete interior glottal periods
 // as grains for the retuned vowel. Keep the original onset, coda and true span.
 // A large downward attack needs complete source periods before the first low pitch mark.
 // Never bias the grains into a gap in the measured attack.
 const down=retune&&v.steadyStart?Math.max(0,at(v.a)/target(v.a)-1):0;
 const inner=down>0?sr/at(v.a)*Math.min(2.5,down*1.5):0;
 const lead=Math.min(Math.max((v.lag||0)*.9,inner),4.0*sr/at(v.a),d*.19);
 const tail=Math.min((v.fall||0)*1.2,6*sr/at(v.b),d*.245);
 const first=ticks.find(k=>k>=a)||a;
 let index=0,pos=first-sr/target(first);
 for(let j=0;j<480&&pos<=end+sr*1.5/target(pos);j++){
  const q=original(pos);
  const t=clamp13(q+lead*(1-ease13((q-v.a)/(d*.58)))-tail*ease13((q-v.a)/d*1.72-.72),a,b),dst=sr/target(pos+.5*sr/target(pos));
  while(index+1<ticks.length&&Math.abs(ticks[index+1]-t)<Math.abs(ticks[index]-t))index++;
  const mark=ticks[index],period=sr/at(mark);
  const w=Math.max(2,Math.ceil(Math.max(period,dst*.97)*1.06));
  const lo=Math.max(a,Math.ceil(pos-w)),hi=Math.min(end,Math.floor(pos+w));
  for(let i=lo;i<=hi;i++){
   const q=.5+.5*Math.cos(Math.PI*(i-pos)/w);
   out[i]+=sample13(x,mark+i-pos)*q;weight[i-a]+=q
  }
  pos+=dst
 }
 const f0=Math.min(d*.16,1.45*sr/at(a)),f1=Math.min(d*.16,1.45*sr/at(b));
 for(let t=a;t<=end;t++){
  const q=weight[t-a];
  const wet=q>.01?ease13((t-a)/f0)*ease13((end-t)/f1):0;
  out[t]=(1-wet)*sample13(x,original(t))+wet*out[t]/Math.max(.01,q)
 }
 return out
}
function master13(x){
 let sum=0,peak=0;
 for(let i=0;i<x.length;i++){sum+=x[i]*x[i];peak=Math.max(Math.abs(x[i]),peak)}
 if(!Number.isFinite(sum)||sum/x.length<1e-6||peak>3.5)cannot13('音频电平异常，这次没有播放。请更换音节。');
 const gain=Math.min(1.35,.84/peak,.112/Math.sqrt(sum/x.length));
 for(let i=0;i<x.length;i++)x[i]*=gain;
 return x
}
function synth13(parts,plan,gender){
 const v=parts.length===1?parts[0]:join13(parts[0],parts[1]);
 const sig=master13(retime13(v,plan.tone,gender,plan.lengthen,plan.retune));
 return {sig,span:[v.a,v.b+sig.length-v.x.length],corr:v.correlation}
}
const frameStore13=new Map();
async function markers13(i){
 const key='f'+('00'+Math.floor(i/arts.step)).slice(-3);
 if(!frameStore13.has(key)){
  frameStore13.set(key,unzip(key).catch(x=>{frameStore13.delete(key);throw x}));
  if(frameStore13.size>4)frameStore13.delete(frameStore13.keys().next().value)
 }
 return (await frameStore13.get(key))[i%arts.step]
}
async function phraseUnit13(sid,g,ac,marks=false){
 const fragment=phones13().fragment(sid);
 if(!fragment){
  const k=sid*2+g;
  const [sound,meta]=await Promise.all([decodeClip('u'+k,ac),marks?markers13(k):null]);
  return marks?section13(sound.b.getChannelData(0),sound.b.sampleRate,meta):sound
 }
 if(!fragment[g])cannot13('当前预览尚未放入这个分段。');
 const [whole,begin,size,meta]=fragment[g],base=await decodeClip(voiceId13(whole,g),ac);
 const x=base.b.getChannelData(0),sr=base.b.sampleRate;
 const start=Math.round(begin*sr/24000),end=Math.round((begin+size)*sr/24000);
 if(start<0||end>x.length+2||end-start<sr*.08)cannot13('这个分段的时间标记不完整。');
 const src=x.subarray(start,Math.min(x.length,end));
 if(marks)return section13(src,sr,meta);
 const b=ac.createBuffer(1,src.length,sr);
 b.getChannelData(0).set(src);return {b,trim:0}
}
async function planBuffer13(plan,g,ac){
 if(!plan||plan.error)cannot13('请先修正标出的音节。');
 if(plan.kind==='exact')return phraseUnit13(plan.units[0],g,ac);
 const parts=await Promise.all(plan.units.map(sid=>phraseUnit13(sid,g,ac,true)));
 const p=synth13(parts,plan,g);
 const b=ac.createBuffer(1,p.sig.length,ac.sampleRate);b.getChannelData(0).set(p.sig);
 return {b,trim:0,span:p.span,corr:p.corr}
}
async function customBuffers13(spec,ac,token){
 const buf=[];
 for(let p of spec.plans){
  if(token!==undefined&&token!==player.token)return [];
  buf.push(await planBuffer13(p,spec.gender,ac))
 }
 return buf
}
