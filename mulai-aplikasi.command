#!/bin/bash
# Klik dua kali file ini di macOS untuk menjalankan aplikasi Menjadi Tangguh.
cd "$(dirname "$0")" || exit 1
if ! command -v node >/dev/null 2>&1; then echo "Node.js belum terpasang. Lihat README.md bagian 4."; read -r -p "Tekan Enter untuk menutup"; exit 1; fi
[ -d node_modules ] || npm install
(sleep 4; open "http://localhost:5173") &
npm run dev
