/* eslint-disable */
// verify-v251：老师端异常弹窗不叠加 + 异常页/打卡统计/游戏积分首屏直出
//
// 家长 2026-12-07 原话：
//   「老师端的电脑界面和手机界面一进去这个报错界面就很乱，它是叠在一起的」
//   「游戏界面刚一进去全是 0 分，要等好几秒才能是最新的数据」
//   「学生打卡统计界面一进去也是最新的，也要等几秒，或者等好久」
//
// 钉住：
//   ① 告警一次只显示一张卡；正文只有「谁 · 第几天第几题 · 什么错」一句
//   ② 老师进后台立刻轮询 + 本机缓存先画；不再等 1.5 秒定时器
//   ③ 异常页 / 打卡统计 / 游戏榜登录即预热，并有本机缓存兜首屏
//   ④ 打卡表 20 秒刷新（原来 60 秒），游戏榜缓存落盘
const fs = require('fs');
const path = require('path');

const P = (f) => path.join(__dirname, '..', f);
const read = (f) => fs.readFileSync(P(f), 'utf8');
const html = read('public/index.html');
const app = read('public/app.js');
const game = read('public/game.js');
const sw = read('public/sw.js');
const worker = read('worker/src/index.js');
const deploy = read('tools/deploy-cf.sh');

let pass = 0, fail = 0;
function ok(cond, msg) {
  if (cond) { pass++; console.log('  ok   ' + msg); }
  else { fail++; console.log('  FAIL ' + msg); }
}
function section(s) { console.log('\n' + s); }

section('[1] 版本钉子 252（历史脚本，钉当前版本）');
const meta = (html.match(/name="app-version" content="(\d+)"/) || [])[1];
const swV = (sw.match(/var V = (\d+);/) || [])[1];
ok(meta === '261' && swV === '261', 'index.html / sw.js 都是 v261', meta + '/' + swV);
ok(/CACHE_NAME = 'amy-english-v261'/.test(sw), 'SW 缓存名 v261');
const refs = (html.match(/[a-zA-Z0-9_.-]+\.js\?v=(\d+)/g) || [])
  .map((s) => s.match(/\?v=(\d+)/)[1]);
ok(refs.length === 11 && refs.every((v) => v === '261'),
  '首页 11 处脚本/预加载 ?v=261', refs.length + ' 处');
ok(!/\?v=252\b/.test(html) && !/\?v=24[0-9]\b/.test(html), '没有旧版本脚本引用');
ok(/门禁 11\/17/.test(deploy) && /node tools\/verify-v251\.js/.test(deploy),
  'v251 已接入发版门禁 11/17');
ok(/二十一道发版门禁全部通过/.test(deploy), '部署脚本文案同步为十八道');

section('[2] 告警卡：一次一张 + 一句话');
ok(/stack\.innerHTML = '';/.test(app), '★ 新告警先清掉旧卡，不再叠 5 张');
ok(!/stack\.children\.length > 5/.test(app), '旧的「最多留 5 张」已移除');
ok(!/list\.slice\(0, 5\)/.test(app), '一次轮询不再连弹 5 条');
ok(/_alertShort\(a\)/.test(app) && /const who = a\.student_name/.test(app),
  '正文取自结构化字段（谁 / 第几天 / 第几题 / 什么错）');
ok(!/esc\(a\.body \|\| ''\)/.test(app), '卡片不再塞服务端长篇 summary');
ok(/查看现场 →/.test(app) && /amy-alert-shot/.test(app), '现场图与查看现场入口保留');
ok(/_alertHideTimer = setTimeout\(function \(\) \{ if \(el\.parentNode\) el\.remove\(\); \}, 30000\)/.test(app),
  '30 秒自动收起，屏幕不长期被挡');
