import { useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { B, floorY } from './config';
import { S, rig, useStore } from './store';
import { Scene } from './Scene';
import { Ui } from './ui/Ui';

const hasWebGL = () => { try { const g = document.createElement('canvas').getContext('webgl2'); g?.getExtension('WEBGL_lose_context')?.loseContext(); return !!g; } catch { return false; } };
const BOX = [1, 2, 3, 4].map((f) => new THREE.Box3(new THREE.Vector3(-10.6, floorY(f), -10.6), new THREE.Vector3(10.6, floorY(f) + B.H, 10.6)));

export function App({ img }: { img: string }) {
  const [ok] = useState(hasWebGL), failed = useStore((s) => s.failed), visible = useStore((s) => s.visible);
  const wrap = useRef<HTMLDivElement>(null), label = useRef<HTMLDivElement>(null), cam = useRef<THREE.Camera | null>(null);

  useEffect(() => {
    if (!ok) S().set({ failed: true });
    // ko'rinmay turganda chizish to'xtaydi
    let seen = true; const upd = () => S().set({ visible: seen && !document.hidden });
    const io = new IntersectionObserver((e) => { seen = e[e.length - 1].isIntersecting; upd(); }, { rootMargin: '80px' });
    io.observe(wrap.current!); document.addEventListener('visibilitychange', upd);
    return () => { io.disconnect(); document.removeEventListener('visibilitychange', upd); };
  }, [ok]);

  useEffect(() => {
    const el = wrap.current?.querySelector<HTMLElement>('.c3d-gl'); if (!el) return;
    const ps = new Map<number, { x: number; y: number }>(), ray = new THREE.Raycaster(), hit = new THREE.Vector3(); let moved = 0, pinch = 0;
    const floorAt = (e: PointerEvent) => {
      if (!cam.current) return 0; const r = el.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), cam.current);
      let b = 0, d = 1e9; BOX.forEach((q, i) => { if (ray.ray.intersectBox(q, hit)) { const l = hit.distanceTo(ray.ray.origin); if (l < d) { d = l; b = i + 1; } } }); return b;
    };
    const hover = (f: number) => { if (S().hover !== f) S().set(f ? { hover: f, floor: f } : { hover: 0 }); el.style.cursor = S().mode === 'out' && f ? 'pointer' : 'grab'; };
    const down = (e: PointerEvent) => { wrap.current!.focus({ preventScroll: true }); ps.set(e.pointerId, { x: e.clientX, y: e.clientY }); try { el.setPointerCapture(e.pointerId); } catch { /* sintetik hodisa */ } moved = 0; pinch = 0; };
    const move = (e: PointerEvent) => {
      const p = ps.get(e.pointerId); if (!p) { if (S().mode === 'out' && e.pointerType === 'mouse') hover(floorAt(e)); return; }
      const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
      if (ps.size === 2) { const [a, b] = [...ps.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) rig.zoom(pinch / d); pinch = d; return; }
      if (moved > 5) { el.style.cursor = 'grabbing'; if (S().mode === 'out' && S().hover) S().set({ hover: 0 }); rig.drag(dx, dy); }
    };
    const up = (e: PointerEvent) => {
      const had = ps.delete(e.pointerId); el.style.cursor = 'grab';
      if (!had || e.type === 'pointercancel' || moved > 7 || pinch || S().mode !== 'out') return;
      const f = floorAt(e); if (!f) { hover(0); return; }
      if (e.pointerType !== 'mouse' && S().hover !== f) hover(f); else rig.enter(f);
    };
    const leave = (e: PointerEvent) => { if (e.pointerType === 'mouse' && !ps.size && S().mode === 'out') hover(0); };
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('pointerleave', leave);
    return () => { el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); el.removeEventListener('pointerleave', leave); };
  }, [failed]);

  return (
    <div className="c3d" ref={wrap} tabIndex={-1}>
      {ok && !failed && (
        <div className="c3d-gl" role="img" aria-label="Maktabning interaktiv 3D modeli">
          <Canvas shadows={{ type: THREE.PCFSoftShadowMap }} frameloop={visible ? 'always' : 'never'} dpr={1} gl={{ antialias: false, powerPreference: 'high-performance', stencil: false }} camera={{ fov: 38, near: 0.06, far: 1700, position: [-26, 16, 39] }}
            onCreated={(s) => { cam.current = s.camera; const g = s.gl.getContext() as WebGL2RenderingContext, x = g.getExtension('WEBGL_debug_renderer_info'), n = x ? String(g.getParameter(x.UNMASKED_RENDERER_WEBGL)) : ''; if (/swiftshader|llvmpipe|software/i.test(n)) S().set({ quality: 'low' }); 
              s.gl.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); S().set({ failed: true }); }); }}>
            <Scene label={label} />
          </Canvas>
        </div>
      )}
      <Ui label={label} img={img} wrap={wrap} />
    </div>
  );
}
