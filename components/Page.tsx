import type { ReactNode } from "react";
import Pan from "./Pan";

/** Page de texte : un grand titre, puis des paragraphes courts. */
export default function Page({ titre, chapeau, children, large = false }: { titre: string; chapeau?: string; children: ReactNode; large?: boolean }) {
  return (
    <Pan className="page">
      <h1>{titre}</h1>
      {chapeau && <p className="chapeau">{chapeau}</p>}
      <div className={large ? "page-large" : "page-texte"}>{children}</div>
    </Pan>
  );
}
