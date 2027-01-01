/* La grande maison : les ennuis qui viennent avec la taille, quand les comptes vont bien.
   Constat : au-delà de 600 lits environ, les études trouvent des déséconomies d'échelle (Giancotti, Guglielmo, Mauro, PLoS ONE, 2017) ;
   en 2024, 59,5 % de la valeur des constructions des hôpitaux publics est amortie (DREES, édition 2026).
   L'île est petite : le jeu fait apparaître ces effets dès huit services. Seuils et effets : réglages du jeu. */
import { SERV } from "./donnees.js";
import * as M from "./moteur.js";
import * as V from "./socle.js";
import * as P from "./relations.js";
import * as CQ from "./clinique.js";
const AN = 364,
  lim = (x, a = 0, b = 100) => Math.max(a, Math.min(b, x)),
  nb = (n, m) => `${n} ${m}${n > 1 ? "s" : ""}`,
  min = (s) => s[0].toLowerCase() + s.slice(1);
export const vifs = (E) => E.bats.filter((b) => b.ok && b.k != "arb" && !b.som),
  SEUILG = 8,
  ouvert = (E) => !!E.gs || (vifs(E).length >= SEUILG && E.t >= 728);
export const gs = (E) => (E.gs ??= { n: { adm: 0, silo: 0, clin: 0 }, r: {}, t0: E.t });
/* l'âge d'un bâtiment, en années depuis sa construction, son extension ou sa rénovation */
export const age = (E, b) => (E.t - Math.max(b.reno || 0, (b.dates || [0]).at(-1))) / AN,
  use = (E, b) => lim(((age(E, b) - 1.6) / 2.4) * 100);
const T = (E) => vifs(E).length,
  niv = (E) => vifs(E).reduce((s, b) => s + b.niv, 0);
