"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Choix } from "@/lib/catalogue";
import { DEMI, dessiner, type Pose } from "@/lib/aiguilles-gl";

/** 10 h 08 et 36 secondes : la pose classique, avant la mise à l'heure. */
const POSE: Pose = { h: 304, m: 48.6, s: 216 };
const DUREE = 2200;

type Vue = Pick<Choix, "cadran" | "boite" | "bracelet">;

/** Une image qui laisse place à la suivante en fondu quand le choix change. */
function Couche({ src, className, sizes, preload, montree }: {
  src: string;
  className: string;
  sizes: string;
  preload?: boolean;
  /** prévient quand une nouvelle image est vraiment à l'écran */
  montree?: (src: string) => void;
}) {
  const [images, setImages] = useState([{ src, pret: true }]);
  useEffect(() => {
    setImages((l) => (l[l.length - 1].src === src ? l : [l[l.length - 1], { src, pret: false }]));
  }, [src]);
  const arrivee = (s: string) => {
    montree?.(s);
    setImages((l) => l.map((x) => (x.src === s ? { ...x, pret: true } : x)));
    setTimeout(() => setImages((l) => (l.length > 1 && l[l.length - 1].src === s ? l.slice(-1) : l)), 600);
  };
  const dernier = images[images.length - 1];
  return images.map((x) => (
    <div key={x.src} className={className} data-cachee={(x === dernier ? !x.pret : dernier.pret) || undefined}>
      <Image src={x.src} alt="" fill sizes={sizes} preload={preload} loading={preload ? undefined : "eager"} onLoad={() => arrivee(x.src)} />
    </div>
  ));
}

/**
 * La montre de face, à l'heure du visiteur.
 * Le bracelet, la boîte et le cadran sont trois images superposées ; les aiguilles sont calculées.
 * La lumière tourne quand on fait défiler ou quand on bouge la souris.
 */
