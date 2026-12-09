/* eslint-disable */
// verify-v246.js — 2026-12-06 家长三项复发问题的发版门禁
//
// ① 好多学生「读着读着就没有声音」：后台云同步 / 云端进度恢复在朗读中途
//    异步重绘，掐断正在播放的示范音；兜底音源play()成功但永远不响要等12秒。
// ② H 的截图：下半屏整片橙色、字被挡住读不了 —— dvh 塌缩 + 舞台内容被裁。
// ③ 「还是上次说的问题」：做两三道题就返回今天的题、显示全部都做完了 ——
//    v244 云端进度把完成位(step_idx=steps.length)同步回本机，服务端只增不减。
//
// 静态钉子 + 行为级模拟，任何一道失败都不许发版（见 tools/deploy-cf.sh）。
const fs = require('fs');
const path = require('path');
const BASE = path.join(__dirname, '..') + path.sep;
const appSrc = fs.readFileSync(BASE + 'public/app.js', 'utf8');
const html = fs.readFileSync(BASE + 'public/index.html', 'utf8');
const sw = fs.readFileSync(BASE + 'public/sw.js', 'utf8');
const deploy = fs.readFileSync(BASE + 'tools/deploy-cf.sh', 'utf8');

let fail = 0, pass = 0;
const ok = (c, m, extra) => {
  console.log((c ? '  OK   ' : '  FAIL ') + m + (extra ? '  [' + extra + ']' : ''));
  if (c) pass++; else fail++;
};
const section = s => console.log('\n--- ' + s + ' ---');
console.log('=== v246 不出声 / 字被挡 / 进度误判 ===\n');

section('1. 声音：不打断 + 不出声立刻兜底');
ok(/audioEl\.onpause = function\(\)/.test(appSrc), '示范音被异常暂停时自动续播一次');
ok(/this\._currentAudio\.onpause = null/.test(appSrc), '切题时摘掉续播钩子（不会串音）');
ok(/function armBaiduWatch\(\)/.test(appSrc) && /}, 4000\);/.test(appSrc),
  '兜底音源 4 秒还没响就转本地合成，不再干等 12 秒');
