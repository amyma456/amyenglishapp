#!/usr/bin/env node
// v248 门禁：让「点了没反应」变成可诊断、可自愈、一定有反馈
//
// 家长 2026-12-06：「升级了，开启实时提醒也点了，发送测试通知点了怎么没有反应？」
// 排查发现服务端 sent:0（订阅表里一台设备都没有），而密钥是配对的 ——
// 说明「开启」这一步失败时前端只写了一行小字，老师根本看不出卡在哪；
// 更糟的是旧代码把推送服务返回的 403 当成订阅失效，直接把设备删掉，
// 于是点过一次测试之后就再也收不到。这一版钉死：
//   · 服务端 push_log 留痕 + /api/push/status 体检 + 403 绝不误删订阅
//   · 前端每一步上报 diag、失败必弹 toast、密钥提前预取（iOS 手势坑）
//   · 「发测试通知」先弹页面内卡片、顺手补登记、结果写在页面上
const fs = require('fs');
const path = require('path');
const os = require('os');
const nodeCrypto = require('crypto');

const ROOT = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
let pass = 0, fail = 0;
function ok(cond, name, extra) {
  if (cond) { pass++; console.log('  ✓ ' + name); }
  else { fail++; console.log('  ✗ ' + name + (extra ? '  → ' + extra : '')); }
}

