/* Barcha o'lcham, rang va qavat sonlari shu yerda. O'lchov birligi — metr. */

export type Side = 'n' | 's' | 'e' | 'w';
export type RoomType = 'it' | 'english' | 'mother' | 'sat' | 'math' | 'lecture' | 'reception' | 'gym' | 'cowork';
type PlanRoom = [RoomType, number, number, number, number, Side];
interface PlanFloor { n: number; rooms: PlanRoom[]; stairs: [number, number, number, number][] }

/** Bino: maktabning haqiqiy 4 qavati, fasad bino suratiga qarab tuzilgan. */
export const B = {
  sign: 'SMART MAKTABI',
  W: 20,          // bino eni va bo'yi
  H: 3.4,         // qavat balandligi
  CEIL: 2.9,      // xona shiftining balandligi
  BASE: 0.4,      // poydevor
  FLOORS: 4,
  WALL: 0.3,
  LIT_RATIO: 0.3, // yoritilgan derazalar ulushi
  EYE: 1.65,
} as const;

export const COL = {
  panel: '#3a5270', ground: '#24324a', pilaster: '#e9ebee', wood: '#a35a34', frame: '#f3f4f5', bronze: '#9a6a3c',
  ledLow: '#1fe0c4', ledMid: '#f1f5ff', ledTop: '#35b7ff', ledSplit: '#ff2f45', sign: '#ff2452', gold: '#ffbf47', warm: '#ffb469',
  navy: '#101C35', blue: '#4263EB', mint: '#C7F2DF', orange: '#FF965C', cream: '#f6e7c8',
} as const;

/** Qavat chizig'ining rangi: pastki zona — feruza, o'rta — oq, tepa — moviy. */
export const ledColor = (floor: number) => (floor <= 1 ? COL.ledLow : floor >= B.FLOORS ? COL.ledTop : COL.ledMid);
export const floorY = (n: number) => B.BASE + (n - 1) * B.H;

/** Atrof-muhit o'lchamlari. */
export const SITE = {
  ground: { cx: 10, cz: -18, size: 260 },
  ring: { x0: -75, x1: 95, z0: -90, z1: 48, r: 26, w: 9 },
  lake: { x: 58, z: 4, rx: 23, rz: 29 },
  fountain: { jets: 100, radius: 15, from: -2.0, to: 2.0 },
  parking: { x0: -50, x1: -20, z0: 8, z1: 32 },
  gateZ: 25,
  trees: 620,
  fog: 0.0019,
} as const;

/* Qavat rejalari: har bir qavat 400×400 px kvadrat; xona = [tur, x, y, eni, bo'yi, eshik tomoni] */
export const PLAN: PlanFloor[] = [
    { n: 1, rooms: [['it', 3, 2, 88, 157, 's'], ['english', 92, 2, 87, 157, 's'], ['mother', 182, 2, 89, 157, 's'], ['reception', 311, 2, 87, 157, 's'], ['sat', 3, 197, 88, 137, 'n'], ['math', 92, 197, 86, 137, 'n'], ['english', 179, 197, 87, 137, 'n']], stairs: [[273, 2, 35, 80]] },
    { n: 2, rooms: [['lecture', 2, 2, 99, 184, 's'], ['english', 103, 2, 95, 184, 's'], ['english', 223, 2, 86, 182, 's'], ['math', 309, 2, 87, 182, 's'], ['mother', 2, 219, 96, 178, 'n'], ['english', 101, 219, 97, 178, 'n'], ['lecture', 223, 219, 86, 175, 'n'], ['english', 310, 219, 86, 175, 'n']], stairs: [[200, 310, 23, 87]] },
    { n: 3, rooms: [['lecture', 3, 2, 89, 177, 's'], ['english', 93, 2, 88, 177, 's'], ['gym', 227, 2, 171, 345, 'w'], ['mother', 3, 222, 88, 175, 'n'], ['english', 93, 222, 88, 175, 'n']], stairs: [[191, 304, 28, 93]] },
    { n: 4, rooms: [['cowork', 4, 3, 197, 193, 'e'], ['cowork', 2, 196, 198, 199, 'e'], ['cowork', 201, 3, 195, 388, 'w']], stairs: [[369, 313, 25, 82]] }
  ];

