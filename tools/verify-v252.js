/* eslint-disable */
// verify-v252：通过必能继续（HAVEY 卡第一题）+ 异常页弱网秒开
//
// 家长 2026-12-07 原话：
//   「HAVEY的第一道题就显示已经读好了，已通过。但是下一题这个标志并没有点亮，
//     学生不能弄、异常打卡里头也没有看到」
//   「我从手机里头老师平台端去点开异常处理，但是久久等不到这个页面，
//     还是需要到电脑上来更正」
//
// 钉住：
//   ① 自评通过也走 _markReadPass 落账 + 点亮底部按钮
//   ② 渲染兜底：口语状态门已开却仍灰着时补亮（不碰句子/阅读恒开判据）
//   ③ Api.listIssues 有 6 秒超时，弱网/冷启动不会挂死
//   ④ renderIssues 无缓存时 1.8 秒竞速出骨架，后台回来补画
//   ⑤ 版本钉子 252 + 第 12 道门禁
const fs = require('fs');
const path = require('path');

const P = (f) => path.join(__dirname, '..', f);
const read = (f) => fs.readFileSync(P(f), 'utf8');
const html = read('public/index.html');
const app = read('public/app.js');
const api = read('public/api.js');
const sw = read('public/sw.js');
const deploy = read('tools/deploy-cf.sh');

let pass = 0, fail = 0;
function ok(cond, msg) {
  if (cond) { pass++; console.log('  ok   ' + msg); }
  else { fail++; console.log('  FAIL ' + msg); }
}
function section(s) { console.log('\n' + s); }

section('[1] 版本钉子 252');
const meta = (html.match(/name="app-version" content="(\d+)"/) || [])[1];
const swV = (sw.match(/var V = (\d+);/) || [])[1];
ok(meta === '261' && swV === '261', 'index.html / sw.js 都是 v261', meta + '/' + swV);
ok(/CACHE_NAME = 'amy-english-v261'/.test(sw), 'SW 缓存名 v261');
const refs = (html.match(/[a-zA-Z0-9_.-]+\.js\?v=(\d+)/g) || [])
  .map((s) => s.match(/\?v=(\d+)/)[1]);
ok(refs.length === 11 && refs.every((v) => v === '261'),
  '首页 11 处脚本/预加载 ?v=261', refs.length + ' 处');
ok(!/\?v=252\b/.test(html) && !/\?v=24[0-9]\b/.test(html), '没有旧版本脚本引用');
ok(/门禁 12\/17/.test(deploy) && /node tools\/verify-v252\.js/.test(deploy),
  'v252 已接入发版门禁 12/17');
ok(/二十一道发版门禁全部通过/.test(deploy), '部署脚本文案为十八道');

section('[2] 自评通过 = 真通过（落账 + 点亮）');
// 截取 _selfScore 函数体
const ssStart = app.indexOf('  _selfScore(mi, qi, dayIdx, score) {');
const ssEnd = app.indexOf('\n  },', ssStart);
const selfScore = app.slice(ssStart, ssEnd);
ok(ssStart >= 0 && ssEnd > ssStart, '定位到 _selfScore 函数体');
ok(/_markReadPass\(dayIdx, mi, qi, score\)/.test(selfScore),
  '★ 自评通过也把「已读」落账（原来只画界面不落账）');
ok(/_unlockNextIfCurrent\(mi, qi\)/.test(selfScore),
  '★ 自评通过也点亮底部「下一题」');
ok(/if \(passed\) \{[\s\S]*_markReadPass/.test(selfScore),
  '落账只在 passed 分支，没通过不放行');

section('[3] 渲染兜底：已通过仍锁住则补亮');
ok(/this\._selfHealSpeakingGate\(\)/.test(app), '渲染后调用门禁自愈（v255 已泛化为全题型）');
const shStart = app.indexOf('  _selfHealGate(quiet) {');
const shEnd = app.indexOf('\n  },', shStart);
const selfHeal = app.slice(shStart, shEnd);
ok(shStart >= 0 && shEnd > shStart, '定位到 _selfHealGate 函数体（v252 入口已并入）');
const sdStart = app.indexOf('  _stepDefinitelyDone(step, dayIdx) {');
const sdEnd = app.indexOf('\n  },', sdStart);
const stepDone = app.slice(sdStart, sdEnd);
ok(/step\.kind === 'speaking'/.test(stepDone)
  && /_speakingGateOpen\(step\.mi, step\.qi, dayIdx\)/.test(stepDone),
  '★ 口语仍只认状态门真开才补亮');
ok(/其余题型（错词等）解锁判据不同，不在这里乱动/.test(stepDone)
  && /return false/.test(stepDone),
  '★ 只管有正向证据的题，不碰错词恒开判据（v138 红线；v261 逐句题改为凭 _gatePassHas 正向标记）');
ok(/nb\.disabled = false/.test(selfHeal) && /nb\.classList\.add\('nudge'\)/.test(selfHeal),
  '补亮时加 nudge 提示');
ok(/_unlockNextIfCurrent\(mi, qi\)/.test(app) && /_stepBelongsTo\(mi, qi\)/.test(app),
  '点亮入口仍走 _stepBelongsTo，晚到回调不许带开下一题');

section('[4] 异常页弱网秒开');
ok(/AbortSignal\.timeout\(6000\)/.test(api), '★ listIssues 有 6 秒硬超时');
ok(/'issues timeout'/.test(api), '老 WebView 用 Promise.race 兜底超时');
ok(/const warm = this\._warmIssues\(true, false\);/.test(app), '无缓存时后台拉取');
ok(/setTimeout\(function \(\) \{ r\(null\); \}, 1800\)/.test(app),
  '★ 无缓存首屏 1.8 秒竞速，不再死等网络');
ok(/bgLoading = true/.test(app), '后台拉取时标记骨架态');
ok(/正在读取最新记录，马上显示/.test(app), '骨架态有明确提示文案');
ok(!/const fresh = await this\._warmIssues\(true, false\);/.test(app),
  '旧的「直接 await 一趟网络」已移除');

console.log('\n' + (fail === 0
  ? '✅ v252 门禁 ' + pass + ' 项全部通过'
  : '❌ v252 门禁 ' + fail + '/' + (pass + fail) + ' 项失败'));
process.exit(fail === 0 ? 0 : 1);
