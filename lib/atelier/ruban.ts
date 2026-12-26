import * as T from "three";

/** Le film de La Séance : il quitte la bobine du haut, passe sur deux galets et s'enroule en bas. Mêmes cotes que le modèle 3D. */
type P2 = [number, number];
const HAUT: P2 = [0, 8.72], BAS: P2 = [-7.55, -4.36], GAL = 0.82, R0 = 1.5, R1 = 6.6, Z0 = 0.36, Z1 = 1.05;
/** L'axe de symétrie du cadran, du balancier vers dix heures. */
const AXE: P2 = [-0.866, 0.5];
const TH = (39.5 * Math.PI) / 180;
const G1: P2 = [-12.45 * Math.sin(TH), 12.45 * Math.cos(TH)];
const D = G1[0] * AXE[0] + G1[1] * AXE[1];
const G2: P2 = [2 * D * AXE[0] - G1[0], 2 * D * AXE[1] - G1[1]];
/** la part de film sur la bobine du haut, sur les photos */
export const PLEIN = 0.79;
const rayon = (p: number) => Math.sqrt(R0 * R0 + p * (R1 * R1 - R0 * R0));

/** La droite qui touche deux cercles, chacun du côté demandé. */
function tangente(c0: P2, r0: number, s0: number, c1: P2, r1: number, s1: number): [P2, P2] {
  const dx = c1[0] - c0[0], dy = c1[1] - c0[1], q = Math.atan2(dy, dx) + Math.acos((s0 * r0 - s1 * r1) / Math.hypot(dx, dy));
  return [[c0[0] + s0 * r0 * Math.cos(q), c0[1] + s0 * r0 * Math.sin(q)], [c1[0] + s1 * r1 * Math.cos(q), c1[1] + s1 * r1 * Math.sin(q)]];
}
function arc(c: P2, de: number, a: number): P2[] {
  const d = ((((a - de + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI;
  return Array.from({ length: 9 }, (_, i) => [c[0] + GAL * Math.cos(de + (d * i) / 8), c[1] + GAL * Math.sin(de + (d * i) / 8)]);
}

export class Ruban {
  readonly groupe = new T.Group();
  private tours: T.BufferGeometry[] = [];
  private libre = new T.BufferGeometry();
  constructor(matiere: T.Material) {
    const S = 96;
    for (const c of [HAUT, BAS]) {
      const geo = new T.BufferGeometry(), n = (S + 1) * 4, idx: number[] = [];
      geo.setAttribute("position", new T.BufferAttribute(new Float32Array(n * 3), 3));
      geo.setAttribute("normal", new T.BufferAttribute(new Float32Array(n * 3), 3));
      geo.setAttribute("color", new T.BufferAttribute(new Float32Array(n * 3).fill(0.78), 3));
      for (let i = 0; i < S; i++) { const a = i * 4, b = a + 4; idx.push(a, a + 1, b + 1, a, b + 1, b, a + 2, a + 3, b + 3, a + 2, b + 3, b + 2); }
      geo.setIndex(idx);
      const m = new T.Mesh(geo, matiere);
      m.position.set(c[0], c[1], 0);
      m.frustumCulled = false;
      m.receiveShadow = true;
      this.tours.push(geo);
      this.groupe.add(m);
    }
    const n = 20 * 2, idx: number[] = [];
    this.libre.setAttribute("position", new T.BufferAttribute(new Float32Array(n * 3), 3));
    this.libre.setAttribute("color", new T.BufferAttribute(new Float32Array(n * 3).fill(1), 3));
    for (let i = 0; i < 19; i++) idx.push(2 * i, 2 * i + 1, 2 * i + 3, 2 * i, 2 * i + 3, 2 * i + 2);
    this.libre.setIndex(idx);
    const m = new T.Mesh(this.libre, matiere);
    m.frustumCulled = false;
    this.groupe.add(m);
    this.remplir(PLEIN);
  }
  /** `p` : part du film encore sur la bobine du haut */
  remplir(p: number) {
    const r = [rayon(p), rayon(1 - p)], S = 96;
    this.tours.forEach((geo, k) => {
      const pos = geo.getAttribute("position") as T.BufferAttribute, nor = geo.getAttribute("normal") as T.BufferAttribute;
      for (let i = 0; i <= S; i++) {
        const a = (i / S) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
        pos.setXYZ(i * 4, R0 * c, R0 * s, Z1); pos.setXYZ(i * 4 + 1, r[k] * c, r[k] * s, Z1);
        pos.setXYZ(i * 4 + 2, r[k] * c, r[k] * s, Z1); pos.setXYZ(i * 4 + 3, r[k] * c, r[k] * s, Z0);
        nor.setXYZ(i * 4, 0, 0, 1); nor.setXYZ(i * 4 + 1, 0, 0, 1); nor.setXYZ(i * 4 + 2, c, s, 0); nor.setXYZ(i * 4 + 3, c, s, 0);
      }
      pos.needsUpdate = nor.needsUpdate = true;
    });
    const dehors = Math.atan2(AXE[1], AXE[0]), vers = (c: P2, q: P2) => Math.atan2(q[1] - c[1], q[0] - c[0]);
    const [a0, a1] = tangente(HAUT, r[0], -1, G1, GAL, 1), [b0, b1] = tangente(G2, GAL, 1, BAS, r[1], -1);
    const pts = [a0, ...arc(G1, vers(G1, a1), dehors), ...arc(G2, dehors, vers(G2, b0)), b1];
    const pos = this.libre.getAttribute("position") as T.BufferAttribute;
    pts.forEach(([x, y], i) => { pos.setXYZ(2 * i, x, y, Z0); pos.setXYZ(2 * i + 1, x, y, Z1); });
    pos.needsUpdate = true;
    this.libre.computeVertexNormals();
  }
}
