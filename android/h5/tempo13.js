/* SPDX-License-Identifier: LicenseRef-MITNC-1.0
   Offline, pitch-preserving time scale modification. Both the player and the
   MP3 writer operate on a copy of the same mono (or synchronized stereo) PCM.
   The 1x path passes decoded buffers through unchanged. */
const rates13=Object.freeze([.8,1,1.25,1.5,1.75,2]);
const validRate13=value=>rates13.includes(+value)?+value:1;
const rateLabel13=rate=>validRate13(rate)+'×';
const rateTime13=(seconds,rate)=>seconds/validRate13(rate);

// Choose a phase-compatible join on the first channel. A two-pass search
// bounds the cost even on WebViews that decode the clips to 48 kHz.
function tempoMatch13(x,y,at,position,overlap,radius,limit,stride){
 const lo=Math.max(0,position-radius),hi=Math.min(limit,position+radius);
 let best=position,score=-Infinity;
 function scan(left,right,step,sample){
  let p=1e-14;
  for(let k=0;k<overlap;k+=sample)p+=y[at+k]*y[at+k];
  if(p<1e-10)return;
  for(let i=left;i<=right;i+=step){
   let cross=0,q=1e-14;
   for(let k=0;k<overlap;k+=sample){
    const a=x[i+k];
    cross+=a*y[at+k];q+=a*a
   }
   const delta=(i-position)/radius;
   const value=cross/Math.sqrt(p*q)-.30*delta*delta;
   if(value>score){score=value;best=i}
  }
 }
 scan(lo,hi,stride,stride);
 const center=best;
 score=-Infinity;
 scan(Math.max(lo,center-stride),Math.min(hi,center+stride),1,Math.max(1,stride>>2));
 return best
}
// Keep the final waveform (silence, closure or a release) at the original
// boundary. For a sustained voiced ending, use a phase-matched join only
// when the samples it would replace are themselves strongly periodic.
function tempoTail13(x,y,at,overlap,win,sr,stride){
 const n=x.length,last=n-win,span=Math.floor(win/2);
 if(n<win*3||span<12)return last;
 let peak=0,tail=0;
 for(let i=last;i<n;i++)peak=Math.max(peak,Math.abs(x[i]));
 for(let i=n-Math.round(win/5);i<n;i++)tail+=x[i]*x[i];
 if(peak<.02||tail<peak*peak*win*.015)return last;
 const join=tempoMatch13(x,y,at,last,overlap,Math.round(win/2),last,stride);
 if(join===last)return last;
 function similarity(a,i,b,j,count,step){
  let p=1e-12,q=1e-12,cross=0;
  for(let k=0;k<count;k+=step){
   const s=a[i+k],t=b[j+k];
   p+=s*s;q+=t*t;cross+=s*t
  }
  return cross/Math.sqrt(p*q)
 }
 if(similarity(x,join,y,at,overlap,1)<.96)return last;
 const firstLag=Math.ceil(sr/(540*stride))*stride;
 for(let lag=firstLag;lag<=span;lag+=stride){
  if(similarity(x,n-span,x,n-span-lag,span,stride)>.97)return join
 }
 return last
}
function* tempoBlocks13(input,output,rate,sr){
 const n=input[0].length,m=output[0].length;
 // Use a fixed synthesis clock, anchoring both ends of each syllable.
 // Search displacement never accumulates from one window to the next.
 const win=Math.min(Math.round(sr*.024),Math.floor(Math.min(n,m)*.55));
 if(win<12){
  for(let c=0;c<input.length;c++){
   for(let j=0;j<m;j++)output[c][j]=input[c][Math.min(n-1,Math.floor(j*rate))]
  }
  return
 }
 const steps=Math.max(1,Math.ceil((m-win)/(.42*win)));
 const radius=Math.max(1,Math.round(Math.min(sr*.008,win*.42)));
 const stride=Math.max(1,Math.round(sr/6500));
 for(let c=0;c<input.length;c++)output[c].set(input[c].subarray(0,win));
 let end=win;
 for(let j=1;j<=steps;j++){
  const at=Math.round((m-win)*j/steps),overlap=end-at;
  const target=Math.round(Math.max(0,Math.min(n-win,(at+win*.5)*rate-win*.5)));
  const index=j===steps?tempoTail13(input[0],output[0],at,overlap,win,sr,stride):
   tempoMatch13(input[0],output[0],at,target,overlap,radius,n-win,stride);
  for(let c=0;c<input.length;c++){
   const x=input[c],y=output[c];
   for(let k=0;k<overlap;k++){
    const f=(k+1)/(overlap+1),blend=f*f*(3-2*f);
    y[at+k]+=blend*(x[index+k]-y[at+k])
   }
   y.set(x.subarray(index+overlap,index+win),end)
  }
  end=at+win;
  if(j%16===0)yield
 }
}
async function tempoBuffer13(ac,source,speed,valid=()=>true){
 const rate=validRate13(speed);
 if(rate===1)return source;
 const {b,trim=0}=source,sr=b.sampleRate;
 const first=Math.max(0,Math.round(trim*sr)),frames=b.length-first;
 if(frames<=0)throw Error('Empty sound');
 const out=ac.createBuffer(b.numberOfChannels,Math.max(1,Math.round(frames/rate)),sr);
 const input=[],output=[];
 for(let c=0;c<b.numberOfChannels;c++){
  input.push(b.getChannelData(c).subarray(first));
  output.push(out.getChannelData(c))
 }
 let since=performance.now();
 for(const _ of tempoBlocks13(input,output,rate,sr)){
  if(performance.now()-since>=10){
   await new Promise(ok=>setTimeout(ok,0));
   if(!valid())return null;
   since=performance.now()
  }
 }
 return {b:out,trim:0}
}
