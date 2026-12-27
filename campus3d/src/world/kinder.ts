import * as THREE from 'three';
import { X } from './materials';
import { Builder, canvasTex } from './util';

/* "Kesh kichkintoylari" bog'chasi — maktabning chap qo'shnisi, xuddi shu ko'chada.
   П shakli va joyi xaritadagi, ranglari (pushti yon devor, firuza ayvon, qizil tom) maktabning dron suratidagi kabi.
   O'yin maydonchasi jihozlari va devordagi rasm mazmuni taxminiy. */
const FENCE = 19;
const mural = () => canvasTex(1024, 384, (g, w, h) => {
  const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#7fd0ee'); s.addColorStop(1, '#d9f3f5'); g.fillStyle = s; g.fillRect(0, 0, w, h);
  ['#e8564e', '#f08a2c', '#f7d23c', '#58b368', '#3f8fd0', '#8a5cc0'].forEach((c, i) => { g.strokeStyle = c; g.lineWidth = 17; g.beginPath(); g.arc(520, 400, 330 - i * 17, Math.PI, 0); g.stroke(); });
  g.fillStyle = '#ffd43b'; g.beginPath(); g.arc(110, 95, 52, 0, 7); g.fill(); g.strokeStyle = '#ffd43b'; g.lineWidth = 9; for (let i = 0; i < 12; i++) { const a = i * 0.5236; g.beginPath(); g.moveTo(110 + Math.cos(a) * 64, 95 + Math.sin(a) * 64); g.lineTo(110 + Math.cos(a) * 84, 95 + Math.sin(a) * 84); g.stroke(); }
  g.fillStyle = '#ffffff'; [[850, 80], [300, 60]].forEach(([x, y]) => [[0, 0, 34], [38, 8, 26], [-36, 10, 24]].forEach(([a, b, r]) => { g.beginPath(); g.arc(x + a, y + b, r, 0, 7); g.fill(); }));
  g.fillStyle = '#67b84b'; g.beginPath(); g.ellipse(512, 420, 660, 120, 0, 0, 7); g.fill();
  [['#e8564e', '#3a2a20'], ['#3f8fd0', '#5a3a1e'], ['#f7d23c', '#2a1d16'], ['#d2447c', '#6b4423'], ['#58b368', '#30221a']].forEach(([c, hair], i) => { const x = 330 + i * 92, y = 262 + (i % 2) * 12; g.strokeStyle = '#e9b48c'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 44, y + 12); g.lineTo(x, y + 26); g.lineTo(x + 44, y + 12); g.stroke(); g.fillStyle = c; g.beginPath(); g.moveTo(x, y + 6); g.lineTo(x + 27, y + 78); g.lineTo(x - 27, y + 78); g.fill(); g.fillStyle = hair; g.beginPath(); g.arc(x, y - 12, 27, 0, 7); g.fill(); g.fillStyle = '#f2c29b'; g.beginPath(); g.arc(x, y - 6, 22, 0, 7); g.fill(); g.fillStyle = '#2b2420'; [-8, 8].forEach((o) => { g.beginPath(); g.arc(x + o, y - 8, 2.8, 0, 7); g.fill(); }); g.strokeStyle = '#b5432f'; g.lineWidth = 3; g.beginPath(); g.arc(x, y - 2, 9, 0.3, 2.84); g.stroke(); });
}, { clamp: true });
const board = (rows: [string, number, string][], bg: string, w: number, h: number) => canvasTex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20); g.textAlign = 'center'; const H = rows.reduce((s, r) => s + r[1] * 1.15, 0); let y = (h - H) / 2; rows.forEach(([t, s, c]) => { g.font = `800 ${s}px "Plus Jakarta Sans",Inter,system-ui,sans-serif`; g.fillStyle = c; y += s * 1.15; g.fillText(t, w / 2, y - s * 0.24, w - 60); }); }, { clamp: true });

