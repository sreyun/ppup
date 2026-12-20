# 星光秘境云服务:Node.js 服务端提供静态页面 + 账号/存档/AI 自由提问。
# 由 WPECS 流水线的镜像任务构建并推送,部署时由平台按标准 Compose 配置拉起。
FROM node:22-alpine

ARG VERSION=dev
LABEL org.opencontainers.image.title="ppup" \
      org.opencontainers.image.description="星光秘境:小学闯关学习网页游戏(云服务)" \
      org.opencontainers.image.version="${VERSION}"

WORKDIR /app
COPY package.json index.html manifest.webmanifest sw.js ./
COPY src ./src
COPY server ./server

ENV NODE_ENV=production
ENV VERSION=${VERSION}
ENV PORT=80
ENV HOST=0.0.0.0
ENV DATA_DIR=/data

VOLUME ["/data"]
EXPOSE 80
HEALTHCHECK --interval=10s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1/healthz || exit 1

CMD ["node", "server/index.mjs"]
