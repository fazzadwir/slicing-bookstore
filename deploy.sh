#!/usr/bin/env bash
# Deploy UI ke VPS (jalankan dari laptop):
#
#   DEPLOY_HOST=user@ip-vps ./deploy.sh
#
# Yang dilakukan:
#   1. npm test + build (dist/)
#   2. upload dist/ ke ~/slicing-bookstore.new di VPS
#   3. pasang ke /opt/slicing-bookstore/dist (versi lama disimpan sebagai dist.prev)
#
# Caddy menyajikan folder itu di http://<ip>/app/ (lihat deploy/Caddyfile di repo learn-api).
# Alamat VPS sengaja tidak ditulis di repo (repo public). Agar tidak mengetik ulang,
# simpan di shell: export DEPLOY_HOST=user@ip-vps
set -euo pipefail

HOST="${DEPLOY_HOST:?isi DEPLOY_HOST, contoh: DEPLOY_HOST=user@ip-vps ./deploy.sh}"

cd "$(dirname "$0")"

echo "==> [1/3] test + build"
npm test
npm run build

echo "==> [2/3] upload ke $HOST"
COPYFILE_DISABLE=1 tar --no-xattrs -C dist -czf - . | ssh "$HOST" 'rm -rf ~/slicing-bookstore.new && mkdir ~/slicing-bookstore.new && tar -C ~/slicing-bookstore.new -xzf -'

echo "==> [3/3] pasang (mungkin diminta password sudo)"
# Salin ke dist.tmp dulu lalu mv, supaya Caddy tidak pernah melihat folder setengah jadi.
ssh -t "$HOST" '
set -e
cd /opt/slicing-bookstore 2>/dev/null || { sudo mkdir -p /opt/slicing-bookstore && cd /opt/slicing-bookstore; }
sudo rm -rf dist.tmp dist.prev
sudo cp -r ~/slicing-bookstore.new dist.tmp
sudo chmod -R a+rX dist.tmp
if [ -d dist ]; then sudo mv dist dist.prev; fi
sudo mv dist.tmp dist
rm -rf ~/slicing-bookstore.new
echo "OK: UI terpasang. Rollback: cd /opt/slicing-bookstore && sudo rm -rf dist && sudo mv dist.prev dist"
'
