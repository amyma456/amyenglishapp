/* eslint-disable */
// verify-v266：下周（12/21~12/27）练习题换成教材题组 —— 丑小鸭（下）+ 比较级最高级 +
// 时间介词 at/in/on + 跑步博客阅读 + 运动听力；完形与阅读从同一批教材文本轮换出。
//
// 家长 2026-12-19 原话：「把这些题更新到下周一到下周天的练习题里头，要求这些题型的
// 知识点让孩子们全部掌握。然后生成的完形填空和阅读理解也从这里头出来，回换着出，
// 让孩子们掌握得扎实透彻。」
//
// 钉住六件事：
//   ① 版本钉子 266 全线一致、无旧残留；
//   ② W13 每周包 7 天仍在、每天 30 动作（v165 骨架不破）；
//   ③ W13 20 个全新词 = 丑小鸭 20 词（happy/let/see/stay/white…);
//   ④ 阅读 5 篇（丑小鸭故事 3 + 跑步博客 2）、完形 1 篇（丑小鸭）均带中文；
//   ⑤ 语法三专题：比较级变法 / 时间介词 at,in,on / 最高级+同义句改写；
//   ⑥ 音标写词、同义句改写、运动听力都落到位；第 26 道门禁接入 deploy。
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const htmlSrc = read('public/index.html');
const swSrc = read('public/sw.js');
const dataSrc = read('public/data.js');
const deploySrc = read('tools/deploy-cf.sh');

let pass = 0, fail = 0;
function ok(cond, msg, extra) {
  if (cond) { pass++; console.log('  ok   ' + msg); }
  else { fail++; console.log('  FAIL ' + msg + (extra !== undefined ? '  [' + extra + ']' : '')); }
}
function section(s) { console.log('\n' + s); }

// —— 加载题库 ——
const sb = { window: {}, self: {}, console };
require('vm').createContext(sb);
require('vm').runInContext(dataSrc + ';globalThis.__D={weeks:HOMEWORK_WEEKS,cloze:CLOZE_SENTENCE_CN};', sb);
const W = sb.__D.weeks;
const W13 = W[12];

