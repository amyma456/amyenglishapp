/* eslint-disable */
// verify-v255：跨周 / 名单同步换 id 的进度水位保护
//
// 线上证据（2026-12-08）：/api/progress?phone=13895176872（York）
//   w9 d6 student_id=s1792559812193 step=29
//   w10 d0 student_id=s1792561610073 step=30
// 学生端 v246 会把旧 student_id 的云端账本整条丢掉，本机按答题记录反推就
// 停在模块第一屏 —— 家长看到的「做到几十题又回第 1/6 题」。
//
// 钉住：
//   ① 服务端按手机号+天跨周算最高水位，max_step_idx 只增不减；
//   ② /api/progress/floor 给一张小水位表，回包带 floor / regression；
//   ③ 学生端认领旧 id 的账本，越界 step 夹到最后一题而不是丢弃；
//   ④ 本机恢复不得低于水位；版本钉子 261 + 第 15 道门禁。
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
ok(!/\?v=254\b/.test(html) && !/\?v=25[0-3]\b/.test(html), '没有旧版本脚本引用');
ok(/verify-v255\.js/.test(deploy) && /门禁 15\/17/.test(deploy),
  'v255 已接入发版门禁 15/17');
ok(/二十一道发版门禁全部通过/.test(deploy), '部署脚本文案为十八道');

section('[2] 服务端：手机号水位只增不减');
ok(/max_step_idx  INTEGER NOT NULL DEFAULT 0/.test(worker), '★ 进度表新增水位列');
ok(/ALTER TABLE student_progress ADD COLUMN max_step_idx/.test(worker), '老库幂等补列');
ok(/UPDATE student_progress SET max_step_idx = step_idx WHERE max_step_idx < step_idx/.test(worker),
  '历史行用水位回填');
const prStart = worker.indexOf('async function progressApi');
const pr = prStart >= 0
  ? worker.slice(prStart, worker.indexOf('// The report path is open', prStart)) : '';
ok(pr.length > 0, '定位到 progressApi');
ok(/SELECT MAX\(step_idx\) AS s, MAX\(max_step_idx\) AS m FROM student_progress WHERE phone = \?1 AND day_idx = \?2/.test(pr),
  '★ 水位按手机号 + 天跨周取最大值');
ok(/Math\.max\(step, floor, intOr\(prev && prev\.step_idx, 0\)\)/.test(pr),
  '★ 上报坐标不低于水位');
ok(/max_step_idx = MAX\(student_progress\.max_step_idx, excluded\.max_step_idx\)/.test(pr),
  '★ 写库时水位也只增不减');
ok(/floor: floor,[\s\S]{0,80}regression: step < floor/.test(pr),
  '回包带权威水位和回退标记');
ok(/url\.pathname === '\/api\/progress\/floor'/.test(pr), '★ 新增水位查询接口');
ok(/floors\[String\(r\.day_idx\)\]/.test(pr), '水位表按天索引');

section('[3] 学生端：认领旧 id 账本，恢复不得低于水位');
const rc = method(app, 'async _restoreCloudProgress');
ok(rc.length > 0, '定位到 _restoreCloudProgress');
ok(!/if \(r\.student_id && String\(r\.student_id\) !== String\(sid\)\) return;/.test(rc),
  '★ 不再因名单 id 变化丢弃旧云端账本');
ok(/Api\.fetchProgressFloors\(this\.state\.phone\)/.test(rc), '★ 登录时拉水位表');
ok(/Math\.min\(cs, Math\.max\(0, steps\.length - 1\)\)/.test(rc),
  '★ 越界 step 夹到最后一题，不再整条丢弃');
ok(/target > this\.state\.stepIdx/.test(rc), '位置只前进不后退');
ok(/this\._progressFloorSave\(day, dayFloor\)/.test(rc), '服务端水位落到本机');
const rs = method(app, '_resumeStepIdx(dayIdx)');
ok(/const f = this\._progressFloor\(dayIdx\)/.test(rs)
  && /if \(f > s\) s = Math\.min\(f, Math\.max\(0, steps\.length - 1\)\)/.test(rs),
  '★ 本机按答题反推也不会低于水位');
const pf = method(app, '_progressFloors()');
const pk = method(app, '_progFloorKey()');
ok(/amyProgressFloorV1_/.test(pk) && /this\.state\.phone/.test(pk)
  && /_progFloorKey\(\)/.test(pf), '本机水位按手机号分 key');
const rpp = method(app, '_reportProgress(dayIdx, immediate)');
ok(/self\._progressFloorSave\(day, f\)/.test(rpp), '★ 上报回包同步抬升本机水位');
ok(/fetchProgressFloors\(phone\)/.test(api), 'api.js 提供水位查询方法');

console.log('\n' + (fail === 0
  ? '✅ v255 门禁 ' + pass + ' 项全部通过'
  : '❌ v255 门禁 ' + fail + '/' + (pass + fail) + ' 项失败'));
process.exit(fail === 0 ? 0 : 1);
