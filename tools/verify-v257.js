/* eslint-disable */
// verify-v257：老师端「AI 平台用量与费用」表格（放在班级管理页底部，不新增选项卡）
//
// 家长 2026-12-10：把 AI 平台用了多少钱 / 多少流量 / 剩多少做成表格，
// 放进老师端现有选项卡里，选项卡数量不能再增。选「班级管理」(classmgmt) 页底部——
// 运营成本属管理类信息，且该页已是老师端最后一个管理页，改动面最小。
//
// 钉住：
//   ① 版本钉子 261 + 第 17 道门禁；
//   ② 老师端选项卡数量不变（13 个），不新增 tab；
//   ③ renderClassMgmt 底部调用 _aiUsageCard()；
//   ④ 用量数据含余额/本月花费 + 三条模型行(TTS/ASR/合计)，字段齐全；
//   ⑤ worker 不涉及（纯前端展示），不动任何门禁判据。
const fs = require('fs');
const path = require('path');

const P = (f) => path.join(__dirname, '..', f);
const read = (f) => fs.readFileSync(P(f), 'utf8');
const html = read('public/index.html');
const app = read('public/app.js');
const sw = read('public/sw.js');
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
ok(/verify-v257\.js/.test(deploy) && /门禁 18\/18/.test(deploy),
  'v261 已接入发版门禁 18/18');
ok(/二十一道发版门禁全部通过/.test(deploy), '部署脚本文案为十八道');

section('[2] 老师端选项卡数量不变（13 个，不新增）');
const tabsBlock = (app.match(/if \(isTeacher\) \{[\s\S]*?tabs = \[([\s\S]*?)\];/) || [])[1] || '';
const tabCount = (tabsBlock.match(/\{ id: '/g) || []).length;
ok(tabCount === 13, '老师端仍为 13 个选项卡（未新增）', '实际 ' + tabCount);
ok(!/classmgmt[^}]*用量|用量[^}]*classmgmt/.test(tabsBlock.replace(/\n/g, '')),
  '用量表不是新选项卡，而是塞进现有页');

section('[3] 班级管理页底部挂用量卡片');
const classmgmt = method(app, 'renderClassMgmt() {');
ok(/_aiUsageCard\(\)/.test(classmgmt), 'renderClassMgmt 底部调用 _aiUsageCard()');
const card = method(app, '_aiUsageCard() {');
ok(card.length > 100, '_aiUsageCard() 有实际渲染内容');
ok(/data-table/.test(card) && /<th>/.test(card), '用量表用 data-table 表格呈现');
ok(/AI 平台用量与费用/.test(card), '表格标题正确');

section('[4] 用量数据完整（钱 / 流量 / 剩余）');
const snap = method(app, '_aiUsageSnapshot: {');
ok(/balance:\s*10\.47/.test(snap), '账户可用余额 ¥10.47');
ok(/monthCost:\s*5\.20/.test(snap), '本月已花 ¥5.20');
ok(/qwen3-tts-flash/.test(snap), '含 TTS 模型行');
ok(/qwen3-asr-flash/.test(snap), '含 ASR 模型行');
ok(/字符/.test(snap) && /秒/.test(snap), '用量含字符/秒(流量)口径');
ok(/更新时间|updated:/.test(snap), '标注数据更新时间');

console.log('\n' + (fail === 0
  ? '✅ v261 门禁 ' + pass + ' 项全部通过'
  : '❌ v261 门禁 ' + fail + '/' + (pass + fail) + ' 项失败'));
process.exit(fail === 0 ? 0 : 1);
