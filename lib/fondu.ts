"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const GARDEES = 8;

/**
 * La bonne image, à chaque fois. Les images déjà vues restent prêtes ; celle que l'on demande paraît dès qu'elle est
 * chargée, tout de suite si elle l'est déjà, et l'ancienne reste en place en attendant.
 */
export function useFondu(src: string) {
  const [pile, setPile] = useState([src]);
  const [vue, setVue] = useState(src);
  const pretes = useRef(new Set<string>());
  const voulue = useRef(src);

  useEffect(() => {
    voulue.current = src;
    if (pretes.current.has(src)) setVue(src);
    setPile((p) => {
      if (p.includes(src)) return p;
      const n = [...p, src].slice(-GARDEES);
      p.forEach((s) => { if (!n.includes(s)) pretes.current.delete(s); });
      return n;
    });
  }, [src]);

  const prete = useCallback((s: string) => {
    pretes.current.add(s);
    if (s === voulue.current) setVue(s);
  }, []);

  return { pile, vue, prete };
}
