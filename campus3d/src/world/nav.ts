import type { Box } from './interior';

/** Yurish xaritasi: kamera devor va mebeldan o'tib ketmasligi uchun yo'l shu katakchalarda topiladi. */
const C = 0.16, NX = 202, NZ = 102, OX = -(C * NX) / 2, OZ = -(C * NZ) / 2, RAD = 0.24;
export class Nav {
  private free = new Uint8Array(NX * NZ);
  constructor(private solids: Box[], seed: { x: number; z: number }) {
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) this.free[j * NX + i] = this.clear(OX + (i + 0.5) * C, OZ + (j + 0.5) * C, RAD) ? 1 : 0;
    // mebel orasidagi yopiq cho'ntaklar olib tashlanadi: faqat borib bo'ladigan kataklar qoladi
    const [sx, sz] = this.nearest(seed.x, seed.z), seen = new Uint8Array(NX * NZ), q = [this.key(sx, sz)]; seen[q[0]] = 1;
    while (q.length) { const c = q.pop()!, x = c % NX, z = (c / NX) | 0; for (const [i, j] of [[x + 1, z], [x - 1, z], [x, z + 1], [x, z - 1]]) { const k = j * NX + i; if (i >= 0 && j >= 0 && i < NX && j < NZ && this.free[k] && !seen[k]) { seen[k] = 1; q.push(k); } } }
    this.free = seen;
  }
  clear(x: number, z: number, r: number) { return !this.solids.some((s) => x > s.x0 - r && x < s.x1 + r && z > s.z0 - r && z < s.z1 + r); }
  /** Devor bo'ylab sirpanib yurish. */
  slide(x: number, z: number, dx: number, dz: number): [number, number] {
    const r = 0.22; if (!this.clear(x, z, r)) { const [a, b] = this.nearest(x, z); return [x + (a - x) * 0.2, z + (b - z) * 0.2]; }
    if (this.clear(x + dx, z + dz, r)) return [x + dx, z + dz];
    if (this.clear(x + dx, z, r)) return [x + dx, z];
    if (this.clear(x, z + dz, r)) return [x, z + dz];
    return [x, z];
  }
  private key(x: number, z: number) { const c = (v: number, o: number, n: number) => Math.max(0, Math.min(n - 1, Math.floor((v - o) / C))); return c(z, OZ, NZ) * NX + c(x, OX, NX); }
  nearest(x: number, z: number, ok?: (x: number, z: number) => boolean): [number, number] {
    let b = Infinity, r: [number, number] = [x, z];
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) if (this.free[j * NX + i]) { const px = OX + (i + 0.5) * C, pz = OZ + (j + 0.5) * C, d = (px - x) ** 2 + (pz - z) ** 2; if (d < b && (!ok || ok(px, pz))) { b = d; r = [px, pz]; } }
    return r;
  }
  private line(a: [number, number], b: [number, number]) {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(d / 0.06);
    for (let i = 0; i <= n; i++) if (!this.clear(a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n, 0.17)) return false;
    return true;
  }
  path(from: [number, number], to: [number, number]): [number, number][] | null {
    const a = this.nearest(...from), b = this.nearest(...to), s = this.key(a[0], a[1]), e = this.key(b[0], b[1]);
    const g = new Float32Array(NX * NZ).fill(Infinity), prev = new Int32Array(NX * NZ).fill(-1), done = new Uint8Array(NX * NZ), open: [number, number][] = [[0, s]];
    g[s] = 0; const ex = e % NX, ez = (e / NX) | 0;
    while (open.length) {
      let m = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[m][0]) m = i;
      const q = open[m][1]; open[m] = open[open.length - 1]; open.pop();
      if (q === e) break; if (done[q]) continue; done[q] = 1;
      const x = q % NX, z = (q / NX) | 0;
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
        const i = x + dx, j = z + dz; if ((!dx && !dz) || i < 0 || j < 0 || i >= NX || j >= NZ) continue; const k = j * NX + i;
        if (!this.free[k] || (dx && dz && (!this.free[z * NX + i] || !this.free[j * NX + x]))) continue;
        const c = g[q] + (dx && dz ? 1.414 : 1); if (c < g[k]) { g[k] = c; prev[k] = q; open.push([c + Math.hypot(ex - i, ez - j), k]); }
      }
    }
    if (s !== e && prev[e] < 0) return null;
    const p: [number, number][] = []; for (let q = e; q >= 0; q = prev[q]) p.unshift([OX + ((q % NX) + 0.5) * C, OZ + (((q / NX) | 0) + 0.5) * C]);
    p[0] = a; p[p.length - 1] = b;
    const out: [number, number][] = [p[0]]; let i = 0;
    while (i < p.length - 1) { let j = p.length - 1; while (j > i + 1 && !this.line(p[i], p[j])) j--; out.push(p[j]); i = j; }
    if (out.length === 1) out.push(b); // allaqachon joyida turibdi
    return out;
  }
}
