/**
 * Amy 英语打卡 — API Worker
 *
 * Today it does one job: turn a child's 16kHz mono WAV into text using
 * Workers AI Whisper, so the app stops depending on the browser's
 * SpeechRecognition (Chrome-only, and it streams audio to Google, which is
 * unreachable from the mainland).
 *
 * The client treats this as best-effort — it has already stored the audio
 * locally before calling — so every failure path here returns quickly and
 * says what happened rather than hanging.
 */

import TTS_STATIC from './tts-manifest.js';
import TTS_STATIC_CF from './tts-manifest-cf.js';

const MODEL = '@cf/openai/whisper';

// Same constant as public/api.js — **keep the two lists identical**. Teacher-
// only endpoints check this; it is the app's whole auth model today (the
// roster blob is equally public), so this adds server-side state, not
// server-side secrets.
//
// Being on this list also means "this phone can never be gated": the teacher's
// own account must be able to log in and out forever, whatever the roster says.
// ⚠️ 只放老师自己的号。家长明确过：**13259532909 是孩子（陈皓正-Yunus）**，
// 别再"顺手"加进来 —— 一进白名单，那个号就直接是老师端，且永不受拦截保护。
const TEACHER_PHONES = ['13259532991'];
function isTeacherPhone(phone) {
  return TEACHER_PHONES.indexOf(String(phone == null ? '' : phone).trim()) >= 0;
}

// A read-along is a few seconds of 16kHz mono 16-bit PCM: ~32KB/second.
// 2MB is a minute of audio, far past anything legitimate.
const MAX_BYTES = 2 * 1024 * 1024;

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (request.method === 'OPTIONS') return cors(new Response(null, { status: 204 }), env);

    if (url.pathname === '/api/health') {
      return cors(json({ ok: true }), env);
    }

    if (url.pathname === '/api/grade-translation') {
      if (request.method !== 'POST') return cors(json({ error: 'method_not_allowed' }, 405), env);
      return cors(await gradeTranslation(request, env), env);
    }

    if (url.pathname === '/api/tts') {
      return cors(await tts(request, env, ctx), env);
    }

    if (url.pathname === '/api/transcribe') {
      if (request.method !== 'POST') return cors(json({ error: 'method_not_allowed' }, 405), env);
      return cors(await transcribe(request, env), env);
    }

    if (url.pathname === '/api/dict') {
      return cors(await dict(url, env, ctx), env);
    }

    if (url.pathname.startsWith('/api/class/')) {
      return cors(await classApi(request, url, env), env);
    }

    if (url.pathname.startsWith('/api/wrong-questions')) {
      return cors(await wrongQuestionsApi(request, url, env), env);
    }

    if (url.pathname.startsWith('/api/checkins')) {
      return cors(await checkinsApi(request, url, env), env);
    }

    // v195：单词星球的全班实时积分榜。和打卡同一个后台、同一份 D1，
    // 每台手机读到的都是同一张榜，不是各自 localStorage 里的私账。
    if (url.pathname.startsWith('/api/game-scores')) {
      return cors(await gameScoresApi(request, url, env), env);
    }

    // v208：学生设备档案（机型 / 浏览器 / 是否自带）。老师端用来定位
    // 「就这台手机有问题」的情况，例如华为 nova 14 + 头条浏览器。
    if (url.pathname.startsWith('/api/device')) {
      return cors(await deviceApi(request, url, env), env);
    }

    // v244：出错留痕、老师手动判过、跨设备做题进度。
    // v247：把 ctx 传进去 —— 异常入库后要用 waitUntil 异步把「现场图 + 说明」
    // 推给老师，绝不能让推送网络等待卡住孩子的上报请求。
    if (url.pathname.startsWith('/api/issues')) {
      return cors(await issuesApi(request, url, env, ctx), env);
    }
    if (url.pathname.startsWith('/api/manual-pass')) {
      return cors(await manualPassApi(request, url, env), env);
    }
    if (url.pathname.startsWith('/api/progress')) {
      return cors(await progressApi(request, url, env), env);
    }
    // v247：实时告警 —— 现场图 / 人话说明 / 系统推送订阅 / 未读角标。
    if (url.pathname.startsWith('/api/push') || url.pathname.startsWith('/api/alerts')) {
      return cors(await alertsApi(request, url, env, ctx), env);
    }

    return cors(json({ error: 'not_found' }, 404), env);
  },
};

// Grade a spoken Chinese translation.
//
// Character overlap alone cannot say WHY an answer is weak — it cannot tell a
// missing clause from a wrong one, and it marks 「很有天赋」 down against
// 「非常有天赋」 for no real reason. A language model can, and it writes its
// answer in Simplified Chinese, which also ends the losing game of hand-
// maintaining a Traditional-to-Simplified table.
const GRADE_MODEL = '@cf/qwen/qwen3-30b-a3b-fp8';

async function gradeTranslation(request, env) {
  const url = new URL(request.url);
  let body;
  try { body = await request.json(); } catch (e) { return json({ error: 'bad_json' }, 400); }
  const en = String(body.en || '').slice(0, 600);
  const ref = String(body.reference || '').slice(0, 600);
  const said = String(body.spoken || '').slice(0, 600);
  if (!en || !said) return json({ error: 'missing_fields' }, 400);

  const prompt = [
    '你是小学英语老师，正在批改学生的口头翻译。',
    '英文原句：' + en,
    '参考译文：' + ref,
    '学生说的：' + said,
    '',
    '评分要求：',
    '1. 只看意思是否传达到位，用词和句式与参考不同不算错。',
    '2. 学生是小学生，语气要鼓励，但错误要指出来。',
    '3. 所有中文一律用简体。',
    '4. 学生是口头作答，文字由语音识别转写。繁体字、同音字、标点差异都是',
    '   转写造成的，不是学生的错，不要当作翻译错误。',
    '',
    '只输出 JSON，不要任何其他文字：',
    '{"score":0-100的整数,"understood":true或false,',
    '"missing":["漏掉的关键信息"],"errors":["译错的地方"],',
    '"better":"更自然的说法","said":"学生说的话，转成简体"}',
  ].join('\n');

  let out;
  try {
    out = await env.AI.run(GRADE_MODEL, {
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 1200,
      temperature: 0.2,
    });
  } catch (e) {
    return json({ error: 'grade_failed', detail: String(e && e.message || e) }, 502);
  }

  // Reasoning models put the answer in different places and can spend the
  // whole token budget on thinking; surface the shape when nothing parses.
  // choices[] first: on this model `response` is an OBJECT, so reading it
  // first turned the answer into the string "[object Object]".
  let raw = '';
  if (typeof out === 'string') raw = out;
  else if (out) {
    const c = out.choices && out.choices[0];
    const fromChoice = c && ((c.message && c.message.content) || c.text);
    raw = fromChoice || (typeof out.response === 'string' ? out.response : '')
       || (typeof out.result === 'string' ? out.result : '');
  }
  raw = String(raw || '');
  if (url.searchParams.get('debug') === '1') {
    return json({ shape: out && typeof out === 'object' ? Object.keys(out) : typeof out,
                  rawLen: raw.length, sample: raw.slice(0, 400), full: out });
  }
  // Models wrap JSON in prose or fences often enough that the client should
  // never have to care; pull out the object here.
  const m = raw.match(/\{[\s\S]*\}/);
  if (!m) return json({ error: 'unparsable', raw: raw.slice(0, 300) }, 502);
  let parsed;
  try { parsed = JSON.parse(m[0]); } catch (e) { return json({ error: 'unparsable', raw: m[0].slice(0, 300) }, 502); }

  return json({
    score: Math.max(0, Math.min(100, parseInt(parsed.score, 10) || 0)),
    understood: !!parsed.understood,
    missing: Array.isArray(parsed.missing) ? parsed.missing.slice(0, 4) : [],
    errors: Array.isArray(parsed.errors) ? parsed.errors.slice(0, 4) : [],
    better: String(parsed.better || '').slice(0, 200),
    said: String(parsed.said || said).slice(0, 300),
  });
}

// Text-to-speech from our own origin.
//
// The app used to point <audio> at 有道/百度 TTS URLs. Those are third-party
// cross-origin resources: they work in desktop Chrome and fail in restricted
// mobile browsers (Xiaomi's built-in browser plays nothing). Serving the audio
// from the same origin as the page removes that whole class of problem.
//
// Responses are cached — every child reads the same sentences over and over,
// so almost every request after the first is a cache hit and costs nothing.
//
// 通道顺序（v89 起）：阿里云 qwen3-tts-flash（主，按字符计费、不烧 neurons）
//   → Cloudflare Deepgram aura（备，烧 neurons，额度大头就是它）
//   → 百度/有道代理（免费兜底）。见下方 aliyunTtsAudio / tts()。
//
// v95 增加 per-request 的音色偏好 `?prefer=cf`（AI 口语练习专用）：
// 家长反馈"口语练习的发音太烂了，默认给我走 Cloudflare"。Deepgram aura 是
// 英语母语音色，明显好听过阿里云的中英双语音色；但它每次朗读烧 90~145
// neurons，是每天 10,000 免费额度的真正大头，全站都切过去半天就烧光。
// 所以只有口语练习这一个模块写 prefer=cf：日常先用 CF 的好音色，额度用完
// 或上游故障时**自动落阿里云**（仍是按字符计费，不影响孩子听到声音）。
const TTS_MODEL = '@cf/deepgram/aura-2-en';
const TTS_MAX_CHARS = 900;

// 备用通道：Workers AI 的免费额度（每天 10,000 neurons）用完时，AI.run 会抛
// "4006: you have used up your daily free allocation"，整条 /api/tts 直接 502，
// 客户端只能走"自家失败→再试第三方"的弯路，孩子点什么都先干等一两秒。
// 现在服务端就地换道：整句走百度、单词/字母走有道（跟客户端原来的路由一致），
// 取回来的音频照样写进边缘缓存 —— 全班孩子只有第一人付一次回源的钱。
async function ttsFallbackAudio(text) {
  const enc = encodeURIComponent(text);
  const isSentence = /\s/.test(text.trim());
  const upstream = isSentence
    ? 'https://fanyi.baidu.com/gettts?lan=en&text=' + enc + '&spd=3&source=web'
    : 'https://dict.youdao.com/dictvoice?audio=' + enc + '&type=2';
  const r = await fetch(upstream, {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
  });
  if (!r.ok) throw new Error('tts_fallback_http_' + r.status);
  const ct = r.headers.get('content-type') || '';
  if (!/audio|octet-stream/i.test(ct)) throw new Error('tts_fallback_ct_' + ct);
  const buf = await r.arrayBuffer();
  // 上游偶尔把错误页/空响应吐回来（几百字节的 JSON），拿去当音频只会让
  // <audio> 再抛一次错。太小的当失败处理。
  if (buf.byteLength < 500) throw new Error('tts_fallback_too_small');
  return buf;
}

// 阿里云 qwen3-tts-flash（v89）：示范读音的主通道。
// 为什么切：Deepgram aura 每次朗读烧 90~145 neurons，是 Cloudflare 每天
// 10,000 免费额度的真正大头（实测占 98%），傍晚必然耗尽。qwen3-tts-flash
// 按字符计费（¥0.8/万字符），平台朗读文本全部来自固定题库且结果写边缘
// 缓存 —— 同一段文字只有第一次生成收钱，之后全站孩子免费命中。音色也比
// Deepgram 更自然。Cherry 是中英双语音色，一个声音通吃单词和中文释义。
const ALIYUN_TTS_URL = 'https://dashscope.aliyuncs.com/api/v1/services/aigc/multimodal-generation/generation';
const ALIYUN_TTS_MODEL = 'qwen3-tts-flash';
// 音色分中英文两套（v95）：Cherry 是中英双语音色，读中文自然，但读英文带
// 口音 —— 家长的原话是"这个发音真是太烂了"。英文改用阿里云专为英语训练的
// 女声（Jennifer），中英混排（单词 + 中文释义）仍用 Cherry。
// 选型依据：tools/tts-voice-bench.js（合成 → qwen3-asr-flash 反听 → 逐词比对）
// + public/voicetest/ 的人耳试听样本。
const ALIYUN_TTS_VOICE_CN = 'Cherry';
const ALIYUN_TTS_VOICE_EN = 'Jennifer';

// 分角色音色（v166，家长 2026-10-29）：
// 「听力里 Boy、Girl、Woman 都是一个人读的，没有男女区分」—— 对话必须
// 男读男、女读女。客户端把一段对话拆成「角色 + 台词」逐段请求，用 ?voice=
// 指定音色；服务端只认下面这四个抽象音色，具体换成哪家的声音在这里决定，
// 以后换引擎不用动前端。
//   f1 = 小女孩 / 女学生        f2 = 成年女性（妈妈、奶奶、老师、店员）
//   m1 = 小男孩 / 男学生        m2 = 成年男性（爸爸、爷爷、店主、司机）
// 两家都挑"英语母语"的那一档：阿里云 Jennifer / Aiden / Ryan 是专门为美语
// 训练的男女声，Deepgram aura-2 侧选 asteria（女）/ hera（成年女）/ orion、
// apollo（男）。f2 与 f1、m2 与 m1 音色差得开，孩子能听出是谁在说话。
const TTS_VOICES_EN = {
  f1: { aliyun: 'Jennifer', cf: 'asteria' },
  f2: { aliyun: 'Serena', cf: 'hera' },
  m1: { aliyun: 'Aiden', cf: 'orion' },
  m2: { aliyun: 'Ryan', cf: 'apollo' },
};

// 消费上限：qwen3-tts-flash ¥0.8/万字符 → 30,000 字符/天 ≈ ¥2.4 封顶。
// 正常流量远到不了（题库固定 + 边缘缓存），这道闸只防缓存失效/刷量时的
// 失控账单。计数走 D1（按 UTC 日一行），超额当天自动回落免费通道。
const ALIYUN_TTS_DAILY_CHAR_CAP = 30000;

let ttsTableReady = false;
async function ttsCharsToday(env) {
  if (!env.DB) return { used: 0, add: function () {} };
  const day = new Date().toISOString().slice(0, 10);
  try {
    if (!ttsTableReady) {
      await env.DB.prepare(
        'CREATE TABLE IF NOT EXISTS tts_usage (day TEXT PRIMARY KEY, chars INTEGER NOT NULL DEFAULT 0)'
      ).run();
      ttsTableReady = true;
    }
    const row = await env.DB.prepare('SELECT chars FROM tts_usage WHERE day = ?1').bind(day).first();
    const self = {
      used: (row && row.chars) || 0,
      add: function (n) {
        return env.DB.prepare(
          'INSERT INTO tts_usage (day, chars) VALUES (?1, ?2) ' +
          'ON CONFLICT(day) DO UPDATE SET chars = chars + ?2'
        ).bind(day, n).run();
      },
    };
    return self;
  } catch (e) {
    // D1 出问题不能挡住朗读：按 0 计、放行。
    return { used: 0, add: function () {} };
  }
}

// 返回 ArrayBuffer；失败一律抛错，由 tts() 决定降级，不在这里吞。
// 响应里 output.audio.url 是 24 小时有效的 OSS 直链，必须当场取回字节
// 再写缓存 —— 缓存里存直链的话，第二天全站孩子都拿到过期签名。
async function aliyunTtsAudio(text, env, voiceId) {
  const key = (env && (env.ALIYUN_KEY || env.DASHSCOPE_API_KEY)) || '';
  if (!key) throw new Error('aliyun_key_missing');
  const hasCJK = /[\u4e00-\u9fff\u3400-\u4dbf]/.test(text);
  // 角色音色只对纯英文台词生效：中英混排（单词 + 中文释义）仍用 Cherry，
  // 否则中文释义会被一个只练过英语的嗓子读成怪音。
  const pick = TTS_VOICES_EN[voiceId];
  const voiceEn = (pick && pick.aliyun) || ALIYUN_TTS_VOICE_EN;
  const res = await fetch(ALIYUN_TTS_URL, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: ALIYUN_TTS_MODEL,
      input: {
        text: text,
        voice: hasCJK ? ALIYUN_TTS_VOICE_CN : voiceEn,
        language_type: hasCJK ? 'Chinese' : 'English',
      },
    }),
  });
  if (!res.ok) throw new Error('aliyun_tts_http_' + res.status);
  const data = await res.json();
  const audioUrl = data && data.output && data.output.audio && data.output.audio.url;
  if (!audioUrl) throw new Error('aliyun_tts_no_url');
  const wav = await fetch(audioUrl);
  if (!wav.ok) throw new Error('aliyun_tts_fetch_' + wav.status);
  const buf = await wav.arrayBuffer();
  if (buf.byteLength < 500) throw new Error('aliyun_tts_too_small');
  return buf;
}

// ---------------------------------------------------------------------------
// 微软 Azure 神经语音（v183，家长 2026-11-04「又好又便宜」）：
// 免费层 F0 每月 50 万字符神经网络合成免费 —— 平台朗读用量约 20 万/月，
// 全装得进去 → 这条通道边际成本为零。音色是业界公认顶流：英文 Jenny/Aria/
// Andrew 像真人外教，中文晓晓和阿里云持平。定位：**主通道**，阿里云降为备胎
// （key 没配/月度超额/上游抖动时自动落回，孩子永远不会没声音）。
// 环境变量（wrangler secret put 配置；两个都配了这条通道才激活）：
//   AZURE_TTS_KEY     — Azure 语音服务的密钥
//   AZURE_TTS_REGION  — 区域名（如 eastasia）
const AZURE_TTS_URL = (region) => 'https://' + region + '.tts.speech.microsoft.com/cognitiveservices/v1';
// 角色音色映射（对齐 TTS_VOICES_EN 的四个抽象键）：
//   f1 用 Ana —— Azure 少见的"真·儿童"音色，小女孩台词不再是大人装嫩；
//   m1/m2 用 Andrew/Brian，和 f 系一耳朵分得开。
const AZURE_VOICE_CN = 'zh-CN-XiaoxiaoNeural';
const AZURE_VOICE_EN = 'en-US-EmmaNeural';
const AZURE_VOICES = {
  f1: 'en-US-AnaNeural',
  f2: 'en-US-AriaNeural',
  m1: 'en-US-AndrewNeural',
  m2: 'en-US-BrianNeural',
};
// 月度字符闸：免费层 50 万/月，留出余量按 40 万封顶。超了当天起自动走阿里云
// （¥0.8/万字符，按字符计费照旧便宜），绝不产生 Azure 意外账单。
const AZURE_TTS_MONTHLY_CHAR_CAP = 400000;
let azureTableReady = false;
async function azureCharsThisMonth(env) {
  if (!env.DB) return { used: 0, add: function () {} };
  const month = new Date().toISOString().slice(0, 7);
  try {
    if (!azureTableReady) {
      await env.DB.prepare(
        'CREATE TABLE IF NOT EXISTS azure_usage (month TEXT PRIMARY KEY, chars INTEGER NOT NULL DEFAULT 0)'
      ).run();
      azureTableReady = true;
    }
    const row = await env.DB.prepare('SELECT chars FROM azure_usage WHERE month = ?1').bind(month).first();
    return {
      used: (row && row.chars) || 0,
      add: async function (n) {
        try {
          await env.DB.prepare(
            'INSERT INTO azure_usage (month, chars) VALUES (?1, ?2) ON CONFLICT(month) DO UPDATE SET chars = chars + ?2'
          ).bind(month, n).run();
        } catch (e) {}
      },
    };
  } catch (e) {
    return { used: 0, add: function () {} };
  }
}
function azureSsml(text, voiceId) {
  const hasCJK = /[\u4e00-\u9fff\u3400-\u4dbf]/.test(text);
  const pick = AZURE_VOICES[voiceId];
  // 角色音色只对纯英文台词生效（同阿里云的道理）：中英混排仍用晓晓。
  const name = hasCJK ? AZURE_VOICE_CN : ((voiceId && pick) || AZURE_VOICE_EN);
  const lang = hasCJK ? 'zh-CN' : 'en-US';
  const esc = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return "<speak version='1.0' xml:lang='" + lang + "'><voice name='" + name + "'>"
    + "<prosody rate='-5%'>" + esc + '</prosody></voice></speak>';
}
async function azureTtsAudio(text, env, voiceId) {
  const key = (env && env.AZURE_TTS_KEY) || '';
  const region = (env && env.AZURE_TTS_REGION) || '';
  if (!key || !region) throw new Error('azure_key_missing');
  const usage = await azureCharsThisMonth(env);
  if (usage.used >= AZURE_TTS_MONTHLY_CHAR_CAP) throw new Error('azure_monthly_cap');
  const res = await fetch(AZURE_TTS_URL(region), {
    method: 'POST',
    headers: {
      'Ocp-Apim-Subscription-Key': key,
      'Content-Type': 'application/ssml+xml',
      'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
      'User-Agent': 'amyenglish-pwa',
    },
    body: azureSsml(text, voiceId),
  });
  if (!res.ok) throw new Error('azure_tts_http_' + res.status);
  const buf = await res.arrayBuffer();
  if (buf.byteLength < 500) throw new Error('azure_tts_too_small');
  // 记账（v185）：免费层是「每月 50 万字符」的硬额度，不记就永远算不出还剩多少，
  // 上面那道月闸也就形同虚设。写失败不能影响出声，所以吞掉异常。
  try { await usage.add(text.length); } catch (e) {}
  return buf;
}

// Cloudflare Workers AI 的 TTS（Deepgram aura，英语母语音色）。
// 返回 null 表示这条通道这次不可用（每日 neurons 额度耗尽 / 模型报错），
// 由调用方决定往哪儿降级；不在这里吞掉整条请求。
// 入参形状的坑见「已知坑」：aura 返回 base64 对象或 ReadableStream，两种都要认。
async function cfTtsAudio(text, env, speaker) {
  try {
    const input = speaker ? { text: text, speaker: speaker } : { text: text };
    // 上游卡住时不能把整条 /api/tts 拖死（v166）：6 秒拿不到就当这条通道
    // 这次不可用，调用方立刻落阿里云 —— 最坏结果是少一个角色音色，绝不能
    // 是"点了没声音"。
    const audio = await Promise.race([
      env.AI.run(TTS_MODEL, input),
      new Promise((r) => setTimeout(() => r(null), 6000)),
    ]);
    if (!audio) return null;
    // The binding returns either a ReadableStream or an object holding base64.
    let body = audio;
    if (audio && typeof audio === 'object' && !(audio instanceof ReadableStream)) {
      if (audio.audio) {
        const bin = atob(audio.audio);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        body = bytes;
      }
    }
    return body || null;
  } catch (e) {
    return null;
  }
}