/* c : une fois. a : par an. j : délai. pb : le problème visé. v : points en moins */
export const REM = {
  pole: {
    pb: "adm",
    v: 30,
    t: "Des pôles qui signent leurs dépenses courantes",
    x: "Un chef de pôle, un cadre, un gestionnaire. Les commandes de tous les jours ne passent plus par votre bureau.",
    c: 80,
    a: 90,
    j: 84,
    ag: 1,
  },
  form: {
    pb: "adm",
    v: 16,
    t: "Supprimer un formulaire sur trois",
    x: "Une demi-journée avec ceux qui les remplissent. Le formulaire de suppression est le premier supprimé.",
    c: 10,
    a: 0,
    j: 28,
    ag: 1,
  },
  guichet: {
    pb: "adm",
    v: 20,
    t: "Un guichet unique pour les services",
    x: "Une adresse et un numéro pour les travaux, les achats et les plannings.",
    c: 120,
    a: 110,
    j: 56,
  },
  lits: {
    pb: "silo",
    v: 30,
    t: "Une cellule qui attribue les lits",
    x: "Trois personnes voient tous les lits de l'hôpital, et décident pour tous les services.",
    c: 60,
    a: 190,
    j: 56,
  },
  point: {
    pb: "silo",
    v: 14,
    t: "Dix minutes chaque matin, tous services réunis",
    x: "Debout, sans diaporama. Qui a un lit, qui en cherche un.",
    c: 0,
    a: 15,
    j: 14,
    ag: 1,
  },
  sortie: {
    pb: "silo",
    v: 18,
    t: "Une équipe commune pour préparer les sorties",
    x: "Assistante sociale, infirmière et transport au même numéro, pour tous les services.",
    c: 40,
    a: 160,
    j: 56,
  },
  soir: {
    pb: "clin",
    v: 28,
    t: "Des consultations le soir et le samedi",
    x: "Ce que la clinique propose déjà, au tarif de l'hôpital.",
    c: 90,
    a: 150,
    j: 56,
  },
  medv: {
    pb: "clin",
    v: 22,
    t: "Une ligne directe pour les médecins de ville",
    x: "Un spécialiste répond dans l'heure. Les patients suivent.",
    c: 20,
    a: 95,
    j: 42,
  },
};
export const PB = {
  adm: {
    t: "La lourdeur administrative",
    x: "Plus il y a de services, plus une décision traverse de bureaux.",
    ef: (n) => `Candidats −${Math.round(n * 0.2)} %, frais de structure +${(n * 0.05).toFixed(1).replace(".", ",")} %.`,
    m: (n) => [
      ["rec", 1 - n * 0.002],
      ["ch", 1 + n * 0.0005],
    ],
  },
  silo: {
    t: "Les services qui ne se parlent pas",
    x: "Chacun organise ses lits pour lui. Le patient attend entre deux portes.",
    ef: (n) => `Séjours plus longs de ${(n * 0.09).toFixed(1).replace(".", ",")} %.`,
    m: (n) => [["los", 1 + n * 0.0009]],
  },
  clin: {
    t: "La clinique d'en face contre-attaque",
    x: "Votre succès l'inquiète. Elle vise vos patients d'un jour et vos médecins.",
    ef: (n) => `Patients d'un jour adressés −${Math.round(n * 0.3)} %, recrutement médical −${Math.round(n * 0.25)} %.`,
    m: (n) => [
      ["jour", 1 - n * 0.003],
      ["recM", 1 - n * 0.0025],
    ],
  },
};
export const cibleG = (E, k) => {
  const G = gs(E),
    r = Object.keys(REM)
      .filter((q) => REM[q].pb == k && G.r[q]?.f <= E.t)
      .reduce((s, q) => s + REM[q].v, 0),
    f = E.pol?.fait || {},
    n = T(E),
    an = M.annee(E);
  if (k == "adm")
    return lim(8 * (n - SEUILG + 1) + 2 * (E.regles || []).length + 6 * (an - 3) - r - (f.poles ? 20 : 0), 0, 95);
  if (k == "silo")
    return lim(
      7 * (n - SEUILG + 1) +
        (niv(E) - n) * 3 +
        6 * (an - 3) -
        r -
        (f.unique ? 22 : 0) -
        (E.bats.some((b) => b.k == "dim" && b.am?.bord?.f <= E.t) ? 8 : 0),
      0,
      95,
    );
  return CQ.cible(E, r);
};
export function peutG(E, k) {
  const R = REM[k],
    G = gs(E);
  return !G.r[k] && E.argent >= R.c && (!R.ag || P.pol(E).ag >= 1);
}
export function remede(E, k) {
  if (!peutG(E, k)) return null;
  const R = REM[k];
  if (R.ag) P.pol(E).ag--;
  if (R.c) M.verse(E, -R.c, R.t);
  gs(E).r[k] = { f: E.t + R.j };
  return `${R.t} : en place dans ${nb(Math.round(R.j / 7), "semaine")}.`;
}
export const prixReno = (b) => Math.round((SERV[b.k].cout * b.niv * 0.16) / 50) * 50;
export function renove(E, b) {
  const p = prixReno(b);
  if (!M.peutPayer(E, p) || b.renF) return null;
  M.investit(E, b, p);
  b.renF = E.t + 42;
  b.hs = E.t + 42;
  b.hsT = "en travaux";
  E.carte = null;
  V.apprends(E, "vetuste");
  return `${SERV[b.k].nom} : six semaines de travaux, avec la moitié de l'équipement.`;
}
export function modifs(E) {
  if (!E.gs) return [];
  const m = [];
  for (const k in PB) {
    const n = E.gs.n[k];
    if (n > 8) for (const [cle, v] of PB[k].m(n)) m.push({ cle, v });
  }
  for (const k in E.gs.r) if (E.gs.r[k].f <= E.t) m.push({ cle: "dot", v: -REM[k].a });
  const V0 = vifs(E),
    u = V0.reduce((s, b) => s + use(E, b), 0) / Math.max(1, V0.length);
  if (u > 8) m.push({ cle: "ch", v: 1 + u * 0.0009 });
  return m;
}

/* ---------- l'arbitrage : deux services veulent le même argent. Chacun a une vraie raison */
const DEMG = {
  med: ["un moniteur par chambre", 420],
  ger: ["des rails au plafond pour lever les patients", 380],
  chir: ["une salle de pansements plus grande", 460],
  bloc: ["une table d'opération motorisée", 620],
  ima: ["un second scanner d'occasion", 700],
  lab: ["un automate de nuit", 340],
  smr: ["un bassin de rééducation", 520],
  hdj: ["huit fauteuils de plus", 300],
  mat: ["une baignoire de naissance", 260],
  rea: ["quatre respirateurs", 560],
  dia: ["quatre générateurs", 400],
  uhcd: ["six moniteurs reliés aux urgences", 240],
  psy: ["un salon calme et un jardin clos", 320],
  ped: ["un lit de parent par chambre", 280],
  pal: ["une cuisine et un salon des familles", 220],
  urg: ["une salle de déchocage", 540],
};
function duo(E) {
  const L = vifs(E)
    .filter((b) => DEMG[b.k])
    .sort((a, b) => (b.oc || 0) + (b.jal || 0) * 0.1 - (a.oc || 0) - (a.jal || 0) * 0.1);
  if (L.length < 4) return null;
  const i = Math.floor(V.de1(E, "duo" + Math.floor(E.t)) * 3);
  return [L[0].id, L[1 + i].id];
}
const pr = (E) => (E.arb || []).map((id) => E.bats.find((b) => b.id == id)).filter(Boolean),
  don = (E, b) => {
    const [, p] = DEMG[b.k];
    M.investit(E, b, p);
    b.arb = (b.arb || 0) + 1;
    b.jal = 0;
    b.fat = lim(b.fat - 6, 8, 96);
  };
