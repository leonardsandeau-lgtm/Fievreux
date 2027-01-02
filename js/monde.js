/* L'île en 3D. Ce fichier lit l'état du moteur et le dessine ; il ne décide de rien. */
import { porte } from "./moteur.js";
import { tas } from "./logistique.js";
import { bizarre } from "./bizarre.js";
import { foule } from "./foule.js";
import { fetes } from "./fetes.js";
import { listeP as partenaires, aspect, TP } from "./rapport.js";
import { projet, anime, clinique, matRang, fanion } from "./projets.js";
import { DOSSIERS } from "./gens.js";
import { RANGS, rang } from "./echelons.js";
import { traces } from "./traces.js";
import * as ES from "./estacade.js";
import * as QU0 from "./quartiers.js";
import * as T from "./trois.js";
import {
  vitre,
  PIECE,
  matiere,
  HORL,
  NUIT,
  SOIR,
  mOuvrage,
  mBrique,
  mPanneau,
  plaque,
  facadePres,
  parvis,
  toitPres,
} from "./detail.js";
import {
  R,
  B,
  J,
  V,
  V2,
  BL,
  FE,
  VI,
  OR,
  RO,
  CI,
  CR,
  MA,
  PEAU,
  rep,
  ease,
  mat,
  lampe,
  halo,
  Lot,
  vide,
  groupe,
  clim,
  SIG,
  grue,
  auto,
  OBM,
  helicoptere,
  MOIS,
} from "./formes.js";
import * as CI0 from "./circulation.js";
import { mer as laMer } from "./mer.js";
import { style, facade, tour, surToit, entree, pignon, sheds, RIVES, allure } from "./decor.js";
import { cite, tramway, voie, hautsFonds, lieu, chemin, laClinique, sous, parcelles as parcellesV } from "./cite.js";
import { interieur } from "./interieur.js";
import { MODJ } from "./jardins.js";
import { dessineJ, HOTES } from "./jardinage.js";
import * as ME from "./metro.js";
import * as PNT from "./pontons.js";
import { passants, rubans } from "./trafic.js";
import { souterrain } from "./sous.js";
import { liste as terrains, cote as coteT } from "./terrains.js";
import { dessine as dessineTer } from "./lotis.js";
import * as SN from "./station.js";
import { PK, VOIEA, axe, viens, repars, quaiL, pont as dessinePont2, parc as dessineParc } from "./quais.js";
import { demande as demandeP } from "./acces.js";
import { N, N3, voisEst, SERV, PAT, pont as pontDe, ILE0 } from "./donnees.js";
import { LOTS, qui as quiLot, sur as surLot, maison, DX, bandes, avecBande } from "./lots.js";
import { encours } from "./appels.js";
import { alerte } from "./alerte.js";
import { marques } from "./marques.js";
import { citoyens } from "./citoyens.js";
import { vert } from "./vert.js";
import * as EN from "./entrees.js";
import * as RUA from "./chaussee.js";
import { centre as centreC } from "./crises.js";
import { eaux } from "./eaux.js";
import { plateau } from "./plateau.js";
import { sinistres as scenesCrise } from "./sinistres.js";
const RIEN = {};
import { T as P, places, baties, mois, routeAmb, versPorte, entreeAmb } from "./moteur.js";
const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  M4 = new T.Matrix4(),
  QA = new T.Quaternion(),
  VA = new T.Vector3(),
  SA = new T.Vector3(),
  HAUT = new T.Vector3(0, 1, 0),
  col = new T.Color();
/* le pont, de gauche à droite en arrivant : le trottoir (départs dehors, arrivées dedans), les voitures (sortie, entrée), les ambulances (sortie, entrée).
   Piétons et ambulances ne se croisent donc jamais entre le pont et les urgences */
const VE = -0.76,
  VS = -2.52,
  AE = 2.6,
  AS = 0.95,
  LARG = 3.2,
  TA = -3.85,
  TD = -4.95,
  ABX = -6.2,
  ABA = 11.4,
  ABD = 6.1;
/* l'échelle des gens dehors, et la place tenue par une ambulance dans une file */
const GT = 0.78,
  GAPA = 3.1,
  LAL = 0.42,
  Z0V = 22 * P + 36.5,
  ZRUE = Z0V + 14;
/* chacun marche à droite de l'allée ; le milieu reste aux ambulances et aux chariots */
const droite = (c0, c, m) => {
  const dx = Math.sign((c % N) - (c0 % N)),
    dz = Math.sign(((c / N) | 0) - ((c0 / N) | 0));
  return [((c % N) + 0.5) * P - dz * m, (((c / N) | 0) + 0.5) * P + dx * m];
};
/* une ambulance garde sa droite dans les virages aussi */
const virage = (c0, c, c1) => {
  const a = droite(c0, c, LAL);
  if (c1 == null || c1 - c == c - c0) return a;
  const b = droite(c, c1, LAL);
  return [a[0] + b[0] - ((c1 % N) + 0.5) * P, a[1] + b[1] - (((c1 / N) | 0) + 0.5) * P];
};
const SI = {
  urg: "salle",
  med: "med10",
  ger: "ger8",
  chir: "garde",
  bloc: "rea",
  ima: "irm",
  lab: "labo",
  smr: "smr",
  hdj: "jour",
  mat: "mat",
  rea: "cardio",
  dia: "dial",
  uhcd: "uhcd",
  psy: "psy",
  ped: "cerf",
  pal: "feuille",
  rh: "repos",
  ifsi: "fac",
};
export const etages = (k, n) => {
  const D = SERV[k],
    f = D.t == 3 ? 12 : 8;
  return D.lits ? Math.max(D.t == 3 ? 2 : 1, Math.ceil((D.lits * n) / f)) : k == "log" ? 1 : 2;
};
export const hauteur = (b) => (b.k == "arb" ? 1.6 : etages(b.k, b.niv) + 0.95);
const hach = (x, z, s = 1) => {
  const v = Math.sin(x * 127.1 + z * 311.7 + s * 74.7) * 43758.5453;
  return v - Math.floor(v);
};

