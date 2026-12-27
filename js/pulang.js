// pulang.js — pulang dari antaran jauh: jalannya boleh dipotong lewat adegan pendek di atas motor, dan Mamang mengeluh dengan kalimat yang berganti-ganti.
import { jepit } from './inti.js';
import * as P from './peta.js';
import * as UI from './ui.js';
import { IRIT } from './pemain.js';
import { bunyi } from './suara.js';
import { cuaca } from './cuaca.js';
import { kosongkan } from './lalin.js';
import { DETIK_PER_JAM } from './usaha.js';

const { bicara, pilih } = UI;
export const JAUH = 280; // meter rute; lebih dekat dari ini Mamang pulang sendiri tanpa ditanya

// [kata kunci, kapan boleh diucapkan, kalimat]
const KELUH = [
  ['jauh', 'selalu', 'Jauh euy. Ini antar gas apa mudik?'],
  ['jauh', 'selalu', 'Jauh euy. Berangkat masih wangi, pulang sudah begini.'],
  ['capek', 'selalu', 'Capek euy. Motornya juga, tuh, dari tadi batuk-batuk.'],
  ['capek', 'selalu', 'Capek euy. Yang diantar galonnya, yang kosong Mamang.'],
  ['pegel', 'selalu', 'Pegel euy. Pinggang kiri sama kanan sudah nggak saling sapa.'],
  ['pegel', 'selalu', 'Pegel euy. Sudah waktunya koyo cabai turun tangan.'],
  ['lapar', 'selalu', 'Lapar euy. Lewat tukang bakso, terpaksa lihat ke arah lain.'],
  ['kesemutan', 'selalu', 'Kesemutan euy. Kaki kanan kayaknya sudah sampai duluan.'],
  ['ngantuk', 'selalu', 'Ngantuk euy. Angin sepoi-sepoi begini jebakan.'],
  ['tipis', 'selalu', 'Tipis euy. In this economy, ongkir segini habisnya di koyo.'],
  ['bokong', 'selalu', 'Panas euy, joknya. Bokong Mamang sudah setengah mateng.'],
  ['panas', 'siang', 'Panas euy. Helmnya sudah kayak panci, tinggal masukin mi.'],
  ['panas', 'siang', 'Panas euy. Aspalnya bisa buat goreng telur, tapi telurnya lagi mahal.'],
  ['haus', 'siang', 'Haus euy. Seharian bawa galon, minumnya belum.'],
  ['debu', 'siang', 'Debu euy. Muka Mamang sudah bisa ditanami cabai.'],
  ['silau', 'sore', 'Silau euy. Mataharinya pas banget di depan muka.'],
  ['lemes', 'sore', 'Lemes euy. Baterai HP penuh, baterai Mamang tinggal satu garis.'],
  ['basah', 'hujan', 'Basah euy. Sandal bunyinya sudah kayak bebek.'],
  ['dingin', 'hujan', 'Dingin euy. Kumis Mamang ikut menggigil.'],
  ['licin', 'hujan', 'Licin euy. Pelan-pelan aja, yang penting giginya utuh.'],
  ['gelap', 'malam', 'Gelap euy. Lampu motor cuma cukup buat sopan santun.'],
  ['sepi', 'malam', 'Sepi euy. Kodok saja sudah tutup warung.'],
  ['angin', 'malam', 'Masuk angin euy. Anginnya masuk, uangnya keluar.']];
