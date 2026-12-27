// tekstur.js — semua tekstur dilukis di kanvas saat permainan dibuka (tidak ada berkas gambar).
import { THREE, Acak, campur, jepit, TAU, L } from './inti.js';

const kanvas = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

// noise nilai yang bisa diulang (tileable)
function derau(N, sel, okt, biji) {
  const o = new Float32Array(N * N); let amp = 1, tot = 0;
  for (let k = 0; k < okt; k++) {
    const g = sel << k, r = Acak(biji + k * 101), G = new Float32Array(g * g); for (let i = 0; i < G.length; i++) G[i] = r();
    for (let y = 0; y < N; y++) { const fy = y / N * g, y0 = fy | 0, y1 = (y0 + 1) % g; let ty = fy - y0; ty = ty * ty * (3 - 2 * ty); for (let x = 0; x < N; x++) { const fx = x / N * g, x0 = fx | 0, x1 = (x0 + 1) % g; let tx = fx - x0; tx = tx * tx * (3 - 2 * tx); o[y * N + x] += amp * ((G[y0 * g + x0] * (1 - tx) + G[y0 * g + x1] * tx) * (1 - ty) + (G[y1 * g + x0] * (1 - tx) + G[y1 * g + x1] * tx) * ty); } }
    tot += amp; amp *= .5;
  }
  for (let i = 0; i < o.length; i++) o[i] /= tot; return o;
}
function kaliDerau(x, N, nz, kuat, pusat = .5) { const im = x.getImageData(0, 0, N, N), d = im.data; for (let i = 0; i < N * N; i++) { const f = 1 + (nz[i] - pusat) * kuat; d[i * 4] *= f; d[i * 4 + 1] *= f; d[i * 4 + 2] *= f; } x.putImageData(im, 0, 0); }
const abu = (v, a = 1) => `rgba(${v | 0},${v | 0},${v | 0},${a})`;

