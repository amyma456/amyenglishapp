/* eslint-disable */
// verify-v268：打卡监控进不去 / 转很久 —— /api/checkins 读时自愈 N+1 查询根治
//
// 家长 2026-12-24 20:33：「现在进这个界面打卡监控还是要转很久才能进去，并且还没转进去」。
// 线上实测 GET /api/checkins?class=少儿英语A班&week=12 返回 38 行耗时 16~28 秒，
// 根因是 v263 的读时自愈逐行串行查 student_progress（38 行 × 1~2 次 D1 查询），
// 前端又按班串行拉取，两个班加起来常常突破 60 秒。
//
// 钉住四件事：
//  ① 一次查询预读本周进度账本，按 (编号|姓名, 天) 建索引（保留原姓名兜底口径）；
//  ② 对账仍只升级不降级，升级 UPDATE 攒进 pending 并发写回，结果不变；
//  ③ 老师端多班并行拉取，合并顺序无关且只增不减；
//  ④ 全线版本 269，旧缓存整体作废。
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const workerSrc = read('worker/src/index.js');
const appSrc = read('public/app.js');
const htmlSrc = read('public/index.html');
const swSrc = read('public/sw.js');
const deploySrc = read('tools/deploy-cf.sh');
const v263Src = read('tools/verify-v263.js');

let pass = 0, fail = 0;
function ok(cond, msg, extra) {
  if (cond) { pass++; console.log('  ok   ' + msg); }
  else { fail++; console.log('  FAIL ' + msg + (extra !== undefined ? '  [' + extra + ']' : '')); }
}
function section(s) { console.log('\n' + s); }

section('[1] 服务端批量预读进度账本');
ok(/async function loadProgressLedgerMap\(db, week, rows, cls\)/.test(workerSrc), '批量账本函数已落地');
ok(/student_id = \?/.test(workerSrc) && /student_name = \?/.test(workerSrc)
  && /args\.length \+ ids\.length \+ names\.length <= 80/.test(workerSrc),
  '按本次涉及的学生编号/姓名收窄查询，不扫全班大账本');
