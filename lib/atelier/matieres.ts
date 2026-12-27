import * as T from "three";

/**
 * Les matières des montres. Les fichiers 3D ne contiennent que des formes et des noms de matière :
 * le poli, le satiné, les perles et les côtes sont dessinés ici, à la bonne échelle quel que soit le zoom.
 */
type Grain = "aucun" | "droit" | "rond" | "rayon" | "grene" | "cotes" | "perle" | "faisceau";
type Reglage = { c: number | [number, number, number]; m: number; r: number; grain?: Grain; force?: number; aniso?: number; ech?: number; vernis?: number; clair?: number; /** relève la pente vers la lumière : une lunette inclinée reflète la lampe, pas le fond de la pièce */ leve?: number };

const GENRE: Record<Grain, number> = { aucun: 0, droit: 1, rond: 2, rayon: 3, grene: 4, cotes: 5, perle: 6, faisceau: 7 };

const REGLAGES: Record<string, Reglage> = {
  acier_poli: { c: 0.8, m: 1, r: 0.09 },
  acier_satin: { c: 0.58, m: 1, r: 0.3, grain: "droit", force: 0.1, aniso: 0.6, ech: 28 },
  noir_poli: { c: 0.022, m: 1, r: 0.14, vernis: 0.8 },
  noir_miroir: { c: 0.004, m: 0, r: 0.06, vernis: 1 },
  noir_satin: { c: 0.02, m: 0.5, r: 0.46 },
  noir_mat: { c: 0.006, m: 0, r: 0.9 },
  noir_pont: { c: 0.03, m: 1, r: 0.38, grain: "droit", force: 0.1, aniso: 0.5, ech: 28 },
  noir_anglage: { c: 0.3, m: 1, r: 0.12 },
  miroir: { c: 0.78, m: 1, r: 0.06 },
  // une seule matière chaude par montre : la croix de L'Instant est en or rose, tout le reste est gris
  or_rose: { c: [0.77, 0.505, 0.36], m: 1, r: 0.1 },
  or_rose_satin: { c: [0.73, 0.48, 0.345], m: 1, r: 0.24, grain: "rayon", force: 0.035, aniso: 0.5, ech: 130 },
  rhodium: { c: [0.6, 0.595, 0.58], m: 1, r: 0.27, grain: "rond", force: 0.06, aniso: 0.55, ech: 26 },
  rhodium_poli: { c: [0.73, 0.72, 0.705], m: 1, r: 0.1 },
  rhodium_noir: { c: [0.2, 0.2, 0.203], m: 1, r: 0.26, grain: "rond", force: 0.06, aniso: 0.55, ech: 26 },
  spiral_gris: { c: 0.38, m: 1, r: 0.28 },
  pierre: { c: [0.12, 0.12, 0.124], m: 0, r: 0.04, vernis: 1 },
  noir_poli_aig: { c: 0.03, m: 1, r: 0.13, vernis: 0.7 },
  gris_mat: { c: 0.2, m: 0, r: 0.6, clair: 1.6 },
  platine_perle: { c: [0.2, 0.2, 0.203], m: 1, r: 0.34, grain: "perle", force: 0.12 },
  pont_clair: { c: [0.52, 0.515, 0.505], m: 1, r: 0.29, grain: "cotes", force: 0.11, aniso: 0.5, ech: 26 },
  ruthenium_perle: { c: [0.165, 0.17, 0.182], m: 1, r: 0.34, grain: "perle", force: 0.12 },
  pont_cotes3: { c: [0.172, 0.178, 0.192], m: 1, r: 0.29, grain: "cotes", force: 0.17, aniso: 0.5, ech: 26 },
  laiton: { c: [0.62, 0.48, 0.33], m: 1, r: 0.13 },
  laiton_fonce: { c: [0.044, 0.029, 0.019], m: 1, r: 0.14, vernis: 0.6 },
  encre_brune: { c: [0.055, 0.034, 0.02], m: 0, r: 0.7 },
  ivoire_encre: { c: [0.72, 0.66, 0.54], m: 0, r: 0.55, clair: 1.8 },
  carton: { c: [0.036, 0.024, 0.016], m: 0.4, r: 0.44 },
  perf_fond: { c: [0.2, 0.148, 0.102], m: 1, r: 0.44 },
  soleil: { c: 0.62, m: 1, r: 0.27, grain: "rayon", force: 0.08, aniso: 0.65, ech: 130 },
  rotor_poli: { c: 0.71, m: 1, r: 0.11 },
  rotor_satin: { c: 0.58, m: 1, r: 0.29, grain: "rayon", force: 0.08, aniso: 0.65, ech: 130 },
  soleil_noir: { c: 0.021, m: 1, r: 0.35, grain: "rond", force: 0.09, aniso: 0.6, ech: 9 },
  ombre: { c: [0.215, 0.156, 0.113], m: 1, r: 0.38, grain: "faisceau", force: 0.14 },
  champagne: { c: [0.54, 0.425, 0.305], m: 1, r: 0.35, grain: "faisceau", force: 0.13 },
  champagne_lisse: { c: [0.46, 0.35, 0.245], m: 1, r: 0.36 },
  opalin: { c: 0.74, m: 0, r: 0.42, vernis: 0.12, clair: 2.1 },
  opalin_chaud: { c: [0.7, 0.635, 0.525], m: 0, r: 0.42, vernis: 0.12, clair: 2.1 },
  ivoire: { c: [0.72, 0.64, 0.48], m: 0, r: 0.55, clair: 1.9 },
  blanc: { c: 0.8, m: 0, r: 0.5, clair: 1.8 },
  saphir: { c: [0.03, 0.031, 0.033], m: 0, r: 0.04, vernis: 1 },
  encre: { c: 0.004, m: 0, r: 0.8 },
  roue: { c: 0.55, m: 1, r: 0.27, grain: "rond", force: 0.07, aniso: 0.55, ech: 26 },
  marque: { c: 0.008, m: 0, r: 0.75 },
  film: { c: 0.03, m: 0.6, r: 0.3 },
  ruban: { c: 0.05, m: 0.8, r: 0.28, grain: "rond", force: 0.34, aniso: 0.5, ech: 7 },
};
export type Boite = "acier" | "noir" | "bronze";
const HABIT: Record<Boite, Record<string, Reglage>> = {
  acier: {
    poli: { c: 0.78, m: 1, r: 0.1 },
    satin: { c: 0.56, m: 1, r: 0.32, grain: "rond", force: 0.09, aniso: 0.6, ech: 26 },
  },
  noir: {
    poli: { c: 0.034, m: 1, r: 0.17, vernis: 0.55 },
    satin: { c: 0.026, m: 1, r: 0.4, grain: "rond", force: 0.09, aniso: 0.5, ech: 26, vernis: 0.12 },
  },
  bronze: {
    poli: { c: [0.55, 0.412, 0.285], m: 1, r: 0.12 },
    satin: { c: [0.46, 0.343, 0.237], m: 1, r: 0.32, grain: "rond", force: 0.09, aniso: 0.6, ech: 26 },
  },
};
/** `brosse` : le dessus des cornes, satiné dans la longueur */
const FINIS = ["poli", "satin", "brosse"] as const;
const habit = (b: Boite, fini: string) => HABIT[b][fini === "poli" ? "poli" : "satin"];
/** La masse suit le métal de la montre : grise, noire ou bronze. */
const MASSE: Record<Boite, { poli: Reglage["c"]; satin: Reglage["c"] }> = { acier: { poli: [0.72, 0.71, 0.695], satin: [0.58, 0.575, 0.56] }, noir: { poli: 0.1, satin: 0.032 }, bronze: { poli: [0.62, 0.48, 0.34], satin: [0.53, 0.405, 0.285] } };

