import type { Lumiere } from "./montres";

// Clarté (0 à 255) d'une facette polie selon son orientation, tous les 7,5 degrés.
// Mesurée sur les images de studio, pour que les aiguilles accrochent la même lumière que la montre.
const TABLES: Record<Lumiere, number[]> = {
  garoupe: [87, 97, 104, 104, 99, 88, 75, 63, 56, 53, 51, 51, 50, 50, 50, 50, 51, 51, 53, 55, 60, 67, 77, 90, 102, 112, 120, 125, 127, 126, 122, 116, 107, 96, 85, 77, 72, 70, 71, 76, 90, 103, 103, 93, 87, 83, 80, 81],
  esterel: [251, 254, 254, 254, 250, 240, 221, 194, 171, 157, 151, 149, 148, 148, 149, 151, 155, 163, 175, 190, 208, 224, 238, 248, 253, 255, 255, 255, 255, 255, 255, 255, 254, 252, 247, 242, 237, 235, 235, 236, 240, 244, 245, 242, 240, 238, 240, 245],
  rade: [184, 205, 216, 220, 209, 187, 152, 116, 87, 73, 66, 62, 62, 62, 62, 66, 66, 73, 80, 87, 105, 134, 162, 191, 216, 230, 241, 248, 252, 252, 245, 238, 223, 202, 177, 155, 141, 130, 134, 141, 162, 180, 187, 180, 173, 170, 162, 166],
  eclipse: [0, 0, 1, 3, 4, 5, 4, 4, 3, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 6, 25, 65, 112, 153, 176, 182, 173, 148, 106, 58, 20, 5, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0],
};

export function clarte(lumiere: Lumiere, degres: number) {
  const t = TABLES[lumiere];
  const x = ((((degres % 360) + 360) % 360) / 360) * t.length;
  const i = Math.floor(x);
  const v = Math.round(t[i % t.length] + (t[(i + 1) % t.length] - t[i % t.length]) * (x - i));
  return `rgb(${v},${v},${v})`;
}
