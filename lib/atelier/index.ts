import { fichier3d } from "../version3d";
import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { Acier, Veau, type Cuir } from "./bracelet";
import { Matieres, type Boite } from "./matieres";
import { moteur, type Moteur } from "./moteur";
import { PIECES, type Piece, type Slug } from "./pieces";
import { PLEIN, Ruban } from "./ruban";
import { maintenant, pose } from "./temps";

/**
 * L'atelier : la montre en trois dimensions, dessinée en direct.
 *
 * La caméra et les lampes ne bougent jamais. C'est la montre que l'on tourne devant elles, comme sur une table de studio.
 * Chaque valeur (angle, cadrage, place d'une pièce) est tenue par un ressort : on peut l'interrompre à tout moment sans à-coup.
 */
export type Habit = { modele: Slug; boite: Boite; bracelet: "pellicule" | `cuir-${Cuir}` };
export type Vue = { yaw: number; pitch: number; taille: number; cible?: [number, number, number]; x?: number; y?: number };
export const VUES = {
  face: { yaw: 0, pitch: 0, taille: 64 },
  trois: { yaw: -30, pitch: 34, taille: 66, cible: [0, -1, -9] },
  profil: { yaw: -78, pitch: 10, taille: 66, cible: [0, 0, -20] },
  fond: { yaw: 180 - 14, pitch: 10, taille: 52, cible: [0, 0, -4] },
} satisfies Record<string, Vue>;

class Ressort {
  v = 0;
  constructor(public x: number, public but = x, public k = 26) {}
  avance(dt: number) {
    // ressort critique, résolu exactement : stable quelle que soit la cadence
    const w = this.k ** 0.5 * 1.0, d = this.x - this.but, e = Math.exp(-w * dt), b = this.v + w * d;
    this.x = this.but + (d + b * dt) * e;
    this.v = (this.v - b * w * dt) * e;
    if (Math.abs(this.x - this.but) < 1e-5 && Math.abs(this.v) < 1e-5) { this.x = this.but; this.v = 0; }
    return this.x;
  }
  poser(x: number) { this.x = this.but = x; this.v = 0; }
  get repos() { return this.x === this.but; }
}

const RAD = Math.PI / 180;
/** l'heure des photos : pour chaque montre, celle où les aiguilles cachent le moins le mécanisme */
export const PHOTO: Record<Slug, number> = { instant: 2 * 3600 + 2 * 60 + 49.7, noir: 10 * 3600 + 9 * 60 + 33, seance: 12 * 3600 + 32 * 60 };
/** ce qui tourne : l'ombre de contact cuite dans le fichier n'y a pas de sens, elle tournerait avec la pièce */
const TOURNE = /^(heure|minute|obturateur|doigt|croix|renvoi|ressort|balancier|rotor|roue\d|bobine\d)$/;
const pretes = new WeakMap<T.Mesh, T.BufferGeometry>();
/** Les cotes sont rangées en entiers dans le fichier ; on les remet en millimètres, une fois pour toutes les scènes. */
function preparer(m: T.Mesh, inv: T.Matrix4, tourne: boolean) {
  let geo = pretes.get(m);
  if (geo) return geo;
  geo = m.geometry.clone();
  const p = geo.getAttribute("position"), f = new Float32Array(p.count * 3), v = new T.Vector3(), M = inv.clone().multiply(m.matrixWorld);
  for (let i = 0; i < p.count; i++) v.fromBufferAttribute(p, i).applyMatrix4(M).toArray(f, i * 3);
  geo.setAttribute("position", new T.BufferAttribute(f, 3));
  // pas d'ombre cuite non plus sur les grandes surfaces claires
  if (tourne || /opalin|ivoire|blanc|encre|miroir|noir_satin|gris_mat|pierre|saphir/.test((m.material as T.Material).name)) geo.setAttribute("color", new T.BufferAttribute(new Uint8Array(p.count * 3).fill(255), 3, true));
  geo.computeBoundingSphere();
  pretes.set(m, geo);
  return geo;
}
const fichiers = new Map<string, Promise<T.Group>>();
function lire(nom: string) {
  let p = fichiers.get(nom);
  if (!p) {
    const l = new GLTFLoader();
    l.setCrossOrigin("anonymous");
    l.setMeshoptDecoder(MeshoptDecoder);
    p = l.loadAsync(fichier3d(nom)).then((g) => g.scene);
    p.catch(() => fichiers.delete(nom));
    fichiers.set(nom, p);
  }
  return p;
}

