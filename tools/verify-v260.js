/* eslint-disable */
// verify-v261：W12（2026-12-14 起）教材主题周题库上线门禁
//
// 家长 2026-12-12 指定：把教材原题答案、形容词原级/比较级/最高级变法、
// 动词时态区别、丑小鸭童话、写作一二题（连词成句 + 看图写话）更新到下周
// 周一到周天的练习题上；看图写话按之前思路「挖中文写英文 + 给思路」平铺7天。
//
// 钉住：
//   ① 版本钉子 261 + 第 20 道门禁；
//   ② HOMEWORK_WEEKS 含 WEEK12，startDate 2026-12-14；
//   ③ W12 七天每天 30 动作；
//   ④ 词汇覆盖衣物/商店/形容词教材词；
//   ⑤ 语法严谨覆盖比较级/最高级变法 + 不规则变化 + 动词时态区别；
//   ⑥ 丑小鸭文章进阅读与完形；
//   ⑦ 写作模块是看图写话《买裙子》，7 天都有作文跟读（挖中文写英文）。
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const P = (f) => path.join(__dirname, '..', f);
const read = (f) => fs.readFileSync(P(f), 'utf8');
const html = read('public/index.html');
const sw = read('public/sw.js');
const dataSrc = read('public/data.js');
const deploy = read('tools/deploy-cf.sh');
const meta = JSON.parse(read('tools/weekpacks/w12/meta.json'));

let pass = 0, fail = 0;
function ok(cond, msg, extra) {
  if (cond) { pass++; console.log('  ok   ' + msg); }
  else { fail++; console.log('  FAIL ' + msg + (extra ? '  [' + extra + ']' : '')); }
}
function section(s) { console.log('\n' + s); }

// 载入 data.js 的 WEEK12
const sb = { window: {}, self: {}, console };
vm.createContext(sb);
try {
  vm.runInContext(dataSrc + ';globalThis.__D={weeks:HOMEWORK_WEEKS};', sb);
} catch (e) { ok(false, '解析 data.js', e.message); }
const weeks = (sb.__D && sb.__D.weeks) || [];
const w12 = weeks[11] || [];