ok(/\.amy-alert-body\{[^}]*white-space:nowrap/.test(html), '卡上正文单行省略');
ok(/\.amy-alert-shot\{[^}]*max-height:130px/.test(html), '现场图缩到一屏内');
ok(/const summary = who \+ ' · ' \+ whereTag \+ ' · ' \+ typeCn;/.test(app),
  '学生端上报的一句话也精简了');
ok(!/这条只是把现场告诉你/.test(app) && !/系统已自动放行，孩子能继续做，这条只是/.test(worker),
  '弹窗/通知里不再有放行说明废话');
ok(/if \(r\.summary\) return String\(r\.summary\)\.slice\(0, 80\);/.test(worker),
  '服务端告警正文封顶 80 字');

section('[3] 告警首屏：进后台立刻有');
ok(/this\._alertPoll\(\);[\s\S]{0,200}v248：密钥/.test(app), '★ 登录后立刻轮询（去掉 1.5 秒延迟）');
ok(!/setTimeout\(function \(\) \{ self\._alertPoll\(\); \}, 1500\)/.test(app),
  '旧的 1.5 秒定时器已移除');
ok(/amy-alerts-cache-v1/.test(app), '告警缓存到本机，下次先画缓存');
ok(/localStorage\.setItem\('amy-alerts-cache-v1'/.test(app), '每次轮询把最新告警写回本机');
ok(/setInterval\(function \(\) \{ self\._alertPoll\(\); \}, 12000\)/.test(app),
  '12 秒兜底轮询保留（v247 红线）');

section('[4] 打卡统计 / 异常页首屏直出');
ok(/_pullCloudCheckins\(scope\) \{/.test(app) && /_doPullCloudCheckins\(scope\)/.test(app),
  '打卡拉取合并并发请求');
ok(/this\._ckPulling\[key\] = p;/.test(app), '同一份数据并发只走一趟网络');
ok(/}, 20000\);[\s\S]{0,120}_warmData\(\)/.test(app), '打卡页 20 秒刷新 + 登录预热');
ok(/_warmData\(\); \} catch \(e\) \{\}/.test(app), '进 App 后台立刻预热三处数据');
ok(/amy-issues-cache-v1/.test(app) && /_issuesCacheLoad\(\)/.test(app),
  '异常页有本机缓存，不再白屏等两次请求');
ok(/const hasCache = !!\(cache\.weekAt && cache\.lists\[key\]\);/.test(app),
  '有缓存时同步出首屏，没缓存才等网络');
ok(/_warmIssues\(false, true\)/.test(app), '缓存过期时后台刷新并补画');
ok(/_warmIssues\(true, false\)/.test(app), '无缓存时直接等这一趟');
ok(!/const weekAll = await Api\.listIssues/.test(app), 'renderIssues 首屏不再被网络挡住');

section('[5] 游戏积分首屏直出');
ok(/BOARD_KEY = 'amy_wordgame_board_v1'/.test(game), '榜单落盘键');
ok(/var cachedBoard = JSON\.parse\(localStorage\.getItem\(BOARD_KEY\)/.test(game),
  '★ 模块加载就用上次榜单，不再从空榜全 0 开始');
ok(/localStorage\.setItem\(BOARD_KEY, JSON\.stringify\(BOARD\)\)/.test(game),
  '拉到新榜写回本机');
ok(/prime: function \(\)/.test(game) && /this\.prime\(\);/.test(game),
  '登录即预热游戏榜，进页不再等第一趟网络');
ok(!/if \(!n \|\| G\.phase === 'playing'\) return;/.test(game),
  '打卡没有新增也要重算，不再是 0');
ok(/if \(G\.phase === 'playing'\) return;[\s\S]{0,120}G\.info = todayInfo\(\);/.test(game),
  '非答题态总是用最新打卡重画');

console.log('\n' + (fail === 0
  ? '✅ v251 门禁 ' + pass + ' 项全部通过'
  : '❌ v251 门禁 ' + fail + '/' + (pass + fail) + ' 项失败'));
process.exit(fail === 0 ? 0 : 1);
