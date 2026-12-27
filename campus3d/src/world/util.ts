import * as THREE from 'three';
import { touch } from '../store';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

/** Takrorlanadigan tasodifiy sonlar: sahna har safar bir xil chiqadi. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

type Draw = (g: CanvasRenderingContext2D, w: number, h: number) => void;
export function canvasTex(w: number, h: number, draw: Draw, o: { data?: boolean; repeat?: [number, number]; clamp?: boolean; raw?: boolean } = {}) {
  const c = document.createElement('canvas'); const k = touch && !o.raw && Math.max(w, h) >= 384 ? (o.repeat ? 0.5 : 0.7) : 1;
  c.width = Math.round(w * k); c.height = Math.round(h * k);
  const g = c.getContext('2d')!; if (k !== 1) g.scale(k, k);
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  if (!o.data) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = o.clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  if (o.repeat) t.repeat.set(...o.repeat);
  t.anisotropy = touch ? 4 : 8;
  t.onUpdate = () => { t.onUpdate = null; c.width = c.height = 1; }; // videokartaga o'tgach xotira bo'shaydi (iPhone'da canvas xotirasi cheklangan)
  return t;
}

/** Bir materialdagi hamma detallarni bitta mesh'ga yig'adi (draw call kam bo'lishi uchun). */
export class Builder {
  private buckets = new Map<THREE.Material, THREE.BufferGeometry[]>();
  private m = new THREE.Matrix4();
  private stack: THREE.Matrix4[] = [];

  at(x: number, y: number, z: number, ry: number, fn: () => void) {
    this.stack.push(this.m.clone());
    this.m.multiply(new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z));
    fn();
    this.m.copy(this.stack.pop()!);
  }
  /** Joriy lokal nuqtaning dunyo koordinatasi. */
  world(x: number, y: number, z: number) { return new THREE.Vector3(x, y, z).applyMatrix4(this.m); }
  heading() { const e = this.m.elements; return Math.atan2(e[8], e[10]); }

  add(geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0, rot?: [number, number, number]) {
    let g = geo.index ? geo.toNonIndexed() : geo;
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    g.morphAttributes = {};
    const l = new THREE.Matrix4();
    if (rot) l.makeRotationFromEuler(new THREE.Euler(...rot));
    l.setPosition(x, y, z);
    g = g.applyMatrix4(l.premultiply(this.m));
    g.clearGroups();
    const b = this.buckets.get(mat);
    if (b) b.push(g); else this.buckets.set(mat, [g]);
  }
  /** Quti: y — pastki qirrasi. r = 0 bo'lsa oddiy, aks holda qirralari yumaloqlangan. */
  box(w: number, h: number, d: number, mat: THREE.Material, x = 0, y = 0, z = 0, r = -1, rot?: [number, number, number]) {
    const min = Math.min(w, h, d), rr = r < 0 ? Math.min(0.018, min * 0.3) : Math.min(r, min * 0.49);
    const g = rr < 0.003 ? new THREE.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, rr > 0.04 ? 3 : 1, rr);
    this.add(metreUV(g), mat, x, y + h / 2, z, rot);
  }
  cyl(r1: number, r2: number, h: number, mat: THREE.Material, x = 0, y = 0, z = 0, seg = 20) {
    this.add(new THREE.CylinderGeometry(r1, r2, h, seg), mat, x, y + h / 2, z);
  }
  ball(r: number, mat: THREE.Material, x = 0, y = 0, z = 0, sy = 1, seg = 18) {
    const g = new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7)); if (sy !== 1) { g.scale(1, sy, 1); g.computeVertexNormals(); }
    this.add(g, mat, x, y, z);
  }
  plane(w: number, h: number, mat: THREE.Material, x = 0, y = 0, z = 0, rot?: [number, number, number]) { this.add(new THREE.PlaneGeometry(w, h), mat, x, y, z, rot); }

  build(o: { cast?: boolean; receive?: boolean } = {}) {
    const group = new THREE.Group();
    this.buckets.forEach((geos, mat) => {
      const g = mergeGeometries(geos, false);
      if (!g) throw new Error('mergeGeometries');
      geos.forEach((q) => q.dispose());
      const mesh = new THREE.Mesh(g, mat);
      mesh.castShadow = o.cast !== false && !mat.transparent; mesh.receiveShadow = o.receive !== false;
      group.add(mesh);
    });
    this.buckets.clear();
    return group;
  }
}

/** UV'ni metr o'lchovida qayta hisoblaydi: tekstura har bir detalda bir xil masshtabda yotadi. */
export function metreUV(g: THREE.BufferGeometry) {
  const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    if (ay >= ax && ay >= az) { uv[i * 2] = p.getX(i); uv[i * 2 + 1] = p.getZ(i); }
    else if (ax >= az) { uv[i * 2] = p.getZ(i); uv[i * 2 + 1] = p.getY(i); }
    else { uv[i * 2] = p.getX(i); uv[i * 2 + 1] = p.getY(i); }
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}

export function instanced(geo: THREE.BufferGeometry, mat: THREE.Material, list: THREE.Matrix4[], colors?: THREE.Color[]) {
  const m = new THREE.InstancedMesh(geo, mat, list.length);
  list.forEach((x, i) => { m.setMatrixAt(i, x); if (colors) m.setColorAt(i, colors[i]); });
  m.computeBoundingSphere();
  return m;
}
export const trs = (x: number, y: number, z: number, ry = 0, sx = 1, sy = sx, sz = sx) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry), new THREE.Vector3(sx, sy, sz));

export const roundRect = (w: number, d: number, r: number, cx = 0, cz = 0) => {
  const s = new THREE.Shape(), x = cx - w / 2, y = cz - d / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + d - r); s.absarc(x + w - r, y + d - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + d); s.absarc(x + r, y + d - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
};
/** Yotiq shakl: x→x, y→z; tepasi yuqoriga qaraydi, `h` — balandligi. */
export function slabGeo(s: THREE.Shape, h: number, bevel = 0) {
  const g = new THREE.ExtrudeGeometry(s, { depth: h - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 10 });
  g.rotateX(Math.PI / 2); g.translate(0, h - bevel, 0);
  return metreUV(g);
}

/** Harakatsiz detallarni tayyorlaydi: matritsa bir marta hisoblanadi, nuqtalar videokartaga o'tgach JS xotirasidan o'chadi. */
export function settle(root: THREE.Object3D) {
  const seen = new Set<THREE.BufferGeometry>(), free = function (this: THREE.BufferAttribute) { (this as { array: unknown }).array = null; };
  root.traverse((o) => {
    o.matrixAutoUpdate = false; o.updateMatrix();
    const m = o as THREE.Mesh; if (!m.isMesh) return;
    const g = m.geometry; if (!g.boundingSphere) g.computeBoundingSphere();
    if ((m as THREE.InstancedMesh).isInstancedMesh && !(m as THREE.InstancedMesh).boundingSphere) (m as THREE.InstancedMesh).computeBoundingSphere();
    if (![m.material].flat().some((q) => (q as THREE.MeshBasicMaterial).wireframe)) seen.add(g); // sim to'r nuqtalarni keyin ham o'qiydi
  });
  seen.forEach((g) => { [...Object.values(g.attributes), g.index].forEach((a) => { if (a && (a as THREE.BufferAttribute).isBufferAttribute) (a as THREE.BufferAttribute).onUpload(free); }); });
}
