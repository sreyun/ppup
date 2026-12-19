# 星光秘境体验版:纯静态站点,用 nginx 提供服务。由 WPECS 流水线的镜像任务构建并推送,部署时由平台按标准 Compose 配置拉起。
# 基础镜像默认走国内镜像源;可用构建参数 NGINX_IMAGE 覆盖。
ARG NGINX_IMAGE=docker.m.daocloud.io/library/nginx:1.27-alpine
FROM ${NGINX_IMAGE}

ARG VERSION=dev
LABEL org.opencontainers.image.title="ppup" \
      org.opencontainers.image.description="星光秘境:小学闯关学习网页游戏(一期体验版)" \
      org.opencontainers.image.version="${VERSION}"

COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY index.html /usr/share/nginx/html/index.html
COPY src /usr/share/nginx/html/src
RUN echo "${VERSION}" > /usr/share/nginx/html/version.txt

EXPOSE 80
HEALTHCHECK --interval=10s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1/index.html || exit 1
