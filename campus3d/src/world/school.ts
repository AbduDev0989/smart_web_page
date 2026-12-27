import * as THREE from 'three';
import { FontLoader, type FontData } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import { B, WINDOWS, floorY, winPos, type Side, type Win } from '../config';
import { NOISE, SKY } from './glsl';
import { U, X } from './materials';
import { tubeRect } from './site';
import { Builder, metreUV, rng, roundRect, slabGeo } from './util';
import font from './signFont.json';

const HALF = B.W / 2;
/** Devor bo'ylab u o'qi va tashqi normalga mos burilish: lokal +z — tashqariga. */
const YAW: Record<Side, number> = { s: 0, n: Math.PI, e: Math.PI / 2, w: -Math.PI / 2 };
/** Dunyo koordinatasidagi u ni devorning lokal x ga o'tkazadi. */
const localU = (w: Win) => (w.side === 's' || w.side === 'w' ? w.u : -w.u);

function holePath(w: Win, grow = 0) {
  const p = new THREE.Path(), x = localU(w), a = w.w / 2 + grow, y0 = w.y - grow, y1 = w.y + w.h + (w.arch ? 0 : grow);
  p.moveTo(x - a, y0); p.lineTo(x + a, y0); p.lineTo(x + a, y1);
  if (w.arch) p.absarc(x, y1, a, 0, Math.PI, false); else p.lineTo(x - a, y1);
  p.lineTo(x - a, y0);
  return p;
}
/** Derazalar uchun haqiqiy o'yiqli devor bo'lagi. */
export function wallGeo(side: Side, floor: number, width: number, depth: number, grow = 0) {
  const s = new THREE.Shape([[-width / 2, 0], [width / 2, 0], [width / 2, B.H], [-width / 2, B.H]].map((p) => new THREE.Vector2(p[0], p[1])));
  WINDOWS.filter((w) => w.floor === floor && w.side === side).forEach((w) => s.holes.push(holePath(w, grow)));
  return metreUV(new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 14 }));
}

