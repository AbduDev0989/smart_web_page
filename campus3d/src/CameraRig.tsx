import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';
import { B, NORMAL, ROOMS, WINDOWS, floorY, roomAt, winPos, type Win } from './config';
import { S, reduced, rig, useStore, type Preset } from './store';
import { isLit } from './world/school';
import { U } from './world/materials';
import type { World } from './world';

interface Orbit { az: number; el: number; d: number; x: number; y: number; z: number }
const PRESETS: Record<Preset, Orbit> = {
  umumiy: { az: 0.4, el: 0.24, d: 66, x: -4, y: 6.2, z: 0 },
  old: { az: 0, el: 0.07, d: 48, x: 0, y: 7.4, z: 0 },
  yon: { az: 1.05, el: 0.24, d: 56, x: 2, y: 6.5, z: 0 },
  orqa: { az: 2.75, el: 0.36, d: 60, x: 0, y: 6, z: 0 },
  kirish: { az: 0.1, el: 0.0, d: 12.4, x: 0, y: 3.3, z: 8 },
  kocha: { az: 0.42, el: -0.1, d: 41, x: 0, y: 7.6, z: 2 },
  bogcha: { az: 0.2, el: 0.36, d: 50, x: -47, y: 2.6, z: 0 },
  bog: { az: 0.1, el: 0.13, d: 76, x: 0, y: 6.5, z: 8 },
};
const LIM = { d0: 14, d1: 150, e0: -0.12, e1: 1.25 };
const clamp = THREE.MathUtils.clamp, ss = THREE.MathUtils.smoothstep, UP = new THREE.Vector3(0, 1, 0);
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const quat = (yaw: number, pitch: number) => new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, yaw, 0, 'YXZ'));
const lookQuat = (p: THREE.Vector3, t: THREE.Vector3) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(p, t, UP));

