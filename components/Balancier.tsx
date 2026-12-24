"use client";

import { useEffect, useRef } from "react";

/** Le balancier qui bat, au ralenti. La boucle se referme au bout de sa course, là où il s'arrête de toute façon. */
export default function Balancier() {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = video.current;
    if (!v || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const vue = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {}); // en mode économie d'énergie, l'image reste fixe
      else v.pause();
    }, { rootMargin: "20% 0px" });
    vue.observe(v);
    return () => vue.disconnect();
  }, []);
  return (
    <div className="vue rond balancier" style={{ "--ratio": "1" } as React.CSSProperties}>
      <video ref={video} src="/video/balancier.mp4" poster="/images/balancier.webp" muted loop playsInline preload="none" width={900} height={900} aria-label="Le balancier de la montre qui oscille, au ralenti" />
    </div>
  );
}
