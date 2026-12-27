import { createRoot } from 'react-dom/client';
import { App } from './App';
import { ROOMS } from './config';
import { S, rig, useStore } from './store';
import './ui/style.css';

declare global {
  interface Window { SmartCampus?: { go: (id: string | number) => void; exit: () => void; state: typeof S; rig: typeof rig } }
}

/** Sayt uchun kichik API: xona (`f2-3`) yoki qavat (1–4) ichiga olib kiradi. */
let next: string | number | null = null;
const go = (id: string | number) => {
  const s = S(), r = typeof id === 'string' ? ROOMS.find((q) => q.id === id) : undefined, floor = r ? r.floor : Number(id);
  if (!floor || s.failed) return;
  if (!s.ready || s.mode === 'fly') { next = id; return; }
  if (s.mode === 'out') rig.enter(floor, r?.id);
  else if (s.floor === floor) { if (r) rig.goto(r.id); }
  else { next = id; rig.exit(); }
};
useStore.subscribe((s, p) => {
  if (next !== null && s.ready && s.mode !== 'fly' && (s.mode !== p.mode || s.ready !== p.ready)) { const id = next; next = null; setTimeout(() => go(id), 60); }
  if (s.room !== p.room || s.mode !== p.mode) window.dispatchEvent(new CustomEvent('smart:campus', { detail: { room: s.room, floor: s.floor, mode: s.mode } }));
});
window.SmartCampus = { go, exit: () => rig.exit(), state: S, rig };

const el = document.getElementById('campus3d');
if (el) createRoot(el).render(<App img={el.dataset.photos ?? 'img/'} />);
