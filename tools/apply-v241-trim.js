#!/usr/bin/env node
// apply-v241-trim.js — 把超标的那些天裁回每天恰好 30 个"真实动作"（v241）
//
// 家长 2026-11-30：「今天的练习题达到了 39 道……每天固定在 30 道，不要多不要少」
// 根因：v237 用一次性脚本往 W10 直接写了小红帽 7 句阅读 + 一堆语法/默写模块，
//       绕过了 weekpack-apply 的 v155"每天=30"保证，而且没有任何校验拦住。
//
// 本脚本按_精确裁剪表_删题/裁句，保留主题内容（句子/词汇原文一个不动），只减量：
//   • 阅读/完形：文章从 7 句裁到 6 句（英文 passage + 中文 passage_cn 同下标）
//   • 删整个多余模块，或删某模块尾部多余的题
// 跑完用 @单元口径 复核每一天都=30，且中英句数仍对齐。
//
// 幂等：已在 30 的天不动；重复跑结果一致。
// 用法：node tools/apply-v241-trim.js [--dry]
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const P = path.join(ROOT, 'public', 'data.js');
const DRY = process.argv.includes('--dry');
let src = fs.readFileSync(P, 'utf8');

// 载入当前题库（深拷贝，改完再序列化回去）
const fn = new Function(src + '; return { WEEKS: HOMEWORK_WEEKS };');
const W = JSON.parse(JSON.stringify(fn().WEEKS));

// 直接借 app.js 的真实口径函数（切句 / 作文件数），避免和客户端算法漂移。
const vm = require('vm');
const sb = { console, Audio: function () {}, localStorage: { getItem: () => null, setItem: () => {} },
  navigator: {}, location: { search: '', hostname: 'amyeng.top' },
  setTimeout: () => {}, clearTimeout: () => {}, setInterval: () => {}, clearInterval: () => {},
  fetch: () => {}, speechSynthesis: { getVoices: () => [], cancel: () => {}, speak: () => {} },
  matchMedia: () => ({ matches: false, addEventListener: () => {} }) };
const noop = () => {};
const mkEl = () => ({ style: {}, classList: { add: noop, remove: noop, contains: () => false },
  innerHTML: '', textContent: '', value: '', dataset: {}, setAttribute: noop,
  getAttribute: () => null, addEventListener: noop, appendChild: noop,
  querySelector: () => null, querySelectorAll: () => [] });
sb.document = { getElementById: () => null, querySelector: () => null, querySelectorAll: () => [],
  addEventListener: noop, createElement: mkEl, body: mkEl(), head: mkEl(), documentElement: mkEl(),
  cookie: '', hidden: false };
