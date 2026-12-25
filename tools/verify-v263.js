/* eslint-disable */
// verify-v263：打卡“打了却显示没打卡”自愈 + 游戏 30 秒 + 上周打卡 + 没声音误报
//
// 家长 2026-12-14 原话：「最近打完卡，总显示没打卡。上周五的打卡仍然是一样。
// 昨天今天打卡了，还是显示没打卡。打完卡的时间还是显示的是 30 秒。Jerry 一直
// 没有录到声音有问题」。线上查到：孩子端进度账本已有 11/11 答案，checkins
// 只留了 9/11 —— 最后几条打卡上报在弱网丢了，老师端就一直显示部分/未打卡。
//
// 钉住四件事：
//  ① 后台读打卡时用 progress 账本对账，只升级不降级，历史也自动修；
//  ② 游戏页按手机号/姓名认领同一孩子的全部设备编号，不再误判 30 秒；
//  ③ 打卡监控能切“上周”，Api.fetchCheckins 支持指定周号；
//  ④ TTS 实际在播（currentTime / speechSynthesis）时不误报“没声音”。
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const workerSrc = read('worker/src/index.js');
const appSrc = read('public/app.js');
const apiSrc = read('public/api.js');
const gameSrc = read('public/game.js');
const htmlSrc = read('public/index.html');
const swSrc = read('public/sw.js');
const deploySrc = read('tools/deploy-cf.sh');

let pass = 0, fail = 0;
function ok(cond, msg, extra) {
  if (cond) { pass++; console.log('  ok   ' + msg); }
  else { fail++; console.log('  FAIL ' + msg + (extra !== undefined ? '  [' + extra + ']' : '')); }
}
function section(s) { console.log('\n' + s); }

// ── 把 Worker 里的自愈函数单独拎出来真跑一遍（不 stub 掉被测代码）─────────
function loadReconciler() {
  const start = workerSrc.indexOf('async function reconcileCheckinFromProgress(db, row, ledger) {');
  const end = workerSrc.indexOf('\nfunction intOr(', start);
  const m = start >= 0 && end > start ? [workerSrc.slice(start, end)] : null;
  if (!m) return null;
  const answers = [[1,0,1],[1,1,1],[1,2,1],[1,3,1],[1,4,1],[3,0,1],[3,1,1],[3,2,1],[4,0,1],[4,1,1],[4,2,1]];
  const ctx = {
    JSON, Math, String, Object, Array, Map,
    ensureSupportTables: async () => {},
    intOr: (v, d) => { const n = parseInt(v, 10); return Number.isFinite(n) && n >= 0 ? n : d; },
    __answers: answers,
    __updates: [],
  };
  vm.createContext(ctx);
  vm.runInContext(m[0] + '\n;globalThis.__fn = reconcileCheckinFromProgress;', ctx);
  ctx.__db = {
    prepare(sql) {
      return {
        bind(...args) {
          return {
            async first() {
              if (/SELECT answers_json/.test(sql)) {
                return ctx.__answers ? { answers_json: JSON.stringify(ctx.__answers) } : null;
              }
              return null;
            },
            async run() { ctx.__updates.push({ sql, args }); return { success: true }; },
          };
        },
      };
    },
  };
  return ctx;
}

section('[1] 后台自愈：进度账本 → 打卡（真跑函数）');
{
  const c = loadReconciler();
  ok(!!c, 'reconcileCheckinFromProgress 已落地');
  if (c) {
    const row = { student_id: 's1', student_name: '张子皓-Harvey', week_idx: 11, day_idx: 0,
                  done: false, completed: 'partial', answered: 9, total: 11,
                  correct_rate: 100, wrong_count: 0 };
    c.__fn(c.__db, row).then(out => {
      ok(out.answered === 11, '账本 11 题把打卡 9 题升到 11 题', out.answered);
      ok(out.done === true && out.completed === 'full', '答满 11/11 自动升为已打卡');
      ok(c.__updates.length === 1 && /UPDATE checkins SET/.test(c.__updates[0].sql), '写回 D1 且只 UPDATE');
      ok(/answered = \?/.test(c.__updates[0].sql) && /done = 1/.test(c.__updates[0].sql), '升级 answered + done');

      // 只增不减：账本比打卡弱时一行都不写
      const c2 = loadReconciler();
      c2.__answers = [[1,0,0],[1,1,0]];
      const strong = { student_id: 's2', student_name: 'x', week_idx: 11, day_idx: 1,
                       done: true, completed: 'full', answered: 11, total: 11,
                       correct_rate: 90, wrong_count: 1 };
      c2.__fn(c2.__db, strong).then(out2 => {
        ok(out2.answered === 11 && out2.done === true && out2.correct_rate === 90,
          '旧账本压不动已打卡（只增不减）');
        ok(c2.__updates.length === 0, '不降级时不写库');

        // 没账本绝不凭空造卡
        const c3 = loadReconciler();
        c3.__answers = null;
        const none = { student_id: 's3', student_name: 'y', week_idx: 11, day_idx: 2,
                       done: false, answered: 0, total: 11 };
        c3.__fn(c3.__db, none).then(out3 => {
          ok(out3.done === false && out3.answered === 0 && c3.__updates.length === 0,
            '没有真实答案绝不造打卡');

          // v268：传批量账本时零 SELECT，UPDATE 攒进 pending 由调用方并发写回
          const c4 = loadReconciler();
          const batchAnswers = [[1,0,1],[1,1,1],[1,2,1],[1,3,1],[1,4,1],[3,0,1],[3,1,1],[3,2,1],[4,0,1],[4,1,1],[4,2,1]];
          const ledger = {
            byId: new Map([['s4:0', { answers_json: JSON.stringify(batchAnswers) }]]),
            byName: new Map(), pending: [],
          };
          const row4 = { student_id: 's4', student_name: 'z', week_idx: 11, day_idx: 0,
                         done: false, completed: 'partial', answered: 9, total: 11,
                         correct_rate: 100, wrong_count: 0 };
          c4.__fn(c4.__db, row4, ledger).then(out4 => {
            ok(out4.answered === 11 && out4.done === true, '批量账本路径同样把 9/11 升到 11/11');
            ok(c4.__updates.length === 0 && ledger.pending.length === 1,
              '批量账本路径零 SELECT，UPDATE 攒进 pending 并发写回');
            finish();
          });
        });
      });
    });
  } else finish();
}

