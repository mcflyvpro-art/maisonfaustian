import type { Metadata } from "next";
import Pan from "@/components/Pan";
import Panier from "@/components/Panier";

export const metadata: Metadata = { title: "Panier" };

export default function Page() {
  return (
    <Pan className="page">
      <h1>Panier</h1>
      <Panier />
    </Pan>
  );
}
