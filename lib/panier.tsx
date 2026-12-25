"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { boites, bracelets, modeles, prixMontre, tailles, type Bracelet, type Choix } from "./catalogue";

export type Article =
  | { type: "montre"; choix: Choix; quantite: number }
  | { type: "bracelet"; bracelet: Bracelet; quantite: number };

const CLE = "maison-faustian-panier-2";
export const cle = (a: Article) =>
  a.type === "montre" ? `m-${Object.values(a.choix).join("-")}` : `b-${a.bracelet}`;
export const prix = (a: Article) => (a.type === "montre" ? prixMontre(a.choix) : bracelets[a.bracelet].seul);

type Etat = {
  articles: Article[];
  pret: boolean;
  nombre: number;
  total: number;
  ajout: Article | null;
  ajouter: (a: Article) => void;
  changer: (c: string, quantite: number) => void;
  fermer: () => void;
};

const Contexte = createContext<Etat | null>(null);

function valide(a: unknown): a is Article {
  const x = a as Article;
  try {
    if (!(x.quantite > 0)) return false;
    if (x.type === "bracelet") return x.bracelet in bracelets;
    const c = x.choix;
    return modeles.some((m) => m.id === c.modele) && c.boite in boites && c.bracelet in bracelets && c.taille in tailles && Number.isFinite(prix(x));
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
  const fermer = useCallback(() => setAjout(null), []);

  const valeur = useMemo(
    () => ({
      articles,
      pret,
      ajout,
      ajouter,
      changer,
      fermer,
      nombre: articles.reduce((n, a) => n + a.quantite, 0),
      total: articles.reduce((n, a) => n + a.quantite * prix(a), 0),
    }),
    [articles, pret, ajout, ajouter, changer, fermer],
  );
  return <Contexte.Provider value={valeur}>{children}</Contexte.Provider>;
}

export function usePanier() {
  const c = useContext(Contexte);
  if (!c) throw new Error("usePanier hors du panier");
  return c;
}
