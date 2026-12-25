/* eslint-disable */
// verify-v269：打卡监控弱网兜底 —— 账本按学生收窄 + 请求 20 秒超时不再无限转圈
//
// 家长 2026-12-24 20:33 反馈进打卡监控转很久还没进去。v268 已消除 N+1 查询，
// 但当前网络抖动下仍出现 TLS 14 秒、请求 60~90 秒无应答；v269 再收窄账本
// 查询范围（只查本次涉及的天/编号/姓名），并给 fetchCheckins 加 20 秒超时，
// 让界面给出明确回执而不是永远停在"正在从后台拉取…"。
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const workerSrc = read('worker/src/index.js');
const apiSrc = read('public/api.js');
const htmlSrc = read('public/index.html');
const swSrc = read('public/sw.js');
const deploySrc = read('tools/deploy-cf.sh');

let pass = 0, fail = 0;
function ok(cond, msg, extra) {
  if (cond) { pass++; console.log('  ok   ' + msg); }
  else { fail++; console.log('  FAIL ' + msg + (extra !== undefined ? '  [' + extra + ']' : '')); }
}
function section(s) { console.log('\n' + s); }

section('[1] 服务端账本查询只覆盖本次涉及的人与天');
ok(/async function loadProgressLedgerMap\(db, week, rows, cls\)/.test(workerSrc),
  '账本函数接收本次 checkins 行与班级名');
ok(/day_idx IN \(/.test(workerSrc) && /const days = \[\], ids = \[\], names = \[\], seen = \{\}/.test(workerSrc),
  '按天/编号/姓名去重收窄');
ok(/args\.length \+ ids\.length \+ names\.length <= 80/.test(workerSrc)
  && /student_id = \?/.test(workerSrc) && /student_name = \?/.test(workerSrc),
  '参数上限保护 + 编号/姓名双路认领');
ok(/else if \(cls\)/.test(workerSrc)
  && /student_class = \?/.test(workerSrc),
  '参数超限时退回班级 + 空班级兜底');
ok(/const ledger = await loadProgressLedgerMap\(db, week, \(r && r\.results\) \|\| \[\], cls\)/.test(workerSrc),
  'GET /api/checkins 传入实际行集');

section('[2] 学生端 fetchCheckins 弱网超时兜底');
ok(/typeof AbortController === 'function'/.test(apiSrc)
  && /ctl\.abort\(\); \}, 20000\)/.test(apiSrc),
  '20 秒无响应主动中止，不再无限转圈');
ok(/signal: ctl \? ctl\.signal : undefined/.test(apiSrc),
  'AbortSignal 接进 fetch');
ok(/finally \{ if \(timer\) clearTimeout\(timer\); \}/.test(apiSrc),
  '正常完成立即清定时器');
ok(/catch \(e\) \{ console\.warn\('fetchCheckins failed:', e\); return null; \}/.test(apiSrc),
  '失败仍返回 null（不把全班抹成未打卡）');

section('[3] 版本与门禁');
ok(/app-version" content="271"/.test(htmlSrc), 'index.html app-version=269');
ok((htmlSrc.match(/\?v=271/g) || []).length === 11, '首页 11 处 ?v=271');
ok(/amy-english-v271/.test(swSrc) && /var V = 271;/.test(swSrc), 'sw.js 缓存名 / V = 269');
ok(!/amy-english-v26[0-8]/.test(swSrc), '无 26x 旧缓存名残留');
ok(/verify-v269\.js/.test(deploySrc) && /门禁 29\/29/.test(deploySrc), 'deploy-cf.sh 接入第 29 道门禁');
ok(/verify-v268\.js/.test(deploySrc) && /verify-v263\.js/.test(deploySrc), '前序门禁保留');

console.log('\n' + (fail === 0
  ? '✅ v269 门禁 ' + pass + ' 项全部通过'
  : '❌ v269 门禁 ' + fail + '/' + (pass + fail) + ' 项失败'));
process.exit(fail === 0 ? 0 : 1);
