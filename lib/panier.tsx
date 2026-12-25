"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { boites, bracelets, modeles, pieces, plus, prixMontre, tailles, type Boite, type Bracelet, type Choix, type Matiere, type Piece } from "./catalogue";

export type Article =
  | { type: "montre"; choix: Choix; quantite: number }
  | { type: "bracelet"; bracelet: Bracelet; boite: Boite; quantite: number }
  | { type: "piece"; piece: Piece; matiere: Matiere; quantite: number };

const CLE = "maison-faustian-panier-3";
export const cle = (a: Article) =>
  a.type === "montre" ? ["m", a.choix.modele, a.choix.boite, a.choix.bracelet, a.choix.taille, ...plus(a.choix)].join("-")
  : a.type === "bracelet" ? `b-${a.bracelet}-${a.boite}` : `p-${a.piece}-${a.matiere}`;
export const prix = (a: Article) =>
  a.type === "montre" ? prixMontre(a.choix) : a.type === "bracelet" ? bracelets[a.bracelet].seul : pieces[a.piece].prix[a.matiere] ?? NaN;

type Etat = {
  articles: Article[];
  pret: boolean;
  nombre: number;
  total: number;
  ajout: Article | null;
  ajouter: (a: Article) => void;
  changer: (c: string, quantite: number) => void;
  /** ajoute un bracelet à une montre déjà dans le panier */
  completer: (c: string, b: Bracelet) => void;
  fermer: () => void;
};

const Contexte = createContext<Etat | null>(null);

function valide(a: unknown): a is Article {
  const x = a as Article;
  try {
    if (!(x.quantite > 0)) return false;
    if (x.type === "bracelet") return x.bracelet in bracelets && x.boite in boites;
    if (x.type === "piece") return x.piece in pieces && Number.isFinite(prix(x));
    const c = x.choix;
    return modeles.some((m) => m.id === c.modele) && c.boite in boites && c.bracelet in bracelets && c.taille in tailles && Array.isArray(c.plus) && Number.isFinite(prix(x));
  } catch {
    return false;
  }
}

export function PanierProvider({ children }: { children: ReactNode }) {
  const [articles, setArticles] = useState<Article[]>([]);
  const [pret, setPret] = useState(false);
  const [ajout, setAjout] = useState<Article | null>(null);

  useEffect(() => {
    try {
      const lu = JSON.parse(localStorage.getItem(CLE) ?? "[]");
      if (Array.isArray(lu)) setArticles(lu.filter(valide));
    } catch {
      /* stockage indisponible : le panier vit le temps de la visite */
    }
    setPret(true);
  }, []);

  useEffect(() => {
    if (!pret) return;
    try {
      localStorage.setItem(CLE, JSON.stringify(articles));
    } catch {
      /* idem */
    }
  }, [articles, pret]);

  const ajouter = useCallback((a: Article) => {
    setArticles((l) => {
      const i = l.findIndex((x) => cle(x) === cle(a));
      return i < 0 ? [...l, a] : l.map((x, j) => (j === i ? { ...x, quantite: Math.min(9, x.quantite + a.quantite) } : x));
    });
    setAjout(a);
  }, []);
  const changer = useCallback((c: string, quantite: number) => {
    setArticles((l) => (quantite < 1 ? l.filter((x) => cle(x) !== c) : l.map((x) => (cle(x) === c ? { ...x, quantite: Math.min(9, quantite) } : x))));
  }, []);
  const completer = useCallback((c: string, b: Bracelet) => {
    setArticles((l) => {
      const neuf = l.map((x) => (x.type === "montre" && cle(x) === c ? { ...x, choix: { ...x.choix, plus: [...plus(x.choix), b] } } : x));
      // deux lignes devenues semblables n'en font plus qu'une
      return neuf.filter((x, i) => neuf.findIndex((y) => cle(y) === cle(x)) === i).map((x) => ({ ...x, quantite: Math.min(9, neuf.filter((y) => cle(y) === cle(x)).reduce((n, y) => n + y.quantite, 0)) }));
    });
  }, []);
  const fermer = useCallback(() => setAjout(null), []);

  const valeur = useMemo(
    () => ({
      articles,
      pret,
      ajout,
      ajouter,
      changer,
      completer,
      fermer,
      nombre: articles.reduce((n, a) => n + a.quantite, 0),
      total: articles.reduce((n, a) => n + a.quantite * prix(a), 0),
    }),
    [articles, pret, ajout, ajouter, changer, completer, fermer],
  );
  return <Contexte.Provider value={valeur}>{children}</Contexte.Provider>;
}

export function usePanier() {
  const c = useContext(Contexte);
  if (!c) throw new Error("usePanier hors du panier");
  return c;
}
