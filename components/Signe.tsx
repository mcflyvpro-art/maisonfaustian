/**
 * Le signe de la maison : un demi-cadran dont la ligne arrive à midi et se déroule comme une pellicule. Au bout, un F.
 * Le grand trait et le petit ont les proportions des deux aiguilles. `fort` épaissit les traits pour les petites tailles.
 * Le tracé est calculé par outils/montre-3d/signe.py : ne pas le retoucher à la main.
 */
export const TRACES = {
  leger: "M0 50A50 50 0 0 1 0-50H49V-48.1H0A48.1 48.1 0 0 0 0 48.1ZM-9 -47.251A48.1 48.1 0 0 1 0 -48.1V48.1A48.1 48.1 0 0 1 -9 47.251ZM0 -0.95H32.5V0.95H0Z",
  fort: "M0 50A50 50 0 0 1 0-50H49V-45.8H0A45.8 45.8 0 0 0 0 45.8ZM-13 -43.916A45.8 45.8 0 0 1 0 -45.8V45.8A45.8 45.8 0 0 1 -13 43.916ZM0 -2.1H32.5V2.1H0Z",
};

export default function Signe({ fort = false, className = "" }: { fort?: boolean; className?: string }) {
  return (
    <svg className={`signe ${className}`} viewBox="-51 -51 102 102" aria-hidden="true">
      <path d={TRACES[fort ? "fort" : "leger"]} fill="currentColor" />
    </svg>
  );
}
