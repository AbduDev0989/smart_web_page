import * as THREE from 'three';
import { B, NORMAL, ROOMS, SHORT, WINDOWS, floorY, px, PLAN, type Room, type RoomType, type Side, type Win } from '../config';
import { Builder, metreUV, rng } from './util';
import { I, U, inner, picture, screen } from './materials';
import { YAW, localU, wallGeo } from './school';
import * as A from './art';

export interface Box { x0: number; x1: number; z0: number; z1: number }
export interface Spot { x: number; z: number; yaw: number; pitch: number }
export interface RoomData { room: Room; spot: Spot; lamps: THREE.Vector3[]; tv: THREE.Vector3 | null }
export interface FloorData { group: THREE.Group; solids: Box[]; rooms: Map<string, RoomData>; hall: { spot: Spot; name: string; lamps: THREE.Vector3[] }; update?: (t: number) => void }

const CEIL = B.CEIL, D90 = Math.PI / 2;
const ROT: Record<Side, number> = { n: 0, s: Math.PI, w: D90, e: -D90 };
const additive = (t: THREE.Texture, hex: string, k: number, u = U.lights) => {
  const m = new THREE.MeshBasicMaterial({ map: t, color: hex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  m.onBeforeCompile = (s) => { s.uniforms.uK = u; s.fragmentShader = 'uniform float uK;\n' + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>\ndiffuseColor.rgb*=uK*${k.toFixed(2)};`); };
  return m;
};
const M = {
  cove: additive(A.coveTex(), '#ffb673', 0.75), wash: additive(A.washTex(), '#ffb673', 0.55), pool: additive(A.softSpot(), '#ffc48a', 0.2),
  shadow: new THREE.MeshBasicMaterial({ map: A.softBox(), color: '#0a0604', transparent: true, opacity: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }),
  code: screen(A.lessonTex('it'), 0.06, 1.5),
  court: (() => { const m = picture(A.court(), 0.4); m.transparent = true; m.polygonOffset = true; m.polygonOffsetFactor = -1; return m; })(),
  net: inner({ color: '#ffffff', roughness: 0.9, wireframe: true }),
};
const LESSONS = new Map<RoomType, THREE.Material>();
const lesson = (t: RoomType) => { if (!LESSONS.has(t)) LESSONS.set(t, screen(A.lessonTex(t))); return LESSONS.get(t)!; };
const ART = [picture(A.mountains(3, 10)), picture(A.mountains(8, 30)), picture(A.mountains(15, 340)), picture(A.mountains(21, 190))];
const TINT: Partial<Record<RoomType, THREE.Material>> = { english: I.navy, mother: I.mint, math: I.wine, sat: I.wine, it: I.navy, lecture: I.wine, reception: I.beige, cowork: I.beige };

export function buildFloor(f: number): FloorData {
  const b = new Builder(), solids: Box[] = [], rooms = new Map<string, RoomData>(), y = floorY(f), r = rng(f * 91);
  const solid = (w: number, d: number, x: number, z: number) => {
    const p = [b.world(x - w / 2, 0, z - d / 2), b.world(x + w / 2, 0, z + d / 2), b.world(x - w / 2, 0, z + d / 2), b.world(x + w / 2, 0, z - d / 2)];
    solids.push({ x0: Math.min(...p.map((q) => q.x)), x1: Math.max(...p.map((q) => q.x)), z0: Math.min(...p.map((q) => q.z)), z1: Math.max(...p.map((q) => q.z)) });
  };
  const shade = (w: number, d: number, x: number, z: number, h = 0.012) => b.plane(w * 1.35 + 0.15, d * 1.35 + 0.15, M.shadow, x, h, z, [-D90, 0, 0]);

  const flat = (w: number, d: number, m: THREE.Material, x: number, h: number, z: number) => b.add(metreUV(new THREE.PlaneGeometry(w, d)), m, x, h, z, [-D90, 0, 0]);

  /* ===== umumiy detallar ===== */
  const plant = (x: number, z: number, s = 1) => {
    shade(0.5 * s, 0.5 * s, x, z); b.cyl(0.2 * s, 0.15 * s, 0.42 * s, I.pot, x, 0, z); solid(0.4 * s, 0.4 * s, x, z);
    for (let i = 0; i < 13; i++) { const a = i * 2.4, t = 0.35 + (i % 4) * 0.17, g = new THREE.SphereGeometry(0.3 * s, 8, 5); g.scale(0.32, 1.15, 0.07); g.translate(0, 0.32 * s, 0); g.rotateX(t); g.rotateY(a); b.add(g, i % 2 ? I.leaf : I.leaf2, x, 0.4 * s + (i % 3) * 0.12 * s, z); }
  };
  const chair = (x: number, z: number, ry: number, m: THREE.Material) => b.at(x, 0, z, ry, () => { // suyanchig'i +z tomonda
    b.box(0.42, 0.045, 0.42, m, 0, 0.44, 0, 0.02); b.box(0.42, 0.36, 0.035, m, 0, 0.6, 0.22, 0.016, [0.14, 0, 0]);
    for (const sx of [-0.18, 0.18]) { b.cyl(0.013, 0.013, 0.44, I.steel, sx, 0, -0.17, 8); b.cyl(0.013, 0.013, 0.66, I.steel, sx, 0, 0.19, 8); }
  });
  const officeChair = (x: number, z: number, ry: number, m: THREE.Material) => b.at(x, 0, z, ry, () => {
    b.box(0.5, 0.09, 0.48, m, 0, 0.44, 0, 0.04); b.box(0.46, 0.62, 0.09, m, 0, 0.56, 0.25, 0.04, [0.12, 0, 0]); b.cyl(0.03, 0.03, 0.36, I.steel, 0, 0.08, 0, 10);
    for (let i = 0; i < 5; i++) b.at(0, 0.05, 0, i * 1.257, () => { b.box(0.05, 0.035, 0.3, I.black, 0, 0, 0.14, 0.01); b.ball(0.035, I.black, 0, 0, 0.28, 1, 8); }); solid(0.5, 0.5, 0, 0);
  });
  const sofa = (x: number, z: number, ry: number, m: THREE.Material, w = 2) => b.at(x, 0, z, ry, () => { // old tomoni -z
    shade(w, 0.9, 0, 0); b.box(w, 0.26, 0.86, m, 0, 0.14, 0, 0.06); const n = Math.round(w / 0.75); for (let i = 0; i < n; i++) b.box(w / n - 0.16 / n - 0.03, 0.17, 0.66, m, -w / 2 + 0.13 + (i + 0.5) * ((w - 0.26) / n), 0.38, -0.06, 0.06);
    b.box(w, 0.48, 0.2, m, 0, 0.36, 0.34, 0.08); [-1, 1].forEach((s) => b.box(0.17, 0.42, 0.86, m, s * (w / 2 - 0.085), 0.2, 0, 0.06));
    [[-w / 2 + 0.4, I.black], [w / 2 - 0.42, I.wine]].forEach(([q, c]) => b.box(0.4, 0.4, 0.13, c as THREE.Material, q as number, 0.55, 0.16, 0.06, [0.3, 0, 0.1])); [-1, 1].forEach((s) => b.box(0.05, 0.14, 0.7, I.brass, s * (w / 2 - 0.15), 0, 0)); solid(w, 0.9, 0, 0);
  });
  const lampTable = (x: number, z: number) => { b.cyl(0.24, 0.24, 0.03, I.walnut, x, 0.5, z); b.cyl(0.02, 0.02, 0.5, I.brass, x, 0, z, 8); b.cyl(0.16, 0.18, 0.02, I.brass, x, 0, z); b.cyl(0.05, 0.08, 0.2, I.brass, x, 0.53, z); b.cyl(0.1, 0.16, 0.2, I.shade, x, 0.73, z); b.plane(1.6, 1.6, M.pool, x, 0.02, z, [-D90, 0, 0]); solid(0.4, 0.4, x, z); };
  const frame = (w: number, h: number, m: THREE.Material, x: number, cy: number, z: number, edge: THREE.Material = I.brass) => { b.box(w + 0.08, h + 0.08, 0.035, edge, x, cy - h / 2 - 0.04, z, 0.008); b.plane(w, h, m, x, cy, z + 0.019); };
  const books = (w: number, x: number, yy: number, z: number) => { const c = [I.wine, I.navy, I.mint, I.orange, I.paper, I.blue, I.beige, I.walnut]; let q = x - w / 2; while (q < x + w / 2 - 0.05) { const bw = 0.022 + r() * 0.035, bh = 0.17 + r() * 0.1; if (r() > 0.1) b.box(bw, bh, 0.16 + r() * 0.04, c[(r() * c.length) | 0], q + bw / 2, yy, z, 0); q += bw + 0.002; } };
  const shelf = (w: number, h: number, x: number, z: number, ry: number) => b.at(x, 0, z, ry, () => { // old tomoni +z
    shade(w, 0.34, 0, 0); b.box(w, h, 0.02, I.walnut, 0, 0, -0.14, 0); [-1, 1].forEach((s) => b.box(0.03, h, 0.32, I.oak, s * (w / 2 - 0.015), 0, 0)); const n = Math.round(h / 0.36);
    for (let i = 0; i <= n; i++) { const yy = 0.05 + (i * (h - 0.09)) / n; b.box(w - 0.05, 0.028, 0.31, I.oak, 0, yy, 0, 0); if (i < n) { books(w - 0.12, 0, yy + 0.03, 0.01); b.box(w - 0.08, 0.008, 0.012, I.led, 0, yy + (h - 0.09) / n - 0.012, 0.12, 0); } } solid(w, 0.36, 0, 0);
  });
  const pendant = (x: number, z: number, h = 0.75, m: THREE.Material = I.brass) => { b.cyl(0.006, 0.006, h, I.black, x, CEIL - h, z, 6); b.cyl(0.05, 0.19, 0.2, m, x, CEIL - h - 0.18, z); b.cyl(0.165, 0.165, 0.012, I.cool, x, CEIL - h - 0.185, z); b.plane(2.4, 2.4, M.pool, x, 0.015, z, [-D90, 0, 0]); };
  const linear = (w: number, x: number, z: number, along: 'x' | 'z') => { const [a, c] = along === 'x' ? [w, 0.07] : [0.07, w]; b.box(a, 0.06, c, I.black, x, CEIL - 0.42, z, 0.01); b.box(a - 0.02, 0.012, c - 0.02, I.cool, x, CEIL - 0.431, z, 0); [-1, 1].forEach((s) => b.cyl(0.004, 0.004, 0.4, I.black, x + (along === 'x' ? s * w * 0.4 : 0), CEIL - 0.38, z + (along === 'z' ? s * w * 0.4 : 0), 5)); };
  /** Shift bo'ylab yashirin yoritish: pastga tushirilgan hoshiya va yorug'lik. */
  const cove = (w: number, d: number, x: number, z: number, e = 0.42) => {
    [-1, 1].forEach((s) => { b.box(w, 0.13, e, I.ceil, x, CEIL - 0.13, z + s * (d / 2 - e / 2), 0); b.box(e, 0.13, d - e * 2, I.ceil, x + s * (w / 2 - e / 2), CEIL - 0.13, z, 0); b.box(w - e * 2, 0.022, 0.022, I.led, x, CEIL - 0.05, z + s * (d / 2 - e - 0.012), 0); b.box(0.022, 0.022, d - e * 2, I.led, x + s * (w / 2 - e - 0.012), CEIL - 0.05, z, 0); });
    b.plane(w - e * 2, d - e * 2, M.cove, x, CEIL - 0.004, z, [D90, 0, 0]);
    const nx = Math.max(2, Math.round(w / 1.6)); for (let i = 0; i < nx; i++) [-1, 1].forEach((s) => { const lx = x - w / 2 + ((i + 0.5) * w) / nx, lz = z + s * (d / 2 - e / 2); b.cyl(0.045, 0.045, 0.006, I.cool, lx, CEIL - 0.137, lz, 14); b.cyl(0.06, 0.06, 0.004, I.brass, lx, CEIL - 0.133, lz, 14); });
  };
  /** Asal rang yog'och devor va uchta gorizontal yorug' chiziq. */
  const headwall = (x0: number, x1: number, z: number, mat: THREE.Material = I.honey, strips = [0.62, 2.2, 2.52]) => {
    const w = x1 - x0, n = Math.max(2, Math.round(w / 0.72)); for (let i = 0; i < n; i++) b.box(w / n - 0.012, CEIL - 0.16, 0.05, mat, x0 + ((i + 0.5) * w) / n, 0.02, z + 0.025, 0.008);
    strips.forEach((s) => { b.box(w, 0.022, 0.014, I.led, (x0 + x1) / 2, s, z + 0.055, 0); b.plane(w, 0.42, M.wash, (x0 + x1) / 2, s - 0.21, z + 0.056); });
  };
  const panels = (len: number, x: number, z: number, ry: number, m: THREE.Material, h0 = 0, h = 1.25) => b.at(x, 0, z, ry, () => { const n = Math.max(1, Math.round(len / 0.62)); for (let i = 0; i < n; i++) b.box(len / n - 0.016, h, 0.05, m, -len / 2 + ((i + 0.5) * len) / n, h0 + 0.02, 0.025, 0.022); b.box(len, 0.025, 0.07, I.brass, 0, h0 + h + 0.025, 0.035, 0.005); });
  const board = (t: RoomType, w: number, x: number, z: number, cy = 1.55) => { const h = w * 0.5625; b.box(w + 0.09, h + 0.09, 0.05, I.black, x, cy - h / 2 - 0.045, z + 0.025, 0.012); b.plane(w, h, lesson(t), x, cy, z + 0.052); };

  /* ===== qobiq: pol, shift, devorlar ===== */
  const W = B.W - 0.3;
  b.at(0, y, 0, 0, () => {
    flat(W, W, I.marble, 0, 0.004, 0);
    b.add(metreUV(new THREE.BoxGeometry(W, 0.06, W)), I.ceil, 0, CEIL + 0.03, 0);
    (['s', 'n', 'e', 'w'] as Side[]).forEach((s) => b.at(0, 0, 0, YAW[s], () => {
      b.add(wallGeo(s, f, B.W - 0.2, 0.14, -0.012), I.wall, 0, 0, B.W / 2 - 0.17);
      // ichki deraza tokchasi
      WINDOWS.filter((w) => w.floor === f && w.side === s && w.kind === 'win').forEach((w) => b.box(w.w + 0.16, 0.035, 0.26, I.oak, localU(w), w.y - 0.03, B.W / 2 - 0.24));
    }));
  });
  solids.push({ x0: -11, x1: -9.83, z0: -11, z1: 11 }, { x0: 9.83, x1: 11, z0: -11, z1: 11 }, { x0: -11, x1: 11, z0: -11, z1: -9.83 }, { x0: -11, x1: 11, z0: 9.83, z1: 11 });

  const open = f === 4; // 4-qavat — ochiq kovorking
  const list = ROOMS.filter((q) => q.floor === f);
  const T = 0.12, WH = CEIL + 0.02;
  if (!open) list.forEach((q) => {
    const gym = q.type === 'gym', gap = gym ? 1.6 : 0.96, w = q.x1 - q.x0, d = q.z1 - q.z0;
    const len = q.door === 'n' || q.door === 's' ? w : d, off = gym ? 0 : len / 2 - 0.78;
    // lokal x → dunyo
    const du = q.door === 'n' ? q.cx + off : q.door === 's' ? q.cx - off : q.door === 'w' ? q.cz - off : q.cz + off;
    b.at(0, y, 0, 0, () => (['n', 's', 'e', 'w'] as Side[]).forEach((s) => {
      const horiz = s === 'n' || s === 's', at = s === 'n' ? q.z0 : s === 's' ? q.z1 : s === 'e' ? q.x1 : q.x0;
      if (Math.abs(at) > 9.5) return;
      const u0 = (horiz ? q.x0 : q.z0) - 0.05, u1 = (horiz ? q.x1 : q.z1) + 0.05;
      const piece = (a: number, c: number, y0: number, h: number, col = true) => { if (c - a < 0.02) return; const l = c - a, m = (a + c) / 2; b.box(horiz ? l : T, h, horiz ? T : l, I.wall, horiz ? m : at, y0, horiz ? at : m, 0); if (col) solid(horiz ? l : T, horiz ? T : l, horiz ? m : at, horiz ? at : m); };
      if (s !== q.door) return piece(u0, u1, 0, WH);
      piece(u0, du - gap / 2, 0, WH); piece(du + gap / 2, u1, 0, WH); piece(du - gap / 2, du + gap / 2, 2.2, WH - 2.2, false);
      // eshik romi
      const bx = (uu: number, l: number, y0: number, h: number) => b.box(horiz ? l : T + 0.05, h, horiz ? T + 0.05 : l, I.walnut, horiz ? uu : at, y0, horiz ? at : uu, 0.01);
      bx(du - gap / 2 + 0.03, 0.06, 0, 2.2); bx(du + gap / 2 - 0.03, 0.06, 0, 2.2); bx(du, gap, 2.14, 0.06);
    }));
    // eshik tabaqasi (ochiq holda devorga taqalgan), xona raqami
    b.at(q.cx, y, q.cz, ROT[q.door], () => {
      const lw = len, ld = q.door === 'n' || q.door === 's' ? d : w;
      if (!gym) { b.box(0.045, 2.1, 0.88, I.walnut, lw / 2 - 0.27, 0.01, -ld / 2 + 0.52, 0.01); b.box(0.09, 0.02, 0.12, I.brass, lw / 2 - 0.3, 1.02, -ld / 2 + 0.86); solid(0.08, 0.88, lw / 2 - 0.27, -ld / 2 + 0.52); }
      const px0 = gym ? 1.35 : off - 0.86; b.at(px0, 1.62, -ld / 2 - T / 2 - 0.012, Math.PI, () => { b.box(0.52, 0.18, 0.02, I.black, 0, -0.09, 0, 0.006); b.plane(0.5, 0.156, picture(A.plate(q.no, SHORT[q.type]), 0.4), 0, 0, 0.012); b.box(0.5, 0.01, 0.012, I.led, 0, 0.105, 0, 0); });
    });
  });

  /* ===== xona jihozlari ===== */
  list.forEach((q) => {
    const turn = q.door === 'e' || q.door === 'w', w = turn ? q.z1 - q.z0 : q.x1 - q.x0, d = turn ? q.x1 - q.x0 : q.z1 - q.z0;
    const data: RoomData = { room: q, spot: { x: q.cx, z: q.cz, yaw: 0, pitch: -0.08 }, lamps: [], tv: null };
    const L = (x: number, yy: number, z: number) => b.world(x, yy, z);
    const look = (x: number, z: number, tx: number, tz: number, pitch = -0.08) => { const p = L(x, 0, z), t = L(tx, 0, tz); data.spot = { x: p.x, z: p.z, yaw: Math.atan2(-(t.x - p.x), -(t.z - p.z)), pitch }; };
    b.at(q.cx, y, q.cz, ROT[q.door], () => {
      const F = -d / 2 + 0.065, floor = (m: THREE.Material) => flat(w - 0.1, d - 0.1, m, 0, 0.009, 0);
      const tint = TINT[q.type] ?? I.beige, xr = w / 2 - 1.36, bc = (-w / 2 + xr) / 2 + 0.03;
      if (q.type === 'gym') {
        floor(I.court); b.plane(w - 3.2, d - 1.1, M.court, 0.0, 0.014, 0, [-D90, 0, D90]); cove(w - 0.1, d - 0.1, 0, 0, 0.5);
        for (let i = 0; i < 5; i++) linear(d - 2.4, -w / 2 + 2 + (i * (w - 4)) / 4, 0, 'z');
        [-1, 1].forEach((s) => b.at(s * (w / 2 - 0.5), 0, 0, -s * D90, () => { // savat
          b.box(0.12, 2.5, 0.12, I.black, 0, 0, -0.2, 0.02); solid(0.4, 0.4, 0, -0.2); b.box(1.5, 0.85, 0.03, I.gloss, 0, 1.95, 0.05, 0.01); b.box(0.5, 0.34, 0.034, I.red, 0, 2.05, 0.051, 0); b.box(0.44, 0.28, 0.038, I.gloss, 0, 2.08, 0.051, 0);
          const rim = new THREE.TorusGeometry(0.23, 0.014, 8, 28); rim.rotateX(D90); b.add(rim, I.orange, 0, 2.1, 0.33); const net = new THREE.CylinderGeometry(0.22, 0.13, 0.4, 14, 5, true); b.add(net, M.net, 0, 1.9, 0.33);
        }));
        panels(w - 0.4, 0, d / 2 - 0.26, Math.PI, I.navy, 0, 0.72); panels(d - 1.6, -w / 2 + 0.07, 0, D90, I.wine, 0, 1.5); panels(d - 1.6, w / 2 - 0.2, 0, -D90, I.wine, 0, 0.75);
        for (let k = 0; k < 3; k++) b.at(-w / 2 + 2.6 + k * 1.05, 0, F, 0, () => { [-0.48, 0.48].forEach((x) => b.box(0.06, 2.4, 0.1, I.oak, x, 0, 0.1)); for (let i = 0; i < 12; i++) b.add(new THREE.CylinderGeometry(0.018, 0.018, 0.96, 8).rotateZ(D90), I.oak, 0, 0.2 + i * 0.19, 0.12); solid(1.05, 0.24, 0, 0.1); });
        [2.6, 4.6].forEach((x) => { b.box(1.7, 0.05, 0.36, I.oak, x, 0.42, F + 0.3); b.box(1.5, 0.4, 0.05, I.black, x, 0.02, F + 0.3); solid(1.7, 0.4, x, F + 0.3); });
        for (let k = 0; k < 4; k++) b.box(1.9, 0.09, 1.0, k % 2 ? I.blue : I.wine, w / 2 - 2.2, 0.01 + k * 0.095, d / 2 - 1.1, 0.03); solid(1.9, 1.0, w / 2 - 2.2, d / 2 - 1.1);
        b.at(-3.4, 0, d / 2 - 0.8, 0, () => { b.box(1.4, 0.03, 0.5, I.steel, 0, 0.12, 0); b.box(1.4, 0.03, 0.5, I.steel, 0, 0.6, 0); [-0.68, 0.68].forEach((x) => b.box(0.03, 0.85, 0.5, I.steel, x, 0, 0)); for (let i = 0; i < 5; i++) { b.ball(0.12, I.orange, -0.52 + i * 0.26, 0.27, 0, 1, 14); b.ball(0.12, i % 2 ? I.white : I.red, -0.52 + i * 0.26, 0.75, 0, 1, 14); } solid(1.4, 0.55, 0, 0); });
        board('gym', 1.7, -3.9 - 0.8, F, 2.0); data.tv = L(-4.7, 1.9, F + 0.8);
        data.lamps = [L(-w / 4 - 1, 2.35, 0), L(0, 2.35, 0), L(w / 4 + 1, 2.35, 0), L(0, 2.0, d / 2 - 1.5)]; look(w / 2 - 2.6, 0.6, -w / 2, -0.8, -0.06);
      } else if (q.type === 'cowork') {
        const big = w > 12; floor(I.oakFloor); cove(w - 0.2, d - 0.2, 0, 0, 0.55);
        flat(w - 3, 3.6, I.rug, 0, 0.012, 0.4);
        const nT = big ? 4 : 2;
        for (let i = 0; i < nT; i++) { const x = -w / 2 + ((i + 0.5) * w) / nT; b.at(x, 0, 0.4, 0, () => {
          shade(2.4, 1.2, 0, 0, 0.018); b.box(2.5, 0.05, 1.15, I.oak, 0, 0.71, 0, 0.02); [-1.05, 1.05].forEach((s) => { b.box(0.06, 0.71, 0.9, I.black, s, 0, 0, 0.01); }); b.box(2.1, 0.05, 0.05, I.black, 0, 0.55, 0); solid(2.5, 1.15, 0, 0);
          [-0.75, 0, 0.75].forEach((s, k) => { officeChair(s, 0.92, 0, [I.navy, I.orange, I.mint][(k + i) % 3]); officeChair(s, -0.92, Math.PI, [I.mint, I.navy, I.wine][(k + i) % 3]); if (k !== 1) { b.box(0.34, 0.014, 0.23, I.steel, s, 0.762, 0.3, 0.004); b.box(0.34, 0.22, 0.01, I.steel, s, 0.77, 0.17, 0.004, [-0.25, 0, 0]); b.plane(0.31, 0.19, M.code, s, 0.885, 0.187, [-0.25, 0, 0]); } });
          b.cyl(0.045, 0.035, 0.1, I.gloss, 0.32, 0.76, -0.2, 14); b.box(0.24, 0.03, 0.17, I.wine, -0.35, 0.76, -0.25); b.box(0.2, 0.025, 0.15, I.beige, -0.34, 0.79, -0.26);
          pendant(-0.65, 0, 0.95); pendant(0.65, 0, 0.95);
        }); }
        // xonalar orasidagi reyka to'siq
        const n = Math.round((w * (big ? 0.0 : 0.34)) / 0.16); for (let i = 0; i < n; i++) b.box(0.05, CEIL - 0.13, 0.1, I.honey, -w / 2 + 0.7 + i * 0.16, 0, -d / 2 + 0.1); if (n) solid(n * 0.16, 0.14, -w / 2 + 0.7 + (n * 0.16) / 2, -d / 2 + 0.1);
        if (big) { sofa(-w / 2 + 1.7, -d / 2 + 1.1, 0, I.wine, 2.2); sofa(w / 2 - 2.2, -d / 2 + 1.1, 0, I.navy, 2.2); shelf(2.4, 1.5, 0.8, -d / 2 + 0.6, 0); plant(3, -d / 2 + 0.7, 1.2); plant(-2, -d / 2 + 0.7, 1.2); lampTable(-w / 2 + 3.2, -d / 2 + 0.9); }
        else { [[-w / 2 + 1.1, d / 2 - 3.1, I.orange], [-w / 2 + 2.1, -d / 2 + 1.5, I.mint], [w / 2 - 1.2, -d / 2 + 1.7, I.wine]].forEach(([x, z, m]) => { shade(0.9, 0.9, x as number, z as number); b.ball(0.46, m as THREE.Material, x as number, 0.3, z as number, 0.68, 22); b.ball(0.32, m as THREE.Material, (x as number) + 0.08, 0.55, (z as number) + 0.16, 0.8, 18); solid(0.8, 0.8, x as number, z as number); }); }
        // devordagi ekran: yon devor tashqi bo'lsa reyka-stend
        b.at(big ? -w / 2 + 0.35 : (q.cz < 0 ? 1 : -1) * (w / 2 - 0.4), 0, 0.4, big ? D90 : (q.cz < 0 ? -1 : 1) * D90, () => { b.box(2.6, 1.95, 0.08, I.honey, 0, 0.25, -0.05, 0.02); [-1, 1].forEach((s) => b.box(0.08, 0.3, 0.5, I.black, s, 0, -0.05)); b.box(2.6, 0.02, 0.014, I.led, 0, 2.1, 0, 0); b.plane(2.6, 0.4, M.wash, 0, 1.9, 0.001); board('cowork', 2.0, 0, -0.01, 1.36); solid(2.6, 0.5, 0, -0.05); data.tv = L(0, 1.4, 0.9); });
        plant(w / 2 - 0.6, d / 2 - 0.8, 1.25); plant(-w / 2 + 0.6, d / 2 - 0.8, 1.15);
        b.box(w - 3, 0.05, 0.42, I.oak, 0, 0.72, d / 2 - 0.42); for (let i = 0; i < (big ? 5 : 3); i++) { const x = -(w - 4) / 2 + (i * (w - 4)) / (big ? 4 : 2); b.box(0.05, 0.72, 0.36, I.black, x, 0, d / 2 - 0.42); } solid(w - 3, 0.42, 0, d / 2 - 0.42);
        data.lamps = big ? [L(-w / 3, 2.2, 0.4), L(0, 2.2, 0.4), L(w / 3, 2.2, 0.4), L(0, 2.1, -d / 3)] : [L(-w / 4, 2.2, 0.4), L(w / 4, 2.2, 0.4), L(-w / 4, 2.1, -d / 3), L(w / 4, 2.1, d / 3)];
        look(big ? w / 2 - 1.2 : 0, big ? d / 2 - 1.6 : d / 2 - 1.2, big ? -w / 3 : 0.4, big ? -0.4 : -1, -0.1);
      } else if (q.type === 'reception') {
        floor(I.marble); cove(w - 0.14, d - 0.14, 0, 0); headwall(-w / 2 + 0.08, w / 2 - 1.36, F);
        b.at(0, 0, d / 2 - 0.3, Math.PI, () => { b.box(3, 0.95, 0.1, I.honey, 0, 1.0, 0.02, 0.02); });
        // peshtaxta
        b.at(-0.35, 0, 0.7, 0, () => { shade(2.9, 0.9, 0, 0); b.box(2.9, 1.02, 0.55, I.darkStone, 0, 0, 0, 0.05); b.box(3.05, 0.05, 0.72, I.oak, 0, 1.02, 0, 0.02); b.box(2.86, 0.022, 0.02, I.led, 0, 0.1, -0.29, 0); b.box(2.86, 0.022, 0.02, I.led, 0, 0.94, -0.29, 0); for (let i = 0; i < 24; i++) b.box(0.05, 0.76, 0.03, I.honey, -1.38 + i * 0.12, 0.14, -0.29); solid(3.05, 0.75, 0, 0); b.box(0.5, 0.32, 0.03, I.black, 0.8, 1.17, 0.05, 0.01); b.box(0.05, 0.1, 0.05, I.black, 0.8, 1.07, 0.06); b.cyl(0.07, 0.05, 0.16, I.gloss, -1.15, 1.07, 0); for (let i = 0; i < 6; i++) b.ball(0.06, i % 2 ? I.wine : I.paper, -1.15 + Math.cos(i) * 0.07, 1.3 + (i % 3) * 0.03, Math.sin(i) * 0.07, 1, 10); officeChair(0.3, 0.85, 0, I.black); });
        b.at(-0.35, 1.72, d / 2 - 0.36, Math.PI, () => b.plane(2.3, 0.5, additive(A.words('SMART MAKTABI', 920, 200, '#000000', '#ffe2b0', 120), '#ffffff', 2.2), 0, 0, 0.03));
        board('reception', 1.7, bc, F + 0.03, 1.5); data.tv = L(bc, 1.5, F + 0.9); sofa(-w / 2 + 0.6, -1.5, -D90, I.beige, 1.9); lampTable(-w / 2 + 0.5, -2.85); plant(w / 2 - 0.55, 2.9, 1.2); plant(-w / 2 + 0.55, 2.9, 1.2); [-1.2, 0, 1.2].forEach((x) => pendant(x - 0.35, 0.7, 1.0));
        data.lamps = [L(-0.4, 2.1, 0.2), L(0, 2.3, -d / 3), L(0, 2.3, d / 3), L(-w / 2 + 0.6, 1.1, -2.8)]; look(0.9, -d / 2 + 1.5, -0.4, 1.4, -0.1);
      } else if (q.type === 'it') {
        floor(I.rug); cove(w - 0.14, d - 0.14, 0, 0); headwall(-w / 2 + 0.08, xr, F, I.walnut); board('it', 2.05, bc, F + 0.03, 1.5); data.tv = L(bc, 1.5, F + 0.9);
        const rows = 4; for (let k = 0; k < rows; k++) [-1, 1].forEach((s) => { const x = s * (w / 2 - 0.92), z = -d / 2 + 2.35 + k * 1.3; b.at(x, 0, z, 0, () => {
          shade(1.5, 0.65, 0, 0); b.box(1.56, 0.04, 0.68, I.oak, 0, 0.72, 0, 0.012); [-0.7, 0.7].forEach((t) => b.box(0.05, 0.72, 0.6, I.black, t, 0, 0, 0.01)); solid(1.56, 0.68, 0, 0);
          b.box(0.62, 0.37, 0.025, I.black, -0.1, 0.9, -0.16, 0.008); b.plane(0.59, 0.332, M.code, -0.1, 1.085, -0.146); b.box(0.04, 0.16, 0.04, I.steel, -0.1, 0.76, -0.18); b.cyl(0.11, 0.11, 0.012, I.steel, -0.1, 0.76, -0.17); b.box(0.42, 0.018, 0.14, I.black, -0.1, 0.76, 0.12, 0.006); b.box(0.06, 0.025, 0.1, I.black, 0.22, 0.76, 0.12, 0.01); b.box(0.2, 0.42, 0.42, I.black, 0.55, 0.76, 0, 0.015); b.box(0.205, 0.012, 0.3, k % 2 ? I.led : I.cool, 0.55, 1.1, 0, 0);
          officeChair(-0.1, 0.62, 0, [I.navy, I.red][k % 2]); }); });
        // robot qo'l
        b.at(-0.0, 0, d / 2 - 0.62, 0, () => { b.box(1.1, 0.72, 0.45, I.white, 0, 0, 0, 0.03); solid(1.1, 0.5, 0, 0); b.cyl(0.12, 0.15, 0.08, I.black, 0, 0.72, 0); b.box(0.1, 0.42, 0.1, I.orange, 0, 0.78, 0, 0.03, [0, 0, 0.35]); b.box(0.08, 0.36, 0.08, I.orange, 0.04, 1.08, 0, 0.03, [0, 0, -1.0]); b.ball(0.07, I.black, -0.07, 1.17, 0); b.ball(0.055, I.black, 0.2, 1.34, 0); b.box(0.025, 0.12, 0.03, I.steel, 0.2, 1.2, 0.03, 0); b.box(0.025, 0.12, 0.03, I.steel, 0.24, 1.2, -0.03, 0); });
        linear(d - 3, -w / 4, 0.4, 'z'); linear(d - 3, w / 4, 0.4, 'z'); data.lamps = [L(-w / 4, 2.2, -d / 4), L(w / 4, 2.2, -d / 4), L(-w / 4, 2.2, d / 4), L(w / 4, 2.2, d / 4)]; look(0.05, d / 2 - 1.35, -0.3, -d / 2, -0.1);
      } else {
        const lect = q.type === 'lecture';
        floor(lect ? I.darkFloor : I.oakFloor); cove(w - 0.14, d - 0.14, 0, 0); headwall(-w / 2 + 0.08, xr, F, lect ? I.walnut : I.honey); board(q.type, Math.min(2.2, xr + w / 2 - 0.4), bc, F + 0.03, 1.5); data.tv = L(bc, 1.5, F + 0.9);
        // yon devor: yumshoq panellar va suratlar
        const sideOut = (s: number) => { const p = L((s * w) / 2, 0, 0); return Math.max(Math.abs(p.x), Math.abs(p.z)) > 9.5; };
        [-1, 1].forEach((s) => { const out = sideOut(s), z0 = s > 0 ? 1.15 : 0.1; panels(d - 0.2 - z0, s * (w / 2 - (out ? 0.09 : 0.062)), z0 / 2, -s * D90, tint, 0, out ? 0.72 : 1.0);
          if (!out) b.at(s * (w / 2 - 0.085), 0, 0.1, -s * D90, () => { if (s < 0) { frame(1.35, 0.9, ART[(q.floor + q.cx * 3 + 40) % 4 | 0], 0.7, 1.72, 0.0); frame(0.56, 0.75, picture(POSTERS[q.type]!), -1.1, 1.7, 0.0, I.oak); } else { frame(0.56, 0.75, picture(POSTERS[q.type]!), 0.5, 1.7, 0.0, I.oak); frame(1.1, 0.74, ART[(q.floor + 2) % 4], -1.0, 1.72, 0.0); } }); });
        // o'qituvchi stoli
        const small = d < 7.3;
        if (!lect) b.at(-w / 2 + 0.95, 0, F + 0.95, 0, () => { shade(1.2, 0.6, 0, 0); b.cyl(0.42, 0.42, 0.035, I.red, 0, 0.71, 0, 30); b.cyl(0.035, 0.035, 0.7, I.brass, 0, 0.02, 0, 12); b.cyl(0.24, 0.26, 0.025, I.brass, 0, 0, 0, 24); b.box(0.32, 0.014, 0.22, I.steel, 0.02, 0.747, 0.05, 0.004); b.cyl(0.03, 0.05, 0.02, I.brass, -0.24, 0.745, -0.18, 14); b.cyl(0.008, 0.008, 0.26, I.brass, -0.24, 0.76, -0.18, 6); b.cyl(0.05, 0.1, 0.11, I.shade, -0.24, 0.98, -0.18, 18); solid(0.8, 0.8, 0, 0); });
        const n = small ? 3 : lect ? 4 : 4, dz = small ? 1.22 : 1.27, chairM = [I.navy, I.red, I.navy, I.red];
        for (let k = 0; k < n; k++) [-1, 1].forEach((s) => { const dw = lect ? 1.45 : 1.24, x = s * (0.46 + dw / 2), z = -d / 2 + (lect ? 2.35 : 2.45) + k * dz; b.at(x, 0, z, 0, () => {
          shade(dw, 0.75, 0, 0.1); b.box(dw, 0.035, 0.52, lect ? I.walnut : I.oak, 0, 0.71, 0, 0.012); b.box(dw - 0.1, 0.3, 0.02, lect ? I.walnut : I.white, 0, 0.38, -0.2, 0.005); [-1, 1].forEach((t) => { b.box(0.035, 0.7, 0.42, I.black, t * (dw / 2 - 0.08), 0.0, 0, 0.008); }); solid(dw, 0.52, 0, 0);
          [-1, 1].forEach((t) => chair(t * dw * 0.25, 0.5, 0, lect ? I.wine : chairM[k])); solid(dw - 0.2, 0.42, 0, 0.5);
          if (r() > 0.25) { b.box(0.17, 0.022, 0.23, [I.wine, I.navy, I.mint, I.orange][(r() * 4) | 0], -dw * 0.25, 0.746, 0.02, 0.004, [0, r() * 0.5 - 0.2, 0]); b.box(0.2, 0.006, 0.26, I.paper, dw * 0.22, 0.746, 0.02, 0, [0, r() * 0.4 - 0.2, 0]); }
          if (r() > 0.6) { b.cyl(0.035, 0.03, 0.09, I.gloss, dw * 0.42, 0.746, -0.12, 12); for (let i = 0; i < 4; i++) b.cyl(0.004, 0.004, 0.12, [I.red, I.blue, I.orange, I.leaf][i], dw * 0.42 + (i - 1.5) * 0.01, 0.77, -0.12 + (i % 2) * 0.012, 5); }
        }); });
        if (lect) b.at(-w / 2 + 0.75, 0, F + 1.0, 0.0, () => { b.box(0.62, 1.05, 0.42, I.walnut, 0, 0, 0, 0.03); b.box(0.72, 0.035, 0.5, I.oak, 0, 1.06, 0.02, 0.012, [0.18, 0, 0]); b.box(0.5, 0.02, 0.012, I.led, 0, 0.12, 0.215, 0); b.cyl(0.006, 0.006, 0.26, I.black, 0.18, 1.08, -0.1, 6); solid(0.7, 0.5, 0, 0); });
        // deraza ostidagi past shkaf yoki ichki devor bo'lsa kitob javoni
        const back = L(0, 0, d / 2), ext = Math.max(Math.abs(back.x), Math.abs(back.z)) > 9.5;
        if (ext) { b.box(w - 0.9, 0.62, 0.36, I.oak, 0, 0, d / 2 - 0.36, 0.015); b.box(w - 0.86, 0.03, 0.4, I.gloss, 0, 0.62, d / 2 - 0.36, 0.01); const m = Math.round(w / 0.6); for (let i = 1; i < m; i++) b.box(0.008, 0.56, 0.01, I.black, -(w - 0.9) / 2 + (i * (w - 0.9)) / m, 0.03, d / 2 - 0.545, 0); solid(w - 0.9, 0.4, 0, d / 2 - 0.36); b.ball(0.13, I.blue, -w / 4, 0.84, d / 2 - 0.38, 1, 20); b.cyl(0.08, 0.1, 0.03, I.brass, -w / 4, 0.655, d / 2 - 0.38); b.cyl(0.1, 0.07, 0.14, I.pot, w / 4, 0.65, d / 2 - 0.38); for (let i = 0; i < 7; i++) b.ball(0.07, i % 2 ? I.leaf : I.leaf2, w / 4 + Math.cos(i * 2.4) * 0.08, 0.86 + (i % 3) * 0.05, d / 2 - 0.38 + Math.sin(i * 2.4) * 0.08, 1.2, 9); }
        else { shelf(Math.min(3.2, w - 1), 2.1, 0, d / 2 - 0.25, Math.PI); }
        plant(w / 2 - 0.42, d / 2 - 0.85, 0.95);
        linear(w - 1.6, 0, -d / 2 + 2.2, 'x'); linear(w - 1.6, 0, 0.1, 'x'); linear(w - 1.6, 0, d / 2 - 1.7, 'x');
        data.lamps = [L(-w / 4, 2.25, -d / 3), L(w / 4, 2.25, 0), L(-w / 4, 2.25, d / 4), L(-w / 2 + 0.9, 1.3, F + 0.9)]; look(0, d / 2 - (small ? 0.95 : 1.15), -0.35, -d / 2, -0.1);
      }
    });
    rooms.set(q.id, data);
  });

  /* ===== zinapoya ===== */
  PLAN[f - 1].stairs.forEach(([sx, sy, sw, sd]) => b.at(px(sx + sw / 2), y, px(sy + sd / 2), 0, () => {
    const w = sw * 0.05, d = sd * 0.05, n = 13, st = d / n, top = f < 4;
    for (let i = 0; i < n; i++) { b.box(w - 0.06, top ? 0.17 * (i + 1) : 0.05, st + 0.02, I.darkStone, 0, 0, d / 2 - st / 2 - i * st, 0.008); if (top) b.box(w - 0.12, 0.012, 0.012, I.led, 0, 0.17 * (i + 1) - 0.02, d / 2 - i * st + 0.012, 0); }
    [-1, 1].forEach((s) => { b.box(0.03, 0.03, Math.hypot(d, top ? 2.2 : 0), I.brass, s * (w / 2 - 0.02), top ? 2.0 : 0.9, 0, 0.01, [top ? Math.atan2(2.2, d) : 0, 0, 0]); for (let i = 0; i < n; i += 2) b.box(0.014, 0.9, 0.014, I.black, s * (w / 2 - 0.02), top ? 0.17 * (i + 1) : 0.05, d / 2 - st / 2 - i * st, 0); });
    solid(w, d, 0, 0);
  }));

  /* ===== yo'lak va foye ===== */
  let hall: FloorData['hall'];
  const at = (x: number, z: number, ry: number, fn: () => void) => b.at(px(x), y, px(z), ry, fn);
  const strip = (x0: number, x1: number, z0: number, z1: number) => at((x0 + x1) / 2, (z0 + z1) / 2, 0, () => cove((x1 - x0) * 0.05, (z1 - z0) * 0.05, 0, 0, 0.32));
  if (f === 1) {
    strip(3, 270, 160, 196); strip(270, 397, 160, 334); strip(3, 397, 336, 397);
    at(200, 368, 0, () => { flat(3.6, 2.2, I.rugWine, 0, 0.012, 0); flat(3.3, 1.9, I.rugSand, 0, 0.016, 0); });
    at(330, 262, 0, () => { flat(4.2, 4, I.rug, 0, 0.012, 0); b.cyl(0.5, 0.5, 0.035, I.red, 0, 0.4, 0, 30); b.cyl(0.05, 0.05, 0.4, I.brass, 0, 0, 0); b.cyl(0.28, 0.3, 0.02, I.brass, 0, 0, 0); b.box(0.3, 0.02, 0.22, I.wine, -0.15, 0.44, 0.05); solid(0.9, 0.9, 0, 0); pendant(-0.35, 0, 0.7); pendant(0.35, 0.1, 0.9); });
    at(330, 226, Math.PI, () => sofa(0, 0, 0, I.navy, 2.3)); at(330, 298, 0, () => sofa(0, 0, 0, I.beige, 2.3)); at(364, 224, 0, () => lampTable(0, 0));
    // sovrinlar vitrinasi
    at(238, 341, 0, () => { b.box(2.2, 0.6, 0.42, I.walnut, 0, 0, 0, 0.02); [0.6, 1.05, 1.5, 1.95].forEach((h) => { b.box(2.2, 0.025, 0.4, I.gloss, 0, h, 0, 0.005); b.box(2.1, 0.01, 0.01, I.led, 0, h - 0.012, 0.18, 0); }); [-1.08, 1.08].forEach((x) => b.box(0.03, 1.4, 0.4, I.brass, x, 0.6, 0)); solid(2.2, 0.5, 0, 0); for (let k = 0; k < 3; k++) for (let i = 0; i < 5; i++) { const x = -0.84 + i * 0.42, h = 0.625 + k * 0.45; b.cyl(0.05, 0.06, 0.04, I.black, x, h, 0, 12); b.cyl(0.012, 0.03, 0.08, I.brass, x, h + 0.04, 0, 10); b.cyl(0.075, 0.03, 0.14, (i + k) % 3 ? I.brass : I.steel, x, h + 0.12, 0, 16); } });
    // bayroq
    at(376, 176, 0, () => { b.cyl(0.2, 0.24, 0.06, I.black, 0, 0, 0); b.cyl(0.018, 0.018, 2.4, I.brass, 0, 0, 0, 10); b.ball(0.04, I.brass, 0, 2.42, 0); const g = new THREE.PlaneGeometry(1.1, 0.6, 24, 4), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 7) * 0.05 * (p.getX(i) + 0.55)); g.computeVertexNormals(); const m = picture(A.flag(), 0.8); m.side = THREE.DoubleSide; b.add(g, m, 0.57, 2.05, 0); solid(0.4, 0.4, 0, 0); });
    // axborot stendlari
    [[290, 'QABUL', ['2026–2027', '1–11 sinflar', 'ochiq'], '#FF965C', '#101C35'], [324, 'YUTUQLAR', ['IELTS 8.0', "7-sinf o'quvchisi"], '#C7F2DF', '#101C35'], [358, 'IELTS', ['IDP · British', 'Council', 'imtihonlari'], '#17357a', '#ffffff']].forEach(([x, t, l, c, k], i) => at(x as number, 348, 0, () => { b.box(0.9, 0.05, 0.4, I.black, 0, 0, 0); b.box(0.96, 1.62, 0.05, I.oak, 0, 0.05, 0, 0.015); b.plane(0.86, 1.15, picture(A.poster(t as string, l as string[], c as string, k as string, i + 3)), 0, 1.02, 0.027); solid(0.96, 0.4, 0, 0); }));
    // shkafchalar, kitob burchagi
    at(20, 345, 0, () => shelf(1.3, 1.9, 0, 0, 0)); at(60, 345, 0, () => shelf(1.8, 1.9, 0, 0, 0)); at(100, 345, 0, () => shelf(1.8, 1.9, 0, 0, 0));
    at(60, 372, 0, () => { flat(3, 1.7, I.rugSand, 0, 0.012, 0); [[-0.9, 0, I.mint], [0.9, 0.05, I.orange]].forEach(([x, z, m]) => { b.ball(0.44, m as THREE.Material, x as number, 0.28, z as number, 0.68, 22); solid(0.75, 0.75, x as number, z as number); }); });
    at(168, 341, 0, () => { b.box(3.2, 1.7, 0.36, I.white, 0, 0, 0, 0.02); for (let i = 0; i < 8; i++) { b.box(0.385, 0.8, 0.02, [I.navy, I.mint, I.orange, I.wine][i % 4], -1.4 + i * 0.4, 0.04, 0.185, 0.008); b.box(0.385, 0.8, 0.02, [I.mint, I.wine, I.navy, I.orange][i % 4], -1.4 + i * 0.4, 0.86, 0.185, 0.008); } solid(3.2, 0.42, 0, 0); });
    frameWall(14, 334.5, 0, 0);
    at(110, 159.7, 0, () => frame(1.3, 0.86, ART[2], 0.35, 1.65, 0)); at(22, 159.7, 0, () => frame(1.3, 0.86, ART[0], 0.2, 1.65, 0));
    plant2(388, 388); plant2(276, 172); plant2(300, 390); plant2(12, 178);
    const s = b.world(px(228), 0, px(386)); hall = { name: 'Foye', spot: { x: s.x, z: s.z, yaw: -0.62, pitch: -0.08 }, lamps: [new THREE.Vector3(6.5, y + 2.1, 3.1), new THREE.Vector3(0, y + 2.3, 8.3), new THREE.Vector3(-6.5, y + 2.3, 8.3), new THREE.Vector3(6.8, y + 2.2, 8)] };
  } else if (f < 4) {
    const c0 = f === 2 ? 187 : 180, c1 = f === 2 ? 218 : 221, xe = f === 2 ? 397 : 226;
    strip(3, xe, c0, c1); if (f === 3) strip(230, 397, 349, 397);
    at((3 + xe) / 2, (c0 + c1) / 2, 0, () => flat((xe - 3) * 0.05 - 1.2, 0.95, I.rugWine, 0, 0.012, 0));
    (f === 2 ? [46, 150, 262] : [96, 150]).forEach((x, i) => { at(x, c0 - 0.0 + 1.35, 0, () => frame(0.96, 0.64, ART[(i + f) % 4], 0.2, 1.66, 0.0)); at(x + 6, c1 - 1.35, Math.PI, () => frame(0.96, 0.64, ART[(i + f + 1) % 4], 0.2, 1.66, 0.0)); });
    if (f === 2) { plant2(390, 203, 0.8); plant2(9, 203, 0.8); at(210, 12, 0, () => plant(0, 0, 1.1)); at(210, 60, 0, () => pendant(0, 0, 0.8)); }
    else { plant2(9, 200, 0.8); at(204, 14, 0, () => sofa(0, 0, Math.PI, I.beige, 1.8)); at(204, 60, 0, () => pendant(0, 0, 0.8)); plant2(388, 388); at(312, 372, 0, () => sofa(0, 0, 0, I.navy, 2.2)); }
    const zc = px((c0 + c1) / 2); hall = { name: "Yo'lak", spot: { x: px(f === 2 ? 372 : 30), z: zc, yaw: f === 2 ? D90 : -D90, pitch: -0.06 }, lamps: [-7, -1.5, 4, 8].map((x, i) => (f === 3 && i === 3 ? new THREE.Vector3(0.2, y + 2.2, -6) : new THREE.Vector3(x, y + 2.3, zc))) };
  } else {
    hall = { name: 'Markaz', spot: { x: 0.2, z: 7.4, yaw: 0, pitch: -0.08 }, lamps: [new THREE.Vector3(-1, y + 2.2, 6), new THREE.Vector3(-4, y + 2.2, 0), new THREE.Vector3(3, y + 2.2, 0), new THREE.Vector3(0, y + 2.2, -6)] };
  }
  function plant2(x: number, z: number, s = 1.1) { at(x, z, 0, () => plant(0, 0, s)); }
  function frameWall(x: number, z: number, ry: number, i: number) { at(x, z, ry, () => frame(0.8, 0.55, ART[i], 0, 2.35, 0.05)); }

  const group = b.build({ cast: true });
  group.add(buildCurtains(f));
  let update: FloorData['update'];
  if (f === 3) { const g = ROOMS.find((q) => q.type === 'gym')!, ball = new THREE.Mesh(new THREE.SphereGeometry(0.12, 20, 14), I.orange); ball.castShadow = true; group.add(ball); update = (t) => { ball.position.set(g.cx + 1, y + 0.13 + Math.abs(Math.sin(t * 3.1)) * 1.15, g.cz + 1.4); ball.rotation.x = t * 2; }; }
  group.visible = false;
  return { group, solids, rooms, hall, update };
}
const POSTERS: Partial<Record<RoomType, THREE.Texture>> = {
  english: A.poster('Speak up', ['Listen', 'Read', 'Write', 'Speak'], '#f3e6cc', '#17357a', 2), mother: A.poster('Ona tili', ['Nutq madaniyati', 'Adabiyot', 'Insho'], '#d8efe2', '#0f4a41', 3),
  math: A.poster('π = 3,14159', ['a² + b² = c²', 'sin²x + cos²x = 1', 'S = πr²'], '#efe3ff', '#3a1f6b', 4), sat: A.poster('SAT 1600', ['Math 800', 'Reading 800', 'Digital SAT'], '#ffe5d6', '#7a2c12', 5), lecture: A.poster('Koinot', ['Quyosh tizimi', 'Yulduzlar', 'Galaktika'], '#101c35', '#ffe0a8', 6),
};

/* ===== pardalar: buklamlar vertex shaderda yig'iladi ===== */
function buildCurtains(f: number) {
  const list: { w: Win; s: number }[] = []; WINDOWS.forEach((w) => { if (w.floor === f && w.kind !== 'door') list.push({ w, s: -1 }, { w, s: 1 }); });
  const geo = new THREE.PlaneGeometry(1, 1, 48, 1); geo.translate(0.5, 0, 0);
  const at = new Float32Array(list.length * 2);
  const mat = inner({ color: '#fff4e2', roughness: 1, side: THREE.DoubleSide, transparent: true, opacity: 0.86, depthWrite: false });
  const base = mat.onBeforeCompile;
  mat.onBeforeCompile = (s, gl) => {
    base.call(mat, s, gl); s.uniforms.uCur = U.curtain; s.uniforms.uT = U.time;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aC;uniform float uCur,uT;varying float vFold;')
      .replace('#include <beginnormal_vertex>', `float cw=mix(1.,.24,uCur);float n6=aC.x*7.;float ph=position.x*n6*6.28318+aC.y;float am=mix(.028,.05,uCur);
        float sway=sin(uT*.9+aC.y+position.x*3.)*.012*(.5-position.y);
        vec3 objectNormal=normalize(vec3(-cos(ph)*am*n6*6.28/(aC.x*cw+.001),0.,1.));vFold=.5+.5*sin(ph);
        #ifdef USE_TANGENT
        vec3 objectTangent=vec3(1.,0.,0.);
        #endif`)
      .replace('#include <begin_vertex>', 'vec3 transformed=vec3(position.x*cw,position.y,sin(ph)*am+sway);');
    // instansiyalangan mesh: dunyo koordinatasi va normal
    s.vertexShader = s.vertexShader.replace('vIW=(modelMatrix*vec4(transformed,1.)).xyz;vIN=normalize(mat3(modelMatrix)*objectNormal);', 'vIW=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;vIN=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*objectNormal);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vFold;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=.72+.28*vFold;diffuseColor.a*=.66+.34*(1.-vFold);');
  };
  const m = new THREE.InstancedMesh(geo, mat, list.length);
  list.forEach(({ w, s }, i) => {
    const [nx, nz] = NORMAL[w.side], half = w.w / 2 + 0.16, h = CEIL - 0.16 - 0.06, d = B.W / 2 - 0.31;
    // s=-1 chap chetdan, s=1 o'ng chetdan yopiladi; ichkariga qaragan lokal o'qlar
    const o = new THREE.Object3D(); o.position.set(nx ? nx * d : w.u, floorY(f) + 0.06 + h / 2, nz ? nz * d : w.u); o.rotation.y = YAW[w.side] + Math.PI; o.updateMatrix();
    const p = new THREE.Vector3(s * half, 0, 0).applyMatrix4(o.matrix);
    m.setMatrixAt(i, new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), o.rotation.y + (s > 0 ? Math.PI : 0)), new THREE.Vector3(half + 0.02, h, 1)));
    at.set([half, i * 1.7], i * 2);
  });
  geo.setAttribute('aC', new THREE.InstancedBufferAttribute(at, 2)); m.renderOrder = 7; m.frustumCulled = false;
  return m;
}
