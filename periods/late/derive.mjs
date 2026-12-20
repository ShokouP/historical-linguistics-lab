// Run by build.py in an isolated directory containing pinned dependencies.
import {readFileSync, writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import T from 'tshet-uinh';
import * as E from 'tshet-uinh-examples';

const {g, tupa, late, ref} = JSON.parse(readFileSync('source.json', 'utf8'));
const source = key => 'https://github.com/nk2028/tshet-uinh-examples/blob/' + ref + '/' + key + '.js';
const schemes = [
  ['karlgren', '中古·切韵', '高本汉', '据高本汉后期著作的推导规则，通用国际音标。上声 ꞉，去声 ˗，形似长音的 ꞉ 是调类记号。', {}],
  ['wangli', '中古·切韵', '王力', '《汉语史稿》中古音方案，通用国际音标，四角标圈表示调类。与本项目的王力系上古栏分期。', {}],
  ['panwuyun', '中古·切韵', '潘悟云', '《汉语古音手册》2023 方案，采用程序所列修订，五度符号标调。', {}],
  ['high_tang', '盛唐', 'unt · 诗韵', '参考诗韵与日语汉音的盛唐通语模型，借平水韵系作比较。平、上、去用附加符号，入声据韵尾辨认。', {}],
  ['mid_tang', '中唐', 'unt · 韵图', '以慧琳《一切经音义》反切及《韵镜》《七音略》音类为参照的中唐模型，附加符号标调。', {}],
  ['n_song', '北宋', 'unt · 表层音值', '据《声音唱和图》和北宋中原押韵材料建模。同一模型的表层语音实现，附加符号标调，全浊上归去。', {顯示形式:'表層'}],
  ['n_song', '北宋', 'unt · 底层音位', '与表层音值栏共用同一套《声音唱和图》模型，显示底层音位分析，不能逐符号当作语音实现。', {顯示形式:'底層'}],
];
const columns = schemes.map(([key,period,name,detail]) => ({name,detail,period,ref:source(key)}));
const mid = {columns,rows:[]};
const deriveMid = schemes.map(([key,,,,opts]) => E[key](opts));
const deriveLate = [
  '音值（楊耐思, 1981）','音值（寧繼福, 1985）','音值（unt, 2021）','音位（薛鳳生, 1990）','音位（unt, 2021）'
].map(顯示 => E.zhongyuan({顯示,標記古入聲字:true,包含部分例外音變:true,異讀分隔符:' / '}));

const reconstruct = E.tupa();
const parse = (s,short=false,marginal=[]) => T.音韻地位.from描述(s,short,marginal);
const tally = new Map();
const count = key => tally.set(key, (tally.get(key) ?? 0) + 1);
function resolve(i,head,raw) {
  if (i < 25336) return parse(raw);
  try {
    const full = parse(raw);
    count('full');
    return full;
  } catch {}
  try {
    const short = parse(raw,true);
    count('short');
    return short;
  } catch {}
  let chosen;
  if (i === 35831 && head === '地' && raw === '定開三脂去' && tupa[i] === 'dih') {
    chosen = parse('定開四脂去');
    count('地');
  } else if (i === 35948 && head === '䔬' && raw === '云開三之去') {
    chosen = parse(raw,true,['云母開口']);
    count('䔬');
  } else {
    assert.match(raw,/三[幽蒸]/u);
    const candidates = [];
    for (const c of 'ABC') {
      let pos;
      try {pos = parse(raw.replace('三','三'+c))} catch {continue}
      if (reconstruct(pos) === tupa[i]) candidates.push(pos);
    }
    assert.equal(candidates.length,1,'王三拼音不能唯一分辨 ' + i + ' ' + raw);
    chosen = candidates[0];
    count('class'+chosen.類);
  }
  late.notes[late.rows.length] = '王三原列 ' + raw + '，依所附切韵拼音 ' + tupa[i] + ' 按 ' + chosen.描述 + ' 推导。';
  return chosen;
}

function headForRule(s) {
  // Never pass an empty string to a rule that calls 字頭串.includes(字頭).
  const corrected = s.match(/〈(.)〉$/u);
  const bracketed = s.match(/^[［【｛](.)[］】｝]$/u);
  return corrected?.[1] ?? bracketed?.[1] ?? (Array.from(s).length === 1 ? s : null);
}
const byPosition = new Map();
for (let i=0; i<g.length; i++) {
  const [head,raw,fan] = g[i];
  const pos = resolve(i,head,raw);
  if (i >= 25336) {
    assert.ok(tupa[i]);
    assert.equal(reconstruct(pos),tupa[i],'王三切韵拼音不一致 ' + i);
  }
  // zhongyuan.js depends on position only. Tang and Song rules also consult the head.
  if (!byPosition.has(pos.描述)) byPosition.set(pos.描述,deriveLate.map(fn=>fn(pos)));
  late.rows.push([i,head,raw,fan,...byPosition.get(pos.描述)]);
  mid.rows.push(deriveMid.map(fn=>fn(pos,headForRule(head))));
}
assert.deepEqual(mid.rows[0],mid.rows[25336]);
assert.deepEqual(late.rows[5877],[0,'東','端一東平','德紅','tuŋ¹','tuŋ¹','tuŋ¹','twoŋ¹','tuŋ¹']);
for(const [name,obj] of [['late',late],['midperiod',mid]]) {
  for(const [i,r] of obj.rows.entries()) {
    for(const s of r.slice(-obj.columns.length)) {
      assert.ok(typeof s === 'string' && s.trim() && !/undefined|null|NaN|�|[\n\r]/.test(s),name+' '+i+' '+s);
    }
  }
  writeFileSync(name+'.json',JSON.stringify(obj)+'\n');
}
console.log('Wang III positions',Object.fromEntries(tally),'resolved positions',byPosition.size);
console.log('Rows',late.rows.length,mid.rows.length,'notes',Object.keys(late.notes).length);
