import * as THREE from 'three';
import { B, WELL, NORMAL, ROOMS, SHORT, WINDOWS, doorOf, floorY, halfOf, px, pz, PLAN, type Room, type RoomType, type Side } from '../config';
import { Builder, metreUV } from './util';
import { I, U, inner, picture, screen } from './materials';
import { YAW, localU, wallGeo } from './school';
import * as A from './art';
import { CHALK, MURAL, type MuralName } from './murals';

export interface Box { x0: number; x1: number; z0: number; z1: number }
export interface Spot { x: number; z: number; yaw: number; pitch: number }
export interface RoomData { room: Room; spot: Spot; lamps: THREE.Vector3[]; tv: THREE.Vector3 | null }
export interface FloorData { group: THREE.Group; solids: Box[]; rooms: Map<string, RoomData>; hall: { spot: Spot; name: string; lamps: THREE.Vector3[] }; stair: Spot; update?: (t: number) => void }

const CEIL = B.CEIL, D90 = Math.PI / 2;
const ROT: Record<Side, number> = { n: 0, s: Math.PI, w: D90, e: -D90 };
const M = {
  shadow: new THREE.MeshBasicMaterial({ map: A.softBox(), color: '#0a0604', transparent: true, opacity: 0.45, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }),
  code: screen(A.lessonTex('it'), 0.06, 1.5),
  smart: picture(A.words('SMART', 420, 90, '#16254a', '#dfe5ee', 58), 0.5),
  net: inner({ color: '#ffffff', roughness: 0.9, wireframe: true }),
};
const LESSONS = new Map<RoomType, THREE.Material>();
const lesson = (t: RoomType) => { if (!LESSONS.has(t)) LESSONS.set(t, screen(A.lessonTex(t))); return LESSONS.get(t)!; };
/** Har bir sinfning devor rasmi (suratlardagi kabi yashil devorda). */
const WALLART: Record<string, MuralName> = { '101': 'learning', '102': 'world', '103': 'ona', '105': 'maths', '106': 'solution', '107': 'world', '201': 'history', '202': 'world', '203': 'learning', '204': 'solution', '205': 'bars', '206': 'world', '207': 'solution', '208': 'world', '301': 'history', '302': 'world', '304': 'ona', '305': 'world' };
/** Yo'lakdagi rasm: eshik va xona raqamidan bo'sh qolgan devor bo'lagiga qo'yiladi. */
const HALLART: Record<string, MuralName> = { '102': 'maths', '106': 'learning', '202': 'learning', '207': 'history', '302': 'learning', '304': 'maths' };

