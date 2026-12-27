import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import { Bloom, EffectComposer, N8AO, SMAA, ToneMapping, Vignette } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import * as THREE from 'three';
import { floorY } from './config';
import { S, reduced, touch, useStore, type Quality } from './store';
import { CameraRig } from './CameraRig';
import { buildWorld, type World } from './world';
import { U } from './world/materials';

const ORDER: Quality[] = ['low', 'medium', 'high'];

export function Scene({ label }: { label: React.RefObject<HTMLDivElement | null> }) {
  const { gl, scene, camera, setDpr } = useThree();
  const [world, setWorld] = useState<World | null>(null);
  const quality = useStore((s) => s.quality), ready = useStore((s) => s.ready), visible = useStore((s) => s.visible);
  const inside = useStore((s) => s.mode !== 'out');

  useEffect(() => {
    let dead = false;
    buildWorld(gl, scene, camera, S().quality === 'low', (p) => S().set({ progress: p }))
      .then((w) => { if (!dead) setWorld(w); })
      .catch((e) => { console.error(e); S().set({ failed: true }); });
    return () => { dead = true; };
  }, [gl, scene, camera]);
  useEffect(() => { const d = window.devicePixelRatio || 1; setDpr(quality === 'high' ? Math.min(d, 2) : quality === 'medium' ? Math.min(d, 1.35) : Math.min(d, 1)); }, [quality, setDpr]);

  const step = (k: number) => { const i = ORDER.indexOf(S().quality) + k; if (ORDER[i] && !(touch && ORDER[i] === 'high')) S().set({ quality: ORDER[i] }); };
  return (
    <>
      {world && <primitive object={world.root} />}
      {world && <Lights world={world} />}
      {world && <CameraRig world={world} label={label} />}
      {world && <Loop world={world} />}
      {ready && visible && <PerformanceMonitor ms={300} iterations={8} threshold={0.75} bounds={() => [34, 58]} flipflops={3} onDecline={() => step(-1)} onIncline={() => step(1)} onFallback={() => step(-1)} />}
      <Effects quality={quality} inside={inside} />
    </>
  );
}

function Effects({ quality, inside }: { quality: Quality; inside: boolean }) {
  return useMemo(() => (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      {quality !== 'low' ? <N8AO halfRes aoRadius={inside ? 0.7 : 2.2} distanceFalloff={0.7} intensity={inside ? 2.2 : 2.6} color="#060814" quality={quality === 'high' ? 'medium' : 'performance'} /> : <></>}
      <Bloom mipmapBlur luminanceThreshold={1} luminanceSmoothing={0.25} intensity={inside ? 0.42 : 0.72} radius={0.68} levels={quality === 'low' ? 5 : 7} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <Vignette offset={0.28} darkness={0.52} />
      <SMAA />
    </EffectComposer>
  ), [quality, inside]);
}

