/* eslint-disable */
// verify-v245.js — 2026-12-02 追加要求的发版门禁
//
// 1. 异常处理页签刷新后仍停留（页签恢复白名单要包含 issues）
// 2. 异常处理页最上面列出「本周异常学生」
// 3. 家长点名的 Matt / York / Harvey / Yunus 即使本周没上报也固定在最前
// 4. 后端支持按周取异常，前端按周聚合成概览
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

console.log('=== v245 本周异常学生 / 页签刷新恢复 ===\n');

section('1. 静态：页签刷新后停在异常处理');
ok(/\['issues', 'wordgame', 'weekly'/.test(appSrc), '★ 刷新恢复白名单含 issues');
ok(/\['issues', 'weekly', 'preview'/.test(appSrc), '★ 骨架屏点页签白名单含 issues');
ok(/\{ id: 'issues', icon: 'i-close', name: '异常处理' \}/.test(appSrc), '异常处理页签仍在');

section('2. 静态：本周异常学生概览');
ok(/WATCH_ALIASES: \['matt', 'york', 'harvey', 'yunus'\]/.test(appSrc), '★ 家长点名的四个账号固定重点排查');
ok(/_isWatchStudent\(s\)/.test(appSrc), '英文名不敏感匹配');
ok(/_renderWeekIssueStrip\(summary\)/.test(appSrc), '概览独立渲染函数');
ok(/📌 本周异常学生/.test(appSrc), '★ 列表出现在面板最上面');
ok(/🔴 重点排查/.test(appSrc), '重点排查标记');
ok(/本周暂无自动上报/.test(appSrc), '没上报也显示该学生');
ok(/status: '', week_idx: week/.test(appSrc), '★ 概览取本周全部状态');
ok(/if \(a\.watch !== b\.watch\) return a\.watch \? -1 : 1/.test(appSrc), '★ 点名学生排最前');
ok(/onclick="App\.setIssuePhone/.test(appSrc), '点学生跳到详细记录');
ok(/manual: '✋ 老师判过'/.test(appSrc), '判过类型有中文标签');

section('3. 静态：后端按周 / 前端传周');
ok(/AND week_idx = \?' \+ \(args\.length \+ 1\)/.test(workerSrc), '★ /api/issues 支持 week_idx');
ok(/if \(weekParam !== null && weekParam !== ''\)/.test(workerSrc), '不传周时行为不变');
ok(/week_idx=' \+ encodeURIComponent\(q\.week_idx\)/.test(apiSrc), 'Api.listIssues 传 week_idx');

section('4. 静态：版本一致');
const meta = (html.match(/app-version" content="(\d+)"/) || [])[1];
const sv = (sw.match(/var V = (\d+);/) || [])[1];
ok(meta === '253' && sv === '253', 'html / sw 都是 v246', 'html=' + meta + ' sw=' + sv);
const refs = (html.match(/[a-zA-Z0-9_.-]+\.js\?v=(\d+)/g) || []).map(s => s.match(/\?v=(\d+)/)[1]);
ok(refs.length > 0 && refs.every(v => v === '253'), '所有脚本 ?v=253', refs.length + ' 处');
ok(/amy-english-v253/.test(sw), 'SW 缓存名已更新');

// ---------- 行为级：真的渲染出来看顺序 ----------
section('5. 行为级：本周概览内容');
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
let issueQueries = [];
const Api = {
  listIssues: (teacher, q) => {
    issueQueries.push(q);
    return Promise.resolve([
      { id: 'i1', phone: '13900002222', student_name: '田墨翰-Matt', issue_type: 'tts_no_sound',
        status: 'open', occurrences: 3, created_at: '2026-12-02T09:00:00.000Z', week_idx: 0 },
      { id: 'i2', phone: '13900003333', student_name: '薛懿格-Gina', issue_type: 'mic_failed',
        status: 'resolved', occurrences: 1, created_at: '2026-12-01T08:00:00.000Z', week_idx: 0 },
    ]);
  },
};
const factory = new Function('stubs', `
  const { document, window, location, navigator, localStorage, sessionStorage, Api,
          HOMEWORK_DATA, URL, fetch, Cloud, alert, confirm, prompt, SpeechRecognition, Audio,
          requestAnimationFrame } = stubs;
  ${appSrc}
  return { App };
`);
let App;
try {
  App = factory({
    document, window: Object.assign({}, { addEventListener: noop, removeEventListener: noop, document }),
    location: { hostname: 'amyeng.top', search: '', href: '' },
    navigator: { userAgent: 'Mozilla/5.0 (Linux; Android 14) HuaweiBrowser/14' },
    localStorage: { getItem: () => null, setItem: noop, removeItem: noop },
    sessionStorage: { getItem: () => null, setItem: noop, removeItem: noop },
    Api, HOMEWORK_DATA,
    URL: { createObjectURL: () => 'blob:x', revokeObjectURL: noop },
    fetch: () => new Promise(() => {}), Cloud: undefined, SpeechRecognition: undefined,
    Audio: undefined, alert: noop, confirm: () => true, prompt: '',
    requestAnimationFrame: cb => setTimeout(cb, 0),
  }).App;
} catch (e) { console.log('app.js 装载失败：' + e.message); process.exit(1); }

App.state.role = 'teacher';
App.state.phone = '13259532991';
App.state.className = '少儿英语A班';
App.state.students = [
  { id: 's1', phone: '13900002222', name: '田墨翰-Matt', class: '少儿英语A班' },
  { id: 's2', phone: '13900003333', name: '薛懿格-Gina', class: '少儿英语A班' },
  { id: 's3', phone: '13900004444', name: '黄耀-York', class: '少儿英语A班' },
  { id: 's4', phone: '13900005555', name: '张子皓-Harvey', class: '少儿英语A班' },
  { id: 's5', phone: '13259532909', name: '陈皓正-Yunus', class: '少儿英语A班' },
];

App.renderIssues().then(htmlOut => {
  ok(issueQueries.length >= 2 && issueQueries[0].status === '' && issueQueries[0].week_idx === 0,
    '概览请求：本周 + 全部状态');
  ok(/本周异常学生/.test(htmlOut), '★ 面板最上面有本周异常学生');
  ok(/田墨翰-Matt[\s\S]*黄耀-York[\s\S]*张子皓-Harvey[\s\S]*陈皓正-Yunus[\s\S]*薛懿格-Gina/.test(htmlOut),
    '★ Matt / York / Harvey / Yunus 排在 Gina 前面');
  ok((htmlOut.match(/重点排查/g) || []).length === 4, '四个点名账号都标了重点排查');
  ok(/本周暂无自动上报/.test(htmlOut), 'York / Harvey / Yunus 没上报也列出来');
  ok(/本周 1 条/.test(htmlOut) && /🔇 没声音/.test(htmlOut), '有上报的学生显示条数与错误类型');
  ok(/待处理 1/.test(htmlOut) && /🟢 已处理/.test(htmlOut), '待处理 / 已处理状态标记');
  ok(/✅ 判通过/.test(htmlOut), '判过按钮仍在');
  ok(/✋ 直接判过/.test(htmlOut), '直接判过入口仍在');

  console.log('\n' + (fail === 0
    ? '✅ v245 全部通过（' + pass + ' 项）'
    : '❌ v245 失败 ' + fail + ' 项'));
  process.exit(fail ? 1 : 0);
}).catch(e => {
  console.log('行为测试异常：' + (e && e.stack || e));
  process.exit(1);
});
