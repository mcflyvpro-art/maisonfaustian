"use client";

import { useEffect, useId, useRef, useState } from "react";

/**
 * La croix de Malte d'un projecteur, au tracé exact.
 * Un doigt tourne sans s'arrêter ; une fois par tour il pousse la croix d'un quart, et la pellicule avance d'une image.
 * e : distance entre les deux axes ; le doigt est à e/√2 de son centre, et l'engage sur un quart de tour.
 */
const E = 2;
const R = E / Math.SQRT2;
const CREUX = R * 0.8;
const FENTE = 0.115;
const FOND = E - R - 0.1;
const TAU = Math.PI * 2;

/** la trotteuse avance de 3 degrés à chaque image */
const PAS = 3;

function tracerCroix() {
  const p = new Path2D();
  for (let k = 0; k < 4; k++) {
    const pts: [number, number][] = [[R * 0.995, -FENTE], [FOND, -FENTE]];
    for (let t = 10; t < 180; t += 10) pts.push([FOND - FENTE * Math.sin((t * Math.PI) / 180), -FENTE * Math.cos((t * Math.PI) / 180)]);
    pts.push([FOND, FENTE], [R * 0.995, FENTE]);
    const cx = E * Math.SQRT1_2;
    const arc: [number, number][] = [];
    for (let t = -60; t <= 60; t += 2) {
      const a = ((45 + t) * Math.PI) / 180;
      const x = cx - CREUX * Math.cos(a);
      const y = cx - CREUX * Math.sin(a);
      if (Math.hypot(x, y) <= R * 0.995) arc.push([x, y]);
    }
    arc.sort((a, b) => Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0]));
    for (const [x, y] of [...pts, ...arc]) {
      const c = [1, 0, -1, 0][k];
      const s = [0, 1, 0, -1][k];
      if (!k && x === pts[0][0] && y === pts[0][1]) p.moveTo(x * c - y * s, x * s + y * c);
      else p.lineTo(x * c - y * s, x * s + y * c);
    }
  }
  p.closePath();
  p.moveTo(0.2, 0);
  p.arc(0, 0, 0.2, 0, TAU);
  return p;
}

/** le disque qui retient la croix, creusé du côté du doigt */
function tracerArret() {
  const p = new Path2D();
  const r = CREUX - 0.03;
  let debut = true;
  for (let t = 0; t <= 360; t += 2) {
    const a = (t * Math.PI) / 180;
    if (Math.hypot(r * Math.cos(a) - E, r * Math.sin(a)) < R + 0.05) continue;
    if (debut) p.moveTo(r * Math.cos(a), r * Math.sin(a));
    else p.lineTo(r * Math.cos(a), r * Math.sin(a));
    debut = false;
  }
  for (let t = -44; t <= 44; t += 2) {
    const a = (t * Math.PI) / 180;
    const x = E - (R + 0.06) * Math.cos(a);
    const y = (R + 0.06) * Math.sin(a);
    if (Math.hypot(x, y) < r) p.lineTo(x, y);
  }
  p.closePath();
  return p;
}

