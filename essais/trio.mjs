// Trois joueurs automatiques, trois hôpitaux sur une même terre, sans écran ni réseau. Usage : node essais/trio.mjs [stratégie A] [stratégie B] [années] [graine] [coups A] [coups B] [stratégie C] [coups C]
// coups : 0 aucun, 1 de temps en temps, 2 dès que possible
import * as M from "../js/moteur.js";
import * as V from "../js/vie.js";
import * as CS from "../js/crises.js";
import * as D from "../js/duo.js";
import * as RV from "../js/rivaux.js";
import * as MA from "../js/mairie.js";
import * as VI from "../js/ville.js";
import * as PO from "../js/politique.js";
import * as TB from "../js/table.js";
import * as RF from "../js/rapport.js";
import * as RU from "../js/ruses.js";
import * as TR from "../js/trio.js";
import * as MJ from "../js/minijeux.js";
import * as CZ from "../js/curieux.js";
import * as DI from "../js/direct.js";
import * as CO from "../js/coulisses.js";
import * as EC from "../js/ecologie.js";
import * as MR from "../js/maire.js";
import { quartiers } from "./pose-quartiers.mjs";
import * as VO from "../js/voies.js";
import * as LO from "../js/lots.js";
/* la voie préférée de chacun : VOIE_A, VOIE_B, ou au hasard. Un joueur « lent » s'en occupe peu */
const GOUT = { Ana: process.env.VOIE_A, Bob: process.env.VOIE_B },
  gout = (E, P) => (P.go ??= (GOUT[P.nom] ? [GOUT[P.nom]] : []).concat([...VO.KV].sort(() => A() - 0.5)));
const ECO = { Ana: process.env.ECO_A, Bob: process.env.ECO_B };
function ecolo(E, P) {
  const v = +(ECO[P.nom] ?? 0.5);
  if (E.t < EC.DEBUT) return;
  if (MR.peutSouffler(E) && A() < 0.4) MR.souffler(E);
  if (!v) return;
  for (const k of EC.KA) {
    if (EC.peutAller(E, k) && A() < 0.4 * v) EC.va(E, k);
    if (!EC.lit(E).a[k] && !EC.empeche(E, k) && E.argent > EC.prix(E, k) + 300 && A() < 0.35 * v)
      EC.lance(E, k, A() < 0.4);
  }
  if (!EC.bilanOk(E) && A() < v) EC.bilan(E);
}
function voies(E, P) {
  if (process.env.SANSV) return;
  quartiers(E, A);
  const L = gout(E, P);
  if (!VO.vo(E).sp) VO.vo(E).sp = ["cancer", "coeur", "mere"][(A() * 3) | 0];
  const best = L.slice(0, 2).find(
    (v) => !VO.empeche(E, v) && (v == L[0] || VO.total(E) - VO.niv(E, L[0]) + 4 < VO.capacite(E)),
  );
  if (best && E.argent > VO.etape(E, best).c + 300 && A() < (P.q == "lent" ? 0.3 : 0.8)) VO.monte(E, best);
  const a = RF.attente(E);
  if (a) {
    let ok = 0;
    for (let z = E.ile.z0; z <= E.ile.z1 - 2 && !ok; z++)
      for (let x = E.ile.x0; x <= E.ile.x1 - 2 && !ok; x++) if (RF.placeP(E, a.id, x, z)) ok = 1;
    if (!ok) M.etend(E, "n");
  }
  /* celui qui vise le parc plante */ if (L.slice(0, 2).includes("parc") && E.t > 200 && E.argent > 500) {
    for (let i = 0; i < 3; i++) {
      const x = E.ile.x0 + ((A() * (E.ile.x1 - E.ile.x0)) | 0),
        z = E.ile.z0 + ((A() * (E.ile.z1 - E.ile.z0)) | 0);
      if (M.peutPoser(E, "arb", x, z)) {
        const b = M.construit(E, "arb", x, z);
        const q = E.bats.at(-1);
        if (q.k == "arb") q.mod = ["banc", "soin", "potager", "terrasse"][(A() * 4) | 0];
      }
    }
  }
  if (L.slice(0, 2).includes("urge") && !E.heli) M.heliport(E);
}
const [, , qa = "attentif", qb = "attentif", ans = 5, gr = 5, ca = 1, cb = 1, qc = "raisonnable", cc = 1] =
  process.argv;