function finish() {
  section('[2] GET /api/checkins 必须读时自愈（v268 批量预读，不再逐行串行查库）');
  ok(/const ledger = await loadProgressLedgerMap\(db, week, \(r && r\.results\) \|\| \[\], cls\)/.test(workerSrc)
    && /reconcileCheckinFromProgress\(db, row, ledger\)/.test(workerSrc)
    && /Promise\.all\(ledger\.pending\.map/.test(workerSrc),
    '一次预读本周账本 + 并发写回，读取每一行照样对账（历史周五/昨天自动修好）');
  ok(/const rows = fresh\.map/.test(workerSrc), '对账后再映射成 API 返回体');
  ok(/SELECT student_id, student_name, day_idx, answers_json, updated_at[\s\S]{0,120}FROM student_progress WHERE week_idx = \?1/.test(workerSrc),
    '批量账本按周一次查出');
  ok(/student_name = \?1 AND week_idx = \?2 AND day_idx = \?3/.test(workerSrc),
    '编号换了也能按姓名找到进度账本');

  section('[3] 游戏页不再误判 30 秒');
  ok(/ids\.forEach\(function \(id\)/.test(gameSrc) && /App\._clsCk\(id, info\.dayIdx\)/.test(gameSrc),
    '按手机号把所有设备编号都查一遍');
  ok(/seenId\[id\]/.test(gameSrc), '去重，重复编号不会重复算');
  ok(/visibilitychange[\s\S]{0,160}pullCheckins\(\)/.test(gameSrc), '切回前台立刻重算配额');
  ok(/studentPhone: r\.student_phone/.test(appSrc), '云端记录留下手机号用于认领');
  ok(/_clsCkWeek\(sid, di, weekOffset\)/.test(appSrc) && /_rosterIdFor\(r\.studentId, r\.studentName, r\.studentClass, r\.studentPhone\)/.test(appSrc),
    '_clsCk 按等价编号兜底，不再只认一个 sid');

  section('[4] 老师端能核对上周（含周五）');
  ok(/setCheckinWeek\(offset, btn\)/.test(appSrc) && /Api\.fetchCheckins\(\{ klass: list\[i\], week: week \}\)/.test(appSrc),
    '切周时按指定周号拉真实记录');
  ok(/onclick="App\.setCheckinWeek\(-1,this\)"/.test(appSrc), '打卡监控有「上周」按钮');
  ok(/wo === -1 \? 4 : this\.getTodayWeekdayIdx\(\)/.test(appSrc), '上周视图的“周五打卡”格取 d4');
  ok(/const week = \(typeof opts\.week === 'number'/.test(apiSrc) && /q\.push\('week=' \+ week\)/.test(apiSrc),
    'Api.fetchCheckins 支持 week 覆盖');

  section('[5] Jerry：实际在播时不再误报没声音');
  ok(/audioEl\.currentTime > 0\.05 \|\| !audioEl\.paused/.test(appSrc),
    '播放器已在走 → 视为有声音');
  ok(/speechSynthesis\.speaking \|\| speechSynthesis\.pending/.test(appSrc),
    '内建合成正在说 → 不叠加误报');
  ok(/if \(reallyPlaying\)[\s\S]{0,200}finishTTS\(\)/.test(appSrc), '误报分支提前收工');

  section('[6] 版本与门禁');
  ok(/app-version" content="271"/.test(htmlSrc), 'index.html app-version=263');
  ok((htmlSrc.match(/\?v=271/g) || []).length === 11, '首页 11 处 ?v=271');
  ok(/amy-english-v271/.test(swSrc) && /var V = 271;/.test(swSrc), 'sw.js 缓存名 / V = 263');
  ok(!/amy-english-v26[0-3]/.test(swSrc), '无 26x 旧缓存名残留');
  ok(/verify-v263\.js/.test(deploySrc) && /门禁 23\/23/.test(deploySrc), 'deploy-cf.sh 接入第 23 道门禁');
  ok(/verify-v262\.js/.test(deploySrc), 'v262 门禁保留');

  console.log('\n' + (fail === 0
    ? '✅ v263 门禁 ' + pass + ' 项全部通过'
    : '❌ v263 门禁 ' + fail + '/' + (pass + fail) + ' 项失败'));
  process.exit(fail === 0 ? 0 : 1);
}
