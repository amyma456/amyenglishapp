/* eslint-disable */
// verify-v244.js — 2026-12-02 家长四项要求的发版门禁
//
// 1. 出错自动留痕：谁 / 哪台设备 / 哪道题 / 什么错，后台要查得到
// 2. 同一题连续失败自动放行（不新增可见「跳过」按钮）
// 3. 老师手机上直接判过，学生下次同步自动继续
// 4. 换手机 / 换浏览器 / 划走再回来，停在做过的那一题（不是第 1 题）
//
// 这一版同时钉住易被后续改动碰掉的旧保险：位置单调、已读落盘、版本一致。
const fs = require('fs');
const path = require('path');
const BASE = path.join(__dirname, '..') + path.sep;
const appSrc = fs.readFileSync(BASE + 'public/app.js', 'utf8');
const apiSrc = fs.readFileSync(BASE + 'public/api.js', 'utf8');
const workerSrc = fs.readFileSync(BASE + 'worker/src/index.js', 'utf8');
const html = fs.readFileSync(BASE + 'public/index.html', 'utf8');
const sw = fs.readFileSync(BASE + 'public/sw.js', 'utf8');

let fail = 0, pass = 0;
const ok = (c, m) => { console.log((c ? '  OK   ' : '  FAIL ') + m); if (c) pass++; else fail++; };
const section = (s) => console.log('\n--- ' + s + ' ---');

console.log('=== v244 异常留痕 / 判过 / 跨设备进度 ===\n');

section('1. 后端 D1 表与接口');
ok(/CREATE TABLE IF NOT EXISTS student_issues/.test(workerSrc), '出错记录表');
ok(/CREATE TABLE IF NOT EXISTS manual_passes/.test(workerSrc), '老师判过表');
ok(/CREATE TABLE IF NOT EXISTS student_progress/.test(workerSrc), '跨设备进度表');
ok(/startsWith\('\/api\/issues'\)/.test(workerSrc), '/api/issues 路由');
ok(/startsWith\('\/api\/manual-pass'\)/.test(workerSrc), '/api/manual-pass 路由');
ok(/startsWith\('\/api\/progress'\)/.test(workerSrc), '/api/progress 路由');
ok(/step_idx = MAX\(student_progress\.step_idx, excluded\.step_idx\)/.test(workerSrc),
  '★ 服务端进度只增不减（旧设备不会把位置写退）');
ok(/isTeacherPhone\(url\.searchParams\.get\('teacher'\)\)/.test(workerSrc), '老师读接口仍要鉴权');
ok(/if \(!b \|\| !isTeacher\(b\)\)/.test(workerSrc), '老师写接口仍要鉴权');

section('2. 前端接缝');
ok(/async reportIssue\(payload\)/.test(apiSrc), 'Api.reportIssue');
ok(/async listIssues\(teacherPhone, opts\)/.test(apiSrc), 'Api.listIssues');
ok(/async resolveIssue\(id, action, note, teacherPhone\)/.test(apiSrc), 'Api.resolveIssue');
ok(/async reportProgress\(payload\)/.test(apiSrc), 'Api.reportProgress');
ok(/async fetchProgress\(phone, weekIdx, dayIdx\)/.test(apiSrc), 'Api.fetchProgress');
ok(/async fetchManualPasses\(phone\)/.test(apiSrc), 'Api.fetchManualPasses');
ok(/async adoptProgressAnswers\(studentId, dayIdx, list\)/.test(apiSrc), '云端答案补进本机');
ok(/_issue\(type, detail, extra\)/.test(appSrc), 'App._issue 统一错误上报');
ok(/_restoreCloudProgress\(quiet\)/.test(appSrc), 'App._restoreCloudProgress 跨设备恢复');
ok(/_reportProgress\(dayIdx, immediate\)/.test(appSrc), 'App._reportProgress 进度上报');
ok(/sessionStorage\.setItem\(this\._POS_KEY, raw\)/.test(appSrc), '划走回来：位置镜像到 sessionStorage');
ok(/sessionStorage\.setItem\(this\._READ_KEY, raw\)/.test(appSrc), '划走回来：已读镜像到 sessionStorage');
ok(/self\._restoreCloudProgress\(false\)/.test(appSrc), '★ 启动后从 D1 恢复真实进度');

