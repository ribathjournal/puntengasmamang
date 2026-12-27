// properti.js — benda-benda pemeran: tabung gas, galon, motor bebek modifikasi, isi warung, kendaraan.
import { THREE, Rakit, Situs, L, PI, TAU, rgb, gelap, adon, Acak, campur } from './inti.js';
import { papan, KOTAK } from './tekstur.js';
import { bahanDunia, bahanDua, bahanPapan, bahanBening } from './bahan.js';

// ---------- pembantu
export const sisi = (R, kontur, x0, x1, t = 0) => { R.simpan().ry(-PI / 2); R.ekstrusi(kontur, -x1, -x0, t); R.pulih(); }; // kontur [z,y] ditebalkan ke arah x
export function labelLengkung(R, nama, r, y0, h, a0, a1, seg = 8, o) { const k = KOTAK[nama]; R.w(0xffffff, 0, o); let A, B; for (let i = 0; i <= seg; i++) { const t = campur(a0, a1, i / seg), c = Math.sin(t), s = Math.cos(t), u = campur(k.u0, k.u1, i / seg), a = R.v(c * r, y0, s * r, c, 0, s, u, k.v0), b = R.v(c * r, y0 + h, s * r, c, 0, s, u, k.v1); if (i) R.s4(A, a, b, B); A = a; B = b; } }
export function grup(S, { bayang = true, dua } = {}) { // Situs -> THREE.Group
  const g = new THREE.Group(); for (const [R, m] of [[S.b, bahanDunia], [S.r, bahanDunia], [S.p, bahanDua], [S.t, bahanPapan], [S.k, bahanBening]]) { const q = R.geometri(); if (!q) continue; const o = new THREE.Mesh(q, dua && m === bahanDunia ? dua : m); o.castShadow = bayang && m !== bahanBening && m !== bahanPapan; o.receiveShadow = true; if (m === bahanBening) o.renderOrder = 3; g.add(o); } return g;
}
const G = { besi: '#8f9296', karat: '#9a6a48', hitam: '#1d1d20', karet: '#26262a', krom: '#a4a8ad', kayu: '#a87848', kayuTua: '#6d4a2f' };

// ---------- tabung gas & galon (pusat alas di 0,0,0)
export function gas3(S, warna = '#35a94a') {
  const R = S.b; R.w(warna, 0, { kilap: 105 }); const w2 = gelap(warna, .72);
  R.putar([[.1, 0, w2], [.104, .035, w2], [.088, .04, w2], [.112, .062, warna], [.131, .105, warna], [.135, .15, warna], [.135, .2, warna], [.128, .245, warna], [.108, .282, warna], [.074, .304, warna], [.04, .312, w2]], 18);
  R.w('#c8a24a', 0, { kilap: 140 }); R.silinder(0, .31, 0, .02, .018, .05, 8); R.w('#d9d9dc', 0, { kilap: 120 }); R.silinder(0, .355, 0, .026, .026, .014, 8);
  R.w(gelap(warna, .94), 0, { kilap: 80 }); for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + .3; R.putar([[.084, .3], [.09, .345], [.092, .372]], 5, { dari: a, sampai: a + 1.15 }); R.putar([[.09, .372], [.0885, .345], [.0825, .3]], 5, { dari: a, sampai: a + 1.15 }); }
  const c = []; for (let i = 0; i <= 16; i++) { const t = i / 16 * TAU; c.push([Math.cos(t) * .092, .38, Math.sin(t) * .092]); } R.pipa(c, .0085, 5, { buka: 1 });
  labelLengkung(S.t, 'tabung', .1362, .125, .092, -.55, .55, 6, { kilap: 60 }); labelLengkung(S.t, 'tabung', .1362, .125, .092, PI - .55, PI + .55, 6, { kilap: 60 });
}
export function gas12(S, warna = '#2f6fbd') { S.simpan().skala(1.18, 1.62, 1.18); const R = S.b; R.w(warna, 0, { kilap: 110 }); const w2 = gelap(warna, .7); R.putar([[.1, 0, w2], [.104, .02, w2], [.09, .024, w2], [.118, .045, warna], [.134, .075, warna], [.135, .15, warna], [.135, .23, warna], [.126, .262, warna], [.1, .286, warna], [.04, .3, w2]], 18); R.w(gelap(warna, .9), 0, { kilap: 80 }); R.putar([[.082, .285], [.086, .345], [.08, .35], [.076, .29]], 16); R.w('#c8a24a', 0, { kilap: 140 }); R.silinder(0, .3, 0, .018, .018, .035, 8); labelLengkung(S.t, 'tabung12', .1365, .13, .07, -.5, .5, 6); S.pulih(); }
export function galon(S, isi = 1) {
  const R = S.b, K = S.k; // inti air biru + kulit bening berkilap
  if (isi) { R.w('#4aa3dc', 0, { kilap: 30 }); R.putar([[0, .012], [.112, .012], [.118, .03], [.118, .345], [.09, .385], [.0, .39]], 14); }
  K.w('#8fd0f2', 0, { kilap: 235, a: isi ? 120 : 95 }); K.putar([[.0, .001, null, [0, -1]], [.118, .002], [.133, .02], [.135, .07], [.127, .085], [.135, .1], [.135, .17], [.127, .185], [.135, .2], [.135, .3], [.13, .335], [.1, .382], [.05, .412], [.032, .425], [.03, .462]].map(p => p[2] === null ? [p[0], p[1], undefined, p[3]] : p), 20);
  R.w('#e8f3fb', 0, { kilap: 60 }); R.silinder(0, .447, 0, .036, .034, .04, 12); R.w('#1477c9', 0, { kilap: 60 }); R.silinder(0, .447, 0, .0365, .0365, .014, 12);
  labelLengkung(S.t, 'galon', .1372, .206, .088, -.95, .95, 8, { kilap: 40 });
}
const _tpl = {}; // geometri sekali jadi
export function barang(jenis) { if (!_tpl[jenis]) { const S = new Situs(); ({ gas: gas3, gas12, galon })[jenis](S); _tpl[jenis] = grup(S); } return _tpl[jenis].clone(); }

