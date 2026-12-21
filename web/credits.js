/* @project-notices */
const cc4='https://creativecommons.org/licenses/by/4.0/',by4=url(cc4,'CC BY 4.0');
const pre=v=>'<pre>'+e(v)+'</pre>';
const noteBtn=v=>btn('readme','整理与校验记录','mini',v);
function cmpRef(s,k){
 return para(e(s.citation||''))+(s.releaseCredit?para('发布版署名　'+e(s.releaseCredit)):'')+para(url(s.url,'数据与版本')+'　'+(s.doi?url('https://doi.org/'+s.doi,'DOI')+'　':'')+url(s.licenseUrl,s.license))+
 para('本版取 '+N(s.nLanguages)+' 个表内样本、'+N(s.nConcepts)+' 项、'+N(s.nForms)+' 条词形。'+e(s.note||''))+
 (s.omitted&&Object.keys(s.omitted).length?hint('原表未纳入部分 '+e(JSON.stringify(s.omitted))):'')+
 '<div class="chiprow">'+jump('cmp','','浏览这份词表','mini',{src:k})+jump('cmp','','样本并排','mini',{src:k,view:'matrix'})+btn('bib','参考文献','mini')+'</div>'
}
async function cmpSourceDetail(k){await init('cmp');let s=X.S[k];return [s.name,'<div class="ref">'+cmpRef(s,k)+'</div>']}
function dictRef(s,k){
 return para(e(s.credit||''))+para(url(s.url,'数据页')+'　'+url(s.license_url,s.license)+'　'+e(s.version||''))+para(e(s.changes||''))+
 para(Object.entries(s.links||{}).map(([l,x])=>url(x,l)).join('　'))+(s.notice?details('许可和署名原文',pre(s.notice)):'')+jump('dic','','查看这组资料','mini',{db:k})
}
async function dicSourceDetail(k){await init('dic');let s=D.meta.sources[k];return [s.name,'<div class="ref">'+dictRef(s,k)+'</div>']}
const explain=[
 '王力系按李珍华、周长楫《汉字古今音表》修订本（1998），经小學堂转录。','韵典网《上古音系》转录，含后世拟音。','许思莱简式上古音（OCM）。取 OCMtab 的整音节栏 syl_bok，星号为本版统一补记。','据 2014 年合著及在线表转录，另附作者 2015-10-13 表。','《上古音研究》（1971），经小學堂转录。','1992 年体系，含许氏推导的形式和多字头。','LHantab 取整音节，ᴮ 与 ᶜ 为上、去声标记。后汉资料单独分期。','混编材料包含 Geoffrey Sampson 的修订转录。','《周法高上古音韵表》，经小學堂转录。','《上古音略》2023 版《诗经》用字，经古音小镜转录。','斯塔罗斯金战国时期拟音，取自 CDDB 转录。','斯塔罗斯金《诗经》韵脚，经 msoeg 整理。'];
