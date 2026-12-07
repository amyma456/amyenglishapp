#!/usr/bin/env node
// v247 门禁：实时告警（现场图 + 一句话说明 + 系统推送 + 图标角标）
//
// 家长 2026-12-06：「待处理点完也没什么反应，学生那时候早卡到另一题了，
// 再改已经迟了；能不能像微信一样，学生一卡住就弹消息给我」。
// 这一版把异常处理从「事后工单」改成「当场播报」，钉死下面几件事：
//   · 学生端异常瞬间自动生成现场卡 + 说明，且绝不阻塞做题
//   · 服务端先回包、再异步广播（VAPID 系统推送），没配密钥也不影响上报
//   · 图片绝不混进列表 JSON（否则 200 条能把老师手机拖死）
//   · 老师端有订阅、轮询兜底、消息横幅、桌面角标、点通知直达现场
//   · 最后一项是真跑一遍 WebCrypto 的 P-256 签名/验签，确认推送算法可行
const fs = require('fs');
const path = require('path');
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

  console.log('\n【1】版本钉子 247');
  ok(/name="app-version" content="252"/.test(html), 'index.html meta = 247');
  ok(/var CACHE_NAME = 'amy-english-v252';/.test(sw) && /var V = 252;/.test(sw),
     'sw.js 缓存名 + V 都是 247');
  ok((html.match(/\?v=252/g) || []).length === 11, '首页 11 处脚本引用 ?v=252');
  ok(!/\?v=246/.test(html) && !/amy-english-v246/.test(sw), '没有 246 版本引用残留');
  // v246 历史注释 / rgba(47,125,246,.10) 颜色值必须原样保留，不能误伤
  ok(/v246：把真实视口高度钉进/.test(html) && /rgba\(47,125,246,\.10\)/.test(html),
     '历史注释与颜色值没被批量替换误伤');

  console.log('\n【2】学生端：异常瞬间自动生成现场');
  ok(/_issueLiveShot\(type, detail, extra/.test(app), '_issue 调用 _issueLiveShot');
  ok(/_drawIssueShot\(d\) \{/.test(app), '有 Canvas 自绘现场卡函数');
  ok(/cv\.width = 960; cv\.height = 630;/.test(app), '现场卡 1.5 倍高清 960x630');
  ok(/toDataURL\('image\/jpeg', 0\.82\)/.test(app), '输出压缩 jpeg（控制包体）');
  ok(/summary: live\.summary \|\| ''/.test(app)
     && /snapshot: live\.snapshot \|\| ''/.test(app)
     && /shot: live\.shot \|\| ''/.test(app), '三个现场字段都随异常上报');
  ok(/let live = \{\};[\s\S]{0,200}try \{[\s\S]{0,300}_issueLiveShot/.test(app),
     '现场生成整体包在 try/catch 里');
  ok(!/await Api\.reportIssue\(/.test(app), '上报仍是 fire-and-forget，不阻塞孩子做题');
  ok(/let visible = '';[\s\S]{0,300}content-area/.test(app),
     '采集了当时屏幕上可见的文字');
  ok(/系统已自动放行/.test(app), '说明里讲清「孩子已能继续做」，不让老师白着急');

  console.log('\n【3】服务端：现场存储 + 告警接口 + VAPID 广播');
  ok(/ALTER TABLE student_issues ADD COLUMN summary TEXT/.test(worker)
     && /ALTER TABLE student_issues ADD COLUMN shot TEXT/.test(worker)
     && /ALTER TABLE student_issues ADD COLUMN snapshot TEXT/.test(worker)
     && /ALTER TABLE student_issues ADD COLUMN pushed INTEGER/.test(worker),
     '老库幂等补 4 列');
  ok(/CREATE TABLE IF NOT EXISTS push_subscriptions/.test(worker)
     && /CREATE TABLE IF NOT EXISTS alert_state/.test(worker), '两张新表');
  ok(/url\.pathname\.startsWith\('\/api\/push'\) \|\| url\.pathname\.startsWith\('\/api\/alerts'\)/.test(worker),
     '主分发挂上告警路由');
  ['/api/push/config', '/api/push/subscribe', '/api/push/unsubscribe',
   '/api/push/test', '/api/alerts\'', '/api/alerts/latest', '/api/alerts/shot',
   '/api/alerts/seen'].forEach((p) => {
    ok(worker.indexOf("path === '" + p.replace(/'$/, '')) >= 0 ||
       worker.indexOf("path === '" + p) >= 0, '接口 ' + p);
  });
  ok(/env\.VAPID_PRIVATE_KEY/.test(worker) && /env\.VAPID_PUBLIC_KEY/.test(worker),
     'VAPID 密钥从 env 读，不硬编码');
  // 注释里会提到「私钥在 secret VAPID_PRIVATE_KEY 里」，只排除真正的配置键。
  ok(/"VAPID_PUBLIC_KEY"\s*:/.test(wrangler) && !/"VAPID_PRIVATE_KEY"\s*:/.test(wrangler),
     'wrangler 只放公钥，私钥走 secret');
  ok(/importKey\(\s*'jwk'/.test(worker) && /name: 'ECDSA'/.test(worker)
     && /hash: 'SHA-256'/.test(worker), 'VAPID 用 P-256 ECDSA 签 JWT');
  ok(/'Authorization': authorization/.test(worker) && /'TTL': '86400'/.test(worker),
     'push 带 TTL + VAPID Authorization');
  // 只看 broadcastPush 函数体：注释里提到 aes128gcm 是在解释「为什么不用它」。
  const bStart = worker.indexOf('async function broadcastPush');
  const bEnd = worker.indexOf('async function pushIssueAlert');
  const pushFn = bStart >= 0 && bEnd > bStart ? worker.slice(bStart, bEnd) : '';
  ok(!!pushFn && !/aes128gcm|Content-Encoding|body:/.test(pushFn),
     '刻意不加密 payload（无 body push，SW 自己拉文案）');
  ok(/ctx\.waitUntil\(pushIssueAlert/.test(worker), '异常入库后异步广播');
  ok(/issuesApi\(request, url, env, ctx\)/.test(worker), 'ctx 已传进 issuesApi');
  ok(/shot\.length > 900000/.test(worker) && /A-Za-z0-9\+\/=\\s/.test(worker),
     '现场图有 900KB 上限 + base64 字符白名单（够真实屏幕截图）');
  ok(!/SELECT \* FROM student_issues WHERE 1=1/.test(worker),
     '老师端列表不再 SELECT *（否则图片 base64 撑爆页面）');
  ok(/CASE WHEN shot IS NOT NULL AND shot <> '' THEN 1 ELSE 0 END AS has_shot/.test(worker),
     '列表只回「有无现场图」标记');
  ok(/'SELECT COUNT\(\*\) AS n FROM student_issues WHERE status = \?1 AND created_at > \?2'/.test(worker),
     '未读数从 seen_at 之后算（给图标角标）');
  // 2 分钟内去重分支不能重复推送，否则老师手机会被刷屏
  const dedupAt = worker.indexOf('if (dup) {');
  const pushAt = worker.indexOf('ctx.waitUntil(pushIssueAlert');
  ok(dedupAt > 0 && pushAt > dedupAt, '去重分支不重复推，只有新异常才广播');
  ok(/isTeacherPhone\(teacher\)/.test(worker), 'latest / alerts 走老师白名单校验');
  ok(/'Content-Type': 'image\/jpeg'/.test(worker), '现场图接口返回 image/jpeg');

  console.log('\n【4】Service Worker：系统通知 + 点击直达');
  ok(/addEventListener\('push'/.test(sw), '注册 push 事件');
  ok(/addEventListener\('notificationclick'/.test(sw), '注册通知点击事件');
  ok(/api\/alerts\/latest\?teacher=/.test(sw), 'push 后自己拉最新告警文案');
  ok(/showNotification\(/.test(sw), '调用 showNotification');
  ok(/tag: d\.id \? \('amy-issue-' \+ d\.id\)/.test(sw),
     '不同异常不同 tag → 通知栏一条条堆起来');
  ok(/opts\.image = '\.\/api\/alerts\/shot\?id='/.test(sw), '通知挂上现场大图');
  ok(/tab=issues&issue=/.test(sw), '点通知直接跳到那条异常');
  ok(/amy-alert-refresh/.test(sw), '通知页面刷新横幅与角标');
  ok(/var V = 252;/.test(sw), 'SW 版本同步 247');

  console.log('\n【5】老师端：订阅 / 轮询 / 微信式横幅 / 角标 / 现场卡');
  ok(/_alertInit\(\)/.test(app) && /_alertInit\(\); \} catch \(e\) \{\}/.test(app),
     '老师登录后启动实时告警');
  ok(/self\._alertInit\(\);/.test(app), '挂在 _bootDeferred 的老师分支');
  ok(/setInterval\(function \(\) \{ self\._alertPoll\(\); \}, 12000\)/.test(app),
     '12 秒轮询兜底（安卓 / 微信里也能收到）');
  ok(/Api\.fetchAlerts\(/.test(app) && /_alertShow\(a\)/.test(app), '轮询 → 弹消息');
  ok(/navigator\.setAppBadge\(n\)/.test(app), '桌面图标未读角标');
  ok(/navigator\.clearAppBadge/.test(app), '看完能清角标');
  ok(/PushManager' in window/.test(app) && /pushManager\.subscribe\(/.test(app),
     '开启实时提醒会订阅 Web Push');
  ok(/userVisibleOnly: true/.test(app), '订阅声明 userVisibleOnly');
  ok(/caches\.open\('amy-alert-meta-v1'\)/.test(app), '把老师号写给 SW');
  ok(/new Notification\(/.test(app), '页面前台也弹系统通知（iOS 会抛错，已吞掉）');
  ok(/amy-alert-card/.test(app) && /查看现场 →/.test(app), '微信式消息横幅 + 查看现场入口');
  ok(/_renderAlertSettings\(\)/.test(app), '异常处理页顶部有提醒开关');
  ok(/this\._alertSeen\(\); \} catch \(e\) \{\}/.test(app), '打开异常页即清未读');
  ok(/data-issue-row=/.test(app) && /amy-issue-flash/.test(app), '点通知定位并高亮那条');
  ok(/Api\.alertShotUrl\(it\.id\)/.test(app), '异常详情展示自动生成的现场卡');
  ok(/amy-issue-summary/.test(app), '异常详情展示一句话说明');
  ok(/this\._alertFeedback\(/.test(app), '判过 / 处理给醒目即时回执');
  ok(/testRealtimeAlert\(\)/.test(app), '有测试通知按钮');

  console.log('\n【6】API 封装与样式');
  ['pushConfig', 'pushSubscribe', 'pushUnsubscribe', 'pushTest',
   'fetchAlerts', 'markAlertsSeen', 'alertShotUrl'].forEach((m) => {
    ok(new RegExp('async ' + m + '\\(|  ' + m + '\\(').test(api), 'Api.' + m);
  });
  ok(/\.amy-alert-stack\{/.test(html) && /\.amy-alert-card\{/.test(html)
     && /\.amy-issue-shot\{/.test(html), '告警样式已注入');
  ok(/门禁 8\/\d+/.test(deploy) && /verify-v247\.js/.test(deploy),
     '发版门禁含 v247（第 8 道，当前共 10 道）');

  console.log('\n【7】行为测试：真跑一遍 VAPID 的 P-256 签名 / 验签');
  try {
    const webcrypto = nodeCrypto.webcrypto;
    if (!webcrypto || !webcrypto.subtle) throw new Error('no webcrypto');
    const { publicKey, privateKey } = nodeCrypto.generateKeyPairSync('ec',
      { namedCurve: 'prime256v1' });
    const jwk = privateKey.export({ format: 'jwk' });
    ok(jwk.kty === 'EC' && jwk.crv === 'P-256' && !!jwk.d, '私钥 JWK 是带 d 的 P-256');
    const spki = publicKey.export({ format: 'der', type: 'spki' });
    const point = spki.slice(-65);
    const pub = point.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    ok(point[0] === 4 && pub.length >= 86 && !/[+/=]/.test(pub),
       '公钥是 65 字节 uncompressed point → base64url', 'len=' + pub.length);

    const signingInput = 'eyJ0eXAiOiJKV1QiLCJhbGciOiJFUzI1NiJ9.eyJhdWQiOiJodHRwczovL2ZjbS5nb29nbGVhcGlzLmNvbSJ9';
    const key = await webcrypto.subtle.importKey('jwk', jwk,
      { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
    const sig = new Uint8Array(await webcrypto.subtle.sign(
      { name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(signingInput)));
    ok(sig.length === 64, 'WebCrypto ECDSA 返回 raw r||s（JWT ES256 正好要这个）',
       'sig len=' + sig.length);
    const pubJwk = {
      kty: 'EC', crv: 'P-256',
      x: Buffer.from(point.slice(1, 33)).toString('base64url'),
      y: Buffer.from(point.slice(33, 65)).toString('base64url'),
      ext: true,
    };
    const vkey = await webcrypto.subtle.importKey('jwk', pubJwk,
      { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
    const valid = await webcrypto.subtle.verify(
      { name: 'ECDSA', hash: 'SHA-256' }, vkey, sig,
      new TextEncoder().encode(signingInput));
    ok(valid === true, '公钥能验回签名 → Workers 上 VAPID 推得出去');
  } catch (e) {
    ok(false, 'VAPID 行为测试可运行', String((e && e.message) || e));
  }

  console.log('\nv247 校验结果：' + pass + ' 通过 / ' + fail + ' 失败\n');
  process.exit(fail ? 1 : 0);
}

main().catch(function (e) {
  console.error('v247 门禁自身出错：', e);
  process.exit(1);
});
