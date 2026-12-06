#!/usr/bin/env node
// apply-v249-week11.js — 把「下周一~下周日」(HOMEWORK_WEEK_IDX=10 → WEEK11)
// 整周换成家长 2026-12-06 给的复习专题。
//
// 素材来源（9 张图）：
//   ① 四大时态综合练习（改错 1-5 / 单选 6-10 / 比较级改错 11-15）
//   ② 不定代词练习（改错 16-20 / 单选 21-25）
//   ③ 童话小短文 Little Red Riding Hood (II) 小红帽(下) + 20 个生词
//   ④ 衣物词汇表（上装/下装/鞋袜/配饰/其他 共 27 词）
//   ⑤ Four Seasons 四季小诗与天气表达
//   ⑥ 形容词比较级/最高级练习页（词形变化 + 填空 + 同义句）
//
// 家长要求：知识点全覆盖（四大时态 / both-all / each-every / some-any /
// either-neither / none-no / 衣物 / 季节 / 原级-比较级-最高级），图片里的
// 汉字和英语单词全部用上，按几大主题分到 7 天。
//
// 硬约束（verify-weeks.js，别改）：
//   · 每天恰好 30 个「真实动作」；原骨架的模块/题数/词数/文章句数一律不动，
//     只换内容，30 就自动成立。
//   · 每个选择题 4 个选项、answer 0~3、必有 explanation_cn。
//   · 词卡 5 词/天、8 个 stages、letters 拼回单词、spell_fill 能拼回原词。
//   · 完形填空 6 个空位 1___~6___，题干必须是 N___。
//   · 听力题题干以「听」字头，对话稿一男一女（Boy:/Girl:）。
//   · 作文 5 关键词 / 5 空 / 全文 5 句。
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DATA = path.join(ROOT, 'public', 'data.js');
let src = fs.readFileSync(DATA, 'utf8');
const m = src.match(/const WEEK11 = (\[[\s\S]*?\]);\nconst HOMEWORK_WEEKS/);
if (!m) throw new Error('没找到 WEEK11 定义');
const W = JSON.parse(m[1]);

// ---------------------------------------------------------------- 小工具
function ch(id, question, options, answer, explanation_cn, qtype_cn) {
  return { id, type: 'choice', question, options, answer, explanation_cn,
    qtype_cn: qtype_cn || '单项选择' };
}
function sp(id, sentence, sentence_cn, options, answer, tips, expl, hint, options_cn) {
  return { id, type: 'choice', sentence, sentence_cn, options, answer,
    pronunciation_tips: tips, explanation_cn: expl, answer_cn_hint: hint,
    options_cn: options_cn || [] };
}
function li(id, question, audio_text, options, answer, expl) {
  return { id, type: 'choice', question, audio_text, options, answer, explanation_cn: expl };
}
// 选图题：picture_options 让系统按「图片」渲染，也满足听力题型多样化门禁
function liPic(id, audio_text, options, answer, expl) {
  return { id, type: 'choice', question: 'Which picture matches the sentence you hear?',
    audio_text, options, answer, explanation_cn: expl, picture_options: true };
}
// 听写填空题：type=fill + 单个 answer，题干用英文 Listen and fill...
function liFill(id, question, audio_text, answer, expl) {
  return { id, type: 'fill', question, audio_text, answer, explanation_cn: expl };
}
function fl(id, question, answer, expl) {
  return { id, type: 'fill', question, answer, explanation_cn: expl };
}
// 词卡：8 个阶段固定，spell_fill 挖 2 个字母，答案正好 2 个字符
// hint_cn 是「答错时的中文提示」：只描述意思、绝不写出释义原文（选意思那题的
// 选项就是释义，写上等于直接给答案），也不超过 30 个字（太长孩子不看）。
// 沿用 WEEK1~WEEK10 的写法：一句短短的中文谜面，让孩子自己想起来。
const HINTS = {
  shirt: '上班上学穿的、有领子的上衣',
  blouse: '女生穿的、又轻又软的上衣',
  sweater: '天冷时穿的、毛线织出来的厚上衣',
  jacket: '拉链一拉就暖和的短外衣',
  coat: '出门套在最外面、挡风雪的那件',
  shoes: '出门保护脚、成双穿的那双',
  sneakers: '跑步打球穿的软底鞋',
  sandals: '夏天露脚趾、凉快透气的那双',
  boots: '筒高、踩水也不湿脚的鞋',
  socks: '穿在脚上、藏在鞋里的那一层',
  cheap: '花很少钱就能买回家',
  heavy: '抱起来费劲、秤上数字大',
  happy: '嘴角往上扬、心里美滋滋',
  long: '从这头量到那头，数字很大',
  interesting: '一看就舍不得放下、还想再看',
  spring: '花开树发芽、变暖的那个季节',
  summer: '最热、能游泳、太阳最大的季节',
  autumn: '树叶变黄落下、果子熟了的季节',
  winter: '会下雪、要穿厚衣的那个季节',
  weather: '出门前看一眼：晴、雨、还是刮风',
};
function wd(word, phonetic, meaning, emoji, example_en, example_cn, distractCn, distractEmoji) {
  const L = word.split('');
  const cut = Math.max(1, Math.floor(word.length / 3));
  const a = L.slice(0, cut).join('');
  const mid = L.slice(cut, cut + 2).join('');
  const b = L.slice(cut + 2).join('');
  const masked = a + '__' + b;
  const mc = [meaning, distractCn[0], distractCn[1], distractCn[2]];
  const em = [emoji, distractEmoji[0], distractEmoji[1], distractEmoji[2]];
  return {
    word, phonetic, meaning, emoji, example_en, example_cn,
    hint_cn: HINTS[word] || '想想这个词平时用在什么地方',
    letters: L, syllables: [word],
    stages: [
      { type: 'learn', instruction: '看图学单词' },
      { type: 'image_choice', prompt: '听发音，选图片（1/2）', options: em, answer: 0 },
      { type: 'image_choice', prompt: '听发音，选图片（2/2）',
        options: [distractEmoji[2], distractEmoji[0], emoji, distractEmoji[1]], answer: 2 },
      { type: 'meaning_choice', prompt: word + ' 是什么意思？（1/2）', options: mc, answer: 0 },
      { type: 'meaning_choice', prompt: word + ' 是什么意思？（2/2）',
        options: [distractCn[1], distractCn[2], meaning, distractCn[0]], answer: 2 },
      { type: 'letter_read', prompt: '跟读字母（每个字母读两遍）' },
      { type: 'syllable_blend', prompt: '拼合音标（每个音节读两遍）' },
      { type: 'spell_fill', prompt: '补全拼写: ' + masked, answer: mid },
    ],
  };
}
function reading(id, name_cn, passage, passage_cn, qs) {
  return { id, name_cn, type: 'reading', duration: 10, passage, passage_cn, questions: qs };
}
function vocab(id, name_cn, words) {
  return { id, name_cn, type: 'vocabulary_game', duration: 5, words };
}
function kb(id, name_cn, qs, n) {
  return { id, name_cn, type: 'tense', duration: 6, skill: 'keyboard', questions: qs.slice(0, n) };
}
function grammar(id, name_cn, qs, n) {
  return { id, name_cn, type: 'grammar', duration: 10, questions: qs.slice(0, n) };
}
function listening(id, name_cn, qs) {
  return { id, name_cn, type: 'listening', duration: 5, questions: qs };
}

