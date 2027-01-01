#!/bin/bash
# Membuat kunci tanda tangan aplikasi. Cukup SEKALI seumur aplikasi. Sandinya kamu ketik sendiri dan tidak disimpan di mana pun.
# Jalankan di Mac: bash buat-kunci.sh   (butuh Java; ikut terpasang bersama Android Studio)
set -e
cd "$(dirname "$0")/android"
KT="$(command -v keytool || true)"
[ -x "/Applications/Android Studio.app/Contents/jbr/Contents/Home/bin/keytool" ] && KT="/Applications/Android Studio.app/Contents/jbr/Contents/Home/bin/keytool"
[ -z "$KT" ] && { echo "keytool belum ada. Pasang Android Studio atau Java dulu."; exit 1; }
[ -f kunci-rilis.jks ] && { echo "kunci-rilis.jks sudah ada. Tidak dibuat ulang supaya kunci lama tidak hilang."; exit 1; }
echo "Pilih sandi (minimal 6, pakai huruf dan angka saja), lalu isi nama. Tekan y di akhir."
"$KT" -genkeypair -v -keystore kunci-rilis.jks -alias punten-gas -keyalg RSA -keysize 2048 -validity 10000
base64 < kunci-rilis.jks | tr -d '\n' > kunci-rilis.base64.txt
echo
echo "Selesai. Simpan dua berkas ini di tempat aman di luar folder proyek juga:"
echo "  android/kunci-rilis.jks"
echo "  android/kunci-rilis.base64.txt  (isinya untuk rahasia KUNCI_BASE64 di GitHub)"