const BRUIT = /* glsl */ `
  uniform float uOmbre; uniform float uForce; uniform float uEch; uniform float uGenre; uniform float uLeve;
  varying vec3 vPlace; varying vec3 vNormale; varying vec3 vAxeX; varying vec3 vAxeY;
  float hasard(float n) { return fract(sin(n * 127.1) * 43758.5453); }
  float fil(float x) { float i = floor(x), f = fract(x); return mix(hasard(i), hasard(i + 1.0), f * f * (3.0 - 2.0 * f)) - 0.5; }
  float hasard2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float grain2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hasard2(i), hasard2(i + vec2(1, 0)), f.x), mix(hasard2(i + vec2(0, 1)), hasard2(i + vec2(1, 1)), f.x), f.y) - 0.5; }
  // chaque finesse de trait s'efface quand elle devient plus petite qu'un pixel : rien ne scintille
  float brosse(float w, float large) { float s = 0.0, a = 0.9, f = uEch * 0.36; for (int k = 0; k < 4; k++) { s += a * fil(w * f + float(k) * 17.0) * (1.0 - smoothstep(0.25, 0.8, large * f)); f *= 2.7; a *= 0.85; } return s; }
`;

function habiller(m: T.MeshPhysicalMaterial, r: Reglage, com: { uOmbre: { value: number } }) {
  const u = { uOmbre: com.uOmbre, uForce: { value: r.force ?? 0 }, uEch: { value: r.ech ?? 5 }, uGenre: { value: GENRE[r.grain ?? "aucun"] }, uLeve: { value: r.leve ?? 0 } };
  m.userData.u = u;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vPlace; varying vec3 vNormale; varying vec3 vAxeX; varying vec3 vAxeY;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvPlace = position; vNormale = normal;\n#ifdef USE_INSTANCING\n mat3 repere = normalMatrix * mat3(instanceMatrix);\n#else\n mat3 repere = normalMatrix;\n#endif\n vAxeX = repere * vec3(1.0, 0.0, 0.0); vAxeY = repere * vec3(0.0, 1.0, 0.0);");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>\n${BRUIT}`)
      .replace("#include <color_fragment>", "#ifdef USE_COLOR\n diffuseColor.rgb *= mix(1.0, 0.16 + 0.84 * vColor.r, uOmbre);\n#endif")
      .replace(
        "#include <normal_fragment_begin>",
        T.ShaderChunk.normal_fragment_begin.replace(/mat3 tbn = getTangentFrame\([\s\S]*?\);/, "mat3 tbn = mat3(vec3(1,0,0), vec3(0,1,0), normal);"),
      )
      .replace(
        "#include <normal_fragment_maps>",
        /* glsl */ `
        vec3 ax = normalize(vAxeX), ay = normalize(vAxeY); mat3 repere = mat3(ax, ay, cross(ax, ay));
        vec3 sens = vec3(0.0, 1.0, 0.0); float w = vPlace.x; vec3 nObj = normalize(vNormale); float ray = length(vPlace.xy);
        if (uGenre > 1.5 && uGenre < 2.5) { sens = vec3(-vPlace.y, vPlace.x, 0.0) / max(ray, 0.001); w = ray + vPlace.z; }
        if (uGenre > 2.5 && uGenre < 3.5) { sens = vec3(vPlace.xy, 0.0) / max(ray, 0.001); w = atan(vPlace.y, vPlace.x); }
        vec3 trav = normalize(cross(sens, nObj) + vec3(1e-5));
        float large = uGenre > 2.5 && uGenre < 3.5 ? fwidth(ray) / max(ray, 0.4) + 0.0004 : fwidth(w);
        vec3 pli = vec3(0.0);
        if (uGenre > 0.5 && uGenre < 3.5) pli = trav * brosse(w, large);
        else if (uGenre > 3.5 && uGenre < 4.5) {
          // un sablage fin : la pente du bruit, et non le bruit lui-même, sinon on voit des carreaux
          vec2 q = vPlace.xy * uEch; float pas = (fwidth(vPlace.x) + fwidth(vPlace.y)) * uEch, a = 1.0;
          for (int k = 0; k < 2; k++) { float g0 = grain2(q); pli.xy += a * (1.0 - smoothstep(0.35, 1.1, pas)) * vec2(grain2(q + vec2(0.4, 0.0)) - g0, grain2(q + vec2(0.0, 0.4)) - g0) * 3.0; q = mat2(0.8, 0.6, -0.6, 0.8) * q * 2.3 + 17.0; pas *= 2.3; a *= 0.8; }
        }
        else if (uGenre > 4.5 && uGenre < 5.5) {
          vec2 q = mat2(0.883, 0.469, -0.469, 0.883) * vPlace.xy; float b = fract(q.x / 2.4) - 0.5; float dq = fwidth(q.x);
          sens = vec3(-0.469, 0.883, 0.0); trav = vec3(0.883, 0.469, 0.0);
          pli = trav * (b * 0.85 + brosse(q.x, dq) * 0.8);
        } else if (uGenre > 5.5 && uGenre < 6.5) {
          // le perlage : des cercles posés rang après rang, chacun mord sur le précédent
          vec2 g = vPlace.xy / vec2(1.05, 0.903), cc = vec2(9.0); float rang = -1e9;
          for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { float J = floor(g.y) + float(j), pas = mod(J, 2.0) * 0.5, I = floor(g.x - pas) + float(i); vec2 c = vPlace.xy - vec2(I + pas + 0.5, J + 0.5) * vec2(1.05, 0.903); if (length(c) < 0.74 && J * 1000.0 + I > rang) { rang = J * 1000.0 + I; cc = c; } }
          float d = length(cc), e = 1.0 - smoothstep(0.02, 0.07, fwidth(vPlace.x) + fwidth(vPlace.y)); pli = vec3(cc / max(d, 0.03), 0.0) * (sin(d * 62.0) * 0.5 * e + d * 1.25 - 0.35);
        }
        // les rayons gravés de La Séance partent tous de l'objectif
        if (uGenre > 6.5) { vec2 c = vPlace.xy - vec2(-6.58, 3.8); float d = max(length(c), 0.01); float l = (fwidth(vPlace.x) + fwidth(vPlace.y)) * 28.65 / max(d, 0.4);
          pli = vec3(-c.y, c.x, 0.0) / d * sin(atan(c.y, c.x) * 180.0) * (1.0 - smoothstep(0.25, 1.0, l)) * smoothstep(0.4, 5.0, d); }
        // une lampe de studio est proche : un plat n'est jamais éclairé pareil d'un bord à l'autre
        if (metalness > 0.5) normal = normalize(normal + repere * vec3(vPlace.xy, 0.0) * 0.0075 * clamp(abs(nObj.z), 0.0, 1.0));
        normal = normalize(normal + repere * vec3(0.0, 0.0, 1.0) * uLeve * step(0.12, nObj.z));
        normal = normalize(normal + repere * pli * uForce * (gl_FrontFacing ? 1.0 : -1.0));
        #ifdef USE_ANISOTROPY
          vec3 tv = repere * sens; tv = normalize(tv - normal * dot(tv, normal) + vec3(1e-5)); tbn = mat3(tv, cross(normal, tv), normal);
        #endif
        `,
      )
      // la lampe directe ne sert qu'aux ombres : sur une surface polie elle ferait un petit point brillant qui se promène
      .replace("#include <lights_fragment_end>", `#include <lights_fragment_end>
        reflectedLight.directSpecular *= smoothstep(0.2, 0.4, material.roughness);
        #ifdef USE_CLEARCOAT
          clearcoatSpecularDirect = vec3(0.0);
        #endif`);
  };
  m.customProgramCacheKey = () => `mf${m.anisotropy > 0 ? 1 : 0}${m.clearcoat > 0 ? 1 : 0}`;
}

