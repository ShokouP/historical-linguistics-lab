/* SPDX-License-Identifier: LicenseRef-MITNC-1.0 */
function freqEntry13(){
 const f=arts?.frequent;
 return f?'<div class="freqNote13">'+jump('studio','',artIcon13('book',16)+'<span>高频 '+N(f.covered)+' 字</span>','freqlink13',{view:'freq'})+
 '<span>每字至少一种读法 · 其余照常查表</span></div>':''
}
function freqPage13(){
 const f=arts.frequent;
 if(!f)return '<div class="paper13">高频字表随正式音库载入。</div>';
 const q=state.q||'',set=new Set(Array.from(q).filter(isHan).flatMap(c=>[c,...alt(c)]));
 const listed=Array.from(f.characters).map((c,i)=>[c,i]).filter(([c])=>!q||set.has(c));
 const per=80,pages=Math.max(1,Math.ceil(listed.length/per));
 const p=clamp13(Math.floor(+state.p||1),1,pages),shown=listed.slice((p-1)*per,p*per);
 const groups=Array.from({length:pages},(_,i)=>[String(i+1),(i*per+1)+'–'+Math.min(listed.length,(i+1)*per)]);
 const nav=listed.length<=per?'':'<div class="freqNav13">'+xbtn13('S_Page','上一页',p-1,'light13','',p===1?' disabled':'')+
  field13('freqRange13','序号',groups,String(p))+xbtn13('S_Page','下一页',p+1,'light13','',p===pages?' disabled':'')+'</div>';
 return '<section class="paper13"><form class="xSearch13" id="freqForm13">'+icon('search')+
  '<input id="freqSearch13" type="search" aria-label="在高频字表中查找" placeholder="查字，或粘贴诗句检查选字" value="'+e(q)+'"><button>查找</button></form>'+
  '<div class="xSpread13"><b>高频字表　'+(q?N(listed.length)+' / ':'')+N(f.total)+'</b>'+
  (q?xbtn13('S_Freq','全部','','light13'):xbtn13('S_FreqInfo','选字说明','','light13'))+'</div>'+
  '<p class="xNote13">点击汉字可查看各时期读法，选择一项试听或带入自拟。'+(q?'下方去重列出入选字。未列出的字仍可查原表。':'每字至少有一种可选读音。')+'</p>'+
  (q&&isSource13(q)?jump('custom',q,'整段按字选音 →','readShelf13',{view:'source',scheme:'all'}):'')+
  nav+(shown.length?'<div class="freqTiles13">'+shown.map(([c,i])=>jump('custom',c,'<small>'+(i+1)+'</small><b class="han">'+e(c)+'</b>','freqGlyph13',{view:'source',scheme:'all'},'查看“'+c+'”的读法')).join('')+'</div>':'<p class="info13">这次检索没有匹配的高频字。</p>')+
  (pages>1?'<div class="xSpread13">'+xbtn13('S_Page','上一页',p-1,'light13','',p===1?' disabled':'')+'<small>'+p+' / '+pages+'</small>'+xbtn13('S_Page','下一页',p+1,'light13','',p===pages?' disabled':'')+'</div>':'')+'</section>'
}
function mountFreq13(){
 const form=$('freqForm13');
 if(!form)return;
 form.onsubmit=ev=>{ev.preventDefault();$('freqSearch13').blur();studioAction13('Freq',$('freqSearch13').value.trim())};
 if($('freqRange13'))$('freqRange13').onchange=ev=>studioAction13('Page',ev.target.value)
}
function freqInfo13(){
 const f=arts.frequent;
 modal('高频字选取方法',group('五千字怎样选出',
  para(e(f.method))+para('原排名前 '+N(f.total)+' 字中，有 '+N(Array.from(f.notInTables).length)+' 字在本版找不到可配音的原表记录，按频率顺延选取。字频是选录依据，不能当作历史时期的使用频率。'))+
 group('音库怎样对应',
  para('本版收录 '+N(arts.count)+' 组音节，每组提供男女两种声线。同一读式可对应多个字，部分表外字也能点读。各个构拟体系的覆盖范围不同。')+
  para('原表没有依据的字音会留空。遇到多音字，请核对语义和音韵地位，再选择适合上下文的读法。')))
}
