// bahan.js — satu bahan untuk hampir semua benda: tekstur berlapis, kilap palsu, nyala malam, goyangan angin, kabut Jakarta.
import { THREE, L } from './inti.js';

export const U = { // seragam bersama; mengubah .value langsung terasa di semua bahan
  uLap: { value: null }, uPapan: { value: null }, uNama: { value: null }, uMalam: { value: 0 }, uWaktu: { value: 0 }, uArahSurya: { value: new THREE.Vector3(-.6, .5, .3).normalize() },
  uSurya: { value: new THREE.Color(1, .9, .7) }, uZenit: { value: new THREE.Color(.25, .45, .8) }, uUfuk: { value: new THREE.Color(.8, .8, .75) }, uTanah: { value: new THREE.Color(.3, .27, .22) },
  uKabut: { value: new THREE.Color(.8, .78, .7) }, uKabutSurya: { value: new THREE.Color(1, .8, .5) }, uPadat: { value: .0042 }, uBasah: { value: 0 }, uMendung: { value: 0 }, uAwan: { value: null }, uBintang: { value: 0 },
};

const VERT_AWAL = `
attribute vec2 aUv; attribute vec4 aData;
varying vec2 vUvK; flat varying float vLap; varying vec3 vGl; varying vec3 vArah; uniform float uWaktu;
`;
const FRAG_AWAL = (papan) => `
varying vec2 vUvK; flat varying float vLap; varying vec3 vGl; varying vec3 vArah;
uniform ${papan ? 'sampler2D uPapan' : 'highp sampler2DArray uLap'};
uniform float uMalam, uWaktu, uPadat, uBasah; float basahK = 0.; uniform vec3 uArahSurya, uSurya, uZenit, uUfuk, uTanah, uKabut, uKabutSurya;
vec3 langitPantul(vec3 r){ float u=r.y; vec3 a=mix(uUfuk,uZenit,smoothstep(0.,.55,u)); return mix(uTanah,a,smoothstep(-.12,.06,u)); }
vec3 kabutkan(vec3 c, vec3 ar){ float d=length(ar); vec3 n=ar/max(d,1e-3); float f=1.-exp(-uPadat*uPadat*d*d*(1.-.45*clamp(n.y*2.,0.,1.))); float s=pow(max(dot(n,uArahSurya),0.),5.); return mix(c, mix(uKabut,uKabutSurya,s*.75), f); }
`;