export function lukisLapisan(N) {
  const S = N / 512, out = new Uint8Array(N * N * 4 * 24), nA = derau(N, 4, 5, 11), nB = derau(N, 16, 4, 77), nC = derau(N, 3, 3, 5);
  const buat = (lap, f) => { const c = kanvas(N), x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#fff'; x.fillRect(0, 0, N, N); x.save(); x.scale(S, S); f(x, Acak(900 + lap * 7)); x.restore(); const im = x.getImageData(0, 0, N, N).data, b = N * 4; for (let y = 0; y < N; y++) out.set(im.subarray(y * b, y * b + b), lap * N * b + (N - 1 - y) * b); }; // v=1 di atas, sama dengan atlas papan
  const nd = (x, n, k, p) => { x.restore(); kaliDerau(x, N, n, k, p); x.save(); x.scale(S, S); };
  const ulang = (x, px, py, r, f) => { for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) if (px + ox > -r && px + ox < 512 + r && py + oy > -r && py + oy < 512 + r) f(px + ox, py + oy); };
  const bercak = (x, r, n, a, b, gel, al) => { for (let i = 0; i < n; i++) { const px = r() * 512, py = r() * 512, q = r.antara(a, b), v = r.antara(gel[0], gel[1]); x.fillStyle = abu(v, al * r()); ulang(x, px, py, q, (X, Y) => { x.beginPath(); x.ellipse(X, Y, q, q * r.antara(.5, 1), r() * 3, 0, TAU); x.fill(); }); } };
  const retak = (x, r, n, w, v, al) => { for (let i = 0; i < n; i++) { let px = r() * 512, py = r() * 512, d = r() * TAU; x.strokeStyle = abu(v, al); x.lineWidth = w * r.antara(.5, 1.2); x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 14; k++) { d += r.antara(-.6, .6); px += Math.cos(d) * 14; py += Math.sin(d) * 14; x.lineTo(px, py); } x.stroke(); } };

  buat(L.polos, () => { });
  // plester tembok (1 ubin = 2 m)
  buat(L.plester, (x, r) => { x.fillStyle = abu(244); x.fillRect(0, 0, 512, 512); nd(x, nA, .22); nd(x, nB, .07); for (let i = 0; i < 26; i++) { const px = r() * 512, py = r() * 512, h = r.antara(40, 190), w = r.antara(3, 14); const g = x.createLinearGradient(0, py, 0, py + h); g.addColorStop(0, abu(120, .13)); g.addColorStop(1, abu(120, 0)); x.fillStyle = g; x.fillRect(px, py, w, h); } bercak(x, r, 60, 1, 5, [90, 150], .25); retak(x, r, 3, 1.2, 90, .28); });
  // genteng tanah liat: 8 baris x 10 lajur (1 ubin = 2 m)
  buat(L.genteng, (x, r) => { const bh = 64, bw = 51.2; x.fillStyle = abu(120); x.fillRect(0, 0, 512, 512); for (let j = 0; j < 8; j++) for (let i = -1; i < 11; i++) { const px = i * bw + (j % 2) * bw / 2, py = j * bh, k = (i + 10) % 10, v = 205 + ((k * 37 + j * 91) % 50) - 12; const g = x.createLinearGradient(px, 0, px + bw, 0); g.addColorStop(0, abu(v * .62)); g.addColorStop(.18, abu(v * .9)); g.addColorStop(.45, abu(Math.min(255, v * 1.08))); g.addColorStop(.8, abu(v * .86)); g.addColorStop(1, abu(v * .55)); x.fillStyle = g; x.beginPath(); x.moveTo(px, py - 4); x.lineTo(px + bw, py - 4); x.lineTo(px + bw, py + bh - 14); x.quadraticCurveTo(px + bw / 2, py + bh + 10, px, py + bh - 14); x.fill(); } for (let j = 0; j < 8; j++) { const g = x.createLinearGradient(0, j * bh - 6, 0, j * bh + 18); g.addColorStop(0, abu(20, .5)); g.addColorStop(1, abu(20, 0)); x.fillStyle = g; x.fillRect(0, j * bh - 6, 512, 24); } nd(x, nA, .5); bercak(x, r, 40, 4, 22, [40, 90], .22); });
  // seng gelombang
  buat(L.seng, (x, r) => { for (let i = 0; i < 512; i++) { const s = Math.sin(i / 512 * TAU * 16); x.fillStyle = abu(212 + s * 40); x.fillRect(i, 0, 1, 512); } for (const y of [170, 341, 510]) { x.fillStyle = abu(60, .35); x.fillRect(0, y - 3, 512, 5); x.fillStyle = abu(255, .4); x.fillRect(0, y + 2, 512, 2); } nd(x, nA, .35); for (let i = 0; i < 30; i++) { const px = r() * 512, py = r() * 512, q = r.antara(6, 44); const g = x.createRadialGradient(px, py, 0, px, py, q); g.addColorStop(0, 'rgba(150,84,46,.55)'); g.addColorStop(1, 'rgba(150,84,46,0)'); x.fillStyle = g; x.fillRect(px - q, py - q, q * 2, q * 2); } });
  // aspal kampung (1 ubin = 4 m)
  buat(L.aspal, (x, r) => { x.fillStyle = abu(222); x.fillRect(0, 0, 512, 512); nd(x, nA, .34); const im = x.getImageData(0, 0, N, N), d = im.data, q = Acak(3); for (let i = 0; i < d.length; i += 4) { const f = q.antara(.84, 1.12); d[i] *= f; d[i + 1] *= f; d[i + 2] *= f; } x.putImageData(im, 0, 0); for (let i = 0; i < 6; i++) { x.fillStyle = abu(r.antara(150, 190), .5); const w = r.antara(40, 150), h = r.antara(30, 90); x.save(); x.translate(r() * 512, r() * 512); x.rotate(r.antara(-.2, .2)); x.fillRect(-w / 2, -h / 2, w, h); x.strokeStyle = abu(90, .35); x.lineWidth = 2; x.strokeRect(-w / 2, -h / 2, w, h); x.restore(); } retak(x, r, 12, 1.8, 70, .5); bercak(x, r, 22, 4, 16, [60, 110], .28); });
  // conblock (1 ubin = 1.6 m)
  buat(L.paving, (x, r) => { x.fillStyle = abu(120); x.fillRect(0, 0, 512, 512); const a = 32; for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const k = ((i - j) % 4 + 4) % 4; if (k === 0) kot(i, j, 2, 1); if (k === 2) kot(i, j - 1, 1, 2); } function kot(i, j, w, h) { const v = 196 + ((i * 73 + j * 151) % 48); for (const ox of [0, -512, 512]) for (const oy of [0, -512, 512]) { x.fillStyle = abu(v); x.beginPath(); x.roundRect(i * a + 2 + ox, j * a + 2 + oy, w * a - 4, h * a - 4, 4); x.fill(); x.fillStyle = abu(255, .18); x.fillRect(i * a + 4 + ox, j * a + 3 + oy, w * a - 8, 2); } } nd(x, nA, .45); bercak(x, r, 40, 2, 14, [60, 100], .25); });
  // semen
  buat(L.semen, (x, r) => { x.fillStyle = abu(232); x.fillRect(0, 0, 512, 512); nd(x, nA, .32); nd(x, nB, .1); bercak(x, r, 50, 2, 20, [120, 170], .2); retak(x, r, 7, 1.4, 90, .4); });
  // bata merah telanjang (1 ubin = 1.6 m) — berwarna sendiri
  buat(L.bata, (x, r) => { x.fillStyle = '#a89f92'; x.fillRect(0, 0, 512, 512); const h = 32, w = 64; for (let j = 0; j < 16; j++) for (let i = -1; i < 9; i++) { const k = ((i + 8) % 8) * 13 + j * 29, f = .82 + (k % 17) / 50; x.fillStyle = `rgb(${190 * f | 0},${98 * f | 0},${66 * f | 0})`; x.fillRect(i * w + (j % 2) * w / 2 + 2, j * h + 2, w - 4, h - 5); } nd(x, nB, .35); nd(x, nA, .25); });
  // tanah
  buat(L.tanah, (x, r) => { x.fillStyle = abu(222); x.fillRect(0, 0, 512, 512); nd(x, nA, .5); nd(x, nB, .25); bercak(x, r, 160, 1, 5, [110, 250], .4); });
  // papan kayu
  buat(L.kayu, (x, r) => { for (let j = 0; j < 8; j++) { const v = r.antara(196, 246); x.fillStyle = abu(v); x.fillRect(0, j * 64, 512, 64); for (let k = 0; k < 16; k++) { x.strokeStyle = abu(v * .72, r.antara(.12, .4)); x.lineWidth = r.antara(.6, 2); const y = j * 64 + r() * 64; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(170, y + r.antara(-7, 7), 340, y + r.antara(-7, 7), 512, y); x.stroke(); } x.fillStyle = abu(40, .55); x.fillRect(0, j * 64, 512, 2.5); x.fillStyle = abu(255, .25); x.fillRect(0, j * 64 + 3, 512, 2); } nd(x, nA, .2); });
  // keramik 40 cm (1 ubin = 1.6 m)
  buat(L.keramik, (x, r) => { x.fillStyle = abu(150); x.fillRect(0, 0, 512, 512); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { x.fillStyle = abu(r.antara(234, 250)); x.fillRect(i * 128 + 1.5, j * 128 + 1.5, 125, 125); } nd(x, nB, .06); });
  // daun rimbun
  buat(L.daun, (x, r) => { x.fillStyle = abu(130); x.fillRect(0, 0, 512, 512); for (let i = 0; i < 1500; i++) { const px = r() * 512, py = r() * 512, q = r.antara(7, 17), v = campur(120, 255, i / 1500 * r.antara(.7, 1)), a = r() * TAU; x.fillStyle = abu(v); ulang(x, px, py, q, (X, Y) => { x.beginPath(); x.ellipse(X, Y, q, q * .45, a, 0, TAU); x.fill(); }); } nd(x, nA, .35); });
  // batako (1 ubin = 1.6 m)
  buat(L.batako, (x, r) => { x.fillStyle = abu(172); x.fillRect(0, 0, 512, 512); for (let j = 0; j < 8; j++) for (let i = -1; i < 5; i++) { x.fillStyle = abu(212 + (((i + 4) % 4) * 31 + j * 17) % 30); x.fillRect(i * 128 + (j % 2) * 64 + 3, j * 64 + 3, 122, 57); } nd(x, nB, .3); nd(x, nA, .25); });
  // roster (lubang angin) — 1 ubin = 4 x 4 lubang
  buat(L.roster, (x) => { x.fillStyle = abu(236); x.fillRect(0, 0, 512, 512); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const px = i * 128 + 64, py = j * 128 + 64; x.fillStyle = abu(150); x.fillRect(px - 60, py - 60, 120, 120); x.fillStyle = abu(236); x.fillRect(px - 54, py - 54, 120, 120); x.fillStyle = abu(34); for (const [a, b] of [[-26, -26], [26, -26], [-26, 26], [26, 26]]) { x.beginPath(); x.arc(px + a, py + b, 19, 0, TAU); x.fill(); } } });
  // rolling door
  buat(L.rolling, (x) => { for (let j = 0; j < 16; j++) { const g = x.createLinearGradient(0, j * 32, 0, j * 32 + 32); g.addColorStop(0, abu(120)); g.addColorStop(.18, abu(250)); g.addColorStop(.75, abu(215)); g.addColorStop(1, abu(150)); x.fillStyle = g; x.fillRect(0, j * 32, 512, 32); } nd(x, nA, .22); });
  // jendela kaca + tirai (uv 0..1)
  buat(L.jendela, (x) => { x.fillStyle = '#efeae0'; x.fillRect(0, 0, 512, 512); for (const px of [26, 266]) { const g = x.createLinearGradient(0, 26, 0, 486); g.addColorStop(0, '#9cc0cf'); g.addColorStop(.45, '#54707e'); g.addColorStop(1, '#2f424c'); x.fillStyle = g; x.fillRect(px, 26, 220, 460); x.save(); x.beginPath(); x.rect(px, 26, 220, 460); x.clip(); for (let k = 0; k < 9; k++) { const t = px === 26 ? k * 11 : 220 - k * 11; x.fillStyle = `rgba(${k % 2 ? '236,220,190' : '206,186,150'},.92)`; x.beginPath(); x.moveTo(px + t, 26); x.lineTo(px + t + 11, 26); x.lineTo(px + t + (px === 26 ? 2 : 9), 486); x.lineTo(px + t - (px === 26 ? 8 : -2), 486); x.fill(); } x.fillStyle = 'rgba(255,255,255,.16)'; x.beginPath(); x.moveTo(px + 60, 26); x.lineTo(px + 130, 26); x.lineTo(px - 10, 330); x.lineTo(px - 60, 330); x.fill(); x.restore(); x.strokeStyle = 'rgba(60,50,40,.5)'; x.lineWidth = 6; x.strokeRect(px, 26, 220, 460); } });
  // pintu panel kayu (uv 0..1)
  buat(L.pintu, (x, r) => { x.fillStyle = abu(236); x.fillRect(0, 0, 512, 512); for (let k = 0; k < 70; k++) { x.strokeStyle = abu(150, .22); x.lineWidth = r.antara(1, 3); const px = r() * 512; x.beginPath(); x.moveTo(px, 0); x.lineTo(px + r.antara(-8, 8), 512); x.stroke(); } for (const [a, b, w, h] of [[56, 30, 170, 190], [286, 30, 170, 190], [56, 262, 170, 214], [286, 262, 170, 214]]) { x.fillStyle = abu(120); x.fillRect(a, b, w, h); x.fillStyle = abu(214); x.fillRect(a + 9, b + 9, w - 14, h - 14); x.fillStyle = abu(255, .5); x.fillRect(a + 9, b + h - 9, w - 14, 5); } x.fillStyle = '#c9a63c'; x.beginPath(); x.arc(468, 262, 15, 0, TAU); x.fill(); });
  // jendela nako
  buat(L.nako, (x) => { x.fillStyle = '#e9e4d8'; x.fillRect(0, 0, 512, 512); for (let j = 0; j < 7; j++) { const y = 26 + j * 66, g = x.createLinearGradient(0, y, 0, y + 62); g.addColorStop(0, '#26363e'); g.addColorStop(.25, '#7fa2ac'); g.addColorStop(1, '#4f6c76'); x.fillStyle = g; x.fillRect(26, y, 460, 62); x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(26, y + 52, 460, 5); } x.strokeStyle = '#8c8577'; x.lineWidth = 7; for (const px of [130, 256, 382]) { x.beginPath(); x.moveTo(px, 26); x.lineTo(px, 486); x.stroke(); } });
  // air kali
  buat(L.air, (x, r) => { x.fillStyle = abu(214); x.fillRect(0, 0, 512, 512); nd(x, nC, .4); nd(x, nB, .3); for (let i = 0; i < 90; i++) { x.strokeStyle = abu(255, r.antara(.05, .25)); x.lineWidth = r.antara(1, 4); const px = r() * 512, py = r() * 512; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + 30, py - 5, px + r.antara(40, 90), py); x.stroke(); } });
  // kulit batang
  buat(L.kulit, (x, r) => { x.fillStyle = abu(214); x.fillRect(0, 0, 512, 512); for (let k = 0; k < 130; k++) { x.strokeStyle = abu(r.antara(90, 250), .4); x.lineWidth = r.antara(2, 8); const px = r() * 512, py = r() * 512; x.beginPath(); x.moveTo(px, py); x.bezierCurveTo(px + 6, py + 40, px - 8, py + 80, px + 3, py + r.antara(90, 170)); x.stroke(); } nd(x, nB, .35); });
  // anyaman bambu
  buat(L.bilik, (x) => { const a = 32; for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const h = (i + j) % 2, v = 206 + ((i * 7 + j * 13) % 40); const g = h ? x.createLinearGradient(0, j * a, 0, j * a + a) : x.createLinearGradient(i * a, 0, i * a + a, 0); g.addColorStop(0, abu(v * .6)); g.addColorStop(.5, abu(v * 1.08)); g.addColorStop(1, abu(v * .6)); x.fillStyle = g; x.fillRect(i * a, j * a, a, a); } nd(x, nA, .25); });
  // cat besi terkelupas & karat
  buat(L.karat, (x, r) => { x.fillStyle = abu(240); x.fillRect(0, 0, 512, 512); nd(x, nB, .2); for (let i = 0; i < 60; i++) { const px = r() * 512, py = r() * 512, q = r.antara(5, 30); x.fillStyle = `rgba(${r.bulat(110, 150)},${r.bulat(56, 80)},${r.bulat(28, 44)},${r.antara(.5, .95)})`; x.beginPath(); for (let k = 0; k < 9; k++) { const t = k / 9 * TAU, R = q * r.antara(.5, 1.1); x.lineTo(px + Math.cos(t) * R, py + Math.sin(t) * R); } x.fill(); } });
  // kaca gedung (uv 0..1 = 4 x 4 petak)
  buat(L.gedung, (x, r) => { x.fillStyle = '#d9d6cd'; x.fillRect(0, 0, 512, 512); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const g = x.createLinearGradient(0, j * 128, 0, j * 128 + 128), k = r.antara(.8, 1.15); g.addColorStop(0, `rgb(${132 * k | 0},${170 * k | 0},${188 * k | 0})`); g.addColorStop(1, `rgb(${46 * k | 0},${70 * k | 0},${84 * k | 0})`); x.fillStyle = g; x.fillRect(i * 128 + 7, j * 128 + 12, 114, 96); x.fillStyle = 'rgba(255,255,255,.14)'; x.beginPath(); x.moveTo(i * 128 + 40, j * 128 + 12); x.lineTo(i * 128 + 74, j * 128 + 12); x.lineTo(i * 128 + 24, j * 128 + 108); x.lineTo(i * 128 + 7, j * 128 + 108); x.fill(); } });
  // rumput
  buat(L.rumput, (x, r) => { x.fillStyle = abu(190); x.fillRect(0, 0, 512, 512); nd(x, nA, .5); for (let i = 0; i < 2600; i++) { const px = r() * 512, py = r() * 512, v = r.antara(130, 255); x.strokeStyle = abu(v, .55); x.lineWidth = r.antara(1, 2.4); x.beginPath(); x.moveTo(px, py); x.lineTo(px + r.antara(-6, 6), py - r.antara(5, 15)); x.stroke(); } });

  const t = new THREE.DataArrayTexture(out, N, N, 24);
  t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}

