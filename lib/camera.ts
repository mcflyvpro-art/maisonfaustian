/**
 * La caméra du film d'ouverture, telle qu'elle a été filmée (outils/montre-3d/film.py) :
 * de travers au ras du cadran (u = 0), puis de face et de loin (u = 1).
 * Connaître sa position exacte permet de recomposer n'importe quel instant entre deux images.
 */
export type Format = "p" | "l";
type V3 = [number, number, number];
/** matrice 3 x 3, ligne par ligne */
export type M3 = [number, number, number, number, number, number, number, number, number];
export type Camera = { centre: V3; droite: V3; haut: V3; avant: V3; focale: number };

/** hauteur du cadran et du sol dans le modèle */
export const CADRAN = 0.478;
export const SOL = -0.19;
/** plus grand côté du cadre à la fin du film, en unités du modèle */
export const CADRE: Record<Format, number> = { p: 11.4, l: (6.2 * 1280) / 720 };

const doux = (t: number) => t * t * (3 - 2 * t);
const entre = (a: number, b: number, t: number) => a + (b - a) * t;
const zoom = (a: number, b: number, t: number) => Math.exp(entre(Math.log(a), Math.log(b), t));
const fois = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unite = (a: V3): V3 => {
  const n = Math.hypot(...a);
  return [a[0] / n, a[1] / n, a[2] / n];
};
const croix = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export function camera(format: Format, u: number): Camera {
  const p = format === "p";
  const rad = Math.PI / 180;
  const e = doux(u);
  const a = doux(Math.min(1, u * 1.12));
  const azimut = entre(-131, -90, e) * rad;
  const elevation = entre(23, 90, Math.pow(a, 0.92)) * rad;
  const distance = zoom(4, 160, e);
  const cadre = zoom(p ? 3.5 : 3.7, CADRE[format], e);
  const cible: V3 = [entre(0.1, 0, e), p ? entre(0.3, -0.9, e) : entre(0.1, 0, e), entre(0.52, 0.3, e)];
  const d: V3 = [Math.cos(elevation) * Math.cos(azimut), Math.cos(elevation) * Math.sin(azimut), Math.sin(elevation)];
  const avant: V3 = [-d[0], -d[1], -d[2]];
  const v = avant[1];
  const haut = unite([-avant[0] * v, 1 - avant[1] * v, -avant[2] * v]);
  return {
    centre: [cible[0] + d[0] * distance, cible[1] + d[1] * distance, cible[2] + d[2] * distance],
    droite: unite(croix(avant, haut)),
    haut,
    avant,
    focale: distance / cadre,
  };
}

/** Projection du plan horizontal de hauteur z : (X, Y, 1) du modèle vers l'image, en fraction de son grand côté. */
export function projeter({ centre, droite, haut, avant, focale }: Camera, z: number): M3 {
  const ligne = (v: V3, k: number): V3 => [k * v[0], k * v[1], k * (v[2] * z - fois(v, centre))];
  return [...ligne(droite, focale), ...ligne(haut, focale), ...ligne(avant, 1)] as M3;
}

/** Profil des cornes et du bracelet, du centre vers le bout : (distance, hauteur). Voir `build` dans outils/montre-3d/watch.py. */
export const PROFIL: [number, number][] = (() => {
  const axe: [number, number][] = [[1.935, 0.05], [2.25, 0.06], [2.8, -0.1], [3.45, -0.55], [3.95, -1.25], [4.25, -2.1], [4.32, -3], [4.2, -4]];
  const dessus = axe.map(([y, z], i): [number, number] => {
    const a = axe[Math.max(0, i - 1)];
    const b = axe[Math.min(axe.length - 1, i + 1)];
    const n = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [y - ((b[1] - a[1]) / n) * 0.09, z + ((b[0] - a[0]) / n) * 0.09];
  });
  return [[0, 0.3], [1.6, 0.3], ...dessus];
})();

/** Profondeur des deux points où le bracelet disparaît derrière sa courbe, en haut et en bas, et milieu des deux à l'image. */
export function silhouette({ centre, haut, avant, focale }: Camera): V3 {
  let h = -Infinity;
  let b = Infinity;
  let ph = 0;
  let pb = 0;
  for (const cote of [1, -1])
    for (let i = 0; i + 1 < PROFIL.length; i++)
      for (let k = 0; k < 12; k++) {
        const p: V3 = [
          -centre[0],
          cote * entre(PROFIL[i][0], PROFIL[i + 1][0], k / 12) - centre[1],
          entre(PROFIL[i][1], PROFIL[i + 1][1], k / 12) - centre[2],
        ];
        const d = fois(p, avant);
        const y = (fois(p, haut) / d) * focale;
        if (y > h) [h, ph] = [y, d];
        if (y < b) [b, pb] = [y, d];
      }
  return [ph, pb, (h + b) / 2];
}

export function produit(a: M3, b: M3): M3 {
  const m = [] as number[];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) m.push(a[3 * i] * b[j] + a[3 * i + 1] * b[3 + j] + a[3 * i + 2] * b[6 + j]);
  return m as M3;
}

/** La même projection, pour poser un élément de la page à plat dans la scène. */
export function enCss(m: M3) {
  const k = 1 / m[8];
  const n = (x: number) => (x * k).toFixed(9);
  return `matrix3d(${n(m[0])},${n(m[3])},0,${n(m[6])},${n(m[1])},${n(m[4])},0,${n(m[7])},0,0,1,0,${n(m[2])},${n(m[5])},0,1)`;
}