export default function Montre({ choix, nom, sizes, preload = false, lancer = true, ombre = true }: {
  choix: Vue;
  nom: string;
  sizes: string;
  preload?: boolean;
  /** faux tant que la montre doit rester figée à 10 h 08 */
  lancer?: boolean;
  ombre?: boolean;
}) {
  const cadre = useRef<HTMLDivElement>(null);
  const toile = useRef<HTMLCanvasElement>(null);
  const [proche, setProche] = useState(false);
  // les aiguilles changent en même temps que le cadran, pas avant
  const [cadran, setCadran] = useState(choix.cadran);
  const petite = cadran === "argent";
  const clair = cadran === "blanc" ? 0.07 : 0.86;
  const lancement = useRef(lancer);
  lancement.current = lancer;

  useEffect(() => {
    const el = cadre.current;
    const c = toile.current;
    if (!el || !c) return;
    const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let id = 0;
    let visible = false;
    let depart = 0;
    let avant = 0;
    let tour = 0;
    let souris = 0;
    let dernier = "";
    let vu: Parameters<typeof dessiner>[1] | null = null;
    const pan = el.closest(".pan");
    // les deux autres éclairages de la même montre, en fondu selon l'angle
    const gauches = el.getElementsByClassName("jour-gauche") as HTMLCollectionOf<HTMLElement>;
    const droites = el.getElementsByClassName("jour-droite") as HTMLCollectionOf<HTMLElement>;

    const taille = () => {
      const l = el.offsetWidth * (DEMI * 2 / 7.04);
      const t = Math.round(Math.min(1400, Math.max(80, l * Math.min(2.5, Math.max(2, devicePixelRatio || 1)))));
      if (c.width !== t) {
        c.width = c.height = t;
        // on redessine tout de suite : sinon les aiguilles clignotent
        if (vu) dessiner(c, vu);
        dernier = "";
      }
    };

    const image = (t: number) => {
      id = visible ? requestAnimationFrame(image) : 0;
      const dt = Math.min(64, t - avant);
      avant = t;
      // recouverte par l'écran suivant ou pas encore révélée, la montre se fige : tout le calcul va au défilement
      if (pan?.hasAttribute("data-loin") || el.parentElement?.style.visibility === "hidden") return;
      const r = el.getBoundingClientRect();
      const y = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
      const cible = calme || !lancement.current ? 0 : Math.max(-26, Math.min(26, y * -42 + souris));
      tour += (cible - tour) * 0.09;
      const lumiere = Math.round(tour * 10) / 10;

      const d = new Date();
      const s = d.getSeconds() + (calme ? 0 : Math.floor(d.getMilliseconds() / 125) / 8);
      const m = d.getMinutes() + s / 60;
      const h = (d.getHours() % 12) + m / 60;
      let pose: Pose = { h: h * 30, m: m * 6, s: s * 6 };
      // la mise à l'heure : les aiguilles partent de la pose, et y reviennent si l'on remonte dans le film
      depart = calme ? (lancement.current ? 1 : 0) : Math.min(1, Math.max(0, depart + (lancement.current ? dt / DUREE : -dt / 700)));
      if (depart < 1) {
        const e = depart * depart * (3 - 2 * depart);
        const vers = (a: number, b: number) => a + (((b - a) % 360) + 360) % 360 * e;
        pose = { h: vers(POSE.h, pose.h), m: vers(POSE.m, pose.m), s: vers(POSE.s, pose.s) };
      }
      const signe = `${pose.h.toFixed(2)}|${pose.m.toFixed(2)}|${pose.s.toFixed(2)}|${lumiere}`;
      if (signe === dernier) return;
      dernier = signe;
      for (const j of gauches) j.style.opacity = (Math.max(0, -lumiere) / 26).toFixed(3);
      for (const j of droites) j.style.opacity = (Math.max(0, lumiere) / 26).toFixed(3);
      vu = { pose, tour: lumiere, petite, clair };
      dessiner(c, vu);
    };

    const vue = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible) {
          setProche(true);
          taille();
          if (!id) id = requestAnimationFrame(image);
        }
      },
      { rootMargin: "20% 0px" },
    );
    vue.observe(el);
    const mesure = new ResizeObserver(taille);
    mesure.observe(el);
    const bouger = (e: PointerEvent) => {
      if (e.pointerType === "mouse") souris = (e.clientX / innerWidth - 0.5) * 30;
    };
    addEventListener("pointermove", bouger, { passive: true });
    return () => {
      cancelAnimationFrame(id);
      visible = false;
      vue.disconnect();
      mesure.disconnect();
      removeEventListener("pointermove", bouger);
    };
  }, [petite, clair]);

  const corps = `/images/c/corps-${choix.boite}-${choix.cadran}`;
  const bracelet = `/images/c/bracelet-${choix.bracelet}`;
  const metal = choix.bracelet.startsWith("riz");
  return (
    <div className="montre" ref={cadre} role="img" aria-label={nom}>
      {ombre && (
        <div className="montre-ombre">
          <Image src="/images/c/ombre.webp" alt="" fill sizes="40vw" />
        </div>
      )}
      <Couche src={`${bracelet}-0.webp`} className="montre-bracelet" sizes={sizes} preload={preload} />
      {proche && metal && (
        <>
          <Couche src={`${bracelet}-1.webp`} className="montre-bracelet jour-gauche" sizes={sizes} />
          <Couche src={`${bracelet}-2.webp`} className="montre-bracelet jour-droite" sizes={sizes} />
        </>
      )}
      <Couche src={`${corps}-0.webp`} className="montre-corps" sizes={sizes} preload={preload}
        montree={(s) => setCadran((["blanc", "noir", "argent"] as const).find((k) => s.includes(`-${k}-0.`)) ?? choix.cadran)} />
      {proche && (
        <>
          <Couche src={`${corps}-1.webp`} className="montre-corps jour-gauche" sizes={sizes} />
          <Couche src={`${corps}-2.webp`} className="montre-corps jour-droite" sizes={sizes} />
        </>
      )}
      <canvas ref={toile} className="montre-aiguilles" width={8} height={8} />
    </div>
  );
}