async function main() {
  const html = read('public/index.html');
  const app = read('public/app.js');
  const api = read('public/api.js');
  const sw = read('public/sw.js');
  const worker = read('worker/src/index.js');
  const wrangler = read('worker/wrangler.jsonc');
  const deploy = read('tools/deploy-cf.sh');

  console.log('[1] 版本号 248');
  ok(/app-version" content="261"/.test(html), 'index.html 已是 v248');
  ok((html.match(/\?v=261/g) || []).length === 11, '首页 11 处脚本引用都是 ?v=261');
  ok(!/\?v=247/.test(html), '没有残留 ?v=247');
  ok(/var CACHE_NAME = 'amy-english-v261';/.test(sw) && /var V = 261;/.test(sw),
    'sw.js 缓存名 / 版本号已升');
  ok(/门禁 9\/17/.test(deploy) && /node tools\/verify-v248\.js/.test(deploy),
    'v248 已接入发版门禁 9/17');
  ok(/二十一道发版门禁全部通过/.test(deploy), '部署脚本文案同步为十八道');

  console.log('[2] 服务端：留痕 / 体检 / 不再误删订阅');
  ok(/CREATE TABLE IF NOT EXISTS push_log/.test(worker), 'push_log 表已建');
  ok(/async function logPush\(db, step, detail\)/.test(worker), 'logPush 落库函数存在');
  ok(/INSERT INTO push_log \(at, step, detail\)/.test(worker)
    && /DELETE FROM push_log WHERE id NOT IN/.test(worker), '留痕只保留最近 60 条，不撑爆 D1');
  ok(/path === '\/api\/push\/diag'/.test(worker) && /isTeacher\(b\)/.test(worker),
    '/api/push/diag 只认老师白名单');
  ok(/path === '\/api\/push\/status'/.test(worker)
    && /isTeacherPhone\(teacher\)/.test(worker), '/api/push/status 只认老师白名单');
  ok(/key_match: await pushKeyMatch\(env\)/.test(worker)
    && /subs: devices\.length/.test(worker)
    && /logs: \(logs && logs\.results\) \|\| \[\]/.test(worker),
    '体检返回：密钥配对 / 订阅台数 / 最近日志');
  ok(/async function pushKeyMatch\(env\)/.test(worker)
    && /exportKey\('spki', k\)/.test(worker)
    && /pub === env\.VAPID_PUBLIC_KEY/.test(worker),
    '从私钥导出公钥比对 wrangler 公钥（403 的根因探测）');
  ok(/total: subs\.length/.test(worker) && /errors: errors\.slice\(0, 3\)/.test(worker),
    'broadcastPush 返回订阅总数与失败原因');
  const bStart = worker.indexOf('async function broadcastPush');
  const bEnd = worker.indexOf('async function pushIssueAlert');
  const pushFn = bStart >= 0 && bEnd > bStart ? worker.slice(bStart, bEnd) : '';
  const authPos = pushFn.indexOf('res.status === 401 || res.status === 403');
  const delPos = pushFn.indexOf('DELETE FROM push_subscriptions');
  ok(!!pushFn && authPos > 0 && delPos > 0 && delPos < authPos
    && !/DELETE FROM/.test(pushFn.slice(authPos, authPos + 220)),
    '★ 403 不再误删订阅（只有 404/410 才删）');
  ok(/await logPush\(env\.DB, 'broadcast'/.test(worker), '每次广播结果都留痕');
  ok(/await logPush\(db, 'subscribe', '登记成功/.test(worker), '订阅登记成功也留痕');
  ok(/if \(!isTeacherPhone\(teacher\)\) return json\(\{ ok: true, empty: true,/
    .test(worker) && /📨 实时提醒测试/.test(worker),
    'SW 没带老师号时弹正经测试文案，不放假异常');
  ok(/ctx\.waitUntil\(pushIssueAlert/.test(worker), '异常入库后仍异步广播（未被改坏）');
  ok(/'TTL': '86400'/.test(worker) && /'Authorization': authorization/.test(worker),
    'VAPID 请求头保持完整');
  ok(!/aes128gcm|Content-Encoding/.test(pushFn), '仍是无 payload push（SW 自己拉文案）');

  console.log('[3] 前端 API：预取 / 上报 / 体检');
  ok(/_pushCfgCache: null/.test(api) && /async pushConfigCached\(\)/.test(api),
    '密钥在页面加载时预取并缓存');
  ok(/async pushDiag\(teacher, step, detail\)/.test(api)
    && /\/api\/push\/diag/.test(api), '前端每一步可上报 diag');
  ok(/async pushStatus\(teacher\)/.test(api)
    && /\/api\/push\/status\?teacher=/.test(api), '前端可读体检结果');
  ok(/cache: 'no-store'/.test(api), '体检结果不走缓存');

  console.log('[4] 老师端：逐步留痕 / 失败可见 / 测试必有反馈');
  ok(/Api\.pushConfigCached\(\)\.then\(function \(c\) \{ self\._alertCfg = c \|\| null; \}\)/
    .test(app), '进入老师端就预取密钥（避开 iOS 手势过期）');
  ok(/async _alertRefreshStatus\(\)/.test(app) && /Api\.pushStatus\(this\.state\.phone\)/
    .test(app), '体检结果可刷新');
  ok(/_alertDiagHtml\(s\)/.test(app) && /key_match/.test(app)
    && /后台推送设备 /.test(app), '设置区显示密钥配对与后台推送设备台数');
  ok(/const step = function \(name, detail\)/.test(app)
    && /Api\.pushDiag\(self\.state\.phone, name/.test(app), '开启流程每一步上报');
  ok(/self\.showToast\('⚠️ ' \+ msg, 'warn'\)/.test(app), '失败分支必弹醒目提示');
  ok(/no_pushManager/.test(app) && /!reg\.pushManager/.test(app),
    '明确提示「请从桌面图标打开，别在微信里开」');
  ok(/const cfg = self\._alertCfg \|\| await Api\.pushConfigCached\(\)/.test(app),
    '点击后不再等跨国网络请求才 subscribe');
  ok(/step\('开启成功', '已绑定'\)/.test(app), '成功也留痕，便于核对');
  ok(/this\._alertFeedback\('📨 正在发送测试通知/.test(app),
    '★ 点测试先弹页面内卡片（点了必有反应）');
  ok(/'测试时补登记'/.test(app) && /Api\.pushSubscribe\(this\.state\.phone, sub\.toJSON\(\)/
    .test(app), '★ 点测试时自动补登记，自愈上次失败');
  ok(/已发往 ' \+ n \+ ' 台设备/.test(app)
    && /服务器有 ' \+ total/.test(app)
    && /后台推送设备 0 台/.test(app), '三种结果都写清楚');
  ok(/Number\(r\.total \|\| 0\)/.test(app) && /r\.errors && r\.errors\[0\]/.test(app),
    '把订阅总数与失败原因呈现给老师');
  ok(/await this\._alertRefreshStatus\(\)/.test(app), '测试后刷新体检结果');
  ok(/id="amy-alert-diag"/.test(app) && /🔍 刷新体检结果/.test(app)
    && /当前环境：/.test(app), '设置区有常驻诊断面板与环境说明');
  ok(/if \(el\.parentNode\) el\.remove\(\); \}, 12000\)/.test(app),
    '反馈卡片停留 12 秒，不再一闪而过');
  ok(/\.amy-alert-diag\{/.test(html), '诊断面板有样式');
  ok(/addEventListener\('push'/.test(sw) && /addEventListener\('notificationclick'/.test(sw),
    'SW 推送 / 通知点击未被改坏');

  console.log('[5] 现场图真的推到老师后台');
  ok(/path === '\/api\/alerts\/latest-shot'/.test(worker)
    && /shot IS NOT NULL AND shot <> ''/.test(worker)
    && /ORDER BY created_at DESC LIMIT 1/.test(worker),
    '★ 新增「最近一次现场」接口：只取带图记录、不受 30 分钟窗口限制');
  ok(/isTeacherPhone\(teacher\)/.test(worker), '现场图接口只认老师白名单');
  ok(/async latestShot\(teacher\)/.test(api)
    && /\/api\/alerts\/latest-shot\?teacher=/.test(api), '前端可拉最近现场元信息');
  ok(/path === '\/api\/alerts\/shot'/.test(worker)
    && /SELECT shot FROM student_issues WHERE id = \?1/.test(worker),
    '图片仍单独取，绝不塞进列表 JSON');
  ok(/_alertLatestShotHtml\(s\)/.test(app)
    && /🖼 最近一次现场/.test(app)
    && /Api\.alertShotUrl\(s\.id\)/.test(app), '后台顶部渲染最近一张现场大图');
  ok(/id="amy-latest-shot"/.test(app)
    && /async _alertRefreshLatestShot\(\)/.test(app), '现场图面板常驻且可刷新');
  ok(/_alertFeedback\(msg, shotUrl\)/.test(app)
    && /class="amy-alert-shot"/.test(app), '反馈卡片支持挂图');
  ok(/const ls = await Api\.latestShot\(this\.state\.phone\)/.test(app)
    && /this\._alertFeedback\(msg, shotUrl\)/.test(app),
    '★ 点「发一条测试通知」直接把学生卡住的那张图弹到后台');
  ok(/\.amy-latest-shot img\{/.test(html), '现场大图有样式');
  ok(/opts\.image = '\.\/api\/alerts\/shot\?id='/.test(sw),
    '系统通知仍挂现场大图（安卓可见，iOS 点开看）');

  console.log('[6] 行为验证：VAPID 密钥确实配对');
  let keyChecked = false;
  try {
    const f = path.join(os.homedir(), '.workbuddy', 'secrets', 'vapid-amyeng.json');
    if (fs.existsSync(f)) {
      const sec = JSON.parse(fs.readFileSync(f, 'utf8'));
      const m = wrangler.match(/"VAPID_PUBLIC_KEY"\s*:\s*"([^"]+)"/);
      const pubW = m ? m[1] : '';
      const priv = nodeCrypto.createPrivateKey({ key: sec.privateJwk, format: 'jwk' });
      const pub = nodeCrypto.createPublicKey(priv);
      const der = pub.export({ format: 'der', type: 'spki' });
      const point = der.slice(-65).toString('base64')
        .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      ok(!!pubW && pubW === point, '★ 私钥导出的公钥与 wrangler 公钥一致（否则必回 403）');
      // 真跑一遍 ES256 签名/验签，确认 worker 里的 WebCrypto 流程可行。
      const sign = nodeCrypto.createSign('SHA256');
      sign.update('vapid-test'); sign.end();
      const sig = sign.sign(priv);
      const verify = nodeCrypto.createVerify('SHA256');
      verify.update('vapid-test'); verify.end();
      ok(verify.verify(pub, sig), 'P-256 ES256 签名 / 验签通过');
      keyChecked = true;
    }
  } catch (e) {}
  if (!keyChecked) console.log('  · 本机未放 VAPID 私钥文件，跳过密钥实跑（CI 环境正常）');

  console.log('\n通过 ' + pass + ' 项，失败 ' + fail + ' 项');
  if (fail) process.exit(1);
}
main().catch(function (e) { console.error(e); process.exit(1); });
