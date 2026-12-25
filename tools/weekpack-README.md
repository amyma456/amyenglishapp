# 周包自动出题机制（weekpack）

家长 2026-10-29 要求：**不用每周催「继续」，每周围度必须是新题**。
本目录就是这套机制的落点。每周只要往 `tools/weekpacks/wN/` 放 7 天内容，
一条命令合入题库，剩下的校验/发版照旧。

## 一条命令

```bash
node tools/weekpack-apply.js w7 --dry   # 只校验，不写
node tools/weekpack-apply.js w7         # 校验通过才写入 public/data.js
```

脚本会自动：
1. 按 W1~W5 的骨架生成模块（id / 中文名 / 时长 / 题型），
2. 生成词卡 8 个阶段（看图选词 ×2、选中文 ×2、跟读字母、拼音节、补全拼写），
   干扰项取自同一天其它 4 个词的 emoji / 释义，并做确定性洗牌；
3. 生成写作 `blanks` 与 `full_text`（由模板 + 关键词拼回，保证能对上）；
4. 把完形的 `sentences_cn` 写进 `CLOZE_SENTENCE_CN`（逐句译文表，缺了 cloze 评分会是 0 分）；
5. 幂等合入 `public/data.js`：替换同名 `const WEEKn`，并更新 `HOMEWORK_WEEKS`。

## 目录结构

```
tools/weekpacks/w6/
  meta.json     { "id": "w6", "week": 6, "startDate": "2026-11-02" }
  day0.json     周一 … day6.json 周日
```

## 每天必须满足（校验器会拦）

| 项 | 要求 |
|---|---|
| 真实动作 | 每天 **恰好 30**：词 + 题 + 空 + 课文句×2 + 作文句 |
| **键盘拼写** | **每天 3~6 道**（`spell` 模块，v165 起），任何一天不许没有，也不许堆在同一天；全周 ≥20 道 |
| **听力题型** | 每套听力 **≥2 种题型**，全周 **≥3 类**：「听对话问答」「听句子选图」「听录音填空」；「听原句选原句」类不超过 40% |
| 阅读 | 4~5 篇/周，每篇 **6 句**、4 题、必须有 `passage_cn` |
| 完形 | 1 篇/周（周日），**7 句**、6 个空 `1___`…`6___`、`sentences_cn` 7 句 |
| 词汇 | 每周 20 词（周一/周三/周六 各 5，周日 5），必须有 phonetic/meaning/emoji/example/hint_cn/syllables |
| 口语 | 每天 5 题，每题 4 选项 + options_cn + answer_cn_hint + pronunciation_tips |
| 写作 | 5 个关键词 = 5 个空，模板 `{{1}}`…`{{5}}` |
| 跨周查重 | W1~W4 之间严查；W5 起内容承接，新周只要题材全新即可 |

### v165 起的每日标准骨架（家长 2026-10-29）

```
周一 口语5 + 词汇5 + 阅读16 + 拼写4        = 30
周二 阅读16 + 语法6 + 听力4 + 拼写4        = 30
周三 口语5 + 词汇5 + 阅读16 + 拼写4        = 30
周四 阅读16 + 语法6 + 听力4 + 拼写4        = 30
周五 语法7 + 听力4 + KET5 + 写作10 + 拼写4 = 30
周六 口语5 + 词汇5 + 阅读16 + 拼写4        = 30
周日 词汇5 + 完形20 + 拼写5               = 30
```

拼写题优先考**当天刚学的词**（词汇日直接取当天 5 词里的 4 个），
非词汇日取当天阅读/写作里的重点词，做到"学了就敲"。

### 听力四类题的写法

**v167 起听力题干一律写英文**（家长 2026-10-30：「所有这样的听力的问句都给写成英文」），
不许再用中文题干。四类的固定写法：

```jsonc
// ① 听对话问答：audio_text 里带说话人，题干用英文问「Listen to the dialogue. ……?」
{ "question": "Listen to the dialogue. How much is the story book?",
  "audio_text": "Boy: How much is this story book? Woman: It's twenty yuan. Boy: Great, I'll pay with my phone.",
  "options": ["Twenty yuan", "Twelve yuan", "Thirty yuan", "Two yuan"], "answer": 0 }

// ② 听句子选图：picture_options = true，options 是 4 张不同 emoji
{ "question": "Which picture matches the sentence you hear?",
  "audio_text": "My sister is cutting the red paper with a pair of scissors.",
  "picture_options": true, "options": ["✂️","🖌️","📏","🔪"], "answer": 0 }

// ③ 听录音填空：type = fill，题干里留 ___，答案必须原样出现在 audio_text 里
{ "question": "Listen and fill in the blank: The money leaves your ___ in a second.",
  "type": "fill", "answer": "wallet",
  "audio_text": "The money leaves your wallet in a second." }

// ④ 复述题（老题型，现在最多占听力的 40%）
{ "question": "Which sentence do you hear?", "audio_text": "…", "options": ["…", "…", "…", "…"], "answer": 0 }
```

**对话必须用说话人标签写（v166 起前端按角色分声部朗读）**：

