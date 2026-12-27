import * as THREE from 'three';
import { SITE } from '../config';
import { NOISE, SKY, FOG_RGB } from './glsl';
import { U, X } from './materials';
import { Builder, canvasTex, instanced, rng, roundRect, slabGeo, trs, metreUV } from './util';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const L = SITE.lake, F = SITE.fountain, G = SITE.ground, R = SITE.ring;
/** Ko'l qirg'og'i: burchak bo'yicha organik shakl. */
const lakeAt = (a: number, k = 0): [number, number] => {
  const w = 1 + 0.07 * Math.sin(a * 3 + 0.6) + 0.05 * Math.sin(a * 5 + 2);
  return [L.x + Math.cos(a) * (L.rx * w + k), L.z + Math.sin(a) * (L.rz * w + k)];
};
const lakePts = (k: number) => Array.from({ length: 96 }, (_, i) => new THREE.Vector2(...lakeAt((i / 96) * Math.PI * 2, k)));
const inLake = (x: number, z: number, k: number) => {
  const a = Math.atan2((z - L.z) / L.rz, (x - L.x) / L.rx), [px, pz] = lakeAt(a, k);
  return Math.hypot(x - L.x, z - L.z) < Math.hypot(px - L.x, pz - L.z);
};

/* bog' yo'laklari */
const curve = (p: [number, number][], closed = false) => new THREE.CatmullRomCurve3(p.map(([x, z]) => new THREE.Vector3(x, 0, z)), closed, 'catmullrom', 0.5);
const PATHS: { c: THREE.CatmullRomCurve3; w: number }[] = [
  { c: curve(lakePts(5).filter((_, i) => i % 8 === 0).map((p) => [p.x, p.y]), true), w: 3 },
  { c: curve([[17, 6], [24, 4], [30, 6]]), w: 3.2 },
  { c: curve([[-17, -10], [-30, -24], [-24, -46], [2, -52], [22, -38], [38, -32]]), w: 2.6 },
  { c: curve([[0, -17], [-4, -30], [10, -42], [4, -62], [26, -74], [58, -66], [70, -44], [66, -28]]), w: 2.6 },
  { c: curve([[-30, -24], [-50, -18], [-56, -44], [-44, -68], [-16, -72], [4, -62]]), w: 2.4 },
  { c: curve([[-17, 4], [-34, 0], [-56, -2], [-60, -18], [-50, -18]]), w: 2.4 },
];
export const PAVILIONS: [number, number, number][] = [[-24, -46, 0.4], [10, -42, -0.5], [58, -66, 0.2], [-56, -44, 1.1], [84, -40, -0.8]];
const samples = PATHS.flatMap((p) => p.c.getSpacedPoints(70).map((q) => ({ x: q.x, z: q.z, w: p.w / 2 })));

const ringPath = (() => { const s = roundRect(R.x1 - R.x0, R.z1 - R.z0, R.r, (R.x0 + R.x1) / 2, (R.z0 + R.z1) / 2); return s; })();
const ringPts = ringPath.getSpacedPoints(260);

const LAMPS: [number, number][] = [];
PATHS.forEach((p, k) => { const n = Math.round(p.c.getLength() / 13); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, q = p.c.getPointAt(t), d = p.c.getTangentAt(t), s = (i + k) % 2 ? 1 : -1; LAMPS.push([q.x - d.z * s * (p.w / 2 + 0.5), q.z + d.x * s * (p.w / 2 + 0.5)]); } });
[-7.4, 7.4].forEach((x) => [15, 22].forEach((z) => LAMPS.push([x, z])));
[[-50, 7], [-35, 7], [-21, 7], [-50, 33], [-35, 33], [-21, 33]].forEach((p) => LAMPS.push(p as [number, number]));
const lampOk = LAMPS.filter(([x, z]) => !inLake(x, z, 2) && !(Math.abs(x) < 14 && Math.abs(z) < 14));
const STREET: [number, number, number][] = [];
for (let i = 0; i < 260; i += 9) { const a = ringPts[i], b = ringPts[(i + 1) % 260], l = Math.hypot(b.x - a.x, b.y - a.y) || 1; STREET.push([a.x + ((b.y - a.y) / l) * 6, a.y - ((b.x - a.x) / l) * 6, Math.atan2(b.y - a.y, -(b.x - a.x))]); }

