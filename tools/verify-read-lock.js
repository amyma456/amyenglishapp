/* eslint-disable */
// verify-read-lock.js — v246 三道保险之二：「没读就不能下一题」
//
// 家长 2026-11-30：「好几个题没有读，或者只是进行了选择、没有读，
// 下一题的选项也是开的。这个问题反复出现，一更新就容易有。」
//
// 根因：① 选择题"答对过就直接放行"（solvedChoice），不看有没有读；
//       ② 跟读通过记录 _spPassed 只在内存，刷新/更新就丢；
//       ③ _stepGateOpen 对 question 类型恒 true，没有状态判据。
//
// 钉住：
//   1. 跟读通过会落持久化记录（_saveReadPass）
//   2. 启动时把记录灌回内存（_loadReadPasses），刷新后仍认
//   3. 状态门对"有跟读句子的选择题"要求 _readPassed
//   4. 答对但未读 → solvedChoice 不成立 → 锁；读过 → 放行
//   5. 填空题（无跟读入口）不受影响，仍按"写对"放行
const fs = require('fs');
const path = require('path');
const BASE = path.join(__dirname, '..', 'public') + path.sep;
const src = fs.readFileSync(BASE + 'app.js', 'utf8');
let fail = 0;
const ok = (c, m) => { console.log((c ? '  OK   ' : '  FAIL ') + m); if (!c) fail++; };

console.log('=== v246 朗读门控保险（没读不能下一题）===\n');

// ---------- 静态：关键保险点都在 ----------
console.log('--- 1. 持久化读写链路 ---');
ok(/_READ_KEY:\s*'amy-read-v1'/.test(src), '独立持久化 key');
ok(/_saveReadPass\(dayIdx, mi, qi\)/.test(src), '跟读通过时落盘的函数存在');
// v243：口语通过分支改为统一走 _markReadPass（内存 + 落盘一次做完），
// 不再把 _spPassed 赋值和 _saveReadPass 摊在 _spReadUI 里。断言跟着升级：
// 既认老写法，也认新的统一 helper。
const markBlock = src.slice(src.indexOf('_markReadPass(dayIdx, mi, qi, score)'),
  src.indexOf('_markReadPass(dayIdx, mi, qi, score)') + 400);
ok(/_saveReadPass\(dayIdx, mi, qi\)/.test(markBlock)
   || /_saveReadPass\(dayIdx, mi, qi\)/.test(src.slice(src.indexOf("this._spPassed[dayIdx + '-' + mi + '-' + qi] = hasScore"),
        src.indexOf("this._spPassed[dayIdx + '-' + mi + '-' + qi] = hasScore") + 400)),
   '★ 跟读通过同步落盘（_markReadPass 统一入口）');
ok(/_loadReadPasses\(\)/.test(src), '启动时载入已读记录的函数存在');
const bootBlock = src.slice(src.indexOf('v241：先把本机"跟读通过"记录'), src.indexOf('v241：先把本机"跟读通过"记录') + 300);
ok(/_loadReadPasses\(\)/.test(bootBlock), '★ boot 时恢复已读记录（刷新后仍认）');

console.log('\n--- 2. 状态门覆盖选择题 ---');
const gateStart = src.indexOf('  _stepGateOpen(step, dayIdx) {');
const gateBlock = src.slice(gateStart, src.indexOf('  // ===== 完形填空', gateStart));
ok(/step\.kind === 'question'/.test(gateBlock), '★ 状态门覆盖 question 类型');
ok(/_readPassed\(di, step\.mi, step\.qi\)/.test(gateBlock), '★ 状态门要求 _readPassed');
ok(/const blanked = !q\.options/.test(gateBlock), '填空题按无跟读入口区别对待');

