import Image from "next/image";
import Link from "next/link";
import Montre from "@/components/Montre";
import Ouverture from "@/components/Ouverture";
import Photo from "@/components/Photo";
import { montre } from "@/lib/montres";

export default function Accueil() {
  const garoupe = montre("garoupe")!;
  return (
    <>
      <h1 className="invisible">Maison Faustian</h1>

      <Ouverture
        legende={
          <>
            <h2>Garoupe</h2>
            <Link className="lien" href="/montres/garoupe">Voir la montre</Link>
          </>
        }
      >
        <Montre montre={garoupe} sizes="(max-width: 760px) 420vw, 225vw" loupe priority />
      </Ouverture>

      <section className="promesse" data-ton="clair">
        <p>
          Deux amis, la même passion pour l’horlogerie, et une promesse : proposer des montres de la meilleure
          qualité, au meilleur prix.
        </p>
        <Link className="lien" href="/maison">La maison</Link>
      </section>

      <section className="plein" data-ton="clair">
        <Photo src="/images/persiennes.webp" mobile="/images/persiennes-mobile.webp" alt="La Garoupe posée sur un mur blanc, sous la lumière des persiennes" />
      </section>

      <section className="plein" data-ton="sombre">
        <Photo src="/images/esterel-macro.webp" mobile="/images/esterel-mobile.webp" alt="L’Estérel noire, vue de trois quarts dans la pénombre" />
        <div className="plein-texte">
          <h2>Estérel</h2>
          <Link className="lien" href="/montres/esterel">Voir la montre</Link>
        </div>
      </section>

      <section className="orbe" data-ton="clair">
        <h2>Rade</h2>
        <div className="rond">
          <Image src="/images/rade-secondes.webp" alt="Le compteur des secondes de la Rade" fill sizes="(max-width: 760px) 88vw, 50vw" />
        </div>
        <Link className="lien" href="/montres/rade">Voir la montre</Link>
      </section>
    </>
  );
}