export const CARTE = {
  arbitrage: {
    t: "Deux services, une seule enveloppe",
    j: 28,
    d: 2,
    txt: (E) => {
      const [a, b] = pr(E);
      return a && b
        ? `${SERV[a.k].nom} demande ${DEMG[a.k][0]}. ${SERV[b.k].nom} demande ${DEMG[b.k][0]}. Chacun a apporté un tableau qui prouve que l'autre peut attendre.`
        : "Deux services se disputent une enveloppe.";
    },
    c: [
      {
        t: (E) => (pr(E)[0] ? SERV[pr(E)[0].k].nom : "Le premier"),
        e: (E) => {
          const b = pr(E)[0];
          return b
            ? `${DEMG[b.k][1]} 000 €. Occupation ${Math.round((b.oc || 0) * 100)} %, fatigue ${Math.round(b.fat)}. Séjours et examens plus courts de 7 % dans ce service.`
            : "";
        },
        si: (E) => {
          const b = pr(E)[0];
          return !!b && M.peutPayer(E, DEMG[b.k][1]);
        },
        f: (E) => {
          const [a, b] = pr(E);
          if (!a) return "";
          don(E, a);
          if (b) {
            b.jal = (b.jal || 0) + 1;
            b.fat = lim(b.fat + 4, 8, 96);
          }
          V.conf(E, "med", -1);
          return `Le matériel arrive ${SERV[a.k].de}. ${b ? `On n'en parle pas ${SERV[b.k].de}, on en parle partout ailleurs.` : ""}`;
        },
      },
      {
        t: (E) => (pr(E)[1] ? SERV[pr(E)[1].k].nom : "Le second"),
        e: (E) => {
          const b = pr(E)[1];
          return b
            ? `${DEMG[b.k][1]} 000 €. Occupation ${Math.round((b.oc || 0) * 100)} %, fatigue ${Math.round(b.fat)}. Séjours et examens plus courts de 7 % dans ce service.`
            : "";
        },
        si: (E) => {
          const b = pr(E)[1];
          return !!b && M.peutPayer(E, DEMG[b.k][1]);
        },
        f: (E) => {
          const [a, b] = pr(E);
          if (!b) return "";
          don(E, b);
          if (a) {
            a.jal = (a.jal || 0) + 1;
            a.fat = lim(a.fat + 4, 8, 96);
          }
          V.conf(E, "med", -1);
          return `Le matériel arrive ${SERV[b.k].de}.`;
        },
      },
      {
        t: "Reporter les deux demandes",
        e: "Aucune dépense. Confiance des médecins −4.",
        f: (E) => {
          for (const b of pr(E)) b.jal = (b.jal || 0) + 1;
          V.conf(E, "med", -4);
          return "Les deux services sont enfin d'accord sur quelque chose : vous.";
        },
      },
    ],
  },
  debauche: {
    t: "La clinique ouvre un centre d'imagerie et de consultation",
    j: 21,
    d: 2,
    txt: (E) =>
      `${CQ.fermee(E) ? "Ses urgences sont fermées, elle se concentre sur les rendez-vous. " : ""}Elle a repeint sa façade, et écrit à vos patients. Vous soignez ${Math.round(M.part(E) * 100)} % des patients de la ville, elle le reste.`,
    c: [
      {
        t: "Répondre par des délais plus courts",
        e: "140 000 € par an. Rendez-vous sous dix jours, confiance des habitants +2.",
        f: (E) => {
          V.effet(E, "dot", -140);
          V.effet(E, "usa", 2);
          gs(E).n.clin = lim(gs(E).n.clin - 20);
          CQ.renforce(E, -4);
          return "Les rendez-vous tombent à dix jours. La clinique annonce neuf.";
        },
      },
      {
        t: "Retenir vos médecins",
        e: "180 000 € de primes, une fois. Confiance des médecins +4.",
        f: (E) => {
          M.verse(E, -180);
          V.conf(E, "med", 4);
          return "Personne ne part. Deux médecins demandent tout de même le numéro de la clinique, par curiosité.";
        },
      },
      {
        t: "Laisser faire",
        e: "Deux médecins partent, la concurrence augmente.",
        f: (E) => {
          const L = vifs(E)
            .filter((b) => b.m > 2)
            .sort((a, b) => b.m - a.m)
            .slice(0, 2);
          for (const b of L) b.m--;
          gs(E).n.clin = lim(gs(E).n.clin + 20);
          CQ.renforce(E, 8);
          return "Deux blouses de moins au vestiaire. Elles étaient repassées.";
        },
      },
    ],
  },
  territoire: {
    t: "Les hôpitaux voisins veulent des équipes communes",
    j: 35,
    d: 2,
    txt: () =>
      "Trois petits hôpitaux du groupement manquent de médecins. Ils proposent des équipes partagées, dirigées depuis chez vous. L'ARS y tient.",
    c: [
      {
        t: "Partager vos médecins deux jours par semaine",
        e: "ARS +6, recrutement médical +12 %, 220 000 € versés par an. Deux médecins de moins ici.",
        f: (E) => {
          V.conf(E, "tut", 6);
          V.effet(E, "recM", 1.12);
          V.effet(E, "dot", 220);
          const L = vifs(E)
            .filter((b) => b.m > 2)
            .sort((a, b) => b.m - a.m)
            .slice(0, 2);
          for (const b of L) b.m--;
          return "Vos médecins découvrent un hôpital où l'on se gare devant la porte.";
        },
      },
      {
        t: "Prendre leurs patients compliqués",
        e: "6 % d'arrivées en plus, 260 000 € par an.",
        f: (E) => {
          V.effet(E, "vague", 1.06);
          V.effet(E, "dot", 260);
          V.conf(E, "tut", 3);
          return "Les transferts arrivent le vendredi à 17 h, tous.";
        },
      },
      {
        t: "Refuser",
        e: "ARS −6. Vos équipes restent au complet.",
        f: (E) => {
          V.conf(E, "tut", -6);
          V.conf(E, "med", 1);
          return "Le groupement prend acte. Le compte rendu fait onze pages, vous y figurez à chacune.";
        },
      },
    ],
  },
  toit: {
    t: "Le toit fuit",
    j: 10,
    d: 1,
    crise: 1,
    txt: (E) => {
      const b = E.bats.find((b) => b.id == E.toitB);
      return b
        ? `${SERV[b.k].nom} : l'eau entre par le plafond. Le bâtiment a ${age(E, b).toFixed(1).replace(".", ",")} ans de service sans travaux.`
        : "L'eau entre par le plafond.";
    },
    c: [
      {
        t: "Rénover le bâtiment",
        e: (E) => {
          const b = E.bats.find((b) => b.id == E.toitB);
          return b
            ? `${prixReno(b).toLocaleString("fr")} 000 € et six semaines à moitié d'équipement. Le bâtiment repart à neuf.`
            : "";
        },
        si: (E) => {
          const b = E.bats.find((b) => b.id == E.toitB);
          return !!b && M.peutPayer(E, prixReno(b));
        },
        f: (E) =>
          renove(
            E,
            E.bats.find((b) => b.id == E.toitB),
          ) || "",
      },
      {
        t: "Poser une bâche",
        e: "30 000 €. Le service tourne à moitié pendant deux semaines, et le toit fuira de nouveau.",
        f: (E) => {
          const b = E.bats.find((b) => b.id == E.toitB);
          M.verse(E, -30);
          if (b) {
            b.hs = E.t + 14;
            b.hsT = "fuite d'eau";
          }
          return "La bâche est bleue. Elle s'accorde avec la mer.";
        },
      },
    ],
  },
};

