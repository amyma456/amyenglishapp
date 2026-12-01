/* eslint-disable */
// v243 回归（家长 2026-12-01 双设备报：Harvey 平板 / Matt 手机）：
//   听力第24题跟读通过（100 分、每个词都读到了、✅ 跟读通过！100分），
//   但「下一题」是灰的，点下去弹「🔒 这题还没做完：先选对答案，再把整句读完」。
//
// 根因两条：
//   ① v241 给选择题/阅读/听力加了硬状态门 _stepGateOpen → 要 _readPassed 为真；
//      但只有口语面板的通过分支调了 _saveReadPass，其余跟读面板只点 DOM，没落账。
//   ② 两个 _readKey 同名（参数顺序不同），后写的覆盖先写的 → 落盘键格式错，
//      _loadReadPasses 的正则匹配不上，刷新后记录全丢。
//   ③ 通过按钮被 _syncGates 按 data-read-label 改回「🎤 点我读」，家长以为没做完。
//
// 用法：node tools/verify-v243.js
const fs = require('fs');
const path = require('path');
const BASE = path.join(__dirname, '..', 'public') + path.sep;

let fail = 0;
const ok = (cond, msg) => { console.log((cond ? '  OK   ' : '  FAIL ') + msg); if (!cond) fail++; };

const src = fs.readFileSync(BASE + 'app.js', 'utf8');
const dataSrc = fs.readFileSync(BASE + 'data.js', 'utf8');
const HOMEWORK_DATA = new Function(dataSrc + '; return HOMEWORK_DATA;')();

// ---------- 带记忆的 localStorage stub ----------
const LS = {};
const localStorage = {
  getItem: k => (k in LS ? LS[k] : null),
  setItem: (k, v) => { LS[k] = String(v); },
  removeItem: k => { delete LS[k]; },
};

let App;
try {
  App = new Function('stubs', `
    const { document, window, location, navigator, localStorage, Api, Recorder,
            HOMEWORK_DATA, URL, fetch, Cloud, SpeechRecognition, Audio, alert,
            confirm, prompt, requestAnimationFrame } = stubs;
    ${src}
    return { App };
  `)({
    document: { getElementById: () => null, querySelectorAll: () => [], querySelector: () => null, addEventListener: () => {}, body: { classList: { toggle: () => {} } } },
    window: { location: { href: '' }, addEventListener: () => {}, MutationObserver: null },
    location: { href: '' }, navigator: {}, localStorage,
    Api: { answerKey: (sid, d, m, q) => sid + '_d' + d + '_m' + m + '_q' + q, _weekTag: () => 'w' },
    Recorder: {}, HOMEWORK_DATA,
    URL: { createObjectURL: () => 'blob:x', revokeObjectURL: () => {} },
    fetch: () => new Promise(() => {}), Cloud: undefined, SpeechRecognition: undefined,
    Audio: undefined, alert: () => {}, confirm: () => true, prompt: () => '',
    requestAnimationFrame: cb => setTimeout(cb, 0),
  }).App;
} catch (e) {
  console.log('app.js 装载失败：' + e.message);
  process.exit(1);
}

console.log('\n=== ① 所有「跟读通过」分支都落账 ===');
const passBranches = (src.match(/_setHoldReadUI\(mi, qi, 'passed'/g) || []).length;
const marks = (src.match(/_markReadPass\(dayIdx, mi, qi/g) || []).length - 1; // 减定义
ok(passBranches === 8, '找到 8 条跟读通过分支（口语 1 + 选择题 3 + 填空 4）');
ok(marks >= 8, '每条通过分支都调 _markReadPass（实际 ' + marks + ' 处）');
ok(/_markReadPass\(dayIdx, mi, qi, hasScore \? score : 60\)/.test(src), '口语面板也统一走 _markReadPass');

console.log('\n=== ② 键名冲突修复（刷新后不丢）===');
ok((src.match(/^\s*_readKey\(/gm) || []).length === 1, '_readKey 只剩一个定义');
ok(/_ledgerKey\(mi, qi, dayIdx\)/.test(src), '台账键改名 _ledgerKey，不再覆盖 _readKey');
ok((src.match(/this\._ledgerKey\(mi, qi, dayIdx\)/g) || []).length === 2, '台账读/写都用 _ledgerKey');

console.log('\n=== ③ 落账 → 状态门放行 ===');
// 造一个学生态：有手机号，answers 里有正确答案
App.state.phone = '13800000000';
App.state.currentDay = 0;
App.state.role = 'student';
App.state.answers = {};
App._spPassed = {};
App._readStoreCache = {};

const day = HOMEWORK_DATA[0];
let mi = -1, qi = -1, q = null;
day.modules.forEach((mod, mii) => {
  (mod.questions || []).forEach((qq, qii) => {
    if (mi < 0 && qq.options && App._buildReadSentence(mod, qq)) { mi = mii; qi = qii; q = qq; }
  });
});
ok(!!q, '找到一道有跟读句子的选择题');
const key = Api => null;
App.state.answers['13800000000_d0_m' + mi + '_q' + qi] = { correct: true };

const step = { mi, qi, kind: 'question' };
// 落账前：状态门应该关着（模拟两学生卡住的现场）
const before = App._stepGateOpen(step, 0);
console.log('    落账前 _stepGateOpen = ' + before + '（题目有跟读句子，未落账 → 应为 false）');
ok(before === false, '未跟读时状态门关着 —— 这正是家长要的「没读不能下一题」');

// 模拟跟读通过落账
App._markReadPass(0, mi, qi, 100);
const after = App._stepGateOpen(step, 0);
console.log('    落账后 _stepGateOpen = ' + after);
ok(after === true, '跟读通过后状态门放行 —— 修复「读了 100 分还卡住」');

console.log('\n=== ④ 刷新后仍认（持久化）===');
// 清内存，模拟刷新：_loadReadPasses 从 localStorage 灌回
App._spPassed = {};
App._readStoreCache = null;
App._loadReadPasses();
const afterReload = App._stepGateOpen(step, 0);
console.log('    刷新后 _stepGateOpen = ' + afterReload);
ok(afterReload === true, '刷新后记录还在，不会让孩子重读已经读过的题');
ok(Object.keys(LS).some(k => /amy-read-v1/.test(k)), '记录写进了 amy-read-v1 localStorage');

console.log('\n=== ⑤ 通过按钮不被门禁改回「点我读」===');
ok(/data-read-done.*=== '1'\) return/.test(src), '_syncGates 见到 data-read-done=1 就跳过');
ok((src.match(/setAttribute\('data-read-done', '1'\)/g) || []).length === 2, '两个跟读面板通过时都打标记');

console.log('\n' + (fail ? '❌ 有 ' + fail + ' 项不通过' : '✅ 全部通过'));
process.exit(fail ? 1 : 0);
