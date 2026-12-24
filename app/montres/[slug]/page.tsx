import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Montre from "@/components/Montre";
import Photo from "@/components/Photo";
import { montre, montres } from "@/lib/montres";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => montres.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const m = montre((await params).slug);
  return m ? { title: m.nom, description: m.texte } : {};
}

export default async function Page({ params }: Props) {
  const m = montre((await params).slug);
  if (!m) notFound();
  const suivante = montres[(montres.indexOf(m) + 1) % montres.length];

  return (
    <>
      <section className="face" data-ton="clair">
        <h1>{m.nom}</h1>
        <Montre montre={m} sizes="(max-width: 760px) 90vw, 50vw" priority />
        <div className="face-texte">
          <p>{m.texte}</p>
          <p>{m.origine}</p>
        </div>
      </section>

      <section className="plein" data-ton={m.macroSombre ? "sombre" : "clair"}>
        <Photo src={m.macro} mobile={m.macroMobile} alt={m.macroAlt} />
      </section>

      <section className="fiche" data-ton="clair">
        <div className="rond">
          <Image src={m.detail} alt={m.detailAlt} fill sizes="(max-width: 760px) 90vw, 45vw" />
        </div>
        <dl>
          {m.fiche.map(([titre, valeur]) => (
            <div key={titre}>
              <dt>{titre}</dt>
              <dd>{valeur}</dd>
            </div>
          ))}
        </dl>
      </section>

      <Link className="suivante" href={`/montres/${suivante.slug}`} data-ton="clair">
        <span>{suivante.nom}</span>
        <div className="suivante-cadre">
          <Montre montre={suivante} sizes="(max-width: 760px) 130vw, 60vw" />
        </div>
      </Link>
    </>
  );
}
