import * as THREE from 'three';
import { NOISE, SKY } from './glsl';
import { U } from './materials';

export function buildSky() {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: { uT: U.time },
    vertexShader: `varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}`,
    fragmentShader: `varying vec3 vD;uniform float uT;${NOISE}${SKY}
      void main(){
        vec3 d=normalize(vD);vec3 c=skyCol(d);
        if(d.y>.0){
          vec2 p=d.xz/(d.y+.16);
          float n=fbm(p*.75+vec2(uT*.006,uT*.002)),n2=fbm(p*1.9+vec2(uT*.010,-uT*.003)+n);
          float cl=smoothstep(.46,.82,n*.72+n2*.34)*smoothstep(.0,.10,d.y);
          vec3 cc=mix(vec3(.05,.065,.17),vec3(.42,.25,.33),exp(-d.y*5.))+vec3(.10,.07,.12)*n2;
          c=mix(c,cc,cl*.62);
          vec2 sp=d.xz/(d.y+.4)*110.;float s=h21(floor(sp));
          float st=step(.9965,s)*smoothstep(.34,0.,length(fract(sp)-.5));
          c+=st*vec3(.7,.8,1.)*smoothstep(.22,.6,d.y)*(1.-cl)*(.6+.4*sin(uT*2.+s*900.));
        }else c=mix(c,vec3(.02,.03,.075),smoothstep(0.,-.12,d.y));
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(10, 48, 24), mat);
  m.frustumCulled = false; m.renderOrder = -100;
  return m;
}

/** Aks va muhit yorug'ligi uchun osmon + shahar chiroqlaridan yig'ilgan protsedural environment map. */
export function buildEnv(gl: THREE.WebGLRenderer) {
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide,
    vertexShader: 'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 vD;${NOISE}${SKY}void main(){vec3 d=normalize(vD);vec3 c=skyCol(d)*1.5;
      float a=atan(d.z,d.x);float b=smoothstep(.10,.02,abs(d.y-.02))*step(.55,h11(floor(a*28.)));
      c+=vec3(1.,.62,.28)*b*1.5;if(d.y<0.)c=mix(c,vec3(.05,.045,.05),smoothstep(0.,-.2,d.y));gl_FragColor=vec4(c,1.);}`,
  })));
  const p = new THREE.PMREMGenerator(gl), t = p.fromScene(s, 0.02).texture;
  p.dispose();
  return t;
}
