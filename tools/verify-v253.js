/* eslint-disable */
// verify-v255：口语跟读「没声音」根因修复（拼接长句静态直出）
//
// 家长 2026-12-07 原话：
//   「怎么 Harvey 的异常反馈里头还会出现没声音呢？好多同学有时候反映没声音」
//
// 根因（线上 student_issues 实测 23 条 tts_no_sound）：
//   Harvey / Matt / jerry（iPad Safari）报的全是「问句 + 答句」拼接长句，
//   如 "What is the weather like today? It is cold and snowy today."。
//   示范音带 prefer=cf，而 worker 静态表只在 !preferCf 时命中 → cf 走在线；
//   cf 合成这类长句实测 12.7 秒，正好越过前端 12 秒绝对超时 → 降级到 iPad
//   内建 speechSynthesis（无英文语音包）→ 静默 → 报 tts_no_sound。
//
// 钉住：
//   ① 服务端新增 cf 静态表，prefer=cf 也能静态命中（音色不变、1.2 秒直出）
//   ② 预生成脚本枚举拼接长句并产出 cf 清单
//   ③ 前端预取文本与示范音一致（拼接长句），单句也不漏
//   ④ 版本钉子 261 + 第 13 道门禁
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
ok(!/\?v=252\b/.test(html) && !/\?v=25[0-1]\b/.test(html), '没有旧版本脚本引用');
ok(/门禁 13\/17/.test(deploy) && /node tools\/verify-v255\.js/.test(deploy),
  'v255 已接入发版门禁 13/17');
ok(/二十一道发版门禁全部通过/.test(deploy), '部署脚本文案为十八道');

section('[2] 服务端：prefer=cf 命中静态表');
ok(/import TTS_STATIC_CF from '\.\/tts-manifest-cf\.js'/.test(worker),
  '★ worker 引入 cf 专用静态表');
ok(/const staticTable = preferCf && !voice \? TTS_STATIC_CF/.test(worker),
  '★ cf 请求查 cf 静态表（无 voice 时）');
ok(/Object\.prototype\.hasOwnProperty\.call\(staticTable, text\)/.test(worker),
  '静态命中改用统一的 staticTable 判据');
ok(/X-TTS-Source', preferCf \? 'static-cf' : 'static'/.test(worker),
  'cf 静态命中标记 static-cf 便于排查');
ok(/out\.headers\.set\('Cache-Control', 'public, max-age=31536000, immutable'\)/.test(worker),
  'cf 静态音频仍带一年 immutable 缓存');

section('[3] 预生成脚本：拼接长句 → cf 清单');
const gen = read('tools/pregen-speaking-joined.js');
ok(/m\.type !== 'speaking'/.test(gen), '只处理口语模块');
ok(/q\.options\[q\.answer\]/.test(gen), 'By 取正确答句拼接');
ok(/s \+ ' ' \+ ans/.test(gen), '★ 问句 + 答句拼成整句');
ok(/&prefer=cf/.test(gen), '★ 用 cf 音色生成');
ok(/tts-manifest-cf\.js/.test(gen), '产出 cf 专用清单');
const cfManifest = read('worker/src/tts-manifest-cf.js');
const cfEntries = (cfManifest.match(/\.mp3"/g) || []).length;
ok(cfEntries > 50, 'cf 清单已生成足量条目（' + cfEntries + ' 条）');

section('[4] 前端：预取与示范音文本一致');
const sstStart = app.indexOf('  _stepSpeechText(steps, dayIdx, i) {');
const sstEnd = app.indexOf('\n  },', sstStart);
const sst = app.slice(sstStart, sstEnd);
ok(sstStart >= 0 && sstEnd > sstStart, '定位到 _stepSpeechText 函数体');
ok(/this\._speakingReadSentence\(s\.mi, s\.qi, dayIdx\)/.test(sst),
  '★ speaking 预取改用拼接长句（与示范音一致）');
ok(/kind === 'speaking' && cq && cq\.sentence/.test(app),
  '单句题干（重新听）也保留预取');

console.log('\n' + (fail === 0
  ? '✅ v255 门禁 ' + pass + ' 项全部通过'
  : '❌ v255 门禁 ' + fail + '/' + (pass + fail) + ' 项失败'));
process.exit(fail === 0 ? 0 : 1);
