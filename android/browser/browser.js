/* SPDX-License-Identifier: LicenseRef-MITNC-1.0
   Copyright (c) 一安 (ShokouP). Browser I/O for the public offline edition.
   The reader supplies the same CSV iterator, JSON importer, PNG renderer and
   incremental MP3 encoder as the app. No native port or network request. */
'use strict';

const mobile = {saving: null, importText: null};
const webTypes13 = {
  json: 'application/json;charset=utf-8',
  csv: 'text/csv;charset=utf-8',
  mp3: 'audio/mpeg',
  png: 'image/png'
};
let webJob13 = null;

function embeddedBytes13(id) {
  const node = document.getElementById(id);
  if (!node) throw new Error('未找到页内资料，请检查单页文件是否完整。');
  if (typeof Uint8Array.fromBase64 === 'function') return Uint8Array.fromBase64(node.textContent);
  const raw = atob(node.textContent);
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < bytes.length; i++) bytes[i] = raw.charCodeAt(i);
  return bytes;
}

async function unzip(k) {
  if (!/^[A-Za-z0-9_]{1,50}$/.test(k)) throw new Error('资料名无效。');
  const bytes = embeddedBytes13('data-' + k);
  if (typeof DecompressionStream === 'function' && typeof Blob.prototype.stream === 'function') {
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    return new Response(stream).json();
  }
  return JSON.parse(new TextDecoder().decode(fflate.gunzipSync(bytes)));
}

function webCanSave13() {
  if (typeof URL.createObjectURL !== 'function' || !('download' in document.createElement('a'))) {
    notice('此浏览器不支持文件下载。请用桌面浏览器打开完整 HTML。');
    return false;
  }
  return true;
}

// A browser can acknowledge a request, but cannot confirm a file was written.
// Keep one visible link for browsers that require a second, direct user click.
function downloadLocal13(blob, name) {
  if (!webCanSave13()) return false;
  const url = URL.createObjectURL(blob);
  const retry = $('webRetry13');
  const previous = retry.getAttribute('href');
  retry.href = url;
  retry.download = name;
  retry.textContent = '重新下载 ' + name;
  retry.hidden = false;
  if (previous) setTimeout(() => URL.revokeObjectURL(previous), 60000);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.hidden = true;
  ($('drawer').open ? $('drawer') : document.body).appendChild(link);
  try { link.click(); } finally { link.remove(); }
  return true;
}

async function collectFile13(task) {
  const state = mobile.saving;
  if (webJob13 !== task || !state) return;
  try {
    let lastYield = performance.now();
    while (!task.done) {
      const n = task.parts.length;
      await pumpExport();
      if (webJob13 !== task || mobile.saving !== state) return;
      if (!task.done && n === task.parts.length) throw new Error('empty chunk');
      if (performance.now() - lastYield > 24) {
        await new Promise(resolve => setTimeout(resolve, 0));
        lastYield = performance.now();
        if (webJob13 !== task || mobile.saving !== state) return;
      }
    }
    const file = new Blob(task.parts, {type: task.mime});
    task.parts = [];
    if (!file.size) throw new Error('empty export');
    const prefix = state.csv ? '共 ' + N(state.count) + ' 行。' : '';
    const started = downloadLocal13(file, task.name);
    endMobile(started ? prefix + '已请求下载，可在页末重试。' : '');
  } catch (err) {
    if (webJob13 === task) endMobile('未能生成文件。请检查浏览器下载权限和可用内存。');
  } finally {
    if (webJob13 === task) webJob13 = null;
  }
}

// The app sets mobile.saving immediately after starting a save. Begin pumping
// on the next microtask, yielding between groups of chunks for large exports.
function webWrite13(kind, data) {
  if (kind === 'save') {
    if (webJob13 || mobile.saving || mobile.importText !== null || !webCanSave13()) return false;
    const ext = data.split('.').pop();
    if (!Object.hasOwn(webTypes13, ext)) return false;
    const task = {parts: [], done: false, name: data, mime: webTypes13[ext]};
    webJob13 = task;
    Promise.resolve().then(() => collectFile13(task));
    return true;
  }
  if (!webJob13) return false;
  if (kind === 'abort') webJob13 = null;
  else if (kind === 'data') webJob13.parts.push(data);
  else if (kind === 'finish') webJob13.done = true;
  else return false;
  return true;
}

function readMobileFavorites() {
  if (mobile.saving || mobile.importText !== null) return notice('请等待上一次文件操作完成。');
  const input = $('favFile');
  if (!input || typeof FileReader !== 'function') return notice('请用支持本地文件读取的浏览器导入 JSON。');
  input.value = '';
  input.click();
}

document.addEventListener('change', ev => {
  if (ev.target.id !== 'favFile') return;
  const file = ev.target.files && ev.target.files[0];
  if (!file || mobile.saving || mobile.importText !== null) return;
  if (file.size > 16 * 1024 * 1024) return notice('收藏文件超过 16 MiB，请选择较小的 JSON 备份。');
  const reader = new FileReader();
  mobile.importText = '';
  reader.onerror = reader.onabort = () => endMobile('无法打开收藏备份。');
  reader.onload = () => {
    try {
      mobile.importText = String(reader.result).replace(/^\uFEFF/, '');
      applyImported();
    } catch (err) {
      endMobile('无法识别收藏文件，请选择收藏页导出的 JSON。');
    }
  };
  reader.readAsText(file, 'utf-8');
});

async function copyText(value) {
  if (!value) return;
  try {
    await navigator.clipboard.writeText(String(value));
    notice('已复制');
  } catch (err) {
    modal('复制文字', '<p>浏览器未允许直接复制。请复制下方选中的内容。</p>' +
      '<textarea id="webCopy13" aria-label="待复制文字" readonly rows="6">' + e(value) + '</textarea>');
    $('webCopy13').focus();
    $('webCopy13').select();
  }
}

document.addEventListener('click', ev => {
  if (!ev.target.closest('[data-lame-source]')) return;
  const source = new Blob([embeddedBytes13('lame-source')], {type: 'application/zip'});
  if (downloadLocal13(source, 'lame-source.zip')) notice('已请求下载编码器源码与许可。');
});

document.addEventListener('DOMContentLoaded', () => {
  const notes = [];
  if (typeof permanent === 'undefined' || !permanent)
    notes.push('浏览器未允许本地保存。关页前请导出收藏和作品。');
  if (!(window.AudioContext || window.webkitAudioContext))
    notes.push('当前浏览器无法播放音频。');
  if (!(window.OfflineAudioContext || window.webkitOfflineAudioContext))
    notes.push('当前浏览器不支持离线 MP3 导出。');
  if (typeof document.getElementById('drawer').showModal !== 'function')
    notes.push('请用支持对话框的桌面浏览器查看详情、导入或备份收藏。');
  if (typeof URL.createObjectURL !== 'function' || !('download' in document.createElement('a')))
    notes.push('当前浏览器无法下载文件。');
  const box = document.getElementById('webNotice13');
  if (notes.length && box) {
    box.hidden = false;
    box.textContent = notes.join(' ');
  }
});
