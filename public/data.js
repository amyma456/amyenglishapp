// 题库数据 —— v153 生成主题，v154/v155 裁量（tools/apply-v154-trim.js / apply-v155-slim.js）。
// v155 口径：每天恰好 30 个真实动作 —— 读一句英语算一道、翻译一句算一道、
// 答一道题算一道、一个词算一道（家长 2026-10-25：让孩子 30 分钟左右做完）。
// 阅读/完形/写作主题 = 中国文化 · 科学技术 · 现代热点。
// 改题库：改 tools/v153-content-*.js 重跑 v153 脚本，再依次跑 v154/v155 脚本，最后 node tools/verify-weeks.js。

const WEEK1 = [
  {
    "day_cn": "周一",
    "day_en": "Monday",
    "is_speaking_day": true,
    "total_duration": 50,
    "theme_cn": "AI口语 + 高频词汇 + 阅读理解",
    "modules": [
      {
        "id": "mon-speaking",
        "name_cn": "AI口语练习",
        "type": "speaking",
        "duration": 30,
        "questions": [
          {
            "id": "mon-sp1",
            "sentence": "What's your favorite subject at school?",
            "sentence_cn": "你在学校最喜欢的科目是什么？",
            "options": [
              "My favorite subject is English.",
              "I like playing football.",
              "I have lunch at noon.",
              "I go to school by bus."
            ],
            "answer": 0,
            "pronunciation_tips": "注意 favorite 的发音，美音重音在第一音节 fa-vo-rite，/ˈfeɪvərɪt/",
            "explanation_cn": "这是一道日常对话题，询问最喜欢的科目。回答时应直接说出科目名称，使用 My favorite subject is... 的句型。注意 subject 的发音，/ˈsʌbdʒekt/，重音在第一音节。",
            "explanation_en": "This is a daily conversation question asking about your favorite subject. You should directly state the subject using 'My favorite subject is...'. Note the pronunciation of 'subject' with stress on the first syllable /ˈsʌbdʒekt/.",
            "answer_cn_hint": "它在问「哪一门科目」，答句只要说出一个科目名，别的都不用说。",
            "options_cn": [
              "我最喜欢的科目是英语。",
              "我喜欢踢足球。",
              "我中午吃午饭。",
              "我坐公交车去上学。"
            ]
          },
          {
            "id": "mon-sp2",
            "sentence": "How do you go to school every day?",
            "sentence_cn": "你每天怎么去上学？",
            "options": [
              "I go to school by bus.",
              "I like reading books.",
              "My school is big.",
              "I have five classes."
            ],
            "answer": 0,
            "pronunciation_tips": "注意 school 中 sch 的发音 /sk/，不要读成 /ʃ/；by bus 连读时注意过渡自然",
            "explanation_cn": "这题询问出行方式。常用回答：by bus/car/bike/subway 或 on foot。注意 means of transportation 前面用 by，不用 by a。school 的 sch 发 /sk/ 音，不是 /ʃ/。",
            "explanation_en": "This question asks about transportation. Common answers: by bus/car/bike/subway or on foot. Note that we use 'by' without 'a' before the transport. The 'sch' in 'school' is pronounced /sk/, not /ʃ/.",
            "answer_cn_hint": "它在问「用什么方式去」，答句要说走路、骑车、坐公交车这类出行方式。",
            "options_cn": [
              "我坐公交车去上学。",
              "我喜欢读书。",
              "我的学校很大。",
              "我有五节课。"
            ]
          },
          {
            "id": "mon-sp3",
            "sentence": "What did you do last weekend?",
            "sentence_cn": "你上周末做了什么？",
            "options": [
              "I went to the park with my family.",
              "I am doing my homework.",
              "I will visit my grandma.",
              "I like swimming."
            ],
            "answer": 0,
            "pronunciation_tips": "注意 last weekend 中 last 的 /æ/ 音要发饱满，went 是 go 的过去式 /went/",
            "explanation_cn": "这题用一般过去时询问上周末活动。注意问题用 did，回答动词要用过去式（went, played, visited 等）。不能回答现在进行时或将来时，时态必须一致。",
            "explanation_en": "This question uses the simple past tense to ask about last weekend. Since the question uses 'did', the answer must use past tense verbs (went, played, visited). The tense must be consistent.",
            "answer_cn_hint": "它在问「上周末做了什么」，答句要说过去做过的一件事，动词要用过去式。",
            "options_cn": [
              "我和家人去了公园。",
              "我正在做作业。",
              "我将去看望奶奶。",
              "我喜欢游泳。"
            ]
          },
          {
            "id": "mon-sp4",
            "sentence": "Can you tell me about your family?",
            "sentence_cn": "你能告诉我你的家庭情况吗？",
            "options": [
              "Sure! There are four people in my family: my parents, my sister and me.",
              "I have a pet dog.",
              "My school is far away.",
              "I don't like vegetables."
            ],
            "answer": 0,
            "pronunciation_tips": "注意 family 的发音 /ˈfæməli/，美音常弱化为 /ˈfæmli/；parents 注意 /peərənts/ 的双元音",
            "explanation_cn": "这是开放式家庭介绍题。回答时应包括家庭人数和成员。常用句型：There are... people in my family. 注意介绍自己时放在最后：my parents, my sister and me（不是 I）。",
            "explanation_en": "This is an open-ended question about family. Your answer should include the number of family members and who they are. Common pattern: 'There are... people in my family.' Note: when listing family members, put yourself last using 'me' not 'I'.",
            "answer_cn_hint": "这是在请你介绍家人，答句要说家里有谁，而不是说宠物、学校或吃的。",
            "options_cn": [
              "当然！我家有四口人：爸爸、妈妈、姐姐和我。",
              "我有一只宠物狗。",
              "我的学校离家很远。",
              "我不喜欢蔬菜。"
            ]
          },
          {
            "id": "mon-sp5",
            "sentence": "What do you want to be when you grow up?",
            "sentence_cn": "你长大后想成为什么？",
            "options": [
              "I want to be a doctor because I want to help sick people.",
              "I am ten years old.",
              "I like playing games.",
              "My mother is a teacher."
            ],
            "answer": 0,
            "pronunciation_tips": "注意 grow up 连读，grow 的 /gr/ 和 up 的 /ʌ/ 要自然过渡；because 重音在第二音节 /bɪˈkɒz/",
            "explanation_cn": "这题询问未来理想职业。回答格式：I want to be a/an + 职业名词 + because + 原因。注意职业前用 a 或 an（元音前用 an，如 an engineer）。grow up 是固定短语，意思是长大。",
            "explanation_en": "This question asks about future career aspirations. Answer format: I want to be a/an + job + because + reason. Note: use 'an' before vowels (e.g., an engineer). 'Grow up' is a fixed phrase meaning to become an adult.",
            "answer_cn_hint": "它在问「将来想做什么职业」，答句要说出一种职业，最好再说说为什么。",
            "options_cn": [
              "我想当医生，因为我想帮助生病的人。",
              "我今年十岁。",
              "我喜欢玩游戏。",
              "我妈妈是老师。"
            ]
          }
        ]
      },
      {
        "id": "mon-vocab",
        "name_cn": "高频词汇",
        "type": "vocabulary_game",
        "duration": 5,
        "words": [
          {
            "word": "beautiful",
            "phonetic": "/ˈbjuːtɪfəl/",
            "meaning": "美丽的，漂亮的",
            "emoji": "🌸",
            "example_en": "The sunset is beautiful.",
            "example_cn": "日落很美丽。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🪨",
                  "⚽",
                  "🏃",
                  "🌸"
                ],
                "answer": 3
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🔍",
                  "😈",
                  "🌸",
                  "🐛"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "beautiful 是什么意思？（1/2）",
                "options": [
                  "庆祝",
                  "图书馆",
                  "美丽的，漂亮的",
                  "诚实的"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "beautiful 是什么意思？（2/2）",
                "options": [
                  "图书馆",
                  "诚实的",
                  "发现",
                  "美丽的，漂亮的"
                ],
                "answer": 3
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: bea__ti__ul",
                "answer": "uf"
              }
            ],
            "letters": [
              "b",
              "e",
              "a",
              "u",
              "t",
              "i",
              "f",
              "u",
              "l"
            ],
            "syllables": [
              "beau",
              "ti",
              "ful"
            ],
            "hint_cn": "看到花、看到晚霞，心里觉得“真好看”的那种感觉"
          },
          {
            "word": "library",
            "phonetic": "/ˈlaɪbrəri/",
            "meaning": "图书馆",
            "emoji": "📖",
            "example_en": "I read books in the library.",
            "example_cn": "我在图书馆看书。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "📖",
                  "🍰",
                  "🏀",
                  "🌧️"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🐰",
                  "📖",
                  "🪨",
                  "🌧️"
                ],
                "answer": 1
              },
              {
                "type": "meaning_choice",
                "prompt": "library 是什么意思？（1/2）",
                "options": [
                  "庆祝",
                  "诚实的",
                  "图书馆",
                  "美丽的，漂亮的"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "library 是什么意思？（2/2）",
                "options": [
                  "图书馆",
                  "庆祝",
                  "诚实的",
                  "发现"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: li__r__ry",
                "answer": "ba"
              }
            ],
            "letters": [
              "l",
              "i",
              "b",
              "r",
              "a",
              "r",
              "y"
            ],
            "syllables": [
              "li",
              "bra",
              "ry"
            ],
            "hint_cn": "一个很安静的地方，书很多，可以把书借回家看"
          },
          {
            "word": "honest",
            "phonetic": "/ˈɒnɪst/",
            "meaning": "诚实的",
            "emoji": "🤝",
            "example_en": "He is an honest boy.",
            "example_cn": "他是一个诚实的男孩。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "⚽",
                  "🏀",
                  "🐌",
                  "🤝"
                ],
                "answer": 3
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🌧️",
                  "🔍",
                  "🐛",
                  "🤝"
                ],
                "answer": 3
              },
              {
                "type": "meaning_choice",
                "prompt": "honest 是什么意思？（1/2）",
                "options": [
                  "发现",
                  "美丽的，漂亮的",
                  "诚实的",
                  "图书馆"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "honest 是什么意思？（2/2）",
                "options": [
                  "美丽的，漂亮的",
                  "图书馆",
                  "发现",
                  "诚实的"
                ],
                "answer": 3
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: ho__e__t",
                "answer": "ns"
              }
            ],
            "letters": [
              "h",
              "o",
              "n",
              "e",
              "s",
              "t"
            ],
            "syllables": [
              "ho",
              "nest"
            ],
            "hint_cn": "说真话、不骗人，答应过的事一定做到"
          },
          {
            "word": "celebrate",
            "phonetic": "/ˈselɪbreɪt/",
            "meaning": "庆祝",
            "emoji": "🎉",
            "example_en": "We celebrate Christmas together.",
            "example_cn": "我们一起庆祝圣诞节。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🤝",
                  "🍔",
                  "🎉",
                  "📚"
                ],
                "answer": 2
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🐌",
                  "😈",
                  "🎉",
                  "🌧️"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "celebrate 是什么意思？（1/2）",
                "options": [
                  "美丽的，漂亮的",
                  "诚实的",
                  "庆祝",
                  "图书馆"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "celebrate 是什么意思？（2/2）",
                "options": [
                  "诚实的",
                  "图书馆",
                  "庆祝",
                  "发现"
                ],
                "answer": 2
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: cel__br__te",
                "answer": "ea"
              }
            ],
            "letters": [
              "c",
              "e",
              "l",
              "e",
              "b",
              "r",
              "a",
              "t",
              "e"
            ],
            "syllables": [
              "ce",
              "le",
              "brate"
            ],
            "hint_cn": "生日那天、过节那天，大家一起热闹一下"
          },
          {
            "word": "discover",
            "phonetic": "/dɪˈskʌvə/",
            "meaning": "发现",
            "emoji": "🔍",
            "example_en": "Scientists discover new things.",
            "example_cn": "科学家发现新事物。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🌧️",
                  "😴",
                  "🔍",
                  "😴"
                ],
                "answer": 2
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🔍",
                  "📚",
                  "🍔",
                  "⚽"
                ],
                "answer": 0
              },
              {
                "type": "meaning_choice",
                "prompt": "discover 是什么意思？（1/2）",
                "options": [
                  "发现",
                  "图书馆",
                  "庆祝",
                  "诚实的"
                ],
                "answer": 0
              },
              {
                "type": "meaning_choice",
                "prompt": "discover 是什么意思？（2/2）",
                "options": [
                  "发现",
                  "庆祝",
                  "图书馆",
                  "美丽的，漂亮的"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: di__co__er",
                "answer": "sv"
              }
            ],
            "letters": [
              "d",
              "i",
              "s",
              "c",
              "o",
              "v",
              "e",
              "r"
            ],
            "syllables": [
              "dis",
              "co",
              "ver"
            ],
            "hint_cn": "原来不知道的东西，忽然被找到了"
          }
        ]
      },
      {
        "id": "mon-reading",
        "name_cn": "阅读理解",
        "type": "reading",
        "duration": 10,
        "passage": "The Spring Festival is the most important festival in China. It usually comes in January or February. Before the festival, people clean their houses and buy new clothes. On New Year's Eve, the whole family get together and enjoy a big dinner. Children love this festival best because they can get lucky money in red envelopes. During the festival, people visit relatives and friends, and say 'Happy New Year' to each other.",
        "passage_cn": "春节是中国最重要的节日。它通常在一月或二月到来。节日前，人们打扫房子、买新衣服。除夕夜，全家人聚在一起吃一顿丰盛的年夜饭。孩子们最喜欢这个节日，因为他们可以收到红包里的压岁钱。节日期间，人们走亲访友，互相说「新年快乐」。",
        "questions": [
          {
            "id": "mon-rd1",
            "type": "choice",
            "question": "What is the most important festival in China?",
            "options": [
              "The Mid-Autumn Festival",
              "The Dragon Boat Festival",
              "The Spring Festival",
              "Christmas"
            ],
            "answer": 2,
            "explanation_cn": "第一句：The Spring Festival is the most important festival in China。"
          },
          {
            "id": "mon-rd2",
            "type": "choice",
            "question": "When does the Spring Festival usually come?",
            "options": [
              "In March or April",
              "In June or July",
              "In November or December",
              "In January or February"
            ],
            "answer": 3,
            "explanation_cn": "第二句：usually comes in January or February（一月或二月）。"
          },
          {
            "id": "mon-rd5",
            "type": "choice",
            "question": "Why do children love the Spring Festival best?",
            "options": [
              "They can get lucky money.",
              "They can sleep all day.",
              "They can watch TV all night.",
              "They don't have dinner."
            ],
            "answer": 0,
            "explanation_cn": "孩子们最喜欢春节，因为可以收到压岁钱（lucky money）。"
          },
          {
            "id": "mon-rd10",
            "type": "choice",
            "question": "What is the passage mainly about?",
            "options": [
              "The Great Wall.",
              "The Spring Festival.",
              "Giant pandas.",
              "Chinese tea."
            ],
            "answer": 1,
            "explanation_cn": "全文围绕春节展开：时间、习俗、年夜饭、压岁钱。"
          }
        ]
      },
      {
        "id": "mon-mc",
        "name_cn": "单项选择",
        "type": "multiple_choice",
        "duration": 5,
        "questions": [
          {
            "id": "mon-mc1",
            "type": "choice",
            "question": "The Spring Festival ___ the most important festival in China.",
            "options": [
              "is",
              "are",
              "am",
              "be"
            ],
            "answer": 0,
            "explanation_cn": "主语 the Spring Festival 是单数，be 动词用 is。"
          },
          {
            "id": "mon-mc2",
            "type": "choice",
            "question": "People usually clean their houses ___ the festival.",
            "options": [
              "before",
              "after",
              "under",
              "between"
            ],
            "answer": 0,
            "explanation_cn": "节日「之前」打扫房子，用 before。"
          },
          {
            "id": "mon-mc3",
            "type": "choice",
            "question": "There ___ many lanterns in the street at night.",
            "options": [
              "are",
              "is",
              "am",
              "be"
            ],
            "answer": 0,
            "explanation_cn": "lanterns 是复数，There be 用 are。"
          },
          {
            "id": "mon-mc4",
            "type": "choice",
            "question": "Children can get lucky money ___ red envelopes.",
            "options": [
              "in",
              "on",
              "at",
              "of"
            ],
            "answer": 0,
            "explanation_cn": "「在红包里」用 in red envelopes。"
          }
        ]
      }
    ]
  },
  {
    "day_cn": "周二",
    "day_en": "Tuesday",
    "is_speaking_day": false,
    "total_duration": 30,
    "theme_cn": "阅读理解 + 语法练习 + 单项选择",
    "modules": [
      {
        "id": "tue-reading",
        "name_cn": "阅读理解",
        "type": "reading",
        "duration": 10,
        "passage": "The Great Wall is one of the greatest wonders in the world. It is in the north of China. It is more than 20000 kilometres long, like a huge dragon on the mountains. People started to build it over 2000 years ago. In old times, soldiers stood on the wall and watched for enemies. Today, many visitors from all over the world come to climb the Great Wall every year.",
        "passage_cn": "长城是世界上最伟大的奇迹之一。它在中国的北方。它有两万多公里长，像一条卧在群山上的巨龙。人们两千多年前就开始修建它了。古时候，士兵们站在城墙上瞭望敌人。如今，每年都有来自世界各地的游客来爬长城。",
        "questions": [
          {
            "id": "tue-rd1",
            "type": "choice",
            "question": "Where is the Great Wall?",
            "options": [
              "In the south of China",
              "In the west of China",
              "In the north of China",
              "In the east of China"
            ],
            "answer": 2,
            "explanation_cn": "第二句：It is in the north of China（在北方）。"
          },
          {
            "id": "tue-rd2",
            "type": "choice",
            "question": "How long is the Great Wall?",
            "options": [
              "More than 20000 kilometres",
              "About 2000 kilometres",
              "About 200 kilometres",
              "More than 2 kilometres"
            ],
            "answer": 0,
            "explanation_cn": "第三句：more than 20000 kilometres long（两万多公里）。"
          },
          {
            "id": "tue-rd4",
            "type": "choice",
            "question": "When did people start to build it?",
            "options": [
              "Over 2000 years ago",
              "200 years ago",
              "20 years ago",
              "Over 20000 years ago"
            ],
            "answer": 0,
            "explanation_cn": "第四句：over 2000 years ago（两千多年前）。"
          },
          {
            "id": "tue-rd10",
            "type": "choice",
            "question": "The best title (标题) for the passage is ___.",
            "options": [
              "Soldiers in Old China",
              "Mountains in the North",
              "The Great Wall",
              "A Trip to Beijing"
            ],
            "answer": 2,
            "explanation_cn": "全文都在介绍长城：位置、长度、历史和今天。"
          }
        ]
      },
      {
        "id": "tue-grammar",
        "name_cn": "语法练习",
        "type": "grammar",
        "duration": 10,
        "questions": [
          {
            "id": "tue-gr1",
            "type": "choice",
            "question": "There ___ many towers on the Great Wall.",
            "options": [
              "are",
              "is",
              "am",
              "be"
            ],
            "answer": 0,
            "explanation_cn": "towers 是复数，There be 用 are。"
          },
          {
            "id": "tue-gr2",
            "type": "choice",
            "question": "People built the wall ___ 2000 years.",
            "options": [
              "over",
              "on",
              "at",
              "to"
            ],
            "answer": 0,
            "explanation_cn": "over 2000 years：两千多年，over 表示「超过」。"
          },
          {
            "id": "tue-gr3",
            "type": "choice",
            "question": "The soldiers were very ___.",
            "options": [
              "brave",
              "bravely",
              "braveness",
              "braver"
            ],
            "answer": 0,
            "explanation_cn": "be 动词后面用形容词 brave（勇敢的）作表语。"
          },
          {
            "id": "tue-gr4",
            "type": "choice",
            "question": "My father ___ me to the Great Wall when I was six.",
            "options": [
              "took",
              "takes",
              "take",
              "taking"
            ],
            "answer": 0,
            "explanation_cn": "when I was six 是过去时间，用过去式 took（take 的过去式）。"
          },
          {
            "id": "tue-gr5",
            "type": "choice",
            "question": "We walked for three hours ___ we got to the top.",
            "options": [
              "before",
              "after",
              "so",
              "but"
            ],
            "answer": 0,
            "explanation_cn": "走了三个小时「才/在…之前」到达山顶，用 before。"
          },
          {
            "id": "tue-gr6",
            "type": "choice",
            "question": "The Great Wall is ___ than my school.",
            "options": [
              "much longer",
              "more longer",
              "longest",
              "long"
            ],
            "answer": 0,
            "explanation_cn": "than 比较级：much longer（长得多）。"
          }
        ]
      },
      {
        "id": "tue-choice",
        "name_cn": "单项选择",
        "type": "multiple_choice",
        "duration": 10,
        "questions": [
          {
            "id": "tue-mc1",
            "type": "choice",
            "question": "The Great Wall ___ more than 20000 kilometres long.",
            "options": [
              "is",
              "are",
              "am",
              "be"
            ],
            "answer": 0,
            "explanation_cn": "主语 the Great Wall 是单数，用 is。"
          },
          {
            "id": "tue-mc2",
            "type": "choice",
            "question": "It looks like a huge dragon ___ the mountains.",
            "options": [
              "on",
              "in",
              "under",
              "at"
            ],
            "answer": 0,
            "explanation_cn": "「在群山上」用 on the mountains。"
          },
          {
            "id": "tue-mc3",
            "type": "choice",
            "question": "People ___ to build it over 2000 years ago.",
            "options": [
              "started",
              "start",
              "starts",
              "starting"
            ],
            "answer": 0,
            "explanation_cn": "over 2000 years ago 是过去时间，用过去式 started。"
          },
          {
            "id": "tue-mc4",
            "type": "choice",
            "question": "In old times, soldiers ___ on the wall and watched for enemies.",
            "options": [
              "stood",
              "stand",
              "stands",
              "standing"
            ],
            "answer": 0,
            "explanation_cn": "and 连接并列的过去动作，用 stood（stand 的过去式）。"
          },
          {
            "id": "tue-mc5",
            "type": "choice",
            "question": "___ visitors come to climb the Great Wall every year!",
            "options": [
              "Many",
              "Much",
              "A lot",
              "Little"
            ],
            "answer": 0,
            "explanation_cn": "visitors 是可数复数，用 Many；much 修饰不可数名词。"
          },
          {
            "id": "tue-mc6",
            "type": "choice",
            "question": "The Great Wall is one of the greatest ___ in the world.",
            "options": [
              "wonders",
              "wonder",
              "wondering",
              "wondered"
            ],
            "answer": 0,
            "explanation_cn": "one of + 复数名词：最伟大的奇迹之一。"
          },
          {
            "id": "tue-mc7",
            "type": "choice",
            "question": "We climbed the Great Wall ___ last summer.",
            "options": [
              "happy",
              "happily",
              "happyly",
              "happiness"
            ],
            "answer": 1,
            "explanation_cn": "修饰动词 climbed 用副词 happily（快乐的地）。"
          },
          {
            "id": "tue-mc8",
            "type": "choice",
            "question": "___ long the Great Wall is!",
            "options": [
              "How",
              "What",
              "Where",
              "Why"
            ],
            "answer": 0,
            "explanation_cn": "How + 形容词：How long the Great Wall is!（多长啊！）"
          }
        ]
      }
    ]
  },
  {
    "day_cn": "周三",
    "day_en": "Wednesday",
    "is_speaking_day": true,
    "total_duration": 50,
    "theme_cn": "AI口语 + 高频词汇 + 阅读理解",
    "modules": [
      {
        "id": "wed-speaking",
        "name_cn": "AI口语练习",
        "type": "speaking",
        "duration": 30,
        "questions": [
          {
            "id": "wed-sp1",
            "sentence": "What time do you usually get up in the morning?",
            "sentence_cn": "你通常早上几点起床？",
            "options": [
              "I usually get up at 6:30 in the morning.",
              "I am eating breakfast.",
              "I like sleeping.",
              "It is morning."
            ],
            "answer": 0,
            "pronunciation_tips": "注意 usually 的发音 /ˈjuːʒuəli/，中间的 s 发 /ʒ/ 音；get up 连读时 t 弱化",
            "explanation_cn": "这题询问日常作息时间。回答用 I usually + 动词 + at + 时间。usually 是频度副词，放在实义动词前。注意时间表达：6:30 读作 six thirty 或 half past six。",
            "explanation_en": "This question asks about daily routine time. Answer: I usually + verb + at + time. 'Usually' is an adverb of frequency placed before the main verb. Time expression: 6:30 can be read as 'six thirty' or 'half past six'.",
            "answer_cn_hint": "它在问「几点」，答句里一定要出现一个具体的时间，比如 at 6:30。",
            "options_cn": [
              "我通常早上六点半起床。",
              "我正在吃早饭。",
              "我喜欢睡觉。",
              "现在是早上。"
            ]
          },
          {
            "id": "wed-sp2",
            "sentence": "What's the weather like today?",
            "sentence_cn": "今天天气怎么样？",
            "options": [
              "It's sunny and warm today.",
              "I like summer.",
              "My favorite color is blue.",
              "I don't know."
            ],
            "answer": 0,
            "pronunciation_tips": "注意 weather 的 th 发 /ð/（浊音），不要发成 /θ/；sunny 和 warm 之间停顿一下",
            "explanation_cn": "What's the weather like? 是询问天气的常用句型。回答用 It's + 天气形容词。常用天气词：sunny, cloudy, rainy, windy, snowy, foggy。注意 weather 不可数名词，不能用 a/an。",
            "explanation_en": "'What's the weather like?' is a common pattern for asking about weather. Answer: It's + weather adjective. Common weather words: sunny, cloudy, rainy, windy, snowy, foggy. Note: 'weather' is an uncountable noun.",
            "answer_cn_hint": "它在问「天气怎么样」，答句要用 sunny、rainy、windy 这类词说天气。",
            "options_cn": [
              "今天晴朗又暖和。",
              "我喜欢夏天。",
              "我最喜欢的颜色是蓝色。",
              "我不知道。"
            ]
          },
          {
            "id": "wed-sp3",
            "sentence": "What are you going to do this summer vacation?",
            "sentence_cn": "今年暑假你打算做什么？",
            "options": [
              "I'm going to visit my grandparents in Beijing.",
              "I went to the park.",
              "I am a student.",
              "I have a book."
            ],
            "answer": 0,
            "pronunciation_tips": "注意 going to 的连读 /ɡənə/，vacation 美音 /veɪˈkeɪʃn/，英音 /vəˈkeɪʃn/",
            "explanation_cn": "这题用 be going to 结构询问暑假计划。be going to + 动词原形表示打算做某事。注意 this summer vacation 前面不用介词 in。回答时态要对应，用 be going to 结构。",
            "explanation_en": "This question uses 'be going to' to ask about summer vacation plans. Structure: be going to + base verb means 'plan to do something'. Note: no preposition before 'this summer vacation'. The answer should match with 'be going to' structure.",
            "answer_cn_hint": "它在问「打算做什么」，答句要说将来的计划，用 be going to 或 will。",
            "options_cn": [
              "我打算去北京看望爷爷奶奶。",
              "我去了公园。",
              "我是一名学生。",
              "我有一本书。"
            ]
          },
          {
            "id": "wed-sp4",
            "sentence": "Can you describe your best friend?",
            "sentence_cn": "你能描述一下你最好的朋友吗？",
            "options": [
              "Sure! She is tall and kind. She has long hair and always helps others.",
              "I have a dog.",
              "My friend is at home.",
              "I don't like her."
            ],
            "answer": 0,
            "pronunciation_tips": "注意 describe 的重音在第二音节 /dɪˈskraɪb/；tall 和 kind 之间稍作停顿",
            "explanation_cn": "这是描述人物的题。回答应包括外貌特征（tall, short, thin 等）和性格特点（kind, funny, smart 等）。常用句型：She/He is + 形容词. She/He has + 特征. describe 是动词，名词形式是 description。",
            "explanation_en": "This is a person description question. Your answer should include physical appearance (tall, short, thin, etc.) and personality traits (kind, funny, smart, etc.). Common patterns: She/He is + adjective. She/He has + feature. 'Describe' is a verb; its noun form is 'description'.",
            "answer_cn_hint": "这是在请你说说好朋友长什么样、人怎么样，答句要有外貌或者性格。",
            "options_cn": [
              "当然！她又高又善良，留着长头发，总是帮助别人。",
              "我有一只狗。",
              "我的朋友在家。",
              "我不喜欢她。"
            ]
          },
          {
            "id": "wed-sp5",
            "sentence": "What's your favorite food? Why?",
            "sentence_cn": "你最喜欢的食物是什么？为什么？",
            "options": [
              "My favorite food is dumplings because they are delicious.",
              "I am hungry.",
              "I eat lunch at school.",
              "Food is important."
            ],
            "answer": 0,
            "pronunciation_tips": "注意 dumplings 的 /dʌm/ 音，delicious 重音在第二音节 /dɪˈlɪʃəs/，注意 ci 发 /ʃ/",
            "explanation_cn": "这题询问喜欢的食物及原因。回答格式：My favorite food is + 食物 + because + 原因。常用原因词：delicious（美味的）, healthy（健康的）, sweet（甜的）。注意 food 不可数，但具体食物名称如 dumplings 可数。",
            "explanation_en": "This question asks about favorite food and the reason. Answer format: My favorite food is + food + because + reason. Common reason words: delicious, healthy, sweet. Note: 'food' is uncountable, but specific food names like 'dumplings' are countable.",
            "answer_cn_hint": "它问了两件事：最喜欢的食物 + 为什么，答句最好两样都有（…because…）。",
            "options_cn": [
              "我最喜欢的食物是饺子，因为它们很好吃。",
              "我饿了。",
              "我在学校吃午饭。",
              "食物很重要。"
            ]
          }
        ]
      },
      {
        "id": "wed-vocab",
        "name_cn": "高频词汇",
        "type": "vocabulary_game",
        "duration": 5,
        "words": [
          {
            "word": "adventure",
            "phonetic": "/ədˈventʃə/",
            "meaning": "冒险，奇遇",
            "emoji": "🗺️",
            "example_en": "The trip was a great adventure.",
            "example_cn": "这次旅行是一次大冒险。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🐌",
                  "🎉",
                  "🗺️",
                  "🔥"
                ],
                "answer": 2
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🐰",
                  "😭",
                  "🗺️",
                  "📚"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "adventure 是什么意思？（1/2）",
                "options": [
                  "冒险，奇遇",
                  "保护",
                  "探索",
                  "成功"
                ],
                "answer": 0
              },
              {
                "type": "meaning_choice",
                "prompt": "adventure 是什么意思？（2/2）",
                "options": [
                  "成功",
                  "冒险，奇遇",
                  "探索",
                  "保护"
                ],
                "answer": 1
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: adv__nt__re",
                "answer": "eu"
              }
            ],
            "letters": [
              "a",
              "d",
              "v",
              "e",
              "n",
              "t",
              "u",
              "r",
              "e"
            ],
            "syllables": [
              "ad",
              "ven",
              "ture"
            ],
            "hint_cn": "去陌生的地方走一走，路上又惊又好玩"
          },
          {
            "word": "imagine",
            "phonetic": "/ɪˈmædʒɪn/",
            "meaning": "想象",
            "emoji": "💭",
            "example_en": "I imagine flying in the sky.",
            "example_cn": "我想象在天空中飞翔。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🏃",
                  "🐌",
                  "🛋️",
                  "💭"
                ],
                "answer": 3
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🐌",
                  "🍔",
                  "🎉",
                  "💭"
                ],
                "answer": 3
              },
              {
                "type": "meaning_choice",
                "prompt": "imagine 是什么意思？（1/2）",
                "options": [
                  "成功",
                  "想象",
                  "探索",
                  "冒险，奇遇"
                ],
                "answer": 1
              },
              {
                "type": "meaning_choice",
                "prompt": "imagine 是什么意思？（2/2）",
                "options": [
                  "冒险，奇遇",
                  "探索",
                  "保护",
                  "想象"
                ],
                "answer": 3
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: im__g__ne",
                "answer": "ai"
              }
            ],
            "letters": [
              "i",
              "m",
              "a",
              "g",
              "i",
              "n",
              "e"
            ],
            "syllables": [
              "i",
              "ma",
              "gine"
            ],
            "hint_cn": "闭上眼睛，在脑子里“看见”从来没去过的地方"
          },
          {
            "word": "protect",
            "phonetic": "/prəˈtekt/",
            "meaning": "保护",
            "emoji": "🛡️",
            "example_en": "We should protect the environment.",
            "example_cn": "我们应该保护环境。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "⚽",
                  "🛋️",
                  "😭",
                  "🛡️"
                ],
                "answer": 3
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "📉",
                  "🎸",
                  "🛡️",
                  "📈"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "protect 是什么意思？（1/2）",
                "options": [
                  "成功",
                  "想象",
                  "冒险，奇遇",
                  "保护"
                ],
                "answer": 3
              },
              {
                "type": "meaning_choice",
                "prompt": "protect 是什么意思？（2/2）",
                "options": [
                  "保护",
                  "冒险，奇遇",
                  "探索",
                  "想象"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: pr__t__ct",
                "answer": "oe"
              }
            ],
            "letters": [
              "p",
              "r",
              "o",
              "t",
              "e",
              "c",
              "t"
            ],
            "syllables": [
              "pro",
              "tect"
            ],
            "hint_cn": "挡在前面，不让它受伤害"
          },
          {
            "word": "success",
            "phonetic": "/səkˈses/",
            "meaning": "成功",
            "emoji": "🏆",
            "example_en": "Hard work leads to success.",
            "example_cn": "努力工作带来成功。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🏆",
                  "🌧️",
                  "🌸",
                  "🔥"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "😈",
                  "🤝",
                  "🏃",
                  "🏆"
                ],
                "answer": 3
              },
              {
                "type": "meaning_choice",
                "prompt": "success 是什么意思？（1/2）",
                "options": [
                  "成功",
                  "探索",
                  "冒险，奇遇",
                  "想象"
                ],
                "answer": 0
              },
              {
                "type": "meaning_choice",
                "prompt": "success 是什么意思？（2/2）",
                "options": [
                  "想象",
                  "探索",
                  "保护",
                  "成功"
                ],
                "answer": 3
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: su__c__ss",
                "answer": "ce"
              }
            ],
            "letters": [
              "s",
              "u",
              "c",
              "c",
              "e",
              "s",
              "s"
            ],
            "syllables": [
              "suc",
              "cess"
            ],
            "hint_cn": "努力以后，事情办成了"
          },
          {
            "word": "explore",
            "phonetic": "/ɪkˈsplɔː/",
            "meaning": "探索",
            "emoji": "🧭",
            "example_en": "Let's explore the forest.",
            "example_cn": "让我们探索森林。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🛋️",
                  "🔥",
                  "🤝",
                  "🧭"
                ],
                "answer": 3
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "😈",
                  "🐰",
                  "🐌",
                  "🧭"
                ],
                "answer": 3
              },
              {
                "type": "meaning_choice",
                "prompt": "explore 是什么意思？（1/2）",
                "options": [
                  "保护",
                  "成功",
                  "想象",
                  "探索"
                ],
                "answer": 3
              },
              {
                "type": "meaning_choice",
                "prompt": "explore 是什么意思？（2/2）",
                "options": [
                  "保护",
                  "冒险，奇遇",
                  "探索",
                  "成功"
                ],
                "answer": 2
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: ex__l__re",
                "answer": "po"
              }
            ],
            "letters": [
              "e",
              "x",
              "p",
              "l",
              "o",
              "r",
              "e"
            ],
            "syllables": [
              "ex",
              "plore"
            ],
            "hint_cn": "走进没去过的地方，看看里面到底有什么"
          }
        ]
      },
      {
        "id": "wed-reading",
        "name_cn": "阅读理解",
        "type": "reading",
        "duration": 10,
        "passage": "Giant pandas are one of the most loved animals in China. They have black and white fur and look very cute. Pandas live in the bamboo forests of Sichuan. A baby panda is very, very small. It is only about 100 grams at birth, lighter than a cup of water. Now there are panda bases in Sichuan, and scientists there help baby pandas grow up well.",
        "passage_cn": "大熊猫是中国最受喜爱的动物之一。它们长着黑白相间的毛，看起来非常可爱。大熊猫生活在四川的竹林里。熊猫宝宝非常非常小。出生时只有大约100克，比一杯水还轻。现在四川建有大熊猫基地，那里的科学家帮助熊猫宝宝健康成长。",
        "questions": [
          {
            "id": "wed-rd1",
            "type": "choice",
            "question": "What colour is a panda's fur?",
            "options": [
              "Black and white",
              "All white",
              "Brown and yellow",
              "All black"
            ],
            "answer": 0,
            "explanation_cn": "第一段：black and white fur（黑白相间的毛）。"
          },
          {
            "id": "wed-rd2",
            "type": "choice",
            "question": "Where do pandas live?",
            "options": [
              "In the bamboo forests of Sichuan",
              "In the deserts",
              "Near the sea",
              "In big cities"
            ],
            "answer": 0,
            "explanation_cn": "第二句：pandas live in the bamboo forests of Sichuan（四川竹林）。"
          },
          {
            "id": "wed-rd4",
            "type": "choice",
            "question": "How heavy is a baby panda at birth?",
            "options": [
              "About 100 grams",
              "About 1 kilogram",
              "About 10 kilograms",
              "About 100 kilograms"
            ],
            "answer": 0,
            "explanation_cn": "出生时只有约 100 克，比一杯水还轻。"
          },
          {
            "id": "wed-rd6",
            "type": "choice",
            "question": "Who helps baby pandas grow up well?",
            "options": [
              "Scientists in the panda bases",
              "Farmers in the north",
              "Teachers at school",
              "Doctors in hospitals"
            ],
            "answer": 0,
            "explanation_cn": "熊猫基地的科学家帮助熊猫宝宝长大。"
          }
        ]
      },
      {
        "id": "wed-mc",
        "name_cn": "单项选择",
        "type": "multiple_choice",
        "duration": 5,
        "questions": [
          {
            "id": "wed-mc1",
            "type": "choice",
            "question": "The panda ___ black and white fur.",
            "options": [
              "has",
              "have",
              "having",
              "is have"
            ],
            "answer": 0,
            "explanation_cn": "主语 the panda 是第三人称单数，动词用 has。"
          },
          {
            "id": "wed-mc2",
            "type": "choice",
            "question": "Pandas live ___ the bamboo forests of Sichuan.",
            "options": [
              "in",
              "on",
              "under",
              "at"
            ],
            "answer": 0,
            "explanation_cn": "「在竹林里」用 in the bamboo forests。"
          },
          {
            "id": "wed-mc3",
            "type": "choice",
            "question": "A baby panda is only about 100 grams at ___.",
            "options": [
              "birth",
              "school",
              "lunch",
              "work"
            ],
            "answer": 0,
            "explanation_cn": "「出生时」说 at birth，是固定搭配。"
          },
          {
            "id": "wed-mc4",
            "type": "choice",
            "question": "Pandas spend most of their day ___ bamboo.",
            "options": [
              "eating",
              "eat",
              "ate",
              "eats"
            ],
            "answer": 0,
            "explanation_cn": "spend time doing sth：spend 后面动词用 -ing 形式。"
          }
        ]
      }
    ]
  },
  {
    "day_cn": "周四",
    "day_en": "Thursday",
    "is_speaking_day": false,
    "total_duration": 30,
    "theme_cn": "听力练习 + 完形填空 + 时态练习",
    "modules": [
      {
        "id": "thu-listening",
        "name_cn": "听力练习",
        "type": "listening",
        "duration": 10,
        "questions": [
          {
            "id": "thu-ls1",
            "type": "choice",
            "question": "Which sentence do you hear?",
            "audio_text": "The Great Wall is in the north of China.",
            "options": [
              "The Great Wall is in the north of China.",
              "The Great Wall is in the south of China.",
              "The Great Wall is in the east of China.",
              "The Great Wall is in the west of China."
            ],
            "answer": 0,
            "explanation_cn": "听到的是 north（北方），注意区分 north / south / east / west。"
          },
          {
            "id": "thu-ls2",
            "type": "choice",
            "question": "Which sentence do you hear?",
            "audio_text": "It is more than 20000 kilometres long.",
            "options": [
              "It is more than 20000 kilometres long.",
              "It is more than 2000 kilometres long.",
              "It is more than 200 kilometres long.",
              "It is less than 20000 kilometres long."
            ],
            "answer": 0,
            "explanation_cn": "数字题：20000（两万），别听成 2000 或 200；注意 more than 和 less than。"
          },
          {
            "id": "thu-ls3",
            "type": "choice",
            "question": "Which sentence do you hear?",
            "audio_text": "People started to build it over 2000 years ago.",
            "options": [
              "People started to build it over 2000 years ago.",
              "People started to build it over 200 years ago.",
              "People stopped building it 2000 years ago.",
              "People finished building it last year."
            ],
            "answer": 0,
            "explanation_cn": "started（开始）和 stopped（停止）发音相近要分清；数字是 2000 多年前。"
          },
          {
            "id": "thu-ls4",
            "type": "choice",
            "question": "Which sentence do you hear?",
            "audio_text": "Soldiers stood on the wall and watched for enemies.",
            "options": [
              "Soldiers stood on the wall and watched for enemies.",
              "Soldiers played on the wall and sang songs.",
              "Soldiers slept on the wall at night.",
              "Soldiers cooked dinner on the wall."
            ],
            "answer": 0,
            "explanation_cn": "关键词 stood（站立）和 watched（瞭望），别听成 played 或 slept。"
          },
          {
            "id": "thu-ls5",
            "type": "choice",
            "question": "Which sentence do you hear?",
            "audio_text": "Many visitors come to climb the Great Wall every year.",
            "options": [
              "Many visitors come to climb the Great Wall every year.",
              "Many visitors come to climb the mountain every week.",
              "Many students come to clean the Great Wall.",
              "Few visitors come to the Great Wall."
            ],
            "answer": 0,
            "explanation_cn": "主语是 visitors（游客），动词是 climb（爬），时间是 every year。"
          }
        ]
      },
      {
        "id": "thu-cloze",
        "name_cn": "完形填空",
        "type": "cloze",
        "duration": 10,
        "passage": "China is the home 1___ tea. People in China started to drink tea long, long ago. In the past, people 2___ tea leaves to many countries along the old roads. There are many 3___ of tea in China, like green tea and black tea. Green tea is 4___ in Hangzhou and other warm places. When guests come to a Chinese home, the host always 5___ them a cup of tea. Next time you visit a Chinese family, remember to 6___ the tea.",
        "questions": [
          {
            "id": "thu-cz1",
            "type": "choice",
            "question": "1___",
            "options": [
              "of",
              "to",
              "at",
              "in"
            ],
            "answer": 0,
            "explanation_cn": "the home of tea：茶的故乡，of 表示所属。"
          },
          {
            "id": "thu-cz2",
            "type": "choice",
            "question": "2___",
            "options": [
              "carried",
              "drank",
              "ate",
              "drew"
            ],
            "answer": 0,
            "explanation_cn": "把茶叶「运」到别的国家用 carried（carry 的过去式）。"
          },
          {
            "id": "thu-cz3",
            "type": "choice",
            "question": "3___",
            "options": [
              "kinds",
              "pieces",
              "boxes",
              "glasses"
            ],
            "answer": 0,
            "explanation_cn": "many kinds of tea：许多种茶，kinds 意思是「种类」。"
          },
          {
            "id": "thu-cz4",
            "type": "choice",
            "question": "4___",
            "options": [
              "grown",
              "eaten",
              "drawn",
              "thrown"
            ],
            "answer": 0,
            "explanation_cn": "茶「种植」在杭州等温暖的地方，用 grown（grow 的过去分词）。"
          },
          {
            "id": "thu-cz5",
            "type": "choice",
            "question": "5___",
            "options": [
              "gives",
              "give",
              "giving",
              "gave"
            ],
            "answer": 0,
            "explanation_cn": "主语 the host 是第三人称单数，一般现在时动词加 s：gives。"
          },
          {
            "id": "thu-cz6",
            "type": "choice",
            "question": "6___",
            "options": [
              "enjoy",
              "throw",
              "forget",
              "leave"
            ],
            "answer": 0,
            "explanation_cn": "remember to do sth：记得去享受这杯茶，用 enjoy。"
          }
        ]
      },
      {
        "id": "thu-tense",
        "name_cn": "时态练习",
        "type": "tense",
        "duration": 10,
        "questions": [
          {
            "id": "thu-tn1",
            "type": "fill",
            "question": "I ___ (drink) a cup of green tea yesterday. [填入正确形式]",
            "answer": "drank",
            "explanation_cn": "yesterday 是过去时间标志，drink 的过去式是 drank（不规则变化）。"
          },
          {
            "id": "thu-tn2",
            "type": "fill",
            "question": "China ___ (be) the home of tea for thousands of years. [填入正确形式]",
            "answer": "has been",
            "explanation_cn": "for thousands of years 表示延续到现在，用现在完成时 has been。"
          },
          {
            "id": "thu-tn3",
            "type": "fill",
            "question": "Look! The old man ___ (make) tea in the garden. [填入正确形式]",
            "answer": "is making",
            "explanation_cn": "Look! 提示动作正在进行，用现在进行时 is making。"
          },
          {
            "id": "thu-tn4",
            "type": "fill",
            "question": "My grandpa often ___ (tell) me stories about the Tea Road. [填入正确形式]",
            "answer": "tells",
            "explanation_cn": "often 表示经常，主语是三单，动词用 tells。"
          },
          {
            "id": "thu-tn5",
            "type": "fill",
            "question": "People ___ (start) to grow tea in China long ago. [填入正确形式]",
            "answer": "started",
            "explanation_cn": "long ago 是过去时间，用过去式 started。"
          }
        ]
      }
    ]
  },
  {
    "day_cn": "周五",
    "day_en": "Friday",
    "is_speaking_day": false,
    "total_duration": 40,
    "theme_cn": "模板写作 + KET/PET题型 + 语法复习",
    "modules": [
      {
        "id": "fri-writing",
        "name_cn": "写作练习",
        "type": "writing_template",
        "duration": 15,
        "title": "Making Dumplings",
        "requirement_cn": "请根据关键词提示完成作文，完成后请背诵全文。明天将进行挖空默写测试！",
        "keywords": [
          "dumplings",
          "wash the vegetables",
          "make the filling",
          "wrap the dumplings",
          "delicious"
        ],
        "keywords_cn": [
          "饺子",
          "洗菜",
          "调馅",
          "包饺子",
          "美味的"
        ],
        "template": "My family often makes {{1}} on winter weekends. First, we {{2}}. Then we {{3}} together. After that, we sit around the table and {{4}}. The dumplings taste very {{5}}.",
        "blanks": [
          {
            "id": 1,
            "hint_cn": "饺子",
            "hint_en": "dumplings",
            "answer": "dumplings"
          },
          {
            "id": 2,
            "hint_cn": "洗菜",
            "hint_en": "wash the vegetables",
            "answer": "wash the vegetables"
          },
          {
            "id": 3,
            "hint_cn": "调馅",
            "hint_en": "make the filling",
            "answer": "make the filling"
          },
          {
            "id": 4,
            "hint_cn": "包饺子",
            "hint_en": "wrap the dumplings",
            "answer": "wrap the dumplings"
          },
          {
            "id": 5,
            "hint_cn": "美味的",
            "hint_en": "delicious",
            "answer": "delicious"
          }
        ],
        "full_text": "My family often makes dumplings on winter weekends. First, we wash the vegetables. Then we make the filling together. After that, we sit around the table and wrap the dumplings. The dumplings taste very delicious.",
        "full_text_cn": "我家常常在冬天的周末包饺子。首先，我们洗菜。然后我们一起调馅。之后，我们围着桌子包饺子。饺子尝起来非常美味。",
        "explanation_cn": "这篇作文按「先…然后…之后」的顺序写包饺子的过程。注意：1) make dumplings 固定搭配；2) wash the vegetables 洗菜；3) make the filling 调馅；4) wrap the dumplings 包饺子；5) taste + 形容词，尝起来…。全文用一般现在时描写经常做的事。",
        "explanation_en": "This essay is about a best friend, using 5 keywords. Notes: 1) 'best friend' is a fixed collocation; 2) 'tall and kind' uses 'and' to connect two adjectives; 3) 'together' is an adverb in 'play together'; 4) 'help each other' means mutual assistance; 5) 'when' introduces a time clause. The entire essay uses the simple present tense to express a routine state."
      },
      {
        "id": "fri-ket",
        "name_cn": "KET/PET题型",
        "type": "ket_pet",
        "duration": 12,
        "questions": [
          {
            "id": "fri-kp1",
            "type": "choice",
            "question": "KET: — Would you like some tea? — ___",
            "options": [
              "Yes, please.",
              "Yes, I would like.",
              "No, I am.",
              "Yes, I do."
            ],
            "answer": 0,
            "explanation_cn": "Would you like…? 的肯定回答用 Yes, please（好的，麻烦了）。"
          },
          {
            "id": "fri-kp2",
            "type": "choice",
            "question": "KET: — ___ do you drink tea? — Every day.",
            "options": [
              "How often",
              "How long",
              "How many",
              "How much"
            ],
            "answer": 0,
            "explanation_cn": "答句是 every day（频率），问 How often（多久一次）。"
          },
          {
            "id": "fri-kp3",
            "type": "choice",
            "question": "KET: The tea smells ___. Let's have a cup.",
            "options": [
              "good",
              "well",
              "better than",
              "best"
            ],
            "answer": 0,
            "explanation_cn": "smell 是系动词，后面用形容词 good（闻起来很香）。"
          },
          {
            "id": "fri-kp4",
            "type": "choice",
            "question": "KET: — Where is the tea grown? — It ___ in warm places.",
            "options": [
              "is grown",
              "grows up",
              "grew",
              "growing"
            ],
            "answer": 0,
            "explanation_cn": "茶是被种植的，用被动语态 is grown。"
          },
          {
            "id": "fri-kp5",
            "type": "choice",
            "question": "KET: There isn't ___ tea left in the pot.",
            "options": [
              "any",
              "some",
              "many",
              "a"
            ],
            "answer": 0,
            "explanation_cn": "否定句里用 any，不用 some。"
          },
          {
            "id": "fri-kp6",
            "type": "choice",
            "question": "KET: — ___ cups of tea do you want? — Two, please.",
            "options": [
              "How many",
              "How much",
              "How long",
              "How often"
            ],
            "answer": 0,
            "explanation_cn": "cups 是可数复数，问数量用 How many。"
          },
          {
            "id": "fri-kp7",
            "type": "choice",
            "question": "KET: My grandma enjoys ___ tea with her friends.",
            "options": [
              "drinking",
              "to drink",
              "drink",
              "drinks"
            ],
            "answer": 0,
            "explanation_cn": "enjoy 后面接动名词 drinking。"
          },
          {
            "id": "fri-kp8",
            "type": "choice",
            "question": "KET: — Did you like the green tea? — Yes, ___.",
            "options": [
              "I did",
              "I do",
              "I liked",
              "I was"
            ],
            "answer": 0,
            "explanation_cn": "Did 开头的一般过去时疑问句，回答用 I did。"
          },
          {
            "id": "fri-kp9",
            "type": "choice",
            "question": "KET: Pass ___ the teapot, please.",
            "options": [
              "me",
              "I",
              "my",
              "mine"
            ],
            "answer": 0,
            "explanation_cn": "动词 pass 后面用宾格 me。"
          },
          {
            "id": "fri-kp10",
            "type": "choice",
            "question": "KET: The Tea Road is ___ old road between China and other countries.",
            "options": [
              "an",
              "a",
              "the",
              "/（不填）"
            ],
            "answer": 0,
            "explanation_cn": "old 以元音音素开头，用 an。"
          },
          {
            "id": "fri-kp11",
            "type": "choice",
            "question": "KET: — Whose cup is this? — It's ___.",
            "options": [
              "mine",
              "my",
              "me",
              "I"
            ],
            "answer": 0,
            "explanation_cn": "「我的（杯子）」用名词性物主代词 mine。"
          },
          {
            "id": "fri-kp12",
            "type": "choice",
            "question": "KET: Please ___ the door when you leave the tea house.",
            "options": [
              "close",
              "closing",
              "closed",
              "closes"
            ],
            "answer": 0,
            "explanation_cn": "祈使句用动词原形 close。"
          }
        ]
      },
      {
        "id": "fri-grammar",
        "name_cn": "语法复习",
        "type": "grammar",
        "duration": 13,
        "questions": [
          {
            "id": "fri-gr1",
            "type": "choice",
            "question": "Chinese people ___ tea for thousands of years.",
            "options": [
              "have drunk",
              "drank",
              "drink",
              "will drink"
            ],
            "answer": 0,
            "explanation_cn": "for thousands of years 表示延续到现在，用现在完成时 have drunk。"
          },
          {
            "id": "fri-gr2",
            "type": "choice",
            "question": "The host gave us two ___ of tea.",
            "options": [
              "cups",
              "cup",
              "cupes",
              "cupies"
            ],
            "answer": 0,
            "explanation_cn": "cup 是可数名词，two 后面用复数 cups；两杯茶 two cups of tea。"
          },
          {
            "id": "fri-gr3",
            "type": "choice",
            "question": "Would you like ___ sugar in your tea?",
            "options": [
              "some",
              "any",
              "many",
              "a"
            ],
            "answer": 0,
            "explanation_cn": "表示委婉邀请、希望对方回答 yes 时，疑问句也用 some。"
          },
          {
            "id": "fri-gr4",
            "type": "choice",
            "question": "This tea tastes ___. I want another cup.",
            "options": [
              "good",
              "well",
              "badly",
              "bad"
            ],
            "answer": 0,
            "explanation_cn": "taste 是系动词，后面用形容词 good。"
          },
          {
            "id": "fri-gr5",
            "type": "choice",
            "question": "Tea ___ from China to the world long ago.",
            "options": [
              "spread",
              "spreaded",
              "spreads",
              "is spread"
            ],
            "answer": 0,
            "explanation_cn": "long ago 是过去时间；spread 的过去式还是 spread。"
          },
          {
            "id": "fri-gr6",
            "type": "choice",
            "question": "My mother likes tea ___ my father likes coffee.",
            "options": [
              "while",
              "so",
              "because",
              "or"
            ],
            "answer": 0,
            "explanation_cn": "while 表示对比：妈妈喜欢茶，而爸爸喜欢咖啡。"
          },
          {
            "id": "fri-gr7",
            "type": "choice",
            "question": "Don't forget ___ the door when you leave.",
            "options": [
              "to close",
              "closing",
              "close",
              "closed"
            ],
            "answer": 0,
            "explanation_cn": "forget to do sth：忘记要去做（还没做），用 to close。"
          },
          {
            "id": "fri-gr8",
            "type": "choice",
            "question": "The tea is too hot ___ .",
            "options": [
              "to drink",
              "drink",
              "drinking",
              "drank"
            ],
            "answer": 0,
            "explanation_cn": "too…to… 结构：太烫了而不能喝。"
          }
        ]
      }
    ]
  },
  {
    "day_cn": "周六",
    "day_en": "Saturday",
    "is_speaking_day": true,
    "total_duration": 50,
    "theme_cn": "AI口语 + 高频词汇 + 阅读理解",
    "modules": [
      {
        "id": "sat-speaking",
        "name_cn": "AI口语练习",
        "type": "speaking",
        "duration": 30,
        "questions": [
          {
            "id": "sat-sp1",
            "sentence": "What do you usually do on weekends?",
            "sentence_cn": "你周末通常做什么？",
            "options": [
              "I usually play basketball with my friends on weekends.",
              "I am a student.",
              "I have a cat.",
              "It is Sunday."
            ],
            "answer": 0,
            "pronunciation_tips": "注意 weekend 的重音在第一音节 /ˈwiːkend/，usually 的 s 发 /ʒ/ 音",
            "explanation_cn": "这题询问周末活动。on weekends 意为在周末（美式），英式常用 at weekends。回答用一般现在时表示经常性活动。注意 weekend 是复合词：week + end。",
            "explanation_en": "This question asks about weekend activities. 'On weekends' is American English; British English uses 'at weekends'. Use the simple present tense for habitual activities. Note: 'weekend' is a compound word: week + end.",
            "answer_cn_hint": "它在问「周末通常做什么」，答句要说一件具体的活动，usually 表示习惯。",
            "options_cn": [
              "我周末通常和朋友们打篮球。",
              "我是一名学生。",
              "我有一只猫。",
              "今天是星期天。"
            ]
          },
          {
            "id": "sat-sp2",
            "sentence": "What's your favorite holiday? Why?",
            "sentence_cn": "你最喜欢的节日是什么？为什么？",
            "options": [
              "My favorite holiday is Spring Festival because I can get red envelopes.",
              "I like eating.",
              "Today is a holiday.",
              "I don't know."
            ],
            "answer": 0,
            "pronunciation_tips": "注意 holiday 的发音 /ˈhɒlədeɪ/，festival 重音在第一音节 /ˈfestɪvl/",
            "explanation_cn": "这题询问最喜欢的节日。Spring Festival 是春节。red envelopes 是红包。回答格式：My favorite holiday is + 节日 + because + 原因。常见节日：Christmas, Thanksgiving, Mid-Autumn Festival。",
            "explanation_en": "This question asks about favorite holidays. 'Spring Festival' is Chinese New Year. 'Red envelopes' are monetary gifts. Answer format: My favorite holiday is + holiday + because + reason. Common holidays: Christmas, Thanksgiving, Mid-Autumn Festival.",
            "answer_cn_hint": "它问「最喜欢的节日 + 为什么」，答句要说出节日名，再说一句理由。",
            "options_cn": [
              "我最喜欢的节日是春节，因为我可以收到红包。",
              "我喜欢吃东西。",
              "今天是节日。",
              "我不知道。"
            ]
          },
          {
            "id": "sat-sp3",
            "sentence": "How do you celebrate your birthday?",
            "sentence_cn": "你怎么庆祝生日？",
            "options": [
              "I usually have a birthday party with my family and friends.",
              "I am happy.",
              "My birthday is in May.",
              "I like cake."
            ],
            "answer": 0,
            "pronunciation_tips": "注意 celebrate 的重音在第一音节 /ˈselɪbreɪt/，birthday 中 th 发 /θ/",
            "explanation_cn": "这题询问生日庆祝方式。celebrate 意为庆祝。回答可以包括：have a party（开派对），eat birthday cake（吃蛋糕），invite friends（邀请朋友）。注意 celebrate 的拼写和重音。",
            "explanation_en": "This question asks about birthday celebration. 'Celebrate' means to mark a special occasion. Answers can include: have a party, eat birthday cake, invite friends. Note the spelling and stress of 'celebrate'.",
            "answer_cn_hint": "它在问「怎么庆祝」，答句要说生日那天的活动，不是日期。",
            "options_cn": [
              "我通常和家人朋友一起开生日聚会。",
              "我很开心。",
              "我的生日在五月。",
              "我喜欢蛋糕。"
            ]
          },
          {
            "id": "sat-sp4",
            "sentence": "What would you do if you had a million dollars?",
            "sentence_cn": "如果你有一百万美元你会做什么？",
            "options": [
              "If I had a million dollars, I would travel around the world.",
              "I have money.",
              "I like dollars.",
              "Money is important."
            ],
            "answer": 0,
            "pronunciation_tips": "注意 million 的发音 /ˈmɪljən/，would 和 I 连读 /wʊdaɪ/，dollars 注意 /ˈdɒləz/",
            "explanation_cn": "这是虚拟语气题。If + 过去时, would + 动词原形，表示对现在的虚拟假设。注意这里 had 不是过去时而是虚拟语气用法。travel around the world 意为环游世界。",
            "explanation_en": "This is a subjunctive mood question. 'If + past tense, would + base verb' expresses a hypothetical situation about the present. Note: 'had' here is subjunctive, not past tense. 'Travel around the world' means to visit many countries globally.",
            "answer_cn_hint": "这是假设句，问「如果……你会做什么」，答句要用 If … I would … 说出你会做的事。",
            "options_cn": [
              "如果我有一百万美元，我会环游世界。",
              "我有钱。",
              "我喜欢美元。",
              "钱很重要。"
            ]
          },
          {
            "id": "sat-sp5",
            "sentence": "Describe a book you recently read.",
            "sentence_cn": "描述一本你最近读过的书。",
            "options": [
              "I recently read 'Harry Potter'. It's about a young wizard who goes to a magic school.",
              "I don't like reading.",
              "Books are expensive.",
              "I read every day."
            ],
            "answer": 0,
            "pronunciation_tips": "注意 recently 的发音 /ˈriːsəntli/，wizard 的 /wɪzəd/，magic 重音在第一音节",
            "explanation_cn": "这题要求描述一本书。回答应包括：书名、内容简述、个人感受。recently 意为最近，常与现在完成时或过去时搭配。wizard 意为巫师，magic school 意为魔法学校。",
            "explanation_en": "This question requires describing a book. Your answer should include: title, brief content summary, personal feelings. 'Recently' means lately and is often used with present perfect or past tense. 'Wizard' means a male magic user, 'magic school' means a school for learning magic.",
            "answer_cn_hint": "这是请你介绍一本书，答句要有书名，再说书里讲了什么。",
            "options_cn": [
              "我最近读了《哈利·波特》，讲的是一个去魔法学校上学的小巫师。",
              "我不喜欢读书。",
              "书很贵。",
              "我每天都读书。"
            ]
          }
        ]
      },
      {
        "id": "sat-vocab",
        "name_cn": "高频词汇",
        "type": "vocabulary_game",
        "duration": 5,
        "words": [
          {
            "word": "curious",
            "phonetic": "/ˈkjʊəriəs/",
            "meaning": "好奇的",
            "emoji": "🤔",
            "example_en": "Children are curious about everything.",
            "example_cn": "孩子们对一切都很好奇。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🧳",
                  "🪨",
                  "🤔",
                  "⛰️"
                ],
                "answer": 2
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🪨",
                  "🤔",
                  "😴",
                  "📚"
                ],
                "answer": 1
              },
              {
                "type": "meaning_choice",
                "prompt": "curious 是什么意思？（1/2）",
                "options": [
                  "邻居",
                  "危险的",
                  "好奇的",
                  "古老的"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "curious 是什么意思？（2/2）",
                "options": [
                  "危险的",
                  "邻居",
                  "好奇的",
                  "志愿者"
                ],
                "answer": 2
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: cu__i__us",
                "answer": "ro"
              }
            ],
            "letters": [
              "c",
              "u",
              "r",
              "i",
              "o",
              "u",
              "s"
            ],
            "syllables": [
              "cu",
              "rious"
            ],
            "hint_cn": "什么都想问“为什么”，总想弄个明白"
          },
          {
            "word": "ancient",
            "phonetic": "/ˈeɪnʃənt/",
            "meaning": "古老的",
            "emoji": "🏛️",
            "example_en": "We visited an ancient temple.",
            "example_cn": "我们参观了一座古老的寺庙。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🛋️",
                  "🍔",
                  "🏛️",
                  "📈"
                ],
                "answer": 2
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "📈",
                  "🏛️",
                  "🎸",
                  "🌸"
                ],
                "answer": 1
              },
              {
                "type": "meaning_choice",
                "prompt": "ancient 是什么意思？（1/2）",
                "options": [
                  "志愿者",
                  "危险的",
                  "好奇的",
                  "古老的"
                ],
                "answer": 3
              },
              {
                "type": "meaning_choice",
                "prompt": "ancient 是什么意思？（2/2）",
                "options": [
                  "古老的",
                  "危险的",
                  "邻居",
                  "志愿者"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: an__i__nt",
                "answer": "ce"
              }
            ],
            "letters": [
              "a",
              "n",
              "c",
              "i",
              "e",
              "n",
              "t"
            ],
            "syllables": [
              "an",
              "cient"
            ],
            "hint_cn": "很久很久以前留下来的，老得不得了"
          },
          {
            "word": "neighbor",
            "phonetic": "/ˈneɪbə/",
            "meaning": "邻居",
            "emoji": "🏘️",
            "example_en": "My neighbor is very friendly.",
            "example_cn": "我的邻居很友好。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🔍",
                  "⛰️",
                  "🎸",
                  "🏘️"
                ],
                "answer": 3
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🚗",
                  "🏘️",
                  "📚",
                  "📉"
                ],
                "answer": 1
              },
              {
                "type": "meaning_choice",
                "prompt": "neighbor 是什么意思？（1/2）",
                "options": [
                  "危险的",
                  "好奇的",
                  "古老的",
                  "邻居"
                ],
                "answer": 3
              },
              {
                "type": "meaning_choice",
                "prompt": "neighbor 是什么意思？（2/2）",
                "options": [
                  "古老的",
                  "邻居",
                  "志愿者",
                  "危险的"
                ],
                "answer": 1
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: ne__gh__or",
                "answer": "ib"
              }
            ],
            "letters": [
              "n",
              "e",
              "i",
              "g",
              "h",
              "b",
              "o",
              "r"
            ],
            "syllables": [
              "nei",
              "ghbor"
            ],
            "hint_cn": "住在你家隔壁的那个人"
          },
          {
            "word": "dangerous",
            "phonetic": "/ˈdeɪndʒərəs/",
            "meaning": "危险的",
            "emoji": "⚠️",
            "example_en": "It's dangerous to play on the road.",
            "example_cn": "在马路上玩很危险。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🌧️",
                  "🎉",
                  "⚠️",
                  "😴"
                ],
                "answer": 2
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🏀",
                  "🔥",
                  "⚠️",
                  "😴"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "dangerous 是什么意思？（1/2）",
                "options": [
                  "古老的",
                  "危险的",
                  "志愿者",
                  "好奇的"
                ],
                "answer": 1
              },
              {
                "type": "meaning_choice",
                "prompt": "dangerous 是什么意思？（2/2）",
                "options": [
                  "危险的",
                  "好奇的",
                  "志愿者",
                  "邻居"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: dan__er__us",
                "answer": "go"
              }
            ],
            "letters": [
              "d",
              "a",
              "n",
              "g",
              "e",
              "r",
              "o",
              "u",
              "s"
            ],
            "syllables": [
              "dan",
              "ge",
              "rous"
            ],
            "hint_cn": "碰了会受伤，要离得远一点"
          },
          {
            "word": "volunteer",
            "phonetic": "/ˌvɒlənˈtɪə/",
            "meaning": "志愿者",
            "emoji": "🤲",
            "example_en": "She works as a volunteer at the hospital.",
            "example_cn": "她在医院做志愿者。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🌸",
                  "🧳",
                  "📉",
                  "🤲"
                ],
                "answer": 3
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🔍",
                  "🤲",
                  "🚗",
                  "😈"
                ],
                "answer": 1
              },
              {
                "type": "meaning_choice",
                "prompt": "volunteer 是什么意思？（1/2）",
                "options": [
                  "好奇的",
                  "邻居",
                  "志愿者",
                  "古老的"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "volunteer 是什么意思？（2/2）",
                "options": [
                  "好奇的",
                  "志愿者",
                  "危险的",
                  "邻居"
                ],
                "answer": 1
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: vol__nt__er",
                "answer": "ue"
              }
            ],
            "letters": [
              "v",
              "o",
              "l",
              "u",
              "n",
              "t",
              "e",
              "e",
              "r"
            ],
            "syllables": [
              "vol",
              "un",
              "teer"
            ],
            "hint_cn": "不要钱也愿意去帮忙的人"
          }
        ]
      },
      {
        "id": "sat-reading",
        "name_cn": "阅读理解",
        "type": "reading",
        "duration": 10,
        "passage": "The Mid-Autumn Festival is a special day for family in China. It comes in September or October, when the moon is round and bright. On that evening, the whole family sit together in the open air, watch the moon and eat mooncakes. Mooncakes are small round cakes with different fillings, like lotus seeds and red beans. People love them because the round shape means family reunion. There are also many old stories about the moon, and children enjoy listening to them under the bright moonlight.",
        "passage_cn": "中秋节是中国人团圆的特殊日子。它在九月或十月到来，那时月亮又圆又亮。那天晚上，全家人坐在户外，一起赏月、吃月饼。月饼是小小的圆饼，里面有各种馅，比如莲蓉和红豆。人们喜爱月饼，因为它圆圆的形状代表全家团圆。关于月亮还有许多古老的故事，孩子们喜欢在明亮的月光下听这些故事。",
        "questions": [
          {
            "id": "sat-rd1",
            "type": "choice",
            "question": "When is the Mid-Autumn Festival?",
            "options": [
              "In July or August",
              "In September or October",
              "In November or December",
              "In January or February"
            ],
            "answer": 1,
            "explanation_cn": "第二句：comes in September or October（九月或十月）。"
          },
          {
            "id": "sat-rd3",
            "type": "choice",
            "question": "What do people eat on the Mid-Autumn Festival?",
            "options": [
              "Noodles",
              "Zongzi",
              "Mooncakes",
              "Hamburgers"
            ],
            "answer": 2,
            "explanation_cn": "那天晚上全家人一起赏月、吃月饼（mooncakes）。"
          },
          {
            "id": "sat-rd5",
            "type": "choice",
            "question": "Why do people love mooncakes?",
            "options": [
              "The round shape means family reunion.",
              "They are very cheap.",
              "They are very big.",
              "They are made in factories."
            ],
            "answer": 0,
            "explanation_cn": "圆圆的形状代表全家团圆（family reunion）。"
          },
          {
            "id": "sat-rd10",
            "type": "choice",
            "question": "Which one is NOT talked about in the Mid-Autumn passage?",
            "options": [
              "People give lucky money that day.",
              "People watch the moon.",
              "People eat mooncakes.",
              "There are old stories about the moon."
            ],
            "answer": 0,
            "explanation_cn": "发压岁钱是春节的习俗，文章没提；其余三项都在文中。"
          }
        ]
      },
      {
        "id": "sat-mc",
        "name_cn": "单项选择",
        "type": "multiple_choice",
        "duration": 5,
        "questions": [
          {
            "id": "sat-mc1",
            "type": "choice",
            "question": "The Mid-Autumn Festival comes ___ September or October.",
            "options": [
              "in",
              "on",
              "at",
              "of"
            ],
            "answer": 0,
            "explanation_cn": "月份前面用 in：in September or October。"
          },
          {
            "id": "sat-mc2",
            "type": "choice",
            "question": "On that evening, the family sit together and ___ the moon.",
            "options": [
              "watch",
              "watches",
              "watched",
              "watching"
            ],
            "answer": 0,
            "explanation_cn": "and 连接两个动作，与 sit 并列，用动词原形 watch。"
          },
          {
            "id": "sat-mc3",
            "type": "choice",
            "question": "Mooncakes are small ___ cakes.",
            "options": [
              "round",
              "square",
              "long",
              "tall"
            ],
            "answer": 0,
            "explanation_cn": "月饼是圆圆的小饼，round 意思是「圆的」。"
          },
          {
            "id": "sat-mc4",
            "type": "choice",
            "question": "The round shape ___ family reunion.",
            "options": [
              "means",
              "mean",
              "meaning",
              "meant"
            ],
            "answer": 0,
            "explanation_cn": "主语 the round shape 是单数，动词用 means。"
          }
        ]
      }
    ]
  },
  {
    "day_cn": "周日",
    "day_en": "Sunday",
    "is_speaking_day": false,
    "total_duration": 25,
    "theme_cn": "阅读理解 + 高频词汇 + 完形填空",
    "modules": [
      {
        "id": "sun-vocab",
        "name_cn": "高频词汇",
        "type": "vocabulary_game",
        "duration": 10,
        "words": [
          {
            "word": "knowledge",
            "phonetic": "/ˈnɒlɪdʒ/",
            "meaning": "知识",
            "emoji": "🎓",
            "example_en": "Knowledge is power.",
            "example_cn": "知识就是力量。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🎓",
                  "🚗",
                  "🎉",
                  "⛰️"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "📝",
                  "😈",
                  "🎓",
                  "🦁"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "knowledge 是什么意思？（1/2）",
                "options": [
                  "天气",
                  "健康的",
                  "知识",
                  "惊讶，惊喜"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "knowledge 是什么意思？（2/2）",
                "options": [
                  "天气",
                  "机器",
                  "惊讶，惊喜",
                  "知识"
                ],
                "answer": 3
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: kno__le__ge",
                "answer": "wd"
              }
            ],
            "letters": [
              "k",
              "n",
              "o",
              "w",
              "l",
              "e",
              "d",
              "g",
              "e"
            ],
            "syllables": [
              "know",
              "ledge"
            ],
            "hint_cn": "书本和老师给你的那些“懂的东西”"
          },
          {
            "word": "healthy",
            "phonetic": "/ˈhelθi/",
            "meaning": "健康的",
            "emoji": "🥗",
            "example_en": "Eating vegetables keeps you healthy.",
            "example_cn": "吃蔬菜让你保持健康。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "😴",
                  "⛰️",
                  "😴",
                  "🥗"
                ],
                "answer": 3
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🌸",
                  "📉",
                  "🛋️",
                  "🥗"
                ],
                "answer": 3
              },
              {
                "type": "meaning_choice",
                "prompt": "healthy 是什么意思？（1/2）",
                "options": [
                  "知识",
                  "健康的",
                  "天气",
                  "机器"
                ],
                "answer": 1
              },
              {
                "type": "meaning_choice",
                "prompt": "healthy 是什么意思？（2/2）",
                "options": [
                  "机器",
                  "天气",
                  "惊讶，惊喜",
                  "健康的"
                ],
                "answer": 3
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: he__l__hy",
                "answer": "at"
              }
            ],
            "letters": [
              "h",
              "e",
              "a",
              "l",
              "t",
              "h",
              "y"
            ],
            "syllables": [
              "heal",
              "thy"
            ],
            "hint_cn": "不生病、身体棒棒的"
          },
          {
            "word": "machine",
            "phonetic": "/məˈʃiːn/",
            "meaning": "机器",
            "emoji": "⚙️",
            "example_en": "This machine makes coffee.",
            "example_cn": "这台机器可以做咖啡。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🏀",
                  "🐰",
                  "⚙️",
                  "🤝"
                ],
                "answer": 2
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "⚙️",
                  "😈",
                  "🛋️",
                  "🍔"
                ],
                "answer": 0
              },
              {
                "type": "meaning_choice",
                "prompt": "machine 是什么意思？（1/2）",
                "options": [
                  "天气",
                  "知识",
                  "惊讶，惊喜",
                  "机器"
                ],
                "answer": 3
              },
              {
                "type": "meaning_choice",
                "prompt": "machine 是什么意思？（2/2）",
                "options": [
                  "天气",
                  "惊讶，惊喜",
                  "知识",
                  "机器"
                ],
                "answer": 3
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: ma__h__ne",
                "answer": "ci"
              }
            ],
            "letters": [
              "m",
              "a",
              "c",
              "h",
              "i",
              "n",
              "e"
            ],
            "syllables": [
              "ma",
              "chine"
            ],
            "hint_cn": "通上电就能帮你干活的东西"
          },
          {
            "word": "weather",
            "phonetic": "/ˈweðə/",
            "meaning": "天气",
            "emoji": "🌤️",
            "example_en": "The weather is nice today.",
            "example_cn": "今天天气很好。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "😴",
                  "🌤️",
                  "🎸",
                  "🐛"
                ],
                "answer": 1
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🌤️",
                  "🏀",
                  "⛰️",
                  "😭"
                ],
                "answer": 0
              },
              {
                "type": "meaning_choice",
                "prompt": "weather 是什么意思？（1/2）",
                "options": [
                  "天气",
                  "健康的",
                  "知识",
                  "惊讶，惊喜"
                ],
                "answer": 0
              },
              {
                "type": "meaning_choice",
                "prompt": "weather 是什么意思？（2/2）",
                "options": [
                  "惊讶，惊喜",
                  "天气",
                  "知识",
                  "健康的"
                ],
                "answer": 1
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: we__t__er",
                "answer": "ah"
              }
            ],
            "letters": [
              "w",
              "e",
              "a",
              "t",
              "h",
              "e",
              "r"
            ],
            "syllables": [
              "wea",
              "ther"
            ],
            "hint_cn": "今天晴还是下雨，出门前要看一看"
          },
          {
            "word": "surprise",
            "phonetic": "/səˈpraɪz/",
            "meaning": "惊讶，惊喜",
            "emoji": "😲",
            "example_en": "What a surprise!",
            "example_cn": "真是一个惊喜！",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "😈",
                  "😲",
                  "🍰",
                  "🎸"
                ],
                "answer": 1
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🤝",
                  "🐌",
                  "😲",
                  "🎉"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "surprise 是什么意思？（1/2）",
                "options": [
                  "知识",
                  "惊讶，惊喜",
                  "健康的",
                  "机器"
                ],
                "answer": 1
              },
              {
                "type": "meaning_choice",
                "prompt": "surprise 是什么意思？（2/2）",
                "options": [
                  "机器",
                  "惊讶，惊喜",
                  "健康的",
                  "天气"
                ],
                "answer": 1
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: su__pr__se",
                "answer": "ri"
              }
            ],
            "letters": [
              "s",
              "u",
              "r",
              "p",
              "r",
              "i",
              "s",
              "e"
            ],
            "syllables": [
              "sur",
              "prise"
            ],
            "hint_cn": "事先一点都不知道，突然发生的开心事"
          }
        ]
      },
      {
        "id": "sun-cloze",
        "name_cn": "完形填空",
        "type": "cloze",
        "duration": 10,
        "passage": "Peking Opera is one of China's oldest 1___ arts. It started more than 200 years ago. The actors wear beautiful 2___ and paint their faces in different colours. A red face 3___ a good and brave man, and a white face means a bad man. Many old people love to 4___ Peking Opera on TV or in the theatre. Some children learn it 5___ school clubs. If you watch it once, you will never 6___ it.",
        "questions": [
          {
            "id": "sun-cz1",
            "type": "choice",
            "question": "1___",
            "options": [
              "folk",
              "fast",
              "funny",
              "foreign"
            ],
            "answer": 0,
            "explanation_cn": "folk art：民间艺术，京剧是中国的民间艺术。"
          },
          {
            "id": "sun-cz2",
            "type": "choice",
            "question": "2___",
            "options": [
              "clothes",
              "books",
              "cars",
              "glasses"
            ],
            "answer": 0,
            "explanation_cn": "演员穿着漂亮的戏服，用 clothes。"
          },
          {
            "id": "sun-cz3",
            "type": "choice",
            "question": "3___",
            "options": [
              "means",
              "makes",
              "takes",
              "puts"
            ],
            "answer": 0,
            "explanation_cn": "红脸「代表」好人，means 表示「意味着」。"
          },
          {
            "id": "sun-cz4",
            "type": "choice",
            "question": "4___",
            "options": [
              "watch",
              "touch",
              "draw",
              "close"
            ],
            "answer": 0,
            "explanation_cn": "在电视上「观看」京剧用 watch。"
          },
          {
            "id": "sun-cz5",
            "type": "choice",
            "question": "5___",
            "options": [
              "in",
              "on",
              "under",
              "behind"
            ],
            "answer": 0,
            "explanation_cn": "「在学校社团里」用 in school clubs。"
          },
          {
            "id": "sun-cz6",
            "type": "choice",
            "question": "6___",
            "options": [
              "forget",
              "remember",
              "miss",
              "hate"
            ],
            "answer": 0,
            "explanation_cn": "看过一次就不会「忘记」，never forget。"
          }
        ]
      },
      {
        "id": "sun-listening",
        "name_cn": "听力练习",
        "type": "listening",
        "duration": 5,
        "questions": [
          {
            "id": "sun-ls1",
            "type": "choice",
            "question": "Which sentence do you hear?",
            "audio_text": "Peking Opera is one of China's oldest folk arts.",
            "options": [
              "Peking Opera is one of China's oldest folk arts.",
              "Peking Opera is one of China's newest folk arts.",
              "Peking Opera is one of China's oldest folk dances.",
              "Beijing duck is one of China's oldest folk arts."
            ],
            "answer": 0,
            "explanation_cn": "关键词 oldest（最古老的）和 folk arts（民间艺术）。"
          },
          {
            "id": "sun-ls2",
            "type": "choice",
            "question": "Which sentence do you hear?",
            "audio_text": "The actors paint their faces in different colours.",
            "options": [
              "The actors paint their faces in different colours.",
              "The actors wear their hats in different colours.",
              "The actors paint their houses in different colours.",
              "The actors dance in different colours."
            ],
            "answer": 0,
            "explanation_cn": "paint their faces（画脸），不是 hats 或 houses。"
          },
          {
            "id": "sun-ls3",
            "type": "choice",
            "question": "Which sentence do you hear?",
            "audio_text": "A red face means a good and brave man.",
            "options": [
              "A red face means a good and brave man.",
              "A white face means a good and brave man.",
              "A red face means a bad and silly man.",
              "A black face means a good and brave man."
            ],
            "answer": 0,
            "explanation_cn": "red face（红脸）代表好人，white face 代表坏人。"
          },
          {
            "id": "sun-ls4",
            "type": "choice",
            "question": "Which sentence do you hear?",
            "audio_text": "Many old people love to watch Peking Opera.",
            "options": [
              "Many old people love to watch Peking Opera.",
              "Many young people love to watch Peking Opera.",
              "Many old people hate to watch Peking Opera.",
              "Many children love to draw Peking Opera."
            ],
            "answer": 0,
            "explanation_cn": "主语是 old people（老人），动词是 love to watch。"
          },
          {
            "id": "sun-ls5",
            "type": "choice",
            "question": "Which sentence do you hear?",
            "audio_text": "It is an important part of Chinese culture.",
            "options": [
              "It is an important part of Chinese culture.",
              "It is an important part of American culture.",
              "It is an impossible part of Chinese culture.",
              "It is an important picture of Chinese culture."
            ],
            "answer": 0,
            "explanation_cn": "关键词 important part（重要部分）和 Chinese culture（中国文化）。"
          }
        ]
      }
    ]
  }
];

const WEEK2 = [
  {
    "day_cn": "周一",
    "day_en": "Monday",
    "is_speaking_day": true,
    "total_duration": 50,
    "theme_cn": "AI口语 + 高频词汇 + 阅读理解",
    "modules": [
      {
        "id": "w2-mon-speaking",
        "name_cn": "AI口语练习",
        "type": "speaking",
        "duration": 30,
        "questions": [
          {
            "id": "w2-mon-sp1",
            "sentence": "What time do you get up on school days?",
            "sentence_cn": "上学日你几点起床？",
            "options": [
              "I get up at six thirty on school days.",
              "I go to bed at six thirty.",
              "My school starts at eight o'clock.",
              "I had lunch at twelve."
            ],
            "answer": 0,
            "pronunciation_tips": "注意 thirty /ˈθɜːti/ 的咬舌音 θ，six thirty 连读时 d 音轻过渡",
            "explanation_cn": "询问时间用 What time。回答用 I get up at + 时间。注意 get up 意为起床，at 用在具体时间点前面。",
            "explanation_en": "Use 'What time' to ask about the clock. Answer with 'I get up at + time'. Note: 'get up' means to rise from bed, and 'at' goes before a specific time.",
            "answer_cn_hint": "它在问「几点起床」，答句要有具体时间，而且必须是起床这件事。",
            "options_cn": [
              "上学日我六点半起床。",
              "我六点半睡觉。",
              "我八点开始上课。",
              "我十二点吃了午饭。"
            ]
          },
          {
            "id": "w2-mon-sp2",
            "sentence": "What's your favorite food?",
            "sentence_cn": "你最喜欢的食物是什么？",
            "options": [
              "My favorite food is noodles.",
              "My favorite color is blue.",
              "My favorite subject is art.",
              "I am watching TV now."
            ],
            "answer": 0,
            "pronunciation_tips": "注意 noodles /ˈnuːdlz/ 的长元音 uː，词尾 s 不要漏读",
            "explanation_cn": "favorite 意为最喜欢的，问食物答食物。B 和 C 答非所问（颜色、科目），D 时态不对。注意 My favorite food is... 是常用句型。",
            "explanation_en": "'Favorite' means most liked. The question asks about food, so answer with a food. B and C answer different questions (color, subject); D uses the wrong tense. Pattern: 'My favorite food is...'",
            "answer_cn_hint": "它在问「最喜欢的食物」，答句要说食物名，不要答颜色或者科目。",
            "options_cn": [
              "我最喜欢的食物是面条。",
              "我最喜欢的颜色是蓝色。",
              "我最喜欢的科目是美术。",
              "我现在在看电视。"
            ]
          },
          {
            "id": "w2-mon-sp3",
            "sentence": "What do you usually do after school?",
            "sentence_cn": "放学后你通常做什么？",
            "options": [
              "I usually do my homework first.",
              "I am doing my homework now.",
              "I did my homework yesterday.",
              "I will go to school tomorrow."
            ],
            "answer": 0,
            "pronunciation_tips": "usually /ˈjuːʒuəli/ 注意中间的 ʒ 音，不要读成 usually 中的 j 音",
            "explanation_cn": "usually 是频度副词，表示经常性习惯，用一般现在时。A 正确；B 是现在进行时（正在做）；C 是过去时；D 答非所问。",
            "explanation_en": "'Usually' is an adverb of frequency, so the simple present tense is used. A is correct; B is present continuous, C is past tense, and D does not answer the question.",
            "answer_cn_hint": "它在问「通常做什么」（习惯），答句要用一般现在时，不能答\"正在做\"或\"昨天做\"。",
            "options_cn": [
              "我通常先做作业。",
              "我现在正在做作业。",
              "我昨天做了作业。",
              "我明天要去上学。"
            ]
          },
          {
            "id": "w2-mon-sp4",
            "sentence": "What's the weather like today?",
            "sentence_cn": "今天天气怎么样？",
            "options": [
              "It is sunny and warm today.",
              "It was rainy yesterday.",
              "It is my sister's birthday today.",
              "There are seven days in a week."
            ],
            "answer": 0,
            "pronunciation_tips": "weather /ˈweðə/ 注意 th 读 /ð/ 不是 /θ/，sunny /ˈsʌni/ 双写 n",
            "explanation_cn": "问天气的固定句型是 What's the weather like? 回答用 It is + 天气形容词。B 时态是过去，C、D 答非所问。",
            "explanation_en": "The fixed pattern for asking about weather is 'What's the weather like?' Answer with 'It is + weather adjective'. B uses past tense; C and D do not answer the question.",
            "answer_cn_hint": "它在问「今天」的天气，答句要说今天，不能答昨天。",
            "options_cn": [
              "今天晴朗又暖和。",
              "昨天下雨了。",
              "今天是我妹妹的生日。",
              "一个星期有七天。"
            ]
          },
          {
            "id": "w2-mon-sp5",
            "sentence": "How do you help at home?",
            "sentence_cn": "你在家里怎么帮忙做家务？",
            "options": [
              "I often wash the dishes after dinner.",
              "My mother cooks dinner for us.",
              "The kitchen is very clean.",
              "Dinner is ready at six."
            ],
            "answer": 0,
            "pronunciation_tips": "注意 wash /wɒʃ/ 的 ʃ 音，dishes 词尾 -es 读 /ɪz/",
            "explanation_cn": "问你怎么帮忙，回答要说自己做的事。A 我常洗碗，正确；B 说的是妈妈；C、D 都不是回答做家务。",
            "explanation_en": "The question asks what YOU do, so the answer must be your own action. A (I often wash the dishes) is correct; B talks about mother; C and D do not answer the question.",
            "answer_cn_hint": "它问的是「你」怎么帮忙，答句的主语要是 I，不能答别人做家务。",
            "options_cn": [
              "我常常在晚饭后洗碗。",
              "我妈妈给我们做晚饭。",
              "厨房很干净。",
              "晚饭六点做好。"
            ]
          }
        ]
      },
      {
        "id": "w2-mon-vocab",
        "name_cn": "高频词汇",
        "type": "vocabulary_game",
        "duration": 5,
        "words": [
          {
            "word": "breakfast",
            "phonetic": "/ˈbrekfəst/",
            "meaning": "早餐",
            "emoji": "🍳",
            "example_en": "I have breakfast at seven.",
            "example_cn": "我七点吃早餐。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🍳",
                  "⭐",
                  "🚗",
                  "⚽"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "⚽",
                  "⭐",
                  "🍳",
                  "🚗"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "breakfast 是什么意思？（1/2）",
                "options": [
                  "美味的",
                  "蔬菜",
                  "早餐",
                  "雨伞"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "breakfast 是什么意思？（2/2）",
                "options": [
                  "早餐",
                  "雨伞",
                  "美味的",
                  "蔬菜"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: br__kfast",
                "answer": "ea"
              }
            ],
            "letters": [
              "b",
              "r",
              "e",
              "a",
              "k",
              "f",
              "a",
              "s",
              "t"
            ],
            "syllables": [
              "break",
              "fast"
            ],
            "hint_cn": "早上刚起来吃的那一顿"
          },
          {
            "word": "delicious",
            "phonetic": "/dɪˈlɪʃəs/",
            "meaning": "美味的",
            "emoji": "😋",
            "example_en": "The noodles are delicious.",
            "example_cn": "这面条很好吃。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "😋",
                  "⭐",
                  "🚲",
                  "🌧️"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🌧️",
                  "⭐",
                  "😋",
                  "🚲"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "delicious 是什么意思？（1/2）",
                "options": [
                  "早餐",
                  "蔬菜",
                  "美味的",
                  "雨伞"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "delicious 是什么意思？（2/2）",
                "options": [
                  "美味的",
                  "雨伞",
                  "早餐",
                  "蔬菜"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: deli__ous",
                "answer": "ci"
              }
            ],
            "letters": [
              "d",
              "e",
              "l",
              "i",
              "c",
              "i",
              "o",
              "u",
              "s"
            ],
            "syllables": [
              "de",
              "li",
              "cious"
            ],
            "hint_cn": "吃一口就忍不住想再吃一口"
          },
          {
            "word": "vegetable",
            "phonetic": "/ˈvedʒtəbl/",
            "meaning": "蔬菜",
            "emoji": "🥕",
            "example_en": "Eat more vegetables every day.",
            "example_cn": "每天多吃蔬菜。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🥕",
                  "⚽",
                  "🎵",
                  "🚗"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🚗",
                  "⚽",
                  "🥕",
                  "🎵"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "vegetable 是什么意思？（1/2）",
                "options": [
                  "早餐",
                  "美味的",
                  "蔬菜",
                  "雨伞"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "vegetable 是什么意思？（2/2）",
                "options": [
                  "蔬菜",
                  "雨伞",
                  "早餐",
                  "美味的"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: veg__able",
                "answer": "et"
              }
            ],
            "letters": [
              "v",
              "e",
              "g",
              "e",
              "t",
              "a",
              "b",
              "l",
              "e"
            ],
            "syllables": [
              "ve",
              "ge",
              "ta",
              "ble"
            ],
            "hint_cn": "青菜、胡萝卜那一类，吃了对身体好"
          },
          {
            "word": "umbrella",
            "phonetic": "/ʌmˈbrelə/",
            "meaning": "雨伞",
            "emoji": "☂️",
            "example_en": "Take an umbrella. It may rain.",
            "example_cn": "带上雨伞，可能会下雨。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "☂️",
                  "⭐",
                  "🎶",
                  "⚽"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "⚽",
                  "⭐",
                  "☂️",
                  "🎶"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "umbrella 是什么意思？（1/2）",
                "options": [
                  "蔬菜",
                  "美味的",
                  "雨伞",
                  "锻炼"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "umbrella 是什么意思？（2/2）",
                "options": [
                  "雨伞",
                  "锻炼",
                  "蔬菜",
                  "美味的"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: um__ella",
                "answer": "br"
              }
            ],
            "letters": [
              "u",
              "m",
              "b",
              "r",
              "e",
              "l",
              "l",
              "a"
            ],
            "syllables": [
              "um",
              "brel",
              "la"
            ],
            "hint_cn": "下雨天撑着它，就不会被淋湿"
          },
          {
            "word": "exercise",
            "phonetic": "/ˈeksəsaɪz/",
            "meaning": "锻炼；练习",
            "emoji": "🏃",
            "example_en": "Exercise makes you strong.",
            "example_cn": "锻炼让你强壮。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🏃",
                  "📖",
                  "🍎",
                  "☂️"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "☂️",
                  "📖",
                  "🏃",
                  "🍎"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "exercise 是什么意思？（1/2）",
                "options": [
                  "雨伞",
                  "蔬菜",
                  "锻炼；练习",
                  "早餐"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "exercise 是什么意思？（2/2）",
                "options": [
                  "锻炼；练习",
                  "早餐",
                  "雨伞",
                  "蔬菜"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: ex__cise",
                "answer": "er"
              }
            ],
            "letters": [
              "e",
              "x",
              "e",
              "r",
              "c",
              "i",
              "s",
              "e"
            ],
            "syllables": [
              "exer",
              "cise"
            ],
            "hint_cn": "跑步、跳绳，让身体变棒"
          }
        ]
      },
      {
        "id": "w2-mon-reading",
        "name_cn": "阅读理解",
        "type": "reading",
        "duration": 10,
        "passage": "China's high-speed trains are famous around the world. They run at about 350 kilometres per hour. A trip from Beijing to Shanghai takes only about four and a half hours by high-speed train. Ten years ago, the same trip took more than ten hours. The trains are clean, quiet and always on time. You can buy tickets with a mobile phone and get on the train without paper tickets.",
        "passage_cn": "中国的高铁世界闻名。它们的时速大约是350公里。坐高铁从北京到上海只需要大约四个半小时。十年前，同样的路程要花十多个小时。高铁干净、安静，而且总是准点。你可以用手机买票，不用纸质车票就能上车。",
        "questions": [
          {
            "id": "w2-mon-rd1",
            "type": "choice",
            "question": "How fast do China's high-speed trains run?",
            "options": [
              "About 350 kilometres per hour",
              "About 35 kilometres per hour",
              "About 3500 kilometres per hour",
              "About 35000 kilometres per hour"
            ],
            "answer": 0,
            "explanation_cn": "第二句：about 350 kilometres per hour（时速约350公里）。"
          },
          {
            "id": "w2-mon-rd2",
            "type": "choice",
            "question": "How long does a trip from Beijing to Shanghai take now?",
            "options": [
              "About four and a half hours",
              "About ten hours",
              "About forty minutes",
              "About one day"
            ],
            "answer": 0,
            "explanation_cn": "现在坐高铁只要大约四个半小时。"
          },
          {
            "id": "w2-mon-rd9",
            "type": "choice",
            "question": "Going by high-speed train is ___ than going by old train.",
            "options": [
              "much faster",
              "much slower",
              "a little slower",
              "the fastest"
            ],
            "answer": 0,
            "explanation_cn": "四小时半对十多小时，高铁快得多（much faster）。"
          },
          {
            "id": "w2-mon-rd10",
            "type": "choice",
            "question": "The best title for the passage about the fast trains is ___.",
            "options": [
              "China's High-speed Trains",
              "A Trip to Shanghai",
              "Trains in Old Times",
              "How to Buy Tickets"
            ],
            "answer": 0,
            "explanation_cn": "全文介绍中国高铁：速度、时间和便利。"
          }
        ]
      },
      {
        "id": "w2-mon-mc",
        "name_cn": "单项选择",
        "type": "multiple_choice",
        "duration": 5,
        "questions": [
          {
            "id": "w2-mon-mc1",
            "type": "choice",
            "question": "The high-speed train ___ at about 350 kilometres per hour.",
            "options": [
              "runs",
              "run",
              "running",
              "ran"
            ],
            "answer": 0,
            "explanation_cn": "主语 the train 三单，一般现在时用 runs。"
          },
          {
            "id": "w2-mon-mc2",
            "type": "choice",
            "question": "A trip to Shanghai ___ only four hours by high-speed train.",
            "options": [
              "takes",
              "take",
              "taking",
              "took"
            ],
            "answer": 0,
            "explanation_cn": "主语 a trip 是单数，用 takes（花费）。"
          },
          {
            "id": "w2-mon-mc3",
            "type": "choice",
            "question": "We ___ tickets with a mobile phone now.",
            "options": [
              "can buy",
              "can buys",
              "can buying",
              "can bought"
            ],
            "answer": 0,
            "explanation_cn": "情态动词 can 后面用动词原形 buy。"
          },
          {
            "id": "w2-mon-mc4",
            "type": "choice",
            "question": "The trains are clean, quiet and always ___ time.",
            "options": [
              "on",
              "in",
              "at",
              "of"
            ],
            "answer": 0,
            "explanation_cn": "on time 准时，固定搭配。"
          }
        ]
      }
    ]
  },
  {
    "day_cn": "周二",
    "day_en": "Tuesday",
    "is_speaking_day": false,
    "total_duration": 30,
    "theme_cn": "阅读理解 + 语法练习 + 单项选择",
    "modules": [
      {
        "id": "w2-tue-reading",
        "name_cn": "阅读理解",
        "type": "reading",
        "duration": 10,
        "passage": "The Chinese space station Tiangong is like a home in space. It flies more than 300 kilometres above the earth. Astronauts live and work there for about six months at a time. They do science experiments and even give lessons to students from space! The astronauts exercise every day, because living in space makes bones and muscles weak. They eat special space food and sleep in small sleeping bags on the wall.",
        "passage_cn": "中国空间站「天宫」就像太空里的家。它在距离地球三百多公里的高空飞行。宇航员每次在那里生活和工作大约六个月。他们做科学实验，甚至还从太空给学生上课！宇航员每天都要锻炼，因为在太空生活会让骨骼和肌肉变弱。他们吃特制的太空食品，睡在墙上的小睡袋里。",
        "questions": [
          {
            "id": "w2-tue-rd1",
            "type": "choice",
            "question": "What is Tiangong?",
            "options": [
              "The Chinese space station",
              "A high-speed train",
              "A new airport",
              "A big ship"
            ],
            "answer": 0,
            "explanation_cn": "天宫是中国空间站（space station）。"
          },
          {
            "id": "w2-tue-rd3",
            "type": "choice",
            "question": "How long do astronauts live there at a time?",
            "options": [
              "About six months",
              "About six days",
              "About six years",
              "About six weeks"
            ],
            "answer": 0,
            "explanation_cn": "宇航员每次在空间站待大约六个月。"
          },
          {
            "id": "w2-tue-rd5",
            "type": "choice",
            "question": "Why do astronauts exercise every day?",
            "options": [
              "Because space makes bones and muscles weak.",
              "Because they are bored.",
              "Because they want to lose weight.",
              "Because they sleep too much."
            ],
            "answer": 0,
            "explanation_cn": "太空生活让骨骼和肌肉变弱，所以要每天锻炼。"
          },
          {
            "id": "w2-tue-rd10",
            "type": "choice",
            "question": "The best title for the space station passage is ___.",
            "options": [
              "Life on the Tiangong Space Station",
              "How to Make Space Food",
              "A Trip to Beijing",
              "Sleeping in Space Hotels"
            ],
            "answer": 0,
            "explanation_cn": "全文围绕天宫空间站上的生活展开。"
          }
        ]
      },
      {
        "id": "w2-tue-grammar",
        "name_cn": "语法练习",
        "type": "grammar",
        "duration": 10,
        "questions": [
          {
            "id": "w2-tue-gr1",
            "type": "choice",
            "question": "Tiangong ___ around the earth every 90 minutes.",
            "options": [
              "goes",
              "go",
              "going",
              "went"
            ],
            "answer": 0,
            "explanation_cn": "主语 Tiangong 三单，一般现在时用 goes。"
          },
          {
            "id": "w2-tue-gr2",
            "type": "choice",
            "question": "The astronauts ___ to space by rocket last month.",
            "options": [
              "went",
              "go",
              "goes",
              "going"
            ],
            "answer": 0,
            "explanation_cn": "last month 过去时间，go 的过去式是 went。"
          },
          {
            "id": "w2-tue-gr3",
            "type": "choice",
            "question": "Space food ___ different from our food.",
            "options": [
              "is",
              "are",
              "am",
              "be"
            ],
            "answer": 0,
            "explanation_cn": "主语 space food 不可数单数，用 is。"
          },
          {
            "id": "w2-tue-gr4",
            "type": "choice",
            "question": "Astronauts must keep ___ in the station.",
            "options": [
              "healthy",
              "health",
              "healthly",
              "healthful"
            ],
            "answer": 0,
            "explanation_cn": "keep + 形容词：keep healthy 保持健康。"
          },
          {
            "id": "w2-tue-gr5",
            "type": "choice",
            "question": "It is important ___ every day in space.",
            "options": [
              "to exercise",
              "exercise",
              "exercising",
              "exercised"
            ],
            "answer": 0,
            "explanation_cn": "It is important to do sth：用 to exercise。"
          },
          {
            "id": "w2-tue-gr6",
            "type": "choice",
            "question": "The station has ___ rooms for work and sleep.",
            "options": [
              "several",
              "much",
              "a little",
              "a lot"
            ],
            "answer": 0,
            "explanation_cn": "rooms 可数复数，用 several（几个）。"
          }
        ]
      },
      {
        "id": "w2-tue-choice",
        "name_cn": "单项选择",
        "type": "multiple_choice",
        "duration": 10,
        "questions": [
          {
            "id": "w2-tue-mc1",
            "type": "choice",
            "question": "Tiangong is ___ home in space for astronauts.",
            "options": [
              "like a",
              "like an",
              "likes a",
              "liking a"
            ],
            "answer": 0,
            "explanation_cn": "be like a home：像一个家。"
          },
          {
            "id": "w2-tue-mc2",
            "type": "choice",
            "question": "It flies ___ 300 kilometres above the earth.",
            "options": [
              "more than",
              "more then",
              "much than",
              "most than"
            ],
            "answer": 0,
            "explanation_cn": "more than 300 km：三百多公里。"
          },
          {
            "id": "w2-tue-mc3",
            "type": "choice",
            "question": "Astronauts ___ and work there for about six months.",
            "options": [
              "live",
              "lives",
              "living",
              "lived"
            ],
            "answer": 0,
            "explanation_cn": "and 并列 live and work，主语复数用原形。"
          },
          {
            "id": "w2-tue-mc4",
            "type": "choice",
            "question": "They do science ___ in space.",
            "options": [
              "experiments",
              "experiment",
              "experimenting",
              "experimented"
            ],
            "answer": 0,
            "explanation_cn": "do experiments 做实验，experiment 用复数。"
          },
          {
            "id": "w2-tue-mc5",
            "type": "choice",
            "question": "Astronauts exercise every day ___ space makes them weak.",
            "options": [
              "because",
              "so",
              "but",
              "or"
            ],
            "answer": 0,
            "explanation_cn": "「因为」太空让骨骼变弱，用 because。"
          },
          {
            "id": "w2-tue-mc6",
            "type": "choice",
            "question": "They sleep in small bags ___ the wall.",
            "options": [
              "on",
              "in",
              "under",
              "between"
            ],
            "answer": 0,
            "explanation_cn": "睡袋固定「在墙上」，用 on the wall。"
          },
          {
            "id": "w2-tue-mc7",
            "type": "choice",
            "question": "In 2021, astronauts ___ a science lesson from space.",
            "options": [
              "gave",
              "give",
              "gives",
              "giving"
            ],
            "answer": 0,
            "explanation_cn": "in 2021 过去时间，用过去式 gave。"
          },
          {
            "id": "w2-tue-mc8",
            "type": "choice",
            "question": "___ of students watched the lesson on TV.",
            "options": [
              "Millions",
              "Million",
              "Millions of million",
              "Two millions"
            ],
            "answer": 0,
            "explanation_cn": "Millions of + 复数名词：数百万的。"
          }
        ]
      }
    ]
  },
  {
    "day_cn": "周三",
    "day_en": "Wednesday",
    "is_speaking_day": true,
    "total_duration": 50,
    "theme_cn": "AI口语 + 高频词汇 + 阅读理解",
    "modules": [
      {
        "id": "w2-wed-speaking",
        "name_cn": "AI口语练习",
        "type": "speaking",
        "duration": 30,
        "questions": [
          {
            "id": "w2-wed-sp1",
            "sentence": "Where did you go last weekend?",
            "sentence_cn": "上周末你去了哪里？",
            "options": [
              "I went to the zoo with my parents.",
              "I will go to the zoo tomorrow.",
              "I often go to the library.",
              "I am at home now."
            ],
            "answer": 0,
            "pronunciation_tips": "went 是 go 的过去式 /went/，zoo /zuː/ 长元音注意拉长",
            "explanation_cn": "last weekend 是过去时间，回答用过去式 went。B 是将来时，C 是习惯（一般现在时），D 是现在。",
            "explanation_en": "'Last weekend' is past time, so the answer uses the past form 'went'. B is future, C is a habit (simple present), D is present.",
            "answer_cn_hint": "它在问「去了哪里」（过去），答句要说一个地点，而且要用过去式。",
            "options_cn": [
              "我和爸爸妈妈去了动物园。",
              "我明天要去动物园。",
              "我常常去图书馆。",
              "我现在在家。"
            ]
          },
          {
            "id": "w2-wed-sp2",
            "sentence": "What's your favorite animal?",
            "sentence_cn": "你最喜欢的动物是什么？",
            "options": [
              "My favorite animal is the panda.",
              "My favorite fruit is the apple.",
              "I have two cats at home.",
              "Pandas live in China."
            ],
            "answer": 0,
            "pronunciation_tips": "panda /ˈpændə/ 注意 æ 发饱满，animal /ˈænɪml/ 共三个音节",
            "explanation_cn": "问最喜欢的动物，A 直接回答，正确。B 答的是水果；C、D 是事实但不是对这个问题的回答。",
            "explanation_en": "The question asks for your favorite animal. A answers directly; B answers about fruit; C and D are true facts but not answers to this question.",
            "answer_cn_hint": "它在问「最喜欢的动物」，答句要说动物名，不能答水果、颜色或者几口人。",
            "options_cn": [
              "我最喜欢的动物是熊猫。",
              "我最喜欢的水果是苹果。",
              "我家里有两只猫。",
              "熊猫生活在中国。"
            ]
          },
          {
            "id": "w2-wed-sp3",
            "sentence": "Do you like cooking?",
            "sentence_cn": "你喜欢做饭吗？",
            "options": [
              "Yes, I do. I can make eggs and pancakes.",
              "Yes, I am. I am cooking now.",
              "I cooked fish last night.",
              "Cooking takes a long time."
            ],
            "answer": 0,
            "pronunciation_tips": "注意 Do you like 连读成 /dʒuːlaɪk/ 的自然过渡，cooking /ˈkʊkɪŋ/",
            "explanation_cn": "Do 开头的一般疑问句用 Yes, I do 回答，不能用 Yes, I am。A 正确且补充了会做的东西；C 没有回答喜不喜欢。",
            "explanation_en": "A 'Do...?' question is answered with 'Yes, I do', not 'Yes, I am'. A is correct and adds what the speaker can cook; C does not say whether the speaker likes cooking.",
            "answer_cn_hint": "这是 Do you… 问句，答句要先说 Yes, I do. 或 No, I don't.，再补一句。",
            "options_cn": [
              "是的，我喜欢。我会做鸡蛋和薄饼。",
              "是的，我是。我现在在做饭。",
              "我昨晚做了鱼。",
              "做饭要花很长时间。"
            ]
          },
          {
            "id": "w2-wed-sp4",
            "sentence": "What do you want to be when you grow up?",
            "sentence_cn": "你长大后想做什么？",
            "options": [
              "I want to be a doctor.",
              "I want to buy a doctor.",
              "I want to be a doctor's office.",
              "I am a student now."
            ],
            "answer": 0,
            "pronunciation_tips": "grow up 连读注意 /ɡrəʊ/ 的双元音要饱满，want to 口语中常读成 wanna",
            "explanation_cn": "问职业理想用 want to be + 职业。A 正确；B 用 buy（买）搭配错误；C a doctor's office 是地点；D 没回答理想职业。",
            "explanation_en": "To talk about a dream job, use 'want to be + job'. A is correct; B uses the wrong verb (buy); C is a place; D does not answer the question.",
            "answer_cn_hint": "它在问「将来做什么职业」，答句要用 I want to be a … 说出一种职业。",
            "options_cn": [
              "我想当医生。",
              "我想买一个医生。",
              "我想当医生的办公室。",
              "我现在是学生。"
            ]
          },
          {
            "id": "w2-wed-sp5",
            "sentence": "What's your favorite season?",
            "sentence_cn": "你最喜欢的季节是什么？",
            "options": [
              "My favorite season is autumn.",
              "My favorite month is May.",
              "It is autumn now.",
              "There are four seasons in a year."
            ],
            "answer": 0,
            "pronunciation_tips": "autumn /ˈɔːtəm/ 注意 n 不发音，读作 /ˈɔːtəm/",
            "explanation_cn": "问最喜欢的季节，A 正确。B 答的是月份；C 说的是现在的季节；D 是常识但不是回答。",
            "explanation_en": "The question asks for your favorite season. A answers it; B is about a month; C states the current season; D is a general fact, not an answer.",
            "answer_cn_hint": "它在问「最喜欢的季节」（春/夏/秋/冬），不要答月份。",
            "options_cn": [
              "我最喜欢的季节是秋天。",
              "我最喜欢的月份是五月。",
              "现在是秋天。",
              "一年有四个季节。"
            ]
          }
        ]
      },
      {
        "id": "w2-wed-vocab",
        "name_cn": "高频词汇",
        "type": "vocabulary_game",
        "duration": 5,
        "words": [
          {
            "word": "panda",
            "phonetic": "/ˈpændə/",
            "meaning": "熊猫",
            "emoji": "🐼",
            "example_en": "The panda is eating bamboo.",
            "example_cn": "熊猫正在吃竹子。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🐼",
                  "⭐",
                  "🚗",
                  "⚽"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "⚽",
                  "⭐",
                  "🐼",
                  "🚗"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "panda 是什么意思？（1/2）",
                "options": [
                  "竹子",
                  "森林",
                  "熊猫",
                  "聪明的"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "panda 是什么意思？（2/2）",
                "options": [
                  "熊猫",
                  "聪明的",
                  "竹子",
                  "森林"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: p__nda",
                "answer": "a"
              }
            ],
            "letters": [
              "p",
              "a",
              "n",
              "d",
              "a"
            ],
            "syllables": [
              "pan",
              "da"
            ],
            "hint_cn": "黑白两色、胖胖的，最爱吃竹子"
          },
          {
            "word": "bamboo",
            "phonetic": "/bæmˈbuː/",
            "meaning": "竹子",
            "emoji": "🎋",
            "example_en": "Pandas love bamboo.",
            "example_cn": "熊猫喜欢竹子。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🎋",
                  "⭐",
                  "🌳",
                  "🌧️"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🌧️",
                  "⭐",
                  "🎋",
                  "🌳"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "bamboo 是什么意思？（1/2）",
                "options": [
                  "熊猫",
                  "森林",
                  "竹子",
                  "友好的"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "bamboo 是什么意思？（2/2）",
                "options": [
                  "竹子",
                  "友好的",
                  "熊猫",
                  "森林"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: ba__oo",
                "answer": "mb"
              }
            ],
            "letters": [
              "b",
              "a",
              "m",
              "b",
              "o",
              "o"
            ],
            "syllables": [
              "bam",
              "boo"
            ],
            "hint_cn": "一节一节的，长得很高，熊猫最爱吃"
          },
          {
            "word": "forest",
            "phonetic": "/ˈfɒrɪst/",
            "meaning": "森林",
            "emoji": "🌲",
            "example_en": "Many animals live in the forest.",
            "example_cn": "许多动物住在森林里。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🌲",
                  "⚽",
                  "🎵",
                  "🚗"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🚗",
                  "⚽",
                  "🌲",
                  "🎵"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "forest 是什么意思？（1/2）",
                "options": [
                  "熊猫",
                  "竹子",
                  "森林",
                  "友好的"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "forest 是什么意思？（2/2）",
                "options": [
                  "森林",
                  "友好的",
                  "熊猫",
                  "竹子"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: fo__st",
                "answer": "re"
              }
            ],
            "letters": [
              "f",
              "o",
              "r",
              "e",
              "s",
              "t"
            ],
            "syllables": [
              "fo",
              "rest"
            ],
            "hint_cn": "树很多很多的地方，动物住在里面"
          },
          {
            "word": "clever",
            "phonetic": "/ˈklevə/",
            "meaning": "聪明的",
            "emoji": "💡",
            "example_en": "The fox is very clever.",
            "example_cn": "狐狸非常聪明。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "💡",
                  "⭐",
                  "🌧️",
                  "🎸"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🎸",
                  "⭐",
                  "💡",
                  "🌧️"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "clever 是什么意思？（1/2）",
                "options": [
                  "森林",
                  "竹子",
                  "聪明的",
                  "友好的"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "clever 是什么意思？（2/2）",
                "options": [
                  "聪明的",
                  "友好的",
                  "森林",
                  "竹子"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: cle__er",
                "answer": "v"
              }
            ],
            "letters": [
              "c",
              "l",
              "e",
              "v",
              "e",
              "r"
            ],
            "syllables": [
              "cle",
              "ver"
            ],
            "hint_cn": "脑子转得快，一点就通"
          },
          {
            "word": "friendly",
            "phonetic": "/ˈfrendli/",
            "meaning": "友好的",
            "emoji": "🤗",
            "example_en": "My new classmate is friendly.",
            "example_cn": "我的新同学很友好。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🤗",
                  "⭐",
                  "🚲",
                  "🎲"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🎲",
                  "⭐",
                  "🤗",
                  "🚲"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "friendly 是什么意思？（1/2）",
                "options": [
                  "聪明的",
                  "森林",
                  "友好的",
                  "竹子"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "friendly 是什么意思？（2/2）",
                "options": [
                  "友好的",
                  "竹子",
                  "聪明的",
                  "森林"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: frien__y",
                "answer": "dl"
              }
            ],
            "letters": [
              "f",
              "r",
              "i",
              "e",
              "n",
              "d",
              "l",
              "y"
            ],
            "syllables": [
              "friend",
              "ly"
            ],
            "hint_cn": "见谁都笑眯眯，愿意和你一起玩"
          }
        ]
      },
      {
        "id": "w2-wed-reading",
        "name_cn": "阅读理解",
        "type": "reading",
        "duration": 10,
        "passage": "Mobile payment has changed the way Chinese people shop. Today, most people pay for things with a mobile phone. In shops, restaurants and even street markets, you just scan a QR code and the money goes to the seller in one second. Ten years ago, people carried cash everywhere and waited for change. Now many young people don't take any cash at all. Mobile payment makes shopping faster and safer, because you don't need to carry a lot of money with you.",
        "passage_cn": "移动支付改变了中国人的购物方式。如今，大多数人用手机付款。在商店、餐馆甚至街边市场，你只需要扫一下二维码，钱一秒钟就到了卖家手里。十年前，人们到处带着现金，还要等找零。现在很多年轻人根本不带现金。移动支付让购物更快、更安全，因为你不用随身带很多钱。",
        "questions": [
          {
            "id": "w2-wed-rd1",
            "type": "choice",
            "question": "What has changed the way Chinese people shop?",
            "options": [
              "Mobile payment",
              "New buses",
              "Big shops",
              "Rainy days"
            ],
            "answer": 0,
            "explanation_cn": "第一句：移动支付改变了人们的购物方式。"
          },
          {
            "id": "w2-wed-rd3",
            "type": "choice",
            "question": "What do you scan to pay?",
            "options": [
              "A QR code",
              "A photo",
              "A book",
              "A map"
            ],
            "answer": 0,
            "explanation_cn": "扫二维码（QR code）就可以付款。"
          },
          {
            "id": "w2-wed-rd5",
            "type": "choice",
            "question": "What did people do ten years ago?",
            "options": [
              "They carried cash and waited for change.",
              "They used QR codes.",
              "They paid by phone.",
              "They had no money."
            ],
            "answer": 0,
            "explanation_cn": "十年前人们带现金还要等找零。"
          },
          {
            "id": "w2-wed-rd10",
            "type": "choice",
            "question": "The best title for the passage about paying by phone is ___.",
            "options": [
              "Mobile Payment Changes Shopping",
              "A Trip to the Bank",
              "Cash Is the Best",
              "How to Count Money"
            ],
            "answer": 0,
            "explanation_cn": "全文讲移动支付如何改变购物。"
          }
        ]
      },
      {
        "id": "w2-wed-mc",
        "name_cn": "单项选择",
        "type": "multiple_choice",
        "duration": 5,
        "questions": [
          {
            "id": "w2-wed-mc1",
            "type": "choice",
            "question": "Most people ___ for things with a mobile phone now.",
            "options": [
              "pay",
              "pays",
              "paying",
              "paid"
            ],
            "answer": 0,
            "explanation_cn": "people 作「人们」是复数，用原形 pay。"
          },
          {
            "id": "w2-wed-mc2",
            "type": "choice",
            "question": "You just need ___ a QR code to pay.",
            "options": [
              "to scan",
              "scan",
              "scanning",
              "scans"
            ],
            "answer": 0,
            "explanation_cn": "need to do sth：需要扫码，用 to scan。"
          },
          {
            "id": "w2-wed-mc3",
            "type": "choice",
            "question": "The money goes to the seller ___ one second.",
            "options": [
              "in",
              "on",
              "at",
              "for"
            ],
            "answer": 0,
            "explanation_cn": "「在一秒之内」用 in one second。"
          },
          {
            "id": "w2-wed-mc4",
            "type": "choice",
            "question": "Ten years ago, people ___ cash everywhere.",
            "options": [
              "carried",
              "carry",
              "carries",
              "carrying"
            ],
            "answer": 0,
            "explanation_cn": "ten years ago 过去时间，用过去式 carried。"
          }
        ]
      }
    ]
  },
  {
    "day_cn": "周四",
    "day_en": "Thursday",
    "is_speaking_day": false,
    "total_duration": 30,
    "theme_cn": "听力练习 + 完形填空 + 时态练习",
    "modules": [
      {
        "id": "w2-thu-listening",
        "name_cn": "听力练习",
        "type": "listening",
        "duration": 10,
        "questions": [
          {
            "id": "w2-thu-ls1",
            "type": "choice",
            "question": "Which sentence do you hear?",
            "audio_text": "China's high-speed trains run at about 350 kilometres per hour.",
            "options": [
              "China's high-speed trains run at about 350 kilometres per hour.",
              "China's high-speed trains run at about 3500 kilometres per hour.",
              "China's high-speed buses run at about 350 kilometres per hour.",
              "China's high-speed trains stop at 350 kilometres per hour."
            ],
            "answer": 0,
            "explanation_cn": "数字 350（三百五），注意别听成 3500；主语是 trains。"
          },
          {
            "id": "w2-thu-ls2",
            "type": "choice",
            "question": "Which sentence do you hear?",
            "audio_text": "A trip from Beijing to Shanghai takes about four hours.",
            "options": [
              "A trip from Beijing to Shanghai takes about four hours.",
              "A trip from Beijing to Shanghai takes about fourteen hours.",
              "A trip from Shanghai to Beijing takes about four days.",
              "A trip from Beijing to Tianjin takes about four hours."
            ],
            "answer": 0,
            "explanation_cn": "four（4）和 fourteen（14）要分清；地点是北京到上海。"
          },
          {
            "id": "w2-thu-ls3",
            "type": "choice",
            "question": "Which sentence do you hear?",
            "audio_text": "You can buy tickets with a mobile phone.",
            "options": [
              "You can buy tickets with a mobile phone.",
              "You can buy chicken with a mobile phone.",
              "You can buy tickets with paper money only.",
              "You can sell tickets with a mobile phone."
            ],
            "answer": 0,
            "explanation_cn": "buy（买）不是 sell（卖）；工具是 mobile phone。"
          },
          {
            "id": "w2-thu-ls4",
            "type": "choice",
            "question": "Which sentence do you hear?",
            "audio_text": "The trains are clean, quiet and always on time.",
            "options": [
              "The trains are clean, quiet and always on time.",
              "The trains are clean, noisy and always late.",
              "The buses are clean, quiet and always on time.",
              "The trains are dirty, quiet and always on time."
            ],
            "answer": 0,
            "explanation_cn": "quiet（安静）不是 noisy（吵闹）；on time（准点）不是 late。"
          },
          {
            "id": "w2-thu-ls5",
            "type": "choice",
            "question": "Which sentence do you hear?",
            "audio_text": "People from many countries come to learn from China.",
            "options": [
              "People from many countries come to learn from China.",
              "People from many countries come to teach in China.",
              "People from my country come to learn from China.",
              "People from many countries come to travel to China only."
            ],
            "answer": 0,
            "explanation_cn": "learn from China（向中国学习），不是 teach（教）。"
          }
        ]
      },
      {
        "id": "w2-thu-cloze",
        "name_cn": "完形填空",
        "type": "cloze",
        "duration": 10,
        "passage": "New energy cars are becoming more and more 1___ in China. They use electricity instead of petrol. They make 2___ pollution, so the air in big cities is getting 3___. The cars are also quiet. When you sit 4___ a new energy car, you can hardly hear the engine. Drivers can 5___ the cars at charging stations, just like charging a big phone. In the future, most cars on the streets will 6___ electric ones.",
        "questions": [
          {
            "id": "w2-thu-cz1",
            "type": "choice",
            "question": "1___",
            "options": [
              "popular",
              "angry",
              "salty",
              "cloudy"
            ],
            "answer": 0,
            "explanation_cn": "越来越「受欢迎」，popular。"
          },
          {
            "id": "w2-thu-cz2",
            "type": "choice",
            "question": "2___",
            "options": [
              "less",
              "more",
              "fewer",
              "little"
            ],
            "answer": 0,
            "explanation_cn": "电动车污染更「少」，用 less pollution。"
          },
          {
            "id": "w2-thu-cz3",
            "type": "choice",
            "question": "3___",
            "options": [
              "better",
              "worse",
              "darker",
              "colder"
            ],
            "answer": 0,
            "explanation_cn": "污染少了，空气变得更「好」，better。"
          },
          {
            "id": "w2-thu-cz4",
            "type": "choice",
            "question": "4___",
            "options": [
              "in",
              "on",
              "at",
              "under"
            ],
            "answer": 0,
            "explanation_cn": "「坐在车里」用 in a car。"
          },
          {
            "id": "w2-thu-cz5",
            "type": "choice",
            "question": "5___",
            "options": [
              "charge",
              "change",
              "choose",
              "catch"
            ],
            "answer": 0,
            "explanation_cn": "在充电站「充电」，charge。"
          },
          {
            "id": "w2-thu-cz6",
            "type": "choice",
            "question": "6___",
            "options": [
              "be",
              "is",
              "are",
              "was"
            ],
            "answer": 0,
            "explanation_cn": "will 后面用动词原形 be。"
          }
        ]
      },
      {
        "id": "w2-thu-tense",
        "name_cn": "时态练习",
        "type": "tense",
        "duration": 10,
        "questions": [
          {
            "id": "w2-thu-tn1",
            "type": "fill",
            "question": "High-speed trains ___ (run) at 350 kilometres per hour. [填入正确形式]",
            "answer": "run",
            "explanation_cn": "表示客观事实，主语复数，用一般现在时 run。"
          },
          {
            "id": "w2-thu-tn2",
            "type": "fill",
            "question": "I ___ (take) the high-speed train to Shanghai last week. [填入正确形式]",
            "answer": "took",
            "explanation_cn": "last week 过去时间，take 的过去式是 took。"
          },
          {
            "id": "w2-thu-tn3",
            "type": "fill",
            "question": "Look! The robot ___ (clean) the street now. [填入正确形式]",
            "answer": "is cleaning",
            "explanation_cn": "Look! 提示正在进行，用 is cleaning。"
          },
          {
            "id": "w2-thu-tn4",
            "type": "fill",
            "question": "Mobile payment ___ (change) our life a lot in the last ten years. [填入正确形式]",
            "answer": "has changed",
            "explanation_cn": "in the last ten years 与现在完成时连用：has changed。"
          },
          {
            "id": "w2-thu-tn5",
            "type": "fill",
            "question": "People ___ (carry) cash everywhere ten years ago. [填入正确形式]",
            "answer": "carried",
            "explanation_cn": "ten years ago 过去时间，carry 的过去式是 carried。"
          }
        ]
      }
    ]
  },
  {
    "day_cn": "周五",
    "day_en": "Friday",
    "is_speaking_day": false,
    "total_duration": 40,
    "theme_cn": "模板写作 + KET/PET题型 + 语法复习",
    "modules": [
      {
        "id": "w2-fri-writing",
        "name_cn": "写作练习",
        "type": "writing_template",
        "duration": 15,
        "title": "My Favorite Invention",
        "requirement_cn": "请根据关键词提示完成作文，完成后请背诵全文。明天将进行挖空默写测试！",
        "keywords": [
          "high-speed train",
          "fast and safe",
          "travel to Beijing",
          "watch the scenery",
          "wonderful"
        ],
        "keywords_cn": [
          "高铁",
          "又快又安全",
          "去北京旅行",
          "看沿途风景",
          "太棒了"
        ],
        "template": "My favorite invention is the {{1}}. It is {{2}}. Last summer, I took it to {{3}} with my parents. On the way, we could {{4}} outside the window. What a {{5}} trip it was!",
        "blanks": [
          {
            "id": 1,
            "hint_cn": "高铁",
            "hint_en": "high-speed train",
            "answer": "high-speed train"
          },
          {
            "id": 2,
            "hint_cn": "又快又安全",
            "hint_en": "fast and safe",
            "answer": "fast and safe"
          },
          {
            "id": 3,
            "hint_cn": "去北京旅行",
            "hint_en": "travel to Beijing",
            "answer": "travel to Beijing"
          },
          {
            "id": 4,
            "hint_cn": "看沿途风景",
            "hint_en": "watch the scenery",
            "answer": "watch the scenery"
          },
          {
            "id": 5,
            "hint_cn": "太棒了",
            "hint_en": "wonderful",
            "answer": "wonderful"
          }
        ],
        "full_text": "My favorite invention is the high-speed train. It is fast and safe. Last summer, I took it to travel to Beijing with my parents. On the way, we could watch the scenery outside the window. What a wonderful trip it was!",
        "full_text_cn": "我最喜欢的发明是高铁。它又快又安全。去年夏天，我和父母坐高铁去北京旅行。一路上，我们可以看窗外的风景。多么棒的一次旅行啊！",
        "explanation_cn": "这篇作文介绍自己最喜欢的发明。注意：1) high-speed train 高铁；2) fast and safe 又快又安全；3) travel to Beijing 去北京旅行；4) watch the scenery 看风景；5) What a + 名词短语 感叹句。全文用一般过去时讲一次旅行。",
        "explanation_en": "This essay is about a favorite animal, using 5 keywords. Notes: 1) 'favorite animal'; 2) 'black and white' joins two colors with 'and'; 3) 'bamboo' is uncountable; 4) after 'can', use the base verb 'climb trees'; 5) 'lovely' means cute. The whole essay uses the simple present tense."
      },
      {
        "id": "w2-fri-ket",
        "name_cn": "KET/PET题型",
        "type": "ket_pet",
        "duration": 12,
        "questions": [
          {
            "id": "w2-fri-kp1",
            "type": "choice",
            "question": "KET: — How did you go to Beijing? — I ___ the high-speed train.",
            "options": [
              "took",
              "take",
              "takes",
              "taking"
            ],
            "answer": 0,
            "explanation_cn": "问句是过去时 did，回答用过去式 took。"
          },
          {
            "id": "w2-fri-kp2",
            "type": "choice",
            "question": "KET: The train is ___ than the bus, so let's take it.",
            "options": [
              "faster",
              "fast",
              "fastest",
              "more fast"
            ],
            "answer": 0,
            "explanation_cn": "than 比较级用 faster。"
          },
          {
            "id": "w2-fri-kp3",
            "type": "choice",
            "question": "KET: — ___ will the trip take? — About four hours.",
            "options": [
              "How long",
              "How often",
              "How much",
              "How many"
            ],
            "answer": 0,
            "explanation_cn": "问时间长度用 How long。"
          },
          {
            "id": "w2-fri-kp4",
            "type": "choice",
            "question": "KET: You ___ use paper tickets any more.",
            "options": [
              "don't need to",
              "needn't to",
              "not need",
              "don't need"
            ],
            "answer": 0,
            "explanation_cn": "don't need to do sth：不再需要做某事。"
          },
          {
            "id": "w2-fri-kp5",
            "type": "choice",
            "question": "KET: Remember ___ your ID card for the trip.",
            "options": [
              "to bring",
              "bringing",
              "bring",
              "brings"
            ],
            "answer": 0,
            "explanation_cn": "remember to do sth：记得带上身份证。"
          },
          {
            "id": "w2-fri-kp6",
            "type": "choice",
            "question": "KET: — Whose phone is this? — It's ___.",
            "options": [
              "mine",
              "my",
              "me",
              "I"
            ],
            "answer": 0,
            "explanation_cn": "名词性物主代词 mine = my phone。"
          },
          {
            "id": "w2-fri-kp7",
            "type": "choice",
            "question": "KET: There is ___ interesting AI show at the museum.",
            "options": [
              "an",
              "a",
              "the",
              "/（不填）"
            ],
            "answer": 0,
            "explanation_cn": "interesting 元音开头，用 an。"
          },
          {
            "id": "w2-fri-kp8",
            "type": "choice",
            "question": "KET: The robots can work ___ people can rest.",
            "options": [
              "so that",
              "so as",
              "because of",
              "instead"
            ],
            "answer": 0,
            "explanation_cn": "so that 引导目的：机器人工作，以便人可以休息。"
          },
          {
            "id": "w2-fri-kp9",
            "type": "choice",
            "question": "KET: — Do I have to pay now? — No, you ___.",
            "options": [
              "don't have to",
              "mustn't",
              "can't",
              "shouldn't have"
            ],
            "answer": 0,
            "explanation_cn": "have to 的否定回答：don't have to（不必）。"
          },
          {
            "id": "w2-fri-kp10",
            "type": "choice",
            "question": "KET: This is ___ useful app for learning English.",
            "options": [
              "a",
              "an",
              "the",
              "/（不填）"
            ],
            "answer": 0,
            "explanation_cn": "useful 是辅音音素开头 /j/，用 a。"
          },
          {
            "id": "w2-fri-kp11",
            "type": "choice",
            "question": "KET: The new train station ___ in 2023.",
            "options": [
              "opened",
              "opens",
              "is opening",
              "open"
            ],
            "answer": 0,
            "explanation_cn": "in 2023 过去时间，用过去式 opened。"
          },
          {
            "id": "w2-fri-kp12",
            "type": "choice",
            "question": "KET: My brother is interested ___ robots.",
            "options": [
              "in",
              "at",
              "on",
              "for"
            ],
            "answer": 0,
            "explanation_cn": "be interested in…：对…感兴趣。"
          }
        ]
      },
      {
        "id": "w2-fri-grammar",
        "name_cn": "语法复习",
        "type": "grammar",
        "duration": 13,
        "questions": [
          {
            "id": "w2-fri-gr1",
            "type": "choice",
            "question": "China has built many ___ railways since 2008.",
            "options": [
              "high-speed",
              "high speed",
              "highly-speed",
              "highest-speed"
            ],
            "answer": 0,
            "explanation_cn": "high-speed train/railway 是固定说法，作定语。"
          },
          {
            "id": "w2-fri-gr2",
            "type": "choice",
            "question": "The train ___ at six every morning.",
            "options": [
              "leaves",
              "left",
              "leave",
              "is leaving"
            ],
            "answer": 0,
            "explanation_cn": "时刻表用一般现在时，主语三单 leaves。"
          },
          {
            "id": "w2-fri-gr3",
            "type": "choice",
            "question": "It used to ___ ten hours to get there.",
            "options": [
              "take",
              "took",
              "takes",
              "taking"
            ],
            "answer": 0,
            "explanation_cn": "used to do sth：过去常常，后面用原形 take。"
          },
          {
            "id": "w2-fri-gr4",
            "type": "choice",
            "question": "The faster the train is, the ___ time we save.",
            "options": [
              "more",
              "much",
              "most",
              "many"
            ],
            "answer": 0,
            "explanation_cn": "the + 比较级…，the + 比较级…：越快省的时间越多，more time。"
          },
          {
            "id": "w2-fri-gr5",
            "type": "choice",
            "question": "Neither the bus nor the train ___ fast enough.",
            "options": [
              "is",
              "are",
              "were",
              "be"
            ],
            "answer": 0,
            "explanation_cn": "neither…nor… 就近原则，the train 单数用 is。"
          },
          {
            "id": "w2-fri-gr6",
            "type": "choice",
            "question": "The station is ___ from my home, so we take a taxi.",
            "options": [
              "far",
              "far away than",
              "farther most",
              "farest"
            ],
            "answer": 0,
            "explanation_cn": "far from…：离家远。"
          },
          {
            "id": "w2-fri-gr7",
            "type": "choice",
            "question": "Astronauts must learn ___ with each other in space.",
            "options": [
              "to work",
              "working",
              "work",
              "worked"
            ],
            "answer": 0,
            "explanation_cn": "learn to do sth：学会在太空共事。"
          },
          {
            "id": "w2-fri-gr8",
            "type": "choice",
            "question": "The space lesson was ___ interesting that we watched it twice.",
            "options": [
              "so",
              "such",
              "too",
              "very"
            ],
            "answer": 0,
            "explanation_cn": "so + 形容词 + that：如此…以至于。"
          }
        ]
      }
    ]
  },
  {
    "day_cn": "周六",
    "day_en": "Saturday",
    "is_speaking_day": true,
    "total_duration": 50,
    "theme_cn": "AI口语 + 高频词汇 + 阅读理解",
    "modules": [
      {
        "id": "w2-sat-speaking",
        "name_cn": "AI口语练习",
        "type": "speaking",
        "duration": 30,
        "questions": [
          {
            "id": "w2-sat-sp1",
            "sentence": "What do you do in your free time?",
            "sentence_cn": "你空闲时间做什么？",
            "options": [
              "I read storybooks in my free time.",
              "I did my homework yesterday.",
              "I am free this Sunday.",
              "My free time is very short."
            ],
            "answer": 0,
            "pronunciation_tips": "free time 注意 free /friː/ 长元音，storybooks 是复合词重音在 story",
            "explanation_cn": "问空闲做什么，用一般现在时回答习惯。A 正确；B 是过去；C、D 答非所问。",
            "explanation_en": "The question asks about a habit, so use the simple present. A is correct; B is past; C and D do not answer the question.",
            "answer_cn_hint": "它在问「空闲时间做什么」（习惯），答句要用一般现在时。",
            "options_cn": [
              "我空闲时间读故事书。",
              "我昨天做了作业。",
              "这个星期天我有空。",
              "我的空闲时间很少。"
            ]
          },
          {
            "id": "w2-sat-sp2",
            "sentence": "Can you play any musical instruments?",
            "sentence_cn": "你会演奏乐器吗？",
            "options": [
              "Yes, I can play the piano.",
              "Yes, I like music very much.",
              "I am listening to music now.",
              "The piano is expensive."
            ],
            "answer": 0,
            "pronunciation_tips": "instruments /ˈɪnstrəmənts/ 词尾 -nts 要读清楚，piano /piˈænəʊ/ 重音在第二音节",
            "explanation_cn": "Can 开头的疑问句用 Yes, I can 回答。乐器前面要加 the：play the piano。B 喜欢音乐不等于会乐器。",
            "explanation_en": "A 'Can...?' question is answered with 'Yes, I can'. Note: 'the' goes before instruments: play the piano. Liking music (B) is not the same as playing an instrument.",
            "answer_cn_hint": "这是 Can you… 问句，答句要先说 Yes, I can. 或 No, I can't.，再补一句。",
            "options_cn": [
              "是的，我会弹钢琴。",
              "是的，我很喜欢音乐。",
              "我现在在听音乐。",
              "钢琴很贵。"
            ]
          },
          {
            "id": "w2-sat-sp3",
            "sentence": "Who is your best friend?",
            "sentence_cn": "谁是你最好的朋友？",
            "options": [
              "My best friend is Emma. We are in the same class.",
              "My best friend likes ice cream.",
              "I go to school by bike.",
              "Emma is ten years old."
            ],
            "answer": 0,
            "pronunciation_tips": "best friend 注意 best /best/ 的短元音 e，friend /frend/ 的 ie 读 /e/",
            "explanation_cn": "Who 问人，回答要说出是谁。A 正确并说明了关系；B 只说了喜好；C、D 答非所问。",
            "explanation_en": "'Who' asks about a person, so name the person. A is correct and adds the relationship; B only gives a fact; C and D do not answer the question.",
            "answer_cn_hint": "它在问「谁」，答句要说出一个人的名字，不是说他喜欢什么、几岁。",
            "options_cn": [
              "我最好的朋友是艾玛，我们在同一个班。",
              "我最好的朋友喜欢冰淇淋。",
              "我骑自行车上学。",
              "艾玛十岁。"
            ]
          },
          {
            "id": "w2-sat-sp4",
            "sentence": "What did you have for dinner yesterday?",
            "sentence_cn": "昨天晚饭你吃了什么？",
            "options": [
              "I had rice and fish.",
              "I have rice and fish every day.",
              "I will have rice and fish.",
              "I like fish very much."
            ],
            "answer": 0,
            "pronunciation_tips": "had 是 have 的过去式 /hæd/，注意和 hard /hɑːd/ 区分",
            "explanation_cn": "yesterday 是过去时间，用过去式 had。B 是现在时的习惯，C 是将来，D 没回答吃了什么。",
            "explanation_en": "'Yesterday' requires the past form 'had'. B is a present habit; C is future; D does not say what was eaten.",
            "answer_cn_hint": "它在问「昨天吃了什么」（过去），答句要用过去式 had。",
            "options_cn": [
              "我吃了米饭和鱼。",
              "我每天吃米饭和鱼。",
              "我将要吃米饭和鱼。",
              "我很喜欢鱼。"
            ]
          },
          {
            "id": "w2-sat-sp5",
            "sentence": "Do you like going shopping?",
            "sentence_cn": "你喜欢购物吗？",
            "options": [
              "Not really. I think it is tiring.",
              "Yes, I went shopping yesterday.",
              "The shop opens at nine.",
              "My mother likes shopping."
            ],
            "answer": 0,
            "pronunciation_tips": "shopping 双写 p 加 -ing，tiring /ˈtaɪərɪŋ/ 意为让人累的，注意和 tired（感到累的）区分",
            "explanation_cn": "Do 开头的疑问句要回答 yes/no 的态度。A Not really 意为不算喜欢，是自然回答；B 说的是过去的事；C、D 答非所问。注意 tiring 修饰事物，tired 修饰人。",
            "explanation_en": "The question asks about your attitude, so answer with yes/no plus a reason. 'Not really' is a natural soft no. Note: 'tiring' describes the activity; 'tired' describes how a person feels.",
            "answer_cn_hint": "这是 Do you… 问句，答句要先说 Yes, I do. 或 No, I don't.，再补一句理由。",
            "options_cn": [
              "不太喜欢，我觉得很累人。",
              "是的，我昨天去购物了。",
              "商店九点开门。",
              "我妈妈喜欢购物。"
            ]
          }
        ]
      },
      {
        "id": "w2-sat-vocab",
        "name_cn": "高频词汇",
        "type": "vocabulary_game",
        "duration": 5,
        "words": [
          {
            "word": "guitar",
            "phonetic": "/ɡɪˈtɑː/",
            "meaning": "吉他",
            "emoji": "🎸",
            "example_en": "He plays the guitar very well.",
            "example_cn": "他吉他弹得很好。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🎸",
                  "⭐",
                  "🚗",
                  "⚽"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "⚽",
                  "⭐",
                  "🎸",
                  "🚗"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "guitar 是什么意思？（1/2）",
                "options": [
                  "绘画",
                  "国际象棋",
                  "吉他",
                  "相机"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "guitar 是什么意思？（2/2）",
                "options": [
                  "吉他",
                  "相机",
                  "绘画",
                  "国际象棋"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: g__tar",
                "answer": "ui"
              }
            ],
            "letters": [
              "g",
              "u",
              "i",
              "t",
              "a",
              "r"
            ],
            "syllables": [
              "gui",
              "tar"
            ],
            "hint_cn": "有六根弦，抱着弹会叮咚响"
          },
          {
            "word": "painting",
            "phonetic": "/ˈpeɪntɪŋ/",
            "meaning": "绘画；画作",
            "emoji": "🎨",
            "example_en": "Her painting won a prize.",
            "example_cn": "她的画得奖了。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🎨",
                  "⭐",
                  "🌧️",
                  "🎲"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🎲",
                  "⭐",
                  "🎨",
                  "🌧️"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "painting 是什么意思？（1/2）",
                "options": [
                  "吉他",
                  "奖品",
                  "绘画；画作",
                  "国际象棋"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "painting 是什么意思？（2/2）",
                "options": [
                  "绘画；画作",
                  "国际象棋",
                  "吉他",
                  "奖品"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: pa__ting",
                "answer": "in"
              }
            ],
            "letters": [
              "p",
              "a",
              "i",
              "n",
              "t",
              "i",
              "n",
              "g"
            ],
            "syllables": [
              "pain",
              "ting"
            ],
            "hint_cn": "用画笔和颜料做出来的作品"
          },
          {
            "word": "chess",
            "phonetic": "/tʃes/",
            "meaning": "国际象棋",
            "emoji": "♟️",
            "example_en": "My grandpa teaches me chess.",
            "example_cn": "爷爷教我下国际象棋。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "♟️",
                  "⚽",
                  "🎵",
                  "🚲"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🚲",
                  "⚽",
                  "♟️",
                  "🎵"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "chess 是什么意思？（1/2）",
                "options": [
                  "绘画",
                  "吉他",
                  "国际象棋",
                  "相机"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "chess 是什么意思？（2/2）",
                "options": [
                  "国际象棋",
                  "相机",
                  "绘画",
                  "吉他"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: ch__ss",
                "answer": "e"
              }
            ],
            "letters": [
              "c",
              "h",
              "e",
              "s",
              "s"
            ],
            "syllables": [
              "chess"
            ],
            "hint_cn": "黑白格子的棋盘，两个人你一步我一步"
          },
          {
            "word": "camera",
            "phonetic": "/ˈkæmrə/",
            "meaning": "相机",
            "emoji": "📷",
            "example_en": "Don't forget your camera.",
            "example_cn": "别忘了带相机。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "📷",
                  "⭐",
                  "🎸",
                  "🌧️"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🌧️",
                  "⭐",
                  "📷",
                  "🎸"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "camera 是什么意思？（1/2）",
                "options": [
                  "国际象棋",
                  "绘画",
                  "相机",
                  "奖品"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "camera 是什么意思？（2/2）",
                "options": [
                  "相机",
                  "奖品",
                  "国际象棋",
                  "绘画"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: ca__ra",
                "answer": "me"
              }
            ],
            "letters": [
              "c",
              "a",
              "m",
              "e",
              "r",
              "a"
            ],
            "syllables": [
              "ca",
              "me",
              "ra"
            ],
            "hint_cn": "咔嚓一下，把风景留下来"
          },
          {
            "word": "prize",
            "phonetic": "/praɪz/",
            "meaning": "奖品",
            "emoji": "🏆",
            "example_en": "He got a prize for his painting.",
            "example_cn": "他的画得了奖。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🏆",
                  "⭐",
                  "🎲",
                  "🚲"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🚲",
                  "⭐",
                  "🏆",
                  "🎲"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "prize 是什么意思？（1/2）",
                "options": [
                  "相机",
                  "国际象棋",
                  "奖品",
                  "绘画"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "prize 是什么意思？（2/2）",
                "options": [
                  "奖品",
                  "绘画",
                  "相机",
                  "国际象棋"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: pr__e",
                "answer": "iz"
              }
            ],
            "letters": [
              "p",
              "r",
              "i",
              "z",
              "e"
            ],
            "syllables": [
              "prize"
            ],
            "hint_cn": "比赛赢了以后，发给你的那样东西"
          }
        ]
      },
      {
        "id": "w2-sat-reading",
        "name_cn": "阅读理解",
        "type": "reading",
        "duration": 10,
        "passage": "Artificial intelligence, or AI, is becoming a big part of our life. AI can recognize faces, translate languages and answer questions. Some students use AI tools to practise English — the AI listens and helps them correct their mistakes. But AI is not perfect. It sometimes makes mistakes, so people must check its answers. Scientists say AI is a good helper, but the most important thinking is still done by people.",
        "passage_cn": "人工智能（AI）正在成为我们生活中重要的一部分。AI能识别人脸、翻译语言、回答问题。一些学生用AI工具练习英语——AI会听他们朗读，帮他们纠正错误。但AI并不完美。它有时会出错，所以人们必须检查它的答案。科学家说AI是好帮手，但最重要的思考仍然由人来做。",
        "questions": [
          {
            "id": "w2-sat-rd1",
            "type": "choice",
            "question": "What can AI do?",
            "options": [
              "Recognize faces, translate and answer questions",
              "Cook all the meals",
              "Go to school for kids",
              "Sleep all day"
            ],
            "answer": 0,
            "explanation_cn": "AI 能识别人脸、翻译语言、回答问题。"
          },
          {
            "id": "w2-sat-rd2",
            "type": "choice",
            "question": "What do some students use AI for?",
            "options": [
              "Practising English",
              "Playing games all day",
              "Watching TV",
              "Doing nothing"
            ],
            "answer": 0,
            "explanation_cn": "学生用 AI 工具练英语，AI 帮他们纠错。"
          },
          {
            "id": "w2-sat-rd5",
            "type": "choice",
            "question": "Is AI perfect?",
            "options": [
              "No, it sometimes makes mistakes.",
              "Yes, it is always right.",
              "Yes, but it is slow.",
              "No, it never works."
            ],
            "answer": 0,
            "explanation_cn": "AI 不完美，有时会出错，要人工检查。"
          },
          {
            "id": "w2-sat-rd10",
            "type": "choice",
            "question": "The best title for the passage about AI is ___.",
            "options": [
              "AI in Our Life",
              "Robots Are Bad",
              "How to Play Games",
              "Doctors and Nurses"
            ],
            "answer": 0,
            "explanation_cn": "全文介绍 AI 在生活各方面的应用与不足。"
          }
        ]
      },
      {
        "id": "w2-sat-mc",
        "name_cn": "单项选择",
        "type": "multiple_choice",
        "duration": 5,
        "questions": [
          {
            "id": "w2-sat-mc1",
            "type": "choice",
            "question": "AI ___ recognize faces and translate languages.",
            "options": [
              "can",
              "cans",
              "is",
              "are"
            ],
            "answer": 0,
            "explanation_cn": "情态动词 can 后面用动词原形。"
          },
          {
            "id": "w2-sat-mc2",
            "type": "choice",
            "question": "Some students use AI tools ___ English.",
            "options": [
              "to practise",
              "practise",
              "practising",
              "practised"
            ],
            "answer": 0,
            "explanation_cn": "use sth to do sth：用 AI 工具来练英语。"
          },
          {
            "id": "w2-sat-mc3",
            "type": "choice",
            "question": "The AI listens and ___ them correct mistakes.",
            "options": [
              "helps",
              "help",
              "helping",
              "helped"
            ],
            "answer": 0,
            "explanation_cn": "主语 the AI 三单，用 helps。"
          },
          {
            "id": "w2-sat-mc4",
            "type": "choice",
            "question": "In hospitals, AI helps doctors ___ X-ray pictures.",
            "options": [
              "read",
              "reads",
              "reading",
              "readed"
            ],
            "answer": 0,
            "explanation_cn": "help sb do sth：help 后面用动词原形 read。"
          }
        ]
      }
    ]
  },
  {
    "day_cn": "周日",
    "day_en": "Sunday",
    "is_speaking_day": false,
    "total_duration": 20,
    "theme_cn": "阅读理解 + 高频词汇 + 完形填空",
    "modules": [
      {
        "id": "w2-sun-vocab",
        "name_cn": "高频词汇",
        "type": "vocabulary_game",
        "duration": 5,
        "words": [
          {
            "word": "spring",
            "phonetic": "/sprɪŋ/",
            "meaning": "春天",
            "emoji": "🌷",
            "example_en": "Flowers come out in spring.",
            "example_cn": "春天花儿开放。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🌷",
                  "⭐",
                  "⛄",
                  "🍂"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🍂",
                  "⭐",
                  "🌷",
                  "⛄"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "spring 是什么意思？（1/2）",
                "options": [
                  "风筝",
                  "雪人",
                  "春天",
                  "野餐"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "spring 是什么意思？（2/2）",
                "options": [
                  "春天",
                  "野餐",
                  "风筝",
                  "雪人"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: s__ing",
                "answer": "pr"
              }
            ],
            "letters": [
              "s",
              "p",
              "r",
              "i",
              "n",
              "g"
            ],
            "syllables": [
              "spring"
            ],
            "hint_cn": "一年开头的那一季，花会开、草会绿"
          },
          {
            "word": "kite",
            "phonetic": "/kaɪt/",
            "meaning": "风筝",
            "emoji": "🪁",
            "example_en": "Let's fly a kite in the park.",
            "example_cn": "我们去公园放风筝吧。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🪁",
                  "⭐",
                  "🎵",
                  "🚗"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🚗",
                  "⭐",
                  "🪁",
                  "🎵"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "kite 是什么意思？（1/2）",
                "options": [
                  "春天",
                  "秋天",
                  "风筝",
                  "野餐"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "kite 是什么意思？（2/2）",
                "options": [
                  "风筝",
                  "野餐",
                  "春天",
                  "秋天"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: k__e",
                "answer": "it"
              }
            ],
            "letters": [
              "k",
              "i",
              "t",
              "e"
            ],
            "syllables": [
              "kite"
            ],
            "hint_cn": "有线牵着，能飞到天上去"
          },
          {
            "word": "autumn",
            "phonetic": "/ˈɔːtəm/",
            "meaning": "秋天",
            "emoji": "🍂",
            "example_en": "Autumn is cool and golden.",
            "example_cn": "秋天凉爽，一片金黄。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🍂",
                  "⭐",
                  "☂️",
                  "⚽"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "⚽",
                  "⭐",
                  "🍂",
                  "☂️"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "autumn 是什么意思？（1/2）",
                "options": [
                  "风筝",
                  "野餐",
                  "秋天",
                  "雪人"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "autumn 是什么意思？（2/2）",
                "options": [
                  "秋天",
                  "雪人",
                  "风筝",
                  "野餐"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: au__mn",
                "answer": "tu"
              }
            ],
            "letters": [
              "a",
              "u",
              "t",
              "u",
              "m",
              "n"
            ],
            "syllables": [
              "au",
              "tumn"
            ],
            "hint_cn": "树叶变黄往下落的那一季"
          },
          {
            "word": "snowman",
            "phonetic": "/ˈsnəʊmæn/",
            "meaning": "雪人",
            "emoji": "⛄",
            "example_en": "We made a snowman yesterday.",
            "example_cn": "我们昨天堆了个雪人。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "⛄",
                  "⭐",
                  "🌷",
                  "🚲"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🚲",
                  "⭐",
                  "⛄",
                  "🌷"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "snowman 是什么意思？（1/2）",
                "options": [
                  "秋天",
                  "春天",
                  "雪人",
                  "野餐"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "snowman 是什么意思？（2/2）",
                "options": [
                  "雪人",
                  "野餐",
                  "秋天",
                  "春天"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: snow__an",
                "answer": "m"
              }
            ],
            "letters": [
              "s",
              "n",
              "o",
              "w",
              "m",
              "a",
              "n"
            ],
            "syllables": [
              "snow",
              "man"
            ],
            "hint_cn": "下雪天用雪堆出来的“人”"
          },
          {
            "word": "picnic",
            "phonetic": "/ˈpɪknɪk/",
            "meaning": "野餐",
            "emoji": "🧺",
            "example_en": "We had a picnic by the lake.",
            "example_cn": "我们在湖边野餐了。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🧺",
                  "⭐",
                  "🎸",
                  "🎲"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🎲",
                  "⭐",
                  "🧺",
                  "🎸"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "picnic 是什么意思？（1/2）",
                "options": [
                  "雪人",
                  "风筝",
                  "野餐",
                  "秋天"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "picnic 是什么意思？（2/2）",
                "options": [
                  "野餐",
                  "秋天",
                  "雪人",
                  "风筝"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: pic__ic",
                "answer": "n"
              }
            ],
            "letters": [
              "p",
              "i",
              "c",
              "n",
              "i",
              "c"
            ],
            "syllables": [
              "pic",
              "nic"
            ],
            "hint_cn": "带着好吃的，去草地上坐着吃"
          }
        ]
      },
      {
        "id": "w2-sun-cloze",
        "name_cn": "完形填空",
        "type": "cloze",
        "duration": 10,
        "passage": "Drones are small flying machines, and they are changing our 1___. A delivery company now sends parcels by drone. The drone 2___ the parcel from the sky and drops it at your door in minutes. Doctors in mountain villages also use drones to get medicine 3___. Before drones, the medicine took two days to arrive; now it 4___ only thirty minutes. Drones are not very 5___, and more and more people can buy one. Maybe one day we will 6___ to school by drone taxi!",
        "questions": [
          {
            "id": "w2-sun-cz1",
            "type": "choice",
            "question": "1___",
            "options": [
              "life",
              "lives",
              "living",
              "lives on"
            ],
            "answer": 0,
            "explanation_cn": "changing our life：改变我们的生活。"
          },
          {
            "id": "w2-sun-cz2",
            "type": "choice",
            "question": "2___",
            "options": [
              "carries",
              "carry",
              "carried",
              "carrying"
            ],
            "answer": 0,
            "explanation_cn": "主语 the drone 三单，一般现在时用 carries。"
          },
          {
            "id": "w2-sun-cz3",
            "type": "choice",
            "question": "3___",
            "options": [
              "quickly",
              "quick",
              "quicker",
              "quickest"
            ],
            "answer": 0,
            "explanation_cn": "修饰动词 get 用副词 quickly（快速地）。"
          },
          {
            "id": "w2-sun-cz4",
            "type": "choice",
            "question": "4___",
            "options": [
              "takes",
              "take",
              "took",
              "taking"
            ],
            "answer": 0,
            "explanation_cn": "it takes + 时间，主语 it 三单用 takes。"
          },
          {
            "id": "w2-sun-cz5",
            "type": "choice",
            "question": "5___",
            "options": [
              "expensive",
              "cheap",
              "free",
              "heavy"
            ],
            "answer": 0,
            "explanation_cn": "后面说更多人买得起，说明不「贵」，expensive。"
          },
          {
            "id": "w2-sun-cz6",
            "type": "choice",
            "question": "6___",
            "options": [
              "fly",
              "flew",
              "flying",
              "flies"
            ],
            "answer": 0,
            "explanation_cn": "will 后面用动词原形 fly。"
          }
        ]
      },
      {
        "id": "w2-sun-listening",
        "name_cn": "听力练习",
        "type": "listening",
        "duration": 5,
        "questions": [
          {
            "id": "w2-sun-ls1",
            "type": "choice",
            "question": "Which sentence do you hear?",
            "audio_text": "The drone carries the parcel from the sky.",
            "options": [
              "The drone carries the parcel from the sky.",
              "The drone carries the parcel from the shop.",
              "The drone carries the basket from the sky.",
              "The pilot carries the parcel from the sky."
            ],
            "answer": 0,
            "explanation_cn": "主语是 drone（无人机），动词 carries（运送）。"
          },
          {
            "id": "w2-sun-ls2",
            "type": "choice",
            "question": "Which sentence do you hear?",
            "audio_text": "Doctors in mountain villages use drones to get medicine.",
            "options": [
              "Doctors in mountain villages use drones to get medicine.",
              "Doctors in city hospitals use drones to get medicine.",
              "Doctors in mountain villages use drones to get money.",
              "Teachers in mountain villages use drones to get medicine."
            ],
            "answer": 0,
            "explanation_cn": "地点是 mountain villages（山村），物品是 medicine（药品）。"
          },
          {
            "id": "w2-sun-ls3",
            "type": "choice",
            "question": "Which sentence do you hear?",
            "audio_text": "Drones must not fly near airports.",
            "options": [
              "Drones must not fly near airports.",
              "Drones must fly near airports.",
              "Drones must not fly near hospitals.",
              "Birds must not fly near airports."
            ],
            "answer": 0,
            "explanation_cn": "must not fly：禁止飞行；地点是 airports（机场）。"
          },
          {
            "id": "w2-sun-ls4",
            "type": "choice",
            "question": "Which sentence do you hear?",
            "audio_text": "Firefighters use drones to see where the fire is.",
            "options": [
              "Firefighters use drones to see where the fire is.",
              "Firemen use drones to see where the water is.",
              "Farmers use drones to see where the fire is.",
              "Firefighters use phones to see where the fire is."
            ],
            "answer": 0,
            "explanation_cn": "使用者是 firefighters（消防员），目的是找火情。"
          },
          {
            "id": "w2-sun-ls5",
            "type": "choice",
            "question": "Which sentence do you hear?",
            "audio_text": "Maybe one day we will fly to school by drone taxi.",
            "options": [
              "Maybe one day we will fly to school by drone taxi.",
              "Maybe one day we will walk to school by drone taxi.",
              "Maybe one day we will fly to work by drone taxi.",
              "Maybe today we will fly to school by drone taxi."
            ],
            "answer": 0,
            "explanation_cn": "fly to school（飞去上学），时间是 one day（将来某天）。"
          }
        ]
      }
    ]
  }
];

const WEEK3 = [
  {
    "day_cn": "周一",
    "day_en": "Monday",
    "is_speaking_day": true,
    "total_duration": 50,
    "theme_cn": "AI口语 + 高频词汇 + 阅读理解",
    "modules": [
      {
        "id": "w3-mon-speaking",
        "name_cn": "AI口语练习",
        "type": "speaking",
        "duration": 30,
        "questions": [
          {
            "id": "w3-mon-sp1",
            "sentence": "How long have you lived in your city?",
            "sentence_cn": "你在这个城市住了多久了？",
            "options": [
              "I have lived here for nine years.",
              "I live here with my parents.",
              "I lived here in 2020.",
              "I will live here next year."
            ],
            "answer": 0,
            "pronunciation_tips": "注意 have lived 连读，for 弱读 /fə/，nine years 词尾 s 不要丢",
            "explanation_cn": "How long 问持续多久，用现在完成时 have lived + for + 时间段。B 是一般现在时（住在哪里）；C 是过去时间点；D 是将来。",
            "explanation_en": "'How long' asks about a duration, so the present perfect 'have lived + for + period' is used. B answers a different question; C is a past point; D is future.",
            "answer_cn_hint": "How long 问的是「多长时间」，答句要说 for nine years 这样的时间段。",
            "options_cn": [
              "我在这里住了九年了。",
              "我和父母住在这里。",
              "我 2020 年住在这里。",
              "我明年会住在这里。"
            ]
          },
          {
            "id": "w3-mon-sp2",
            "sentence": "What are you good at?",
            "sentence_cn": "你擅长什么？",
            "options": [
              "I am good at swimming.",
              "I am good to my sister.",
              "I am swimming now.",
              "Swimming is difficult."
            ],
            "answer": 0,
            "pronunciation_tips": "be good at 中 at 弱读，swimming 双写 m 加 -ing",
            "explanation_cn": "be good at + 名词/动名词 意为擅长。A 正确；B be good to 意为对……好，搭配不对；C 是正在游泳；D 没回答。",
            "explanation_en": "'Be good at + noun/verb-ing' means to be skilled at something. A is correct; B uses the wrong pattern ('good to' means kind to); C says what you are doing now; D does not answer.",
            "answer_cn_hint": "它在问「擅长什么」，答句要用 be good at 说出一件具体的事。",
            "options_cn": [
              "我擅长游泳。",
              "我对我妹妹很好。",
              "我现在正在游泳。",
              "游泳很难。"
            ]
          },
          {
            "id": "w3-mon-sp3",
            "sentence": "What do you usually have for breakfast?",
            "sentence_cn": "你早餐通常吃什么？",
            "options": [
              "I usually have eggs and milk.",
              "I usually have lunch at school.",
              "I had eggs yesterday.",
              "I will have bread tomorrow."
            ],
            "answer": 0,
            "pronunciation_tips": "usually /ˈjuːʒuəli/ 注意 ʒ 音；have 意为吃，喝也用 have：have milk",
            "explanation_cn": "usually 表示习惯，用一般现在时。A 正确；B 答的是午饭；C 是过去；D 是将来。",
            "explanation_en": "'Usually' means a habit, so the simple present is used. A is correct; B answers about lunch; C is past; D is future.",
            "answer_cn_hint": "它在问「早餐吃什么」，答句要说早餐的食物，不能答午饭。",
            "options_cn": [
              "我早餐通常吃鸡蛋和牛奶。",
              "我通常在学校吃午饭。",
              "我昨天吃了鸡蛋。",
              "我明天要吃面包。"
            ]
          },
          {
            "id": "w3-mon-sp4",
            "sentence": "What is your neighborhood like?",
            "sentence_cn": "你家附近是什么样的？",
            "options": [
              "It is quiet and there is a big park nearby.",
              "It is my favorite place.",
              "There are four people in my family.",
              "I like my neighbors very much."
            ],
            "answer": 0,
            "pronunciation_tips": "neighborhood /ˈneɪbəhʊd/ 注意重音在第一音节，quiet /ˈkwaɪət/ 两个音节",
            "explanation_cn": "What is...like? 问是什么样的。A 描述了环境，正确；B 答非所问；C 说的是家庭；D 只说了喜欢邻居。",
            "explanation_en": "'What is...like?' asks for a description. A describes the area; B does not answer; C is about family; D only says you like your neighbors.",
            "answer_cn_hint": "What … like 是在问「是什么样的」，答句要描述环境，比如安静、旁边有大公园。",
            "options_cn": [
              "那里很安静，附近有一个大公园。",
              "这是我最喜欢的地方。",
              "我家有四口人。",
              "我很喜欢我的邻居。"
            ]
          },
          {
            "id": "w3-mon-sp5",
            "sentence": "What did you do on your last birthday?",
            "sentence_cn": "你上个生日做了什么？",
            "options": [
              "I had a party with my friends.",
              "I have a party every year.",
              "I will have a party soon.",
              "My birthday is in May."
            ],
            "answer": 0,
            "pronunciation_tips": "last birthday 注意 had /hæd/ 是 have 的过去式，party /ˈpɑːti/",
            "explanation_cn": "last birthday 是过去时间，用过去式 had。B 是现在的习惯；C 是将来；D 没回答做了什么。",
            "explanation_en": "'Last birthday' is past time, so the past form 'had' is used. B is a present habit; C is future; D does not answer what you did.",
            "answer_cn_hint": "它在问「上个生日做了什么」（过去），答句要用过去式。",
            "options_cn": [
              "我和朋友们开了一个聚会。",
              "我每年都开聚会。",
              "我很快就会开聚会。",
              "我的生日在五月。"
            ]
          }
        ]
      },
      {
        "id": "w3-mon-vocab",
        "name_cn": "高频词汇",
        "type": "vocabulary_game",
        "duration": 5,
        "words": [
          {
            "word": "journey",
            "phonetic": "/ˈdʒɜːni/",
            "meaning": "旅行；旅程",
            "emoji": "🧳",
            "example_en": "The journey took three hours.",
            "example_cn": "这段旅程花了三个小时。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🧳",
                  "⭐",
                  "🏝️",
                  "💎"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "💎",
                  "⭐",
                  "🧳",
                  "🏝️"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "journey 是什么意思？（1/2）",
                "options": [
                  "岛屿",
                  "宝藏",
                  "旅行；旅程",
                  "勇敢的"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "journey 是什么意思？（2/2）",
                "options": [
                  "旅行；旅程",
                  "勇敢的",
                  "岛屿",
                  "宝藏"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: j__rney",
                "answer": "ou"
              }
            ],
            "letters": [
              "j",
              "o",
              "u",
              "r",
              "n",
              "e",
              "y"
            ],
            "syllables": [
              "jour",
              "ney"
            ],
            "hint_cn": "从这儿到那儿，路上一整段"
          },
          {
            "word": "island",
            "phonetic": "/ˈaɪlənd/",
            "meaning": "岛屿",
            "emoji": "🏝️",
            "example_en": "They sailed to a small island.",
            "example_cn": "他们航行到了一座小岛。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🏝️",
                  "⭐",
                  "🧳",
                  "🛟"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🛟",
                  "⭐",
                  "🏝️",
                  "🧳"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "island 是什么意思？（1/2）",
                "options": [
                  "旅程",
                  "宝藏",
                  "岛屿",
                  "营救"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "island 是什么意思？（2/2）",
                "options": [
                  "岛屿",
                  "营救",
                  "旅程",
                  "宝藏"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: is__nd",
                "answer": "la"
              }
            ],
            "letters": [
              "i",
              "s",
              "l",
              "a",
              "n",
              "d"
            ],
            "syllables": [
              "is",
              "land"
            ],
            "hint_cn": "四面都是水，中间一块陆地"
          },
          {
            "word": "treasure",
            "phonetic": "/ˈtreʒə/",
            "meaning": "宝藏；珍宝",
            "emoji": "💎",
            "example_en": "The pirates looked for treasure.",
            "example_cn": "海盗们寻找宝藏。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "💎",
                  "⭐",
                  "🌧️",
                  "🎲"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🎲",
                  "⭐",
                  "💎",
                  "🌧️"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "treasure 是什么意思？（1/2）",
                "options": [
                  "岛屿",
                  "旅程",
                  "宝藏；珍宝",
                  "营救"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "treasure 是什么意思？（2/2）",
                "options": [
                  "宝藏；珍宝",
                  "营救",
                  "岛屿",
                  "旅程"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: tr__sure",
                "answer": "ea"
              }
            ],
            "letters": [
              "t",
              "r",
              "e",
              "a",
              "s",
              "u",
              "r",
              "e"
            ],
            "syllables": [
              "trea",
              "sure"
            ],
            "hint_cn": "海盗箱子里那些金银宝贝"
          },
          {
            "word": "brave",
            "phonetic": "/breɪv/",
            "meaning": "勇敢的",
            "emoji": "🦁",
            "example_en": "The brave boy saved the cat.",
            "example_cn": "勇敢的男孩救了猫。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🦁",
                  "⭐",
                  "🚗",
                  "⚽"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "⚽",
                  "⭐",
                  "🦁",
                  "🚗"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "brave 是什么意思？（1/2）",
                "options": [
                  "宝藏",
                  "岛屿",
                  "勇敢的",
                  "旅程"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "brave 是什么意思？（2/2）",
                "options": [
                  "勇敢的",
                  "旅程",
                  "宝藏",
                  "岛屿"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: br__e",
                "answer": "av"
              }
            ],
            "letters": [
              "b",
              "r",
              "a",
              "v",
              "e"
            ],
            "syllables": [
              "brave"
            ],
            "hint_cn": "心里不害怕，敢往前冲"
          },
          {
            "word": "rescue",
            "phonetic": "/ˈreskjuː/",
            "meaning": "营救",
            "emoji": "🛟",
            "example_en": "Firemen rescued the little dog.",
            "example_cn": "消防员救了小狗。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🛟",
                  "⭐",
                  "🎸",
                  "🚲"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🚲",
                  "⭐",
                  "🛟",
                  "🎸"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "rescue 是什么意思？（1/2）",
                "options": [
                  "勇敢的",
                  "宝藏",
                  "营救",
                  "岛屿"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "rescue 是什么意思？（2/2）",
                "options": [
                  "营救",
                  "岛屿",
                  "勇敢的",
                  "宝藏"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: res__e",
                "answer": "cu"
              }
            ],
            "letters": [
              "r",
              "e",
              "s",
              "c",
              "u",
              "e"
            ],
            "syllables": [
              "res",
              "cue"
            ],
            "hint_cn": "把遇到危险的人或小动物救出来"
          }
        ]
      },
      {
        "id": "w3-mon-reading",
        "name_cn": "阅读理解",
        "type": "reading",
        "duration": 10,
        "passage": "Online shopping is now a big part of family life in China. With a few taps on a mobile phone, people can buy clothes, food, books and even fruit from faraway farms. The things they order usually arrive in two or three days. If you don't like the thing you bought, you can send it back easily and get your money back. During big online shopping festivals, the prices are lower and people buy more than usual. Grandma Wang, who is seventy, also learned to shop online — now she buys vegetables for the whole family on her phone.",
        "passage_cn": "网上购物现在是中国家庭生活的重要部分。在手机上点几下，人们就能买到衣服、食品、书籍，甚至远方农场的水果。买的东西通常两三天就送到。如果你不喜欢买到的商品，可以轻松退回并拿回钱。在大型网购节期间，价格更低，人们买得比平时更多。七十岁的王奶奶也学会了网购——现在她用手机给全家买菜。",
        "questions": [
          {
            "id": "w3-mon-rd1",
            "type": "choice",
            "question": "What can people buy online?",
            "options": [
              "Clothes, food, books and fruit",
              "Only books",
              "Only clothes",
              "Nothing fresh"
            ],
            "answer": 0,
            "explanation_cn": "第二句列出了衣服、食品、书和水果。"
          },
          {
            "id": "w3-mon-rd2",
            "type": "choice",
            "question": "How fast does the order usually arrive?",
            "options": [
              "In two or three days",
              "In two or three weeks",
              "In two months",
              "Right now"
            ],
            "answer": 0,
            "explanation_cn": "通常两三天送到。"
          },
          {
            "id": "w3-mon-rd4",
            "type": "choice",
            "question": "What can you do if you don't like your order?",
            "options": [
              "Send it back and get the money back",
              "Throw it away",
              "Give it to the postman",
              "Nothing at all"
            ],
            "answer": 0,
            "explanation_cn": "不喜欢可以轻松退货退款。"
          },
          {
            "id": "w3-mon-rd10",
            "type": "choice",
            "question": "The best title for the passage about buying things online is ___.",
            "options": [
              "Online Shopping in China",
              "How to Cook Vegetables",
              "Grandma's Farm",
              "Shopping Streets"
            ],
            "answer": 0,
            "explanation_cn": "全文介绍中国的网上购物。"
          }
        ]
      },
      {
        "id": "w3-mon-mc",
        "name_cn": "单项选择",
        "type": "multiple_choice",
        "duration": 5,
        "questions": [
          {
            "id": "w3-mon-mc1",
            "type": "choice",
            "question": "With a few taps on the phone, people ___ buy almost everything.",
            "options": [
              "can",
              "cans",
              "is",
              "are"
            ],
            "answer": 0,
            "explanation_cn": "情态动词 can 后面用动词原形。"
          },
          {
            "id": "w3-mon-mc2",
            "type": "choice",
            "question": "The things you order usually ___ in two or three days.",
            "options": [
              "arrive",
              "arrives",
              "arriving",
              "arrived"
            ],
            "answer": 0,
            "explanation_cn": "主语 the things 复数，一般现在时用 arrive。"
          },
          {
            "id": "w3-mon-mc3",
            "type": "choice",
            "question": "If you don't like it, you can ___ it back easily.",
            "options": [
              "send",
              "sending",
              "sends",
              "sent"
            ],
            "answer": 0,
            "explanation_cn": "can 后面用动词原形 send。"
          },
          {
            "id": "w3-mon-mc4",
            "type": "choice",
            "question": "During shopping festivals, the prices are ___ than usual.",
            "options": [
              "lower",
              "low",
              "lowest",
              "more low"
            ],
            "answer": 0,
            "explanation_cn": "than 比较级用 lower。"
          }
        ]
      }
    ]
  },
  {
    "day_cn": "周二",
    "day_en": "Tuesday",
    "is_speaking_day": false,
    "total_duration": 30,
    "theme_cn": "阅读理解 + 语法练习 + 单项选择",
    "modules": [
      {
        "id": "w3-tue-reading",
        "name_cn": "阅读理解",
        "type": "reading",
        "duration": 10,
        "passage": "Shared bikes are everywhere in Chinese cities. To use one, you just open an app on your phone and scan the code on the bike. Shared bikes help people go the last kilometre between the bus stop and their homes. They are also good for the environment because riding a bike makes no pollution. But there is a problem: some people park the bikes in wrong places, and the streets become messy. Now the cities have new rules, and riders must park the bikes in special areas.",
        "passage_cn": "共享单车在中国城市里随处可见。使用时只需打开手机App，扫一下车上的码。共享单车帮助人们解决公交站到家之间「最后一公里」。骑车不产生污染，也很环保。但也有问题：有些人把车停在错误的地方，街道变得乱糟糟。现在城市出台了新规，骑车人必须把车停到专门区域。",
        "questions": [
          {
            "id": "w3-tue-rd2",
            "type": "choice",
            "question": "How do you unlock a shared bike?",
            "options": [
              "Scan the code with an app",
              "Ask a policeman",
              "Use a key",
              "Shout at it"
            ],
            "answer": 0,
            "explanation_cn": "打开手机App扫车上的码即可解锁。"
          },
          {
            "id": "w3-tue-rd4",
            "type": "choice",
            "question": "What problem do shared bikes solve?",
            "options": [
              "The last kilometre between the bus stop and home",
              "Long trips to other cities",
              "Carrying heavy boxes",
              "Crossing big rivers"
            ],
            "answer": 0,
            "explanation_cn": "解决公交站到家的最后一公里。"
          },
          {
            "id": "w3-tue-rd5",
            "type": "choice",
            "question": "Why are shared bikes good for the environment?",
            "options": [
              "Riding makes no pollution.",
              "They are new.",
              "They are expensive.",
              "They are big."
            ],
            "answer": 0,
            "explanation_cn": "骑车不产生污染，所以环保。"
          },
          {
            "id": "w3-tue-rd10",
            "type": "choice",
            "question": "The best title for the passage about shared bikes is ___.",
            "options": [
              "Shared Bikes in Chinese Cities",
              "How to Buy a Bike",
              "Buses and Trains",
              "A Bike Race"
            ],
            "answer": 0,
            "explanation_cn": "全文介绍共享单车的使用、好处和新规。"
          }
        ]
      },
      {
        "id": "w3-tue-grammar",
        "name_cn": "语法练习",
        "type": "grammar",
        "duration": 10,
        "questions": [
          {
            "id": "w3-tue-gr1",
            "type": "choice",
            "question": "There ___ a shared bike station near our school.",
            "options": [
              "is",
              "are",
              "am",
              "be"
            ],
            "answer": 0,
            "explanation_cn": "a station 单数，There be 用 is。"
          },
          {
            "id": "w3-tue-gr2",
            "type": "choice",
            "question": "I ___ a shared bike to the bookstore yesterday.",
            "options": [
              "rode",
              "ride",
              "rides",
              "riding"
            ],
            "answer": 0,
            "explanation_cn": "yesterday 过去时间，ride 的过去式是 rode。"
          },
          {
            "id": "w3-tue-gr3",
            "type": "choice",
            "question": "Bikes are ___ than cars in busy streets.",
            "options": [
              "quicker",
              "quickest",
              "quickly",
              "more quick"
            ],
            "answer": 0,
            "explanation_cn": "than 比较级用 quicker。"
          },
          {
            "id": "w3-tue-gr4",
            "type": "choice",
            "question": "Everyone should ___ the rules when riding.",
            "options": [
              "follow",
              "follows",
              "following",
              "followed"
            ],
            "answer": 0,
            "explanation_cn": "should 后面用动词原形 follow。"
          },
          {
            "id": "w3-tue-gr5",
            "type": "choice",
            "question": "The bike app shows ___ the nearest bike is.",
            "options": [
              "where",
              "what",
              "who",
              "which of"
            ],
            "answer": 0,
            "explanation_cn": "「最近的 bike 在哪」用 where。"
          },
          {
            "id": "w3-tue-gr6",
            "type": "choice",
            "question": "Riding is good exercise ___ it makes no pollution.",
            "options": [
              "and",
              "but",
              "or",
              "so that"
            ],
            "answer": 0,
            "explanation_cn": "两个优点并列用 and。"
          }
        ]
      },
      {
        "id": "w3-tue-choice",
        "name_cn": "单项选择",
        "type": "multiple_choice",
        "duration": 10,
        "questions": [
          {
            "id": "w3-tue-mc1",
            "type": "choice",
            "question": "Shared bikes ___ everywhere in Chinese cities now.",
            "options": [
              "are",
              "is",
              "was",
              "be"
            ],
            "answer": 0,
            "explanation_cn": "bikes 复数，now 用 are。"
          },
          {
            "id": "w3-tue-mc2",
            "type": "choice",
            "question": "You just open an app and ___ the code.",
            "options": [
              "scan",
              "scans",
              "scanning",
              "scanned"
            ],
            "answer": 0,
            "explanation_cn": "and 并列 open 和 scan，用动词原形。"
          },
          {
            "id": "w3-tue-mc3",
            "type": "choice",
            "question": "It costs one yuan ___ thirty minutes.",
            "options": [
              "for",
              "at",
              "since",
              "from"
            ],
            "answer": 0,
            "explanation_cn": "「三十分钟只要一块钱」用 for thirty minutes。"
          },
          {
            "id": "w3-tue-mc4",
            "type": "choice",
            "question": "Riding makes no pollution, ___ it is good for the environment.",
            "options": [
              "so",
              "but",
              "or",
              "though"
            ],
            "answer": 0,
            "explanation_cn": "「所以」环保，用 so。"
          },
          {
            "id": "w3-tue-mc5",
            "type": "choice",
            "question": "Some people park bikes in wrong places, and the streets become ___.",
            "options": [
              "messy",
              "mess",
              "messily",
              "a mess of"
            ],
            "answer": 0,
            "explanation_cn": "become 后用形容词 messy。"
          },
          {
            "id": "w3-tue-mc6",
            "type": "choice",
            "question": "The cities have new ___ about parking.",
            "options": [
              "rules",
              "rule",
              "ruling",
              "ruled"
            ],
            "answer": 0,
            "explanation_cn": "new rules 新规，rule 用复数。"
          },
          {
            "id": "w3-tue-mc7",
            "type": "choice",
            "question": "We should park the bikes in ___ areas.",
            "options": [
              "special",
              "specially",
              "specials",
              "speciality"
            ],
            "answer": 0,
            "explanation_cn": "areas 名词前用形容词 special。"
          },
          {
            "id": "w3-tue-mc8",
            "type": "choice",
            "question": "It is faster ___ ride a shared bike for short trips.",
            "options": [
              "to",
              "for",
              "of",
              "at"
            ],
            "answer": 0,
            "explanation_cn": "It is faster to do sth：短途骑车更快。"
          }
        ]
      }
    ]
  },
  {
    "day_cn": "周三",
    "day_en": "Wednesday",
    "is_speaking_day": true,
    "total_duration": 50,
    "theme_cn": "AI口语 + 高频词汇 + 阅读理解",
    "modules": [
      {
        "id": "w3-wed-speaking",
        "name_cn": "AI口语练习",
        "type": "speaking",
        "duration": 30,
        "questions": [
          {
            "id": "w3-wed-sp1",
            "sentence": "What's the best gift you have ever got?",
            "sentence_cn": "你收到过最好的礼物是什么？",
            "options": [
              "The best gift I have got is a bike.",
              "I will get a gift next week.",
              "Gifts are expensive.",
              "I like getting gifts."
            ],
            "answer": 0,
            "pronunciation_tips": "the best gift 注意 have ever got 连读，got /ɡɒt/ 短促有力",
            "explanation_cn": "you have ever got 是现在完成时，回答也用完成时呼应。A 正确；B 是将来；C、D 答非所问。",
            "explanation_en": "'You have ever got' is present perfect, so the answer echoes it. A is correct; B is future; C and D do not answer.",
            "answer_cn_hint": "它在问「收到过的最好的礼物」，答句要说出一样东西。",
            "options_cn": [
              "我收到过最好的礼物是一辆自行车。",
              "我下周会收到一份礼物。",
              "礼物很贵。",
              "我喜欢收礼物。"
            ]
          },
          {
            "id": "w3-wed-sp2",
            "sentence": "How long does it take you to get to school?",
            "sentence_cn": "你到学校要花多长时间？",
            "options": [
              "It takes me about fifteen minutes by bus.",
              "It is fifteen minutes long.",
              "I take the bus to school.",
              "My school is near my home."
            ],
            "answer": 0,
            "pronunciation_tips": "It takes me 注意 takes /teɪks/ 词尾 s，minutes /ˈmɪnɪts/",
            "explanation_cn": "It takes sb + 时间 + to do 是固定句型。A 正确；B 句子结构不对；C 说的是坐公交但没回答时间；D 没回答。",
            "explanation_en": "'It takes somebody + time + to do' is the fixed pattern. A answers with the time; B is not a correct structure; C and D do not answer.",
            "answer_cn_hint": "How long does it take 问的是「花多长时间」，答句要用 It takes me … 加时间段。",
            "options_cn": [
              "我坐公交车大约要十五分钟。",
              "它有十五分钟长。",
              "我坐公交车去上学。",
              "我的学校离家很近。"
            ]
          },
          {
            "id": "w3-wed-sp3",
            "sentence": "What are you going to do this weekend?",
            "sentence_cn": "这周末你打算做什么？",
            "options": [
              "I am going to visit my grandparents.",
              "I visited them last weekend.",
              "I go to school every day.",
              "They live in the countryside."
            ],
            "answer": 0,
            "pronunciation_tips": "going to 口语常读作 gonna /ˈɡənə/，visit /ˈvɪzɪt/ 重音在第一音节",
            "explanation_cn": "be going to 表示计划打算。A 正确；B 是过去；C 与周末无关；D 没回答自己的打算。",
            "explanation_en": "'Be going to' expresses a plan. A is correct; B is past; C is unrelated; D does not answer.",
            "answer_cn_hint": "它在问「打算做什么」（将来），答句要用 be going to 或 will。",
            "options_cn": [
              "我打算去看望爷爷奶奶。",
              "我上周末去看他们了。",
              "我每天去上学。",
              "他们住在乡下。"
            ]
          },
          {
            "id": "w3-wed-sp4",
            "sentence": "What's your favorite book?",
            "sentence_cn": "你最喜欢的书是什么？",
            "options": [
              "My favorite book is Harry Potter.",
              "I read books in the evening.",
              "Books are my friends.",
              "I bought a book yesterday."
            ],
            "answer": 0,
            "pronunciation_tips": "favorite /ˈfeɪvərɪt/ 美音常读三音节，book /bʊk/ 短元音",
            "explanation_cn": "A 直接回答书名，正确。B 是读书时间；C 是比喻；D 只说买了书。",
            "explanation_en": "A names the book directly. B says when you read; C is a metaphor; D only says you bought one.",
            "answer_cn_hint": "它在问「最喜欢的书」，答句要说出书名。",
            "options_cn": [
              "我最喜欢的书是《哈利·波特》。",
              "我在晚上读书。",
              "书是我的朋友。",
              "我昨天买了一本书。"
            ]
          },
          {
            "id": "w3-wed-sp5",
            "sentence": "Do you often help your parents do housework?",
            "sentence_cn": "你经常帮父母做家务吗？",
            "options": [
              "Yes, I clean my room every day.",
              "Yes, my parents clean the house.",
              "The housework is not easy.",
              "I am cleaning the kitchen now."
            ],
            "answer": 0,
            "pronunciation_tips": "housework /ˈhaʊswɜːk/ 复合词重音在前，clean /kliːn/ 长元音",
            "explanation_cn": "often 问频率习惯，A 用 every day 呼应，正确。B 说的是父母做；C 评价家务；D 是现在进行时，不是习惯。",
            "explanation_en": "The question asks about a habit, so A ('every day') fits. B is about the parents; C is an opinion; D is happening now, not a habit.",
            "answer_cn_hint": "这是 Do you… 问句，答句要先说 Yes, I do. 或 No, I don't.，再说你做什么。",
            "options_cn": [
              "是的，我每天打扫我的房间。",
              "是的，我父母打扫房子。",
              "家务不轻松。",
              "我现在在打扫厨房。"
            ]
          }
        ]
      },
      {
        "id": "w3-wed-vocab",
        "name_cn": "高频词汇",
        "type": "vocabulary_game",
        "duration": 5,
        "words": [
          {
            "word": "museum",
            "phonetic": "/mjuˈziːəm/",
            "meaning": "博物馆",
            "emoji": "🏛️",
            "example_en": "We visited the science museum.",
            "example_cn": "我们参观了科学博物馆。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🏛️",
                  "⭐",
                  "🦕",
                  "🪐"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🪐",
                  "⭐",
                  "🏛️",
                  "🦕"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "museum 是什么意思？（1/2）",
                "options": [
                  "恐龙",
                  "行星",
                  "博物馆",
                  "望远镜"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "museum 是什么意思？（2/2）",
                "options": [
                  "博物馆",
                  "望远镜",
                  "恐龙",
                  "行星"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: mu__um",
                "answer": "se"
              }
            ],
            "letters": [
              "m",
              "u",
              "s",
              "e",
              "u",
              "m"
            ],
            "syllables": [
              "mu",
              "se",
              "um"
            ],
            "hint_cn": "一个地方，里面摆着很多老东西给人看"
          },
          {
            "word": "dinosaur",
            "phonetic": "/ˈdaɪnəsɔː/",
            "meaning": "恐龙",
            "emoji": "🦕",
            "example_en": "Dinosaurs lived long ago.",
            "example_cn": "恐龙生活在很久以前。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🦕",
                  "⭐",
                  "🏛️",
                  "🚀"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🚀",
                  "⭐",
                  "🦕",
                  "🏛️"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "dinosaur 是什么意思？（1/2）",
                "options": [
                  "博物馆",
                  "火箭",
                  "恐龙",
                  "行星"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "dinosaur 是什么意思？（2/2）",
                "options": [
                  "恐龙",
                  "行星",
                  "博物馆",
                  "火箭"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: di__saur",
                "answer": "no"
              }
            ],
            "letters": [
              "d",
              "i",
              "n",
              "o",
              "s",
              "a",
              "u",
              "r"
            ],
            "syllables": [
              "di",
              "no",
              "saur"
            ],
            "hint_cn": "很久很久以前的大动物，现在早就没有了"
          },
          {
            "word": "planet",
            "phonetic": "/ˈplænɪt/",
            "meaning": "行星",
            "emoji": "🪐",
            "example_en": "The Earth is a planet.",
            "example_cn": "地球是一颗行星。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🪐",
                  "⭐",
                  "🔭",
                  "🎲"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🎲",
                  "⭐",
                  "🪐",
                  "🔭"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "planet 是什么意思？（1/2）",
                "options": [
                  "恐龙",
                  "望远镜",
                  "行星",
                  "博物馆"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "planet 是什么意思？（2/2）",
                "options": [
                  "行星",
                  "博物馆",
                  "恐龙",
                  "望远镜"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: pl__et",
                "answer": "an"
              }
            ],
            "letters": [
              "p",
              "l",
              "a",
              "n",
              "e",
              "t"
            ],
            "syllables": [
              "plan",
              "et"
            ],
            "hint_cn": "天上绕着太阳转的大球，地球就是其中一个"
          },
          {
            "word": "telescope",
            "phonetic": "/ˈtelɪskəʊp/",
            "meaning": "望远镜",
            "emoji": "🔭",
            "example_en": "Look at the stars through the telescope.",
            "example_cn": "通过望远镜看星星。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🔭",
                  "⭐",
                  "🚀",
                  "🌧️"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🌧️",
                  "⭐",
                  "🔭",
                  "🚀"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "telescope 是什么意思？（1/2）",
                "options": [
                  "行星",
                  "火箭",
                  "望远镜",
                  "博物馆"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "telescope 是什么意思？（2/2）",
                "options": [
                  "望远镜",
                  "博物馆",
                  "行星",
                  "火箭"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: te__scope",
                "answer": "le"
              }
            ],
            "letters": [
              "t",
              "e",
              "l",
              "e",
              "s",
              "c",
              "o",
              "p",
              "e"
            ],
            "syllables": [
              "te",
              "le",
              "scope"
            ],
            "hint_cn": "用它看，很远的星星会变得很大"
          },
          {
            "word": "rocket",
            "phonetic": "/ˈrɒkɪt/",
            "meaning": "火箭",
            "emoji": "🚀",
            "example_en": "The rocket flew into space.",
            "example_cn": "火箭飞向了太空。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🚀",
                  "⭐",
                  "🚲",
                  "🦕"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🦕",
                  "⭐",
                  "🚀",
                  "🚲"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "rocket 是什么意思？（1/2）",
                "options": [
                  "望远镜",
                  "行星",
                  "火箭",
                  "博物馆"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "rocket 是什么意思？（2/2）",
                "options": [
                  "火箭",
                  "博物馆",
                  "望远镜",
                  "行星"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: ro__et",
                "answer": "ck"
              }
            ],
            "letters": [
              "r",
              "o",
              "c",
              "k",
              "e",
              "t"
            ],
            "syllables": [
              "rock",
              "et"
            ],
            "hint_cn": "点着火，一下就冲到天上去"
          }
        ]
      },
      {
        "id": "w3-wed-reading",
        "name_cn": "阅读理解",
        "type": "reading",
        "duration": 10,
        "passage": "Short videos are very popular now, and some teachers use them to help students learn. In one popular kind of video, a teacher explains a maths problem in just one minute. Many museums also make short videos to show their treasures, so children can enjoy them at home. But watching too many short videos is bad for the eyes, and some videos are not useful at all. Doctors say students should watch screens for less than two hours a day. The best way is to pick good videos, watch for a short time, and then go outside to play.",
        "passage_cn": "短视频现在非常流行，一些老师用它们帮助学生学习。在一种热门视频里，老师只用一分钟讲解一道数学题。很多博物馆也拍短视频展示馆藏珍宝，孩子们在家就能欣赏。但看太多短视频伤眼睛，而且有些视频完全没用。医生建议学生每天看屏幕不要超过两小时。最好的办法是：挑好视频、短时间观看，然后出门去玩。",
        "questions": [
          {
            "id": "w3-wed-rd1",
            "type": "choice",
            "question": "What do some teachers use to help students learn?",
            "options": [
              "Short videos",
              "Long films",
              "Radio shows",
              "Paper cards"
            ],
            "answer": 0,
            "explanation_cn": "老师用短视频辅助教学。"
          },
          {
            "id": "w3-wed-rd4",
            "type": "choice",
            "question": "What do museums make short videos for?",
            "options": [
              "Showing their treasures",
              "Selling tickets",
              "Finding workers",
              "Playing games"
            ],
            "answer": 0,
            "explanation_cn": "博物馆用短视频展示馆藏珍宝。"
          },
          {
            "id": "w3-wed-rd6",
            "type": "choice",
            "question": "How long should students watch screens a day?",
            "options": [
              "Less than two hours",
              "More than two hours",
              "All day",
              "Six hours"
            ],
            "answer": 0,
            "explanation_cn": "医生建议每天看屏幕不超过两小时。"
          },
          {
            "id": "w3-wed-rd10",
            "type": "choice",
            "question": "The best title for the passage about short videos is ___.",
            "options": [
              "Short Videos: Good and Bad",
              "How to Be a Star",
              "TV in the Past",
              "Eyes and Glasses"
            ],
            "answer": 0,
            "explanation_cn": "全文讲了短视频的好处和坏处。"
          }
        ]
      },
      {
        "id": "w3-wed-mc",
        "name_cn": "单项选择",
        "type": "multiple_choice",
        "duration": 5,
        "questions": [
          {
            "id": "w3-wed-mc1",
            "type": "choice",
            "question": "Short videos ___ very popular now.",
            "options": [
              "are",
              "is",
              "am",
              "be"
            ],
            "answer": 0,
            "explanation_cn": "videos 复数，be 动词用 are。"
          },
          {
            "id": "w3-wed-mc2",
            "type": "choice",
            "question": "Some teachers use them ___ students learn.",
            "options": [
              "to help",
              "help",
              "helping",
              "helped"
            ],
            "answer": 0,
            "explanation_cn": "use sth to do sth：用短视频帮学生学习。"
          },
          {
            "id": "w3-wed-mc3",
            "type": "choice",
            "question": "Students can watch it again and again ___ they understand.",
            "options": [
              "until",
              "because",
              "so",
              "but"
            ],
            "answer": 0,
            "explanation_cn": "「直到」看懂为止，用 until。"
          },
          {
            "id": "w3-wed-mc4",
            "type": "choice",
            "question": "Many museums make short videos ___ their treasures.",
            "options": [
              "to show",
              "show",
              "showing",
              "showed"
            ],
            "answer": 0,
            "explanation_cn": "目的用 to show。"
          }
        ]
      }
    ]
  },
  {
    "day_cn": "周四",
    "day_en": "Thursday",
    "is_speaking_day": false,
    "total_duration": 30,
    "theme_cn": "听力练习 + 完形填空 + 时态练习",
    "modules": [
      {
        "id": "w3-thu-listening",
        "name_cn": "听力练习",
        "type": "listening",
        "duration": 10,
        "questions": [
          {
            "id": "w3-thu-ls1",
            "type": "choice",
            "question": "Which sentence do you hear?",
            "audio_text": "With a few taps on the phone, you can buy almost everything.",
            "options": [
              "With a few taps on the phone, you can buy almost everything.",
              "With a few calls on the phone, you can buy almost everything.",
              "With a few taps on the phone, you can sell almost everything.",
              "With a few taps on the door, you can buy almost everything."
            ],
            "answer": 0,
            "explanation_cn": "taps（点几下）不是 calls（打电话）；buy（买）不是 sell。"
          },
          {
            "id": "w3-thu-ls2",
            "type": "choice",
            "question": "Which sentence do you hear?",
            "audio_text": "The things you order usually arrive in two or three days.",
            "options": [
              "The things you order usually arrive in two or three days.",
              "The things you order usually arrive in two or three weeks.",
              "The things you make usually arrive in two or three days.",
              "The things you order never arrive on time."
            ],
            "answer": 0,
            "explanation_cn": "时间长度是 two or three days（两三天）。"
          },
          {
            "id": "w3-thu-ls3",
            "type": "choice",
            "question": "Which sentence do you hear?",
            "audio_text": "Grandma Wang buys vegetables on her phone.",
            "options": [
              "Grandma Wang buys vegetables on her phone.",
              "Grandma Wang sells vegetables on her phone.",
              "Grandma Wang buys flowers on her phone.",
              "Uncle Wang buys vegetables on his phone."
            ],
            "answer": 0,
            "explanation_cn": "buy（买）不是 sell（卖）；人物是 Grandma Wang。"
          },
          {
            "id": "w3-thu-ls4",
            "type": "choice",
            "question": "Which sentence do you hear?",
            "audio_text": "You can find shared bikes near the bus stop.",
            "options": [
              "You can find shared bikes near the bus stop.",
              "You can find shared cars near the bus stop.",
              "You can find shared bikes near the airport.",
              "You can find buses near the shared bike station."
            ],
            "answer": 0,
            "explanation_cn": "shared bikes（共享单车）在公交站附近。"
          },
          {
            "id": "w3-thu-ls5",
            "type": "choice",
            "question": "Which sentence do you hear?",
            "audio_text": "It costs one yuan for thirty minutes.",
            "options": [
              "It costs one yuan for thirty minutes.",
              "It costs ten yuan for thirty minutes.",
              "It costs one yuan for thirteen minutes.",
              "It takes one yuan for thirty minutes."
            ],
            "answer": 0,
            "explanation_cn": "价格是 one yuan（一元），时间 thirty minutes；costs 不是 takes。"
          }
        ]
      },
      {
        "id": "w3-thu-cloze",
        "name_cn": "完形填空",
        "type": "cloze",
        "duration": 10,
        "passage": "Garbage sorting is an important habit in Chinese cities now. In Shanghai and many other cities, people must 1___ their garbage into four kinds: dry, wet, recyclable and harmful. Kitchen waste like banana skins is 2___ garbage. Bottles, paper and old clothes are 3___, because they can be made into new things. Batteries and old medicine are 4___ garbage, so we need 5___ care with them. Sorting garbage takes only one minute every day, but it helps the earth a lot. If everyone takes part, our cities will become 6___ cleaner and more beautiful.",
        "questions": [
          {
            "id": "w3-thu-cz1",
            "type": "choice",
            "question": "1___",
            "options": [
              "divide",
              "divides",
              "dividing",
              "divided"
            ],
            "answer": 0,
            "explanation_cn": "must 后面用动词原形 divide（把垃圾分成四类）。"
          },
          {
            "id": "w3-thu-cz2",
            "type": "choice",
            "question": "2___",
            "options": [
              "wet",
              "dry",
              "harmful",
              "recyclable"
            ],
            "answer": 0,
            "explanation_cn": "香蕉皮等厨余是「湿垃圾」，wet。"
          },
          {
            "id": "w3-thu-cz3",
            "type": "choice",
            "question": "3___",
            "options": [
              "recyclable",
              "wet",
              "harmful",
              "dry"
            ],
            "answer": 0,
            "explanation_cn": "瓶子纸张旧衣服可回收，recyclable。"
          },
          {
            "id": "w3-thu-cz4",
            "type": "choice",
            "question": "4___",
            "options": [
              "harmful",
              "wet",
              "dry",
              "tasty"
            ],
            "answer": 0,
            "explanation_cn": "电池和过期药是「有害垃圾」，harmful。"
          },
          {
            "id": "w3-thu-cz5",
            "type": "choice",
            "question": "5___",
            "options": [
              "special",
              "happily",
              "slowly",
              "loudly"
            ],
            "answer": 0,
            "explanation_cn": "和第 4 空同一句：有害垃圾需要「特别的」处理，special。"
          },
          {
            "id": "w3-thu-cz6",
            "type": "choice",
            "question": "6___",
            "options": [
              "much",
              "many",
              "most",
              "more"
            ],
            "answer": 0,
            "explanation_cn": "much 修饰比较级：much cleaner 干净得多。"
          }
        ]
      },
      {
        "id": "w3-thu-tense",
        "name_cn": "时态练习",
        "type": "tense",
        "duration": 10,
        "questions": [
          {
            "id": "w3-thu-tn1",
            "type": "fill",
            "question": "People in Shanghai ___ (start) garbage sorting in 2019. [填入正确形式]",
            "answer": "started",
            "explanation_cn": "in 2019 过去时间，用过去式 started。"
          },
          {
            "id": "w3-thu-tn2",
            "type": "fill",
            "question": "My family ___ (sort) the garbage every evening now. [填入正确形式]",
            "answer": "sorts",
            "explanation_cn": "my family 视为整体，every evening 习惯动作，用 sorts。"
          },
          {
            "id": "w3-thu-tn3",
            "type": "fill",
            "question": "Look! The volunteers ___ (teach) people how to sort. [填入正确形式]",
            "answer": "are teaching",
            "explanation_cn": "Look! 提示正在进行，用 are teaching。"
          },
          {
            "id": "w3-thu-tn4",
            "type": "fill",
            "question": "We ___ (learn) sorting for two years. [填入正确形式]",
            "answer": "have learned",
            "explanation_cn": "for two years 与现在完成时连用。"
          },
          {
            "id": "w3-thu-tn5",
            "type": "fill",
            "question": "The city ___ (give) small gifts to good sorters since 2020. [填入正确形式]",
            "answer": "has given",
            "explanation_cn": "since 2020 与现在完成时连用。"
          }
        ]
      }
    ]
  },
  {
    "day_cn": "周五",
    "day_en": "Friday",
    "is_speaking_day": false,
    "total_duration": 40,
    "theme_cn": "模板写作 + KET/PET题型 + 语法复习",
    "modules": [
      {
        "id": "w3-fri-writing",
        "name_cn": "写作练习",
        "type": "writing_template",
        "duration": 15,
        "title": "Shopping Online",
        "requirement_cn": "请根据关键词提示完成作文，完成后请背诵全文。明天将进行挖空默写测试！",
        "keywords": [
          "mobile phone",
          "a few taps",
          "two days",
          "cheaper",
          "careful"
        ],
        "keywords_cn": [
          "手机",
          "点几下",
          "两天",
          "更便宜的",
          "细心的"
        ],
        "template": "Now I often shop online with my {{1}}. I just make {{2}} and pay on the screen. The things arrive in about {{3}}. The prices are often {{4}} than in shops. But we must be {{5}} and pick good shops.",
        "blanks": [
          {
            "id": 1,
            "hint_cn": "手机",
            "hint_en": "mobile phone",
            "answer": "mobile phone"
          },
          {
            "id": 2,
            "hint_cn": "点几下",
            "hint_en": "a few taps",
            "answer": "a few taps"
          },
          {
            "id": 3,
            "hint_cn": "两天",
            "hint_en": "two days",
            "answer": "two days"
          },
          {
            "id": 4,
            "hint_cn": "更便宜的",
            "hint_en": "cheaper",
            "answer": "cheaper"
          },
          {
            "id": 5,
            "hint_cn": "细心的",
            "hint_en": "careful",
            "answer": "careful"
          }
        ],
        "full_text": "Now I often shop online with my mobile phone. I just make a few taps and pay on the screen. The things arrive in about two days. The prices are often cheaper than in shops. But we must be careful and pick good shops.",
        "full_text_cn": "现在我常常用手机网购。我只需点几下，在屏幕上付款。东西大约两天送到。价格常常比店里更便宜。但我们必须细心，挑选好店铺。",
        "explanation_cn": "这篇作文介绍网购的步骤和注意点。注意：1) with my mobile phone 用手机；2) a few taps 点几下；3) arrive in two days 两天内到达；4) cheaper than 比较级；5) be careful 细心。全文用一般现在时。",
        "explanation_en": "This essay is about a weekend plan, using 5 keywords. Notes: 1) 'this weekend' at the start as a time adverbial; 2) 'be going to + base verb' for plans; 3) 'will + base verb' for the future; 4) 'fly kites'; 5) 'What an + adjective + noun' is the exclamation pattern; 'exciting' describes things. The essay uses the simple future tense."
      },
      {
        "id": "w3-fri-ket",
        "name_cn": "KET/PET题型",
        "type": "ket_pet",
        "duration": 12,
        "questions": [
          {
            "id": "w3-fri-kp1",
            "type": "choice",
            "question": "KET: — ___ did you pay for the bag? — Fifty yuan.",
            "options": [
              "How much",
              "How many",
              "How long",
              "How often"
            ],
            "answer": 0,
            "explanation_cn": "问价钱用 How much。"
          },
          {
            "id": "w3-fri-kp2",
            "type": "choice",
            "question": "KET: The delivery arrives ___ two days.",
            "options": [
              "in",
              "on",
              "at",
              "for"
            ],
            "answer": 0,
            "explanation_cn": "「两天之内到达」用 in two days。"
          },
          {
            "id": "w3-fri-kp3",
            "type": "choice",
            "question": "KET: There isn't ___ milk at home. Let's buy some online.",
            "options": [
              "any",
              "some",
              "many",
              "a"
            ],
            "answer": 0,
            "explanation_cn": "否定句用 any。"
          },
          {
            "id": "w3-fri-kp4",
            "type": "choice",
            "question": "KET: — ___ bike is that? — It's my shared bike.",
            "options": [
              "Whose",
              "Who",
              "Who's",
              "Which of"
            ],
            "answer": 0,
            "explanation_cn": "问「谁的」用 Whose。"
          },
          {
            "id": "w3-fri-kp5",
            "type": "choice",
            "question": "KET: Online shopping is ___ popular than before.",
            "options": [
              "more",
              "much",
              "most",
              "many"
            ],
            "answer": 0,
            "explanation_cn": "popular 多音节，比较级 more popular。"
          },
          {
            "id": "w3-fri-kp6",
            "type": "choice",
            "question": "KET: You'd better ___ the box with scissors, not teeth.",
            "options": [
              "open",
              "to open",
              "opening",
              "opened"
            ],
            "answer": 0,
            "explanation_cn": "had better do sth：最好用剪刀拆箱。"
          },
          {
            "id": "w3-fri-kp7",
            "type": "choice",
            "question": "KET: The museum is free ___ children under six.",
            "options": [
              "for",
              "at",
              "with",
              "of"
            ],
            "answer": 0,
            "explanation_cn": "「对六岁以下儿童免费」用 for。"
          },
          {
            "id": "w3-fri-kp8",
            "type": "choice",
            "question": "KET: — Must I sort the garbage now? — Yes, you ___.",
            "options": [
              "must",
              "mustn't",
              "needn't",
              "can't"
            ],
            "answer": 0,
            "explanation_cn": "Must 开头的问句肯定回答用 must。"
          },
          {
            "id": "w3-fri-kp9",
            "type": "choice",
            "question": "KET: Riding shared bikes is good ___ our health.",
            "options": [
              "for",
              "at",
              "with",
              "in"
            ],
            "answer": 0,
            "explanation_cn": "be good for…：对健康有好处。"
          },
          {
            "id": "w3-fri-kp10",
            "type": "choice",
            "question": "KET: The robot can answer questions ___ than the old one.",
            "options": [
              "better",
              "good",
              "best",
              "well"
            ],
            "answer": 0,
            "explanation_cn": "than 比较级：better（well 的比较级）。"
          },
          {
            "id": "w3-fri-kp11",
            "type": "choice",
            "question": "KET: My sister enjoys ___ short videos about science.",
            "options": [
              "watching",
              "to watch",
              "watch",
              "watches"
            ],
            "answer": 0,
            "explanation_cn": "enjoy doing sth：喜欢看科普短视频。"
          },
          {
            "id": "w3-fri-kp12",
            "type": "choice",
            "question": "KET: — Where did you buy the model? — I ___ it on the internet.",
            "options": [
              "bought",
              "buy",
              "buys",
              "buying"
            ],
            "answer": 0,
            "explanation_cn": "问句过去时 did，回答用过去式 bought。"
          }
        ]
      },
      {
        "id": "w3-fri-grammar",
        "name_cn": "语法复习",
        "type": "grammar",
        "duration": 13,
        "questions": [
          {
            "id": "w3-fri-gr1",
            "type": "choice",
            "question": "Neither online shopping ___ street markets are going away.",
            "options": [
              "nor",
              "or",
              "either",
              "and"
            ],
            "answer": 0,
            "explanation_cn": "neither…nor…：两者都不会消失。"
          },
          {
            "id": "w3-fri-gr2",
            "type": "choice",
            "question": "The more you sort, the ___ rubbish the earth gets.",
            "options": [
              "less",
              "little",
              "least",
              "fewer than"
            ],
            "answer": 0,
            "explanation_cn": "the + 比较级：分得越多，垃圾越少（rubbish 不可数用 less）。"
          },
          {
            "id": "w3-fri-gr3",
            "type": "choice",
            "question": "It takes the deliveryman half a day ___ in big cities.",
            "options": [
              "to deliver",
              "deliver",
              "delivering",
              "delivered"
            ],
            "answer": 0,
            "explanation_cn": "It takes sb time to do sth：用 to deliver。"
          },
          {
            "id": "w3-fri-gr4",
            "type": "choice",
            "question": "The parcels ___ to our door by drones in some places.",
            "options": [
              "are carried",
              "carried",
              "carry",
              "carries"
            ],
            "answer": 0,
            "explanation_cn": "包裹被运送，一般现在时被动 are carried。"
          },
          {
            "id": "w3-fri-gr5",
            "type": "choice",
            "question": "My grandma is used ___ online now.",
            "options": [
              "to shopping",
              "to shop",
              "shopping",
              "shop"
            ],
            "answer": 0,
            "explanation_cn": "be used to doing sth：习惯于网购。"
          },
          {
            "id": "w3-fri-gr6",
            "type": "choice",
            "question": "The prices during shopping festivals are much ___.",
            "options": [
              "lower",
              "low",
              "lowest",
              "more low"
            ],
            "answer": 0,
            "explanation_cn": "much 修饰比较级 lower。"
          },
          {
            "id": "w3-fri-gr7",
            "type": "choice",
            "question": "Sorting garbage is a habit ___ everyone should have.",
            "options": [
              "that",
              "who",
              "what",
              "whose"
            ],
            "answer": 0,
            "explanation_cn": "先行词是 habit（物），关系词用 that。"
          },
          {
            "id": "w3-fri-gr8",
            "type": "choice",
            "question": "The bikes ___ in special areas from next month.",
            "options": [
              "will park",
              "will be parked",
              "will parked",
              "will parking"
            ],
            "answer": 0,
            "explanation_cn": "车被停放，将来时被动 will be parked。"
          }
        ]
      }
    ]
  },
  {
    "day_cn": "周六",
    "day_en": "Saturday",
    "is_speaking_day": true,
    "total_duration": 50,
    "theme_cn": "AI口语 + 高频词汇 + 阅读理解",
    "modules": [
      {
        "id": "w3-sat-speaking",
        "name_cn": "AI口语练习",
        "type": "speaking",
        "duration": 30,
        "questions": [
          {
            "id": "w3-sat-sp1",
            "sentence": "What did you do last Sunday?",
            "sentence_cn": "上周日你做了什么？",
            "options": [
              "I helped my mother clean the house.",
              "I help her every Sunday.",
              "I will clean the house tomorrow.",
              "My mother cleans the house."
            ],
            "answer": 0,
            "pronunciation_tips": "helped 词尾 -ed 读 /t/，clean the house 注意 th /ð/ 咬舌",
            "explanation_cn": "last Sunday 是过去时间，用过去式 helped。B 是现在的习惯；C 是将来；D 主语不对。",
            "explanation_en": "'Last Sunday' is past time, so the past form 'helped' is used. B is a present habit; C is future; D changes the subject.",
            "answer_cn_hint": "它在问「上周日做了什么」（过去），答句要用过去式。",
            "options_cn": [
              "我帮妈妈打扫了房子。",
              "我每个星期天都帮她。",
              "我明天要打扫房子。",
              "我妈妈打扫房子。"
            ]
          },
          {
            "id": "w3-sat-sp2",
            "sentence": "What kind of movies do you like?",
            "sentence_cn": "你喜欢哪种电影？",
            "options": [
              "I like cartoons best.",
              "I saw a movie last night.",
              "The movie starts at seven.",
              "I like popcorn very much."
            ],
            "answer": 0,
            "pronunciation_tips": "cartoons /kɑːˈtuːnz/ 重音在第二音节，kind of 连读",
            "explanation_cn": "what kind 问种类，A 回答种类（卡通片），正确。B 说的是看过的电影；C 是放映时间；D 说的是零食。",
            "explanation_en": "'What kind' asks for a type. A answers with a type (cartoons); B talks about one film; C is about the time; D is about popcorn.",
            "answer_cn_hint": "它在问「哪种」，答句要说出电影的类型，比如卡通片、动作片。",
            "options_cn": [
              "我最喜欢卡通片。",
              "我昨晚看了一部电影。",
              "电影七点开始。",
              "我很喜欢爆米花。"
            ]
          },
          {
            "id": "w3-sat-sp3",
            "sentence": "How often do you play sports?",
            "sentence_cn": "你多久运动一次？",
            "options": [
              "I play sports three times a week.",
              "I played basketball yesterday.",
              "I play basketball well.",
              "Sports are good for us."
            ],
            "answer": 0,
            "pronunciation_tips": "How often 注意 often 的 t 可以不发音读 /ˈɒfn/，three times 词尾 s",
            "explanation_cn": "How often 问频率，回答用次数：three times a week。注意 once 一次，twice 两次，三次以上用 times。",
            "explanation_en": "'How often' asks about frequency, so answer with how many times: 'three times a week'. Note: once, twice, then 'times'.",
            "answer_cn_hint": "How often 问的是「多久一次」，答句要用 once a week、three times a week 这类说法。",
            "options_cn": [
              "我一周运动三次。",
              "我昨天打了篮球。",
              "我篮球打得很好。",
              "运动对我们有好处。"
            ]
          },
          {
            "id": "w3-sat-sp4",
            "sentence": "What's your favorite place in your city?",
            "sentence_cn": "你在城里最喜欢的地方是哪里？",
            "options": [
              "My favorite place is the city library.",
              "I live near the library.",
              "The city is very big.",
              "I go there every weekend."
            ],
            "answer": 0,
            "pronunciation_tips": "library /ˈlaɪbrəri/ 注意 br 的连读，city /ˈsɪti/",
            "explanation_cn": "A 直接回答地点，正确。B 说的是住处；C 评价城市；D 没说是哪里。",
            "explanation_en": "A names the place directly. B is about where you live; C describes the city; D does not name a place.",
            "answer_cn_hint": "它在问「哪个地方」，答句要说出一个地点的名字。",
            "options_cn": [
              "我最喜欢的地方是城市图书馆。",
              "我住在图书馆附近。",
              "这个城市很大。",
              "我每个周末都去那里。"
            ]
          },
          {
            "id": "w3-sat-sp5",
            "sentence": "Do you like traveling?",
            "sentence_cn": "你喜欢旅行吗？",
            "options": [
              "Yes, I do. I love visiting new places.",
              "Yes, I traveled to Beijing in 2023.",
              "Traveling costs a lot of money.",
              "My father travels for work."
            ],
            "answer": 0,
            "pronunciation_tips": "traveling 美式只写一个 l，visiting /ˈvɪzɪtɪŋ/ 注意重音",
            "explanation_cn": "Do you like...? 用 Yes, I do 回答并说明原因，A 正确。B 只说了过去的经历；C、D 答非所问。",
            "explanation_en": "Answer 'Do you like...?' with 'Yes, I do' plus a reason. B only gives a past fact; C and D do not answer.",
            "answer_cn_hint": "这是 Do you… 问句，答句要先说 Yes, I do. 或 No, I don't.，再补一句理由。",
            "options_cn": [
              "是的，我喜欢。我很爱去新的地方。",
              "是的，我 2023 年去北京旅行了。",
              "旅行要花很多钱。",
              "我爸爸因为工作经常出差。"
            ]
          }
        ]
      },
      {
        "id": "w3-sat-vocab",
        "name_cn": "高频词汇",
        "type": "vocabulary_game",
        "duration": 5,
        "words": [
          {
            "word": "beach",
            "phonetic": "/biːtʃ/",
            "meaning": "沙滩",
            "emoji": "🏖️",
            "example_en": "We played on the beach all day.",
            "example_cn": "我们一整天都在沙滩上玩。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🏖️",
                  "⭐",
                  "🐬",
                  "⛰️"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "⛰️",
                  "⭐",
                  "🏖️",
                  "🐬"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "beach 是什么意思？（1/2）",
                "options": [
                  "海浪",
                  "海豚",
                  "沙滩",
                  "阳光"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "beach 是什么意思？（2/2）",
                "options": [
                  "沙滩",
                  "阳光",
                  "海浪",
                  "海豚"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: be__h",
                "answer": "ac"
              }
            ],
            "letters": [
              "b",
              "e",
              "a",
              "c",
              "h"
            ],
            "syllables": [
              "beach"
            ],
            "hint_cn": "海边的沙子地，可以光着脚踩"
          },
          {
            "word": "wave",
            "phonetic": "/weɪv/",
            "meaning": "海浪",
            "emoji": "🌊",
            "example_en": "The waves are big today.",
            "example_cn": "今天海浪很大。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🌊",
                  "⭐",
                  "🚗",
                  "🎲"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🎲",
                  "⭐",
                  "🌊",
                  "🚗"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "wave 是什么意思？（1/2）",
                "options": [
                  "沙滩",
                  "海豚",
                  "海浪",
                  "沙堡"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "wave 是什么意思？（2/2）",
                "options": [
                  "海浪",
                  "沙堡",
                  "沙滩",
                  "海豚"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: w__e",
                "answer": "av"
              }
            ],
            "letters": [
              "w",
              "a",
              "v",
              "e"
            ],
            "syllables": [
              "wave"
            ],
            "hint_cn": "海里一层一层涌过来的水"
          },
          {
            "word": "sandcastle",
            "phonetic": "/ˈsændkɑːsl/",
            "meaning": "沙堡",
            "emoji": "🏰",
            "example_en": "The children built a sandcastle.",
            "example_cn": "孩子们堆了一座沙堡。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🏰",
                  "⭐",
                  "🌧️",
                  "🏀"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🏀",
                  "⭐",
                  "🏰",
                  "🌧️"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "sandcastle 是什么意思？（1/2）",
                "options": [
                  "沙滩",
                  "阳光",
                  "沙堡",
                  "海浪"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "sandcastle 是什么意思？（2/2）",
                "options": [
                  "沙堡",
                  "海浪",
                  "沙滩",
                  "阳光"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: sandcas__e",
                "answer": "tl"
              }
            ],
            "letters": [
              "s",
              "a",
              "n",
              "d",
              "c",
              "a",
              "s",
              "t",
              "l",
              "e"
            ],
            "syllables": [
              "sand",
              "cas",
              "tle"
            ],
            "hint_cn": "用湿沙子堆出来的小城堡"
          },
          {
            "word": "sunshine",
            "phonetic": "/ˈsʌnʃaɪn/",
            "meaning": "阳光",
            "emoji": "☀️",
            "example_en": "We sat in the warm sunshine.",
            "example_cn": "我们坐在温暖的阳光里。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "☀️",
                  "⭐",
                  "☂️",
                  "🚲"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🚲",
                  "⭐",
                  "☀️",
                  "☂️"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "sunshine 是什么意思？（1/2）",
                "options": [
                  "沙堡",
                  "沙滩",
                  "阳光",
                  "海豚"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "sunshine 是什么意思？（2/2）",
                "options": [
                  "阳光",
                  "海豚",
                  "沙堡",
                  "沙滩"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: sun__ine",
                "answer": "sh"
              }
            ],
            "letters": [
              "s",
              "u",
              "n",
              "s",
              "h",
              "i",
              "n",
              "e"
            ],
            "syllables": [
              "sun",
              "shine"
            ],
            "hint_cn": "太阳照下来的、暖暖的光"
          },
          {
            "word": "dolphin",
            "phonetic": "/ˈdɒlfɪn/",
            "meaning": "海豚",
            "emoji": "🐬",
            "example_en": "A dolphin jumped out of the water.",
            "example_cn": "一只海豚跳出了水面。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🐬",
                  "⭐",
                  "🎸",
                  "☂️"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "☂️",
                  "⭐",
                  "🐬",
                  "🎸"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "dolphin 是什么意思？（1/2）",
                "options": [
                  "阳光",
                  "海浪",
                  "海豚",
                  "沙堡"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "dolphin 是什么意思？（2/2）",
                "options": [
                  "海豚",
                  "沙堡",
                  "阳光",
                  "海浪"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: do__hin",
                "answer": "lp"
              }
            ],
            "letters": [
              "d",
              "o",
              "l",
              "p",
              "h",
              "i",
              "n"
            ],
            "syllables": [
              "dol",
              "phin"
            ],
            "hint_cn": "海里的动物，会跳出水面，特别聪明"
          }
        ]
      },
      {
        "id": "w3-sat-reading",
        "name_cn": "阅读理解",
        "type": "reading",
        "duration": 10,
        "passage": "More and more young people love visiting museums in China. Why are museums hot now? First, museums look more beautiful and friendly than before. Many of them use lights, sounds and big screens to show old things in new ways. Second, museums make lovely ice cream, books and toys with pictures of their treasures. Museums are no longer quiet and boring places — they are becoming the most fashionable classrooms in China.",
        "passage_cn": "在中国，越来越多的年轻人喜欢参观博物馆。为什么博物馆现在这么火？第一，博物馆比以前更漂亮、更亲民。很多用灯光、声音和大屏幕，用新方式展示古老文物。第二，博物馆用馆藏形象做出可爱的冰淇淋、书和玩具。博物馆不再是安静无聊的地方——它们正成为中国最时髦的课堂。",
        "questions": [
          {
            "id": "w3-sat-rd1",
            "type": "choice",
            "question": "Who loves visiting museums now?",
            "options": [
              "More and more young people",
              "Only old people",
              "Only tourists from abroad",
              "Nobody"
            ],
            "answer": 0,
            "explanation_cn": "第一句：越来越多的年轻人爱逛博物馆。"
          },
          {
            "id": "w3-sat-rd3",
            "type": "choice",
            "question": "How do museums show old things in new ways?",
            "options": [
              "With lights, sounds and big screens",
              "By hiding them",
              "Only on paper",
              "By selling them"
            ],
            "answer": 0,
            "explanation_cn": "用灯光、声音和大屏幕展示。"
          },
          {
            "id": "w3-sat-rd4",
            "type": "choice",
            "question": "What do museums make with pictures of treasures?",
            "options": [
              "Ice cream, books and toys",
              "Shoes and hats",
              "Phones and computers",
              "Bikes and cars"
            ],
            "answer": 0,
            "explanation_cn": "博物馆文创：冰淇淋、书和玩具。"
          },
          {
            "id": "w3-sat-rd10",
            "type": "choice",
            "question": "The best title for the passage about museums is ___.",
            "options": [
              "Museums Become Hot",
              "Old Things Are Bad",
              "How to Make Ice Cream",
              "Photos Online"
            ],
            "answer": 0,
            "explanation_cn": "全文讲博物馆为什么受欢迎。"
          }
        ]
      },
      {
        "id": "w3-sat-mc",
        "name_cn": "单项选择",
        "type": "multiple_choice",
        "duration": 5,
        "questions": [
          {
            "id": "w3-sat-mc1",
            "type": "choice",
            "question": "More and more young people love ___ museums.",
            "options": [
              "visiting",
              "visit",
              "visits",
              "visited"
            ],
            "answer": 0,
            "explanation_cn": "love doing sth：喜欢参观博物馆。"
          },
          {
            "id": "w3-sat-mc2",
            "type": "choice",
            "question": "The museums are full ___ students on weekends.",
            "options": [
              "of",
              "in",
              "at",
              "with"
            ],
            "answer": 0,
            "explanation_cn": "be full of…：满是学生。"
          },
          {
            "id": "w3-sat-mc3",
            "type": "choice",
            "question": "People ___ book tickets days before for famous museums.",
            "options": [
              "must",
              "musts",
              "must to",
              "musting"
            ],
            "answer": 0,
            "explanation_cn": "must 后面用动词原形 book。"
          },
          {
            "id": "w3-sat-mc4",
            "type": "choice",
            "question": "Many museums use big screens ___ old things in new ways.",
            "options": [
              "to show",
              "show",
              "showing",
              "showed"
            ],
            "answer": 0,
            "explanation_cn": "目的用不定式 to show。"
          }
        ]
      }
    ]
  },
  {
    "day_cn": "周日",
    "day_en": "Sunday",
    "is_speaking_day": false,
    "total_duration": 20,
    "theme_cn": "阅读理解 + 高频词汇 + 完形填空",
    "modules": [
      {
        "id": "w3-sun-vocab",
        "name_cn": "高频词汇",
        "type": "vocabulary_game",
        "duration": 5,
        "words": [
          {
            "word": "competition",
            "phonetic": "/ˌkɒmpəˈtɪʃn/",
            "meaning": "比赛；竞赛",
            "emoji": "🏅",
            "example_en": "He took part in a chess competition.",
            "example_cn": "他参加了象棋比赛。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🏅",
                  "⭐",
                  "😰",
                  "🥇"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🥇",
                  "⭐",
                  "🏅",
                  "😰"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "competition 是什么意思？（1/2）",
                "options": [
                  "紧张的",
                  "奖牌",
                  "比赛；竞赛",
                  "练习"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "competition 是什么意思？（2/2）",
                "options": [
                  "比赛；竞赛",
                  "练习",
                  "紧张的",
                  "奖牌"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: competi__on",
                "answer": "ti"
              }
            ],
            "letters": [
              "c",
              "o",
              "m",
              "p",
              "e",
              "t",
              "i",
              "t",
              "i",
              "o",
              "n"
            ],
            "syllables": [
              "com",
              "pe",
              "ti",
              "tion"
            ],
            "hint_cn": "大家比一比，看谁做得更好"
          },
          {
            "word": "nervous",
            "phonetic": "/ˈnɜːvəs/",
            "meaning": "紧张的",
            "emoji": "😰",
            "example_en": "I felt nervous before the test.",
            "example_cn": "考试前我很紧张。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "😰",
                  "⭐",
                  "🏅",
                  "🎲"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🎲",
                  "⭐",
                  "😰",
                  "🏅"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "nervous 是什么意思？（1/2）",
                "options": [
                  "比赛",
                  "奖牌",
                  "紧张的",
                  "青铜的"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "nervous 是什么意思？（2/2）",
                "options": [
                  "紧张的",
                  "青铜的",
                  "比赛",
                  "奖牌"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: ner__ous",
                "answer": "v"
              }
            ],
            "letters": [
              "n",
              "e",
              "r",
              "v",
              "o",
              "u",
              "s"
            ],
            "syllables": [
              "ner",
              "vous"
            ],
            "hint_cn": "心里怦怦跳，手心都出汗了"
          },
          {
            "word": "medal",
            "phonetic": "/ˈmedl/",
            "meaning": "奖牌",
            "emoji": "🥇",
            "example_en": "She won a gold medal.",
            "example_cn": "她赢得了一枚金牌。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🥇",
                  "⭐",
                  "🚗",
                  "🌧️"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🌧️",
                  "⭐",
                  "🥇",
                  "🚗"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "medal 是什么意思？（1/2）",
                "options": [
                  "比赛",
                  "紧张的",
                  "奖牌",
                  "练习"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "medal 是什么意思？（2/2）",
                "options": [
                  "奖牌",
                  "练习",
                  "比赛",
                  "紧张的"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: me__l",
                "answer": "da"
              }
            ],
            "letters": [
              "m",
              "e",
              "d",
              "a",
              "l"
            ],
            "syllables": [
              "me",
              "dal"
            ],
            "hint_cn": "挂在脖子上的那块小圆牌"
          },
          {
            "word": "bronze",
            "phonetic": "/brɒnz/",
            "meaning": "青铜；铜牌",
            "emoji": "🥉",
            "example_en": "He got a bronze medal.",
            "example_cn": "他获得了一枚铜牌。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🥉",
                  "⭐",
                  "🥇",
                  "🎸"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🎸",
                  "⭐",
                  "🥉",
                  "🥇"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "bronze 是什么意思？（1/2）",
                "options": [
                  "奖牌",
                  "比赛",
                  "青铜；铜牌",
                  "练习"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "bronze 是什么意思？（2/2）",
                "options": [
                  "青铜；铜牌",
                  "练习",
                  "奖牌",
                  "比赛"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: br__ze",
                "answer": "on"
              }
            ],
            "letters": [
              "b",
              "r",
              "o",
              "n",
              "z",
              "e"
            ],
            "syllables": [
              "bronze"
            ],
            "hint_cn": "颜色像旧铜，得第三名拿到的那种牌"
          },
          {
            "word": "practise",
            "phonetic": "/ˈpræktɪs/",
            "meaning": "练习",
            "emoji": "🖊️",
            "example_en": "Practice makes perfect.",
            "example_cn": "熟能生巧。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🖊️",
                  "⭐",
                  "🥉",
                  "☂️"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "☂️",
                  "⭐",
                  "🖊️",
                  "🥉"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "practise 是什么意思？（1/2）",
                "options": [
                  "铜牌",
                  "紧张的",
                  "练习",
                  "奖牌"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "practise 是什么意思？（2/2）",
                "options": [
                  "练习",
                  "奖牌",
                  "铜牌",
                  "紧张的"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: pra__ise",
                "answer": "ct"
              }
            ],
            "letters": [
              "p",
              "r",
              "a",
              "c",
              "t",
              "i",
              "s",
              "e"
            ],
            "syllables": [
              "prac",
              "tise"
            ],
            "hint_cn": "一遍一遍地做，做到很熟"
          }
        ]
      },
      {
        "id": "w3-sun-cloze",
        "name_cn": "完形填空",
        "type": "cloze",
        "duration": 10,
        "passage": "More and more people in China love running, and city marathon races are everywhere now. Every year, big cities like Beijing and Shanghai hold marathon 1___. The race 2___ about forty-two kilometres, and it usually starts early in the morning. Many people are not fast, 3___ they keep running to the end. Water and fruit are 4___ at rest points every few kilometres. Children can join the short 5___, maybe three kilometres. Marathon is not just a race — it is a 6___ of never giving up.",
        "questions": [
          {
            "id": "w3-sun-cz1",
            "type": "choice",
            "question": "1___",
            "options": [
              "races",
              "race",
              "racing",
              "raced"
            ],
            "answer": 0,
            "explanation_cn": "hold marathon races：举办马拉松比赛，用复数。"
          },
          {
            "id": "w3-sun-cz2",
            "type": "choice",
            "question": "2___",
            "options": [
              "is",
              "are",
              "am",
              "be"
            ],
            "answer": 0,
            "explanation_cn": "主语 the race 单数，用 is（全长约42公里）。"
          },
          {
            "id": "w3-sun-cz3",
            "type": "choice",
            "question": "3___",
            "options": [
              "but",
              "and",
              "so",
              "or"
            ],
            "answer": 0,
            "explanation_cn": "「虽然」跑得不快「但是」坚持到终点，but。"
          },
          {
            "id": "w3-sun-cz4",
            "type": "choice",
            "question": "4___",
            "options": [
              "free",
              "freely",
              "freer",
              "freedom"
            ],
            "answer": 0,
            "explanation_cn": "水是「免费」提供的，形容词 free。"
          },
          {
            "id": "w3-sun-cz5",
            "type": "choice",
            "question": "5___",
            "options": [
              "race",
              "races",
              "racing",
              "raced"
            ],
            "answer": 0,
            "explanation_cn": "the short race 短程赛，特指用单数。"
          },
          {
            "id": "w3-sun-cz6",
            "type": "choice",
            "question": "6___",
            "options": [
              "lesson",
              "lesson's",
              "lessons of",
              "lessoning"
            ],
            "answer": 0,
            "explanation_cn": "a lesson of never giving up：一堂「永不放弃」的课。"
          }
        ]
      },
      {
        "id": "w3-sun-listening",
        "name_cn": "听力练习",
        "type": "listening",
        "duration": 5,
        "questions": [
          {
            "id": "w3-sun-ls1",
            "type": "choice",
            "question": "Which sentence do you hear?",
            "audio_text": "Every year, big cities hold marathon races.",
            "options": [
              "Every year, big cities hold marathon races.",
              "Every year, small villages hold marathon races.",
              "Every year, big cities hold football matches.",
              "Next year, big cities hold marathon races."
            ],
            "answer": 0,
            "explanation_cn": "主语 big cities（大城市），hold（举办）marathon races。"
          },
          {
            "id": "w3-sun-ls2",
            "type": "choice",
            "question": "Which sentence do you hear?",
            "audio_text": "The race is about forty-two kilometres long.",
            "options": [
              "The race is about forty-two kilometres long.",
              "The race is about twenty-four kilometres long.",
              "The race is about forty-two metres long.",
              "The road is about forty-two kilometres long."
            ],
            "answer": 0,
            "explanation_cn": "数字 forty-two（42），单位 kilometres；注意 forty-two 和 twenty-four。"
          },
          {
            "id": "w3-sun-ls3",
            "type": "choice",
            "question": "Which sentence do you hear?",
            "audio_text": "Water and fruit are free at rest points.",
            "options": [
              "Water and fruit are free at rest points.",
              "Water and fruit are sold at rest points.",
              "Water and bread are free at rest points.",
              "Water and fruit are free at supermarkets."
            ],
            "answer": 0,
            "explanation_cn": "free（免费）不是 sold（出售）；物品是 water and fruit。"
          },
          {
            "id": "w3-sun-ls4",
            "type": "choice",
            "question": "Which sentence do you hear?",
            "audio_text": "Many people keep running to the end.",
            "options": [
              "Many people keep running to the end.",
              "Many people keep walking to the end.",
              "Many people stop running at the end.",
              "Few people keep running to the end."
            ],
            "answer": 0,
            "explanation_cn": "keep running（坚持跑），不是 stop 或 walk。"
          },
          {
            "id": "w3-sun-ls5",
            "type": "choice",
            "question": "Which sentence do you hear?",
            "audio_text": "Marathon teaches us never to give up.",
            "options": [
              "Marathon teaches us never to give up.",
              "Marathon tells us never to get up.",
              "Marathon teaches us how to give up.",
              "The teacher teaches us never to give up."
            ],
            "answer": 0,
            "explanation_cn": "give up（放弃）不是 get up（起床）；主语是 Marathon。"
          }
        ]
      }
    ]
  }
];

const WEEK4 = [
  {
    "day_cn": "周一",
    "day_en": "Monday",
    "is_speaking_day": true,
    "total_duration": 50,
    "theme_cn": "AI口语 + 高频词汇 + 阅读理解",
    "modules": [
      {
        "id": "w4-mon-speaking",
        "name_cn": "AI口语练习",
        "type": "speaking",
        "duration": 30,
        "questions": [
          {
            "id": "w4-mon-sp1",
            "sentence": "What would you do if you won a big prize?",
            "sentence_cn": "如果你赢得大奖，你会做什么？",
            "options": [
              "If I won a big prize, I would travel around the world.",
              "If I will win a prize, I am happy.",
              "I won a prize last year.",
              "Prizes are for children."
            ],
            "answer": 0,
            "pronunciation_tips": "虚拟语气 would /wʊd/ 不要读成 will，won /wʌn/ 和 one 同音",
            "explanation_cn": "对将来的假设用虚拟语气：If I won..., I would...。从句用过去式，主句用 would + 动词原形。B 时态搭配错误。",
            "explanation_en": "For an imagined future, use the second conditional: 'If I won..., I would...'. The if-clause uses the past form and the main clause uses 'would + base verb'. B mixes the tenses wrongly.",
            "answer_cn_hint": "这是假设句，答句要用 If … I would … 说出你会做的事。",
            "options_cn": [
              "如果我赢了大奖，我会环游世界。",
              "如果我将会得奖，我很开心。",
              "我去年得过一次奖。",
              "奖品是给小朋友的。"
            ]
          },
          {
            "id": "w4-mon-sp2",
            "sentence": "Do you think students should wear uniforms?",
            "sentence_cn": "你认为学生应该穿校服吗？",
            "options": [
              "Yes, I think uniforms make us look neat.",
              "Yes, I am wearing a uniform now.",
              "Uniforms are made of cotton.",
              "My uniform is too big for me."
            ],
            "answer": 0,
            "pronunciation_tips": "uniform /ˈjuːnɪfɔːm/ 注意 u 读 /juː/，should 词尾 d 不发音",
            "explanation_cn": "问观点，回答要给出看法和理由。A 正确（neat 整洁的）；B 说的是正在穿；C、D 答非所问。",
            "explanation_en": "The question asks for an opinion, so give a view with a reason. A does ('neat' means tidy); B says what you are wearing now; C and D do not answer.",
            "answer_cn_hint": "这是在问你的看法，答句要先说 Yes/No 或者 I think…，再说一句理由。",
            "options_cn": [
              "是的，我认为校服让我们看起来整洁。",
              "是的，我现在穿着校服。",
              "校服是棉花做的。",
              "我的校服对我来说太大了。"
            ]
          },
          {
            "id": "w4-mon-sp3",
            "sentence": "What is the most useful invention in your life?",
            "sentence_cn": "你生活中最有用的发明是什么？",
            "options": [
              "I think the most useful invention is the mobile phone.",
              "I invented a paper plane yesterday.",
              "Inventions are interesting.",
              "My phone is new."
            ],
            "answer": 0,
            "pronunciation_tips": "invention /ɪnˈvenʃn/ 注意重音在第二音节，most useful 连读",
            "explanation_cn": "A 用最高级 the most useful 回答最有用，正确。B 说的是自己发明东西；C、D 答非所问。",
            "explanation_en": "A answers with the superlative 'the most useful'; B talks about making something yourself; C and D do not answer.",
            "answer_cn_hint": "它在问「哪个发明」，答句要说出一样东西，比如手机、电灯。",
            "options_cn": [
              "我认为最有用的发明是手机。",
              "我昨天发明了一架纸飞机。",
              "发明很有趣。",
              "我的手机是新的。"
            ]
          },
          {
            "id": "w4-mon-sp4",
            "sentence": "How do you protect the environment at home?",
            "sentence_cn": "你在家怎么保护环境？",
            "options": [
              "We sort the rubbish and save water at home.",
              "The environment is very important.",
              "My home is near a park.",
              "There is a lot of pollution outside."
            ],
            "answer": 0,
            "pronunciation_tips": "environment /ɪnˈvaɪrənmənt/ 音节多，注意中间 /raɪn/，sort /sɔːt/",
            "explanation_cn": "how 问方法，A 说出具体做法（垃圾分类、节约用水），正确。B 是观点；C、D 答非所问。",
            "explanation_en": "'How' asks for a way or method. A gives concrete actions (sorting rubbish, saving water); B is an opinion; C and D do not answer.",
            "answer_cn_hint": "它在问「怎么保护环境」，答句要说出具体做法，比如垃圾分类、节约用水。",
            "options_cn": [
              "我们在家给垃圾分类，还节约用水。",
              "环境非常重要。",
              "我家在一个公园附近。",
              "外面污染很严重。"
            ]
          },
          {
            "id": "w4-mon-sp5",
            "sentence": "Which subject do you find the most difficult?",
            "sentence_cn": "你觉得哪门科目最难？",
            "options": [
              "Maths. But I am getting better at it.",
              "I find my maths book on the desk.",
              "Maths is my first class today.",
              "I like all the teachers."
            ],
            "answer": 0,
            "pronunciation_tips": "difficult /ˈdɪfɪkəlt/ 注意中间的 k 音，maths 词尾 ths 咬舌",
            "explanation_cn": "A 说出科目并补充自己在进步，正确。B find 在这里是发现的意思被误解为找到；C、D 答非所问。",
            "explanation_en": "A names the subject and adds progress; B misunderstands 'find' (here it means to think something is hard, not to locate); C and D do not answer.",
            "answer_cn_hint": "Which 是在几门科目里选一门，答句要说出科目名，再加上一句感受。",
            "options_cn": [
              "数学。不过我在进步。",
              "我在书桌上找到了我的数学书。",
              "数学是我今天的第一节课。",
              "我喜欢所有的老师。"
            ]
          }
        ]
      },
      {
        "id": "w4-mon-vocab",
        "name_cn": "高频词汇",
        "type": "vocabulary_game",
        "duration": 5,
        "words": [
          {
            "word": "invent",
            "phonetic": "/ɪnˈvent/",
            "meaning": "发明",
            "emoji": "💡",
            "example_en": "Who invented the telephone?",
            "example_cn": "谁发明了电话？",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "💡",
                  "⭐",
                  "🔬",
                  "♻️"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "♻️",
                  "⭐",
                  "💡",
                  "🔬"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "invent 是什么意思？（1/2）",
                "options": [
                  "实验",
                  "回收利用",
                  "发明",
                  "污染"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "invent 是什么意思？（2/2）",
                "options": [
                  "发明",
                  "污染",
                  "实验",
                  "回收利用"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: in__nt",
                "answer": "ve"
              }
            ],
            "letters": [
              "i",
              "n",
              "v",
              "e",
              "n",
              "t"
            ],
            "syllables": [
              "in",
              "vent"
            ],
            "hint_cn": "想出一个新东西，以前从来没有过"
          },
          {
            "word": "experiment",
            "phonetic": "/ɪkˈsperɪmənt/",
            "meaning": "实验",
            "emoji": "🔬",
            "example_en": "We did an experiment in class.",
            "example_cn": "我们在课堂上做了一个实验。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🔬",
                  "⭐",
                  "💡",
                  "⚡"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "⚡",
                  "⭐",
                  "🔬",
                  "💡"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "experiment 是什么意思？（1/2）",
                "options": [
                  "发明",
                  "能量",
                  "实验",
                  "回收利用"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "experiment 是什么意思？（2/2）",
                "options": [
                  "实验",
                  "回收利用",
                  "发明",
                  "能量"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: expe__ment",
                "answer": "ri"
              }
            ],
            "letters": [
              "e",
              "x",
              "p",
              "e",
              "r",
              "i",
              "m",
              "e",
              "n",
              "t"
            ],
            "syllables": [
              "ex",
              "pe",
              "ri",
              "ment"
            ],
            "hint_cn": "动手试一试，看看会发生什么"
          },
          {
            "word": "recycle",
            "phonetic": "/ˌriːˈsaɪkl/",
            "meaning": "回收利用",
            "emoji": "♻️",
            "example_en": "Please recycle the plastic bottles.",
            "example_cn": "请回收塑料瓶。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "♻️",
                  "⭐",
                  "🏭",
                  "🎲"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🎲",
                  "⭐",
                  "♻️",
                  "🏭"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "recycle 是什么意思？（1/2）",
                "options": [
                  "污染",
                  "实验",
                  "回收利用",
                  "发明"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "recycle 是什么意思？（2/2）",
                "options": [
                  "回收利用",
                  "发明",
                  "污染",
                  "实验"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: rec__cle",
                "answer": "y"
              }
            ],
            "letters": [
              "r",
              "e",
              "c",
              "y",
              "c",
              "l",
              "e"
            ],
            "syllables": [
              "re",
              "cy",
              "cle"
            ],
            "hint_cn": "用过的瓶子纸箱送回去，重新做成新东西"
          },
          {
            "word": "pollution",
            "phonetic": "/pəˈluːʃn/",
            "meaning": "污染",
            "emoji": "🏭",
            "example_en": "Air pollution is bad for our health.",
            "example_cn": "空气污染有害健康。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🏭",
                  "⭐",
                  "🔬",
                  "☂️"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "☂️",
                  "⭐",
                  "🏭",
                  "🔬"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "pollution 是什么意思？（1/2）",
                "options": [
                  "回收利用",
                  "实验",
                  "污染",
                  "能量"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "pollution 是什么意思？（2/2）",
                "options": [
                  "污染",
                  "能量",
                  "回收利用",
                  "实验"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: pol__tion",
                "answer": "lu"
              }
            ],
            "letters": [
              "p",
              "o",
              "l",
              "l",
              "u",
              "t",
              "i",
              "o",
              "n"
            ],
            "syllables": [
              "po",
              "llu",
              "tion"
            ],
            "hint_cn": "水变黑了、天变灰了，就是因为这个"
          },
          {
            "word": "energy",
            "phonetic": "/ˈenədʒi/",
            "meaning": "能量；能源",
            "emoji": "⚡",
            "example_en": "The sun gives us energy.",
            "example_cn": "太阳给我们能量。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "⚡",
                  "⭐",
                  "💡",
                  "🎸"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🎸",
                  "⭐",
                  "⚡",
                  "💡"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "energy 是什么意思？（1/2）",
                "options": [
                  "发明",
                  "污染",
                  "能量；能源",
                  "实验"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "energy 是什么意思？（2/2）",
                "options": [
                  "能量；能源",
                  "实验",
                  "发明",
                  "污染"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: en__gy",
                "answer": "er"
              }
            ],
            "letters": [
              "e",
              "n",
              "e",
              "r",
              "g",
              "y"
            ],
            "syllables": [
              "en",
              "er",
              "gy"
            ],
            "hint_cn": "让灯亮起来、让车跑起来的“力气”"
          }
        ]
      },
      {
        "id": "w4-mon-reading",
        "name_cn": "阅读理解",
        "type": "reading",
        "duration": 10,
        "passage": "The Palace Museum, also known as the Forbidden City, stands in the heart of Beijing. Emperors of the Ming and Qing dynasties lived and worked there for almost 500 years. The palace has about 9000 rooms, and the buildings are made of wood without a single nail. Red walls and golden roofs shine under the blue sky. Today it is one of the most popular museums in the world, and over seventeen million people visit it every year. On snowy days, photos of the red palace in white snow spread quickly on the internet, and people say it becomes the Forbidden City of six hundred years ago again.",
        "passage_cn": "故宫博物院，又叫紫禁城，坐落在北京市中心。明清两代的皇帝在这里生活、理政近五百年。故宫有大约九千间房，建筑全部用木头建成，不用一根钉子。红墙金瓦在蓝天下闪闪发光。今天它是世界上最受欢迎的博物馆之一，每年有一千七百多万人前来参观。下雪天，红墙白雪的照片在网上迅速传播，人们说它又变成了六百年前的紫禁城。",
        "questions": [
          {
            "id": "w4-mon-rd1",
            "type": "choice",
            "question": "What is the Forbidden City also called?",
            "options": [
              "The Palace Museum",
              "The Summer Palace",
              "The Great Wall",
              "Tian'anmen Square"
            ],
            "answer": 0,
            "explanation_cn": "第一句：also known as the Palace Museum（又叫故宫博物院）。"
          },
          {
            "id": "w4-mon-rd3",
            "type": "choice",
            "question": "How long did emperors live and work there?",
            "options": [
              "For almost 500 years",
              "For almost 5000 years",
              "For almost 50 years",
              "For almost 15 years"
            ],
            "answer": 0,
            "explanation_cn": "近五百年（almost 500 years）。"
          },
          {
            "id": "w4-mon-rd5",
            "type": "choice",
            "question": "What are the buildings made of?",
            "options": [
              "Wood without a single nail",
              "Stone and iron",
              "Glass and steel",
              "Paper and bamboo"
            ],
            "answer": 0,
            "explanation_cn": "全木结构，不用一根钉子。"
          },
          {
            "id": "w4-mon-rd10",
            "type": "choice",
            "question": "The best title for the passage about the old palace is ___.",
            "options": [
              "The Palace Museum, Old and New",
              "Snow in Beijing",
              "How to Build a Palace",
              "Emperors' Food"
            ],
            "answer": 0,
            "explanation_cn": "全文介绍故宫的历史与今天的新面貌。"
          }
        ]
      },
      {
        "id": "w4-mon-mc",
        "name_cn": "单项选择",
        "type": "multiple_choice",
        "duration": 5,
        "questions": [
          {
            "id": "w4-mon-mc1",
            "type": "choice",
            "question": "The Palace Museum ___ in the heart of Beijing.",
            "options": [
              "stands",
              "stand",
              "standing",
              "stood"
            ],
            "answer": 0,
            "explanation_cn": "主语单数，一般现在时用 stands。"
          },
          {
            "id": "w4-mon-mc2",
            "type": "choice",
            "question": "Emperors ___ there for almost 500 years.",
            "options": [
              "lived",
              "live",
              "lives",
              "living"
            ],
            "answer": 0,
            "explanation_cn": "for almost 500 years 过去时间段，用过去式 lived。"
          },
          {
            "id": "w4-mon-mc3",
            "type": "choice",
            "question": "The buildings are made ___ wood without a single nail.",
            "options": [
              "of",
              "from",
              "in",
              "with"
            ],
            "answer": 0,
            "explanation_cn": "be made of 用原材料（看得出原料）用 of。"
          },
          {
            "id": "w4-mon-mc4",
            "type": "choice",
            "question": "___ beautiful the red walls are!",
            "options": [
              "How",
              "What",
              "Where",
              "When"
            ],
            "answer": 0,
            "explanation_cn": "How + 形容词：How beautiful…!"
          }
        ]
      }
    ]
  },
  {
    "day_cn": "周二",
    "day_en": "Tuesday",
    "is_speaking_day": false,
    "total_duration": 30,
    "theme_cn": "阅读理解 + 语法练习 + 单项选择",
    "modules": [
      {
        "id": "w4-tue-reading",
        "name_cn": "阅读理解",
        "type": "reading",
        "duration": 10,
        "passage": "Chang'e is the name of China's moon exploration programme, taken from a goddess in an old Chinese story. In 2020, Chang'e-5 flew to the moon, collected moon soil and brought it back to the earth. It was the first time in over forty years that any country had brought moon rocks home. In 2024, Chang'e-6 did something even more amazing — it brought back soil from the far side of the moon, the side we can never see from the earth. The moon soil helps scientists learn how the moon was born. One day, Chinese astronauts may walk on the moon and build a moon research station, and children watching today may become the builders of tomorrow.",
        "passage_cn": "「嫦娥」是中国探月工程的名字，取自古代神话里的仙女。2020年，嫦娥五号飞向月球，采集月壤并带回地球。这是四十多年来人类首次把月岩带回。2024年，嫦娥六号完成了一项更了不起的任务——带回了月球背面的土壤，那是我们从地球上永远看不到的一面。月壤帮助科学家研究月球是怎样诞生的。将来某一天，中国航天员也许会在月面行走、建立月球科研站，今天观看发射的孩子们，可能就是明天的建设者。",
        "questions": [
          {
            "id": "w4-tue-rd1",
            "type": "choice",
            "question": "Where does the name Chang'e come from?",
            "options": [
              "A goddess in an old Chinese story",
              "A famous scientist",
              "A mountain in China",
              "An old song"
            ],
            "answer": 0,
            "explanation_cn": "名字取自古代神话中的仙女。"
          },
          {
            "id": "w4-tue-rd2",
            "type": "choice",
            "question": "What did Chang'e-5 do in 2020?",
            "options": [
              "It brought moon soil back to the earth.",
              "It planted trees on the moon.",
              "It found water on Mars.",
              "It took tourists to space."
            ],
            "answer": 0,
            "explanation_cn": "嫦娥五号采集月壤并带回地球。"
          },
          {
            "id": "w4-tue-rd4",
            "type": "choice",
            "question": "What was special about Chang'e-6?",
            "options": [
              "It brought back soil from the far side of the moon.",
              "It carried astronauts.",
              "It stayed on the moon for years.",
              "It flew to Mars."
            ],
            "answer": 0,
            "explanation_cn": "嫦娥六号带回了月球背面的土壤。"
          },
          {
            "id": "w4-tue-rd10",
            "type": "choice",
            "question": "The best title for the passage about going to the moon is ___.",
            "options": [
              "Chang'e: China's Moon Journey",
              "Stories of Goddesses",
              "Life on the Moon",
              "Rocks and Stones"
            ],
            "answer": 0,
            "explanation_cn": "全文围绕中国探月工程展开。"
          }
        ]
      },
      {
        "id": "w4-tue-grammar",
        "name_cn": "语法练习",
        "type": "grammar",
        "duration": 10,
        "questions": [
          {
            "id": "w4-tue-gr1",
            "type": "choice",
            "question": "The programme ___ in 2004, and it has grown fast.",
            "options": [
              "started",
              "starts",
              "starting",
              "start"
            ],
            "answer": 0,
            "explanation_cn": "in 2004 过去时间，用过去式 started。"
          },
          {
            "id": "w4-tue-gr2",
            "type": "choice",
            "question": "Moon soil is different ___ the soil on the earth.",
            "options": [
              "from",
              "with",
              "at",
              "of"
            ],
            "answer": 0,
            "explanation_cn": "be different from…：与…不同。"
          },
          {
            "id": "w4-tue-gr3",
            "type": "choice",
            "question": "The robot car can work ___ nobody is there.",
            "options": [
              "when",
              "because",
              "so",
              "but"
            ],
            "answer": 0,
            "explanation_cn": "「在没有人时」也能工作，when。"
          },
          {
            "id": "w4-tue-gr4",
            "type": "choice",
            "question": "It took the scientists years ___ the mission.",
            "options": [
              "to prepare",
              "prepare",
              "preparing",
              "prepared"
            ],
            "answer": 0,
            "explanation_cn": "It takes sb time to do sth：花多年准备。"
          },
          {
            "id": "w4-tue-gr5",
            "type": "choice",
            "question": "The moon is about 380000 kilometres ___ from the earth.",
            "options": [
              "away",
              "far",
              "long",
              "away from"
            ],
            "answer": 0,
            "explanation_cn": "数字 + away：三十八万公里之远。"
          },
          {
            "id": "w4-tue-gr6",
            "type": "choice",
            "question": "Neither the soil ___ the photos can tell us everything.",
            "options": [
              "nor",
              "or",
              "either",
              "and"
            ],
            "answer": 0,
            "explanation_cn": "neither…nor…：土壤和照片都不能告诉我们全部。"
          }
        ]
      },
      {
        "id": "w4-tue-choice",
        "name_cn": "单项选择",
        "type": "multiple_choice",
        "duration": 10,
        "questions": [
          {
            "id": "w4-tue-mc1",
            "type": "choice",
            "question": "The programme ___ its name from an old story.",
            "options": [
              "took",
              "takes",
              "take",
              "taking"
            ],
            "answer": 0,
            "explanation_cn": "讲述已完成的事实用过去式 took。"
          },
          {
            "id": "w4-tue-mc2",
            "type": "choice",
            "question": "Chang'e-5 ___ the moon in 2020.",
            "options": [
              "reached",
              "reaches",
              "reaching",
              "reach"
            ],
            "answer": 0,
            "explanation_cn": "in 2020 过去时间，用过去式 reached。"
          },
          {
            "id": "w4-tue-mc3",
            "type": "choice",
            "question": "It was the first time that any country ___ moon rocks home in forty years.",
            "options": [
              "had brought",
              "brought",
              "has brought",
              "brings"
            ],
            "answer": 0,
            "explanation_cn": "It was the first time that + 过去完成时：had brought。"
          },
          {
            "id": "w4-tue-mc4",
            "type": "choice",
            "question": "The far side is the side we ___ never see from the earth.",
            "options": [
              "can",
              "cans",
              "may be",
              "are"
            ],
            "answer": 0,
            "explanation_cn": "can 后面用动词原形 see。"
          },
          {
            "id": "w4-tue-mc5",
            "type": "choice",
            "question": "Scientists study the soil ___ how the moon was born.",
            "options": [
              "to learn",
              "learn",
              "learning",
              "learned"
            ],
            "answer": 0,
            "explanation_cn": "目的状语用 to learn。"
          },
          {
            "id": "w4-tue-mc6",
            "type": "choice",
            "question": "A small robot car ___ on the moon and took photos.",
            "options": [
              "drove",
              "drives",
              "driving",
              "driven"
            ],
            "answer": 0,
            "explanation_cn": "and 并列过去动作，drove（drive 的过去式）。"
          },
          {
            "id": "w4-tue-mc7",
            "type": "choice",
            "question": "Chinese astronauts ___ walk on the moon one day.",
            "options": [
              "may",
              "mays",
              "may be",
              "maybe"
            ],
            "answer": 0,
            "explanation_cn": "may + 动词原形：may walk。maybe 是副词，不能加动词。"
          },
          {
            "id": "w4-tue-mc8",
            "type": "choice",
            "question": "The moon travels ___ the earth.",
            "options": [
              "around",
              "round of",
              "around of",
              "to around"
            ],
            "answer": 0,
            "explanation_cn": "月球绕着地球转：travels around the earth。"
          }
        ]
      }
    ]
  },
  {
    "day_cn": "周三",
    "day_en": "Wednesday",
    "is_speaking_day": true,
    "total_duration": 50,
    "theme_cn": "AI口语 + 高频词汇 + 阅读理解",
    "modules": [
      {
        "id": "w4-wed-speaking",
        "name_cn": "AI口语练习",
        "type": "speaking",
        "duration": 30,
        "questions": [
          {
            "id": "w4-wed-sp1",
            "sentence": "What would you like to do after you finish school?",
            "sentence_cn": "毕业后你想做什么？",
            "options": [
              "I would like to study medicine at university.",
              "I would like to finished my homework.",
              "I finished school last year.",
              "School is interesting."
            ],
            "answer": 0,
            "pronunciation_tips": "would like to 中 would 弱读 /wəd/，medicine /ˈmedsn/ 英式可读两音节",
            "explanation_cn": "would like to + 动词原形 意为想要做。A 正确；B would like to 后面接了过去式，错误；C、D 答非所问。",
            "explanation_en": "'Would like to + base verb' means to want to do. A is correct; B wrongly uses the past form after 'to'; C and D do not answer.",
            "answer_cn_hint": "它在问「毕业后想做什么」（将来的打算），答句要用 would like to / want to 加动词。",
            "options_cn": [
              "我想在大学学医。",
              "我想完成了我的作业。",
              "我去年毕业了。",
              "学校很有趣。"
            ]
          },
          {
            "id": "w4-wed-sp2",
            "sentence": "Tell me about a person you admire.",
            "sentence_cn": "说说你敬佩的一个人。",
            "options": [
              "I admire my PE teacher because he never gives up.",
              "I admire him to run fast.",
              "My PE teacher teaches maths too.",
              "I gave him my book."
            ],
            "answer": 0,
            "pronunciation_tips": "admire /ədˈmaɪə/ 重音在第二音节，gives up 连读",
            "explanation_cn": "A 说出人并给出敬佩的原因（从不放弃），完整。B admire 后面搭配错误；C 只是事实；D 答非所问。",
            "explanation_en": "A names the person and gives the reason ('never gives up'); B uses a wrong pattern after 'admire'; C is just a fact; D does not answer.",
            "answer_cn_hint": "这是请你介绍一个人，答句要说他是谁，再说你敬佩他什么。",
            "options_cn": [
              "我敬佩我的体育老师，因为他从不放弃。",
              "我敬佩他跑得快。",
              "我的体育老师也教数学。",
              "我把书给了他。"
            ]
          },
          {
            "id": "w4-wed-sp3",
            "sentence": "What do you usually do to keep healthy?",
            "sentence_cn": "你平时怎么保持健康？",
            "options": [
              "I run every morning and go to bed early.",
              "I am very healthy.",
              "Health is very important.",
              "My mother cooks healthy food."
            ],
            "answer": 0,
            "pronunciation_tips": "healthy /ˈhelθi/ 注意 th 咬舌，go to bed early 连读",
            "explanation_cn": "how 问做法，A 说出两件具体的事，正确。B 只说状态；C 是观点；D 说的是妈妈。",
            "explanation_en": "'What do you do' asks for actions. A gives two concrete habits; B states a fact about yourself; C is an opinion; D is about mother.",
            "answer_cn_hint": "它在问「怎么保持健康」，答句要说出具体做法，比如跑步、早睡。",
            "options_cn": [
              "我每天早上跑步，而且睡得早。",
              "我很健康。",
              "健康非常重要。",
              "我妈妈做的饭很健康。"
            ]
          },
          {
            "id": "w4-wed-sp4",
            "sentence": "If you could have one superpower, what would it be?",
            "sentence_cn": "如果你能拥有一种超能力，会是什么？",
            "options": [
              "I would like to fly, so I could see the whole world.",
              "I will have a superpower next year.",
              "Superpowers are not real things.",
              "I can run very fast."
            ],
            "answer": 0,
            "pronunciation_tips": "superpower /ˈsuːpəpaʊə/ 复合词重音在前，could /kʊd/ 不要读成 /kʌd/",
            "explanation_cn": "could 开头的虚拟问句，回答用 would。A 正确且补充了理由；B 用了 will，时态不对；C、D 答非所问。",
            "explanation_en": "An imagined situation with 'could' is answered with 'would'. A is correct and adds a reason; B wrongly uses 'will'; C and D do not answer.",
            "answer_cn_hint": "这是假设句，答句要用 I would like to … 说出你想要的超能力，最好再说为什么。",
            "options_cn": [
              "我想飞，这样就能看到整个世界。",
              "我明年会有超能力。",
              "超能力不是真实的东西。",
              "我能跑得很快。"
            ]
          },
          {
            "id": "w4-wed-sp5",
            "sentence": "What was the best trip you have ever taken?",
            "sentence_cn": "你去过最好的一次旅行是什么？",
            "options": [
              "The best trip was to Xi'an with my class.",
              "I will take a trip this summer.",
              "Trips are always tiring.",
              "I take the bus to school."
            ],
            "answer": 0,
            "pronunciation_tips": "have ever taken 注意 taken /ˈteɪkən/ 是 take 的过去分词，Xi'an 读作 /ʃiːˈæn/",
            "explanation_cn": "have ever taken 是完成时，A 回答了最好的一次经历，正确。B 是将来；C 是评价；D 是日常通勤不是旅行。",
            "explanation_en": "A answers with the best trip experience; B is future; C is an opinion; D describes a daily commute, not a trip.",
            "answer_cn_hint": "它在问「最好的一次旅行」，答句要说出去了哪里。",
            "options_cn": [
              "最好的一次旅行是和同学去西安。",
              "今年夏天我要去旅行。",
              "旅行总是很累。",
              "我坐公交车上学。"
            ]
          }
        ]
      },
      {
        "id": "w4-wed-vocab",
        "name_cn": "高频词汇",
        "type": "vocabulary_game",
        "duration": 5,
        "words": [
          {
            "word": "soldier",
            "phonetic": "/ˈsəʊldʒə/",
            "meaning": "士兵",
            "emoji": "🪖",
            "example_en": "The soldiers stood on the wall.",
            "example_cn": "士兵们站在城墙上。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🪖",
                  "⭐",
                  "🏯",
                  "🧵"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🧵",
                  "⭐",
                  "🪖",
                  "🏯"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "soldier 是什么意思？（1/2）",
                "options": [
                  "宫殿",
                  "丝绸",
                  "士兵",
                  "贸易"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "soldier 是什么意思？（2/2）",
                "options": [
                  "士兵",
                  "贸易",
                  "宫殿",
                  "丝绸"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: sol__er",
                "answer": "di"
              }
            ],
            "letters": [
              "s",
              "o",
              "l",
              "d",
              "i",
              "e",
              "r"
            ],
            "syllables": [
              "sol",
              "dier"
            ],
            "hint_cn": "穿军装、保卫国家的人"
          },
          {
            "word": "palace",
            "phonetic": "/ˈpæləs/",
            "meaning": "宫殿",
            "emoji": "🏯",
            "example_en": "The palace has a long history.",
            "example_cn": "这座宫殿历史悠久。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🏯",
                  "⭐",
                  "🪖",
                  "🚢"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🚢",
                  "⭐",
                  "🏯",
                  "🪖"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "palace 是什么意思？（1/2）",
                "options": [
                  "士兵",
                  "奇迹",
                  "宫殿",
                  "贸易"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "palace 是什么意思？（2/2）",
                "options": [
                  "宫殿",
                  "贸易",
                  "士兵",
                  "奇迹"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: pal__e",
                "answer": "ac"
              }
            ],
            "letters": [
              "p",
              "a",
              "l",
              "a",
              "c",
              "e"
            ],
            "syllables": [
              "pal",
              "ace"
            ],
            "hint_cn": "古代国王住的那种大房子"
          },
          {
            "word": "silk",
            "phonetic": "/sɪlk/",
            "meaning": "丝绸",
            "emoji": "🧵",
            "example_en": "This scarf is made of silk.",
            "example_cn": "这条围巾是丝绸做的。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🧵",
                  "⭐",
                  "🚗",
                  "🗻"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🗻",
                  "⭐",
                  "🧵",
                  "🚗"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "silk 是什么意思？（1/2）",
                "options": [
                  "宫殿",
                  "贸易",
                  "丝绸",
                  "士兵"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "silk 是什么意思？（2/2）",
                "options": [
                  "丝绸",
                  "士兵",
                  "宫殿",
                  "贸易"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: s__lk",
                "answer": "i"
              }
            ],
            "letters": [
              "s",
              "i",
              "l",
              "k"
            ],
            "syllables": [
              "silk"
            ],
            "hint_cn": "摸起来滑滑的、亮亮的布"
          },
          {
            "word": "trade",
            "phonetic": "/treɪd/",
            "meaning": "贸易；买卖",
            "emoji": "🚢",
            "example_en": "Ships carried goods for trade.",
            "example_cn": "轮船运送货物做贸易。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🚢",
                  "⭐",
                  "🧵",
                  "☂️"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "☂️",
                  "⭐",
                  "🚢",
                  "🧵"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "trade 是什么意思？（1/2）",
                "options": [
                  "丝绸",
                  "宫殿",
                  "贸易；买卖",
                  "奇迹"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "trade 是什么意思？（2/2）",
                "options": [
                  "贸易；买卖",
                  "奇迹",
                  "丝绸",
                  "宫殿"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: tr__e",
                "answer": "ad"
              }
            ],
            "letters": [
              "t",
              "r",
              "a",
              "d",
              "e"
            ],
            "syllables": [
              "trade"
            ],
            "hint_cn": "你有我需要的，我有你需要的，换一换"
          },
          {
            "word": "wonder",
            "phonetic": "/ˈwʌndə/",
            "meaning": "奇迹；奇观",
            "emoji": "🗿",
            "example_en": "The Great Wall is a wonder of the world.",
            "example_cn": "长城是世界奇迹之一。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🗿",
                  "⭐",
                  "🚢",
                  "🎲"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🎲",
                  "⭐",
                  "🗿",
                  "🚢"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "wonder 是什么意思？（1/2）",
                "options": [
                  "贸易",
                  "丝绸",
                  "奇迹；奇观",
                  "宫殿"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "wonder 是什么意思？（2/2）",
                "options": [
                  "奇迹；奇观",
                  "宫殿",
                  "贸易",
                  "丝绸"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: wo__er",
                "answer": "nd"
              }
            ],
            "letters": [
              "w",
              "o",
              "n",
              "d",
              "e",
              "r"
            ],
            "syllables": [
              "won",
              "der"
            ],
            "hint_cn": "看到会“哇”一声的东西，比如长城"
          }
        ]
      },
      {
        "id": "w4-wed-reading",
        "name_cn": "阅读理解",
        "type": "reading",
        "duration": 10,
        "passage": "C919 is China's first big passenger plane made by itself. The letter C stands for China, and 919 sounds like \"jiu jiu\" in Chinese, which means a long, long time — people hope the plane will fly safely forever. The plane can carry about 160 passengers and fly over five thousand kilometres without stopping. Its first passenger flight was in May 2023, from Shanghai to Beijing. Many parts of the plane, like the wings and the body, are made in Chinese factories. The sky used to belong to planes from other countries, but now China has its own big plane, and it is flying higher and higher.",
        "passage_cn": "C919是中国自主制造的第一架大型客机。字母C代表中国，919在中文里谐音「久久」，寓意长长久久——人们希望这架飞机永远安全飞行。这架飞机可以载约160名乘客，不休息能飞五千多公里。它的首次商业飞行在2023年5月，从上海到北京。飞机的机翼、机身等许多部件都是中国工厂制造的。天空曾经属于别国的飞机，现在中国有了自己的大飞机，而且飞得越来越高。",
        "questions": [
          {
            "id": "w4-wed-rd1",
            "type": "choice",
            "question": "What does the letter C in C919 stand for?",
            "options": [
              "China",
              "Chang'e",
              "Clean",
              "Cloud"
            ],
            "answer": 0,
            "explanation_cn": "字母 C 代表中国（China）。"
          },
          {
            "id": "w4-wed-rd3",
            "type": "choice",
            "question": "How many passengers can C919 carry?",
            "options": [
              "About 160",
              "About 1600",
              "About 16",
              "About 60"
            ],
            "answer": 0,
            "explanation_cn": "可载约160名乘客。"
          },
          {
            "id": "w4-wed-rd5",
            "type": "choice",
            "question": "When was its first passenger flight?",
            "options": [
              "In May 2023",
              "In May 2020",
              "In March 2013",
              "In May 2033"
            ],
            "answer": 0,
            "explanation_cn": "首次商业飞行在2023年5月。"
          },
          {
            "id": "w4-wed-rd10",
            "type": "choice",
            "question": "The best title for the passage about the big plane is ___.",
            "options": [
              "C919, China's Own Big Plane",
              "How to Fly a Plane",
              "A Trip to Shanghai",
              "Planes in the Past"
            ],
            "answer": 0,
            "explanation_cn": "全文介绍国产大飞机C919。"
          }
        ]
      },
      {
        "id": "w4-wed-mc",
        "name_cn": "单项选择",
        "type": "multiple_choice",
        "duration": 5,
        "questions": [
          {
            "id": "w4-wed-mc1",
            "type": "choice",
            "question": "C919 is China's first big passenger plane ___ by itself.",
            "options": [
              "made",
              "make",
              "makes",
              "making"
            ],
            "answer": 0,
            "explanation_cn": "过去分词 made 作后置定语：中国自主制造的。"
          },
          {
            "id": "w4-wed-mc2",
            "type": "choice",
            "question": "The plane can carry about ___ passengers.",
            "options": [
              "160",
              "1600",
              "16",
              "60"
            ],
            "answer": 0,
            "explanation_cn": "约160名乘客。"
          },
          {
            "id": "w4-wed-mc3",
            "type": "choice",
            "question": "It can fly over five ___ kilometres without stopping.",
            "options": [
              "thousand",
              "thousands",
              "thousand of",
              "thousands of"
            ],
            "answer": 0,
            "explanation_cn": "数词 + thousand 单数：five thousand。"
          },
          {
            "id": "w4-wed-mc4",
            "type": "choice",
            "question": "Its first passenger flight ___ in May 2023.",
            "options": [
              "was",
              "is",
              "were",
              "be"
            ],
            "answer": 0,
            "explanation_cn": "in May 2023 过去时间，用 was。"
          }
        ]
      }
    ]
  },
  {
    "day_cn": "周四",
    "day_en": "Thursday",
    "is_speaking_day": false,
    "total_duration": 30,
    "theme_cn": "听力练习 + 完形填空 + 时态练习",
    "modules": [
      {
        "id": "w4-thu-listening",
        "name_cn": "听力练习",
        "type": "listening",
        "duration": 10,
        "questions": [
          {
            "id": "w4-thu-ls1",
            "type": "choice",
            "question": "Which sentence do you hear?",
            "audio_text": "The Palace Museum stands in the heart of Beijing.",
            "options": [
              "The Palace Museum stands in the heart of Beijing.",
              "The Palace Museum stands in the south of Beijing.",
              "The Palace Museum stood in the heart of Nanjing.",
              "The Palace Museum stands in the heart of Shanghai."
            ],
            "answer": 0,
            "explanation_cn": "stands（坐落）在北京市中心，不是南方或南京。"
          },
          {
            "id": "w4-thu-ls2",
            "type": "choice",
            "question": "Which sentence do you hear?",
            "audio_text": "The buildings are made of wood without a single nail.",
            "options": [
              "The buildings are made of wood without a single nail.",
              "The buildings are made of stone without a single nail.",
              "The buildings are made of wood with many nails.",
              "The buildings were made of glass without nails."
            ],
            "answer": 0,
            "explanation_cn": "材料是 wood（木头），without a nail（不用钉子）。"
          },
          {
            "id": "w4-thu-ls3",
            "type": "choice",
            "question": "Which sentence do you hear?",
            "audio_text": "Over seventeen million people visit it every year.",
            "options": [
              "Over seventeen million people visit it every year.",
              "Over seven million people visit it every year.",
              "Over seventeen million people visited it last year.",
              "Over seventeen million people work there every year."
            ],
            "answer": 0,
            "explanation_cn": "seventeen million（一千七百万），注意 seventeen 和 seven。"
          },
          {
            "id": "w4-thu-ls4",
            "type": "choice",
            "question": "Which sentence do you hear?",
            "audio_text": "People can enjoy the palace without leaving home.",
            "options": [
              "People can enjoy the palace without leaving home.",
              "People can enjoy the palace by leaving home.",
              "People can clean the palace without leaving home.",
              "People can enjoy the park without leaving school."
            ],
            "answer": 0,
            "explanation_cn": "without leaving home（足不出户）。"
          },
          {
            "id": "w4-thu-ls5",
            "type": "choice",
            "question": "Which sentence do you hear?",
            "audio_text": "Photos of the red palace in white snow spread quickly online.",
            "options": [
              "Photos of the red palace in white snow spread quickly online.",
              "Photos of the red palace in white snow spread slowly online.",
              "Photos of the old park in white snow spread quickly online.",
              "Photos of the red palace in heavy rain spread quickly online."
            ],
            "answer": 0,
            "explanation_cn": "white snow（白雪）不是 rain；spread quickly（迅速传播）。"
          }
        ]
      },
      {
        "id": "w4-thu-cloze",
        "name_cn": "完形填空",
        "type": "cloze",
        "duration": 10,
        "passage": "The Hong Kong-Zhuhai-Macao Bridge is a wonder of modern engineering. It is the longest sea crossing bridge in the world, with a total 1___ of 55 kilometres. The bridge 2___ Hong Kong, Zhuhai and Macao like a dragon on the sea. Before the bridge, a trip between Hong Kong and Zhuhai 3___ about four hours by road. Now it takes only forty-five 4___. The tunnel in the middle runs 5___ the sea, so big ships can pass above it. Today, thousands of cars cross the bridge every day, and people say it 6___ the three cities into one big family.",
        "questions": [
          {
            "id": "w4-thu-cz1",
            "type": "choice",
            "question": "1___",
            "options": [
              "length",
              "long",
              "longer",
              "longest"
            ],
            "answer": 0,
            "explanation_cn": "a total length of：总长度，用名词 length。"
          },
          {
            "id": "w4-thu-cz2",
            "type": "choice",
            "question": "2___",
            "options": [
              "connects",
              "connect",
              "connected",
              "connecting"
            ],
            "answer": 0,
            "explanation_cn": "主语 the bridge 三单，一般现在时用 connects。"
          },
          {
            "id": "w4-thu-cz3",
            "type": "choice",
            "question": "3___",
            "options": [
              "took",
              "takes",
              "take",
              "taking"
            ],
            "answer": 0,
            "explanation_cn": "before 提示过去，用过去式 took。"
          },
          {
            "id": "w4-thu-cz4",
            "type": "choice",
            "question": "4___",
            "options": [
              "minutes",
              "minute",
              "minutes'",
              "minute's"
            ],
            "answer": 0,
            "explanation_cn": "forty-five minutes：四十五分钟，复数。"
          },
          {
            "id": "w4-thu-cz5",
            "type": "choice",
            "question": "5___",
            "options": [
              "under",
              "on",
              "over",
              "above"
            ],
            "answer": 0,
            "explanation_cn": "海底隧道在海「下面」穿过，under the sea。"
          },
          {
            "id": "w4-thu-cz6",
            "type": "choice",
            "question": "6___",
            "options": [
              "turns",
              "turn",
              "turning",
              "turned"
            ],
            "answer": 0,
            "explanation_cn": "主语 it 三单，turn…into…：把三座城市连成一个大家庭。"
          }
        ]
      },
      {
        "id": "w4-thu-tense",
        "name_cn": "时态练习",
        "type": "tense",
        "duration": 10,
        "questions": [
          {
            "id": "w4-thu-tn1",
            "type": "fill",
            "question": "The bridge ___ (open) in October 2018. [填入正确形式]",
            "answer": "opened",
            "explanation_cn": "in October 2018 过去时间，用过去式 opened。"
          },
          {
            "id": "w4-thu-tn2",
            "type": "fill",
            "question": "Look! Cars ___ (cross) the sea bridge now. [填入正确形式]",
            "answer": "are crossing",
            "explanation_cn": "Look! 提示正在进行，用 are crossing。"
          },
          {
            "id": "w4-thu-tn3",
            "type": "fill",
            "question": "The bridge ___ (stand) there for six years. [填入正确形式]",
            "answer": "has stood",
            "explanation_cn": "for six years 与现在完成时连用。"
          },
          {
            "id": "w4-thu-tn4",
            "type": "fill",
            "question": "Workers ___ (build) it for nine years before it opened. [填入正确形式]",
            "answer": "had built",
            "explanation_cn": "通车之前已建了九年，过去完成时 had built。"
          },
          {
            "id": "w4-thu-tn5",
            "type": "fill",
            "question": "A trip ___ (take) only forty-five minutes now. [填入正确形式]",
            "answer": "takes",
            "explanation_cn": "now 一般现在时，主语单数用 takes。"
          }
        ]
      }
    ]
  },
  {
    "day_cn": "周五",
    "day_en": "Friday",
    "is_speaking_day": false,
    "total_duration": 45,
    "theme_cn": "模板写作 + KET/PET题型 + 语法复习",
    "modules": [
      {
        "id": "w4-fri-writing",
        "name_cn": "写作练习",
        "type": "writing_template",
        "duration": 15,
        "title": "Protecting Our Earth",
        "requirement_cn": "请根据关键词提示完成作文，完成后请背诵全文。明天将进行挖空默写测试！",
        "keywords": [
          "one earth",
          "sort the rubbish",
          "save water",
          "plant trees",
          "better place"
        ],
        "keywords_cn": [
          "一个地球",
          "垃圾分类",
          "节约用水",
          "植树",
          "更好的地方"
        ],
        "template": "We have only {{1}}. At home, we {{2}} every day. We also {{3}} by turning off the tap. Every spring, our class goes to the hills to {{4}}. If everyone does something small, the world will become a {{5}}.",
        "blanks": [
          {
            "id": 1,
            "hint_cn": "一个地球",
            "hint_en": "one earth",
            "answer": "one earth"
          },
          {
            "id": 2,
            "hint_cn": "垃圾分类",
            "hint_en": "sort the rubbish",
            "answer": "sort the rubbish"
          },
          {
            "id": 3,
            "hint_cn": "节约用水",
            "hint_en": "save water",
            "answer": "save water"
          },
          {
            "id": 4,
            "hint_cn": "植树",
            "hint_en": "plant trees",
            "answer": "plant trees"
          },
          {
            "id": 5,
            "hint_cn": "更好的地方",
            "hint_en": "better place",
            "answer": "better place"
          }
        ],
        "full_text": "We have only one earth. At home, we sort the rubbish every day. We also save water by turning off the tap. Every spring, our class goes to the hills to plant trees. If everyone does something small, the world will become a better place.",
        "full_text_cn": "我们只有一个地球。在家里，我们每天做垃圾分类。我们还通过关掉水龙头来节约用水。每年春天，我们班去山上植树。如果每个人做一点小事，世界会变得更美好。",
        "explanation_cn": "这篇作文围绕保护地球展开，使用了5个关键词。注意：1) one earth 一个地球；2) sort the rubbish 垃圾分类；3) save water 节约用水，by + doing 表示方式；4) plant trees 植树；5) a better place 比较级 better 修饰 place。条件句 If everyone does..., the world will... 是主将从现结构。",
        "explanation_en": "This essay is about protecting the earth, using 5 keywords. Notes: 1) 'one earth'; 2) 'sort the rubbish'; 3) 'save water', with 'by + doing' showing the way; 4) 'plant trees'; 5) comparative 'better' before 'place'. The last sentence is a first conditional: present tense after 'if', 'will' in the main clause."
      },
      {
        "id": "w4-fri-ket",
        "name_cn": "KET/PET题型",
        "type": "ket_pet",
        "duration": 10,
        "questions": [
          {
            "id": "w4-fri-kp1",
            "type": "choice",
            "question": "PET: Choose the correct answer. This is the museum ___ we visited last year.",
            "options": [
              "where",
              "which",
              "when",
              "whose"
            ],
            "answer": 1,
            "explanation_cn": "定语从句。visit 是及物动词，缺宾语，先行词是物（museum），用 which/that。where 只能作状语（visited there 就不缺宾语了）。",
            "explanation_en": "Relative clause: 'visited' is missing an object, and the antecedent is a thing, so 'which/that' is used. 'Where' would leave 'visited' without an object."
          },
          {
            "id": "w4-fri-kp2",
            "type": "choice",
            "question": "PET: Choose the correct answer. I ___ getting up early because I run every morning.",
            "options": [
              "am used to",
              "used to",
              "was used to",
              "use to"
            ],
            "answer": 0,
            "explanation_cn": "be used to doing 意为习惯于做某事，to 是介词后面接动名词。used to do 意为过去常常做（现在不做了），意思不同。",
            "explanation_en": "'Be used to doing' means to be accustomed to doing. 'Used to do' means did it in the past but not now — a different meaning."
          },
          {
            "id": "w4-fri-kp3",
            "type": "fill",
            "question": "PET: Complete the sentence. 'The box is so heavy that I can't carry it.' = The box is too heavy ___ me to carry.",
            "answer": "for",
            "explanation_cn": "so...that... 转换为 too...for sb to do。too heavy for me to carry 意为太重了我搬不动。注意 for 引出人。",
            "explanation_en": "'So...that...' becomes 'too...for somebody to do'. Note: 'for' introduces the person."
          },
          {
            "id": "w4-fri-kp4",
            "type": "choice",
            "question": "PET: Choose the correct answer. I don't know ___ to deal with this problem.",
            "options": [
              "how",
              "what",
              "which",
              "why"
            ],
            "answer": 0,
            "explanation_cn": "deal with（处理）的搭配是 how to deal with。what 常和 do with 搭配：what to do with。这两个搭配不要混。",
            "explanation_en": "'Deal with' goes with 'how': how to deal with. 'Do with' goes with 'what'. Don't mix the two pairs."
          },
          {
            "id": "w4-fri-kp5",
            "type": "choice",
            "question": "PET: Choose the correct answer. By the end of last year, they ___ five thousand trees.",
            "options": [
              "planted",
              "had planted",
              "have planted",
              "will plant"
            ],
            "answer": 1,
            "explanation_cn": "by the end of + 过去时间（last year），用过去完成时 had planted。表示到过去某个时间点为止已完成。",
            "explanation_en": "'By the end of + past time' takes the past perfect: 'had planted'. It shows the action was complete before that past point."
          }
        ]
      },
      {
        "id": "w4-fri-grammar",
        "name_cn": "语法复习",
        "type": "grammar",
        "duration": 20,
        "questions": [
          {
            "id": "w4-fri-gr18",
            "type": "choice",
            "question": "Look at the picture. Three ___ are on the floor.（玩具）",
            "options": [
              "toy",
              "toies",
              "toys",
              "toyies"
            ],
            "answer": 2,
            "explanation_cn": "toy 直接加 s：toys。以「元音+y」结尾的词复数直接加 s，不变 ies。",
            "explanation_en": "Toy ends in vowel + y, so the plural is just toys."
          },
          {
            "id": "w4-fri-gr19",
            "type": "choice",
            "question": "The painter needs two ___ .（刷子）",
            "options": [
              "brush",
              "brushs",
              "brushes",
              "brushies"
            ],
            "answer": 2,
            "explanation_cn": "brush 以 sh 结尾，复数加 -es：brushes。s/x/ch/sh 结尾都加 -es。",
            "explanation_en": "Brush ends in -sh, so the plural is brushes."
          },
          {
            "id": "w4-fri-gr20",
            "type": "choice",
            "question": "There are many ___ in the world.（国家）",
            "options": [
              "countrys",
              "country",
              "countryes",
              "countries"
            ],
            "answer": 3,
            "explanation_cn": "country 是「辅音+y」结尾，变 y 为 i 加 es：countries。同类的还有 city→cities。",
            "explanation_en": "Country: consonant + y becomes countries (y → i, add -es)."
          },
          {
            "id": "w4-fri-gr1",
            "type": "fill",
            "question": "School café menu: b__rg__（汉堡）",
            "answer": "burger",
            "explanation_cn": "burger：u 发 /ɜː/，注意别写成 burgur。b-u-r-g-e-r，6 个字母。",
            "explanation_en": "Burger: the vowel is u, spelled b-u-r-g-e-r."
          },
          {
            "id": "w4-fri-gr2",
            "type": "fill",
            "question": "School café menu: ch__ps（薯条）",
            "answer": "chips",
            "explanation_cn": "chips 是 chip 的复数，直接加 s。注意和 French fries 是同一种东西的不同说法。",
            "explanation_en": "Chips is the plural of chip: just add -s."
          },
          {
            "id": "w4-fri-gr3",
            "type": "fill",
            "question": "School café menu: s__dw__ch__s（三明治（复数））",
            "answer": "sandwiches",
            "explanation_cn": "sandwich 以 ch 结尾，复数要加 -es：sandwiches。注意中间是 d-w-i。",
            "explanation_en": "Sandwich ends in -ch, so the plural adds -es: sandwiches."
          },
          {
            "id": "w4-fri-gr4",
            "type": "fill",
            "question": "School café menu: f_sh __nd ch__ps（炸鱼薯条）",
            "answer": "fish and chips",
            "explanation_cn": "英国名菜「炸鱼薯条」：fish and chips，三个词中间用 and 连接。",
            "explanation_en": "Fish and chips: a famous British dish, three words joined by \"and\"."
          },
          {
            "id": "w4-fri-gr5",
            "type": "fill",
            "question": "School café menu: ch_ck_n s_l_d（鸡肉沙拉）",
            "answer": "chicken salad",
            "explanation_cn": "chicken 的 ck 在中间别漏；salad 的第二个 a 发 /ə/。",
            "explanation_en": "Chicken salad: don't miss the -ck- in chicken."
          },
          {
            "id": "w4-fri-gr6",
            "type": "fill",
            "question": "School café menu: __pl_s（苹果（复数））",
            "answer": "apples",
            "explanation_cn": "apple 复数加 s：apples。开头是两个 p：a-p-p-l-e-s。",
            "explanation_en": "Apples: apple with two p's, plural adds -s."
          },
          {
            "id": "w4-fri-gr7",
            "type": "fill",
            "question": "School café menu: b_n_n_s（香蕉（复数））",
            "answer": "bananas",
            "explanation_cn": "banana 有三个 a，复数直接加 s：bananas。",
            "explanation_en": "Bananas: banana has three a's; plural just adds -s."
          },
          {
            "id": "w4-fri-gr8",
            "type": "fill",
            "question": "School café menu: __c__ cr__m（冰淇淋）",
            "answer": "ice cream",
            "explanation_cn": "ice cream 是两个词，中间有空格：i-c-e c-r-e-a-m。",
            "explanation_en": "Ice cream is two words: ice + cream."
          },
          {
            "id": "w4-fri-gr9",
            "type": "fill",
            "question": "School café menu: __r_ng_ j__c_（橙汁）",
            "answer": "orange juice",
            "explanation_cn": "orange 和 juice 都是常见词，合起来是橙汁，中间空格。",
            "explanation_en": "Orange juice: two words, orange + juice."
          },
          {
            "id": "w4-fri-gr10",
            "type": "fill",
            "question": "School café menu: l_m_n_d_（柠檬水）",
            "answer": "lemonade",
            "explanation_cn": "lemonade 结尾是 -ade，重音在最后一个音节 /ˌleməˈneɪd/。",
            "explanation_en": "Lemonade ends in -ade, stress on the last syllable."
          },
          {
            "id": "w4-fri-gr11",
            "type": "fill",
            "question": "Pass me a ___ of bread.（一条面包）",
            "answer": "loaf",
            "explanation_cn": "一条（条状的）面包用 a loaf of bread。复数 loaves：two loaves of bread。",
            "explanation_en": "A loaf of bread. Plural: loaves (f → ves)."
          },
          {
            "id": "w4-fri-gr12",
            "type": "fill",
            "question": "She put a ___ of chocolate into her pocket.（一块巧克力）",
            "answer": "bar",
            "explanation_cn": "一块（条状）巧克力用 a bar of chocolate，也可以 a bar of soap（一块肥皂）。",
            "explanation_en": "A bar of chocolate."
          }
        ]
      }
    ]
  },
  {
    "day_cn": "周六",
    "day_en": "Saturday",
    "is_speaking_day": true,
    "total_duration": 50,
    "theme_cn": "AI口语 + 高频词汇 + 阅读理解",
    "modules": [
      {
        "id": "w4-sat-speaking",
        "name_cn": "AI口语练习",
        "type": "speaking",
        "duration": 30,
        "questions": [
          {
            "id": "w4-sat-sp1",
            "sentence": "What advice would you give to a friend who is nervous before a test?",
            "sentence_cn": "朋友考试前紧张，你会给他什么建议？",
            "options": [
              "I would tell him to take a deep breath and believe in himself.",
              "I will tell him that tests are easy.",
              "I told him to study harder last week.",
              "He is always nervous about tests."
            ],
            "answer": 0,
            "pronunciation_tips": "advice /ədˈvaɪs/ 名词重音在后，注意和动词 advise 的读音区别；breath /breθ/ 咬舌",
            "explanation_cn": "would give 表示虚拟建议，A 用 would tell him to do 结构，正确。B 应该是 I would tell；C 是过去的事不是建议；D 只是描述。",
            "explanation_en": "The imagined advice uses 'would': A is correct. B should also use 'would'; C reports the past, not advice; D just describes.",
            "answer_cn_hint": "它在问「你会给什么建议」，答句要用 I would tell him to … 说出一个建议。",
            "options_cn": [
              "我会告诉他深呼吸，相信自己。",
              "我会告诉他考试很简单。",
              "我上周告诉他要更努力学习。",
              "他考试总是很紧张。"
            ]
          },
          {
            "id": "w4-sat-sp2",
            "sentence": "Do you prefer reading books or watching films?",
            "sentence_cn": "你喜欢看书还是看电影？",
            "options": [
              "I prefer books because I can imagine the pictures myself.",
              "I prefer to watch TV at home.",
              "I watched a film last night.",
              "Books and films are both cheap."
            ],
            "answer": 0,
            "pronunciation_tips": "prefer /prɪˈfɜː/ 重音在第二音节，imagine /ɪˈmædʒɪn/",
            "explanation_cn": "prefer A to B / prefer doing 表示更喜欢。问二选一，A 明确选了书并给出原因，正确。B 换成了电视没有二选一；C、D 答非所问。",
            "explanation_en": "The question asks to choose between two things. A chooses books and gives a reason; B answers with a third thing; C and D do not answer.",
            "answer_cn_hint": "这是二选一，答句要先说你选哪一个，再说理由（because…）。",
            "options_cn": [
              "我更喜欢看书，因为我可以自己想象画面。",
              "我更喜欢在家看电视。",
              "我昨晚看了一部电影。",
              "书和电影都很便宜。"
            ]
          },
          {
            "id": "w4-sat-sp3",
            "sentence": "What is the most important thing you have learned at school?",
            "sentence_cn": "你在学校学到的最重要的东西是什么？",
            "options": [
              "Learning how to learn is the most important thing.",
              "I learned English for six years.",
              "The school building is very old.",
              "I have learned to be on time."
            ],
            "answer": 0,
            "pronunciation_tips": "important /ɪmˈpɔːtnt/ 注意重音，learned 此处作动词过去分词读 /lɜːnd/",
            "explanation_cn": "A 用动名词短语作主语回答最重要的东西，正确且深刻。B 只是学了多久；C 答非所问；D 说的是学到的一件事但题目问最重要，D 也可算答但 A 直接呼应最高级 the most important，最佳。",
            "explanation_en": "A answers with the superlative directly ('the most important thing'); B only gives a duration; C is off topic; D gives an example but A matches the question best.",
            "answer_cn_hint": "它在问「最重要的一样东西」，答句要说出一样具体的收获。",
            "options_cn": [
              "学会怎么学习是最重要的。",
              "我学了六年英语。",
              "学校的楼很旧。",
              "我学会了守时。"
            ]
          },
          {
            "id": "w4-sat-sp4",
            "sentence": "How can we help old people in our community?",
            "sentence_cn": "我们能怎样帮助社区里的老人？",
            "options": [
              "We can visit them and help them carry things.",
              "Old people like talking about the past.",
              "Our community is very big.",
              "They usually get up early."
            ],
            "answer": 0,
            "pronunciation_tips": "community /kəˈmjuːnəti/ 重音在第二音节，help them 中 them 常弱读 /ðəm/",
            "explanation_cn": "how 问方法，A 说出两件具体能做的事，正确。B、C、D 都是描述性陈述，没有回答怎么帮。",
            "explanation_en": "'How' asks for a way. A gives two concrete actions; B, C and D are statements that do not answer.",
            "answer_cn_hint": "它在问「怎样帮助老人」，答句要用 We can … 说出具体做法。",
            "options_cn": [
              "我们可以去看望他们，帮他们拿东西。",
              "老人喜欢谈过去的事。",
              "我们的社区很大。",
              "他们通常起得很早。"
            ]
          },
          {
            "id": "w4-sat-sp5",
            "sentence": "If you could travel to any country, where would you go?",
            "sentence_cn": "如果你能去任何国家旅行，你会去哪里？",
            "options": [
              "I would go to Egypt to see the pyramids.",
              "I will go to Egypt next month.",
              "I went to Egypt with my parents.",
              "Egypt is in Africa."
            ],
            "answer": 0,
            "pronunciation_tips": "Egypt /ˈiːdʒɪpt/ 注意开头是长元音 iː，pyramids /ˈpɪrəmɪdz/",
            "explanation_cn": "could 虚拟提问，回答用 would，A 正确并说明原因。B 是真实计划用 will；C 是过去事实；D 是地理常识，答非所问。",
            "explanation_en": "The imagined 'could' question is answered with 'would'. A is correct with a reason; B is a real plan; C is a past fact; D does not answer.",
            "answer_cn_hint": "这是假设句，答句要用 I would go to … 说出一个地方。",
            "options_cn": [
              "我想去埃及看金字塔。",
              "我下个月要去埃及。",
              "我和父母去过埃及。",
              "埃及在非洲。"
            ]
          }
        ]
      },
      {
        "id": "w4-sat-vocab",
        "name_cn": "高频词汇",
        "type": "vocabulary_game",
        "duration": 5,
        "words": [
          {
            "word": "pyramid",
            "phonetic": "/ˈpɪrəmɪd/",
            "meaning": "金字塔",
            "emoji": "🔺",
            "example_en": "The pyramids are in Egypt.",
            "example_cn": "金字塔在埃及。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🔺",
                  "⭐",
                  "🐪",
                  "❓"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "❓",
                  "⭐",
                  "🔺",
                  "🐪"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "pyramid 是什么意思？（1/2）",
                "options": [
                  "骆驼",
                  "沙漠",
                  "金字塔",
                  "之谜"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "pyramid 是什么意思？（2/2）",
                "options": [
                  "金字塔",
                  "之谜",
                  "骆驼",
                  "沙漠"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: py__mid",
                "answer": "ra"
              }
            ],
            "letters": [
              "p",
              "y",
              "r",
              "a",
              "m",
              "i",
              "d"
            ],
            "syllables": [
              "pyr",
              "a",
              "mid"
            ],
            "hint_cn": "埃及那种尖尖的、三角形的大石头建筑"
          },
          {
            "word": "desert",
            "phonetic": "/ˈdezət/",
            "meaning": "沙漠",
            "emoji": "🐪",
            "example_en": "Camels live in the desert.",
            "example_cn": "骆驼生活在沙漠里。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🐪",
                  "⭐",
                  "🔺",
                  "🧭"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🧭",
                  "⭐",
                  "🐪",
                  "🔺"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "desert 是什么意思？（1/2）",
                "options": [
                  "金字塔",
                  "之谜",
                  "沙漠",
                  "导游"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "desert 是什么意思？（2/2）",
                "options": [
                  "沙漠",
                  "导游",
                  "金字塔",
                  "之谜"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: des__t",
                "answer": "er"
              }
            ],
            "letters": [
              "d",
              "e",
              "s",
              "e",
              "r",
              "t"
            ],
            "syllables": [
              "des",
              "ert"
            ],
            "hint_cn": "全是沙子、很少下雨的地方"
          },
          {
            "word": "camel",
            "phonetic": "/ˈkæml/",
            "meaning": "骆驼",
            "emoji": "🐫",
            "example_en": "The camel is called the ship of the desert.",
            "example_cn": "骆驼被称为沙漠之舟。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🐫",
                  "⭐",
                  "🏜️",
                  "☂️"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "☂️",
                  "⭐",
                  "🐫",
                  "🏜️"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "camel 是什么意思？（1/2）",
                "options": [
                  "沙漠",
                  "金字塔",
                  "骆驼",
                  "导游"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "camel 是什么意思？（2/2）",
                "options": [
                  "骆驼",
                  "导游",
                  "沙漠",
                  "金字塔"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: cam__l",
                "answer": "e"
              }
            ],
            "letters": [
              "c",
              "a",
              "m",
              "e",
              "l"
            ],
            "syllables": [
              "cam",
              "el"
            ],
            "hint_cn": "背上有鼓包，能在沙子里走很久"
          },
          {
            "word": "mystery",
            "phonetic": "/ˈmɪstri/",
            "meaning": "谜；神秘的事物",
            "emoji": "❓",
            "example_en": "The old house is full of mystery.",
            "example_cn": "那座老房子充满神秘。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "❓",
                  "⭐",
                  "🚢",
                  "🎲"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🎲",
                  "⭐",
                  "❓",
                  "🚢"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "mystery 是什么意思？（1/2）",
                "options": [
                  "导游",
                  "沙漠",
                  "谜；神秘的事物",
                  "骆驼"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "mystery 是什么意思？（2/2）",
                "options": [
                  "谜；神秘的事物",
                  "骆驼",
                  "导游",
                  "沙漠"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: mys__ry",
                "answer": "te"
              }
            ],
            "letters": [
              "m",
              "y",
              "s",
              "t",
              "e",
              "r",
              "y"
            ],
            "syllables": [
              "mys",
              "te",
              "ry"
            ],
            "hint_cn": "想不明白、还等着人去解开的事"
          },
          {
            "word": "guide",
            "phonetic": "/ɡaɪd/",
            "meaning": "导游；指南",
            "emoji": "🧭",
            "example_en": "The guide showed us around the city.",
            "example_cn": "导游带我们游览了这座城市。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🧭",
                  "⭐",
                  "❓",
                  "🎸"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🎸",
                  "⭐",
                  "🧭",
                  "❓"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "guide 是什么意思？（1/2）",
                "options": [
                  "之谜",
                  "骆驼",
                  "导游；指南",
                  "沙漠"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "guide 是什么意思？（2/2）",
                "options": [
                  "导游；指南",
                  "沙漠",
                  "之谜",
                  "骆驼"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: g__de",
                "answer": "ui"
              }
            ],
            "letters": [
              "g",
              "u",
              "i",
              "d",
              "e"
            ],
            "syllables": [
              "guide"
            ],
            "hint_cn": "带你逛、给你讲的那个人"
          }
        ]
      },
      {
        "id": "w4-sat-reading",
        "name_cn": "阅读理解",
        "type": "reading",
        "duration": 10,
        "passage": "Paper cutting is one of China's oldest folk arts, and it is now becoming popular around the world. With only a pair of scissors and a piece of red paper, artists can make wonderful pictures of flowers, animals and people. In the north of China, people still put paper cuttings on windows during the Spring Festival, because the red colour means good luck. In 2009, Chinese paper cutting was added to the world intangible cultural heritage list. Today, paper cutting artists teach in schools and even online, and short videos of their hands moving quickly get millions of likes. Paper cutting connects the past and the present, the old and the young, China and the world.",
        "passage_cn": "剪纸是中国最古老的民间艺术之一，如今正在世界范围内流行。艺术家只用一把剪刀和一张红纸，就能剪出花草、动物和人像。在中国北方，春节时人们仍然把剪纸贴在窗上，因为红色代表好运。2009年，中国剪纸被列入世界非物质文化遗产名录。如今，剪纸艺人走进学校，甚至在网上教学，他们灵巧双手的短视频获得数百万点赞。」剪纸连接着过去与现在、老人与孩子、中国与世界。",
        "questions": [
          {
            "id": "w4-sat-rd1",
            "type": "choice",
            "question": "What do artists need to make paper cuttings?",
            "options": [
              "Scissors and a piece of red paper",
              "A knife and a board",
              "A computer",
              "Paints and brushes"
            ],
            "answer": 0,
            "explanation_cn": "一把剪刀和一张红纸即可。"
          },
          {
            "id": "w4-sat-rd2",
            "type": "choice",
            "question": "Where do people put paper cuttings during the Spring Festival?",
            "options": [
              "On windows",
              "On doors only",
              "On cars",
              "On beds"
            ],
            "answer": 0,
            "explanation_cn": "北方春节时把剪纸贴在窗上。"
          },
          {
            "id": "w4-sat-rd4",
            "type": "choice",
            "question": "When was paper cutting added to the world heritage list?",
            "options": [
              "In 2009",
              "In 1999",
              "In 2019",
              "In 2020"
            ],
            "answer": 0,
            "explanation_cn": "2009年列入世界非遗名录。"
          },
          {
            "id": "w4-sat-rd10",
            "type": "choice",
            "question": "The best title for the passage about red paper art is ___.",
            "options": [
              "Paper Cutting Wins the World",
              "How to Use Scissors",
              "Red Windows in Winter",
              "Artists in France"
            ],
            "answer": 0,
            "explanation_cn": "全文讲剪纸从中国走向世界。"
          }
        ]
      },
      {
        "id": "w4-sat-mc",
        "name_cn": "单项选择",
        "type": "multiple_choice",
        "duration": 5,
        "questions": [
          {
            "id": "w4-sat-mc1",
            "type": "choice",
            "question": "Paper cutting is one of China's oldest ___ arts.",
            "options": [
              "folk",
              "fool",
              "full",
              "fall"
            ],
            "answer": 0,
            "explanation_cn": "folk art 民间艺术，注意 folk 不是 fool（傻瓜）。"
          },
          {
            "id": "w4-sat-mc2",
            "type": "choice",
            "question": "Artists can make wonderful pictures ___ red paper.",
            "options": [
              "with",
              "in",
              "at",
              "on"
            ],
            "answer": 0,
            "explanation_cn": "「用红纸」做，工具用 with。"
          },
          {
            "id": "w4-sat-mc3",
            "type": "choice",
            "question": "People put paper cuttings ___ windows during the festival.",
            "options": [
              "on",
              "in",
              "at",
              "under"
            ],
            "answer": 0,
            "explanation_cn": "贴「在窗上」用 on windows。"
          },
          {
            "id": "w4-sat-mc4",
            "type": "choice",
            "question": "Red ___ good luck in Chinese culture.",
            "options": [
              "means",
              "mean",
              "meaning",
              "meant"
            ],
            "answer": 0,
            "explanation_cn": "主语 red（红色）三单，用 means。"
          }
        ]
      }
    ]
  },
  {
    "day_cn": "周日",
    "day_en": "Sunday",
    "is_speaking_day": false,
    "total_duration": 20,
    "theme_cn": "阅读理解 + 高频词汇 + 完形填空",
    "modules": [
      {
        "id": "w4-sun-vocab",
        "name_cn": "高频词汇",
        "type": "vocabulary_game",
        "duration": 5,
        "words": [
          {
            "word": "sight",
            "phonetic": "/saɪt/",
            "meaning": "视力",
            "emoji": "👁️",
            "example_en": "The illness took away her sight.",
            "example_cn": "疾病夺走了她的视力。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "👁️",
                  "⭐",
                  "🤫",
                  "🤒"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🤒",
                  "⭐",
                  "👁️",
                  "🤫"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "sight 是什么意思？（1/2）",
                "options": [
                  "安静的",
                  "疾病",
                  "视力",
                  "勇气"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "sight 是什么意思？（2/2）",
                "options": [
                  "视力",
                  "勇气",
                  "安静的",
                  "疾病"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: s__ht",
                "answer": "ig"
              }
            ],
            "letters": [
              "s",
              "i",
              "g",
              "h",
              "t"
            ],
            "syllables": [
              "sight"
            ],
            "hint_cn": "用眼睛看东西的能力"
          },
          {
            "word": "silent",
            "phonetic": "/ˈsaɪlənt/",
            "meaning": "寂静的；沉默的",
            "emoji": "🤫",
            "example_en": "The room was silent.",
            "example_cn": "房间里一片寂静。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🤫",
                  "⭐",
                  "🎓",
                  "🎲"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🎲",
                  "⭐",
                  "🤫",
                  "🎓"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "silent 是什么意思？（1/2）",
                "options": [
                  "大学",
                  "视力",
                  "寂静的；沉默的",
                  "疾病"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "silent 是什么意思？（2/2）",
                "options": [
                  "寂静的；沉默的",
                  "疾病",
                  "大学",
                  "视力"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: si__nt",
                "answer": "le"
              }
            ],
            "letters": [
              "s",
              "i",
              "l",
              "e",
              "n",
              "t"
            ],
            "syllables": [
              "si",
              "lent"
            ],
            "hint_cn": "一点点声音都没有"
          },
          {
            "word": "courage",
            "phonetic": "/ˈkʌrɪdʒ/",
            "meaning": "勇气",
            "emoji": "🦁",
            "example_en": "She had the courage to try again.",
            "example_cn": "她有勇气再试一次。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🦁",
                  "⭐",
                  "👁️",
                  "☂️"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "☂️",
                  "⭐",
                  "🦁",
                  "👁️"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "courage 是什么意思？（1/2）",
                "options": [
                  "视力",
                  "寂静的",
                  "勇气",
                  "大学"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "courage 是什么意思？（2/2）",
                "options": [
                  "勇气",
                  "大学",
                  "视力",
                  "寂静的"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: cou__ge",
                "answer": "ra"
              }
            ],
            "letters": [
              "c",
              "o",
              "u",
              "r",
              "a",
              "g",
              "e"
            ],
            "syllables": [
              "cour",
              "age"
            ],
            "hint_cn": "心里有点怕，但还是敢去做"
          },
          {
            "word": "university",
            "phonetic": "/ˌjuːnɪˈvɜːsəti/",
            "meaning": "大学",
            "emoji": "🎓",
            "example_en": "She went to university at eighteen.",
            "example_cn": "她十八岁上了大学。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🎓",
                  "⭐",
                  "🤫",
                  "🚗"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🚗",
                  "⭐",
                  "🎓",
                  "🤫"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "university 是什么意思？（1/2）",
                "options": [
                  "勇气",
                  "寂静的",
                  "大学",
                  "疾病"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "university 是什么意思？（2/2）",
                "options": [
                  "大学",
                  "疾病",
                  "勇气",
                  "寂静的"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: univer__ty",
                "answer": "si"
              }
            ],
            "letters": [
              "u",
              "n",
              "i",
              "v",
              "e",
              "r",
              "s",
              "i",
              "t",
              "y"
            ],
            "syllables": [
              "u",
              "ni",
              "ver",
              "si",
              "ty"
            ],
            "hint_cn": "读完中学以后去读书的地方"
          },
          {
            "word": "disease",
            "phonetic": "/dɪˈziːz/",
            "meaning": "疾病",
            "emoji": "🤒",
            "example_en": "Washing hands helps stop disease.",
            "example_cn": "洗手有助于预防疾病。",
            "stages": [
              {
                "type": "learn",
                "instruction": "看图学单词"
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（1/2）",
                "options": [
                  "🤒",
                  "⭐",
                  "🎓",
                  "🦁"
                ],
                "answer": 0
              },
              {
                "type": "image_choice",
                "prompt": "听发音，选图片（2/2）",
                "options": [
                  "🦁",
                  "⭐",
                  "🤒",
                  "🎓"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "disease 是什么意思？（1/2）",
                "options": [
                  "大学",
                  "视力",
                  "疾病",
                  "勇气"
                ],
                "answer": 2
              },
              {
                "type": "meaning_choice",
                "prompt": "disease 是什么意思？（2/2）",
                "options": [
                  "疾病",
                  "勇气",
                  "大学",
                  "视力"
                ],
                "answer": 0
              },
              {
                "type": "letter_read",
                "prompt": "跟读字母（每个字母读两遍）"
              },
              {
                "type": "syllable_blend",
                "prompt": "拼合音标（每个音节读两遍）"
              },
              {
                "type": "spell_fill",
                "prompt": "补全拼写: dis__se",
                "answer": "ea"
              }
            ],
            "letters": [
              "d",
              "i",
              "s",
              "e",
              "a",
              "s",
              "e"
            ],
            "syllables": [
              "di",
              "ease"
            ],
            "hint_cn": "让人生病、身体不舒服的东西"
          }
        ]
      },
      {
        "id": "w4-sun-cloze",
        "name_cn": "完形填空",
        "type": "cloze",
        "duration": 10,
        "passage": "Chinese characters are one of the oldest writing systems in the world. People wrote on oracle bones more than 3000 years 1___. In old times, characters looked like the things they stood 2___. For example, the character for \"mountain\" looked like three 3___, and \"sun\" was a circle with a dot. Today, Chinese people write with pens and 4___, but the old shapes are still easy to see. There are more than 50000 characters in all, 5___ people only use a few thousand in daily life. Chinese characters carry the history of 5000 years, and they will keep 6___ for the next 5000 years.",
        "questions": [
          {
            "id": "w4-sun-cz1",
            "type": "choice",
            "question": "1___",
            "options": [
              "ago",
              "before",
              "later",
              "after"
            ],
            "answer": 0,
            "explanation_cn": "「三千多年前」，时间 + ago。"
          },
          {
            "id": "w4-sun-cz2",
            "type": "choice",
            "question": "2___",
            "options": [
              "for",
              "at",
              "up",
              "with"
            ],
            "answer": 0,
            "explanation_cn": "stand for：代表，固定短语。"
          },
          {
            "id": "w4-sun-cz3",
            "type": "choice",
            "question": "3___",
            "options": [
              "peaks",
              "peak",
              "peaks'",
              "the peaks"
            ],
            "answer": 0,
            "explanation_cn": "「山」字像三个山峰，three peaks 复数。"
          },
          {
            "id": "w4-sun-cz4",
            "type": "choice",
            "question": "4___",
            "options": [
              "keyboards",
              "keyboard's",
              "keyboard",
              "a keyboard"
            ],
            "answer": 0,
            "explanation_cn": "pens and keyboards：笔和键盘，并列复数。"
          },
          {
            "id": "w4-sun-cz5",
            "type": "choice",
            "question": "5___",
            "options": [
              "but",
              "and",
              "so",
              "or"
            ],
            "answer": 0,
            "explanation_cn": "「有五万多字，但日常只用到几千个」，but 转折。"
          },
          {
            "id": "w4-sun-cz6",
            "type": "choice",
            "question": "6___",
            "options": [
              "growing",
              "grow",
              "grows",
              "grew"
            ],
            "answer": 0,
            "explanation_cn": "keep doing sth：keep growing 继续生长。"
          }
        ]
      },
      {
        "id": "w4-sun-listening",
        "name_cn": "听力练习",
        "type": "listening",
        "duration": 5,
        "questions": [
          {
            "id": "w4-sun-ls1",
            "type": "choice",
            "question": "Which sentence do you hear?",
            "audio_text": "People wrote on oracle bones more than 3000 years ago.",
            "options": [
              "People wrote on oracle bones more than 3000 years ago.",
              "People wrote on paper more than 3000 years ago.",
              "People wrote on oracle bones more than 300 years ago.",
              "People draw on oracle bones more than 3000 years ago."
            ],
            "answer": 0,
            "explanation_cn": "oracle bones（甲骨），时间 3000 多年前。"
          },
          {
            "id": "w4-sun-ls2",
            "type": "choice",
            "question": "Which sentence do you hear?",
            "audio_text": "There are more than 50000 characters in all.",
            "options": [
              "There are more than 50000 characters in all.",
              "There are more than 5000 characters in all.",
              "There are more than 50000 words in all.",
              "There were more than 50000 characters in all."
            ],
            "answer": 0,
            "explanation_cn": "数字 50000（五万），in all（总共）。"
          },
          {
            "id": "w4-sun-ls3",
            "type": "choice",
            "question": "Which sentence do you hear?",
            "audio_text": "The character for mountain looked like three peaks.",
            "options": [
              "The character for mountain looked like three peaks.",
              "The character for water looked like three peaks.",
              "The character for mountain looks like three lines.",
              "The word for mountain looked like three peaks."
            ],
            "answer": 0,
            "explanation_cn": "「山」字像三个山峰，looked like（过去像）。"
          },
          {
            "id": "w4-sun-ls4",
            "type": "choice",
            "question": "Which sentence do you hear?",
            "audio_text": "Calligraphy is the art of writing characters.",
            "options": [
              "Calligraphy is the art of writing characters.",
              "Calligraphy is the game of writing characters.",
              "Calligraphy is the art of drawing pictures.",
              "Photography is the art of writing characters."
            ],
            "answer": 0,
            "explanation_cn": "calligraphy（书法）是写字的艺术，不是游戏或画画。"
          },
          {
            "id": "w4-sun-ls5",
            "type": "choice",
            "question": "Which sentence do you hear?",
            "audio_text": "With a brush and ink, the characters can dance on the paper.",
            "options": [
              "With a brush and ink, the characters can dance on the paper.",
              "With a pen and ink, the characters can dance on the paper.",
              "With a brush and ink, the children can dance on the paper.",
              "With a brush and ink, the characters can dance on the wall."
            ],
            "answer": 0,
            "explanation_cn": "工具是 brush and ink（毛笔和墨），地点 on the paper。"
          }
        ]
      }
    ]
  }
];

// ===== v157：WEEK5（2026-10-26 起）======================================
// 由 tools/apply-v157-week5.js 生成：W4 骨架 + 砍短的文章 + 全新周五写作。
// 家长红线：跟读句子要短（阅读每句 ≤14 词、完形 ≤13 词），难度不再逐周爬坡。
const WEEK5 = [{"day_cn":"周一","day_en":"Monday","is_speaking_day":true,"total_duration":50,"theme_cn":"AI口语 + 高频词汇 + 阅读理解","modules":[{"id":"w5-mon-speaking","name_cn":"AI口语练习","type":"speaking","duration":30,"questions":[{"id":"w5-mon-sp1","sentence":"What would you do if you won a big prize?","sentence_cn":"如果你赢得大奖，你会做什么？","options":["If I won a big prize, I would travel around the world.","If I will win a prize, I am happy.","I won a prize last year.","Prizes are for children."],"answer":0,"pronunciation_tips":"虚拟语气 would /wʊd/ 不要读成 will，won /wʌn/ 和 one 同音","explanation_cn":"对将来的假设用虚拟语气：If I won..., I would...。从句用过去式，主句用 would + 动词原形。B 时态搭配错误。","explanation_en":"For an imagined future, use the second conditional: 'If I won..., I would...'. The if-clause uses the past form and the main clause uses 'would + base verb'. B mixes the tenses wrongly.","answer_cn_hint":"这是假设句，答句要用 If … I would … 说出你会做的事。","options_cn":["如果我赢了大奖，我会环游世界。","如果我将会得奖，我很开心。","我去年得过一次奖。","奖品是给小朋友的。"]},{"id":"w5-mon-sp2","sentence":"Do you think students should wear uniforms?","sentence_cn":"你认为学生应该穿校服吗？","options":["Yes, I think uniforms make us look neat.","Yes, I am wearing a uniform now.","Uniforms are made of cotton.","My uniform is too big for me."],"answer":0,"pronunciation_tips":"uniform /ˈjuːnɪfɔːm/ 注意 u 读 /juː/，should 词尾 d 不发音","explanation_cn":"问观点，回答要给出看法和理由。A 正确（neat 整洁的）；B 说的是正在穿；C、D 答非所问。","explanation_en":"The question asks for an opinion, so give a view with a reason. A does ('neat' means tidy); B says what you are wearing now; C and D do not answer.","answer_cn_hint":"这是在问你的看法，答句要先说 Yes/No 或者 I think…，再说一句理由。","options_cn":["是的，我认为校服让我们看起来整洁。","是的，我现在穿着校服。","校服是棉花做的。","我的校服对我来说太大了。"]},{"id":"w5-mon-sp3","sentence":"What is the most useful invention in your life?","sentence_cn":"你生活中最有用的发明是什么？","options":["I think the most useful invention is the mobile phone.","I invented a paper plane yesterday.","Inventions are interesting.","My phone is new."],"answer":0,"pronunciation_tips":"invention /ɪnˈvenʃn/ 注意重音在第二音节，most useful 连读","explanation_cn":"A 用最高级 the most useful 回答最有用，正确。B 说的是自己发明东西；C、D 答非所问。","explanation_en":"A answers with the superlative 'the most useful'; B talks about making something yourself; C and D do not answer.","answer_cn_hint":"它在问「哪个发明」，答句要说出一样东西，比如手机、电灯。","options_cn":["我认为最有用的发明是手机。","我昨天发明了一架纸飞机。","发明很有趣。","我的手机是新的。"]},{"id":"w5-mon-sp4","sentence":"How do you protect the environment at home?","sentence_cn":"你在家怎么保护环境？","options":["We sort the rubbish and save water at home.","The environment is very important.","My home is near a park.","There is a lot of pollution outside."],"answer":0,"pronunciation_tips":"environment /ɪnˈvaɪrənmənt/ 音节多，注意中间 /raɪn/，sort /sɔːt/","explanation_cn":"how 问方法，A 说出具体做法（垃圾分类、节约用水），正确。B 是观点；C、D 答非所问。","explanation_en":"'How' asks for a way or method. A gives concrete actions (sorting rubbish, saving water); B is an opinion; C and D do not answer.","answer_cn_hint":"它在问「怎么保护环境」，答句要说出具体做法，比如垃圾分类、节约用水。","options_cn":["我们在家给垃圾分类，还节约用水。","环境非常重要。","我家在一个公园附近。","外面污染很严重。"]},{"id":"w5-mon-sp5","sentence":"Which subject do you find the most difficult?","sentence_cn":"你觉得哪门科目最难？","options":["Maths. But I am getting better at it.","I find my maths book on the desk.","Maths is my first class today.","I like all the teachers."],"answer":0,"pronunciation_tips":"difficult /ˈdɪfɪkəlt/ 注意中间的 k 音，maths 词尾 ths 咬舌","explanation_cn":"A 说出科目并补充自己在进步，正确。B find 在这里是发现的意思被误解为找到；C、D 答非所问。","explanation_en":"A names the subject and adds progress; B misunderstands 'find' (here it means to think something is hard, not to locate); C and D do not answer.","answer_cn_hint":"Which 是在几门科目里选一门，答句要说出科目名，再加上一句感受。","options_cn":["数学。不过我在进步。","我在书桌上找到了我的数学书。","数学是我今天的第一节课。","我喜欢所有的老师。"]}]},{"id":"w5-mon-vocab","name_cn":"高频词汇","type":"vocabulary_game","duration":5,"words":[{"word":"invent","phonetic":"/ɪnˈvent/","meaning":"发明","emoji":"💡","example_en":"Who invented the telephone?","example_cn":"谁发明了电话？","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["💡","⭐","🔬","♻️"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["♻️","⭐","💡","🔬"],"answer":2},{"type":"meaning_choice","prompt":"invent 是什么意思？（1/2）","options":["实验","回收利用","发明","污染"],"answer":2},{"type":"meaning_choice","prompt":"invent 是什么意思？（2/2）","options":["发明","污染","实验","回收利用"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: in__nt","answer":"ve"}],"letters":["i","n","v","e","n","t"],"syllables":["in","vent"],"hint_cn":"想出一个新东西，以前从来没有过"},{"word":"experiment","phonetic":"/ɪkˈsperɪmənt/","meaning":"实验","emoji":"🔬","example_en":"We did an experiment in class.","example_cn":"我们在课堂上做了一个实验。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🔬","⭐","💡","⚡"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["⚡","⭐","🔬","💡"],"answer":2},{"type":"meaning_choice","prompt":"experiment 是什么意思？（1/2）","options":["发明","能量","实验","回收利用"],"answer":2},{"type":"meaning_choice","prompt":"experiment 是什么意思？（2/2）","options":["实验","回收利用","发明","能量"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: expe__ment","answer":"ri"}],"letters":["e","x","p","e","r","i","m","e","n","t"],"syllables":["ex","pe","ri","ment"],"hint_cn":"动手试一试，看看会发生什么"},{"word":"recycle","phonetic":"/ˌriːˈsaɪkl/","meaning":"回收利用","emoji":"♻️","example_en":"Please recycle the plastic bottles.","example_cn":"请回收塑料瓶。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["♻️","⭐","🏭","🎲"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🎲","⭐","♻️","🏭"],"answer":2},{"type":"meaning_choice","prompt":"recycle 是什么意思？（1/2）","options":["污染","实验","回收利用","发明"],"answer":2},{"type":"meaning_choice","prompt":"recycle 是什么意思？（2/2）","options":["回收利用","发明","污染","实验"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: rec__cle","answer":"y"}],"letters":["r","e","c","y","c","l","e"],"syllables":["re","cy","cle"],"hint_cn":"用过的瓶子纸箱送回去，重新做成新东西"},{"word":"pollution","phonetic":"/pəˈluːʃn/","meaning":"污染","emoji":"🏭","example_en":"Air pollution is bad for our health.","example_cn":"空气污染有害健康。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🏭","⭐","🔬","☂️"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["☂️","⭐","🏭","🔬"],"answer":2},{"type":"meaning_choice","prompt":"pollution 是什么意思？（1/2）","options":["回收利用","实验","污染","能量"],"answer":2},{"type":"meaning_choice","prompt":"pollution 是什么意思？（2/2）","options":["污染","能量","回收利用","实验"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: pol__tion","answer":"lu"}],"letters":["p","o","l","l","u","t","i","o","n"],"syllables":["po","llu","tion"],"hint_cn":"水变黑了、天变灰了，就是因为这个"},{"word":"energy","phonetic":"/ˈenədʒi/","meaning":"能量；能源","emoji":"⚡","example_en":"The sun gives us energy.","example_cn":"太阳给我们能量。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["⚡","⭐","💡","🎸"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🎸","⭐","⚡","💡"],"answer":2},{"type":"meaning_choice","prompt":"energy 是什么意思？（1/2）","options":["发明","污染","能量；能源","实验"],"answer":2},{"type":"meaning_choice","prompt":"energy 是什么意思？（2/2）","options":["能量；能源","实验","发明","污染"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: en__gy","answer":"er"}],"letters":["e","n","e","r","g","y"],"syllables":["en","er","gy"],"hint_cn":"让灯亮起来、让车跑起来的“力气”"}]},{"id":"w5-mon-reading","name_cn":"阅读理解","type":"reading","duration":10,"passage":"The Palace Museum, or the Forbidden City, stands in the heart of Beijing. Emperors of the Ming and Qing dynasties lived there for almost 500 years. The palace has about 9000 rooms. Its buildings are made of wood, without a single nail. Red walls and golden roofs shine under the blue sky. Over seventeen million people visit this great museum every year.","passage_cn":"故宫博物院，又叫紫禁城，坐落在北京市中心。明清两代的皇帝在这里生活了近五百年。故宫有大约九千间房。建筑全部用木头建成，不用一根钉子。红墙金瓦在蓝天下闪闪发光。每年有一千七百多万人来参观这座伟大的博物馆。","questions":[{"id":"w5-mon-rd1","type":"choice","question":"What do people also call the Forbidden City?","options":["The Palace Museum","The Summer Palace","The Great Wall","Tian'anmen Square"],"answer":0,"explanation_cn":"第一句：also known as the Palace Museum（又叫故宫博物院）。"},{"id":"w5-mon-rd3","type":"choice","question":"How many years did emperors live there?","options":["For almost 500 years","For almost 5000 years","For almost 50 years","For almost 15 years"],"answer":0,"explanation_cn":"近五百年（almost 500 years）。"},{"id":"w5-mon-rd5","type":"choice","question":"What are the palace buildings made of?","options":["Wood without a single nail","Stone and iron","Glass and steel","Paper and bamboo"],"answer":0,"explanation_cn":"全木结构，不用一根钉子。"},{"id":"w5-mon-rd10","type":"choice","question":"The best title for this passage about the old palace is ___.","options":["The Palace Museum, Old and New","Snow in Beijing","How to Build a Palace","Emperors' Food"],"answer":0,"explanation_cn":"全文介绍故宫的历史与今天的新面貌。"}]},{"id":"w5-mon-mc","name_cn":"单项选择","type":"multiple_choice","duration":5,"questions":[{"id":"w5-mon-mc1","type":"choice","question":"The Palace Museum ___ in the heart of Beijing.","options":["stands","stand","standing","stood"],"answer":0,"explanation_cn":"主语单数，一般现在时用 stands。"},{"id":"w5-mon-mc2","type":"choice","question":"Emperors ___ there for almost 500 years.","options":["lived","live","lives","living"],"answer":0,"explanation_cn":"for almost 500 years 过去时间段，用过去式 lived。"},{"id":"w5-mon-mc3","type":"choice","question":"The buildings are made ___ wood without a single nail.","options":["of","from","in","with"],"answer":0,"explanation_cn":"be made of 用原材料（看得出原料）用 of。"},{"id":"w5-mon-mc4","type":"choice","question":"___ beautiful the red walls are!","options":["How","What","Where","When"],"answer":0,"explanation_cn":"How + 形容词：How beautiful…!"}]}]},{"day_cn":"周二","day_en":"Tuesday","is_speaking_day":false,"total_duration":30,"theme_cn":"阅读理解 + 语法练习 + 单项选择","modules":[{"id":"w5-tue-reading","name_cn":"阅读理解","type":"reading","duration":10,"passage":"Chang'e is the name of China's moon exploration programme. It comes from a goddess in an old Chinese story. In 2020, Chang'e-5 flew to the moon and brought soil back to the earth. In 2024, Chang'e-6 brought back soil from the far side of the moon. The soil helps scientists learn how the moon was born. Maybe Chinese astronauts will walk on the moon one day.","passage_cn":"「嫦娥」是中国探月工程的名字。它来自古代神话里的仙女。2020年，嫦娥五号飞向月球，把土壤带回了地球。2024年，嫦娥六号带回了月球背面的土壤。月壤帮助科学家研究月球是怎样诞生的。也许有一天，中国航天员会踏上月球。","questions":[{"id":"w5-tue-rd1","type":"choice","question":"What is the name Chang'e taken from?","options":["A goddess in an old Chinese story","A famous scientist","A mountain in China","An old song"],"answer":0,"explanation_cn":"名字取自古代神话中的仙女。"},{"id":"w5-tue-rd2","type":"choice","question":"What did Chang'e-5 bring home in 2020?","options":["It brought moon soil back to the earth.","It planted trees on the moon.","It found water on Mars.","It took tourists to space."],"answer":0,"explanation_cn":"嫦娥五号采集月壤并带回地球。"},{"id":"w5-tue-rd4","type":"choice","question":"What was amazing about Chang'e-6?","options":["It brought back soil from the far side of the moon.","It carried astronauts.","It stayed on the moon for years.","It flew to Mars."],"answer":0,"explanation_cn":"嫦娥六号带回了月球背面的土壤。"},{"id":"w5-tue-rd10","type":"choice","question":"The best title for this passage about going to the moon is ___.","options":["Chang'e: China's Moon Journey","Stories of Goddesses","Life on the Moon","Rocks and Stones"],"answer":0,"explanation_cn":"全文围绕中国探月工程展开。"}]},{"id":"w5-tue-grammar","name_cn":"语法练习","type":"grammar","duration":10,"questions":[{"id":"w5-tue-gr1","type":"choice","question":"The programme ___ in 2004, and it has grown fast.","options":["started","starts","starting","start"],"answer":0,"explanation_cn":"in 2004 过去时间，用过去式 started。"},{"id":"w5-tue-gr2","type":"choice","question":"Moon soil is different ___ the soil on the earth.","options":["from","with","at","of"],"answer":0,"explanation_cn":"be different from…：与…不同。"},{"id":"w5-tue-gr3","type":"choice","question":"The robot car can work ___ nobody is there.","options":["when","because","so","but"],"answer":0,"explanation_cn":"「在没有人时」也能工作，when。"},{"id":"w5-tue-gr4","type":"choice","question":"It took the scientists years ___ the mission.","options":["to prepare","prepare","preparing","prepared"],"answer":0,"explanation_cn":"It takes sb time to do sth：花多年准备。"},{"id":"w5-tue-gr5","type":"choice","question":"The moon is about 380000 kilometres ___ from the earth.","options":["away","far","long","away from"],"answer":0,"explanation_cn":"数字 + away：三十八万公里之远。"},{"id":"w5-tue-gr6","type":"choice","question":"Neither the soil ___ the photos can tell us everything.","options":["nor","or","either","and"],"answer":0,"explanation_cn":"neither…nor…：土壤和照片都不能告诉我们全部。"}]},{"id":"w5-tue-choice","name_cn":"单项选择","type":"multiple_choice","duration":10,"questions":[{"id":"w5-tue-mc1","type":"choice","question":"The programme ___ its name from an old story.","options":["took","takes","take","taking"],"answer":0,"explanation_cn":"讲述已完成的事实用过去式 took。"},{"id":"w5-tue-mc2","type":"choice","question":"Chang'e-5 ___ the moon in 2020.","options":["reached","reaches","reaching","reach"],"answer":0,"explanation_cn":"in 2020 过去时间，用过去式 reached。"},{"id":"w5-tue-mc3","type":"choice","question":"It was the first time that any country ___ moon rocks home in forty years.","options":["had brought","brought","has brought","brings"],"answer":0,"explanation_cn":"It was the first time that + 过去完成时：had brought。"},{"id":"w5-tue-mc4","type":"choice","question":"The far side is the side we ___ never see from the earth.","options":["can","cans","may be","are"],"answer":0,"explanation_cn":"can 后面用动词原形 see。"},{"id":"w5-tue-mc5","type":"choice","question":"Scientists study the soil ___ how the moon was born.","options":["to learn","learn","learning","learned"],"answer":0,"explanation_cn":"目的状语用 to learn。"},{"id":"w5-tue-mc6","type":"choice","question":"A small robot car ___ on the moon and took photos.","options":["drove","drives","driving","driven"],"answer":0,"explanation_cn":"and 并列过去动作，drove（drive 的过去式）。"},{"id":"w5-tue-mc7","type":"choice","question":"Chinese astronauts ___ walk on the moon one day.","options":["may","mays","may be","maybe"],"answer":0,"explanation_cn":"may + 动词原形：may walk。maybe 是副词，不能加动词。"},{"id":"w5-tue-mc8","type":"choice","question":"The moon travels ___ the earth.","options":["around","round of","around of","to around"],"answer":0,"explanation_cn":"月球绕着地球转：travels around the earth。"}]}]},{"day_cn":"周三","day_en":"Wednesday","is_speaking_day":true,"total_duration":50,"theme_cn":"AI口语 + 高频词汇 + 阅读理解","modules":[{"id":"w5-wed-speaking","name_cn":"AI口语练习","type":"speaking","duration":30,"questions":[{"id":"w5-wed-sp1","sentence":"What would you like to do after you finish school?","sentence_cn":"毕业后你想做什么？","options":["I would like to study medicine at university.","I would like to finished my homework.","I finished school last year.","School is interesting."],"answer":0,"pronunciation_tips":"would like to 中 would 弱读 /wəd/，medicine /ˈmedsn/ 英式可读两音节","explanation_cn":"would like to + 动词原形 意为想要做。A 正确；B would like to 后面接了过去式，错误；C、D 答非所问。","explanation_en":"'Would like to + base verb' means to want to do. A is correct; B wrongly uses the past form after 'to'; C and D do not answer.","answer_cn_hint":"它在问「毕业后想做什么」（将来的打算），答句要用 would like to / want to 加动词。","options_cn":["我想在大学学医。","我想完成了我的作业。","我去年毕业了。","学校很有趣。"]},{"id":"w5-wed-sp2","sentence":"Tell me about a person you admire.","sentence_cn":"说说你敬佩的一个人。","options":["I admire my PE teacher because he never gives up.","I admire him to run fast.","My PE teacher teaches maths too.","I gave him my book."],"answer":0,"pronunciation_tips":"admire /ədˈmaɪə/ 重音在第二音节，gives up 连读","explanation_cn":"A 说出人并给出敬佩的原因（从不放弃），完整。B admire 后面搭配错误；C 只是事实；D 答非所问。","explanation_en":"A names the person and gives the reason ('never gives up'); B uses a wrong pattern after 'admire'; C is just a fact; D does not answer.","answer_cn_hint":"这是请你介绍一个人，答句要说他是谁，再说你敬佩他什么。","options_cn":["我敬佩我的体育老师，因为他从不放弃。","我敬佩他跑得快。","我的体育老师也教数学。","我把书给了他。"]},{"id":"w5-wed-sp3","sentence":"What do you usually do to keep healthy?","sentence_cn":"你平时怎么保持健康？","options":["I run every morning and go to bed early.","I am very healthy.","Health is very important.","My mother cooks healthy food."],"answer":0,"pronunciation_tips":"healthy /ˈhelθi/ 注意 th 咬舌，go to bed early 连读","explanation_cn":"how 问做法，A 说出两件具体的事，正确。B 只说状态；C 是观点；D 说的是妈妈。","explanation_en":"'What do you do' asks for actions. A gives two concrete habits; B states a fact about yourself; C is an opinion; D is about mother.","answer_cn_hint":"它在问「怎么保持健康」，答句要说出具体做法，比如跑步、早睡。","options_cn":["我每天早上跑步，而且睡得早。","我很健康。","健康非常重要。","我妈妈做的饭很健康。"]},{"id":"w5-wed-sp4","sentence":"If you could have one superpower, what would it be?","sentence_cn":"如果你能拥有一种超能力，会是什么？","options":["I would like to fly, so I could see the whole world.","I will have a superpower next year.","Superpowers are not real things.","I can run very fast."],"answer":0,"pronunciation_tips":"superpower /ˈsuːpəpaʊə/ 复合词重音在前，could /kʊd/ 不要读成 /kʌd/","explanation_cn":"could 开头的虚拟问句，回答用 would。A 正确且补充了理由；B 用了 will，时态不对；C、D 答非所问。","explanation_en":"An imagined situation with 'could' is answered with 'would'. A is correct and adds a reason; B wrongly uses 'will'; C and D do not answer.","answer_cn_hint":"这是假设句，答句要用 I would like to … 说出你想要的超能力，最好再说为什么。","options_cn":["我想飞，这样就能看到整个世界。","我明年会有超能力。","超能力不是真实的东西。","我能跑得很快。"]},{"id":"w5-wed-sp5","sentence":"What was the best trip you have ever taken?","sentence_cn":"你去过最好的一次旅行是什么？","options":["The best trip was to Xi'an with my class.","I will take a trip this summer.","Trips are always tiring.","I take the bus to school."],"answer":0,"pronunciation_tips":"have ever taken 注意 taken /ˈteɪkən/ 是 take 的过去分词，Xi'an 读作 /ʃiːˈæn/","explanation_cn":"have ever taken 是完成时，A 回答了最好的一次经历，正确。B 是将来；C 是评价；D 是日常通勤不是旅行。","explanation_en":"A answers with the best trip experience; B is future; C is an opinion; D describes a daily commute, not a trip.","answer_cn_hint":"它在问「最好的一次旅行」，答句要说出去了哪里。","options_cn":["最好的一次旅行是和同学去西安。","今年夏天我要去旅行。","旅行总是很累。","我坐公交车上学。"]}]},{"id":"w5-wed-vocab","name_cn":"高频词汇","type":"vocabulary_game","duration":5,"words":[{"word":"soldier","phonetic":"/ˈsəʊldʒə/","meaning":"士兵","emoji":"🪖","example_en":"The soldiers stood on the wall.","example_cn":"士兵们站在城墙上。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🪖","⭐","🏯","🧵"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🧵","⭐","🪖","🏯"],"answer":2},{"type":"meaning_choice","prompt":"soldier 是什么意思？（1/2）","options":["宫殿","丝绸","士兵","贸易"],"answer":2},{"type":"meaning_choice","prompt":"soldier 是什么意思？（2/2）","options":["士兵","贸易","宫殿","丝绸"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: sol__er","answer":"di"}],"letters":["s","o","l","d","i","e","r"],"syllables":["sol","dier"],"hint_cn":"穿军装、保卫国家的人"},{"word":"palace","phonetic":"/ˈpæləs/","meaning":"宫殿","emoji":"🏯","example_en":"The palace has a long history.","example_cn":"这座宫殿历史悠久。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🏯","⭐","🪖","🚢"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🚢","⭐","🏯","🪖"],"answer":2},{"type":"meaning_choice","prompt":"palace 是什么意思？（1/2）","options":["士兵","奇迹","宫殿","贸易"],"answer":2},{"type":"meaning_choice","prompt":"palace 是什么意思？（2/2）","options":["宫殿","贸易","士兵","奇迹"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: pal__e","answer":"ac"}],"letters":["p","a","l","a","c","e"],"syllables":["pal","ace"],"hint_cn":"古代国王住的那种大房子"},{"word":"silk","phonetic":"/sɪlk/","meaning":"丝绸","emoji":"🧵","example_en":"This scarf is made of silk.","example_cn":"这条围巾是丝绸做的。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🧵","⭐","🚗","🗻"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🗻","⭐","🧵","🚗"],"answer":2},{"type":"meaning_choice","prompt":"silk 是什么意思？（1/2）","options":["宫殿","贸易","丝绸","士兵"],"answer":2},{"type":"meaning_choice","prompt":"silk 是什么意思？（2/2）","options":["丝绸","士兵","宫殿","贸易"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: s__lk","answer":"i"}],"letters":["s","i","l","k"],"syllables":["silk"],"hint_cn":"摸起来滑滑的、亮亮的布"},{"word":"trade","phonetic":"/treɪd/","meaning":"贸易；买卖","emoji":"🚢","example_en":"Ships carried goods for trade.","example_cn":"轮船运送货物做贸易。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🚢","⭐","🧵","☂️"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["☂️","⭐","🚢","🧵"],"answer":2},{"type":"meaning_choice","prompt":"trade 是什么意思？（1/2）","options":["丝绸","宫殿","贸易；买卖","奇迹"],"answer":2},{"type":"meaning_choice","prompt":"trade 是什么意思？（2/2）","options":["贸易；买卖","奇迹","丝绸","宫殿"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: tr__e","answer":"ad"}],"letters":["t","r","a","d","e"],"syllables":["trade"],"hint_cn":"你有我需要的，我有你需要的，换一换"},{"word":"wonder","phonetic":"/ˈwʌndə/","meaning":"奇迹；奇观","emoji":"🗿","example_en":"The Great Wall is a wonder of the world.","example_cn":"长城是世界奇迹之一。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🗿","⭐","🚢","🎲"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🎲","⭐","🗿","🚢"],"answer":2},{"type":"meaning_choice","prompt":"wonder 是什么意思？（1/2）","options":["贸易","丝绸","奇迹；奇观","宫殿"],"answer":2},{"type":"meaning_choice","prompt":"wonder 是什么意思？（2/2）","options":["奇迹；奇观","宫殿","贸易","丝绸"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: wo__er","answer":"nd"}],"letters":["w","o","n","d","e","r"],"syllables":["won","der"],"hint_cn":"看到会“哇”一声的东西，比如长城"}]},{"id":"w5-wed-reading","name_cn":"阅读理解","type":"reading","duration":10,"passage":"C919 is China's first big passenger plane. The letter C stands for China. It can carry about 160 passengers. It can fly over five thousand kilometres without stopping. Its first passenger flight was in May 2023, from Shanghai to Beijing. China's own big plane is flying higher and higher.","passage_cn":"C919是中国自主制造的第一架大型客机。字母C代表中国。它可以载约160名乘客。它不休息能飞五千多公里。它的首次商业飞行在2023年5月，从上海到北京。中国自己的大飞机正飞得越来越高。","questions":[{"id":"w5-wed-rd1","type":"choice","question":"What does the letter C in C919 mean?","options":["China","Chang'e","Clean","Cloud"],"answer":0,"explanation_cn":"字母 C 代表中国（China）。"},{"id":"w5-wed-rd3","type":"choice","question":"How many passengers can the plane carry?","options":["About 160","About 1600","About 16","About 60"],"answer":0,"explanation_cn":"可载约160名乘客。"},{"id":"w5-wed-rd5","type":"choice","question":"When did C919 make its first passenger flight?","options":["In May 2023","In May 2020","In March 2013","In May 2033"],"answer":0,"explanation_cn":"首次商业飞行在2023年5月。"},{"id":"w5-wed-rd10","type":"choice","question":"The best title for this passage about the big plane is ___.","options":["C919, China's Own Big Plane","How to Fly a Plane","A Trip to Shanghai","Planes in the Past"],"answer":0,"explanation_cn":"全文介绍国产大飞机C919。"}]},{"id":"w5-wed-mc","name_cn":"单项选择","type":"multiple_choice","duration":5,"questions":[{"id":"w5-wed-mc1","type":"choice","question":"C919 is China's first big passenger plane ___ by itself.","options":["made","make","makes","making"],"answer":0,"explanation_cn":"过去分词 made 作后置定语：中国自主制造的。"},{"id":"w5-wed-mc2","type":"choice","question":"The plane can carry about ___ passengers.","options":["160","1600","16","60"],"answer":0,"explanation_cn":"约160名乘客。"},{"id":"w5-wed-mc3","type":"choice","question":"It can fly over five ___ kilometres without stopping.","options":["thousand","thousands","thousand of","thousands of"],"answer":0,"explanation_cn":"数词 + thousand 单数：five thousand。"},{"id":"w5-wed-mc4","type":"choice","question":"Its first passenger flight ___ in May 2023.","options":["was","is","were","be"],"answer":0,"explanation_cn":"in May 2023 过去时间，用 was。"}]}]},{"day_cn":"周四","day_en":"Thursday","is_speaking_day":false,"total_duration":43,"theme_cn":"名词复数 + 冠词 a/an + How much/many","modules":[{"id":"w5-thu-articles","name_cn":"单项选择：a / an","type":"multiple_choice","duration":8,"questions":[{"id":"w5-thu-an1","type":"choice","question":"选出正确的一组：1. bike  2. egg  3. university","options":["a / an / a","an / a / a","a / a / an","an / an / a"],"answer":0,"explanation_cn":"bike 辅音开头用 a；egg 元音 /e/ 开头用 an；university 虽以 u 开头，但读音是 /juː/（辅音），用 a university。"},{"id":"w5-thu-an2","type":"choice","question":"选出正确的一组：1. umbrella  2. big apple  3. English teacher","options":["a / a / an","an / a / an","an / an / a","a / an / an"],"answer":1,"explanation_cn":"umbrella 元音 /ʌ/ 开头用 an；big 辅音 /b/ 用 a；English 元音 /ɪ/ 用 an。"},{"id":"w5-thu-an3","type":"choice","question":"选出正确的一组：1. old book  2. European country  3. ID card","options":["a / an / a","an / an / a","an / a / an","a / a / an"],"answer":2,"explanation_cn":"old 元音 /əʊ/ 用 an；European 读音是 /jʊə/（辅音 j 开头）用 a；ID 读 /aɪ/ 元音用 an。"},{"id":"w5-thu-an4","type":"choice","question":"选出正确的一组：1. island  2. elephant  3. insect","options":["an / an / an","a / an / an","an / a / an","a / a / an"],"answer":0,"explanation_cn":"island、elephant、insect 都是元音音素开头，全部用 an。"},{"id":"w5-thu-an5","type":"choice","question":"选出正确的一组：1. ugly dog  2. unusual experience  3. honest boy","options":["a / an / an","an / an / an","a / a / an","an / a / a"],"answer":1,"explanation_cn":"ugly、unusual 元音开头用 an；honest 的 h 不发音，读音以元音 /ɒ/ 开头，所以是 an honest boy。"}]},{"id":"w5-thu-muchmany","name_cn":"打字题：How much / How many","type":"tense","duration":10,"questions":[{"id":"w5-thu-mm1","type":"fill","question":"How ___ sweets would you like? — A lot! [填 much 或 many]","answer":"many","explanation_cn":"sweets（糖果）是可数名词复数，用 how many。a lot 说明数量很多。"},{"id":"w5-thu-mm2","type":"fill","question":"How ___ bananas do you eat in a week? — Only a few. [填 much 或 many]","answer":"many","explanation_cn":"bananas 可数，用 how many；a few 修饰可数名词：only a few bananas。"},{"id":"w5-thu-mm3","type":"fill","question":"How ___ pasta would you like? — Just a little, please. [填 much 或 many]","answer":"much","explanation_cn":"pasta（意大利面）不可数，用 how much；a little 修饰不可数名词。"},{"id":"w5-thu-mm4","type":"fill","question":"How ___ ice cream would you like? — A lot, please! [填 much 或 many]","answer":"much","explanation_cn":"ice cream 此处指冰淇淋这种食物，不可数，用 how much。"},{"id":"w5-thu-mm5","type":"fill","question":"How ___ bread have we got? — Only a little. [填 much 或 many]","answer":"much","explanation_cn":"bread（面包）不可数，用 how much；Only a little 提醒我们要再买一些。"},{"id":"w5-thu-mm6","type":"fill","question":"How ___ oranges are you going to buy? — None. [填 much 或 many]","answer":"many","explanation_cn":"oranges 可数复数，用 how many。None 表示一个都不买——没带钱！"}]},{"id":"w5-thu-plural-fill","name_cn":"打字题：写出名词复数","type":"tense","duration":18,"questions":[{"id":"w5-thu-pf1","type":"fill","question":"写出复数：foot [用键盘打出来，全部小写]","answer":"feet","explanation_cn":"不规则变化：foot → feet（脚）。同类：tooth → teeth。"},{"id":"w5-thu-pf2","type":"fill","question":"写出复数：tooth [用键盘打出来，全部小写]","answer":"teeth","explanation_cn":"不规则变化：tooth → teeth（牙齿）。oo 变 ee。"},{"id":"w5-thu-pf3","type":"fill","question":"写出复数：child [用键盘打出来，全部小写]","answer":"children","explanation_cn":"不规则变化：child → children（孩子）。"},{"id":"w5-thu-pf4","type":"fill","question":"写出复数：mouse [用键盘打出来，全部小写]","answer":"mice","explanation_cn":"不规则变化：mouse → mice（老鼠）。"},{"id":"w5-thu-pf5","type":"fill","question":"写出复数：woman [用键盘打出来，全部小写]","answer":"women","explanation_cn":"不规则变化：woman → women（女人），a 变 e。"},{"id":"w5-thu-pf6","type":"fill","question":"写出复数：knife [用键盘打出来，全部小写]","answer":"knives","explanation_cn":"f/fe 结尾变 v 加 es：knife → knives。同类：leaf, shelf。"},{"id":"w5-thu-pf7","type":"fill","question":"写出复数：leaf [用键盘打出来，全部小写]","answer":"leaves","explanation_cn":"f 结尾变 v 加 es：leaf → leaves（树叶）。"},{"id":"w5-thu-pf8","type":"fill","question":"写出复数：shelf [用键盘打出来，全部小写]","answer":"shelves","explanation_cn":"f 结尾变 v 加 es：shelf → shelves（架子）。"},{"id":"w5-thu-pf9","type":"fill","question":"写出复数：country [用键盘打出来，全部小写]","answer":"countries","explanation_cn":"辅音字母 + y 结尾，变 y 为 i 加 es：country → countries。"},{"id":"w5-thu-pf10","type":"fill","question":"写出复数：family [用键盘打出来，全部小写]","answer":"families","explanation_cn":"辅音字母 + y 结尾，变 y 为 i 加 es：family → families。"},{"id":"w5-thu-pf11","type":"fill","question":"写出复数：dish [用键盘打出来，全部小写]","answer":"dishes","explanation_cn":"s, x, ch, sh 结尾加 es：dish → dishes。"},{"id":"w5-thu-pf12","type":"fill","question":"写出复数：box [用键盘打出来，全部小写]","answer":"boxes","explanation_cn":"s, x, ch, sh 结尾加 es：box → boxes。"},{"id":"w5-thu-pf13","type":"fill","question":"写出复数：watch [用键盘打出来，全部小写]","answer":"watches","explanation_cn":"ch 结尾加 es：watch → watches。"},{"id":"w5-thu-pf14","type":"fill","question":"写出复数：sandwich [用键盘打出来，全部小写]","answer":"sandwiches","explanation_cn":"ch 结尾加 es：sandwich → sandwiches（三明治）。"}]},{"id":"w5-thu-plural-choice","name_cn":"单项选择：名词复数","type":"multiple_choice","duration":7,"questions":[{"id":"w5-thu-pm1","type":"choice","question":"选出正确的一组复数：tomato 和 photo","options":["tomatoes / photos","tomatos / photoes","tomatoes / photoes","tomatos / photos"],"answer":0,"explanation_cn":"-o 结尾有的加 es（tomatoes, heroes），photo 是 photograph 的缩略词只加 s：photos。"},{"id":"w5-thu-pm2","type":"choice","question":"选出正确的一组复数：boy 和 toy","options":["boies / toys","boys / toies","boys / toys","boies / toies"],"answer":2,"explanation_cn":"元音字母 + y 结尾直接加 s：boy → boys，toy → toys（对照 country 变 ies）。"},{"id":"w5-thu-pm3","type":"choice","question":"选出正确的一组复数：sheep 和 fish","options":["sheeps / fishs","sheep / fish","sheep / fishs","sheeps / fish"],"answer":1,"explanation_cn":"sheep 和 fish 单复数同形：one sheep, two sheep；one fish, two fish。"},{"id":"w5-thu-pm4","type":"choice","question":"选出正确的一组复数：class 和 Japanese","options":["classes / Japanese","class / Japaneses","classes / Japaneses","classs / Japanese"],"answer":0,"explanation_cn":"class 以 s 结尾加 es：classes；Japanese（日本人）单复数同形，不加 s。"},{"id":"w5-thu-pm5","type":"choice","question":"选出正确的一组复数：hero 和 fly","options":["heros / flys","heroes / flys","heros / flies","heroes / flies"],"answer":3,"explanation_cn":"hero 加 es：heroes（hero, tomato 这类加 es）；fly 辅音 + y 变 ies：flies。"}]}]},{"day_cn":"周五","day_en":"Friday","is_speaking_day":false,"total_duration":45,"theme_cn":"模板写作 + KET/PET题型 + 语法复习","modules":[{"id":"w5-fri-writing","name_cn":"写作练习","type":"writing_template","duration":15,"title":"My Healthy Life","requirement_cn":"请根据关键词提示完成作文，完成后请背诵全文。明天将进行挖空默写测试！","keywords":["do morning exercises","eat more vegetables","drink milk","go to bed early","strong and healthy"],"keywords_cn":["做早操","多吃蔬菜","喝牛奶","早点睡觉","强壮又健康"],"template":"Every morning, I {{1}} in the park. At meals, I {{2}} and seldom eat junk food. Before school, I {{3}} with bread. I never stay up late, and I {{4}} every night. Good habits make me {{5}}.","blanks":[{"id":1,"hint_cn":"做早操","hint_en":"do morning exercises","answer":"do morning exercises"},{"id":2,"hint_cn":"多吃蔬菜","hint_en":"eat more vegetables","answer":"eat more vegetables"},{"id":3,"hint_cn":"喝牛奶","hint_en":"drink milk","answer":"drink milk"},{"id":4,"hint_cn":"早点睡觉","hint_en":"go to bed early","answer":"go to bed early"},{"id":5,"hint_cn":"强壮又健康","hint_en":"strong and healthy","answer":"strong and healthy"}],"full_text":"Every morning, I do morning exercises in the park. At meals, I eat more vegetables and seldom eat junk food. Before school, I drink milk with bread. I never stay up late, and I go to bed early every night. Good habits make me strong and healthy.","full_text_cn":"每天早上，我在公园里做早操。吃饭时，我多吃蔬菜，很少吃垃圾食品。上学前，我喝牛奶，配着面包。我从不熬夜，每天晚上都早点睡觉。好习惯让我强壮又健康。","explanation_cn":"这篇作文围绕健康生活展开，用了5个关键词：1) do morning exercises 做早操；2) eat more vegetables 多吃蔬菜；3) drink milk 喝牛奶；4) go to bed early 早点睡觉；5) strong and healthy 强壮又健康。全文用一般现在时，主语是 I，动词用原形。good habits make me + 形容词，意思是「好习惯让我……」。","explanation_en":"This essay is about healthy living, using 5 keywords. Simple present tense with I. The pattern \"good habits make me + adjective\" means good habits bring you something."},{"id":"w5-fri-ket","name_cn":"KET/PET题型","type":"ket_pet","duration":10,"questions":[{"id":"w5-fri-kp1","type":"choice","question":"PET: Choose the correct answer. This is the museum ___ we visited last year.","options":["where","which","when","whose"],"answer":1,"explanation_cn":"定语从句。visit 是及物动词，缺宾语，先行词是物（museum），用 which/that。where 只能作状语（visited there 就不缺宾语了）。","explanation_en":"Relative clause: 'visited' is missing an object, and the antecedent is a thing, so 'which/that' is used. 'Where' would leave 'visited' without an object."},{"id":"w5-fri-kp2","type":"choice","question":"PET: Choose the correct answer. I ___ getting up early because I run every morning.","options":["am used to","used to","was used to","use to"],"answer":0,"explanation_cn":"be used to doing 意为习惯于做某事，to 是介词后面接动名词。used to do 意为过去常常做（现在不做了），意思不同。","explanation_en":"'Be used to doing' means to be accustomed to doing. 'Used to do' means did it in the past but not now — a different meaning."},{"id":"w5-fri-kp3","type":"fill","question":"PET: Complete the sentence. 'The box is so heavy that I can't carry it.' = The box is too heavy ___ me to carry.","answer":"for","explanation_cn":"so...that... 转换为 too...for sb to do。too heavy for me to carry 意为太重了我搬不动。注意 for 引出人。","explanation_en":"'So...that...' becomes 'too...for somebody to do'. Note: 'for' introduces the person."},{"id":"w5-fri-kp4","type":"choice","question":"PET: Choose the correct answer. I don't know ___ to deal with this problem.","options":["how","what","which","why"],"answer":0,"explanation_cn":"deal with（处理）的搭配是 how to deal with。what 常和 do with 搭配：what to do with。这两个搭配不要混。","explanation_en":"'Deal with' goes with 'how': how to deal with. 'Do with' goes with 'what'. Don't mix the two pairs."},{"id":"w5-fri-kp5","type":"choice","question":"PET: Choose the correct answer. By the end of last year, they ___ five thousand trees.","options":["planted","had planted","have planted","will plant"],"answer":1,"explanation_cn":"by the end of + 过去时间（last year），用过去完成时 had planted。表示到过去某个时间点为止已完成。","explanation_en":"'By the end of + past time' takes the past perfect: 'had planted'. It shows the action was complete before that past point."}]},{"id":"w5-fri-grammar","name_cn":"语法复习","type":"grammar","duration":20,"questions":[{"id":"w5-fri-gr18","type":"choice","question":"Look at the picture. Three ___ are on the floor.（玩具）","options":["toy","toies","toys","toyies"],"answer":2,"explanation_cn":"toy 直接加 s：toys。以「元音+y」结尾的词复数直接加 s，不变 ies。","explanation_en":"Toy ends in vowel + y, so the plural is just toys."},{"id":"w5-fri-gr19","type":"choice","question":"The painter needs two ___ .（刷子）","options":["brush","brushs","brushes","brushies"],"answer":2,"explanation_cn":"brush 以 sh 结尾，复数加 -es：brushes。s/x/ch/sh 结尾都加 -es。","explanation_en":"Brush ends in -sh, so the plural is brushes."},{"id":"w5-fri-gr20","type":"choice","question":"There are many ___ in the world.（国家）","options":["countrys","country","countryes","countries"],"answer":3,"explanation_cn":"country 是「辅音+y」结尾，变 y 为 i 加 es：countries。同类的还有 city→cities。","explanation_en":"Country: consonant + y becomes countries (y → i, add -es)."},{"id":"w5-fri-hm1","type":"fill","question":"Fill in how much or how many: ___ sweets would you like?（答句：A lot. I love them!）","answer":"how many","explanation_cn":"sweets 糖果是可数名词复数，问数量用 how many。how much 用来问不可数名词或价格。","explanation_en":"Sweets is countable, so we ask: How many sweets?"},{"id":"w5-fri-hm2","type":"fill","question":"Fill in how much or how many: ___ bananas do you eat in a week?（答句：Only a few. One or two, maybe.）","answer":"how many","explanation_cn":"bananas 香蕉可数，用 how many。答句 Only a few（只有几个）也在提示这是可数数量。","explanation_en":"Bananas are countable: How many bananas do you eat in a week?"},{"id":"w5-fri-hm3","type":"fill","question":"Fill in how much or how many: ___ pasta would you like?（答句：Just a little, please. I'm not very hungry.）","answer":"how much","explanation_cn":"pasta 意面是不可数名词，用 how much。答句 a little 也说明它不可数。","explanation_en":"Pasta is uncountable, so we ask: How much pasta?"},{"id":"w5-fri-hm4","type":"fill","question":"Fill in how much or how many: ___ ice cream would you like?（答句：A little, please. It's my favourite!）","answer":"how much","explanation_cn":"ice cream 指冰淇淋这种食物时不可数，用 how much。答句 a little 也是不可数的量。","explanation_en":"Ice cream (the food) is uncountable here: How much ice cream?"},{"id":"w5-fri-hm5","type":"fill","question":"Fill in how much or how many: ___ bread have we got?（答句：Only a little. We need to buy some.）","answer":"how much","explanation_cn":"bread 面包不可数，用 how much。要数一条一条的面包得说 a loaf of bread。","explanation_en":"Bread is uncountable: How much bread have we got?"},{"id":"w5-fri-hm6","type":"fill","question":"Fill in how much or how many: ___ oranges are you going to buy?（答句：A lot. / None. I haven't got any money.）","answer":"how many","explanation_cn":"oranges 橙子可数复数，用 how many。问价格才用 how much（How much are the oranges?）。","explanation_en":"Oranges are countable: How many oranges are you going to buy?"},{"id":"w5-fri-gm1","type":"choice","question":"___ sugar do you want?（糖）","options":["How much","How many","How often","How long"],"answer":0,"explanation_cn":"sugar 糖是不可数名词，问多少用 How much。How many 后面要跟可数名词复数。","explanation_en":"Sugar is uncountable, so we say: How much sugar do you want?"},{"id":"w5-fri-gm2","type":"choice","question":"Don't use ___ salt.（盐；别放太多盐）","options":["a lot of","a little of","many","much of"],"answer":0,"explanation_cn":"a lot of 后面直接跟名词，可数不可数都行：a lot of salt。不能说 a little of salt，要去掉 of：a little salt。","explanation_en":"We say 'a lot of salt'. 'A little of salt' is wrong — drop the of: 'a little salt'."},{"id":"w5-fri-gm3","type":"choice","question":"We've still got ___ carrots in the kitchen.（厨房里还有几根胡萝卜）","options":["a few","a little","much","a little of"],"answer":0,"explanation_cn":"carrots 可数复数，用 a few（几个）。a little 只能修饰不可数名词，much 常用于否定和疑问。","explanation_en":"Carrots are countable, so we say a few carrots."},{"id":"w5-fri-gm4","type":"choice","question":"___ fruit do you eat a day?（水果）","options":["How much","How many","How often","How old"],"answer":0,"explanation_cn":"fruit 水果通常作不可数名词，用 How much。只有说具体种类（fruits）时才可数。","explanation_en":"Fruit is usually uncountable: How much fruit do you eat a day?"},{"id":"w5-fri-gm5","type":"choice","question":"Is there ___ butter in the fridge?（冰箱里有黄油吗）","options":["any","a","some","many"],"answer":0,"explanation_cn":"疑问句和否定句里用 any：Is there any butter? some 一般用在肯定句，或表示请求邀请的问句里。","explanation_en":"In questions and negatives we use any: Is there any butter in the fridge?"},{"id":"w5-fri-gm6","type":"choice","question":"Would you like ___ bread?（要不要来点面包）","options":["some","a","any","many"],"answer":0,"explanation_cn":"Would you like…? 是客气的提供，这种问句里用 some，期待对方说好。普通疑问句才用 any。","explanation_en":"In polite offers like 'Would you like…?' we use some bread."}]}]},{"day_cn":"周六","day_en":"Saturday","is_speaking_day":true,"total_duration":50,"theme_cn":"AI口语 + 高频词汇 + 阅读理解","modules":[{"id":"w5-sat-speaking","name_cn":"AI口语练习","type":"speaking","duration":30,"questions":[{"id":"w5-sat-sp1","sentence":"What advice would you give to a friend who is nervous before a test?","sentence_cn":"朋友考试前紧张，你会给他什么建议？","options":["I would tell him to take a deep breath and believe in himself.","I will tell him that tests are easy.","I told him to study harder last week.","He is always nervous about tests."],"answer":0,"pronunciation_tips":"advice /ədˈvaɪs/ 名词重音在后，注意和动词 advise 的读音区别；breath /breθ/ 咬舌","explanation_cn":"would give 表示虚拟建议，A 用 would tell him to do 结构，正确。B 应该是 I would tell；C 是过去的事不是建议；D 只是描述。","explanation_en":"The imagined advice uses 'would': A is correct. B should also use 'would'; C reports the past, not advice; D just describes.","answer_cn_hint":"它在问「你会给什么建议」，答句要用 I would tell him to … 说出一个建议。","options_cn":["我会告诉他深呼吸，相信自己。","我会告诉他考试很简单。","我上周告诉他要更努力学习。","他考试总是很紧张。"]},{"id":"w5-sat-sp2","sentence":"Do you prefer reading books or watching films?","sentence_cn":"你喜欢看书还是看电影？","options":["I prefer books because I can imagine the pictures myself.","I prefer to watch TV at home.","I watched a film last night.","Books and films are both cheap."],"answer":0,"pronunciation_tips":"prefer /prɪˈfɜː/ 重音在第二音节，imagine /ɪˈmædʒɪn/","explanation_cn":"prefer A to B / prefer doing 表示更喜欢。问二选一，A 明确选了书并给出原因，正确。B 换成了电视没有二选一；C、D 答非所问。","explanation_en":"The question asks to choose between two things. A chooses books and gives a reason; B answers with a third thing; C and D do not answer.","answer_cn_hint":"这是二选一，答句要先说你选哪一个，再说理由（because…）。","options_cn":["我更喜欢看书，因为我可以自己想象画面。","我更喜欢在家看电视。","我昨晚看了一部电影。","书和电影都很便宜。"]},{"id":"w5-sat-sp3","sentence":"What is the most important thing you have learned at school?","sentence_cn":"你在学校学到的最重要的东西是什么？","options":["Learning how to learn is the most important thing.","I learned English for six years.","The school building is very old.","I have learned to be on time."],"answer":0,"pronunciation_tips":"important /ɪmˈpɔːtnt/ 注意重音，learned 此处作动词过去分词读 /lɜːnd/","explanation_cn":"A 用动名词短语作主语回答最重要的东西，正确且深刻。B 只是学了多久；C 答非所问；D 说的是学到的一件事但题目问最重要，D 也可算答但 A 直接呼应最高级 the most important，最佳。","explanation_en":"A answers with the superlative directly ('the most important thing'); B only gives a duration; C is off topic; D gives an example but A matches the question best.","answer_cn_hint":"它在问「最重要的一样东西」，答句要说出一样具体的收获。","options_cn":["学会怎么学习是最重要的。","我学了六年英语。","学校的楼很旧。","我学会了守时。"]},{"id":"w5-sat-sp4","sentence":"How can we help old people in our community?","sentence_cn":"我们能怎样帮助社区里的老人？","options":["We can visit them and help them carry things.","Old people like talking about the past.","Our community is very big.","They usually get up early."],"answer":0,"pronunciation_tips":"community /kəˈmjuːnəti/ 重音在第二音节，help them 中 them 常弱读 /ðəm/","explanation_cn":"how 问方法，A 说出两件具体能做的事，正确。B、C、D 都是描述性陈述，没有回答怎么帮。","explanation_en":"'How' asks for a way. A gives two concrete actions; B, C and D are statements that do not answer.","answer_cn_hint":"它在问「怎样帮助老人」，答句要用 We can … 说出具体做法。","options_cn":["我们可以去看望他们，帮他们拿东西。","老人喜欢谈过去的事。","我们的社区很大。","他们通常起得很早。"]},{"id":"w5-sat-sp5","sentence":"If you could travel to any country, where would you go?","sentence_cn":"如果你能去任何国家旅行，你会去哪里？","options":["I would go to Egypt to see the pyramids.","I will go to Egypt next month.","I went to Egypt with my parents.","Egypt is in Africa."],"answer":0,"pronunciation_tips":"Egypt /ˈiːdʒɪpt/ 注意开头是长元音 iː，pyramids /ˈpɪrəmɪdz/","explanation_cn":"could 虚拟提问，回答用 would，A 正确并说明原因。B 是真实计划用 will；C 是过去事实；D 是地理常识，答非所问。","explanation_en":"The imagined 'could' question is answered with 'would'. A is correct with a reason; B is a real plan; C is a past fact; D does not answer.","answer_cn_hint":"这是假设句，答句要用 I would go to … 说出一个地方。","options_cn":["我想去埃及看金字塔。","我下个月要去埃及。","我和父母去过埃及。","埃及在非洲。"]}]},{"id":"w5-sat-vocab","name_cn":"高频词汇","type":"vocabulary_game","duration":5,"words":[{"word":"pyramid","phonetic":"/ˈpɪrəmɪd/","meaning":"金字塔","emoji":"🔺","example_en":"The pyramids are in Egypt.","example_cn":"金字塔在埃及。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🔺","⭐","🐪","❓"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["❓","⭐","🔺","🐪"],"answer":2},{"type":"meaning_choice","prompt":"pyramid 是什么意思？（1/2）","options":["骆驼","沙漠","金字塔","之谜"],"answer":2},{"type":"meaning_choice","prompt":"pyramid 是什么意思？（2/2）","options":["金字塔","之谜","骆驼","沙漠"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: py__mid","answer":"ra"}],"letters":["p","y","r","a","m","i","d"],"syllables":["pyr","a","mid"],"hint_cn":"埃及那种尖尖的、三角形的大石头建筑"},{"word":"desert","phonetic":"/ˈdezət/","meaning":"沙漠","emoji":"🐪","example_en":"Camels live in the desert.","example_cn":"骆驼生活在沙漠里。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🐪","⭐","🔺","🧭"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🧭","⭐","🐪","🔺"],"answer":2},{"type":"meaning_choice","prompt":"desert 是什么意思？（1/2）","options":["金字塔","之谜","沙漠","导游"],"answer":2},{"type":"meaning_choice","prompt":"desert 是什么意思？（2/2）","options":["沙漠","导游","金字塔","之谜"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: des__t","answer":"er"}],"letters":["d","e","s","e","r","t"],"syllables":["des","ert"],"hint_cn":"全是沙子、很少下雨的地方"},{"word":"camel","phonetic":"/ˈkæml/","meaning":"骆驼","emoji":"🐫","example_en":"The camel is called the ship of the desert.","example_cn":"骆驼被称为沙漠之舟。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🐫","⭐","🏜️","☂️"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["☂️","⭐","🐫","🏜️"],"answer":2},{"type":"meaning_choice","prompt":"camel 是什么意思？（1/2）","options":["沙漠","金字塔","骆驼","导游"],"answer":2},{"type":"meaning_choice","prompt":"camel 是什么意思？（2/2）","options":["骆驼","导游","沙漠","金字塔"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: cam__l","answer":"e"}],"letters":["c","a","m","e","l"],"syllables":["cam","el"],"hint_cn":"背上有鼓包，能在沙子里走很久"},{"word":"mystery","phonetic":"/ˈmɪstri/","meaning":"谜；神秘的事物","emoji":"❓","example_en":"The old house is full of mystery.","example_cn":"那座老房子充满神秘。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["❓","⭐","🚢","🎲"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🎲","⭐","❓","🚢"],"answer":2},{"type":"meaning_choice","prompt":"mystery 是什么意思？（1/2）","options":["导游","沙漠","谜；神秘的事物","骆驼"],"answer":2},{"type":"meaning_choice","prompt":"mystery 是什么意思？（2/2）","options":["谜；神秘的事物","骆驼","导游","沙漠"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: mys__ry","answer":"te"}],"letters":["m","y","s","t","e","r","y"],"syllables":["mys","te","ry"],"hint_cn":"想不明白、还等着人去解开的事"},{"word":"guide","phonetic":"/ɡaɪd/","meaning":"导游；指南","emoji":"🧭","example_en":"The guide showed us around the city.","example_cn":"导游带我们游览了这座城市。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🧭","⭐","❓","🎸"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🎸","⭐","🧭","❓"],"answer":2},{"type":"meaning_choice","prompt":"guide 是什么意思？（1/2）","options":["之谜","骆驼","导游；指南","沙漠"],"answer":2},{"type":"meaning_choice","prompt":"guide 是什么意思？（2/2）","options":["导游；指南","沙漠","之谜","骆驼"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: g__de","answer":"ui"}],"letters":["g","u","i","d","e"],"syllables":["guide"],"hint_cn":"带你逛、给你讲的那个人"}]},{"id":"w5-sat-reading","name_cn":"阅读理解","type":"reading","duration":10,"passage":"Paper cutting is one of China's oldest folk arts. With a pair of scissors and red paper, artists make wonderful pictures. During the Spring Festival, people in the north put paper cuttings on windows. The red colour means good luck. In 2009, paper cutting entered the world heritage list. Today this red art is popular around the world.","passage_cn":"剪纸是中国最古老的民间艺术之一。艺术家只用一把剪刀和红纸，就能剪出精彩的图画。春节时，中国北方的人们把剪纸贴在窗上。红色代表好运。2009年，剪纸被列入世界文化遗产名录。今天，这门红色的艺术在全世界流行。","questions":[{"id":"w5-sat-rd1","type":"choice","question":"What do artists use to make paper cuttings?","options":["Scissors and a piece of red paper","A knife and a board","A computer","Paints and brushes"],"answer":0,"explanation_cn":"一把剪刀和一张红纸即可。"},{"id":"w5-sat-rd2","type":"choice","question":"Where do people put paper cuttings at Spring Festival?","options":["On windows","On doors only","On cars","On beds"],"answer":0,"explanation_cn":"北方春节时把剪纸贴在窗上。"},{"id":"w5-sat-rd4","type":"choice","question":"In which year did paper cutting enter the world heritage list?","options":["In 2009","In 1999","In 2019","In 2020"],"answer":0,"explanation_cn":"2009年列入世界非遗名录。"},{"id":"w5-sat-rd10","type":"choice","question":"The best title for this passage about red paper art is ___.","options":["Paper Cutting Wins the World","How to Use Scissors","Red Windows in Winter","Artists in France"],"answer":0,"explanation_cn":"全文讲剪纸从中国走向世界。"}]},{"id":"w5-sat-mc","name_cn":"单项选择","type":"multiple_choice","duration":5,"questions":[{"id":"w5-sat-mc1","type":"choice","question":"Paper cutting is one of China's oldest ___ arts.","options":["folk","fool","full","fall"],"answer":0,"explanation_cn":"folk art 民间艺术，注意 folk 不是 fool（傻瓜）。"},{"id":"w5-sat-mc2","type":"choice","question":"Artists can make wonderful pictures ___ red paper.","options":["with","in","at","on"],"answer":0,"explanation_cn":"「用红纸」做，工具用 with。"},{"id":"w5-sat-mc3","type":"choice","question":"People put paper cuttings ___ windows during the festival.","options":["on","in","at","under"],"answer":0,"explanation_cn":"贴「在窗上」用 on windows。"},{"id":"w5-sat-mc4","type":"choice","question":"Red ___ good luck in Chinese culture.","options":["means","mean","meaning","meant"],"answer":0,"explanation_cn":"主语 red（红色）三单，用 means。"}]}]},{"day_cn":"周日","day_en":"Sunday","is_speaking_day":false,"total_duration":20,"theme_cn":"阅读理解 + 高频词汇 + 完形填空","modules":[{"id":"w5-sun-vocab","name_cn":"高频词汇","type":"vocabulary_game","duration":5,"words":[{"word":"sight","phonetic":"/saɪt/","meaning":"视力","emoji":"👁️","example_en":"The illness took away her sight.","example_cn":"疾病夺走了她的视力。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["👁️","⭐","🤫","🤒"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🤒","⭐","👁️","🤫"],"answer":2},{"type":"meaning_choice","prompt":"sight 是什么意思？（1/2）","options":["安静的","疾病","视力","勇气"],"answer":2},{"type":"meaning_choice","prompt":"sight 是什么意思？（2/2）","options":["视力","勇气","安静的","疾病"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: s__ht","answer":"ig"}],"letters":["s","i","g","h","t"],"syllables":["sight"],"hint_cn":"用眼睛看东西的能力"},{"word":"silent","phonetic":"/ˈsaɪlənt/","meaning":"寂静的；沉默的","emoji":"🤫","example_en":"The room was silent.","example_cn":"房间里一片寂静。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🤫","⭐","🎓","🎲"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🎲","⭐","🤫","🎓"],"answer":2},{"type":"meaning_choice","prompt":"silent 是什么意思？（1/2）","options":["大学","视力","寂静的；沉默的","疾病"],"answer":2},{"type":"meaning_choice","prompt":"silent 是什么意思？（2/2）","options":["寂静的；沉默的","疾病","大学","视力"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: si__nt","answer":"le"}],"letters":["s","i","l","e","n","t"],"syllables":["si","lent"],"hint_cn":"一点点声音都没有"},{"word":"courage","phonetic":"/ˈkʌrɪdʒ/","meaning":"勇气","emoji":"🦁","example_en":"She had the courage to try again.","example_cn":"她有勇气再试一次。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🦁","⭐","👁️","☂️"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["☂️","⭐","🦁","👁️"],"answer":2},{"type":"meaning_choice","prompt":"courage 是什么意思？（1/2）","options":["视力","寂静的","勇气","大学"],"answer":2},{"type":"meaning_choice","prompt":"courage 是什么意思？（2/2）","options":["勇气","大学","视力","寂静的"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: cou__ge","answer":"ra"}],"letters":["c","o","u","r","a","g","e"],"syllables":["cour","age"],"hint_cn":"心里有点怕，但还是敢去做"},{"word":"university","phonetic":"/ˌjuːnɪˈvɜːsəti/","meaning":"大学","emoji":"🎓","example_en":"She went to university at eighteen.","example_cn":"她十八岁上了大学。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🎓","⭐","🤫","🚗"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🚗","⭐","🎓","🤫"],"answer":2},{"type":"meaning_choice","prompt":"university 是什么意思？（1/2）","options":["勇气","寂静的","大学","疾病"],"answer":2},{"type":"meaning_choice","prompt":"university 是什么意思？（2/2）","options":["大学","疾病","勇气","寂静的"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: univer__ty","answer":"si"}],"letters":["u","n","i","v","e","r","s","i","t","y"],"syllables":["u","ni","ver","si","ty"],"hint_cn":"读完中学以后去读书的地方"},{"word":"disease","phonetic":"/dɪˈziːz/","meaning":"疾病","emoji":"🤒","example_en":"Washing hands helps stop disease.","example_cn":"洗手有助于预防疾病。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🤒","⭐","🎓","🦁"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🦁","⭐","🤒","🎓"],"answer":2},{"type":"meaning_choice","prompt":"disease 是什么意思？（1/2）","options":["大学","视力","疾病","勇气"],"answer":2},{"type":"meaning_choice","prompt":"disease 是什么意思？（2/2）","options":["疾病","勇气","大学","视力"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: dis__se","answer":"ea"}],"letters":["d","i","s","e","a","s","e"],"syllables":["di","ease"],"hint_cn":"让人生病、身体不舒服的东西"}]},{"id":"w5-sun-cloze","name_cn":"完形填空","type":"cloze","duration":10,"passage":"Chinese characters are very old. People wrote on oracle bones 3000 years 1___. Early characters looked like the things they stood 2___. The character for mountain looked like three 3___. Today people write with pens and 4___. There are about 50000 characters, 5___ people only use a few thousand. These characters will keep 6___ for 5000 more years.","questions":[{"id":"w5-sun-cz1","type":"choice","question":"1___","options":["ago","before","later","after"],"answer":0,"explanation_cn":"「三千多年前」，时间 + ago。"},{"id":"w5-sun-cz2","type":"choice","question":"2___","options":["for","at","up","with"],"answer":0,"explanation_cn":"stand for：代表，固定短语。"},{"id":"w5-sun-cz3","type":"choice","question":"3___","options":["peaks","peak","peaks'","the peaks"],"answer":0,"explanation_cn":"「山」字像三个山峰，three peaks 复数。"},{"id":"w5-sun-cz4","type":"choice","question":"4___","options":["keyboards","keyboard's","keyboard","a keyboard"],"answer":0,"explanation_cn":"pens and keyboards：笔和键盘，并列复数。"},{"id":"w5-sun-cz5","type":"choice","question":"5___","options":["but","and","so","or"],"answer":0,"explanation_cn":"「有五万多字，但日常只用到几千个」，but 转折。"},{"id":"w5-sun-cz6","type":"choice","question":"6___","options":["growing","grow","grows","grew"],"answer":0,"explanation_cn":"keep doing sth：keep growing 继续生长。"}]},{"id":"w5-sun-listening","name_cn":"听力练习","type":"listening","duration":5,"questions":[{"id":"w5-sun-ls1","type":"choice","question":"Which sentence do you hear?","audio_text":"People wrote on oracle bones more than 3000 years ago.","options":["People wrote on oracle bones more than 3000 years ago.","People wrote on paper more than 3000 years ago.","People wrote on oracle bones more than 300 years ago.","People draw on oracle bones more than 3000 years ago."],"answer":0,"explanation_cn":"oracle bones（甲骨），时间 3000 多年前。"},{"id":"w5-sun-ls2","type":"choice","question":"Which sentence do you hear?","audio_text":"There are more than 50000 characters in all.","options":["There are more than 50000 characters in all.","There are more than 5000 characters in all.","There are more than 50000 words in all.","There were more than 50000 characters in all."],"answer":0,"explanation_cn":"数字 50000（五万），in all（总共）。"},{"id":"w5-sun-ls3","type":"choice","question":"Which sentence do you hear?","audio_text":"The character for mountain looked like three peaks.","options":["The character for mountain looked like three peaks.","The character for water looked like three peaks.","The character for mountain looks like three lines.","The word for mountain looked like three peaks."],"answer":0,"explanation_cn":"「山」字像三个山峰，looked like（过去像）。"},{"id":"w5-sun-ls4","type":"choice","question":"Which sentence do you hear?","audio_text":"Calligraphy is the art of writing characters.","options":["Calligraphy is the art of writing characters.","Calligraphy is the game of writing characters.","Calligraphy is the art of drawing pictures.","Photography is the art of writing characters."],"answer":0,"explanation_cn":"calligraphy（书法）是写字的艺术，不是游戏或画画。"},{"id":"w5-sun-ls5","type":"choice","question":"Which sentence do you hear?","audio_text":"With a brush and ink, the characters can dance on the paper.","options":["With a brush and ink, the characters can dance on the paper.","With a pen and ink, the characters can dance on the paper.","With a brush and ink, the children can dance on the paper.","With a brush and ink, the characters can dance on the wall."],"answer":0,"explanation_cn":"工具是 brush and ink（毛笔和墨），地点 on the paper。"}]}]}];

const WEEK6 = [{"day_cn":"周一","day_en":"Monday","is_speaking_day":true,"total_duration":66,"theme_cn":"AI口语 + 高频词汇 + 阅读理解 + 键盘拼写","modules":[{"id":"w6-mon-speaking","name_cn":"AI口语练习","type":"speaking","duration":30,"questions":[{"id":"w6-mon-sp1","type":"choice","sentence":"How do you usually go to school every day?","sentence_cn":"你每天通常怎么去上学？","options":["I usually go to school by bus with my neighbour.","I went to school yesterday morning.","My school is very big and new.","School begins at eight o'clock."],"answer":0,"pronunciation_tips":"usually /ˈjuːʒuəli/ 注意 s 读 /ʒ/，by bus 连读成 /baɪbʌs/","explanation_cn":"问「通常怎么去」，答句要用 usually + 交通方式。A 正确（by bus 坐公交）。B 说的是昨天，时态不对；C、D 说的是学校本身，答非所问。","explanation_en":"The question asks about your usual way of travelling, so answer with 'usually' plus a means of transport. A is correct; B talks about yesterday and C and D describe the school.","answer_cn_hint":"问的是「怎么去」，答句要说出交通方式，比如 by bus、on foot、by bike。","options_cn":["我通常和邻居一起坐公交车去上学。","我昨天早上去上学了。","我的学校又大又新。","学校八点开始上课。"]},{"id":"w6-mon-sp2","type":"choice","sentence":"What job would you like to do after you finish school?","sentence_cn":"你毕业以后想做什么工作？","options":["I want to be a train driver and travel to many cities.","I am a primary school student now.","My father works in a big company.","Growing up takes a long time."],"answer":0,"pronunciation_tips":"driver /ˈdraɪvə/ 注意重音在前，want to 口语里读成 /wɒnə/","explanation_cn":"问将来的理想，答句用 I want to be + 职业。A 正确（train driver 火车司机）。B 说的是现在的身份；C 说的是爸爸；D 没有回答职业。","explanation_en":"The question asks about a future job, so use 'I want to be a ...'. A answers with a job; B describes the present, C talks about the father and D does not answer.","answer_cn_hint":"问「长大想做什么」，答句要说一个职业，比如 teacher、doctor、driver。","options_cn":["我想当火车司机，去很多城市。","我现在是小学生。","我爸爸在一家大公司工作。","长大要花很长时间。"]},{"id":"w6-mon-sp3","type":"choice","sentence":"Which season do you like best, and why?","sentence_cn":"你最喜欢哪个季节？为什么？","options":["I like winter best because I can make a snowman with my friends.","I like it very much, thank you.","There are four seasons in a year.","Last winter was colder than this one."],"answer":0,"pronunciation_tips":"because /bɪˈkɒz/ 重音在后，snowman /ˈsnəʊmæn/ 两个词根都要读清","explanation_cn":"问句有两个部分：哪个季节 + 为什么。A 两个都答了（winter + because）。B 没说季节；C 是常识；D 是比较，没回答最喜欢哪个。","explanation_en":"The question has two parts: which season and why. A answers both with 'winter' and 'because'. B gives no season, C states a fact and D makes a comparison.","answer_cn_hint":"先说我喜欢的季节，再用 because 说一条理由，两个都要说到。","options_cn":["我最喜欢冬天，因为我能和朋友一起堆雪人。","我很喜欢，谢谢。","一年有四个季节。","去年冬天比今年冷。"]},{"id":"w6-mon-sp4","type":"choice","sentence":"Do you prefer paper books or e-books?","sentence_cn":"你更喜欢纸质书还是电子书？","options":["I prefer paper books because I can write notes in them.","I read two books last month.","Books are very expensive in this shop.","My sister has a new phone."],"answer":0,"pronunciation_tips":"prefer /prɪˈfɜː/ 重音在第二音节，paper books 之间稍作停顿","explanation_cn":"这是个选择疑问句（A or B），答句要选一个并给理由。A 选了 paper books 并说明原因。B 说读了几本；C 说价格；D 说的是姐姐的手机。","explanation_en":"This is an either-or question, so choose one side and give a reason. A chooses paper books and explains why; B, C and D do not choose at all.","answer_cn_hint":"问的是二选一，答句先说 I prefer…，再用 because 说理由。","options_cn":["我更喜欢纸质书，因为我可以在上面写笔记。","我上个月读了两本书。","这家店的书很贵。","我姐姐有一部新手机。"]},{"id":"w6-mon-sp5","type":"choice","sentence":"What do you say when your friend feels sad?","sentence_cn":"朋友难过的时候你会说什么？","options":["I say 'Don't worry, I am here with you.'","I said nothing to him yesterday.","Sad films make people cry.","He is my best friend at school."],"answer":0,"pronunciation_tips":"worry /ˈwʌri/ 注意 r 要卷舌，with you 连读 /wɪðjuː/","explanation_cn":"问「你会说什么」，要用直接引语回答具体的一句话。A 给出了一句安慰的话。B 说的是昨天没说话；C 讲电影；D 只是介绍关系。","explanation_en":"The question asks what you actually say, so answer with the words you would use. A gives a comforting sentence; B says you said nothing, C talks about films and D only describes the friendship.","answer_cn_hint":"答句里要有一句真正说出口的安慰话，放在引号里最清楚。","options_cn":["我会说「别担心，我陪着你」。","我昨天什么都没对他说。","悲伤的电影会让人哭。","他是我在学校最好的朋友。"]}]},{"id":"w6-mon-vocab","name_cn":"高频词汇","type":"vocabulary_game","duration":5,"words":[{"word":"railway","phonetic":"/ˈreɪlweɪ/","meaning":"铁路","emoji":"🚄","example_en":"The new railway connects the two cities.","example_cn":"这条新铁路连接两座城市。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🛋️","🚄","🧳","🕐"],"answer":1},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🚄","🧳","🚉","🕐"],"answer":0},{"type":"meaning_choice","prompt":"railway 是什么意思？（1/2）","options":["舒适的","铁路","乘客","站台"],"answer":1},{"type":"meaning_choice","prompt":"railway 是什么意思？（2/2）","options":["铁路","乘客","站台","舒适的"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: ra__way","answer":"il"}],"letters":["r","a","i","l","w","a","y"],"syllables":["rail","way"],"hint_cn":"火车走的那条特别长的路"},{"word":"passenger","phonetic":"/ˈpæsɪndʒə/","meaning":"乘客","emoji":"🧳","example_en":"Every passenger must wear a seat belt.","example_cn":"每位乘客都必须系好安全带。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🚉","🕐","🛋️","🧳"],"answer":3},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🛋️","🚉","🧳","🚄"],"answer":2},{"type":"meaning_choice","prompt":"passenger 是什么意思？（1/2）","options":["乘客","铁路","时刻表","舒适的"],"answer":0},{"type":"meaning_choice","prompt":"passenger 是什么意思？（2/2）","options":["铁路","时刻表","乘客","舒适的"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: pas__nger","answer":"se"}],"letters":["p","a","s","s","e","n","g","e","r"],"syllables":["pas","sen","ger"],"hint_cn":"坐车坐船坐飞机的人"},{"word":"platform","phonetic":"/ˈplætfɔːm/","meaning":"站台","emoji":"🚉","example_en":"The train to Shanghai leaves from platform three.","example_cn":"去上海的火车从三号站台出发。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🕐","🧳","🚉","🛋️"],"answer":2},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🛋️","🚉","🕐","🚄"],"answer":1},{"type":"meaning_choice","prompt":"platform 是什么意思？（1/2）","options":["铁路","乘客","站台","舒适的"],"answer":2},{"type":"meaning_choice","prompt":"platform 是什么意思？（2/2）","options":["乘客","站台","时刻表","铁路"],"answer":1},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: pla__orm","answer":"tf"}],"letters":["p","l","a","t","f","o","r","m"],"syllables":["plat","form"],"hint_cn":"在车站等车时站的那块高台"},{"word":"timetable","phonetic":"/ˈtaɪmteɪbl/","meaning":"时刻表","emoji":"🕐","example_en":"Look at the timetable to find your train.","example_cn":"看看时刻表找到你的那趟车。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🚉","🧳","🕐","🚄"],"answer":2},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🛋️","🕐","🚉","🧳"],"answer":1},{"type":"meaning_choice","prompt":"timetable 是什么意思？（1/2）","options":["舒适的","铁路","时刻表","乘客"],"answer":2},{"type":"meaning_choice","prompt":"timetable 是什么意思？（2/2）","options":["站台","铁路","乘客","时刻表"],"answer":3},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: tim__able","answer":"et"}],"letters":["t","i","m","e","t","a","b","l","e"],"syllables":["time","ta","ble"],"hint_cn":"写着几点几分有什么车的一张表"},{"word":"comfortable","phonetic":"/ˈkʌmftəbl/","meaning":"舒适的","emoji":"🛋️","example_en":"These new seats are very comfortable.","example_cn":"这些新座位非常舒适。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🚉","🧳","🛋️","🕐"],"answer":2},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🛋️","🚄","🚉","🧳"],"answer":0},{"type":"meaning_choice","prompt":"comfortable 是什么意思？（1/2）","options":["站台","舒适的","时刻表","乘客"],"answer":1},{"type":"meaning_choice","prompt":"comfortable 是什么意思？（2/2）","options":["乘客","舒适的","铁路","时刻表"],"answer":1},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: comf__table","answer":"or"}],"letters":["c","o","m","f","o","r","t","a","b","l","e"],"syllables":["com","fort","a","ble"],"hint_cn":"坐着软软的，一点也不累"}]},{"id":"w6-mon-grammar","name_cn":"冠词 a / an","type":"grammar","duration":10,"questions":[{"id":"w6-mon-gr1","type":"fill","question":"用 a 或 an 填空：___ bike","answer":"a","explanation_cn":"bike /baɪk/ 以辅音音素 /b/ 开头，前面用 a。"},{"id":"w6-mon-gr2","type":"fill","question":"用 a 或 an 填空：___ umbrella","answer":"an","explanation_cn":"umbrella /ʌmˈbrelə/ 以元音音素 /ʌ/ 开头，用 an。"},{"id":"w6-mon-gr3","type":"fill","question":"用 a 或 an 填空：___ university","answer":"a","explanation_cn":"university 虽以元音字母 u 开头，但读 /juː/，是辅音音素，所以用 a。"},{"id":"w6-mon-gr4","type":"fill","question":"用 a 或 an 填空：___ honest boy","answer":"an","explanation_cn":"honest 里的 h 不发音，读 /ˈɒnɪst/，元音音素开头 → an。"}]},{"id":"w6-mon-writing","name_cn":"背诵作文","type":"writing_template","duration":15,"title":"A letter to a friend（给朋友的一封信）","requirement_cn":"先把整封信大声读三遍，再把 5 个空填好，最后背诵全文。这是本周的背诵任务！","keywords":["swimming","exercise","entrance","bike","idea"],"keywords_cn":["游泳","锻炼","入口","自行车","主意"],"template":"Dear Toni,\nI'm writing to you because I'm going {{1}} this Saturday. Would you like to come with me? It would be great to do some {{2}} at the weekend. The swimming pool is at the stadium downtown, and we can meet at the {{3}}. I will go there by {{4}} because the weather will be good on Saturday. Let me know your {{5}}. I hope to see you there.\nLuca","blanks":[{"id":1,"hint_cn":"游泳","hint_en":"swimming","answer":"swimming"},{"id":2,"hint_cn":"锻炼","hint_en":"exercise","answer":"exercise"},{"id":3,"hint_cn":"入口","hint_en":"entrance","answer":"entrance"},{"id":4,"hint_cn":"自行车","hint_en":"bike","answer":"bike"},{"id":5,"hint_cn":"主意","hint_en":"idea","answer":"idea"}],"full_text":"Dear Toni,\nI'm writing to you because I'm going swimming this Saturday. Would you like to come with me? It would be great to do some exercise at the weekend. The swimming pool is at the stadium downtown, and we can meet at the entrance. I will go there by bike because the weather will be good on Saturday. Let me know your idea. I hope to see you there.\nLuca","full_text_cn":"亲爱的Toni：\n我写信给你是因为这周六我要去游泳。你愿意和我一起来吗？周末做些锻炼真是太好了。游泳池在市中心的体育馆里，我们可以在体育馆的入口处碰面。我打算骑自行车去，因为周六天气会很好。告诉我你的想法吧。希望在那儿见到你。\nLuca","explanation_cn":"背诵重点短语：would like to（想要）· come with me（跟我一起来）· do some exercise（做锻炼）· at the weekend（在周末）· by bike（骑自行车）· let me know（告诉我）。写信结构：开头 I'm writing to you because… 说明缘由 → 中间约时间地点（We can meet at…）→ 结尾 I hope to see you there. 表达期待。","explanation_en":"A short invitation letter: reason (because), plan (would like to / by bike), meeting point (meet at the entrance), and a friendly closing (Let me know / I hope to see you there)."},{"id":"w6-mon-kb","name_cn":"今天学的词，敲一遍","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w6-mon-kb1","type":"fill","question":"铁路：r______ [填完整单词]","answer":"railway","explanation_cn":"railway = rail（铁轨）+ way（路），读 /ˈreɪlweɪ/。"},{"id":"w6-mon-kb2","type":"fill","question":"乘客：p________ [填完整单词]","answer":"passenger","explanation_cn":"passenger 中间是 ss 和 ng，词尾 er，读 /ˈpæsɪndʒə/。"},{"id":"w6-mon-kb3","type":"fill","question":"站台：p_______ [填完整单词]","answer":"platform","explanation_cn":"platform = plat + form，读 /ˈplætfɔːm/。"},{"id":"w6-mon-kb4","type":"fill","question":"时刻表：t________ [填完整单词]","answer":"timetable","explanation_cn":"time + table 合成一个词，中间不空格。"}]}]},{"day_cn":"周二","day_en":"Tuesday","is_speaking_day":false,"total_duration":32,"theme_cn":"作文跟读 + 阅读理解 + 语法练习 + 听力对话 + 键盘拼写","modules":[{"id":"w6-tue-wd","name_cn":"作文跟读 · 背诵","type":"writing_drill","duration":6,"title":"第 1~3 句 · 开头与邀请","focus_cn":"先把 I'm writing to you because… 读顺，再接住邀请句","full_text":"Dear Toni, I'm writing to you because I'm going swimming this Saturday. Would you like to come with me? It would be great to do some exercise at the weekend.","cn_list":["亲爱的Toni，我写信给你是因为这周六我要去游泳。","你愿意和我一起来吗？","周末做些锻炼真是太好了。"],"full_text_cn":"亲爱的Toni，我写信给你是因为这周六我要去游泳。你愿意和我一起来吗？周末做些锻炼真是太好了。","pass_score":60},{"id":"w6-tue-reading","name_cn":"阅读理解","type":"reading","duration":10,"passage":"In China, many people pay with their phones instead of cash. You open a payment app, scan the QR code in the shop and type the amount, and the money leaves your wallet in a second. Small shops like this way because they do not need to keep much change. Even people who sell vegetables in the street use it. Some grandparents find it hard at first, so their children teach them step by step. Now they can buy breakfast with a single tap, and they no longer worry about losing money on the way home.","passage_cn":"在中国，很多人用手机付款而不是现金。你打开支付软件，扫一下店里的二维码，再输入金额，钱一秒钟就从钱包里出去了。小店喜欢这种方式，因为不用准备很多零钱。连在街边卖菜的人也在用。有些爷爷奶奶一开始觉得难，所以孩子们一步一步教他们。现在他们点一下就能买到早餐，也不用再担心回家路上把钱弄丢。","questions":[{"id":"w6-tue-rd1","type":"choice","question":"What do many people in China use to pay?","options":["Their phones","Only paper money","Bank cards only","Coins"],"answer":0,"explanation_cn":"第一句：many people pay with their phones instead of cash。"},{"id":"w6-tue-rd2","type":"choice","question":"What do you scan in the shop?","options":["The QR code","The window","The menu","The receipt"],"answer":0,"explanation_cn":"第二句：scan the QR code in the shop（扫店里的二维码）。"},{"id":"w6-tue-rd3","type":"choice","question":"Why do small shops like paying by phone?","options":["They do not need to keep much change.","The phone is cheaper than food.","They can close earlier.","Customers must pay more."],"answer":0,"explanation_cn":"第四句：they do not need to keep much change（不用备很多零钱）。"},{"id":"w6-tue-rd4","type":"choice","question":"Who teaches the grandparents to use the app?","options":["Their children","Their teachers","The shopkeepers","Nobody"],"answer":0,"explanation_cn":"倒数第二句：their children teach them step by step。"}]},{"id":"w6-tue-mc","name_cn":"some / any · there be","type":"multiple_choice","duration":5,"questions":[{"id":"w6-tue-mc1","type":"fill","question":"I can't find ___ skirts I like.","answer":"any","explanation_cn":"can't find 是否定，否定句用 any。"},{"id":"w6-tue-mc2","type":"fill","question":"Why don't we buy ___ books?","answer":"some","explanation_cn":"Why don't we…? 是提建议，期待对方答应，这种问句用 some。"},{"id":"w6-tue-mc3","type":"fill","question":"用 is / isn't / are / aren't + a / an / some / any 填空：There ___ apples.","answer":"are some","explanation_cn":"apples 复数 → are；肯定句 → some。"}]},{"id":"w6-tue-listening","name_cn":"听力：听对话 + 听写填空","type":"listening","duration":5,"questions":[{"id":"w6-tue-ls1","type":"choice","question":"Listen to the dialogue. How much is the story book?","audio_text":"Boy: How much is this story book? Woman: It's twenty yuan. You can scan the code on the desk. Boy: Great, I'll pay with my phone.","options":["Twenty yuan","Twelve yuan","Thirty yuan","Two yuan"],"answer":0,"explanation_cn":"售货员说 It's twenty yuan（二十元），注意 twenty 和 twelve 的读音差别。"},{"id":"w6-tue-ls2","type":"choice","question":"Listen to the dialogue. What does Grandma think of the app at last?","audio_text":"Grandma: I really don't know how to use this app. Boy: Don't worry, Grandma. Just scan the code and type the amount. Grandma: Oh, it's much easier than I thought.","options":["Easier than she thought","Too expensive for her","Too slow to use","Dangerous for old people"],"answer":0,"explanation_cn":"奶奶最后说 much easier than I thought（比我原来想的容易多了），这是问「后来觉得怎么样」的答案。"},{"id":"w6-tue-ls3","type":"fill","question":"Listen and fill in the blank: Small shops do not need to keep much ___.","audio_text":"Small shops do not need to keep much change.","answer":"change","explanation_cn":"听到的是 keep much change（备很多零钱），change 在这里是「零钱」的意思。"},{"id":"w6-tue-ls4","type":"fill","question":"Listen and fill in the blank: The money leaves your ___ in a second.","audio_text":"The money leaves your wallet in a second.","answer":"wallet","explanation_cn":"听到的是 leaves your wallet（离开你的钱包），wallet 读 /ˈwɒlɪt/。"}]},{"id":"w6-tue-kb","name_cn":"支付常用词，敲一遍","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w6-tue-kb1","type":"fill","question":"移动的：m______ [填完整单词]","answer":"mobile","explanation_cn":"mobile phone 就是手机；mobile 读 /ˈməʊbaɪl/，重音在前。"},{"id":"w6-tue-kb2","type":"fill","question":"金额：a_____ [填完整单词]","answer":"amount","explanation_cn":"amount 指金额，读 /əˈmaʊnt/；type the amount 就是输入金额。"},{"id":"w6-tue-kb3","type":"fill","question":"收到：r______ [填完整单词]","answer":"receive","explanation_cn":"receive 遵守 i 在 e 前的规则（ei），读 /rɪˈsiːv/。"},{"id":"w6-tue-kb4","type":"fill","question":"账户：a______ [填完整单词]","answer":"account","explanation_cn":"account 有两个 c 连写，读 /əˈkaʊnt/。"}]}]},{"day_cn":"周三","day_en":"Wednesday","is_speaking_day":true,"total_duration":67,"theme_cn":"作文跟读 + AI口语 + 高频词汇 + Exercise 01 专项（猜词/字谜/词组）","modules":[{"id":"w6-wed-wd","name_cn":"作文跟读 · 背诵","type":"writing_drill","duration":6,"title":"第 3~5 句 · 主体（锻炼 · 地点 · 交通）","focus_cn":"这三句最长，读慢一点：at the stadium / by bike 别吞音","full_text":"It would be great to do some exercise at the weekend. The swimming pool is at the stadium downtown, and we can meet at the entrance. I will go there by bike because the weather will be good on Saturday.","cn_list":["周末做些锻炼真是太好了。","游泳池在市中心的体育馆里，我们可以在入口处碰面。","我打算骑自行车去，因为周六天气会很好。"],"full_text_cn":"周末做些锻炼真是太好了。游泳池在市中心的体育馆里，我们可以在入口处碰面。我打算骑自行车去，因为周六天气会很好。","pass_score":60},{"id":"w6-wed-speaking","name_cn":"AI口语练习","type":"speaking","duration":30,"questions":[{"id":"w6-wed-sp1","type":"choice","sentence":"What is your favourite festival? Tell me about it.","sentence_cn":"你最喜欢的节日是什么？说一说。","options":["My favourite festival is the Spring Festival, because the whole family eats together.","There are many festivals in China.","I was very busy last week.","My birthday is in June."],"answer":0,"pronunciation_tips":"favourite /ˈfeɪvərɪt/ 三个音节，because 后面稍作停顿再说理由","explanation_cn":"问「最喜欢的节日，并说一说」，答句要说出节日名 + 一两句说明。A 说了 Spring Festival 和原因；B 只是泛泛而谈；C、D 跟节日无关。","explanation_en":"The question asks for one festival plus some details. A names the Spring Festival and gives a reason; B only says festivals exist and C and D are off topic.","answer_cn_hint":"先说节日的名字，再说为什么喜欢它，最好提到人和活动。","options_cn":["我最喜欢的节日是春节，因为全家人一起吃饭。","中国有很多节日。","我上周很忙。","我的生日在六月。"]},{"id":"w6-wed-sp2","type":"choice","sentence":"How do you help your parents at home?","sentence_cn":"你在家怎么帮父母？","options":["I wash the dishes after dinner and walk the dog on Sundays.","My parents are both very busy.","We live in a small flat.","I helped them last year."],"answer":0,"pronunciation_tips":"dishes /ˈdɪʃɪz/ 词尾读 /ɪz/，walk the dog 连读自然","explanation_cn":"问「怎么帮」，要用一般现在时说出一两件具体的事。A 举了洗碗和遛狗。B 说父母忙；C 说住哪里；D 说的是去年。","explanation_en":"The question asks how you help, so list one or two regular chores in the simple present. A gives two clear examples; B, C and D do not describe help.","answer_cn_hint":"答句里要有动作，比如 wash the dishes、clean the room、walk the dog。","options_cn":["晚饭后我洗碗，星期天我去遛狗。","我父母都很忙。","我们住在一套小公寓里。","我去年帮过他们。"]},{"id":"w6-wed-sp3","type":"choice","sentence":"How was your last weekend? What did you do?","sentence_cn":"你上周末过得怎么样？做了什么？","options":["I went hiking with my cousin and took many photos.","I usually do my homework on Saturday.","I will visit my grandma next week.","Weekends are shorter than holidays."],"answer":0,"pronunciation_tips":"hiking /ˈhaɪkɪŋ/ 注意 i 读 /aɪ/，went 与 and 之间可弱读","explanation_cn":"last weekend 是过去时间，答句用过去式。A 用 went / took。B 用一般现在时；C 说下周；D 是观点。","explanation_en":"Last weekend is in the past, so the answer needs the past tense. A uses 'went' and 'took'; B uses the present, C talks about next week and D gives an opinion.","answer_cn_hint":"问的是上周末，动词要用过去式，比如 went、played、visited。","options_cn":["我和表哥去爬山，拍了很多照片。","我通常星期六做作业。","我下周要去看外婆。","周末比假期短。"]},{"id":"w6-wed-sp4","type":"choice","sentence":"Which is better for you, studying in the morning or in the evening?","sentence_cn":"对你来说，早上学习好还是晚上学习好？","options":["Studying in the morning is better for me because my head is clear.","I study every day after school.","My desk is next to the window.","Evening comes after the afternoon."],"answer":0,"pronunciation_tips":"clear /klɪə/ 注意 l 音要发出来，because 重音在第二音节","explanation_cn":"二选一的问题要先选一个再给理由。A 选了 morning 并说明 head is clear。B 没说哪个更好；C、D 无关。","explanation_en":"An either-or question needs a choice plus a reason. A chooses the morning and explains why; B does not compare, and C and D are unrelated.","answer_cn_hint":"先明确选一个（A is better for me），再用 because 说一条理由。","options_cn":["早上学习对我更好，因为我头脑清醒。","我每天放学后都学习。","我的书桌在窗边。","晚上在下午之后。"]},{"id":"w6-wed-sp5","type":"choice","sentence":"What should we do to keep our classroom clean?","sentence_cn":"要保持教室干净，我们应该怎么做？","options":["We should put rubbish in the bin and clean the desks every day.","Our classroom is on the second floor.","I cleaned it yesterday with Tom.","The teacher is very strict with us."],"answer":0,"pronunciation_tips":"rubbish /ˈrʌbɪʃ/ 注意重音在前，should 词尾 d 不发音","explanation_cn":"should 提问建议，回答用 We should + 动词原形。A 给了两条建议。B 说位置；C 说昨天做过；D 说老师严格。","explanation_en":"The question asks for advice, so answer with 'We should + base verb'. A gives two suggestions; B, C and D do not offer advice.","answer_cn_hint":"用 We should + 动词原形给出建议，说两条就更完整。","options_cn":["我们应该把垃圾放进垃圾桶，每天擦桌子。","我们教室在二楼。","我昨天和汤姆打扫过。","老师对我们很严格。"]}]},{"id":"w6-wed-vocab","name_cn":"高频词汇","type":"vocabulary_game","duration":5,"words":[{"word":"calendar","phonetic":"/ˈkælɪndə/","meaning":"日历","emoji":"📅","example_en":"I marked the exam day on my calendar.","example_cn":"我在日历上标出了考试那天。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🌾","🏮","📅","🧺"],"answer":2},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🏮","📅","🧺","🌾"],"answer":1},{"type":"meaning_choice","prompt":"calendar 是什么意思？（1/2）","options":["传统","谷物","习俗","日历"],"answer":3},{"type":"meaning_choice","prompt":"calendar 是什么意思？（2/2）","options":["习俗","谷物","日历","收获"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: cal__dar","answer":"en"}],"letters":["c","a","l","e","n","d","a","r"],"syllables":["cal","en","dar"],"hint_cn":"一个月一个月排下来的那张纸"},{"word":"harvest","phonetic":"/ˈhɑːvɪst/","meaning":"收获","emoji":"🧺","example_en":"The farmers had a good harvest this autumn.","example_cn":"今年秋天农民收成很好。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🌾","🏮","📅","🧺"],"answer":3},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["📅","🎎","🧺","🏮"],"answer":2},{"type":"meaning_choice","prompt":"harvest 是什么意思？（1/2）","options":["收获","习俗","传统","谷物"],"answer":0},{"type":"meaning_choice","prompt":"harvest 是什么意思？（2/2）","options":["谷物","收获","传统","习俗"],"answer":1},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: ha__est","answer":"rv"}],"letters":["h","a","r","v","e","s","t"],"syllables":["har","vest"],"hint_cn":"秋天把庄稼收回家"},{"word":"grain","phonetic":"/ɡreɪn/","meaning":"谷物","emoji":"🌾","example_en":"Rice is an important grain in Asia.","example_cn":"稻米是亚洲重要的谷物。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🏮","📅","🎎","🌾"],"answer":3},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🎎","🧺","🌾","📅"],"answer":2},{"type":"meaning_choice","prompt":"grain 是什么意思？（1/2）","options":["日历","习俗","谷物","收获"],"answer":2},{"type":"meaning_choice","prompt":"grain 是什么意思？（2/2）","options":["谷物","收获","习俗","传统"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: g__in","answer":"ra"}],"letters":["g","r","a","i","n"],"syllables":["grain"],"hint_cn":"磨成面粉做馒头的小颗粒"},{"word":"tradition","phonetic":"/trəˈdɪʃn/","meaning":"传统","emoji":"🏮","example_en":"Eating dumplings at New Year is a Chinese tradition.","example_cn":"过年吃饺子是中国的传统。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🎎","🏮","🧺","🌾"],"answer":1},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🧺","🏮","📅","🌾"],"answer":1},{"type":"meaning_choice","prompt":"tradition 是什么意思？（1/2）","options":["习俗","日历","传统","收获"],"answer":2},{"type":"meaning_choice","prompt":"tradition 是什么意思？（2/2）","options":["谷物","收获","传统","日历"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: tra__tion","answer":"di"}],"letters":["t","r","a","d","i","t","i","o","n"],"syllables":["tra","di","tion"],"hint_cn":"一代一代传下来的做法"},{"word":"custom","phonetic":"/ˈkʌstəm/","meaning":"习俗","emoji":"🎎","example_en":"Giving red packets is a popular custom in my town.","example_cn":"发红包在我们这儿是很流行的习俗。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🧺","🏮","🎎","🌾"],"answer":2},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🎎","🏮","🧺","🌾"],"answer":0},{"type":"meaning_choice","prompt":"custom 是什么意思？（1/2）","options":["传统","习俗","收获","日历"],"answer":1},{"type":"meaning_choice","prompt":"custom 是什么意思？（2/2）","options":["习俗","收获","日历","谷物"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: cu__om","answer":"st"}],"letters":["c","u","s","t","o","m"],"syllables":["cus","tom"],"hint_cn":"一个地方大家习惯了的做法"}]},{"id":"w6-wed-mc","name_cn":"Exercise 01 · 猜单词","type":"multiple_choice","duration":5,"questions":[{"id":"w6-wed-mc1","type":"choice","question":"It's a place where planes land and take off. What is it?","options":["an airport 机场","an address 地址","an actor 演员","an agent 代理人"],"answer":0,"explanation_cn":"land 着陆、take off 起飞 → airport 机场。"},{"id":"w6-wed-mc2","type":"choice","question":"If you want to send someone a letter, you will need this. What is it?","options":["an address 地址","an airport 机场","an egg 鸡蛋","an activity 活动"],"answer":0,"explanation_cn":"寄信一定要写上地址 → address 地址。"},{"id":"w6-wed-mc3","type":"choice","question":"You can see these people on television or in films. Who are they?","options":["actors 演员","farmers 农民","pilots 飞行员","agents 代理人"],"answer":0,"explanation_cn":"电视和电影里演的人 → actors 演员。"},{"id":"w6-wed-mc4","type":"choice","question":"It's a big machine with wings and engines and it can fly. What is it?","options":["an aeroplane 飞机","an underground 地铁","an umbrella 雨伞","an insect 昆虫"],"answer":0,"explanation_cn":"wings 机翼、engines 发动机、还会飞 → aeroplane 飞机。"},{"id":"w6-wed-mc5","type":"choice","question":"A person whose job is to manage the affairs of other people. Who is it?","options":["an agent 代理人","an actor 演员","an engineer 工程师","an artist 艺术家"],"answer":0,"explanation_cn":"替别人打理事务的人 → agent 经纪人／代理人。"}]},{"id":"w6-wed-grammar","name_cn":"Exercise 01 · 词组补充","type":"grammar","duration":10,"questions":[{"id":"w6-wed-gr1","type":"fill","question":"选词补全词组（词库：animals / activities / advanced / answer / able）：野生动物 wild ___","answer":"animals","explanation_cn":"wild animals 野生动物；这里说一群野生动物，animal 要用复数 animals。"},{"id":"w6-wed-gr2","type":"fill","question":"选词补全词组（词库：animals / activities / advanced / answer / able）：高级课程 ___ course","answer":"advanced","explanation_cn":"advanced course 高级课程；advanced 高级的、进阶的。"},{"id":"w6-wed-gr3","type":"fill","question":"选词补全词组（词库：animals / activities / advanced / answer / able）：有能力做某事 be ___ to do sth","answer":"able","explanation_cn":"be able to do sth 有能力做某事，意思和 can 很近：I am able to swim = I can swim。"},{"id":"w6-wed-gr4","type":"fill","question":"选词补全词组（词库：animals / activities / advanced / answer / able）：课堂活动 classroom ___","answer":"activities","explanation_cn":"classroom activities 课堂活动；activity 变复数要 y 变 i 加 es：activities。"},{"id":"w6-wed-gr5","type":"fill","question":"选词补全词组（词库：animals / activities / advanced / answer / able）：回答问题 ___ questions","answer":"answer","explanation_cn":"answer questions 回答问题；answer 也可以作名词：the answer to this question 这个问题的答案。"}]},{"id":"w6-wed-choice2","name_cn":"字谜填词","type":"multiple_choice","duration":5,"questions":[{"id":"w6-wed-mcq1","type":"fill","question":"字谜串 bangryappleacrossalready（里面藏着 angry 生气 / apple 苹果 / across 穿过 / already 已经）。I like ___, but I don't like oranges.","answer":"apples","explanation_cn":"藏在串里的是 apple，但 like 后可数名词要用复数表示一类：I like apples。"},{"id":"w6-wed-mcq2","type":"fill","question":"字谜串 bangryappleacrossalready（里面藏着 angry 生气 / apple 苹果 / across 穿过 / already 已经）。In some countries, red is an ___ colour.","answer":"angry","explanation_cn":"an 后面接元音音素开头的词：angry。红色是一种\"让人着急\"的颜色。"},{"id":"w6-wed-mcq3","type":"fill","question":"字谜串 bangryappleacrossalready（里面藏着 angry 生气 / apple 苹果 / across 穿过 / already 已经）。Before humans lived on the earth, whales ___ lived in the sea.","answer":"already","explanation_cn":"already 已经——人类出现之前，鲸鱼早就住在大海里了。"},{"id":"w6-wed-mcq4","type":"fill","question":"字谜串 bangryappleacrossalready（里面藏着 angry 生气 / apple 苹果 / across 穿过 / already 已经）。The library is ___ from the cinema.","answer":"across","explanation_cn":"across from 在……对面：图书馆在电影院对面。"}]},{"id":"w6-wed-kb","name_cn":"Exercise 01 词组，敲一遍","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w6-wed-kb1","type":"fill","question":"害怕：a______ [填完整单词]","answer":"afraid","explanation_cn":"整条词组是 be afraid of（害怕……）。afraid 读音 /əˈfreɪd/，只能用在 be 动词后面。"},{"id":"w6-wed-kb2","type":"fill","question":"同意：a_____ [填完整单词]","answer":"agree","explanation_cn":"整条词组是 agree with sb（同意某人）。agree 读音 /əˈɡriː/。"},{"id":"w6-wed-kb3","type":"fill","question":"很久以前：a__ [填完整单词]","answer":"ago","explanation_cn":"整条词组是 a long time ago（很久以前），ago 要放在时间词的后面。"}]}]},{"day_cn":"周四","day_en":"Thursday","is_speaking_day":false,"total_duration":32,"theme_cn":"作文跟读 + 阅读理解 + 语法练习 + 听力（选图 / 问答 / 听写）+ 键盘拼写","modules":[{"id":"w6-thu-wd","name_cn":"作文跟读 · 背诵","type":"writing_drill","duration":6,"title":"第 5~7 句 · 结尾（回复与期待）","focus_cn":"Let me know your idea. 和 I hope to see you there. 要能脱口而出","full_text":"I will go there by bike because the weather will be good on Saturday. Let me know your idea. I hope to see you there.","cn_list":["我打算骑自行车去，因为周六天气会很好。","告诉我你的想法吧。","希望在那儿见到你。"],"full_text_cn":"我打算骑自行车去，因为周六天气会很好。告诉我你的想法吧。希望在那儿见到你。","pass_score":60},{"id":"w6-thu-reading","name_cn":"阅读理解","type":"reading","duration":10,"passage":"Paper cutting is one of China's oldest folk arts. People use red paper and a pair of scissors to cut out flowers, animals and Chinese characters. The art is more than 1500 years old, and it is still popular in villages today. During the Spring Festival, families put red paper cuttings on windows and doors for good luck. Each pattern has its own meaning: a fish stands for a rich year, and a peach stands for long life. Learning paper cutting takes patience, but children love it because a plain sheet of paper can become a beautiful picture in a few minutes.","passage_cn":"剪纸是中国最古老的民间艺术之一。人们用红纸和一把剪刀剪出花、动物和汉字。这门艺术有一千五百多年历史，今天在乡村依然流行。春节期间，家家户户把红色剪纸贴在窗户和门上，图个吉利。每种图案都有自己的含义：鱼代表年年有余，桃子代表长寿。学剪纸需要耐心，但孩子们很喜欢，因为一张普通的纸几分钟就能变成一幅漂亮的画。","questions":[{"id":"w6-thu-rd1","type":"choice","question":"What do people use to cut the paper?","options":["A pair of scissors","A ruler","A brush","A spoon"],"answer":0,"explanation_cn":"第二句：use red paper and a pair of scissors to cut out...（用红纸和一把剪刀剪出）。"},{"id":"w6-thu-rd2","type":"choice","question":"How old is the art of paper cutting?","options":["More than 1500 years","More than 150 years","About 50 years","About 100 years"],"answer":0,"explanation_cn":"第三句：The art is more than 1500 years old。"},{"id":"w6-thu-rd3","type":"choice","question":"Where do families put paper cuttings at Spring Festival?","options":["On windows and doors","Under the bed","In the garden","On the car"],"answer":0,"explanation_cn":"第四句：put red paper cuttings on windows and doors for good luck。"},{"id":"w6-thu-rd4","type":"choice","question":"What does a fish stand for in paper cutting?","options":["A rich year","Long life","Good weather","A big house"],"answer":0,"explanation_cn":"第五句：a fish stands for a rich year（鱼代表年年有余）。"}]},{"id":"w6-thu-mc","name_cn":"there be + a/an/some/any","type":"multiple_choice","duration":5,"questions":[{"id":"w6-thu-mc1","type":"fill","question":"用 is / isn't / are / aren't + a / an / some / any 填空：There ___ grapes.","answer":"aren't any","explanation_cn":"grapes 复数 → aren't；否定 → any。"},{"id":"w6-thu-mc2","type":"fill","question":"用 is / isn't / are / aren't + a / an / some / any 填空：There ___ eggs.","answer":"are some","explanation_cn":"eggs 复数肯定 → are some。"},{"id":"w6-thu-mc3","type":"fill","question":"用 is / isn't / are / aren't + a / an / some / any 填空：There ___ onion.","answer":"is an","explanation_cn":"onion 单数可数，/ˈʌnjən/ 元音音素开头 → an。"}]},{"id":"w6-thu-listening","name_cn":"听力：选图 + 问答 + 听写","type":"listening","duration":5,"questions":[{"id":"w6-thu-ls1","type":"choice","question":"Which picture matches the sentence you hear?","audio_text":"Look at the paper fish on the window. It means a rich year.","options":["🐟","🍑","✂️","🌺"],"picture_options":true,"answer":0,"explanation_cn":"句子里说的是 paper fish（纸鱼），所以选 🐟；桃子和剪刀是另外两句里出现的。"},{"id":"w6-thu-ls2","type":"choice","question":"Which picture matches the sentence you hear?","audio_text":"My sister is cutting the red paper with a pair of scissors.","options":["✂️","🖌️","📏","🔪"],"picture_options":true,"answer":0,"explanation_cn":"关键工具是 a pair of scissors（一把剪刀），所以选 ✂️。"},{"id":"w6-thu-ls3","type":"choice","question":"Listen to the dialogue. What does Grandma's paper peach mean?","audio_text":"Boy: What are you making, Grandma? Grandma: I'm cutting a peach for your birthday. It means long life.","options":["Long life","Good luck","A rich year","A new job"],"answer":0,"explanation_cn":"奶奶说 It means long life（代表长寿）。good luck 是贴窗花的用意，a rich year 是鱼的含义。"},{"id":"w6-thu-ls4","type":"fill","question":"Listen and fill in the blank: Families put red paper cuttings on the windows for good ___.","audio_text":"Families put red paper cuttings on the windows for good luck.","answer":"luck","explanation_cn":"听到的是 for good luck（图个吉利），luck 读 /lʌk/。"}]},{"id":"w6-thu-kb","name_cn":"剪纸这课的字，敲一遍","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w6-thu-kb1","type":"fill","question":"剪刀：s________ [填完整单词]","answer":"scissors","explanation_cn":"scissors 永远是复数形式，a pair of scissors 才是一把剪刀。"},{"id":"w6-thu-kb2","type":"fill","question":"图案：p______ [填完整单词]","answer":"pattern","explanation_cn":"pattern 有两个 t 连写，读 /ˈpætn/。"},{"id":"w6-thu-kb3","type":"fill","question":"耐心：p_______ [填完整单词]","answer":"patience","explanation_cn":"patience 结尾是 ence，读 /ˈpeɪʃns/，注意不是 patient。"},{"id":"w6-thu-kb4","type":"fill","question":"窗户：w______ [填完整单词]","answer":"window","explanation_cn":"window 中间的 n 不发音，读 /ˈwɪndəʊ/。"}]}]},{"day_cn":"周五","day_en":"Friday","is_speaking_day":false,"total_duration":47,"theme_cn":"作文跟读 + 模板写作 + KET/PET题型 + 语法复习 + 听力 + 键盘拼写","modules":[{"id":"w6-fri-wd","name_cn":"作文跟读 · 背诵","type":"writing_drill","duration":6,"title":"关键句抽读（开头 · 集合地点 · 结尾）","focus_cn":"专挑长句：读到不打结，才算真的会了","full_text":"Dear Toni, I'm writing to you because I'm going swimming this Saturday. The swimming pool is at the stadium downtown, and we can meet at the entrance. I hope to see you there.","cn_list":["亲爱的Toni，我写信给你是因为这周六我要去游泳。","游泳池在市中心的体育馆里，我们可以在入口处碰面。","希望在那儿见到你。"],"full_text_cn":"亲爱的Toni，我写信给你是因为这周六我要去游泳。游泳池在市中心的体育馆里，我们可以在入口处碰面。希望在那儿见到你。","pass_score":60},{"id":"w6-fri-mc","name_cn":"How much / How many","type":"multiple_choice","duration":5,"questions":[{"id":"w6-fri-mc1","type":"choice","question":"___ sweets would you like? — A lot. I love them!","options":["How much","How many","How long","How often"],"answer":1,"explanation_cn":"sweets 糖果，可数复数 → How many；回答 A lot。"},{"id":"w6-fri-mc2","type":"choice","question":"___ bananas do you eat in a week? — Only a few. One or two, maybe.","options":["How much","How many","How long","How often"],"answer":1,"explanation_cn":"bananas 可数复数 → How many；回答用 a few（修饰可数）。"},{"id":"w6-fri-mc3","type":"choice","question":"___ pasta would you like? — Just a little. I'm not very hungry.","options":["How much","How many","How long","How often"],"answer":0,"explanation_cn":"pasta 意面，不可数 → How much；a little 修饰不可数名词。"},{"id":"w6-fri-mc4","type":"choice","question":"___ ice cream would you like? — A little, please. It's my favourite!","options":["How much","How many","How long","How often"],"answer":0,"explanation_cn":"ice cream 这里按不可数用 → How much；A little 一点点。"},{"id":"w6-fri-mc5","type":"choice","question":"___ bread have we got? — Only a little. We need to buy some.","options":["How much","How many","How long","How often"],"answer":0,"explanation_cn":"bread 面包，不可数 → How much。"},{"id":"w6-fri-mc6","type":"choice","question":"___ oranges are you going to buy? — None. I haven't got any money in my bag.","options":["How much","How many","How long","How often"],"answer":1,"explanation_cn":"oranges 可数复数 → How many；None 一个也没有。"}]},{"id":"w6-fri-grammar","name_cn":"改错小医生","type":"grammar","duration":10,"questions":[{"id":"w6-fri-gr1","type":"choice","question":"改错：Both of us is students. 哪个改法是对的？","options":["is→are","us→we","of→for","students→student"],"answer":0,"explanation_cn":"both of us / both of them… 作主语是复数概念，动词用 are。"},{"id":"w6-fri-gr2","type":"choice","question":"改错：There aren't some apples in the box. 哪个改法是对的？","options":["some→any","aren't→isn't","box→boxes","There→Here"],"answer":0,"explanation_cn":"否定句里 some 要改成 any；apples 是复数，aren't 本身没错。"},{"id":"w6-fri-gr3","type":"choice","question":"改错：Could you give me any food? 哪个改法是对的？","options":["any→some","food→foods","give→gives","me→my"],"answer":0,"explanation_cn":"Could you…? 是委婉请求，希望对方答应，要用 some。"},{"id":"w6-fri-gr4","type":"choice","question":"改错：Both of them likes playing basketball. 哪个改法是对的？","options":["likes→like","them→they","playing→play","Both→All"],"answer":0,"explanation_cn":"both of them 是复数，动词不加 s：like。"},{"id":"w6-fri-gr5","type":"choice","question":"改错：All of us is keen on jazz. 哪个改法是对的？","options":["is→are","us→we","on→in","keen→keenly"],"answer":0,"explanation_cn":"all of us（我们所有人）是复数 → are。"}]},{"id":"w6-fri-choice2","name_cn":"a few / a little · some / any","type":"multiple_choice","duration":5,"questions":[{"id":"w6-fri-mcq1","type":"choice","question":"___ sugar would you like in your milk?","options":["How much","How many","A few","Many"],"answer":0,"explanation_cn":"sugar 糖，不可数 → How much。"},{"id":"w6-fri-mcq2","type":"choice","question":"There are still ___ carrots in the fridge. We can make soup with them.","options":["a few","a little","much","any"],"answer":0,"explanation_cn":"carrots 可数复数 → a few；a little 只修饰不可数。"},{"id":"w6-fri-mcq3","type":"choice","question":"Is there ___ butter left for the cake?","options":["any","a","an","many"],"answer":0,"explanation_cn":"butter 黄油不可数，不能用 a；一般疑问句用 any。"}]},{"id":"w6-fri-listening","name_cn":"听力：听对话 + 选图 + 听写","type":"listening","duration":5,"questions":[{"id":"w6-fri-ls1","type":"choice","question":"Listen to the dialogue. Why do people eat zongzi?","audio_text":"Girl: Dad, why do we eat zongzi at the Dragon Boat Festival? Dad: Because we want to remember the poet Qu Yuan. Girl: And what are those long boats for? Dad: They are for the dragon boat races.","options":["To remember Qu Yuan","To welcome spring","To thank the farmers","To celebrate a birthday"],"answer":0,"explanation_cn":"爸爸说 Because we want to remember the poet Qu Yuan（为了纪念诗人屈原）。后半段说的是龙舟，不是粽子的用意。"},{"id":"w6-fri-ls2","type":"choice","question":"Listen to the dialogue. When did Grandma learn to make zongzi?","audio_text":"Boy: Can you make zongzi, Grandma? Grandma: Yes, I learned it from my mother when I was ten. Boy: It looks difficult. Grandma: It is easy once you try.","options":["When she was ten","Last year","When she was twenty","This morning"],"answer":0,"explanation_cn":"奶奶说 I learned it from my mother when I was ten（十岁时跟妈妈学的）。"},{"id":"w6-fri-ls3","type":"choice","question":"Which picture matches the sentence you hear?","audio_text":"We watched the dragon boat race on the river yesterday.","options":["🛶","🚗","✈️","🚲"],"picture_options":true,"answer":0,"explanation_cn":"句子里说的是 dragon boat race（龙舟比赛），船在河上，所以选 🛶。"},{"id":"w6-fri-ls4","type":"fill","question":"Listen and fill in the blank: Every year we cook more zongzi than we need and share them with our ___.","audio_text":"Every year we cook more zongzi than we need and share them with our friends.","answer":"friends","explanation_cn":"听到的是 share them with our friends（和朋友们分享），friends 是复数。"}]},{"id":"w6-fri-ket_pet","name_cn":"KET/PET题型","type":"ket_pet","duration":10,"questions":[{"id":"w6-fri-kp1","type":"choice","question":"KET: I'd like ___ ticket to Beijing, please.","options":["a","an","the","some"],"answer":0,"explanation_cn":"ticket 是可数名词单数，泛指「一张」用 a。"},{"id":"w6-fri-kp2","type":"choice","question":"KET: ___ is the ticket? — Twenty yuan.","options":["How much","How many","How long","How often"],"answer":0,"explanation_cn":"问价格用 How much；How many 问可数数量。"},{"id":"w6-fri-kp3","type":"choice","question":"PET: This is the station ___ we met last year.","options":["where","which","when","whose"],"answer":0,"explanation_cn":"先行词是地点 station，从句 we met 不缺宾语，缺地点状语，用 where。"},{"id":"w6-fri-kp4","type":"choice","question":"PET: The train was so crowded that we ___ stand all the way.","options":["had to","must","should","can"],"answer":0,"explanation_cn":"so...that 从句描述过去的情况，用 had to（不得不）表示过去的必须。"},{"id":"w6-fri-kp5","type":"choice","question":"PET: She asked me ___ I had finished the project.","options":["whether","that","what","which"],"answer":0,"explanation_cn":"宾语从句原本是一般疑问句，转述时用 whether/if 引导。"}]},{"id":"w6-fri-kb","name_cn":"写作关键词，敲一遍","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w6-fri-kb1","type":"fill","question":"粽子：d________ [填完整单词]","answer":"dumpling","explanation_cn":"dumpling 中间是 mpl，读 /ˈdʌmplɪŋ/；rice dumpling 就是粽子。"},{"id":"w6-fri-kb2","type":"fill","question":"节日：f_______ [填完整单词]","answer":"festival","explanation_cn":"festival 重音在第一个音节，读 /ˈfestɪvl/。"},{"id":"w6-fri-kb3","type":"fill","question":"比赛：r___ [填完整单词]","answer":"race","explanation_cn":"race 读 /reɪs/，dragon boat race 就是龙舟比赛。"},{"id":"w6-fri-kb4","type":"fill","question":"分享：s____ [填完整单词]","answer":"share","explanation_cn":"share sth. with sb. 和某人分享某物，读 /ʃeə/。"}]}]},{"day_cn":"周六","day_en":"Saturday","is_speaking_day":true,"total_duration":67,"theme_cn":"作文跟读 + AI口语 + 高频词汇 + 阅读理解 + 键盘拼写","modules":[{"id":"w6-sat-wd","name_cn":"作文跟读 · 背诵","type":"writing_drill","duration":6,"title":"中段抽读（邀请 · 锻炼 · 回复）","focus_cn":"Would you like to come with me? 要说到不用看提示","full_text":"Would you like to come with me? It would be great to do some exercise at the weekend. Let me know your idea.","cn_list":["你愿意和我一起来吗？","周末做些锻炼真是太好了。","告诉我你的想法吧。"],"full_text_cn":"你愿意和我一起来吗？周末做些锻炼真是太好了。告诉我你的想法吧。","pass_score":60},{"id":"w6-sat-speaking","name_cn":"AI口语练习","type":"speaking","duration":30,"questions":[{"id":"w6-sat-sp1","type":"choice","sentence":"Would you like to travel to space? Why or why not?","sentence_cn":"你想去太空旅行吗？为什么想，或者为什么不想？","options":["Yes, I would love to, because I want to see the Earth from above.","Space is very far away from us.","I watched a film about space last night.","There are many stars in the sky."],"answer":0,"pronunciation_tips":"would /wʊd/ 注意不要读成 will，from above 连读 /frəməˈbʌv/","explanation_cn":"Would you like to...? 的答句先用 Yes/No 表态，再给理由。A 表态 + 理由齐全。B、C、D 都没有表态。","explanation_en":"Answer 'Would you like to...?' with Yes or No first, then a reason. A does both; B, C and D never say whether they want to go.","answer_cn_hint":"先回答 Yes I would 或 No I wouldn't，再用 because 说理由。","options_cn":["想，我很愿意，因为我想从上面看看地球。","太空离我们非常远。","我昨晚看了一部关于太空的电影。","天空中有很多星星。"]},{"id":"w6-sat-sp2","type":"choice","sentence":"What do you usually do after dinner?","sentence_cn":"晚饭后你通常做什么？","options":["I usually take a walk with my dog and then read for a while.","I had dinner at half past six.","Dinner is the biggest meal of the day.","My mother cooks very well."],"answer":0,"pronunciation_tips":"usually /ˈjuːʒuəli/，take a walk 连读自然，for a while 意为「一会儿」","explanation_cn":"问「通常做什么」，要用一般现在时 + usually。A 说了两个习惯动作。B 说昨天几点吃饭；C 是常识；D 说的是妈妈。","explanation_en":"The question asks about a habit, so use the simple present with 'usually'. A lists two habits; B talks about one evening, C is a general fact and D describes the mother.","answer_cn_hint":"答句要说出习惯做的事，动词用原形，可以加 usually、often。","options_cn":["我通常和狗一起散散步，然后看一会儿书。","我六点半吃的晚饭。","晚饭是一天中最大的一餐。","我妈妈做饭很好吃。"]},{"id":"w6-sat-sp3","type":"choice","sentence":"How do you keep healthy in winter?","sentence_cn":"冬天你怎么保持健康？","options":["I drink warm water, wear thick clothes and go to bed early.","Winter is colder than autumn.","I was ill last winter for a week.","Many people like snow."],"answer":0,"pronunciation_tips":"thick /θɪk/ 舌尖轻触上齿，healthy /ˈhelθi/ 注意 th 音","explanation_cn":"问「怎么保持健康」，要给出具体做法。A 给了三条：喝温水、穿厚衣、早睡。B 讲天气；C 说生病；D 说别人喜欢雪。","explanation_en":"The question asks for ways to stay healthy, so list concrete habits. A gives three; B describes the weather, C mentions being ill and D talks about other people.","answer_cn_hint":"用一般现在时说出两三个做法，比如 drink warm water、wear thick clothes。","options_cn":["我喝温水、穿厚衣服，还很早睡觉。","冬天比秋天冷。","去年冬天我病了一个星期。","很多人喜欢雪。"]},{"id":"w6-sat-sp4","type":"choice","sentence":"What is the best way for you to learn new words?","sentence_cn":"对你来说，学新单词最好的方法是什么？","options":["The best way for me is to use them in a sentence of my own.","There are many words in English.","I learned twenty words last week.","My dictionary is very heavy."],"answer":0,"pronunciation_tips":"sentence /ˈsentəns/ 重音在前，of my own 连读","explanation_cn":"问「最好的方法」，答句要用 The best way is to... 给出方法。A 正确（自己造句）。B、C、D 都没给方法。","explanation_en":"The question asks for the best method, so answer with 'The best way is to...'. A gives a method; the others give facts instead.","answer_cn_hint":"用 The best way for me is to + 动词原形，说一个具体做法。","options_cn":["对我来说最好的方法是用它们造一个自己的句子。","英语里有很多单词。","我上周学了二十个单词。","我的词典很重。"]},{"id":"w6-sat-sp5","type":"choice","sentence":"Who do you admire most, and why?","sentence_cn":"你最敬佩谁？为什么？","options":["I admire my grandfather, because he taught himself English at sixty.","There are five people in my family.","My teacher gave us a lot of homework.","I met him at the school gate."],"answer":0,"pronunciation_tips":"admire /ədˈmaɪə/ 重音在第二音节，himself 注意重读 self","explanation_cn":"要求介绍一个敬佩的人，要说出是谁 + 为什么。A 说了 grandfather 和原因。B 说家里人数；C 说作业；D 说见面地点。","explanation_en":"Name the person and explain why you admire them. A gives both; B, C and D do not describe anyone you admire.","answer_cn_hint":"先说是谁，再用 because 说一件他做过的事，这样最有说服力。","options_cn":["我敬佩我爷爷，因为他六十岁自学了英语。","我家有五口人。","老师给我们布置了很多作业。","我在校门口遇见了他。"]}]},{"id":"w6-sat-vocab","name_cn":"高频词汇","type":"vocabulary_game","duration":5,"words":[{"word":"astronaut","phonetic":"/ˈæstrənɔːt/","meaning":"宇航员","emoji":"👨‍🚀","example_en":"The astronaut waved to us from the window.","example_cn":"宇航员从窗口向我们挥手。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🌀","🎯","👨‍🚀","📡"],"answer":2},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🔬","📡","👨‍🚀","🌀"],"answer":2},{"type":"meaning_choice","prompt":"astronaut 是什么意思？（1/2）","options":["失重的","实验室","宇航员","信号"],"answer":2},{"type":"meaning_choice","prompt":"astronaut 是什么意思？（2/2）","options":["失重的","任务","信号","宇航员"],"answer":3},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: ast__naut","answer":"ro"}],"letters":["a","s","t","r","o","n","a","u","t"],"syllables":["as","tro","naut"],"hint_cn":"坐火箭上天工作的人"},{"word":"weightless","phonetic":"/ˈweɪtləs/","meaning":"失重的","emoji":"🌀","example_en":"Water floats in the air because it is weightless there.","example_cn":"水在空中飘着，因为那里是失重的。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🎯","📡","🌀","👨‍🚀"],"answer":2},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🌀","📡","🎯","🔬"],"answer":0},{"type":"meaning_choice","prompt":"weightless 是什么意思？（1/2）","options":["任务","信号","失重的","实验室"],"answer":2},{"type":"meaning_choice","prompt":"weightless 是什么意思？（2/2）","options":["失重的","实验室","信号","宇航员"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: weig__less","answer":"ht"}],"letters":["w","e","i","g","h","t","l","e","s","s"],"syllables":["weight","less"],"hint_cn":"在太空里身体轻飘飘的"},{"word":"mission","phonetic":"/ˈmɪʃn/","meaning":"任务","emoji":"🎯","example_en":"The team finished the six-month mission in space.","example_cn":"这支队伍完成了为期六个月的太空任务。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["👨‍🚀","📡","🎯","🌀"],"answer":2},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🎯","🌀","📡","🔬"],"answer":0},{"type":"meaning_choice","prompt":"mission 是什么意思？（1/2）","options":["任务","失重的","信号","实验室"],"answer":0},{"type":"meaning_choice","prompt":"mission 是什么意思？（2/2）","options":["宇航员","任务","实验室","失重的"],"answer":1},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: mi__ion","answer":"ss"}],"letters":["m","i","s","s","i","o","n"],"syllables":["mis","sion"],"hint_cn":"上头交给你必须完成的一件事"},{"word":"signal","phonetic":"/ˈsɪɡnəl/","meaning":"信号","emoji":"📡","example_en":"The phone signal is weak in the mountains.","example_cn":"山里手机信号很弱。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["📡","🌀","🎯","🔬"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🌀","📡","🔬","🎯"],"answer":1},{"type":"meaning_choice","prompt":"signal 是什么意思？（1/2）","options":["任务","信号","实验室","宇航员"],"answer":1},{"type":"meaning_choice","prompt":"signal 是什么意思？（2/2）","options":["失重的","信号","宇航员","实验室"],"answer":1},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: si__al","answer":"gn"}],"letters":["s","i","g","n","a","l"],"syllables":["sig","nal"],"hint_cn":"手机格数变少时说的那个词"},{"word":"laboratory","phonetic":"/ləˈbɒrətri/","meaning":"实验室","emoji":"🔬","example_en":"We did the water test in the school laboratory.","example_cn":"我们在学校实验室做了水质测试。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["📡","🔬","👨‍🚀","🌀"],"answer":1},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["📡","🎯","🔬","👨‍🚀"],"answer":2},{"type":"meaning_choice","prompt":"laboratory 是什么意思？（1/2）","options":["失重的","实验室","任务","宇航员"],"answer":1},{"type":"meaning_choice","prompt":"laboratory 是什么意思？（2/2）","options":["任务","宇航员","实验室","信号"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: labo__tory","answer":"ra"}],"letters":["l","a","b","o","r","a","t","o","r","y"],"syllables":["la","bor","a","to","ry"],"hint_cn":"做科学实验的房间"}]},{"id":"w6-sat-mc","name_cn":"代词","type":"multiple_choice","duration":5,"questions":[{"id":"w6-sat-mc1","type":"choice","question":"—Which one would you like, coffee or orange juice? —___. I just want something to eat.","options":["Coffee","Both","Orange juice","Neither"],"answer":3,"explanation_cn":"咖啡和橙汁两个都不要 → Neither（两者都不）；Both 是两个都要。"},{"id":"w6-sat-mc2","type":"choice","question":"This is my brother. ___ name is Tom.","options":["His","He","Him","Its"],"answer":0,"explanation_cn":"修饰名词 name 要用形容词性物主代词 His；he 是主格、him 是宾格。"},{"id":"w6-sat-mc3","type":"choice","question":"My best friend is Alice. ___ is a dancer.","options":["She","Her","Hers","It"],"answer":0,"explanation_cn":"作主语用主格 She；her 是宾格，hers 是名词性物主代词。"},{"id":"w6-sat-mc4","type":"choice","question":"The pencil is ___. Tom left it here yesterday.","options":["his","him","he","it"],"answer":0,"explanation_cn":"\"是他的\"后面不再跟名词 → 名词性物主代词 his。"},{"id":"w6-sat-mc5","type":"choice","question":"___ father is a pilot. I admire him very much.","options":["My","He","Him","I"],"answer":0,"explanation_cn":"修饰名词 father 用形容词性物主代词 My（我的）。"}]},{"id":"w6-sat-grammar","name_cn":"some / any（2）","type":"grammar","duration":10,"questions":[{"id":"w6-sat-gr1","type":"fill","question":"Are there ___ books on the table?","answer":"some","explanation_cn":"一般疑问句多用 any，但说话人盼着回答\"有\"、或是在提议时，问句也用 some。"},{"id":"w6-sat-gr2","type":"fill","question":"You can take ___ photos in the park.","answer":"some","explanation_cn":"向对方提议、提供东西时用 some。"},{"id":"w6-sat-gr3","type":"fill","question":"Can I ask you ___ questions?","answer":"some","explanation_cn":"Can I…? 是向别人提请求，希望对方说\"好\"，用 some 不用 any。"},{"id":"w6-sat-gr4","type":"fill","question":"There are ___ interesting places in this city.","answer":"some","explanation_cn":"肯定陈述句用 some；places 可数复数，be 动词用 are。"}]},{"id":"w6-sat-choice2","name_cn":"词组填空","type":"multiple_choice","duration":5,"questions":[{"id":"w6-sat-mcq1","type":"fill","question":"词组补充——有能力做某事：be ___ to do sth","answer":"able","explanation_cn":"be able to do sth 有能力做某事。"},{"id":"w6-sat-mcq2","type":"fill","question":"词组补充——害怕：be ___ of","answer":"afraid","explanation_cn":"be afraid of 害怕……。"},{"id":"w6-sat-mcq3","type":"fill","question":"词组补充——同意：___ with","answer":"agree","explanation_cn":"agree with sb 同意某人（的意见）。"},{"id":"w6-sat-mcq4","type":"fill","question":"词组补充——很久以前：a long time ___","answer":"ago","explanation_cn":"a long time ago 很久以前。"}]},{"id":"w6-sat-kb","name_cn":"今天学的词，敲一遍","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w6-sat-kb1","type":"fill","question":"宇航员：a________ [填完整单词]","answer":"astronaut","explanation_cn":"astro 表示「星星」，naut 表示「航行的人」，读 /ˈæstrənɔːt/。"},{"id":"w6-sat-kb2","type":"fill","question":"失重的：w_________ [填完整单词]","answer":"weightless","explanation_cn":"weight（重量）+ less（没有）= 失重的，读 /ˈweɪtləs/。"},{"id":"w6-sat-kb3","type":"fill","question":"任务：m______ [填完整单词]","answer":"mission","explanation_cn":"mission 结尾是 sion，读 /ʃn/，注意两个 s。"},{"id":"w6-sat-kb4","type":"fill","question":"信号：s______ [填完整单词]","answer":"signal","explanation_cn":"signal 中间是 gn，g 不发音，读 /ˈsɪɡnəl/。"}]}]},{"day_cn":"周日","day_en":"Sunday","is_speaking_day":false,"total_duration":27,"theme_cn":"作文跟读 + 高频词汇 + 完形填空 + 键盘拼写","modules":[{"id":"w6-sun-wd","name_cn":"作文跟读 · 背诵","type":"writing_drill","duration":6,"title":"最长的两句（集合地点 · 交通）","focus_cn":"这两句最长，读顺了整封信就都顺了；试着不看文字说出来","full_text":"The swimming pool is at the stadium downtown, and we can meet at the entrance. I will go there by bike because the weather will be good on Saturday.","cn_list":["游泳池在市中心的体育馆里，我们可以在入口处碰面。","我打算骑自行车去，因为周六天气会很好。"],"full_text_cn":"游泳池在市中心的体育馆里，我们可以在入口处碰面。我打算骑自行车去，因为周六天气会很好。","pass_score":60},{"id":"w6-sun-vocab","name_cn":"高频词汇","type":"vocabulary_game","duration":5,"words":[{"word":"payment","phonetic":"/ˈpeɪmənt/","meaning":"付款","emoji":"💳","example_en":"The payment went through in a second.","example_cn":"付款一秒钟就完成了。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🔢","👛","💳","👍"],"answer":2},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["👛","🔢","💳","📷"],"answer":2},{"type":"meaning_choice","prompt":"payment 是什么意思？（1/2）","options":["方便的","钱包","数字的","付款"],"answer":3},{"type":"meaning_choice","prompt":"payment 是什么意思？（2/2）","options":["付款","方便的","数字的","钱包"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: pa__ent","answer":"ym"}],"letters":["p","a","y","m","e","n","t"],"syllables":["pay","ment"],"hint_cn":"买东西把钱给出去这一步"},{"word":"wallet","phonetic":"/ˈwɒlɪt/","meaning":"钱包","emoji":"👛","example_en":"He took a photo of his card and put it in his wallet.","example_cn":"他给卡拍了照，然后放进钱包。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["👛","🔢","👍","📷"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["📷","💳","👛","🔢"],"answer":2},{"type":"meaning_choice","prompt":"wallet 是什么意思？（1/2）","options":["扫描","付款","数字的","钱包"],"answer":3},{"type":"meaning_choice","prompt":"wallet 是什么意思？（2/2）","options":["钱包","方便的","付款","数字的"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: wa__et","answer":"ll"}],"letters":["w","a","l","l","e","t"],"syllables":["wal","let"],"hint_cn":"装钱和卡的小包"},{"word":"scan","phonetic":"/skæn/","meaning":"扫描","emoji":"📷","example_en":"Please scan this code before you pay.","example_cn":"付款前请扫一下这个码。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🔢","👛","👍","📷"],"answer":3},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🔢","👛","👍","📷"],"answer":3},{"type":"meaning_choice","prompt":"scan 是什么意思？（1/2）","options":["方便的","付款","扫描","数字的"],"answer":2},{"type":"meaning_choice","prompt":"scan 是什么意思？（2/2）","options":["扫描","付款","钱包","方便的"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: s__n","answer":"ca"}],"letters":["s","c","a","n"],"syllables":["scan"],"hint_cn":"用镜头对着码照一下"},{"word":"digital","phonetic":"/ˈdɪdʒɪtl/","meaning":"数字的","emoji":"🔢","example_en":"Most students now read digital books on a tablet.","example_cn":"现在大多数学生在平板上读电子书。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🔢","💳","👛","👍"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🔢","👍","💳","📷"],"answer":0},{"type":"meaning_choice","prompt":"digital 是什么意思？（1/2）","options":["扫描","付款","数字的","方便的"],"answer":2},{"type":"meaning_choice","prompt":"digital 是什么意思？（2/2）","options":["付款","方便的","数字的","扫描"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: di__tal","answer":"gi"}],"letters":["d","i","g","i","t","a","l"],"syllables":["di","gi","tal"],"hint_cn":"跟电脑、网络有关的那种"},{"word":"convenient","phonetic":"/kənˈviːniənt/","meaning":"方便的","emoji":"👍","example_en":"Paying by phone is convenient for busy people.","example_cn":"用手机付款对忙碌的人来说很方便。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["👍","👛","📷","💳"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["👛","📷","👍","💳"],"answer":2},{"type":"meaning_choice","prompt":"convenient 是什么意思？（1/2）","options":["数字的","钱包","方便的","扫描"],"answer":2},{"type":"meaning_choice","prompt":"convenient 是什么意思？（2/2）","options":["钱包","付款","数字的","方便的"],"answer":3},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: conv__ient","answer":"en"}],"letters":["c","o","n","v","e","n","i","e","n","t"],"syllables":["con","ve","nient"],"hint_cn":"省事、不麻烦"}]},{"id":"w6-sun-cloze","name_cn":"完形填空","type":"cloze","duration":10,"passage":"Last Saturday I went to the community library as a 1___. The librarian, Ms Chen, showed me around and gave me a simple job. My work was to put the returned books back in the right 2___, and at first I made a few mistakes, but she told me to read the 3___ on each cover carefully. By noon I had finished two shelves. A little girl asked me for a story about 4___, so I found one with lovely pictures of pandas. In the afternoon we read aloud to 5___ children who came with their parents. When I left, Ms Chen smiled and said I had done a good 6___.","questions":[{"id":"w6-sun-cz1","type":"choice","question":"1___","options":["volunteer","visitor","driver","painter"],"answer":0,"explanation_cn":"去社区图书馆帮忙做事的人是志愿者 volunteer。visitor 只表示参观者。"},{"id":"w6-sun-cz2","type":"choice","question":"2___","options":["order","price","cover","shelf"],"answer":0,"explanation_cn":"put the books back in the right order 按正确顺序放回书，与后文看标签对应。"},{"id":"w6-sun-cz3","type":"choice","question":"3___","options":["label","picture","story","colour"],"answer":0,"explanation_cn":"封面上贴的标签 label 写着编号，用来判断该放哪。"},{"id":"w6-sun-cz4","type":"choice","question":"4___","options":["animals","weather","sports","music"],"answer":0,"explanation_cn":"下文说 pictures of pandas（熊猫图片），所以是动物的故事。"},{"id":"w6-sun-cz5","type":"choice","question":"5___","options":["younger","taller","richer","quieter"],"answer":0,"explanation_cn":"跟父母一起来的、需要别人读故事的孩子，是更小的孩子 younger children。"},{"id":"w6-sun-cz6","type":"choice","question":"6___","options":["job","meal","game","trip"],"answer":0,"explanation_cn":"do a good job 干得好，是固定搭配。"}]},{"id":"w6-sun-kb","name_cn":"今天学的词，敲一遍","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w6-sun-kb1","type":"fill","question":"付款：p______ [填完整单词]","answer":"payment","explanation_cn":"pay + ment 变名词，payment 读 /ˈpeɪmənt/。"},{"id":"w6-sun-kb2","type":"fill","question":"钱包：w_____ [填完整单词]","answer":"wallet","explanation_cn":"wallet 读 /ˈwɒlɪt/，注意两个 l 和一个 t。"},{"id":"w6-sun-kb3","type":"fill","question":"扫描：s____ [填完整单词]","answer":"scan","explanation_cn":"scan 是重读闭音节，双写 n 再加 ing：scanning。"}]}]}];
const WEEK7 = [{"day_cn":"周一","day_en":"Monday","is_speaking_day":true,"total_duration":57,"theme_cn":"作文跟读 + AI口语 + Exercise02词汇 + 阅读理解 + 键盘拼写","modules":[{"id":"w7-mon-wd","name_cn":"作文跟读 · 背诵","type":"writing_drill","duration":6,"title":"第 1~2 句 · 开头与邀约","focus_cn":"先把 Dear Lucy 称呼和第一句读顺，再接 We can meet at your home.","full_text":"Dear Lucy, I am so happy to go shopping with you tomorrow. We can meet at your home.","cn_list":["亲爱的Lucy，明天能和你一起去购物我太开心了。","我们可以在你家碰面。"],"blank_list":["shopping","at"],"blank_cn_list":["购物","小地点前用的介词「在」"],"full_text_cn":"亲爱的Lucy，明天能和你一起去购物我太开心了。我们可以在你家碰面。","pass_score":60},{"id":"w7-mon-speaking","name_cn":"AI口语练习","type":"speaking","duration":30,"questions":[{"id":"w7-mon-sp1","type":"choice","sentence":"Have you ever travelled on a boat along a river or a lake?","sentence_cn":"你坐过船在河上或湖上游玩吗？","options":["Yes, I took a boat on the West Lake last summer, and the water was very clear.","The West Lake is a lake in Hangzhou.","Most small boats are made of wood.","I will go to the lake with my cousin tomorrow."],"answer":0,"pronunciation_tips":"travelled /ˈtrævld/ 词尾 d 很轻，along 读 /əˈlɒŋ/，clear 里的 /ɪə/ 要滑动","explanation_cn":"问的是「你坐过吗 + 什么感觉」，答句要表态再说经历。A 有 Yes、时间地点和感受；B、C 是常识介绍；D 说的是明天的计划，都没回答「坐过没有」。","answer_cn_hint":"先用 Yes 或 No 表态，再说什么时候、在哪里坐的船，最后补一句感受。","options_cn":["坐过，去年夏天我在西湖坐了船，水非常清。","西湖是杭州的一个湖。","大多数小船是用木头做的。","明天我要和表哥去湖边。"]},{"id":"w7-mon-sp2","type":"choice","sentence":"Why do people build canals?","sentence_cn":"人们为什么要修运河？","options":["People build canals so that boats can carry heavy things between cities.","Canals are usually full of water all year round.","Some canals in China are more than one thousand years old.","I like watching boats go slowly along the canal."],"answer":0,"pronunciation_tips":"canal /kəˈnæl/ 重音在第二音节，so that 连读 /səʊðət/，heavy /ˈhevi/ 注意 v 的唇齿音","explanation_cn":"Why 问原因，答句要用 because 或 so that 说出目的。A 说出了运货这个目的；B、C 是描述事实；D 说的是自己的喜好，都没有回答「为什么」。","answer_cn_hint":"用 …so that… 或 because 讲出目的，比如运货物、送粮食。","options_cn":["人们修运河是为了让船在城市之间运送很重的东西。","运河通常一年到头都装满了水。","中国有些运河已经有一千多年历史了。","我喜欢看船沿着运河慢慢开。"]},{"id":"w7-mon-sp3","type":"choice","sentence":"Which do you like better, travelling by train or by boat?","sentence_cn":"你更喜欢哪个：坐火车旅行还是坐船旅行？","options":["I like travelling by train better, because it is fast and I can read on the way.","Trains and boats are both very old inventions.","I went to Shanghai by train with my aunt last year.","My uncle works on a big boat near the sea."],"answer":0,"pronunciation_tips":"travelling 英式双写 l，better 里的 tt 在美音里读成轻快的 /d/，because 重音在后","explanation_cn":"这是二选一的问题，要先选一个再给理由。A 选了火车并说明原因；B 只是比较年代；C 讲一次经历；D 说叔叔的工作，都没有做选择。","answer_cn_hint":"先说 I like … better，再用 because 说一条理由，两边都要说到。","options_cn":["我更喜欢坐火车旅行，因为它很快，我还能在路上看书。","火车和船都是很老的发明。","去年我和姑姑坐火车去了上海。","我叔叔在海边的一艘大船上工作。"]},{"id":"w7-mon-sp4","type":"choice","sentence":"If you could visit one place along the old canal, where would you go?","sentence_cn":"如果可以去运河沿线的某个地方，你会去哪里？","options":["I would go to Suzhou, because I want to see the old stone bridges there.","The canal is about 1,800 kilometres long.","Suzhou is a beautiful city in the south of China.","I went to Suzhou with my parents by car."],"answer":0,"pronunciation_tips":"would /wʊd/ 不要读成 will，Suzhou 读 /suːˈdʒəʊ/，bridges /ˈbrɪdʒɪz/ 词尾要出声","explanation_cn":"这是假设句，答句要用 I would go to… 说出地点，再给理由。A 两项都有；B、C 是客观介绍；D 说的是真实发生过的事，时态不对。","answer_cn_hint":"用 I would go to + 地名，再用 because 说想在那里看什么、做什么。","options_cn":["我会去苏州，因为我想看看那里古老的石桥。","这条运河大约有一千八百公里长。","苏州是中国南方一座美丽的城市。","我和爸爸妈妈开车去过苏州。"]},{"id":"w7-mon-sp5","type":"choice","sentence":"How can we keep the water in rivers and canals clean?","sentence_cn":"我们怎样让河流和运河里的水保持干净？","options":["We can stop throwing rubbish into the river and use fewer plastic bags.","Water is very important for every living thing.","The river near my home is wide and deep.","There are many fish in the river this year."],"answer":0,"pronunciation_tips":"rubbish /ˈrʌbɪʃ/ 注意 sh 音，plastic /ˈplæstɪk/ 重音在前，fewer 和 less 别混用","explanation_cn":"How 问方法，答句要给具体做法。A 给了两条（不丢垃圾、少用塑料袋）；B 是道理；C、D 是描述，都没有给出办法。","answer_cn_hint":"用 We can + 动词原形说出两三件具体的事，比如不丢垃圾、多种树。","options_cn":["我们可以不再往河里扔垃圾，还可以少用塑料袋。","水对每一种生物都非常重要。","我家附近的河又宽又深。","今年河里的鱼很多。"]}]},{"id":"w7-mon-vocab","name_cn":"高频词汇","type":"vocabulary_game","duration":5,"words":[{"word":"bedroom","phonetic":"/ˈbedruːm/","meaning":"卧室","emoji":"🛏️","example_en":"There is a big bed in my bedroom.","example_cn":"我的卧室里有一张大床。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🧑‍💼","🛁","🏹","🛏️"],"answer":3},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["📰","🛏️","🧑‍💼","🛁"],"answer":1},{"type":"meaning_choice","prompt":"bedroom 是什么意思？（1/2）","options":["箭","文章","卧室","浴室"],"answer":2},{"type":"meaning_choice","prompt":"bedroom 是什么意思？（2/2）","options":["助手；店员","卧室","箭","文章"],"answer":1},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: be__oom","answer":"dr"}],"letters":["b","e","d","r","o","o","m"],"syllables":["bed","room"],"hint_cn":"bed 是床，睡觉用的那间房"},{"word":"bathroom","phonetic":"/ˈbɑːθruːm/","meaning":"浴室","emoji":"🛁","example_en":"He takes a shower in the bathroom every morning.","example_cn":"他每天早上在浴室里洗澡。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["📰","🛁","🏹","🧑‍💼"],"answer":1},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🛏️","📰","🧑‍💼","🛁"],"answer":3},{"type":"meaning_choice","prompt":"bathroom 是什么意思？（1/2）","options":["卧室","箭","浴室","文章"],"answer":2},{"type":"meaning_choice","prompt":"bathroom 是什么意思？（2/2）","options":["助手；店员","文章","浴室","卧室"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: bat__oom","answer":"hr"}],"letters":["b","a","t","h","r","o","o","m"],"syllables":["bath","room"],"hint_cn":"bath 是洗澡，洗澡用的那间房"},{"word":"assistant","phonetic":"/əˈsɪstənt/","meaning":"助手；店员","emoji":"🧑‍💼","example_en":"The shop assistant helped me find the right shoes.","example_cn":"店员帮我找到了合适的鞋子。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🏹","📰","🛏️","🧑‍💼"],"answer":3},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🏹","🧑‍💼","📰","🛁"],"answer":1},{"type":"meaning_choice","prompt":"assistant 是什么意思？（1/2）","options":["浴室","卧室","箭","助手；店员"],"answer":3},{"type":"meaning_choice","prompt":"assistant 是什么意思？（2/2）","options":["浴室","卧室","助手；店员","文章"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: ass__tant","answer":"is"}],"letters":["a","s","s","i","s","t","a","n","t"],"syllables":["as","sis","tant"],"hint_cn":"assist 是帮忙，店里帮你的那个人"},{"word":"article","phonetic":"/ˈɑːtɪkl/","meaning":"文章","emoji":"📰","example_en":"I read an article about pandas in the newspaper.","example_cn":"我在报纸上读了一篇关于熊猫的文章。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["📰","🛏️","🧑‍💼","🏹"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["📰","🧑‍💼","🏹","🛏️"],"answer":0},{"type":"meaning_choice","prompt":"article 是什么意思？（1/2）","options":["助手；店员","浴室","文章","卧室"],"answer":2},{"type":"meaning_choice","prompt":"article 是什么意思？（2/2）","options":["文章","卧室","助手；店员","浴室"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: ar__cle","answer":"ti"}],"letters":["a","r","t","i","c","l","e"],"syllables":["ar","ti","cle"],"hint_cn":"报纸或杂志上的一篇文字"},{"word":"arrow","phonetic":"/ˈærəʊ/","meaning":"箭","emoji":"🏹","example_en":"The hunter hit the target with one arrow.","example_cn":"他拉开弓，一击就命中了靶心。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🧑‍💼","🛏️","🏹","🛁"],"answer":2},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🧑‍💼","📰","🛏️","🏹"],"answer":3},{"type":"meaning_choice","prompt":"arrow 是什么意思？（1/2）","options":["浴室","文章","箭","卧室"],"answer":2},{"type":"meaning_choice","prompt":"arrow 是什么意思？（2/2）","options":["文章","箭","助手；店员","卧室"],"answer":1},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: a__ow","answer":"rr"}],"letters":["a","r","r","o","w"],"syllables":["ar","row"],"hint_cn":"一头尖、能射出去的细棍"}]},{"id":"w7-mon-reading","name_cn":"阅读理解 · 京杭大运河","type":"reading","duration":10,"passage":"The Grand Canal of China is the longest man-made waterway in the world, and it runs from Beijing in the north to Hangzhou in the south. It is about 1,800 kilometres long, which is longer than many big rivers. People began to dig it more than 2,000 years ago, and the work took hundreds of years. In the old days, boats carried rice, silk and salt along the canal to the capital. Today the canal is still full of water, and visitors can take a boat trip to see the old stone bridges. Last spring my class went to the canal museum in Hangzhou and learned how the water gates work.","passage_cn":"中国的京杭大运河是世界上最长的运河，它从北方的北京一直通到南方的杭州。它大约有一千八百公里长，比很多大河都长。人们在两千多年前就开始挖这条河，前后花了几百年的时间。古时候，船沿着运河把大米、丝绸和盐运到京城。今天运河里仍然满是水，游客可以坐船去看那些古老的石桥。去年春天我们班去了杭州的运河博物馆，学到了船闸是怎样工作的。","questions":[{"id":"w7-mon-rd1","type":"choice","question":"How long is the Grand Canal?","options":["About 1,800 kilometres","About 800 kilometres","About 18,000 kilometres","About 180 kilometres"],"answer":0,"explanation_cn":"第二句直接说 It is about 1,800 kilometres long（大约一千八百公里）。"},{"id":"w7-mon-rd2","type":"choice","question":"What did boats carry along the canal in the old days?","options":["Rice, silk and salt","Coal and wood","Cars and bikes","Books and chairs"],"answer":0,"explanation_cn":"第四句写 boats carried rice, silk and salt（大米、丝绸和盐），其他三项文中没提。"},{"id":"w7-mon-rd3","type":"choice","question":"Where did the writer's class go last spring?","options":["To the canal museum in Hangzhou","To the Great Wall in Beijing","To a science museum","To the seaside"],"answer":0,"explanation_cn":"最后一句说 my class went to the canal museum in Hangzhou（去了杭州的运河博物馆）。"}]},{"id":"w7-mon-kb","name_cn":"今天学的词，敲一遍","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w7-mon-kb1","type":"fill","question":"卧室：b_______ [填完整单词]","answer":"bedroom","explanation_cn":"bedroom = bed（床）+ room（房间），睡觉的房间。"},{"id":"w7-mon-kb2","type":"fill","question":"文章：a______ [填完整单词]","answer":"article","explanation_cn":"article 读 /ˈɑːtɪkl/，重音在最前面，结尾是 cle。"},{"id":"w7-mon-kb3","type":"fill","question":"箭；箭头：a____ [填完整单词]","answer":"arrow","explanation_cn":"arrow 读 /ˈærəʊ/，开头 ar-，结尾 -row，和「行/排」的 row 同音。"}]}]},{"day_cn":"周二","day_en":"Tuesday","is_speaking_day":false,"total_duration":37,"theme_cn":"作文跟读 + 阅读理解 + 代词语法 + 听力 + 键盘拼写","modules":[{"id":"w7-tue-wd","name_cn":"作文跟读 · 背诵","type":"writing_drill","duration":6,"title":"第 3~5 句 · 时间与交通","focus_cn":"Is 10 o'clock OK? 注意语调上扬；take a taxi 是打车","full_text":"Is 10 o'clock OK? Then we can take a taxi. I want to buy new football boots and some pairs of socks.","cn_list":["10点钟行吗？","然后我们可以打出租车去。","我想买新足球鞋和几双袜子。"],"blank_list":["is","taxi","boots"],"blank_cn_list":["问句开头的「是」（敲小写就行）","出租车","球场上穿的靴子"],"full_text_cn":"10点钟行吗？然后我们可以打出租车去。我想买新足球鞋和几双袜子。","pass_score":60},{"id":"w7-tue-reading","name_cn":"阅读理解 · 皮影戏","type":"reading","duration":10,"passage":"Shadow puppetry is an old Chinese art that is more than 2,000 years old. The puppets are made of thin leather, and workers cut and colour them by hand. Behind a white cloth screen, a lamp shines and makes the puppets' shadows dance. The puppeteer pulls small sticks and sings the story at the same time. One person can move three or four puppets and speak for all of them. In 2011 this art became a world treasure, and now some primary schools teach it in art classes.","passage_cn":"皮影戏是一门古老的中国艺术，已经有两千多年历史。皮影是用薄薄的皮革做的，工人用手工剪刻并上色。在一块白布后面，一盏灯照着，让皮影的影子跳起舞来。演皮影的人一边拉动小棍子，一边唱故事。一个人能同时操纵三四个皮影，还能替它们说话。二零一一年这门艺术成为世界级的宝贝，现在一些小学在美术课上教它。","questions":[{"id":"w7-tue-rd1","type":"choice","question":"What are the puppets made of?","options":["Thin leather","Thin paper","White cloth","Bamboo"],"answer":0,"explanation_cn":"第二句说 The puppets are made of thin leather（用薄皮革做的），白布只是幕布（screen）。"},{"id":"w7-tue-rd2","type":"choice","question":"What makes the shadows dance on the screen?","options":["A lamp behind the screen","The sun in the morning","A mirror on the wall","A computer program"],"answer":0,"explanation_cn":"第三句说 Behind a white cloth screen, a lamp shines（幕布后面有一盏灯照着），才有影子。"},{"id":"w7-tue-rd3","type":"choice","question":"How many puppets can one puppeteer move at the same time?","options":["Three or four","Only one","Ten or twelve","Two hundred"],"answer":0,"explanation_cn":"第五句写 One person can move three or four puppets（一个人能操纵三四个皮影）。"}]},{"id":"w7-tue-grammar","name_cn":"一般过去时（1）","type":"grammar","duration":10,"questions":[{"id":"w7-tue-gr1","type":"fill","question":"用括号里代词的适当形式填空：This is ___ (I) mother.","answer":"my","explanation_cn":"I 是主格「我」，这里要说「我的」妈妈，用形容词性物主代词 my。"},{"id":"w7-tue-gr2","type":"fill","question":"用括号里代词的适当形式填空：Look at these flowers. ___ (them) are beautiful.","answer":"they","explanation_cn":"空里缺的是主语，要用主格；them 是宾格，主格是 they，句首在屏幕上会自动大写，答案敲小写 they 就行。"},{"id":"w7-tue-gr3","type":"fill","question":"用括号里代词的适当形式填空：Please pass ___ (he) a book to read.","answer":"him","explanation_cn":"动词 pass 后面的人要用宾格，he 的宾格是 him：pass him a book 递给他一本书。"},{"id":"w7-tue-gr4","type":"fill","question":"用括号里代词的适当形式填空：This cat is not ___ (me); it is Lucy's.","answer":"mine","explanation_cn":"后面没有名词，要单独用名词性物主代词 mine = my cat。me 是宾格，不能当「我的」用。"},{"id":"w7-tue-gr5","type":"fill","question":"用括号里代词的适当形式填空：You cannot leave him alone; he is too young to stay with ___ (he).","answer":"himself","explanation_cn":"他自己陪他自己 → 反身代词 himself。主语是 he，反身代词用 himself。"},{"id":"w7-tue-gr6","type":"fill","question":"用括号里代词的适当形式填空：Miss White is my English teacher; I am ___ (she) student.","answer":"her","explanation_cn":"「她的学生」，名词前面用形容词性物主代词 her。"}]},{"id":"w7-tue-listening","name_cn":"听力练习","type":"listening","duration":5,"questions":[{"id":"w7-tue-ls1","type":"choice","question":"Listen to the dialogue. When does the puppet show start?","audio_text":"Girl: Dad, when does the shadow puppet show start? Dad: It starts at half past seven, so we should leave home at six. Girl: Great, I will finish my homework first.","options":["At half past seven","At six o'clock","At eight o'clock","At half past six"],"answer":0,"explanation_cn":"爸爸说 It starts at half past seven（七点半开始）；六点是出门的时间，别混。"},{"id":"w7-tue-ls2","type":"choice","question":"Which picture matches the sentence you hear?","audio_text":"The old man is pulling a small stick behind the white screen.","options":["🎭","🥁","🎻","🪕"],"picture_options":true,"answer":0,"explanation_cn":"句子里说的是 white screen（白幕）和老人在幕后拉小棍，是皮影戏，所以选 🎭。"},{"id":"w7-tue-ls3","type":"fill","question":"Listen and fill in the blank: The puppets are made of thin ___.","audio_text":"The puppets are made of thin leather, and they are cut by hand.","answer":"leather","explanation_cn":"听到 The puppets are made of thin leather（薄皮革），所以填 leather。"}]},{"id":"w7-tue-kb","name_cn":"阅读里的重点词，敲一遍","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w7-tue-kb1","type":"fill","question":"购物：s_______ [填完整单词]","answer":"shopping","explanation_cn":"shopping 双写 p 再加 ing：shop → shopping，本周作文第一句就是它。"},{"id":"w7-tue-kb2","type":"fill","question":"出租车：t___ [填完整单词]","answer":"taxi","explanation_cn":"taxi 读 /ˈtæksi/，三个音都很短，take a taxi 打车。"},{"id":"w7-tue-kb3","type":"fill","question":"他自己的：h_______ [填完整单词]","answer":"himself","explanation_cn":"him + self，反身代词；她自己用 herself，我自己用 myself。"}]}]},{"day_cn":"周三","day_en":"Wednesday","is_speaking_day":true,"total_duration":57,"theme_cn":"作文跟读 + AI口语 + Exercise02词汇 + 阅读理解 + 键盘拼写","modules":[{"id":"w7-wed-wd","name_cn":"作文跟读 · 背诵","type":"writing_drill","duration":6,"title":"第 6 句 · 结尾 + 全文回顾开头","focus_cn":"See you tomorrow! 读出开心的语气，结尾署名 Tom","full_text":"See you tomorrow! Tom Dear Lucy, I am so happy to go shopping with you tomorrow.","cn_list":["明天见！汤姆","亲爱的Lucy，明天能和你一起去购物我太开心了。"],"blank_list":["tomorrow","shopping"],"blank_cn_list":["明天","购物"],"full_text_cn":"明天见！汤姆亲爱的Lucy，明天能和你一起去购物我太开心了。","pass_score":60},{"id":"w7-wed-speaking","name_cn":"AI口语练习","type":"speaking","duration":30,"questions":[{"id":"w7-wed-sp1","type":"choice","sentence":"What do you think of the old arts in China, such as shadow puppetry?","sentence_cn":"你觉得皮影戏这样的中国老艺术怎么样？","options":["I think they are amazing, because a small puppet can tell a whole story.","There are many old arts in China.","I watched a cartoon about a cat yesterday.","My grandpa is seventy years old this year."],"answer":0,"pronunciation_tips":"amazing /əˈmeɪzɪŋ/ 重音在第二音节，puppetry /ˈpʌpɪtri/ 三个音节都要清楚","explanation_cn":"问的是「你觉得怎么样」，必须先表态再给理由。A 有 I think they are amazing + because；B 是客观叙述；C、D 完全没有说看法。","answer_cn_hint":"先说 I think they are …，再用 because 说一条理由，比如有意思、有历史。","options_cn":["我觉得它们很了不起，因为一个小皮影就能讲完一整个故事。","中国有很多古老的艺术。","我昨天看了一部关于猫的动画片。","我爷爷今年七十岁。"]},{"id":"w7-wed-sp2","type":"choice","sentence":"Would you like to learn shadow puppetry? Why?","sentence_cn":"你想学皮影戏吗？为什么？","options":["Yes, I would love to, because I want to make my own puppet and tell a story with it.","Shadow puppetry is performed behind a screen.","I am very busy with my homework this week.","Many visitors watch puppet shows in the museum."],"answer":0,"pronunciation_tips":"Would you 连读 /wʊdʒu/，puppet /ˈpʌpɪt/ 两个 p 只发一个音","explanation_cn":"Would you like to…? 要先答 Yes 或 No，再讲原因。A 两项都有；B 是知识；C 说忙但没表态；D 说别人，答非所问。","answer_cn_hint":"先回答 Yes, I would love to 或 No, thanks，再用 because 说原因。","options_cn":["想，我很愿意，因为我想自己做一个皮影，用它来讲故事。","皮影戏是在幕布后面表演的。","我这周作业很多，很忙。","很多游客在博物馆看皮影戏。"]},{"id":"w7-wed-sp3","type":"choice","sentence":"What do you usually do in your art class at school?","sentence_cn":"你们学校的美术课通常做什么？","options":["We usually draw pictures and sometimes make things with paper and clay.","My art teacher is a young woman.","I forgot to bring my colour pencils today.","There are forty students in my class."],"answer":0,"pronunciation_tips":"usually /ˈjuːʒuəli/ 中间读 /ʒ/，clay /kleɪ/ 是橡皮泥、黏土的意思","explanation_cn":"问「通常做什么」，要用一般现在时讲习惯。A 说了画画的两种常做的事；B、D 介绍人和班级；C 说今天的一次疏忽。","answer_cn_hint":"用 We usually + 动词原形，说出美术课上常做的两件事。","options_cn":["我们通常画画，有时候用纸和橡皮泥做手工。","我的美术老师是一位年轻的女老师。","我今天忘了带彩笔。","我们班有四十个学生。"]},{"id":"w7-wed-sp4","type":"choice","sentence":"Which is more interesting to you, watching a film or watching a puppet show?","sentence_cn":"对你来说，看电影和看皮影戏哪个更有意思？","options":["Watching a puppet show is more interesting, because the puppets are moved by real hands.","Films are shown in cinemas and on phones.","I watched two films during the holiday.","My cousin likes cartoon films very much."],"answer":0,"pronunciation_tips":"interesting /ˈɪntrəstɪŋ/ 重音在第一个音节，puppet 里的 t 要轻爆破","explanation_cn":"这是二选一，答句要选边并说明理由。A 选了皮影戏并给原因；B 讲电影的播放方式；C、D 说的是数量和别人，都没有比较。","answer_cn_hint":"用 … is more interesting, because … 先选一个再讲理由。","options_cn":["看皮影戏更有意思，因为皮影是真人的手在操纵的。","电影在电影院和手机上都能看到。","假期里我看了两部电影。","我表弟非常喜欢动画电影。"]},{"id":"w7-wed-sp5","type":"choice","sentence":"How do old arts become popular again with young people?","sentence_cn":"老艺术怎样才能重新在年轻人中流行起来？","options":["Old arts can become popular if schools teach them and videos show them in a fun way.","Old arts are hundreds of years old.","Some old arts are difficult to learn.","My teacher told us about an old art last week."],"answer":0,"pronunciation_tips":"popular /ˈpɒpjələ/ 重音在前，if 引导条件句时读得轻快","explanation_cn":"How 问方法，答句要给出做法。A 说了两条办法（学校教、视频拍得有趣）；B、C 是现状描述；D 说老师讲的内容，都没给办法。","answer_cn_hint":"用 … can … if … 说出办法，比如进课堂、拍短视频、做文创。","options_cn":["如果学校教这些老艺术，视频又把它拍得有趣，它们就能流行起来。","老艺术都有几百年历史了。","有些老艺术很难学。","上周老师给我们讲了一种老艺术。"]}]},{"id":"w7-wed-vocab","name_cn":"高频词汇","type":"vocabulary_game","duration":5,"words":[{"word":"barbecue","phonetic":"/ˈbɑːbɪkjuː/","meaning":"烧烤","emoji":"🍖","example_en":"A group of us will have a barbecue this weekend.","example_cn":"我们这群人这周末要去烧烤。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🎈","🏖️","🍖","👏"],"answer":2},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🏖️","👏","🍖","🏀"],"answer":2},{"type":"meaning_choice","prompt":"barbecue 是什么意思？（1/2）","options":["烧烤","篮球","气球","海边；海滨"],"answer":0},{"type":"meaning_choice","prompt":"barbecue 是什么意思？（2/2）","options":["观众","气球","烧烤","海边；海滨"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: bar__cue","answer":"be"}],"letters":["b","a","r","b","e","c","u","e"],"syllables":["bar","be","cue"],"hint_cn":"户外生火烤肉吃的那种聚会"},{"word":"seaside","phonetic":"/ˈsiːsaɪd/","meaning":"海边；海滨","emoji":"🏖️","example_en":"I am going to the seaside for a holiday this summer.","example_cn":"今年夏天我要去海边度假。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🎈","🍖","🏖️","🏀"],"answer":2},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🏀","🍖","👏","🏖️"],"answer":3},{"type":"meaning_choice","prompt":"seaside 是什么意思？（1/2）","options":["篮球","海边；海滨","气球","烧烤"],"answer":1},{"type":"meaning_choice","prompt":"seaside 是什么意思？（2/2）","options":["海边；海滨","烧烤","篮球","气球"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: se__ide","answer":"as"}],"letters":["s","e","a","s","i","d","e"],"syllables":["sea","side"],"hint_cn":"sea 是大海，大海旁边的度假地"},{"word":"audience","phonetic":"/ˈɔːdiəns/","meaning":"观众","emoji":"👏","example_en":"The actors said goodbye to all the audience.","example_cn":"演员们向所有观众道别。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🎈","🍖","🏖️","👏"],"answer":3},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🎈","🍖","👏","🏖️"],"answer":2},{"type":"meaning_choice","prompt":"audience 是什么意思？（1/2）","options":["气球","观众","篮球","海边；海滨"],"answer":1},{"type":"meaning_choice","prompt":"audience 是什么意思？（2/2）","options":["烧烤","篮球","观众","海边；海滨"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: aud__nce","answer":"ie"}],"letters":["a","u","d","i","e","n","c","e"],"syllables":["au","di","ence"],"hint_cn":"坐在台下看表演的一群人"},{"word":"balloon","phonetic":"/bəˈluːn/","meaning":"气球","emoji":"🎈","example_en":"The little boy bought a red balloon.","example_cn":"小男孩买了一个红气球。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🎈","🏖️","🏀","🍖"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["👏","🏀","🎈","🏖️"],"answer":2},{"type":"meaning_choice","prompt":"balloon 是什么意思？（1/2）","options":["篮球","海边；海滨","观众","气球"],"answer":3},{"type":"meaning_choice","prompt":"balloon 是什么意思？（2/2）","options":["气球","篮球","烧烤","海边；海滨"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: ba__oon","answer":"ll"}],"letters":["b","a","l","l","o","o","n"],"syllables":["bal","loon"],"hint_cn":"圆圆的、吹足气会飞上天的球"},{"word":"basketball","phonetic":"/ˈbɑːskɪtbɔːl/","meaning":"篮球","emoji":"🏀","example_en":"Yao Ming is an excellent Chinese basketball player.","example_cn":"姚明是一位出色的中国篮球运动员。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🏀","🍖","🏖️","🎈"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🍖","🏀","🏖️","🎈"],"answer":1},{"type":"meaning_choice","prompt":"basketball 是什么意思？（1/2）","options":["烧烤","观众","篮球","气球"],"answer":2},{"type":"meaning_choice","prompt":"basketball 是什么意思？（2/2）","options":["篮球","烧烤","海边；海滨","观众"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: bask__ball","answer":"et"}],"letters":["b","a","s","k","e","t","b","a","l","l"],"syllables":["bas","ket","ball"],"hint_cn":"basket 是篮子，往篮里投的球"}]},{"id":"w7-wed-reading","name_cn":"阅读理解 · 库布其治沙","type":"reading","duration":10,"passage":"Kubuqi is a large desert in Inner Mongolia, and it is close to the Yellow River. Long ago the wind blew the sand into the river and over the farms, so people could not grow food there. In 1988 a farmer named Wang Wenbiao started to plant sand willows to stop the sand. Villagers also put dry straw into square grids on the sand, and grass came back inside the grids. Today more than half of the desert is green again, and birds and foxes have returned. Trains on the railway there no longer stop because of sandstorms.","passage_cn":"库布其是内蒙古的一片大沙漠，它离黄河很近。很久以前，风把沙子吹进黄河、又吹到农田上，人们在那里种不出粮食。一九八八年，一位叫王文彪的农民开始种沙柳，用来挡住沙子。村民们还把干稻草铺成一个个方格压在沙上，草就在方格里长了出来。今天这片沙漠有一半以上又变绿了，鸟和狐狸也回来了。那里的火车再也不会因为沙尘暴而停下来。","questions":[{"id":"w7-wed-rd1","type":"choice","question":"Where is the Kubuqi desert?","options":["In Inner Mongolia","In Guangdong","On an island","Near Shanghai"],"answer":0,"explanation_cn":"第一句说 Kubuqi is a large desert in Inner Mongolia（在内蒙古），它靠近黄河。"},{"id":"w7-wed-rd2","type":"choice","question":"What did the villagers put on the sand?","options":["Dry straw in square grids","Wet paper in big boxes","Plastic bags and bottles","Salt water from the sea"],"answer":0,"explanation_cn":"第四句说 villagers put dry straw into square grids（把干稻草铺成方格），草就在方格里长出来。"},{"id":"w7-wed-rd3","type":"choice","question":"What happens inside the grids after the straw work?","options":["Grass grows back","The sand turns into stone","The river moves away","The desert gets bigger"],"answer":0,"explanation_cn":"第四句后半说 grass came back inside the grids（方格里长回了草）。"}]},{"id":"w7-wed-kb","name_cn":"今天学的词，敲一遍","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w7-wed-kb1","type":"fill","question":"烧烤：b_______ [填完整单词]","answer":"barbecue","explanation_cn":"barbecue 读 /ˈbɑːbɪkjuː/，重音在最前，口语里常简写成 BBQ。"},{"id":"w7-wed-kb2","type":"fill","question":"观众：a_______ [填完整单词]","answer":"audience","explanation_cn":"audience 读 /ˈɔːdiəns/，开头 au 读 /ɔː/，集合名词「观众们」。"},{"id":"w7-wed-kb3","type":"fill","question":"气球：b______ [填完整单词]","answer":"balloon","explanation_cn":"balloon 有两个 o，结尾双 l：bal + loon。"}]}]},{"day_cn":"周四","day_en":"Thursday","is_speaking_day":false,"total_duration":37,"theme_cn":"作文跟读 + 阅读理解 + 合成代词语法 + 听力 + 键盘拼写","modules":[{"id":"w7-thu-wd","name_cn":"作文跟读 · 背诵","type":"writing_drill","duration":6,"title":"第 2~4 句 · 中段复习","focus_cn":"meet at your home 里的 at 不要读漏，o'clock 注意吞音","full_text":"We can meet at your home. Is 10 o'clock OK? Then we can take a taxi.","cn_list":["我们可以在你家碰面。","10点钟行吗？","然后我们可以打出租车去。"],"blank_list":["at","is","taxi"],"blank_cn_list":["小地点前用的介词「在」","问句开头的「是」（敲小写就行）","出租车"],"full_text_cn":"我们可以在你家碰面。10点钟行吗？然后我们可以打出租车去。","pass_score":60},{"id":"w7-thu-reading","name_cn":"阅读理解 · 城市绿道","type":"reading","duration":10,"passage":"Last month our city opened a new greenway along an old railway line. The greenway is eleven kilometres long, and no cars are allowed on it. There are two lines on the road: one for walking and one for bikes. Young trees and flowers grow on both sides, and the lamps there get power from the sun. My family walks there after dinner, and I have met many neighbours on the way. At the weekend a small bus comes to the gate, so people do not need to drive.","passage_cn":"上个月我们城市沿着一条旧铁路线新开了一条绿道。这条绿道有十一公里长，上面不允许汽车通行。路上分成两条道：一条给步行的，一条给自行车的。两侧长着小树和花，那里的路灯靠太阳发电。我们全家晚饭后去那里散步，我在路上认识了很多邻居。周末有一辆小公交开到入口，所以人们不用开车来。","questions":[{"id":"w7-thu-rd1","type":"choice","question":"What was there before the greenway was built?","options":["An old railway line","A big shopping mall","A football field","A swimming pool"],"answer":0,"explanation_cn":"第一句说 opened a new greenway along an old railway line（沿着旧铁路线修绿道）。"},{"id":"w7-thu-rd2","type":"choice","question":"Who can use the greenway?","options":["People on foot and people on bikes","People in cars","Only children under ten","Only bus drivers"],"answer":0,"explanation_cn":"第二、三句说 no cars are allowed，并分成 walking 和 bikes 两条道。"},{"id":"w7-thu-rd3","type":"choice","question":"Where do the lamps get their power?","options":["From the sun","From the wind","From the river","From the bikes"],"answer":0,"explanation_cn":"第四句说 the lamps there get power from the sun（靠太阳发电）。"}]},{"id":"w7-thu-grammar","name_cn":"形容词比较级","type":"grammar","duration":10,"questions":[{"id":"w7-thu-gr1","type":"fill","question":"用括号里代词的适当形式填空：Are these ___ (they) bags?","answer":"their","explanation_cn":"bags 是名词，前面要用形容词性物主代词 their（他们的）。"},{"id":"w7-thu-gr2","type":"fill","question":"用括号里代词的适当形式填空：Hurry up, they are waiting for ___ (we).","answer":"us","explanation_cn":"介词 for 后面用宾格，we 的宾格是 us：waiting for us 在等我们。"},{"id":"w7-thu-gr3","type":"fill","question":"用括号里代词的适当形式填空：The little baby ate food by ___ (he).","answer":"himself","explanation_cn":"by oneself 是固定搭配「独自地」，by himself = 他自己一个人吃。"},{"id":"w7-thu-gr4","type":"fill","question":"用括号里代词的适当形式填空：Your classroom is bigger than ___ (our).","answer":"ours","explanation_cn":"比较的是「你们的教室」和「我们的教室」，后面没有名词，用名词性物主代词 ours。"},{"id":"w7-thu-gr5","type":"fill","question":"选词填空（anyone / anybody / anything / anywhere / everyone / everything / nothing / someone / somewhere）：There is not ___ in the classroom, because the students are having a PE class.","answer":"anyone","explanation_cn":"这是一个否定句（There is not），否定句和疑问句里用 any- 开头的词：anyone 任何人。"},{"id":"w7-thu-gr6","type":"fill","question":"选词填空（anyone / anybody / anything / anywhere / everyone / everything / nothing / someone / somewhere）：I have ___ to do, because my mother has done everything for me.","answer":"nothing","explanation_cn":"妈妈把一切都做完了 → 我没有事情要做，用否定意思的 nothing。"}]},{"id":"w7-thu-listening","name_cn":"听力练习","type":"listening","duration":5,"questions":[{"id":"w7-thu-ls1","type":"choice","question":"Listen to the dialogue. How long is the greenway?","audio_text":"Boy: Mum, how long is this greenway? Mum: It is eleven kilometres long, so we can only walk six today. Boy: OK, let's go to the bridge first.","options":["Eleven kilometres","Six kilometres","Seventeen kilometres","One kilometre"],"answer":0,"explanation_cn":"妈妈说 It is eleven kilometres long（十一公里）；六公里是今天打算走的距离。"},{"id":"w7-thu-ls2","type":"choice","question":"Which picture matches the sentence you hear?","audio_text":"My father and I are riding our bikes along the greenway after dinner.","options":["🚲","🚗","🚌","✈️"],"picture_options":true,"answer":0,"explanation_cn":"句子里说的是 riding our bikes（骑自行车），所以选 🚲。"},{"id":"w7-thu-ls3","type":"fill","question":"Listen and fill in the blank: There are tall ___ on both sides of the greenway.","audio_text":"There are tall trees on both sides of the greenway, and they give us cool shade.","answer":"trees","explanation_cn":"听到 tall trees（高大的树），trees 是复数，结尾有 s。"}]},{"id":"w7-thu-kb","name_cn":"阅读里的重点词，敲一遍","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w7-thu-kb1","type":"fill","question":"任何地方：a_______ [填完整单词]","answer":"anywhere","explanation_cn":"any + where；否定句和疑问句里用 any- 开头的词。"},{"id":"w7-thu-kb2","type":"fill","question":"每个人：e________ [填完整单词]","answer":"everyone","explanation_cn":"every + one，写成一个词；every body 合成 everybody 也是一词。"},{"id":"w7-thu-kb3","type":"fill","question":"每件事：e_________ [填完整单词]","answer":"everything","explanation_cn":"every + thing；thing 是「事情」，everything = 所有事。"}]}]},{"day_cn":"周五","day_en":"Friday","is_speaking_day":false,"total_duration":52,"theme_cn":"作文跟读 + 合成代词语法 + 听力 + KET词汇 + 背默作文 + 键盘拼写","modules":[{"id":"w7-fri-wd","name_cn":"作文跟读 · 背诵","type":"writing_drill","duration":6,"title":"第 5~6 句 · 重点句冲刺","focus_cn":"buy new football boots 是最长的一句，放慢读；See you tomorrow! 读出开心的语气收尾","full_text":"I want to buy new football boots and some pairs of socks. See you tomorrow! Tom","cn_list":["我想买新足球鞋和几双袜子。","明天见！汤姆"],"blank_list":["boots","tomorrow"],"blank_cn_list":["球场上穿的靴子","明天"],"full_text_cn":"我想买新足球鞋和几双袜子。明天见！汤姆","pass_score":60},{"id":"w7-fri-grammar","name_cn":"介词 in / on / at","type":"grammar","duration":10,"questions":[{"id":"w7-fri-gr1","type":"fill","question":"选词填空（anyone / anybody / anything / anywhere / everyone / everything / nothing / someone / somewhere）：___ called you this afternoon, but I cannot remember his name.","answer":"someone","explanation_cn":"肯定句里用 some- 开头的词：someone 某人。答案敲小写 someone 就行。"},{"id":"w7-fri-gr2","type":"fill","question":"选词填空（anyone / anybody / anything / anywhere / everyone / everything / nothing / someone / somewhere）：I cannot find my dog ___.","answer":"anywhere","explanation_cn":"否定句（cannot）里用 any- 开头的词：anywhere 任何地方，哪儿都找不到。"},{"id":"w7-fri-gr3","type":"fill","question":"选词填空（anyone / anybody / anything / anywhere / everyone / everything / nothing / someone / somewhere）：The little girl is running on the playground by herself; she does not run with ___.","answer":"anybody","explanation_cn":"她自己一个人跑，不和任何人一起跑 → 否定意思用 anybody。"},{"id":"w7-fri-gr4","type":"fill","question":"选词填空（anyone / anybody / anything / anywhere / everyone / everything / nothing / someone / somewhere）：Just relax, you cannot finish ___ at the same time.","answer":"everything","explanation_cn":"cannot finish everything = 不可能一次把所有事都做完。"},{"id":"w7-fri-gr5","type":"fill","question":"选词填空（anyone / anybody / anything / anywhere / everyone / everything / nothing / someone / somewhere）：All the students are having class now, so ___ is here.","answer":"everyone","explanation_cn":"所有人都到齐了 → 肯定句用 everyone 每个人。"}]},{"id":"w7-fri-listening","name_cn":"听力 · 地铁出行","type":"listening","duration":5,"questions":[{"id":"w7-fri-ls1","type":"choice","question":"Listen to the dialogue. Which line goes to the city museum?","audio_text":"Woman: Excuse me, which line goes to the city museum? Man: Line Two, and the museum is the third stop. Woman: Thank you very much.","options":["Line Two","Line Five","Line Three","Line One"],"answer":0,"explanation_cn":"男士说 Line Two（二号线），the third stop 是「第三站」，不是三号线。"},{"id":"w7-fri-ls2","type":"choice","question":"Listen to the dialogue. How will the girl go to school today?","audio_text":"Dad: The road is busy this morning, so we will take the subway. Girl: Good idea, it is faster than the bus. Dad: We need to change at the next station.","options":["By subway","By bus","By car","On foot"],"answer":0,"explanation_cn":"爸爸说 we will take the subway（我们坐地铁），因为地铁比公交车快。"},{"id":"w7-fri-ls3","type":"choice","question":"Which picture matches the sentence you hear?","audio_text":"Many people are waiting for the train on the platform.","options":["🚇","🚕","⛴️","🚁"],"picture_options":true,"answer":0,"explanation_cn":"句子里说 waiting for the train on the platform（在站台等地铁），所以选 🚇。"},{"id":"w7-fri-ls4","type":"fill","question":"Listen and fill in the blank: Please stand behind the yellow ___.","audio_text":"Please stand behind the yellow line and let the people get off first.","answer":"line","explanation_cn":"听到 stand behind the yellow line（站在黄线后面），所以填 line。"}]},{"id":"w7-fri-ket_pet","name_cn":"KET/PET题型","type":"ket_pet","duration":10,"questions":[{"id":"w7-fri-kp1","type":"choice","question":"KET: I made an ___ with Mark to go fishing on Saturday.","options":["appointment","answer","attention","apple"],"answer":0,"explanation_cn":"make an appointment with sb. 是固定搭配「和某人约定」；an 后面接元音开头的 appointment。"},{"id":"w7-fri-kp2","type":"choice","question":"KET: Tom told me his parents had arrived ___ Beijing.","options":["at","to","in","on"],"answer":2,"explanation_cn":"arrive in + 大地方（城市、国家），arrive at + 小地点。北京是大城市，用 arrive in Beijing。"},{"id":"w7-fri-kp3","type":"choice","question":"KET: Uncle Lee usually spends his summer holiday in the rural ___.","options":["part","area","side","line"],"answer":1,"explanation_cn":"rural area 是固定说法「乡村地区」；area 指一片区域。"},{"id":"w7-fri-kp4","type":"choice","question":"KET: A room for taking a shower is called a ___.","options":["bathroom","bedroom","classroom","kitchen"],"answer":0,"explanation_cn":"bath 是洗澡，bathroom = 浴室；bedroom 睡觉，classroom 上课，kitchen 做饭。"},{"id":"w7-fri-kp5","type":"choice","question":"KET: A ___ is a person who helps you with your work.","options":["assistant","artist","engineer","driver"],"answer":0,"explanation_cn":"assist 是「帮助」，assistant = 助手/店员，是帮你干活的人。"}]},{"id":"w7-fri-writing","name_cn":"背诵作文 · 写给朋友的邮件","type":"writing_template","duration":15,"title":"Dear Lucy（四线三格作文 · 全文背默）","requirement_cn":"先把整封信大声读三遍，再把 5 个空填好，最后背诵全文。这封短信就是本周要背熟的作文！","keywords":["shopping","home","taxi","football","socks"],"keywords_cn":["购物","家","出租车","足球","袜子"],"template":"Dear Lucy, I am so happy to go {{1}} with you tomorrow. We can meet at your {{2}}. Is 10 o'clock OK? Then we can take a {{3}}. I want to buy new {{4}} boots and some pairs of {{5}}. See you tomorrow! Tom","blanks":[{"id":1,"hint_cn":"购物","hint_en":"shopping","answer":"shopping"},{"id":2,"hint_cn":"家","hint_en":"home","answer":"home"},{"id":3,"hint_cn":"出租车","hint_en":"taxi","answer":"taxi"},{"id":4,"hint_cn":"足球","hint_en":"football","answer":"football"},{"id":5,"hint_cn":"袜子","hint_en":"socks","answer":"socks"}],"full_text":"Dear Lucy, I am so happy to go shopping with you tomorrow. We can meet at your home. Is 10 o'clock OK? Then we can take a taxi. I want to buy new football boots and some pairs of socks. See you tomorrow! Tom","full_text_cn":"亲爱的Lucy，明天能和你一起去购物我太开心了。我们可以在你家碰面。10点钟行吗？然后我们可以打出租车去。我想买新足球鞋和几双袜子。明天见！","explanation_cn":"英文书信三要素：称呼 Dear Lucy 开头、正文说清「和谁、几点、干什么」、结尾 See you tomorrow! 加署名 Tom。go shopping 去购物；meet at your home 在你家碰面（小地点用 at）；take a taxi 打车；a pair of socks 一双袜子，两双就是 two pairs of socks。","explanation_en":"A short note needs a greeting (Dear Lucy), the plan (when, where, what), and a closing (See you tomorrow!) with the name Tom."},{"id":"w7-fri-kb","name_cn":"今天的重点词，敲一遍","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w7-fri-kb1","type":"fill","question":"约定；预约：a___________ [填完整单词]","answer":"appointment","explanation_cn":"appoint + ment；make an appointment with sb. 和某人约好。"},{"id":"w7-fri-kb2","type":"fill","question":"地区：a___ [填完整单词]","answer":"area","explanation_cn":"area 读 /ˈeəriə/，三个字母 a、r、e 加一个 a，别漏掉结尾的 a。"},{"id":"w7-fri-kb3","type":"fill","question":"足球鞋：b____ [填完整单词]","answer":"boots","explanation_cn":"boot 加 s；一双靴子 a pair of boots，作文里是 football boots。"}]}]},{"day_cn":"周六","day_en":"Saturday","is_speaking_day":true,"total_duration":57,"theme_cn":"作文跟读 + AI口语 + Exercise02词汇 + 阅读理解 + 键盘拼写","modules":[{"id":"w7-sat-wd","name_cn":"作文跟读 · 背诵","type":"writing_drill","duration":6,"title":"第 1、3 句 · 开头复习","focus_cn":"全文背一周了，检查 Dear Lucy 开头和 Is 10 o'clock OK? 还记不记得","full_text":"Dear Lucy, I am so happy to go shopping with you tomorrow. Is 10 o'clock OK?","cn_list":["亲爱的Lucy，明天能和你一起去购物我太开心了。","10点钟行吗？"],"blank_list":["shopping","is"],"blank_cn_list":["购物","问句开头的「是」（敲小写就行）"],"full_text_cn":"亲爱的Lucy，明天能和你一起去购物我太开心了。10点钟行吗？","pass_score":60},{"id":"w7-sat-speaking","name_cn":"AI口语练习","type":"speaking","duration":30,"questions":[{"id":"w7-sat-sp1","type":"choice","sentence":"How do you usually go to school, and why?","sentence_cn":"你通常怎么去上学？为什么？","options":["I usually go to school by subway, because it is quick and never late.","My school is ten minutes' walk from my home.","I went to school at seven this morning.","There are many bikes near the school gate."],"answer":0,"pronunciation_tips":"usually /ˈjuːʒuəli/ 中间是 /ʒ/，subway 重音在前，never late 连读自然","explanation_cn":"问句有两问：怎么去 + 为什么。A 两个都答了（by subway + because）；B 只说距离；C 说今天的时间；D 说门口的自行车。","answer_cn_hint":"先说交通方式（by bus / by subway / on foot），再用 because 说一条理由。","options_cn":["我通常坐地铁上学，因为它很快而且从不迟到。","我家到学校走路只要十分钟。","今天早上我七点去上学。","学校门口有很多自行车。"]},{"id":"w7-sat-sp2","type":"choice","sentence":"What is the best way to travel in a big city?","sentence_cn":"在大城市里出行，最好的方式是什么？","options":["The best way is to take the subway, because it is fast and there are no traffic jams.","Big cities are usually very busy.","I have a new bike at home.","Taxis in the city are yellow."],"answer":0,"pronunciation_tips":"traffic /ˈtræfɪk/ 重音在前，jams /dʒæmz/ 词尾要出声","explanation_cn":"问「最好的方式」，答句要用 The best way is… 给出方法并说明理由。A 两项都有；B、D 是描述；C 说家里有什么。","answer_cn_hint":"用 The best way is to + 动词原形，再说 because 讲理由。","options_cn":["最好的方式是坐地铁，因为它快而且不会堵车。","大城市通常很繁忙。","我家里有一辆新自行车。","城里的出租车是黄色的。"]},{"id":"w7-sat-sp3","type":"choice","sentence":"Why do people like the subway better than cars in big cities?","sentence_cn":"在大城市里，人们为什么更喜欢地铁而不是开车？","options":["Because the subway is faster in busy hours and we can read on the train.","Because cars are expensive to buy.","Because the subway was built many years ago.","Because my mother cannot drive."],"answer":0,"pronunciation_tips":"busy hours 连读 /ˈbɪziˈaʊəz/，than 在句中弱读成 /ðən/","explanation_cn":"Why 问原因，要用 because 讲出好处。A 说了两点（更快、能读书）；B 说的是买车的价格；C 说修建时间；D 说妈妈，都不是「更喜欢」的理由。","answer_cn_hint":"用 Because + 完整句子说出好处，比如 faster、no traffic jams、can read。","options_cn":["因为高峰时地铁更快，我们还能在车上读书。","因为买车很贵。","因为地铁是很多年前修的。","因为我妈妈不会开车。"]},{"id":"w7-sat-sp4","type":"choice","sentence":"What would you like to change about the transport in your city?","sentence_cn":"你希望自己城市的交通有什么改变？","options":["I would like more buses at night, so that people can go home later.","There are three bus lines near my home.","The transport in my city is very good now.","I take the bus with my mother every Sunday."],"answer":0,"pronunciation_tips":"change /tʃeɪndʒ/ 词尾是 /dʒ/，so that 连读，later /ˈleɪtə/ 注意卷舌","explanation_cn":"问「希望改变什么」，答句要用 I would like… 提出具体建议。A 提出晚上加开车次；B、D 说现状；C 说现在很好，都没有提改变。","answer_cn_hint":"用 I would like + 名词/更多车次 说出一个具体愿望，再说这有什么好处。","options_cn":["我希望晚上有更多公交车，这样人们可以晚一点回家。","我家附近有三条公交线路。","我们城市的交通现在很好。","每个星期天我和妈妈坐公交车。"]},{"id":"w7-sat-sp5","type":"choice","sentence":"What should you do when you see an old man standing on the subway?","sentence_cn":"在地铁上看到一位老人站着，你应该怎么做？","options":["I should give my seat to him and help him hold his bag.","Old people often take the subway in the morning.","The subway train is very long.","I usually listen to music on the subway."],"answer":0,"pronunciation_tips":"seat /siːt/ 和 sit /sɪt/ 要区分，should /ʃʊd/ 的 l 不发音","explanation_cn":"问「应该怎么做」，答句要给行动。A 给了让座、帮拿包两件事；B、C 是描述；D 说自己平时的习惯，都没回答「应该」。","answer_cn_hint":"用 I should + 动词原形说出应该做的事，比如 give my seat to him。","options_cn":["我应该把座位让给他，还帮他拿一下包。","老人常常早上去坐地铁。","地铁列车很长。","我坐地铁时通常听音乐。"]}]},{"id":"w7-sat-vocab","name_cn":"高频词汇","type":"vocabulary_game","duration":5,"words":[{"word":"around","phonetic":"/əˈraʊnd/","meaning":"在…周围；到处","emoji":"🔄","example_en":"Beijing Roast Duck is famous around the world.","example_cn":"北京烤鸭闻名全世界。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🌸","📅","🔄","🗺️"],"answer":2},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🌸","🗺️","🔄","📅"],"answer":2},{"type":"meaning_choice","prompt":"around 是什么意思？（1/2）","options":["变成；成为","在…周围；到处","约定；预约","可爱的；漂亮的"],"answer":1},{"type":"meaning_choice","prompt":"around 是什么意思？（2/2）","options":["在…周围；到处","变成；成为","可爱的；漂亮的","约定；预约"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: ar__nd","answer":"ou"}],"letters":["a","r","o","u","n","d"],"syllables":["a","round"],"hint_cn":"a + round，绕着圈把东西围起来"},{"word":"lovely","phonetic":"/ˈlʌvli/","meaning":"可爱的；漂亮的","emoji":"🌸","example_en":"My mother bought me a lovely hat as my birthday gift.","example_cn":"妈妈买了一顶漂亮的帽子作为我的生日礼物。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🦋","🔄","📅","🌸"],"answer":3},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["📅","🌸","🦋","🗺️"],"answer":1},{"type":"meaning_choice","prompt":"lovely 是什么意思？（1/2）","options":["在…周围；到处","地区；区域","可爱的；漂亮的","约定；预约"],"answer":2},{"type":"meaning_choice","prompt":"lovely 是什么意思？（2/2）","options":["在…周围；到处","变成；成为","地区；区域","可爱的；漂亮的"],"answer":3},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: lo__ly","answer":"ve"}],"letters":["l","o","v","e","l","y"],"syllables":["love","ly"],"hint_cn":"love + ly，让人一见就喜欢的"},{"word":"become","phonetic":"/bɪˈkʌm/","meaning":"变成；成为","emoji":"🦋","example_en":"The music teacher wants his students to become musicians.","example_cn":"音乐老师希望他的学生们成为音乐家。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["📅","🌸","🦋","🗺️"],"answer":2},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🔄","🦋","📅","🌸"],"answer":1},{"type":"meaning_choice","prompt":"become 是什么意思？（1/2）","options":["地区；区域","变成；成为","约定；预约","可爱的；漂亮的"],"answer":1},{"type":"meaning_choice","prompt":"become 是什么意思？（2/2）","options":["变成；成为","约定；预约","可爱的；漂亮的","地区；区域"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: be__me","answer":"co"}],"letters":["b","e","c","o","m","e"],"syllables":["be","come"],"hint_cn":"be + come，慢慢会长成那个样子"},{"word":"appointment","phonetic":"/əˈpɔɪntmənt/","meaning":"约定；预约","emoji":"📅","example_en":"I made an appointment with the doctor at three.","example_cn":"我和医生约好了三点见面。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🌸","📅","🦋","🗺️"],"answer":1},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🗺️","📅","🌸","🦋"],"answer":1},{"type":"meaning_choice","prompt":"appointment 是什么意思？（1/2）","options":["在…周围；到处","变成；成为","约定；预约","地区；区域"],"answer":2},{"type":"meaning_choice","prompt":"appointment 是什么意思？（2/2）","options":["在…周围；到处","可爱的；漂亮的","约定；预约","地区；区域"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: appo__tment","answer":"in"}],"letters":["a","p","p","o","i","n","t","m","e","n","t"],"syllables":["ap","point","ment"],"hint_cn":"和别人说好几点碰面的那个约"},{"word":"area","phonetic":"/ˈeəriə/","meaning":"地区；区域","emoji":"🗺️","example_en":"Uncle Lee lives in a quiet rural area.","example_cn":"李叔叔住在一个安静的乡村地区。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🔄","🌸","🦋","🗺️"],"answer":3},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🔄","🗺️","🦋","🌸"],"answer":1},{"type":"meaning_choice","prompt":"area 是什么意思？（1/2）","options":["地区；区域","可爱的；漂亮的","约定；预约","变成；成为"],"answer":0},{"type":"meaning_choice","prompt":"area 是什么意思？（2/2）","options":["约定；预约","在…周围；到处","地区；区域","可爱的；漂亮的"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: a__a","answer":"re"}],"letters":["a","r","e","a"],"syllables":["a","re","a"],"hint_cn":"地图上圈出来的一片地方"}]},{"id":"w7-sat-reading","name_cn":"阅读理解 · 上海地铁","type":"reading","duration":10,"passage":"Shanghai has the longest subway system in China, and more than twenty lines run under the city. The first line opened in 1993, and today millions of people take the subway every day. At the station you buy a ticket from a machine or use your phone, and then you wait behind the yellow line. Trains come every two or three minutes, so you never wait for long. Inside the train there is a map above the doors, and a voice tells you the next station. My father says the subway is the fastest way to cross the city in the morning.","passage_cn":"上海有中国最长的地铁系统，二十多条线路在城市地下穿行。第一条线路在一九九三年开通，今天每天有几百万人坐地铁。在车站你可以从机器上买票，也可以用手机，然后站在黄线后面等车。列车每两三分钟就来一趟，所以你从来不用等很久。车厢里门上方的位置有线路图，还有广播告诉你下一站。我爸爸说，早上市里最快的过城方式就是地铁。","questions":[{"id":"w7-sat-rd1","type":"choice","question":"How many subway lines run under Shanghai?","options":["More than twenty","About three","Only one","Fifty"],"answer":0,"explanation_cn":"第一句说 more than twenty lines run under the city（二十多条线路）。"},{"id":"w7-sat-rd2","type":"choice","question":"When did the first subway line open?","options":["In 1993","In 2003","In 1983","In 2019"],"answer":0,"explanation_cn":"第二句说 The first line opened in 1993（一九九三年开通）。"},{"id":"w7-sat-rd3","type":"choice","question":"Where should people wait at the station?","options":["Behind the yellow line","On the train","In the ticket office","At the gate"],"answer":0,"explanation_cn":"第三句说 wait behind the yellow line（在黄线后面等车）。"}]},{"id":"w7-sat-kb","name_cn":"今天学的词，敲一遍","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w7-sat-kb1","type":"fill","question":"在周围：a_____ [填完整单词]","answer":"around","explanation_cn":"a + round；famous around the world 闻名世界。"},{"id":"w7-sat-kb2","type":"fill","question":"可爱的：l____ [填完整单词]","answer":"lovely","explanation_cn":"love 去 e 加 ly；lovely = beautiful 的近义词。"},{"id":"w7-sat-kb3","type":"fill","question":"变成：b_____ [填完整单词]","answer":"become","explanation_cn":"be + come；become a musician 成为音乐家。"}]}]},{"day_cn":"周日","day_en":"Sunday","is_speaking_day":false,"total_duration":27,"theme_cn":"作文跟读 + 词汇 + 方位介词完形（家长 11-14 五张图专项） + 键盘拼写","modules":[{"id":"w7-sun-wd","name_cn":"作文跟读 · 背诵","type":"writing_drill","duration":6,"title":"第 4、5 句 · 收官自查","focus_cn":"一周背完，这两句是最容易漏的：take a taxi 和 football boots","full_text":"Then we can take a taxi. I want to buy new football boots and some pairs of socks.","cn_list":["然后我们可以打出租车去。","我想买新足球鞋和几双袜子。"],"blank_list":["taxi","boots"],"blank_cn_list":["出租车","球场上穿的靴子"],"full_text_cn":"然后我们可以打出租车去。我想买新足球鞋和几双袜子。","pass_score":60},{"id":"w7-sun-vocab","name_cn":"高频词汇","type":"vocabulary_game","duration":5,"words":[{"word":"shopping","phonetic":"/ˈʃɒpɪŋ/","meaning":"购物","emoji":"🛍️","example_en":"I am so happy to go shopping with you tomorrow.","example_cn":"明天能和你一起去购物我太开心了。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🧦","🚕","🛍️","🎁"],"answer":2},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🥾","🛍️","🎁","🧦"],"answer":1},{"type":"meaning_choice","prompt":"shopping 是什么意思？（1/2）","options":["购物","出租车","礼物","袜子"],"answer":0},{"type":"meaning_choice","prompt":"shopping 是什么意思？（2/2）","options":["购物","出租车","袜子","靴子"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: sho__ing","answer":"pp"}],"letters":["s","h","o","p","p","i","n","g"],"syllables":["shop","ping"],"hint_cn":"go + shopping，去店里买东西"},{"word":"taxi","phonetic":"/ˈtæksi/","meaning":"出租车","emoji":"🚕","example_en":"Then we can take a taxi.","example_cn":"然后我们可以打出租车。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🥾","🎁","🚕","🧦"],"answer":2},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🧦","🛍️","🚕","🥾"],"answer":2},{"type":"meaning_choice","prompt":"taxi 是什么意思？（1/2）","options":["购物","礼物","出租车","袜子"],"answer":2},{"type":"meaning_choice","prompt":"taxi 是什么意思？（2/2）","options":["礼物","袜子","出租车","购物"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: t__i","answer":"ax"}],"letters":["t","a","x","i"],"syllables":["tax","i"],"hint_cn":"挥手就停、按表计价的那种车"},{"word":"boots","phonetic":"/buːts/","meaning":"靴子","emoji":"🥾","example_en":"I want to buy new football boots.","example_cn":"我想买新足球鞋。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🛍️","🧦","🚕","🥾"],"answer":3},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🛍️","🎁","🚕","🥾"],"answer":3},{"type":"meaning_choice","prompt":"boots 是什么意思？（1/2）","options":["购物","靴子","礼物","袜子"],"answer":1},{"type":"meaning_choice","prompt":"boots 是什么意思？（2/2）","options":["出租车","靴子","袜子","购物"],"answer":1},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: b__ts","answer":"oo"}],"letters":["b","o","o","t","s"],"syllables":["boots"],"hint_cn":"包住脚踝的那种鞋，球场上穿"},{"word":"socks","phonetic":"/sɒks/","meaning":"袜子","emoji":"🧦","example_en":"Please buy two pairs of socks for me.","example_cn":"请给我买两双袜子。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🧦","🛍️","🚕","🥾"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🚕","🥾","🛍️","🧦"],"answer":3},{"type":"meaning_choice","prompt":"socks 是什么意思？（1/2）","options":["购物","靴子","袜子","礼物"],"answer":2},{"type":"meaning_choice","prompt":"socks 是什么意思？（2/2）","options":["购物","袜子","礼物","靴子"],"answer":1},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: s__ks","answer":"oc"}],"letters":["s","o","c","k","s"],"syllables":["socks"],"hint_cn":"穿在鞋子里、到脚踝的那种"},{"word":"present","phonetic":"/ˈpreznt/","meaning":"礼物","emoji":"🎁","example_en":"Thank you for the lovely birthday present.","example_cn":"谢谢你可爱的生日礼物。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🧦","🛍️","🎁","🚕"],"answer":2},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🥾","🎁","🧦","🚕"],"answer":1},{"type":"meaning_choice","prompt":"present 是什么意思？（1/2）","options":["礼物","靴子","购物","出租车"],"answer":0},{"type":"meaning_choice","prompt":"present 是什么意思？（2/2）","options":["靴子","袜子","购物","礼物"],"answer":3},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: pr__ent","answer":"es"}],"letters":["p","r","e","s","e","n","t"],"syllables":["pre","sent"],"hint_cn":"生日那天别人送你的那份惊喜"}]},{"id":"w7-sun-cloze","name_cn":"完形填空 · 商场找店铺（方位介词 6 空）","type":"cloze","duration":10,"passage":"Last Saturday Mum and I went shopping in the new mall 1___ our town. The shoe shop is 2___ the bookshop and the cake shop, so we found it quickly. A big clock hangs 3___ the door of the watch shop. Mum's bike was 4___ the building, not in front of it. We walked 5___ the bridge to reach the smaller shops. At noon we sat 6___ a tall tree and ate our sandwiches. I was tired but happy, and I carried the bags all the way home.","questions":[{"id":"w7-sun-cz1","type":"choice","question":"1___","options":["between","under","near","among"],"answer":2,"explanation_cn":"上下文线索：空后是 our town（一个地点范围），表示「在镇附近」用 near，选 C。between 要两个并列对象，under 是正下方，among 要三者以上。方法：先看空后面接的是「一个地方」还是「几个对象」。","qtype_cn":"范围方位"},{"id":"w7-sun-cz2","type":"choice","question":"2___","options":["across","between","through","among"],"answer":1,"explanation_cn":"结构线索：看到 A and B 两个并列名词，中间只能用 between，选 B；三者以上才用 among，across / through 是「穿过」。方法：数一数 and 两边有几个对象。","qtype_cn":"两者之间"},{"id":"w7-sun-cz3","type":"choice","question":"3___","options":["inside","under","off","over"],"answer":3,"explanation_cn":"常识＋方位：钟挂在门的上方、不贴着门，用 over，选 D；under 恰好相反，inside 是里面，off 是离开／掉落。方法：先判断「接触还是不接触、上方还是下方」。","qtype_cn":"上下辨析"},{"id":"w7-sun-cz4","type":"choice","question":"4___","options":["behind","above","along","past"],"answer":0,"explanation_cn":"转折对照：后半句 not in front of it 已经把「前面」排除，与之相对的是 behind，选 A。方法：完形里出现 not / but，先找它的反义提示。","qtype_cn":"前后对照"},{"id":"w7-sun-cz5","type":"choice","question":"5___","options":["into","onto","across","through"],"answer":2,"explanation_cn":"介词辨析：贴着桥面从一端走到另一端用 across，选 C；through 指从立体空间内部穿过（森林、隧道），into / onto 是「进入／到…上面」。方法：想清楚是「跨过表面」还是「穿过内部」。","qtype_cn":"表面横过"},{"id":"w7-sun-cz6","type":"choice","question":"6___","options":["over","under","between","among"],"answer":1,"explanation_cn":"固定搭配：坐在大树底下是 under a tree，选 B；over 是正上方，between / among 都需要多个对象。方法：记住 sit under a tree、in front of、next to 这类高频搭配。","qtype_cn":"正下方"}]},{"id":"w7-sun-kb","name_cn":"今天学的方位介词，敲一遍","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w7-sun-kb1","type":"fill","question":"横跨在上方：o___ [填完整单词]","answer":"over","explanation_cn":"桥架在河上：The bridge is over the river. 注意和 on（接触）区别。"},{"id":"w7-sun-kb2","type":"fill","question":"正下方：u____ [填完整单词]","answer":"under","explanation_cn":"小猫在桌子底下：The cat is under the table."},{"id":"w7-sun-kb3","type":"fill","question":"两者之间：b______ [填完整单词]","answer":"between","explanation_cn":"坐在妈妈和爸爸中间：sit between Mum and Dad."}]}]}];
const WEEK8 = [{"day_cn":"周一","day_en":"Monday","is_speaking_day":true,"total_duration":51,"theme_cn":"方位介词 · 教室里的位置 + 高频词汇 + 阅读理解 + 键盘拼写","modules":[{"id":"w8-mon-speaking","name_cn":"AI口语练习","type":"speaking","duration":30,"questions":[{"id":"w8-mon-sp1","type":"choice","sentence":"Where is the teacher's desk in your classroom?","sentence_cn":"你们教室里老师的讲台在哪里？","options":["It is in front of the blackboard.","It is under the floor.","It is behind the whole school.","It is far from the classroom."],"answer":0,"pronunciation_tips":"in front of 连读成 /ɪnˈfrʌntəv/，blackboard 的 k 轻轻带过","explanation_cn":"Where 问位置，答句要说清在什么东西前面。A 用 in front of 给出位置；其余三项都不合常理。","answer_cn_hint":"用 It is in front of / behind / beside… 说出讲台的位置。","options_cn":["在黑板前面。","在地板底下。","在整个学校后面。","离教室很远。"]},{"id":"w8-mon-sp2","type":"choice","sentence":"Where do you sit in class?","sentence_cn":"上课时你坐在哪里？","options":["I sit between Lily and Tom, near the window.","I sit at noon every day.","I sit a new word.","I sit very quickly."],"answer":0,"pronunciation_tips":"between /bɪˈtwiːn/ 重音在后，window /ˈwɪndəʊ/ 重音在前","explanation_cn":"问的是座位位置，A 用 between 和 near 说清了；B 说时间，C、D 答非所问。","answer_cn_hint":"用 I sit between A and B / beside… / near… 说座位。","options_cn":["我坐在莉莉和汤姆中间，靠窗。","我每天中午坐着。","我坐着一个新单词。","我坐得很快。"]},{"id":"w8-mon-sp3","type":"choice","sentence":"How can I get to the library from here?","sentence_cn":"从这里怎么去图书馆？","options":["Go along this hall and turn left at the stairs.","The library has many books.","I go there at six o'clock.","The library is very quiet."],"answer":0,"pronunciation_tips":"along /əˈlɒŋ/ 别读成 a long，turn left 的 left 词尾 ft 要出声","explanation_cn":"How can I get to… 问路线，答句要有动词 Go / Turn；只有 A 给了走法。","answer_cn_hint":"用 Go along… and turn left / right at… 指路。","options_cn":["沿着这条走廊走，在楼梯那儿左转。","图书馆有很多书。","我六点去那里。","图书馆很安静。"]},{"id":"w8-mon-sp4","type":"choice","sentence":"What is above your bed at home?","sentence_cn":"你家里的床上方有什么？","options":["A big map of the world hangs above my bed.","A map sleeps under my bed.","I have breakfast above my bed.","My bed is above the map."],"answer":0,"pronunciation_tips":"above /əˈbʌv/ 重音在后，world /wɜːld/ 别丢 l","explanation_cn":"above 表示高于、不接触；A 用 hangs above 正确。D 把两者说反了。","answer_cn_hint":"用 A … hangs above / over my bed 说床上方挂着什么。","options_cn":["我的床上方挂着一张世界地图。","一张地图睡在我床底下。","我在床上方吃早饭。","我的床在地图上方。"]},{"id":"w8-mon-sp5","type":"choice","sentence":"Where can I put my schoolbag?","sentence_cn":"我可以把书包放在哪儿？","options":["You can put it beside the door, next to the small table.","You can put it on Sunday.","You can put it between two words.","You can put it very loudly."],"answer":0,"pronunciation_tips":"beside /bɪˈsaɪd/ 与 besides（此外）别混，next to 连读成 /nekstə/","explanation_cn":"A 用 beside / next to 说清了放书包的地方；其余三项都不是地点。","answer_cn_hint":"用 put it beside / next to / under… 回答放东西的位置。","options_cn":["你可以放在门边，挨着小桌子。","你可以放在星期天。","你可以放在两个单词中间。","你可以很大声地放。"]}]},{"id":"w8-mon-vocab","name_cn":"高频词汇","type":"vocabulary_game","duration":5,"words":[{"word":"over","phonetic":"/ˈəʊvə(r)/","meaning":"横跨在上方","emoji":"🌉","example_en":"A stone bridge goes over the river.","example_cn":"一座石桥架在河面上。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🔙","🌉","↔️","➡️"],"answer":1},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🔙","↔️","⬇️","🌉"],"answer":3},{"type":"meaning_choice","prompt":"over 是什么意思？（1/2）","options":["正下方","在后面","横跨在上方","两者之间"],"answer":2},{"type":"meaning_choice","prompt":"over 是什么意思？（2/2）","options":["正下方","两者之间","从表面横过","横跨在上方"],"answer":3},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: o__r","answer":"ve"}],"letters":["o","v","e","r"],"syllables":["o","ver"],"hint_cn":"不碰到下面那样东西，从它头顶过去"},{"word":"under","phonetic":"/ˈʌndə(r)/","meaning":"正下方","emoji":"⬇️","example_en":"The cat is sleeping under the table.","example_cn":"小猫正趴在桌子底下睡觉。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🌉","⬇️","↔️","🔙"],"answer":1},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["➡️","⬇️","🔙","↔️"],"answer":1},{"type":"meaning_choice","prompt":"under 是什么意思？（1/2）","options":["两者之间","从表面横过","横跨在上方","正下方"],"answer":3},{"type":"meaning_choice","prompt":"under 是什么意思？（2/2）","options":["横跨在上方","两者之间","从表面横过","正下方"],"answer":3},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: u__er","answer":"nd"}],"letters":["u","n","d","e","r"],"syllables":["un","der"],"hint_cn":"和 above 相反，被上面那个东西盖着"},{"word":"between","phonetic":"/bɪˈtwiːn/","meaning":"两者之间","emoji":"↔️","example_en":"I sit between Lily and Tom in class.","example_cn":"上课时我坐在莉莉和汤姆中间。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["↔️","🔙","➡️","⬇️"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["➡️","↔️","🌉","🔙"],"answer":1},{"type":"meaning_choice","prompt":"between 是什么意思？（1/2）","options":["两者之间","正下方","横跨在上方","在后面"],"answer":0},{"type":"meaning_choice","prompt":"between 是什么意思？（2/2）","options":["在后面","正下方","两者之间","从表面横过"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: be__een","answer":"tw"}],"letters":["b","e","t","w","e","e","n"],"syllables":["be","tween"],"hint_cn":"左右各有一个，一共只有两个"},{"word":"behind","phonetic":"/bɪˈhaɪnd/","meaning":"在后面","emoji":"🔙","example_en":"The bike is behind the building.","example_cn":"自行车停在楼房的背面。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["➡️","🔙","🌉","⬇️"],"answer":1},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["➡️","🔙","↔️","⬇️"],"answer":1},{"type":"meaning_choice","prompt":"behind 是什么意思？（1/2）","options":["横跨在上方","正下方","在后面","两者之间"],"answer":2},{"type":"meaning_choice","prompt":"behind 是什么意思？（2/2）","options":["正下方","从表面横过","横跨在上方","在后面"],"answer":3},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: be__nd","answer":"hi"}],"letters":["b","e","h","i","n","d"],"syllables":["be","hind"],"hint_cn":"和 in front of 相反，要绕到另一面才看得见"},{"word":"across","phonetic":"/əˈkrɒs/","meaning":"从表面横过","emoji":"➡️","example_en":"We walked across the bridge to the shops.","example_cn":"我们从桥上走过去，到了商店那边。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["⬇️","🔙","➡️","🌉"],"answer":2},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["➡️","🌉","↔️","⬇️"],"answer":0},{"type":"meaning_choice","prompt":"across 是什么意思？（1/2）","options":["在后面","两者之间","从表面横过","正下方"],"answer":2},{"type":"meaning_choice","prompt":"across 是什么意思？（2/2）","options":["横跨在上方","从表面横过","两者之间","在后面"],"answer":1},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: ac__ss","answer":"ro"}],"letters":["a","c","r","o","s","s"],"syllables":["a","cross"],"hint_cn":"贴着一条线或一个面，从这一边到那一边"}]},{"id":"w8-mon-reading","name_cn":"阅读理解 · 我们的新教室","type":"reading","duration":10,"passage":"Welcome to our new classroom. The teacher's desk is in front of the blackboard. My seat is between Lily and Tom, and the reading corner is behind the tall bookcase. A big map hangs above the window, and the waste bin is below it. The door is on the right, so the small table beside the door is for our schoolbags. Everyone can find a place here, and I like sitting near my friends.","passage_cn":"欢迎来到我们的新教室。老师的讲台在黑板前面。我的座位在莉莉和汤姆中间，阅读角在高书柜的后面。窗户上方挂着一张大地图，垃圾桶在它下面。门在右边，所以门边的小桌子是给大家放书包的。每个人都能在这儿找到位置，我最喜欢坐在朋友旁边。","questions":[{"id":"w8-mon-rd1","type":"choice","question":"Where does the big map hang?","options":["Behind the tall bookcase","Above the window","Below the waste bin","Beside the door"],"answer":1,"explanation_cn":"细节定位：带着关键词 big map 回原文找，第四句写 A big map hangs above the window，所以选 B。A 是阅读角的位置，C 把上下关系说反了，D 是放书包的小桌。方法：先圈关键词，再回原文定位那一句。","qtype_cn":"细节定位"},{"id":"w8-mon-rd2","type":"choice","question":"In 'the reading corner', what does 'corner' most likely mean?","options":["The top of a tall bookcase","A kind of schoolbag","A small quiet place for one activity","The front of the classroom"],"answer":2,"explanation_cn":"词义猜测：不查字典，用上下文猜。这一段全在说教室里每样东西的位置，reading corner 是「专门用来读书的一小块地方」，因此选 C。方法：生词前后往往就藏着解释或同类词。","qtype_cn":"词义猜测"},{"id":"w8-mon-rd3","type":"choice","question":"What can we infer about the writer?","options":["The writer enjoys being close to friends","The writer sits alone at the back","The writer never uses the bookcase","The writer cleans the classroom every day"],"answer":0,"explanation_cn":"推理判断：答案没有原句照抄，要从语气推。末句 I like sitting near my friends 说明作者喜欢挨着朋友坐，选 A。B、C、D 原文都没提，属于自己想多了。方法：推理题的答案必须能在原文找到依据。","qtype_cn":"推理判断"},{"id":"w8-mon-rd4","type":"choice","question":"Which is the best title for this passage?","options":["A Busy Bookshop","How to Clean a Window","Lily and Tom's Game","My New Classroom"],"answer":3,"explanation_cn":"标题选择：看首句和全文覆盖面。开头 Welcome to our new classroom，后面每一句都在讲教室里东西的位置，所以标题要概括整篇，选 D。A 是书店、B 只说擦窗、C 只提到两个同学，都太窄。方法：标题要能罩住全文，只提到一个物件或一个人的选项先排除。","qtype_cn":"标题选择"}]},{"id":"w8-mon-kb","name_cn":"今天学的方位介词，敲一遍","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w8-mon-kb1","type":"fill","question":"横跨在上方：o___ [填完整单词]","answer":"over","explanation_cn":"over 是不接触地从上方越过；接触时用 on。"},{"id":"w8-mon-kb2","type":"fill","question":"正下方：u____ [填完整单词]","answer":"under","explanation_cn":"under the tree / under the bed，被上面盖着。"},{"id":"w8-mon-kb3","type":"fill","question":"两者之间：b______ [填完整单词]","answer":"between","explanation_cn":"between A and B；三者以上用 among。"},{"id":"w8-mon-kb4","type":"fill","question":"从表面横过：a_____ [填完整单词]","answer":"across","explanation_cn":"walk across the bridge 走过桥面。"}]}]},{"day_cn":"周二","day_en":"Tuesday","is_speaking_day":false,"total_duration":31,"theme_cn":"方位介词辨析（图3 考点巩固） + 阅读理解 + 听力 + 键盘拼写","modules":[{"id":"w8-tue-reading","name_cn":"阅读理解 · 我家的小房子","type":"reading","duration":10,"passage":"My family lives in a small house near a park. There are two bedrooms and one bathroom in it. My bedroom is opposite the bathroom, so I can see its door from my bed. A bookshelf stands against the wall, and my football is under the bed. The kitchen is downstairs, just below my room. At the weekend I often read among the cushions on the floor.","passage_cn":"我家住在公园附近的一所小房子里。房子里有两间卧室和一间浴室。我的卧室在浴室对面，躺在床上就能看见浴室门。书柜靠墙立着，我的足球在床底下。厨房在楼下，就在我房间的下方。周末我常常坐在地上的一堆靠垫中间看书。","questions":[{"id":"w8-tue-rd1","type":"choice","question":"Which of the following is TRUE about the house?","options":["There are three bedrooms.","The kitchen is upstairs.","The bookshelf stands against the wall.","The football is on the bed."],"answer":2,"explanation_cn":"正误判断：四个选项逐句回原文核对。第三句写 A bookshelf stands against the wall，选 C。A 把 two bedrooms 改成 three，B 把 downstairs 说成 upstairs，D 把 under the bed 说成 on the bed。方法：TRUE 题要找到一字不差的依据句。","qtype_cn":"正误判断"},{"id":"w8-tue-rd2","type":"choice","question":"In 'so I can see its door from my bed', what does 'its' refer to?","options":["The park","The bathroom","The bookshelf","The kitchen"],"answer":1,"explanation_cn":"指代关系：its 指前面刚出现、数量对得上的单数名词。上半句 My bedroom is opposite the bathroom，所以看见的是浴室的门，选 B。方法：把选中的名词代回原句读一遍，通了就是它。","qtype_cn":"指代关系"},{"id":"w8-tue-rd3","type":"choice","question":"How many bedrooms and bathrooms are there altogether?","options":["One","Four","Five","Three"],"answer":3,"explanation_cn":"数字细节：别看到一个数字就选。原文 two bedrooms and one bathroom，2+1=3 间，选 D；A 只数了那间浴室，B、C 都算错。方法：数字题常要自己做一步加减，把文中每个数字都标出来再算。","qtype_cn":"数字细节"},{"id":"w8-tue-rd4","type":"choice","question":"Which sentence means the same as 'At the weekend I often read among the cushions on the floor'?","options":["I sometimes sit on the floor cushions and read at weekends.","I read in bed every morning.","I clean the cushions at the weekend.","I read downstairs in the kitchen."],"answer":0,"explanation_cn":"同义替换：正确答案换词不换意。often≈常常、among the cushions on the floor≈坐在地上的靠垫中间，所以选 A。B 改成 in bed、C 改成 clean、D 改成 kitchen，意思都变了。方法：逐词比对，只要有一个动作或地点被换掉就排除。","qtype_cn":"同义替换"}]},{"id":"w8-tue-grammar","name_cn":"语法 · 方位介词 over / under / through / in / between","type":"grammar","duration":10,"questions":[{"id":"w8-tue-gr1","type":"fill","question":"选词填空（over / under / in / on）：This is the only bridge which is ___ the river.","answer":"over","explanation_cn":"桥横跨河面、不接触水面，用 over（图3 考点巩固第 1 题）。"},{"id":"w8-tue-gr2","type":"fill","question":"选词填空（over / under / in / on）：Look, the ship is going ___ the bridge.","answer":"under","explanation_cn":"船从桥底下过，正下方用 under（图3 第 2 题）。"},{"id":"w8-tue-gr3","type":"fill","question":"选词填空（across / through / along / past）：The man is running ___ the park.","answer":"through","explanation_cn":"从公园内部穿行，四周都有树和路，用 through（图3 第 5 题）。"},{"id":"w8-tue-gr4","type":"fill","question":"选词填空（in / on / at / under）：How many apples are there ___ the basket?","answer":"in","explanation_cn":"苹果装在篮子里面，用 in（图3 第 6 题）。"},{"id":"w8-tue-gr5","type":"fill","question":"选词填空（under / below / over / above）：The boys are reading ___ the tree.","answer":"under","explanation_cn":"在树冠正下方乘凉读书，用 under（图3 第 7 题）。"},{"id":"w8-tue-gr6","type":"fill","question":"选词填空（between / among / across / through）：The girl sat down ___ her mother and father.","answer":"between","explanation_cn":"爸爸妈妈一共两个人，中间用 between（图3 第 8 题）。"}]},{"id":"w8-tue-listening","name_cn":"听力 · 商场里找店铺","type":"listening","duration":5,"questions":[{"id":"w8-tue-ls1","type":"choice","question":"Listen to the dialogue. Where is the shoe shop?","audio_text":"Boy: Excuse me, where is the shoe shop? Woman: It is between the bookshop and the cake shop. Boy: Thank you very much!","options":["Between the bookshop and the cake shop","Behind the park","Above the watch shop","Across the river"],"answer":0,"explanation_cn":"女士说 between the bookshop and the cake shop（在书店和蛋糕店之间）。"},{"id":"w8-tue-ls2","type":"choice","question":"Listen to the dialogue. Where did Dad put the new watch?","audio_text":"Girl: Dad, I cannot find my new watch. Dad: I put it in the small box under your bed. Girl: Oh, I see it now!","options":["In a box under the bed","On the table","Inside the schoolbag","Behind the door"],"answer":0,"explanation_cn":"爸爸说 in the small box under your bed（床底下的小盒子里），两重位置都要听清。"},{"id":"w8-tue-ls3","type":"choice","question":"Which picture matches the sentence you hear?","audio_text":"The cat is sleeping under the chair.","options":["🪑","🛏️","📦","🌳"],"picture_options":true,"answer":0,"explanation_cn":"句子里说 under the chair（在椅子底下），所以选椅子 🪑。"},{"id":"w8-tue-ls4","type":"fill","question":"Listen and fill in the blank: The bookshop is ___ the cake shop and the shoe shop.","audio_text":"The bookshop is between the cake shop and the shoe shop.","answer":"between","explanation_cn":"听到 between the cake shop and the shoe shop，填 between。"}]},{"id":"w8-tue-kb","name_cn":"今天学的方位介词，敲一遍","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w8-tue-kb1","type":"fill","question":"从内部穿过：t______ [填完整单词]","answer":"through","explanation_cn":"through the park / through the tunnel，四周被包着。"},{"id":"w8-tue-kb2","type":"fill","question":"横跨在上方：o___ [填完整单词]","answer":"over","explanation_cn":"over the river 桥跨过河面。"},{"id":"w8-tue-kb3","type":"fill","question":"正下方：u____ [填完整单词]","answer":"under","explanation_cn":"under the bed 床底下。"},{"id":"w8-tue-kb4","type":"fill","question":"两者之间：b______ [填完整单词]","answer":"between","explanation_cn":"between A and B，只管两个。"}]}]},{"day_cn":"周三","day_en":"Wednesday","is_speaking_day":true,"total_duration":51,"theme_cn":"运动介词与指路（图5） + 校园地图阅读 + AI口语 + 键盘拼写","modules":[{"id":"w8-wed-speaking","name_cn":"AI口语练习","type":"speaking","duration":30,"questions":[{"id":"w8-wed-sp1","type":"choice","sentence":"How can I get to the library from the school gate?","sentence_cn":"从校门怎么去图书馆？","options":["Go along this road and turn left at the first crossing.","The library opens at eight.","I like reading story books.","The gate is made of iron."],"answer":0,"pronunciation_tips":"along /əˈlɒŋ/ 一个词，crossing /ˈkrɒsɪŋ/ 别丢词尾 ing","explanation_cn":"问路线要给出动作，A 用 Go along… and turn left 指路；B 说时间，C、D 没指路。","answer_cn_hint":"用 Go along… / turn left / turn right 回答路线。","options_cn":["沿这条路走，在第一个路口左转。","图书馆八点开门。","我喜欢读故事书。","大门是铁做的。"]},{"id":"w8-wed-sp2","type":"choice","sentence":"Where is the nearest bank?","sentence_cn":"最近的银行在哪儿？","options":["It is opposite the school gate, across from the park.","It opens on Monday.","It is very big and clean.","I go there with my mum."],"answer":0,"pronunciation_tips":"opposite /ˈɒpəzɪt/ 重音在最前，across from 连读别吞掉 from","explanation_cn":"A 用 opposite / across from 说清了位置；其余三项都不是地点。","answer_cn_hint":"用 It is opposite / across from / next to… 说位置。","options_cn":["在校门对面，公园那边。","它星期一开门。","它又大又干净。","我和妈妈一起去那儿。"]},{"id":"w8-wed-sp3","type":"choice","sentence":"Which way do you run every morning?","sentence_cn":"你们每天早上往哪边跑？","options":["We run past the library and then turn right.","We run at seven o'clock.","We run very fast.","We run because it is fun."],"answer":0,"pronunciation_tips":"past /pɑːst/ 与 passed 同音，then 的 th 要咬舌","explanation_cn":"Which way 问方向，A 用 past 加 turn right 给出路线；B 说时间，C、D 没方向。","answer_cn_hint":"用 We run past… / towards… / along… 说方向。","options_cn":["我们跑过图书馆，然后右转。","我们七点跑。","我们跑得很快。","我们跑步因为好玩。"]},{"id":"w8-wed-sp4","type":"choice","sentence":"Where is the boy in the picture going?","sentence_cn":"图里的男孩要往哪儿去？","options":["He is walking towards the gate.","He is walking on Sunday.","He is walking his dog.","He is walking very slowly."],"answer":0,"pronunciation_tips":"towards /təˈwɔːdz/ 重音在后，gate /ɡeɪt/ 词尾 t 要出声","explanation_cn":"问的是方向，A 用 towards the gate（朝大门）回答；其余三项没说去哪儿。","answer_cn_hint":"用 He is walking towards / along / past… 说方向。","options_cn":["他正朝大门走过去。","他星期天走路。","他在遛狗。","他走得很慢。"]},{"id":"w8-wed-sp5","type":"choice","sentence":"What is the ladder doing in the picture?","sentence_cn":"图里的梯子是什么状态？","options":["It is standing against the wall.","It is standing at noon.","It is made of wood.","It belongs to my uncle."],"answer":0,"pronunciation_tips":"against /əˈɡenst/ 重音在后，wall /wɔːl/ 别读成 well","explanation_cn":"A 用 against the wall 说清了「靠着墙」这个位置关系；其余三项都没回答位置。","answer_cn_hint":"用 It is standing against / beside / under… 描述位置。","options_cn":["它斜靠在墙上。","它中午立着。","它是木头做的。","它是我叔叔的。"]}]},{"id":"w8-wed-vocab","name_cn":"高频词汇","type":"vocabulary_game","duration":5,"words":[{"word":"opposite","phonetic":"/ˈɒpəzɪt/","meaning":"在对面","emoji":"🔁","example_en":"The bank is opposite the school gate.","example_cn":"银行就在校门斜对面。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🧭","🔁","🏃","🛣️"],"answer":1},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🏃","🔁","🧭","🛣️"],"answer":1},{"type":"meaning_choice","prompt":"opposite 是什么意思？（1/2）","options":["顺着走","经过","在对面","朝某方向"],"answer":2},{"type":"meaning_choice","prompt":"opposite 是什么意思？（2/2）","options":["经过","顺着走","在对面","靠着"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: opp__ite","answer":"os"}],"letters":["o","p","p","o","s","i","t","e"],"syllables":["op","po","site"],"hint_cn":"中间隔着一条路或一块空地，面对面"},{"word":"against","phonetic":"/əˈɡenst/","meaning":"靠着","emoji":"🧱","example_en":"The ladder is against the wall.","example_cn":"梯子斜搭在墙上。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🧱","🔁","🛣️","🏃"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🧱","🛣️","🧭","🔁"],"answer":0},{"type":"meaning_choice","prompt":"against 是什么意思？（1/2）","options":["顺着走","经过","朝某方向","靠着"],"answer":3},{"type":"meaning_choice","prompt":"against 是什么意思？（2/2）","options":["在对面","靠着","经过","朝某方向"],"answer":1},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: ag__nst","answer":"ai"}],"letters":["a","g","a","i","n","s","t"],"syllables":["a","gainst"],"hint_cn":"有接触，把重量压在那样东西上"},{"word":"along","phonetic":"/əˈlɒŋ/","meaning":"顺着走","emoji":"🛣️","example_en":"Walk along this street and turn right.","example_cn":"顺着这条街往前走，然后右拐。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🔁","🏃","🛣️","🧱"],"answer":2},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🏃","🛣️","🔁","🧱"],"answer":1},{"type":"meaning_choice","prompt":"along 是什么意思？（1/2）","options":["顺着走","朝某方向","靠着","经过"],"answer":0},{"type":"meaning_choice","prompt":"along 是什么意思？（2/2）","options":["在对面","顺着走","经过","朝某方向"],"answer":1},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: a__ng","answer":"lo"}],"letters":["a","l","o","n","g"],"syllables":["a","long"],"hint_cn":"顺着一条长线一直走，中途不拐弯"},{"word":"past","phonetic":"/pɑːst/","meaning":"经过","emoji":"🏃","example_en":"We run past the library every morning.","example_cn":"我们每天早上从图书馆门前跑过。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🛣️","🏃","🧱","🔁"],"answer":1},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🧱","🔁","🛣️","🏃"],"answer":3},{"type":"meaning_choice","prompt":"past 是什么意思？（1/2）","options":["朝某方向","靠着","在对面","经过"],"answer":3},{"type":"meaning_choice","prompt":"past 是什么意思？（2/2）","options":["经过","靠着","朝某方向","在对面"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: p__t","answer":"as"}],"letters":["p","a","s","t"],"syllables":["past"],"hint_cn":"从旁边走过去，脚步不停，也不进去"},{"word":"towards","phonetic":"/təˈwɔːdz/","meaning":"朝某方向","emoji":"🧭","example_en":"The boy is walking towards the gate.","example_cn":"男孩正朝大门那边走过去。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🏃","🛣️","🧱","🧭"],"answer":3},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🔁","🧭","🛣️","🧱"],"answer":1},{"type":"meaning_choice","prompt":"towards 是什么意思？（1/2）","options":["靠着","朝某方向","在对面","经过"],"answer":1},{"type":"meaning_choice","prompt":"towards 是什么意思？（2/2）","options":["朝某方向","靠着","顺着走","在对面"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: to__rds","answer":"wa"}],"letters":["t","o","w","a","r","d","s"],"syllables":["to","wards"],"hint_cn":"只说方向，还没走到"}]},{"id":"w8-wed-reading","name_cn":"阅读理解 · 校园指路图","type":"reading","duration":10,"passage":"Our school has a big playground in the middle of the campus. The library stands on the left of the playground, and the science building is on the right. Walk along the green path past the library and you will find the small garden. The garden is not far from the gate, but the dining hall is far from it. Go straight ahead and turn right around the corner to see the art room. A sign above the door tells everyone where to go.","passage_cn":"我们学校校园中央有一个大操场。图书馆在操场左边，科学楼在右边。沿着绿道往前走，经过图书馆，你就能看到那个小花园。花园离校门不远，食堂却离得很远。一直往前走，在拐角处右转就能看见美术教室。门上方的牌子会告诉大家该往哪儿走。","questions":[{"id":"w8-wed-rd1","type":"choice","question":"Which route leads to the art room?","options":["Turn left before the library","Go straight ahead and turn right around the corner","Walk past the dining hall","Follow the green path to the garden"],"answer":1,"explanation_cn":"路线顺序：原文 Go straight ahead and turn right around the corner to see the art room，两步顺序是先直走再右转，选 B。A 方向反了，C 原文没提，D 少了一步右转。方法：指路题把 first / then / and 圈出来，按先后核对。","qtype_cn":"路线顺序"},{"id":"w8-wed-rd2","type":"choice","question":"Where is the science building?","options":["On the left of the playground","In the middle of the campus","On the right of the playground","Far from the gate"],"answer":2,"explanation_cn":"位置关系：第二句把操场左右一次说清——library on the left，science building on the right，选 C。A 是图书馆，B 说的是操场本身，D 说的是食堂。方法：左右、上下成对出现时，先画个小箭头图再选。","qtype_cn":"位置关系"},{"id":"w8-wed-rd3","type":"choice","question":"What can we learn about the dining hall?","options":["It is close to the gate","It is next to the art room","It has a sign above the door","It is far from the garden"],"answer":3,"explanation_cn":"推理判断：原文 The garden is not far from the gate, but the dining hall is far from it —— but 前后对比，it 指 garden，所以食堂离花园远，选 D。A 是花园的特点，B 原文没说，C 是美术教室门上的牌子。方法：but / however 后面常是考点。","qtype_cn":"推理判断"},{"id":"w8-wed-rd4","type":"choice","question":"Why does the writer write this passage?","options":["To tell visitors how to find places in the school","To sell books in the library","To describe a football match","To ask for a new dining hall"],"answer":0,"explanation_cn":"写作目的：看全文是不是在给人指路。文中全是 on the left / walk along / go straight ahead / turn right 这类方位词，目的是带人找到校园各处，选 A。方法：问自己「作者想让我做什么」，而不只是「我看到了什么」。","qtype_cn":"写作目的"}]},{"id":"w8-wed-kb","name_cn":"今天学的运动介词，敲一遍","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w8-wed-kb1","type":"fill","question":"在对面：o_______ [填完整单词]","answer":"opposite","explanation_cn":"opposite the school gate；也可说 across from。"},{"id":"w8-wed-kb2","type":"fill","question":"靠着：a______ [填完整单词]","answer":"against","explanation_cn":"The ladder is against the wall 梯子靠墙。"},{"id":"w8-wed-kb3","type":"fill","question":"顺着走：a____ [填完整单词]","answer":"along","explanation_cn":"walk along the street 沿着街走。"},{"id":"w8-wed-kb4","type":"fill","question":"朝某方向：t______ [填完整单词]","answer":"towards","explanation_cn":"walk towards the gate 朝大门走。"}]}]},{"day_cn":"周四","day_en":"Thursday","is_speaking_day":false,"total_duration":31,"theme_cn":"易混方位介词 + 时间介词 in / on / at + I'm shopping 阅读与听力 + 键盘拼写","modules":[{"id":"w8-thu-reading","name_cn":"阅读理解 · 一家人去购物","type":"reading","duration":10,"passage":"Last Saturday Tom went shopping with his family in the big mall. The shoe shop is between the bookshop and the cake shop, and the watch shop is beside the bookshop. His sister bought a dress, and his dad chose a suit for work. Mum picked out a pair of jeans, and his brother wanted a T-shirt and new shoes. Grandma found a small watch under the big clock above the shop door. Tom himself carried a big bag, and they were all tired but happy at noon.","passage_cn":"上周六汤姆和家人一起去大商场买东西。鞋店在书店和蛋糕店之间，钟表店就在书店旁边。姐姐买了一条连衣裙，爸爸挑了一套上班穿的西装。妈妈选了一条牛仔裤，弟弟想要一件 T 恤和新鞋。奶奶在店门上方那口大钟底下找到一块小手表。汤姆自己提着一只大袋子，中午时分大家都很累，但很开心。","questions":[{"id":"w8-thu-rd1","type":"choice","question":"Which list correctly matches each person with the thing they chose?","options":["Sister: jeans; Dad: a dress; Mum: a suit","Sister: a T-shirt; Dad: shoes; Mum: a watch","Sister: a dress; Dad: a suit; Mum: jeans","Sister: a watch; Dad: jeans; Mum: a dress"],"answer":2,"explanation_cn":"人物匹配：把人名和物品一一对应，别只看一个。第三、四句写 sister → dress、dad → suit、mum → jeans，选 C；其余三项都把至少两个人对错。方法：遇到多人多物，顺手在草稿上连三条线。","qtype_cn":"人物匹配"},{"id":"w8-thu-rd2","type":"choice","question":"How many shops are named in the passage?","options":["Two","Three","Five","Four"],"answer":3,"explanation_cn":"数字细节：逐个数别漏。文中点名的店有 shoe shop、bookshop、cake shop、watch shop，共 4 家，选 D。mall 是商场本身，不算一家店。方法：数之前先定好「数什么」，同一类才算一个。","qtype_cn":"数字细节"},{"id":"w8-thu-rd3","type":"choice","question":"In 'Mum picked out a pair of jeans', what does 'picked out' mean?","options":["Washed","Chose","Carried","Sold"],"answer":1,"explanation_cn":"词义猜测：用并列句猜。前一句 dad chose a suit，后一句 brother wanted…，都在讲挑东西，所以 picked out = chose（挑出、选中），选 B。方法：动词短语先找同一段里意思相近的句子。","qtype_cn":"词义猜测"},{"id":"w8-thu-rd4","type":"choice","question":"What is this Saturday story mainly about?","options":["A family shopping trip on Saturday","How to tell the time","The history of the mall","Where to park a car"],"answer":0,"explanation_cn":"主旨大意：看首句和末句。开头 Last Saturday Tom went shopping with his family，结尾 they were all tired but happy，中间全是每人买了什么，所以讲的是一次全家购物，选 A。B、C、D 都只碰到一个小物件或压根没提。方法：把首句、末句和中间反复出现的话题连起来，就是主旨。","qtype_cn":"主旨大意"}]},{"id":"w8-thu-grammar","name_cn":"语法 · in front of / above / between / under + in / on / at","type":"grammar","duration":10,"questions":[{"id":"w8-thu-gr1","type":"choice","question":"The teacher is standing ___ the classroom and writing on the blackboard.","options":["in the front of","in front of","among","across"],"answer":0,"explanation_cn":"站在教室内部的前面用 in the front of；in front of 指在教室外面、教室前方（图3 第 4 题易混点）。"},{"id":"w8-thu-gr2","type":"choice","question":"Look! The plane is flying ___ the clouds.","options":["above","under","between","against"],"answer":0,"explanation_cn":"飞机飞得比云高，且不接触，用 above；under 是正下方。"},{"id":"w8-thu-gr3","type":"choice","question":"The little girl sat ___ her mother and father at the table.","options":["between","among","around","along"],"answer":0,"explanation_cn":"爸爸妈妈共两个人，中间用 between；三者以上才用 among（图3 第 8 题）。"},{"id":"w8-thu-gr4","type":"choice","question":"The cat is sleeping ___ the table, so we cannot see it.","options":["under","below","over","above"],"answer":0,"explanation_cn":"被桌子盖住、看不见，正下方用 under；below 只说位置更低，不一定被盖住。"},{"id":"w8-thu-gr5","type":"fill","question":"选词填空（in / on / at）：I usually play basketball with my friend ___ Sundays.","answer":"on","explanation_cn":"星期几、具体某一天前用 on（图2 第 6 题）。"},{"id":"w8-thu-gr6","type":"fill","question":"选词填空（in / on / at）：What subjects do you often have ___ the morning?","answer":"in","explanation_cn":"in the morning / in the afternoon / in the evening 用 in（图2 第 7 题）。"}]},{"id":"w8-thu-listening","name_cn":"听力 · 谁买了什么 · 店在哪里","type":"listening","duration":5,"questions":[{"id":"w8-thu-ls1","type":"choice","question":"Listen to the dialogue. What did grandma buy?","audio_text":"Boy: Grandma, what did you buy just now? Woman: I bought a small watch in the shop beside the bookshop. Boy: It looks lovely!","options":["A watch","A dress","A pair of shoes","A bag"],"answer":0,"explanation_cn":"奶奶说 I bought a small watch（买了一块小手表），还说了店在书店旁边。"},{"id":"w8-thu-ls2","type":"choice","question":"Listen to the dialogue. Where is the shoe shop?","audio_text":"Girl: Excuse me, where can I buy new shoes? Man: The shoe shop is between the bookshop and the cake shop. Girl: Thanks a lot!","options":["Between the bookshop and the cake shop","Behind the mall","Above the watch shop","Opposite the school"],"answer":0,"explanation_cn":"男士说 between the bookshop and the cake shop（两家店之间）。"},{"id":"w8-thu-ls3","type":"choice","question":"Which picture matches the sentence you hear?","audio_text":"The boy is putting a pair of jeans into a big bag.","options":["👖","👗","👔","⌚"],"picture_options":true,"answer":0,"explanation_cn":"句子里说 a pair of jeans（一条牛仔裤），所以选 👖。"},{"id":"w8-thu-ls4","type":"fill","question":"Listen and fill in the blank: The clock hangs ___ the door of the shop.","audio_text":"The clock hangs above the door of the shop.","answer":"above","explanation_cn":"听到 hangs above the door（挂在门上方），填 above。"}]},{"id":"w8-thu-kb","name_cn":"今天购物的词，敲一遍","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w8-thu-kb1","type":"fill","question":"牛仔裤：j____ [填完整单词]","answer":"jeans","explanation_cn":"a pair of jeans 一条牛仔裤，词尾 s 别丢。"},{"id":"w8-thu-kb2","type":"fill","question":"衬衫：s____ [填完整单词]","answer":"shirt","explanation_cn":"shirt 衬衫；和 skirt（裙子）只差一个字母。"},{"id":"w8-thu-kb3","type":"fill","question":"鞋子：s____ [填完整单词]","answer":"shoes","explanation_cn":"a pair of shoes 一双鞋，shoe 加 s。"},{"id":"w8-thu-kb4","type":"fill","question":"手表：w____ [填完整单词]","answer":"watch","explanation_cn":"watch 手表；watch 也可作动词「观看」。"}]}]},{"day_cn":"周五","day_en":"Friday","is_speaking_day":false,"total_duration":46,"theme_cn":"一般现在 / 现在进行时 + 时间介词 + KET 词汇（Exercise02）+ 方位介词作文 + 听力","modules":[{"id":"w8-fri-grammar","name_cn":"语法 · 一般现在时 vs 现在进行时 + in / on / at","type":"grammar","duration":10,"questions":[{"id":"w8-fri-gr1","type":"choice","question":"Jack ___ football every weekend.","options":["plays","is playing","played","will play"],"answer":0,"explanation_cn":"every weekend 是习惯，用一般现在时第三人称单数 plays（图1 Grammar 第 1 题）。"},{"id":"w8-fri-gr2","type":"choice","question":"My sister ___ a fashion show on TV this evening.","options":["is watching","watches","watched","watch"],"answer":0,"explanation_cn":"this evening 指此刻正在进行的安排，用现在进行时 is watching（图1 第 4 题）。"},{"id":"w8-fri-gr3","type":"choice","question":"We ___ three bedrooms in our house.","options":["have","are having","has","having"],"answer":0,"explanation_cn":"have 表示「拥有」是状态动词，不用进行时（图1 第 3 题）。"},{"id":"w8-fri-gr4","type":"choice","question":"Do you ___ where I can buy some cool trainers?","options":["know","are knowing","knows","knew"],"answer":0,"explanation_cn":"know 是状态动词，一般疑问句用 Do you know（图1 第 8 题）。"},{"id":"w8-fri-gr5","type":"fill","question":"选词填空（in / on / at）：Let's have lunch together ___ noon.","answer":"at","explanation_cn":"at noon 在中午，具体时间点用 at（图2 第 8 题）。"},{"id":"w8-fri-gr6","type":"fill","question":"选词填空（in / on / at）：The Spring Festival is ___ January 1st in the Chinese lunar calendar.","answer":"on","explanation_cn":"具体日期 January 1st 前用 on（图3 综合练习二第 1 题）。"},{"id":"w8-fri-gr7","type":"fill","question":"选词填空（in / at / on）：Tom told me his parents had arrived ___ Beijing.","answer":"in","explanation_cn":"到达大城市用 arrive in；arrive at 后接机场、车站等小地点（图4 三选一第 2 题）。"}]},{"id":"w8-fri-listening","name_cn":"听力 · 此刻正在做什么","type":"listening","duration":5,"questions":[{"id":"w8-fri-ls1","type":"choice","question":"Listen to the dialogue. What is Tom doing at the moment?","audio_text":"Girl: Tom, what are you doing at the moment? Boy: I am sitting in the living room and playing computer games. Girl: Mum is cooking supper in the kitchen.","options":["Playing computer games","Cooking supper","Shopping for shoes","Reading a book"],"answer":0,"explanation_cn":"男孩说 I am … playing computer games（正在玩电脑游戏）；做饭的是妈妈。"},{"id":"w8-fri-ls2","type":"choice","question":"Listen to the dialogue. Who is cooking supper tonight?","audio_text":"Boy: Dad usually cooks supper, but he is working late today. Woman: Yes, I am cooking our supper tonight. Boy: It smells great!","options":["Mum","Dad","Grandma","Tom"],"answer":0,"explanation_cn":"usually cooks 的是爸爸，但今晚 is cooking 的是妈妈，问 tonight 要听后半句。"},{"id":"w8-fri-ls3","type":"choice","question":"Which picture matches the sentence you hear?","audio_text":"At the moment the two children are having a snack in the living room.","options":["🍪","📚","⚽","🛍️"],"picture_options":true,"answer":0,"explanation_cn":"句子里说 having a snack（吃零食），所以选饼干 🍪。"},{"id":"w8-fri-ls4","type":"fill","question":"Listen and fill in the blank: My brother and I are ___ our favourite computer games.","audio_text":"My brother and I are playing our favourite computer games.","answer":"playing","explanation_cn":"听到 are playing our favourite computer games，填 playing。"}]},{"id":"w8-fri-ket_pet","name_cn":"KET/PET题型","type":"ket_pet","duration":10,"questions":[{"id":"w8-fri-kp1","type":"choice","question":"KET: a room for sleeping in → ___","options":["bedroom","bathroom","assistant","article"],"answer":0,"explanation_cn":"睡觉的房间是 bedroom；bathroom 是洗澡的房间（图4 连线题）。"},{"id":"w8-fri-kp2","type":"choice","question":"KET: I made an ___ with Mark to go fishing on Saturday.","options":["appointment","answer","attention","arrow"],"answer":0,"explanation_cn":"make an appointment with sb. 和某人约好，是固定搭配（图4 三选一第 1 题）。"},{"id":"w8-fri-kp3","type":"choice","question":"KET: Uncle Lee usually spends his summer holiday in the rural ___.","options":["area","part","side","article"],"answer":0,"explanation_cn":"rural area 乡村地区，是固定说法（图4 三选一第 3 题）。"},{"id":"w8-fri-kp4","type":"choice","question":"KET 改错：She's liking the clothes she bought. 正确的动词形式是 ___","options":["likes","is liking","like","liked"],"answer":0,"explanation_cn":"like 是状态动词不用进行时；主语第三人称单数用 likes（图1 改错第 1 题）。"},{"id":"w8-fri-kp5","type":"choice","question":"KET 隐藏词：Beijing Roast Duck is famous ___ the world.","options":["around","between","under","against"],"answer":0,"explanation_cn":"around the world 全世界，是固定搭配（图4 隐藏词填空第 6 题）。"}]},{"id":"w8-fri-writing","name_cn":"背诵作文 · 写给 Lucy 的房间方位信","type":"writing_template","duration":15,"title":"Dear Lucy（方位介词小作文 · 全文背默）","requirement_cn":"先把整封信读三遍，再把 5 个方位介词填回去，最后背诵全文。五个空全是这一周练的方位介词！","keywords":["between","above","behind","under","beside"],"keywords_cn":["在两者之间","在上方","在后面","在下面","在旁边"],"template":"Dear Lucy, My bed is {{1}} the window and the desk. A big map hangs {{2}} my bed. The small bookcase stands {{3}} the door. My football is {{4}} the chair. Please come and sit {{5}} me this Sunday! Yours, Amy","blanks":[{"id":1,"hint_cn":"在两者之间","hint_en":"between","answer":"between"},{"id":2,"hint_cn":"在上方","hint_en":"above","answer":"above"},{"id":3,"hint_cn":"在后面","hint_en":"behind","answer":"behind"},{"id":4,"hint_cn":"在下面","hint_en":"under","answer":"under"},{"id":5,"hint_cn":"在旁边","hint_en":"beside","answer":"beside"}],"full_text":"Dear Lucy, My bed is between the window and the desk. A big map hangs above my bed. The small bookcase stands behind the door. My football is under the chair. Please come and sit beside me this Sunday! Yours, Amy","full_text_cn":"亲爱的Lucy，我的床在窗户和书桌之间。一张大地图挂在我的床上方。小书柜立在门后面。我的足球在椅子下面。这个星期天来坐在我旁边吧！你的Amy","explanation_cn":"书信三件事：称呼 Dear Lucy、正文用方位介词说清每样东西在哪儿、结尾邀请加署名。between A and B 只管两个；above 高于且不接触；behind 在后面；under 在正下方；beside 紧挨着。","explanation_en":"A short letter needs a greeting (Dear Lucy), clear place words (between, above, behind, under, beside), and a closing with your name."},{"id":"w8-fri-kb","name_cn":"今天的 KET 重点词，敲一遍","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w8-fri-kb1","type":"fill","question":"卧室：b______ [填完整单词]","answer":"bedroom","explanation_cn":"bed + room，睡觉的房间。"},{"id":"w8-fri-kb2","type":"fill","question":"约定：a__________ [填完整单词]","answer":"appointment","explanation_cn":"make an appointment with sb. 和某人约好。"},{"id":"w8-fri-kb3","type":"fill","question":"地区：a___ [填完整单词]","answer":"area","explanation_cn":"rural area 乡村地区。"},{"id":"w8-fri-kb4","type":"fill","question":"漂亮的：b________ [填完整单词]","answer":"beautiful","explanation_cn":"beau + ti + ful；a beautiful hat 一顶漂亮的帽子（图4 隐藏词）。"}]}]},{"day_cn":"周六","day_en":"Saturday","is_speaking_day":true,"total_duration":51,"theme_cn":"AI口语 + 高频词汇 + 阅读理解（深海探测） + 键盘拼写","modules":[{"id":"w8-sat-speaking","name_cn":"AI口语练习","type":"speaking","duration":30,"questions":[{"id":"w8-sat-sp1","type":"choice","sentence":"What sea animals do you like best? Why?","sentence_cn":"你最喜欢哪种海洋动物？为什么？","options":["I like whales best, because they are the biggest animals in the sea.","Whales live in the ocean.","The sea is very big and deep.","I saw fish at the aquarium last year."],"answer":0,"pronunciation_tips":"whales /weɪlz/ 的 w 不发音，biggest 双写 g，ocean /ˈəʊʃn/ 读两个字","explanation_cn":"问最喜欢哪种 + 为什么，答句要选一种并给理由。A 点名鲸鱼并说明原因；B 只是介绍；C 说海；D 讲经历，都没有回答「最喜欢什么」。","answer_cn_hint":"先说 I like … best，再用 because 说一条理由，比如最大、最聪明。","options_cn":["我最喜欢鲸鱼，因为它们是海里最大的动物。","鲸鱼住在大海里。","大海又大又深。","去年我在海洋馆看过鱼。"]},{"id":"w8-sat-sp2","type":"choice","sentence":"Would you like to dive under the sea? Why or why not?","sentence_cn":"你想潜到海面下去看看吗？为什么？","options":["Yes, I would love to see the colourful coral and the little fish.","Divers need to learn swimming first.","The sea water is salty.","My cousin can swim very well."],"answer":0,"pronunciation_tips":"dive /daɪv/ 长音，coral /ˈkɒrəl/ 两个字，colourful 重音在最前","explanation_cn":"问想不想 + 为什么，答句先表态再给理由。A 有 Yes 和想看的东西；B、D 说别人；C 说海水，都没有正面回答。","answer_cn_hint":"先说 Yes 或 No，再用 because 说想看什么、或者怕什么。","options_cn":["想，我很想看看五颜六色的珊瑚和小鱼。","潜水员要先学会游泳。","海水是咸的。","我表哥游泳游得很好。"]},{"id":"w8-sat-sp3","type":"choice","sentence":"What can we do to keep the sea clean?","sentence_cn":"我们能做些什么让大海保持干净？","options":["We can stop throwing plastic bottles into the sea and join beach clean-up days.","The sea is blue and beautiful.","Many ships sail on the sea.","Fish need water to live."],"answer":0,"pronunciation_tips":"throwing /ˈfrəʊɪŋ/ 的 th 咬舌，clean-up 连读，beach 与 bitch 音要分清","explanation_cn":"How 问方法，答句要给具体做法。A 给了两条；B 是描写；C 说船；D 说鱼，都没有回答「怎么做」。","answer_cn_hint":"用 We can + 动词原形说出具体的事，比如不扔垃圾、捡沙滩上的塑料瓶。","options_cn":["我们可以不往海里扔塑料瓶，还可以参加海滩清洁日活动。","大海是蓝色的，很美。","很多船在海面上航行。","鱼儿靠水才能活。"]},{"id":"w8-sat-sp4","type":"choice","sentence":"If you could take a deep-sea ship, what would you want to see?","sentence_cn":"如果你能坐深海潜水器，你想看什么？","options":["I would want to see the strange fish that glow in the dark water.","Deep-sea ships are very expensive.","I took a ship to Dalian last summer.","The sea is home to many animals."],"answer":0,"pronunciation_tips":"strange /streɪndʒ/ 词尾 /dʒ/，glow 读 /ɡləʊ/，dark 词尾 r 卷舌","explanation_cn":"假设句用 I would want to… 回答。A 说出想看的东西；B 说价格；C 讲过去的经历；D 介绍大海，都没回答「想看什么」。","answer_cn_hint":"用 I would want to see… 说出深海里你最想看的东西，比如发光的鱼、珊瑚。","options_cn":["我想看在黑暗的海水里发光的怪鱼。","深海潜水器非常贵。","去年夏天我坐船去了大连。","大海是很多动物的家园。"]},{"id":"w8-sat-sp5","type":"choice","sentence":"Why is the deep sea hard to visit?","sentence_cn":"为什么深海很难到达？","options":["Because the water there presses down with a very heavy weight, and it is completely dark.","Because ships are too small for children.","Because the sea is far from my city.","Because fish swim very fast."],"answer":0,"pronunciation_tips":"presses /ˈpresɪz/ 词尾 /ɪz/，weight 与 wait 同音，completely 重音在第二音节","explanation_cn":"Why 问原因，答句要用 Because 说清楚。A 说了水压大和黑暗两个原因；B、C、D 都不是深海难到的真正原因。","answer_cn_hint":"用 Because 说出水压大、没有光这两个困难。","options_cn":["因为那里的海水压下来特别重，而且一片漆黑。","因为船对小朋友来说太小了。","因为大海离我的城市很远。","因为鱼游得很快。"]}]},{"id":"w8-sat-vocab","name_cn":"高频词汇","type":"vocabulary_game","duration":5,"words":[{"word":"ocean","phonetic":"/ˈəʊʃn/","meaning":"海洋","emoji":"🌊","example_en":"The ocean covers most of the earth.","example_cn":"海洋覆盖了地球的大部分。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🦑","🤿","🌊","🪸"],"answer":2},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🌊","🐳","🦑","🪸"],"answer":0},{"type":"meaning_choice","prompt":"ocean 是什么意思？（1/2）","options":["海洋","生物；动物","珊瑚","鲸鱼"],"answer":0},{"type":"meaning_choice","prompt":"ocean 是什么意思？（2/2）","options":["生物；动物","海洋","珊瑚","潜水员"],"answer":1},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: o__an","answer":"ce"}],"letters":["o","c","e","a","n"],"syllables":["o","cean"],"hint_cn":"比 sea 更大的那片蓝，四大洋的洋"},{"word":"diver","phonetic":"/ˈdaɪvə/","meaning":"潜水员","emoji":"🤿","example_en":"The diver swims with the fish under the sea.","example_cn":"潜水员和鱼群一起在海里游泳。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🤿","🪸","🦑","🌊"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🪸","🤿","🌊","🐳"],"answer":1},{"type":"meaning_choice","prompt":"diver 是什么意思？（1/2）","options":["潜水员","珊瑚","海洋","鲸鱼"],"answer":0},{"type":"meaning_choice","prompt":"diver 是什么意思？（2/2）","options":["潜水员","鲸鱼","海洋","生物；动物"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: d__er","answer":"iv"}],"letters":["d","i","v","e","r"],"syllables":["div","er"],"hint_cn":"dive 加 er，跳水潜水的人"},{"word":"coral","phonetic":"/ˈkɒrəl/","meaning":"珊瑚","emoji":"🪸","example_en":"The coral under the sea looks like a colourful garden.","example_cn":"海底的珊瑚看起来像一座彩色的花园。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🤿","🦑","🐳","🪸"],"answer":3},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🪸","🤿","🌊","🐳"],"answer":0},{"type":"meaning_choice","prompt":"coral 是什么意思？（1/2）","options":["潜水员","海洋","生物；动物","珊瑚"],"answer":3},{"type":"meaning_choice","prompt":"coral 是什么意思？（2/2）","options":["鲸鱼","海洋","珊瑚","生物；动物"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: c__al","answer":"or"}],"letters":["c","o","r","a","l"],"syllables":["cor","al"],"hint_cn":"海底长着的五颜六色的小树林"},{"word":"creature","phonetic":"/ˈkriːtʃə/","meaning":"生物；动物","emoji":"🦑","example_en":"Strange creatures live in the deep cold water.","example_cn":"深海冷水里住着奇怪的生物。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🪸","🦑","🌊","🤿"],"answer":1},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🦑","🤿","🐳","🪸"],"answer":0},{"type":"meaning_choice","prompt":"creature 是什么意思？（1/2）","options":["生物；动物","海洋","鲸鱼","潜水员"],"answer":0},{"type":"meaning_choice","prompt":"creature 是什么意思？（2/2）","options":["潜水员","海洋","珊瑚","生物；动物"],"answer":3},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: cre__ure","answer":"at"}],"letters":["c","r","e","a","t","u","r","e"],"syllables":["crea","ture"],"hint_cn":"深海里游的奇怪活物，比如章鱼和水母"},{"word":"whale","phonetic":"/weɪl/","meaning":"鲸鱼","emoji":"🐳","example_en":"The whale is the biggest animal in the world.","example_cn":"鲸是世界上最大的动物。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🐳","🤿","🪸","🌊"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🌊","🤿","🦑","🐳"],"answer":3},{"type":"meaning_choice","prompt":"whale 是什么意思？（1/2）","options":["珊瑚","海洋","潜水员","鲸鱼"],"answer":3},{"type":"meaning_choice","prompt":"whale 是什么意思？（2/2）","options":["鲸鱼","珊瑚","潜水员","生物；动物"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: w__le","answer":"ha"}],"letters":["w","h","a","l","e"],"syllables":["whale"],"hint_cn":"海里最大的哺乳动物，w 不发音"}]},{"id":"w8-sat-reading","name_cn":"阅读理解 · 深海探测","type":"reading","duration":10,"passage":"China's deep-sea ship Fendouzhe, which means striver, can dive more than ten thousand metres under the sea. In 2020, it carried three scientists down to the deepest place on the earth, the Mariana Trench. Down there, the water presses on the ship with a very heavy weight, like an elephant standing on a small table. The lights of the ship show us strange fish and soft coral that live in the dark cold water. Scientists take photos and bring back small samples to study. One day, maybe you will also take a ship and visit the deep blue sea.","passage_cn":"中国的深海潜水器「奋斗者号」名字的意思是努力奋斗的人，它能潜到海面下一万多米。2020 年，它载着三位科学家下到地球最深的地方——马里亚纳海沟。在那里，海水用非常大的重量压着潜水器，就像一头大象站在一张小桌上。潜水器的灯光让我们看到，黑暗冰冷的海水里住着奇怪的鱼和柔软的珊瑚。科学家们拍照，还带回小小的样本来研究。说不定有一天，你也能坐上潜水器，去看看深蓝色的大海。","questions":[{"id":"w8-sat-rd1","type":"choice","question":"What does the name Fendouzhe mean?","options":["Deep blue sea","Striver","A big elephant","Small sample"],"answer":1,"explanation_cn":"细节定位：首句 which means striver 直接给答案，选 B。A、C、D 都是文中出现过的其它词，属于「看到熟词就选」的陷阱。方法：先看清问的是哪个名字，再回原文找它的解释句。","qtype_cn":"细节定位"},{"id":"w8-sat-rd2","type":"choice","question":"Why does the writer mention 'an elephant standing on a small table'?","options":["To show how heavy the water pressure is","To describe a new kind of fish","To explain how the ship was built","To say the table is very small"],"answer":0,"explanation_cn":"句意理解（打比方）：like an elephant… 是比喻，不是真有大象。前半句说 the water presses on the ship with a very heavy weight，用大象站小桌让读者感受水压有多大，选 A。方法：读比喻要问「它在形容上一句的哪个词」。","qtype_cn":"句意理解"},{"id":"w8-sat-rd3","type":"choice","question":"What can we infer about the deep sea from the passage?","options":["It is warm and bright","There are no living things","It is dark, cold and full of life","People can swim there easily"],"answer":2,"explanation_cn":"推理判断：把两句合起来推。dark cold water + strange fish and soft coral that live there → 又黑又冷但仍有生物，选 C。A 与 dark cold 相反，B 与 fish/coral 矛盾，D 原文没说，而且一万米深的水压不允许。方法：推理要「两句合并」，别只看一句。","qtype_cn":"推理判断"},{"id":"w8-sat-rd4","type":"choice","question":"What does the last sentence suggest?","options":["The ship will stop working soon","Only scientists can visit the sea","The deep sea is dangerous for everyone","The writer hopes readers may explore the sea one day"],"answer":3,"explanation_cn":"作者意图：末句 One day, maybe you will also take a ship… 用 maybe + you，是在邀请小读者将来也去探索，选 D。A、B 把话说死（stop / only），原文没有；C 与整段鼓励探索的语气相反。方法：注意 maybe / hope / one day 这类邀请式措辞。","qtype_cn":"作者意图"}]},{"id":"w8-sat-kb","name_cn":"今天学的词，敲一遍","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w8-sat-kb1","type":"fill","question":"海洋：o____ [填完整单词]","answer":"ocean","explanation_cn":"ocean 读 /ˈəʊʃn/；太平洋是 the Pacific Ocean。"},{"id":"w8-sat-kb2","type":"fill","question":"潜水员：d___ [填完整单词]","answer":"diver","explanation_cn":"dive 潜水 + er 人；diver 就是潜水员。"},{"id":"w8-sat-kb3","type":"fill","question":"珊瑚：c____ [填完整单词]","answer":"coral","explanation_cn":"coral 读 /ˈkɒrəl/；珊瑚礁是 coral reef。"},{"id":"w8-sat-kb4","type":"fill","question":"生物；动物：c_______ [填完整单词]","answer":"creature","explanation_cn":"crea + ture；sea creature 海洋生物。"}]}]},{"day_cn":"周日","day_en":"Sunday","is_speaking_day":false,"total_duration":21,"theme_cn":"高频词汇 + 完形填空（科技馆研学日） + 键盘拼写","modules":[{"id":"w8-sun-vocab","name_cn":"高频词汇","type":"vocabulary_game","duration":5,"words":[{"word":"satellite","phonetic":"/ˈsætəlaɪt/","meaning":"卫星","emoji":"🛰️","example_en":"The satellite sends messages back to the earth.","example_cn":"卫星把信息发回地球。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🛞","🔋","📦","🛰️"],"answer":3},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🚀","🔋","🛰️","🛞"],"answer":2},{"type":"meaning_choice","prompt":"satellite 是什么意思？（1/2）","options":["模型","轮子","电池","卫星"],"answer":3},{"type":"meaning_choice","prompt":"satellite 是什么意思？（2/2）","options":["卫星","包裹","轮子","模型"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: sat__lite","answer":"el"}],"letters":["s","a","t","e","l","l","i","t","e"],"syllables":["sat","el","lite"],"hint_cn":"绕着地球转、帮我们导航的小机器"},{"word":"model","phonetic":"/ˈmɒdl/","meaning":"模型","emoji":"🚀","example_en":"We watched a model rocket fly up in the museum.","example_cn":"我们在博物馆看了一枚火箭模型飞起来。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["📦","🚀","🛞","🛰️"],"answer":1},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🚀","🔋","🛞","📦"],"answer":0},{"type":"meaning_choice","prompt":"model 是什么意思？（1/2）","options":["模型","包裹","轮子","电池"],"answer":0},{"type":"meaning_choice","prompt":"model 是什么意思？（2/2）","options":["轮子","包裹","电池","模型"],"answer":3},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: m__el","answer":"od"}],"letters":["m","o","d","e","l"],"syllables":["mod","el"],"hint_cn":"照着真东西做的小样品，role model 是榜样"},{"word":"battery","phonetic":"/ˈbætri/","meaning":"电池","emoji":"🔋","example_en":"The toy robot cannot move without a battery.","example_cn":"玩具机器人没有电池就动不了。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🚀","📦","🛞","🔋"],"answer":3},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🚀","🛰️","📦","🔋"],"answer":3},{"type":"meaning_choice","prompt":"battery 是什么意思？（1/2）","options":["模型","包裹","电池","轮子"],"answer":2},{"type":"meaning_choice","prompt":"battery 是什么意思？（2/2）","options":["电池","包裹","轮子","卫星"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: ba__ery","answer":"tt"}],"letters":["b","a","t","t","e","r","y"],"syllables":["bat","te","ry"],"hint_cn":"给玩具和手机供电的小方块"},{"word":"wheel","phonetic":"/wiːl/","meaning":"轮子","emoji":"🛞","example_en":"The small robot has four wheels and runs fast.","example_cn":"小机器人有四个轮子，跑得很快。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["📦","🛞","🔋","🛰️"],"answer":1},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🔋","🛞","📦","🛰️"],"answer":1},{"type":"meaning_choice","prompt":"wheel 是什么意思？（1/2）","options":["包裹","轮子","模型","卫星"],"answer":1},{"type":"meaning_choice","prompt":"wheel 是什么意思？（2/2）","options":["电池","轮子","卫星","包裹"],"answer":1},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: w__el","answer":"he"}],"letters":["w","h","e","e","l"],"syllables":["wheel"],"hint_cn":"圆的、会转的，车靠它跑，wh 开头"},{"word":"package","phonetic":"/ˈpækɪdʒ/","meaning":"包裹","emoji":"📦","example_en":"The robot carried a heavy package to our door.","example_cn":"机器人把一个重包裹搬到了我家门口。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🚀","🔋","📦","🛞"],"answer":2},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🚀","🛰️","🛞","📦"],"answer":3},{"type":"meaning_choice","prompt":"package 是什么意思？（1/2）","options":["包裹","卫星","轮子","模型"],"answer":0},{"type":"meaning_choice","prompt":"package 是什么意思？（2/2）","options":["包裹","卫星","模型","轮子"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: pa__age","answer":"ck"}],"letters":["p","a","c","k","a","g","e"],"syllables":["pack","age"],"hint_cn":"打包好要送出的纸箱子"}]},{"id":"w8-sun-cloze","name_cn":"完形填空 · 科技馆研学日","type":"cloze","duration":10,"passage":"Last Saturday our class visited the science museum in our city. At the gate, our teacher gave each of us a small 1___ and asked us to write down new words. First we watched a model rocket fly up, and the guide told us how satellites send 2___ to the earth. Then we saw a small robot with four wheels carry a heavy 3___ to the door. In the deep-sea room, a screen showed us the beautiful coral under the 4___ and a diver swimming beside the fish. My friend Tom said the penguin video was the 5___ part of the day. On the bus, we talked about the trip and promised to come 6___ soon.","passage_cn":"上个星期六，我们班参观了我们城市的科学博物馆。在门口，老师发给每个人一个小笔记本，让我们记下新单词。我们先看了一枚火箭模型飞起来，讲解员告诉我们卫星是怎样把信息发回地球的。接着我们看见一台有四个轮子的小机器人把一个重重的包裹搬到门口。在深海展区，一块大屏幕给我们看了海底美丽的珊瑚，还有一位潜水员在鱼群旁边游。我的朋友汤姆说，企鹅的视频是这一天最棒的部分。回程的公交车上，我们一路聊着这次参观，还约好很快再来一次。","questions":[{"id":"w8-sun-cz1","type":"choice","question":"1___","options":["ticket","bottle","notebook","photo"],"answer":2,"explanation_cn":"上下文线索：后半句 write down new words（记生词），能用来写的是 notebook，选 C。方法：完形先读空后面那半句，答案常就藏在那里。","qtype_cn":"上下文线索"},{"id":"w8-sun-cz2","type":"choice","question":"2___","options":["messages","money","music","medicine"],"answer":0,"explanation_cn":"固定搭配：send messages to…（把信息发回…）是讲卫星时的常用说法，选 A。money / music / medicine 也能和 send 搭配，但和 satellites、guide 讲解的科学内容对不上。方法：语法都通时，按语境选。","qtype_cn":"固定搭配"},{"id":"w8-sun-cz3","type":"choice","question":"3___","options":["garden","package","dinner","jacket"],"answer":1,"explanation_cn":"语义搭配：carry a heavy… 后面要接能搬的东西，package（包裹）最合适，选 B；garden 是地方，dinner 是饭，jacket 谈不上 heavy。方法：看动词和形容词给名词划的范围。","qtype_cn":"语义搭配"},{"id":"w8-sun-cz4","type":"choice","question":"4___","options":["sky","train","tree","sea"],"answer":3,"explanation_cn":"逻辑常识：这一句在 deep-sea room，珊瑚长在海里，under the sea，选 D。方法：别忘了小标题、场景词（deep-sea）也在给提示。","qtype_cn":"逻辑常识"},{"id":"w8-sun-cz5","type":"choice","question":"5___","options":["well","better","best","good"],"answer":2,"explanation_cn":"语法形式：the ＋ 最高级 ＋ 单数名词，the best part 意为「最棒的部分」，选 C；better 是比较级（常跟 than），good / well 是原级。方法：空格前有 the，先想想是不是要最高级。","qtype_cn":"语法形式"},{"id":"w8-sun-cz6","type":"choice","question":"6___","options":["again","often","early","alone"],"answer":0,"explanation_cn":"固定短语：come again soon（很快再来）是道别时的常用说法，选 A；often 表频率、early 表时间早、alone 表独自，都凑不成「再来」。方法：把整句连起来读，选读得最顺的那个。","qtype_cn":"固定短语"}]},{"id":"w8-sun-kb","name_cn":"今天学的词，敲一遍","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w8-sun-kb1","type":"fill","question":"卫星：s_________ [填完整单词]","answer":"satellite","explanation_cn":"sat + el + lite；北斗就是中国的 satellite navigation system。"},{"id":"w8-sun-kb2","type":"fill","question":"模型：m____ [填完整单词]","answer":"model","explanation_cn":"model rocket 火箭模型；作文里拼机器人 model。"},{"id":"w8-sun-kb3","type":"fill","question":"电池：b______ [填完整单词]","answer":"battery","explanation_cn":"周五作文里的词，battery 让机器人动起来。"},{"id":"w8-sun-kb4","type":"fill","question":"轮子：w____ [填完整单词]","answer":"wheel","explanation_cn":"wheel 读 /wiːl/，wh 开头 w 要发音。"},{"id":"w8-sun-kb5","type":"fill","question":"包裹：p______ [填完整单词]","answer":"package","explanation_cn":"pack 打包 + age；机器人搬的就是 package。"}]}]}];
const WEEK9 = [{"day_cn":"周一","day_en":"Monday","is_speaking_day":true,"total_duration":51,"theme_cn":"北斗导航 · 高频词汇 + 阅读理解 + 键盘拼写","modules":[{"id":"w9-mon-speaking","name_cn":"AI口语练习","type":"speaking","duration":30,"questions":[{"id":"w9-mon-sp1","type":"choice","sentence":"What do you do when you cannot find the way?","sentence_cn":"找不到路的时候你会怎么做？","options":["I open a map app on my phone and it shows me the way.","I close my eyes and wait for a minute.","I ask the road to move for me.","I sit down on the ground and cry."],"answer":0,"pronunciation_tips":"map app 连读成 /mæpæp/，shows me the way 里 the 轻轻带过","explanation_cn":"问做法，答句要说出具体办法。A 说出打开地图 App 看路线这个真实可行的办法；B 闭眼等待解决不了问题；C、D 都不合常理。","answer_cn_hint":"用 I open / I ask… 说出你会用的找路办法，比如看地图、问路人。","options_cn":["我打开手机上的地图应用，它给我指路。","我闭上眼睛等一分钟。","我让马路自己给我挪开。","我坐在地上大哭。"]},{"id":"w9-mon-sp2","type":"choice","sentence":"Why is Beidou useful for farmers?","sentence_cn":"为什么北斗对农民很有用？","options":["It helps farmers guide their machines and know where the fields are.","Beidou is an interesting TV show.","Farmers do not like satellites at all.","Rice grows much faster at night."],"answer":0,"pronunciation_tips":"satellites /ˈsætəlaɪts/ 词尾 /ts/ 要轻，machines /məˈʃiːnz/ 重音在后","explanation_cn":"Why 问原因，答句要给出理由。A 说了北斗帮农民引导农机、定位田块这两个用处；B 说电视节目；C 与问题相反；D 说水稻生长，都答非所问。","answer_cn_hint":"用 It helps farmers… 说出北斗帮农民做的具体事情。","options_cn":["它帮农民引导农机，还能知道田在哪里。","北斗是一档有趣的电视节目。","农民一点也不喜欢卫星。","水稻在晚上长得更快。"]},{"id":"w9-mon-sp3","type":"choice","sentence":"If you could design a new satellite, what would it do?","sentence_cn":"如果你能设计一颗新卫星，你想让它做什么？","options":["I would make it warn people before floods and typhoons come.","I would eat it for lunch with rice.","Satellites are very heavy and cold.","My school has many computers."],"answer":0,"pronunciation_tips":"typhoons /taɪˈfuːnz/ 重音在后，warn 与 warm 别读混，floods 里 oo 读短音 /ʌ/","explanation_cn":"If 引导的假设句用 I would… 回答。A 说出卫星提前预警洪水台风这个真实用途；B 不合理；C、D 都不是卫星的功能。","answer_cn_hint":"用 I would make it… 说出你想让新卫星做的一件事，比如预警天气、帮迷路的人。","options_cn":["我想让它在洪水和台风来之前提醒大家。","我想把它当午饭吃掉。","卫星又重又冷。","我的学校有很多电脑。"]},{"id":"w9-mon-sp4","type":"choice","sentence":"How can we travel safely to a far city?","sentence_cn":"去很远的城市旅行，怎么才能安全？","options":["We can check the route on a navigation app and tell our family first.","We can run very fast to the city.","Far cities do not have any roads.","We should travel without any shoes."],"answer":0,"pronunciation_tips":"navigation /ˌnævɪˈɡeɪʃn/ 重音在 ga，route 与 root 同音，family 重音在前","explanation_cn":"How 问方法，答句要给出具体做法。A 给了两条：用导航查路线、出发前告诉家人；B 跑去远城不现实；C、D 都不合常理。","answer_cn_hint":"用 We can… 说出查路线、告诉家人这样的具体做法。","options_cn":["我们可以先用导航查好路线，出发前告诉家人。","我们可以飞快地跑到那个城市。","远的城市没有路。","我们应该光着脚去旅行。"]},{"id":"w9-mon-sp5","type":"choice","sentence":"What makes you feel proud of our country?","sentence_cn":"什么让你为我们的国家感到自豪？","options":["Beidou, the fast trains and the space station make me feel proud.","I am proud because it is hot today.","Proud people like to shout in class.","Our country has a very long history of waiting."],"answer":0,"pronunciation_tips":"proud /praʊd/ 的 r 要卷舌，trains 里 ai 读 /eɪ/，station /ˈsteɪʃn/ 重音在前","explanation_cn":"问的是让你自豪的东西，答句要点名具体成就。A 点名北斗、高铁、空间站这些了不起的科技成就；B 说天气；C、D 答非所问。","answer_cn_hint":"先说出具体的成就或名字，再加一句 They make me feel proud。","options_cn":["北斗、飞快的高铁和空间站让我感到自豪。","我骄傲是因为今天很热。","骄傲的人喜欢在上课时大喊。","我们国家有很长的等待历史。"]}]},{"id":"w9-mon-vocab","name_cn":"高频词汇","type":"vocabulary_game","duration":5,"words":[{"word":"compass","phonetic":"/ˈkʌmpəs/","meaning":"罗盘；指南针","emoji":"🧭","example_en":"The compass shows us the way in the mountains.","example_cn":"在山里，罗盘为我们指引方向。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🧳","🧭","🗺️","📡"],"answer":1},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🏅","📡","🗺️","🧭"],"answer":3},{"type":"meaning_choice","prompt":"compass 是什么意思？（1/2）","options":["罗盘；指南针","旅行","自豪的；骄傲的","雷达"],"answer":0},{"type":"meaning_choice","prompt":"compass 是什么意思？（2/2）","options":["自豪的；骄傲的","罗盘；指南针","旅行","地图"],"answer":1},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: co__ass","answer":"mp"}],"letters":["c","o","m","p","a","s","s"],"syllables":["com","pass"],"hint_cn":"圆盘里有一根总是指向南北的小针"},{"word":"map","phonetic":"/mæp/","meaning":"地图","emoji":"🗺️","example_en":"The map app on my phone shows me the way home.","example_cn":"手机上的地图应用告诉我回家的路。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["📡","🧭","🗺️","🏅"],"answer":2},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🧭","📡","🗺️","🏅"],"answer":2},{"type":"meaning_choice","prompt":"map 是什么意思？（1/2）","options":["雷达","自豪的；骄傲的","地图","罗盘；指南针"],"answer":2},{"type":"meaning_choice","prompt":"map 是什么意思？（2/2）","options":["雷达","罗盘；指南针","自豪的；骄傲的","地图"],"answer":3},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: m__p","answer":"a"}],"letters":["m","a","p"],"syllables":["map"],"hint_cn":"画着路线和城镇、帮我们找路的一张图"},{"word":"travel","phonetic":"/ˈtrævl/","meaning":"旅行","emoji":"🧳","example_en":"We travel to Beijing by fast train every spring.","example_cn":"每年春天我们坐高铁去北京旅行。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🧭","🧳","📡","🏅"],"answer":1},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🗺️","🧳","🏅","🧭"],"answer":1},{"type":"meaning_choice","prompt":"travel 是什么意思？（1/2）","options":["旅行","自豪的；骄傲的","罗盘；指南针","雷达"],"answer":0},{"type":"meaning_choice","prompt":"travel 是什么意思？（2/2）","options":["旅行","雷达","自豪的；骄傲的","地图"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: tr__el","answer":"av"}],"letters":["t","r","a","v","e","l"],"syllables":["tra","vel"],"hint_cn":"去别的地方走走看看"},{"word":"radar","phonetic":"/ˈreɪdɑː/","meaning":"雷达","emoji":"📡","example_en":"The radar helps the ship find the way in the dark.","example_cn":"黑夜里，雷达帮大船找到航线。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🏅","🧳","📡","🧭"],"answer":2},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🧭","🏅","📡","🗺️"],"answer":2},{"type":"meaning_choice","prompt":"radar 是什么意思？（1/2）","options":["自豪的；骄傲的","雷达","旅行","罗盘；指南针"],"answer":1},{"type":"meaning_choice","prompt":"radar 是什么意思？（2/2）","options":["罗盘；指南针","自豪的；骄傲的","雷达","地图"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: r__ar","answer":"ad"}],"letters":["r","a","d","a","r"],"syllables":["ra","dar"],"hint_cn":"用无线电波探测远处东西的机器"},{"word":"proud","phonetic":"/praʊd/","meaning":"自豪的；骄傲的","emoji":"🏅","example_en":"We feel proud when the Chinese flag goes up.","example_cn":"五星红旗升起时，我们很自豪。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🧳","🏅","🧭","🗺️"],"answer":1},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["📡","🏅","🗺️","🧳"],"answer":1},{"type":"meaning_choice","prompt":"proud 是什么意思？（1/2）","options":["罗盘；指南针","自豪的；骄傲的","雷达","旅行"],"answer":1},{"type":"meaning_choice","prompt":"proud 是什么意思？（2/2）","options":["旅行","雷达","罗盘；指南针","自豪的；骄傲的"],"answer":3},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: p__ud","answer":"ro"}],"letters":["p","r","o","u","d"],"syllables":["proud"],"hint_cn":"心里美滋滋、觉得了不起的那种感觉"}]},{"id":"w9-mon-reading","name_cn":"阅读理解 · 中国北斗","type":"reading","duration":10,"passage":"Beidou is China's own navigation satellite system. The satellites fly high above us and send signals to phones, buses and ships. With Beidou, a bus app can tell you when the next bus will arrive. Farmers also use Beidou to guide their machines in big fields. When fishermen sail far from home, Beidou helps them find the safe way back. Many children say they want to build better satellites when they grow up.","passage_cn":"北斗是中国自己的导航卫星系统。这些卫星在我们头顶很高的地方飞行，把信号发给手机、公交车和轮船。有了北斗，公交应用能告诉你下一班车什么时候到。农民也用北斗在大田里引导农机作业。渔民出海离家很远时，北斗帮他们找到安全回家的路。许多小朋友说，长大以后要造出更好的卫星。","questions":[{"id":"w9-mon-rd1","type":"choice","question":"What do Beidou satellites send to phones, buses and ships?","options":["Postcards","Tickets","Signals","Letters"],"answer":2,"explanation_cn":"细节定位：圈出关键词 send，回原文第二句 the satellites fly high above us and send signals to phones, buses and ships，直接选 C。A、B、D 都是文中没有寄过的东西。方法：细节题先圈动词和名词，再回原文找那一句。","qtype_cn":"细节定位"},{"id":"w9-mon-rd2","type":"choice","question":"In 'a bus app can tell you when the next bus will arrive', what does 'arrive' mean?","options":["To get to a place","To fly away","To fall down","To go to sleep"],"answer":0,"explanation_cn":"词义猜测：不查字典，用上下文猜。公交应用告诉你下一班车什么时候到站，所以 arrive 是「到达」的意思，选 A。B 飞走、C 摔倒、D 睡觉都和公交车到站无关。方法：把选项代回原句读一遍，最通顺的就是答案。","qtype_cn":"词义猜测"},{"id":"w9-mon-rd3","type":"choice","question":"What can we infer about Beidou from the passage?","options":["Only farmers can use it","It helps people in many different jobs","It works only at night","It is made in America"],"answer":1,"explanation_cn":"推理判断：把两句合起来推。文中写了乘客、农民、渔民都在用北斗，说明它帮助很多不同行业的人，选 B。A 太绝对，原文还写了公交应用；C 原文没说；D 与首句 China's own 相反。方法：推理要两句合并，别只盯一句。","qtype_cn":"推理判断"},{"id":"w9-mon-rd4","type":"choice","question":"Why does the writer end with children wanting to build satellites?","options":["To show Beidou is too hard for children","To say satellites are cheap toys","To ask children to stop using phones","To hope young readers will join this work one day"],"answer":3,"explanation_cn":"作者意图：末句写许多小朋友长大想造更好的卫星，是在鼓励小读者将来也参与这项事业，选 D。A 把话说死；B 与卫星的高科技属性相反；C 原文没提。方法：注意 maybe、want、one day 这类邀请式措辞。","qtype_cn":"作者意图"}]},{"id":"w9-mon-kb","name_cn":"今天学的词，敲一遍","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w9-mon-kb1","type":"fill","question":"罗盘；指南针：c______ [填完整单词]","answer":"compass","explanation_cn":"com + pass；罗盘里的小针总是指向南北。"},{"id":"w9-mon-kb2","type":"fill","question":"地图：m__ [填完整单词]","answer":"map","explanation_cn":"map 地图；map app 地图应用。"},{"id":"w9-mon-kb3","type":"fill","question":"旅行：t_____ [填完整单词]","answer":"travel","explanation_cn":"travel 旅行；travel to Beijing 去北京旅行。"},{"id":"w9-mon-kb4","type":"fill","question":"自豪的；骄傲的：p____ [填完整单词]","answer":"proud","explanation_cn":"be proud of… 为……感到自豪。"}]}]},{"day_cn":"周二","day_en":"Tuesday","is_speaking_day":false,"total_duration":31,"theme_cn":"杂交水稻阅读 + 一般过去时（不规则动词） + 稻田研学听力 + 键盘拼写","modules":[{"id":"w9-tue-reading","name_cn":"阅读理解 · 袁隆平的杂交水稻","type":"reading","duration":10,"passage":"Yuan Longping was a great Chinese scientist. He studied hybrid rice for more than fifty years. Hybrid rice can give much more grain than common rice, so farmers harvest more food from the same fields. Thanks to his work, millions of people around the world have enough to eat. Yuan often said that his dream was to rest under rice plants as tall as a man. Today, students visit the rice fields and learn to finish every grain in their bowls.","passage_cn":"袁隆平是一位伟大的中国科学家。他研究杂交水稻五十多年。杂交水稻能比普通水稻结出多得多的谷粒，所以农民在同样的田里能收获更多粮食。多亏了他的工作，世界上几百万人都有了足够的食物。袁爷爷常说，他的梦想是在像人一样高的稻子下面乘凉。今天，同学们走进稻田，学会把碗里的每一粒米都吃干净。","questions":[{"id":"w9-tue-rd1","type":"choice","question":"How long did Yuan Longping study hybrid rice?","options":["For ten years","For more than fifty years","For two weeks","For one summer"],"answer":1,"explanation_cn":"数字细节：圈出问的时长，第二句 He studied hybrid rice for more than fifty years 直接给答案，选 B。A、C、D 都是把数字改小了。方法：数字题要把文中数字圈出来，别凭印象选。","qtype_cn":"数字细节"},{"id":"w9-tue-rd2","type":"choice","question":"In 'farmers harvest more food from the same fields', what does 'harvest' mean?","options":["To buy food from shops","To throw food away","To gather food from the fields","To cook food at home"],"answer":2,"explanation_cn":"词义猜测：前一句说杂交水稻结出更多谷粒，后一句说 from the same fields，所以 harvest 是「收割、收获」，选 C。A 买食物、B 扔食物、D 在家做饭都与田里收粮对不上。方法：生词前后往往藏着解释，先读上下文再猜。","qtype_cn":"词义猜测"},{"id":"w9-tue-rd3","type":"choice","question":"What can we infer from the passage?","options":["Yuan worked alone with no helpers","Hybrid rice helps solve the food problem","Common rice is better than hybrid rice","Yuan stopped working when he got old"],"answer":1,"explanation_cn":"推理判断：第四句说 thanks to his work, millions of people have enough to eat，可以推出杂交水稻帮助解决了吃饭问题，选 B。A 原文没说他一个人干；C 与 more grain 相反；D 原文没提他停下工作。方法：推理题的答案必须能在原文找到依据。","qtype_cn":"推理判断"},{"id":"w9-tue-rd4","type":"choice","question":"Which is the best title for this passage?","options":["A Trip to a Museum","How to Cook Rice","My Happy Weekend","Yuan Longping and His Hybrid Rice"],"answer":3,"explanation_cn":"标题选择：首句介绍袁隆平，后面每一句都围绕他和杂交水稻展开，所以标题要罩住全文，选 D。A 博物馆之旅、B 做饭方法、C 快乐周末，都只碰到边角。方法：标题要能概括整篇，只提一个细节的选项先排除。","qtype_cn":"标题选择"}]},{"id":"w9-tue-grammar","name_cn":"语法 · 一般过去时（不规则动词）","type":"grammar","duration":10,"questions":[{"id":"w9-tue-gr1","type":"fill","question":"用所给动词的过去式填空：Last Sunday we ___ (go) to Grandpa Li's rice field.","answer":"went","explanation_cn":"go 的过去式是不规则的 went；last Sunday 是过去的时间标志。"},{"id":"w9-tue-gr2","type":"fill","question":"用所给动词的过去式填空：We ___ (see) many golden fields on the way.","answer":"saw","explanation_cn":"see 的过去式是 saw；看见许多金黄的稻田。"},{"id":"w9-tue-gr3","type":"fill","question":"用所给动词的过去式填空：I ___ (take) a lot of photos of the rice.","answer":"took","explanation_cn":"take 的过去式是 took；take photos 拍照。"},{"id":"w9-tue-gr4","type":"fill","question":"用所给动词的过去式填空：At noon we ___ (eat) noodles at a small farm restaurant.","answer":"ate","explanation_cn":"eat 的过去式是 ate；中午在农家小馆吃面。"},{"id":"w9-tue-gr5","type":"fill","question":"用所给动词的过去式填空：Mum ___ (buy) some fresh rice at the village market.","answer":"bought","explanation_cn":"buy 的过去式是 bought；buy 与 brought 别混，brought 是 bring 的过去式。"},{"id":"w9-tue-gr6","type":"fill","question":"用所给动词的过去式填空：The little birds ___ (fly) over the fields in the sky.","answer":"flew","explanation_cn":"fly 的过去式是 flew；小鸟从田野上空飞过。"}]},{"id":"w9-tue-listening","name_cn":"听力 · 稻田研学记","type":"listening","duration":5,"questions":[{"id":"w9-tue-ls1","type":"choice","question":"Listen to the dialogue. Where did the class go this morning?","audio_text":"Girl: Where did you go this morning, Ben? Boy: We went to Grandpa Li's rice field. We helped him harvest the rice. Girl: That sounds like a real farm class!","options":["To a rice field","To a bookshop","To the science museum","To the beach"],"answer":0,"explanation_cn":"男孩说 We went to Grandpa Li's rice field，还帮着收稻子，所以去的是稻田。"},{"id":"w9-tue-ls2","type":"choice","question":"Listen to the dialogue. What did Grandpa Li give the children?","audio_text":"Girl: Grandpa Li, your rice field is so big! Man: Thank you. Here are some rice seeds for you, kids. Girl: Wow, thank you! I will plant them at school.","options":["Some rice seeds","A big kite","Two tickets","A red scarf"],"answer":0,"explanation_cn":"李爷爷说 Here are some rice seeds for you，送的是稻种，男孩还说要种在学校里。"},{"id":"w9-tue-ls3","type":"choice","question":"Which picture matches the sentence you hear?","audio_text":"The farmers are cutting the golden rice in the field.","options":["🌾","🐦","🗼","🏔️"],"picture_options":true,"answer":0,"explanation_cn":"句子里说 cutting the golden rice（收割金黄的稻子），所以选稻穗 🌾。"},{"id":"w9-tue-ls4","type":"fill","question":"Listen and fill in the blank: In autumn, the rice field turns ___ and gold.","audio_text":"In autumn, the rice field turns yellow and gold.","answer":"yellow","explanation_cn":"听到 turns yellow and gold，空里填 yellow。"}]},{"id":"w9-tue-kb","name_cn":"阅读重点词，敲一遍","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w9-tue-kb1","type":"fill","question":"水稻：r__ [填完整单词]","answer":"rice","explanation_cn":"rice 水稻；rice field 稻田。"},{"id":"w9-tue-kb2","type":"fill","question":"谷粒：g____ [填完整单词]","answer":"grain","explanation_cn":"finish every grain 把每一粒米都吃干净。"},{"id":"w9-tue-kb3","type":"fill","question":"种子：s___ [填完整单词]","answer":"seed","explanation_cn":"rice seeds 稻种；seed 里 ea 读长音 /iː/。"},{"id":"w9-tue-kb4","type":"fill","question":"收割；收获：h______ [填完整单词]","answer":"harvest","explanation_cn":"harvest the rice 收割水稻。"}]}]},{"day_cn":"周三","day_en":"Wednesday","is_speaking_day":true,"total_duration":51,"theme_cn":"港珠澳大桥 · 高频词汇 + 阅读理解 + 键盘拼写","modules":[{"id":"w9-wed-speaking","name_cn":"AI口语练习","type":"speaking","duration":30,"questions":[{"id":"w9-wed-sp1","type":"choice","sentence":"How do you like to travel, by bus, by train or by ship?","sentence_cn":"你喜欢怎么出行，坐公交、火车还是轮船？","options":["I like the train best, because it is fast and I can watch the view outside.","Trains are made of metal.","I had my lunch at noon.","Ships cannot swim like fish."],"answer":0,"pronunciation_tips":"train 里 ai 读 /eɪ/，view /vjuː/ 的 v 要咬唇，outside 重音在前","explanation_cn":"问偏好和理由，答句要选一种并说明为什么。A 选了火车并给出快、能看风景两个理由；B 只说材质；C、D 答非所问。","answer_cn_hint":"先说 I like … best，再用 because 说一条理由，比如快、稳、能看到风景。","options_cn":["我最喜欢坐火车，因为它又快，我还能看窗外的风景。","火车是金属做的。","我中午吃了午饭。","轮船不能像鱼一样游泳。"]},{"id":"w9-wed-sp2","type":"choice","sentence":"What can you see from a high bridge?","sentence_cn":"从高高的桥上你能看到什么？","options":["I can see ships sailing under the bridge and waves below.","I can see my homework on the desk.","Bridges are very expensive to build.","The bridge goes to my school."],"answer":0,"pronunciation_tips":"bridge 里 dg 读 /dʒ/，sailing /ˈseɪlɪŋ/ 的 ai 读 /eɪ/，below 重音在后","explanation_cn":"What 问看到的东西，答句要说出具体的景物。A 说了桥下航行的船和脚下的海浪；B 说作业；C、D 都不是从桥上看到的东西。","answer_cn_hint":"用 I can see… 说出桥上的视野，比如船、海浪、远处的岛。","options_cn":["我能看到船在桥下航行，脚下是海浪。","我能看到书桌上的作业。","修桥非常花钱。","这座桥通向我的学校。"]},{"id":"w9-wed-sp3","type":"choice","sentence":"What should we do to stay safe near the sea?","sentence_cn":"在海边怎样保证安全？","options":["We should swim only where adults can see us and never go into deep water alone.","We should run quickly into the big waves.","The sea water is full of salt.","Fish like swimming in warm water."],"answer":0,"pronunciation_tips":"adults /əˈdʌlts/ 重音在后，deep water 连读，alone /əˈləʊn/ 重音在后","explanation_cn":"问安全做法，答句要给出具体规则。A 说了两条：只在大人看得见的地方游、不独自去深水；B 是危险行为；C、D 都不是安全建议。","answer_cn_hint":"用 We should… 说出海边安全规则，比如跟着大人、不下深水。","options_cn":["我们应该只在大人看得见的地方游泳，绝不独自去深水区。","我们应该飞快地冲进大浪里。","海水里全是盐。","鱼喜欢在温水里游泳。"]},{"id":"w9-wed-sp4","type":"choice","sentence":"Where would you like to go for a class trip?","sentence_cn":"班级出游你想去哪里？","options":["I would like to visit a big sea bridge and learn how engineers built it.","Trips always make me sleepy.","Our classroom is on the third floor.","Buses in our city are often late."],"answer":0,"pronunciation_tips":"engineer /ˌendʒɪˈnɪə/ 重音在后，built 与 bite 别混，visit 重音在前","explanation_cn":"Where 问地点，答句要说出想去的地方。A 说想去看跨海大桥、学建桥知识；B 说感受；C、D 答非所问。","answer_cn_hint":"用 I would like to visit… 说出想去的地方，再加一句想学什么。","options_cn":["我想去看一座跨海大桥，了解工程师是怎么把它建起来的。","出游总让我犯困。","我们的教室在三楼。","我们市的公交车经常迟到。"]},{"id":"w9-wed-sp5","type":"choice","sentence":"Why do engineers build tunnels under the sea?","sentence_cn":"工程师为什么要在海底修隧道？","options":["Because big ships must pass over the sea, so cars go under the seabed in a tunnel.","Because tunnels are very colourful.","Because cars like to stay in dark places.","Because the sea is always noisy."],"answer":0,"pronunciation_tips":"tunnel /ˈtʌnl/ 重音在前，seabed 里 ea 读长音 /iː/，noisy 的 oi 读 /ɔɪ/","explanation_cn":"Why 问原因，答句要用 Because 说清楚。A 说了船要过海面、车走海底，互不打扰；B、C、D 都不是修海底隧道的真正原因。","answer_cn_hint":"用 Because 说出船在上面走、车在下面走这样的理由。","options_cn":["因为大船要在海面上通行，所以汽车从海底的隧道里走。","因为隧道五颜六色。","因为汽车喜欢待在黑暗的地方。","因为大海总是很吵。"]}]},{"id":"w9-wed-vocab","name_cn":"高频词汇","type":"vocabulary_game","duration":5,"words":[{"word":"tower","phonetic":"/ˈtaʊə/","meaning":"塔楼；塔","emoji":"🗼","example_en":"The bridge stands on tall towers over the sea.","example_cn":"大桥立在海面上高高的塔楼上面。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🗼","⛵","⛈️","🚇"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["⛵","🌫️","🚇","🗼"],"answer":3},{"type":"meaning_choice","prompt":"tower 是什么意思？（1/2）","options":["航行","隧道","风暴；暴风雨","塔楼；塔"],"answer":3},{"type":"meaning_choice","prompt":"tower 是什么意思？（2/2）","options":["风暴；暴风雨","航行","隧道","塔楼；塔"],"answer":3},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: t__er","answer":"ow"}],"letters":["t","o","w","e","r"],"syllables":["tow","er"],"hint_cn":"又高又结实、顶天立地的柱子"},{"word":"tunnel","phonetic":"/ˈtʌnl/","meaning":"隧道","emoji":"🚇","example_en":"The train goes through a long tunnel under the mountain.","example_cn":"火车穿过山下的长隧道。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🗼","⛵","🚇","🌫️"],"answer":2},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🗼","🌫️","⛈️","🚇"],"answer":3},{"type":"meaning_choice","prompt":"tunnel 是什么意思？（1/2）","options":["航行","雾气；大雾","塔楼；塔","隧道"],"answer":3},{"type":"meaning_choice","prompt":"tunnel 是什么意思？（2/2）","options":["航行","隧道","雾气；大雾","风暴；暴风雨"],"answer":1},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: tu__el","answer":"nn"}],"letters":["t","u","n","n","e","l"],"syllables":["tun","nel"],"hint_cn":"从山里或海底穿过去的路"},{"word":"sail","phonetic":"/seɪl/","meaning":"航行","emoji":"⛵","example_en":"Big ships sail on the wide sea.","example_cn":"大船在宽阔的海面上航行。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🚇","🗼","⛵","⛈️"],"answer":2},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["⛈️","🗼","🚇","⛵"],"answer":3},{"type":"meaning_choice","prompt":"sail 是什么意思？（1/2）","options":["航行","隧道","风暴；暴风雨","塔楼；塔"],"answer":0},{"type":"meaning_choice","prompt":"sail 是什么意思？（2/2）","options":["风暴；暴风雨","航行","隧道","塔楼；塔"],"answer":1},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: s__l","answer":"ai"}],"letters":["s","a","i","l"],"syllables":["sail"],"hint_cn":"船鼓起帆，在海面前进"},{"word":"storm","phonetic":"/stɔːm/","meaning":"风暴；暴风雨","emoji":"⛈️","example_en":"The ships go back to the harbour before the storm.","example_cn":"风暴来之前，船都回到了港口。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["⛈️","⛵","🚇","🌫️"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🗼","⛈️","🌫️","🚇"],"answer":1},{"type":"meaning_choice","prompt":"storm 是什么意思？（1/2）","options":["雾气；大雾","塔楼；塔","风暴；暴风雨","隧道"],"answer":2},{"type":"meaning_choice","prompt":"storm 是什么意思？（2/2）","options":["雾气；大雾","风暴；暴风雨","隧道","塔楼；塔"],"answer":1},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: s__rm","answer":"to"}],"letters":["s","t","o","r","m"],"syllables":["storm"],"hint_cn":"狂风大雨、海上很危险的天气"},{"word":"fog","phonetic":"/fɒɡ/","meaning":"雾气；大雾","emoji":"🌫️","example_en":"The thick fog covers the bridge in the early morning.","example_cn":"清晨，浓雾笼罩着大桥。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["⛵","🌫️","⛈️","🗼"],"answer":1},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🚇","🌫️","⛵","⛈️"],"answer":1},{"type":"meaning_choice","prompt":"fog 是什么意思？（1/2）","options":["隧道","雾气；大雾","塔楼；塔","航行"],"answer":1},{"type":"meaning_choice","prompt":"fog 是什么意思？（2/2）","options":["航行","风暴；暴风雨","雾气；大雾","塔楼；塔"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: f__g","answer":"o"}],"letters":["f","o","g"],"syllables":["fog"],"hint_cn":"白蒙蒙一片、看不清远处的天气"}]},{"id":"w9-wed-reading","name_cn":"阅读理解 · 港珠澳大桥","type":"reading","duration":10,"passage":"The Hong Kong-Zhuhai-Macao Bridge opened in 2018. It is the longest sea-crossing bridge in the world, about fifty-five kilometres long. The road runs over the sea on tall towers, and part of it goes through a tunnel under the seabed. Engineers built a small artificial island there, so cars can drive down from the bridge into the tunnel. On days with thick fog or strong wind, the bridge closes to keep drivers safe. Now a bus ride from Zhuhai to Hong Kong takes only about forty minutes.","passage_cn":"港珠澳大桥于 2018 年建成通车。它是世界上最长的跨海大桥，全长约 55 公里。路面立在高高的塔楼上跨越海面，其中一段还要穿过海底隧道。工程师在那儿修了一座小人工岛，汽车从桥上开下去就能进入隧道。遇到大雾或大风的天气，大桥会关闭，保证司机安全。现在从珠海坐大巴去香港，只需要大约 40 分钟。","questions":[{"id":"w9-wed-rd1","type":"choice","question":"How long is the Hong Kong-Zhuhai-Macao Bridge?","options":["About 40 kilometres","About 15 kilometres","About 55 kilometres","About 8 kilometres"],"answer":2,"explanation_cn":"数字细节：第二句 about fifty-five kilometres long 直接给出桥长，选 C。A 的 40 是坐车时间，D 的 8 也是文中数字陷阱之外的干扰。方法：数字题要把每个数字对应的对象标清楚再选。","qtype_cn":"数字细节"},{"id":"w9-wed-rd2","type":"choice","question":"Why did engineers build a small artificial island there?","options":["So cars can go down from the bridge into the tunnel","So tourists can camp on it","To grow rice on the island","To keep the fish away"],"answer":0,"explanation_cn":"细节定位：圈出 artificial island，第四句 so cars can drive down from the bridge into the tunnel 给出目的，选 A。B 露营、C 种稻、D 赶鱼，原文都没提。方法：so 后面往往就是目的，顺着读下去。","qtype_cn":"细节定位"},{"id":"w9-wed-rd3","type":"choice","question":"In 'an artificial island', what does 'artificial' mean?","options":["Very old","Natural and wild","Made by people","Under the water"],"answer":2,"explanation_cn":"词义猜测：这座岛是工程师 build 出来的，用来连接桥和隧道，所以 artificial 是「人造的」，选 C。A 老旧、B 天然野生正好相反，D 在水下说的是 tunnel。方法：看谁「建造」了它，就知道它是不是人造的。","qtype_cn":"词义猜测"},{"id":"w9-wed-rd4","type":"choice","question":"What can we infer about the bridge on a foggy day?","options":["More cars cross the bridge","The bridge is open as usual","The tunnel becomes longer","The bridge closes for safety"],"answer":3,"explanation_cn":"推理判断：第五句说大雾大风天桥会关闭保安全，可以推出雾天桥关闭，选 D。A、B 与「关闭」相反；C 隧道长度不会变。方法：推理就是把原文条件往前推一步，别想太远。","qtype_cn":"推理判断"}]},{"id":"w9-wed-kb","name_cn":"今天学的词，敲一遍","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w9-wed-kb1","type":"fill","question":"塔楼；塔：t____ [填完整单词]","answer":"tower","explanation_cn":"tower 塔；大桥立在高高的 tower 上。"},{"id":"w9-wed-kb2","type":"fill","question":"隧道：t_____ [填完整单词]","answer":"tunnel","explanation_cn":"tunnel 隧道；海底隧道是 undersea tunnel。"},{"id":"w9-wed-kb3","type":"fill","question":"航行：s___ [填完整单词]","answer":"sail","explanation_cn":"sail 航行；sail on the sea 在海上航行。"},{"id":"w9-wed-kb4","type":"fill","question":"雾气；大雾：f__ [填完整单词]","answer":"fog","explanation_cn":"thick fog 浓雾；foggy 是它的形容词。"}]}]},{"day_cn":"周四","day_en":"Thursday","is_speaking_day":false,"total_duration":31,"theme_cn":"朱鹮回归阅读 + 比较级与最高级 + 观鸟日听力 + 键盘拼写","modules":[{"id":"w9-thu-reading","name_cn":"阅读理解 · 朱鹮回来了","type":"reading","duration":10,"passage":"The crested ibis is a beautiful bird with white feathers and a pink head. Long ago, ibises lived in many parts of China, but their number fell and fell. In 1981, scientists found the last seven wild ibises in a small village in Shaanxi. People built a nature reserve there and stopped cutting the old trees where the birds build their nests. The villagers also grew their rice without strong poison, so the water and fields stayed clean. Now thousands of crested ibises fly over the village, and their wings shine in the sun.","passage_cn":"朱鹮是一种美丽的鸟，长着白色的羽毛和粉红色的脑袋。很久以前，朱鹮生活在中国的许多地方，可是它们的数量越来越少。1981 年，科学家在陕西一个小山村找到了最后的 7 只野生朱鹮。人们在那里建起了自然保护区，不再砍伐朱鹮筑巢的老树。村民种水稻也不再使用强毒性的农药，水和田都变得干净了。如今，成千上万只朱鹮飞过村庄，翅膀在阳光下闪闪发亮。","questions":[{"id":"w9-thu-rd1","type":"choice","question":"How many wild ibises did scientists find in 1981?","options":["Seventy","Seven","Seventeen","Seven hundred"],"answer":1,"explanation_cn":"数字细节：圈出 1981，第三句 the last seven wild ibises 直接给答案，选 B。A、C、D 都是 seven 的近似音陷阱。方法：数字题要回到那一年那一句，看清数字本身。","qtype_cn":"数字细节"},{"id":"w9-thu-rd2","type":"choice","question":"Why did people stop cutting the old trees?","options":["To build a new road","To sell the wood","Because the ibises build their nests in them","Because the trees were too tall"],"answer":2,"explanation_cn":"细节定位：第四句 stopped cutting the old trees where the birds build their nests，保护的是朱鹮筑巢的老树，选 C。A、B 都是破坏森林的行为，D 不是不砍的理由。方法：where 引导的从句常常就是答案所在。","qtype_cn":"细节定位"},{"id":"w9-thu-rd3","type":"choice","question":"What is a 'nature reserve'?","options":["A place where animals are protected","A big shopping mall","A kind of rice field","A school for birds"],"answer":0,"explanation_cn":"词义猜测：人们在那里保护朱鹮、不砍树、不用毒药，所以 nature reserve 是「自然保护区」，选 A。B 商场、C 稻田、D 鸟的学校都与保护动物无关。方法：生词前后的动词（protect、stop cutting）就是它的定义。","qtype_cn":"词义猜测"},{"id":"w9-thu-rd4","type":"choice","question":"What can we infer helped the ibises come back?","options":["Building tall walls around the village","Clean water and safe old trees","Feeding them ice cream","Moving them all to the city"],"answer":1,"explanation_cn":"推理判断：把第四、五句合起来推——留着筑巢的老树、水和田都干净，朱鹮才从 7 只变几千只，选 B。A 修围墙原文没有；C、D 都不合常理。方法：推理要两句合并，答案常是「保护措施 + 结果」。","qtype_cn":"推理判断"}]},{"id":"w9-thu-grammar","name_cn":"语法 · 比较级与最高级","type":"grammar","duration":10,"questions":[{"id":"w9-thu-gr1","type":"choice","question":"An eagle is ___ than a chick.","options":["much bigger","more big","biggest","as bigger"],"answer":0,"explanation_cn":"than 提示用比较级；big 是单音节词，比较级 bigger，前面加 much 加强程度。more big、as bigger 都是错误形式。"},{"id":"w9-thu-gr2","type":"choice","question":"Of all the birds here, the swan has the ___ neck.","options":["long","longer","longest","most long"],"answer":2,"explanation_cn":"of all… 表示在所有鸟中比，要用最高级 the longest；long 是单音节词，最高级加 -est。"},{"id":"w9-thu-gr3","type":"choice","question":"This tree is ___ than that one, so the nest is safer up there.","options":["tall","taller","tallest","more tall"],"answer":1,"explanation_cn":"than 提示两者比较，用比较级 taller；tall 单音节，加 -er 即可，不加 more。"},{"id":"w9-thu-gr4","type":"fill","question":"选词填空（high / higher / highest）：Look, our kite flies ___ than theirs.","answer":"higher","explanation_cn":"than 提示比较级；high 以 gh 结尾，直接加 -er 变 higher。"},{"id":"w9-thu-gr5","type":"fill","question":"选词填空（small / smaller / smallest）：The chick is the ___ of the three birds.","answer":"smallest","explanation_cn":"the + 最高级；of the three birds 在三只鸟里比，用 smallest。"},{"id":"w9-thu-gr6","type":"fill","question":"选词填空（good / better / best）：Spring is the ___ season for watching birds.","answer":"best","explanation_cn":"good 是不规则变化：good → better → best；the 后面用最高级 best。"}]},{"id":"w9-thu-listening","name_cn":"听力 · 观鸟日","type":"listening","duration":5,"questions":[{"id":"w9-thu-ls1","type":"choice","question":"Listen to the dialogue. What bird did the children see?","audio_text":"Girl: Look, Dad! What a beautiful big bird! Dad: That is a crested ibis. It is a very rare bird in China. Girl: Let's take a photo of it.","options":["A crested ibis","A little penguin","A big whale","A small chick"],"answer":0,"explanation_cn":"爸爸说 That is a crested ibis，还补充它是中国的珍稀鸟类，所以看到的是朱鹮。"},{"id":"w9-thu-ls2","type":"choice","question":"Listen to the dialogue. Where do the ibises build their nests?","audio_text":"Girl: Grandpa, where do the ibises build their nests? Grandpa: In the tall trees near the river. Girl: I hope we can see a baby bird tomorrow!","options":["In tall trees near the river","Under the bridge","In the science museum","On the city walls"],"answer":0,"explanation_cn":"爷爷说 In the tall trees near the river，朱鹮把巢筑在河边的大树上。"},{"id":"w9-thu-ls3","type":"choice","question":"Which picture matches the sentence you hear?","audio_text":"The young bird is opening its wings in the nest.","options":["🪺","🖨️","🎒","🕰️"],"picture_options":true,"answer":0,"explanation_cn":"句子里说 in the nest（在巢里），所以选鸟巢 🪺。"},{"id":"w9-thu-ls4","type":"fill","question":"Listen and fill in the blank: The crested ibis builds its nest in a ___ tree.","audio_text":"The crested ibis builds its nest in a tall tree.","answer":"tall","explanation_cn":"听到 in a tall tree，空里填 tall。"}]},{"id":"w9-thu-kb","name_cn":"阅读重点词，敲一遍","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w9-thu-kb1","type":"fill","question":"稀有的；珍稀的：r___ [填完整单词]","answer":"rare","explanation_cn":"rare 珍稀的；a rare bird 一只珍稀的鸟。"},{"id":"w9-thu-kb2","type":"fill","question":"羽毛：f______ [填完整单词]","answer":"feather","explanation_cn":"feather 羽毛；white feathers 白色的羽毛。"},{"id":"w9-thu-kb3","type":"fill","question":"鸟巢：n___ [填完整单词]","answer":"nest","explanation_cn":"build a nest 筑巢；nest 里 st 结尾。"},{"id":"w9-thu-kb4","type":"fill","question":"雏鸟；小鸡：c____ [填完整单词]","answer":"chick","explanation_cn":"chick 雏鸟；ch 读 /tʃ/。"}]}]},{"day_cn":"周五","day_en":"Friday","is_speaking_day":false,"total_duration":46,"theme_cn":"一般将来时 + 风筝听力 + KET 词汇 + 风筝之约作文 + 键盘拼写","modules":[{"id":"w9-fri-grammar","name_cn":"语法 · 一般将来时 will / be going to","type":"grammar","duration":10,"questions":[{"id":"w9-fri-gr1","type":"choice","question":"We ___ fly kites in the park this Saturday.","options":["will","did","were","are"],"answer":0,"explanation_cn":"this Saturday 是将来的时间，用 will + 动词原形；did 是过去式，were 是过去复数，are 后不能直接跟动词原形。"},{"id":"w9-fri-gr2","type":"choice","question":"Look at those dark clouds! It ___ rain soon.","options":["went","is going to","goes","to go"],"answer":1,"explanation_cn":"看到乌云推断马上要下雨，用 be going to 表有迹象的将来；主语 it 后用 is going to。"},{"id":"w9-fri-gr3","type":"choice","question":"What will you do tomorrow? — I ___ my grandparents.","options":["visited","was visit","am visited","will visit"],"answer":3,"explanation_cn":"问句是 What will you do，答句要保持将来时 will visit；visited 是过去式，其余搭配错误。"},{"id":"w9-fri-gr4","type":"choice","question":"There ___ a kite show in our city next weekend.","options":["was","were","will be","is yesterday"],"answer":2,"explanation_cn":"next weekend 是将来时间，there be 的将来式是 there will be。"},{"id":"w9-fri-gr5","type":"fill","question":"选词填空（will / won't / was / did）：My old kite is broken, so I ___ not bring it.","answer":"will","explanation_cn":"will not = won't，表示将来的否定：风筝坏了，所以我不带它去。"},{"id":"w9-fri-gr6","type":"fill","question":"选词填空（going to / go to / went to / gone to）：We are ___ have a picnic after the kite show.","answer":"going to","explanation_cn":"be going to + 动词原形表示计划好的事：风筝比赛后去野餐。"},{"id":"w9-fri-gr7","type":"fill","question":"选词填空（will / did / does / do）：Grandpa ___ make a new kite for us this weekend.","answer":"will","explanation_cn":"this weekend 这个周末要做，用 will make 表示将来。"}]},{"id":"w9-fri-listening","name_cn":"听力 · 放风筝的计划","type":"listening","duration":5,"questions":[{"id":"w9-fri-ls1","type":"choice","question":"Listen to the dialogue. When will the children fly kites?","audio_text":"Girl: Hi, Mingming! When will you fly kites? Boy: This Saturday, in the People's Park. Girl: Great! I will go with you.","options":["This Saturday","Next Monday","This Friday","Tomorrow morning"],"answer":0,"explanation_cn":"男孩说 This Saturday, in the People's Park，时间是这个星期六。"},{"id":"w9-fri-ls2","type":"choice","question":"Listen to the dialogue. Who made the kite?","audio_text":"Boy: Look at my new kite, Mum. Mum: It's beautiful! Did Grandpa make it? Boy: Yes, he made it last weekend.","options":["Grandpa","Mum","Tom","Uncle Lee"],"answer":0,"explanation_cn":"妈妈问 Did Grandpa make it，男孩回答 Yes, he made it last weekend，做风筝的是爷爷。"},{"id":"w9-fri-ls3","type":"choice","question":"Which picture matches the sentence you hear?","audio_text":"The children are running with their kites in the spring wind.","options":["🪁","📕","🚗","☂️"],"picture_options":true,"answer":0,"explanation_cn":"句子里说 running with their kites（带着风筝跑），所以选风筝 🪁。"},{"id":"w9-fri-ls4","type":"fill","question":"Listen and fill in the blank: Our kite flies high in the blue ___.","audio_text":"Our kite flies high in the blue sky.","answer":"sky","explanation_cn":"听到 in the blue sky，空里填 sky。"}]},{"id":"w9-fri-ket_pet","name_cn":"KET/PET题型","type":"ket_pet","duration":10,"questions":[{"id":"w9-fri-kp1","type":"choice","question":"KET: a toy that flies in the wind at the end of a long string → ___","options":["kite","bike","boat","bell"],"answer":0,"explanation_cn":"在线末端、随风飞起来的玩具是 kite 风筝；bike 自行车，boat 船，bell 铃铛。"},{"id":"w9-fri-kp2","type":"choice","question":"KET: We will have a ___ on the grass with sandwiches and fruit.","options":["lesson","picnic","shower","ticket"],"answer":1,"explanation_cn":"在草地上带三明治和水果去吃，是 picnic 野餐；have a picnic 是固定搭配。"},{"id":"w9-fri-kp3","type":"choice","question":"KET: The opposite of 'north' is ___.","options":["east","west","south","up"],"answer":2,"explanation_cn":"north 北的反义词是 south 南；east 东，west 西，up 向上。"},{"id":"w9-fri-kp4","type":"choice","question":"KET: I cannot come on Saturday. What ___ Sunday?","options":["about","is","of","for"],"answer":0,"explanation_cn":"What about…? 是提建议的固定句式：星期天怎么样？"},{"id":"w9-fri-kp5","type":"choice","question":"KET: Grandpa is good ___ making kites.","options":["to","at","of","up"],"answer":1,"explanation_cn":"be good at doing sth. 擅长做某事，是固定搭配。"}]},{"id":"w9-fri-writing","name_cn":"背诵作文 · 写给 Tom 的风筝之约","type":"writing_template","duration":15,"title":"Dear Tom（风筝之约小作文 · 全文背默）","requirement_cn":"先把整封信读三遍，再把 5 个词填回去，最后背诵全文。五个空全是这一周练的词！","keywords":["Saturday","park","kites","picnic","fun"],"keywords_cn":["星期六","公园","风筝","野餐","乐趣"],"template":"Dear Tom, This {{1}} we will fly kites in the People's {{2}}. My grandpa made two beautiful {{3}} for us. At noon we will have a small {{4}} under the trees. Flying kites is an old spring game in China. Please come with us and enjoy the {{5}}! Yours, Li Ming","blanks":[{"id":1,"hint_cn":"星期六","hint_en":"Saturday","answer":"Saturday"},{"id":2,"hint_cn":"公园","hint_en":"park","answer":"park"},{"id":3,"hint_cn":"风筝","hint_en":"kites","answer":"kites"},{"id":4,"hint_cn":"野餐","hint_en":"picnic","answer":"picnic"},{"id":5,"hint_cn":"乐趣","hint_en":"fun","answer":"fun"}],"full_text":"Dear Tom, This Saturday we will fly kites in the People's park. My grandpa made two beautiful kites for us. At noon we will have a small picnic under the trees. Flying kites is an old spring game in China. Please come with us and enjoy the fun! Yours, Li Ming","full_text_cn":"亲爱的Tom，这个星期六我们要去人民公园放风筝。爷爷为我们做了两只漂亮的风筝。中午我们会在树下小小地野餐一次。放风筝在中国是一项古老的春日游戏。快来和我们一起享受乐趣吧！你的，李明","explanation_cn":"邀请信三件事：说清时间地点（This Saturday, in the People's park）、说好一起做什么（fly kites, have a picnic）、最后热情邀请（Please come…）。全信用 will 表示将来的打算，正是这一周练的重点。","explanation_en":"An invitation letter tells when and where, what you will do together, and ends with a warm invitation using 'will'."},{"id":"w9-fri-kb","name_cn":"本周重点词，敲一遍","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w9-fri-kb1","type":"fill","question":"风筝：k___ [填完整单词]","answer":"kite","explanation_cn":"fly kites 放风筝；kite 里 i 读长音 /aɪ/。"},{"id":"w9-fri-kb2","type":"fill","question":"风：w___ [填完整单词]","answer":"wind","explanation_cn":"in the spring wind 在春风里；wind 的 i 读短音 /ɪ/。"},{"id":"w9-fri-kb3","type":"fill","question":"春天：s____ [填完整单词]","answer":"spring","explanation_cn":"spring 春天；spr 三连辅音要一口气读出来。"},{"id":"w9-fri-kb4","type":"fill","question":"野餐：p______ [填完整单词]","answer":"picnic","explanation_cn":"have a picnic 去野餐；picnic 双写 c。"}]}]},{"day_cn":"周六","day_en":"Saturday","is_speaking_day":true,"total_duration":51,"theme_cn":"泥人张非遗 · 高频词汇 + 阅读理解 + 键盘拼写","modules":[{"id":"w9-sat-speaking","name_cn":"AI口语练习","type":"speaking","duration":30,"questions":[{"id":"w9-sat-sp1","type":"choice","sentence":"Have you ever made something with clay or paper? What was it?","sentence_cn":"你用泥或纸做过东西吗？做的是什么？","options":["Yes, I made a small clay rabbit with two long ears last week.","Clay is a kind of food.","Paper cannot be folded.","My mother buys bread every day."],"answer":0,"pronunciation_tips":"clay /kleɪ/ 里 ay 读 /eɪ/，rabbit 重音在前，ears 与 years 的 s 别漏","explanation_cn":"问经历，答句要用过去时说出做过的东西。A 用 I made… 说清了做的小泥兔；B 说法错误；C 与常识相反；D 答非所问。","answer_cn_hint":"用 Yes, I made… 说清做过什么，加上时间或样子会更好。","options_cn":["做过，上周我捏了一只长着两只长耳朵的小泥兔。","泥是一种食物。","纸不能折叠。","我妈妈每天买面包。"]},{"id":"w9-sat-sp2","type":"choice","sentence":"What handmade gift would you like to make for your mum?","sentence_cn":"你想为妈妈做什么手工礼物？","options":["I would like to make a clay flower, because mum loves flowers.","Gifts must be very expensive.","Mum goes to work by bus.","I like cold drinks in summer."],"answer":0,"pronunciation_tips":"handmade /ˈhændmeɪd/ 重音在前，because 重音在后，flowers 的 er 轻轻带过","explanation_cn":"问想做什么、为什么，答句要点名礼物并给理由。A 说做泥花、因为妈妈爱花；B 观念不对；C、D 答非所问。","answer_cn_hint":"用 I would like to make… 说出礼物，再用 because 说一句理由。","options_cn":["我想捏一朵泥花，因为妈妈喜欢花。","礼物必须非常贵。","妈妈坐公交车上班。","夏天我喜欢冷饮。"]},{"id":"w9-sat-sp3","type":"choice","sentence":"Why do old crafts like clay figures make people happy?","sentence_cn":"为什么泥人这样的老手艺让人开心？","options":["Because the little figures look alive and carry old stories.","Because clay figures can run fast.","Because crafts are always free.","Because old things are all broken."],"answer":0,"pronunciation_tips":"figures /ˈfɪɡəz/ 重音在前，stories 的 ie 读 /ɔː/，alive /əˈlaɪv/ 重音在后","explanation_cn":"Why 问原因，答句要用 Because 说清楚。A 说了活灵活现、装着老故事两条；B 泥人不会跑；C、D 都不合常理。","answer_cn_hint":"用 Because 说出老手艺有趣在哪里，比如像活的、有故事。","options_cn":["因为小泥人活灵活现，还装着老故事。","因为泥人能跑得飞快。","因为手艺品总是免费的。","因为老东西都是坏的。"]},{"id":"w9-sat-sp4","type":"choice","sentence":"Which is more fun, drawing a picture or making a clay figure?","sentence_cn":"画画和捏泥人，哪个更有趣？","options":["Making a clay figure is more fun, because I can hold it in my hand.","Pictures are on the wall.","Clay figures are very heavy.","Drawing needs many books."],"answer":0,"pronunciation_tips":"more fun 里 more 别读成毛，hold 重音短促，hand 与 hang 的 a 同音","explanation_cn":"两者选一要给出选择和理由。A 选了捏泥人并说明能捧在手里的理由；B 只说画的位置；C、D 答非所问。","answer_cn_hint":"先选一个并说 … is more fun，再用 because 给一条理由。","options_cn":["捏泥人更有趣，因为我能把它捧在手里。","画挂在墙上。","泥人非常重。","画画需要很多书。"]},{"id":"w9-sat-sp5","type":"choice","sentence":"How can we help more people learn about Chinese folk art?","sentence_cn":"我们可以怎样帮助更多人了解中国民间艺术？","options":["We can show our clay works at the school art show and tell their stories.","We can hide all the old works at home.","Folk art is only for old people.","We can throw the old tools away."],"answer":0,"pronunciation_tips":"folk /fəʊk/ 里 l 不发音，art show 连读，works 词尾 ks 要出声","explanation_cn":"How 问方法，答句要给出具体做法。A 说了办展示、讲故事两条；B、D 是反着来的做法；C 说法错误。","answer_cn_hint":"用 We can… 说出展示、讲解、教同学这样的具体做法。","options_cn":["我们可以在学校艺术展上展示泥塑作品，讲讲它们的故事。","我们可以把老作品都藏在家里。","民间艺术只属于老年人。","我们可以把旧工具都扔掉。"]}]},{"id":"w9-sat-vocab","name_cn":"高频词汇","type":"vocabulary_game","duration":5,"words":[{"word":"feather","phonetic":"/ˈfeðə/","meaning":"羽毛","emoji":"🪶","example_en":"The peacock opens its long feathers like a fan.","example_cn":"孔雀像扇子一样展开长长的羽毛。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🦅","🐤","🪶","💎"],"answer":2},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🐤","🪶","🪺","💎"],"answer":1},{"type":"meaning_choice","prompt":"feather 是什么意思？（1/2）","options":["稀有的；珍稀的","羽毛","翅膀","鸟巢；巢"],"answer":1},{"type":"meaning_choice","prompt":"feather 是什么意思？（2/2）","options":["雏鸟；小鸡","鸟巢；巢","稀有的；珍稀的","羽毛"],"answer":3},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: fe__her","answer":"at"}],"letters":["f","e","a","t","h","e","r"],"syllables":["feath","er"],"hint_cn":"鸟身上轻飘飘盖着的那一层"},{"word":"nest","phonetic":"/nest/","meaning":"鸟巢；巢","emoji":"🪺","example_en":"The mother bird keeps her eggs warm in the nest.","example_cn":"鸟妈妈在鸟巢里给蛋保暖。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🪺","🐤","🪶","🦅"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🪺","💎","🦅","🪶"],"answer":0},{"type":"meaning_choice","prompt":"nest 是什么意思？（1/2）","options":["稀有的；珍稀的","羽毛","鸟巢；巢","雏鸟；小鸡"],"answer":2},{"type":"meaning_choice","prompt":"nest 是什么意思？（2/2）","options":["稀有的；珍稀的","鸟巢；巢","翅膀","雏鸟；小鸡"],"answer":1},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: n__t","answer":"es"}],"letters":["n","e","s","t"],"syllables":["nest"],"hint_cn":"鸟儿用树枝搭起来的小家"},{"word":"wing","phonetic":"/wɪŋ/","meaning":"翅膀","emoji":"🦅","example_en":"The little bird stretches its wings before flying.","example_cn":"小鸟起飞前先伸展翅膀。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🐤","💎","🪶","🦅"],"answer":3},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🪺","🐤","🦅","💎"],"answer":2},{"type":"meaning_choice","prompt":"wing 是什么意思？（1/2）","options":["稀有的；珍稀的","翅膀","雏鸟；小鸡","羽毛"],"answer":1},{"type":"meaning_choice","prompt":"wing 是什么意思？（2/2）","options":["雏鸟；小鸡","鸟巢；巢","稀有的；珍稀的","翅膀"],"answer":3},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: w__g","answer":"in"}],"letters":["w","i","n","g"],"syllables":["wing"],"hint_cn":"鸟类用来飞的两片"},{"word":"chick","phonetic":"/tʃɪk/","meaning":"雏鸟；小鸡","emoji":"🐤","example_en":"A yellow chick runs after its mother in the yard.","example_cn":"一只黄色雏鸟在院子里追着妈妈跑。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["💎","🪺","🦅","🐤"],"answer":3},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🪶","🐤","🪺","🦅"],"answer":1},{"type":"meaning_choice","prompt":"chick 是什么意思？（1/2）","options":["雏鸟；小鸡","羽毛","翅膀","稀有的；珍稀的"],"answer":0},{"type":"meaning_choice","prompt":"chick 是什么意思？（2/2）","options":["雏鸟；小鸡","鸟巢；巢","稀有的；珍稀的","羽毛"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: c__ck","answer":"hi"}],"letters":["c","h","i","c","k"],"syllables":["chick"],"hint_cn":"刚从蛋里钻出来的小鸟"},{"word":"rare","phonetic":"/reə/","meaning":"稀有的；珍稀的","emoji":"💎","example_en":"The crested ibis is a rare bird in China.","example_cn":"朱鹮是中国的一种珍稀鸟类。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["💎","🪶","🐤","🪺"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🐤","🪶","🪺","💎"],"answer":3},{"type":"meaning_choice","prompt":"rare 是什么意思？（1/2）","options":["鸟巢；巢","雏鸟；小鸡","稀有的；珍稀的","羽毛"],"answer":2},{"type":"meaning_choice","prompt":"rare 是什么意思？（2/2）","options":["雏鸟；小鸡","羽毛","稀有的；珍稀的","鸟巢；巢"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: r__e","answer":"ar"}],"letters":["r","a","r","e"],"syllables":["rare"],"hint_cn":"很少见、特别珍贵"}]},{"id":"w9-sat-reading","name_cn":"阅读理解 · 泥人张","type":"reading","duration":10,"passage":"In Tianjin there is a famous folk art called Niren Zhang, which means Clay Figure Zhang. Artists use soft coloured clay to make small figures of people. With quick fingers, they can shape a head, a body and tiny hands in a few minutes. The finished figures look so alive that people often smile when they see them. In our art class, we made a small clay rabbit with two long ears. Our teacher says folk art keeps old stories alive in new hands.","passage_cn":"在天津，有一门有名的民间手艺叫「泥人张」，意思是捏泥人的张师傅。艺人们用彩色的软泥捏出一个个小人。他们的手指飞快，几分钟就能捏出脑袋、身体和小手。捏好的小人活灵活现，人们一看到就忍不住笑。在美术课上，我们也捏了一只长着两只长耳朵的小泥兔。老师说，民间手艺让老故事在新手里继续活着。","questions":[{"id":"w9-sat-rd1","type":"choice","question":"What do the artists use to make figures?","options":["Stone","Soft coloured clay","Paper and glue","Glass bottles"],"answer":1,"explanation_cn":"细节定位：第二句 use soft coloured clay to make small figures 直接给答案，选 B。A 石头、C 纸和胶水、D 玻璃瓶都不是泥人的材料。方法：材料题回原文找 use… to make 的句式。","qtype_cn":"细节定位"},{"id":"w9-sat-rd2","type":"choice","question":"In 'small figures of people', what does 'figure' mean here?","options":["A number","A kind of food","A small shape of a person","A school subject"],"answer":2,"explanation_cn":"词义猜测：后文说 shape a head, a body and tiny hands，捏出的是人的样子，所以 figure 是「人像、塑像」，选 C。A 数字、B 食物、D 科目都与捏泥人对不上。方法：跟着动作（shape、head、body）猜词义。","qtype_cn":"词义猜测"},{"id":"w9-sat-rd3","type":"choice","question":"What can we infer about Clay Figure Zhang?","options":["The artists work slowly for a whole day","The figures are fun and lifelike","The clay comes from the sea","Nobody likes the figures"],"answer":1,"explanation_cn":"推理判断：几句话合起来看——几分钟捏好、活灵活现、人们看了就笑，说明泥人有趣又逼真，选 B。A 与 quick fingers 相反；C 原文没说泥的来源；D 与 smile 相反。方法：把几句连成一条线索再推。","qtype_cn":"推理判断"},{"id":"w9-sat-rd4","type":"choice","question":"Why does the writer tell about the class clay rabbit?","options":["To sell the clay rabbit","To say art class is boring","To complain about school","To show readers can try this art too"],"answer":3,"explanation_cn":"作者意图：写自己在美术课捏泥兔，是在告诉小读者这门手艺大家也能上手试一试，选 D。A 卖兔子、C 抱怨学校都不对；B 与亲手捏泥兔的兴致相反。方法：作者写自己的经历，多半是想邀请读者参与。","qtype_cn":"作者意图"}]},{"id":"w9-sat-kb","name_cn":"今天学的词，敲一遍","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w9-sat-kb1","type":"fill","question":"羽毛：f______ [填完整单词]","answer":"feather","explanation_cn":"feath + er；轻飘飘的羽毛。"},{"id":"w9-sat-kb2","type":"fill","question":"翅膀：w___ [填完整单词]","answer":"wing","explanation_cn":"wing 翅膀； Birds fly with two wings。"},{"id":"w9-sat-kb3","type":"fill","question":"雏鸟；小鸡：c____ [填完整单词]","answer":"chick","explanation_cn":"chick 雏鸟；ch 读 /tʃ/。"},{"id":"w9-sat-kb4","type":"fill","question":"鸟巢；巢：n___ [填完整单词]","answer":"nest","explanation_cn":"nest 鸟巢；a bird in its nest 巢里的鸟。"}]}]},{"day_cn":"周日","day_en":"Sunday","is_speaking_day":false,"total_duration":21,"theme_cn":"高频词汇 + 完形填空（乡村小学研学日） + 键盘拼写","modules":[{"id":"w9-sun-vocab","name_cn":"高频词汇","type":"vocabulary_game","duration":5,"words":[{"word":"chalk","phonetic":"/tʃɔːk/","meaning":"粉笔","emoji":"🖍️","example_en":"The teacher writes with a white chalk on the board.","example_cn":"老师用白色粉笔在黑板上写字。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🖍️","✉️","🌅","⬛"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["✉️","⬛","🖍️","💫"],"answer":2},{"type":"meaning_choice","prompt":"chalk 是什么意思？（1/2）","options":["未来；将来","信件；书信","梦想","粉笔"],"answer":3},{"type":"meaning_choice","prompt":"chalk 是什么意思？（2/2）","options":["未来；将来","黑板","梦想","粉笔"],"answer":3},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: c__lk","answer":"ha"}],"letters":["c","h","a","l","k"],"syllables":["chalk"],"hint_cn":"在黑板上写字用的小白棒"},{"word":"blackboard","phonetic":"/ˈblækbɔːd/","meaning":"黑板","emoji":"⬛","example_en":"Please copy the new words from the blackboard.","example_cn":"请把新单词从黑板上抄下来。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["✉️","💫","⬛","🌅"],"answer":2},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["✉️","💫","⬛","🖍️"],"answer":2},{"type":"meaning_choice","prompt":"blackboard 是什么意思？（1/2）","options":["黑板","梦想","粉笔","未来；将来"],"answer":0},{"type":"meaning_choice","prompt":"blackboard 是什么意思？（2/2）","options":["黑板","粉笔","未来；将来","信件；书信"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: blac__oard","answer":"kb"}],"letters":["b","l","a","c","k","b","o","a","r","d"],"syllables":["black","board"],"hint_cn":"教室前面老师写字的大板子"},{"word":"letter","phonetic":"/ˈletə/","meaning":"信件；书信","emoji":"✉️","example_en":"Grandpa writes a letter to his old friend every month.","example_cn":"爷爷每个月都给老朋友写一封信。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["✉️","💫","🖍️","🌅"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["⬛","🌅","🖍️","✉️"],"answer":3},{"type":"meaning_choice","prompt":"letter 是什么意思？（1/2）","options":["粉笔","未来；将来","信件；书信","黑板"],"answer":2},{"type":"meaning_choice","prompt":"letter 是什么意思？（2/2）","options":["未来；将来","梦想","粉笔","信件；书信"],"answer":3},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: le__er","answer":"tt"}],"letters":["l","e","t","t","e","r"],"syllables":["let","ter"],"hint_cn":"装进信封寄给别人的话"},{"word":"dream","phonetic":"/driːm/","meaning":"梦想","emoji":"💫","example_en":"My dream is to become a scientist like Yuan Longping.","example_cn":"我的梦想是成为袁隆平那样的科学家。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🌅","🖍️","✉️","💫"],"answer":3},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🌅","⬛","✉️","💫"],"answer":3},{"type":"meaning_choice","prompt":"dream 是什么意思？（1/2）","options":["未来；将来","信件；书信","梦想","黑板"],"answer":2},{"type":"meaning_choice","prompt":"dream 是什么意思？（2/2）","options":["黑板","信件；书信","未来；将来","梦想"],"answer":3},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: d__am","answer":"re"}],"letters":["d","r","e","a","m"],"syllables":["dream"],"hint_cn":"心里最想实现的大愿望"},{"word":"future","phonetic":"/ˈfjuːtʃə/","meaning":"未来；将来","emoji":"🌅","example_en":"Study hard today, and your future will be bright.","example_cn":"今天努力学习，未来就会一片光明。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🖍️","💫","🌅","⬛"],"answer":2},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["💫","✉️","🖍️","🌅"],"answer":3},{"type":"meaning_choice","prompt":"future 是什么意思？（1/2）","options":["未来；将来","信件；书信","黑板","梦想"],"answer":0},{"type":"meaning_choice","prompt":"future 是什么意思？（2/2）","options":["信件；书信","粉笔","未来；将来","黑板"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: fu__re","answer":"tu"}],"letters":["f","u","t","u","r","e"],"syllables":["fu","ture"],"hint_cn":"还没有到来、等着你的日子"}]},{"id":"w9sun-lrrh-cloze","name_cn":"完形填空 · 小红帽（上）· 名词与故事线","type":"cloze","duration":10,"passage":"Long, long ago, there was a lovely 1___ girl. Everyone called her Little Red Riding 2___ because she loved wearing a pretty red hood. One day, her 3___ was ill, so her mother asked her to take some cakes and milk to the old woman. Her grandmother lived alone in a small house deep in the 4___. Her mother told her to go straight and never talk to strangers on the way. However, on her way, Little Red Riding Hood met a clever but bad 5___. The wolf asked where she was going, and the naive girl told him 6___.","passage_cn":"很久很久以前，有一个可爱的小女孩。大家都叫她小红帽，因为她喜欢戴一顶漂亮的红色兜帽。一天，她的外婆生病了，妈妈让她带一些蛋糕和牛奶给那位老人。外婆独自住在森林深处的一座小房子里。妈妈叫她一直往前走，路上千万不要和陌生人说话。可是，在路上，小红帽遇到了一只聪明却很坏的狼。狼问她要去哪里，天真的女孩把一切都告诉了它。","questions":[{"id":"w9sun-cz1","type":"choice","question":"1___","options":["little","tall","old","bad"],"answer":0,"explanation_cn":"看空后是 girl，开篇介绍「一个可爱的小女孩」用 lovely little girl；little 表示「小的」，选 A。其余词和 lovely 不搭配。方法：完形先读空前后的词。","qtype_cn":"语义搭配"},{"id":"w9sun-cz2","type":"choice","question":"2___","options":["hat","hood","bag","cake"],"answer":1,"explanation_cn":"后文说她喜欢戴红色兜帽，所以大家叫她 Little Red Riding Hood（小红帽）；hood 是「兜帽」，选 B。","qtype_cn":"专有名词"},{"id":"w9sun-cz3","type":"choice","question":"3___","options":["sister","friend","grandmother","teacher"],"answer":2,"explanation_cn":"后半句说妈妈让她带蛋糕和牛奶，原因是外婆生病了；grandmother 外婆，选 C。","qtype_cn":"因果定位"},{"id":"w9sun-cz4","type":"choice","question":"4___","options":["forest","school","room","shop"],"answer":0,"explanation_cn":"deep in the forest 意为「在森林深处」，外婆独自住在森林里的小房子；选 A。","qtype_cn":"固定搭配"},{"id":"w9sun-cz5","type":"choice","question":"5___","options":["dog","wolf","cat","bird"],"answer":1,"explanation_cn":"下一句 The wolf asked… 已经给出答案，遇到的是一只狼；选 B。方法：空后面的句子常常就是提示。","qtype_cn":"上下文提示"},{"id":"w9sun-cz6","type":"choice","question":"6___","options":["something","nothing","anything","everything"],"answer":3,"explanation_cn":"naive 天真的女孩把「一切」都告诉了狼，told him everything；选 D。nothing 是什么都不说，和 naive 矛盾。","qtype_cn":"语义搭配"}]},{"id":"w9sun-lrrh-kb","name_cn":"小红帽重点词 · 音标默写","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w9sun-lrrh-kb0","type":"fill","question":"音标 /əˈɡəʊ/ 以前：a___ [填完整单词]","answer":"ago","explanation_cn":"ago 以前；long, long ago 是很久很久以前。"},{"id":"w9sun-lrrh-kb1","type":"fill","question":"音标 /lɒŋ/ 长的；久的：l___ [填完整单词]","answer":"long","explanation_cn":"long 长的；long ago 很久以前。"},{"id":"w9sun-lrrh-kb2","type":"fill","question":"音标 /ɡɜːl/ 女孩：g___ [填完整单词]","answer":"girl","explanation_cn":"girl 女孩，a lovely little girl 一个可爱的小女孩。"},{"id":"w9sun-lrrh-kb3","type":"fill","question":"音标 /lɪtl/ 小的：l___ [填完整单词]","answer":"little","explanation_cn":"little 小的；little girl 小女孩。"},{"id":"w9sun-lrrh-kb4","type":"fill","question":"音标 /hʊd/ 兜帽：h___ [填完整单词]","answer":"hood","explanation_cn":"hood 兜帽；Red Riding Hood 小红帽。"}]}]}];
const WEEK10 = [{"day_cn":"周一","day_en":"Monday","is_speaking_day":true,"total_duration":51,"theme_cn":"国家公园雪豹 · 高频词汇 + 阅读理解 + 键盘拼写","modules":[{"id":"w10-mon-speaking","name_cn":"AI口语练习","type":"speaking","duration":30,"questions":[{"id":"w10-mon-sp1","type":"choice","sentence":"What animal do you want to see in a national park?","sentence_cn":"在国家公园里你最想看到什么动物？","options":["I want to see the snow leopard, because it is beautiful and very rare.","Leopards can jump very high.","The park ticket is ten yuan.","I like eating ice cream in summer."],"answer":0,"pronunciation_tips":"leopard /ˈlepəd/ 重音在前，o 不发音，rare /reə/ 的 r 要卷舌","explanation_cn":"问想看什么，答句要说出动物名字并给理由。A 说了雪豹、给出美丽珍稀两条理由；B 只说豹子的本领；C 说票价；D 说冰淇淋，都答非所问。","answer_cn_hint":"用 I want to see… 说出想看的动物，再用 because 说一条理由。","options_cn":["我想看雪豹，因为它又美丽又珍稀。","豹子能跳得很高。","公园门票是十块钱。","我喜欢在夏天吃冰淇淋。"]},{"id":"w10-mon-sp2","type":"choice","sentence":"Why is the snow leopard hard to find?","sentence_cn":"为什么雪豹很难被发现？","options":["Because it lives high in the mountains and moves very quietly.","Because it likes to sleep in hotels.","Because it is as small as an ant.","Because it cannot see anything."],"answer":0,"pronunciation_tips":"mountains 里 tain 读 /tən/ 轻轻带过，quietly 重音在 qui，hotels 重音在后","explanation_cn":"Why 问原因，答句要用 Because 说清楚。A 说了住得高、走路轻两条真实原因；B、C、D 都不合常理。","answer_cn_hint":"用 Because… 说出雪豹难找的原因，比如住得高、动作轻。","options_cn":["因为它住在高高的山上，走路又非常轻。","因为它喜欢睡在旅馆里。","因为它像蚂蚁一样小。","因为它什么都看不见。"]},{"id":"w10-mon-sp3","type":"choice","sentence":"What should we do to protect wild animals?","sentence_cn":"我们应该怎样保护野生动物？","options":["We should never buy things made from wild animals and keep the mountains clean.","We should catch them and keep them at home.","We should cut down all the trees.","Wild animals can look after everything themselves."],"answer":0,"pronunciation_tips":"protect /prəˈtekt/ 重音在 tect，wild 的 i 读长音 /aɪ/，clean 与 clamp 别混","explanation_cn":"问保护做法，答句要给出具体行动。A 说了不买野生动物制品、保持山林干净两条；B、C 都是伤害动物的做法；D 说不用管，也不对。","answer_cn_hint":"用 We should… 说出保护动物的具体做法，比如不乱丢垃圾、不买动物制品。","options_cn":["我们绝不买野生动物做的东西，还要保持大山干净。","我们应该把它们抓回家养。","我们应该把树都砍掉。","野生动物自己能照顾好一切。"]},{"id":"w10-mon-sp4","type":"choice","sentence":"If you see a leopard far away in the mountains, what will you do?","sentence_cn":"如果在山上远远看到一只豹子，你会怎么做？","options":["I will keep quiet and walk away slowly with my parents.","I will run to it and touch it.","I will shout at it loudly.","I will feed it my lunch."],"answer":0,"pronunciation_tips":"quiet 里 qu 读 /kw/，slowly /ˈsləʊli/ 重音在前，feed 与 foot 的元音不同","explanation_cn":"问遇到野生动物怎么办，答句要给出安全的做法。A 保持安静、慢慢离开是正确做法；B、C、D 都会惊扰或招惹野生动物，很危险。","answer_cn_hint":"用 I will… 说出保持安静、慢慢离开这样的安全做法。","options_cn":["我会保持安静，跟着爸爸妈妈慢慢走开。","我会跑过去摸摸它。","我会朝它大声喊叫。","我会把我的午饭喂给它。"]},{"id":"w10-mon-sp5","type":"choice","sentence":"How can cameras help the rangers in the park?","sentence_cn":"相机怎样帮到公园里的巡护员？","options":["The cameras take photos of the leopards, so the rangers can count them.","Cameras help the leopards cook their food.","The cameras make the mountains taller.","Rangers use cameras to watch cartoons."],"answer":0,"pronunciation_tips":"ranger /ˈreɪndʒə/ 的 ge 读 /dʒ/，count 与 can't 别混，photos 词尾 s 要出声","explanation_cn":"How 问方法，答句要说明相机起的作用。A 说了拍照、帮巡护员数豹子这个真实用处；B、C、D 都不合常理。","answer_cn_hint":"用 The cameras… 说出相机帮巡护员拍照、数数的用处。","options_cn":["相机会拍下雪豹的照片，巡护员就能数清它们的数量。","相机帮雪豹做饭。","相机会让山变高。","巡护员用相机看动画片。"]}]},{"id":"w10-mon-vocab","name_cn":"高频词汇","type":"vocabulary_game","duration":5,"words":[{"word":"leopard","phonetic":"/ˈlepəd/","meaning":"雪豹","emoji":"🐆","example_en":"The snow leopard walks quietly on the snowy rocks.","example_cn":"雪豹悄悄地在雪石上走过。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🏞️","🐾","🐆","🪨"],"answer":2},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🗻","🐆","🏞️","🪨"],"answer":1},{"type":"meaning_choice","prompt":"leopard 是什么意思？（1/2）","options":["悬崖","爪子","山谷","雪豹"],"answer":3},{"type":"meaning_choice","prompt":"leopard 是什么意思？（2/2）","options":["爪子","悬崖","山谷","雪豹"],"answer":3},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: le__ard","answer":"op"}],"letters":["l","e","o","p","a","r","d"],"syllables":["leop","ard"],"hint_cn":"住在高山雪地里的大猫，又美丽又珍稀"},{"word":"cliff","phonetic":"/klɪf/","meaning":"悬崖","emoji":"🪨","example_en":"Do not stand near the edge of the tall cliff.","example_cn":"不要站在高高的悬崖边上。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🐆","🪨","🗻","🏞️"],"answer":1},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🏞️","🗻","🐾","🪨"],"answer":3},{"type":"meaning_choice","prompt":"cliff 是什么意思？（1/2）","options":["悬崖","爪子","山谷","山峰"],"answer":0},{"type":"meaning_choice","prompt":"cliff 是什么意思？（2/2）","options":["山峰","悬崖","爪子","雪豹"],"answer":1},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: c__ff","answer":"li"}],"letters":["c","l","i","f","f"],"syllables":["cliff"],"hint_cn":"又高又陡、像被刀切出来的石壁"},{"word":"valley","phonetic":"/ˈvæli/","meaning":"山谷","emoji":"🏞️","example_en":"A small river runs through the green valley.","example_cn":"一条小河从绿色的山谷里流过。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🗻","🪨","🏞️","🐆"],"answer":2},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🐆","🗻","🐾","🏞️"],"answer":3},{"type":"meaning_choice","prompt":"valley 是什么意思？（1/2）","options":["悬崖","爪子","山谷","山峰"],"answer":2},{"type":"meaning_choice","prompt":"valley 是什么意思？（2/2）","options":["雪豹","悬崖","山谷","山峰"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: va__ey","answer":"ll"}],"letters":["v","a","l","l","e","y"],"syllables":["val","ley"],"hint_cn":"两座山之间低低的落地带"},{"word":"paw","phonetic":"/pɔː/","meaning":"爪子","emoji":"🐾","example_en":"The cat uses its paw to leave prints in the snow.","example_cn":"小猫用它的爪子在雪里留下印子。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🐾","🗻","🐆","🏞️"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🪨","🐆","🏞️","🐾"],"answer":3},{"type":"meaning_choice","prompt":"paw 是什么意思？（1/2）","options":["山峰","山谷","爪子","悬崖"],"answer":2},{"type":"meaning_choice","prompt":"paw 是什么意思？（2/2）","options":["山谷","雪豹","山峰","爪子"],"answer":3},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: p__w","answer":"a"}],"letters":["p","a","w"],"syllables":["paw"],"hint_cn":"猫狗脚上带肉垫的脚掌"},{"word":"peak","phonetic":"/piːk/","meaning":"山峰","emoji":"🗻","example_en":"White snow covers the top of the highest peak.","example_cn":"白雪盖住了最高山峰的顶上。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🐆","🏞️","🪨","🗻"],"answer":3},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🐆","🗻","🪨","🏞️"],"answer":1},{"type":"meaning_choice","prompt":"peak 是什么意思？（1/2）","options":["悬崖","山峰","山谷","雪豹"],"answer":1},{"type":"meaning_choice","prompt":"peak 是什么意思？（2/2）","options":["雪豹","山峰","山谷","悬崖"],"answer":1},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: p__k","answer":"ea"}],"letters":["p","e","a","k"],"syllables":["peak"],"hint_cn":"一座山的最高处"}]},{"id":"w10-mon-reading","name_cn":"阅读理解 · 小红帽（上）· 找细节","type":"reading","duration":10,"passage":"Long, long ago, there was a lovely little girl.  Everyone called her Little Red Riding Hood because she loved wearing a pretty red hood.  One day, her grandmother was ill, so her mother asked her to take some cakes and milk to the old woman.  Her grandmother lived alone in a small house deep in the forest.  Her mother told her to go straight and never talk to strangers on the way.  However, on her way, Little Red Riding Hood met a clever but bad wolf.","passage_cn":"很久很久以前，有一个可爱的小女孩。大家都叫她小红帽，因为她喜欢戴一顶漂亮的红色兜帽。一天，她的外婆生病了，妈妈让她带一些蛋糕和牛奶给那位老人。外婆独自住在森林深处的一座小房子里。妈妈叫她一直往前走，路上千万不要和陌生人说话。可是，在路上，小红帽遇到了一只聪明却很坏的狼。","questions":[{"id":"w10-mon-rd1","type":"choice","question":"Who asked Little Red Riding Hood to take cakes and milk?","options":["her mother","her grandmother","the wolf","a stranger"],"answer":0,"explanation_cn":"第一段说 so her mother asked her to take some cakes and milk，是妈妈让她去的，选 A。方法：Who 题在原文里找人名。","qtype_cn":"细节定位"},{"id":"w10-mon-rd2","type":"choice","question":"Why did the girl take cakes and milk?","options":["Because she was hungry.","Because the wolf asked her.","Because her grandmother was ill.","Because she liked cakes."],"answer":2,"explanation_cn":"原文 her grandmother was ill, so her mother asked her to take…，so 前就是原因，选 C。","qtype_cn":"因果定位"},{"id":"w10-mon-rd3","type":"choice","question":"In \"she loved wearing a pretty red hood\", what does \"hood\" mean?","options":["a kind of cake","a cover for the head","a small house","a wild animal"],"answer":1,"explanation_cn":"小红帽因为总戴红色兜帽而得名，hood 是「兜帽、头罩」，选 B。","qtype_cn":"词义猜测"},{"id":"w10-mon-rd4","type":"choice","question":"What did the mother tell the girl to do on the way?","options":["Talk to strangers","Run to the forest","Go straight and never talk to strangers","Take the wolf home"],"answer":2,"explanation_cn":"原文 told her to go straight and never talk to strangers on the way，选 C。","qtype_cn":"细节定位"}]},{"id":"w10-mon-kb","name_cn":"小红帽重点词 · 音标默写","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w10-mon-kb0","type":"fill","question":"音标 /ˈmʌðə(r)/ 母亲；妈妈：m______ [填完整单词]","answer":"mother","explanation_cn":"mother 妈妈；her mother asked her… 她妈妈叫她……"},{"id":"w10-mon-kb1","type":"fill","question":"她（主格）：s__ [填完整单词]","answer":"she","explanation_cn":"she 她，作主语：she loved wearing…"},{"id":"w10-mon-kb2","type":"fill","question":"她（宾格）/她的：h___ [填完整单词]","answer":"her","explanation_cn":"her 既可作宾格「她」，也可作形容词性物主代词「她的」。"},{"id":"w10-mon-kb3","type":"fill","question":"音标 /red/ 红色的：r___ [填完整单词]","answer":"red","explanation_cn":"red 红色的；a pretty red hood 一顶漂亮的红兜帽。"}]}]},{"day_cn":"周二","day_en":"Tuesday","is_speaking_day":false,"total_duration":31,"theme_cn":"国产大飞机 C919 阅读 + 现在进行时 + 航空开放日听力 + 键盘拼写","modules":[{"id":"w10-tue-cloze","name_cn":"完形填空 · 小红帽（上）· 连词与句子成分","type":"cloze","duration":10,"passage":"Long, long 1___, there was a lovely little girl. Everyone called her Little Red Riding Hood 2___ 3___ loved 4___ a pretty red hood. One day, her grandmother was ill, so her mother asked her to take some cakes and milk to the 5___ woman. Her grandmother lived alone in a small house deep in the forest. Her mother told her to go 6___ and never talk to strangers on the way. However, on her way, Little Red Riding Hood met a clever but bad wolf. The wolf asked where she was going, and the naive girl told him everything.","passage_cn":"很久很久以前，有一个可爱的小女孩。大家都叫她小红帽，因为她喜欢戴一顶漂亮的红色兜帽。一天，她的外婆生病了，妈妈让她带一些蛋糕和牛奶给那位老人。外婆独自住在森林深处的一座小房子里。妈妈叫她一直往前走，路上千万不要和陌生人说话。可是，在路上，小红帽遇到了一只聪明却很坏的狼。狼问她要去哪里，天真的女孩把一切都告诉了它。","questions":[{"id":"w10-tue-cz1","type":"choice","question":"1___","options":["now","ago","later","soon"],"answer":1,"explanation_cn":"long, long ago 是讲故事的固定开头，意为「很久很久以前」；选 B。","qtype_cn":"固定搭配"},{"id":"w10-tue-cz2","type":"choice","question":"2___","options":["but","and","so","because"],"answer":3,"explanation_cn":"后面解释大家为什么叫她小红帽，要用 because 引出原因；选 D。","qtype_cn":"连词逻辑"},{"id":"w10-tue-cz3","type":"choice","question":"3___","options":["he","she","they","it"],"answer":1,"explanation_cn":"这里代指前面那个小女孩，作从句主语用 she；选 B。","qtype_cn":"代词指代"},{"id":"w10-tue-cz4","type":"choice","question":"4___","options":["wear","wears","wearing","wore"],"answer":2,"explanation_cn":"loved 后面用动名词：love doing sth. 喜欢做某事；wearing 选 C。","qtype_cn":"动词形式"},{"id":"w10-tue-cz5","type":"choice","question":"5___","options":["young","pretty","old","new"],"answer":2,"explanation_cn":"the old woman 指前面生病的外婆，old 与前文 ill 对应；选 C。","qtype_cn":"上下文提示"},{"id":"w10-tue-cz6","type":"choice","question":"6___","options":["slowly","back","straight","around"],"answer":2,"explanation_cn":"妈妈叮嘱「一直往前走」用 go straight；straight 选 C。","qtype_cn":"固定搭配"}]},{"id":"w10-tue-grammar","name_cn":"语法 · 比较级和最高级（一）","type":"grammar","duration":10,"questions":[{"id":"w10-tue-gr1","type":"fill","question":"写出比较级：easy → ___","answer":"easier","explanation_cn":"以辅音字母 + y 结尾，把 y 改成 i 再加 -er：easy → easier。"},{"id":"w10-tue-gr2","type":"fill","question":"写出最高级：little → ___","answer":"least","explanation_cn":"little 是不规则变化：less - least，不能加 -er/-est。"},{"id":"w10-tue-gr3","type":"fill","question":"用括号里形容词的正确形式填空：The T-shirt is much ___ (cheap) than the coat.","answer":"cheaper","explanation_cn":"than 前面用比较级，cheap 直接加 -er 变 cheaper；much 用来加强比较级。"}]},{"id":"w10-tue-listening","name_cn":"听力 · 航空开放日","type":"listening","duration":5,"questions":[{"id":"w10-tue-ls1","type":"choice","question":"Listen to the dialogue. What did Ben see at the air show?","audio_text":"Girl: Ben, what did you see at the air show? Boy: I saw the C919, China's own big plane! It is so huge. Girl: How cool! I want to see it too.","options":["The C919 plane","A fast ship","A new train","A small kite"],"answer":0,"explanation_cn":"男孩说 I saw the C919, China's own big plane，看到的是国产大飞机 C919。"},{"id":"w10-tue-ls2","type":"choice","question":"Listen to the dialogue. How many passengers can the C919 carry?","audio_text":"Boy: Mum, how many people can the C919 carry? Woman: About one hundred and sixty passengers, Mingming. Boy: Wow, that is like my whole school!","options":["About 160","About 60","About 260","About 16"],"answer":0,"explanation_cn":"妈妈说 About one hundred and sixty passengers，大约能载 160 名乘客。"},{"id":"w10-tue-ls3","type":"choice","question":"Which picture matches the sentence you hear?","audio_text":"The big silver plane is taking off from the airport.","options":["✈️","🚄","⛵","🚗"],"picture_options":true,"answer":0,"explanation_cn":"句子里说 the big silver plane is taking off（大银色飞机正在起飞），所以选飞机 ✈️。"},{"id":"w10-tue-ls4","type":"fill","question":"Listen and fill in the blank: The C919 flies above the white ___.","audio_text":"The C919 flies above the white clouds.","answer":"clouds","explanation_cn":"听到 above the white clouds，空里填 clouds。"}]},{"id":"w10-tue-kb","name_cn":"小红帽重点词 · 音标默写","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w10-tue-kb0","type":"fill","question":"there ___ a lovely little girl（there be 过去式）：w___ [填完整单词]","answer":"was","explanation_cn":"there was 表示过去「有」；is 的过去式是 was。"},{"id":"w10-tue-kb1","type":"fill","question":"音标 /haʊs/ 房子：h____ [填完整单词]","answer":"house","explanation_cn":"house 房子；a small house 一座小房子。"},{"id":"w10-tue-kb2","type":"fill","question":"音标 /ˈfɒrɪst/ 森林：f_____ [填完整单词]","answer":"forest","explanation_cn":"forest 森林；deep in the forest 在森林深处。"}]}]},{"day_cn":"周三","day_en":"Wednesday","is_speaking_day":true,"total_duration":51,"theme_cn":"三星堆考古 · 高频词汇 + 阅读理解 + 键盘拼写","modules":[{"id":"w10-wed-speaking","name_cn":"AI口语练习","type":"speaking","duration":30,"questions":[{"id":"w10-wed-sp1","type":"choice","sentence":"What can you see in a history museum?","sentence_cn":"在历史博物馆里你能看到什么？","options":["I can see old relics like bronze masks and jade pieces.","I can see my homework from yesterday.","There are many cows on the farm.","The museum sells cold drinks only."],"answer":0,"pronunciation_tips":"relic /ˈrelɪk/ 重音在前，bronze 里 o 读 /rɒ/，jade /dʒeɪd/ 的 j 读 /dʒ/","explanation_cn":"问博物馆里看到什么，答句要说出具体的展品。A 说了青铜面具、玉石这些文物；B 说作业；C 说农场；D 说冷饮，都答非所问。","answer_cn_hint":"用 I can see… 说出青铜面具、黄金面罩、玉石器这样的展品。","options_cn":["我能看到青铜面具、玉石这样的古老文物。","我能看到我昨天的作业。","农场里有很多牛。","博物馆只卖冷饮。"]},{"id":"w10-wed-sp2","type":"choice","sentence":"Which relic do you like best, a gold mask or a jade stone?","sentence_cn":"黄金面具和玉石器，你最喜欢哪件文物？","options":["I like the gold mask best, because its big eyes look so strange and cool.","Gold masks can fly in the sky.","Jade stones are used for cooking rice.","I don't like looking at anything at all."],"answer":0,"pronunciation_tips":"strange /streɪndʒ/ 的 a 读 /eɪ/，gold 里 ld 前的 o 读 /əʊ/，eyes 词尾 z 要出声","explanation_cn":"两者选一要给出选择和理由。A 选了黄金面具并说明大眼睛又奇特又酷；B、C 说法错误；D 直接不配合。","answer_cn_hint":"先说 I like … best，再用 because 说一条理由，比如眼睛奇特、工艺精美。","options_cn":["我最喜欢黄金面具，因为它的大眼睛看起来又奇特又酷。","黄金面具能在天上飞。","玉石器是用来煮饭的。","我什么都不喜欢看。"]},{"id":"w10-wed-sp3","type":"choice","sentence":"Why do people dig carefully at an old site?","sentence_cn":"为什么人们在古遗址上要小心地挖掘？","options":["Because a small pull can break a relic that is three thousand years old.","Because digging fast is good exercise.","Because the ground is very soft there.","Because they want to find water pipes."],"answer":0,"pronunciation_tips":"carefully /ˈkeəfəli/ 重音在前，thousand 里 ou 读 /aʊ/，relics 词尾 s 轻轻带过","explanation_cn":"Why 问原因，答句要用 Because 说清楚。A 说了文物太古老、容易损坏这个真实原因；B、C、D 都不是考古要小心的原因。","answer_cn_hint":"用 Because… 说出文物很古老、一碰就可能坏这样的理由。","options_cn":["因为轻轻一拉就可能弄坏一件三千岁的文物。","因为挖得快是很好的锻炼。","因为那里的地面非常软。","因为他们想找水管。"]},{"id":"w10-wed-sp4","type":"choice","sentence":"If you could ask an old artist one question, what would you ask?","sentence_cn":"如果你能问一位古代工匠一个问题，你会问什么？","options":["I would ask how you made such a beautiful mask without any machines.","I would ask you to give me all your gold.","I would ask the mask to talk to me.","I would ask nothing and go home early."],"answer":0,"pronunciation_tips":"artist /ˈɑːtɪst/ 重音在前，without 的 th 咬舌尖，machines 重音在后","explanation_cn":"If 引导的假设句用 I would… 回答。A 问出了关于工艺的真实好问题；B 要金子没礼貌；C 面具不会说话；D 放弃了机会。","answer_cn_hint":"用 I would ask… 说出关于工艺、生活或花纹的好问题。","options_cn":["我会问您在没有机器的年代是怎么做出这么美的面具的。","我会要您把金子都给我。","我会让面具跟我说话。","我什么都不问，早早回家。"]},{"id":"w10-wed-sp5","type":"choice","sentence":"How can we help more people learn about Sanxingdui?","sentence_cn":"我们可以怎样帮助更多人了解三星堆？","options":["We can draw the relics and tell their stories to our classmates.","We can touch the relics with dirty hands.","We can keep the museum a secret.","We can take the relics home to play with."],"answer":0,"pronunciation_tips":"Sanxingdui 读作 /sænʃɪŋdweɪ/，stories 的 st 连读，classmates 重音在前","explanation_cn":"How 问方法，答句要给出具体的做法。A 说了画画、讲故事两条传播办法；B 会损坏文物；C、D 都不是帮助大家了解的办法。","answer_cn_hint":"用 We can… 说出画画、讲故事、做小讲解员这样的具体做法。","options_cn":["我们可以画下文物，把他们的故事讲给同学听。","我们可以用脏手摸文物。","我们可以把博物馆当成秘密。","我们可以把文物带回家玩。"]}]},{"id":"w10-wed-vocab","name_cn":"高频词汇","type":"vocabulary_game","duration":5,"words":[{"word":"dig","phonetic":"/dɪɡ/","meaning":"挖掘","emoji":"⛏️","example_en":"The workers dig the old pits carefully with small tools.","example_cn":"工人们用小工具小心地挖掘古坑。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🥇","🎭","🏺","⛏️"],"answer":3},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🥇","🏺","⛏️","🟩"],"answer":2},{"type":"meaning_choice","prompt":"dig 是什么意思？（1/2）","options":["挖掘","玉石","文物","面具"],"answer":0},{"type":"meaning_choice","prompt":"dig 是什么意思？（2/2）","options":["面具","黄金","挖掘","玉石"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: d__g","answer":"i"}],"letters":["d","i","g"],"syllables":["dig"],"hint_cn":"用手或工具把土慢慢翻开"},{"word":"gold","phonetic":"/ɡəʊld/","meaning":"黄金","emoji":"🥇","example_en":"The gold mask shines under the light in the museum.","example_cn":"黄金面具在博物馆的灯光下闪闪发亮。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🏺","⛏️","🟩","🥇"],"answer":3},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🏺","🥇","⛏️","🎭"],"answer":1},{"type":"meaning_choice","prompt":"gold 是什么意思？（1/2）","options":["文物","黄金","挖掘","玉石"],"answer":1},{"type":"meaning_choice","prompt":"gold 是什么意思？（2/2）","options":["面具","挖掘","玉石","黄金"],"answer":3},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: g__d","answer":"ol"}],"letters":["g","o","l","d"],"syllables":["gold"],"hint_cn":"黄黄的、贵重闪亮的金属"},{"word":"mask","phonetic":"/mɑːsk/","meaning":"面具","emoji":"🎭","example_en":"The bronze mask has big ears and strange eyes.","example_cn":"青铜面具长着大大的耳朵和奇怪的眼睛。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🎭","🏺","⛏️","🥇"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["⛏️","🥇","🟩","🎭"],"answer":3},{"type":"meaning_choice","prompt":"mask 是什么意思？（1/2）","options":["玉石","文物","面具","黄金"],"answer":2},{"type":"meaning_choice","prompt":"mask 是什么意思？（2/2）","options":["面具","挖掘","文物","玉石"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: m__k","answer":"as"}],"letters":["m","a","s","k"],"syllables":["mask"],"hint_cn":"盖在脸上、做出特别模样的一件东西"},{"word":"jade","phonetic":"/dʒeɪd/","meaning":"玉石","emoji":"🟩","example_en":"The jade piece feels smooth and cool in the hand.","example_cn":"玉石拿在手里摸起来又光滑又凉爽。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["⛏️","🟩","🎭","🏺"],"answer":1},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🏺","🎭","⛏️","🟩"],"answer":3},{"type":"meaning_choice","prompt":"jade 是什么意思？（1/2）","options":["玉石","黄金","挖掘","面具"],"answer":0},{"type":"meaning_choice","prompt":"jade 是什么意思？（2/2）","options":["黄金","玉石","文物","面具"],"answer":1},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: j__e","answer":"ad"}],"letters":["j","a","d","e"],"syllables":["jade"],"hint_cn":"绿莹莹、贵重又漂亮的石头"},{"word":"relic","phonetic":"/ˈrelɪk/","meaning":"文物","emoji":"🏺","example_en":"Old relics tell us stories from long ago.","example_cn":"古老的文物给我们讲很久以前的故事。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🥇","🏺","🟩","🎭"],"answer":1},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🎭","⛏️","🏺","🟩"],"answer":2},{"type":"meaning_choice","prompt":"relic 是什么意思？（1/2）","options":["文物","黄金","面具","挖掘"],"answer":0},{"type":"meaning_choice","prompt":"relic 是什么意思？（2/2）","options":["面具","玉石","文物","挖掘"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: r__ic","answer":"el"}],"letters":["r","e","l","i","c"],"syllables":["rel","ic"],"hint_cn":"古人留下来、很珍贵的物件"}]},{"id":"w10-wed-reading","name_cn":"阅读理解 · 小红帽（上）· 看指代","type":"reading","duration":10,"passage":"Long, long ago, there was a lovely little girl.  Everyone called her Little Red Riding Hood because she loved wearing a pretty red hood.  One day, her grandmother was ill, so her mother asked her to take some cakes and milk to the old woman.  Her grandmother lived alone in a small house deep in the forest.  Her mother told her to go straight and never talk to strangers on the way.  However, on her way, Little Red Riding Hood met a clever but bad wolf.","passage_cn":"很久很久以前，有一个可爱的小女孩。大家都叫她小红帽，因为她喜欢戴一顶漂亮的红色兜帽。一天，她的外婆生病了，妈妈让她带一些蛋糕和牛奶给那位老人。外婆独自住在森林深处的一座小房子里。妈妈叫她一直往前走，路上千万不要和陌生人说话。可是，在路上，小红帽遇到了一只聪明却很坏的狼。","questions":[{"id":"w10-wed-rd1","type":"choice","question":"Where did the grandmother live?","options":["In a small house deep in the forest","In a big city","Near the school","On a busy street"],"answer":0,"explanation_cn":"原文 lived alone in a small house deep in the forest，选 A。","qtype_cn":"细节定位"},{"id":"w10-wed-rd2","type":"choice","question":"Who is \"her\" in \"Everyone called her Little Red Riding Hood\"?","options":["the mother","the grandmother","the little girl","the wolf"],"answer":2,"explanation_cn":"前一句说 there was a lovely little girl，紧接着 everyone called her…，her 指这个小女孩，选 C。","qtype_cn":"指代理解"},{"id":"w10-wed-rd3","type":"choice","question":"What did the wolf ask the girl?","options":["Where she was going","What she was eating","How old she was","Where her school was"],"answer":0,"explanation_cn":"结尾 The wolf asked where she was going，选 A。","qtype_cn":"细节定位"},{"id":"w10-wed-rd4","type":"choice","question":"Which word describes the girl in the last sentence?","options":["clever","naive","bad","old"],"answer":1,"explanation_cn":"结尾说 the naive girl told him everything：天真的女孩把一切都告诉了狼。clever 和 bad 是形容狼的，选 B。","qtype_cn":"人物判断"}]},{"id":"w10-wed-kb","name_cn":"小红帽重点词 · 音标默写","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w10-wed-kb0","type":"fill","question":"音标 /mɪlk/ 牛奶：m___ [填完整单词]","answer":"milk","explanation_cn":"milk 牛奶；cakes and milk 蛋糕和牛奶。"},{"id":"w10-wed-kb1","type":"fill","question":"音标 /streɪt/ 直地：s______ [填完整单词]","answer":"straight","explanation_cn":"straight 直地；go straight 一直往前走。"},{"id":"w10-wed-kb2","type":"fill","question":"音标 /əˈləʊn/ 独自地：a____ [填完整单词]","answer":"alone","explanation_cn":"alone 独自地；lived alone 独自居住。"},{"id":"w10-wed-kb3","type":"fill","question":"在深处：d___ [填完整单词]","answer":"deep","explanation_cn":"deep 深深地；deep in the forest 在森林深处。"}]}]},{"day_cn":"周四","day_en":"Thursday","is_speaking_day":false,"total_duration":31,"theme_cn":"海绵城市阅读 + 一般过去时（规则动词 -ed） + 城市防水听力 + 键盘拼写","modules":[{"id":"w10-thu-cloze","name_cn":"完形填空 · 小红帽（上）· 动词与句式","type":"cloze","duration":10,"passage":"Long, long ago, 1___ was a lovely little girl. Everyone called 2___ Little Red Riding Hood because she loved wearing a pretty red hood. One day, her grandmother was ill, so her mother 3___ her to take some cakes and milk 4___ the old woman. Her grandmother 5___ alone in a small house deep in the forest. Her mother 6___ her to go straight and never talk to strangers on the way. However, on her way, Little Red Riding Hood met a clever but bad wolf. The wolf asked where she was going, and the naive girl told him everything.","passage_cn":"很久很久以前，有一个可爱的小女孩。大家都叫她小红帽，因为她喜欢戴一顶漂亮的红色兜帽。一天，她的外婆生病了，妈妈让她带一些蛋糕和牛奶给那位老人。外婆独自住在森林深处的一座小房子里。妈妈叫她一直往前走，路上千万不要和陌生人说话。可是，在路上，小红帽遇到了一只聪明却很坏的狼。狼问她要去哪里，天真的女孩把一切都告诉了它。","questions":[{"id":"w10-thu-cz1","type":"choice","question":"1___","options":["here","there","it","they"],"answer":1,"explanation_cn":"there was 表示「以前有」，故事开头用 there was a lovely little girl；选 B。","qtype_cn":"there be 句型"},{"id":"w10-thu-cz2","type":"choice","question":"2___","options":["him","them","her","us"],"answer":2,"explanation_cn":"called 后面用宾格，代指小女孩用 her；选 C。","qtype_cn":"代词格"},{"id":"w10-thu-cz3","type":"choice","question":"3___","options":["ask","asks","asked","asking"],"answer":2,"explanation_cn":"讲故事都用过去式，ask sb. to do sth. 的过去式是 asked；选 C。","qtype_cn":"时态一致"},{"id":"w10-thu-cz4","type":"choice","question":"4___","options":["for","with","to","at"],"answer":2,"explanation_cn":"take sth. to sb. 把某物带给某人，to 表方向；选 C。","qtype_cn":"介词搭配"},{"id":"w10-thu-cz5","type":"choice","question":"5___","options":["live","lives","lived","living"],"answer":2,"explanation_cn":"全文是过去时，live 的过去式 lived alone 独自生活；选 C。","qtype_cn":"时态一致"},{"id":"w10-thu-cz6","type":"choice","question":"6___","options":["tell","tells","told","telling"],"answer":2,"explanation_cn":"tell sb. to do sth. 告诉某人做某事，过去式 told；选 C。","qtype_cn":"动词搭配"}]},{"id":"w10-thu-grammar","name_cn":"语法 · both / either / neither / every","type":"grammar","duration":10,"questions":[{"id":"w10-thu-gr1","type":"choice","question":"There are two books on the desk. ___ of them are English books.","options":["All","Both","Every","Neither"],"answer":1,"explanation_cn":"两本书「都」是英语书，两者都用 both；all 用于三者以上，every 后面直接接单数名词。","qtype_cn":"不定代词"},{"id":"w10-thu-gr2","type":"choice","question":"You can take ___ of the two school bags. They are both nice.","options":["neither","every","either","none"],"answer":2,"explanation_cn":"两个书包都很好，可以拿「任意一个」，两者取一用 either；neither 是两个都不。","qtype_cn":"不定代词"},{"id":"w10-thu-gr3","type":"choice","question":"___ of the two boys likes swimming. They both prefer running.","options":["Both","Neither","Each","None"],"answer":1,"explanation_cn":"两个男孩都喜欢跑步、都不喜欢游泳，用 neither of the two；动词 likes 用单数也提示是 neither。","qtype_cn":"不定代词"}]},{"id":"w10-thu-listening","name_cn":"听力 · 大雨过后","type":"listening","duration":5,"questions":[{"id":"w10-thu-ls1","type":"choice","question":"Listen to the dialogue. What can the road do after the rain?","audio_text":"Girl: Dad, why is the road still wet after the rain stops? Dad: Look, the water is sinking into the ground. Our city is learning to drink rain like a sponge! Girl: A city that drinks rain — how interesting!","options":["The rainwater sinks into the ground","The road gets longer","The rain goes into the sea","The road becomes dry at once"],"answer":0,"explanation_cn":"爸爸说 the water is sinking into the ground，雨水正在渗进地下。"},{"id":"w10-thu-ls2","type":"choice","question":"Listen to the dialogue. What do the roof gardens do?","audio_text":"Girl: Grandpa, what are the gardens on the roof for? Grandpa: They hold the rain and let it out slowly, dear. They also keep the rooms cool. Girl: I want a garden on our roof too!","options":["They hold the rain and let it out slowly","They cook dinner for us","They make the house taller","They water the cars"],"answer":0,"explanation_cn":"爷爷说 They hold the rain and let it out slowly，屋顶花园能存住雨水再慢慢放出来。"},{"id":"w10-thu-ls3","type":"choice","question":"Which picture matches the sentence you hear?","audio_text":"The children are planting flowers in the rooftop garden.","options":["🌷","⚽","🍚","📚"],"picture_options":true,"answer":0,"explanation_cn":"句子里说 planting flowers（种花），所以选花朵 🌷。"},{"id":"w10-thu-ls4","type":"fill","question":"Listen and fill in the blank: A sponge city drinks rainwater like a ___.","audio_text":"A sponge city drinks rainwater like a sponge.","answer":"sponge","explanation_cn":"听到 like a sponge，空里填 sponge。"}]},{"id":"w10-thu-kb","name_cn":"小红帽重点词 · 音标默写","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w10-thu-kb0","type":"fill","question":"音标 /wʊlf/ 狼：w___ [填完整单词]","answer":"wolf","explanation_cn":"wolf 狼；a clever but bad wolf 一只聪明却很坏的狼。"},{"id":"w10-thu-kb1","type":"fill","question":"聪明的：c_____ [填完整单词]","answer":"clever","explanation_cn":"clever 聪明的；clever but bad 聪明但很坏。"},{"id":"w10-thu-kb2","type":"fill","question":"坏的：b___ [填完整单词]","answer":"bad","explanation_cn":"bad 坏的，与 clever 用 but 转折。"}]}]},{"day_cn":"周五","day_en":"Friday","is_speaking_day":false,"total_duration":46,"theme_cn":"情态动词 + 糖画庙会听力 + KET 词汇 + 糖画庙会邀请信作文 + 键盘拼写","modules":[{"id":"w10-fri-grammar","name_cn":"语法 · 比较级最高级（二）不规则变化与同义句","type":"grammar","duration":10,"questions":[{"id":"w10-fri-gr1","type":"fill","question":"well 的比较级是 ___","answer":"better","explanation_cn":"good/well 的比较级是 better，最高级是 best，属于不规则变化。"},{"id":"w10-fri-gr2","type":"fill","question":"many/much 的最高级是 ___","answer":"most","explanation_cn":"many/much 的比较级是 more，最高级是 most。"},{"id":"w10-fri-gr3","type":"fill","question":"far 的比较级除了 farther，还可以是 ___","answer":"further","explanation_cn":"far 有两个比较级：farther（距离更远）/ further（程度更深），最高级 farthest / furthest。"},{"id":"w10-fri-gr4","type":"fill","question":"同义句转换：This house is bigger than that one. → That house is not as ___ as this one.","answer":"big","explanation_cn":"A bigger than B = B not as big as A；as … as 中间用形容词原级 big。"},{"id":"w10-fri-gr5","type":"fill","question":"同义句转换：I’m taller than my little brother. → My little brother isn’t as/so ___ as me.","answer":"tall","explanation_cn":"比较级转换：我比弟弟高 = 弟弟不如我高，as/so … as 中间用原级 tall。"},{"id":"w10-fri-gr6","type":"choice","question":"Which word forms its comparative by doubling the last letter?","options":["smart","thin","nice","wide"],"answer":1,"explanation_cn":"重读闭音节且末尾一个辅音字母，双写再加 -er：thin → thinner；nice/wide 只加 -r，smart 直接加 -er。","qtype_cn":"变化规则"},{"id":"w10-fri-gr7","type":"choice","question":"Which word changes y to i before -er / -est?","options":["happy","fat","large","good"],"answer":0,"explanation_cn":"辅音字母 + y 结尾，变 y 为 i 再加 -er/-est：happy → happier → happiest；其余三个都不符合。","qtype_cn":"变化规则"}]},{"id":"w10-fri-listening","name_cn":"听力 · 庙会上的糖画","type":"listening","duration":5,"questions":[{"id":"w10-fri-ls1","type":"choice","question":"Listen to the dialogue. What is the artist drawing with hot sugar?","audio_text":"Girl: Wow, look at the sugar painting! Boy: The artist is drawing a golden dragon with hot sugar. Girl: Can I have a sugar rabbit, please? Shopkeeper: Of course, little one!","options":["A golden dragon","A little cat","A big ship","A green tree"],"answer":0,"explanation_cn":"男孩说 the artist is drawing a golden dragon with hot sugar，艺人正用热糖浆画一条金色的龙。"},{"id":"w10-fri-ls2","type":"choice","question":"Listen to the dialogue. How long have people made sugar paintings?","audio_text":"Girl: Dad, when did people start making sugar paintings? Dad: It is a very old folk art, dear. People made sweet pictures hundreds of years ago. Girl: Then sugar paintings are like tasty history!","options":["For hundreds of years","For two days","For ten minutes","For one week"],"answer":0,"explanation_cn":"爸爸说 people made sweet pictures hundreds of years ago，糖画已经有几百年的历史。"},{"id":"w10-fri-ls3","type":"choice","question":"Which picture matches the sentence you hear?","audio_text":"The little girl is holding a sweet sugar dragon.","options":["🐉","🐟","🚲","🎈"],"picture_options":true,"answer":0,"explanation_cn":"句子里说 a sweet sugar dragon（一只甜甜的糖龙），所以选龙 🐉。"},{"id":"w10-fri-ls4","type":"fill","question":"Listen and fill in the blank: The sugar painting looks nice and tastes ___.","audio_text":"The sugar painting looks nice and tastes sweet.","answer":"sweet","explanation_cn":"听到 tastes sweet，空里填 sweet。"}]},{"id":"w10-fri-ket_pet","name_cn":"KET/PET题型 · 代词与介词","type":"ket_pet","duration":10,"questions":[{"id":"w10-fri-kp1","type":"choice","question":"There are two doors in the classroom, but ___ of them is open.","options":["both","neither","either","all"],"answer":1,"explanation_cn":"两扇门都没开，动词 is 是单数，neither of them 表示「两个都不」；选 B。","qtype_cn":"代词"},{"id":"w10-fri-kp2","type":"choice","question":"You can sit on ___ side of the desk. There are two empty seats.","options":["neither","every","either","all"],"answer":2,"explanation_cn":"两边都可以坐，表示「两者中任一」用 either；选 C。","qtype_cn":"代词"},{"id":"w10-fri-kp3","type":"choice","question":"There are many books on the desk. ___ of them are about English.","options":["Both","Neither","All","Each"],"answer":2,"explanation_cn":"many books 是三者以上，「全都」用 All；选 C。","qtype_cn":"代词"},{"id":"w10-fri-kp4","type":"choice","question":"The cat is hiding ___ the door. You can’t see it.","options":["above","behind","across","between"],"answer":1,"explanation_cn":"藏在门后面才看不见，用 behind；选 B。","qtype_cn":"介词"},{"id":"w10-fri-kp5","type":"choice","question":"The school bag is ___ the desk, not on it.","options":["under","between","through","among"],"answer":0,"explanation_cn":"not on it 说明书包不在桌上，而是在桌子下面，用 under；选 A。","qtype_cn":"介词"}]},{"id":"w10-fri-writing","name_cn":"背诵作文 · 小红帽（上）故事复述","type":"writing_template","duration":15,"title":"Little Red Riding Hood（上）· 全文背默","requirement_cn":"先把故事复述读三遍，再把 5 个橘色重点词填回去，最后背下全文。","keywords":["ago","little","girl","hood","forest"],"keywords_cn":["以前","小的","女孩","兜帽","森林"],"template":"Long, long {{1}}, there was a lovely {{2}} {{3}}. Everyone called her Little Red Riding Hood because she loved wearing a pretty red {{4}}. One day, her grandmother was ill, so her mother asked her to take some cakes and milk to the old woman. Her grandmother lived alone in a small house deep in the {{5}}.","blanks":[{"id":1,"hint_cn":"以前","hint_en":"ago","answer":"ago"},{"id":2,"hint_cn":"小的","hint_en":"little","answer":"little"},{"id":3,"hint_cn":"女孩","hint_en":"girl","answer":"girl"},{"id":4,"hint_cn":"兜帽","hint_en":"hood","answer":"hood"},{"id":5,"hint_cn":"森林","hint_en":"forest","answer":"forest"}],"full_text":"Long, long ago, there was a lovely little girl. Everyone called her Little Red Riding Hood because she loved wearing a pretty red hood. One day, her grandmother was ill, so her mother asked her to take some cakes and milk to the old woman. Her grandmother lived alone in a small house deep in the forest.","full_text_cn":"很久很久以前，有一个可爱的小女孩。大家都叫她小红帽，因为她喜欢戴一顶漂亮的红色兜帽。一天，她的外婆生病了，妈妈让她带一些蛋糕和牛奶给那位老人。外婆独自住在森林深处的一座小房子里。","explanation_cn":"复述故事按「人物出场 → 名字来历 → 妈妈交代任务 → 外婆住处」的顺序；五个空正是书里的橘色高频词 ago、little、girl、hood、forest。","explanation_en":"Retell the story in order: who, why she got the name, the mother’s task, and where the grandmother lived."},{"id":"w10-fri-kb","name_cn":"小红帽重点词 · 音标默写","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w10-fri-kb0","type":"fill","question":"音标 /ɡəʊ/ 去：g__ [填完整单词]","answer":"go","explanation_cn":"go 去；go straight 一直往前走。"},{"id":"w10-fri-kb1","type":"fill","question":"告诉（过去式）：t___ [填完整单词]","answer":"told","explanation_cn":"tell 的过去式是 told；told her to go straight。"},{"id":"w10-fri-kb2","type":"fill","question":"问（过去式）：a____ [填完整单词]","answer":"asked","explanation_cn":"ask 的过去式是 asked；asked where she was going。"},{"id":"w10-fri-kb3","type":"fill","question":"从不：n____ [填完整单词]","answer":"never","explanation_cn":"never 从不；never talk to strangers。"},{"id":"w10-fri-kb4","type":"fill","question":"路；方法：w__ [填完整单词]","answer":"way","explanation_cn":"way 路；on her way 在她路上。"}]}]},{"day_cn":"周六","day_en":"Saturday","is_speaking_day":true,"total_duration":51,"theme_cn":"大熊猫野化放归 · 高频词汇 + 阅读理解 + 键盘拼写","modules":[{"id":"w10-sat-speaking","name_cn":"AI口语练习","type":"speaking","duration":30,"questions":[{"id":"w10-sat-sp1","type":"choice","sentence":"What do you know about baby pandas?","sentence_cn":"关于熊猫宝宝你知道些什么？","options":["Baby pandas are very small, and their mothers take gentle care of them.","Baby pandas can run faster than a train.","Pandas live in the sea with the fish.","Baby pandas are born as big as their mums."],"answer":0,"pronunciation_tips":"gentle /ˈdʒentl/ 的 g 读 /dʒ/，care 与 car 的元音不同，mothers 词尾 s 出声","explanation_cn":"问熊猫宝宝的常识，答句要说真实的特点。A 说了宝宝小、妈妈温柔照顾；B 比火车快、C 住在海里、D 一出生像妈妈一样大，都不真实。","answer_cn_hint":"说出熊猫宝宝的小、软，还有妈妈温柔照顾它们的样子。","options_cn":["熊猫宝宝非常小，熊猫妈妈会温柔地照顾它们。","熊猫宝宝能跑得比火车还快。","熊猫和鱼一起住在海里。","熊猫宝宝一出生就和妈妈一样大。"]},{"id":"w10-sat-sp2","type":"choice","sentence":"Why must young pandas learn skills before they go back to the wild?","sentence_cn":"为什么年轻的大熊猫回野外前必须学本领？","options":["Because in the wild they must find food and keep themselves safe alone.","Because they need skills to watch TV.","Because skills help them sleep all day.","Because zoo keepers like to give tests."],"answer":0,"pronunciation_tips":"skills 词尾 ls 连读，alone /əˈləʊn/ 重音在后，safe 与 save 的尾音不同","explanation_cn":"Why 问原因，答句要用 Because 说清楚。A 说了独自找食物、保护安全这两条真实原因；B、C、D 都不合常理。","answer_cn_hint":"用 Because… 说出野外要自己找吃的、自己保平安这样的理由。","options_cn":["因为在野外它们要独自找吃的、保护自己的安全。","因为看电视需要本领。","因为本领能帮它们整天睡觉。","因为饲养员喜欢出考题。"]},{"id":"w10-sat-sp3","type":"choice","sentence":"Which is happier for a panda, living in a zoo or living in the wild?","sentence_cn":"住在动物园和住在野外，哪一种对熊猫更幸福？","options":["I think the wild is happier, because a panda can climb and roam free in its own forest.","The zoo is better because pandas can eat hamburgers.","Wild places are cold and boring.","Pandas don't care where they live."],"answer":0,"pronunciation_tips":"roam /rəʊm/ 与 home 押韵，forest 重音在前，climb 里的 b 不发音","explanation_cn":"两者选一要给出选择和理由。A 选了野外并说明能自由活动的理由；B 熊猫不吃汉堡；C、D 都不是有依据的回答。","answer_cn_hint":"先说 I think … is happier，再用 because 说一条理由，比如自由、有森林。","options_cn":["我觉得野外更幸福，因为熊猫能在自己的森林里自由爬树、到处走。","动物园更好，因为熊猫能吃汉堡。","野外又冷又无聊。","熊猫不在乎住在哪里。"]},{"id":"w10-sat-sp4","type":"choice","sentence":"What can we do to help pandas?","sentence_cn":"我们能做些什么来帮助大熊猫？","options":["We can protect the bamboo forests and learn more about pandas.","We can visit the pandas every day and feed them snacks.","We can move all the pandas to the city.","We can leave rubbish on the mountain."],"answer":0,"pronunciation_tips":"protect /prəˈtekt/ 重音在 tect，bamboo /bæmˈbuː/ 重音在后，forests 词尾 s 出声","explanation_cn":"问帮助办法，答句要给出具体做法。A 说了保护竹林、多了解两条；B 乱投喂会伤害熊猫；C、D 都是伤害它们的方式。","answer_cn_hint":"用 We can… 说出保护竹林、不乱丢垃圾、了解熊猫这样的做法。","options_cn":["我们可以保护竹林，多了解大熊猫。","我们可以每天去看熊猫、喂它们零食。","我们可以把熊猫都搬进城市。","我们可以在山上乱丢垃圾。"]},{"id":"w10-sat-sp5","type":"choice","sentence":"What does it mean when a panda walks into the wild forest alone?","sentence_cn":"当一只熊猫独自走进野外的森林，这说明什么？","options":["It means the panda has grown up and can start a free new life.","It means the panda is lost and afraid.","It means the zoo made a mistake.","It means the panda does not like people at all."],"answer":0,"pronunciation_tips":"grown /ɡrəʊn/ 与 home 押韵，free 的 ee 读长音，alone 重音在后","explanation_cn":"问走进森林的意义，答句要解释这件事背后的含义。A 说了长大、开始新生活；B 迷路、C 犯错、D 讨厌人，都不是放归的意义。","answer_cn_hint":"用 It means… 说出熊猫长大了、回到属于自己的家这样的含义。","options_cn":["说明这只熊猫长大了，可以开始自由的新生活。","说明熊猫迷路了、很害怕。","说明动物园犯了错。","说明熊猫一点都不喜欢人。"]}]},{"id":"w10-sat-vocab","name_cn":"高频词汇","type":"vocabulary_game","duration":5,"words":[{"word":"cub","phonetic":"/kʌb/","meaning":"幼崽","emoji":"🐼","example_en":"The panda cub drinks milk and sleeps in its mother's arms.","example_cn":"熊猫幼崽喝着奶，在妈妈的怀里睡觉。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["👣","🌿","🐼","🎯"],"answer":2},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🎯","🐼","🌿","👣"],"answer":1},{"type":"meaning_choice","prompt":"cub 是什么意思？（1/2）","options":["技能","幼崽","温柔的","野生的"],"answer":1},{"type":"meaning_choice","prompt":"cub 是什么意思？（2/2）","options":["幼崽","野生的","温柔的","足迹"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: c__b","answer":"u"}],"letters":["c","u","b"],"syllables":["cub"],"hint_cn":"熊、豹这些动物的小宝宝"},{"word":"gentle","phonetic":"/ˈdʒentl/","meaning":"温柔的","emoji":"🤲","example_en":"The keeper is gentle with the baby panda.","example_cn":"饲养员对熊猫宝宝很温柔。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🤲","🌿","🎯","👣"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🤲","🐼","🌿","👣"],"answer":0},{"type":"meaning_choice","prompt":"gentle 是什么意思？（1/2）","options":["足迹","温柔的","野生的","技能"],"answer":1},{"type":"meaning_choice","prompt":"gentle 是什么意思？（2/2）","options":["幼崽","野生的","温柔的","技能"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: ge__le","answer":"nt"}],"letters":["g","e","n","t","l","e"],"syllables":["gen","tle"],"hint_cn":"轻轻的、不会弄疼人的样子"},{"word":"skill","phonetic":"/skɪl/","meaning":"技能","emoji":"🎯","example_en":"Climbing trees is an important skill for a young panda.","example_cn":"爬树是小熊猫的一项重要技能。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🎯","🐼","👣","🌿"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🐼","👣","🎯","🌿"],"answer":2},{"type":"meaning_choice","prompt":"skill 是什么意思？（1/2）","options":["野生的","足迹","技能","幼崽"],"answer":2},{"type":"meaning_choice","prompt":"skill 是什么意思？（2/2）","options":["技能","幼崽","足迹","温柔的"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: s__ll","answer":"ki"}],"letters":["s","k","i","l","l"],"syllables":["skill"],"hint_cn":"学会了才能做好的本领"},{"word":"wild","phonetic":"/waɪld/","meaning":"野生的","emoji":"🌿","example_en":"The panda learns to find food in the wild forest.","example_cn":"熊猫学着在野生森林里找食物。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🌿","🐼","🎯","🤲"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🌿","👣","🎯","🐼"],"answer":0},{"type":"meaning_choice","prompt":"wild 是什么意思？（1/2）","options":["足迹","技能","野生的","温柔的"],"answer":2},{"type":"meaning_choice","prompt":"wild 是什么意思？（2/2）","options":["幼崽","足迹","技能","野生的"],"answer":3},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: w__d","answer":"il"}],"letters":["w","i","l","d"],"syllables":["wild"],"hint_cn":"不属于人管、自己在大自然里生活的"},{"word":"trail","phonetic":"/treɪl/","meaning":"足迹","emoji":"👣","example_en":"The keeper follows the panda's trail in the snow.","example_cn":"饲养员顺着雪地里的足迹找熊猫。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🐼","👣","🤲","🎯"],"answer":1},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["👣","🐼","🤲","🌿"],"answer":0},{"type":"meaning_choice","prompt":"trail 是什么意思？（1/2）","options":["幼崽","技能","温柔的","足迹"],"answer":3},{"type":"meaning_choice","prompt":"trail 是什么意思？（2/2）","options":["温柔的","幼崽","技能","足迹"],"answer":3},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: t__il","answer":"ra"}],"letters":["t","r","a","i","l"],"syllables":["trail"],"hint_cn":"走过之后留下的印子或小路"}]},{"id":"w10-sat-reading","name_cn":"阅读理解 · 小红帽（上）· 排序与主旨","type":"reading","duration":10,"passage":"Long, long ago, there was a lovely little girl.  Everyone called her Little Red Riding Hood because she loved wearing a pretty red hood.  One day, her grandmother was ill, so her mother asked her to take some cakes and milk to the old woman.  Her grandmother lived alone in a small house deep in the forest.  Her mother told her to go straight and never talk to strangers on the way.  However, on her way, Little Red Riding Hood met a clever but bad wolf.","passage_cn":"很久很久以前，有一个可爱的小女孩。大家都叫她小红帽，因为她喜欢戴一顶漂亮的红色兜帽。一天，她的外婆生病了，妈妈让她带一些蛋糕和牛奶给那位老人。外婆独自住在森林深处的一座小房子里。妈妈叫她一直往前走，路上千万不要和陌生人说话。可是，在路上，小红帽遇到了一只聪明却很坏的狼。","questions":[{"id":"w10-sat-rd1","type":"choice","question":"What did the girl love wearing?","options":["a pretty red hood","a black coat","a blue hat","a long dress"],"answer":0,"explanation_cn":"原文 she loved wearing a pretty red hood，这也是「小红帽」名字的来历，选 A。","qtype_cn":"细节定位"},{"id":"w10-sat-rd2","type":"choice","question":"What did the girl tell the wolf?","options":["Only her name","Nothing at all","Everything","Just the way home"],"answer":2,"explanation_cn":"结尾 the naive girl told him everything，选 C。","qtype_cn":"细节定位"},{"id":"w10-sat-rd3","type":"choice","question":"Which happened first in the story?","options":["The girl met the wolf.","The grandmother was ill.","The mother told her the way.","The wolf asked her a question."],"answer":1,"explanation_cn":"先有外婆生病，才有妈妈叫她送东西，再才有路上的叮嘱和遇到狼；选 B。","qtype_cn":"事件排序"},{"id":"w10-sat-rd4","type":"choice","question":"What can we learn from the mother’s words?","options":["Always talk to strangers","Never talk to strangers on the way","Never visit grandmother","Always take a wolf with you"],"answer":1,"explanation_cn":"妈妈说 never talk to strangers on the way，是在提醒路上别和陌生人说话，选 B。","qtype_cn":"主旨理解"}]},{"id":"w10-sat-kb","name_cn":"小红帽重点词 · 情境默写","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w10-sat-kb0","type":"fill","question":"情境默写：Long, long ago, there ___ (is) a lovely little girl.","answer":"was","explanation_cn":"there be 的过去式：单数用 there was。"},{"id":"w10-sat-kb1","type":"fill","question":"情境默写：One day, her ___ (外婆) was ill.","answer":"grandmother","explanation_cn":"外婆是 grandmother；整个故事用过去时 was。"},{"id":"w10-sat-kb2","type":"fill","question":"情境默写：___ (她) lived alone in a small house deep in the forest.","answer":"she","explanation_cn":"作主语的「她」用 she，句首大写是句子格式，词本身是 she。"},{"id":"w10-sat-kb3","type":"fill","question":"情境默写：She loved wearing a pretty ___ (红色的) hood.","answer":"red","explanation_cn":"红色的用 red；red hood 红色兜帽。"}]}]},{"day_cn":"周日","day_en":"Sunday","is_speaking_day":false,"total_duration":21,"theme_cn":"高频词汇 + 完形填空（乡村直播助农） + 键盘拼写","modules":[{"id":"w10-sun-vocab","name_cn":"高频词汇","type":"vocabulary_game","duration":5,"words":[{"word":"farmer","phonetic":"/ˈfɑːmə/","meaning":"农民","emoji":"👨‍🌾","example_en":"The farmer grows sweet apples on his little farm.","example_cn":"农民在他的小农场里种出甜甜的苹果。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["💻","🏘️","👨‍🌾","🏪"],"answer":2},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🍎","🏘️","👨‍🌾","🏪"],"answer":2},{"type":"meaning_choice","prompt":"farmer 是什么意思？（1/2）","options":["线上","村庄","市场","农民"],"answer":3},{"type":"meaning_choice","prompt":"farmer 是什么意思？（2/2）","options":["村庄","线上","农民","水果"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: fa__er","answer":"rm"}],"letters":["f","a","r","m","e","r"],"syllables":["farm","er"],"hint_cn":"种庄稼、养动物的人"},{"word":"market","phonetic":"/ˈmɑːkɪt/","meaning":"市场","emoji":"🏪","example_en":"Mum buys fresh vegetables at the morning market.","example_cn":"妈妈在早上的市场里买新鲜的蔬菜。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🍎","🏪","💻","👨‍🌾"],"answer":1},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["💻","🏘️","👨‍🌾","🏪"],"answer":3},{"type":"meaning_choice","prompt":"market 是什么意思？（1/2）","options":["水果","线上","市场","村庄"],"answer":2},{"type":"meaning_choice","prompt":"market 是什么意思？（2/2）","options":["线上","村庄","水果","市场"],"answer":3},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: ma__et","answer":"rk"}],"letters":["m","a","r","k","e","t"],"syllables":["mar","ket"],"hint_cn":"大家买菜卖东西的地方"},{"word":"online","phonetic":"/ˌɒnˈlaɪn/","meaning":"线上","emoji":"💻","example_en":"Grandpa sells his apples online with a phone.","example_cn":"爷爷用手机在线上卖苹果。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🍎","💻","👨‍🌾","🏪"],"answer":1},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🍎","🏘️","💻","🏪"],"answer":2},{"type":"meaning_choice","prompt":"online 是什么意思？（1/2）","options":["线上","市场","村庄","农民"],"answer":0},{"type":"meaning_choice","prompt":"online 是什么意思？（2/2）","options":["市场","水果","村庄","线上"],"answer":3},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: on__ne","answer":"li"}],"letters":["o","n","l","i","n","e"],"syllables":["on","line"],"hint_cn":"用网络来做的事情"},{"word":"fruit","phonetic":"/fruːt/","meaning":"水果","emoji":"🍎","example_en":"The village has many fruit trees behind the houses.","example_cn":"村庄的房子后面有很多水果树。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🍎","💻","🏘️","👨‍🌾"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🍎","🏘️","🏪","👨‍🌾"],"answer":0},{"type":"meaning_choice","prompt":"fruit 是什么意思？（1/2）","options":["市场","水果","线上","村庄"],"answer":1},{"type":"meaning_choice","prompt":"fruit 是什么意思？（2/2）","options":["村庄","线上","水果","农民"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: f__it","answer":"ru"}],"letters":["f","r","u","i","t"],"syllables":["fruit"],"hint_cn":"树上长的、甜甜的吃食"},{"word":"village","phonetic":"/ˈvɪlɪdʒ/","meaning":"村庄","emoji":"🏘️","example_en":"The small village sits between two green hills.","example_cn":"小小的村庄坐落在两座青山之间。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🏘️","🍎","🏪","💻"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🏘️","👨‍🌾","🏪","🍎"],"answer":0},{"type":"meaning_choice","prompt":"village 是什么意思？（1/2）","options":["农民","市场","线上","村庄"],"answer":3},{"type":"meaning_choice","prompt":"village 是什么意思？（2/2）","options":["村庄","市场","线上","水果"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: vi__age","answer":"ll"}],"letters":["v","i","l","l","a","g","e"],"syllables":["vil","lage"],"hint_cn":"乡下房子聚在一起的地方"}]},{"id":"w10-sun-cloze","name_cn":"完形填空 · 小红帽（上）· 形容词与情节","type":"cloze","duration":10,"passage":"1___, long ago, there was a lovely little 2___. Everyone called her Little Red Riding Hood because she loved wearing a pretty red hood. One day, her grandmother was ill, so her mother asked her to take some 3___ and 4___ to the old woman. Her grandmother lived 5___ in a small house deep in the forest. Her mother told her to go straight and never talk to strangers on the way. However, on her way, Little Red Riding Hood met a 6___ but bad wolf. The wolf asked where she was going, and the naive girl told him everything.","passage_cn":"很久很久以前，有一个可爱的小女孩。大家都叫她小红帽，因为她喜欢戴一顶漂亮的红色兜帽。一天，她的外婆生病了，妈妈让她带一些蛋糕和牛奶给那位老人。外婆独自住在森林深处的一座小房子里。妈妈叫她一直往前走，路上千万不要和陌生人说话。可是，在路上，小红帽遇到了一只聪明却很坏的狼。狼问她要去哪里，天真的女孩把一切都告诉了它。","questions":[{"id":"w10-sun-cz1","type":"choice","question":"1___","options":["short","long","late","again"],"answer":1,"explanation_cn":"固定开头 Long, long ago「很久很久以前」；选 B。","qtype_cn":"固定搭配"},{"id":"w10-sun-cz2","type":"choice","question":"2___","options":["boy","girl","woman","teacher"],"answer":1,"explanation_cn":"a lovely little girl 一个可爱的小女孩，下一句 her 也提示是女孩；选 B。","qtype_cn":"上下文提示"},{"id":"w10-sun-cz3","type":"choice","question":"3___","options":["books","shoes","cakes","flowers"],"answer":2,"explanation_cn":"外婆生病，妈妈让她带蛋糕和牛奶；cakes 选 C。","qtype_cn":"细节定位"},{"id":"w10-sun-cz4","type":"choice","question":"4___","options":["water","milk","tea","juice"],"answer":1,"explanation_cn":"cakes and milk 蛋糕和牛奶，是原文搭配；选 B。","qtype_cn":"固定搭配"},{"id":"w10-sun-cz5","type":"choice","question":"5___","options":["alone","together","quickly","happily"],"answer":0,"explanation_cn":"lived alone 独自居住，外婆一个人住在森林的小房子里；选 A。","qtype_cn":"词义辨析"},{"id":"w10-sun-cz6","type":"choice","question":"6___","options":["kind","clever","slow","little"],"answer":1,"explanation_cn":"a clever but bad wolf 一只聪明却很坏的狼，but 前后形成转折；选 B。","qtype_cn":"语义搭配"}]},{"id":"w10-sun-kb","name_cn":"小红帽重点词 · 情境默写","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w10-sun-kb0","type":"fill","question":"情境默写：Her mother asked her to take some cakes and ___ (牛奶) to the old woman.","answer":"milk","explanation_cn":"牛奶是 milk；cakes and milk 是原文搭配。"},{"id":"w10-sun-kb1","type":"fill","question":"情境默写：Her grandmother lived alone in a small house deep in the ___ (森林).","answer":"forest","explanation_cn":"森林是 forest；deep in the forest 森林深处。"},{"id":"w10-sun-kb2","type":"fill","question":"情境默写：The wolf asked where she was ___ (go) .","answer":"going","explanation_cn":"was + 动词 -ing 构成过去进行时：where she was going。"},{"id":"w10-sun-kb3","type":"fill","question":"情境默写：The naive girl told him ___ (所有事情).","answer":"everything","explanation_cn":"everything 所有事情；tell sb. everything 把一切告诉某人。"},{"id":"w10-sun-kb4","type":"fill","question":"情境默写：Little Red Riding Hood met a clever but bad ___ (狼).","answer":"wolf","explanation_cn":"狼是 wolf；a clever but bad wolf。"}]}]}];

const WEEK11 = [{"day_cn":"周一","day_en":"Monday","is_speaking_day":true,"total_duration":51,"theme_cn":"四大时态复习① 一般现在 / 一般过去 · 频度副词 · 衣物上装与天气","modules":[{"id":"w11-mon-speaking","name_cn":"AI口语练习 · 衣橱里的两种时态","type":"speaking","duration":30,"questions":[{"id":"w11-mon-sp1","type":"choice","sentence":"What do you usually wear on a snowy day?","sentence_cn":"下雪天你通常穿什么？","options":["I usually wear my thick coat, scarf and boots.","I wore my thick coat, scarf and boots yesterday.","I am wearing my thick coat right now.","I will wear my thick coat tomorrow."],"answer":0,"pronunciation_tips":"usually /ˈjuːʒuəli/ 三个音节；thick 的 th 要轻轻咬舌","explanation_cn":"usually / every day 说的是习惯，用一般现在时；B 是过去，C 是正在进行，D 是将来。","answer_cn_hint":"用 usually 说说你常穿什么","options_cn":["我通常穿厚外套、围巾和靴子。","我昨天穿了厚外套、围巾和靴子。","我现在正穿着厚外套。","我明天会穿厚外套。"]},{"id":"w11-mon-sp2","type":"choice","sentence":"What did you wear yesterday?","sentence_cn":"你昨天穿了什么？","options":["I wear my sweater and jeans every day.","I wore my sweater and jeans yesterday.","I am wearing my sweater and jeans.","I will wear my sweater and jeans."],"answer":1,"pronunciation_tips":"wore /wɔː(r)/ 是 wear 的过去式，别读成 wear","explanation_cn":"yesterday 是过去时间，动词要用过去式 wore。","answer_cn_hint":"用 wore 回答昨天穿的衣服","options_cn":["我每天穿毛衣和牛仔裤。","我昨天穿了毛衣和牛仔裤。","我正穿着毛衣和牛仔裤。","我会穿毛衣和牛仔裤。"]},{"id":"w11-mon-sp3","type":"choice","sentence":"Does your brother always wear a jacket to school?","sentence_cn":"你哥哥总是穿夹克上学吗？","options":["Yes, he always wear a jacket.","Yes, he always wears a jacket.","Yes, he wore a jacket now.","Yes, he is wear a jacket."],"answer":1,"pronunciation_tips":"wears 词尾 /z/ 要读出来；always 别吞掉中间的音","explanation_cn":"主语 he 是第三人称单数，一般现在时动词加 -s：wears。","answer_cn_hint":"注意第三人称单数加 -s","options_cn":["是的，他总是穿夹克（动词没加 s）。","是的，他总是穿夹克。","是的，他现在穿了夹克（时态错）。","是的，他正穿夹克（语法错）。"]},{"id":"w11-mon-sp4","type":"choice","sentence":"Did you put on your scarf last night?","sentence_cn":"昨晚你戴上围巾了吗？","options":["Yes, I put on my scarf last night.","Yes, I puts on my scarf last night.","Yes, I am put on my scarf.","Yes, I will put on my scarf last night."],"answer":0,"pronunciation_tips":"put on 连读成 /pʊt ɒn/；scarf 的 ar 读 /ɑː/","explanation_cn":"Did 开头的一般疑问句后面用动词原形 put；put 的过去式还是 put。","answer_cn_hint":"Did 后面用动词原形","options_cn":["是的，我昨晚戴了围巾。","是的，我昨晚戴围巾（puts 错）。","是的，我正戴围巾（语法错）。","是的，我昨晚将戴围巾（时态错）。"]},{"id":"w11-mon-sp5","type":"choice","sentence":"What is the weather like today?","sentence_cn":"今天天气怎么样？","options":["It is cold and snowy today.","It was cold and snowy tomorrow.","It will cold and snowy today.","It is cold and snowy yesterday."],"answer":0,"pronunciation_tips":"snowy /ˈsnəʊi/ 两个音节；weather 的 th 是浊音 /ð/","explanation_cn":"today 用一般现在时 is；snowy 是「下雪的」，由 snow 加 -y 变来。","answer_cn_hint":"用 It is ... 说今天的天气","options_cn":["今天又冷又下雪。","明天又冷又下雪（时态错）。","今天将冷又下雪（缺 be）。","昨天又冷又下雪（时态错）。"]}]},{"id":"w11-mon-vocab","name_cn":"高频词汇 · 上装 Tops（T恤 / 衬衫 / 女式衬衫 / 毛衣 / 夹克）","type":"vocabulary_game","duration":5,"words":[{"word":"shirt","phonetic":"/ʃɜːt/","meaning":"衬衫","emoji":"👔","example_en":"My father wears a white shirt to work.","example_cn":"我爸爸穿白衬衫上班。","hint_cn":"上班上学穿的、有领子的上衣","letters":["s","h","i","r","t"],"syllables":["shirt"],"stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["👔","👕","🧥","🎽"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🎽","👕","👔","🧥"],"answer":2},{"type":"meaning_choice","prompt":"shirt 是什么意思？（1/2）","options":["衬衫","T恤","外套","校服"],"answer":0},{"type":"meaning_choice","prompt":"shirt 是什么意思？（2/2）","options":["外套","校服","衬衫","T恤"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: s__rt","answer":"hi"}]},{"word":"blouse","phonetic":"/blaʊz/","meaning":"女式衬衫","emoji":"👚","example_en":"Her blouse is light and soft.","example_cn":"她的女式衬衫又轻又软。","hint_cn":"女生穿的、又轻又软的上衣","letters":["b","l","o","u","s","e"],"syllables":["blouse"],"stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["👚","🧶","🎽","👗"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["👗","🧶","👚","🎽"],"answer":2},{"type":"meaning_choice","prompt":"blouse 是什么意思？（1/2）","options":["女式衬衫","毛衣","背心","连衣裙"],"answer":0},{"type":"meaning_choice","prompt":"blouse 是什么意思？（2/2）","options":["背心","连衣裙","女式衬衫","毛衣"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: bl__se","answer":"ou"}]},{"word":"sweater","phonetic":"/ˈswetə(r)/","meaning":"毛衣（英式也叫 jumper）","emoji":"🧶","example_en":"I put on my sweater on a cold day.","example_cn":"天冷时我穿上毛衣。","hint_cn":"天冷时穿的、毛线织出来的厚上衣","letters":["s","w","e","a","t","e","r"],"syllables":["sweater"],"stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🧶","🧥","🧣","🩳"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🩳","🧥","🧶","🧣"],"answer":2},{"type":"meaning_choice","prompt":"sweater 是什么意思？（1/2）","options":["毛衣（英式也叫 jumper）","夹克","围巾","短裤"],"answer":0},{"type":"meaning_choice","prompt":"sweater 是什么意思？（2/2）","options":["围巾","短裤","毛衣（英式也叫 jumper）","夹克"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: sw__ter","answer":"ea"}]},{"word":"jacket","phonetic":"/ˈdʒækɪt/","meaning":"夹克","emoji":"🧥","example_en":"His jacket is blue and warm.","example_cn":"他的夹克是蓝色的，很暖和。","hint_cn":"拉链一拉就暖和的短外衣","letters":["j","a","c","k","e","t"],"syllables":["jacket"],"stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🧥","🧥","🧢","🥾"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🥾","🧥","🧥","🧢"],"answer":2},{"type":"meaning_choice","prompt":"jacket 是什么意思？（1/2）","options":["夹克","外套","帽子","靴子"],"answer":0},{"type":"meaning_choice","prompt":"jacket 是什么意思？（2/2）","options":["帽子","靴子","夹克","外套"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: ja__et","answer":"ck"}]},{"word":"coat","phonetic":"/kəʊt/","meaning":"外套","emoji":"🧥","example_en":"My thick coat keeps out the snow.","example_cn":"我的厚外套挡住了雪。","hint_cn":"出门套在最外面、挡风雪的那件","letters":["c","o","a","t"],"syllables":["coat"],"stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🧥","🎽","🧦","👔"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["👔","🎽","🧥","🧦"],"answer":2},{"type":"meaning_choice","prompt":"coat 是什么意思？（1/2）","options":["外套","背心","袜子","领带"],"answer":0},{"type":"meaning_choice","prompt":"coat 是什么意思？（2/2）","options":["袜子","领带","外套","背心"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: c__t","answer":"oa"}]}]},{"id":"w11-mon-reading","name_cn":"阅读理解 · 我的校服与衣柜","type":"reading","duration":10,"passage":"Every Monday I wear my school uniform. It is a white shirt and a blue skirt. My brother wears a blue jacket and grey pants. Last winter it was very cold and snowy. I put on my thick coat, scarf and gloves. Today I am wearing my new red hoodie.","passage_cn":"每周一我都穿校服。它是一件白衬衫和一条蓝裙子。我哥哥穿蓝色夹克和灰裤子。去年冬天又冷又多雪。我穿上厚外套、围巾和手套。今天我正穿着我的新红色连帽卫衣。","questions":[{"id":"w11-mon-rd1","type":"choice","question":"What does the writer wear every Monday?","options":["A school uniform","A thick coat","A swimsuit","Pajamas"],"answer":0,"explanation_cn":"第一句 Every Monday I wear my school uniform. 直接给答案；every Monday 是一般现在时。","qtype_cn":"单项选择"},{"id":"w11-mon-rd2","type":"choice","question":"What did the writer put on last winter?","options":["A T-shirt and shorts","A thick coat, scarf and gloves","Sandals and a cap","A dress and a belt"],"answer":1,"explanation_cn":"Last winter 提示一般过去时；原文是 thick coat, scarf and gloves。","qtype_cn":"单项选择"},{"id":"w11-mon-rd3","type":"choice","question":"Which sentence is in the present continuous tense?","options":["Every Monday I wear my school uniform.","Last winter it was very cold.","Today I am wearing my new red hoodie.","I put on my thick coat."],"answer":2,"explanation_cn":"am wearing = be + 动词 ing，是现在进行时；其余分别是一般现在、一般过去、一般过去。","qtype_cn":"单项选择"},{"id":"w11-mon-rd4","type":"choice","question":"What colour is the brother jacket?","options":["Red","White","Blue","Grey"],"answer":2,"explanation_cn":"原文 My brother wears a blue jacket and grey pants. 夹克是蓝色，裤子才是灰色。","qtype_cn":"单项选择"}]},{"id":"w11-mon-kb","name_cn":"今天学的词，敲一遍","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w11-mon-kb1","type":"fill","question":"外套：c______ [填完整单词]","answer":"coat","explanation_cn":"coat 外套；c-o-a-t，别漏了中间的 a。"},{"id":"w11-mon-kb2","type":"fill","question":"校服：u______ [填完整单词]","answer":"uniform","explanation_cn":"uniform 校服；uni- 表示「一」，大家穿一样的衣服。"},{"id":"w11-mon-kb3","type":"fill","question":"连帽卫衣：h______ [填完整单词]","answer":"hoodie","explanation_cn":"hoodie 连帽卫衣；hood 是帽子，加 -ie。"},{"id":"w11-mon-kb4","type":"fill","question":"背心：v______ [填完整单词]","answer":"vest","explanation_cn":"vest 背心；也可以指西装马甲。"}]}]},{"day_cn":"周二","day_en":"Tuesday","is_speaking_day":false,"total_duration":31,"theme_cn":"四大时态复习② 一般过去时 · 小红帽（下）童话小短文与生词","modules":[{"id":"w11-tue-reading","name_cn":"阅读理解 · Little Red Riding Hood (II) 小红帽（下）","type":"reading","duration":10,"passage":"The wolf ran quickly to the grandmother's house. He swallowed the grandmother and put on her clothes. Little Red Riding Hood arrived and found something strange about her grandmother. Just then a hunter passed by and heard the noise. He rushed into the house and killed the wolf. The hunter saved both the girl and her grandmother.","passage_cn":"狼飞快地跑到外婆家。他吞下了外婆，然后穿上她的衣服。小红帽到了，发现外婆有点奇怪。就在这时，一位猎人经过，听见了响声。他冲进屋里，打死了狼。最后猎人救了小红帽和她的外婆。","questions":[{"id":"w11-tue-rd1","type":"choice","question":"What did the wolf put on?","options":["The grandmother's clothes","A red hood","A hunter's hat","A pair of boots"],"answer":0,"explanation_cn":"原文 put on her clothes to pretend to be her：put on 是「穿上」，pretend 是「假装」。","qtype_cn":"单项选择"},{"id":"w11-tue-rd2","type":"choice","question":"Who killed the wolf?","options":["The grandmother","A hunter","Little Red Riding Hood","A stranger"],"answer":1,"explanation_cn":"hunter 猎人；原文 He rushed into the house and killed the wolf.","qtype_cn":"单项选择"},{"id":"w11-tue-rd3","type":"choice","question":"The little girl learned a lesson: she must never ___.","options":["trust strangers easily","eat the wolf","wear a coat","follow her mother's words"],"answer":0,"explanation_cn":"原句：She must always follow her mother's words and never trust strangers easily. must 必须；hear 听见、lie 谎言、learn 学习、about 关于也都在生词表里。","qtype_cn":"单项选择"},{"id":"w11-tue-rd4","type":"choice","question":"Which word means 发现?","options":["find","save","kill","rush"],"answer":0,"explanation_cn":"find 发现（过去式 found，原句 she found something strange）；save 拯救，kill 杀死，rush 冲，arrive 到达。","qtype_cn":"单项选择"}]},{"id":"w11-tue-grammar","name_cn":"语法 · 四大时态改错（一般现在 / 一般过去 / 现在进行 / 一般将来）","type":"grammar","duration":10,"questions":[{"id":"w11-tue-gr1","type":"choice","question":"改错：It is snowy yesterday, so I wear my coat and gloves.（选出正确改法）","options":["is → was（yesterday 用一般过去时）","snowy → snow","coat → coats","gloves → glove"],"answer":0,"explanation_cn":"yesterday 是过去时间，be 动词要变 was，wear 也要相应变 wore；snowy 是形容词「下雪的」没错。","qtype_cn":"单项选择"},{"id":"w11-tue-gr2","type":"choice","question":"改错：My brother always wear a jacket to school.（选出正确改法）","options":["wear → wears","always → yesterday","jacket → jackets","school → schools"],"answer":0,"explanation_cn":"always 表示经常，用一般现在时；主语 my brother 是第三人称单数，动词加 -s。","qtype_cn":"单项选择"},{"id":"w11-tue-gr3","type":"choice","question":"改错：Look! The children are play in the rain with their boots.（选出正确改法）","options":["play → playing","are → were","rain → rains","boots → boot"],"answer":0,"explanation_cn":"Look! 提示动作正在发生，现在进行时是 be + 动词 ing：are playing。","qtype_cn":"单项选择"},{"id":"w11-tue-gr4","type":"choice","question":"改错：It is raining now. I am putting on my scarf and go out.（选出正确改法）","options":["go → am going","is → was","putting → puting","scarf → scarfs"],"answer":0,"explanation_cn":"and 连接两个并列动作，前面是 am putting，后面也要用 am going；put 双写 t 加 ing。","qtype_cn":"单项选择"},{"id":"w11-tue-gr5","type":"choice","question":"改错：Last summer, she go to the beach in her swimsuit.（选出正确改法）","options":["go → went","Last → Next","beach → beaches","swimsuit → swimsuits"],"answer":0,"explanation_cn":"Last summer 是过去时间，go 的过去式是 went；swimsuit 泳衣是图片词汇表里的词。","qtype_cn":"单项选择"},{"id":"w11-tue-gr6","type":"choice","question":"There ___ a lot of snow next week. So I ___ my thick coat.","options":["will be; will wear","is; wear","was; wore","is; wore"],"answer":0,"explanation_cn":"next week 是将来时间，一般将来时用 will + 动词原形：will be / will wear。","qtype_cn":"单项选择"}]},{"id":"w11-tue-listening","name_cn":"听力 · 小红帽（下）故事问答","type":"listening","duration":5,"questions":[{"id":"w11-tue-ls1","type":"choice","question":"Listen to the dialogue. What did the wolf do first?","audio_text":"Girl: What did the wolf do first? Boy: He ran quickly to the grandmother's house and swallowed her.","options":["He ran to the house and swallowed her.","He put on a red hood.","He killed the hunter.","He saved the girl."],"answer":0,"explanation_cn":"ran / swallowed 都是一般过去时；first 问「先做了什么」。"},{"id":"w11-tue-ls2","type":"choice","question":"Listen to the dialogue. Who saved both the girl and her grandmother?","audio_text":"Boy: Who saved both Little Red Riding Hood and her grandmother? Girl: A hunter did.","options":["A hunter","The wolf","The grandmother","A stranger"],"answer":0,"explanation_cn":"both ... and ... 表示「两个都」；save 拯救。"},{"id":"w11-tue-ls3","type":"choice","question":"Which picture matches the sentence you hear?","audio_text":"The hunter rushed into the house and killed the wolf.","options":["🏹","🐺","👵","🧺"],"answer":0,"explanation_cn":"hunter 猎人，rushed into 冲进；选猎人这张图。","picture_options":true},{"id":"w11-tue-ls4","type":"fill","question":"Listen and fill in the blank: The hunter ___ both the girl and her grandmother.","audio_text":"The hunter saved both Little Red Riding Hood and her grandmother.","answer":"saved","explanation_cn":"save 拯救，一般过去时 saved；both ... and ... 两个都。"}]},{"id":"w11-tue-kb","name_cn":"阅读重点词，敲一遍","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w11-tue-kb1","type":"fill","question":"狼：w______ [填完整单词]","answer":"wolf","explanation_cn":"wolf 狼；复数 wolves。"},{"id":"w11-tue-kb2","type":"fill","question":"猎人：h______ [填完整单词]","answer":"hunter","explanation_cn":"hunter 猎人；hunt 打猎 + er 表示人。"},{"id":"w11-tue-kb3","type":"fill","question":"响声：n______ [填完整单词]","answer":"noise","explanation_cn":"noise 声音、响声；heard the noise 听见响声。"},{"id":"w11-tue-kb4","type":"fill","question":"教训：l______ [填完整单词]","answer":"lesson","explanation_cn":"learned a lesson 吸取了一个教训。"}]}]},{"day_cn":"周三","day_en":"Wednesday","is_speaking_day":true,"total_duration":51,"theme_cn":"四大时态复习③ 现在进行时 / 一般将来时 · 鞋袜与配饰","modules":[{"id":"w11-wed-speaking","name_cn":"AI口语练习 · 现在正在穿 / 明天要穿","type":"speaking","duration":30,"questions":[{"id":"w11-wed-sp1","type":"choice","sentence":"What are you wearing now?","sentence_cn":"你现在穿着什么？","options":["I am wearing my new sneakers and a cap.","I wear my new sneakers every day.","I wore my new sneakers yesterday.","I will wear my new sneakers."],"answer":0,"pronunciation_tips":"sneakers /ˈsniːkəz/ 运动鞋；cap 的 a 读 /æ/","explanation_cn":"now 提示现在进行时：am wearing。sneakers 也可说 trainers。","answer_cn_hint":"用 I am wearing ... 说现在穿的","options_cn":["我正穿着新运动鞋、戴着棒球帽。","我每天穿新运动鞋。","我昨天穿了新运动鞋。","我会穿新运动鞋。"]},{"id":"w11-wed-sp2","type":"choice","sentence":"What will you wear tomorrow?","sentence_cn":"明天你要穿什么？","options":["I wear my swimsuit and sandals.","I wore my swimsuit and sandals.","I am wearing my swimsuit and sandals.","I will wear my swimsuit and sandals."],"answer":3,"pronunciation_tips":"swimsuit /ˈswɪmsuːt/ 泳衣；sandals 凉鞋","explanation_cn":"tomorrow 是将来时间，用一般将来时 will + 动词原形。","answer_cn_hint":"用 I will wear ... 说明天穿的","options_cn":["我穿泳衣和凉鞋（一般现在）。","我昨天穿了泳衣和凉鞋。","我正穿着泳衣和凉鞋。","我会穿泳衣和凉鞋。"]},{"id":"w11-wed-sp3","type":"choice","sentence":"Is it raining outside now?","sentence_cn":"现在外面在下雨吗？","options":["Yes, it is raining, so take an umbrella.","Yes, it rains yesterday.","Yes, it rained tomorrow.","Yes, it will raining now."],"answer":0,"pronunciation_tips":"umbrella /ʌmˈbrelə/ 三个音节，重音在中间","explanation_cn":"Look / now 提示现在进行时 is raining；rainy 是形容词「下雨的」。","answer_cn_hint":"用 It is raining 回答","options_cn":["是的，正在下雨，带把伞吧。","是的，昨天下雨（时态错）。","是的，明天下过雨（错）。","是的，将正在下雨（语法错）。"]},{"id":"w11-wed-sp4","type":"choice","sentence":"What are the children doing in the rain?","sentence_cn":"孩子们在雨里做什么？","options":["They play in the rain every day.","They played in the rain yesterday.","They are playing in the rain with their boots.","They will playing in the rain."],"answer":2,"pronunciation_tips":"boots /buːts/ 靴子；playing 的 -ing 别读成 -in","explanation_cn":"问「正在做什么」用现在进行时 are playing；with their boots 穿着他们的靴子。","answer_cn_hint":"用 They are ...ing 回答","options_cn":["他们每天在雨里玩。","他们昨天在雨里玩过。","他们正穿着靴子在雨里玩。","他们将正在玩（语法错）。"]},{"id":"w11-wed-sp5","type":"choice","sentence":"What will the weather be like next week?","sentence_cn":"下周天气会怎样？","options":["There will be a lot of snow next week.","There is a lot of snow last week.","There was a lot of snow tomorrow.","There is a lot of snow next week."],"answer":0,"pronunciation_tips":"weather /ˈweðə(r)/；snow /snəʊ/ 别读成 /snɒ/","explanation_cn":"next week 用一般将来时 There will be；a lot of snow 很多雪。","answer_cn_hint":"用 There will be ... 说下周天气","options_cn":["下周会有很多雪。","上周有很多雪（时态错）。","明天曾有很多雪（错）。","下周有很多雪（时态错）。"]}]},{"id":"w11-wed-vocab","name_cn":"高频词汇 · 鞋袜 Shoes & Socks（鞋子 / 运动鞋 / 凉鞋 / 靴子 / 袜子）","type":"vocabulary_game","duration":5,"words":[{"word":"shoes","phonetic":"/ʃuːz/","meaning":"鞋子","emoji":"👟","example_en":"My shoes are under the bed.","example_cn":"我的鞋子在床底下。","hint_cn":"出门保护脚、成双穿的那双","letters":["s","h","o","e","s"],"syllables":["shoes"],"stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["👟","🧦","🥾","🧤"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🧤","🧦","👟","🥾"],"answer":2},{"type":"meaning_choice","prompt":"shoes 是什么意思？（1/2）","options":["鞋子","袜子","靴子","手套"],"answer":0},{"type":"meaning_choice","prompt":"shoes 是什么意思？（2/2）","options":["靴子","手套","鞋子","袜子"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: s__es","answer":"ho"}]},{"word":"sneakers","phonetic":"/ˈsniːkəz/","meaning":"运动鞋（英式 trainers）","emoji":"👟","example_en":"I run in my white sneakers.","example_cn":"我穿白色运动鞋跑步。","hint_cn":"跑步打球穿的软底鞋","letters":["s","n","e","a","k","e","r","s"],"syllables":["sneakers"],"stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["👟","🩴","🧦","🧢"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🧢","🩴","👟","🧦"],"answer":2},{"type":"meaning_choice","prompt":"sneakers 是什么意思？（1/2）","options":["运动鞋（英式 trainers）","凉鞋","连裤袜","帽子"],"answer":0},{"type":"meaning_choice","prompt":"sneakers 是什么意思？（2/2）","options":["连裤袜","帽子","运动鞋（英式 trainers）","凉鞋"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: sn__kers","answer":"ea"}]},{"word":"sandals","phonetic":"/ˈsændlz/","meaning":"凉鞋","emoji":"🩴","example_en":"She wears sandals in summer.","example_cn":"她夏天穿凉鞋。","hint_cn":"夏天露脚趾、凉快透气的那双","letters":["s","a","n","d","a","l","s"],"syllables":["sandals"],"stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🩴","🥾","🧣","🪢"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🪢","🥾","🩴","🧣"],"answer":2},{"type":"meaning_choice","prompt":"sandals 是什么意思？（1/2）","options":["凉鞋","靴子","围巾","腰带"],"answer":0},{"type":"meaning_choice","prompt":"sandals 是什么意思？（2/2）","options":["围巾","腰带","凉鞋","靴子"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: sa__als","answer":"nd"}]},{"word":"boots","phonetic":"/buːts/","meaning":"靴子","emoji":"🥾","example_en":"These boots keep my feet dry.","example_cn":"这双靴子让我的脚保持干爽。","hint_cn":"筒高、踩水也不湿脚的鞋","letters":["b","o","o","t","s"],"syllables":["boots"],"stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🥾","🩴","👔","🎽"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🎽","🩴","🥾","👔"],"answer":2},{"type":"meaning_choice","prompt":"boots 是什么意思？（1/2）","options":["靴子","拖鞋","领带","背心"],"answer":0},{"type":"meaning_choice","prompt":"boots 是什么意思？（2/2）","options":["领带","背心","靴子","拖鞋"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: b__ts","answer":"oo"}]},{"word":"socks","phonetic":"/sɒks/","meaning":"袜子","emoji":"🧦","example_en":"I need clean socks and tights.","example_cn":"我需要干净袜子和连裤袜。","hint_cn":"穿在脚上、藏在鞋里的那一层","letters":["s","o","c","k","s"],"syllables":["socks"],"stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🧦","🧤","🧢","🩳"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🩳","🧤","🧦","🧢"],"answer":2},{"type":"meaning_choice","prompt":"socks 是什么意思？（1/2）","options":["袜子","手套","帽子","短裤"],"answer":0},{"type":"meaning_choice","prompt":"socks 是什么意思？（2/2）","options":["帽子","短裤","袜子","手套"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: s__ks","answer":"oc"}]}]},{"id":"w11-wed-reading","name_cn":"阅读理解 · 明天去雪山的行李","type":"reading","duration":10,"passage":"It is Friday afternoon and I am packing my bag. Tomorrow we will visit the cold mountains. I will wear my thick coat and warm sweater. My sister is putting on her boots right now. She will take her scarf, gloves and a cap. We will not wear sandals or shorts there.","passage_cn":"现在是周五下午，我正在收拾书包。明天我们要去寒冷的山区。我会穿厚外套和暖和的毛衣。我妹妹此刻正穿上她的靴子。她会带上围巾、手套和棒球帽。在那里我们不会穿凉鞋或短裤。","questions":[{"id":"w11-wed-rd1","type":"choice","question":"What is the writer doing now?","options":["Packing a bag","Wearing sandals","Killing a wolf","Reading a book"],"answer":0,"explanation_cn":"am packing 是现在进行时；right now 也提示动作正在发生。","qtype_cn":"单项选择"},{"id":"w11-wed-rd2","type":"choice","question":"What will the writer wear tomorrow?","options":["A T-shirt and shorts","A thick coat and warm sweater","A swimsuit and sandals","A dress and a tie"],"answer":1,"explanation_cn":"Tomorrow / will wear 提示一般将来时；原文 thick coat and warm sweater。","qtype_cn":"单项选择"},{"id":"w11-wed-rd3","type":"choice","question":"Which sentence is in the present continuous tense?","options":["Tomorrow we will visit the cold mountains.","I will wear my thick coat.","My sister is putting on her boots right now.","We will not wear sandals."],"answer":2,"explanation_cn":"is putting on = be + 动词 ing，现在进行时；put 双写 t 加 ing。","qtype_cn":"单项选择"},{"id":"w11-wed-rd4","type":"choice","question":"What will they NOT take to the mountains?","options":["Scarf and gloves","A cap","Sandals and shorts","A thick coat"],"answer":2,"explanation_cn":"最后一句 We will not wear sandals or shorts there.","qtype_cn":"单项选择"}]},{"id":"w11-wed-kb","name_cn":"今天学的词，敲一遍","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w11-wed-kb1","type":"fill","question":"棒球帽：c______ [填完整单词]","answer":"cap","explanation_cn":"cap 棒球帽；hat 是泛指的帽子。"},{"id":"w11-wed-kb2","type":"fill","question":"围巾：s______ [填完整单词]","answer":"scarf","explanation_cn":"scarf 围巾；复数 scarves。"},{"id":"w11-wed-kb3","type":"fill","question":"手套：g______ [填完整单词]","answer":"gloves","explanation_cn":"gloves 手套，成双出现，常用复数。"},{"id":"w11-wed-kb4","type":"fill","question":"腰带：b______ [填完整单词]","answer":"belt","explanation_cn":"belt 腰带；tie 是领带。"}]}]},{"day_cn":"周四","day_en":"Thursday","is_speaking_day":false,"total_duration":31,"theme_cn":"四大时态综合单选 · 四季与天气表达（Four Seasons）","modules":[{"id":"w11-thu-reading","name_cn":"阅读理解 · Four Seasons 四季小诗","type":"reading","duration":10,"passage":"Spring is here and the weather is warm. Raindrops make a rainy day in spring. Summer is hot and the sunshine makes a sunny day. Fall is cool and all the leaves are yellow. Winter is cold and cloudy, with a lot of snow. Windblown trees make a windy day in fall.","passage_cn":"春天来了，天气暖和。雨滴带来春雨绵绵的一天。夏天炎热，阳光带来晴朗的一天。秋天凉爽，所有叶子都变黄了。冬天寒冷多云，还下很多雪。被风吹动的树带来秋天有风的一天。","questions":[{"id":"w11-thu-rd1","type":"choice","question":"Which season is cool with yellow leaves?","options":["Spring","Summer","Fall","Winter"],"answer":2,"explanation_cn":"Fall（也可说 autumn）秋天；cool 凉爽，all the leaves are yellow。","qtype_cn":"单项选择"},{"id":"w11-thu-rd2","type":"choice","question":"What makes a sunny day?","options":["Sunshine","Raindrops","Cloudbank","Windblown trees"],"answer":0,"explanation_cn":"sunshine 阳光 → sunny 晴朗的；raindrops 雨滴 → rainy。","qtype_cn":"单项选择"},{"id":"w11-thu-rd3","type":"choice","question":"It's cold, it's cold. Which season is it?","options":["Spring","Summer","Fall","Winter"],"answer":3,"explanation_cn":"小诗原句 Winter's here, winter's here. It's cold, it's cold.","qtype_cn":"单项选择"},{"id":"w11-thu-rd4","type":"choice","question":"Which word means 多云的?","options":["cloudy","windy","rainy","snowy"],"answer":0,"explanation_cn":"cloud + y = cloudy 多云的；wind + y = windy 有风的，snow + y = snowy 下雪的。","qtype_cn":"单项选择"}]},{"id":"w11-thu-grammar","name_cn":"语法 · 时态与天气单选（含改错卷 6~10 题）","type":"grammar","duration":10,"questions":[{"id":"w11-thu-gr1","type":"choice","question":"— What's the weather like today? — It's ___. You'd better put on your sweater.","options":["hot","cold","sunny","rainy"],"answer":1,"explanation_cn":"You'd better put on your sweater（最好穿上毛衣）说明天冷，选 cold。","qtype_cn":"单项选择"},{"id":"w11-thu-gr2","type":"choice","question":"I usually ___ my pajamas before I go to bed.","options":["wear","wore","am wearing","will wore"],"answer":0,"explanation_cn":"usually 表示习惯，用一般现在时；主语 I 用动词原形 wear。pajamas 睡衣，也可写 pyjamas。","qtype_cn":"单项选择"},{"id":"w11-thu-gr3","type":"choice","question":"Look! It ___ outside. Please take an umbrella and wear your raincoat.","options":["rains","rained","is raining","will rain"],"answer":2,"explanation_cn":"Look! 提示动作正在发生，用现在进行时 is raining。","qtype_cn":"单项选择"},{"id":"w11-thu-gr4","type":"choice","question":"— ___ you ___ your sneakers yesterday? — No, I didn't. I wore my boots.","options":["Do; wear","Did; wear","Will; wear","Are; wearing"],"answer":1,"explanation_cn":"yesterday 和答句 No, I didn't 都提示一般过去时：Did + 动词原形。","qtype_cn":"单项选择"},{"id":"w11-thu-gr5","type":"choice","question":"There ___ a lot of snow next week. So I ___ my thick coat.","options":["will be; will wear","is; wear","was; wore","is; wore"],"answer":0,"explanation_cn":"next week 用一般将来时：There will be ... / will wear。","qtype_cn":"单项选择"},{"id":"w11-thu-gr6","type":"choice","question":"Listen! The children ___ in the rain with their boots.","options":["play","plays","are playing","played"],"answer":2,"explanation_cn":"Listen! 是现在进行时的标志词：are playing。","qtype_cn":"单项选择"}]},{"id":"w11-thu-listening","name_cn":"听力 · 四季天气对话","type":"listening","duration":5,"questions":[{"id":"w11-thu-ls1","type":"choice","question":"Listen to the dialogue. What is the weather like today?","audio_text":"Boy: What is the weather like today? Girl: It is cold and snowy, so wear your thick coat.","options":["Cold and snowy","Hot and sunny","Cool and windy","Warm and rainy"],"answer":0,"explanation_cn":"cold 冷，snowy 下雪的；snow + y 变形容词。"},{"id":"w11-thu-ls2","type":"choice","question":"Listen to the dialogue. What does Mike wear in summer?","audio_text":"Girl: What do you wear in summer? Boy: I wear shorts, sandals and a T-shirt.","options":["Shorts, sandals and a T-shirt","A thick coat and boots","Pajamas and a sweater","A uniform and a tie"],"answer":0,"explanation_cn":"summer 夏天 → hot → shorts 短裤 / sandals 凉鞋 / T-shirt T恤。"},{"id":"w11-thu-ls3","type":"choice","question":"Which picture matches the sentence you hear?","audio_text":"Raindrops make a rainy day in spring.","options":["🌧️","☀️","❄️","💨"],"answer":0,"explanation_cn":"raindrops 雨滴 → rainy 下雨的；选雨滴这张图。","picture_options":true},{"id":"w11-thu-ls4","type":"fill","question":"Listen and fill in the blank: Winter is cold and ___, with a lot of snow.","audio_text":"Winter is cold and cloudy, with a lot of snow.","answer":"cloudy","explanation_cn":"cloud + y = cloudy 多云的；四季小诗里的原句。"}]},{"id":"w11-thu-kb","name_cn":"下装 Bottoms 重点词，敲一遍（裤子 / 牛仔裤 / 短裤 / 裙子）","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w11-thu-kb1","type":"fill","question":"裤子（pants / t______）：t______ [填完整单词]","answer":"trousers","explanation_cn":"trousers 裤子，英式说法；美式说 pants，两者都要认得。"},{"id":"w11-thu-kb2","type":"fill","question":"牛仔裤：j______ [填完整单词]","answer":"jeans","explanation_cn":"jeans 牛仔裤；常以复数形式出现。"},{"id":"w11-thu-kb3","type":"fill","question":"短裤：s______ [填完整单词]","answer":"shorts","explanation_cn":"shorts 短裤；short 是「短」+ s。"},{"id":"w11-thu-kb4","type":"fill","question":"裙子：s______ [填完整单词]","answer":"skirt","explanation_cn":"skirt 裙子；dress 是连衣裙。"}]}]},{"day_cn":"周五","day_en":"Friday","is_speaking_day":false,"total_duration":46,"theme_cn":"不定代词专项：both/all · each/every · some/any · either/neither · none/no","modules":[{"id":"w11-fri-grammar","name_cn":"语法 · 不定代词改错（含练习卷 16~20 题）","type":"grammar","duration":10,"questions":[{"id":"w11-fri-gr1","type":"choice","question":"In autumn, the weather is cool, and ___ the leaves are yellow.","options":["all","both","either","neither"],"answer":0,"explanation_cn":"叶子是三者以上「全部」，用 all the leaves；both 只用于两者。","qtype_cn":"单项选择"},{"id":"w11-fri-gr2","type":"choice","question":"改错：Both of the three shirts is very beautiful.（选出正确改法）","options":["Both → All，is → are","three → two","shirts → shirt","is → was"],"answer":0,"explanation_cn":"三件衬衫是三者以上，要用 All of ... are；both 只指两者。","qtype_cn":"单项选择"},{"id":"w11-fri-gr3","type":"choice","question":"改错：I have no coats, but I have any sweaters for the cold winter.（选出正确改法）","options":["any → some","no → none","but → and","sweaters → sweater"],"answer":0,"explanation_cn":"肯定句用 some；any 一般用于疑问句和否定句。no coats = not any coats。","qtype_cn":"单项选择"},{"id":"w11-fri-gr4","type":"choice","question":"改错：Every of the two pairs of boots is wet.（选出正确改法）","options":["Every → Each","two → three","is → are","boots → boot"],"answer":0,"explanation_cn":"each 可以和 of 连用：each of the two；every 不能说 every of。","qtype_cn":"单项选择"},{"id":"w11-fri-gr5","type":"choice","question":"改错：Neither of them are thirsty, so they don't want some milk.（选出正确改法）","options":["are → is，some → any","Neither → Both","thirsty → thirstily","milk → milks"],"answer":0,"explanation_cn":"neither 作主语谓语用单数 is；否定句里 some 要改成 any。","qtype_cn":"单项选择"},{"id":"w11-fri-gr6","type":"choice","question":"___ of the four coats is clean, so I have ___ coat to wear.","options":["None; no","Neither; no","All; no","Both; any"],"answer":0,"explanation_cn":"none of + 三者以上「一个也没有」；no + 名词 = not any。neither 只用于两者。","qtype_cn":"单项选择"},{"id":"w11-fri-gr7","type":"choice","question":"___ student in my class has a uniform, and ___ of them wears it on Monday.","options":["Every; each","Both; every","All; every","Either; each"],"answer":0,"explanation_cn":"every + 单数名词「每一个」；each of them 后接单数动词 wears。","qtype_cn":"单项选择"}]},{"id":"w11-fri-listening","name_cn":"听力 · 衣物店里的 both / all / either","type":"listening","duration":5,"questions":[{"id":"w11-fri-ls1","type":"choice","question":"Listen to the dialogue. Does she want both jackets?","audio_text":"Boy: Do you want the black jacket or the red one? Girl: Either is OK. I just want something warm.","options":["No, either is OK.","Yes, she wants both.","Neither is warm.","She wants all three."],"answer":0,"explanation_cn":"either 两者中任意一个；neither 是两者都不，both 是两者都要。"},{"id":"w11-fri-ls2","type":"choice","question":"Listen to the dialogue. Is there any food in the fridge?","audio_text":"Girl: I am always hungry after school. Boy: But there is no food in the fridge.","options":["No, there is no food.","Yes, there is some food.","Yes, there is any food.","Yes, there are two cakes."],"answer":0,"explanation_cn":"no + 名词 = not any；否定含义用 no，不用 any。"},{"id":"w11-fri-ls3","type":"choice","question":"Which picture matches the sentence you hear?","audio_text":"I put on my pajamas before I go to bed.","options":["🛏️","🏊","🏫","🍽️"],"answer":0,"explanation_cn":"pajamas 睡衣，go to bed 上床睡觉；选床这张图。","picture_options":true},{"id":"w11-fri-ls4","type":"fill","question":"Listen and fill in the blank: ___ of the four coats is clean.","audio_text":"None of the four coats is clean, so I have no coat to wear.","answer":"none","explanation_cn":"none of + 三者以上「一个也没有」；no 后面直接跟名词。"}]},{"id":"w11-fri-ket_pet","name_cn":"KET/PET题型 · 不定代词单选（含练习卷 21~25 题）","type":"ket_pet","duration":10,"questions":[{"id":"w11-fri-kp1","type":"choice","question":"KET: There are many clothes on the bed, but I don't like ___ of them.","options":["all","both","any","none"],"answer":2,"explanation_cn":"否定句「一个也不喜欢」用 not ... any；not all 是「不全喜欢」，意思不同。","qtype_cn":"单项选择"},{"id":"w11-fri-kp2","type":"choice","question":"KET: Each student in my class ___ a school uniform.","options":["have","has","are having","have had"],"answer":1,"explanation_cn":"each + 单数名词作主语，谓语用第三人称单数 has。","qtype_cn":"单项选择"},{"id":"w11-fri-kp3","type":"choice","question":"KET: — Which jacket do you want, the black one or the red one? — ___ is OK.","options":["Both","Either","Neither","All"],"answer":1,"explanation_cn":"两件里随便哪一件都行用 either；both 是两件都要，neither 是两件都不要。","qtype_cn":"单项选择"},{"id":"w11-fri-kp4","type":"choice","question":"KET: I am always hungry after school, but there is ___ food in the fridge.","options":["some","any","no","none"],"answer":2,"explanation_cn":"but 表转折，说明冰箱里「没有」食物：no + 名词。none 后面不直接跟名词。","qtype_cn":"单项选择"},{"id":"w11-fri-kp5","type":"choice","question":"KET: — Would you like ___ pajamas for the night? — Yes, please. But I don't have ___ money with me.","options":["some; any","any; some","some; some","any; any"],"answer":0,"explanation_cn":"礼貌请求/邀请用 some；否定句用 any。pajamas 睡衣也可写 pyjamas。","qtype_cn":"单项选择"}]},{"id":"w11-fri-writing","name_cn":"背诵作文 · 写给 Sam 的四季穿衣信","type":"writing_template","duration":15,"title":"Dear Sam（四季穿衣小作文 · 全文背默）","requirement_cn":"先把整封信读三遍，再把 5 个词填回去，最后背诵全文。五个空全是这一周练的四季、衣物和不定代词！","keywords":["spring","jacket","boots","both","no"],"keywords_cn":["春天","夹克","靴子","两个都","没有一个"],"template":"Dear Sam, In {{1}} it is warm and I wear a light {{2}}. In winter I put on my {{3}} and thick coat. I like {{4}} summer and winter, but {{5}} season is as windy as fall. Please write and tell me your favourite clothes. Yours, Amy.","blanks":[{"id":1,"hint_cn":"春天","hint_en":"spring","answer":"spring"},{"id":2,"hint_cn":"夹克","hint_en":"jacket","answer":"jacket"},{"id":3,"hint_cn":"靴子","hint_en":"boots","answer":"boots"},{"id":4,"hint_cn":"两个都","hint_en":"both","answer":"both"},{"id":5,"hint_cn":"没有一个","hint_en":"no","answer":"no"}],"full_text":"Dear Sam, In spring it is warm and I wear a light jacket. In winter I put on my boots and thick coat. I like both summer and winter, but no season is as windy as fall. Please write and tell me your favourite clothes. Yours, Amy.","full_text_cn":"亲爱的 Sam：春天很暖和，我穿一件薄夹克。冬天我穿上靴子和厚外套。夏天和冬天我都喜欢，但没有哪个季节像秋天那样多风。请写信告诉我你最喜欢的衣服。你的，Amy。","explanation_cn":"both ... and ... 连接两个并列的季节；no season is as windy as fall 用原级 as ... as 表示比较，意思是「没有季节像秋天这么多风」。","explanation_en":"Use \"both ... and ...\" for two things together, and \"as + adjective + as\" for equal comparison."},{"id":"w11-fri-kb","name_cn":"本周重点词，敲一遍","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w11-fri-kb1","type":"fill","question":"连衣裙：d______ [填完整单词]","answer":"dress","explanation_cn":"dress 连衣裙；skirt 只是半身裙。"},{"id":"w11-fri-kb2","type":"fill","question":"领带：t______ [填完整单词]","answer":"tie","explanation_cn":"tie 领带；也可作动词「系」。"},{"id":"w11-fri-kb3","type":"fill","question":"睡衣（pajamas / p______）：p______ [填完整单词]","answer":"pyjamas","explanation_cn":"pyjamas 是英式拼写，美式写 pajamas，两个都要认得。"},{"id":"w11-fri-kb4","type":"fill","question":"泳衣：s______ [填完整单词]","answer":"swimsuit","explanation_cn":"swim 游泳 + suit 衣服 = swimsuit 泳衣。"}]}]},{"day_cn":"周六","day_en":"Saturday","is_speaking_day":true,"total_duration":51,"theme_cn":"形容词三级：原级 as…as / 比较级 -er / 最高级 -est（含练习卷 11~15 题）","modules":[{"id":"w11-sat-speaking","name_cn":"AI口语练习 · 比一比、最最最","type":"speaking","duration":30,"questions":[{"id":"w11-sat-sp1","type":"choice","sentence":"Which is heavier, the sweater or the jacket?","sentence_cn":"毛衣和夹克哪个更重？","options":["The sweater is heavier than the jacket.","The sweater is heavy than the jacket.","The sweater is more heavy than the jacket.","The sweater is heaviest than the jacket."],"answer":0,"pronunciation_tips":"heavier /ˈheviə/ 重音在第一个音节","explanation_cn":"两者比较用比较级 heavier（heavy 变 y 为 i 加 -er），后面接 than。","answer_cn_hint":"用 A is heavier than B 回答","options_cn":["毛衣比夹克重。","毛衣比夹克重（没用比较级）。","毛衣比夹克重（more heavy 错）。","毛衣比夹克重（最高级错）。"]},{"id":"w11-sat-sp2","type":"choice","sentence":"Is this T-shirt cheaper than that coat?","sentence_cn":"这件 T 恤比那件外套便宜吗？","options":["Yes, this T-shirt is much cheaper than that coat.","Yes, this T-shirt is much more cheap than that coat.","Yes, this T-shirt is cheapest than that coat.","Yes, this T-shirt is cheap than that coat."],"answer":0,"pronunciation_tips":"cheaper /ˈtʃiːpə/；much 用来加强比较级","explanation_cn":"cheap 的比较级是 cheaper，不能说 more cheap；much 可以修饰比较级。","answer_cn_hint":"用 much cheaper than 回答","options_cn":["是的，这件 T 恤便宜得多。","是的（more cheap 错）。","是的（最高级错）。","是的（原级错）。"]},{"id":"w11-sat-sp3","type":"choice","sentence":"Which book is the most interesting one?","sentence_cn":"哪本书最有趣？","options":["This book is the most interesting book I have ever read.","This book is the more interesting book I have ever read.","This book is interestinger than that one.","This book is most interesting than that one."],"answer":0,"pronunciation_tips":"interesting /ˈɪntrəstɪŋ/ 三个音节，最高级用 the most","explanation_cn":"多音节形容词最高级用 the most + 原级；ever read 提示「读过的所有书里」。","answer_cn_hint":"用 the most interesting 回答","options_cn":["这是我读过的最有趣的书。","这是更有趣的书（比较级错）。","这本比那本有趣（构词错）。","这本最有趣（缺 the / than 错）。"]},{"id":"w11-sat-sp4","type":"choice","sentence":"Is your jacket nicer than mine?","sentence_cn":"你的夹克比我的好看吗？","options":["Yes, my jacket is nicer than yours.","Yes, my jacket is more nicer than yours.","Yes, my jacket is nicest than yours.","Yes, my jacket is more nice than yours."],"answer":0,"pronunciation_tips":"nicer /ˈnaɪsə/；以 e 结尾只加 -r","explanation_cn":"nice 以不发音的 e 结尾，比较级只加 -r：nicer；不能叠加 more。","answer_cn_hint":"用 nicer than 回答","options_cn":["是的，我的夹克比你的好看。","是的（more nicer 重复比较）。","是的（最高级错）。","是的（more nice 错）。"]},{"id":"w11-sat-sp5","type":"choice","sentence":"Which hat is the cheaper of the two?","sentence_cn":"两顶帽子哪顶更便宜？","options":["This hat is the cheaper of the two.","This hat is the cheapest of the two.","This hat is cheaper of three.","This hat is the more cheap of the two."],"answer":0,"pronunciation_tips":"of the two 两者比较时，用 the + 比较级","explanation_cn":"两者之中「较…的那个」用 the + 比较级 + of the two；三者以上才用最高级。","answer_cn_hint":"用 the cheaper of the two 回答","options_cn":["这顶是两顶里较便宜的。","这顶是两顶里最便宜的（最高级错）。","这顶在三顶里较便宜（范围错）。","这顶较便宜（more cheap 错）。"]}]},{"id":"w11-sat-vocab","name_cn":"高频词汇 · 形容词原级（便宜 / 重 / 开心 / 长 / 有趣）","type":"vocabulary_game","duration":5,"words":[{"word":"cheap","phonetic":"/tʃiːp/","meaning":"便宜的","emoji":"💰","example_en":"This T-shirt is much cheaper than that coat.","example_cn":"这件 T 恤比那件外套便宜得多。","hint_cn":"花很少钱就能买回家","letters":["c","h","e","a","p"],"syllables":["cheap"],"stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["💰","💎","🏋️","📏"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["📏","💎","💰","🏋️"],"answer":2},{"type":"meaning_choice","prompt":"cheap 是什么意思？（1/2）","options":["便宜的","昂贵的","重的","长的"],"answer":0},{"type":"meaning_choice","prompt":"cheap 是什么意思？（2/2）","options":["重的","长的","便宜的","昂贵的"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: c__ap","answer":"he"}]},{"word":"heavy","phonetic":"/ˈhevi/","meaning":"重的","emoji":"🏋️","example_en":"Which is heavier, the sweater or the jacket?","example_cn":"毛衣和夹克哪个更重？","hint_cn":"抱起来费劲、秤上数字大","letters":["h","e","a","v","y"],"syllables":["heavy"],"stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🏋️","🪶","💰","📏"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["📏","🪶","🏋️","💰"],"answer":2},{"type":"meaning_choice","prompt":"heavy 是什么意思？（1/2）","options":["重的","轻的","便宜的","短的"],"answer":0},{"type":"meaning_choice","prompt":"heavy 是什么意思？（2/2）","options":["便宜的","短的","重的","轻的"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: h__vy","answer":"ea"}]},{"word":"happy","phonetic":"/ˈhæpi/","meaning":"开心的","emoji":"😊","example_en":"She is the happiest girl in our class.","example_cn":"她是我们班最开心的女孩。","hint_cn":"嘴角往上扬、心里美滋滋","letters":["h","a","p","p","y"],"syllables":["happy"],"stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["😊","😢","😠","😴"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["😴","😢","😊","😠"],"answer":2},{"type":"meaning_choice","prompt":"happy 是什么意思？（1/2）","options":["开心的","伤心的","生气的","累的"],"answer":0},{"type":"meaning_choice","prompt":"happy 是什么意思？（2/2）","options":["生气的","累的","开心的","伤心的"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: h__py","answer":"ap"}]},{"word":"long","phonetic":"/lɒŋ/","meaning":"长的","emoji":"📏","example_en":"The Nile is the longest river in the world.","example_cn":"尼罗河是世界上最长的河。","hint_cn":"从这头量到那头，数字很大","letters":["l","o","n","g"],"syllables":["long"],"stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["📏","📐","📈","🔲"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🔲","📐","📏","📈"],"answer":2},{"type":"meaning_choice","prompt":"long 是什么意思？（1/2）","options":["长的","短的","高的","宽的"],"answer":0},{"type":"meaning_choice","prompt":"long 是什么意思？（2/2）","options":["高的","宽的","长的","短的"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: l__g","answer":"on"}]},{"word":"interesting","phonetic":"/ˈɪntrəstɪŋ/","meaning":"有趣的","emoji":"📖","example_en":"This is the most interesting book I have ever read.","example_cn":"这是我读过的最有趣的书。","hint_cn":"一看就舍不得放下、还想再看","letters":["i","n","t","e","r","e","s","t","i","n","g"],"syllables":["interesting"],"stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["📖","😴","🧩","✅"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["✅","😴","📖","🧩"],"answer":2},{"type":"meaning_choice","prompt":"interesting 是什么意思？（1/2）","options":["有趣的","无聊的","困难的","容易的"],"answer":0},{"type":"meaning_choice","prompt":"interesting 是什么意思？（2/2）","options":["困难的","容易的","有趣的","无聊的"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: int__esting","answer":"er"}]}]},{"id":"w11-sat-reading","name_cn":"阅读理解 · 衣柜里比一比","type":"reading","duration":10,"passage":"This red T-shirt is cheaper than that blue coat. The wool sweater is heavier than the thin jacket. My new boots are nicer than my old sneakers. Winter is the coldest season of the four. Spring is warmer than winter, but cooler than summer. This is the most interesting book I have ever read.","passage_cn":"这件红 T 恤比那件蓝外套便宜。羊毛毛衣比薄夹克重。我的新靴子比旧运动鞋好看。冬天是四季里最冷的。春天比冬天暖，但比夏天凉。这是我读过的最有趣的书。","questions":[{"id":"w11-sat-rd1","type":"choice","question":"Which is cheaper?","options":["The blue coat","The red T-shirt","The wool sweater","The new boots"],"answer":1,"explanation_cn":"第一句 This red T-shirt is cheaper than that blue coat.","qtype_cn":"单项选择"},{"id":"w11-sat-rd2","type":"choice","question":"Which sentence uses the superlative?","options":["This red T-shirt is cheaper than that blue coat.","The wool sweater is heavier than the thin jacket.","Winter is the coldest season of the four.","Spring is warmer than winter."],"answer":2,"explanation_cn":"the coldest 是最高级；of the four 表示三者以上范围。","qtype_cn":"单项选择"},{"id":"w11-sat-rd3","type":"choice","question":"How is spring compared with summer?","options":["Spring is hotter than summer.","Spring is cooler than summer.","Spring is as hot as summer.","Spring is the hottest."],"answer":1,"explanation_cn":"原文 Spring is warmer than winter, but cooler than summer.","qtype_cn":"单项选择"},{"id":"w11-sat-rd4","type":"choice","question":"Which word is the comparative of heavy?","options":["heavy","heavier","heaviest","more heavy"],"answer":1,"explanation_cn":"heavy 变 y 为 i 加 -er → heavier；最高级 heaviest。","qtype_cn":"单项选择"}]},{"id":"w11-sat-kb","name_cn":"今天学的词形，敲一遍","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w11-sat-kb1","type":"fill","question":"cheap 的比较级：c______ [填完整单词]","answer":"cheaper","explanation_cn":"cheap → cheaper → cheapest；不能说 more cheap。"},{"id":"w11-sat-kb2","type":"fill","question":"heavy 的最高级：h______ [填完整单词]","answer":"heaviest","explanation_cn":"heavy 变 y 为 i：heavier / heaviest。"},{"id":"w11-sat-kb3","type":"fill","question":"good 的比较级：b______ [填完整单词]","answer":"better","explanation_cn":"good / well → better → best，是不规则变化。"},{"id":"w11-sat-kb4","type":"fill","question":"bad 的最高级：w______ [填完整单词]","answer":"worst","explanation_cn":"bad → worse → worst；many / much → more → most，little → less → least。"}]}]},{"day_cn":"周日","day_en":"Sunday","is_speaking_day":false,"total_duration":21,"theme_cn":"四季与天气表达 · 全周知识点综合复习（完形填空）","modules":[{"id":"w11-sun-vocab","name_cn":"高频词汇 · Four Seasons 四季与天气","type":"vocabulary_game","duration":5,"words":[{"word":"spring","phonetic":"/sprɪŋ/","meaning":"春天","emoji":"🌱","example_en":"Spring's here, spring's here. It's warm.","example_cn":"春天来了，春天来了，天气暖和。","hint_cn":"花开树发芽、变暖的那个季节","letters":["s","p","r","i","n","g"],"syllables":["spring"],"stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🌱","☀️","🍂","❄️"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["❄️","☀️","🌱","🍂"],"answer":2},{"type":"meaning_choice","prompt":"spring 是什么意思？（1/2）","options":["春天","夏天","秋天","冬天"],"answer":0},{"type":"meaning_choice","prompt":"spring 是什么意思？（2/2）","options":["秋天","冬天","春天","夏天"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: sp__ng","answer":"ri"}]},{"word":"summer","phonetic":"/ˈsʌmə(r)/","meaning":"夏天","emoji":"☀️","example_en":"Summer's here. Sunshine makes a sunny day.","example_cn":"夏天来了，阳光带来晴朗的一天。","hint_cn":"最热、能游泳、太阳最大的季节","letters":["s","u","m","m","e","r"],"syllables":["summer"],"stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["☀️","🌱","❄️","🍂"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🍂","🌱","☀️","❄️"],"answer":2},{"type":"meaning_choice","prompt":"summer 是什么意思？（1/2）","options":["夏天","春天","冬天","秋天"],"answer":0},{"type":"meaning_choice","prompt":"summer 是什么意思？（2/2）","options":["冬天","秋天","夏天","春天"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: su__er","answer":"mm"}]},{"word":"autumn","phonetic":"/ˈɔːtəm/","meaning":"秋天（美式 fall）","emoji":"🍂","example_en":"Fall's here, fall's here. It's cool.","example_cn":"秋天来了，秋天来了，天气凉爽。","hint_cn":"树叶变黄落下、果子熟了的季节","letters":["a","u","t","u","m","n"],"syllables":["autumn"],"stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🍂","🌱","☀️","❄️"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["❄️","🌱","🍂","☀️"],"answer":2},{"type":"meaning_choice","prompt":"autumn 是什么意思？（1/2）","options":["秋天（美式 fall）","春天","夏天","冬天"],"answer":0},{"type":"meaning_choice","prompt":"autumn 是什么意思？（2/2）","options":["夏天","冬天","秋天（美式 fall）","春天"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: au__mn","answer":"tu"}]},{"word":"winter","phonetic":"/ˈwɪntə(r)/","meaning":"冬天","emoji":"❄️","example_en":"Winter's here. Cloudbank makes a cloudy day.","example_cn":"冬天来了，云层带来多云的一天。","hint_cn":"会下雪、要穿厚衣的那个季节","letters":["w","i","n","t","e","r"],"syllables":["winter"],"stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["❄️","🌱","☀️","🍂"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🍂","🌱","❄️","☀️"],"answer":2},{"type":"meaning_choice","prompt":"winter 是什么意思？（1/2）","options":["冬天","春天","夏天","秋天"],"answer":0},{"type":"meaning_choice","prompt":"winter 是什么意思？（2/2）","options":["夏天","秋天","冬天","春天"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: wi__er","answer":"nt"}]},{"word":"weather","phonetic":"/ˈweðə(r)/","meaning":"天气","emoji":"🌤️","example_en":"What's the weather like today? It's snowy.","example_cn":"今天天气怎么样？下雪了。","hint_cn":"出门前看一眼：晴、雨、还是刮风","letters":["w","e","a","t","h","e","r"],"syllables":["weather"],"stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🌤️","📅","🌡️","💨"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["💨","📅","🌤️","🌡️"],"answer":2},{"type":"meaning_choice","prompt":"weather 是什么意思？（1/2）","options":["天气","季节","温度","风"],"answer":0},{"type":"meaning_choice","prompt":"weather 是什么意思？（2/2）","options":["温度","风","天气","季节"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: we__her","answer":"at"}]}]},{"id":"w11-sun-cloze","name_cn":"完形填空 · 旧衣交换日里的比较级与不定代词","type":"cloze","duration":10,"passage":"Last Sunday we had a clothes swap at school. This T-shirt is much 1___ than that coat. Which is 2___, the sweater or the jacket? The book is the 3___ book I have ever read. My jacket is 4___ than yours. This hat is the 5___ of the two. 6___ of the four coats is clean, so I have no coat to wear.","passage_cn":"上周日我们在学校办了一场旧衣交换活动。这件 T 恤比那件外套便宜得多。毛衣和夹克，哪一件更重？这是我读过的最有趣的一本书。我的夹克比你的好看。这顶帽子是两顶里较便宜的。四件外套没有一件是干净的，所以我没外套可穿了。","questions":[{"id":"w11-sun-cl1","type":"choice","question":"1___","options":["cheaper","more cheap","cheapest","cheap"],"answer":0,"explanation_cn":"much + 比较级；cheap 的比较级是 cheaper，后面有 than。","qtype_cn":"完形填空 · 比较级"},{"id":"w11-sun-cl2","type":"choice","question":"2___","options":["heavy","heavier","heaviest","more heavy"],"answer":1,"explanation_cn":"两者比较用比较级 heavier；heavy 变 y 为 i 加 -er。","qtype_cn":"完形填空 · 比较级"},{"id":"w11-sun-cl3","type":"choice","question":"3___","options":["more interesting","most interesting","interesting","interestinger"],"answer":1,"explanation_cn":"the + 最高级，多音节用 the most interesting；ever read 提示范围。","qtype_cn":"完形填空 · 最高级"},{"id":"w11-sun-cl4","type":"choice","question":"4___","options":["more nicer","nicer","nicest","more nice"],"answer":1,"explanation_cn":"nice 以 e 结尾只加 -r：nicer；不能再叠 more。","qtype_cn":"完形填空 · 比较级"},{"id":"w11-sun-cl5","type":"choice","question":"5___","options":["cheapest","cheaper","cheap","more cheap"],"answer":1,"explanation_cn":"of the two 两者之中用 the + 比较级：the cheaper。","qtype_cn":"完形填空 · 两者比较"},{"id":"w11-sun-cl6","type":"choice","question":"6___","options":["None","No","Neither","Both"],"answer":0,"explanation_cn":"none of + 四件（三者以上）「一件也没有」；no 后面直接跟名词。","qtype_cn":"完形填空 · none / no"}]},{"id":"w11-sun-kb","name_cn":"本周天气词，敲一遍","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w11-sun-kb1","type":"fill","question":"下雨的：r______ [填完整单词]","answer":"rainy","explanation_cn":"rain 雨 + y = rainy；raindrops 雨滴。"},{"id":"w11-sun-kb2","type":"fill","question":"晴朗的：s______ [填完整单词]","answer":"sunny","explanation_cn":"sunshine 阳光 → sunny；注意双写 n。"},{"id":"w11-sun-kb3","type":"fill","question":"有风的：w______ [填完整单词]","answer":"windy","explanation_cn":"wind 风 + y = windy；windblown 被风吹的。"},{"id":"w11-sun-kb4","type":"fill","question":"多云的：c______ [填完整单词]","answer":"cloudy","explanation_cn":"cloud 云 + y = cloudy；cloudbank 云层。"},{"id":"w11-sun-kb5","type":"fill","question":"下雪的：s______ [填完整单词]","answer":"snowy","explanation_cn":"snow 雪 + y = snowy；It is snowy yesterday 要改成 was。"}]}]}];
const WEEK12 = [{"day_cn":"周一","day_en":"Monday","is_speaking_day":true,"total_duration":57,"theme_cn":"衣物词汇 + 丑小鸭（上）阅读 + 看图写话起步","modules":[{"id":"w12-mon-wd","name_cn":"作文跟读 · 看图写话天天练","type":"writing_drill","duration":6,"title":"第 1 天 · 进服装店","focus_cn":"先记两句开头：Tessa 进店想买裙子，Tom 进店想买毛衣。看中文把空里的词填成英文，再跟读。","full_text":"Tessa goes into a clothes shop because she wants to buy a dress. Tom goes into a clothes shop because he wants to buy a new sweater.","cn_list":["Tessa 走进一家服装店，因为她想买一条裙子。","Tom 走进一家服装店，因为他想买一件新毛衣。"],"blank_list":["dress","sweater"],"blank_cn_list":["裙子","毛衣"],"full_text_cn":"Tessa 走进一家服装店，因为她想买一条裙子。Tom 走进一家服装店，因为他想买一件新毛衣。","pass_score":60},{"id":"w12-mon-speaking","name_cn":"AI口语练习","type":"speaking","duration":30,"questions":[{"id":"w12-mon-sp1","type":"choice","sentence":"What are you wearing today?","sentence_cn":"你今天穿着什么？","options":["I am wearing a sweater and jeans.","I am eating a cake.","I am reading a book.","I am sleeping."],"answer":0,"pronunciation_tips":"wearing 的 wear 读 /weə(r)/，sweater 的 swea 读 /ˈswet/","explanation_cn":"问穿着，要用 be wearing 回答衣物。A 说穿毛衣和牛仔裤，正确。","answer_cn_hint":"用 I am wearing… 说出你穿的衣服。","options_cn":["我穿着毛衣和牛仔裤。","我在吃蛋糕。","我在读书。","我在睡觉。"]},{"id":"w12-mon-sp2","type":"choice","sentence":"Which do you wear on your feet?","sentence_cn":"你脚上穿什么？","options":["A hat","Boots","A belt","A watch"],"answer":1,"pronunciation_tips":"boots 里 oo 读长音 /uː/","explanation_cn":"问脚上穿的，boots 靴子穿在脚上，选 B。","answer_cn_hint":"说出穿在脚上的衣物。","options_cn":["帽子","靴子","腰带","手表"]},{"id":"w12-mon-sp3","type":"choice","sentence":"Is this dress cheap or expensive?","sentence_cn":"这条裙子便宜还是贵？","options":["It is very cheap.","It is a dog.","It is Monday.","It is rainy."],"answer":0,"pronunciation_tips":"cheap 里 ch 读 /tʃ/，ea 读长音 /iː/","explanation_cn":"问便宜还是贵，要回答价格高低，选 A。","answer_cn_hint":"用 It is cheap / expensive 回答。","options_cn":["它很便宜。","它是一只狗。","今天是周一。","今天下雨。"]},{"id":"w12-mon-sp4","type":"choice","sentence":"What does Tessa want to buy?","sentence_cn":"Tessa 想买什么？","options":["A book","A dress","A football","A pen"],"answer":1,"pronunciation_tips":"dress 的 dr 连读 /dres/","explanation_cn":"教材故事里 Tessa 想买一条裙子 dress，选 B。","answer_cn_hint":"回答她想买的衣物。","options_cn":["一本书","一条裙子","一个足球","一支笔"]},{"id":"w12-mon-sp5","type":"choice","sentence":"Do you like your new jacket?","sentence_cn":"你喜欢你的新夹克吗？","options":["Yes, I do. It is nice.","No, it is a cat.","Yes, it is Tuesday.","I am ten."],"answer":0,"pronunciation_tips":"jacket 的 ja 读 /ˈdʒæ/","explanation_cn":"问喜不喜欢，用 Yes, I do 回答并评价，选 A。","answer_cn_hint":"用 Yes, I do / No, I don't 回答。","options_cn":["喜欢，它很好看。","不，它是一只猫。","是的，今天是周二。","我十岁。"]}]},{"id":"w12-mon-vocab","name_cn":"高频词汇","type":"vocabulary_game","duration":5,"words":[{"word":"sweater","phonetic":"/ˈswetə(r)/","meaning":"毛衣","emoji":"🧶","example_en":"She wears a warm sweater in winter.","example_cn":"她冬天穿一件暖和的毛衣。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🧶","👗","👟","👢"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["👗","🧶","👟","🧥"],"answer":1},{"type":"meaning_choice","prompt":"sweater 是什么意思？（1/2）","options":["毛衣","连衣裙","靴子","夹克"],"answer":0},{"type":"meaning_choice","prompt":"sweater 是什么意思？（2/2）","options":["运动鞋","毛衣","靴子","夹克"],"answer":1},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: sw__ter","answer":"ea"}],"letters":["s","w","e","a","t","e","r"],"syllables":["sweat","er"],"hint_cn":"穿在身上保暖的针织上衣"},{"word":"boots","phonetic":"/buːts/","meaning":"靴子","emoji":"👢","example_en":"He puts on his black boots.","example_cn":"他穿上他的黑靴子。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🧶","🧥","👗","👢"],"answer":3},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🧶","👟","👗","👢"],"answer":3},{"type":"meaning_choice","prompt":"boots 是什么意思？（1/2）","options":["毛衣","靴子","运动鞋","夹克"],"answer":1},{"type":"meaning_choice","prompt":"boots 是什么意思？（2/2）","options":["连衣裙","靴子","夹克","毛衣"],"answer":1},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: b__ts","answer":"oo"}],"letters":["b","o","o","t","s"],"syllables":["boots"],"hint_cn":"盖住脚踝的鞋"},{"word":"dress","phonetic":"/dres/","meaning":"连衣裙","emoji":"👗","example_en":"Tessa wants to buy a new dress.","example_cn":"Tessa 想买一条新裙子。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🧶","👗","🧥","👢"],"answer":1},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🧥","👟","👢","👗"],"answer":3},{"type":"meaning_choice","prompt":"dress 是什么意思？（1/2）","options":["连衣裙","靴子","毛衣","运动鞋"],"answer":0},{"type":"meaning_choice","prompt":"dress 是什么意思？（2/2）","options":["夹克","连衣裙","毛衣","运动鞋"],"answer":1},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: d__ss","answer":"re"}],"letters":["d","r","e","s","s"],"syllables":["dress"],"hint_cn":"一件式的女装"},{"word":"jacket","phonetic":"/ˈdʒækɪt/","meaning":"夹克","emoji":"🧥","example_en":"The boy has a dark jacket.","example_cn":"男孩有一件深色夹克。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["👢","👟","🧥","👗"],"answer":2},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["👢","🧥","👗","🧶"],"answer":1},{"type":"meaning_choice","prompt":"jacket 是什么意思？（1/2）","options":["连衣裙","夹克","毛衣","运动鞋"],"answer":1},{"type":"meaning_choice","prompt":"jacket 是什么意思？（2/2）","options":["连衣裙","夹克","运动鞋","靴子"],"answer":1},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: ja__et","answer":"ck"}],"letters":["j","a","c","k","e","t"],"syllables":["jack","et"],"hint_cn":"短上衣，前面有扣子"},{"word":"trainers","phonetic":"/ˈtreɪnəz/","meaning":"运动鞋","emoji":"👟","example_en":"She runs in her white trainers.","example_cn":"她穿着白色运动鞋跑步。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["👗","🧶","👟","🧥"],"answer":2},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🧶","🧥","👟","👗"],"answer":2},{"type":"meaning_choice","prompt":"trainers 是什么意思？（1/2）","options":["靴子","运动鞋","毛衣","夹克"],"answer":1},{"type":"meaning_choice","prompt":"trainers 是什么意思？（2/2）","options":["靴子","夹克","连衣裙","运动鞋"],"answer":3},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: tra__ers","answer":"in"}],"letters":["t","r","a","i","n","e","r","s"],"syllables":["train","ers"],"hint_cn":"跑步穿的软底鞋"}]},{"id":"w12-mon-reading","name_cn":"阅读理解 · 丑小鸭（上）","type":"reading","duration":10,"passage":"Once upon a time, a mother duck had six little ducklings. Five were small and yellow, but the last one was big and grey. The other ducklings called him an ugly duckling and were not kind to him. Mother Duck told them to be nice, saying he was still one of them. The ugly duckling swam very well in the river. But the other ducklings still laughed at him and drove him away.","passage_cn":"从前，一只鸭妈妈有六只小鸭子。五只又小又黄，但最后一只却很大、是灰色的。其它小鸭叫他丑小鸭，对他很不友善。鸭妈妈叫他们要友好，说他仍然是他们中的一员。丑小鸭在河里游得很好。但其它小鸭还是嘲笑他，把他赶走。","questions":[{"id":"w12-mon-rd1","type":"choice","question":"How many ducklings did the mother duck have?","options":["Five","Six","Seven","Four"],"answer":1,"explanation_cn":"第一句 had six little ducklings，鸭妈妈有六只小鸭，选 B。","explanation_en":"She had six ducklings.","qtype_cn":"细节定位"},{"id":"w12-mon-rd2","type":"choice","question":"What colour was the last duckling?","options":["Yellow","White","Grey","Black"],"answer":2,"explanation_cn":"第二句 big and grey，最后一只是灰色的，选 C。","explanation_en":"The last one was big and grey.","qtype_cn":"细节定位"},{"id":"w12-mon-rd3","type":"choice","question":"What could the ugly duckling do very well?","options":["Swim","Run","Fly","Sing"],"answer":0,"explanation_cn":"第五句 swam very well in the river，它游泳很好，选 A。","explanation_en":"He swam very well in the river.","qtype_cn":"细节定位"}]},{"id":"w12-mon-kb","name_cn":"衣物词，敲一遍","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w12-mon-kb1","type":"fill","question":"毛衣：______ [填完整单词]","answer":"sweater","explanation_cn":"sweat + er；ea 读 /e/。"},{"id":"w12-mon-kb2","type":"fill","question":"裙子：____ [填完整单词]","answer":"dress","explanation_cn":"dr + ess；e 读短音 /e/。"},{"id":"w12-mon-kb3","type":"fill","question":"靴子：____ [填完整单词]","answer":"boots","explanation_cn":"boot + s；oo 读长音 /uː/。"}]}]},{"day_cn":"周二","day_en":"Tuesday","is_speaking_day":false,"total_duration":37,"theme_cn":"深中通道阅读 + 形容词比较级变法 + 听力 + 拼写","modules":[{"id":"w12-tue-wd","name_cn":"作文跟读 · 看图写话天天练","type":"writing_drill","duration":6,"title":"第 2 天 · 找到喜欢的","focus_cn":"继续两句：找到喜欢的那件，并看看价格。注意 finds 和 price。","full_text":"She finds a beautiful dress and she looks at the price. He finds a nice one that he likes.","cn_list":["她找到一条漂亮的裙子，并看了看价格。","他找到一件他喜欢的、好看的。"],"blank_list":["price","nice"],"blank_cn_list":["价格","好看的"],"full_text_cn":"她找到一条漂亮的裙子，并看了看价格。他找到一件他喜欢的、好看的。","pass_score":60},{"id":"w12-tue-reading","name_cn":"阅读理解 · 海上的大桥与隧道","type":"reading","duration":10,"passage":"The Shenzhen-Zhongshan Link is a new wonder in Guangdong. It is a long road that crosses the sea, with a big bridge and an undersea tunnel. People started to build it many years ago and finished it in 2024. Before the link opened, a car had to drive around the sea for hours. Now people can drive from Shenzhen to Zhongshan in only about thirty minutes. Families on both sides can visit each other more easily.","passage_cn":"深中通道是广东的一项新奇迹。它是一条跨海的长路，由一座大桥和一条海底隧道组成。人们很多年前就开始修建，2024 年建成。开通前，汽车要绕海开好几个小时。现在从深圳开车到中山只要大约三十分钟。两岸的家人可以更方便地互相拜访。","questions":[{"id":"w12-tue-rd1","type":"choice","question":"What does the Shenzhen-Zhongshan Link include?","options":["Only a long bridge","A big bridge and an undersea tunnel","A big tunnel under a mountain","A train station"],"answer":1,"explanation_cn":"第二句 with a big bridge and an undersea tunnel，选 B。","explanation_en":"It includes a bridge and an undersea tunnel.","qtype_cn":"细节定位"},{"id":"w12-tue-rd2","type":"choice","question":"When did people finish the link?","options":["In 2004","In 2014","In 2024","In 1994"],"answer":2,"explanation_cn":"第三句 finished it in 2024，选 C。","explanation_en":"They finished it in 2024.","qtype_cn":"数字细节"},{"id":"w12-tue-rd3","type":"choice","question":"How long does the drive take now?","options":["About thirty minutes","About two hours","About three hours","About ten hours"],"answer":0,"explanation_cn":"第五句 only about thirty minutes，选 A。","explanation_en":"It takes about thirty minutes now.","qtype_cn":"细节定位"}]},{"id":"w12-tue-grammar","name_cn":"语法 · 形容词比较级的变法","type":"grammar","duration":10,"questions":[{"id":"w12-tue-gr1","type":"choice","question":"This sweater is ___ than that one. (cheap)","options":["cheaper","cheap","cheapest","more cheap"],"answer":0,"explanation_cn":"两者比较用比较级；cheap 是单音节词，直接加 -er 变 cheaper。方法：单音节加 er。"},{"id":"w12-tue-gr2","type":"choice","question":"The blue dress is ___ than the red one. (large)","options":["large","larger","largest","more larger"],"answer":1,"explanation_cn":"large 以不发音的 e 结尾，比较级只加 -r 变 larger。方法：e 结尾加 r。"},{"id":"w12-tue-gr3","type":"choice","question":"Tom is ___ than his brother. (thin)","options":["thinnest","thin","thinner","more thin"],"answer":2,"explanation_cn":"thin 是重读闭音节、末尾一个辅音，双写 n 再加 -er 变 thinner。方法：双写末尾字母加 er。"},{"id":"w12-tue-gr4","type":"choice","question":"She is ___ than me. (happy)","options":["happy","happiest","more happy","happier"],"answer":3,"explanation_cn":"happy 以辅音+y 结尾，把 y 变 i 再加 -er 变 happier。方法：辅音+y，变 y 为 i 加 er。"},{"id":"w12-tue-gr5","type":"choice","question":"This story is ___ than that one. (beautiful)","options":["more beautiful","beautiful","beautifuler","most beautiful"],"answer":0,"explanation_cn":"beautiful 是多音节词，比较级前面加 more 变 more beautiful。方法：长词加 more。"},{"id":"w12-tue-gr6","type":"choice","question":"You are ___ at English than before. (good)","options":["good","gooder","best","better"],"answer":3,"explanation_cn":"good 的比较级是不规则变化 better，不能加 er。方法：good → better 要背。"}]},{"id":"w12-tue-listening","name_cn":"听力 · 购物对话","type":"listening","duration":5,"questions":[{"id":"w12-tue-ls1","type":"choice","question":"Listen to the dialogue. How long does the drive take now?","audio_text":"Boy: Mum, how long does it take to drive to Zhongshan now? Woman: Only about thirty minutes, dear. Before the link opened, it took more than two hours! Boy: That's so fast, like a rocket!","options":["About two hours","About thirty minutes","About three hours","About ten minutes"],"answer":1,"explanation_cn":"妈妈说 Only about thirty minutes，现在开车只要大约三十分钟。"},{"id":"w12-tue-ls2","type":"choice","question":"Listen to the dialogue. What did the girl see under the sea?","audio_text":"Girl: Dad, our car is going under the sea! Dad: Yes, we are in the undersea tunnel now. Look at the lights on the wall. Girl: Wow, I can see fish swimming outside the glass!","options":["A big mountain","A long train","An undersea tunnel","A tall tower"],"answer":2,"explanation_cn":"爸爸说 we are in the undersea tunnel，他们在海底隧道里。"},{"id":"w12-tue-ls3","type":"choice","question":"Which picture matches the sentence you hear?","audio_text":"A long bridge carries many cars across the blue sea.","options":["🌉","🚂","🏔️","🌳"],"picture_options":true,"answer":0,"explanation_cn":"句子说长桥载着许多汽车跨过海，所以选大桥 🌉。"},{"id":"w12-tue-ls4","type":"fill","question":"Listen and fill in the blank: Now people can drive from Shenzhen to Zhongshan in about thirty ___.","audio_text":"Now people can drive from Shenzhen to Zhongshan in about thirty minutes.","answer":"minutes","explanation_cn":"听到 in about thirty minutes，空里填 minutes。"}]},{"id":"w12-tue-kb","name_cn":"比较级词，敲一遍","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w12-tue-kb1","type":"fill","question":"更便宜的：______ [填完整单词]","answer":"cheaper","explanation_cn":"cheap + er。"},{"id":"w12-tue-kb2","type":"fill","question":"更大的：_____ [填完整单词]","answer":"larger","explanation_cn":"large 加 r 变 larger。"},{"id":"w12-tue-kb3","type":"fill","question":"更瘦的：______ [填完整单词]","answer":"thinner","explanation_cn":"thin 双写 n 加 er。"}]}]},{"day_cn":"周三","day_en":"Wednesday","is_speaking_day":true,"total_duration":57,"theme_cn":"商店词汇 + 丑小鸭（下）阅读 + 看图写话","modules":[{"id":"w12-wed-wd","name_cn":"作文跟读 · 看图写话天天练","type":"writing_drill","duration":6,"title":"第 3 天 · 看价格","focus_cn":"记两句：裙子只要十英镑，很便宜。注意 only 和 cheap。","full_text":"It's only ten pounds. It's very cheap, so she's happy.","cn_list":["只要十英镑。","它很便宜，所以她很开心。"],"blank_list":["only","cheap"],"blank_cn_list":["仅仅；只要","便宜的"],"full_text_cn":"只要十英镑。它很便宜，所以她很开心。","pass_score":60},{"id":"w12-wed-speaking","name_cn":"AI口语练习","type":"speaking","duration":30,"questions":[{"id":"w12-wed-sp1","type":"choice","sentence":"Where can you buy a story book?","sentence_cn":"你在哪里能买到故事书？","options":["In a bookshop","In a chemist","In a market","On a bridge"],"answer":0,"pronunciation_tips":"bookshop 重音在 book，shop 读 /ʃɒp/","explanation_cn":"问买故事书的地方，书店 bookshop，选 A。","answer_cn_hint":"说出买书的地方。","options_cn":["在书店","在药店","在市场","在桥上"]},{"id":"w12-wed-sp2","type":"choice","sentence":"What can you buy at the chemist?","sentence_cn":"你在药店能买什么？","options":["Medicine","Boots","Rice","A dress"],"answer":0,"pronunciation_tips":"chemist 的 ch 读 /k/","explanation_cn":"药店卖药 medicine，选 A。","answer_cn_hint":"说出药店里买的东西。","options_cn":["药","靴子","米饭","裙子"]},{"id":"w12-wed-sp3","type":"choice","sentence":"Is the market often outside?","sentence_cn":"市场常常在室外吗？","options":["Yes, it is.","No, it is a book.","Yes, it is Monday.","It is grey."],"answer":0,"pronunciation_tips":"outside 读 /ˌaʊtˈsaɪd/","explanation_cn":"教材说市场常常在室外，用 Yes, it is 回答，选 A。","answer_cn_hint":"用 Yes, it is / No, it isn't 回答。","options_cn":["是的。","不，它是一本书。","是的，今天周一。","它是灰色的。"]},{"id":"w12-wed-sp4","type":"choice","sentence":"Which shop sells rings and necklaces?","sentence_cn":"哪家店卖戒指和项链？","options":["The jewellery shop","The bookshop","The chemist","The market"],"answer":0,"pronunciation_tips":"jewellery 读 /ˈdʒuːəlri/","explanation_cn":"戒指项链在珠宝店 jewellery shop 卖，选 A。","answer_cn_hint":"说出卖首饰的店。","options_cn":["珠宝店","书店","药店","市场"]},{"id":"w12-wed-sp5","type":"choice","sentence":"Where does Tessa pay for the dress?","sentence_cn":"Tessa 在哪里为裙子付钱？","options":["At the desk","In the river","Under the tree","At home"],"answer":0,"pronunciation_tips":"desk 的 e 读短音 /e/","explanation_cn":"教材故事里她去柜台 the desk 付钱，选 A。","answer_cn_hint":"说出付钱的地方。","options_cn":["在柜台","在河里","在树下","在家里"]}]},{"id":"w12-wed-vocab","name_cn":"高频词汇","type":"vocabulary_game","duration":5,"words":[{"word":"supermarket","phonetic":"/ˈsuːpəmɑːkɪt/","meaning":"超市","emoji":"🏬","example_en":"We buy food in the supermarket.","example_cn":"我们在超市买食物。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🏬","📚","🏪","💍"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["💊","🏪","📚","🏬"],"answer":3},{"type":"meaning_choice","prompt":"supermarket 是什么意思？（1/2）","options":["市场","药店","珠宝","超市"],"answer":3},{"type":"meaning_choice","prompt":"supermarket 是什么意思？（2/2）","options":["超市","药店","书店","珠宝"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: supe__arket","answer":"rm"}],"letters":["s","u","p","e","r","m","a","r","k","e","t"],"syllables":["super","market"],"hint_cn":"买食品和日用品的大商店"},{"word":"bookshop","phonetic":"/ˈbʊkʃɒp/","meaning":"书店","emoji":"📚","example_en":"She buys a story book in the bookshop.","example_cn":"她在书店买一本故事书。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["📚","🏬","💊","💍"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["💍","📚","🏬","💊"],"answer":1},{"type":"meaning_choice","prompt":"bookshop 是什么意思？（1/2）","options":["珠宝","书店","超市","市场"],"answer":1},{"type":"meaning_choice","prompt":"bookshop 是什么意思？（2/2）","options":["书店","药店","市场","珠宝"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: boo__hop","answer":"ks"}],"letters":["b","o","o","k","s","h","o","p"],"syllables":["book","shop"],"hint_cn":"卖书的地方"},{"word":"chemist","phonetic":"/ˈkemɪst/","meaning":"药店","emoji":"💊","example_en":"We get medicine at the chemist.","example_cn":"我们在药店买药。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🏪","🏬","💊","💍"],"answer":2},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["💍","💊","🏪","📚"],"answer":1},{"type":"meaning_choice","prompt":"chemist 是什么意思？（1/2）","options":["珠宝","市场","药店","超市"],"answer":2},{"type":"meaning_choice","prompt":"chemist 是什么意思？（2/2）","options":["珠宝","药店","超市","书店"],"answer":1},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: ch__ist","answer":"em"}],"letters":["c","h","e","m","i","s","t"],"syllables":["chem","ist"],"hint_cn":"卖药的地方"},{"word":"jewellery","phonetic":"/ˈdʒuːəlri/","meaning":"珠宝","emoji":"💍","example_en":"You can buy a ring in the jewellery shop.","example_cn":"你可以在珠宝店买戒指。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["💊","📚","💍","🏪"],"answer":2},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["💊","💍","🏬","📚"],"answer":1},{"type":"meaning_choice","prompt":"jewellery 是什么意思？（1/2）","options":["珠宝","市场","书店","药店"],"answer":0},{"type":"meaning_choice","prompt":"jewellery 是什么意思？（2/2）","options":["药店","超市","珠宝","书店"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: jew__lery","answer":"el"}],"letters":["j","e","w","e","l","l","e","r","y"],"syllables":["jew","el","lery"],"hint_cn":"戒指项链等饰品"},{"word":"market","phonetic":"/ˈmɑːkɪt/","meaning":"市场","emoji":"🏪","example_en":"The market is often outside.","example_cn":"市场常常在室外。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["💊","🏪","📚","🏬"],"answer":1},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["📚","💍","🏬","🏪"],"answer":3},{"type":"meaning_choice","prompt":"market 是什么意思？（1/2）","options":["药店","书店","市场","珠宝"],"answer":2},{"type":"meaning_choice","prompt":"market 是什么意思？（2/2）","options":["书店","珠宝","药店","市场"],"answer":3},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: ma__et","answer":"rk"}],"letters":["m","a","r","k","e","t"],"syllables":["mar","ket"],"hint_cn":"露天的买卖场所"}]},{"id":"w12-wed-reading","name_cn":"阅读理解 · 丑小鸭（下）","type":"reading","duration":10,"passage":"Feeling sad and lonely, the ugly duckling left to look for a new home. He walked through dark forests and green fields. He met many birds on his way. But none of them liked him, because they all thought he was ugly. The little duckling felt very sad. He still walked on and never gave up his dream.","passage_cn":"丑小鸭又伤心又孤独，离开去找一个新家。他穿过黑暗的森林和绿色的田野。路上他遇见许多鸟。但没有一只喜欢他，因为它们都觉得他丑。小鸭子很难过。他仍然继续往前走，从不放弃梦想。","questions":[{"id":"w12-wed-rd1","type":"choice","question":"Why did the ugly duckling leave?","options":["To look for a new home","To find food","To play with birds","To sleep"],"answer":0,"explanation_cn":"第一句 left to look for a new home，他去找新家，选 A。","explanation_en":"He left to look for a new home.","qtype_cn":"细节定位"},{"id":"w12-wed-rd2","type":"choice","question":"What did he walk through?","options":["A big city","Dark forests and green fields","A long bridge","A wide sea"],"answer":1,"explanation_cn":"第二句 walked through dark forests and green fields，选 B。","explanation_en":"He walked through forests and fields.","qtype_cn":"细节定位"},{"id":"w12-wed-rd3","type":"choice","question":"Why did the birds not like him?","options":["He was too big","He was ugly","He was loud","He was late"],"answer":1,"explanation_cn":"第四句 they all thought he was ugly，因为它们觉得他丑，选 B。","explanation_en":"They thought he was ugly.","qtype_cn":"推理判断"}]},{"id":"w12-wed-kb","name_cn":"商店词，敲一遍","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w12-wed-kb1","type":"fill","question":"超市：__________ [填完整单词]","answer":"supermarket","explanation_cn":"super + market。"},{"id":"w12-wed-kb2","type":"fill","question":"书店：_______ [填完整单词]","answer":"bookshop","explanation_cn":"book + shop。"},{"id":"w12-wed-kb3","type":"fill","question":"珠宝：________ [填完整单词]","answer":"jewellery","explanation_cn":"jew + el + lery。"}]}]},{"day_cn":"周四","day_en":"Thursday","is_speaking_day":false,"total_duration":37,"theme_cn":"良渚古城阅读 + 形容词最高级变法 + 不规则变化 + 听力","modules":[{"id":"w12-thu-wd","name_cn":"作文跟读 · 看图写话天天练","type":"writing_drill","duration":6,"title":"第 4 天 · 试穿毛衣","focus_cn":"记两句：Tom 试穿毛衣，但太小了。注意 tries on 和 small。","full_text":"Tom tries on the sweater, but it's too small. He's very unhappy.","cn_list":["Tom 试穿那件毛衣，但它太小了。","他很不开心。"],"blank_list":["small","unhappy"],"blank_cn_list":["小的","不开心的"],"full_text_cn":"Tom 试穿那件毛衣，但它太小了。他很不开心。","pass_score":60},{"id":"w12-thu-reading","name_cn":"阅读理解 · 五千年前的良渚古城","type":"reading","duration":10,"passage":"Liangzhu is an old city near Hangzhou, and it is more than five thousand years old. Long ago, people there built big walls of earth and dug long waterways for their boats. They grew rice in the fields and made beautiful things from jade. In 2019, the old city became a World Heritage site. Next month, our class will visit the Liangzhu museum. We are going to see the old walls and learn how people lived so long ago.","passage_cn":"良渚是杭州附近的一座古城，有五千多年历史。很久以前，那里的人们用泥土筑起高大的城墙，挖了长长的水道。他们种水稻，用玉石做漂亮的东西。2019 年，古城成为世界遗产。下个月我们班将参观良渚博物馆。我们打算看看古城墙，了解古人的生活。","questions":[{"id":"w12-thu-rd1","type":"choice","question":"How old is the Liangzhu city?","options":["Five hundred years","More than five thousand years","About fifty years","Only ten years"],"answer":1,"explanation_cn":"第一句 more than five thousand years old，选 B。","explanation_en":"It is over five thousand years old.","qtype_cn":"数字细节"},{"id":"w12-thu-rd2","type":"choice","question":"What did people make from jade?","options":["Big walls","Beautiful things","Long boats","Green fields"],"answer":1,"explanation_cn":"第三句 made beautiful things from jade，选 B。","explanation_en":"They made beautiful things from jade.","qtype_cn":"细节定位"},{"id":"w12-thu-rd3","type":"choice","question":"When will the class visit the museum?","options":["Next month","Last year","Yesterday","Tomorrow"],"answer":0,"explanation_cn":"第五句 Next month, our class will visit，选 A。","explanation_en":"They will visit next month.","qtype_cn":"细节定位"}]},{"id":"w12-thu-grammar","name_cn":"语法 · 形容词最高级的变法与不规则变化","type":"grammar","duration":10,"questions":[{"id":"w12-thu-gr1","type":"choice","question":"This is the ___ T-shirt in the shop. (cheap)","options":["cheap","cheaper","cheapest","more cheap"],"answer":2,"explanation_cn":"三者以上比较用最高级；cheap 加 -est 变 cheapest，前面加 the。方法：单音节加 est。"},{"id":"w12-thu-gr2","type":"choice","question":"It is the ___ dress in the city. (large)","options":["larger","largest","large","more large"],"answer":1,"explanation_cn":"large 以 e 结尾，最高级只加 -st 变 largest。方法：e 结尾加 st。"},{"id":"w12-thu-gr3","type":"choice","question":"He is the ___ boy in our class. (thin)","options":["thinner","thin","thinnest","more thin"],"answer":2,"explanation_cn":"thin 双写 n 再加 -est 变 thinnest。方法：双写末尾字母加 est。"},{"id":"w12-thu-gr4","type":"choice","question":"She is the ___ girl in her family. (happy)","options":["happiest","happier","happy","more happy"],"answer":0,"explanation_cn":"happy 把 y 变 i 加 -est 变 happiest。方法：辅音+y 变 y 为 i 加 est。"},{"id":"w12-thu-gr5","type":"choice","question":"This is the ___ story I have ever read. (beautiful)","options":["more beautiful","beautiful","most beautiful","beautifuler"],"answer":2,"explanation_cn":"beautiful 是多音节词，最高级前面加 most 变 the most beautiful。方法：长词加 most。"},{"id":"w12-thu-gr6","type":"choice","question":"The Ugly Duckling was the ___ of all. (bad)","options":["bad","worse","baddest","worst"],"answer":3,"explanation_cn":"bad 的最高级是不规则变化 worst。方法：bad → worse → worst 要背。"}]},{"id":"w12-thu-listening","name_cn":"听力 · 古城研学","type":"listening","duration":5,"questions":[{"id":"w12-thu-ls1","type":"choice","question":"Listen to the dialogue. How old is the old city of Liangzhu?","audio_text":"Girl: Grandpa, how old is this old city? Grandpa: It is more than five thousand years old, dear. People lived here long before you and me. Girl: Wow, that is older than a hundred grandpas!","options":["About fifty years old","More than five thousand years old","Only one year old","About five months old"],"answer":1,"explanation_cn":"爷爷说 more than five thousand years old，古城有五千多年历史。"},{"id":"w12-thu-ls2","type":"choice","question":"Listen to the dialogue. What did people make from jade long ago?","audio_text":"Boy: Teacher, what did people make from jade? Teacher: They made beautiful things, like small rings and lovely animals. Boy: Can we see them in the museum today? Teacher: Yes, we can, after lunch.","options":["Big walls","Long boats","Beautiful things like rings","Fields of rice"],"answer":2,"explanation_cn":"老师说 They made beautiful things, like small rings。"},{"id":"w12-thu-ls3","type":"choice","question":"Which picture matches the sentence you hear?","audio_text":"People long ago grew rice in the green fields near the city.","options":["🌾","🐟","🚗","🏔️"],"picture_options":true,"answer":0,"explanation_cn":"句子说 grew rice in the green fields，选稻田 🌾。"},{"id":"w12-thu-ls4","type":"fill","question":"Listen and fill in the blank: Next month, our class will visit the Liangzhu ___.","audio_text":"Next month, our class will visit the Liangzhu museum.","answer":"museum","explanation_cn":"听到 visit the Liangzhu museum，空里填 museum。"}]},{"id":"w12-thu-kb","name_cn":"最高级词，敲一遍","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w12-thu-kb1","type":"fill","question":"最便宜的：_______ [填完整单词]","answer":"cheapest","explanation_cn":"cheap + est。"},{"id":"w12-thu-kb2","type":"fill","question":"最快乐的：_______ [填完整单词]","answer":"happiest","explanation_cn":"happy 变 y 为 i 加 est。"},{"id":"w12-thu-kb3","type":"fill","question":"最差的：____ [填完整单词]","answer":"worst","explanation_cn":"bad 的不规则最高级是 worst。"}]}]},{"day_cn":"周五","day_en":"Friday","is_speaking_day":false,"total_duration":52,"theme_cn":"动词时态区别 + 比较级最高级综合 + 购物听力 + KET + 看图写话作文","modules":[{"id":"w12-fri-wd","name_cn":"作文跟读 · 看图写话天天练","type":"writing_drill","duration":6,"title":"第 5 天 · 到柜台付钱","focus_cn":"记两句收尾：她把裙子拿到柜台并付钱。加上一句思路连接词，帮孩子把故事讲完整。","full_text":"She takes the dress to the desk and she pays for it. First she goes in, then she finds a dress, and at last she pays for it.","cn_list":["她把裙子拿到柜台并付了钱。","先进店，然后找到裙子，最后付钱。"],"blank_list":["pays","then"],"blank_cn_list":["付款","然后"],"full_text_cn":"她把裙子拿到柜台并付了钱。先进店，然后找到裙子，最后付钱。","pass_score":60},{"id":"w12-fri-grammar","name_cn":"语法 · 动词时态区别 + 原级比较级最高级综合","type":"grammar","duration":10,"questions":[{"id":"w12-fri-gr1","type":"choice","question":"This T-shirt is much ___ than the coat. (cheap)","options":["cheaper","cheapest","cheap","more cheap"],"answer":0,"explanation_cn":"than 前用比较级；cheap 加 er 变 cheaper。方法：看到 than 想比较级。"},{"id":"w12-fri-gr2","type":"choice","question":"This is the ___ book I have ever read. (interesting)","options":["interesting","more interesting","most interesting","interestinger"],"answer":2,"explanation_cn":"I have ever read 表示「我读过的最……」，用最高级 the most interesting。方法：ever 常配最高级。"},{"id":"w12-fri-gr3","type":"choice","question":"Tom ___ to the clothes shop yesterday.","options":["goes","went","will go","is going"],"answer":1,"explanation_cn":"yesterday 表示过去，用一般过去时 went。方法：过去时间用过去式。"},{"id":"w12-fri-gr4","type":"choice","question":"Look! She ___ on the dress now.","options":["tries","tried","is trying","will try"],"answer":2,"explanation_cn":"Look! 和 now 提示现在进行时 is trying。方法：Look/Listen/now 用进行时。"},{"id":"w12-fri-gr5","type":"choice","question":"We ___ the museum next week.","options":["visited","visit","will visit","visiting"],"answer":2,"explanation_cn":"next week 表示将来，用一般将来时 will visit。方法：将来时间用 will。"},{"id":"w12-fri-gr6","type":"choice","question":"That house is not as ___ as this one. (big)","options":["bigger","biggest","big","more big"],"answer":2,"explanation_cn":"as…as 中间用形容词原级 big；not as…as 表示「不如」。方法：as…as 用原级。"}]},{"id":"w12-fri-listening","name_cn":"听力 · 服装店","type":"listening","duration":5,"questions":[{"id":"w12-fri-ls1","type":"choice","question":"Listen to the dialogue. What does the new dress cost?","audio_text":"Girl: Mum, this dress is beautiful. Shopkeeper: It is only ten pounds, dear. Girl: Ten pounds! That is very cheap. I will take it.","options":["Ten pounds","Twenty pounds","Thirty pounds","Five pounds"],"answer":0,"explanation_cn":"店主说 It is only ten pounds，这条裙子只要十英镑。"},{"id":"w12-fri-ls2","type":"choice","question":"Listen to the dialogue. What will Tessa do at the desk?","audio_text":"Boy: Where will Tessa go with the dress? Girl: She will take it to the desk and pay for it. Boy: Then she can take it home.","options":["Try it on","Pay for it","Wash it","Give it back"],"answer":1,"explanation_cn":"女孩说 take it to the desk and pay for it，她去柜台付钱。"},{"id":"w12-fri-ls3","type":"choice","question":"Which picture matches the sentence you hear?","audio_text":"The girl tries on a nice sweater in the clothes shop.","options":["👗","🧥","👟","🎩"],"picture_options":true,"answer":1,"explanation_cn":"句子说 tries on a nice毛衣 sweater，选上衣 🧥。"},{"id":"w12-fri-ls4","type":"fill","question":"Listen and fill in the blank: The dress is only ten ___.","audio_text":"The dress is only ten pounds.","answer":"pounds","explanation_cn":"听到 only ten pounds，空里填 pounds。"}]},{"id":"w12-fri-ket_pet","name_cn":"KET/PET题型","type":"ket_pet","duration":10,"questions":[{"id":"w12-fri-kp1","type":"choice","question":"KET: not expensive, costing little money → ___","options":["cheap","clean","dark","heavy"],"answer":0,"explanation_cn":"不贵、花钱少是 cheap 便宜的。"},{"id":"w12-fri-kp2","type":"choice","question":"KET: The new dress is ___ than the old one. (beautiful)","options":["beautiful","more beautiful","most beautiful","beautifuler"],"answer":1,"explanation_cn":"than 前用比较级，长词加 more → more beautiful。"},{"id":"w12-fri-kp3","type":"choice","question":"KET: She ___ a new dress yesterday.","options":["buy","buys","bought","buying"],"answer":2,"explanation_cn":"yesterday 用过去式，buy 的过去式是 bought。"},{"id":"w12-fri-kp4","type":"choice","question":"KET: Tom is the ___ student in his class. (tall)","options":["tall","taller","tallest","more tall"],"answer":2,"explanation_cn":"the…in his class 用最高级 tallest。"},{"id":"w12-fri-kp5","type":"choice","question":"KET: Tessa pays for the dress ___ the desk.","options":["at","in","on","by"],"answer":0,"explanation_cn":"at the desk 在柜台，固定搭配用 at。"}]},{"id":"w12-fri-writing","name_cn":"写作 · 看图写话《买裙子》","type":"writing_template","duration":15,"title":"看图写话 · Tessa 买裙子（全文背默）","requirement_cn":"三幅图讲一个故事：进店想买裙子 → 找到裙子看价格（只要£10，很便宜）→ 到柜台付钱。先把中文提示填成英文词，再读顺全文并背诵。","keywords":["clothes","dress","price","cheap","pays"],"keywords_cn":["服装（店）","裙子","价格","便宜的","付款"],"template":"Tessa goes into a {{1}} shop because she wants to buy a new {{2}}. She finds a beautiful one that she likes. She looks at the {{3}}. It is only ten pounds, so it is very {{4}}. She takes it to the desk and she {{5}} for it.","blanks":[{"id":1,"hint_cn":"服装（店）","hint_en":"clothes","answer":"clothes"},{"id":2,"hint_cn":"裙子","hint_en":"dress","answer":"dress"},{"id":3,"hint_cn":"价格","hint_en":"price","answer":"price"},{"id":4,"hint_cn":"便宜的","hint_en":"cheap","answer":"cheap"},{"id":5,"hint_cn":"付款","hint_en":"pays","answer":"pays"}],"full_text":"Tessa goes into a clothes shop because she wants to buy a new dress. She finds a beautiful one that she likes. She looks at the price. It is only ten pounds, so it is very cheap. She takes it to the desk and she pays for it.","full_text_cn":"Tessa 走进一家服装店，因为她想买一条新裙子。她找到一条她喜欢的漂亮裙子。她看了看价格。只要十英镑，所以很便宜。她把裙子拿到柜台并付了钱。","explanation_cn":"看图写话三步：①第一幅图说清「去哪儿、买什么」（goes into a clothes shop, buy a dress）；②第二幅图说「找到并看价格」（looks at the price, only ten pounds, cheap）；③第三幅图说「付钱」（takes it to the desk, pays for it）。用一般现在时讲 habitual 故事，第三人称单数动词加 s（goes / finds / looks / pays）。五个空正好是这条主线上的关键词。","explanation_en":"A picture story tells where, what and what happens next. Use the present simple with -s for he/she (goes, finds, pays)."},{"id":"w12-fri-kb","name_cn":"本周重点词，敲一遍","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w12-fri-kb1","type":"fill","question":"裙子：____ [填完整单词]","answer":"dress","explanation_cn":"dr + ess。"},{"id":"w12-fri-kb2","type":"fill","question":"小的：____ [填完整单词]","answer":"small","explanation_cn":"sm + all；a 读短音 /ɔː/。"},{"id":"w12-fri-kb3","type":"fill","question":"付款：___ [填完整单词]","answer":"pays","explanation_cn":"pay + s；第三人称单数加 s。"}]}]},{"day_cn":"周六","day_en":"Saturday","is_speaking_day":true,"total_duration":57,"theme_cn":"形容词词汇 + 油纸伞阅读（中国文化）+ 看图写话","modules":[{"id":"w12-sat-wd","name_cn":"作文跟读 · 看图写话天天练","type":"writing_drill","duration":6,"title":"第 6 天 · 换个词再说一遍","focus_cn":"把故事里的 dress 换成 sweater 说一遍，再用 beautiful、cheap 夸一夸，巩固比较级和最高级。","full_text":"The dress is beautiful and cheap, so Tessa is happy. Tom tries on a sweater, but it is too small for him.","cn_list":["这条裙子又漂亮又便宜，所以 Tessa 很开心。","Tom 试穿一件毛衣，但对他来说太小了。"],"blank_list":["beautiful","tries on"],"blank_cn_list":["漂亮的","试穿"],"full_text_cn":"这条裙子又漂亮又便宜，所以 Tessa 很开心。Tom 试穿一件毛衣，但对他来说太小了。","pass_score":60},{"id":"w12-sat-speaking","name_cn":"AI口语练习","type":"speaking","duration":30,"questions":[{"id":"w12-sat-sp1","type":"choice","sentence":"Is this dress cheap or expensive?","sentence_cn":"这条裙子便宜还是贵？","options":["It's very cheap.","It's a cat.","It's Monday.","It's grey."],"answer":0,"pronunciation_tips":"cheap 的 ea 读长音 /iː/","explanation_cn":"问价格高低，用 cheap / expensive 回答，选 A。","answer_cn_hint":"用 It's cheap / expensive 回答。","options_cn":["它很便宜。","它是一只猫。","今天周一。","它是灰色的。"]},{"id":"w12-sat-sp2","type":"choice","sentence":"How is the bus on Sunday?","sentence_cn":"周日公交车怎么样？","options":["It's crowded.","It's a book.","It's ten.","It's happy."],"answer":0,"pronunciation_tips":"crowded 读 /ˈkraʊdɪd/","explanation_cn":"教材说公交有时很挤 crowded，选 A。","answer_cn_hint":"用 It's crowded 描述。","options_cn":["很拥挤。","是一本书。","十岁。","很开心。"]},{"id":"w12-sat-sp3","type":"choice","sentence":"Is your shirt clean or dirty?","sentence_cn":"你的衬衫干净还是脏？","options":["It's clean.","It's a dog.","It's cold.","It's six."],"answer":0,"pronunciation_tips":"clean 的 ea 读长音 /iː/","explanation_cn":"问干净或脏，用 clean / dirty 回答，选 A。","answer_cn_hint":"用 It's clean / dirty 回答。","options_cn":["很干净。","是一只狗。","很冷。","六点。"]},{"id":"w12-sat-sp4","type":"choice","sentence":"Which word means 'not expensive'?","sentence_cn":"哪个词表示「不贵」？","options":["Cheap","Heavy","Dark","Low"],"answer":0,"pronunciation_tips":"cheap 里 ch 读 /tʃ/","explanation_cn":"not expensive 就是 cheap，选 A。","answer_cn_hint":"说出「便宜」的英文。","options_cn":["便宜的","重的","暗的","低的"]},{"id":"w12-sat-sp5","type":"choice","sentence":"What do we call a very big, heavy shopping bag?","sentence_cn":"很重的大购物袋用什么形容词？","options":["Heavy","Clean","Short","Nice"],"answer":0,"pronunciation_tips":"heavy 的 ea 读 /e/，重音在第一音节","explanation_cn":"形容袋子重用 heavy，选 A。","answer_cn_hint":"用 heavy 描述重的东西。","options_cn":["重的","干净的","短的","好看的"]}]},{"id":"w12-sat-vocab","name_cn":"高频词汇","type":"vocabulary_game","duration":5,"words":[{"word":"cheap","phonetic":"/tʃiːp/","meaning":"便宜的","emoji":"💰","example_en":"The nice dress is very cheap.","example_cn":"这条好看的裙子很便宜。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["💎","👥","💰","🧹"],"answer":2},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["👥","🧹","💰","💎"],"answer":2},{"type":"meaning_choice","prompt":"cheap 是什么意思？（1/2）","options":["干净的","便宜的","拥挤的","昂贵的"],"answer":1},{"type":"meaning_choice","prompt":"cheap 是什么意思？（2/2）","options":["昂贵的","拥挤的","干净的","便宜的"],"answer":3},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: c__ap","answer":"he"}],"letters":["c","h","e","a","p"],"syllables":["cheap"],"hint_cn":"花钱少的"},{"word":"expensive","phonetic":"/ɪkˈspensɪv/","meaning":"昂贵的","emoji":"💎","example_en":"The silver watch is expensive.","example_cn":"那块银表很贵。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["✨","👥","💰","💎"],"answer":3},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["💰","🧹","✨","💎"],"answer":3},{"type":"meaning_choice","prompt":"expensive 是什么意思？（1/2）","options":["便宜的","昂贵的","干净的","拥挤的"],"answer":1},{"type":"meaning_choice","prompt":"expensive 是什么意思？（2/2）","options":["便宜的","拥挤的","脏的","昂贵的"],"answer":3},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: exp__sive","answer":"en"}],"letters":["e","x","p","e","n","s","i","v","e"],"syllables":["ex","pen","sive"],"hint_cn":"花钱多的"},{"word":"clean","phonetic":"/kliːn/","meaning":"干净的","emoji":"✨","example_en":"The clean T-shirt is white.","example_cn":"那条干净的T恤是白色的。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["💰","✨","👥","💎"],"answer":1},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🧹","💰","💎","✨"],"answer":3},{"type":"meaning_choice","prompt":"clean 是什么意思？（1/2）","options":["干净的","便宜的","脏的","昂贵的"],"answer":0},{"type":"meaning_choice","prompt":"clean 是什么意思？（2/2）","options":["拥挤的","昂贵的","脏的","干净的"],"answer":3},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: c__an","answer":"le"}],"letters":["c","l","e","a","n"],"syllables":["clean"],"hint_cn":"没有脏东西的"},{"word":"dirty","phonetic":"/ˈdɜːti/","meaning":"脏的","emoji":"🧹","example_en":"My football shirt is dirty.","example_cn":"我的球衣脏了。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["✨","🧹","💎","👥"],"answer":1},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["💎","💰","🧹","👥"],"answer":2},{"type":"meaning_choice","prompt":"dirty 是什么意思？（1/2）","options":["干净的","脏的","昂贵的","拥挤的"],"answer":1},{"type":"meaning_choice","prompt":"dirty 是什么意思？（2/2）","options":["干净的","便宜的","拥挤的","脏的"],"answer":3},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: d__ty","answer":"ir"}],"letters":["d","i","r","t","y"],"syllables":["dir","ty"],"hint_cn":"有污渍、需要洗的"},{"word":"crowded","phonetic":"/ˈkraʊdɪd/","meaning":"拥挤的","emoji":"👥","example_en":"The bus is so crowded that we can't get on.","example_cn":"公交太挤了，我们上不去。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🧹","💎","✨","👥"],"answer":3},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["💰","👥","💎","✨"],"answer":1},{"type":"meaning_choice","prompt":"crowded 是什么意思？（1/2）","options":["拥挤的","便宜的","昂贵的","干净的"],"answer":0},{"type":"meaning_choice","prompt":"crowded 是什么意思？（2/2）","options":["脏的","便宜的","干净的","拥挤的"],"answer":3},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: cr__ded","answer":"ow"}],"letters":["c","r","o","w","d","e","d"],"syllables":["crowd","ed"],"hint_cn":"人太多的"}]},{"id":"w12-sat-reading","name_cn":"阅读理解 · 会开花的油纸伞","type":"reading","duration":10,"passage":"In the old town, a kind artist makes oil-paper umbrellas by hand. First, she builds a light frame from thin bamboo. Then she puts strong paper over it and paints lovely flowers on the paper. Next she brushes shiny oil on the paper, so the rain cannot get through. A single umbrella needs many careful steps and a few days of work. When the rain comes, people open these umbrellas and walk happily under the bright flowers.","passage_cn":"在古镇里，一位和蔼的艺人手工制作油纸伞。首先，她用细竹子搭起轻巧的骨架。然后糊上结实的纸，画上可爱的花。接着刷上亮亮的油，雨水就透不过来了。一把伞要许多细致的步骤和几天的工作。下雨时，人们撑开伞，在鲜艳的花朵下开心地走。","questions":[{"id":"w12-sat-rd1","type":"choice","question":"What is the umbrella frame made from?","options":["Thin bamboo","Hard steel","Glass","Thick paper"],"answer":0,"explanation_cn":"第二句 frame from thin bamboo，骨架用细竹做，选 A。","explanation_en":"The frame is made from thin bamboo.","qtype_cn":"细节定位"},{"id":"w12-sat-rd2","type":"choice","question":"Why does she brush oil on the paper?","options":["To make it shine","To keep the rain out","To draw flowers","To make it light"],"answer":1,"explanation_cn":"第四句 so the rain cannot get through，刷油是为了防雨，选 B。","explanation_en":"Oil keeps the rain out.","qtype_cn":"推理判断"},{"id":"w12-sat-rd3","type":"choice","question":"How long does one umbrella need?","options":["A few days","A few years","One hour","One month"],"answer":0,"explanation_cn":"第五句 a few days of work，要几天时间，选 A。","explanation_en":"It needs a few days of work.","qtype_cn":"细节定位"}]},{"id":"w12-sat-kb","name_cn":"形容词，敲一遍","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w12-sat-kb1","type":"fill","question":"便宜的：____ [填完整单词]","answer":"cheap","explanation_cn":"ch + ea + p；ea 读 /iː/。"},{"id":"w12-sat-kb2","type":"fill","question":"脏的：____ [填完整单词]","answer":"dirty","explanation_cn":"dir + ty。"},{"id":"w12-sat-kb3","type":"fill","question":"拥挤的：______ [填完整单词]","answer":"crowded","explanation_cn":"crowd + ed。"}]}]},{"day_cn":"周日","day_en":"Sunday","is_speaking_day":false,"total_duration":27,"theme_cn":"丑小鸭词汇 + 完形填空（丑小鸭）+ 看图写话回顾","modules":[{"id":"w12-sun-wd","name_cn":"作文跟读 · 看图写话天天练","type":"writing_drill","duration":6,"title":"第 7 天 · 完整讲一遍","focus_cn":"把三幅图连起来完整复述一遍，注意 goes / finds / looks / pays 都要加 s。","full_text":"Tessa pays ten pounds for her new dress. Shopping for clothes can be fun when you find the right thing.","cn_list":["Tessa 为新裙子付了十英镑。","当你找到合适的东西时，买衣服是件有趣的事。"],"blank_list":["pounds","clothes"],"blank_cn_list":["英镑","衣服"],"full_text_cn":"Tessa 为新裙子付了十英镑。当你找到合适的东西时，买衣服是件有趣的事。","pass_score":60},{"id":"w12-sun-vocab","name_cn":"高频词汇","type":"vocabulary_game","duration":5,"words":[{"word":"duck","phonetic":"/dʌk/","meaning":"鸭子","emoji":"🦆","example_en":"The mother duck has six ducklings.","example_cn":"鸭妈妈有六只小鸭。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🦆","🏊","😢","👹"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["👹","🦆","🏊","🩶"],"answer":1},{"type":"meaning_choice","prompt":"duck 是什么意思？（1/2）","options":["灰色的","鸭子","孤独的","丑的"],"answer":1},{"type":"meaning_choice","prompt":"duck 是什么意思？（2/2）","options":["丑的","灰色的","鸭子","游泳（过去式）"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: d__k","answer":"uc"}],"letters":["d","u","c","k"],"syllables":["duck"],"hint_cn":"会游泳的鸟"},{"word":"grey","phonetic":"/ɡreɪ/","meaning":"灰色的","emoji":"🩶","example_en":"The last duckling was big and grey.","example_cn":"最后一只小鸭又大又灰。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🏊","🩶","👹","🦆"],"answer":1},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🦆","🏊","👹","🩶"],"answer":3},{"type":"meaning_choice","prompt":"grey 是什么意思？（1/2）","options":["灰色的","鸭子","游泳（过去式）","丑的"],"answer":0},{"type":"meaning_choice","prompt":"grey 是什么意思？（2/2）","options":["孤独的","丑的","灰色的","游泳（过去式）"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: g__y","answer":"re"}],"letters":["g","r","e","y"],"syllables":["grey"],"hint_cn":"黑白之间的颜色"},{"word":"ugly","phonetic":"/ˈʌɡli/","meaning":"丑的","emoji":"👹","example_en":"They called him an ugly duckling.","example_cn":"他们叫他丑小鸭。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🦆","👹","🏊","🩶"],"answer":1},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["👹","🦆","😢","🏊"],"answer":0},{"type":"meaning_choice","prompt":"ugly 是什么意思？（1/2）","options":["游泳（过去式）","丑的","孤独的","灰色的"],"answer":1},{"type":"meaning_choice","prompt":"ugly 是什么意思？（2/2）","options":["丑的","孤独的","鸭子","游泳（过去式）"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: u__y","answer":"gl"}],"letters":["u","g","l","y"],"syllables":["ug","ly"],"hint_cn":"不好看的"},{"word":"lonely","phonetic":"/ˈləʊnli/","meaning":"孤独的","emoji":"😢","example_en":"He felt sad and lonely.","example_cn":"他又伤心又孤独。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🏊","👹","😢","🦆"],"answer":2},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🏊","🦆","😢","🩶"],"answer":2},{"type":"meaning_choice","prompt":"lonely 是什么意思？（1/2）","options":["鸭子","孤独的","游泳（过去式）","灰色的"],"answer":1},{"type":"meaning_choice","prompt":"lonely 是什么意思？（2/2）","options":["孤独的","灰色的","鸭子","游泳（过去式）"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: lo__ly","answer":"ne"}],"letters":["l","o","n","e","l","y"],"syllables":["lone","ly"],"hint_cn":"没有朋友的、孤单的"},{"word":"swam","phonetic":"/swæm/","meaning":"游泳（过去式）","emoji":"🏊","example_en":"The ugly duckling swam very well.","example_cn":"丑小鸭游得很好。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["👹","🏊","🦆","😢"],"answer":1},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["😢","🦆","🏊","👹"],"answer":2},{"type":"meaning_choice","prompt":"swam 是什么意思？（1/2）","options":["鸭子","孤独的","游泳（过去式）","灰色的"],"answer":2},{"type":"meaning_choice","prompt":"swam 是什么意思？（2/2）","options":["孤独的","游泳（过去式）","灰色的","丑的"],"answer":1},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: s__m","answer":"wa"}],"letters":["s","w","a","m"],"syllables":["swam"],"hint_cn":"swim 的过去式"}]},{"id":"w12-sun-cloze","name_cn":"完形填空 · 丑小鸭的故事","type":"cloze","duration":10,"passage":"Once upon a time, a mother duck had six little 1___. Five were small and yellow, but the last one was big and 2___. The other ducklings called him an ugly duckling and were not 3___ to him. Mother Duck told them to be 4___, saying he was still one of them. The ugly duckling 5___ very well in the river, but the others still laughed at him. Feeling sad and 6___, he left to look for a new home. He walked through dark forests and green fields.","passage_cn":"从前，一只鸭妈妈有六只小鸭子。五只又小又黄，但最后一只却很大、是灰色的。其它小鸭叫他丑小鸭，对他很不友善。鸭妈妈叫他们要友好，说他仍然是他们中的一员。丑小鸭在河里游得很好，但其它小鸭还是嘲笑他。他又伤心又孤独，于是离开去找一个新家。他穿过黑暗的森林和绿色的田野。","questions":[{"id":"w12-sun-cz1","type":"choice","question":"1___","options":["eggs","ducklings","birds","friends"],"answer":1,"explanation_cn":"上下文线索：鸭妈妈有六只小鸭 ducklings，选 B。","explanation_en":"A mother duck had six ducklings.","qtype_cn":"词义理解"},{"id":"w12-sun-cz2","type":"choice","question":"2___","options":["yellow","grey","white","black"],"answer":1,"explanation_cn":"细节定位：最后一只又大又灰 big and grey，选 B。","explanation_en":"The last one was big and grey.","qtype_cn":"细节定位"},{"id":"w12-sun-cz3","type":"choice","question":"3___","options":["kind","tall","fast","old"],"answer":0,"explanation_cn":"语义理解：叫他丑小鸭，对他不友善 not kind，选 A。","explanation_en":"They were not kind to him.","qtype_cn":"语义理解"},{"id":"w12-sun-cz4","type":"choice","question":"4___","options":["nice","sad","ugly","lonely"],"answer":0,"explanation_cn":"固定搭配：be nice 表示友好，妈妈让他们友好，选 A。","explanation_en":"Mother Duck told them to be nice.","qtype_cn":"固定搭配"},{"id":"w12-sun-cz5","type":"choice","question":"5___","options":["swam","ran","jumped","walked"],"answer":0,"explanation_cn":"语义搭配：在河里游得好 swam very well in the river，选 A。","explanation_en":"The ugly duckling swam very well in the river.","qtype_cn":"语义搭配"},{"id":"w12-sun-cz6","type":"choice","question":"6___","options":["happy","lonely","busy","young"],"answer":1,"explanation_cn":"推理判断：又伤心又孤独 sad and lonely，选 B。","explanation_en":"Feeling sad and lonely, he left.","qtype_cn":"推理判断"}]},{"id":"w12-sun-kb","name_cn":"丑小鸭词，敲一遍","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w12-sun-kb1","type":"fill","question":"鸭子：___ [填完整单词]","answer":"duck","explanation_cn":"du + ck；u 读短音 /ʌ/。"},{"id":"w12-sun-kb2","type":"fill","question":"灰色的：___ [填完整单词]","answer":"grey","explanation_cn":"gr + ey；ey 读 /eɪ/。"},{"id":"w12-sun-kb3","type":"fill","question":"孤独的：_____ [填完整单词]","answer":"lonely","explanation_cn":"lone + ly。"}]}]}];
const WEEK13 = [{"day_cn":"周一","day_en":"Monday","is_speaking_day":true,"total_duration":51,"theme_cn":"丑小鸭（下）Day 4 · 高频词汇 + 阅读轮换 + 键盘拼写","modules":[{"id":"w13-mon-speaking","name_cn":"AI口语练习","type":"speaking","duration":30,"questions":[{"id":"w13-mon-sp1","type":"choice","sentence":"Why did the cat and the hen dislike the duckling?","sentence_cn":"猫和母鸡为什么不喜欢小鸭？","options":["He could not purr or lay eggs","He was too big and loud","He ran away from the lake","He ate all their food"],"answer":0,"pronunciation_tips":"dislike 里 dis 读 /dɪs/，重音在 like；purr 读 /pɜː/，尾音轻轻带过","explanation_cn":"原文 They disliked him because he could not purr or lay eggs，选 A；B/C/D 文中没说。","answer_cn_hint":"用 He could not… or… 说出两件不会做的事。","options_cn":["他不会打呼噜，也不会下蛋","他太大又吵闹","他从湖边跑走了","他吃光了它们的食物"]},{"id":"w13-mon-sp2","type":"choice","sentence":"What did the duckling see at the lake?","sentence_cn":"小鸭在湖边看到了什么？","options":["Three beautiful white swans","Three little boats","Three white eggs","Three green frogs"],"answer":0,"pronunciation_tips":"swans 读 /swɒnz/，w 不发音；beautiful 重音在 beau /ˈbjuː/","explanation_cn":"原文 saw three beautiful white swans，选 A；B 船、C 蛋、D 青蛙都不是。","answer_cn_hint":"用 He saw… 说出他看到的三只白天鹅。","options_cn":["三只美丽的白天鹅","三只小船","三只白色的蛋","三只绿青蛙"]},{"id":"w13-mon-sp3","type":"choice","sentence":"How did the swans move on the water?","sentence_cn":"天鹅在水面上怎样移动？","options":["So gracefully","So quickly and noisily","So slowly and heavily","So badly"],"answer":0,"pronunciation_tips":"gracefully 重音在 grace /ˈɡreɪs/，fully 轻读；water 里 wa 读 /wɔː/","explanation_cn":"原文 They moved so gracefully on the water，选 A；gracefully 是「优雅地」。","answer_cn_hint":"用 They moved so… 说出天鹅移动的样子。","options_cn":["非常优雅地","又快又吵地","又慢又笨重地","很难看地"]},{"id":"w13-mon-sp4","type":"choice","sentence":"What did the duckling become at last?","sentence_cn":"小鸭最后变成了什么？","options":["A beautiful white swan","A big grey cat","A little brown hen","A wild duck"],"answer":0,"pronunciation_tips":"become 里 be 弱读 /bɪˈkʌm/；swan 读 /swɒn/","explanation_cn":"原文 he himself had grown into a beautiful white swan，选 A。","answer_cn_hint":"用 He became… 说出他最后变成了白天鹅。","options_cn":["一只美丽的白天鹅","一只灰色大猫","一只棕色小母鸡","一只野鸭"]},{"id":"w13-mon-sp5","type":"choice","sentence":"How did the duckling feel at the end of the story?","sentence_cn":"故事结尾小鸭感觉怎样？","options":["So happy that he could fly high","Sad and alone","Angry with the swans","Too tired to move"],"answer":0,"pronunciation_tips":"happy 里 pp 读一个 /p/，重音在 hap /ˈhæpi/；high 读 /haɪ/","explanation_cn":"原文 He was so happy that he could now fly high，选 A。so…that… 表示「如此……以至于」。","answer_cn_hint":"用 He was so happy that… 说出开心到能飞高。","options_cn":["非常开心，能飞得很高","又难过又孤单","生天鹅的气","累得动不了"]}]},{"id":"w13-mon-vocab","name_cn":"高频词汇","type":"vocabulary_game","duration":5,"words":[{"word":"happy","phonetic":"/ˈhæpi/","meaning":"快乐的","emoji":"😊","example_en":"The swan was so happy and flew high.","example_cn":"天鹅非常开心，飞得很高。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["✋","😊","🧍","👀"],"answer":1},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["😊","⬜","✋","🧍"],"answer":0},{"type":"meaning_choice","prompt":"happy 是什么意思？（1/2）","options":["看见","停留","快乐的","让；允许"],"answer":2},{"type":"meaning_choice","prompt":"happy 是什么意思？（2/2）","options":["快乐的","停留","看见","让；允许"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: h__py","answer":"ap"}],"letters":["h","a","p","p","y"],"syllables":["hap","py"],"hint_cn":"心里很高兴、爱笑的"},{"word":"let","phonetic":"/let/","meaning":"让；允许","emoji":"✋","example_en":"They refused to let him stay.","example_cn":"它们不肯答应他留下来。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["✋","⬜","🧍","😊"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["✋","🧍","👀","⬜"],"answer":0},{"type":"meaning_choice","prompt":"let 是什么意思？（1/2）","options":["快乐的","白色的","停留","让；允许"],"answer":3},{"type":"meaning_choice","prompt":"let 是什么意思？（2/2）","options":["看见","让；允许","快乐的","停留"],"answer":1},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: l__t","answer":"e"}],"letters":["l","e","t"],"syllables":["let"],"hint_cn":"同意别人去做某件事"},{"word":"see","phonetic":"/siː/","meaning":"看见","emoji":"👀","example_en":"He saw three beautiful white swans.","example_cn":"他看见三只美丽的白天鹅。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["👀","🧍","😊","✋"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🧍","👀","😊","⬜"],"answer":1},{"type":"meaning_choice","prompt":"see 是什么意思？（1/2）","options":["白色的","看见","快乐的","停留"],"answer":1},{"type":"meaning_choice","prompt":"see 是什么意思？（2/2）","options":["停留","看见","快乐的","让；允许"],"answer":1},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: s__e","answer":"e"}],"letters":["s","e","e"],"syllables":["see"],"hint_cn":"用眼睛看到东西"},{"word":"stay","phonetic":"/steɪ/","meaning":"停留","emoji":"🧍","example_en":"The cat would not let him stay.","example_cn":"猫不让他停留。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["👀","😊","🧍","✋"],"answer":2},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["⬜","👀","🧍","✋"],"answer":2},{"type":"meaning_choice","prompt":"stay 是什么意思？（1/2）","options":["快乐的","停留","白色的","让；允许"],"answer":1},{"type":"meaning_choice","prompt":"stay 是什么意思？（2/2）","options":["停留","快乐的","让；允许","看见"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: s__y","answer":"ta"}],"letters":["s","t","a","y"],"syllables":["stay"],"hint_cn":"待在一个地方不走"},{"word":"white","phonetic":"/waɪt/","meaning":"白色的","emoji":"⬜","example_en":"The swans were white and beautiful.","example_cn":"天鹅是白色的，很美。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["👀","🧍","✋","⬜"],"answer":3},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["😊","⬜","✋","🧍"],"answer":1},{"type":"meaning_choice","prompt":"white 是什么意思？（1/2）","options":["白色的","让；允许","停留","看见"],"answer":0},{"type":"meaning_choice","prompt":"white 是什么意思？（2/2）","options":["白色的","看见","快乐的","停留"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: w__te","answer":"hi"}],"letters":["w","h","i","t","e"],"syllables":["white"],"hint_cn":"像雪一样的颜色"}]},{"id":"w13-mon-reading","name_cn":"阅读理解 · 丑小鸭遇见猫和母鸡","type":"reading","duration":10,"passage":"Later, the ugly duckling met a cat and a hen. They refused to let him stay because they disliked him. He could not purr or lay eggs, so they told him to leave. One day, he arrived at a lake and saw three beautiful white swans. The swans moved so gracefully on the water. The duckling wished he could be as lovely as them.","passage_cn":"后来，丑小鸭遇见了一只猫和一只母鸡。它们不喜欢他，拒绝让他留下。他不会打呼噜，也不会下蛋，所以它们叫他离开。有一天，他来到湖边，看见三只美丽的白天鹅。天鹅在水面上游得非常优雅。小鸭希望自己能像它们一样可爱。","questions":[{"id":"w13-mon-rd1","type":"choice","question":"Who did the duckling meet first?","options":["A cat and a hen","Three swans","A farmer","His mother"],"answer":0,"explanation_cn":"第一句 met a cat and a hen，先遇到猫和母鸡，选 A。","explanation_en":"First he met a cat and a hen.","qtype_cn":"细节定位"},{"id":"w13-mon-rd2","type":"choice","question":"Why could the duckling not stay with them?","options":["He could not purr or lay eggs","He was too small","He made too much noise","He did not like water"],"answer":0,"explanation_cn":"第三句 could not purr or lay eggs，他不会打呼噜也不会下蛋，选 A。","explanation_en":"He could not purr or lay eggs.","qtype_cn":"细节定位"},{"id":"w13-mon-rd3","type":"choice","question":"In 'moved so gracefully', what does 'gracefully' mean?","options":["In a beautiful, smooth way","In a noisy way","In a fast way","In an angry way"],"answer":0,"explanation_cn":"天鹅游水又快又美、姿态好看，gracefully 是「优雅地」，选 A。方法：联系 swans 和 beautiful 猜词义。","explanation_en":"It means moving in a beautiful, smooth way.","qtype_cn":"词义猜测"},{"id":"w13-mon-rd4","type":"choice","question":"What did the duckling wish?","options":["To be as lovely as the swans","To fly away at once","To find more food","To become a cat"],"answer":0,"explanation_cn":"最后一句 wished he could be as lovely as them，希望像天鹅一样可爱，选 A。as…as 是「和……一样」。","explanation_en":"He wished to be as lovely as the swans.","qtype_cn":"推理判断"}]},{"id":"w13-mon-kb","name_cn":"今天学的词，敲一遍（看音标写单词）","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w13-mon-kb1","type":"fill","question":"/let/ 让；允许 [填完整单词]","answer":"let","explanation_cn":"音标 /let/ → let；e 读短音 /e/。"},{"id":"w13-mon-kb2","type":"fill","question":"/steɪ/ 停留 [填完整单词]","answer":"stay","explanation_cn":"音标 /steɪ/ → stay；ay 读长音 /eɪ/。"},{"id":"w13-mon-kb3","type":"fill","question":"/siː/ 看见 [填完整单词]","answer":"see","explanation_cn":"音标 /siː/ → see；ee 读长音 /iː/。"},{"id":"w13-mon-kb4","type":"fill","question":"/waɪt/ 白色的 [填完整单词]","answer":"white","explanation_cn":"音标 /waɪt/ → white；i_e 读 /aɪ/，h 不发音。"}]}]},{"day_cn":"周二","day_en":"Tuesday","is_speaking_day":false,"total_duration":31,"theme_cn":"丑小鸭（下）阅读轮换 + 比较级变法 + 运动听力 + 键盘拼写","modules":[{"id":"w13-tue-reading","name_cn":"阅读理解 · 丑小鸭变成白天鹅","type":"reading","duration":10,"passage":"To his great surprise, he looked into the water and found that he himself had grown into a beautiful white swan. His old friends were still by the lake. He was bigger and stronger than before. He could now fly high in the sky. The cat and the hen were smaller and weaker than him. At last, he was so happy that he sang a beautiful song.","passage_cn":"令他大吃一惊的是，他往水里一看，发现自己已经长成了一只美丽的白天鹅。他的老朋友们还在湖边。他比以前更大、更强壮了。现在他能在天空中飞得很高。猫和母鸡比他更小、更弱。最后，他开心极了，唱起了一首动听的歌。","questions":[{"id":"w13-tue-rd1","type":"choice","question":"What did he find in the water?","options":["He had grown into a white swan","He was still an ugly duckling","He saw a big fish","He saw his old friends"],"answer":0,"explanation_cn":"第一句 found that he himself had grown into a beautiful white swan，选 A。","explanation_en":"He found he had grown into a white swan.","qtype_cn":"细节定位"},{"id":"w13-tue-rd2","type":"choice","question":"How was he different from before?","options":["Bigger and stronger","Smaller and weaker","Shorter and quieter","Older and slower"],"answer":0,"explanation_cn":"第三句 He was bigger and stronger than before，选 A；bigger/stronger 都是比较级。","explanation_en":"He was bigger and stronger than before.","qtype_cn":"细节定位"},{"id":"w13-tue-rd3","type":"choice","question":"Who were smaller and weaker than him?","options":["The cat and the hen","The three swans","The farmers","The other ducks"],"answer":0,"explanation_cn":"第五句 The cat and the hen were smaller and weaker than him，选 A。","explanation_en":"The cat and the hen were smaller and weaker.","qtype_cn":"细节定位"},{"id":"w13-tue-rd4","type":"choice","question":"How did he feel at last?","options":["So happy that he sang","Angry and loud","Tired and sad","Afraid of the water"],"answer":0,"explanation_cn":"最后一句 he was so happy that he sang a beautiful song，选 A；so…that… 表示「如此……以至于」。","explanation_en":"He was so happy that he sang a song.","qtype_cn":"推理判断"}]},{"id":"w13-tue-grammar","name_cn":"语法 · 形容词比较级的变法（一）","type":"grammar","duration":10,"questions":[{"id":"w13-tue-gr1","type":"choice","question":"My bag is ___ than yours. (heavy)","options":["heavy","heavier","heaviest","more heavy"],"answer":1,"explanation_cn":"两者比较用比较级；heavy 以辅音+y 结尾，把 y 变 i 加 -er → heavier。口诀：辅音+y，变 y 为 i 加 er。","qtype_cn":"比较级变法"},{"id":"w13-tue-gr2","type":"choice","question":"This is ___ film I have ever seen. (interesting)","options":["interesting","more interesting","the most interesting","most interesting"],"answer":2,"explanation_cn":"I have ever seen 表示「我见过的」，范围是三者以上，用最高级；多音节词前加 the most。","qtype_cn":"最高级"},{"id":"w13-tue-gr3","type":"choice","question":"Lily is ___ student in her class. (tall)","options":["tallest","the taller","one of the tallest","one of tallest"],"answer":2,"explanation_cn":"one of the + 最高级 + 复数名词，表示「最……之一」；tall 直接加 -est。","qtype_cn":"最高级固定结构"},{"id":"w13-tue-gr4","type":"choice","question":"It is getting ___ in winter. (cold)","options":["cold and cold","colder and colder","more and more cold","coldest"],"answer":1,"explanation_cn":"比较级 and 比较级 表示「越来越……」；cold 单音节直接加 er → colder and colder。","qtype_cn":"越来越"},{"id":"w13-tue-gr5","type":"choice","question":"The Yellow River is not ___ the Yangtze River. (long)","options":["so long as","longer as","as longer as","longest as"],"answer":0,"explanation_cn":"as + 原级 + as 表示「和……一样」；否定式 not so/as + 原级 + as，not so long as = 不如……长。","qtype_cn":"原级比较"},{"id":"w13-tue-gr6","type":"choice","question":"Today is ___ than yesterday. (hot)","options":["hot","hotter","hottest","more hot"],"answer":1,"explanation_cn":"hot 是重读闭音节、末尾一个辅音 t，双写 t 再加 -er → hotter。口诀：重读闭音节，双写末尾字母加 er。","qtype_cn":"比较级变法"}]},{"id":"w13-tue-listening","name_cn":"听力 · 运动日","type":"listening","duration":5,"questions":[{"id":"w13-tue-ls1","type":"choice","question":"Listen to the dialogue. Why did the boy feel sad about sports day?","audio_text":"Girl: Tom, why are you sad? Boy: Our sports day is tomorrow, but I hurt my leg. Girl: Oh no! Boy: I can't do my favourite race now.","options":["He hurt his leg","He lost his shirt","He forgot his book","He was late"],"answer":0,"explanation_cn":"男孩说 I hurt my leg 所以伤心；对应教材听力第1题「不能参加最喜欢的活动」。"},{"id":"w13-tue-ls2","type":"choice","question":"Listen to the dialogue. What does the girl say about her tennis racket?","audio_text":"Boy: Did you get a new tennis racket? Girl: Yes! It was a gift from my aunt. Boy: Do you like it? Girl: I love it — it's exactly what I wanted!","options":["Exactly what she wanted","Something too expensive","A birthday cake","A new pair of shoes"],"answer":0,"explanation_cn":"女孩说 it's exactly what I wanted，正是她想要的；对应教材听力第2题。"},{"id":"w13-tue-ls3","type":"choice","question":"Which picture matches the sentence you hear?","audio_text":"The children are running a race on the school sports day.","options":["🏃","🎹","🖌️","📚"],"picture_options":true,"answer":0,"explanation_cn":"句子说孩子们在学校运动日赛跑，选跑步 🏃。"},{"id":"w13-tue-ls4","type":"fill","question":"Listen and fill in the blank: Our sports day is ___.","audio_text":"Our sports day is tomorrow.","answer":"tomorrow","explanation_cn":"听到 Our sports day is tomorrow，空里填 tomorrow；tomorrow 前不用介词。"}]},{"id":"w13-tue-kb","name_cn":"比较级词，敲一遍","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w13-tue-kb1","type":"fill","question":"更重的：______ [填完整单词]","answer":"heavier","explanation_cn":"heavy 变 y 为 i 加 er → heavier。"},{"id":"w13-tue-kb2","type":"fill","question":"更热的：______ [填完整单词]","answer":"hotter","explanation_cn":"hot 双写 t 加 er → hotter。"},{"id":"w13-tue-kb3","type":"fill","question":"更冷的：______ [填完整单词]","answer":"colder","explanation_cn":"cold 直接加 er → colder。"},{"id":"w13-tue-kb4","type":"fill","question":"更长的：______ [填完整单词]","answer":"longer","explanation_cn":"long 直接加 er → longer。"}]}]},{"day_cn":"周三","day_en":"Wednesday","is_speaking_day":true,"total_duration":51,"theme_cn":"丑小鸭（下）高频词 + 跑步博客阅读轮换 + 键盘拼写","modules":[{"id":"w13-wed-speaking","name_cn":"AI口语练习","type":"speaking","duration":30,"questions":[{"id":"w13-wed-sp1","type":"choice","sentence":"Do you like running with a friend?","sentence_cn":"你喜欢和朋友一起跑步吗？","options":["Yes, it is more fun with a friend","No, I never run","I only run at night","I like swimming better than running"],"answer":0,"pronunciation_tips":"friend 里 fr 连读 /frend/；more fun 里 more 的 ore 读 /ɔː/","explanation_cn":"问是否喜欢和朋友跑步，A 用 more fun（比较级）说得最自然；B/C/D 答非所问或不合常理。","answer_cn_hint":"用 Yes, it is more… with a friend 说出理由。","options_cn":["喜欢，和朋友一起更有趣","不，我从不跑步","我只在晚上跑步","比起跑步我更喜欢游泳"]},{"id":"w13-wed-sp2","type":"choice","sentence":"Who is Holly's running partner?","sentence_cn":"Holly 的跑步搭档是谁？","options":["Her cousin Mandy","Her brother","Her father","Her teacher"],"answer":0,"pronunciation_tips":"cousin 重音在 cou /ˈkʌzn/，词尾 son 读 /zn/；partner 重音在 part","explanation_cn":"原文 my best running partner these days is my cousin Mandy，选 A。","answer_cn_hint":"用 Her running partner is… 说出是谁。","options_cn":["她的表姐 Mandy","她哥哥","她爸爸","她老师"]},{"id":"w13-wed-sp3","type":"choice","sentence":"Why doesn't Holly run with her brother often?","sentence_cn":"为什么 Holly 不常和哥哥一起跑？","options":["He is much faster than her","He is too young","He lives far away","He does not like sports"],"answer":0,"pronunciation_tips":"faster 里 a 读 /ɑː/，than 弱读 /ðən/；much 修饰比较级表示「……得多」","explanation_cn":"原文 he's much faster than me，哥哥快得多，所以不常一起跑，选 A。much 用来加强比较级。","answer_cn_hint":"用 He is much faster than… 说出原因。","options_cn":["他比她快得多","他太小了","他住得很远","他不喜欢运动"]},{"id":"w13-wed-sp4","type":"choice","sentence":"What does Holly do when it rains?","sentence_cn":"下雨时 Holly 做什么？","options":["She goes to the gym or swims","She stays in bed","She runs in the rain","She watches TV all day"],"answer":0,"pronunciation_tips":"gym 读 /dʒɪm/，g 发 /dʒ/；swims 里 sw 连读 /swɪmz/","explanation_cn":"原文 So I go to the gym, or I play badminton… I sometimes swim，选 A。","answer_cn_hint":"用 She goes to… or… 说出她做的事。","options_cn":["她去健身房或游泳","她躺在床上","她在雨里跑","她看一整天电视"]},{"id":"w13-wed-sp5","type":"choice","sentence":"What does Holly want to try soon?","sentence_cn":"Holly 想很快尝试什么？","options":["A 25 km race","A new school","A long holiday","A swimming pool"],"answer":0,"pronunciation_tips":"race 读 /reɪs/，a_e 读长音 /eɪ/；soon 里 oo 读长音 /uː/","explanation_cn":"原文 I'd really like to try a 25 km race soon，选 A。","answer_cn_hint":"用 She wants to try… 说出她的目标。","options_cn":["一场 25 公里比赛","一所新学校","一个长假","一个游泳池"]}]},{"id":"w13-wed-vocab","name_cn":"高频词汇","type":"vocabulary_game","duration":5,"words":[{"word":"swan","phonetic":"/swɒn/","meaning":"天鹅","emoji":"🦢","example_en":"Three white swans are swimming on the lake.","example_cn":"三只白天鹅正在湖上游水。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🦢","🫵","☝️","💧"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["💧","👥","🫵","🦢"],"answer":3},{"type":"meaning_choice","prompt":"swan 是什么意思？（1/2）","options":["他们；她们；它们","你；你们","天鹅","那；那个（引出从句）"],"answer":2},{"type":"meaning_choice","prompt":"swan 是什么意思？（2/2）","options":["那；那个（引出从句）","他们；她们；它们","天鹅","水；水面"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: s__n","answer":"wa"}],"letters":["s","w","a","n"],"syllables":["swan"],"hint_cn":"脖子长长、会游泳的大白鸟"},{"word":"that","phonetic":"/ðæt/","meaning":"那；那个（引出从句）","emoji":"☝️","example_en":"I know that running is good for me.","example_cn":"我知道跑步对我有好处。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["☝️","👥","🦢","💧"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🫵","🦢","☝️","👥"],"answer":2},{"type":"meaning_choice","prompt":"that 是什么意思？（1/2）","options":["天鹅","那；那个（引出从句）","水；水面","他们；她们；它们"],"answer":1},{"type":"meaning_choice","prompt":"that 是什么意思？（2/2）","options":["水；水面","他们；她们；它们","那；那个（引出从句）","你；你们"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: t__t","answer":"ha"}],"letters":["t","h","a","t"],"syllables":["that"],"hint_cn":"指远处的东西，也常用来引出一句话"},{"word":"they","phonetic":"/ðeɪ/","meaning":"他们；她们；它们","emoji":"👥","example_en":"They give me great advice.","example_cn":"他们给我很好的建议。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["💧","👥","🫵","🦢"],"answer":1},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["👥","🦢","💧","☝️"],"answer":0},{"type":"meaning_choice","prompt":"they 是什么意思？（1/2）","options":["水；水面","你；你们","他们；她们；它们","那；那个（引出从句）"],"answer":2},{"type":"meaning_choice","prompt":"they 是什么意思？（2/2）","options":["他们；她们；它们","你；你们","水；水面","天鹅"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: t__y","answer":"he"}],"letters":["t","h","e","y"],"syllables":["they"],"hint_cn":"指代好几个人或东西"},{"word":"water","phonetic":"/ˈwɔːtə(r)/","meaning":"水；水面","emoji":"💧","example_en":"The swans moved on the water.","example_cn":"天鹅在水面上游动。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["☝️","🦢","💧","🫵"],"answer":2},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🦢","🫵","☝️","💧"],"answer":3},{"type":"meaning_choice","prompt":"water 是什么意思？（1/2）","options":["水；水面","天鹅","你；你们","他们；她们；它们"],"answer":0},{"type":"meaning_choice","prompt":"water 是什么意思？（2/2）","options":["水；水面","那；那个（引出从句）","天鹅","他们；她们；它们"],"answer":0},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: w__er","answer":"at"}],"letters":["w","a","t","e","r"],"syllables":["wa","ter"],"hint_cn":"喝的、游泳用的透明液体"},{"word":"you","phonetic":"/juː/","meaning":"你；你们","emoji":"🫵","example_en":"Do you like running?","example_cn":"爱跑步吗？","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["💧","🫵","🦢","☝️"],"answer":1},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🫵","☝️","🦢","💧"],"answer":0},{"type":"meaning_choice","prompt":"you 是什么意思？（1/2）","options":["水；水面","你；你们","他们；她们；它们","那；那个（引出从句）"],"answer":1},{"type":"meaning_choice","prompt":"you 是什么意思？（2/2）","options":["天鹅","你；你们","他们；她们；它们","那；那个（引出从句）"],"answer":1},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: y__u","answer":"o"}],"letters":["y","o","u"],"syllables":["you"],"hint_cn":"说话时对着的那个人"}]},{"id":"w13-wed-reading","name_cn":"阅读理解 · 我最喜欢的运动（跑步博客）","type":"reading","duration":10,"passage":"Everyone in my family enjoys running, including me! But it's hard to find someone to run with. My brother is much faster than me, and my dad is too busy. So my best running partner is my cousin Mandy. When it rains, I still want to keep fit. So I go to the gym, or I play badminton with Mum, and I sometimes swim in the local pool — that's what I like the most!","passage_cn":"我们家每个人都喜欢跑步，包括我！但很难找到一起跑的人。我哥哥比我快得多，我爸爸又太忙。所以我最好的跑步搭档是表姐 Mandy。下雨时我仍然想保持健康。所以我去健身房，或者和妈妈打羽毛球，有时还在当地泳池游泳——那是我最喜欢的！","questions":[{"id":"w13-wed-rd1","type":"choice","question":"Who is much faster than Holly?","options":["Her brother","Her cousin","Her mum","Her friend"],"answer":0,"explanation_cn":"第三句 My brother is much faster than me，哥哥比她快得多，选 A。","explanation_en":"Her brother is much faster than her.","qtype_cn":"细节定位"},{"id":"w13-wed-rd2","type":"choice","question":"Why is Mandy the best running partner?","options":["Because others are busy or too fast","Because she is a teacher","Because she lives nearby","Because she has a car"],"answer":0,"explanation_cn":"哥哥太快、爸爸太忙，所以表姐成了最佳搭档，选 A。方法：联系前两句推断。","explanation_en":"Because her brother is too fast and her dad is too busy.","qtype_cn":"推理判断"},{"id":"w13-wed-rd3","type":"choice","question":"What does Holly like the most when it rains?","options":["Swimming in the local pool","Playing badminton","Going to the gym","Running at home"],"answer":0,"explanation_cn":"最后 I sometimes swim in the local pool. That's what I like the most，选 A。","explanation_en":"She likes swimming in the local pool the most.","qtype_cn":"细节定位"},{"id":"w13-wed-rd4","type":"choice","question":"In 'keep fit', what does 'fit' mean?","options":["Healthy and strong","Tired","Busy","Happy"],"answer":0,"explanation_cn":"keep fit 是固定搭配「保持健康」，fit 指身体健康强壮，选 A。","explanation_en":"Keep fit means stay healthy and strong.","qtype_cn":"词义猜测"}]},{"id":"w13-wed-kb","name_cn":"今天学的词，敲一遍（看音标写单词）","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w13-wed-kb1","type":"fill","question":"/nɒt/ 不 [填完整单词]","answer":"not","explanation_cn":"音标 /nɒt/ → not；o 读短音 /ɒ/。"},{"id":"w13-wed-kb2","type":"fill","question":"/ðæt/ 那；那个 [填完整单词]","answer":"that","explanation_cn":"音标 /ðæt/ → that；th 读浊音 /ð/。"},{"id":"w13-wed-kb3","type":"fill","question":"/ðeɪ/ 他们 [填完整单词]","answer":"they","explanation_cn":"音标 /ðeɪ/ → they；ey 读长音 /eɪ/。"},{"id":"w13-wed-kb4","type":"fill","question":"/ˈwɔːtə(r)/ 水 [填完整单词]","answer":"water","explanation_cn":"音标 /ˈwɔːtə(r)/ → water；wa 读 /wɔː/。"}]}]},{"day_cn":"周四","day_en":"Thursday","is_speaking_day":false,"total_duration":31,"theme_cn":"跑步博客阅读轮换 + 时间介词 at/in/on + 运动听力 + 键盘拼写","modules":[{"id":"w13-thu-reading","name_cn":"阅读理解 · 我的跑步博客","type":"reading","duration":10,"passage":"I also write a blog about running. I began it because I liked writing posts about the things I do. Now lots of people follow my blog and give me great advice! Some even say they've started running after reading my blog. Not all my friends are interested in running, but they always want to know about my latest runs. I'd like to improve my running so I can enter more races, but I've never won anything.","passage_cn":"我还写了一个关于跑步的博客。我开始写它是因为我喜欢写关于我所做之事的帖子。现在很多人关注我的博客并给我很好的建议！有些人甚至说他们读了博客后开始跑步了。我并不是所有朋友都对跑步感兴趣，但他们总想知道我最近的跑步情况。我想提高跑步水平以便参加更多比赛，但我从没赢过。","questions":[{"id":"w13-thu-rd1","type":"choice","question":"Why did Holly start a running blog?","options":["She liked writing posts about her life","She wanted to win a race","Her teacher asked her to","She had nothing else to do"],"answer":0,"explanation_cn":"第二句 because I liked writing posts about the things I do，选 A。","explanation_en":"She liked writing posts about her life.","qtype_cn":"细节定位"},{"id":"w13-thu-rd2","type":"choice","question":"What do readers give Holly?","options":["Great advice","New running shoes","Race tickets","Blog pictures"],"answer":0,"explanation_cn":"第三句 they give me great advice，读者给她好建议，选 A。","explanation_en":"They give her great advice.","qtype_cn":"细节定位"},{"id":"w13-thu-rd3","type":"choice","question":"What does 'improve' mean in the last part?","options":["Make something better","Make something worse","Give something up","Write something down"],"answer":0,"explanation_cn":"I'd like to improve my running so I can enter more races，想让跑步更好以便参加更多比赛，improve = 改进、提高，选 A。","explanation_en":"Improve means make something better.","qtype_cn":"词义猜测"},{"id":"w13-thu-rd4","type":"choice","question":"Has Holly ever won a race?","options":["No, she never has","Yes, many times","Yes, a 25 km one","The story doesn't say"],"answer":0,"explanation_cn":"最后一句 I've never won anything，她从没赢过，选 A。never 表否定。","explanation_en":"She has never won anything.","qtype_cn":"推理判断"}]},{"id":"w13-thu-grammar","name_cn":"语法 · 时间介词 at / in / on","type":"grammar","duration":10,"questions":[{"id":"w13-thu-gr1","type":"choice","question":"We go to school ___ Monday morning.","options":["in","on","at","for"],"answer":1,"explanation_cn":"具体某一天的上午用 on：on Monday morning。口诀：某天用 on。","qtype_cn":"时间介词"},{"id":"w13-thu-gr2","type":"choice","question":"Holly goes running ___ the weekend.","options":["on","in","at","by"],"answer":2,"explanation_cn":"at the weekend 是固定搭配「在周末」，用 at。","qtype_cn":"固定搭配"},{"id":"w13-thu-gr3","type":"choice","question":"Many people run ___ summer evenings.","options":["at","on","in","with"],"answer":2,"explanation_cn":"泛指某个季节的晚上用 in：in summer evenings。口诀：季节、月份用 in。","qtype_cn":"时间介词"},{"id":"w13-thu-gr4","type":"choice","question":"The race starts ___ 10:30 a.m.","options":["at","in","on","to"],"answer":0,"explanation_cn":"具体时间点用 at：at 10:30 a.m.。口诀：钟点用 at。","qtype_cn":"时间介词"},{"id":"w13-thu-gr5","type":"fill","question":"I'm free ___ Friday afternoon. (改错: in Friday afternoon)","answer":"on","explanation_cn":"教材改错题：I'm free in Monday afternoon 是错的。星期五下午是具体某天的下午，要用 on，不能用 in。","qtype_cn":"改错"},{"id":"w13-thu-gr6","type":"fill","question":"We can meet ___ 5 o'clock. (改错: in 5 o'clock)","answer":"at","explanation_cn":"教材改错题：We can meet in 5 o'clock 是错的。5 点是具体时间点，要用 at。","qtype_cn":"改错"}]},{"id":"w13-thu-listening","name_cn":"听力 · 冬日运动","type":"listening","duration":5,"questions":[{"id":"w13-thu-ls1","type":"choice","question":"Listen to the dialogue. Which activity did the boy like best on holiday?","audio_text":"Girl: How was your winter sports holiday? Boy: Great! I tried skiing and walking in the mountains. Girl: Which did you like best? Boy: Snowboarding — it was the most exciting!","options":["Snowboarding","Skiing","Walking in the mountains","Swimming"],"answer":0,"explanation_cn":"男孩说 Snowboarding — it was the most exciting，最喜欢单板滑雪；对应教材听力第3题。"},{"id":"w13-thu-ls2","type":"choice","question":"Listen to the dialogue. Where is the girl now?","audio_text":"Dad: Hello, where are you now? Girl: Hi Dad, I'm at the gym with my friend. Dad: Don't be too late. Girl: OK, see you soon!","options":["At the gym","At the pool","At the park","At school"],"answer":0,"explanation_cn":"女孩说 I'm at the gym，她在健身房；对应教材听力第4题。"},{"id":"w13-thu-ls3","type":"choice","question":"Which picture matches the sentence you hear?","audio_text":"The boy is snowboarding down the snowy mountain.","options":["🏂","🚴","🏊","⚽"],"picture_options":true,"answer":0,"explanation_cn":"句子说男孩在雪山上单板滑雪，选 🏂。"},{"id":"w13-thu-ls4","type":"fill","question":"Listen and fill in the blank: The girl is at the ___ now.","audio_text":"The girl is at the gym now.","answer":"gym","explanation_cn":"听到 The girl is at the gym now，空里填 gym；at the gym 用介词 at。"}]},{"id":"w13-thu-kb","name_cn":"运动词，敲一遍","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w13-thu-kb1","type":"fill","question":"跑步：r___ [填完整单词]","answer":"run","explanation_cn":"run 跑步；u 读短音 /ʌ/。"},{"id":"w13-thu-kb2","type":"fill","question":"游泳：sw___ [填完整单词]","answer":"swim","explanation_cn":"swim 游泳；sw 连读 /sw/。"},{"id":"w13-thu-kb3","type":"fill","question":"比赛：r___ [填完整单词]","answer":"race","explanation_cn":"race 比赛；a_e 读长音 /eɪ/。"},{"id":"w13-thu-kb4","type":"fill","question":"健身房：g___ [填完整单词]","answer":"gym","explanation_cn":"gym 健身房；g 读 /dʒ/。"}]}]},{"day_cn":"周五","day_en":"Friday","is_speaking_day":false,"total_duration":46,"theme_cn":"最高级 + 同义句改写 + 运动听力 + KET 词汇 + 运动邀请信作文 + 键盘拼写","modules":[{"id":"w13-fri-grammar","name_cn":"语法 · 最高级变法与同义句改写","type":"grammar","duration":10,"questions":[{"id":"w13-fri-gr1","type":"choice","question":"This room is ___ than that one. (big)","options":["big","bigger","biggest","more big"],"answer":1,"explanation_cn":"big 是重读闭音节、末尾一个辅音 g，双写 g 加 -er → bigger。口诀：重读闭音节，双写末尾字母。","qtype_cn":"比较级变法"},{"id":"w13-fri-gr2","type":"choice","question":"My sister is much ___ than me. (thin)","options":["thin","thinner","thinnest","more thin"],"answer":1,"explanation_cn":"thin 双写 n 加 -er → thinner；much 修饰比较级，表示「……得多」。","qtype_cn":"比较级变法"},{"id":"w13-fri-gr3","type":"choice","question":"This is ___ book I have ever read. (bad)","options":["bad","worse","worst","the worst"],"answer":3,"explanation_cn":"I have ever read 是三者以上范围，用最高级；bad 的最高级是不规则 the worst，前面要有 the。","qtype_cn":"不规则最高级"},{"id":"w13-fri-gr4","type":"choice","question":"The more you practice, the ___ you will be. (good)","options":["good","better","best","well"],"answer":1,"explanation_cn":"the + 比较级, the + 比较级 表示「越……越……」；good 的比较级是不规则 better。","qtype_cn":"越…越…"},{"id":"w13-fri-gr5","type":"fill","question":"This river is longer than that one. → That river isn't ___ ___ ___ this one.","answer":"so long as","explanation_cn":"同义句改写：A longer than B = B isn't as/so long as A。原级比较用 as + 原级 + as，否定用 not so/as…as。","qtype_cn":"同义句改写"},{"id":"w13-fri-gr6","type":"fill","question":"No other student in my class is taller than Tom. → Tom is ___ ___ student in our class.","answer":"the tallest","explanation_cn":"同义句改写：没人比 Tom 更高 = Tom 是最高的。用 the + 最高级 the tallest。","qtype_cn":"同义句改写"},{"id":"w13-fri-gr7","type":"fill","question":"This is the most interesting book I have. → This book is ___ ___ than any other one I have.","answer":"more interesting","explanation_cn":"同义句改写：最高级 the most interesting = 比较级 more interesting than any other（比其他任何一本都更有趣）。","qtype_cn":"同义句改写"}]},{"id":"w13-fri-listening","name_cn":"听力 · 曲棍球比赛","type":"listening","duration":5,"questions":[{"id":"w13-fri-ls1","type":"choice","question":"Listen to the dialogue. Why do they think their team may win the match?","audio_text":"Boy: Our hockey match is this afternoon. Girl: Will we win? Boy: I think so — we've done lots of practice! Girl: Great, let's play our best.","options":["They have done lots of practice","They have new shirts","They are taller","The other team is absent"],"answer":0,"explanation_cn":"男孩说 we've done lots of practice，因为练得多所以可能赢；对应教材听力第5题。"},{"id":"w13-fri-ls2","type":"choice","question":"Listen to the dialogue. What will the girl bring to the sports day?","audio_text":"Boy: What will you bring to the sports day? Girl: I'll bring my new tennis racket. Boy: Cool! I'll bring a ball.","options":["A tennis racket","A football","A cake","A book"],"answer":0,"explanation_cn":"女孩说 I'll bring my new tennis racket，她带网球拍。"},{"id":"w13-fri-ls3","type":"choice","question":"Which picture matches the sentence you hear?","audio_text":"The children are playing hockey on the field after school.","options":["🏑","🎾","🏀","⚽"],"picture_options":true,"answer":0,"explanation_cn":"句子说孩子们在球场打曲棍球，选曲棍球 🏑。"},{"id":"w13-fri-ls4","type":"fill","question":"Listen and fill in the blank: We've done lots of ___ for the match.","audio_text":"We've done lots of practice for the match.","answer":"practice","explanation_cn":"听到 we've done lots of practice，空里填 practice；practice 是不可数名词。"}]},{"id":"w13-fri-ket_pet","name_cn":"KET/PET题型","type":"ket_pet","duration":10,"questions":[{"id":"w13-fri-kp1","type":"choice","question":"KET: You do this to keep your body strong and healthy. → ___","options":["exercise","homework","breakfast","holiday"],"answer":0,"explanation_cn":"让身体强壮健康做的事是 exercise 锻炼；homework 作业、breakfast 早餐、holiday 假期都不合。"},{"id":"w13-fri-kp2","type":"choice","question":"KET: A game that two or more people play to win. → ___","options":["sport","book","song","picture"],"answer":0,"explanation_cn":"人们为了赢而进行的活动是 sport 运动；其余是书、歌、画。"},{"id":"w13-fri-kp3","type":"choice","question":"KET: My brother runs much ___ than me. (fast)","options":["fast","faster","fastest","more fast"],"answer":1,"explanation_cn":"than 前用比较级，fast 直接加 er → faster；much 加强比较级。"},{"id":"w13-fri-kp4","type":"choice","question":"KET: She is the ___ runner in our school. (good)","options":["good","better","best","the best"],"answer":3,"explanation_cn":"the…in our school 是三者以上范围，用最高级；good 的最高级是 the best，别漏 the。"},{"id":"w13-fri-kp5","type":"choice","question":"KET: We go running ___ the morning.","options":["at","in","on","by"],"answer":1,"explanation_cn":"泛指上午用 in the morning；具体某天上午才用 on。口诀：上下午晚上用 in。"}]},{"id":"w13-fri-writing","name_cn":"背诵作文 · 写给 Tom 的运动日邀请信","type":"writing_template","duration":15,"title":"Dear Tom（运动日邀请信 · 全文背默）","requirement_cn":"先把整封信读三遍，再把 5 个词填回去，最后背诵全文。五个空全用比较级和最高级！","keywords":["Friday","more fun","faster","swim","best"],"keywords_cn":["星期五","更有趣","更快","游泳","最好的"],"template":"Dear Tom, our sports day is on {{1}}. Running is much {{2}} with a friend. I can run {{3}} than before. We will also {{4}} in the local pool. Please come — it will be the {{5}} day! Yours, Amy","blanks":[{"id":1,"hint_cn":"星期五","hint_en":"Friday","answer":"Friday"},{"id":2,"hint_cn":"更有趣","hint_en":"more fun","answer":"more fun"},{"id":3,"hint_cn":"更快","hint_en":"faster","answer":"faster"},{"id":4,"hint_cn":"游泳","hint_en":"swim","answer":"swim"},{"id":5,"hint_cn":"最好的","hint_en":"best","answer":"best"}],"full_text":"Dear Tom, our sports day is on Friday. Running is much more fun with a friend. I can run faster than before. We will also swim in the local pool. Please come — it will be the best day! Yours, Amy","full_text_cn":"亲爱的Tom，我们的运动日在星期五。和朋友一起跑步有趣得多。我能比以前跑得更快。我们还会在当地的泳池游泳。请来吧——那会是最好的一天！你的，Amy","explanation_cn":"邀请信三件事：说清时间（on Friday，具体某天用 on）、用比较级说好处（more fun、faster than before）、最后热情邀请（Please come… the best day）。比较级 faster 和最高级 the best 都要带标志词 than / the。","explanation_en":"An invitation letter tells when (on Friday), uses comparatives (more fun, faster than), and ends warmly with the superlative 'the best day'."},{"id":"w13-fri-kb","name_cn":"最高级词，敲一遍","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w13-fri-kb1","type":"fill","question":"更大的：______ [填完整单词]","answer":"bigger","explanation_cn":"big 双写 g 加 er → bigger。"},{"id":"w13-fri-kb2","type":"fill","question":"更瘦的：______ [填完整单词]","answer":"thinner","explanation_cn":"thin 双写 n 加 er → thinner。"},{"id":"w13-fri-kb3","type":"fill","question":"最好的：______ [填完整单词]","answer":"best","explanation_cn":"good 的最高级是不规则变化 best。"},{"id":"w13-fri-kb4","type":"fill","question":"最坏的：______ [填完整单词]","answer":"worst","explanation_cn":"bad 的最高级是不规则变化 worst。"}]}]},{"day_cn":"周六","day_en":"Saturday","is_speaking_day":true,"total_duration":51,"theme_cn":"丑小鸭（下）中频词 + 故事阅读轮换 + 键盘拼写","modules":[{"id":"w13-sat-speaking","name_cn":"AI口语练习","type":"speaking","duration":30,"questions":[{"id":"w13-sat-sp1","type":"choice","sentence":"What did the duckling wish at the lake?","sentence_cn":"小鸭在湖边许了什么愿？","options":["To be as lovely as the swans","To be a big cat","To fly to the moon","To find some eggs"],"answer":0,"pronunciation_tips":"wish 里 sh 读 /ʃ/；lovely 里 ve 弱读，重音在 love /ˈlʌvli/","explanation_cn":"原文 He wished he could be as lovely as them，选 A。as…as 表示「和……一样」。","answer_cn_hint":"用 He wished to be as… as… 说出他的愿望。","options_cn":["像天鹅一样可爱","变成一只大猫","飞到月亮上","找到一些蛋"]},{"id":"w13-sat-sp2","type":"choice","sentence":"Can the duckling lay eggs?","sentence_cn":"小鸭会下蛋吗？","options":["No, he can't","Yes, he can","Yes, many eggs","Only in summer"],"answer":0,"pronunciation_tips":"lay 读 /leɪ/，与 day 押韵；can't 里 a 读 /ɑː/，t 不发出","explanation_cn":"原文 he could not purr or lay eggs，小鸭不会下蛋，选 A。could 是 can 的过去式。","answer_cn_hint":"用 No, he can't. He could not… 回答。","options_cn":["不，他不会","是的，他会","会，下很多蛋","只在夏天会"]},{"id":"w13-sat-sp3","type":"choice","sentence":"Where did he see the beautiful swans?","sentence_cn":"他在哪里看见美丽的天鹅？","options":["At a lake","In a shop","On a mountain","At home"],"answer":0,"pronunciation_tips":"lake 读 /leɪk/，a_e 读长音 /eɪ/；swans 里 w 不发音 /swɒnz/","explanation_cn":"原文 arrived at a lake and saw three beautiful white swans，选 A。","answer_cn_hint":"用 He saw them at a… 说出地点。","options_cn":["在一个湖边","在商店里","在山上","在家里"]},{"id":"w13-sat-sp4","type":"choice","sentence":"Was the duckling happy at the end?","sentence_cn":"故事结尾小鸭开心吗？","options":["Yes, very happy","No, very sad","No, he was angry","He was sleepy"],"answer":0,"pronunciation_tips":"happy 里 pp 只读一个 /p/；end 里 e 读 /e/","explanation_cn":"原文 He was so happy that he could now fly high，选 A。","answer_cn_hint":"用 Yes, he was very happy 回答。","options_cn":["是的，非常开心","不，很难过","不，他很生气","他困了"]},{"id":"w13-sat-sp5","type":"choice","sentence":"What can the swan do now?","sentence_cn":"现在天鹅能做什么？","options":["Fly high","Lay big eggs","Pur like a cat","Swim under the sand"],"answer":0,"pronunciation_tips":"fly 里 fl 连读 /flaɪ/；high 与 fly 押韵 /haɪ/","explanation_cn":"原文 he could now fly high，选 A。fly high 是「飞得高」。","answer_cn_hint":"用 It can fly high 回答。","options_cn":["飞得很高","下很大的蛋","像猫一样打呼噜","在沙子下游泳"]}]},{"id":"w13-sat-vocab","name_cn":"高频词汇","type":"vocabulary_game","duration":5,"words":[{"word":"cat","phonetic":"/kæt/","meaning":"猫","emoji":"🐱","example_en":"The cat refused to let him stay.","example_cn":"它拒绝让他留下。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🐱","🕊️","🥚","🏞️"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🕊️","🐱","🏞️","🥚"],"answer":1},{"type":"meaning_choice","prompt":"cat 是什么意思？（1/2）","options":["湖泊","蛋；鸡蛋","下（蛋）；放置","猫"],"answer":3},{"type":"meaning_choice","prompt":"cat 是什么意思？（2/2）","options":["蛋；鸡蛋","猫","下（蛋）；放置","湖泊"],"answer":1},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: c__t","answer":"a"}],"letters":["c","a","t"],"syllables":["cat"],"hint_cn":"会打呼噜、喵喵叫的小动物"},{"word":"egg","phonetic":"/eɡ/","meaning":"蛋；鸡蛋","emoji":"🥚","example_en":"The hen can lay an egg.","example_cn":"母鸡每天下一个。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🐔","🕊️","🐱","🥚"],"answer":3},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🐱","🏞️","🕊️","🥚"],"answer":3},{"type":"meaning_choice","prompt":"egg 是什么意思？（1/2）","options":["猫","下（蛋）；放置","蛋；鸡蛋","湖泊"],"answer":2},{"type":"meaning_choice","prompt":"egg 是什么意思？（2/2）","options":["猫","飞行","湖泊","蛋；鸡蛋"],"answer":3},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: e__g","answer":"g"}],"letters":["e","g","g"],"syllables":["egg"],"hint_cn":"母鸡生下来的、圆圆的东西"},{"word":"fly","phonetic":"/flaɪ/","meaning":"飞行","emoji":"🕊️","example_en":"The swan can fly high.","example_cn":"天鹅能飞得很高。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🏞️","🐔","🥚","🕊️"],"answer":3},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🐔","🕊️","🏞️","🐱"],"answer":1},{"type":"meaning_choice","prompt":"fly 是什么意思？（1/2）","options":["下（蛋）；放置","蛋；鸡蛋","猫","飞行"],"answer":3},{"type":"meaning_choice","prompt":"fly 是什么意思？（2/2）","options":["下（蛋）；放置","湖泊","蛋；鸡蛋","飞行"],"answer":3},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: f__y","answer":"l"}],"letters":["f","l","y"],"syllables":["fly"],"hint_cn":"像鸟一样在天上滑翔"},{"word":"lake","phonetic":"/leɪk/","meaning":"湖泊","emoji":"🏞️","example_en":"Three swans swim on the lake.","example_cn":"三只天鹅在湖上游泳。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🏞️","🕊️","🐔","🥚"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🏞️","🕊️","🥚","🐱"],"answer":0},{"type":"meaning_choice","prompt":"lake 是什么意思？（1/2）","options":["湖泊","蛋；鸡蛋","猫","下（蛋）；放置"],"answer":0},{"type":"meaning_choice","prompt":"lake 是什么意思？（2/2）","options":["飞行","猫","湖泊","下（蛋）；放置"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: l__e","answer":"ak"}],"letters":["l","a","k","e"],"syllables":["lake"],"hint_cn":"一大片被陆地围住的水"},{"word":"lay","phonetic":"/leɪ/","meaning":"下（蛋）；放置","emoji":"🐔","example_en":"The hen can lay eggs.","example_cn":"母鸡会下蛋。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🥚","🏞️","🐔","🕊️"],"answer":2},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🕊️","🥚","🐔","🏞️"],"answer":2},{"type":"meaning_choice","prompt":"lay 是什么意思？（1/2）","options":["猫","下（蛋）；放置","湖泊","飞行"],"answer":1},{"type":"meaning_choice","prompt":"lay 是什么意思？（2/2）","options":["飞行","下（蛋）；放置","猫","蛋；鸡蛋"],"answer":1},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: l__y","answer":"a"}],"letters":["l","a","y"],"syllables":["lay"],"hint_cn":"母鸡生出蛋来；或把东西轻轻放下"}]},{"id":"w13-sat-reading","name_cn":"阅读理解 · 丑小鸭的愿望","type":"reading","duration":10,"passage":"The ugly duckling was very sad. The cat and the hen did not want him and said, 'You don't belong here.' He could not purr like a cat or lay eggs like a hen. One day, he saw three lovely white swans on the lake and wished he could be like them. But he did not know he was already a young swan. He looked into the water and saw a beautiful white swan looking back at him.","passage_cn":"丑小鸭非常伤心。猫和母鸡不想要他，还说：「你不属于这里。」他不会像猫那样打呼噜，也不会像母鸡那样下蛋。有一天，他在湖上看见三只可爱的白天鹅，希望自己也能像它们一样。但他不知道自己已经是一只小天鹅了。他往水里一看，看见一只美丽的白天鹅正望着他。","questions":[{"id":"w13-sat-rd1","type":"choice","question":"Why was the duckling sad at first?","options":["The cat and hen did not want him","He lost his home","He was hungry","He could not swim"],"answer":0,"explanation_cn":"开头说猫和母鸡不想要他、说他不属这里，所以他伤心，选 A。","explanation_en":"The cat and the hen did not want him.","qtype_cn":"推理判断"},{"id":"w13-sat-rd2","type":"choice","question":"What could he not do?","options":["Purr or lay eggs","Swim or fly","Run or jump","Sing or dance"],"answer":0,"explanation_cn":"原文 He could not purr like a cat or lay eggs like a hen，选 A。","explanation_en":"He could not purr or lay eggs.","qtype_cn":"细节定位"},{"id":"w13-sat-rd3","type":"choice","question":"In 'belong here', what does 'belong' mean?","options":["Be accepted in this place","Leave this place","Buy things here","Sleep here"],"answer":0,"explanation_cn":"猫和母鸡说 You don't belong here，意思是「你不属于这里、这里不接纳你」，选 A。","explanation_en":"Belong means be accepted in a place.","qtype_cn":"词义猜测"},{"id":"w13-sat-rd4","type":"choice","question":"What did he see in the water at last?","options":["A beautiful white swan","An ugly duckling","A big fish","His old friend"],"answer":0,"explanation_cn":"最后一句 saw a beautiful white swan looking back at him，他看见一只白天鹅回望着他——其实就是他自己，选 A。","explanation_en":"He saw a beautiful white swan in the water.","qtype_cn":"细节定位"}]},{"id":"w13-sat-kb","name_cn":"今天学的词，敲一遍（看音标写单词）","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w13-sat-kb1","type":"fill","question":"/kæt/ 猫 [填完整单词]","answer":"cat","explanation_cn":"音标 /kæt/ → cat；a 读短音 /æ/。"},{"id":"w13-sat-kb2","type":"fill","question":"/eɡ/ 蛋 [填完整单词]","answer":"egg","explanation_cn":"音标 /eɡ/ → egg；e 读短音 /e/。"},{"id":"w13-sat-kb3","type":"fill","question":"/flaɪ/ 飞 [填完整单词]","answer":"fly","explanation_cn":"音标 /flaɪ/ → fly；y 读 /aɪ/。"},{"id":"w13-sat-kb4","type":"fill","question":"/leɪk/ 湖泊 [填完整单词]","answer":"lake","explanation_cn":"音标 /leɪk/ → lake；a_e 读长音 /eɪ/。"}]}]},{"day_cn":"周日","day_en":"Sunday","is_speaking_day":false,"total_duration":21,"theme_cn":"丑小鸭（下）高频词 + 完形填空（丑小鸭故事）+ 键盘拼写","modules":[{"id":"w13-sun-vocab","name_cn":"高频词汇","type":"vocabulary_game","duration":5,"words":[{"word":"lovely","phonetic":"/ˈlʌvli/","meaning":"可爱的；美丽的","emoji":"🦢","example_en":"The white swans were so lovely.","example_cn":"白天鹅非常可爱。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["💪","🌟","🙅","🦢"],"answer":3},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🙅","🦢","💪","🐔"],"answer":1},{"type":"meaning_choice","prompt":"lovely 是什么意思？（1/2）","options":["希望；愿望","母鸡","可爱的；美丽的","不喜欢；厌恶"],"answer":2},{"type":"meaning_choice","prompt":"lovely 是什么意思？（2/2）","options":["希望；愿望","能（can 的过去式）","母鸡","可爱的；美丽的"],"answer":3},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: lo__ly","answer":"ve"}],"letters":["l","o","v","e","l","y"],"syllables":["love","ly"],"hint_cn":"看着让人喜欢、很美的"},{"word":"wish","phonetic":"/wɪʃ/","meaning":"希望；愿望","emoji":"🌟","example_en":"He wished he could be a swan.","example_cn":"他希望自己能变成天鹅。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🦢","🙅","💪","🌟"],"answer":3},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🙅","💪","🐔","🌟"],"answer":3},{"type":"meaning_choice","prompt":"wish 是什么意思？（1/2）","options":["能（can 的过去式）","希望；愿望","不喜欢；厌恶","母鸡"],"answer":1},{"type":"meaning_choice","prompt":"wish 是什么意思？（2/2）","options":["能（can 的过去式）","不喜欢；厌恶","可爱的；美丽的","希望；愿望"],"answer":3},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: w__h","answer":"is"}],"letters":["w","i","s","h"],"syllables":["wish"],"hint_cn":"心里很想要某件事发生"},{"word":"could","phonetic":"/kʊd/","meaning":"能（can 的过去式）","emoji":"💪","example_en":"He could not lay eggs.","example_cn":"他不会下蛋。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["💪","🦢","🙅","🌟"],"answer":0},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["💪","🦢","🙅","🌟"],"answer":0},{"type":"meaning_choice","prompt":"could 是什么意思？（1/2）","options":["母鸡","不喜欢；厌恶","能（can 的过去式）","可爱的；美丽的"],"answer":2},{"type":"meaning_choice","prompt":"could 是什么意思？（2/2）","options":["不喜欢；厌恶","可爱的；美丽的","能（can 的过去式）","希望；愿望"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: c__ld","answer":"ou"}],"letters":["c","o","u","l","d"],"syllables":["could"],"hint_cn":"can 的过去式，表示过去能不能"},{"word":"dislike","phonetic":"/dɪsˈlaɪk/","meaning":"不喜欢；厌恶","emoji":"🙅","example_en":"The cat and the hen disliked him.","example_cn":"猫和母鸡不喜欢他。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🐔","🌟","🙅","🦢"],"answer":2},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🐔","🌟","🦢","🙅"],"answer":3},{"type":"meaning_choice","prompt":"dislike 是什么意思？（1/2）","options":["希望；愿望","不喜欢；厌恶","可爱的；美丽的","母鸡"],"answer":1},{"type":"meaning_choice","prompt":"dislike 是什么意思？（2/2）","options":["能（can 的过去式）","希望；愿望","可爱的；美丽的","不喜欢；厌恶"],"answer":3},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: di__ike","answer":"sl"}],"letters":["d","i","s","l","i","k","e"],"syllables":["dis","like"],"hint_cn":"like 的反义词，讨厌"},{"word":"hen","phonetic":"/hen/","meaning":"母鸡","emoji":"🐔","example_en":"The hen can lay eggs.","example_cn":"母鸡会下蛋。","stages":[{"type":"learn","instruction":"看图学单词"},{"type":"image_choice","prompt":"听发音，选图片（1/2）","options":["🙅","💪","🦢","🐔"],"answer":3},{"type":"image_choice","prompt":"听发音，选图片（2/2）","options":["🙅","🌟","🦢","🐔"],"answer":3},{"type":"meaning_choice","prompt":"hen 是什么意思？（1/2）","options":["希望；愿望","不喜欢；厌恶","能（can 的过去式）","母鸡"],"answer":3},{"type":"meaning_choice","prompt":"hen 是什么意思？（2/2）","options":["不喜欢；厌恶","希望；愿望","母鸡","可爱的；美丽的"],"answer":2},{"type":"letter_read","prompt":"跟读字母（每个字母读两遍）"},{"type":"syllable_blend","prompt":"拼合音标（每个音节读两遍）"},{"type":"spell_fill","prompt":"补全拼写: h__n","answer":"e"}],"letters":["h","e","n"],"syllables":["hen"],"hint_cn":"会下蛋的鸡妈妈"}]},{"id":"w13-sun-cloze","name_cn":"完形填空 · 丑小鸭变天鹅","type":"cloze","duration":10,"passage":"The ugly duckling was sad because a cat and a 1___ did not like him. They would not let him 2___. He could not purr or 3___ eggs. One day he came to a 4___ and saw three white swans. They moved on the 5___ so gracefully. He wished he could be as lovely as them. To his surprise, he looked into the water and found he had become a beautiful white 6___.","passage_cn":"丑小鸭很伤心，因为一只猫和一只母鸡不喜欢他。它们不让他留下。他不会打呼噜，也不会下蛋。有一天他来到一个湖边，看见三只白天鹅。它们在水面上游得非常优雅。他希望自己能像它们一样可爱。令他惊讶的是，他往水里一看，发现自己已经变成了一只美丽的白天鹅。","questions":[{"id":"w13-sun-cz1","type":"choice","question":"1___","options":["hen","lake","swan","boy"],"answer":0,"explanation_cn":"a cat and a… 与故事里「猫和母鸡」对应，选 hen。方法：记住故事角色。","explanation_en":"A cat and a hen did not like him.","qtype_cn":"上下文线索"},{"id":"w13-sun-cz2","type":"choice","question":"2___","options":["stay","eat","sleep","sing"],"answer":0,"explanation_cn":"它们不让他留下，let him stay 是固定说法，选 stay。","explanation_en":"They would not let him stay.","qtype_cn":"词义理解"},{"id":"w13-sun-cz3","type":"choice","question":"3___","options":["lay","make","do","take"],"answer":0,"explanation_cn":"下蛋是 lay eggs，固定搭配，选 lay。","explanation_en":"He could not lay eggs.","qtype_cn":"固定搭配"},{"id":"w13-sun-cz4","type":"choice","question":"4___","options":["lake","shop","school","farm"],"answer":0,"explanation_cn":"后面说看见白天鹅、往水里看，是来到湖边，选 lake。","explanation_en":"He came to a lake and saw swans.","qtype_cn":"上下文线索"},{"id":"w13-sun-cz5","type":"choice","question":"5___","options":["water","grass","sand","road"],"answer":0,"explanation_cn":"天鹅在水面上游动，on the water 符合，选 water。","explanation_en":"They moved on the water.","qtype_cn":"语义搭配"},{"id":"w13-sun-cz6","type":"choice","question":"6___","options":["swan","duck","cat","hen"],"answer":0,"explanation_cn":"他发现自己变成了美丽的白天鹅，选 swan。这是故事的结局。","explanation_en":"He had become a beautiful white swan.","qtype_cn":"推理判断"}]},{"id":"w13-sun-kb","name_cn":"今天学的词，敲一遍（看音标写单词）","type":"tense","duration":6,"skill":"keyboard","questions":[{"id":"w13-sun-kb1","type":"fill","question":"/ˈlʌvli/ 可爱的 [填完整单词]","answer":"lovely","explanation_cn":"音标 /ˈlʌvli/ → lovely；love + ly。"},{"id":"w13-sun-kb2","type":"fill","question":"/wɪʃ/ 希望 [填完整单词]","answer":"wish","explanation_cn":"音标 /wɪʃ/ → wish；sh 读 /ʃ/。"},{"id":"w13-sun-kb3","type":"fill","question":"/kʊd/ 能（过去式）[填完整单词]","answer":"could","explanation_cn":"音标 /kʊd/ → could；ou 读 /ʊ/。"},{"id":"w13-sun-kb4","type":"fill","question":"/dɪsˈlaɪk/ 不喜欢 [填完整单词]","answer":"dislike","explanation_cn":"音标 /dɪsˈlaɪk/ → dislike；dis + like。"},{"id":"w13-sun-kb5","type":"fill","question":"/hen/ 母鸡 [填完整单词]","answer":"hen","explanation_cn":"音标 /hen/ → hen；e 读短音 /e/。"}]}]}];
const HOMEWORK_WEEKS = [WEEK1, WEEK2, WEEK3, WEEK4, WEEK5, WEEK6, WEEK7, WEEK8, WEEK9, WEEK10, WEEK11, WEEK12, WEEK13];

// ===== v143：一天只留一个「重阅读」模块 =================================
//
// 家长 2026-10-19：「完形和阅读理解每天只出现一次……周天的时候出现了这两个
// 题型一起，孩子们压力太大了，因为每个都要做选择，还要进行中英文翻译」。
//
// 周日的题组原来是 reading + vocabulary_game + cloze 三件，阅读和完形正好
// 撞在一起 —— 两个都要选、都要逐句翻译。现在统一按一条规矩收口：
//   · 同一天里 reading / cloze 只能出现一个；
//   · 两个都在时**留完形填空**（家长 2026-10-19 选的那条）。
//
// 这里是就地改 day.modules（数组元素是同一个对象），所以后面
// `HOMEWORK_DATA = HOMEWORK_WEEKS[idx]` 拿到的就是收口之后的题组，
// 78 处读取点一处都不用动，老师下周预览也自动是收口后的样子。
(function slimHeavyReadingModules() {
  const HEAVY = ['reading', 'cloze'];
  HOMEWORK_WEEKS.forEach(function (week) {
    (week || []).forEach(function (day) {
      if (!day || !Array.isArray(day.modules)) return;
      const hasCloze = day.modules.some(function (m) { return m.type === 'cloze'; });
      let seen = {};
      day.modules = day.modules.filter(function (m) {
        if (HEAVY.indexOf(m.type) < 0) return true;
        // 同一天阅读 + 完形并存 → 丢掉阅读
        if (hasCloze && m.type === 'reading') return false;
        if (seen[m.type]) return false;      // 同一种题型也不许出现两次
        seen[m.type] = true;
        return true;
      });
    });
  });
})();

// 周锚点：第 1 周从 2026-09-28（周一）开始。日期用本地时区。
const HOMEWORK_EPOCH = new Date(2026, 8, 28);
//
// v157（家长红线，2026-10-26 教训）：HOMEWORK_WEEK_IDX 是**真实周号**，
// 不许随题库周数夹取 —— 第 5 周时题库只有 4 周，周号被夹成 3，
// 打卡 week_idx 全部写进「第 4 周」把上周的数据盖掉。
// 内容可以退化到最后一周（HOMEWORK_CONTENT_WEEK_IDX 夹取），
// 但打卡周号、日期计算必须永远真实。
const HOMEWORK_WEEK_IDX = (function () {
  const days = Math.floor((new Date().setHours(12, 0, 0, 0) - HOMEWORK_EPOCH.getTime()) / 864e5);
  const w = Math.floor(days / 7);
  return w < 0 ? 0 : w;
})();
const HOMEWORK_CONTENT_WEEK_IDX = Math.min(HOMEWORK_WEEK_IDX, HOMEWORK_WEEKS.length - 1);

// 对外暴露的仍是 7 天数组，app.js / api.js 现有逻辑全部不用改。
//
// v134：这里从 const 改成 let，只为一件事 —— 老师端「题库预览」要能翻到下周去
// （老师 2026-10-16：「老师端能够看到两周的作业题，并且每天的作业题显示的
// 和学生界面是一样的……提前把后一天的题给更新一下」）。
//
// 原来的毛病：「周计划」页两个区块都遍历同一个 HOMEWORK_DATA，于是「下周」
// 那一栏显示的其实是**本周的题**，只是把日期换成了下周的 —— 老师照着检查
// 下周的题，检查的根本不是下周要发给学生的题。今天（2026-10-16）生效的是
// WEEK_IDX=2（WEEK3），下周真正要发的是 WEEK4，页面上却看不到。
//
// 78 处读取点一处都不用动：它们读的就是这个全局名字，换入换出即可。
// app.js 每次渲染前都会调 hwSetActiveWeek() 把周次重新对齐一次，所以就算
// 中途异常退出、没走到"恢复"那一步，下一帧也会自己纠正回来。
let HOMEWORK_DATA = HOMEWORK_WEEKS[HOMEWORK_CONTENT_WEEK_IDX];

// 取「相对当前自然周偏移 offset 周」的那份题库。越界一律夹取，
// 永远不返回 undefined —— 调用方不用自己判边界。
//   offset = 0  → 本周（学生正在做的）
//   offset = 1  → 下周（老师要提前检查的）
function hwWeekData(offset) {
  const n = Number(offset) || 0;
  let i = HOMEWORK_WEEK_IDX + n;
  if (i < 0) i = 0;
  if (i > HOMEWORK_WEEKS.length - 1) i = HOMEWORK_WEEKS.length - 1;
  return HOMEWORK_WEEKS[i];
}

// 把「当前生效的一周」切到 offset 周。老师预览下周时用，退出预览切回 0。
// 只改本机这个变量，不碰云端、不碰学生端 —— 每台设备各切各的。
function hwSetActiveWeek(offset) {
  HOMEWORK_DATA = hwWeekData(offset);
  return HOMEWORK_DATA;
}

// ===== 完形填空课文的逐句中文译文（v127）=================================
//
// 完形填空的课文**没有** passage_cn（不像阅读理解是一句一句配好的中文），
// 每个模块只有 4~5 条绑在题目上的 explanation_cn —— 那是**解析**不是译文。
// 于是 v126 的逐句翻译里，没挖空的那几句拿不到参考译文，孩子读得再清楚也判
// "出入太大"，还被锁在那一屏（家长 2026-10-15 报的："明明说得很清楚了……
// 就是显示没听清，也没有正确的听力原文的中文提示，也没有下一题的选项"）。
//
// 这里按句号把每篇课文切开，逐句给出中文译文。键是模块 id，值是字符串数组，
// **顺序和 _splitSentences(passage) 完全一致**（测试会逐句核对句数）。
// 译文是给判分和"看原文"用的参考，不读给孩子听、不显示在题目里。
const CLOZE_SENTENCE_CN = {"w13-sun-cloze":["丑小鸭很伤心，因为一只猫和一只母鸡不喜欢他。","它们不让他留下。","他不会打呼噜，也不会下蛋。","有一天他来到一个湖边，看见三只白天鹅。","它们在水面上游得非常优雅。","他希望自己能像它们一样可爱。","令他惊讶的是，他往水里一看，发现自己已经变成了一只美丽的白天鹅。"],"w12-sun-cloze":["从前，一只鸭妈妈有六只小鸭子。","五只又小又黄，但最后一只却很大、是灰色的。","其它小鸭叫他丑小鸭，对他很不友善。","鸭妈妈叫他们要友好，说他仍然是他们中的一员。","丑小鸭在河里游得很好，但其它小鸭还是嘲笑他。","他又伤心又孤独，于是离开去找一个新家。","他穿过黑暗的森林和绿色的田野。"],"w11-sun-cloze":["上周日我们在学校办了一场旧衣交换活动。","这件 T 恤比那件外套便宜得多。","毛衣和夹克，哪一件更重？","这是我读过的最有趣的一本书。","我的夹克比你的好看。","这顶帽子是两顶里较便宜的。","四件外套没有一件是干净的，所以我没外套可穿了。"],"w10-sun-cloze":["很久很久以前，有一个可爱的小女孩。","大家都叫她小红帽，因为她喜欢戴一顶漂亮的红色兜帽。","一天，她的外婆生病了，妈妈让她带一些蛋糕和牛奶给那位老人。","外婆独自住在森林深处的一座小房子里。","妈妈叫她一直往前走，路上千万不要和陌生人说话。","可是，在路上，小红帽遇到了一只聪明却很坏的狼。","狼问她要去哪里，天真的女孩把一切都告诉了它。"],"w9-sun-cloze":["上个星期五，我们班坐了很久的大巴，去山里的一所乡村小学。","年轻的王老师欢迎我们，用一支粉笔在黑板上写下自己的名字。","她告诉我们，山里没有手机，孩子们靠写信和大城市的朋友联系。","接着我们玩了一个关于梦想的游戏——每个人都说说长大想做什么。","王老师说，今天努力学习，明天就能建起美好的未来。","中午，我们和孩子们一起吃米饭和青菜，还帮他们打扫了教室。","回家的大巴上，我们约好明年再来，和新朋友一起放风筝。"],"w8-sun-cloze":["上个星期六，我们班参观了我们城市的科学博物馆。","在门口，老师发给每个人一个小笔记本，让我们记下新单词。","我们先看了一枚火箭模型飞起来，讲解员告诉我们卫星是怎样把信息发回地球的。","接着我们看见一台有四个轮子的小机器人把一个重重的包裹搬到门口。","在深海展区，一块大屏幕给我们看了海底美丽的珊瑚，还有一位潜水员在鱼群旁边游。","我的朋友汤姆说，企鹅的视频是这一天最棒的部分。","回程的公交车上，我们一路聊着这次参观，还约好很快再来一次。"],"w7-sun-cloze":["上周六我和妈妈去了我们镇附近新开的商场买东西。","鞋店在书店和蛋糕店之间，所以我们很快就找到了。","钟表店的门上方挂着一口大钟。","妈妈的自行车停在楼的后面，而不是楼前面。","我们走过那座桥，去到小一点的店铺那边。","中午我们坐在一棵大树底下吃了三明治。","我虽然累但很开心，一路把袋子提回了家。"],"w6-sun-cloze":["上周六我去社区图书馆当志愿者。","图书管理员陈老师带我参观了一圈，还给我派了一件简单的活儿。","我的工作是把还回来的书按正确顺序放回去；一开始我出了几个错，但她让我仔细看书上的标签。","到中午我已经整理完两个书架。","一个小女孩向我要一本关于动物的故事书，我给她找了一本有可爱熊猫图片的。","下午我们给跟着爸爸妈妈来的更小的孩子朗读。","我离开时，陈老师笑着说，我干得很棒。"],"thu-cloze":["中国是茶的故乡。","中国人很久很久以前就开始喝茶了。","在过去，人们沿着古老的道路把茶叶运往许多国家。","中国有很多种茶，比如绿茶和红茶。","绿茶生长在杭州和其他温暖的地方。","客人来家里时，主人总会端上一杯茶。","下次你去中国人家里做客，记得好好品一品那杯茶。"],"sun-cloze":["京剧是中国最古老的民间艺术之一。","它有两百多年的历史。","演员们穿着漂亮的戏服，把脸画成不同的颜色。","红脸代表善良勇敢的人，白脸代表坏人。","许多老人喜欢在电视上或戏院里看京剧。","一些孩子在学校社团里学京剧。","只要你看过一次，就永远不会忘记它。"],"w2-thu-cloze":["新能源汽车在中国越来越受欢迎。","它们用电不用汽油。","它们产生的污染更少，所以大城市的空气变得更好。","这些车还很安静。","当你坐在新能源汽车里，几乎听不到发动机的声音。","司机可以在充电站给车充电，就像给一部大手机充电一样。","将来，街上行驶的大多数汽车都会是电动车。"],"w2-sun-cloze":["无人机是会飞的小机器，它们正在改变我们的生活。","一家快递公司现在用无人机送包裹。","无人机从空中带着包裹，几分钟就送到你家门口。","山村里的医生也用无人机快速拿到药品。","在无人机出现之前，药品要两天才能到；现在只需要三十分钟。","无人机并不贵，越来越多的人可以买一台。","也许有一天，我们会坐无人机出租车去上学！"],"w3-thu-cloze":["垃圾分类如今是中国城市里的重要习惯。","在上海和其他很多城市，人们必须把垃圾分成四类：干垃圾、湿垃圾、可回收物和有害垃圾。","香蕉皮这样的厨余是湿垃圾。","瓶子、纸张和旧衣服是可回收物，因为它们能变成新的东西。","电池和过期药品是有害垃圾，所以我们要特别小心地处理它们。","每天给垃圾分类只花一分钟，却对地球帮助很大。","如果人人都参与，我们的城市会变得干净得多、美丽得多。"],"w3-sun-cloze":["在中国，越来越多的人热爱跑步，城市马拉松比赛现在到处都有。","每年，北京、上海等大城市都会举办马拉松比赛。","全程大约四十二公里，通常一大早开始。","很多人跑得不快，但他们坚持跑到终点。","每隔几公里的补给站提供免费的水和水果。","孩子们可以参加大约三公里的短程赛。","马拉松不只是一场比赛，它是一堂「永不放弃」的课。"],"w4-thu-cloze":["港珠澳大桥是现代工程的奇迹。","它是世界上最长的跨海大桥，全长55公里。","大桥像一条海上巨龙，把香港、珠海和澳门连接起来。","在大桥建成之前，香港到珠海坐车要四个小时。","现在只需要四十五分钟。","中段的海底隧道在海面之下穿行，大型船只可以从上方通过。","如今每天有成千上万的汽车通过大桥，人们说它把三座城市连成了一个大家庭。"],"w4-sun-cloze":["汉字是世界上最古老的文字系统之一。","三千多年前，人们把字刻在甲骨上。","古时候，汉字长得像它们所代表的东西。","比如，「山」字像三个山峰，「日」字是一个圆圈加一点。","今天，中国人用笔和键盘写字，但古老的字形仍然看得出来。","汉字总共有五万多个，但日常生活中人们只用几千个。","汉字承载着五千年的历史，还会在未来五千年继续生长。"],"w5-thu-cloze":["港珠澳大桥是现代的奇迹。","它全长55公里。","大桥像一条巨龙，把香港、珠海和澳门连接起来。","从前，坐车走公路要大约四个小时。","现在只需要四十五分钟。","海底隧道在海面之下穿行，船只可以从上方通过。","人们说它把三座城市连成了一个大家庭。"],"w5-sun-cloze":["汉字非常古老。","三千多年前，人们把字刻在甲骨上。","古时候，汉字长得像它们所代表的东西。","「山」字就像三个山峰。","今天，人们用笔和键盘写字。","汉字大约有五万个，但人们日常只用几千个。","这些字还会在未来五千年继续生长。"],"w9sun-lrrh-cloze":["很久很久以前，有一个可爱的小女孩。","大家都叫她小红帽，因为她喜欢戴一顶漂亮的红色兜帽。","一天，她的外婆生病了，妈妈让她带一些蛋糕和牛奶给那位老人。","外婆独自住在森林深处的一座小房子里。","妈妈叫她一直往前走，路上千万不要和陌生人说话。","可是，在路上，小红帽遇到了一只聪明却很坏的狼。","狼问她要去哪里，天真的女孩把一切都告诉了它。"],"w10-tue-cloze":["很久很久以前，有一个可爱的小女孩。","大家都叫她小红帽，因为她喜欢戴一顶漂亮的红色兜帽。","一天，她的外婆生病了，妈妈让她带一些蛋糕和牛奶给那位老人。","外婆独自住在森林深处的一座小房子里。","妈妈叫她一直往前走，路上千万不要和陌生人说话。","可是，在路上，小红帽遇到了一只聪明却很坏的狼。","狼问她要去哪里，天真的女孩把一切都告诉了它。"],"w10-thu-cloze":["很久很久以前，有一个可爱的小女孩。","大家都叫她小红帽，因为她喜欢戴一顶漂亮的红色兜帽。","一天，她的外婆生病了，妈妈让她带一些蛋糕和牛奶给那位老人。","外婆独自住在森林深处的一座小房子里。","妈妈叫她一直往前走，路上千万不要和陌生人说话。","可是，在路上，小红帽遇到了一只聪明却很坏的狼。","狼问她要去哪里，天真的女孩把一切都告诉了它。"]};

// ===== 词卡的中文提示（答错引导用，v107）=====
//
// 家长原话：「词的相关意思，或者相关搭配，就是最浅显的意思去提醒他」，
// 而且**不要一上来就把释义端出来**。所以每个词给一句"围绕意思"的话：
// 说场景、说用途、说搭配、说它像什么 —— 但**不出现 meaning 里的那几个字**
// （"选意思"那两题的选项就是释义原文，提示里带上就等于直给答案）。
//
// app.js 的 _wrongHintHtml 会按阶梯把它端出来：第 1 次错就给这句，第 2 次错
// 配上"长相"或我们学过的例句，第 3 次起给最强的提示 —— 词汇题**永远不点名
// 是哪一张卡**，最后那一下永远要孩子自己点。
const VOCAB_HINTS = {
  // 第 1 周
  beautiful: '看到花、看到晚霞，心里觉得“真好看”的那种感觉',
  library: '一个很安静的地方，书很多，可以把书借回家看',
  honest: '说真话、不骗人，答应过的事一定做到',
  celebrate: '生日那天、过节那天，大家一起热闹一下',
  discover: '原来不知道的东西，忽然被找到了',
  adventure: '去陌生的地方走一走，路上又惊又好玩',
  imagine: '闭上眼睛，在脑子里“看见”从来没去过的地方',
  protect: '挡在前面，不让它受伤害',
  success: '努力以后，事情办成了',
  explore: '走进没去过的地方，看看里面到底有什么',
  curious: '什么都想问“为什么”，总想弄个明白',
  ancient: '很久很久以前留下来的，老得不得了',
  neighbor: '住在你家隔壁的那个人',
  dangerous: '碰了会受伤，要离得远一点',
  volunteer: '不要钱也愿意去帮忙的人',
  knowledge: '书本和老师给你的那些“懂的东西”',
  healthy: '不生病、身体棒棒的',
  machine: '通上电就能帮你干活的东西',
  weather: '今天晴还是下雨，出门前要看一看',
  surprise: '事先一点都不知道，突然发生的开心事',
  // 第 2 周
  breakfast: '早上刚起来吃的那一顿',
  delicious: '吃一口就忍不住想再吃一口',
  vegetable: '青菜、胡萝卜那一类，吃了对身体好',
  umbrella: '下雨天撑着它，就不会被淋湿',
  exercise: '跑步、跳绳，让身体变棒',
  panda: '黑白两色、胖胖的，最爱吃竹子',
  bamboo: '一节一节的，长得很高，熊猫最爱吃',
  forest: '树很多很多的地方，动物住在里面',
  clever: '脑子转得快，一点就通',
  friendly: '见谁都笑眯眯，愿意和你一起玩',
  guitar: '有六根弦，抱着弹会叮咚响',
  painting: '用画笔和颜料做出来的作品',
  chess: '黑白格子的棋盘，两个人你一步我一步',
  camera: '咔嚓一下，把风景留下来',
  prize: '比赛赢了以后，发给你的那样东西',
  // 第 3 周
  spring: '一年开头的那一季，花会开、草会绿',
  kite: '有线牵着，能飞到天上去',
  autumn: '树叶变黄往下落的那一季',
  snowman: '下雪天用雪堆出来的“人”',
  picnic: '带着好吃的，去草地上坐着吃',
  journey: '从这儿到那儿，路上一整段',
  island: '四面都是水，中间一块陆地',
  treasure: '海盗箱子里那些金银宝贝',
  brave: '心里不害怕，敢往前冲',
  rescue: '把遇到危险的人或小动物救出来',
  museum: '一个地方，里面摆着很多老东西给人看',
  dinosaur: '很久很久以前的大动物，现在早就没有了',
  planet: '天上绕着太阳转的大球，地球就是其中一个',
  telescope: '用它看，很远的星星会变得很大',
  rocket: '点着火，一下就冲到天上去',
  beach: '海边的沙子地，可以光着脚踩',
  wave: '海里一层一层涌过来的水',
  sandcastle: '用湿沙子堆出来的小城堡',
  sunshine: '太阳照下来的、暖暖的光',
  dolphin: '海里的动物，会跳出水面，特别聪明',
  // 第 4 周
  competition: '大家比一比，看谁做得更好',
  nervous: '心里怦怦跳，手心都出汗了',
  medal: '挂在脖子上的那块小圆牌',
  bronze: '颜色像旧铜，得第三名拿到的那种牌',
  practise: '一遍一遍地做，做到很熟',
  invent: '想出一个新东西，以前从来没有过',
  experiment: '动手试一试，看看会发生什么',
  recycle: '用过的瓶子纸箱送回去，重新做成新东西',
  pollution: '水变黑了、天变灰了，就是因为这个',
  energy: '让灯亮起来、让车跑起来的“力气”',
  soldier: '穿军装、保卫国家的人',
  palace: '古代国王住的那种大房子',
  silk: '摸起来滑滑的、亮亮的布',
  trade: '你有我需要的，我有你需要的，换一换',
  wonder: '看到会“哇”一声的东西，比如长城',
  pyramid: '埃及那种尖尖的、三角形的大石头建筑',
  desert: '全是沙子、很少下雨的地方',
  camel: '背上有鼓包，能在沙子里走很久',
  mystery: '想不明白、还等着人去解开的事',
  guide: '带你逛、给你讲的那个人',
  sight: '用眼睛看东西的能力',
  silent: '一点点声音都没有',
  courage: '心里有点怕，但还是敢去做',
  university: '读完中学以后去读书的地方',
  disease: '让人生病、身体不舒服的东西'
};

// 挂到词卡上：第 1 周手写的条目和第 2-4 周 vocabWord() 生成的条目一起走，
// app.js 只认 w.hint_cn。改提示词只动上面那张表就行。
(function attachVocabHints() {
  HOMEWORK_WEEKS.forEach(function (wk) {
    wk.forEach(function (d) {
      (d.modules || []).forEach(function (m) {
        if (m.type !== 'vocabulary_game') return;
        (m.words || []).forEach(function (w) {
          if (VOCAB_HINTS[w.word]) w.hint_cn = VOCAB_HINTS[w.word];
        });
      });
    });
  });
})();

// ===== AI 口语练习：答错后的中文提示（v137）=============================
//
// 家长 2026-10-17：「今天的 AI 口语练习，选错了答案，它会提示，但是提示得太
// 傻了。他告诉不是 A 就是 B、就是 C，从逻辑上告诉大家是错的，但是他没有告诉
// 学生题是什么意思。比如说问句是什么意思、找的答句是什么意思，像老师一步一
// 步启发学生那样的中文给提示出来。」
//
// 病根：口语题只有英文选项，孩子手里**没有任何中文坐标** —— 他连自己选的
// 那句在说什么都不知道，你再跟他说"不是这个、在剩下的里面挑"，等于什么都没说。
//
// 所以每题配两样东西：
//   w = 这道题在问什么、答句该说什么（意思层面，绝不说"第几句""ABCD"）
//   o = 四个选项各自的中文意思，顺序和 options 一一对应
// 有了 o，答错时才能说"你选的那句意思是……，它答的不是这个问题"，
// 一步一步把孩子领到"读懂意思再选"，而不是让他按字母瞎猜。
const SPEAK_HINTS = {
  // ---------- 第 1 周 ----------
  'mon-sp1': {
    w: '它在问「哪一门科目」，答句只要说出一个科目名，别的都不用说。',
    o: ['我最喜欢的科目是英语。', '我喜欢踢足球。', '我中午吃午饭。', '我坐公交车去上学。']
  },
  'mon-sp2': {
    w: '它在问「用什么方式去」，答句要说走路、骑车、坐公交车这类出行方式。',
    o: ['我坐公交车去上学。', '我喜欢读书。', '我的学校很大。', '我有五节课。']
  },
  'mon-sp3': {
    w: '它在问「上周末做了什么」，答句要说过去做过的一件事，动词要用过去式。',
    o: ['我和家人去了公园。', '我正在做作业。', '我将去看望奶奶。', '我喜欢游泳。']
  },
  'mon-sp4': {
    w: '这是在请你介绍家人，答句要说家里有谁，而不是说宠物、学校或吃的。',
    o: ['当然！我家有四口人：爸爸、妈妈、姐姐和我。', '我有一只宠物狗。', '我的学校离家很远。', '我不喜欢蔬菜。']
  },
  'mon-sp5': {
    w: '它在问「将来想做什么职业」，答句要说出一种职业，最好再说说为什么。',
    o: ['我想当医生，因为我想帮助生病的人。', '我今年十岁。', '我喜欢玩游戏。', '我妈妈是老师。']
  },
  'wed-sp1': {
    w: '它在问「几点」，答句里一定要出现一个具体的时间，比如 at 6:30。',
    o: ['我通常早上六点半起床。', '我正在吃早饭。', '我喜欢睡觉。', '现在是早上。']
  },
  'wed-sp2': {
    w: '它在问「天气怎么样」，答句要用 sunny、rainy、windy 这类词说天气。',
    o: ['今天晴朗又暖和。', '我喜欢夏天。', '我最喜欢的颜色是蓝色。', '我不知道。']
  },
  'wed-sp3': {
    w: '它在问「打算做什么」，答句要说将来的计划，用 be going to 或 will。',
    o: ['我打算去北京看望爷爷奶奶。', '我去了公园。', '我是一名学生。', '我有一本书。']
  },
  'wed-sp4': {
    w: '这是在请你说说好朋友长什么样、人怎么样，答句要有外貌或者性格。',
    o: ['当然！她又高又善良，留着长头发，总是帮助别人。', '我有一只狗。', '我的朋友在家。', '我不喜欢她。']
  },
  'wed-sp5': {
    w: '它问了两件事：最喜欢的食物 + 为什么，答句最好两样都有（…because…）。',
    o: ['我最喜欢的食物是饺子，因为它们很好吃。', '我饿了。', '我在学校吃午饭。', '食物很重要。']
  },
  'sat-sp1': {
    w: '它在问「周末通常做什么」，答句要说一件具体的活动，usually 表示习惯。',
    o: ['我周末通常和朋友们打篮球。', '我是一名学生。', '我有一只猫。', '今天是星期天。']
  },
  'sat-sp2': {
    w: '它问「最喜欢的节日 + 为什么」，答句要说出节日名，再说一句理由。',
    o: ['我最喜欢的节日是春节，因为我可以收到红包。', '我喜欢吃东西。', '今天是节日。', '我不知道。']
  },
  'sat-sp3': {
    w: '它在问「怎么庆祝」，答句要说生日那天的活动，不是日期。',
    o: ['我通常和家人朋友一起开生日聚会。', '我很开心。', '我的生日在五月。', '我喜欢蛋糕。']
  },
  'sat-sp4': {
    w: '这是假设句，问「如果……你会做什么」，答句要用 If … I would … 说出你会做的事。',
    o: ['如果我有一百万美元，我会环游世界。', '我有钱。', '我喜欢美元。', '钱很重要。']
  },
  'sat-sp5': {
    w: '这是请你介绍一本书，答句要有书名，再说书里讲了什么。',
    o: ['我最近读了《哈利·波特》，讲的是一个去魔法学校上学的小巫师。', '我不喜欢读书。', '书很贵。', '我每天都读书。']
  },

  // ---------- 第 2 周 ----------
  'w2-mon-sp1': {
    w: '它在问「几点起床」，答句要有具体时间，而且必须是起床这件事。',
    o: ['上学日我六点半起床。', '我六点半睡觉。', '我八点开始上课。', '我十二点吃了午饭。']
  },
  'w2-mon-sp2': {
    w: '它在问「最喜欢的食物」，答句要说食物名，不要答颜色或者科目。',
    o: ['我最喜欢的食物是面条。', '我最喜欢的颜色是蓝色。', '我最喜欢的科目是美术。', '我现在在看电视。']
  },
  'w2-mon-sp3': {
    w: '它在问「通常做什么」（习惯），答句要用一般现在时，不能答"正在做"或"昨天做"。',
    o: ['我通常先做作业。', '我现在正在做作业。', '我昨天做了作业。', '我明天要去上学。']
  },
  'w2-mon-sp4': {
    w: '它在问「今天」的天气，答句要说今天，不能答昨天。',
    o: ['今天晴朗又暖和。', '昨天下雨了。', '今天是我妹妹的生日。', '一个星期有七天。']
  },
  'w2-mon-sp5': {
    w: '它问的是「你」怎么帮忙，答句的主语要是 I，不能答别人做家务。',
    o: ['我常常在晚饭后洗碗。', '我妈妈给我们做晚饭。', '厨房很干净。', '晚饭六点做好。']
  },
  'w2-wed-sp1': {
    w: '它在问「去了哪里」（过去），答句要说一个地点，而且要用过去式。',
    o: ['我和爸爸妈妈去了动物园。', '我明天要去动物园。', '我常常去图书馆。', '我现在在家。']
  },
  'w2-wed-sp2': {
    w: '它在问「最喜欢的动物」，答句要说动物名，不能答水果、颜色或者几口人。',
    o: ['我最喜欢的动物是熊猫。', '我最喜欢的水果是苹果。', '我家里有两只猫。', '熊猫生活在中国。']
  },
  'w2-wed-sp3': {
    w: '这是 Do you… 问句，答句要先说 Yes, I do. 或 No, I don\'t.，再补一句。',
    o: ['是的，我喜欢。我会做鸡蛋和薄饼。', '是的，我是。我现在在做饭。', '我昨晚做了鱼。', '做饭要花很长时间。']
  },
  'w2-wed-sp4': {
    w: '它在问「将来做什么职业」，答句要用 I want to be a … 说出一种职业。',
    o: ['我想当医生。', '我想买一个医生。', '我想当医生的办公室。', '我现在是学生。']
  },
  'w2-wed-sp5': {
    w: '它在问「最喜欢的季节」（春/夏/秋/冬），不要答月份。',
    o: ['我最喜欢的季节是秋天。', '我最喜欢的月份是五月。', '现在是秋天。', '一年有四个季节。']
  },
  'w2-sat-sp1': {
    w: '它在问「空闲时间做什么」（习惯），答句要用一般现在时。',
    o: ['我空闲时间读故事书。', '我昨天做了作业。', '这个星期天我有空。', '我的空闲时间很少。']
  },
  'w2-sat-sp2': {
    w: '这是 Can you… 问句，答句要先说 Yes, I can. 或 No, I can\'t.，再补一句。',
    o: ['是的，我会弹钢琴。', '是的，我很喜欢音乐。', '我现在在听音乐。', '钢琴很贵。']
  },
  'w2-sat-sp3': {
    w: '它在问「谁」，答句要说出一个人的名字，不是说他喜欢什么、几岁。',
    o: ['我最好的朋友是艾玛，我们在同一个班。', '我最好的朋友喜欢冰淇淋。', '我骑自行车上学。', '艾玛十岁。']
  },
  'w2-sat-sp4': {
    w: '它在问「昨天吃了什么」（过去），答句要用过去式 had。',
    o: ['我吃了米饭和鱼。', '我每天吃米饭和鱼。', '我将要吃米饭和鱼。', '我很喜欢鱼。']
  },
  'w2-sat-sp5': {
    w: '这是 Do you… 问句，答句要先说 Yes, I do. 或 No, I don\'t.，再补一句理由。',
    o: ['不太喜欢，我觉得很累人。', '是的，我昨天去购物了。', '商店九点开门。', '我妈妈喜欢购物。']
  },

  // ---------- 第 3 周 ----------
  'w3-mon-sp1': {
    w: 'How long 问的是「多长时间」，答句要说 for nine years 这样的时间段。',
    o: ['我在这里住了九年了。', '我和父母住在这里。', '我 2020 年住在这里。', '我明年会住在这里。']
  },
  'w3-mon-sp2': {
    w: '它在问「擅长什么」，答句要用 be good at 说出一件具体的事。',
    o: ['我擅长游泳。', '我对我妹妹很好。', '我现在正在游泳。', '游泳很难。']
  },
  'w3-mon-sp3': {
    w: '它在问「早餐吃什么」，答句要说早餐的食物，不能答午饭。',
    o: ['我早餐通常吃鸡蛋和牛奶。', '我通常在学校吃午饭。', '我昨天吃了鸡蛋。', '我明天要吃面包。']
  },
  'w3-mon-sp4': {
    w: 'What … like 是在问「是什么样的」，答句要描述环境，比如安静、旁边有大公园。',
    o: ['那里很安静，附近有一个大公园。', '这是我最喜欢的地方。', '我家有四口人。', '我很喜欢我的邻居。']
  },
  'w3-mon-sp5': {
    w: '它在问「上个生日做了什么」（过去），答句要用过去式。',
    o: ['我和朋友们开了一个聚会。', '我每年都开聚会。', '我很快就会开聚会。', '我的生日在五月。']
  },
  'w3-wed-sp1': {
    w: '它在问「收到过的最好的礼物」，答句要说出一样东西。',
    o: ['我收到过最好的礼物是一辆自行车。', '我下周会收到一份礼物。', '礼物很贵。', '我喜欢收礼物。']
  },
  'w3-wed-sp2': {
    w: 'How long does it take 问的是「花多长时间」，答句要用 It takes me … 加时间段。',
    o: ['我坐公交车大约要十五分钟。', '它有十五分钟长。', '我坐公交车去上学。', '我的学校离家很近。']
  },
  'w3-wed-sp3': {
    w: '它在问「打算做什么」（将来），答句要用 be going to 或 will。',
    o: ['我打算去看望爷爷奶奶。', '我上周末去看他们了。', '我每天去上学。', '他们住在乡下。']
  },
  'w3-wed-sp4': {
    w: '它在问「最喜欢的书」，答句要说出书名。',
    o: ['我最喜欢的书是《哈利·波特》。', '我在晚上读书。', '书是我的朋友。', '我昨天买了一本书。']
  },
  'w3-wed-sp5': {
    w: '这是 Do you… 问句，答句要先说 Yes, I do. 或 No, I don\'t.，再说你做什么。',
    o: ['是的，我每天打扫我的房间。', '是的，我父母打扫房子。', '家务不轻松。', '我现在在打扫厨房。']
  },
  'w3-sat-sp1': {
    w: '它在问「上周日做了什么」（过去），答句要用过去式。',
    o: ['我帮妈妈打扫了房子。', '我每个星期天都帮她。', '我明天要打扫房子。', '我妈妈打扫房子。']
  },
  'w3-sat-sp2': {
    w: '它在问「哪种」，答句要说出电影的类型，比如卡通片、动作片。',
    o: ['我最喜欢卡通片。', '我昨晚看了一部电影。', '电影七点开始。', '我很喜欢爆米花。']
  },
  'w3-sat-sp3': {
    w: 'How often 问的是「多久一次」，答句要用 once a week、three times a week 这类说法。',
    o: ['我一周运动三次。', '我昨天打了篮球。', '我篮球打得很好。', '运动对我们有好处。']
  },
  'w3-sat-sp4': {
    w: '它在问「哪个地方」，答句要说出一个地点的名字。',
    o: ['我最喜欢的地方是城市图书馆。', '我住在图书馆附近。', '这个城市很大。', '我每个周末都去那里。']
  },
  'w3-sat-sp5': {
    w: '这是 Do you… 问句，答句要先说 Yes, I do. 或 No, I don\'t.，再补一句理由。',
    o: ['是的，我喜欢。我很爱去新的地方。', '是的，我 2023 年去北京旅行了。', '旅行要花很多钱。', '我爸爸因为工作经常出差。']
  },

  // ---------- 第 4 周 ----------
  'w4-mon-sp1': {
    w: '这是假设句，答句要用 If … I would … 说出你会做的事。',
    o: ['如果我赢了大奖，我会环游世界。', '如果我将会得奖，我很开心。', '我去年得过一次奖。', '奖品是给小朋友的。']
  },
  'w4-mon-sp2': {
    w: '这是在问你的看法，答句要先说 Yes/No 或者 I think…，再说一句理由。',
    o: ['是的，我认为校服让我们看起来整洁。', '是的，我现在穿着校服。', '校服是棉花做的。', '我的校服对我来说太大了。']
  },
  'w4-mon-sp3': {
    w: '它在问「哪个发明」，答句要说出一样东西，比如手机、电灯。',
    o: ['我认为最有用的发明是手机。', '我昨天发明了一架纸飞机。', '发明很有趣。', '我的手机是新的。']
  },
  'w4-mon-sp4': {
    w: '它在问「怎么保护环境」，答句要说出具体做法，比如垃圾分类、节约用水。',
    o: ['我们在家给垃圾分类，还节约用水。', '环境非常重要。', '我家在一个公园附近。', '外面污染很严重。']
  },
  'w4-mon-sp5': {
    w: 'Which 是在几门科目里选一门，答句要说出科目名，再加上一句感受。',
    o: ['数学。不过我在进步。', '我在书桌上找到了我的数学书。', '数学是我今天的第一节课。', '我喜欢所有的老师。']
  },
  'w4-wed-sp1': {
    w: '它在问「毕业后想做什么」（将来的打算），答句要用 would like to / want to 加动词。',
    o: ['我想在大学学医。', '我想完成了我的作业。', '我去年毕业了。', '学校很有趣。']
  },
  'w4-wed-sp2': {
    w: '这是请你介绍一个人，答句要说他是谁，再说你敬佩他什么。',
    o: ['我敬佩我的体育老师，因为他从不放弃。', '我敬佩他跑得快。', '我的体育老师也教数学。', '我把书给了他。']
  },
  'w4-wed-sp3': {
    w: '它在问「怎么保持健康」，答句要说出具体做法，比如跑步、早睡。',
    o: ['我每天早上跑步，而且睡得早。', '我很健康。', '健康非常重要。', '我妈妈做的饭很健康。']
  },
  'w4-wed-sp4': {
    w: '这是假设句，答句要用 I would like to … 说出你想要的超能力，最好再说为什么。',
    o: ['我想飞，这样就能看到整个世界。', '我明年会有超能力。', '超能力不是真实的东西。', '我能跑得很快。']
  },
  'w4-wed-sp5': {
    w: '它在问「最好的一次旅行」，答句要说出去了哪里。',
    o: ['最好的一次旅行是和同学去西安。', '今年夏天我要去旅行。', '旅行总是很累。', '我坐公交车上学。']
  },
  'w4-sat-sp1': {
    w: '它在问「你会给什么建议」，答句要用 I would tell him to … 说出一个建议。',
    o: ['我会告诉他深呼吸，相信自己。', '我会告诉他考试很简单。', '我上周告诉他要更努力学习。', '他考试总是很紧张。']
  },
  'w4-sat-sp2': {
    w: '这是二选一，答句要先说你选哪一个，再说理由（because…）。',
    o: ['我更喜欢看书，因为我可以自己想象画面。', '我更喜欢在家看电视。', '我昨晚看了一部电影。', '书和电影都很便宜。']
  },
  'w4-sat-sp3': {
    w: '它在问「最重要的一样东西」，答句要说出一样具体的收获。',
    o: ['学会怎么学习是最重要的。', '我学了六年英语。', '学校的楼很旧。', '我学会了守时。']
  },
  'w4-sat-sp4': {
    w: '它在问「怎样帮助老人」，答句要用 We can … 说出具体做法。',
    o: ['我们可以去看望他们，帮他们拿东西。', '老人喜欢谈过去的事。', '我们的社区很大。', '他们通常起得很早。']
  },
  'w4-sat-sp5': {
    w: '这是假设句，答句要用 I would go to … 说出一个地方。',
    o: ['我想去埃及看金字塔。', '我下个月要去埃及。', '我和父母去过埃及。', '埃及在非洲。']
  }
};

// 挂到题目上（app.js 只认 q.answer_cn_hint / q.options_cn）。
// 题量对不上的条目直接跳过 —— 宁可退回到原来的简单提示，也不能因为
// 中英选项错位把「正确答案」翻错，那会误导孩子。
(function attachSpeakHints() {
  HOMEWORK_WEEKS.forEach(function (wk) {
    wk.forEach(function (d) {
      (d.modules || []).forEach(function (m) {
        if (m.type !== 'speaking') return;
        (m.questions || []).forEach(function (q) {
          const t = SPEAK_HINTS[q.id];
          if (!t || !t.o || !q.options || t.o.length !== q.options.length) return;
          q.answer_cn_hint = t.w;
          q.options_cn = t.o.slice();
        });
      });
    });
  });
})();
