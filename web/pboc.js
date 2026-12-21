// The PBOC entry key is a character and a reading. A character-only join is not a lexical identification.
let PB,byPB,pbKeys,pbLong;
const pbHeading='文献上古音 · PBOC';
const pbVersion='26.11.21';
const pbSource='https://github.com/Qwert-ly/xtext/releases/tag/'+pbVersion;
const pbCredit='Nulll (PBOC / Philology-Based Old Chinese)';
sample.pboc=['方','亡','水','行','羊','貳','長','stujʔ','TUJ'];
sizes.pboc=20;
async function pbInit(){
 await init('oc');
 const z=await load('pboc');
 if(z.version!==pbVersion||z.credit!==pbCredit||z.rows.length!==C.pboc)throw Error('PBOC 版本与目录不一致');
 PB=z.rows;byPB=mmap(PB,r=>r[0]);
 pbKeys=PB.map(r=>[low(r[1]),low(r[2]),low(r[3]),fold(r[4]),low(r[7]),py(r[7]||''),tones(r[7]||''),fold(r[5])+'\n'+low(r[6])]);
}
function pbGloss(r){
 return r[13]?[r[13][0],...r[13][1]].filter(Boolean):[]
}
function pbRecording(r){
 const map=arts?.pboc;
 return map&&r[1]&&Object.hasOwn(map,r[1])?map[r[1]]:null
}
function pbButton(r){
 const i=pbRecording(r);
 if(i===null)return '';
 return soundButton(['b'+i],r[0]+' · PBOC *'+r[1],'SkTTS v0.7 · OC26D 整音节示意。按本条拟式匹配，不推定古代实际音值。','','recon')
}
function pbSound(r){
 if(!r[1])return tag('未列拟音','grey');
 return raw((r[3]?'*':'')+r[1])+(r[3]?'':minor('原栏存记 · 未定'))
}
function pbMatches(Q,s={}){
 const mode=s.pbf||'',q=Q.a,strict=!!s.pbexact;
 if(!q&&!mode&&!s.pbe)return list(PB.length);
 const sound=low(cleanOC(Q.q)),sigil=Q.q.startsWith('*');
 const partial=(v,k)=>!v||!k?99:strict?(v===k?0:99):score(v,k);
 if(mode==='note'&&!pbLong)pbLong=PB.map(r=>fold([r[12],...pbGloss(r),r[14]].filter(Boolean).join('\n')));
 let ids=scan(PB.length,i=>{
  const r=PB[i],k=pbKeys[i],c=r[0];
  if(s.pbe==='shi'&&!r[8]||s.pbe==='zg'&&!r[9]||s.pbe==='zhou'&&!r[11]||
     s.pbe==='comment'&&!r[14]||s.pbe==='multi'&&byPB.get(c).length<2||
     s.pbe==='open'&&r[3]||s.pbe==='heard'&&pbRecording(r)===null)return 99;
  if(!q)return 0;
  if(mode==='note')return pbLong[i].includes(q)?0:99;
  if(mode==='series')return partial(k[2],q);
  if(mode==='initial')return strict?(r[4]===Q.q?0:99):partial(k[3],q);
  if(mode==='derived')return Math.min(...k[7].split('\n').map(t=>partial(t,q)));
  if(mode==='mandarin')return Q.tone?partial(k[6],Q.tone):partial(k[5],Q.p);
  if(mode==='sound'||sigil)return strict?(r[1]===cleanOC(Q.q)||r[2]===cleanOC(Q.q)?0:99):Math.min(partial(k[0],sound),partial(k[1],sound));
  if(c===Q.q)return 0;
  if(Q.hanOnly||mode==='head')return !strict&&Q.ch.has(c)?1:99;
  if(Q.h)return 99;
  return Math.min(partial(k[0],sound),partial(k[1],sound),partial(k[2],q),Q.tone?partial(k[6],Q.tone):Q.p&&k[5]===Q.p?1:99)
 });
 if(!mode||mode==='head')orderHead(ids,Q,i=>PB[i][0]);
 return ids
}
const pbTag=r=>[r[8]?'《诗经》韵':'',r[9]?'战国韵':'',r[11]?'西周见用':''].filter(Boolean);
const pbChip=(q,label,o={})=>jump('pboc',q,e(label),'chip',o);
function pbShort(r,max=60){
 const v=pbGloss(r);
 let z=(v.find(x=>x&&!x.startsWith('同“'))||v[0]||r[14]||'').split(/[。《]/)[0];
 return e(clip(z||v[0]||r[14]||'原表无释义',max))
}
function pbInline(c){
 if(!byPB)return '';
 let ids=indices(byPB,c);if(!ids.length)return '';
 return '<div class="pbInline"><b>PBOC</b>'+ids.map(i=>btn('pbdetail',pbSound(PB[i])+' <small>'+pbShort(PB[i],14)+'</small>','chip',i)).join('')+'</div>'
}
function pbTable(ids,short=false){
 return table(short?['字头','文献上古音','义项提示']:['字头','PBOC 拟音','声首 · 谐声域','义项与文献'],ids.map(i=>{
  const r=PB[i],tags=pbTag(r);
  const h=btn('pbdetail',e(r[0]),'char han',i,'释义与考释 · '+r[0])+(short?'':minor('#'+(i+1)));
  let reader=pbSound(r)+pbButton(r)+(short||!r[2]?'':minor('转写 '+e(r[2])));
  let more=btn('pbdetail',pbShort(r,short?28:56),'plain pbRead',i)+(r[14]?' '+tag('有注'):'');
  if(short)return [h,reader,more];
  const series=(r[4]?pbChip(r[4],r[4],{pbf:'initial',pbexact:1}):'')+(r[3]?pbChip(r[3],r[3],{pbf:'series',pbexact:1}):'');
  return [h,reader,'<div class="pbInline">'+(series||none)+'</div>',more+(tags.length?minor(tags.join(' · ')):'')]
 }),'stacky pbList')
}
function pbAbout(){
 return para(e(pbCredit)+' · '+url(pbSource,pbVersion+' 发布页')+' · '+by4)+
 para('作者以白一平、沙加尔 2014 年体系为基础，结合押韵、假借、谐声等材料改拟。两者有继承关系。'+url('https://xtext.kkn.moe/onboarding','作者方法说明')+'　'+url('https://qwert-ly.github.io/xtext/','原站'))+
 para('本版收 11,353 条记录，含 10,045 个不同字形。11,339 条有完整音系字段，另有两条存记和十二条未列音。10,821 条有释义，4,451 条有注释。序号按本版 JSON 从 1 起算。')+
 para('原表中的“拼音”指方案转写。“推导普通话”和“推导中古音”由该方案推算。拟音前的 * 是本应用加的标志，导出保留原写。段落数及韵文标记按字统计，不能用来计算某一读音的频率。')+
 para('仅整理作者的 15 个字段，未收外部维基词典栏。拆分检索项，加入繁简匹配、原表顺序编号和本库对照。101 种简单拟式配有 OC26D 整音节示意，按原式对应 376 条、374 个字形。无对应音频时不显示按钮。')
}
function pbView(Q){
 const ids=pbMatches(Q,state),p=page(ids);
 const fieldChoice=sel('pbf','查找范围',[['','字头、音、谐声域或拼音'],['head','字头 / 逐字'],['sound','拟音或方案转写'],['series','谐声域'],['initial','声首'],['note','释义、注释和出处'],['derived','推导中古音与地位'],['mandarin','推导普通话']],state.pbf);
 const evid=sel('pbe','文献与记录',[['','全部'],['shi','见《诗经》韵'],['zg','见战国韵'],['zhou','见西周'],['comment','有注释'],['multi','一字多条'],['open','未定音'],['heard','有点读 · 376 条']],state.pbe);
 fileOut('PBOC-'+pbVersion,['版本行号','字','音','方案转写','谐声域','声首','推导音韵地位','推导中古音','推导普通话','见诗经韵','见战国韵','出现段落数','见西周','少见词出处','释义（JSON）','注释','来源与许可'],()=>mapped(ids,i=>[i+1,...PB[i].slice(0,13),PB[i][13]?JSON.stringify(PB[i][13]):'',PB[i][14],pbCredit+' · '+pbVersion+' · CC BY 4.0 · '+pbSource]));
 return pane(title(pbHeading,N(p.n)+' 条 · '+pbVersion,sectionActions(p.n),1)+
 hint('点字头看释义和考释。筛选“有点读”可听 376 条拟音示意，如“方” *paŋ。')+
 panescope(fieldChoice+evid+(state.pbf==='note'?'':check('pbexact','精确匹配',state.pbexact)))+
 (p.n?pbTable(p.ids)+p.ctrl:empty(Q))+
 foot('材料中的韵文标记和篇段统计按字归集。出现一次，未必属于当前读法。　'+e(pbCredit)+' · '+url(pbSource,pbVersion)+' · '+by4))
}
function pbLinks(c){
 if(!byPB)return '';
 const ids=indices(byPB,c);
 if(!ids.length)return '';
 return group(pbHeading+' · '+ids.length+' 条',pbTable(ids,true)+minor('按字形对照。各家分读顺序、词义范围各异。'))
}
async function pbDetail(i){
 await init('pboc');
 const r=PB[+i],c=r[0],other=indices(byPB,c).filter(k=>k!==+i);
 const oi=byO.get(c),z=O.a[oi],gloss=pbGloss(r),mark=pbTag(r);
 const relatives=r[3]?pbChip(r[3],r[3],{pbf:'series',pbexact:1}):'';
 const comparison=!z?hint('本库其他上古音表未收同形字。') :
   (PUBLIC?[3,7]:[4,1,2,3]).filter(j=>z[j].length).map(j=>kv(e(oldnames[j]),rcell(z,j))).join('')+
   btn('ocdetail','查看各家原表与分读','plain',oi);
 return [c+' · PBOC　#'+(+i+1),
 '<div class="pbPron">'+pbSound(r)+pbButton(r)+(r[1]?copyBtn(r[1]):'')+(r[2]?tag('转写 '+r[2]):'')+'</div>'+
 (other.length?'<div class="pbSiblings">同字另读　'+other.map(k=>btn('pbdetail',pbSound(PB[k])+' '+pbShort(PB[k],16),'chip',k)).join('')+'</div>':'')+
 kv('声首 / 谐声域',(r[4]?pbChip(r[4],r[4],{pbf:'initial',pbexact:1}):'')+' '+relatives)+
 (gloss.length?group('释义与书证','<ol class="pbText">'+gloss.map(v=>'<li>'+e(v)+'</li>').join('')+'</ol>'):'')+
 (r[14]?group('原表注释','<div class="pbText">'+e(r[14])+'</div>'):'')+
 group('文献与推导',kv('韵文与时代',e(mark.join(' · ')))+kv('少见词出处',e(r[12]))+
  kv('段落统计',[r[10]!=null?'合计 '+N(r[10]):'',r[11]!=null?'西周 '+N(r[11]):''].filter(Boolean).join('　'))+
  hint('韵文与统计按字归集，不区分同字的不同读法。')+
  kv('推导中古音',r[6]?e(r[5])+' '+raw(r[6]):'')+kv('推导普通话',r[7]?e(r[7].normalize('NFC')):'')+
  hint('两项推导只反映 PBOC 的分析。'+jump('mc',c,'核对韵书','plain')+jump('hz',c,'查今读','plain'))) +
 group('同形字对照',hint('同字可能有多个词义。请按书证比较，PBOC 与白沙 2014 有继承关系。')+comparison)+
 foot(e(pbCredit)+' · '+url(pbSource,pbVersion)+' · '+by4+' '+infoBtn('pboc'))]
}