function sisip(m, papan, tx) {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uMalam: U.uMalam, uWaktu: U.uWaktu, uPadat: U.uPadat, uBasah: U.uBasah, uArahSurya: U.uArahSurya, uSurya: U.uSurya, uZenit: U.uZenit, uUfuk: U.uUfuk, uTanah: U.uTanah, uKabut: U.uKabut, uKabutSurya: U.uKabutSurya }, papan ? { uPapan: tx || U.uPapan } : { uLap: U.uLap });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VERT_AWAL)
      .replace('#include <color_vertex>', '#include <color_vertex>\n vColor.rgb = pow(vColor.rgb, vec3(2.2)); vUvK = aUv; vLap = aData.x; vGl = aData.yzw / 255.;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n if (aData.z > 0.) { float gy = aData.z / 255.; transformed += gy * vec3(sin(uWaktu*1.7 + position.x*.8 + position.z*.6), .25*sin(uWaktu*2.3 + position.x), cos(uWaktu*1.3 + position.z*.9 + position.x*.4)) * .085; }')
      .replace('#include <project_vertex>', '#include <project_vertex>\n vArah = mvPosition.xyz * mat3(viewMatrix);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + FRAG_AWAL(papan))
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + (papan ? 'diffuseColor.rgb *= texture2D(uPapan, vUvK).rgb;' : 'diffuseColor.rgb *= texture(uLap, vec3(vUvK, vLap)).rgb;'))
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        ${papan ? '' : `if (uBasah > .01) { vec3 Nb = inverseTransformDirection(normal, viewMatrix); float atas = smoothstep(.6, .96, Nb.y); vec3 wp = cameraPosition + vArah; float gn = .62*sin(wp.x*.71+1.9*sin(wp.z*.43))*sin(wp.z*.63+1.7*sin(wp.x*.37)) + .38*sin(wp.x*2.3+wp.z*1.1)*sin(wp.z*1.9-wp.x*.8); float hijau = step(abs(vLap - ${L.rumput}.), .5); float genang = smoothstep(.3, .46, gn) * step(wp.y, .22) * (1. - hijau); basahK = uBasah * atas * (.26 + .74 * genang) * (1. - .8 * hijau); diffuseColor.rgb *= 1. - uBasah * (.16 + atas * (.26 + .22 * genang)); }`}
        totalEmissiveRadiance += diffuseColor.rgb * vGl.x * (.12 + 2.1 * uMalam);`)
      .replace('#include <opaque_fragment>', `
        if (vGl.z > 0.02) { vec3 V = normalize(vViewPosition); vec3 Nw = inverseTransformDirection(normal, viewMatrix), Vw = inverseTransformDirection(V, viewMatrix); vec3 R = reflect(-Vw, Nw);
          float fr = .05 + .95 * pow(1. - clamp(dot(Nw, Vw), 0., 1.), 4.); float terang = clamp(dot(reflectedLight.directDiffuse, vec3(3.)) / max(dot(diffuseColor.rgb, vec3(1.)), .05), 0., 1.);
          vec3 pantul = langitPantul(R) * fr + uSurya * terang * (pow(max(dot(R, uArahSurya), 0.), 60.) * 2.2 + pow(max(dot(R, uArahSurya), 0.), 9.) * .12);
          outgoingLight = mix(outgoingLight, outgoingLight * (1. - fr * .6), vGl.z) + pantul * vGl.z; ${papan ? '' : ''} }
        ${papan ? '' : `if (basahK > .02) { vec3 Vb = inverseTransformDirection(normalize(vViewPosition), viewMatrix); float riak = .035 * sin(uWaktu * 9. + (cameraPosition.x + vArah.x) * 5.) * sin(uWaktu * 7. + (cameraPosition.z + vArah.z) * 6.); vec3 Rb = reflect(-Vb, normalize(vec3(riak, 1., -riak))); float fb = .06 + .94 * pow(1. - clamp(Vb.y, 0., 1.), 4.); outgoingLight = mix(outgoingLight, langitPantul(Rb), clamp(basahK * fb, 0., .85)); }`}
        outgoingLight = kabutkan(outgoingLight, vArah);
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => papan ? 'papan' : 'dunia'; return m;
}
export const bahanDunia = sisip(new THREE.MeshLambertMaterial({ vertexColors: true, fog: false }), false);
export const bahanBening = sisip(new THREE.MeshLambertMaterial({ vertexColors: true, fog: false, transparent: true, depthWrite: false }), false);
export const bahanPapan = sisip(new THREE.MeshLambertMaterial({ vertexColors: true, fog: false }), true);
export const bahanNama = sisip(new THREE.MeshLambertMaterial({ vertexColors: true, fog: false }), true, U.uNama);
export const bahanTanah = sisip(new THREE.MeshLambertMaterial({ vertexColors: true, fog: false, alphaTest: .5, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 8 }), false); // alfa titik < .5 = lubang kali
export const bahanDua = sisip(new THREE.MeshLambertMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide }), false);

// garis kabel — ikut kabut
export const bahanKabel = new THREE.ShaderMaterial({
  uniforms: { uPadat: U.uPadat, uKabut: U.uKabut, uMalam: U.uMalam }, vertexShader: 'varying float d; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); d=length(p.xyz); gl_Position=projectionMatrix*p; }',
  fragmentShader: 'uniform float uPadat; uniform vec3 uKabut; varying float d; void main(){ float f=1.-exp(-uPadat*uPadat*d*d*2.2); gl_FragColor=vec4(mix(vec3(.012,.012,.016),uKabut,min(f+d*.0022,1.)),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}',
});

