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
# v240：发版前强制跑发音门禁（guard-tts.js）。
#   2026-11-30 事故：换题组后漏生成静态音频，学生全线报「系统不出声」，
#   但发版流程没有任何检查能拦住。门禁会逐句核对题库里每一句朗读文本都有
#   本地音频 + 兜底链 / 缓存 / 版本都完好，缺一项就拒绝部署。
#   —— 这是"无论怎么更新，读句子都不能坏"的机制保障，别绕过它。
set -euo pipefail
cd "$(dirname "$0")/.."

echo "🔒 发版前发音门禁：校验题库朗读文本覆盖率 + 兜底链 + 缓存 + 版本…"
if ! node tools/guard-tts.js; then
  echo ""
  echo "❌ 发音门禁未通过，已拒绝发版。修好后再跑本脚本。"
  echo "   常见原因：换了新题组但没补静态音频 →"
  echo "   set -a; . ~/.workbuddy/secrets/azure.env; set +a; node tools/pregen-tts.js --engine=azure"
  exit 1
fi
echo "✅ 发音门禁通过，继续部署。"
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
