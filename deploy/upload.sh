#!/bin/bash
# Pemakaian: upload.sh <folder build> <user@server> <folder tujuan> [pilihan ssh...]
set -euo pipefail
FROM=$1 HOST=$2 TO=$3
shift 3
[ -f "$FROM/index.html" ] || { echo "$FROM/index.html tidak ada, jalankan npm run build dulu."; exit 1; }
# index.html dikirim terakhir, supaya halaman tidak menunjuk file yang belum sampai.
rsync -a --no-group -e "ssh $*" --exclude index.html "$FROM/" "$HOST:$TO/"
rsync -a --no-group -e "ssh $*" --delete-after "$FROM/" "$HOST:$TO/"