const teinter = (m: T.MeshPhysicalMaterial, { c }: Reglage) => (typeof c === "number" ? m.color.setRGB(c, c, c) : m.color.setRGB(...c));

export class Matieres {
  readonly commun = { uOmbre: { value: 1 }, uSeul: { value: 0 } };
  private cache = new Map<string, T.Material>();
  /** `env` : le studio, déjà préparé pour les reflets */
  constructor(private env: T.Texture) {}

  private creer(nom: string, r: Reglage) {
    const m = new T.MeshPhysicalMaterial({ name: nom, envMap: this.env, envMapIntensity: r.clair ?? 1, metalness: r.m, roughness: r.r, vertexColors: true, side: /^(ruban|noir_satin|acier_satin|champagne_lisse|or_rose|laiton|rhodium_poli|perf_fond|saphir|boite_.*|lunette_.*)$/.test(nom) ? T.DoubleSide : T.FrontSide });
    teinter(m, r);
    if (r.aniso) m.anisotropy = r.aniso;
    if (r.vernis) { m.clearcoat = r.vernis; m.clearcoatRoughness = 0.06; }
    habiller(m, r, this.commun);
    return m;
  }

  /** La matière d'un nom venu du fichier 3D. */
  prendre(nom: string): T.Material {
    let m = this.cache.get(nom);
    if (m) return m;
    if (nom === "verre" || nom === "verre_bord") {
      // un verre antireflet : on n'en voit que les reflets, et un mince trait sombre au bord. Sorti de la montre, il prend un peu de corps
      const bord = nom === "verre_bord";
      const v = new T.MeshPhysicalMaterial({ name: nom, envMap: this.env, envMapIntensity: bord ? 1.1 : 0.8, color: bord ? 0x5c6468 : 0x000000, roughness: bord ? 0.34 : 0.03, metalness: 0, ior: bord ? 1.5 : 1.3, transparent: true, depthWrite: false });
      v.onBeforeCompile = (s) => {
        s.uniforms.uSeul = this.commun.uSeul;
        s.fragmentShader = s.fragmentShader
          .replace("#include <common>", "#include <common>\nuniform float uSeul;")
          .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\nreflectedLight.directSpecular = vec3(0.0); reflectedLight.directDiffuse *= 0.4;")
          .replace("#include <dithering_fragment>", bord ? `#include <dithering_fragment>
          gl_FragColor.a = 0.62;` : /* glsl */ `#include <dithering_fragment>
          float rasant = pow(1.0 - abs(dot(normalize(vViewPosition), normal)), 3.0); float eclat = max(gl_FragColor.r, max(gl_FragColor.g, gl_FragColor.b));
          // seul devant un fond clair, un verre se lit à ses reflets doux et à la lumière qu'il assombrit vers le bord
          vec3 oeil = normalize(vViewPosition); float t = fract((normal.x * 1.5 + normal.y * 3.2) / 1.9 - 0.2);
          float fenetre = smoothstep(0.18, 0.34, t) * (1.0 - smoothstep(0.40, 0.62, t));
          float corps = uSeul * (0.03 + 0.05 * (1.0 - abs(dot(oeil, normal))) + 0.15 * fenetre);
          gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(4.2, 4.25, 4.3), uSeul * fenetre);
          gl_FragColor.a = clamp(smoothstep(0.16, 1.0, eclat) * 0.8 + rasant * (0.55 - 0.42 * uSeul) + 0.02 + corps, 0.0, 0.9);`);
      };
      v.customProgramCacheKey = () => nom;
      m = v;
    } else {
      const vu = /^(boite|lunette|bracelet)_(poli|satin|brosse)$/.exec(nom);
      const r = vu ? { ...habit("acier", vu[2]), ...(vu[2] === "brosse" || (vu[1] === "bracelet" && vu[2] === "satin") ? { grain: "droit" as const } : {}), ...(vu[1] === "lunette" ? { leve: 1.1 } : {}) } : (REGLAGES[nom] ?? REGLAGES.acier_poli);
      m = this.creer(nom, r);
    }
    this.cache.set(nom, m);
    return m;
  }