// ---------- roda
export function roda(R, r = .285, w = .045, jari = 18) {
  const ban = []; for (let i = 0; i <= 8; i++) { const t = i / 8 * PI; ban.push([r - w * .85 + Math.sin(t) * w * .85, -Math.cos(t) * w]); }
  R.simpan().rz(PI / 2); R.w(G.karet, 0, { kilap: 14 }); R.putar([[r - w * 1.2, -w * .7], ...ban, [r - w * 1.2, w * .7]], 26);
  R.w(G.krom, 0, { kilap: 190 }); const q = r - w * 1.15; R.putar([[q, w * .72], [q - .012, w * .5], [q - .018, 0], [q - .012, -w * .5], [q, -w * .72]], 26);
  R.w(G.besi, 0, { kilap: 120 }); R.silinder(0, -.05, 0, .03, .03, .1, 10, 1, { bawah: 1 }); R.pulih();
  R.w('#c9ccd0', 0, { kilap: 120 }); for (let i = 0; i < jari; i++) { const t = i / jari * TAU, s = i % 2 ? .02 : -.02, a = t + (i % 4 < 2 ? .22 : -.22); R.pipa([[s, Math.sin(a) * .03, Math.cos(a) * .03], [0, Math.sin(t) * q, Math.cos(t) * q]], .0022, 3, { buka: 1 }); }
}
const busur = (cz, cy, r, a0, a1, n) => { const o = []; for (let i = 0; i <= n; i++) { const a = campur(a0, a1, i / n); o.push([0, cy + Math.sin(a) * r, cz + Math.cos(a) * r]); } return o; };
function spakbor(R, cz, cy, r, a0, a1, w, n = 12) { // kulit melengkung di atas roda
  for (const s of [1, -1]) { let P = null; for (let i = 0; i <= n; i++) { const a = campur(a0, a1, i / n), c = Math.cos(a), k = Math.sin(a), q = []; for (const [x, d, nx] of [[-w, -.035, -1], [-w * .8, .004, -.6], [0, .016, 0], [w * .8, .004, .6], [w, -.035, 1]]) { const rr = r + d - (s < 0 ? .006 : 0); q.push(R.v(x, cy + k * rr, cz + c * rr, nx * s, k * s * (1 - Math.abs(nx) * .5), c * s * (1 - Math.abs(nx) * .5), x, a)); } if (P) for (let j = 0; j < 4; j++) s > 0 ? R.s4(P[j], P[j + 1], q[j + 1], q[j]) : R.s4(P[j + 1], P[j], q[j], q[j + 1]); P = q; } }
}