async function help(k){
 let [ss,lic,fonts]=await Promise.all([load('oldsource'),load('licenses'),load('fontnote'),init('cmp'),init('dic'),C.tg?init('tg'):null]);
 let top='<div class="ref"><div class="noproof">'+(PUBLIC?'公开版的词表、词典与文字资料可离线检索。带 ↗ 的外部文献需要联网。转载资料时，请按各库的许可保留来源、原作者、版本与改动说明。':'本文件供个人离线研习。检索不联网，标有 ↗ 的链接由你主动打开。各库有各自的版权与许可，未确认可公开再分发的资料请勿随整包发布。')+'</div>';
 top+='<div class="evTools">'+btn('sourcesaudio','点读与录音许可','btn')+btn('erasources','历代拟音来源','btn')+studyGo('case','','音译校勘')+'</div>';
 let usage=group('从一个字开始',para('输入汉字、词义、拼音、拟音或原文，按回车检索。清空搜索框可浏览所选栏目的全部数据。按 / 或 Ctrl+K 返回搜索框，按 Esc 关闭详情。')+
 '<div class="chiprow">'+jump('oc','東冬','逐字查“東冬”')+jump('mc','德红切','按反切查字')+jump('cmp','水','对读五个样本','chip',{src:0,view:'matrix'})+jump('dic','ཆུ','藏文反查')+jump('cmp','大年三十','原字反查','chip',{mode:'char'})+jump('hz','U+6771','按码位查字')+jump('word','中国','查词头')+(C.tg?jump('tg','L2008-3058','西夏字典号'):'')+'</div>'+
 para('繁简、异写和别称只扩展入口。发、發、髮等相关字形分别显示。拼音可用 shuǐ、shui3 或 shui，ü 可写作 v。方括号、点号、星号和声调符号可以直接输入，也可以打开搜索框下的“音标输入”面板。')+
 para(PUBLIC?'“历代拟音”对读许思莱的简式上古音和后汉音。可限定时期，或只看两表均有记录的字头。输入一串汉字会按出现顺序逐字查找，重复字只列一次。':'“历代拟音”的检索范围默认覆盖 12 栏，首屏显示四家。点字头核对其余来源和原表行号。输入一段汉字可按出现顺序列出字头，重复字合并显示。')+
 para('“跨语对照”里，先选义项，再点“本表”看全部样本。点“同编号”跨表查看 Concepticon 对齐结果。选择“样本并排”可自选 1 至 8 个样本。检索框可用逗号分隔多个义项，如“五，鱼，六”。并查时各词优先列出完整匹配，没有完整匹配时再列部分匹配。样本筛选框也可用逗号分隔多个名称。点“教材练习”复查研习本的三道题。')+
 para(PUBLIC?'“汉语辞典”可查繁体或简体词头、普通话拼音和英文义。选择整项或只看前缀可缩小范围。':'“汉语辞典”默认检索词头、拼音、注音和英义。查引文或例句时切到“國語辭典释义与例证全文”，首次检索会逐块读取本地资料。')+
 para('收藏包括栏目与筛选条件。收藏存于本机浏览器，可另存 JSON 备份。CSV 导出当前筛选的全部结果。'+(PUBLIC?'导入其他版本的收藏时，不适用的筛选将移除。':'汉语辞典仅导出索引。')+'CSV 使用 UTF-8，文本若以可能被表格软件解释为公式的字符开头，会加英文单引号保护。')+
 para('资料包括 IPA 与多种文字字体子集。生僻字、组合符和私用区仍依赖系统字库。程序不会用外形相似的字替换缺字。'));
 let stat=table(['资料','收录口径','说明'],Object.entries(counts()).filter(([v])=>tabs[v]).map(([v,[n,u]])=>[jump(v,'',tabs[v],'plain'),N(n)+' '+u,e(desc[v])]));
 let groups={pboc:pbAbout()};
 groups.oc=(PUBLIC?
  para('许思莱的简式上古音与后汉音共有 '+N(C.old)+' 个不同字头，两期均收 '+N(C.pair)+' 个。'+N(C.raw)+' 条原行按来源、字头及拟音去重为 '+N(C.ocs)+' 条，不同读法仍按各表原有顺序排列。')+
  para(url('https://zenodo.org/records/14567004','Axel Schuessler · OCMtab 与 LHantab')+'，'+url('https://creativecommons.org/publicdomain/zero/1.0/','CC0 1.0')+'。提取原字头和整音节，补星号并保留行号。')+
  para('另按概念关联 '+url('https://zenodo.org/records/4548984','Laurent Sagart 与 Kun Ma（2020）上古汉语 250 词表')+'，'+by4+'。据原表整理 '+N(C.sag)+' 行，保留拟音、注释与页码。'+noteBtn('early')):
  para(N(C.old)+' 个不同字头中有 '+N(C.single)+' 个单码位。'+N(C.raw)+' 条原行按来源、字头和读法去重为 '+N(C.ocs)+' 条。王力系、郑张、许氏 OCM 与白沙四栏同时收录的字头有 '+N(C.four)+' 个。每个来源内的读法顺序独立。')+
 para('王力系、郑张及其他八栏来自 '+url('https://github.com/Hulenkius/RIME_OC_collections','Hulenkius · RIME_OC_collections')+' 的转录，未见整库开放再发布许可。许氏两张作者表采用 '+url('https://zenodo.org/records/14567004','OCMtab 与 LHantab')+'，CC0。上古与后汉、各家原表与修订表可能互有重叠。')+
 para('另收 '+url('https://sites.lsa.umich.edu/ocbaxtersagart/','Baxter 与 Sagart 作者表')+' '+N(C.bs)+' 行，作者表未列明开放再发布许可。'+url('https://zenodo.org/records/4548984','Sagart 与 Ma 2020')+' 250 词表抽取 '+C.sag+' 行，'+by4+'。'+noteBtn('early')))+
 allcol.map(j=>{let s=ss[j];return details(e(s.name)+' · '+N(s.heads)+' 个字头',para(explain[j-1])+para(url(s.url,s.file)+'　'+e(s.version)+'　原行 '+N(s.rows)+'　不同读法记录 '+N(s.unique))+minor('SHA-256　'+e(s.sha256)))}).join('');
 groups.mc=para(url('https://github.com/nk2028/tshet-uinh-data','nk2028 · 切韵音系资料')+'，CC0。《广韵》'+N(C.guang)+' 字次，王三 '+N(C.wang)+' 字次，另有古逸丛书本《韵镜》'+N(C.ym)+' 格和《广韵》反切地位表。按来源保留校订和待校信息。王三小韵内部次序等仍可能有误。')+
 para(url('https://doi.org/10.5281/zenodo.17349283','Alexander Delaporte 与 Guillaume Jacques 2025 · PHONO-ML')+'，'+by4+'。转写表 '+N(C.phon)+' 条，按字头、反切、声母、声调联系《广韵》，声母记法羣与群、孃与娘分别对应。仅连入唯一记录，共 '+N(C.mllinks)+' 字次。参考号与小韵编号分别保留。王三反切附表据首字铃木 ID 及切韵拼音唯一匹配，计 '+N(C.wlinks)+' 个小韵。另收《韵镜》嘉吉本残表 '+N(C.jiaym)+' 格。');
 groups.cmp=para(N(C.sources)+' 份比较词表共 '+N(C.samples)+' 个来源内样本、'+N(C.concepts)+' 个来源内义项、'+N(C.forms)+' 行词形。共有 '+N(C.glottes)+' 个不同的非空 Glottocode，'+N(C.cid)+' 个非空概念编号。各表包含不同的地点、时期、语言或拟构层次。同样本和同义项会在多表出现。')+
 para('用原资料的 Value、Form、原字、注释及来源键整理显示。中文补译与别称只作索引。比较组只在同一来源内解释，局部分组不能据以认定整词同源。借用标记仅在教材表按原字段显示。')+
 '<div class="actions">'+noteBtn('compare')+btn('bib','原资料参考文献','mini')+'</div>'+X.S.map((s,i)=>details(e(s.name)+' · '+N(s.nForms)+' 条',cmpRef(s,i))).join('');
 groups.dic=para('按语种标签和原词形去重后共 '+N(C.heads)+' 个词头，分列 '+N(C.dic)+' 条记录。有中文义 '+N(C.dzh)+' 条。维基词典、配价词典和词网义集的编排方式不同，点词条查看原出处。')+
 para('藏文 EWTS 部分由 pyewts 自动生成。维基词典资料由相应语言社区贡献，经 Wiktextract、Kaikki 等提取并整理，按 CC BY-SA 4.0 提供改编数据。'+(PUBLIC?'':'现代汉藏词对的数据卡标为 MIT，未见出版方独立权利声明。')+noteBtn('dictionaries'))+
 Object.entries(D.meta.sources).map(([key,s])=>details(e(s.name)+' · '+N(s.rows)+' 行',dictRef(s,key))).join('');
 groups.hz=para(url('https://www.unicode.org/Public/18.0.0/ucd/Unihan.zip','Unicode Consortium · Unihan 18.0.0')+'，Unicode License v3。取普通话、粤拼、英文义、部首、笔画、汉字文化圈读音和异写等字段。扩展字头索引 '+N(C.chars)+' 个，其中 '+N(C.mandarin)+' 个有普通话线索，'+N(C.jyut)+' 个有粤拼。')+
 para(url('https://github.com/BYVoid/OpenCC','OpenCC')+' 字级繁简关系按 Apache 2.0 许可使用。另合并 Unihan 繁简及 Z 变体。拼音补充取 '+url('https://github.com/mozillazg/python-pinyin','pypinyin 0.55')+'，MIT。折叠关系仅辅助检索，不能决定具体语境中的读法。');
 groups.word=(PUBLIC?'':para('教育部《重編國語辭典修訂本》民國 110 年 11 月第六版。取自 '+url('https://github.com/g0v/moedict-data','g0v · moedict-data')+'，'+url('https://creativecommons.org/licenses/by-nd/3.0/tw/','CC BY-ND 3.0 TW')+'。共 '+N(C.moe)+' 条，'+N(C.moesenses)+' 个释义。原条按字段排版并分块压缩，释文保持原貌。'))+
 para(url('https://www.mdbg.net/chinese/dictionary?page=cc-cedict','CC-CEDICT')+' 起于 Paul Denisowski，现由社区维护，'+url('https://creativecommons.org/licenses/by-sa/4.0/','CC BY-SA 4.0')+'。2026-12-19 v1 数据 '+N(C.cedict)+' 条，按繁简、拼音、英文义拆栏，改编数据沿用相同许可。')+
 (PUBLIC?para('按繁体原词头去重后有 '+N(C.wordunion)+' 个，同一词头可有多个读音或义项。'):para('两库按原词头字符串取并集共 '+N(C.wordunion)+' 项，此数保留不同字形。不同辞书的同形义项分开显示。')+details('教育部原始署名与使用条件',pre(lic['moedict_README.md'])));
 if(!PUBLIC)groups.root=para('J. A. Matisoff 等，'+url('https://larc-iu.github.io/stedt/about/','Sino-Tibetan Etymological Dictionary and Thesaurus')+'。取 '+url('https://github.com/larc-iu/stedt','STEDT 数据库')+' 中公开且标为 KEEP 的 '+N(C.roots)+' 条文献索引。仅提供定位所需的编号、拟形、英文标签、组别与主题，原条论证通过链接访问。')+para('中文检索词按英文标签另行编写，未经 STEDT 编者审订。拟形前统一显示星号。重新发布许可仍须查资料方的现行说明。');
 groups.bud=para(url('https://zenodo.org/records/14885154','Julien Baley 2025 · 汉末佛典音译材料')+'，'+by4+'。收 '+N(C.bud)+' 行，保留 17 个字段。译者栏另配中文检索名。修订栏按原表序号叠加，详情列明原字、依据与保留意见，CSV 另附底本值。原表“拘利”条的犍陀罗语括注有缺字符，以文字提示标明。');
 if(C.tg){
  let h=G.meta;
  groups.tg=para('西夏字头 '+N(C.tg)+' 个，其中 '+N(C.tgs)+' 个有拟音或转写。'+e(h.license)+' '+noteBtn('tangut'))+
  h.notes.map(x=>para(e(x))).join('')+h.sources.map(s=>para(url(s.url,s.title)+'　'+e(s.license||''))).join('')+
  Object.entries(h.notices).map(([n,s])=>details(e(n),pre(s))).join('');
 }
 let open=tabs[k]&&k!=='all'?k:'';
 let docs=Object.keys(tabs).filter(x=>x!=='all').sort((a,b)=>(a===open?-1:b===open?1:0)).map(key=>details(tabs[key]+' · 来源与整理',groups[key]||'',key===open)).join('');
 let project=details('原创程序与文字 · LicenseRef-MITNC-1.0',
  para('本次变更起，一安（ShokouP）有权授权的原创程序与文字适用下列许可。第 2 节排除 Anthropic, PBC 及条款界定的其他主体。其他贡献者、权属未明和另列来源的内容保留原许可。旧版的 MIT、CC BY 4.0 等授权继续有效。')+
  pre(atlasLicenses.LICENSE)+details('原 MIT 许可与贡献者署名',pre(atlasLicenses['LICENSE-MIT.txt'])));
 let rights=project+details('字库、检索组件与授权原文',para('本文件用浏览器内置 gzip 解压，另内置 Arjun Barrett 的 fflate 0.8.2（MIT）作兼容。字库为 DejaVu Sans 和 Noto 各字体的改名子集。')+Object.entries(lic).filter(([key])=>!['tib.license','mya.license','moedict_README.md'].includes(key)).map(([n,v])=>details(e(n),pre(v))).join('')+Object.entries(fonts).map(([n,v])=>details(e(n),pre(v))).join(''));
 return ['说明与来源',top+(open?'':usage+group('分库统计',stat))+group('数据与引用方式',para('引用时请记录资料名、版本、义项或字头、行号和原作者。点击各条中的“来源”可查具体版本。')+docs+(PUBLIC?para('可另行访问 '+url('https://larc-iu.github.io/stedt/about/','STEDT 在线项目')+'，本站未收录其词根数据库。'):'')+rights)+(open?details('检索方法',usage)+details('全库统计',stat):'')+'</div>'];
}