// ---------------------------------------------------------------- 周一
const MON = {
  theme_cn: '四大时态复习① 一般现在 / 一般过去 · 频度副词 · 衣物上装与天气',
  'w11-mon-speaking': {
    name_cn: 'AI口语练习 · 衣橱里的两种时态', duration: 30,
    questions: [
      sp('w11-mon-sp1', 'What do you usually wear on a snowy day?', '下雪天你通常穿什么？',
        ['I usually wear my thick coat, scarf and boots.', 'I wore my thick coat, scarf and boots yesterday.',
         'I am wearing my thick coat right now.', 'I will wear my thick coat tomorrow.'], 0,
        'usually /ˈjuːʒuəli/ 三个音节；thick 的 th 要轻轻咬舌',
        'usually / every day 说的是习惯，用一般现在时；B 是过去，C 是正在进行，D 是将来。',
        '用 usually 说说你常穿什么',
        ['我通常穿厚外套、围巾和靴子。', '我昨天穿了厚外套、围巾和靴子。', '我现在正穿着厚外套。', '我明天会穿厚外套。']),
      sp('w11-mon-sp2', 'What did you wear yesterday?', '你昨天穿了什么？',
        ['I wear my sweater and jeans every day.', 'I wore my sweater and jeans yesterday.',
         'I am wearing my sweater and jeans.', 'I will wear my sweater and jeans.'], 1,
        'wore /wɔː(r)/ 是 wear 的过去式，别读成 wear',
        'yesterday 是过去时间，动词要用过去式 wore。',
        '用 wore 回答昨天穿的衣服',
        ['我每天穿毛衣和牛仔裤。', '我昨天穿了毛衣和牛仔裤。', '我正穿着毛衣和牛仔裤。', '我会穿毛衣和牛仔裤。']),
      sp('w11-mon-sp3', 'Does your brother always wear a jacket to school?', '你哥哥总是穿夹克上学吗？',
        ['Yes, he always wear a jacket.', 'Yes, he always wears a jacket.',
         'Yes, he wore a jacket now.', 'Yes, he is wear a jacket.'], 1,
        'wears 词尾 /z/ 要读出来；always 别吞掉中间的音',
        '主语 he 是第三人称单数，一般现在时动词加 -s：wears。',
        '注意第三人称单数加 -s',
        ['是的，他总是穿夹克（动词没加 s）。', '是的，他总是穿夹克。', '是的，他现在穿了夹克（时态错）。', '是的，他正穿夹克（语法错）。']),
      sp('w11-mon-sp4', 'Did you put on your scarf last night?', '昨晚你戴上围巾了吗？',
        ['Yes, I put on my scarf last night.', 'Yes, I puts on my scarf last night.',
         'Yes, I am put on my scarf.', 'Yes, I will put on my scarf last night.'], 0,
        'put on 连读成 /pʊt ɒn/；scarf 的 ar 读 /ɑː/',
        'Did 开头的一般疑问句后面用动词原形 put；put 的过去式还是 put。',
        'Did 后面用动词原形',
        ['是的，我昨晚戴了围巾。', '是的，我昨晚戴围巾（puts 错）。', '是的，我正戴围巾（语法错）。', '是的，我昨晚将戴围巾（时态错）。']),
      sp('w11-mon-sp5', 'What is the weather like today?', '今天天气怎么样？',
        ['It is cold and snowy today.', 'It was cold and snowy tomorrow.',
         'It will cold and snowy today.', 'It is cold and snowy yesterday.'], 0,
        'snowy /ˈsnəʊi/ 两个音节；weather 的 th 是浊音 /ð/',
        'today 用一般现在时 is；snowy 是「下雪的」，由 snow 加 -y 变来。',
        '用 It is ... 说今天的天气',
        ['今天又冷又下雪。', '明天又冷又下雪（时态错）。', '今天将冷又下雪（缺 be）。', '昨天又冷又下雪（时态错）。']),
    ],
  },
  'w11-mon-vocab': vocab('w11-mon-vocab', '高频词汇 · 上装 Tops（T恤 / 衬衫 / 女式衬衫 / 毛衣 / 夹克）', [
    wd('shirt', '/ʃɜːt/', '衬衫', '👔', 'My father wears a white shirt to work.',
      '我爸爸穿白衬衫上班。', ['T恤', '外套', '校服'], ['👕', '🧥', '🎽']),
    wd('blouse', '/blaʊz/', '女式衬衫', '👚', 'Her blouse is light and soft.',
      '她的女式衬衫又轻又软。', ['毛衣', '背心', '连衣裙'], ['🧶', '🎽', '👗']),
    wd('sweater', '/ˈswetə(r)/', '毛衣（英式也叫 jumper）', '🧶',
      'I put on my sweater on a cold day.', '天冷时我穿上毛衣。',
      ['夹克', '围巾', '短裤'], ['🧥', '🧣', '🩳']),
    wd('jacket', '/ˈdʒækɪt/', '夹克', '🧥', 'His jacket is blue and warm.',
      '他的夹克是蓝色的，很暖和。', ['外套', '帽子', '靴子'], ['🧥', '🧢', '🥾']),
    wd('coat', '/kəʊt/', '外套', '🧥', 'My thick coat keeps out the snow.',
      '我的厚外套挡住了雪。', ['背心', '袜子', '领带'], ['🎽', '🧦', '👔']),
  ]),
  'w11-mon-reading': reading('w11-mon-reading', '阅读理解 · 我的校服与衣柜',
    "Every Monday I wear my school uniform. It is a white shirt and a blue skirt. My brother wears a blue jacket and grey pants. Last winter it was very cold and snowy. I put on my thick coat, scarf and gloves. Today I am wearing my new red hoodie.",
    '每周一我都穿校服。它是一件白衬衫和一条蓝裙子。我哥哥穿蓝色夹克和灰裤子。去年冬天又冷又多雪。我穿上厚外套、围巾和手套。今天我正穿着我的新红色连帽卫衣。',
    [
      ch('w11-mon-rd1', 'What does the writer wear every Monday?',
        ['A school uniform', 'A thick coat', 'A swimsuit', 'Pajamas'], 0,
        '第一句 Every Monday I wear my school uniform. 直接给答案；every Monday 是一般现在时。'),
      ch('w11-mon-rd2', 'What did the writer put on last winter?',
        ['A T-shirt and shorts', 'A thick coat, scarf and gloves',
         'Sandals and a cap', 'A dress and a belt'], 1,
        'Last winter 提示一般过去时；原文是 thick coat, scarf and gloves。'),
      ch('w11-mon-rd3', 'Which sentence is in the present continuous tense?',
        ['Every Monday I wear my school uniform.', 'Last winter it was very cold.',
         'Today I am wearing my new red hoodie.', 'I put on my thick coat.'], 2,
        'am wearing = be + 动词 ing，是现在进行时；其余分别是一般现在、一般过去、一般过去。'),
      ch('w11-mon-rd4', 'What colour is the brother jacket?',
        ['Red', 'White', 'Blue', 'Grey'], 2,
        '原文 My brother wears a blue jacket and grey pants. 夹克是蓝色，裤子才是灰色。'),
    ]),
  'w11-mon-kb': kb('w11-mon-kb', '今天学的词，敲一遍', [
    fl('w11-mon-kb1', '外套：c______ [填完整单词]', 'coat', 'coat 外套；c-o-a-t，别漏了中间的 a。'),
    fl('w11-mon-kb2', '校服：u______ [填完整单词]', 'uniform', 'uniform 校服；uni- 表示「一」，大家穿一样的衣服。'),
    fl('w11-mon-kb3', '连帽卫衣：h______ [填完整单词]', 'hoodie', 'hoodie 连帽卫衣；hood 是帽子，加 -ie。'),
    fl('w11-mon-kb4', '背心：v______ [填完整单词]', 'vest', 'vest 背心；也可以指西装马甲。'),
  ], 4),
};

