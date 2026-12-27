import * as THREE from 'three';
import { touch } from '../store';
import { SITE } from '../config';
import { GRASS, PITCHES, ROADS, type P2 } from './geo';
import { NOISE, SKY, FOG_RGB } from './glsl';
import { U, X } from './materials';
import { PARK, roadGap } from './town';
import { buildKinder } from './kinder';
import { Builder, canvasTex, instanced, rng, roundRect, trs } from './util';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const G = SITE.ground, MON = SITE.monument, GZ = SITE.gateZ, RZ = SITE.roadZ;
/** Ko'cha chiroqlari: maktab ko'chasi va Bahodir ko'chasi bo'ylab. [x, z, burilish] */
const STREET: [number, number, number][] = [];
for (let x = -78; x <= 150; x += 30) STREET.push([x, x < -30 ? 28.5 : RZ + 6.6, x < -30 ? 0 : Math.PI]);
const MAIN = ROADS.filter((r) => r[0] === 'primary').map((r) => r[2]);
MAIN.forEach((p) => { for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor(l / 32); for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, s = k % 2 ? 1 : -1; STREET.push([a[0] + dx * l * t - dz * 9 * s, a[1] + dz * l * t + dx * 9 * s, Math.atan2(-dx * s, dz * -s) + Math.PI / 2]); } } });
/** Past bog' chiroqlari: hovli yo'lagi, haykal maydoni va unga boradigan xiyobon. */
const LAMPS: P2[] = [[-5.2, 14.5], [5.2, 14.5], [-5.2, 19.5], [5.2, 19.5], ...[0, 1, 2, 3, 4, 5].map((i): P2 => [MON.x + Math.cos(i * 1.047 + 0.5) * 16, MON.z + Math.sin(i * 1.047 + 0.5) * 16]), ...[0, 1, 2, 3, 4].flatMap((i): P2[] => [[MON.x - 24 - i * 13, MON.z - 5], [MON.x - 24 - i * 13, MON.z + 5]])];

export interface Site { group: THREE.Group; update: (t: number, dt: number) => void }
export function buildSite(low: boolean, yards: P2[]): Site {
  const group = new THREE.Group(), cars = buildCars();
  group.add(buildGround(low), buildFar(), buildCampus(), buildKinder(), buildMemorial(), buildTrees(low, yards), buildLamps(), cars.group);
  return { group, update: cars.update };
}

