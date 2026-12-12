/* eslint-disable */
// 一次性校验脚本：/api/transcribe 的双通道路由（v88 阿里云接入）。
//
// 这块逻辑错一点点就是"孩子这次朗读白读"：中文该优先走阿里云、英文该留在
// Cloudflare、只有 Cloudflare 报错（额度耗尽 4006）时才兜底到阿里云，而且
// 兜底结果里的英文数字词要还原成数字（否则 "11-year-old" 会被判成读错）。
// 四种组合都必须在没有真网络、没有真额度的情况下测出来，所以这里把 worker
// 源码原样装进 vm，只 stub 掉 env.AI 和 fetch。
//
// 用法：node tools/verify-asr-routing.js
const fs = require('fs');
const vm = require('vm');
const path = require('path');

const src = fs.readFileSync(path.join(__dirname, '../worker/src/index.js'), 'utf8')
  // 静态预生成表是 ESM import，vm 里跑不了 —— 换成读沙箱里的同名全局量。
  // 没设 __TTS_STATIC 的用例自动拿到空表，行为跟以前一致。
  .replace("import TTS_STATIC from './tts-manifest.js';",
           'const TTS_STATIC = (typeof __TTS_STATIC === "object" && __TTS_STATIC) || {};')
  .replace("import TTS_STATIC_CF from './tts-manifest-cf.js';", 'const TTS_STATIC_CF = (typeof __TTS_STATIC_CF === "object" && __TTS_STATIC_CF) || {};')
  .replace('export default {', 'const __worker = {');

let pass = 0;
let fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('  ✓ ' + name); }
  else { fail++; console.log('  ✗ ' + name + (extra ? '  → ' + extra : '')); }
}

// --- 沙箱：只需要 worker 用到的那几个全局 -------------------------------------
function load(sandboxExtra) {
  const sandbox = Object.assign({
    console: console,
    URL: URL, Request: Request, Response: Response, Headers: Headers,
    AbortController: AbortController, AbortSignal: AbortSignal,
    btoa: btoa, atob: atob, TextDecoder: TextDecoder, TextEncoder: TextEncoder,
    setTimeout: setTimeout, clearTimeout: clearTimeout,
  }, sandboxExtra || {});
  vm.createContext(sandbox);
  vm.runInContext(src + '\n;__exports = { fetch: __worker.fetch, restoreDigits, aliyunPayload, aliyunSystem, aliyunTranscribe };', sandbox);
  return sandbox.__exports;
}

