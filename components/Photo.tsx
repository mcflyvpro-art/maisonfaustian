import { getImageProps } from "next/image";

/** Photo plein cadre, avec un cadrage différent sur téléphone si on en fournit un. */
export default function Photo({ src, mobile, alt, position, positionMobile }: {
  src: string;
  mobile?: string;
  alt: string;
  position?: string;
  positionMobile?: string;
}) {
  const { props } = getImageProps({ src, alt, fill: true, sizes: "100vw" });
  const petit = mobile ? getImageProps({ src: mobile, alt, fill: true, sizes: "100vw" }).props : null;
  const { style: _, ...reste } = props;
  return (
    <picture className="photo" style={{ "--pos": position, "--pos-m": positionMobile ?? position } as React.CSSProperties}>
      {petit && <source media="(max-width: 760px), (max-aspect-ratio: 10/11)" srcSet={petit.srcSet} sizes="100vw" />}
      <img {...reste} alt={alt} />
    </picture>
  );
}