async function tts(request, env, ctx) {
  const url = new URL(request.url);
  const text = (url.searchParams.get('text') || '').trim();
  if (!text) return json({ error: 'no_text' }, 400);
  if (text.length > TTS_MAX_CHARS) return json({ error: 'too_long' }, 413);

  // 缓存键带版本：朗读路由一变就 +1，让旧读音立刻全部失效（immutable
  // 缓存赖一年）。v2 = 字母改走有道；v3 = 英文音色换人 + 新增 prefer 维度。
  // v4 = 默认通道换 Azure（Emma/晓晓），旧键里的阿里云读音全部让位。
  // engine / prefer 也要进键：同一段文字不同通道音色不同，不能互相串。
  const forceTtsQ = (url.searchParams.get('engine') || '').toLowerCase();
  const preferCf = (url.searchParams.get('prefer') || '').toLowerCase() === 'cf';
  // 角色音色（v166）：只认 TTS_VOICES_EN 里的四个键，别的值一律当没传，
  // 免得把任意字符串透到上游当音色名。
  const voiceQ = (url.searchParams.get('voice') || '').toLowerCase();
  const voice = Object.prototype.hasOwnProperty.call(TTS_VOICES_EN, voiceQ) ? voiceQ : '';
  const cfSpeaker = voice ? TTS_VOICES_EN[voice].cf : '';

  // 静态预生成表（v97）：固定课程的朗读音频已经用 tools/pregen-tts.js 一次性
  // 合成好、放在 public/tts/ 里。命中就直接回文件 —— 不调上游、不计字符费、
  // 不烧 neurons，而且静态资源由边缘直出，比在线通道更快。
  //
  // 两条例外，都要绕开这张表：
  //   · prefer=cf —— AI 口语练习是家长点名的 Cloudflare 母语音色，不能被
  //     静态表里另一种音色顶掉（同一句话在两处听起来必须是同一个人）。
  //   · engine=... —— 那是线上排查"到底谁在答"的开关，走静态就查不出来了。
  //   · voice=...  —— 静态表里那一份是默认音色，拿它当 m1/m2 播出来还是一个人
  //     的声音，男女不分（v166 对话分角色朗读必须绕开）。
  // 表是空的（还没跑过预生成）时，这里整段都命不中，行为与以前完全一致。
  // v253：prefer=cf（口语跟读示范音）也要能命中静态表。以前 cf 一律走在线，
  // 而「问句 + 答句」拼接长句在 cf 通道实测要 12 秒以上（家长 2026-12-07：
  // Harvey / Matt / jerry 用 iPad 反复报「没声音」）—— 正好越过前端 12 秒
  // 超时，降级到 iPad 内建合成（无英文语音包）就静默。把这些长句用 cf 音色
  // 预生成进 TTS_STATIC_CF 后，cf 请求命中即静态直出，音色不变、1.2 秒出声。
  // 角色音色（voice）仍绕开：那一份是默认音色，男女不分。
  const staticTable = preferCf && !voice ? TTS_STATIC_CF : (!preferCf && !voice ? TTS_STATIC : null);
  if (staticTable && !forceTtsQ && env.ASSETS
      && Object.prototype.hasOwnProperty.call(staticTable, text)) {
    try {
      // 用一个假域名，别用 url.origin：实测拿 amyeng.top 这个自家域名去
      // ASSETS.fetch 会绕回本 Worker 自己，请求直接挂住不返回（4 分钟没响应）。
      // 官方文档的示例也是 assets.local —— 只有 pathname 参与匹配，host 无意义。
      const assetUrl = 'https://assets.local/tts/' + staticTable[text];
      // 再上一道保险：静态这条通道再怎么样也不能把孩子的朗读卡住。1.5 秒拿不到
      // 就当没命中，直接走在线通道。
      const res = await Promise.race([
        env.ASSETS.fetch(assetUrl),
        new Promise((r) => setTimeout(() => r(null), 1500)),
      ]);
      if (res && res.ok) {
        const out = new Response(res.body, res);
        out.headers.set('X-TTS-Source', preferCf ? 'static-cf' : 'static');
        out.headers.set('Cache-Control', 'public, max-age=31536000, immutable');
        return out;
      }
      // 表里有、盘上没有（生成到一半就发了版）：当作没命中，走在线通道。
    } catch (e) {
      // ASSETS 绑定缺失或取文件失败 —— 绝不能让朗读因此挂掉，静默走老路。
    }
  }

  const cacheKey = new Request(url.origin + '/api/tts?v4'
    + (forceTtsQ ? '&engine=' + forceTtsQ : '')
    + (preferCf ? '&prefer=cf' : '')
    + (voice ? '&voice=' + voice : '')
    + '&text=' + encodeURIComponent(text), { method: 'GET' });
  const cache = caches.default;
  const hit = await cache.match(cacheKey);
  if (hit) return hit;

  // 单个字母直走有道 dictvoice（v90）：字母跟读的示范音是整个练习的根，
  // qwen3-tts 把孤立的字母读得又怪又不准（家长实测"每个字母都是读错的，
  // 整个单词读下来很奇怪"），Deepgram 也没验证过字母名。有道读字母名
  // 标准（v85 起就是字母的兜底通道），免费、不烧 neurons、不计字符。
  const isSingleLetter = /^[a-z]$/i.test(text.trim());
  let body = null;
  let source = 'aliyun';
  // Azure 通道是否激活：两个环境变量都配了才算（v183）。没配时整条 Azure
  // 分支都不进门，行为和 v182 完全一致。
  const azureReady = !!(env.AZURE_TTS_KEY && env.AZURE_TTS_REGION);
  if (isSingleLetter && forceTtsQ !== 'cf') {
    try {
      body = await ttsFallbackAudio(text);
      source = 'youdao';
    } catch (e) {
      body = null;   // 有道挂了才落到下面的免费模型，读到什么算什么
    }
  }
  // engine=azure（A/B 试听页 / 排查用）：点名要 Azure，插队最前面。
  if (!body && azureReady && forceTtsQ === 'azure') {
    try {
      body = await azureTtsAudio(text, env, voice);
      if (body) source = 'azure';
    } catch (e) {
      body = null;   // 月度超额/上游抖动 —— 落回默认链路，孩子不会没声音
    }
  }
  // prefer=cf（AI 口语练习）：先用 Cloudflare 的母语音色。额度用完/上游报错
  // 时 body 还是 null，下面照常落阿里云 —— 孩子不会因为额度耗尽就没声音。
  if (!body && preferCf && forceTtsQ !== 'ali') {
    body = await cfTtsAudio(text, env, cfSpeaker);
    if (body) source = 'cf';
  }
  // 带角色音色时（v166 对话分角色）先试 Azure（v183）：Ana 是"真·儿童"音色，
  // 小女孩台词不再是大人装嫩；Andrew/Brian 和 f 系一耳朵分得开。Azure 没配/
  // 超额时照旧落 Cloudflare 母语声，再落阿里云 —— 层层都有人接。
  if (!body && voice && forceTtsQ !== 'ali') {
    if (azureReady && forceTtsQ !== 'cf') {
      try {
        body = await azureTtsAudio(text, env, voice);
        if (body) source = 'azure';
      } catch (e) {
        body = null;
      }
    }
  }
  if (!body && voice && forceTtsQ !== 'ali') {
    body = await cfTtsAudio(text, env, cfSpeaker);
    if (body) source = 'cf';
  }
  // 默认朗读走 Azure（v183）：免费层装得下平台全部朗读用量，边际成本为零，
  // 英文音色（Emma）比阿里云 Jennifer 更"外教腔"。没配 key/月度超额/上游
  // 报错时 body 还是 null，下面照常落阿里云 —— 备胎一直是热的。
  if (!body && azureReady && !preferCf && !voice
      && forceTtsQ !== 'ali' && forceTtsQ !== 'cf') {
    try {
      body = await azureTtsAudio(text, env, voice);
      if (body) source = 'azure';
    } catch (e) {
      body = null;   // 静默落阿里云，孩子这边永远感觉不到换道
    }
  }
  if (!body && forceTtsQ !== 'cf') {
    const usage = await ttsCharsToday(env);
    if (usage.used < ALIYUN_TTS_DAILY_CHAR_CAP) {
      try {
        body = await aliyunTtsAudio(text, env, voice);
        source = 'aliyun';
        ctx.waitUntil(usage.add(text.length));
      } catch (e) {
        body = null;   // Key 没配 / 上游抖动 / 取音频失败 —— 静默走老路
      }
    }
  }
  if (!body && !preferCf) {
    source = 'cf';
    body = await cfTtsAudio(text, env, cfSpeaker);
  }
  if (!body) {
    // 额度用完 / 模型出错：换备用通道。再不行才真的报错，让客户端走
    // 它自己的第三层兜底（speechSynthesis）。
    try {
      body = await ttsFallbackAudio(text);
      source = 'fallback';
    } catch (e2) {
      return json({ error: 'tts_failed', detail: String(e2 && e2.message || e2) }, 502);
    }
  }

  const res = new Response(body, {
    headers: {
      'Content-Type': 'audio/mpeg',
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-TTS-Source': source,
    },
  });
  ctx.waitUntil(cache.put(cacheKey, res.clone()));
  return res;
}

// ---------------------------------------------------------------------------
// 查词：孩子点一个不认识的单词，要立刻看到音标 + 中文意思 + 听到读音。
//
// 走服务端代理而不是让浏览器直接调有道，原因有两个：
//   1. 跨域 —— dict.youdao.com 不给浏览器 CORS 头，前端 fetch 一定失败；
//   2. 代理层能挂 caches.default，同一个词全站孩子只查一次，之后是边缘
//      命中，几十毫秒返回。
// 只接受单个英文词（字母、连字符、撇号），挡住把整句塞进来当翻译用。
// ---------------------------------------------------------------------------

const DICT_CACHE_SECONDS = 60 * 60 * 24 * 30;
// 改了释义过滤规则就把它 +1，让旧缓存立刻失效。
const DICT_CACHE_VERSION = 2;

async function dict(url, env, ctx) {
  const raw = (url.searchParams.get('word') || '').trim();
  const word = raw.toLowerCase();
  // 只收单个词。带空格的一律拒掉 —— 否则孩子误点整句时，会把一整句
  // 塞给有道当"翻译"，返回一段莫名其妙的文本。
  if (!word || word.length > 40 || !/^[a-z][a-z'\-]*$/.test(word)) {
    return json({ error: 'bad_word' }, 400);
  }

  // 缓存键里带版本号：过滤逻辑一改就升 DICT_CACHE_VERSION，否则旧结果会
  // 在边缘赖着不走（实测改完过滤规则，piano 还是返回改之前的脏释义）。
  const cacheKey = new Request(
    'https://dict.internal/v' + DICT_CACHE_VERSION + '/' + encodeURIComponent(word),
    { method: 'GET' },
  );
  const cache = caches.default;
  const hit = await cache.match(cacheKey);
  if (hit) return hit;

  let phon = '';
  let zh = '';

  // 上游响应直接让 Cloudflare 边缘缓存：同一个词全站孩子只穿透一次
  // （实测穿透约 0.9s，命中约 30ms）。比只靠 cache.put 更可靠 ——
  // cache.put 是每 colo 一份，孩子换地方就重新穿透一次。
  const UPSTREAM = { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; AmyEnglishApp/1.0)' },
                     cf: { cacheTtl: 604800, cacheEverything: true } };

  // 主源：有道 jsonapi 的 ec 段，同时有音标和简明释义。
  try {
    const r = await fetch('https://dict.youdao.com/jsonapi?q=' + encodeURIComponent(word), UPSTREAM);
    if (r.ok) {
      const data = await r.json();
      const node = data && data.ec && data.ec.word;
      const w = Array.isArray(node) ? node[0] : node;
      if (w) {
        phon = w.usphone || w.ukphone || '';
        const trs = Array.isArray(w.trs) ? w.trs : [];
        const lines = [];
        for (const t of trs) {
          const tr = t && t.tr && t.tr[0];
          // 注意 tr.l.i 是**数组**（一行一个义项），不是字符串 ——
          // 直接 indexOf 永远返回 -1，过滤会静默失效。
          let line = tr && tr.l && tr.l.i;
          if (Array.isArray(line)) line = line.join(' ');
          line = String(line || '').replace(/\s+/g, ' ').trim();
          // 人名、专名的义项对小学生没有意义，跳过。
          if (line && line.indexOf('【名】') === -1 && line.indexOf('（人名）') === -1) {
            lines.push(line);
          }
          if (lines.length >= 2) break;
        }
        zh = lines.join('；');
        // 义项里常夹着人名/专名的尾巴（"（Piano）人名，法、意、葡译作皮亚诺"），
        // 对小学生是纯噪音，按分号拆开逐段丢掉。
        zh = zh.split('；')
               .map(function(x) { return x.trim(); })
               .filter(function(x) { return x && x.indexOf('人名') === -1; })
               .join('；');
      }
    }
  } catch (e) { /* 落到下面的兜底源 */ }

  // 兜底源：suggest 接口只有 248 字节，覆盖率高，但没有音标。
  if (!zh) {
    try {
      const r = await fetch(
        'https://dict.youdao.com/suggest?num=1&doctype=json&q=' + encodeURIComponent(word),
        UPSTREAM,
      );
      if (r.ok) {
        const data = await r.json();
        const e = data && data.data && data.data.entries && data.data.entries[0];
        if (e && e.explain) zh = String(e.explain).replace(/\.\.\.$/, '').trim();
      }
    } catch (e) { /* 两个源都挂了就只能返回空 */ }
  }

  const res = new Response(
    JSON.stringify({ word: word, phon: phon, zh: zh, ok: !!zh }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'public, max-age=' + DICT_CACHE_SECONDS,
      },
    },
  );
  // 查不到的词也缓存（空结果），免得每次都打一遍上游。
  ctx.waitUntil(cache.put(cacheKey, res.clone()));
  return res;
}

// ---------------------------------------------------------------------------
// 两个模型要的入参结构不一样。写错不是"效果差一点"，而是直接 500 —— 孩子
// 这一次朗读的分数就没了。逐个对照官方 schema 确认：
//   @cf/openai/whisper / whisper-tiny-en  audio: [0..255, ...] 整数数组
//   @cf/openai/whisper-large-v3-turbo     audio: base64 字符串
// 把整数数组喂给 turbo 会被拒收："Type mismatch of '/audio'"。
const TURBO_MODEL = '@cf/openai/whisper-large-v3-turbo';
const B64_CHUNK = 0x8000;

// 试过的三条路，结论记在这里，免得下次又绕一圈：
//   默认 whisper / whisper-tiny-en / whisper-large-v3-turbo
// 线上各跑三遍，三者都在 1.4–3.5s，重叠得完全分不出高下 —— 孩子松手后的等待
// 是网络往返和排队，不是模型算力。tiny 反而会把 "have breakfast" 听成
// "abreak this"，白丢准确度。所以英文跟读固定用最准的 turbo，不再换模型；
// 想省那两秒只能从客户端想办法（预取朗读音频、热连接），不是从这里。
// 另外 beam_size 从 5 降到 1 也实测过：量不出差别，已放弃。
function toBase64(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i += B64_CHUNK) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + B64_CHUNK));
  }
  return btoa(bin);
}

// 8-bit µ-law WAV → 16-bit PCM WAV（v103）。
//
// 客户端把"送识别的那一份"压成 8-bit µ-law（体积砍半，见 public/recorder.js）：
// 孩子松手后等的那几秒，最大一块是音频从手机爬到边缘这段跨境上行，砍半就是
// 实打实地少传一半。阿里云 qwen3-asr-flash 直接吃 µ-law（实测转写逐字一致、
// 还快了约 380ms），所以那一份原样转发；Cloudflare Whisper 只吃 16-bit PCM，
// 所以这里给 CF 单独解一份。
//
// 形状不认识（不是 RIFF / fmt 不是 7 / 多声道 / 缺块）返回 null，调用方保持
// 原样透传 —— 和 trimWavSilence 一个脾气：认不出来就别动它。
let ULAW_TABLE = null;
function ulawTable() {
  if (ULAW_TABLE) return ULAW_TABLE;
  const t = new Int16Array(256);
  for (let i = 0; i < 256; i++) {
    const u = ~i & 0xff;
    const e = (u >> 4) & 0x07;
    const mant = u & 0x0f;
    let v = ((mant << 3) + 0x84) << e;         // 0x84 = BIAS
    t[i] = (u & 0x80) ? (0x84 - v) : (v - 0x84);
  }
  ULAW_TABLE = t;
  return t;
}

function ulawWavToPcmWav(bytes) {
  try {
    if (bytes.length < 44) return null;
    const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    if (dv.getUint32(0, true) !== 0x46464952) return null;          // 'RIFF'
    if (dv.getUint32(8, true) !== 0x45564157) return null;          // 'WAVE'
    let pos = 12, fmt = null, dataOff = -1, dataLen = -1;
    while (pos + 8 <= bytes.length) {
      const id = dv.getUint32(pos, true);
      const size = dv.getUint32(pos + 4, true);
      if (id === 0x20746D66) {                                      // 'fmt '
        fmt = {
          tag: dv.getUint16(pos + 8, true),
          ch: dv.getUint16(pos + 10, true),
          rate: dv.getUint32(pos + 12, true),
          bits: dv.getUint16(pos + 22, true),
        };
      } else if (id === 0x61746164) {                               // 'data'
        dataOff = pos + 8;
        dataLen = Math.min(size, bytes.length - dataOff);
        break;
      }
      pos += 8 + size + (size % 2);
    }
    if (!fmt || dataOff < 0) return null;
    if (fmt.tag !== 7 || fmt.ch !== 1 || fmt.bits !== 8) return null;
    const n = dataLen;
    if (n <= 0) return null;
    const table = ulawTable();
    const out = new Uint8Array(44 + n * 2);
    const ov = new DataView(out.buffer);
    const str = (off, s) => { for (let i = 0; i < s.length; i++) ov.setUint8(off + i, s.charCodeAt(i)); };
    str(0, 'RIFF');
    ov.setUint32(4, 36 + n * 2, true);
    str(8, 'WAVE');
    str(12, 'fmt ');
    ov.setUint32(16, 16, true);
    ov.setUint16(20, 1, true);                                     // PCM
    ov.setUint16(22, 1, true);
    ov.setUint32(24, fmt.rate, true);
    ov.setUint32(28, fmt.rate * 2, true);
    ov.setUint16(32, 2, true);
    ov.setUint16(34, 16, true);
    str(36, 'data');
    ov.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) ov.setInt16(44 + i * 2, table[bytes[dataOff + i]], true);
    return out;
  } catch (e) {
    return null;
  }
}

// 裁掉 16k 单声道 16-bit WAV 首尾的静音（v92）。孩子按住→松手的录音两头
// 总有一截没声：白占上传体积和识别时长，更要命的是给 Whisper 留了"自由发
// 挥"的空拍 —— 边缘静音里出现的幻觉词（Okay / Thank you）正是"读对了却被
// 判错"的一个来源。裁剪后留 120ms 缓冲，防止把起音/尾音削掉。
// 只处理标准 RIFF/PCM；任何形状不对、多声道、非 16-bit 一律原样返回。
const TRIM_SILENCE_LEVEL = 320;      // ~1% 满幅，呼吸声/房间噪声在这之下
const TRIM_PAD_SAMPLES = 1920;       // 120ms @16kHz

function trimWavSilence(bytes) {
  try {
    if (bytes.length < 44) return bytes;
    const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    if (dv.getUint32(0, true) !== 0x46464952) return bytes;          // 'RIFF'
    if (dv.getUint32(8, true) !== 0x45564157) return bytes;          // 'WAVE'
    // 找 fmt 和 data 块
    let pos = 12, fmt = null, dataOff = -1, dataLen = -1;
    while (pos + 8 <= bytes.length) {
      const id = dv.getUint32(pos, true);
      const size = dv.getUint32(pos + 4, true);
      if (id === 0x20746D66) {                                       // 'fmt '
        fmt = { ch: dv.getUint16(pos + 10, true), bits: dv.getUint16(pos + 22, true) };
      } else if (id === 0x61746164) {                                // 'data'
        dataOff = pos + 8;
        dataLen = Math.min(size, bytes.length - dataOff);
        break;
      }
      pos += 8 + size + (size % 2);
    }
    if (!fmt || dataOff < 0 || fmt.ch !== 1 || fmt.bits !== 16) return bytes;
    const n = Math.floor(dataLen / 2);
    if (n < TRIM_PAD_SAMPLES * 4) return bytes;
    let first = -1, last = -1;
    for (let i = 0; i < n; i++) {
      if (Math.abs(dv.getInt16(dataOff + i * 2, true)) > TRIM_SILENCE_LEVEL) {
        if (first < 0) first = i;
        last = i;
      }
    }
    if (first < 0) return bytes;                                     // 整段没声，交给模型去说"没识别出"
    const from = Math.max(0, first - TRIM_PAD_SAMPLES);
    const to = Math.min(n, last + 1 + TRIM_PAD_SAMPLES);
    if (from === 0 && to === n) return bytes;
    const kept = to - from;
    if (kept < TRIM_PAD_SAMPLES) return bytes;                       // 剩太短不裁，防误伤
    const newLen = dataOff + kept * 2 + (dataLen % 2);
    const out = new Uint8Array(newLen);
    out.set(bytes.subarray(0, dataOff), 0);                          // 原样头 + 块头
    out.set(bytes.subarray(dataOff + from * 2, dataOff + to * 2), dataOff);
    new DataView(out.buffer).setUint32(dataOff - 8 + 4, kept * 2, true);   // data 块大小
    new DataView(out.buffer).setUint32(4, newLen - 8, true);               // RIFF 大小
    return out;
  } catch (e) {
    return bytes;
  }
}

// turbo 要 base64 字符串；默认 whisper 要 [0..255,...] 整数数组。形状不能混，
// 混了不是"效果差一点"，而是直接 500 —— 孩子这一次朗读的分数就没了。
//
// mode=zh（v86）：中文翻译也走 turbo。之前中文只能留在默认模型，是因为这里
// 把 language 硬钉成 'en'，中文会被硬当英文翻。默认模型还有个致命慢点：它要
// 整数数组入参，5 秒录音 160KB 的 WAV 会被 JSON 展成 ~600KB 的请求体，手机
// 上传这段就是孩子"识别时间很长"的大头。turbo 走 base64（~213KB）加上模型
// 本身更准，速度和准确度一起收。中文提示词按 Whisper 惯例给简体中文，
// 引导它直接出简体（出繁体也没关系，客户端 _toSimplified 兜底）。
//
// prompt（v87）：跟读场景把目标句/目标词传进来做 initial_prompt 偏置 ——
// 孩子是照着屏幕读的，提示词让 Whisper 朝这个内容解码，读对的词被误判
// 成漏读的情况明显变少。只对英文生效；中文模式固定用简体提示词。
function fastInput(bytes, mode, bias) {
  const input = { audio: toBase64(bytes), task: 'transcribe', language: 'en' };
  if (mode === 'letter') {
    input.initial_prompt = 'The speaker is reading single English alphabet letters aloud, one at a time.';
  } else if (mode === 'zh') {
    input.language = 'zh';
    input.initial_prompt = '以下是普通话的句子，请用简体中文输出。';
  } else if (bias) {
    input.initial_prompt = bias;
  }
  return input;
}

// ---------------------------------------------------------------------------
// 阿里云百炼（v88 起中文优先，v96 起英文也优先）—— 跟读评分的主通道。
//
// 为什么切过去：
//   1. 延迟。服务器在国内，不再跨境往返。同一段 2.6 秒音频交叉对照 9 轮：
//      阿里云中位 1.2s（最快 1.0s），Cloudflare turbo 中位 2.3s（最慢 3.9s）。
//      "孩子读完盯着'核对中'干等"的那几秒，差的就是这一条。
//      tools/pron-scoring-bench.js 可以复现这组数。
//   2. 中文准确度。qwen3-asr-flash 是 LLM 架构的中文 ASR，实测孩子这种 3-5 秒
//      短句带标点逐字正确；Whisper 的中文是靠多语种能力顺带支撑的，明显弱一档。
//   3. 免费额度。36,000 秒（10 小时）/90 天，孩子一天用不到 1 小时 —— 花不到钱。
//      计费 ¥0.00022/秒（≈¥0.79/小时），真超了也就几毛钱。
//
// v96 把英文也挪过来的理由（原来只做兜底）：
//   · 唯一的历史顾虑是 qwen3-asr-flash 会把 "11-year-old" 规范化成
//     "eleven-year-old"。这条在 v87 就已经消掉了 —— 客户端 _tokens 会把目标句
//     里的数字也摊成英文词（11 → "eleven"），两边本来就对得上；万一方向相反
//     （阿里云反而吐了数字），下面还有 restoreDigits 顶着。
//   · tools/pron-scoring-bench.js 拿 12 句真实口语题跑过：阿里云逐词 100 分、
//     12/12 判定通过，与 Cloudflare 完全一致，但快一倍。
//   · Cloudflare 的额度与跨境抖动从此只作为兜底，不再挡在必经路上。
//
// 上下文偏置（system message）实测有效：把目标句给它，"Sierra" 能纠回 "Sarah"。
const ALIYUN_ASR_URL = 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions';
const ALIYUN_ASR_MODEL = 'qwen3-asr-flash';

function aliyunSystem(mode, bias) {
  if (mode === 'zh') return '以下是普通话的句子，请用简体中文输出。';
  if (mode === 'letter') {
    return 'The speaker is reading single English alphabet letters aloud, one at a time.';
  }
  if (bias) return 'The speaker is reading this text aloud: ' + bias;
  return '';
}

function aliyunPayload(bytes, mode, bias, mime) {
  const messages = [];
  const sys = aliyunSystem(mode, bias);
  if (sys) messages.push({ role: 'system', content: [{ type: 'text', text: sys }] });
  messages.push({
    role: 'user',
    content: [{
      type: 'input_audio',
      input_audio: { data: 'data:' + mime + ';base64,' + toBase64(bytes) },
    }],
  });
  return { model: ALIYUN_ASR_MODEL, messages: messages };
}

// 阿里云"熔断"（v96，v124 收紧窗口）。
//
// 起因：账户欠费时 dashscope 对每一次请求都回 400 Arrearage（约 0.5 秒），
// 而客户端感知到的是"识别又慢又不出分"。阿里云现在是首选通道，如果每次都
// 先去撞一次欠费，等于把首选变成净亏。所以一旦收到欠费/鉴权类错误，就跳过
// 阿里云 CANCEL_MS，这段时间所有请求直接走 Cloudflare；到点了再放一次过去
// 试探，充值到账后自动恢复，不用重新部署。
//
// v124：60 秒 → 15 秒。晚高峰的限流是"一簇请求撞上限"而不是"账户真的挂了"，
// 一分钟的窗口太长 —— 里面每一句跟读都得退到 Cloudflare，而 CF 对孩子的短句
// 本来就更爱吐空，一小时里能攒出一片"没听清"。缩到 15 秒，撞上限后很快就能
// 重新试探；真欠费时也只是每 15 秒多撞一次（0.5 秒的请求，代价可以忽略）。
let aliyunDownUntil = 0;
const ALIYUN_CANCEL_MS = 15 * 1000;

// 阿里云单次调用上限（v96；v124 因"空返回重试"放宽）。
//
// 实测它在异常时会"挂住"——字母测试里出现过 47 秒和 19 秒才回包。孩子那边
// 感知到的是"核对中"转圈转到最后没有分，等于白读一遍。给一个上限，超了就
// 立刻落 Cloudflare 兜底。
// v124：2600 → 3200。因为现在一次跟读可能要打**两趟**阿里云（第一趟空返回时
// 立刻重试，见 runAliyun），单趟上限太紧会让重试那趟更容易超时。3200ms 仍在
// 孩子的忍耐线内，而这两趟是串行的最坏情况 —— 正常情况第一趟 700ms 就回来了。
const ALIYUN_ASR_TIMEOUT_MS = 3200;

// Cloudflare 那条的上限（v98）。env.AI.run 不收 signal，只能在外层 race。
// 之前它没有上限：字母测试里出现过 8.4 秒才回包，孩子那边就是干等。
const CF_ASR_TIMEOUT_MS = 7000;

// 字母/音节专用（prefer=cf）的两个新上限（v106）。
//
// 字母跟读这条路 CF 是主角（孤立音只有它认得出来），但原来的写法有个尾巴：
// CF 一旦空手而归，才从头叫一趟阿里云 —— 总耗时变成 CF + 阿里云。孩子的
// 感知就是"单个字母识别很久"（家长原话："还是太慢了一点"）。
//   上限 7000ms → 3200ms：字母就 0.5 秒音频，等 7 秒毫无意义，那条路是留给
//   整句的。超时就当它没答上来，让已经在路上的阿里云说话。
//   grace 1200ms：CF 跑过这个点还没回，就顺手把阿里云发出去。结果仍然是
//   "CF 有内容就用 CF"（字母的准确度只有它靠得住），阿里云只是热好了在等，
//   所以总耗时是 max(两条) 而不是两条相加。CF 答得快时一次阿里云都不打。
const CF_LETTER_TIMEOUT_MS = 3200;
const CF_LETTER_GRACE_MS = 1200;

