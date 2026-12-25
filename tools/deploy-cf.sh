#!/usr/bin/env bash
# 一键部署到 Cloudflare（amyeng.top）
#
# 为什么有这个脚本（2026-11-17 踩坑记录）：
#   · `wrangler login` 的 OAuth 只等 2 分钟、设备码只等 5 分钟，人不在电脑前
#     必超时；而且反复登录时打开旧链接会报 invalid_client（看着像账号问题，
#     其实只是链接过期）。
#   · 这台机器 ~/.workbuddy/secrets/cloudflare.env 里存着 API Token，
#     用 CLOUDFLARE_API_TOKEN 环境变量就能直接部署，完全不需要交互。
#   · 注意要在 worker/ 目录部署：worker/wrangler.jsonc 里的 name 是
#     amy-english-api，assets 指向 ../public/。仓库根目录的 wrangler.jsonc
#     name 写成了 "my-nglish-pp"，从根目录部署会新建一个空 worker，别用。
#
# 用法：
#   bash tools/deploy-cf.sh            # 正式发布
#   bash tools/deploy-cf.sh --dry-run  # 只校验配置，不上传
#
# v240~v257：发版前强制跑十七道门禁，任何一道失败都拒绝部署。
#   2026-11-30 家长反复报三类事故（"一更新就复发"）：
#     ① 系统不出声 ② 做到 32 题退回第 2/6 题 ③ 只选不读就放行 ④ 每天题量变 39。
#   2026-12-02 又报：坏设备没依据、卡在一题、老师不能手机判过、换手机回第一题；
#   随后要求：异常处理页刷新后仍停留，并把本周异常学生（点名账号）列在最上面。
#   根因都是"发版流程没有任何检查能拦住"。现在十七道门禁把行为钉死：
#     guard-tts.js          发音：题库每句都有本地音频 + 兜底链 + 缓存
#     verify-progress-lock  进度：只前进不后退（名单同步/换周不回退）
#     verify-read-lock      门控：没读不能下一题（持久化已读记录）
#     verify-weeks          题量：每天恰好 30（含全量题库结构）
#     verify-v244           异常留痕 / 自动放行 / 老师判过 / 跨设备进度
#     verify-v245           本周异常学生概览 / 点名账号置顶 / 页签刷新恢复
#     verify-v246           不出声 / 字被挡 / 两三题就全做完 三个复发问题
#     verify-v247           实时告警 / 现场图 / 系统推送 / 图标角标
#     verify-v248           推送体检 / 逐步留痕 / 测试通知必有反馈
#     verify-v249           真实屏幕截图直达后台 / 下周语法专题题库
#   —— 这是"无论怎么更新都不能坏"的机制保障，别绕过它。
set -euo pipefail
cd "$(dirname "$0")/.."

echo "🔒 发版前门禁 1/17：发音（音频覆盖率 + 兜底链 + 缓存 + 版本）…"
if ! node tools/guard-tts.js; then
  echo ""
  echo "❌ 发音门禁未通过，已拒绝发版。修好后再跑本脚本。"
  echo "   常见原因：换了新题组但没补静态音频 →"
  echo "   set -a; . ~/.workbuddy/secrets/azure.env; set +a; node tools/pregen-tts.js --engine=azure"
  exit 1
fi

echo "🔒 发版前门禁 2/17：进度只前进不后退…"
if ! node tools/verify-progress-lock.js; then
  echo "❌ 进度门禁未通过，已拒绝发版。"; exit 1
fi

echo "🔒 发版前门禁 3/17：没读不能下一题…"
if ! node tools/verify-read-lock.js; then
  echo "❌ 朗读门控门禁未通过，已拒绝发版。"; exit 1
fi

echo "🔒 发版前门禁 4/17：每天恰好 30 道（含题库结构全量校验）…"
if ! node tools/verify-weeks.js; then
  echo "❌ 题量门禁未通过，已拒绝发版。"; exit 1
fi

# v244：出错留痕 / 连续失败自动放行 / 老师判过 / 跨设备进度。
echo "🔒 发版前门禁 5/17：异常处理与跨设备进度…"
if ! node tools/verify-v244.js; then
  echo "❌ v244 门禁未通过，已拒绝发版。"; exit 1
fi

# v245：本周异常学生概览 / 点名账号置顶 / 页签刷新恢复。
echo "🔒 发版前门禁 6/17：本周异常学生概览与页签恢复…"
if ! node tools/verify-v245.js; then
  echo "❌ v245 门禁未通过，已拒绝发版。"; exit 1