export function buildSchool() {
  const g = new THREE.Group(), b = new Builder(), glow = new Builder();
  const SIDES: Side[] = ['s', 'n', 'e', 'w'];

  b.add(slabGeo(roundRect(B.W + 0.8, B.W + 0.8, 0.5), B.BASE - 0.02, 0.02), X.step, 0, 0, 0);
  for (let f = 1; f <= B.FLOORS; f++) {
    const y = floorY(f), skin = f === 1 ? X.ground : X.panel;
    b.box(B.W - 0.2, 0.3, B.W - 0.2, X.dark, 0, y - 0.3, 0, 0);
    SIDES.forEach((side) => b.at(0, y, 0, YAW[side], () => {
      b.add(wallGeo(side, f, B.W + 0.2, 0.2), skin, 0, 0, HALF - 0.1);
      const front = side === 's', H = B.H;
      // burchak va oraliq oq pilyastrlar
      [-HALF, HALF].forEach((x) => b.box(0.95, H, 0.34, X.pilaster, x + (x < 0 ? 0.3 : -0.3), 0, HALF + 0.16, 0.02));
      if (front && f > 1) [-5.3, -2.1, 2.1, 5.3].forEach((x) => b.box(Math.abs(x) < 3 ? 0.42 : 0.6, H, 0.3, X.pilaster, x, 0, HALF + 0.16, 0.02));
      if (side === 'n') [-5.3, 0, 5.4].forEach((x) => b.box(0.6, H, 0.26, X.pilaster, x, 0, HALF + 0.14, 0.02));
      if (side === 'e' || side === 'w') { // yon fasad markazida yog'och reykalar
        b.box(3.5, H, 0.06, X.slatBack, 0.5 * (side === 'w' ? -1 : 1), 0, HALF + 0.11, 0);
        for (let i = 0; i < 17; i++) b.box(0.12, H, 0.12, X.slat, 0.5 * (side === 'w' ? -1 : 1) - 1.65 + i * 0.206, 0, HALF + 0.17, 0.01);
        [-1.95, 1.95].forEach((x) => b.box(0.32, H, 0.3, X.pilaster, x + 0.5 * (side === 'w' ? -1 : 1), 0, HALF + 0.14, 0.02));
      }
      // markaziy yog'och panel (suratdagi kabi)
      if (front && f > 1) {
        const w = WINDOWS.find((q) => q.floor === f && q.side === 's' && q.u === 0)!;
        const y1 = w.y + w.h + (w.arch ? w.w / 2 : 0);
        for (let i = 0; i < 19; i++) {
          const x = -1.8 + i * 0.2; if (Math.abs(x) > 1.86) continue;
          if (Math.abs(x) < w.w / 2 + 0.2) { if (w.y > 0.45) b.box(0.13, w.y - 0.14, 0.12, X.slat, x, 0, HALF + 0.18, 0.01); b.box(0.13, H - y1 - 0.14, 0.12, X.slat, x, y1 + 0.14, HALF + 0.18, 0.01); }
          else b.box(0.13, H, 0.12, X.slat, x, 0, HALF + 0.18, 0.01);
        }
        const a = w.w / 2 + 0.09;
        [[-a, 0.18, w.y - 0.09, y1 - w.y + 0.18], [a, 0.18, w.y - 0.09, y1 - w.y + 0.18]].forEach(([x, bw, by, bh]) => b.box(bw, bh, 0.42, X.dark, x, by, HALF + 0.16, 0.01));
        b.box(w.w + 0.36, 0.18, 0.42, X.dark, 0, w.y - 0.18, HALF + 0.16, 0.01); b.box(w.w + 0.36, 0.18, 0.42, X.dark, 0, y1, HALF + 0.16, 0.01);
      }
      // deraza romlari
      WINDOWS.filter((w) => w.floor === f && w.side === side).forEach((w) => {
        const x = localU(w), z = HALF, t = 0.055, top = w.h + (w.arch ? w.w / 2 : 0);
        const fr = w.kind === 'win' ? X.frame : X.dark;
        if (w.kind !== 'door') { b.box(w.w + 0.22, 0.07, 0.3, fr, x, w.y - 0.07, z + 0.1, 0.01); }
        b.box(t, w.h, 0.1, fr, x - w.w / 2 + t / 2, w.y, z, 0); b.box(t, w.h, 0.1, fr, x + w.w / 2 - t / 2, w.y, z, 0);
        b.box(w.w, t, 0.1, fr, x, w.y, z, 0); b.box(w.w, t, 0.1, fr, x, w.y + w.h - (w.arch ? t / 2 : t), z, 0);
        if (w.kind === 'win') {
          b.box(0.045, top - 0.03, 0.07, fr, x, w.y, z, 0); if (!w.arch) b.box(w.w, 0.045, 0.07, fr, x, w.y + w.h * 0.68, z, 0);
          if (w.arch) { const ring = new THREE.RingGeometry(w.w / 2 - t, w.w / 2 + 0.07, 18, 1, 0, Math.PI); b.add(ring, fr, x, w.y + w.h, z + 0.11); const r2 = ring.clone(); r2.rotateY(Math.PI); b.add(r2, fr, x, w.y + w.h, z - 0.11); }
        } else { const n = w.kind === 'door' ? 4 : 2; for (let i = 1; i < n; i++) b.box(0.05, w.h, 0.08, fr, x - w.w / 2 + (i * w.w) / n, w.y, z, 0); if (w.kind === 'door') { b.box(w.w, 0.05, 0.08, fr, x, 2.1, z, 0); [-0.09, 0.09].forEach((q) => b.box(0.03, 0.7, 0.05, X.bronzePlain, x + q, 0.8, z + 0.09, 0)); } }
      });
    }));
    // karniz va LED chiziq
    const ly = y + B.H - 0.16;
    b.add(slabGeo(ringShape(B.W + 1.0, 0.55, 0.62), 0.13, 0.015), X.dark, 0, ly - 0.05, 0);
    glow.add(tubeRect(B.W + 1.05, B.W + 1.05, 0.57, 0.032), X.led(f), 0, ly + 0.03, 0);
    if (f === 1 || f === B.FLOORS - 1) glow.add(tubeRect(B.W + 1.03, B.W + 1.03, 0.56, 0.017), X.split, 0, ly - 0.085, 0);
  }

  /* kirish: ayvon, zinapoya, fasad markazini o'rab turgan yorug' kontur */
  const z = HALF;
  b.box(6.4, 0.32, 3, X.dark, 0, floorY(1) + 2.72, z + 1.5, 0.04); glow.box(5.6, 0.03, 2.2, X.warm, 0, floorY(1) + 2.69, z + 1.5, 0);
  [-2.95, 2.95].forEach((x) => { b.box(0.3, 2.72, 0.3, X.dark, x, floorY(1), z + 2.7, 0.03); glow.box(0.02, 2.5, 0.32, X.strip, x * 0.945, floorY(1) + 0.1, z + 2.7, 0); });
  glow.box(6.42, 0.03, 0.03, X.strip, 0, floorY(1) + 2.8, z + 3.01, 0);
  b.box(6.6, 0.2, 3.4, X.step, 0, 0.2, z + 1.7, 0.02); for (let i = 0; i < 2; i++) { b.box(6.6 + i * 0.7, 0.1, 0.36, X.step, 0, 0.2 - i * 0.1 + 0.1 * (1 - i), z + 3.55 + i * 0.32, 0.01); }
  const top = floorY(4) + B.H - 0.3, y2 = floorY(2);
  // pastga qarab silliq kengayadigan yorug' kontur
  [-1, 1].forEach((s) => {
    const c = new THREE.CatmullRomCurve3([[2.36, top], [2.36, y2 + 5], [2.36, y2 + 1.5], [2.44, y2 + 0.62], [2.8, y2 + 0.24], [3.6, y2 + 0.08], [5, y2 + 0.04]].map(([x, y]) => new THREE.Vector3(s * x, y, z + 0.34)));
    glow.add(new THREE.TubeGeometry(c, 40, 0.026, 6), X.strip);
  });

  /* tom: parapet, quyosh panellari, konditsionerlar, yozuv */
  const ry = floorY(B.FLOORS) + B.H;
  b.add(slabGeo(roundRect(B.W + 0.9, B.W + 0.9, 0.5), 0.22, 0.02), X.roof, 0, ry - 0.02, 0);
  b.add(slabGeo(ringShape(B.W + 1.0, 0.55, 0.4), 0.62, 0.02), X.pilaster, 0, ry + 0.1, 0);
  for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) { b.box(3.4, 0.05, 1.55, X.solar, -6.2 + i * 3.7, ry + 0.75, -7 + k * 2.5, 0, [0.42, 0, 0]); b.box(0.06, 0.85, 0.06, X.metal, -7.6 + i * 3.7, ry + 0.2, -7.55 + k * 2.5, 0); b.box(0.06, 0.85, 0.06, X.metal, -4.8 + i * 3.7, ry + 0.2, -7.55 + k * 2.5, 0); }
  [[6.6, 3.2], [3.8, 3.2], [6.6, 0.6]].forEach(([x, q]) => { b.box(1.9, 1.15, 1.3, X.hvac, x, ry + 0.35, q, 0.06); b.cyl(0.46, 0.46, 0.1, X.metal, x - 0.45, ry + 1.5, q); b.cyl(0.46, 0.46, 0.1, X.metal, x + 0.45, ry + 1.5, q); for (let i = 0; i < 6; i++) b.box(1.7, 0.04, 0.03, X.metal, x, ry + 0.5 + i * 0.14, q + 0.66, 0); });
  b.box(3.6, 2.1, 3, X.panel, -6.4, ry + 0.1, 4, 0.04); b.box(0.9, 1.8, 0.05, X.dark, -5.6, ry + 0.2, 5.52, 0.02); glow.box(3.62, 0.03, 0.03, X.warm, -6.4, ry + 2.14, 5.52, 0);

  const f = new FontLoader().parse(font as unknown as FontData);
  const sign = new TextGeometry(B.sign, { font: f, size: 1.28, depth: 0.2, curveSegments: 5, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.02, bevelSegments: 1 });
  sign.computeBoundingBox();
  const sw = sign.boundingBox!.max.x - sign.boundingBox!.min.x; sign.translate(-sw / 2, 0, 0);
  const sm = new THREE.Mesh(sign, [X.sign, X.signSide]); sm.position.set(0, ry + 0.98, HALF + 0.18); g.add(sm);
  [0.86, 1.6].forEach((q) => b.box(sw + 0.4, 0.06, 0.06, X.metal, 0, ry + q, HALF + 0.1, 0));
  for (let i = 0; i <= 8; i++) { const x = -sw / 2 + (i * sw) / 8; b.box(0.06, 1.7, 0.06, X.metal, x, ry + 0.4, HALF + 0.06, 0); b.box(0.05, 0.05, 1.5, X.metal, x, ry + 0.75, HALF - 0.65, 0, [-0.6, 0, 0]); }

  g.add(b.build(), glow.build({ cast: false, receive: false }));
  const bands = buildBands(); const glass = buildGlass();
  g.add(glass, bands.group);
  return { group: g, setHover: bands.set };
}
function ringShape(w: number, r: number, t: number) {
  const s = roundRect(w, w, r); s.holes.push(new THREE.Path(roundRect(w - t * 2, w - t * 2, 0.05).getPoints(4))); return s;
}