// 对冲点（v98 引入，v103 收紧）。
//
// 取值依据是实测延迟分布（tools/scoring-latency-probe.js，线上交叉对照）：
// 边缘（LAX）到阿里云的这一段，p50 约 1.2s，但尾巴很长 —— 实测出现过
// 1.6s / 1.7s / 2.0s / 2.3s，还有直接挂住不回的。而对冲一旦起跑，
// 总耗时就是「对冲点 + Cloudflare 那一趟（实测 1.0~2.4s）」。
//   对冲点 1500ms（v98）→ 慢的那一半请求，孩子等 2.5~3.9s；
//   对冲点  450ms（v103）→ 同一批请求压到 1.5~2.9s，快的那一半毫发无损。
// 代价只是偶尔多调一次 whisper-turbo，而它实测 1~3 neurons/次
// （见 Cloudflare 每日额度表：最忙的一天 534 次也才 930/10000）——
// 省下来的等待远比这点额度值钱。
//
// 中文要另算：中文是阿里云的强项，Whisper 的中文是"顺带支持"，明显弱一档。
// 为了快一点就把中文分交给 CF 是本末倒置，所以中文的对冲点留在 1.2s ——
// 只有阿里云真的拖住了才让它兜底。
const ALIYUN_HEDGE_MS = 450;
const ALIYUN_HEDGE_MS_ZH = 1200;

function hedgeMsFor(mode) {
  return mode === 'zh' ? ALIYUN_HEDGE_MS_ZH : ALIYUN_HEDGE_MS;
}

// 失败一律抛错、由调用方决定降级 —— 不在这里吞掉，否则分不清"没声音"和"没配上"。
async function aliyunTranscribe(bytes, env, mode, bias, mime) {
  const key = (env && (env.ALIYUN_KEY || env.DASHSCOPE_API_KEY)) || '';
  if (!key) throw new Error('aliyun_key_missing');
  const res = await fetch(ALIYUN_ASR_URL, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
    body: JSON.stringify(aliyunPayload(bytes, mode, bias, mime)),
    signal: AbortSignal.timeout(ALIYUN_ASR_TIMEOUT_MS),
  });
  if (!res.ok) {
    // 欠费 / Key 失效这类"重试也没用"的错误才熔断；4xx 里的入参问题不熔断，
    // 免得一个坏请求把整条通道关掉一分钟。请求体很小，读出来只为分类。
    let body = '';
    try { body = (await res.text()).slice(0, 300); } catch (e) {}
    if (res.status === 401 || res.status === 403
        || /Arrearage|overdue|good standing|InvalidApiKey|Unauthorized/i.test(body)) {
      aliyunDownUntil = Date.now() + ALIYUN_CANCEL_MS;
    }
    throw new Error('aliyun_http_' + res.status);
  }
  const data = await res.json();
  const choice = data && data.choices && data.choices[0];
  let content = choice && choice.message ? choice.message.content : '';
  // 少数模型会返回分段数组，拼起来。
  if (Array.isArray(content)) {
    content = content.map((p) => (typeof p === 'string' ? p : (p && p.text) || '')).join('');
  }
  const text = String(content || '').trim();
  // v218：静音/纯噪声时它会把 system prompt 连同目标句复读出来，那不是转写，
  // 交给前端比对会变成「没读也满分」。函数定义在下方 v218 纯函数块（声明提升）。
  return v218StripPromptEcho(text, aliyunSystem(mode, bias), bias);
}

// 阿里云会把 "11-year-old" 规范化成 "eleven-year-old"。英文正常走 Cloudflare
// 不碰这条；但兜底路径上一旦出现，客户端拿目标句逐词比对就会把读对的数字
// 判成读错，孩子得白读一遍 —— 所以兜底结果要把数字词还原。
//
// 只在"目标句里写的是数字形式、且没写拼写形式"时才还原（E2E 实测
// 英文强制阿里云返回 'Sarah is an eleven-year-old girl...'，还原后与目标一致），
// 反过来目标句写的 "one" 就保持原样，不会把对的判成错的。
const NUM_WORDS = {
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7,
  eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13,
  fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18,
  nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60,
  seventy: 70, eighty: 80, ninety: 90, hundred: 100,
};
const NUM_RE = /\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred)(?:[-\s](one|two|three|four|five|six|seven|eight|nine))?\b/gi;

function restoreDigits(text, bias) {
  if (!text || !bias || !/\d/.test(bias)) return text;
  const target = bias.toLowerCase();
  return text.replace(NUM_RE, function (m, a, b) {
    if (target.indexOf(m.toLowerCase()) >= 0) return m;   // 目标句本来就这么写
    let val = NUM_WORDS[a.toLowerCase()];
    if (b) {
      const unit = NUM_WORDS[b.toLowerCase()];
      if (val >= 20 && val % 10 === 0 && unit < 10) val += unit;
    }
    const digits = String(val);
    return target.indexOf(digits) >= 0 ? digits : m;
  });
}

// ---------------------------------------------------------------------------
// v195 · 微软 Azure 语音 AI + 边缘「AI 合分」
//
// 家长问：「微软 Azure 的平台能不能进行 AI 合分，把这块继续搞得好一点？」
// 能，而且用的是家长已经开好的那个 Speech 资源（同一把 key、同一个
// eastus 区域），不新增任何付费服务：
//   ① 识别通道：Azure Speech REST（format=detailed）会返回**每个单词的
//      置信度**，本地实测 200 可用。它和 Cloudflare 兜底并行跑，谁先出
//      文本用谁 —— 兜底路径的等待从「CF 单独一趟」变成 min(两趟)。
//   ② AI 合分：把「孩子该读的目标句」与「识别出来的词」做词级对齐
//      （LCS 命中率），再和 Azure 给的词级置信度加权，一次合成 0~100 的
//      准确度分。整个计算在边缘完成，0 毫秒、不多一趟网络、不多等一秒。
//   ③ 绝不喧宾夺主：Azure 没配 / 超时 / 报错 / 识别为空，全部静默落回
//      原有阿里云 + Cloudflare 链路，孩子那边的对错判定一点不变。
//
// 说明：Azure OpenAI 那种「大模型写评语式打分」要另开部署和密钥，家长
// 目前没有开，这里不擅自引入新的付费资源；当前 Cloudflare Workers AI 的
// 翻译批改端点保持原样。
// ---------------------------------------------------------------------------
const AZURE_STT_URL = function (region) {
  return 'https://' + region +
    '.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1';
};
const AZURE_ASR_TIMEOUT_MS = 1900;

// v215 · 首发路径给得宽松一点。
//
// 实测（tools/probe-azure-pa2.js，本机 → eastus，真实人声）：冷连接 2.6s，
// 预热后 4/7/9 词的句子都是 0.9~1.0s；10 路并发最慢的一路 2.5s。
// 1900ms 会把冷启动那一下误杀成"没结果"，所以在首发路径上放到 2600ms ——
// 它只是上限，正常请求 0.9s 就回来了，到点没回来还有阿里云/CF 在旁边兜着。
const AZURE_PA_TIMEOUT_MS = 2600;

/**
 * 微软语音识别。opts.pa = true 时带上「发音评估」请求头，一次调用同时拿到
 * 转写文本 + 微软官方的发音准确度分（0~100）+ 每个词的分数与错误类型。
 *
 * 这是 v215 提速的关键：以前这孩子读完要等阿里云 3.2s（实测经常直接超时，
 * 重试再 3.2s = 6.4s），而 Azure 这条 0.9s 就带着分数回来了 —— 只是它以前
 * 只被当成兜底，最快的那条路只在最慢的时候才用。
 */
async function azureTranscribe(bytes, env, mode, bias, opts) {
  const key = (env && env.AZURE_TTS_KEY) || '';
  const region = (env && env.AZURE_TTS_REGION) || '';
  if (!key || !region) throw new Error('azure_key_missing');
  const locale = mode === 'zh' ? 'zh-CN' : 'en-US';
  const url = AZURE_STT_URL(region) + '?language=' + locale + '&format=detailed';
  // 只有「知道孩子在读哪一句」时发音评估才有意义（它要一个参考文本）。
  const wantPa = !!(opts && opts.pa) && mode !== 'zh' && !!bias;
  // 首发路径（opts.first）放 2600ms：冷连接实测 1.5~2.6s，1900 会把第一次
  // 请求误杀成"没结果"，孩子那一遍就白读了。它只是上限，预热后 0.5~0.9s 就回。
  const timeoutMs = wantPa ? AZURE_PA_TIMEOUT_MS
    : ((opts && opts.first) ? AZURE_PA_TIMEOUT_MS : AZURE_ASR_TIMEOUT_MS);

  async function once(withPa) {
    const ctrl = new AbortController();
    const timer = setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, timeoutMs);
    try {
      const headers = {
        'Ocp-Apim-Subscription-Key': key,
        'Content-Type': 'audio/wav; codec=audio/pcm; samplerate=16000',
        'Accept': 'application/json',
      };
      if (withPa) {
        headers['Pronunciation-Assessment'] = btoa(JSON.stringify({
          ReferenceText: bias,
          GradingSystem: 'HundredMark',
          Granularity: 'Word',
          EnableMiscue: true,      // 漏读的词要给出来（CompletenessScore 才有意义）
          Dimension: 'Comprehensive',
        }));
      }
      const res = await fetch(url, {
        method: 'POST',
        headers: headers,
        body: bytes,
        signal: ctrl.signal,
      });
      if (!res.ok) return { httpStatus: res.status };
      const d = await res.json();
      if (!d || d.RecognitionStatus !== 'Success') return { text: '', model: wantPa ? 'azure-pa' : 'azure' };
      const best = (d.NBest && d.NBest[0]) || {};
      let text = String(best.Display || best.Lexical || d.DisplayText || '').trim();
      // 静音 / 只有噪声时它会回一个 "." —— 那不是"读到了标点"，是没内容。
      // 放过它会让上层当成"识别成功但读错"，孩子被白判一次。
      if (!/[A-Za-z0-9\u4e00-\u9fa5]/.test(text)) text = '';
      if (!text) return { text: '', model: wantPa ? 'azure-pa' : 'azure' };
      const words = Array.isArray(best.Words) ? best.Words.map(function (w) {
        const pa = w && w.PronunciationAssessment ? w.PronunciationAssessment : null;
        return {
          Word: String(w.Word || ''),
          Confidence: Number(w.Confidence) || 0,
          // 词级发音分（PA 模式下才有）：前端以后可以据此高亮"哪个词没读准"。
          AccuracyScore: Number(w.AccuracyScore != null ? w.AccuracyScore
            : (pa && pa.AccuracyScore)) || 0,
          ErrorType: (w.ErrorType || (pa && pa.ErrorType) || ''),
        };
      }) : [];
      const accuracy = Number(
        best.AccuracyScore != null ? best.AccuracyScore
          : (best.PronunciationAssessment && best.PronunciationAssessment.AccuracyScore)
      );
      return {
        text: mode === 'zh' ? text : restoreDigits(text, bias),
        words: words,
        confidence: Number(best.Confidence) || 0,
        // 微软官方的发音准确度（HundredMark，0~100）。取不到就是 NaN → 上层退回本地合分。
        accuracy: (isFinite(accuracy) && accuracy > 0) ? Math.round(accuracy) : null,
        model: wantPa ? 'azure-pa' : 'azure-stt',
        answered: true,
      };
    } finally {
      clearTimeout(timer);
    }
  }

  const first = await once(wantPa);
  // PA 头被拒（参考文本里混进了它不认的字符 / 该区域不支持）时，退回普通识别
  // —— 宁可少一个分数，也不能让孩子这一遍白读。
  if (wantPa && first && first.httpStatus) {
    const retry = await once(false);
    if (retry && retry.httpStatus) throw new Error('azure_stt_http_' + retry.httpStatus);
    return retry;
  }
  if (first && first.httpStatus) throw new Error('azure_stt_http_' + first.httpStatus);
  return first;
}

