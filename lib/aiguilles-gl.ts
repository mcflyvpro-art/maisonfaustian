import { COURBE } from "./courbe";

/**
 * Aiguilles calculées en lumière réelle, au pixel près.
 * Le studio (quatre boîtes à lumière), la courbe photo et le soleil sont ceux des images 3D,
 * pour que les aiguilles vivantes appartiennent à la même photo que la montre.
 */

const SOMMET = `attribute vec2 p; varying vec2 v; uniform float cote; void main(){ v = p * cote; gl_Position = vec4(p, 0., 1.); }`;

const PIXEL = `
precision highp float;
varying vec2 v;
uniform float ah, am, as_, tour, petite, clair, px;
uniform sampler2D courbe;

vec2 pivoter(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(c*p.x - s*p.y, s*p.x + c*p.y); }
float hash(float n){ return fract(sin(n*127.1)*43758.5453); }
float bruit(float x){ float i = floor(x), f = fract(x); return mix(hash(i), hash(i+1.), f*f*(3.-2.*f)); }

/* une boite a lumiere aux bords fondus */
float boite(vec3 d, float az, float el, vec2 demi, float flou, float force){
  az = radians(az + tour); el = radians(el);
  vec3 n = vec3(cos(el)*cos(az), cos(el)*sin(az), sin(el));
  vec3 r = vec3(-sin(az), cos(az), 0.), u = vec3(-sin(el)*cos(az), -sin(el)*sin(az), cos(el));
  float z = dot(d, n); if (z <= 0.) return 0.;
  vec2 q = degrees(vec2(atan(dot(d, r), z), atan(dot(d, u), z)));
  vec2 m = 1./(1.+exp(-clamp((demi-abs(q))/flou*4., -30., 30.)));
  return m.x*m.y*force;
}
float studio(vec3 d, float g){
  return .04 + boite(d,140.,46.,vec2(20.,26.),14.*g,3.2) + boite(d,-30.,24.,vec2(6.*g,50.),8.*g,2.6)
    + boite(d,205.,20.,vec2(8.*g,40.),8.*g,1.6) + boite(d,80.,14.,vec2(40.,6.*g),8.*g,.7)
    + boite(d,-54.,55.,vec2(1.5),6.*g,2.5);
}
float photo(float l){ return texture2D(courbe, vec2((log2(max(l, .0021))+9.)/12., .5)).r; }

float segment(vec2 p, vec2 a, vec2 b){ vec2 e = b-a, w = p-a; return length(w - e*clamp(dot(w,e)/dot(e,e), 0., 1.)); }
/* losange dauphine : pointe en haut, epaules pres de l'axe, talon en bas */
float dauphine(vec2 p, float L, float w, float talon, float ep){
  p.x = abs(p.x);
  vec2 A = vec2(0.,L), B = vec2(w,ep), C = vec2(0.,-talon);
  float d = min(segment(p,A,B), segment(p,B,C));
  vec2 n1 = normalize(vec2(A.y-B.y, B.x-A.x)), n2 = normalize(vec2(B.y-C.y, C.x-B.x));
  float dedans = max(dot(p-B,n1), dot(p-B,n2));
  return dedans < 0. ? -d : d;
}
float fine(vec2 p, float L, float w, float talon){
  float t = clamp((p.y+talon)/(L+talon), 0., 1.);
  float l = mix(w*1.5, w*.5, t);
  return max(abs(p.x)-l, max(p.y-L, -talon-p.y));
}
float forme(int k, vec2 p){
  if (k == 0) return min(dauphine(pivoter(p, ah), .90, .0825, .20, .13), length(p)-.092);
  if (k == 1) return min(dauphine(pivoter(p, am), 1.36, .0675, .22, .13), length(p)-.080);
  if (petite > .5) { vec2 q = pivoter(p-vec2(0.,-.74), as_); return min(dauphine(q, .33, .0145, .10, .02), length(q)-.030); }
  vec2 q = pivoter(p, as_); return min(fine(q, 1.44, .0085, .40), length(q)-.050);
}
float hauteur(int k){ return k == 0 ? .045 : k == 1 ? .085 : petite > .5 ? .016 : .125; }

/* ombre d'une aiguille : decalee par le soleil, plus floue quand elle est plus haute */
float ombre(int k, vec2 p, float z){
  float h = max(hauteur(k)-z, 0.);
  float d = forme(k, p - h*vec2(.55,-.45));
  float net = 1.-smoothstep(-(.004+h*.10), .004+h*.17, d);
  float large = exp(-max(forme(k, p - h*vec2(.30,-.25)),0.)/(.022+h*.55));
  return net*.56 + large*.13*(1.-net);
}

vec3 regard(vec2 p){ return normalize(vec3(-.6, -2.2, 10.5) - vec3(p, 0.)); }

float metal(int k, vec2 p, float d){
  float a = k == 0 ? ah : k == 1 ? am : as_;
  vec2 c = (k == 2 && petite > .5) ? vec2(0.,-.74) : vec2(0.);
  vec2 q = pivoter(p-c, a);
  float r = length(q), grain = 1.; vec3 n;
  float moyeu = k == 0 ? .092 : k == 1 ? .080 : petite > .5 ? .030 : .050;
  float w = k == 0 ? .0825 : k == 1 ? .0675 : petite > .5 ? .0145 : .0085;
  float L = k == 0 ? .90 : k == 1 ? 1.36 : petite > .5 ? .33 : 1.44;
  if (r < moyeu) {
    float b = r/moyeu;
    n = normalize(vec3(q/max(r,1e-4)*(b > .86 ? 1.5 : .22+.35*sin(b*7.)), 1.));
  } else {
    float lw = q.y > .13 ? w*(L-q.y)/(L-.13) : w; lw = max(lw, .002);
    float x = clamp(q.x/lw, -1., 1.);
    float arete = smoothstep(-.10, .10, x)*2.-1.;
    /* facettes legerement bombees : la lumiere y glisse au lieu d'y etre plate */
    float pente = arete*(.24+.26*abs(x));
    /* a gauche satinee dans la longueur, a droite polie */
    float sat = step(x, 0.);
    float stries = bruit(q.x*1500.+3.)*.6+bruit(q.x*3700.)*.4;
    pente += sat*(stries-.5)*.13;
    n = normalize(vec3(pente, .035+.10*q.y*.2, 1.));
    grain = 1.+sat*1.5;
    /* chanfrein */
    float bord = smoothstep(-.011, -.001, d);
    n = normalize(mix(n, vec3(sign(q.x)*1.25, .1, 1.), bord*.85));
  }
  n.xy = pivoter(n.xy, -a);
  vec3 o = regard(p), refl = reflect(-o, n);
  float f0 = clair, f = f0+(1.-f0)*pow(1.-max(dot(n,o),0.),5.);
  return studio(refl, grain)*f + .010;
}

void main(){
  vec2 p = v; float R = length(p);
  float gris = 0., alpha = 0.;
  float dedans = 1.-smoothstep(1.585, 1.60, R);
  /* ombres sur le cadran, multipliees entre elles */
  float reste = 1.;
  for (int k = 0; k < 3; k++) reste *= 1.-ombre(k, p, 0.);
  alpha = (1.-reste)*dedans;
  /* les aiguilles, de la plus basse a la plus haute */
  for (int i = 0; i < 3; i++) {
    int k = i;
    float d = forme(k, p);
    float c = 1.-smoothstep(-px*.75, px*.75, d);
    if (c > 0.) {
      float l = metal(k, p, d);
      if (k == 2) l = clair > .4 ? max(l, .34) : min(l, .05);
      for (int j = 0; j < 3; j++) if (j > k && !(j == 2 && petite > .5)) l *= 1.-.85*ombre(j, p, hauteur(k));
      float g = photo(l);
      gris = mix(gris, g, c); alpha = mix(alpha, 1., c);
    }
  }
  /* pastille centrale */
  float dc = R-.030, cc = 1.-smoothstep(-px, px, dc);
  if (cc > 0.) {
    vec3 n = normalize(vec3(p/.030*.75, 1.)); vec3 o = regard(p);
    gris = mix(gris, photo(studio(reflect(-o, n), 1.)*max(clair,.3)), cc);
  }
  /* verre bombe : un reflet de fenetre tres leger qui suit la lumiere */
  if (R < 1.652) {
    vec3 n = normalize(vec3(p*(.045+.12*pow(R/1.65,3.)), 1.)); vec3 o = regard(p);
    vec3 r = reflect(-o, n);
    float fr = .035+.965*pow(1.-max(dot(n,o),0.),5.);
    float g = studio(r, 1.6)*fr*1.15 + boite(r, 118., 74., vec2(9.,16.), 5., .13)+boite(r, 96., 74., vec2(2.,16.), 3., .07);
    g *= 1.-smoothstep(1.62, 1.652, R);
    g = clamp(g, 0., .5);
    gris = gris*(1.-g)+g; alpha = alpha+g*(1.-alpha);
  }
  gl_FragColor = vec4(vec3(gris), alpha);
}`;