const BUKA = [['jauh', 'selalu', 'Jauh euy.'], ['capek', 'selalu', 'Capek euy.'], ['pegel', 'selalu', 'Pegel euy.'], ['lapar', 'selalu', 'Lapar euy.'], ['gempor', 'selalu', 'Gempor euy.'], ['panas', 'siang', 'Panas euy.'], ['haus', 'siang', 'Haus euy.'], ['lemes', 'sore', 'Lemes euy.'], ['basah', 'hujan', 'Basah euy.'], ['dingin', 'hujan', 'Dingin euy.'], ['gelap', 'malam', 'Gelap euy.'], ['angin', 'malam', 'Dingin euy.']];
const SAPA = ['Kang Wawan, mukanya kayak habis dijemur.', 'Pulang juga. Nasinya dari tadi nanyain.', 'Minum dulu, Kang. Air putih, gratis.', 'Jauh, Kang? Itu debunya buat oleh-oleh?', 'Duduk dulu, Kang. Galonnya nggak ke mana-mana.', 'Kang, helmnya dibuka dulu. Ini sudah di rumah.'];

export function pasangPulang(G, C, H) {
  const { p, T, A, detik, tunggu, kunci } = H, w = T.warung, jrk = q => Math.hypot(p.x - q.x, p.z - q.z);
  C.urusan = 0; C.sedangPulang = false;

  /* ---------- keluhan: dipilih yang cocok dengan jam dan cuaca, tidak diulang sebelum yang lain kebagian */
  const cocok = k => { const j = G.jam, hj = cuaca.hujan > .3, ml = j >= 18.2 || j < 5; return k === 'selalu' || (k === 'hujan' ? hj : hj ? false : k === 'malam' ? ml : k === 'sore' ? j >= 15.5 && !ml : j >= 8.5 && j < 16.5); };
  const terpakai = new Map(); let urut = 0, kunciAkhir = [];
  const ambil = daftar => { const bisa = daftar.filter(k => cocok(k[1]) && !kunciAkhir.includes(k[0])), kap = k => (terpakai.get(k[2]) || 0) + (k[1] === 'selalu' ? 0 : -1.5) + A() * 1.2, q = (bisa.length ? bisa : daftar.filter(k => cocok(k[1]))).sort((a, b) => kap(a) - kap(b))[0]; terpakai.set(q[2], ++urut); kunciAkhir = [...kunciAkhir, q[0]].slice(-3); return q[2]; };
  C.keluh = () => ambil(KELUH); let sapaKe = Math.floor(A() * SAPA.length);

  /* ---------- garis jalan yang dihaluskan supaya motornya tidak patah di tikungan */
  const garis = (x, z) => { const r = P.rute(x, z, w.x, w.z), q = 2.5, t = [r[0].slice(0, 2)]; let sisa = q; for (let i = 1; i < r.length; i++) { let [ax, az] = r[i - 1]; const [bx, bz] = r[i]; let l = Math.hypot(bx - ax, bz - az); while (l >= sisa) { const f = sisa / l; ax += (bx - ax) * f; az += (bz - az) * f; t.push([ax, az]); l = Math.hypot(bx - ax, bz - az); sisa = q; } sisa -= l; } for (let k = 0; k < 3; k++) for (let i = 1; i < t.length - 1; i++) t[i] = [(t[i - 1][0] + 2 * t[i][0] + t[i + 1][0]) / 4, (t[i - 1][1] + 2 * t[i][1] + t[i + 1][1]) / 4]; return { t, q, L: (t.length - 1) * q }; };
  const GAYA = { depan: [4.6, 1.75, 1.42, 46], rendah: [5.8, .7, .78, 42], samping: [2.6, 3.1, 1.3, 50] };
  // sudut kamera yang pandangannya paling bersih dari pagar dan tembok sepanjang potongan; gaya yang baru dipakai dihindari
  const pilihSudut = (g, d, hindari) => { let b = null; for (const nm in GAYA) for (const sisi of [1, -1]) { const [mj, kn] = GAYA[nm]; let n = (nm === hindari ? 9 : 0) + (sisi < 0 ? .6 : 0) + A() * .9; for (let k = 0; k < 7; k++) { const i = jepit(Math.round((d + k * 5) / g.q), 0, g.t.length - 2), [x, z] = g.t[i], [x2, z2] = g.t[i + 1], r = Math.atan2(x2 - x, z2 - z), s = Math.sin(r), c = Math.cos(r), o = jepit((P.permukaan(x, z, null, .5)?.hw ?? 1) * .42, .3, 1.15); for (const f of [.4, .6, .8, 1]) if (P.dorong(x + c * o + (s * mj - c * kn * sisi) * f, z - s * o + (c * mj + s * kn * sisi) * f, .22).kena) n += k < 4 ? 1.4 : 1; } if (!b || n < b.n) b = { n, nm, sisi }; } return b; };
  const kamera = (gaya, sisi) => () => { const s = Math.sin(p.rot), c = Math.cos(p.rot), [mj, kn0, tg, ft] = GAYA[gaya], kn = kn0 * sisi, a = [p.x - s * .25, innerHeight < 480 ? .5 : 1.1, p.z - c * .25]; /* layar HP mendatar: turunkan titik lihat supaya Mamang tidak tertutup kotak dialog */ let v = [s * mj - c * kn, tg - a[1], c * mj + s * kn]; const n = Math.hypot(...v), d = P.sinar(a[0], a[1], a[2], v[0] / n, v[1] / n, v[2] / n, n); if (d < n) v = v.map(e => e * Math.max(.4, (d - .25) / n)); return [[a[0] + v[0], a[1] + v[1], a[2] + v[2]], a, G.potret ? ft * 1.35 : ft]; };
  const naikJalur = (g, d, akhir = g.L) => { if (p.mode !== 'motor') p.naik(); p.v = 6.5; p.goyang = 0; p.mulaiJalur(g, d, akhir, 7); G.muatDekat(p.x, p.z); kosongkan(p.x, p.z, 24); };
  let kt = 0; C.perbaruiPulang = dt => { if (!p.jalur || (kt -= dt) > 0) return; kt = .3; kosongkan(p.x + Math.sin(p.rot) * 9, p.z + Math.cos(p.rot) * 9, 8.5); };
  let gayaAkhir = ''; const potongan = async (g, d, kalimat, akhir) => { naikJalur(g, d, akhir); const u = pilihSudut(g, d, gayaAkhir); gayaAkhir = u.nm; p.ambilGambar(kamera(u.nm, u.sisi), { langsung: 1, cepat: 16 }); G.bioskop(true); await detik(.3); await G.tirai(0); await bicara('Mamang', kalimat); };

  /* ---------- adegan pulang. mogok: berhenti di tengah jalan untuk cerita hari kedua */
  C.adeganPulang = async ({ mogok = false, singkat = false, sapa = true, waktu = null } = {}) => {
    const s = C.sesi, hidup = () => s === C.sesi; if (C.sedangPulang) return false; C.sedangPulang = true; C.urusan++;
    try {
      kunci(true); await G.tirai(1); if (!hidup()) return false; if (p.mode !== 'motor') p.naik(); const g = garis(p.x, p.z), L = g.L;
      if (mogok) { // tempat berhentinya harus lapang di kanan jalan: di situ tiga bocah berdiri
        let dm = L * .5, nilai = -1; for (let d = L * .34; d < L * .62; d += 5) { const i = Math.round(d / g.q), [x, z] = g.t[i], [x2, z2] = g.t[Math.min(g.t.length - 1, i + 1)], r = Math.atan2(x2 - x, z2 - z), jl = P.permukaan(x, z); let n = Math.min(jl?.hw || 0, 2.2); for (const [a, b] of [[2, 0], [2.4, 1.2], [1.8, -4.4], [0, -5]]) if (!P.dorong(x + Math.cos(r) * a + Math.sin(r) * b, z - Math.sin(r) * a + Math.cos(r) * b, .5).kena) n += 1; if (n > nilai) { nilai = n; dm = d; } }
        await potongan(g, Math.min(24, L * .06), C.keluh()); if (!hidup()) return false; await G.tirai(1); if (!hidup()) return false; await potongan(g, dm - 46, C.keluh(), dm); if (!hidup()) return false; await tunggu(() => p.jalur && p.jalur.d > dm - 4); if (!hidup()) return false; p.selesaiJalur(); C.tutupAdegan(); kunci(true); return true;
      }
      await potongan(g, singkat ? L * .45 : L * .14, C.keluh()); if (!hidup()) return false;
      if (!singkat) { await G.tirai(1); if (!hidup()) return false; await potongan(g, L * .62, C.keluh()); if (!hidup()) return false; }
      await G.tirai(1); if (!hidup()) return false; p.selesaiJalur(); p.v = 0; const habis = L * IRIT * (1 + p.bocor) * (p.ubah.karbu ? .78 : 1) / (p.ubah.tangki ? 1.6 : 1); p.bensin = Math.max(Math.min(p.bensin, 4), p.bensin - habis); if (waktu) waktu(L / 8); else if (G.jalanJam) G.jam = G.jamTuju = Math.min(23.8, G.jam + L / 9 / DETIK_PER_JAM); else G.jam = G.jamTuju;
      const q = P.diJalur(w.j, w.s - 4.5), o = w.j.hw * .45; p.taruhMotor(q.x + q.dz * o, q.z - q.dx * o, Math.atan2(q.dx, q.dz)); p.kam.yaw = p.rot; p.goyang = 0; C.tutupAdegan(); p.lepasKamera(true); kunci(true); G.muatDekat(p.x, p.z); kosongkan(p.x, p.z, 12); await detik(.25); await G.tirai(0); if (!hidup()) return false;
      if (sapa && A.peluang(.5)) await bicara('Teh Euis', SAPA[sapaKe++ % SAPA.length]); if (hidup()) kunci(false); return true;
    } finally { if (hidup()) { C.sedangPulang = false; C.urusan = Math.max(0, C.urusan - 1); if (p.jalur) p.selesaiJalur(); } }
  };

  /* ---------- tawaran sesudah antaran jauh */
  const jarakPulang = () => P.panjangRute(P.rute(p.x, p.z, w.x, w.z)), tulis = m => m >= 950 ? (Math.round(m / 100) / 10).toLocaleString('id-ID') + ' km' : Math.round(m / 50) * 50 + ' meter';
  C.layakPulang = (o = {}) => G.main && !C.sedangPulang && (o.paksa || !C.tolakPulang) && !C.terima.length && !C.konvoi && !p.bawaan && !p.jatuhan.length && !C.izin && (o.dariPos || !P.diKomplek(p.x, p.z, 2)) && p.bensin > 0 && jrk(w) > 140 && (p.mode === 'motor' || jrk(p.mpos) < 60) && (!C.selingan || Math.hypot(C.selingan.titik.x - w.x, C.selingan.titik.z - w.z) < 22);
  C.tawarPulang = async (o = {}) => {
    if (!C.layakPulang(o)) return false; const m = jarakPulang(); if (m < JAUH) return false; const s = C.sesi; C.urusan++;
    try { const i = await pilih('Mamang', `${ambil(BUKA)} Warungnya masih ${tulis(m)}.`, ['Langsung sampai warung', 'Pulang sendiri, sambil lihat-lihat']); if (s !== C.sesi || i !== 0) return false; return await C.adeganPulang(o); } finally { if (s === C.sesi) C.urusan = Math.max(0, C.urusan - 1); }
  };
  C.bisaPulang = () => p.mode === 'motor' && !p.kunci && !UI.ui.sibuk && C.layakPulang() && jrk(w) > 320;
  C.pulangCepat = () => { if (C.bisaPulang()) { bunyi('klik'); C.adeganPulang({ singkat: true }); } };
  C.resetPulang = () => { C.urusan = 0; C.sedangPulang = false; if (p.jalur) p.selesaiJalur(); };
}