// ---------------------------------------------------------------- 周二
const TUE = {
  theme_cn: '四大时态复习② 一般过去时 · 小红帽（下）童话小短文与生词',
  'w11-tue-reading': reading('w11-tue-reading', '阅读理解 · Little Red Riding Hood (II) 小红帽（下）',
    "The wolf ran quickly to the grandmother's house. He swallowed the grandmother and put on her clothes. Little Red Riding Hood arrived and found something strange about her grandmother. Just then a hunter passed by and heard the noise. He rushed into the house and killed the wolf. The hunter saved both the girl and her grandmother.",
    '狼飞快地跑到外婆家。他吞下了外婆，然后穿上她的衣服。小红帽到了，发现外婆有点奇怪。就在这时，一位猎人经过，听见了响声。他冲进屋里，打死了狼。最后猎人救了小红帽和她的外婆。',
    [
      ch('w11-tue-rd1', 'What did the wolf put on?',
        ["The grandmother's clothes", 'A red hood', "A hunter's hat", 'A pair of boots'], 0,
        '原文 put on her clothes to pretend to be her：put on 是「穿上」，pretend 是「假装」。'),
      ch('w11-tue-rd2', 'Who killed the wolf?',
        ['The grandmother', 'A hunter', 'Little Red Riding Hood', 'A stranger'], 1,
        'hunter 猎人；原文 He rushed into the house and killed the wolf.'),
      ch('w11-tue-rd3', 'The little girl learned a lesson: she must never ___.',
        ['trust strangers easily', 'eat the wolf', 'wear a coat', "follow her mother's words"], 0,
        '原句：She must always follow her mother\'s words and never trust strangers easily. must 必须；hear 听见、lie 谎言、learn 学习、about 关于也都在生词表里。'),
      ch('w11-tue-rd4', 'Which word means 发现?',
        ['find', 'save', 'kill', 'rush'], 0,
        'find 发现（过去式 found，原句 she found something strange）；save 拯救，kill 杀死，rush 冲，arrive 到达。'),
    ]),
  'w11-tue-grammar': grammar('w11-tue-grammar', '语法 · 四大时态改错（一般现在 / 一般过去 / 现在进行 / 一般将来）', [
    ch('w11-tue-gr1', '改错：It is snowy yesterday, so I wear my coat and gloves.（选出正确改法）',
      ['is → was（yesterday 用一般过去时）', 'snowy → snow', 'coat → coats', 'gloves → glove'], 0,
      'yesterday 是过去时间，be 动词要变 was，wear 也要相应变 wore；snowy 是形容词「下雪的」没错。'),
    ch('w11-tue-gr2', '改错：My brother always wear a jacket to school.（选出正确改法）',
      ['wear → wears', 'always → yesterday', 'jacket → jackets', 'school → schools'], 0,
      'always 表示经常，用一般现在时；主语 my brother 是第三人称单数，动词加 -s。'),
    ch('w11-tue-gr3', '改错：Look! The children are play in the rain with their boots.（选出正确改法）',
      ['play → playing', 'are → were', 'rain → rains', 'boots → boot'], 0,
      'Look! 提示动作正在发生，现在进行时是 be + 动词 ing：are playing。'),
    ch('w11-tue-gr4', '改错：It is raining now. I am putting on my scarf and go out.（选出正确改法）',
      ['go → am going', 'is → was', 'putting → puting', 'scarf → scarfs'], 0,
      'and 连接两个并列动作，前面是 am putting，后面也要用 am going；put 双写 t 加 ing。'),
    ch('w11-tue-gr5', '改错：Last summer, she go to the beach in her swimsuit.（选出正确改法）',
      ['go → went', 'Last → Next', 'beach → beaches', 'swimsuit → swimsuits'], 0,
      'Last summer 是过去时间，go 的过去式是 went；swimsuit 泳衣是图片词汇表里的词。'),
    ch('w11-tue-gr6', 'There ___ a lot of snow next week. So I ___ my thick coat.',
      ['will be; will wear', 'is; wear', 'was; wore', 'is; wore'], 0,
      'next week 是将来时间，一般将来时用 will + 动词原形：will be / will wear。'),
  ], 6),
  'w11-tue-listening': listening('w11-tue-listening', '听力 · 小红帽（下）故事问答', [
    li('w11-tue-ls1', 'Listen to the dialogue. What did the wolf do first?',
      "Girl: What did the wolf do first? Boy: He ran quickly to the grandmother's house and swallowed her.",
      ['He ran to the house and swallowed her.', 'He put on a red hood.',
       'He killed the hunter.', 'He saved the girl.'], 0,
      'ran / swallowed 都是一般过去时；first 问「先做了什么」。'),
    li('w11-tue-ls2', 'Listen to the dialogue. Who saved both the girl and her grandmother?',
      'Boy: Who saved both Little Red Riding Hood and her grandmother? Girl: A hunter did.',
      ['A hunter', 'The wolf', 'The grandmother', 'A stranger'], 0,
      'both ... and ... 表示「两个都」；save 拯救。'),
    liPic('w11-tue-ls3', 'The hunter rushed into the house and killed the wolf.',
      ['🏹', '🐺', '👵', '🧺'], 0,
      'hunter 猎人，rushed into 冲进；选猎人这张图。'),
    liFill('w11-tue-ls4', 'Listen and fill in the blank: The hunter ___ both the girl and her grandmother.',
      'The hunter saved both Little Red Riding Hood and her grandmother.',
      'saved', 'save 拯救，一般过去时 saved；both ... and ... 两个都。'),
  ]),
  'w11-tue-kb': kb('w11-tue-kb', '阅读重点词，敲一遍', [
    fl('w11-tue-kb1', '狼：w______ [填完整单词]', 'wolf', 'wolf 狼；复数 wolves。'),
    fl('w11-tue-kb2', '猎人：h______ [填完整单词]', 'hunter', 'hunter 猎人；hunt 打猎 + er 表示人。'),
    fl('w11-tue-kb3', '响声：n______ [填完整单词]', 'noise', 'noise 声音、响声；heard the noise 听见响声。'),
    fl('w11-tue-kb4', '教训：l______ [填完整单词]', 'lesson', 'learned a lesson 吸取了一个教训。'),
  ], 4),
};

