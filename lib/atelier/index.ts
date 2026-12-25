import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { Acier, Perfore, type Cuir } from "./bracelet";
import { Matieres, studio, type Boite } from "./matieres";
import { PIECES, type Piece, type Slug } from "./pieces";
import { Ruban } from "./ruban";
import { maintenant, pose } from "./temps";

/**
 * L'atelier : la montre en trois dimensions, dessinée en direct.
 *
 * La caméra et les lampes ne bougent jamais. C'est la montre que l'on tourne devant elles, comme sur une table de studio.
 * Chaque valeur (angle, cadrage, place d'une pièce) est tenue par un ressort : on peut l'interrompre à tout moment sans à-coup.
 */
export type Habit = { modele: Slug; boite: Boite; bracelet: "pellicule" | `cuir-${Cuir}`; gravure: string };
export type Vue = { yaw: number; pitch: number; taille: number; cible?: [number, number, number]; x?: number; y?: number };
export const VUES = {
  face: { yaw: 0, pitch: 0, taille: 60 },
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
/** 10 h 09 min 33 s : l'heure des photos */
export const PHOTO = 10 * 3600 + 9 * 60 + 33;
const fichiers = new Map<string, Promise<T.Group>>();
function lire(nom: string) {
  let p = fichiers.get(nom);
  if (!p) {
    const l = new GLTFLoader();
    l.setMeshoptDecoder(MeshoptDecoder);
    p = l.loadAsync(`/3d/${nom}.glb`).then((g) => g.scene);
    p.catch(() => fichiers.delete(nom));
    fichiers.set(nom, p);
  }
  return p;
}

export class Atelier {
  readonly rendu: T.WebGLRenderer;
  private scene = new T.Scene();
  private camera = new T.PerspectiveCamera(20, 1, 10, 4000);
  private montre = new T.Group();
  private matieres: Matieres;
  private formes = new Map<string, T.Object3D>();
  private modele: Slug | null = null;
  private acier: Acier | null = null;
  private cuir: Perfore | null = null;
  private ruban: Ruban | null = null;
  private yaw = new Ressort(0); private pitch = new Ressort(0); private taille = new Ressort(Math.log(60)); private cible = [0, 0, 0].map((x) => new Ressort(x)); private dec = [0, 0].map((x) => new Ressort(x));
  private ouvert = new Ressort(0, 0, 14); private plat = new Ressort(0, 0, 12); private places = new Map<string, Ressort>(); private pli = -1; private plein = new Ressort(0.62, 0.62, 10); private pleinVu = -1;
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

  constructor(readonly toile: HTMLCanvasElement, habit: Habit, options: { net?: number; garder?: boolean } = {}) {
    this.habit = habit;
    this.rendu = new T.WebGLRenderer({ canvas: toile, antialias: true, alpha: true, powerPreference: "high-performance", preserveDrawingBuffer: !!options.garder });
    this.rendu.setPixelRatio(options.net ?? Math.min(devicePixelRatio, 2));
    this.rendu.toneMapping = T.ACESFilmicToneMapping;
    this.rendu.toneMappingExposure = 0.86;
    this.rendu.shadowMap.enabled = true;
    this.rendu.shadowMap.type = T.PCFShadowMap;
    const pm = new T.PMREMGenerator(this.rendu), s = studio();
    const env = pm.fromEquirectangular(s).texture;
    this.scene.environment = env;
    this.matieres = new Matieres(env);
    s.dispose(); pm.dispose();
    const soleil = new T.DirectionalLight(0xffffff, 1.5);
    soleil.position.set(-60, 90, 130);
    soleil.castShadow = true;
    soleil.shadow.mapSize.set(2048, 2048);
    Object.assign(soleil.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 60, far: 300 });
    soleil.shadow.bias = -0.0004; soleil.shadow.normalBias = 0.03; soleil.shadow.radius = 2.2;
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
      // les cotes sont rangées en entiers dans le fichier ; on les remet en millimètres
      const geo = m.geometry.clone(), p = geo.getAttribute("position"), f = new Float32Array(p.count * 3), v = new T.Vector3(), M = inv.clone().multiply(m.matrixWorld);
      for (let i = 0; i < p.count; i++) v.fromBufferAttribute(p, i).applyMatrix4(M).toArray(f, i * 3);
      geo.setAttribute("position", new T.BufferAttribute(f, 3));
      // l'ombre de contact, cuite aux sommets, n'a pas de sens sur les grandes surfaces claires
      if (/opalin|argent|encre|miroir|noir_satin|rubis/.test((m.material as T.Material).name)) geo.setAttribute("color", new T.BufferAttribute(new Uint8Array(p.count * 3).fill(255), 3, true));
      geo.computeBoundingSphere();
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

  async charger(habit = this.habit) {
    this.habit = habit;
    const [commun, face] = await Promise.all([lire("commun"), lire(habit.modele)]);
    if (this.habit.modele !== habit.modele) return;
    if (!this.formes.has("boite")) {
      const p: Record<string, T.Object3D> = {};
      commun.children.forEach((o) => { p[o.name] = this.poserForme(o); });
      for (const n of ["maillon", "attache", "fermoir"]) { this.formes.delete(n); p[n].removeFromParent(); }
      const g = new T.Group();
      this.acier = new Acier(p.maillon, p.attache, p.fermoir);
      g.add(this.acier.groupe);
      this.formes.set("bracelet", g);
      this.montre.add(g);
    }
    if (this.modele !== habit.modele) {
      if (this.modele) PIECES[this.modele].flatMap((x) => x.formes).forEach((f) => { if (!["verre", "lunette", "boite", "couronne", "bracelet", "mouvement", "rotor", "fond", "verre_fond", "gravure"].includes(f)) { this.formes.get(f)?.removeFromParent(); this.formes.delete(f); } });
      this.modele = habit.modele;
      this.choisie = null;
      face.children.forEach((o) => this.poserForme(o));
      if (habit.modele === "seance") {
        this.ruban = new Ruban(this.matieres.prendre("ruban"));
        this.formes.set("ruban", this.ruban.groupe);
        this.montre.add(this.ruban.groupe);
        this.pleinVu = -1;
      } else this.ruban = null;
      this.places.clear();
      PIECES[habit.modele].forEach((p) => this.places.set(p.id, new Ressort(0, 0, 16)));
    }
    this.vetir(habit);
    // les matières se préparent en coulisse : la première image n'arrête pas la page
    this.dessiner(0, true);
    await this.rendu.compileAsync(this.scene, this.camera).catch(() => {});
    this.dessiner(0);
    // le dos ne se voit pas tout de suite : on va le chercher après
    lire("dos").then((d) => { if (!this.formes.has("fond")) { d.children.forEach((o) => this.poserForme(o)); this.graver(); this.reveiller(); } }).catch(() => {});
  }

  /** Change la boîte, le bracelet ou la gravure, sans rien recharger. */
  vetir(h: Habit) {
    this.habit = h;
    this.matieres.boite(h.boite);
    const g = this.formes.get("bracelet");
    if (!g || !this.acier) return;
    const cuir = h.bracelet.startsWith("cuir-");
    if (cuir && !this.cuir) { this.cuir = new Perfore(this.matieres.prendre("boite_poli")); g.add(this.cuir.groupe); this.pli = -1; }
    this.acier.groupe.visible = !cuir;
    if (this.cuir) { this.cuir.groupe.visible = cuir; if (cuir) this.cuir.couleur(h.bracelet.slice(5) as Cuir); }
    this.graver();
    this.reveiller();
  }

  private gravure: { toile: HTMLCanvasElement; tex: T.CanvasTexture; dit: string } | null = null;
  private graver() {
    if (!this.formes.has("fond")) return;
    const dit = (this.habit.gravure || PHRASES[this.habit.modele]).toLocaleUpperCase("fr-FR");
    if (this.gravure?.dit === dit) return;
    if (!this.gravure) {
      const toile = document.createElement("canvas");
      toile.width = toile.height = 2048;
      const tex = new T.CanvasTexture(toile);
      tex.anisotropy = 8;
      const geo = new T.RingGeometry(14.7, 17.1, 120, 1), m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: 0x0a0a0a, map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
      const uv = geo.getAttribute("uv") as T.BufferAttribute, p = geo.getAttribute("position");
      for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 + p.getX(i) / 34.4, 0.5 + p.getY(i) / 34.4);
      m.rotation.y = Math.PI;
      const g = new T.Group();
      g.position.z = -5.245;
      g.add(m);
      this.formes.set("gravure", g);
      this.montre.add(g);
      this.gravure = { toile, tex, dit: "" };
    }
    const { toile, tex } = this.gravure, c = toile.getContext("2d")!, police = getComputedStyle(document.documentElement).getPropertyValue("--didone").trim() || "serif";
    this.gravure.dit = dit;
    const ecrire = () => {
      const R = (15.9 / 34.4) * 2048;
      c.clearRect(0, 0, 2048, 2048);
      c.fillStyle = "#fff"; c.textAlign = "center"; c.textBaseline = "alphabetic";
      c.font = `76px ${police}`;
      const l = [...dit], w = l.map((x) => c.measureText(x).width + 13), tot = w.reduce((a, b) => a + b, 0);
      let a = -tot / 2;
      l.forEach((x, i) => { const an = (a + w[i] / 2) / R; c.save(); c.translate(1024 - Math.sin(-an) * R, 1024 + Math.cos(an) * R); c.rotate(-an); c.fillText(x, 0, 26); c.restore(); a += w[i]; });
      tex.needsUpdate = true;
      this.reveiller();
    };
    ecrire();
    document.fonts?.load(`76px ${police}`, dit).then(ecrire).catch(() => {});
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
  raideur(k: number) { [this.yaw, this.pitch, this.taille, ...this.cible, ...this.dec].forEach((r) => { r.k = k; }); }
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
  remplir(p: number | null) { this.plein.but = p ?? 0.62; this.reveiller(); }
  get pleinBut() { return this.plein.but; }

  private placer(net = this.calme) {
    if (!this.modele) return;
    const L = PIECES[this.modele], k = L.findIndex((p) => p.id === this.choisie);
    L.forEach((p, i) => {
      const r = this.places.get(p.id)!;
      let z = this.ouvert.but ? p.z : 0;
      if (this.ouvert.but && p.id === "bracelet" && this.enHauteur) z = -260;
      if (k >= 0 && L[k].avec?.includes(p.id)) z = L[k].z;
      else if (k >= 0 && i !== k) z = p.z + (p.z > L[k].z || (p.z === L[k].z && i < k) ? 170 : -170);
      if (net) r.poser(z); else r.but = z;
    });
  }

  /** Heure figée, pour les images de référence. */
  heureFixe: number | null = null;
  /** La montre part de dix heures neuf, comme sur les photos, puis marche. `alheure` la règle sur la vôtre. */
  private depart = PHOTO - maintenant();
  get heure() { return this.heureFixe ?? maintenant() + this.depart + this.decalage; }
  alheure() {
    // les aiguilles ne font jamais plus d'un demi-tour de cadran
    const T12 = 43200, e = ((((this.depart + this.decalage) % T12) + T12 * 1.5) % T12) - T12 / 2;
    this.depart = 0; this.decalage = e; this.reveiller();
  }

  // ---------- image ----------
  taillePlace(w: number, h: number) {
    if (w === this.w && h === this.h) return;
    this.w = Math.max(1, w); this.h = Math.max(1, h);
    this.rendu.setSize(this.w, this.h, false);
    // changer la taille vide la toile : on redessine tout de suite, sinon une image blanche passe
    if (this.dessinee) this.dessiner(0);
    this.reveiller();
  }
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
  /** Sur un appareil lent, on dessine un peu moins fin plutôt que de saccader. */
  private dessinee = false;
  private mesurer(ms: number) {
    this.lent += ms > 26 ? 1 : 0;
    if (++this.images < 40) return;
    const r = this.rendu.getPixelRatio();
    if (this.lent > 24 && r > 1) { this.rendu.setPixelRatio(Math.max(1, r - 0.35)); this.rendu.setSize(this.w, this.h, false); }
    this.images = this.lent = 0;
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
    if (Math.abs(this.plat.x - this.pli) > 1e-4) { this.pli = this.plat.x; if (this.acier?.groupe.visible) this.acier.plier(this.pli); if (this.cuir?.groupe.visible) this.cuir.plier(this.pli); }
    if (this.ruban && Math.abs(this.plein.x - this.pleinVu) > 1e-4) { this.pleinVu = this.plein.x; this.ruban.remplir(this.pleinVu); }

    // mécanisme
    const q = pose(this.heure, this.modele === "instant"), z = (n: string, a: number) => { const o = this.formes.get(n); if (o) o.rotation.z = a; };
    z("heure", -q.heure); z("minute", -q.minute); z("seconde", -q.seconde); z("obturateur", -q.seconde);
    z("doigt", -(Math.PI * 0.75 + q.doigt)); z("croix", q.croix + Math.PI / 4); z("renvoi", -q.croix * 2.4);
    z("balancier", q.battement);
    z("roue0", -q.minute * 0.2); z("roue1", q.minute); z("roue2", -q.minute * 7.5); z("roue3", q.seconde); z("roue4", -q.minute * 3); z("roue5", -q.seconde * 6);
    z("bobine1", -(1 - this.plein.x) * 90); z("bobine2", -(1 - this.plein.x) * 90);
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
    this.rendu.render(this.scene, this.camera);
    this.dessinee = true;
    this.suivre?.();
  }

  // ---------- toucher ----------
  /** La pièce sous un point de la toile (en pixels), ou null. */
  sous(x: number, y: number): string | null {
    if (!this.modele) return null;
    this.rayon.setFromCamera(new T.Vector2((x / this.w) * 2 - 1, 1 - (y / this.h) * 2), this.camera);
    const L = this.rayon.intersectObjects([...this.formes.entries()].filter(([n, o]) => n !== "verre" && n !== "verre_fond" && n !== "gravure" && o.visible).map(([, o]) => o), true);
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
    this.scene.traverse((o) => { (o as T.Mesh).geometry?.dispose(); });
    this.matieres.jeter();
    this.gravure?.tex.dispose();
    (this.scene.environment as T.Texture | null)?.dispose();
    this.rendu.dispose();
  }
}
const X = new T.Vector3(1, 0, 0), Y = new T.Vector3(0, 1, 0), QY = new T.Quaternion(), V = new T.Vector3();

export const PHRASES: Record<Slug, string> = { instant: "Arrête-toi, tu es si beau", noir: "Moitié lumière, moitié nuit", seance: "Ce qui reste, ce qui passe" };

/** Les pièces en anneau se montrent par leur bord, les autres par leur centre. */
const ANCRES: Record<string, [number, number, number]> = {
  verre: [0, 0, 5.4], lunette: [18.4, 0, 3.8], rehaut: [16.4, 0, 2], tour: [14.9, 0, 2], platine: [13.6, 7, 0.4], boite: [19.4, 0, -1], bracelet: [0, -30, -8], mouvement: [12.6, 0, -2], rotor: [12.4, 0, -4], fond: [17, 0, -5], rouage: [8, 4, 0],
};
