#!/usr/bin/env bash
# Install the game from a complete checkout or the original release ZIP.
set -euo pipefail
[[ $EUID -eq 0 ]] || { echo "Use: sudo bash quick-install.sh [Yutown-Telegram.zip]" >&2; exit 1; }
ROOT=$(cd "$(dirname "$0")" && pwd)
TMP=$(mktemp -d -t yutown-install-XXXXXXXX)
trap 'rm -rf "$TMP"' EXIT
umask 077
[[ $# -le 1 ]] || { echo "Usage: sudo bash quick-install.sh [Yutown-Telegram.zip]" >&2; exit 2; }
command -v apt-get >/dev/null || { echo "Ubuntu apt-get required" >&2; exit 1; }
apt-get update
apt-get install -y unzip curl iproute2 nginx certbot ca-certificates
if [[ $# -eq 1 ]]; then
  ZIP=$(realpath "$1")
  [[ -f "$ZIP" ]] || { echo "Archive not found: $ZIP" >&2; exit 1; }
  unzip -tqq "$ZIP" || { echo "Archive integrity check failed" >&2; exit 1; }
  unzip -q "$ZIP" -d "$TMP"
  if [[ -f "$TMP/package.json" ]]; then
    SRC="$TMP"
  elif [[ -f "$TMP/Yutown/package.json" ]]; then
    SRC="$TMP/Yutown"
  else
    echo "ZIP must contain package.json at the root or inside Yutown/" >&2
    exit 1
  fi
else
  SRC="$ROOT"
fi
for p in package.json package-lock.json server/main.js server/game.js server/telegram.js client/index.html client/main.js client/style.css yutown_assets/yutown-icon.webp deploy/ubuntu/install.sh deploy/ubuntu/https.sh deploy/ubuntu/yutown.service; do
  [[ -f "$SRC/$p" ]] || { echo "Missing $p; pass the original Yutown-Telegram.zip as an argument." >&2; exit 1; }
done
[[ -x /usr/bin/node ]] || { echo "Install Node.js 24 LTS at /usr/bin/node first (do not replace shared server runtimes blindly)." >&2; exit 1; }
/usr/bin/node -e 'if (+process.versions.node.split(".")[0] !== 24) process.exit(1); require("node:sqlite")' || { echo "Node.js 24 required" >&2; exit 1; }
command -v npm >/dev/null || { echo "npm missing" >&2; exit 1; }
cd "$SRC"
if [[ -f /etc/yutown/app.env ]]; then
  bash deploy/ubuntu/install.sh
else
  [[ -t 0 ]] || { echo "TTY required to enter the bot token securely" >&2; exit 1; }
  printf 'Token @YutownGameBot (hidden): '
  IFS= read -rs TOKEN
  printf '\n'
  [[ -n "$TOKEN" ]] || { echo "Empty token" >&2; exit 1; }
  KEY=$(printf '%s' "$TOKEN" | /usr/bin/node -e 'const {createHmac}=require("node:crypto");let s="";process.stdin.setEncoding("utf8");process.stdin.on("data",x=>s+=x);process.stdin.on("end",()=>{if(!/^\d+:[A-Za-z0-9_-]+$/.test(s))process.exit(2);process.stdout.write(createHmac("sha256","WebAppData").update(s).digest("hex"))});')
  unset TOKEN
  printf 'YUTOWN_WEBAPP_KEY=%s\n' "$KEY" > "$TMP/app.env"
  unset KEY
  chmod 600 "$TMP/app.env"
  bash deploy/ubuntu/install.sh "$TMP/app.env"
fi
if bash deploy/ubuntu/https.sh; then
  echo "Game ready: https://tggame.markol.fun/"
else
  echo "Game installed; HTTPS requires manual attention. See DEPLOY.md." >&2
  exit 1
fi
echo "Cloudflare Worker and Telegram webhook must be connected separately: see DEPLOY.md."