// ---------------------------------------------------------------- 周三
const WED = {
  theme_cn: '四大时态复习③ 现在进行时 / 一般将来时 · 鞋袜与配饰',
  'w11-wed-speaking': {
    name_cn: 'AI口语练习 · 现在正在穿 / 明天要穿', duration: 30,
    questions: [
      sp('w11-wed-sp1', 'What are you wearing now?', '你现在穿着什么？',
        ['I am wearing my new sneakers and a cap.', 'I wear my new sneakers every day.',
         'I wore my new sneakers yesterday.', 'I will wear my new sneakers.'], 0,
        'sneakers /ˈsniːkəz/ 运动鞋；cap 的 a 读 /æ/',
        'now 提示现在进行时：am wearing。sneakers 也可说 trainers。',
        '用 I am wearing ... 说现在穿的',
        ['我正穿着新运动鞋、戴着棒球帽。', '我每天穿新运动鞋。', '我昨天穿了新运动鞋。', '我会穿新运动鞋。']),
      sp('w11-wed-sp2', 'What will you wear tomorrow?', '明天你要穿什么？',
        ['I wear my swimsuit and sandals.', 'I wore my swimsuit and sandals.',
         'I am wearing my swimsuit and sandals.', 'I will wear my swimsuit and sandals.'], 3,
        'swimsuit /ˈswɪmsuːt/ 泳衣；sandals 凉鞋',
        'tomorrow 是将来时间，用一般将来时 will + 动词原形。',
        '用 I will wear ... 说明天穿的',
        ['我穿泳衣和凉鞋（一般现在）。', '我昨天穿了泳衣和凉鞋。', '我正穿着泳衣和凉鞋。', '我会穿泳衣和凉鞋。']),
      sp('w11-wed-sp3', 'Is it raining outside now?', '现在外面在下雨吗？',
        ['Yes, it is raining, so take an umbrella.', 'Yes, it rains yesterday.',
         'Yes, it rained tomorrow.', 'Yes, it will raining now.'], 0,
        'umbrella /ʌmˈbrelə/ 三个音节，重音在中间',
        'Look / now 提示现在进行时 is raining；rainy 是形容词「下雨的」。',
        '用 It is raining 回答',
        ['是的，正在下雨，带把伞吧。', '是的，昨天下雨（时态错）。', '是的，明天下过雨（错）。', '是的，将正在下雨（语法错）。']),
      sp('w11-wed-sp4', 'What are the children doing in the rain?', '孩子们在雨里做什么？',
        ['They play in the rain every day.', 'They played in the rain yesterday.',
         'They are playing in the rain with their boots.', 'They will playing in the rain.'], 2,
        'boots /buːts/ 靴子；playing 的 -ing 别读成 -in',
        '问「正在做什么」用现在进行时 are playing；with their boots 穿着他们的靴子。',
        '用 They are ...ing 回答',
        ['他们每天在雨里玩。', '他们昨天在雨里玩过。', '他们正穿着靴子在雨里玩。', '他们将正在玩（语法错）。']),
      sp('w11-wed-sp5', 'What will the weather be like next week?', '下周天气会怎样？',
        ['There will be a lot of snow next week.', 'There is a lot of snow last week.',
         'There was a lot of snow tomorrow.', 'There is a lot of snow next week.'], 0,
        'weather /ˈweðə(r)/；snow /snəʊ/ 别读成 /snɒ/',
        'next week 用一般将来时 There will be；a lot of snow 很多雪。',
        '用 There will be ... 说下周天气',
        ['下周会有很多雪。', '上周有很多雪（时态错）。', '明天曾有很多雪（错）。', '下周有很多雪（时态错）。']),
    ],
  },
  'w11-wed-vocab': vocab('w11-wed-vocab', '高频词汇 · 鞋袜 Shoes & Socks（鞋子 / 运动鞋 / 凉鞋 / 靴子 / 袜子）', [
    wd('shoes', '/ʃuːz/', '鞋子', '👟', 'My shoes are under the bed.',
      '我的鞋子在床底下。', ['袜子', '靴子', '手套'], ['🧦', '🥾', '🧤']),
    wd('sneakers', '/ˈsniːkəz/', '运动鞋（英式 trainers）', '👟',
      'I run in my white sneakers.', '我穿白色运动鞋跑步。',
      ['凉鞋', '连裤袜', '帽子'], ['🩴', '🧦', '🧢']),
    wd('sandals', '/ˈsændlz/', '凉鞋', '🩴', 'She wears sandals in summer.',
      '她夏天穿凉鞋。', ['靴子', '围巾', '腰带'], ['🥾', '🧣', '🪢']),
    wd('boots', '/buːts/', '靴子', '🥾', 'These boots keep my feet dry.',
      '这双靴子让我的脚保持干爽。', ['拖鞋', '领带', '背心'], ['🩴', '👔', '🎽']),
    wd('socks', '/sɒks/', '袜子', '🧦', 'I need clean socks and tights.',
      '我需要干净袜子和连裤袜。', ['手套', '帽子', '短裤'], ['🧤', '🧢', '🩳']),
  ]),
  'w11-wed-reading': reading('w11-wed-reading', '阅读理解 · 明天去雪山的行李',
    'It is Friday afternoon and I am packing my bag. Tomorrow we will visit the cold mountains. I will wear my thick coat and warm sweater. My sister is putting on her boots right now. She will take her scarf, gloves and a cap. We will not wear sandals or shorts there.',
    '现在是周五下午，我正在收拾书包。明天我们要去寒冷的山区。我会穿厚外套和暖和的毛衣。我妹妹此刻正穿上她的靴子。她会带上围巾、手套和棒球帽。在那里我们不会穿凉鞋或短裤。',
    [
      ch('w11-wed-rd1', 'What is the writer doing now?',
        ['Packing a bag', 'Wearing sandals', 'Killing a wolf', 'Reading a book'], 0,
        'am packing 是现在进行时；right now 也提示动作正在发生。'),
      ch('w11-wed-rd2', 'What will the writer wear tomorrow?',
        ['A T-shirt and shorts', 'A thick coat and warm sweater',
         'A swimsuit and sandals', 'A dress and a tie'], 1,
        'Tomorrow / will wear 提示一般将来时；原文 thick coat and warm sweater。'),
      ch('w11-wed-rd3', 'Which sentence is in the present continuous tense?',
        ['Tomorrow we will visit the cold mountains.', 'I will wear my thick coat.',
         'My sister is putting on her boots right now.', 'We will not wear sandals.'], 2,
        'is putting on = be + 动词 ing，现在进行时；put 双写 t 加 ing。'),
      ch('w11-wed-rd4', 'What will they NOT take to the mountains?',
        ['Scarf and gloves', 'A cap', 'Sandals and shorts', 'A thick coat'], 2,
        '最后一句 We will not wear sandals or shorts there.'),
    ]),
  'w11-wed-kb': kb('w11-wed-kb', '今天学的词，敲一遍', [
    fl('w11-wed-kb1', '棒球帽：c______ [填完整单词]', 'cap', 'cap 棒球帽；hat 是泛指的帽子。'),
    fl('w11-wed-kb2', '围巾：s______ [填完整单词]', 'scarf', 'scarf 围巾；复数 scarves。'),
    fl('w11-wed-kb3', '手套：g______ [填完整单词]', 'gloves', 'gloves 手套，成双出现，常用复数。'),
    fl('w11-wed-kb4', '腰带：b______ [填完整单词]', 'belt', 'belt 腰带；tie 是领带。'),
  ], 4),
};

