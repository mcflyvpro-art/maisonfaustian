import * as T from "three";

/** Le bracelet « pellicule » : le dessin du film 35 mm, ramené à 20 mm de large. Un maillon porte deux perforations. */
export const LARGE = 20;
const E = LARGE / 35;
export const PAS = 4.75 * E * 2;
const N = 10;
/** la barrette qui tient le cuir, entre les cornes */
const BARRETTE = { y: 20.95, z: -3.95, r: 1.35 };

type P2 = [number, number];
type Trace = { porte: P2[]; plat: P2[] };
/** Le dessous du bracelet, de la boîte au fermoir. L'acier part de son maillon d'attache, le cuir de sa barrette. */
const ACIER: Trace = { porte: [[23.5, -5.12], [31.8, -9.3], [33.2, -47.2], [0, -47.6]], plat: [[23.5, -5.12], [28.5, -7.6], [42, -9.6], [98, -9.6]] };
const CUIRS: Trace = { porte: [[20.95, -5.3], [31.5, -9.2], [33, -47], [0, -47.4]], plat: [[20.95, -5.3], [26.5, -7.6], [40, -9.6], [98, -9.6]] };

/** Profil du bracelet (y, z), mesuré en longueur. `t` : 0 fermé autour du poignet, 1 déroulé à plat. */
export class Chemin {
  private p: P2[] = [];
  private l: number[] = [0];
  constructor(t: number, { porte, plat }: Trace) {
    const C = porte.map((a, i) => [a[0] + (plat[i][0] - a[0]) * t, a[1] + (plat[i][1] - a[1]) * t] as P2);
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
    this.fermoir = fermoir;
    this.groupe.add(attache, autre, fermoir);
    this.plier(0);
  }
  plier(t: number) {
    const c = new Chemin(t, ACIER);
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

type Ton = [number, number, number];
/** cuir, fil de couture, tranche peinte, doublure : couleurs linéaires */
const CUIR: Record<"noir" | "marron" | "blanc", { cuir: Ton; fil: Ton; tranche: Ton; doublure: Ton; grain: number }> = {
  noir: { cuir: [0.0155, 0.0142, 0.0135], fil: [0.085, 0.08, 0.075], tranche: [0.007, 0.0065, 0.006], doublure: [0.088, 0.064, 0.05], grain: 1 },
  marron: { cuir: [0.165, 0.06, 0.0215], fil: [0.56, 0.39, 0.23], tranche: [0.03, 0.012, 0.0055], doublure: [0.285, 0.158, 0.082], grain: 1 },
  blanc: { cuir: [0.78, 0.745, 0.68], fil: [0.86, 0.83, 0.77], tranche: [0.46, 0.43, 0.385], doublure: [0.56, 0.44, 0.32], grain: 0.45 },
};
export type Cuir = keyof typeof CUIR;
/** un point de couture par perforation du film 35 mm */
const POINT = PAS / 2;
const HAUT = 30, BAS = 6, J = HAUT + BAS;
const largeur = (d: number) => LARGE - 4 * Math.min(1, Math.max(0, d) / 62);
const epaisseur = (d: number) => {
  const e = (a: number, b: number, t: number) => a + (b - a) * T.MathUtils.smoothstep(t, 0, 1);
  return d < 9 ? e(2.7, 3.75, Math.max(0, d) / 9) : e(3.75, 2.35, (d - 9) / 44);
};

/** Bracelet en veau : bombé, cousu à deux fils, la tranche peinte. Le grain et la couture sont dessinés à la bonne taille quel que soit le zoom. */
export class Veau {
  readonly groupe = new T.Group();
  private brins: { geo: T.BufferGeometry; s: number; L: number }[] = [];
  private boucle: T.Mesh;
  private passants: { m: T.Mesh; d: number }[] = [];
  private bord: T.MeshPhysicalMaterial;
  private u = { uFil: { value: new T.Color() }, uTranche: { value: new T.Color() }, uDoublure: { value: new T.Color() }, uGrain: { value: 1 } };
  readonly matiere: T.MeshPhysicalMaterial;
  constructor(poli: T.Material) {
    this.matiere = new T.MeshPhysicalMaterial({ roughness: 0.46, metalness: 0, side: T.DoubleSide, clearcoat: 0.16, clearcoatRoughness: 0.34 });
    this.matiere.specularIntensity = 0.8;
    this.bord = new T.MeshPhysicalMaterial({ roughness: 0.4, metalness: 0, clearcoat: 0.25, clearcoatRoughness: 0.3 });
    this.matiere.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, this.u);
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 plan; varying vec4 vPlan;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvPlan = plan;");
      s.fragmentShader = s.fragmentShader
        .replace("#include <common>", /* glsl */ `#include <common>
          varying vec4 vPlan; uniform vec3 uFil; uniform vec3 uTranche; uniform vec3 uDoublure; uniform float uGrain;
          vec2 h22(vec2 p) { vec3 a = fract(p.xyx * vec3(0.1031, 0.1030, 0.0973)); a += dot(a, a.yzx + 33.33); return fract((a.xx + a.yz) * a.zy); }
          float g2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h22(i).x, h22(i + vec2(1, 0)).x, f.x), mix(h22(i + vec2(0, 1)).x, h22(i + vec2(1, 1)).x, f.x), f.y); }
          // les cellules du cuir : 0 dans les sillons, 1 au milieu
          float cellules(vec2 p) { vec2 n = floor(p), f = fract(p); float a = 8.0, b = 8.0; for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(i, j); float d = length(g + h22(n + g) - f); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return smoothstep(0.0, 0.32, b - a); }`)
        .replace("#include <color_fragment>", /* glsl */ `
          vec2 pc = vPlan.xy; float px = max(length(dFdx(pc)), length(dFdy(pc))); float rive = vPlan.z - abs(pc.x);
          float dessus = step(vPlan.w, 0.5); float dessousC = step(1.5, vPlan.w);
          vec2 tordu = pc + 0.5 * vec2(g2(pc * 0.9), g2(pc * 0.9 + 31.0));
          float net1 = 1.0 - smoothstep(0.16, 0.5, px), net2 = 1.0 - smoothstep(0.06, 0.2, px);
          float c1 = mix(0.8, cellules(tordu * 2.05), net1), c2 = mix(0.8, cellules(tordu * 5.2), net2), onde = g2(pc * 0.32);
          // la couture, à deux millimètres du bord
          float sens = sign(pc.x); vec2 q = vec2(rive - 2.05, mod(pc.y - 1.2, ${POINT.toFixed(4)}) - ${(POINT / 2).toFixed(4)});
          q = mat2(0.988, 0.156 * sens, -0.156 * sens, 0.988) * q; float cousu = max(dessus, dessousC) * step(1.2, pc.y);
          float capsule = length(vec2(q.x, max(abs(q.y) - 0.74, 0.0))); float fil = (1.0 - smoothstep(0.32 - px * 0.5, 0.32 + px * 0.6, capsule)) * cousu;
          float trou = (1.0 - smoothstep(0.1, 0.34, length(vec2(q.x, abs(q.y) - 1.12)))) * cousu; float ombreFil = (1.0 - smoothstep(0.3, 0.72, capsule)) * cousu;
          float sillon = exp(-pow((rive - 2.05) / 0.5, 2.0)) * dessus;
          vec3 peau = diffuseColor.rgb * mix(1.0, 0.72 + 0.28 * c1, uGrain) * mix(1.0, 0.8 + 0.4 * onde, uGrain) * mix(1.1, 0.72, smoothstep(4.0, 10.0, abs(pc.x)) * uGrain);
          peau *= 1.0 - 0.42 * ombreFil; peau *= 1.0 - 0.7 * trou;
          vec3 torsade = uFil * (0.78 + 0.32 * sin((q.y * 1.0 + q.x * 1.3) * 11.0) * (1.0 - smoothstep(0.08, 0.2, px)));
          // l'intérieur : un veau naturel, ses nuages, ses pores, plus sombre au bord et sous le fil
          float d1 = mix(0.85, cellules(tordu * 1.7 + 40.0), net1), pores = mix(1.0, smoothstep(0.02, 0.2, length(fract(tordu * 1.25) - 0.5 - 0.3 * (h22(floor(tordu * 1.25)) - 0.5))), net1);
          vec3 dedans = uDoublure * (0.66 + 0.6 * g2(pc * vec2(0.13, 0.1) + 7.0)) * (0.84 + 0.32 * g2(pc * vec2(0.34, 0.7) + 3.0)) * (0.8 + 0.2 * d1) * (0.82 + 0.18 * pores) * mix(1.06, 0.6, smoothstep(5.6, 10.2, abs(pc.x))) * (1.0 - 0.4 * ombreFil) * (1.0 - 0.6 * trou);
          diffuseColor.rgb = mix(mix(mix(peau, torsade, fil), uTranche, (1.0 - dessus) * (1.0 - dessousC)), mix(dedans, torsade * 0.92, fil), dessousC);
          float relief = dessus * ((c1 * 0.05 * net1 + c2 * 0.018 * net2) * uGrain * (1.0 - fil) + onde * 0.16 - sillon * 0.16 + fil * sqrt(max(0.0, 0.1 - capsule * capsule)) * 1.1 - trou * 0.12)
            + dessousC * (d1 * 0.045 * net1 + pores * 0.03 * net1 + g2(pc * vec2(0.4, 1.0)) * 0.2 * (1.0 - fil) + fil * sqrt(max(0.0, 0.1 - capsule * capsule)) * 1.1 - trou * 0.12);`)
        .replace("#include <roughnessmap_fragment>", "float roughnessFactor = roughness; roughnessFactor = mix(roughnessFactor + 0.16 * (1.0 - c1) * net1, 0.72, fil);")
        .replace("#include <normal_fragment_maps>", /* glsl */ `
          { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float dt = dot(sx, r1);
            vec3 gr = sign(dt) * (dFdx(relief) * r1 + dFdy(relief) * r2); normal = normalize(abs(dt) * normal - clamp(gr, -abs(dt) * 1.4, abs(dt) * 1.4)); }`);
    };
    for (const [s, L] of [[1, 62], [-1, 96]] as const) {
      const geo = new T.BufferGeometry(), I = 130, idx: number[] = [];
      geo.setAttribute("position", new T.BufferAttribute(new Float32Array((I + 1) * J * 3), 3));
      geo.setAttribute("plan", new T.BufferAttribute(new Float32Array((I + 1) * J * 4), 4));
      for (let i = 0; i < I; i++) for (let j = 0; j < J; j++) { const a = i * J + j, b = i * J + ((j + 1) % J), c = a + J, d = b + J; if (s > 0) idx.push(a, b, d, a, d, c); else idx.push(a, d, b, a, c, d); }
      geo.setIndex(idx);
      const m = new T.Mesh(geo, this.matiere);
      m.frustumCulled = false;
      this.brins.push({ geo, s, L });
      this.groupe.add(m);
    }
    const rr = <P extends T.Path>(p: P, w: number, h: number, r: number, y = 0) => { p.moveTo(-w + r, y - h).lineTo(w - r, y - h).quadraticCurveTo(w, y - h, w, y - h + r).lineTo(w, y + h - r).quadraticCurveTo(w, y + h, w - r, y + h).lineTo(-w + r, y + h).quadraticCurveTo(-w, y + h, -w, y + h - r).lineTo(-w, y - h + r).quadraticCurveTo(-w, y - h, -w + r, y - h); return p; };
    const blanc = (g: T.BufferGeometry) => { g.setAttribute("color", new T.BufferAttribute(new Float32Array(g.getAttribute("position").count * 3).fill(1), 3)); return g; };
    // la boucle : un arceau rond et son ardillon
    const arceau = rr(new T.Shape(), 9.9, 6.4, 4.2); arceau.holes.push(rr(new T.Path(), 8.5, 5, 2.6));
    this.boucle = new T.Mesh(blanc(new T.ExtrudeGeometry(arceau, { depth: 0.8, bevelEnabled: true, bevelSize: 0.5, bevelThickness: 0.5, bevelSegments: 4, curveSegments: 12 })), poli);
    this.boucle.add(new T.Mesh(blanc(new T.CapsuleGeometry(0.62, 10.5, 6, 14).translate(0, 1.2, 1.7)), poli));
    this.boucle.matrixAutoUpdate = false;
    this.groupe.add(this.boucle);
    for (const d of [49, 38]) {
      const w = largeur(d) / 2 + 0.35, f = rr(new T.Shape(), w + 0.95, 3.5, 1.3); f.holes.push(rr(new T.Path(), w, 2.55, 0.7));
      const m = new T.Mesh(new T.ExtrudeGeometry(f, { depth: 4, bevelEnabled: true, bevelSize: 0.22, bevelThickness: 0.22, bevelSegments: 2, curveSegments: 6 }).translate(0, 0, -2), this.bord);
      m.matrixAutoUpdate = false;
      this.passants.push({ m, d });
      this.groupe.add(m);
    }
    this.plier(0);
  }
  jeter() { this.brins.forEach((b) => b.geo.dispose()); this.passants.forEach((p) => p.m.geometry.dispose()); this.boucle.traverse((o) => (o as T.Mesh).geometry?.dispose()); this.matiere.dispose(); this.bord.dispose(); }
  couleur(c: Cuir) {
    const t = CUIR[c];
    this.matiere.color.setRGB(...t.cuir);
    this.bord.color.setRGB(...(c === "blanc" ? t.cuir : t.cuir.map((x) => x * 0.8) as Ton));
    this.u.uFil.value.setRGB(...t.fil); this.u.uTranche.value.setRGB(...t.tranche); this.u.uDoublure.value.setRGB(...t.doublure);
    this.u.uGrain.value = t.grain;
  }
  plier(t: number) {
    const c = new Chemin(t, CUIRS), ferme = 1 - t, clos = ferme > 0.5;
    for (const { geo, s, L } of this.brins) {
      const pos = geo.getAttribute("position") as T.BufferAttribute, plan = geo.getAttribute("plan") as T.BufferAttribute, I = pos.count / J - 1, monte = 2 * c.longueur - 62 - 10;
      for (let i = 0; i <= I; i++) {
        const u = i / I, d = -4.4 + (L + 4.4) * (s < 0 ? 1 - (1 - u) ** 1.35 : u), dd = Math.max(0, d), bout = s < 0 && d > L - 9 ? Math.sqrt(Math.max(0.0006, 1 - ((d - L + 9) / 9) ** 2.4)) : 1;
        const W0 = largeur(dd) / 2, W = W0 * bout, e = epaisseur(dd), eb = Math.min(e, 1.65);
        const q = c.a(dd, clos), ny = -q.tz, nz = q.ty, leve = s < 0 ? 2.7 * ferme * T.MathUtils.smoothstep(d, monte, monte + 12) : 0;
        for (let j = 0; j < J; j++) {
          let x: number, h: number, zone: number;
          if (j < HAUT) {
            const k = -1 + (2 * j) / (HAUT - 1), a = 1 - (1 - Math.abs(k)) ** 1.5;
            x = Math.sign(k) * a * W;
            const r = W - Math.abs(x), dome = eb + (e - eb) * (1 - a ** 2.3), arr = 0.42;
            h = dome - (arr - Math.sqrt(Math.max(0, arr * arr - (arr - Math.min(r, arr)) ** 2)));
            zone = j === 0 || j === HAUT - 1 ? 1 : 0;
          } else {
            const k = (j - HAUT) / (BAS - 1);
            x = W * (1 - 2 * k); h = 0; zone = k === 0 || k === 1 ? 1 : 2;
          }
          h += leve;
          let y: number, z: number;
          if (d < 0) { const tour = (-d / 4.4) * (Math.PI / 2); y = BARRETTE.y - BARRETTE.r * Math.sin(tour); z = BARRETTE.z + ((h / 2.7) * 2 - 1) * BARRETTE.r * Math.cos(tour); }
          else { y = q.y + ny * h; z = q.z + nz * h; }
          pos.setXYZ(i * J + j, x * s, y * s, z);
          plan.setXYZW(i * J + j, x, d, W, zone);
        }
      }
      pos.needsUpdate = plan.needsUpdate = true;
      geo.computeVertexNormals();
    }
    poser(M, c.a(66, false), 1, 1);
    this.boucle.matrix.copy(M).multiply(new T.Matrix4().makeTranslation(0, 0, -1.2));
    for (const { m, d } of this.passants) {
      const q = c.a(d, false), ny = -q.tz, nz = q.ty, h = 2.5;
      m.matrix.set(1, 0, 0, 0, 0, ny, q.ty, q.y + ny * h, 0, nz, q.tz, q.z + nz * h, 0, 0, 0, 1);
    }
  }
}
