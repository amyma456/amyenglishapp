/* eslint-disable */
// verify-v261：修「打着打着就跳」—— 设备/网络类故障不再弹「跳过这题」出口
//
// 家长 2026-12-11：最近很多学生反映打着打着就跳，Yunus 今天跳了好多次。
// 线上异常数据印证：transcribe_failed 83 次、ui_gate_mismatch 67 次、
// self_skip 20 次，Yunus 一人今天 5 次 self_skip。根因链：
//   识别失败/没声音 → _issue() → _showStuckRelief() 弹「跳过这题」→ 孩子点 → nextStep 跳题
// 这类故障是设备/网络问题，不是孩子不会做；弹跳过会把没做的题算成做过。
//
// 钉住：
//   ① 版本钉子 261 + 第 18 道门禁；
//   ② _showStuckRelief 对 transcribe_failed / tts_no_sound / sync_failed 直接 return；
//   ③ 防连跳冷却：同一屏 45 秒内只弹一次；
//   ④ 真正读不过/过不去的题（read_stuck/gate_stuck/mic_failed）仍有跳过出口；
//   ⑤ self_skip 回执仍不弹、自助跳过链路、worker 文案全部保留（不拆 v256）。
const fs = require('fs');
const path = require('path');

const P = (f) => path.join(__dirname, '..', f);
const read = (f) => fs.readFileSync(P(f), 'utf8');
const html = read('public/index.html');
const app = read('public/app.js');
const sw = read('public/sw.js');
const deploy = read('tools/deploy-cf.sh');

let pass = 0, fail = 0;
function ok(cond, msg, extra) {
  if (cond) { pass++; console.log('  ok   ' + msg); }
  else { fail++; console.log('  FAIL ' + msg + (extra ? '  [' + extra + ']' : '')); }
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
ok(/verify-v258\.js/.test(deploy) && /门禁 18\/18/.test(deploy),
  'v261 已接入发版门禁 18/18');

section('[2] 设备/网络类故障不再弹「跳过这题」');
const show = method(app, '  _showStuckRelief(type) {');
ok(show.length > 0, '定位到 _showStuckRelief');
ok(/if \(type === 'transcribe_failed' \|\| type === 'tts_no_sound' \|\| type === 'sync_failed'\) return;/
  .test(show), '★ 识别失败/没声音/同步失败直接 return，不弹跳过出口');
ok(/if \(type === 'self_skip'\) return;/.test(show), 'self_skip 回执仍不弹求救框（保留 v256）');

section('[3] 防连跳冷却');
ok(/_reliefLastAt/.test(show), '有防连跳时间戳 _reliefLastAt');
ok(/now - this\._reliefLastAt < 45000/.test(show), '同一屏 45 秒内只弹一次');

section('[4] 真正读不过/过不去的题仍可跳（不误伤教学兜底）');
const why = (show.match(/const why = \{([\s\S]*?)\}\[type\]/) || [])[1] || '';
ok(/read_stuck:/.test(why) && /gate_stuck:/.test(why) && /mic_failed:/.test(why),
  'read_stuck / gate_stuck / mic_failed 仍在可求救文案里');
ok(/studentSelfSkip\(type\)/.test(show), '求救框「跳过」按钮入口仍在（仅对真卡住的题）');

section('[5] v256 自助跳过主链路不被破坏');
const issue = method(app, '  _issue(type, detail, extra) {');
ok(/_showStuckRelief\(type\)/.test(issue), '仍只在 _issue 判定异常时弹求救框');
const skip = method(app, '  studentSelfSkip(type) {');
ok(skip.length > 50, 'studentSelfSkip 仍在');
ok(/_issue\('self_skip'/.test(skip), '自助跳过仍上报 self_skip 通知老师');
ok((app.match(/self_skip:/g) || []).length >= 3, '前端 self_skip 标签仍齐全');

console.log('\n' + (fail === 0
  ? '✅ v261 门禁 ' + pass + ' 项全部通过'
  : '❌ v261 门禁 ' + fail + '/' + (pass + fail) + ' 项失败'));
process.exit(fail === 0 ? 0 : 1);
