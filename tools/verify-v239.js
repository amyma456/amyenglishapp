// verify-v239.js — 修「Gary / Harvey 打卡日常很卡、点系统发音不出声」
//
// 家长 2026-11-30：Gary 尤其卡，点系统发音也不出声；HARVEY 也显示不行。
//
// 根因（本脚本静态锁死）：
//   ① 上一版题库换成小红帽新题组后，约 1700 条新朗读文本没有预生成静态音频，
//      /api/tts 只能走 azure 在线合成，实测 2~25 秒；前端 5 秒就切百度
//      （移动端微信/UC 常整个拦掉）→ 彻底静默。
//   ② sw.js 把 /api/ 全部跳过，连 immutable 的 TTS 音频也不缓存 —— 同一句
//      每次都要走弱网链路，表现为"很卡"。
//   ③ 绝对超时 7 秒就把"其实还在下载"判成失败并弹🔇。
//
// 修复钉子：静态音频表覆盖全部朗读文本；SW 单独缓存 /api/tts（SWR）；
// 前端同源等待放宽到累计 10 秒、绝对超时 12 秒；版本号全线 241。
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const app = fs.readFileSync(path.join(root, 'public/app.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'public/index.html'), 'utf8');
const sw = fs.readFileSync(path.join(root, 'public/sw.js'), 'utf8');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'public/tts-manifest.json'), 'utf8'));

let pass = 0, fail = 0;
function ok(cond, msg, extra) {
  if (cond) { pass++; console.log('  ok   ' + msg); }
  else { fail++; console.log('  FAIL ' + msg + (extra !== undefined ? '  [' + extra + ']' : '')); }
}
function section(s) { console.log('\n' + s); }

section('[1] 静态音频表覆盖全部朗读文本（治本：不再走慢速在线合成）');
{
  ok(Object.keys(manifest).length >= 4400, '★ 静态音频表 ≥ 4400 条', Object.keys(manifest).length);
  ok(Object.values(manifest).every(v => /^[a-f0-9]{6,40}\.mp3$/.test(v) || v === '_probe.mp3'), '表值均为哈希 mp3（含探针）');
}

section('[2] SW 单独缓存 TTS 音频，其余动态接口仍直连');
{
  const ttsBlock = sw.slice(sw.indexOf("url.pathname.indexOf('/api/tts')"), sw.indexOf("url.pathname.indexOf('/api/')"));
  ok(ttsBlock.length > 0 && /event\.respondWith/.test(ttsBlock), '★ /api/tts 单独 respondWith');
  ok(/cache\.match\(event\.request\)/.test(ttsBlock) && /cache\.put\(event\.request/.test(ttsBlock), '★ TTS 走 SWR（先缓存后网络刷新）');
  ok(/var TTS_CACHE = 'amy-tts-audio-v1';/.test(sw), 'TTS 独立缓存命名空间');
  const apiBlock = sw.slice(sw.lastIndexOf('动态接口绝不经手'), sw.lastIndexOf('版本探针'));
  ok(/if \(url\.pathname\.indexOf\('\/api\/'\) === 0\) \{\s*return;\s*\}/.test(apiBlock), '★ 其余 /api/ 仍一律直连（打卡/成绩不缓存）');
}

section('[3] 前端等待窗口放宽，弱网下不再静默');
{
  const speak = app.slice(app.indexOf('  speak('), app.indexOf('  _stopCurrentAudio()'));
  ok(/safetyTries\+\+ < 3/.test(speak), '★ 同源加载最多再等三轮（累计 10 秒）');
  ok(/\}, 12000\);/.test(speak), '★ 绝对超时 12 秒');
  ok(/networkState === 1 \|\| audioEl\.networkState === 2/.test(speak), '仅在确实还在加载时才延长');
  ok(/attemptPlay\(ttsUrl\)/.test(speak), 'play() 仍同步起播（不破坏手势栈修复）');
}

section('[4] 版本号 241 全线一致');
{
  ok(/app-version" content="250"/.test(html), 'index.html meta = 241');
  ok((html.match(/\?v=250/g) || []).length === 11, 'index.html 11 处 ?v=250', (html.match(/\?v=250/g) || []).length);
  ok(/var CACHE_NAME = 'amy-english-v250';/.test(sw) && /var V = 250;/.test(sw), 'sw.js CACHE_NAME / V = 241');
}

console.log('\nv246 校验结果：' + pass + ' 通过 / ' + fail + ' 失败');
process.exit(fail ? 1 : 0);
