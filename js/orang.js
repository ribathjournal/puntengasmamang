// orang.js — warga kampung: satu geometri berkulit (skinned) per macam orang. Geraknya diputar dari klip (gerak.js); hanya naik motor, melambai, dan tambahan kecil yang dihitung.
import { THREE, Rakit, L, PI, TAU, rgb, gelap, adon, campur, jepit, redam, halus } from './inti.js';
import { bahanDunia } from './bahan.js';
import { Pemutar, punyaKlip } from './gerak.js';

const V3 = THREE.Vector3, Q4 = THREE.Quaternion;
// rangka: [induk, x, y, z] posisi sendi saat berdiri
const T = { pinggul: 0, dada: 1, kepala: 2, laK: 3, lbK: 4, tgK: 5, laN: 6, lbN: 7, tgN: 8, phK: 9, btK: 10, kkK: 11, phN: 12, btN: 13, kkN: 14, mulut: 15, mata: 16 };
const SENDI = [[-1, 0, .86, 0], [0, 0, 1.03, 0], [1, 0, 1.335, .005], [1, .178, 1.268, 0], [3, .222, 1.03, -.01], [4, .245, .805, .01], [1, -.178, 1.268, 0], [6, -.222, 1.03, -.01], [7, -.245, .805, .01], [0, .085, .84, 0], [9, .092, .455, .01], [10, .092, .075, -.005], [0, -.085, .84, 0], [12, -.092, .455, .01], [13, -.092, .075, -.005], [2, 0, 1.412, .13], [2, 0, 1.488, .122]];

// ---------- badan
function cincin(R, daftar, seg = 12, tutup = '') { // daftar: {c:[x,y,z], rx, rz, w, t:[b0,b1,bobot0]|fn, f}
  let P = null; const m = daftar.length;
  daftar.forEach((d, j) => {
    const a = daftar[Math.max(0, j - 1)], b = daftar[Math.min(m - 1, j + 1)], dy = b.c[1] - a.c[1], dr = (b.rx + b.rz - a.rx - a.rz) / 2, lereng = Math.abs(dy) > .001 ? -dr / Math.abs(dy) : 0, arah = Math.sign(dy) || 1, row = [];
    if (d.w) R.c = rgb(d.w); if (d.lap !== undefined) R.lap = d.lap;
    for (let i = 0; i <= seg; i++) { const t = i / seg * TAU, c = Math.cos(t), s = Math.sin(t), tt = typeof d.t === 'function' ? d.t(c, s) : d.t; R.tulang = [tt[0], tt[1] ?? tt[0], tt[2] ?? 1, 1 - (tt[2] ?? 1)]; const bx = d.bentuk ? d.bentuk(c, s) : 1; row.push(R.v(d.c[0] + c * d.rx * bx, d.c[1] + (d.gel ? d.gel(c, s) : 0), d.c[2] + s * d.rz * bx, c / d.rx * .1, jepit(lereng, -2, 2), s / d.rz * .1, i / seg * 1.1, d.c[1], d.f ?? 1)); }
    if (P) for (let i = 0; i < seg; i++) arah > 0 ? R.s4(P[i + 1], P[i], row[i], row[i + 1]) : R.s4(P[i], P[i + 1], row[i + 1], row[i]); P = row;
    if ((j === 0 && tutup.includes('0')) || (j === m - 1 && tutup.includes('1'))) { const up = (j === 0 ? -1 : 1) * (daftar[m - 1].c[1] > daftar[0].c[1] ? 1 : -1), q = R.v(d.c[0], d.c[1] + up * Math.min(d.rx, d.rz) * .35, d.c[2], 0, up, 0, 0, 0, d.f ?? 1); for (let i = 0; i < seg; i++) up > 0 ? R.s3(q, row[i + 1], row[i]) : R.s3(q, row[i], row[i + 1]); }
  });
}
const campurT = (a, b, k) => [a, b, k];

