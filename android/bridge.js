// Only the app origin receives this port. No generic native interface is exposed.
if(!Object.hasOwn)Object.hasOwn=function(obj,key){return Object.prototype.hasOwnProperty.call(obj,key)};
if(!Object.entries)Object.entries=function(o){return Object.keys(o).map(k=>[k,o[k]])};
if(!String.prototype.replaceAll)String.prototype.replaceAll=function(a,b){return this.split(a).join(b)};
if(!Array.prototype.flat)Array.prototype.flat=function(){return [].concat.apply([],this)};
if(!Array.prototype.flatMap)Array.prototype.flatMap=function(f){return this.map(f).flat()};
const mobile={systemRates:true,port:null,saving:null,importText:null,lastTap:0};
function nativeSend(kind,data=''){
 if(!mobile.port){notice('应用还在准备，请稍后重试');return false}
 try{mobile.port.postMessage(JSON.stringify({kind,data}));return true}
 catch(ex){notice('文件服务暂时不可用，请重开应用');return false}
}
window.addEventListener('message',function(ev){
 if(ev.data!=='atlas.channel'||mobile.port||ev.ports.length!==1||location.origin!=='https://appassets.androidplatform.net')return;
 mobile.port=ev.ports[0];
 mobile.port.onmessage=ev=>{
  try{const m=JSON.parse(ev.data);nativeEvent(m.kind,m.data)}
  catch(err){endMobile('操作未完成，请重试');nativeSend('abort')}
 };
 mobile.port.start();nativeSend('ready');
});
function mobileProgress(text){
 const p=$('atlasProgress');if(!p)return;
 p.hidden=!text;$('atlasProgressMsg').textContent=text||'';
}
function endMobile(text){
 mobile.saving=null;mobile.importText=null;
 mobileProgress('');if(text)notice(text);
}
function readMobileFavorites(){
 if(mobile.saving||mobile.importText!==null)return notice('已有文件操作正在进行');
 if(nativeSend('import'))mobile.importText='';
}
function applyImported(){
 let d;try{d=JSON.parse(mobile.importText)}catch{}
 mobile.importText=null;
 if(!d||d.app!=='汉藏语言对照大全'||!Array.isArray(d.items))return notice('收藏备份格式不正确');
 let items=savedSearches(d.items).map(x=>serialize(cut(x)));
 let count=favorites.length;favorites=uniq(favorites.concat(items));
 try{localStorage.setItem(lsname,JSON.stringify(favorites))}catch{permanent=false}
 favCount();refreshShelf13();if($('drawer').open)openSaved(true);else openSaved();
 document.querySelectorAll('#out button.fav').forEach(x=>x.outerHTML=favButton());
 notice(permanent?'已导入 '+N(favorites.length-count)+' 条新收藏':'收藏太多，未能全部存到本机');
}
function nativeEvent(kind,data){
 switch(kind){
  case 'next':pumpExport();break;
  case 'saved':{let x=mobile.saving;endMobile(x?.mp3stream?'MP3 已保存到所选位置':x?.image?'诗笺已保存到所选位置':x?.csv?'完整导出 '+N(x.count)+' 行，引用请保留来源':'收藏备份已保存');break}
  case 'cancel':endMobile(data||'已取消');break;
  case 'error':endMobile(data||'文件操作未完成');break;
  case 'part':if(mobile.importText!==null)mobile.importText+=data;break;
  case 'imported':applyImported();break;
  case 'shortcut':
   close();
   if(data==='fav'){openSaved();break}
   if(['oc','cmp','dic'].includes(data))render({t:data,q:state.q||'水'});break;
 }
}
function pumpExport(){
 let x=mobile.saving;if(!x)return;
 if(x.mp3stream)return pumpMp313(x);
 if(x.image)return pumpPng13(x);
 let str=x.remaining||'';
 if(x.csv&&!x.done){
   while(str.length<44000){
    let v=x.iter.next();if(v.done){x.done=true;break}
    str+='\r\n'+safeCsv(v.value);x.count++;
   }
 }
 if(!str){nativeSend('finish');return}
 let end=Math.min(str.length,44000);if(end<str.length&&/[\ud800-\udbff]/.test(str[end-1]))end--;
 x.remaining=str.slice(end);
 if(x.csv)mobileProgress('正在保存 '+N(x.count)+' 行…');
 if(!nativeSend('data',str.slice(0,end)))endMobile('未能完整保存，请重试');
}
function saveFile(data,name){
 if(mobile.saving||mobile.importText!==null)return notice('请等待上一次文件操作完成');
 if(nativeSend('save',name))mobile.saving={csv:false,remaining:data,done:true};
}
async function exportNow(){
 if(mobile.saving||mobile.importText!==null)return notice('请等待上一次文件操作完成');
 let x=currentExport;if(!x)return;
 const q=Array.from(state.q||'全表').slice(0,30).join('').replace(/[<>:"\/\\|?*\x00-\x1f]/g,'');
 const file='汉藏对照_'+x.name+'_'+q+'.csv';
 if(nativeSend('save',file))mobile.saving={csv:true,remaining:'\uFEFF'+safeCsv(x.heads),iter:x.seq(),count:0,done:false};
}
async function copyText(s){if(s)nativeSend('copy',String(s))}
window.atlasBack=function(){
 if(closeRates13())return true;
 if($('listening')&&!$('listening').hidden){stopAudio();return true}
 if($('drawer').open){if(hist.length)back();else close();return true}
 if(!$('tipkeys').hidden){showKeys();return true}
 if(mobile.saving){notice('正在写入文件，请等待保存完成');return true}
 return false
};
document.addEventListener('click',e=>{
 let a=e.target.closest('a[href]');
 if(a&&/^https?:/.test(a.href)){
  e.preventDefault();e.stopPropagation();nativeSend('open',a.href);
 }
},true);
async function unzip(k){
 if(!/^[A-Za-z0-9_]{1,50}$/.test(k))throw Error('资料名无效');
 let res=await fetch('data/'+k+'.gz',{cache:'no-store',credentials:'omit'});
 if(!res.ok)throw Error('无法找到本地资料 '+k);
 if(typeof DecompressionStream==='function'&&res.body){
  return new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).json()
 }
 return JSON.parse(new TextDecoder().decode(fflate.gunzipSync(new Uint8Array(await res.arrayBuffer()))))
}
