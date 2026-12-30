#!/bin/bash
# Mengalihkan nginx dari Blade ke frontend ini. Jalankan di server:
#   sudo bash setup-server.sh            memasang
#   sudo bash setup-server.sh kembali    kembali ke pengaturan sebelumnya
set -euo pipefail

SITE=${SITE:-/etc/nginx/sites-available/my-app}
WEB=${WEB:-/var/www/multifunction-fr}
BOT=${BOT:-/var/www/trading-app}
OLD=$SITE.sebelum-vue
HERE=$(cd "$(dirname "$0")" && pwd)

[ "$(id -u)" = 0 ] || { echo "Jalankan dengan sudo."; exit 1; }

reload() { nginx -t && nginx -s reload; }

if [ "${1:-}" = kembali ]; then
    [ -f "$OLD" ] || { echo "Tidak ada cadangan $OLD."; exit 1; }
    cp "$OLD" "$SITE"
    reload
    echo "Pengaturan lama dipakai lagi."
    exit
fi

# Folder milik pengguna biasa, supaya deploy berikutnya tidak butuh sudo.
install -d -o "${SUDO_USER:-root}" -g www-data -m 755 "$WEB" "$BOT"

# Hasil build yang diletakkan di sebelah skrip ini ikut dipasang.
if [ -f "$HERE/dist/index.html" ]; then
    cp -r "$HERE/dist/." "$WEB/"
    chown -R "${SUDO_USER:-root}" "$WEB"
    chmod -R u=rwX,go=rX "$WEB"
fi
[ -f "$WEB/index.html" ] || { echo "Letakkan hasil build di $HERE/dist dulu."; exit 1; }

[ -f "$OLD" ] || cp "$SITE" "$OLD"
BEFORE=$(mktemp)
cp "$SITE" "$BEFORE"
cp "$HERE/nginx.conf" "$SITE"
if ! reload; then
    cp "$BEFORE" "$SITE"
    echo "Pengaturan baru ditolak nginx; yang lama dikembalikan."
    exit 1
fi
echo "Selesai. Untuk membatalkan: sudo bash $0 kembali"