const WAV = new Uint8Array([82, 73, 70, 70, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
const EN = 'Sarah is an 11-year-old girl who loves music.';
const EN_ALI = 'Sarah is an eleven-year-old girl who loves music.';
const ZH = '这只熊猫非常可爱，它最喜欢吃竹子。';

function makeRequest(qs) {
  return new Request('https://x.test/api/transcribe' + qs, {
    method: 'POST', headers: { 'Content-Type': 'audio/wav' }, body: WAV,
  });
}

// env.AI 的替身：record 记录被怎么调用，behave 决定返回还是抛错。
function fakeEnv(opts) {
  opts = opts || {};
  const rec = { aiCalls: 0, aiModels: [], fetches: [] };
  const env = {
    AI: {
      run: async function (model, input) {
        rec.aiCalls++;
        rec.aiModels.push(model);
        // v106：模拟"CF 这条就是慢"（字母测试里出现过 8.4 秒才回包）。
        if (opts.aiDelayMs) await new Promise(function (r) { setTimeout(r, opts.aiDelayMs); });
        if (opts.aiThrows) throw new Error('4006: Neurons exhausted for the day');
        if (opts.allEmpty) return { text: '' };
        if (opts.turboEmpty && model.indexOf('turbo') >= 0) {
          return { text: '' };
        }
        return { text: opts.text === undefined ? 'hi there' : opts.text };
      },
    },
    ALLOWED_ORIGIN: 'https://amyeng.top',
  };
  if (opts.withKey !== false) env.ALIYUN_KEY = 'test-key';
  const realFetch = globalThis.fetch;
  // worker 只对阿里云发 fetch；stub 掉它，把请求记下来。
  globalThis.__stub = async function (url, init) {
    rec.fetches.push({ url: String(url), init: init });
    // 模拟阿里云"慢慢才回"：对冲逻辑只在它超时之后才请 Cloudflare。
    if (opts.aliDelayMs) await new Promise(function (r) { setTimeout(r, opts.aliDelayMs); });
    if (opts.aliThrows) throw new Error('aliyun down');
    if (opts.aliHttp) return new Response('nope', { status: opts.aliHttp });
    const body = JSON.parse(init.body);
    return new Response(JSON.stringify({
      choices: [{ message: { content: opts.aliText === undefined ? EN_ALI : opts.aliText } }],
      echo: body,
    }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  };
  vm.__realFetch = realFetch;
  return { env: env, rec: rec };
}

// fetch 在沙箱里要指向 stub，所以每个用例单独装一次沙箱。
async function run(qs, opts) {
  const holder = fakeEnv(opts);
  const ctx = load({ fetch: holder.env.ALIYUN_KEY === undefined ? globalThis.fetch : globalThis.__stub });
  const res = await ctx.fetch(makeRequest(qs), holder.env, {});
  let body = {};
  try { body = await res.json(); } catch (e) {}
  // 耗时埋点也留一份：hedge;dur= 是这一轮实际用的对冲点，v103 起可以断言它。
  holder.rec.hedge = (res.headers && res.headers.get('Server-Timing')) || '';
  return { status: res.status, body: body, rec: holder.rec };
}

(async function main() {
  // ---- 1. restoreDigits：兜底路径的数字还原 --------------------------------
  console.log('\n1. 数字还原（兜底路径专用）');
  const t = load({ fetch: globalThis.fetch });
  ok('eleven-year-old → 11-year-old',
    t.restoreDigits(EN_ALI, EN).indexOf('11-year-old') > 0,
    t.restoreDigits(EN_ALI, EN));
  ok('目标句写 "three" 时不乱改',
    t.restoreDigits('I have three cats.', 'I have three cats.') === 'I have three cats.');
  ok('twenty-one → 21',
    t.restoreDigits('She has twenty-one books.', 'She has 21 books.') === 'She has 21 books.');
  ok('two → 2（目标句是数字形式）',
    t.restoreDigits('I have two dogs.', 'I have 2 dogs.') === 'I have 2 dogs.');
  ok('目标句没有数字时原样返回',
    t.restoreDigits('I have two dogs.', 'I have a pet.') === 'I have two dogs.');
  ok('11-year-old 本身不被改坏',
    t.restoreDigits('an 11-year-old girl', EN) === 'an 11-year-old girl');

  // ---- 2. 提示词与入参形状 ------------------------------------------------
  console.log('\n2. 阿里云入参');
  ok('zh 模式用简体中文提示词', t.aliyunSystem('zh', 'IGNORED') === '以下是普通话的句子，请用简体中文输出。');
  ok('zh 模式忽略客户端 bias', t.aliyunSystem('zh', 'hi').indexOf('hi') < 0);
  ok('英文偏置带上目标句', t.aliyunSystem('sentence', EN).indexOf(EN) > 0);
  ok('无偏置时不给 system', t.aliyunSystem('sentence', '') === '');
  const pl = t.aliyunPayload(WAV, 'zh', '', 'audio/wav');
  ok('模型名是 qwen3-asr-flash', pl.model === 'qwen3-asr-flash');
  ok('音频以 data URI 传', pl.messages[1].content[0].input_audio.data.indexOf('data:audio/wav;base64,') === 0);
  const pl2 = t.aliyunPayload(WAV, 'sentence', EN, 'audio/webm');
  ok('mime 跟随请求头', pl2.messages[1].content[0].input_audio.data.indexOf('data:audio/webm;base64,') === 0);

  // ---- 3. 路由：中文 -----------------------------------------------------
  console.log('\n3. 路由 · 中文优先阿里云');
  let r = await run('?model=turbo&mode=zh', {});
  ok('走阿里云', r.body.model === 'qwen3-asr-flash', JSON.stringify(r.body));
  ok('没打 Cloudflare（省额度）', r.rec.aiCalls === 0, 'aiCalls=' + r.rec.aiCalls);
  ok('返回阿里云的文本', r.body.text === EN_ALI);

  r = await run('?model=turbo&mode=zh', { aliThrows: true, text: '中文兜底' });
  ok('阿里云挂了 → 落回 turbo', r.body.model === '@cf/openai/whisper-large-v3-turbo', JSON.stringify(r.body));
  ok('落回后文本仍拿得到', r.body.text === '中文兜底');

  r = await run('?model=turbo&mode=zh&engine=cf', {});
  ok('engine=cf 强制 Cloudflare', r.body.model === '@cf/openai/whisper-large-v3-turbo');
  ok('强制 cf 时一次阿里云都不打', r.rec.fetches.length === 0);

  // ---- 4. 路由：英文也优先阿里云（v96），Cloudflare 降为兜底 --------------
  // 依据：同一段 2.6 秒音频交叉对照 9 轮，阿里云中位 1.2s、Cloudflare turbo
  // 中位 2.3s；识别文本两者一致（tools/pron-scoring-bench.js）。孩子读完盯着
  // "核对中"干等的那几秒就出在这里。
  console.log('\n4. 路由 · 英文优先阿里云（v96）+ Cloudflare 兜底');
  r = await run('?model=turbo&prompt=' + encodeURIComponent(EN), { aliText: EN_ALI });
  ok('默认走阿里云', r.body.model === 'qwen3-asr-flash', JSON.stringify(r.body));
  ok('阿里云兜底结果里的数字已还原成 11', r.body.text === EN, r.body.text);
  ok('既然阿里云接了，就一次 Cloudflare 都不打（省额度）', r.rec.aiCalls === 0,
    'aiCalls=' + r.rec.aiCalls);
  ok('阿里云请求带偏置（目标句）', r.rec.fetches[0].init.body.indexOf('11-year-old') > 0);

  r = await run('?model=turbo&prompt=' + encodeURIComponent(EN), { aliThrows: true, text: EN });
  ok('阿里云挂了 → 落回 turbo 出分', r.body.model === '@cf/openai/whisper-large-v3-turbo', JSON.stringify(r.body));
  ok('落回后文本仍拿得到', r.body.text === EN);

  r = await run('?model=turbo&prompt=' + encodeURIComponent(EN), { aliText: '', text: EN });
  ok('阿里云一个字没识别出 → 也走 Cloudflare 兜底', r.body.model === '@cf/openai/whisper-large-v3-turbo',
    JSON.stringify(r.body));

  r = await run('?model=turbo&prompt=' + encodeURIComponent(EN), { aliThrows: true, turboEmpty: true });
  // v124：turbo 空返回时会先**重试一次 turbo**（高峰期的空返回多是上游一次抖动），
  // 第二次还空才退默认模型。所以序列是 turbo,turbo,默认 —— 断言"最终接住"而不是
  // 写死下标 1。
  ok('阿里云挂 + turbo 空 → 默认模型接住', r.rec.aiModels.indexOf('@cf/openai/whisper') >= 0, r.rec.aiModels.join(','));
  ok('（v124）turbo 空返回时先重试一次 turbo，不是立刻跳默认', r.rec.aiModels.filter(m => m === '@cf/openai/whisper-large-v3-turbo').length === 2, r.rec.aiModels.join(','));

  r = await run('?model=turbo&prompt=' + encodeURIComponent(EN), { allEmpty: true, aliText: EN_ALI });
  ok('CF 两个模型都没声时阿里云早就答了', r.body.model === 'qwen3-asr-flash', JSON.stringify(r.body));

  r = await run('?model=turbo&prompt=' + encodeURIComponent(EN), { aliThrows: true, aiThrows: true });
  ok('两条通道都接不上 → 502 失败码', r.status === 502, 'status=' + r.status + ' ' + JSON.stringify(r.body));
  ok('错误里带上原因', !!r.body.detail, JSON.stringify(r.body));

  r = await run('?model=turbo&prompt=' + encodeURIComponent(EN), { aliText: '', allEmpty: true });
  ok('两条通道都没识别出内容 → 200 空文本，走"没听清"', r.status === 200 && r.body.text === '',
    'status=' + r.status + ' ' + JSON.stringify(r.body));

  r = await run('?model=turbo&prompt=' + encodeURIComponent(EN) + '&engine=cf', { aliText: EN_ALI, text: EN });
  ok('engine=cf 强制走 Cloudflare', r.body.model === '@cf/openai/whisper-large-v3-turbo', JSON.stringify(r.body));
  ok('强制 cf 时一次阿里云都不打', r.rec.fetches.length === 0);

  r = await run('?model=turbo&prompt=' + encodeURIComponent(EN) + '&engine=ali', { aliText: EN_ALI, text: EN });
  ok('engine=ali 强制走阿里云', r.body.model === 'qwen3-asr-flash');
  ok('强制 ali 时不打 Cloudflare', r.rec.aiCalls === 0);

  // ---- 4b. prefer=cf：字母/音节这类极短孤立音必须让 Cloudflare 先上 -------
  // 依据：实测 10 个孤立字母，阿里云 9 个返回空文本（F 还拖了 47 秒），
  // Cloudflare 靠 initial_prompt 偏置能报出 7 个。
  console.log('\n4b. prefer=cf（字母/音节专用：Cloudflare 先上）');
  r = await run('?model=turbo&prompt=A,+B,+C&prefer=cf', { text: 'A B C' });
  ok('prefer=cf → 先打 turbo', r.body.model === '@cf/openai/whisper-large-v3-turbo', JSON.stringify(r.body));
  ok('Cloudflare 答上了就不打阿里云', r.rec.fetches.length === 0, 'fetches=' + r.rec.fetches.length);

  r = await run('?model=turbo&prompt=A,+B,+C&prefer=cf', { aiThrows: true, aliText: 'A B C' });
  ok('Cloudflare 挂了 → 阿里云兜底', r.body.model === 'qwen3-asr-flash', JSON.stringify(r.body));

  r = await run('?model=turbo&prompt=A,+B,+C&prefer=cf', { turboEmpty: true, aliText: 'A B C' });
  ok('turbo 空 → 默认模型接住（不打阿里云）', r.rec.aiModels.indexOf('@cf/openai/whisper') >= 0, r.rec.aiModels.join(','));
  ok('默认模型接住后就不再打阿里云', r.rec.fetches.length === 0, 'fetches=' + r.rec.fetches.length);

  r = await run('?model=turbo&prompt=A,+B,+C&prefer=cf', { allEmpty: true, aliText: 'A B C' });
  ok('两个 CF 模型都空 → 阿里云兜底', r.body.model === 'qwen3-asr-flash', JSON.stringify(r.body));

  r = await run('?model=turbo&prompt=A,+B,+C&prefer=cf', { allEmpty: true, aliText: '' });
  ok('都没有内容 → 200 空文本（不是 502）', r.status === 200 && r.body.text === '', 'status=' + r.status);

  // ---- 4c. prefer=cf 的提速（v106）----------------------------------------
  // 家长 2026-10-14：「发音识别的还是太慢了一点」。字母这条路 CF 是主角，
  // 但它对孤立字母本来就三成空手而归 —— 旧写法要等它空手归来，才从头叫
  // 一趟阿里云，孩子多等一整趟。现在 CF 跑过 1200ms grace 就把阿里云发出去
  // （并行），并且给字母这条配了 3200ms 的短上限（原来 7000ms 是留给整句的）。
  // 结果选择不变：CF 有内容仍然用 CF（字母的准确度只有它靠得住）。
  console.log('\n4c. prefer=cf：CF 慢/空手时不再白等一趟阿里云（v106）');
  let lt0 = Date.now();
  r = await run('?model=turbo&prompt=A,+B,+C&prefer=cf',
    { aiDelayMs: 3000, allEmpty: true, aliDelayMs: 900, aliText: 'A B C' });
  let letterMs = Date.now() - lt0;
  ok('CF 拖住且空手 → 阿里云的文本照样拿得到', r.body.model === 'qwen3-asr-flash', JSON.stringify(r.body));
  ok('字母这条的 CF 上限是 3.2s（不再是 7s），总耗时不随 CF 一起涨',
    letterMs < 4300, letterMs + 'ms');
  ok('超时算得出来（Server-Timing 里 total 也被这 3.2s 封顶）',
    /, total;dur=\d+(?:,|$)/.test(r.rec.hedge || ''), r.rec.hedge);

  lt0 = Date.now();
  r = await run('?model=turbo&prompt=A,+B,+C&prefer=cf', { aiDelayMs: 2000, text: 'A B C' });
  letterMs = Date.now() - lt0;
  ok('CF 慢但在上限内答上了 → 仍然用 CF（字母只有它认得准）',
    r.body.model === '@cf/openai/whisper-large-v3-turbo' && r.body.text === 'A B C', JSON.stringify(r.body));
  ok('这条没有超过 CF 自己的时间', letterMs < 2610, letterMs + 'ms');

  // ---- 5. 没有 Key 时的退路 ----------------------------------------------
  console.log('\n5. 未配置 ALIYUN_KEY（部署漏了 secret 的情况）');
  r = await run('?model=turbo&mode=zh', { withKey: false, aliThrows: true });
  ok('中文照旧走 Cloudflare', r.body.model === '@cf/openai/whisper-large-v3-turbo', JSON.stringify(r.body));
  ok('不打阿里云', r.rec.fetches.length === 0);

  r = await run('?model=turbo', { withKey: false, aiThrows: true });
  ok('Cloudflare 挂了且无 Key → 502 失败码', r.status === 502, 'status=' + r.status + ' ' + JSON.stringify(r.body));
  ok('错误里带上原因', !!r.body.detail, JSON.stringify(r.body));

  // ---- 6. 空音频 / 超长 ---------------------------------------------------
  console.log('\n6. 边界');
  const ctx = load({ fetch: globalThis.fetch });
  const emptyRes = await ctx.fetch(new Request('https://x.test/api/transcribe?model=turbo&mode=zh', {
    method: 'POST', headers: { 'Content-Type': 'audio/wav' }, body: new Uint8Array([]),
  }), { AI: { run: async function () { return { text: '' }; } }, ALLOWED_ORIGIN: 'x' }, {});
  ok('空音频返回 400', emptyRes.status === 400, 'status=' + emptyRes.status);

  // ---- 7. 对冲（v98 引入，v103 收紧对冲点）--------------------------------
  // 慢请求的总耗时 ≈ 对冲点 + Cloudflare 那一趟。v98 的对冲点是 1500ms，
  // 慢的一半请求孩子要等 2.5~3.9s；v103 收到 450ms（中文仍留 1200ms）。
  console.log('\n7. 对冲：阿里云慢 → Cloudflare 提前起跑');
  let t0 = Date.now();
  let rh = await run('?model=turbo&prompt=' + encodeURIComponent(EN), { aliDelayMs: 2500, text: 'hi there' });
  const hedgedMs = Date.now() - t0;
  ok('阿里云卡住时照样出分', rh.status === 200 && rh.body.text === 'hi there', JSON.stringify(rh.body));
  ok('这一分是 Cloudflare 给的', rh.body.model === '@cf/openai/whisper-large-v3-turbo', rh.body.model);
  ok('对冲点起跑后总耗时没被 2.5s 的阿里云拖住', hedgedMs < 2300, hedgedMs + 'ms');

  // 对冲点必须真的收紧了，而且只在英文这条路上收紧（中文是阿里云的强项）。
  ok('英文对冲点 = 450ms', /(?:^|, )hedge;dur=450(?:,|$)/.test(rh.rec.hedge || ''),
    'Server-Timing: ' + rh.rec.hedge);
  const rzh = await run('?model=turbo&mode=zh', { aliText: EN_ALI });
  ok('中文对冲点 = 1200ms（不给 Whisper 抢中文分）', /(?:^|, )hedge;dur=1200(?:,|$)/.test(rzh.rec.hedge || ''),
    'Server-Timing: ' + rzh.rec.hedge);
  ok('慢请求总耗时 ≤ 对冲点 + CF 一趟（1s 出头，不再是 2.5s 起）', hedgedMs < 1400, hedgedMs + 'ms');

  t0 = Date.now();
  rh = await run('?model=turbo&prompt=' + encodeURIComponent(EN), { aliDelayMs: 0, text: 'hi there' });
  ok('阿里云正常（0ms 就回）时一次 CF 都不打（neuron 留给兜底）', rh.rec.aiCalls === 0, 'aiCalls=' + rh.rec.aiCalls);
  ok('阿里云正常时总耗时不受影响', Date.now() - t0 < 800, (Date.now() - t0) + 'ms');

  // ---- 8. 空返回自动重试（v124）-------------------------------------------
  // 家长 2026-10-15 晚高峰报的："明明按住说话是清楚的，系统就判我没听清"。
  // 线上实测到的直接原因是识别通道**偶发吐空**（阿里云 200 + completion_tokens=0；
  // CF 也复现过同一条音频返回 200 + 空 text）。一次空返回就让孩子重读是冤枉的，
  // 所以两条通道在"空手而归"时各自再打一趟。
  console.log('\n8. 空返回自动重试（v124：别把孩子读清楚的一遍判成"没听清"）');

  // 阿里云第一趟空、第二趟有 —— 应该拿到文本，而不是落到 CF 或判没听清。
  {
    let aliHits = 0;
    const orig = globalThis.__stub;
    globalThis.__stub = async function (url, init) {
      aliHits++;
      const body = JSON.parse(init.body);
      return new Response(JSON.stringify({
        choices: [{ message: { content: aliHits === 1 ? '' : EN_ALI } }],
        echo: body,
      }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    };
    const ctx = load({ fetch: globalThis.__stub });
    const res = await ctx.fetch(makeRequest('?model=turbo&prompt=' + encodeURIComponent(EN)),
      { ALIYUN_KEY: 'k', ALLOWED_ORIGIN: 'https://amyeng.top', AI: { run: async () => ({ text: '' }) } }, {});
    const b = await res.json();
    globalThis.__stub = orig;
    ok('阿里云第一次空返回 → 立刻重试，第二趟拿到文本', b.text === EN, JSON.stringify(b));
    ok('重试打的就是阿里云这一条（不是直接投降）', aliHits === 2, 'aliHits=' + aliHits);
  }

  // 阿里云两趟都空 —— 这时才轮到 CF，且 CF 重试后能接住。
  r = await run('?model=turbo&prompt=' + encodeURIComponent(EN), { aliText: '' });
  ok('阿里云两次都空 → 仍然拿到 CF 的文本（不判"没听清"）', !!r.body.text, JSON.stringify(r.body));
  ok('这条是 CF 给的', r.body.model === '@cf/openai/whisper-large-v3-turbo', r.body.model);
  ok('阿里云确实被重试了（2 次 fetch）', r.rec.fetches.length === 2, 'fetches=' + r.rec.fetches.length);

  // 真·两条通道都没内容时，仍然是 200 + 空文本（孩子看到"没听清"），不是 502。
  r = await run('?model=turbo&prompt=' + encodeURIComponent(EN), { aliText: '', text: '' });
  ok('两条真的都没内容 → 200 空文本（服务端不谎报失败）', r.status === 200 && r.body.text === '',
    r.status + ' ' + JSON.stringify(r.body));

  // ---- 9. 静态资源的 ?v= 必须跟版本号一致（v124 补的守卫）----------------
  // 病根：index.html 里 app.js / api.js 的 ?v= 从 v104 起就没再动过。
  // URL 不变 → Service Worker 与浏览器缓存都当同一个文件 → 后面每一版的
  // 前端改动老用户都拿不到（"代码明明改了，手机上还是旧逻辑"）。
  // 这个坑看不出来、也不报错，只能靠断言守着。
  console.log('\n9. 静态资源版本号跟 app-version 对齐（防止改了代码手机上还是旧的）');
  {
    const fs2 = require('fs');
    const path2 = require('path');
    const htmlSrc = fs2.readFileSync(path2.join(__dirname, '../public/index.html'), 'utf8');
    const swSrc = fs2.readFileSync(path2.join(__dirname, '../public/sw.js'), 'utf8');
    const ver = (/name="app-version"\s+content="(\d+)"/.exec(htmlSrc) || [])[1];
    ok('抓得到 app-version', !!ver, ver);
    ['api.js', 'app.js', 'recorder.js'].forEach(function (f) {
      const re = new RegExp(f.replace('.', '\\.') + '\\?v=(\\d+)');
      const m = re.exec(htmlSrc);
      ok(f + ' 的 ?v= 跟 app-version 一致（都是 ' + ver + '）', !!m && m[1] === ver,
        m ? (f + '?v=' + m[1]) : '没找到 ' + f + ' 的 ?v=');
    });
    ok('Service Worker 缓存名也是 v' + ver, new RegExp('amy-english-v' + ver).test(swSrc));
  }

  console.log('\n' + pass + ' 项通过, ' + fail + ' 项失败');
  process.exit(fail ? 1 : 0);
})();