section('3. 失败几次自动放行（且没有新的学生端跳过按钮）');
ok(/if \(this\._gateFail\[key\] >= 2\)/.test(appSrc), '同屏连续两次不过自动放行（保留旧口径）');
ok(/this\._stallBump\(stallKey\) >= this\.STALL_PASS_TRIES/.test(appSrc), '连续 3 次核对不上自动放行');
ok(/_issue\('gate_stuck'/.test(appSrc) && /_issue\('read_stuck'/.test(appSrc), '自动放行同时留痕');
ok(/_issue\('tts_no_sound'/.test(appSrc), '没声音留痕');
ok(/this\._issue\('mic_failed'/.test(appSrc), '麦克风失败留痕');
ok(/this\._issue\('transcribe_failed'/.test(appSrc), '识别失败留痕');
ok(!/st-stuck-btn|这题做不了？先跳过/.test(appSrc), '学生端没有「这题做不了？先跳过」按钮');
ok(!/App\._issue\([^)]*skip/i.test(appSrc), '没有新增跳过式 onclick');

section('4. 老师端异常处理页');
ok(/\{ id: 'issues', icon: 'i-close', name: '异常处理' \}/.test(appSrc), '老师页签');
ok(/area\.innerHTML = await this\.renderIssues\(\)/.test(appSrc), '页签渲染入口');
ok(/async renderIssues\(\)/.test(appSrc), '异常清单渲染');
ok(/onclick="App\.resolveIssue/.test(appSrc) && /'pass'/.test(appSrc), '「判通过」按钮');
ok(/async manualPassDirect\(\)/.test(appSrc), '不依赖上报也能直接判过');
ok(/Api\.adoptProgressAnswers\(sid, day, \[\[mi, qi, 1, 'teacher'\]\]\)/.test(appSrc), '★ 判过后学生端补答案');
ok(/this\._markReadPass\(day, mi, qi, Number\(p\.score\) \|\| 60\)/.test(appSrc), '★ 判过后学生端补已读');

section('5. 版本一致（手机缓存能刷新）');
const meta = (html.match(/app-version" content="(\d+)"/) || [])[1];
const sv = (sw.match(/var V = (\d+);/) || [])[1];
ok(meta === '253' && sv === '253', 'html / sw 都是 v246', 'html=' + meta + ' sw=' + sv);
const refs = (html.match(/[a-zA-Z0-9_.-]+\.js\?v=(\d+)/g) || []).map(s => s.match(/\?v=(\d+)/)[1]);
ok(refs.length > 0 && refs.every(v => v === '253'), '所有脚本 ?v=253', refs.length + ' 处');
ok(/Math\.max\(prev\.stepIdx, this\.state\.stepIdx\)/.test(appSrc), '旧保险：位置单调不减仍在');
ok(/_READ_KEY: 'amy-read-v1'/.test(appSrc), '旧保险：已读键没变');

// ---------- 行为级 ----------
section('6. 行为级：坏设备上报 + 换设备恢复 + 老师判过');
let lsData = {};
const localStorage = {
  getItem: k => (k in lsData ? lsData[k] : null),
  setItem: (k, v) => { lsData[k] = String(v); },
  removeItem: k => { delete lsData[k]; },
};
let ssData = {};
const sessionStorage = {
  getItem: k => (k in ssData ? ssData[k] : null),
  setItem: (k, v) => { ssData[k] = String(v); },
  removeItem: k => { delete ssData[k]; },
};
const noop = () => {};
const el = () => ({
  style: {}, disabled: false, innerHTML: '', textContent: '', value: '', dataset: {},
  classList: { add: noop, remove: noop, contains: () => false, toggle: noop },
  setAttribute: noop, getAttribute: () => null, addEventListener: noop, removeEventListener: noop,
  appendChild: noop, removeChild: noop, insertBefore: noop, focus: noop, blur: noop, click: noop,
  querySelector: () => null, querySelectorAll: () => [], closest: () => null,
  getBoundingClientRect: () => ({ top: 0, left: 0, width: 0, height: 0 }), scrollIntoView: noop,
});
const document = {
  getElementById: () => null, querySelector: () => null, querySelectorAll: () => [],
  addEventListener: noop, removeEventListener: noop, createElement: el,
  createDocumentFragment: el, body: el(), documentElement: el(), head: el(),
  cookie: '', hidden: false, visibilityState: 'visible',
};
const dataSrc = fs.readFileSync(BASE + 'public/data.js', 'utf8');
const HOMEWORK_DATA = new Function(dataSrc + '; return HOMEWORK_WEEKS[0];')();
let issueCalls = [], progressCalls = [], cloudRows = [], passRows = [];
const Api = {
  answerKey: (s, d, mi, qi) => s + '_d' + d + '_m' + mi + '_q' + qi,
  saveAnswer: noop,
  _weekTag: () => '',
  reportIssue: (p) => { issueCalls.push(p); return Promise.resolve({ ok: true }); },
  reportProgress: (p) => { progressCalls.push(p); return Promise.resolve({ ok: true }); },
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
  deviceInfo: () => ({ model_label: '华为 nova 14', browser: '华为浏览器', client_ver: 244, brand: '华为', model: 'nova 14', screen: '1080x2340' }),
  _clientVer: () => 244,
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
    navigator: { userAgent: 'Mozilla/5.0 (Linux; Android 14; nova 14) HuaweiBrowser/14' },
    localStorage, sessionStorage, Api, Recorder, HOMEWORK_DATA,
    URL: { createObjectURL: () => 'blob:x', revokeObjectURL: noop },
    fetch: () => new Promise(() => {}), Cloud: undefined, SpeechRecognition: undefined,
    Audio: undefined, alert: noop, confirm: () => true, prompt: '',
    requestAnimationFrame: cb => setTimeout(cb, 0),
  }).App;
} catch (e) { console.log('app.js 装载失败：' + e.message); process.exit(1); }

const PHONE = '13900002222';
App.renderContent = noop;
App.speak = noop;
App.autoSpeak = noop;
App.state.role = 'student';
App.state.phone = PHONE;
App.state.userName = '田墨翰-Matt';
App.state.students = [{ id: 's_matt', phone: PHONE, name: '田墨翰-Matt', class: '少儿英语A班' }];
App.state.currentDay = 0;
App.state.currentTab = 'today';
App.state.stepIdx = 0;
App.state.answers = {};
App._posStoreCache = null;
App._readStoreCache = null;
App._spPassed = {};

// 6a. 出错留痕：带学生、设备、题目，且 60 秒内不刷屏
App.state.stepIdx = 4;
App._issue('tts_no_sound', 'sentence did not play', { question: 'beautiful' });
App._issue('tts_no_sound', 'sentence did not play again', { question: 'beautiful' });
ok(issueCalls.length === 1, '同类错误 60 秒内只记一次（坏设备不刷屏）');
const rep = issueCalls[0] || {};
ok(rep.student_name === '田墨翰-Matt' && rep.phone === PHONE, '记录里有学生');
ok(/nova 14/.test(rep.device_label || '') && /华为浏览器/.test(rep.device_label || ''), '记录里有设备（机型 + 浏览器）');
ok(rep.issue_type === 'tts_no_sound' && rep.question === 'beautiful', '记录里有错误类型与题目');
ok(rep.client_ver === 244, '记录里有客户端版本');

// 6b. 换手机：本机位置/答案全空，云端的进度要接回来
lsData = {}; ssData = {};
App._posStoreCache = null; App._readStoreCache = null;
App.state.answers = {}; App.state.stepIdx = 0;
cloudRows = [{ day_idx: 0, week_idx: 0, step_idx: 12,
  answers: [[2, 0, 1, 'yes'], [3, 1, 0, 'no']], reads: [[2, 0]] }];
passRows = [];
App._restoreCloudProgress(true).then(() => {
  ok(App.state.stepIdx >= 12, '★ 新手机从第 13 步继续，不回第 1 题');
  ok(!!App.state.answers[Api.answerKey('s_matt', 0, 2, 0)], '云端答过的题补进本机');
  ok(App._readPassed(0, 2, 0), '云端读过的题不用重读');
  const pos = App._getPos(0);
  ok(pos && pos.stepIdx >= 12, '恢复后的位置写回本机（单调）');

  // 6c. 老师判过：更高的位置继续顶上去
  passRows = [{ week_idx: 0, day_idx: 0, module_idx: 4, q_idx: 2, step_idx: 20, score: 60, status: 'approved' }];
  return App._restoreCloudProgress(true);
}).then(() => {
  ok(App.state.stepIdx >= 20, '★ 老师判过后学生端自动跳过卡住的题');
  ok(App._readPassed(0, 4, 2), '判过的题补上已读，状态门不会重新锁死');

  // 6d. 划走回来：localStorage 被清，sessionStorage 还认
  lsData = {};
  App._posStoreCache = null;
  const mirrored = App._getPos(0);
  ok(mirrored && mirrored.stepIdx >= 20, '★ localStorage 被清后从 sessionStorage 找回位置');

  // 6e. 进度账本真的送到了后台
  progressCalls = [];
  App.state.stepIdx = 8;
  App._reportProgress(0, true);
  const p = progressCalls[0] || {};
  ok(p.phone === PHONE && p.step_idx === 8, '上报带手机号与当前位置');
  ok(Array.isArray(p.answers) && p.answers.length > 0, '上报带答过的题');
  ok(Array.isArray(p.reads) && p.reads.length > 0, '上报带读过的题');

  console.log('\n' + (fail === 0
    ? '✅ v244 全部通过（' + pass + ' 项）'
    : '❌ v244 失败 ' + fail + ' 项'));
  process.exit(fail ? 1 : 0);
}).catch(e => {
  console.log('行为测试异常：' + (e && e.stack || e));
  process.exit(1);
});