// ---------------------------------------------------------------- 周四
const THU = {
  theme_cn: '四大时态综合单选 · 四季与天气表达（Four Seasons）',
  'w11-thu-reading': reading('w11-thu-reading', '阅读理解 · Four Seasons 四季小诗',
    'Spring is here and the weather is warm. Raindrops make a rainy day in spring. Summer is hot and the sunshine makes a sunny day. Fall is cool and all the leaves are yellow. Winter is cold and cloudy, with a lot of snow. Windblown trees make a windy day in fall.',
    '春天来了，天气暖和。雨滴带来春雨绵绵的一天。夏天炎热，阳光带来晴朗的一天。秋天凉爽，所有叶子都变黄了。冬天寒冷多云，还下很多雪。被风吹动的树带来秋天有风的一天。',
    [
      ch('w11-thu-rd1', 'Which season is cool with yellow leaves?',
        ['Spring', 'Summer', 'Fall', 'Winter'], 2,
        'Fall（也可说 autumn）秋天；cool 凉爽，all the leaves are yellow。'),
      ch('w11-thu-rd2', 'What makes a sunny day?',
        ['Sunshine', 'Raindrops', 'Cloudbank', 'Windblown trees'], 0,
        'sunshine 阳光 → sunny 晴朗的；raindrops 雨滴 → rainy。'),
      ch('w11-thu-rd3', "It's cold, it's cold. Which season is it?",
        ['Spring', 'Summer', 'Fall', 'Winter'], 3,
        "小诗原句 Winter's here, winter's here. It's cold, it's cold."),
      ch('w11-thu-rd4', 'Which word means 多云的?',
        ['cloudy', 'windy', 'rainy', 'snowy'], 0,
        'cloud + y = cloudy 多云的；wind + y = windy 有风的，snow + y = snowy 下雪的。'),
    ]),
  'w11-thu-grammar': grammar('w11-thu-grammar', '语法 · 时态与天气单选（含改错卷 6~10 题）', [
    ch('w11-thu-gr1', "— What's the weather like today? — It's ___. You'd better put on your sweater.",
      ['hot', 'cold', 'sunny', 'rainy'], 1,
      "You'd better put on your sweater（最好穿上毛衣）说明天冷，选 cold。"),
    ch('w11-thu-gr2', 'I usually ___ my pajamas before I go to bed.',
      ['wear', 'wore', 'am wearing', 'will wore'], 0,
      'usually 表示习惯，用一般现在时；主语 I 用动词原形 wear。pajamas 睡衣，也可写 pyjamas。'),
    ch('w11-thu-gr3', 'Look! It ___ outside. Please take an umbrella and wear your raincoat.',
      ['rains', 'rained', 'is raining', 'will rain'], 2,
      'Look! 提示动作正在发生，用现在进行时 is raining。'),
    ch('w11-thu-gr4', '— ___ you ___ your sneakers yesterday? — No, I didn\'t. I wore my boots.',
      ['Do; wear', 'Did; wear', 'Will; wear', 'Are; wearing'], 1,
      "yesterday 和答句 No, I didn't 都提示一般过去时：Did + 动词原形。"),
    ch('w11-thu-gr5', 'There ___ a lot of snow next week. So I ___ my thick coat.',
      ['will be; will wear', 'is; wear', 'was; wore', 'is; wore'], 0,
      'next week 用一般将来时：There will be ... / will wear。'),
    ch('w11-thu-gr6', 'Listen! The children ___ in the rain with their boots.',
      ['play', 'plays', 'are playing', 'played'], 2,
      'Listen! 是现在进行时的标志词：are playing。'),
  ], 6),
  'w11-thu-listening': listening('w11-thu-listening', '听力 · 四季天气对话', [
    li('w11-thu-ls1', 'Listen to the dialogue. What is the weather like today?',
      'Boy: What is the weather like today? Girl: It is cold and snowy, so wear your thick coat.',
      ['Cold and snowy', 'Hot and sunny', 'Cool and windy', 'Warm and rainy'], 0,
      'cold 冷，snowy 下雪的；snow + y 变形容词。'),
    li('w11-thu-ls2', 'Listen to the dialogue. What does Mike wear in summer?',
      'Girl: What do you wear in summer? Boy: I wear shorts, sandals and a T-shirt.',
      ['Shorts, sandals and a T-shirt', 'A thick coat and boots',
       'Pajamas and a sweater', 'A uniform and a tie'], 0,
      'summer 夏天 → hot → shorts 短裤 / sandals 凉鞋 / T-shirt T恤。'),
    liPic('w11-thu-ls3', 'Raindrops make a rainy day in spring.',
      ['🌧️', '☀️', '❄️', '💨'], 0,
      'raindrops 雨滴 → rainy 下雨的；选雨滴这张图。'),
    liFill('w11-thu-ls4', 'Listen and fill in the blank: Winter is cold and ___, with a lot of snow.',
      'Winter is cold and cloudy, with a lot of snow.',
      'cloudy', 'cloud + y = cloudy 多云的；四季小诗里的原句。'),
  ]),
  'w11-thu-kb': kb('w11-thu-kb', '下装 Bottoms 重点词，敲一遍（裤子 / 牛仔裤 / 短裤 / 裙子）', [
    fl('w11-thu-kb1', '裤子（pants / t______）：t______ [填完整单词]', 'trousers',
      'trousers 裤子，英式说法；美式说 pants，两者都要认得。'),
    fl('w11-thu-kb2', '牛仔裤：j______ [填完整单词]', 'jeans', 'jeans 牛仔裤；常以复数形式出现。'),
    fl('w11-thu-kb3', '短裤：s______ [填完整单词]', 'shorts', 'shorts 短裤；short 是「短」+ s。'),
    fl('w11-thu-kb4', '裙子：s______ [填完整单词]', 'skirt', 'skirt 裙子；dress 是连衣裙。'),
  ], 4),
};

