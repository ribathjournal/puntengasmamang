// inti.js — alat dasar: acak berbiji, matematika kecil, dan perakit geometri.
// Satuan dunia = meter. x ke timur, y ke atas, z ke selatan.
import * as THREE from '../lib/three.module.min.js';
export { THREE };

export const PI = Math.PI, TAU = PI * 2;
export const jepit = (x, a, b) => x < a ? a : x > b ? b : x;
export const campur = (a, b, t) => a + (b - a) * t;
export const halus = (a, b, x) => { const t = jepit((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// pendekatan halus yang tidak tergantung frame-rate
export const redam = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export const sudutDekat = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };
export const redamSudut = (a, b, k, dt) => a + sudutDekat(a, b) * (1 - Math.exp(-k * dt));

export function Acak(biji) {
  let s = (biji >>> 0) || 1;
  const f = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  f.antara = (a, b) => a + (b - a) * f();
  f.bulat = (a, b) => Math.floor(a + (b - a + 1) * f());
  f.pilih = arr => arr[Math.floor(f() * arr.length) % arr.length];
  f.peluang = p => f() < p;
  return f;
}
export const biji2 = (x, z) => (Math.imul(Math.round(x * 7) | 0, 73856093) ^ Math.imul(Math.round(z * 7) | 0, 19349663)) >>> 0;

const _hex = new Map();
export function rgb(h) { // '#rrggbb' atau 0xrrggbb -> [r,g,b] 0..255 (sRGB)
  if (Array.isArray(h)) return h;
  let v = _hex.get(h); if (v) return v;
  const n = typeof h === 'number' ? h : parseInt(h.length === 4 ? h[1] + h[1] + h[2] + h[2] + h[3] + h[3] : h.slice(1), 16);
  v = [n >> 16 & 255, n >> 8 & 255, n & 255]; _hex.set(h, v); return v;
}
export const gelap = (h, f) => { const c = rgb(h); return [jepit(c[0] * f, 0, 255), jepit(c[1] * f, 0, 255), jepit(c[2] * f, 0, 255)]; };
export const adon = (a, b, t) => { a = rgb(a); b = rgb(b); return [campur(a[0], b[0], t), campur(a[1], b[1], t), campur(a[2], b[2], t)]; };

// Lapisan tekstur di dalam susunan (lihat tekstur.js)
export const L = { polos: 0, plester: 1, genteng: 2, seng: 3, aspal: 4, paving: 5, semen: 6, bata: 7, tanah: 8, kayu: 9, keramik: 10, daun: 11, batako: 12, roster: 13, rolling: 14, jendela: 15, pintu: 16, nako: 17, air: 18, kulit: 19, bilik: 20, karat: 21, gedung: 22, rumput: 23 };

/* ------------------------------------------------------------------ Rakit
   Mengumpulkan segitiga ke satu geometri. Warna disimpan sRGB 8-bit,
   data = [lapisan, nyala, ayun, kilap]. */
export class Rakit {
  constructor(cap = 2048) {
    this.n = 0; this.ni = 0; this.cap = cap; this.icap = cap * 2;
    this.pos = new Float32Array(cap * 3); this.nor = new Int8Array(cap * 4); this.uv = new Float32Array(cap * 2);
    this.kol = new Uint8Array(cap * 4); this.dat = new Uint8Array(cap * 4); this.idx = new Uint32Array(this.icap);
    this.T = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]; this.tumpuk = [];
    this.lap = 0; this.nyala = 0; this.ayun = 0; this.kilap = 0; this.a = 255; this.c = [255, 255, 255]; this.su = 1; this.sv = 1;
    this.tulang = null; // [b0,b1,w0,w1] bila dipakai untuk orang
  }
  _luas() {
    const c2 = this.cap * 2, g = (A, k) => { const b = new A.constructor(c2 * k); b.set(A); return b; };
    this.pos = g(this.pos, 3); this.nor = g(this.nor, 4); this.uv = g(this.uv, 2); this.kol = g(this.kol, 4); this.dat = g(this.dat, 4);
    if (this.si) { this.si = g(this.si, 4); this.sw = g(this.sw, 4); }
    this.cap = c2;
  }
  // ---- keadaan gambar
  w(h, lap, o) { this.c = rgb(h); if (lap !== undefined) this.lap = lap; else this.lap = 0; this.nyala = o?.nyala ?? 0; this.ayun = o?.ayun ?? 0; this.kilap = o?.kilap ?? 0; this.a = o?.a ?? 255; this.su = o?.su ?? 1; this.sv = o?.sv ?? this.su; return this; }
  // ---- transformasi (matriks 3x4)
  simpan() { this.tumpuk.push(this.T.slice()); return this; }
  pulih() { const t = this.tumpuk.pop(); for (let i = 0; i < 12; i++) this.T[i] = t[i]; return this; }
  _kali(m) { const a = this.T, r = new Array(12); for (let i = 0; i < 3; i++) { const o = i * 4, x = a[o], y = a[o + 1], z = a[o + 2]; r[o] = x * m[0] + y * m[4] + z * m[8]; r[o + 1] = x * m[1] + y * m[5] + z * m[9]; r[o + 2] = x * m[2] + y * m[6] + z * m[10]; r[o + 3] = x * m[3] + y * m[7] + z * m[11] + a[o + 3]; } for (let i = 0; i < 12; i++) a[i] = r[i]; return this; }
  geser(x, y, z) { return this._kali([1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z]); }
  ry(t) { const c = Math.cos(t), s = Math.sin(t); return this._kali([c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0]); }
  rx(t) { const c = Math.cos(t), s = Math.sin(t); return this._kali([1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0]); }
  rz(t) { const c = Math.cos(t), s = Math.sin(t); return this._kali([c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0]); }
  skala(x, y = x, z = x) { return this._kali([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0]); }
  di(x, y, z, r, f) { this.simpan().geser(x, y, z); if (r) this.ry(r); f(this); return this.pulih(); }
  // ---- titik & segitiga
  v(x, y, z, nx, ny, nz, u = 0, w = 0, f = 1) {
    if (this.n >= this.cap) this._luas();
    const T = this.T, n = this.n++, p = n * 3, q = n * 4;
    this.pos[p] = T[0] * x + T[1] * y + T[2] * z + T[3]; this.pos[p + 1] = T[4] * x + T[5] * y + T[6] * z + T[7]; this.pos[p + 2] = T[8] * x + T[9] * y + T[10] * z + T[11];
    let a = T[0] * nx + T[1] * ny + T[2] * nz, b = T[4] * nx + T[5] * ny + T[6] * nz, c = T[8] * nx + T[9] * ny + T[10] * nz; const l = 127 / (Math.hypot(a, b, c) || 1);
    this.nor[q] = a * l; this.nor[q + 1] = b * l; this.nor[q + 2] = c * l;
    this.uv[n * 2] = u * this.su; this.uv[n * 2 + 1] = w * this.sv;
    const k = this.c; this.kol[q] = Math.min(255, k[0] * f); this.kol[q + 1] = Math.min(255, k[1] * f); this.kol[q + 2] = Math.min(255, k[2] * f); this.kol[q + 3] = this.a;
    this.dat[q] = this.lap; this.dat[q + 1] = this.nyala; this.dat[q + 2] = this.ayun; this.dat[q + 3] = this.kilap;
    if (this.si) { const t = this.tulang; this.si[q] = t[0]; this.si[q + 1] = t[1]; this.sw[q] = t[2]; this.sw[q + 1] = t[3]; }
    return n;
  }
  s3(a, b, c) { if (this.ni + 3 > this.icap) { const b2 = new Uint32Array(this.icap *= 2); b2.set(this.idx); this.idx = b2; } const i = this.idx; i[this.ni++] = a; i[this.ni++] = b; i[this.ni++] = c; }
  s4(a, b, c, d) { this.s3(a, b, c); this.s3(a, c, d); }
  // segi empat a-b-c-d berlawanan jarum jam dilihat dari depan
  segi4(a, b, c, d, u0 = 0, v0 = 0, u1 = 1, v1 = 1, f = [1, 1, 1, 1]) {
    const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
    const nx = e1[1] * e2[2] - e1[2] * e2[1], ny = e1[2] * e2[0] - e1[0] * e2[2], nz = e1[0] * e2[1] - e1[1] * e2[0];
    const A = this.v(a[0], a[1], a[2], nx, ny, nz, u0, v0, f[0]), B = this.v(b[0], b[1], b[2], nx, ny, nz, u1, v0, f[1]), C = this.v(c[0], c[1], c[2], nx, ny, nz, u1, v1, f[2]), D = this.v(d[0], d[1], d[2], nx, ny, nz, u0, v1, f[3]);
    this.s4(A, B, C, D);
  }
  // papan tegak menghadap +z, pusat bawah di (x,y,z), uv 0..1
  bidang(x, y, z, w, h, u0 = 0, v0 = 0, u1 = 1, v1 = 1, f) { const a = w / 2; this.segi4([x - a, y, z], [x + a, y, z], [x + a, y + h, z], [x - a, y + h, z], u0, v0, u1, v1, f); }
  // lantai datar menghadap ke atas
  lantai(x, y, z, w, d, f = 1, uvMeter = true) {
    const a = w / 2, b = d / 2, U = uvMeter ? [x - a, z - b, x + a, z + b] : [0, 0, 1, 1];
    const A = this.v(x - a, y, z + b, 0, 1, 0, U[0], U[3], f), B = this.v(x + a, y, z + b, 0, 1, 0, U[2], U[3], f), C = this.v(x + a, y, z - b, 0, 1, 0, U[2], U[1], f), D = this.v(x - a, y, z - b, 0, 1, 0, U[0], U[1], f);
    this.s4(A, B, C, D);
  }
  // kotak: pusat (x,z), alas y. gel = pengali warna di kaki dinding (bayangan palsu)
  kotak(x, y, z, w, h, d, gel = 1, o) {
    const a = w / 2, b = d / 2, x0 = x - a, x1 = x + a, z0 = z - b, z1 = z + b, y1 = y + h, atas = o?.atas ?? 1, tanpa = o?.tanpa || '';
    const muka = (p, q, nx, nz, len, u0) => { const A = this.v(p[0], y, p[1], nx, 0, nz, u0, y, gel), B = this.v(q[0], y, q[1], nx, 0, nz, u0 + len, y, gel), C = this.v(q[0], y1, q[1], nx, 0, nz, u0 + len, y1, atas), D = this.v(p[0], y1, p[1], nx, 0, nz, u0, y1, atas); this.s4(A, B, C, D); };
    if (!tanpa.includes('d')) muka([x0, z1], [x1, z1], 0, 1, w, x0);
    if (!tanpa.includes('b')) muka([x1, z0], [x0, z0], 0, -1, w, -x1);
    if (!tanpa.includes('k')) muka([x1, z1], [x1, z0], 1, 0, d, -z1);
    if (!tanpa.includes('i')) muka([x0, z0], [x0, z1], -1, 0, d, z0);
    if (!tanpa.includes('a')) { const A = this.v(x0, y1, z1, 0, 1, 0, x0, z1, atas), B = this.v(x1, y1, z1, 0, 1, 0, x1, z1, atas), C = this.v(x1, y1, z0, 0, 1, 0, x1, z0, atas), D = this.v(x0, y1, z0, 0, 1, 0, x0, z0, atas); this.s4(A, B, C, D); }
    if (o?.bawah) { const A = this.v(x0, y, z0, 0, -1, 0, x0, z0, gel), B = this.v(x1, y, z0, 0, -1, 0, x1, z0, gel), C = this.v(x1, y, z1, 0, -1, 0, x1, z1, gel), D = this.v(x0, y, z1, 0, -1, 0, x0, z1, gel); this.s4(A, B, C, D); }
  }
  // kotak dengan sudut tegak & tepi atas ditumpulkan — untuk benda dekat kamera
  kotakTumpul(x, y, z, w, h, d, r = .03, gel = 1) {
    const prof = [[1, 0], [1, h - r], [1 - 0, h]], a = w / 2, b = d / 2, n = 3, pts = [];
    for (let k = 0; k < 4; k++) { const cx = (k === 0 || k === 3 ? 1 : -1) * (a - r), cz = (k < 2 ? 1 : -1) * (b - r); for (let i = 0; i <= n; i++) { const t = k * PI / 2 + i / n * PI / 2; pts.push([cx, cz, Math.cos(t), Math.sin(t)]); } }
    const cincin = [[y, r, gel, 0], [y + h - r, r, 1, 0], [y + h - r * .3, r * .7, 1, .7], [y + h, 0, 1, 1]], N = pts.length; let prev = null;
    for (const [yy, rr, f, up] of cincin) { const row = []; let u = 0; for (let i = 0; i <= N; i++) { const p = pts[i % N], q = pts[(i + N - 1) % N]; if (i) u += Math.hypot(p[0] + p[2] * r - q[0] - q[2] * r, p[1] + p[3] * r - q[1] - q[3] * r); row.push(this.v(x + p[0] + p[2] * rr, yy, z + p[1] + p[3] * rr, p[2] * (1 - up), up + .001, p[3] * (1 - up), u, yy, f)); } if (prev) for (let i = 0; i < N; i++) this.s4(prev[i + 1], prev[i], row[i], row[i + 1]); prev = row; }
    const c = this.v(x, y + h, z, 0, 1, 0, 0, 0); for (let i = 0; i < N; i++) this.s3(c, prev[i + 1], prev[i]);
  }
  silinder(x, y, z, r0, r1, h, seg = 8, gel = 1, o) {
    const A = [], B = [], ny = (r0 - r1) / h;
    for (let i = 0; i <= seg; i++) { const t = i / seg * TAU, c = Math.cos(t), s = Math.sin(t); A.push(this.v(x + c * r0, y, z + s * r0, c, ny, s, i / seg * TAU * r0, y, gel)); B.push(this.v(x + c * r1, y + h, z + s * r1, c, ny, s, i / seg * TAU * r0, y + h)); }
    for (let i = 0; i < seg; i++) this.s4(A[i + 1], A[i], B[i], B[i + 1]);
    if (r1 > 0 && !o?.bukaAtas) { const c = this.v(x, y + h, z, 0, 1, 0, 0, 0); const R = []; for (let i = 0; i <= seg; i++) { const t = i / seg * TAU; R.push(this.v(x + Math.cos(t) * r1, y + h, z + Math.sin(t) * r1, 0, 1, 0, Math.cos(t) * r1, Math.sin(t) * r1)); } for (let i = 0; i < seg; i++) this.s3(c, R[i + 1], R[i]); }
    if (o?.bawah) { const c = this.v(x, y, z, 0, -1, 0, 0, 0, gel); const R = []; for (let i = 0; i <= seg; i++) { const t = i / seg * TAU; R.push(this.v(x + Math.cos(t) * r0, y, z + Math.sin(t) * r0, 0, -1, 0, Math.cos(t) * r0, Math.sin(t) * r0, gel)); } for (let i = 0; i < seg; i++) this.s3(c, R[i], R[i + 1]); }
  }
  // benda putar: profil [[r,y,(warna)],...] dari bawah ke atas
  putar(prof, seg = 16, o) {
    const mul = o?.dari ?? 0, akh = o?.sampai ?? TAU, m = prof.length, rows = [], c0 = this.c;
    for (let j = 0; j < m; j++) {
      const a = prof[Math.max(0, j - 1)], b = prof[Math.min(m - 1, j + 1)]; let nr = b[1] - a[1], ny = -(b[0] - a[0]);
      if (prof[j][3]) { nr = prof[j][3][0]; ny = prof[j][3][1]; }
      if (prof[j][2]) this.c = rgb(prof[j][2]); const row = [];
      for (let i = 0; i <= seg; i++) { const t = mul + (akh - mul) * i / seg, c = Math.cos(t), s = Math.sin(t); row.push(this.v(prof[j][0] * c, prof[j][1], prof[j][0] * s, nr * c, ny, nr * s, i / seg, prof[j][1], o?.f ? o.f(prof[j][1]) : 1)); }
      rows.push(row);
    }
    for (let j = 0; j < m - 1; j++) for (let i = 0; i < seg; i++) this.s4(rows[j][i + 1], rows[j][i], rows[j + 1][i], rows[j + 1][i + 1]);
    this.c = c0;
  }
  // pipa mengikuti titik-titik
  pipa(tt, r, seg = 6, o) {
    const m = tt.length, R = typeof r === 'function' ? r : () => r; let U = null; const rows = []; let pj = 0;
    for (let j = 0; j < m; j++) {
      const a = tt[Math.max(0, j - 1)], b = tt[Math.min(m - 1, j + 1)]; let t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const l = Math.hypot(...t) || 1; t = t.map(k => k / l);
      if (!U) { U = Math.abs(t[1]) > .9 ? [1, 0, 0] : [0, 1, 0]; }
      let d = U[0] * t[0] + U[1] * t[1] + U[2] * t[2]; U = [U[0] - d * t[0], U[1] - d * t[1], U[2] - d * t[2]]; const lu = Math.hypot(...U) || 1; U = U.map(k => k / lu);
      const V = [t[1] * U[2] - t[2] * U[1], t[2] * U[0] - t[0] * U[2], t[0] * U[1] - t[1] * U[0]], rr = R(j / (m - 1)), row = []; if (j) pj += Math.hypot(tt[j][0] - tt[j - 1][0], tt[j][1] - tt[j - 1][1], tt[j][2] - tt[j - 1][2]);
      for (let i = 0; i <= seg; i++) { const q = i / seg * TAU, c = Math.cos(q), s = Math.sin(q), n = [U[0] * c + V[0] * s, U[1] * c + V[1] * s, U[2] * c + V[2] * s]; row.push(this.v(tt[j][0] + n[0] * rr, tt[j][1] + n[1] * rr, tt[j][2] + n[2] * rr, n[0], n[1], n[2], i / seg, pj)); }
      rows.push(row);
    }
    for (let j = 0; j < m - 1; j++) for (let i = 0; i < seg; i++) this.s4(rows[j][i], rows[j][i + 1], rows[j + 1][i + 1], rows[j + 1][i]);
    if (!o?.buka) for (const [row, k, bal] of [[rows[0], 0, 1], [rows[m - 1], m - 1, 0]]) { const a = tt[k], b = tt[k ? k - 1 : 1], n = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], c = this.v(a[0], a[1], a[2], ...n); for (let i = 0; i < seg; i++) bal ? this.s3(c, row[i + 1], row[i]) : this.s3(c, row[i], row[i + 1]); }
  }
  bola(x, y, z, rx, ry = rx, rz = rx, seg = 12, bar = 8, o) {
    const a0 = o?.dari ?? 0, a1 = o?.sampai ?? PI, rows = [];
    for (let j = 0; j <= bar; j++) { const p = a0 + (a1 - a0) * j / bar, sp = Math.sin(p), cp = Math.cos(p), row = []; for (let i = 0; i <= seg; i++) { const t = i / seg * TAU, nx = sp * Math.cos(t), nz = sp * Math.sin(t); row.push(this.v(x + nx * rx, y + cp * ry, z + nz * rz, nx / rx, cp / ry, nz / rz, i / seg, j / bar, o?.f ? o.f(cp) : 1)); } rows.push(row); }
    for (let j = 0; j < bar; j++) for (let i = 0; i < seg; i++) this.s4(rows[j][i], rows[j][i + 1], rows[j + 1][i + 1], rows[j + 1][i]);
  }
  // sisi datar dari kontur 2D (bidang x-y) yang diberi tebal di z — tepi ditumpulkan
  ekstrusi(kontur, z0, z1, tumpul = 0) {
    const n = kontur.length, ar = luasTanda(kontur) > 0 ? kontur : [...kontur].reverse(), tri = THREE.ShapeUtils.triangulateShape(ar.map(p => new THREE.Vector2(p[0], p[1])), []);
    const nrm = ar.map((p, i) => { const a = ar[(i + n - 1) % n], b = ar[(i + 1) % n]; let x = b[1] - a[1], y = -(b[0] - a[0]); const l = Math.hypot(x, y) || 1; return [x / l, y / l]; });
    const inn = tumpul ? ar.map((p, i) => [p[0] - nrm[i][0] * tumpul, p[1] - nrm[i][1] * tumpul]) : ar;
    const A = inn.map(p => this.v(p[0], p[1], z1, 0, 0, 1, p[0], p[1])), B = inn.map(p => this.v(p[0], p[1], z0, 0, 0, -1, p[0], p[1]));
    for (const t of tri) { this.s3(A[t[0]], A[t[1]], A[t[2]]); this.s3(B[t[2]], B[t[1]], B[t[0]]); }
    const lap = tumpul ? [[inn, z1, .9], [ar, z1 - tumpul, .25], [ar, z0 + tumpul, -.25], [inn, z0, -.9]] : [[ar, z1, 0], [ar, z0, 0]]; let prev = null;
    for (const [K, z, nz] of lap) { const row = []; for (let i = 0; i <= n; i++) { const k = i % n; row.push(this.v(K[k][0], K[k][1], z, nrm[k][0], nrm[k][1], nz, K[k][0] + K[k][1], z)); } if (prev) for (let i = 0; i < n; i++) this.s4(prev[i], row[i], row[i + 1], prev[i + 1]); prev = row; }
  }
  // tempelkan geometri Rakit lain (sudah jadi) dengan transformasi sekarang; tint opsional untuk titik putih
  tempel(R, tint) {
    const b = this.n; for (let i = 0; i < R.n; i++) {
      const p = i * 3, q = i * 4; let k0 = R.kol[q], k1 = R.kol[q + 1], k2 = R.kol[q + 2]; if (tint && k0 === 255 && k1 === 255 && k2 === 255) { k0 = tint[0]; k1 = tint[1]; k2 = tint[2]; }
      this.c = [k0, k1, k2]; this.a = R.kol[q + 3]; this.lap = R.dat[q]; this.nyala = R.dat[q + 1]; this.ayun = R.dat[q + 2]; this.kilap = R.dat[q + 3]; this.su = this.sv = 1;
      this.v(R.pos[p], R.pos[p + 1], R.pos[p + 2], R.nor[q], R.nor[q + 1], R.nor[q + 2], R.uv[i * 2], R.uv[i * 2 + 1]);
    }
    for (let i = 0; i < R.ni; i += 3) this.s3(R.idx[i] + b, R.idx[i + 1] + b, R.idx[i + 2] + b);
  }
  geometri() {
    if (!this.ni) return null; const g = new THREE.BufferGeometry(), n = this.n, B = THREE.BufferAttribute;
    g.setAttribute('position', new B(this.pos.slice(0, n * 3), 3)); g.setAttribute('normal', new B(this.nor.slice(0, n * 4), 4, true)); g.setAttribute('aUv', new B(this.uv.slice(0, n * 2), 2));
    g.setAttribute('color', new B(this.kol.slice(0, n * 4), 4, true)); g.setAttribute('aData', new B(this.dat.slice(0, n * 4), 4, false));
    if (this.si) { g.setAttribute('skinIndex', new B(new Uint16Array(this.si.subarray(0, n * 4)), 4)); g.setAttribute('skinWeight', new B(new Float32Array(this.sw.subarray(0, n * 4)), 4)); }
    g.setIndex(new B(n > 65535 ? this.idx.slice(0, this.ni) : new Uint16Array(this.idx.subarray(0, this.ni)), 1)); g.computeBoundingSphere(); return g;
  }
}
function luasTanda(k) { let s = 0; for (let i = 0; i < k.length; i++) { const a = k[i], b = k[(i + 1) % k.length]; s += a[0] * b[1] - b[0] * a[1]; } return s; }