/* ---------- Motor bebek tua Mamang: depan = +z. Kembalian: {g, badan, setang, rodaD, rodaB, slot[], ...} */
export const SLOT = [[.355, .4, -.42], [-.355, .4, -.42], [.355, .4, -.72], [-.355, .4, -.72], [0, .862, -.5], [0, .862, -.79]];
export function motorMamang({ cat = '#b0362c', cat2 = '#2d62a8', cr = '#2e8c58', kardus = 1 } = {}) {
  const g = new THREE.Group(), S = new Situs(), R = S.b, krem = '#ece4d0';
  const ck = { kilap: 95 };
  // rangka tengah (tulang punggung)
  R.w(cat, L.plester, { kilap: 80, su: .9 }); sisi(R, [[.335, .87], [.27, .86], [.1, .6], [-.05, .55], [-.2, .6], [-.34, .7], [-.42, .69], [-.3, .54], [-.12, .43], [.06, .42], [.2, .5], [.33, .7], [.4, .82]], -.062, .062, .02);
  // tebeng / leg shield: lembar melengkung
  for (const s of [1, -1]) { const baris = [[.33, .905, .085], [.372, .85, .15], [.385, .76, .2], [.365, .63, .235], [.31, .49, .245], [.24, .36, .235], [.2, .29, .2]]; let P = null; R.w(s > 0 ? cat : cat, 0, ck); baris.forEach(([z, y, w], j) => { const q = []; for (let i = 0; i <= 8; i++) { const t = i / 8 * 2 - 1, zz = z - t * t * .075 - (s < 0 ? .012 : 0); R.c = rgb(s > 0 ? (Math.abs(t) < .3 ? krem : cat) : krem); q.push(R.v(t * w, y, zz, t * .8 * s, .25 * s, 1 * s, t, y)); } if (P) for (let i = 0; i < 8; i++) s > 0 ? R.s4(P[i], q[i], q[i + 1], P[i + 1]) : R.s4(P[i + 1], q[i + 1], q[i], P[i]); P = q; }); }
  // tutup samping: kanan merah, kiri biru (copotan motor lain)
  for (const [s, w] of [[-1, cat], [1, cat2]]) { R.w(w, L.plester, { kilap: 85, su: .9 }); sisi(R, [[.02, .66], [-.2, .74], [-.62, .79], [-.82, .8], [-.8, .7], [-.5, .6], [-.26, .5], [-.06, .5]], s > 0 ? .055 : -.125, s > 0 ? .125 : -.055, .022); }
  // jok: tipis, sobek dan dilakban
  R.w('#222226', 0, { kilap: 34 }); sisi(R, [[.03, .7], [.04, .745], [-.02, .785], [-.16, .795], [-.33, .815], [-.38, .81], [-.38, .75], [-.2, .72]], -.12, .12, .03); R.w('#c9b98a', 0, { kilap: 40 }); sisi(R, [[-.1, .797], [-.2, .803], [-.2, .808], [-.1, .802]], -.121, .121);
  // mesin
  R.w('#a7a49c', 0, { kilap: 70 }); R.simpan().geser(0, .3, -.04).rz(PI / 2); R.silinder(0, -.13, 0, .1, .1, .26, 14, 1, { bawah: 1 }); R.silinder(0, -.15, 0, .075, .085, .03, 14, 1, { bawah: 1 }); R.silinder(0, .12, 0, .085, .07, .03, 14); R.pulih();
  R.w('#8c8a84', 0, { kilap: 50 }); for (let i = 0; i < 6; i++) R.kotak(0, .255, .085 + i * .021, .15, .125, .011, .85); R.w('#6f6d68', 0, { kilap: 60 }); R.kotak(0, .27, .13, .11, .095, .13); R.w(G.hitam); R.pipa([[0, .37, .1], [0, .43, .06], [0, .46, -.02]], .018, 6);
  // knalpot kanan
  R.w('#77706a', L.karat, { kilap: 120, su: 3 }); R.pipa([[-.03, .25, .2], [-.05, .18, .18], [-.11, .17, .02], [-.14, .2, -.16], [-.15, .24, -.3]], .016, 7); R.w('#c4c2bd', L.karat, { kilap: 170, su: 2 }); R.pipa([[-.15, .235, -.27], [-.152, .25, -.36], [-.155, .3, -.74], [-.155, .305, -.8]], t => t < .15 ? .026 : t > .93 ? .028 : .042, 10); R.w('#141416'); R.pipa([[-.155, .305, -.8], [-.155, .306, -.815]], .017, 8);
  // lengan ayun, rantai, sok belakang
  R.w('#3c3c40', 0, { kilap: 60 }); for (const x of [.09, -.09]) R.pipa([[x, .33, -.14], [x, .29, -.62]], .017, 6); R.w('#8d9196', L.plester, { kilap: 70 }); sisi(R, [[-.08, .35], [-.1, .385], [-.6, .345], [-.67, .3], [-.62, .25], [-.12, .27]], .098, .122, .008);
  for (const x of [.135, -.135]) { R.w('#c9a227', 0, { kilap: 120 }); const p0 = [x, .3, -.6], p1 = [x, .64, -.5]; for (let i = 0; i < 9; i++) { const t = .22 + i * .072; R.simpan().geser(x, campur(p0[1], p1[1], t), campur(p0[2], p1[2], t)).rx(.28); R.silinder(0, 0, 0, .029, .029, .012, 9, 1, { bawah: 1 }); R.pulih(); } R.w(G.krom, 0, { kilap: 190 }); R.pipa([p0, p1], .012, 6); }
  // spakbor belakang
  R.w(G.hitam, 0, { kilap: 30 }); spakbor(R, -.6, .285, .34, .7, 2.75, .062, 12);
  // pijakan & standar
  R.w('#4b4b50', 0, { kilap: 70 }); R.pipa([[-.27, .275, .02], [.27, .275, .02]], .012, 6); for (const x of [.23, -.23]) { R.w(G.karet); R.pipa([[x - .055, .278, .02], [x + .055, .278, .02]], .02, 7); } R.w('#4b4b50', 0, { kilap: 70 }); R.pipa([[.1, .24, -.2], [.2, .03, -.26], [.24, .02, -.24]], .011, 5);
  // lampu belakang + pelat
  R.w('#d0211c', 0, { kilap: 140, nyala: 200 }); R.kotakTumpul(0, .6, -.965, .15, .07, .05, .015); R.w(G.hitam); R.kotak(0, .43, -.955, .2, .16, .012);
  // --- rak las-lasan
  const rak = () => R.w(cr, L.karat, { kilap: 40, su: 4 }), q = .011; const pipa = (...t) => R.pipa(t, q, 6);
  rak(); for (const z of [-.33, -.95]) { pipa([-.23, .84, z], [.23, .84, z]); } for (const x of [-.23, 0, .23]) pipa([x, .84, -.33], [x, .84, -.95]); pipa([-.23, 1.0, -.97], [.23, 1.0, -.97]); pipa([-.23, .84, -.95], [-.23, 1.0, -.97]); pipa([.23, .84, -.95], [.23, 1.0, -.97]);
  pipa([-.1, .7, -.4], [-.23, .84, -.4]); pipa([.1, .7, -.4], [.23, .84, -.4]); pipa([-.1, .3, -.62], [-.23, .84, -.9]); pipa([.1, .3, -.62], [.23, .84, -.9]);
  for (const s of [1, -1]) { const a = s * .2, b = s * .51; rak(); for (const y of [.385, .56, .72]) { pipa([a, y, -.27], [b, y, -.27], [b, y, -.87], [a, y, -.87]); } for (const z of [-.27, -.57, -.87]) pipa([b, .385, z], [b, .72, z]); for (const z of [-.27, -.87]) pipa([a, .385, z], [a, .84, z]); R.w('#9c7444', L.kayu, { su: 2 }); R.kotak(s * .355, .378, -.57, .29, .018, .58, .8, { bawah: 1 }); }
  R.w('#8a6238', L.kayu, { su: 2 }); R.kotak(0, .846, -.64, .44, .016, .58, .8, { bawah: 1 });
  // karet ban & kresek
  R.w('#17171a', 0, { kilap: 20 }); R.pipa([[-.23, .85, -.86], [-.2, .9, -.95], [.2, .93, -.96], [.23, .85, -.86]], .008, 5); R.w('#e9f0f6', 0, { kilap: 60, ayun: 60 }); R.bola(0, .56, .285, .07, .1, .05, 8, 6);
  // papan kardus di belakang
  S.simpan().geser(0, 1.0, -.99).ry(PI).rx(-.06); papan(S.t, kardus ? 'antargas' : 'promo', 0, -.02, .012, .5, .25); R.w('#b98f57'); R.kotak(0, -.02, 0, .5, .25, .012); S.pulih();
  // pelat belakang menghadap belakang
  S.simpan().geser(0, 0, -.963).ry(PI); papan(S.t, 'n0', 0, .475, 0, .19, .064); S.pulih();
  const badan = grup(S); g.add(badan);

  // --- kelompok setang: poros miring lewat kepala rangka
  const A = new Situs(), Q = A.b; const px = .345, py = .88, miring = -.41; // putar lokal: y = poros kemudi
  const lok = (z, y) => { const dz = z - px, dy = y - py, c = Math.cos(-miring), s = Math.sin(-miring); return [dy * c - dz * s, dz * c + dy * s]; }; // -> [y', z']
  const tt = (x, y, z) => { const [b, c] = lok(z, y); return [x, b, c]; };
  Q.w('#c4c6ca', 0, { kilap: 170 }); for (const x of [.075, -.075]) { Q.pipa([tt(x, .62, .47), tt(x, .285, .62)], .019, 8); Q.w('#55555a', 0, { kilap: 70 }); Q.pipa([tt(x, .44, .55), tt(x, .27, .625)], .026, 8); Q.w('#c4c6ca', 0, { kilap: 170 }); } Q.pipa([tt(-.09, .63, .465), tt(.09, .63, .465)], .022, 6); Q.pipa([tt(0, .62, .47), tt(0, .95, .32)], .024, 8);
  Q.simpan(); { const [b, c] = lok(.62, .285); Q.geser(0, b, c).rx(-miring).geser(0, -.285, -.62); Q.w(cat, 0, ck); spakbor(Q, .62, .285, .335, .12, 2.55, .068, 14); } Q.pulih();
  // batok lampu + setang
  Q.simpan(); { const [b, c] = lok(.4, .97); Q.geser(0, b, c).rx(-miring); Q.simpan().rx(PI / 2).skala(1.38, 1, .86); Q.w(cat, 0, ck); Q.putar([[.0, -.135, krem], [.055, -.128, krem], [.092, -.1, krem], [.1, -.085, krem], [.108, -.08, cat], [.114, -.03, cat], [.108, .03, cat], [.092, .07, cat], [.078, .078, cat]], 20); Q.pulih(); Q.w('#1a1a1d', 0, { kilap: 120 }); Q.bola(0, .052, -.085, .075, .03, .05, 12, 6); // spidometer
    Q.w('#dfe3e6', 0, { kilap: 220 }); Q.simpan().geser(0, -.005, .068).rx(PI / 2); Q.silinder(0, 0, 0, .075, .07, .03, 18); Q.pulih(); Q.w('#fff6d8', 0, { kilap: 230, nyala: 255 }); Q.simpan().geser(0, -.005, .092).rx(PI / 2); Q.silinder(0, 0, 0, .062, .05, .012, 18); Q.pulih();
    Q.w('#ff9a1f', 0, { kilap: 160, nyala: 60 }); for (const x of [.155, -.155]) Q.bola(x, -.01, .03, .028, .022, .024, 8, 6);
    Q.w('#b9bcc0', 0, { kilap: 170 }); Q.pipa([[-.345, .035, -.16], [-.22, .04, -.11], [-.1, .02, -.05], [.1, .02, -.05], [.22, .04, -.11], [.345, .035, -.16]], .0115, 7); Q.w('#1b1b1e', 0, { kilap: 15 }); for (const s of [1, -1]) Q.pipa([[s * .25, .041, -.12], [s * .36, .034, -.166]], .018, 8); Q.w('#c4c6ca', 0, { kilap: 150 }); for (const s of [1, -1]) Q.pipa([[s * .235, .03, -.07], [s * .33, .02, -.115]], .006, 5);
    Q.w('#2a2a2e', 0, { kilap: 60 }); Q.pipa([[.2, .04, -.1], [.23, .2, -.12]], .006, 5); Q.pipa([[-.2, .04, -.1], [-.23, .19, -.12]], .006, 5); Q.w('#15161a', 0, { kilap: 60 }); Q.simpan().geser(.245, .23, -.115).rx(PI / 2 + .1); Q.silinder(0, -.012, 0, .05, .045, .024, 14, 1, { bawah: 1 }); Q.pulih(); Q.kotakTumpul(-.245, .185, -.115, .11, .065, .022, .008);
    Q.w('#9fc3d9', 0, { kilap: 255 }); Q.simpan().geser(.245, .23, -.128).rx(PI / 2 + .1); Q.silinder(0, -.006, 0, .043, .043, .003, 14, 1, { bawah: 1 }); Q.pulih(); } Q.pulih();
  const setang = new THREE.Group(); setang.add(grup(A)); const poros = new THREE.Group(); poros.position.set(0, py, px); poros.rotation.x = miring; poros.add(setang); g.add(poros);
  const gg = new THREE.Group(); { const [b, c] = lok(.4, .97); gg.position.set(0, b, c); gg.rotation.x = -miring; } const genggam = [1, -1].map(s2 => { const o = new THREE.Object3D(); o.position.set(s2 * .305, .062, -.15); gg.add(o); return o; }); setang.add(gg);
  const buatRoda = () => { const W = new Rakit(); roda(W); const m = new THREE.Mesh(W.geometri(), bahanDunia); m.castShadow = true; return m; };
  const rodaD = buatRoda(); { const [b, c] = lok(.62, .285); rodaD.position.set(0, b, c); } setang.add(rodaD); const rodaB = buatRoda(); rodaB.position.set(0, .285, -.6); g.add(rodaB);
  const slot = SLOT.map(p => { const o = new THREE.Group(); o.position.set(...p); badan.add(o); return o; });
  return { g, badan, setang, rodaD, rodaB, slot, genggam, isi: [null, null, null, null, null, null] };
}

