/* eslint-disable */
// verify-v271：打卡监控「全班显示没打卡」根治 + 识别失败不再死卡一题
//
// 2026-12-25 家长反馈：MATT 打完卡又显示没打卡、HARVEY 一道题没声音卡住。
// 线上实查：GET /api/checkins?class=... 稳定 500
//   D1_ERROR: near "WHERE": syntax error at offset 89
// 根因是 v268 批量对账里 set.completed 只写了值 "'full'"、少了 "completed = "
// 前缀，拼出 `UPDATE checkins SET ... done = 1, 'full' WHERE ...`。
// 本门禁把这条修复、防连跳红线、版本钉子和线上真实数据冒烟一起钉死。
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const workerSrc = read('worker/src/index.js');
const appSrc = read('public/app.js');
const htmlSrc = read('public/index.html');
const swSrc = read('public/sw.js');
const deploySrc = read('tools/deploy-cf.sh');

let pass = 0, fail = 0;
function ok(cond, msg, extra) {
  if (cond) { pass++; console.log('  ok   ' + msg); }
  else { fail++; console.log('  FAIL ' + msg + (extra !== undefined ? '  [' + extra + ']' : '')); }
}
function section(s) { console.log('\n' + s); }

section('[1] 批量对账写回的 SQL 必须完整（本次 500 的根因）');
ok(/set\.completed = "completed = 'full'";/.test(workerSrc),
  'set.completed 带 completed = 前缀');
ok(!/set\.completed = "'full'";/.test(workerSrc),
  '不再有裸值 "\'full\'" 的坏 SQL');
// 直接用真实的 set 拼一遍，确认 WHERE 前没有裸字面量
const simulated = 'UPDATE checkins SET answered = ?1, correct_rate = ?2, wrong_count = ?3, done = 1, '
  + (/set\.completed = "([^"]+)";/.exec(workerSrc) || [])[1]
  + ' WHERE student_id = ?4 AND week_idx = ?5 AND day_idx = ?6';
ok(/completed = 'full' WHERE/.test(simulated) && !/, 'full' WHERE/.test(simulated),
  '模拟拼出的 UPDATE 语法完整');
ok(/ledger\.pending\.map\(async function \(u\) \{/.test(workerSrc)
  && /try \{ await db\.prepare\(u\.sql\)\.bind\(\.\.\.u\.args\)\.run\(\); \} catch \(e\) \{\}/.test(workerSrc),
  '自愈写回逐条 try/catch，坏 SQL 不再拖垮整班读取');
ok(/const ledger = await loadProgressLedgerMap\(db, week, \(r && r\.results\) \|\| \[\], cls\)/.test(workerSrc),
  '批量预读账本仍保留');

section('[2] 识别失败自愈：只放行连续两次，绝不单次跳题（守 v258 红线）');
ok(/_AUTO_HEAL_KINDS: \{[^}]*transcribe_failed: 1/.test(appSrc),
  'transcribe_failed 纳入自动放行范围');
ok(/if \(type === 'transcribe_failed'\) \{[\s\S]{0,400}this\._tfFail\[key\]\.n < 2\) return;/.test(appSrc),
  '第一次识别失败只记账、不放行');
ok(/t - last\.at >= 20000/.test(appSrc), '20 秒内的重复上报算同一次抖动');
ok(/if \(type === 'transcribe_failed' \|\| type === 'tts_no_sound' \|\| type === 'sync_failed'\) return;/.test(appSrc),
  'v258 红线保留：识别失败不弹「跳过这题」按钮');

section('[3] 版本与门禁');
ok(/app-version" content="271"/.test(htmlSrc), 'index.html app-version=271');
ok((htmlSrc.match(/\?v=271/g) || []).length === 11, '首页 11 处 ?v=271');
ok(/amy-english-v271/.test(swSrc) && /var V = 271;/.test(swSrc), 'sw.js 缓存名 / V = 271');
ok(!/amy-english-v(?:1\d\d|2[0-6]\d|27[0])(?![0-9])/.test(swSrc), '无 v269 旧缓存名残留');
ok(/verify-v271\.js/.test(deploySrc) && /门禁 30\/30/.test(deploySrc), 'deploy-cf.sh 接入第 30 道门禁');
ok(/smoke-online\.js/.test(deploySrc), '部署后强制跑线上真实数据冒烟');
ok(fs.existsSync(path.join(root, 'tools/smoke-online.js')), '线上冒烟脚本存在');
ok(/verify-v269\.js/.test(deploySrc) && /verify-v263\.js/.test(deploySrc), '前序门禁保留');

console.log('\n' + (fail === 0
  ? '✅ v271 门禁 ' + pass + ' 项全部通过'
  : '❌ v271 门禁 ' + fail + '/' + (pass + fail) + ' 项失败'));
process.exit(fail === 0 ? 0 : 1);
