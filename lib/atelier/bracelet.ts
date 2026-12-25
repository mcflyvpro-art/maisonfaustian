import * as T from "three";

/** Le bracelet « pellicule » : le dessin du film 35 mm, ramené à 20 mm de large. Un maillon porte deux perforations. */
export const LARGE = 20;
const E = LARGE / 35;
export const PAS = 4.75 * E * 2;
const DEBUT = 21.6;
const N = 10;

type P2 = [number, number];
const PORTE: P2[] = [[DEBUT - 0.3, -3.2], [31.5, -6.6], [33, -46.4], [0, -46.6]];
const PLAT: P2[] = [[DEBUT - 0.3, -3.2], [27.5, -5.2], [45, -6.2], [98, -6.2]];

/** Profil du bracelet (y, z), mesuré en longueur. `t` : 0 fermé autour du poignet, 1 déroulé à plat. */
export class Chemin {
  private p: P2[] = [];
  private l: number[] = [0];
  constructor(t: number) {
    const C = PORTE.map((a, i) => [a[0] + (PLAT[i][0] - a[0]) * t, a[1] + (PLAT[i][1] - a[1]) * t] as P2);
    const n = 160;
    for (let i = 0; i <= n; i++) {
      const u = i / n, a = 1 - u, q = [a * a * a, 3 * a * a * u, 3 * a * u * u, u * u * u];
      this.p.push([0, 1].map((k) => q.reduce((s, c, j) => s + c * C[j][k], 0)) as P2);
      if (i) this.l.push(this.l[i - 1] + Math.hypot(this.p[i][0] - this.p[i - 1][0], this.p[i][1] - this.p[i - 1][1]));
    }
  }
  get longueur() { return this.l[this.l.length - 1]; }
  /** point et direction à la distance `d` ; au-delà du milieu, le chemin remonte de l'autre côté du poignet */
  a(d: number, ferme = true): { y: number; z: number; ty: number; tz: number } {
    const L = this.longueur;
    if (d > L) {
      const n = this.p.length;
      if (!ferme) {
        const ty = (this.p[n - 1][0] - this.p[n - 2][0]), tz = this.p[n - 1][1] - this.p[n - 2][1], h = Math.hypot(ty, tz);
        return { y: this.p[n - 1][0] + (ty / h) * (d - L), z: this.p[n - 1][1] + (tz / h) * (d - L), ty: ty / h, tz: tz / h };
      }
      const m = this.a(2 * L - d);
      return { y: -m.y, z: m.z, ty: m.ty, tz: -m.tz };
    }
    let i = 1;
    while (i < this.l.length - 1 && this.l[i] < d) i++;
    const q = (d - this.l[i - 1]) / (this.l[i] - this.l[i - 1]), a = this.p[i - 1], b = this.p[i], h = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return { y: a[0] + (b[0] - a[0]) * q, z: a[1] + (b[1] - a[1]) * q, ty: (b[0] - a[0]) / h, tz: (b[1] - a[1]) / h };
  }
}

const M = new T.Matrix4();

/** Bracelet en acier : dix maillons de chaque côté, et le fermoir. */
export class Acier {
  readonly groupe = new T.Group();
  private inst: T.InstancedMesh[] = [];
  private fermoir: T.Object3D;
  constructor(maillon: T.Object3D, attache: T.Object3D, fermoir: T.Object3D) {
    maillon.traverse((o) => {
      const m = o as T.Mesh;
      if (!m.isMesh) return;
      const i = new T.InstancedMesh(m.geometry, m.material, N * 2);
      i.frustumCulled = false;
      this.inst.push(i);
      this.groupe.add(i);
    });
    const autre = attache.clone();
    autre.rotation.z = Math.PI;
    attache.position.z = autre.position.z = -0.35;
    this.fermoir = fermoir;
    this.groupe.add(attache, autre, fermoir);
    this.plier(0);
  }
  plier(t: number) {
    const c = new Chemin(t);
    let k = 0;
    for (const s of [1, -1])
      for (let i = 0; i < N; i++) {
        const q = c.a(PAS * (i + 0.5) + 0.06, false), w = 1 - 0.2 * ((i + 0.5) / N);
        poser(M, q, s, w);
        this.inst.forEach((m) => m.setMatrixAt(k, M));
        k++;
      }
    this.inst.forEach((m) => { m.instanceMatrix.needsUpdate = true; });
    poser(M, c.a(PAS * N + 8.7, false), 1, 1);
    this.fermoir.matrixAutoUpdate = false;
    this.fermoir.matrix.copy(M);
  }
}

