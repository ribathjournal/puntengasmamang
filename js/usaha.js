// usaha.js — urusan warung sehari-hari: pesanan di HP, stok gas & galon, kulakan, bengkel, jualan, biaya, dan tutup buku.
import { THREE, PI, jepit } from './inti.js';
import * as P from './peta.js';
import { barang } from './properti.js';
import * as UI from './ui.js';
import * as PP from './papan.js';
import { bunyi, suasana } from './suara.js';
import { cuaca } from './cuaca.js';
import { kencang } from './pemain.js';

const { bicara, pilih, kabar, rp, el } = UI;
export const DETIK_PER_JAM = 100; // satu jam permainan
export const NB = { gas: 'gas melon', galon: 'galon' }, bulat5 = n => Math.round(n / 500) * 500;
export const BENGKEL = [
  { k: 'shock', nama: 'Shock belakang baru', ket: 'Muatan lebih anteng lewat polisi tidur', harga: 85000 },
  { k: 'rem', nama: 'Kampas rem pakem', ket: 'Berhentinya lebih pendek', harga: 45000 },
  { k: 'karbu', nama: 'Setel karburator', ket: 'Lebih kencang, lebih irit', harga: 65000, laju: 1 },
  { k: 'knalpot', nama: 'Knalpot plong', ket: 'Napas mesin lega. Tetangga belum tentu', harga: 120000, laju: 1 },
  { k: 'gir', nama: 'Gir dan rantai baru', ket: 'Tarikan enteng, larinya panjang', harga: 150000, laju: 1 },
  { k: 'cdi', nama: 'CDI racing', ket: 'Pengapian galak di putaran atas', harga: 185000, laju: 1 },
  { k: 'bore', nama: 'Bore up 130 cc', ket: 'Bebek tua rasa muda. Kencangnya paling terasa', harga: 320000, laju: 1 },
  { k: 'ban', nama: 'Ban kembang baru', ket: 'Nggak gampang selip waktu hujan', harga: 110000 },
  { k: 'tangki', nama: 'Tangki lebih besar', ket: 'Sekali isi, lebih jauh', harga: 95000 },
  { k: 'telolet', nama: 'Klakson telolet', ket: 'Bocah-bocah minggir sambil joget', harga: 35000 }];
export const CAT = [{ k: 'merah', nama: 'Merah biru', w: ['#b0362c', '#2d62a8'], o: {} }, { k: 'asin', nama: 'Telur asin', w: ['#4fa79e', '#efe4c4'], o: { cat: '#4fa79e', cat2: '#efe4c4', cr: '#b0362c' } }, { k: 'hijau', nama: 'Hijau kuning', w: ['#2f8a4a', '#e8c22a'], o: { cat: '#2f8a4a', cat2: '#e8c22a', cr: '#8f9296' } }, { k: 'kunyit', nama: 'Kunyit', w: ['#e0a01e', '#7a3a1e'], o: { cat: '#e0a01e', cat2: '#7a3a1e', cr: '#2e8c58' } }, { k: 'hitam', nama: 'Hitam merah', w: ['#2a2b30', '#d8231f'], o: { cat: '#2a2b30', cat2: '#d8231f', cr: '#d8231f' } }];
const PELANGGAN = [['Mpok Nur', 'lg0'], ['Mas Tegar', 'lg1'], ['Teh Rina', 'lg2'], ['Pak Haji Somad', 'lg3'], ['Pak Oman', 'lg4']];
const PINTA = { gas: ['Mang, kompor saya mati pas nasi setengah mateng.', 'Gas satu, Mang. Yang nggak bau.', 'Mang, gas! Tamunya sudah duduk.', 'Gas habis, Mang. Ikannya masih merem sebelah.'], galon: ['Galon, Mang. Dispenser sudah kayak patung.', 'Mang, minta galon. Anak kos pada dehidrasi.', 'Galon, Mang. Yang di sini tinggal gemanya.'], dua: ['Gas satu, galon satu. Sekalian, Mang.', 'Borongan, Mang: gas sama galon. Ongkirnya sekali, ya?'], hujan: ['Mang, hujan-hujan gini kompor saya ngambek.', 'Antar ya, Mang. Saya mah takut masuk angin.'] };

