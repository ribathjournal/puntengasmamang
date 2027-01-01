// gerak.js — pemutar gerak tokoh. Klipnya dari Universal Animation Library 1 & 2 karya Quaternius (CC0), lihat data/gerak.js.
// Kode di sini hanya memutar, mencampur, dan menyesuaikan langkah dengan laju; gerak badannya sendiri berasal dari klip.
import { jepit } from './inti.js';
import { KLIP, DATA } from '../data/gerak.js';

const LEBAR = 63, N = 15; // satu bingkai: 15 tulang x 4 bilangan putaran + 3 geser pinggul
const D = (() => { const s = atob(DATA), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); const q = new Int16Array(b.buffer), f = new Float32Array(q.length); for (let i = 0; i < q.length; i++) f[i] = q[i] / (i % LEBAR < 60 ? 32767 : 8192); return f; })();
export const punyaKlip = k => k in KLIP;

// menambahkan satu klip pada saat t (0..1) dengan bobot w ke wadah; putaran disearahkan dulu supaya campurannya lewat jalan terpendek
function tambah(W, nama, t, w, awal) {
  const K = KLIP[nama]; let a = K.u ? jepit(t, 0, 1) * (K.n - 1) : ((t % 1) + 1) % 1 * K.n, i = Math.floor(a), f = a - i; i = Math.min(i, K.n - 1); const j = K.u ? Math.min(i + 1, K.n - 1) : (i + 1) % K.n, A = K.o + i * LEBAR, B = K.o + j * LEBAR;
  for (let k = 0; k < 60; k += 4) { const s = D[A + k] * D[B + k] + D[A + k + 1] * D[B + k + 1] + D[A + k + 2] * D[B + k + 2] + D[A + k + 3] * D[B + k + 3] < 0 ? -f : f, x = D[A + k] * (1 - f) + D[B + k] * s, y = D[A + k + 1] * (1 - f) + D[B + k + 1] * s, z = D[A + k + 2] * (1 - f) + D[B + k + 2] * s, q = D[A + k + 3] * (1 - f) + D[B + k + 3] * s; const g = !awal && W[k] * x + W[k + 1] * y + W[k + 2] * z + W[k + 3] * q < 0 ? -w : w; if (awal) { W[k] = x * g; W[k + 1] = y * g; W[k + 2] = z * g; W[k + 3] = q * g; } else { W[k] += x * g; W[k + 1] += y * g; W[k + 2] += z * g; W[k + 3] += q * g; } }
  for (let k = 60; k < 63; k++) { const v = (D[A + k] * (1 - f) + D[B + k] * f) * w; W[k] = awal ? v : W[k] + v; }
}
const ratakan = W => { for (let k = 0; k < 60; k += 4) { const n = 1 / (Math.hypot(W[k], W[k + 1], W[k + 2], W[k + 3]) || 1); W[k] *= n; W[k + 1] *= n; W[k + 2] *= n; W[k + 3] *= n; } };

// tangga laju: [laju tokoh setinggi orang dewasa, klip]; di antara dua anak tangga keduanya dicampur dengan langkah yang seirama
const TANGGA = { biasa: [[1.25, 'jalan'], [2.0, 'cepat'], [2.55, 'cepat'], [3.05, 'lari'], [4.5, 'kencang']], tegap: [[1.35, 'tegap'], [2.0, 'cepat'], [2.55, 'cepat'], [3.05, 'lari'], [4.5, 'kencang']], rok: [[1.9, 'rok'], [3.0, 'lari'], [5.5, 'kencang']], pikul: [[9, 'pikul']], lari: [[3.0, 'lari'], [4.5, 'kencang']], endap: [[9, 'endap']] };
const pasangan = (tg, v) => { let i = 0; while (i < tg.length - 1 && v > tg[i + 1][0]) i++; if (i >= tg.length - 1 || v <= tg[i][0]) return [tg[i][1], tg[i][1], 0]; return [tg[i][1], tg[i + 1][1], (v - tg[i][0]) / (tg[i + 1][0] - tg[i][0])]; };

const _l = new Float32Array(LEBAR);
export class Pemutar {
  constructor() { this.nama = ''; this.t = Math.random(); this.fase = Math.random(); this.kini = new Float32Array(LEBAR); this.lama = new Float32Array(LEBAR); this.hasil = new Float32Array(LEBAR); this.pudar = 0; this.lamaPudar = .2; this.pertama = true; }
  // pindah keadaan: sikap terakhir disimpan lalu dilebur ke gerak yang baru
  pindah(kunci, lama = .2) { if (kunci === this.nama) return false; this.nama = kunci; if (this.pertama) { this.pertama = false; return true; } this.lama.set(this.hasil); this.pudar = 1; this.lamaPudar = lama; return true; }
  // klip diam atau sekali jalan
  klip(nama, dt, cepat = 1) { const K = KLIP[nama]; this.t += dt * cepat / K.d; if (!K.u) this.t %= 1; tambah(this.kini, nama, this.t, 1, true); return K.u ? this.t >= 1 : false; }
  // gerak maju: laju v (meter per detik), sk = besar badan. Irama dihitung dari jarak langkah klip, jadi telapak tidak meluncur
  maju(tangga, v, sk, dt) { const u = v / sk; let [a, b, w] = pasangan(TANGGA[tangga], u); if (a === b) w = 0; const A = KLIP[a], B = KLIP[b], j = A.v * A.d * (1 - w) + B.v * B.d * w; this.fase = (this.fase + dt * u / j) % 1; tambah(this.kini, a, this.fase, 1 - w, true); if (w > 0) tambah(this.kini, b, this.fase, w, false); ratakan(this.kini); if (tangga === 'pikul') { tambah(_l, 'jalan', this.fase, 1, true); ratakan(_l); for (let k = 24; k < 36; k++) this.kini[k] = _l[k]; } }
  ambil(t) { const W = this.kini; for (let i = 0; i < N; i++) { const q = t[i].quaternion; W[i * 4] = q.x; W[i * 4 + 1] = q.y; W[i * 4 + 2] = q.z; W[i * 4 + 3] = q.w; } const p = t[0].position, r = t[0].userData.r; W[60] = p.x - r.x; W[61] = p.y - r.y; W[62] = p.z - r.z; }
  pasang(t, W = this.kini) { for (let i = 0; i < N; i++) t[i].quaternion.set(W[i * 4], W[i * 4 + 1], W[i * 4 + 2], W[i * 4 + 3]); const p = t[0].position, r = t[0].userData.r; p.set(r.x + W[60], r.y + W[61], r.z + W[62]); }
  // hasil akhir = gerak sekarang dilebur dengan sikap sebelum pindah
  lebur(dt) { const W = this.hasil, A = this.kini, L = this.lama; if (this.pudar <= 0) { W.set(A); return; } this.pudar = Math.max(0, this.pudar - dt / this.lamaPudar); const x = this.pudar, f = x * x * (3 - 2 * x); for (let k = 0; k < 60; k += 4) { const s = A[k] * L[k] + A[k + 1] * L[k + 1] + A[k + 2] * L[k + 2] + A[k + 3] * L[k + 3] < 0 ? -f : f; for (let i = k; i < k + 4; i++) W[i] = A[i] * (1 - f) + L[i] * s; } for (let i = 60; i < 63; i++) W[i] = A[i] * (1 - f) + L[i] * f; ratakan(W); }
}