/** `z` de la pièce vers l'extérieur du poignet, `y` le long du chemin. */
function poser(m: T.Matrix4, q: { y: number; z: number; ty: number; tz: number }, s: number, w: number) {
  const ny = -q.tz, nz = q.ty; // normale vers l'extérieur
  m.set(w * s, 0, 0, 0, 0, s * q.ty, s * ny, s * (q.y + ny * 2), 0, q.tz, nz, q.z + nz * 2, 0, 0, 0, 1);
}

const CUIR = { noir: 0.026, gris: 0.13, blanc: 0.62 };
export type Cuir = keyof typeof CUIR;

/** Bracelet en cuir : les mêmes perforations, percées dans le cuir, et les images marquées en creux. */
export class Perfore {
  readonly groupe = new T.Group();
  private brins: { geo: T.BufferGeometry; s: number; L: number }[] = [];
  private boucle: T.Mesh;
  readonly matiere: T.MeshPhysicalMaterial;
  constructor(poli: T.Material) {
    this.matiere = new T.MeshPhysicalMaterial({ roughness: 0.58, metalness: 0, side: T.DoubleSide });
    this.matiere.specularIntensity = 0.55;
    this.matiere.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec2 plan; varying vec2 vPlan; varying vec3 vAxeX; varying vec3 vAxeY;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvPlan = plan; vAxeX = normalMatrix * vec3(1.0, 0.0, 0.0); vAxeY = normalMatrix * vec3(0.0, 1.0, 0.0);");
      s.fragmentShader = s.fragmentShader
        .replace("#include <common>", /* glsl */ `#include <common>
          varying vec2 vPlan; varying vec3 vAxeX; varying vec3 vAxeY;
          float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
          float g2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
          float cadre(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }`)
        .replace("#include <color_fragment>", /* glsl */ `
          float pp = ${(PAS / 2).toFixed(4)}; vec2 tr = vec2(abs(vPlan.x) - ${(LARGE / 2 - 2.01 * E - (2.79 * E) / 2).toFixed(4)}, mod(vPlan.y, pp) - pp * 0.5);
          float trou = cadre(tr, vec2(${((2.79 * E) / 2).toFixed(4)}, ${((1.98 * E) / 2).toFixed(4)}), 0.3);
          if (trou < 0.0 && vPlan.y > 0.2) discard;
          vec2 im = vec2(vPlan.x, mod(vPlan.y, pp * 2.0) - pp); float creux = cadre(im, vec2(${(11 * E).toFixed(4)}, pp - 0.42), 0.7);
          float px = fwidth(vPlan.x) + fwidth(vPlan.y); float vu = 1.0 - smoothstep(0.25, 0.9, px);
          float ligne = exp(-creux * creux * 26.0) * vu; float bord = (1.0 - smoothstep(0.0, 0.16 + px, trou)) * vu;
          diffuseColor.rgb *= (1.0 - 0.5 * ligne) * (1.0 - 0.55 * bord) * (0.86 + 0.28 * g2(vPlan * 2.4));`)
        .replace("#include <normal_fragment_maps>", /* glsl */ `
          float fin = 1.0 - smoothstep(0.08, 0.32, px);
          vec2 gr = vec2(g2(vPlan * 7.0) - g2(vPlan * 7.0 + vec2(0.35, 0.0)), g2(vPlan * 7.0) - g2(vPlan * 7.0 + vec2(0.0, 0.35))) * 0.7 * fin;
          float dc = clamp(creux * 6.0, -1.0, 1.0); vec2 pente = normalize(im + 1e-4) * (-dc * ligne) * 0.9;
          normal = normalize(normal + mat3(normalize(vAxeX), normalize(vAxeY), normalize(cross(vAxeX, vAxeY))) * vec3(gr + pente, 0.0) * (gl_FrontFacing ? 1.0 : -1.0));`);
    };
    for (const [s, L] of [[1, 62], [-1, 92]] as const) {
      const geo = new T.BufferGeometry(), I = 90, J = 18, idx: number[] = [];
      geo.setAttribute("position", new T.BufferAttribute(new Float32Array((I + 1) * J * 3), 3));
      geo.setAttribute("plan", new T.BufferAttribute(new Float32Array((I + 1) * J * 2), 2));
      for (let i = 0; i < I; i++) for (let j = 0; j < J; j++) { const a = i * J + j, b = i * J + ((j + 1) % J), c = a + J, d = b + J; if (s > 0) idx.push(a, b, d, a, d, c); else idx.push(a, d, b, a, c, d); }
      geo.setIndex(idx);
      const m = new T.Mesh(geo, this.matiere);
      m.frustumCulled = false;
      this.brins.push({ geo, s, L });
      this.groupe.add(m);
    }
    const f = new T.Shape(), rr = (p: T.Path, w: number, h: number, r: number) => { p.moveTo(-w + r, -h).lineTo(w - r, -h).quadraticCurveTo(w, -h, w, -h + r).lineTo(w, h - r).quadraticCurveTo(w, h, w - r, h).lineTo(-w + r, h).quadraticCurveTo(-w, h, -w, h - r).lineTo(-w, -h + r).quadraticCurveTo(-w, -h, -w + r, -h); };
    rr(f, 10.2, 5.4, 2); const trou = new T.Path(); rr(trou, 8.1, 3.3, 0.9); f.holes.push(trou);
    this.boucle = new T.Mesh(new T.ExtrudeGeometry(f, { depth: 0.9, bevelEnabled: true, bevelSize: 0.35, bevelThickness: 0.35, bevelSegments: 3, curveSegments: 10 }), poli);
    this.boucle.geometry.setAttribute("color", new T.BufferAttribute(new Float32Array(this.boucle.geometry.getAttribute("position").count * 3).fill(1), 3));
    this.boucle.matrixAutoUpdate = false;
    this.groupe.add(this.boucle);
    this.plier(0);
  }
  jeter() { this.brins.forEach((b) => b.geo.dispose()); this.boucle.geometry.dispose(); this.matiere.dispose(); }
  couleur(c: Cuir) {
    this.matiere.color.setRGB(CUIR[c], CUIR[c], CUIR[c]);
    this.matiere.roughness = c === "noir" ? 0.46 : 0.7;
    this.matiere.specularIntensity = c === "noir" ? 1 : 0.55;
  }
  plier(t: number) {
    const c = new Chemin(t), ferme = 1 - t;
    for (const { geo, s, L } of this.brins) {
      const pos = geo.getAttribute("position") as T.BufferAttribute, plan = geo.getAttribute("plan") as T.BufferAttribute, J = 18, I = pos.count / J - 1;
      for (let i = 0; i <= I; i++) {
        const u = i / I, d = -5 + (L + 5) * u, larg = (LARGE / 2) * (1 - 0.19 * Math.min(1, Math.max(0, d) / 50)), pointe = s < 0 && u > 0.93 ? Math.sqrt(Math.max(0, 1 - ((u - 0.93) / 0.07) ** 2)) : 1;
        const e = 3.1 - 1.2 * Math.min(1, Math.max(0, d) / 26), W = larg * Math.max(pointe, 0.02);
        for (let j = 0; j < J; j++) {
          const haut = j < 11, x = haut ? -W + (2 * W * j) / 10 : W - (2 * W * (j - 11)) / 6, f = Math.abs(x) / Math.max(W, 0.01);
          const h = haut ? (f > 0.99 ? -0.55 : -0.0068 * x * x - 0.2 * f ** 6) : -e + 0.25 * (f > 0.99 ? 1 : 0);
          let y: number, z: number;
          if (d < 0) { const y0 = Math.sqrt(19.46 ** 2 - Math.min(x * x, 300)) - 0.5; y = y0 + (DEBUT - y0) * (1 + d / 5); z = -0.35 + h - 0.0 * d; const ny = 0.14; y += ny * h * 0; }
          else {
            const q = c.a(d, ferme > 0.5), ny = -q.tz, nz = q.ty, dessus = s < 0 ? 2.4 * ferme * T.MathUtils.smoothstep(d, 38, 56) : 0;
            y = q.y + ny * (2 + h + dessus); z = q.z + nz * (2 + h + dessus);
          }
          pos.setXYZ(i * J + j, x * s, y * s, z);
          plan.setXY(i * J + j, x, d);
        }
      }
      pos.needsUpdate = plan.needsUpdate = true;
      geo.computeVertexNormals();
    }
    poser(M, c.a(58.5, false), 1, 1);
    M.multiply(new T.Matrix4().makeTranslation(0, 0, -0.9));
    this.boucle.matrix.copy(M);
  }
}