  /** Donne à la boîte et au bracelet leur métal : acier, acier noirci ou bronze. Le nom et le signe gravés suivent : noirs sur l'acier, blancs sur l'acier noir. */
  boite(b: Boite) {
    for (const fini of ["poli", "satin"] as const) teinter(this.prendre(`rotor_${fini}`) as T.MeshPhysicalMaterial, { c: MASSE[b][fini] } as Reglage);
    teinter(this.prendre("marque") as T.MeshPhysicalMaterial, { c: b === "noir" ? 0.86 : 0.008 } as Reglage);
    for (const piece of ["boite", "lunette", "bracelet"])
      for (const fini of FINIS) {
        const m = this.prendre(`${piece}_${fini}`) as T.MeshPhysicalMaterial;
        const r = habit(b, fini);
        teinter(m, r);
        m.roughness = r.r;
        m.clearcoat = r.vernis ?? 0;
        m.clearcoatRoughness = 0.06;
        m.needsUpdate = true;
      }
  }

  jeter() {
    this.cache.forEach((m) => m.dispose());
  }
}

/** Le studio : quelques panneaux de lumière dans une pièce sombre. Aucune image à charger. */
const PANNEAUX: [number, number, number, number, number, number, number][] = [
  // azimut, hauteur, demi-largeur, demi-hauteur, douceur, force, chaleur (la caméra regarde vers -z, y est en haut)
  [-36, 48, 30, 20, 16, 2.7, 0.55],
  [54, 24, 8, 44, 8, 2.4, 1],
  [-78, 4, 8, 46, 10, 1.5, -0.5],
  [104, 14, 7, 44, 10, 1.1, 1],
  [6, -50, 46, 9, 14, 0.9, 1.2],
  [6, 6, 8, 24, 12, 0.5, 0],
];
export function studio(w = 512, h = 256, base = 0.13) {
  const d = new Float32Array(w * h * 4);
  const rad = Math.PI / 180;
  const s = (x: number) => 1 / (1 + Math.exp(-Math.max(-40, Math.min(40, x))));
  const P = PANNEAUX.map(([az, el, hw, hh, doux, force, chaud]) => {
    const a = az * rad, e = el * rad;
    return { n: [Math.cos(e) * Math.sin(a), Math.sin(e), Math.cos(e) * Math.cos(a)], r: [Math.cos(a), 0, -Math.sin(a)], u: [-Math.sin(e) * Math.sin(a), Math.cos(e), -Math.sin(e) * Math.cos(a)], hw, hh, doux, force, chaud };
  });
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const u = ((i + 0.5) / w - 0.5) * 2 * Math.PI, v = ((j + 0.5) / h - 0.5) * Math.PI;
      const x = Math.cos(v) * Math.cos(u), y = Math.sin(v), z = Math.cos(v) * Math.sin(u);
      let L = base * (1 + 0.5 * y) * (0.35 + 0.65 * s((z + 0.35) * 9)); // plus sombre derrière la montre : son contour reste net
      let tiede = 0;
      for (const p of P) {
        const pz = x * p.n[0] + y * p.n[1] + z * p.n[2];
        if (pz <= 0) continue;
        const px = Math.atan2(x * p.r[0] + z * p.r[2], pz) / rad, py = Math.atan2(x * p.u[0] + y * p.u[1] + z * p.u[2], pz) / rad;
        const l = p.force * s(((p.hw - Math.abs(px)) / p.doux) * 4) * s(((p.hh - Math.abs(py)) / p.doux) * 4);
        L += l; tiede += l * p.chaud;
      }
      const k = (j * w + i) * 4;
      // la lumière d'une lampe de projecteur d'un côté, celle du jour de l'autre : l'acier prend les deux
      d[k] = L + tiede * 0.055; d[k + 1] = L; d[k + 2] = L - tiede * 0.1;
      d[k + 3] = 1;
    }
  const t = new T.DataTexture(d, w, h, T.RGBAFormat, T.FloatType);
  t.mapping = T.EquirectangularReflectionMapping;
  t.colorSpace = T.LinearSRGBColorSpace;
  t.minFilter = t.magFilter = T.LinearFilter;
  t.needsUpdate = true;
  return t;
}
