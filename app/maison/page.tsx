import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Pan from "@/components/Pan";
import Photo from "@/components/Photo";

export const metadata: Metadata = { title: "La maison", description: "Charles et Samuel, deux Avignonnais, se sont rencontrés à l’internat et ont parlé de montres pendant trois ans. Puis ils ont voulu faire les leurs." };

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
        <p>
          Nous sommes d’Avignon tous les&nbsp;deux. Nous nous sommes rencontrés au lycée, à l’internat, et nous sommes devenus
          amis en parlant de montres.
        </p>
        <div className="duo">
          <div className="rond"><Image src={ECUME} alt="L’écume qui se retire sur la plage" fill sizes="(max-width: 760px) 90vw, 45vw" /></div>
          <div className="rond"><Image src="/images/garoupe-corne.webp" alt="La courbe d’une corne en acier poli" fill sizes="(max-width: 760px) 90vw, 45vw" /></div>
        </div>
      </Pan>
      <Pan ton="sombre" className="histoire">
        <div>
          <p>
            Cela a duré trois ans. Le soir, l’un trouvait une montre et l’autre la démontait en paroles&nbsp;:
            la boîte, le cadran, la forme des aiguilles, ce que nous aurions fait autrement. Nous avons appris en regardant et
            en lisant, jusqu’à comprendre comment un échappement découpe le temps, et pourquoi une simple facette suffit à
            faire vivre une aiguille.
          </p>
          <p>À force de dire ce que nous aurions fait autrement, nous avons fini par vouloir le faire.</p>
        </div>
      </Pan>
      <Pan className="plein">
        <Photo src={VILLAGE} alt="Un escalier de pierre qui descend vers la mer" position="50% 45%" />
      </Pan>
      <Pan className="histoire">
        <div>
          <p>
            Pour nous, l’horlogerie est l’art suprême. Il y a de la sculpture dans une corne, de l’architecture dans un
            mouvement, et tout cela tient sous une manche de chemise.
          </p>
          <p>
            Nous aimons aussi le cinéma, l’art, et la vie en général. Certains films nous ont appris autant qu’un
            cadran&nbsp;: où placer la lumière, et combien de temps la laisser.
          </p>
        </div>
      </Pan>
      <Pan ton="sombre" className="plein">
        <Photo src="/images/esterel-macro.webp" mobile="/images/esterel-mobile.webp" alt="L’Estérel noire, vue de trois quarts dans la pénombre" />
      </Pan>
      <Pan className="histoire">
        <div>
          <p>
            Nous arrivons dans un métier où certaines maisons ont deux siècles d’avance. Nous y cherchons notre place, avec une
            promesse faite au tout début&nbsp;: la meilleure qualité possible, au meilleur prix possible.
          </p>
          <p>
            Le reste ne se promet pas, nous pouvons seulement l’espérer. Qu’un matin, en attachant votre montre, vous
            ressentiez un peu de ce que nous ressentions à l’internat, quand l’un de nous disait à l’autre&nbsp;: <span className="bloc">«&nbsp;Regarde celle-ci.&nbsp;»</span>
          </p>
          <p className="signature">Charles et Samuel</p>
          <Link className="bouton" href="/montres">Voir les montres</Link>
        </div>
      </Pan>
    </>
  );
}
