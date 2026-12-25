/* eslint-disable */
// verify-v271：第 14 周题库（2026-12-28 起）按 v165 标准骨架上线
//
// 题材（避开 README 已用题材）：库布其光伏治沙 / 敦煌莫高窟数字保护 /
// 杨柳青木版年画 / 海南自贸港 / 校园科技节发明邀请信 / 快递骑手的一天 / 社区老年食堂志愿者完形。
//
// 钉住：①周数 14 ②W14 每天恰好 30 个真实动作 ③每天 keyboard 拼写 3~6 道、全周 ≥20
// ④听力每套 ≥2 种题型、全周 ≥3 类、复述 ≤40% ⑤阅读每篇 6 句 4 题且带 passage_cn
// ⑥完形 7 句 6 空 + 逐句译文表 7 句 ⑦20 全新单词 / 口语 15 / 写作模板拼回 full_text
// ⑧版本号 271 全线一致、无旧缓存名残留（负向断言用字符类，批量升版不会自破）
// ⑨第 31 道发版门禁接入
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const htmlSrc = fs.readFileSync(path.join(root, 'public/index.html'), 'utf8');
const swSrc = fs.readFileSync(path.join(root, 'public/sw.js'), 'utf8');
const deploySrc = fs.readFileSync(path.join(root, 'tools/deploy-cf.sh'), 'utf8');

let pass = 0, fail = 0;
function ok(cond, msg, extra) {
  if (cond) { pass++; console.log('  ok   ' + msg); }
  else { fail++; console.log('  FAIL ' + msg + (extra !== undefined ? '  [' + extra + ']' : '')); }
}
function section(s) { console.log('\n' + s); }

// —— 加载题库 ——
const src = fs.readFileSync(path.join(root, 'public/data.js'), 'utf8');
const sb = { window: {}, self: {}, console };
require('vm').createContext(sb);
require('vm').runInContext(src + ';globalThis.__D={weeks:HOMEWORK_WEEKS,clozeCn:CLOZE_SENTENCE_CN};', sb);
const WEEKS = sb.__D.weeks;
const W14 = WEEKS[13];

