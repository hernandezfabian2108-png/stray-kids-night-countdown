/** GLSL for the day 18 astronomy hall. Strings only; browser-safe. */

export const NOISE = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.0-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;vec4 s1=floor(b1)*2.0+1.0;vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
float fbm(vec3 p){float f=0.0;float a=0.5;for(int i=0;i<5;i++){f+=a*snoise(p);p*=2.02;a*=0.5;}return f;}
`;

/** Sphere vertex shader shared by stars and planets: object normal, world normal, view direction. */
export const SPHERE_VERT = /* glsl */ `
varying vec3 vObj; varying vec3 vN; varying vec3 vV; varying vec3 vW;
void main(){
  vObj = normalize(position);
  vec4 w = modelMatrix * vec4(position,1.0);
  vW = w.xyz;
  vN = normalize(mat3(modelMatrix) * normal);
  vV = normalize(cameraPosition - w.xyz);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

export const STAR_FRAG = /* glsl */ `
uniform float uTime; uniform vec3 uHot; uniform vec3 uMid; uniform vec3 uCool; uniform float uScale; uniform float uSpots; uniform float uGlow;
varying vec3 vObj; varying vec3 vN; varying vec3 vV;
${NOISE}
void main(){
  vec3 p = vObj * uScale;
  float big = fbm(p * 0.9 + vec3(0.0, uTime * 0.03, uTime * 0.02));
  float gran = fbm(p * 3.2 + big * 1.4 - vec3(uTime * 0.07));
  float cells = 1.0 - abs(snoise(p * 7.0 + uTime * 0.12));
  float heat = clamp(0.6 + big * 0.38 + gran * 0.3 + cells * 0.1, 0.0, 1.0);
  vec3 col = mix(uCool, uMid, smoothstep(0.15, 0.6, heat));
  col = mix(col, uHot, smoothstep(0.6, 0.98, heat));
  float spot = smoothstep(0.62, 0.7, snoise(vObj * 4.2 + vec3(7.0, uTime * 0.01, 1.0))) * uSpots;
  col = mix(col, uCool * 0.55, spot * 0.75);
  float mu = clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0);
  col *= 0.48 + 0.52 * sqrt(mu);
  col += uHot * pow(1.0 - mu, 3.0) * 0.5;
  gl_FragColor = vec4(min(col * uGlow, vec3(1.6)), 1.0);
}`;

/** Camera-facing glow quad. uv-centred; radius 1 equals the body radius times uRatio. */
export const GLOW_VERT = /* glsl */ `
varying vec2 vP;
void main(){ vP = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;

export const CORONA_FRAG = /* glsl */ `
uniform float uTime; uniform vec3 uColor; uniform vec3 uCore; uniform float uRatio; uniform float uIntensity; uniform float uRays; uniform float uSpikes;
varying vec2 vP;
${NOISE}
void main(){
  float d = length(vP) * uRatio;           // in body radii
  if (d < 0.97) discard;
  vec2 dir = normalize(vP);
  float rays = 0.65 + 0.55 * fbm(vec3(dir * 2.6, uTime * 0.08 + d * 0.35)) * uRays;
  float glow = exp(-(d - 1.0) * 2.1) * rays + exp(-(d - 1.0) * 7.0) * 0.9;
  float sp = 0.0;
  if (uSpikes > 0.0) {
    vec2 a = abs(vP * uRatio);
    vec2 b = abs(mat2(0.7071,-0.7071,0.7071,0.7071) * vP * uRatio);
    sp = (exp(-a.x * 18.0) + exp(-a.y * 18.0)) * exp(-d * 0.45) + (exp(-b.x * 30.0) + exp(-b.y * 30.0)) * exp(-d * 0.8) * 0.4;
    sp *= uSpikes;
  }
  vec3 col = mix(uColor, uCore, exp(-(d - 1.0) * 3.0)) * (glow + sp);
  float edge = 1.0 - smoothstep(0.75, 1.0, length(vP));
  gl_FragColor = vec4(col * uIntensity * edge, 1.0);
}`;

export const PROMINENCE_FRAG = /* glsl */ `
uniform float uTime; uniform float uPhase;
varying vec2 vUv;
${NOISE}
void main(){
  float n = snoise(vec3(vUv.x * 6.0, vUv.y * 3.0, uTime * 0.6 + uPhase));
  float body = sin(vUv.x * 3.14159);
  float a = body * (0.55 + 0.45 * n) * (0.6 + 0.4 * sin(uTime * 0.7 + uPhase));
  vec3 col = mix(vec3(1.0,0.35,0.08), vec3(1.0,0.75,0.35), n * 0.5 + 0.5);
  gl_FragColor = vec4(col * a, 1.0);
}`;

export const UV_VERT = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;

export const SATURN_FRAG = /* glsl */ `
uniform float uTime; uniform vec3 uSun;
varying vec3 vObj; varying vec3 vN; varying vec3 vV; varying vec3 vW;
${NOISE}
void main(){
  float lat = vObj.y;
  float turb = fbm(vec3(vObj.x * 2.0, lat * 18.0, vObj.z * 2.0 + uTime * 0.02)) * 0.06;
  float b = lat + turb;
  float bands = sin(b * 38.0) * 0.5 + 0.5;
  float fine = sin(b * 110.0 + 1.3) * 0.5 + 0.5;
  vec3 cream = vec3(0.93, 0.85, 0.66);
  vec3 sand = vec3(0.78, 0.62, 0.40);
  vec3 gold = vec3(0.86, 0.72, 0.46);
  vec3 col = mix(sand, cream, bands);
  col = mix(col, gold, fine * 0.25);
  col = mix(col, vec3(0.62, 0.66, 0.70), smoothstep(0.78, 0.95, abs(lat)) * 0.6);
  vec3 L = normalize(uSun - vW);
  float diff = clamp(dot(normalize(vN), L), 0.0, 1.0);
  float rim = pow(1.0 - clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0), 2.5);
  float fill = clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0);
  vec3 lit = col * (0.1 + diff * 1.0 + fill * 0.32) + vec3(1.0, 0.85, 0.6) * rim * (diff + 0.15) * 0.35;
  gl_FragColor = vec4(lit, 1.0);
}`;

export const RING_VERT = /* glsl */ `
varying vec2 vLocal; varying vec3 vW;
void main(){ vLocal = position.xy; vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;

export const RING_FRAG = /* glsl */ `
uniform vec3 uSun; uniform vec3 uCenter; uniform float uPlanetR; uniform float uInner; uniform float uOuter;
varying vec2 vLocal; varying vec3 vW;
${NOISE}
void main(){
  float r = length(vLocal);
  float t = (r - uInner) / (uOuter - uInner);
  float dens = 0.62 + 0.1 * sin(t * 90.0) + 0.14 * sin(t * 37.0 + 1.0) + 0.12 * snoise(vec3(t * 48.0, 0.0, 0.0));
  dens *= smoothstep(0.0, 0.06, t) * (1.0 - smoothstep(0.93, 1.0, t));
  dens *= 1.0 - smoothstep(0.6, 0.63, t) * (1.0 - smoothstep(0.67, 0.7, t)) * 0.92; // Cassini division
  dens *= mix(0.55, 1.0, smoothstep(0.08, 0.3, t));
  vec3 col = mix(vec3(0.62, 0.55, 0.45), vec3(0.95, 0.88, 0.72), smoothstep(0.2, 0.6, t));
  col = mix(col, vec3(0.8, 0.74, 0.64), smoothstep(0.7, 1.0, t));
  vec3 L = normalize(uSun - vW);
  vec3 oc = uCenter - vW;
  float b = dot(oc, L);
  float d2 = dot(oc, oc) - b * b;
  float shadow = (b > 0.0 && d2 < uPlanetR * uPlanetR) ? 0.12 : 1.0;
  gl_FragColor = vec4(col * (0.3 + 0.8 * shadow), clamp(dens, 0.0, 1.0) * 0.82);
}`;

export const DISK_VERT = /* glsl */ `
varying vec2 vLocal; varying vec3 vW; varying vec3 vTan;
void main(){
  vLocal = position.xy;
  vec4 w = modelMatrix * vec4(position,1.0);
  vW = w.xyz;
  vec2 tg = normalize(vec2(-position.y, position.x));
  vTan = normalize(mat3(modelMatrix) * vec3(tg, 0.0));
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

export const DISK_FRAG = /* glsl */ `
uniform float uTime; uniform float uInner; uniform float uOuter; uniform float uGlow;
varying vec2 vLocal; varying vec3 vW; varying vec3 vTan;
${NOISE}
void main(){
  float r = length(vLocal);
  float t = clamp((r - uInner) / (uOuter - uInner), 0.0, 1.0);
  float a = atan(vLocal.y, vLocal.x) + uTime * 1.6 / pow(r, 1.5);
  vec3 q = vec3(cos(a) * r * 1.4, sin(a) * r * 1.4, r * 2.2);
  float streak = fbm(q * 1.6) * 0.5 + 0.5;
  float fil = pow(abs(snoise(vec3(cos(a) * 3.0, sin(a) * 3.0, r * 9.0))), 0.6);
  float heat = pow(1.0 - t, 1.6);
  vec3 col = mix(vec3(0.55, 0.08, 0.02), vec3(1.0, 0.45, 0.1), smoothstep(0.0, 0.5, heat));
  col = mix(col, vec3(1.0, 0.86, 0.6), smoothstep(0.45, 0.85, heat));
  col = mix(col, vec3(0.85, 0.92, 1.0), smoothstep(0.85, 1.0, heat));
  float dopp = dot(normalize(vTan), normalize(cameraPosition - vW));
  float beam = 1.0 + dopp * 0.75;
  float inten = (0.35 + heat * 1.4) * (0.55 + streak * 0.7) * (0.75 + fil * 0.35) * beam;
  float edge = smoothstep(0.0, 0.05, t) * (1.0 - smoothstep(0.7, 1.0, t));
  gl_FragColor = vec4(min(col * inten * edge * uGlow, vec3(1.8)), 1.0);
}`;

/** Lensed far side of the disk bent over and under the shadow, plus the photon ring. */
export const LENS_FRAG = /* glsl */ `
uniform float uTime; uniform vec2 uUp; uniform float uRatio; uniform float uGlow;
varying vec2 vP;
${NOISE}
void main(){
  float d = length(vP) * uRatio;   // in horizon radii
  if (d < 1.0) discard;
  vec2 dir = normalize(vP);
  float side = dot(dir, normalize(uUp));
  float photon = exp(-pow((d - 1.05) * 34.0, 2.0)) * 0.55 + exp(-(d - 1.0) * 9.0) * 0.18;
  float arcW = 0.36;
  float arc = exp(-pow((d - 1.45) / arcW, 2.0));
  float n = fbm(vec3(atan(dir.y, dir.x) * 2.0 + uTime * 0.6, d * 3.0, uTime * 0.1)) * 0.5 + 0.5;
  float top = smoothstep(-0.2, 0.9, side);
  float bottom = smoothstep(-0.2, 0.9, -side) * 0.45;
  vec3 col = vec3(1.0, 0.7, 0.35) * arc * (top + bottom) * (0.5 + n * 0.8) + vec3(1.0, 0.78, 0.5) * photon;
  col += vec3(0.6, 0.35, 0.2) * exp(-(d - 1.0) * 1.6) * 0.18;
  float edge = 1.0 - smoothstep(0.8, 1.0, length(vP));
  gl_FragColor = vec4(col * edge * uGlow, 1.0);
}`;

export const BEAM_VERT = /* glsl */ `
uniform float uHeight;
varying float vT; varying vec3 vN; varying vec3 vV;
void main(){
  vT = (uHeight * 0.5 - position.y) / uHeight;
  vec4 w = modelMatrix * vec4(position,1.0);
  vN = normalize(mat3(modelMatrix) * normal);
  vV = normalize(cameraPosition - w.xyz);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

export const BEAM_FRAG = /* glsl */ `
uniform vec3 uColor; uniform float uGlow;
varying float vT; varying vec3 vN; varying vec3 vV;
void main(){
  float facing = abs(dot(normalize(vN), normalize(vV)));
  float a = pow(1.0 - vT, 2.2) * pow(facing, 1.5) * 0.85;
  gl_FragColor = vec4(uColor * a * uGlow, 1.0);
}`;

export const NEBULA_FRAG = /* glsl */ `
uniform float uTime; uniform vec3 uA; uniform vec3 uB; uniform float uSeed; uniform float uAlpha;
varying vec2 vP;
${NOISE}
void main(){
  float d = length(vP);
  float n = fbm(vec3(vP * 1.6 + uSeed, uTime * 0.015 + uSeed));
  float m = fbm(vec3(vP * 3.4 - uSeed, uTime * 0.02));
  float shape = smoothstep(1.0, 0.1, d + n * 0.35);
  vec3 col = mix(uA, uB, smoothstep(-0.3, 0.5, m));
  float fil = pow(clamp(1.0 - abs(m) * 2.4, 0.0, 1.0), 3.0);
  gl_FragColor = vec4(col * shape * (0.45 + n * 0.5 + fil * 0.6) * uAlpha, 1.0);
}`;

export const STARS_VERT = /* glsl */ `
uniform float uTime; uniform float uPixel; uniform float uBright;
attribute float aSize; attribute float aPhase; attribute vec3 aColor;
varying vec3 vC; varying float vA;
void main(){
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  float tw = 0.65 + 0.35 * sin(uTime * (0.6 + aPhase * 0.8) + aPhase * 6.2831);
  vA = tw * uBright;
  vC = aColor;
  gl_PointSize = aSize * uPixel * (180.0 / -mv.z);
  gl_Position = projectionMatrix * mv;
}`;

export const STARS_FRAG = /* glsl */ `
varying vec3 vC; varying float vA;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  float a = exp(-d * d * 28.0) + exp(-d * 7.0) * 0.25;
  if (a < 0.01) discard;
  gl_FragColor = vec4(vC * a * vA, 1.0);
}`;
