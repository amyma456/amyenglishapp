/* eslint-disable */
// verify-progress-lock.js — v246 三道保险之一：打卡进度"只前进不后退"
//
// 家长 2026-11-30：YUNUS 做到第 32 题，点别处/退出再进来，退回第 2/6 题。
// 根因：位置键掺了 roster id + 周号，名单同步或周一换周后 key 变了 →
//       连续记录读不到 → 退回"答题记录反推的第一个未答题"（正是 2/6）。
//
// 钉住的行为：
//   1. 位置键只认手机号 + 第几天（不含 roster id / 周号）
//   2. 名单同步把学生 id 换掉后，仍能恢复原进度
//   3. 换周（weekTag 变化）后，仍能恢复原进度
//   4. 历史旧键形式（s<phone>_wN_dX）也能被扫描到并取最大
//   5. _savePos 单调不减：state.stepIdx 被意外改小，也不会把记录写退
//   6. 跨学生 / 跨天不串
const fs = require('fs');
const path = require('path');
const BASE = path.join(__dirname, '..', 'public') + path.sep;
let fail = 0;
const ok = (c, m) => { console.log((c ? '  OK   ' : '  FAIL ') + m); if (!c) fail++; };

let lsData = {};
const localStorage = {
  getItem: k => (k in lsData ? lsData[k] : null),
  setItem: (k, v) => { lsData[k] = String(v); },
  removeItem: k => { delete lsData[k]; },
};
const noop = () => {};
const el = () => ({
  style: {}, disabled: false, innerHTML: '', textContent: '', value: '',
  dataset: {}, children: [], classList: { add: noop, remove: noop, contains: () => false, toggle: noop },
  setAttribute: noop, getAttribute: () => null, addEventListener: noop, removeEventListener: noop,
  appendChild: noop, removeChild: noop, insertBefore: noop, focus: noop, blur: noop, click: noop,
  querySelector: () => null, querySelectorAll: () => [], closest: () => null,
  getBoundingClientRect: () => ({ top: 0, left: 0, width: 0, height: 0 }),
  scrollIntoView: noop, contains: () => false,
});
const document = {
  getElementById: () => null, querySelector: () => null, querySelectorAll: () => [],
  addEventListener: noop, removeEventListener: noop, createElement: el,
  createDocumentFragment: el, body: el(), documentElement: el(), head: el(),
  cookie: '', hidden: false, visibilityState: 'visible',
};
const window = Object.assign({}, { addEventListener: noop, removeEventListener: noop, document });
const Api = { answerKey: (s, d, mi, qi) => s + '|' + d + '|' + mi + '|' + qi, saveAnswer: noop };
const Recorder = {};
const dataSrc = fs.readFileSync(BASE + 'data.js', 'utf8');
const src = fs.readFileSync(BASE + 'app.js', 'utf8');
const scope = new Function(dataSrc + '; return { WEEKS: HOMEWORK_WEEKS };')();
const HOMEWORK_DATA = scope.WEEKS[0];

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
    document, window, location: { hostname: 'amyeng.top', search: '', href: '' },
    navigator: { userAgent: 'node', language: 'zh-CN' }, localStorage, Api, Recorder,
    HOMEWORK_DATA, URL: { createObjectURL: () => 'blob:x', revokeObjectURL: noop },
    fetch: () => new Promise(() => {}), Cloud: undefined, SpeechRecognition: undefined,
    Audio: undefined, alert: noop, confirm: () => true, prompt: '',
    requestAnimationFrame: cb => setTimeout(cb, 0),
  }).App;
} catch (e) { console.log('app.js 装载失败：' + e.message); process.exit(1); }

const PHONE = '13900002222';
const SID_OLD = 's' + PHONE;    // 名单未同步时的临时 id
const SID_NEW = 'stu_yunus_88'; // 名单同步后的正式 roster id
App.speak = noop; App.autoSpeak = noop;
function loginAs(day, sid) {
  App.state.currentDay = day;
  App.state.currentTab = 'today';
  App.state.role = 'student';
  App.state.phone = PHONE;
  App.state.students = [{ id: sid, phone: PHONE, name: 'YUNUS' }];
}
const stepCount = day => App._buildSteps(day).length;
const DEEP = Math.min(stepCount(0) - 1, 32);   // 模拟"做到第 32 题"

// ---- 1. 位置键只认手机号 ----
loginAs(0, SID_OLD);
const keyOld = App._posKey(0);
loginAs(0, SID_NEW);
const keyNew = App._posKey(0);
loginAs(0, SID_OLD);
ok(App._posKey(0) === keyOld && keyOld === keyNew,
  '位置键只认手机号：名单同步换 id 前后完全一致');

// ---- 2/3. 名单同步 + 换周后仍能恢复到深位置 ----
lsData = {};
App._posStoreCache = null;
App.state.answers = {};
loginAs(0, SID_OLD);
App.state.stepIdx = DEEP;
App._savePos(0);
ok(App._getPos(0) && App._getPos(0).stepIdx === DEEP, '先在第 ' + (DEEP + 1) + ' 步落盘');

// 名单同步：id 变了，内存坐标清空，重新登录
App.state.stepIdx = 0;
App.state.answers = {};
loginAs(0, SID_NEW);
const afterRoster = App._resumeStepIdx(0);
ok(afterRoster >= DEEP, '名单同步换 id 后仍恢复到第 ' + (afterRoster + 1) + ' 步（不退回第 2/6 题）');

// 换周：weekTag 变了
App._posStoreCache = null;
App.state.stepIdx = 0;
App.state.answers = {};
loginAs(0, SID_NEW);
const afterWeek = App._resumeStepIdx(0);
ok(afterWeek >= DEEP, '换周后仍恢复到第 ' + (afterWeek + 1) + ' 步');

// ---- 4. 历史旧键形式也能扫到并取最大 ----
lsData = {};
App._posStoreCache = null;
App.state.answers = {};
loginAs(0, SID_NEW);
const legacyKey = SID_OLD + '_w5_d0';
const store = App._posStore();
store[legacyKey] = { stepIdx: 20, at: 1 };
store[App._posKey(0)] = { stepIdx: 8, at: 2 };
ok(App._getPos(0).stepIdx === 20, '旧键（s<phone>_wN_dX）里的更深位置被扫描到');

// ---- 5. _savePos 单调不减 ----
lsData = {};
App._posStoreCache = null;
loginAs(0, SID_NEW);
App.state.stepIdx = 31;
App._savePos(0);
App.state.stepIdx = 2;          // 被意外改小（点别处、旧计时器回调）
App._savePos(0);
ok(App._getPos(0).stepIdx === 31, '_savePos 单调不减：state 被改小也不会把记录写退');

// ---- 6. 跨学生 / 跨天不串 ----
lsData = {};
App._posStoreCache = null;
App.state.answers = {};
loginAs(0, SID_NEW);
App.state.stepIdx = 15;
App._savePos(0);
ok(App._getPos(1) === null, '别的天没有记录，不会串');
App.state.phone = '13700003333';
App._posStoreCache = null;
ok(App._getPos(0) === null, '别的学生不会串到本机记录');

console.log('\n' + (fail === 0
  ? '✅ 进度保险全部通过'
  : '❌ 进度保险失败 ' + fail + ' 项'));
process.exit(fail ? 1 : 0);
