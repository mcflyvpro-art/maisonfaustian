"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { dodo, lancement, type Etat } from "@/lib/lancement";
import { fichier3d } from "@/lib/version3d";
import { TRACES } from "./Signe";

const [ANNEAU, HAMPE] = TRACES.leger.match(/M[^M]+/g)!.reduce<[string, string]>((p, t, i) => (i === 1 ? [p[0], t] : i === 0 ? [t, p[1]] : p), ["", ""]);
/** la moitié de cadran seule : le grand trait du haut est dessiné à part */
const DEMI = ANNEAU.replace(/H49V-48\.1H0/, "V-48.1");

/**
 * Le lancement : dans le noir, le signe se trace. La ligne part de six heures, monte à midi et se déroule ; le dernier
 * trait du F n'est posé que lorsque la montre est prête. Alors la lumière monte et la montre arrive, déjà en marche.
 *
 * Le tracé n'utilise que des rotations, des étirements et des opacités : le navigateur les joue à part, sans saccade,
 * même pendant que la page construit la 3D.
 */
export default function Lancement() {
  const [etat, setEtat] = useState<Etat>(() => (lancement.passe ? "fini" : "trace"));
  const cadre = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const clair = () => document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((m) => { m.content = "#f1efec"; });
    const el = cadre.current;
    if (!el) return clair();
    let vivant = true;
    lancement.passe = true;
    lancement.changer("trace");
    const aller = (e: Etat) => { lancement.changer(e); if (vivant) setEtat(e); };
    // rien ne défile derrière le rideau
    const non = (e: Event) => { if (lancement.devant && (!(e instanceof KeyboardEvent) || /^( |Arrow|Page|Home|End)/.test(e.key))) e.preventDefault(); };
    addEventListener("wheel", non, { passive: false });
    addEventListener("touchmove", non, { passive: false });
    addEventListener("keydown", non);

    (async () => {
      const trace = Promise.all([...el.querySelectorAll(".lancement-trace")].map((o) => o.getAnimations()[0]?.finished)).catch(() => {});
      // page rechargée plus bas : l'ouverture n'est pas à l'écran, on n'attend que l'essentiel
      const bas = scrollY > innerHeight * 0.6;
      const montre = bas ? dodo(200) : Promise.race([lancement.attendre("echec"), lancement.attendre("ouverture").then(() => Promise.race([lancement.attendre("mecanisme", "pieces"), dodo(2500)]))]);
      await Promise.race([Promise.all([montre, trace, document.fonts.ready]), dodo(9500 - performance.now())]);
      if (!vivant) return;
      aller("plein");
      // si la montre n'a pas pu venir, on attend au moins son image
      await Promise.all([dodo(480), bas || lancement.a("ouverture") || Promise.race([lancement.attendre("images"), dodo(2500)])]);
      if (!vivant) return;
      aller("leve"); clair();
      try { sessionStorage.setItem("mf-entree", "1"); } catch {}
      await dodo(2100);
      if (!vivant) return;
      aller("fini");
      suite();
    })();
    return () => {
      vivant = false;
      lancement.changer("fini");
      removeEventListener("wheel", non);
      removeEventListener("touchmove", non);
      removeEventListener("keydown", non);
    };
  }, []);

  if (etat === "fini") return null;
  return (
    <div className="lancement" ref={cadre} data-etat={etat} role="status" aria-label="Maison Faustian, chargement" suppressHydrationWarning>
      {/* déjà venu pendant cette visite : le même tracé, en deux fois moins de temps */}
      <script dangerouslySetInnerHTML={{ __html: 'try{sessionStorage.getItem("mf-entree")&&document.currentScript.parentNode.setAttribute("data-court","")}catch(e){}' }} />
      <div className="lancement-iris" />
      <div className="lancement-nuit" />
      <div className="lancement-lueur" />
      <div className="lancement-centre">
        <div className="lancement-signe">
          <svg className="lancement-ombre" viewBox="-51 -51 102 102" aria-hidden="true"><path d={TRACES.leger} /></svg>
          <div className="lancement-demi"><svg className="lancement-trace" viewBox="-51 -51 102 102" aria-hidden="true"><path d={DEMI} /></svg></div>
          <svg className="lancement-hampe lancement-trace" viewBox="-51 -51 102 102" aria-hidden="true"><path d={HAMPE} /></svg>
          <i className="lancement-haut lancement-trace" />
          <i className="lancement-milieu" />
        </div>
        <p className="lancement-nom">Maison Faustian</p>
      </div>
    </div>
  );
}

/** Une fois entré, on va chercher la suite pendant que la page est au repos : les images plus bas et les deux autres montres. */
function suite() {
  const n = navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } };
  if (n.connection?.saveData || /2g|3g/.test(n.connection?.effectiveType ?? "")) return;
  const repos = (f: () => void) => ("requestIdleCallback" in window ? requestIdleCallback(f, { timeout: 4000 }) : setTimeout(f, 1200));
  repos(() => {
    const L = [...document.querySelectorAll<HTMLImageElement>('main img[loading="lazy"]')];
    // une par une : rien ne passe devant ce que l'on regarde
    const une = () => { const i = L.shift(); if (!i) return trois(); if (i.complete && i.currentSrc) return une(); i.addEventListener("load", () => repos(une), { once: true }); i.addEventListener("error", () => repos(une), { once: true }); i.loading = "eager"; };
    const trois = () => ["noir", "seance"].forEach((m) => { const l = document.createElement("link"); Object.assign(l, { rel: "prefetch", as: "fetch", href: fichier3d(m), crossOrigin: "anonymous" }); document.head.append(l); });
    une();
  });
}
