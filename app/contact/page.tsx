import type { Metadata } from "next";
import Link from "next/link";
import { Edito } from "@/components/Blocs";
import Pan from "@/components/Pan";
import Vue from "@/components/Vue";
import { maison } from "@/lib/maison";
import { ECUME } from "@/lib/photos";

export const metadata: Metadata = { title: "Contact" };

export default function Contact() {
  return (
    <>
      <Pan className="ouverture">
        <Edito titre="Contact" niveau={1} image={<Vue src={ECUME} alt="L’écume qui se retire sur la plage" ratio="4 / 5" forme="voute" preload />}>
          <p>Une question, un essai, une idée de gravure : écrivez-nous.</p>
          <dl className="coordonnees">
            <div><dt>E-mail</dt><dd>{maison.email}</dd></div>
            <div><dt>Téléphone</dt><dd>{maison.telephone}</dd></div>
            <div><dt>Salon d’essayage</dt><dd>{maison.adresse}</dd></div>
            <div><dt>Horaires</dt><dd>{maison.horaires}</dd></div>
          </dl>
        </Edito>
      </Pan>
      <Pan className="aere serre">
        <ul className="promesses">
          <li><h2>Une montre en panne</h2><p>Dites-nous ce qu’elle fait, depuis quand, et joignez une photo du cadran.</p><Link className="lien petit" href="/services">Entretien et garantie</Link></li>
          <li><h2>Une commande</h2><p>Indiquez le numéro reçu par e-mail. Nous répondons plus vite.</p><Link className="lien petit" href="/livraison">Livraison et retours</Link></li>
          <li><h2>Un cadeau</h2><p>Donnez-nous la date. Nous vous dirons si la gravure est possible à temps.</p><Link className="lien petit" href="/composer">Composer une montre</Link></li>
          <li><h2>Une question courante</h2><p>La réponse est peut-être déjà écrite.</p><Link className="lien petit" href="/questions">Questions fréquentes</Link></li>
        </ul>
      </Pan>
    </>
  );
}