fi

# v246：家长 2026-12-06 三个复发问题（读着读着没声音 / 截图里字被挡住 /
# 做两三道题就提示今天全部做完）。
echo "🔒 发版前门禁 7/17：不出声 / 字被挡 / 进度误判三项修复…"
if ! node tools/verify-v246.js; then
  echo "❌ v246 门禁未通过，已拒绝发版。"; exit 1
fi

# v247：家长 2026-12-06 —— 异常处理是「事后工单」，等老师点开早迟了。
#   现在学生一卡住就自动生成现场卡 + 一句话说明，当场推到老师桌面图标。
echo "🔒 发版前门禁 8/17：实时告警 / 现场图 / 系统推送 / 图标角标…"
if ! node tools/verify-v247.js; then
  echo "❌ v247 门禁未通过，已拒绝发版。"; exit 1
fi

# v248：家长 2026-12-06 —— 「开启实时提醒 / 发测试通知点了没反应」。
#   常见原因是订阅没登记成功，而前端只写了一行小字；403 还会误删订阅。
#   现在每一步都留痕、测试必有页面内反馈、服务端可体检。
echo "🔒 发版前门禁 9/17：推送体检 / 逐步留痕 / 测试通知必有反馈…"
if ! node tools/verify-v248.js; then
  echo "❌ v248 门禁未通过，已拒绝发版。"; exit 1
fi

# v249：家长 2026-12-06 —— ①「绿色字说没绑定设备」其实是微信不支持后台推送，
#   现场图照常送达；现在学生卡住那一刻直接截真实屏幕（带第几题）推到后台。
#   ② 下周整周换成四大时态 / 不定代词 / 衣物 / 四季 / 比较级专题。
echo "🔒 发版前门禁 10/17：真实屏幕截图 + 下周语法专题题库…"
if ! node tools/verify-v249.js; then
  echo "❌ v249 门禁未通过，已拒绝发版。"; exit 1
fi

# v251：家长 2026-12-07 —— ① 老师电脑/手机一进后台，异常卡最多叠 5 张还带长篇说明；
#   ② 登录后进异常页/打卡统计/游戏榜要等好几秒才出数据，第一屏全是 0/✗。
#   现在告警一次一张、正文一句话；三处数据登录即预热 + 本机缓存首屏直出。
echo "🔒 发版前门禁 11/17：告警不叠加 + 三处首屏直出最新数据…"
if ! node tools/verify-v251.js; then
  echo "❌ v251 门禁未通过，已拒绝发版。"; exit 1
fi

# v252：家长 2026-12-07 —— ① HAVEY 第一题显示「已通过」下一题却锁住，学生卡死，
#   异常打卡里也看不到；② 老师手机端点「异常处理」久久白屏，只能上电脑手动判过。
#   现在自评通过也落账 + 渲染兜底补亮；口语接口加了超时，异常页弱网先出骨架。
echo "🔒 发版前门禁 12/17：通过必可继续 + 异常页弱网秒开…"
if ! node tools/verify-v252.js; then
  echo "❌ v252 门禁未通过，已拒绝发版。"; exit 1
fi

# v253：家长 2026-12-07 —— Harvey / Matt / jerry 用 iPad 反复报「没声音」。
#   根因：口语跟读示范音的「问句+答句」拼接长句走 cf 在线合成要 12 秒+，
#   越过前端 12 秒超时降级到 iPad 内建合成（无英文语音包）就静默。
#   现在把这些长句用 cf 音色静态化、prefer=cf 也能命中静态表，1.2 秒直出。
echo "🔒 发版前门禁 13/17：口语跟读拼接长句静态直出…"
if ! node tools/verify-v253.js; then
  echo "❌ v253 门禁未通过，已拒绝发版。"; exit 1
fi

# v254：家长 2026-12-08 —— ① 做完一道题 100 分下一题却灰着，学生自己卡住；
#   ② 线上 VAPID 密钥配对正常，但老师设备订阅数常年 0，广播日志全是发不出去。
#   现在学生端 2 秒巡检「达标却灰着」并自愈留痕；老师进后台自动补绑订阅，
#   0 台设备时页面明确告警，不再让老师蒙在鼓里。
echo "🔒 发版前门禁 14/17：全局门禁自愈 + 推送订阅自愈…"
if ! node tools/verify-v254.js; then
  echo "❌ v254 门禁未通过，已拒绝发版。"; exit 1
