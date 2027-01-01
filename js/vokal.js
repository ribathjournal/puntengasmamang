// vokal.js — suara tokoh. Rekamannya dibuat dengan AI (VoxCPM2); satu berkas MP3 per tokoh berisi semua kalimatnya berurutan,
// dan data/vokal.js mencatat letak tiap kalimat. Potongan baru dibuka saat diucapkan, jadi hemat memori HP.
import { jepit } from './inti.js';
import { suara, jalurVokal } from './suara.js';
import { BERKAS, KLIP } from '../data/vokal.js';

const KODE = { Mamang: 'mamang', 'Kang Wawan': 'mamang', 'Teh Euis': 'euis', 'Cak Holil': 'holil', 'Bang Ucok': 'ucok', 'Bu RT': 'burt', 'Bu Danang': 'budanang', Provost: 'provost', 'Provost Muda': 'provostmuda', Udin: 'udin', Ipul: 'ipul', Enjel: 'enjel', 'Bu Romlah': 'romlah', 'Pak Rusdi': 'rusdi', 'Mas Tegar': 'tegar', 'Mpok Nur': 'nur', 'Mbak Yati': 'yati', 'Teh Rina': 'rina', 'Pak Haji Somad': 'somad', 'Pak Oman': 'oman' };
// sidik kalimat: angka dan nama yang berubah-ubah disamakan dulu
const baku = t => String(t).replace(/Rp[\s\u00a0]\d+(?:\.\d{3})*/g, '#').replace(/^Kasbon .+ masih #\. Ditagih\?$/, 'Kasbon * masih #. Ditagih?').replace(/ Warungnya masih .*$/, '');
export function sidik(s) { let a = 0x811c9dc5, b = 0x1b873593; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 0x01000193); b = Math.imul(b ^ c, 0x85ebca6b) + i | 0; } return (a >>> 0).toString(36) + ((b >>> 0) % 1296).toString(36).padStart(2, '0'); }
export const vokal = { nyala: true, kini: null };
const berkas = {}; let gagal = 0;
function ambil(k) { const q = BERKAS[k]; if (!q) return null; const b = berkas[k] ||= { isi: null, janji: null }; if (!b.janji && gagal < 6) b.janji = fetch(q[0]).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(a => { b.isi = a; }).catch(() => { gagal++; b.janji = null; }); return b; }
// dimuat bergiliran di latar: yang paling dulu bicara didahulukan
let antre = false; export async function siapkanVokal() { if (antre) return; antre = true; for (const k of ['mamang', 'euis', 'burt', 'holil', ...Object.keys(BERKAS)]) { if (!vokal.nyala) { antre = false; return; } const b = ambil(k); if (b && !b.isi) await b.janji; } }
export const aturVokal = b => { vokal.nyala = b; if (b) { if (suara.siap) siapkanVokal(); } else vokal.kini?.henti(); };
export const punyaVokal = (siapa, teks) => !!KLIP[sidik((KODE[siapa] || siapa) + '|' + baku(teks))];

let ukur = null, larik = null, mulutT = 0, mulutV = 0;
// bukaan mulut 0..1 mengikuti keras suara yang sedang keluar
export function mulut() { if (!vokal.kini || !ukur) return undefined; const t = suara.ctx.currentTime; if (t - mulutT > .012) { ukur.getFloatTimeDomainData(larik); let s = 0; for (let i = 0; i < larik.length; i += 2) s += larik[i] * larik[i]; const v = jepit(Math.sqrt(s / (larik.length / 2)) * 5.5, 0, 1); mulutV += (v - mulutV) * (v > mulutV ? .65 : .35); mulutT = t; } return mulutV; }

// mengucapkan satu kalimat. Mengembalikan null kalau tidak ada rekamannya (pemanggil memakai cara lama), selain itu { dur, selesai, henti }.
// o.sela: jangan memotong yang sedang bicara; o.vol: kerasnya; o.telepon: paksa lewat saringan telepon
export function ucap(siapa, teks, o = {}) {
  if (!vokal.nyala || suara.bisu || !suara.siap || !jalurVokal()) return null; const kode = KODE[siapa] || siapa, q = KLIP[sidik(kode + '|' + baku(teks))]; if (!q) return null; if (vokal.kini) { if (o.sela) return null; vokal.kini.henti(); }
  const b = ambil(kode); if (!b) return null; const C = suara.ctx, [a, n, d, tel] = q, h = { dur: d / 100, siapa, batal: false, s: null, g: null }; let beres; h.selesai = new Promise(r => { beres = r; });
  const tutup = () => { if (h.tamat) return; h.tamat = true; if (vokal.kini === h) vokal.kini = null; beres(); }; h.henti = () => { h.batal = true; if (h.g) { const t = C.currentTime; h.g.gain.cancelScheduledValues(t); h.g.gain.setTargetAtTime(0, t, .018); try { h.s.stop(t + .09); } catch (e) { } } tutup(); };
  const main = isi => { if (h.batal) return; const s = C.createBufferSource(), g = C.createGain(); s.buffer = isi; g.gain.value = o.vol ?? 1; let u = s; if (tel || o.telepon) { const f1 = C.createBiquadFilter(), f2 = C.createBiquadFilter(), f3 = C.createBiquadFilter(); f1.type = 'highpass'; f1.frequency.value = 420; f1.Q.value = .8; f2.type = 'lowpass'; f2.frequency.value = 3000; f2.Q.value = .9; f3.type = 'peaking'; f3.frequency.value = 1700; f3.gain.value = 5; s.connect(f1); f1.connect(f2); f2.connect(f3); u = f3; } u.connect(g); const ke = jalurVokal(); if (!ukur) { ukur = C.createAnalyser(); ukur.fftSize = 512; larik = new Float32Array(512); } g.connect(ukur); g.connect(ke); h.s = s; h.g = g; s.onended = () => { try { g.disconnect(); } catch (e) { } tutup(); }; s.start(); };
  vokal.kini = h; const jaga = setTimeout(tutup, h.dur * 1000 + 4500); h.selesai.then(() => clearTimeout(jaga));
  const buka = () => C.decodeAudioData(b.isi.slice(a, a + n)).then(main).catch(tutup); if (b.isi) buka(); else { /* berkasnya masih di jalan: tunggu sebentar, kalau kelamaan lanjut tanpa suara */ const lewat = setTimeout(() => { if (!b.isi) { h.batal = true; tutup(); } }, 1400); (b.janji || Promise.resolve()).then(() => { clearTimeout(lewat); if (h.batal) return; if (b.isi) buka(); else tutup(); }); }
  return h;
}

// beberapa potongan berurutan, misalnya daftar belanja: "mi kuah dua", "kopi hitam satu", lalu kalimat penutupnya. Berhenti kalau ada yang menyela.
export async function ucapUrut(siapa, daftar, masih = () => true) { for (const t of daftar) { if (!masih() || vokal.kini) return; const h = ucap(siapa, t, { sela: true }); if (!h) continue; await h.selesai; if (h.batal) return; await new Promise(r => setTimeout(r, 70)); } }

// celetukan Mamang di jalan: dipilih acak, diberi jeda supaya tidak cerewet
const jeda = new Map(); let jedaUmum = 0;
export function celetuk(nama, jml, rehat = 16, peluang = 1) { const t = performance.now() / 1000; if (t < jedaUmum || t < (jeda.get(nama) || 0) || Math.random() > peluang || vokal.kini) return; const h = ucap('mamang', '@' + nama + (jml > 1 ? 1 + Math.floor(Math.random() * jml) : ''), { sela: true }); if (h) { jeda.set(nama, t + rehat); jedaUmum = t + 5; } }