export default function CroixDeMalte() {
  const toile = useRef<HTMLCanvasElement>(null);
  const [vitesse, setVitesse] = useState(1);
  const cible = useRef(vitesse);
  const id = useId();

  useEffect(() => {
    const c = toile.current;
    const x = c?.getContext("2d");
    if (!c || !x) return;
    const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const croix = tracerCroix();
    const arret = tracerArret();
    const montre = new window.Image();
    montre.src = "/images/c/corps-acier-blanc-0.webp";
    let anime = 0;
    let visible = false;
    let avant = 0;
    let tours = 0.32; // tours du doigt depuis le début
    let v = 1;
    let l = 0;
    let h = 0;

    const taille = () => {
      const d = Math.min(2.5, devicePixelRatio || 1);
      l = c.offsetWidth;
      h = c.offsetHeight;
      const w = Math.round(l * d);
      const hh = Math.round(h * d);
      if (c.width !== w || c.height !== hh) {
        c.width = w;
        c.height = hh;
      }
      x.setTransform(d, 0, 0, d, 0, 0);
      dessiner();
    };

    const cadran = (cx: number, cy: number, r: number, image: number) => {
      x.save();
      x.translate(cx, cy);
      if (montre.complete && montre.naturalWidth) {
        const d = r * 2.62;
        x.drawImage(montre, -d / 2, -d / 2, d, d);
      } else {
        x.fillStyle = "#f4f4f4";
        x.beginPath();
        x.arc(0, 0, r, 0, TAU);
        x.fill();
      }
      const aiguille = (a: number, long: number, large: number, talon: number) => {
        x.save();
        x.rotate((a * Math.PI) / 180);
        x.beginPath();
        x.moveTo(0, -r * long);
        x.lineTo(r * large, -r * 0.06);
        x.lineTo(0, r * talon);
        x.lineTo(-r * large, -r * 0.06);
        x.closePath();
        x.fill();
        x.restore();
      };
      x.fillStyle = "#0c0c0c";
      aiguille(304, 0.48, 0.05, 0.14);
      aiguille(48.6, 0.72, 0.045, 0.14);
      aiguille(216 + image * PAS, 0.8, 0.012, 0.2);
      x.beginPath();
      x.arc(0, 0, r * 0.035, 0, TAU);
      x.fill();
      x.restore();
    };

    const acier = (r: number, a: number, b: string, c2: string, c3: string) => {
      const g = x.createLinearGradient(-r * Math.cos(a), -r * Math.sin(a), r * Math.cos(a), r * Math.sin(a));
      g.addColorStop(0, b);
      g.addColorStop(0.5, c2);
      g.addColorStop(1, c3);
      return g;
    };

    const dessiner = () => {
      if (!l || !h) return;
      x.clearRect(0, 0, l, h);
      const large = l > h * 1.15;
      // le doigt est face à la croix quand la partie décimale vaut 0,5
      const n = Math.floor(tours);
      const phi = (tours - n - 0.5) * TAU;
      const engage = Math.abs(phi) < Math.PI / 4;
      const beta = engage ? Math.atan2(R * Math.sin(phi), E - R * Math.cos(phi)) : phi < 0 ? -Math.PI / 4 : Math.PI / 4;
      const part = beta / (Math.PI / 2) + 0.5; // de 0 à 1 pendant l'avance
      const image = n + part;

      // le mécanisme
      const u = large ? Math.min(h * 0.172, l * 0.098) : l * 0.098;
      const mx = large ? u * 2.15 : l * 0.245;
      const my = large ? h * 0.5 : h * 0.24;
      x.save();
      x.translate(mx, my);
      x.scale(u, u);
      x.lineJoin = "round";
      // plateau
      x.fillStyle = acier(1.8, -2.2, "#5d5e60", "#2c2d2e", "#121213");
      x.beginPath();
      x.arc(0, 0, 1.78, 0, TAU);
      x.fill();
      x.lineWidth = 0.02;
      x.strokeStyle = "rgba(255,255,255,.35)";
      x.stroke();
      x.save();
      x.rotate(phi);
      x.fillStyle = acier(1.2, -2.2 - phi, "#e4e5e6", "#a3a5a7", "#5a5b5d");
      x.fill(arret);
      x.restore();
      // la croix
      x.save();
      x.translate(E, 0);
      x.rotate(Math.PI + Math.PI / 4 - beta - Math.PI / 4);
      x.shadowColor = "rgba(0,0,0,.6)";
      x.shadowBlur = u * 0.12;
      x.shadowOffsetX = u * 0.05;
      x.shadowOffsetY = u * 0.09;
      x.fillStyle = acier(1.4, -2.2 - Math.PI + beta, "#fff", "#c9cacb", "#77797b");
      x.fill(croix, "evenodd");
      x.shadowColor = "transparent";
      x.restore();
      // le doigt et les axes
      x.fillStyle = "#fff";
      x.beginPath();
      x.arc(R * Math.cos(phi), R * Math.sin(phi), 0.1, 0, TAU);
      x.fill();
      for (const cx of [0, E]) {
        x.fillStyle = "#0a0a0a";
        x.beginPath();
        x.arc(cx, 0, 0.19, 0, TAU);
        x.fill();
        x.strokeStyle = "rgba(255,255,255,.5)";
        x.stroke();
      }
      x.restore();

      // la pellicule, qui descend devant la fenêtre
      const fl = large ? l * 0.135 : l * 0.27;
      const fx = large ? l * 0.545 : l * 0.79;
      const fy = large ? h * 0.5 : h * 0.24;
      const fh = large ? h : h * 0.48;
      const pas = fl * 0.77;
      x.save();
      x.beginPath();
      x.rect(fx - fl / 2, fy - fh / 2, fl, fh);
      x.clip();
      x.fillStyle = "#0d0d0e";
      x.fillRect(fx - fl / 2, fy - fh / 2, fl, fh);
      const demi = Math.ceil(fh / pas / 2) + 1;
      for (let k = -demi; k <= demi; k++) {
        const num = n + k; // les images suivantes arrivent par le haut
        const cy = fy + (part - k) * pas;
        const devant = Math.max(0, 1 - Math.abs(cy - fy) / pas);
        x.fillStyle = `rgb(${[0, 0, 0].map(() => Math.round(92 + devant * 150)).join(",")})`;
        x.beginPath();
        x.roundRect(fx - fl * 0.34, cy - pas * 0.44, fl * 0.68, pas * 0.88, fl * 0.02);
        x.fill();
        x.save();
        x.clip();
        x.globalAlpha = 0.45 + 0.55 * devant;
        cadran(fx, cy, pas * 0.29, num);
        x.restore();
        x.fillStyle = "#cfd0d1";
        for (let q = 0; q < 4; q++) {
          for (const s of [-1, 1]) {
            x.beginPath();
            x.roundRect(fx + s * fl * 0.425 - fl * 0.036, cy + (q - 1.5) * (pas / 4) - pas * 0.05, fl * 0.072, pas * 0.1, fl * 0.014);
            x.fill();
          }
        }
      }
      const o = x.createLinearGradient(0, fy - fh / 2, 0, fy + fh / 2);
      o.addColorStop(0, "rgba(6,6,6,1)");
      o.addColorStop(0.24, "rgba(6,6,6,0)");
      o.addColorStop(0.76, "rgba(6,6,6,0)");
      o.addColorStop(1, "rgba(6,6,6,1)");
      x.fillStyle = o;
      x.fillRect(fx - fl / 2 - 1, fy - fh / 2 - 1, fl + 2, fh + 2);
      x.restore();

      // le faisceau et l'écran
      const el = large ? l * 0.285 : l * 0.86;
      const eh = large ? el * 0.78 : Math.min(el * 0.62, h * 0.42);
      const ex = large ? l - el : l * 0.07;
      const ey = large ? h * 0.5 - eh / 2 : h - eh - 4;
      // pendant l'avance, l'obturateur cache la lampe ; à pleine vitesse l'œil ne le voit plus
      const ferme = engage ? Math.max(0, 1 - Math.max(0, v - 3) / 5) : 0;
      const lampe = 1 - ferme;
      if (large && lampe > 0) {
        const g = x.createLinearGradient(fx + fl / 2, 0, ex, 0);
        g.addColorStop(0, `rgba(255,255,255,${0.34 * lampe})`);
        g.addColorStop(1, `rgba(255,255,255,${0.05 * lampe})`);
        x.fillStyle = g;
        x.beginPath();
        x.moveTo(fx + fl * 0.34, fy - pas * 0.44);
        x.lineTo(ex, ey);
        x.lineTo(ex, ey + eh);
        x.lineTo(fx + fl * 0.34, fy + pas * 0.44);
        x.closePath();
        x.fill();
      }
      x.save();
      x.beginPath();
      x.rect(ex, ey, el, eh);
      x.clip();
      x.fillStyle = "#0b0b0b";
      x.fillRect(ex, ey, el, eh);
      x.globalAlpha = lampe;
      const f = x.createRadialGradient(ex + el * 0.4, ey + eh * 0.3, 0, ex + el / 2, ey + eh / 2, el * 0.75);
      f.addColorStop(0, "#fdfdfd");
      f.addColorStop(1, "#c6c7c8");
      x.fillStyle = f;
      x.fillRect(ex, ey, el, eh);
      cadran(ex + el / 2, ey + eh / 2, eh * 0.4, Math.round(image));
      x.restore();
    };

    const image = (t: number) => {
      anime = visible ? requestAnimationFrame(image) : 0;
      const dt = Math.min(50, t - avant) / 1000;
      avant = t;
      v += (cible.current - v) * Math.min(1, dt * 4);
      tours += v * dt;
      if (tours > 1200) tours -= 1200; // 1200 images de 3 degrés font dix tours pile
      dessiner();
    };
    const vue = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !anime && !calme) {
        avant = performance.now();
        anime = requestAnimationFrame(image);
      }
    });
    vue.observe(c);
    const mesure = new ResizeObserver(taille);
    mesure.observe(c);
    montre.onload = dessiner;
    return () => {
      cancelAnimationFrame(anime);
      visible = false;
      vue.disconnect();
      mesure.disconnect();
    };
  }, []);

  return (
    <div className="croix">
      <canvas ref={toile} role="img" aria-label="La croix de Malte d’un projecteur : à chaque tour du doigt, la croix fait un quart de tour et la pellicule avance d’une image" />
      <div className="croix-reglage">
        <label htmlFor={id}>{vitesse === 1 ? "Une image par seconde" : `${vitesse} images par seconde`}</label>
        <input id={id} type="range" min={1} max={24} step={1} value={vitesse} onChange={(e) => { const n = Number(e.target.value); cible.current = n; setVitesse(n); }} />
      </div>
    </div>
  );
}
