#!/usr/bin/env node
// guard-tts.js — 发音功能发版门禁（v240）
//
// 为什么必须有这个脚本（2026-11-30 血泪教训）：
//   Gary / Harvey 反馈"系统不出声"，根因是上一版换了新题组，但没有给新句子
//   生成静态音频 → 全部走在线合成 2~25 秒 → 前端超时静默。而发版流程里
//   没有任何一步会拦住"新句子没音频"就上线，结果学生反复投诉。
//
// 本脚本是**唯一真相**：它复用 pregen-tts.js 的同一套枚举逻辑（题库里孩子
//   会听到的每一句英文），逐句核对静态音频表，任何一句缺失就直接失败。
//   它挂在 deploy-cf.sh 部署前，失败 = 拒绝发版，从机制上杜绝此类事故复发。
//
// 用法：
//   node tools/guard-tts.js            # 完整校验（发版前自动调用）
//   node tools/guard-tts.js --quiet    # 只报失败项
const fs = require('fs');
const path = require('path');
const { loadApp, enumerate, PROBE_TEXT, PUBLIC_DIR, MANIFEST_FILE, WORKER_MANIFEST } = require('./pregen-tts');

const root = path.resolve(__dirname, '..');
const ROOT_DIR = root;
const appSrc = fs.readFileSync(path.join(PUBLIC_DIR, 'app.js'), 'utf8');
const html = fs.readFileSync(path.join(PUBLIC_DIR, 'index.html'), 'utf8');
const sw = fs.readFileSync(path.join(PUBLIC_DIR, 'sw.js'), 'utf8');

let pass = 0, fail = 0;
const failures = [];
function ok(cond, msg, extra) {
  if (cond) { pass++; if (!QUIET) console.log('  ok   ' + msg); }
  else {
    fail++;
    const line = '  FAIL ' + msg + (extra !== undefined ? '  [' + extra + ']' : '');
    failures.push(line);
    console.log(line);
  }
}
function section(s) { if (!QUIET) console.log('\n' + s); }
const QUIET = process.argv.includes('--quiet');

// ---------------------------------------------------------------- 1. 覆盖率
section('[1] ★ 题库每一句朗读文本都有本地静态音频（防"换新题组漏生成"复发）');
let texts = [];
try {
  const { App, sandbox } = loadApp();
  const r = enumerate(App, sandbox);
  texts = r.texts;
  ok(texts.length > 100, '成功枚举题库朗读文本', texts.length);
} catch (e) {
  ok(false, '枚举题库朗读文本（loadApp/enumerate 是否可用）', e.message);
}

const manifest = JSON.parse(fs.readFileSync(MANIFEST_FILE, 'utf8'));
const missing = texts.filter((t) => !manifest[t]);
ok(missing.length === 0,
  '★ 静态音频表 100% 覆盖题库（缺失 ' + missing.length + ' 句）',
  missing.length ? missing.slice(0, 6).map((s) => JSON.stringify(s.slice(0, 60))).join(', ') : '');
if (missing.length) {
  console.log('\n  ❗ 修复方法（在能联网的机器上执行）：');
  console.log('     set -a; . ~/.workbuddy/secrets/azure.env; set +a');
  console.log('     node tools/pregen-tts.js --engine=azure');
  console.log('   跑完再重新发版。缺音频绝不允许上线。\n');
}

// ---------------------------------------------------------------- 2. 文件真实存在
section('[2] 静态音频表里的文件都真实存在（防"表里有、文件没上传"）');
const missingFiles = Object.entries(manifest)
  .filter(([k, v]) => k !== PROBE_TEXT)
  .filter(([, v]) => !fs.existsSync(path.join(PUBLIC_DIR, 'tts', v)))
  .map(([k, v]) => v);
ok(missingFiles.length === 0, '★ 表内 mp3 全部落盘', missingFiles.length + ' 个缺失');

