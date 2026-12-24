import { getImageProps } from "next/image";
import type { CSSProperties } from "react";

/** Photo plein cadre. Une copie floue, déjà prête, apparaît par-dessus quand l'image est recouverte. */
export default function Photo({ src, mobile, alt, position, positionMobile, preload = false }: {
  src: string;
  mobile?: string;
  alt: string;
  position?: string;
  positionMobile?: string;
  preload?: boolean;
}) {
  const image = (s: string, sizes: string, loading?: "eager") => {
    const { style: _s, ...p } = getImageProps({ src: s, alt, fill: true, sizes, loading }).props;
    return p;
  };
  // sans version verticale, l'image est recadrée en hauteur : il en faut une plus grande que la largeur de l'écran
  const media = "(max-width: 760px), (max-aspect-ratio: 10/11)";
  const lien = { "--pos": position, "--pos-m": positionMobile ?? position } as CSSProperties;
  return (
    <div className="photo" style={lien}>
      <picture>
        {mobile && <source media={media} srcSet={image(mobile, "100vw").srcSet} sizes="100vw" />}
        <img {...image(src, mobile ? "100vw" : "(max-width: 760px) 80vh, (max-aspect-ratio: 10/11) 80vh, 100vw", preload ? "eager" : undefined)} alt={alt} fetchPriority={preload ? "high" : undefined} />
      </picture>
      <picture className="photo-floue" aria-hidden="true">
        {mobile && <source media={media} srcSet={image(mobile, "64px").srcSet} sizes="64px" />}
        <img {...image(src, "64px")} alt="" />
      </picture>
    </div>
  );
}