/* ---------------- yer: yo'llar OSM bo'yicha, maysazor va chiroq dog'lari bitta teksturada ---------------- */
function buildGround(low: boolean) {
  const N = low || touch ? 2048 : 4096, k = N / G.size, X0 = G.cx - G.size / 2, Z0 = G.cz - G.size / 2;
  const T = (g: CanvasRenderingContext2D, s: number) => g.setTransform(s, 0, 0, s, -X0 * s, -Z0 * s);
  const line = (g: CanvasRenderingContext2D, p: P2[], w: number, c: string, dash?: number[]) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = dash ? 'butt' : 'round'; g.lineJoin = 'round'; g.setLineDash(dash ?? []); g.beginPath(); p.forEach(([x, z], i) => (i ? g.lineTo(x, z) : g.moveTo(x, z))); g.stroke(); g.setLineDash([]); };
  const area = (g: CanvasRenderingContext2D, p: P2[], c: string) => { g.fillStyle = c; g.beginPath(); p.forEach(([x, z], i) => (i ? g.lineTo(x, z) : g.moveTo(x, z))); g.closePath(); g.fill(); };
  const map = canvasTex(N, N, (g) => {
    const r = rng(8), rect = (x0: number, z0: number, x1: number, z1: number, c: string) => { g.fillStyle = c; g.fillRect(x0, z0, x1 - x0, z1 - z0); };
    g.fillStyle = '#7d7264'; g.fillRect(0, 0, N, N); T(g, k);
    for (let i = 0; i < 1600; i++) { g.fillStyle = r() > 0.5 ? 'rgba(150,135,112,.16)' : 'rgba(70,72,48,.18)'; g.beginPath(); g.ellipse(X0 + r() * G.size, Z0 + r() * G.size, 1 + r() * 7, 1 + r() * 4, r() * 3, 0, 7); g.fill(); }
    rect(PARK.x0, PARK.z0, 180, PARK.z1, '#4b6236'); GRASS.forEach((p) => area(g, p, '#48642f'));
    for (let i = 0; i < 1500; i++) { g.fillStyle = r() > 0.5 ? 'rgba(112,132,66,.13)' : 'rgba(96,84,52,.14)'; g.beginPath(); g.ellipse(PARK.x0 + r() * 270, PARK.z0 + 2 + r() * 165, 1 + r() * 6, 1 + r() * 3, r() * 3, 0, 7); g.fill(); }
    PITCHES.forEach((p) => { area(g, p, '#3f7434'); g.save(); line(g, [...p, p[0]], 0.25, '#d6dccb'); g.restore(); });
    { const p = PITCHES[1]; if (p) { const a: P2 = [(p[0][0] + p[3][0]) / 2, (p[0][1] + p[3][1]) / 2], c: P2 = [(p[1][0] + p[2][0]) / 2, (p[1][1] + p[2][1]) / 2], m: P2 = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2], h: P2 = [(p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2]; line(g, [[2 * m[0] - h[0] + (p[2][0] + p[3][0]) / 2 - m[0] - (m[0] - h[0]), a[1]], [(p[2][0] + p[3][0] + p[0][0] + p[1][0]) / 4, c[1]]].slice(1).concat([[(p[0][0] + p[1][0] + p[2][0] + p[3][0]) / 4, a[1]]]) as P2[], 0.2, '#d6dccb'); g.strokeStyle = '#d6dccb'; g.lineWidth = 0.2; g.beginPath(); g.arc(m[0], m[1], 6, 0, 7); g.stroke(); } }
    // yo'l chetidagi tuproq, asfalt, chiziqlar
    ROADS.forEach(([t, w, p]) => t !== 'footway' && line(g, p, w + (t === 'primary' ? 5 : 4), t === 'primary' ? '#a29c92' : '#8d8371'));
    ROADS.forEach(([t, w, p]) => line(g, p, w, t === 'footway' ? '#a59a88' : t === 'primary' ? '#34363b' : '#46464a'));
    MAIN.forEach((p) => { line(g, p, 0.2, '#e3ddc9'); [-3.5, 3.5].forEach((o) => line(g, p.map(([x, z]): P2 => [x + o, z]), 0.16, '#cfcaba', [3, 5])); });
    // maktab hovlisi: beton yo'lak, ikki yonda maysa; o'ngda gaz idorasi hovlisi
    rect(-17.5, 8, 17.5, GZ, '#8b857a'); rect(-16.5, 11.5, -4.2, GZ - 0.6, '#4a6a30'); rect(5.4, 11.5, 16.5, GZ - 0.6, '#4a6a30'); rect(-3.9, 8, 4.4, RZ - 2, '#aaa396'); rect(-18, -12.5, 18, -8, '#8b857a');
    rect(18, -30, 66, 17, '#8f8473'); rect(-12, GZ, 14, RZ - 2.4, '#a39b8c');
    for (let i = 0; i < 240; i++) { g.strokeStyle = 'rgba(60,54,46,.16)'; g.lineWidth = 0.05; const x = -4 + r() * 8.4, z = 8 + r() * 20; g.beginPath(); g.moveTo(x, z); g.lineTo(x + (r() - 0.5) * 4, z + (r() - 0.5) * 4); g.stroke(); }
    // bog'cha hovlisi: maysa, yo'lak, o'yin maydonchasi
    rect(-67, -9, -28, 19, '#55703a'); rect(-54, -9.5, -40, 1.5, '#a39b8c'); rect(-51.6, 1, -48.4, RZ - 2.6, '#aaa396'); rect(-45.5, 9.8, -30, 16.6, '#a65a4a'); rect(-64.5, 10.4, -53.6, 16.6, '#3f7f9c');
    // haykal maydoni va xiyobon
    rect(PARK.x0, MON.z - 3.6, MON.x - 12, MON.z + 3.6, '#b9ab93'); for (let x = PARK.x0 + 6; x < MON.x - 18; x += 9) rect(x, MON.z - 0.9, x + 5, MON.z + 0.9, '#6f3f4a');
    g.fillStyle = '#c4b79f'; g.beginPath(); g.arc(MON.x, MON.z, 14.5, 0, 7); g.fill(); g.fillStyle = '#8a6a66'; g.beginPath(); g.arc(MON.x, MON.z, 8.4, 0, 7); g.fill();
  }, { clamp: true, raw: true });
  const M = touch ? 512 : 1024, km = M / G.size;
  const glow = canvasTex(M, M, (g) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, M, M); T(g, km); g.globalCompositeOperation = 'lighter';
    const pool = (x: number, z: number, rad: number, c: string) => { const q = g.createRadialGradient(x, z, 0, x, z, rad); q.addColorStop(0, c); q.addColorStop(0.35, c.replace(/[\d.]+\)$/, (a) => `${parseFloat(a) * 0.42})`)); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - rad, z - rad, rad * 2, rad * 2); };
    LAMPS.forEach(([x, z]) => pool(x, z, 7.5, 'rgba(255,175,95,.7)')); STREET.forEach(([x, z]) => pool(x, z, 15, 'rgba(255,165,85,.75)'));
    pool(-34, 4, 9, 'rgba(255,195,135,.55)'); pool(-50, 14, 11, 'rgba(255,200,140,.6)'); pool(-48, -5, 8, 'rgba(255,195,135,.5)');
    pool(0, 13, 13, 'rgba(255,195,135,.65)'); pool(MON.x, MON.z, 17, 'rgba(255,205,150,.6)');
    [-12, -5.8, 5.8, 12].forEach((x) => pool(x, 10, 7, 'rgba(255,170,100,.35)'));
  }, { clamp: true, raw: true });
  const geo = new THREE.PlaneGeometry(G.size, G.size).rotateX(-Math.PI / 2).translate(G.cx, 0, G.cz);
  const mat = new THREE.MeshStandardMaterial({ map, emissiveMap: glow, emissive: '#ffffff', roughness: 0.95, envMapIntensity: 0.9 });
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vG;').replace('#include <project_vertex>', '#include <project_vertex>\nvG=transformed.xz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vG;${NOISE}`)
      .replace('#include <map_fragment>', '#include <map_fragment>\nfloat gd=vn(vG*3.1)*.5+vn(vG*11.)*.5;diffuseColor.rgb*=.66+.68*gd;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance*=diffuseColor.rgb*2.1;');
  };
  const m = new THREE.Mesh(geo, mat); m.receiveShadow = true; return m;
}

