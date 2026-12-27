// cuaca.js — hujan: garis air di sekitar kamera, percik di aspal, langit mendung, dan jalan yang jadi basah.
import { THREE, jepit, redam } from './inti.js';
import { U } from './bahan.js';

export const cuaca = { hujan: 0, tuju: 0, mendung: 0, mendungTuju: 0, basah: 0, guntur: 12, saatGuntur: null };
let garis = null, percik = null; const KOTAK = [26, 13, 26]; // kotak hujan mengikuti kamera (meter)

export function siapkanCuaca(sc) {
  const n = 900, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const a = new Float32Array(n * 4); for (let i = 0; i < a.length; i++) a[i] = Math.random(); g.setAttribute('acak', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = 0;
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uWaktu: U.uWaktu, uKabut: U.uKabut, kotak: { value: new THREE.Vector3(...KOTAK) }, kuat: { value: 0 } },
    vertexShader: `attribute vec4 acak; uniform float uWaktu; uniform vec3 kotak; varying float vA; void main(){ float laju = 9.5 + acak.w * 3.; vec3 p = vec3(acak.x * kotak.x, acak.y * kotak.y - uWaktu * laju, acak.z * kotak.z); p.x += uWaktu * 1.4; p = mod(p - cameraPosition + kotak * .5, kotak) - kotak * .5 + cameraPosition; vec3 arah = normalize(vec3(.12, -1., 0.)); vec3 sisi = normalize(cross(arah, normalize(p - cameraPosition) + 1e-4)); float d = length(p - cameraPosition); vec3 q = p + sisi * position.x * (.0035 + d * .00075) - arah * position.y * (.34 + acak.w * .3); vA = smoothstep(.5, 2.2, d) * (1. - smoothstep(9., 13., d)) * (.35 + .65 * position.y * (1. - position.y) * 4.); if (q.y < .04) vA = 0.; gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.); }`,
    fragmentShader: `uniform vec3 uKabut; uniform float kuat; varying float vA; void main(){ gl_FragColor = vec4(uKabut * 1.25 + .08, vA * .5 * kuat);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` });
  garis = new THREE.Mesh(g, m); garis.frustumCulled = false; garis.renderOrder = 6; garis.visible = false; sc.add(garis); garis.n = n;
  const k = 170, h = new THREE.InstancedBufferGeometry(), v = [], ix = []; for (let i = 0; i <= 10; i++) { const t = i / 10 * Math.PI * 2; v.push(Math.cos(t), 0, Math.sin(t), Math.cos(t), 1, Math.sin(t)); if (i < 10) ix.push(i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2); }
  h.setAttribute('position', new THREE.BufferAttribute(new Float32Array(v), 3)); h.setIndex(ix); const b = new Float32Array(k * 3); for (let i = 0; i < b.length; i++) b[i] = Math.random(); h.setAttribute('acak', new THREE.InstancedBufferAttribute(b, 3)); h.instanceCount = 0;
  const m2 = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uWaktu: U.uWaktu, uKabut: U.uKabut, kuat: m.uniforms.kuat },
    vertexShader: `attribute vec3 acak; uniform float uWaktu; varying float vA; float h(float n){ return fract(sin(n) * 43758.5453); } void main(){ float t = uWaktu * 2.6 + acak.z * 7., f = fract(t), s = floor(t); vec2 p = vec2(h(s * 1.3 + acak.x * 91.), h(s * 2.1 + acak.y * 57.)) * 18.; p = mod(p - cameraPosition.xz + 9., 18.) - 9. + cameraPosition.xz; float r = .02 + f * .1; vec3 q = vec3(p.x + position.x * r * (.8 + position.y * .22), .075, p.y + position.z * r * (.8 + position.y * .22)); vA = (1. - f); gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.); }`,
    fragmentShader: `uniform vec3 uKabut; uniform float kuat; varying float vA; void main(){ gl_FragColor = vec4(uKabut * 1.3 + .1, vA * .5 * kuat);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` });
  percik = new THREE.Mesh(h, m2); percik.frustumCulled = false; percik.renderOrder = 5; percik.visible = false; sc.add(percik); percik.n = k;
}
// jenis: 'cerah' | 'mendung' | 'hujan' | 'gerimis'
export function aturCuaca(jenis, langsung) { cuaca.jenis = jenis; cuaca.tuju = { hujan: 1, gerimis: .4 }[jenis] || 0; cuaca.mendungTuju = { hujan: 1, gerimis: .8, mendung: .7 }[jenis] || 0; if (langsung) { cuaca.hujan = cuaca.tuju; cuaca.mendung = cuaca.mendungTuju; cuaca.basah = cuaca.tuju; } }
export function perbaruiCuaca(dt, mutu) {
  const c = cuaca; c.mendung = redam(c.mendung, c.mendungTuju, .35, dt); const boleh = c.mendung > .45 || c.tuju < c.hujan; c.hujan = redam(c.hujan, boleh ? c.tuju : 0, .5, dt); if (c.hujan < .004) c.hujan = 0; c.basah = c.hujan > .05 ? redam(c.basah, Math.min(1, .35 + c.hujan), .16, dt) : Math.max(0, c.basah - dt * .012);
  U.uMendung.value = c.mendung; U.uBasah.value = c.basah; const ada = c.hujan > .01; garis.visible = percik.visible = ada; if (ada) { garis.material.uniforms.kuat.value = jepit(c.hujan * 1.3, 0, 1); const f = [.45, .75, 1][mutu] * jepit(.25 + c.hujan, 0, 1); garis.geometry.instanceCount = Math.floor(garis.n * f); percik.geometry.instanceCount = Math.floor(percik.n * f); }
  if (c.hujan > .5) { c.guntur -= dt; if (c.guntur < 0) { c.guntur = 16 + Math.random() * 26; c.saatGuntur?.(); } }
}