// ---------------------------------------------------------------- 周五
const FRI = {
  theme_cn: '不定代词专项：both/all · each/every · some/any · either/neither · none/no',
  'w11-fri-grammar': grammar('w11-fri-grammar', '语法 · 不定代词改错（含练习卷 16~20 题）', [
    ch('w11-fri-gr1', 'In autumn, the weather is cool, and ___ the leaves are yellow.',
      ['all', 'both', 'either', 'neither'], 0,
      '叶子是三者以上「全部」，用 all the leaves；both 只用于两者。'),
    ch('w11-fri-gr2', '改错：Both of the three shirts is very beautiful.（选出正确改法）',
      ['Both → All，is → are', 'three → two', 'shirts → shirt', 'is → was'], 0,
      '三件衬衫是三者以上，要用 All of ... are；both 只指两者。'),
    ch('w11-fri-gr3', '改错：I have no coats, but I have any sweaters for the cold winter.（选出正确改法）',
      ['any → some', 'no → none', 'but → and', 'sweaters → sweater'], 0,
      '肯定句用 some；any 一般用于疑问句和否定句。no coats = not any coats。'),
    ch('w11-fri-gr4', '改错：Every of the two pairs of boots is wet.（选出正确改法）',
      ['Every → Each', 'two → three', 'is → are', 'boots → boot'], 0,
      'each 可以和 of 连用：each of the two；every 不能说 every of。'),
    ch('w11-fri-gr5', "改错：Neither of them are thirsty, so they don't want some milk.（选出正确改法）",
      ['are → is，some → any', 'Neither → Both', 'thirsty → thirstily', 'milk → milks'], 0,
      'neither 作主语谓语用单数 is；否定句里 some 要改成 any。'),
    ch('w11-fri-gr6', '___ of the four coats is clean, so I have ___ coat to wear.',
      ['None; no', 'Neither; no', 'All; no', 'Both; any'], 0,
      'none of + 三者以上「一个也没有」；no + 名词 = not any。neither 只用于两者。'),
    ch('w11-fri-gr7', '___ student in my class has a uniform, and ___ of them wears it on Monday.',
      ['Every; each', 'Both; every', 'All; every', 'Either; each'], 0,
      'every + 单数名词「每一个」；each of them 后接单数动词 wears。'),
  ], 7),
  'w11-fri-listening': listening('w11-fri-listening', '听力 · 衣物店里的 both / all / either', [
    li('w11-fri-ls1', 'Listen to the dialogue. Does she want both jackets?',
      'Boy: Do you want the black jacket or the red one? Girl: Either is OK. I just want something warm.',
      ['No, either is OK.', 'Yes, she wants both.', 'Neither is warm.', 'She wants all three.'], 0,
      'either 两者中任意一个；neither 是两者都不，both 是两者都要。'),
    li('w11-fri-ls2', 'Listen to the dialogue. Is there any food in the fridge?',
      'Girl: I am always hungry after school. Boy: But there is no food in the fridge.',
      ['No, there is no food.', 'Yes, there is some food.',
       'Yes, there is any food.', 'Yes, there are two cakes.'], 0,
      'no + 名词 = not any；否定含义用 no，不用 any。'),
    liPic('w11-fri-ls3', 'I put on my pajamas before I go to bed.',
      ['🛏️', '🏊', '🏫', '🍽️'], 0,
      'pajamas 睡衣，go to bed 上床睡觉；选床这张图。'),
    liFill('w11-fri-ls4', 'Listen and fill in the blank: ___ of the four coats is clean.',
      'None of the four coats is clean, so I have no coat to wear.',
      'none', 'none of + 三者以上「一个也没有」；no 后面直接跟名词。'),
  ]),
  'w11-fri-ket_pet': {
    name_cn: 'KET/PET题型 · 不定代词单选（含练习卷 21~25 题）', duration: 10,
    questions: [
      ch('w11-fri-kp1', "KET: There are many clothes on the bed, but I don't like ___ of them.",
        ['all', 'both', 'any', 'none'], 2,
        "否定句「一个也不喜欢」用 not ... any；not all 是「不全喜欢」，意思不同。"),
      ch('w11-fri-kp2', 'KET: Each student in my class ___ a school uniform.',
        ['have', 'has', 'are having', 'have had'], 1,
        'each + 单数名词作主语，谓语用第三人称单数 has。'),
      ch('w11-fri-kp3', 'KET: — Which jacket do you want, the black one or the red one? — ___ is OK.',
        ['Both', 'Either', 'Neither', 'All'], 1,
        '两件里随便哪一件都行用 either；both 是两件都要，neither 是两件都不要。'),
      ch('w11-fri-kp4', 'KET: I am always hungry after school, but there is ___ food in the fridge.',
        ['some', 'any', 'no', 'none'], 2,
        'but 表转折，说明冰箱里「没有」食物：no + 名词。none 后面不直接跟名词。'),
      ch('w11-fri-kp5', "KET: — Would you like ___ pajamas for the night? — Yes, please. But I don't have ___ money with me.",
        ['some; any', 'any; some', 'some; some', 'any; any'], 0,
        '礼貌请求/邀请用 some；否定句用 any。pajamas 睡衣也可写 pyjamas。'),
    ],
  },
  'w11-fri-writing': {
    id: 'w11-fri-writing', name_cn: '背诵作文 · 写给 Sam 的四季穿衣信',
    type: 'writing_template', duration: 15,
    title: 'Dear Sam（四季穿衣小作文 · 全文背默）',
    requirement_cn: '先把整封信读三遍，再把 5 个词填回去，最后背诵全文。五个空全是这一周练的四季、衣物和不定代词！',
    keywords: ['spring', 'jacket', 'boots', 'both', 'no'],
    keywords_cn: ['春天', '夹克', '靴子', '两个都', '没有一个'],
    template: 'Dear Sam, In {{1}} it is warm and I wear a light {{2}}. In winter I put on my {{3}} and thick coat. I like {{4}} summer and winter, but {{5}} season is as windy as fall. Please write and tell me your favourite clothes. Yours, Amy.',
    blanks: [
      { id: 1, hint_cn: '春天', hint_en: 'spring', answer: 'spring' },
      { id: 2, hint_cn: '夹克', hint_en: 'jacket', answer: 'jacket' },
      { id: 3, hint_cn: '靴子', hint_en: 'boots', answer: 'boots' },
      { id: 4, hint_cn: '两个都', hint_en: 'both', answer: 'both' },
      { id: 5, hint_cn: '没有一个', hint_en: 'no', answer: 'no' },
    ],
    full_text: 'Dear Sam, In spring it is warm and I wear a light jacket. In winter I put on my boots and thick coat. I like both summer and winter, but no season is as windy as fall. Please write and tell me your favourite clothes. Yours, Amy.',
    full_text_cn: '亲爱的 Sam：春天很暖和，我穿一件薄夹克。冬天我穿上靴子和厚外套。夏天和冬天我都喜欢，但没有哪个季节像秋天那样多风。请写信告诉我你最喜欢的衣服。你的，Amy。',
    explanation_cn: 'both ... and ... 连接两个并列的季节；no season is as windy as fall 用原级 as ... as 表示比较，意思是「没有季节像秋天这么多风」。',
    explanation_en: 'Use "both ... and ..." for two things together, and "as + adjective + as" for equal comparison.',
  },
  'w11-fri-kb': kb('w11-fri-kb', '本周重点词，敲一遍', [
    fl('w11-fri-kb1', '连衣裙：d______ [填完整单词]', 'dress', 'dress 连衣裙；skirt 只是半身裙。'),
    fl('w11-fri-kb2', '领带：t______ [填完整单词]', 'tie', 'tie 领带；也可作动词「系」。'),
    fl('w11-fri-kb3', '睡衣（pajamas / p______）：p______ [填完整单词]', 'pyjamas',
      'pyjamas 是英式拼写，美式写 pajamas，两个都要认得。'),
    fl('w11-fri-kb4', '泳衣：s______ [填完整单词]', 'swimsuit', 'swim 游泳 + suit 衣服 = swimsuit 泳衣。'),
  ], 4),
};

