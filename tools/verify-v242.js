/* eslint-disable */
// v242 回归（家长 2026-12-01）：
//   ① 听力对话/短文读完后，把「问题」读一遍，前面加 Question: —— 像真实
//      听力考试先把要听的问题念出来；覆盖自动朗读 / 重新听 / 预取三处。
//   ② 完形填空做题屏：整句自动朗读 + 「再听一遍」按钮（孩子要再听有按钮点）。
//
// 用法：node tools/verify-v242.js
const fs = require('fs');
const path = require('path');
const BASE = path.join(__dirname, '..', 'public') + path.sep;

let fail = 0;
const ok = (cond, msg) => { console.log((cond ? '  OK   ' : '  FAIL ') + msg); if (!cond) fail++; };

const src = fs.readFileSync(BASE + 'app.js', 'utf8');
const dataSrc = fs.readFileSync(BASE + 'data.js', 'utf8');
const HOMEWORK_DATA = new Function(dataSrc + '; return HOMEWORK_DATA;')();

// 只把 App 对象的原型方法抽出来测纯函数，不需要完整 DOM。
let App;
try {
  App = new Function('stubs', `
    const { document, window, location, navigator, localStorage, Api, Recorder,
            HOMEWORK_DATA, URL, fetch, Cloud, SpeechRecognition, Audio, alert,
            confirm, prompt, requestAnimationFrame } = stubs;
    ${src}
    return { App };
  `)({
    document: { getElementById: () => null, querySelectorAll: () => [], querySelector: () => null, addEventListener: () => {} },
    window: { location: { href: '' }, addEventListener: () => {} },
    location: { href: '' }, navigator: {}, localStorage: { getItem: () => null, setItem: () => {} },
    Api: {}, Recorder: {}, HOMEWORK_DATA,
    URL: { createObjectURL: () => 'blob:x', revokeObjectURL: () => {} },
    fetch: () => new Promise(() => {}), Cloud: undefined, SpeechRecognition: undefined,
    Audio: undefined, alert: () => {}, confirm: () => true, prompt: () => '',
    requestAnimationFrame: cb => setTimeout(cb, 0),
  }).App;
} catch (e) {
  console.log('app.js 装载失败：' + e.message);
  process.exit(1);
}

console.log('\n=== 需求①：听力问题朗读文本 ===');
// 找「带说话人标签的对话问答题」——不钉死某周某题（原来钉 W10 周二的 air show，
// 每周换题后当前周没有这道题就假失败）。任何一周的对话听力都能验证提取逻辑。
let lsMod = null, lsQ = null;
HOMEWORK_DATA.forEach((d) => {
  (d.modules || []).forEach((m) => {
    if (lsMod || m.type !== 'listening' || !m.questions) return;
    const q = m.questions.find(x => /Listen to the dialogue/i.test(String(x.question || ''))
      && /Boy:|Girl:|Man:|Woman:|Mum:|Dad:|Grandma:|Grandpa:|Teacher:/i.test(String(x.audio_text || '')));
    if (q) { lsMod = m; lsQ = q; }
  });
});
ok(!!lsMod, '找到带说话人标签的对话听力模块（任意一周）');
const q1 = lsQ;
const qsay = App._listeningQuestionSpeech(q1);
console.log('    提取结果：' + JSON.stringify(qsay));
ok(/^Question: /i.test(qsay), '问题朗读以 Question: 开头');
ok(!/Listen to the dialogue/i.test(qsay), '剥掉 Listen to the dialogue 指令，只留真正问句');
ok(!/[\u4e00-\u9fff]/.test(qsay), '不含中文');

// 图片题 / 填空题也各自能提取
const picSay = App._listeningQuestionSpeech(lsMod.questions[2]);
const fillSay = App._listeningQuestionSpeech(lsMod.questions[3]);
console.log('    图片题：' + JSON.stringify(picSay));
console.log('    填空题：' + JSON.stringify(fillSay));
ok(/^Question: /i.test(picSay) && /Which picture/i.test(picSay), '图片听力题问题也能读');

console.log('\n=== 需求①：三条朗读路径都接上问题 ===');
const js = fs.readFileSync(BASE + 'app.js', 'utf8');
// 自动朗读：_autoSpeakQuestion 里对话读完后调 _listeningQuestionSpeech
const autoBlock = js.slice(js.indexOf('_autoSpeakQuestion(m, mi, qi, dayIdx)'), js.indexOf('replayQuestion(qId'));
ok(/_listeningQuestionSpeech/.test(autoBlock), '自动朗读路径读完后念问题');
// 重新听：replayQuestion 里也接上
const replayBlock = js.slice(js.indexOf('replayQuestion(qId'), js.indexOf('selectAnswer(mi'));
ok(/_listeningQuestionSpeech/.test(replayBlock), '「重新听」路径读完后念问题');
// 预取：问题文本被预取，零等待
ok(/_stepListeningQuestionText/.test(js), '存在问题文本的预取助手');
ok((js.match(/this\._stepListeningQuestionText\(/g) || []).length >= 2, '预取助手在两处（当前屏+后续屏）被调用');

console.log('\n=== 需求②：完形填空做题屏整句朗读 + 再听按钮 ===');
// 找完形填空模块（每周日在，不钉死某一天）
let czMod = null, czMi = -1;
HOMEWORK_DATA.forEach((d) => (d.modules || []).forEach((m, mii) => { if (m.type === 'cloze') { czMod = m; czMi = mii; } }));
ok(!!czMod, '找到本周的完形填空模块');
// 直接检查渲染函数源码里的三要素
const renderBlock = js.slice(js.indexOf('  renderClozeGroupStep(m, mi, qis, dayIdx) {'), js.indexOf('  _clozeSentenceHtml(m, sentence) {'));
ok(/再听一遍整句/.test(renderBlock), '做题屏有「🔊 再听一遍整句」按钮');
ok(/_gateListenHtml/.test(renderBlock), '再听按钮走门禁听入口（点了就响）');
ok(/_buildReadSentence\(m, firstQ\)/.test(renderBlock), '再听的是填好空的完整句');

console.log('\n=== 完形填空做题屏落屏自动朗读 ===');
// clozegroup 渲染分支（第 13153 行那段）：setTimeout 调 _autoSpeakClozeGroup
const cgBranch = js.slice(js.indexOf("} else if (step.kind === 'clozegroup') {"), js.indexOf("} else if (step.kind === 'passage') {"));
ok(/_autoSpeakClozeGroup/.test(cgBranch), '完形填空做题屏落屏自动朗读整句');
ok(/_autoSpeakClozeGroup\(m, mi, qis, dayIdx\) \{/.test(js), '存在 _autoSpeakClozeGroup 方法');
const ascg = js.slice(js.indexOf('_autoSpeakClozeGroup(m, mi, qis, dayIdx) {'), js.indexOf('replayQuestion(qId'));
ok(/_buildReadSentence\(m, q\)/.test(ascg), '落屏朗读的是填好空的完整句');

console.log('\n' + (fail ? `❌ ${fail} 项失败` : '✅ 全部通过'));
process.exit(fail ? 1 : 0);
