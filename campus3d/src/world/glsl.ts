/* Umumiy GLSL bo'laklari: shovqin va osmon rangi. Osmon, suv, oyna aksi va tuman bir xil rangdan foydalanadi. */
export const NOISE = /* glsl */ `
float h11(float n){return fract(sin(n*127.1)*43758.5453);}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+vec2(17.1,9.2);a*=.5;}return s;}
`;
export const SKY = /* glsl */ `
vec3 skyCol(vec3 d){
  float y=max(d.y,0.);
  vec3 zen=vec3(.010,.022,.085),mid=vec3(.040,.072,.25),low=vec3(.17,.17,.36),hor=vec3(.40,.27,.36);
  vec3 c=mix(low,mid,smoothstep(.05,.32,y));
  c=mix(c,zen,smoothstep(.25,.95,y));
  c=mix(hor,c,smoothstep(0.,.13,y));
  float sun=pow(max(dot(normalize(vec3(d.x,0.,d.z)+1e-5),normalize(vec3(-.55,0.,-.83))),0.),3.);
  c+=vec3(.55,.20,.06)*sun*exp(-y*9.)*.8;
  return c;
}
`;
/** Tuman/ufq rangi (skyCol ning ufqdagi qiymatiga yaqin). */
export const FOG_RGB: [number, number, number] = [0.2, 0.17, 0.31];