// ---------------------------------------------------------------- 周六
const SAT = {
  theme_cn: '形容词三级：原级 as…as / 比较级 -er / 最高级 -est（含练习卷 11~15 题）',
  'w11-sat-speaking': {
    name_cn: 'AI口语练习 · 比一比、最最最', duration: 30,
    questions: [
      sp('w11-sat-sp1', 'Which is heavier, the sweater or the jacket?', '毛衣和夹克哪个更重？',
        ['The sweater is heavier than the jacket.', 'The sweater is heavy than the jacket.',
         'The sweater is more heavy than the jacket.', 'The sweater is heaviest than the jacket.'], 0,
        'heavier /ˈheviə/ 重音在第一个音节',
        '两者比较用比较级 heavier（heavy 变 y 为 i 加 -er），后面接 than。',
        '用 A is heavier than B 回答',
        ['毛衣比夹克重。', '毛衣比夹克重（没用比较级）。', '毛衣比夹克重（more heavy 错）。', '毛衣比夹克重（最高级错）。']),
      sp('w11-sat-sp2', 'Is this T-shirt cheaper than that coat?', '这件 T 恤比那件外套便宜吗？',
        ['Yes, this T-shirt is much cheaper than that coat.',
         'Yes, this T-shirt is much more cheap than that coat.',
         'Yes, this T-shirt is cheapest than that coat.',
         'Yes, this T-shirt is cheap than that coat.'], 0,
        'cheaper /ˈtʃiːpə/；much 用来加强比较级',
        'cheap 的比较级是 cheaper，不能说 more cheap；much 可以修饰比较级。',
        '用 much cheaper than 回答',
        ['是的，这件 T 恤便宜得多。', '是的（more cheap 错）。', '是的（最高级错）。', '是的（原级错）。']),
      sp('w11-sat-sp3', 'Which book is the most interesting one?', '哪本书最有趣？',
        ['This book is the most interesting book I have ever read.',
         'This book is the more interesting book I have ever read.',
         'This book is interestinger than that one.',
         'This book is most interesting than that one.'], 0,
        'interesting /ˈɪntrəstɪŋ/ 三个音节，最高级用 the most',
        '多音节形容词最高级用 the most + 原级；ever read 提示「读过的所有书里」。',
        '用 the most interesting 回答',
        ['这是我读过的最有趣的书。', '这是更有趣的书（比较级错）。', '这本比那本有趣（构词错）。', '这本最有趣（缺 the / than 错）。']),
      sp('w11-sat-sp4', 'Is your jacket nicer than mine?', '你的夹克比我的好看吗？',
        ['Yes, my jacket is nicer than yours.', 'Yes, my jacket is more nicer than yours.',
         'Yes, my jacket is nicest than yours.', 'Yes, my jacket is more nice than yours.'], 0,
        'nicer /ˈnaɪsə/；以 e 结尾只加 -r',
        'nice 以不发音的 e 结尾，比较级只加 -r：nicer；不能叠加 more。',
        '用 nicer than 回答',
        ['是的，我的夹克比你的好看。', '是的（more nicer 重复比较）。', '是的（最高级错）。', '是的（more nice 错）。']),
      sp('w11-sat-sp5', 'Which hat is the cheaper of the two?', '两顶帽子哪顶更便宜？',
        ['This hat is the cheaper of the two.', 'This hat is the cheapest of the two.',
         'This hat is cheaper of three.', 'This hat is the more cheap of the two.'], 0,
        'of the two 两者比较时，用 the + 比较级',
        '两者之中「较…的那个」用 the + 比较级 + of the two；三者以上才用最高级。',
        '用 the cheaper of the two 回答',
        ['这顶是两顶里较便宜的。', '这顶是两顶里最便宜的（最高级错）。', '这顶在三顶里较便宜（范围错）。', '这顶较便宜（more cheap 错）。']),
    ],
  },
  'w11-sat-vocab': vocab('w11-sat-vocab', '高频词汇 · 形容词原级（便宜 / 重 / 开心 / 长 / 有趣）', [
    wd('cheap', '/tʃiːp/', '便宜的', '💰', 'This T-shirt is much cheaper than that coat.',
      '这件 T 恤比那件外套便宜得多。', ['昂贵的', '重的', '长的'], ['💎', '🏋️', '📏']),
    wd('heavy', '/ˈhevi/', '重的', '🏋️', 'Which is heavier, the sweater or the jacket?',
      '毛衣和夹克哪个更重？', ['轻的', '便宜的', '短的'], ['🪶', '💰', '📏']),
    wd('happy', '/ˈhæpi/', '开心的', '😊', 'She is the happiest girl in our class.',
      '她是我们班最开心的女孩。', ['伤心的', '生气的', '累的'], ['😢', '😠', '😴']),
    wd('long', '/lɒŋ/', '长的', '📏', 'The Nile is the longest river in the world.',
      '尼罗河是世界上最长的河。', ['短的', '高的', '宽的'], ['📐', '📈', '🔲']),
    wd('interesting', '/ˈɪntrəstɪŋ/', '有趣的', '📖',
      'This is the most interesting book I have ever read.', '这是我读过的最有趣的书。',
      ['无聊的', '困难的', '容易的'], ['😴', '🧩', '✅']),
  ]),
  'w11-sat-reading': reading('w11-sat-reading', '阅读理解 · 衣柜里比一比',
    'This red T-shirt is cheaper than that blue coat. The wool sweater is heavier than the thin jacket. My new boots are nicer than my old sneakers. Winter is the coldest season of the four. Spring is warmer than winter, but cooler than summer. This is the most interesting book I have ever read.',
    '这件红 T 恤比那件蓝外套便宜。羊毛毛衣比薄夹克重。我的新靴子比旧运动鞋好看。冬天是四季里最冷的。春天比冬天暖，但比夏天凉。这是我读过的最有趣的书。',
    [
      ch('w11-sat-rd1', 'Which is cheaper?',
        ['The blue coat', 'The red T-shirt', 'The wool sweater', 'The new boots'], 1,
        '第一句 This red T-shirt is cheaper than that blue coat.'),
      ch('w11-sat-rd2', 'Which sentence uses the superlative?',
        ['This red T-shirt is cheaper than that blue coat.',
         'The wool sweater is heavier than the thin jacket.',
         'Winter is the coldest season of the four.',
         'Spring is warmer than winter.'], 2,
        'the coldest 是最高级；of the four 表示三者以上范围。'),
      ch('w11-sat-rd3', 'How is spring compared with summer?',
        ['Spring is hotter than summer.', 'Spring is cooler than summer.',
         'Spring is as hot as summer.', 'Spring is the hottest.'], 1,
        '原文 Spring is warmer than winter, but cooler than summer.'),
      ch('w11-sat-rd4', 'Which word is the comparative of heavy?',
        ['heavy', 'heavier', 'heaviest', 'more heavy'], 1,
        'heavy 变 y 为 i 加 -er → heavier；最高级 heaviest。'),
    ]),
  'w11-sat-kb': kb('w11-sat-kb', '今天学的词形，敲一遍', [
    fl('w11-sat-kb1', 'cheap 的比较级：c______ [填完整单词]', 'cheaper',
      'cheap → cheaper → cheapest；不能说 more cheap。'),
    fl('w11-sat-kb2', 'heavy 的最高级：h______ [填完整单词]', 'heaviest',
      'heavy 变 y 为 i：heavier / heaviest。'),
    fl('w11-sat-kb3', 'good 的比较级：b______ [填完整单词]', 'better',
      'good / well → better → best，是不规则变化。'),
    fl('w11-sat-kb4', 'bad 的最高级：w______ [填完整单词]', 'worst',
      'bad → worse → worst；many / much → more → most，little → less → least。'),
  ], 4),
};