console.log('\n--- 3. 答对≠读过 ---');
const renderBlock = src.slice(src.indexOf('const solvedChoice = !blanked'), src.indexOf('const solvedChoice = !blanked') + 350);
ok(/this\._questionSolved\(/.test(renderBlock) && /this\._readPassed\(/.test(renderBlock),
  '★ solvedChoice 同时要求"做对"与"读过"');

// ---------- 行为：模拟持久化与恢复 ----------
console.log('\n--- 4. 行为级：已读记录的存/取/恢复 ---');
let lsData = {};
const localStorage = {
  getItem: k => (k in lsData ? lsData[k] : null),
  setItem: (k, v) => { lsData[k] = String(v); },
  removeItem: k => { delete lsData[k]; },
};
const noop = () => {};
const el = () => ({
  style: {}, disabled: false, innerHTML: '', textContent: '', value: '', dataset: {},
  classList: { add: noop, remove: noop, contains: () => false, toggle: noop },
  setAttribute: noop, getAttribute: () => null, addEventListener: noop, removeEventListener: noop,
  appendChild: noop, removeChild: noop, insertBefore: noop, querySelector: () => null,
  querySelectorAll: () => [], closest: () => null, focus: noop, blur: noop, click: noop,
  getBoundingClientRect: () => ({ top: 0, left: 0, width: 0, height: 0 }), scrollIntoView: noop,
});
const document = {
  getElementById: () => null, querySelector: () => null, querySelectorAll: () => [],
  addEventListener: noop, removeEventListener: noop, createElement: el,
  createDocumentFragment: el, body: el(), documentElement: el(), head: el(),
  cookie: '', hidden: false, visibilityState: 'visible',
};
const dataSrc = fs.readFileSync(BASE + 'data.js', 'utf8');
const scope = new Function(dataSrc + '; return { W: HOMEWORK_WEEKS };')();
const HOMEWORK_DATA = scope.W[0];
const factory = new Function('stubs', `
  const { document, window, location, navigator, localStorage, Api, Recorder,
          HOMEWORK_DATA, URL, fetch, Cloud, SpeechRecognition, Audio, alert,
          confirm, prompt, requestAnimationFrame } = stubs;
  ${src}
  return { App };
`);
let App;
try {
  App = factory({
    document, window: Object.assign({}, { addEventListener: noop, removeEventListener: noop, document }),
    location: { hostname: 'amyeng.top', search: '', href: '' },
    navigator: { userAgent: 'node', language: 'zh-CN' }, localStorage,
    Api: { answerKey: (s, d, mi, qi) => s + '|' + d + '|' + mi + '|' + qi, saveAnswer: noop },
    Recorder: {}, HOMEWORK_DATA,
    URL: { createObjectURL: () => 'blob:x', revokeObjectURL: noop },
    fetch: () => new Promise(() => {}), Cloud: undefined, SpeechRecognition: undefined,
    Audio: undefined, alert: noop, confirm: () => true, prompt: '',
    requestAnimationFrame: cb => setTimeout(cb, 0),
  }).App;
} catch (e) { console.log('app.js 装载失败：' + e.message); process.exit(1); }

App.state.role = 'student';
App.state.phone = '13811112222';
App.state.students = [{ id: 's1', phone: App.state.phone }];
App.state.currentDay = 0;
App._spPassed = {};

// 找一个有跟读的选择题
let mi = -1, qi = -1;
HOMEWORK_DATA[0].modules.forEach((m, i) => {
  (m.questions || []).forEach((q, j) => {
    if (mi < 0 && q.options && App._buildReadSentence(m, q)) { mi = i; qi = j; }
  });
});
ok(mi >= 0, '找到有跟读入口的选择题用于测试');

App._saveReadPass(0, mi, qi);
ok(App._readPassed(0, mi, qi), '刚跟读通过 → _readPassed=true');
ok(Object.keys(lsData).some(k => k.indexOf('amy-read') === 0), '记录已写入 localStorage');

// 模拟刷新：清空内存，重新载入
App._spPassed = {};
App._readStoreCache = null;
App._loadReadPasses();
ok(App._readPassed(0, mi, qi), '★ 刷新后从本机恢复 → 仍认得"读过"（不会让孩子重读）');

// 没读过的题 → false
ok(!App._readPassed(0, mi, qi + 99), '没读过的题 → _readPassed=false（拦住）');

console.log('\n' + (fail === 0 ? '✅ 朗读门控保险全部通过' : '❌ 朗读门控保险失败 ' + fail + ' 项'));
process.exit(fail ? 1 : 0);
