"use client";

import { useEffect, useId, useRef } from "react";
import { TRACES } from "./Signe";

/** Le signe qui se dessine d'une seule ligne, une fois, quand il arrive à l'écran. */
export default function SigneTrace({ className = "" }: { className?: string }) {
  const boite = useRef<HTMLDivElement>(null);
  const id = useId();
  useEffect(() => {
    const el = boite.current;
    if (!el) return;
    const vue = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      el.dataset.trace = "";
      vue.disconnect();
    }, { threshold: 0.6 });
    vue.observe(el);
    return () => vue.disconnect();
  }, []);
  return (
    <div className={`signe-trace ${className}`} ref={boite}>
      <svg viewBox="-51 -51 102 102" aria-hidden="true">
        <mask id={id} maskUnits="userSpaceOnUse" x="-51" y="-51" width="102" height="102">
          <g fill="none" stroke="#fff">
            <path className="t1" pathLength="1" strokeWidth="5" d="M0 49.05A49.05 49.05 0 0 1 0-49.05H50" />
            <path className="t2" pathLength="1" strokeWidth="12" d="M-5-49V49" />
            <path className="t3" pathLength="1" strokeWidth="4" d="M0 0H33" />
          </g>
        </mask>
        <path mask={`url(#${id})`} d={TRACES.leger} fill="currentColor" />
      </svg>
    </div>
  );
}