export function buatGeometri(o) {
  const R = new Rakit(4096); R.si = new Uint8Array(4096 * 4); R.sw = new Float32Array(4096 * 4); R.tulang = [0, 0, 1, 0];
  const lb = o.lebar ?? 1, pr = o.perut ?? 0, kulit = o.kulit || '#b57a4e', bj = o.baju, bw = o.bawah, ram = o.rambutWarna || '#1d1713', cewek = o.cewek ? 1 : 0;
  const tul = (...t) => { R.tulang = [t[0], t[1] ?? t[0], t[2] ?? 1, 1 - (t[2] ?? 1)]; };
  // ---- kaki
  for (const s of [1, -1]) {
    const ph = s > 0 ? T.phK : T.phN, bt = s > 0 ? T.btK : T.btN, kk = s > 0 ? T.kkK : T.kkN, panjang = bw.jenis === 'panjang', pendek = bw.jenis === 'pendek', x = s * .087, kr = panjang || pendek ? 1 : .8;
    R.w(kulit); cincin(R, [{ c: [x * kr, .86 - (1 - kr) * .3, 0], rx: .078 * kr, rz: .085 * kr, t: [0, ph, .5], w: kulit }, { c: [x * kr, .74, .004], rx: .076 * kr, rz: .082 * kr, t: [ph] }, { c: [x + s * .003, .55, .008], rx: .056, rz: .062, t: [ph, bt, .85] }, { c: [x + s * .004, .455, .012], rx: .049, rz: .053, t: [ph, bt, .5] }, { c: [x + s * .005, .36, -.004], rx: .05, rz: .056, t: [bt] }, { c: [x + s * .005, .2, -.006], rx: .037, rz: .041, t: [bt] }, { c: [x + s * .005, .085, -.004], rx: .031, rz: .036, t: [bt, kk, .5] }, { c: [x + s * .005, .05, .0], rx: .034, rz: .042, t: [kk] }], 9);
    if (panjang) { R.w(bw.warna, L.plester, { su: 1 }); const L0 = o.boots ? .17 : .09; cincin(R, [{ c: [x, .88, 0], rx: .088, rz: .1, t: [0, ph, .6] }, { c: [x, .74, .004], rx: .086, rz: .093, t: [ph] }, { c: [x, .5, .01], rx: .066, rz: .073, t: [ph, bt, .7] }, { c: [x, .43, .012], rx: .062, rz: .068, t: [ph, bt, .3] }, { c: [x, .25, -.002], rx: .057, rz: .062, t: [bt] }, { c: [x, L0, -.002], rx: o.boots ? .05 : .056, rz: o.boots ? .054 : .064, t: [bt], f: .82 }], 10); }
    if (pendek) { R.w(bw.warna, L.plester, { su: 1 }); cincin(R, [{ c: [x, .88, 0], rx: .09, rz: .102, t: [0, ph, .6] }, { c: [x, .72, .004], rx: .092, rz: .1, t: [ph] }, { c: [x + s * .004, .53, .01], rx: .085, rz: .094, t: [ph, bt, .92], f: .92 }, { c: [x + s * .004, .528, .01], rx: .06, rz: .066, t: [ph], f: .5 }], 10); if (bw.garis) { R.w(bw.garis); for (const q of [0]) { tul(ph); R.kotak(x + s * .088, .54, .005, .012, .33, .03); } } }
    // telapak
    tul(kk); const fx = x + s * .008; if (o.boots) { R.w('#17171a', 0, { kilap: 130 }); cincin(R, [{ c: [fx, .02, .02], rx: .046, rz: .075, t: [kk] }, { c: [fx, .1, -.002], rx: .046, rz: .058, t: [kk] }, { c: [fx, .22, -.004], rx: .055, rz: .062, t: [bt] }], 9); R.bola(fx, .042, .07, .047, .045, .085, 9, 6); R.kotak(fx, 0, .045, .094, .022, .25); }
    else if (o.sepatu) { R.w(o.sepatu, 0, { kilap: 40 }); R.bola(fx, .05, .045, .046, .048, .115, 9, 6); R.w('#f0eee8'); R.kotak(fx, 0, .045, .092, .024, .235); }
    else { R.w(kulit); R.bola(fx, .045, .045, .04, .034, .105, 9, 6); for (let i = 0; i < 4; i++) R.bola(fx - s * .022 + s * i * .015, .035, .142 - i * .006, .011, .013, .016, 5, 4); R.w(o.sandal || '#2f8f5a'); R.kotak(fx, 0, .045, .09, .02, .235, .8); R.w(gelap(o.sandal || '#2f8f5a', .75)); R.pipa([[fx + .038, .024, .01], [fx + .012, .076, .075], [fx - .004 * s, .03, .115]], .008, 4); R.pipa([[fx - .038, .024, .01], [fx - .012, .076, .075], [fx - .004 * s, .03, .115]], .008, 4); }
  }
  if (bw.jenis === 'sarung' || bw.jenis === 'rok') { // kain mengikuti dua paha
    const pj = bw.jenis === 'rok' ? (bw.sampai ?? .3) : .14, tt = (a) => (c) => { const k = jepit(.5 + c * 1.6, 0, 1); return a < .3 ? [0, c > 0 ? T.phK : T.phN, 1 - a] : [T.phK, T.phN, k]; }, tb = (c) => c > 0 ? [T.phK, T.btK, .45] : [T.phN, T.btN, .45];
    R.w(bw.warna, bw.motif ?? L.plester, { su: bw.su ?? 1 }); const C = (y, rx, rz, t, f = 1, w) => ({ c: [0, y, .004], rx, rz, t, f, w }); const kotak = bw.jenis === 'sarung' && !bw.motif;
    cincin(R, [C(.93, .162 + pr * .2, .12 + pr * .4, () => [0]), C(.84, .172, .13 + pr * .2, () => [0]), C(.72, .176, .135, tt(.5)), C(.55, .178, .14, tt(.6), .96), C(.36, .182, .146, tb, .92), C(pj, .19, .155, tb, .84), C(pj - .001, .15, .12, tb, .45)], 16);
    if (kotak) { R.w(gelap(bw.warna, .6)); for (const y of [.7, .55, .4, .25]) cincin(R, [C(y, .185 + (.7 - y) * .015, .147 + (.7 - y) * .02, y > .5 ? tt(.6) : tb), C(y + .02, .185 + (.7 - y) * .015, .147 + (.7 - y) * .02, y > .5 ? tt(.6) : tb)], 16); }
  }
  // ---- badan + baju
  const gamis = bj.jenis === 'gamis' || bj.jenis === 'daster', pg = cewek ? .93 : 1, bw2 = bj.warna, mot = bj.motif ?? L.plester, dd = cewek ? .022 : 0;
  R.w(bw2, mot, { su: bj.su ?? 1 }); const badan = [];
  const B = (y, rx, rz, z, t, f = 1) => badan.push({ c: [0, y, z], rx: rx * pg * (y < 1.25 ? lb : campur(lb, 1, .5)), rz: rz * campur(1, lb, .5), t, f });
  if (gamis) { const tt = (c) => [T.phK, T.phN, jepit(.5 + c * 1.6, 0, 1)], tb = (c) => c > 0 ? [T.phK, T.btK, .4] : [T.phN, T.btN, .4], y0 = bj.sampai ?? (bj.jenis === 'gamis' ? .1 : .34); B(y0 - .001, .15, .12, .004, tb, .45); B(y0, .225, .185, .004, tb, .82); B(.5, .212, .172, .004, tt, .92); B(.7, .195, .152, .004, tt); }
  else B(.795, .15, .11, 0, [0], .5), B(.796, .168, .127 + pr * .3, pr * .1, [0], .85);
  B(.83, .1665, .1255 + pr * .5, pr * .2, [0]); B(.87, .165, .124 + pr * .74, pr * .34, campurT(0, 1, .85)); B(.92, .158, .12 + pr * .92, pr * .47, campurT(0, 1, .6)); B(.98, .155, .1175 + pr * .97, pr * .5, campurT(0, 1, .4)); B(1.05, .157, .117 + pr * .8, pr * .42 + dd * .4, [1]); B(1.1, .1625, .1175 + pr * .55 + dd * .6, pr * .28 + dd * .7, [1]); B(1.15, .168, .118 + pr * .32 + dd, pr * .15 + dd, [1]); B(1.235, .173, .108 + dd * .4, dd * .4, [1]); B(1.288, .15, .088, -.002, [1]); B(1.32, .096, .072, -.004, [1]); B(1.338, .066, .062, 0, [1]);
  cincin(R, badan, 16);
  if (bj.garis) { R.w(bj.garis); for (const y of [.9, 1.0, 1.1, 1.2]) { const k = jepit((y - .8) / .5, 0, 1); cincin(R, [{ c: [0, y, pr * .36 * (1 - k)], rx: .1695 * pg, rz: .1225 + pr * .72 * (1 - k * .8), t: y < .95 ? campurT(0, 1, .6) : [1] }, { c: [0, y + .035, pr * .34 * (1 - k)], rx: .172 * pg, rz: .1225 + pr * .66 * (1 - k * .8), t: y < .95 ? campurT(0, 1, .5) : [1] }], 16); } }
  if (bj.kancing) { tul(1); R.w(gelap(bw2, .7)); R.kotak(0, .98, .118 + pr * .9, .014, .27, .014); R.w('#f3efe4'); for (let i = 0; i < 4; i++) R.bola(.0, 1.0 + i * .075, .13 + pr * (.95 - i * .24), .008, .008, .005, 5, 4); }
  if (o.sabuk) { R.w(o.sabuk, 0, { kilap: 60 }); cincin(R, [{ c: [0, .862, pr * .25], rx: .172, rz: .132 + pr * .5, t: [0] }, { c: [0, .905, pr * .3], rx: .17, rz: .13 + pr * .6, t: [0] }], 16); tul(0); R.w('#d8b24a', 0, { kilap: 200 }); R.kotak(0, .864, .134 + pr * .8, .05, .036, .012); }
  // leher
  R.w(kulit); cincin(R, [{ c: [0, 1.3, .0], rx: .056, rz: .056, t: [1] }, { c: [0, 1.36, .004], rx: .05, rz: .052, t: [1, 2, .4] }, { c: [0, 1.4, .01], rx: .052, rz: .054, t: [2] }], 10);
  // ---- lengan
  for (const s of [1, -1]) {
    const a = s > 0 ? T.laK : T.laN, b = s > 0 ? T.lbK : T.lbN, h = s > 0 ? T.tgK : T.tgN, k = cewek ? .88 : 1, kl = bj.lengan === 'panjang' ? k * .62 : k; /* di bawah lengan panjang kulitnya ditipiskan supaya tidak menembus kain waktu siku ditekuk */
    R.w(kulit); cincin(R, [{ c: [s * .165, 1.275, 0], rx: .05 * kl, rz: .052 * kl, t: [1, a, .4] }, { c: [s * .187, 1.22, 0], rx: .052 * kl, rz: .054 * kl, t: [a] }, { c: [s * .208, 1.12, -.004], rx: .045 * kl, rz: .047 * kl, t: [a] }, { c: [s * .222, 1.035, -.008], rx: .039 * kl, rz: .041 * kl, t: [a, b, .5] }, { c: [s * .23, .97, -.004], rx: .04 * kl, rz: .041 * kl, t: [b] }, { c: [s * .24, .86, .006], rx: .031 * k, rz: .033 * k, t: [b] }, { c: [s * .245, .805, .01], rx: .026 * k, rz: .03 * k, t: [b, h, .5] }], 9);
    const lg = bj.lengan ?? 'pendek'; if (lg !== 'buntung') { R.w(bj.warnaLengan || bw2, mot, { su: bj.su ?? 1 }); const c = [{ c: [s * .108, 1.31, -.002], rx: .034, rz: .056, t: [1] }, { c: [s * .145, 1.298, -.001], rx: .05, rz: .063, t: [1, a, .8] }, { c: [s * .172, 1.27, 0], rx: .058 * k, rz: .063 * k, t: [1, a, .4] }, { c: [s * .19, 1.215, 0], rx: .0585 * k, rz: .0625 * k, t: [a] }]; if (lg === 'pendek') c.push({ c: [s * .209, 1.112, -.004], rx: .06 * k, rz: .064 * k, t: [a], f: .92 }, { c: [s * .209, 1.111, -.004], rx: .046 * k, rz: .048 * k, t: [a], f: .5 }); else c.push({ c: [s * .222, 1.035, -.008], rx: .053 * k, rz: .055 * k, t: [a, b, .5] }, { c: [s * .232, .93, 0], rx: .05 * k, rz: .052 * k, t: [b] }, { c: [s * .243, .825, .008], rx: .042 * k, rz: .045 * k, t: [b], f: .9 }, { c: [s * .243, .824, .008], rx: .028, rz: .03, t: [b], f: .5 }); cincin(R, c, 10); }
    tul(h); R.w(kulit); R.bola(s * .25, .755, .014, .03, .05, .038, 9, 7); R.bola(s * .25, .708, .02, .024, .032, .032, 8, 6); R.pipa([[s * .24, .775, .035], [s * .234, .745, .06], [s * .234, .72, .064]], .0125, 5);
    if (o.ban && s > 0) { R.w(o.ban); cincin(R, [{ c: [s * .208, 1.1, -.004], rx: .06, rz: .062, t: [a] }, { c: [s * .2, 1.17, -.002], rx: .068, rz: .072, t: [a] }], 10); }
    if (o.jam && s > 0) { R.w('#222', 0, { kilap: 120 }); cincin(R, [{ c: [s * .243, .82, .008], rx: .033, rz: .036, t: [b] }, { c: [s * .24, .84, .008], rx: .034, rz: .037, t: [b] }], 9); }
  }
  // ---- kepala
  tul(2); const cy = 1.488, kp = (cw, ch, cd, ex = 0, ez = 0) => { const seg = 18, bar = 13, rows = []; for (let j = 0; j <= bar; j++) { const p = j / bar * PI, sp = Math.sin(p), c = Math.cos(p), row = []; for (let i = 0; i <= seg; i++) { const t = i / seg * TAU, x = sp * Math.cos(t), z = sp * Math.sin(t), rahang = c < 0 ? 1 + c * .2 : 1, pipi = 1 + .05 * Math.exp(-((c + .3) ** 2) * 14) * (z > 0 ? 1 : 0), dg = c < -.3 && z > 0 ? 1.05 : 1; row.push(R.v(x * cw * rahang * pipi + ex, cy + c * ch, z * cd * (c < 0 ? 1 + c * .12 : 1) * dg + ez, x / cw, c / ch, z / cd, i / seg, j / bar, 1 - .16 * jepit(-c - .35, 0, 1))); } rows.push(row); } for (let j = 0; j < bar; j++) for (let i = 0; i < seg; i++) R.s4(rows[j][i], rows[j][i + 1], rows[j + 1][i + 1], rows[j + 1][i]); };
  R.w(kulit, 0, { kilap: 8 }); kp(.117, .147, .126, 0, o.kepala === 'jilbab' ? .02 : .01);
  for (const s of [1, -1]) { R.w(gelap(kulit, .95)); R.bola(s * .117, cy - .012, .0, .016, .034, .024, 7, 6); if (cewek || (o.skala ?? 1) < .9) { R.w(adon(kulit, '#e8705e', .2)); R.simpan().geser(s * .064, cy - .046, .1035).ry(s * .55); R.bola(0, 0, 0, .021, .014, .0062, 8, 5); R.pulih(); } }
  R.w(gelap(kulit, .96)); R.bola(0, cy - .024, .137, .0175 + (o.hidung ?? 0) * .006, .0185, .019, 9, 7); // hidung
  // mata (tulang sendiri supaya bisa berkedip)
  tul(T.mata); for (const s of [1, -1]) { R.simpan().geser(s * .0455, cy + .006, .1235 + (o.kepala === 'jilbab' ? .008 : 0)).ry(s * .32); R.w('#fbfaf6', 0, { kilap: 40 }); R.bola(0, 0, 0, .0205, .0185, .0085, 10, 7); R.w('#1a120e', 0, { kilap: 120 }); R.bola(-s * .002, -.0015, .0036, .0138, .0152, .0076, 10, 7); R.w('#ffffff', 0, { nyala: 40 }); R.bola(.0042, .0042, .0106, .0036, .004, .002, 5, 4); R.w(gelap(kulit, .9)); R.bola(0, .0045, -.0005, .0232, .0195, .0118, 10, 5, { dari: 0, sampai: PI * .43 }); if (cewek) { R.w('#1a120e'); R.pipa([[-.022, .011, .0075], [0, .0145, .0125], [.022, .011, .0075]], .0024, 4, { buka: 1 }); } R.pulih(); }
  tul(2); R.w(o.uban ? '#b9b4ac' : ram); for (const s of [1, -1]) { R.simpan().geser(s * .046, cy + (cewek ? .05 : .055), .124).ry(s * .35).rz(s * (cewek ? -.12 : .02)); R.kotakTumpul(0, 0, 0, .048, cewek ? .007 : .012, .01, .003); R.pulih(); if (cewek) { R.pipa([[s * .064, cy + .03, .117], [s * .076, cy + .04, .108]], .003, 3); } }
  tul(T.mulut); R.w(cewek ? '#a8413f' : '#7d3a30'); { const z = o.kepala === 'jilbab' ? .009 : 0; R.pipa([[-.0285, 1.4175, .1155 + z], [-.015, 1.4115, .1215 + z], [0, 1.4095, .1235 + z], [.015, 1.4115, .1215 + z], [.0285, 1.4175, .1155 + z]], t => .0036 + Math.sin(t * PI) * .0032, 6); }
  tul(2); if (o.kumis) { R.w(o.uban ? '#c9c5bd' : ram); for (const s of [1, -1]) R.pipa([[0, cy - .05, .141], [s * .022, cy - .052, .1375], [s * .044, cy - .066, .121]], t => .0125 * (1 - t * .75) + .001, 6); }
  if (o.jenggot) { R.w(o.uban ? '#d8d4cc' : ram); cincin(R, [{ c: [0, cy - .13, .062], rx: .075, rz: .06, t: [2] }, { c: [0, cy - .165, .07], rx: .055, rz: .05, t: [2] }, { c: [0, cy - .215, .075], rx: .018, rz: .02, t: [2] }], 10, '1'); }
  if (o.kacamata) { R.w('#1c1c1f', 0, { kilap: 120 }); for (const s of [1, -1]) { const q = []; for (let i = 0; i <= 12; i++) { const t = i / 12 * TAU; q.push([s * .046 + Math.cos(t) * .031, cy + .012 + Math.sin(t) * .027, .142 - Math.abs(Math.cos(t) * s - .2) * .008]); } R.pipa(q, .0035, 4, { buka: 1 }); R.pipa([[s * .077, cy + .016, .134], [s * .118, cy + .012, .01]], .0032, 4); } R.pipa([[-.016, cy + .016, .144], [.016, cy + .016, .144]], .0032, 4); }
  // ---- penutup kepala / rambut
  const cap = (cw, ch, cd, akhir, ey = 0, ez = -.008, tipis = 0) => { const seg = 18, bar = 8, rows = []; for (let j = 0; j <= bar; j++) { const row = []; for (let i = 0; i <= seg; i++) { const t = i / seg * TAU, z0 = Math.sin(t), p = j / bar * akhir(z0, Math.cos(t)), sp = Math.sin(p), c = Math.cos(p); row.push(R.v(sp * Math.cos(t) * cw, cy + ey + c * ch, sp * z0 * cd + ez, sp * Math.cos(t), c, sp * z0, i / seg * 2, j / bar, 1 - .2 * j / bar)); } rows.push(row); } for (let j = 0; j < bar; j++) for (let i = 0; i < seg; i++) R.s4(rows[j][i], rows[j][i + 1], rows[j + 1][i + 1], rows[j + 1][i]); };
  const r = o.kepala || 'pendek';
  if (r === 'pendek' || r === 'topi' || r === 'peci' || r === 'cepak' || r === 'helmprovost' || r === 'helm') { R.w(o.uban ? '#a8a39a' : ram, 0, { kilap: 26 }); cap(.1235, r === 'cepak' ? .152 : .158, .134, (z, x) => z > .35 ? (r === 'pendek' ? 1.1 - .07 * Math.sin(x * 7 + .6) : 1.0) : z > -.1 ? 1.36 : 1.98, .004); if (r === 'pendek') { R.bola(.012, cy + .112, .058, .088, .046, .066, 12, 7); R.bola(-.055, cy + .1, .05, .05, .04, .055, 9, 6); } }
  if (r === 'botak') { R.w(o.uban ? '#b9b4ac' : ram); for (const s of [1, -1]) R.bola(s * .1, cy + .01, -.04, .024, .045, .06, 8, 6); R.bola(0, cy - .01, -.105, .085, .05, .03, 9, 6); }
  if (r === 'topi') { R.w(o.topi || '#c8372d'); cap(.13, .168, .142, z => z > 0 ? 1.12 : 1.3, .006, -.006); R.simpan().geser(0, cy + .062, .13).rx(.14); R.bola(0, 0, .045, .085, .011, .085, 12, 5); R.pulih(); R.bola(0, cy + .172, -.006, .012, .008, .012, 6, 4); }
  if (r === 'peci') { R.w(o.topi || '#17171b', 0, { kilap: 22 }); cincin(R, [{ c: [0, cy + .058, -.004], rx: .126, rz: .14, t: [2] }, { c: [0, cy + .162, -.012], rx: .113, rz: .13, t: [2] }], 18, '1'); }
  if (r === 'jilbab') { const w = o.jilbab || '#c96b8a'; R.w(w, L.polos); cap(.15, .178, .158, () => PI * .76, .002, -.036); { const q = []; for (let i = 0; i <= 20; i++) { const t = i / 20 * TAU; q.push([Math.cos(t) * .1015, cy - .012 + Math.sin(t) * .128, .087 - Math.abs(Math.cos(t)) * .024 - Math.max(0, Math.sin(t)) * .02]); } R.pipa(q, .0125, 6, { buka: 1 }); } cincin(R, [{ c: [0, cy - .1, -.014], rx: .127, rz: .13, t: [2] }, { c: [0, cy - .15, -.004], rx: .118, rz: .118, t: [2, 1, .5] }, { c: [0, 1.285, .004], rx: .168, rz: .128, t: [1] }, { c: [0, 1.17, .012], rx: .2, rz: .15, t: [1], f: .96, gel: (c, s) => s > 0 ? -.05 * s : 0 }, { c: [0, 1.168, .012], rx: .16, rz: .11, t: [1], f: .5, gel: (c, s) => s > 0 ? -.05 * s : 0 }], 18); }
  if (r === 'kuncir') { R.w(ram, 0, { kilap: 30 }); cap(.1245, .158, .136, (z) => z > .3 ? .98 : z > -.1 ? 1.4 : 2.05); for (const s of (o.duakuncir ? [1, -1] : [0])) { const x = s * .115; R.w(o.pita || '#e8407a'); R.bola(x, cy + .05, -.13 + Math.abs(s) * .1, .02, .02, .02, 6, 5); R.w(ram, 0, { kilap: 30 }); R.pipa([[x, cy + .05, -.135 + Math.abs(s) * .1], [x * 1.45, cy + .02, -.18 + Math.abs(s) * .1], [x * 1.5, cy - .09, -.185 + Math.abs(s) * .11]], t => .034 * (1 - t * .7), 7); } }
  if (o.poni) { R.w(ram, 0, { kilap: 30 }); R.bola(-.03, cy + .112, .078, .085, .045, .05, 11, 7); R.bola(.062, cy + .102, .07, .055, .045, .05, 9, 6); for (const s of [1, -1]) R.pipa([[s * .112, cy + .075, .045], [s * .127, cy - .015, .048], [s * .121, cy - .1, .04], [s * .108, cy - .155, .034]], t => .027 * (1 - t * .55), 7); }
  if (r === 'gelung') { R.w(o.uban ? '#b9b4ac' : ram, 0, { kilap: 30 }); cap(.1245, .158, .136, (z) => z > .3 ? 1.0 : z > -.1 ? 1.4 : 2.0); R.bola(0, cy + .07, -.15, .055, .05, .045, 9, 7); }
  if (r === 'helmprovost') { R.w('#f6f6f2', 0, { kilap: 150 }); cap(.146, .178, .158, () => PI * .5, .004, -.004); R.w('#1b3f8f'); cincin(R, [{ c: [0, cy + .022, -.004], rx: .1475, rz: .1595, t: [2] }, { c: [0, cy + .05, -.004], rx: .1465, rz: .1585, t: [2] }], 18); R.w('#f6f6f2', 0, { kilap: 150 }); R.simpan().geser(0, cy + .012, .145).rx(.2); R.bola(0, 0, .012, .1, .008, .05, 12, 4); R.pulih(); R.w('#17171a'); R.pipa([[.12, cy, .02], [.07, cy - .13, .07], [0, cy - .155, .085], [-.07, cy - .13, .07], [-.12, cy, .02]], .005, 4); }
  if (r === 'helm') { R.w(o.topi || '#d8372d', 0, { kilap: 190 }); cap(.15, .185, .165, z => z > .2 ? 1.18 : 1.75, .002, -.008); R.w('#17171a'); R.pipa([[.118, cy - .02, .0], [.07, cy - .135, .065], [0, cy - .158, .082], [-.07, cy - .135, .065], [-.118, cy - .02, .0]], .005, 4); }
  if (o.handuk) { // handuk kecil tersampir di leher
    for (const s of [1, -1]) { const K = [[0, 1.36, -.075, .06], [s * .07, 1.352, -.055, .06], [s * .108, 1.33, .0, .058], [s * .1, 1.27, .092, .055], [s * .098, 1.14, .13 + pr * .2, .055], [s * .102, 1.0, .135 + pr * .72, .056]]; let P = null; K.forEach(([x, y, z, w], j) => { const a = K[Math.max(0, j - 1)], b = K[Math.min(5, j + 1)]; tul(1); R.w(j === 5 ? '#c8372d' : o.handuk, L.plester); const nx = s * .35, nz = j < 2 ? -1 : j === 2 ? 0 : 1, ny = j < 4 ? .7 : .1, tx = j < 3 ? 0 : 1, q = [R.v(x - (j < 3 ? 0 : w * .5), y, z - (j < 3 ? w * .5 * (j === 0 ? 0 : 1) : 0), nx, ny, nz, 0, j * .1), R.v(x + (j < 3 ? 0 : w * .5) * 1, y - (j < 3 ? .012 : 0), z + (j < 3 ? w * .5 * (j === 0 ? 0 : 1) : 0), nx, ny, nz, .1, j * .1)]; if (P) { R.s4(P[0], P[1], q[1], q[0]); R.s4(P[1], P[0], q[0], q[1]); } P = q; }); } }
  const g = R.geometri(), ad = g.getAttribute('aData'); for (let i = 0; i < ad.count; i++) if (ad.array[i * 4 + 1] < 22) ad.array[i * 4 + 1] = 22; return g; // sedikit menyala supaya wajah terbaca malam hari
}

