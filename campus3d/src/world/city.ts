import * as THREE from 'three';
import { SITE } from '../config';
import { NOISE, SKY } from './glsl';
import { U } from './materials';
import { rng, trs } from './util';

interface Bld { x: number; z: number; w: number; h: number; d: number; ry: number; style: number; y?: number }

/**
 * Fondagi hamma binolar bitta InstancedMesh: derazalar, chiroqlar va bezaklar shaderda chiziladi.
 * style: 0 — turar joy uyi, 1 — baland uy, 2 — oq panjarali minora, 3 — ko'k oynali blok
 */
export function buildCity(low: boolean) {
  const r = rng(77), list: Bld[] = [];
  const { x0, x1, z0, z1 } = SITE.ring, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const step = 46;
  for (let gx = -7; gx <= 7; gx++) for (let gz = -7; gz <= 7; gz++) {
    const x = cx + gx * step + (r() - 0.5) * 6, z = cz + gz * step + (r() - 0.5) * 6;
    if (x > x0 - 26 && x < x1 + 26 && z > z0 - 26 && z < z1 + 26) continue;
    if (Math.hypot(x - cx, z - cz) > 330 || r() < 0.08) continue;
    if (Math.hypot(x - TOWER.x, z - TOWER.z) < 48 || Math.hypot(x - BLOCK.x, z - BLOCK.z) < 44) continue;
    const rot = r() > 0.5, h = 15.5 + ((r() * 3) | 0) * 3.1;
    list.push({ x, z, w: rot ? 13 : 32, d: rot ? 32 : 13, h, ry: 0, style: 0 });
    if (r() > 0.45) list.push({ x: x + (rot ? 14 : 11), z: z + (rot ? -10 : 13), w: 13, d: 13, h: h - 3.1, ry: 0, style: 0 });
  }
  for (let i = 0; i < (low ? 90 : 170); i++) {
    const a = r() * Math.PI * 2, d = 330 + r() * 330;
    list.push({ x: cx + Math.cos(a) * d, z: cz + Math.sin(a) * d, w: 17 + r() * 15, d: 17 + r() * 15, h: 32 + r() ** 2 * 120, ry: (r() - 0.5) * 0.9, style: 1 });
  }
  // qo'shni 50 qavatli minora: uchta pog'onali hajm
  list.push({ x: TOWER.x, z: TOWER.z, w: 34, d: 30, h: 72, ry: 0.3, style: 2 }, { x: TOWER.x, z: TOWER.z, w: 27, d: 24, h: 122, ry: 0.3, style: 2 }, { x: TOWER.x, z: TOWER.z, w: 20, d: 18, h: 162, ry: 0.3, style: 2 });
  list.push({ x: BLOCK.x, z: BLOCK.z, w: 30, d: 24, h: 58, ry: -0.25, style: 3 }, { x: BLOCK.x, z: BLOCK.z, w: 46, d: 38, h: 9, ry: -0.25, style: 4 });

  const geo = new THREE.BoxGeometry(1, 1, 1); geo.translate(0, 0.5, 0);
  const n = list.length, size = new Float32Array(n * 3), meta = new Float32Array(n * 2);
  list.forEach((b, i) => { size.set([b.w, b.h, b.d], i * 3); meta.set([b.style, i * 7.31 + 1], i * 2); });
  geo.setAttribute('aSize', new THREE.InstancedBufferAttribute(size, 3));
  geo.setAttribute('aMeta', new THREE.InstancedBufferAttribute(meta, 2));
  const mat = new THREE.ShaderMaterial({
    uniforms: { uT: U.time, uFog: { value: SITE.fog } },
    vertexShader: `attribute vec3 aSize;attribute vec2 aMeta;varying vec3 vL,vN,vW,vS;varying vec2 vM;
      void main(){vL=position*aSize;vS=aSize;vN=normal;vM=aMeta;vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `varying vec3 vL,vN,vW,vS;varying vec2 vM;uniform float uT,uFog;${NOISE}${SKY}
      float bx(vec2 p,vec2 a,vec2 b,vec2 w){vec2 s=smoothstep(a-w,a+w,p)*(1.-smoothstep(b-w,b+w,p));return s.x*s.y;}
      void main(){
        float st=vM.x,seed=vM.y;vec3 V=normalize(vW-cameraPosition);float dist=length(vW-cameraPosition);
        vec3 c;
        if(vN.y>.5){float e=min(vS.x*.5-abs(vL.x),vS.z*.5-abs(vL.z));c=mix(vec3(.10,.10,.13),vec3(.035,.04,.07),smoothstep(.3,.6,e));c*=.8+.4*vn(vL.xz*.6);}
        else{
          bool sx=abs(vN.x)>.5;float u=sx?vL.z+vS.z*.5:vL.x+vS.x*.5,len=sx?vS.z:vS.x;
          float cw=st<.5?3.2:st<1.5?3.6:st<2.5?2.5:2.,ch=st<2.5?3.1:3.4;
          float nx=max(1.,floor(len/cw+.5));cw=len/nx;
          vec2 g=vec2(u/cw,vL.y/ch),id=floor(g),f=fract(g);vec2 fw=max(fwidth(g),1e-4);
          float face=(sx?1.:2.)+(vN.x+vN.z>0.?4.:0.);
          float hs=h21(id+vec2(seed*3.1,face*17.3)),h2=h21(id*1.7+vec2(face*5.,seed));
          float lam=.55+.45*dot(vN,normalize(vec3(-.55,.2,-.8)));
          vec3 wall=st<.5?mix(vec3(.24,.165,.11),vec3(.17,.16,.18),h11(seed)):mix(vec3(.045,.055,.09),vec3(.085,.08,.105),h11(seed));
          vec2 a=vec2(.28,.28),b=vec2(.72,.80);float lit=st<.5?.36:.27;
          if(st>1.5){wall=vec3(.50,.52,.60);a=vec2(.13,.12);b=vec2(.87,.90);lit=.26;}
          if(st>2.5){wall=vec3(.03,.06,.14);a=vec2(.03,.05);b=vec2(.97,.95);lit=.16;}
          float blur=clamp(1.4-max(fw.x,fw.y)*1.5,0.,1.);
          float w=bx(f,a,b,fw*.5);float avg=(b.x-a.x)*(b.y-a.y);w=mix(avg,w,blur);
          float ground=step(1.,id.y);
          float on=mix(lit,step(1.-lit,hs),blur)*w;
          vec3 warm=mix(vec3(1.,.46,.15),vec3(1.,.70,.38),h2);if(h2>.93)warm=vec3(.55,.75,1.);
          vec3 R=reflect(V,vN);vec3 glass=skyCol(vec3(R.x,abs(R.y),R.z))*(st>2.5?.95:.45)+vec3(.006,.01,.02);
          c=wall*(skyCol(vec3(vN.x,.35,vN.z))*1.5*lam+vec3(.10,.055,.025)*exp(-vL.y*.10)*(st<.5?3.:1.4));
          if(st<.5){float bal=bx(f,vec2(.12,.02),vec2(.88,.16),fw*.5)*step(.5,h11(id.x+seed))*blur;c*=1.-.35*bal;}
          c=mix(c,glass,w);
          float depth=.55+.45*smoothstep(a.y,b.y,f.y);float cur=mix(1.,.55+.45*step(.28,abs(f.x-.5)*2.),step(.6,hs*3.-floor(hs*3.)));
          c+=warm*on*depth*mix(1.,cur,blur)*(.22+1.25*h2*h2)*(st<.5?1.:.9);
          if(st<.5&&id.y<1.)c+=vec3(1.,.62,.30)*.42*w;
          if(st>1.5&&st<2.5){
            float k=mod(id.y,12.);float band=step(11.,k);c=mix(c,vec3(1.,.36,.08)*1.25,band*(1.-w*.55));
            float ed=min(u,len-u);c+=vec3(.75,.85,1.)*.55*exp(-ed*2.5);
          }
          if(st>2.5&&st<3.5){c+=vec3(.05,.16,.5)*.5*exp(-min(u,len-u)*1.1)+vec3(.35,.10,.9)*exp(-vL.y*.11)*.55;}
          if(st>3.5){float v=bx(f,vec2(.1,.08),vec2(.9,.94),fw*.5);c=mix(vec3(.05,.02,.10),vec3(.62,.20,1.)*(1.0+.4*sin(uT*.5+u*.2)),mix(.6,v,blur));}
          c+=vec3(1.,.5,.2)*.05*exp(-vL.y*.35);
        }
        vec3 fd=normalize(vec3(V.x,max(V.y,.03),V.z));float f2=1.-exp(-pow(dist*uFog*(st>1.5?.8:1.),2.)*1.15);
        c=mix(c,skyCol(fd)*.86,clamp(f2,0.,st<.5?.6:.72));
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.InstancedMesh(geo, mat, n);
  list.forEach((b, i) => mesh.setMatrixAt(i, trs(b.x, 0, b.z, b.ry, b.w, b.h, b.d)));
  mesh.frustumCulled = false;

  const g = new THREE.Group(); g.add(mesh);
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 1.3, 26, 10), new THREE.MeshBasicMaterial({ color: '#8f96b8' }));
  spire.position.set(TOWER.x, 175, TOWER.z); g.add(spire);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(1.1, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 0.5, 0.4) }));
  tip.position.set(TOWER.x, 188, TOWER.z); g.add(tip);
  return g;
}
export const TOWER = { x: 150, z: -330 };
export const BLOCK = { x: -10, z: -230 };
