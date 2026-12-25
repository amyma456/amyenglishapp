/* eslint-disable */
// verify-v264：老师判过即时生效 + 真卡住的题自动自愈到下一题
//
// 家长 2026-12-15 原话：Matt 卡在「更瘦的：___ [填完整单词]」（比较级拼写题，
// 第 30/30 题），电脑端从异常打卡点了两次判过，学生那边还是卡着、反复报同样问题。
//
// 根因：判过只写云端 manual_passes 账本；学生端只在登录 / 切回前台时读一次，
// 而切回前台那次是 quiet=true（v246 为防"跳题"故意不重绘不跳）。老师在后台点完，
// 孩子盯着的那屏纹丝不动 —— 看着就像"后台不同步"。卡住求救框又要孩子自己点跳过。
//
// 钉住四件事（守 v138 不虚标 / v225 不说"跳过" / v258 设备网络不误跳）：
//   ① 学生端每轮 15s 同步顺手拉一次判过账本，就地放行，不用重登；
//   ② 只有真过不去的卡住（read_stuck/gate_stuck/mic_failed）自动自愈到下题，
//      识别失败/没声音/同步失败绝不自动跳题；
//   ③ 自愈提示只有一句最短的话「好了，下一题」，不出现"过/跳过/不做"；
//   ④ 版本钉子 265 + 第 24 道门禁。
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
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
function method(src, sig) {
  const s = src.indexOf(sig);
  if (s < 0) return '';
  const e = src.indexOf('\n  },', s);
  return e > s ? src.slice(s, e) : '';
}

