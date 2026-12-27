// pemain.js — Mamang: jalan kaki, naik motor, muatan yang bisa goyang, dan kamera yang mengikuti.
import { THREE, PI, TAU, jepit, campur, halus, redam, redamSudut, sudutDekat, Rakit, L } from './inti.js';
import * as P from './peta.js';
import { Orang, WARGA, TULANG } from './orang.js';
import { motorMamang, barang } from './properti.js';
import { dorongLalin } from './lalin.js';
import { bahanDunia } from './bahan.js';

const _v = new THREE.Vector3(), _w = new THREE.Vector3(), _e = new THREE.Euler(0, 0, 0, 'YXZ');
export const BERAT = { gas: 8, galon: 19, gas12: 27 };

// modif mesin: motor standar 30 km/jam; semua terpasang 55 km/jam, 60 kalau digeber
export const MESIN = { karbu: 1.2, knalpot: 1.4, gir: 1.4, cdi: 1.2, bore: 1.6 }, kencang = ub => { let v = 0; for (const k in MESIN) if (ub[k]) v += MESIN[k]; return v; };
export const IRIT = .0095; // bensin (persen tangki) per meter: satu tangki penuh kira-kira 14 km
export class Pemain {
  constructor(sc) {
    this.sc = sc; this.kaki = new Orang(WARGA.mamang, 'mamang'); this.supir = new Orang(WARGA.mamangHelm, 'mamang'); this.motor = motorMamang(); this.motor.g.rotation.order = 'YXZ'; sc.add(this.kaki.mesh, this.motor.g); this.motor.g.add(this.supir.mesh); this.supir.mesh.visible = false; this.supir.aksi = 'naik'; this.polos = new Orang(WARGA.mamang, 'mamang'); this.polos.aksi = 'naik'; this.polos.mesh.visible = false; this.motor.g.add(this.polos.mesh); this.tanpaHelm = false;
    this.supir.tangan = (o) => { const d = o.t[TULANG.dada]; d.updateWorldMatrix(true, false); this.motor.genggam.forEach((g, i) => { g.updateWorldMatrix(true, false); g.getWorldPosition(i ? _w : _v); }); d.worldToLocal(_v); d.worldToLocal(_w); return [_v, _w]; }; this.polos.tangan = this.supir.tangan;
    this.mode = 'jalan'; this.x = 0; this.z = 0; this.rot = 0; this.v = 0; this.setir = 0; this.gas = 0; this.miring = 0; this.angguk = 0; this.y = 0; this.vy = 0; this.goyang = 0; this.bensin = 100; this.jarak = 0; this.bawaan = null; this.muatan = []; this.rpm = 0; this.kunci = false; this.jatuhan = []; this.kejadian = {}; this.pos = new THREE.Vector3(); this.injak = 0; this.kebut = 0; this.ubah = {}; this.bocor = 0; this.licin = 0; this.baju = null; // ubah = hasil bengkel, bocor = pengali boros, licin = jalan basah
    this.kam = { yaw: 0, pitch: .24, jarak: 4.6, dx: 0, dy: 0, diam: 9, x: 0, y: 2, z: 0, fov: 58, guncang: 0, tx: 0, ty: 0, tz: 0, ambil: null, siap: 0 };
  }
  // ---------- muatan
  get beban() { return this.muatan.reduce((s, m) => s + BERAT[m.jenis], 0); }
  muat(jenis) { const i = [0, 1, 2, 3, 4, 5].filter(i => !this.muatan.some(m => m.slot === i)); const urut = jenis === 'galon' ? [0, 1, 2, 3, 4, 5] : [4, 5, 2, 3, 0, 1]; const s = urut.find(q => i.includes(q)); if (s === undefined) return false; const o = barang(jenis); o.rotation.y = s * 1.7 + .4; this.motor.slot[s].add(o); this.muatan.push({ jenis, slot: s, o }); return true; }
  turunkan(jenis) { const i = this.muatan.findIndex(m => m.jenis === jenis); if (i < 0) return false; const [m] = this.muatan.splice(i, 1); m.o.removeFromParent(); return true; }
  punya(jenis) { return this.muatan.filter(m => m.jenis === jenis).length; }
  angkat(jenis) { this.lepas(); const o = barang(jenis), d = this.kaki.t[TULANG.dada]; if (jenis === 'galon') { o.position.set(.292, .385, -.27); o.rotation.set(PI / 2, 0, 0); } else { o.position.set(.292, .265, -.01); o.rotation.set(0, .5, -.06); } d.add(o); this.bawaan = { jenis, o }; this.kaki.memanggul = true; }
  lepas() { if (!this.bawaan) return null; const j = this.bawaan.jenis; this.bawaan.o.removeFromParent(); this.bawaan = null; this.kaki.memanggul = false; return j; }
  // ---------- naik turun
  naik() { if (this.mode === 'motor') return; this.mode = 'motor'; this.kaki.mesh.visible = false; this.supir.mesh.visible = true; this.x = this.motor.g.position.x; this.z = this.motor.g.position.z; this.rot = this.motor.g.rotation.y; this.v = 0; this.kejadian.naik?.(); }
  turun(sisi = 1) { if (this.mode !== 'motor') return; this.mode = 'jalan'; this.v = 0; this.supir.mesh.visible = this.polos.mesh.visible = false; this.kaki.mesh.visible = true; const c = Math.cos(this.rot), s = Math.sin(this.rot); let ok = 0;
    // turun ke sisi yang memang bisa dijalani sampai ke jalan, jangan sampai mendarat di balik tembok atau etalase
    for (const [e, f] of [[.85, 0], [-.85, 0], [.85, -.75], [-.85, -.75], [0, -1.4], [0, 1.45], [1.15, .6], [-1.15, .6]]) { const x = this.x + c * e * sisi + s * f, z = this.z - s * e * sisi + c * f; if (this.lega(x, z, .28) && this.bebasKeJalan(x, z)) { this.x = x; this.z = z; ok = 1; break; } }
    if (!ok) { const h = P.dorong(this.x + c * .85 * sisi, this.z - s * .85 * sisi, .3); this.x = h.x; this.z = h.z; this.keluarJepitan(); } this.arahKaki = this.rot; this.kaki.taruh(this.x, this.z, this.rot); this.kejadian.turun?.(); }
  taruhMotor(x, z, rot) { const g = this.motor.g; g.position.set(x, 0, z); g.rotation.set(0, rot, 0); if (this.mode === 'motor') { this.x = x; this.z = z; this.rot = rot; this.v = 0; } }
  taruh(x, z, rot) { this.x = x; this.z = z; this.arahKaki = rot; this.kaki.taruh(x, z, rot); this.kam.yaw = rot; }
  get mpos() { return this.motor.g.position; }

