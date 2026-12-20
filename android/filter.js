const filtersShown=Object.create(null);
const narrowUI=window.matchMedia('(max-width:650px)');
function filterId(){return state.t+'_'+(state.view||'base')}
function makeFilters(){
 const box=$('out').querySelector('.scopeline');
 if(!box||!narrowUI.matches)return;
 const opt=document.createElement('details'),id=filterId();
 opt.className='mobileFilter';
 const lbl=document.createElement('summary');
 let names={time:'分期与材料',evidence:'证据筛选',oc:'限定来源、精确匹配',mc:'选择韵书和检索字段',cmp:'选择词表和样本',dic:'选择语言、词典和字段',hz:'部首、笔画与读音',word:'辞书、拼音或释义全文',bud:'译经团队和字段',tg:'字形、释义和拟音',root:'构拟层次和主题'};
 let more=[];
 box.querySelectorAll('select').forEach(x=>{
  if(x.selectedIndex>0||state.view==='matrix'&&x.dataset.field==='src')more.push(x.options[x.selectedIndex].textContent.split(' · ')[0])
 });
 box.querySelectorAll('input[type=checkbox]:checked').forEach(x=>more.push(x.parentNode.textContent));
 box.querySelectorAll('input[data-text]').forEach(x=>{if(x.value)more.push(x.value)});
 let desc=names[state.t]||'检索条件';
 if(state.view==='course')desc='样本、分组与借用';
 if(state.view==='matrix')desc='词表和并排样本';
 lbl.innerHTML='<span class="f-title">'+(state.view==='matrix'?'自选样本':'筛选')+'</span><span class="f-info">'+e(clip(more.length?more.join('、'):desc,24))+'</span><span class="f-arr" aria-hidden="true">⌄</span>';
 opt.appendChild(lbl);box.parentNode.insertBefore(opt,box);opt.appendChild(box);
 opt.open=!!filtersShown[id];
 opt.addEventListener('toggle',()=>{filtersShown[id]=opt.open});
}
function refitFilters(){
 let d=$('out').querySelector('details.mobileFilter');
 if(!narrowUI.matches&&d){let box=d.querySelector('.scopeline');d.parentNode.insertBefore(box,d);d.remove()}
 else if(narrowUI.matches&&!d)makeFilters();
}
if(narrowUI.addEventListener)narrowUI.addEventListener('change',refitFilters);else narrowUI.addListener(refitFilters);