const sentsEN = t => String(t).replace(/\s+/g, ' ').match(/[^.!?]+[.!?]+["']?(?=\s|$)/g) || [];
const unitsOf = m => {
  let n = 0;
  if (m.words) n += m.words.length;
  if (m.questions) n += m.questions.length;
  if (m.blanks) n += m.blanks.length;
  if (m.passage) n += 2 * sentsEN(m.passage).length;
  if (m.type === 'writing_template') n += sentsEN(m.full_text || '').length;
  return n;
};
const ECHO_STEM = /^(?:which sentence do you hear)/i;
const kbOf = d => d.modules.reduce((a, m) => a + ((m.skill === 'keyboard' && m.questions) ? m.questions.length : 0), 0);

section('[1] 周数与 W14 骨架');
ok(WEEKS.length >= 14, '★ 题库 ≥14 周', WEEKS.length);
ok(Array.isArray(W14) && W14.length === 7, '★ W14 是 7 天数组', W14 && W14.length);
{
  const units = W14.map(d => d.modules.reduce((a, m) => a + unitsOf(m), 0));
  ok(units.every(u => u === 30), '★ W14 每天恰好 30 个真实动作', units.join('/'));
}
{
  const kb = W14.map(kbOf);
  ok(kb.every(n => n >= 3 && n <= 6), '★ W14 每天键盘拼写 3~6 道', kb.join('/'));
  ok(kb.reduce((a, b) => a + b, 0) >= 20, '★ 全周键盘拼写 ≥20 道', kb.reduce((a, b) => a + b, 0));
}
{
  const mt = W14.map(d => d.modules.map(m => m.type).join(','));
  ok(mt[6].indexOf('cloze') >= 0 && mt[6].indexOf('reading') < 0, '★ 周日只留完形，不与阅读撞车');
  ok(mt[4].indexOf('writing_template') >= 0 && mt[4].indexOf('ket_pet') >= 0, '★ 周五含写作 + KET');
  ok((mt[0].match(/speaking/g) || []).length === 1, '★ 周一有口语');
  ok((mt[2].match(/speaking/g) || []).length === 1 && (mt[5].match(/speaking/g) || []).length === 1,
    '★ 周三 / 周六也有口语（口语 3 天）');
}

section('[2] 听力题型（全周 ≥3 类、每套 ≥2 种、复述 ≤40%）');
{
  const kinds = new Set();
  let echo = 0, listen = 0;
  W14.forEach(d => d.modules.filter(m => m.type === 'listening').forEach(m => {
    const local = new Set();
    (m.questions || []).forEach(q => {
      listen++;
      if (q.picture_options) { local.add('选图'); kinds.add('选图'); }
      else if (q.type === 'fill') { local.add('听写填空'); kinds.add('听写填空'); }
      else if (ECHO_STEM.test(String(q.question || ''))) { local.add('复述'); kinds.add('复述'); echo++; }
      else { local.add('问答'); kinds.add('问答'); }
    });
    ok(local.size >= 2, '每套听力 ≥2 种题型', [...local].join('/'));
  }));
  ok(kinds.size >= 3, '★ 全周听力 ≥3 类题型', [...kinds].join('/'));
  ok(listen > 0 && echo / listen <= 0.4, '★ 复述类 ≤40%', echo + '/' + listen);
}

section('[3] 阅读与完形');
{
  let readings = 0, clozes = 0;
  W14.forEach(d => d.modules.forEach(m => {
    if (m.type === 'reading') {
      readings++;
      ok(sentsEN(m.passage).length === 6, '阅读 6 句：' + (m.name_cn || m.id), sentsEN(m.passage).length);
      ok(!!m.passage_cn, '阅读带 passage_cn：' + (m.name_cn || m.id));
      ok((m.questions || []).length === 4, '阅读 4 题：' + (m.name_cn || m.id), (m.questions || []).length);
    }
    if (m.type === 'cloze') {
      clozes++;
      ok(sentsEN(m.passage).length === 7, '★ 完形 7 句', sentsEN(m.passage).length);
      ok((m.passage.match(/\d+___/g) || []).length === 6 && m.questions.length === 6,
        '★ 完形 6 空 6 题', m.questions.length);
      const mid = 'w14-sun-cloze';
      ok(Array.isArray(sb.__D.clozeCn[mid]) && sb.__D.clozeCn[mid].length === 7,
        '★ CLOZE_SENTENCE_CN 有 w14 完形逐句译文 7 句',
        sb.__D.clozeCn[mid] && sb.__D.clozeCn[mid].length);
    }
  }));
  ok(readings === 5, 'W14 阅读 5 篇', readings);
  ok(clozes === 1, '★ W14 完形 1 篇（周日）', clozes);
}

section('[4] 词汇 / 口语 / 写作');
{
  let words = 0, speak = 0;
  W14.forEach(d => d.modules.forEach(m => {
    if (m.type === 'vocabulary_game') words += m.words.length;
    if (m.type === 'speaking') speak += m.questions.length;
    if (m.type === 'writing_template') {
      ok((m.keywords || []).length === 5 && (m.blanks || []).length === 5, '写作 5 关键词 = 5 空');
      const rebuilt = m.template.replace(/\{\{(\d+)\}\}/g, (x, n) => m.blanks[Number(n) - 1].answer);
      ok(rebuilt.toLowerCase() === String(m.full_text).toLowerCase(), '★ 写作模板能拼回 full_text');
    }
  }));
  ok(words === 20, '★ W14 共 20 个全新单词', words);
  ok(speak === 15, '★ 口语 3 天 × 5 题 = 15', speak);
  let spBad = 0;
  W14.forEach(d => d.modules.filter(m => m.type === 'speaking').forEach(m =>
    m.questions.forEach(q => { if (!Array.isArray(q.options_cn) || !q.answer_cn_hint) spBad++; })));
  ok(spBad === 0, '★ 口语每题都有 options_cn / answer_cn_hint', spBad);
}

section('[5] 周包与题库一致');
{
  const dir = path.join(root, 'tools', 'weekpacks', 'w14');
  ok(fs.existsSync(dir), 'tools/weekpacks/w14 周包目录存在');
  const meta = JSON.parse(fs.readFileSync(path.join(dir, 'meta.json'), 'utf8'));
  ok(meta.id === 'w14' && meta.week === 14 && meta.startDate === '2026-12-28',
    '★ meta：第 14 周、起始 2026-12-28', meta.startDate);
  for (let i = 0; i < 7; i++) {
    ok(fs.existsSync(path.join(dir, 'day' + i + '.json')), '周包 day' + i + '.json 存在');
  }
}

section('[6] 版本号 271 全线一致');
ok(/app-version" content="271"/.test(htmlSrc), '★ index.html app-version=271');
ok((htmlSrc.match(/\?v=271/g) || []).length === 11, '★ index.html 11 处 ?v=271', (htmlSrc.match(/\?v=271/g) || []).length);
ok(/amy-english-v271/.test(swSrc) && /var V = 271;/.test(swSrc), '★ sw.js CACHE_NAME / var V = 271');
// 负向断言一律用字符类（不要写死具体旧版本号）——下次批量升版不会把断言一起改坏。
ok(!/amy-english-v(?:1\d\d|2[0-6]\d|27[0])(?![0-9])/.test(swSrc), '★ sw.js 无旧缓存名残留（字符类）');
ok(!/\.js\?v=(?:1\d\d|2[0-6]\d|27[0])(?![0-9])/.test(htmlSrc), '★ index.html 无旧脚本 ?v= 残留（字符类）');
ok(!/content="(?:1\d\d|2[0-6]\d|27[0])"/.test(htmlSrc), '★ index.html 无旧 meta 残留（字符类）');

section('[7] 第 31 道发版门禁');
ok(/verify-v271\.js/.test(deploySrc), 'deploy-cf.sh 接入 verify-v271.js');
ok(/门禁 31\/31/.test(deploySrc), '门禁编号 31/31');
ok(/verify-v270\.js/.test(deploySrc) && /门禁 30\/30/.test(deploySrc), '前序门禁 v270 保留');

console.log('\n' + (fail === 0
  ? '✅ v271 门禁 ' + pass + ' 项全部通过'
  : '❌ v271 门禁 ' + fail + '/' + (pass + fail) + ' 项失败'));
process.exit(fail === 0 ? 0 : 1);
