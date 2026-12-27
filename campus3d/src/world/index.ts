import * as THREE from 'three';
import { SITE } from '../config';
import { buildFloor, type FloorData } from './interior';
import { Nav } from './nav';
import { buildSchool } from './school';
import { buildSite, fogColor } from './site';
import { buildTown } from './town';
import { buildEnv, buildSky } from './sky';

export interface World {
  root: THREE.Group; floors: FloorData[]; navs: Nav[];
  setHover: (floor: number, dt: number) => void; update: (t: number, dt: number) => void;
}
const pause = () => new Promise<void>((r) => setTimeout(r, 0));

/** Sahnani bosqichma-bosqich quradi, har bosqichdan keyin foizni xabar qiladi. */
export async function buildWorld(gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, low: boolean, progress: (p: number) => void): Promise<World> {
  const root = new THREE.Group(), floors: FloorData[] = [];
  let yards: [number, number][] = [], site!: ReturnType<typeof buildSite>, school!: ReturnType<typeof buildSchool>;
  const steps: (() => void)[] = [
    () => { scene.environment = buildEnv(gl); scene.environmentIntensity = 1.0; scene.fog = new THREE.FogExp2(fogColor, SITE.fog); root.add(buildSky()); },
    () => { const t = buildTown(low); yards = t.yards; root.add(t.group); },
    () => { site = buildSite(low, yards); root.add(site.group); },
    () => { school = buildSchool(); root.add(school.group); },
    ...[1, 2, 3, 4].map((f) => () => { const d = buildFloor(f); floors.push(d); root.add(d.group); }),
  ];
  for (let i = 0; i < steps.length; i++) { steps[i](); progress(((i + 1) / steps.length) * 0.8); await pause(); }
  const navs = floors.map((f) => new Nav(f.solids, f.hall.spot));
  root.traverse((o) => { o.matrixAutoUpdate = false; o.updateMatrix(); });
  // ichki xonalar ham oldindan tayyorlanadi: qavatga uchishda to'xtab qolmasligi uchun
  floors.forEach((f) => { f.group.visible = true; });
  await gl.compileAsync(root, camera, scene).catch(() => undefined);
  progress(0.95); await pause();
  return { root, floors, navs, setHover: school.setHover, update: (t, dt) => { site.update(t, dt); floors.forEach((f) => { if (f.group.visible && f.update) { f.update(t); f.group.children.forEach((c) => { if ((c as THREE.Mesh).isMesh) c.updateMatrix(); }); } }); } };
}
