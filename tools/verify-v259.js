/* eslint-disable */
// verify-v261：修老师手机端「顶部绿色告警卡盖住整排选项卡」
//
// 家长 2026-12-12：老师端手机上，弹出的绿色消息卡（「已处理」反馈卡）挡住
// 边条、每个选项卡的选项都看不见。根因：告警卡容器 .amy-alert-stack 用
// position:fixed; top:4~8px; z-index:3000 浮在屏幕最顶端，而顶部选项卡栏
// .nav-wrap 只有 z-index:100，卡片一弹出就盖住整排选项卡（老师端 13 个，
// 手机上本就要横向滑动，被一张全宽卡片盖住就完全点不到）。
// 绿色那张是 _alertFeedback 生成的 .amy-alert-ok（绿字 #389E0D + 浅绿底）。
//
// 钉住：
//   ① 版本钉子 261 + 第 19 道门禁；
//   ② .amy-alert-stack 的 top 下移到导航栏下方（桌面 76px / 手机 72px）；
//   ③ 仍保留 fixed + z-index:3000 + 居中 + 指针穿透（告警功能不被削弱）；
//   ④ .amy-alert-ok 绿色反馈卡仍在（「已处理」反馈不变）；
//   ⑤ 选项卡栏 z-index:100 不动、告警仍一次一张（不拆 v247/v251）。
const fs = require('fs');
const path = require('path');

const P = (f) => path.join(__dirname, '..', f);
const read = (f) => fs.readFileSync(P(f), 'utf8');
const html = read('public/index.html');
const app = read('public/app.js');
const sw = read('public/sw.js');
const deploy = read('tools/deploy-cf.sh');

let pass = 0, fail = 0;
function ok(cond, msg, extra) {
  if (cond) { pass++; console.log('  ok   ' + msg); }
  else { fail++; console.log('  FAIL ' + msg + (extra ? '  [' + extra + ']' : '')); }
}
function section(s) { console.log('\n' + s); }

section('[1] 版本钉子 261');
const meta = (html.match(/name="app-version" content="(\d+)"/) || [])[1];
const swV = (sw.match(/var V = (\d+);/) || [])[1];
ok(meta === '261' && swV === '261', 'index.html / sw.js 都是 v261', meta + '/' + swV);
ok(/CACHE_NAME = 'amy-english-v261'/.test(sw), 'SW 缓存名 v261');
const refs = (html.match(/[a-zA-Z0-9_.-]+\.js\?v=(\d+)/g) || [])
  .map((s) => s.match(/\?v=(\d+)/)[1]);
ok(refs.length === 11 && refs.every((v) => v === '261'),
  '首页 11 处脚本/预加载 ?v=261', refs.length + ' 处');
ok(/verify-v259\.js/.test(deploy) && /门禁 19\/19/.test(deploy),
  'v261 已接入发版门禁 19/19');
ok(/二十一道发版门禁全部通过/.test(deploy), '部署脚本文案为十九道');

section('[2] 告警卡下移到导航栏下方，不再遮挡选项卡');
const stackCss = (html.match(/\.amy-alert-stack\{[^}]*\}/) || [])[0] || '';
ok(stackCss.length > 0, '定位到 .amy-alert-stack 样式');
ok(/top:\s*76px/.test(stackCss), '★ 桌面端 top 下移到 76px（原 8px）');
const mobileCss = (html.match(/@media\(max-width:600px\)\{\.amy-alert-stack\{[^}]*\}/) || [])[0] || '';
ok(/top:\s*72px/.test(mobileCss), '★ 手机端 top 下移到 72px（原 4px）');
ok(/position:fixed/.test(stackCss), '仍是 fixed 浮层（告警功能保留）');
ok(/z-index:3000/.test(stackCss), '层级 3000 不变');
ok(/pointer-events:none/.test(stackCss), '容器指针穿透不变（不挡点击）');
ok(/left:50%/.test(stackCss) && /translateX\(-50%\)/.test(stackCss), '仍水平居中');

section('[3] 绿色「已处理」反馈卡仍在');
ok(/\.amy-alert-ok\{[^}]*border-left-color:var\(--success\)/.test(html)
  || /\.amy-alert-ok\{[^}]*var\(--success\)/.test(html), '.amy-alert-ok 绿色边框仍在');
ok(/el\.className = 'amy-alert-card amy-alert-ok'/.test(app),
  '_alertFeedback 仍生成绿色反馈卡');

section('[4] 不破坏 v247/v251 告警主链路');
ok(/\.nav-wrap\{position:sticky;top:0;z-index:100/.test(html), '选项卡栏 z-index:100 未改');
ok(/stack\.innerHTML = ''/.test(app), '告警仍一次一张（v251 不拆）');
ok(/_alertFeedback\(msg, shotUrl\)/.test(app), '_alertFeedback 入口仍在');

console.log('\n' + (fail === 0
  ? '✅ v261 门禁 ' + pass + ' 项全部通过'
  : '❌ v261 门禁 ' + fail + '/' + (pass + fail) + ' 项失败'));
process.exit(fail === 0 ? 0 : 1);