/* ---------------------------------------------------------------- Papan tulisan
   Semua spanduk, plang, kemasan, dan pelat nomor ada di satu atlas. Semua merek karangan. */
const F = { besar: '"Titan One"', miring: '"Carter One"', biasa: '"Plus Jakarta Sans"', tulis: '"Patrick Hand"' };
export const KOTAK = {}; // nama -> {u0,v0,u1,v1, rasio}

function tulis(x, teks, cx, cy, uk, font, warna, o = {}) {
  x.font = `${o.tebal || 400} ${uk}px ${F[font]}, sans-serif`; x.textAlign = o.rata || 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
  let s = 1; const w = x.measureText(teks).width; if (o.maks && w > o.maks) s = o.maks / w;
  x.save(); x.translate(cx, cy); if (o.putar) x.rotate(o.putar); x.scale(s, o.pipih ? 1 : Math.max(s, .8));
  if (o.bayang) { x.fillStyle = o.bayang; x.fillText(teks, uk * .05, uk * .07); }
  if (o.garis) { x.strokeStyle = o.garis; x.lineWidth = uk * (o.gt || .16); x.strokeText(teks, 0, 0); }
  x.fillStyle = warna; x.fillText(teks, 0, 0); x.restore();
}
const usang = (x, w, h, r, k = .12) => { for (let i = 0; i < w * h / 2600; i++) { x.fillStyle = `rgba(${r() < .5 ? '60,45,30' : '255,250,235'},${r() * k})`; const q = r.antara(2, 26); x.beginPath(); x.ellipse(r() * w, r() * h, q, q * r.antara(.3, 1), r() * 3, 0, TAU); x.fill(); } const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,.08)'); g.addColorStop(1, 'rgba(50,30,10,.16)'); x.fillStyle = g; x.fillRect(0, 0, w, h); };
const plang = (bg, baris, o = {}) => (x, w, h, r) => {
  if (Array.isArray(bg)) { const g = x.createLinearGradient(0, 0, o.datar ? w : 0, o.datar ? 0 : h); bg.forEach((c, i) => g.addColorStop(i / (bg.length - 1), c)); x.fillStyle = g; } else x.fillStyle = bg; x.fillRect(0, 0, w, h);
  if (o.pita) { x.fillStyle = o.pita; x.fillRect(0, h * .82, w, h * .18); x.fillRect(0, 0, w, h * .06); }
  if (o.bingkai) { x.strokeStyle = o.bingkai; x.lineWidth = h * .05; x.strokeRect(h * .05, h * .05, w - h * .1, h - h * .1); }
  for (const b of baris) tulis(x, b[0], w * (b[5]?.x ?? .5), h * b[1], h * b[2], b[3], b[4], { maks: w * (b[5]?.m ?? (o.bingkai ? .84 : .92)), ...b[5] });
  if (!o.baru) usang(x, w, h, r, o.usang ?? .1);
};