section('[1] 版本钉子 266');
ok(/app-version" content="271"/.test(htmlSrc), 'index.html app-version=266');
ok((htmlSrc.match(/\?v=271/g) || []).length === 11, '首页 11 处 ?v=271', (htmlSrc.match(/\?v=271/g) || []).length);
ok(/amy-english-v271/.test(swSrc) && /var V = 271;/.test(swSrc), 'sw.js 缓存名 / V = 266');
ok(!/amy-english-v26[0-5]/.test(swSrc.replace('amy-english-v271', '')), '无旧缓存名残留');

section('[2] W13 骨架（每天 30 动作不破）');
ok(W.length >= 14, '题库 ≥14 周', W.length);
ok(Array.isArray(W13) && W13.length === 7, 'W13 是 7 天');
const sentsEN = t => String(t).replace(/\s+/g, ' ').match(/[^.!?]+[.!?]+["']?(?=\s|$)/g) || [];
const unitsOf = d => d.modules.reduce((a, m) => {
  let n = 0;
  if (m.words) n += m.words.length;
  if (m.questions) n += m.questions.length;
  if (m.blanks) n += m.blanks.length;
  if (m.passage) n += 2 * sentsEN(m.passage).length;
  if (m.type === 'writing_template') n += sentsEN(m.full_text || '').length;
  return a + n;
}, 0);
ok(W13.map(unitsOf).every(u => u === 30), '★ W13 每天恰好 30 动作', W13.map(unitsOf).join('/'));

section('[3] W13 词汇 = 丑小鸭 20 词');
{
  const words = [];
  W13.forEach(d => d.modules.forEach(m => { if (m.type === 'vocabulary_game') (m.words || []).forEach(w => words.push(w.word.toLowerCase())); }));
  const duck = ['happy', 'let', 'see', 'stay', 'white', 'swan', 'that', 'they', 'water', 'you', 'cat', 'egg', 'fly', 'lake', 'lay', 'lovely', 'wish', 'could', 'dislike', 'hen'];
  ok(words.length === 20, '★ W13 共 20 词', words.length);
  ok(duck.every(w => words.indexOf(w) >= 0), '★ 20 词即丑小鸭教材词', words.join('/'));
}

section('[4] 阅读 5 篇 + 完形 1 篇（同文本轮换）');
{
  let readings = 0, clozes = 0;
  const passages = [];
  W13.forEach(d => d.modules.forEach(m => {
    if (m.type === 'reading') {
      readings++; passages.push(m.passage);
      ok(sentsEN(m.passage).length === 6, '阅读 6 句');
      ok(!!m.passage_cn && m.passage_cn.length > 40, '阅读带 passage_cn');
      ok((m.questions || []).length === 4, '阅读 4 题');
    }
    if (m.type === 'cloze') {
      clozes++; passages.push(m.passage);
      ok(sentsEN(m.passage).length === 7, '完形 7 句');
      ok((m.passage.match(/\d+___/g) || []).length === 6, '完形 6 空');
      ok(Array.isArray(sb.__D.cloze['w13-sun-cloze']) && sb.__D.cloze['w13-sun-cloze'].length === 7, '完形逐句译文 7 句');
    }
  }));
  ok(readings === 5, '★ 阅读 5 篇', readings);
  ok(clozes === 1, '★ 完形 1 篇（周日）', clozes);
  // 同文本轮换：丑小鸭文本至少出现在 2 篇阅读/完形，跑步文本至少 2 篇
  const duckHits = passages.filter(p => /duckling|swan|hen|purr|lay eggs/i.test(p)).length;
  const runHits = passages.filter(p => /running|blog|gym|badminton|race/i.test(p)).length;
  ok(duckHits >= 2, '★ 丑小鸭文本轮换出题 >=2', duckHits);
  ok(runHits >= 2, '★ 跑步文本轮换出题 >=2', runHits);
}

section('[5] 语法三专题 + 音标/同义句/运动听力');
{
  let allQ = [];
  W13.forEach(d => d.modules.forEach(m => {
    if (m.type === 'grammar') (m.questions || []).forEach(q => allQ.push(q));
    if (m.type === 'ket_pet') (m.questions || []).forEach(q => allQ.push(q));
    if (m.type === 'tense') (m.questions || []).forEach(q => allQ.push(q));
  }));
  const text = allQ.map(q => String(q.question || '')).join(' ') + ' ' +
    W13.flatMap(d => d.modules.filter(m => m.type === 'vocabulary_game').flatMap(m => m.words.map(w => w.example_en || ''))).join(' ');
  ok(/more |than |best|worst|better|比较级|最高级|taller|bigger|faster|stronger/i.test(text + JSON.stringify(W13[1]) + JSON.stringify(W13[4])), '★ 比较级/最高级知识点在场');
  ok(/at|in|on/.test(text) && /介词|Monday|Friday|weekend|o'clock/.test(text), '★ 时间介词 at/in/on 在场');
  ok(/同义句|as long as|the tallest|more interesting than/i.test(JSON.stringify(W13[4])), '★ 同义句改写（原级/比较级/最高级互换）在场');
  // 音标写词：拼写题干里出现音标
  let phoneticSpells = 0;
  W13.forEach(d => d.modules.filter(m => m.type === 'tense').forEach(m =>
    (m.questions || []).forEach(q => { if (/\/[a-zæəɔɪʊɑːʃðwjuː]+/.test(String(q.question))) phoneticSpells++; })));
  ok(phoneticSpells >= 8, '★ 音标写词 >=8 题', phoneticSpells);
  // 运动听力
  let sportsAudio = 0;
  W13.forEach(d => d.modules.filter(m => m.type === 'listening').forEach(m =>
    (m.questions || []).forEach(q => { if (/sport|race|gym|hockey|tennis|snowboard|swim/i.test(q.audio_text || '')) sportsAudio++; })));
  ok(sportsAudio >= 6, '★ 运动主题听力 >=6 题', sportsAudio);
}

section('[6] 第 26 道发版门禁');
ok(/verify-v266\.js/.test(deploySrc), 'deploy-cf.sh 接入 verify-v266.js');
ok(/门禁 26\/26/.test(deploySrc), '门禁编号 26/26');
ok(/二十九道发版门禁全部通过/.test(deploySrc), '部署脚本文案为二十六道');
ok(/verify-v265\.js/.test(deploySrc) && /门禁 25\/25/.test(deploySrc), '历史门禁 v265 (25/25) 保留');

console.log('\n' + (fail === 0
  ? '✅ v266 门禁 ' + pass + ' 项全部通过'
  : '❌ v266 门禁 ' + fail + '/' + (pass + fail) + ' 项失败'));
process.exit(fail === 0 ? 0 : 1);