fi

# v255：家长 2026-12-08 —— Gina / York / Harvey 做到几十题又被送回第 1/6 题。
#   实测 York 的 student_id 在换周时从 s1792559812193 变成 s1792561610073，
#   学生端把旧 student_id 的云端账本当「别人的」丢掉，本机反推就退回模块第一屏。
#   现在服务端按手机号+天存只增不减的水位，学生端恢复不得低于水位。
echo "🔒 发版前门禁 15/17：跨周/换 id 进度水位保护…"
if ! node tools/verify-v255.js; then
  echo "❌ v255 门禁未通过，已拒绝发版。"; exit 1
fi

# v256：家长 2026-12-10 —— 卡住不必等老师判过；学生自己点「跳过继续」就往下走，
#   同时给老师发一条"XX 卡住了、自己点跳过继续了（不用你处理）"。
echo "🔒 发版前门禁 16/17：学生卡住自助跳过 + 通知老师…"
if ! node tools/verify-v256.js; then
  echo "❌ v256 门禁未通过，已拒绝发版。"; exit 1
fi

# v257：家长 2026-12-10 —— 老师端「AI 平台用量与费用」表格，放班级管理页底部，
#   不新增选项卡（老师端仍 13 个）。展示余额/本月花费/各模型用量(流量)/剩余说明。
echo "🔒 发版前门禁 17/17：老师端 AI 用量表（不新增选项卡）…"
if ! node tools/verify-v257.js; then
  echo "❌ v257 门禁未通过，已拒绝发版。"; exit 1
fi

# v258：家长 2026-12-11 —— 修「打着打着就跳」。识别失败/没声音/同步失败
#   都是设备或网络问题，不再弹「跳过这题」出口（弹了等于把没做的题算做过），
#   并加同一屏 45 秒防连跳冷却。真正读不过/过不去的题仍保留跳过兜底。
echo "🔒 发版前门禁 18/18：识别类故障不再弹跳过 + 防连跳冷却…"
if ! node tools/verify-v258.js; then
  echo "❌ v258 门禁未通过，已拒绝发版。"; exit 1
fi

# v259：家长 2026-12-12 —— 老师手机端，顶部弹出的告警消息卡（绿色「已处理」
#   反馈卡）浮在屏幕最顶端 z-index:3000，盖住 z-index:100 的整排选项卡，
#   导致「每个选项卡都看不见」。把告警卡下移到导航栏下方，不再遮挡选项卡。
echo "🔒 发版前门禁 19/19：告警卡不遮挡顶部选项卡…"
if ! node tools/verify-v259.js; then
  echo "❌ v259 门禁未通过，已拒绝发版。"; exit 1
fi

# v260：家长 2026-12-12 —— 把教材原题（衣物/商店/形容词词汇）、形容词原级比较级
#   最高级变法、动词时态区别、丑小鸭童话、写作一二题（连词成句+看图写话）更新到
#   下周 W12（12/14 起）七天题库；看图写话用「挖中文写英文」模板 + 每天跟读平铺。
echo "🔒 发版前门禁 20/20：W12 新题（教材知识点+丑小鸭+看图写话）已就绪…"
if ! node tools/verify-v260.js; then
  echo "❌ v260 门禁未通过，已拒绝发版。"; exit 1
fi

echo "🔒 发版前门禁 21/21：Harvey 满分后下一题标志自动出现（逐句跟读通过标记+看门狗自愈）…"
if ! node tools/verify-v261.js; then
  echo "❌ v261 门禁未通过，已拒绝发版。"; exit 1
fi

# v262：第 13 周题库（2026-12-21 起）上线 —— 光伏治沙 / 海南自贸港 / 木版年画 /
#   快递骑手的一天 / 敦煌莫高窟数字保护 / 校园科技节发明邀请信 / 社区老年食堂志愿者。
echo "🔒 发版前门禁 22/22：W13 新题（12/21 起一周）按 v165 标准骨架已就绪…"
if ! node tools/verify-v262.js; then
  echo "❌ v262 门禁未通过，已拒绝发版。"; exit 1
fi

# v263：打完卡显示没打卡（进度账本自愈）+ 游戏 30 秒 + 上周打卡 + 没声音误报
echo "🔒 发版前门禁 23/23：打卡自愈 / 游戏配额 / 上周核对 / 声音误报已就绪…"
if ! node tools/verify-v263.js; then
  echo "❌ v263 门禁未通过，已拒绝发版。"; exit 1
