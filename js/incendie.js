/* L'incendie, minute par minute. Le directeur ne combat pas le feu : il choisit dans quel ordre appeler, qui envoyer, et où vont les patients.
   Repères : transfert horizontal vers un secteur voisin, portes, ligne directe avec les pompiers, exercices (circulaire DHS n° 4 du 27 janvier 1994) ; trois scénarios (cours de garde de direction).
   Les vitesses, les probabilités et les délais sont des réglages du jeu. Des patients peuvent mourir. */
import { SERV } from "./donnees.js";
import * as M from "./moteur.js";
import * as V from "./socle.js";
import * as Q from "./formation.js";
const lim = (x, a, b) => Math.max(a, Math.min(b, x)),
  nb = (n, m) => `${n} ${m}${n > 1 ? "s" : ""}`;
/* deux files de tâches : la sécurité et le téléphone. Une seule à la fois dans chacune */
export const ORD = {
  verif: { f: "sec", d: 3, t: "Vérifier sur place", x: "Trois minutes. Un quart des alarmes est sans feu." },
  portes: {
    f: "sec",
    d: 2,
    t: "Fermer les portes et la ventilation",
    x: "Le feu grandit deux fois moins vite, la fumée aussi.",
  },
  ext: { f: "sec", d: 2, t: "Attaquer à l'extincteur", x: "Utile dans les premières minutes seulement." },
  des: { f: "sec", d: 2, t: "Ouvrir le désenfumage", x: "La fumée sort par le toit." },
  guide: {
    f: "sec",
    d: 2,
    t: "Accueillir et guider les pompiers",
    x: "Plans et clés au sas : trois minutes de gagnées.",
  },
  pomp: { f: "tel", d: 1, t: "Appeler les pompiers", x: "Une dizaine de minutes de route." },
  samu: { f: "tel", d: 1, t: "Prévenir le SAMU", x: "Les blessés graves sont pris en charge et répartis." },
  ars: { f: "tel", d: 2, t: "Prévenir l'ARS, la préfecture et la police", x: "Une obligation du directeur de garde." },
  fam: { f: "tel", d: 2, t: "Appeler les familles", x: "Avant qu'elles ne l'apprennent par la radio." },
};
export const MODES = ["Rester en chambre, portes closes", "Même étage, derrière les portes", "Tout le monde dehors"];
const de = (I) => {
    let h = (I.s = (I.s + 0x6d2b79f5) | 0);
    h = Math.imul(h ^ (h >>> 15), h | 1);
    h ^= h + Math.imul(h ^ (h >>> 7), h | 61);
    return ((h ^ (h >>> 14)) >>> 0) / 4294967296;
  },
  note = (I, t) => I.log.unshift([heure(I), t]);
