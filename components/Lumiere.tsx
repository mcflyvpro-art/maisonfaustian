"use client";

import { useEffect, useId, useRef } from "react";

const IMAGES = 21;

/** L'Estérel dans le noir : on fait tourner la lampe, le cadran soleillé répond. */
export default function Lumiere() {
  const cadre = useRef<HTMLDivElement>(null);
  const toile = useRef<HTMLCanvasElement>(null);
  const curseur = useRef<HTMLInputElement>(null);
  const id = useId();

  useEffect(() => {
    const el = cadre.current;
    const c = toile.current;
    const r = curseur.current;
    const ctx = c?.getContext("2d");
    if (!el || !c || !r || !ctx) return;
    const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const images: (HTMLImageElement | undefined)[] = [];
    let demande = 0;
    let visible = false;
    let touche = calme;
    let cible = 0.3;
    let place = 0.3;
    let vu = -1;
    let depart = 0;
    let prise: { x: number; v: number } | null = null;

    // la plus proche image chargée de part et d'autre, pour afficher quelque chose dès la première
    const proche = (i: number, sens: number) => {
      for (let k = i; k >= 0 && k < IMAGES; k += sens) if (images[k]) return k;
      return -1;
    };
    const dessiner = () => {
      const x = place * (IMAGES - 1);
      const a = proche(Math.floor(x), -1);
      const b = proche(Math.min(IMAGES - 1, Math.floor(x) + 1), 1);
      const i = a < 0 ? b : a;
      if (i < 0) return;
      const { width: l, height: h } = c;
      ctx.globalCompositeOperation = "copy";
      ctx.globalAlpha = 1;
      ctx.drawImage(images[i]!, 0, 0, l, h);
      if (b > i) {
        // fondu entre les deux éclairages voisins, sans toucher à la découpe
        ctx.globalCompositeOperation = "source-atop";
        ctx.globalAlpha = Math.min(1, Math.max(0, (x - i) / (b - i)));
        ctx.drawImage(images[b]!, 0, 0, l, h);
      }
    };
    const boucle = (t: number) => {
      demande = visible ? requestAnimationFrame(boucle) : 0;
      if (!touche) {
        // tant qu'on n'y a pas touché, la lampe se balance doucement
        depart ||= t;
        cible = 0.5 - Math.cos((t - depart) / 2600) * 0.32;
        r.value = String(cible);
      }
      place += (cible - place) * 0.12;
      if (Math.abs(place - vu) < 0.0004) return;
      vu = place;
      dessiner();
    };
    const taille = () => {
      const t = Math.round(Math.min(1000, el.offsetWidth * Math.min(2.5, devicePixelRatio || 1)));
      if (t && c.width !== t) {
        c.width = c.height = t;
        vu = -1;
      }
    };
    const charger = () => {
      // du plus écarté au plus serré : l'effet marche déjà avec quelques images
      const ordre = [6, 0, 20, 12, 3, 9, 16];
      for (let i = 0; i < IMAGES; i++) if (!ordre.includes(i)) ordre.push(i);
      ordre.forEach((i) => {
        const im = new Image();
        im.src = `/images/nuit/${String(i).padStart(2, "0")}.webp`;
        im.decode().then(() => {
          images[i] = im;
          vu = -1;
        }, () => {});
      });
    };

    let charge = false;
    const vue = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (!visible) return;
      if (!charge) {
        charge = true;
        charger();
      }
      taille();
      if (!demande) demande = requestAnimationFrame(boucle);
    }, { rootMargin: "60% 0px" });
    vue.observe(el);
    const mesure = new ResizeObserver(taille);
    mesure.observe(el);

    const regler = () => {
      touche = true;
      cible = Number(r.value);
    };
    // on peut aussi glisser directement sur la montre
    const prendre = (e: PointerEvent) => {
      prise = { x: e.clientX, v: place };
      touche = true;
      cible = place;
      el.setPointerCapture(e.pointerId);
    };
    const glisser = (e: PointerEvent) => {
      if (!prise) return;
      cible = Math.min(1, Math.max(0, prise.v + (e.clientX - prise.x) / (el.offsetWidth * 0.9)));
      r.value = String(cible);
    };
    const lacher = () => {
      prise = null;
    };
    r.addEventListener("input", regler);
    el.addEventListener("pointerdown", prendre);
    el.addEventListener("pointermove", glisser);
    el.addEventListener("pointerup", lacher);
    el.addEventListener("pointercancel", lacher);
    return () => {
      visible = false;
      cancelAnimationFrame(demande);
      vue.disconnect();
      mesure.disconnect();
      r.removeEventListener("input", regler);
      el.removeEventListener("pointerdown", prendre);
      el.removeEventListener("pointermove", glisser);
      el.removeEventListener("pointerup", lacher);
      el.removeEventListener("pointercancel", lacher);
    };
  }, []);

  return (
    <div className="lumiere">
      <div className="lumiere-montre" ref={cadre}>
        <canvas ref={toile} width={8} height={8} role="img" aria-label="Le cadran noir de l’Estérel, éclairé par une lampe que l’on déplace" />
      </div>
      <label className="invisible" htmlFor={id}>Position de la lampe</label>
      <input id={id} ref={curseur} type="range" min={0} max={1} step={0.001} defaultValue={0.3} />
    </div>
  );
}
