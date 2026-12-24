import type { Image } from "./projecteur";

/**
 * La pellicule d'un film piloté par le défilement.
 * Les fichiers se chargent du plus large au plus fin (le film est lisible tout de suite), puis seules les images
 * proches de la tête de lecture sont décodées, en avance, dans un worker, et confiées à l'écran une par une.
 */
const AVANT = 5;
const ARRIERE = 3;
const REPERE = 10;

const liberer = (im?: Image) => {
  if (im && "close" in im) im.close();
};

export type Ecran = { poser(i: number, image: Image): void; oter(i: number): void };

export class Pellicule {
  private poses = new Set<number>();
  private attente: [number, Image][] = [];
  private presents = new Set<number>();
  private demandes = new Set<number>();
  private ordre: number[] = [];
  private rang = new Map<string, number>();
  private ouvrier: Worker | null = null;
  private tete = 0;
  private sens = 1;
  private fermee = false;

  constructor(private nombre: number, private url: (i: number) => string, private ecran: Ecran, private prevenir: () => void) {
    for (const pas of [REPERE, 5, 2, 1]) for (let i = 0; i < nombre; i += pas) if (!this.ordre.includes(i)) this.ordre.push(i);
    for (let i = 0; i < nombre; i++) this.rang.set(url(i), i);
    try {
      if (typeof createImageBitmap === "function") this.ouvrier = new Worker("/decodeur.js");
    } catch {
      this.ouvrier = null;
    }
    if (this.ouvrier) {
      this.ouvrier.onmessage = ({ data }) => this.recevoir(data);
      this.ouvrier.onerror = () => this.secourir();
    }
    for (let k = 0; k < 5; k++) this.charger();
  }

  /** Sans worker, on garde de simples images. */
  private secourir() {
    this.ouvrier?.terminate();
    this.ouvrier = null;
    this.demandes.clear();
    for (let i = 0; i < this.nombre; i++) if (!this.poses.has(i) && !this.ordre.includes(i)) this.ordre.push(i);
    for (let k = 0; k < 5; k++) this.charger();
  }

  private charger() {
    const i = this.ordre.shift();
    if (i === undefined || this.fermee) return;
    if (this.ouvrier) return this.ouvrier.postMessage({ url: this.url(i) });
    const im = new Image();
    im.onload = () => {
      this.presents.add(i);
      this.attente.push([i, im]);
      this.prevenir();
      this.charger();
    };
    im.onerror = () => this.charger();
    im.src = this.url(i);
  }

  private recevoir({ url, image, echec }: { url: string; image?: Exclude<Image, HTMLImageElement>; echec?: boolean }) {
    const i = this.rang.get(url);
    if (i === undefined || this.fermee) return liberer(image);
    if (image) {
      this.demandes.delete(i);
      this.attente.push([i, image]);
      this.prevenir();
    } else if (echec && this.demandes.delete(i)) {
      this.presents.delete(i);
    } else {
      if (!echec) this.presents.add(i);
      this.charger();
      this.decoder();
    }
  }

  private garder(i: number) {
    return i % REPERE === 0 || i === this.nombre - 1;
  }

  /** Prépare les images autour de la tête, dans le sens du mouvement, et libère les autres. */
  private decoder() {
    if (!this.ouvrier) return;
    const voulues: number[] = [this.tete, this.tete + 1];
    for (let k = 1; k <= AVANT; k++) {
      voulues.push(this.tete + (this.sens > 0 ? 1 + k : -k));
      if (k <= ARRIERE) voulues.push(this.tete + (this.sens > 0 ? -k : 1 + k));
    }
    for (let i = 0; i < this.nombre; i++) if (this.garder(i)) voulues.push(i);
    for (const i of voulues) {
      if (this.demandes.size >= 3) break;
      if (!this.presents.has(i) || this.poses.has(i) || this.demandes.has(i) || this.attente.some((x) => x[0] === i)) continue;
      this.demandes.add(i);
      this.ouvrier.postMessage({ url: this.url(i), decoder: true });
    }
    for (const i of this.poses)
      if (Math.abs(i - this.tete) > AVANT + 3 && !this.garder(i)) {
        this.ecran.oter(i);
        this.poses.delete(i);
      }
  }

  /**
   * À appeler à chaque image affichée, avec la position exacte n (ex. 12,4).
   * Rend les deux images qui l'encadrent, ou la plus proche en attendant, et s'il reste du travail.
   */
  avancer(n: number): { a: number; b: number; t: number; encore: boolean } | null {
    const tete = Math.min(this.nombre - 2, Math.floor(n));
    if (tete !== this.tete) {
      this.sens = tete > this.tete ? 1 : -1;
      this.tete = tete;
      this.attente.sort((x, y) => Math.abs(x[0] - tete) - Math.abs(y[0] - tete));
    }
    // une seule image par affichage : la page ne s'arrête jamais pour en recevoir plusieurs
    const suivante = this.attente.shift();
    if (suivante) {
      this.ecran.poser(...suivante);
      this.poses.add(suivante[0]);
      liberer(suivante[1]);
    }
    this.decoder();
    const encore = this.attente.length > 0;
    if (this.poses.has(tete) && this.poses.has(tete + 1)) return { a: tete, b: tete + 1, t: n - tete, encore };
    let a = -1;
    for (const i of this.poses) if (a < 0 || Math.abs(i - n) < Math.abs(a - n)) a = i;
    return a < 0 ? null : { a, b: a, t: 0, encore };
  }

  /** L'écran a perdu ses images (mémoire graphique reprise par le système) : on recommence. */
  oublier() {
    this.poses.clear();
    this.demandes.clear();
    this.decoder();
  }

  fermer() {
    this.fermee = true;
    this.ouvrier?.terminate();
    for (const [, im] of this.attente) liberer(im);
    this.attente = [];
  }
}
