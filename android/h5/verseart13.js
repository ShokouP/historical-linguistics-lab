/* SPDX-License-Identifier: LicenseRef-MITNC-1.0 */
/* All artwork is drawn locally. Only the finished, opaque canvas leaves this function. */
async function renderVerseImage13({title='',author='',lines=[],form='',theme='paper',splitAt=0}={}){
 const segmenter=typeof Intl!=='undefined'&&Intl.Segmenter?new Intl.Segmenter('zh',{granularity:'grapheme'}):null;
 function letters(raw,max,label){
  const s=String(raw==null?'':raw).trim().replace(/[\r\n\t]+/g,'　');
  const out=[];
  function add(g){
   if(out.length>=max)throw new RangeError(label+'最多可排 '+max+' 字，请缩短后再导出。');
   out.push(g)
  }
  if(segmenter){for(const part of segmenter.segment(s))add(part.segment)}
  else for(const g of s){
   const k=g.codePointAt(0);
   if(out.length&&(/[\u0300-\u036f\u200d\ufe00-\ufe0f]/.test(g)||(k>=0xe0100&&k<=0xe01ef)||
     (k>=0x1f3fb&&k<=0x1f3ff)||out[out.length-1].endsWith('\u200d')))out[out.length-1]+=g;
   else add(g)
  }
  return out
 }
 if(!Array.isArray(lines))throw new TypeError('请按句提供诗词正文。');
 if(lines.length>64)throw new RangeError('单张诗笺最多可排 64 句，请分篇导出。');
 const heading=letters(title,48,'标题'),by=letters(author,48,'署名'),genre=letters(form,24,'诗体或词牌名');
 const verses=lines.map((l,i)=>letters(l,32,'第 '+(i+1)+' 句'));
 let split=Number.isInteger(splitAt)?verses.slice(0,Math.max(0,splitAt)).filter(v=>v.length).length:0;
 const text=verses.filter(v=>v.length);
 if(!text.length)throw new RangeError('请先写下诗句，再导出诗笺。');
 if(split>=text.length)split=0;

 // Work in body ems. A wrapped sentence always stays on the same tier.
 const limit=text.length<=2?12:16;
 const groups=text.map(gs=>{
  const parts=Math.ceil(gs.length/limit),cols=[];
  let pos=0;
  for(let j=0;j<parts;j++){
   const end=pos+Math.ceil((gs.length-pos)/(parts-j));
   cols.push({gs:gs.slice(pos,end),indent:j ? .68 : 0});pos=end
  }
  return cols
 });
 const totalCols=groups.reduce((s,g)=>s+g.length,0);
 function makeRow(first,end){
  const cols=[];
  let x=0,divider=0;
  for(let i=first;i<end;i++)for(const v of groups[i]){
   if(cols.length)x+=v.indent?1.26:1.64;
   if(i===split&&i>first&&!v.indent){x+=.56;divider=x-1.10}
   cols.push({...v,x})
  }
  const pitch=totalCols<=6?1.40:1.30;
  const height=Math.max(...cols.map(v=>1+(v.gs.length-1)*pitch+v.indent));
  return {first,cols,width:1+x,height,pitch,divider}
 }
 function rowsFor(start,end,count){
  const rows=[];
  while(count>0){
   const ideal=groups.slice(start,end).reduce((s,g)=>s+g.length,0)/count;
   let stop=start+1,n=groups[start].length;
   while(stop<=end-count&&n+groups[stop].length/2<=ideal)n+=groups[stop++].length;
   rows.push(makeRow(start,stop));start=stop;count--
  }
  return rows
 }
 function rail(gs,h,high,low,pitch=1.21){
  if(!gs.length)return null;
  const count=Math.ceil(gs.length/Math.max(1,Math.floor(h/(low*pitch))));
  const n=Math.ceil(gs.length/count),size=Math.min(high,h/(n*pitch));
  const cols=[];
  for(let i=0,j=0;i<count;i++){
   const k=j+Math.ceil((gs.length-j)/(count-i));
   cols.push(gs.slice(j,k));j=k
  }
  return {cols,size,pitch,width:size*(1+(count-1)*1.23),height:size*(1+(n-1)*pitch)}
 }
 function layout(rows){
  const gap=1.45,bodyH=rows.reduce((n,row)=>n+row.height,0)+(rows.length-1)*gap;
  const blockH=Math.max(bodyH,5.8),bodyW=Math.max(5.8,...rows.map(row=>row.width));
  const big=Math.min(1.42,1+Math.max(0,bodyW-8)/40);
  const head=rail(heading,Math.min(blockH+.85,20),1.29*big,.62);
  const tag=rail(genre,Math.min(blockH+.35,14),.465*big,.35,1.25);
  const sig=rail(by,Math.min(blockH-.36,16),.65*big,.43);
  const seal=sig?sig.size*1.1:0;
  const left=sig?Math.max(sig.width,seal)+.96:0;
  const right=(head?head.width:0)+(head&&tag ? .34 : 0)+(tag?tag.width+.36:0)+(head||tag?1.04:0);
  const natural=Math.max((left+bodyW+right)/.808,10.5),width=Math.max(natural,blockH/1.68);
  const height=Math.max(blockH+.60*width,width*(totalCols<=6?1.31:1.035));
  const pad=(width-left-bodyW-right)/2,top=.17*width+(height-blockH-.60*width)*.46;
  // Score before applying minimum margins, so a dense text uses the whole sheet.
  const score=Math.abs(Math.log((.60+blockH/natural)/1.33))+.033*(rows.length-1);
  return {rows,gap,bodyH,blockH,bodyW,head,tag,sig,seal,width,height,pad,top,x:pad+left,score}
 }
 let plan;
 for(let n=1;n<=(totalCols<=8?1:Math.min(8,groups.length));n++){
  const rows=rowsFor(0,groups.length,n);
  const options=[layout(rows)];
  if(n>1&&split){
   const k=Math.max(1,n-(groups.length-split),Math.min(n-1,split,Math.round(n*split/groups.length)));
   const paired=layout([...rowsFor(0,split,k),...rowsFor(split,groups.length,n-k)]);
   paired.score+=.35*(paired.bodyW/options[0].bodyW-1)-.15;
   options.push(paired)
  }
  for(const item of options)if(!plan||item.score<plan.score)plan=item
 }
 const {width:W,height:H}=plan,ratio=H/W;
 const canvas=document.createElement('canvas');
 // Cap the backing store for mobile WebViews, including very long poems.
 canvas.width=4*Math.floor(Math.min(Math.max(1600,W*98),2880,3584/ratio,Math.sqrt(7800000/ratio))/4);
 canvas.height=Math.round(canvas.width*ratio);
 canvas.lang='zh-Hans';
 const c=canvas.getContext('2d',{alpha:false});
 if(!c)throw new Error('没有足够的内存绘制诗笺，请关闭其他页面后重试。');
 const ink=theme==='ink',red=theme==='red';
 const pal=ink?{
  paper:['#0e2029','#193740','#102830'],light:'#31525b',dark:'#041a23',
  word:'#f7eed9',title:'#ecd297',sig:'#ddd6bf',tag:'#e2c285',tagInk:'#1d3335',seal:'#e27855',frame:'#ccb687',
  orb:['#fff9d8','#e8d7ad'],mist:'#66888a',hills:['#42616a','#324d59','#203d48','#122e37','#09202b'],
  shore:'#081b23',water:'#294956',shine:'#d9ba7b',birds:'#e6d4af'
 }:red?{
  paper:['#832820','#ae392b','#86241f'],light:'#c65a39',dark:'#681f1b',
  word:'#fff1d2',title:'#ffe2a1',sig:'#f6d7a6',tag:'#f9d997',tagInk:'#82291e',seal:'#f2c476',frame:'#efbd6d',
  orb:['#ffe3a2','#edaf5c'],mist:'#c87a47',hills:['#be6440','#aa4430','#933629','#7d2922','#6f201c'],
  shore:'#f8d98f',water:'#a43a29',shine:'#ffd787',birds:'#ffdf9f'
 }:{
  paper:['#f4eddd','#faf6e9','#ede2cb'],light:'#fffdf2',dark:'#85683d',
  word:'#192e2b',title:'#112925',sig:'#415c54',tag:'#a03928',tagInk:'#fff5d9',seal:'#b1422d',frame:'#948059',
  orb:['#d46343','#bc4329'],mist:'#e4e3d2',hills:['#cbd8cc','#a6bbb2','#729893','#416e6a','#234e4a'],
  shore:'#193d3c',water:'#ece8d5',shine:'#b39256',birds:'#354d47'
 };
 let seed=120431;
 const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 function fillPath(d,color,a=1){
  c.fillStyle=color;c.globalAlpha=a;c.fill(new Path2D(d));c.globalAlpha=1
 }
 function strokePath(d,color,w=1,a=1){
  c.strokeStyle=color;c.lineWidth=w;c.globalAlpha=a;c.stroke(new Path2D(d));c.globalAlpha=1
 }
 function disc(x,y,r,color,a=1){
  c.fillStyle=color;c.globalAlpha=a;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();c.globalAlpha=1
 }
 function wash(x1,y1,x2,y2,colors){
  const grad=c.createLinearGradient(x1,y1,x2,y2);
  colors.forEach((col,i)=>grad.addColorStop(i/(colors.length-1),col));
  return grad
 }
 function haze(x,y,r,color,a){
  const grad=c.createRadialGradient(x,y,0,x,y,r);
  grad.addColorStop(0,color);grad.addColorStop(1,color+'00');disc(x,y,r,grad,a)
 }
 function flecks(n,y1,h,color,a,len){
  c.beginPath();
  for(let i=0;i<n;i++){
   const x=rand()*1000,y=y1+rand()*h;
   c.moveTo(x,y);c.lineTo(x+len*rand(),y+len*(rand()-.5))
  }
  c.strokeStyle=color;c.globalAlpha=a;c.lineWidth=.6;c.stroke();c.globalAlpha=1
 }
 // Mountain and river vignette in a fixed 1000-unit field below the inscription.
 function pine(x,y,h){
  c.save();c.translate(x,y);c.scale(h/48,h/48);
  const b=pal.hills[4],sign=rand()<.5?-1:1;
  c.scale(sign,1);
  fillPath('M-1.7 2Q2 -12 -2 -21Q-5 -28 -2 -36L0 -46L-.8 -35Q-3 -27 .4 -20Q4 -9 1.6 2Z',b);
  for(let i=0;i<6;i++){
   const t=-43+i*5+rand()*2,side=i%2?1:-1;
   const tip=side*((i?6:1)+i+rand()*6);
   strokePath('M-1 '+(t+5)+' Q'+tip*.5+' '+(t+4)+' '+tip+' '+(t-1),b,.94);
   for(let j=0;j<12;j++){
    const a=rand()*2-1,dx=a*(4+rand()*4),dy=Math.abs(a)*2+rand()*2;
    c.beginPath();c.ellipse(tip+dx,t+dy,1+rand()*3.3,.5+rand()*1.6,rand()*.5-.25,0,Math.PI*2);
    c.fillStyle=b;c.fill()
   }
  }
  c.restore()
 }
 function ridge(keys,base,index,rough,trees=[]){
  const pts=[keys[0]],color=pal.hills[index];
  function edge(x,y,a,b){
   if(a-x<2.2){pts.push([a,b]);return}
   const t=.4+rand()*.2,m=x+t*(a-x),n=y+t*(b-y)+(rand()-.5)*Math.pow(a-x,.69)*rough;
   edge(x,y,m,n);edge(m,n,a,b)
  }
  for(let i=1;i<keys.length;i++)edge(...keys[i-1],...keys[i]);
  const x0=pts[0][0],x1=pts[pts.length-1][0],top=Math.min(...keys.map(p=>p[1]));
  const cut=new Path2D();cut.moveTo(...pts[0]);for(const p of pts)cut.lineTo(...p);
  const block=new Path2D(cut);block.lineTo(x1,base);block.lineTo(x0,base);block.closePath();
  c.save();c.clip(block);
  const fade=index<3?pal.mist:pal.hills[index-1];
  c.fillStyle=wash(0,top,0,base,[color,color,fade]);c.fillRect(x0,top-25,x1-x0,base-top+30);
  // Broken wash strokes follow the local slope of the ridge.
  c.strokeStyle=index===4?pal.dark:pal.hills[index+1];
  for(let i=0;i<pts.length-1;i+=3){
   const [x,y]=pts[i],dy=pts[Math.min(i+9,pts.length-1)][1]-y;
   const dx=Math.sign(dy||1)*(4+rand()*25);
   for(let j=0;j<4;j++){
    const f=(base-y)*(.14+.7*rand()),s=x+rand()*7;
    c.beginPath();c.moveTo(s,y);
    c.bezierCurveTo(s+dx*.35,y+f*.19,s+dx*.14,y+f*.47,s+dx,y+f);
    c.lineWidth=j?rand()*1.6+.32:6+rand()*9;
    c.globalAlpha=j ? .035+rand()*.09 : .033;c.stroke()
   }
  }
  c.restore();
  c.strokeStyle=red||ink?pal.shine:color;c.lineWidth=red ? .92 : .65;
  c.globalAlpha=red ? .65 : ink ? .34 : .8;c.stroke(cut);c.globalAlpha=1;
  if(index>=2){
   for(const [x,y] of pts)if(rand()<.26)disc(x,y-.8,rand()*1.7+.33,color,.78)
  }
  for(const [x,h] of trees){
   const p=pts.find(q=>q[0]>=x);
   if(p)pine(p[0],p[1]+2,h)
  }
 }
 function boat(){
  const dark=red?'#5b1b19':pal.shore;
  c.save();c.translate(519,339);
  // A low covered boat, a bamboo pole and one figure at the bow.
  strokePath('M-7 -20L-65 14',dark,1.08);
  fillPath('M-32 -5L-29 -14L-27 -24L-21 -24L-18 -15L-13 -6L-17 -6L-24 -16L-26 -6Z',dark);
  disc(-24,-27,3,dark);
  fillPath('M-33 -27L-24 -32L-16 -27Q-26 -26 -33 -27Z',dark);
  strokePath('M-24 -20L-16 -16L-10 -19M-26 -22L-30 -15L-25 -11',dark,2.35);
  fillPath('M-59 -10Q-10 -4 56 -11L48 -3Q13 2 -44 -2Z',dark);
  fillPath('M-3 -8Q-2 -22 7 -23L29 -24Q41 -23 43 -9Z',dark);
  fillPath('M9 -22L29 -23Q37 -21 39 -10L17 -9Q16 -19 9 -22Z',pal.shine,.9);
  strokePath('M15 -23Q22 -18 22 -8M26 -23Q33 -18 33 -9',dark,.83);
  strokePath('M-52 -8Q1 -4 54 -10',pal.shine,.95);
  strokePath('M-58 2L-4 2M-28 5L40 5M29 1L73 1M-8 9L17 9M42 3L84 3',dark,.9,.62);
  c.restore()
 }
 function river(){
  haze(711,143,175,pal.orb[0],ink ? .27 : .13);
  disc(711,143,55,wash(0,88,0,198,pal.orb));
  c.save();c.clip();flecks(800,88,110,pal.paper[0],.16,4.5);c.restore();
  c.fillStyle=wash(0,200,0,429,[pal.mist+'00',pal.mist,pal.water,pal.water]);c.fillRect(0,200,1000,230);
  ridge([[0,150],[90,166],[150,144],[181,151],[245,95],[287,132],[315,127],[381,170],[421,163],[511,216],[548,195],[617,212],[641,188],[699,177],[751,183],[842,124],[875,139],[928,101],[1000,159]],264,0,.9);
  ridge([[0,185],[76,167],[149,190],[195,151],[270,204],[323,178],[404,217],[468,225],[551,259],[606,231],[684,213],[722,221],[784,177],[844,196],[940,140],[1000,159]],278,1,.94);
  ridge([[0,179],[62,200],[120,217],[182,196],[208,204],[276,257],[355,236],[416,268],[524,290]],290,2,.84);
  ridge([[567,290],[657,263],[749,270],[830,223],[878,227],[928,194],[1000,181]],290,2,1.1);
  for(let i=0;i<260;i++){
   const x=rand()*1000,y=285+rand()*124;
   c.fillStyle=i%4?pal.hills[2]:pal.shine;c.globalAlpha=rand()*.30+.04;
   c.fillRect(x,y,rand()**3*77+4,rand()*.92+.27)
  }
  for(let i=0;i<96;i++){
   const y=288+rand()**1.75*94,w=4+rand()**2*35;
   c.fillStyle=pal.shine;c.globalAlpha=rand()*(ink||red ? .68 : .45);
   c.fillRect(711+(rand()-.5)*(y-238)*.88-w/2,y,w,rand()*1.27+.34)
  }
  c.globalAlpha=1;
  ridge([[0,208],[95,253],[163,239],[225,278],[252,270],[320,303],[385,309]],309,3,.74,[[205,17],[212,11],[244,21],[251,13],[257,24],[264,17],[273,13]]);
  ridge([[723,314],[797,304],[836,283],[874,291],[948,254],[1000,260]],314,3,.74,[[815,16],[839,21],[851,11],[930,15],[937,22]]);
  ridge([[0,293],[93,311],[120,301],[160,321],[191,326],[238,344],[299,349]],349,4,.72,[[65,42],[81,29],[109,40],[118,63],[129,45],[142,32],[196,24],[207,18]]);
  strokePath('M0 350L281 350L319 349M72 354L238 354M129 357L183 357M791 317L956 317M728 314L991 314',pal.hills[4],1.25,.74);
  boat();
  for(const [x,y,k,a] of [[410,126,.73,-.1],[442,110,1,.14],[466,130,.65,-.14],[482,105,.56,-.18]]){
   c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);
   fillPath('M-15 -6Q-5 -6 0 0Q6 -7 16 -5Q5 -3 1 3L-1 3Q-4 -3 -15 -6Z',pal.birds);c.restore()
  }
 }
 c.save();
 const scale=canvas.width/1000,hh=canvas.height/scale;
 c.scale(scale,scale);c.lineCap='round';c.lineJoin='round';
 // A vertical wash compresses efficiently when the canvas is saved as PNG.
 c.fillStyle=wash(0,0,0,hh,pal.paper);c.fillRect(0,0,1000,hh+1);
 c.save();c.beginPath();c.rect(34,34,932,hh-68);c.clip();c.translate(0,hh-450);river();c.restore();
 flecks(2.3*hh,0,hh,pal.dark,.105,2.7);flecks(1.1*hh,0,hh,pal.light,.18,5.8);
 c.strokeStyle=pal.frame;c.lineWidth=1.2;c.globalAlpha=.83;c.strokeRect(34,34,932,hh-68);
 c.lineWidth=.58;c.globalAlpha=.66;c.strokeRect(29,29,942,hh-58);
 c.restore();
 // Measure the selected system font in actual pixels. Fallback glyphs may have
 // different baselines or include a supplementary ideograph and a selector.
 const unit=canvas.width/W;
 const face='"Kaiti SC","KaiTi","楷体","STKaiti","BiauKai","Songti SC","Noto Serif CJK SC","Noto Serif SC","Source Han Serif SC","SimSun","PingFang SC",serif';
 const headline='"STXingkai","华文行楷",'+face;
 c.textAlign='center';c.textBaseline='alphabetic';c.direction='ltr';
 function vertical(gs,x,y,size,pitch,color,isTitle=false){
  const font=unit*size;
  c.font='400 '+font.toFixed(2)+'px '+(isTitle?headline:face);
  const ref=c.measureText('國');
  const rise=(ref.actualBoundingBoxAscent-ref.actualBoundingBoxDescent)/2||.36*font;
  c.fillStyle=color;
  gs.forEach((g,i)=>{
   const m=c.measureText(g),l=m.actualBoundingBoxLeft??m.width/2,r=m.actualBoundingBoxRight??m.width/2;
   const a=m.actualBoundingBoxAscent ?? .86*font,d=m.actualBoundingBoxDescent ?? .14*font;
   const fit=Math.min(1,font/Math.max(font,l+r,a+d)),half=.5*font/fit;
   const turn=/^[《》〈〉「」『』（）【】〔〕()…—–]$/.test(g);
   const center=turn||/^[·•・]$/.test(g);
   const ox=center?(l-r)/2:Math.max(l-half,Math.min(0,half-r));
   const oy=center?(a-d)/2:Math.max(a-half,Math.min(rise,half-d));
   c.save();c.translate(x*unit,y*unit+font*(.5+i*pitch));if(turn)c.rotate(Math.PI/2);
   c.scale(fit,fit);c.fillText(g,ox,oy);c.restore()
  })
 }
 function drawRail(block,x,y,color,isTitle=false){
  block.cols.forEach((col,i)=>vertical(col,x+block.width-block.size*(.5+1.23*i),y,block.size,block.pitch,color,isTitle))
 }
 function stamp(x,y,s){
  c.save();c.translate(x*unit,y*unit);c.scale(s*unit/60,s*unit/60);
  c.lineJoin='round';c.lineCap='round';
  fillPath('M3 1L56 0L60 4L59 57L55 60L4 59L0 56L1 4Z',pal.seal);
  const cut=red?pal.dark:pal.paper[1];
  strokePath('M6 6L54 5V53L6 54Z',cut,2.05);
  strokePath('M13 14V21Q13 25 17 25H42Q47 25 47 20V13M30 11V25M31 31V45Q31 49 27 49H24M12 33H22Q21 43 12 47M46 31L36 38Q40 45 47 47',cut,3.8);
  c.restore()
 }
 function label(block,x,y){
  const w=(block.width+.36)*unit,h=(block.height+.52)*unit;
  c.save();c.translate(x*unit,y*unit);
  const t=Math.min(unit*.08,w/6);
  c.fillStyle=pal.tag;c.beginPath();c.moveTo(t,0);c.lineTo(w-t,0);c.lineTo(w,t);c.lineTo(w,h-t);
  c.lineTo(w-t,h);c.lineTo(t,h);c.lineTo(0,h-t);c.lineTo(0,t);c.closePath();c.fill();
  c.strokeStyle=pal.tagInk;c.globalAlpha=.75;c.lineWidth=.014*unit;
  c.strokeRect(t*.72,t*.72,w-t*1.44,h-t*1.44);c.restore();
  drawRail(block,x+.18,y+.26,pal.tagInk)
 }
 const {top,blockH,bodyW,bodyH,pad,x,tag,head,sig,seal}=plan;
 let edge=W-pad;
 if(tag){edge-=tag.width+.36;label(tag,edge,top-.064*W);edge-=.34}
 if(head)drawRail(head,edge-head.width,top-.05*W,pal.title,true);
 if(head||tag){
  const x0=(x+bodyW+.51)*unit,y0=(top-.02*W)*unit,y1=(top+blockH)*unit;
  c.strokeStyle=wash(x0,y0,x0,y1,[pal.frame+'00',pal.frame,pal.frame,pal.frame+'00']);
  c.globalAlpha=.62;c.lineWidth=canvas.width*.00077;c.beginPath();c.moveTo(x0,y0);c.lineTo(x0,y1);c.stroke();c.globalAlpha=1
 }
 if(sig){
  const bottom=top+blockH+.012*W;
  drawRail(sig,pad+Math.max(0,(seal-sig.width)/2),bottom-seal-.24-sig.height,pal.sig);
  stamp(pad,bottom-seal,seal)
 }
 const zoom=plan.rows.length===1?Math.min(1.85,bodyW/plan.rows[0].width,blockH/bodyH):1;
 let y=top+(blockH-bodyH*zoom)/2;
 function divider(x0,y0,x1,y1,stanza){
  c.save();c.scale(unit,unit);
  c.strokeStyle=wash(x0,y0,x1,y1,[pal.frame+'00',pal.frame,pal.frame+'00']);
  c.globalAlpha=stanza ? .78 : .42;c.lineWidth=W*.00076;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();
  if(stanza){
   c.translate((x0+x1)/2,(y0+y1)/2);c.rotate(Math.PI/4);c.fillStyle=pal.seal;c.fillRect(-.091,-.091,.182,.182)
  }
  c.restore()
 }
 for(const row of plan.rows){
  if(row.first)divider(x,y-plan.gap/2,x+bodyW,y-plan.gap/2,row.first===split);
  const first=x+(bodyW+(row.width-1)*zoom)/2;
  if(row.divider){
   const mark=first-row.divider*zoom;
   divider(mark,y,mark,y+row.height*zoom,true)
  }
  for(const col of row.cols)vertical(col.gs,first-col.x*zoom,y+col.indent*zoom,zoom,row.pitch,pal.word);
  y+=row.height+plan.gap
 }
 return canvas
}
