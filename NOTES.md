# Catatan aset Punten, Gas!

Semua yang dipakai di game dicatat di sini: asalnya, lisensinya, dan apakah harus disebut di kredit.

| Berkas di game | Nama asli | Pembuat | Tautan | Lisensi | Kredit wajib? | Diubah? | Tanggal |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `data/gerak.js` | Universal Animation Library (Standard) | Quaternius | https://opengameart.org/content/universal-animation-library | CC0 1.0 | Tidak, tetapi tetap disebut | Ya. Klip dipindahkan ke rangka tokoh game, telapak kaki dikunci ke lantai, panjang langkah disesuaikan | 1 Jan 2027 |
| `data/gerak.js` | Universal Animation Library 2 (Standard) | Quaternius | https://opengameart.org/content/universal-animation-library-2 | CC0 1.0 | Tidak, tetapi tetap disebut | Ya, sama seperti di atas | 1 Jan 2027 |
| `suara/*.mp3`, `data/vokal.js` | Suara 19 tokoh (691 potongan), dibuat dengan model VoxCPM2 | Model: OpenBMB | https://huggingface.co/openbmb/VoxCPM2 | Model Apache-2.0, boleh komersial | Pembuat model meminta hasil AI diberi label | Ya. Dirapikan, diratakan kerasnya, dimampatkan | 1 Jan 2027 |
| `data/peta.js` | Data peta Cijantung dan Kalisari | OpenStreetMap contributors | https://www.openstreetmap.org/copyright | ODbL 1.0 | **Ya**, harus tetap tampil di game | Ya. Jarak dirapatkan, sebagian rumah dijarangkan | 25 Des 2026 |
| `lib/three.module.min.js` | three.js r170 | three.js authors | https://threejs.org | MIT | Teks lisensi ikut disertakan | Tidak | 25 Des 2026 |
| `fonts/` | Titan One, Carter One, Patrick Hand, Plus Jakarta Sans | Pembuat masing-masing huruf | https://fonts.google.com | SIL OFL 1.1 | Teks lisensi ikut disertakan | Hanya dikecilkan isinya | 25 Des 2026 |
| `musik/es-lilin.mp3`, `musik/tong-diceungceurikan.mp3` | Berkas dari folder `bgm game mamang` | Kanal YouTube berlogo NCSS | Tautan video belum dicatat | **Belum jelas** | Belum jelas | Kerasnya diratakan | 26 Des 2026 |

## Klip gerakan yang dipakai

Berdiri, ngobrol, melipat tangan, menelepon, berjalan (biasa, tegap, cepat, langkah pendek untuk sarung dan gamis), memikul, lari, mengendap-endap, duduk, duduk sambil ngobrol, berlutut memperbaiki motor, menyodorkan barang, bangkit sehabis mengangkat, dan joget.

## Dibuat sendiri

Model 3D, tekstur, tampilan, naskah, bunyi efek (motor, klakson, token listrik, hujan), ikon, kode.
Gerakan naik motor, melambai, hormat, dan menyapu juga dihitung di kode karena tidak ada klip gratis yang pas. Semuanya ditempel di atas klip berdiri dari Quaternius.

## Sementara, harus diganti atau dipastikan

- **Musik latar.** Judul videonya bertuliskan "no copyright", tetapi itu belum tentu izin untuk game yang dijual. Minta izin tertulis atau ganti lagunya sebelum rilis.
- **Suara tokoh** dari AI dipakai dulu untuk versi awal. Kalau nanti direkam dengan pengisi suara asli, cukup ganti berkas di `suara/` dan `data/vokal.js`.
