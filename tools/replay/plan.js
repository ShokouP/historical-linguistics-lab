'use strict';

// This build tool operates only on the public tables. Nothing from this
// directory is installed in the reader.
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '../..');
const read = file => fs.readFileSync(path.join(root, file));
const json = file => JSON.parse(read(file).toString().replace(/^\uFEFF/, ''));
const engine = require(path.resolve(process.argv[2], 'index.js'));

function analyze(system, raw) {
  if (typeof system === 'number') return [engine.parse(system, raw), '', []];
  let ipa = raw, tone = '';
  const notes = [];
  if (system[0] === 'm') {
    if (system === 'm2') {
      const match = ipa.match(/([˥˧˩]+|꜊)$/u);
      tone = match ? match[0] : '';
      ipa = ipa.replace(/[˥˧˩꜊]/gu, '').replace(/ᴇ/g, 'ɛ').replace(/ᵚ/g, 'ɰ').replace(/ᶤ/g, 'ɨ');
      if (/[ᴇᵚᶤ]/.test(raw)) notes.push('把 ᴇ、ᵚ、ᶤ 分别近似为 [ɛ]、[ɰ]、短 [ɨ]。');
    } else if (system === 'm0' || system === 'm1') {
      ipa = ipa.replace(/[꞉˗꜀꜂꜄꜆]/gu, '');
    } else {
      // The table's combining marks denote categories, not pitch contours.
      ipa = ipa.replace(/[\u0300\u0301\u030C]/g, '');
    }
  } else {
    ipa = ipa.replace(/[¹²³⁴ʼ]/g, '').replace(/ʻ/g, 'ʰ').replace(/ï/g, 'ɨ').replace(/ɽ/g, 'ɻ');
    if (/[ïɽ]/.test(raw)) notes.push('ï、ɽ 暂借 [ɨ]、[ɻ] 演示，舌尖位置有差别。');
  }
  const adjusted = ipa.replace(/i[̯̆](?=[aeuɛɐoəɑɔɒæᴇ])/gu, 'j').replace(/u̯/g, 'w').replace(/[̯̆]/gu, '');
  if (ipa !== adjusted) notes.push('短介音用滑音近似，其他短音附标不单独赋时长。');
  const plan = engine.parse(0, adjusted);
  if (plan.ok && system === 'm2' && raw.includes('ᶤ')) {
    const part = plan.parts.find(p => p.c === 'ɨ');
    if (part) part.weak = true;
  }
  return [plan, tone, notes];
}

function compile() {
  const scores = [], sounds = new Map(), entries = {}, explanations = [], skipped = {};
  function add(system, raw) {
    const key = system + ':' + raw;
    if (Object.hasOwn(entries, key) || Object.hasOwn(skipped, key)) return;
    const [plan, tone, notes] = analyze(system, raw);
    if (!plan.ok) {
      skipped[key] = plan.why;
      return;
    }
    const noteIds = [...notes, ...plan.notes].map(text => {
      if (!explanations.includes(text)) explanations.push(text);
      return explanations.indexOf(text);
    });
    // The key preserves the original checked-tone symbol even though it
    // does not impose a pitch contour in the production front end.
    const signature = JSON.stringify([tone, plan.parts.map(p => [p.c, p.mods, p.aff || 0, p.weak || 0])]);
    if (!sounds.has(signature)) {
      sounds.set(signature, scores.length);
      scores.push({ plan, tone: tone === '꜊' ? '' : tone });
    }
    entries[key] = [sounds.get(signature), plan.ipa, noteIds, plan.partial ? 2 : plan.uncertain ? 1 : 0];
  }
  const old = JSON.parse(zlib.gunzipSync(read('web/data/old.gz')));
  assert.equal(old.a.length, 7662);
  for (const row of old.a) for (const j of [3, 7]) for (const word of row[j]) add(j, word);
  for (const row of json('periods/late/midperiod.json').rows) {
    for (let j = 0; j < 6; j++) add('m' + j, row[j]);
  }
  for (const row of json('periods/late/late.json').rows) {
    for (let j = 0; j < 3; j++) for (const word of row[j + 4].split(' / ')) add('n' + j, word);
  }
  assert.equal(scores.length, 14594);
  assert.equal(Object.keys(entries).length, 35789);
  assert.equal(Object.keys(skipped).length, 106);
  const index = { batch: 140, open: scores.length, count: scores.length,
    readings: Object.keys(entries).length, explanations, entries };
  return { index, scores, skipped };
}

if (process.argv[3] === 'plan') {
  process.stdout.write(JSON.stringify(compile()));
} else if (process.argv[3] === 'render') {
  const scores = JSON.parse(fs.readFileSync(0, 'utf8'));
  const frames = [];
  for (const { plan, tone } of scores) {
    const clip = engine.render(plan, { tone, allowMarked: true });
    assert.equal(clip.sampleRate, 24000);
    const pcm = engine.toWav(clip).subarray(44);
    const size = Buffer.alloc(4);
    size.writeUInt32LE(pcm.length);
    frames.push(size, pcm);
  }
  process.stdout.write(Buffer.concat(frames));
} else {
  throw new Error('Use replay.py with the extracted SkTTS v0.7.0 source directory.');
}
