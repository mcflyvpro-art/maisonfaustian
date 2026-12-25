import * as T from "three";
import { studio } from "./matieres";

/**
 * Le moteur de rendu, un seul pour toute la page.
 *
 * Un téléphone n'aime pas ouvrir plusieurs vues 3D à la fois : il finit par en éteindre une sans prévenir. Ici tout est
 * dessiné par le même moteur, puis recopié sur la toile de chaque scène. Les formes et les matières ne sont préparées
 * qu'une fois, et la deuxième montre de la page paraît tout de suite.
 */
export class Moteur {
  readonly toile = document.createElement("canvas");
  readonly rendu: T.WebGLRenderer;
  readonly env: T.Texture;
  /** le téléphone a repris la main (retour d'une autre application, mémoire pleine) : il faut un moteur neuf */
  mort = false;
  readonly adieu = new Set<() => void>();
  private l = 0;
  private h = 0;

  constructor() {
    this.rendu = new T.WebGLRenderer({ canvas: this.toile, antialias: true, alpha: true, powerPreference: "high-performance" });
    this.rendu.setPixelRatio(1);
    this.rendu.toneMapping = T.ACESFilmicToneMapping;
    this.rendu.toneMappingExposure = 0.86;
    this.rendu.shadowMap.enabled = true;
    this.rendu.shadowMap.type = T.PCFShadowMap;
    this.rendu.setScissorTest(true);
    const pm = new T.PMREMGenerator(this.rendu), s = studio();
    this.env = pm.fromEquirectangular(s).texture;
    s.dispose(); pm.dispose();
    this.toile.addEventListener("webglcontextlost", () => {
      this.mort = true;
      const amis = [...this.adieu];
      this.adieu.clear();
      amis.forEach((f) => f());
    });
  }

  /** Dessine une scène et la pose sur sa toile, dans la même tâche : rien n'est jamais montré à moitié. */
  rendre(scene: T.Scene, camera: T.Camera, vers: CanvasRenderingContext2D, l: number, h: number) {
    if (this.mort) return false;
    if (l > this.l || h > this.h) {
      this.l = Math.max(l, this.l); this.h = Math.max(h, this.h);
      this.rendu.setSize(this.l, this.h, false);
    }
    this.rendu.setViewport(0, 0, l, h);
    this.rendu.setScissor(0, 0, l, h);
    this.rendu.render(scene, camera);
    if (this.rendu.getContext().isContextLost()) return false;
    vers.globalCompositeOperation = "copy";
    vers.drawImage(this.toile, 0, this.h - h, l, h, 0, 0, l, h);
    return true;
  }
}

let unique: Moteur | null = null;
export function moteur() {
  if (!unique || unique.mort) unique = new Moteur();
  return unique;
}