/* ---------- kendaraan lain (geometri tunggal; warna putih murni = bisa diberi warna tiap unit) */
const kerucut = (R, pts) => { }; // cadangan
function badanMobil(R, { p, w, h, alas, kap, belakang, kabin, kaca = '#26343c', cat = '#ffffff', tumpul = .09 }) {
  // siluet samping [z,y] untuk badan bawah dan kabin
  R.w(cat, 0, { kilap: 120 }); sisi(R, [[p / 2, alas + .12], [p / 2 - .02, alas + .42], [p / 2 - .12, kap[1]], [kap[0], kap[1] + .06], [belakang[0], belakang[1]], [-p / 2 + .03, belakang[1] - .03], [-p / 2, alas + .4], [-p / 2 + .03, alas + .06], [-p / 2 + .1, alas], [p / 2 - .1, alas]], -w / 2, w / 2, tumpul);
  const [z0, z1, z2, z3] = kabin; const kon = (e) => [[z0 + e * .4, kap[1] + .02], [z1 + e * .2, h - .02 + e * 0], [z1 - .1, h + e], [z2 + .1, h + e], [z2 - e * .2, h - .03], [z3 - e * .4, belakang[1] - .02]];
  R.w(cat, 0, { kilap: 120 }); sisi(R, kon(0), -w / 2 + .075, w / 2 - .075, .07); R.w(kaca, 0, { kilap: 235, nyala: 18 });
  const kc = (a, b) => { const k = [[campur(z0, z1, .1) - .06, campur(kap[1], h, .1)], [campur(z0, z1, .82) - .06, campur(kap[1], h, .82)], [campur(z3, z2, .82) + .06, campur(belakang[1], h, .82)], [campur(z3, z2, .1) + .06, campur(belakang[1], h, .1)]]; return k; }; sisi(R, kc(), -w / 2 + .066, w / 2 - .066, .004);
  // kaca depan & belakang
  for (const [za, ya, zb, yb, arah] of [[campur(z0, z1, .1), campur(kap[1], h, .1), campur(z0, z1, .88), campur(kap[1], h, .88), 1], [campur(z3, z2, .15), campur(belakang[1], h, .15), campur(z3, z2, .85), campur(belakang[1], h, .85), -1]]) { const x = w / 2 - .16, e = .012 * arah; arah > 0 ? R.segi4([-x, ya, za + e], [x, ya, za + e], [x - .04, yb, zb + e], [-x + .04, yb, zb + e]) : R.segi4([x, ya, za + e], [-x, ya, za + e], [-x + .04, yb, zb + e], [x - .04, yb, zb + e]); }
}
function rodaMobil(R, x, z, r = .3) { R.simpan().geser(x, r, z).rz(PI / 2); R.w('#1c1c1f', 0, { kilap: 12 }); R.silinder(0, -.1, 0, r, r, .2, 14, 1, { bawah: 1 }); R.w('#b9bcc0', 0, { kilap: 150 }); R.silinder(0, -.106, 0, r * .56, r * .56, .212, 10, 1, { bawah: 1 }); R.w('#3a3b3f'); R.silinder(0, -.109, 0, r * .2, r * .2, .218, 6, 1, { bawah: 1 }); R.pulih(); }
const lampuMobil = (R, w, p, y, yb = y) => { R.w('#fff4d2', 0, { kilap: 200, nyala: 255 }); for (const s of [1, -1]) R.kotakTumpul(s * (w / 2 - .22), y, p / 2 - .04, .26, .12, .07, .02); R.w('#c9201c', 0, { kilap: 150, nyala: 190 }); for (const s of [1, -1]) R.kotakTumpul(s * (w / 2 - .13), yb, -p / 2 + .03, .14, .2, .06, .02); };
const bemper = (R, w, p, a, c = '#2a2b2f') => { R.w(c, 0, { kilap: 40 }); R.kotakTumpul(0, a, p / 2 - .03, w * .96, .16, .14, .04); R.kotakTumpul(0, a, -p / 2 + .03, w * .96, .16, .14, .04); };
const pelatMobil = (S, p, y, n) => { papan(S.t, n, 0, y, p / 2 + .045, .36, .12); S.simpan().geser(0, y, -p / 2 - .045).ry(PI); papan(S.t, n, 0, 0, 0, .36, .12); S.pulih(); };