export function buildFloor(f: number): FloorData {
  const b = new Builder(), solids: Box[] = [], rooms = new Map<string, RoomData>(), y = floorY(f);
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
  const chairs3 = (x: number, z: number, ry: number, n = 3) => b.at(x, 0, z, ry, () => { // kutish zalidagi ko'k kreslolar, old tomoni -z
    const w = n * 0.56; b.box(w, 0.05, 0.06, I.steel, 0, 0.34, 0.02); [-w / 2 + 0.2, w / 2 - 0.2].forEach((q) => { b.box(0.05, 0.34, 0.05, I.steel, q, 0, 0.02); b.box(0.05, 0.03, 0.5, I.steel, q, 0, 0); });
    for (let i = 0; i < n; i++) { const q = -w / 2 + 0.28 + i * 0.56; b.box(0.5, 0.05, 0.46, I.blueSeat, q, 0.4, 0, 0.02); b.box(0.5, 0.44, 0.05, I.blueSeat, q, 0.48, 0.24, 0.02, [0.16, 0, 0]); } solid(w, 0.6, 0, 0.05);
  });
  const armchair = (x: number, z: number, ry: number) => b.at(x, 0, z, ry, () => { b.box(0.95, 0.42, 0.8, I.beige, 0, 0.06, 0, 0.05); b.box(0.95, 0.55, 0.2, I.beige, 0, 0.42, 0.34, 0.07); [-1, 1].forEach((s) => b.box(0.14, 0.58, 0.82, I.charcoal, s * 0.5, 0.04, 0, 0.04)); solid(1.15, 0.9, 0, 0); });
  /** Maktab partasi: kulrang usti, SMART yozuvli to'q ko'k yon panellar; stullari yog'och o'tirg'ichli. */
  const desk = (x: number, z: number, w = 1.2) => b.at(x, 0, z, 0, () => {
    shade(w, 0.8, 0, 0.1); b.box(w, 0.035, 0.5, I.desk, 0, 0.72, 0, 0.012); b.box(w - 0.1, 0.32, 0.018, I.desk, 0, 0.38, -0.16, 0.004);
    [-1, 1].forEach((s) => { b.box(0.045, 0.68, 0.2, I.leg, s * (w / 2 - 0.07), 0.04, 0, 0.01); b.box(0.06, 0.05, 0.5, I.leg, s * (w / 2 - 0.07), 0, 0, 0.012); b.plane(0.46, 0.1, M.smart, s * (w / 2 - 0.046), 0.4, 0, [0, s * D90, s * D90]); }); solid(w, 0.5, 0, 0);
    [-1, 1].forEach((s) => b.at(s * w * 0.25, 0, 0.5, 0, () => { b.box(0.38, 0.02, 0.38, I.ply, 0, 0.44, 0, 0.008); b.box(0.38, 0.2, 0.018, I.ply, 0, 0.66, 0.2, 0.008, [0.12, 0, 0]); [-0.17, 0.17].forEach((q) => { b.box(0.024, 0.84, 0.024, I.leg, q, 0.02, 0.19, 0.006); b.box(0.024, 0.024, 0.4, I.leg, q, 0.42, 0, 0.006); b.box(0.024, 0.42, 0.024, I.leg, q, 0.02, -0.12, 0.006); b.box(0.024, 0.024, 0.42, I.leg, q, 0, 0.02, 0.006); }); })); solid(w - 0.2, 0.42, 0, 0.5);
  });
  const lamp = (x: number, z: number) => { b.cyl(0.13, 0.13, 0.03, I.gloss, x, CEIL - 0.03, z, 24); b.cyl(0.115, 0.115, 0.006, I.cool, x, CEIL - 0.036, z, 24); };
  const tubes = (x: number, z: number, along: 'x' | 'z', l = 1.2) => { b.box(along === 'x' ? l : 0.12, 0.05, along === 'x' ? 0.12 : l, I.gloss, x, CEIL - 0.05, z, 0.01); b.box(along === 'x' ? l - 0.06 : 0.07, 0.01, along === 'x' ? 0.07 : l - 0.06, I.cool, x, CEIL - 0.058, z, 0); };
  const beam = (w: number, x: number, z: number, along: 'x' | 'z' = 'x') => b.box(along === 'x' ? w : 0.36, 0.26, along === 'x' ? 0.36 : w, I.ceil, x, CEIL - 0.26, z, 0.01);
  const mural = (name: MuralName, x: number, cy: number, z: number, ry: number, max = 9) => { const q = MURAL[name](), k = Math.min(1, max / q.w); b.plane(q.w * k, q.h * k, q.m, x, cy, z, [0, ry, 0]); };
  const tvOn = (t: RoomType, w: number, x: number, z: number, cy = 1.6) => { const h = w * 0.5625; b.box(w + 0.05, h + 0.05, 0.05, I.black, x, cy - h / 2 - 0.025, z + 0.03, 0.01); b.plane(w, h, lesson(t), x, cy, z + 0.057); };
  /** Uch bo'lakli yashil bo'r doskasi yoki oq marker doskasi. */
  const board3 = (t: string, x: number, z: number, white: boolean) => {
    if (white) { b.box(2.7, 1.14, 0.03, I.steel, x, 0.93, z + 0.015, 0.008); b.box(2.62, 1.06, 0.012, I.gloss, x, 0.97, z + 0.03, 0); b.box(0.7, 0.03, 0.07, I.steel, x, 0.9, z + 0.05); return; }
    [[-1.05, 0.68], [0, 1.4], [1.05, 0.68]].forEach(([q, w]) => { b.box(w, 1.12, 0.03, I.steel, x + q, 0.94, z + 0.015, 0.008); b.box(w - 0.06, 1.06, 0.012, I.chalk, x + q, 0.97, z + 0.03, 0); }); const c = (CHALK[t] ?? CHALK.lecture)(); b.plane(1.34, 1.34 / 2.6, c.m, x, 1.62, z + 0.044); b.box(1.2, 0.03, 0.07, I.steel, x, 0.91, z + 0.05);
  };

  /* ===== qobiq: pol, shift, devorlar ===== */
  const W = B.W - 0.3, D = B.D - 0.3;
  b.at(0, y, 0, 0, () => {
    if (f === 4) [[-W / 2, W / 2, -D / 2, WELL.z0], [-W / 2, W / 2, WELL.z1, D / 2], [-W / 2, WELL.x0, WELL.z0, WELL.z1], [WELL.x1, W / 2, WELL.z0, WELL.z1]].forEach(([p, q, r, t]) => flat(q - p, t - r, I.laminate, (p + q) / 2, 0.004, (r + t) / 2));
    else flat(W, D, f === 1 ? I.tile : I.lino, 0, 0.004, 0);
    const ceil = (x0: number, x1: number, z0: number, z1: number) => b.add(metreUV(new THREE.BoxGeometry(x1 - x0, 0.06, z1 - z0)), I.ceil, (x0 + x1) / 2, CEIL + 0.03, (z0 + z1) / 2);
    if (f === 3) { // 4-qavatga chiqish o'rni: shift ochiq
      const [x0, x1, z0, z1] = [11.2, 15.62, 4.56, 6.36]; ceil(-W / 2, W / 2, -D / 2, z0); ceil(-W / 2, W / 2, z1, D / 2); ceil(-W / 2, x0, z0, z1); ceil(x1, W / 2, z0, z1);
      b.box(x1 - x0, 0.02, z1 - z0, I.white, (x0 + x1) / 2, CEIL + 0.18, (z0 + z1) / 2, 0); b.box(0.04, 0.2, z1 - z0, I.white, x0, CEIL, (z0 + z1) / 2, 0); b.box(x1 - x0, 0.2, 0.04, I.white, (x0 + x1) / 2, CEIL, z1, 0); b.box(2.6, 0.012, 0.16, I.cool, (x0 + x1) / 2, CEIL + 0.165, (z0 + z1) / 2, 0);
    } else ceil(-W / 2, W / 2, -D / 2, D / 2);
    (['s', 'n', 'e', 'w'] as Side[]).forEach((s) => { const H = halfOf(s); b.at(0, 0, 0, YAW[s], () => {
      b.add(wallGeo(s, f, (s === 'e' || s === 'w' ? B.D : B.W) - 0.2, 0.14, -0.012), I.wall, 0, 0, H - 0.17);
      WINDOWS.filter((w) => w.floor === f && w.side === s && w.kind === 'win').forEach((w) => { // tokcha va batareya
        const x = localU(w); b.box(w.w + 0.16, 0.035, 0.3, I.gloss, x, w.y - 0.03, H - 0.26);
        for (let i = 0; i < 11; i++) b.box(0.075, 0.5, 0.08, I.gloss, x - 0.45 + i * 0.09, 0.14, H - 0.27, 0.015); b.cyl(0.012, 0.012, 0.6, I.gloss, x + 0.56, 0.05, H - 0.27, 6); solid(1.1, 0.2, x, H - 0.27);
      });
    }); });
  });
  const ex = B.W / 2 - 0.17, ez = B.D / 2 - 0.17;
  solids.push({ x0: -ex - 1, x1: -ex, z0: -ez - 1, z1: ez + 1 }, { x0: ex, x1: ex + 1, z0: -ez - 1, z1: ez + 1 }, { x0: -ex - 1, x1: ex + 1, z0: -ez - 1, z1: -ez }, { x0: -ex - 1, x1: ex + 1, z0: ez, z1: ez + 1 });

  const open = f === 4; // 4-qavat — ochiq kovorking
  const list = ROOMS.filter((q) => q.floor === f);
  const T = 0.12, WH = CEIL + 0.02, DH = 2.62;
  const facadeSide = (at: number, s: Side) => Math.abs(at) > halfOf(s) - 0.5;
  if (!open) list.forEach((q) => {
    const { u: du, gap, len, off } = doorOf(q), gym = q.type === 'gym', paintM = gym || q.type === 'reception' ? I.wall : I.green;
    b.at(0, y, 0, 0, () => (['n', 's', 'e', 'w'] as Side[]).forEach((s) => {
      const horiz = s === 'n' || s === 's', at = s === 'n' ? q.z0 : s === 's' ? q.z1 : s === 'e' ? q.x1 : q.x0, sg = s === 's' || s === 'e' ? 1 : -1;
      const a0 = horiz ? q.x0 : q.z0, a1 = horiz ? q.x1 : q.z1;
      if (facadeSide(at, s)) { // fasad devorining shu xonaga tegishli qismi xona rangida
        const sh = new THREE.Shape([[a0, 0], [a1, 0], [a1, CEIL], [a0, CEIL]].map((p) => new THREE.Vector2(p[0], p[1])));
        WINDOWS.filter((w) => w.floor === f && w.side === s && w.u > a0 && w.u < a1).forEach((w) => { const h = new THREE.Path(), k = w.w / 2 - 0.01, t = w.y + w.h; h.moveTo(w.u - k, w.y); h.lineTo(w.u + k, w.y); h.lineTo(w.u + k, t); if (w.arch) h.absarc(w.u, t, k, 0, Math.PI, false); else h.lineTo(w.u - k, t); h.lineTo(w.u - k, w.y); sh.holes.push(h); });
        const g = new THREE.ShapeGeometry(sh, 12), p = g.attributes.position, n = g.attributes.normal, H = halfOf(s) - 0.176, idx = g.index!; // ichkariga qaragan tekislik
        for (let i = 0; i < p.count; i++) { const u = p.getX(i), h = p.getY(i); if (horiz) { p.setXYZ(i, u, h, sg * H); n.setXYZ(i, 0, 0, -sg); } else { p.setXYZ(i, sg * H, h, u); n.setXYZ(i, -sg, 0, 0); } }
        if (horiz ? sg > 0 : sg < 0) for (let i = 0; i < idx.count; i += 3) { const t = idx.getX(i); idx.setX(i, idx.getX(i + 1)); idx.setX(i + 1, t); }
        b.add(metreUV(g), paintM); return;
      }
      const u0 = a0 - 0.05, u1 = a1 + 0.05;
      const slab = (a: number, c: number, y0: number, h: number, th: number, o: number, m: THREE.Material) => { const l = c - a, mid = (a + c) / 2; if (l > 0.02) b.box(horiz ? l : th, h, horiz ? th : l, m, horiz ? mid : at + o, y0, horiz ? at + o : mid, 0); };
      const piece = (a: number, c: number, y0: number, h: number, col = true) => {
        slab(a, c, y0, h, T, 0, I.wall); slab(Math.max(a, a0 + 0.02), Math.min(c, a1 - 0.02), y0, h, 0.012, -sg * (T / 2 + 0.006), paintM);
        if (col) { slab(a, c, 0, 0.09, T + 0.05, 0, I.doorFrame); const l = c - a, mid = (a + c) / 2; if (l > 0.02) solid(horiz ? l : T, horiz ? T : l, horiz ? mid : at, horiz ? at : mid); }
      };
      if (s !== q.door) return piece(u0, u1, 0, WH);
      piece(u0, du - gap / 2, 0, WH); piece(du + gap / 2, u1, 0, WH); piece(du - gap / 2, du + gap / 2, DH, WH - DH, false);
      const bx = (uu: number, l: number, y0: number, h: number, th = T + 0.06, m: THREE.Material = I.doorFrame) => b.box(horiz ? l : th, h, horiz ? th : l, m, horiz ? uu : at, y0, horiz ? at : uu, 0.008);
      bx(du - gap / 2 + 0.03, 0.06, 0, DH); bx(du + gap / 2 - 0.03, 0.06, 0, DH); bx(du, gap, DH - 0.06, 0.06); bx(du, gap, 2.1, 0.06); bx(du, gap - 0.12, 2.16, 0.4, 0.04, I.door); bx(du, gap - 0.4, 2.25, 0.22, 0.05, I.milk); // framuga
    }));
    b.at(q.cx, y, q.cz, ROT[q.door], () => { // ochiq eshik tabaqasi, xona raqami va yo'lakdagi rasm
      const ld = q.door === 'n' || q.door === 's' ? q.z1 - q.z0 : q.x1 - q.x0;
      if (!gym) { const dx = len / 2 - 0.27, dz = -ld / 2 + 0.52; b.box(0.045, 2.06, 0.86, I.door, dx, 0.01, dz, 0.006); b.box(0.052, 1.36, 0.17, I.doorFrame, dx, 0.42, dz, 0.004); b.box(0.058, 1.28, 0.1, I.milk, dx, 0.46, dz, 0.004); b.box(0.12, 0.02, 0.12, I.black, dx, 1.02, dz + 0.34); solid(0.08, 0.88, dx, dz); }
      const px0 = gym ? 1.35 : off - 0.86; b.at(px0, 1.72, -ld / 2 - T / 2 - 0.012, Math.PI, () => { b.box(0.46, 0.16, 0.02, I.black, 0, -0.08, 0, 0.006); b.plane(0.44, 0.1375, picture(A.plate(q.no, SHORT[q.type]), 0.4), 0, 0, 0.012); });
      const art = HALLART[q.no], x0 = -len / 2 + 0.25, x1 = px0 - 0.4; // eshikni hech qachon to'smaydi
      if (art) mural(art, (x0 + x1) / 2, 1.55, -ld / 2 - T / 2 - 0.012, Math.PI, x1 - x0);
    });
  });

  /* ===== xona jihozlari (maktab suratlariga qarab) ===== */
  list.forEach((q) => {
    const co = q.type === 'cowork', rot: Side = co ? (q.cx < 0 ? 'w' : 'e') : q.door, turn = rot === 'e' || rot === 'w';
    const w = turn ? q.z1 - q.z0 : q.x1 - q.x0, d = turn ? q.x1 - q.x0 : q.z1 - q.z0;
    const data: RoomData = { room: q, spot: { x: q.cx, z: q.cz, yaw: 0, pitch: -0.08 }, lamps: [], tv: null };
    const L = (x: number, yy: number, z: number) => b.world(x, yy, z);
    const look = (x: number, z: number, tx: number, tz: number, pitch = -0.08) => { const p = L(x, 0, z), t = L(tx, 0, tz); data.spot = { x: p.x, z: p.z, yaw: Math.atan2(-(t.x - p.x), -(t.z - p.z)), pitch }; };
    const out = (x: number, z: number) => { const p = L(x, 0, z); return Math.abs(p.x) > B.W / 2 - 0.5 || Math.abs(p.z) > B.D / 2 - 0.5; };
    b.at(q.cx, y, q.cz, ROT[rot], () => {
      const F = -d / 2 + 0.08, floor = (m: THREE.Material) => flat(w - 0.1, d - 0.1, m, 0, 0.009, 0);
      const side = (s: number) => s * (w / 2 - (out((s * w) / 2, 0) ? 0.03 : 0.085));
      if (q.type === 'gym') {
        // yashil pol, oq devor, sport rasmlari, so'zana — suratdagi zal
        floor(I.gymFloor); for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) tubes(-w / 2 + 1.7 + (i * (w - 3.4)) / 3, -d / 2 + 2 + (k * (d - 4)) / 2, 'z', 1.3); [-d / 6, d / 6].forEach((z) => beam(w - 0.1, 0, z));
        [-1, 1].forEach((s) => b.at(s * (w / 2 - 0.45), 0, 0, -s * D90, () => {
          b.box(0.12, 2.4, 0.12, I.steel, 0, 0, -0.2, 0.02); solid(0.4, 0.4, 0, -0.2); b.box(1.2, 0.72, 0.03, I.gloss, 0, 1.95, 0.0, 0.01); b.box(0.46, 0.32, 0.034, I.red, 0, 2.02, 0.001, 0); b.box(0.4, 0.26, 0.038, I.gloss, 0, 2.05, 0.001, 0);
          const rim = new THREE.TorusGeometry(0.23, 0.014, 8, 28); rim.rotateX(D90); b.add(rim, I.orange, 0, 2.06, 0.28); b.add(new THREE.CylinderGeometry(0.22, 0.13, 0.4, 14, 5, true), M.net, 0, 1.86, 0.28);
        }));
        [-3.6, 3.4].forEach((x) => mural('sport', x, 1.5, F, 0));
        for (let k = 0; k < 3; k++) b.at(side(1) - 0.02, 0, -d / 2 + 1.4 + k * 1.05, -D90, () => { [-0.48, 0.48].forEach((x) => b.box(0.06, 2.4, 0.1, I.ply, x, 0, 0.1)); for (let i = 0; i < 12; i++) b.add(new THREE.CylinderGeometry(0.018, 0.018, 0.96, 8).rotateZ(D90), I.ply, 0, 0.2 + i * 0.19, 0.12); solid(1.05, 0.24, 0, 0.1); });
        b.at(0, 0, d / 2 - 0.75, Math.PI, () => { [-1.6, 1.6].forEach((x) => { b.box(0.04, 1.75, 0.04, I.black, x, 0, 0); b.box(0.04, 0.04, 0.5, I.black, x, 0, 0); }); b.box(3.3, 0.04, 0.04, I.black, 0, 1.75, 0); const m = MURAL.suzani(); b.box(3.2, 0.94, 0.02, I.wine, 0, 0.84, 0.0, 0); b.plane(3.2, 0.95, m.m, 0, 1.31, 0.03); solid(3.4, 0.4, 0, 0); });
        for (let k = 0; k < 4; k++) b.box(1.9, 0.09, 1.0, k % 2 ? I.blue : I.wine, -w / 2 + 1.5, 0.01 + k * 0.095, d / 2 - 1.1, 0.03); solid(1.9, 1.0, -w / 2 + 1.5, d / 2 - 1.1);
        for (let i = 0; i < 6; i++) { const x = 2.6 + i * 0.62; if (x < w / 2 - 0.9) b.at(x, 0, -d / 2 + 0.65, Math.PI, () => { b.box(0.42, 0.03, 0.4, I.charcoal, 0, 0.44, 0); b.box(0.42, 0.3, 0.025, I.charcoal, 0, 0.6, 0.2, 0.01, [0.14, 0, 0]); [-0.19, 0.19].forEach((t) => { b.box(0.022, 0.92, 0.022, I.steel, t, 0, 0.08, 0, [0.24, 0, 0]); b.box(0.022, 0.52, 0.022, I.steel, t, 0, 0, 0, [-0.5, 0, 0]); }); solid(0.45, 0.45, 0, 0); }); }
        tvOn('gym', 1.3, -5.6, F, 1.9); data.tv = L(-5.6, 1.8, F + 0.9);
        data.lamps = [L(-w / 4 - 1, 2.35, 0), L(0, 2.35, 0), L(w / 4 + 1, 2.35, 0), L(0, 2.0, d / 2 - 1.5)]; look(w / 2 - 2.2, d / 2 - 2.0, -w / 2 + 1, -d / 2 + 2.6, -0.06);
      } else if (co) {
        // laminat pol, oq devor, proyektor ekrani, ikki yonida zigzag javon, yengil oq stollar
        const stairZ = q.cx > 0 ? 3.2 : 0, cx0 = 0; for (let i = 0; i < Math.round(w / 2.6); i++) for (let k = 0; k < Math.round(d / 3); k++) lamp(-w / 2 + (i + 0.5) * (w / Math.round(w / 2.6)), -d / 2 + (k + 0.5) * (d / Math.round(d / 3)));
        for (let k = 1; k < 3; k++) beam(w - 0.1, 0, -d / 2 + (k * d) / 3);
        tvOn('cowork', 2.4, cx0, F + 0.28, 1.68); b.box(2.7, 0.1, 0.1, I.gloss, cx0, 2.42, F + 0.32); data.tv = L(cx0, 1.6, F + 1.2);
        [-1, 1].forEach((s) => b.at(cx0 + s * 1.95, 0, F + 0.3, 0, () => { b.box(0.07, 2.0, 0.2, I.gloss, 0, 0, 0); b.box(0.7, 0.24, 0.26, I.gloss, 0, 0, 0); for (let i = 0; i < 5; i++) { const t = i % 2 ? 1 : -1, y0 = 0.42 + i * 0.32; b.box(0.46, 0.025, 0.22, I.gloss, t * 0.17, y0 + 0.08, 0.02, 0, [0, 0, t * 0.78]); [I.blue, I.wine, I.paper, I.mint].forEach((c, k) => b.box(0.028, 0.2, 0.15, c, t * (0.14 + k * 0.045), y0 + 0.12 + k * 0.035, 0.02, 0, [0, 0, t * 0.78 - 1.57 * t])); } solid(0.75, 0.3, 0, 0); }));
        const nx = Math.floor((w - 1.4) / 1.75), nz = Math.floor((d - 5.6) / 1.45);
        for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) { const x = (i - (nx - 1) / 2) * 1.75, z = -d / 2 + 3.4 + k * 1.45, p = L(x, 0, z); if (stairZ && p.z > stairZ && p.x > 10.4) continue; b.at(x, 0, z, 0, () => {
          shade(0.8, 0.6, 0, 0); b.box(0.8, 0.03, 0.52, I.gloss, 0, 0.73, 0, 0.006); b.box(0.74, 0.3, 0.015, I.gloss, 0, 0.42, -0.2, 0); [-0.36, 0.36].forEach((s) => { b.box(0.03, 0.73, 0.03, I.steel, s, 0, 0, 0); b.box(0.03, 0.03, 0.5, I.steel, s, 0, 0, 0); b.box(0.03, 0.03, 0.44, I.steel, s, 0.7, 0, 0); }); solid(0.8, 0.52, 0, 0); chair(0, 0.5, 0, (i + k) % 3 ? I.blueSeat : I.charcoal); solid(0.42, 0.42, 0, 0.5);
          if ((i * 3 + k) % 4 === 0) { b.box(0.32, 0.014, 0.22, I.steel, 0, 0.762, 0.06, 0.004); b.box(0.32, 0.21, 0.01, I.steel, 0, 0.77, -0.06, 0.004, [-0.25, 0, 0]); b.plane(0.29, 0.18, M.code, 0, 0.88, -0.045, [-0.25, 0, 0]); } else if ((i + k) % 2) b.box(0.2, 0.006, 0.28, I.paper, 0.05, 0.762, 0, 0, [0, 0.2, 0]);
        }); }
        [-1, 1].forEach((s) => { if (!stairZ || L(s * (w / 2 - 0.55), 0, d / 2 - 1).z < stairZ) plant(s * (w / 2 - 0.6), d / 2 - 0.8, 0.9); });
        data.lamps = [L(-w / 4, 2.4, -d / 4), L(w / 4, 2.4, -d / 4), L(-w / 4, 2.4, d / 4), L(w / 4, 2.4, d / 4)]; look(0.88, d / 2 - 1.7, 0, -d / 2, -0.08);
      } else if (q.type === 'reception') {
        floor(I.tile); beam(w - 0.1, 0, 0.4); for (const x of [-w / 4, w / 4]) for (const z of [-d / 4, d / 4]) lamp(x, z);
        // kulrang ofis stoli, qora stullar, bej kreslo, kulrang shkaf, "honour board" va innovation rasmi
        b.at(-0.5, 0, 0.75, 0, () => { shade(1.9, 0.9, 0, 0); b.box(1.9, 0.04, 0.8, I.charcoal, 0, 0.74, 0, 0.01); [-0.88, 0.88].forEach((x) => b.box(0.05, 0.74, 0.74, I.charcoal, x, 0, 0)); b.box(1.7, 0.5, 0.03, I.charcoal, 0, 0.22, -0.25); solid(1.9, 0.8, 0, 0); b.box(0.52, 0.32, 0.03, I.black, 0.5, 0.92, 0, 0.01, [0, -0.3, 0]); b.box(0.05, 0.14, 0.05, I.black, 0.5, 0.78, 0); b.box(0.22, 0.05, 0.3, I.mint, -0.35, 0.78, 0); b.box(0.2, 0.012, 0.28, I.paper, -0.05, 0.78, -0.1, 0); b.cyl(0.05, 0.05, 0.02, I.brass, -0.78, 0.78, -0.2); b.cyl(0.005, 0.005, 0.3, I.brass, -0.78, 0.8, -0.2, 6); b.plane(0.2, 0.12, picture(A.flag(), 0.8), -0.68, 1.03, -0.2); b.plane(0.2, 0.12, picture(A.flag(), 0.8), -0.68, 1.03, -0.2, [0, Math.PI, 0]); officeChair(0.05, 0.8, 0, I.black); });
        [-1.05, 0.1].forEach((x) => { chair(x, -0.2, Math.PI, I.black); solid(0.45, 0.45, x, -0.2); });
        b.box(1.7, 2.1, 0.42, I.charcoal, -w / 2 + 1.1, 0, d / 2 - 0.75); [-0.42, 0, 0.42].forEach((x) => b.box(0.01, 2.04, 0.01, I.black, -w / 2 + 1.1 + x, 0.03, d / 2 - 0.965, 0)); solid(1.7, 0.5, -w / 2 + 1.1, d / 2 - 0.75);
        mural('honour', -w / 2 + 1.75, 1.55, F, 0, 2.3); mural('innovation', 0.95, 1.55, F, 0, 2.5);
        b.at(side(-1), 0, -0.6, D90, () => { tvOn('reception', 1.2, 0, 0, 1.7); }); data.tv = L(side(-1) + 0.9, 1.6, -0.6);
        chairs3(w / 2 - 0.85, 1.1, D90, 3); armchair(-w / 2 + 0.75, -1.9, -D90); plant(w / 2 - 0.55, d / 2 - 0.8, 1.0); plant(-w / 2 + 0.45, 0.9, 0.9);
        data.lamps = [L(-w / 4, 2.4, -d / 4), L(w / 4, 2.4, -d / 4), L(-w / 4, 2.4, d / 4), L(w / 4, 2.4, d / 4)]; look(w / 2 - 1.9, d / 2 - 1.0, -0.9, -d / 2, -0.1);
      } else {
        // sinf: och yashil devor, kulrang linoleum, bo'r/oq doska, televizor, SMART partalari, devor rasmi
        const it = q.type === 'it', white = +q.no % 3 === 0, xr = w / 2 - 1.4; floor(I.lino); beam(w - 0.1, 0, 0.3); [-w / 4, w / 4].forEach((x) => [-d / 3.6, d / 3.6].forEach((z) => lamp(x, z)));
        tvOn(q.type, 1.2, -w / 2 + 0.85, F, 1.6); data.tv = L(-w / 2 + 0.9, 1.5, F + 0.9); board3(q.type, Math.min(xr - 1.42, 0.35), F, white);
        // o'qituvchi stoli
        b.at(-w / 2 + 1.1, 0, F + 0.95, 0, () => { shade(1.3, 0.6, 0, 0); b.box(1.3, 0.035, 0.6, I.desk, 0, 0.73, 0, 0.01); [-0.6, 0.6].forEach((x) => b.box(0.035, 0.73, 0.54, I.desk, x, 0, 0)); b.box(1.15, 0.42, 0.02, I.desk, 0, 0.3, 0.2); b.box(0.32, 0.014, 0.22, I.black, 0.1, 0.767, 0, 0.004); b.box(0.22, 0.05, 0.3, I.navy, -0.4, 0.767, 0); b.box(0.2, 0.012, 0.28, I.paper, 0.45, 0.767, 0.02, 0); solid(1.3, 0.6, 0, 0); });
        const n = Math.floor((d - 3.45) / 1.24) + 1, art = WALLART[q.no];
        for (let k = 0; k < n; k++) for (const c of [-1, 0, 1]) { const x = c * (w / 2 - 1.2), z = -d / 2 + 2.45 + k * 1.24; desk(x, z);
          if (it) { b.box(0.52, 0.31, 0.025, I.black, x - 0.1, 0.9, z - 0.12, 0.008); b.plane(0.49, 0.276, M.code, x - 0.1, 1.055, z - 0.106); b.box(0.04, 0.16, 0.04, I.steel, x - 0.1, 0.755, z - 0.14); b.box(0.38, 0.018, 0.13, I.black, x - 0.1, 0.756, z + 0.12, 0.005); b.box(0.16, 0.36, 0.36, I.black, x + 0.44, 0.756, z, 0.01); }
          else { if ((k + c) % 2) { b.box(0.17, 0.02, 0.23, [I.wine, I.navy, I.mint, I.orange][(k * 3 + c + 5) % 4], x - 0.3, 0.756, z, 0.004, [0, 0.15, 0]); } b.box(0.2, 0.005, 0.27, I.paper, x + 0.27, 0.756, z, 0, [0, -0.12 + k * 0.1, 0]); } }
        // devor rasmi: ichki yon devorda, bo'lmasa orqa devorda
        const s = !out(-w / 2, 0) ? -1 : 1, back = out(0, d / 2); if (art) mural(art, side(s), 1.68, 0.35, -s * D90, d - 1.5); if (!back) { mural(art === 'solution' ? 'maths' : art === 'world' ? 'solution' : 'world', 0, 1.7, d / 2 - 0.085, Math.PI, 3.2); }
        b.at(side(-s) , 0, d / 2 - 1.0, s * D90, () => { if (!out(-s * w / 2, 0)) { b.box(1.2, 0.12, 0.03, I.door, 0, 1.55, 0.02); for (let i = 0; i < 5; i++) b.box(0.02, 0.02, 0.09, I.black, -0.48 + i * 0.24, 1.57, 0.06); } }); // kiyim ilgich
        if (back) [-w / 2 + 0.6].forEach((x) => { b.cyl(0.1, 0.07, 0.14, I.orange, x + 1.2, 0.86, d / 2 - 0.12, 14); for (let i = 0; i < 6; i++) b.ball(0.06, i % 2 ? I.leaf : I.leaf2, x + 1.2 + Math.cos(i * 2.4) * 0.06, 1.05 + (i % 3) * 0.05, d / 2 - 0.12, 1.2, 8); });
        data.lamps = [L(-w / 4, 2.4, -d / 3.6), L(w / 4, 2.4, -d / 3.6), L(-w / 4, 2.4, d / 3.6), L(w / 4, 2.4, d / 3.6)]; look(-s * (w / 4 - 0.4), d / 2 - 0.62, s * 1.25, -d / 2 + 0.4, -0.09);
      }
    });
    rooms.set(q.id, data);
  });

  /* ===== zinapoya ===== */
  if (f === 4) b.at(0, y, 0, 0, () => { // pastga tushadigan zina: atrofi panjara, kirish o'ng chetdan
    const { x0, x1, z0, z1 } = WELL, l = x1 - x0, zc = (z0 + z1) / 2, dz = z1 - z0;
    for (let i = 0; i < 11; i++) { b.box(0.34, 0.17, dz, I.lino, x1 - 0.16 - i * 0.318, -0.17 * (i + 2), zc, 0.008); b.box(0.05, 0.02, dz - 0.04, I.charcoal, x1 - 0.31 - i * 0.318, -0.17 * (i + 1) - 0.01, zc, 0); }
    [z0, z1].forEach((z) => b.box(l, 2.4, 0.04, I.wall, (x0 + x1) / 2, -2.4, z, 0)); b.box(0.04, 2.4, dz, I.wall, x0, -2.4, zc, 0); b.box(l, 0.04, dz, I.lino, (x0 + x1) / 2, -2.3, zc, 0);
    [z0, z1].forEach((z) => { b.box(l, 0.045, 0.045, I.steel, (x0 + x1) / 2, 0.98, z, 0.01); b.box(l, 0.1, 0.05, I.doorFrame, (x0 + x1) / 2, 0, z, 0); for (let i = 0; i <= 16; i++) b.box(0.016, 0.96, 0.016, I.black, x0 + (i * l) / 16, 0.02, z, 0); });
    b.box(0.045, 0.045, dz, I.steel, x0, 0.98, zc, 0.01); b.box(0.05, 0.1, dz, I.doorFrame, x0, 0, zc, 0); for (let i = 1; i < 8; i++) b.box(0.016, 0.96, 0.016, I.black, x0, 0.02, z0 + (i * dz) / 8, 0);
    solid(l, dz, (x0 + x1) / 2, zc);
  });
  else PLAN[f - 1].stairs.forEach(([sx, sy, sw, sd]) => {
    const X0 = px(f, sx), X1 = px(f, sx + sw), Z0 = pz(f, sy), Z1 = pz(f, sy + sd), along = X1 - X0 > Z1 - Z0; // 3–4-qavatda sport zali devori bo'ylab
    b.at((X0 + X1) / 2, y, (Z0 + Z1) / 2, along ? -D90 : f === 2 ? Math.PI : 0, () => {
      const w = along ? Z1 - Z0 : X1 - X0, d = along ? X1 - X0 : Z1 - Z0, n = f === 3 ? 18 : 13, st = d / n, top = f < 4, R = 0.17 * n;
      for (let i = 0; i < n; i++) { b.box(w - 0.06, top ? 0.17 * (i + 1) : 0.05, st + 0.02, I.lino, 0, 0, d / 2 - st / 2 - i * st, 0.008); if (f === 3) b.box(w - 0.08, 0.02, 0.05, I.charcoal, 0, 0.17 * (i + 1) - 0.01, d / 2 - i * st - 0.02, 0); }
      const m = f === 3 ? 12 : n, dm = m * st, rm = 0.17 * m; // panjara shift ochilgan joygacha
      [-1, 1].forEach((s) => { b.box(0.045, 0.045, Math.hypot(dm, top ? rm : 0), I.steel, s * (w / 2 - 0.02), (top ? rm / 2 : 0.05) + 0.98, d / 2 - dm / 2, 0.01, [top ? Math.atan2(R, d) : 0, 0, 0]); for (let i = 0; i < m; i += f === 3 ? 1 : 2) b.box(0.016, 0.92, 0.016, I.black, s * (w / 2 - 0.02), top ? 0.17 * (i + 1) : 0.05, d / 2 - st / 2 - i * st, 0); });
      solid(w, d, 0, 0);
    });
  });

  /* ===== yo'lak va foye: oq devor, kafel, ko'k kreslolar, gullar ===== */
  let hall!: FloorData['hall'];
  const V = (x: number, z: number) => new THREE.Vector3(x, y + 2.35, z);
  b.at(0, y, 0, 0, () => {
    if (f === 1) {
      const z0 = 4.46; // sinflar ortidagi devorning foye tomoni
      for (let x = -14; x <= 14; x += 3.5) lamp(x, 6.1); for (let x = -14; x <= 14; x += 4) lamp(x, -1.4); [[8, 2], [12, 2]].forEach(([x, z]) => lamp(x, z)); [-8.6, -1.6, 5.4].forEach((x) => beam(3.3, x, 6.1, 'z'));
      flat(4.2, 1.7, I.rug, 0, 0.012, 6.7);
      mural('honour', -5.1, 1.6, z0 + 0.015, 0); mural('innovation', -2.0, 1.6, z0 + 0.015, 0, 2.7); mural('gold', -12.6, 1.75, z0 + 0.015, 0);
      b.at(3.6, 0, 4.85, 0, () => { b.box(0.85, 0.06, 0.22, I.steel, 0, 0, 0); b.box(0.02, 1.95, 0.02, I.steel, 0, 0, -0.03); b.box(0.84, 1.9, 0.012, I.paper, 0, 0.07, 0, 0); b.plane(0.82, 1.86, picture(A.poster('QABUL', ['1-sinfdan', '11-sinfgacha', '', 'IELTS · SAT · IT', 'smartmaktabi24.uz'], '#17626f', '#f6d13a', 5)), 0, 1.02, 0.008); solid(0.9, 0.3, 0, 0); });
      [-12.1, -8.85, 9, 12.1].forEach((x) => chairs3(x, 7.05, 0, 3)); [-15.2, -6, -3.4, 3.2, 15.2].forEach((x) => plant(x, 7.25, 0.85)); [-7.3, 0.2].forEach((x) => plant(x, 4.95, 0.75));
      // shaxmat burchagi
      [[8.2, 1.9], [12.2, 1.9]].forEach(([x, z]) => b.at(x, 0, z, 0, () => { shade(1.4, 0.8, 0, 0); b.box(1.5, 0.035, 0.7, I.ply, 0, 0.72, 0, 0.01); [-0.68, 0.68].forEach((s) => { b.box(0.04, 0.72, 0.6, I.steel, s, 0, 0); }); solid(1.5, 0.7, 0, 0); [-0.36, 0.36].forEach((s) => { b.plane(0.42, 0.42, MURAL.checker().m, s, 0.758, 0, [-D90, 0, 0]); for (let i = 0; i < 8; i++) [-0.15, 0.15].forEach((t, k) => { b.cyl(0.006, 0.015, 0.045, k ? I.black : I.gloss, s - 0.147 + i * 0.042, 0.758, t, 8); }); chair(s, 0.62, 0, I.blueSeat); chair(s, -0.62, Math.PI, I.blueSeat); }); solid(1.2, 0.45, 0, 0.62); solid(1.2, 0.45, 0, -0.62); }));
      mural('checker', 5.46, 1.6, 1.2, D90); mural('checker', 5.46, 1.6, 2.6, D90);
      b.at(14.9, 0, 3.9, 0, () => { b.cyl(0.18, 0.22, 0.05, I.black); b.cyl(0.016, 0.016, 2.2, I.brass, 0, 0, 0, 10); const g = new THREE.PlaneGeometry(1.0, 0.55, 24, 4), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 7) * 0.05 * (p.getX(i) + 0.5)); g.computeVertexNormals(); const m = picture(A.flag(), 0.8); m.side = THREE.DoubleSide; b.add(g, m, -0.52, 1.88, 0); solid(0.4, 0.4, 0, 0); });
      hall = { name: 'Foye', spot: { x: 1.6, z: 6.9, yaw: 0.95, pitch: -0.06 }, lamps: [V(-4, 6.1), V(0, 6.1), V(-10, 6.1), V(9, 3)] };
    } else if (f < 4) {
      const xe = f === 2 ? 15.4 : 1.2; for (let x = -14; x <= xe; x += 3.5) lamp(x, 0); [-8.6, -1.5, ...(f === 2 ? [8.6] : [])].forEach((x) => beam(2.2, x, 0, 'z'));
      plant(-15.2, 0.6, 0.75); if (f === 2) { plant(15.2, 0.6, 0.75); plant(0.6, -7.1, 0.9); lamp(0, -5); lamp(0, 5); }
      else { lamp(0, -5); lamp(4.6, 6.2); lamp(8.4, 6.2); lamp(13.2, 7.1); chairs3(6, 7.05, 0, 3); [-0.9, 1.1, 15.2].forEach((x) => plant(x, 7.25, 0.85)); mural('sport', 5, 1.55, 4.575, 0); b.at(8.5, 1.75, 4.58, 0, () => { b.box(0.6, 0.2, 0.02, I.black, 0, -0.1, 0, 0.006); b.plane(0.58, 0.18, picture(A.plate('↑', '4-qavat'), 0.4), 0, 0, 0.012); }); }
      hall = { name: "Yo'lak", spot: { x: f === 2 ? 13.6 : -13.6, z: 0, yaw: f === 2 ? D90 : -D90, pitch: -0.04 }, lamps: f === 2 ? [V(-9, 0), V(-2, 0), V(4, 0), V(11, 0)] : [V(-11, 0), V(-6, 0), V(0, 0), V(6, 6.1)] };
    } else hall = { name: 'Markaz', spot: { x: -0.3, z: 6.9, yaw: 0.5, pitch: -0.08 }, lamps: [V(-1, 5), V(-7, 3), V(5, 3), V(0, -4)] };
  });

  const group = b.build({ cast: true });
  group.add(buildCurtains(f));
  let update: FloorData['update'];
  if (f === 3) { const g = ROOMS.find((q) => q.type === 'gym')!, ball = new THREE.Mesh(new THREE.SphereGeometry(0.12, 20, 14), I.orange); ball.castShadow = true; group.add(ball); update = (t) => { ball.position.set(g.cx + 1, y + 0.13 + Math.abs(Math.sin(t * 3.1)) * 1.15, g.cz + 1); ball.rotation.x = t * 2; }; }
  group.visible = false;
  const stair: Spot = [{ x: 7.2, z: -1.4, yaw: 0, pitch: 0 }, { x: 0.1, z: -1.6, yaw: Math.PI, pitch: 0.03 }, { x: 3.4, z: 6.7, yaw: -D90 + 0.12, pitch: 0.02 }, { x: 15.3, z: 6.7, yaw: D90 - 0.42, pitch: -0.42 }][f - 1];
  return { group, solids, rooms, hall, stair, update };
}
/* ===== zebra jalyuzi: "Parda" tugmasi uni tushiradi yoki ko'taradi ===== */
function buildCurtains(f: number) {
  const list = WINDOWS.filter((w) => w.floor === f && w.kind !== 'door');
  const geo = new THREE.PlaneGeometry(1, 1, 1, 1); geo.translate(0, -0.5, 0);
  const mat = inner({ color: '#f3e6b4', roughness: 1, side: THREE.DoubleSide, transparent: true, opacity: 0.94 });
  const base = mat.onBeforeCompile;
  mat.onBeforeCompile = (s, gl) => {
    base.call(mat, s, gl); s.uniforms.uCur = U.curtain;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uCur;varying float vY;')
      .replace('#include <begin_vertex>', 'vec3 transformed=vec3(position.x,position.y*mix(1.,.2,uCur),position.z);vY=(instanceMatrix*vec4(transformed,1.)).y;')
      .replace('vIW=(modelMatrix*vec4(transformed,1.)).xyz;vIN=normalize(mat3(modelMatrix)*objectNormal);', 'vIW=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;vIN=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*objectNormal);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vY;').replace('#include <color_fragment>', '#include <color_fragment>\nfloat zb=smoothstep(.46,.5,abs(fract(vY*7.5)-.5)*2.);diffuseColor.rgb*=mix(1.,.82,zb);diffuseColor.a*=mix(1.,.5,zb);');
  };
  const m = new THREE.InstancedMesh(geo, mat, list.length);
  list.forEach((w, i) => { const [nx, nz] = NORMAL[w.side], d = halfOf(w.side) - 0.225, top = w.y + w.h + (w.arch ? w.w / 2 : 0) + 0.08; m.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(nx ? nx * d : w.u, floorY(f) + top, nz ? nz * d : w.u), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), YAW[w.side] + Math.PI), new THREE.Vector3(w.w + 0.14, top - w.y - 0.02, 1))); });
  m.renderOrder = 7; m.frustumCulled = false;
  return m;
}