  perbarui(dt, inp) { // inp: {x, y, lari, rem}
    if (this.mode === 'motor') { if (this.jalur) this.ikutJalur(dt); else this.gerakMotor(dt, inp); } else this.gerakKaki(dt, inp);
    this.pos.set(this.x, 0, this.z); this.gerakJatuhan(dt); if (this.mode !== 'motor') { const g = this.motor.g; g.rotation.z = redam(g.rotation.z, .1, 6, dt); g.rotation.x = redam(g.rotation.x, 0, 6, dt); g.position.y = redam(g.position.y, 0, 8, dt); this.motor.setang.rotation.y = redam(this.motor.setang.rotation.y, .45, 4, dt); this.goyang = Math.max(0, this.goyang - 30 * dt); this.rpm = redam(this.rpm, 0, 5, dt); }
  }
  // ---------- terjepit: isi ruang di sekitar kaki; kalau tidak ada jalan menjauh, Mamang memang terkurung
  lega(x, z, r = .27) { if (P.dorong(x, z, r).kena) return false; const g = this.motor.g, a = g.rotation.y, mx = x - g.position.x, mz = z - g.position.z; return !(Math.abs(mx * Math.cos(a) - mz * Math.sin(a)) < .6 && Math.abs(mx * Math.sin(a) + mz * Math.cos(a)) < 1.03); }
  terkurung(x = this.x, z = this.z, jauh = 1.6) { const q = .16, sudah = new Set(['0,0']), antre = [[0, 0]]; while (antre.length) { const [i, j] = antre.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = i + a, v = j + b, k = u + ',' + v; if (sudah.has(k)) continue; sudah.add(k); if (!this.lega(x + u * q, z + v * q)) continue; if (Math.hypot(u, v) * q > jauh) return false; antre.push([u, v]); } } return true; }
  // isi ruang sampai ketemu jalan: 1 = tembus ke jalan, 2 = terlalu luas untuk diperiksa (anggap bebas), 0 = tertutup rapat (halaman berpagar, bagian dalam warung)
  bebasKeJalan(x = this.x, z = this.z) { const q = .24, sudah = new Set([0]), antre = [0, 0]; for (let h = 0; h < antre.length; h += 2) { const i = antre[h], j = antre[h + 1]; if (P.permukaan(x + i * q, z + j * q)) return 1; if (h > 9000) return 2; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = i + a, v = j + b, k = u * 8192 + v; if (sudah.has(k)) continue; sudah.add(k); if (this.lega(x + u * q, z + v * q)) antre.push(u, v); } } return 0; }
  keluarJepitan() {
    for (let r = .4; r < 3.4; r += .2) for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2 + r, x = this.x + Math.sin(a) * r, z = this.z + Math.cos(a) * r; if (this.lega(x, z, .3) && !this.terkurung(x, z) && this.bebasKeJalan(x, z)) { this.x = x; this.z = z; return true; } }
    const q = P.jalanTerdekat(this.x, this.z, 90, j => j.hub); if (q) for (let k = 0; k < 30; k++) for (const e of k ? [1, -1] : [1]) { const w = P.diJalur(q.j, jepit(q.s + e * k * .9, .3, q.j.L - .3)); for (const o of [q.j.hw * .7, -q.j.hw * .7, 0]) { const x = w.x + w.dz * o, z = w.z - w.dx * o; if (this.lega(x, z, .32) && !this.terkurung(x, z)) { this.x = x; this.z = z; return true; } } } return false;
  }
  gerakKaki(dt, inp) {
    const o = this.kaki; let m = Math.min(1, Math.hypot(inp.x, inp.y)); if (this.kunci) m = 0; const bawa = !!this.bawaan, vm = bawa ? 1.75 : inp.lari ? 4.1 : 2.2; this.v = redam(this.v, m * vm, 9, dt);
    if (m > .08) { const a = Math.atan2(inp.x, inp.y), tuju = this.kam.yaw - a; this.arahKaki = redamSudut(this.arahKaki ?? 0, tuju, 11, dt); } const s = Math.sin(this.arahKaki ?? 0), c = Math.cos(this.arahKaki ?? 0); let x = this.x + s * this.v * dt, z = this.z + c * this.v * dt; let h; if (!this.aksiPaksa) { h = P.dorong(x, z, .28); x = h.x; z = h.z; h = dorongLalin(x, z, .32); x = h.x; z = h.z; }
    if (!this.aksiPaksa) { const mx = x - this.mpos.x, mz = z - this.mpos.z, r = this.motor.g.rotation.y, lx = mx * Math.cos(r) - mz * Math.sin(r), lz = mx * Math.sin(r) + mz * Math.cos(r); if (Math.abs(lx) < .62 && Math.abs(lz) < 1.05) { const ex = .62 - Math.abs(lx), ez = 1.05 - Math.abs(lz), qx = ex < ez ? Math.sign(lx || 1) * ex : 0, qz = ex < ez ? 0 : Math.sign(lz || 1) * ez; x += qx * Math.cos(r) + qz * Math.sin(r); z += -qx * Math.sin(r) + qz * Math.cos(r); } }
    const vx = (x - this.x) / Math.max(dt, .001), vz = (z - this.z) / Math.max(dt, .001), nyata = Math.min(this.v, Math.hypot(vx, vz)); this.x = x; this.z = z; this.rot = this.arahKaki ?? 0;
    if (m > .3 && !this.aksiPaksa) { this.dorongT = (this.dorongT || 0) + dt; if (this.dorongT > .7) { if (Math.hypot(this.x - this.dx0, this.z - this.dz0) < .4 && (this.terkurung() || !this.bebasKeJalan()) && this.keluarJepitan()) this.kejadian.lepas?.(); this.dorongT = 0; this.dx0 = this.x; this.dz0 = this.z; } } else { this.dorongT = 0; this.dx0 = this.x; this.dz0 = this.z; }
    if (!this.aksiPaksa) { o.v = nyata; o.aksi = nyata > .25 ? (nyata > 2.9 ? 'lari' : 'jalan') : 'diam'; } else o.aksi = this.aksiPaksa; const p = P.permukaan(x, z); o.mesh.position.set(x, p ? .06 : this.tinggiKaki?.(x, z) ?? .03, z); o.mesh.rotation.y = this.arahKaki ?? 0; o.perbarui(dt);
  }
  gerakMotor(dt, inp) {
    const g = this.motor.g, bb = this.beban, kb = jepit(bb / 110, 0, 1), habis = this.bensin <= 0; let ix = this.kunci ? 0 : inp.x, iy = this.kunci ? 0 : inp.y; const rem = this.kunci || inp.rem;
    this.setir = redam(this.setir, jepit(ix, -1, 1), ix ? 7 : 10, dt); this.gas = redam(this.gas, Math.max(0, iy), 8, dt);
    const jl = P.permukaan(this.x, this.z, null, .5), kasar = !jl; const ub = this.ubah, licin = this.licin * (ub.ban ? .4 : 1); const mod = kencang(ub); let vm = 8.4 + mod + (inp.lari ? 1.4 : 0) - kb * 2; if (kasar) vm *= ub.ban ? .56 : .42; if (jl && jl.jenis === 'gang') vm = Math.min(vm, 7.4 + mod * .4); if (habis) vm = 1.25;
    let a = 0; if (iy > .05) { const A0 = (4.4 + mod * .22) * (1 - kb * .42), vk = A0 / Math.max(.03, (A0 - .35) / vm - .16); /* vk dipilih supaya laju puncak yang terasa memang vm, setelah dikurangi hambatan */ a = (this.v < 0 ? 6 : A0) * iy * (1 - Math.max(0, this.v) / vk); } else if (iy < -.05) a = this.v > .15 ? -8.2 * -iy * (1 - licin * .4) : (this.v > -1.5 ? -2.1 : 0); if (rem) { const k = (ub.rem ? 13.5 : 10) * (1 - licin * .45); a = this.v > .1 ? -k : this.v < -.1 ? k : 0; } a -= this.v * (kasar ? .9 : .16) + Math.sign(this.v) * .35; if (Math.abs(this.v) < .12 && Math.abs(iy) < .05) { this.v = 0; a = 0; } if (this.v > vm) a = Math.min(a, -3.2);
    this.v += a * dt; if (rem && Math.abs(this.v) < .3) this.v = 0;
    const delta = this.setir * campur(.62, .12, jepit(this.v / 12, 0, 1)); let w = -this.v * Math.tan(delta) / 1.22; const wm = 6.4 * (1 - kb * .16) * (1 - licin * .3) / Math.max(1, Math.abs(this.v)); w = jepit(w, -wm, wm); this.rot += w * dt;
    let s = Math.sin(this.rot), c = Math.cos(this.rot); const x0 = this.x, z0 = this.z; this.x += s * this.v * dt; this.z += c * this.v * dt; const penuh = this.muatan.some(m => m.slot < 4) ? .53 : .46;
    // tabrakan dua lingkaran
    let kena = 0, nx = 0, nz = 0, kk = null; const D = [0, 0, 0, 0]; for (const [i, off, r] of [[0, .5, .34], [2, -.42, penuh]]) { let x = this.x + s * off, z = this.z + c * off; const ax = x, az = z; let h = P.dorong(x, z, r, 1); if (h.kena) { kena = 1; nx = h.nx; nz = h.nz; } x = h.x; z = h.z; h = dorongLalin(x, z, r * .82); if (h.kena) { kena = 1; nx = h.nx; nz = h.nz; kk = h.kena; } x = h.x; z = h.z; D[i] = x - ax; D[i + 1] = z - az; }
    this.x += (D[0] + D[2]) * (Math.abs(D[0] + D[1]) > 1e-4 && Math.abs(D[2] + D[3]) > 1e-4 ? .6 : 1); this.z += (D[1] + D[3]) * (Math.abs(D[0] + D[1]) > 1e-4 && Math.abs(D[2] + D[3]) > 1e-4 ? .6 : 1); this.rot += jepit(((D[0] - D[2]) * c - (D[1] - D[3]) * s) * .75, -.08, .08);
    if (kena) { const n = Math.abs(nx * s + nz * c), hantam = Math.abs(this.v) * n; if (hantam > 2.4 && !(this.jeda > 0)) { this.jeda = .7; this.kam.guncang = Math.min(1, hantam * .12); this.goyang += hantam * 7 * (.3 + kb) * (ub.shock ? .6 : 1); this.kejadian.tabrak?.(hantam, kk); } this.v *= 1 - jepit(n * 1.6, 0, 1) * jepit(dt * 22, 0, .9); } this.jeda = Math.max(0, (this.jeda || 0) - dt);
    // polisi tidur
    P.kisiGundukan.dekat(this.x, this.z, 5.5, q => { const dx = this.x - q.x, dz = this.z - q.z; if (dx * dx + dz * dz > 30) return; const l1 = dx * q.dx + dz * q.dz, l0 = (x0 - q.x) * q.dx + (z0 - q.z) * q.dz, sam = Math.abs(dx * q.dz - dz * q.dx); if (l1 * l0 < 0 && sam < q.w / 2 + .3) { const v = Math.abs(this.v); this.vy += jepit(v * .2, .25, 2.3); if (v > 4) { this.goyang += (v - 3.6) * 8.5 * (.25 + kb) * (ub.shock ? .55 : 1); this.kam.guncang = Math.max(this.kam.guncang, (v - 4) * .06); } this.kejadian.gundukan?.(v); } });
    this.vy -= 11 * dt; this.y += this.vy * dt; if (this.y < 0) { this.y = 0; if (this.vy < -1.2) this.kejadian.mendarat?.(-this.vy); this.vy = 0; } if (kasar && Math.abs(this.v) > 1.5) this.goyang += dt * 9 * kb;
    // goyang muatan
    const lat = Math.abs(w * this.v); this.goyang += (Math.max(0, lat - 4.2 + licin) * dt * 13 * kb + (a < -6 && this.v > 4 ? dt * 26 * kb : 0)) * (ub.shock ? .65 : 1); this.goyang = Math.max(0, this.goyang - dt * 15); if (this.goyang > 100 && this.muatan.length) { this.goyang = 38; this.jatuhkan(); }
    this.bensin = Math.max(0, this.bensin - Math.abs(this.v) * dt * IRIT * (1 + this.bocor) * (ub.karbu ? .78 : 1) / (ub.tangki ? 1.6 : 1)); this.jarak += Math.abs(this.v) * dt;
    this.tampilMotor(dt, w, a, jl, habis);
  }
  tampilMotor(dt, w, a, jl, habis) {
    const g = this.motor.g;
    // tampilan
    const mir = Math.atan(-w * this.v / 9.8) * .95 + Math.sin(performance.now() * .011) * this.goyang * .0007; this.miring = redam(this.miring, mir, 8, dt); this.angguk = redam(this.angguk, jepit(-a * .012, -.07, .07) + (this.y > .02 ? -.05 : 0), 7, dt);
    g.position.set(this.x, this.y + (jl ? .05 : .01), this.z); g.rotation.set(this.angguk, this.rot, this.miring); this.motor.setang.rotation.y = redam(this.motor.setang.rotation.y, -this.setir * campur(.55, .1, jepit(Math.abs(this.v) / 9, 0, 1)), 12, dt); const pt = this.v * dt / .285; this.motor.rodaB.rotation.x += pt; this.motor.rodaD.rotation.x += pt; for (const m of this.muatan) m.o.rotation.z = Math.sin(performance.now() * .013 + m.slot) * this.goyang * .0011; 
    const S = this.tanpaHelm ? this.polos : this.supir; this.supir.mesh.visible = !this.tanpaHelm; this.polos.mesh.visible = !!this.tanpaHelm; S.condong = redam(S.condong, jepit(this.v / 12, 0, 1), 3, dt); S.belok = -this.setir * .8; S.injak = Math.abs(this.v) < .35; S.perbarui(dt); this.rpm = redam(this.rpm, habis ? 0 : .16 + Math.abs(this.v) / 14 * .62 + this.gas * .28, 6, dt); this.kebut = Math.abs(this.v) * 3.6;
  }
  // ---------- adegan: motor berjalan sendiri mengikuti garis {t: titik berjarak q meter}
  mulaiJalur(g, d, akhir, laju) { this.jalur = { t: g.t, q: g.q, d, L: Math.min(akhir, g.L), laju, o: .7 }; const [x, z] = this.diGaris(d), [x2, z2] = this.diGaris(d + 3); this.rot = Math.atan2(x2 - x, z2 - z); this.y = this.vy = 0; this.ikutJalur(.001); }
  selesaiJalur() { this.jalur = null; this.setir = 0; }
  diGaris(d) { const J = this.jalur, i = jepit(Math.floor(d / J.q), 0, J.t.length - 2), f = jepit(d / J.q - i, 0, 1), a = J.t[i], b = J.t[i + 1]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; }
  ikutJalur(dt) { const J = this.jalur, v0 = this.v, r0 = this.rot, sisa = J.L - J.d; this.v = sisa < .1 ? 0 : redam(this.v, Math.min(J.laju, .6 + sisa * .8), 3, dt); J.d = Math.min(J.L, J.d + this.v * dt); const [x, z] = this.diGaris(J.d), [x2, z2] = this.diGaris(J.d + 3.2); if (Math.hypot(x2 - x, z2 - z) > .4) this.rot = redamSudut(this.rot, Math.atan2(x2 - x, z2 - z), 5, dt); const jl = P.permukaan(x, z, null, .5); J.o = redam(J.o, jepit((jl?.hw ?? 1) * .42, .3, 1.15), 1.5, dt); this.x = x + Math.cos(this.rot) * J.o; this.z = z - Math.sin(this.rot) * J.o; const w = Math.atan2(Math.sin(this.rot - r0), Math.cos(this.rot - r0)) / Math.max(dt, .001); this.setir = redam(this.setir, jepit(-w * .5, -1, 1), 7, dt); this.gas = redam(this.gas, .35, 4, dt); this.tampilMotor(dt, w, (this.v - v0) / Math.max(dt, .001), jl, false); }
  jatuhkan() { const i = this.muatan.length - 1, [m] = this.muatan.splice(i, 1); m.o.getWorldPosition(_v); m.o.removeFromParent(); const o = barang(m.jenis); o.position.copy(_v); this.sc.add(o); const s = Math.sin(this.rot), c = Math.cos(this.rot), e = m.slot % 2 ? -1 : 1; this.jatuhan.push({ jenis: m.jenis, o, vx: s * this.v * .5 + c * e * 1.4, vz: c * this.v * .5 - s * e * 1.4, vy: 1.6, w: 5 * e, diam: 0 }); this.kejadian.jatuh?.(m.jenis); }
  gerakJatuhan(dt) { for (const j of this.jatuhan) { if (j.diam) continue; j.vy -= 9.8 * dt; const p = j.o.position; p.x += j.vx * dt; p.z += j.vz * dt; p.y += j.vy * dt; j.o.rotation.z += j.w * dt; if (p.y < .14) { p.y = .14; if (j.vy < -1.5) { this.kejadian.pentok?.(j, -j.vy); j.vy *= -.32; j.vx *= .6; j.vz *= .6; j.w *= .5; } else { j.vy = 0; j.vx *= 1 - dt * 3; j.vz *= 1 - dt * 3; j.w *= 1 - dt * 5; if (Math.hypot(j.vx, j.vz) < .15) { j.diam = 1; j.o.rotation.z = PI / 2; j.o.position.y = .14; } } } const h = P.dorong(p.x, p.z, .16); p.x = h.x; p.z = h.z; } }

  // ---------- ganti baju (jas hujan) dan cat motor
  gantiBaju(jenis) { if (this.baju === jenis) return; this.baju = jenis; const jas = jenis === 'jas' ? { baju: { jenis: 'jaket', warna: '#2f74d6', lengan: 'panjang' }, bawah: { jenis: 'panjang', warna: '#2b66bd' }, handuk: undefined } : {}, lama = [this.kaki, this.supir, this.polos], j = this.bawaan?.jenis; if (j) this.lepas(); const baru = [WARGA.mamang, WARGA.mamangHelm, WARGA.mamang].map((w, i) => { const o = new Orang({ ...w, ...jas }, 'mamang'), l = lama[i]; o.mesh.position.copy(l.mesh.position); o.mesh.rotation.copy(l.mesh.rotation); o.mesh.visible = l.mesh.visible; o.aksi = l.aksi; o.tangan = l.tangan; o.tinggiDuduk = l.tinggiDuduk; o.condong = l.condong; l.mesh.parent.add(o.mesh); l.mesh.removeFromParent(); return o; }); [this.kaki, this.supir, this.polos] = baru; if (j) this.angkat(j); }
  gantiCat(cat) { const l = this.motor, b = motorMamang(cat); b.g.rotation.order = 'YXZ'; b.g.position.copy(l.g.position); b.g.rotation.copy(l.g.rotation); for (const m of this.muatan) b.slot[m.slot].add(m.o); b.g.add(this.supir.mesh, this.polos.mesh); this.sc.add(b.g); this.sc.remove(l.g); this.motor = b; this.cat = cat; }
  // ---------- kamera
  putarKamera(dx, dy) { const k = this.kam; k.yaw -= dx; k.pitch = jepit(k.pitch + dy, -.12, 1.15); k.diam = 0; }
  kamera(dt, cam, potret) {
    const k = this.kam; k.diam += dt; if (k.ambil) { const [a, b, f] = k.ambil(k.tA += dt); const t = 1 - Math.exp(-(k.cepat ?? 3) * dt), q = k.langsung ? 1 : t; k.x = campur(k.x, a[0], q); k.y = campur(k.y, a[1], q); k.z = campur(k.z, a[2], q); k.tx = campur(k.tx, b[0], q); k.ty = campur(k.ty, b[1], q); k.tz = campur(k.tz, b[2], q); k.fov = campur(k.fov, f || 50, q); k.langsung = false; k.kembali = 1; }
    else {
      const mt = this.mode === 'motor', v = Math.abs(this.v); let jarak, tinggi, tuju; if (mt) { if (k.diam > .9 && v > .8) k.yaw = redamSudut(k.yaw, this.rot + (this.v < -.3 ? 0 : 0), 2.4 + v * .12, dt); k.pitch = k.diam > 1.4 && v > 1 ? redam(k.pitch, .2, 1.6, dt) : k.pitch; jarak = 4.5 + v * .13; tinggi = 1.28; } else { if (k.diam > 2.2 && this.v > 1) k.yaw = redamSudut(k.yaw, this.arahKaki, .85, dt); jarak = 3.7; tinggi = 1.32; } if (potret) jarak *= 1.22;
      const cy = Math.cos(k.pitch), sy = Math.sin(k.pitch), fx = Math.sin(k.yaw) * cy, fz = Math.cos(k.yaw) * cy; const px = this.x, pz = this.z, py = tinggi + (mt ? this.y * .4 : 0); let d = P.sinar(px, py, pz, -fx, sy, -fz, jarak); d = Math.max(.9, d - .22); k.jarak = d < k.jarak ? redam(k.jarak, d, 16, dt) : redam(k.jarak, d, 3, dt); d = k.jarak; const naik = halus(3, 1.1, d) * .5; const X = px - fx * d, Y = Math.max(.35, py + sy * d + naik), Z = pz - fz * d, dp = mt ? jepit(v * .16, 0, 1.6) : 0, TX = px + Math.sin(this.rot) * dp, TY = py + (mt ? .12 : .1), TZ = pz + Math.cos(this.rot) * dp; const q = k.kembali > 0 ? 1 - Math.exp(-5 * dt) : 1; if (k.kembali > 0) k.kembali -= dt * .9; k.x = campur(k.x, X, q); k.y = campur(k.y, Y, q); k.z = campur(k.z, Z, q); k.tx = campur(k.tx, TX, q); k.ty = campur(k.ty, TY, q); k.tz = campur(k.tz, TZ, q); k.fov = redam(k.fov, (mt ? 56 + v * 1.0 : 55) + (potret ? 12 : 0), 4, dt);
    }
    k.guncang = Math.max(0, k.guncang - dt * 2.2); const g = k.guncang * k.guncang * .22, t = performance.now() * .001; cam.position.set(k.x + Math.sin(t * 47) * g, k.y + Math.sin(t * 53 + 1) * g, k.z + Math.sin(t * 41 + 2) * g); cam.lookAt(k.tx, k.ty, k.tz); if (Math.abs(cam.fov - k.fov) > .02) { cam.fov = k.fov; cam.updateProjectionMatrix(); }
  }
  ambilGambar(f, o = {}) { const k = this.kam; k.ambil = f; k.tA = 0; k.cepat = o.cepat ?? 3; k.langsung = !!o.langsung; } lepasKamera(langsung) { const k = this.kam; k.ambil = null; if (langsung) k.kembali = 0; }
}
