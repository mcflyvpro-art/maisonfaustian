import { CADRAN, PROFIL, silhouette, type Camera } from "./camera";

/**
 * Affiche un instant quelconque entre deux images d'un film.
 * Avec une caméra connue, chaque image est redressée vers le point de vue exact, puis les deux se fondent.
 * Avec une carte de mouvement, chaque pièce est décalée à sa place exacte.
 */
const SOMMET = `attribute vec2 p; varying vec2 v; void main(){ v = p; gl_Position = vec4(p, 0., 1.); }`;

const COMMUN = `precision highp float; varying vec2 v; uniform sampler2D ia, ib; uniform float t;
float dedans(vec2 q){ vec2 d = min(q, 1.-q); return smoothstep(0., .012, min(d.x, d.y)); }
vec4 fondre(vec2 a, vec2 b){
  float wa = max(dedans(a), .0001)*(1.-t), wb = max(dedans(b), .0001)*t;
  return (texture2D(ia, a)*wa + texture2D(ib, b)*wb)/(wa+wb);
}`;

// Pour chaque point affiché, on cherche ce que la caméra y voit : le cadran et la boîte (un plan), ou les cornes et le
// bracelet (un profil courbe, répété en haut et en bas). On relit ensuite ce même point dans les deux images filmées.
const CAMERA = `${COMMUN}
uniform vec3 oeil[3], droite[3], haut[3], avant[3];
uniform vec2 ech, dec, cote, bouts, profil[${PROFIL.length}]; uniform vec3 bords;
vec2 lire(vec3 q, vec3 o, vec3 d, vec3 h, vec3 f){ q -= o; vec2 s = vec2(dot(d, q), dot(h, q))/dot(f, q)*cote; return vec2(.5+s.x, .5-s.y); }
float toucher(vec3 q, vec3 d, float c, float t){
  for (int i = 0; i < ${PROFIL.length - 1}; i++) {
    vec2 a = profil[i], ab = profil[i+1]-a, n = vec2(-ab.y, ab.x);
    float k = n.x*c*d.y+n.y*d.z;
    float x = (dot(n, a)-n.x*c*q.y-n.y*q.z)/(abs(k) < 1e-6 ? 1e-6 : k);
    float l = dot(vec2(c*(q.y+x*d.y), q.z+x*d.z)-a, ab)/dot(ab, ab);
    // le dessus du bracelet s'arrête à ses bords : au-delà, on voit l'intérieur de la boucle
    bool vu = k > 0. || i < 4 || abs(q.x+x*d.x) < 1.01;
    if (vu && x > 0. && x < t && l > -.001 && l < 1.001) t = x;
  }
  return t;
}
void main(){
  vec2 s = v*ech+dec;
  vec3 d = avant[0]+droite[0]*s.x+haut[0]*s.y;
  float t0 = (${CADRAN}-oeil[0].z)/d.z;
  vec3 q = oeil[0]+d*t0;
  float e = abs(q.y)-2.6;
  if (e > 0.) { float y = sign(q.y)*(2.6+e*(q.y > 0. ? bouts.x : bouts.y)); d.y += (y-q.y)/t0; q.y = y; }
  // vu de travers, le bord éloigné de la lunette dépasse du plan du cadran
  vec3 lunette = q+d*((.6-q.z)/d.z);
  if (dot(q.xy, q.xy) > 3.61 && dot(lunette.xy, lunette.xy) < 3.39) q = lunette;
  else if (dot(q.xy, q.xy) > 3.61) {
    float x = toucher(q, d, -1., toucher(q, d, 1., 1e9));
    q += d*(x < 1e8 ? x : (s.y > bords.z ? bords.x : bords.y)-t0);
  }
  gl_FragColor = fondre(lire(q, oeil[1], droite[1], haut[1], avant[1]), lire(q, oeil[2], droite[2], haut[2], avant[2]));
}`;

const PIECES = `${COMMUN}
uniform sampler2D carte; uniform vec2 cases, ici; uniform float force;
float bouge(vec2 q){ return (texture2D(carte, (ici+clamp(q, .01, .99))/cases).r - .50196)*force; }
void main(){
  vec2 q = vec2(.5+.5*v.x, .5-.5*v.y);
  float m = bouge(q); m = bouge(q+vec2(0., (.5-t)*m));
  gl_FragColor = fondre(q-vec2(0., m*t), q+vec2(0., m*(1.-t)));
}`;

/** lumière et transparence, deux octets par point */
export type Pixels = { donnees: Uint8Array; largeur: number; hauteur: number };
export type Image = ImageBitmap | HTMLImageElement | Pixels;
export type Carte = { image: Image; colonnes: number; lignes: number; force: number };

export class Projecteur {
  private textures = new Map<number, WebGLTexture>();
  private u: Record<string, WebGLUniformLocation | null> = {};
  private carte: Carte | null = null;
  perdu = false;

  private constructor(private toile: HTMLCanvasElement, private gl: WebGLRenderingContext) {}

