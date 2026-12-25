"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Plateau from "./Plateau";
import type { Atelier, Vue } from "@/lib/atelier";
import { PIECES } from "@/lib/atelier/pieces";
import type { Modele } from "@/lib/catalogue";

/** La montre s'ouvre quand on arrive devant. On touche une pièce, elle vient au premier plan et s'explique. */
const FERMEE = { large: { yaw: -30, pitch: 30, taille: 76, cible: [0, 0, -7] } as Vue, haut: { yaw: -22, pitch: 40, taille: 60, cible: [0, 0, -6] } as Vue };
const OUVERTE = { large: { yaw: -58, pitch: 15, taille: 92, cible: [0, 0, 1] } as Vue, haut: { yaw: -15, pitch: 64, taille: 90, cible: [0, 0, 9] } as Vue };

export default function Pieces({ modele }: { modele: Modele }) {
  const pieces = PIECES[modele.id];
  const atelier = useRef<Atelier | null>(null);
  const bloc = useRef<HTMLDivElement>(null);
  const cadre = useRef<HTMLDivElement>(null);
  const boutons = useRef<(HTMLButtonElement | null)[]>([]);
  const [ouverte, setOuverte] = useState(false);
  const [i, setI] = useState<number | null>(null);
  const [prete, setPrete] = useState(false);
  const etat = useRef({ ouverte, i });
  etat.current = { ouverte, i };
  const piece = i === null ? null : pieces[i];

  const haut = () => !!cadre.current && cadre.current.clientWidth < cadre.current.clientHeight * 1.05;

  /** met la scène dans l'état demandé */
  const regler = useCallback((net = false) => {
    const a = atelier.current;
    if (!a) return;
    const h = haut(), { ouverte: o, i: k } = etat.current, p = k === null ? null : PIECES[modele.id][k];
    a.raideur(p ? 15 : 9);
    a.ouvrir(o, net, h);
    a.derouler(o && !h && !p, net);
    a.choisir(p?.id ?? null);
    const v = p ? { ...p.vue, taille: p.vue.taille * (h ? 1.12 : 1.18), x: h ? 0 : 0.13, y: 0 } : { ...(o ? OUVERTE : FERMEE)[h ? "haut" : "large"] };
    a.viser(v, net);
  }, [modele.id]);

  useEffect(() => regler(), [ouverte, i, regler]);

  // elle s'ouvre toute seule, une fois, quand on est bien devant
  useEffect(() => {
    const el = cadre.current;
    if (!el || !prete) return;
    let attente: ReturnType<typeof setTimeout>;
    const vu = new IntersectionObserver(([e]) => {
      clearTimeout(attente);
      if (e.intersectionRatio > 0.55) attente = setTimeout(() => { setOuverte(true); vu.disconnect(); }, 650);
    }, { threshold: [0, 0.56, 0.8] });
    vu.observe(el);
    return () => { clearTimeout(attente); vu.disconnect(); };
  }, [prete]);

  // les repères suivent les pièces, image par image
  const suivre = useCallback(() => {
    const a = atelier.current;
    if (!a) return;
    const montrer = etat.current.i === null && a.ouverture > 0.72;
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
    if (!ouverte) return setOuverte(true);
    if (i !== null) return;
    const r = el.getBoundingClientRect(), id = a.sous(e.clientX - r.left, e.clientY - r.top);
    if (id) choisir(pieces.findIndex((p) => p.id === id));
  };
  // au téléphone, la pièce et son texte tiennent ensemble à l'écran
  const choisir = (k: number) => {
    setOuverte(true);
    setI(k);
    const b = bloc.current;
    if (b && innerWidth < 761 && etat.current.i === null) scrollTo({ top: scrollY + b.getBoundingClientRect().top - 58, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  const pas = (d: number) => setI((x) => ((x ?? 0) + d + pieces.length) % pieces.length);

  return (
    <div className="pieces" ref={bloc} data-choix={piece ? "" : undefined} data-ouverte={ouverte || undefined}>
      <div className="pieces-cadre" ref={cadre} onPointerDownCapture={(e) => { depart.current = [e.clientX, e.clientY]; }} onClick={toucher}>
        <Plateau
          habit={modele.choix} vue={FERMEE.large} borne={84} sizes="100vw"
          affiche={{ pc: `/images/pieces-${modele.id}.webp`, tel: `/images/pieces-${modele.id}-tel.webp` }}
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
      <div className="pieces-panneau" aria-live="polite">
        {piece ? (
          <div className="pieces-fiche" key={piece.id}>
            <h3 className="titre">{piece.nom}</h3>
            <p>{piece.texte}</p>
            {piece.cinema && <p>{piece.cinema}</p>}
            <p className="matiere-ligne">{piece.matiere}</p>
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
