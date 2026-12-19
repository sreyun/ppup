#!/bin/sh
# 流水线里的浏览器走查:启动服务端(自由提问用 mock),用 Chromium 走完主要流程并截图。
# 不在本地运行。截图保存在 e2e-shots/,作为流水线产物。
set -eu
if ! command -v chromium >/dev/null 2>&1; then
  echo '== 安装 Chromium'
  if ! curl -fs -m 10 -o /dev/null http://deb.debian.org/debian/dists/stable/Release 2>/dev/null; then
    sed -i 's#deb.debian.org#mirrors.ustc.edu.cn#g' /etc/apt/sources.list.d/debian.sources 2>/dev/null || true
    sed -i 's#deb.debian.org#mirrors.ustc.edu.cn#g' /etc/apt/sources.list 2>/dev/null || true
  fi
  apt-get update -qq >/dev/null && apt-get install -y -qq --no-install-recommends chromium >/dev/null
fi
echo '== playwright-core'
npm install --no-save --no-audit --no-fund --loglevel=error --registry="${NPM_REGISTRY:-https://registry.npmmirror.com}" playwright-core@1.49.1
echo '== 启动服务'
rm -rf /tmp/ppup-data
mkdir -p /tmp/ppup-data
AI_PROVIDER=mock DATA_DIR=/tmp/ppup-data PORT=8080 HOST=127.0.0.1 RATE_REGISTER=200 RATE_LOGIN=200 node server/index.mjs >/tmp/ppup.log 2>&1 &
SRV_PID=$!
trap 'kill "$SRV_PID" 2>/dev/null || true' EXIT
READY=0
for i in $(seq 1 30); do
  if node -e "fetch('http://127.0.0.1:8080/healthz').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"; then
    READY=1
    break
  fi
  sleep 1
done
if [ "$READY" -ne 1 ]; then
  echo '== 服务启动超时,日志如下:'
  tail -40 /tmp/ppup.log
  exit 1
fi
echo '== 浏览器走查'
set +e
BASE=http://127.0.0.1:8080/ CHROMIUM="$(command -v chromium)" SHOTS=e2e-shots node tests/e2e/smoke.mjs
r=$?
set -e
if [ $r -ne 0 ]; then
  echo '== 服务日志'
  tail -40 /tmp/ppup.log
fi
exit $r
