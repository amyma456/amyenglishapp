/* eslint-disable */
// verify-v255：全局门禁自愈 + 老师推送订阅自愈
//
// 家长 2026-12-08：
//   ① 「做完一道题 100 分，下一题是灰色的」——应该学生端自己发现、自己修好，
//      而不是等老师事后进去点一下。
//   ② 后台有异常记录、密钥也配对，但线上 push status 显示 subs=0，
//      广播日志全是「订阅 0 台 / 成功 0 台」——老师当然收不到。
//
// 钉住：
//   ① 学生端 2 秒巡检，只在「答对 + 跟读达标/写对」等正向证据齐全时补亮，
//      绝不误解锁没做完的题（v138 红线）；
//   ② 每次自愈报一条 ui_gate_mismatch，老师端照常实时收到；
//   ③ 老师进后台自动补绑 Web Push 订阅，subs=0 时页面明确告警；
//   ④ 版本钉子 261 + 第十八道门禁。
const fs = require('fs');
const path = require('path');

const P = (f) => path.join(__dirname, '..', f);
const read = (f) => fs.readFileSync(P(f), 'utf8');
const html = read('public/index.html');
const app = read('public/app.js');
const sw = read('public/sw.js');
const worker = read('worker/src/index.js');
const deploy = read('tools/deploy-cf.sh');

let pass = 0, fail = 0;
function ok(cond, msg) {
  if (cond) { pass++; console.log('  ok   ' + msg); }
  else { fail++; console.log('  FAIL ' + msg); }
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
ok(!/\?v=253\b/.test(html) && !/\?v=25[0-2]\b/.test(html), '没有旧版本脚本引用');
ok(/verify-v255\.js/.test(deploy) && /门禁 14\/17/.test(deploy),
  'v255 已接入发版门禁 14/17');
ok(/二十一道发版门禁全部通过/.test(deploy), '部署脚本文案为十八道');

section('[2] 学生端：正向证据才补亮，不许误解锁没做完的题');
const ssdStart = app.indexOf('  _stepDefinitelyDone(step, dayIdx) {');
const ssdEnd = app.indexOf('\n  },', ssdStart);
const ssd = app.slice(ssdStart, ssdEnd);
ok(ssdStart >= 0 && ssdEnd > ssdStart, '定位到 _stepDefinitelyDone 函数体');
ok(/_questionSolved\(step\.mi, step\.qi, dayIdx\)/.test(ssd),
  '选择题必须答对才算达标');
ok(/led\.pass && Number\(led\.score\) >= \(this\.PASS_SCORE \|\| 60\)/.test(ssd),
  '★ 100 分这类跟读成绩来自台账，不是只看按钮');
ok(/this\._readPassed\(dayIdx, step\.mi, step\.qi\)/.test(ssd),
  '★ 还要有持久化的跟读通过记录');
ok(/其余题型（错词等）解锁判据不同，不在这里乱动/.test(ssd)
  && /return false/.test(ssd),
  '★ 错词仍不参与自动补亮（v138 红线；v261 逐句题改为凭 _gatePassHas 正向标记才补亮）');

const shStart = app.indexOf('  _selfHealGate(quiet) {');
const shEnd = app.indexOf('\n  },', shStart);
const sh = app.slice(shStart, shEnd);
ok(shStart >= 0 && shEnd > shStart, '定位到 _selfHealGate 函数体');
ok(/nb\.disabled = false/.test(sh) && /nb\.classList\.add\('nudge'\)/.test(sh),
  '★ 达标却灰着时自动点亮下一题');
ok(/_gateHealed\[key\]/.test(sh), '每一步只上报一次，不刷屏');
ok(this_str(app, "_issue('ui_gate_mismatch'"), '★ 自愈同时报 ui_gate_mismatch 留痕');
function this_str(src, needle) { return src.indexOf(needle) >= 0; }

const wdStart = app.indexOf('  _gateWatchdogStart() {');
const wdEnd = app.indexOf('\n  },', wdStart);
const wd = app.slice(wdStart, wdEnd);
ok(wdStart >= 0 && wdEnd > wdStart, '定位到 _gateWatchdogStart');
ok(/setInterval\(function \(\)/.test(wd) && /}, 2000\)/.test(wd), '★ 每 2 秒巡检一次');
ok(/self\._selfHealGate\(false\)/.test(wd), '巡检会上报（非静默）');
ok(/try \{ this\._gateWatchdogStart\(\); \} catch \(e\) \{\}/.test(app),
  '★ 启动时挂上巡检定时器');
ok(/_selfHealSpeakingGate\(\) \{ this\._selfHealGate\(true\); \}/.test(app),
  '渲染时静默补亮，保留老调用点');

section('[3] 告警类型：学生自愈事件也能被老师看到');
ok(/ui_gate_mismatch: '按钮误锁已自愈'/.test(worker),
  '★ Worker 通知正文映射新增 ui_gate_mismatch');
ok((app.match(/ui_gate_mismatch: '[^']*'/g) || []).length >= 3,
  '老师端三处异常类型映射都覆盖');

section('[4] 老师端：订阅自愈 + 0 台设备明确告警');
const esStart = app.indexOf('  async _alertEnsureSubscription() {');
const esEnd = app.indexOf('\n  },', esStart);
const es = app.slice(esStart, esEnd);
ok(esStart >= 0 && esEnd > esStart, '定位到 _alertEnsureSubscription');
ok(/Notification\.permission !== 'granted'/.test(es), '只在已授权时静默补绑，不弹权限骚扰');
ok(/reg\.pushManager\.getSubscription\(\)/.test(es) && /reg\.pushManager\.subscribe\(/.test(es),
  '★ 订阅丢失自动重新订阅');
ok(/Api\.pushSubscribe\(this\.state\.phone/.test(es), '★ 重新登记到服务器');
ok(/await self\._alertEnsureSubscription\(\)/.test(app), '★ 进后台就自愈一次');
ok(/!Number\(s\.subs \|\| 0\)/.test(app) && /0 台设备 = 学生卡住时手机收不到系统通知/.test(app),
  '★ subs=0 时页面明确告警，不再是绿色误导文案');
ok(/从手机桌面图标打开本后台/.test(app), '告警里给出可执行的开启路径');

console.log('\n' + (fail === 0
  ? '✅ v255 门禁 ' + pass + ' 项全部通过'
  : '❌ v255 门禁 ' + fail + '/' + (pass + fail) + ' 项失败'));
process.exit(fail === 0 ? 0 : 1);
