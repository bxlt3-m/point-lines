// GLSL for the tulip point-and-line renderer.
export const VS = `
attribute vec3 aPos, aCol, aVec; attribute vec2 aSF;
attribute vec4 aWi, aWw;
uniform vec3 uPal[64]; // palette change since the geometry was built (zero until a colour is edited)
uniform float uFlat;
uniform mat3 uR; uniform float uT, uF, uAsp, uPs, uAlpha, uBias, uHair;
varying vec4 vC;
vec3 flow(vec3 p, float t){
  return vec3(
    sin(p.y*1.9 + t*0.55) + 0.6*sin(p.z*3.1 + p.x*1.3 + t*0.37),
    sin(p.x*2.2 + t*0.47 + 1.7) + 0.6*sin(p.z*2.7 - t*0.41 + p.y*0.9),
    sin(p.x*2.9 + p.y*1.1 + t*0.43) + 0.6*sin(p.y*2.5 - t*0.52));
}
void main(){
  float s = aSF.x, tip = aSF.y;
  vec3 p = aPos;
  p += 0.045 * flow(p, uT);
  p += 0.012 * flow(p*3.7 + 4.0, uT*1.9);
  p += 0.0035 * vec3(sin(uT*2.3 + s*90.0), cos(uT*2.9 + s*70.0), sin(uT*1.7 + s*50.0));
  vec3 hv = aVec * uHair * (0.7 + 0.5*sin(uT*1.4 + s*40.0));
  hv += length(aVec) * 0.4 * vec3(sin(uT*2.1 + s*61.0), cos(uT*1.7 + s*47.0), sin(uT*1.3 + s*29.0));
  p += tip * hv;
  vec3 q = uR * p;
  float w = 6.5 - q.z;
  gl_Position = vec4(q.x*uF/uAsp, (q.y + 0.22)*uF, (-q.z*0.15 - uBias)*w, w);
  gl_PointSize = uPs * 6.5 / w;
  vec3 base = aCol;
  float ws = aWw.x + aWw.y + aWw.z + aWw.w;
  if (ws > 0.0) {
    vec3 d = aWw.x * uPal[int(aWi.x + 0.5)] + aWw.y * uPal[int(aWi.y + 0.5)] + aWw.z * uPal[int(aWi.z + 0.5)] + aWw.w * uPal[int(aWi.w + 0.5)];
    base = uFlat > 0.5 ? clamp((aCol + d) / ws, 0.0, 1.0) : clamp(aCol + d, 0.0, 1.0);
  }
  vC = uFlat > 0.5 ? vec4(base, 1.0) : vec4(base, uAlpha * (1.0 - 0.45*tip));
}`;

export const FS = `precision mediump float; varying vec4 vC; void main(){ gl_FragColor = vC; }`;