export class Atelier {
  readonly moteur: Moteur = moteur();
  private ecran: CanvasRenderingContext2D;
  /** pixels dessinés pour un pixel de page */
  private net: number;
  private soleil: T.DirectionalLight;
  private scene = new T.Scene();
  private camera = new T.PerspectiveCamera(20, 1, 10, 4000);
  private montre = new T.Group();
  private matieres: Matieres;
  private formes = new Map<string, T.Object3D>();
  private modele: Slug | null = null;
  private acier: Acier | null = null;
  private cuir: Veau | null = null;
  private ruban: Ruban | null = null;
  private yaw = new Ressort(0); private pitch = new Ressort(0); private taille = new Ressort(Math.log(60)); private cible = [0, 0, 0].map((x) => new Ressort(x)); private dec = [0, 0].map((x) => new Ressort(x));
  private ouvert = new Ressort(0, 0, 14); private plat = new Ressort(0, 0, 12); private places = new Map<string, Ressort>(); private pli = -1; private plein = new Ressort(PLEIN, PLEIN, 10); private pleinVu = -1;
  private decalage = 0; private vitesse = new Ressort(1, 1, 16);
  private boucle = 0; private avant = 0; private visible = true; private tourne = true; private impair = false;
  private w = 1; private h = 1; private rayon = new T.Raycaster();
  private flotte = 0; private lent = 0; private images = 0;
  choisie: string | null = null;
  private enHauteur = false;
  habit: Habit;
  /** sans mouvement : tout se place d'un coup */
  calme = false;
  /** appelé à chaque image, pour placer les repères par-dessus */
  suivre: (() => void) | null = null;

  get rendu() { return this.moteur.rendu; }

