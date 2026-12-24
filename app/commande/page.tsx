import type { Metadata } from "next";
import Commande from "@/components/Commande";
import Pan from "@/components/Pan";

export const metadata: Metadata = { title: "Commande" };

export default function Page() {
  return (
    <Pan className="page">
      <h1>Commande</h1>
      <Commande />
    </Pan>
  );
}
