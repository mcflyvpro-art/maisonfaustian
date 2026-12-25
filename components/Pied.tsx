import Link from "next/link";
import Pan from "./Pan";
import SigneTrace from "./SigneTrace";
import { modeles } from "@/lib/catalogue";
import { AVIS_PROVISOIRE } from "@/lib/maison";

const colonnes: [string, [string, string][]][] = [
  ["Boutique", [["/montres", "Toutes les montres"], ...modeles.map((m) => [`/montres/${m.slug}`, m.nom] as [string, string]), ["/bracelets", "Bracelets"], ["/bracelets#pieces", "Couronnes et boucles"], ["/composer", "Composer sa montre"], ["/guide-des-tailles", "Trouver sa taille"]]],
  ["La maison", [["/maison", "Notre histoire"], ["/inspirations", "Nos inspirations"], ["/savoir-faire", "Savoir-faire"], ["/ateliers", "Les ateliers"], ["/journal", "Le journal"], ["/lexique", "Le lexique"]]],
  ["Service", [["/services", "Entretien et garantie"], ["/livraison", "Livraison et retours"], ["/retractation", "Se rétracter"], ["/questions", "Questions fréquentes"], ["/contact", "Contact"]]],
  ["Informations", [["/mentions-legales", "Mentions légales"], ["/conditions-de-vente", "Conditions de vente"], ["/confidentialite", "Confidentialité"]]],
];

export default function Pied() {
  return (
    <Pan ton="sombre" forme="vague" className="pied">
      <footer>
        <SigneTrace className="pied-signe" />
        <Link href="/" className="pied-nom">Maison Faustian</Link>
        <nav aria-label="Pied de page">
          {colonnes.map(([titre, liens]) => (
            <div key={titre}>
              <h2>{titre}</h2>
              <ul>
                {liens.map(([href, nom]) => <li key={href}><Link href={href}>{nom}</Link></li>)}
              </ul>
            </div>
          ))}
        </nav>
        <div className="pied-bas">
          <p>{AVIS_PROVISOIRE}</p>
          <p>© {new Date().getFullYear()} Maison Faustian</p>
        </div>
      </footer>
    </Pan>
  );
}