  constructor(readonly toile: HTMLCanvasElement, habit: Habit, options: { net?: number } = {}) {
    this.habit = habit;
    this.ecran = toile.getContext("2d")!;
    this.net = options.net ?? Math.min(devicePixelRatio, 2);
    this.scene.environment = this.moteur.env;
    this.matieres = new Matieres(this.moteur.env);
    const soleil = new T.DirectionalLight(0xfff0dc, 1.5);
    soleil.position.set(-60, 90, 130);
    soleil.castShadow = true;
    soleil.shadow.mapSize.set(2048, 2048);
    Object.assign(soleil.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 60, far: 300 });
    soleil.shadow.bias = -0.0004; soleil.shadow.normalBias = 0.03; soleil.shadow.radius = 2.2;
    this.soleil = soleil;
    this.scene.add(soleil, soleil.target, this.montre);
  }

  // ---------- chargement ----------
  private poserForme(o: T.Object3D) {
    const g = new T.Group();
    g.name = o.name;
    g.position.copy(o.position);
    g.quaternion.copy(o.quaternion);
    o.updateMatrixWorld(true);
    const inv = new T.Matrix4().compose(o.position, o.quaternion, new T.Vector3(1, 1, 1)).invert();
    o.traverse((x) => {
      const m = x as T.Mesh;
      if (!m.isMesh) return;
      const geo = preparer(m, inv, TOURNE.test(o.name));
      const n = new T.Mesh(geo, this.matieres.prendre((m.material as T.Material).name));
      n.castShadow = n.receiveShadow = !/verre/.test((m.material as T.Material).name);
      if (/verre/.test((m.material as T.Material).name)) n.renderOrder = 5;
      g.add(n);
    });
    this.formes.get(o.name)?.removeFromParent();
    this.formes.set(o.name, g);
    this.montre.add(g);
    return g;
  }

  /** `doux` : derrière le rideau du lancement. On construit tout, le dos compris, en laissant respirer la page entre deux pièces. */
  async charger(habit = this.habit, doux = false) {
    this.habit = habit;
    const [commun, face, dos] = await Promise.all([lire("commun"), lire(habit.modele), doux ? lire("dos").catch(() => null) : null]);
    let t = performance.now();
    const souffler = async () => { if (doux && performance.now() - t > 14) { await new Promise((ok) => setTimeout(ok, 0)); t = performance.now(); } };
    if (this.habit.modele !== habit.modele) return;
    if (!this.formes.has("boite")) {
      const p: Record<string, T.Object3D> = {};
      for (const o of commun.children) { p[o.name] = this.poserForme(o); await souffler(); }
      for (const n of ["maillon", "attache", "fermoir"]) { this.formes.delete(n); p[n].removeFromParent(); }
      const g = new T.Group();
      this.acier = new Acier(p.maillon, p.attache, p.fermoir);
      g.add(this.acier.groupe);
      this.formes.set("bracelet", g);
      this.montre.add(g);
    }
    if (this.modele !== habit.modele) {
      if (this.modele) PIECES[this.modele].flatMap((x) => x.formes).forEach((f) => { if (!["verre", "boite", "couronne", "bracelet", "mouvement", "rotor", "rotor_axe", "fond", "verre_fond"].includes(f)) { this.formes.get(f)?.removeFromParent(); this.formes.delete(f); } });
      this.modele = habit.modele;
      this.regler();
      this.choisie = null;
      for (const o of face.children) { this.poserForme(o); await souffler(); }
      if (habit.modele === "seance") {
        this.ruban = new Ruban(this.matieres.prendre("ruban"));
        this.formes.set("ruban", this.ruban.groupe);
        this.montre.add(this.ruban.groupe);
        this.pleinVu = -1;
      } else this.ruban = null;
      this.places.clear();
      PIECES[habit.modele].forEach((p) => this.places.set(p.id, new Ressort(0, 0, 16)));
    }
    if (dos && !this.formes.has("fond")) for (const o of dos.children) { this.poserForme(o); await souffler(); }
    this.vetir(habit);
    await souffler();
    // les matières se préparent en coulisse : la première image n'arrête pas la page
    this.dessiner(0, true);
    await this.rendu.compileAsync(this.scene, this.camera).catch(() => {});
    this.dessiner(0);
    // le dos ne se voit pas tout de suite : on va le chercher après
    lire("dos").then((d) => { if (!this.formes.has("fond")) { d.children.forEach((o) => this.poserForme(o)); this.reveiller(); } }).catch(() => {});
  }

  /**
   * Derrière le rideau : on dessine une fois chaque vue du parcours, puis on règle la finesse sur ce que l'appareil tient
   * vraiment. Quand la montre paraît, il ne reste rien à préparer ni à changer.
   */
  async chauffer(vues: Vue[], mesurer = true) {
    const image = () => new Promise<number>((ok) => requestAnimationFrame(ok)), R = [this.yaw, this.pitch, this.taille, ...this.cible, ...this.dec], garde = R.map((r) => r.but);
    const passer = async (n: number) => {
      const T: number[] = [];
      let avant = await image();
      for (let i = 0; i < n; i++) {
        this.viser(vues[Math.floor((i * vues.length) / n)], true);
        this.dessiner(0);
        const t = await image();
        T.push(t - avant); avant = t;
      }
      return T.sort((x, y) => x - y)[n >> 1];
    };
    await passer(vues.length);
    if (mesurer) {
      let ms = await passer(14);
      while (ms > 22 && this.net > 1) {
        const net = this.net;
        this.net = Math.max(1, net - 0.35); this.tailler();
        const m = await passer(10);
        // moins fin sans être plus rapide (iPhone en économie d'énergie) : on garde la belle image
        if (m > ms * 0.86) { this.net = net; this.tailler(); break; }
        ms = m;
      }
      this.lent = 9;
    }
    R.forEach((r, i) => r.poser(garde[i]));
    this.dessiner(0);
  }

  /** Change la boîte ou le bracelet, sans rien recharger. */
  vetir(h: Habit) {
    this.habit = h;
    this.matieres.boite(h.boite);
    const g = this.formes.get("bracelet");
    if (!g || !this.acier) return;
    const cuir = h.bracelet.startsWith("cuir-");
    if (cuir && !this.cuir) { this.cuir = new Veau(this.matieres.prendre("boite_poli")); g.add(this.cuir.groupe); this.pli = -1; }
    this.acier.groupe.visible = !cuir;
    if (this.cuir) { this.cuir.groupe.visible = cuir; if (cuir) this.cuir.couleur(h.bracelet.slice(5) as Cuir); }
    this.reveiller();
  }

  // ---------- commandes ----------
  /** Va vers une vue. `net` : sans mouvement. */
  viser(v: Vue, net = this.calme) {
    // on tourne toujours par le chemin le plus court
    const tour = Math.round((this.yaw.but - v.yaw) / 360) * 360, c = v.cible ?? [0, 0, 0];
    const f = (r: Ressort, x: number) => (net ? r.poser(x) : (r.but = x));
    f(this.yaw, v.yaw + tour); f(this.pitch, v.pitch); f(this.taille, Math.log(v.taille)); c.forEach((x, i) => f(this.cible[i], x)); f(this.dec[0], v.x ?? 0); f(this.dec[1], v.y ?? 0);
    this.reveiller();
  }
  /** Tous les points utiles d'une pièce, dans le repère de la montre fermée. */
  private points(id: string) {
    const p = PIECES[this.modele!].find((x) => x.id === id)!, P: T.Vector3[] = [], v = new T.Vector3(), m = new T.Matrix4();
    const noms = [p, ...PIECES[this.modele!].filter((x) => p.avec?.includes(x.id))].flatMap((x) => x.formes).filter((f) => f !== "renvoi");
    for (const nom of noms) {
      const g = this.formes.get(nom);
      if (!g) continue;
      // une pièce écartée est cachée : on la montre le temps de la mesurer
      const z = g.position.z, vue = g.visible;
      g.visible = true;
      g.position.z = g.userData.z0 ?? z;
      g.updateMatrixWorld(true);
      const inv = this.montre.matrixWorld.clone().invert();
      g.traverseVisible((o) => {
        const x = o as T.InstancedMesh;
        if (!x.isMesh) return;
        const pos = x.geometry.getAttribute("position"), n = x.isInstancedMesh ? x.count : 1, saut = Math.max(1, Math.floor((pos.count * n) / 700));
        for (let k = 0; k < n; k++) {
          if (x.isInstancedMesh) x.getMatrixAt(k, m); else m.identity();
          for (let i = 0; i < pos.count; i += saut) P.push(v.fromBufferAttribute(pos, i).applyMatrix4(m).applyMatrix4(x.matrixWorld).applyMatrix4(inv).clone());
        }
      });
      g.position.z = z;
      g.visible = vue;
    }
    return P;
  }
  /**
   * Cadre une pièce entière, quelle que soit la forme de l'écran. L'angle vient de la pièce, la distance de sa vraie taille.
   * `l`, `h` : la part de la scène qui lui revient ; `x`, `y` : de combien on la décale.
   */
  viserPiece(id: string, place: { l: number; h: number; x?: number; y?: number }, net = this.calme) {
    const p = this.modele && PIECES[this.modele].find((x) => x.id === id);
    if (!p) return;
    const pli = this.pli;
    if (id === "bracelet") { this.acier?.plier(0); this.cuir?.plier(0); }
    const P = this.points(id);
    if (id === "bracelet") { this.acier?.plier(pli); this.cuir?.plier(pli); }
    if (!P.length) return this.viser({ ...p.vue, x: place.x, y: place.y }, net);
    const R = new T.Quaternion().setFromAxisAngle(X, p.vue.pitch * -RAD).multiply(new T.Quaternion().setFromAxisAngle(Y, -p.vue.yaw * RAD));
    P.forEach((v) => v.applyQuaternion(R));
    const a = this.w / this.h, tan = Math.tan((this.camera.fov * RAD) / 2), moy = (f: (v: T.Vector3) => number) => { let i = Infinity, j = -Infinity; for (const v of P) { const x = f(v); if (x < i) i = x; if (x > j) j = x; } return [(i + j) / 2, j - i]; };
    const c = new T.Vector3(moy((v) => v.x)[0], moy((v) => v.y)[0], moy((v) => v.z)[0]);
    let haut = 60;
    for (let k = 0; k < 6; k++) {
      // la perspective grossit ce qui est devant : on refait le compte jusqu'à tomber juste
      const d = haut / 2 / tan, [cx, lx] = moy((v) => (v.x - c.x) / (1 - (v.z - c.z) / d)), [cy, ly] = moy((v) => (v.y - c.y) / (1 - (v.z - c.z) / d));
      c.x += cx; c.y += cy;
      haut = Math.max(9, ly / place.h, lx / (a * place.l));
    }
    // on peut la retourner dans tous les sens : elle ne sort jamais du cadre
    haut = Math.max(haut, (2 * Math.sqrt(P.reduce((m, v) => Math.max(m, v.distanceToSquared(c)), 0))) / 0.97);
    c.applyQuaternion(R.invert());
    this.viser({ yaw: p.vue.yaw, pitch: p.vue.pitch, taille: a >= 1 ? haut : haut * a, cible: [c.x, c.y, c.z], x: place.x, y: place.y }, net);
  }
  /** Finit d'un coup le mouvement de caméra en cours. */
  sauter() { [this.yaw, this.pitch, this.taille, ...this.cible, ...this.dec].forEach((r) => r.poser(r.but)); this.dessiner(0); }
  raideur(k: number) { [this.yaw, this.pitch, this.taille, ...this.cible, ...this.dec].forEach((r) => { r.k = k; }); this.places.forEach((r) => { r.k = Math.max(16, k); }); }
  tourner(dx: number, dy: number, borne = 88) {
    this.yaw.but += dx; this.pitch.but = Math.max(-borne, Math.min(borne, this.pitch.but + dy));
    this.reveiller();
  }
  zoomer(f: number) { this.taille.but = Math.max(Math.log(7), Math.min(Math.log(140), this.taille.but - Math.log(f))); this.reveiller(); }
  derouler(oui: boolean, net = this.calme) { if (net) this.plat.poser(oui ? 1 : 0); else this.plat.but = oui ? 1 : 0; this.reveiller(); }
  /** `enHauteur` : les pièces montent l'une au-dessus de l'autre, et le bracelet sort du cadre. */
  ouvrir(oui: boolean, net = this.calme, enHauteur = this.enHauteur) { this.enHauteur = enHauteur; if (net) this.ouvert.poser(oui ? 1 : 0); else this.ouvert.but = oui ? 1 : 0; if (!oui) this.choisie = null; this.placer(net); this.reveiller(); }
  /** Sort une pièce ; les autres s'écartent hors du cadre. */
  choisir(id: string | null) {
    this.choisie = id;
    this.vitesse.but = PIECES[this.habit.modele].find((p) => p.id === id)?.vitesse ?? 1;
    this.placer();
    this.reveiller();
  }
  accelerer(v: number) { this.vitesse.but = v; this.reveiller(); }
  remplir(p: number | null) { this.plein.but = p ?? PLEIN; this.reveiller(); }
  get pleinBut() { return this.plein.but; }

  private placer(net = this.calme) {
    if (!this.modele) return;
    const L = PIECES[this.modele], k = L.findIndex((p) => p.id === this.choisie);
    L.forEach((p, i) => {
      const r = this.places.get(p.id)!;
      let z = this.ouvert.but ? p.z : 0;
      if (this.ouvert.but && p.id === "bracelet" && this.enHauteur && this.choisie !== "bracelet") z = -230;
      if (k >= 0 && L[k].avec?.includes(p.id)) z = L[k].z;
      else if (k >= 0 && i !== k) z = p.z + (p.z > L[k].z || (p.z === L[k].z && i < k) ? 170 : -170);
      if (net) r.poser(z); else r.but = z;
    });
  }

  /** Heure figée, pour les images de référence. */
  heureFixe: number | null = null;
  /** La montre part de dix heures neuf, comme sur les photos, puis marche. `alheure` la règle sur la vôtre. */
  private depart = 0;
  private juste = false;
  private regler() { if (!this.juste) this.depart = PHOTO[this.habit.modele] - maintenant(); }
  get heure() { return this.heureFixe ?? maintenant() + this.depart + this.decalage; }
  alheure() {
    // les aiguilles ne font jamais plus d'un demi-tour de cadran
    const T12 = 43200, e = ((((this.depart + this.decalage) % T12) + T12 * 1.5) % T12) - T12 / 2;
    this.depart = 0; this.juste = true; this.decalage = e; this.reveiller();
  }

  // ---------- image ----------
  taillePlace(w: number, h: number) {
    if (w === this.w && h === this.h) return;
    this.w = Math.max(1, w); this.h = Math.max(1, h);
    this.tailler();
    // changer la taille vide la toile : on redessine tout de suite, sinon une image blanche passe
    if (this.dessinee) this.dessiner(0);
    this.reveiller();
  }
  private tailler() { this.toile.width = Math.round(this.w * this.net); this.toile.height = Math.round(this.h * this.net); }
  montrer(oui: boolean) { this.visible = oui; if (oui) this.reveiller(); }
  animer(oui: boolean) { this.tourne = oui; this.reveiller(); }

  private reveiller() {
    if (!this.boucle && this.visible) { this.avant = 0; this.boucle = requestAnimationFrame(this.tic); }
  }
  private tic = (t: number) => {
    this.boucle = 0;
    if (!this.visible) return;
    const dt = this.avant ? Math.min(0.05, (t - this.avant) / 1000) : 1 / 60;
    const calme = this.repos;
    // au repos, une image sur deux suffit au balancier
    this.impair = !this.impair;
    if (!calme || this.impair) {
      // avant de dessiner, jamais après : changer la finesse vide la toile
      if (this.avant && !calme) this.mesurer(t - this.avant);
      this.dessiner(dt);
      this.avant = t;
    }
    if (!calme || this.tourne) this.boucle = requestAnimationFrame(this.tic);
  };
  private dessinee = false;
  private essai: { net: number; ms: number } | null = null;
  private somme = 0;
  /** Sur un appareil lent, on dessine un peu moins fin plutôt que de saccader. Si cela ne change rien (iPhone en économie d'énergie), on revient. */
  private mesurer(ms: number) {
    this.somme += Math.min(ms, 200);
    if (++this.images < 40) return;
    const m = this.somme / this.images;
    this.images = this.somme = 0;
    if (this.essai) {
      if (m > this.essai.ms * 0.86) { this.net = this.essai.net; this.tailler(); this.lent = 9; }
      this.essai = null;
    } else if (m > 26 && this.net > 1 && this.lent < 9) {
      this.essai = { net: this.net, ms: m };
      this.net = Math.max(1, this.net - 0.35);
      this.tailler();
    }
  }
  private get repos() {
    return !this.choisie && this.vitesse.repos && this.vitesse.x === 1 && this.decalage === 0 && this.plein.repos && this.ouvert.repos && this.plat.repos && [this.yaw, this.pitch, this.taille, ...this.cible, ...this.dec].every((r) => r.repos) && [...this.places.values()].every((r) => r.repos);
  }

  dessiner(dt: number, sansImage = false) {
    if (!this.modele) return;
    const avance = (r: Ressort) => r.avance(dt);
    [this.yaw, this.pitch, this.taille, ...this.cible, ...this.dec, this.ouvert, this.plat, this.plein, this.vitesse].forEach(avance);
    // la montre repart à l'heure juste quand on lâche l'accélérateur
    if (this.vitesse.but !== 1) this.decalage += dt * (this.vitesse.x - 1);
    else if (this.decalage) { this.decalage *= Math.exp(-dt * 3.2); if (Math.abs(this.decalage) < 0.02) this.decalage = 0; }

    // pièces
    PIECES[this.modele].forEach((p) => {
      const r = this.places.get(p.id)!, z = r.avance(dt), loin = Math.abs(z - p.z * this.ouvert.x) > 150;
      p.formes.forEach((f) => { const o = this.formes.get(f); if (!o) return; o.userData.z0 ??= o.position.z; o.position.z = o.userData.z0 + z; o.visible = !loin; });
    });
    this.matieres.commun.uOmbre.value = 1 - 0.65 * this.ouvert.x;
    this.matieres.commun.uSeul.value = this.ouvert.x;
    if (Math.abs(this.plat.x - this.pli) > 1e-4) { this.pli = this.plat.x; if (this.acier?.groupe.visible) this.acier.plier(this.pli); if (this.cuir?.groupe.visible) this.cuir.plier(this.pli); }
    if (this.ruban && Math.abs(this.plein.x - this.pleinVu) > 1e-4) { this.pleinVu = this.plein.x; this.ruban.remplir(this.pleinVu); }

    // mécanisme
    const q = pose(this.heure, this.modele === "instant"), z = (n: string, a: number) => { const o = this.formes.get(n); if (o) o.rotation.z = a; };
    z("heure", -q.heure); z("minute", -q.minute); z("obturateur", -q.seconde); z("balancier", q.battement);
    // L'Instant : le doigt tourne à l'envers des aiguilles, la croix et les roues suivent leurs dents
    const tr = REPOS + q.doigt;      // tout le train part du doigt, tel qu’il est dessiné : les dents restent toujours dans leurs creux
    z("doigt", tr); z("croix", -(q.croix + Math.PI / 4)); z("renvoi", -tr); z("ressort", tr * (90 / 66));
    if (this.modele === "instant") { z("roue1", tr * (90 / 66)); z("roue2", -tr * (90 / 32)); z("roue3", -tr * (90 / 32)); }
    // Le Noir : la roue du centre porte l'obturateur, chacune entraîne la suivante
    if (this.modele === "noir") ROUES.forEach((k, i) => z(`roue${i}`, q.seconde * k));
    z("bobine1", (1 - this.plein.x) * 90); z("bobine2", (1 - this.plein.x) * 90);
    z("rotor", (this.heureFixe === null ? Math.sin(performance.now() / 2600) * 0.12 : 0) + this.yaw.x * RAD * 0.9);

    // la montre tourne, pas la caméra
    this.flotte += ((this.choisie ? 1 : 0) - this.flotte) * Math.min(1, dt * 1.6);
    const berce = this.flotte * Math.sin(performance.now() / 1700) * 9;
    const R = new T.Quaternion().setFromAxisAngle(X, this.pitch.x * -RAD).multiply(QY.setFromAxisAngle(Y, -(this.yaw.x + berce) * RAD));
    const but = V.set(this.cible[0].x, this.cible[1].x, this.cible[2].x);
    if (this.choisie) but.z += this.places.get(this.choisie)?.x ?? 0;
    but.applyQuaternion(R);
    const mm = Math.exp(this.taille.x), a = this.w / this.h, haut = a >= 1 ? mm : mm / a, d = haut / 2 / Math.tan((this.camera.fov * RAD) / 2);
    this.montre.quaternion.copy(R);
    this.montre.position.set(-but.x + this.dec[0].x * haut * a, -but.y + this.dec[1].x * haut, -but.z);
    this.camera.aspect = a;
    this.camera.position.set(0, 0, d);
    this.camera.near = Math.max(2, d - 150); this.camera.far = d + 400;
    this.camera.updateProjectionMatrix();
    if (sansImage) return;
    if (!this.moteur.rendre(this.scene, this.camera, this.ecran, this.toile.width, this.toile.height)) return;
    this.dessinee = true;
    this.suivre?.();
  }

  // ---------- toucher ----------
  /** La pièce sous un point de la toile (en pixels), ou null. */
  sous(x: number, y: number): string | null {
    if (!this.modele) return null;
    this.rayon.setFromCamera(new T.Vector2((x / this.w) * 2 - 1, 1 - (y / this.h) * 2), this.camera);
    const L = this.rayon.intersectObjects([...this.formes.entries()].filter(([n, o]) => n !== "verre" && n !== "verre_fond" && o.visible).map(([, o]) => o), true);
    let o: T.Object3D | null = L[0]?.object ?? null;
    if (!o && this.ouvert.but) { const v = this.formes.get("verre"); if (v && this.rayon.intersectObject(v, true).length) return "verre"; }
    while (o) { for (const [n, f] of this.formes) if (f === o) return PIECES[this.modele].find((p) => p.formes.includes(n))?.id ?? null; o = o.parent; }
    return null;
  }
  /** Où se trouve une pièce sur la toile, en pixels. */
  repere(p: Piece): [number, number] {
    const f = p.vue.cible ?? [0, 0, 0], r = ANCRES[p.id] ?? [f[0], f[1], f[2]];
    V.set(r[0], r[1], r[2] + (this.places.get(p.id)?.x ?? 0)).applyMatrix4(this.montre.matrixWorld).project(this.camera);
    return [((V.x + 1) / 2) * this.w, ((1 - V.y) / 2) * this.h];
  }
  get ouverture() { return this.ouvert.x; }

  jeter() {
    cancelAnimationFrame(this.boucle);
    this.visible = false;
    this.suivre = null;
    // un peu plus tard : la page suivante reprend les mêmes matières sans les préparer à nouveau
    setTimeout(() => {
      this.matieres.jeter();
      this.soleil.shadow.dispose();
      this.cuir?.jeter();
      this.toile.width = this.toile.height = 1;
    }, 6000);
  }
}
/** le doigt est dessiné à 62 degrés de la croix */
const REPOS = 62 * RAD;
/** vitesses des six roues du Noir, en tours d'obturateur : 48 dents au centre, puis 76, 68, 88, 34 et 46 */
const ROUES = [48 / 76, -48 / 68, 48 / 88, -1, -48 / 34, 48 / 46];
const X = new T.Vector3(1, 0, 0), Y = new T.Vector3(0, 1, 0), QY = new T.Quaternion(), V = new T.Vector3();

/** Les pièces en anneau se montrent par leur bord, les autres par leur centre. */
const ANCRES: Record<string, [number, number, number]> = {
  verre: [0, 0, 5.2], lunette: [18.4, 0, 2], rehaut: [16.6, 0, 2.4], tour: [14.9, 0, 2.2], platine: [-12, -9, 0], boite: [14, 18, -1.5], bracelet: [0, -30, -8], mouvement: [12.6, 0, -4], rotor: [12.4, 0, -4.7], fond: [17, 0, -6], ponts: [-4, -11, 1.3], rouage: [6, 7, 0.3], aiguilles: [0, 9, 3], obturateur: [-7, 6, 2], secondes: [-12.4, 6.6, 2.2],
};
