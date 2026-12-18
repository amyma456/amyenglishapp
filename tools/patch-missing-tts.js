#!/usr/bin/env node
/* eslint-disable */
// patch-missing-tts.js —— 只补缺失的音频，不重做、不删旧文件。
//
// 背景：v262 加了 W13 新题，但 Azure key 失效，manifest 停在 v261，
// guard-tts 报缺 411 句，导致 v262/v263/v264 三次发版全被第一道门禁拦住。
// 本脚本用 worker /api/tts（走 worker 自己的 secret，不依赖本地失效的 key）
// 拿音频，按现有命名规则 sha1(azure|text) 落盘并写进 manifest，只补缺的。
//
// 用法：node tools/patch-missing-tts.js [--concurrency=4] [--dry]
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');
const OUT_DIR = path.join(PUBLIC_DIR, 'tts');
const MANIFEST_FILE = path.join(PUBLIC_DIR, 'tts-manifest.json');
const WORKER_MANIFEST = path.join(ROOT, 'worker', 'src', 'tts-manifest.js');
const ENDPOINT = process.env.PREGEN_ENDPOINT || 'https://amyeng.top';

const arg = (name, d) => {
  const hit = process.argv.find(a => a.startsWith('--' + name + '='));
  return hit ? hit.slice(name.length + 3) : d;
};
const CONCURRENCY = Math.max(1, Math.min(6, parseInt(arg('concurrency', '4'), 10) || 4));
const DRY = process.argv.includes('--dry');

const { loadApp, enumerate } = require('./pregen-tts');

function fileNameFor(text) {
  return crypto.createHash('sha1').update('azure|' + text, 'utf8').digest('hex').slice(0, 20) + '.mp3';
}
const hardTimeout = (p, ms, tag) => Promise.race([
  p.finally(() => {}),
  new Promise((_, rej) => setTimeout(() => rej(new Error('timeout ' + ms + 'ms ' + tag)), ms)),
]);

(async () => {
  const { App, sandbox } = loadApp();
  const texts = enumerate(App, sandbox).texts;
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_FILE, 'utf8'));
  const missing = texts.filter(t => !manifest[t]);
  console.log('题库朗读文本 ' + texts.length + ' 条，manifest ' + Object.keys(manifest).length + ' 条，缺失 ' + missing.length + ' 条');
  if (DRY) { missing.slice(0, 20).forEach(t => console.log('  DRY ' + JSON.stringify(t))); return; }
  if (!missing.length) { console.log('无缺失，无需补。'); return; }

  let cursor = 0, done = 0, fail = 0;
  const started = Date.now();
  async function worker() {
    while (cursor < missing.length) {
      const text = missing[cursor++];
      const file = fileNameFor(text);
      try {
        const qs = '?text=' + encodeURIComponent(text) + '&engine=azure';
        const res = await hardTimeout(
          fetch(ENDPOINT + '/api/tts' + qs, {
            headers: { 'User-Agent': 'curl/8.4.0' }, signal: AbortSignal.timeout(25000),
          }), 30000, text.slice(0, 20));
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const buf = Buffer.from(await res.arrayBuffer());
        if (buf.length < 200) throw new Error('音频过短 ' + buf.length);
        fs.writeFileSync(path.join(OUT_DIR, file), buf);
        manifest[text] = file;
        done++;
        if (done % 25 === 0) console.log('  ... ' + done + '/' + missing.length + '  ' + ((Date.now() - started) / 1000).toFixed(0) + 's');
      } catch (e) {
        fail++;
        if (fail <= 10) console.log('  ✗ ' + JSON.stringify(text.slice(0, 40)) + '  ' + e.message);
      }
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));

  fs.writeFileSync(MANIFEST_FILE, JSON.stringify(manifest));
  // 同步 worker 表
  const wsrc = fs.readFileSync(WORKER_MANIFEST, 'utf8');
  const s = wsrc.indexOf('{'), e = wsrc.lastIndexOf('}') + 1;
  const wman = JSON.parse(wsrc.slice(s, e));
  Object.assign(wman, manifest);
  // 保持 worker 文件的原有前缀/后缀结构
  const rebuilt = wsrc.slice(0, s) + JSON.stringify(wman) + wsrc.slice(e);
  fs.writeFileSync(WORKER_MANIFEST, rebuilt);

  console.log('\n✅ 补完：成功 ' + done + ' / 失败 ' + fail + ' / 共 ' + missing.length);
  console.log('清单累计 ' + Object.keys(manifest).length + ' 条');
  if (fail) { console.log('⚠️ 仍有 ' + fail + ' 条失败，重跑本脚本继续（已成功的会跳过）。'); process.exit(2); }
})().catch(e => { console.error('FATAL', e); process.exit(1); });