const PLAN = {
  attentif: ["med", "ima", "lab", "smr", "ger", "rh", "chir", "bloc", "hdj", "dim", "+urg", "rea"],
  raisonnable: [
    "med",
    "ima",
    "lab",
    "smr",
    "ger",
    "dim",
    "rh",
    "chir",
    "bloc",
    "hdj",
    "+med",
    "log",
    "mat",
    "dia",
    "+urg",
    "rea",
  ],
  lent: ["med", "ima", "lab", "smr"],
};
M.graine(+gr);
const depart = M.range(VI.fonde(V.territoire(M.neuf(76), gr * 7919), process.env.TER)),
  JJ = [
    ["Ana", qa, +ca],
    ["Bob", qb, +cb],
    ["Cleo", qc, +cc],
  ],
  NOMS = JJ.map((j) => ({ nom: j[0], hop: "Hôpital " + j[0] })),
  J = JJ.map(([nom, q, c], i) => {
    const E = M.rouvre(depart);
    D.commence3(E, { id: "x", moi: i, J: NOMS });
    return { E, q, c, i: 0, m: -1, nom, k: i, log: [], n: 0, r: [] };
  });
let g = +gr * 7 + 1;
const A = () => {
  g = (g * 16807) % 2147483647;
  return g / 2147483647;
};
function mois(P) {
  const E = P.E;
  TR.regarde(E, A() < 0.5 ? 0 : 1);
  if (P.q == "attentif") {
    for (const k of ["midi", "pool", "decl", "tri"]) if (!(E.regles || []).some((r) => r.k == k)) V.regle(E, k);
    if (E.t > 330) {
      const q = M.chaine(E, E.bats[0]).at(-1),
        b = q && E.bats.find((z) => z.id == q.b);
      if (b) {
        if (q.a == "dote") b.int = 1;
        else if (q.a == "agrandir" && P.i >= PLAN[P.q].length) {
          const c = M.coutTotal(b.k, 2);
          if (!M.peutPayer(E, c + 300) && M.capEmprunt(E) >= 3000) M.emprunte(E, 3000);
          M.agrandit(E, b);
        }
      }
    }
  }
  voies(E, P);
  const d = E.duo;
  if (P.c && E.t > 120 && E.argent > 400 && (P.c > 1 || A() < 0.4)) {
    const L = Object.keys(D.COUPS).filter((k) => !D.empeche(E, k));
    if (L.length) {
      D.lance(E, L[(A() * L.length) | 0]);
      P.n++;
    }
  }
  for (const a of d.af) {
    if (a.pr && !a.fin) D.punit(E, a.id, ["plainte", "presse", "chantage"][(A() * 3) | 0]);
    else if (!a.q && !a.fin) {
      if (a.ind.length < 4 && A() < 0.6) D.enquete(E, a.id);
      else {
        const n = {};
        for (const z of a.ind) n[z.s] = (n[z.s] || 0) + 1;
        const s = Object.keys(n).sort((x, y) => n[y] - n[x])[0];
        P.ac = P.ac || [0, 0];
        P.ac[a.ca == s ? 0 : 1]++;
        CO.conclut(E, a.id, s);
      }
    }
  }
  ecolo(E, P);
  if (d.gaD) {
    const k = RV.choixGages(E);
    RV.gage(E, k[(A() * 3) | 0], "Hôpital des Regrets");
  }
  if (A() < 0.3) RV.propose(E, Object.keys(RV.DEFI)[(A() * 4) | 0], RV.MISES[(A() * 2) | 0]);
  if ((d.bo || 0) >= 3 && A() < 0.6) MA.influe(E, Object.keys(MA.QUARTIERS)[(A() * 5) | 0]);
  /* VILLE_A=chuchote, gestes, perm, promet ou rien : Ana ne fait que cela en ville */ const vi =
    P.nom == "Ana" && process.env.VILLE_A;
  if (vi != "rien")
    for (let i = 0; i < 3; i++)
      if (vi || A() < 0.5)
        MA.agit(E, vi || Object.keys(MA.ACT)[(A() * 4) | 0], Object.keys(MA.QUARTIERS)[(A() * 5) | 0]);
  /* terrains, CHU, défis et curiosités */ for (const g of [0, 1])
    LO.avecBande(E, g, () => {
      const w = LO.LOTS[(A() * 9) | 0].id;
      if (P.c && E.argent > 900 && A() < 0.8 && !LO.empeche(E, w)) LO.prend(E, w);
      else if (A() < 0.3 && !LO.empecheR(E, w)) LO.reprend(E, w);
    });
  if (A() < 0.3 && !MJ.pretA(E)) MJ.defie(E, MJ.KJ[(A() * 5) | 0], 50);
  if (process.env.CHU && E.t > 200) E.rang = 4;
  if (A() < 0.4 && !d.neg) {
    TB.vide();
    for (const c of ["g", "r"])
      for (let i = 0; i < 2; i++) {
        const k = Object.keys(TB.CL)[(A() * 11) | 0],
          L = TB.CL[k].n(E, c == "g");
        if (L.length) TB.choisit(c, k, String(L[(A() * L.length) | 0]));
      }
    if (A() < 0.2) TB.br.der = 1;
    if (TB.envoie(E)) P.tb = (P.tb || 0) + 1;
  }
  for (const x of ["arg", "ren", "mot"]) if (A() < 0.1) TB.reclame(E, x);
  if (P.c) {
    if (A() < 0.5) {
      const k = Object.keys(RU.RUSES)[(A() * 4) | 0];
      if (RU.lance(E, k)) (P.ru ??= {})[k] = (P.ru[k] || 0) + 1;
    }
    if (A() < 0.15) RU.reveille(E);
    if (A() < 0.08) RU.menage(E);
  }
  if (process.env.FRONT && !D.peutFront(E)) D.propose(E, "front");
  if (A() < 0.12) D.propose(E, Object.keys(D.PACTES)[(A() * 4) | 0]);
  if (A() < 0.04) {
    const k = Object.keys(d.pac)[0];
    if (k) D.trahit(E, k);
  }
}
/* MESURE=1 : ce qui est nouveau et ce qui revient, année par année */
const note = (P) => {
  const E = P.E,
    an = M.annee(E);
  P.vu ??= new Map();
  P.me ??= {};
  const m = (P.me[an] ??= { c: 0, n: 0, k: [], tr: 0, j0: null, ou: 0, cr: 0, ds: 0 });
  for (const c of E.cartes) {
    if ((P.ids ??= new Set()).has(c.id)) continue;
    P.ids.add(c.id);
    const k = c.k == "duo_sit" ? "sit:" + RV.sujet(E) : c.k;
    m.c++;
    if (!P.vu.has(k)) m.n++;
    else m.k.push(k);
    P.vu.set(k, an);
    const g = E.t - (P.dt ?? 0);
    if (g > m.tr) m.tr = Math.round(g);
    P.dt = E.t;
  }
  for (const b of E.bats)
    if (b.ok && b.k != "arb" && !(P.sv ??= new Set()).has(b.k)) {
      P.sv.add(b.k);
      m.ou++;
    }
};
function pas(P) {
  const E = P.E;
  /* aussi souvent que le jeu le permet, sur le quartier le moins acquis */ if (
    P.nom == "Ana" &&
    process.env.VILLE_A &&
    process.env.VILLE_A != "rien" &&
    E.t > 30 &&
    E.argent > 100
  ) {
    const a = process.env.VILLE_A,
      k = Object.keys(MA.QUARTIERS).sort(
        (x, y) => Math.abs(MA.diff(E, x) - MA.SEUIL) - Math.abs(MA.diff(E, y) - MA.SEUIL),
      )[0];
    MA.agit(E, a, k);
  }
  if (process.env.MESURE) note(P);
  M.avance(E, 0.05);
  V.vie(E);
  M.etape(E);
  CZ.tic(E, 0.6, !E.duo.mj);
  DI.tic(E, 0.6, !E.duo.mj);
  MJ.tic(E, 0.6, 1);
  {
    const m = E.duo.mj;
    if (m) {
      if (m.ph == "prop" && !m.mo && A() < 0.2) MJ.repond(E, A() < 0.7);
      if (m.ph == "jeu" && !m.hors && m.sm == null && m.s < MJ.DUREE - 20 && A() < 0.2) {
        MJ.score(E, 20000 + Math.floor(A() * 20000));
        P.mj = (P.mj || 0) + 1;
      } else if (m.ph == "jeu") MJ.avance(E, A());
    }
    if (CZ.encours(E) && A() < 0.2) CZ.clique(E);
    if (E.duo.en && A() < 0.1) DI.encherit(E);
    if (E.duo.agL && A() < 0.05) DI.attrape(E);
  }
  if (E.cs) {
    const c = E.cs;
    if (c.duo && A() < 0.012) [CS.prete, CS.devie, CS.secours][(A() * 3) | 0](E);
    CS.robot(E, P.q == "lent" ? 1 : 2);
  }
  if (E.nuit?.q) V.decideNuit(E, E.nuit.i == 2 ? 1 : 0);
  if (M.mois(E) != P.m) {
    P.m = M.mois(E);
    mois(P);
  }
  for (const c of [...E.cartes])
    if (E.t > c.t0 + 1) {
      if (c.k == "conflit") {
        const G = E.pol.gr;
        if (!G) continue;
        for (const n of [1, 2])
          for (const k of ["repos", "plan", "heures", "postes", "prime"]) if (PO.majorite(E) < 50) G.d[k] = n;
        const { u } = PO.coutAccord(E);
        if (PO.majorite(E) >= 50 && (E.argent > u + 200 || G.ph)) {
          PO.signe(E);
          continue;
        }
        if (G.ph) continue;
      }
      const C = V.CARTES[c.k],
        i = c.k.startsWith("duo")
          ? (A() * C.c.length) | 0
          : c.k == "toit"
            ? +(E.argent < 1500)
            : c.k == "arbitrage"
              ? E.argent < 4000
                ? 2
                : 0
              : 0;
      V.repond(E, c, i, 1);
    }
  const o = PLAN[P.q][P.i];
  if (o && Math.floor(E.t) % 7 == 0 && E.t > (P.i < 3 ? P.i * 6 : P.i * 28)) {
    const k = o.replace("+", ""),
      b0 = o[0] == "+" && E.bats.find((b) => b.k == k);
    if (o[0] != "+" && !M.permis(E).has(k)) {
      if (E.t > P.i * 28 + 200) P.i++;
    } else {
      const c = M.coutTotal(k, b0 ? 2 : 1);
      if (!M.peutPayer(E, c + 800) && M.capEmprunt(E) >= 2000) M.emprunte(E, Math.min(5000, M.capEmprunt(E)));
      if (M.peutPayer(E, c + 600)) {
        let ok = 0;
        if (b0) ok = M.agrandit(E, b0);
        else {
          let best = null;
          for (let z = E.ile.z0; z <= E.ile.z1; z++)
            for (let x = E.ile.x0; x <= E.ile.x1; x++)
              if (M.peutPoser(E, k, x, z)) {
                const t = M.trace(E, k, x, z);
                if (!t) continue;
                const v = t.length * 2 + Math.abs(x - [14, 40, 66][E.tri.moi]) + Math.abs(z - 16);
                if (!best || v < best[0]) best = [v, x, z];
              }
          if (best) ok = M.construit(E, k, best[1], best[2]);
          else M.etend(E, "n");
        }
        if (ok) P.i++;
      }
    }
  }
  for (const e of E.ev) if (e[0] == "dit" && /cap (tenu|manqué)/.test(e[1])) (P.caps ??= []).push(e[1].slice(0, 130));
  if (process.env.TROUS) {
    const T = (P.T ??= []);
    if (
      E.ev.some(
        (e) =>
          !["ouvre", "sou", "semaine", "grave", "heli", "part", "ars", "sortie", "flux", "reponse", "recrue"].includes(
            e[0],
          ),
      )
    )
      T.push(E.t);
    for (const e of E.ev) (P.Te ??= {})[e[0]] = (P.Te[e[0]] || 0) + 1;
    const n = E.cartes.map((c) => c.id).join();
    if (n != P.cx && E.cartes.length) T.push(E.t);
    P.cx = n;
    if (E.cs || E.duo?.mj?.ph == "jeu") T.push(E.t);
  }
  /* LIRE=1 : tout ce que le premier joueur doit lire, dans l'ordre */
  if (process.env.LIRE && P.nom == "Ana") {
    for (const c of E.cartes)
      if (!(P.lu ??= new Set()).has(c.id)) {
        P.lu.add(c.id);
        const C = V.CARTES[c.k],
          f = (x) => (typeof x == "function" ? x(E, c) : x);
        let t = "";
        try {
          t = [f(C.t), f(C.txt), ...(C.c || []).map((z) => `   > ${f(z.t)} : ${f(z.e)}`)].join("\n");
        } catch (e) {
          t = "? " + e.message;
        }
        P.log.push(`${E.t | 0} CARTE ${c.k} (${t.split(/\s+/).length} mots) ${t}`);
      }
    for (const e of E.ev) if (e[0] == "dit") P.log.push(`${E.t | 0} DIT ${e[1]}`);
  }
  for (const e of E.ev) if (e[0] == "dit" && process.env.DIT) P.log.push(`${E.t | 0} ${e[1]}`);
  E.ev = [];
}
const fin =
  +process.env.FIN ||
  364 * ans +
    9; /* un lien dans chaque sens, comme entre les ordinateurs ; RETARD=1 : les messages arrivent avec du retard, dans l'ordre */
