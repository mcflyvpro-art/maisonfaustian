import Link from "next/link";
import Accueil from "@/components/Accueil";
import Essayage from "@/components/Essayage";
import Pan from "@/components/Pan";
import Photo from "@/components/Photo";

const MER = "https://images.unsplash.com/photo-1601723409541-82a67876889e?w=2400&q=85&fm=jpg&sat=-100";

export default function Page() {
  return (
    <>
      <Pan className="pan-film">
        <h1 className="invisible">Maison Faustian</h1>
        <Accueil />
      </Pan>

      <Pan className="promesse">
        <p>
          Charles et Samuel, deux Avignonnais, se sont rencontrés à l’internat. Ils ont parlé de montres pendant trois ans,
          puis ils ont voulu faire les leurs.
        </p>
        <Link className="lien" href="/maison">Leur histoire</Link>
      </Pan>

      <Pan className="plein">
        <Photo src="/images/persiennes.webp" mobile="/images/persiennes-mobile.webp" alt="La Garoupe posée sur un mur blanc, sous la lumière des persiennes" />
      </Pan>

      <Pan ton="sombre" className="plein">
        <Photo src="/images/esterel-macro.webp" mobile="/images/esterel-mobile.webp" alt="L’Estérel noire, vue de trois quarts dans la pénombre" />
        <div className="plein-texte">
          <h2>Estérel</h2>
          <Link className="lien" href="/montres/esterel">Voir la montre</Link>
        </div>
      </Pan>

      <Pan ton="sombre" className="plein plein-ombre">
        <Photo src="/images/rade-macro.webp" mobile="/images/rade-mobile.webp" alt="La Rade et son compteur des secondes à six heures" position="50% 40%" />
        <div className="plein-texte">
          <h2>Rade</h2>
          <Link className="lien" href="/montres/rade">Voir la montre</Link>
        </div>
      </Pan>

      <Pan className="studio">
        <Essayage />
      </Pan>

      <Pan ton="sombre" className="plein plein-ombre">
        <Photo src="/images/mouvement.webp" mobile="/images/mouvement-mobile.webp" alt="Le mouvement automatique et sa masse oscillante montée sur billes" />
        <div className="plein-texte">
          <h2>Le mouvement</h2>
          <Link className="lien" href="/savoir-faire">Le savoir-faire</Link>
        </div>
      </Pan>

      <Pan className="plein plein-haut">
        <Photo src={MER} alt="Un voilier au mouillage sur une mer calme" position="70% 100%" positionMobile="82% 100%" />
        <div className="plein-texte">
          <h2>La maison</h2>
          <Link className="lien" href="/maison">Notre histoire</Link>
        </div>
      </Pan>
    </>
  );
}