export function pasangUsaha(G, C, H) {
  const { p, T, A, tokoh, tunggu, detik, kunci, uang, kasbon, nama, tugas, ngobrol, depanRumah, loket } = H, ui = UI.ui, { L0 } = H; let nomor = 0, tw = 6;
  C.papan = []; C.terima = []; C.antar = null; C.kerjaAktif = false;
  C.barangKurang = o => ['gas', 'galon'].some(j => p.punya(j) + (p.bawaan?.jenis === j ? 1 : 0) + p.jatuhan.filter(q => q.jenis === j && Math.hypot(q.o.position.x - p.x, q.o.position.z - p.z) < 160).length < o.sisa.filter(q => q === j).length);
  const D = (q, r) => Math.hypot(p.x - q.x, p.z - q.z) < r, jrk = q => Math.hypot(p.x - q.x, p.z - q.z);
  C.sisaSabar = o => jepit(1 - (G.waktu - o.t0) / o.sabar, 0, 1);

  /* ---------- rak: isinya ikut stok */
  const rak = {}; { const w = T.warung, gas = [], gal = []; for (const [y, u] of [[.08, 0], [.58, 1]]) for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) gas.push([-3.55 - .32 + i * .32, y, .55 - .16 + j * .3, u ? i * 2 + j : i + j]); for (const y of [.31, .93]) for (let i = 0; i < 3; i++) gal.push([2.35 - .34 + i * .34, y, .62, i * 1.7 + y]);
    for (const [k, daf] of [['gas', gas], ['galon', gal]]) { const t = barang(k), g = new THREE.Group(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(1, 1, 1), v = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0); t.updateMatrixWorld(true); t.traverse(o => { if (!o.isMesh) return; const I = new THREE.InstancedMesh(o.geometry, o.material, daf.length); I.castShadow = o.castShadow; I.receiveShadow = true; I.renderOrder = o.renderOrder; I.frustumCulled = false; daf.forEach(([x, y, z, r], i) => { const [a, b] = P.lokalKe(w, x, z); I.setMatrixAt(i, m.compose(v.set(a, y, b), q.setFromAxisAngle(Y, w.rot + r), s)); }); g.add(I); }); G.sc.add(g); rak[k] = { g, n: daf.length }; } }
  const segarRak = () => { for (const k in rak) { const n = jepit(G.stok[k], 0, rak[k].n); rak[k].g.children.forEach(o => { o.count = n; o.visible = n > 0; }); } }; C.segarRak = segarRak;

  /* ---------- harga dan pesanan */
  const jualGas = () => bulat5(22000 * G.harga * G.untung), jualGalon = () => bulat5(7000 * G.harga * G.untung);
  C.ongkosPesanan = (perlu, jr, h = cuaca.hujan > .3) => perlu.reduce((a, j) => a + (j === 'gas' ? jualGas() : jualGalon()), 0) + bulat5((3000 + Math.round(jr / 150) * 1500) * (h ? 1.5 : 1));
  // panjang rute antaran dalam meter: kebanyakan dekat, kadang sedang, yang jauh paling banyak sekali sehari. Pintunya harus dekat jalan yang bisa dilewati motor.
  const kelasJarak = () => { const k = A(); if (k > .92 && G.hari > 2 && !C.jauhHari && G.antarHari > 0) { C.jauhHari = 1; return [430, 620]; } return k < .74 ? [70, 220] : [220, 370]; };
  const cariAntaran = () => { const w = T.warung, [a, b] = kelasJarak(), calon = P.calonRumah(w.x, w.z, a * .45, b * .92, ['rumah', 'tingkat', 'petak'], i => P.letakRumah(i).hal < 4.4); let hasil = null, beda = 1e9; for (let i = 0; i < 18 && calon.length; i++) { const l = P.rumahKe(A.pilih(calon)), t = depanRumah(l), q = P.jalanTerdekat(t.x, t.z, 40, j => j.hub && j.jenis !== 'setapak' && j.hw > .85); if (!q || q.d > 5) continue; const jr = P.panjangRute(P.rute(w.x, w.z, t.x, t.z)), e = jr < a ? a - jr : jr > b ? jr - b : 0; if (e < beda) { beda = e; hasil = { l, t, jr }; } if (!e) break; } return hasil; };
  C.buatPesanan = (o = {}) => {
    const w = T.warung, dipakai = new Set([...C.papan, ...C.terima].map(q => q.kk)), komplek = o.komplek ?? (G.hari > 5 && G.hari % 2 === 0 && !C.tanpaKomplek && !C.jauhHari && G.antarHari > 0 && A.peluang(.1) && !dipakai.has('budanang') && G.jam < 14), bebas = PELANGGAN.filter(q => !dipakai.has(q[1]) && !(C.kecuali || []).includes(q[1])); if (!komplek && !bebas.length) return null;
    const [nm, kk] = komplek ? ['Bu Danang', 'budanang'] : A.pilih(bebas), k = A(), perlu = o.perlu || (k < .42 ? ['gas'] : k < .7 ? ['galon'] : k < .9 || G.hari < 3 ? ['gas', 'galon'] : A.pilih([['gas', 'gas'], ['galon', 'galon', 'gas']]));
    let l, t, jr; const h = cuaca.hujan > .3; if (komplek) { const calon = P.calonRumah(...P.dariKomplek(-150 * P.SK, -100 * P.SK), 0, 130, ['dinas']); if (!calon.length) return null; l = P.rumahKe(A.pilih(calon)); t = depanRumah(l); jr = P.panjangRute(P.rute(w.x, w.z, t.x, t.z)); C.jauhHari = 1; } else { const q = cariAntaran(); if (!q) return null; ({ l, t, jr } = q); } nomor++;
    return { id: nomor, nama: nm, kk, tokoh: tokoh[kk], l, titik: t, alamat: komplek ? 'Komplek militer' : P.jalanRumah(l).nama || 'Gang kecil', perlu, sisa: [...perlu], jr, ongkos: C.ongkosPesanan(perlu, jr, h), t0: G.waktu, sabar: 90 + jr * .27 + perlu.length * 26, bebas: 1, kepala: 'Pesanan', tanda: komplek ? 'titip KTP' : h ? 'ongkir hujan' : G.kasbon[nm] > 0 ? 'masih kasbon' : '', suara: A.pilih(h && A.peluang(.5) ? PINTA.hujan : PINTA[perlu.length > 1 ? 'dua' : perlu[0]]) };
  };
  const muatTotal = () => C.terima.reduce((a, o) => a + o.sisa.length, 0);
  C.ambilPesanan = o => { const i = C.papan.indexOf(o); if (i >= 0) C.papan.splice(i, 1); o.sisa = [...o.perlu]; o.kunci = ''; o.id ??= -(++nomor); o.t0 ??= G.waktu; o.sabar ??= 1e6; o.ongkos ??= 0; o.jr ??= P.panjangRute(P.rute(T.warung.x, T.warung.z, o.titik.x, o.titik.z)); C.terima.push(o); const k = o.tokoh; if (o.bebas) { k.taruh(o.titik.x, o.titik.z, o.titik.rot); k.mesh.position.y = .05; k.aksi = 'lambai'; } k.mesh.visible = true; k.sembunyi = false; if (!C.antar || !o.bebas) C.antar = o; };
  C.kirim = o => new Promise(r => { o.r = r; C.ambilPesanan(o); });
  C.tawarkan = o => { if (!o) return; C.papan.push(o); const sepi = !C.terima.length; bunyi(sepi ? 'telepon' : 'pesan'); kabar(`${o.nama}: ${o.suara}`); const b = el('ahp'); b.classList.remove('dering'); void b.offsetWidth; b.classList.add('dering'); };
  C.bukaHP = () => { if (ui.sibuk) return; C.pernahHP = true; return PP.hpPesanan({ papan: () => C.papan, terima: () => C.terima, fokus: () => C.antar, sisa: C.sisaSabar, muat: o => muatTotal() + o.perlu.length <= 6, ambil: C.ambilPesanan, tuju: o => { C.antar = o; }, stok: G.stok, jam: () => UI.jamTeks(G.jam) }); };

  /* ---------- arahan di nota: menyesuaikan keadaan */
  const perluT = j => C.terima.reduce((a, o) => a + o.sisa.filter(q => q === j).length, 0), punyaT = j => p.punya(j) + (p.bawaan?.jenis === j ? 1 : 0) + p.jatuhan.filter(q => q.jenis === j).length, lebih = j => p.punya(j) - perluT(j);
  let kunciSepi = ''; C.arahan = () => {
    if (C.selingan) { if (C.antar) C.antar.kunci = ''; kunciSepi = ''; return; } let o = C.antar;
    if (!o) { if (!C.kerjaAktif || ui.sibuk) return; const n = C.papan.length, k = n ? 'n' + n : 'x'; if (k !== kunciSepi) { kunciSepi = k; n ? tugas('Pesanan masuk', n > 1 ? `${n} orang nunggu jawaban` : `${C.papan[0].nama} nunggu jawaban`, ui.hp ? 'Buka HP di deretan tombol atas.' : 'Tekan P untuk buka HP.') : tugas('Jam kerja', 'Tunggu telepon', 'Isi stok, bongkar muatan, atau elus kucing dulu.'); } return; }
    kunciSepi = ''; if (jrk(o.titik) > 17) { const q = C.terima.find(q => q !== o && jrk(q.titik) < 15); if (q) o = C.antar = q; }
    if (p.bawaan && !o.sisa.includes(p.bawaan.jenis)) { const q = C.terima.find(q => jrk(q.titik) < 24 && q.sisa.includes(p.bawaan.jenis)); if (q) o = C.antar = q; }
    // yang kurang untuk pesanan ini didahulukan; yang stoknya ada diangkat dulu, baru kulakan yang habis. Barang habis milik pesanan lain tidak ikut mengatur arah, supaya tujuan tidak bolak-balik.
    const kurangO = ['galon', 'gas'].filter(j => punyaT(j) < o.sisa.filter(q => q === j).length), kurangT = D(T.warung, 42) ? ['galon', 'gas'].filter(j => punyaT(j) < perluT(j) && G.stok[j] > 0) : [], kurang = kurangO.find(j => G.stok[j] > 0) || kurangT[0] || kurangO[0] || null;
    const d = jrk(o.titik), dekat = d < 17, jt = p.jatuhan.find(j => perluT(j.jenis)); let judul, isi = '', t;
    if (jt && !p.bawaan) { judul = 'Muatan jatuh!'; isi = 'Berhenti, angkat lagi sebelum dilindas angkot.'; t = { x: jt.o.position.x, z: jt.o.position.z }; }
    else if (kurang && !p.bawaan && p.mode === 'jalan' && jrk(G.stok[kurang] > 0 ? T.gas : (kurang === 'gas' ? T.pangkalan : T.depot).depan) > 30) { judul = 'Naik motor dulu'; isi = `${kurang === 'gas' ? 'Gasnya' : 'Galonnya'} diambil di ${G.stok[kurang] > 0 ? 'warung' : kurang === 'gas' ? 'Pangkalan Gas' : 'Depot Air'}.`; t = p.mpos; }
    else if (kurang && !p.bawaan && G.stok[kurang] <= 0) { const q = kurang === 'gas' ? T.pangkalan : T.depot; judul = kurang === 'gas' ? 'Gas di warung habis' : 'Galon di warung habis'; isi = kurang === 'gas' ? 'Kulakan dulu di Pangkalan Gas.' : 'Isi ulang dulu di Depot Air.'; t = q.depan; }
    else if (kurang && !p.bawaan) { judul = `Angkat ${NB[kurang]}`; isi = kurang === 'gas' ? 'Ada di kandang kuning, samping warung.' : 'Ada di rak biru, sebelah kulkas es.'; t = kurang === 'gas' ? T.gas : T.galon; }
    else if (p.bawaan && !dekat) { judul = `Taruh ${NB[p.bawaan.jenis]} di motor`; isi = 'Rak samping kuat, asal jangan ngebut di polisi tidur.'; t = p.mpos; }
    else if (!dekat) { judul = `Antar ke ${o.nama}`; isi = `${o.alamat}. ${p.mode === 'motor' ? '' : 'Naik motor dulu.'}`; t = p.mode === 'motor' ? o.titik : p.mpos; }
    else if (p.mode === 'motor') { judul = 'Berhenti, turun dari motor'; isi = `${o.nama} sudah nunggu di depan rumah.`; t = o.titik; }
    else if (!p.bawaan) { judul = `Ambil ${NB[o.sisa[0]]} dari rak`; isi = `Untuk ${o.nama}.`; t = p.mpos; }
    else { judul = `Serahkan ${NB[p.bawaan.jenis]}`; isi = `Kasih ke ${o.nama}.`; t = o.titik; }
    const kepala = C.terima.length > 1 ? `${o.kepala} ${C.terima.indexOf(o) + 1} dari ${C.terima.length}` : o.kepala; if (o.kunci !== kepala + judul + isi) { o.kunci = kepala + judul + isi; tugas(kepala, judul, isi, t); } G.target = t;
  };

  /* ---------- satu tindakan terdekat; dipanggil tiap gambar */
  const ambil = j => { if (G.stok[j] <= 0) { kabar(j === 'gas' ? 'Gas di warung habis. Kulakan dulu di Pangkalan Gas.' : 'Galon habis. Isi ulang dulu di Depot Air.', 'buruk'); return; } G.stok[j]--; segarRak(); p.angkat(j); bunyi('angkat'); }, naikMotor = () => { if (p.bawaan) { kabar('Taruh dulu bawaannya di rak'); return; } p.naik(); bunyi(p.bensin > 0 ? 'starter' : 'klik'); };
  C.aksi = () => {
    if (p.kunci || ui.sibuk) return null; const o = C.antar, S = C.selingan, pelan = p.mode !== 'motor' || Math.abs(p.v) < 1.6, usahaNyala = C.bebas && !S, sini = D(T.warung, 9);
    if (S?.aksi && D(S.titik, p.mode === 'motor' ? (S.rm ?? 3.4) : (S.r || 2)) && pelan) return S.aksi;
    if (C.aksiTambahan && pelan && D(C.aksiTambahan.titik, C.aksiTambahan.r)) return C.aksiTambahan.aksi;
    if (p.mode === 'motor') { if (!pelan) return null;
      if (C.bebas && !C.tutupPom && D(T.pom, 3.2) && p.bensin < 96) return [`Isi bensin ${rp(hargaBensin())}`, C.isiBensin]; if (C.bebas && p.bensin <= 0) return ['Telepon Cak Holil', C.teleponBensin];
      if (usahaNyala) { if (D(T.pangkalan.depan, 4.4)) return ['Kulakan gas', () => kulakan('gas')]; if (D(T.depot.depan, 4.4)) return ['Isi ulang galon', () => kulakan('galon')]; if (D(T.grosir.depan, 4.6)) return ['Kulakan sembako', C.kulakanSembako]; if (D(T.bengkel.depan, 4.4)) return ['Bengkel Bang Ucok', C.bengkel]; if (sini && (lebih('gas') > 0 || lebih('galon') > 0) && C.antar === null) return ['Bongkar muatan', bongkar]; }
      if (C.terima.some(q => D(q.titik, 13)) || D(T.gas, 6) || D(T.galon, 6) || p.jatuhan.some(j => D(j.o.position, 5))) return ['Turun', () => p.turun()]; if (usahaNyala && !o && C.papan.length) return ['Lihat pesanan', C.bukaHP]; return null; }
    if (p.bawaan) { const q = C.terima.find(q => D(q.titik, 2.1) && q.sisa.includes(p.bawaan.jenis)) || C.terima.find(q => D(q.titik, 2.1)); if (q) return q.sisa.includes(p.bawaan.jenis) ? ['Serahkan ' + NB[p.bawaan.jenis], () => serahkan(q)] : ['Serahkan', () => kabar(`${q.nama} nggak pesan ${NB[p.bawaan.jenis]}`, 'buruk')]; }
    if (C.pembeli && !S && D(loket, 2.1)) return ['Layani ' + C.pembeli.nm, C.layani];
    if (!p.bawaan) for (const j of p.jatuhan) if (D(j.o.position, 1.5)) return [`Angkat ${NB[j.jenis]}`, () => { G.sc.remove(j.o); p.jatuhan.splice(p.jatuhan.indexOf(j), 1); p.angkat(j.jenis); bunyi('angkat'); }];
    const m = D(p.mpos, 1.75), penuh = p.muatan.length > 5, butuh = j => perluT(j) > p.punya(j); if (p.bawaan && m && !penuh) return ['Taruh di rak motor', () => { const j = p.bawaan.jenis; p.lepas(); p.muat(j); bunyi(j === 'galon' ? 'taruhGalon' : 'taruh'); }];
    if (!p.bawaan) { for (const [j, q] of [['gas', T.gas], ['galon', T.galon]]) if (D(q, 1.35) && !(m && penuh) && (butuh(j) || C.bebas && !m && !C.terima.length)) return [`Angkat ${NB[j]}`, () => ambil(j)];
      if (m) { let pr = null; for (const q of C.terima.filter(q => jrk(q.titik) < 19).sort((a, b) => (b === o) - (a === o) || jrk(a.titik) - jrk(b.titik))) if ((pr = q.sisa.find(j => p.punya(j)))) break; /* yang sedang dituju dulu, baru tetangganya */ if (pr) return [`Ambil ${NB[pr]}`, () => { p.turunkan(pr); p.angkat(pr); bunyi('angkat'); }]; if (sini && !S && (penuh && ['gas', 'galon'].some(butuh) || !C.terima.length) && (lebih('gas') > 0 || lebih('galon') > 0)) return ['Bongkar muatan', bongkar]; return ['Naik motor', () => naikMotor()]; } }
    else if (p.bawaan.jenis === 'gas' && D(T.gas, 1.35) || p.bawaan.jenis === 'galon' && D(T.galon, 1.35)) return ['Kembalikan', () => { G.stok[p.bawaan.jenis]++; segarRak(); bunyi('taruh'); p.lepas(); }];
    if (usahaNyala && !p.bawaan) { if (D(T.kucing, 1.3)) return ['Elus kucing', () => { bunyi('meong'); kabar(A.pilih(['Prrr…', 'Kucingnya geser dikit. Itu tandanya setuju.', 'Kucing ini juga ngutang ikan asin.'])); }]; if (C.bolehDuduk && D(T.bangku, 1.5)) return ['Duduk dulu', C.duduk]; if (D(tokoh.holil.pos, 2.4)) return ['Sapa Cak Holil', C.sapaHolil]; if (D(T.lapor, 1.6)) return ['Lapor Teh Euis', C.lihatBuku]; if (D(T.bengkel.depan, 2.4)) return ['Bengkel Bang Ucok', C.bengkel]; if (!o && C.papan.length) return ['Lihat pesanan', C.bukaHP]; }
    return null;
  };
  C.tombolMotor = () => { if (p.kunci || ui.sibuk) return; if (p.mode === 'motor') { if (Math.abs(p.v) < 2.2) p.turun(); else kabar('Berhenti dulu, Mang'); } else if (jrk(p.mpos) < 2.2) naikMotor(); else kabar('Motornya jauh'); };
  function serahkan(o) { const j = p.lepas(); o.sisa.splice(o.sisa.indexOf(j), 1); const b = barang(j), i = o.perlu.length - o.sisa.length, a = o.tokoh.mesh.rotation.y; b.position.set(o.titik.x + Math.cos(a) * (.45 + i * .3), .05, o.titik.z - Math.sin(a) * (.45 + i * .3)); G.sc.add(b); G.bekas.push(b); while (G.bekas.length > 14) G.sc.remove(G.bekas.shift()); bunyi(j === 'galon' ? 'taruhGalon' : 'taruh'); if (o.sisa.length) { kabar(`Satu lagi: ${NB[o.sisa[0]]}`, 'bagus'); return; } C.terima.splice(C.terima.indexOf(o), 1); C.antar = C.terima.slice().sort((a, b) => jrk(a.titik) - jrk(b.titik))[0] || null; G.target = null; G.jumlahAntar++; G.antarHari++; o.r?.(); if (o.bebas) beres(o); }

  /* ---------- pelanggan membayar, menawar, atau berjanji */
  async function beres(o) { const s = C.sesi; C.urusan++; try { await bayaran(o); if (s === C.sesi && o.kk !== 'budanang') await C.tawarPulang(); } finally { if (s === C.sesi) C.urusan = Math.max(0, C.urusan - 1); } }
  async function bayaran(o) {
    const s = C.sesi, k = o.tokoh, nm = o.nama, cepat = C.sisaSabar(o) > .3, telat = C.sisaSabar(o) <= 0; let ongkos = o.ongkos; k.aksi = 'diam'; const ng = A();
    if (ng < .26 && nm !== 'Bu Danang') { await ngobrol(k, [[nm, A.pilih(['Mang, tanggal tua nih. Boleh dicatat?', 'Uangnya ada, Mang. Tapi di ATM, ATM-nya jauh.', 'Bayarnya bareng yang kemarin, ya? Eh, yang kemarin juga belum.', 'Dicatat dulu ya, Mang. In this economy, dompet saya cuma isi struk.'])]]); const i = await pilih('Mamang', `${rp(ongkos)}. Kasih kasbon?`, ['Boleh, dicatat', 'Punten, tunai dulu ya']); if (i === 0) { kasbon(nm, ongkos); nama(4); } else { uang(ongkos, 'Antar gas & galon'); nama(-3); } }
    else { const tip = cepat ? A.pilih([2000, 3000, 5000]) : 0; await ngobrol(k, [[nm, telat ? A.pilih(['Akhirnya. Nasinya sudah jadi bubur, Mang.', 'Lewat Bogor dulu, Mang?', 'Hampir saya telepon warung ujung.']) : cepat ? A.pilih(['Cepat amat! Ini, ambil kembaliannya.', 'Baru ditutup teleponnya, sudah sampai. Mantap, Mang.', 'Wah, belum sempat cari dompet. Bentar, Mang.']) : A.pilih(['Nuhun, Mang. Taruh situ saja.', 'Pas. Kompornya baru saya marahin.', 'Hati-hati pulangnya, Mang.'])]]); uang(ongkos, 'Antar gas & galon'); if (tip) uang(tip, 'Uang kopi'); nama(cepat ? 3 : telat ? -2 : 1); }
    if (s !== C.sesi) return; if (ng >= .26 && G.kasbon[nm] > 0) { const h = G.kasbon[nm], i = await pilih('Mamang', `Kasbon ${nm} masih ${rp(h)}. Ditagih?`, ['Tagih halus, sambil senyum', 'Nanti saja, nggak enak']); if (i === 0) { const q = A(); if (q < .55) { uang(h, 'Kasbon lunas'); delete G.kasbon[nm]; nama(1); await bicara(nm, 'Aduh iya, lupa. Ini, lunas ya. Coret bukunya.'); } else if (q < .82) { const b = Math.max(1000, Math.round(h / 2000) * 1000); uang(b, 'Kasbon dicicil'); G.kasbon[nm] = h - b; await bicara(nm, 'Separuh dulu, Mang. Separuhnya masih dalam perjalanan.'); } else { nama(-1); await bicara(nm, 'Besok ya, Mang. Besoknya besok.'); } } else nama(1); }
    if (s !== C.sesi) return; C.tutupAdegan(); setTimeout(() => { if (!C.terima.some(q => q.tokoh === k) && o.kk !== 'budanang') k.mesh.visible = false; }, 9000);
  }

  /* ---------- kulakan, bongkar, bengkel */
  const HB = { gas: 18000, galon: 4000 }, hargaBeli = j => bulat5(HB[j] * G.harga), hargaBensin = () => bulat5(12000 * G.harga); C.hargaBensin = hargaBensin;
  async function kulakan(j) { const muat = 6 - p.muatan.length; if (!muat) { kabar('Rak motor penuh. Bongkar dulu di warung.'); return; } kunci(true); const h = hargaBeli(j), r = await PP.beli({ judul: j === 'gas' ? 'Pangkalan Gas' : 'Depot Air', sub: j === 'gas' ? 'Tukar tabung kosong dengan yang isi. Rak motor muat enam.' : 'Galon kosong diisi ulang, tutupnya disegel lagi.', barang: [{ k: j, nama: j === 'gas' ? 'Gas 3 kg' : 'Isi ulang galon', ket: `Dijual lagi ${rp(j === 'gas' ? jualGas() : jualGalon())}`, harga: h, maks: muat, n: Math.min(muat, Math.floor(G.kas / h)) }], kas: G.kas, tombol: 'Naikkan ke motor' }); if (r) { uang(-r.tot, j === 'gas' ? 'Kulakan gas' : 'Isi ulang galon'); for (let i = 0; i < r.n[j]; i++) { p.muat(j); bunyi(j === 'gas' ? 'taruh' : 'taruhGalon'); await detik(.2); } kabar(C.antar ? 'Muatan naik. Lanjut antar.' : 'Bawa ke warung, lalu bongkar muatan.', 'bagus'); } kunci(false); }
  async function bongkar() { kunci(true); let n = 0; for (const j of ['gas', 'galon']) while (lebih(j) > 0) { p.turunkan(j); G.stok[j]++; segarRak(); bunyi(j === 'gas' ? 'taruh' : 'taruhGalon'); n++; await detik(.24); } kabar(`${n} dibongkar. Stok: ${G.stok.gas} gas, ${G.stok.galon} galon.`, 'bagus'); kunci(false); }
  C.kulakanSembako = async () => { kunci(true); const s = Math.ceil((100 - G.rak) / 12), b = [['mi', 'Mi dan kopi satu dus', 24000], ['cuci', 'Sabun, sampo, deterjen', 19000], ['dapur', 'Telur, minyak, gula', 34000]].map(([k, nm, h]) => ({ k, nama: nm, harga: bulat5(h * G.harga), maks: 3, n: 0 })); const r = await PP.beli({ judul: 'Grosir Makmur Jaya', sub: s > 0 ? `Rak warung terisi ${Math.round(G.rak)} persen. Rak kosong, pembeli pindah.` : 'Rak warung masih penuh. Beli secukupnya.', barang: b, kas: G.kas, batas: 6 }); if (r) { uang(-r.tot, 'Kulakan sembako'); G.rak = Math.min(120, G.rak + r.n.mi * 20 + r.n.cuci * 15 + r.n.dapur * 28); nama(1, `Rak warung terisi ${Math.round(G.rak)} persen`); } kunci(false); };
  C.bengkel = async () => { kunci(true); for (; ;) { const r = await PP.bengkel({ kas: G.kas, barang: BENGKEL.map(b => ({ ...b, harga: bulat5(b.harga * G.harga), punya: p.ubah[b.k] })), laju: [Math.round((8.4 + kencang(p.ubah)) * 3.6), 55], cat: CAT, catKini: G.cat || 'merah', hargaCat: bulat5(40000 * G.harga) }); if (!r) break; await G.tirai(1); if (r.k) { const b = BENGKEL.find(q => q.k === r.k); uang(-bulat5(b.harga * G.harga), 'Bengkel'); p.ubah[r.k] = 1; bunyi('dentang'); kabar(b.laju ? `${b.nama} terpasang. Sekarang bisa ${Math.round((8.4 + kencang(p.ubah)) * 3.6)} km/jam` : `${b.nama} terpasang`, 'bagus'); if (r.k === 'telolet') setTimeout(() => bunyi('telolet'), 500); } else { uang(-bulat5(40000 * G.harga), 'Bengkel'); G.cat = r.c; p.gantiCat(CAT.find(c => c.k === r.c).o); bunyi('sapu'); kabar('Catnya masih basah. Jangan dielus dulu.', 'bagus'); } G.jam = G.jamTuju = Math.min(23.8, G.jam + .2); await detik(.3); await G.tirai(0); } kunci(false); };

  /* ---------- jam kerja: telepon berdatangan sampai jam atau jumlah tertentu */
  C.kerja = async ({ jumlah = 1e9, sampai = 24, maks = 3, awal = 3 } = {}) => {
    const s = C.sesi, n0 = G.antarHari, hidup = () => s === C.sesi, beresJam = () => G.jam >= sampai || G.antarHari - n0 >= jumlah; C.bebas = C.kerjaAktif = true; G.jalanJam = true; kunciSepi = ''; tw = awal;
    while (hidup() && !beresJam()) { await detik(.4); if (!hidup()) return; if (ui.sibuk) continue; tw -= .4; const ruang = C.papan.length < maks && C.papan.length + C.terima.length < 4 && G.antarHari - n0 + C.terima.length + C.papan.length < jumlah + 1; if (tw < 0 && ruang) { tw = A.antara(C.papan.length ? 22 : 11, C.papan.length ? 40 : 20) * (1.45 - jepit(G.nama, 0, 100) * .008); C.tawarkan(C.buatPesanan()); } for (const o of [...C.papan]) if (C.sisaSabar(o) < .42) { C.papan.splice(C.papan.indexOf(o), 1); kabar(`${o.nama} batal, keburu beli di tempat lain`); } }
    if (!hidup()) return; C.papan.length = 0; await tunggu(() => !C.terima.length && !ui.sibuk && !p.kunci && !C.urusan); if (!hidup()) return; C.kerjaAktif = false; UI.nota(); G.target = null;
  };

  /* ---------- tutup buku: jualan warung, listrik, dapur, stok besok */
  C.tutupHari = async (catatan = [], akhir) => {
    const s = C.sesi; C.kerjaAktif = false; await tunggu(() => !ui.sibuk && !p.kunci && !C.urusan); if (s !== C.sesi) return; await H.ajak({ titik: T.bangku, r: 1.8, label: 'Tutup warung', kepala: 'Sudah malam', judul: 'Tutup warung', isi: 'Duduk di bangku depan, hitung uang hari ini.' }); if (s !== C.sesi) return; kunci(true); UI.nota(); G.target = null; await G.tirai(1); G.bioskop(true);
    const jual = bulat5((38000 + G.nama * 420) * (G.rak > 25 ? 1 : .5) * (G.untung > 1.02 ? .94 : 1.05) * (G.toko ? .72 : 1) * A.antara(.9, 1.12)); G.rak = Math.max(0, G.rak - A.antara(20, 30)); uang(jual, 'Jualan warung (Teh Euis)'); if (C.listrikNunggak) kabar('Kulkas mati, es jadi sirup'); uang(-(([6000, 8000, 11000][G.listrik ?? 1]) + A.bulat(0, 3) * 500), 'Listrik'); uang(-bulat5(21000 * G.harga), 'Belanja dapur');
    if (G.kas < 0) { const k = -G.kas + 5000; G.kas = 5000; UI.setKas(G.kas); if (!G.celengan) { G.celengan = 1; catatan = ['Uangnya kurang. Teh Euis mecahin celengan ayam, ayamnya diam saja.', ...catatan]; } else { G.kasbon['Mamang ke Cak Holil'] = (G.kasbon['Mamang ke Cak Holil'] || 0) + k; catatan = [`Uangnya kurang. Pinjam Cak Holil ${rp(k)}, tanpa ditanya buat apa.`, ...catatan]; } }
    if (G.rak < 30) catatan = [...catatan, `Rak warung tinggal ${Math.round(G.rak)} persen. Besok kulakan ke grosir.`]; const sela = A.pilih(['Teh Euis: "Kulkasnya dengkur terus, Kang. Kayak yang punya."', 'Teh Euis: "Besok beli kresek. Yang kemarin dipakai bungkus kepala waktu hujan."', 'Teh Euis: "Uang receh jangan dikasih ke bocah semua."', 'Udin titip pesan: permennya enak.', 'Kucing tidur di atas buku kas. Dianggap sudah diperiksa.']);
    for (; ;) { const h = await C.bukaBuku(catatan.length ? catatan : [sela], [...(G.stok.gas < 14 || G.stok.galon < 14 ? [['Titip stok ke agen', 'stok']] : []), [akhir || 'Tidur', 'x', 1]]); if (h !== 'stok') break; const r = await PP.beli({ judul: 'Titip ke agen', sub: 'Diantar subuh, harganya lebih mahal sedikit daripada ambil sendiri.', barang: ['gas', 'galon'].map(j => ({ k: j, nama: j === 'gas' ? 'Gas 3 kg' : 'Galon isi ulang', ket: `Stok sekarang ${G.stok[j]}`, harga: hargaBeli(j) + (j === 'gas' ? 1500 : 1000), maks: Math.max(0, 14 - G.stok[j]), n: 0 })), kas: G.kas, tombol: 'Pesan' }); if (r) { uang(-r.tot, 'Stok dari agen'); G.stok.gas += r.n.gas; G.stok.galon += r.n.galon; segarRak(); catatan = ['Stok sudah dipesan. Diantar subuh.', ...catatan]; } }
    if (s !== C.sesi) return; G.masuk = {}; G.keluar = {}; G.antarHari = 0;
  };

  /* ---------- tiap gambar: tombol HP, tombol pulang, gambar ulang kecil */
  let hpT = 0; C.perbaruiUsaha = dt => { if ((hpT -= dt) > 0) return; hpT = .25; const b = el('ahp'), n = C.papan.length, t = C.bebas && (C.kerjaAktif || C.terima.length > 0); b.hidden = !t; const l = b.querySelector('b'); l.hidden = !n; if (l.textContent !== '' + n) l.textContent = n; const q = !C.bisaPulang(); if (el('lewati').hidden !== q) el('lewati').hidden = q; };
  C.resetUsaha = () => { C.jauhHari = 0; C.papan.length = 0; C.terima.length = 0; C.antar = null; C.kerjaAktif = false; C.bolehDuduk = false; C.tolakPulang = C.tutupPom = C.tanpaKomplek = false; C.kecuali = null; C.aksiTambahan = null; kunciSepi = ''; nomor = 0; segarRak(); };
  return { bulat5, hargaBeli, jualGas, jualGalon };
}
