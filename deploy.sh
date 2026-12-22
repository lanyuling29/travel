#!/usr/bin/env bash
set -euo pipefail

# 用法：bash deploy.sh [Nginx网站根目录]
# 示例：bash deploy.sh /var/www/html
# 若不传参数，脚本会自动尝试从 /etc/nginx 检测当前生效的 root 目录。

TARGET_DIR="${1:-}"

if [[ -z "${TARGET_DIR}" ]]; then
  if [[ -d /etc/nginx ]]; then
    TARGET_DIR="$(grep -RhoE '^\s*root\s+[^;]+' /etc/nginx/sites-enabled /etc/nginx/conf.d /etc/nginx/nginx.conf 2>/dev/null | head -n1 | awk '{print $2}' || true)"
  fi
fi

if [[ -z "${TARGET_DIR}" ]]; then
  for candidate in /var/www/html /usr/share/nginx/html; do
    if [[ -d "${candidate}" ]]; then
      TARGET_DIR="${candidate}"
      break
    fi
  done
fi

if [[ -z "${TARGET_DIR}" ]]; then
  echo "未自动检测到 Nginx 网站根目录，请手动指定，例如："
  echo "  bash deploy.sh /var/www/html"
  exit 1
fi

echo "==> 目标网站目录: ${TARGET_DIR}"

if ! command -v node >/dev/null 2>&1; then
  echo "错误：未检测到 Node.js，请先安装 Node.js 20 或 22。"
  exit 1
fi

NODE_MAJOR="$(node -p "process.versions.node.split('.')[0]")"
if [[ "${NODE_MAJOR}" -lt 20 ]]; then
  echo "错误：当前 Node.js 版本为 $(node -v)，构建需要 Node.js 20 或更高版本。"
  exit 1
fi

if [[ -d .git ]]; then
  echo "==> 拉取 GitHub 最新代码..."
  git pull --ff-only || true
fi

echo "==> 安装依赖..."
npm install --no-audit --no-fund

echo "==> 构建静态文件..."
npm run build

echo "==> 同步静态文件到 ${TARGET_DIR} ..."
if command -v sudo >/dev/null 2>&1 && [[ "$(id -u)" -ne 0 ]]; then
  SUDO="sudo"
else
  SUDO=""
fi

${SUDO} mkdir -p "${TARGET_DIR}"
${SUDO} cp -r dist/* "${TARGET_DIR}/"
${SUDO} cp "${TARGET_DIR}/index.html" "${TARGET_DIR}/2026travel.html"

if command -v nginx >/dev/null 2>&1; then
  echo "==> 检查并重载 Nginx..."
  ${SUDO} nginx -t && ${SUDO} systemctl reload nginx || ${SUDO} nginx -s reload || true
fi

echo "==> 部署完成！"
echo "请打开：http://35.215.148.218/2026travel.html"