export interface TypeInfo { n: string; c: string; k: string; d: string; f: string[] }
export const TYPES: Record<RoomType, TypeInfo> = {
    it: { n: 'IT xonasi', c: '#4263EB', k: 'tec', d: "Kompyuter savodxonligi, dasturlash va robototexnika darslari.", f: ['Kompyuterlar', 'Dasturlash asoslari', 'Robototexnika'] },
    english: { n: 'Ingliz tili xonasi', c: '#DCEBFF', k: 'abc', d: "Ingliz tili va ingliz tilida o'tiladigan asosiy fanlar uchun sinfxona.", f: ['Ingliz tilidagi darslar', 'Kichik guruhlar', 'IELTS tayyorgarligi'] },
    mother: { n: 'Ona tili xonasi', c: '#C7F2DF', k: 'lib', d: "Ona tili va adabiyot darslari o'tiladigan sinfxona.", f: ['Ona tili', 'Adabiyot', "Nutq va yozuv ko'nikmalari"] },
    sat: { n: 'SAT xonasi', c: '#FFE1D0', k: 'ielts', d: "AQSh universitetlariga kirish imtihoni SAT'ga tayyorgarlik xonasi.", f: ['SAT matematika', 'SAT reading va writing', 'Sinov imtihonlari'] },
    math: { n: 'Matematika xonasi', c: '#FFD9A8', k: 'calc', d: "Matematika va mental arifmetika darslari uchun sinfxona.", f: ['Matematika', 'Mental arifmetika', 'Mantiqiy masalalar'] },
    lecture: { n: "Ma'ruza xonasi", c: '#E3D5FF', k: 'cls', d: "Katta guruhlar uchun ma'ruza, taqdimot va seminarlar xonasi.", f: ["Ma'ruzalar", 'Taqdimotlar', 'Seminarlar'] },
    reception: { n: 'Qabulxona', c: '#E8EEFF', k: 'caf', d: "Ota-onalar va mehmonlarni kutib olish, qabul va maslahat joyi.", f: ["Qabul bo'yicha maslahat", 'Hujjatlarni topshirish', 'Mehmonlar uchun kutish joyi'] },
    gym: { n: 'Sport zali', c: '#FF965C', k: 'spt', d: "Gimnastika, karate va jamoaviy o'yinlar uchun katta zal.", f: ['Gimnastika', 'Karate', "Jamoaviy o'yinlar"] },
    cowork: { n: 'Kovorking', c: '#C7F2DF', k: 'brain', d: "O'quvchilar mustaqil ishlashi, loyihalar va guruh ishlari uchun ochiq maydon.", f: ['Mustaqil ishlash', 'Guruh loyihalari', 'Dam olish zonasi'] }
  };

export const SHORT: Record<RoomType, string> = { it: 'IT', english: 'Ingliz tili', mother: 'Ona tili', sat: 'SAT', math: 'Matematika', lecture: "Ma'ruza", reception: 'Qabulxona', gym: 'Sport zali', cowork: 'Kovorking' };

export interface Room {
  id: string; no: string; floor: number; type: RoomType; info: TypeInfo; door: Side;
  x0: number; x1: number; z0: number; z1: number; cx: number; cz: number;
}
const S = B.W / 400;
export const px = (v: number) => (v - 200) * S;

export const ROOMS: Room[] = PLAN.flatMap((fl) =>
  fl.rooms.map(([type, x, y, w, h, door], i) => ({
    id: `f${fl.n}-${i}`, no: String(fl.n * 100 + i + 1), floor: fl.n, type, info: TYPES[type], door,
    x0: px(x), x1: px(x + w), z0: px(y), z1: px(y + h), cx: px(x + w / 2), cz: px(y + h / 2),
  })),
);
export const roomAt = (floor: number, x: number, z: number) =>
  ROOMS.find((r) => r.floor === floor && x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1) ?? null;

/* ---- derazalar: fasad, ichki ko'rinish va uchish yo'li uchun yagona ro'yxat ---- */
export interface Win { floor: number; side: Side; u: number; w: number; y: number; h: number; arch: boolean; kind: 'win' | 'big' | 'door' }
const SIDE_Z = [-8.2, -6, -3.6, 2.6, 4.9, 8.1];
const BACK_X = [-8.6, -6.6, -3.9, -2.2, 2.2, 4.3, 6.9, 8.6];
const FRONT_X = [-8.5, -6.9, -4.3, -3.05, 3.05, 4.3, 6.9, 8.5];
export const WINDOWS: Win[] = [];
for (let f = 1; f <= B.FLOORS; f++) {
  const arch = f === B.FLOORS;
  const put = (side: Side, u: number) => WINDOWS.push({ floor: f, side, u, w: 1, y: 0.85, h: arch ? 1.35 : 1.6, arch, kind: 'win' });
  FRONT_X.forEach((u) => { if (f > 1 || Math.abs(u) > 4) put('s', u); });
  BACK_X.forEach((u) => put('n', u));
  SIDE_Z.forEach((u) => { put('e', u); put('w', u); });
  if (f === 1) WINDOWS.push({ floor: 1, side: 's', u: 0, w: 3.2, y: 0.02, h: 2.45, arch: false, kind: 'door' });
  else if (f === B.FLOORS) WINDOWS.push({ floor: f, side: 's', u: 0, w: 1.1, y: 0.85, h: 1.35, arch: true, kind: 'win' });
  else WINDOWS.push({ floor: f, side: 's', u: 0, w: 2.5, y: 0.4, h: 2.3, arch: false, kind: 'big' });
}
export const NORMAL: Record<Side, [number, number]> = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] };
/** Deraza markazi (x, y, z), `out` — devordan tashqariga siljish. */
export function winPos(w: Win, out = 0): [number, number, number] {
  const [nx, nz] = NORMAL[w.side], d = B.W / 2 + out;
  return [nx ? nx * d : w.u, floorY(w.floor) + w.y + w.h / 2, nz ? nz * d : w.u];
}