// kolam cahaya & pendar lampu (aditif), menghadap kamera bila uDatar=0
export function bahanPendar(tex) {
  return new THREE.ShaderMaterial({
    uniforms: { t: { value: tex }, uMalam: U.uMalam, uPadat: U.uPadat }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec3 warna; attribute vec4 info; varying vec2 vu; varying vec3 vw; varying float d; void main(){ vu=position.xy+.5; vw=warna; vec4 p; if(info.y>.5){ p=modelViewMatrix*instanceMatrix*vec4(position.x,0.,position.y,1.);} else { p=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.); float s=length(instanceMatrix[0].xyz); p.xy+=position.xy*s; p.z+=.25; } d=length(p.xyz); vw*=info.x; gl_Position=projectionMatrix*p; }`,
    fragmentShader: `uniform sampler2D t; uniform float uMalam,uPadat; varying vec2 vu; varying vec3 vw; varying float d; void main(){ float a=texture2D(t,vu).a; gl_FragColor=vec4(vw*a*uMalam*exp(-uPadat*uPadat*d*d*.5),1.); }`,
  });
}

// kubah langit: gradasi, matahari, awan, bintang
export function kubahLangit(awan) {
  U.uAwan.value = awan;
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: { uZenit: U.uZenit, uUfuk: U.uUfuk, uSurya: U.uSurya, uArahSurya: U.uArahSurya, uWaktu: U.uWaktu, uAwan: U.uAwan, uMalam: U.uMalam, uKabut: U.uKabut, uKabutSurya: U.uKabutSurya, uBintang: U.uBintang },
    vertexShader: 'varying vec3 a; void main(){ a=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
    fragmentShader: `uniform vec3 uZenit,uUfuk,uSurya,uArahSurya,uKabut,uKabutSurya; uniform float uWaktu,uMalam,uBintang; uniform sampler2D uAwan; varying vec3 a;
    float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    void main(){ vec3 n=normalize(a); float y=max(n.y,0.); float sd=max(dot(n,uArahSurya),0.);
      vec3 c=mix(uUfuk,uZenit,pow(smoothstep(0.,.62,y),.7)); c=mix(c,uKabutSurya,pow(sd,5.)*.55*(1.-y)*(1.-uMalam)); c=mix(mix(uKabut,uKabutSurya,pow(sd,5.)*.75),c,smoothstep(-.02,.16,n.y));
      vec2 q=n.xz/(n.y+.18); float w=texture2D(uAwan,q*.11+uWaktu*.0012).r, w2=texture2D(uAwan,q*.23-uWaktu*.0008+.3).r; float k=smoothstep(.26,.9,w*.8+w2*.34)*smoothstep(.02,.2,n.y);
      float tepi=texture2D(uAwan,(q+uArahSurya.xz*.35)*.11+uWaktu*.0012).r; vec3 cw=mix(uUfuk*1.05+uSurya*.22+.12*(1.-uMalam),uUfuk*.74+uZenit*.2,clamp(tepi*.95,0.,1.)); cw+=uSurya*pow(sd,8.)*.5*(1.-w); c=mix(c,cw,k*.82);
      c+=uSurya*(smoothstep(.99955,.9998,sd)*7.+pow(sd,350.)*1.2+pow(sd,30.)*.14)*(1.-k*.7);
      if(uBintang>.01&&n.y>.05){ vec2 g=floor(n.xz/(n.y+.3)*90.); float s=step(.9965,h(g)); c+=s*uBintang*(.4+.6*h(g+3.))*(1.-k)*smoothstep(.05,.4,n.y); }
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  });
  const o = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), m); o.frustumCulled = false; o.renderOrder = -10; return o;
}

/* ---------- jam -> cahaya. Kunci: jam 5..24 */
const C = (h) => new THREE.Color(h); // sRGB -> linear
const KUNCI = [ // jam, zenit, ufuk, kabut, kabutSurya, surya(warna, kuat), langitAmbien, tanahAmbien, kuatAmbien, padat, malam, pajanan
  [4.6, '#0a1230', '#1d2440', '#1a2038', '#2a2a48', '#8fa8ff', .35, '#5a6ca8', '#2a2636', 1.05, .0050, 1, 1.05],
  [5.7, '#33508c', '#f2a679', '#b89a92', '#ffb27a', '#ffb27a', 1.2, '#92a0c8', '#6a5a50', 1.35, .0060, .55, 1.0],
  [7.0, '#3f7fce', '#f3dcb4', '#dccfb4', '#ffe0a8', '#ffdca8', 2.7, '#b4cdec', '#8a7a60', 1.55, .0048, 0, .98],
  [10., '#2f7ad2', '#cfe3ee', '#cddbe0', '#f6efda', '#fff3dc', 3.5, '#c2dcf6', '#948a72', 1.7, .0036, 0, .92],
  [14., '#2a78d0', '#d3e4ea', '#d0dbda', '#fbeecb', '#ffedcb', 3.6, '#c2d8f0', '#988a6c', 1.65, .0033, 0, .95],
  [15.6, '#2f7acb', '#e6e0c6', '#dcd3ba', '#ffe0a2', '#ffd896', 3.7, '#bcd2ee', '#9a8462', 1.5, .0036, 0, .98],
  [16.8, '#3f78c0', '#f8cf96', '#e6c294', '#ffc66e', '#ffb966', 3.6, '#adbfe2', '#9c7a5c', 1.4, .0040, .04, 1.02],
  [17.6, '#4a66a8', '#fb9c5c', '#dd9872', '#ff9c50', '#ff8c46', 2.7, '#9a9cc8', '#80604e', 1.25, .0050, .35, 1.04],
  [18.2, '#2c3a72', '#d9706a', '#8a5c70', '#e0705a', '#ff7a5a', .7, '#7a7cb4', '#54424c', 1.2, .0052, .8, 1.08],
  [19.0, '#0d1534', '#2c3258', '#23284a', '#33304e', '#8fa4ff', .38, '#5868a8', '#322c3c', 1.15, .0050, 1, 1.1],
  [28.6, '#0a1230', '#1d2440', '#1a2038', '#2a2a48', '#8fa8ff', .35, '#5a6ca8', '#2a2636', 1.05, .0050, 1, 1.05],
].map(k => [k[0], C(k[1]), C(k[2]), C(k[3]), C(k[4]), C(k[5]), k[6], C(k[7]), C(k[8]), k[9], k[10], k[11], k[12]]);