export function passe(E) {
  if (!ouvert(E)) return;
  const G = gs(E),
    j = Math.floor(E.t),
    nu = T(E);
  if (!G.dit && nu >= SEUILG && !E.seul) {
    G.dit = 1;
    V.apprends(E, "taille");
    E.ev.push([
      "dit",
      "Huit services : l'hôpital change de taille, et d'ennuis. Voir « Grande maison », dans « Faire tourner ».",
    ]);
  }
  for (const k in PB) G.n[k] += (cibleG(E, k) - G.n[k]) * 0.008;
  for (const k in G.r)
    if (!G.r[k].d && G.r[k].f <= E.t) {
      G.r[k].d = 1;
      E.ev.push(["dit", `${REM[k].t} : en place.`]);
    }
  for (const b of E.bats)
    if (b.renF && E.t >= b.renF) {
      b.renF = 0;
      b.reno = E.t;
      E.ev.push(["dit", `${SERV[b.k].nom} : travaux terminés, bâtiment remis à neuf.`]);
    }
  if (
    E.seul ||
    E.nuit ||
    E.noir ||
    E.inc ||
    E.pol?.gr ||
    E.cartes?.length ||
    nu < SEUILG ||
    j < (G.cT ?? G.t0 + 40) ||
    j % AN > 345
  )
    return;
  const an = M.annee(E),
    L = [],
    vieux = vifs(E)
      .filter((b) => use(E, b) > 45 && !b.renF)
      .sort((a, b) => use(E, b) - use(E, a))[0],
    vu = (k) => j - (G.v?.[k] ?? -9999);
  if (vieux && vu("toit") > 200) L.push("toit");
  if (vu("arbitrage") > 290 && duo(E)) L.push("arbitrage");
  if (an > 2 && G.n.clin > 18 && vu("debauche") > 420) L.push("debauche");
  if (an > 2 && vu("territoire") > 9000) L.push("territoire");
  if (!L.length || (an > 5 && !E.duo)) {
    G.cT = j + 14;
    return;
  }
  const k = L[Math.floor(V.de1(E, "gr" + j) * L.length)];
  if (k == "toit") E.toitB = vieux.id;
  if (k == "arbitrage") E.arb = duo(E);
  (G.v ??= {})[k] = j;
  G.cT = j + 48 + Math.floor(V.de1(E, "gt" + j) * 45);
  V.pose(E, k);
}
export const SAVOIR = {
  taille: [
    "Grandir ne rend pas toujours plus efficace",
    "Une revue de la littérature de 2017 situe les économies d'échelle entre 200 et 300 lits, et l'effet inverse au-delà d'environ 600 lits. Le jeu fait apparaître ces difficultés dès huit services, parce que l'île est petite.",
    "Giancotti, Guglielmo et Mauro, PLoS ONE, 2017",
  ],
  vetuste: [
    "Un bâtiment s'use même quand il sert bien",
    "En 2024, 59,5 % de la valeur des constructions des hôpitaux publics est déjà amortie, contre 58,5 % en 2023. Pour les équipements, 79,3 %. Dans le jeu, un bâtiment commence à s'user après un an et demi.",
    "DREES, Les établissements de santé, édition 2026, fiche 25",
  ],
};