section('[1] 版本钉子 265');
ok(/app-version" content="271"/.test(htmlSrc), 'index.html app-version=266');
ok((htmlSrc.match(/\?v=271/g) || []).length === 11, '首页 11 处 ?v=271');
ok(/amy-english-v271/.test(swSrc) && /var V = 271;/.test(swSrc), 'sw.js 缓存名 / V = 266');
ok(!/amy-english-v26[0-3]/.test(swSrc.replace('amy-english-v271', '')), '无旧缓存名残留');

section('[2] 老师判过即时生效（不再只在登录读一次）');
const sync = method(appSrc, '  startAutoSync() {');
ok(/_pollManualPass\(\)/.test(sync), '★ 启动即查一次判过账本');
ok((sync.match(/_pollManualPass\(\)/g) || []).length >= 2, '★ 15s 轮询里也查判过账本');
const poll = method(appSrc, '  async _pollManualPass() {');
ok(poll.length > 100, '定位到 _pollManualPass');
ok(/Api\.fetchManualPasses\(this\.state\.phone\)/.test(poll), '★ 拉云端 manual_passes');
ok(/if \(this\._pollManualPassBusy\) return;/.test(poll), '同轮不并发');
ok(/if \(this\._manualPassSeen\[p\.id\]\) continue;/.test(poll), '同一条判过只落一次账');
ok(/Number\(p\.week_idx\) !== week \|\| Number\(p\.day_idx\) !== day/.test(poll), '只认本周本日');
ok(/if \(this\._applyManualPassHere\(p\)\) this\._manualPassSeen\[p\.id\] = 1;/.test(poll), '就地放行后标记已处理');
const apply = method(appSrc, '  _applyManualPassHere(p) {');
ok(apply.length > 200, '定位到 _applyManualPassHere');
ok(/this\._audioBusy\(\)/.test(apply) && /Recorder\.recording\(\)/.test(apply), '★ 录音/朗读中不打断');
ok(/this\._markReadPass\(day, mi, qi/.test(apply), '判过按通过落账');
ok(/this\._savePos\(day\)/.test(apply) && /this\.renderContent\(\)/.test(apply), '★ 就地重绘推进（不再等重登）');
ok(/target > this\.state\.stepIdx && target <= steps\.length/.test(apply), '只前进不后退');

section('[3] 真卡住自愈：只放行真过不去的题，设备/网络不误跳');
// v271：识别接口超时会把孩子死卡在一题（12-24 SEAN、12-25 Matt）。
// 名单里加 transcribe_failed，但必须连续两次才放行；没声音/同步失败仍绝不跳题。
ok(/_AUTO_HEAL_KINDS: \{ read_stuck: 1, gate_stuck: 1, mic_failed: 1, transcribe_failed: 1 \}/.test(appSrc),
  '★ 自愈名单：读不过/过不去/麦克风 + 识别失败（v271 二次节流）');
ok(!/tts_no_sound: 1|sync_failed: 1/.test(
  (appSrc.match(/_AUTO_HEAL_KINDS: \{[^}]*\}/) || [''])[0]),
  '★ 没声音/同步失败仍不在自愈名单（守 v258）');
ok(/if \(type === 'transcribe_failed'\) \{[\s\S]{0,400}this\._tfFail\[key\]\.n < 2\) return;/.test(appSrc),
  '★ 识别失败连续两次才放行，单次绝不跳题（守 v258）');
const issue = method(appSrc, '  _issue(type, detail, extra) {');
ok(/_autoHealStuck\(type, \{ moduleIdx: mi, qIdx: qi/.test(issue), '★ 上报异常时触发自愈');
const heal = method(appSrc, '  _autoHealStuck(type, extra) {');
ok(heal.length > 300, '定位到 _autoHealStuck');
ok(/if \(!this\._AUTO_HEAL_KINDS\[type\]\) return;/.test(heal), '非自愈类型直接返回');
ok(/if \(type === 'self_skip'\) return;/.test(heal), 'self_skip 回执不再自愈（防循环）');
ok(/if \(this\._autoHealDone\[key\]\) return;/.test(heal), '★ 同一题只自愈一次，防连跳');
ok(/this\.isTeacher\(\) \|\| this\.state\.currentTab !== 'today'/.test(heal), '只在学生 today 页');
ok(/this\._questionSolved\(mi, qi, day\)/.test(heal), '已做对的题不碰（守 v138 不虚标）');
ok(/this\._markReadPass\(day, mi, qi, 60\)/.test(heal), '自愈按通过落账');
ok(/this\._issue\('self_skip'/.test(heal), '★ 自愈后仍报老师（文案是"不用等老师判过"）');
ok(/self\.nextStep\(\)/.test(heal), '走正常 nextStep，不放宽门禁');

section('[4] 最短提示：不说"过/跳过/不做"（守 v225）');
ok(/this\.showToast\('好了，下一题', 'info'\)/.test(heal), '★ 自愈提示只有一句「好了，下一题」');
ok(/this\.showToast\('好了，下一题', 'info'\)/.test(apply), '判过放行提示同一句话');
ok(!/这题先记下|跳过这题|不用做/.test(heal), '自愈文案无"过/跳过/不做"');

section('[5] 老门禁不拆');
ok(/_showStuckRelief\(type\)/.test(issue), 'v256 求救框仍在');
ok(/if \(type === 'transcribe_failed' \|\| type === 'tts_no_sound' \|\| type === 'sync_failed'\) return;/
  .test(method(appSrc, '  _showStuckRelief(type) {')), 'v258 设备类不弹跳过仍在');
ok(/studentSelfSkip\(type\)/.test(heal) || method(appSrc, '  studentSelfSkip(type) {').length > 100,
  'v256 自助跳过主链路仍在');
ok((appSrc.match(/self_skip:/g) || []).length >= 3, 'self_skip 标签仍齐全');

section('[6] 发版门禁接入');
ok(/verify-v264\.js/.test(deploySrc) && /门禁 24\/24/.test(deploySrc), '★ deploy-cf.sh 接入第 24 道门禁');
ok(/verify-v263\.js/.test(deploySrc), 'v263 门禁保留');
ok(/二十九道发版门禁全部通过/.test(deploySrc), '部署脚本文案为二十四道');

console.log('\n' + (fail === 0
  ? '✅ v264 门禁 ' + pass + ' 项全部通过'
  : '❌ v264 门禁 ' + fail + '/' + (pass + fail) + ' 项失败'));
process.exit(fail === 0 ? 0 : 1);
