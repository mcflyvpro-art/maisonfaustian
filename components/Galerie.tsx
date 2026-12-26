"use client";

import Image from "next/image";
import { useCallback, useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import Fondu from "./Fondu";
import { image } from "./Montre";
import Plateau from "./Plateau";
import type { Atelier, Vue } from "@/lib/atelier";
import { nommer, type Choix } from "@/lib/catalogue";
import { cliches, POIGNETS, type Poignet } from "@/lib/galerie";

const FACE: Vue = { yaw: 0, pitch: 0, taille: 60, cible: [0, 0, 0] };
const BIAIS: Vue = { yaw: -32, pitch: 32, taille: 70, cible: [0, -1, -12] };

/** `montrer` : va à la photo qui montre le mieux ce que l'on vient de changer. */
export type Commande = { montrer: (quoi: "bracelet" | "taille") => void };

/**
 * La montre en 3D, puis en photos, sur un même ruban. On le fait glisser au doigt, ou l'on touche une vignette.
 * Les photos suivent les choix : boîte, bracelet, et taille sur les photos portées.
 */
export default function Galerie({ choix: c, depart, premier, ref }: { choix: Choix; depart: Choix; premier?: Poignet; ref?: Ref<Commande> }) {
  const photos = cliches(c, premier), total = photos.length + 1;
  const [rang, setRang] = useState(0);
  const [alheure, setAlheure] = useState(false);
  const ruban = useRef<HTMLDivElement>(null);
  const vignettes = useRef<HTMLDivElement>(null);
  const atelier = useRef<Atelier | null>(null);
  const ici = useRef(0);

  const aller = useCallback((k: number) => {
    const r = ruban.current;
    if (!r || k < 0 || k >= r.children.length) return;
    const doux = Math.abs(k - ici.current) === 1 && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!doux && k !== ici.current) (r.children[k] as HTMLElement).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: "ease-out" });
    r.scrollTo({ left: k * r.clientWidth, behavior: doux ? "smooth" : "instant" });
  }, []);

  useEffect(() => {
    const r = ruban.current;
    if (!r) return;
    let demande = 0;
    const lire = () => {
      demande = 0;
      const k = Math.round(r.scrollLeft / Math.max(1, r.clientWidth));
      if (k === ici.current) return;
      ici.current = k;
      setRang(k);
      // la 3D se repose quand on ne la voit pas
      atelier.current?.montrer(k === 0);
      const v = vignettes.current, b = v?.children[k] as HTMLElement | undefined;
      if (v && b) v.scrollTo({ left: b.offsetLeft - (v.clientWidth - b.offsetWidth) / 2, top: b.offsetTop - (v.clientHeight - b.offsetHeight) / 2, behavior: "smooth" });
    };
    const suivre = () => { if (!demande) demande = requestAnimationFrame(lire); };
    // quand l'écran change de largeur, on reste sur la même photo
    const taille = new ResizeObserver(() => { r.scrollLeft = ici.current * r.clientWidth; });
    r.addEventListener("scroll", suivre, { passive: true });
    taille.observe(r);
    return () => { cancelAnimationFrame(demande); r.removeEventListener("scroll", suivre); taille.disconnect(); };
  }, []);

  useImperativeHandle(ref, () => ({
    montrer(quoi) {
      // la taille se voit au poignet : on reste sur la photo portée si l'on y est déjà
      const portee = (id?: string) => POIGNETS.some((p) => p === id);
      if (quoi === "taille") { if (!portee(photos[ici.current - 1]?.id)) aller(photos.findIndex((p) => portee(p.id)) + 1); }
      else if (ici.current === 0) { atelier.current?.raideur(13); atelier.current?.viser(BIAIS); }
      else if (photos[ici.current - 1].id === "macro") aller(photos.findIndex((p) => p.id === "trois-quarts") + 1);
    },
  }));

  return (
    <div className="galerie">
      <div className="galerie-cadre">
        <div className="galerie-ruban" ref={ruban} tabIndex={0} aria-label={`${nommer(c)}, en 3D et en photos`}>
          <div className="galerie-vue galerie-3d">
            <Plateau
              className="vitrine-plateau" habit={c} vue={FACE} preload sizes="(max-width: 760px) 100vw, 50vw"
              affiche={{ pc: image(depart) }} alt={`${nommer(c)}, en trois dimensions`}
              onAtelier={(a) => { atelier.current = a; }}
            />
            <button type="button" className="vitrine-heure" disabled={alheure} onClick={() => { atelier.current?.alheure(); setAlheure(true); }}>
              {alheure ? "Elle est à votre heure" : "Mettre à l’heure"}
            </button>
          </div>
          {photos.map((p) => (
            <figure className="galerie-vue" key={p.id} aria-hidden={photos[rang - 1]?.id !== p.id || undefined}>
              <Fondu src={p.src} alt={p.alt} sizes="(max-width: 760px) 100vw, 50vw" />
            </figure>
          ))}
        </div>
        <button type="button" className="galerie-fleche" data-sens="avant" aria-label="Photo précédente" disabled={rang === 0} onClick={() => aller(rang - 1)}><Fleche /></button>
        <button type="button" className="galerie-fleche" data-sens="apres" aria-label="Photo suivante" disabled={rang === total - 1} onClick={() => aller(rang + 1)}><Fleche /></button>
      </div>
      <div className="galerie-vignettes" ref={vignettes} role="group" aria-label="Photos de la montre">
        <button type="button" aria-pressed={rang === 0} onClick={() => aller(0)} className="galerie-vignette3d">
          <Image src={image(c)} alt="" width={144} height={180} sizes="72px" />
          <span>3D</span>
        </button>
        {photos.map((p, k) => (
          <button key={p.id} type="button" aria-pressed={rang === k + 1} aria-label={p.legende} onClick={() => aller(k + 1)}>
            <Image src={p.src} alt="" width={144} height={180} sizes="72px" />
          </button>
        ))}
      </div>
      <p className="galerie-legende" aria-live="polite">{rang ? photos[rang - 1].legende : "Faites-la tourner"}</p>
    </div>
  );
}

const Fleche = () => <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M14.5 5.5 8 12l6.5 6.5" /></svg>;
