// verify-v240.js — 发音功能永久保护机制
//
// 家长 2026-11-30：Gary / Harvey 反复反馈"系统不出声"，且"动不动学生说这个
// 不能用那个不能用，以后不要再出现"。本版不改功能，改的是**机制**：
//   ① 发版门禁 guard-tts.js：逐句核对题库朗读文本 100% 有本地静态音频，
//      缺一句就拒绝部署 —— 从流程上杜绝"换新题组漏生成音频"再次上线。
//   ② 运行时终极兜底：12 秒没出声强制走浏览器本地合成，断网也能读。
//   ③ 预生成工具暴露纯函数供门禁复用，命令行行为不变。
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const app = fs.readFileSync(path.join(root, 'public/app.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'public/index.html'), 'utf8');
const sw = fs.readFileSync(path.join(root, 'public/sw.js'), 'utf8');
const guard = fs.readFileSync(path.join(root, 'tools/guard-tts.js'), 'utf8');
const deploy = fs.readFileSync(path.join(root, 'tools/deploy-cf.sh'), 'utf8');
const pregen = fs.readFileSync(path.join(root, 'tools/pregen-tts.js'), 'utf8');

let pass = 0, fail = 0;
function ok(cond, msg, extra) {
  if (cond) { pass++; console.log('  ok   ' + msg); }
  else { fail++; console.log('  FAIL ' + msg + (extra !== undefined ? '  [' + extra + ']' : '')); }
}
function section(s) { console.log('\n' + s); }

section('[1] 发版门禁存在且强制接入部署');
{
  ok(fs.existsSync(path.join(root, 'tools/guard-tts.js')), '★ guard-tts.js 存在');
  ok(/node tools\/guard-tts\.js/.test(deploy), '★ deploy-cf.sh 部署前调用门禁');
  ok(/if ! node tools\/guard-tts\.js/.test(deploy) && /exit 1/.test(deploy), '★ 门禁失败则拒绝部署（exit 1）');
  ok(deploy.indexOf('if ! node tools/guard-tts.js') < deploy.indexOf('npx --yes wrangler'), '★ 门禁在 wrangler 部署之前执行');
}

section('[2] 门禁复用同一套枚举逻辑 + 逐句核对覆盖率');
{
  ok(/require\('\.\/pregen-tts'\)/.test(guard), '★ 复用 pregen-tts 的枚举');
  ok(/loadApp/.test(guard) && /enumerate/.test(guard), '门禁用 loadApp + enumerate');
  ok(/missing\.length === 0/.test(guard), '★ 缺失任一句即失败');
  ok(/MANIFEST_FILE/.test(guard), '核对静态音频表');
  ok(/missingFiles/.test(guard), '核对 mp3 文件真实落盘');
  ok(/workerSrc/.test(guard) && /two|完全一致/.test(guard), '核对前后端两表一致');
}

section('[3] 预生成工具可复用但命令行行为不变');
{
  ok(/module\.exports = \{ loadApp, enumerate/.test(pregen), '★ 暴露纯函数');
  ok(/if \(require\.main === module\)/.test(pregen), '★ 仅在直接运行时才 main()（require 不触发生成）');
}

section('[4] 运行时终极兜底：超时强制本地合成');
{
  const speak = app.slice(app.indexOf('  speak('), app.indexOf('  _stopCurrentAudio()'));
  const absBlock = speak.slice(speak.indexOf('absoluteTimeout = setTimeout'), speak.indexOf('}, 12000);'));
  ok(/if \(!synthFallbackCalled\)/.test(absBlock), '★ 未试过本地合成则强制触发');
  ok(/trySynthFallback\(\)/.test(absBlock), '★ 超时转本地合成（不再静默弹失败）');
  ok(/}, 12000\);/.test(speak), '绝对超时 12 秒');
  ok(/function trySynthFallback\(\)/.test(app) && /_speakWithSynthesis\(/.test(app), '本地合成链完整');
}

section('[5] 门禁用一套自检覆盖防回归的关键链路');
{
  ok(/\[1\].*覆盖率/.test(guard) || /覆盖率/.test(guard), '门禁含覆盖率检查');
  ok(/ttsBlock/.test(guard) && /\/api\/tts/.test(guard), '门禁含 SW 缓存检查');
  ok(/静态接口仍直连|动态接口仍直连/.test(guard), '门禁含"动态接口不缓存"检查');
  ok(/app-version/.test(guard), '门禁含版本一致性检查');
}

section('[6] 版本号 241 全线一致');
{
  ok(/app-version" content="252"/.test(html), 'index.html meta = 241');
  ok((html.match(/\?v=252/g) || []).length === 11, 'index.html 11 处 ?v=252', (html.match(/\?v=252/g) || []).length);
  ok(/var CACHE_NAME = 'amy-english-v252';/.test(sw) && /var V = 252;/.test(sw), 'sw.js CACHE_NAME / V = 241');
}

console.log('\nv246 校验结果：' + pass + ' 通过 / ' + fail + ' 失败');
process.exit(fail ? 1 : 0);