export const KENDARAAN = {
  mpv(S) { const R = S.b, p = 4.15, w = 1.66; badanMobil(R, { p, w, h: 1.66, alas: .22, kap: [1.12, .93], belakang: [-1.95, .98], kabin: [1.28, .5, -1.75, -2.02] }); for (const x of [w / 2 - .1, -w / 2 + .1]) for (const z of [1.28, -1.3]) rodaMobil(R, x, z, .3); lampuMobil(R, w, p, .66, .74); bemper(R, w, p, .27); R.w('#1d1f23', 0, { kilap: 40 }); R.kotak(0, .52, p / 2 - .015, .8, .13, .05); pelatMobil(S, p, .34, 'n1'); for (const s of [1, -1]) { R.w('#ffffff', 0, { kilap: 120 }); R.bola(s * (w / 2 + .06), 1.02, .82, .09, .07, .06, 8, 6); } },
  hatch(S) { const R = S.b, p = 3.65, w = 1.62; badanMobil(R, { p, w, h: 1.5, alas: .2, kap: [.95, .86], belakang: [-1.7, .92], kabin: [1.12, .36, -1.35, -1.78] }); for (const x of [w / 2 - .1, -w / 2 + .1]) for (const z of [1.14, -1.14]) rodaMobil(R, x, z, .28); lampuMobil(R, w, p, .6, .7); bemper(R, w, p, .24); pelatMobil(S, p, .3, 'n2'); for (const s of [1, -1]) { R.w('#ffffff', 0, { kilap: 120 }); R.bola(s * (w / 2 + .06), .95, .7, .09, .07, .06, 8, 6); } },
  angkot(S) { // mikrolet: moncong pendek, pintu geser terbuka di kiri (sisi trotoar)
    const R = S.b, p = 3.7, w = 1.55, cat = '#4aa9d8'; R.w(cat, 0, { kilap: 95 }); sisi(R, [[1.85, .34], [1.84, .72], [1.72, .98], [1.3, 1.72], [1.16, 1.8], [-1.72, 1.82], [-1.82, 1.74], [-1.85, .9], [-1.85, .32], [-1.75, .24], [1.75, .24]], -w / 2, w / 2, .07);
    R.w('#f2efe6', 0, { kilap: 80 }); sisi(R, [[1.862, .56], [1.856, .7], [-1.856, .7], [-1.856, .56]], -w / 2 - .006, w / 2 + .006, .004); R.w('#1f2a31', 0, { kilap: 225, nyala: 22 }); sisi(R, [[1.5, 1.05], [1.2, 1.58], [.72, 1.6], [.72, 1.05]], -w / 2 - .008, w / 2 + .008, .004); sisi(R, [[-.72, 1.05], [-.72, 1.6], [-1.68, 1.6], [-1.68, 1.05]], -w / 2 - .008, w / 2 + .008, .004); sisi(R, [[.6, 1.05], [.6, 1.6], [-.6, 1.6], [-.6, 1.05]], -w / 2 - .008, 0, .004);
    R.w('#17181b', 0, { nyala: 26 }); sisi(R, [[.6, .36], [.6, 1.64], [-.62, 1.64], [-.62, .36]], w / 2 - .02, w / 2 + .009, .003); R.w('#c43b2e'); R.kotak(w / 2 - .3, .5, -.95, .5, .1, .5); // lubang pintu
    const x = w / 2 - .12; R.w('#26343c', 0, { kilap: 235, nyala: 18 }); R.segi4([-x, 1.0, 1.735], [x, 1.0, 1.735], [x - .05, 1.62, 1.385], [-x + .05, 1.62, 1.385]); R.segi4([x, 1.1, -1.862], [-x, 1.1, -1.862], [-x, 1.6, -1.852], [x, 1.6, -1.852]);
    for (const a of [w / 2 - .09, -w / 2 + .09]) for (const z of [1.22, -1.18]) rodaMobil(R, a, z, .27); lampuMobil(R, w, p, .74, .8); bemper(R, w, p, .26, '#d9d5c8'); pelatMobil(S, p, .34, 'n6'); papan(S.t, 'angkot', 0, 1.63, 1.4, 1.1, .2, { nyala: 70 }); papan(S.t, 'nomorangkot', .42, .8, 1.83, .2, .2); S.simpan().geser(0, .78, -1.87).ry(PI); papan(S.t, 'nomorangkot', 0, 0, 0, .24, .24); S.pulih();
  },
  pikap(S) { const R = S.b, p = 4.1, w = 1.62; R.w('#ffffff', 0, { kilap: 90 }); sisi(R, [[2.05, .36], [2.04, .74], [1.9, 1.0], [1.45, 1.74], [1.3, 1.8], [.55, 1.8], [.5, .5], [.5, .3], [1.95, .3]], -w / 2, w / 2, .06); R.w('#26343c', 0, { kilap: 235, nyala: 18 }); sisi(R, [[1.66, 1.08], [1.36, 1.62], [.72, 1.62], [.72, 1.08]], -w / 2 - .008, w / 2 + .008, .004); const x = w / 2 - .13; R.segi4([-x, 1.05, 1.89], [x, 1.05, 1.89], [x - .04, 1.66, 1.52], [-x + .04, 1.66, 1.52]); R.w('#5d6066', L.karat, { su: 1 }); R.kotak(0, .5, -.8, w, .09, 2.5); R.w('#ffffff', L.karat, { su: 1, kilap: 40 }); for (const s of [1, -1]) R.kotak(s * (w / 2 - .03), .58, -.8, .06, .36, 2.5); R.kotak(0, .58, -2.02, w, .36, .06); R.w('#c9a36b', L.kayu); for (const [a, b, c] of [[-.4, -.3, .5], [.35, -.35, .55], [-.3, -1.1, .4], [.3, -1.2, .65]]) R.kotak(a, .59, b, .6, c, .6, .8); for (const a of [w / 2 - .1, -w / 2 + .1]) for (const z of [1.35, -1.25]) rodaMobil(R, a, z, .3); lampuMobil(R, w, p, .68, .56); bemper(R, w, p, .3); pelatMobil(S, p, .36, 'n5'); },
  truk(S) { const R = S.b, p = 6.4, w = 2.05; R.w('#ffffff', 0, { kilap: 80 }); sisi(R, [[3.2, .5], [3.2, 1.1], [3.1, 1.4], [2.95, 2.3], [2.85, 2.38], [1.7, 2.38], [1.7, .5]], -w / 2, w / 2, .08); R.w('#26343c', 0, { kilap: 235, nyala: 18 }); const x = w / 2 - .16; R.segi4([-x, 1.42, 3.115], [x, 1.42, 3.115], [x - .04, 2.15, 2.99], [-x + .04, 2.15, 2.99]); sisi(R, [[2.88, 1.42], [2.78, 2.12], [2.0, 2.12], [2.0, 1.42]], -w / 2 - .008, w / 2 + .008, .004); R.w('#3a3b40'); R.kotak(0, .6, -.8, 1.2, .24, 4.7); R.w('#8f8a7c', L.seng, { su: .5 }); R.kotak(0, .86, -.85, w + .1, 1.75, 4.6, .8); R.w('#c94b2a', L.kayu, { su: .8 }); R.kotak(0, .86, -.85, w + .14, .34, 4.64, .9, { tanpa: 'a' }); for (const a of [w / 2 - .15, -w / 2 + .15]) for (const z of [2.25, -1.9]) rodaMobil(R, a, z, .42); lampuMobil(R, w, p, .84, .74); bemper(R, w, p, .45, '#e9c22b'); pelatMobil(S, p, .5, 'n4'); },
};
/* motor umum + penunggang (diam) untuk lalu lintas & parkiran */
export function motorUmum(S, penunggang = 0, jaket = '#ffffff', helm = '#e9e9ea') {
  const R = S.b; const R0 = (z) => { R.simpan().geser(0, .28, z).rz(PI / 2); R.w('#1d1d20'); R.silinder(0, -.045, 0, .28, .28, .09, 12, 1, { bawah: 1 }); R.w('#8d9196', 0, { kilap: 110 }); R.silinder(0, -.048, 0, .17, .17, .096, 8, 1, { bawah: 1 }); R.pulih(); }; R0(.62); R0(-.6);
  R.w('#ffffff', 0, { kilap: 110 }); sisi(R, [[.42, .92], [.3, .92], [.18, .55], [-.05, .5], [-.2, .62], [-.7, .8], [-.84, .8], [-.8, .66], [-.4, .5], [-.12, .36], [.12, .34], [.34, .5], [.44, .72]], -.11, .11, .04); R.bola(0, .98, .37, .15, .1, .13, 10, 7); spakbor(R, .62, .28, .33, .1, 2.3, .07, 7);
  R.w('#1f1f23', 0, { kilap: 30 }); sisi(R, [[.0, .7], [0, .78], [-.3, .82], [-.72, .86], [-.76, .8], [-.3, .74]], -.12, .12, .03); R.w('#6a6a6e', 0, { kilap: 60 }); R.kotak(0, .2, .02, .2, .24, .32, .8); R.pipa([[-.13, .24, .1], [-.15, .26, -.3], [-.15, .34, -.8]], .035, 7); R.pipa([[-.33, 1.02, .24], [0, 1.0, .33], [.33, 1.02, .24]], .013, 5); R.pipa([[.07, .9, .4], [.07, .28, .62]], .02, 5); R.pipa([[-.07, .9, .4], [-.07, .28, .62]], .02, 5);
  R.w('#fff3d0', 0, { kilap: 200, nyala: 255 }); R.bola(0, .97, .485, .075, .055, .03, 8, 6); R.w('#d0211c', 0, { nyala: 200, kilap: 120 }); R.kotak(0, .7, -.86, .14, .07, .05); S.simpan().geser(0, .5, -.885).ry(PI); papan(S.t, 'n3', 0, 0, 0, .19, .064); S.pulih();
  if (penunggang) { const J = jaket, c = '#2c3140', k = '#a87650'; R.w(c); for (const s of [1, -1]) { R.pipa([[s * .09, .86, -.14], [s * .15, .8, .2], [s * .14, .62, .24], [s * .15, .34, .06]], t => campur(.085, .05, t), 7); R.w('#2a2320'); R.kotak(s * .15, .27, .1, .09, .08, .24); R.w(c); } R.w(J, 0); R.pipa([[0, .82, -.16], [0, 1.05, -.15], [0, 1.28, -.09], [0, 1.4, -.05]], t => [.145, .17, .185, .1][Math.round(t * 3)], 10); for (const s of [1, -1]) { R.w(J); R.pipa([[s * .17, 1.33, -.08], [s * .25, 1.13, .02], [s * .28, 1.05, .14]], t => campur(.062, .045, t), 7); R.w(k); R.pipa([[s * .28, 1.05, .14], [s * .3, 1.03, .24]], .036, 6); } R.w(helm, 0, { kilap: 170 }); R.bola(0, 1.6, -.02, .145, .15, .16, 12, 9); R.w('#1a2126', 0, { kilap: 240 }); R.bola(0, 1.585, .045, .118, .075, .115, 12, 6); if (penunggang === 2) { R.w('#1b8f3e', 0, { kilap: 30 }); R.kotak(0, .88, -.62, .46, .42, .42, .85); S.simpan().geser(0, .96, -.832).ry(PI); papan(S.t, 'ojol', 0, 0, 0, .3, .3); S.pulih(); } }
}