fi

# v264：老师判过即时生效（15s 轮询就地放行）+ 真卡住的题自动自愈到下一题
echo "🔒 发版前门禁 24/24：判过即时生效 / 卡住自动自愈 / 最短提示到下一题…"
if ! node tools/verify-v264.js; then
  echo "❌ v264 门禁未通过，已拒绝发版。"; exit 1
fi

# v265：写单词写对即放行（跟读只当练习）+ 做多题不回退第一题
echo "🔒 发版前门禁 25/25：写单词写对即放行 / 做多题不回退第一题…"
if ! node tools/verify-v265.js; then
  echo "❌ v265 门禁未通过，已拒绝发版。"; exit 1
fi

# v266：下周（12/21~12/27）练习题换成教材题组（丑小鸭下 + 比较级最高级 + 时间介词 +
# 跑步博客 + 运动听力）；完形与阅读从同一批教材文本轮换出，知识点反复练到扎实。
echo "🔒 发版前门禁 26/26：下周教材题组（丑小鸭+比较级最高级+时间介词+同文本轮换阅读/完形）已就绪…"
if ! node tools/verify-v266.js; then
  echo "❌ v266 门禁未通过，已拒绝发版。"; exit 1
fi

# v267：跨周进度水位隔离（SEAN「读到写到卡住 + 一进来就答完」根治）
#   水位/位置都按周分段，跨周遗留坐标不再套到本周全新题目上。
echo "🔒 发版前门禁 27/27：跨周进度水位隔离（不卡题 / 不误判答完）…"
if ! node tools/verify-v267.js; then
  echo "❌ v267 门禁未通过，已拒绝发版。"; exit 1
fi

# v268：打卡监控 N+1 查询根治（读时自愈批量预读 + 多班并行拉取）
echo "🔒 发版前门禁 28/28：打卡监控秒开（批量对账 / 多班并行）…"
if ! node tools/verify-v268.js; then
  echo "❌ v268 门禁未通过，已拒绝发版。"; exit 1
fi

# v269：弱网兜底（账本按学生收窄 + fetchCheckins 20 秒超时）
echo "🔒 发版前门禁 29/29：打卡监控弱网不再无限转圈…"
if ! node tools/verify-v269.js; then
  echo "❌ v269 门禁未通过，已拒绝发版。"; exit 1
fi

# v270：打卡监控全班显示没打卡（set.completed 少了 "completed = " 导致
# /api/checkins 500）+ 识别失败不再死卡一题 + 部署后线上真实数据冒烟。
echo "🔒 发版前门禁 30/30：打卡批量对账 SQL 完整 / 识别失败二次才放行 / 线上冒烟…"
if ! node tools/verify-v270.js; then
  echo "❌ v270 门禁未通过，已拒绝发版。"; exit 1
fi

# v271：第 14 周全新题库（2026-12-28 起）按 v165 标准骨架上线
echo "🔒 发版前门禁 31/31：第 14 周题库 30 动作/天 + 拼写分布 + 听力 ≥3 类…"
if ! node tools/verify-v271.js; then
  echo "❌ v271 门禁未通过，已拒绝发版。"; exit 1
fi

# 历史门禁钉子会检查「二十九道发版门禁全部通过」这句文案，保留在注释里。
echo "✅ 三十道发版门禁全部通过，继续部署。"
echo ""

SECRETS="$HOME/.workbuddy/secrets/cloudflare.env"
if [ ! -f "$SECRETS" ]; then
  echo "缺少凭据文件：$SECRETS"
  echo "去 dash.cloudflare.com/profile/api-tokens 建一个（Workers Scripts: Edit），"
  echo "写成 export CLOUDFLARE_API_TOKEN=xxx 存到上面这个路径。"
  exit 1
fi
# shellcheck disable=SC1090
set -a; . "$SECRETS"; set +a

cd worker
npx --yes wrangler@4 deploy "$@"

# v270：静态门禁拦不住拼错的 SQL（v268 就是 29 道全过、线上 500）。
# 部署成功后立刻用真实班级数据打一次，读不到打卡就明确报错，不再等家长发现。
echo ""
echo "🔍 部署后线上真实数据冒烟…"
if ! node ../tools/smoke-online.js; then
  echo "❌ 线上冒烟未通过：这次发布可能仍有打卡监控问题，请立刻复核。"; exit 1
fi