// ---------------------------------------------------------------- 3. 双表一致
section('[3] 前端表与 worker 表一致（防"前端更新了、服务端没更新"）');
try {
  const workerSrc = fs.readFileSync(WORKER_MANIFEST, 'utf8');
  const workerKeys = Object.keys(JSON.parse(workerSrc.slice(workerSrc.indexOf('{'), workerSrc.lastIndexOf('}') + 1)));
  const pubKeys = Object.keys(manifest);
  const onlyInPub = pubKeys.filter((k) => !workerKeys.includes(k));
  const onlyInWorker = workerKeys.filter((k) => !pubKeys.includes(k));
  ok(onlyInPub.length === 0 && onlyInWorker.length === 0,
    '★ 两张音频表完全一致',
    '仅前端 ' + onlyInPub.length + ' / 仅worker ' + onlyInWorker.length);
} catch (e) {
  ok(false, 'worker 音频表可解析', e.message);
}

// ---------------------------------------------------------------- 4. 运行时兜底链
section('[4] 运行时三级兜底链完整（本地音频 → 第三方 → 浏览器本地合成）');
const speak = appSrc.slice(appSrc.indexOf('  speak('), appSrc.indexOf('  _stopCurrentAudio()'));
ok(/function trySynthFallback\(\)/.test(appSrc), '★ 存在本地合成兜底函数');
ok(/_speakWithSynthesis\(/.test(appSrc), '★ 存在 speechSynthesis 本地合成实现');
ok(/window\.speechSynthesis/.test(appSrc), '使用浏览器内置语音（断网也能出声）');
ok(/}, 12000\);/.test(speak), '绝对超时 12 秒（弱网不再过早判失败）');
ok(/safetyTries\+\+ < 3/.test(speak), '同源等待放宽到累计 10 秒');
// v240 终极兜底：12 秒没出声必须强制走本地合成，而不是只弹失败提示。
const absBlock = speak.slice(speak.indexOf('absoluteTimeout = setTimeout'), speak.indexOf('}, 12000);'));
ok(/if \(!synthFallbackCalled\)/.test(absBlock) && /trySynthFallback\(\)/.test(absBlock),
  '★ 超时强制本地合成（断网/服务器全挂仍能读句子）');

// ---------------------------------------------------------------- 5. SW 缓存
section('[5] PWA 缓存本地音频（同一句第二次秒出）');
const ttsBlock = sw.slice(sw.indexOf("url.pathname.indexOf('/api/tts')"), sw.indexOf("url.pathname.indexOf('/api/')"));
ok(ttsBlock.length > 0 && /event\.respondWith/.test(ttsBlock), '★ /api/tts 单独走缓存');
ok(/cache\.match\(event\.request\)/.test(ttsBlock) && /cache\.put\(event\.request/.test(ttsBlock), '★ TTS 走 SWR 缓存');
const apiBlock = sw.slice(sw.lastIndexOf('动态接口绝不经手'), sw.lastIndexOf('版本探针'));
ok(/url\.pathname\.indexOf\('\/api\/'\) === 0\) \{\s*return;\s*\}/.test(apiBlock), '★ 打卡/成绩等动态接口仍直连不缓存');

// ---------------------------------------------------------------- 6. 版本一致
section('[6] 版本号全线一致（发版缓存能刷新）');
const meta = (html.match(/app-version" content="(\d+)"/) || [])[1];
const swV = (sw.match(/var V = (\d+);/) || [])[1];
ok(!!meta && meta === swV, '★ index.html 与 sw.js 版本一致', 'html=' + meta + ' sw=' + swV);
// 只校验 .js 脚本的 ?v=（图片的 photo.jpeg?v=65 是独立的图片缓存键，与版本无关）
const refs = (html.match(/[a-zA-Z0-9_.-]+\.js\?v=(\d+)/g) || []).map((s) => s.match(/\?v=(\d+)/)[1]);
ok(refs.length > 0 && refs.every((v) => v === meta), '★ 所有脚本 ?v= 与 meta 一致', refs.length + ' 处');

// ---------------------------------------------------------------- 结论
console.log('\n' + '='.repeat(56));
if (fail === 0) {
  console.log('✅ 发音门禁通过（' + pass + ' 项）—— 允许发版');
  console.log('   题库 ' + texts.length + ' 句朗读文本，静态音频 ' + Object.keys(manifest).length + ' 条，覆盖率 100%');
  process.exit(0);
} else {
  console.log('❌ 发音门禁失败（' + fail + ' 项）—— 拒绝发版');
  console.log('   绝不允许带问题上线。修好后重新运行：node tools/guard-tts.js');
  process.exit(1);
}