const livre = (P, Q) => {
  const i = TR.lienDe(P.E, Q.k),
    j = TR.lienDe(Q.E, P.k),
    o = JSON.parse(JSON.stringify(P.E.tri.L[i].out));
  if (process.env.RETARD && A() < 0.7) return;
  for (const { n, m } of o) TR.avec(Q.E, j, () => D.recoit(Q.E, n, m));
  TR.avec(P.E, i, () => D.accuse(P.E, Q.E.tri.L[j].lu));
  if (!P.r[i] || P.E.t - P.r[i] > 0.2) {
    P.r[i] = P.E.t;
    const R = TR.avec(P.E, i, () => JSON.parse(JSON.stringify(D.resume(P.E))));
    TR.avec(Q.E, j, () => {
      Q.E.duo.R = R;
      LO.accorde(Q.E, R.lo);
      VI.accorde(Q.E, R.vi);
    });
  }
};
/* REPRISE=1 : chacun enregistre et rouvre sa partie tous les cent jours */
while (J.some((P) => P.E.t < fin)) {
  if (process.env.REPRISE)
    for (const P of J)
      if (P.E.t > (P.sv0 ??= 100)) {
        P.sv0 += 100;
        P.E = M.rouvre(M.range(P.E));
      }
  for (const P of J) {
    if (J.every((Q) => Q == P || D.permis(P.E, { t: Q.E.t }))) pas(P);
    for (const Q of J) if (Q != P) livre(P, Q);
  }
}
{
  const t = Math.floor(Math.min(...J.map((P) => P.E.t))),
    v = (E) =>
      JSON.stringify([
        VI.ilots(E).filter((z) => z.j <= t),
        VI.vue(E).lv,
        VI.popu(E, t - 12).toFixed(3),
        VI.lignesDe(E).map((x) => [x.s, x.n, x.j]),
      ]),
    S = J.map((P) => v(P.E));
  console.log(
    S[0] == S[1] && S[1] == S[2] ? "même ville" : "VILLES DIFFÉRENTES",
    JSON.stringify(VI.compte(J[0].E)),
    "desserte",
    VI.vue(J[0].E).lv.join(),
    VI.lignesDe(J[0].E)
      .map((x) => `${x.s}:${x.n}@${x.j}`)
      .join(" "),
    VI.habitants(J[0].E),
  );
  if (S[0] != S[1] || S[1] != S[2]) console.log(S.join("\n"));
  const un = J.map((P) =>
      Object.entries(P.E.duo.un || {})
        .filter((z) => z[1].o == "m")
        .map((z) => z[0]),
    ),
    tous = un.flat();
  console.log(
    new Set(tous).size == tous.length ? "projets uniques : un seul gagnant chacun" : "PROJET UNIQUE EN DOUBLE",
    JSON.stringify(un),
  );
  const pal = J.map((P) => JSON.stringify(P.E.duo.pal.map((p) => [p.an, (p.r || []).map((z) => [z.k, z.v])])));
  console.log(pal[0] == pal[1] && pal[1] == pal[2] ? "même classement" : "CLASSEMENTS DIFFÉRENTS", pal[0]);
  if (pal[0] != pal[1] || pal[1] != pal[2]) console.log(pal.join("\n"));
  /* les terrains gagnés entre deux hôpitaux : ce que l'un a, l'autre le sait */
  for (const P of J)
    for (const Q of J)
      if (P.k < Q.k && Q.k - P.k == 1) {
        const f = (X, Y) =>
          TR.avec(X.E, TR.lienDe(X.E, Y.k), () =>
            Object.entries(X.E.duo.lots || {})
              .filter((z) => z[1].o)
              .map(([i, z]) => i + (z.o == "m" ? X.k : Y.k))
              .sort()
              .join(),
          );
        console.log(f(P, Q) == f(Q, P) ? "mêmes terrains" : "TERRAINS DIFFÉRENTS", f(P, Q), "|", f(Q, P));
      }
}
for (const P of J) {
  const d = P.E.duo;
  console.log(
    P.nom,
    P.q,
    "coups",
    P.n,
    "|",
    JSON.stringify(P.E.vo.n),
    "caisse",
    P.E.argent | 0,
    "part",
    D.partDe(P.E),
    "gagnés",
    d.gag || 0,
    "négo",
    P.tb || 0,
    "ruses",
    JSON.stringify(P.ru || {}),
    "alliances",
    P.E.tri.L.map((l) => Object.keys(l.pac).join() || "-").join("/"),
    "tutelle",
    d.tut || "-",
    "défis joués",
    P.mj || 0,
    "gagnés",
    d.mjG || 0,
    "perdus",
    d.mjL || 0,
    "curiosités",
    JSON.stringify(d.cuS || 0),
    "dernier rang",
    P.E.tri.L.map((l) => l.lui + " " + (l.ec || 0).toFixed(1)).join(),
    "sortis",
    P.E.passe.map((p) => p.sorties).join(),
  );
  if (process.env.DIT || process.env.LIRE) console.log(P.log.join("\n"));
}
if (process.env.CRISES)
  for (const P of J)
    console.log(P.nom, (P.E.csH?.L || []).map((z) => `${z.d ? "DUO " : ""}${z.k}@${z.t}:${z.g}`).join(" "));
