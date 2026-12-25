import type { Vue } from "./index";

type Cle = Vue & { t: number; cible: [number, number, number] };

/** Le chemin de la caméra : au ras de la croix de Malte, puis on recule jusqu'à voir la montre entière. */
export const CHEMIN: Cle[] = [
  { t: 0, yaw: -28, pitch: 50, taille: 23, cible: [-1.2, -4.6, 0.6] },
  { t: 0.34, yaw: 16, pitch: 44, taille: 27, cible: [0.4, -2.4, 0.6] },
  { t: 0.68, yaw: 8, pitch: 22, taille: 42, cible: [0, -0.6, 0] },
  { t: 1, yaw: 0, pitch: 0, taille: 62, cible: [0, 0, 0] },
];
const lire = (k: Cle) => [k.yaw, k.pitch, Math.log(k.taille), ...k.cible];

/** Courbe lisse qui passe par chaque étape, sans arrêt entre elles. `forme` : largeur de la scène sur sa hauteur. */
export function etape(t: number, forme = 1.6): Vue {
  const u = Math.min(1, Math.max(0, t));
  let i = 0;
  while (i < CHEMIN.length - 2 && u > CHEMIN[i + 1].t) i++;
  const a = CHEMIN[i], b = CHEMIN[i + 1], h = b.t - a.t, x = (u - a.t) / h;
  const pente = (j: number) => {
    if (!j || j === CHEMIN.length - 1) return lire(CHEMIN[j]).map(() => 0);
    const p = lire(CHEMIN[j - 1]), n = lire(CHEMIN[j + 1]), d = CHEMIN[j + 1].t - CHEMIN[j - 1].t;
    return p.map((v, k) => (n[k] - v) / d);
  };
  const A = lire(a), B = lire(b), ma = pente(i), mb = pente(i + 1), x2 = x * x, x3 = x2 * x;
  const v = A.map((_, k) => (2 * x3 - 3 * x2 + 1) * A[k] + (x3 - 2 * x2 + x) * h * ma[k] + (-2 * x3 + 3 * x2) * B[k] + (x3 - x2) * h * mb[k]);
  const r = (1 - u) ** 2;
  // sur un écran large on part d'un peu plus haut, pour voir l'écran blanc en entier ; sur une tablette debout on recule un peu plus
  const recul = forme >= 1 ? 1 + 0.08 * r : forme > 0.62 ? 1 + 0.3 * u : 1;
  return { yaw: v[0], pitch: v[1], taille: Math.exp(v[2]) * recul, cible: [v[3], v[4] + (forme >= 1 ? 2.5 * r : 0), v[5]] };
}
