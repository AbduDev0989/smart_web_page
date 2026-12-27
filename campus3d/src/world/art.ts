import type { RoomType } from '../config';
import { canvasTex, rng } from './util';

const F = '"Plus Jakarta Sans",Inter,system-ui,sans-serif';
type G = CanvasRenderingContext2D;
const fit = (g: G, t: string, size: number, w: number, weight = 700) => { let s = size; do { g.font = `${weight} ${s}px ${F}`; s -= 2; } while (g.measureText(t).width > w && s > 10); };

/** Aqlli doskadagi dars mazmuni. */
const LESSON: Record<RoomType, { t: string; s: string; a: string; b: string; body: (g: G) => void }> = {
  english: { t: 'Hello, Smart!', s: 'English · Unit 4', a: '#17357a', b: '#4263EB', body: (g) => lines(g, ['I have been learning English', 'She has been reading', 'Have you ever visited…?']) },
  mother: { t: 'Ona tili va adabiyot', s: "Bugungi mavzu: sifatdosh", a: '#0f4a41', b: '#2f9a7c', body: (g) => lines(g, ["o'qi + gan → o'qigan bola", "yoz + ayotgan → yozayotgan", "kel + adigan → keladigan"]) },
  math: { t: 'x² − 5x + 6 = 0', s: 'Algebra · kvadrat tenglama', a: '#3a1f6b', b: '#7a4fd0', body: (g) => { g.strokeStyle = '#ffffff66'; g.lineWidth = 3; g.beginPath(); g.moveTo(90, 440); g.lineTo(520, 440); g.moveTo(180, 250); g.lineTo(180, 500); g.stroke(); g.strokeStyle = '#ffd166'; g.lineWidth = 7; g.beginPath(); for (let i = 0; i <= 60; i++) { const x = -0.4 + (i / 60) * 5.8, y = x * x - 5 * x + 6; g[i ? 'lineTo' : 'moveTo'](180 + x * 58, 440 - y * 24); } g.stroke(); g.fillStyle = '#ff7a59'; [2, 3].forEach((x) => { g.beginPath(); g.arc(180 + x * 58, 440, 10, 0, 7); g.fill(); }); g.fillStyle = '#fff'; g.font = `600 44px ${F}`; g.fillText('x₁ = 2', 640, 330); g.fillText('x₂ = 3', 640, 400); } },
  sat: { t: 'SAT 1600', s: 'Reading & Writing · Math', a: '#5a2214', b: '#e2703a', body: (g) => [['Reading & Writing', 0.86], ['Math', 0.94], ['Timing', 0.7]].forEach(([t, v], i) => { g.font = `600 30px ${F}`; g.fillStyle = '#fff'; g.fillText(t as string, 80, 290 + i * 84); g.fillStyle = '#ffffff33'; g.fillRect(400, 266 + i * 84, 540, 26); g.fillStyle = '#ffd166'; g.fillRect(400, 266 + i * 84, 540 * (v as number), 26); }) },
  lecture: { t: 'Koinot va biz', s: "Ma'ruza · astronomiya", a: '#050a24', b: '#1d2f7a', body: (g) => { const r = rng(4); for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(255,255,255,${r()})`; g.fillRect(r() * 1024, r() * 576, 2, 2); } g.strokeStyle = '#ffffff44'; g.lineWidth = 2; [70, 120, 180, 250].forEach((q, i) => { g.beginPath(); g.ellipse(660, 390, q * 1.5, q * 0.45, -0.15, 0, 7); g.stroke(); g.fillStyle = ['#ffb066', '#66b3ff', '#ff7a59', '#e8d29a'][i]; g.beginPath(); g.arc(660 + Math.cos(i * 1.9) * q * 1.5, 390 + Math.sin(i * 1.9) * q * 0.45, 9 + i * 3, 0, 7); g.fill(); }); const s = g.createRadialGradient(660, 390, 4, 660, 390, 60); s.addColorStop(0, '#fff6c4'); s.addColorStop(0.4, '#ffb52e'); s.addColorStop(1, '#ffb52e00'); g.fillStyle = s; g.fillRect(600, 330, 120, 120); } },
  it: { t: 'robot.move(forward)', s: 'Python · robototexnika', a: '#07131f', b: '#0f3a4c', body: (g) => { g.font = '500 30px ui-monospace,Menlo,monospace'; [['#c792ea', 'while'], ['#82aaff', '  if sensor.distance() < 20:'], ['#c3e88d', '      robot.turn(90)'], ['#82aaff', '  else:'], ['#c3e88d', '      robot.forward(5)']].forEach(([c, t], i) => { g.fillStyle = c; g.fillText(i ? t : 'while robot.on:', 80, 270 + i * 50); }); } },
  reception: { t: 'Smart maktabiga xush kelibsiz', s: 'Qabul ochiq · 1–11 sinflar', a: '#101C35', b: '#4263EB', body: (g) => lines(g, ['IELTS · SAT · IT', 'Robototexnika', 'Shahrisabz']) },
  gym: { t: '12 : 09', s: 'Sport zali · 2-davr', a: '#1a0b0b', b: '#5a1414', body: (g) => { g.fillStyle = '#ffb52e'; g.font = `800 150px ${F}`; g.fillText('07:42', 300, 440); } },
  cowork: { t: 'Loyiha haftaligi', s: 'Kovorking · jamoaviy ish', a: '#132a2a', b: '#2f7a6a', body: (g) => ["G'oya", 'Jarayonda', 'Tayyor'].forEach((t, i) => { g.fillStyle = '#ffffff1f'; g.fillRect(70 + i * 300, 240, 270, 270); g.fillStyle = '#fff'; g.font = `700 28px ${F}`; g.fillText(t, 90 + i * 300, 285); for (let k = 0; k < 3 - (i % 2); k++) { g.fillStyle = ['#ffd166', '#8ce0c0', '#ff9a7a'][(i + k) % 3]; g.fillRect(90 + i * 300, 305 + k * 62, 230, 48); } }) },
};
function lines(g: G, l: string[]) { l.forEach((t, i) => { g.fillStyle = '#ffffff22'; g.fillRect(70, 240 + i * 92, 884, 74); g.fillStyle = '#ffffff'; fit(g, t, 36, 820, 600); g.fillText(t, 100, 289 + i * 92); }); }
export const lessonTex = (t: RoomType) => canvasTex(1024, 576, (g, w, h) => {
  const L = LESSON[t], q = g.createLinearGradient(0, 0, w, h); q.addColorStop(0, L.a); q.addColorStop(1, L.b); g.fillStyle = q; g.fillRect(0, 0, w, h);
  g.fillStyle = '#ffffff14'; g.beginPath(); g.arc(w - 60, 40, 220, 0, 7); g.fill();
  g.fillStyle = '#ffffffb0'; g.font = `600 28px ${F}`; g.fillText(L.s, 72, 84); g.fillStyle = '#fff'; fit(g, L.t, 72, 860, 800); g.fillText(L.t, 70, 172); L.body(g);
}, { clamp: true });

/** Protsedural tog' manzarasi (ramkadagi surat). */
export const mountains = (seed: number, hue: number) => canvasTex(768, 512, (g, w, h) => {
  const r = rng(seed), s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, `hsl(${hue + 200},45%,30%)`); s.addColorStop(0.55, `hsl(${hue + 15},70%,68%)`); s.addColorStop(1, `hsl(${hue + 35},80%,80%)`); g.fillStyle = s; g.fillRect(0, 0, w, h);
  g.fillStyle = '#fff3d6'; g.beginPath(); g.arc(w * 0.68, h * 0.36, 34, 0, 7); g.fill();
  for (let k = 0; k < 5; k++) {
    const y0 = h * (0.42 + k * 0.12); let y = y0; g.beginPath(); g.moveTo(0, h);
    const pk: [number, number][] = []; for (let x = 0; x <= w; x += 16) { y += (r() - 0.5) * 46; y += (y0 - y) * 0.16; pk.push([x, y - 50 * Math.max(0, Math.sin(x * 0.011 + k * 2.1)) * (1 - k * 0.16)]); }
    pk.forEach((p) => g.lineTo(p[0], p[1])); g.lineTo(w, h); g.fillStyle = `hsl(${hue + 215 - k * 5},${22 + k * 5}%,${60 - k * 11}%)`; g.fill();
    if (k < 2) { g.strokeStyle = '#ffffff90'; g.lineWidth = 5; g.beginPath(); pk.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1] + 3)); g.stroke(); }
  }
}, { clamp: true });

export const poster = (title: string, rows: string[], bg: string, ink: string, seed = 1) => canvasTex(384, 512, (g, w, h) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); const r = rng(seed); g.globalAlpha = 0.16; for (let i = 0; i < 5; i++) { g.fillStyle = ink; g.beginPath(); g.arc(r() * w, h * 0.62 + r() * h * 0.4, 30 + r() * 80, 0, 7); g.fill(); } g.globalAlpha = 1;
  g.fillStyle = ink; fit(g, title, 66, w - 60, 800); g.fillText(title, 30, 100); g.fillRect(30, 122, 70, 7);
  rows.forEach((t, i) => { fit(g, t, 30, w - 60, 600); g.fillText(t, 30, 184 + i * 48); });
}, { clamp: true });
export const plate = (no: string, name: string) => canvasTex(512, 160, (g, w, h) => {
  g.fillStyle = '#101C35'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd9a0'; g.font = `800 82px ${F}`; g.fillText(no, 26, 110); g.fillStyle = '#fff'; fit(g, name, 40, 300, 600); g.fillText(name, 192, 96);
}, { clamp: true });
export const words = (t: string, w: number, h: number, bg: string, ink: string, size: number) => canvasTex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; fit(g, t, size, w - 50, 800); g.fillText(t, w / 2, h / 2 + 4); }, { clamp: true });
export const flag = () => canvasTex(300, 150, (g, w, h) => {
  g.fillStyle = '#0099b5'; g.fillRect(0, 0, w, h / 3); g.fillStyle = '#fff'; g.fillRect(0, h / 3, w, h / 3); g.fillStyle = '#1eb53a'; g.fillRect(0, (h * 2) / 3, w, h / 3); g.fillStyle = '#ce1126'; g.fillRect(0, h / 3 - 3, w, 4); g.fillRect(0, (h * 2) / 3 - 1, w, 4);
  g.fillStyle = '#fff'; g.beginPath(); g.arc(34, 25, 16, 0, 7); g.fill(); g.fillStyle = '#0099b5'; g.beginPath(); g.arc(41, 25, 15, 0, 7); g.fill(); g.fillStyle = '#fff'; [3, 4, 5].forEach((n, i) => { for (let k = 0; k < n; k++) g.fillRect(62 + (5 - n + k) * 11, 11 + i * 11, 4, 4); });
}, { clamp: true });
export const court = () => canvasTex(1024, 2048, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.strokeStyle = '#ffffff'; g.lineWidth = 12; const m = 50; g.strokeRect(m, m, w - m * 2, h - m * 2); g.beginPath(); g.moveTo(m, h / 2); g.lineTo(w - m, h / 2); g.moveTo(w / 2 + 130, h / 2); g.arc(w / 2, h / 2, 130, 0, 7); g.stroke();
  [0, 1].forEach((s) => { g.save(); if (s) { g.translate(w, h); g.rotate(Math.PI); } g.fillStyle = '#2f55c8'; g.fillRect(w / 2 - 150, m, 300, 400); g.strokeRect(w / 2 - 150, m, 300, 400); g.beginPath(); g.arc(w / 2, m + 400, 120, 0, Math.PI); g.moveTo(m + 60, m); g.lineTo(m + 60, m + 200); g.arc(w / 2, m + 200, w / 2 - m - 60, Math.PI, 0, true); g.lineTo(w - m - 60, m); g.stroke(); g.restore(); });
}, { clamp: true });
/** Yorug'lik va soya uchun yumshoq gradientlar. */
export const softSpot = () => canvasTex(128, 128, (g) => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, '#fff'); q.addColorStop(0.5, '#777'); q.addColorStop(1, '#000'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); }, { clamp: true });
export const softBox = () => canvasTex(128, 128, (g) => { const d = g.createImageData(128, 128); for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) { const e = Math.min(x, y, 127 - x, 127 - y) / 26, v = Math.min(1, e), a = v * v * (3 - 2 * v); d.data.set([255, 255, 255, a * 255], (y * 128 + x) * 4); } g.putImageData(d, 0, 0); }, { clamp: true });
export const coveTex = () => canvasTex(128, 128, (g) => { const d = g.createImageData(128, 128); for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) { const v = Math.exp(-Math.min(x, y, 127 - x, 127 - y) / 11) * 255; d.data.set([v, v, v, 255], (y * 128 + x) * 4); } g.putImageData(d, 0, 0); }, { clamp: true });
export const washTex = () => canvasTex(8, 128, (g) => { const q = g.createLinearGradient(0, 0, 0, 128); q.addColorStop(0, '#fff'); q.addColorStop(0.25, '#5a5a5a'); q.addColorStop(1, '#000'); g.fillStyle = q; g.fillRect(0, 0, 8, 128); }, { clamp: true });
