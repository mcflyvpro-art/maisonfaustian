/**
 * La pellicule du film d'ouverture.
 * Les fichiers se chargent du plus large au plus fin (le film est lisible tout de suite), puis seules les images
 * proches de la tête de lecture sont décodées, en avance, dans un worker : défiler ne coûte qu'une copie.
 */
type Image = ImageBitmap | HTMLImageElement;

const AVANT = 9;
const ARRIERE = 5;
const REPERE = 14;

export class Pellicule {
  private images = new Map<number, Image>();
  private presents = new Set<number>();
  private demandes = new Set<number>();
  private ordre: number[] = [];
  private rang = new Map<string, number>();
  private ouvrier: Worker | null = null;
  private tete = 0;
  private sens = 1;
  private fermee = false;

  constructor(private nombre: number, private url: (i: number) => string, private prevenir: () => void) {
    for (const pas of [REPERE, 7, 3, 1]) for (let i = 0; i < nombre; i += pas) if (!this.ordre.includes(i)) this.ordre.push(i);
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
    for (let i = 0; i < this.nombre; i++) if (!this.presents.has(i) && !this.ordre.includes(i)) this.ordre.push(i);
    for (let k = 0; k < 5; k++) this.charger();
  }

  private charger() {
    const i = this.ordre.shift();
    if (i === undefined || this.fermee) return;
    if (this.ouvrier) return this.ouvrier.postMessage({ url: this.url(i) });
    const im = new Image();
    im.onload = () => {
      this.presents.add(i);
      this.images.set(i, im);
      this.prevenir();
      this.charger();
    };
    im.onerror = () => this.charger();
    im.src = this.url(i);
  }

  private recevoir({ url, image, echec }: { url: string; image?: ImageBitmap; echec?: boolean }) {
    const i = this.rang.get(url);
    if (i === undefined || this.fermee) return image?.close();
    if (image) {
      this.demandes.delete(i);
      this.images.get(i) || this.images.set(i, image);
      this.decoder();
      this.prevenir();
    } else if (echec && this.demandes.delete(i)) {
      this.presents.delete(i);
    } else {
      if (!echec) this.presents.add(i);
      this.charger();
      this.decoder();
    }
  }

  /** Prépare les images autour de la tête, dans le sens du mouvement, et libère les autres. */
  private decoder() {
    if (!this.ouvrier) return;
    const garder = (i: number) => i % REPERE === 0 || i === this.nombre - 1;
    const voulues: number[] = [this.tete];
    for (let k = 1; k <= AVANT; k++) {
      voulues.push(this.tete + k * this.sens);
      if (k <= ARRIERE) voulues.push(this.tete - k * this.sens);
    }
    for (let i = 0; i < this.nombre; i++) if (garder(i)) voulues.push(i);
    for (const i of voulues) {
      if (this.demandes.size >= 4) break;
      if (!this.presents.has(i) || this.images.has(i) || this.demandes.has(i)) continue;
      this.demandes.add(i);
      this.ouvrier.postMessage({ url: this.url(i), decoder: true });
    }
    for (const [i, im] of this.images)
      if (Math.abs(i - this.tete) > AVANT + 3 && !garder(i)) {
        (im as ImageBitmap).close();
        this.images.delete(i);
      }
  }

  /** L'image prête la plus proche de n. */
  prendre(n: number): [number, Image] | null {
    if (n !== this.tete) {
      this.sens = n > this.tete ? 1 : -1;
      this.tete = n;
      this.decoder();
    }
    for (let k = 0; k < this.nombre; k++)
      for (const i of [n - k, n + k]) {
        const im = this.images.get(i);
        if (im) return [i, im];
      }
    return null;
  }

  fermer() {
    this.fermee = true;
    this.ouvrier?.terminate();
    for (const im of this.images.values()) if ("close" in im) im.close();
    this.images.clear();
  }
}
