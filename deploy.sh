#!/usr/bin/env bash
# Deploy UI ke VPS. Dipakai dari laptop maupun GitHub Actions (.github/workflows/ci.yml,
# setiap push ke main):
#
#   DEPLOY_HOST=deploy@ip-vps ./deploy.sh
#
# Yang dilakukan:
#   1. npm test + build (dist/)
#   2. upload dist/ ke ~/slicing-bookstore.new di VPS
#   3. pasang ke /opt/slicing-bookstore/dist (versi lama disimpan sebagai dist.prev)
#   4. cek /app/; kalau gagal, otomatis kembali ke dist.prev
#
# Caddy menyajikan folder itu di http://<ip>/app/ (lihat deploy/Caddyfile di repo api-bookstore).
# User `deploy` di VPS memiliki /opt/slicing-bookstore, jadi tidak perlu sudo maupun password.
# Alamat VPS sengaja tidak ditulis di repo (repo public). Agar tidak mengetik ulang,
# simpan di shell: export DEPLOY_HOST=deploy@ip-vps
set -euo pipefail

HOST="${DEPLOY_HOST:?isi DEPLOY_HOST, contoh: DEPLOY_HOST=deploy@ip-vps ./deploy.sh}"

cd "$(dirname "$0")"

echo "==> [1/3] test + build"
npm test
npm run build

echo "==> [2/3] upload ke $HOST"
COPYFILE_DISABLE=1 tar --no-xattrs -C dist -czf - . | ssh "$HOST" 'rm -rf ~/slicing-bookstore.new && mkdir ~/slicing-bookstore.new && tar -C ~/slicing-bookstore.new -xzf -'

echo "==> [3/3] pasang + cek"
# Salin ke dist.tmp dulu lalu mv, supaya Caddy tidak pernah melihat folder setengah jadi.
ssh "$HOST" '
set -e
cd /opt/slicing-bookstore
rm -rf dist.tmp dist.prev
cp -r ~/slicing-bookstore.new dist.tmp
chmod -R a+rX dist.tmp
if [ -d dist ]; then mv dist dist.prev; fi
mv dist.tmp dist
rm -rf ~/slicing-bookstore.new

if curl -fsS -o /dev/null localhost/app/; then
  echo "OK: UI terpasang. Rollback manual: cd /opt/slicing-bookstore && rm -rf dist && mv dist.prev dist"
  exit 0
fi

echo "GAGAL: /app/ tidak merespons 200, kembali ke versi lama..."
if [ -d dist.prev ]; then rm -rf dist && mv dist.prev dist; fi
exit 1
'
