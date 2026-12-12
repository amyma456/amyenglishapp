/* eslint-disable */
// verify-v261：Harvey 满分后下一题标志自动出现（2026-12-12）
//
// 家长 2026-12-12："Harvey 现在又卡住了。检测到读满分之后，全部没问题。
// 之后呢，就让（它）自己检测出下一题这样的标志。"
//
// 病根：自愈哨兵 _selfHealGate 每 2 秒巡"已达标却灰着"的下一题按钮，但
// _stepDefinitelyDone 对 sentence/translate/cqtrans/passage（逐句朗读/翻译）
// 明确 false —— 这些题型满分后只靠 _gateStep 当场点亮，没有离开 DOM 的
// 持久判据；一旦后续重绘把按钮锁灰，看门狗救不了，孩子卡死。
//
// 钉住：
//   ① 版本钉子 261 + 第 21 道门禁；
//   ② _gatePass 持久标记三件套（key / set / has）存在；
//   ③ _gateStep 通过时写标记（passed 分支）；
//   ④ _stepDefinitelyDone 对四类逐句题型查 _gatePassHas；
//   ⑤ 未达标不写标记（防虚标红线）。
const fs = require('fs');
const path = require('path');

const P = (f) => path.join(__dirname, '..', f);
const read = (f) => fs.readFileSync(P(f), 'utf8');
const app = read('public/app.js');
const html = read('public/index.html');
const sw = read('public/sw.js');
const deploy = read('tools/deploy-cf.sh');

let pass = 0, fail = 0;
function ok(cond, msg, extra) {
  if (cond) { pass++; console.log('  ok   ' + msg); }
  else { fail++; console.log('  FAIL ' + msg + (extra ? '  [' + extra + ']' : '')); }
}
function section(s) { console.log('\n' + s); }

section('[1] 版本钉子 261 + 第 21 道门禁');
const appVer = (html.match(/name="app-version" content="(\d+)"/) || [])[1];
const swV = (sw.match(/var V = (\d+);/) || [])[1];
ok(appVer === '261' && swV === '261', 'index.html / sw.js 都是 v261', appVer + '/' + swV);
ok(/CACHE_NAME = 'amy-english-v261'/.test(sw), 'SW 缓存名 v261');
const refs = (html.match(/[a-zA-Z0-9_.-]+\.js\?v=(\d+)/g) || []).map((s) => s.match(/\?v=(\d+)/)[1]);
ok(refs.length === 11 && refs.every((v) => v === '261'), '首页 11 处 ?v=261', refs.length + ' 处');
ok(/verify-v261\.js/.test(deploy) && /门禁 21\/21/.test(deploy), 'v261 接入发版门禁 21/21');
ok(/二十一道发版门禁全部通过/.test(deploy), '部署脚本文案为二十一道');
ok(/verify-v260\.js/.test(deploy) && /门禁 20\/20/.test(deploy), '历史门禁 v260 (20/20) 保留');

section('[2] _gatePass 持久标记三件套');
ok(/_GATE_PASS_KEY:\s*'amyGatePassV1'/.test(app), '定义 _GATE_PASS_KEY');
ok(/_gatePassAll\(\)/.test(app) && /localStorage\.getItem\(this\._GATE_PASS_KEY\)/.test(app), '_gatePassAll 从 localStorage 读');
ok(/_gatePassSet\(day,\s*stepIdx\)/.test(app) && /localStorage\.setItem\(this\._GATE_PASS_KEY/.test(app), '_gatePassSet 落盘');
ok(/_gatePassHas\(day,\s*stepIdx\)/.test(app), '_gatePassHas 判据存在');

section('[3] _gateStep 通过时写标记（满分达标 → 可自愈）');
const gateStart = app.indexOf('_gateStep(score, hasSpeech)');
const gateBlock = app.slice(gateStart, gateStart + 2600);
ok(/if \(passed\) this\._gatePassSet\(this\.state\.currentDay, this\.state\.stepIdx\)/.test(gateBlock),
  '_gateStep 达标时调用 _gatePassSet');
// 确认写在 passed 分支内、且 failed 分支不写
const passedAt = gateBlock.indexOf('if (status===  \'passed\')');
ok(/if \(passed\) this\._gatePassSet/.test(gateBlock), '通过才写标记（正向证据）');

section('[4] 看门狗覆盖逐句题型');
const definiteStart = app.indexOf('_stepDefinitelyDone(step, dayIdx)');
const definiteBlock = app.slice(definiteStart, definiteStart + 2200);
[/step\.kind === 'sentence'/.test(definiteBlock), /step\.kind === 'translate'/.test(definiteBlock),
 /step\.kind === 'cqtrans'/.test(definiteBlock), /step\.kind === 'passage'/.test(definiteBlock)
].forEach((hit, i) => ok(hit, '_stepDefinitelyDone 覆盖 ' + ['sentence', 'translate', 'cqtrans', 'passage'][i]));
ok(/return this\._gatePassHas\(dayIdx, this\.state\.stepIdx\)/.test(definiteBlock),
  '逐句题型凭 _gatePassHas 补亮（离开 DOM 的正向证据）');

section('[5] 自愈哨兵仍在线（v254 机制未被破坏）');
ok(/_selfHealGate\(quiet\)/.test(app) && /_stepDefinitelyDone\(st,/.test(app), '_selfHealGate 仍调用 _stepDefinitelyDone');
ok(/_gateWatchdogStart\(\)/.test(app) && /setInterval\(function \(\)/.test(app), '看门狗 setInterval 巡检仍在');
// 防虚标：未达标分支不能写标记
const failBlock = app.slice(gateStart, gateStart + 2600);
ok(!/if \(!passed\).*_gatePassSet/.test(failBlock), '未达标分支不写标记（不虚标）');

console.log('\n' + (fail === 0
  ? '✅ v261 门禁 ' + pass + ' 项全部通过'
  : '❌ v261 门禁 ' + fail + '/' + (pass + fail) + ' 项失败'));
process.exit(fail === 0 ? 0 : 1);
