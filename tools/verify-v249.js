#!/usr/bin/env node
// verify-v249.js — 第 10 道发版门禁
//
// 钉死两件事（家长 2026-12-06）：
//   ① 学生卡住那一刻截「真实屏幕」（带第几题）送到老师后台；
//      「绑定 0 台设备」只是后台推送订阅，跟现场图无关，不能再写成收不到图。
//   ② 下周一~下周日整周换成四大时态 / 不定代词 / 衣物 / 四季 / 比较级专题，
//      9 张图上的题、汉字、英语单词全部覆盖，每天仍是 30 个真实动作。
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const P = (f) => path.join(ROOT, f);
let pass = 0, fail = 0;
function ok(cond, msg, extra) {
  if (cond) { pass++; }
  else { fail++; console.log('  FAIL ' + msg + (extra !== undefined ? '  [' + extra + ']' : '')); }
}
function has(s, re) { return re.test(s); }

const html = fs.readFileSync(P('public/index.html'), 'utf8');
const app = fs.readFileSync(P('public/app.js'), 'utf8');
const api = fs.readFileSync(P('public/api.js'), 'utf8');
const sw = fs.readFileSync(P('public/sw.js'), 'utf8');
const worker = fs.readFileSync(P('worker/src/index.js'), 'utf8');
const dataSrc = fs.readFileSync(P('public/data.js'), 'utf8');
const deploy = fs.readFileSync(P('tools/deploy-cf.sh'), 'utf8');

console.log('[1] 版本钉子');
const meta = (html.match(/name="app-version" content="(\d+)"/) || [])[1];
const swV = (sw.match(/var V = (\d+);/) || [])[1];
ok(meta === '249' && swV === '249', 'index.html / sw.js 都是 v249', meta + '/' + swV);
ok(/CACHE_NAME = 'amy-english-v249'/.test(sw), 'SW 缓存名 v249');
// 只数 .js 脚本（photo.jpeg?v=65 是独立的图片缓存键，与版本无关）
const refs = (html.match(/[a-zA-Z0-9_.-]+\.js\?v=(\d+)/g) || [])
  .map((s) => s.match(/\?v=(\d+)/)[1]);
ok(refs.length === 11 && refs.every((v) => v === '249'),
  '首页 11 处脚本/预加载 ?v=249（含新增的截图库）', refs.length + ' 处');
ok(/门禁 10\/10/.test(deploy) && /node tools\/verify-v249\.js/.test(deploy),
  'v249 已接入发版门禁 10/10');
ok(/十道发版门禁全部通过/.test(deploy), '部署脚本文案同步为十道');

console.log('[2] 真实屏幕截图：本地库 / 引用 / 离线预缓存');
const vendorPath = P('public/vendor/html2canvas.min.js');
ok(fs.existsSync(vendorPath), 'html2canvas 已本地打包（不依赖 CDN）');
if (fs.existsSync(vendorPath)) {
  const v = fs.readFileSync(vendorPath, 'utf8');
  ok(v.length > 100000 && /html2canvas/.test(v.slice(0, 200)), '库文件完整', v.length + ' 字节');
  ok(/Copyright/.test(v.slice(0, 400)), '带原许可证头');
}
ok(/<script defer src="vendor\/html2canvas\.min\.js\?v=249"><\/script>/.test(html),
  '首页引用本地截图库');
