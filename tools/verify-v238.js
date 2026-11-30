/* eslint-disable */
// verify-v241：第 11 周题库（2026-12-07 起）按 v165 标准骨架上线
// 钉住：①周数 11 ②每天恰好 30 个真实动作 ③每天 keyboard 拼写 3~6 道、全周 ≥20
// ④听力每套 ≥2 种题型、全周 ≥3 类、复述 ≤40% ⑤阅读每篇 6 句且带 passage_cn
// ⑥完形 7 句 6 空 + 逐句译文表 ⑦版本号 241 全线一致、无 23x 旧残留
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const htmlSrc = fs.readFileSync(path.join(root, 'public/index.html'), 'utf8');
const swSrc = fs.readFileSync(path.join(root, 'public/sw.js'), 'utf8');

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
const W11 = WEEKS[10];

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

section('[1] 周数与 W11 骨架');
ok(WEEKS.length === 11, '★ 题库 11 周（W11 于 v241 上线）', WEEKS.length);
ok(Array.isArray(W11) && W11.length === 7, '★ W11 是 7 天数组', W11 && W11.length);
{
  const units = W11.map(d => d.modules.reduce((a, m) => a + unitsOf(m), 0));
  ok(units.every(u => u === 30), '★ W11 每天恰好 30 个真实动作', units.join('/'));
}
{
  const kb = W11.map(kbOf);
  ok(kb.every(n => n >= 3 && n <= 6), '★ W11 每天键盘拼写 3~6 道', kb.join('/'));
  ok(kb.reduce((a, b) => a + b, 0) >= 20, '★ 全周键盘拼写 ≥20 道', kb.reduce((a, b) => a + b, 0));
}

section('[2] 听力题型（全周 ≥3 类、每套 ≥2 种、复述 ≤40%）');
{
  const kinds = new Set();
  let echo = 0, listen = 0;
  W11.forEach(d => d.modules.filter(m => m.type === 'listening').forEach(m => {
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
  W11.forEach(d => d.modules.forEach(m => {
    if (m.type === 'reading') {
      readings++;
      ok(sentsEN(m.passage).length === 6, '阅读 6 句：' + (m.name_cn || m.id), sentsEN(m.passage).length);
      ok(!!m.passage_cn, '阅读带 passage_cn：' + (m.name_cn || m.id));
    }
    if (m.type === 'cloze') {
      clozes++;
      ok(sentsEN(m.passage).length === 7, '★ 完形 7 句', sentsEN(m.passage).length);
      ok((m.passage.match(/\d+___/g) || []).length === 6 && m.questions.length === 6,
        '★ 完形 6 空 6 题', m.questions.length);
      const mid = 'w11-sun-cloze';
      ok(Array.isArray(sb.__D.clozeCn[mid]) && sb.__D.clozeCn[mid].length === 7,
        '★ CLOZE_SENTENCE_CN 有 w11 完形逐句译文 7 句',
        sb.__D.clozeCn[mid] && sb.__D.clozeCn[mid].length);
    }
  }));
  ok(readings === 5, 'W11 阅读 5 篇', readings);
  ok(clozes === 1, '★ W11 完形 1 篇（周日）', clozes);
}

section('[4] 词汇 / 口语 / 写作');
{
  let words = 0, speak = 0;
  W11.forEach(d => d.modules.forEach(m => {
    if (m.type === 'vocabulary_game') words += m.words.length;
    if (m.type === 'speaking') speak += m.questions.length;
    if (m.type === 'writing_template') {
      ok((m.keywords || []).length === 5 && (m.blanks || []).length === 5, '写作 5 关键词 = 5 空');
      const rebuilt = m.template.replace(/\{\{(\d+)\}\}/g, (x, n) => m.blanks[Number(n) - 1].answer);
      ok(rebuilt.toLowerCase() === String(m.full_text).toLowerCase(), '★ 写作模板能拼回 full_text');
    }
  }));
  ok(words === 20, '★ W11 共 20 个全新单词', words);
  ok(speak === 15, '★ 口语 3 天 × 5 题 = 15', speak);
}

section('[5] 周包与题库一致');
{
  const dir = path.join(root, 'tools', 'weekpacks', 'w11');
  ok(fs.existsSync(dir), 'tools/weekpacks/w11 周包目录存在');
  const meta = JSON.parse(fs.readFileSync(path.join(dir, 'meta.json'), 'utf8'));
  ok(meta.week === 11 && meta.startDate === '2026-12-07', '★ meta：第 11 周、起始 2026-12-07',
    meta.startDate);
}

section('[6] 版本号 241 全线一致');
ok(/app-version" content="241"/.test(htmlSrc), '★ index.html app-version=241');
ok((htmlSrc.match(/\?v=241/g) || []).length === 10, '★ index.html 10 处 ?v=241', (htmlSrc.match(/\?v=241/g) || []).length);
ok(/amy-english-v241/.test(swSrc) && /var V = 241;/.test(swSrc), '★ sw.js CACHE_NAME / var V = 241');
ok(!/amy-english-v23[0-7]/.test(swSrc), '★ sw.js 无 23x 旧缓存名残留（字符类）');
ok(!/\?v=23[0-7]\b/.test(htmlSrc), '★ index.html 无 23x 旧 ?v= 残留（字符类）');
ok(!/content="23[0-7]"/.test(htmlSrc), '★ index.html 无 23x 旧 meta 残留（字符类）');

console.log('\n========================================');
console.log('v241 校验结果：' + pass + ' 通过 / ' + fail + ' 失败');
console.log('========================================');
process.exit(fail ? 1 : 0);