/* ---------- perabot kecil */
export function kursiPlastik(R, warna) { R.w(warna, 0, { kilap: 55 }); for (const x of [.19, -.19]) for (const z of [.18, -.18]) R.pipa([[x, 0, z], [x * .82, .43, z * .82]], .02, 5); R.kotakTumpul(0, .42, 0, .42, .035, .4, .015); R.pipa([[.17, .44, -.17], [.19, .84, -.23]], .017, 5); R.pipa([[-.17, .44, -.17], [-.19, .84, -.23]], .017, 5); R.kotakTumpul(0, .6, -.215, .4, .24, .025, .01); }
export function bangku(R, p = 1.5) { R.w(G.kayu, L.kayu, { su: 1.6 }); R.kotak(0, .42, 0, p, .045, .3, .8, { bawah: 1 }); R.w(G.kayuTua, L.kayu); for (const x of [p / 2 - .12, -p / 2 + .12]) { for (const z of [.1, -.1]) R.kotak(x, 0, z, .055, .42, .055); R.kotak(x, .16, 0, .04, .04, .2); } }
export function pot(S, r) { let R = S.r; const D = S.p, q = Acak(r * 1e6 | 0), s = q.antara(.13, .2), w = q.pilih(['#b5603c', '#3b3b40', '#e8e4da', '#8a4a30', '#4a7ab5', '#d8d23a']); R.w(w, 0, { kilap: 20 }); R.silinder(0, 0, 0, s * .72, s, s * 1.35, 9, .7); R.w('#3b2c20'); R.lantai(0, s * 1.33, 0, s * 1.3, s * 1.3); R = D; const y = s * 1.3, H = ['#4f8a3c', '#3f7a45', '#6a9a3a', '#2f6b3a']; const k = q.bulat(0, 4);
  if (k === 0) for (let i = 0; i < 9; i++) { R.w(q.pilih(['#6f9a4a', '#4d7f45', '#9ab05a']), 0, { ayun: 40 }); const a = q() * TAU, b = q.antara(.02, .09), h = q.antara(.3, .62); daunPedang(R, Math.cos(a) * b, y, Math.sin(a) * b, a, h, .045, .12); }
  else if (k === 1) for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + q(), h = q.antara(.18, .4); R.w(q.pilih(H), 0, { ayun: 90 }); daunLebar(R, 0, y, 0, a, h, q.antara(.12, .2), q.antara(.09, .14)); }
  else if (k === 2) { R.w('#6a4a30'); R.pipa([[0, y, 0], [.02, y + .3, .01]], .014, 5); for (let i = 0; i < 4; i++) { R.w(q.pilih(H), L.daun, { ayun: 70 }); R.bola(q.antara(-.1, .1), y + q.antara(.3, .5), q.antara(-.1, .1), .15, .13, .15, 6, 4, { f: c => .75 + c * .3 }); } R.w(q.pilih(['#e0407a', '#f2c12e', '#fff', '#e8502e']), 0, { ayun: 70 }); for (let i = 0; i < 8; i++) { const a = q() * TAU, b = q.antara(.4, 1.3); R.bola(Math.cos(a) * .17 * Math.sin(b), y + .42 + Math.cos(b) * .17, Math.sin(a) * .17 * Math.sin(b), .034, .034, .034, 4, 3); } }
  else if (k === 3) for (let i = 0; i < 16; i++) { const a = q() * TAU, h = q.antara(.25, .5); R.w(q.pilih(['#8fb84a', '#5f9a3f', '#b9c95a']), 0, { ayun: 110 }); daunPedang(R, 0, y, 0, a, h, .028, .3); }
  else { R.w(q.pilih(['#c04a5a', '#7f9a3a', '#e0915a']), 0, { ayun: 90 }); for (let i = 0; i < 11; i++) daunLebar(R, 0, y, 0, i / 11 * TAU, .2 + q() * .14, .15, .12); } }
