#!/usr/bin/env node
// fill-tts-v249.js — v249 换了整周题库，新句子必须同步补静态音频，
// 否则 guard-tts.js 会拒绝发版（v240 血泪教训：换新题组不生成音频 = 全班没声音）。
//
// 本机 Azure 直连密钥已 401，所以走平台自己的 /api/tts：
//   ?engine=cf     → Cloudflare AI，直接回 MP3（优先）
//   ?engine=azure  → 上游回 WAV，用 lamejs 转成 48kbps MP3（兜底）
//   不带 engine    → 再兜一层
// 生成结果写进 public/tts/，并同步 public/tts-manifest.json 与
// worker/src/tts-manifest.js 两张表（guard-tts 要求完全一致）。
// 断点续传：每成功一条就落盘，中断后重跑只会补剩下的。
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { loadApp, enumerate, PUBLIC_DIR, MANIFEST_FILE, WORKER_MANIFEST } = require('./pregen-tts');

const ENDPOINT = process.env.PREGEN_ENDPOINT || 'https://amyeng.top';
const OUT_DIR = path.join(PUBLIC_DIR, 'tts');
const CONCURRENCY = Number(process.env.TTS_CONCURRENCY || 6);
const LIMIT = Number(process.env.TTS_LIMIT || 0);

// lamejs 包入口有 MPEGMode 未定义的老 bug，优先用自带的完整打包
function loadLame() {
  // lamejs 的 npm 入口 Mp3Encoder 在新版 Node 下会抛「MPEGMode is not defined」，
  // lame.all.js 是完整浏览器打包，但顶层 function lamejs() 只挂属性、不 export。
  // 先 vm 执行完整打包取出带齐内部常量的那个函数（v251 补 "seed" 时踩到）。
  try {
    const code = fs.readFileSync(require.resolve('lamejs/lame.all.js'), 'utf8');
    const ctx = { console, Int8Array, Int16Array, Int32Array, Float32Array,
      Float64Array, Uint8Array, DataView, ArrayBuffer, Math, Date };
    const l = require('vm').runInNewContext(code + '\nlamejs;', ctx);
    if (l && typeof l.Mp3Encoder === 'function') return l;
  } catch (e) {}
  const candidates = ['lamejs/lame.all.js', 'lamejs'];
  for (const c of candidates) {
    try {
      const l = require(c);
      if (l && typeof l.Mp3Encoder === 'function') return l;
    } catch (e) {}
  }
  return null;
}
const lame = loadLame();

function wavToMp3(buf) {
  if (!lame || buf.length < 44 || buf.subarray(0, 4).toString('ascii') !== 'RIFF') return null;
  let pos = 12, ch = 1, rate = 24000, bits = 16, dataOff = -1, dataLen = 0;
  while (pos + 8 <= buf.length) {
    const id = buf.subarray(pos, pos + 4).toString('ascii');
    const sz = buf.readUInt32LE(pos + 4);
    if (id === 'fmt ') {
      ch = buf.readUInt16LE(pos + 10);
      rate = buf.readUInt32LE(pos + 12);
      bits = buf.readUInt16LE(pos + 22);
    }
    if (id === 'data') { dataOff = pos + 8; dataLen = Math.min(sz, buf.length - pos - 8); break; }
    pos += 8 + sz + (sz % 2);
  }
  if (dataOff < 0 || bits !== 16) return null;
  const n = Math.floor(dataLen / 2);
  const pcm = new Int16Array(n);
  for (let i = 0; i < n; i++) pcm[i] = buf.readInt16LE(dataOff + i * 2);
  const enc = new lame.Mp3Encoder(ch, rate, 48);
  const out = [];
  for (let i = 0; i < n; i += 1152) {
    const b = enc.encodeBuffer(pcm.subarray(i, Math.min(i + 1152, n)));
    if (b.length) out.push(Buffer.from(b));
  }
  const tail = enc.flush();
  if (tail.length) out.push(Buffer.from(tail));
  const mp3 = Buffer.concat(out);
  return mp3.length > 500 ? mp3 : null;
}

const isMp3 = (b) => b.length > 500 &&
  ((b[0] === 0xff && (b[1] & 0xe0) === 0xe0) || b.subarray(0, 3).toString('ascii') === 'ID3');
const isWav = (b) => b.length > 500 && b.subarray(0, 4).toString('ascii') === 'RIFF';

async function fetchAudio(text) {
  const engines = ['cf', 'azure', ''];
  for (const eng of engines) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const u = ENDPOINT + '/api/tts?text=' + encodeURIComponent(text)
          + (eng ? '&engine=' + eng : '');
        const r = await fetch(u, { signal: AbortSignal.timeout(28000) });
        if (!r.ok) continue;
        const b = Buffer.from(await r.arrayBuffer());
        if (isMp3(b)) return b;
        if (isWav(b)) {
          const mp3 = wavToMp3(b);
          if (mp3 && isMp3(mp3)) return mp3;
        }
      } catch (e) { if (process.env.TTS_DEBUG) console.error('tts attempt failed:', text, eng, e && e.message); }
    }
  }
  return null;
}

function saveTables(manifest) {
  fs.writeFileSync(MANIFEST_FILE, JSON.stringify(manifest, null, 2) + '\n');
  const body = '// 由 tools/pregen-tts.js 生成，请勿手改。text → public/tts/ 下的文件名。\n'
    + '// 服务端 /api/tts 命中这张表就直接回静态文件：不调上游、不花字符费。\n'
    + 'export default ' + JSON.stringify(manifest, null, 2) + ';\n';
  fs.writeFileSync(WORKER_MANIFEST, body);
}

(async function main() {
  if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_FILE, 'utf8'));
  const { App, sandbox } = loadApp();
  const { texts } = enumerate(App, sandbox);
  const missingAll = texts.filter((t) => !manifest[t]);
  const missing = LIMIT > 0 ? missingAll.slice(0, LIMIT) : missingAll;
  console.log('题库朗读文本 ' + texts.length + ' 条，缺音频 ' + missingAll.length
    + ' 条，本次补 ' + missing.length + ' 条，并发 ' + CONCURRENCY);
  if (!lame) console.log('⚠️ 没装 lamejs，WAV 通道不可用；只试 cf（MP3）通道。');
  if (!missing.length) { saveTables(manifest); console.log('✅ 没有缺失'); return; }

  let done = 0, failed = 0;
  let cursor = 0;
  async function worker() {
    while (true) {
      const i = cursor++;
      if (i >= missing.length) return;
      const text = missing[i];
      if (manifest[text]) { done++; continue; }
      const buf = await fetchAudio(text);
      if (buf) {
        const name = crypto.createHash('md5').update(text).digest('hex').slice(0, 24) + '.mp3';
        fs.writeFileSync(path.join(OUT_DIR, name), buf);
        manifest[text] = name;
        done++;
      } else {
        failed++;
        console.log('  ✗ 失败: ' + JSON.stringify(text.slice(0, 60)));
      }
      if ((done + failed) % 25 === 0) {
        saveTables(manifest);
        console.log('  进度 ' + (done + failed) + '/' + missing.length
          + '（成功 ' + done + ' / 失败 ' + failed + '）');
      }
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  saveTables(manifest);
  console.log('✅ 完成：成功 ' + done + ' / 失败 ' + failed
    + '，manifest 共 ' + Object.keys(manifest).length + ' 条');
  if (failed > 0) {
    console.log('   还有 ' + failed + ' 条没补上，重跑本脚本即可（已成功的不会重做）。');
    process.exitCode = 2;
  }
})();