const _ab = new THREE.Color(), _ab2 = new THREE.Color();
function terapMendung(sc) { const m = U.uMendung.value; if (m < .005) return; const tr = campurA(.62, .07, U.uMalam.value); _ab.setRGB(tr * .93, tr * .98, tr * 1.04); _ab2.setRGB(tr * .72, tr * .79, tr * .88); U.uZenit.value.lerp(_ab2, m * .92); U.uUfuk.value.lerp(_ab, m * .9); U.uKabut.value.lerp(_ab, m * .9); U.uKabutSurya.value.lerp(_ab, m * .95); U.uPadat.value *= 1 + m * .75; U.uBintang.value *= 1 - m; U.uMalam.value = Math.min(1, U.uMalam.value + m * .12); if (sc.surya) sc.surya.intensity *= 1 - m * .84; if (sc.langit) sc.langit.intensity *= 1 + m * .1; U.uSurya.value.multiplyScalar(1 - m * .9); if (sc.renderer) sc.renderer.toneMappingExposure *= 1 - m * .04; }
const campurA = (a, b, t) => a + (b - a) * t;
export function aturJam(jam, sc) { // sc = {surya, langit, renderer}
  let j = jam; if (j < KUNCI[0][0]) j += 24; let i = 0; while (i < KUNCI.length - 2 && j > KUNCI[i + 1][0]) i++;
  const a = KUNCI[i], b = KUNCI[i + 1], t = Math.min(1, Math.max(0, (j - a[0]) / (b[0] - a[0]))), m = (k, u) => u.value.copy(a[k]).lerp(b[k], t), n = k => a[k] + (b[k] - a[k]) * t;
  m(1, U.uZenit); m(2, U.uUfuk); m(3, U.uKabut); m(4, U.uKabutSurya); m(5, U.uSurya); const kuat = n(6); U.uTanah.value.copy(a[8]).lerp(b[8], t).multiplyScalar(.45);
  U.uPadat.value = n(10); U.uMalam.value = n(11); U.uBintang.value = Math.max(0, n(11) - .8) * 5;
  // matahari: terbit di timur (+x) 6.00, terbenam di barat (-x) 18.00, sedikit ke utara; malam = bulan
  const siang = jam > 5.4 && jam < 18.35; const h = siang ? (jam - 6) / 12 * Math.PI : 1.15; const el = Math.sin(h), az = Math.cos(h);
  const d = siang ? new THREE.Vector3(az, Math.max(el * .95, .055), -.42 + .1 * el) : new THREE.Vector3(.45, .75, -.4); d.normalize(); U.uArahSurya.value.copy(d);
  if (sc.surya) { sc.surya.color.copy(U.uSurya.value); sc.surya.intensity = kuat; } if (sc.langit) { sc.langit.color.copy(a[7]).lerp(b[7], t); sc.langit.groundColor.copy(a[8]).lerp(b[8], t); sc.langit.intensity = n(9) * 1.45; } if (sc.renderer) sc.renderer.toneMappingExposure = n(12);
  U.uSurya.value.multiplyScalar(Math.min(1, kuat / 2)); terapMendung(sc); return d;
}
