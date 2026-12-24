import Image from "next/image";

/**
 * Une image dans son cadre.
 *   forme : « voute » reprend l'arrondi de la maison en haut du cadre, « rond » est un cercle, « droit » n'a pas d'arrondi ;
 *   glisse : l'image défile un peu moins vite que son cadre (voir Defilement).
 */
export default function Vue({ src, mobile, alt, ratio = "4 / 5", ratioMobile, sizes = "(max-width: 760px) 100vw, 50vw", forme = "droit", glisse = false, position, legende, preload = false }: {
  src: string;
  mobile?: string;
  alt: string;
  ratio?: string;
  ratioMobile?: string;
  sizes?: string;
  forme?: "droit" | "voute" | "rond";
  glisse?: boolean;
  position?: string;
  legende?: string;
  preload?: boolean;
}) {
  const style = { objectPosition: position };
  const cadre = (
    <div className={`vue ${forme}`} data-glisse={glisse || undefined} style={{ "--ratio": ratio, "--ratio-m": ratioMobile ?? ratio } as React.CSSProperties}>
      <div className="vue-corps">
        {mobile && <Image className="vue-tel" src={mobile} alt={alt} fill sizes="100vw" style={style} />}
        <Image className={mobile ? "vue-pc" : undefined} src={src} alt={alt} fill sizes={sizes} preload={preload} style={style} />
      </div>
    </div>
  );
  return legende ? <figure>{cadre}<figcaption>{legende}</figcaption></figure> : cadre;
}