/* dans : le monde qui en accueille un second. À deux, l'hôpital de l'autre est dessiné par le même code, sur la même carte, sous la même caméra */
export function monde(toile, { calme = false, tel = 0, touche, bouge, survol, double, dans } = {}) {
  let PONT = 12,
    CO = PONT * P + P / 2;
  const W = dans
    ? dans.W
    : new T.WebGLRenderer({ canvas: toile, antialias: true, powerPreference: "high-performance" });
  let net = Math.min(devicePixelRatio, 2);
  if (!dans) W.setPixelRatio(net);
  W.shadowMap.enabled = true;
  W.shadowMap.type = T.PCFShadowMap;
  W.shadowMap.autoUpdate = false;
  const S = dans ? groupe(0, 0, 0, dans.S) : new T.Scene();
  S.background = new T.Color("#8fc7e6");
  const C = dans ? dans.C : new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 1400),
    CX = new T.Vector3(12 * P, 1, 15 * P);
  if (!dans) C.position.set(CX.x + 70, CX.y + 62, CX.z + 70);
  const O = dans ? dans.O : new T.OrbitControls(C, toile);
  if (!dans) O.target.copy(CX);
  O.enableDamping = !calme;
  O.dampingFactor = 0.14;
  O.minPolarAngle = 0.25;
  O.maxPolarAngle = 1.3;
  O.minZoom = 0.55;
  O.maxZoom = 6;
  O.screenSpacePanning = false;
  O.mouseButtons = { LEFT: 2, MIDDLE: 0, RIGHT: 0 };
  O.zoomToCursor = true;
  if (tel && !dans) {
    O.touches = { ONE: 1, TWO: 3 };
    O.maxZoom = 12;
  }
  const soleil = new T.DirectionalLight("#fff4de", 2.05);
  soleil.position.set(70, 60, 12);
  soleil.target.position.copy(CX);
  soleil.castShadow = true;
  soleil.shadow.mapSize.set(2048, 2048);
  Object.assign(soleil.shadow.camera, { left: -38, right: 38, top: 38, bottom: -38, near: 1, far: 180 });
  soleil.shadow.normalBias = 0.05;
  soleil.shadow.bias = -0.0004;
  const ciel = new T.HemisphereLight("#ffffff", "#a9b7c9", 1.55);
  if (!dans) S.add(soleil, soleil.target, ciel);
  const ombres = () => {
    W.shadowMap.needsUpdate = true;
  };

  /* ---------- mer, île, pont */
  const mSol = matiere(new T.MeshLambertMaterial({ color: "#8ec76f" }), "herbe"),
    mTr = matiere(new T.MeshLambertMaterial({ color: "#e3e1da" }), "dalles"),
    mMer = matiere(new T.MeshLambertMaterial({ color: "#4b9cc6" }), "mer"),
    mBord = matiere(new T.MeshLambertMaterial({ color: "#a3a098" }), "panneau");
  const mer = new T.Mesh(new T.PlaneGeometry(1800, 1800), mMer);
  mer.rotation.x = -Math.PI / 2;
  mer.position.y = -1.3;
  mer.userData.eau = 1;
  mer.renderOrder = 3;
  if (!dans) S.add(mer);
  const MER = dans ? null : laMer(S);
  let merK = "",
    merT = -9,
    merV = 0;
  const mEc = new T.MeshBasicMaterial({ color: "#a8d6ec" }),
    ecume = new T.InstancedMesh(new T.PlaneGeometry(1.9, 0.13).rotateX(-Math.PI / 2), mEc, 110),
    ec = [];
  rep(110, (i) => {
    const a = hach(i, 1) * 6.28,
      r = 36 + hach(i, 2) * 60;
    ec.push([CX.x + Math.cos(a) * r, CX.z + Math.sin(a) * r, hach(i, 3) * 6]);
  });
  ecume.frustumCulled = false;
  if (!dans) S.add(ecume);
  /* des rochers au pied de l'île, pour que la côte ne soit pas un trait */
  const rochers = (q, x0, x1, z0, z1, j = 0) =>
    rep(46, (i) => {
      const k = i % 4,
        a = hach(i, 11),
        r = 0.28 + hach(i, 12) * 0.6,
        x = k < 2 ? x0 + a * (x1 - x0) : k == 2 ? x0 - 0.2 : x1 + 0.2,
        z = k == 0 ? z0 - 0.2 : k == 1 ? z1 + 0.2 : z0 + a * (z1 - z0);
      if (
        (k == 1 && ((x - CO > -8.4 && x - CO < 4.6) || (A2 && !A2.e && x > A2.X - 2.6 && x < A2.X + 6))) ||
        (k == 3 && A2?.e && z < A2.oz + 2.6 && z > A2.oz - 6) ||
        (j && (j > 1 ? k > 1 : k == (j > 0 ? 3 : 2)) && z > 17.2)
      )
        return;
      q.geo(
        new T.SphereGeometry(r, 5, 4),
        ["#8d8b85", "#a3a098", "#77756e"][i % 3],
        x,
        -1.25 + hach(i, 13) * 0.3,
        z,
        a * 6,
      );
    });
  const gIle = groupe(0, 0, 0, S),
    gCote = groupe(0, 0, 0, S),
    gDec = groupe(0, 0, 0, S),
    gDeux = groupe(0, 0, 0, S),
    gTrois = groupe(0, 0, 0, S);
  let ileC = "";
  /* le second pont et le parc de stationnement. gRail : le garde-corps que le parc remplace. Le compte des voitures garées suit celles qui entrent et sortent */
  const gEn = groupe(0, 0, 0, S);
  let enC = "",
    NAV = [];
  const gP2 = groupe(0, 0, 0, S),
    gPk = groupe(0, 0, 0, S),
    gRail = groupe(0, 0, 0, S),
    gBre = groupe(0, 0, 0, S);
  let A2 = null,
    p2C = "",
    pkC = "",
    garees = -1,
    parcOn = 0;
  const visees = (E) => {
    const n = E.acc?.pk?.n || 0;
    return n
      ? Math.max(
          2,
          Math.min(n * PK.par - 1, Math.round((demandeP(E) / 5) * (0.55 + 0.45 * Math.sin(phase * 6.28 - 1.2))) || 2),
        )
      : 0;
  };
  function relMer(E, t, op) {
    if (dans) return;
    const v = op.ville,
      k = JSON.stringify([
        E.ile,
        E.mid,
        E.traits,
        p2C,
        pkC,
        v?.lv,
        v?.ter,
        v?.st,
        gPar.children.length,
        gVo.visible,
        (op.autres || (op.autre ? [op.autre] : [])).map((a) => a?.E?.ile),
      ]);
    if (k != merK) {
      merK = k;
      merT = t + (merV ? 1.2 : 0);
      return;
    }
    if (merT < 0 || t < merT) return;
    merT = -1;
    const i = E.mid ? maison(E) : E.ile;
    MER.releve([i.x0 * P - 0.5, (i.x1 + 1) * P + 0.5, i.z0 * P - 0.5, (i.z1 + 1) * P + 0.5]);
    merV++;
  }
  /* les embarcadères. La navette suit un trajet calculé sur la mer libre ; sans passage, elle reste à quai */
  function embarc(E, t, ferme) {
    const L = E.acc?.en || [],
      c = JSON.stringify([L.map((p) => [p.k, p.c, p.e, p.ok]), E.ile, E.mid, merV]);
    if (c != enC) {
      enC = c;
      vide(gEn);
      NAV = [];
      for (const p of L) {
        const g = groupe(0, 0, 0, gEn),
          q = new Lot();
        PNT.ponton(q, p);
        q.fin(g);
        EN.pose(g, p);
        if (p.ok) {
          const b = groupe(0, 0, 0, gEn),
            l = new Lot();
          b.userData.flotte = 1;
          PNT.navette(l, EN.KIND[p.k].c);
          l.fin(b);
          const R = EN.route(E, p),
            q0 = R.at(-1);
          let M = null;
          if (merV) {
            M = MER.chemin(R[0], q0, 2.3);
          }
          if (M && M.length > 1) M.loin = 1;
          NAV.push({ b, L: M && M.length > 1 ? M : [R[0], [R[0][0] + 0.01, R[0][1]]], d: p.c * 7.3, quai: !M });
        }
      }
      ombres();
    }
    for (const n of NAV) {
      n.b.visible = !ferme;
      if (ferme) continue;
      const [x, z, r, k] = n.quai ? [...n.L[0], 0, 1] : EN.place(n.L, t + n.d);
      n.b.position.set(x, Math.sin(t * 1.7 + n.d) * 0.05, z);
      n.b.rotation.y = r;
      n.b.scale.setScalar(k);
    }
  }
  function quais(E) {
    const z1 = (E.ile.z1 + 1) * P + 0.5,
      p = E.acc?.p2,
      k = E.acc?.pk,
      n = k?.n || 0;
    const a = p
        ? [p.c, E.ile.x1, p.ok, p.u, p.ok ? 0 : Math.min(2, Math.max(0, Math.floor(((E.t - p.t0) / (p.f - p.t0)) * 3)))]
        : [],
      c = a.join();
    if (c != p2C) {
      p2C = c;
      vide(gP2);
      if (p) {
        const q = new Lot();
        dessinePont2(q, A2, z1, { ...p, et: a.at(-1) });
        q.fin(gP2, 1, mOuvrage);
        if (p.ok && p.u == "deux") {
          const g = groupe(A2.ox, 0, A2.oz, gP2),
            l = new Lot();
          quaiL(l);
          l.fin(g);
          g.rotation.y = A2.e ? Math.PI / 2 : 0;
        }
      }
      ombres();
    }
    parcOn = n;
    if (!n) garees = -1;
    else if (garees < 0) garees = visees(E);
    const d = [n, garees, k?.f ? 1 : 0].join();
    if (d != pkC) {
      pkC = d;
      vide(gPk);
      if (k) {
        const q = new Lot();
        dessineParc(q, CO, z1, n, garees, !!k.f);
        q.fin(gPk, 1, mOuvrage);
      }
      gRail.visible = !n;
      ombres();
    }
  }
  /* les terrains vendus */
  /* le pont, ses abords et tout ce qui s'y pose suivent l'hôpital quand il change de place sur la carte */
  function place(E) {
    const p = pontDe(E);
    gDec.visible = !E.mid;
    gDeux.visible = !!E.mid && N <= 50;
    gTrois.visible = !!E.mid && N > 50;
    if (p == PONT) return;
    PONT = p;
    CO = PONT * P + P / 2;
    const d = (p - 12) * P;
    gCote.position.x = gRail.position.x = gBre.position.x = d;
    gCar.position.x = CO + VE - 0.2;
    gBar.position.x = gPiq.position.x = CO;
    gEau.position.x = (PONT + 2.35) * P;
    gObj.position.x = (PONT - 4.6) * P;
    ileC = enC = p2C = pkC = solC = terC = "";
    PM.clear();
    VEH.length = 0;
    ARR.length = 0;
    for (const v of VOI) if (v.s > 2) v.s = 0;
    PASS.vide();
  }
  /* les neuf terrains du milieu : des piquets et des friches pour les libres, une clôture à la couleur du propriétaire pour les autres */
  /* la couleur de chaque rival : rouge, puis violet */ const COUL = (E, i) => (i ? "#6a3f9c" : "#c22d25");
  let tSta = 0;
  const gLot = groupe(0, 0, 0, S);
  let lotC = "";
  function milieu(E) {
    gLot.visible = !!E.mid && !dans;
    if (!gLot.visible) return;
    /* à trois, deux bandes. Chez les deux autres, on voit ce qu'ils ont annoncé */ const T3 = Array.from(
      { length: bandes(E) },
      (_, g) => {
        const t = avecBande(E, g, () =>
          LOTS.map((l) => {
            const o = quiLot(E, l.id),
              v = surLot(E, l.id);
            return [
              o,
              v,
              !o ? BL : o == "m" ? "#23479a" : COUL(E, E.tri ? E.tri.f : 0),
              E.tri ? E.duo.k < E.tri.moi : !!E.px,
            ];
          }),
        );
        if (t) return t;
        const a = E.tri.L.map((d, i) => [d, i]).sort((a, b) => a[0].k - b[0].k);
        return LOTS.map((l) => {
          for (const [d, i] of a)
            if (d.R?.lt?.some((z) => z[0] == g && z[1] == l.id))
              return [i == a[0][1] ? "m" : "l", true, COUL(E, i), false];
          return ["", false, BL, false];
        });
      },
    );
    const c = JSON.stringify(T3) + mois(E);
    if (c == lotC) return;
    lotC = c;
    vide(gLot);
    const q = new Lot(),
      z = MOIS[mois(E)],
      fe = z.nu ? "#8f7f70" : z.ar[0];
    T3.forEach((T2, g) => {
      for (const l of LOTS) {
        const [o, v, k, ou] = T2[l.id],
          X0 = (l.x + g * DX) * P,
          X1 = (l.x + g * DX + l.w) * P,
          Z0 = l.z * P,
          Z1 = (l.z + l.h) * P,
          mx = (X0 + X1) / 2,
          mz = (Z0 + Z1) / 2,
          e = 0.26,
          vo = (c, r) => {
            if (o && v && (c < 0 || c > 2) && c > 2 == (ou == (o == "m"))) return true;
            const n = c < 0 || c > 2 || r < 0 || r > 2 ? null : LOTS[r * 3 + c];
            return !!o && !!v && !!n && T2[n.id][0] == o && !!T2[n.id][1];
          },
          gg = !vo(l.c - 1, l.r),
          dd = !vo(l.c + 1, l.r),
          hh = !vo(l.c, l.r - 1),
          bb = !vo(l.c, l.r + 1); /* pas de clôture entre deux terrains du même hôpital */
        for (const [x, a] of [
          [X0 + e, gg],
          [X1 - e, dd],
        ])
          for (const [y, b] of [
            [Z0 + e, hh],
            [Z1 - e, bb],
          ])
            if (a || b) q.bo(0.2, o ? 0.75 : 0.55, 0.2, k, x, 0, y);
        if (o) {
          const h = v ? 0.42 : 0.2;
          const xa = gg ? X0 + e : X0,
            xb = dd ? X1 - e : X1,
            za = hh ? Z0 + e : Z0,
            zb = bb ? Z1 - e : Z1;
          for (const [y, b] of [
            [Z0 + e, hh],
            [Z1 - e, bb],
          ])
            if (b) q.bo(xb - xa, 0.09, 0.1, k, (xa + xb) / 2, h, y);
          for (const [x, b] of [
            [X0 + e, gg],
            [X1 - e, dd],
          ])
            if (b) q.bo(0.1, 0.09, zb - za, k, x, h, (za + zb) / 2);
          if (dd && bb)
            q.cy(0.07, 2.6, FE, X1 - e, 0, Z1 - e, 0.07, 6).bo(1.15, 0.7, 0.06, k, X1 - e - 0.62, 1.85, Z1 - e);
        } else {
          q.bo(X1 - X0 - 0.7, 0.03, Z1 - Z0 - 0.7, col.set(z.so).multiplyScalar(0.86).getStyle(), mx, 0, mz);
          rep(9, (i) => {
            const x = X0 + 0.9 + hach(l.id, i, 2) * (X1 - X0 - 1.8),
              y = Z0 + 0.9 + hach(l.id, i, 3) * (Z1 - Z0 - 1.8);
            if (i < 4) q.bl(0.34 + hach(i, l.id) * 0.3, fe, x, 0.2, y, 7);
            else if (i < 6) q.cy(0.12, 1.1, MA, x, 0, y, 0.1, 6).bl(0.75, fe, x, 1.6, y, 8);
            else
              rep(4, (j) =>
                q.bo(0.06, 0.34 + (j % 2) * 0.14, 0.06, "#b9a85e", x + j * 0.16 - 0.24, 0, y + (j % 2) * 0.14),
              );
          });
        }
      }
    });
    q.fin(gLot, 1, mOuvrage);
    ombres();
  }
  /* l'appel du SAMU : un gyrophare sur le quai de la ville, au même endroit pour les deux joueurs */
  const gApp = groupe(0, 0, 0, S);
  gApp.visible = false;
  const mApp = new T.MeshBasicMaterial({ color: "#3d8bff" });
  {
    const q = new Lot();
    q.cy(1.5, 0.08, BL, 0, 0, 0, 1.5, 24)
      .cy(1.15, 0.1, "#c22d25", 0, 0.02, 0, 1.15, 24)
      .bo(1.3, 0.12, 0.4, BL, 0, 0.08, 0)
      .bo(0.4, 0.12, 1.3, BL, 0, 0.08, 0)
      .cy(0.09, 3.4, FE, 0, 0.1, 0, 0.09, 6);
    q.fin(gApp, 1, mOuvrage);
    gApp.add(Object.assign(new T.Mesh(new T.SphereGeometry(0.62, 14, 10), mApp), {}));
    gApp.children.at(-1).position.y = 3.9;
  }
  const APP = [0, 0];
  function samu(E, t) {
    const a = !dans && encours(E);
    gApp.visible = !!a;
    if (!a) return;
    APP[0] = (12.5 + (E.tri ? 52 : 26) * a.x) * P;
    APP[1] = 22 * P + 38.4;
    gApp.position.set(APP[0], -0.1, APP[1]);
    mApp.color.set(Math.sin(t * 9) > 0 ? "#3d8bff" : "#d6e8ff");
  }
  /* les partenariats : chacun est redessiné seul, quand le mois change ou quand son chantier avance d'un cran. Le terrain gagné sur la mer se dessine au nord de l'île */
  const gPar = groupe(0, 0, 0, S),
    PRJ = new Map();
  function projets(E, t) {
    const L = partenaires(E).filter((p) => p.x != null || (p.k == "mer" && (!p.ok || p.cc)));
    let ch = 0;
    for (const [id, o] of PRJ)
      if (!L.some((p) => p.id == id)) {
        vide(o.g);
        gPar.remove(o.g);
        PRJ.delete(id);
        ch = 1;
      }
    for (const p of L) {
      const v = aspect(E, p),
        M0 = p.k == "mer";
      if (M0) {
        const i = E.mid ? maison(E) : E.ile;
        Object.assign(v, {
          x0: i.x0 * P - 0.5,
          x1: (i.x1 + 1) * P + 0.5,
          z: E.ile.z0 * P - 0.5,
          larg: Math.min(4, E.ile.z0) * P,
          pt: (E.acc?.en || []).filter((a) => a.c / N - E.ile.z0 < 1).map((a) => ((a.c % N) + 0.5) * P),
        });
      }
      const c = [
        p.k,
        p.x,
        p.z,
        p.ok,
        v.g,
        v.m,
        p.ok ? 9 : Math.floor(v.e * 8),
        M0 && [v.x0, v.x1, v.z, v.pt],
        v.q && v.q.join(),
      ].join();
      let o = PRJ.get(p.id);
      if (o?.c != c) {
        if (o) vide(o.g);
        else
          PRJ.set(
            p.id,
            (o = { g: M0 ? groupe(0, 0, 0, gPar) : groupe((p.x + TP / 2) * P, 0.02, (p.z + TP / 2) * P, gPar) }),
          );
        o.c = c;
        o.M = projet(o.g, p, DOSSIERS[p.k].par.c, v, grue);
        ch = 1;
      }
      if (!calme) anime(o.M, t, nv);
    }
    if (ch) ombres();
  }
  const gTer = groupe(0, 0, 0, S);
  let terC = "";
  function parcelles(E) {
    const L = terrains(E),
      hiv = mois(E) == 0 || mois(E) == 11 ? 1 : 0,
      c =
        hiv +
        L.map((p) => p.id + p.a + p.ok + (p.b || 0)).join() +
        (E.sta ? ["s", E.sta.x, E.sta.z, E.sta.ok] : "") +
        "m" +
        rang(E) +
        JSON.stringify([traces(E), E.acc?.p2?.c, (E.acc?.en || []).map((a) => a.c), E.duo ? 0 : E.riv?.vn, E.px]) +
        E.ile.x0 +
        E.ile.x1 +
        E.ile.z1;
    if (c == terC) return;
    terC = c;
    vide(gTer);
    if (E.sta) {
      const q = new Lot(),
        k = SN.TS / 2;
      ME.dessine(q, E.sta, SN.TS * P);
      q.fin(groupe((E.sta.x + k) * P, 0.02, (E.sta.z + k) * P, gTer));
    }
    for (const p of L) {
      const q = new Lot(),
        n = coteT(p),
        w = n * P,
        g = groupe((p.x + n / 2) * P, 0.02, (p.z + n / 2) * P, gTer);
      dessineTer(q, p, w, hiv);
      q.fin(g);
    }
    {
      const q = new Lot();
      matRang(
        q,
        rang(E),
        RANGS.map((r) => r.c),
      );
      q.fin(groupe(((E.mid ? maison(E) : E.ile).x1 + 1) * P - 0.35, 0.02, (E.ile.z1 + 1) * P - 0.35, gTer));
    }
    ES.dessine(gTer, E, E.mid ? maison(E) : E.ile);
    /* seul : les voies de la clinique, en bannières sur son îlot */ if (!E.duo && E.riv?.vn) {
      const q = new Lot();
      Object.entries(E.riv.vn)
        .filter((z) => z[1])
        .forEach(([v, n], i) => fanion(q, -3 + i * 1.5, QU0.QUA[v].c, n));
      q.fin(groupe(VOIS[0], 0.05, VOIS[1] + 4.9, gTer));
    }
    ombres();
  }
  function ile(E) {
    A2 = E.acc?.p2 ? axe(E) : null;
    const c = JSON.stringify([E.ile, E.traits, E.acc?.p2?.c, E.mid]);
    if (c == ileC) return 0;
    ileC = c;
    vide(gIle);
    const mi = E.mid,
      G = mi && E.px,
      jE = voisEst(E),
      i = mi ? maison(E) : E.ile,
      x0 = i.x0 * P - 0.5,
      x1 = (i.x1 + 1) * P + 0.5,
      z0 = i.z0 * P - 0.5,
      z1 = (i.z1 + 1) * P + 0.5,
      w = x1 - x0,
      d = z1 - z0,
      cx = (x0 + x1) / 2,
      cz = (z0 + z1) / 2;
    const pl = (h, y, m, e = 0) => {
      const q = new T.Mesh(new T.BoxGeometry(w + e, h, d + e), m);
      q.position.set(cx, y, cz);
      q.receiveShadow = true;
      gIle.add(q);
    };
    pl(1.7, -1, mBord);
    pl(0.3, -0.15, mSol, -0.5);
    /* à deux, une bande de terre relie les deux hôpitaux : celui qui accueille l'autre la dessine */
    if (mi && !dans) {
      for (let g = 0; g < (N > 50 ? 2 : 1); g++) {
        const X0 = (LOTS[0].x + g * DX) * P,
          X1 = X0 + 12 * P,
          Z0 = 8 * P,
          Z1 = 22 * P,
          b = (h, y, m, e) => {
            const q = new T.Mesh(new T.BoxGeometry(X1 - X0 + 2, h, Z1 - Z0 + 1 + e), m);
            q.position.set((X0 + X1) / 2, y, (Z0 + Z1) / 2);
            q.receiveShadow = true;
            gIle.add(q);
          };
        b(1.7, -1.003, mBord, 0);
        b(0.3, -0.153, mSol, -0.5);
      }
    }
    const q = new Lot(),
      bitte = (x, z) => q.cy(0.13, 0.5, "#44443f", x, -0.1, z);
    for (let x = x0 + 1; x < x1; x += 1.8) {
      if (mi && ((G && x < x0 + 1) || (jE && x > x1 - 1))) continue;
      if ((x - CO < -6 || x - CO > 3.9) && !(A2 && !A2.e && Math.abs(x - A2.X) < 2.2)) bitte(x, z1 - 0.18);
      bitte(x, z0 + 0.18);
    }
    for (let z = z0 + 1; z < z1; z += 1.8) {
      const j = mi && z > 8 * P - 0.4;
      if (!(j && G)) bitte(x0 + 0.18, z);
      if (!(j && jE) && !(A2?.e && Math.abs(z - A2.oz) < 2.2)) bitte(x1 - 0.18, z);
    }
    (E.traits || []).forEach((k, n) =>
      mi && (n ? jE : G) ? 0 : RIVES[k]?.(q, n ? x1 + 11 : x0 - 9, n ? z0 + 4 : z1 - 9),
    );
    rochers(q, x0, x1, z0, z1, mi ? (G && jE ? 2 : G ? -1 : 1) : 0);
    q.fin(gIle);
    if (!dans) {
      const a = mi ? ILE0.x0 * P - 0.5 : x0,
        b = mi ? (ILE0.x1 + (N > 50 ? 2 : 1) * DX + 1) * P + 0.5 : x1;
      hautsFonds(
        gIle,
        (x, z) => {
          const u = Math.max(a - x, x - b, 0),
            v = Math.max(z0 - z, z - z1, 0);
          return u || v
            ? -Math.hypot(u, v) - 0.6 * Math.sin(x * 0.5 + z * 0.4)
            : Math.min(x - a, b - x, z - z0, z1 - z);
        },
        a - 11,
        b + 11,
        z0 - 11,
        z1 + 11,
      );
    }
    CX.set(cx, 1, cz);
    if (dans) {
      ombres();
      return 1;
    }
    if (!dans) {
      const n = 4096;
      if (soleil.shadow.mapSize.x != n) {
        soleil.shadow.mapSize.set(n, n);
        soleil.shadow.map?.dispose();
        soleil.shadow.map = null;
      }
    }
    O.minZoom = 0.3;
    const X = mi ? (N > 50 ? 38 * P : 25 * P) : cx,
      D = mi && N > 50 ? 108 : 82;
    Object.assign(soleil.shadow.camera, { left: -D, right: D, top: 92, bottom: -92, near: 0.5, far: 360 });
    soleil.shadow.camera.updateProjectionMatrix();
    const zo = cz + 48;
    soleil.target.position.set(X, 0, zo);
    astre();
    ombres();
    return 1;
  }
  {
    const q = new Lot(),
      z1 = 22 * P + 0.5,
      m = z1 + 18.5;
    {
      const r = new Lot();
      r.bo(LARG * 2, 0.2, 37, "#77787c", CO, -0.24, m);
      r.fin(gCote, 1, matiere(new T.MeshLambertMaterial({ vertexColors: true }), "route"));
    }
    q.bo(0.12, 0.12, 37, "#efece3", CO + 0.08, -0.1, m);
    rep(14, (i) => q.bo(0.1, 0.02, 1.3, BL, CO + (VE + VS) / 2, -0.04, z1 + 4 + i * 2.4));
    rep(5, (i) => q.bo(0.34, 0.02, 1.3, BL, CO - 2.9 + i * 0.66, -0.025, z1 + 1.6));
    q.bo(2.3, 0.3, 37, "#c9c7bf", CO - 4.4, -0.26, m)
      .bo(0.12, 0.31, 37, "#efece3", CO - 3.25, -0.26, m)
      .bo(0.14, 0.02, 37, J, CO + TA, 0.045, m)
      .bo(0.14, 0.02, 37, CI, CO + TD, 0.045, m);
    const parapet = (x, a, l, s, Q = q) => {
      Q.bo(0.18, 0.66, l, "#d2d1cc", CO + x, -0.26, z1 + a + l / 2);
      rep(Math.floor(l / 6) + 1, (i) =>
        Q.cy(0.05, 2.3, FE, CO + x, 0.4, z1 + a + 1 + i * 6, 0.04, 6)
          .bo(0.5, 0.09, 0.24, FE, CO + x + s * 0.2, 2.66, z1 + a + 1 + i * 6)
          .bl(0.13, "#fff1c4", CO + x + s * 0.36, 2.6, z1 + a + 1 + i * 6, 8, 1),
      );
    };
    parapet(3.36, 0, 3.9, -1);
    parapet(3.36, 12.3, 24.7, -1);
    {
      const g = new Lot();
      parapet(3.36, 3.9, 8.4, -1, g);
      g.fin(gBre);
    }
    parapet(-5.62, 0, 3.2, 1);
    parapet(-5.62, 22.6, 14.4, 1);
    {
      const g = new Lot();
      g.bo(0.18, 0.66, 8.4, "#d2d1cc", CO - 5.62, -0.26, z1 + 18.4)
        .cy(0.05, 2.3, FE, CO - 5.62, 0.4, z1 + 15.2, 0.04, 6)
        .bo(0.5, 0.09, 0.24, FE, CO - 5.42, 2.66, z1 + 15.2)
        .bl(0.13, "#fff1c4", CO - 5.26, 2.6, z1 + 15.2, 8, 1);
      g.fin(gRail);
    }
    /* le quai des bus : on descend sous l'abri jaune, on remonte sous l'abri bleu */
    q.bo(1.7, 0.3, 11, "#c9c7bf", CO - 6.4, -0.26, z1 + 8.7).bo(0.18, 0.66, 11, "#d2d1cc", CO - 7.25, -0.26, z1 + 8.7);
    for (const z of [3.2, 14.2]) q.bo(1.7, 0.66, 0.18, "#d2d1cc", CO - 6.4, -0.26, z1 + z);
    for (const [z, c] of [
      [ABA - 0.5, J],
      [ABD - 0.5, CI],
    ]) {
      q.bo(0.08, 1.75, 3.4, "#8fb6cf", CO - 7.05, 0.04, z1 + z)
        .bo(1.5, 0.12, 3.9, c, CO - 6.45, 1.82, z1 + z)
        .bo(0.35, 0.1, 2.4, "#c98d63", CO - 6.8, 0.42, z1 + z);
      for (const e of [-1.6, 1.6]) q.bo(0.1, 1.8, 0.1, FE, CO - 7.05, 0.04, z1 + z + e);
    }
    rep(5, (i) => q.bo(10, 1.4, 1.1, "#8d8b85", CO - 1.2, -1.66, z1 + 4 + i * 7));
    q.fin(gCote, 1, mOuvrage);
  }
  /* les îlots et le phare. À deux, ils laissent la place aux terrains et au second pont */
  if (!dans) {
    for (const [g, L] of [
      [
        gDec,
        [
          [-20, 2, 3],
          [-14, 66, 2.4],
          [78, 62, 2.8],
          [34, -16, 2.2],
          [64, -6, 1.8],
        ],
      ],
      [
        gDeux,
        [
          [-20, 2, 3],
          [-14, 66, 2.4],
          [122, 60, 2.8],
          [34, -16, 2.2],
          [62, -18, 1.8],
          [56, 68, 1.7],
          [122, 6, 2.4],
        ],
      ],
      [
        gTrois,
        [
          [-20, 2, 3],
          [-14, 66, 2.4],
          [174, 60, 2.8],
          [34, -16, 2.2],
          [92, -18, 1.8],
          [62, -17, 1.6],
          [174, 6, 2.4],
        ],
      ],
    ]) {
      const q = new Lot();
      for (const [x, z, r] of L)
        q.cy(r, 0.9, "#a3a098", x, -1.7, z, r * 0.8, 9)
          .cy(r * 0.8, 0.25, "#7fb56a", x, -0.8, z, r * 0.7, 9)
          .cy(0.18, 1.2, MA, x, -0.6, z)
          .bl(0.95, V, x, 1.1, z, 10)
          .bl(0.6, V2, x + 0.4, 1.7, z + 0.3, 9);
      q.fin(g);
    }
    const q = new Lot();
    q.cy(2.6, 1.6, "#7d7a72", -3, -1.6, 2, 1.9, 9);
    rep(5, (i) => q.cy(1.1 - i * 0.1, 1.6, i % 2 ? BL : R, -3, -0.1 + i * 1.6, 2, 1 - i * 0.1, 18));
    q.cy(1.05, 0.16, "#44443f", -3, 7.9, 2)
      .cy(0.55, 0.9, "#fff1c4", -3, 8.05, 2, 0.55, 14, 1)
      .cy(0.85, 0.75, R, -3, 8.95, 2, 0.02, 14);
    q.fin(S, 1, mOuvrage);
  }

  /* ---------- allées, arbres et objets du mois */
  const allees = new T.InstancedMesh(new T.BoxGeometry(P, 0.07, P), mTr, N3 * N3),
    joint = new T.InstancedMesh(
      new T.BoxGeometry(P * 0.94, 0.02, P * 0.94),
      new T.MeshLambertMaterial({ color: BL, transparent: true, opacity: 0.28 }),
      N3 * N3,
    );
  for (const m of [allees, joint]) {
    m.frustumCulled = false;
    m.receiveShadow = true;
    S.add(m);
  }
  const tronc = new T.InstancedMesh(
      new T.CylinderGeometry(0.1, 0.14, 1, 7).translate(0, 0.5, 0),
      new T.MeshLambertMaterial({ color: MA }),
      260,
    ),
    houppe = new T.InstancedMesh(
      new T.SphereGeometry(1, 14, 10),
      matiere(new T.MeshLambertMaterial({ color: BL }), "feuille"),
      780,
    );
  for (const m of [tronc, houppe]) {
    m.frustumCulled = false;
    m.castShadow = m.receiveShadow = true;
    S.add(m);
  }
  const sapin = new T.InstancedMesh(
    new T.ConeGeometry(1, 1, 12).translate(0, 0.5, 0),
    matiere(new T.MeshLambertMaterial({ color: BL }), "feuille"),
    260,
  );
  sapin.frustumCulled = false;
  sapin.castShadow = true;
  S.add(sapin);
  const gVert = groupe(0, 0, 0, S);
  const gMois = groupe(0, 0, 0, S);
  let solC = "",
    m0 = -1;
  const TEINTE = { amb: "#5b7fa8", pat: "#a9b8dc", soi: "#a5d8c6", pub: "#e0a9d1", logi: "#f3d488" };
  /* les lignes au sol, comme dans les couloirs : jaune pour entrer aux urgences, bleue pour en sortir. Deux portes, côte à côte */
  const mur = (b, c) => {
    const x = c % N,
      z = (c / N) | 0,
      t = SERV[b.k].t;
    return x < b.x ? [1, 0] : x >= b.x + t ? [-1, 0] : z < b.z ? [0, 1] : [0, -1];
  };
  const auPied = (E) => [1, 2].every((i) => E.g[E.ile.z1 * N + PONT - i] === 1);
  function lignesSol(E, q) {
    const u = E.bats.find((b) => b.k == "urg");
    if (!u || !u.ok) return;
    const L = versPorte(E, u);
    if (L.length < 2) return;
    const zp = (E.ile.z1 + 1) * P,
      n = mur(u, L.at(-1)),
      pied = auPied(E),
      trait = (A, c) => {
        for (let i = 1; i < A.length; i++) {
          const [a, b] = [A[i - 1], A[i]],
            l = Math.hypot(b[0] - a[0], b[1] - a[1]);
          if (l > 0.01)
            q.bo(
              0.14,
              0.02,
              l + 0.14,
              c,
              (a[0] + b[0]) / 2,
              0.05,
              (a[1] + b[1]) / 2,
              Math.atan2(b[0] - a[0], b[1] - a[1]),
            );
        }
      };
    for (const [s, c, X] of [
      [1, J, TA],
      [-1, CI, TD],
    ]) {
      const A = [];
      if (pied) A.push([CO + X, zp + 0.5], [CO + X, zp - P / 2 + s * 0.62], [CO + s * 0.93, zp - P / 2 + s * 0.62]);
      else A.push([CO + s * 0.93, zp - 0.2]);
      /* un angle de l'allée devient un angle droit de la ligne */
      for (let i = 1; i < L.length; i++) {
        const p = L[i - 1],
          k = L[i],
          dx = Math.sign((k % N) - (p % N)),
          dz = Math.sign(((k / N) | 0) - ((p / N) | 0)),
          g = L[i + 1],
          ex = g ? Math.sign((g % N) - (k % N)) : 0,
          ez = g ? Math.sign(((g / N) | 0) - ((k / N) | 0)) : 0,
          o = 0.93 * s;
        A.push([
          ((k % N) + 0.5) * P - (dz || ez) * o * (dz ? 1 : ez ? 1 : 0),
          (((k / N) | 0) + 0.5) * P + (dx || ex) * o * (dx ? 1 : ex ? 1 : 0),
        ]);
      }
      /* la porte */ const f = A.at(-1),
        k = L.at(-1),
        cx = ((k % N) + 0.5) * P,
        cz = (((k / N) | 0) + 0.5) * P,
        h = P / 2 + 0.3,
        t = n[0] ? [0, s * (L.at(-2) - k == N || L.at(-2) - k == -N ? 1 : 1) * (n[0] * 1)] : [s * -n[1], 0],
        w = [cx + n[0] * h + t[0] * 0.62, cz + n[1] * h + t[1] * 0.62];
      A[A.length - 1] = n[0] ? [f[0], w[1]] : [w[0], f[1]];
      A.push(w);
      trait(A, c);
      /* devant, le grand auvent rouge couvre déjà les deux portes : la couleur se pose sur son bord */ if (n[1] > 0)
        q.bo(1.05, 0.24, 0.06, c, w[0], 1.15, (u.z + 1.5) * P + 2.95 + 1.33);
      else q.bo(n[0] ? 0.8 : 1.05, 0.1, n[0] ? 1.05 : 0.8, c, w[0] - n[0] * 0.3, 1.25, w[1] - n[1] * 0.3);
      q.bo(n[0] ? 0.08 : 0.8, 1.05, n[0] ? 0.8 : 0.08, "#17264f", w[0] + n[0] * 0.04, 0.05, w[1] + n[1] * 0.04).bo(
        n[0] ? 0.05 : 0.6,
        0.9,
        n[0] ? 0.6 : 0.05,
        "#ffe08a",
        w[0],
        0.05,
        w[1],
      );
    }
  }
  function sol(E) {
    const m = mois(E),
      c =
        E.g.map((v) => (v == 1 ? 1 : v < 0 ? 2 : v == 5 ? 3 : v == 6 ? 6 : 0)).join("") +
        m +
        ileC +
        JSON.stringify(E.vr || 0) +
        (E.bats.find((b) => b.k == "urg")?.id || 0);
    if (c == solC) return;
    solC = c;
    const z = MOIS[m];
    let n = 0,
      a = 0,
      h = 0;
    const met = (M, n, x, y, z, a, b, c2) => {
        M4.makeScale(a, b ?? a, c2 ?? a).setPosition(x, y, z);
        M.setMatrixAt(n, M4);
      },
      neige = m == 0 || m == 11;
    let s0 = 0;
    /* cinq essences : rond, élancé, sapin, buisson, bouquet de troncs. Les sapins restent verts en hiver */
    const arbre = (x, y, s, i, q = (hach(i, 17) * 10) | 0) => {
      if (a >= 250 || s0 >= 250) return;
      if (q == 1 || q == 2) {
        met(tronc, a++, x, -0.02, y, s * 0.9, s * 0.6);
        for (const [Y, r, h1] of [
          [0.45, 0.72, 1.1],
          [1.05, 0.55, 0.95],
          [1.6, 0.36, 0.8],
        ]) {
          met(sapin, s0, x, Y * s, y, r * s, h1 * s);
          sapin.setColorAt(s0++, col.set(neige && Y > 0.5 ? "#eef3f7" : Y > 1 ? "#2b7a60" : "#1b6147"));
        }
        return;
      }
      if (q == 3) {
        [
          [0, 0, 0.34],
          [0.4, 0.12, 0.26],
          [-0.32, 0.2, 0.28],
        ].forEach(([X, Z, r], k) => {
          met(houppe, h, x + X * s, 0.2 * s, y + Z * s, r * s);
          houppe.setColorAt(h++, col.set(neige ? BL : z.ar[1][k % z.ar[1].length]));
        });
        return;
      }
      if (q == 4) {
        met(tronc, a++, x, -0.02, y, s * 0.8, s * 0.9);
        met(houppe, h, x, 1.75 * s, y, 0.42 * s, 1.25 * s);
        houppe.setColorAt(h++, col.set(z.nu ? "#7d6d5f" : z.ar[0]));
        return;
      }
      const T1 =
        q == 5
          ? [
              [-0.2, 0.9],
              [0.22, 1.1],
            ]
          : [[0, z.nu ? 1.6 : 1]];
      for (const [X, H] of T1) met(tronc, a++, x + X * s, -0.02, y, s * (q == 5 ? 0.7 : 1), s * H);
      const F = z.nu
        ? [
            [0, 1.7, 0, 0.5],
            [0.24, 2.05, 0.12, 0.3],
            [-0.2, 2.1, 0.1, 0.26],
          ]
        : q == 5
          ? [
              [-0.35, 1.3, 0, 0.52],
              [0.38, 1.55, 0.1, 0.58],
            ]
          : [
              [0, 1.45, 0, 0.72],
              [0.36, 1.8, 0.2, 0.5],
              [-0.28, 1.95, 0.14, 0.42],
            ];
      F.forEach(([X, Y, Z, r], k) => {
        met(houppe, h, x + X * s, Y * s, y + Z * s, r * s);
        houppe.setColorAt(
          h++,
          col.set(z.nu ? (k ? "#8f7f70" : "#7d6d5f") : k ? z.ar[1][(i + k) % z.ar[1].length] : z.ar[0]),
        );
      });
    };
    vide(gVert);
    const vq = new Lot();
    let lp = 0;
    for (let y = E.ile.z0; y <= E.ile.z1; y++)
      for (let x = E.ile.x0; x <= E.ile.x1; x++) {
        const i = y * N + x,
          v = E.g[i];
        if (v == 1) {
          M4.makeTranslation((x + 0.5) * P, 0.0, (y + 0.5) * P);
          allees.setMatrixAt(n, M4);
          {
            const k = E.vr?.[i];
            allees.setColorAt(n, col.set(k ? TEINTE[k] : "#ffffff"));
            if (k == "amb" && (x + y) % 2)
              vq.bo(0.24, 0.02, 0.9, BL, (x + 0.5) * P, 0.05, (y + 0.5) * P).bo(
                0.9,
                0.02,
                0.24,
                BL,
                (x + 0.5) * P,
                0.05,
                (y + 0.5) * P,
              );
          }
          M4.makeTranslation((x + 0.5) * P, 0.036, (y + 0.5) * P);
          joint.setMatrixAt(n++, M4);
        } else if (v == 0) {
          const bord = x == E.ile.x0 || x == E.ile.x1 || y == E.ile.z0 || y == E.ile.z1,
            r = hach(x, y);
          if (r < (bord ? 0.5 : 0.1))
            arbre((x + 0.3 + hach(x, y, 2) * 0.4) * P, (y + 0.3 + hach(x, y, 3) * 0.4) * P, 0.75 + r * 0.8, i);
        }
        /* l'herbe a ses taches, ses fleurs, et les allées leurs lampadaires */
        if (v == 0) {
          const r = hach(x, y, 5),
            X = (x + 0.5) * P,
            Y = (y + 0.5) * P;
          if (r < 0.3)
            vq.geo(
              new T.CylinderGeometry(0.7 + r * 2, 0.7 + r * 2, 0.03, 9),
              col
                .set(z.so)
                .multiplyScalar(r < 0.15 ? 0.93 : 1.05)
                .getStyle(),
              X + r,
              0.012,
              Y - r,
            );
          else if (r > 0.93 && !z.nu && !neige)
            rep(6, (k) =>
              vq.bl(
                0.1,
                [R, J, RO, BL, VI][(i + k) % 5],
                X + Math.cos(k * 2.4) * 0.5,
                0.12,
                Y + Math.sin(k * 2.4) * 0.5,
                6,
              ),
            );
          if (lp < 34 && (x + y * 2) % 4 == 0) {
            const s = [
              [1, 0],
              [-1, 0],
              [0, 1],
              [0, -1],
            ].find(([dx, dy]) => E.g[(y + dy) * N + x + dx] == 1 && x + dx >= 0 && x + dx < N);
            if (s) {
              lp++;
              const lx = X + s[0] * 0.92,
                lz = Y + s[1] * 0.92;
              vq.cy(0.05, 1.9, FE, lx, 0, lz, 0.04, 6)
                .bo(0.34, 0.1, 0.34, FE, lx, 1.98, lz)
                .bl(0.15, "#fff1c4", lx, 1.88, lz, 8, 1);
            }
          }
        }
      }
    lignesSol(E, vq);
    vq.fin(gVert);
    if (allees.instanceColor) allees.instanceColor.needsUpdate = true;
    sapin.count = s0;
    sapin.instanceMatrix.needsUpdate = true;
    if (sapin.instanceColor) sapin.instanceColor.needsUpdate = true;
    allees.count = joint.count = n;
    tronc.count = a;
    houppe.count = h;
    for (const q of [allees, joint, tronc, houppe]) {
      q.instanceMatrix.needsUpdate = true;
    }
    if (houppe.instanceColor) houppe.instanceColor.needsUpdate = true;
    if (m != m0) {
      m0 = m;
      cJ.ciel.set(z.ci);
      cJ.mer.set(z.me);
      mSol.color.set(z.so);
      mTr.color.set(z.tr);
      meteo(m);
      nvD = -1;
    }
    vide(gMois);
    let k = 0;
    for (const [dx, dz] of [
      [-4, -1],
      [4, -2],
    ]) {
      const x = PONT + dx,
        y = E.ile.z1 + dz + 1;
      if (E.g[y * N + x] === 0) {
        const g = groupe((x + 0.5) * P, 0.02, (y + 0.5) * P, gMois),
          q = new Lot();
        g.scale.setScalar(0.8);
        g.rotation.y = k++ * 1.2;
        OBM[m](q);
        q.fin(g);
      }
    }
    ombres();
  }

  /* ---------- les bâtiments : une fenêtre par lit */
  const bVit = new T.BoxGeometry(0.72, 0.62, 0.05),
    mVit = vitre(new T.MeshBasicMaterial({ color: BL })),
    VIT = {
      o: new T.Color("#ffc93c"),
      l: new T.Color("#ffffff"),
      x: new T.Color("#3b4252"),
      d: new T.Color("#7d93ad"),
    },
    BAT = new Map(),
    CIB = [];
  const ZP = 1.2;
  const mCache = new T.MeshBasicMaterial({ visible: false });
  function coque(b, o, m) {
    const D = SERV[b.k],
      w = D.t * P - 0.7,
      h = w / 2,
      ne = m == 0 || m == 11,
      c = D.c,
      f = new Lot(),
      mu = new Lot();
    vide(o.g);
    o.vit = null;
    o.pres = null;
    o.grue = null;
    if (b.k == "arb") {
      dessineJ(f, MODJ(b), m, MOIS[m]);
      f.fin(o.g);
      o.g.rotation.y = ((b.rot || 0) * Math.PI) / 2;
      return;
    }
    f.bo(D.t * P - 0.1, 0.07, D.t * P - 0.1, "#e9e6dd", 0, -0.01, 0);
    const chant = (H0, F, av) => {
      const H = 0.4 + F * av;
      if (!H0) {
        rep(Math.ceil(F * av) || 1, (e) => {
          rep(3, (a) =>
            rep(3, (q) => f.bo(0.24, 0.95, 0.24, "#8d8b85", (a - 1) * (w * 0.42), 0.06 + e, (q - 1) * (w * 0.42))),
          );
          if (e < F * av - 0.2) f.bo(w - 0.1, 0.12, w - 0.1, "#c9c7bf", 0, 0.95 + e, 0);
        });
        f.bo(w, 0.1, w, "#a5a39b", 0, 0.05, 0);
      } else {
        const p = Math.max(0.2, F * av);
        rep(3, (a) => rep(3, (q) => f.bo(0.24, p, 0.24, "#8d8b85", (a - 1) * (w * 0.42), H0, (q - 1) * (w * 0.42))));
        f.bo(w - 0.2, 0.12, w - 0.2, "#c9c7bf", 0, H0 + p, 0);
      }
      rep(D.t * 2 + 1, (k) => f.bo(0.07, H0 + H + 1, 0.07, J, -h + (k * w) / (D.t * 2), 0.05, h + 0.28));
      rep(Math.ceil((H0 + H) / 1.4), (k) => f.bo(w, 0.05, 0.45, "#c98d63", 0, 0.8 + k * 1.4, h + 0.3));
    };
    const av = o.av;
    if (!b.ok) {
      chant(0, etages(b.k, 1), av);
      f.fin(o.g);
      o.grue = grue(etages(b.k, 1) + 3);
      o.grue.position.set(h - 0.1, 0, -h + 0.1);
      o.g.add(o.grue);
      return;
    }
    const et = etages(b.k, b.niv),
      H = et + 0.95,
      nf = D.t == 3 ? 6 : 4,
      y = H + 0.1,
      st = style(b),
      ret = st.retrait && D.t == 3 && et >= 3;
    o.H = H;
    /* le dernier niveau peut être en retrait, avec une terrasse */
    const RZ0 = [],
      haut = (e) => (ret && e == et - 1 ? [w - 1.1, h - 0.55] : [w, h]),
      pose = (k, e, i) => {
        const [L, d0] = haut(e),
          ry = (k * Math.PI) / 2,
          co = Math.cos(ry),
          si = Math.sin(ry),
          pas = (L - 0.5) / nf,
          a = -L / 2 + 0.25 + pas * (i + 0.5);
        return (da, d) => {
          const A = a + da * pas,
            G = d0 + d;
          return [A * co + G * si, -A * si + G * co, ry, L / w];
        };
      };
    const usé = o.use,
      mur = usé ? col.set(st.mur).multiplyScalar(0.8).getStyle() : st.mur;
    if (ret) {
      mu.bo(w, H - 0.98, w, mur, 0, 0.02, 0).bo(w - 1.1, 1, w - 1.1, mur, 0, H - 0.98, 0);
      f.bo(w + 0.06, 0.06, w + 0.06, "#c9b28f", 0, H - 0.97, 0);
      rep(10, (i) => {
        const a = -h + 0.4 + (i * (w - 0.8)) / 9;
        f.bl(0.17, [V, V2][i % 2], a, H - 0.78, h - 0.25, 6).bl(0.17, [V2, V][i % 2], h - 0.25, H - 0.78, a, 6);
      });
    } else mu.bo(w, H, w, mur, 0, 0.02, 0);
    mu.fin(o.g, 1, st.mur == "#c98468" || b.k == "rh" ? mBrique : mPanneau);
    rep(4, (k) => {
      const ry = (k * Math.PI) / 2,
        co = Math.cos(ry),
        si = Math.sin(ry);
      if (k)
        rep(D.t + 1, (i) => {
          const a = -w / 2 + 0.8 + (i * (w - 1.6)) / D.t,
            d = h + 0.01;
          f.bo(1, 0.6, 0.04, "#8d8b85", a * co + d * si, 0.12, -a * si + d * co, ry).bo(
            1.06,
            0.05,
            0.14,
            CR,
            a * co + (d + 0.04) * si,
            0.08,
            -a * si + (d + 0.04) * co,
            ry,
          );
          RZ0.push([a * co + (d + 0.02) * si, 0.42, -a * si + (d + 0.02) * co, ry]);
        });
      rep(et, (e) =>
        rep(nf, (i) => {
          const [X, Z, , l] = pose(k, e, i)(0, 0.005);
          f.bo(0.84 * l, 0.76, 0.03, "#8d8b85", X, 0.94 + e, Z, ry);
        }),
      );
    });
    if (usé)
      rep(9, (i) => {
        const k = i % 4,
          ry = (k * Math.PI) / 2,
          a = -h + 0.5 + hach(b.id, i) * (w - 1);
        f.bo(
          0.12,
          0.8 + hach(i, b.id) * 1.1,
          0.02,
          "#77756e",
          a * Math.cos(ry) + (h + 0.02) * Math.sin(ry),
          0.6 + hach(i, 3) * (H - 2),
          -a * Math.sin(ry) + (h + 0.02) * Math.cos(ry),
          ry,
        );
      });
    facade(f, b, st, { et, nf, w, h, c, pose, haut });
    f.bo(D.t, 0.72, 0.08, "#17264f", 0, 0.05, h)
      .bo(D.t * 0.42, 0.64, 0.05, "#ffe08a", -D.t * 0.22, 0.05, h + 0.05, 0, 1)
      .bo(D.t * 0.42, 0.64, 0.05, "#ffe08a", D.t * 0.22, 0.05, h + 0.05, 0, 1);
    if (b.k != "urg" && b.k != "ifsi") f.bo(D.t * 1.15, 0.1, 0.95, c, 0, 0.8, h + 0.42);
    entree(f, b, h, D, c);
    const [wt, ht] = haut(et - 1),
      gable = b.k == "rh",
      atelier = b.k == "log";
    if (!gable && !atelier)
      for (const [a, d, p, q] of [
        [0, -ht, wt + 0.2, 0.2],
        [0, ht, wt + 0.2, 0.2],
        [-ht, 0, 0.2, wt + 0.2],
        [ht, 0, 0.2, wt + 0.2],
      ])
        f.bo(p, 0.28, q, CR, a, H, d);
    o.toit = new T.Mesh(
      gable ? pignon(w + 0.5, 1.7, w + 0.4) : atelier ? sheds(w, 1.05, w) : new T.BoxGeometry(wt - 0.3, 0.08, wt - 0.3),
      o.mT,
    );
    o.toit.position.y = gable || atelier ? H : H + 0.05;
    o.toit.receiveShadow = o.toit.castShadow = true;
    o.g.add(o.toit);
    if (ne && !gable && !atelier) f.bo(wt - 0.4, 0.05, wt * 0.3, BL, 0, y - 0.01, -wt * 0.3);
    if (b.ch) {
      chant(H, 1.6, av);
      o.grue = grue(H + 4);
      o.grue.position.set(h + 0.3, 0, -h - 0.1);
      o.g.add(o.grue);
    } else {
      if (gable) f.bo(0.5, 1.6, 0.5, "#b5532f", 0.9, H + 0.5, -0.8).bo(0.62, 0.12, 0.62, CR, 0.9, H + 2.1, -0.8);
      else if (atelier) rep(3, (i) => f.bo(0.7, 0.6, 0.7, [MA, "#c98d63", J][i], -1.2 + i * 1.1, 0, h + 0.45));
      else if (b.k == "dim") rep(4, (i) => f.bo(2.4, 0.32, 1.7, [B, BL, J, R][i], 0, y + i * 0.34, 0, i * 0.13));
      else SIG[SI[b.k]]?.(f, y + 0.05, H);
      if (!gable && !atelier) {
        const tw = new Lot();
        tour(tw, st, h, H, c);
        tw.a.length && tw.fin(o.g, 1, st.mur == "#c98468" ? mBrique : mPanneau);
      }
      if (D.t == 3) {
        clim(f, -ht + 1.1, y, -ht + 1);
        surToit(f, b, ht, y, b.st ?? b.id, m);
        if (b.k == "med") f.cy(0.05, 1.8, "#55554f", 0.4, y, -ht + 0.7).bl(0.11, R, 0.4, y + 1.8, -ht + 0.7, 8, 1);
      }
    }
    if (m == 11)
      rep(4, (k) => {
        const ry = (k * Math.PI) / 2;
        rep(D.t * 3, (i) => {
          const a = -h + 0.3 + (i * (w - 0.6)) / (D.t * 3 - 1);
          f.bl(
            0.09,
            [J, R, BL, V2][(i + k) % 4],
            a * Math.cos(ry) + (h + 0.12) * Math.sin(ry),
            (ret ? H - 1 : H) - 0.05,
            -a * Math.sin(ry) + (h + 0.12) * Math.cos(ry),
            6,
            1,
          );
        });
      });
    f.fin(o.g);
    {
      const q = new Lot();
      facadePres(q, b, { et, nf, w, h, pose });
      parvis(q, b, h, D.t);
      if (!gable && !atelier) toitPres(q, b, ht, y, D.t);
      o.pres = q.fin(o.g, 0);
      o.pres.visible = C.zoom > ZP;
    }
    {
      const l = Math.min(3.6, D.nom.length * 0.27 + 0.7),
        e = (l * 96) / 512,
        Y = gable || atelier ? H - 0.02 : H + 0.28;
      for (const s of [0, 1]) {
        const p = plaque(D.nom, c, l),
          g = groupe(0, 0, 0, o.g);
        p.position.set(0, Y + e / 2, (gable ? h : ht) + 0.13);
        const dos = new T.Mesh(new T.BoxGeometry(l, e, 0.05), (o.mE ??= new T.MeshLambertMaterial({ color: FE })));
        dos.position.set(0, Y + e / 2, (gable ? h : ht) + 0.1);
        g.add(p, dos);
        g.rotation.y = (s * Math.PI) / 2;
      }
    }
    const v = new T.InstancedMesh(bVit.clone(), mVit, et * nf * 4 + RZ0.length);
    v.geometry.setAttribute(
      "aP",
      new v.instanceMatrix.constructor(
        Float32Array.from(
          { length: et * nf * 4 + RZ0.length },
          (_, i) => (i < et * nf * 4 ? (PIECE[b.k] ?? 0) : 2) + 0.02 + 0.95 * hach(b.id * 3 + i, i % 7),
        ),
        1,
      ),
    );
    v.frustumCulled = false;
    let i = 0;
    rep(4, (k) =>
      rep(et, (e) =>
        rep(nf, (j) => {
          const [X, Z, ry, l] = pose(k, e, j)(0, 0.04);
          M4.compose(VA.set(X, 1.32 + e, Z), QA.setFromAxisAngle(HAUT, ry), SA.set(l, 1, 1));
          v.setMatrixAt(i, M4);
          v.setColorAt(i++, VIT.d);
        }),
      ),
    );
    /* le rez-de-chaussée : accueil, bureaux */ for (const [X, Y, Z, ry] of RZ0) {
      M4.compose(VA.set(X, Y, Z), QA.setFromAxisAngle(HAUT, ry), SA.set(1.22, 0.8, 1));
      v.setMatrixAt(i, M4);
      v.setColorAt(i++, VIT.d);
    }
    v.userData = { et, nf, n: et * nf * 2, rz: RZ0.length };
    o.vit = v;
    o.g.add(v);
    o.fen = "";
  }
  /* même numéro de lit sur deux façades opposées : de partout on les voit tous */
  function fenetres(E, b, o) {
    const v = o.vit;
    if (!v) return;
    const n = baties(b),
      pl = places(E, b),
      c = [n, pl, b.occ, nv > 0.5].join();
    if (c == o.fen) return;
    o.fen = c;
    const { et, nf } = v.userData;
    let i = 0;
    rep(4, (k) =>
      rep(et, (e) =>
        rep(nf, (j) => {
          const q = e * nf * 2 + (k % 2) * nf + j,
            s = !n ? "d" : q >= n ? "d" : q < b.occ ? "o" : q < pl ? "l" : "x";
          col.copy(VIT[s]);
          if (s == "d" && nv > 0.5) col.set("#26345c");
          else if (s == "x" && nv > 0.5) col.set("#161d2e");
          else if (s == "l" && nv > 0.5) col.set("#a9c1ea");
          v.setColorAt(i++, col);
        }),
      ),
    );
    rep(v.userData.rz, () => v.setColorAt(i++, col.set(nv > 0.5 ? "#8296bd" : "#b9d2e6")));
    v.instanceColor.needsUpdate = true;
  }
  /* un bâtiment qui déménage se voit deux fois : il travaille à sa place, et son chantier monte ailleurs */
  const avecArrivees = (E) =>
    E.bats.some((b) => b.dep)
      ? [
          ...E.bats,
          ...E.bats
            .filter((b) => b.dep)
            .map((b) => ({ ...b, ...b.dep, id: "d" + b.id, vrai: b.id, ok: 0, ch: { ...b.dep, niv: b.niv } })),
        ]
      : E.bats;
  function batiments(E, vue) {
    const m = mois(E),
      vus = new Set();
    for (const b of avecArrivees(E)) {
      vus.add(b.id);
      let o = BAT.get(b.id);
      const t = SERV[b.k].t;
      /* le même numéro, ailleurs ou d'une autre sorte : une autre partie vient de s'ouvrir */ if (
        o &&
        (o.x != b.x || o.y != b.z || o.k != b.k)
      ) {
        vide(o.g);
        S.remove(o.g, o.ci);
        CIB.splice(CIB.indexOf(o.ci), 1);
        BAT.delete(b.id);
        o = null;
      }
      if (!o) {
        o = {
          g: groupe((b.x + t / 2) * P, 0.04, (b.z + t / 2) * P, S),
          mT: matiere(new T.MeshLambertMaterial({ color: SERV[b.k].c }), "toit"),
          H: 2,
          c: "",
          x: b.x,
          y: b.z,
          k: b.k,
          ci: new T.Mesh(new T.BoxGeometry(t * P - 0.4, 1, t * P - 0.4), mCache),
          nait: der,
        };
        o.ci.userData.b = b.vrai ?? b.id;
        S.add(o.ci);
        CIB.push(o.ci);
        BAT.set(b.id, o);
      }
      o.av = b.ch ? Math.max(0.05, Math.floor(((E.t - b.ch.d) / (b.ch.f - b.ch.d)) * 8) / 8) : 1;
      const c = [
        b.niv,
        b.ok,
        b.ch ? o.av : "",
        b.k == "arb" ? m + MODJ(b) + (b.rot || 0) : m == 11 ? 2 : m ? 0 : 1,
        b.st,
        (o.use = (E.et ?? 100) < 62 && b.ok ? 1 : 0),
      ].join();
      if (c != o.c) {
        const av = o.c;
        o.c = c;
        coque(b, o, m);
        if (av && b.ok && !b.ch) o.fete = der;
        ombres();
        o.H = b.ok ? o.H : etages(b.k, 1) * o.av + 1;
        const h = (b.k == "arb" ? 1.5 : o.H) + 0.8;
        o.ci.scale.y = h;
        o.ci.position.set((b.x + t / 2) * P, h / 2, (b.z + t / 2) * P);
      }
      if (b.ok) fenetres(E, b, o);
      o.mT.color.set(vue?.(b) || SERV[b.k].c);
    }
    for (const [id, o] of BAT)
      if (!vus.has(id)) {
        vide(o.g);
        S.remove(o.g, o.ci);
        CIB.splice(CIB.indexOf(o.ci), 1);
        BAT.delete(id);
        ombres();
      }
  }

  /* ---------- les gens : corps, tête, cheveux et accessoires, chacun à sa couleur */
  const NP = 700,
    lotG = (f) => {
      const q = new Lot();
      f(q);
      return T.mergeGeometries(q.a);
    };
  const corps = lotG((q) =>
      q
        .cy(0.235, 0.46, BL, 0, 0.3, 0, 0.165, 12)
        .cy(0.24, 0.05, "#8d8d8d", 0, 0.3, 0, 0.24, 12)
        .bo(0.085, 0.34, 0.12, BL, -0.25, 0.38, 0, 0.0)
        .bo(0.085, 0.34, 0.12, BL, 0.25, 0.38, 0)
        .bo(0.02, 0.3, 0.02, "#b9b9b9", 0, 0.42, 0.2),
    ),
    robe = lotG((q) =>
      q
        .cy(0.32, 0.6, BL, 0, 0.16, 0, 0.15, 12)
        .cy(0.325, 0.05, "#c4c4c4", 0, 0.16, 0, 0.32, 12)
        .bo(0.08, 0.34, 0.11, BL, -0.24, 0.36, 0)
        .bo(0.08, 0.34, 0.11, BL, 0.24, 0.36, 0),
    );
  const tete = lotG((q) => {
      q.bl(0.19, BL, 0, 0.95, 0, 12)
        .cy(0.07, 0.1, "#e6e6e6", 0, 0.74, 0, 0.07, 8)
        .bl(0.035, "#dcdcdc", 0, 0.93, 0.19, 6);
      for (const s of [-0.07, 0.07]) q.bl(0.022, "#2a2320", s, 0.98, 0.175, 5);
      for (const s of [-0.25, 0.25]) q.bl(0.055, BL, s, 0.36, 0.01, 6);
    }),
    jambe = lotG((q) => q.bo(0.12, 0.28, 0.14, "#4b5264", 0, -0.27, 0).bo(0.13, 0.07, 0.21, "#2b2b2b", 0, -0.3, 0.03)),
    chC = lotG((q) => q.geo(new T.SphereGeometry(0.205, 8, 5, 0, 6.3, 0, 1.45), BL, 0, 0.97, -0.015)),
    chL = lotG((q) =>
      q
        .geo(new T.SphereGeometry(0.21, 8, 5, 0, 6.3, 0, 1.5), BL, 0, 0.97, -0.02)
        .bo(0.34, 0.34, 0.12, BL, 0, 0.68, -0.13),
    );
  const canne = lotG((q) => q.bo(0.04, 0.62, 0.04, MA, 0.34, 0, 0.12).bo(0.04, 0.04, 0.16, MA, 0.34, 0.6, 0.08)),
    parap = lotG((q) => q.cy(0.03, 0.75, FE, 0.2, 0.7, 0.05, 0.03, 5).cy(0.62, 0.28, BL, 0.2, 1.4, 0.05, 0.02, 8));
  const lit3 = lotG((q) => {
    q.bo(0.5, 0.09, 1.2, "#9c9b95", 0, 0.42, 0)
      .bo(0.48, 0.12, 1.15, BL, 0, 0.51, 0)
      .bo(0.5, 0.13, 0.68, CI, 0, 0.6, 0.2)
      .bl(0.16, PEAU[1], 0, 0.72, -0.4, 8);
    for (const a of [-0.2, 0.2]) for (const b of [-0.45, 0.45]) q.bo(0.06, 0.42, 0.06, "#55554f", a, 0, b);
  });
  const inst = (g, n) => {
      const m = new T.InstancedMesh(g, mat, n);
      m.frustumCulled = false;
      m.setColorAt(0, col.set(BL));
      m.count = 0;
      S.add(m);
      return m;
    },
    FO = {
      b: inst(corps, NP),
      r: inst(robe, NP),
      t: inst(tete, NP),
      c: inst(chC, NP),
      l: inst(chL, NP),
      j: inst(jambe, NP * 2),
      k: inst(canne, 200),
      p: inst(parap, 400),
      q: inst(
        lotG((q) => {
          q.cy(0.02, 0.3, V, 0.28, 0.55, 0.2, 0.09, 6);
          rep(5, (i) => q.bl(0.075, BL, 0.28 + Math.cos(i * 1.26) * 0.09, 0.88, 0.2 + Math.sin(i * 1.26) * 0.09, 5));
        }),
        60,
      ),
      dc: inst(
        lotG((q) => q.bo(0.5, 0.13, 0.74, BL, 0, 0.02, 0.18).bo(0.3, 0.1, 0.5, BL, 0, 0.12, 0.1)),
        40,
      ),
      dt: inst(
        lotG((q) => q.bl(0.15, BL, 0, 0.13, -0.38, 8)),
        40,
      ),
      dh: inst(
        lotG((q) => q.geo(new T.SphereGeometry(0.165, 8, 5, 0, 6.3, 0, 1.5), BL, 0, 0.13, -0.4, 0, -1.2)),
        40,
      ),
      dm: inst(
        lotG((q) => q.geo(new T.ConeGeometry(0.16, 0.34, 4), BL, 0, 0, 0, 0, 3.14)),
        40,
      ),
    },
    cF = {},
    imL = new T.InstancedMesh(lit3, mat, 300);
  imL.frustumCulled = false;
  S.add(imL);
  /* le chariot de la logistique, et le robot qui passe dessous */
  const roues = (q) => {
      for (const a of [-0.28, 0.28]) for (const b of [-0.4, 0.4]) q.bl(0.1, FE, a, 0.1, b, 6);
      return q.bo(0.62, 0.05, 0.05, "#9c9b95", 0, 0.98, -0.56);
    },
    chariotG = (f) => {
      const m = new T.InstancedMesh(
        lotG((q) => f(roues(q))),
        mat,
        60,
      );
      m.frustumCulled = false;
      m.count = 0;
      m.castShadow = true;
      S.add(m);
      return m;
    },
    /* une silhouette par circuit, pour les reconnaître sans les toucher */
    CHA = {
      /* l'armoire à plateaux : deux portes, des grilles d'aération */
      rep: chariotG((q) => {
        q.bo(0.74, 1.12, 1.02, BL, 0, 0.2, 0).bo(0.78, 0.07, 1.06, "#e9e8e4", 0, 1.32, 0);
        for (const k of [-1, 1]) {
          q.bo(0.02, 1, 0.03, FE, k * 0.38, 0.26, 0);
          for (const h of [0.95, 1.05, 1.15]) q.bo(0.02, 0.03, 0.3, FE, k * 0.38, h, 0.26);
          q.bo(0.04, 0.2, 0.04, "#e9e8e4", k * 0.39, 0.62, -0.08);
        }
      }),
      /* le chariot de soins : des tiroirs, un plateau, une boîte à aiguilles */
      med: chariotG((q) => {
        q.bo(0.6, 0.72, 0.8, "#f4f3ee", 0, 0.2, 0);
        for (let i = 0; i < 4; i++)
          q.bo(0.52, 0.13, 0.04, BL, 0, 0.25 + i * 0.17, 0.41).bo(0.2, 0.03, 0.05, FE, 0, 0.3 + i * 0.17, 0.43);
        q.bo(0.66, 0.05, 0.86, "#d9dcdf", 0, 0.92, 0)
          .bo(0.16, 0.2, 0.16, J, 0.2, 0.97, 0.22)
          .bo(0.22, 0.12, 0.22, BL, -0.12, 0.97, -0.05);
      }),
      /* la cage à linge : des barreaux et des piles pliées */
      lin: chariotG((q) => {
        q.bo(0.74, 0.06, 1.06, "#9c9b95", 0, 0.2, 0);
        for (const a of [-0.35, 0.35])
          for (const b of [-0.5, -0.17, 0.17, 0.5]) q.bo(0.035, 1.05, 0.035, "#b9bdc2", a, 0.24, b);
        for (let i = 0; i < 3; i++)
          for (const b of [-0.24, 0.24]) q.bo(0.58, 0.24, 0.4, i % 2 ? "#eef4fa" : BL, 0, 0.28 + i * 0.3, b);
        q.bo(0.72, 0.04, 0.04, "#b9bdc2", 0, 1.28, 0.5).bo(0.72, 0.04, 0.04, "#b9bdc2", 0, 1.28, -0.5);
      }),
      /* le bac à déchets : un couvercle incliné, deux sacs qui dépassent */
      dec: chariotG((q) => {
        q.bo(0.68, 0.7, 0.96, BL, 0, 0.2, 0)
          .geo(new T.BoxGeometry(0.74, 0.06, 1.04), FE, 0, 0.98, 0, 0, 0.12)
          .bl(0.17, J, 0.1, 1.06, 0.2, 7)
          .bl(0.14, J, -0.14, 1.05, 0.05, 7)
          .bo(0.3, 0.2, 0.02, J, 0, 0.45, 0.49);
      }),
    },
    /* les sacs qui s'entassent devant un service quand le ramassage prend du retard : blancs pour le linge, jaunes pour les déchets à risque */
    SACS = new T.InstancedMesh(
      lotG((q) =>
        q
          .geo(new T.SphereGeometry(0.19, 7, 5).scale(1.15, 0.8, 1), BL, 0, 0.13, 0)
          .geo(new T.ConeGeometry(0.07, 0.14, 5).rotateX(Math.PI), BL, 0, 0.33, 0),
      ),
      mat,
      260,
    ),
    TOR = new T.InstancedMesh(
      lotG((q) =>
        q.bo(0.8, 0.2, 1.25, OR, 0, 0.04, 0).bl(0.09, BL, -0.22, 0.16, 0.62, 6).bl(0.09, BL, 0.22, 0.16, 0.62, 6),
      ),
      mat,
      60,
    );
  const LCHA = Object.values(CHA);
  for (const o of [SACS, TOR]) {
    o.frustumCulled = false;
    o.count = 0;
    S.add(o);
  }
  let nC = { rep: 0, med: 0, lin: 0, dec: 0 },
    nT = 0,
    cache = 0; /* sous les rubans, les passants s'effacent : seuls restent les flux */
  const OMB = new T.InstancedMesh(
    new T.CircleGeometry(0.3, 10).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({ color: "#1a2233", transparent: true, opacity: 0.2, depthWrite: false }),
    NP + 300,
  );
  OMB.frustumCulled = false;
  S.add(OMB);
  let nL = 0,
    nO = 0,
    pluie = 0;
  const pousse = (k, c) => {
    const m = FO[k],
      n = cF[k] ?? 0;
    if (n >= m.instanceMatrix.count) return;
    m.setMatrixAt(n, M4);
    m.setColorAt(n, col.set(c));
    cF[k] = n + 1;
  };
  const QB = new T.Quaternion(),
    AXEX = new T.Vector3(1, 0, 0);
  const SOIN = { h: 1, t: PEAU[1], c: "#3a2418", v: BL };
  /* a : l'allure. s : le pas. g : la taille */
  const qui = (x, z, r, a, s = 0, g = GT, dort, bq) => {
    if (nO >= NP || (cache && z < cache)) return;
    const e = g * a.h;
    M4.compose(VA.set(x, 0.05 + s, z), QA.setFromAxisAngle(HAUT, r), SA.set(e, e, e));
    pousse(a.robe ? "r" : "b", a.v);
    pousse("t", a.t);
    if (C.zoom > 1.1) {
      const an = dort ? 0 : Math.min(0.75, Math.abs(s) * 13),
        cr = Math.cos(r),
        sr = Math.sin(r);
      for (const k of [-1, 1]) {
        QB.setFromAxisAngle(AXEX, k * an);
        QA.setFromAxisAngle(HAUT, r).multiply(QB);
        M4.compose(VA.set(x + cr * 0.09 * k * e, 0.05 + s + 0.31 * e, z - sr * 0.09 * k * e), QA, SA.set(e, e, e));
        pousse("j", a.robe ? "#e8d5c4" : BL);
      }
      M4.compose(VA.set(x, 0.05 + s, z), QA.setFromAxisAngle(HAUT, r), SA);
    }
    pousse(a.long ? "l" : "c", a.c);
    if (a.canne) pousse("k", BL);
    if (bq) pousse("q", [R, J, RO, BL][a.v.charCodeAt(2) % 4]);
    if (pluie && !dort && a.l > 0.35) pousse("p", a.v == BL ? B : a.v);
    M4.makeScale(e, 1, e).setPosition(x + 0.07, 0.062, z + 0.07);
    OMB.setMatrixAt(nO++, M4);
  };
  const porteur = (x, z, r, t, id = 0) => {
    if (nL >= 300 || (cache && z < cache)) return;
    M4.compose(VA.set(x, 0.05, z), QA.setFromAxisAngle(HAUT, r), SA.set(GT, GT, GT));
    imL.setMatrixAt(nL++, M4);
    qui(
      x - Math.sin(r) * 0.86,
      z - Math.cos(r) * 0.86,
      r,
      { ...allure(id * 3 + 1), v: id % 2 ? BL : "#8fd0c4", canne: 0 },
      Math.abs(Math.sin(t * 6)) * 0.05,
    );
  };
  /* chacun marche à son pas, quelle que soit la vitesse du temps : l'image suit le trajet réel, avec du retard s'il le faut */
  /* un objet posé à un endroit, tourné : les patients couchés de l'intérieur */
  const poseEn = (k, c, x, y, z, r) => {
    M4.compose(VA.set(x, y, z), QA.setFromAxisAngle(HAUT, r), SA.set(1, 1, 1));
    pousse(k, c);
  };
  const INT = interieur(S, {
    pousse: poseEn,
    qui: (x, z, r, a, s, g = 1.25, ...q) => qui(x, z, r, a, s, g, ...q),
    M4,
    mat,
  });
  /* la marche suit la vitesse du jeu, sans aller jusqu'au flou ; pendant la tempête, le pont est vide */
  /* tous ceux que l'on peut cliquer à cette image : [x, z, ce que c'est] */
  let CLIC = [];
  const EC = foule(),
    clic = (x, z, q) => {
      CLIC.push([x, z, q]);
    };
  const PM = new Map(),
    PAS = 4.4,
    ALLURE = (v) => (v > 4 ? 4.5 : v > 2 ? 2.4 : 1);
  let ferme = 0,
    pas = 1;
  let suivi = 0;
  /* les deux voies du pont : personne ne double, chacun garde ses distances */
  const VL = [[], []],
    GAP = 3.7;
  const avance = (L, m, s, d) => {
    for (const o of L)
      if (o != m) {
        const e = (o.z - m.z) * s;
        if (e > 0 || (e == 0 && L.indexOf(o) < L.indexOf(m))) d = Math.min(d, Math.max(0, e - GAP));
      }
    return d;
  };
  /* les ambulances qui amènent quelqu'un. e : 0 à l'aller, 1 au déchargement, 2 au retour. Une par patient, et jamais plus de trois à l'aller */
  const VEH = [],
    MAXV = 3;
  /* personne ne double : on s'arrête derrière celle qui précède, dans le même sens */
  const derriere = (v, d) => {
    const s = Math.sin(v.v),
      c = Math.cos(v.v);
    for (const o of VEH) {
      if (o == v || (o.e == 2) != (v.e == 2)) continue;
      const x = o.x - v.x,
        z = o.z - v.z,
        f = x * s + z * c,
        l = Math.abs(x * c - z * s);
      if (l < 0.7 && (f > 0 || (f == 0 && VEH.indexOf(o) < VEH.indexOf(v)))) d = Math.min(d, Math.max(0, f - GAPA));
    }
    return d;
  };
  const lance = (E, id, zp) => {
    const R = routeAmb(E);
    if (!R) return 0;
    const b = R.b2 && A2 ? 1 : 0,
      ax = b ? A2.X + VOIEA : CO + AE,
      L = VEH.filter((v) => v.e < 2 && v.b == b),
      C = R.L,
      f = b
        ? viens(A2)
        : [
            [CO + 5.4, ZRUE - 0.8],
            [CO + 3.9, ZRUE - 1.7],
            [CO + 2.9, ZRUE - 3.4],
            [ax, ZRUE - 5.6],
            [ax, zp + 1.2],
          ];
    if (!b && C[0] % N == PONT) f.push([CO + LAL, zp + 0.7]);
    C.forEach((c, i) => f.push(virage(i ? C[i - 1] : c + (b && A2.e ? 1 : N), c, C[i + 1])));
    VEH.push({
      id,
      b,
      x: b ? ax : Math.max(CO + 17, ...L.map((o) => o.x + GAPA)),
      z: b ? Math.max(zp + 24, ...L.map((o) => o.z + GAPA)) : ZRUE - 0.8,
      r: b ? Math.PI : -Math.PI / 2,
      v: b ? Math.PI : -Math.PI / 2,
      e: 0,
      w: 0.8,
      f,
      tr: C,
      fin: id ? 0 : 1,
    });
    return 1;
  };
  function ambulances(E, d, t, zp) {
    const P0 = new Map();
    for (const p of E.pats) P0.set(p.id, p);
    for (let i = VEH.length; i--;) {
      const v = VEH[i];
      if (ferme && v.z > zp + 0.2 && v.z < Z0V) {
        VEH.splice(i, 1);
        continue;
      }
      if (v.id && !v.fin) {
        const p = P0.get(v.id);
        if (!(p && p.et == "marche" && !p.sort && p.i < 0)) v.fin = 1;
      }
      let m = derriere(v, d * PAS * (v.e == 2 ? 1.6 : 2) * (v.z < zp ? 0.8 : 1));
      if (v.e == 1) {
        m = 0;
        v.w -= d;
        if (v.w <= 0) {
          v.e = 2;
          const L = [...v.tr].reverse();
          v.f = L.map((c, k) => virage(k ? L[k - 1] : c - (L[1] != null ? L[1] - c : 0), c, L[k + 1]));
          v.f.push(
            ...(v.b && A2
              ? repars(A2)
              : [
                  [CO + AS, zp + 1.2],
                  [CO + AS, ZRUE - 6],
                  [CO + 1.9, ZRUE - 2.4],
                  [CO + 3.6, ZRUE - 0.1],
                  [CO + 5.6, ZRUE + 0.85],
                  [CO + 20, ZRUE + 0.85],
                ]),
          );
        }
      }
      while (m > 0 && v.f.length) {
        const [x, z] = v.f[0],
          dx = x - v.x,
          dz = z - v.z,
          l = Math.hypot(dx, dz);
        if (l > 0.01) v.v = Math.atan2(dx, dz);
        if (l <= m) {
          v.x = x;
          v.z = z;
          m -= l;
          v.f.shift();
        } else {
          v.x += (dx / l) * m;
          v.z += (dz / l) * m;
          m = 0;
        }
      }
      if (!v.e && v.fin && !v.f.length) v.e = 1;
      let q = v.v - v.r;
      q = Math.atan2(Math.sin(q), Math.cos(q));
      v.r += q * Math.min(1, d * 9);
      if (v.b ? v.z > zp + 44 : v.e == 2 && !v.f.length) VEH.splice(i, 1);
    }
    PARC.forEach((p, i) => {
      const a = VEH[i];
      p.o.visible = !!a && !(cache && a.z < cache);
      if (a) {
        p.o.position.set(a.x, 0.03, a.z);
        p.o.rotation.y = a.r;
        p.o.scale.setScalar(0.76);
        p.g.material.color.set(Math.sin(t * 14 + i) > 0 ? "#3d8bff" : "#d6e8ff");
      }
    });
  }
  /* la place dans la file : le long du mur, cinq de front, pour laisser l'allée libre */
  const attend = (b, c, i) => {
    const x = c % N,
      z = (c / N) | 0,
      t = SERV[b.k].t,
      n = x < b.x ? [1, 0] : x >= b.x + t ? [-1, 0] : z < b.z ? [0, 1] : [0, -1],
      u = ((i % 4) - 1.5) * 0.54 + (((i / 4) | 0) % 2 ? 0.1 : -0.1),
      k = 0.86 - ((i / 4) | 0) * 0.5;
    return [(x + 0.5) * P + n[0] * k + n[1] * u, (z + 0.5) * P + n[1] * k + n[0] * u];
  };
  /* du quai des bus à l'allée, et retour. Si le parvis est bâti, on traverse au passage piéton */
  const entrer = (E, k, zp) => [
      [CO + TA + k, zp + ABA - 1.4],
      [CO + TA + k, zp + 1.6],
      auPied(E) ? [CO + TA + k, zp - P / 2 + 0.62] : [CO + 0.6, zp + 1.6],
    ],
    sortir = (E, k, zp) => [
      auPied(E) ? [CO + TD + k, zp - P / 2 - 0.62] : [CO - 0.5, zp + 1.4],
      [CO + TD + k, zp + 1.4],
      [CO + TD + k, zp + ABD + 1.2],
      [CO + ABX, zp + ABD],
    ];
  /* l'allure d'un patient : une case par temps de calcul d'une case, un peu plus vite s'il est en retard, un peu moins s'il est en avance */
  const allant = (q, rem, dt, pas) => {
    const vise =
      q.iv && q.vu && !q.file
        ? Math.min(PAS * pas, (P / q.iv) * Math.min(3, Math.max(0.55, 0.55 + (0.45 * rem) / P)))
        : pas * Math.min(PAS, 0.5 + rem * 1.4);
    return (q.al2 = q.al2 == null ? vise : q.al2 + (vise - q.al2) * Math.min(1, dt * 3));
  };
  function gens(E, t, dt, vit) {
    CLIC = [];
    VL[0] = VOI.filter((v) => v.s == 1 && !v.k);
    VL[1] = VOI.filter((v) => v.s == 2 || (v.s == 1 && v.k) || (v.s == 3 && v.k < 0.5) || v.s == 5);
    for (const k in FO) cF[k] = 0;
    nL = nO = nT = 0;
    nC = { rep: 0, med: 0, lin: 0, dec: 0 };
    pluie = [1, 10].includes(mois(E));
    const rang = {},
      un = vit > 4 ? 4 : vit > 2 ? 2 : 1,
      /* un grand hôpital voit passer des dizaines de patients par jour, et un jour dure douze secondes : aux entrées, une silhouette en vaut alors deux ou trois. Les volumes et l'encombrement calculés ne changent pas */ unE =
        Math.max(un, E.pats.length > 180 ? 3 : E.pats.length > 60 ? 2 : 1),
      zp = (E.ile.z1 + 1) * P;
    pas = ALLURE(vit);
    const venus = new Set();
    for (const v of VEH) if (v.e < 2 && v.id) venus.add(v.id);
    for (const q of PM.values()) q.vu = 0;
    for (const p of E.pats) {
      let q = PM.get(p.id);
      if (venus.has(p.id)) continue;
      if (p.et == "marche") {
        if (p.ss) {
          PM.delete(p.id);
          continue;
        }
        if (p.c == null) continue;
        const c = p.c;
        if (!q) {
          if (p.id % (p.i < 0 || p.sort ? unE : un) && p.id != suivi) continue;
          const al = allure(p.id, p.k),
            m = 0.5 + al.l * 0.38,
            po = p.i < 0 && p.po && EN.une(E, "con")?.c == c,
            neuf = !po && p.i < 0 && (c == E.ile.z1 * N + PONT || (p.mo == "amb" && c == entreeAmb(E))),
            gare = parcOn && p.id % 3 == 0;
          if (neuf && p.mo == "amb" && !ferme) {
            if (VEH.filter((v) => !v.e).length < MAXV || p.id == suivi) {
              if (lance(E, p.id, zp)) continue;
            }
          }
          q = {
            x: neuf ? CO + (ferme ? TA : gare ? -7.4 : ABX) : ((c % N) + 0.5) * P,
            z: neuf
              ? ferme
                ? zp - 0.5
                : gare
                  ? zp + PK.ZP + 0.5
                  : zp + ABA + (((p.id * 3) % 5) - 2) * 0.4
              : (((c / N) | 0) + 0.5) * P,
            r: Math.PI,
            f: [],
            l: -1,
            m,
            k: (al.l - 0.5) * 0.6,
            al,
          };
          if (neuf && !ferme) {
            q.f = entrer(E, q.k, zp);
            if (gare) q.f.unshift([CO + TA + q.k, zp + PK.ZP + 0.5]);
            q.ap = 1;
          }
          if (po && !ferme) {
            const [a, b] = EN.quai(E, "con");
            q.x = a[0];
            q.z = a[1];
            q.f = [b];
            q.ap = 1;
          }
          PM.set(p.id, q);
        }
        if (q.l < 0 || !q.f.length) q.ap = q.l < 0 ? q.ap : 0;
        if (q.l != c) {
          q.f.push(droite(q.l < 0 ? (p.i < 0 ? c + N : c) : q.l, c, q.m));
          q.l = c;
          /* la cadence du calcul, case après case : elle règle la marche, pour avancer d'un pas égal au lieu de courir puis d'attendre */
          if (q.tc != null && t > q.tc && t - q.tc < 5)
            q.iv = Math.min(4, q.iv ? q.iv * 0.6 + (t - q.tc) * 0.4 : t - q.tc);
          q.tc = t;
          if (q.f.length > 70) q.f = q.f.slice(-3);
        }
        q.vu = 1;
        q.file = null;
      } else if (p.et == "file") {
        const b = BAT.get(p.dest),
          B = b && E.bats.find((z) => z.id == p.dest);
        if (!B || p.c == null) continue;
        const i = (rang[p.dest] = (rang[p.dest] ?? -1) + 1);
        let [x, z] = attend(B, p.c, i);
        if (i > 15) {
          x = ((p.c % N) + 0.5) * P + (((i * 7) % 11) - 5) * 0.5;
          z = (((p.c / N) | 0) + 0.5) * P + (((i * 5) % 9) - 4) * 0.5;
        }
        z = Math.min(z, zp - 0.45);
        if (!q) {
          const al = allure(p.id, p.k);
          PM.set(p.id, (q = { x, z, r: 0, f: [], l: p.c, m: 0.5 + al.l * 0.38, k: 0, al }));
        }
        q.vu = 1;
        q.tc = null;
        q.file = [x, z, b];
      } else if (q) q.file = null;
      if (q) {
        q.g = PAT[p.k].g && !p.sort && !(p.i < 0 && p.et == "marche" && p.mo != "heli") && !q.ap;
        /* venu par ses propres moyens, on marche jusqu'à l'accueil */ q.parti = p.fin == "parti";
        q.sort = p.sort;
        q.po = p.sort && p.po;
      }
    }
    for (const [id, q] of PM) {
      /* sorti de l'île : il finit de traverser le pont, par le trottoir de gauche */
      const dehors = ferme && q.z > zp + 0.2;
      if (dehors && q.pont) {
        PM.delete(id);
        continue;
      }
      if (ferme && q.sort && !q.vu && !q.pont && !q.f.length) {
        porteurOu(q, id, t, 0);
        continue;
      }
      if (!q.vu && !q.file && q.sort && !q.pont && !ferme) {
        q.pont = 1;
        if (q.po) q.f.push(...EN.quai(E, "con").reverse());
        else q.f.push(...sortir(E, q.k, zp));
        if (!q.po && parcOn && id % 3 == 0)
          q.f.splice(-2, 2, [CO + TD + q.k, zp + PK.ZP + 0.5], [CO - 7.4, zp + PK.ZP + 0.5]);
      }
      if (!q.vu) q.file = null;
      let but = q.f[0] || q.file;
      if (!but) {
        if (!q.vu) PM.delete(id);
        else porteurOu(q, id, t, 0);
        continue;
      }
      let rem = Math.hypot(but[0] - q.x, but[1] - q.z);
      for (let i = 1; i < Math.min(6, q.f.length); i++) rem += P;
      let d = dehors ? dt * 16 : dt * (vit ? allant(q, rem, dt, pas) : 0) * (q.pont ? 1 : EC.frein("p" + id)),
        mv = 0;
      while (d > 0 && but) {
        const dx = but[0] - q.x,
          dz = but[1] - q.z,
          l = Math.hypot(dx, dz);
        if (l > 0.001) q.v = Math.atan2(dx, dz);
        if (l <= d) {
          q.x = but[0];
          q.z = but[1];
          d -= l;
          mv += l;
          if (q.f.length) q.f.shift();
          else break;
          but = q.f[0] || q.file;
        } else {
          q.x += (dx / l) * d;
          q.z += (dz / l) * d;
          mv += d;
          d = 0;
        }
      }
      const vise =
        q.file && !q.f.length && mv < 0.002
          ? Math.atan2(q.file[2].g.position.x - q.x, q.file[2].g.position.z - q.z)
          : (q.v ?? q.r);
      let a = vise - q.r;
      a = Math.atan2(Math.sin(a), Math.cos(a));
      q.r += a * Math.min(1, dt * 9);
      porteurOu(q, id, t, mv > 0.002);
    }
    /* les jardins servent le jour, sauf sous la pluie, la neige et la tempête */
    if (nv < 0.4 && !pluie && !ferme && ![0, 11].includes(mois(E)))
      for (const b of E.bats)
        if (b.k == "arb" && b.ok) {
          const a = ((b.rot || 0) * Math.PI) / 2,
            c = Math.cos(a),
            s = Math.sin(a);
          HOTES[MODJ(b)].forEach(([x, z, r, v], i) => {
            if (hach(b.id, i, Math.floor(E.t * 2)) < 0.35) return;
            const al = allure(b.id * 31 + i * 7 + Math.floor(E.t * 2));
            qui(
              (b.x + 0.5) * P + x * c + z * s,
              (b.z + 0.5) * P - x * s + z * c,
              r + a,
              v ? { ...al, v, canne: 0 } : al,
              Math.max(0, Math.sin(t * 1.6 + i * 2 + b.id)) * 0.02,
              0.82,
            );
            clic((b.x + 0.5) * P + x * c + z * s, (b.z + 0.5) * P - x * s + z * c, {
              t: "jardin",
              b: b.id,
              i,
              n: b.id * 31 + i * 7 + Math.floor(E.t * 2),
            });
          });
        }
    /* les voyageurs du métro, de la verrière à l'allée */
    if (E.sta?.ok) {
      tSta += vit ? dt : 0;
      for (const [x, z, i, r, k] of SN.voyageurs(E, tSta)) {
        const n = E.sta.x * 7 + i * 13 + Math.floor(E.t / 3) * (i % 2 ? 1 : 2),
          al = allure(n);
        qui(x * P, z * P, r, al, vit ? Math.abs(Math.sin(tSta * 6 + i)) * 0.05 : 0, GT * k, 0, i % 3 == 0);
        clic(x * P, z * P, { t: "metro", i, n });
      }
    }
    if (gPiq.visible) piquet(t, zp);
    if (E.inc) dehors(E, E.inc, t);
    PASS.image(E, 0, t, dt, vit, pas, ferme);
    sacs(E);
    ambulances(E, dt * (vit ? pas : 0), t, zp);
    for (const v of VEH)
      for (const k of [-0.95, 0, 0.95]) EC.fixe(v.x + Math.sin(v.r) * k, v.z + Math.cos(v.r) * k, 0.52);
    /* ceux qu'on recrute arrivent par le pont */
    for (let i = ARR.length; i--;) {
      const a = ARR[i];
      a.d += dt * 4.6 * (vit ? pas : 0);
      let d = a.d,
        j = 0;
      while (j < a.L.length - 1 && d > a.l[j]) d -= a.l[j++];
      if (j >= a.L.length - 1) {
        ARR.splice(i, 1);
        continue;
      }
      const [u, v] = [a.L[j], a.L[j + 1]],
        k = d / a.l[j],
        r = Math.atan2(v[0] - u[0], v[1] - u[1]),
        e = EC.pose("r" + (a.n ??= ++nARR), u[0] + (v[0] - u[0]) * k, u[1] + (v[1] - u[1]) * k, r);
      qui(e.X, e.Z, r, { ...SOIN, v: a.c }, Math.abs(Math.sin(t * 10 + i)) * 0.07);
      clic(e.X, e.Z, { t: "recrue", b: a.b, med: a.c == BL });
    }
    EC.resout(dt, vit ? pas : 1, (x0, z0, x, z) => {
      if (z > zp) return Math.abs(x - CO) > 3.3 || Math.abs(x0 - CO) < 3.3;
      const g = E.g[((z / P) | 0) * N + ((x / P) | 0)];
      return !(g < 0) || g == E.g[((z0 / P) | 0) * N + ((x0 / P) | 0)];
    });
    if (INT.actif()) {
      const b = E.bats.find((b) => b.id == INT.actif().id);
      if (b && b.ok && !b.ch) {
        const v = C.position,
          o = O.target;
        INT.image(E, b, etages(b.k, b.niv), t, dt * pas, vit, [v.x > o.x ? 1 : -1, v.z > o.z ? 1 : -1]);
      }
    }
    finFoule();
  }
  const finFoule = () => {
    for (const k in FO) {
      FO[k].count = cF[k];
      FO[k].instanceMatrix.needsUpdate = FO[k].instanceColor.needsUpdate = true;
    }
    imL.count = nL;
    OMB.count = nO;
    for (const k in CHA) {
      CHA[k].count = nC[k];
      CHA[k].instanceMatrix.needsUpdate = true;
      if (CHA[k].instanceColor) CHA[k].instanceColor.needsUpdate = true;
    }
    TOR.count = nT;
    for (const o of [imL, OMB, TOR]) o.instanceMatrix.needsUpdate = true;
  };
  const GRIS = { v: "#8d8b85" },
    porteurOu = (q, id, t, m) => {
      const e = EC.pose("p" + id, q.x, q.z, q.r, q.g ? 0.5 : 0.27, q.g ? 0.35 : 0.5);
      q.X = e.X;
      q.Z = e.Z;
      q.g
        ? porteur(e.X, e.Z, q.r, m ? t + id : 0, id)
        : qui(e.X, e.Z, q.r, q.parti ? { ...q.al, ...GRIS } : q.al, m ? Math.abs(Math.sin(t * 8 + id)) * 0.07 : 0);
    };
  /* soignants, visiteurs et chariots suivent les trajets calculés par le réseau */
  const GC = 0.82,
    PASS = passants({
      qui,
      EC,
      clic,
      signe: (x, z, t) => poseEn("dm", VI, x, 1.62 + Math.sin(t * 2.4) * 0.05, z, t),
      chariot: (x, z, r, c, rob, k = "rep") => {
        if (nC[k] >= 60 || (cache && z < cache)) return;
        M4.compose(VA.set(x, 0.05 + (rob ? 0.12 : 0), z), QA.setFromAxisAngle(HAUT, r), SA.set(GC, GC, GC));
        CHA[k].setMatrixAt(nC[k], M4);
        CHA[k].setColorAt(nC[k]++, col.set(c));
        if (rob) {
          M4.compose(VA.set(x, 0.05, z), QA.setFromAxisAngle(HAUT, r), SA.set(GC, GC, GC));
          TOR.setMatrixAt(nT++, M4);
        }
      },
      centre: (E, id) => {
        const b = E.bats.find((b) => b.id == id);
        if (!b) return null;
        const t = SERV[b.k].t;
        return [(b.x + t / 2) * P, (b.z + t / 2) * P, (t * P) / 2 - 0.35];
      },
      abri: (E, s, q) => {
        if (q == "sta") return E.sta ? [[(E.sta.x + 1.5) * P, (E.sta.z + 1.5) * P]] : [];
        if (q[1] == ":") return EN.quai(E, q.slice(2));
        const z = (E.ile.z1 + 1) * P;
        if (q == "pont2") return A2 ? [A2.pt(3.6, 2.6), A2.pt(1, 2.2), A2.pt(0.3, 1.3)] : [[CO, z]];
        return s > 0 ? [[CO + ABX, z + ABA], ...entrer(E, 0, z)] : [...sortir(E, 0, z)].reverse();
      },
    });
  let nARR = 0;
  const ARR = [],
    arrive = (E, b, c) => {
      const t = SERV[b.k].t;
      if (ARR.length > 14 || ferme) return;
      const L = [
        [CO + TA, (E.ile.z1 + 1) * P + 22],
        ...entrer(E, 0, (E.ile.z1 + 1) * P).slice(1),
        [CO + 0.7, (E.ile.z1 + 0.5) * P],
        [CO + 0.7, (b.z + t / 2) * P],
        [(b.x + t / 2) * P, (b.z + t / 2) * P],
      ];
      ARR.push({
        b: b.id,
        L,
        l: L.slice(1).map((p, i) => Math.max(0.1, Math.hypot(p[0] - L[i][0], p[1] - L[i][1]))),
        d: 0,
        c,
      });
    };
  const PARC = Array.from({ length: 12 }, () => {
    const o = auto(BL, 1),
      g = new T.Mesh(new T.BoxGeometry(0.7, 0.16, 0.25), new T.MeshBasicMaterial({ color: "#3d8bff" }));
    g.position.set(0, 1.3, 0.4);
    o.add(g);
    o.visible = false;
    S.add(o);
    return { o, g };
  });
  /* l'héliport : une plateforme au-dessus des urgences */
  const gHel = (() => {
    const q = new Lot();
    q.cy(1.95, 0.16, "#e9e8e2", 0, 1.05, 0, 1.95, 28).cy(1.7, 0.03, "#44443f", 0, 1.21, 0, 1.7, 28);
    for (const [a, b] of [
      [-1.1, -1.1],
      [1.1, -1.1],
      [-1.1, 1.1],
      [1.1, 1.1],
    ])
      q.bo(0.14, 1.05, 0.14, "#77756e", a, 0, b);
    for (const x of [-0.5, 0.5]) q.bo(0.24, 0.04, 1.5, J, x, 1.24, 0);
    q.bo(0.8, 0.04, 0.24, J, 0, 1.24, 0);
    const g = q.fin(S, 0);
    g.visible = false;
    return g;
  })();
  /* entrer au parc et en sortir : on ne traverse le trottoir que si personne n'y passe. s : 3 entre, 4 garé, 5 sort */
  const VIR = 1.7,
    XG = -8.6,
    voiture = (v) => v.i != 3 && v.i != 5;
  let viseesV = 0;
  const trottoirLibre = (zp) => {
    const zq = zp + 0.5 + PK.ZQ,
      libre = (F) => {
        const A = F.instanceMatrix.array;
        for (let i = 0; i < F.count; i++) {
          const x = A[i * 16 + 12] - CO,
            z = A[i * 16 + 14];
          if (x > -6.4 && x < -3 && Math.abs(z - zq) < 3.4) return 0;
        }
        return 1;
      };
    return libre(FO.b) && libre(FO.r);
  };
  function stationne(v, d, zp) {
    const zq = zp + 0.5 + PK.ZQ,
      arc = VIR * 1.57,
      droit = VS - VIR - XG,
      tot = arc + droit;
    if (v.s == 4) {
      v.w -= d;
      if (v.w <= 0 && d && trottoirLibre(zp) && !VL[1].some((o) => Math.abs(o.z - zq - VIR) < GAP + 3)) {
        v.s = 5;
        v.k = 0;
        v.z = zq + VIR;
        garees = Math.max(0, garees - 1);
        VL[1].push(v);
      } else return;
    }
    v.k = Math.min(1, v.k + d / tot);
    const l = v.k * tot;
    let x, z, r;
    if (v.s == 3) {
      if (l < arc) {
        const a = l / VIR;
        x = VS - VIR + VIR * Math.cos(a);
        z = zq - VIR + VIR * Math.sin(a);
        r = -a;
      } else {
        x = VS - VIR - (l - arc);
        z = zq;
        r = -Math.PI / 2;
      }
    } else if (l < droit) {
      x = XG + l;
      z = zq;
      r = Math.PI / 2;
    } else {
      const a = (l - droit) / VIR;
      x = VS - VIR + VIR * Math.sin(a);
      z = zq + VIR - VIR * Math.cos(a);
      r = Math.PI / 2 - a;
    }
    const h = x < -3.2 ? 0.08 : -0.02;
    v.o.position.set(CO + x, h, z);
    v.o.rotation.y = r;
    if (v.k >= 1) {
      if (v.s == 3) {
        v.s = 4;
        v.w = 14 + hach(v.i, garees) * 30;
        garees++;
      } else {
        v.s = 2;
        v.k = 0;
        v.z = zq + VIR;
      }
    }
  }
  /* un véhicule du pont : il arrive par la voie de droite, fait demi-tour devant l'île, repart par l'autre voie */
  /* le trafic grandit avec l'hôpital : deux voitures au premier jour, sept quand l'île est pleine */
  let nVoi = 2,
    RAL = [];
  const ZG = Z0V + CI0.GI - 3.3,
    TH0 = 0.516,
    TH1 = 5.752,
    LRG = CI0.RG * (TH1 - TH0),
    LT = { k: "", tr: null, city: null, G: [], r: [] },
    tramV = (v) => v.i == 3 && LT.part;
  const libreN = (v, z) => !VL[0].some((o) => o != v && Math.abs(o.z - z) < GAP + 0.9);
  function roule(v, d, zt, zp) {
    if (RAL.length && (v.s == 1 || v.s == 2) && !v.k) d *= RUA.allure(RAL, v.z, v.s == 1 ? -1 : 1);
    if (!v.s) {
      if (v.i >= nVoi) {
        v.o.visible = false;
        return;
      }
      /* au premier affichage, la circulation est déjà établie ; ensuite, on entre par le rond-point */ const z = v.n
          ? ZG
          : 62 + ((v.i * 17) % 78),
        s0 = v.n ? 1 : 1 + (v.i % 2);
      if (VL[s0 - 1].some((o) => Math.abs(o.z - z) < GAP + 1)) return;
      v.n = 1;
      v.s = s0;
      v.k = 0;
      v.z = z;
      VL[s0 - 1].push(v);
    }
    v.o.visible = true;
    if (v.s == 1 && !v.k) {
      const z2 = v.z - avance(VL[0], v, -1, d);
      v.z = Math.min(v.z, Z0V + CI0.arret(v.z - Z0V, z2 - Z0V, -1));
      if (v.z <= zt && d) {
        v.z = zt;
        /* on ne tourne que si la place est libre, sinon on attend dans la file */ if (
          !VL[1].some((o) => o != v && Math.abs(o.z - zt) < GAP + 0.6)
        ) {
          v.k = 0.001;
          VL[1].push(v);
        }
      }
    } else if (v.s == 1) {
      v.k += d / 5;
      if (v.k >= 1) {
        v.k = 0;
        v.s = 2;
      }
    } else if (v.s == 7) {
      const av = VOI.filter((o) => o.s == 7 && o != v && o.k > v.k);
      let m = d;
      for (const o of av) m = Math.min(m, Math.max(0, (o.k - v.k) * LRG - GAP));
      v.k += m / LRG;
      if (v.k >= 1) {
        if (v.i >= nVoi) v.s = 0;
        else if (libreN(v, ZG)) {
          v.s = 1;
          v.k = 0;
          v.z = ZG;
          VL[0].push(v);
        } else v.k = 1;
      }
    } else if (v.s == 6) {
      /* le tramway fait sa ligne en ville, puis reprend sa place dans la file du pont */ const D = LT.city.D;
      if (v.w > 0) v.w -= d;
      else {
        const a = v.k;
        v.k += d * 1.25;
        if (a < D - CI0.DEMI && v.k >= D - CI0.DEMI) {
          v.k = D + CI0.DEMI;
          v.w = 9;
        }
      }
      if (v.k >= LT.city.L) {
        if (libreN(v, LT.cz)) {
          v.s = 1;
          v.k = 0;
          v.z = LT.cz;
          VL[0].push(v);
        } else v.k = LT.city.L;
      }
    } else if (v.s > 2) return stationne(v, d, zp);
    else {
      const z0 = v.z,
        zq = zp + 0.5 + PK.ZQ - VIR;
      v.z = Math.max(v.z, Z0V + CI0.arret(v.z - Z0V, v.z + avance(VL[1], v, 1, d) - Z0V, 1));
      if (
        parcOn &&
        voiture(v) &&
        z0 < zq &&
        v.z >= zq &&
        garees < viseesV + 2 &&
        garees < parcOn * PK.par &&
        trottoirLibre(zp)
      ) {
        v.z = zq;
        v.s = 3;
        v.k = 0;
        return stationne(v, 0, zp);
      }
      if (tramV(v) && v.z >= LT.cz) {
        v.s = 6;
        v.k = 0;
        v.w = 0;
      } else if (v.z >= ZG) {
        if (VOI.some((o) => o.s == 7 && o.k * LRG < GAP)) v.z = ZG;
        else {
          v.s = 7;
          v.k = 0;
        }
      }
    }
    if (v.s == 7) {
      const h = TH0 + (TH1 - TH0) * v.k,
        x = -Math.sin(h) * CI0.RG,
        zr = CI0.GI - Math.cos(h) * CI0.RG;
      v.o.position.set(CO + x, CI0.sol(CO + x, zr), Z0V + zr);
      v.o.rotation.y = Math.atan2(-Math.cos(h), Math.sin(h));
      return;
    }
    if (tramV(v)) {
      v.o.visible = false;
      const L1 = LT.cz - zt,
        A = LT.arc.L,
        u = v.s == 6 ? 2 * L1 + A + v.k : v.s == 2 ? L1 + A + v.z - zt : v.k ? L1 + v.k * A : LT.cz - v.z;
      return poseRame(
        0,
        [-1, 0, 1].map((i) => {
          let q = u + i * CI0.ECART;
          const T = 2 * L1 + A + LT.city.L;
          q = (q + T) % T;
          if (q < L1) return [CO + VE, LT.cz - q, Math.PI];
          if (q < L1 + A) return LT.arc.en(q - L1);
          if (q < 2 * L1 + A) return [CO + VS, zt + q - L1 - A, 0];
          return LT.city.en(q - 2 * L1 - A);
        }),
      );
    }
    const a = v.k * Math.PI,
      zr = v.z - Z0V,
      f = v.s == 1 ? CI0.fileN(zr, VE) : CI0.fileS(zr, VS),
      f2 = v.s == 1 ? CI0.fileN(zr - 0.3, VE) : CI0.fileS(zr + 0.3, VS);
    v.o.position.set(
      CO + (v.k ? (VE + VS) / 2 + ((VE - VS) / 2) * Math.cos(a) : f),
      CI0.sol(CO + f, zr),
      v.z - (v.k ? Math.sin(a) * 1.1 : 0),
    );
    v.o.rotation.y = v.s == 1 ? (v.k ? Math.PI + a : Math.atan2(f2 - f, -0.3)) : Math.atan2(f2 - f, 0.3);
  }
  /* les rames : trois voitures posées une à une sur le rail */
  const poseRame = (n, P) => {
      const R0 = (LT.r[n] ??= rep3(() => {
        const g = groupe(0, 0, 0, S);
        tramway(g, 1, "#e9e8e4");
        return g;
      }));
      P.forEach(([x, z, a], i) => {
        R0[i].visible = true;
        R0[i].position.set(x, -0.02, z);
        R0[i].rotation.y = a;
      });
    },
    rep3 = (f) => [0, 1, 2].map(f);
  /* quelle ligne, sur quelles voies : avec les voitures, ou sur la voie réservée. Jamais les deux */
  let tT = 0;
  function lignes(E, op, d, zt, zp) {
    const v = op.ville,
      des = v ? v.lv[v.moi] : 0,
      prop = v1C == "tram",
      part = des > 1 && !prop,
      k = [CO, des > 1, prop, v?.duo, v?.moi, zt].join();
    if (k != LT.k) {
      LT.k = k;
      LT.part = part;
      LT.prop = des > 1 && prop;
      for (const R0 of LT.r) for (const g of R0) g.visible = false;
      vide(gRl);
      if (des > 1) {
        LT.cz = Z0V + 14 - 2.86;
        const ps = prop ? AS : VS,
          pn = prop ? AE : VE;
        LT.tr = CI0.ligne(CO, ps, pn, v.duo, v.moi, zp + 2.4);
        LT.city = CI0.ville(LT.tr);
        if (part) {
          LT.arc = CI0.trace(
            Array.from({ length: 9 }, (_, i) => {
              const a = (i / 8) * Math.PI;
              return [CO + (VE + VS) / 2 + ((VE - VS) / 2) * Math.cos(a), zt - Math.sin(a) * 1.1];
            }),
          );
          const q = new Lot(),
            h = Z0V - zt + 0.3;
          for (const x of [VE, VS]) voie(q, (t) => [CO + x, zt + t * h], h, 1, -0.038);
          voie(q, (t) => LT.arc.en(t * LT.arc.L), LT.arc.L, 8, -0.036);
          q.fin(gRl, 0);
        }
      }
      for (const o of VOI)
        if (o.s == 6) {
          o.s = 0;
          o.k = 0;
        }
    }
    if (LT.prop) {
      tT += d * 1.25;
      for (const n of [0, 1]) {
        const T = LT.tr.L,
          u = (tT + (n * T) / 2) % T;
        poseRame(n, CI0.rame(LT.tr, u));
      }
    }
    /* les feux du quai : le tramway et les bus passent d'abord */ let pr = CITE?.passe(CO);
    if (LT.prop)
      for (const R0 of LT.r)
        if (R0?.some((g) => g.visible && Math.abs(g.position.x - CO + 1) < 4.5 && g.position.z > Z0V + 6)) pr = 1;
    CI0.priorite(pr);
  }
  /* voitures, bateaux, oiseaux, hélicoptère, météo */
  const CITE = dans ? null : cite(S, ombres),
    gRl = groupe(0, 0, 0, S);
  /* la voie bleue du premier pont. Quand un second pont mène les ambulances aux urgences, le joueur donne cette place à d'autres. Elle revient si le second pont ne sert plus */
  const gV1 = groupe(0, 0, 0, gCote),
    V1 = [];
  let v1C = "";
  function voie1(E, op, d) {
    const u = E.acc?.p2?.ok && routeAmb(E)?.b2 ? E.acc.p1 || "voit" : "",
      des = op.ville ? op.ville.lv[op.ville.moi] : op.desserte || 0,
      k = u ? (u == "bus" ? (des > 1 ? "tram" : "bus") : u) : "amb",
      zp = (E.ile.z1 + 1) * P;
    if (k != v1C && !(v1C == "amb" && VEH.some((v) => !v.b && v.e < 2))) {
      v1C = k;
      vide(gV1);
      for (const v of V1) S.remove(v.o);
      V1.length = 0;
      const q = new Lot(),
        z1 = 22 * P + 0.5,
        m = z1 + 18.5,
        X = CO + 1.68;
      q.bo(
        3.05,
        0.02,
        37,
        { amb: "#5b7fa8", voit: "#77787c", bus: "#a9603d", tram: "#8fb878", pied: "#e6d9ba" }[k],
        X,
        -0.045,
        m,
      );
      if (k == "amb" || k == "voit")
        rep(14, (i) => q.bo(0.08, 0.02, 0.7, BL, CO + (AE + AS) / 2, -0.03, z1 + 3 + i * 2.4));
      if (k == "amb")
        for (const x of [AE, AS])
          for (const z of [8, 20, 32])
            q.bo(0.26, 0.02, 1, BL, CO + x, -0.03, z1 + z).bo(0.8, 0.02, 0.3, BL, CO + x, -0.03, z1 + z);
      if (k == "bus")
        for (const x of [AE, AS])
          for (const z of [7, 15, 23, 31])
            for (const s of [-1, 1])
              for (const t of [-1, 1])
                q.bo(0.09, 0.02, 0.75, BL, CO + x + s * 0.17, -0.03, z1 + z + t * 0.3, -s * t * 0.5);
      if (k == "tram") {
        const zt = zp + 2.4,
          x0 = CO + (AE + AS) / 2;
        voie(q, (t) => [x0, zt + t * 4.6], 4.6, 1, -0.03);
        /* le butoir : la voie s'arrête là */
        q.bo(1.1, 0.34, 0.3, "#8d8b85", x0, -0.03, zt - 0.2);
        rep(4, (i) => q.bo(0.27, 0.2, 0.08, i % 2 ? BL : R, x0 - 0.41 + i * 0.27, 0.31, zt - 0.12));
        for (const x of [AE, AS]) {
          voie(q, (t) => [x0 + (CO + x - x0) * t, zt + 4.6 + t * 2.6], 2.7, 1, -0.03);
          const h = Z0V - zt - 6.9;
          voie(q, (t) => [CO + x, zt + 7.2 + t * h], h, 1, -0.03);
        }
      }
      if (k == "pied") {
        q.bo(0.7, 0.12, 34, "#6fae5b", CO + (AE + AS) / 2, -0.04, m - 0.5);
        rep(7, (i) => {
          const z = z1 + 3 + i * 4.8,
            x = CO + (AE + AS) / 2;
          q.cy(0.08, 0.9, MA, x, 0, z, 0.06, 6)
            .bl(0.55, i % 2 ? V2 : V, x, 1.3, z, 10)
            .bl(0.36, V2, x + 0.2, 1.7, z + 0.12, 8);
          rep(4, (j) =>
            q.bl(0.12, [R, J, RO, BL][(i + j) % 4], x + ((j % 2) - 0.5) * 0.4, 0.14, z + 1.2 + j * 0.45, 6),
          );
        });
        rep(4, (i) =>
          q
            .bo(0.35, 0.08, 1.3, "#c98d63", CO + 3.02, 0.32, z1 + 6 + i * 8)
            .bo(0.3, 0.3, 0.1, FE, CO + 3.02, -0.03, z1 + 5.6 + i * 8)
            .bo(0.3, 0.3, 0.1, FE, CO + 3.02, -0.03, z1 + 6.4 + i * 8),
        );
        rep(8, (i) => q.bo(0.5, 0.02, 0.1, BL, CO + AE, -0.03, z1 + 4 + i * 4.2));
      }
      q.fin(gV1, 0);
      const n = { amb: 0, voit: 4, bus: 2, tram: 0, pied: 9 }[k];
      rep(n, (i) => {
        let o;
        if (k == "voit") o = auto([B, "#e9e4d6", R, V2][i]);
        else if (k == "bus") {
          o = groupe();
          o.add(VOI[3].o.children[0].clone());
        } else {
          o = groupe();
          const l = new Lot();
          if (i % 3 == 0) {
            for (const b of [-0.42, 0.42]) l.to(0.28, 0.04, FE, 0, 0.3, b, 1.57);
            l.bo(0.05, 0.05, 0.8, [R, B, V][i / 3], 0, 0.55, 0)
              .bo(0.45, 0.05, 0.05, FE, 0, 0.85, 0.35)
              .cy(0.17, 0.5, [J, RO, CI][i / 3], 0, 0.7, -0.1, 0.13, 8)
              .bl(0.17, PEAU[i % 4], 0, 1.38, -0.05, 8);
          } else
            l.cy(0.2, 0.6, [R, B, OR, VI, V2, RO][i % 6], 0, 0.28, 0, 0.14, 9)
              .bo(0.22, 0.3, 0.14, "#39466b", 0, 0, 0)
              .bl(0.17, PEAU[i % 4], 0, 1.05, 0, 9)
              .geo(
                new T.SphereGeometry(0.18, 8, 5, 0, 6.3, 0, 1.5),
                ["#1e1512", "#6b3f22", "#b5651d"][i % 3],
                0,
                1.09,
                0,
              );
          l.fin(o, 0);
        }
        o.traverse((z) => {
          if (z.isMesh) z.castShadow = false;
        });
        S.add(o);
        V1.push({ o, s: i / n, v: k == "pied" ? (i % 3 ? 0.24 : 0.7) : 1, b: i });
      });
      ombres();
    }
    if (!V1.length)
      return; /* un aller, un demi-tour au bout, un retour : une boucle, donc jamais deux véhicules au même endroit */
    const l = k == "pied" ? 30 : 42,
      r = (AS - AE) / 2,
      c = CO + (AE + AS) / 2,
      t = 2 * l + Math.PI * Math.abs(r) + 8,
      z0 = zp + (k == "pied" ? 1.6 : 4.2),
      av = k == "pied" ? 1 : 0.7;
    for (const v of V1) {
      v.s = (v.s + (d * av * v.v) / t) % 1;
      let s = v.s * t,
        x,
        z,
        a;
      const R0 = Math.abs(r),
        e = k == "pied" ? ((v.b % 3) - 1) * 0.16 : 0;
      if (s < l) {
        x = c - r + e;
        z = z0 + l - s;
        a = Math.PI;
      } else if (s < l + Math.PI * R0) {
        const h = (s - l) / R0;
        x = c - Math.cos(h) * (r + 0) + e;
        z = z0 - Math.sin(h) * R0;
        a = Math.PI - h * Math.sign(r);
      } else {
        s -= l + Math.PI * R0;
        x = c + r + e;
        z = z0 + Math.min(s, l);
        a = 0;
        if (s > l) z = 1e4;
      }
      v.o.position.set(x, k == "pied" && v.b % 3 ? Math.abs(Math.sin(v.s * 900)) * 0.05 : 0, z);
      v.o.rotation.y = a;
      v.o.visible = z < 1e3;
    }
  }
  const AVN = RUA.avenue(S, VS, VE);
  const VOI = [
    OR,
    CI,
    V2,
    "bus",
    BL,
    "velo",
    VI,
    R,
    "#f0ead8",
    B,
    J,
    "#3a3f49",
    "fourg",
    CI,
    "#8fb878",
    "#3a3f49",
    OR,
    "fourg",
  ].map((c, i) => {
    const o = c == "bus" || c == "velo" || c == "fourg" ? groupe(0, 0, 0) : auto(c);
    if (c == "fourg") {
      const q = new Lot(),
        k = i > 14 ? "#197754" : "#e0861f";
      q.bo(1.1, 1.15, 2, BL, 0, 0.3, -0.4)
        .bo(1.12, 0.34, 1.4, k, 0, 0.72, -0.4)
        .bo(1.04, 0.8, 0.75, k, 0, 0.26, 0.98)
        .bo(0.94, 0.36, 0.04, "#33506e", 0, 0.64, 1.36)
        .bo(1.06, 0.1, 2.75, FE, 0, 0.2, 0);
      for (const a of [-0.5, 0.5])
        for (const b of [-1, 1]) q.geo(new T.CylinderGeometry(0.23, 0.23, 0.16, 12), FE, a, 0.23, b, 0, 0, 1.57);
      q.fin(o, 0);
    }
    if (c == "bus") {
      const q = new Lot();
      rep(5, (i) => q.bo(1.19, 0.5, 0.06, J, 0, 0.73, -1.2 + i * 0.62));
      q.bo(1.22, 0.08, 3.62, BL, 0, 0.55, 0)
        .bo(0.8, 0.2, 0.04, FE, 0, 1.24, 1.82)
        .bo(0.03, 0.95, 0.5, "#33506e", 0.585, 0.28, 1.2);
      q.bo(1.15, 1.25, 3.6, J, 0, 0.2, 0)
        .bo(1.17, 0.45, 3, "#33506e", 0, 0.75, 0.1)
        .bo(1.05, 0.06, 3.4, BL, 0, 1.45, 0)
        .bo(0.9, 0.5, 0.05, "#33506e", 0, 0.75, 1.8);
      for (const a of [-0.52, 0.52])
        for (const b of [-1.1, 1.1]) q.geo(new T.CylinderGeometry(0.26, 0.26, 0.16, 14), FE, a, 0.26, b, 0, 0, 1.57);
      q.fin(o, 0);
    }
    if (c == "velo") {
      const q = new Lot();
      for (const b of [-0.42, 0.42]) q.to(0.28, 0.04, FE, 0, 0.3, b, 1.57);
      q.bo(0.05, 0.05, 0.8, R, 0, 0.55, 0)
        .bo(0.45, 0.05, 0.05, FE, 0, 0.85, 0.35)
        .cy(0.17, 0.5, CI, 0, 0.7, -0.1, 0.13, 8)
        .bl(0.17, PEAU[2], 0, 1.38, -0.05, 8)
        .geo(new T.SphereGeometry(0.19, 8, 5, 0, 6.3, 0, 1.4), J, 0, 1.42, -0.05);
      q.fin(o, 0);
    }
    S.add(o);
    return { o, s: 0, z: 58, k: 0, w: 0, i };
  });
  const BATO = [
    [84, 30, R],
    [-26, 40, J],
    [62, 78, B],
  ].map(([x, z, c], i) => {
    const q = new Lot();
    q.fo(
      [
        [-1.8, 0],
        [-1.3, -0.7],
        [1.2, -0.7],
        [2, 0],
      ],
      1.1,
      c,
      0,
      0.2,
      -0.55,
    )
      .bo(3.2, 0.08, 1, "#c98d63", 0, 0.16, 0)
      .cy(0.06, 3.6, MA, 0.1, 0.2, 0)
      .fo(
        [
          [0.1, 0],
          [0.1, 3],
          [1.6, 0],
        ],
        0.04,
        BL,
        0.1,
        0.8,
        0,
      )
      .fo(
        [
          [0, 0.2],
          [0, 2.6],
          [-1.2, 0.2],
        ],
        0.04,
        "#f6e6b8",
        0,
        0.8,
        0,
      );
    const o = q.fin(S, 0);
    o.position.set(x, -1.1, z);
    o.rotation.y = i * 2.1;
    return o;
  });
  const oi = (() => {
    const q = new Lot();
    q.geo(new T.BoxGeometry(0.7, 0.05, 0.22), BL, -0.33, 0, 0, 0, 0, 0.3)
      .geo(new T.BoxGeometry(0.7, 0.05, 0.22), BL, 0.33, 0, 0, 0, 0, -0.3)
      .bo(0.14, 0.12, 0.5, BL, 0, -0.05, 0);
    const m = new T.InstancedMesh(T.mergeGeometries(q.a), mat, 7);
    m.frustumCulled = false;
    S.add(m);
    return m;
  })();
  const NC = 340,
    chute = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ color: BL }), NC),
    ct = [];
  chute.count = 0;
  chute.frustumCulled = false;
  S.add(chute);
  rep(NC, (i) => ct.push([hach(i, 5) * 70 - 8, hach(i, 6) * 24, hach(i, 7) * 66, hach(i, 8) * 6]));
  let CH = null;
  const TOMBE = {
    0: [280, 0.14, 0.14, 2, [BL]],
    1: [300, 0.05, 0.7, 17, ["#dfe9f2"]],
    3: [90, 0.2, 0.05, 1.4, [RO, BL]],
    8: [34, 0.24, 0.05, 1.6, [J, "#c9b63e"]],
    9: [120, 0.26, 0.05, 1.7, [OR, R, J]],
    10: [240, 0.05, 0.7, 16, ["#dfe6ea"]],
    11: [330, 0.14, 0.14, 1.8, [BL]],
  };
  let orage0 = false;
  TOMBE[-1] = [340, 0.06, 1.1, 26, ["#dfe9f2"]];
  function meteo(m) {
    CH = TOMBE[m] || null;
    chute.count = CH ? CH[0] : 0;
    if (CH) rep(chute.count, (i) => chute.setColorAt(i, col.set(CH[4][i % CH[4].length])));
    if (chute.instanceColor) chute.instanceColor.needsUpdate = true;
  }
  const helico = helicoptere();
  helico.visible = false;
  S.add(helico);
  let heliT = -99,
    heliB = null;
  const conf = new T.InstancedMesh(new T.BoxGeometry(0.2, 0.26, 0.04), new T.MeshBasicMaterial({ color: BL }), 90);
  conf.count = 0;
  conf.frustumCulled = false;
  S.add(conf);
  rep(90, (i) => conf.setColorAt(i, col.set([R, B, J, V, RO][i % 5])));

  const SIN = dans
    ? null
    : scenesCrise(S, {
        pos: (E, s) => {
          const o = s.b && BAT.get(s.b),
            b = o && E.bats.find((z) => z.id == s.b);
          if (b) return { x: o.g.position.x, y: 0.1, z: o.g.position.z, d: (SERV[b.k].t * P) / 2 - 0.1, H: o.H, b: 1 };
          const [x, z] = centreC(E, s);
          return { x: x * P, y: 0.1, z: z * P, d: 0.5, H: 0.6, b: 0 };
        },
        cote: (E) => ({ x: CO + 11, z: (E.ile.z1 + 1) * P + 5, ex: CO, ez: (E.ile.z1 + 1) * P + 7 }),
      });
  const EAU = dans
    ? null
    : eaux(
        S,
        P,
        Object.assign((E) => ({ x: CO + 3.1, z: (E.ile.z1 + 1) * P + 5 }), {
          haut: (id) => {
            const o = BAT.get(id);
            return o ? o.H * (o.sy ?? 1) : 2;
          },
        }),
      );
  const PLA = dans
    ? null
    : plateau(S, P, (id) => {
        const o = BAT.get(id);
        return o ? o.H * (o.sy ?? 1) : 0.3;
      });
  const FET = dans ? null : fetes(S, P, MER),
    BIZ = dans ? null : bizarre(S, P, (x, y, z) => ecran(x, y, z), MER);
  if (!dans) for (const o of BATO) o.userData.flotte = 1;
  if (dans) for (const o of [...BATO, oi, chute]) o.visible = false;
  /* ---------- jour et nuit : un cycle visible vaut une semaine.
     Un jour visible dure au moins quarante-cinq secondes, même quand le temps accélère */
  let phase = 0.3,
    nv = 0,
    nvD = -1;
  const cJ = { ciel: new T.Color("#8fc7e6"), mer: new T.Color("#4b9cc6") },
    cN = { ciel: new T.Color("#22335c"), mer: new T.Color("#456690") },
    SO = [new T.Color("#fff4de"), new T.Color("#8fa6ff")],
    CH2 = [new T.Color("#ffffff"), new T.Color("#8fa0dc")],
    CS = [new T.Color("#a9b7c9"), new T.Color("#3b4780")];
  /* le soleil va de l'est au sud, bas le matin et le soir ; la lune prend l'autre côté. Il baisse en changeant */
  const astre = () => {
      const u = lim(((phase + 0.08) % 1) / 0.78),
        lune = phase > 0.7 && phase < 0.92,
        fixe = calme || dans,
        a = fixe ? -0.3 : lune ? 1.95 : -0.72 + 1.05 * u,
        e = fixe ? 0.89 : lune ? 0.85 : 0.42 + 0.56 * Math.sin(3.1416 * Math.min(1, 0.12 + u * 0.9)),
        t = soleil.target.position;
      soleil.position.set(
        t.x + 165 * Math.cos(e) * Math.cos(a),
        t.y + 165 * Math.sin(e),
        t.z + 165 * Math.cos(e) * Math.sin(a),
      );
    },
    cloche = (c, l) => Math.max(0, 1 - Math.abs(phase - c) / l),
    OCC = [new T.Color("#f3b48e"), new T.Color("#8a8fd0"), new T.Color("#ff9440"), new T.Color("#cdb9ea")];
  let phD = -1,
    phO = -1,
    tO = 0,
    tI = 0.016,
    tL = 0;
  function lumiere(t = 0) {
    /* les ombres suivent le soleil une image sur douze environ : la fluidité passe d'abord */
    tI += (lim(t - tL) - tI) * 0.05;
    tL = t;
    if (Math.abs(nv - nvD) < 0.004 && Math.abs(phase - phD) < 0.002) return;
    nvD = nv;
    phD = phase;
    const or = calme || dans ? 0 : ease(Math.max(cloche(0.6, 0.13), 0.75 * cloche(0.97, 0.07))),
      dip = calme || dans ? 1 : 1 - Math.max(cloche(0.7, 0.025), cloche(0.92, 0.025));
    if (!calme && !dans && Math.abs(phase - phO) > 0.0015 && t - tO > Math.max(tel ? 0.3 : 0.12, tI * 12)) {
      phO = phase;
      tO = t;
      astre();
      ombres();
    }
    S.background.lerpColors(cJ.ciel, cN.ciel, nv).lerp(OCC[0], or * 0.75);
    mMer.color.lerpColors(cJ.mer, cN.mer, nv).lerp(OCC[1], or * 0.3);
    mEc.color.copy(mMer.color).lerp(col.set(BL), 0.4 - 0.2 * nv);
    soleil.color.lerpColors(...SO, nv).lerp(OCC[2], or * 0.7);
    soleil.intensity = (2.05 - 1.15 * nv + 0.75 * or) * dip;
    ciel.color.lerpColors(...CH2, nv).lerp(OCC[3], or * 0.6);
    ciel.groundColor.lerpColors(...CS, nv);
    ciel.intensity = 1.55 - 0.1 * nv - 0.5 * or;
    /* au crépuscule, les fenêtres et les réverbères s'allument avant la nuit */
    const lu = calme || dans ? nv : Math.max(nv, 0.6 * ease(cloche(0.63, 0.07)));
    lampe.emissiveIntensity = lu * 1.25;
    halo.visible = lu > 0.05;
    halo.opacity = lu * 0.62;
    NUIT.value = lu;
    SOIR.value = or;
  }
  const nuitDe = () => {
    const h = phase;
    return ease(lim((h - 0.62) / 0.1)) * (1 - ease(lim((h - 0.92) / 0.08)));
  };

  /* ---------- vues d'ensemble : les rubans de flux, sur les allées et dans les galeries */
  const SOUS = dans ? null : souterrain(mat, ombres),
    RUB = rubans(S, 0.1, 1),
    RUS = dans ? null : rubans(SOUS.S, 0.07);
  let enBas = 0;
  let sacC = "",
    sacM = null;
  function sacs(E) {
    const [l, d] = tas(E),
      c = [l, d, E.bats.length, E.netV, (E.t / 7) | 0].join();
    SACS.visible = l + d > 0;
    if (c == sacC && sacM === E.bats) return;
    sacC = c;
    sacM = E.bats;
    let n = 0;
    if (l + d)
      for (const b of E.bats) {
        const D = SERV[b.k];
        if (!b.ok || !D.lits || D.g != "soin" || b.som) continue;
        const p = porte(E, b);
        if (p == null) continue;
        const x = ((p % N) + 0.5) * P,
          z = (((p / N) | 0) + 0.5) * P,
          dx = x < b.x * P ? 1 : x > (b.x + D.t) * P ? -1 : 0,
          dz = dx ? 0 : z < b.z * P ? 1 : -1;
        for (let i = 0; i < l * 2 + d * 2 && n < 260; i++) {
          const j = i % 4,
            e = (j - 1.5) * 0.36 + (i > 3 ? 0.2 : 0),
            g = 0.82 + ((i * 7 + b.id) % 5) * 0.07;
          M4.compose(
            VA.set(
              x + dx * (P / 2 - 0.2 - (i > 7 ? 0.34 : 0)) + (dx ? 0 : e),
              0.05 + (i > 3 && i < 8 ? 0.24 : 0),
              z + dz * (P / 2 - 0.2 - (i > 7 ? 0.34 : 0)) + (dx ? e : 0),
            ),
            QA.setFromAxisAngle(HAUT, i * 1.9),
            SA.set(g, g, g),
          );
          SACS.setMatrixAt(n, M4);
          SACS.setColorAt(n++, col.set(i < l * 2 ? "#dbe6f0" : J));
        }
      }
    SACS.count = n;
    SACS.instanceMatrix.needsUpdate = true;
    if (SACS.instanceColor) SACS.instanceColor.needsUpdate = true;
  }
  /* les mêmes personnages servent aux deux niveaux : ils changent de scène */
  function niveau(v) {
    if (enBas == v) return;
    enBas = v;
    const s = v ? SOUS.S : S;
    for (const k in FO) s.add(FO[k]);
    s.add(imL, OMB, ...LCHA, TOR);
    PASS.vide();
    PM.clear();
  }
  function enSous(E, t, dt, op) {
    CLIC = [];
    for (const k in FO) cF[k] = 0;
    nL = nO = nT = 0;
    nC = { rep: 0, med: 0, lin: 0, dec: 0 };
    pluie = 0;
    pas = ALLURE(op.vit || 0);
    SOUS.maj(E, t);
    if (!(E.ss?.eau > E.t)) {
      PASS.image(E, 1, t, dt, op.vit || 0, pas);
      EC.resout(dt, op.vit ? pas : 1, (a, b, x, z) => ((x / P) | 0) == ((a / P) | 0) && ((z / P) | 0) == ((b / P) | 0));
    }
    for (const p of E.pats)
      if (p.ss && p.et == "marche") {
        const i = Math.min(p.ss.length - 1, Math.floor(p.pas)),
          k = Math.min(1, p.pas - i),
          a = p.ss[i],
          b = p.ss[Math.min(p.ss.length - 1, i + 1)],
          x = ((a % N) + ((b % N) - (a % N)) * k + 0.5) * P - 0.3,
          z = (((a / N) | 0) + (((b / N) | 0) - ((a / N) | 0)) * k + 0.5) * P - 0.3,
          q = SPM.get(p.id) || { x, z, r: 0 };
        const dx = x - q.x,
          dz = z - q.z;
        if (Math.hypot(dx, dz) > 0.01) q.r = Math.atan2(dx, dz);
        const f = Math.min(1, dt * 6);
        q.x += dx * f;
        q.z += dz * f;
        SPM.set(p.id, q);
        porteur(q.x, q.z, q.r, op.vit ? t + p.id : 0, p.id);
      }
    if (SPM.size > 60) SPM.clear();
    finFoule();
    RUS.image(E, op.flux, 1, op.type, t, op.fb);
  }
  const SPM = new Map();
  /* la clinique d'en face, sur son îlot. Ses fenêtres s'éteignent quand ses urgences ferment */
  let CLV = [58.5, 43.5];
  const VOIS = [58.5, 43.5],
    gVo = groupe(VOIS[0], 0, VOIS[1], S),
    mVo = new T.MeshBasicMaterial({ color: "#ffd76a" });
  let mV = -1,
    MV = [];
  const voisine = (E, t) => {
    if (!gVo.visible) return;
    const du = E.tri ? 2 : E.mid ? 1 : 0,
      n = mois(E) + 12 * du;
    if (n != mV) {
      mV = n;
      vide(gVo);
      MV = clinique(gVo, n % 12, mVo, du);
      if (du) {
        const [x, y, z] = lieu(laClinique(du));
        CLV = [x, z];
        gVo.position.set(x, y - 0.02, z - 0.3);
        gVo.scale.setScalar(0.86);
      } else {
        gVo.position.set(VOIS[0], 0, VOIS[1]);
        gVo.scale.setScalar(1);
        CLV = VOIS;
      }
      ombres();
    }
    if (!calme) anime(MV, t, nv);
  };
  /* la partie à deux : les gages du perdant, les étages gagnés en face, et cinq drapeaux sur le pont, un par quartier */
  const statue = (p, x, y, z, k) => {
    const g = groupe(x, y, z, p),
      q = new Lot(),
      o = "#e2a812";
    q.cy(3, 1.4, "#a3a098", 0, -0.4, 0, 2.7, 12)
      .cy(2.7, 0.2, "#8ec76f", 0, 1, 0, 2.6, 12)
      .bo(2, 1.7, 2, BL, 0, 1.2, 0)
      .bo(2.3, 0.25, 2.3, "#8d8b85", 0, 2.9, 0)
      .bo(0.42, 1.3, 0.46, o, -0.3, 3.15, 0)
      .bo(0.42, 1.3, 0.46, o, 0.3, 3.15, 0)
      .bo(1.3, 1.6, 0.75, o, 0, 4.4, 0)
      .bl(0.55, o, 0, 6.5, 0)
      .bo(0.32, 1.4, 0.36, o, -0.82, 4.5, 0)
      .geo(new T.BoxGeometry(0.32, 1.5, 0.36), o, 0.95, 6.4, 0, 0, 0, -0.35)
      .bo(0.9, 0.14, 0.9, o, 0, 6.9, 0)
      .bo(0.6, 0.45, 0.6, o, 0, 7, 0);
    q.fin(g);
    g.scale.setScalar(k);
    g.rotation.y = 0.785;
    g.visible = false;
    return g;
  };
  const canard = (p, x, y, z, k) => {
    const g = groupe(x, y, z, p),
      q = new Lot(),
      j = "#f7c21a";
    q.geo(new T.SphereGeometry(2, 18, 12).scale(1.25, 0.8, 1), j, 0, 0.9, 0)
      .bl(1.25, j, 1.5, 3, 0, 16)
      .geo(new T.ConeGeometry(0.55, 1, 10).scale(1, 1, 0.6), "#e0752d", 3, 2.9, 0, 0, 0, -1.57)
      .bl(0.2, "#262624", 2.45, 3.4, 0.65, 8)
      .bl(0.2, "#262624", 2.45, 3.4, -0.65, 8)
      .geo(new T.ConeGeometry(0.8, 1.6, 8), j, -2.4, 1.7, 0, 0, 0, 0.9);
    q.fin(g);
    g.scale.setScalar(k);
    g.visible = false;
    return g;
  };
  const gDuo = {
      sm: statue(S, 0, -1, 0, 0.95),
      cm: canard(S, 0, -1.1, 0, 1.15),
      sl: statue(S, 0, -1, 0, 0.95),
      cl: canard(S, 0, -1.1, 0, 1.15),
    },
    gDr = rep2(5, (i) => {
      const g = groupe(0, 0, 0, S),
        q = new Lot();
      q.cy(0.09, 4.4, "#44443f", 0, 0, 0).bl(0.18, "#f0b91e", 0, 4.5, 0, 8);
      q.fin(g);
      const f = new T.Mesh(new T.BoxGeometry(1.9, 1.1, 0.06), new T.MeshLambertMaterial({ color: "#b9b7af" }));
      f.position.set(1, 3.75, 0);
      g.add(f);
      g.f = f;
      g.visible = false;
      return g;
    });
  function rep2(n, f) {
    return Array.from({ length: n }, (_, i) => f(i));
  }
  const teint = (g, on) =>
    g?.traverse((m) => {
      if (!m.material || m.userData.pas) return;
      if (on && !m.userData.or) {
        m.userData.or = m.material;
        m.material = m.material.clone();
        m.material.color.multiply(new T.Color("#ff86c0"));
      } else if (!on && m.userData.or) {
        m.material = m.userData.or;
        m.userData.or = null;
      }
    });
  let duo0 = 0;
  function duoV(E, d, t) {
    if (!d && !duo0) return;
    duo0 = !!d;
    const D = d || {},
      zp = (E.ile.z1 + 1) * P,
      la = !INT.actif(),
      au = (k) => {
        const m = maison(E, k);
        return !!E.px != !!k ? (m.x1 + 1) * P + 6 : m.x0 * P - 6;
      },
      bain = (g, on, x, z, a) => {
        g.visible = la && on;
        g.position.set(x, -1.15 + Math.sin(t * 1.1 + a) * 0.13, z);
        g.rotation.set(Math.sin(t * 0.9) * 0.05, -0.5 + Math.sin(t * 0.25 + a) * 0.3, 0);
      };
    gDuo.sm.visible = la && D.m == "statue";
    gDuo.sm.position.set(au(0), -1, zp - 7);
    gDuo.sl.visible = la && D.l == "statue";
    gDuo.sl.position.set(au(1), -1, zp - 7);
    bain(gDuo.cm, D.m == "canard", au(0), zp - 9, 0);
    bain(gDuo.cl, D.l == "canard", au(1), zp - 9, 2);
    const u = E.bats.find((b) => b.k == "urg"),
      o = u && BAT.get(u.id);
    if (o && !dans) teint(o.g, D.m == "rose");
    gDr.forEach((g, i) => {
      g.visible = !!d && la;
      g.position.set(CO - LARG - 0.3, 0, zp + 4 + i * 5);
      g.f.rotation.y = Math.sin(t * 2 + i) * 0.12;
      if (D.q) g.f.material.color.set(D.q[i] > 0 ? "#23479a" : D.q[i] < 0 ? "#c22d25" : "#d2d1cc");
    });
  }
  /* les palettes de bouteilles, à l'entrée, jusqu'à ce que les carafes les remplacent */
  const gEau = groupe((PONT + 2.35) * P, 0.02, 2.6, S);
  gEau.visible = false;
  {
    const q = new Lot();
    for (let i = 0; i < 3; i++) {
      const x = i * 1.7;
      q.bo(1.4, 0.18, 1.2, "#b98a52", x, 0, 0);
      for (let e = 0; e < (i == 1 ? 3 : 2); e++) q.bo(1.25, 0.42, 1.05, e % 2 ? "#8fd0ea" : CI, x, 0.2 + e * 0.46, 0);
    }
    q.fin(gEau);
  }
  /* le car couché sur le pont, la nuit de l'afflux */
  const gCar = groupe(CO + VE - 0.2, 0, 0, S);
  gCar.visible = false;
  {
    const q = new Lot();
    q.bo(1.7, 1.5, 5.6, J, 0, 0.1, 0);
    for (let i = 0; i < 5; i++)
      q.bo(0.06, 0.62, 0.8, "#33506e", 0.87, 0.62, -2.1 + i * 1.02).bo(
        0.8,
        0.06,
        0.8,
        "#33506e",
        0.1,
        1.6,
        -2.1 + i * 1.02,
      );
    q.bo(1.4, 0.8, 0.06, "#33506e", 0, 0.5, 2.82);
    for (const z of [-1.8, 1.8])
      for (const y of [0.35, 1.35]) q.geo(new T.CylinderGeometry(0.42, 0.42, 0.24, 14), FE, -0.95, y, z, 0, 0, 1.57);
    q.fin(gCar);
    gCar.rotation.y = 0.14;
    for (const [x, z] of [
      [-0.6, -4],
      [-0.6, 4],
    ]) {
      const g = new T.Mesh(new T.BoxGeometry(0.5, 0.5, 0.5), new T.MeshBasicMaterial({ color: OR }));
      g.position.set(x, 0.3, z);
      gCar.add(g);
    }
  }
  /* la fumée et les flammes d'un incendie ; les barrières et les vagues d'un pont fermé */
  const fumee = new T.InstancedMesh(new T.SphereGeometry(1, 9, 7), new T.MeshLambertMaterial({ color: BL }), 46);
  fumee.frustumCulled = false;
  fumee.count = 0;
  S.add(fumee);
  rep(46, (i) => fumee.setColorAt(i, col.set(i < 14 ? [OR, J, R][i % 3] : ["#44443f", "#6f6d66", "#8d8b85"][i % 3])));
  const gBar = groupe(CO, 0, 0, S);
  gBar.visible = false;
  {
    const q = new Lot();
    for (const s of [0, 1]) {
      q.bo(9.2, 0.3, 0.14, BL, -1.1, 0.75, s * 32);
      rep(13, (i) => q.bo(0.34, 0.31, 0.16, R, -5.2 + i * 0.68, 0.75, s * 32));
      for (const x of [-5.6, 3.4]) q.bo(0.12, 0.85, 0.12, FE, x, 0, s * 32).bl(0.13, OR, x, 1.2, s * 32, 8, 1);
    }
    q.fin(gBar);
  }
  const vagues = new T.InstancedMesh(
    new T.SphereGeometry(1, 10, 6),
    new T.MeshLambertMaterial({ color: "#dcebf2" }),
    40,
  );
  vagues.frustumCulled = false;
  vagues.count = 0;
  S.add(vagues);
  /* une case se voit si aucun bâtiment ne se dresse entre elle et la caméra de départ, placée au sud-est */
  const pris = (E, x, z) =>
      x >= 0 &&
      z >= 0 &&
      x < N &&
      z < N &&
      E.g[z * N + x] < 0 &&
      E.bats.some((b) => b.id == -E.g[z * N + x] && b.k != "arb"),
    enVue = (E, x, z) => {
      for (let k = 1; k < 4; k++)
        if (pris(E, x + k, z + k) || (k < 3 && (pris(E, x + k - 1, z + k) || pris(E, x + k, z + k - 1)))) return 0;
      return 1;
    };
  /* le point de rassemblement : les cases libres et visibles les plus proches du bâtiment, à deux cases du feu */
  const rassemble = (E, I, B) => {
    if (I.b === raB && raL) return raL;
    const n = SERV[B.k].t || 2,
      L = [],
      mx = B.x + n / 2,
      mz = B.z + n / 2;
    for (let z = E.ile.z0; z <= E.ile.z1; z++)
      for (let x = E.ile.x0; x <= E.ile.x1; x++)
        if (!E.g[z * N + x]) L.push([Math.hypot(x + 0.5 - mx, z + 0.5 - mz) + (enVue(E, x, z) ? 0 : 40), x, z]);
    L.sort((a, b) => a[0] - b[0]);
    const c = L.find((l) => l[0] > n / 2 + 1.2) || L[0];
    raB = I.b;
    return (raL = c
      ? L.sort(
          (a, b) =>
            Math.hypot(a[1] - c[1], a[2] - c[2]) +
            (a[0] >= 40 ? 9 : 0) -
            Math.hypot(b[1] - c[1], b[2] - c[2]) -
            (b[0] >= 40 ? 9 : 0),
        )
          .slice(0, 6)
          .map((l) => l[2] * N + l[1])
      : []);
  };
  let raB = null,
    raL = null;
  /* les engins des pompiers et le jet d'eau */
  const camion = () => {
      const q = new Lot();
      q.bo(1.15, 0.95, 2.7, R, 0, 0.3, -0.35)
        .bo(1.1, 0.8, 0.95, R, 0, 0.3, 1.5)
        .bo(1.12, 0.36, 0.5, "#6f8bb5", 0, 0.72, 1.62)
        .bo(1.21, 0.14, 3.6, BL, 0, 0.42, 0.12)
        .bo(0.5, 0.12, 3.3, "#d2d1cc", 0, 1.34, -0.3);
      rep(7, (i) => q.bo(0.62, 0.06, 0.08, "#8d8b85", 0, 1.44, -1.8 + i * 0.48));
      for (const a of [-0.5, 0.5])
        for (const b of [-1.1, 1.3]) q.geo(new T.CylinderGeometry(0.27, 0.27, 0.18, 14), FE, a, 0.27, b, 0, 0, 1.57);
      const o = q.fin(new T.Group(), 0),
        g = new T.Mesh(new T.BoxGeometry(0.8, 0.16, 0.22), new T.MeshBasicMaterial({ color: "#3d8bff" }));
      g.position.set(0, 1.2, 1.5);
      o.add(g);
      o.visible = false;
      S.add(o);
      return { o, g, x: 0, z: 0, r: Math.PI, f: null };
    },
    CAM = [camion(), camion()];
  const jet = new T.InstancedMesh(new T.SphereGeometry(0.13, 6, 5), new T.MeshBasicMaterial({ color: "#dff1fa" }), 70);
  jet.frustumCulled = false;
  jet.count = 0;
  S.add(jet);
  let tCam = 0;
  function secours(E, I, t) {
    const d = Math.min(0.1, Math.max(0, t - tCam));
    tCam = t;
    const zp = (E.ile.z1 + 1) * P,
      on = I && I.arr != null && I.vrai && I.m > I.arr - 7;
    jet.count = 0;
    CAM.forEach((c, n) => {
      if (!on && !c.f) {
        c.o.visible = false;
        return;
      }
      if (on && !c.f) {
        const B = E.bats.find((z) => z.id == I.b);
        if (!B) return;
        const L = versPorte(E, B);
        let j = L.length - 1;
        while (j > 1 && !enVue(E, L[j] % N, (L[j] / N) | 0)) j--;
        const C = L.slice(0, Math.max(1, j + 1 - n * 2));
        c.x = CO + AE;
        c.z = zp + 30 + n * 5;
        c.r = Math.PI;
        c.f = [[CO + AE, zp + 1.2], [CO + LAL, zp + 0.7], ...C.map((q, i) => droite(i ? C[i - 1] : q + N, q, 0.1))];
        c.v = Math.PI;
      }
      if (!I) {
        c.f = null;
        raB = raL = null;
        c.o.visible = false;
        return;
      }
      let m = d * 7 * (E.vit ? 1 : 0);
      while (m > 0 && c.f.length) {
        const [x, z] = c.f[0],
          dx = x - c.x,
          dz = z - c.z,
          l = Math.hypot(dx, dz);
        if (l > 0.01) c.v = Math.atan2(dx, dz);
        if (l <= m) {
          c.x = x;
          c.z = z;
          m -= l;
          c.f.shift();
        } else {
          c.x += (dx / l) * m;
          c.z += (dz / l) * m;
          m = 0;
        }
      }
      let q = c.v - c.r;
      q = Math.atan2(Math.sin(q), Math.cos(q));
      c.r += q * Math.min(1, d * 7);
      c.o.visible = true;
      c.o.position.set(c.x, 0.04, c.z);
      c.o.rotation.y = c.r;
      c.g.material.color.set(Math.sin(t * 13 + n * 2) > 0 ? "#3d8bff" : "#d6e8ff");
    });
    const b = I && BAT.get(I.b);
    if (I?.at && !I.fini && b) {
      const p = b.g.position;
      let k = 0;
      CAM.forEach((c, n) =>
        rep(35, (i) => {
          const u = (t * 0.9 + i / 35) % 1;
          M4.makeScale(1 + u, 1 + u, 1 + u).setPosition(
            c.x + (p.x - c.x) * u,
            1.5 + (b.H - 0.6) * u + Math.sin(u * 3.14) * 2.2,
            c.z + (p.z - c.z) * u,
          );
          jet.setMatrixAt(k++, M4);
        }),
      );
      jet.count = k;
      jet.instanceMatrix.needsUpdate = true;
    }
  }
  /* ceux que l'on a sortis : allongés ou debout, entre le bâtiment et le pont, avec un soignant pour quatre */
  function dehors(E, I, t) {
    if (!I || !I.de) return;
    const B = E.bats.find((z) => z.id == I.b);
    if (!B) return;
    const L = rassemble(E, I, B);
    if (!L.length) return;
    const n = Math.min(36, I.de);
    for (let i = 0; i < n; i++) {
      const c = L[Math.min(L.length - 1, (i / 6) | 0)],
        x = ((c % N) + 0.5) * P + ((i % 3) - 1) * 0.7,
        z = (((c / N) | 0) + 0.5) * P + ((((i / 3) | 0) % 2) - 0.5) * 0.95;
      i % 3 == 1 ? porteur(x, z, 1.2 + i, 0, i) : qui(x, z, i * 1.7, { ...allure(i * 7 + 2), v: "#e9e4d6" }, 0);
      clic(x, z, { t: "evac", i });
    }
  }
  const ALE = alerte(S, P);
  function sinistres(E, op, t) {
    secours(E, op.inc, t);
    ALE.image(E.cs?.pl ? RIEN : E, t, !dans);
    const I = op.inc,
      b = op.feu && BAT.get(op.feu),
      nf = I ? Math.max(2, Math.round(14 * Math.min(1, 0.25 + I.I / 60))) : 14,
      kf = I ? 0.45 + Math.min(1.5, I.I / 42) : 1,
      nfu = I ? Math.round(32 * Math.min(1, 0.2 + (I.S + I.I) / 70)) : 32;
    fumee.count = b ? 46 : 0;
    if (b) {
      const p = b.g.position;
      rep(46, (i) => {
        if (i < 14) {
          const a = i * 2.4,
            r = (0.4 + (i % 5) * 0.3) * (I ? 0.6 + I.I / 110 : 1),
            k = i < nf ? (0.5 + Math.abs(Math.sin(t * 6 + i)) * 0.7) * kf : 0.001;
          M4.makeScale(0.34 * k, 0.8 * k, 0.34 * k).setPosition(
            p.x + Math.cos(a) * r,
            b.H + 0.4 + k * 0.4,
            p.z + Math.sin(a) * r,
          );
        } else {
          const k = (t * 0.16 + i * 0.031 * 1.7) % 1,
            r = i - 14 < nfu ? (0.5 + k * 1.7) * (I ? 0.6 + I.S / 120 : 1) : 0.001;
          M4.makeScale(r, r * 0.8, r).setPosition(
            p.x + Math.sin(i * 2.1) * 0.7 + k * 4,
            b.H + 1 + k * 9,
            p.z + Math.cos(i * 1.7) * 0.7 - k * 2,
          );
        }
        fumee.setMatrixAt(i, M4);
      });
      fumee.instanceMatrix.needsUpdate = true;
    }
    const z1 = (E.ile.z1 + 1) * P;
    gBar.visible = !!op.tempete;
    gBar.position.z = z1 + 1.5;
    vagues.count = op.tempete ? 40 : 0;
    if (op.tempete) {
      rep(40, (i) => {
        const k = (t * 0.32 + hach(i, 21)) % 1,
          z = z1 + 3 + hach(i, 22) * 29,
          s = 0.5 + hach(i, 23) * 0.9,
          h = Math.sin(k * 3.14);
        M4.makeScale(s * 1.7, Math.max(0.01, h * s * 1.1), s).setPosition(CO - 8.5 + k * 14, -0.7 + h * 0.8, z);
        vagues.setMatrixAt(i, M4);
      });
      vagues.instanceMatrix.needsUpdate = true;
    }
  }
  /* le piquet de grève, le long des parapets, à l'entrée du pont */
  const gPiq = groupe(CO, 0.05, 0, S);
  gPiq.visible = false;
  {
    const q = new Lot();
    [
      ["#c22d25", -1, 1.4],
      ["#e08a1e", 1, 2],
      ["#6a3f9c", -1, 3.4],
      ["#2f6fb5", 1, 4.1],
      ["#197754", -1, 5.3],
    ].forEach(([c, s, z]) =>
      q
        .bo(0.07, 2.3, 0.07, "#8a4b12", s < 0 ? -5.45 : -3.4, 0.2, z)
        .bo(0.1, 0.62, 1.25, c, s < 0 ? -5.45 : -3.4, 2.2, z)
        .bo(0.12, 0.1, 0.9, BL, s < 0 ? -5.45 : -3.4, 2.55, z)
        .bo(0.12, 0.1, 0.6, BL, s < 0 ? -5.45 : -3.4, 2.38, z),
    );
    q.cy(0.3, 0.55, "#44443f", -3.6, 0, 6.4, 0.34, 8)
      .bl(0.24, OR, -3.6, 0.7, 6.4, 7, 1)
      .bl(0.15, J, -3.6, 0.95, 6.4, 6, 1);
    q.fin(gPiq);
  }
  const PQ = [
    "#c22d25",
    "#ffffff",
    "#e08a1e",
    "#8fd0c4",
    "#6a3f9c",
    "#ffffff",
    "#2f6fb5",
    "#8fd0c4",
    "#197754",
    "#ffffff",
  ];
  function piquet(t, zp) {
    PQ.forEach((c, i) => {
      const s = i % 2 ? 1 : -1,
        z = zp + 1 + (i >> 1) * 1.05 + (i % 2) * 0.4;
      qui(
        CO + (s < 0 ? -5.15 : -3.6),
        z,
        1.57,
        { ...allure(i * 13 + 4), v: c, canne: 0 },
        Math.max(0, Math.sin(t * 3 + i * 1.7)) * 0.12,
      );
      clic(CO + (s < 0 ? -5.15 : -3.6), z, { t: "piquet", i });
    });
  }
  const MQ = marques(S, P);
  let chem = [],
    cheK = "";
  const CIT = dans ? null : citoyens(S),
    VER = vert(S);
  /* une place libre pour un objet de la transition écologique : au sol, hors des allées, près du service concerné, et pas cachée derrière un mur */
  const PRES = {
    soins: ["bloc", "chir", "anes"],
    ener: ["log", "tech"],
    traj: ["gal"],
    repas: ["log", "med"],
    dech: ["log", "urg"],
  };
  const libreV = (E) => (w, pr, k) => {
    const B = E.bats.filter((b) => b.k != "arb"),
      n = k.replace(/\d/, ""),
      b = B.find((b) => PRES[n]?.includes(b.k)) || B[k.length % B.length] || { x: 12, z: 12 },
      bati = (x, z) => B.some((b) => x >= b.x && z >= b.z && x < b.x + 3 && z < b.z + 3);
    let m = null;
    for (let z = E.ile.z0; z <= E.ile.z1 - w + 1; z++)
      for (let x = E.ile.x0; x <= E.ile.x1 - w + 1; x++) {
        let ok = 1;
        for (let j = 0; j < w && ok; j++)
          for (let i = 0; i < w && ok; i++)
            if (
              E.g[(z + j) * N + x + i] !== 0 ||
              pr.has(x + i + "," + (z + j)) ||
              bati(x + i, z + j) ||
              partenaires(E).some(
                (p) => p.x != null && x + i >= p.x && x + i < p.x + TP && z + j >= p.z && z + j < p.z + TP,
              ) ||
              terrains(E).some((p) => x + i >= p.x && x + i < p.x + coteT(p) && z + j >= p.z && z + j < p.z + coteT(p))
            )
              ok = 0;
        if (!ok) continue;
        let c = 0;
        for (let q = 0; q < 4; q++) c += bati(x + w + q, z + q) + bati(x + q, z + w + q) + bati(x + w + q, z + w + q);
        const v = Math.hypot(x - b.x - 1, z - b.z - 1) + c * 3;
        if (!m || v < m[2]) m = [x, z, v];
      }
    return m;
  };
  /* la voiture et sa banderole, sur la pelouse près du pont */
  const gObj = groupe((PONT - 4.6) * P, 0.02, 0, S);
  gObj.visible = false;
  {
    const v = auto(V);
    v.rotation.y = 0.7;
    gObj.add(v);
    const b = new T.Mesh(new T.BoxGeometry(5.4, 1.5, 0.12), new T.MeshLambertMaterial({ color: BL }));
    b.position.set(-0.4, 1.7, -1.5);
    b.rotation.y = 0.35;
    gObj.add(b);
    for (const x of [-2.6, 2.6]) {
      const q = new T.Mesh(new T.CylinderGeometry(0.09, 0.09, 2.6, 6), new T.MeshLambertMaterial({ color: FE }));
      q.position.set(-0.4 + x * Math.cos(0.35), 1.2, -1.5 - x * Math.sin(0.35));
      gObj.add(q);
    }
    rep(5, (i) => {
      const q = new T.Mesh(new T.BoxGeometry(0.62, 0.2, 0.05), new T.MeshLambertMaterial({ color: R }));
      q.position.set(-2 + i * 0.95, 0, 0.09);
      b.add(q);
    });
  }
  const gFan = groupe(0, 0, 0, S),
    tri = (L) =>
      [L[0], L[0], L[1], L[1], L[2], L[2]].map(
        (c) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.78 }),
      ),
    mOui = tri(["#3a9576", "#6cc9a4", "#2b7a60"]),
    mNon = tri(["#a8261f", "#dd5148", "#8a1d17"]),
    mTrace = new T.MeshBasicMaterial({ color: J, transparent: true, opacity: 0.8 });
  function fantome(f) {
    vide(gFan);
    if (!f) return;
    arcs(f);
    const m = f.ok ? mOui : mNon;
    /* le tablier du second pont */ if (f.axe) {
      const A = axe(null, f.axe),
        z0 = A.e ? A.oz - 1.6 : A.oz,
        l = 33 * P - z0;
      for (const [w, d, x, z] of [[3.2, l, A.X, z0 + l / 2], ...(A.e ? [[2, 3.2, A.ox + 1, A.oz]] : [])]) {
        const q = new T.Mesh(new T.BoxGeometry(w, 0.2, d), m);
        q.position.set(x, -0.1, z);
        gFan.add(q);
      }
    }
    if (f.ponton) {
      const l = new Lot(),
        g = groupe(0, 0, 0, gFan);
      PNT.ponton(l, f.ponton);
      l.fin(g);
      EN.pose(g, f.ponton);
      if (!f.ok)
        g.traverse((o) => {
          if (o.isMesh) o.material = m;
        });
    }
    if (f.k == "arb") {
      const q = new T.Mesh(new T.BoxGeometry(P * 0.98, 0.05, P * 0.98), m),
        l = new Lot(),
        g = groupe((f.x + 0.5) * P, 0.06, (f.z + 0.5) * P, gFan);
      q.position.set((f.x + 0.5) * P, 0.06, (f.z + 0.5) * P);
      gFan.add(q);
      dessineJ(l, f.mod, Math.max(0, m0), MOIS[Math.max(0, m0)]);
      l.fin(g);
      g.rotation.y = ((f.rot || 0) * Math.PI) / 2;
    } else if (f.k) {
      const t = SERV[f.k].t,
        h = f.k == "arb" ? 1.4 : etages(f.k, 1) + 0.9,
        q = new T.Mesh(new T.BoxGeometry(t * P - 0.5, h, t * P - 0.5), m);
      q.position.set((f.x + t / 2) * P, h / 2 + 0.05, (f.z + t / 2) * P);
      gFan.add(q);
    } else {
      const q = new T.Mesh(new T.BoxGeometry(P * (f.n || 1) - 0.09, 0.16, P * (f.n || 1) - 0.09), m);
      q.position.set((f.x + (f.n || 1) / 2) * P, 0.12, (f.z + (f.n || 1) / 2) * P);
      gFan.add(q);
    }
    for (const c of f.trace || []) {
      const q = new T.Mesh(new T.BoxGeometry(P * 0.9, 0.1, P * 0.9), mTrace);
      q.position.set(((c % N) + 0.5) * P, 0.1, (((c / N) | 0) + 0.5) * P);
      gFan.add(q);
    }
  }
  /* les arcs vers les services partenaires : verts tout près, jaunes plus loin, rouges quand le trajet garde un lit occupé */
  const mArc = {
    p: new T.MeshBasicMaterial({ color: V2 }),
    m: new T.MeshBasicMaterial({ color: J }),
    l: new T.MeshBasicMaterial({ color: R }),
  };
  function arcs(f) {
    if (!f.ok || !f.liens) return;
    const t = SERV[f.k].t,
      A = new T.Vector3((f.x + t / 2) * P, etages(f.k, 1) + 1, (f.z + t / 2) * P);
    for (const { id, d } of f.liens) {
      const b = BAT.get(id);
      if (!b) continue;
      const Z = b.g.position,
        m = mArc[d <= 5 ? "p" : d <= 10 ? "m" : "l"],
        h = 2.5 + A.distanceTo(Z) * 0.12;
      let u = null;
      for (let i = 0; i <= 12; i++) {
        const q = i / 12,
          w = new T.Vector3(A.x + (Z.x - A.x) * q, A.y + (b.H - A.y) * q + h * 4 * q * (1 - q), A.z + (Z.z - A.z) * q);
        if (u) {
          const e = w.clone().sub(u),
            l = e.length(),
            c = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, l, 8), m);
          c.position.copy(u).addScaledVector(e, 0.5);
          c.quaternion.setFromUnitVectors(HAUT, e.normalize());
          gFan.add(c);
        }
        u = w;
      }
    }
  }
  const cadre = new T.Mesh(new T.BoxGeometry(1, 0.05, 1), new T.MeshBasicMaterial({ color: FE }));
  cadre.visible = false;
  S.add(cadre);

  /* ---------- la souris */
  const rivalSous = (e) => {
    for (const V of RV)
      if (V?.S.visible) {
        const b = V.batDe(e);
        if (b != null) return b;
      }
    return null;
  };
  const ray = new T.Raycaster(),
    PLAN = new T.Mesh(new T.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ visible: false }));
  PLAN.position.set(26, 0, 26);
  S.add(PLAN);
  let ax = 0,
    ay = 0,
    bas = 0;
  /* le patient sous la souris, et le repère au-dessus de celui qu'on suit */
  const repere = new T.Mesh(new T.ConeGeometry(0.34, 0.7, 4), new T.MeshBasicMaterial({ color: J }));
  repere.rotation.x = Math.PI;
  repere.visible = false;
  S.add(repere);
  const suit = (id) => {
    suivi = id;
  };
  const patient = (e) => {
    const r0 = toile.getBoundingClientRect(),
      proche = (L, m0, h) => {
        let b = null,
          m = m0;
        for (const [X, Z, q] of L) {
          const [x, y] = ecran(X, h, Z),
            d = Math.hypot(x - e.clientX + r0.left, y - e.clientY + r0.top);
          if (d < m) {
            m = d;
            b = q;
          }
        }
        return [b, m];
      };
    if (enBas) return proche(CLIC, 24, 0.6)[0] || 0;
    const id = malade(e);
    const rayon = INT.actif() ? 30 : batDe(e) ? 12 : Math.min(26, Math.max(16, C.zoom * 13)),
      [q, d] = proche(
        INT.actif()
          ? INT.agents()
          : [
              ...CLIC,
              ...VEH.filter((v) => v.e == 2 || !v.id).map((v) => [v.x, v.z, { t: "amb" }]),
              ...VOI.filter((v) => v.o.visible && v.s != 4).map((v) => [
                v.o.position.x,
                v.o.position.z,
                { t: v.i == 3 ? "bus" : v.i == 5 ? "velo" : "auto", i: v.i },
              ]),
            ],
        rayon,
        0.6,
      );
    return q && (!id || d < id[1]) ? q : id ? id[0] : 0;
  };
  const malade = (e) => {
    const r = toile.getBoundingClientRect();
    let b = 0,
      m = (!INT.actif() && batDe(e) ? 12 : 20) * (tel ? 1.3 : 1);
    if (INT.actif()) {
      m = 34;
      for (const [id, X, Z] of INT.points()) {
        const [x, y] = ecran(X, 0.6, Z),
          d = Math.hypot(x - e.clientX + r.left, y - e.clientY + r.top);
        if (d < m) {
          m = d;
          b = id;
        }
      }
      return b ? [b, m] : null;
    }
    for (const [id, q] of [...PM, ...VEH.filter((v) => v.id && v.e < 2).map((v) => [v.id, v])]) {
      const [x, y] = ecran(q.X ?? q.x, 0.8, q.Z ?? q.z),
        d = Math.hypot(x - e.clientX + r.left, y - e.clientY + r.top);
      if (d < m) {
        m = d;
        b = id;
      }
    }
    return b ? [b, m] : null;
  };
  const vise = (e) => {
    const r = toile.getBoundingClientRect();
    ray.setFromCamera(
      new T.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2),
      C,
    );
  };
  let PT = null;
  const caseDe = (e) => {
      vise(e);
      const h = ray.intersectObject(PLAN)[0];
      PT = h ? [h.point.x, h.point.z] : null;
      return h ? [Math.floor(h.point.x / P), Math.floor(h.point.z / P)] : null;
    },
    batDe = (e) => {
      vise(e);
      return ray.intersectObjects(CIB)[0]?.object.userData.b ?? null;
    };
  /* au doigt : un second doigt annule le geste du premier, et rien ne se peint avant un vrai mouvement */
  if (!dans && tel) {
    const D = new Set();
    let dep = null;
    const loin = (e) => Math.hypot(e.clientX - ax, e.clientY - ay);
    toile.addEventListener("pointerdown", (e) => {
      if (e.isPrimary) D.clear();
      D.add(e.pointerId);
      if (D.size > 1) {
        bas = 0;
        dep = null;
        return;
      }
      ax = e.clientX;
      ay = e.clientY;
      bas = 1;
      dep = e;
    });
    toile.addEventListener("pointermove", (e) => {
      if (!bas) return;
      if (dep) {
        if (loin(e) < 9) return;
        bouge?.(caseDe(dep), 1, dep);
        dep = null;
      }
      bouge?.(caseDe(e), 2, e);
    });
    addEventListener("pointerup", (e) => {
      D.delete(e.pointerId);
      if (bas && dep && e.target == toile) {
        bouge?.(caseDe(e), 1, e);
        bouge?.(caseDe(e), 3, e);
        touche?.(caseDe(e), batDe(e), e, patient(e), null);
      } else if (bas) bouge?.(caseDe(e), 3, e);
      bas = 0;
      dep = null;
    });
    addEventListener("pointercancel", (e) => {
      D.delete(e.pointerId);
      bas = 0;
      dep = null;
    });
    /* sans cela, le même appui « clique » aussi sur la fiche qui vient de s'ouvrir sous le doigt */
    toile.addEventListener(
      "touchend",
      (e) => {
        if (e.cancelable) e.preventDefault();
      },
      { passive: false },
    );
    toile.addEventListener("contextmenu", (e) => e.preventDefault());
  } else if (!dans) {
    toile.addEventListener("pointerdown", (e) => {
      ax = e.clientX;
      ay = e.clientY;
      bas = e.button == 0 ? 1 : 0;
      if (bas) bouge?.(caseDe(e), 1, e);
    });
    toile.addEventListener("pointermove", (e) => {
      bouge?.(caseDe(e), bas ? 2 : 0, e);
      if (!e.buttons) survol?.(batDe(e), e);
    });
    addEventListener("pointerup", (e) => {
      if (bas) bouge?.(caseDe(e), 3, e);
      if (bas && e.target == toile && Math.hypot(e.clientX - ax, e.clientY - ay) < 6 && e.button == 0)
        touche?.(
          caseDe(e),
          batDe(e),
          e,
          patient(e),
          rivalSous(e),
          RV.findIndex((V) => V?.S.visible && V.batDe(e) != null),
        );
      bas = 0;
    });
    toile.addEventListener("dblclick", (e) => {
      if (e.button == 0) double?.(batDe(e));
    });
    toile.addEventListener("contextmenu", (e) => e.preventDefault());
  }

  /* ---------- l'image */
  let larg = 1,
    haut = 1,
    der = 0,
    T0 = 0;
  const VV = new T.Vector3();
  let but = null;
  const taille = (w, h) => {
    larg = w;
    haut = h;
    W.setSize(w, h, false);
    const D = 20,
      a = w / h,
      k = a > 1.5 ? 1 : (1.5 / a) * 0.9;
    C.top = D * k;
    C.bottom = -D * k;
    C.left = -D * a * k;
    C.right = D * a * k;
    C.updateProjectionMatrix();
    if (tel && C.view?.enabled) C.setViewOffset(w, h, dec, decV, w, h);
  };
  const ecran = (x, y, z) => {
    VV.set(x, y, z).project(C);
    return [((VV.x + 1) / 2) * larg, ((1 - VV.y) / 2) * haut];
  };
  if (!dans) C.zoom = tel ? 2.1 : 1.3;
  let ips = 0;
  const cpt = { n: 0, t: 0, e: 0 };
  function regle(ms) {
    cpt.n++;
    if (!cpt.t) {
      cpt.t = ms;
      return;
    }
    const d = ms - cpt.t;
    if (d < 2000) return;
    const f = (cpt.n * 1000) / d;
    cpt.n = 0;
    cpt.t = ms;
    if (d < 5000) ips = Math.round(f);
    if (d < 5000 && f < (tel ? 26 : 40) && net > 1 && cpt.e < 3) {
      cpt.e++;
      net = Math.max(1, net - 0.35);
      W.setPixelRatio(net);
      W.setSize(larg, haut, false);
    }
  }
  let tv = 0,
    basB = false,
    tB = -9;
  function image(E, ms, op = {}) {
    const t = (T0 = ms / 1000);
    HORL.value = calme ? 0 : t;
    const dt = lim(t - der, 0, 0.08);
    der = t;
    if (op.sous) {
      cache = 0;
      niveau(1);
      enSous(E, t, dt, op);
      cadrage(E, op, t, dt);
      W.render(SOUS.S, C);
      if (!calme) regle(ms);
      return;
    }
    if (!dans) niveau(0);
    place(E);
    ile(E);
    milieu(E);
    samu(E, t);
    parcelles(E);
    projets(E, t);
    if (!dans) voisine(E, t);
    sol(E);
    batiments(E, op.vue);
    if (dans) nv = op.nv;
    else {
      /* coupure de courant : la nuit tombe sur l'île, les lumières qui restent se voient */
      const noir = E.cs?.k == "courant" && !E.cs.fini ? 0.9 : 0;
      nv += (Math.max(noir, op.nuit ?? (calme ? 0 : Math.max(FET.nuit(), nuitDe(E)))) - nv) * Math.min(1, dt * 3);
      lumiere(t);
    }
    if (op.tempete && !ferme) {
      ARR.length = 0;
    }
    gPiq.visible = !!op.piquet && !op.tempete;
    gPiq.position.z = (E.ile.z1 + 1) * P;
    ferme = !!op.tempete;
    cache = op.flux && !INT.actif() ? (E.ile.z1 + 1) * P : 0;
    gens(E, t, dt, op.vit || 0);
    if (op.anime) {
      tv += dt;
      phase = (phase + Math.min(dt / 45, (dt * (op.vit || 0)) / 84)) % 1;
    }
    const zp1 = (E.ile.z1 + 1) * P,
      dv = op.anime ? dt * Math.sqrt(pas) : 0;
    quais(E);
    embarc(E, tv, op.tempete);
    relMer(E, t, op);
    viseesV = visees(E);
    nVoi = Math.min(VOI.length, RUA.combien(E));
    RAL = RUA.allures(E);
    gBre.visible = !RUA.bretelle(E);
    if (AVN.image(E, CO, { lit: op.tj && !INT.actif(), d: dt * (op.anime ? 1 : 0), t, cache: INT.actif() })) ombres();
    lignes(E, op, dv * 2.6, zp1 + 5.6, zp1);
    for (const v of VOI) roule(v, dv * 2.6, zp1 + 5.6, zp1);
    voie1(E, op, dv * 2.6);
    if (CITE && op.ville) {
      op.ville.pr = LT.prop ? op.ville.moi : -1;
      op.ville.b1 = v1C && v1C != "amb" ? op.ville.moi : -1;
      op.ville.m = mois(E);
      CITE.maj(op.ville, A2?.X);
      CITE.G.visible = !INT.actif();
      CITE.anime(
        dt,
        !!op.anime && !!op.vit,
        [[E, CO], ...(op.autres || (op.autre ? [op.autre] : [])).map((a, i) => [a?.E, RV[i]?.axeCO()])]
          .filter((z) => z[0] && z[1] && RUA.pieton(z[0]))
          .map((z) => z[1]),
      );
      CIT.G.visible = !INT.actif() && !op.flux;
      const p2 = A2?.X || 0,
        vi = op.ville,
        c0 = [vi.duo, vi.moi, p2].join();
      if (cheK != c0) {
        cheK = c0;
        chem = chemin(vi.duo, vi.moi, p2);
      }
      CIT.image({ ...op.cit, cle: c0 }, lieu, parcellesV(vi.duo), chem, t, !INT.actif() && !op.flux && !op.tempete);
    }
    SIN?.(INT.actif() || op.flux || E.cs?.pl ? RIEN : E, t, calme);
    EAU?.image(INT.actif() ? RIEN : E, t, calme);
    PLA?.image(INT.actif() ? RIEN : E, t, calme);
    VER.image(E, libreV(E));
    VER.G.visible = !INT.actif();
    for (const [, o] of BAT) {
      if (o.pres) o.pres.visible = C.zoom > ZP;
      if (o.grue) o.grue.userData.t.rotation.y = Math.sin(tv * 0.35 + o.g.position.x) * 1.2 + 2.4;
      const k = lim((t - o.nait) * 3),
        e = k < 1 ? 1 + Math.sin(k * 3.14) * 0.12 : 1;
      const bB = INT.actif() ? 1 : op.flux ? 0.14 : op.plat ? 0.3 : 1;
      o.sy = (o.sy ?? 1) + (bB - (o.sy ?? 1)) * (calme ? 1 : Math.min(1, dt * 6));
      o.g.scale.set(1, (k < 1 ? Math.max(0.05, k) * e : 1) * o.sy, 1);
    }
    if (!!(op.flux || op.plat) != basB) {
      basB = !!(op.flux || op.plat);
      tB = t;
    }
    if (t - tB < 1.2) ombres();
    if (!dans)
      BATO.forEach((o, i) => {
        if (o.mv != merV) {
          o.mv = merV;
          const [x, z] = MER.proche(
            E.mid ? [N > 50 ? 170 : 116, -26, 56][i] : [84, -26, 62][i],
            E.mid ? [30, 40, 64][i] : [30, 40, 78][i],
            3.2,
          );
          o.position.x = x;
          o.position.z = z;
        }
        o.position.y = -1.12 + Math.sin(t * 1.1 + i) * 0.12;
        o.rotation.z = Math.sin(t * 0.9 + i) * 0.05;
      });
    ec.forEach(([x, z, d], i) => {
      M4.makeScale(Math.max(0.01, Math.sin(t * 0.7 + d)), 1, 1).setPosition(x + Math.sin(t * 0.2 + d), -1.27, z);
      ecume.setMatrixAt(i, M4);
    });
    ecume.instanceMatrix.needsUpdate = true;
    rep(7, (i) => {
      const a = t * 0.16 + i * 0.14,
        r = 22 + (i % 3) * 1.5;
      M4.compose(
        VA.set(CX.x + Math.cos(a) * r, 13 + Math.sin(t * 0.6 + i) * 0.5, CX.z + Math.sin(a) * r),
        QA.setFromAxisAngle(HAUT, -a),
        SA.set(1, 1 + Math.sin(t * 9 + i) * 0.9, 1),
      );
      oi.setMatrixAt(i, M4);
    });
    oi.instanceMatrix.needsUpdate = true;
    const orage = op.tempete;
    if (orage != orage0) {
      orage0 = orage;
      meteo(orage ? -1 : m0);
    }
    chute.visible = !dans && !INT.actif();
    chute.position.set(O.target.x - 27, 0, O.target.z - 33);
    if (CH && !dans && !calme) {
      const [n, l, h, v] = CH;
      rep(n, (i) => {
        const [x, y, z, d] = ct[i],
          Y = 24 - ((y + t * v * (1 + 0.2 * Math.sin(d))) % 24);
        M4.compose(
          VA.set(x + (v > 9 ? 0 : Math.sin(t * 0.8 + d) * 0.8), Y - 1, z),
          QA.setFromAxisAngle(HAUT, v > 9 ? 0 : t + d),
          SA.set(l, h, l),
        );
        chute.setMatrixAt(i, M4);
      });
      chute.instanceMatrix.needsUpdate = true;
    }
    {
      const u = E.heli && E.t >= E.heli && E.bats.find((b) => b.k == "urg"),
        o = u && BAT.get(u.id);
      gHel.visible = !!o && INT.actif()?.id != u.id;
      if (o) gHel.position.set(o.g.position.x, o.H, o.g.position.z);
    }
    if (heliB && BAT.has(heliB)) {
      const k = (t - heliT) / 9,
        o = BAT.get(heliB),
        p = o.g.position;
      if (k < 1) {
        const y = k < 0.4 ? ease(1 - k / 0.4) : k < 0.6 ? 0 : ease((k - 0.6) / 0.4);
        helico.visible = true;
        helico.position.set(p.x + y * 46 * (k < 0.5 ? 1 : -1), o.H + (gHel.visible ? 1.5 : 1.7) + y * 13, p.z - y * 30);
        helico.rotation.y = k < 0.5 ? -1.9 : 2;
        helico.userData.p.rotation.y += dt * 28;
      } else {
        heliB = null;
        helico.visible = false;
      }
    }
    {
      let n = 0;
      for (const [, o] of BAT)
        if (o.fete && t - o.fete < 3.2 && n < 90) {
          const k = t - o.fete;
          rep(45, (i) => {
            if (n >= 90) return;
            const a = i * 2.4,
              r = (0.8 + (i % 7) * 0.35) * k * 1.7;
            M4.compose(
              VA.set(
                o.g.position.x + Math.cos(a) * r,
                o.H + 0.5 + (4 + (i % 5)) * k - 3.2 * k * k,
                o.g.position.z + Math.sin(a) * r,
              ),
              QA.setFromAxisAngle(HAUT, t * 5 + i),
              SA.set(1.3, 1.3, 1.3),
            );
            conf.setMatrixAt(n++, M4);
          });
        }
      conf.count = n;
      if (n) conf.instanceMatrix.needsUpdate = true;
    }
    {
      const A = INT.actif(),
        I = A && BAT.get(A.id);
      for (const [id, o] of BAT) {
        if (!I) {
          o.g.visible = true;
          continue;
        }
        const x = o.g.position.x - I.g.position.x,
          z = o.g.position.z - I.g.position.z,
          vx = C.position.x - O.target.x,
          vz = C.position.z - O.target.z,
          n = Math.hypot(vx, vz) || 1,
          dv = (x * vx + z * vz) / n;
        o.g.visible = id != A.id && !(dv > 1 && Math.hypot(x, z) < 13);
      }
    }
    if (dans);
    else if (calme || INT.actif() || op.flux) FET.cache();
    else FET.image(E, t, { vu: !op.couvert && !op.curio, c: [O.target.x, O.target.z], tempete: op.tempete });
    if (!dans)
      BIZ.image(
        E,
        op.autre?.E,
        { vu: !INT.actif() && !op.flux, curio: op.curio, ag: op.ag, agL: op.agL, ags: op.ags },
        dt,
        t,
      );
    duoV(E, op.duo, t);
    MQ.image(E, t, clic, !INT.actif() && !op.flux);
    if (!dans) MQ.ronde(E, op.gar, maison(E), t, !INT.actif() && !op.flux && !op.tempete);
    RUB.image(E, op.flux, 0, op.type, t, op.fb);
    gObj.visible = !!op.objet;
    gCar.visible = !!op.car;
    /* pendant une crise, rien ne distrait de l'accident */ gMois.visible = !E.cs || !!E.cs.fini;
    sinistres(E, op, t);
    for (const v of VOI) v.o.visible = !!v.s && v.s != 4 && !op.car && !op.tempete && !tramV(v);
    if (op.car || op.tempete) for (const R0 of LT.r) for (const g of R0) g.visible = false;
    gCar.position.z = (E.ile.z1 + 1) * P + 9;
    gEau.visible =
      ((!E.eau && E.t >= 2 * 364 + 118) || (E.cartes || []).some((c) => c.k == "eau")) &&
      [2, 3, 4].every((i) => !E.g[E.ile.z1 * N + PONT + i]);
    if (E.mid) {
      const m = maison(E, 1);
      VOIS[0] = ((m.x0 + m.x1 + 1) / 2) * P;
      VOIS[1] = ((m.z0 + m.z1 + 1) / 2) * P;
    } else {
      VOIS[0] = (E.ile.x1 + 1) * P + 16.7;
      VOIS[1] = 43.5;
      gVo.position.x = VOIS[0];
    }
    gEau.position.z = (E.ile.z1 + 0.4) * P;
    mVo.color.set(E.voisinFerme ? "#3b4252" : "#ffd76a");
    gObj.position.z = (E.ile.z1 - 0.6) * P;
    const s = op.sel && BAT.get(op.sel);
    gVo.visible = !INT.actif() || !E.mid;
    cadre.visible = !!s;
    if (s) {
      const b = E.bats.find((z) => z.id == op.sel),
        w = SERV[b.k].t * P + 0.35;
      cadre.scale.set(w, 1, w);
      cadre.position.set(s.g.position.x, 0.03, s.g.position.z);
    }
    {
      const so = suivi && typeof suivi == "object" ? suivi : 0,
        q1 =
          so &&
          (INT.actif() ? INT.agents() : CLIC).find(
            (z) => z[2] == so || (so.n != null && z[2].n === so.n && z[2].t == so.t),
          ),
        q0 = INT.actif() ? INT.points().find((z) => z[0] == suivi) : null,
        q = q1
          ? { x: q1[0], z: q1[1] }
          : q0
            ? { x: q0[1], z: q0[2] }
            : INT.actif()
              ? null
              : suivi && (VEH.find((v) => v.id == suivi && v.e < 2) || PM.get(suivi));
      repere.visible = !!q;
      if (q) {
        repere.position.set(q.X ?? q.x, 2.5 + Math.sin(t * 5) * 0.15, q.Z ?? q.z);
        repere.rotation.y = t * 2;
      }
    }
    if (dans) {
      const u = E.bats.find((b) => b.k == "urg"),
        o = u && BAT.get(u.id);
      if (o) teint(o.g, op.rose);
      return;
    }
    /* l'hôpital de l'autre, à la même image */
    const LR = op.autres || (op.autre ? [op.autre] : []);
    for (let i = 0; i < 2; i++) {
      const a = LR[i];
      if (a) {
        if (!RV[i]) {
          RV[i] = monde(toile, { calme, dans: { W, S, C, O } });
          ombres();
        }
        const V = RV[i];
        V.S.visible = true;
        const f = a.main,
          k = JSON.stringify(f);
        if (k != V.mainC) {
          V.mainC = k;
          V.fantome(f);
        }
        V.image(a.E, ms, { ...a, nv, anime: op.anime, desserte: op.ville?.lv[a.site ?? 1 - op.ville.moi] });
      } else if (RV[i]) RV[i].S.visible = false;
    }
    cadrage(E, op, t, dt);
    W.render(S, C);
    if (!calme) regle(ms);
  }
  const RV = [];
  /* le cadrage : la vue glisse vers ce qu'on regarde */
  function cadrage(E, op, t, dt) {
    if (zB) {
      C.zoom += (zB - C.zoom) * (calme ? 1 : Math.min(1, dt * 5));
      if (Math.abs(C.zoom - zB) < 0.02) {
        C.zoom = zB;
        zB = 0;
      }
      C.updateProjectionMatrix();
    }
    if (but) {
      VV.copy(but)
        .sub(O.target)
        .multiplyScalar(Math.min(1, dt * 5));
      O.target.add(VV);
      C.position.add(VV);
      if (O.target.distanceTo(but) < 0.1) but = null;
    }
    if (Math.abs(decB - dec) > 0.3 || Math.abs(decVB - decV) > 0.3) {
      const k = calme ? 1 : Math.min(1, dt * 9);
      dec += (decB - dec) * k;
      decV += (decVB - decV) * k;
      C.setViewOffset(larg, haut, dec, decV, larg, haut);
    }
    O.update();
  }
  /* un panneau ouvert cache une partie de l'écran : la vue se recentre sur le reste */
  let dec = 0,
    decB = 0,
    decV = 0,
    decVB = 0;
  const decale = (v, h = 0) => {
    decB = v;
    decVB = h;
  };
  const tourne = (a) => {
      const d = C.position.clone().sub(O.target).applyAxisAngle(HAUT, a);
      C.position.copy(O.target).add(d);
    },
    glisse = (x, z) => {
      const d = new T.Vector3(C.position.x - O.target.x, 0, C.position.z - O.target.z).normalize(),
        l = new T.Vector3(d.z, 0, -d.x),
        v = l
          .multiplyScalar(x)
          .addScaledVector(d, z)
          .multiplyScalar(1 / C.zoom);
      O.target.add(v);
      C.position.add(v);
    };
  /* une photo de l'île, vue de face, sans curseur ni repère */
  const photo = (E, L = 1120, H = 440) => {
    const n = net,
      p = C.position.clone(),
      o = O.target.clone(),
      z = C.zoom,
      q = [larg, haut],
      v = nv;
    nv = 0;
    lumiere();
    W.setPixelRatio(1);
    C.clearViewOffset();
    dec = decV = 0;
    C.zoom = 1.05;
    O.target.copy(CX);
    C.position.set(CX.x + 70, CX.y + 62, CX.z + 70);
    C.lookAt(CX);
    taille(L, H);
    sol(E);
    batiments(E);
    ombres();
    W.render(S, C);
    let u = toile.toDataURL("image/webp", 0.82);
    if (!u.startsWith("data:image/webp")) u = toile.toDataURL("image/jpeg", 0.8);
    W.setPixelRatio(n);
    C.zoom = z;
    O.target.copy(o);
    C.position.copy(p);
    taille(...q);
    nv = v;
    nvD = -1;
    lumiere();
    return u;
  };
  const centre = () => {
    but = CX.clone();
  };
  /* entrer dans un service : le toit et les murs de devant s'effacent, la vue s'approche */
  let avantZ = null;
  const entre = (id, e = 0) => {
      const o = BAT.get(id);
      if (!o) return 0;
      if (!avantZ) avantZ = [C.zoom, O.target.clone()];
      INT.ouvre(id, e);
      but = new T.Vector3(o.g.position.x, 0.6, o.g.position.z);
      zB = tel ? 6.5 : larg < 1500 ? 3.7 : 4.2;
      ombres();
      return 1;
    },
    sortDe = () => {
      if (!INT.actif()) return;
      INT.ferme();
      zB = avantZ?.[0] ?? 1;
      but = avantZ?.[1] ?? CX.clone();
      avantZ = null;
      ombres();
    };
  let zB = 0;
  /* mesure pour les essais : personnes dessinées, gens sur la chaussée, véhicules qui se touchent, personnes l'une dans l'autre, attente à l'entrée */
  const mesure = (E) => {
    const zp = (E.ile.z1 + 1) * P,
      G = [],
      A = new T.Matrix4();
    for (const k of ["b", "r"])
      for (let i = 0; i < FO[k].count; i++) {
        FO[k].getMatrixAt(i, A);
        const e = A.elements;
        G.push([e[12], e[14]]);
      }
    const V = [...VOI, ...PARC]
      .filter((v) => v.o.visible)
      .map((v) => ({ x: v.o.position.x, z: v.o.position.z, r: v.o.rotation.y }));
    let ch = 0,
      ve = 0,
      co = 0,
      al = 0;
    for (const [x, z] of G) {
      if (z > zp + 3 && z < zp + 34 && Math.abs(x - CO) < LARG) ch++;
      if (z < zp && z > zp - 3 * P && Math.abs(x - CO) < 1.5 * P) al++;
    }
    V.forEach((a, i) =>
      V.slice(i + 1).forEach((b) => {
        const x = a.x - b.x,
          z = a.z - b.z,
          s = Math.sin(a.r),
          c = Math.cos(a.r);
        if (Math.hypot(x * c - z * s, (x * s + z * c) * 0.45) < 0.8) ve++;
      }),
    );
    G.forEach((a, i) =>
      G.slice(i + 1).forEach((b) => {
        if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.34) co++;
      }),
    );
    if (E.essai == 2) {
      const o = {};
      for (const [id, q] of PM) {
        if (Math.abs(q.x - CO) > 9 || q.z < zp - 9 || q.z > zp + 16) continue;
        const p = E.pats.find((p) => p.id == id),
          k = [
            p ? p.et + (p.i < 0 ? "-arr" : "") + (p.sort ? "-sort" : "") : "parti-sim",
            q.f.length > 12 ? "retard" : "ok",
            q.z > zp ? "quai" : "ile",
          ].join();
        o[k] = (o[k] || 0) + 1;
      }
      return o;
    }
    if (E.essai) return G;
    return [G.length, ch, ve, co, al, V.filter((v) => v.z > zp && v.z < zp + 16).length];
  };
  return {
    S,
    MER,
    noeud: (E, n) => RUA.ou(E, n, CO),
    amb: () => AVN.lieuAmb(),
    axeCO: () => CO,
    mers: () => ({ NAV, BATO, merV }),
    batDe,
    sousV: (c) =>
      sous(
        (c[0] + 0.5) * P,
        (c[1] + 0.5) * P,
        chem.length ? (cheK.startsWith("2") ? 2 : cheK.startsWith("true")) : false,
        A2?.X,
      ),
    APP,
    rival: (i) => RV[i || 0],
    regarde(x, z, k) {
      but = new T.Vector3(x, 1, z);
      zB = k;
    },
    mesure,
    fete: (k, E) => FET.essai(k, T0, E),
    biz: BIZ,
    ciel: (x, p) => FET.message(x, p),
    heure: (x) => {
      phase = x;
    },
    cam: () => [C.zoom, O.target.x, O.target.z, C.position.x - O.target.x],
    clics: () => (INT.actif() ? INT.agents() : CLIC).map(([x, z, q]) => [...ecran(x, 0.6, z), q]),
    entre,
    sortDe,
    dedans: () => INT.actif(),
    versOeil: () => {
      const x = C.position.x - O.target.x,
        z = C.position.z - O.target.z,
        l = Math.hypot(x, z) || 1;
      return [x / l, z / l];
    },
    etage: (e) => INT.etage(e),
    centre,
    info: () => W.info.render,
    VOIS,
    point: () => PT,
    surClinique: (x, z) => Math.hypot(x - CLV[0], z - CLV[1]) < 5.5,
    photo,
    suit,
    image,
    decale,
    taille,
    ecran,
    fantome: (f) => (enBas ? SOUS.fantome(f) : fantome(f)),
    fantomeBas: (f) => SOUS.fantome(f),
    tourne,
    glisse,
    arrive,
    O,
    zoom: (f) => {
      C.zoom = lim(C.zoom * f, O.minZoom, O.maxZoom);
      C.updateProjectionMatrix();
    },
    haut: (id) => {
      const o = BAT.get(id);
      return o ? o.H * (o.sy ?? 1) : 2;
    },
    pos: (id) => {
      const p = BAT.get(id)?.g.position;
      return p ? [p.x, p.z] : null;
    },
    heli(id) {
      if (!heliB && !ferme) {
        heliB = id;
        heliT = T0;
      }
    },
    ips: () => ips,
    main: (g) => {
      O.mouseButtons.LEFT = g ? -1 : 2;
      if (tel) O.touches = { ONE: g ? -1 : 1, TWO: g ? 2 : 3 };
    },
    vers(x, z) {
      const d = new T.Vector3(x - O.target.x, 0, z - O.target.z);
      O.target.add(d);
      C.position.add(d);
    },
    va(id) {
      const p = BAT.get(id)?.g.position;
      if (p) {
        const d = new T.Vector3(p.x - O.target.x, 0, p.z - O.target.z);
        O.target.add(d);
        C.position.add(d);
      }
    },
    perdu: (f) =>
      toile.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
        f();
      }),
    BAT,
    C,
  };
}