/* Hampa = Rakit yang hanya menyimpan transformasi dan membuang gambarnya: dipakai saat merakit satu lapis saja (badan dulu, rincian menyusul). */
export class Hampa extends Rakit { constructor() { super(4); } w() { return this; } v() { return 0; } }
for (const n of ['s3', 's4', 'segi4', 'bidang', 'lantai', 'kotak', 'kotakTumpul', 'silinder', 'putar', 'pipa', 'bola', 'ekstrusi', 'tempel']) Hampa.prototype[n] = function () { };

/* Situs = beberapa Rakit yang berbagi transformasi:
   b badan (jauh pun tampak) · r rinci (dekat saja) · p pohon dekat · j pohon jauh (kasar) · t papan tulisan · k bening */
export class Situs {
  constructor(lapis) { // lapis: undefined = semua, 'badan' = b t p j n, 'rinci' = r k saja
    const R = (k, n) => lapis === 'badan' && (k === 'r' || k === 'k') || lapis === 'rinci' && k !== 'r' && k !== 'k' ? new Hampa() : new Rakit(n); this.lapis = lapis; this.b = R('b', 8192); this.r = R('r', 8192); this.t = R('t', 1024); this.k = R('k', 512); this.p = R('p', 4096); this.j = R('j', 1024); for (const q of [this.r, this.t, this.k, this.p, this.j]) { q.T = this.b.T; q.tumpuk = this.b.tumpuk; } this.n = R('n', 64); this.n.T = this.b.T; this.n.tumpuk = this.b.tumpuk; this.nama = []; this.garis = []; this.cahaya = []; }
  simpan() { this.b.simpan(); return this; } pulih() { this.b.pulih(); return this; }
  geser(x, y, z) { this.b.geser(x, y, z); return this; } ry(t) { this.b.ry(t); return this; } rx(t) { this.b.rx(t); return this; } rz(t) { this.b.rz(t); return this; } skala(x, y, z) { this.b.skala(x, y, z); return this; }
  di(x, y, z, r, f) { this.simpan().geser(x, y, z); if (r) this.ry(r); f(this); return this.pulih(); }
  titik(x, y, z) { const T = this.b.T; return [T[0] * x + T[1] * y + T[2] * z + T[3], T[4] * x + T[5] * y + T[6] * z + T[7], T[8] * x + T[9] * y + T[10] * z + T[11]]; }
  kabel(a, b, kendur = .5, n = 6, w = 0x15151a) { if (this.lapis === 'rinci') return; let p = null; for (let i = 0; i <= n; i++) { const t = i / n, q = [campur(a[0], b[0], t), campur(a[1], b[1], t) - kendur * 4 * t * (1 - t), campur(a[2], b[2], t)]; if (p) this.garis.push(...p, ...q); p = q; } }
  // lampu: titik cahaya dunia (dipakai kolam cahaya malam)
  lampu(x, y, z, warna = '#ffd59a', kuat = 1, jari = 5) { if (this.lapis === 'rinci') return; const p = this.titik(x, y, z); this.cahaya.push({ x: p[0], y: p[1], z: p[2], warna: rgb(warna), kuat, jari }); }
}
