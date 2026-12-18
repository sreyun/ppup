#!/usr/bin/env bash
# 星光秘境体验版部署脚本:由 WPECS 流水线「ppup 开发验证」的部署任务经 SSH 在 15-ysx 上执行。
# 把产物里的静态站点放到 /opt/ci/ppup/html,nginx 容器只监听 127.0.0.1:19115,
# 经平台「服务发布」开放为 https://ppup.ecs.sreyun.com/ 。保留最近 5 个版本,不影响本机其他服务。
# 用法:deploy-15-ysx.sh [站点目录],默认为脚本旁边的 site/
set -euo pipefail
exec </dev/null

SRC=${1:-$(cd "$(dirname "$0")" && pwd)/site}
APP=/opt/ci/ppup
PORT=19115
NAME=ppup-web

test -f "$SRC/index.html" || { echo "产物里没有 index.html:$SRC"; exit 1; }
REL="$APP/releases/$(cat "$SRC/version.txt" 2>/dev/null | cut -d' ' -f1 || true)"
[ "$REL" = "$APP/releases/" ] && REL="$APP/releases/$(date +%Y%m%d%H%M%S)"
mkdir -p "$APP/releases" "$APP/html"
rm -rf "$REL" && mkdir -p "$REL" && cp -r "$SRC"/. "$REL"/

# 端口被别的程序占用时直接失败,不抢端口
if command -v ss >/dev/null && ss -ltn "sport = :$PORT" | grep -q LISTEN; then
  if ! docker ps --format '{{.Names}} {{.Ports}}' | grep -q "^$NAME .*:$PORT->"; then
    echo "端口 $PORT 已被其他程序占用:"
    ss -ltnp "sport = :$PORT" || true
    exit 1
  fi
fi

# nginx 镜像:本机已有的优先,其次依次尝试镜像源
IMG=""
for c in nginx:1.27-alpine nginx:alpine nginx:latest; do
  if docker image inspect "$c" >/dev/null 2>&1; then IMG=$c; break; fi
done
if [ -z "$IMG" ]; then
  for c in swr.cn-east-3.myhuaweicloud.com/sreyun/nginx:1.27-alpine docker.m.daocloud.io/library/nginx:1.27-alpine nginx:1.27-alpine; do
    echo "尝试拉取 $c"
    if timeout 180 docker pull -q "$c" >/dev/null 2>&1; then IMG=$c; break; fi
  done
fi
test -n "$IMG" || { echo '拉取 nginx 镜像失败'; exit 1; }
echo "nginx 镜像:$IMG"

cat > "$APP/nginx.conf" <<'EOF'
server {
  listen 80;
  root /usr/share/nginx/html;
  index index.html;
  charset utf-8;
  location = /index.html { add_header Cache-Control "no-cache"; }
  location ~* \.(js|css)$ { add_header Cache-Control "no-cache"; }
  location / { try_files $uri $uri/ /index.html; }
}
EOF

cat > "$APP/docker-compose.yml" <<EOF
services:
  web:
    image: $IMG
    container_name: $NAME
    restart: unless-stopped
    # 用 Docker 默认网桥,不新建网络:本机 Docker 地址池已紧张,新网络可能与 192.168 网段冲突
    network_mode: bridge
    ports:
      - "127.0.0.1:$PORT:80"
    volumes:
      - $APP/html:/usr/share/nginx/html:ro
      - $APP/nginx.conf:/etc/nginx/conf.d/default.conf:ro
EOF

# 原地替换站点文件(挂载的是目录,容器不用重建)
find "$APP/html" -mindepth 1 -delete
cp -r "$REL"/. "$APP/html"/
cd "$APP"
docker compose up -d 2>&1 | tail -3
docker exec "$NAME" nginx -s reload >/dev/null 2>&1 || true
ls -1dt "$APP"/releases/* | tail -n +6 | xargs -r rm -rf
docker compose ps
echo "已部署:$(cat "$APP/html/version.txt" 2>/dev/null || echo 未知版本)"