export type Pose = { h: number; m: number; s: number };
export type Dessin = { pose: Pose; tour: number; petite: boolean; clair: number };

/** demi-côté de la zone dessinée, en unités du modèle */
export const DEMI = 1.66;

type Moteur = { gl: WebGLRenderingContext; toile: HTMLCanvasElement; u: Record<string, WebGLUniformLocation | null> };
let moteur: Moteur | null | undefined;

function creer(): Moteur | null {
  const toile = document.createElement("canvas");
  const gl = toile.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true });
  if (!gl) return null;
  const compiler = (type: number, source: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, source);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
    return s;
  };
  try {
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compiler(gl.VERTEX_SHADER, SOMMET));
    gl.attachShader(prog, compiler(gl.FRAGMENT_SHADER, PIXEL));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? "programme");
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const p = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(p);
    gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, COURBE.length, 1, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, new Uint8Array(COURBE));
    for (const [k, val] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, k, val);
    gl.disable(gl.BLEND);
    const u: Moteur["u"] = {};
    for (const n of ["cote", "ah", "am", "as_", "tour", "petite", "clair", "px"]) u[n] = gl.getUniformLocation(prog, n);
    toile.addEventListener("webglcontextlost", () => {
      moteur = undefined;
    });
    return { gl, toile, u };
  } catch (e) {
    console.error(e);
    return null;
  }
}

