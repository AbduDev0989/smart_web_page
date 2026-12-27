import { create } from 'zustand';

/** Telefon va planshet: xotira kam, shuning uchun yengilroq sahna. */
export const touch = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches;

export type Mode = 'out' | 'fly' | 'in';
export type Preset = 'umumiy' | 'old' | 'yon' | 'orqa' | 'kirish' | 'kocha' | 'bogcha' | 'bog';
export type Quality = 'low' | 'medium' | 'high';

interface State {
  mode: Mode; floor: number; hover: number; preset: Preset | null; spot: string | null; room: string | null;
  tv: boolean; curtain: boolean; lights: boolean; info: boolean; busy: boolean; quality: Quality; progress: number; ready: boolean; failed: boolean; visible: boolean;
  set: (p: Partial<Omit<State, 'set'>>) => void;
}
export const useStore = create<State>((set) => ({
  mode: 'out', floor: 2, hover: 0, preset: 'umumiy', spot: null, room: null,
  tv: false, curtain: true, lights: true, info: false, busy: false, quality: touch ? 'medium' : 'high', progress: 0, ready: false, failed: false, visible: true,
  set: (p) => set(p),
}));
export const S = () => useStore.getState();

/** Kamera boshqaruvi: CameraRig ishga tushganda to'ldiriladi. */
export interface Rig {
  preset(p: Preset): void; zoom(k: number): void; tilt(d: number): void; reset(): void;
  enter(floor: number, spot?: string): void; exit(): void; goto(spot: string): void;
  drag(dx: number, dy: number): void; joy: { x: number; y: number };
}
const none = () => {};
export const rig: Rig = { preset: none, zoom: none, tilt: none, reset: none, enter: none, exit: none, goto: none, drag: none, joy: { x: 0, y: 0 } };
export const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