/* ---------- oynalar: tashqaridan qaraganda ichida "xona" bor (interior mapping) ---------- */
/** Uchish uchun har doim yoritilgan derazalar. */
export const isLit = (() => {
  const r = rng(419), lit = new Set<Win>();
  WINDOWS.forEach((w) => { if (r() < B.LIT_RATIO || w.kind !== 'win') lit.add(w); });
  // har bir tomonda har qavatda kamida bitta yoritilgan deraza bo'lsin
  for (let f = 1; f <= B.FLOORS; f++) (['n', 's', 'e', 'w'] as Side[]).forEach((s) => { const l = WINDOWS.filter((w) => w.floor === f && w.side === s && w.kind === 'win'); if (!l.some((w) => lit.has(w))) lit.add(l[(f * 3) % l.length]); });
  return (w: Win) => lit.has(w);
})();

function buildGlass() {
  const g = new THREE.Group(), r = rng(66);
  for (let f = 1; f <= B.FLOORS; f++) {
    const list = WINDOWS.filter((w) => w.floor === f), geos = new THREE.PlaneGeometry(1, 1);
    const size = new Float32Array(list.length * 2), meta = new Float32Array(list.length * 4);
    const m = new THREE.InstancedMesh(geos, glassMat(f), list.length);
    list.forEach((w, i) => {
      const hh = w.h + (w.arch ? w.w / 2 : 0), [x, , z] = winPos(w, -0.02);
      size.set([w.w, hh], i * 2); meta.set([isLit(w) ? 0.6 + r() * 0.5 : 0, r() * 100, w.kind === 'win' ? 0 : 1, w.arch ? 1 : 0], i * 4);
      m.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(x, floorY(f) + w.y + hh / 2, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), YAW[w.side]), new THREE.Vector3(w.w, hh, 1)));
    });
    geos.setAttribute('aS', new THREE.InstancedBufferAttribute(size, 2)); geos.setAttribute('aM', new THREE.InstancedBufferAttribute(meta, 4));
    m.frustumCulled = false; m.renderOrder = 6; g.add(m);
  }
  return g;
}
function glassMat(f: number) {
  return new THREE.ShaderMaterial({
    transparent: true, side: THREE.DoubleSide, uniforms: { uOpen: U.open[f - 1], uT: U.time },
    vertexShader: `attribute vec2 aS;attribute vec4 aM;varying vec2 vP,vS;varying vec4 vM;varying vec3 vL,vW,vN;
      void main(){vP=(uv)*aS;vS=aS;vM=aM;vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);vW=w.xyz;
        vec3 X=normalize((instanceMatrix*vec4(1.,0.,0.,0.)).xyz),Z=normalize((instanceMatrix*vec4(0.,0.,1.,0.)).xyz);vN=Z;
        vec3 d=w.xyz-cameraPosition;vL=vec3(dot(d,X),d.y,dot(d,Z));gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `uniform float uOpen,uT;varying vec2 vP,vS;varying vec4 vM;varying vec3 vL,vW,vN;${NOISE}${SKY}
      void main(){
        vec3 V=normalize(vW-cameraPosition);bool inside=dot(V,vN)>0.;vec3 N=inside?-vN:vN;
        vec3 R=reflect(V,N);float fr=.05+.95*pow(1.-abs(dot(V,vN)),5.);
        if(inside){gl_FragColor=vec4(skyCol(vec3(R.x,abs(R.y),R.z))*.1,.05+fr*.12);}
        else{
        float seed=vM.y,wide=vM.z;
        // xona qutisi: eni 4.2, bo'yi 2.9, chuqurligi 4.5 m
        vec3 d=normalize(vL);d.z=min(d.z,-.02);
        vec3 lo=vec3(-1.4-h11(seed)*1.2,-.9,-4.5),hi=vec3(lo.x+4.4,2.0,0.);if(wide>.5){lo=vec3(-2.2,-.4,-6.);hi=vec3(vS.x+2.2,2.6,0.);}
        vec3 o=vec3(vP,0.);vec3 t3=(mix(lo,hi,step(0.,d))-o)/d;float t=min(min(t3.x,t3.y),t3.z);vec3 p=o+d*t;
        vec3 q=(p-lo)/(hi-lo);vec3 c;vec3 tint=mix(vec3(.80,.66,.50),vec3(.62,.70,.74),step(.72,h11(seed+3.)));
        if(t==t3.y){c=d.y<0.?vec3(.32,.19,.10)*(.8+.3*step(.5,fract(p.x*3.))):vec3(.86,.78,.66)+vec3(2.2,1.7,1.1)*smoothstep(.10,.04,abs(q.x-.5))*smoothstep(.1,.2,q.z)*smoothstep(.95,.85,q.z);}
        else if(t==t3.z){c=tint;vec2 b=abs(q.xy-vec2(.5,.56))-vec2(.27,.17);float s=max(b.x,b.y);c=mix(vec3(.05,.10,.16)*2.,c,smoothstep(-.01,.01,s));c+=vec3(1.,.7,.35)*exp(-abs(q.y-.90)*26.)*.9;}
        else{c=tint*.8;vec2 b=abs(vec2(fract(q.z*2.)-.5,q.y-.55))-vec2(.2,.13);c=mix(mix(vec3(.5,.18,.13),vec3(.15,.28,.42),h11(seed+floor(q.z*2.))),c,smoothstep(-.01,.02,max(b.x,b.y)));}
        c*=(.55+.45*smoothstep(0.,.3,q.y))*(.7+.3*q.z);
        // partalar silueti
        float tz=-(1.6+h11(seed+8.)*1.);float tt=(tz-o.z)/d.z;vec3 w=o+d*tt;if(tt<t&&w.y<.02&&w.y>-.9&&w.x>lo.x&&w.x<hi.x){float ds=step(fract(w.x/1.3+seed),.78);c=mix(c,mix(vec3(.20,.12,.07),vec3(.42,.27,.15),step(-.07,w.y)),ds*step(-.12,w.y)+.75*ds*step(.86,abs(fract(w.x/1.3+seed)/.78-.5)*2.)*step(w.y,-.07));}
        vec3 warm=vec3(1.,.70,.40);
        vec3 lit=c*warm*1.55*vM.x;
        vec3 dark=c*vec3(.030,.045,.09)*1.3;
        vec3 room=vM.x>0.?lit:dark;
        // parda: ikki chetda buklamlar
        float cu=wide>.5?0.:.12+.20*h11(seed+5.);float e=min(vP.x,vS.x-vP.x)/vS.x;float fold=.65+.35*sin(vP.x*62.+sin(vP.y*3.));
        room=mix(room,(vM.x>0.?warm*.62*vM.x:vec3(.035,.045,.08))*fold,smoothstep(cu,cu-.02,e)*.82);
        vec3 refl=skyCol(normalize(vec3(R.x,abs(R.y)+.05,R.z)));
        vec3 sheen=refl*(.30+fr*1.4)*(.75+.4*smoothstep(.3,.7,vn(vP*1.2+seed)));
        c=mix(room,refl*.12,uOpen)+sheen*mix(1.,.35,uOpen);
        gl_FragColor=vec4(c,mix(1.,.10,uOpen));}
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}

/* ---------- tanlangan qavat ustidagi oltin tasma ---------- */
function buildBands() {
  const group = new THREE.Group(), k = [0, 0, 0, 0], u = k.map(() => ({ value: 0 })), W = B.W + 1.24;
  u.forEach((uK, i) => {
    const s = roundRect(W, W, 0.6), geo = new THREE.ExtrudeGeometry(s, { depth: B.H, bevelEnabled: false, curveSegments: 8 }); geo.rotateX(Math.PI / 2); geo.translate(0, B.H, 0);
    const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uK, uT: U.time },
      vertexShader: 'varying vec3 vP,vN;void main(){vP=position;vN=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform float uK,uT;varying vec3 vP,vN;void main(){if(abs(vN.y)>.5)discard;float y=vP.y/${B.H.toFixed(2)};
        float e=exp(-y*9.)+exp(-(1.-y)*9.);float a=.12+e*.62;a*=.9+.1*sin(uT*2.6);
        gl_FragColor=vec4(vec3(1.,.60,.14)*a*uK*1.05,1.);
        #include <colorspace_fragment>
      }`,
    }));
    m.position.y = floorY(i + 1) - 0.1; m.renderOrder = 8; group.add(m);
    const t = new THREE.Mesh(tubeRect(W + 0.02, W + 0.02, 0.62, 0.03), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 2.9, 0.7), transparent: true, opacity: 0 }));
    const t2 = t.clone(); t.position.y = floorY(i + 1) - 0.08; t2.position.y = floorY(i + 1) + B.H - 0.12; group.add(t, t2);
    m.onBeforeRender = () => { (t.material as THREE.MeshBasicMaterial).opacity = uK.value; };
  });
  return {
    group,
    set: (floor: number, dt: number) => u.forEach((q, i) => { q.value += ((floor === i + 1 ? 1 : 0) - q.value) * Math.min(1, dt * 9); group.children.slice(i * 3, i * 3 + 3).forEach((c) => { c.visible = q.value > 0.01; }); }),
  };
}
export { YAW, localU };