sb.window = sb; sb.globalThis = sb; sb.self = sb;
vm.createContext(sb);
vm.runInContext(src, sb);
let appSrc = fs.readFileSync(path.join(ROOT, 'public', 'app.js'), 'utf8');
const tail = appSrc.search(/\/\/ Init\s*\r?\n\s*App\.init\(\);/);
if (tail > 0) appSrc = appSrc.slice(0, tail);
vm.runInContext(appSrc, sb);
const App = vm.runInContext('App', sb);
const sentsEN = (t) => App._splitSentences(t);
function sentsCN(t) {
  return String(t || '').replace(/\s+/g, '').split(/(?<=[。！？])/).filter(x => x.length > 1);
}
// 与 verify-v153/154/155 完全一致的"标准口径"（正则切句、writing 用
// full_text 不滤署名）。注意它和 app.js 的 _writingSentences 在"署名句"
// 上差 1 —— 以老 verify 口径为准，因为它才是 30/天红线的历史基线。
function sentsStd(t) {
  return String(t || '').replace(/\s+/g, ' ').match(/[^.!?]+[.!?]+["']?(?=\s|$)/g) || [String(t)];
}
function units(day) {
  let n = 0;
  (day.modules || []).forEach(m => {
    if (m.words) n += m.words.length;
    if (m.questions) n += m.questions.length;
    if (m.blanks) n += m.blanks.length;
    if (m.passage) n += 2 * sentsStd(m.passage).length;
    if (m.type === 'writing_template') n += sentsStd(m.full_text).length;
    if (m.type === 'writing_drill') n += sentsStd(m.full_text || '').length;
  });
  return n;
}
// 阅读/完形：文章裁到 keep 句（英中同下标）
function trimPassage(m, keep) {
  const en = sentsStd(m.passage);
  if (en.length <= keep) return;
  m.passage = en.slice(0, keep).join(' ');
  if (m.passage_cn) {
    const cn = sentsCN(m.passage_cn);
    if (cn.length >= keep) m.passage_cn = cn.slice(0, keep).join('');
  }
}
function mod(day, idPrefix) { return (day.modules || []).find(m => m.id && m.id.indexOf(idPrefix) === 0); }
function dropMod(day, idPrefix) {
  const i = (day.modules || []).findIndex(m => m.id && m.id.indexOf(idPrefix) === 0);
  if (i >= 0) day.modules.splice(i, 1);
}
function dropQuestions(m, n) { if (m && m.questions) m.questions.splice(Math.max(0, m.questions.length - n), n); }

// 精确裁剪表：{week(1-based), day(0=周一), 操作}
// 只裁 W10 —— 只有它被 v237 写坏了。W8/W9/W11 周五在"标准口径"下本就是
// 30（writing 全文的署名不计朗读句），绝不能动，否则会被 verify-v153/154/155
// 判成 29。用与老 verify 一致的 sentsEN 正则口径计算（见 units 函数）。
const PLAN = {
  // W10 周一/三/六 39→30：阅读 7→6 句(-2) + 删语法模块(-6) + 键盘拼写 5→4(-1)
  //   保留 tense（键盘拼写红线：每天 3~6 道）
  '10-0': [{ mod: 'w10-mon-reading', keepSent: 6 }, { dropMod: 'w10-mon-grammar' }, { mod: 'w10-mon-kb', dropQ: 1 }],
  '10-2': [{ mod: 'w10-wed-reading', keepSent: 6 }, { dropMod: 'w10-wed-grammar' }, { mod: 'w10-wed-kb', dropQ: 1 }],
  '10-5': [{ mod: 'w10-sat-reading', keepSent: 6 }, { dropMod: 'w10-sat-grammar' }, { mod: 'w10-sat-kb', dropQ: 1 }],
  // W10 周二/四 35→30：语法 6→3(-3) + 键盘拼写 5→3(-2)。
  //   完形/译文表一个字不动（裁句会破坏 CLOZE_CN 逐句对齐）；
  //   grammar≥3、tense(键盘拼写)=3 都满足红线；listening4 保留。
  '10-1': [{ mod: 'w10-tue-grammar', dropQ: 3 }, { mod: 'w10-tue-kb', dropQ: 2 }],
  '10-3': [{ mod: 'w10-thu-grammar', dropQ: 3 }, { mod: 'w10-thu-kb', dropQ: 2 }],
  // W10 周五 48→30：删整个阅读模块(-18)，其余正好 30
  '10-4': [{ dropMod: 'w10-fri-reading' }],
};

let changed = 0;
const report = [];
Object.keys(PLAN).forEach(k => {
  const [w, d] = k.split('-').map(Number);
  const day = W[w - 1] && W[w - 1][d];
  if (!day) { console.error('找不到 ' + k); process.exit(1); }
  const before = units(day);
  PLAN[k].forEach(op => {
    if (op.dropMod) { dropMod(day, op.dropMod); return; }
    const m = mod(day, op.mod);
    if (!m) { console.error('找不到模块 ' + k + ' ' + op.mod); process.exit(1); }
    if (op.keepSent) trimPassage(m, op.keepSent);
    if (op.dropQ) dropQuestions(m, op.dropQ);
  });
  const after = units(day);
  report.push('  W' + w + ' ' + ['周一','周二','周三','周四','周五','周六','周日'][d] + ': ' + before + ' → ' + after);
  if (after !== 30) { console.error('裁剪后不是 30：' + k + ' = ' + after); process.exit(1); }
  changed++;
});

console.log('裁剪计划（' + changed + ' 天）：');
report.forEach(r => console.log(r));

// 全量复核：所有周所有天都=30
let bad = 0;
W.forEach((wk, wi) => wk.forEach((day, di) => {
  const u = units(day);
  if (u !== 30) { console.error('  非30：W' + (wi + 1) + ' d' + di + ' = ' + u); bad++; }
}));
if (bad) { console.error('复核失败：' + bad + ' 天不是 30'); process.exit(1); }
console.log('✅ 复核通过：全部 ' + W.length * 7 + ' 天都是 30 个真实动作');

if (DRY) { console.log('\n--dry：未写文件。'); process.exit(0); }

// 序列化回 data.js：只替换 W10 那一行 WEEK10 定义，**保留 WEEK1..WEEK11
// 标识符和 HOMEWORK_WEEKS = [WEEK1,...,WEEK11] 的结构**（verify-v164 钉它）。
const wk10Line = src.match(/const WEEK10 = \[[\s\S]*?\];(?=\r?\n)/);
if (!wk10Line) { console.error('找不到 WEEK10 定义，未写文件'); process.exit(1); }
const newLine = 'const WEEK10 = ' + JSON.stringify(W[9]) + ';';
src = src.replace(wk10Line[0], newLine);
fs.writeFileSync(P, src, 'utf8');
console.log('\n✅ 已写回 public/data.js（仅 WEEK10 一行）');