export function buildKinder() {
  const b = new Builder(), std = (color: string, roughness = 0.85, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const pink = std('#e8cdb9'), aqua = std('#67bcc0'), roof = std('#8e2338', 0.5, 0.3), white = std('#eceae4', 0.6), rail = std('#c9627c', 0.6), tin = std('#9fb3c4', 0.5, 0.4), wood = std('#a9794a');
  const C = ['#e23f3f', '#f7b32b', '#2f8fd0', '#4cae50', '#d2447c', '#f07f2c'].map((c) => std(c, 0.5));
  const lit = new THREE.MeshStandardMaterial({ color: '#40301c', emissive: '#ffbf73', emissiveIntensity: 0.95 }), dark = std('#141c2b', 0.2, 0.2);
  const pic = (t: THREE.Texture, k: number) => new THREE.MeshStandardMaterial({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: k, roughness: 0.8 });
  const win = (x: number, y: number, z: number, side: 'x' | 'z', on: boolean, w = 1.5, h = 1.5) => { const a = side === 'z'; b.box(a ? w + 0.18 : 0.1, h + 0.18, a ? 0.1 : w + 0.18, white, x, y - 0.09, z, 0); b.box(a ? w : 0.14, h, a ? 0.14 : w, on ? lit : dark, x, y, z, 0); b.box(a ? 0.06 : 0.17, h, a ? 0.17 : 0.06, white, x, y, z, 0); };
  /** Ikki nishabli tom, konyok `along` o'qi bo'ylab. */
  const gable = (x: number, z: number, w: number, d: number, y: number, h: number, along: 'x' | 'z') => { const span = (along === 'x' ? d : w) / 2 + 0.6, len = (along === 'x' ? w : d) + 0.9; const g = new THREE.ExtrudeGeometry(new THREE.Shape([[-span, 0], [span, 0], [0, h]].map(([a, c]) => new THREE.Vector2(a, c))), { depth: len, bevelEnabled: false }).translate(0, 0, -len / 2); if (along === 'x') g.rotateY(Math.PI / 2); b.add(g, roof, x, y, z); };
  const H = 6.8;
  // o'ng qanot (maktab tomonda): ko'chaga qaragan devorida katta rasm
  b.box(12, H, 19, pink, -34, 0, -9.5, 0.02); gable(-34, -9.5, 12, 19, H, 1.9, 'z');
  b.box(9.2, 3.6, 0.12, white, -34, 1.75, 0.04, 0.02); b.plane(8.8, 3.3, pic(mural(), 0.32), -34, 3.55, 0.12);
  b.box(10.6, 1.05, 0.14, X.dark, -34, 5.55, 0.05, 0.02); b.plane(10.4, 0.95, pic(board([['KESH KICHKINTOYLARI', 78, '#ffffff']], '#c22f4c', 1200, 110), 0.75), -34, 6.075, 0.13);
  for (let i = 0; i < 5; i++) [1, 4.3].forEach((y, k) => { win(-27.98, y, -2.6 - i * 3.5, 'x', (i * 2 + k) % 3 === 0); if (i < 2) win(-40.02, y, -2.2 - i * 3.6, 'x', (i + k) % 2 === 0); });
  // orqa qanot: firuza, ikki qavatli ayvon
  b.box(14, H, 9.5, aqua, -47, 0, -14.2, 0.02); gable(-47, -14.2, 26, 9.5, H, 1.9, 'x');
  for (let i = 0; i < 4; i++) [0.95, 4.25].forEach((y, k) => win(-41.9 - i * 3.4, y, -9.42, 'z', (i + k) % 2 === 0, 1.9, 1.6));
  b.box(14, 0.2, 1.9, white, -47, 3.3, -8.5, 0.02); b.box(14, 0.16, 2.1, white, -47, H - 0.16, -8.45, 0.02);
  for (let i = 0; i <= 5; i++) b.box(0.24, H, 0.24, white, -40.3 - i * 2.68, 0, -7.65, 0.02);
  b.box(13.8, 0.07, 0.07, rail, -47, 4.45, -7.62, 0); for (let i = 0; i < 46; i++) b.box(0.07, 0.95, 0.05, i % 2 ? rail : white, -40.35 - i * 0.297, 3.5, -7.62, 0);
  // chap qanot
  b.box(12, H, 18, aqua, -60, 0, -10, 0.02); gable(-60, -10, 12, 18, H, 1.9, 'z'); [-62.8, -57.2].forEach((x, i) => [1, 4.3].forEach((y, k) => win(x, y, -0.98, 'z', (i + k) % 2 === 1, 1.9, 1.6))); for (let i = 0; i < 2; i++) [1, 4.3].forEach((y) => win(-53.98, y, -2.8 - i * 3.2, 'x', i === 0));
  // bog'dagi soyabonlar
  [[-35, 6.5, 9, 4.2, tin], [-61, 8, 7, 4, tin]].forEach(([x, z, w, d, m]) => { const [cx, cz, cw, cd] = [x, z, w, d] as number[]; [-1, 1].forEach((s) => [-1, 1].forEach((t) => b.box(0.12, 2.6, 0.12, C[2], cx + s * (cw / 2 - 0.3), 0, cz + t * (cd / 2 - 0.3), 0))); b.box(cw, 0.1, cd, m as THREE.Material, cx, 2.62, cz, 0, [0.1, 0, 0]); b.box(cw - 1.4, 0.07, 0.4, wood, cx, 0.45, cz - 1, 0.01); [-1, 1].forEach((s) => b.box(0.08, 0.45, 0.36, C[3], cx + s * (cw / 2 - 1.1), 0, cz - 1, 0)); });
  // sirpanchiq
  b.at(-41.5, 0, 12.6, 0.5, () => { [-0.6, 0.6].forEach((x) => [-0.6, 0.6].forEach((z) => b.box(0.1, 3, 0.1, C[2], x, 0, z, 0))); b.box(1.3, 0.08, 1.3, C[1], 0, 1.5, 0, 0); b.add(new THREE.ConeGeometry(1.15, 0.9, 4).rotateY(Math.PI / 4), C[0], 0, 3.4, 0); b.box(0.7, 0.06, 3.1, C[1], 0, 0.8, 2, 0.02, [0.5, 0, 0]); [-0.36, 0.36].forEach((x) => b.box(0.06, 0.24, 3.1, C[0], x, 0.8, 2, 0.02, [0.5, 0, 0])); for (let i = 0; i < 5; i++) b.box(0.9, 0.06, 0.08, C[3], 0, 0.25 + i * 0.28, -1.1 + i * 0.1, 0); });
  // arg'imchoq
  b.at(-34, 0, 13.2, 0.1, () => { [-1.7, 1.7].forEach((x) => [-1, 1].forEach((s) => b.box(0.1, 2.6, 0.1, C[0], x, 0, s * 0.62, 0, [-s * 0.48, 0, 0]))); b.box(3.6, 0.1, 0.1, C[1], 0, 2.42, 0, 0); [-0.8, 0.8].forEach((x) => { [-0.24, 0.24].forEach((o) => b.box(0.025, 1.85, 0.025, X.steel, x + o, 0.55, 0, 0)); b.box(0.6, 0.06, 0.28, C[2], x, 0.52, 0, 0.01); }); });
  // karusel, qumloq va qo'ziqorin
  b.cyl(1.35, 1.35, 0.12, C[2], -56.5, 0.25, 13, 24); b.cyl(0.08, 0.08, 1.1, X.steel, -56.5, 0.2, 13, 10); for (let i = 0; i < 6; i++) { const a = i * 1.047; b.box(0.4, 0.3, 0.3, C[i], -56.5 + Math.cos(a), 0.37, 13 + Math.sin(a), 0.04); }
  b.box(3.2, 0.28, 3.2, C[3], -62, 0, 14, 0.04); b.box(2.8, 0.05, 2.8, std('#dcc48f'), -62, 0.26, 14, 0); b.cyl(0.16, 0.2, 1.9, white, -62, 0.2, 14, 12); b.add(new THREE.SphereGeometry(1.2, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.6, 1), C[0], -62, 2.05, 14);
  // rang-barang panjara, darvoza va yozuv (ko'cha tomonda)
  for (let x = -67; x <= -28.2; x += 0.42) { if (x > -52 && x < -48) continue; const i = Math.round((x + 67) / 0.42); b.box(0.2, 1.45, 0.05, C[i % 6], x, 0.15, FENCE, 0.01); }
  [[-59.5, 15], [-38, 20]].forEach(([x, w]) => [0.45, 1.25].forEach((y) => b.box(w, 0.06, 0.05, white, x, y, FENCE - 0.05, 0)));
  [-52, -48].forEach((x) => b.box(0.36, 3.1, 0.36, pink, x, 0, FENCE, 0.03)); b.box(5.4, 1.15, 0.2, X.dark, -50, 3.1, FENCE, 0.03); b.plane(5.2, 1.0, pic(board([["BOLALAR BOG'CHASI", 74, '#ffffff'], ['KESH KICHKINTOYLARI', 46, '#ffe08a']], '#1f7fb8', 1040, 200), 0.8), -50, 3.675, FENCE + 0.12);
  [-1, 1].forEach((s) => { for (let i = 0; i < 6; i++) b.box(0.05, 1.9, 0.05, C[2], -50 + s * (0.2 + i * 0.32), 0.1, FENCE, 0); b.box(1.8, 0.06, 0.06, C[2], -50 + s * 0.95, 1.7, FENCE, 0); });
  return b.build();
}