if (process.env.MESURE)
  for (const P of J)
    for (const [an, m] of Object.entries(P.me))
      console.log(
        P.nom,
        "année",
        an,
        "cartes",
        m.c,
        "jamais vues",
        m.n,
        "attente la plus longue",
        m.tr,
        "j, services nouveaux",
        m.ou,
        "| revues :",
        Object.entries(m.k.reduce((o, k) => ((o[k] = (o[k] || 0) + 1), o), {}))
          .map(([k, n]) => k + (n > 1 ? "×" + n : ""))
          .join(" "),
      );

if (process.env.TROUS)
  for (const P of J) {
    const o = {};
    for (let i = 1; i < P.T.length; i++) {
      const a = 1 + Math.floor(P.T[i - 1] / 364),
        g = P.T[i] - P.T[i - 1];
      (o[a] ??= []).push(g);
    }
    console.log(
      "TROUS",
      JSON.stringify(P.Te),
      P.nom,
      Object.entries(o)
        .map(
          ([a, g]) =>
            `année ${a} : max ${Math.max(...g).toFixed(0)} j, ${g.filter((x) => x > 10).length} de plus de 10 j`,
        )
        .join(" | "),
    );
  }
if (process.env.CAPS)
  for (const P of J) console.log("CAPS", P.nom, P.E.pol?.jo?.length || "", (P.caps || []).join(" | "));
/* SAUVE=préfixe : les trois parties, pour les rouvrir dans le jeu */
if (process.env.SAUVE) {
  const fs = await import("fs");
  J.forEach((P, i) => fs.writeFileSync(process.env.SAUVE + i + ".json", M.range(P.E)));
}