/** Dessin de secours, sans WebGL. */
function simple(c: CanvasRenderingContext2D, t: number, d: Dessin) {
  c.setTransform(t / (2 * DEMI), 0, 0, t / (2 * DEMI), t / 2, t / 2);
  const sombre = d.clair < 0.4;
  const main = (a: number, L: number, w: number, q: number, y = 0) => {
    c.save();
    c.translate(0, y);
    c.rotate((a * Math.PI) / 180);
    for (const cote of [-1, 1]) {
      c.beginPath();
      c.moveTo(0, q);
      c.lineTo(cote * w, -0.13 * Math.min(1, L));
      c.lineTo(0, -L);
      c.closePath();
      c.fillStyle = sombre ? (cote < 0 ? "#4a4a4a" : "#1c1c1c") : cote < 0 ? "#f2f2f2" : "#9a9a9a";
      c.fill();
    }
    c.restore();
  };
  main(d.pose.h, 0.9, 0.082, 0.2);
  main(d.pose.m, 1.36, 0.067, 0.22);
  if (d.petite) main(d.pose.s, 0.33, 0.015, 0.1, 0.74);
  else main(d.pose.s, 1.44, 0.01, 0.38);
}

export function dessiner(cible: HTMLCanvasElement, d: Dessin) {
  const c = cible.getContext("2d");
  if (!c) return;
  const t = cible.width;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, t, t);
  if (moteur === undefined) moteur = creer();
  if (!moteur) return simple(c, t, d);
  const { gl, toile, u } = moteur;
  if (toile.width < t || toile.height < t) toile.width = toile.height = t;
  const r = Math.PI / 180;
  gl.viewport(0, 0, t, t);
  gl.uniform1f(u.cote, DEMI);
  gl.uniform1f(u.ah, d.pose.h * r);
  gl.uniform1f(u.am, d.pose.m * r);
  gl.uniform1f(u.as_, d.pose.s * r);
  gl.uniform1f(u.tour, d.tour);
  gl.uniform1f(u.petite, d.petite ? 1 : 0);
  gl.uniform1f(u.clair, d.clair);
  gl.uniform1f(u.px, (2 * DEMI) / t);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  c.drawImage(toile, 0, toile.height - t, t, t, 0, 0, t, t);
}