  static creer(toile: HTMLCanvasElement, type: "camera" | "pieces"): Projecteur | null {
    const gl = toile.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false });
    if (!gl) return null;
    const p = new Projecteur(toile, gl);
    if (!p.installer(type === "camera" ? CAMERA : PIECES)) return null;
    // si le téléphone reprend la mémoire graphique, tout est rechargé au retour
    toile.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      p.perdu = true;
      p.textures.clear();
    });
    toile.addEventListener("webglcontextrestored", () => {
      p.perdu = !p.installer(type === "camera" ? CAMERA : PIECES);
      if (p.carte) p.cartographier(p.carte);
    });
    return p;
  }

  private installer(source: string) {
    const { gl } = this;
    const prog = gl.createProgram()!;
    for (const [genre, texte] of [[gl.VERTEX_SHADER, SOMMET], [gl.FRAGMENT_SHADER, source]] as const) {
      const s = gl.createShader(genre)!;
      gl.shaderSource(s, texte);
      gl.compileShader(s);
      gl.attachShader(prog, s);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const p = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(p);
    gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    gl.disable(gl.BLEND);
    for (const n of ["ia", "ib", "t", "oeil", "droite", "haut", "avant", "bouts", "profil", "bords", "ech", "dec", "cote", "carte", "cases", "ici", "force"]) this.u[n] = gl.getUniformLocation(prog, n);
    gl.uniform1i(this.u.ia, 0);
    gl.uniform1i(this.u.ib, 1);
    gl.uniform1i(this.u.carte, 2);
    if (this.u.profil) gl.uniform2fv(this.u.profil, PROFIL.flat());
    return true;
  }

  private texture(image: Image, unite: number) {
    const { gl } = this;
    const x = gl.createTexture()!;
    gl.activeTexture(gl.TEXTURE0 + unite);
    gl.bindTexture(gl.TEXTURE_2D, x);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, image instanceof HTMLImageElement);
    if ("donnees" in image)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE_ALPHA, image.largeur, image.hauteur, 0, gl.LUMINANCE_ALPHA, gl.UNSIGNED_BYTE, image.donnees);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    for (const [k, val] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]])
      gl.texParameteri(gl.TEXTURE_2D, k, val);
    return x;
  }

  poser(i: number, image: Image) {
    if (this.perdu) return;
    this.oter(i);
    this.textures.set(i, this.texture(image, 3));
  }

  oter(i: number) {
    const x = this.textures.get(i);
    if (x) this.gl.deleteTexture(x);
    this.textures.delete(i);
  }

  cartographier(carte: Carte) {
    this.carte = carte;
    this.texture(carte.image, 2);
    this.gl.uniform2f(this.u.cases, carte.colonnes, carte.lignes);
    this.gl.uniform1f(this.u.force, carte.force);
  }

  private preparer(a: number, b: number, t: number) {
    const { gl, toile } = this;
    const x = this.textures.get(a);
    const y = this.textures.get(b);
    if (!x || !y || this.perdu) return false;
    gl.viewport(0, 0, toile.width, toile.height);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, x);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, y);
    gl.uniform1f(this.u.t, t);
    return true;
  }

  /**
   * `vue` : le point de vue voulu ; `ca`, `cb` : ceux des deux images.
   * `cadre` : du pixel affiché vers l'image filmée ; `cote` : grand côté rapporté à la largeur et à la hauteur.
   * `bouts` : longueur des extrémités du bracelet, en haut et en bas.
   */
  camera(a: number, b: number, t: number, vue: Camera, ca: Camera, cb: Camera, bouts: [number, number], cadre: [number, number, number, number], cote: [number, number]) {
    if (!this.preparer(a, b, t)) return false;
    const { gl, u } = this;
    const x = (v: number[], k: number) => v.map((n) => n * k);
    // le point de vue lance des rayons, les deux images les reçoivent : l'échelle est inversée
    gl.uniform3fv(u.oeil, [...vue.centre, ...ca.centre, ...cb.centre]);
    gl.uniform3fv(u.droite, [...x(vue.droite, 1 / vue.focale), ...x(ca.droite, ca.focale), ...x(cb.droite, cb.focale)]);
    gl.uniform3fv(u.haut, [...x(vue.haut, 1 / vue.focale), ...x(ca.haut, ca.focale), ...x(cb.haut, cb.focale)]);
    gl.uniform3fv(u.avant, [...vue.avant, ...ca.avant, ...cb.avant]);
    gl.uniform3fv(u.bords, silhouette(vue));
    gl.uniform2f(u.bouts, bouts[0], bouts[1]);
    gl.uniform2f(u.ech, cadre[0], cadre[1]);
    gl.uniform2f(u.dec, cadre[2], cadre[3]);
    gl.uniform2f(u.cote, cote[0], cote[1]);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    return true;
  }

  pieces(a: number, b: number, t: number) {
    if (!this.carte || !this.preparer(a, b, t)) return false;
    const { gl, u, carte } = this;
    gl.uniform2f(u.ici, a % carte.colonnes, Math.floor(a / carte.colonnes));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    return true;
  }
}
