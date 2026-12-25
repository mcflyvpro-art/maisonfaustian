/** Le mouvement des montres, calculé à partir de l'heure. Tout part des secondes, comme dans une vraie montre. */
export const TOUR = Math.PI * 2;
const R = Math.SQRT1_2; // rayon du doigt sur entraxe, pour une croix à quatre fentes

/** Angle de la croix pendant que le doigt la pousse. `x` : fraction de tour du doigt, 0 quand il vise le centre de la croix. */
export function croix(x: number) {
  const pas = Math.floor(x + 0.5);
  const a = (x - pas) * TOUR;
  if (Math.abs(a) >= Math.PI / 4) return (pas + (a > 0 ? 0.5 : -0.5)) * (Math.PI / 2);
  return pas * (Math.PI / 2) + Math.atan2(R * Math.sin(a), 1 - R * Math.cos(a));
}

export type Pose = { heure: number; minute: number; doigt: number; croix: number; seconde: number; battement: number };

/**
 * `s` : secondes écoulées depuis minuit, avec décimales.
 * L'Instant : les minutes avancent d'un cran, quand la croix tourne. Les deux autres : les minutes glissent.
 */
export function pose(s: number, sauteuse: boolean): Pose {
  const batt = 8; // 28 800 alternances par heure : huit petits pas par seconde
  const net = Math.floor(s * batt) / batt;
  const tour = net / 60;
  const c = croix(sauteuse ? s / 60 : tour);
  const minutes = sauteuse ? c / (Math.PI / 2) - 0.5 : tour;
  return {
    seconde: tour * TOUR,
    doigt: tour * TOUR,
    croix: c,
    minute: (minutes / 60) * TOUR,
    heure: (minutes / 720) * TOUR,
    battement: Math.sin(s * TOUR * 2.2) * 1.9,
  };
}

export const maintenant = () => {
  const d = new Date();
  return d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds() + d.getMilliseconds() / 1000;
};