export interface Site { group: THREE.Group; update: (t: number, dt: number) => void }

export function buildSite(low: boolean): Site {
  const group = new THREE.Group();
  const cars = buildCars();
  group.add(buildGround(low), buildFar(), buildCampus(), buildTrees(low), buildLamps(), cars.group, buildLake(), buildFountain());
  return { group, update: cars.update };
}

/* ---------------- yer: yo'l, maysazor va chiroq dog'lari bitta teksturada ---------------- */
function buildGround(low: boolean) {
  const N = low ? 2048 : 4096, k = N / G.size, X0 = G.cx - G.size / 2, Z0 = G.cz - G.size / 2;
  const T = (g: CanvasRenderingContext2D, s: number) => g.setTransform(s, 0, 0, s, -X0 * s, -Z0 * s);
  const line = (g: CanvasRenderingContext2D, pts: { x: number; z: number }[], w: number, c: string, dash?: number[]) => {
    g.strokeStyle = c; g.lineWidth = w; g.lineCap = dash ? 'butt' : 'round'; g.lineJoin = 'round'; g.setLineDash(dash ?? []);
    g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p.x, p.z) : g.moveTo(p.x, p.z))); g.stroke(); g.setLineDash([]);
  };
  const ring = [...ringPts, ringPts[0], ringPts[1]].map((p) => ({ x: p.x, z: p.y }));
  const map = canvasTex(N, N, (g) => {
    const r = rng(8);
    g.fillStyle = '#4c4a4b'; g.fillRect(0, 0, N, N); T(g, k);
    g.fillStyle = '#3c5a34'; g.beginPath(); ring.forEach((p, i) => (i ? g.lineTo(p.x, p.z) : g.moveTo(p.x, p.z))); g.fill();
    for (let i = 0; i < 1400; i++) { g.fillStyle = r() > 0.5 ? 'rgba(90,130,60,.10)' : 'rgba(20,45,25,.12)'; g.beginPath(); g.ellipse(R.x0 + r() * (R.x1 - R.x0), R.z0 + r() * (R.z1 - R.z0), 1 + r() * 6, 1 + r() * 3, r() * 3, 0, 7); g.fill(); }
    // gulzorlar
    for (let i = 0; i < 26; i++) { const s = samples[(r() * samples.length) | 0]; g.fillStyle = ['#8c4a66', '#b58a3e', '#7a4f97'][i % 3]; g.globalAlpha = 0.6; g.beginPath(); g.ellipse(s.x + 3.4, s.z + 2.6, 1.8, 0.9, r() * 3, 0, 7); g.fill(); g.globalAlpha = 1; }
    line(g, ring, R.w + 5, '#8d8780'); line(g, ring, R.w + 0.5, '#b9b4aa'); line(g, ring, R.w, '#2d2f36');
    line(g, ring, 0.18, '#d8d4c4', [3, 4]); line(g, ring, 0.0, '#000');
    PATHS.forEach((p) => { const q = p.c.getSpacedPoints(160); line(g, q, p.w + 0.5, '#d9cdb8'); line(g, q, p.w, '#a3917a'); });
    // qirg'oq
    g.fillStyle = '#c9bda8'; g.beginPath(); lakePts(1.5).forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); g.fill();
    // kirish yo'li va avtoturargoh
    const P = SITE.parking;
    g.fillStyle = '#b9b4aa'; g.fillRect(P.x0 - 0.4, P.z0 - 0.4, P.x1 - P.x0 + 0.8, P.z1 - P.z0 + 0.8);
    g.fillStyle = '#33353c'; g.fillRect(P.x0, P.z0, P.x1 - P.x0, P.z1 - P.z0); g.fillRect(-39, P.z1 - 1, 8, R.z1 - P.z1 - 3); g.fillRect(-5, 26, 10, 20);
    g.fillStyle = '#ddd9cc';
    for (let i = 0; i <= 10; i++) [P.z0 + 0.6, 17.4, P.z1 - 5.6].forEach((z) => g.fillRect(P.x0 + 0.5 + i * 2.9, z, 0.13, 5));
    for (let i = 0; i < 9; i++) g.fillRect(-4.4 + i * 1.05, 42.2, 0.55, 3.2);
  }, { clamp: true });
  const M = 1024, km = M / G.size;
  const glow = canvasTex(M, M, (g) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, M, M); T(g, km); g.globalCompositeOperation = 'lighter';
    const pool = (x: number, z: number, rad: number, c: string) => { const q = g.createRadialGradient(x, z, 0, x, z, rad); q.addColorStop(0, c); q.addColorStop(0.35, c.replace(/[\d.]+\)$/, (a) => `${parseFloat(a) * 0.42})`)); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - rad, z - rad, rad * 2, rad * 2); };
    lampOk.forEach(([x, z]) => pool(x, z, 7.5, 'rgba(255,170,90,.75)'));
    STREET.forEach(([x, z]) => pool(x, z, 12, 'rgba(255,160,80,.7)'));
    PAVILIONS.forEach(([x, z]) => pool(x, z, 8, 'rgba(255,180,100,.8)'));
    pool(0, 20, 15, 'rgba(255,185,120,.6)');
    for (let i = 0; i < 4; i++) { const a = (i / 4) * 6.283; pool(Math.cos(a) * 17, Math.sin(a) * 17, 13, 'rgba(120,170,230,.32)'); }
  }, { clamp: true });

  const s = new THREE.Shape([[X0, Z0], [X0 + G.size, Z0], [X0 + G.size, Z0 + G.size], [X0, Z0 + G.size]].map((p) => new THREE.Vector2(p[0], p[1])));
  s.holes.push(new THREE.Path(lakePts(0)));
  const geo = new THREE.ShapeGeometry(s), pos = geo.attributes.position, uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) { uv[i * 2] = (pos.getX(i) - X0) / G.size; uv[i * 2 + 1] = 1 - (pos.getY(i) - Z0) / G.size; }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.rotateX(Math.PI / 2);
  const nrm = geo.attributes.normal; for (let i = 0; i < nrm.count; i++) nrm.setXYZ(i, 0, 1, 0);
  const mat = new THREE.MeshStandardMaterial({ map, emissiveMap: glow, emissive: '#ffffff', roughness: 0.95, side: THREE.DoubleSide, envMapIntensity: 0.8 });
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vG;').replace('#include <project_vertex>', '#include <project_vertex>\nvG=transformed.xz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vG;${NOISE}`)
      .replace('#include <map_fragment>', '#include <map_fragment>\nfloat gd=vn(vG*3.1)*.5+vn(vG*11.)*.5;diffuseColor.rgb*=.62+.75*gd;')
      .replace('#include <normal_fragment_begin>', 'vec3 normal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);vec3 nonPerturbedNormal=normal;float faceDirection=1.;')
      // chiroq dog'i yerning o'z rangini yoritadi, ustiga bo'yalmaydi
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance*=diffuseColor.rgb*2.1;');
  };
  const m = new THREE.Mesh(geo, mat); m.receiveShadow = true;
  return m;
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

