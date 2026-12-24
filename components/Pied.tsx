import Link from "next/link";
import Photo from "./Photo";
import Aiguilles from "./Aiguilles";
import { montres } from "@/lib/montres";

export default function Pied() {
  return (
    <footer className="pied" data-ton="sombre">
      <div className="eclipse" aria-hidden="true">
        <div className="eclipse-cadre">
          <Photo src="/images/eclipse.webp" mobile="/images/eclipse-mobile.webp" alt="" />
          <Aiguilles lumiere="eclipse" ombre={0} />
        </div>
      </div>
      <div className="pied-bas">
        <Link href="/" className="pied-nom">Maison Faustian</Link>
        <nav aria-label="Pied de page">
          {montres.map((m) => (
            <Link key={m.slug} href={`/montres/${m.slug}`}>{m.nom}</Link>
          ))}
          <Link href="/maison">La maison</Link>
        </nav>
        <p>© {new Date().getFullYear()} Maison Faustian</p>
      </div>
    </footer>
  );
}
