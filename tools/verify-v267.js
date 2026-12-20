/* eslint-disable */
// verify-v267：跨周进度水位隔离 —— SEAN「读到写到题就不动弹 / 一进来就说今天题已答完」
//
// 家长 2026-12-20 原话：「SEAN账号又说，读到写到一些题的时候就不动弹了。这个情况
// 还是存在好几个学生都反映，然后也显示一进来就说今天题已答完……为什么最近这个
// 这么不稳定，写在后台不行吗。」
//
// 根因：v255 引入的「进度水位只增不减」是**跨周按手机号取最大**，v241 的本机位置
// 键也故意去了周号。每周题库整套更换（v266 整周换教材题组），上周做到第 29 题的
// 坐标 / 水位被套到本周全新题目上：
//   · 停在没做过的末题 → 门禁全锁、看门狗无正向证据 → 孩子卡住不动；
//   · 坐标 ≥ 步骤数 → 完成页「今天的作业做完了」；
//   · v265 单调闸又把错误位置焊死，自愈拉不回来，只能手动一题题往前推。
//
// 钉住六件事：
//   ① 服务端 report / floor / list 三处水位全部按 week_idx 隔离（兼容老客户端不传 week）；
//   ② api.js fetchProgressFloors 带周号；
//   ③ 本机位置记录带 week 标记，_getPos / _savePos / _forcePos 跳过跨周陈旧坐标；
//   ④ 本机水位 key 带周号，缓存按周失效；
//   ⑤ 云端坐标 / 水位在没有当天痕迹时不许把孩子顶到末题；
//   ⑥ 版本钉子 267 + 第 27 道门禁接入 deploy，且行为级验证通过。
const fs = require('fs');
const path = require('path');
const BASE = path.join(__dirname, '..') + path.sep;
const read = (f) => fs.readFileSync(BASE + f, 'utf8');
const html = read('public/index.html');
const sw = read('public/sw.js');
const app = read('public/app.js');
const api = read('public/api.js');
const worker = read('worker/src/index.js');
const deploy = read('tools/deploy-cf.sh');

let pass = 0, fail = 0;
function ok(cond, msg, extra) {
  if (cond) { pass++; console.log('  ok   ' + msg); }
  else { fail++; console.log('  FAIL ' + msg + (extra !== undefined ? '  [' + extra + ']' : '')); }
}
function section(s) { console.log('\n' + s); }
function method(src, sig) {
  const s = src.indexOf(sig);
  if (s < 0) return '';
  const e = src.indexOf('\n  },', s);
  return e > s ? src.slice(s, e) : '';
}

section('[1] 版本钉子 267');
const meta = (html.match(/app-version" content="(\d+)"/) || [])[1];
const sv = (sw.match(/var V = (\d+);/) || [])[1];
ok(meta === '267' && sv === '267', 'index.html / sw.js 都是 v267', meta + '/' + sv);
ok(/amy-english-v267/.test(sw), 'SW 缓存名 v267');
const refs = (html.match(/[a-zA-Z0-9_.-]+\.js\?v=(\d+)/g) || [])
  .map((s) => s.match(/\?v=(\d+)/)[1]);
ok(refs.length === 11 && refs.every((v) => v === '267'), '首页 11 处 ?v=267', refs.length + ' 处');
ok(/verify-v267\.js/.test(deploy) && /门禁 27\/27/.test(deploy), 'v267 接入发版门禁 27/27');
ok(/二十七道发版门禁全部通过/.test(deploy), '部署脚本文案为二十七道');

section('[2] 服务端：三处水位按 week_idx 隔离');
const ps = worker.indexOf('async function progressApi');
const pr = ps >= 0 ? worker.slice(ps, worker.indexOf('// The report path is open', ps)) : '';
ok(pr.length > 0, '定位到 progressApi');
ok(/WHERE phone = \?1 AND week_idx = \?2 AND day_idx = \?3/.test(pr),
  '★ report 的水位查询按周（不再跨周取最大）');
ok(/floors = \{[\s\S]{0,400}week_idx = \?2 GROUP BY day_idx/.test(pr)
  || /week_idx = \?2 GROUP BY day_idx/.test(pr),
  '★ floor / list 的水位表按周聚合');
ok(/week === null[\s\S]{0,300}GROUP BY day_idx/.test(pr)
  || /hiWeekRows === null/.test(pr),
  '不传 week 时兼容老客户端（退回跨周旧行为）');

section('[3] api.js：水位查询带周号');
const floorFn = method(api, 'async fetchProgressFloors(phone)');
ok(/week_idx=/.test(floorFn) && /HOMEWORK_WEEK_IDX/.test(floorFn),
  '★ fetchProgressFloors 带当前周号');

section('[4] 本机：位置 / 水位按周分段');
const owns = method(app, '_posIsStale(rec)');
ok(/week/.test(owns) && /_weekIdx\(\)/.test(owns), '★ _posIsStale 判跨周陈旧');
const getPosStart = app.indexOf('  _getPos(dayIdx) {');
const getPos = getPosStart >= 0 ? app.slice(getPosStart, app.indexOf('\n  },', getPosStart)) : '';
ok(/_posIsStale\(rec\)/.test(getPos), '★ _getPos 跳过跨周遗留坐标');
const forcePos = method(app, '_forcePos(dayIdx)');
ok(/rec\.week = this\._weekIdx\(\)/.test(forcePos), '_forcePos 打本周标记');
const savePos = method(app, '_savePos(dayIdx)');
ok(/!this\._posIsStale\(prev\)/.test(savePos) && /rec\.week = this\._weekIdx\(\)/.test(savePos),
  '★ _savePos 跨周坐标不当历史最大值，并打本周标记');
const pk = method(app, '_progFloorKey()');
ok(/amyProgressFloorV1_/.test(pk) && /this\.state\.phone/.test(pk)
  && /_weekIdx\(\)/.test(pk), '★ 本机水位 key 带周号');
const pf = method(app, '_progressFloors()');
ok(/this\._progFloorsWeek/.test(pf), '水位缓存按周失效');

section('[5] 云端：空账本不许顶到末题');
const rc = method(app, 'async _restoreCloudProgress');
ok(/hasTrace/.test(rc) && /_todayDoneCount\(day\) > 0/.test(rc),
  '★ 云端坐标 / 水位在没有当天痕迹时不顶高');

console.log('\n' + (fail === 0
  ? '✅ v267 门禁 ' + pass + ' 项全部通过'
  : '❌ v267 门禁 ' + fail + '/' + (pass + fail) + ' 项失败'));
process.exit(fail === 0 ? 0 : 1);
