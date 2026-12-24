import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Vignette } from "@/components/Blocs";
import Pan from "@/components/Pan";
import Vue from "@/components/Vue";
import { article, carnet } from "@/lib/carnet";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => carnet.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = article((await params).slug);
  return a ? { title: a.titre, description: a.resume } : {};
}

export default async function Page({ params }: Props) {
  const a = article((await params).slug);
  if (!a) notFound();
  const i = carnet.indexOf(a);
  const suivants = [carnet[(i + 1) % carnet.length], carnet[(i + 2) % carnet.length]];
  return (
    <>
      <Pan className="ouverture">
        <article className="article">
          <header>
            <h1 className="titre">{a.titre}</h1>
            <p>{a.resume}</p>
            <p className="article-duree">{a.minutes} minutes de lecture</p>
          </header>
          <Vue src={a.image} alt={a.alt} ratio="16 / 9" ratioMobile="4 / 5" sizes="100vw" position={a.position} glisse preload />
          <div className="article-corps">
            {a.corps.map((b, n) =>
              "h" in b ? <h2 key={n}>{b.h}</h2>
              : "p" in b ? <p key={n}>{b.p}</p>
              : <Vue key={n} src={b.image} alt={b.alt} legende={b.legende} ratio="3 / 2" sizes="(max-width: 760px) 100vw, 900px" />,
            )}
            {a.source && <p className="article-source">Source&nbsp;: <a className="lien-texte" href={a.source.href} rel="noopener" target="_blank">{a.source.nom}</a></p>}
          </div>
        </article>
      </Pan>
      <Pan className="aere">
        <h2 className="titre">À lire ensuite</h2>
        <div className="carnet-liste deux-articles">{suivants.map((s) => <Vignette key={s.slug} a={s} />)}</div>
        <p className="suite"><Link className="lien" href="/carnet">Tout le carnet</Link></p>
      </Pan>
    </>
  );
}