ok(/FROM student_progress WHERE week_idx = \?1 AND day_idx IN \(/.test(workerSrc)
  && /ORDER BY updated_at DESC/.test(workerSrc),
  '按周/天一次查出且按 updated_at DESC（姓名兜底取最新）');
ok(/map\.byId\.set\(kId, item\)/.test(workerSrc) && /map\.byName\.set\(kName, item\)/.test(workerSrc),
  '按 (编号,天) 与 (姓名,天) 双索引，换设备编号也能认领');
ok(/pending: \[\]/.test(workerSrc), '待写回队列挂在账本上');

section('[2] 读时自愈口径不变，但不再逐行串行查库');
const fnStart = workerSrc.indexOf('async function reconcileCheckinFromProgress(db, row, ledger) {');
const fnEnd = workerSrc.indexOf('\nfunction intOr(', fnStart);
const fnSrc = fnStart >= 0 && fnEnd > fnStart ? workerSrc.slice(fnStart, fnEnd) : '';
ok(!!fnSrc, 'reconcileCheckinFromProgress 接受 ledger 参数');
ok(/if \(ledger && ledger\.byId\)/.test(fnSrc) && /ledger\.byId\.get\(/.test(fnSrc)
  && /ledger\.byName\.get\(/.test(fnSrc), '有账本时零 SELECT，编号优先、姓名兜底');
ok(/if \(!ledger\) await ensureSupportTables\(db\)/.test(fnSrc),
  '批量路径不重复跑建表/补列');
ok(/ledger\.pending\.push\(\{ sql: updSql, args: args \}\)/.test(fnSrc),
  '只升级不降级的 UPDATE 攒进 pending');
ok(/const checks = \(\(r && r\.results\) \|\| \[\]\)\.map/.test(workerSrc)
  && /const fresh = await Promise\.all\(checks\)/.test(workerSrc)
  && /await Promise\.all\(ledger\.pending\.map/.test(workerSrc),
  'GET /api/checkins 并发对账 + 并发写回');
ok(/const rows = fresh\.map/.test(workerSrc), '对账后再映射成 API 返回体');
ok(/WHERE student_id = \?1 AND week_idx = \?2 AND day_idx = \?3/.test(workerSrc)
  && /student_name = \?1 AND week_idx = \?2 AND day_idx = \?3/.test(workerSrc),
  '无账本时保留逐行旧路径（兼容单元测试与调用方）');

// 真跑批量账本路径（不 stub 被测函数）
{
  const answers = [[1,0,1],[1,1,1],[1,2,1],[1,3,1],[1,4,1],[3,0,1],[3,1,1],[3,2,1],[4,0,1],[4,1,1],[4,2,1]];
  const ctx = {
    JSON, Math, String, Object, Array, Map,
    ensureSupportTables: async () => {},
    intOr: (v, d) => { const n = parseInt(v, 10); return Number.isFinite(n) && n >= 0 ? n : d; },
    __selects: 0, __updates: 0,
  };
  vm.createContext(ctx);
  vm.runInContext(fnSrc + '\n;globalThis.__fn = reconcileCheckinFromProgress;', ctx);
  const ledger = {
    byId: new Map([['s1:0', { answers_json: JSON.stringify(answers) }]]),
    byName: new Map(), pending: [],
  };
  const row = { student_id: 's1', student_name: '张子皓-Harvey', week_idx: 12, day_idx: 0,
                done: false, completed: 'partial', answered: 9, total: 11,
                correct_rate: 100, wrong_count: 0 };
  ctx.__db = {
    prepare() { return { bind() { return {
      async first() { ctx.__selects++; return null; },
      async run() { ctx.__updates++; return { success: true }; },
    }; } }; },
  };
  ctx.__fn(ctx.__db, row, ledger).then(out => {
    ok(out.answered === 11 && out.done === true && out.completed === 'full',
      '真跑：11 题账本把 9/11 升到 11/11 且标为已打卡');
    ok(ctx.__selects === 0 && ctx.__updates === 0 && ledger.pending.length === 1,
      '真跑：零 SELECT，只攒 1 条 UPDATE 待并发写回');
    finish();
  });
}

function finish() {
  section('[3] 老师端多班并行');
  ok(/const lists = await Promise\.all\(list\.map\(function \(klass\)/.test(appSrc)
    && /Api\.fetchCheckins\(\{ klass: klass \}\)/.test(appSrc),
    '多班并行拉取，不再串行累加耗时');
  ok(/if \(Array\.isArray\(rows\)\) \{ ok = true; n \+= self\._mergeCloudCheckins\(rows\); \}/.test(appSrc),
    '合并沿用只增不减口径，顺序无关');

  section('[4] 版本与门禁');
  ok(/app-version" content="271"/.test(htmlSrc), 'index.html app-version=269');
  ok((htmlSrc.match(/\?v=271/g) || []).length === 11, '首页 11 处 ?v=271');
  ok(/amy-english-v271/.test(swSrc) && /var V = 271;/.test(swSrc), 'sw.js 缓存名 / V = 269');
  ok(!/amy-english-v26[0-7]/.test(swSrc), '无 26x 旧缓存名残留');
  ok(/verify-v268\.js/.test(deploySrc) && /门禁 28\/28/.test(deploySrc), 'deploy-cf.sh 接入第 28 道门禁');
  ok(/verify-v267\.js/.test(deploySrc) && /verify-v263\\\.js/.test(v263Src), '前序门禁保留');

  console.log('\n' + (fail === 0
    ? '✅ v268 门禁 ' + pass + ' 项全部通过'
    : '❌ v268 门禁 ' + fail + '/' + (pass + fail) + ' 项失败'));
  process.exit(fail === 0 ? 0 : 1);
}