/** Bir vaqtda 8 tadan ko'p bo'lmagan haqiqiy chiroq: osmon, oy, 4 ta xona lampasi, soyali spot va ekran nuri. */
function Lights({ world }: { world: World }) {
  const pts = useRef<(THREE.PointLight | null)[]>([]), spot = useRef<THREE.SpotLight>(null), tv = useRef<THREE.PointLight>(null), sun = useRef<THREE.DirectionalLight>(null), hemi = useRef<THREE.HemisphereLight>(null);
  const cur = useRef({ key: '', k: 0, tvOk: false }), { scene } = useThree(), high = useStore((s) => s.quality !== 'low');
  useEffect(() => {
    const s = spot.current!, d = sun.current!; scene.add(s.target); d.shadow.autoUpdate = false; d.shadow.needsUpdate = true; s.shadow.autoUpdate = false; s.shadow.needsUpdate = true;
    return () => { scene.remove(s.target); };
  }, [scene, high]);
  useFrame((_, dt) => {
    const s = S(), c = cur.current, d = Math.min(dt, 0.05);
    // kirish oldidan xona chiroqlari joyiga qo'yiladi
    const want = s.mode === 'out' ? 'out' : `${s.floor}:${s.room ?? (s.mode === 'fly' ? nearRoom(world, s.floor, _.camera.position) : 'hall')}`;
    if (want !== c.key) { c.k -= d * 5; if (c.k <= 0 || c.key === '') { c.k = 0; c.key = want; place(want); } } else c.k = Math.min(1, c.k + d * 3.2);
    const on = want === 'out' && c.key === 'out' ? 1 : U.lights.value;
    pts.current.forEach((p, i) => { if (p) p.intensity = c.k * on * (c.key === 'out' ? OUT[i].k : 3.6); });
    spot.current!.intensity = c.key === 'out' ? 0 : c.k * on * 20; tv.current!.intensity = c.key === 'out' || !c.tvOk ? 0 : c.k * U.tv.value * (4.2 + Math.sin(U.time.value * 5.1) * 0.25);
    const inside = s.mode === 'in' ? 1 : 0; sun.current!.intensity = 0.75 - 0.6 * inside; hemi.current!.intensity = 0.85 - 0.62 * inside;
  });
  const place = (key: string) => {
    if (key === 'out') { pts.current.forEach((p, i) => { const o = OUT[i]; p!.position.set(...o.p); p!.color.set(o.c); p!.distance = o.d; }); return; }
    const [f, id] = key.split(':'), fd = world.floors[+f - 1], r = fd.rooms.get(id), l = r?.lamps ?? fd.hall.lamps;
    pts.current.forEach((p, i) => { p!.position.copy(l[i]); p!.color.set('#ffc894'); p!.distance = 7.5; });
    const y = floorY(+f), cx = r ? r.room.cx : fd.hall.lamps[0].x, cz = r ? r.room.cz : fd.hall.lamps[0].z, sp = spot.current!;
    sp.position.set(cx, y + 2.72, cz); sp.target.position.set(cx + 0.01, y, cz); sp.target.updateMatrixWorld(); sp.shadow.needsUpdate = true;
    cur.current.tvOk = !!r?.tv; if (r?.tv) tv.current!.position.copy(r.tv);
  };
  return (
    <>
      <hemisphereLight ref={hemi} args={['#8fa2ff', '#5a4136', 0.85]} />
      <directionalLight ref={sun} position={[-52, 46, 30]} color="#a9b6ff" intensity={0.75} castShadow={high} shadow-mapSize={[2048, 2048]} shadow-bias={-0.0006} shadow-normalBias={0.05} shadow-camera-left={-46} shadow-camera-right={46} shadow-camera-top={46} shadow-camera-bottom={-46} shadow-camera-near={5} shadow-camera-far={150} />
      {[0, 1, 2, 3].map((i) => <pointLight key={i} ref={(p) => { pts.current[i] = p; }} decay={1.7} intensity={0} />)}
      <spotLight ref={spot} angle={1.22} penumbra={0.9} decay={1.6} distance={9} color="#ffcf9c" intensity={0} castShadow={high} shadow-mapSize={[1024, 1024]} shadow-bias={-0.0008} shadow-normalBias={0.02} shadow-radius={5} />
      <pointLight ref={tv} color="#8fb4ff" distance={7} decay={1.6} intensity={0} />
    </>
  );
}
const OUT: { p: [number, number, number]; c: string; k: number; d: number }[] = [
  { p: [0, 2.6, 12.4], c: '#ffbf85', k: 16, d: 16 }, { p: [0, 15.6, 12.2], c: '#ff3a60', k: 14, d: 13 }, { p: [-13.5, 1.4, 13.5], c: '#ffb473', k: 12, d: 18 }, { p: [13.5, 1.4, 13.5], c: '#ffb473', k: 12, d: 18 },
];
function nearRoom(w: World, f: number, p: THREE.Vector3) {
  let b = 'hall', d = 1e9; w.floors[f - 1].rooms.forEach((r, id) => { const q = Math.hypot(Math.max(r.room.x0 - p.x, 0, p.x - r.room.x1), Math.max(r.room.z0 - p.z, 0, p.z - r.room.z1)); if (q < d) { d = q; b = id; } }); return b;
}

function Loop({ world }: { world: World }) {
  const n = useRef(0);
  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05), s = S(), to = (u: { value: number }, v: number, k: number) => { u.value += (v - u.value) * (1 - Math.exp(-dt * k)); };
    U.time.value += reduced ? dt * 0.4 : dt;
    to(U.lights, s.lights ? 1 : 0, 4.5); to(U.curtain, s.curtain ? 1 : 0, 2.6); to(U.tv, s.tv && s.mode !== 'out' ? 1 : 0, 5);
    if (s.mode === 'out') U.open.forEach((u) => { u.value = 0; });
    world.setHover(s.mode === 'out' ? s.hover : 0, dt); world.update(U.time.value, dt);
    if (n.current++ === 3) { world.floors.forEach((f) => { f.group.visible = false; }); s.set({ progress: 1, ready: true }); }
  });
  return null;
}
