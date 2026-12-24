import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Pan from "@/components/Pan";
import Photo from "@/components/Photo";

export const metadata: Metadata = { title: "La maison", description: "Deux jeunes créateurs, une amitié née de l’horlogerie." };

// Photos provisoires, libres de droits (Unsplash) : David Vives, Igor Sporynin, Domenico Adornato.
const MER = "https://images.unsplash.com/photo-1601723409541-82a67876889e?w=2400&q=85&fm=jpg&sat=-100";
const ECUME = "https://images.unsplash.com/photo-1713885638072-21d02e23946f?w=1600&q=85&fm=jpg&sat=-100";
const VILLAGE = "https://images.unsplash.com/photo-1761289170379-c17c7853e6bc?w=2000&q=85&fm=jpg&sat=-100";

export default function Maison() {
  return (
    <>
      <Pan className="plein plein-milieu">
        <Photo src={MER} alt="Un voilier au mouillage sur une mer calme" position="70% 100%" positionMobile="82% 100%" preload />
        <div className="plein-texte"><h1>La maison</h1></div>
      </Pan>
      <Pan className="recit">
        <p>Nous sommes deux, jeunes, et passionnés d’horlogerie depuis des années.</p>
        <p>Cette passion nous a fait nous rencontrer. Notre amitié s’est construite autour d’elle.</p>
        <div className="duo">
          <div className="rond"><Image src={ECUME} alt="L’écume qui se retire sur la plage" fill sizes="(max-width: 760px) 90vw, 45vw" /></div>
          <div className="rond"><Image src="/images/garoupe-corne.webp" alt="La courbe d’une corne en acier poli" fill sizes="(max-width: 760px) 90vw, 45vw" /></div>
        </div>
      </Pan>
      <Pan ton="sombre" className="plein plein-ombre">
        <Photo src={VILLAGE} alt="Un escalier de pierre qui descend vers la mer" position="50% 45%" />
      </Pan>
      <Pan className="recit">
        <p>
          Nous nous sommes fait une promesse&nbsp;: proposer des montres de la meilleure qualité, au meilleur prix, et
          transmettre à travers elles l’émotion qui nous a réunis.
        </p>
        <p>Maison Faustian est une marque indépendante.</p>
        <Link className="bouton" href="/montres">Voir les montres</Link>
      </Pan>
    </>
  );
}
