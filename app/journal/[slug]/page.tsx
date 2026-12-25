import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import CroixDeMalte from "@/components/CroixDeMalte";
import Pan from "@/components/Pan";
import Vignette from "@/components/Vignette";
import Vue from "@/components/Vue";
import { article, journal } from "@/lib/journal";
import { dateLongue } from "@/lib/rubriques";

type Props = { params: Promise<{ slug: string }> };

// un article pas encore paru répond « page introuvable », puis la page se refait dans l'heure
export const revalidate = 3600;
export const generateStaticParams = async () => (await journal()).map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = await article((await params).slug);
  return a ? { title: a.titre, description: a.resume, openGraph: { type: "article", publishedTime: a.date, images: [a.image] } } : {};
}

export default async function Page({ params }: Props) {
  const a = await article((await params).slug);
  if (!a) notFound();
  const autres = (await journal()).filter((x) => x.slug !== a.slug);
  // d'abord un article de la même rubrique, puis le plus récent
  const proche = autres.find((x) => x.rubrique === a.rubrique) ?? autres[0];
  const suivants = [proche, autres.find((x) => x !== proche)!];
  return (
    <>
      <Pan className="ouverture">
        <article className="article">
          <header>
            <h1 className="titre">{a.titre}</h1>
            <p>{a.resume}</p>
            <p className="article-duree"><time dateTime={a.date}>{dateLongue(a.date)}</time>, {a.minutes}&nbsp;minutes de lecture</p>
          </header>
          {a.dessin
            ? <div className="article-dessin"><Image src={a.image} alt={a.alt} width={1600} height={1224} sizes="(max-width: 760px) 100vw, 900px" preload /></div>
            : <Vue src={a.image} alt={a.alt} ratio="16 / 9" ratioMobile="4 / 5" sizes="100vw" position={a.position} glisse preload />}
          <div className="article-corps">
            {a.corps.map((b, n) =>
              "h" in b ? <h2 key={n}>{b.h}</h2>
              : "p" in b ? <p key={n}>{b.p}</p>
              : "croix" in b ? <div key={n} className="article-croix"><CroixDeMalte /></div>
              : <Vue key={n} src={b.image} alt={b.alt} legende={b.legende} ratio="3 / 2" sizes="(max-width: 760px) 100vw, 900px" />,
            )}
            {a.source && <p className="article-source">Source&nbsp;: <a className="lien-texte" href={a.source.href} rel="noopener" target="_blank">{a.source.nom}</a></p>}
            {a.auto && <p className="article-source">Article écrit par notre site à partir de cette page, puis comparé à elle phrase par phrase. Une erreur&nbsp;? <Link className="lien-texte" href="/contact">Dites-le-nous</Link></p>}
          </div>
        </article>
      </Pan>
      <Pan className="aere">
        <h2 className="titre">À lire ensuite</h2>
        <div className="journal-suite deux-articles">{suivants.map((s) => <Vignette key={s.slug} a={s} />)}</div>
        <p className="suite"><Link className="lien" href="/journal">Tout le journal</Link></p>
      </Pan>
    </>
  );
}
