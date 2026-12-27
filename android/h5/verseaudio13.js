/* SPDX-License-Identifier: LicenseRef-MITNC-1.0 */
// Pause in natural metrical groups while preserving the individual reconstructed tones.
function verseToSource13({title,lines,scheme,picked,verseid,filled}){
 const q=lines.join('，');
 if(!isSource13(q))return notice('请先填写诗句，保留汉字和标点。');
 stopAudio();
 return render({t:'custom',view:'source',q,name:clip(title||'',40),scheme:scheme||'m2',picked:picked||'',verseid:verseid||'',filled:filled||'',sex:String(sex13)})
}
function verseReading13({title,author,lines,scheme,picked,splitAt,filled}){
 const choices=String(picked||'').split('.'),plans=[],gaps=[],seen=new Map();
 const book=scheme||'m2',personal=String(filled||'').split('.');
 const take=ch=>{if(!seen.has(ch))seen.set(ch,formsFor13(ch,book));return seen.get(ch)};
 for(let l=0;l<lines.length;l++){
  const row=Array.from(lines[l]).filter(isHan);
  if(lines[l].trim()&&!isSource13(lines[l]))cannot13('第 '+(l+1)+' 句有不能点读的符号。请先检查文字。');
  for(let j=0;j<row.length;j++){
   const here=plans.length,c=row[j],index=Number(choices[here]||0);
   const user=/^u[0-9]*$/.test(choices[here]||'');
   const opt=user?{term:personal[here]||''}:take(c)[index>0?index-1:0];
   if(!opt)cannot13('第 '+(here+1)+' 字“'+c+'”尚无可选读音。请在逐字校音中补音。');
   const p=phones13().single(opt.term);
   if(p.error)cannot13(c+' · '+p.error);
   if(Number.isInteger(opt.sid)){
    const key=arts.u[opt.sid];
    if(!key||key.join('')!==opt.term)cannot13('请重新选择“'+c+'”的读音。');
    plans.push({...p,kind:'exact',units:[opt.sid],lengthen:false,retune:false})
   }else plans.push(p);
   const n=row.length,k=j+1;
   const caesura=n===7?(k===4?.18:k===2?.085:0):n===5?(k===2?.16:0):n===6?(k===2||k===4?.115:0):n===4&&k===2?.11:0;
   gaps.push(k===n?(l+1===splitAt?.76:l%2?.54:.34):caesura||.047)
  }
 }
 if(!plans.length)cannot13('请先写下诗句。');
 const caption=(title||'无题')+(author?' · '+author:'');
 const source=choices13().find(v=>v[0]===book)?.[1]||'所选字音';
 return {ids:plans.map((_,i)=>'c'+i),plans,gender:sex13,verse:true,gaps,label:clip(caption,70),
  note:source+' · 按句分节顺读，保留所选单字调值。',button:$('versePlay13')}
}
async function verseAudio13(piece,download=false){
 try{
  const spec=verseReading13(piece);
  if(download)return await exportMp313(spec,piece.title||piece.lines[0]||'无题');
  if(spec.button&&player.button===spec.button){stopAudio(false);return false}
  await playClips(spec);return true
 }catch(ex){notice(ex?.help13?ex.message:'诗读准备失败。请检查逐字读音。');return false}
}