ok(/audioEl\.src = fallbackUrl; armBaiduWatch\(\);/.test(appSrc), '三条兜底路径都挂上 4 秒看门');
ok(/_audioBusy\(\) \{/.test(appSrc), '后台操作前检测「正在朗读」');
ok(/if \(!this\._audioBusy\(\)\) this\.renderContent\(\)/.test(appSrc), '云同步不重绘正在朗读的屏');
ok(/const audioBusy = this\._audioBusy\(\)/.test(appSrc), '云端恢复也先看有没有在朗读');
ok(/self\._restoreCloudProgress\(true\)/.test(appSrc), '切回前台只补记录、不重绘、不跳题');

section('2. 界面：字永远够得着');
ok(/body\.stage-mode \.stage-body\{overflow-y:auto!important/.test(html),
  '舞台内容始终可滚，不会被 overflow:hidden 整块裁掉');
ok(/--stage-vh/.test(html) && /function syncStageViewport\(\)/.test(html),
  'JS 把真实视口高度写进 --stage-vh，绕开 dvh 不回升');
ok(/Math\.max\(h, Math\.round\(full \* 0\.8\)\)/.test(html), '键盘收起后舞台立刻回满高度');
ok(/body\.stage-mode\{background:var\(--canvas\)\}/.test(html), '舞台底色统一灰白，不露主题橙');
ok(/h > 160/.test(html), '安装横幅高度封顶，不会把舞台压成半屏');
ok(/document\.body\.classList\.remove\('rec-sentence-on'\)/.test(appSrc),
  '换题收掉可能盖字的 fixed 句卡浮层');

section('3. 进度：完成位不是「全部做完了」');
// v255：云端完成位不再整条丢弃，而是夹到最后一题（仍不会送到「做完了」页）；
// 老师判过的完成位照旧不采用。
ok(/Math\.min\(cs, Math\.max\(0, steps\.length - 1\)\)/.test(appSrc)
  && /ps < steps\.length/.test(appSrc),
  '★ 云端完成位夹到最后一题，老师判过的完成位不采用');
ok(/if \(s >= steps\.length\) s = fromAnswers;/.test(appSrc),
  '★ 断点续做不再信任被写进去的完成位');
ok(/rec\.stepIdx === this\._dayStepCount\(dayIdx\)/.test(appSrc),
  '★ 本机恰好完成位自愈（当天没打卡就不认，越界值仍按旧保险夹到完成页）');
ok(/_todayDoneCount\(day\) <= 3/.test(appSrc) && /_todayDoneCount\(dayIdx\) <= 3/.test(appSrc),
  '★ 完成页真实性校验：只做两三道题绝不算全做完');
ok(/_forcePos\(day\)/.test(appSrc) && /_forcePos\(dayIdx\)/.test(appSrc),
  '脏位置强制改写本机账本（换手机/刷新都能自愈）');
ok(/nSteps - 1/.test(appSrc), '上报云端的位置封顶在最后一题，不写完成位');
// v255：云端查询本来就按手机号过滤，换 id 后的旧账本要认领而不是丢掉。
ok(/Api\.fetchProgressFloors/.test(appSrc) && /手机号/.test(appSrc),
  '账本按手机号认领，名单 id 变化不再串号/丢号');

section('4. 版本与门禁');
const meta = (html.match(/app-version" content="(\d+)"/) || [])[1];
const sv = (sw.match(/var V = (\d+);/) || [])[1];
ok(meta === '255' && sv === '255', 'html / sw 都是 v246', 'html=' + meta + ' sw=' + sv);
const refs = (html.match(/[a-zA-Z0-9_.-]+\.js\?v=(\d+)/g) || []).map(s => s.match(/\?v=(\d+)/)[1]);
ok(refs.length > 0 && refs.every(v => v === '255'), '所有脚本 ?v=255', refs.length + ' 处');
ok(/amy-english-v255/.test(sw), 'SW 缓存名已更新');
// v247 起发版门禁升到 8 道，这里只钉「本脚本确实被 deploy 调用」，不再写死序号。
ok(/门禁 \d\/\d/.test(deploy) && /node tools\/verify-v246\.js/.test(deploy), '已接入发版门禁');

// ---------- 行为级：脏完成位 / 后台打断 ----------
section('5. 行为级：做完两题不许判全做完，朗读中后台不许跳题');
const noop = () => {};
const el = () => ({
  style: {}, disabled: false, innerHTML: '', textContent: '', value: '', dataset: {},
  classList: { add: noop, remove: noop, contains: () => false, toggle: noop },
  setAttribute: noop, getAttribute: () => null, addEventListener: noop, removeEventListener: noop,
  appendChild: noop, removeChild: noop, insertBefore: noop, focus: noop, blur: noop, click: noop,
  querySelector: () => null, querySelectorAll: () => [], closest: () => null,
  getBoundingClientRect: () => ({ top: 0, left: 0, width: 0, height: 0 }), scrollIntoView: noop,
});
let lsData = {}, ssData = {};
const localStorage = {
  getItem: k => (k in lsData ? lsData[k] : null),
  setItem: (k, v) => { lsData[k] = String(v); },
  removeItem: k => { delete lsData[k]; },
};
const sessionStorage = {
  getItem: k => (k in ssData ? ssData[k] : null),
  setItem: (k, v) => { ssData[k] = String(v); },
  removeItem: k => { delete ssData[k]; },
};
let ttsPlayer = null;   // 模拟「正在播放」的 <audio id=tts-player>
const document = {
  getElementById: id => (id === 'tts-player' ? ttsPlayer : null),
  querySelector: () => null, querySelectorAll: () => [],
  addEventListener: noop, removeEventListener: noop, createElement: el,
  createDocumentFragment: el, body: el(), documentElement: el(), head: el(),
  cookie: '', hidden: false, visibilityState: 'visible',
};
const dataSrc = fs.readFileSync(BASE + 'public/data.js', 'utf8');
const HOMEWORK_DATA = new Function(dataSrc + '; return HOMEWORK_WEEKS[0];')();
let cloudRows = [], passRows = [], progressCalls = [], renderCalls = 0;
const Api = {
  answerKey: (s, d, mi, qi) => s + '_d' + d + '_m' + mi + '_q' + qi,
  saveAnswer: noop,
  reportIssue: () => Promise.resolve({ ok: true }),
  reportProgress: p => { progressCalls.push(p); return Promise.resolve({ ok: true }); },
  fetchProgress: () => Promise.resolve(cloudRows),
  fetchManualPasses: () => Promise.resolve(passRows),
  adoptProgressAnswers: (sid, day, list) => {
    let changed = false;
    (list || []).forEach(x => {
      const k = Api.answerKey(sid, day, x[0], x[1]);
      if (!App.state.answers[k]) { App.state.answers[k] = { correct: !!x[2], value: x[3] }; changed = true; }
    });
    return changed;
  },
  // 故意不提供 checkinKey —— 模拟「今天没打过卡」，脏完成位必须被忽略
  deviceInfo: () => ({ model_label: 'iPad', browser: '微信', client_ver: 246 }),
  _clientVer: () => 246,
};
const Recorder = { recording: () => false };
const factory = new Function('stubs', `
  const { document, window, location, navigator, localStorage, sessionStorage, Api, Recorder,
          HOMEWORK_DATA, URL, fetch, Cloud, SpeechRecognition, Audio, alert,
          confirm, prompt, requestAnimationFrame } = stubs;
  ${appSrc}
  return { App };
`);
let App;
try {
  App = factory({
    document, window: Object.assign({}, { addEventListener: noop, removeEventListener: noop, document }),
    location: { hostname: 'amyeng.top', search: '', href: '' },
    navigator: { userAgent: 'Mozilla/5.0 (iPad) WeChat' },
    localStorage, sessionStorage, Api, Recorder, HOMEWORK_DATA,
    URL: { createObjectURL: () => 'blob:x', revokeObjectURL: noop },
    fetch: () => new Promise(() => {}), Cloud: undefined, SpeechRecognition: undefined,
    Audio: undefined, alert: noop, confirm: () => true, prompt: '',
    requestAnimationFrame: cb => setTimeout(cb, 0),
  }).App;
} catch (e) { console.log('app.js 装载失败：' + (e && e.stack || e)); process.exit(1); }

const PHONE = '13900003333';
App.renderContent = () => { renderCalls++; };
App.speak = noop;
App.autoSpeak = noop;
App.state.role = 'student';
App.state.phone = PHONE;
App.state.userName = '测试-H';
App.state.students = [{ id: 's_h', phone: PHONE, name: '测试-H', class: '少儿英语A班' }];
App.state.currentDay = 0;
App.state.currentTab = 'today';
App.state.answers = {};
App.state.checkins = {};
App._posStoreCache = null;
App._readStoreCache = null;
App._spPassed = {};

const steps = App._buildSteps(0);
const N = steps.length;

// 5a. 云端写着「完成位」（v244 污染过的 D1 数据），本机只做了 0 题
cloudRows = [{ day_idx: 0, week_idx: 0, step_idx: N, answers: [], reads: [] }];
passRows = [];
lsData = {}; ssData = {};
App._posStoreCache = null; App._readStoreCache = null;
App.state.stepIdx = 2;          // 只做了两三道题
App.state.answers = {};
App._restoreCloudProgress(true).then(() => {
  ok(App.state.stepIdx < N, '★ 云端完成位不会把孩子送到「今天的作业做完了」',
    'stepIdx=' + App.state.stepIdx + ' / ' + N);

  // 5b. 本机已经被污染、正停在完成页 → 切回前台自愈
  App.state.stepIdx = N;
  cloudRows = [{ day_idx: 0, week_idx: 0, step_idx: N, answers: [], reads: [] }];
  return App._restoreCloudProgress(true);
}).then(() => {
  ok(App.state.stepIdx < N, '★ 已被污染的完成页会按答题记录拉回真实位置',
    'stepIdx=' + App.state.stepIdx + ' / ' + N);

  // 5c. 上报云端的位置不许是完成位
  progressCalls = [];
  App.state.stepIdx = N;
  App._reportProgress(0, true);
  const p = progressCalls[0] || {};
  ok(p.step_idx === N - 1, '★ 完成页上报的位置封顶在最后一题', 'step_idx=' + p.step_idx);

  // 5d. 正在朗读时，后台恢复不许跳题、不许重绘
  ttsPlayer = { paused: false, ended: false, currentTime: 1.5, play: () => Promise.resolve() };
  ok(App._audioBusy() === true, '播放中的示范音能被识别为「正在朗读」');
  App.state.stepIdx = 3;
  cloudRows = [{ day_idx: 0, week_idx: 0, step_idx: 12, answers: [], reads: [] }];
  renderCalls = 0;
  return App._restoreCloudProgress(false);
}).then(() => {
  ok(App.state.stepIdx === 3, '★ 朗读途中后台恢复不跳题', 'stepIdx=' + App.state.stepIdx);
  ok(renderCalls === 0, '★ 朗读途中后台恢复不重绘（示范音不会被掐断）');
  ttsPlayer = null;

  console.log('\n' + (fail === 0
    ? '✅ v246 全部通过（' + pass + ' 项）'
    : '❌ v246 失败 ' + fail + ' 项'));
  process.exit(fail ? 1 : 0);
}).catch(e => {
  console.log('行为测试异常：' + (e && e.stack || e));
  process.exit(1);
});
