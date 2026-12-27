import * as THREE from 'three';
import { B, COL, floorY } from '../config';
import { canvasTex, rng } from './util';

/** Hamma shaderlar uchun umumiy vaqt va holatlar. */
export const U = {
  time: { value: 0 },
  lights: { value: 1 },       // ichki chiroqlar (0..1)
  tv: { value: 0 },           // doska ekranlari (0..1)
  curtain: { value: 0 },      // parda ochiqligi (0..1)
  open: [0, 1, 2, 3].map(() => ({ value: 0 })), // qavat oynalarining shaffofligi
};

const speckle = (g: CanvasRenderingContext2D, w: number, h: number, n: number, cols: string[], s: number, a: number, r: () => number) => {
  g.globalAlpha = a;
  for (let i = 0; i < n; i++) { g.fillStyle = cols[(r() * cols.length) | 0]; g.fillRect(r() * w, r() * h, s * (0.5 + r()), s * (0.5 + r())); }
  g.globalAlpha = 1;
};
const grain = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, vertical: boolean, dark: string, light: string, n: number, r: () => number) => {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  for (let i = 0; i < n; i++) {
    g.strokeStyle = r() > 0.45 ? dark : light; g.globalAlpha = 0.05 + r() * 0.16; g.lineWidth = 0.6 + r() * 2.2; g.beginPath();
    const o = r() * (vertical ? w : h), k = (r() - 0.5) * 14;
    if (vertical) { g.moveTo(x + o, y); g.bezierCurveTo(x + o + k, y + h * 0.3, x + o - k, y + h * 0.7, x + o, y + h); }
    else { g.moveTo(x, y + o); g.bezierCurveTo(x + w * 0.3, y + o + k, x + w * 0.7, y + o - k, x + w, y + o); }
    g.stroke();
  }
  g.restore(); g.globalAlpha = 1;
};

/** Yog'och taxta pol: 2.4 × 2.4 m. */
const planks = (cols: string[], seed: number) => canvasTex(1024, 1024, (g, w, h) => {
  const r = rng(seed), n = 12, pw = w / n;
  for (let i = 0; i < n; i++) {
    let y = -r() * h * 0.5;
    while (y < h) {
      const l = h * (0.35 + r() * 0.35);
      g.fillStyle = cols[(r() * cols.length) | 0]; g.fillRect(i * pw, y, pw, l);
      grain(g, i * pw, y, pw, l, true, '#2a1206', '#ffe7c4', 26, r);
      g.fillStyle = 'rgba(20,8,2,.55)'; g.fillRect(i * pw, y, pw, 1.6); g.fillRect(i * pw, y, 1.6, l);
      y += l;
    }
  }
}, { repeat: [1 / 2.4, 1 / 2.4] });
const wood = (base: string, dark: string, light: string, seed: number) => canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h); grain(g, 0, 0, w, h, true, dark, light, 210, rng(seed));
}, { repeat: [1 / 1.1, 1 / 1.6] });
const fabric = (seed: number) => canvasTex(256, 256, (g, w, h) => {
  const r = rng(seed); g.fillStyle = '#d8d8d8'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) { const v = 185 + ((x + y) / 4 % 2 ? 34 : 0) + r() * 30; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, y, 3.4, 3.4); }
}, { repeat: [3.2, 3.2] });
const plaster = canvasTex(256, 256, (g, w, h) => { const r = rng(5); g.fillStyle = '#f4f4f4'; g.fillRect(0, 0, w, h); speckle(g, w, h, 6000, ['#fff', '#e6e6e6', '#eeeeee'], 2, 0.3, r); }, { repeat: [0.8, 0.8] });
const stone = (base: string, vein: string, seed: number, tile = 0) => canvasTex(1024, 1024, (g, w, h) => {
  const r = rng(seed); g.fillStyle = base; g.fillRect(0, 0, w, h);
  speckle(g, w, h, 5000, ['#ffffff', vein], 7, 0.07, r);
  for (let i = 0; i < 26; i++) {
    g.strokeStyle = vein; g.globalAlpha = 0.06 + r() * 0.17; g.lineWidth = 0.8 + r() * 3; g.beginPath();
    let x = r() * w, y = r() * h; g.moveTo(x, y);
    for (let k = 0; k < 9; k++) { x += (r() - 0.35) * 130; y += (r() - 0.35) * 130; g.lineTo(x, y); } g.stroke();
  }
  g.globalAlpha = 1;
  if (tile) { g.strokeStyle = 'rgba(40,40,50,.32)'; g.lineWidth = 2.5; const s = w / tile; for (let i = 0; i < tile; i++) { g.strokeRect(i * s, -4, s, h + 8); g.strokeRect(-4, i * s, w + 8, s); } }
}, { repeat: [1 / 2.4, 1 / 2.4] });
const carpet = canvasTex(256, 256, (g, w, h) => { const r = rng(9); g.fillStyle = '#bdbdbd'; g.fillRect(0, 0, w, h); speckle(g, w, h, 9000, ['#fff', '#6f6f6f', '#999'], 2.4, 0.5, r); }, { repeat: [1, 1] });

