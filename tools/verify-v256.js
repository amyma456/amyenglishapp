/* eslint-disable */
// verify-v256：学生卡住自助脱困（自己点跳过继续 + 通知老师）
//
// 家长 2026-12-10：卡住不必等老师判过 —— 学生自己点一下「跳过这题继续」
// 就能往下做，同时给老师发一条"XX 卡住了、自己点跳过继续了"的通知。
//
// 钉住：
//   ① 版本钉子 261 + 第 16 道门禁；
//   ② 求救框只在 _issue() 判定真卡住后出现，self_skip 自己不会再弹回来；
//   ③ studentSelfSkip 落账（_markReadPass）后走正常 nextStep，不改门禁判据；
//   ④ worker 有 self_skip 文案与专门的"不用你处理"通知正文。
const fs = require('fs');
const path = require('path');

const P = (f) => path.join(__dirname, '..', f);
const read = (f) => fs.readFileSync(P(f), 'utf8');
const html = read('public/index.html');
const app = read('public/app.js');
const api = read('public/api.js');
const sw = read('public/sw.js');
const worker = read('worker/src/index.js');
const deploy = read('tools/deploy-cf.sh');

let pass = 0, fail = 0;
function ok(cond, msg) {
  if (cond) { pass++; console.log('  ok   ' + msg); }
  else { fail++; console.log('  FAIL ' + msg); }
}
function section(s) { console.log('\n' + s); }
function method(src, sig) {
  const s = src.indexOf(sig);
  if (s < 0) return '';
  const e = src.indexOf('\n  },', s);
  return e > s ? src.slice(s, e) : '';
}

section('[1] 版本钉子 261');
const meta = (html.match(/name="app-version" content="(\d+)"/) || [])[1];
const swV = (sw.match(/var V = (\d+);/) || [])[1];
ok(meta === '261' && swV === '261', 'index.html / sw.js 都是 v261', meta + '/' + swV);
ok(/CACHE_NAME = 'amy-english-v261'/.test(sw), 'SW 缓存名 v261');
const refs = (html.match(/[a-zA-Z0-9_.-]+\.js\?v=(\d+)/g) || [])
  .map((s) => s.match(/\?v=(\d+)/)[1]);
ok(refs.length === 11 && refs.every((v) => v === '261'),
  '首页 11 处脚本/预加载 ?v=261', refs.length + ' 处');
ok(/verify-v256\.js/.test(deploy) && /门禁 18\/18/.test(deploy),
  'v256 已接入发版门禁 18/18');
ok(/二十一道发版门禁全部通过/.test(deploy), '部署脚本文案为十八道');

section('[2] 学生端：卡住才给求救框，平时无出口');
const issue = method(app, '  _issue(type, detail, extra) {');
ok(/_showStuckRelief\(type\)/.test(issue), '★ 只在 _issue 上报异常时弹求救框');
const show = method(app, '  _showStuckRelief(type) {');
ok(show.length > 0, '定位到 _showStuckRelief');
ok(/if \(type === 'self_skip'\) return;/.test(show), '★ self_skip 回执不会再把求救框弹回来');
ok(/this\.isTeacher\(\)/.test(show) && /currentTab !== 'today'/.test(show),
  '求救框只在学生端 today 页出现');
const skip = method(app, '  studentSelfSkip(type) {');
ok(skip.length > 0, '定位到 studentSelfSkip');
ok(/_markReadPass\(day, mi, qi, 60\)/.test(skip), '★ 自助跳过也按通过落账（进度不回退）');
ok(/_issue\('self_skip'/.test(skip), '★ 自助跳过上报 self_skip 通知老师');
ok(/nextStep\(\)/.test(skip), '★ 走正常 nextStep，不改门禁判据');
ok(/_stepGateOpen/.test(skip) === false && /force/.test(skip) === false,
  '没有绕开状态门或塞 force（老红线不破）');
ok(/amy-stuck-relief/.test(app), '求救框 DOM 落点存在');
ok(/amy-stuck-relief\{/.test(html) && /\.asr-go\{/.test(html), '求救框样式已加');

section('[3] 服务端：自助跳过的通知文案');
ok(/self_skip: '卡住后自己跳过继续了'/.test(worker), 'ISSUE_CN 有 self_skip 标签');
ok(/r\.issue_type === 'self_skip'/.test(worker), 'alertTitle / alertBody 识别 self_skip');
ok(/卡住了，自己点跳过继续了/.test(worker) && /不用你处理/.test(worker),
  '★ 通知正文是"自己跳过继续了（不用你处理）"');

section('[4] 三处题型标签补齐');
ok((app.match(/self_skip:/g) || []).length >= 3, '前端三处 issue 标签都含 self_skip');

console.log('\n' + (fail === 0
  ? '✅ v256 门禁 ' + pass + ' 项全部通过'
  : '❌ v256 门禁 ' + fail + '/' + (pass + fail) + ' 项失败'));
process.exit(fail === 0 ? 0 : 1);