export const heure = (I) => {
  const m = I.h * 60 + Math.floor(I.m);
  return `${Math.floor(m / 60) % 24} h ${String(m % 60).padStart(2, "0")}`;
};
const exo = (E) => Q.exoFait(E, "feu");
export function commence(E, id, force) {
  const b = id
    ? E.bats.find((z) => z.id == id)
    : E.bats
        .filter((b) => b.ok && SERV[b.k].g == "soin" && !["urg", "hdj", "dia"].includes(b.k) && M.actif(E, b))
        .sort((a, b) => b.occ - a.occ)[0];
  if (!b || E.inc) return 0;
  const s = Math.floor(V.de1(E, "feu" + Math.floor(E.t)) * 2147483647) || 7,
    I = (E.inc = {
      b: b.id,
      t0: E.t,
      m: 0,
      s,
      I: 5,
      S: 0,
      pic: 5,
      vrai: 1,
      su: 0,
      n: b.occ,
      ev: 0,
      de: 0,
      mode: -1,
      ren: 0,
      renA: 0,
      fait: {},
      q: {},
      bl: 0,
      gr: 0,
      mo: 0,
      log: [],
      or: 0,
      h: 0,
    });
  I.h = Math.floor(de(I) * 24);
  I.I = I.pic = 3 + de(I) ** 2 * 13;
  I.cr = 0.095 + de(I) * 0.075;
  I.vrai = force || de(I) > 0.25 ? 1 : 0;
  I.or = I.vrai && I.n && de(I) < 0.45 ? 1 : 0;
  I.eq = Math.max(2, Math.round((b.s / 6) * (I.h < 7 || I.h > 20 ? 0.7 : 1.1)));
  note(I, `Détecteur en alarme ${SERV[b.k].de}. ${nb(I.n, "patient")} et ${nb(I.eq, "soignant")} dans le bâtiment.`);
  E.ev.push(["feu", b.id]);
  return 1;
}
export const libre = (I, f) => !I.q[f];
export function ordre(E, k) {
  const I = E.inc,
    o = ORD[k];
  if (!I || I.fini || I.fait[k] != null || I.q[o.f]) return 0;
  if (k == "guide" && !I.fait.pomp) return 0;
  I.q[o.f] = { k, r: o.d * (exo(E) && o.f == "sec" ? 0.75 : 1) };
  return 1;
}
export function regle(E, c, v) {
  const I = E.inc;
  if (!I || I.fini) return;
  if (c == "mode" && I.mode != v) {
    I.mode = v;
    note(
      I,
      [
        "Les patients restent en chambre, portes closes.",
        "Transfert vers le secteur voisin, au même étage.",
        "Évacuation du bâtiment par les escaliers.",
      ][v],
    );
  }
  if (c == "ren" && v > I.ren) {
    I.renT = [...(I.renT || []), [I.m + 3, v - I.ren]];
    I.ren = v;
    note(I, `${v} soignants des autres services sont appelés.`);
  }
}
export const danger = (I) => I.n - I.ev - I.de;
function finTache(E, I, k) {
  I.fait[k] = I.m;
  const b = E.bats.find((z) => z.id == I.b);
  if (k == "verif") {
    if (!I.vrai) {
      note(I, "Fausse alarme : de la vapeur, dans l'office. Le pain a brûlé, rien d'autre.");
      return fin(E, I);
    }
    I.su = 1;
    note(I, "Le feu est confirmé, dans une chambre.");
    origine(I);
  }
  if (k == "portes")
    note(
      I,
      exo(E)
        ? "Portes fermées et ventilation coupée, comme à l'exercice."
        : "Portes fermées et ventilation coupée. Une cale en bois tenait la dernière.",
    );
  if (k == "ext") {
    if (!I.su && I.vrai) {
      I.su = 1;
      origine(I);
    }
    if (!I.vrai) return finTache(E, I, "verif");
    const p = lim(0.8 - I.I * 0.035 + (exo(E) ? 0.12 : 0) + (Q.comp(E) - 55) * 0.004, 0.03, 0.95);
    if (de(I) < p) {
      I.I = 0;
      note(I, "Le feu est éteint à l'extincteur.");
    } else note(I, "Les extincteurs sont vides. Le feu continue.");
  }
  if (k == "des") note(I, "Les trappes sont ouvertes, la fumée monte droit.");
  if (k == "guide") note(I, "Un agent attend au sas avec les plans et les clés.");
  if (k == "pomp") {
    I.arr = I.m + trajet(E, I);
    note(I, `Pompiers prévenus. Arrivée vers ${heure({ ...I, m: I.arr })}.`);
  }
  if (k == "samu") note(I, "Le SAMU envoie deux équipes et cherche des lits.");
  if (k == "ars") note(I, "ARS, préfecture et police sont informées.");
  if (k == "fam") note(I, "Les familles sont appelées une par une.");
}
function origine(I) {
  if (!I.or) return;
  I.or = 0;
  if (I.n < 1) return;
  I.n--;
  if (de(I) < 0.15 + I.I * 0.012) {
    I.mo++;
    note(I, "La personne qui occupait la chambre est morte avant l'arrivée des secours.");
  } else {
    I.gr++;
    I.bl++;
    note(I, "La personne qui occupait la chambre est sortie vivante, gravement brûlée.");
  }
}
/* le pont fermé impose le bateau ; une ambulance sans voie à elle partage l'allée */
function trajet(E, I) {
  const a = M.routeAmb(E);
  return 8 + de(I) * 4 + (E.pontF > E.t ? 14 : 0) + (a?.seule ? 0 : 2.5);
}
/* une fraction de minute */
export function pas(E, dt) {
  const I = E.inc;
  if (!I || I.fini) return;
  while (dt > 0 && !I.fini) {
    const d = Math.min(dt, 0.25);
    dt -= d;
    un(E, I, d);
  }
}
function un(E, I, d) {
  I.m += d;
  for (const f in I.q) {
    const q = I.q[f];
    if (!q) continue;
    q.r -= d;
    if (q.r <= 0) {
      I.q[f] = null;
      finTache(E, I, q.k);
      if (I.fini) return;
    }
  }
  for (const r of [...(I.renT || [])])
    if (I.m >= r[0]) {
      I.renA += r[1];
      I.renT.splice(I.renT.indexOf(r), 1);
      note(I, `${r[1]} soignants arrivent en renfort.`);
    }
  if (!I.vrai) {
    if (I.m > 12) finTache(E, I, "verif");
    return;
  }
  if (!I.su && I.m > 5) {
    I.su = 1;
    note(I, "Un soignant sort en courant : il y a des flammes.");
    origine(I);
  }
  if (I.mode < 0 && I.su && I.m > 7) {
    I.mode = 1;
    note(I, "Sans consigne, la cadre du service commence à déplacer les patients.");
  }
  if (I.fait.pomp == null && !I.q.tel && I.m > 11) {
    note(I, "La ville a vu la fumée et appelle elle-même les pompiers.");
    finTache(E, I, "pomp");
  }
  const po = I.fait.portes != null,
    pr = I.arr != null && I.m >= I.arr;
  if (pr && !I.la) {
    I.la = 1;
    I.feu0 = I.m + (I.fait.guide != null ? 1 : 4);
    note(I, "Les pompiers sont là. Leur chef prend le commandement des secours.");
  }
  const at = I.la && I.m >= I.feu0;
  I.at = at ? 1 : 0;
  I.I += I.I * (I.cr || 0.13) * (po ? 0.5 : 1) * (1 - I.I / 130) * (at ? 0.3 : 1) * d - (at ? 5.5 : 0) * d;
  I.I = lim(I.I, 0, 100);
  I.pic = Math.max(I.pic, I.I);
  I.S = lim(I.S + (I.I * 0.1 * (po ? 0.45 : 1) - (I.fait.des != null ? 2.5 : 0.6) - (at ? 2 : 0)) * d, 0, 100);
  /* le feu franchit une porte restée ouverte */
  if (!po && I.pic > 58 && I.ev && !I.pas) {
    I.pas = 1;
    note(I, "Le feu passe la porte du secteur voisin. Les patients déjà déplacés sont de nouveau en danger.");
    I.ev = 0;
    if (I.mode == 1) I.mode = 2;
  }
  const eq = I.eq + I.renA + (I.la ? 6 : 0);
  let r = I.mode < 1 ? 0 : eq * (I.mode == 1 ? 0.34 : 0.13) * (exo(E) ? 1.25 : 1) * d;
  I.cum = (I.cum || 0) + r;
  while (I.cum >= 1 && danger(I) > 0) {
    I.cum--;
    if (I.mode == 1) I.ev++;
    else I.de++;
  }
  if (danger(I) <= 0 && !I.vide && I.mode > 0) {
    I.vide = 1;
    note(I, "Plus aucun patient dans la zone.");
  }
  const re = danger(I),
    f = I.mode == 0 && po ? 0.5 : 1;
  if (re > 0) {
    if (de(I) < Math.max(0, I.S - 16) * 0.0014 * re * f * d) {
      I.n--;
      I.bl++;
      const g = de(I) < 0.35;
      if (g) I.gr++;
      note(I, `Un patient intoxiqué par la fumée est sorti${g ? ", inconscient" : ""}.`);
    }
    if (de(I) < Math.max(0, I.S - 38) * 0.0011 * re * f * d) {
      I.n--;
      I.mo++;
      note(I, "Un patient est mort, intoxiqué par la fumée.");
    }
  }
  if (I.de && [10, 11, 0, 1, 2].includes(M.mois(E)) && de(I) < I.de * 0.0009 * d) {
    I.de--;
    I.n--;
    I.bl++;
    note(I, "Un patient évacué souffre du froid.");
  }
  if (I.gr && de(I) < I.gr * (I.fait.samu != null ? 0.0025 : 0.011) * d) {
    I.gr--;
    I.bl--;
    I.mo++;
    note(I, "Un blessé grave est mort malgré les soins.");
  }
  if (I.I < 0.6) fin(E, I);
  if (I.m > 150) fin(E, I);
}
export const NIV = (I) => (!I.vrai ? 0 : I.pic < 14 ? 1 : I.pic < 48 ? 2 : 3);
export const NOMN = ["Fausse alarme", "Feu circonscrit", "Perte de capacité", "Aggravation"];
function fin(E, I) {
  I.fini = 1;
  I.nv = NIV(I);
  if (I.vrai && I.or) origine(I);
  const b = E.bats.find((z) => z.id == I.b),
    R = (I.res = { cout: 0, j: 0 });
  if (I.nv) {
    note(I, "Le feu est éteint. Rien n'est déplacé avant le passage des experts.");
    V.apprends(E, "feu");
    R.j = [0, 6, 28, 84][I.nv];
    R.cout = [0, 30, 140, 380][I.nv] + I.de * 2;
    M.verse(E, -R.cout, "Remise en état après l'incendie");
    if (b) {
      b.hs = E.t + R.j;
      b.hsT = "en travaux";
      b.fat = Math.min(96, b.fat + 4 + I.nv * 3);
    }
    /* les victimes sont de vrais patients de la partie : leur lit se libère, leur parcours s'arrête */
    const P = E.pats.filter((p) => p.b == I.b && p.et != "marche" && !p.mort);
    for (const p of P.splice(0, I.mo)) M.deces(E, p, "incendie");
    for (const p of P.splice(0, I.bl)) p.f = (p.f || 0) + 3;
    const ars = I.fait.ars != null;
    V.conf(E, "tut", (ars ? 1 : -6) - I.mo * 3);
    V.conf(E, "soi", I.mo ? -3 - I.mo : 4);
    V.conf(E, "usa", -I.mo * 4 - I.bl * 0.5 - (I.fait.fam == null ? 3 : 0));
    if (I.ren) for (const z of E.bats) if (z.id != I.b && z.s) z.fat = Math.min(96, z.fat + I.ren * 0.4);
    E.feuB = I.b;
    E.feuS = { t: E.t + 2, nv: I.nv, mo: I.mo, bl: I.bl };
  }
  E.crT = E.t;
  E.ev.push(["feufin"]);
}
/* sans joueur, ou si la partie a avancé d'un jour : la conduite attendue d'une équipe entraînée, après un temps d'hésitation */
export function auto(E) {
  const I = E.inc;
  if (!I) return;
  let g = 4000;
  while (!I.fini && g--) {
    if (I.m > 1) for (const k of ["pomp", "portes", "samu", "ext", "ars", "des", "guide", "fam"]) ordre(E, k);
    if (I.m > 3 && I.mode < 1) regle(E, "mode", 1);
    if (I.m > 4 && !I.ren) regle(E, "ren", 4);
    pas(E, 0.25);
  }
  range(E);
}
export function range(E) {
  E.inc = null;
}
/* à deux, le reste de l'hôpital continue. Sans ordre au bout de vingt secondes, le chef de la sécurité prend la main ; le bilan se range seul. Rend 1 quand il est rangé */
export function aDeux(E, dt) {
  const I = E.inc;
  if (!I) return 0;
  if (I.fini) {
    I.rf = (I.rf || 0) + dt;
    if (I.rf > 20) {
      range(E);
      return 1;
    }
    return 0;
  }
  I.re = (I.re || 0) + dt;
  const vide = !Object.keys(I.fait).length && !I.q.sec && !I.q.tel;
  if (!I.chef && ((vide && I.re > 20) || I.re > 75)) {
    I.chef = 1;
    note(I, "Le chef de la sécurité prend la main.");
  }
  if (I.chef) {
    for (const k of ["pomp", "portes", "samu", "ext", "ars", "des", "guide", "fam"]) ordre(E, k);
    if (I.mode < 1) regle(E, "mode", 1);
    if (!I.ren) regle(E, "ren", 4);
  }
  return 0;
}
/* deux jours plus tard : les travaux, et les familles s'il y a eu des morts */
export function suites(E) {
  const S = E.feuS;
  if (!S || E.t < S.t) return;
  E.feuS = null;
  if (S.mo) V.pose(E, "feu3");
  else if (S.nv > 1) V.pose(E, "feu2");
}
