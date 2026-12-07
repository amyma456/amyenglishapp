// verify-v241.js — 三道"永久保险"：进度不回退 / 没读不放行 / 每天固定 30
//
// 家长 2026-11-30：YUNUS 做到 32 题退回第 2/6 题；只选不读也能下一题；
// 今天题量 39 道。三样都"一更新就容易复发"，要求设保险。
// 本版把三条行为钉成发版门禁（deploy-cf.sh 四道门禁），
// 并修好当前数据（W10 等超标天裁回 30）。
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const app = fs.readFileSync(path.join(root, 'public/app.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'public/index.html'), 'utf8');
const sw = fs.readFileSync(path.join(root, 'public/sw.js'), 'utf8');
const deploy = fs.readFileSync(path.join(root, 'tools/deploy-cf.sh'), 'utf8');

let pass = 0, fail = 0;
function ok(cond, msg, extra) {
  if (cond) { pass++; console.log('  ok   ' + msg); }
  else { fail++; console.log('  FAIL ' + msg + (extra !== undefined ? '  [' + extra + ']' : '')); }
}
function section(s) { console.log('\n' + s); }

section('[1] 进度只前进不后退');
{
  ok(/_posAnchor\(\)/.test(app), '位置键用手机号锚点');
  ok(/return 'p' \+ \(this\.state\.phone/.test(app), '锚点只依赖手机号（不受 roster id / 周号影响）');
  ok(/_posOwns\(head\)/.test(app), '旧键形式扫描（兼容名单同步/换周前的记录）');
  ok(/let best = null;/.test(app) && /rec\.stepIdx > best\.stepIdx/.test(app), '扫描取最大 stepIdx');
  ok(/rec\.stepIdx = Math\.max\(prev\.stepIdx, this\.state\.stepIdx\)/.test(app), '★ _savePos 单调不减');
}

section('[2] 没读不能下一题');
{
  ok(/_READ_KEY: 'amy-read-v1'/.test(app), '★ 已读记录持久化 key');
  ok(/_saveReadPass\(dayIdx, mi, qi\)/.test(app), '跟读通过时落盘');
  ok(/_loadReadPasses\(\)/.test(app), '启动时恢复已读记录');
  ok(/step\.kind === 'question'/.test(app) && /_readPassed\(di, step\.mi, step\.qi\)/.test(app), '★ 状态门覆盖选择题');
  const sc = app.slice(app.indexOf('const solvedChoice = !blanked'), app.indexOf('const solvedChoice = !blanked') + 350);
  ok(/_questionSolved\(/.test(sc) && /_readPassed\(/.test(sc), '★ 答对≠读过，两者都要');
}

section('[3] 每天恰好 30 道');
{
  const trim = fs.readFileSync(path.join(root, 'tools/apply-v241-trim.js'), 'utf8');
  ok(fs.existsSync(path.join(root, 'tools/apply-v241-trim.js')), '裁剪脚本存在');
  ok(/after !== 30/.test(trim), '★ 裁剪脚本强制复核=30');
  const vw = fs.readFileSync(path.join(root, 'tools/verify-weeks.js'), 'utf8');
  ok(/dayUnits\(d\)/.test(vw) && /u === 30/.test(vw), '★ verify-weeks 钉死每天=30');
}

section('[4] 四道门禁接入部署');
{
  ['guard-tts.js', 'verify-progress-lock.js', 'verify-read-lock.js', 'verify-weeks.js'].forEach(f => {
    ok(deploy.indexOf('tools/' + f) >= 0, '部署前跑 ' + f);
  });
  ok(deploy.indexOf('tools/guard-tts.js') < deploy.indexOf('npx --yes wrangler'), '★ 门禁在部署之前');
  ok((deploy.match(/if ! node tools\//g) || []).length >= 4, '★ 4 道门禁都是失败即拒绝');
}

section('[5] 版本号 241 全线一致');
{
  ok(/app-version" content="251"/.test(html), 'index.html meta = 241');
  ok((html.match(/\?v=251/g) || []).length === 11, 'index.html 11 处 ?v=251', (html.match(/\?v=251/g) || []).length);
  ok(/var CACHE_NAME = 'amy-english-v251';/.test(sw) && /var V = 251;/.test(sw), 'sw.js = 241');
}

console.log('\nv246 校验结果：' + pass + ' 通过 / ' + fail + ' 失败');
process.exit(fail ? 1 : 0);
