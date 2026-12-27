import * as THREE from 'three';
import { FontLoader, type FontData } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import { B, WELL, WINDOWS, floorY, halfOf, winPos, type Side, type Win } from '../config';
import { NOISE, SKY } from './glsl';
import { LAMP_Y, U, WALL_LAMPS, X } from './materials';
import { tubeRect } from './site';
import { Builder, metreUV, rng } from './util';
import font from './signFont.json';

/** Shu tomondagi devorning uzunligi. */
const spanOf = (s: Side) => (s === 'e' || s === 'w' ? B.D : B.W);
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

/** Bino chetini aylanib chiqadigan karniz. */
const cornice = (b: Builder, m: THREE.Material, o: number, h: number, y: number, t = 0.3) => { b.box(B.W + o * 2, h, t, m, 0, y, B.D / 2 + o - t / 2, 0.015); b.box(B.W + o * 2, h, t, m, 0, y, -B.D / 2 - o + t / 2, 0.015); [-1, 1].forEach((s) => b.box(t, h, B.D + o * 2 - t * 2, m, s * (B.W / 2 + o - t / 2), y, 0, 0.015)); };

export function buildSchool() {
  const g = new THREE.Group(), b = new Builder(), glow = new Builder();
  const SIDES: Side[] = ['s', 'n', 'e', 'w'], Z = B.D / 2;

  /* yerto'la: qora tosh va past derazachalar (suratdagi kabi) */
  b.box(B.W + 0.16, B.BASE, B.D + 0.16, X.plinth, 0, 0, 0, 0.02); cornice(b, X.step, 0.22, 0.07, B.BASE - 0.07, 0.3);
  [-13.3, -10.9, -7.1, -4.6, 4.6, 7.1, 10.9, 13.3].forEach((x) => [Z, -Z].forEach((z) => { const s = Math.sign(z); b.box(1.2, 0.5, 0.08, X.frame, x, 0.36, z + s * 0.08, 0.01); b.box(1.04, 0.36, 0.1, X.dark, x, 0.43, z + s * 0.085, 0); }));

  for (let f = 1; f <= B.FLOORS; f++) {
    const y = floorY(f), skin = f === 1 ? X.ground : X.panel, H = B.H;
    if (f === 4) { const w = B.W / 2 - 0.1, d = B.D / 2 - 0.1; [[-w, w, -d, WELL.z0], [-w, w, WELL.z1, d], [-w, WELL.x0, WELL.z0, WELL.z1], [WELL.x1, w, WELL.z0, WELL.z1]].forEach(([p, q, r, t]) => b.box(q - p, 0.3, t - r, X.dark, (p + q) / 2, y - 0.3, (r + t) / 2, 0)); }
    else b.box(B.W - 0.2, 0.3, B.D - 0.2, X.dark, 0, y - 0.3, 0, 0);
    SIDES.forEach((side) => { const HALF = halfOf(side), span = spanOf(side); b.at(0, y, 0, YAW[side], () => {
      b.add(wallGeo(side, f, span + 0.2, 0.2), skin, 0, 0, HALF - 0.1);
      const front = side === 's';
      if (f === 1) for (let i = 1; i < 8; i++) { // chok deraza va eshik oldida uziladi
        const h = i * 0.43, cut = WINDOWS.filter((w) => w.floor === 1 && w.side === side && h > w.y - 0.06 && h < w.y + w.h + 0.02).map((w) => [localU(w) - w.w / 2, localU(w) + w.w / 2]).sort((p, q) => p[0] - q[0]);
        let a = -span / 2 - 0.12; [...cut, [span / 2 + 0.12, 0]].forEach(([p, q]) => { if (p - a > 0.02) b.box(p - a, 0.025, 0.02, X.dark, (a + p) / 2, h, HALF + 0.1, 0); a = q; });
      } // birinchi qavatdagi gorizontal choklar
      if (front && f > 1) { // fasaddagi oq vertikal tasmalar: chetlarda, oraliqda va yog'och panel yonida
        [[-15.3, 1.6], [15.3, 1.6], [-9, 2.1], [9, 2.1], [-2.95, 0.6], [2.95, 0.6]].forEach(([x, w]) => b.box(w, H, 0.16, X.pilaster, x, 0, HALF + 0.14, 0.01));
        const w = WINDOWS.find((q) => q.floor === f && q.side === 's' && q.u === 0)!, y1 = w.y + w.h + (w.arch ? w.w / 2 : 0), a = w.w / 2 + 0.1;
        for (let i = 0; i < 25; i++) {
          const x = -2.52 + i * 0.21;
          if (Math.abs(x) < a + 0.12) { if (w.y > 0.45) b.box(0.15, w.y - 0.16, 0.1, X.slat, x, 0, HALF + 0.17, 0.01); b.box(0.15, H - y1 - 0.16, 0.1, X.slat, x, y1 + 0.16, HALF + 0.17, 0.01); }
          else b.box(0.15, H, 0.1, X.slat, x, 0, HALF + 0.17, 0.01);
        }
        [-a, a].forEach((x) => b.box(0.2, y1 - w.y + 0.2, 0.36, X.panel, x, w.y - 0.1, HALF + 0.16, 0.01));
        b.box(w.w + 0.4, 0.2, 0.36, X.panel, 0, w.y - 0.2, HALF + 0.16, 0.01); b.box(w.w + 0.4, 0.2, 0.36, X.panel, 0, y1, HALF + 0.16, 0.01);
      }
      if (side === 'n' && f > 1) [-15.6, 0, 15.6].forEach((x) => b.box(0.9, H, 0.14, X.pilaster, x, 0, HALF + 0.13, 0.01));
      if ((side === 'e' || side === 'w') && f > 1) [-7.6, 7.6].forEach((x) => b.box(0.9, H, 0.14, X.pilaster, x, 0, HALF + 0.13, 0.01));
      // deraza romlari: oq plastik, o'rtada tik va yuqorida yotiq bo'linma
      WINDOWS.filter((w) => w.floor === f && w.side === side).forEach((w) => {
        const x = localU(w), z = HALF, t = 0.065, top = w.h + (w.arch ? w.w / 2 : 0), fr = w.kind === 'big' ? X.dark : X.frame;
        if (w.kind !== 'door') b.box(w.w + 0.16, 0.05, 0.26, fr, x, w.y - 0.05, z + 0.1, 0.01);
        b.box(t, w.h, 0.1, fr, x - w.w / 2 + t / 2, w.y, z, 0); b.box(t, w.h, 0.1, fr, x + w.w / 2 - t / 2, w.y, z, 0);
        b.box(w.w, t, 0.1, fr, x, w.y, z, 0); b.box(w.w, t, 0.1, fr, x, w.y + w.h - (w.arch ? t / 2 : t), z, 0);
        if (w.kind === 'win') {
          b.box(0.07, top - 0.03, 0.07, fr, x, w.y, z, 0); if (!w.arch) b.box(w.w, 0.06, 0.07, fr, x, w.y + w.h * 0.68, z, 0);
          if (w.arch) { const ring = new THREE.RingGeometry(w.w / 2 - t, w.w / 2 + 0.05, 18, 1, 0, Math.PI); b.add(ring, fr, x, w.y + w.h, z + 0.11); const r2 = ring.clone(); r2.rotateY(Math.PI); b.add(r2, fr, x, w.y + w.h, z - 0.11); }
        } else { const n = w.kind === 'door' ? 4 : 3; for (let i = 1; i < n; i++) b.box(0.05, w.h, 0.08, fr, x - w.w / 2 + (i * w.w) / n, w.y, z, 0); if (w.kind === 'door') { b.box(w.w, 0.05, 0.08, fr, x, 2.1, z, 0); [-0.09, 0.09].forEach((q) => b.box(0.03, 0.7, 0.05, X.metal, x + q, 0.8, z + 0.09, 0)); } else { b.box(0.5, 0.62, 0.08, X.panel, x, w.y + 0.95, z + 0.02, 0.01); } }
      });
    }); });
    if (f === 1) cornice(b, X.dark, 0.26, 0.14, y + H - 0.12, 0.3);
  }
  // devorni yuqori-pastga yorituvchi chiroqlar
  WALL_LAMPS.forEach((x) => { b.box(0.13, 0.26, 0.14, X.dark, x, LAMP_Y - 0.13, Z + 0.2, 0.01); glow.box(0.09, 0.012, 0.09, X.warm, x, LAMP_Y + 0.135, Z + 0.2, 0); glow.box(0.09, 0.012, 0.09, X.warm, x, LAMP_Y - 0.145, Z + 0.2, 0); });

  /* kirish: qora ayvon, keng granit zinapoya, po'lat tutqichlar */
  const y1 = floorY(1), n = 8, st = 0.34;
  b.box(6.6, 0.55, 3.1, X.dark, 0, y1 + 2.62, Z + 1.55, 0.03); glow.box(5.2, 0.02, 1.6, X.canopy, 0, y1 + 2.605, Z + 1.5, 0);
  [-3.05, 3.05].forEach((x) => b.box(0.16, 2.65, 0.16, X.dark, x, y1, Z + 2.85, 0.02));
  b.box(6.6, B.BASE - 0.02, 3.1, X.step, 0, 0, Z + 1.55, 0.02);
  for (let i = 0; i < n; i++) b.box(6.6, (B.BASE * (n - i)) / (n + 1), st + 0.03, X.step, 0, 0, Z + 3.1 + (i + 0.5) * st, 0.012);
  const run = n * st, sl = Math.atan2(B.BASE, run);
  [-3.2, -1.7, 1.7, 3.2].forEach((x) => { b.box(0.05, 0.05, Math.hypot(run, B.BASE), X.steel, x, B.BASE / 2 + 0.88, Z + 3.1 + run / 2, 0.02, [sl, 0, 0]); for (let i = 0; i < 4; i++) { const k = i / 3; b.box(0.04, 0.92, 0.04, X.steel, x, B.BASE * (1 - k) * 0.95, Z + 3.15 + k * (run - 0.1), 0); } });
  [-3.2, 3.2].forEach((x) => { b.box(0.05, 0.05, 2.9, X.steel, x, y1 + 0.9, Z + 1.55, 0.02); b.box(0.03, 0.03, 2.9, X.steel, x, y1 + 0.5, Z + 1.55, 0); });
  b.box(1.1, 1.3, 0.5, X.fire, -5.4, 0.05, Z + 0.75, 0.03); // qizil o't o'chirish shkafi

  /* tom: ikki nishabli to'q ko'k profnastil, yozuv old nishab ustida */
  const ry = floorY(B.FLOORS) + B.H, RH = 2.3, ov = 0.55, hw = B.W / 2 + 0.35, hd = Z + ov;
  cornice(b, X.pilaster, 0.3, 0.26, ry - 0.24, 0.3); cornice(b, X.dark, 0.42, 0.1, ry, 0.2);
  const ang = Math.atan2(RH, hd), len = Math.hypot(RH, hd);
  [1, -1].forEach((s) => {
    b.box(hw * 2, 0.07, len, X.tin, 0, ry + 0.08 + RH / 2, (s * hd) / 2, 0, [s * ang, 0, 0]);
    for (let i = 0; i <= 64; i++) b.box(0.05, 0.045, len, X.tin, -hw + (i * hw) / 32, ry + 0.13 + RH / 2, (s * hd) / 2, 0, [s * ang, 0, 0]);
  });
  b.box(hw * 2, 0.1, 0.4, X.tin, 0, ry + 0.1 + RH, 0, 0.03);
  [-1, 1].forEach((s) => { const t = new THREE.Shape([[-Z, 0], [Z, 0], [0, RH * (Z / hd)]].map((p) => new THREE.Vector2(p[0], p[1]))); b.add(metreUV(new THREE.ExtrudeGeometry(t, { depth: 0.2, bevelEnabled: false }).rotateY(Math.PI / 2)), X.pilaster, s * (B.W / 2) - 0.1, ry + 0.02, 0); });
  b.box(2.2, 1, 1.2, X.hvac, 13, ry + 0.9, -5, 0.05);

  const f = new FontLoader().parse(font as unknown as FontData);
  const sign = new TextGeometry(B.sign, { font: f, size: 1.05, depth: 0.16, curveSegments: 5, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.02, bevelSegments: 1 });
  sign.computeBoundingBox();
  const sw = sign.boundingBox!.max.x - sign.boundingBox!.min.x; sign.translate(-sw / 2, 0, 0);
  const sz = Z + 0.05, sm = new THREE.Mesh(sign, [X.sign, X.signSide]); sm.position.set(0, ry + 0.62, sz); g.add(sm);
  [0.55, 1.2].forEach((q) => b.box(sw + 0.4, 0.05, 0.05, X.metal, 0, ry + q, sz - 0.06, 0));
  for (let i = 0; i <= 8; i++) { const x = -sw / 2 + (i * sw) / 8; b.box(0.05, 1.4, 0.05, X.metal, x, ry + 0.15, sz - 0.08, 0); }

  g.add(b.build(), glow.build({ cast: false, receive: false }));
  const bands = buildBands(); const glass = buildGlass();
  g.add(glass, bands.group);
  return { group: g, setHover: bands.set };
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
  const group = new THREE.Group(), k = [0, 0, 0, 0], u = k.map(() => ({ value: 0 })), W = B.W + 0.75, D = B.D + 0.75;
  u.forEach((uK, i) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(W, B.H, D).translate(0, B.H / 2, 0), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uK, uT: U.time },
      vertexShader: 'varying vec3 vP,vN;void main(){vP=position;vN=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform float uK,uT;varying vec3 vP,vN;void main(){if(abs(vN.y)>.5)discard;float y=vP.y/${B.H.toFixed(2)};
        float e=exp(-y*9.)+exp(-(1.-y)*9.);float a=.12+e*.62;a*=.9+.1*sin(uT*2.6);
        gl_FragColor=vec4(vec3(1.,.60,.14)*a*uK*1.05,1.);
        #include <colorspace_fragment>
      }`,
    }));
    m.position.y = floorY(i + 1) - 0.1; m.renderOrder = 8; group.add(m);
    const t = new THREE.Mesh(tubeRect(W + 0.02, D + 0.02, 0.1, 0.03), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 2.9, 0.7), transparent: true, opacity: 0 }));
    const t2 = t.clone(); t.position.y = floorY(i + 1) - 0.08; t2.position.y = floorY(i + 1) + B.H - 0.12; group.add(t, t2);
    m.onBeforeRender = () => { (t.material as THREE.MeshBasicMaterial).opacity = uK.value; };
  });
  return {
    group,
    set: (floor: number, dt: number) => u.forEach((q, i) => { q.value += ((floor === i + 1 ? 1 : 0) - q.value) * Math.min(1, dt * 9); group.children.slice(i * 3, i * 3 + 3).forEach((c) => { c.visible = q.value > 0.01; }); }),
  };
}
export { YAW, localU };