function allModules(d) { return (d.modules || []); }
function mod(d, type) { return allModules(d).find((m) => m.type === type); }
function allQuestions(type) {
  const out = [];
  w12.forEach((d) => allModules(d).filter((m) => m.type === type).forEach((m) => (m.questions || []).forEach((q) => out.push(q))));
  return out;
}
function splitEN(t) { return String(t || '').replace(/\s+/g, ' ').match(/[^.!?]+[.!?]+["']?(?=\s|$)/g) || [String(t)]; }
function dayUnits(d) {
  let n = 0;
  allModules(d).forEach((m) => {
    if (m.words) n += m.words.length;
    if (m.questions) n += m.questions.length;
    if (m.blanks) n += m.blanks.length;
    if (m.passage) n += 2 * splitEN(m.passage).length;
    if ((m.type === 'writing_template' || m.type === 'writing_drill') && m.full_text) n += splitEN(m.full_text).length;
  });
  return n;
}

section('[1] 版本钉子 261 + 第 20 道门禁');
const appVer = (html.match(/name="app-version" content="(\d+)"/) || [])[1];
const swV = (sw.match(/var V = (\d+);/) || [])[1];
ok(appVer === '261' && swV === '261', 'index.html / sw.js 都是 v261', appVer + '/' + swV);
ok(/CACHE_NAME = 'amy-english-v261'/.test(sw), 'SW 缓存名 v261（孩子端能拿到新题）');
const refs = (html.match(/[a-zA-Z0-9_.-]+\.js\?v=(\d+)/g) || []).map((s) => s.match(/\?v=(\d+)/)[1]);
ok(refs.length === 11 && refs.every((v) => v === '261'), '首页 11 处 ?v=261', refs.length + ' 处');
ok(/verify-v260\.js/.test(deploy) && /门禁 20\/20/.test(deploy), '历史门禁 v260 (20/20) 保留');
ok(/二十一道发版门禁全部通过/.test(deploy), '部署脚本文案为二十一道');
ok(/verify-v259\.js/.test(deploy) && /门禁 19\/19/.test(deploy), '历史门禁 v259 (19/19) 保留');

section('[2] W12 骨架 + 每天 30 动作');
ok(weeks.length >= 12 && w12.length === 7, 'HOMEWORK_WEEKS 含 WEEK12 且 7 天', weeks.length + '/' + w12.length);
ok(meta.startDate === '2026-12-14', 'W12 起始日 2026-12-14', meta.startDate);
ok(w12.every((d) => dayUnits(d) === 30), 'W12 七天每天恰好 30 动作', w12.map(dayUnits).join('/'));

section('[3] 教材词汇：衣物 / 商店 / 形容词');
const words = [];
w12.forEach((d) => { const m = mod(d, 'vocabulary_game'); if (m) (m.words || []).forEach((w) => words.push(w.word)); });
['sweater', 'boots', 'dress', 'jacket', 'trainers', 'supermarket', 'bookshop', 'chemist', 'jewellery', 'cheap', 'expensive', 'clean', 'dirty', 'crowded', 'duck', 'grey', 'ugly', 'lonely', 'swam'].forEach((w) => {
  ok(words.indexOf(w) >= 0, '教材词 ' + w + ' 进词汇表');
});

section('[4] 语法：比较级/最高级变法 + 不规则变化 + 动词时态区别');
const gram = allQuestions('grammar').map((q) => q.question + ' ' + (q.options || []).join(' ')).join(' | ');
[['比较级', 'cheaper'], ['e结尾加r', 'larger'], ['双写', 'thinner'], ['变y为i', 'happier'], ['多音节more', 'more beautiful'], ['good不规则', 'better'],
 ['最高级', 'cheapest'], ['most', 'most beautiful'], ['bad最高级worst', 'worst'],
 ['过去时', 'yesterday'], ['现在进行', 'now'], ['将来时', 'next week'], ['as原级', 'not as']].forEach(([label, key]) => {
  ok(gram.indexOf(key) >= 0, '语法覆盖 ' + label);
});

section('[5] 丑小鸭文章进阅读与完形');
const passages = [];
w12.forEach((d) => allModules(d).filter((m) => m.type === 'reading' || m.type === 'cloze').forEach((m) => passages.push(m.passage || '')));
ok(passages.some((p) => /mother duck had six/.test(p)), '丑小鸭进阅读/完形文章');
ok(passages.some((p) => /ugly duckling/.test(p)), '文章含 ugly duckling');
const cloze = w12.map((d) => mod(d, 'cloze')).filter(Boolean)[0];
ok(cloze && splitEN(cloze.passage).length === 7, '完形 7 句');
ok(cloze && (cloze.passage.match(/\d___/g) || []).length === 6, '完形 6 空');

section('[6] 写作：看图写话《买裙子》+ 挖中文写英文平铺 7 天');
const writing = w12.map((d) => mod(d, 'writing_template')).filter(Boolean)[0];
ok(!!writing, '周五有写作模板模块');
if (writing) {
  ok(/Tessa/.test(writing.full_text) && /dress/.test(writing.full_text), '写作全文是看图写话买裙子故事');
  ok((writing.blanks || []).length === 5, '写作 5 个挖空');
  ok((writing.keywords_cn || []).length === 5 && writing.keywords_cn.some((k) => /裙子|付款|价格/.test(k)), '挖中文提示（裙子/付款/价格）');
}
const drills = w12.map((d) => mod(d, 'writing_drill')).filter(Boolean);
ok(drills.length === 7, '7 天都有作文跟读', drills.length + ' 天');
ok(drills.every((m) => (m.blank_list || []).every((b) => b && b.trim())), '每天跟读都有挖中文写英文的空');

console.log('\n' + (fail === 0
  ? '✅ v261 门禁 ' + pass + ' 项全部通过'
  : '❌ v261 门禁 ' + fail + '/' + (pass + fail) + ' 项失败'));
process.exit(fail === 0 ? 0 : 1);
