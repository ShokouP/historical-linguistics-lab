// SPDX-License-Identifier: LicenseRef-MITNC-1.0
// No browser or network is needed. Exercise the same implementation as the APK.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const source = fs.readFileSync(path.join(__dirname, '../android/h5/tempo13.js'), 'utf8');
const {tempoBuffer13, validRate13, rates13, rateTime13} = vm.compileFunction(
  source + '\nreturn {tempoBuffer13, validRate13, rates13, rateTime13};', []
)();
const context = {
  createBuffer(numberOfChannels, length, sampleRate) {
    const channels = Array.from({length: numberOfChannels}, () => new Float32Array(length));
    return {sampleRate, numberOfChannels, length, duration: length / sampleRate,
            getChannelData: n => channels[n]};
  }
};
function frequency(y, sr) {
  // Estimate the fundamental of a sine wave from interpolated rising crossings.
  const points = [];
  for (let i = 1; i < y.length; i++) {
    if (y[i - 1] < 0 && y[i] >= 0)
      points.push(i - y[i] / (y[i] - y[i - 1]));
  }
  assert.ok(points.length > 15);
  return sr * (points.length - 1) / (points[points.length - 1] - points[0]);
}
async function run() {
  assert.deepEqual(rates13, [0.8, 1, 1.25, 1.5, 1.75, 2]);
  for (const bad of [0, -1, '', Infinity, NaN, 1.1, '2x', null, undefined])
    assert.equal(validRate13(bad), 1);
  let tests = 0, worst = 0;
  for (const sr of [24000, 44100, 48000]) {
    const n = Math.round(.673 * sr), pad = Math.round(.027 * sr);
    for (const hz of [100, 155, 233, 349]) {
      const b = context.createBuffer(2, n + pad, sr);
      const a = b.getChannelData(0), inv = b.getChannelData(1);
      a.fill(.75, 0, pad);
      for (let i = 0; i < n; i++) {
        a[pad + i] = .6 * Math.sin(2 * Math.PI * i * hz / sr);
        inv[pad + i] = -a[pad + i];
      }
      const snapshot = a.slice(), raw = {b, trim: pad / sr};
      for (const r of rates13) {
        const out = await tempoBuffer13(context, raw, String(r));
        if (r === 1) assert.equal(out, raw, '1× must be bit-exact');
        const start = Math.round(out.trim * sr);
        const first = out.b.getChannelData(0).subarray(start);
        const last = out.b.getChannelData(1).subarray(start);
        assert.equal(out.b.sampleRate, sr);
        assert.equal(first.length, Math.round(n / r));
        assert.equal(rateTime13(.38, r), .38 / r);
        assert.ok(first.every((x,i) => Number.isFinite(x) && x === -last[i] && Math.abs(x) < .61));
        assert.deepEqual(a, snapshot);
        const err = Math.abs(frequency(first, sr) - hz);
        assert.ok(err < 1, 'Pitch drift at ' + hz + ' Hz, ' + r + 'x: ' + err);
        worst = Math.max(worst, err);
        tests++;
      }
    }
    for (const frames of [1, 5, 19, 22, 48, 600, 9876]) {
      const b = context.createBuffer(1, frames, sr);
      for (const r of rates13) {
        const out = await tempoBuffer13(context, {b, trim: 0}, r);
        assert.equal(out.b.length, Math.max(1, Math.round(frames / r)));
        assert.ok(out.b.getChannelData(0).every(x => x === 0));
      }
    }
  }
  console.log('PASS', tests, 'tones, 126 silence tests, max drift', worst.toFixed(3), 'Hz');
}
run().catch(e => { console.error(e); process.exitCode = 1; });
