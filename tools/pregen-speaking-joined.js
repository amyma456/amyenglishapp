#!/usr/bin/env node
/**
 * 预生成「口语跟读：问句 + 正确答句」拼接长句的 cf 音色静态音频（v253）。
 *
 * 背景（家长 2026-12-07：Harvey / Matt / jerry iPad 反复报「没声音」）：
 *   口语跟读的示范音播的是「问句 + 答句」整句（_speakingReadSentence），
 *   而且带 prefer=cf（家长点名的 Cloudflare 母语音色）。这类拼接长句：
 *     · 不在默认静态表（pregen-tts.js 只枚举了单句 q.sentence 和各选项）；
 *     · worker 静态表只在 !preferCf 时命中，cf 强制走在线；
 *     · cf 在线合成这类长句实测 12 秒以上，正好越过前端 12 秒绝对超时，
 *       降级到 iPad Safari 内建合成（无英文语音包）→ 静默 → 报 tts_no_sound。
 *   把这些拼接长句用 cf 音色静态化后，prefer=cf 也能命中静态表，1.2 秒直出。
 *
 * 用法：
 *   node tools/pregen-speaking-joined.js --dry            只统计，不发请求
 *   node tools/pregen-speaking-joined.js                  生成缺失的
 *   node tools/pregen-speaking-joined.js --concurrency=3  并发（默认 3）
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'public', 'tts');
const STATE_FILE = path.join(__dirname, '.pregen-speaking-joined-state.json');
const WORKER_MANIFEST = path.join(ROOT, 'worker', 'src', 'tts-manifest-cf.js');
const ENDPOINT = process.env.PREGEN_ENDPOINT || 'https://amyeng.top';

function arg(name, dflt) {
  const hit = process.argv.find((s) => s.indexOf('--' + name + '=') === 0);
  return hit ? hit.slice(name.length + 3) : dflt;
}
const DRY = process.argv.includes('--dry');
const CONCURRENCY = Math.max(1, Math.min(8, parseInt(arg('concurrency', '3'), 10) || 3));

function ttsText(text) {
  let s = String(text === null || text === undefined ? '' : text);
  if (!s) return '';
  s = s.replace(/(^|[\r\n]|[.!?]["”']?\s+)\s*(?:boy|girl|man|woman|mum|mom|mummy|mother|dad|father|daddy|grandma|grandpa|grandmother|grandfather|teacher|doctor|nurse|shopkeeper|assistant|waiter|driver|guide|sir|madam|mr|mrs|ms)\.?\s*[:：]\s*/gi, '$1');
  s = s.replace(/[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]/g, ' ');
  s = s.replace(/\[[^\]]*\]/g, ' ');
  s = s.replace(/\(([^)]*)\)/g, (m, inner) => /[A-Za-z]/.test(inner) ? ' (' + inner.trim() + ')' : ' ');
  s = s.replace(/_{2,}/g, ' blank ');
  s = s.replace(/[ \t]+/g, ' ');
  s = s.replace(/\s+([,.!?;:])/g, '$1').trim();
  return s;
}

// 和 _speakingReadParts 完全一致：问句（去掉末尾 ? 再加回）+ 原始正确答案。
// 注意这里不做 shuffle —— 静态表按「原始选项顺序的正确答案」存一份即可，
// 因为正确答案文本不随选项位置变化（shuffle 只换顺序，不换文本）。
function joinedSentences() {
  const ctx = { console };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'public', 'data.js'), 'utf8'), ctx);
  const W = vm.runInContext('HOMEWORK_WEEKS', ctx) || [];
  const out = new Set();
  W.forEach((week) => (week || []).forEach((day) => {
    ((day && day.modules) || []).forEach((m) => {
      if (!m || m.type !== 'speaking') return;
      (m.questions || []).forEach((q) => {
        const s = String(q.sentence || '').trim().replace(/[?？]\s*$/, '?');
        const ans = (q.options && q.answer != null) ? String(q.options[q.answer] || '').trim() : '';
        const joined = ttsText(ans ? (s + ' ' + ans) : s).substring(0, 500).trim();
        if (joined && /[A-Za-z]/.test(joined)) out.add(joined);
      });
    });
  }));
  return [...out].sort();
}

function fileNameFor(text) {
  // tag 里的 'cf' 保证与默认 ali 表文件名不同，天然隔离缓存。
  return crypto.createHash('sha1').update('cf|' + text, 'utf8').digest('hex').slice(0, 20) + '.mp3';
}

function readState() {
  try { return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8')); } catch (e) { return { files: {} }; }
}
function writeState(st) { fs.writeFileSync(STATE_FILE, JSON.stringify(st)); }

function writeManifest(state) {
  const manifest = {};
  Object.keys(state.files).forEach((t) => {
    if (fs.existsSync(path.join(OUT_DIR, state.files[t].file))) manifest[t] = state.files[t].file;
  });
  const entries = Object.keys(manifest).map((k) => JSON.stringify(k) + ':' + JSON.stringify(manifest[k])).join(',\n  ');
  fs.writeFileSync(WORKER_MANIFEST,
    '// 由 tools/pregen-speaking-joined.js 生成，请勿手改。\n' +
    '// prefer=cf 的口语跟读拼接长句 → public/tts/ 下的 cf 音色文件名。\n' +
    'export default {\n  ' + entries + '\n};\n');
  return manifest;
}

async function fetchOne(text) {
  const u = ENDPOINT + '/api/tts?text=' + encodeURIComponent(text) + '&prefer=cf';
  const res = await fetch(u, { signal: AbortSignal.timeout(40000) });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const source = res.headers.get('x-tts-source') || '';
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 500) throw new Error('too_small');
  if (source && source !== 'cf') throw new Error('not_cf:' + source);
  return buf;
}

async function main() {
  const texts = joinedSentences();
  const state = readState();
  state.files = state.files || {};
  const todo = texts.filter((t) => {
    const f = state.files[t];
    return !(f && fs.existsSync(path.join(OUT_DIR, f.file)) && f.bytes > 500);
  });
  console.log('口语拼接长句 ' + texts.length + ' 条，已有 ' + (texts.length - todo.length) + ' 条，需生成 ' + todo.length + ' 条');
  if (DRY) { todo.slice(0, 10).forEach((t) => console.log('  TODO', t.slice(0, 90))); return; }
  if (!todo.length) { const m = writeManifest(state); console.log('无新增，manifest ' + Object.keys(m).length + ' 条'); return; }

  let done = 0, failed = 0;
  let cursor = 0;
  async function worker() {
    while (cursor < todo.length) {
      const text = todo[cursor++];
      try {
        const buf = await fetchOne(text);
        const file = fileNameFor(text);
        fs.writeFileSync(path.join(OUT_DIR, file), buf);
        state.files[text] = { file, bytes: buf.length, source: 'cf', at: new Date().toISOString() };
        done++;
        writeState(state);
        if (done % 10 === 0) console.log('  已生成 ' + done + '/' + todo.length);
      } catch (e) {
        failed++;
        console.log('  FAIL ' + String(text).slice(0, 60) + ' :: ' + e.message);
      }
    }
  }
  const workers = [];
  for (let i = 0; i < CONCURRENCY; i++) workers.push(worker());
  await Promise.all(workers);
  const m = writeManifest(state);
  console.log('完成：新增 ' + done + '，失败 ' + failed + '，manifest 共 ' + Object.keys(m).length + ' 条');
}

main().catch((e) => { console.error(e); process.exit(1); });