/** Shahar osti: asosiy maydondan tashqaridagi katta tekislik. */
function buildFar() {
  const s = new THREE.Shape(); s.absarc(G.cx, G.cz, 1100, 0, Math.PI * 2, false);
  const h = G.size / 2 - 0.05; s.holes.push(new THREE.Path([[-h, -h], [h, -h], [h, h], [-h, h]].map((p) => new THREE.Vector2(G.cx + p[0], G.cz + p[1]))));
  const geo = new THREE.ShapeGeometry(s, 48); geo.rotateX(Math.PI / 2);
  return new THREE.Mesh(geo, new THREE.ShaderMaterial({
    side: THREE.DoubleSide, uniforms: { uFog: { value: SITE.fog } },
    vertexShader: 'varying vec3 vW;void main(){vW=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}',
    fragmentShader: `varying vec3 vW;uniform float uFog;${NOISE}${SKY}void main(){
      vec3 V=vW-cameraPosition;float d=length(V);
      vec2 p=vW.xz;float n=vn(p*.05);vec3 c=mix(vec3(.035,.036,.05),vec3(.07,.055,.05),n);
      vec2 g=abs(fract((p-vec2(10.,-21.))/46.+.5)-.5)*46.;float st=smoothstep(3.,1.5,min(g.x+0.,g.y));
      c+=vec3(1.,.5,.2)*(.05+.13*smoothstep(.55,.9,vn(p*.11)));c=mix(c,vec3(.05,.045,.055)+vec3(.35,.17,.06)*.5,st*.0);
      c=mix(c,skyCol(normalize(vec3(V.x,.01*d,V.z)))*.78,clamp(1.-exp(-pow(d*uFog,2.)*1.15),0.,.97));
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  }));
}

/* ---------------- maktab hovlisi: darvoza, naqshli panjara, qorovulxona, simyog'ochlar ---------------- */
const cutTex = (rows: string[], seed: number) => canvasTex(512, 256, (g, w, h) => { // suratdagi lazerda kesilgan po'lat panel
  const r = rng(seed); g.fillStyle = '#7c838b'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 40; i++) g.fillRect(r() * w, 0, 1 + r() * 3, h);
  g.fillStyle = g.strokeStyle = '#23282f'; g.lineWidth = 5; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(40, 52); g.lineTo(84, 34); g.lineTo(128, 52); g.lineTo(84, 70); g.closePath(); g.fill(); g.beginPath(); g.arc(84, 102, 24, 0, 7); g.stroke(); g.fillRect(74, 128, 20, 12);
  g.beginPath(); g.moveTo(170, 120); g.lineTo(230, 40); g.lineTo(230, 120); g.closePath(); g.stroke(); g.beginPath(); g.moveTo(262, 120); g.quadraticCurveTo(300, -6, 344, 120); g.moveTo(256, 82); g.lineTo(356, 82); g.moveTo(302, 24); g.lineTo(302, 124); g.stroke(); g.beginPath(); g.arc(430, 76, 34, 0, 7); g.moveTo(396, 76); g.lineTo(464, 76); g.stroke(); g.beginPath(); g.ellipse(430, 76, 14, 34, 0, 0, 7); g.stroke();
  g.font = '800 44px Georgia,serif'; g.textAlign = 'center'; rows.forEach((t, i) => g.fillText(t, w / 2, 182 + i * 48, w - 40));
}, { clamp: true });
function buildCampus() {
  const b = new Builder(), z = GZ, std = (c: string, rough = 0.8, metalness = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness });
  const steel = std('#7c838b', 0.45, 0.6), cream = std('#d9c6ac', 0.92), white = std('#e6e7e6', 0.6), red = std('#8c2a33', 0.6, 0.2), blue = std('#2c6fae', 0.6), wood = std('#7d6a55', 0.95), green = std('#36592f', 0.95);
  // naqshli panellar va darvoza
  [[-14.6, ['DREAM BIG —', 'TAKE A RISK']], [-9.6, ['KESH SMART', 'MAKTABI']], [9.6, ['SMART', 'MATHEMATICS']], [14.6, ['ACCELERATE', 'YOUR FUTURE']]].forEach(([x, t], i) => { b.box(4.8, 0.5, 0.3, X.step, x as number, 0, z); b.box(4.7, 1.9, 0.05, steel, x as number, 0.55, z, 0.01); const m = new THREE.MeshStandardMaterial({ map: cutTex(t as string[], i + 3), roughness: 0.5, metalness: 0.4 }); b.plane(4.6, 1.8, m, x as number, 1.5, z + 0.03); b.plane(4.6, 1.8, m, x as number, 1.5, z - 0.03, [0, Math.PI, 0]); });
  [-17.1, -12.1, -7, -3.2, 3.2, 7, 12.1, 17.1].forEach((x) => { b.box(0.22, 2.6, 0.22, steel, x, 0, z, 0.01); b.ball(0.13, steel, x, 2.7, z, 1, 10); });
  const bars = (x0: number, x1: number, h: (t: number) => number) => { const n = Math.round(Math.abs(x1 - x0) / 0.15); for (let i = 0; i <= n; i++) { const t = i / n; b.box(0.026, h(t), 0.026, steel, x0 + (x1 - x0) * t, 0.12, z, 0); b.cyl(0.001, 0.03, 0.12, steel, x0 + (x1 - x0) * t, 0.12 + h(t), z, 5); } [0.2, 1.15, 1.75].forEach((y) => b.box(Math.abs(x1 - x0), 0.045, 0.045, steel, (x0 + x1) / 2, y, z, 0)); };
  bars(-3.1, -0.05, (t) => 2.1 + 0.75 * Math.sin(t * Math.PI * 0.5)); bars(3.1, 0.05, (t) => 2.1 + 0.75 * Math.sin(t * Math.PI * 0.5)); bars(-6.9, -3.3, () => 2.0); bars(3.3, 6.9, () => 2.0);
  // qorovulxona va ko'k budka
  b.box(2.6, 2.5, 2.4, white, -6.2, 0.05, z - 2.2, 0.02); b.box(0.9, 0.8, 0.04, X.dark, -6.2, 1.2, z - 1.0, 0); [1, -1].forEach((s) => b.box(3, 0.06, 1.55, red, -6.2, 2.72, z - 2.2 + s * 0.68, 0, [s * 0.32, 0, 0])); b.box(2.2, 2.5, 2, white, -13.6, 0.05, z + 3.2, 0.02); b.box(2.3, 0.5, 2.1, blue, -13.6, 2.4, z + 3.2, 0.02);
  // qo'shni devorlar
  b.box(24, 2.1, 0.25, cream, 30.2, 0, z - 2.4, 0.01); b.box(28, 2.1, 0.25, cream, 82, 0, z - 1.4, 0.01); b.box(9, 2.6, 0.12, red, 47, 0, z - 2.2, 0.01); b.box(14, 2.2, 0.25, cream, -25.5, 0, z - 3.2, 0.01); [18, -18.2].forEach((x) => b.box(0.22, 2, 31, cream, x, 0, 4.6, 0.01));
  // hovlidagi suv tashuvchi mashina
  b.at(27, 0, -6, 0.5, () => { b.box(2, 1.7, 2.1, blue, 2.9, 0.7, 0, 0.12); b.add(new THREE.CylinderGeometry(1, 1, 4.4, 20).rotateZ(Math.PI / 2), blue, -0.6, 1.85, 0); b.box(7, 0.25, 1.1, X.dark, 0.2, 0.7, 0); for (const x of [2.8, -0.8, -2.2]) for (const s of [-0.95, 0.95]) b.add(new THREE.CylinderGeometry(0.5, 0.5, 0.35, 16).rotateX(Math.PI / 2), X.dark, x, 0.5, s); });
  // butalar
  for (let i = 0; i < 12; i++) [-4.6, 5.7].forEach((x) => b.ball(0.42, green, x, 0.34, 12.2 + i * 0.72, 0.85, 8));
  // bog' panjarasi
  for (let x = PARK.x0; x < PARK.x1; x += 2.6) { b.box(0.06, 1.25, 0.06, X.metal, x, 0, PARK.z0, 0); b.box(2.6, 0.04, 0.04, X.metal, x + 1.3, 1.1, PARK.z0, 0); b.box(2.6, 0.04, 0.04, X.metal, x + 1.3, 0.35, PARK.z0, 0); }
  // simyog'ochlar va simlar
  const P: [number, number][] = [[-72, 26], [-40, 25.2], [-11, 25], [22, 25.2], [54, 26.5], [88, 27]];
  P.forEach(([x, q]) => { b.cyl(0.1, 0.16, 8.6, wood, x, 0, q, 8); b.box(0.1, 0.12, 1.6, wood, x, 7.9, q, 0); [-0.65, 0, 0.65].forEach((o) => b.cyl(0.035, 0.05, 0.16, white, x, 8.02, q + o, 6)); });
  for (let i = 1; i < P.length; i++) [-0.65, 0, 0.65].forEach((o) => { const a = P[i - 1], c = P[i], k = new THREE.QuadraticBezierCurve3(new THREE.Vector3(a[0], 8.15, a[1] + o), new THREE.Vector3((a[0] + c[0]) / 2, 7.1, (a[1] + c[1]) / 2 + o), new THREE.Vector3(c[0], 8.15, c[1] + o)); b.add(new THREE.TubeGeometry(k, 14, 0.014, 4), X.dark); });
  // stadion darvozalari
  const p = PITCHES[1]; if (p) [[p[0], p[1]], [p[2], p[3]]].forEach(([a, c]) => { const x = (a[0] + c[0]) / 2, q = (a[1] + c[1]) / 2, along = Math.abs(a[0] - c[0]) < Math.abs(a[1] - c[1]); [-3.6, 3.6].forEach((o) => b.box(0.12, 2.4, 0.12, white, x + (along ? 0 : o), 0, q + (along ? o : 0), 0)); b.box(along ? 0.12 : 7.3, 0.12, along ? 7.3 : 0.12, white, x, 2.4, q, 0); });
  return b.build();
}
/** Xotira bog'i: "Motamsaro ona" haykali, yarim doira devor va xiyobon. */
function buildMemorial() {
  const b = new Builder(), stone = new THREE.MeshStandardMaterial({ color: '#cfc3ae', roughness: 0.75 }), bronze = new THREE.MeshStandardMaterial({ color: '#4d4438', roughness: 0.45, metalness: 0.7, emissive: '#7a4a20', emissiveIntensity: 0.18 });
  b.at(MON.x, 0, MON.z, 0, () => {
    for (let i = 0; i < 25; i++) { const a = -1.75 + (i / 24) * 3.5; b.at(Math.cos(a) * 13.2, 0, Math.sin(a) * 13.2, -a, () => { b.box(0.5, 3.4, 0.5, stone, 0, 0, 0, 0.03); b.box(0.7, 0.45, 2.0, stone, 0, 3.4, 0, 0.03); if (i % 2) b.box(0.12, 2.2, 1.2, X.dark, 0.1, 0.5, 0.95, 0); }); }
    b.cyl(3.4, 3.7, 0.35, stone, 0, 0, 0, 32); b.box(2.6, 1.1, 2.6, stone, 0, 0.35, 0, 0.06);
    // o'tirgan ona haykali
    const lathe = new THREE.LatheGeometry([[1.05, 0], [1.1, 0.25], [0.95, 0.8], [0.72, 1.25], [0.62, 1.7], [0.66, 2.1], [0.5, 2.45], [0.2, 2.6], [0, 2.62]].map(([x, y]) => new THREE.Vector2(x, y)), 24); b.add(lathe, bronze, 0, 1.45, 0); b.box(1.5, 0.55, 1.3, bronze, -0.75, 1.45, 0, 0.25); b.ball(0.31, bronze, -0.12, 4.25, 0, 1.15, 16); b.ball(0.4, bronze, 0.03, 4.2, 0, 1.12, 16); [-1, 1].forEach((s) => b.add(new THREE.CapsuleGeometry(0.15, 0.95, 4, 10), bronze, -0.45, 2.95, s * 0.5, [0, 0, -0.85]));
    b.box(0.9, 0.3, 0.9, stone, -4.6, 0, 0, 0.05); b.cyl(0.16, 0.1, 0.12, X.warm, -4.6, 0.32, 0);
  });
  return b.build();
}

/** Yumaloq burchakli to'rtburchak bo'ylab yorug' chiziq. */
export function tubeRect(w: number, d: number, r: number, t: number, cz = 0) {
  const pts = roundRect(w, d, r, 0, cz).getPoints(8).map((p) => new THREE.Vector3(p.x, 0, p.y));
  const c = new THREE.CurvePath<THREE.Vector3>();
  const clean = pts.filter((p, i) => i === 0 || p.distanceTo(pts[i - 1]) > 1e-3);
  if (clean[0].distanceTo(clean[clean.length - 1]) < 1e-3) clean.pop();
  clean.forEach((p, i) => c.add(new THREE.LineCurve3(p, clean[(i + 1) % clean.length])));
  // har bir bo'lak alohida quti: burchaklar aniq, uchburchaklar kam
  const geos = clean.map((p, i) => {
    const q = clean[(i + 1) % clean.length], l = p.distanceTo(q), g = new THREE.BoxGeometry(l + t, t * 2, t * 2);
    g.rotateY(-Math.atan2(q.z - p.z, q.x - p.x)); g.translate((p.x + q.x) / 2, 0, (p.z + q.z) / 2); return g;
  });
  return mergeGeometries(geos)!;
}

/* ---------------- daraxtlar ---------------- */
function treeGeo(kind: number, detail: number) {
  const r = rng(100 + kind), parts: THREE.BufferGeometry[] = [];
  const paint = (g: THREE.BufferGeometry, f: (x: number, y: number, z: number) => [number, number, number]) => {
    const p = g.attributes.position, c = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) c.set(f(p.getX(i), p.getY(i), p.getZ(i)), i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.deleteAttribute('uv'); return g;
  };
  parts.push(paint(new THREE.CylinderGeometry(0.09, 0.17, 2.4, 6).toNonIndexed().translate(0, 1.2, 0), () => [0.2, 0.13, 0.09]));
  const blobs = kind === 2 ? [[0, 3.1, 0, 1.0], [0, 4.4, 0, 0.8], [0, 5.5, 0, 0.5], [0, 2.1, 0, 1.0]] : Array.from({ length: 6 }, (_, i) => { const a = i * 1.05 + r(), d = i ? 0.95 : 0; return [Math.cos(a) * d, 3.1 + r() * 1.1 + (i ? 0 : 0.8), Math.sin(a) * d, 0.85 + r() * 0.45]; });
  blobs.forEach(([x, y, z, s]) => {
    const g = mergeVertices(new THREE.IcosahedronGeometry(s, detail).deleteAttribute('normal').deleteAttribute('uv')), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { // barglar g'adir-budur ko'rinishi uchun
      const a = p.getX(i), b = p.getY(i), c = p.getZ(i), n = 1 + 0.16 * Math.sin(a * 9 + b * 7 + kind) * Math.cos(c * 8 - b * 5) + 0.1 * Math.sin(a * 21 + c * 19 + b * 17);
      p.setXYZ(i, a * n, b * n * (kind === 2 ? 1.25 : 0.86), c * n);
    }
    g.computeVertexNormals(); g.translate(x, y, z);
    parts.push(paint(g.toNonIndexed(), (px, py, pz) => { const k = Math.min(1, Math.max(0, (py - 1.7) / 3.6)), n = 0.75 + 0.25 * Math.sin(px * 13 + pz * 11 + py * 9); return [(0.07 + 0.15 * k) * n, (0.13 + 0.23 * k) * n, (0.05 + 0.07 * k) * n]; }));
  });
  return mergeGeometries(parts)!;
}
function buildTrees(low: boolean, yards: P2[]) {
  const r = rng(2024), lists: THREE.Matrix4[][] = [[], [], []], cols: THREE.Color[][] = [[], [], []];
  const put = (x: number, z: number, s: number, kind = -1) => { const k = kind >= 0 ? kind : r() < 0.15 ? 2 : r() < 0.5 ? 1 : 0; lists[k].push(trs(x, 0, z, r() * 6.28, s, s * (0.95 + r() * 0.3), s)); const h = r(); cols[k].push(new THREE.Color().setRGB(0.8 + h * 0.5, 0.85 + r() * 0.35, 0.75 + r() * 0.3)); };
  // ko'cha bo'yidagi daraxtlar (dron kadridagi qator); darvoza oldi ochiq
  [-62, -56, -43.5, -34.5, -27, -20.5, 24.5, 40, 62].forEach((x) => put(x, 26.6 + (r() - 0.5), 1.15 + r() * 0.3)); [-62, -47, -33, -20, 34, 46, 60, 76].forEach((x) => put(x, 36.4, 1.1 + r() * 0.3));
  // o'ngdagi hovli: archalar qatori va eski daraxtlar
  for (let i = 0; i < 8; i++) put(26 + i * 1.4 + r(), -26 + i * 3.4, 1.2 + r() * 0.35, i % 3 ? 0 : 2); [[52, -28], [58, -24], [66, -20], [70, -8], [80, -28], [86, 2], [38, -8], [-13, -20], [-36, -24], [-30.5, 16.5], [-65.5, 4]].forEach(([x, z]) => put(x, z, 1.2 + r() * 0.5));
  // bog': yosh ko'chatlar qatorlari, chekkada yirikroq daraxtlar
  for (let x = PARK.x0 + 6; x < PARK.x1; x += 9.5) for (let z = PARK.z0 + 8; z < PARK.z1; z += low ? 16 : 10.5) { const q = x + (r() - 0.5) * 3, w = z + (r() - 0.5) * 3; if (Math.hypot(q - MON.x, w - MON.z) < 19 || (Math.abs(w - MON.z) < 7 && q < MON.x) || (Math.abs(q) < 13 && w < MON.z) || r() < 0.12) continue; put(q, w, 0.6 + r() * 0.4); }
  for (let z = 48; z < 190; z += 8) { put(94 + r() * 2, z, 1 + r() * 0.4); put(172 + r() * 4, z, 1.1 + r() * 0.4); }
  MAIN.forEach((p) => { for (let i = 1; i < p.length; i++) { const [a, c] = [p[i - 1], p[i]], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1; for (let s = 5; s < l; s += 13) [-13, 13].forEach((o) => { const x = a[0] + ((c[0] - a[0]) * s) / l - ((c[1] - a[1]) / l) * o, z = a[1] + ((c[1] - a[1]) * s) / l + ((c[0] - a[0]) / l) * o; if (Math.hypot(x, z) < 380 && roadGap(x, z) > 2) put(x, z, 1 + r() * 0.4); }); } });
  yards.forEach(([x, z], i) => { if ((!low || i % 2) && roadGap(x, z) > 2) put(x, z, 0.85 + r() * 0.7); });
  const g = new THREE.Group(), nr = rng(61);
  // uch kanalli, chetlari ulanadigan yumshoq shovqin: har pikselda hisoblashdan ancha arzon
  const noise = canvasTex(256, 256, (c) => {
    const cell = 32, v = Array.from({ length: cell * cell }, () => [nr(), nr(), nr()]), d = c.createImageData(256, 256), f = 256 / cell, sm = (t: number) => t * t * (3 - 2 * t);
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const i = Math.floor(x / f), j = Math.floor(y / f), a = sm(x / f - i), b = sm(y / f - j), at = (p: number, q: number) => v[(q % cell) * cell + (p % cell)]; for (let k = 0; k < 3; k++) d.data[(y * 256 + x) * 4 + k] = 255 * ((at(i, j)[k] * (1 - a) + at(i + 1, j)[k] * a) * (1 - b) + (at(i, j + 1)[k] * (1 - a) + at(i + 1, j + 1)[k] * a) * b); d.data[(y * 256 + x) * 4 + 3] = 255; }
    c.putImageData(d, 0, 0);
  }, { data: true });
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, envMapIntensity: 1.1 });
  mat.onBeforeCompile = (s) => {
    s.uniforms.uT = U.time; s.uniforms.uNoise = { value: noise };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;varying float vTY;varying vec3 vTP;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTY=position.y;vTP=position+instanceMatrix[3].xyz*.37;float sw=max(position.y-1.6,0.)*.012;transformed.x+=sin(uT*.9+instanceMatrix[3].x)*sw;transformed.z+=cos(uT*.7+instanceMatrix[3].z)*sw;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vTY;varying vec3 vTP;
        uniform sampler2D uNoise;vec3 tn(vec3 p){return (texture2D(uNoise,p.xy)+texture2D(uNoise,p.zy+.37)).xyz*.5;}`)
      .replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
        float leaf=step(1.7,vTY);vec3 na=tn(vTP*.21),nb=tn(vTP*.53+.2);float ln=na.x,lf=nb.y;
        // barglar: chetlari yirtiq siluet va notekis yorug'lik
        if(leaf>.5&&abs(dot(normal,normalize(vViewPosition)))<.62*smoothstep(.36,.66,ln*.5+lf*.5))discard;
        normal=normalize(normal+leaf*(vec3(ln,lf,nb.z)-.5)*1.7);`)
      .replace('#include <color_fragment>', '#include <color_fragment>\n{float q=tn(vTP*.4+.6).x*.6+tn(vTP*.9).y*.4;diffuseColor.rgb*=mix(1.,.25+1.5*smoothstep(.25,.75,q),step(1.7,vTY));}')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*(vec3(1.,.62,.28)*exp(-max(vTY-1.6,0.)*.9)*.75+vec3(.07,.10,.20));');
  };
  lists.forEach((l, i) => [true, false].forEach((near) => { // uzoqdagi daraxtlar soddaroq
    const ix = l.map((_, k) => k).filter((k) => (Math.hypot(l[k].elements[12], l[k].elements[14]) < 44) === near); if (!ix.length) return;
    const m = instanced(treeGeo(i, near ? 2 : 1), mat, ix.map((k) => l[k]), ix.map((k) => cols[i][k])); m.castShadow = near; g.add(m);
  }));
  return g;
}

/* ---------------- chiroqlar ---------------- */
function halo(points: [number, number, number][], size: number, color: string, k: number) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(points.flat(), 3));
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uC: { value: new THREE.Color(color).multiplyScalar(k) }, uS: { value: size } },
    vertexShader: 'uniform float uS;varying float vF;void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(uS*projectionMatrix[1][1]*420./-p.z,150.);vF=exp(p.z*.006);}',
    fragmentShader: 'uniform vec3 uC;varying float vF;void main(){float d=length(gl_PointCoord-.5)*2.;float a=pow(max(1.-d,0.),2.6);gl_FragColor=vec4(uC*a*vF,1.);\n#include <colorspace_fragment>\n}',
  });
  const p = new THREE.Points(g, m); p.frustumCulled = false; return p;
}
function buildLamps() {
  const g = new THREE.Group();
  const pole = mergeGeometries([new THREE.CylinderGeometry(0.035, 0.06, 3.3, 8).translate(0, 1.65, 0), new THREE.CylinderGeometry(0.16, 0.2, 0.14, 10).translate(0, 0.07, 0), new THREE.CylinderGeometry(0.2, 0.05, 0.08, 12).translate(0, 3.62, 0)])!;
  const list = LAMPS.map(([x, z]) => trs(x, 0, z));
  g.add(instanced(pole, X.metal, list), instanced(new THREE.CylinderGeometry(0.11, 0.09, 0.28, 12).translate(0, 3.44, 0), X.lampHead, list));
  const tall = mergeGeometries([new THREE.CylinderGeometry(0.06, 0.11, 8, 8).translate(0, 4, 0), new THREE.BoxGeometry(0.1, 0.08, 2.2).translate(0, 8, 1)])!;
  const sl = STREET.map(([x, z, a]) => trs(x, 0, z, a));
  g.add(instanced(tall, X.metal, sl), instanced(new THREE.BoxGeometry(0.22, 0.07, 0.8).translate(0, 7.93, 1.8), X.lampHead, sl));
  g.add(halo(LAMPS.map(([x, z]) => [x, 3.45, z]), 1.5, '#ffb066', 0.55));
  const v = new THREE.Vector3(); g.add(halo(sl.map((m) => { v.set(0, 7.8, 1.8).applyMatrix4(m); return [v.x, v.y, v.z]; }), 2.4, '#ffa858', 0.6));
  return g;
}

/* ---------------- mashinalar ---------------- */
function buildCars() {
  const g = new THREE.Group(), r = rng(12);
  const prof = (pts: [number, number][], w: number, bevel: number) => {
    const s = new THREE.Shape(); pts.forEach((p, i) => (i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])));
    const e = new THREE.ExtrudeGeometry(s, { depth: w - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2 }); e.translate(0, 0, -w / 2 + bevel); return e;
  };
  const body = prof([[-2.1, 0.32], [2.1, 0.32], [2.15, 0.62], [1.95, 0.8], [0.95, 0.9], [-1.7, 0.95], [-2.12, 0.85]], 1.76, 0.07);
  const cabin = prof([[-1.75, 0.9], [1.0, 0.88], [0.35, 1.36], [-1.05, 1.4]], 1.5, 0.08);
  const wheel = new THREE.CylinderGeometry(0.33, 0.33, 0.22, 16).rotateX(Math.PI / 2);
  const wheels = mergeGeometries([[1.3, 0.8], [1.3, -0.8], [-1.3, 0.8], [-1.3, -0.8]].map(([x, z]) => wheel.clone().translate(x, 0.33, z)))!;
  const front = mergeGeometries([0.62, -0.62].map((z) => new THREE.BoxGeometry(0.08, 0.1, 0.34).translate(2.17, 0.68, z)))!;
  const back = mergeGeometries([0.62, -0.62].map((z) => new THREE.BoxGeometry(0.08, 0.1, 0.36).translate(-2.17, 0.78, z)))!;
  const paint = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.22, metalness: 0.45, envMapIntensity: 1.6 });
  const glass = new THREE.MeshStandardMaterial({ color: '#0b111c', roughness: 0.08, metalness: 0.7, envMapIntensity: 1.8 });
  const tyre = new THREE.MeshStandardMaterial({ color: '#15161a', roughness: 0.8 });
  const C = ['#e8e8ea', '#1a1d24', '#8b9099', '#7d1720', '#1d3a72', '#d9d2c3', '#3c4a44'];
  const parked: THREE.Matrix4[] = [], pc: THREE.Color[] = [];
  ([[-16, 27.2, 0.04], [-22.5, 27, 0.06], [13.5, 27.4, 3.1], [42, 27.6, 0], [30, 2, 1.2], [36, 4, 1.3], [44, -4, 0.3]] as const).forEach(([x, z, a]) => { parked.push(trs(x, 0.02, z, a)); pc.push(new THREE.Color(C[(r() * C.length) | 0])); });
  [body, cabin, wheels].forEach((q, i) => { const m = instanced(q, [paint, glass, tyre][i], parked, i ? undefined : pc); m.castShadow = i < 2; g.add(m); });
  // yo'lda yurayotgan mashinalar
  const N = 18, zero = Array.from({ length: N }, () => new THREE.Matrix4()), mc = zero.map(() => new THREE.Color(C[(r() * C.length) | 0]));
  const moving = [instanced(body, paint, zero, mc), instanced(cabin, glass, zero), instanced(wheels, tyre, zero), instanced(front, new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 5.4, 4.4) }), zero), instanced(back, new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 0.25, 0.15) }), zero)];
  const beam = new THREE.PlaneGeometry(9, 3.4).rotateX(-Math.PI / 2).translate(6.6, 0.06, 0);
  moving.push(instanced(beam, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 vU;void main(){float w=.18+vU.x*.32;float a=smoothstep(w,0.,abs(vU.y-.5))*(1.-vU.x)*(1.-vU.x);gl_FragColor=vec4(vec3(1.,.85,.6)*a*.35,1.);}',
  }), zero));
  moving.forEach((m) => { m.frustumCulled = false; g.add(m); });
  // yo'nalishlar: Bahodir ko'chasi (tirband) va maktab oldidagi ko'cha
  const track = (p: P2[]) => { const cum = [0]; for (let i = 1; i < p.length; i++) cum.push(cum[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return { p, cum, L: cum[cum.length - 1] }; };
  const main = [...MAIN].sort((a, b) => b.length - a.length).map(track), lane = track(ROADS[0][2]);
  const cars = zero.map((_, i) => { const t = i < 3 ? lane : main[i % main.length]; return { t, s: r() * t.L, v: i < 3 ? 6 : 11 + r() * 4, dir: i % 4 < 2 ? 1 : -1, off: i < 3 ? 1.35 : 1.9 + (i % 3) * 1.7 }; });
  const at = ({ p, cum, L }: ReturnType<typeof track>, s: number): P2 => { s = Math.max(0, Math.min(L, s)); let i = 1; while (i < p.length - 1 && cum[i] < s) i++; const t = (s - cum[i - 1]) / (cum[i] - cum[i - 1] || 1); return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t]; };
  const update = (_t: number, dt: number) => {
    cars.forEach((c, i) => {
      c.s = (c.s + c.dir * c.v * dt + c.t.L) % c.t.L;
      const e = Math.min(1, c.s / 14, (c.t.L - c.s) / 14), [x, z] = at(c.t, c.s - 1.5 * c.dir), [x2, z2] = at(c.t, c.s + 1.5 * c.dir), l = Math.hypot(x2 - x, z2 - z) || 1;
      const m = trs((x + x2) / 2 - ((z2 - z) / l) * c.off, 0.02, (z + z2) / 2 + ((x2 - x) / l) * c.off, Math.atan2(-(z2 - z), x2 - x), Math.max(0.001, e));
      moving.forEach((q) => q.setMatrixAt(i, m));
    });
    moving.forEach((q) => { q.instanceMatrix.needsUpdate = true; });
  };
  update(0, 0);
  return { group: g, update };
}
export const fogColor = new THREE.Color().setRGB(...FOG_RGB);