const M = '#d8231f', K = '#ffdd2e', P = '#ffffff', H = '#14733a', B = '#1c5fb8', HT = '#17171a';
export const DAFTAR = [
  // ---- tokoh utama
  ['mamang', 1024, 232, (x, w, h, r) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#ffe45a'); g.addColorStop(1, '#ffc21a'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#138a49'; x.fillRect(0, h * .74, w, h * .26); x.fillStyle = M; x.fillRect(0, h * .72, w, h * .035); tulis(x, 'WARUNG MAMANG', w * .39, h * .37, h * .5, 'besar', M, { garis: '#fff', gt: .17, bayang: '#7d120e', maks: w * .72 }); tulis(x, 'SEMBAKO · GAS · GALON · TOKEN · PULSA', w * .39, h * .875, h * .155, 'biasa', '#fff', { tebal: 800, maks: w * .72 }); x.save(); x.translate(w * .885, h * .42); x.rotate(-.12); x.fillStyle = M; x.beginPath(); for (let i = 0; i < 24; i++) { const t = i / 24 * TAU, q = i % 2 ? h * .47 : h * .38; x.lineTo(Math.cos(t) * q * 1.12, Math.sin(t) * q); } x.fill(); tulis(x, 'BISA', 0, -h * .12, h * .2, 'besar', '#ffe45a'); tulis(x, 'DIANTAR!', 0, h * .1, h * .185, 'besar', '#fff', { maks: h * .82 }); x.restore(); usang(x, w, h, r, .07); }],
  ['madura', 1024, 232, (x, w, h, r) => { const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#0f6b3b'); g.addColorStop(.5, '#18a05a'); g.addColorStop(1, '#0f6b3b'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.fillRect(0, h * .73, w, h * .27); tulis(x, 'WARUNG MADURA', w * .4, h * .38, h * .48, 'besar', '#fff', { garis: '#06331b', gt: .14, maks: w * .72 }); tulis(x, 'CAK HOLIL · BERAS · BENSIN · PULSA · ES', w * .4, h * .87, h * .16, 'biasa', '#0f6b3b', { tebal: 800, maks: w * .74 }); x.fillStyle = M; x.beginPath(); x.roundRect(w * .8, h * .08, w * .185, h * .84, 18); x.fill(); tulis(x, '24', w * .893, h * .36, h * .5, 'besar', K); tulis(x, 'JAM', w * .893, h * .73, h * .27, 'besar', '#fff'); }],
  ['jam24', 256, 256, (x, w, h) => { x.fillStyle = '#c71c1c'; x.beginPath(); x.roundRect(4, 4, 248, 248, 26); x.fill(); x.strokeStyle = '#ffe45a'; x.lineWidth = 10; x.stroke(); tulis(x, 'BUKA', 128, 52, 48, 'besar', '#fff'); tulis(x, '24', 128, 126, 112, 'besar', '#ffe45a'); tulis(x, 'JAM', 128, 206, 60, 'besar', '#fff'); }],
  ['antargas', 384, 192, (x, w, h, r) => { x.fillStyle = '#c9a36b'; x.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(90,60,30,${r() * .12})`; x.fillRect(r() * w, 0, 3, h); } tulis(x, 'ANTAR GAS & GALON', w / 2, h * .28, 52, 'tulis', '#1c1a18', { maks: w * .92 }); tulis(x, 'WARUNG MAMANG', w / 2, h * .56, 50, 'tulis', '#b3201b', { maks: w * .9 }); tulis(x, 'jaga jarak, ini gas lho', w / 2, h * .82, 30, 'tulis', '#1c1a18'); }],
  ['utang', 320, 224, (x, w, h) => { x.fillStyle = '#fffdf2'; x.fillRect(0, 0, w, h); tulis(x, 'HARI INI BAYAR', w / 2, 52, 44, 'tulis', '#b3201b', { maks: 290 }); tulis(x, 'BESOK', w / 2, 108, 58, 'tulis', '#1c3f94'); tulis(x, 'BOLEH KASBON', w / 2, 170, 46, 'tulis', '#b3201b', { maks: 290 }); x.strokeStyle = '#b3201b'; x.lineWidth = 5; x.strokeRect(8, 8, w - 16, h - 16); }],
  ['harga', 256, 320, (x, w, h) => { x.fillStyle = '#14322a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#8a5a2b'; x.lineWidth = 14; x.strokeRect(7, 7, w - 14, h - 14); tulis(x, 'HARGA', w / 2, 44, 40, 'tulis', '#ffe45a'); [['Gas melon', '22'], ['Galon isi', '7'], ['Telur /kg', '29'], ['Es batu', '2'], ['Antar', '+3']].forEach(([a, b], i) => { tulis(x, a, 26, 96 + i * 44, 32, 'tulis', '#fff', { rata: 'left' }); tulis(x, b, 230, 96 + i * 44, 32, 'tulis', '#ffb3a8', { rata: 'right' }); }); }],
  ['pommini', 192, 384, (x, w, h) => { x.fillStyle = '#e02424'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.fillRect(0, 250, w, 134); tulis(x, 'POM', w / 2, 40, 46, 'besar', '#fff'); tulis(x, 'MINI', w / 2, 84, 46, 'besar', '#ffe45a'); x.fillStyle = '#0c1410'; x.fillRect(22, 116, w - 44, 112); tulis(x, '12.000', w / 2, 148, 34, 'biasa', '#5dff8f', { tebal: 800 }); tulis(x, '1.00 L', w / 2, 194, 34, 'biasa', '#5dff8f', { tebal: 800 }); tulis(x, 'BENSIN', w / 2, 312, 40, 'besar', '#e02424'); }],
  ['bensin', 256, 128, plang('#fff', [['BENSIN', .36, .5, 'besar', M], ['1 LITER 12.000', .78, .24, 'biasa', HT, { tebal: 800 }]])],
  ['promo', 512, 256, plang(['#ffec55', '#ffc400'], [['GAS + ANTAR', .28, .3, 'besar', M, { garis: '#fff' }], ['GRATIS!', .64, .42, 'besar', M, { garis: '#fff', bayang: '#7d120e' }], ['khusus minggu ini', .91, .12, 'biasa', HT, { tebal: 800 }]], { usang: .03 })],
  // ---- komplek
  ['komplek', 1024, 144, plang('#26442f', [['KOMPLEK MILITER CIJANTUNG', .5, .56, 'besar', '#f3e6b8']], { bingkai: '#f3e6b8', usang: .05 })],
  ['provost', 384, 112, plang('#fff', [['PROVOST', .54, .72, 'besar', '#1b3f8f']], { bingkai: '#1b3f8f', usang: .04 })],
  ['lapor', 384, 192, plang('#fff', [['TAMU WAJIB LAPOR', .24, .23, 'biasa', M, { tebal: 800 }], ['KTP DITINGGAL', .52, .26, 'biasa', HT, { tebal: 800 }], ['DI POS', .8, .26, 'biasa', HT, { tebal: 800 }]], { bingkai: M, usang: .05 })],
  ['pelan', 256, 256, (x) => { x.clearRect(0, 0, 256, 256); x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 256); x.fillStyle = M; x.beginPath(); x.arc(128, 100, 92, 0, TAU); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(128, 100, 70, 0, TAU); x.fill(); tulis(x, '20', 128, 104, 84, 'biasa', HT, { tebal: 800 }); tulis(x, 'KM/JAM', 128, 226, 38, 'biasa', HT, { tebal: 800 }); }],
  ['stop', 256, 160, plang(M, [['STOP', .36, .5, 'biasa', '#fff', { tebal: 800 }], ['PERIKSA', .77, .27, 'biasa', '#fff', { tebal: 800 }]], { bingkai: '#fff', usang: .05 })],
  // ---- gedung besar
  ['mal', 1024, 192, plang('#ffffff', [['MAL CIJANTUNG', .54, .74, 'besar', '#c2185b']], { baru: 1 })],
  ['sekolah', 768, 144, plang('#fff', [['SEKOLAH NEGERI', .42, .5, 'biasa', '#1b3f8f', { tebal: 800 }], ['Jakarta Timur', .82, .2, 'biasa', HT, { tebal: 700 }]], { bingkai: '#1b3f8f' })],
  ['mushola', 640, 128, plang('#0d6b45', [['MUSHOLA AL-IKHLAS', .54, .58, 'miring', '#ffe9a8']], { bingkai: '#ffe9a8' })],
  ['ronda', 384, 112, plang('#fff', [['POS RONDA RT 05', .54, .5, 'biasa', H, { tebal: 800 }]], { bingkai: H })],
  // ---- ruko & kios
  ['t0', 640, 144, plang('#1a3f8c', [['WARTEG MBAK YAM', .42, .5, 'besar', K, { garis: '#0b1f4a' }], ['masakan rumahan · bisa nambah nasi', .83, .19, 'biasa', '#fff', { tebal: 700 }]])],
  ['t1', 640, 144, plang('#fff', [['PANGKAS RAMBUT', .36, .44, 'besar', M], ['ASGAR · asli Garut', .78, .3, 'miring', B]])],
  ['t2', 640, 144, plang('#ffe11a', [['FOTOKOPI · PRINT · JILID', .42, .4, 'besar', B], ['pas foto 5 menit jadi', .82, .2, 'biasa', HT, { tebal: 800 }]])],
  ['t3', 640, 144, plang(['#23b5d3', '#1484b0'], [['LAUNDRY KILOAN', .4, .46, 'besar', '#fff', { garis: '#0b4f6c' }], ['cuci setrika 6.000/kg', .82, .22, 'biasa', '#fff', { tebal: 800 }]])],
  ['t4', 640, 144, plang('#fff', [['APOTEK WARGA', .42, .52, 'besar', '#0a8f4d'], ['cek tensi · gula darah', .84, .2, 'biasa', HT, { tebal: 700 }]], { bingkai: '#0a8f4d' })],
  ['t5', 640, 144, plang('#e8332a', [['BENGKEL BANG UCOK', .4, .44, 'besar', '#fff'], ['TAMBAL BAN · GANTI OLI', .8, .26, 'biasa', K, { tebal: 800 }]])],
  ['t6', 640, 144, plang(['#ff8a00', '#ffc400'], [['KONTER PULSA & KUOTA', .5, .42, 'besar', '#fff', { garis: '#8a3b00' }]])],
  ['t7', 640, 144, plang('#0c4a2f', [['TOKO BANGUNAN', .36, .42, 'besar', K], ['SUMBER REJEKI · semen pasir cat', .78, .22, 'biasa', '#fff', { tebal: 800 }]])],
  ['t8', 640, 144, plang('#fff7dd', [['BAKSO CAK SU', .42, .54, 'besar', M], ['urat · telur · mercon', .85, .19, 'biasa', HT, { tebal: 700 }]], { bingkai: M })],
  ['t9', 640, 144, plang('#7a1f1f', [['NASI UDUK MPOK NUR', .44, .46, 'besar', '#ffe9a8'], ['buka subuh, habis tutup', .84, .2, 'biasa', '#fff', { tebal: 700 }]])],
  ['t10', 640, 144, plang('#fff', [['BUBUR AYAM CIANJUR', .42, .44, 'besar', '#e06a00'], ['diaduk / tidak diaduk', .84, .2, 'biasa', HT, { tebal: 700 }]])],
  ['t11', 640, 144, plang('#5b2a86', [['SALON TEH RINA', .44, .5, 'miring', '#ffd1ea'], ['creambath · smoothing · rias', .85, .18, 'biasa', '#fff', { tebal: 700 }]])],
  ['t12', 640, 144, plang('#11355e', [['STEAM MOTOR 15.000', .48, .5, 'besar', '#7fe3ff']])],
  ['t13', 640, 144, plang('#fff', [['DEPOT AIR GALON', .4, .5, 'besar', '#1477c9'], ['bening · segar · murah', .83, .2, 'biasa', HT, { tebal: 700 }]], { bingkai: '#1477c9' })],
  ['t14', 640, 144, plang('#2c9a48', [['PANGKALAN GAS 3 KG', .42, .46, 'besar', '#fff'], ['satu KTP satu tabung', .84, .21, 'biasa', K, { tebal: 800 }]])],
  ['t15', 640, 144, plang('#fff', [['TERIMA JAHIT & PERMAK', .5, .4, 'miring', '#8a1b4a']])],
  ['t16', 640, 144, plang('#111', [['MARTABAK BANG JALI', .42, .5, 'besar', '#ffcf3a'], ['manis · telor · spesial', .84, .2, 'biasa', '#fff', { tebal: 700 }]])],
  ['t17', 640, 144, plang('#0f4c5c', [['PRAKTIK BIDAN YANI', .42, .42, 'biasa', '#fff', { tebal: 800 }], ['24 jam, ketuk aja', .8, .24, 'biasa', '#ffe9a8', { tebal: 700 }]])],
  ['pecel', 768, 224, (x, w, h, r) => { x.fillStyle = '#fdfdf6'; x.fillRect(0, 0, w, h); tulis(x, 'PECEL LELE', w / 2, h * .36, h * .5, 'besar', '#e3241c', { garis: '#ffd21a', gt: .12, maks: w * .9 }); tulis(x, 'AYAM · BEBEK · TAHU · TEMPE', w / 2, h * .76, h * .24, 'besar', '#128a3e', { maks: w * .9 }); usang(x, w, h, r, .05); }],
  // ---- spanduk jalan
  ['s0', 768, 112, plang('#ffdf2b', [['NGEBUT BENJOL!', .54, .7, 'besar', M, { garis: '#fff' }]])],
  ['s1', 768, 112, plang('#fff', [['PELAN PELAN, BANYAK ANAK KECIL', .54, .46, 'biasa', M, { tebal: 800 }]], { bingkai: M })],
  ['s2', 768, 112, plang('#d8231f', [['SELAMAT DATANG DI KP. KALISARI', .54, .44, 'biasa', '#fff', { tebal: 800 }]])],
  ['s3', 768, 112, plang('#fff', [['JANGAN BUANG SAMPAH DI SINI, MALU SAMA TETANGGA', .54, .34, 'biasa', H, { tebal: 800 }]], { bingkai: H })],
  ['s4', 768, 112, plang('#1c5fb8', [['KERJA BAKTI MINGGU PAGI · KOPI DISEDIAKAN PAK RT', .54, .32, 'biasa', '#fff', { tebal: 800 }]])],
  ['s5', 768, 112, plang(['#d8231f', '#d8231f', '#fff', '#fff'], [['LOMBA 17-AN', .3, .44, 'besar', '#fff'], ['panjat pinang · balap karung · makan kerupuk', .77, .27, 'biasa', HT, { tebal: 800 }]])],
  ['galian', 512, 160, plang('#ff8a00', [['ADA GALIAN', .32, .42, 'besar', HT], ['maaf, jalan belum dibuka', .76, .24, 'biasa', HT, { tebal: 800 }]], { bingkai: HT })],
  // ---- gapura & plang jalan
  ['masjid', 640, 128, plang('#0d6b45', [['MASJID', .54, .7, 'miring', '#ffe9a8']], { bingkai: '#ffe9a8' })],
  ['kelurahan', 640, 128, plang('#fff', [['KANTOR KELURAHAN', .42, .5, 'biasa', '#1b3f8f', { tebal: 800 }], ['Kecamatan Pasar Rebo', .8, .24, 'biasa', HT, { tebal: 700 }]], { bingkai: '#1b3f8f' })],
  ['puskesmas', 640, 128, plang('#1f9d63', [['PUSKESMAS', .54, .62, 'biasa', '#fff', { tebal: 800 }]], { bingkai: '#fff' })],
  ['takaran', 320, 224, (x, w, h, r) => { x.fillStyle = '#c9a26a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(90,60,25,${r() * .09})`; x.fillRect(0, r() * h, w, 2); } x.fillStyle = '#b08a52'; x.fillRect(0, h * .5 - 3, w, 5); tulis(x, 'TAKARAN PAS', w / 2, 52, 52, 'tulis', '#1f1a14', { maks: 296 }); tulis(x, 'sudah diukur ulang', w / 2, 104, 32, 'tulis', '#1f1a14', { maks: 290 }); tulis(x, 'saksi: MAMANG', w / 2, 166, 46, 'tulis', M, { maks: 290, putar: -.03 }); }],
  ['pembukaan', 512, 144, plang(['#d8231f', '#d8231f', '#1c5fb8'], [['BUKA HARI INI', .36, .4, 'besar', K], ['telur murah 3 hari · parkir gratis', .78, .2, 'biasa', '#fff', { tebal: 800 }]], { usang: .02 })],
  ['duet', 640, 144, plang(['#ffdd2e', '#ffdd2e', '#2c9a48'], [['SIANG MAMANG ANTAR', .3, .32, 'besar', M], ['MALAM CAK HOLIL JAGA', .73, .3, 'besar', '#fff']], { usang: .02 })],
  ['hajatan', 512, 144, plang(['#fff3f6', '#ffd6e2'], [['Selamat Menempuh Hidup Baru', .3, .24, 'miring', '#a8264e'], ['NENG RATNA & KANG DADAN', .68, .26, 'besar', '#a8264e']], { bingkai: '#e0a21a', usang: .01 })],
  ['toserba', 640, 144, plang(['#1c5fb8', '#1c5fb8', '#ffdd2e', '#d8231f'], [['TOSERBA KITA', .42, .5, 'besar', '#fff', { garis: '#0b2f66' }], ['buka 07.00-22.00, senyumnya juga', .85, .18, 'biasa', '#fff', { tebal: 800 }]])],
  ['grosir', 640, 144, plang('#ffe11a', [['GROSIR MAKMUR JAYA', .4, .48, 'besar', M], ['mi · kopi · sabun · harga warung', .82, .22, 'biasa', HT, { tebal: 800 }]])],
  ['tpu', 384, 96, plang('#2c5a3a', [['TPU', .54, .66, 'biasa', '#fff', { tebal: 800 }]], { bingkai: '#fff' })],
  ['halte', 160, 192, (x, w, h) => { x.fillStyle = '#1c5fb8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#fff'; x.lineWidth = 8; x.strokeRect(8, 8, w - 16, h - 16); x.fillStyle = '#fff'; x.beginPath(); x.roundRect(40, 34, 80, 76, 14); x.fill(); x.fillStyle = '#1c5fb8'; x.fillRect(50, 46, 60, 30); x.beginPath(); x.arc(58, 98, 7, 0, TAU); x.arc(102, 98, 7, 0, TAU); x.fill(); tulis(x, 'STOP', w / 2, 148, 40, 'biasa', '#fff', { tebal: 800 }); }],
  ['jaga', 384, 96, plang('#fff', [['PORTAL TUTUP JAM 23.00', .54, .42, 'biasa', M, { tebal: 800 }]], { bingkai: M })],
  // ---- tempelan
  ['sedot', 128, 160, plang('#fff', [['SEDOT', .2, .2, 'besar', HT], ['WC', .5, .3, 'besar', M], ['24 jam', .82, .15, 'biasa', HT, { tebal: 800 }]])],
  ['badut', 128, 160, plang('#ffe11a', [['BADUT', .22, .2, 'besar', M], ['ULTAH', .48, .19, 'besar', B], ['+ sulap', .8, .16, 'biasa', HT, { tebal: 800 }]])],
  ['kos', 192, 128, plang('#fff', [['TERIMA KOS', .32, .26, 'biasa', M, { tebal: 800 }], ['PUTRI / PASUTRI', .72, .19, 'biasa', HT, { tebal: 800 }]])],
  ['dijual', 192, 128, plang('#fff', [['DIJUAL', .34, .36, 'biasa', M, { tebal: 800 }], ['tanpa perantara', .74, .18, 'biasa', HT, { tebal: 800 }]])],
  // ---- kemasan (semua merek karangan)
  ...[['p0', '#e33b2e', 'MI GURIH', 'soto', '#ffe45a'], ['p1', '#f6b51e', 'MI GURIH', 'goreng', '#c4201a'], ['p2', '#5a2d18', 'KOPI', 'LONCENG', '#ffd98a'], ['p3', '#8a3324', 'KOPI SUSU', 'ABAH', '#fff0d0'], ['p4', '#2a8f4e', 'TEH CAP', 'TEKO', '#fff'], ['p5', '#2f6fd0', 'SABUN', 'KINCLONG', '#fff'], ['p6', '#c4338a', 'SAMPO', 'MELATI', '#fff'], ['p7', '#eec41f', 'DETERJEN', 'SABLENG', '#1c3f94'], ['p8', '#1a9ba5', 'BASRENG', 'TEH NENG', '#ffe45a'], ['p9', '#ef6c1a', 'KRES KRES', 'balado', '#fff'], ['p10', '#7b3fb5', 'WAFER', 'ASTAGA', '#ffe45a'], ['p11', '#f3f0e6', 'GULA', '1 KG', '#c4201a'], ['p12', '#23262b', 'KECAP', 'CAP ENTOG', '#ffd21a'], ['p13', '#f0e3c0', 'TEPUNG', 'CAP KIPAS', '#1c5fb8'], ['p14', '#b8d432', 'KERIPIK', 'SINGKONG', '#7d120e'], ['p15', '#e85a8a', 'PERMEN', 'JADUL', '#fff']].map(([k, bg, a, b, c]) => [k, 104, 136, (x, w, h) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.16)'; x.beginPath(); x.ellipse(w * .2, h * .1, w * .8, h * .3, .3, 0, TAU); x.fill(); x.fillStyle = 'rgba(0,0,0,.16)'; x.fillRect(0, 0, w, 7); x.fillRect(0, h - 7, w, 7); tulis(x, a, w / 2, h * .3, 27, 'besar', c, { maks: w * .88 }); tulis(x, b, w / 2, h * .5, 25, 'miring', c, { maks: w * .86 }); x.fillStyle = 'rgba(255,255,255,.88)'; x.beginPath(); x.ellipse(w / 2, h * .76, w * .32, h * .13, 0, 0, TAU); x.fill(); x.fillStyle = bg; x.beginPath(); x.ellipse(w / 2, h * .76, w * .2, h * .07, 0, 0, TAU); x.fill(); }]),
  ['rak', 512, 384, (x, w, h, r) => { x.fillStyle = '#2b211a'; x.fillRect(0, 0, w, h); const W = ['#e33b2e', '#f6b51e', '#2a8f4e', '#2f6fd0', '#c4338a', '#ef6c1a', '#f3f0e6', '#7b3fb5', '#1a9ba5', '#23262b', '#eec41f', '#8a3324']; for (let j = 0; j < 5; j++) { const y = j * 76 + 6; let px = 4; while (px < w - 14) { const bw = r.antara(18, 40), n = r.bulat(1, 4), c = r.pilih(W), bh = r.antara(42, 62); for (let k = 0; k < n && px < w - 10; k++) { x.fillStyle = c; x.fillRect(px, y + 64 - bh, bw - 2, bh); x.fillStyle = 'rgba(255,255,255,.75)'; x.fillRect(px + 3, y + 64 - bh * .62, bw - 8, bh * .2); x.fillStyle = 'rgba(0,0,0,.2)'; x.fillRect(px + bw - 5, y + 64 - bh, 3, bh); px += bw; } } x.fillStyle = '#a8773f'; x.fillRect(0, y + 64, w, 8); x.fillStyle = 'rgba(0,0,0,.4)'; x.fillRect(0, y + 72, w, 5); } }],
  ['botol', 512, 256, (x, w, h, r) => { x.fillStyle = '#e8f2ea'; x.fillRect(0, 0, w, h); const W = ['#c4201a', '#f08a1a', '#2f9d4a', '#7a3a1a', '#d9e8ee', '#2f6fd0', '#f1d23a']; for (let j = 0; j < 3; j++) for (let i = 0; i < 26; i++) { const c = W[Math.floor(i / 3.8 + j * 2) % W.length], px = i * 19.7 + 3, y = j * 85; x.fillStyle = c; x.beginPath(); x.roundRect(px, y + 26, 15, 50, 4); x.fill(); x.fillRect(px + 4, y + 12, 7, 16); x.fillStyle = '#fff'; x.fillRect(px + 1, y + 42, 13, 14); x.fillStyle = 'rgba(255,255,255,.5)'; x.fillRect(px + 2, y + 28, 3, 44); if (!i) { x.fillStyle = '#9fb3a6'; x.fillRect(0, y + 77, w, 8); } } }],
  ['kerupuk', 192, 192, (x, w, h, r) => { x.fillStyle = '#d9a24a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { x.strokeStyle = r() < .5 ? '#fff3d6' : '#f3c98a'; x.lineWidth = 6; x.beginPath(); const a = r() * w, b = r() * h; for (let k = 0; k < 9; k++) x.quadraticCurveTo(a + r.antara(-22, 22), b + r.antara(-22, 22), a + r.antara(-16, 16), b + r.antara(-16, 16)); x.stroke(); } }],
  ['es', 384, 128, plang(['#0aa0d8', '#0461a8'], [['ES KUTUB', .5, .66, 'besar', '#fff', { garis: '#033a6b' }]], { baru: 1 })],
  ['kalender', 128, 160, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = '#3f8f5c'; x.fillRect(6, 6, w - 12, 74); x.fillStyle = '#e8c86a'; x.beginPath(); x.moveTo(6, 80); x.lineTo(50, 34); x.lineTo(80, 64); x.lineTo(98, 46); x.lineTo(122, 80); x.fill(); tulis(x, 'TOKO SUMBER REJEKI', w / 2, 92, 12, 'biasa', M, { tebal: 800, maks: 112 }); for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) { x.fillStyle = i ? '#333' : M; x.fillRect(12 + i * 15.5, 104 + j * 10, 8, 5); } }],
  ['tabung', 160, 96, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); tulis(x, '3 KG', w / 2, 42, 58, 'besar', '#1d7a38'); tulis(x, 'MELON', w / 2, 80, 22, 'biasa', '#1d7a38', { tebal: 800 }); }],
  ['tabung12', 160, 96, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); tulis(x, '12 KG', w / 2, 50, 54, 'besar', '#1c4f9c', { maks: 150 }); }],
  ['galon', 192, 128, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#1477c9'; x.fillRect(0, 0, w, 18); x.fillRect(0, h - 18, w, 18); tulis(x, 'SEGERIN', w / 2, 58, 44, 'miring', '#1477c9', { maks: 180 }); tulis(x, 'air minum · 19 liter', w / 2, 94, 17, 'biasa', '#1477c9', { tebal: 800 }); }],
  ...[['n0', 'B 3 BEK'], ['n1', 'B 4 CET'], ['n2', 'B 1 SA'], ['n3', 'B 05 AN'], ['n4', 'B 6 ADANG'], ['n5', 'B 4 PER'], ['n6', 'B 3 COT'], ['n7', 'B 4 TUK']].map(([k, t]) => [k, 192, 64, (x, w, h) => { x.fillStyle = '#f4f4ee'; x.fillRect(0, 0, w, h); x.strokeStyle = '#17171a'; x.lineWidth = 4; x.strokeRect(5, 5, w - 10, h - 10); tulis(x, t, w / 2, h * .55, 42, 'biasa', '#17171a', { tebal: 800, maks: w * .86 }); }]),
  ['angkot', 512, 96, plang('#fff', [['KALISARI – PS. REBO', .55, .62, 'biasa', '#17171a', { tebal: 800 }]], { usang: .03 })],
  ['nomorangkot', 128, 128, plang('#fff', [['K07', .54, .5, 'biasa', M, { tebal: 800 }]], { bingkai: M, usang: .03 })],
  ['ojol', 128, 128, (x) => { x.fillStyle = '#1b8f3e'; x.fillRect(0, 0, 128, 128); tulis(x, 'OJOL', 64, 66, 44, 'besar', '#fff'); }],
  ['beras', 256, 128, (x, w, h, r) => { x.fillStyle = '#efe9da'; x.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { x.fillStyle = r() < .5 ? '#fff' : '#d8cfb8'; x.fillRect(r() * w, r() * h, 5, 2); } for (let i = 0; i < 4; i++) { x.fillStyle = '#fff'; x.fillRect(i * 64 + 12, 16, 40, 30); tulis(x, ['12', '13', '14', '15'][i], i * 64 + 32, 32, 24, 'biasa', M, { tebal: 800 }); if (i) { x.fillStyle = '#9fb3a6'; x.fillRect(i * 64 - 2, 0, 4, h); } } }],
  ['kas', 192, 256, (x, w, h) => { x.fillStyle = '#f7f1dc'; x.fillRect(0, 0, w, h); x.fillStyle = '#1c3f94'; x.fillRect(0, 0, w, 70); tulis(x, 'BUKU', w / 2, 24, 28, 'biasa', '#fff', { tebal: 800 }); tulis(x, 'KASBON', w / 2, 52, 30, 'biasa', K, { tebal: 800 }); }],
  ['mural', 768, 256, (x, w, h, r) => { x.fillStyle = '#2aa0a8'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd23f'; x.beginPath(); x.arc(150, 130, 78, 0, TAU); x.fill(); x.fillStyle = '#1c6b45'; x.beginPath(); x.moveTo(0, h); x.lineTo(180, 120); x.lineTo(320, 210); x.lineTo(470, 90); x.lineTo(768, 230); x.lineTo(768, h); x.fill(); tulis(x, 'CIJANTUNG', 480, 90, 92, 'besar', '#fff', { garis: '#0b3b40', gt: .14 }); tulis(x, 'guyub · rukun · ngopi', 490, 176, 38, 'miring', '#ffe45a', { garis: '#0b3b40' }); usang(x, w, h, r, .12); }],
];

export function lukisPapan(N = 2048) {
  const T = 3584, c = kanvas(N, Math.round(N * T / 2048)), x = c.getContext('2d'), s = N / 2048; x.fillStyle = '#888'; x.fillRect(0, 0, c.width, c.height); x.scale(s, s);
  const urut = [...DAFTAR].sort((a, b) => b[2] - a[2] || b[1] - a[1]), r = Acak(42); let rak = [], y = 2; // rak sederhana
  for (const [nama, w, h, f] of urut) {
    let q = rak.find(k => k.x + w + 4 <= 2046 && h <= k.h && h > k.h * .6); if (!q) { q = { x: 2, y, h }; y += h + 4; rak.push(q); if (y > T) console.warn('atlas penuh', nama, y); }
    x.save(); x.translate(q.x, q.y); x.beginPath(); x.rect(-1.5, -1.5, w + 3, h + 3); x.clip(); f(x, w, h, r); x.restore();
    const e = 1; KOTAK[nama] = { u0: (q.x + e) / 2048, u1: (q.x + w - e) / 2048, v0: 1 - (q.y + h - e) / T, v1: 1 - (q.y + e) / T, rasio: w / h }; q.x += w + 4;
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.pakai = y / T; return t;
}
// tempel papan bernama ke Rakit (menghadap +z lokal)
export function papan(R, nama, x, y, z, w, h, o = {}) {
  const k = KOTAK[nama]; if (!k) throw new Error('papan? ' + nama); R.w(o.warna || 0xffffff, 0, { nyala: o.nyala || 0, kilap: o.kilap || 0 });
  if (h === undefined || h === null) h = w / k.rasio; R.bidang(x, y, z, w, h, k.u0, k.v0, k.u1, k.v1, o.f); return h;
}
/* Nama jalan: ada ratusan nama asli, jadi dilukis saat petaknya dimuat ke satu kanvas kecil yang dipakai bergantian. */
const NM = { kol: 4, bar: 32, lw: 256, th: 32, c: null, x: null, t: null, isi: new Map(), slot: [], jam: 0 };
export function siapkanNama(k = 1) { const c = NM.c = kanvas(NM.kol * NM.lw * k, NM.bar * NM.th * k); NM.x = c.getContext('2d'); NM.x.scale(k, k); NM.x.fillStyle = '#0e6b3c'; NM.x.fillRect(0, 0, 1024, 1024); const t = NM.t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; NM.slot = Array.from({ length: NM.kol * NM.bar }, (_, i) => ({ i, k: '', pakai: 0, jam: 0 })); return t; }
function slotNama(teks, gaya) { const k = gaya + '|' + teks; let s = NM.isi.get(k); if (!s) { let b = null; for (const q of NM.slot) if (!q.pakai && (!b || q.jam < b.jam)) b = q; if (!b) return null; if (b.k) NM.isi.delete(b.k); b.k = k; NM.isi.set(k, b); s = b; const x = NM.x, px = b.i % NM.kol * NM.lw, py = Math.floor(b.i / NM.kol) * NM.th; x.save(); x.beginPath(); x.rect(px, py, NM.lw, NM.th); x.clip(); x.fillStyle = gaya === 'jalan' ? '#0e6b3c' : '#c9201c'; x.fillRect(px, py, NM.lw, NM.th); x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 1.6; x.strokeRect(px + 2, py + 2, NM.lw - 4, NM.th - 4); tulis(x, gaya === 'jalan' ? teks : teks.replace(/^Gg\./, 'GANG').replace(/^Jl\./, 'JALAN').toUpperCase(), px + NM.lw / 2, py + NM.th * .55, gaya === 'jalan' ? 19 : 20, 'biasa', '#fff', { tebal: 800, maks: NM.lw - 14 }); x.restore(); NM.t.needsUpdate = true; } s.jam = ++NM.jam; return s; }
export const lepasNama = daf => { for (const s of daf) s.pakai = Math.max(0, s.pakai - 1); };
export function papanNama(S, teks, gaya, x, y, z, w, h) { if (!S.n || !teks) return; const s = slotNama(teks, gaya); if (!s) return; if (!S.nama.includes(s)) { S.nama.push(s); s.pakai++; } const e = 1 / 1024, u0 = s.i % NM.kol / NM.kol + e, v1 = 1 - Math.floor(s.i / NM.kol) / NM.bar - e; S.n.w(0xffffff, 0, { nyala: 12 }); S.n.bidang(x, y, z, w, h, u0, v1 - 1 / NM.bar + 2 * e, u0 + 1 / NM.kol - 2 * e, v1); }
export async function muatHuruf() { try { await Promise.all(['400 20px "Titan One"', '400 20px "Carter One"', '400 20px "Patrick Hand"', '500 20px "Plus Jakarta Sans"', '700 20px "Plus Jakarta Sans"', '800 20px "Plus Jakarta Sans"'].map(f => document.fonts.load(f, 'Aag'))); } catch (e) { } }

// awan lembut untuk kubah langit
export function lukisAwan() {
  const W = 512, a = derau(W, 5, 6, 303), d = new Uint8Array(W * W); for (let i = 0; i < d.length; i++) d[i] = jepit((a[i] - .43) * 3.1, 0, 1) * 255;
  const t = new THREE.DataTexture(d, W, W, THREE.RedFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
// bulatan lembut untuk cahaya lampu
export function bulatLembut() { const c = kanvas(64), x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.55)'); g.addColorStop(.6, 'rgba(255,255,255,.14)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); return t; }