/* ------------ fasad ------------ */
/** Fasad chiroqlari: devorni yuqoriga va pastga yoritadi (kechki suratdagi kabi). */
export const WALL_LAMPS = [-12.1, -5.85, 5.85, 12.1], LAMP_Y = floorY(4) - 0.15;

/** Fasad materiali: devor chiroqlari va qizil yozuv yorug'ligi shaderda hisoblanadi (haqiqiy lampa kerak emas). */
function facade(p: THREE.MeshStandardMaterialParameters) {
  const m = new THREE.MeshStandardMaterial(p);
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vFW;').replace('#include <project_vertex>', '#include <project_vertex>\nvFW=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vFW;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      vec3 wash=vec3(0.);
      if(vFW.z>7.8){float ly=abs(vFW.y-${LAMP_Y.toFixed(2)});${WALL_LAMPS.map((x) => `{float q=(vFW.x-(${x.toFixed(2)}))/(.16+.34*ly);wash+=vec3(1.,.68,.34)*exp(-q*q)*exp(-ly*.75)*2.6*smoothstep(.05,.3,ly);}`).join('')}
        wash+=vec3(1.,.07,.09)*exp(-abs(vFW.y-${(floorY(4) + B.H).toFixed(2)})*1.1)*exp(-pow(abs(vFW.x)/7.,4.))*.8;}
      wash+=vec3(1.,.55,.22)*exp(-max(vFW.y-.4,0.)*.6)*.28;
      totalEmissiveRadiance+=diffuseColor.rgb*wash;`);
  };
  return m;
}
const panelTex = canvasTex(512, 512, (g, w, h) => {
  const r = rng(3); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); speckle(g, w, h, 1800, ['#e4e4e4', '#fff'], 9, 0.3, r);
  g.strokeStyle = '#4a4a4a'; g.lineWidth = 5; for (let i = 0; i <= 3; i++) { g.beginPath(); g.moveTo(0, (i * h) / 3); g.lineTo(w, (i * h) / 3); g.stroke(); } g.lineWidth = 3; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke();
}, { repeat: [1 / 2.6, 1 / 2.55] });

const std = (p: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(p);
const glow = (hex: string, k: number) => new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(k), toneMapped: true });

export const X = {
  panel: facade({ color: COL.panel, map: panelTex, bumpMap: panelTex, bumpScale: 0.6, roughness: 0.42, metalness: 0.35 }),
  ground: facade({ color: COL.ground, map: panelTex, bumpMap: panelTex, bumpScale: 0.6, roughness: 0.5, metalness: 0.3 }),
  pilaster: facade({ color: COL.pilaster, map: plaster, roughness: 0.72 }),
  slat: facade({ color: '#ffffff', map: wood('#9c5a34', '#2c0f04', '#e9a26d', 11), roughness: 0.55 }),
  slatBack: facade({ color: '#3a1f12', roughness: 0.9 }),
  frame: facade({ color: COL.frame, roughness: 0.4 }),
  dark: facade({ color: '#0f1622', roughness: 0.35, metalness: 0.5 }),
  plinth: facade({ color: '#ffffff', map: stone('#24272c', '#6f747c', 23, 3), roughness: 0.4 }),
  tin: std({ color: '#3b4a68', roughness: 0.42, metalness: 0.55 }),
  steel: std({ color: '#c3c8ce', roughness: 0.25, metalness: 0.9 }),
  fire: std({ color: '#b3171c', roughness: 0.5 }),
  canopy: glow('#ffe3bd', 1.5),
  roof: std({ color: '#30353f', map: plaster, roughness: 0.92 }),
  hvac: std({ color: '#9aa1aa', roughness: 0.45, metalness: 0.6 }),
  bronzePlain: std({ color: COL.bronze, roughness: 0.3, metalness: 0.9 }),
  metal: std({ color: '#2a3140', roughness: 0.38, metalness: 0.8 }),
  paver: std({ color: '#8f8a84', map: stone('#d8d2c8', '#8b8378', 21, 4), roughness: 0.72 }),
  step: std({ color: '#a9a49c', map: stone('#d9d4cc', '#80786c', 22), roughness: 0.6 }),
  warm: glow(COL.warm, 3.2),
  lampHead: glow('#ffd9a6', 5),
  sign: glow('#ff1236', 2.3),
  signSide: std({ color: '#5c0a1c', emissive: COL.sign, emissiveIntensity: 0.45, roughness: 0.5 }),
};

/* ------------ ichki xonalar ------------ */
/**
 * Ichki material: devor-shiftdan qaytgan iliq yorug'lik, burchaklardagi soya (AO) va derazadan kirgan
 * ko'k kechki yorug'lik shaderda qo'shiladi. Shuning uchun har bir xonaga lampa qo'yish shart emas.
 */
export function inner(p: THREE.MeshStandardMaterialParameters) {
  const m = new THREE.MeshStandardMaterial({ envMapIntensity: 0.22, ...p });
  m.onBeforeCompile = (s) => {
    s.uniforms.uLights = U.lights;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vIW;varying vec3 vIN;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvIW=(modelMatrix*vec4(transformed,1.)).xyz;vIN=normalize(mat3(modelMatrix)*objectNormal);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vIW;varying vec3 vIN;uniform float uLights;')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      {
        vec3 n=normalize(vIN);
        float fy=mod(vIW.y-${B.BASE.toFixed(2)},${B.H.toFixed(2)});
        float ao=mix(.42,1.,smoothstep(0.,.8,fy))*mix(1.,.80,smoothstep(2.35,2.95,fy)*step(abs(n.y),.5));
        float wrap=n.y>0.?mix(.66,1.,n.y):mix(.66,.50,-n.y);
        vec3 warm=vec3(1.,.90,.74)*.46*wrap*(.94+.06*n.x+.05*n.z);
        float win=max(smoothstep(11.,16.,abs(vIW.x)),smoothstep(3.,8.,abs(vIW.z)));
        vec3 blue=vec3(.12,.19,.42)*(.18+.34*win)*(.7+.3*n.y);
        reflectedLight.indirectDiffuse+=diffuseColor.rgb*(warm*uLights+blue)*ao;
      }`);
  };
  return m;
}
const emis = (hex: string, k: number, u: { value: number }, off = 0.02) => {
  const m = new THREE.MeshBasicMaterial({ color: hex });
  m.onBeforeCompile = (s) => {
    s.uniforms.uK = u;
    s.fragmentShader = 'uniform float uK;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\ndiffuseColor.rgb*=mix(${off.toFixed(3)},${k.toFixed(2)},uK);`);
  };
  return m;
};
const fab = fabric(31), oakT = wood('#c08a55', '#5c3113', '#f2cf9d', 41), walT = wood('#7a4a2b', '#25100a', '#b98357', 42);
const cloth = (c: string, r = 0.95) => inner({ color: c, map: fab, bumpMap: fab, bumpScale: 0.5, roughness: r });
export const I = {
  green: inner({ color: '#cbdcb9', map: plaster, roughness: 0.93 }),        // sinf devorlari
  white: inner({ color: '#f1efe9', roughness: 0.5 }),
  chalk: inner({ color: '#ffffff', map: canvasTex(512, 512, (g, w, h) => { const r = rng(71); g.fillStyle = '#1f4a38'; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(220,235,225,${r() * 0.05})`; g.beginPath(); g.ellipse(r() * w, r() * h, 60 + r() * 90, 14 + r() * 20, r() * 0.6 - 0.3, 0, 7); g.fill(); } }), roughness: 0.85 }),
  lino: inner({ color: '#ffffff', map: stone('#b9bab6', '#8b8d8c', 56), roughness: 0.42, envMapIntensity: 0.5 }),   // kulrang linoleum
  tile: inner({ color: '#ffffff', map: stone('#e4e0d8', '#a3937c', 57, 4), roughness: 0.16, envMapIntensity: 0.9 }), // qabulxona kafeli
  laminate: inner({ color: '#ffffff', map: planks(['#a89a8a', '#9c8d7d', '#b3a697', '#a29384'], 58), roughness: 0.5, envMapIntensity: 0.4 }),
  gymFloor: inner({ color: '#ffffff', map: stone('#1f6b57', '#2f8a70', 59), roughness: 0.5, envMapIntensity: 0.45 }),
  desk: inner({ color: '#9aa0a6', roughness: 0.32, envMapIntensity: 0.6 }),  // kulrang parta
  leg: inner({ color: '#16254a', roughness: 0.45 }),                          // to'q ko'k yon panel
  ply: inner({ color: '#ffffff', map: wood('#d9b27c', '#a9793f', '#f3d9ae', 44), roughness: 0.5 }),
  door: inner({ color: '#ffffff', map: wood('#c9794a', '#7d3d1b', '#e9a878', 45), roughness: 0.45 }),
  doorFrame: inner({ color: '#7f8286', roughness: 0.5 }),
  milk: inner({ color: '#dfe8e6', roughness: 0.18, envMapIntensity: 0.8 }),
  blueSeat: inner({ color: '#2f66b5', roughness: 0.55 }),
  charcoal: inner({ color: '#4b4e52', roughness: 0.5 }),
  wall: inner({ color: '#ebe3d6', map: plaster, roughness: 0.94 }),
  ceil: inner({ color: '#efece6', roughness: 0.95 }),
  oakFloor: inner({ color: '#ffffff', map: planks(['#b98350', '#a9733f', '#c4915e', '#b07b48'], 51), roughness: 0.42, envMapIntensity: 0.5 }),
  darkFloor: inner({ color: '#ffffff', map: planks(['#7b5233', '#6b452a', '#87603d'], 52), roughness: 0.4, envMapIntensity: 0.5 }),
  marble: inner({ color: '#ffffff', map: stone('#ded4c4', '#8d7a62', 53, 3), roughness: 0.2, envMapIntensity: 0.9 }),
  darkStone: inner({ color: '#ffffff', map: stone('#2b2f38', '#b9a98a', 54), roughness: 0.25, envMapIntensity: 0.8 }),
  rug: inner({ color: '#31456f', map: carpet, roughness: 1 }),
  rugSand: inner({ color: '#b9a68a', map: carpet, roughness: 1 }),
  rugWine: inner({ color: '#6d2634', map: carpet, roughness: 1 }),
  honey: inner({ color: '#ffffff', map: wood('#c98d4e', '#6b3a12', '#ffd79a', 43), roughness: 0.42, envMapIntensity: 0.4 }),
  oak: inner({ color: '#ffffff', map: oakT, roughness: 0.5 }),
  walnut: inner({ color: '#ffffff', map: walT, roughness: 0.45, envMapIntensity: 0.4 }),
  wine: cloth('#7a2636'),
  navy: cloth('#22365f'),
  beige: cloth('#cdb99b'),
  mint: cloth('#8fcbb0'),
  orange: cloth('#e88148'),
  red: cloth('#a83a2c', 0.8),
  gloss: inner({ color: '#fbfaf7', roughness: 0.16, envMapIntensity: 0.7 }),
  black: inner({ color: '#14171d', roughness: 0.35, metalness: 0.3 }),
  steel: inner({ color: '#aeb4bd', roughness: 0.28, metalness: 0.85, envMapIntensity: 1 }),
  brass: inner({ color: '#c99a4a', roughness: 0.26, metalness: 0.9, envMapIntensity: 1.1 }),
  blue: inner({ color: '#3557d6', roughness: 0.55 }),
  leaf: inner({ color: '#3d7a4a', roughness: 0.7 }),
  leaf2: inner({ color: '#5a9a55', roughness: 0.7 }),
  pot: inner({ color: '#d9d2c6', roughness: 0.6 }),
  paper: inner({ color: '#ffffff', roughness: 0.9 }),
  court: inner({ color: '#ffffff', roughness: 0.34, envMapIntensity: 0.5, map: planks(['#cf8a4b', '#c57f42', '#d99655'], 55) }),
  led: emis('#ffc27d', 3.2, U.lights),
  cool: emis('#fff0dc', 3.4, U.lights),
  shade: emis('#ffcf96', 1.9, U.lights, 0.18),
};
/** Rasm yoki yozuv tushirilgan ichki material. */
export const picture = (t: THREE.Texture, rough = 0.7) => inner({ color: '#ffffff', map: t, roughness: rough });
/** Yoqiladigan ekran: `TV` tugmasi yorqinligini boshqaradi. */
export function screen(t: THREE.Texture, base = 0.03, k = 1.7) {
  const m = new THREE.MeshBasicMaterial({ map: t });
  m.onBeforeCompile = (s) => {
    s.uniforms.uK = U.tv; s.uniforms.uT = U.time;
    s.fragmentShader = 'uniform float uK;uniform float uT;\n' + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      {float on=uK*(1.-smoothstep(uK*.62-.02,uK*.62,abs(vMapUv.y-.5)))*(.97+.03*sin(uT*3.+vMapUv.y*40.));
      float sweep=smoothstep(.12,0.,abs(fract(uT*.09)*1.6-.3-vMapUv.x-vMapUv.y*.2))*.10;
      diffuseColor.rgb=mix(vec3(.012,.014,.02)+diffuseColor.rgb*${base.toFixed(3)},diffuseColor.rgb*${k.toFixed(2)}+sweep,clamp(on,0.,1.));}`);
  };
  return m;
}