/* ---------------- maktab hovlisi: supa, darvoza, panjara, ayvonchalar ---------------- */
function buildCampus() {
  const b = new Builder(), g = new THREE.Group();
  // supa va issiq qirra chirog'i
  b.add(slabGeo(roundRect(33, 31, 5, 0, 0.5), 0.2, 0.03), X.paver, 0, 0.02, 0);
  b.add(slabGeo(roundRect(25.4, 24.4, 3.2, 0, 0.4), 0.2, 0.03), X.paver, 0, 0.2, 0);
  for (const [w, d, r, cz, y] of [[33.1, 31.1, 5.05, 0.5, 0.08], [25.5, 24.5, 3.25, 0.4, 0.27]] as const) b.add(tubeRect(w, d, r, 0.022, cz), X.warm, 0, y, 0);
  // darvozaga boradigan yo'l
  b.add(slabGeo(roundRect(9.4, 12, 0.6, 0, 20.4), 0.1, 0.02), X.paver, 0, 0.02, 0);
  [-4.5, 4.5].forEach((x) => b.box(0.05, 0.05, 11, X.warm, x, 0.1, 20.4, 0));
  // darvoza: maktabning haqiqiy darvozasidagi kabi naqshli panellar, bronza ishlovda
  const z = SITE.gateZ;
  [[-17, 20], [17, 20]].forEach(([x, w]) => {
    b.box(w, 0.45, 0.4, X.step, x, 0, z);
    const n = Math.round(w / 2.5);
    for (let i = 0; i < n; i++) { const px = x - w / 2 + (i + 0.5) * (w / n); b.box(w / n - 0.14, 1.35, 0.06, X.bronze, px, 0.5, z, 0.02); b.box(0.09, 1.6, 0.12, X.metal, px - w / n / 2, 0.42, z); }
    b.box(w, 0.05, 0.12, X.warm, x, 1.9, z, 0);
  });
  [-6.6, 6.6].forEach((x) => { b.box(0.8, 2.7, 0.8, X.dark, x, 0, z, 0.05); b.box(0.86, 0.06, 0.86, X.warm, x, 2.35, z, 0); b.box(0.9, 0.12, 0.9, X.bronzePlain, x, 2.7, z, 0.03); });
  // ochiq turgan tabaqalar
  [-1, 1].forEach((s) => b.at(s * 6.2, 0.1, z, s * 1.25, () => {
    for (let i = 0; i < 15; i++) { const h = 1.75 + 0.45 * Math.sin((i / 14) * Math.PI * 0.5); b.box(0.035, h, 0.035, X.metal, -s * (0.15 + i * 0.27), 0, 0, 0); }
    [0.12, 1.1, 1.7].forEach((y) => b.box(4.05, 0.05, 0.05, X.metal, -s * 2.05, y, 0, 0));
  }));
  // gultuvaklar va skameykalar
  const green = new THREE.MeshStandardMaterial({ color: '#2f5a37', roughness: 0.9 });
  [[-10, 13.6], [10, 13.6], [-14.2, 6], [14.2, -6], [-14.2, -6]].forEach(([x, pz]) => { b.box(2.6, 0.5, 0.8, X.bronzePlain, x, 0.2, pz, 0.06); for (let i = 0; i < 5; i++) b.ball(0.36, green, x - 1 + i * 0.5, 0.85, pz + (i % 2 ? 0.08 : -0.08), 0.9, 10); });
  [[-7, 17.5], [7, 17.5], [-7, 20.5], [7, 20.5]].forEach(([x, pz]) => { b.box(0.5, 0.07, 1.8, X.slat, x, 0.5, pz); b.box(0.4, 0.45, 0.08, X.metal, x, 0.05, pz - 0.7); b.box(0.4, 0.45, 0.08, X.metal, x, 0.05, pz + 0.7); });
  // bog' ayvonchalari
  PAVILIONS.forEach(([x, pz, ry]) => b.at(x, 0, pz, ry, () => {
    b.add(slabGeo(roundRect(6.4, 5.2, 0.8), 0.25, 0.03), X.step);
    for (const sx of [-2.6, 2.6]) for (const sz of [-2, 2]) b.box(0.18, 2.8, 0.18, X.bronzePlain, sx, 0.25, sz, 0.02);
    b.add(slabGeo(roundRect(7, 5.8, 0.9), 0.22, 0.04), X.dark, 0, 3.05, 0);
    b.add(tubeRect(6.9, 5.7, 0.85, 0.03, 0), X.warm, 0, 3.02, 0);
    b.box(4.6, 0.05, 3.4, X.warm, 0, 3.0, 0, 0);
    for (let i = 0; i < 16; i++) b.box(0.07, 2.7, 0.12, X.slat, -2.4 + i * 0.32, 0.3, -2.1, 0);
    b.box(3.6, 0.08, 0.5, X.slat, 0, 0.7, -1.6); b.box(3.4, 0.42, 0.4, X.metal, 0, 0.27, -1.6);
  }));
  // ko'l bo'yidagi yog'och ko'prikcha
  b.box(9, 0.14, 4.4, X.slat, L.x - L.rx + 1.2, 0.06, 5, 0.02); b.box(9, 0.04, 0.05, X.warm, L.x - L.rx + 1.2, 0.2, 7.15, 0); b.box(9, 0.04, 0.05, X.warm, L.x - L.rx + 1.2, 0.2, 2.85, 0);
  // ko'l qirg'og'i toshi
  const shore = new THREE.CatmullRomCurve3(lakePts(0.15).map((p) => new THREE.Vector3(p.x, 0.02, p.y)), true);
  b.add(metreUV(new THREE.TubeGeometry(shore, 200, 0.34, 7, true)), X.step);
  g.add(b.build());
  return g;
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
function buildTrees(low: boolean) {
  const r = rng(2024), lists: THREE.Matrix4[][] = [[], [], []], cols: THREE.Color[][] = [[], [], []], P = SITE.parking, pts: [number, number][] = [];
  const target = low ? SITE.trees * 0.6 : SITE.trees;
  let guard = 0;
  const put = (x: number, z: number, s: number) => {
    const k = r() < 0.2 ? 2 : r() < 0.5 ? 1 : 0;
    lists[k].push(trs(x, 0, z, r() * 6.28, s, s * (0.9 + r() * 0.3), s));
    const hue = r(); cols[k].push(new THREE.Color().setRGB(0.8 + hue * 0.5, 0.85 + r() * 0.35, 0.75 + r() * 0.3)); pts.push([x, z]);
  };
  // darvoza oldidagi ikki qator (haqiqiy maktabda ham kirishda daraxtlar bor)
  [16.5, 22, 27].forEach((x) => put(x, 29.5, 1.0 + r() * 0.2)); [-46, -42].forEach((x) => put(x, 37, 1.1));
  for (const s of STREET) if (!(s[0] > -48 && s[0] < 16 && s[1] > 30)) put(s[0] + (r() - 0.5) * 3 + 3.5 * Math.sign(s[0] - 10), s[1] + 2, 1.1);
  while (pts.length < target && guard++ < 20000) {
    const x = R.x0 + r() * (R.x1 - R.x0), z = R.z0 + r() * (R.z1 - R.z0);
    if (Math.abs(x) < 25 && z > -25 && z < 29) continue;
    if (z > 26 && x > -46 && x < 17) continue; // ko'chadan maktabga ko'rinish ochiq
    if (x < -20 && x > -50 && z > -9 && z < 9) continue;
    if (inLake(x, z, 7.5)) continue;
    if (x > P.x0 - 3 && x < P.x1 + 3 && z > P.z0 - 3) continue;
    const ex = Math.min(x - R.x0, R.x1 - x), ez = Math.min(z - R.z0, R.z1 - z); if (ex < 9 || ez < 9 || (ex < 22 && ez < 22 && Math.hypot(22 - ex, 22 - ez) > 14)) continue;
    // ko'ldan maktabga qaragan yo'nalish ochiq qoladi
    if (x > 14 && x < 40 && Math.abs(z - 5) < 11) continue;
    if (samples.some((s) => Math.hypot(s.x - x, s.z - z) < s.w + 1.4)) continue;
    if (PAVILIONS.some((p) => Math.hypot(p[0] - x, p[1] - z) < 6.5)) continue;
    if (pts.some((p) => Math.hypot(p[0] - x, p[1] - z) < 2.5)) continue;
    put(x, z, 0.8 + r() * 0.75);
  }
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
  const list = lampOk.map(([x, z]) => trs(x, 0, z));
  g.add(instanced(pole, X.metal, list), instanced(new THREE.CylinderGeometry(0.11, 0.09, 0.28, 12).translate(0, 3.44, 0), X.lampHead, list));
  const tall = mergeGeometries([new THREE.CylinderGeometry(0.06, 0.11, 8, 8).translate(0, 4, 0), new THREE.BoxGeometry(2.2, 0.08, 0.1).translate(1, 8, 0)])!;
  const sl = STREET.map(([x, z, a]) => trs(x, 0, z, a - Math.PI / 2));
  g.add(instanced(tall, X.metal, sl), instanced(new THREE.BoxGeometry(0.8, 0.07, 0.22).translate(1.8, 7.93, 0), X.lampHead, sl));
  g.add(halo(lampOk.map(([x, z]) => [x, 3.45, z]), 1.5, '#ffb066', 0.55));
  const v = new THREE.Vector3(); g.add(halo(sl.map((m) => { v.set(1.8, 7.8, 0).applyMatrix4(m); return [v.x, v.y, v.z]; }), 2.4, '#ffa858', 0.6));
  return g;
}

/* ---------------- mashinalar ---------------- */
function buildCars() {
  const g = new THREE.Group(), r = rng(12), P = SITE.parking;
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
  [P.z0 + 3.1, 19.9, P.z1 - 3.1].forEach((z, k) => { for (let i = 0; i < 10; i++) if (r() > 0.28) { parked.push(trs(P.x0 + 1.95 + i * 2.9 + (r() - 0.5) * 0.2, 0.02, z + (r() - 0.5) * 0.4, k % 2 ? Math.PI / 2 : -Math.PI / 2)); pc.push(new THREE.Color(C[(r() * C.length) | 0])); } });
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
  const cars = zero.map((_, i) => ({ s: i / N + r() * 0.03, v: 0.0135 + r() * 0.004, dir: i % 2 ? 1 : -1 }));
  const off = R.w / 4, n = ringPts.length - 1;
  const at = (s: number) => { const f = (((s % 1) + 1) % 1) * n, i = Math.floor(f), a = ringPts[i], b = ringPts[(i + 1) % n], t = f - i; return [a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t]; };
  const update = (_t: number, dt: number) => {
    cars.forEach((c, i) => {
      c.s += c.dir * c.v * dt;
      const [x, z] = at(c.s), [x2, z2] = at(c.s + c.dir * 0.006), a = Math.atan2(-(z2 - z), x2 - x), l = Math.hypot(x2 - x, z2 - z) || 1;
      const m = trs(x - ((z2 - z) / l) * off, 0.02, z + ((x2 - x) / l) * off, a);
      moving.forEach((q) => q.setMatrixAt(i, m));
    });
    moving.forEach((q) => { q.instanceMatrix.needsUpdate = true; });
  };
  update(0, 0);
  return { group: g, update };
}

/* ---------------- ko'l va musiqiy favvora ---------------- */
const RAINBOW = /* glsl */ `vec3 rb(float h){vec3 c=clamp(abs(mod(h*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);return c*c*(3.-2.*c);}`;
const JETH = /* glsl */ `float jet(float i,float t){
  float a=pow(.5+.5*sin(i*.21-t*1.5),2.)*6.2,b=pow(.5+.5*sin(i*.085+t*.8),3.)*5.,c=pow(.5+.5*sin(i*.63+t*2.3),4.)*1.6;
  return 1.6+(a+b+c)*(.72+.28*sin(t*.35));}`;
const LEVEL = -0.12;

function buildLake() {
  const geo = new THREE.ShapeGeometry(new THREE.Shape(lakePts(0.3)), 1); geo.rotateX(Math.PI / 2);
  const mat = new THREE.ShaderMaterial({
    transparent: true, side: THREE.DoubleSide,
    uniforms: { uT: U.time, uC: { value: new THREE.Vector3(L.x, F.radius, L.z) } },
    vertexShader: 'varying vec3 vW;void main(){vW=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}',
    fragmentShader: `varying vec3 vW;uniform float uT;uniform vec3 uC;${NOISE}${SKY}${RAINBOW}${JETH}
      float hgt(vec2 p){return vn(p*.55+vec2(uT*.35,uT*.2))*.6+vn(p*1.5-vec2(uT*.5,-uT*.4))*.28+vn(p*3.7+uT*.8)*.11;}
      void main(){
        vec2 p=vW.xz;vec3 V=normalize(cameraPosition-vW);float dist=length(cameraPosition-vW);
        vec2 q=p-uC.xz;float rad=length(q),an=atan(q.y,q.x);
        float e=.12;float h0=hgt(p);vec2 gr=vec2(hgt(p+vec2(e,0.))-h0,hgt(p+vec2(0.,e))-h0)/e;
        float ring=sin((rad-uC.y)*3.2-uT*5.)*exp(-abs(rad-uC.y)*.32)*.5;gr+=normalize(q+1e-4)*ring*.5;
        vec3 n=normalize(vec3(-gr.x*.26,1.,-gr.y*.26));n=normalize(mix(vec3(0.,1.,0.),n,1./(1.+dist*.006)));
        vec3 R=reflect(-V,n);R.y=abs(R.y);float fr=.04+.96*pow(1.-max(dot(n,V),0.),5.);
        vec3 c=vec3(.006,.022,.045)+skyCol(R)*(.18+fr*.95);
        // favvora rangi suv yuzasiga tarqaladi
        float ai=an>3.14159-1.14159?an-6.28318:an;
        float a0=mod(an-(3.14159+${F.from.toFixed(2)})+6.28318,6.28318);float idx=clamp(a0/${(F.to - F.from).toFixed(2)},0.,1.);
        float inArc=step(a0,${(F.to - F.from).toFixed(2)});
        vec2 ap=uC.xz+uC.y*vec2(cos(3.14159+${F.from.toFixed(2)}+idx*${(F.to - F.from).toFixed(2)}),sin(3.14159+${F.from.toFixed(2)}+idx*${(F.to - F.from).toFixed(2)}));
        float da=length(p-ap)*mix(1.5,1.,inArc);float hh=jet(idx*${F.jets}.,uT);
        vec3 col=rb(idx*.9+uT*.05);float sp=.55+.9*pow(max(n.x*.5+n.z*.5+.5,0.),3.);
        c+=col*(exp(-da*.30)*.42+exp(-da*1.4)*1.1)*(.35+hh*.09)*sp;
        c+=vec3(1.,.62,.32)*pow(max(dot(R,normalize(vec3(-.9,.16,.1))),0.),60.)*.9;
        gl_FragColor=vec4(c,.62);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const m = new THREE.Mesh(geo, mat); m.position.y = LEVEL; m.renderOrder = 2;
  return m;
}
function buildFountain() {
  const n = F.jets, geo = new THREE.InstancedBufferGeometry(), base = new THREE.PlaneGeometry(1, 1, 1, 10); base.translate(0, 0.5, 0);
  geo.index = base.index; geo.setAttribute('position', base.attributes.position); geo.setAttribute('uv', base.attributes.uv);
  const at = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const a = Math.PI + F.from + (i / (n - 1)) * (F.to - F.from); at.set([L.x + Math.cos(a) * F.radius, L.z + Math.sin(a) * F.radius, i], i * 3); }
  geo.setAttribute('aJ', new THREE.InstancedBufferAttribute(at, 3)); geo.instanceCount = n;
  const make = (mirror: boolean, mist: boolean) => {
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uT: U.time },
      vertexShader: `attribute vec3 aJ;uniform float uT;varying vec2 vU;varying float vI,vH;${JETH}
        void main(){float h=jet(aJ.z,uT);vU=uv;vI=aJ.z;vH=h;
          vec3 b=vec3(aJ.x,${LEVEL.toFixed(2)},aJ.y);vec2 d=normalize(cameraPosition.xz-b.xz);vec2 r=vec2(-d.y,d.x);
          float w=${mist ? '3.6' : '.62+uv.y*.5'};float y=position.y*h*${mist ? '.62' : '1.'};
          vec3 p=b;p.xz+=r*position.x*w;p.y+=${mirror ? '-' : ''}y;
          ${mirror ? 'p.xz+=r*(sin(y*3.1+uT*4.+aJ.z)*.16+sin(y*1.3-uT*2.5)*.2)*(.3+y*.12);' : 'p.x+=y*y*.004*sin(uT*.4);'}
          gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader: `uniform float uT;varying vec2 vU;varying float vI,vH;${NOISE}${RAINBOW}
        void main(){vec3 c=rb(vI/${n}.*.9+uT*.05);float x=abs(vU.x-.5)*2.;float a;
          ${mist ? 'a=exp(-x*x*4.)*pow(1.-vU.y,2.2)*smoothstep(0.,.05,vU.y)*.085*smoothstep(1.,.7,x);c=mix(c,vec3(.8,.85,1.),.25);'
          : `float s=vn(vec2(vU.x*9.+vI*3.,vU.y*vH*2.4-uT*7.));float core=exp(-x*x*9.);
          a=(core*.85+exp(-x*x*2.6)*.22*s)*(1.-pow(vU.y,3.))*(.55+.6*s)*smoothstep(1.,.75,x);
          a+=smoothstep(.72,1.,vU.y)*(1.-smoothstep(.93,1.,vU.y))*s*.5*(1.-x);
          c=mix(c,vec3(1.),core*core*.38*(1.-vU.y*.6))*1.15;`}
          gl_FragColor=vec4(c*a*${mirror ? '1.15*(1.-vU.y*.5)' : '1.05'},1.);
          #include <colorspace_fragment>
        }`,
    });
    const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.renderOrder = mirror ? 1 : 3; return m;
  };
  const g = new THREE.Group(); g.add(make(true, false), make(false, false), make(false, true));
  return g;
}
export const fogColor = new THREE.Color().setRGB(...FOG_RGB);