/* ---------- Orang hidup */
const _a = new V3(), _b = new V3(), _c = new V3(), _d = new V3(), _q = new Q4(), _q2 = new Q4(), _m = new THREE.Matrix4();
const geoCache = new Map();
export class Orang {
  constructor(preset, nama) {
    this.nama = nama; this.o = preset; const kunci = JSON.stringify(preset); let g = geoCache.get(kunci); if (!g) { g = buatGeometri(preset); geoCache.set(kunci, g); }
    const tl = SENDI.map(s => new THREE.Bone()); SENDI.forEach((s, i) => { const p = s[0] < 0 ? [0, 0, 0] : SENDI[s[0]].slice(1); tl[i].position.set(s[1] - p[0], s[2] - p[1], s[3] - p[2]); tl[i].userData.r = tl[i].position.clone(); if (s[0] >= 0) tl[s[0]].add(tl[i]); });
    const m = this.mesh = new THREE.SkinnedMesh(g, bahanDunia); m.add(tl[0]); m.bind(new THREE.Skeleton(tl)); m.castShadow = true; m.receiveShadow = true; m.boundingSphere = new THREE.Sphere(new V3(0, .9, 0), 1.5);
    this.t = tl; const s = preset.skala ?? 1; m.scale.setScalar(s); tl[2].scale.setScalar(preset.kepalaBesar ?? 1.17);
    this.kedip = Math.random() * 4; this.aksi = 'diam'; this.v = 0; this.bicara = 0; this.hadap = 0; this.tw = Math.random() * 9; this.lihat = null; this.condong = 0; this.toleh = 0; this.gerak = new Pemutar(); this.sekali = null; this.tempo = .9 + Math.random() * .2; const bw = preset.bawah?.jenis, bj = preset.baju?.jenis; this.langkah = preset.langkah || (bw === 'sarung' || bw === 'rok' || bj === 'gamis' || bj === 'daster' ? 'rok' : 'biasa'); this.buka = (preset.perut || 0) * .6 + ((preset.lebar || 1) - 1) * .2;
  }
  get pos() { return this.mesh.position; }
  arah(a) { this.hadap = a; this.mesh.rotation.y = a; return this; }
  taruh(x, z, a) { this.mesh.position.set(x, 0, z); if (a !== undefined) this.arah(a); return this; }
  // dua ruas: bahu-siku-tangan (atau paha-lutut-kaki) menuju titik di ruang induk ruas pertama
  ik(ia, ib, ic, target, kutub) {
    const A = this.t[ia], B = this.t[ib], C = this.t[ic], S = A.position, l1 = B.userData.r.length(), l2 = C.userData.r.length(); _a.copy(target).sub(S); let d = _a.length(); d = jepit(d, Math.abs(l1 - l2) + .01, l1 + l2 - .002); _a.normalize();
    const ca = jepit((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), sa = Math.sqrt(1 - ca * ca); _b.copy(kutub).addScaledVector(_a, -kutub.dot(_a)).normalize(); _c.copy(_a).multiplyScalar(ca).addScaledVector(_b, sa); // arah ruas 1
    _d.copy(B.userData.r).normalize(); A.quaternion.setFromUnitVectors(_d, _c); _b.copy(_a).multiplyScalar(d).addScaledVector(_c, -l1).normalize(); _q.copy(A.quaternion).invert(); _b.applyQuaternion(_q); _d.copy(C.userData.r).normalize(); B.quaternion.setFromUnitVectors(_d, _b);
  }
  // satu gerakan sekali jalan di atas sikap berdiri: bangkit sehabis mengangkat, kaget, dan sejenisnya
  mainkan(klip, cepat = 1) { if (punyaKlip(klip)) { this.sekali = { klip, cepat }; this.gerak.t = 0; this.gerak.nama = '-'; } }
  miring(i, x, y, z) { this.t[i].quaternion.premultiply(_q.setFromEuler(_eu.set(x, y, z))); }
  perbarui(dt) {
    const t = this.t, M = this.gerak, a = this.aksi, sk = this.o.skala ?? 1; this.tw += dt; const tw = this.tw; if (this.bicara > 0) { this.bicara -= dt; this.sisaBicara = .5; } else this.sisaBicara = Math.max(0, (this.sisaBicara || 0) - dt);
    const ngomong = this.sisaBicara > 0, beban = a === 'panggul' || this.memanggul, maju = a === 'jalan' || a === 'lari' || a === 'panggul' || a === 'jinjing'; if (this.sekali && a !== 'diam') this.sekali = null;
    // pilih klip; pergantian klip selalu dilebur supaya badan tidak meloncat
    let kunci, tangga = null; if (this.sekali) kunci = '!' + this.sekali.klip; else if (maju) { tangga = beban ? 'pikul' : a === 'lari' && !this.pemain ? 'lari' : this.langkah; kunci = 'maju ' + tangga; } else if (a === 'endap') { const g = (this.v || 0) > .05; kunci = g ? 'maju endap' : 'endapDiam'; if (g) tangga = 'endap'; } else if (a === 'diam') kunci = ngomong && !beban ? 'ngobrol' : 'diam'; else if (a === 'duduk') kunci = ngomong ? 'dudukNgobrol' : 'duduk'; else kunci = a;
    if (M.pindah(kunci + (beban ? '+' : ''), this.sekali ? .07 : a === 'naik' ? .12 : tangga ? .16 : .26) && !this.sekali) { const k = kunci; if (k === 'kasih') M.t = 0; }
    if (a === 'naik') { for (let i = 0; i < 15; i++) t[i].rotation.set(0, 0, 0); t[0].position.copy(t[0].userData.r); this.naikMotor(); M.ambil(t); }
    else {
      if (this.sekali) { if (M.klip(this.sekali.klip, dt, this.sekali.cepat)) this.sekali = null; } else if (tangga) M.maju(tangga, Math.max(.05, this.v || (a === 'lari' ? 3 : 1.2)), sk, dt); else M.klip(KLIPNYA[kunci] || (punyaKlip(kunci) ? kunci : 'diam'), dt, this.tempo);
      M.pasang(t); this.tempel(a, beban, tw); M.ambil(t);
    }
    M.lebur(dt); M.pasang(t, M.hasil);
    // lapisan kecil di atas klip: napas, tangan di setang, kepala menoleh, bicara, kedip
    const nafas = Math.sin(tw * 1.7) * .5 + .5; t[1].scale.set(1 + nafas * .006, 1, 1 + nafas * .014);
    if (this.tangan) { const [k, n] = this.tangan(this); if (k) this.ik(T.laK, T.lbK, T.tgK, k, _k2.set(.75, -.8, -.45)); if (n) this.ik(T.laN, T.lbN, T.tgN, n, _k2.set(-.75, -.8, -.45)); }
    let tuju = 0; if (this.lihat && a !== 'naik') { _a.copy(this.lihat).sub(this.mesh.position); let d = (Math.atan2(_a.x, _a.z) - this.mesh.rotation.y) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; tuju = Math.abs(d) > 2.3 ? 0 : jepit(d, -1.1, 1.1); } this.toleh += (tuju - this.toleh) * (1 - Math.exp(-7 * dt)); if (Math.abs(this.toleh) > .003) { this.miring(1, 0, this.toleh * .2, 0); this.miring(2, 0, this.toleh * .6, 0); }
    this.kedip -= dt; let km = 1; if (this.kedip < .13) km = .12; if (this.kedip < 0) this.kedip = 2 + Math.random() * 3.6; if (a === 'kantuk' || this.merem) km = .12; t[T.mata].scale.y = km;
    if (this.bicara > 0) { const m = this.mulut ?? Math.abs(Math.sin(tw * 13) * Math.sin(tw * 5.3 + 1)); t[T.mulut].scale.set(1 - m * .25, 1 + m * 2.4, 1); this.miring(2, Math.sin(tw * 6) * .04 + m * .05, Math.sin(tw * 2.1) * .07, Math.sin(tw * 1.3) * .03); } else t[T.mulut].scale.set(1, 1, 1);
    if (a === 'telepon' && !this.hp) { this.hp = new THREE.Mesh(new THREE.BoxGeometry(.012, .13, .066), new THREE.MeshLambertMaterial({ color: '#23272f' })); this.hp.position.set(.031, -.062, .012); t[T.tgN].add(this.hp); } if (this.hp) this.hp.visible = a === 'telepon';
  }
  // bagian yang tidak punya klip jadi, ditempel di atas klip yang paling dekat
  tempel(a, beban, tw) {
    const t = this.t; if (this.buka) { this.miring(T.laK, 0, 0, this.buka); this.miring(T.laN, 0, 0, -this.buka); }
    if (a === 'duduk' || a === 'kantuk' || a === 'pusing') { t[0].position.y += (this.tinggiDuduk ?? .46) - .422; if (a === 'kantuk') { this.miring(1, .1, 0, 0); this.miring(2, .34 + Math.sin(tw * .9) * .08, 0, .18); } if (a === 'pusing') { this.miring(1, .24, 0, 0); this.miring(2, .26 + Math.sin(tw * 1.3) * .03, Math.sin(tw * 1.1) * .12, 0); this.ik(T.laK, T.lbK, T.tgK, _k1.set(.15, .36, .17), _k2.set(1, -.7, .5)); this.ik(T.laN, T.lbN, T.tgN, _k1.set(-.15, .36, .17), _k2.set(-1, -.7, .5)); } }
    else if (a === 'pinggang') { this.ik(T.laK, T.lbK, T.tgK, _k1.set(.165, -.1, .06), _k2.set(1, 0, -.6)); this.ik(T.laN, T.lbN, T.tgN, _k1.set(-.165, -.1, .06), _k2.set(-1, 0, -.6)); }
    else if (a === 'lambai') { const s = Math.sin(tw * 8.5); t[T.laN].rotation.set(-.2, 0, -2.5 + s * .1); t[T.lbN].rotation.set(0, 0, -.3 + Math.sin(tw * 8.5 - .5) * .42); t[T.tgN].rotation.set(0, 0, Math.sin(tw * 8.5 - 1) * .25); this.miring(1, 0, 0, .03 + s * .012); this.miring(2, 0, 0, .07 + s * .02); }
    else if (a === 'hormat') this.ik(T.laN, T.lbN, T.tgN, _k1.set(-.11, .5, .12), _k2.set(-1, .15, .1));
    else if (a === 'pegang') { this.ik(T.laK, T.lbK, T.tgK, _k1.set(.1, .06, .28), _k2.set(.6, -1, -.2)); this.ik(T.laN, T.lbN, T.tgN, _k1.set(-.1, .06, .28), _k2.set(-.6, -1, -.2)); }
    else if (a === 'sapu') { const s = Math.sin(tw * 3.2); this.miring(1, .22, s * .25, 0); this.ik(T.laK, T.lbK, T.tgK, _k1.set(.1 + s * .06, .02, .3), _k2.set(1, -.6, 0)); this.ik(T.laN, T.lbN, T.tgN, _k1.set(-.02 + s * .1, -.14, .32), _k2.set(-1, -.4, 0)); }
    if (beban) { this.miring(1, this.sekali ? 0 : .12, 0, .08); this.miring(2, 0, 0, -.13); this.ik(T.laK, T.lbK, T.tgK, _k1.set(.405, .42, .09), _k2.set(1, -.5, -.2)); }
  }
  naikMotor() { const t = this.t, R0 = t[0]; R0.position.set(0, .835, -.13 + this.condong * .02); R0.rotation.x = -.05; t[1].rotation.x = .2 + this.condong * .12; t[1].rotation.y = this.belok ? this.belok * .1 : 0; t[2].rotation.x = -.14 - this.condong * .1; t[2].rotation.y = (this.belok || 0) * .35;
    this.ik(T.phK, T.btK, T.kkK, _k1.set(.2, -.5, .19), _k2.set(.42, .35, 1)); this.ik(T.phN, T.btN, T.kkN, _k1.set(-.2, -.5, .19), _k2.set(-.42, .35, 1)); t[T.kkK].rotation.x = -.1; t[T.kkN].rotation.x = -.1; if (this.injak) this.ik(T.phK, T.btK, T.kkK, _k1.set(.3, -.755, .1), _k2.set(.5, .2, 1)); }
}
const KLIPNYA = { kantuk: 'duduk', pusing: 'duduk', pinggang: 'diam', lambai: 'diam', hormat: 'diam', pegang: 'diam', sapu: 'diam', panggul: 'diam' }, _eu = new THREE.Euler();
const _k1 = new V3(), _k2 = new V3();
export { T as TULANG };

/* ---------- daftar warga */
const kl = ['#c08a5c', '#b0764a', '#a0683e', '#8c5a38', '#c9986a'];
export const WARGA = {
  mamang: { lebar: 1.12, kulit: '#d99868', perut: .072, kumis: 1, hidung: 1, kepala: 'pendek', baju: { jenis: 'kaos', warna: '#f0b323', lengan: 'pendek' }, bawah: { jenis: 'pendek', warna: '#26406e', garis: '#f3f1ea' }, handuk: '#f6f3ea', sandal: '#2f9a5c' },
  mamangHelm: { lebar: 1.12, kulit: '#d99868', perut: .072, kumis: 1, hidung: 1, kepala: 'helm', topi: '#d8372d', baju: { jenis: 'kaos', warna: '#f0b323', lengan: 'pendek' }, bawah: { jenis: 'pendek', warna: '#26406e', garis: '#f3f1ea' }, handuk: '#f6f3ea', sandal: '#2f9a5c' },
  holil: { kulit: '#c18356', perut: .03, kumis: 1, kepala: 'peci', baju: { jenis: 'kemeja', warna: '#e9eef0', lengan: 'pendek', kancing: 1 }, bawah: { jenis: 'sarung', warna: '#7a2f38' }, jam: 1, sandal: '#5a3a26' },
  sitti: { cewek: 1, kulit: '#db9e73', kepala: 'jilbab', jilbab: '#1f8a6a', baju: { jenis: 'gamis', warna: '#e4a83c', lengan: 'panjang', motif: L.daun, su: 2.4 }, bawah: { jenis: 'x' }, sandal: '#c43b6a' },
  euis: { cewek: 1, kulit: '#dcae80', kepala: 'jilbab', jilbab: '#7a5ac0', baju: { jenis: 'gamis', warna: '#48b0a8', lengan: 'panjang', motif: L.daun, su: 2.4 }, bawah: { jenis: 'x' }, sandal: '#e8b23a' },
  burt: { cewek: 1, lebar: 1.12, kulit: '#e2a77a', perut: .05, kepala: 'jilbab', jilbab: '#e07a9a', baju: { jenis: 'daster', warna: '#8a5cc0', lengan: 'pendek', motif: L.daun, su: 2.6, sampai: .3 }, bawah: { jenis: 'x' }, sandal: '#e8b23a' },
  mpok: { cewek: 1, lebar: 1.16, kulit: '#d69566', perut: .06, kepala: 'gelung', baju: { jenis: 'daster', warna: '#e8603c', lengan: 'pendek', motif: L.daun, su: 2.6, sampai: .32 }, bawah: { jenis: 'x' }, sandal: '#3a7ad0' },
  budanang: { cewek: 1, kulit: '#ecb785', kepala: 'jilbab', jilbab: '#5a7a4a', baju: { jenis: 'gamis', warna: '#7f9a6a', lengan: 'panjang' }, bawah: { jenis: 'x' }, sandal: '#2a2a30' },
  provost: { langkah: 'tegap', kulit: '#ab734d', kepala: 'helmprovost', baju: { jenis: 'kemeja', warna: '#5d6b46', lengan: 'panjang', kancing: 1 }, bawah: { jenis: 'panjang', warna: '#56643f' }, sabuk: '#f4f4ef', ban: '#1b3f8f', boots: 1 },
  prajurit: { langkah: 'tegap', kulit: '#b67b51', kepala: 'cepak', baju: { jenis: 'kaos', warna: '#4d5a3a', lengan: 'pendek' }, bawah: { jenis: 'pendek', warna: '#23262a' }, sepatu: '#f3f3ef' },
  haji: { lebar: 1.06, kulit: '#c78a5f', perut: .06, uban: 1, jenggot: 1, kepala: 'peci', topi: '#f4f4f0', baju: { jenis: 'koko', warna: '#f3f1e8', lengan: 'panjang', kancing: 1 }, bawah: { jenis: 'sarung', warna: '#2f6a54' }, sandal: '#5a3a26' },
  bapak: { lebar: 1.08, kulit: '#c78a5f', perut: .07, kumis: 1, kepala: 'botak', baju: { jenis: 'singlet', warna: '#f2f2ee', lengan: 'buntung' }, bawah: { jenis: 'sarung', warna: '#3a5a9a' }, sandal: '#b03a2a' },
  mas: { kulit: '#d69566', kepala: 'pendek', baju: { jenis: 'kaos', warna: '#2d3f78', lengan: 'pendek', garis: '#e8e4da' }, bawah: { jenis: 'panjang', warna: '#2b2f38' }, sepatu: '#e9e6de' },
  ucok: { kulit: '#b0764d', perut: .04, jenggot: 0, kumis: 1, kepala: 'topi', topi: '#2a5aa8', baju: { jenis: 'kaos', warna: '#6d6f74', lengan: 'pendek' }, bawah: { jenis: 'panjang', warna: '#3a3a40' }, sandal: '#1d1d20' },
  teteh: { cewek: 1, kulit: '#ecb785', kepala: 'kuncir', poni: 1, pita: '#e8b23a', baju: { jenis: 'kaos', warna: '#38b0a0', lengan: 'pendek' }, bawah: { jenis: 'panjang', warna: '#3b4a78' }, sepatu: '#f0eee8' },
  ojol: { kulit: '#c78a5f', kepala: 'helm', topi: '#1b8f3e', baju: { jenis: 'jaket', warna: '#1b8f3e', lengan: 'panjang' }, bawah: { jenis: 'panjang', warna: '#23262c' }, sepatu: '#2a2a2e' },
  udin: { kulit: '#c78a5f', skala: .69, kepalaBesar: 1.24, kepala: 'pendek', baju: { jenis: 'kaos', warna: '#e23c30', lengan: 'pendek' }, bawah: { jenis: 'pendek', warna: '#2f5a9a' }, sandal: '#f0c22e' },
  ipul: { kulit: '#a8714d', skala: .62, kepalaBesar: 1.28, kepala: 'cepak', baju: { jenis: 'singlet', warna: '#f4f4ee', lengan: 'buntung' }, bawah: { jenis: 'pendek', warna: '#b0302a' }, sandal: '#3a8ad0' },
  enjel: { cewek: 1, kulit: '#e2a775', skala: .65, kepalaBesar: 1.27, kepala: 'kuncir', duakuncir: 1, baju: { jenis: 'daster', warna: '#f2c84a', lengan: 'pendek', sampai: .44 }, bawah: { jenis: 'x' }, sandal: '#e8407a' },
  romlah: { cewek: 1, lebar: 1.1, kulit: '#d9a074', perut: .05, kepala: 'jilbab', jilbab: '#2f7fa8', baju: { jenis: 'gamis', warna: '#d8a03a', lengan: 'panjang', motif: L.daun, su: 2.4 }, bawah: { jenis: 'x' }, sandal: '#7a2f38' },
  yati: { cewek: 1, kulit: '#dfae82', kepala: 'kuncir', poni: 1, pita: '#d8231f', baju: { jenis: 'kaos', warna: '#ffd02e', lengan: 'pendek' }, bawah: { jenis: 'panjang', warna: '#3b4a78' }, sepatu: '#f0eee8' },
  rusdi: { langkah: 'tegap', kulit: '#c48a5e', perut: .05, kepala: 'pendek', baju: { jenis: 'kemeja', warna: '#dfe6ee', lengan: 'panjang', kancing: 1 }, bawah: { jenis: 'panjang', warna: '#2b2f38' }, sabuk: '#3a2a1c', sepatu: '#1d1d20' },
  provostmuda: { langkah: 'tegap', kulit: '#c58f62', kepala: 'helmprovost', baju: { jenis: 'kemeja', warna: '#5d6b46', lengan: 'panjang', kancing: 1 }, bawah: { jenis: 'panjang', warna: '#56643f' }, sabuk: '#f4f4ef', ban: '#1b3f8f', boots: 1 },
  sd: { kulit: '#d09161', skala: .72, kepalaBesar: 1.2, kepala: 'topi', topi: '#c9201c', baju: { jenis: 'kemeja', warna: '#f6f6f2', lengan: 'pendek', kancing: 1 }, bawah: { jenis: 'pendek', warna: '#c9201c' }, sepatu: '#1c1c20' },
};