// ---------------------------------------------------------------- 周日
const SUN = {
  theme_cn: '四季与天气表达 · 全周知识点综合复习（完形填空）',
  'w11-sun-vocab': vocab('w11-sun-vocab', '高频词汇 · Four Seasons 四季与天气', [
    wd('spring', '/sprɪŋ/', '春天', '🌱', "Spring's here, spring's here. It's warm.",
      '春天来了，春天来了，天气暖和。', ['夏天', '秋天', '冬天'], ['☀️', '🍂', '❄️']),
    wd('summer', '/ˈsʌmə(r)/', '夏天', '☀️', "Summer's here. Sunshine makes a sunny day.",
      '夏天来了，阳光带来晴朗的一天。', ['春天', '冬天', '秋天'], ['🌱', '❄️', '🍂']),
    wd('autumn', '/ˈɔːtəm/', '秋天（美式 fall）', '🍂',
      "Fall's here, fall's here. It's cool.", '秋天来了，秋天来了，天气凉爽。',
      ['春天', '夏天', '冬天'], ['🌱', '☀️', '❄️']),
    wd('winter', '/ˈwɪntə(r)/', '冬天', '❄️',
      "Winter's here. Cloudbank makes a cloudy day.", '冬天来了，云层带来多云的一天。',
      ['春天', '夏天', '秋天'], ['🌱', '☀️', '🍂']),
    wd('weather', '/ˈweðə(r)/', '天气', '🌤️', "What's the weather like today? It's snowy.",
      '今天天气怎么样？下雪了。', ['季节', '温度', '风'], ['📅', '🌡️', '💨']),
  ]),
  'w11-sun-cloze': {
    id: 'w11-sun-cloze', name_cn: '完形填空 · 旧衣交换日里的比较级与不定代词',
    type: 'cloze', duration: 10,
    passage: 'Last Sunday we had a clothes swap at school. This T-shirt is much 1___ than that coat. Which is 2___, the sweater or the jacket? The book is the 3___ book I have ever read. My jacket is 4___ than yours. This hat is the 5___ of the two. 6___ of the four coats is clean, so I have no coat to wear.',
    passage_cn: '上周日我们在学校办了一场旧衣交换活动。这件 T 恤比那件外套便宜得多。毛衣和夹克，哪一件更重？这是我读过的最有趣的一本书。我的夹克比你的好看。这顶帽子是两顶里较便宜的。四件外套没有一件是干净的，所以我没外套可穿了。',
    questions: [
      ch('w11-sun-cl1', '1___', ['cheaper', 'more cheap', 'cheapest', 'cheap'], 0,
        'much + 比较级；cheap 的比较级是 cheaper，后面有 than。', '完形填空 · 比较级'),
      ch('w11-sun-cl2', '2___', ['heavy', 'heavier', 'heaviest', 'more heavy'], 1,
        '两者比较用比较级 heavier；heavy 变 y 为 i 加 -er。', '完形填空 · 比较级'),
      ch('w11-sun-cl3', '3___', ['more interesting', 'most interesting', 'interesting', 'interestinger'], 1,
        'the + 最高级，多音节用 the most interesting；ever read 提示范围。', '完形填空 · 最高级'),
      ch('w11-sun-cl4', '4___', ['more nicer', 'nicer', 'nicest', 'more nice'], 1,
        'nice 以 e 结尾只加 -r：nicer；不能再叠 more。', '完形填空 · 比较级'),
      ch('w11-sun-cl5', '5___', ['cheapest', 'cheaper', 'cheap', 'more cheap'], 1,
        'of the two 两者之中用 the + 比较级：the cheaper。', '完形填空 · 两者比较'),
      ch('w11-sun-cl6', '6___', ['None', 'No', 'Neither', 'Both'], 0,
        'none of + 四件（三者以上）「一件也没有」；no 后面直接跟名词。', '完形填空 · none / no'),
    ],
  },
  'w11-sun-kb': kb('w11-sun-kb', '本周天气词，敲一遍', [
    fl('w11-sun-kb1', '下雨的：r______ [填完整单词]', 'rainy', 'rain 雨 + y = rainy；raindrops 雨滴。'),
    fl('w11-sun-kb2', '晴朗的：s______ [填完整单词]', 'sunny', 'sunshine 阳光 → sunny；注意双写 n。'),
    fl('w11-sun-kb3', '有风的：w______ [填完整单词]', 'windy', 'wind 风 + y = windy；windblown 被风吹的。'),
    fl('w11-sun-kb4', '多云的：c______ [填完整单词]', 'cloudy', 'cloud 云 + y = cloudy；cloudbank 云层。'),
    fl('w11-sun-kb5', '下雪的：s______ [填完整单词]', 'snowy', 'snow 雪 + y = snowy；It is snowy yesterday 要改成 was。'),
  ], 5),
};

// ---------------------------------------------------------------- 应用
const THEMES = [MON, TUE, WED, THU, FRI, SAT, SUN];
W.forEach((day, i) => {
  const t = THEMES[i] || {};
  if (t.theme_cn) day.theme_cn = t.theme_cn;
  (day.modules || []).forEach((mm) => {
    const rep = t[mm.id];
    if (!rep) return;
    Object.keys(rep).forEach((k) => { if (k !== 'theme_cn') mm[k] = rep[k]; });
  });
});

// 30 个真实动作校验（verify-weeks.js v241 红线），与原骨架口径完全一致
function splitEN(t) {
  return String(t || '').replace(/\s+/g, ' ').match(/[^.!?]+[.!?]+["']?(?=\s|$)/g) || [String(t)];
}
function units(day) {
  let n = 0;
  (day.modules || []).forEach((m) => {
    if (m.words) n += m.words.length;
    if (m.questions) n += m.questions.length;
    if (m.blanks) n += m.blanks.length;
    if (m.passage) n += 2 * splitEN(m.passage).length;
    if (m.type === 'writing_template') n += splitEN(m.full_text).length;
    if (m.type === 'writing_drill') n += splitEN(m.full_text).length;
  });
  return n;
}
W.forEach((d, i) => {
  const u = units(d);
  if (u !== 30) throw new Error('第 ' + (i + 1) + ' 天真实动作 = ' + u + '，应为 30');
});

let out = src.replace(m[0], 'const WEEK11 = ' + JSON.stringify(W) + ';\nconst HOMEWORK_WEEKS');
// 完形填空的逐句参考译文另有一张 CLOZE_SENTENCE_CN 表（v127），
// 换了文章必须同步换 7 句，否则逐句翻译会拿旧课文的中文去配新句子。
const CLOZE_CN_11 = [
  '上周日我们在学校办了一场旧衣交换活动。',
  '这件 T 恤比那件外套便宜得多。',
  '毛衣和夹克，哪一件更重？',
  '这是我读过的最有趣的一本书。',
  '我的夹克比你的好看。',
  '这顶帽子是两顶里较便宜的。',
  '四件外套没有一件是干净的，所以我没外套可穿了。',
];
out = out.replace(/"w11-sun-cloze":\[[^\]]*\]/,
  '"w11-sun-cloze":' + JSON.stringify(CLOZE_CN_11));
if (out.indexOf('"w11-sun-cloze":["上周日我们在学校办了一场旧衣交换活动。"') < 0) {
  throw new Error('CLOZE_SENTENCE_CN 的 w11 译文没替换成功');
}
fs.writeFileSync(DATA, out);
console.log('✅ WEEK11 已替换为 v249 复习专题，7 天每天 30 个真实动作。');
W.forEach((d, i) => console.log('  ' + d.day_cn + ' · ' + d.theme_cn));
