"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Plateau from "./Plateau";
import type { Atelier, Vue } from "@/lib/atelier";
import { PIECES } from "@/lib/atelier/pieces";
import { habiller, type Modele } from "@/lib/catalogue";

/**
 * La montre s'ouvre quand on arrive devant, puis chaque pièce vient au premier plan et s'explique.
 * À l'ordinateur on touche la pièce, ou son nom. Au téléphone on fait glisser une pellicule sous le pouce : l'image
 * qui passe devant la fenêtre est celle que l'on voit en grand.
 */
const FERMEE = { large: { yaw: -30, pitch: 30, taille: 76, cible: [0, 0, -7] } as Vue, haut: { yaw: -24, pitch: 34, taille: 82, cible: [0, -2, -16] } as Vue };
const OUVERTE = { large: { yaw: -58, pitch: 15, taille: 92, cible: [0, 0, 1] } as Vue, haut: { yaw: -50, pitch: 38, taille: 138, cible: [0, 0, 1] } as Vue };
const TEL = "(max-width: 760px), (max-aspect-ratio: 10/11)";

export default function Pieces({ modele }: { modele: Modele }) {
  const pieces = PIECES[modele.id];
  const atelier = useRef<Atelier | null>(null);
  const cadre = useRef<HTMLDivElement>(null);
  const boutons = useRef<(HTMLButtonElement | null)[]>([]);
  const [ouverte, setOuverte] = useState(false);
  const [i, setI] = useState<number | null>(null);
  const [prete, setPrete] = useState(false);
  const film = useRef<HTMLDivElement>(null);
  /** le visiteur a pris la main : la montre ne s'ouvre plus toute seule */
  const pris = useRef(false);
  const [cran, setCran] = useState(0);
  const cuir = modele.choix.bracelet !== "pellicule";
  const dit = (p: (typeof pieces)[number]) => (cuir && p.cuir ? p.cuir : p);
  const etat = useRef({ ouverte, i });
  etat.current = { ouverte, i };
  const piece = i === null ? null : pieces[i];

  const tel = () => matchMedia(TEL).matches;

  /** met la scène dans l'état demandé */
  const regler = useCallback((net = false) => {
    const a = atelier.current;
    if (!a) return;
    const h = tel(), { ouverte: o, i: k } = etat.current, p = k === null ? null : PIECES[modele.id][k];
    a.raideur(p ? (h ? 38 : 15) : h ? 18 : 9);
    a.ouvrir(o, net, h);
    a.derouler(o && !h && !p, net);
    a.choisir(p?.id ?? null);
    if (p) a.viserPiece(p.id, h ? { l: 0.84, h: 0.84 } : { l: 0.54, h: 0.72, x: 0.16 }, net);
    else a.viser((o ? OUVERTE : FERMEE)[h ? "haut" : "large"], net);
  }, [modele.id]);

  useEffect(() => regler(), [ouverte, i, regler]);

  // elle s'ouvre toute seule, une fois, quand on est bien devant
  useEffect(() => {
    const el = cadre.current;
    if (!el || !prete) return;
    let attente: ReturnType<typeof setTimeout>;
    const vu = new IntersectionObserver(([e]) => {
      clearTimeout(attente);
      if (e.intersectionRatio > 0.45) attente = setTimeout(() => {
        vu.disconnect();
        if (tel()) { if (!pris.current && film.current && film.current.scrollLeft < 10) aller(1); }
        else setOuverte(true);
      }, 600);
    }, { threshold: [0, 0.2, 0.46, 0.8] });
    vu.observe(el);
    return () => { clearTimeout(attente); vu.disconnect(); };
  }, [prete]);

  /** amène une image de la pellicule devant la fenêtre */
  const aller = (n: number) => {
    const f = film.current, li = f?.querySelectorAll("li")[n];
    if (f && li) f.scrollTo({ left: li.offsetLeft + li.offsetWidth / 2 - f.clientWidth / 2, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  // la pellicule commande : première image, la montre ; deuxième, la montre ouverte ; ensuite une pièce par image
  useEffect(() => {
    const f = film.current;
    if (!f) return;
    const lire = () => {
      if (!tel()) return;
      // l'image la plus proche du milieu de l'écran, mesurée pour de vrai
      const milieu = f.scrollLeft + f.clientWidth / 2;
      let n = 0, ecart = Infinity;
      f.querySelectorAll("li").forEach((li, k) => { const e = Math.abs(li.offsetLeft + li.offsetWidth / 2 - milieu); if (e < ecart) { ecart = e; n = k; } });
      setCran(n);
      setOuverte(n > 0);
      setI(n > 1 ? n - 2 : null);
    };
    f.addEventListener("scroll", lire, { passive: true });
    return () => f.removeEventListener("scroll", lire);
  }, [pieces.length]);

  // les repères suivent les pièces, image par image
  const suivre = useCallback(() => {
    const a = atelier.current;
    if (!a) return;
    const montrer = etat.current.i === null && a.ouverture > 0.72 && !tel();
    cadre.current?.toggleAttribute("data-reperes", montrer);
    if (!montrer) return;
    PIECES[modele.id].forEach((p, k) => {
      const b = boutons.current[k];
      if (!b) return;
      const [x, y] = a.repere(p), hors = x < 14 || y < 14 || x > (cadre.current?.clientWidth ?? 0) - 14 || y > (cadre.current?.clientHeight ?? 0) - 14;
      b.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      b.style.visibility = hors ? "hidden" : "";
    });
  }, [modele.id]);

  useEffect(() => {
    const t = new ResizeObserver(() => regler());
    if (cadre.current) t.observe(cadre.current);
    return () => t.disconnect();
  }, [regler]);

  const depart = useRef<[number, number]>([0, 0]);
  const toucher = (e: React.MouseEvent) => {
    const a = atelier.current, el = cadre.current;
    if (!a || !el || (e.target as Element).closest("button") || Math.hypot(e.clientX - depart.current[0], e.clientY - depart.current[1]) > 6) return;
    if (!ouverte) return tel() ? aller(1) : setOuverte(true);
    if (i !== null) return;
    const r = el.getBoundingClientRect(), id = a.sous(e.clientX - r.left, e.clientY - r.top);
    if (id) choisir(pieces.findIndex((p) => p.id === id));
  };
  const choisir = (k: number) => {
    if (tel()) return aller(k + 2);
    setOuverte(true);
    setI(k);
  };
  const pas = (d: number) => setI((x) => ((x ?? 0) + d + pieces.length) % pieces.length);

  return (
    <div className="pieces" data-choix={piece ? "" : undefined} data-ouverte={ouverte || undefined}>
      <div className="pieces-cadre" ref={cadre} onPointerDownCapture={(e) => { depart.current = [e.clientX, e.clientY]; }} onClick={toucher}>
        <Plateau lance="pieces"
          habit={habiller(modele.choix)} vue={FERMEE.large} borne={84} sizes="100vw"
          affiche={{ pc: `/images/5/pieces-${modele.id}.webp`, tel: `/images/5/pieces-${modele.id}-tel.webp` }}
          alt={`La montre ${modele.nom}, qui s’ouvre pièce par pièce`}
          onAtelier={(a) => { atelier.current = a; if (a) { a.suivre = suivre; regler(true); } setPrete(!!a); }}
        >
          <ul className="reperes" aria-label="Pièces de la montre">
            {pieces.map((p, k) => (
              <li key={p.id}>
                <button type="button" ref={(b) => { boutons.current[k] = b; }} onClick={() => choisir(k)} tabIndex={piece ? -1 : 0}>
                  <span>{p.nom}</span>
                </button>
              </li>
            ))}
          </ul>
        </Plateau>
      </div>
      <div className="bande" onPointerDownCapture={() => { pris.current = true; }} onClickCapture={() => { pris.current = true; }}>
        <div className="bande-film" ref={film}>
          <ol style={{ "--n": pieces.length + 2, "--vues": `url(/images/5/bande-${modele.id}.webp)` } as React.CSSProperties}>
            {["La montre", "La montre ouverte", ...pieces.map((p) => p.nom)].map((nom, k) => (
              <li key={nom} style={{ "--k": k } as React.CSSProperties}><button type="button" aria-label={nom} aria-pressed={k === cran} onClick={() => aller(k)} /></li>
            ))}
          </ol>
        </div>
        <span className="bande-fenetre" aria-hidden="true" />
      </div>
      <div className="legendes">
        <div data-vue={cran === 0 || undefined}><h3 className="titre">La montre</h3><p>Faites glisser la pellicule. La montre s’ouvre, puis chaque pièce passe devant vous.</p></div>
        <div data-vue={cran === 1 || undefined}><h3 className="titre">Ouverte</h3><p>{pieces.length} pièces ou groupes de pièces, du verre jusqu’au fond.</p></div>
        {pieces.map((p, k) => (
          <div key={p.id} data-vue={cran === k + 2 || undefined}>
            <h3 className="titre">{p.nom}</h3>
            <p>{dit(p).texte}</p>
            {p.cinema && <p>{p.cinema}</p>}
            <p className="matiere-ligne">{dit(p).matiere}</p>
          </div>
        ))}
      </div>
      <div className="pieces-panneau" aria-live="polite">
        {piece ? (
          <div className="pieces-fiche" key={piece.id}>
            <h3 className="titre">{piece.nom}</h3>
            <p>{dit(piece).texte}</p>
            {piece.cinema && <p>{piece.cinema}</p>}
            <p className="matiere-ligne">{dit(piece).matiere}</p>
          </div>
        ) : (
          <div className="pieces-fiche" key={ouverte ? "o" : "f"}>
            <p>{ouverte ? `${pieces.length} pièces ou groupes de pièces. Touchez-en une pour la voir de près.` : "Touchez la montre pour l’ouvrir."}</p>
          </div>
        )}
        <div className="pieces-commandes">
          {piece ? (
            <>
              <button type="button" onClick={() => pas(-1)} aria-label="Pièce précédente"><Fleche /></button>
              <span>{i! + 1} sur {pieces.length}</span>
              <button type="button" onClick={() => pas(1)} aria-label="Pièce suivante"><Fleche droite /></button>
              <button type="button" className="lien petit" onClick={() => setI(null)}>Toutes les pièces</button>
            </>
          ) : (
            <button type="button" className="lien petit" onClick={() => setOuverte(!ouverte)}>{ouverte ? "Remonter la montre" : "Ouvrir la montre"}</button>
          )}
        </div>
      </div>
      <ol className="pieces-liste">
        {pieces.map((p, k) => <li key={p.id}><button type="button" aria-pressed={k === i} onClick={() => choisir(k)}>{p.nom}</button></li>)}
      </ol>
    </div>
  );
}

const Fleche = ({ droite = false }: { droite?: boolean }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" style={droite ? { transform: "scaleX(-1)" } : undefined}><path d="M15 4 7 12l8 8" fill="none" stroke="currentColor" strokeWidth="1.2" /></svg>
);
