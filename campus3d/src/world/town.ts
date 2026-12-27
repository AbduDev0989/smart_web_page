import * as THREE from 'three';
import { NOISE } from './glsl';
import { BUILDINGS, PITCHES, ROADS, type P2 } from './geo';
import { instanced, metreUV, rng, trs } from './util';

/* Mahalla: yirik binolar OpenStreetMap konturidan, maktab yonidagilar dron kadridan,
   qolgan xususiy uylar haqiqiy ko'chalar orasiga to'ldirib chiqilgan. */
const seg = (x: number, z: number, a: P2, b: P2) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
export const roadGap = (x: number, z: number) => { let m = 1e9; for (const [, w, p] of ROADS) for (let i = 1; i < p.length; i++) { const d = seg(x, z, p[i - 1], p[i]) - w / 2; if (d < m) m = d; } return m; };
const near = (x: number, z: number, p: P2[], r: number) => { let inside = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { if (seg(x, z, p[i], p[j]) < r) return true; if (p[i][1] > z !== p[j][1] > z && x < ((p[j][0] - p[i][0]) * (z - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) inside = !inside; } return inside; };
/** Bog', stadion va maktab atrofi: bu yerga tasodifiy uy qo'yilmaydi. */
export const PARK = { x0: -90, x1: 94, z0: 38, z1: 205 };
const keep = (x: number, z: number) => (x > PARK.x0 - 4 && x < 180 && z > 30 && z < PARK.z1 + 6) || (x > -64 && x < 104 && z > -76 && z < 38);

export interface Block { x: number; z: number; w: number; d: number; h: number; ry?: number; wall: string; roof: string; rh?: number; lit?: number }
/** Maktabning bevosita qo'shnilari (dron kadri bo'yicha). */
const NEIGHBOURS: Block[] = [
  { x: -44, z: -9, w: 21, d: 9, h: 6.8, wall: '#7fc3c4', roof: '#7d2740', rh: 1.6 }, { x: -37, z: 1.5, w: 8, d: 12, h: 7.2, wall: '#e6cdb8', roof: '#7d2740', rh: 1.2 }, // bog'cha
  { x: -24.5, z: 11, w: 9.5, d: 8, h: 3.1, wall: '#e2cdb9', roof: '#9ba0a2', rh: 0.8 }, { x: -23.5, z: -3, w: 8, d: 13, h: 3.1, wall: '#cdbda6', roof: '#a8a59c', rh: 1.1 }, { x: -24, z: -18, w: 12, d: 9, h: 3.2, wall: '#cbb9a0', roof: '#8d8a84', rh: 1.2 },
  { x: -38, z: 14.5, w: 10, d: 5, h: 2.8, wall: '#b9bcc0', roof: '#8f979f', rh: 0.4 },
  { x: 19, z: -24, w: 20, d: 13, h: 3.6, wall: '#cfc4b2', roof: '#b3a995', rh: 1.0 }, // ombor
  { x: 59, z: 9.5, w: 17, d: 17, h: 3.6, wall: '#d8cdb9', roof: '#b9ad97', rh: 0.9 }, { x: 47, z: -16, w: 15, d: 9, h: 3.2, wall: '#d6c39e', roof: '#8a7d6d', rh: 1.3 }, { x: 76, z: 13, w: 21, d: 8, h: 3.4, wall: '#c9c9c4', roof: '#9fb0c2', rh: 1.0 },
  { x: 33, z: 10, w: 4, d: 4, h: 2.6, wall: '#d9d0c0', roof: '#a19c92', rh: 0.5 }, { x: 36, z: 41, w: 7, d: 4, h: 3, wall: '#8fa9c4', roof: '#5c86b5', rh: 0.5 }, { x: 27, z: 40.5, w: 11, d: 4, h: 2.8, wall: '#d8d2c4', roof: '#b9b2a2', rh: 0.4 },
  { x: -8, z: -28, w: 14, d: 7, h: 3, wall: '#c8b79c', roof: '#97938a', rh: 1 }, { x: -48, z: -30, w: 15, d: 11, h: 3.4, wall: '#d9c9ae', roof: '#6f87a5', rh: 1.4 }, { x: -22, z: -42, w: 14, d: 12, h: 3.3, wall: '#cfbfa5', roof: '#a39f96', rh: 1.3 }, { x: 90, z: -14, w: 12, d: 9, h: 3.2, wall: '#cfc2ab', roof: '#a59f93', rh: 1.2 }, { x: 60, z: -72, w: 40, d: 7, h: 3.4, wall: '#d6d2c8', roof: '#b7c2cc', rh: 1.2 }, { x: -2, z: -58, w: 13, d: 11, h: 3.3, wall: '#c9b99f', roof: '#8e8b85', rh: 1.3 }, { x: -44, z: -58, w: 16, d: 13, h: 3.4, wall: '#d5c4a8', roof: '#a7a299', rh: 1.4 },
];

function wallMat(inst: boolean) {
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9, envMapIntensity: 0.9 });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vTw;varying float vTs;varying vec2 vTn;`).replace('#include <begin_vertex>', inst
      ? `#include <begin_vertex>\nvec3 sc=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
         vTw=vec3(abs(normal.x)>.5?position.z*sc.z+sc.z*.5:position.x*sc.x+sc.x*.5,position.y*sc.y,abs(normal.x)>.5?sc.z:sc.x);vTs=instanceMatrix[3].x*1.37+instanceMatrix[3].z*.71+normal.x*3.+normal.z*7.;vTn=vec2(abs(normal.y),0.);`
      : `#include <begin_vertex>\nvTw=vec3(uv.x+200.,uv.y,1e4);vTs=floor(position.x*.05)+normal.x*3.+normal.z*7.;vTn=vec2(abs(normal.y),0.);`);
    if (!inst) s.defines = { ...(s.defines ?? {}), USE_UV: '' };
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vTw;varying float vTs;varying vec2 vTn;${NOISE}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      if(vTn.x<.5){ // derazalar: 3.1 m qadam, 3.3 m qavat
        vec2 c=vec2(vTw.x/3.1,vTw.y/3.3),i=floor(c),f=fract(c);float ok=step(1.1,vTw.x)*step(vTw.x,vTw.z-1.1);
        vec2 q=abs(f-vec2(.5,.5))-vec2(.21,.22);float w=smoothstep(.02,-.01,max(q.x,q.y))*ok;float fr=smoothstep(.055,.035,max(q.x,q.y))*ok;
        float r=h21(i+floor(vTs*3.17));float cr=smoothstep(.012,.02,abs(f.x-.5));
        diffuseColor.rgb=mix(diffuseColor.rgb*(.78+.3*vn(vTw.xy*1.7+vTs)),vec3(.75),fr*.8);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.03,.045,.07),w*cr);
        totalEmissiveRadiance+=w*cr*step(.70,r)*mix(vec3(1.,.56,.22),vec3(1.,.82,.58),h11(r*91.))*(.55+.6*h11(r*37.));
        totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.55,.25)*exp(-vTw.y*.9)*.10;
      }`);
  };
  return m;
}
const prism = () => { // birlik ikki nishabli tom: x bo'ylab konyok
  const g = new THREE.BufferGeometry(), a = [-0.5, 0, 0.5], b = [0.5, 0, 0.5], c = [0.5, 0, -0.5], d = [-0.5, 0, -0.5], e = [-0.5, 1, 0], f = [0.5, 1, 0];
  g.setAttribute('position', new THREE.Float32BufferAttribute([a, b, f, a, f, e, c, d, e, c, e, f, d, a, e, b, c, f].flat(), 3)); g.computeVertexNormals(); return g;
};
export function buildTown(low: boolean) {
  const g = new THREE.Group(), r = rng(77), houses: Block[] = [], R = low ? 300 : 430;
  const WALL = ['#d8c9b0', '#cbb99c', '#e0d6c6', '#c2ad8e', '#d9d3c8', '#b8a88f', '#cfd3cf'], ROOF = ['#8f8c86', '#a7a298', '#77787c', '#5f7ea6', '#8aa0b5', '#6e3a36', '#9d8f7c', '#b9b6ae'];
  const osm = BUILDINGS.map(([, p]) => p);
  for (let gx = -R; gx < R; gx += 17) for (let gz = -R; gz < R; gz += 15) {
    const x = gx + (r() - 0.5) * 5, z = gz + (r() - 0.5) * 4, k = r(), w = 9 + r() * 5, d = 7 + r() * 4.5;
    if (Math.hypot(x, z) > R || k < 0.13 || keep(x, z) || roadGap(x, z) < 6.5) continue;
    if (osm.some((p) => near(x, z, p, 9)) || PITCHES.some((p) => near(x, z, p, 9)) || (x < -95 && z > 150 && z > -x * 0.4 + 120)) continue;
    houses.push({ x, z, w, d, h: r() < 0.16 ? 6.4 : 3.1 + r() * 0.5, ry: 0.05 * (r() - 0.5) + (r() < 0.3 ? Math.PI / 2 : 0), wall: WALL[(r() * WALL.length) | 0], roof: ROOF[(r() * ROOF.length) | 0], rh: 0.7 + r() * 1.1 });
  }
  const wall = wallMat(true), roofM = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6, metalness: 0.25, side: THREE.DoubleSide }), unit = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), pr = prism();
  const put = (l: Block[], shadow: boolean) => {
    const a = instanced(unit, wall, l.map((q) => trs(q.x, 0, q.z, q.ry ?? 0, q.w, q.h, q.d)), l.map((q) => new THREE.Color(q.wall)));
    const o = instanced(pr, roofM, l.map((q) => { const t = q.d > q.w; return trs(q.x, q.h - 0.02, q.z, (q.ry ?? 0) + (t ? Math.PI / 2 : 0), (t ? q.d : q.w) + 0.7, q.rh ?? 1, (t ? q.w : q.d) + 0.9); }), l.map((q) => new THREE.Color(q.roof)));
    a.castShadow = o.castShadow = shadow; a.receiveShadow = o.receiveShadow = true; g.add(a, o);
  };
  put(houses, false); put(NEIGHBOURS, true);

  /* OSM konturlari */
  const om = wallMat(false); om.color.set('#d9cdb8'); const hang = new THREE.MeshStandardMaterial({ color: '#b9c4cf', roughness: 0.5, metalness: 0.5 }), brick = new THREE.MeshStandardMaterial({ color: '#b98d5c', roughness: 0.9, emissive: '#c0692c', emissiveIntensity: 0.22 }), blueR = new THREE.MeshStandardMaterial({ color: '#3f6fae', roughness: 0.5, metalness: 0.4 });
  BUILDINGS.forEach(([h0, p]) => {
    const c = p.reduce((s, q) => [s[0] + q[0] / p.length, s[1] + q[1] / p.length], [0, 0]), palace = h0 > 20, hangar = Math.hypot(c[0] - 41, c[1] + 51) < 6, h = palace ? 38 : hangar ? 7 : 9.6;
    const s = new THREE.Shape(p.map(([x, z]) => new THREE.Vector2(x, -z))), e = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }); e.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(metreUV(e), palace ? brick : hangar ? hang : om); m.castShadow = hangar; m.receiveShadow = true; g.add(m); if (palace) return;
    if (p.length === 4) { // to'rtburchak bino — ikki nishabli tom
      const l1 = Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]), l2 = Math.hypot(p[2][0] - p[1][0], p[2][1] - p[1][1]), i = l1 > l2 ? 0 : 1, a = p[i], q = p[i + 1];
      const t = new THREE.Mesh(pr, hangar ? hang : blueR); t.applyMatrix4(trs(c[0], h - 0.02, c[1], -Math.atan2(q[1] - a[1], q[0] - a[0]), Math.max(l1, l2) + 1, hangar ? 2.4 : 1.8, Math.min(l1, l2) + 1)); g.add(t);
    } else { const t = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: true, bevelSize: 0.5, bevelThickness: 0.4, bevelSegments: 1 }).rotateX(-Math.PI / 2).translate(0, h, 0), blueR); g.add(t); }
  });
  return { group: g, yards: houses.filter((_, i) => i % 3 === 0).map((q): P2 => [q.x + 7.5, q.z + 6.5]) };
}
