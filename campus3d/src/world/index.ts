import * as THREE from 'three';
import { SITE } from '../config';
import { buildFloor, type FloorData } from './interior';
import { Nav } from './nav';
import { buildSchool } from './school';
import { buildSite, fogColor } from './site';
import { buildTown } from './town';
import { buildEnv, buildSky } from './sky';
import { settle } from './util';

export interface World {
  /** `floors` va `navs` boshida bo'sh: qavat ichi `ensure` chaqirilganda quriladi. */
  root: THREE.Group; floors: FloorData[]; navs: Nav[];
  ensure: (floor: number) => Promise<void>; compile: (o: THREE.Object3D) => Promise<void>;
  setHover: (floor: number, dt: number) => void; update: (t: number, dt: number) => void;
}
const pause = (ms = 0) => new Promise<void>((r) => setTimeout(r, ms));

/** Tashqi sahnani bosqichma-bosqich quradi, har bosqichdan keyin foizni xabar qiladi. */
export async function buildWorld(gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, low: boolean, progress: (p: number) => void): Promise<World> {
  const root = new THREE.Group(), floors: FloorData[] = [], navs: Nav[] = [];
  let yards: [number, number][] = [], site!: ReturnType<typeof buildSite>, school!: ReturnType<typeof buildSchool>;
  const steps: (() => void)[] = [
    () => { scene.environment = buildEnv(gl); scene.environmentIntensity = 1.0; scene.fog = new THREE.FogExp2(fogColor, SITE.fog); root.add(buildSky()); },
    () => { const t = buildTown(low); yards = t.yards; root.add(t.group); },
    () => { site = buildSite(low, yards); root.add(site.group); },
    () => { school = buildSchool(); root.add(school.group); },
  ];
  for (let i = 0; i < steps.length; i++) { steps[i](); progress(((i + 1) / steps.length) * 0.75); await pause(); }
  settle(root);

  // Shader sahna chizilgandagi sharoitda (chiroqlar bor, natija teksturaga) tayyorlanadi, aks holda u ikkinchi marta quriladi.
  const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType });
  const compile = async (o: THREE.Object3D) => {
    const prev = gl.getRenderTarget(); let job: Promise<unknown>;
    gl.setRenderTarget(rt); try { job = gl.compileAsync(o, camera, scene); } catch { return; } finally { gl.setRenderTarget(prev); }
    await Promise.race([job.catch(() => undefined), pause(12000)]);
  };
  const jobs = new Map<number, Promise<void>>();
  const build = async (f: number) => {
    await pause(30); // "tayyorlanmoqda" yozuvi chizilib ulgursin
    const d = buildFloor(f); settle(d.group); d.group.visible = false; root.add(d.group); d.group.updateMatrixWorld(true);
    await compile(d.group);
    const tex = new Set<THREE.Texture>();
    d.group.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined; if (m) [m.map, m.alphaMap, m.bumpMap].forEach((t) => { if (t?.image) tex.add(t); }); });
    let n = 0; for (const t of tex) { gl.initTexture(t); if (++n % 6 === 0) await pause(); }
    navs[f - 1] = new Nav(d.solids, d.hall.spot); floors[f - 1] = d;
  };
  const ensure = (f: number) => { let j = jobs.get(f); if (!j) { j = build(f); jobs.set(f, j); j.catch(() => jobs.delete(f)); } return j; };
  return { root, floors, navs, ensure, compile, setHover: school.setHover, update: (t, dt) => { site.update(t, dt); floors.forEach((f) => { if (f.group.visible && f.update) { f.update(t); f.group.children.forEach((c) => { if ((c as THREE.Mesh).isMesh) c.updateMatrix(); }); } }); } };
}