/* ---------- la fiche */
const bar = (v, c) => `<i class="jg"><i style="width:${lim(v).toFixed(0)}%;background:${c}"></i></i>`,
  co = (n) => (n > 55 ? "#c22d25" : n > 25 ? "#f0b91e" : "#197754");
export function fiche(E, entete, eur) {
  const G = gs(E),
    A = P.pol(E).ag,
    V0 = vifs(E)
      .map((b) => [b, use(E, b)])
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  return (
    entete("Grande maison", "#44443f") +
    Object.entries(PB)
      .map(([k, p]) => {
        const n = G.n[k];
        return `<section><h3>${p.t}</h3>${bar(n, co(n))}<p>${p.x} ${n > 8 ? `<b>${p.ef(n)}</b>` : "<b>Sans effet aujourd'hui.</b>"}</p>${Object.entries(
          REM,
        )
          .filter(([, r]) => r.pb == k)
          .map(([q, r]) => {
            const z = G.r[q];
            return z
              ? `<div class="amf ${z.f <= E.t ? "ok" : ""}"><b>${r.t}</b><span>${z.f <= E.t ? "En place" : `Encore ${nb(Math.max(1, Math.ceil((z.f - E.t) / 7)), "semaine")}`}</span></div>`
              : `<button class="bt ch g" data-rem="${q}" ${peutG(E, q) ? "" : "disabled"}>${r.t}<small>${r.x}<br><b>${r.c ? eur(r.c) : "Gratuit au départ"}${r.a ? `, puis ${eur(r.a)} par an` : ""}${r.ag ? ", une demi-journée de votre agenda" : ""}.</b>${r.ag && A < 1 ? " Votre agenda est plein." : ""}</small></button>`;
          })
          .join("")}</section>`;
      })
      .join("") +
    `<section><h3>Les bâtiments qui vieillissent</h3><p>Un bâtiment usé consomme plus et tombe en panne.</p>${V0.map(([b, u]) => `<div class="amf"><b>${SERV[b.k].nom}</b>${bar(u, co(u))}${b.renF ? `<span>En travaux</span>` : u > 20 ? `<button class="bt g" data-reno="${b.id}" ${M.peutPayer(E, prixReno(b)) ? "" : "disabled"}>Rénover, ${eur(prixReno(b))}</button>` : "<span>Bon état</span>"}</div>`).join("")}</section>`
  );
}
