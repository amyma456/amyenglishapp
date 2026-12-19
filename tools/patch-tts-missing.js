#!/usr/bin/env node
/**
 * patch-tts-missing.js —— 只补齐题库里"缺静态音频"的那一小撮句子（不改音色、不动其它音频）。
 *
 * 背景：v266 换了一批教材题，新增约 400 句英文。Azure key 401 失效，改用线上主通道
 * 阿里云 qwen3-tts-flash / Jennifer。为了让 pregen 的"整批换音色"逻辑不把已有 5000+
 * 句全部重生成，这里只针对 guard-tts 报缺的文本生成，并合并进 manifest / state。
 *
 * 用法：
 *   set -a; . ~/.workbuddy/secrets/cloudflare.env; set +a
 *   node tools/patch-tts-missing.js            # 补全部缺失
 *   node tools/patch-tts-missing.js --limit=20 # 小批试跑
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { loadApp, enumerate, PROBE_TEXT, PUBLIC_DIR, MANIFEST_FILE, WORKER_MANIFEST } = require('./pregen-tts');

const PROBE_FILE = '_probe.mp3';
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(PUBLIC_DIR, 'tts');
const STATE_FILE = path.join(__dirname, '.pregen-tts-state.json');

const arg = (name, dflt) => {
  const hit = process.argv.find(a => a.startsWith('--' + name + '='));
  return hit ? hit.slice(name.length + 3) : dflt;
};
const LIMIT = parseInt(arg('limit', '0'), 10) || 0;
const CONC = parseInt(arg('concurrency', '4'), 10) || 4;

const KEY = process.env.ALIYUN_KEY || process.env.DASHSCOPE_API_KEY;
if (!KEY) { console.error('缺 ALIYUN_KEY：先 source ~/.workbuddy/secrets/cloudflare.env'); process.exit(2); }

const URL = 'https://dashscope.aliyuncs.com/api/v1/services/aigc/multimodal-generation/generation';
const MODEL = 'qwen3-tts-flash';
const VOICE = 'Jennifer';

function fileNameFor(text) {
  return crypto.createHash('sha1').update('ali|' + text, 'utf8').digest('hex').slice(0, 20) + '.mp3';
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function fetchOne(text) {
  let lastErr;
  for (let attempt = 0; attempt < 6; attempt++) {
    try {
      const res = await fetch(URL, {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: MODEL, input: { text, voice: VOICE, language_type: 'English' } }),
      });
      if (res.status === 429) { lastErr = new Error('aliyun_http_429'); await sleep(1500 * (attempt + 1)); continue; }
      if (!res.ok) throw new Error('aliyun_http_' + res.status);
      const data = await res.json();
      const url = data && data.output && data.output.audio && data.output.audio.url;
      if (!url) throw new Error('aliyun_no_url ' + JSON.stringify(data).slice(0, 100));
      const a = await fetch(url);
      if (!a.ok) throw new Error('aliyun_oss_' + a.status);
      const buf = Buffer.from(await a.arrayBuffer());
      if (buf.length < 500) throw new Error('too_short ' + buf.length);
      return buf;
    } catch (e) {
      if (/429/.test(e.message)) { lastErr = e; await sleep(1500 * (attempt + 1)); continue; }
      throw e;
    }
  }
  throw lastErr || new Error('retry_exhausted');
}
function writeManifests(state) {
  const manifest = {};
  Object.keys(state.files).forEach(t => {
    const f = state.files[t];
    if (fs.existsSync(path.join(OUT_DIR, f.file))) manifest[t] = f.file;
  });
  if (fs.existsSync(path.join(OUT_DIR, PROBE_FILE))) manifest[PROBE_TEXT] = PROBE_FILE;
  fs.writeFileSync(MANIFEST_FILE, JSON.stringify(manifest));
  const entries = Object.keys(manifest).map(k => JSON.stringify(k) + ':' + JSON.stringify(manifest[k])).join(',\n  ');
  fs.writeFileSync(WORKER_MANIFEST,
    '// 由 tools/pregen-tts.js 生成，请勿手改。text → public/tts/ 下的文件名。\n' +
    '// 服务端 /api/tts 命中这张表就直接回静态文件：不调上游、不花字符费。\n' +
    'export default {\n  ' + entries + '\n};\n');
  return manifest;
}

(async () => {
  const { App, sandbox } = loadApp();
  const texts = enumerate(App, sandbox).texts;
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_FILE, 'utf8'));
  const state = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
  state.files = state.files || {};
  const missing = texts.filter(t => !manifest[t]);
  console.log('题库朗读文本 ' + texts.length + ' 条，manifest ' + Object.keys(manifest).length + ' 条，缺失 ' + missing.length + ' 条');
  const batch = LIMIT > 0 ? missing.slice(0, LIMIT) : missing;
  console.log('本次补 ' + batch.length + ' 条（并发 ' + CONC + '）');

  let ok = 0, fail = 0, i = 0;
  async function worker() {
    while (i < batch.length) {
      const text = batch[i++];
      const file = fileNameFor(text);
      try {
        const buf = await fetchOne(text);
        fs.writeFileSync(path.join(OUT_DIR, file), buf);
        state.files[text] = { file, bytes: buf.length, source: 'aliyun', at: new Date().toISOString() };
        ok++;
      } catch (e) {
        fail++;
        if (fail <= 8) console.log('  ✗ ' + JSON.stringify(text.slice(0, 40)) + ' ' + e.message);
      }
      if (ok % 20 === 0 && ok > 0) fs.writeFileSync(STATE_FILE, JSON.stringify(state));
    }
  }
  await Promise.all(Array.from({ length: CONC }, () => worker()));
  fs.writeFileSync(STATE_FILE, JSON.stringify(state));
  const m = writeManifests(state);
  console.log('✅ 本次生成 ' + ok + ' 条，失败 ' + fail + ' 条；manifest 累计 ' + Object.keys(m).length + ' 条');
  if (fail) process.exit(1);
})().catch(e => { console.error(e); process.exit(2); });