export function daunPedang(R, x, y, z, a, h, w, tekuk) { const c = Math.cos(a), s = Math.sin(a); let P = null; for (let i = 0; i <= 3; i++) { const t = i / 3, d = tekuk * t * t * 1.6, yy = y + h * (t - t * t * tekuk * .7), ww = w * (1 - t * .92) * (.7 + t); const A = R.v(x + c * d - s * ww, yy, z + s * d + c * ww, -s * .5, .7, c * .5, 0, t, .6 + t * .5), B = R.v(x + c * d + s * ww, yy, z + s * d - c * ww, s * .5, .7, -c * .5, 1, t, .6 + t * .5); if (P) R.s4(P[1], P[0], A, B); P = [A, B]; } }
export function daunLebar(R, x, y, z, a, h, jangkau, lebar) { const c = Math.cos(a), s = Math.sin(a), T = [[0, 0, .05], [.35, .75, .3], [.75, 1, 1], [1.25, .86, .75], [1.6, .55, .04]]; let P = null; T.forEach(([d, k, w], i) => { const r = d * jangkau, yy = y + h * k, ww = lebar * w * .5, f = .65 + i * .1; const q = [R.v(x + c * r - s * ww, yy + ww * .3, z + s * r + c * ww, -s * .4, 1, c * .4, 0, 0, f), R.v(x + c * r, yy, z + s * r, 0, 1, 0, 0, 0, f * .84), R.v(x + c * r + s * ww, yy + ww * .3, z + s * r - c * ww, s * .4, 1, -c * .4, 0, 0, f)]; if (P) for (const j of [0, 1]) R.s4(P[j + 1], P[j], q[j], q[j + 1]); P = q; }); }
export function kucing(R, warna = '#e08a34') { // tidur melingkar
  R.w(warna, 0); R.bola(0, .085, 0, .17, .09, .13, 12, 8); R.bola(.13, .1, .07, .068, .06, .062, 10, 7); R.w('#fff3e0'); R.bola(.175, .088, .1, .03, .022, .026, 7, 5); R.w(gelap(warna, .8)); for (const s of [-1, 1]) R.silinder(.125 + s * .034, .142, .055 + s * .012, .02, .002, .04, 4); const e = []; for (let i = 0; i <= 8; i++) { const t = i / 8; e.push([-.15 + t * .3, .045, .06 + Math.sin(t * PI) * .1]); } R.w(gelap(warna, .86)); R.pipa(e, t => .026 * (1 - t * .3), 6); for (const x of [-.08, -.02, .04]) R.bola(x, .115, 0, .012, .062, .1, 6, 5); }
