import * as T from "three";

/** Le ruban de La Séance : il quitte la bobine du haut, passe dans la fenêtre et s'enroule en bas. Mêmes cotes que le modèle 3D. */
const HAUT: [number, number] = [0, 7.35], BAS: [number, number] = [0, -7.35], G = 9.7, GAL = 0.85, Y = 4.1, R0 = 1.75, R1 = 5.9;
const rayon = (p: number) => Math.sqrt(R0 * R0 + p * (R1 * R1 - R0 * R0));

export class Ruban {
  readonly groupe = new T.Group();
  private tours: { geo: T.BufferGeometry }[] = [];
  private libre = new T.BufferGeometry();
  constructor(matiere: T.Material) {
    const S = 96;
    for (const c of [HAUT, BAS]) {
      const geo = new T.BufferGeometry(), n = (S + 1) * 4, idx: number[] = [];
      geo.setAttribute("position", new T.BufferAttribute(new Float32Array(n * 3), 3));
      geo.setAttribute("normal", new T.BufferAttribute(new Float32Array(n * 3), 3));
      geo.setAttribute("color", new T.BufferAttribute(new Float32Array(n * 3).fill(0.72), 3));
      for (let i = 0; i < S; i++) { const a = i * 4, b = a + 4; idx.push(a, a + 1, b + 1, a, b + 1, b, a + 2, a + 3, b + 3, a + 2, b + 3, b + 2); }
      geo.setIndex(idx);
      const m = new T.Mesh(geo, matiere);
      m.position.set(c[0], c[1], 0);
      m.frustumCulled = false;
      this.tours.push({ geo });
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
    this.remplir(0.62);
  }
  /** `p` : part du ruban encore sur la bobine du haut */
  remplir(p: number) {
    const r = [rayon(p), rayon(1 - p)], S = 96;
    this.tours.forEach(({ geo }, k) => {
      const pos = geo.getAttribute("position") as T.BufferAttribute, nor = geo.getAttribute("normal") as T.BufferAttribute;
      for (let i = 0; i <= S; i++) {
        const a = (i / S) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
        pos.setXYZ(i * 4, R0 * c, R0 * s, 1.4); pos.setXYZ(i * 4 + 1, r[k] * c, r[k] * s, 1.4);
        pos.setXYZ(i * 4 + 2, r[k] * c, r[k] * s, 1.4); pos.setXYZ(i * 4 + 3, r[k] * c, r[k] * s, 0.3);
        nor.setXYZ(i * 4, 0, 0, 1); nor.setXYZ(i * 4 + 1, 0, 0, 1); nor.setXYZ(i * 4 + 2, c, s, 0); nor.setXYZ(i * 4 + 3, c, s, 0);
      }
      pos.needsUpdate = nor.needsUpdate = true;
    });
    const pts: [number, number][] = [];
    for (const [s, c, rr] of [[1, HAUT, r[0]], [-1, BAS, r[1]]] as const) {
      const g = [G - GAL, s * Y], dx = g[0] - c[0], dy = g[1] - c[1];
      const a = Math.atan2(dy, dx) + s * Math.acos(Math.max(-1, Math.min(1, (rr - GAL) / Math.hypot(dx, dy))));
      const q: [number, number][] = [[c[0] + rr * Math.cos(a), c[1] + rr * Math.sin(a)]];
      for (let i = 0; i <= 8; i++) { const b = a * (1 - i / 8); q.push([g[0] + GAL * Math.cos(b), g[1] + GAL * Math.sin(b)]); }
      pts.push(...(s > 0 ? q : q.reverse()));
    }
    const pos = this.libre.getAttribute("position") as T.BufferAttribute;
    pts.forEach(([x, y], i) => { pos.setXYZ(2 * i, x, y, 0.3); pos.setXYZ(2 * i + 1, x, y, 1.4); });
    pos.needsUpdate = true;
    this.libre.computeVertexNormals();
  }
}