ok(/\.\/vendor\/html2canvas\.min\.js\?v=' \+ V/.test(sw), 'SW 预缓存截图库（离线也能截）');

console.log('[3] 学生端：截真实那一屏 + 明确写第几题');
ok(/async _captureRealShot\(id\)/.test(app), '存在真实截屏函数');
ok(/window\.html2canvas\(area,/.test(app), '调用 html2canvas 截当前内容区');
ok(/getElementById\('content-area'\)/.test(app), '截的是 content-area（题目这一屏）');
ok(/const scale = Math\.max\(1, Math\.min\(2, 1080 \/ box\.width\)\)/.test(app),
  '2 倍像素但封顶 1080 宽（清晰又不会撑爆）');
ok(/setTimeout\(function \(\) \{ rej\(new Error\('screenshot timeout'\)\); \}, 2500\)/.test(app),
  '2.5 秒超时，绝不拖住孩子做题');
ok(/onclone: function \(doc\)/.test(app) && /app-toast/.test(app),
  '截图时隐藏浮层/横幅，只留题目');
ok(/第 ' \+ \(Number\(qi\) \+ 1\) \+ ' 题/.test(app), '图上明确写「第几题」');
ok(/第 ' \+ \(day \+ 1\) \+ ' 天/.test(app) && /模块 ' \+ \(Number\(mi\) \+ 1\)/.test(app),
  '图上明确写第几天 / 模块几 / 第几步');
ok(/image\/jpeg', 0\.86/.test(app), '真实截图用高清 JPEG');
ok(/b64\.length > 900000/.test(app), '客户端限制 base64 ≤900KB');
ok(/await Api\.reportIssueShot\(id, b64\)/.test(app), '截图补传到同一条异常');
ok(/p\.then\(\(r\) => \{[\s\S]{0,160}this\._captureRealShot\(r\.id\)/.test(app),
  '上报拿到 id 后才异步补图，先报的文字不阻塞');
ok(/cv\.width = 960; cv\.height = 630;/.test(app) && /x\.scale\(1\.5, 1\.5\)/.test(app),
  '兜底现场卡升级为 1.5 倍高清');
ok(/image\/jpeg', 0\.82/.test(app), '兜底卡 JPEG 质量 0.82');
ok(/\(isFinite\(qiN\) && qiN >= 0 \? ' · 第 ' \+ \(qiN \+ 1\) \+ ' 题/.test(app),
  '兜底卡/人话说明也写第几题');
ok(/let live = \{\}/.test(app) && /live\.shot \|\| ''/.test(app),
  '截图库没加载成功时仍有自绘卡兜底');

console.log('[4] 接口：补图 / 上限 / 真实截图标记');
ok(/async reportIssueShot\(id, shot\)/.test(api) && /\/api\/issues\/shot/.test(api),
  'api.js 有 reportIssueShot');
ok(/path === '\/api\/issues\/shot' && request\.method === 'POST'/.test(worker),
  'worker 有补图接口');
ok(/shot\.length > 900000/.test(worker), '服务端同样 900KB 上限');
ok(/UPDATE student_issues SET shot = \?1, snapshot = \?2 WHERE id = \?3/.test(worker),
  '只换图、不改状态、不重复推');
ok(/snap\.real_shot = 1/.test(worker), '记录标记为真实屏幕截图');
ok(/real_shot: realShot/.test(worker), 'latest-shot 接口回传真实截图标记');
ok(/SELECT id, student_name[\s\S]{0,260}snapshot[\s\S]{0,260}FROM student_issues/.test(worker),
  '最近现场查询带 snapshot');
ok(!/res\.status === 404 \|\| res\.status === 410 \|\| res\.status === 403/.test(worker),
  '403 不再误删订阅（v248 修复仍在）');

console.log('[5] 老师端：把「绑定设备」和「现场图」讲清楚');
ok(!/服务器还没绑定任何设备/.test(app), '删掉误导性的绿色警告');
ok(/后台推送设备 0 台 —— 这只影响「App 关着时手机通知栏弹消息」/.test(app),
  '测试通知结果明确区分两件事');
ok(/学生卡住的现场图不受影响，已经照常送到这个后台了/.test(app),
  '明确告诉老师现场图照常送达');
ok(/这类浏览器本身不支持后台推送，\s*'\s*\+ '不是绑定失败/.test(app),
  '微信/普通网页说明是浏览器限制，不是绑定失败');
ok(/这一项只管「App 关着时手机通知栏弹不弹」/.test(app), '体检面板说明订阅只管通知栏');
ok(/学生卡住的现场图和页面内提醒/.test(app) && /不受影响，照常送到这个后台/.test(app),
  '体检面板写清现场图不受影响');
ok(/不需要绑定任何设备/.test(app), '设置区写明看现场图不需要绑定');
ok(/学生卡住那一屏的真实截图/.test(app) && /s\.real_shot/.test(app),
  '后台大图标注「真实截图」');
ok(/ls\.real_shot/.test(app), '点测试通知时按真实截图给文案');
ok(/第几题一眼能看见/.test(app), '测试卡片提示第几题可见');

console.log('[6] 下周（WEEK11）题库：9 张图的知识点与词汇全覆盖');
const wm = dataSrc.match(/const WEEK11 = (\[[\s\S]*?\]);\nconst HOMEWORK_WEEKS/);
ok(!!wm, 'WEEK11 可解析');
let W = [];
try { W = JSON.parse(wm[1]); } catch (e) { ok(false, 'WEEK11 JSON 合法', e.message); }
ok(W.length === 7, '下周仍是 7 天');
const allText = W.map((d) => JSON.stringify(d)).join('\n');
const themes = W.map((d) => d.theme_cn || '');
[
  ['四大时态①', /一般现在 \/ 一般过去/],
  ['一般过去时', /一般过去时/],
  ['现在进行时', /现在进行时/],
  ['一般将来时', /一般将来时/],
  ['不定代词专项', /both\/all · each\/every · some\/any · either\/neither · none\/no/],
  ['形容词三级', /原级 as…as \/ 比较级 -er \/ 最高级 -est/],
  ['四季与天气', /四季与天气表达/],
].forEach(([n, re]) => ok(themes.some((t) => re.test(t)), '主题含「' + n + '」'));

// 知识点：题目 + 文章 + 解析里都要出现
const points = [
  ['一般过去时', /一般过去时|yesterday|last winter|wore|went|did/i],
  ['一般现在时', /一般现在时|usually|always|every Monday/i],
  ['现在进行时', /现在进行时|am wearing|is raining|are playing|is putting/i],
  ['一般将来时', /一般将来时|will be|will wear|next week/i],
  ['both / all', /both|all of|All of/i],
  ['each / every', /each|Every/i],
  ['some / any', /some|any/i],
  ['either / neither', /either|neither/i],
  ['none / no', /None|no coat|no season|no food/i],
  ['衣物表达', /T-shirt|sweater|jacket|coat|boots|scarf|gloves|pajamas|swimsuit/i],
  ['季节表达', /spring|summer|autumn|fall|winter|season/i],
  ['原级 as...as', /as windy as|as \.\.\. as|as\.\.\.as/i],
  ['比较级', /cheaper|heavier|nicer|warmer|比较级/],
  ['最高级', /cheapest|heaviest|most interesting|coldest|longest|最高级/],
];
points.forEach(([n, re]) => ok(re.test(allText), '知识点覆盖：' + n));

// 9 张图里的英语单词（衣物表 / 四季 / 小红帽 / 比较级），按词边界查
const vocab = [
  't-shirt', 'shirt', 'blouse', 'sweater', 'jumper', 'hoodie', 'jacket', 'coat',
  'vest', 'uniform', 'pants', 'trousers', 'jeans', 'shorts', 'skirt', 'dress',
  'shoes', 'sneakers', 'trainers', 'sandals', 'boots', 'socks', 'tights',
  'hat', 'cap', 'scarf', 'gloves', 'belt', 'tie', 'pajamas', 'pyjamas', 'swimsuit',
  'spring', 'summer', 'autumn', 'fall', 'winter', 'weather', 'warm', 'hot', 'cool',
  'cold', 'raindrops', 'rainy', 'sunshine', 'sunny', 'windblown', 'windy',
  'cloudbank', 'cloudy', 'snow', 'snowy', 'leaves', 'yellow', 'umbrella', 'raincoat',
  'wolf', 'swallowed', 'pretend', 'arrived', 'found', 'strange', 'about', 'hunter',
  'noise', 'rushed', 'killed', 'saved', 'both', 'lesson', 'must', 'follow',
  'trust', 'strangers', 'easily', 'arrive', 'kill', 'save', 'find', 'hear',
  'learn', 'put', 'word', 'eat', 'lie', 'rush', 'grandmother',
  'cheaper', 'heavier', 'nicer', 'better', 'worst', 'most interesting', 'longest',
];
const missWords = vocab.filter((w) => !new RegExp('\\b' + w.replace(/[-]/g, '\\-') + '\\b', 'i').test(allText));
ok(missWords.length === 0, '图片上的英语单词全部用上', missWords.join(','));
// 图片上的汉字主题
['上装', '下装', '鞋袜', '配饰', '春天', '夏天', '秋天', '冬天', '天气', '改错',
  '单项选择', '比较级', '最高级', '原级', '频度副词', '小红帽'].forEach((cn) => {
  ok(allText.indexOf(cn) >= 0, '图片汉字用上：' + cn);
});

// 25 道原题的关键句（题干或完形文章里）
const originals = [
  'It is snowy yesterday', 'My brother always wear', 'children are play',
  'putting on my scarf', 'Last summer, she go', "What's the weather like today",
  'usually ___ my pajamas', 'Look! It ___ outside', 'sneakers yesterday',
  'a lot of snow next week', 'This T-shirt is much', 'Which is 2___',
  'the 3___ book', 'My jacket is 4___', 'the 5___ of the two',
  'all the leaves are yellow', 'Both of the three shirts', 'any sweaters',
  'Every of the two pairs', 'Neither of them', "don't like ___ of them",
  'Each student in my class', 'Which jacket do you want', 'always hungry after school',
  'Would you like ___ pajamas',
];
const missQ = originals.filter((k) => allText.indexOf(k) < 0);
ok(missQ.length === 0, '练习卷 25 道题的原句全部进入下周', missQ.join(' | '));
ok(/Little Red Riding Hood \(II\)/.test(allText), '小红帽（下）短文用上');
ok(/Four Seasons/.test(allText), 'Four Seasons 四季小诗用上');
ok(/as windy as fall/.test(allText), '原级 as...as 同义句用上');

// 每天 30 个真实动作（verify-weeks.js v241 红线）
function splitEN(t) {
  return String(t || '').replace(/\s+/g, ' ').match(/[^.!?]+[.!?]+["']?(?=\s|$)/g) || [String(t)];
}
function units(d) {
  let n = 0;
  (d.modules || []).forEach((m) => {
    if (m.words) n += m.words.length;
    if (m.questions) n += m.questions.length;
    if (m.blanks) n += m.blanks.length;
    if (m.passage) n += 2 * splitEN(m.passage).length;
    if (m.type === 'writing_template') n += splitEN(m.full_text).length;
  });
  return n;
}
W.forEach((d, i) => ok(units(d) === 30, '下周第 ' + (i + 1) + ' 天恰好 30 个动作', units(d)));
const modTypes = W.map((d) => (d.modules || []).map((m) => m.type).join(','));
ok(modTypes[6].indexOf('cloze') >= 0 && modTypes[6].indexOf('reading') < 0,
  '周日只留完形，不与阅读撞车');

console.log('[7] 行为验证：截图补传接口的入参校验可离线推演');
// 从 worker 源码抽出补图接口的实现段，确认顺序：先验 id/长度/字符白名单，再查库、再写
const seg = worker.slice(worker.indexOf("path === '/api/issues/shot'"),
  worker.indexOf("path === '/api/issues/shot'") + 1800);
ok(/if \(!id \|\| shot\.length > 900000 \|\| !\/\^\[A-Za-z0-9\+\/=\\s\]\+\$\/\.test\(shot\)\)/.test(seg),
  '非法/超大图直接 400，不会写进 D1');
ok(/if \(!row\) return json\(\{ error: 'not_found' \}, 404\)/.test(seg),
  '不存在的 id 返回 404，不新建记录');
ok(/SELECT shot FROM student_issues WHERE id = \?1/.test(worker),
  '现场图仍走单独接口，列表不塞 base64');

console.log('\n' + (fail === 0 ? '✅ v249 门禁 ' + pass + ' 项全部通过' : '❌ ' + fail + '/' + (pass + fail) + ' 项失败'));
process.exit(fail === 0 ? 0 : 1);
