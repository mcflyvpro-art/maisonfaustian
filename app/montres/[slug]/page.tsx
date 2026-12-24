import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Configurateur from "@/components/Configurateur";
import Pan from "@/components/Pan";
import Photo from "@/components/Photo";
import { fiche, modele, modeles } from "@/lib/catalogue";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => modeles.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const m = modele((await params).slug);
  return m ? { title: m.nom, description: m.phrase } : {};
}

export default async function Page({ params }: Props) {
  const m = modele((await params).slug);
  if (!m) notFound();
  const autres = modeles.filter((x) => x !== m);

  return (
    <>
      <Pan className="pan-produit">
        <Configurateur
          depart={m.choix}
          titre={m.nom}
          texte={<div className="options-texte"><p>{m.phrase}</p><p>{m.origine}</p></div>}
        />
      </Pan>

      <Pan ton={m.ton} className="plein">
        <Photo src={m.macro} mobile={m.macroMobile} alt={m.macroAlt} />
      </Pan>

      <Pan className="galerie">
        <ul tabIndex={0} aria-label={`Photos de la ${m.nom}`}>
          {m.galerie.map((g) => (
            <li key={g.src}><Image src={g.src} alt={g.alt} fill sizes="(max-width: 760px) 86vw, 34vw" /></li>
          ))}
        </ul>
      </Pan>

      <Pan className="fiche">
        <h2>Caractéristiques</h2>
        <dl>
          {fiche(m.choix).map(([titre, valeur]) => (
            <div key={titre}><dt>{titre}</dt><dd>{valeur}</dd></div>
          ))}
        </dl>
      </Pan>

      <Pan ton="sombre" className="plein plein-ombre">
        <Photo src="/images/mouvement.webp" mobile="/images/mouvement-mobile.webp" alt="Le mouvement automatique, vu par le fond" />
        <div className="plein-texte">
          <h2>Le mouvement</h2>
          <Link className="lien" href="/savoir-faire">Le savoir-faire</Link>
        </div>
      </Pan>

      {autres.slice(0, 1).map((a) => (
        <Pan key={a.slug} ton={a.ton} className={`plein ${a.ton === "sombre" ? "plein-ombre" : "plein-haut"}`}>
          <Photo src={a.macro} mobile={a.macroMobile} alt={a.macroAlt} />
          <div className="plein-texte">
            <h2>{a.nom}</h2>
            <Link className="lien" href={`/montres/${a.slug}`}>Voir la montre</Link>
          </div>
        </Pan>
      ))}
    </>
  );
}