/** 词级对齐 + 置信度加权 → 0~100 的 AI 合分。纯计算，不碰网络。 */
function aiCombineScore(target, text, words, confidence) {
  function norm(s) {
    return String(s || '').toLowerCase().replace(/[^a-z0-9']/g, ' ')
      .split(/\s+/).filter(function (x) { return !!x; }).slice(0, 80);
  }
  const want = norm(target);
  const got = norm(words && words.length
    ? words.map(function (w) { return w.Word; }).join(' ') : text);
  let conf = 0, n = 0;
  if (words && words.length) {
    for (let i = 0; i < words.length; i++) {
      const c = Number(words[i] && words[i].Confidence);
      if (c > 0) { conf += c; n++; }
    }
  }
  conf = n ? conf / n : (Number(confidence) || 0.75);
  if (conf > 1) conf = conf / 100;          // 有些上游给的是 0~100
  conf = Math.max(0, Math.min(1, conf));
  // 一个词都没识别出来就是没出声 / 没听清，绝不能靠置信度白送分。
  if (!got.length) {
    return { score: 0, hit: 0, total: want.length, confidence: conf, by: 'edge-ai' };
  }

  // LCS：读对了几个目标词，顺序也要对。口语里多说一两个词不算大错。
  const rows = want.length + 1, cols = got.length + 1;
  const dp = [];
  for (let i = 0; i < rows; i++) dp.push(new Uint16Array(cols));
  for (let i = 1; i < rows; i++) {
    for (let j = 1; j < cols; j++) {
      dp[i][j] = want[i - 1] === got[j - 1]
        ? dp[i - 1][j - 1] + 1
        : Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }
  const hit = want.length ? dp[want.length][got.length] : (got.length ? 1 : 0);
  const cover = want.length ? hit / want.length : (got.length ? 1 : 0);
  const extraPenalty = Math.min(0.15, Math.max(0, got.length - hit) * 0.02);
  const score = Math.max(0, Math.min(100,
    Math.round((0.78 * cover + 0.22 * conf - extraPenalty) * 100)));
  return {
    score: score, hit: hit, total: want.length,
    confidence: Math.round(conf * 100) / 100,
    by: 'edge-ai',
  };
}

// ---------------------------------------------------------------------------
// v218 · 「第二意见」贴合度门控
//
// 家长 2026-11-20：「时间又短，判分又准」。
//
// v215 把微软提到首发后，出分从 6.4s 降到 0.9s，但微软的普通识别**不带
// 目标句提示**（它的 REST 接口没有 phrase list；带 ReferenceText 的发音评估
// 又会把转写硬对齐到参考句，读错也满分，见上面 v215 的注释）。孩子发音含糊
// 时，微软容易把词听岔，前端 alignSpeech 拿这条转写去比对目标句就判不过 ——
// 这正是 Harvey「平时读了就能过，今天读好几次都过不了」的时间点来源。
//
// 阿里云 qwen3-asr-flash 的 system prompt 里带目标句（见 aliyunSystem），对
// 含糊发音贴合得更好，但它在这条跨境链路上常 3.2s 超时、重试到 6.4s。
//
// 所以不二选一、也不等齐：
//   · 两条同时起跑，微软先回且**贴合目标句** → 0.9s 直接用，一点没变慢；
//   · 微软先回但明显对不上 → 不拿它直接判「不过」，等已经在路上的阿里云给
//     第二意见，最多等 V218_RECHECK_WAIT_MS，谁更贴目标句就用谁；
//   · 等不到 / 第二意见更差 → 用原结果，绝不把孩子卡在转圈里。
//
// 门控口径必须和前端判分一致，否则「服务端觉得贴、前端判不过」就漏救了。
// 下面这组函数是 public/app.js 里 alignSpeech / _wordSame / _tokens 的等价
// 复刻（故意省略复合词合并那一小段：宁可低估贴合度多复核一次，也不能高估）。
// ⚠️ 改前端那几个判分函数时这里要同步改；tools/verify-v218.js 拿真实句子
//    把两边的分数对一遍，守着这条一致性。
// ---------------------------------------------------------------------------
// v218-pure-start
const V218_FAST_PASS = 60;          // 与前端 App.PASS_SCORE 保持一致
const V218_RECHECK_WAIT_MS = 1200;  // 第二意见最多等这么久，超时就用原结果

const V218_GLUE = {
  a: 1, an: 1, the: 1, is: 1, am: 1, are: 1, was: 1, were: 1, be: 1, been: 1,
  do: 1, does: 1, did: 1, of: 1, to: 1, and: 1, or: 1, in: 1, on: 1, at: 1,
  as: 1, so: 1, but: 1, for: 1, with: 1, that: 1, this: 1, us: 1, not: 1,
};
const V218_NUM_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six',
  'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen',
  'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
const V218_CONTRACTIONS = {
  "i'm": 'i am', "i've": 'i have', "i'll": 'i will', "i'd": 'i would',
  "you're": 'you are', "you've": 'you have', "you'll": 'you will', "you'd": 'you would',
  "we're": 'we are', "we've": 'we have', "we'll": 'we will', "we'd": 'we would',
  "they're": 'they are', "they've": 'they have', "they'll": 'they will', "they'd": 'they would',
  "he's": 'he is', "she's": 'she is', "it's": 'it is', "that's": 'that is',
  "what's": 'what is', "where's": 'where is', "who's": 'who is', "how's": 'how is',
  "there's": 'there is', "here's": 'here is', "let's": 'let us',
  "don't": 'do not', "doesn't": 'does not', "didn't": 'did not',
  "isn't": 'is not', "aren't": 'are not', "wasn't": 'was not', "weren't": 'were not',
  "can't": 'cannot', "couldn't": 'could not', "won't": 'will not', "wouldn't": 'would not',
  "shouldn't": 'should not', "mustn't": 'must not',
  "haven't": 'have not', "hasn't": 'has not', "hadn't": 'had not',
  "gonna": 'going to', "wanna": 'want to', "gotta": 'got to', "ok": 'okay',
};

function v218SpellNumber(n) {
  const v = parseInt(n, 10);
  if (isNaN(v)) return String(n);
  if (v <= 20) return V218_NUM_WORDS[v];
  if (v < 100) {
    const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
    const t = tens[Math.floor(v / 10)], o = v % 10;
    return o ? t + ' ' + V218_NUM_WORDS[o] : t;
  }
  return String(v);
}
function v218Tokens(s) {
  const raw = String(s || '').toLowerCase()
    .replace(/(\d+)/g, function (_, d) { return ' ' + v218SpellNumber(d) + ' '; })
    .replace(/[^a-z'\s]/g, ' ')
    .split(/\s+/).filter(Boolean);
  const out = [];
  for (let i = 0; i < raw.length; i++) {
    const t = raw[i];
    if (t === 'can' && raw[i + 1] === 'not') { out.push('cannot'); i++; continue; }
    const e = V218_CONTRACTIONS[t];
    if (e) {
      const parts = e.split(' ');
      for (let k = 0; k < parts.length; k++) out.push(parts[k]);
    } else out.push(t);
  }
  return out;
}
function v218SoundKey(w) {
  let x = String(w).toLowerCase().replace(/[^a-z]/g, '');
  if (!x) return '';
  x = x.replace(/^kn/, 'n').replace(/^wr/, 'r').replace(/^gn/, 'n')
       .replace(/^ps/, 's').replace(/^x/, 'z')
       .replace(/dge/g, 'j').replace(/tch/g, 'ch')
       .replace(/ph/g, 'f').replace(/ck/g, 'k').replace(/qu/g, 'kw')
       .replace(/ch/g, 'sh').replace(/gh/g, '')
       .replace(/([a-z])\1+/g, '$1');
  if (x.length > 2) x = x.replace(/e$/, '').replace(/([aeiou])w$/, '$1');
  x = x.replace(/([aeiou])\1/g, '$1');
  return x || String(w).toLowerCase().replace(/[^a-z]/g, '');
}
function v218EditDistance(a, b) {
  const n = a.length, m = b.length;
  if (!n) return m;
  if (!m) return n;
  let prev = Array.from({ length: m + 1 }, (_, j) => j);
  for (let i = 1; i <= n; i++) {
    const cur = [i];
    for (let j = 1; j <= m; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1,
        prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[m];
}
function v218InflectSame(a, b) {
  if (a.length < 4 || b.length < 4) return false;
  const rules = [['ies', 'y'], ['ing', ''], ['est', ''], ['ed', ''], ['es', ''],
                 ['er', ''], ['ly', ''], ['s', ''], ['d', '']];
  const strip = function (w) {
    const out = [w];
    for (let i = 0; i < rules.length; i++) {
      const suf = rules[i][0];
      if (w.length > suf.length + 2 && w.slice(-suf.length) === suf) {
        out.push(w.slice(0, w.length - suf.length) + rules[i][1]);
      }
    }
    return out;
  };
  const A = strip(a), B = strip(b);
  for (let i = 0; i < A.length; i++) {
    for (let j = 0; j < B.length; j++) if (A[i] === B[j]) return true;
  }
  return false;
}
function v218WordSame(expected, heard) {
  const a0 = String(expected == null ? '' : expected).toLowerCase();
  const b0 = String(heard == null ? '' : heard).toLowerCase();
  if (!a0 || !b0) return false;
  if (a0 === b0) return true;
  const x = v218SoundKey(a0), y = v218SoundKey(b0);
  if (!x || !y) return false;
  if (x === y) return true;
  if (v218EditDistance(x, y) <= 1 && (x.length !== y.length || (x.length >= 4 && y.length >= 4))) return true;
  if (v218InflectSame(a0, b0)) return true;
  if (x.length >= 6 && y.length >= 6 && (x.indexOf(y) === 0 || y.indexOf(x) === 0)) return true;
  return false;
}
/** 目标句与转写的贴合度 0~100，口径 == 前端 alignSpeech().score（略保守）。 */
function v218TargetMatch(target, spoken) {
  const t = v218Tokens(target), s = v218Tokens(spoken);
  const n = t.length, m = s.length;
  if (!n || !m) return 0;
  const d = [], bt = [];
  for (let i = 0; i <= n; i++) { d.push(new Array(m + 1).fill(0)); bt.push(new Array(m + 1).fill('')); }
  for (let i = 1; i <= n; i++) { d[i][0] = i; bt[i][0] = 'del'; }
  for (let j = 1; j <= m; j++) { d[0][j] = j; bt[0][j] = 'ins'; }
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const same = v218WordSame(t[i - 1], s[j - 1]);
      const sub = d[i - 1][j - 1] + (same ? 0 : 1);
      const del = d[i - 1][j] + 1, ins = d[i][j - 1] + 1;
      const best = Math.min(sub, del, ins);
      d[i][j] = best;
      bt[i][j] = best === sub ? (same ? 'match' : 'sub') : (best === del ? 'del' : 'ins');
    }
  }
  const out = [];
  let i = n, j = m;
  while (i > 0 || j > 0) {
    const op = i === 0 ? 'ins' : j === 0 ? 'del' : bt[i][j];
    if (op === 'match' || op === 'sub') {
      out.push({ target: t[i - 1], status: op === 'match' ? 'ok' : 'wrong' }); i--; j--;
    } else if (op === 'del') { out.push({ target: t[i - 1], status: 'missing' }); i--; }
    else { out.push({ target: null, status: 'extra' }); j--; }
  }
  let ok = 0;
  for (let k = 0; k < out.length; k++) {
    const it = out[k];
    if (it.target && (it.status === 'ok' || V218_GLUE[it.target])) ok++;
  }
  return Math.round(ok / n * 100);
}
/** 只有「微软无偏置那条先赢、且明显对不上」才需要第二意见。 */
function v218NeedRecheck(who, match, bias, mode) {
  if (who !== 'az') return false;
  if (!bias || mode === 'zh' || mode === 'letter') return false;
  return match < V218_FAST_PASS;
}
/** 纯函数：两份转写里挑更贴目标句的。primary/alt 形如 {who, r:{text,...}}。 */
function v218ChooseAsr(primary, alt, bias) {
  const pm = v218TargetMatch(bias, primary && primary.r ? primary.r.text : '');
  if (!alt || !alt.r || !alt.r.text) {
    return { win: primary, decision: 'recheck-empty', match: pm, altMatch: 0 };
  }
  const am = v218TargetMatch(bias, alt.r.text);
  if (am > pm) return { win: alt, decision: 'recheck', match: am, altMatch: pm };
  return { win: primary, decision: 'keep', match: pm, altMatch: am };
}

/**
 * v218 附带的判分漏洞修复：qwen3-asr-flash 在几乎没听到声音时，会把
 * system prompt 连同里面的目标句一起**复读**出来。线上 2026-11-20 用 0.1s
 * 静音打 /api/transcribe 实测，返回的是：
 *   "The speaker is reading this text aloud: The cat is sleeping on the mat."
 * 这段不是转写，却正好含目标句 —— 交给前端 alignSpeech 会判 100 分，
 * 变成「孩子一个字没读也能过」。只在「整段就是提示/目标句的照抄」时判为
 * 没听清；正常转写、以及提示后面还跟着孩子真读的内容，一律原样放行。
 */
function v218StripPromptEcho(content, sys, bias) {
  const c = String(content || '').trim();
  if (!c) return '';
  const s = String(sys || '').trim();
  if (!s) return c;
  const norm = function (x) {
    return String(x || '').toLowerCase().replace(/[^a-z0-9\s']/g, ' ')
      .replace(/\s+/g, ' ').trim();
  };
  const nc = norm(c), ns = norm(s), want = norm(bias);
  if (nc.indexOf(ns) !== 0) return c;     // 不是复读，正常转写
  const rest = nc.slice(ns.length).trim();
  if (!rest || (want && rest === want)) return '';   // 纯复读 → 没听清
  return c;                              // 后面还有真内容，保留
}
// v218-pure-end

async function transcribe(request, env) {
  // 耗时埋点（v99）。家长问"为什么这么慢"，吵架没有意义，把时间切开看：
  //   upload = 孩子的音频从手机爬到边缘这段（跨境链路，代码管不了）
  //   ali/cf = 两条识别通道各自花的时间（上游模型，代码只能设上限）
  //   total  = 整体。三个数字一起看，一眼就知道该怪谁。
  // 从手机浏览器里也能读到（同域直接读，跨域已在 cors() 里 expose）。
  const t0 = Date.now();
  let uploadMs = 0;
  let aliMs = 0;
  let cfMs = 0;
  let hedgeUsed = 0;

  // Reject oversized bodies before buffering them.
  const declared = Number(request.headers.get('content-length') || 0);
  if (declared > MAX_BYTES) return json({ error: 'too_large' }, 413);

  let bytes;
  let aliBytes;
  let cfBytes;
  let audioIn = 'pcm';
  try {
    const buf = await request.arrayBuffer();
    uploadMs = Date.now() - t0;
    if (buf.byteLength === 0) return json({ error: 'empty_audio' }, 400);
    if (buf.byteLength > MAX_BYTES) return json({ error: 'too_large' }, 413);
    bytes = new Uint8Array(buf);
    // µ-law 那一份（v103）：客户端已经压到 8 bit，体积砍半。
    //   阿里云 —— 吃 µ-law，原样转发（它的入参越小，LAX→杭州那一跳越快，
    //             实测同一段音频 862ms → 496ms）；
    //   Cloudflare —— Whisper 只吃 16-bit PCM，解一份给它。
    // 不是 µ-law（老客户端 / 手工测试）时两条通道拿的都是原来的 PCM 副本，
    // 跟 v103 之前一模一样。
    const pcm = ulawWavToPcmWav(bytes);
    if (pcm) {
      audioIn = 'ulaw';
      aliBytes = bytes;
      cfBytes = trimWavSilence(pcm);
    } else {
      aliBytes = cfBytes = trimWavSilence(bytes);
    }
  } catch (e) {
    return json({ error: 'bad_body' }, 400);
  }

  // Letters and words need different handling: Whisper's language model
  // happily reassembles spelled letters into a word ("K N O W L E D G E" came
  // back as "KNOW LEDG"), so a spelling task gets a prompt that tells it what
  // it is listening to. ?mode= lets the client pick; ?model= is for A/B tests.
  const url = new URL(request.url);
  const mode = url.searchParams.get('mode') || 'sentence';
  const wantFast = url.searchParams.get('model') === 'turbo';
  // 跟读的目标句/词（v87）：只留安全字符、限长，防注入和滥请求。
  const bias = (url.searchParams.get('prompt') || '')
    .replace(/[\r\n\t]+/g, ' ').replace(/[^\x20-\x7E]/g, '').trim().slice(0, 200);
  // 客户端发的是 16k WAV；真出现 webm 兜底录音时，data URI 的 mime 要跟着变，
  // 否则阿里云会按错误容器解析。
  const mime = (request.headers.get('content-type') || 'audio/wav').split(';')[0].trim() || 'audio/wav';
  // ?engine=ali|cf 可强制指定，用于线上排查是哪条通道在答。
  const force = url.searchParams.get('engine') || '';
  // ?prefer=cf（v96）：把 Cloudflare 提到首选。
  //
  // 为什么字母跟读非要它不可：字母是一段 0.5 秒、不含真实语言的孤立音，
  // qwen3-asr-flash 对它几乎不工作 —— 实测 10 个字母里 9 个直接返回空文本
  // （B 读到 "B."，K/S/T/E/G/U 全空），其中 F 拖了 47 秒、W 拖了 19 秒；
  // 而 whisper 靠 initial_prompt 偏置能把字母名报出来（7/10）。口语跟读那种
  // 完整句子不存在这个问题，所以默认（整句、单词）仍走更快的阿里云。
  const preferCf = url.searchParams.get('prefer') === 'cf';
  const hasAliyun = !!(env.ALIYUN_KEY || env.DASHSCOPE_API_KEY);
  // v195：Azure 语音 AI 只在「整句 / 单词」的兜底路径参与。字母跟读
  // （prefer=cf）靠 Cloudflare 的偏置才认得出孤立字母，别去搅它。
  const azureReady = !!(env.AZURE_TTS_KEY && env.AZURE_TTS_REGION);
  let azureWords = null, azureConf = null, azMs = 0;
  // v215：微软发音评估给的官方准确度（0~100）。有它就不再用本地 LCS 估分 ——
  // 本地那套是"命中率 + 置信度"的近似，它是同一个模型对每个音素的打分。
  let azureAccuracy = null;
  // v218：第二意见的决策记录。只用于线上排查（谁赢了、贴合度多少、等了多久），
  // 不参与前端的对错判定。
  let asrDecision = 'fast';
  let asrMatch = null;
  let asrAltMatch = null;
  let recheckMs = 0;

  let model = '';
  let text = '';
  let raw = null;          // Cloudflare 的原始输出（只有它给 words / word_count）
  let answered = false;    // 有没有哪条通道真的答上来了（空文本也算答了）
  let deadAny = false;     // 有通道抛错（额度耗尽 / Key 失效 / 超时）
  let detail = '';

  // 两条通道各自跑一次、各回各的结果。
  //
  // v98：不再用闭包共享变量，因为默认路径要把两条**同时发出去**。
  // 之前是串行 —— 阿里云回了个空文本，才从零开始叫 Cloudflare，总时长是两条
  // 相加（实测 1.2s + 2.3s ≈ 3.5s）。家长的原话是"合分速度还是很慢"。并行之后
  // 总时长是 max(两条) 而不是和；阿里云仍然是"谁说了算"的那条，Cloudflare 只是
  // 已经在路上，随时可以顶上来。
  async function runAliyun() {
    if (!hasAliyun || force === 'cf') return { text: '' };
    if (!force && Date.now() < aliyunDownUntil) return { text: '', dead: true };
    const a0 = Date.now();
    // v124：空返回重试一次。
    //
    // 家长 2026-10-15 晚报："明明按住说话是清楚的，系统就判我没听清"，
    // 而且正好发生在晚 6 点打卡高峰期。线上实测（.tmp 里直接打线上接口）看到
    // 阿里云 700ms 就回了 200、模型名是空的、completion_tokens=0 —— 不是超时，
    // 是它**偶尔主动吐空**。这种空返回有明显的内容特征：识别一个字都没产出，
    // 和"孩子真的没出声"在服务端无法区分，但重试一次通常就好了。
    // 所以这里只在"第一次空手而归"时，立刻重打一次同一条通道 —— 代价是
    // 多 ~700ms（那条本来就快），换掉孩子白读一遍 + 被判"没听清"的冤枉。
    // 不回退识别质量：重试的是同一个模型、同一段音频、同一个偏置。
    let tried = 0;
    let lastErr = '';
    while (tried < 2) {
      tried++;
      try {
        const t = await aliyunTranscribe(aliBytes, env, mode, bias, mime);
        aliMs = Date.now() - a0;
        const out = t ? (mode === 'zh' ? t : restoreDigits(t, bias)) : '';
        if (out) {
          return { text: out, model: ALIYUN_ASR_MODEL, answered: true };
        }
        // 第一次空手而归：再给它一次机会，别急着把"没听清"丢给孩子。
        if (tried < 2) continue;
        return { text: '', model: ALIYUN_ASR_MODEL, answered: true };
      } catch (e) {
        aliMs = Date.now() - a0;
        lastErr = String((e && e.message) || e);
        // 网络/上游抖一下也值得再试一次；欠费、鉴权这种"重试也没用"的
        // 已经由 aliyunTranscribe 内部熔断了，这里直接放弃。
        if (/Arrearage|InvalidApiKey|Unauthorized|403|401/i.test(lastErr)) break;
        if (tried < 2) continue;
      }
    }
    return { text: '', dead: true, err: lastErr };
  }

  // Cloudflare 一条：先 turbo（更准），空/报错再退默认模型。
  //
  // NOTE: @cf/openai/whisper accepts only `audio` — language and
  // initial_prompt are ignored (tested: a Simplified-Chinese prompt still
  // returned Traditional). Chinese is normalised on the client instead.
  //
  // v124：turbo 吐空时，除了退默认模型，还会**重试一次 turbo**。
  // 高峰期实测 CF 也会偶发空返回（线上 .tmp 直连复现过：同一条音频 200 + 空
  // text），而它是阿里云空手时的唯一兜底 —— 两条都空，孩子那一遍就白读了。
  // 重试同一个模型是最省的做法：多数空返回是上游一次抖动，不是音频不行。
  async function runCloudflare() {
    if (force === 'ali') return { text: '' };
    const c0 = Date.now();
    if (wantFast) {
      for (let round = 0; round < 2; round++) {
        try {
          const o = await env.AI.run(TURBO_MODEL, fastInput(cfBytes, mode, bias));
          const t = ((o && o.text) || '').trim();
          if (t) { cfMs = Date.now() - c0; return { text: t, model: TURBO_MODEL, raw: o, answered: true }; }
          // turbo 答了但是空的：再试一次；第二次还是空就退默认模型。
        } catch (e) {
          const msg = String(e && e.message || e);
          // 额度耗尽就没必要再打 —— 同一个额度，重试和白等都不是好主意。
          if (/4006|free allocation|neurons/i.test(msg)) {
            cfMs = Date.now() - c0;
            return { text: '', dead: true, err: msg };
          }
          // 其它错误（入参不兼容 / 临时故障）也再试一次，然后退默认模型。
        }
      }
    }
    try {
      const o = await env.AI.run(MODEL, { audio: [...cfBytes] });
      cfMs = Date.now() - c0;
      return { text: ((o && o.text) || '').trim(), model: MODEL, raw: o, answered: true };
    } catch (e) {
      cfMs = Date.now() - c0;
      return { text: '', dead: true, err: String(e && e.message || e) };
    }
  }

  // 给 Cloudflare 那条也加个上限。env.AI.run 不吃 signal，只能外面套一层
  // race：到点就当作没结果，由另一条通道说了算。孩子宁可用稍差一点的转写，
  // 也不能盯着一句"核对中"转十几秒。
  function withTimeout(p, ms) {
    return Promise.race([
      p,
      new Promise(function (r) { setTimeout(function () { r({ text: '', dead: true, err: 'timeout' }); }, ms); }),
    ]);
  }

  // v195：兜底时 Azure 语音 AI 和 Cloudflare 一起上，谁先给文本用谁。
  // 以前兜底只有 CF 一条，它慢的时候孩子就一直盯着「核对中」；现在是
  // min(两趟)。Azure 那条还带词级置信度，AI 合分直接拿去加权。
  // 任何异常都 swallow 掉，CF 仍稳稳兜住，行为绝不会比原来差。
  async function runBackup(skipAzure) {
    const cfP = withTimeout(runCloudflare(), CF_ASR_TIMEOUT_MS);
    if (skipAzure || !azureReady || preferCf || mode === 'letter' || mode === 'zh' || force === 'ali') {
      return cfP;
    }
    const a0 = Date.now();
    const azP = azureTranscribe(cfBytes, env, mode, bias)
      .then(function (r) { return { who: 'az', r: r }; })
      .catch(function () { return { who: 'az', r: { text: '' } }; });
    let win;
    try {
      win = await Promise.race([
        azP,
        cfP.then(function (r) { return { who: 'cf', r: r }; }),
      ]);
    } catch (e) {
      return cfP;
    }
    azMs = Date.now() - a0;
    function useAzure(r) {
      cfP.catch(function () {});
      azureWords = r.words || null;
      azureConf = r.confidence || 0;
      return { text: r.text, model: r.model, answered: true, raw: null };
    }
    if (win.who === 'az' && win.r && win.r.text) return useAzure(win.r);
    // CF 先回来但是空的：Azure 常常晚半秒就出文本。给它一个很短的窗口，
    // 这一等换来的是「孩子不必重读一遍」，比省这 600ms 划算得多。
    if (win.who === 'cf' && (!win.r || !win.r.text)) {
      const late = await Promise.race([
        azP,
        new Promise(function (r) {
          setTimeout(function () { r({ who: 'az', r: { text: '' } }); }, 600);
        }),
      ]);
      if (late.who === 'az' && late.r && late.r.text) return useAzure(late.r);
    }
    return cfP;                    // Azure 空手 / 超时，CF 本来就在路上
  }

  // 两条通道的先后顺序：默认阿里云优先（更快，见函数上方注释），
  // prefer=cf 时反过来（字母这种极短音频只有 Cloudflare 认得出来）。
  if (preferCf) {
    // 字母跟读（v106）：CF 先上，但不再"等它空手而归才从头叫阿里云"。
    // 字母是一段 0.5 秒的孤立音，CF 对它本来就只有七成把握，剩下那些空手
    // 而归的，旧写法要再串行等一整趟阿里云 —— 家长："单个字母识别很久"。
    // 现在 CF 跑过 grace 还没回，就把阿里云提前发出去；谁先回来都行，
    // 但结果仍然是"CF 有内容就用 CF"（字母的准确度只有它靠得住），
    // 阿里云只是热好了在旁边等着 —— 总耗时 max(两条) 而不是相加。
    let aliStarted = null;
    const fireAli = function () { if (!aliStarted) aliStarted = runAliyun(); return aliStarted; };
    const graceTimer = setTimeout(fireAli, CF_LETTER_GRACE_MS);
    const cf = await withTimeout(runCloudflare(), CF_LETTER_TIMEOUT_MS);
    clearTimeout(graceTimer);
    if (cf.text) { text = cf.text; model = cf.model; raw = cf.raw; answered = true; }
    if (cf.dead) deadAny = true;
    if (!text) {
      const ali = await fireAli();          // 过了 grace 的话它早就在路上了
      if (ali.text) { text = ali.text; model = ali.model; answered = true; }
      if (ali.answered) answered = true;
      if (ali.dead) deadAny = true;
      detail = (ali.err || cf.err) || '';
    }
  } else {
    // ── v215 · 微软发音评估首发（家长 2026-11-19：「出分还是要很久」）────
    //
    // 同一条真实人声、同一条跨境链路实测（tools/probe-azure-pa2.js）：
    //   Azure 发音评估    4 / 7 / 9 词的句子全部 0.9~1.0s，且一次就带分数
    //                     （读对 95 / 读错 55 / 读一半 68，词级还标出哪个词错）
    //   阿里云 qwen3-asr   6400ms（第一次 3200 超时，重试又 3200）
    //   Cloudflare         2878ms
    // v195 已经把 Azure 接进来了，但只当兜底 —— 最快的那条路，只在最慢的时候
    // 才用上。现在让 Azure 和阿里云**同时起跑**，谁先给出文本用谁：
    //   · 阿里云先回    → 与 v214 行为完全一致（判定容差都是照它调的，零回归）
    //   · 阿里云慢/超时 → Azure 那趟早在路上，0.9s 就顶上来
    //   · 两边都空手    → Cloudflare 兜底（和以前一样）
    // 450ms 对冲点保持不动：它管的是"CF 什么时候加入"，不是主路径的等待时长。
    const hedgeMs = hedgeMsFor(mode);
    hedgeUsed = hedgeMs;

    const azP = (azureReady && bias && mode !== 'letter' && mode !== 'zh' && force !== 'ali')
      ? (function () {
          const a0 = Date.now();
          // 注意：这里**必须**用普通识别（不带发音评估）。
          //
          // 微软的发音评估会把识别结果按参考句对齐：孩子读成 "eat / before"，
          // 它回给你的文本是 "read / after"（词级 AccuracyScore 倒是 6 分和 3 分，
          // 说明它听出来了，只是不往外吐）。拿这种文本去判"读没读对"，等于
          // "读错也满分" —— 实测 bad7 那段（读成 eat/before）在 PA 下判 pass 100，
          // 换回普通识别/阿里云才判 fail。速度不能拿准确度换，所以走普通识别。
          //
          // PA 的分数（读对 95 / 读错 55 / 读一半 68）确实存在也验证通了，但它
          // 的分档和真人儿童的发音分布重叠（儿童读对常在 60~80），没有真实学生
          // 录音校准之前不能拿来当判定门槛，见 tools/probe-azure-pa2.js。
          return azureTranscribe(cfBytes, env, mode, bias, { first: true })
            .then(function (r) { azMs = Date.now() - a0; return { who: 'az', r: r }; })
            .catch(function () { azMs = Date.now() - a0; return { who: 'az', r: { text: '' } }; });
        })()
      : null;

    const aliP = runAliyun();
    const entries = [{ who: 'ali', p: aliP.then(function (r) { return { who: 'ali', r: r }; }) }];
    if (azP) entries.push({ who: 'az', p: azP });

    let cfStarted = null;
    const fireCf = function () {
      if (!cfStarted) {
        // 首发路径上 Azure 已经在跑，兜底里那份就别再打一次同样的请求。
        cfStarted = runBackup(!!azP).then(function (r) { return { who: 'cf', r: r }; });
      }
      return cfStarted;
    };

    // 取"第一个有文本"的结果。空手而归的那一路**不占位** —— 继续等还在跑的
    // 另一路。这样「阿里云 700ms 回了个空」不会让孩子直接掉进兜底，而 Azure
    // 的 0.9s 结果本来就在路上。
    async function firstText(list, capMs) {
      let queue = list.slice();
      let last = null;
      const deadline = Date.now() + capMs;
      while (queue.length) {
        const left = Math.max(0, deadline - Date.now());
        const timer = new Promise(function (r) { setTimeout(function () { r(null); }, left); });
        const w = await Promise.race(queue.map(function (e) { return e.p; }).concat([timer]));
        if (!w) return last;
        last = w;
        if (w.r && w.r.text) return w;
        queue = queue.filter(function (e) { return e.who !== w.who; });
      }
      return last;
    }

    // 前 hedgeMs 只等 Azure / 阿里云；到点还没有文本才放 CF 进来（同一个开关）。
    let win = await firstText(entries, hedgeMs);
    if (!win || !win.r || !win.r.text) {
      const w2 = await firstText(entries.concat([{ who: 'cf', p: fireCf() }]), CF_ASR_TIMEOUT_MS + 1200);
      if (w2) win = w2;
    }

    if (win && win.r) {
      // ── v218 · 第二意见 ────────────────────────────────────────────────
      // 微软（无目标句偏置）先赢、但转写明显对不上这一句时，别急着把它交给
      // 前端判「不过」。阿里云那条带着目标句提示、从一开始就并行在跑，等它
      // 一小会儿，谁的转写更贴目标句就用谁。读对了的情况贴合度达标，直接走
      // 0.9s 快路径，下面这段 if 根本不进 —— 提速成果一点不丢。
      const primaryMatch = win.r.text ? v218TargetMatch(bias, win.r.text) : 0;
      asrMatch = primaryMatch;
      if (win.r.text && v218NeedRecheck(win.who, primaryMatch, bias, mode)) {
        const r0 = Date.now();
        const second = await Promise.race([
          aliP.then(function (r) { return { who: 'ali', r: r }; })
            .catch(function () { return null; }),
          new Promise(function (r) {
            setTimeout(function () { r(null); }, V218_RECHECK_WAIT_MS);
          }),
        ]);
        recheckMs = Date.now() - r0;
        const choice = second
          ? v218ChooseAsr(win, second, bias)
          : { win: win, decision: 'timeout', match: primaryMatch, altMatch: 0 };
        win = choice.win;
        asrDecision = choice.decision;
        asrMatch = choice.match;
        asrAltMatch = choice.altMatch;
      }
      // ── 以下与 v215 完全一致 ──────────────────────────────────────────
      if (win.r.text) { text = win.r.text; model = win.r.model; answered = true; }
      if (win.r.answered) answered = true;
      if (win.r.dead) deadAny = true;
      detail = win.r.err || '';
      if (win.who === 'az') {
        azureWords = win.r.words || null;
        azureConf = win.r.confidence || 0;
        if (typeof win.r.accuracy === 'number') azureAccuracy = win.r.accuracy;
      }
      if (win.who === 'cf') raw = win.r.raw || null;
      // 输掉的那几条让它们自然结束，避免响应发出去还有未处理的 rejection。
      if (win.r.text) {
        if (win.who !== 'ali') aliP.catch(function () {});
        if (win.who !== 'cf' && cfStarted) cfStarted.catch(function () {});
      }
    }
  }

  // 埋点打包成响应头。孩子手机上也能看到这三段各自多少毫秒。
  function timingHeaders() {
    const channel = model.indexOf('qwen') >= 0 ? 'aliyun'
      : (model.indexOf('azure') >= 0 ? 'azure' : (model ? 'cf' : 'none'));
    return {
      'Server-Timing': 'upload;dur=' + uploadMs + ', ali;dur=' + aliMs +
        ', cf;dur=' + cfMs + ', az;dur=' + azMs + ', hedge;dur=' + hedgeUsed +
        ', verify;dur=' + recheckMs +
        ', total;dur=' + (Date.now() - t0),
      'X-Asr-Channel': channel,
      // v218：curl 一下就能看到这次走的是快路径还是复核、贴合度多少。
      'X-Asr-Decision': asrDecision,
      'X-Asr-Match': asrMatch == null ? '' : String(asrMatch),
      // 实际收进来的是什么编码 + 多少字节（v103）。µ-law 生效时字节数应该是
      // 老客户端的一半 —— 排查"压缩到底有没有上"直接看这个，不用猜。
      'X-Audio-In': audioIn + ';bytes=' + (bytes ? bytes.length : 0),
      'X-Edge-Colo': (request.cf && request.cf.colo) || '',
    };
  }

  if (!text && !answered && deadAny) {
    // 两条通道都没接上（不是"识别出来是空的"，而是压根没答上来）：按失败返回，
    // 客户端会转自评并进重试队列。两条都正常答了、只是内容为空的话，返回
    // 200 + 空文本，上层走"没听清，再读一次"。
    return json({ error: 'transcribe_failed', detail: detail || 'no_channel' }, 502, timingHeaders());
  }

  // v195 · AI 合分：识别完就地算，不多一趟网络、不多等一秒。
  // 只有「跟读有目标句」时才有意义；自由说中文 / 孤立字母不给分。
  const canGrade = !!(text && bias && mode !== 'zh' && mode !== 'letter');
  const ai = canGrade
    ? aiCombineScore(bias, text, azureWords || (raw && raw.words) || null, azureConf)
    : null;
  // v215：这条文本是 Azure 发音评估回的就直接用微软的分（官方 AccuracyScore，
  // HundredMark 0~100），本地合分只作为"命中几个词"的补充信息。
  // 没有 PA 分时（Azure 没配 / PA 被拒 / 走的是阿里云或 CF）完全按原样用本地合分。
  const usePa = !!(ai && azureAccuracy != null && String(model).indexOf('azure-pa') >= 0);
  const aiScore = usePa ? azureAccuracy : (ai ? ai.score : null);

  return json({
    model: model,
    text: text,
    words: (raw && raw.words) || null,
    wordCount: (raw && raw.word_count) || null,
    // 前端可以直接拿这个分数做「读得准不准」的参考；不改原有对错判定。
    aiScore: aiScore,
    aiBy: ai ? (usePa ? 'azure-pa' : (azureWords ? 'azure-ai' : 'edge-ai')) : '',
    aiDetail: ai ? { hit: ai.hit, total: ai.total, confidence: ai.confidence } : null,
    // v218：这一遍的决策留痕，方便线上核对「是不是第二意见救回来的」。
    asrDecision: asrDecision,
    asrMatch: asrMatch,
    asrAltMatch: asrAltMatch,
    // v215：微软发音评估的词级分数与错误标记（Omission / Mispronunciation /
    // Insertion）。现在只透传，判定层不用它 —— 留着给"哪个词没读准"的高亮用。
    paWords: (usePa && azureWords) ? azureWords.map(function (w) {
      return { w: w.Word, s: w.AccuracyScore || 0, e: w.ErrorType || '' };
    }) : null,
  }, 200, timingHeaders());
}

// ---------------------------------------------------------------------------
// /api/class/* — removal gate and re-join approval (D1).
//
// The roster itself still lives in the textdb blob; D1 only holds the state
// the blob cannot enforce: "this phone was removed and may not simply
// re-register". Endpoints:
//   GET  /api/class/status?phone=        student: am I removed? pending request?
//   POST /api/class/remove               teacher: record a removal
//   POST /api/class/join-request         student: ask to come back
//   GET  /api/class/join-requests        teacher: list pending applications
//   POST /api/class/join-request/resolve teacher: approve / deny
// ---------------------------------------------------------------------------
// v201：老师批准的正式账号 + 名单外孩子的登录尝试。
// 家长 2026-11-12：「只有 9 个孩子有账号，多的孩子登录我没收到拦截通知」。
// 以前只拦「被老师删过」的号码，全新号码可以直接进 App，老师顶多在
// 「未分配」里看到一行，不会收到任何提醒。现在名单外登录一律留一条待同意
// 记录，学生停在「等待老师同意」页，老师端轮询到就弹横幅 + 声音。
let rosterTablesReady = false;
async function ensureRosterTables(db) {
  if (rosterTablesReady) return;
  await db.prepare(
    `CREATE TABLE IF NOT EXISTS approved_phones (
       phone       TEXT PRIMARY KEY,
       name        TEXT,
       klass       TEXT,
       updated_at  TEXT NOT NULL
     )`
  ).run();
  await db.prepare(
    `CREATE TABLE IF NOT EXISTS login_attempts (
       phone        TEXT PRIMARY KEY,
       name         TEXT,
       status       TEXT NOT NULL DEFAULT 'pending',
       created_at   TEXT NOT NULL,
       resolved_at  TEXT
     )`
  ).run();
  rosterTablesReady = true;
}

async function classApi(request, url, env) {
  const db = env.DB;
  if (!db) return json({ error: 'no_db' }, 500);
  const path = url.pathname;
  await ensureRosterTables(db);

  // -- student: my status --------------------------------------------------
  if (path === '/api/class/status' && request.method === 'GET') {
    const phone = (url.searchParams.get('phone') || '').trim();
    if (!phone) return json({ error: 'missing_phone' }, 400);
    // The teacher's own number is never gated, full stop. Checked before the
    // table so even a bad row (an accidental self-delete) cannot lock her out.
    if (isTeacherPhone(phone)) {
      return json({ removed: false, removedAt: null, request: null, teacher: true });
    }
    const removed = await db
      .prepare('SELECT phone, name, removed_at FROM removed_students WHERE phone = ?')
      .bind(phone).first();
    let req = null;
    if (removed) {
      const row = await db
        .prepare('SELECT id, status, created_at, resolved_at FROM join_requests WHERE phone = ? ORDER BY created_at DESC LIMIT 1')
        .bind(phone).first();
      req = row || null;
    }
    // v201：这个号是不是老师批准过的正式账号？三态很关键 ——
    // 名单还没同步上来时返回 null（前端一律放行），绝不能因为一次
    // 后台异常就把 9 个正式孩子全锁在门外。
    const cntR = await db.prepare('SELECT COUNT(*) AS n FROM approved_phones').first();
    const rosterReady = (Number(cntR && cntR.n) || 0) > 0;
    const mine = await db
      .prepare('SELECT phone, name, klass FROM approved_phones WHERE phone = ?')
      .bind(phone).first();
    const attempt = await db
      .prepare('SELECT status FROM login_attempts WHERE phone = ?')
      .bind(phone).first();
    const aStatus = attempt ? String(attempt.status || '') : '';
    return json({
      removed: !!removed,
      removedAt: removed ? removed.removed_at : null,
      request: req,
      rosterReady: rosterReady,
      approved: rosterReady ? !!mine : null,
      pendingApproval: aStatus === 'pending',
      denied: aStatus === 'denied',
    });
  }

  // -- teacher: publish the approved roster (只补不删) ---------------------
  // 老师端每次同步把「已分班 + 已批准」的手机号推上来。名单没变就不写库，
  // 15 秒一次的轮询不能把 D1 写额度烧光。
  if (path === '/api/class/roster' && request.method === 'POST') {
    const body = await readJsonBody(request);
    if (!body) return json({ error: 'bad_json' }, 400);
    if (!isTeacher(body)) return json({ error: 'forbidden' }, 403);
    const list = Array.isArray(body.roster) ? body.roster.slice(0, 300) : [];
    if (!list.length) return json({ ok: true, count: 0, skipped: 'empty_roster' });
    const now = new Date().toISOString();
    const existR = await db.prepare('SELECT phone, name, klass FROM approved_phones').all();
    const have = Object.create(null);
    ((existR && existR.results) || []).forEach(function (r) { have[r.phone] = r; });
    let written = 0;
    for (let i = 0; i < list.length; i++) {
      const s = list[i] || {};
      const phone = String(s.phone || '').trim().slice(0, 30);
      if (!phone) continue;
      const name = String(s.name || '').trim().slice(0, 60);
      const klass = String(s.class || '').trim().slice(0, 60);
      const old = have[phone];
      if (old && (old.name || '') === name && (old.klass || '') === klass) continue;
      await db.prepare(
        `INSERT INTO approved_phones (phone, name, klass, updated_at) VALUES (?1, ?2, ?3, ?4)
         ON CONFLICT(phone) DO UPDATE SET
           name = COALESCE(excluded.name, approved_phones.name),
           klass = COALESCE(excluded.klass, approved_phones.klass),
           updated_at = excluded.updated_at`
      ).bind(phone, name, klass, now).run();
      written++;
    }
    const totalR = await db.prepare('SELECT COUNT(*) AS n FROM approved_phones').first();
    return json({ ok: true, written: written, count: Number(totalR && totalR.n) || 0 });
  }

  // -- student: a phone outside the roster tried to log in ------------------
  if (path === '/api/class/login-attempt' && request.method === 'POST') {
    const body = await readJsonBody(request);
    if (!body) return json({ error: 'bad_json' }, 400);
    const phone = String(body.phone || '').trim().slice(0, 30);
    const name = String(body.name || '').trim().slice(0, 60);
    if (!phone) return json({ error: 'missing_phone' }, 400);
    const mine = await db
      .prepare('SELECT phone FROM approved_phones WHERE phone = ?').bind(phone).first();
    if (mine) return json({ ok: true, status: 'approved' });
    const old = await db
      .prepare('SELECT status FROM login_attempts WHERE phone = ?').bind(phone).first();
    if (old && old.status === 'pending') return json({ ok: true, status: 'pending', duplicate: true });
    await db.prepare(
      `INSERT INTO login_attempts (phone, name, status, created_at, resolved_at)
       VALUES (?1, ?2, 'pending', ?3, NULL)
       ON CONFLICT(phone) DO UPDATE SET
         name = COALESCE(excluded.name, login_attempts.name),
         status = 'pending', created_at = excluded.created_at, resolved_at = NULL`
    ).bind(phone, name, new Date().toISOString()).run();
    return json({ ok: true, status: 'pending' });
  }

  // -- teacher: who is waiting for approval ---------------------------------
  if (path === '/api/class/login-attempts' && request.method === 'GET') {
    if (!isTeacher({ teacher: url.searchParams.get('teacher') })) {
      return json({ error: 'forbidden' }, 403);
    }
    const rows = await db.prepare(
      "SELECT phone, name, status, created_at FROM login_attempts WHERE status = 'pending' ORDER BY created_at ASC"
    ).all();
    return json({ attempts: (rows && rows.results) || [] });
  }

  // -- teacher: approve / deny an outside login ------------------------------
  if (path === '/api/class/login-attempt/resolve' && request.method === 'POST') {
    const body = await readJsonBody(request);
    if (!body) return json({ error: 'bad_json' }, 400);
    if (!isTeacher(body)) return json({ error: 'forbidden' }, 403);
    const phone = String(body.phone || '').trim().slice(0, 30);
    const action = String(body.action || '') === 'deny' ? 'deny' : 'approve';
    if (!phone) return json({ error: 'missing_phone' }, 400);
    const now = new Date().toISOString();
    const row = await db.prepare(
      'SELECT phone, name FROM login_attempts WHERE phone = ?'
    ).bind(phone).first();
    if (action === 'approve') {
      await db.prepare(
        `INSERT INTO approved_phones (phone, name, klass, updated_at) VALUES (?1, ?2, ?3, ?4)
         ON CONFLICT(phone) DO UPDATE SET name = COALESCE(excluded.name, approved_phones.name),
           updated_at = excluded.updated_at`
      ).bind(phone, row ? row.name : '', String(body.class || '').trim().slice(0, 60), now).run();
    }
    await db.prepare(
      'UPDATE login_attempts SET status = ?1, resolved_at = ?2 WHERE phone = ?3'
    ).bind(action === 'approve' ? 'approved' : 'denied', now, phone).run();
    return json({ ok: true, status: action === 'approve' ? 'approved' : 'denied' });
  }

  // -- teacher: record a removal -------------------------------------------
  // One phone (per-row button / single delete) or a batch (「全选 → 一键删除」).
  //
  // 老师 2026-10-15 的原话：「只要删除了，任何人再进来都需要老师验证」。
  // 批量走同一段 SQL，不可能和单号路径跑偏；一批一次请求也让"删 50 个人"
  // 不会因为第 37 次往返断网而静默漏掉后面 13 个。
  if (path === '/api/class/remove' && request.method === 'POST') {
    const body = await readJsonBody(request);
    if (!body) return json({ error: 'bad_json' }, 400);
    if (!isTeacher(body)) return json({ error: 'forbidden' }, 403);

    // 归一成 [{phone, name}]，两种入参形态共用下面同一条写入语句。
    const entries = Array.isArray(body.phones)
      ? body.phones.map(e => (typeof e === 'string'
          ? { phone: e, name: '' }
          : { phone: (e && e.phone) || '', name: (e && e.name) || '' }))
      : [{ phone: body.phone || '', name: body.name || '' }];

    const now = new Date().toISOString();
    let count = 0;
    let skippedTeacher = false;
    for (const e of entries) {
      const phone = String(e.phone || '').trim();
      if (!phone) continue;
      // Never gate a teacher number: the app would then have no way back in.
      // 记一下"因为他是老师号而跳过"——单个入参时要把这个信号原样报回去，
      // 否则调用方分不清"被跳过了"和"写成功了"。
      if (isTeacherPhone(phone)) { skippedTeacher = true; continue; }
      const name = String(e.name || '').slice(0, 60);
      await db
        .prepare(`INSERT INTO removed_students (phone, name, removed_at) VALUES (?, ?, ?)
                  ON CONFLICT(phone) DO UPDATE SET name = excluded.name, removed_at = excluded.removed_at`)
        .bind(phone, name, now).run();
      // A removal invalidates any pending request from before it — the student
      // must apply again under this removal, not ride an old approval queue.
      await db
        .prepare("UPDATE join_requests SET status = 'denied', resolved_at = ? WHERE phone = ? AND status = 'pending'")
        .bind(now, phone).run();
      // v201：删掉的人同时从「已批准白名单」里摘掉，否则他重新登录时
      // status 还会报 approved:true，名单外的拦截就形同虚设。
      await db.prepare('DELETE FROM approved_phones WHERE phone = ?').bind(phone).run();
      count++;
    }
    // 单个入参时保持老响应形状（ok:true；老师号跳过时带上 skipped）。
    if (!Array.isArray(body.phones)) {
      if (!count) {
        if (skippedTeacher) return json({ ok: true, skipped: 'teacher_phone' });
        return json({ error: 'missing_phone' }, 400);
      }
      return json({ ok: true });
    }
    return json({ ok: true, count: count });
  }

  // -- student: apply to re-join --------------------------------------------
  if (path === '/api/class/join-request' && request.method === 'POST') {
    const body = await readJsonBody(request);
    if (!body) return json({ error: 'bad_json' }, 400);
    const phone = String(body.phone || '').trim();
    const name = String(body.name || '').slice(0, 60);
    if (!phone || !name) return json({ error: 'missing_fields' }, 400);
    const removed = await db
      .prepare('SELECT phone FROM removed_students WHERE phone = ?')
      .bind(phone).first();
    if (!removed) return json({ ok: true, notRemoved: true });
    const existing = await db
      .prepare("SELECT id FROM join_requests WHERE phone = ? AND status = 'pending'")
      .bind(phone).first();
    if (existing) return json({ ok: true, duplicate: true });
    await db
      .prepare("INSERT INTO join_requests (id, phone, name, status, created_at) VALUES (?, ?, ?, 'pending', ?)")
      .bind(crypto.randomUUID(), phone, name, new Date().toISOString()).run();
    return json({ ok: true });
  }

  // -- teacher: list pending applications -----------------------------------
  if (path === '/api/class/join-requests' && request.method === 'GET') {
    if (!isTeacher({ teacher: url.searchParams.get('teacher') })) {
      return json({ error: 'forbidden' }, 403);
    }
    const rows = await db
      .prepare("SELECT id, phone, name, status, created_at FROM join_requests WHERE status = 'pending' ORDER BY created_at ASC")
      .all();
    return json({ requests: (rows && rows.results) || [] });
  }

  // -- teacher: approve / deny ----------------------------------------------
  if (path === '/api/class/join-request/resolve' && request.method === 'POST') {
    const body = await readJsonBody(request);
    if (!body) return json({ error: 'bad_json' }, 400);
    if (!isTeacher(body)) return json({ error: 'forbidden' }, 403);
    const id = String(body.id || '').trim();
    const action = body.action === 'approve' ? 'approve' : 'deny';
    if (!id) return json({ error: 'missing_id' }, 400);
    const req = await db
      .prepare('SELECT id, phone FROM join_requests WHERE id = ?')
      .bind(id).first();
    if (!req) return json({ error: 'not_found' }, 404);
    await db
      .prepare('UPDATE join_requests SET status = ?, resolved_at = ? WHERE id = ?')
      .bind(action === 'approve' ? 'approved' : 'denied', new Date().toISOString(), id).run();
    if (action === 'approve') {
      // Lift the gate; the student re-registers on their next poll/login.
      await db
        .prepare('DELETE FROM removed_students WHERE phone = ?')
        .bind(req.phone).run();
    }
    return json({ ok: true, action: action });
  }

  // -- teacher: who is gated right now ---------------------------------------
  if (path === '/api/class/removed-list' && request.method === 'GET') {
    if (!isTeacher({ teacher: url.searchParams.get('teacher') })) {
      return json({ error: 'forbidden' }, 403);
    }
    const rows = await db
      .prepare('SELECT phone, name, removed_at FROM removed_students ORDER BY removed_at DESC')
      .all();
    return json({ removed: (rows && rows.results) || [] });
  }

  // -- teacher: wipe the whole removed list ----------------------------------
  // v236：老师 2026-11-27「被删过的号码在后台全部清除，这些号码和普通号码
  // 没什么两样」。和 unblock 不同——unblock 会把号码直接塞进白名单（下次
  // 不用同意就能进），这里只清空拦截记录，绝不写白名单。清掉后这些号码
  // 变回普通号码：再登录走「名单外 → 老师同意」那条正常通道。
  // 必须老师号 + 显式 POST，同步路径永远不许碰。
  if (path === '/api/class/removed-clear' && request.method === 'POST') {
    const body = await readJsonBody(request);
    if (!body) return json({ error: 'bad_json' }, 400);
    if (!isTeacher(body)) return json({ error: 'forbidden' }, 403);
    const before = await db.prepare('SELECT COUNT(*) AS n FROM removed_students').first();
    const n = Number(before && before.n) || 0;
    // 清掉全部被删记录；顺带作废这些号码悬着的重新入班申请，免得清完又从
    // 旧申请里冒出来。白名单(approved_phones) 一个字都不动。
    await db.prepare('DELETE FROM removed_students').run();
    await db.prepare("UPDATE join_requests SET status = 'denied', resolved_at = ? WHERE status = 'pending'")
      .bind(new Date().toISOString()).run();
    return json({ ok: true, cleared: n });
  }

  // -- teacher: lift the gate by hand ----------------------------------------
  // The student normally applies and the teacher approves. This is the short
  // cut for "I already know, let them in" — and it must stay an explicit
  // teacher click: nothing in the sync path is allowed to clear this table.
  if (path === '/api/class/unblock' && request.method === 'POST') {
    const body = await readJsonBody(request);
    if (!body) return json({ error: 'bad_json' }, 400);
    if (!isTeacher(body)) return json({ error: 'forbidden' }, 403);
    // One phone (the per-row button) or a batch (the teacher's 「全选 → 一键删除」).
    // Batched because the UI can hand us ~50 phones at once and 50 sequential
    // client round-trips on a phone is a 30-second spinner that loses its
    // connection halfway. Same two statements either way, so a batch cannot
    // diverge from the single-phone path.
    const list = Array.isArray(body.phones)
      ? body.phones.map(p => String(p || '').trim()).filter(Boolean).slice(0, 500)
      : [String(body.phone || '').trim()].filter(Boolean);
    if (!list.length) return json({ error: 'missing_phone' }, 400);
    const now = new Date().toISOString();
    for (const phone of list) {
      await db
        .prepare('DELETE FROM removed_students WHERE phone = ?')
        .bind(phone).run();
      // Any application they had open is moot the moment the teacher clears them.
      await db
        .prepare("UPDATE join_requests SET status = 'approved', resolved_at = ? WHERE phone = ? AND status = 'pending'")
        .bind(now, phone).run();
      // v201：老师点「解除拦截」= 明确开门，白名单也要同步，别让同一个人
      // 下一秒又被「名单外」这道新闸挡回去。
      await db.prepare(
        'INSERT OR IGNORE INTO approved_phones (phone, name, klass, updated_at) VALUES (?, ?, ?, ?)'
      ).bind(phone, '', '', now).run();
      await db.prepare(
        "UPDATE login_attempts SET status = 'approved', resolved_at = ?1 WHERE phone = ?2 AND status = 'pending'"
      ).bind(now, phone).run();
    }
    return json({ ok: true, count: list.length });
  }

  return json({ error: 'not_found' }, 404);
}

// ---------------------------------------------------------------------------
// /api/checkins/* — 打卡记录（D1）。
//
//   POST /api/checkins/report         student: 上报/更新一条当日打卡
//   GET  /api/checkins?class=...&week=...   读一个班某周的全部打卡
//   GET  /api/checkins?student_id=...&week=...  读一个学生某周的全部打卡
//
// 为什么要这张表：answers / checkins 以前只写在**各自手机的 localStorage**
// 里（CloudSync.up 的 payload 从来不带它们），所以孩子在自己手机上做完的
// 作业，家长在另一台设备上看到的是"未打卡 / 完成天数 0 / 全是叉"。
// 写进 D1 之后一台设备上报、所有设备可见。
//
// 上报路径不设鉴权（和 wrong-questions 同理）：它携带的是孩子自己那份
// 作业状态，没有任何密钥；加门禁只会把 bug 藏起来。读取路径要求**必须
// 指定 class 或 student_id**，不支持无条件全表扫，且**不返回手机号** ——
// 页面上本来就只展示"姓名 + 完成天数 + 正确率"，接口不该多给。
// ---------------------------------------------------------------------------
let checkinsTableReady = false;
async function ensureCheckinsTable(db) {
  if (checkinsTableReady) return;
  await db.prepare(
    `CREATE TABLE IF NOT EXISTS checkins (
       student_id    TEXT NOT NULL,
       student_name  TEXT,
       student_phone TEXT,
       student_class TEXT,
       week_idx      INTEGER NOT NULL DEFAULT 0,
       day_idx       INTEGER NOT NULL,
       done          INTEGER NOT NULL DEFAULT 0,
       completed     TEXT,
       answered      INTEGER NOT NULL DEFAULT 0,
       total         INTEGER NOT NULL DEFAULT 0,
       correct_rate  INTEGER NOT NULL DEFAULT 0,
       wrong_count   INTEGER NOT NULL DEFAULT 0,
       finish_time   TEXT,
       updated_at    TEXT NOT NULL,
       client_ver    INTEGER,
       PRIMARY KEY (student_id, week_idx, day_idx)
     )`
  ).run();
  // v161 之前建的表没有 client_ver 列 —— 补一列，老库平滑升级。
  try {
    await db.prepare('ALTER TABLE checkins ADD COLUMN client_ver INTEGER').run();
  } catch (e) { /* 列已存在就算了 */ }
  checkinsTableReady = true;
}

// v161：后台自己的「真实周号」尺子。
//
// 血的教训（2026-10-26 那周）：打卡数据虽然是存在 Cloudflare D1 后台，但
// 周号是**学生手机报上来的**。旧版本前端把「第 5 周」夹取成「第 4 周」，
// 报上来后台照单全收，把本周的打卡写进了上周的桶 —— 于是电脑、手机、
// 平板三个端各看各的版本，数据对不上。
// 根治原则：**客户端的话只能听一半**。周号、天数这种能由日期推导出来的
// 东西，后台必须自己再算一遍：报上来的不许超前（手机时钟错了也不行），
// 天数不许越界。往周报的历史补录是合法的，仍然放行。
//
// 题库锚点在 public/data.js：HOMEWORK_EPOCH = 2026-09-28（北京时间周一）。
// 服务器在 UTC，换算成 2026-09-27T16:00Z；中国没有夏令时，直接减 8 小时即可。
const CK_EPOCH_MS = Date.UTC(2026, 8, 27, 16, 0, 0);
function serverHomeworkWeek(nowMs) {
  const days = Math.floor((nowMs - CK_EPOCH_MS) / 864e5);
  const w = Math.floor(days / 7);
  return w < 0 ? 0 : w;
}

// 写入用：15 列（含 student_phone —— 要存下来，只是读的时候不返回；
// v161 起再加 client_ver —— 客户端版本号，出问题能追到是哪台旧设备）。
const CHECKIN_WRITE_COLS =
  'student_id, student_name, student_phone, student_class, week_idx, day_idx, done, ' +
  'completed, answered, total, correct_rate, wrong_count, finish_time, updated_at, client_ver';
const CHECKIN_WRITE_VALUES =
  '?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15';

// 读取用：14 列，**刻意不含 student_phone**。页面上本来就只展示"姓名 + 完成
// 情况"，接口不该多给。client_ver 给排查用（老师端不展示，但能看）。
const CHECKIN_COLS =
  'student_id, student_name, student_class, week_idx, day_idx, done, completed, ' +
  'answered, total, correct_rate, wrong_count, finish_time, updated_at, client_ver';

// ===========================================================================
// v263：打卡自愈 —— 后台拿“进度小账本”当第二只眼睛。
//
// 家长 2026-12-14：「打完卡总显示没打卡，上周五一样，昨天今天打卡了还是
// 显示没打卡」。线上查到真身：孩子端的答题账本（/api/progress/report）已经
// 收到 11/11 道答案，但 checkins 表里只留了 9/11 —— 最后两道题的打卡上报
// 在弱网里丢了，而前面几条上报已经把这一天的卡写成 partial。孩子端再打开
// App 也不一定会重报，老师端看到的就一直是“没打卡 / 做了一部分”。
//
// 铁律：只按**已经真实存在的答案**升级，绝不凭空造 done、不凑正确率。
// 账本里 [模块,题号,对错,...] 按模块+题号去重，与客户端 buildCheckin 同口径。
// 只在“账本比打卡记录更完整”时才 UPDATE，且只增不减（老快照压不回来）。
// 读取时也跑一次，所以历史（上周五、昨天）不需要孩子重新打开 App 就能修好。
// ===========================================================================
async function reconcileCheckinFromProgress(db, row) {
  try {
    await ensureSupportTables(db);
    const w = intOr(row.week_idx, 0), d = intOr(row.day_idx, -1);
    if (d < 0 || d > 6) return row;
    let p = null;
    try {
      p = await db.prepare(
        'SELECT answers_json FROM student_progress WHERE student_id = ?1 AND week_idx = ?2 AND day_idx = ?3'
      ).bind(String(row.student_id || ''), w, d).first();
    } catch (e) {}
    // 换手机 / 换浏览器会换编号，名字是稳定的第二把钥匙。
    if (!p && row.student_name) {
      try {
        p = await db.prepare(
          'SELECT answers_json FROM student_progress WHERE student_name = ?1 AND week_idx = ?2 AND day_idx = ?3 ORDER BY updated_at DESC'
        ).bind(String(row.student_name), w, d).first();
      } catch (e) {}
    }
    if (!p) return row;
    const seen = {};
    let total = 0, correct = 0;
    try {
      JSON.parse(p.answers_json || '[]').forEach(function (a) {
        if (!Array.isArray(a) || a.length < 2) return;
        const k = a[0] + ':' + a[1];
        if (seen[k]) return;
        seen[k] = true;
        total++;
        if (a[2]) correct++;
      });
    } catch (e) { return row; }
    if (!total) return row;

    const oldAnswered = intOr(row.answered, 0);
    const oldDone = !!row.done;
    const needTotal = intOr(row.total, 0);
    const set = {};
    const args = [];
    if (total > oldAnswered) {
      set.answered = 'answered = ?' + (args.length + 1); args.push(total);
      set.correct_rate = 'correct_rate = ?' + (args.length + 1); args.push(Math.round(correct / total * 100));
      set.wrong_count = 'wrong_count = ?' + (args.length + 1); args.push(total - correct);
      row.answered = total;
      row.correct_rate = Math.round(correct / total * 100);
      row.wrong_count = total - correct;
    }
    // 题数未知时不能用“答满”推完成；题数已知才升 done（与 buildCheckin 同口径）。
    if (!oldDone && needTotal > 0 && total >= needTotal) {
      set.done = 'done = 1';
      set.completed = "'full'";
      row.done = true;
      row.completed = 'full';
    }
    if (!Object.keys(set).length) return row;
    args.push(String(row.student_id || ''), w, d);
    await db.prepare(
      'UPDATE checkins SET ' + Object.keys(set).map(k => set[k]).join(', ')
      + ' WHERE student_id = ?' + (args.length - 2)
      + ' AND week_idx = ?' + (args.length - 1) + ' AND day_idx = ?' + args.length
    ).bind(...args).run();
    return row;
  } catch (e) {
    return row;   // 自愈失败绝不影响打卡读取
  }
}

function intOr(v, dflt) {
  const n = parseInt(v, 10);
  return Number.isFinite(n) && n >= 0 ? n : dflt;
}

async function checkinsApi(request, url, env) {
  const db = env.DB;
  if (!db) return json({ error: 'no_db' }, 500);
  const path = url.pathname;

  // -- student: report / update today's check-in -----------------------------
  if (path === '/api/checkins/report' && request.method === 'POST') {
    const body = await readJsonBody(request);
    if (!body) return json({ error: 'bad_json' }, 400);
    const studentId = String(body.student_id || '').trim().slice(0, 80);
    if (!studentId) return json({ error: 'missing_student_id' }, 400);
    const dayIdx = intOr(body.day_idx, -1);
    if (dayIdx < 0 || dayIdx > 6) return json({ error: 'bad_day_idx' }, 400);
    // v161：周号以**后台的钟**为准，客户端报上来的只做参考。
    //   ・报了未来的周（手机时钟错了 / 前端算错）→ 一律按本周收
    //   ・往周报的历史补录合法，照收
    const nowMs = Date.now();
    const serverWeek = serverHomeworkWeek(nowMs);
    let weekIdx = intOr(body.week_idx, 0);
    if (weekIdx < 0) weekIdx = 0;
    if (weekIdx > serverWeek) weekIdx = serverWeek;
    const clientVer = intOr(body.client_ver, 0);

    const done = body.done ? 1 : 0;
    const answered = intOr(body.answered, 0);
    const total = intOr(body.total, 0);
    const correctRate = Math.min(100, intOr(body.correct_rate, 0));
    const wrongCount = intOr(body.wrong_count, 0);
    const finishTime = body.finish_time ? String(body.finish_time).slice(0, 8) : null;
    const now = new Date().toISOString();

    try {
      await ensureCheckinsTable(db);
      // 打卡是"做到哪算哪"的累积状态，重复上报要覆盖而不是追加。
      // 但**只增不减**：一台设备本地被清过、或家长手机上的旧快照上报，
      // 都不能把已经攒出来的"已打卡"抹回"未打卡"。
      //   ・done / answered / total 取两者较大值
      //   ・正确率与错题数取"答题数更多"的那一份（更完整的那次）
      await db.prepare(
        `INSERT INTO checkins (${CHECKIN_WRITE_COLS})
         VALUES (${CHECKIN_WRITE_VALUES})
         ON CONFLICT(student_id, week_idx, day_idx) DO UPDATE SET
           student_name  = COALESCE(excluded.student_name, checkins.student_name),
           student_phone = COALESCE(excluded.student_phone, checkins.student_phone),
           student_class = COALESCE(excluded.student_class, checkins.student_class),
           done          = MAX(checkins.done, excluded.done),
           completed     = CASE WHEN MAX(checkins.done, excluded.done) = 1
                                THEN 'full' ELSE excluded.completed END,
           answered      = MAX(checkins.answered, excluded.answered),
           total         = MAX(checkins.total, excluded.total),
           correct_rate  = CASE WHEN excluded.answered >= checkins.answered
                                THEN excluded.correct_rate ELSE checkins.correct_rate END,
           wrong_count   = CASE WHEN excluded.answered >= checkins.answered
                                THEN excluded.wrong_count ELSE checkins.wrong_count END,
           finish_time   = CASE WHEN excluded.answered >= checkins.answered
                                THEN COALESCE(excluded.finish_time, checkins.finish_time)
                                ELSE checkins.finish_time END,
           updated_at    = excluded.updated_at`
      ).bind(
        studentId,
        String(body.student_name || '').slice(0, 60) || null,
        String(body.student_phone || '').trim().slice(0, 20) || null,
        String(body.student_class || '').slice(0, 60) || null,
        weekIdx, dayIdx, done,
        done ? 'full' : 'partial',
        answered, total, correctRate, wrongCount, finishTime, now,
        clientVer || null,
      ).run();
      return json({ ok: true, count: 1 });
    } catch (e) {
      return json({ error: 'db_error', detail: String(e && e.message || e) }, 500);
    }
  }

  // -- read: one class (or one student) for one week -------------------------
  if (path === '/api/checkins' && request.method === 'GET') {
    const cls = url.searchParams.get('class');
    const sid = url.searchParams.get('student_id');
    if (!cls && !sid) return json({ error: 'missing_filter' }, 400);
    const weekIdx = parseInt(url.searchParams.get('week'), 10);
    const week = Number.isFinite(weekIdx) ? weekIdx : 0;
    try {
      await ensureCheckinsTable(db);
      const r = sid
        ? await db.prepare(
            `SELECT ${CHECKIN_COLS} FROM checkins
             WHERE student_id = ?1 AND week_idx = ?2
             ORDER BY day_idx`
          ).bind(sid, week).all()
        : await db.prepare(
            `SELECT ${CHECKIN_COLS} FROM checkins
             WHERE student_class = ?1 AND week_idx = ?2
             ORDER BY student_name, day_idx`
          ).bind(cls, week).all();
      // v263：读出来的每一行都先跟进度账本对一次账（只升级不降级）。
      // 这样上周五 / 昨天 / 今天丢过上报的卡，在老师一刷新时就自己好了，
      // 不用再等孩子打开 App 重报。
      const fresh = [];
      for (const row of ((r && r.results) || [])) {
        fresh.push(await reconcileCheckinFromProgress(db, row));
      }
      const rows = fresh.map(function (row) {
        return {
          student_id: row.student_id,
          student_name: row.student_name,
          student_class: row.student_class,
          week_idx: row.week_idx,
          day_idx: row.day_idx,
          done: !!row.done,
          completed: row.completed,
          answered: row.answered,
          total: row.total,
          correct_rate: row.correct_rate,
          wrong_count: row.wrong_count,
          finish_time: row.finish_time,
          updated_at: row.updated_at,
          client_ver: row.client_ver == null ? 0 : row.client_ver,
        };
      });
      return json({ rows: rows, count: rows.length, week: week });
    } catch (e) {
      return json({ error: 'db_error', detail: String(e && e.message || e) }, 500);
    }
  }

  return json({ error: 'not_found' }, 404);
}

// ---------------------------------------------------------------------------
// /api/game-scores/* — 单词星球全班实时积分榜（v195）。
//
//   POST /api/game-scores/report  每轮结算后上报「这一轮赢了多少钱」
//   GET  /api/game-scores         读全班榜（?class= 可选，不传就是全员）
//
// 为什么上报的是「增量」而不是「本机总分」：家长要的是「这个手机上有、
// 那个手机上没有」彻底消失。孩子可能在平板和手机上都玩过，两台设备各存
// 各的累计分，谁后上报谁就把对方抹掉。后台只做加法 —— 每台设备报自己
// 那一轮赢了十分，云端加起来就是真实总分，换设备、清缓存都不会丢。
//
// 「今天」以**后台的钟**为准（北京时间），不采信手机报上来的日期判断：
// 手机时钟错了、时区不同，榜单上的今日分也不能各看各的。
// ---------------------------------------------------------------------------
let gameScoresTableReady = false;
async function ensureGameScoresTable(db) {
  if (gameScoresTableReady) return;
  await db.prepare(
    `CREATE TABLE IF NOT EXISTS game_scores (
       student_id    TEXT PRIMARY KEY,
       student_name  TEXT,
       student_class TEXT,
       total         INTEGER NOT NULL DEFAULT 0,
       best          INTEGER NOT NULL DEFAULT 0,
       rounds        INTEGER NOT NULL DEFAULT 0,
       today_score   INTEGER NOT NULL DEFAULT 0,
       day           TEXT,
       updated_at    TEXT NOT NULL,
       client_ver    INTEGER
     )`
  ).run();
  // v197：云端班级名册。game_scores 只有「玩过」的孩子才有行，光读它，
  // 没玩过的同学在榜上就凭空消失了。家长要的是全班每人一行，没玩就是 0 分。
  // 名册存在后台（不是各自手机），所以每台设备拉到的是同一份名单。
  await db.prepare(
    `CREATE TABLE IF NOT EXISTS game_roster (
       student_id    TEXT PRIMARY KEY,
       student_name  TEXT,
       student_class TEXT,
       active        INTEGER NOT NULL DEFAULT 1,
       updated_at    TEXT NOT NULL
     )`
  ).run();
  gameScoresTableReady = true;
}

/**
 * 组一张「全班都在」的榜：名册里每个人必有一行，玩过的挂上积分，
 * 没玩过的是 0 分；积分表里历史遗留、名册里查无此人的行也不丢。
 * v200：同一个孩子可能在报名 / 换设备时留下好几个编号，姓名一模一样。
 * 按编号去重会让他出现两次（老师看到 14 人，其实只有 9 个孩子），
 * 所以同名的几行合并成一人：积分相加、最高单轮取最大、轮数相加。
 * 按 class 过滤（不传就是全员），最后按总分降序、同分按姓名稳定排序。
 */
function boardNameKey(name) {
  return String(name || '').toLowerCase().replace(/[\s\u3000]+/g, '');
}

async function buildBoardRows(db, cls, serverDay) {
  await ensureGameScoresTable(db);
  const rosterR = await db.prepare(
    `SELECT r.student_id, r.student_name, r.student_class,
            COALESCE(g.total, 0)       AS total,
            COALESCE(g.best, 0)        AS best,
            COALESCE(g.rounds, 0)      AS rounds,
            COALESCE(g.today_score, 0) AS today_score,
            g.day                      AS day,
            COALESCE(g.updated_at, '') AS updated_at,
            r.active                   AS active
     FROM game_roster r
     LEFT JOIN game_scores g ON g.student_id = r.student_id
     ORDER BY total DESC, updated_at ASC`
  ).all();
  // 老版本 / 换过编号的设备可能只在积分表里留过名，名册里没有 —— 补进来。
  const orphanR = await db.prepare(
    `SELECT g.student_id, g.student_name, g.student_class,
            g.total, g.best, g.rounds, g.today_score, g.day,
            COALESCE(g.updated_at, '') AS updated_at
     FROM game_scores g
     WHERE NOT EXISTS (SELECT 1 FROM game_roster r WHERE r.student_id = g.student_id)
     ORDER BY total DESC, updated_at ASC`
  ).all();
  const seen = Object.create(null);
  const raw = [];
  function push(row, active) {
    const sid = String(row.student_id || '').slice(0, 80);
    if (!sid || seen[sid]) return;
    seen[sid] = 1;
    // v201：名册里被标记下线的人不再出现，**但他若还带着分数，绝不能整行
    // 丢掉**。v197/v200 预热权威名册时把「有分的老编号」标成 active=0，
    // 这一行直接 return 就让攒下的分数从榜上凭空消失（老师看到 york 从
    // 第一名 80 分变成全班 0 分、一个名次都没有）。分数优先于下线标记。
    const hasPoints = (Number(row.total) || 0) > 0 || (Number(row.rounds) || 0) > 0;
    if (active === 0 && !hasPoints) return;
    const klass = String(row.student_class || '').slice(0, 60);
    // 老上报可能没带班级字段；别因为班级为空就把有分的一行过滤掉。
    if (cls && klass && klass !== cls) return;
    raw.push({
      student_id: sid,
      student_name: String(row.student_name || '').slice(0, 60),
      student_class: klass,
      total: Math.max(0, Number(row.total) || 0),
      best: Math.max(0, Number(row.best) || 0),
      rounds: Math.max(0, Number(row.rounds) || 0),
      today_score: row.day === serverDay ? Math.max(0, Number(row.today_score) || 0) : 0,
      updated_at: row.updated_at || '',
      played: (Number(row.rounds) || 0) > 0 || (Number(row.total) || 0) > 0,
    });
  }
  ((rosterR && rosterR.results) || []).forEach(function (r) { push(r, r.active); });
  ((orphanR && orphanR.results) || []).forEach(function (r) { push(r, 1); });
  // 先按分数降序：同名合并后留下的那个编号，应该是「有分」的账号，
  // 否则孩子在本机按编号认领自己时会认到那条 0 分的重复行。
  raw.sort(function (a, b) {
    if (b.total !== a.total) return b.total - a.total;
    return a.student_id < b.student_id ? -1 : (a.student_id > b.student_id ? 1 : 0);
  });
  const byName = Object.create(null);
  const rows = [];
  raw.forEach(function (item) {
    const key = boardNameKey(item.student_name);
    if (!key) { rows.push(item); return; }   // 没名字的脏行不做合并
    const prev = byName[key];
    if (!prev) { byName[key] = item; rows.push(item); return; }
    // 多个注册编号 = 同一个孩子，分数不能丢，全部并到这一行。
    prev.total += item.total;
    prev.best = Math.max(prev.best, item.best);
    prev.rounds += item.rounds;
    prev.today_score += item.today_score;
    prev.played = prev.played || item.played;
    if (item.updated_at > prev.updated_at) prev.updated_at = item.updated_at;
    if (String(item.student_name || '').length > String(prev.student_name || '').length) {
      prev.student_name = item.student_name;
    }
  });
  rows.sort(function (a, b) {
    if (b.total !== a.total) return b.total - a.total;
    if (!!a.updated_at !== !!b.updated_at) return a.updated_at ? -1 : 1;
    if (a.updated_at !== b.updated_at) return a.updated_at < b.updated_at ? -1 : 1;
    // 不用 localeCompare：老 Workers 运行时的 Intl 数据集不一定齐。
    const an = a.student_name || '', bn = b.student_name || '';
    return an < bn ? -1 : (an > bn ? 1 : 0);
  });
  return rows.slice(0, 300);
}

function serverBeijingDay(nowMs) {
  return new Date(nowMs + 8 * 3600e3).toISOString().slice(0, 10);
}

async function gameScoresApi(request, url, env) {
  const db = env.DB;
  if (!db) return json({ error: 'no_db' }, 500);
  const path = url.pathname;
  const nowMs = Date.now();
  const serverDay = serverBeijingDay(nowMs);
  const now = new Date(nowMs).toISOString();

  // -- 上报一轮结算 --------------------------------------------------------
  if (path === '/api/game-scores/report' && request.method === 'POST') {
    const body = await readJsonBody(request);
    if (!body) return json({ error: 'bad_json' }, 400);
    const sid = String(body.student_id || '').trim().slice(0, 80);
    if (!sid) return json({ error: 'missing_student_id' }, 400);
    // 一轮最多 3 分钟，正常一轮几百分；给到 100000 只是防脏数据把榜撑爆。
    const delta = Math.min(100000, Math.max(0, intOr(body.delta, 0)));
    const best = Math.min(100000, Math.max(0, intOr(body.best, 0)));
    const rounds = Math.min(100, Math.max(0, intOr(body.rounds, 0)));
    const todayDelta = Math.min(100000, Math.max(0, intOr(body.today_delta, delta)));
    const day = /^\d{4}-\d{2}-\d{2}$/.test(String(body.day || ''))
      ? String(body.day).slice(0, 10) : serverDay;
    const name = String(body.student_name || '').trim().slice(0, 60) || null;
    const klass = String(body.student_class || '').trim().slice(0, 60) || null;
    const ver = intOr(body.client_ver, 0);
    if (delta === 0 && rounds === 0) return json({ ok: true, count: 0 });

    try {
      await ensureGameScoresTable(db);
      await db.prepare(
        `INSERT INTO game_scores
           (student_id, student_name, student_class, total, best, rounds,
            today_score, day, updated_at, client_ver)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)
         ON CONFLICT(student_id) DO UPDATE SET
           student_name  = COALESCE(excluded.student_name,  game_scores.student_name),
           student_class = COALESCE(excluded.student_class, game_scores.student_class),
           total         = game_scores.total + excluded.total,
           best          = MAX(game_scores.best, excluded.best),
           rounds        = game_scores.rounds + excluded.rounds,
           today_score   = CASE
             WHEN excluded.day > game_scores.day THEN excluded.today_score
             WHEN excluded.day = game_scores.day THEN game_scores.today_score + excluded.today_score
             ELSE game_scores.today_score END,
           day           = CASE WHEN excluded.day > game_scores.day THEN excluded.day
                                ELSE game_scores.day END,
           updated_at    = excluded.updated_at,
           client_ver    = excluded.client_ver`
      ).bind(sid, name, klass, delta, best, rounds, todayDelta, day, now, ver).run();
      return json({ ok: true, count: 1, server_day: serverDay });
    } catch (e) {
      return json({ error: 'db_error', detail: String(e && e.message || e) }, 500);
    }
  }

  // -- v197：带名册读榜（一次往返同时完成「登记全班」+「取完整榜」） ------
  // 设备把自己同步到的本班名册带上来，后台留一份共享名单。这样哪怕某台手机
  // 还没同步名册、或者这个孩子从没玩过游戏，榜上也有他的一行（0 分）。
  // 只有老师端（authoritative）才做整班覆盖，孩子端只补不删，避免某台设备
  // 名册没同步全就把别的同学从云端名单里抹掉。
  if (path === '/api/game-scores/board' && request.method === 'POST') {
    const body = await readJsonBody(request);
    if (!body) return json({ error: 'bad_json' }, 400);
    const cls = String(body.class || '').trim().slice(0, 60);
    const list = Array.isArray(body.roster) ? body.roster.slice(0, 300) : [];
    try {
      await ensureGameScoresTable(db);
      const incoming = [];
      for (let i = 0; i < list.length; i++) {
        const s = list[i] || {};
        const sid = String(s.id || '').trim().slice(0, 80);
        if (!sid) continue;
        incoming.push({
          sid: sid,
          name: String(s.name || '').trim().slice(0, 60) || null,
          klass: String(s.class || cls || '').trim().slice(0, 60) || null
        });
      }
      // 10 秒就拉一次榜，绝不能每次都把整份名册重写一遍（D1 写额度会烧光）。
      // 先读回来比一比，只写「新增 / 改名 / 换班 / 重新激活」的那几行；
      // 名单没变时这一趟是纯读。
      if (incoming.length) {
        const existR = await db.prepare(
          'SELECT student_id, student_name, student_class, active FROM game_roster'
        ).all();
        const have = Object.create(null);
        ((existR && existR.results) || []).forEach(function (r) { have[r.student_id] = r; });
        const ids = Object.create(null);
        incoming.forEach(function (s) { ids[s.sid] = 1; });
        for (let j = 0; j < incoming.length; j++) {
          const s = incoming[j], old = have[s.sid];
          if (old && old.active === 1 &&
              (old.student_name || '') === (s.name || '') &&
              (old.student_class || '') === (s.klass || '')) continue;
          await db.prepare(
            `INSERT INTO game_roster
               (student_id, student_name, student_class, active, updated_at)
             VALUES (?1, ?2, ?3, 1, ?4)
             ON CONFLICT(student_id) DO UPDATE SET
               student_name  = COALESCE(excluded.student_name, game_roster.student_name),
               student_class = COALESCE(excluded.student_class, game_roster.student_class),
               active        = 1,
               updated_at    = excluded.updated_at`
          ).bind(s.sid, s.name, s.klass, now).run();
        }
        // 只有老师端才做「整班下线」：孩子端名册可能还没同步全，
        // 让它去删别人会把同学从云端名单里抹掉。
        if (body.authoritative && cls) {
          for (let k = 0; k < ((existR && existR.results) || []).length; k++) {
            const r = existR.results[k];
            if (r.active === 1 && (r.student_class || '') === cls && !ids[r.student_id]) {
              await db.prepare(
                'UPDATE game_roster SET active = 0, updated_at = ?1 WHERE student_id = ?2'
              ).bind(now, r.student_id).run();
            }
          }
        }
      }
      const rows = await buildBoardRows(db, cls, serverDay);
      return json({ rows: rows, count: rows.length,
                    roster_count: list.length,
                    server_day: serverDay, server_time: now });
    } catch (e) {
      return json({ error: 'db_error', detail: String(e && e.message || e) }, 500);
    }
  }

  // -- 读全班榜（v195/v196 老客户端也走这里，同样返回「全班都在」的榜） ---
  if (path === '/api/game-scores' && request.method === 'GET') {
    const cls = (url.searchParams.get('class') || '').trim().slice(0, 60);
    try {
      const rows = await buildBoardRows(db, cls, serverDay);
      // v201：只读体检口。榜上分数莫名归零时，用它看 D1 里到底有没有那笔分、
      // 名册是不是把有分的账号标成下线了。不带 diag 参数时响应形状不变。
      let diag = null;
      if (url.searchParams.get('diag') === '1') {
        const sR = await db.prepare(
          'SELECT student_id, student_name, student_class, total, rounds, day, updated_at FROM game_scores ORDER BY total DESC LIMIT 100'
        ).all();
        const rR = await db.prepare(
          'SELECT student_id, student_name, student_class, active FROM game_roster ORDER BY active DESC, student_name LIMIT 300'
        ).all();
        diag = { scores: (sR && sR.results) || [], roster: (rR && rR.results) || [] };
      }
      return json({ rows: rows, count: rows.length,
                    server_day: serverDay, server_time: now,
                    ...(diag ? { diag: diag } : {}) });
    } catch (e) {
      return json({ error: 'db_error', detail: String(e && e.message || e) }, 500);
    }
  }

  return json({ error: 'not_found' }, 404);
}

// ---------------------------------------------------------------------------
// /api/wrong-questions/* — per-student wrong-answer archive (D1).
//
//   POST /api/wrong-questions/report   student: record a wrong answer
//   GET  /api/wrong-questions          teacher: list every row (or by student)
//   GET  /api/wrong-questions/by-student?student_id=...
//                                     teacher: list one student
//   DELETE /api/wrong-questions/by-student?student_id=...
//                                     teacher: clear one student's archive
//
// /api/device/* — 学生设备档案（v208）。
//
//   POST /api/device/report          孩子登录后静默上报一次机型 / 浏览器
//   GET  /api/device/list?teacher=   老师端读全班设备
//
// 同一台设备每次开屏都会报，但 UA / 机型 / 浏览器没变且 24 小时内报过就
// 不写库 —— 名单 9 个人、一天开十几次，不省这一下会白烧 D1 写额度。
// 读接口只认老师号；上报接口不设限，因为设备信息本来就是孩子自己那台
// 手机给的，拦了只会让档案缺行。
// ---------------------------------------------------------------------------
let deviceTableReady = false;
async function ensureDeviceTable(db) {
  if (deviceTableReady) return;
  await db.prepare(
    `CREATE TABLE IF NOT EXISTS student_devices (
       student_id    TEXT PRIMARY KEY,
       student_name  TEXT,
       student_class TEXT,
       phone         TEXT,
       brand         TEXT,
       model         TEXT,
       model_label   TEXT,
       os            TEXT,
       browser       TEXT,
       browser_ver   TEXT,
       is_stock      INTEGER NOT NULL DEFAULT -1,
       stock_text    TEXT,
       screen        TEXT,
       dpr           TEXT,
       standalone    INTEGER,
       touch         INTEGER,
       ua            TEXT,
       client_ver    INTEGER,
       updated_at    TEXT NOT NULL
     )`
  ).run();
  deviceTableReady = true;
}

async function deviceApi(request, url, env) {
  const db = env.DB;
  if (!db) return json({ error: 'no_db' }, 500);
  const path = url.pathname;
  const clean = (v, n) => String(v == null ? '' : v).trim().slice(0, n || 120);
  const now = new Date().toISOString();

  if (path === '/api/device/report' && request.method === 'POST') {
    const b = await readJsonBody(request);
    if (!b) return json({ error: 'bad_json' }, 400);
    const sid = clean(b.student_id, 80);
    if (!sid) return json({ error: 'missing_student_id' }, 400);
    await ensureDeviceTable(db);
    const v = {
      name: clean(b.student_name, 60),
      klass: clean(b.student_class, 60),
      phone: clean(b.phone, 30),
      brand: clean(b.brand, 30),
      model: clean(b.model, 60),
      modelLabel: clean(b.model_label, 90),
      os: clean(b.os, 40),
      browser: clean(b.browser, 40),
      browserVer: clean(b.browser_ver, 20),
      stock: (Number(b.is_stock) === 1 ? 1 : (Number(b.is_stock) === 0 ? 0 : -1)),
      stockText: clean(b.stock_text, 30),
      screen: clean(b.screen, 30),
      dpr: clean(b.dpr, 10),
      standalone: intOr(b.standalone, 0),
      touch: intOr(b.touch, 0),
      ua: clean(b.ua, 400),
      ver: intOr(b.client_ver, 0),
    };

    // 内容没变就别写：一天之内同一台手机反复开屏不该产生十几次写入。
    // v235：去重必须把 standalone 也算进去 —— 孩子先在浏览器里打开（0），
    // 之后「添加到桌面」再从桌面图标进（1），ua/机型/浏览器全没变，旧逻辑
    // 会当成"没变化"直接跳过，导致"已添加桌面"永远存不进去（Yunus 就是这样
    // 丢的）。standalone 一变就必须落库，哪怕其它字段一字未动。
    const prev = await db.prepare(
      'SELECT ua, model, browser, is_stock, standalone, updated_at FROM student_devices WHERE student_id = ?1'
    ).bind(sid).first();
    if (prev && prev.ua === v.ua && prev.model === v.model && prev.browser === v.browser
        && Number(prev.is_stock) === v.stock
        && Number(prev.standalone || 0) === v.standalone
        && (Date.now() - Date.parse(prev.updated_at || '')) < 86400000) {
      return json({ ok: true, unchanged: true });
    }

    await db.prepare(
      `INSERT INTO student_devices
         (student_id, student_name, student_class, phone, brand, model, model_label,
          os, browser, browser_ver, is_stock, stock_text, screen, dpr,
          standalone, touch, ua, client_ver, updated_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14,
               ?15, ?16, ?17, ?18, ?19)
       ON CONFLICT(student_id) DO UPDATE SET
         student_name  = excluded.student_name,
         student_class = excluded.student_class,
         phone         = excluded.phone,
         brand         = excluded.brand,
         model         = excluded.model,
         model_label   = excluded.model_label,
         os            = excluded.os,
         browser       = excluded.browser,
         browser_ver   = excluded.browser_ver,
         is_stock      = excluded.is_stock,
         stock_text    = excluded.stock_text,
         screen        = excluded.screen,
         dpr           = excluded.dpr,
         standalone    = excluded.standalone,
         touch         = excluded.touch,
         ua            = excluded.ua,
         client_ver    = excluded.client_ver,
         updated_at    = excluded.updated_at`
    ).bind(
      sid, v.name, v.klass, v.phone, v.brand, v.model, v.modelLabel,
      v.os, v.browser, v.browserVer, v.stock, v.stockText, v.screen, v.dpr,
      v.standalone, v.touch, v.ua, v.ver, now
    ).run();
    return json({ ok: true });
  }

  if (path === '/api/device/list' && request.method === 'GET') {
    if (!isTeacherPhone(url.searchParams.get('teacher'))) {
      return json({ error: 'forbidden' }, 403);
    }
    await ensureDeviceTable(db);
    const rows = await db.prepare(
      'SELECT * FROM student_devices ORDER BY student_class, student_name'
    ).all();
    return json({ devices: (rows && rows.results) || [] });
  }

  return json({ error: 'not_found' }, 404);
}

// ===========================================================================
// v244 — 出错留痕 / 老师判过 / 跨设备进度
//
// 家长 2026-12-02 的三件事：
//   1. Matt / York / Harvey 这几台设备总卡住、没声音、读不了，修的时候要有
//      「哪个学生、哪台设备、哪道题、什么错」的依据；
//   2. 同一题失败几次后自动放行，别让孩子死等；
//   3. 老师手机上直接判过，不用再开电脑改。
// 同一条消息里还加了第四件：换手机 / 换浏览器 / 页面划走再回来，要停在
// 真正做到的那一题。位置以前只在 localStorage，所以这里把「踏实的进度」
// 也写进 D1 —— 用手机号做锚，名单 id 换了也认得出来。
//
// 上报接口不设鉴权（跟打卡、设备档案一样：数据本来就是孩子自己的）；
// 老师读 / 判过的接口一律查 isTeacherPhone。
// ===========================================================================
let supportTablesReady = false;
async function ensureSupportTables(db) {
  if (supportTablesReady) return;
  await db.prepare(
    `CREATE TABLE IF NOT EXISTS student_issues (
       id            TEXT PRIMARY KEY,
       student_id    TEXT,
       student_name  TEXT,
       student_class TEXT,
       phone         TEXT,
       device_label  TEXT,
       device_id     TEXT,
       week_idx      INTEGER NOT NULL DEFAULT 0,
       day_idx       INTEGER NOT NULL DEFAULT -1,
       module_idx    INTEGER NOT NULL DEFAULT -1,
       q_idx         INTEGER NOT NULL DEFAULT -1,
       step_idx      INTEGER NOT NULL DEFAULT -1,
       step_kind     TEXT,
       question      TEXT,
       issue_type    TEXT NOT NULL,
       detail        TEXT,
       client_ver    INTEGER NOT NULL DEFAULT 0,
       ua            TEXT,
       status        TEXT NOT NULL DEFAULT 'open',
       resolution    TEXT,
       teacher       TEXT,
       occurrences   INTEGER NOT NULL DEFAULT 1,
       created_at    TEXT NOT NULL,
       resolved_at   TEXT,
       -- v247：异常发生当下的「现场」。summary 是给老师看的一句话说明，
       -- shot 是自动画出来的现场卡（jpeg base64），snapshot 是现场结构化数据，
       -- pushed 标记这条有没有广播过。
       summary       TEXT,
       shot          TEXT,
       snapshot      TEXT,
       pushed        INTEGER NOT NULL DEFAULT 0
     )`
  ).run();
  await db.prepare(
    `CREATE TABLE IF NOT EXISTS manual_passes (
       id            TEXT PRIMARY KEY,
       phone         TEXT NOT NULL,
       student_id    TEXT,
       student_name  TEXT,
       week_idx      INTEGER NOT NULL DEFAULT 0,
       day_idx       INTEGER NOT NULL,
       module_idx    INTEGER NOT NULL DEFAULT -1,
       q_idx         INTEGER NOT NULL DEFAULT -1,
       step_idx      INTEGER NOT NULL DEFAULT -1,
       step_kind     TEXT,
       question      TEXT,
       score         INTEGER NOT NULL DEFAULT 60,
       note          TEXT,
       teacher       TEXT,
       status        TEXT NOT NULL DEFAULT 'approved',
       created_at    TEXT NOT NULL,
       UNIQUE(phone, week_idx, day_idx, module_idx, q_idx, step_kind)
     )`
  ).run();
  await db.prepare(
    `CREATE TABLE IF NOT EXISTS student_progress (
       phone         TEXT NOT NULL,
       student_id    TEXT,
       student_name  TEXT,
       student_class TEXT,
       week_idx      INTEGER NOT NULL,
       day_idx       INTEGER NOT NULL,
       step_idx      INTEGER NOT NULL DEFAULT 0,
       -- v255：跨设备/跨周「到过的最靠后一题」。只增不减，任何设备都不能
       -- 把孩子拉回前面；换周/名单同步换了 student_id 也照样认得出来。
       max_step_idx  INTEGER NOT NULL DEFAULT 0,
       answers_json  TEXT NOT NULL DEFAULT '[]',
       reads_json    TEXT NOT NULL DEFAULT '[]',
       client_ver    INTEGER NOT NULL DEFAULT 0,
       updated_at    TEXT NOT NULL,
       PRIMARY KEY (phone, week_idx, day_idx)
     )`
  ).run();
  await db.prepare('CREATE INDEX IF NOT EXISTS idx_issues_status ON student_issues(status, created_at)').run();
  await db.prepare('CREATE INDEX IF NOT EXISTS idx_issues_phone ON student_issues(phone)').run();
  await db.prepare('CREATE INDEX IF NOT EXISTS idx_manual_pass_phone ON manual_passes(phone)').run();
  // v247：线上是老库（CREATE TABLE IF NOT EXISTS 不会补列），逐列幂等补。
  // SQLite 不支持一次 ADD 多列，且重复 ADD 会抛错 —— 一律吞掉，判空靠读时兜底。
  const addCols = [
    'ALTER TABLE student_issues ADD COLUMN summary TEXT',
    'ALTER TABLE student_issues ADD COLUMN shot TEXT',
    'ALTER TABLE student_issues ADD COLUMN snapshot TEXT',
    'ALTER TABLE student_issues ADD COLUMN pushed INTEGER NOT NULL DEFAULT 0',
    'ALTER TABLE student_progress ADD COLUMN max_step_idx INTEGER NOT NULL DEFAULT 0',
  ];
  for (const sql of addCols) { try { await db.prepare(sql).run(); } catch (e) {} }
  // 老库补列后，历史行没有水位：拿现有 step_idx 回填一次（幂等）。
  try {
    await db.prepare(
      'UPDATE student_progress SET max_step_idx = step_idx WHERE max_step_idx < step_idx'
    ).run();
  } catch (e) {}
  await db.prepare(
    `CREATE TABLE IF NOT EXISTS push_subscriptions (
       endpoint   TEXT PRIMARY KEY,
       teacher    TEXT NOT NULL,
       p256dh     TEXT,
       auth       TEXT,
       ua         TEXT,
       created_at TEXT NOT NULL
     )`
  ).run();
  await db.prepare(
    `CREATE TABLE IF NOT EXISTS alert_state (
       teacher   TEXT PRIMARY KEY,
       seen_at   TEXT NOT NULL,
       updated_at TEXT NOT NULL
     )`
  ).run();
  // v248：推送全链路留痕。老师点「开启实时提醒 / 发测试通知」走到哪一步、
  // 服务器广播结果如何，都记在这里，远程 curl 一次就能定位「没反应」。
  await db.prepare(
    `CREATE TABLE IF NOT EXISTS push_log (
       id     INTEGER PRIMARY KEY AUTOINCREMENT,
       at     TEXT NOT NULL,
       step   TEXT NOT NULL,
       detail TEXT
     )`
  ).run();
  supportTablesReady = true;
}

function supportId() {
  try { return String(crypto.randomUUID()); }
  catch (e) { return 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10); }
}

// 把两份「[模块, 题号, ...]」小账本合并，按模块+题号去重。
// 学生一台设备离线做过的题，不能被另一台设备空账本覆盖掉。
function mergeLedger(oldJson, incoming, cap) {
  const seen = {};
  const rows = [];
  const take = (v) => {
    if (!Array.isArray(v) || v.length < 2) return;
    const k = v[0] + ':' + v[1];
    if (seen[k]) return;
    seen[k] = true;
    rows.push(v.slice(0, 6));
  };
  try { JSON.parse(oldJson || '[]').forEach(take); } catch (e) {}
  (Array.isArray(incoming) ? incoming : []).slice(0, cap).forEach(take);
  return JSON.stringify(rows.slice(-cap));
}

async function issuesApi(request, url, env, ctx) {
  const db = env.DB;
  if (!db) return json({ error: 'no_db' }, 500);
  const path = url.pathname;
  const clean = (v, n) => String(v == null ? '' : v).trim().slice(0, n || 120);
  const now = new Date().toISOString();
  await ensureSupportTables(db);

  // 学生端：出了错就记一笔。2 分钟内同一学生同一题同一类错误只累加次数，
  // 免得一台坏设备疯狂刷屏，把真正要修的几条冲掉。
  if (path === '/api/issues/report' && request.method === 'POST') {
    const b = await readJsonBody(request);
    if (!b) return json({ error: 'bad_json' }, 400);
    const sid = clean(b.student_id, 80);
    if (!sid) return json({ error: 'missing_student_id' }, 400);
    const phone = clean(b.phone, 30);
    const type = clean(b.issue_type, 40) || 'unknown';
    const mi = intOr(b.module_idx, -1);
    const qi = intOr(b.q_idx, -1);
    const day = intOr(b.day_idx, -1);
    const detail = clean(b.detail, 600);
    const device = clean(b.device_label, 120);
    // v247：学生端自动生成的「现场」—— 一句话说明 + 结构化快照 + 现场卡 jpeg。
    // shot 是纯 base64（学生端已去掉 data: 前缀）。只认字符白名单 + 200KB 上限，
    // 避免有人往 D1 里塞任意大文件；拿不到就当没有图，绝不让学生上报失败。
    const summary = clean(b.summary, 600);
    const snapshot = clean(b.snapshot, 2000);
    let shot = String(b.shot == null ? '' : b.shot).trim();
    if (shot.indexOf('data:image') === 0) shot = shot.slice(shot.indexOf(',') + 1);
    // v249：真实屏幕截图比自绘卡大，上限放宽到 900KB（仍拒收任意大文件）。
    if (shot.length > 900000 || !/^[A-Za-z0-9+/=\s]+$/.test(shot)) shot = '';
    const cutoff = new Date(Date.now() - 120000).toISOString();
    const dup = await db.prepare(
      `SELECT id FROM student_issues
        WHERE phone = ?1 AND issue_type = ?2 AND day_idx = ?3
          AND module_idx = ?4 AND q_idx = ?5 AND status = 'open' AND created_at > ?6
        ORDER BY created_at DESC LIMIT 1`
    ).bind(phone, type, day, mi, qi, cutoff).first();
    if (dup) {
      await db.prepare(
        `UPDATE student_issues SET occurrences = occurrences + 1, detail = ?1,
           device_label = ?2, client_ver = ?3, ua = ?4,
           summary = COALESCE(?6, summary), shot = COALESCE(?7, shot),
           snapshot = COALESCE(?8, snapshot) WHERE id = ?5`
      ).bind(detail, device, intOr(b.client_ver, 0), clean(b.ua, 400), dup.id,
             summary || null, shot || null, snapshot || null).run();
      // 同一题 2 分钟内只累加次数、不重复推 —— 真推了老师手机会像刷屏。
      return json({ ok: true, deduped: true, id: dup.id });
    }
    const id = supportId();
    await db.prepare(
      `INSERT INTO student_issues
         (id, student_id, student_name, student_class, phone, device_label, device_id,
          week_idx, day_idx, module_idx, q_idx, step_idx, step_kind, question,
          issue_type, detail, client_ver, ua, status, occurrences, created_at,
          summary, shot, snapshot, pushed)
       VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11,?12,?13,?14,?15,?16,?17,?18,'open',1,?19,?20,?21,?22,0)`
    ).bind(
      id, sid, clean(b.student_name, 60), clean(b.student_class, 60), phone,
      device, clean(b.device_id, 120), intOr(b.week_idx, 0), day, mi, qi,
      intOr(b.step_idx, -1), clean(b.step_kind, 30), clean(b.question, 300),
      type, detail, intOr(b.client_ver, 0), clean(b.ua, 400), now,
      summary, shot, snapshot
    ).run();
    // 先回包给孩子，再在后台把这条播报给老师。推送走网络，绝不能拖住上报。
    if (ctx && typeof ctx.waitUntil === 'function') {
      ctx.waitUntil(pushIssueAlert(env, id).catch(function () {}));
    }
    return json({ ok: true, id: id });
  }

  // v249：学生端先报一条带自绘现场卡的异常（保证老师立刻有图），随后把
  // 「孩子卡住那一刻的真实屏幕截图」补写到同一条记录上，只换图不重推，
  // 免得同一条异常在老师手机上刷两遍。
  if (path === '/api/issues/shot' && request.method === 'POST') {
    const b = await readJsonBody(request);
    if (!b) return json({ error: 'bad_json' }, 400);
    const id = clean(b.id, 80);
    let shot = String(b.shot == null ? '' : b.shot).trim();
    if (shot.indexOf('data:image') === 0) shot = shot.slice(shot.indexOf(',') + 1);
    if (!id || shot.length > 900000 || !/^[A-Za-z0-9+/=\s]+$/.test(shot)) {
      return json({ error: 'bad_shot' }, 400);
    }
    const row = await db.prepare('SELECT id, snapshot FROM student_issues WHERE id = ?1').bind(id).first();
    if (!row) return json({ error: 'not_found' }, 404);
    let snap = {};
    try { snap = JSON.parse(row.snapshot || '{}') || {}; } catch (e) { snap = {}; }
    snap.real_shot = 1;
    snap.shot_at = now;
    await db.prepare('UPDATE student_issues SET shot = ?1, snapshot = ?2 WHERE id = ?3')
      .bind(shot, JSON.stringify(snap).slice(0, 2000), id).run();
    return json({ ok: true, real_shot: 1 });
  }

  // 老师端：手机上直接看异常清单。
  if (path === '/api/issues' && request.method === 'GET') {
    if (!isTeacherPhone(url.searchParams.get('teacher'))) return json({ error: 'forbidden' }, 403);
    // status 不传 = 待处理；显式传空串 = 全部（老师页签里的「全部」）。
    const rawStatus = url.searchParams.get('status');
    const status = rawStatus === null ? 'open' : clean(rawStatus, 20);
    const phone = clean(url.searchParams.get('phone'), 30);
    // v247：显式列，绝不 SELECT * —— shot 是现场卡 jpeg 的 base64，
    // 一条几十 KB，200 条能把老师手机拖死。列表只要「有没有图」这个标记。
    let sql = `SELECT id, student_id, student_name, student_class, phone,
                      device_label, device_id, week_idx, day_idx, module_idx,
                      q_idx, step_idx, step_kind, question, issue_type, detail,
                      client_ver, ua, status, resolution, teacher, occurrences,
                      created_at, resolved_at, summary, snapshot, pushed,
                      CASE WHEN shot IS NOT NULL AND shot <> '' THEN 1 ELSE 0 END AS has_shot
                 FROM student_issues WHERE 1=1`;
    const args = [];
    if (status) { sql += ' AND status = ?1'; args.push(status); }
    if (phone) { sql += ' AND phone = ?' + (args.length + 1); args.push(phone); }
    // v245：老师要「本周异常学生」概览。只取当前周，避免上周的旧问题
    // 一直挂在最上面；不传 week_idx 时行为与 v244 完全一致。
    const weekParam = url.searchParams.get('week_idx');
    if (weekParam !== null && weekParam !== '') {
      sql += ' AND week_idx = ?' + (args.length + 1);
      args.push(intOr(weekParam, -1));
    }
    sql += ' ORDER BY created_at DESC LIMIT 200';
    const rows = await db.prepare(sql).bind(...args).all();
    return json({ issues: (rows && rows.results) || [] });
  }

  // 老师端：判过 / 标记已处理。判过会落一条 manual_passes，学生下次同步
  // 就自动认这道题通过；不用老师再开电脑改本地数据。
  if (path === '/api/issues/resolve' && request.method === 'POST') {
    const b = await readJsonBody(request);
    if (!b || !isTeacher(b)) return json({ error: 'forbidden' }, 403);
    const id = clean(b.id, 80);
    if (!id) return json({ error: 'missing_id' }, 400);
    const action = clean(b.action, 20) || 'resolved';
    const note = clean(b.note, 300);
    const issue = await db.prepare('SELECT * FROM student_issues WHERE id = ?1').bind(id).first();
    if (!issue) return json({ error: 'not_found' }, 404);
    const status = action === 'pass' ? 'passed' : (action === 'reopen' ? 'open' : 'resolved');
    await db.prepare(
      `UPDATE student_issues SET status = ?1, resolution = ?2, teacher = ?3, resolved_at = ?4 WHERE id = ?5`
    ).bind(status, action, clean(b.teacher, 30), now, id).run();
    if (action === 'pass') {
      await writeManualPass(db, {
        phone: issue.phone, student_id: issue.student_id, student_name: issue.student_name,
        week_idx: issue.week_idx, day_idx: issue.day_idx, module_idx: issue.module_idx,
        q_idx: issue.q_idx, step_idx: issue.step_idx, step_kind: issue.step_kind,
        question: issue.question, note: note || '老师判过（来自异常记录）', teacher: b.teacher,
      }, now);
    }
    return json({ ok: true, status: status });
  }

  return json({ error: 'not_found' }, 404);
}

// ===== v247：实时告警 —— 让老师在「学生卡住的当下」就收到 =====
//
// 家长 2026-12-06：老师端异常处理是「事后工单」，等老师点开待处理，孩子
// 早被自动放行到下一题了，点按钮已经没意义。现在异常一入库就主动播报：
//   · 学生端自动画一张「现场卡」+ 一句人话说明（不用真的截屏，网页截不了自己）
//   · Worker 用 VAPID 给订阅过的老师设备发系统推送（主屏 PWA 关着也能弹）
//   · 老师端还有轮询 + 页面内横幅 + 图标角标做兜底（安卓/微信里也能看到）
//
// 推送刻意**不带 payload**：RFC 8291 的 aes128gcm 加密在 Workers 上又长又脆；
// 无 body 的 push 只需 VAPID 的 JWT 签名，Service Worker 收到后自己拉
// /api/alerts/latest 拿文案和图。少一大半代码，也少一大半线上事故。

function b64url(v) {
  let s;
  if (typeof v === 'string') {
    s = btoa(unescape(encodeURIComponent(v)));
  } else {
    const bytes = new Uint8Array(v);
    let raw = '';
    for (let i = 0; i < bytes.length; i++) raw += String.fromCharCode(bytes[i]);
    s = btoa(raw);
  }
  return s.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

// VAPID Authorization 头。私钥是 P-256 JWK，放在 wrangler secret 里，
// 绝不写进代码（仓库是公开的）。WebCrypto 的 ECDSA 签名返回 raw r||s，
// 正好就是 JWT ES256 要的格式，不用做 DER 转换。
async function vapidAuth(endpoint, env) {
  const aud = new URL(endpoint).origin;
  const exp = Math.floor(Date.now() / 1000) + 12 * 3600;
  const h = b64url(JSON.stringify({ typ: 'JWT', alg: 'ES256' }));
  const p = b64url(JSON.stringify({ aud: aud, exp: exp, sub: 'mailto:teacher@amyeng.top' }));
  const signingInput = h + '.' + p;
  const jwk = typeof env.VAPID_PRIVATE_KEY === 'string'
    ? JSON.parse(env.VAPID_PRIVATE_KEY) : env.VAPID_PRIVATE_KEY;
  const key = await crypto.subtle.importKey(
    'jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign(
    { name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(signingInput));
  return 'vapid t=' + signingInput + '.' + b64url(sig) + ', k=' + env.VAPID_PUBLIC_KEY;
}

// v248：把「点按钮后到底走到哪一步」留痕，远程一次 curl 就能看懂。
async function logPush(db, step, detail) {
  try {
    await db.prepare('INSERT INTO push_log (at, step, detail) VALUES (?1,?2,?3)')
      .bind(new Date().toISOString(), String(step).slice(0, 60),
        String(detail == null ? '' : detail).slice(0, 400)).run();
    await db.prepare(
      'DELETE FROM push_log WHERE id NOT IN (SELECT id FROM push_log ORDER BY id DESC LIMIT 60)'
    ).run();
  } catch (e) {}
}

// 从私钥 JWK 导出公钥，跟 wrangler vars 里的公钥比对。
// 不匹配时推送服务必回 403 —— 以前会误删订阅，现在先照出来。
async function pushKeyMatch(env) {
  try {
    const jwk = typeof env.VAPID_PRIVATE_KEY === 'string'
      ? JSON.parse(env.VAPID_PRIVATE_KEY) : env.VAPID_PRIVATE_KEY;
    if (!jwk || !jwk.d) return false;
    const k = await crypto.subtle.importKey('jwk',
      { kty: jwk.kty, crv: jwk.crv, x: jwk.x, y: jwk.y, ext: true },
      { name: 'ECDSA', namedCurve: 'P-256' }, true, ['verify']);
    const spki = new Uint8Array(await crypto.subtle.exportKey('spki', k));
    let raw = '';
    for (let i = spki.length - 65; i < spki.length; i++) raw += String.fromCharCode(spki[i]);
    const pub = btoa(raw).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return pub === env.VAPID_PUBLIC_KEY;
  } catch (e) { return false; }
}

async function broadcastPush(env) {
  // 没配 VAPID secret 就整段跳过：告警接口、轮询、页面横幅照常工作，
  // 只是没有「网页关着也能弹」的系统通知，绝不影响孩子上报。
  if (!env.VAPID_PRIVATE_KEY || !env.VAPID_PUBLIC_KEY)
    return { sent: 0, skipped: true, total: 0, errors: ['未配置 VAPID 密钥'] };
  const rows = await env.DB.prepare('SELECT endpoint FROM push_subscriptions').all();
  const subs = (rows && rows.results) || [];
  let sent = 0;
  const errors = [];
  await Promise.all(subs.map(async (s) => {
    try {
      const authorization = await vapidAuth(s.endpoint, env);
      const res = await fetch(s.endpoint, {
        method: 'POST',
        headers: { 'TTL': '86400', 'Authorization': authorization },
      });
      // v248：只有订阅真的失效才删。403 往往是 VAPID 签名 / JWT / 密钥问题，
      // 以前一律删订阅 —— 老师点一次测试，设备就被清掉，之后永远收不到。
      if (res.status === 404 || res.status === 410) {
        await env.DB.prepare('DELETE FROM push_subscriptions WHERE endpoint = ?1')
          .bind(s.endpoint).run();
        errors.push('订阅已失效(' + res.status + ')，已清理');
      } else if (res.status === 401 || res.status === 403) {
        errors.push('推送服务拒绝(' + res.status + ')：密钥或签名问题');
      } else if (res.ok) sent++;
      else errors.push('HTTP ' + res.status);
    } catch (e) {
      errors.push('发不出去：' + String((e && e.message) || e).slice(0, 80));
    }
  }));
  await logPush(env.DB, 'broadcast',
    '订阅 ' + subs.length + ' 台 / 成功 ' + sent + ' 台 / ' + (errors[0] || '无异常'));
  return { sent: sent, skipped: false, total: subs.length, errors: errors.slice(0, 3) };
}

async function pushIssueAlert(env, id) {
  try {
    await env.DB.prepare('UPDATE student_issues SET pushed = 1 WHERE id = ?1').bind(id).run();
    await broadcastPush(env);
  } catch (e) { /* 推送失败不影响异常已经落库 */ }
}

const ISSUE_CN = {
  tts_no_sound: '示范音没出声', mic_failed: '麦克风打不开',
  transcribe_failed: '语音识别失败', read_stuck: '连续读不过',
  gate_stuck: '反复不过', sync_failed: '同步失败', manual: '老师判过',
  // v254：学生端自己发现「已达标却灰着」并补亮，仍报一笔留痕。
  ui_gate_mismatch: '按钮误锁已自愈',
  // v256：学生卡住后自己点「跳过继续」放行，给老师一句安心的通知。
  self_skip: '卡住后自己跳过继续了',
};

function alertTitle(r) {
  // v256：自助跳过是"已解决"的好消息，不该再吓人地喊"卡住了"。
  if (r.issue_type === 'self_skip') {
    return '✅ ' + (r.student_name || '有学生') + ' 卡住后自己继续了';
  }
  return '🚨 ' + (r.student_name || '有学生') + ' 卡住了';
}

function alertBody(r) {
  // v256：自助跳过用专门的安心文案，别把"已放行"的内部说明塞给老师。
  if (r.issue_type === 'self_skip') {
    const who = r.student_name || '有学生';
    const where = '第' + (Number(r.day_idx) + 1) + '天 第' + (Number(r.q_idx) + 1) + '题';
    return who + ' 卡住了，自己点跳过继续了 · ' + where + '（不用你处理）';
  }
  // v251：告警卡/通知栏只放一句短句，详细现场看截图或异常页。
  if (r.summary) return String(r.summary).slice(0, 80);
  const who = r.student_name || '有学生';
  const where = '第' + (Number(r.day_idx) + 1) + '天 第' + (Number(r.q_idx) + 1) + '题';
  const what = ISSUE_CN[r.issue_type] || '出现异常';
  return who + ' · ' + where + ' · ' + what;
}

function mapAlertRows(rows) {
  return ((rows && rows.results) || []).map(function (r) {
    return {
      id: r.id, student_name: r.student_name || '', student_class: r.student_class || '',
      issue_type: r.issue_type || '', day_idx: r.day_idx, module_idx: r.module_idx,
      q_idx: r.q_idx, step_idx: r.step_idx, step_kind: r.step_kind || '',
      question: r.question || '', detail: r.detail || '', summary: r.summary || '',
      snapshot: r.snapshot || '', device_label: r.device_label || '',
      occurrences: r.occurrences || 1, created_at: r.created_at,
      has_shot: !!r.has_shot, title: alertTitle(r), body: alertBody(r),
    };
  });
}

async function alertsApi(request, url, env, ctx) {
  const db = env.DB;
  if (!db) return json({ error: 'no_db' }, 500);
  const path = url.pathname;
  const clean = (v, n) => String(v == null ? '' : v).trim().slice(0, n || 120);
  const now = new Date().toISOString();
  const EPOCH = '1970-01-01T00:00:00.000Z';
  await ensureSupportTables(db);

  // v248：老师端把「点按钮后走到哪一步」报上来，留痕便于远程定位。
  if (path === '/api/push/diag' && request.method === 'POST') {
    const b = await readJsonBody(request);
    if (!b || !isTeacher(b)) return json({ error: 'forbidden' }, 403);
    await logPush(db, clean(b.step, 60), clean(b.detail, 400));
    return json({ ok: true });
  }

  // v248：一次看懂「为什么点了没反应」的体检接口。
  if (path === '/api/push/status' && request.method === 'GET') {
    const teacher = clean(url.searchParams.get('teacher'), 30);
    if (!isTeacherPhone(teacher)) return json({ error: 'forbidden' }, 403);
    const subs = await db.prepare(
      'SELECT teacher, endpoint, created_at FROM push_subscriptions ORDER BY created_at DESC LIMIT 10'
    ).all();
    const devices = ((subs && subs.results) || []).map(function (r) {
      let host = '';
      try { host = new URL(r.endpoint).host; } catch (e) {}
      return { teacher: r.teacher, host: host, at: r.created_at };
    });
    const logs = await db.prepare(
      'SELECT at, step, detail FROM push_log ORDER BY id DESC LIMIT 12'
    ).all();
    return json({
      ok: true,
      has_private: !!env.VAPID_PRIVATE_KEY,
      has_public: !!env.VAPID_PUBLIC_KEY,
      key_match: await pushKeyMatch(env),
      subs: devices.length,
      devices: devices,
      logs: (logs && logs.results) || [],
    });
  }

  // 前端订阅前先问：这台 Worker 配好系统推送没有。
  if (path === '/api/push/config' && request.method === 'GET') {
    return json({
      ok: true,
      enabled: !!(env.VAPID_PRIVATE_KEY && env.VAPID_PUBLIC_KEY),
      key: env.VAPID_PUBLIC_KEY || '',
    });
  }

  // 老师端主屏 PWA 点「开启实时提醒」后登记订阅。
  if (path === '/api/push/subscribe' && request.method === 'POST') {
    const b = await readJsonBody(request);
    if (!b || !isTeacher(b)) return json({ error: 'forbidden' }, 403);
    const sub = b.subscription || {};
    const ep = clean(sub.endpoint, 500);
    const keys = sub.keys || {};
    if (!ep || ep.indexOf('https://') !== 0) return json({ error: 'bad_endpoint' }, 400);
    await db.prepare(
      `INSERT INTO push_subscriptions (endpoint, teacher, p256dh, auth, ua, created_at)
       VALUES (?1,?2,?3,?4,?5,?6)
       ON CONFLICT(endpoint) DO UPDATE SET teacher=excluded.teacher,
         p256dh=excluded.p256dh, auth=excluded.auth, ua=excluded.ua`
    ).bind(ep, clean(b.teacher, 30), clean(keys.p256dh, 200), clean(keys.auth, 200),
           clean(b.ua, 300), now).run();
    await logPush(db, 'subscribe', '登记成功 ' + ep.slice(0, 60) + ' / ' + clean(b.ua, 60));
    return json({ ok: true });
  }

  if (path === '/api/push/unsubscribe' && request.method === 'POST') {
    const b = await readJsonBody(request);
    if (!b || !isTeacher(b)) return json({ error: 'forbidden' }, 403);
    await db.prepare('DELETE FROM push_subscriptions WHERE endpoint = ?1')
      .bind(clean(b.endpoint, 500)).run();
    return json({ ok: true });
  }

  // 老师端「发一条测试通知」自检：确认手机真的能收到。
  if (path === '/api/push/test' && request.method === 'POST') {
    const b = await readJsonBody(request);
    if (!b || !isTeacher(b)) return json({ error: 'forbidden' }, 403);
    const r = await broadcastPush(env);
    return json(Object.assign({ ok: true }, r));
  }

  // 页面开着时的兜底轮询：拿新异常 + 未读数（给桌面图标角标用）。
  if (path === '/api/alerts' && request.method === 'GET') {
    const teacher = clean(url.searchParams.get('teacher'), 30);
    if (!isTeacherPhone(teacher)) return json({ error: 'forbidden' }, 403);
    const since = clean(url.searchParams.get('since'), 40) || EPOCH;
    const rows = await db.prepare(
      `SELECT id, student_name, student_class, issue_type, day_idx, module_idx,
              q_idx, step_idx, step_kind, question, detail, summary, snapshot,
              device_label, occurrences, created_at,
              CASE WHEN shot IS NOT NULL AND shot <> '' THEN 1 ELSE 0 END AS has_shot
         FROM student_issues WHERE status = 'open' AND created_at > ?1
         ORDER BY created_at DESC LIMIT 20`
    ).bind(since).all();
    const seen = await db.prepare('SELECT seen_at FROM alert_state WHERE teacher = ?1')
      .bind(teacher).first();
    const cnt = await db.prepare(
      'SELECT COUNT(*) AS n FROM student_issues WHERE status = ?1 AND created_at > ?2'
    ).bind('open', (seen && seen.seen_at) || EPOCH).first();
    return json({ ok: true, alerts: mapAlertRows(rows),
                  unread: (cnt && cnt.n) || 0, now: now });
  }

  // Service Worker 收到 push 后拉这一条拿通知文案。只吐最小化字段，
  // 不带手机号 / UA / 设备 id；teacher 走白名单校验。
  if (path === '/api/alerts/latest' && request.method === 'GET') {
    const teacher = clean(url.searchParams.get('teacher'), 30);
    // v248：SW 里没读到老师号（订阅未完成时）也要弹一条正经的测试通知，
    // 而不是「🚨 学生异常 / 有学生卡住了」这种吓人的假消息。
    if (!isTeacherPhone(teacher)) return json({ ok: true, empty: true,
      title: '📨 实时提醒测试',
      body: '这条是测试通知。学生一卡住，这里会立刻弹出「谁 · 哪道题 · 现场图」。' });
    const r = await db.prepare(
      `SELECT id, student_name, issue_type, day_idx, step_idx, question, summary,
              detail, device_label, created_at,
              CASE WHEN shot IS NOT NULL AND shot <> '' THEN 1 ELSE 0 END AS has_shot
         FROM student_issues WHERE status = 'open' ORDER BY created_at DESC LIMIT 1`
    ).first();
    const stale = !r || (Date.now() - new Date(r.created_at).getTime() > 30 * 60 * 1000);
    if (stale) {
      return json({ ok: true, empty: true, id: '',
        title: '✅ 实时提醒已开启',
        body: '学生一卡住，这里会立刻弹出「谁 · 哪道题 · 现场图」' });
    }
    return json({ ok: true, empty: false, id: r.id,
      title: alertTitle(r), body: alertBody(r), has_shot: !!r.has_shot,
      url: './index.html?tab=issues&issue=' + r.id });
  }

  // v248：老师后台顶部常驻「最近一次现场」。只回元信息，图片仍单独取，
  // 不受 latest 的 30 分钟窗口限制 —— 只要有人卡过，就能看到那张图。
  if (path === '/api/alerts/latest-shot' && request.method === 'GET') {
    const teacher = clean(url.searchParams.get('teacher'), 30);
    if (!isTeacherPhone(teacher)) return json({ ok: true, empty: true });
    const r = await db.prepare(
      `SELECT id, student_name, issue_type, day_idx, step_idx, question, summary,
              device_label, created_at, snapshot
         FROM student_issues
        WHERE shot IS NOT NULL AND shot <> ''
        ORDER BY created_at DESC LIMIT 1`
    ).first();
    if (!r) return json({ ok: true, empty: true });
    let realShot = 0;
    try { realShot = (JSON.parse(r.snapshot || '{}') || {}).real_shot ? 1 : 0; } catch (e) {}
    return json({ ok: true, empty: false, id: r.id,
      title: alertTitle(r), body: alertBody(r), at: r.created_at,
      device_label: r.device_label || '', real_shot: realShot });
  }

  // 通知 / 老师端页面里显示现场卡。图片单独取，列表接口不塞 base64。
  if (path === '/api/alerts/shot' && request.method === 'GET') {
    const id = clean(url.searchParams.get('id'), 80);
    if (!id) return new Response('', { status: 400 });
    const r = await db.prepare('SELECT shot FROM student_issues WHERE id = ?1').bind(id).first();
    if (!r || !r.shot) return new Response('', { status: 404 });
    try {
      const bin = Uint8Array.from(atob(r.shot), function (c) { return c.charCodeAt(0); });
      return new Response(bin, { status: 200, headers: {
        'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=86400',
      } });
    } catch (e) { return new Response('', { status: 404 }); }
  }

  // 老师看过 / 点开异常页 → 清未读角标。
  if (path === '/api/alerts/seen' && request.method === 'POST') {
    const b = await readJsonBody(request);
    if (!b || !isTeacher(b)) return json({ error: 'forbidden' }, 403);
    await db.prepare(
      `INSERT INTO alert_state (teacher, seen_at, updated_at) VALUES (?1,?2,?2)
       ON CONFLICT(teacher) DO UPDATE SET seen_at=excluded.seen_at,
         updated_at=excluded.updated_at`
    ).bind(clean(b.teacher, 30), now).run();
    return json({ ok: true });
  }

  return json({ error: 'not_found' }, 404);
}

async function writeManualPass(db, b, now) {
  const clean = (v, n) => String(v == null ? '' : v).trim().slice(0, n || 120);
  const phone = clean(b.phone, 30);
  if (!phone) return null;
  const id = supportId();
  await db.prepare(
    `INSERT INTO manual_passes
       (id, phone, student_id, student_name, week_idx, day_idx, module_idx, q_idx,
        step_idx, step_kind, question, score, note, teacher, status, created_at)
     VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11,?12,?13,?14,'approved',?15)
     ON CONFLICT(phone, week_idx, day_idx, module_idx, q_idx, step_kind) DO UPDATE SET
       student_id = excluded.student_id, student_name = excluded.student_name,
       step_idx = MAX(manual_passes.step_idx, excluded.step_idx),
       question = excluded.question, score = excluded.score,
       note = excluded.note, teacher = excluded.teacher,
       status = 'approved', created_at = excluded.created_at`
  ).bind(
    id, phone, clean(b.student_id, 80), clean(b.student_name, 60),
    intOr(b.week_idx, 0), intOr(b.day_idx, 0), intOr(b.module_idx, -1),
    intOr(b.q_idx, -1), intOr(b.step_idx, -1), clean(b.step_kind, 30),
    clean(b.question, 300), Math.max(0, Math.min(100, intOr(b.score, 60))),
    clean(b.note, 300), clean(b.teacher, 30), now
  ).run();
  return id;
}

async function manualPassApi(request, url, env) {
  const db = env.DB;
  if (!db) return json({ error: 'no_db' }, 500);
  const path = url.pathname;
  const clean = (v, n) => String(v == null ? '' : v).trim().slice(0, n || 120);
  await ensureSupportTables(db);

  // 学生端同步：只认手机号，名单 id 怎么换都不影响。
  if (path === '/api/manual-pass' && request.method === 'GET') {
    const phone = clean(url.searchParams.get('phone'), 30);
    if (!phone) return json({ error: 'missing_phone' }, 400);
    const rows = await db.prepare(
      `SELECT * FROM manual_passes WHERE phone = ?1 AND status = 'approved'
       ORDER BY created_at DESC LIMIT 200`
    ).bind(phone).all();
    return json({ passes: (rows && rows.results) || [] });
  }

  // 老师端：没有异常记录也能直接判过（比如家长电话里说孩子卡在某题）。
  if (path === '/api/manual-pass/report' && request.method === 'POST') {
    const b = await readJsonBody(request);
    if (!b || !isTeacher(b)) return json({ error: 'forbidden' }, 403);
    const phone = clean(b.phone, 30);
    if (!phone) return json({ error: 'missing_phone' }, 400);
    const id = await writeManualPass(db, Object.assign({}, b, { teacher: b.teacher }), new Date().toISOString());
    return json({ ok: true, id: id });
  }

  return json({ error: 'not_found' }, 404);
}

async function progressApi(request, url, env) {
  const db = env.DB;
  if (!db) return json({ error: 'no_db' }, 500);
  const clean = (v, n) => String(v == null ? '' : v).trim().slice(0, n || 120);
  await ensureSupportTables(db);

  if (url.pathname === '/api/progress/report' && request.method === 'POST') {
    const b = await readJsonBody(request);
    if (!b) return json({ error: 'bad_json' }, 400);
    const phone = clean(b.phone, 30);
    if (!phone) return json({ error: 'missing_phone' }, 400);
    const week = intOr(b.week_idx, 0);
    const day = intOr(b.day_idx, 0);
    const step = intOr(b.step_idx, 0);
    const now = new Date().toISOString();
    const prev = await db.prepare(
      'SELECT step_idx, max_step_idx, answers_json, reads_json FROM student_progress WHERE phone = ?1 AND week_idx = ?2 AND day_idx = ?3'
    ).bind(phone, week, day).first();
    // v255：水位按「手机号 + 第几天」跨周取最大值。名单同步把 s<时间戳>
    // 换成名单 id、周一换周换新账本，都不许把孩子拉回前面的题。
    const hi = await db.prepare(
      'SELECT MAX(step_idx) AS s, MAX(max_step_idx) AS m FROM student_progress WHERE phone = ?1 AND day_idx = ?2'
    ).bind(phone, day).first();
    // v267：水位只在「同一周」内有效。每周题库整套更换，上周做到第 29 题
    // 不该把本周的孩子顶到最后一题 / 完成页（SEAN「卡住 + 一进来就答完」）。
    // 跨周的 hi 仅留作兼容查询，真正参与恢复的 floor 取本周账本 ——
    // student_progress 主键本就含 week_idx，同周换 id / 换设备仍受保护。
    const hiWeek = await db.prepare(
      'SELECT MAX(step_idx) AS s, MAX(max_step_idx) AS m FROM student_progress WHERE phone = ?1 AND week_idx = ?2 AND day_idx = ?3'
    ).bind(phone, week, day).first();
    let floor = Math.max(intOr(hiWeek && hiWeek.s, 0), intOr(hiWeek && hiWeek.m, 0),
      intOr(prev && prev.max_step_idx, 0));
    const answers = mergeLedger(prev && prev.answers_json, b.answers, 200);
    const reads = mergeLedger(prev && prev.reads_json, b.reads, 200);
    const finalStep = Math.max(step, floor, intOr(prev && prev.step_idx, 0));
    await db.prepare(
      `INSERT INTO student_progress
         (phone, student_id, student_name, student_class, week_idx, day_idx,
          step_idx, max_step_idx, answers_json, reads_json, client_ver, updated_at)
       VALUES (?1,?2,?3,?4,?5,?6,?7,?7,?8,?9,?10,?11)
       ON CONFLICT(phone, week_idx, day_idx) DO UPDATE SET
         student_id = excluded.student_id,
         student_name = excluded.student_name,
         student_class = excluded.student_class,
         step_idx = MAX(student_progress.step_idx, excluded.step_idx),
         max_step_idx = MAX(student_progress.max_step_idx, excluded.max_step_idx),
         answers_json = excluded.answers_json,
         reads_json = excluded.reads_json,
         client_ver = excluded.client_ver,
         updated_at = excluded.updated_at`
    ).bind(
      phone, clean(b.student_id, 80), clean(b.student_name, 60), clean(b.student_class, 60),
      week, day, finalStep, answers, reads, intOr(b.client_ver, 0), now
    ).run();
    // 上报方如果带了比水位靠前的坐标，回包里给出权威值，学生端当场自愈。
    return json({ ok: true, step_idx: finalStep, floor: floor,
                  regression: step < floor });
  }

  // v255：学生端登录时只要拿这一张「每天最高到过哪一题」的小表即可，
  // 不必遍历所有周的账本；手机号是锚，名单 id 换了也认得出来。
  if (url.pathname === '/api/progress/floor' && request.method === 'GET') {
    const phone = clean(url.searchParams.get('phone'), 30);
    if (!phone) return json({ error: 'missing_phone' }, 400);
    // v267：水位按周隔离。传了 week_idx 就只算本周（新学生端），没传则
    // 退回跨周旧行为（兼容还没更新的老客户端）。
    const weekParam = url.searchParams.get('week_idx');
    const week = (weekParam === null || weekParam === '') ? null : intOr(weekParam, 0);
    const rows = week === null
      ? await db.prepare(
          `SELECT day_idx, MAX(step_idx) AS s, MAX(max_step_idx) AS m
             FROM student_progress WHERE phone = ?1 GROUP BY day_idx`
        ).bind(phone).all()
      : await db.prepare(
          `SELECT day_idx, MAX(step_idx) AS s, MAX(max_step_idx) AS m
             FROM student_progress WHERE phone = ?1 AND week_idx = ?2 GROUP BY day_idx`
        ).bind(phone, week).all();
    const floors = {};
    (((rows && rows.results) || [])).forEach(function (r) {
      floors[String(r.day_idx)] = Math.max(intOr(r.s, 0), intOr(r.m, 0));
    });
    return json({ ok: true, phone: phone, floors: floors });
  }

  if (url.pathname === '/api/progress' && request.method === 'GET') {
    const phone = clean(url.searchParams.get('phone'), 30);
    if (!phone) return json({ error: 'missing_phone' }, 400);
    const weekParam = url.searchParams.get('week_idx');
    const dayParam = url.searchParams.get('day_idx');
    let rows;
    if (weekParam !== null && dayParam !== null) {
      rows = await db.prepare(
        'SELECT * FROM student_progress WHERE phone = ?1 AND week_idx = ?2 AND day_idx = ?3'
      ).bind(phone, intOr(weekParam, 0), intOr(dayParam, 0)).all();
    } else {
      rows = await db.prepare('SELECT * FROM student_progress WHERE phone = ?1').bind(phone).all();
    }
    // 同一张水位表也随列表带回，老学生端忽略新字段，新学生端能直接用。
    // v267：按周隔离，避免上周高水位顶到本周新题（不传 week 仍走跨周旧行为）。
    const hiWeekRows = (weekParam === null || weekParam === '') ? null : intOr(weekParam, 0);
    const hiRows = hiWeekRows === null
      ? await db.prepare(
          `SELECT day_idx, MAX(step_idx) AS s, MAX(max_step_idx) AS m
             FROM student_progress WHERE phone = ?1 GROUP BY day_idx`
        ).bind(phone).all()
      : await db.prepare(
          `SELECT day_idx, MAX(step_idx) AS s, MAX(max_step_idx) AS m
             FROM student_progress WHERE phone = ?1 AND week_idx = ?2 GROUP BY day_idx`
        ).bind(phone, hiWeekRows).all();
    const floors = {};
    (((hiRows && hiRows.results) || [])).forEach(function (r) {
      floors[String(r.day_idx)] = Math.max(intOr(r.s, 0), intOr(r.m, 0));
    });
    const out = ((rows && rows.results) || []).map(r => ({
      phone: r.phone, student_id: r.student_id, week_idx: r.week_idx, day_idx: r.day_idx,
      step_idx: r.step_idx, max_step_idx: intOr(r.max_step_idx, 0),
      floor: floors[String(r.day_idx)] || intOr(r.step_idx, 0),
      answers: JSON.parse(r.answers_json || '[]'),
      reads: JSON.parse(r.reads_json || '[]'), updated_at: r.updated_at,
    }));
    return json({ progress: out, floors: floors });
  }

  return json({ error: 'not_found' }, 404);
}

// The report path is open — any phone that knows the schema can report. We
// don't gate it because the report carries the same data the local store
// already has; gating would just hide bugs, not secrets. Teacher-only reads
// remain gated by isTeacher().
// ---------------------------------------------------------------------------
async function wrongQuestionsApi(request, url, env) {
  const db = env.DB;
  if (!db) return json({ error: 'no_db' }, 500);
  const path = url.pathname;

  // -- student: report a wrong answer ---------------------------------------
  if (path === '/api/wrong-questions/report' && request.method === 'POST') {
    const body = await readJsonBody(request);
    if (!body) return json({ error: 'bad_json' }, 400);
    const studentId = String(body.student_id || '').trim();
    const studentPhone = String(body.student_phone || '').trim();
    const studentName = String(body.student_name || '').slice(0, 60);
    if (!studentId || !studentPhone || !studentName) {
      return json({ error: 'missing_fields' }, 400);
    }
    const dayIdx = Number(body.day_idx);
    const moduleIdx = Number(body.module_idx);
    const qIdx = Number(body.q_idx);
    const question = String(body.question || '').slice(0, 400);
    const correctAnswer = String(body.correct_answer || '').slice(0, 400);
    const studentAnswer = body.student_answer != null
      ? String(body.student_answer).slice(0, 400)
      : '';
    if (!Number.isInteger(dayIdx) || !Number.isInteger(moduleIdx)
        || !Number.isInteger(qIdx) || !question || !correctAnswer) {
      return json({ error: 'bad_fields' }, 400);
    }
    const id = crypto.randomUUID();
    try {
      await db.prepare(
        `INSERT INTO wrong_questions
          (id, student_id, student_name, student_phone, day_idx, module_idx, q_idx,
           question, correct_answer, student_answer, day_cn, module_cn,
           explanation_cn, explanation_en, recorded_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).bind(
        id, studentId, studentName, studentPhone,
        dayIdx, moduleIdx, qIdx,
        question, correctAnswer, studentAnswer,
        String(body.day_cn || '').slice(0, 40),
        String(body.module_cn || '').slice(0, 40),
        String(body.explanation_cn || '').slice(0, 400),
        String(body.explanation_en || '').slice(0, 400),
        new Date().toISOString(),
      ).run();
      return json({ ok: true, id, recorded: true });
    } catch (e) {
      // UNIQUE violation = already recorded for this (student, day, module, q).
      // That is the expected path when a student retries — keep the first one.
      if (String(e && e.message || '').includes('UNIQUE')) {
        return json({ ok: true, recorded: false, duplicate: true });
      }
      return json({ error: 'db_error', detail: String(e && e.message || e) }, 500);
    }
  }

  // -- teacher: list all (or filter by student_id) --------------------------
  if (path === '/api/wrong-questions' && request.method === 'GET') {
    if (!isTeacher({ teacher: url.searchParams.get('teacher') })) {
      return json({ error: 'forbidden' }, 403);
    }
    const sid = url.searchParams.get('student_id');
    let rows;
    if (sid) {
      const r = await db.prepare(
        `SELECT id, student_id, student_name, student_phone, day_idx, module_idx, q_idx,
                question, correct_answer, student_answer, day_cn, module_cn,
                explanation_cn, explanation_en, recorded_at
         FROM wrong_questions WHERE student_id = ? ORDER BY day_idx, module_idx, q_idx`
      ).bind(sid).all();
      rows = (r && r.results) || [];
    } else {
      const r = await db.prepare(
        `SELECT id, student_id, student_name, student_phone, day_idx, module_idx, q_idx,
                question, correct_answer, student_answer, day_cn, module_cn,
                explanation_cn, explanation_en, recorded_at
         FROM wrong_questions ORDER BY recorded_at DESC LIMIT 1000`
      ).all();
      rows = (r && r.results) || [];
    }
    return json({ rows, count: rows.length });
  }

  // -- teacher: clear one student's archive ---------------------------------
  if (path === '/api/wrong-questions/by-student' && request.method === 'DELETE') {
    if (!isTeacher({ teacher: url.searchParams.get('teacher') })) {
      return json({ error: 'forbidden' }, 403);
    }
    const sid = url.searchParams.get('student_id');
    if (!sid) return json({ error: 'missing_student_id' }, 400);
    const r = await db.prepare(
      'DELETE FROM wrong_questions WHERE student_id = ?'
    ).bind(sid).run();
    return json({ ok: true, deleted: r.meta && r.meta.changes ? r.meta.changes : 0 });
  }

  return json({ error: 'not_found' }, 404);
}

function isTeacher(body) {
  return !!(body && isTeacherPhone(body.teacher));
}

async function readJsonBody(request) {
  try { return await request.json(); } catch (e) { return null; }
}

function json(body, status, extra) {
  const h = { 'Content-Type': 'application/json; charset=utf-8' };
  if (extra) {
    Object.keys(extra).forEach(function (k) {
      if (extra[k] !== undefined && extra[k] !== null) h[k] = String(extra[k]);
    });
  }
  return new Response(JSON.stringify(body), { status: status || 200, headers: h });
}

// The app is served from the same origin in production, so CORS only matters
// for local development against `wrangler dev`.
function cors(res, env) {
  const allowed = (env && env.ALLOWED_ORIGIN) || '*';
  const h = new Headers(res.headers);
  h.set('Access-Control-Allow-Origin', allowed);
  h.set('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  h.set('Access-Control-Allow-Headers', 'Content-Type');
  // 让 api. 子域这条跨域路也能读到耗时埋点（同域本来就能读）。
  // v218：补上第二意见的决策头，老师端/排查脚本跨域也能看到走的是哪条路。
  h.set('Access-Control-Expose-Headers',
    'Server-Timing, X-Asr-Channel, X-Asr-Decision, X-Asr-Match, X-Edge-Colo, X-Audio-In');
  h.set('Access-Control-Max-Age', '86400');
  return new Response(res.body, { status: res.status, headers: h });
}