export function sangkar(R) { R.w('#c89a4a'); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, c = Math.cos(a) * .14, s = Math.sin(a) * .14; R.pipa([[c, 0, s], [c, .26, s], [c * .5, .38, s * .5], [0, .42, 0]], .004, 3, { buka: 1 }); } R.silinder(0, -.015, 0, .15, .15, .02, 12, 1, { bawah: 1 }); R.w('#7a5a2a'); R.pipa([[-.1, .14, 0], [.1, .14, 0]], .006, 4); R.w('#e7c12d'); R.bola(0, .175, 0, .03, .034, .045, 7, 5); R.pipa([[0, .42, 0], [0, .6, 0]], .004, 3); }
export function toples(S, warna, tutup) { S.k.w('#dcecef', 0, { a: 90, kilap: 200 }); S.k.putar([[.075, 0], [.08, .01], [.08, .15], [.066, .175]], 12); const q = Acak(tutup.length * 7 + warna.length + rgb(warna)[0]); for (let i = 0; i < 22; i++) { const a = q() * TAU, r = Math.sqrt(q()) * .058; S.r.w(q.peluang(.7) ? warna : q.pilih(['#ffd23f', '#ff5a7a', '#fff', '#54c06a'])); S.r.kotak(Math.cos(a) * r, .008 + (i / 22) * .11, Math.sin(a) * r, .034, .02, .024); } S.r.w(tutup, 0, { kilap: 50 }); S.r.silinder(0, .17, 0, .07, .07, .028, 12); }
export function lampuBohlam(S, y, panjang = .35, kuat = 1, jari = 5) { S.r.w('#1c1c1e'); S.r.pipa([[0, y + panjang, 0], [0, y + .06, 0]], .005, 4); S.r.w('#e9e6dc'); S.r.silinder(0, y + .03, 0, .02, .018, .05, 7); S.r.w('#fff3cf', 0, { nyala: 255 }); S.r.bola(0, y, 0, .042, .05, .042, 9, 7); S.lampu(0, y, 0, '#ffdca6', kuat, jari); }
export { G, spakbor };
