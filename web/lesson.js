const lessons={
 a:{name:'1.1　五与鱼',nums:[57,56,184],ask:'在古缅语这一列中，找出写法完全相同的两个词，再查看它们的比较组。',answer:'第 57 项“五”和第 56 项“鱼”都记成 ṅāḥ。转到古藏语，分别是 lŋa 和 ɲa，教材表又把两项分到 10357 组和 186 组。单看古缅语的同形现象就合并两个词根，会丢掉其他样本中可以观察到的区别。'},
 b:{name:'2.1　从一到十',nums:[148,226,216,67,57,184,175,48,143,207],ask:'先隐藏分组，看前三个古代样本。猜一猜哪些数词被分进了不同的比较组，再用表内标注检验。',answer:'按上古汉语、古藏语和古缅语这一列序，“一”的组号是 1686、302、302，“七”是 55、1049、55，“十”是 364、296、898。其他七个数词在这三个样本中，逐项比较时组号各自相同。组号记录整理者的判断，解释这些判断还要逐组检查音义对应。'},
 c:{name:'2.6　记录复查',nums:[57,216,137],ask:'分别统计多少个样本有记录、总共有几条词形、哪些行标为借用。再试着排除已标借用，观察计数怎样变化。',answer:'在全部 50 个样本、含借用记录时，“五”有 47 个样本和 47 条记录，“三”有 49 个样本和 49 条记录，其中 1 条标为借用。“名字”有 50 个样本、51 条记录，因为一个样本可以贡献几个说法。统计组别时，“0”不算独立的同源组。'}
};
function courseControls(){return '<div class="tabs">'+Object.entries(lessons).map(([k,v])=>jump('cmp','',e(v.name),'sub'+(state.unit===k?' active':''),{view:'course',unit:k})).join('')+'</div>'}
function includedLesson(i,s){
 let lang=fold(s.lang||'').split(/[,，、|；;]/).map(x=>x.trim()).filter(Boolean);
 let li=s.trio?[32,33,31]:[32,33,31,37,41,...list(50).filter(j=>![32,33,31,37,41].includes(j))];
 let chosen=li.filter(j=>!lang.length||lang.some(v=>index.L[j].includes(v)));
 let ids=list(F[i].length).filter(j=>{let r=F[i][j];return chosen.includes(r[0])&&(s.loans==='no'?!r[8]:s.loans==='yes'?!!r[8]:true)});
 let by=new Map();let marked=0,counts=new Map();
 ids.forEach(j=>{let r=F[i][j];if(!by.has(r[0]))by.set(r[0],[]);by.get(r[0]).push(j);marked+=r[8]||0;if(isGroup(i,r))counts.set(r[5],(counts.get(r[5])||0)+1)});
 let max=Math.max(...counts.values(),0),top=[...counts].filter(p=>p[1]===max).map(p=>p[0]).join(' / ');
 return {i,ids,by,chosen,marked,top:top?top+' · '+max+' 条':'—'}
}
function courseView(){
 let key=Object.hasOwn(lessons,state.unit)?state.unit:'a',a=lessons[key],rs=a.nums.map(n=>includedLesson(n-1,state));
 let opts=field('lang','限定样本','如 古缅,古藏,上古')+sel('loans','借用',[['','含借用'],['no','排除已标借用'],['yes','只看已标借用']],state.loans)+check('trio','仅古汉藏缅',state.trio)+check('nogroup','隐藏组号',state.nogroup)+check('gaps','列出空缺样本',state.gaps)+check('showid','展开来源与 ID',state.showid);
 let rec=rs.reduce((n,r)=>n+r.ids.length,0);
 fileOut('教材练习_'+key,fHeaders,function*(){for(let x of rs)for(let j of x.ids)yield fCsv(x.i,j)});
 let lab=x=>jump('cmp',labelP(x.i),e(labelP(x.i)),'titlebtn',{ci:x.i,focus:1})+minor('教材 #'+(x.i+1));
 let sum=table(['义项','有记录的样本','词形条数','标为借用',...(state.nogroup?[]:['最多组与条数'])],rs.map(x=>[lab(x),x.by.size+' / '+x.chosen.length,N(x.ids.length),N(x.marked),...(state.nogroup?[]:[e(x.top)])]),'stacky courseStats');
 let form=(x,j)=>{let r=F[x.i][j];return '<div class="minirow">'+btn('form',nat(r[1]||r[2]),'titlebtn',x.i+':'+j)+(r[8]?' '+tag('借用','warm'):'')+(state.nogroup?'':' '+cmpGroup(x.i,r))+(state.showid?minor(e(r[7]+' · '+r[4])):'')+'</div>'};
 let langs=rs[0].chosen.filter(l=>state.gaps||rs.some(x=>x.by.has(l)));
 let matrix=langs.length?table(['样本',...rs.map(x=>e(labelP(x.i)))],langs.map(l=>[cmpLang(l),...rs.map(x=>(x.by.get(l)||[]).map(j=>form(x,j)).join(''))]),'oc matrix lessonTable'):empty(ask(''),'筛选后没有相应的样本。请调整借用标记和样本范围。');
 return pane(title('教材练习',a.name+' · '+N(rec)+' 条词形',favButton()+(rec?exBtn():'')+jump('cmp','五','退出练习','plain'),1)+panescope(opts)+
 '<div class="bar options">'+courseControls()+btn('resetLesson','还原本题筛选','plain')+'</div>'+
 '<div class="cardrow cfirst"><h3>'+e(a.ask)+'</h3>'+details('展开讲评',para(e(a.answer)))+'</div>'+sum+
 title('逐项复查',langs.length+' 个样本，点词形读来源')+matrix+foot('表内前三行优先显示上古汉语、古藏语和古缅语。空格表示这个样本在当前条件下没有记录。CSV 导出所有符合筛选的原始词形行，包含表内分组。'))
}
function chapterLinks(){
 return '<div class="note foot coursejump"><strong>配套研习本</strong>'+courseControls()+'</div>'
}
function multiCompare(Q,s){
 const questions=uniq(Q.q.split(/[,，、;；]+/).map(w=>w.trim()).filter(Boolean)).map(ask);
 let ids=[],pinrows=new Map(),ranks=new Map();
 for(let item of questions){
  let res=compareResults(item,s);
  let equal=res.ids.filter(i=>res.ranks.get(i)===0);for(let i of (equal.length?equal:res.ids)){if(!pinrows.has(i))ids.push(i);
   pinrows.set(i,uniq([...(pinrows.get(i)||[]),...res.idx(i)]));ranks.set(i,Math.min(ranks.get(i)??99,res.ranks.get(i)))}
 }
 ids.sort((i,j)=>ranks.get(i)-ranks.get(j));
 return {ids,pinrows,ranks,nrows:ids.reduce((n,i)=>n+pinrows.get(i).length,0),idx:i=>pinrows.get(i)||[]}
}
