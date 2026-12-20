let tests,transcript,hanPairs,withGY;
async function evidenceInit(){
 await Promise.all([init('time'),init('bud')]);
 [tests,transcript,hanPairs]=await Promise.all(['research','trans','gloss'].map(load));
 withGY=new Map(tests.glosses.rows.map(([i,g,h])=>[i,[g,h]]));
}
const sourceLab='https://github.com/ShokouP/historical-linguistics-lab/blob/main/';
function dataRef(d){
 return details('原始资料与筛选范围',para(url(d.url,d.title)+'　'+e(d.author)+' · '+e(d.license))+para(e(d.note)))
}
function gyBtn(i){
 const r=M.g[i];return btn('mcdetail',e(r[4]),'plain',i,'查《广韵》地位和释文 · '+r[7])+minor(e('韵目 '+r[3]+' · '+(fqText(r)||r[6]||'无反切')))
}
function statBar(n,total,color=''){
 const p=(n*100/Math.max(1,total)).toFixed(1);
 return '<div class="cmpStat"><span><i style="width:'+p+'%" class="'+color+'"></i></span><b>'+p+'%</b></div>'
}
function paperMatch(Q,values){
 return !Q.q||values.some(v=>fold(v).includes(Q.a))||Q.hanOnly&&Q.chars.length===1&&values.some(v=>[...String(v)].some(c=>Q.ch.has(c)))
}
function markerStudy(Q){
 const rows=tests.markers,choice=rows.find(a=>a.j+a.end===state.pick)||rows.find(a=>a.j===3&&a.end==='ʔ')||rows[0];
 let j=choice.j,c=choice.cuts;
 let summary=table(['上古表','字尾与预期调类','符合 / 单一调类','观测比例'],rows.map(v=>{
  let m=v.cuts,active=choice===v;
  return [e(selected[v.j-1]),toggle('pick',''+v.j+v.end,'*-'+v.end+' → '+v.aim,active),N(m.agree)+' / '+N(m.single),statBar(m.agree,m.single)]
 }),'eStats stacky');
 const status=['all','bad','agree','ambig'].includes(state.status)?state.status:Q.q?'all':'bad';
 const label=t=>t.length>1?'多调':t===choice.aim?'符合':'未对齐';
 const ids=choice.rows.filter(([i,t,gs])=>{
  const r=O.a[i];
  if((status==='bad'&&(t.length>1||t===choice.aim))||(status==='agree'&&t!==choice.aim)||(status==='ambig'&&t.length<2))return false;
  return paperMatch(Q,[r[0],r[j][0],...gs.map(g=>M.g[g][4])])
 });
 fileOut('韵尾与调类',['字头','来源','原式','预期','所见调类','音韵地位','核对'],()=>mapped(ids,([i,t,gs])=>[O.a[i][0],oldnames[j],O.a[i][j][0],choice.aim,t,gs.map(g=>M.g[g][4]).join(' / '),label(t)]));
 const p=page(ids);
 return '<div class="evIntro"><h2>韵尾与《广韵》调类</h2>'+para('如果上古表里字面以 *-ʔ 结尾的字，到中古常列为上声，那么按同一字头核对，哪些对得上，哪些需要回到释义？各家的拟式已参考中古材料，比例只能检验表内对应，不宜给构拟方案排高下。')+
 details('核对规则与排除项',para('每栏分别取恰有一个拟式、明确以所选符号结尾且无该栏校注的单字。严格匹配《广韵》的字头，不用异体或简繁替换。主表要求所有匹配条目同一调类。只在释文出现的又音没有参与计数。王力系简表未依此方式标末尾，故不参加。')+
 para('当前栏从 '+N(c.start)+' 个字头起算。组合字头排除 '+N(c.compound||0)+' 项，多拟式 '+N(c.many||0)+' 项，带注 '+N(c.note||0)+' 项，未直接匹配 '+N(c.missing||0)+' 项。另有 '+N(c.ambig)+' 个多调字，其中 '+N(c.included)+' 个含预期调类。只限《广韵》单条时，符合 '+N(c.soleok)+' / '+N(c.sole)+'。')+url(sourceLab+'research/protocol.md','方法与复算'))+'</div>'+summary+
 '<div class="evTools">'+sel('status','查字范围',[['all','全部匹配'],['bad','仅未对齐'],['agree','仅符合'],['ambig','多调字']],status)+
 studyGo('endings','','清空查字','plain',{pick:choice.j+choice.end,status})+hint(e(selected[j-1]+' · *-'+choice.end+' · '+ids.length+' 项'))+exBtn()+'</div>'+
 (p.n?table(['字头','上古拟式','《广韵》地位','核对结果'],p.ids.map(([i,t,gs])=>[btn('ocdetail',e(O.a[i][0]),'char han',i),rcell(O.a[i],j),gs.map(gyBtn).join(''),tag(label(t),t===choice.aim?'':'grey')+minor(e('所见 '+t+' · 预期 '+choice.aim))]))+p.ctrl:hint('在所选字尾和筛选条件下没有命中。可切换上表的字尾，或浏览当前字尾的所有例子。')+studyGo('endings','','全部例字','btn',{pick:choice.j+choice.end,status:'all'}))
}
const glossNotes={
 9:'《掌舍》故书借写“柜”，这里讲王出行的防卫设施。《广韵》同形的植物义要分开。',
 80:'《考工记》的“廬讀為纑”涉及兵器柄及工种，需核借字和专义。',
 107:'另读可见释文。“瓬”条末有“又音甫”，独立字头计数未含释文又音。',
 121:'祭祀语境的字应核“祼”。以“裸”查《广韵》，命中的是赤体义。',
 124:'《大宰》讲六官协助，异文作聮、聨。改查聮，与連同为來開三仙平。',
 155:'《周礼·小祝》记丧礼铭旌，注中有今书异文，并说明把死者的名字写在旌上。不能据此断定两个字同音。',
 160:'原表仅给数字定位，篇句待核。',161:'原表仅给数字定位，篇句待核。',
 179:'《白虎通·乡射》借麋、迷的声音解释射麋的象征意义。',
 188:'《白虎通·情性》用履道解释礼。韵目为薺和旨，归并调类后按齊和脂比较。',
 193:'《白虎通·五行》有“冬之為言終也”，借终结解释季名，两字在《广韵》中声母和韵类都不同。',
 212:'《白虎通·八风》解释风名，用“清明者，青芒也”。两字来自两个词的开头。',
 278:'另见读若撟、鐈。原表所据“鎬”的版本待查。',
 360:'《说文》分列乀和乁。读若移的是乁，本表乀命中的释文指向弗。',
 377:'《说文》读若傒的是匸，匚另有盛物之器义。查匸可见同属齊韵，调类不同。',
 433:'今本《说文》宋下注读若送。陆志韦提出后加的可能，要连版本一起看。',
 500:'《说文》读若含的是𢎘，指花未开。查𢎘有平、上两条。',
 512:'《说文》里“衒”义且读若育的字，另见𧶠、𧸇。本次匹配的賣条解释出卖物品。'
};
function glossStudy(Q){
 const d=tests.glosses,n=d.rows.length,dat=hanPairs;
 const kind=state.subset||'all';
 const evalRow=i=>{
  const pair=withGY.get(i);
  if(!pair)return '未入统计';
  return M.g[pair[0]][4].slice(-2,-1)===M.g[pair[1]][4].slice(-2,-1)?'同韵类':'异韵类'
 };
 const ids=list(dat.rows.length).filter(i=>{
  let r=dat.rows[i];
  if(kind==='no'&&evalRow(i)!=='异韵类'||kind==='yes'&&evalRow(i)!=='同韵类'||kind==='risk'&&!d.stress.exclude.includes(i)||kind==='cnt'&&!withGY.has(i))return false;
  return paperMatch(Q,[r[0],r[2],r[3],r[5],r[3]+r[5],r[4],r[6]])
 });
 const p=page(ids);
 const stat=table(['量度','实际字对','组内重排均值','再固定两字调类'],['同声母','同韵类','同调类','同韵类且同调'].map((v,j)=>[v,N(d.basic.test[j][0]),d.basic.test[j][1].toFixed(1),d.control.test[j][1].toFixed(1)]));
 const lecture=details('如何计算，哪些字要再查',para('521 对里，倒序或原序重复的去掉 7 对，另有 49 对未完全查到，233 对至少一字有多条字头记录。余下 232 对只按地位编码判别，不看释文又音。取音韵地位中调类前的一字判韵类，例如薺和齊同归齊。')+
 para('打乱第二列时保持原资料组不变。另一轮还固定每对的两端调类。表中给的是按组内频数直接算出的均值。另做 4,999 次随机重排，同韵类计数的中间 95% 分别为 10–24 和 33–53。材料选取、文字传承和重复用字都会影响结果。')+stat+
 para('只在 59 对异韵字中排查字头，有 6 对需优先核原典。暂去这 6 对，同韵类为 '+d.stress.same+' / '+d.stress.size+'。这种单侧排除只供检查结果受多大影响，不能当成校订后的估计。')+
 url(sourceLab+'periods/notes.md','59 对查读记录')+'　'+url(sourceLab+'research/check.py','复算程序'));
 fileOut('汉代声训',[...dat.fields,'两条音韵地位','结果','复核'],()=>mapped(ids,i=>[...dat.rows[i],(withGY.get(i)||[]).map(g=>M.g[g][4]).join(' / '),evalRow(i),glossNotes[i]||'']));
 return '<div class="evIntro"><h2>从声训看字音关系</h2>'+para('东汉材料里，解释词义、注明读法和辨认异文可能都涉及字音。这里先检查所配的两个字在后出的《广韵》中怎样分类。')+
 '<div class="evNums"><div><strong>173 / '+n+'</strong>实际同韵类</div><div><strong>16.5</strong>组内重排均值</div><div><strong>43.1</strong>再固定调类</div></div>'+lecture+dataRef(dat)+'</div>'+
 '<div class="evTools">'+sel('subset','字对',[['all','全部 521 对'],['cnt','计入统计 232 对'],['yes','同韵类 173 对'],['no','异韵类 59 对'],['risk','待核字头 6 对']],kind)+
 studyGo('gloss','','查看异韵对','plain',{subset:'no'})+studyGo('gloss','','待核字头','plain',{subset:'risk'})+hint(N(ids.length)+' 对')+exBtn()+'</div>'+
 (ids.length?table(['资料与定位','原表第一字','原表第二字','韵类与说明'],p.ids.map(i=>{
  let r=dat.rows[i],gs=withGY.get(i);
  const cell=k=>qbtn(r[k])+raw(r[k+1])+(gs?'<div>'+gyBtn(gs[k===3?0:1])+'</div>':'');
  return [e(r[0]+' #'+r[1])+minor(e(r[2]))+minor('选集序 '+i+' · 源表行 '+e(r[7])),cell(3),cell(5),tag(evalRow(i),'grey')+(d.stress.exclude.includes(i)?tag('核字'):'')+ (glossNotes[i]?para(e(glossNotes[i])):'')+eraGo('old',r[3]+r[5],'并查两字','plain')]
 }))+p.ctrl:studyGo('gloss','','浏览全部声训','btn'))
}
function hanTranscriptions(Q){
 const d=transcript,period=state.dynasty||'',ids=list(d.rows.length).filter(i=>{let r=d.rows[i];return (!period||period===r[0][0])&&paperMatch(Q,r)});
 const p=page(ids);
 fileOut('汉代音译',d.fields,()=>mapped(ids,i=>d.rows[i]));
 return '<div class="evIntro"><h2>先汉至东汉的外来译名</h2>'+para('年代是资料或接触的大致年代。三组都用假设的汉代读法对照，先汉组不能直接当作先秦语音档案。条目保留原表的猜测和修订。')+dataRef(d)+'</div>'+
 '<div class="evTools">'+sel('dynasty','材料年代',[['','全部'],['1','先汉'],['2','西汉'],['3','东汉']],period)+studyGo('trans','安息','安息','plain')+studyGo('trans','天竺','天竺','plain')+studyGo('trans','','全部材料','plain')+hint(N(ids.length)+' 条')+exBtn()+'</div>'+
 (ids.length?table(['译名与原条号','汉代拟音','估年及出处','原表释义'],p.ids.map(i=>{
 const r=d.rows[i];return [jump('all',r[1],e(r[1]),'titlebtn')+minor(e(r[2]))+minor(e(r[0])+' · 原行 '+r[8]),raw(r[3])+minor(eraGo('old',r[1],'逐字查音','plain')),e(r[4])+minor(e(r[5])),e(r[6])+minor(e(r[7]))]
 }))+p.ctrl:hint('没有符合当前条件的译名，请改用材料中的字词或清空检索。'))
}
function loanCase(){
 const doi='https://doi.org/10.1111/1467-968X.70025',study=sourceLab+'research/han/README.md';
 return '<div class="caseText">'+tag('个案 · 2026 年新提案')+'<h2>「貳」的韵尾，三处经文和一个译名</h2>'+listenGuide('case')+
 para('《道行般若經》有一个译名写作“阿迦貳吒”。在佛典音译表里，它对应梵语 '+raw('akaniṣṭha')+'，其中犍陀罗语形式是试拟。能支持哪一层推断，取决于用哪个底本、如何切分外语音节，还取决于其他材料是否同向。')+
 table(['《大正藏》第 8 册 T224','第三字所在行','大正本','另一校订本'],[['435a15–16','435a15','貳','膩'],['435a17–18','435a18','貳','膩'],['439c26','439c26','貳','尼']])+
 para('第二次出现的译名从 17 行开始，第三字已经跨到 18 行。不同电子版本取字不同，校记里仍能找到大正本的“貳”。三个位置共用一条译名记录。检索时还要区分译名字段和其他条目的评注。')+
 '<div class="chiprow">'+btn('bdetail','核对佛典音译表第 375 行','btn','373')+url(study,'逐行看异文与校记')+'</div>'+
 '<h3>晚期擦音和更早的塞音</h3>'+para('原表列出后汉 '+raw('ńis / ńih')+'。Baley 取带 -s 的读法，联系外语音节末的擦音。即使这一解释成立，音译也没有直接记录更早的塞音。')+
 para('再向前一步，作者还借助汉代押韵和剑川白语“二”的材料，提议将“二／貳”从 '+raw('*ni[j]-s')+' 调整为 '+raw('*ni[t]-s')+'。方括号保留不确定性。这里的 [t] 仍容许上溯到更早的 *-ps。本文不据此覆盖原表。')+
 para('只按末尾 s 去查《广韵》去声，两种分析都能给出同一预期。要区分它们，恰好需要调类以外的证据。')+
 '<div class="chiprow">'+eraGo('old','二貳','查二、貳的原式')+studyGo('endings','貳','核对词尾','chip',{pick:'3s'})+url(doi,'Baley 2026 · §4.1 及表 15')+'</div></div>'
}
function evidenceView(Q){
 const kinds=[['endings','韵尾与声调'],['gloss','东汉声训'],['trans','汉代音译'],['case','貳的异文']];
 const topic=kinds.some(k=>k[0]===state.topic)?state.topic:'endings';
 const block=topic==='gloss'?glossStudy(Q):topic==='trans'?hanTranscriptions(Q):topic==='case'?loanCase():markerStudy(Q);
 return pane(title('证据核对','字头、拟式与出处',favButton()+btn('erasources','分期说明','plain'),1)+
 '<div class="evSwitch">'+kinds.map(([k,v])=>studyGo(k,'',v,topic===k?'active':'')).join('')+'</div>'+block,'evPane')
}