export function CameraRig({ world, label }: { world: World; label: React.RefObject<HTMLDivElement | null> }) {
  const { camera, gl, size } = useThree(), cam = camera as THREE.PerspectiveCamera;
  const st = useRef({
    o: { ...PRESETS.umumiy }, g: { ...PRESETS.umumiy }, idle: 0, vaz: 0,
    p: new THREE.Vector3(), yaw: 0, pitch: 0, gy: 0, gp: 0, vel: new THREE.Vector2(), keys: new Set<string>(), walk: false, bob: 0,
    home: null as Orbit | null, tw: null as gsap.core.Tween | null, wheelAt: 0,
  }).current;
  const portrait = size.width / size.height < 0.9;
  const fovOut = portrait ? 56 : 38, fovIn = portrait ? 74 : 62;

  useEffect(() => {
    const el = gl.domElement.parentElement!.closest<HTMLElement>('.c3d')!;
    const orbitPos = (o: Orbit, v = new THREE.Vector3()) => {
      const c = Math.cos(o.el); v.set(o.x + Math.sin(o.az) * c * o.d, o.y + Math.sin(o.el) * o.d, o.z + Math.cos(o.az) * c * o.d);
      return safe(v);
    };
    let ask = 0;
    const quality = () => { cam.updateProjectionMatrix(); };
    const flyOrbit = (t: Orbit, dur = 1.8) => {
      st.tw?.kill(); const a = { ...st.o }; a.az = wrap(a.az); const daz = wrap(t.az - a.az), k = { t: 0 }; st.idle = -4;
      st.tw = gsap.to(k, { t: 1, duration: reduced ? 0.01 : dur, ease: 'power2.inOut', onUpdate: () => {
        const q = k.t; st.o = { az: a.az + daz * q, el: a.el + (t.el - a.el) * q, d: a.d + (t.d - a.d) * q, x: a.x + (t.x - a.x) * q, y: a.y + (t.y - a.y) * q, z: a.z + (t.z - a.z) * q }; st.g = { ...st.o };
      } });
    };
    const scaled = (p: Preset): Orbit => ({ ...PRESETS[p], d: PRESETS[p].d * (portrait ? 1.18 : 1) });
    if (portrait) { st.o = scaled('umumiy'); st.g = { ...st.o }; }

    const solidRoom = (w: Win) => { const [nx, nz] = NORMAL[w.side], [x, , z] = winPos(w); return roomAt(w.floor, x - nx * 0.9, z - nz * 0.9); };
    /** Deraza tabaqasining o'rtasi — romga tegmay o'tadigan nuqta. */
    const gate = (w: Win, out: number) => { const [x, , z] = winPos(w, out), q = w.w / 4, [nx] = NORMAL[w.side]; return new THREE.Vector3(nx ? x : x + q, floorY(w.floor) + w.y + w.h * 0.42, nx ? z + q : z); };
    const show = (f: number) => world.floors.forEach((d, i) => { d.group.visible = i === f - 1; });
    const fly = (pts: THREE.Vector3[], q0: THREE.Quaternion, mid: (p: THREE.Vector3) => THREE.Quaternion, q1: THREE.Quaternion, o: { dur: number; f0: number; f1: number; out: boolean; done: () => void; tick?: (t: number) => void }) => {
      const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal'); c.arcLengthDivisions = 400;
      const k = { t: 0 }, q = new THREE.Quaternion(); st.tw?.kill();
      st.tw = gsap.to(k, { t: 1, duration: reduced ? 0.05 : o.dur, ease: 'none', onUpdate: () => {
        // chiqish — kirishning aynan teskarisi
        const t = o.out ? 1 - k.t : k.t, e = t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) ** 2, s = 1 - Math.pow(1 - e, 2.1), u = o.out ? 1 - s : s;
        c.getPointAt(clamp(u, 0, 1), cam.position);
        const m = mid(cam.position);
        const a = o.out ? q1 : q0, b = o.out ? q0 : q1; // a — tashqi, b — ichki yo'nalish
        q.copy(a).slerp(m, ss(t, 0, 0.42)).slerp(b, ss(t, 0.62, 1)); cam.quaternion.copy(q);
        cam.fov = THREE.MathUtils.lerp(o.out ? o.f1 : o.f0, o.out ? o.f0 : o.f1, ss(t, 0.1, 0.95)); quality(); o.tick?.(t);
      }, onComplete: o.done });
    };
    const inwardLook = (w: Win) => { const t = gate(w, 0), [nx, nz] = NORMAL[w.side]; t.x -= nx * 7; t.z -= nz * 7; t.y = floorY(w.floor) + 1.45; return (p: THREE.Vector3) => lookQuat(p, t); };
    const pick = (floor: number, roomId?: string) => {
      const dir = cam.position.clone().setY(0).normalize();
      const all = WINDOWS.filter((w) => w.floor === floor && w.kind === 'win');
      const mine = roomId ? all.filter((w) => solidRoom(w)?.id === roomId) : [];
      const list = mine.length ? mine : all.filter((w) => isLit(w) && (solidRoom(w) || floor === 1));
      const score = (w: Win) => { const [nx, nz] = NORMAL[w.side], [x, , z] = winPos(w); return (nx * dir.x + nz * dir.z) * 30 - Math.hypot(cam.position.x - x, cam.position.z - z) * 0.6 + (isLit(w) ? 4 : 0) ; };
      return list.sort((a, b) => score(b) - score(a))[0] ?? all[0];
    };

    rig.preset = (p) => { if (S().mode !== 'out') return; S().set({ preset: p }); flyOrbit(scaled(p)); };
    rig.reset = () => rig.preset('umumiy');
    rig.zoom = (k) => { if (S().mode !== 'out') return; st.tw?.kill(); st.idle = -4; st.g.d = clamp(st.g.d * k, LIM.d0, LIM.d1); S().set({ preset: null }); };
    rig.tilt = (d) => { if (S().mode !== 'out') return; st.tw?.kill(); st.idle = -4; st.g.el = clamp(st.g.el + d, LIM.e0, LIM.e1); S().set({ preset: null }); };
    rig.enter = (floor, spot) => {
      if (S().mode === 'in') { const r = ROOMS.find((q) => q.id === spot); if (r && r.floor === S().floor) return rig.goto(r.id); return; }
      if (S().mode !== 'out') return;
      if (!world.floors[floor - 1]) { // qavat ichi hali qurilmagan
        const my = ++ask; S().set({ busy: true, floor });
        world.ensure(floor).then(() => { if (my !== ask) return; S().set({ busy: false }); rig.enter(floor, spot); }, (e) => { console.error(e); if (my === ask) S().set({ busy: false }); });
        return;
      }
      ask++; if (S().busy) S().set({ busy: false });
      const w = pick(floor, spot), room = solidRoom(w), data = room && world.floors[floor - 1].rooms.get(room.id), nav = world.navs[floor - 1];
      st.home = { ...st.o }; show(floor);
      S().set({ mode: 'fly', floor, hover: 0, spot: null, room: null, lights: true, curtain: true, info: false });
      const [nx, nz] = NORMAL[w.side], g0 = gate(w, 0); let x: number, z: number, yaw: number, pitch = -0.08;
      if (data) { [x, z] = nav.nearest(data.spot.x, data.spot.z, (a, b) => roomAt(floor, a, b) === room); yaw = data.spot.yaw; pitch = data.spot.pitch; }
      else { [x, z] = nav.nearest(g0.x - nx * 1.5, g0.z - nz * 1.5); yaw = nz > 0 ? (x > 0 ? 1.2 : -1.2) : Math.atan2(nx, nz) - 0.35; }
      const end = new THREE.Vector3(x, floorY(floor) + B.EYE, z), n = new THREE.Vector3(nx, 0, nz);
      const far = g0.clone().addScaledVector(n, nz > 0 ? 9 : 6.5); far.y += nz > 0 ? 0.6 : 2.8;
      fly([cam.position.clone(), far, g0.clone().addScaledVector(n, 2), g0.clone().addScaledVector(n, 0.4), g0.clone().addScaledVector(n, -0.5), end], cam.quaternion.clone(), inwardLook(w), quat(yaw, pitch), {
        dur: 2.9, f0: cam.fov, f1: fovIn, out: false, tick: (t) => { U.open[floor - 1].value = ss(t, 0.12, 0.42); },
        done: () => { st.p.copy(end); st.yaw = st.gy = yaw; st.pitch = st.gp = pitch; if (S().mode === 'fly') S().set({ mode: 'in', spot: room?.id ?? 'hall', room: room?.id ?? null }); if (spot && spot !== room?.id) rig.goto(spot); },
      });
    };
    rig.exit = () => {
      if (S().mode !== 'in') return;
      const floor = S().floor, nav = world.navs[floor - 1], cur = roomAt(floor, st.p.x, st.p.z);
      const cand = WINDOWS.filter((w) => w.floor === floor && w.kind === 'win');
      const same = cand.filter((w) => cur && solidRoom(w)?.id === cur.id), pool = same.length ? same : cand;
      let best: { w: Win; path: [number, number][]; l: number } | null = null;
      pool.map((w) => ({ w, d: Math.hypot(winPos(w)[0] - st.p.x, winPos(w)[2] - st.p.z) - (isLit(w) ? 1.5 : 0) })).sort((a, b) => a.d - b.d).slice(0, 4).forEach(({ w }) => {
        const [nx, nz] = NORMAL[w.side], g = gate(w, 0), r = solidRoom(w), [x, z] = nav.nearest(g.x - nx * 1.3, g.z - nz * 1.3, (a, b) => roomAt(floor, a, b) === r), path = nav.path([st.p.x, st.p.z], [x, z]);
        if (!path) return; const l = len(path); if (!best || l < best.l) best = { w, path, l };
      });
      if (!best) return;
      const { w, path, l } = best as { w: Win; path: [number, number][]; l: number }, [nx, nz] = NORMAL[w.side], n = new THREE.Vector3(nx, 0, nz), g0 = gate(w, 0);
      S().set({ mode: 'fly', spot: null, room: null, curtain: true, info: false });
      const leave = () => {
        const o: Orbit = st.home ?? scaled('umumiy'), side = Math.atan2(nx, nz); if (Math.abs(wrap(o.az - side)) > 1.1) o.az = side + (Math.sign(wrap(o.az - side)) || 1) * 0.55;
        o.d = Math.max(o.d, 34); st.o = { ...o }; st.g = { ...o };
        const to = orbitPos(o), qOut = lookQuat(to, new THREE.Vector3(o.x, o.y, o.z)), far = g0.clone().addScaledVector(n, nz > 0 ? 9 : 6.5); far.y += nz > 0 ? 0.6 : 2.8;
        fly([cam.position.clone(), g0.clone().addScaledVector(n, -0.5), g0.clone().addScaledVector(n, 0.4), g0.clone().addScaledVector(n, 2), far, to], cam.quaternion.clone(), inwardLook(w), qOut, {
          dur: 2.9, f0: cam.fov, f1: fovOut, out: true, tick: (t) => { U.open[floor - 1].value = ss(t, 0.12, 0.42); },
          done: () => { S().set({ mode: 'out', preset: null, tv: false }); st.idle = -3; world.floors.forEach((d) => { d.group.visible = false; }); },
        });
      };
      if (l > 1.2) walk(path, Math.atan2(nx, nz), -0.03, leave, 5); else leave();
    };
    const len = (p: [number, number][]) => p.reduce((s, q, i) => (i ? s + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0), 0);
    /** Topilgan yo'l bo'ylab yurish: burchaklar biroz yumaloqlanadi, oxirida kerakli tomonga buriladi. */
    const walk = (path: [number, number][], yaw: number, pitch: number, done?: () => void, speed = 3.4) => {
      const pts: THREE.Vector2[] = []; const P = path.map((p) => new THREE.Vector2(...p)); P[0].set(st.p.x, st.p.z);
      P.forEach((p, i) => { if (!i || i === P.length - 1) { pts.push(p); return; } const a = P[i - 1], b = P[i + 1], r = Math.min(0.32, p.distanceTo(a) / 2, p.distanceTo(b) / 2), s = p.clone().add(a.clone().sub(p).setLength(r)), e = p.clone().add(b.clone().sub(p).setLength(r)); for (let k = 0; k <= 6; k++) { const t = k / 6; pts.push(s.clone().multiplyScalar((1 - t) ** 2).add(p.clone().multiplyScalar(2 * t * (1 - t))).add(e.clone().multiplyScalar(t * t))); } });
      const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + pts[i].distanceTo(pts[i - 1])); const L = cum[cum.length - 1];
      const at = (d: number) => { d = clamp(d, 0, L); let i = 1; while (i < pts.length - 1 && cum[i] < d) i++; const s = (d - cum[i - 1]) / Math.max(1e-5, cum[i] - cum[i - 1]); return pts[i - 1].clone().lerp(pts[i], clamp(s, 0, 1)); };
      const k = { t: 0 }, y0 = st.yaw, p0 = st.pitch; let cy = y0, last = 0; st.tw?.kill(); st.walk = true;
      const dur = reduced ? 0.05 : clamp(L / speed, 1.3, 5.5);
      st.tw = gsap.to(k, { t: 1, duration: dur, ease: 'sine.inOut', onUpdate: () => {
        const d = k.t * L, q = at(d), a = at(d + 1.1), now = st.tw?.time() ?? 0, dt = Math.max(0, now - last); last = now; st.p.x = q.x; st.p.z = q.y;
        const head = L > 1.6 && a.distanceTo(q) > 0.2 ? Math.atan2(-(a.x - q.x), -(a.y - q.y)) : yaw, f = ss(k.t, L > 1.6 ? 0.68 : 0, 1);
        const want = head + wrap(yaw - head) * f; cy += wrap(want - cy) * (1 - Math.exp(-dt * 5)); if (k.t > 0.9) cy += wrap(yaw - cy) * ss(k.t, 0.9, 1);
        st.yaw = st.gy = cy; st.pitch = st.gp = p0 + (pitch - p0) * k.t;
      }, onComplete: () => { st.walk = false; st.yaw = st.gy = yaw; st.pitch = st.gp = pitch; done?.(); } });
    };
    rig.goto = (spot) => {
      if (S().mode !== 'in') return; const floor = S().floor, fd = world.floors[floor - 1], nav = world.navs[floor - 1];
      let x: number, z: number, yaw: number, pitch: number, inside: ReturnType<typeof roomAt> | undefined;
      if (spot === 'deraza') {
        const cur = roomAt(floor, st.p.x, st.p.z), all = WINDOWS.filter((w) => w.floor === floor && w.kind === 'win');
        let l = all.filter((w) => cur && solidRoom(w)?.id === cur.id); if (!l.length) l = all;
        const sc = (w: Win) => Math.hypot(winPos(w)[0] - st.p.x, winPos(w)[2] - st.p.z) - (w.side === 's' ? 5 : 0), w = l.sort((a, b) => sc(a) - sc(b))[0], [nx, nz] = NORMAL[w.side], g = gate(w, 0);
        inside = solidRoom(w); const at = nav.nearest(g.x - nx * 0.75, g.z - nz * 0.75, (a, b) => roomAt(floor, a, b) === inside); [x, z] = at;
        const [wx, , wz] = winPos(w); yaw = Math.atan2(-(wx + nx * 1.5 - x), -(wz + nz * 1.5 - z)); pitch = -0.1; S().set({ curtain: true });
      } else {
        const s = spot === 'hall' ? fd.hall.spot : spot === 'zina' ? fd.stair : fd.rooms.get(spot)?.spot; if (!s) return; ({ x, z, yaw, pitch } = s);
        if (spot === 'zina') [x, z] = nav.nearest(x, z); else if (spot !== 'hall') { const r = fd.rooms.get(spot)!.room; [x, z] = nav.nearest(x, z, (a, b) => roomAt(floor, a, b) === r); }
      }
      const path = nav.path([st.p.x, st.p.z], [x, z]); if (!path) return;
      S().set({ spot, info: false }); walk(path, yaw, pitch);
    };
    rig.drag = (dx, dy) => {
      if (S().mode === 'out') { st.tw?.kill(); st.idle = -3; st.g.az -= dx * 0.0052; st.g.el = clamp(st.g.el + dy * 0.0038, LIM.e0, LIM.e1); if (S().preset) S().set({ preset: null }); }
      else if (S().mode === 'in') { if (st.walk) { st.tw?.kill(); st.walk = false; } st.gy += dx * 0.0042; st.gp = clamp(st.gp + dy * 0.0034, -1.2, 1.2); }
    };

    const onWheel = (e: WheelEvent) => {
      if (S().mode !== 'out') return;
      const k = Math.exp(clamp(e.deltaY, -120, 120) * 0.0011), next = clamp(st.g.d * k, LIM.d0, LIM.d1);
      // chegaraga yetganda sahifa odatdagidek aylansin
      if (Math.abs(next - st.g.d) < 0.01 && performance.now() - st.wheelAt > 350) return;
      if (Math.abs(next - st.g.d) >= 0.01) st.wheelAt = performance.now();
      e.preventDefault(); rig.zoom(k);
    };
    const KEYS = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
    const typing = (t: EventTarget | null) => t instanceof HTMLElement && /INPUT|TEXTAREA|SELECT/.test(t.tagName);
    const kd = (e: KeyboardEvent) => {
      if (!S().visible || S().mode !== 'in' || typing(e.target) || e.ctrlKey || e.metaKey || e.altKey) return;
      const own = el.contains(document.activeElement) || el.matches(':hover') || !!document.fullscreenElement;
      if (!own) return; if (e.code === 'Escape' && !document.fullscreenElement) return rig.exit();
      if (KEYS.includes(e.code)) { e.preventDefault(); if (st.walk) { st.tw?.kill(); st.walk = false; } st.keys.add(e.code); if (S().spot && S().spot === 'deraza') S().set({ spot: null }); }
    };
    const ku = (e: KeyboardEvent) => st.keys.delete(e.code), blur = () => st.keys.clear();
    gl.domElement.addEventListener('wheel', onWheel, { passive: false });
    addEventListener('keydown', kd); addEventListener('keyup', ku); addEventListener('blur', blur);
    return () => { gl.domElement.removeEventListener('wheel', onWheel); removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('blur', blur); st.tw?.kill(); };
  }, [world, gl, cam, st, portrait, fovIn, fovOut]);

  const v = useRef(new THREE.Vector3()).current;
  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05), s = S();
    if (s.mode === 'out') {
      const { o, g } = st, k = 1 - Math.exp(-dt * 6.5);
      if (!st.tw?.isActive()) {
        st.idle += dt; if (st.idle > 0 && !reduced && !s.hover) g.az += dt * 0.035 * Math.min(1, st.idle);
        o.az += (g.az - o.az) * k; o.el += (g.el - o.el) * k; o.d += (g.d - o.d) * k;
        // yaqinlashganda nishon balandligi binoda qoladi
        o.x += (g.x - o.x) * k; o.y += (g.y - o.y) * k; o.z += (g.z - o.z) * k;
      }
      const c = Math.cos(o.el);
      cam.position.set(o.x + Math.sin(o.az) * c * o.d, o.y + Math.sin(o.el) * o.d, o.z + Math.cos(o.az) * c * o.d); safe(cam.position);
      cam.lookAt(o.x, o.y, o.z); if (Math.abs(cam.fov - fovOut) > 0.01) { cam.fov = fovOut; cam.updateProjectionMatrix(); }
    } else if (s.mode === 'in' || st.walk) {
      const K = st.keys, f = (K.has('KeyW') || K.has('ArrowUp') ? 1 : 0) - (K.has('KeyS') || K.has('ArrowDown') ? 1 : 0) - rig.joy.y, r = (K.has('KeyD') || K.has('ArrowRight') ? 1 : 0) - (K.has('KeyA') || K.has('ArrowLeft') ? 1 : 0) + rig.joy.x;
      if (st.walk && (rig.joy.x || rig.joy.y) && s.mode === 'in') { st.tw?.kill(); st.walk = false; }
      const m = Math.hypot(f, r) || 1, sp = 2.5 / Math.max(1, m), a = 1 - Math.exp(-dt * 10);
      st.vel.x += (r * sp - st.vel.x) * a; st.vel.y += (f * sp - st.vel.y) * a;
      if (!st.walk && st.vel.length() > 0.01) {
        const sy = Math.sin(st.yaw), cy = Math.cos(st.yaw), dx = (-sy * st.vel.y + cy * st.vel.x) * dt, dz = (-cy * st.vel.y - sy * st.vel.x) * dt;
        [st.p.x, st.p.z] = world.navs[s.floor - 1].slide(st.p.x, st.p.z, dx, dz); st.bob += st.vel.length() * dt * 4.2;
      }
      const k = 1 - Math.exp(-dt * 14); st.yaw += (st.gy - st.yaw) * k; st.pitch += (st.gp - st.pitch) * k;
      cam.position.set(st.p.x, floorY(s.floor) + B.EYE + Math.sin(st.bob) * 0.018, st.p.z); cam.quaternion.setFromEuler(new THREE.Euler(st.pitch, st.yaw, 0, 'YXZ'));
      if (cam.fov !== fovIn) { cam.fov = fovIn; cam.updateProjectionMatrix(); }
      const room = roomAt(s.floor, st.p.x, st.p.z)?.id ?? null; if (s.mode === 'in' && room !== s.room) s.set({ room, ...(st.walk ? {} : { spot: room ?? 'hall' }) });
    }
    // suzuvchi qavat yorlig'i
    const el = label.current, h = s.mode === 'out' ? s.hover : 0;
    if (el) {
      if (h) {
        const hw = B.W / 2, hd = B.D / 2, cx = cam.position.x, cz = cam.position.z, [x, z] = Math.abs(cx) / hw > Math.abs(cz) / hd ? [Math.sign(cx) * (hw + 0.6), clamp(cz * 0.3, -hd, hd)] : [clamp(cx * 0.3, -hw, hw), Math.sign(cz) * (hd + 0.6)];
        v.set(x, floorY(h) + B.H / 2, z).project(cam); el.style.transform = `translate(-50%,-50%) translate(${((v.x + 1) / 2) * size.width}px,${((1 - v.y) / 2) * size.height}px)`; el.style.opacity = '1';
      } else el.style.opacity = '0';
    }
  }, -1);
  const mode = useStore((q) => q.mode);
  useEffect(() => { if (mode !== 'in') st.keys.clear(); }, [mode, st]);
  return null;
}

/** Kamera yer ostiga, maktab yoki qo'shni uylar ichiga kirib ketmasin. */
function safe(p: THREE.Vector3) {
  // old tomonda (ko'cha va bog') pastga tushish mumkin, uylar tomonda tomlardan balandroq
  p.y = Math.max(p.y, 1.7 + 9.8 * ss(-p.z, -24, -9));
  const mx = B.W / 2 + 2.6, mz = B.D / 2 + 2.6, top = 19.8;
  if (Math.abs(p.x) < mx && Math.abs(p.z) < mz && p.y < top) { const dx = mx - Math.abs(p.x), dz = mz - Math.abs(p.z), up = top - p.y; if (up < dx && up < dz) p.y = top; else if (dx < dz) p.x = mx * (Math.sign(p.x) || 1); else p.z = mz * (Math.sign(p.z) || 1); }
  if (Math.abs(p.x) < 4.2 && p.z < 14.8 && p.z > 0 && p.y < 4.8) p.z = 14.8;
  return p;
}