- 标签只有这些：`Boy:` `Girl:` `Man:` `Woman:` `Mum:` `Dad:` `Grandma:`
  `Grandpa:` `Teacher:` `Shopkeeper:` 等（见 `app.js` 的 `DLG_ROLE`）。
- 标签**不会被念出来**（`_ttsText` 兜底剥离），所以可以放心写在 `audio_text` 里。
- 男女按角色自动换嗓子：`Boy`→男童、`Girl`→女童、`Man/Dad/Grandpa`→成年男、
  `Woman/Mum/Grandma/Teacher`→成年女。**一段对话里至少要出现一男一女**，
  否则听起来还是一个人（`verify-weeks.js` 会查）。
- 标签要用英文半角冒号 + 一个空格，台词直接跟在后面；台词里称呼别人
  （"Mum, why …?"）不带冒号，不会被误当标签。

## 已用题材（新周请避开）

- W1~W4：熊猫/竹子、故宫/长城、恐龙/天文、海岛/海豚、茶、汉字、环保、健康生活
- W5：AI 口语（大奖/校服/发明/环保）、故宫、健康生活写作、汉字完形
- W6（2026-11-02）：中国高铁、移动支付、二十四节气、**剪纸**（周四阅读）、中国空间站、端午节写作、社区图书馆志愿日完形
- W7（2026-11-09）：京杭大运河、皮影戏、沙漠治沙、城市绿道、上海地铁（实际按家长指定改为代词/合成代词/Dear Lucy 作文）
- W8（2026-11-16）：茶马古道、垃圾分类、极地科考（雪龙号）、机器人快递、深海探测（奋斗者号）、科技馆研学完形、方位介词专项 + Dear Lucy 方位介词作文（家长 2026-11-14 指定）
- W9（2026-11-23）：北斗导航、袁隆平杂交水稻、港珠澳大桥、朱鹮回归（自然保护区）、泥人张非遗（周六阅读）、乡村小学研学日完形、Dear Tom 风筝之约作文
- W10（2026-11-30）：题库原为 雪豹国家公园/C919/三星堆/海绵城市/大熊猫野化放归/乡村电商直播助农完形/糖画庙会邀请信；
  **v237（家长 11-28/29 追加）已把 W10 的阅读/完形/语法/默写大部分换成小红帽（Little Red Riding Hood）同文本轮换题组**，W10 不再满足 30/天口径（豁免见各 verify）
- W11（2026-12-07）：川藏铁路、都江堰水利工程、景德镇瓷器、鄱阳湖候鸟湿地、福建土楼、校园旧物交换日完形、中秋做月饼邀请信（Dear Mike）；20 新词 plateau/yak/station/engine/view/porcelain/kiln/clay/vase/artist/round/wall/roof/gate/together/toy/puzzle/sticker/shelf/share
- W12（2026-12-14）：白鹤滩水电站、深中通道、景泰蓝、良渚古城、中国天眼 FAST、油纸伞、塞罕坝林场完形、Dear Sam 中国天眼观星邀请信；20 新词 dam/power/river/turbine/wire/enamel/metal/craftsman/pattern/artwork/paper/oil/tree/plant/sand/seedling/green/handle/frame/paint
- W14（2026-12-28）：库布其光伏治沙、敦煌莫高窟数字保护、杨柳青木版年画、海南自贸港（洋浦港）、校园科技节发明邀请信、快递骑手的一天、社区老年食堂志愿者完形；20 新词 panel/solar/root/shade/bright/wood/print/carve/ink/festival/delivery/rider/parcel/locker/helmet/canteen/meal/elder/serve/kind
- 建议后续：微信里的家乡特产带货作文、中国杂交水稻之外的现代农业（如智慧大棚）、国家公园巡护员、非遗藤编/蓝印花布、城市地铁志愿服务、非遗面塑、社区共享书屋（白鹤滩水电站/深中通道/良渚古城/塞罕坝/FAST/光伏治沙/木版年画/海南自贸港/敦煌数字保护/快递骑手/老年食堂/科技节已用）

## 每周例行（自动化在跑，不用人盯）

1. 算出下周的周索引 `idx`（`HOMEWORK_EPOCH` = 2026-09-28 周一 = 第 1 周）。
2. 若 `HOMEWORK_WEEKS.length > idx`，说明内容已就绪 → 什么都不做。
3. 否则新建 `tools/weekpacks/w{N}/`（N = length+1），编 7 天内容。
4. `node tools/weekpack-apply.js w{N}` → `node tools/verify-weeks.js` → 全量 `tools/verify-*.js`。
5. 版本号 +1（index.html 的 `?v=`、`app-version`、sw.js 的 `CACHE_NAME` / `var V`、verify 里的钉子），
   新增 `tools/verify-v{n}.js` 钉住本周关键约束。
6. `wrangler deploy` → 6 个文件逐字节比对线上 → 非交互推 GitHub。

## 红线

- **sw.js 的 CACHE_NAME 必须跟着版本升**，否则孩子端一直吃旧缓存，新题看不到。
- 题库只追加不删；周号越界会夹取到最后一 周（兜底不崩，但会重放，所以内容必须提前备好）。
- 词卡/字母/拼写格子保持「按住 + 说完自动收」，整句跟读才是「点一下开始、再点一下结束」（v163 起）。
