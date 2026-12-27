import * as THREE from 'three';
import solutionPng from './murals/solution.png';
import learningPng from './murals/learning.png';
import { inner } from './materials';
import { canvasTex, rng } from './util';

/* Devor rasmlari maktabning Telegram kanali va saytidagi suratlar asosida.
   `solution` va `learning` — haqiqiy suratdan to'g'rilab olingan siyoh qatlami, qolganlari kodda qayta chizilgan. */
type G = CanvasRenderingContext2D;
const F = '"Plus Jakarta Sans",Inter,system-ui,sans-serif', HAND = '"Comic Sans MS","Segoe Print","Chalkboard SE",' + F;
export interface Mural { m: THREE.Material; w: number; h: number }

const ink = (url: string, w: number, h: number): Mural => {
  const t = new THREE.TextureLoader().load(url); t.anisotropy = 8;
  return { m: inner({ color: '#14171c', alphaMap: t, transparent: true, depthWrite: false, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2 }), w, h };
};
const paint = (w: number, h: number, draw: (g: G) => void): Mural => {
  const t = canvasTex(Math.round(w * 330), Math.round(h * 330), (g) => { g.scale(330 / 100, 330 / 100); draw(g); }, { clamp: true }); // 1 birlik = 1 sm
  return { m: inner({ color: '#ffffff', map: t, transparent: true, depthWrite: false, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2 }), w, h };
};
const text = (g: G, t: string, x: number, y: number, size: number, c: string, o: { f?: string; w?: number; a?: CanvasTextAlign; weight?: number } = {}) => { g.font = `${o.weight ?? 800} ${size}px ${o.f ?? F}`; g.fillStyle = c; g.textAlign = o.a ?? 'left'; g.fillText(t, x, y, o.w); };
const poly = (g: G, p: number[][], c: string) => { g.fillStyle = c; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
const oval = (g: G, x: number, y: number, a: number, b: number, c: string, s?: string) => { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fillStyle = c; g.fill(); if (s) { g.strokeStyle = s; g.lineWidth = 1.6; g.stroke(); } };

const LAND: number[][][] = [ // uzunlik, kenglik
  [[-166, 66], [-156, 71], [-128, 70], [-95, 72], [-82, 68], [-94, 60], [-82, 55], [-78, 62], [-64, 60], [-56, 52], [-66, 45], [-76, 37], [-81, 26], [-90, 30], [-97, 26], [-97, 19], [-88, 21], [-84, 10], [-78, 8], [-90, 14], [-105, 20], [-113, 30], [-124, 40], [-125, 49], [-135, 58], [-152, 59], [-163, 55]],
  [[-50, 60], [-42, 60], [-22, 70], [-20, 81], [-45, 83], [-65, 79], [-54, 70]],
  [[-79, 8], [-62, 11], [-50, 1], [-35, -7], [-39, -20], [-48, -28], [-58, -38], [-66, -48], [-68, -55], [-74, -50], [-71, -30], [-70, -18], [-81, -5]],
  [[-17, 21], [-9, 32], [10, 37], [20, 32], [33, 31], [43, 12], [51, 12], [40, -4], [40, -16], [32, -28], [20, -35], [12, -18], [9, 0], [8, 5], [-8, 5], [-17, 14]],
  [[-9, 37], [-9, 44], [-1, 46], [2, 51], [9, 54], [11, 58], [5, 59], [14, 67], [26, 71], [42, 67], [60, 69], [73, 72], [104, 77], [140, 73], [170, 69], [179, 66], [163, 58], [156, 52], [142, 58], [135, 45], [127, 39], [122, 31], [108, 21], [109, 11], [100, 14], [103, 2], [96, 16], [88, 22], [80, 14], [77, 8], [72, 20], [62, 25], [51, 28], [59, 22], [44, 13], [35, 29], [36, 36], [27, 37], [23, 38], [15, 40], [12, 45], [3, 42]],
  [[114, -22], [130, -12], [137, -16], [142, -11], [153, -27], [147, -38], [130, -32], [116, -34]], [[46, -14], [50, -16], [46, -25], [44, -20]], [[95, 5], [106, -6], [117, -8], [118, 5], [110, 1]], [[131, 32], [140, 36], [144, 44], [138, 37]], [[-5, 50], [1, 52], [-4, 58]],
];
const world = () => paint(3.4, 1.9, (g) => {
  const X = (o: number) => 62 + (o + 170) * 0.76, Y = (a: number) => 38 + (84 - a) * 1.02;
  LAND.forEach((p, i) => { poly(g, p.map(([o, a]) => [X(o), Y(a)]), ['#1c6b43', '#2f8a54', '#23784b', '#1f7046', '#1a6340', '#2c8450'][i % 6]); });
  [['AMERICA', -112, 44], ['AFRICA', 2, 14], ['ASIA', 78, 46], ['EUROPA', 12, 49], ['AUSTRALIA', 116, -28]].forEach(([t, o, a]) => text(g, t as string, X(o as number), Y(a as number), 7.5, '#e9f3e4', { f: HAND }));
  text(g, 'oceano PACIFICO', X(118), Y(8) + 22, 9, '#17191c', { f: HAND, w: 60 }); text(g, 'oceano ATLANTICO', X(-52), Y(28), 8, '#17191c', { f: HAND, w: 44 });
  text(g, "Let's travel", 14, 24, 21, '#17191c', { f: HAND }); g.strokeStyle = '#17191c'; g.lineWidth = 1.4; g.setLineDash([4, 3]); g.beginPath(); g.moveTo(140, 20); g.bezierCurveTo(190, 2, 240, 34, 296, 14); g.stroke(); g.setLineDash([]);
  poly(g, [[296, 14], [318, 6], [304, 20], [303, 28], [299, 21]], '#17191c');
});
const maths = () => paint(3.2, 1.5, (g) => {
  const r = rng(12), s = ['π', '√x', '∑', '∞', '+', '÷', '=', '%', 'x²', 'sin α', '∫', '7', '3', 'a²+b²=c²', '△', '≈', '½', '8', 'y=kx+b', '5', '∠', '×'];
  const used: number[][] = [];
  for (let i = 0; i < 260; i++) { const x = r() * 285, y = 16 + r() * 128, l = s[i % s.length].length * 6; if ((x > 48 - l && x < 268 && Math.abs(y - 76) < 34) || used.some(([a, c, k]) => Math.abs(y - c) < 19 && x < a + k + 9 && a < x + l + 9)) continue; used.push([x, y, l]); g.save(); g.translate(x, y); g.rotate((r() - 0.5) * 0.7); text(g, s[i % s.length], 0, 0, 8 + r() * 11, '#1b1f25', { f: HAND, weight: 500 }); g.restore(); }
  text(g, 'MATHS', 160, 94, 52, '#1b1f25', { a: 'center' });
});
const scroll = (g: G, x: number, y: number, w: number, h: number) => { g.fillStyle = '#e6bd76'; g.strokeStyle = '#8a5a22'; g.lineWidth = 1.6; g.beginPath(); g.rect(x, y, w, h); g.fill(); g.stroke(); [y - 5, y + h - 5].forEach((q) => { g.beginPath(); g.roundRect(x - 7, q, w + 14, 11, 5); g.fill(); g.stroke(); }); };
const onaTili = () => paint(3.4, 1.45, (g) => {
  scroll(g, 14, 24, 72, 98); scroll(g, 254, 24, 72, 98);
  for (let k = 0; k < 7; k++) [22, 262].forEach((x) => { g.fillStyle = '#6d4517'; g.fillRect(x, 40 + k * 11, 40 + ((k * 7) % 17), 1.6); });
  ['Ona tilim —', 'sarchashmangdan', 'sarxush dilim'].forEach((t, i) => text(g, t, 170, 34 + i * 21, 18, '#1f5f8a', { f: HAND, a: 'center', w: 158 }));
  poly(g, [[170, 122], [116, 108], [114, 92], [150, 90], [170, 102]], '#f3e3bd'); poly(g, [[170, 122], [224, 108], [226, 92], [190, 90], [170, 102]], '#ead6a6');
  g.strokeStyle = '#8a5a22'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(126, 140); g.lineTo(200, 108); g.moveTo(214, 140); g.lineTo(140, 108); g.stroke();
  [100, 240].forEach((x, i) => { g.strokeStyle = '#7f8d94'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 118); g.quadraticCurveTo(x + (i ? 12 : -12), 70, x + (i ? -4 : 4), 42); g.stroke(); });
});
const bars = () => paint(3.6, 1.7, (g) => {
  text(g, 'Til — millatning ruhi, uning or-nomusi,', 6, 24, 17, '#1c3f7a', { f: HAND, w: 340 }); text(g, "ma'naviy qiyofasidir.", 176, 46, 15, '#1c3f7a', { f: HAND, w: 176 });
  [['Fonetika', '#36376f'], ['Grafika', '#2d5fae'], ['Orfografiya', '#58a9dd'], ['Orfoepiya', '#2f9a57'], ['Leksikologiya', '#1e7a4a'], ['Etimologiya', '#93c83e'], ['Morfologiya', '#f2c02c'], ['Sintaksis', '#f08a2c'], ['Punktuatsiya', '#e8564e'], ['Uslubiyat', '#d2447c']].forEach(([t, c], i) => {
    const h = 74 + ((i * 37) % 34), x = 8 + i * 25; g.fillStyle = c; g.fillRect(x, 164 - h, 23, h); g.save(); g.translate(x + 16, 158); g.rotate(-Math.PI / 2); text(g, t, 0, 0, 13, '#ffffff', { w: h - 10 }); g.restore();
  });
  [['#f6f0dc', 0], ['#3f8fd0', 1], ['#f2c02c', 2], ['#4aa661', 3]].forEach(([c, i]) => { const k = i as number; g.fillStyle = c as string; g.strokeStyle = '#26303c'; g.lineWidth = 1.2; g.beginPath(); g.roundRect(276 - k * 3, 88 + k * 17, 66 + k * 5, 15, 3); g.fill(); g.stroke(); });
});
const history = () => paint(3.6, 1.8, (g) => {
  g.lineJoin = 'round'; g.font = `900 58px ${F}`; g.textAlign = 'left'; g.lineWidth = 9; g.strokeStyle = '#17191c'; g.strokeText('HISTORY', 20, 62, 300); g.fillStyle = '#3fa4d8'; g.fillText('HISTORY', 20, 62, 300);
  poly(g, [[30, 150], [66, 92], [102, 150]], '#d9b06a'); poly(g, [[66, 92], [102, 150], [78, 150]], '#b98c48'); poly(g, [[84, 150], [112, 106], [140, 150]], '#e2bd7c'); poly(g, [[112, 106], [140, 150], [120, 150]], '#bf9350');
  g.fillStyle = '#c89a58'; g.fillRect(150, 100, 44, 50); g.fillStyle = '#7a5528'; g.beginPath(); g.moveTo(160, 150); g.lineTo(160, 124); g.quadraticCurveTo(172, 104, 184, 124); g.lineTo(184, 150); g.fill(); oval(g, 172, 99, 13, 11, '#2f8fae'); g.fillStyle = '#c89a58'; g.fillRect(143, 86, 7, 64); g.fillRect(194, 86, 7, 64);
  g.fillStyle = '#d7b57c'; g.beginPath(); g.ellipse(236, 128, 32, 24, 0, Math.PI, 0); g.lineTo(268, 150); g.lineTo(204, 150); g.fill(); g.fillStyle = '#6d4c22'; for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) g.fillRect(209 + i * 9.6, 122 + r * 14, 5, 9);
  for (let i = 0; i < 5; i++) { const x = 282 + i * 15, h = 26 + i * 7, l = (4 - i) * 3.4, y = 168; g.strokeStyle = '#121417'; g.fillStyle = '#121417'; g.lineCap = 'round'; g.lineWidth = 5.4; g.beginPath(); g.moveTo(x, y - h * 0.45); g.lineTo(x + l, y - h * 0.84); g.stroke(); g.lineWidth = 3.4; g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x, y - h * 0.45); g.lineTo(x + 5, y); g.moveTo(x + l * 0.8, y - h * 0.78); g.lineTo(x + l + 5, y - h * 0.45); g.stroke(); oval(g, x + l * 1.35, y - h * 0.97, 3.8, 4.4, '#121417'); }
});
const innovation = () => paint(2.9, 1.9, (g) => {
  const bub = (x: number, y: number, a: number, b: number, c: string, t: string, s: number, k: string) => { oval(g, x, y, a, b, c, '#17191c'); text(g, t, x, y + s * 0.36, s, k, { f: HAND, a: 'center', w: a * 1.8 }); };
  g.strokeStyle = '#17191c'; g.lineWidth = 2.2; [[50, 58], [118, 34], [214, 54], [236, 102], [206, 152]].forEach(([x, y]) => { g.beginPath(); g.moveTo(132, 104); g.lineTo(x, y); g.stroke(); });
  oval(g, 130, 106, 50, 48, '#f5c518', '#17191c'); text(g, 'INNOVATION', 130, 112, 17, '#17191c', { f: HAND, a: 'center', w: 92 }); g.fillStyle = '#17191c'; g.beginPath(); g.roundRect(114, 152, 32, 22, 4); g.fill();
  bub(48, 54, 34, 17, '#ee7d2b', 'GROWTH', 14, '#17191c'); bub(120, 30, 27, 22, '#c93a30', 'IDEA', 17, '#17191c'); bub(222, 50, 36, 17, '#2d86c4', 'PROCESS', 14, '#17191c'); bub(244, 98, 38, 15, '#6fb43f', 'DEVELOPMENT', 11, '#17191c'); bub(214, 152, 36, 16, '#ef8b2f', 'CREATIVITY', 12, '#17191c');
  poly(g, [[44, 38], [40, 22], [48, 26], [54, 16], [52, 38]], '#5fae3c'); oval(g, 122, 5, 8, 5, '#f8d648', '#17191c');
});
/** Kulrang "Eng yaxshi o'quvchilar" taxtasi: maktab belgisi va suratlar o'rni. */
const honour = () => paint(2.6, 1.9, (g) => {
  g.fillStyle = '#3a3e44'; g.strokeStyle = '#e2ab38'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(6, 62); g.lineTo(76, 62); g.bezierCurveTo(84, 0, 176, 0, 184, 62); g.lineTo(254, 62); g.lineTo(254, 182); g.lineTo(6, 182); g.closePath(); g.fill(); g.stroke();
  poly(g, [[130, 14], [172, 32], [130, 50], [88, 32]], '#e9b23c'); g.fillStyle = '#e9b23c'; g.fillRect(166, 33, 3, 18); text(g, 'S', 130, 92, 54, '#2f8fd6', { a: 'center' }); poly(g, [[118, 98], [142, 98], [130, 112]], '#e9b23c');
  for (let i = 0; i < 12; i++) { const x = 18 + (i % 6) * 39, y = 74 + ((i / 6) | 0) * 44; if (i === 2 || i === 3) continue; g.fillStyle = '#f2f2ef'; g.fillRect(x, y, 27, 34); oval(g, x + 13.5, y + 14, 6, 7, '#a7b3bd'); g.fillStyle = '#5f7b9b'; g.fillRect(x + 5, y + 23, 17, 9); }
  text(g, "BEST STUDENT OF THE MONTH", 130, 175, 12, '#4fa8e6', { a: 'center' });
});
const gold = () => paint(3, 1.1, (g) => ["YANGI O'ZBEKISTONNING", 'ASOSIY USTUNI —', "BILIM, TA'LIM VA", "TARBIYA BO'LADI"].forEach((t, i) => text(g, t, 150, 24 + i * 25, 22, '#c79a3a', { a: 'center', w: 290 })));
const sport = () => paint(3.4, 1.9, (g) => {
  const man = (x: number, c: string, d: string, f: number) => { g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = c; g.lineWidth = 11; g.beginPath(); g.moveTo(x, 58); g.lineTo(x + 6 * f, 104); g.stroke(); g.lineWidth = 8; g.strokeStyle = d; g.beginPath(); g.moveTo(x + 5 * f, 104); g.lineTo(x + 30 * f, 126); g.lineTo(x + 12 * f, 154); g.moveTo(x + 5 * f, 104); g.lineTo(x - 14 * f, 134); g.lineTo(x - 36 * f, 146); g.stroke(); g.strokeStyle = c; g.beginPath(); g.moveTo(x, 62); g.lineTo(x + 28 * f, 52); g.lineTo(x + 50 * f, 32); g.moveTo(x, 62); g.lineTo(x - 28 * f, 54); g.lineTo(x - 48 * f, 36); g.stroke(); oval(g, x + 2, 38, 12, 14, d); };
  g.strokeStyle = '#20242a'; g.lineWidth = 2.2; g.beginPath(); g.ellipse(96, 98, 62, 84, 0, 0, 7); g.stroke(); man(96, '#d8452f', '#f0b429', 1); man(250, '#2b53b8', '#6db33f', -1); g.strokeStyle = '#f0b429'; g.lineWidth = 6; g.beginPath(); g.arc(256, 100, 74, -0.9, 1.1); g.stroke();
});
const checker = (w: number) => paint(w, w, (g) => { const n = w * 100, c = n / 10; g.fillStyle = '#8b5a2f'; g.fillRect(0, 0, n, n); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#2f6b4f' : '#f3eed9'; g.fillRect(c + x * c, c + y * c, c, c); } });
const suzani = () => paint(3.2, 0.95, (g) => {
  ['#4a1f4f', '#c98a2b', '#c98a2b', '#4a1f4f'].forEach((c, i) => { g.fillStyle = c; g.fillRect(i * 80, 0, 80, 95); g.fillStyle = '#20314f'; g.fillRect(i * 80 + 5, 5, 70, 85); g.fillStyle = i % 3 ? '#8e2f2a' : '#5a2558'; g.fillRect(i * 80 + 11, 11, 58, 73); for (const [x, y, r] of [[40, 48, 22], [20, 22, 8], [60, 22, 8], [20, 74, 8], [60, 74, 8]]) { for (let k = 5; k > 0; k--) oval(g, i * 80 + x, y, (r * k) / 5, (r * k) / 5, ['#e6b44a', '#2f7f8f', '#f1e2bd', '#c4432f', '#22406e'][k - 1]); } });
});
const chalk = (rows: string[]) => paint(2.6, 1.0, (g) => rows.forEach((t, i) => text(g, t, i ? 14 : 130, 24 + i * 23, i ? 15 : 17, 'rgba(238,245,240,.86)', { f: HAND, weight: 500, w: 232, a: i ? 'left' : 'center' })));

const cache = new Map<string, Mural>();
const once = (k: string, f: () => Mural) => () => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k)!; };
export const MURAL = {
  solution: once('so', () => ink(solutionPng, 3.6, 2.18)), learning: once('le', () => ink(learningPng, 3.0, 2.05)),
  world: once('wo', world), maths: once('ma', maths), ona: once('on', onaTili), bars: once('ba', bars), history: once('hi', history), innovation: once('in', innovation), honour: once('ho', honour), gold: once('go', gold), sport: once('sp', sport), suzani: once('su', suzani), checker: once('ch', () => checker(1)),
};
export type MuralName = keyof typeof MURAL;
export const CHALK: Record<string, () => Mural> = {
  english: once('c1', () => chalk(['Unit 4. Present Perfect', 'I have been learning English for 3 years.', 'She has just finished her project.', 'Homework: page 47, ex. 3'])),
  mother: once('c2', () => chalk(["Kelishik shakllari yuzasidan mustahkamlash", 'Men kitobni va uning muallifini bildim.', "Bosh, qaratqich, tushum, jo'nalish,", "o'rin-payt, chiqish kelishigi"])),
  math: once('c3', () => chalk(['Kvadrat tenglama', 'x² − 5x + 6 = 0', 'D = 25 − 24 = 1', 'x₁ = 2 ;  x₂ = 3'])),
  sat: once('c4', () => chalk(['SAT Math', '3x + 7 = 22  →  x = 5', 'f(x) = 2x² − 8 ,  f(3) = 10', 'Practice test № 6'])),
  lecture: once('c5', () => chalk(["Ma'ruza: Amir Temur davri", '1370 — davlat tepasiga kelishi', '1380 — Oqsaroy qurilishi boshlanishi', "Shahrisabz — Kesh"])),
  it: once('c6', () => chalk(['Python: sikllar', 'for i in range(10):', '      print(i * i)', 'Vazifa: robotni 90° ga burish'])),
};
