/* La table de négociation : les deux joueurs composent eux-mêmes un accord, se répondent, promettent, empruntent, et tiennent parole ou non.
   Règles et écran. Une seule négociation à la fois. L'accord vaut dès que l'un accepte ce que l'autre a écrit. Montants, durées et effets : réglages du jeu. */
import * as M from "./moteur.js";
import * as V from "./socle.js";
import * as LO from "./lots.js";
import * as BE from "./berceau.js";
import * as VI from "./ville.js";
import { QUARTIERS } from "./opinion.js";
import * as TR from "./trio.js";
const D = (E) => E.duo,
  min = (s) => s.replace(/^./, (c) => c.toLowerCase()),
  e0 = (k) => (k >= 1000 ? `${(k / 1000).toLocaleString("fr")}\u00a0M€` : `${Math.round(k)}\u00a0000\u00a0€`),
  lui = (E) => D(E)?.lui || "L'autre hôpital",
  KQ = Object.keys(QUARTIERS);
let O = null;
export const relie = (o) => (O = o);
const LONG = 28,
  PERIME = 45,
  REPOS = 40,
  TAUX = 0.1,
  AMENDE = 200;
export const engs = (E) => (D(E).eng ??= []);
const matO = (E) => E.bats.find((b) => b.k == "mat" && b.ok && !b.som && !b.ch);
const nus = (E) => LO.LOTS.filter((l) => LO.cessible(E, l.id)).map((l) => l.id),
  siens = (E) => LO.LOTS.filter((l) => LO.demandable(E, l.id)).map((l) => l.id),
  preuve = (E) => D(E).af.find((a) => a.pr && !a.fin);
/* t : le titre. n : les choix. x : ce que l'on lit dans l'accord. ok : celui qui donne le peut-il ? don, prend : l'effet chez l'un et chez l'autre */
export const CL = {
  arg: {
    t: "Argent",
    n: () => [100, 250, 500],
    l: e0,
    x: e0,
    ok: (E, v) => M.peutPayer(E, v),
    don: (E, v) => M.verse(E, -v, `Accord avec ${lui(E)}`),
    prend: (E, v) => M.verse(E, v, `Accord avec ${lui(E)}`),
  },
  pret: {
    t: "Prêt sur six mois",
    n: () => [300, 600],
    l: e0,
    x: (v) => `un prêt de ${e0(v)}, rendu dans six mois avec 10 % d'intérêts`,
    ok: (E, v) => M.peutPayer(E, v),
    don: (E, v, i) => {
      M.mouv(E, -v, `Prêt à ${lui(E)}`);
      engs(E).push({ c: "pret", de: "l", v, i, f: E.t + 182 });
    },
    prend: (E, v, i) => {
      M.mouv(E, v, `Prêt de ${lui(E)}`);
      engs(E).push({ c: "pret", de: "m", v, i, f: E.t + 182 });
    },
  },
  soi: {
    t: "Soignants, pour toujours",
    n: () => [2, 4],
    l: (v) => `${v}`,
    x: (v) => `${v} soignants, pour toujours`,
    ok: (E, v) => E.bats.filter((b) => b.ok && !b.som).reduce((s, b) => s + Math.max(0, b.s - 2), 0) >= v + 4,
    don: (E, v) => {
      let n = v;
      for (const b of [...E.bats].filter((b) => b.ok && b.s > 2).sort((a, b) => b.s - a.s)) {
        while (n && b.s > 2) {
          b.s--;
          n--;
        }
        if (!n) break;
      }
    },
    prend: (E, v) => {
      E.volantS = (E.volantS || 0) + v;
    },
  },
  ren: {
    t: "Une équipe prêtée",
    n: () => [1],
    l: () => "4 mois",
    x: () => "une équipe prêtée pendant quatre mois",
    don: (E) => V.effet(E, "fat", 4, 120),
    prend: (E) => V.effet(E, "fat", -6, 120),
    e: ["Fatigue +4", "Fatigue −6"],
  },
  qua: {
    t: "Le soutien d'un quartier",
    n: () => KQ,
    l: (k) => QUARTIERS[k].t,
    x: (k) => `le soutien d'un quartier, ${min(QUARTIERS[k].t)}`,
    ok: () => 1,
    don: (E, k) => {
      const q = (D(E).q ??= {});
      q[k] = Math.max(-20, (q[k] || 0) - 10);
    },
    prend: (E, k) => {
      const q = (D(E).q ??= {});
      q[k] = Math.min(60, (q[k] || 0) + 14);
    },
    e: ["Soutien −10", "Soutien +14"],
  },
  ter: {
    t: "Un terrain nu",
    n: (E, moi) => (moi ? nus(E) : siens(E)),
    l: (i) => LO.LOTS[i].nom,
    x: (i) => `un terrain : ${min(LO.LOTS[i].nom)}`,
    ok: (E, i) => LO.cessible(E, +i),
    don: (E, i) => LO.cede(E, +i),
    prend: () => {},
  },
  sil: {
    t: "L'oubli d'une preuve",
    n: (E, moi) => (moi ? (preuve(E) ? [1] : []) : D(E).vus || (D(E).pris || 0) > E.t - 364 ? [1] : []),
    l: () => "Une affaire",
    x: () => "l'oubli d'une affaire déjà prouvée",
    ok: (E) => !!preuve(E),
    don: (E) => {
      const a = preuve(E);
      if (a) a.fin = "Oubliée, comme convenu.";
    },
    prend: () => {},
  },
  fer: {
    t: "Fermer sa maternité",
    n: (E, moi) => ((moi ? matO(E) : E.duo && BE.ouverte(E, TR.lui(E))) ? [1] : []),
    l: () => "Mise en sommeil",
    x: () => "la fermeture de la maternité de celui qui donne",
    ok: (E) => !!matO(E),
    don: (E) => {
      const b = matO(E);
      if (b) M.dort(E, b);
    },
    prend: () => {},
  },
  paix: {
    p: 182,
    t: "Promettre : aucun coup",
    n: () => [1],
    l: () => "6 mois",
    x: () => "la promesse de ne préparer aucun coup pendant six mois",
  },
  stop: {
    p: 273,
    t: "Promettre : aucun terrain",
    n: () => [1],
    l: () => "9 mois",
    x: () => "la promesse de n'acheter aucun terrain pendant neuf mois",
  },
  aide: {
    p: 546,
    t: "Promettre : du renfort",
    n: () => [1],
    l: () => "Prochaine catastrophe",
    x: () => "la promesse d'envoyer du renfort à la prochaine catastrophe commune",
  },
  ser: {
    p: 728,
    t: "Devoir un service",
    n: () => [1],
    l: () => "À réclamer",
    x: () => "un service, à réclamer dans les deux ans",
  },
};
for (const k of ["paix", "stop", "aide", "ser"])
  Object.assign(CL[k], {
    don: (E, v, i) => engs(E).push({ c: k, de: "m", i, f: E.t + CL[k].p }),
    prend: (E, v, i) => engs(E).push({ c: k, de: "l", i, f: E.t + CL[k].p }),
  });
const cles = (o) => Object.keys(o || {}).filter((k) => CL[k]);
export const dit = (o) =>
  cles(o)
    .map((k) => CL[k].x(o[k]))
    .join(", ") || "rien";
const peut = (E, o) => cles(o).every((k) => !CL[k].ok || CL[k].ok(E, o[k]));
const net = (E, o) => {
  const r = {};
  for (const k of cles(o)) {
    const v = o[k];
    if (k == "qua" ? KQ.includes(v) : k == "ter" ? LO.LOTS[v] : Number.isFinite(+v) && +v > 0 && +v <= 600) r[k] = v;
  }
  return r;
};

/* ---------- le brouillon : ce que le joueur est en train d'écrire. Il n'est pas enregistré */
export const br = { g: {}, r: {}, der: 0 };
export const vide = () => {
  br.g = {};
  br.r = {};
  br.der = 0;
};
export const choisit = (c, k, v) => {
  const o = br[c];
  if (!o || !CL[k]) return;
  if (String(o[k]) == v) delete o[k];
  else o[k] = isNaN(v) ? v : +v;
};
const ferme = (E) => (D(E).tbT || 0) > E.t;
export const empeche = (E) => {
  const d = D(E);
  return ferme(E)
    ? `${d.lui} s'est levé de table. Retour possible dans ${Math.ceil(d.tbT - E.t)} jours.`
    : d.neg?.de == "m"
      ? `${d.lui} lit votre proposition.`
      : !cles(br.g).length && !cles(br.r).length
        ? "Choisissez au moins une ligne."
        : !peut(E, br.g)
          ? "Vous ne pouvez pas donner tout cela aujourd'hui."
          : "";
};
const rappelle = (E) => {
  const f = (c) => c.k == "duo_table" && (!E.tri || c.l == E.tri.f);
  for (const c of E.cartes) if (f(c)) c.x = 1;
  E.cartes = E.cartes.filter((c) => !f(c));
};
export function envoie(E) {
  const d = D(E);
  if (empeche(E)) return null;
  if (d.neg?.de == "l" && d.neg.der) return null;
  const tour = (d.neg?.tour || 0) + 1,
    i = d.neg?.i || `${TR.graine(E)}${Math.floor(E.t * 100)}`;
  d.neg = { i, de: "m", g: net(E, br.g), r: net(E, br.r), der: br.der ? 1 : 0, tour, t: E.t };
  rappelle(E);
  O.envoi(E, { k: "tb", a: "of", i, g: d.neg.r, r: d.neg.g, der: d.neg.der, tour });
  vide();
  return `Votre ${tour > 1 ? "contre-proposition" : "proposition"} est sur le bureau de ${d.lui}.`;
}
const applique = (E, n) => {
  for (const k of cles(n.g)) CL[k].don(E, n.g[k], n.i);
  for (const k of cles(n.r)) CL[k].prend(E, n.r[k], n.i);
};
export function accepte(E) {
  const d = D(E),
    n = d.neg;
  if (!n || n.de != "l" || !peut(E, n.g)) return null;
  d.neg = null;
  rappelle(E);
  O.envoi(E, { k: "tb", a: "ok", i: n.i });
  applique(E, n);
  O.note(E, `Accord signé. Vous donnez : ${dit(n.g)}. Vous recevez : ${dit(n.r)}.`);
  return `Accord signé. Vous recevez : ${dit(n.r)}.`;
}
export function refuse(E) {
  const d = D(E),
    n = d.neg;
  if (!n || n.de != "l") return null;
  d.neg = null;
  rappelle(E);
  if (n.der) d.tbT = E.t + REPOS;
  O.envoi(E, { k: "tb", a: "non", i: n.i, der: n.der });
  return n.der
    ? `C'était sa dernière offre. Plus personne à table pendant ${REPOS} jours.`
    : "Vous repoussez la feuille, sans un mot.";
}
/* reprendre sa proposition à l'envers, pour la corriger */
export function corrige(E) {
  const n = D(E).neg;
  if (!n || n.de != "l" || n.der) return 0;
  br.g = { ...n.g };
  br.r = { ...n.r };
  br.der = 0;
  return 1;
}

/* ---------- la parole donnée */
export const promis = (E, c) => engs(E).find((e) => e.c == c && e.de == "m");
export function viole(E, c) {
  if (!E.duo) return 0;
  const e = promis(E, c);
  if (!e) return 0;
  const d = D(E);
  d.eng = d.eng.filter((z) => z != e);
  M.verse(E, -AMENDE, "Promesse rompue");
  V.conf(E, "med", -4);
  V.conf(E, "usa", -3);
  d.pen = (d.pen || 0) + 4;
  O.envoi(E, { k: "tb", a: "rompu", c, i: e.i });
  O.dit(
    E,
    `Vous aviez promis à ${d.lui}. L'accord écrit prévoyait ${e0(AMENDE)} : ils sont partis. Confiance des médecins −4, des habitants −3, et quatre points d'influence de moins.`,
  );
  return 1;
}
export function tenue(E, c) {
  const e = E.duo && promis(E, c);
  if (!e) return;
  const d = D(E);
  d.eng = d.eng.filter((z) => z != e);
  O.points(E, 1);
  V.conf(E, "med", 2);
  O.dit(E, `Promesse tenue envers ${d.lui}. Confiance des médecins +2, et un point d'influence.`);
}
const SERVICE = {
  arg: ["200 000 €", (E) => M.verse(E, -200, "Service rendu"), (E) => M.verse(E, 200, `Service de ${lui(E)}`)],
  ren: ["Une équipe pendant deux mois", (E) => V.effet(E, "fat", 4, 60), (E) => V.effet(E, "fat", -6, 60)],
  mot: ["Un éloge public dans le journal", (E) => V.conf(E, "usa", -2), (E) => V.conf(E, "usa", 5)],
};
export function reclame(E, x) {
  const e = engs(E).find((e) => e.c == "ser" && e.de == "l" && !e.at);
  if (!e || !SERVICE[x]) return null;
  e.at = E.t;
  e.x = x;
  O.envoi(E, { k: "tb", a: "app", i: e.i, x });
  return `${lui(E)} relit le papier qu'il a signé.`;
}
export function efface(E, i) {
  const d = D(E),
    e = engs(E).find((e) => e.c == "pret" && e.de == "l" && e.i == i);
  if (!e) return null;
  d.eng = d.eng.filter((z) => z != e);
  V.conf(E, "usa", 4);
  O.points(E, 1);
  O.envoi(E, { k: "tb", a: "eff", i });
  return "La dette est effacée. La ville l'a su très vite. Confiance des habitants +4, et un point d'influence.";
}

export const RECU = {
  tb(E, m) {
    const d = D(E),
      n = d.neg;
    if (m.a == "of") {
      if (n?.de == "m" && n.i != m.i && d.hote) return;
      /* deux propositions croisées : celle de l'hôte reste */ rappelle(E);
      d.neg = { i: m.i, de: "l", g: net(E, m.g), r: net(E, m.r), der: m.der ? 1 : 0, tour: +m.tour || 1, t: E.t };
      V.pose(E, "duo_table");
      return;
    }
    if (m.a == "ok") {
      if (n?.i != m.i || n.de != "m") return;
      d.neg = null;
      applique(E, n);
      O.dit(E, `${d.lui} signe votre accord. Vous recevez : ${dit(n.r)}. Vous donnez : ${dit(n.g)}.`);
      E.ev.push(["duo", "suite"]);
      return;
    }
    if (m.a == "non") {
      if (n?.i != m.i || n.de != "m") return;
      d.neg = null;
      if (m.der) d.tbT = E.t + REPOS;
      O.dit(
        E,
        m.der
          ? `${d.lui} refuse votre dernière offre. Plus personne à table pendant ${REPOS} jours.`
          : `${d.lui} refuse votre proposition.`,
      );
      return;
    }
    if (m.a == "ter") {
      LO.recoitDe(E, m.l);
      O.dit(E, `${LO.LOTS[m.l].nom} : le terrain est maintenant à vous.`);
      return;
    }
    if (m.a == "terx") {
      M.verse(E, m.v, "Terrain promis, non livré");
      O.dit(E, `Un bâtiment occupe déjà le terrain promis par ${d.lui}. Il vous verse ${e0(m.v)} à la place.`);
      return;
    }
    const e = engs(E).find(
      (z) => z.i == m.i && (m.a == "rompu" ? z.c == m.c : m.a == "app" || m.a == "serx" ? z.c == "ser" : z.c == "pret"),
    );
    if (!e) return;
    const ote = () => {
      d.eng = d.eng.filter((z) => z != e);
    };
    if (m.a == "rompu") {
      ote();
      M.verse(E, AMENDE, "Promesse rompue par l'autre");
      d.rem = E.t + 90;
      O.dit(
        E,
        `${d.lui} n'a pas tenu sa promesse : ${m.c == "paix" ? "aucun coup" : m.c == "stop" ? "aucun terrain" : m.c == "aide" ? "du renfort" : "un service"}. Vous recevez ${e0(AMENDE)}. Pendant trois mois, vos coups coûtent moitié moins.`,
      );
    }
    if (m.a == "app" && SERVICE[m.x]) {
      e.x = m.x;
      V.pose(E, "duo_service");
    }
    if (m.a == "serx") {
      ote();
      SERVICE[e.x]?.[2](E);
      O.dit(E, `${d.lui} vous rend le service promis : ${min(SERVICE[e.x]?.[0] || "")}.`);
    }
    if (m.a == "rend") {
      ote();
      M.mouv(E, e.v, `${d.lui} rembourse son prêt`);
      M.verse(E, m.s - e.v, "Intérêts d'un prêt");
      O.dit(E, `${d.lui} vous rembourse ${e0(m.s)}.`);
    }
    if (m.a == "tard") {
      e.f = E.t + 95;
      e.p = 1;
      O.dit(E, `${d.lui} demande trois mois de plus pour vous rembourser, avec 10 % d'intérêts en plus.`);
    }
    if (m.a == "faute") {
      ote();
      d.rem = E.t + 90;
      O.dit(
        E,
        `${d.lui} ne vous remboursera pas ${e0(e.v)}. L'ARS a été prévenue, il perd cinq points d'influence. Pendant trois mois, vos coups coûtent moitié moins.`,
      );
    }
    if (m.a == "eff") {
      ote();
      O.dit(E, `${d.lui} efface votre dette de ${e0(e.v)}. Toute la ville est au courant.`);
    }
  },
};

export function passe(E) {
  const d = D(E),
    n = d.neg;
  if (n && E.t > n.t + (n.de == "m" ? PERIME : LONG)) {
    if (n.de == "l") refuse(E);
    else d.neg = null;
  }
  for (const e of [...engs(E)]) {
    if (E.t < e.f || (e.de != "m" && e.c == "pret")) continue;
    if (e.c == "pret") {
      if (!e.dem) {
        e.dem = 1;
        d.dte = e.i;
        V.pose(E, "duo_dette");
      }
    } else if (e.de == "m" && e.c != "aide" && e.c != "ser") tenue(E, e.c);
    else d.eng = d.eng.filter((z) => z != e);
  }
}

/* ---------- les cartes */
const dette = (E) => engs(E).find((e) => e.c == "pret" && e.de == "m" && e.i == D(E).dte) || { v: 0 },
  rend = (E, e) => Math.round(e.v * (1 + TAUX + (e.p ? TAUX : 0))),
  fini = (E, e) => {
    D(E).eng = engs(E).filter((z) => z != e);
  };
export const CARTE = {
  duo_table: {
    t: (E) => (D(E)?.neg?.tour > 1 ? "Une contre-proposition" : "Une proposition écrite"),
    j: LONG,
    d: 2,
    txt: (E) => {
      const n = D(E)?.neg;
      return n
        ? `${lui(E)} vous donnerait : ${dit(n.r)}. En échange, vous donneriez : ${dit(n.g)}.${n.der ? " Il a écrit « dernière offre » en rouge." : ""}`
        : "La proposition a été retirée.";
    },
    c: [
      {
        t: "Signer",
        e: "L'accord commence aujourd'hui.",
        si: (E) => {
          const n = D(E)?.neg;
          return n?.de == "l" && peut(E, n.g);
        },
        f: (E) => accepte(E) || "La feuille n'est plus sur la table.",
      },
      {
        t: "Répondre par une autre proposition",
        e: "Sa feuille s'ouvre, et vous changez ce que vous voulez.",
        si: (E) => D(E)?.neg?.de == "l" && !D(E).neg.der,
        f: (E) => {
          corrige(E);
          E.ev.push(["duo", "table"]);
          return "Vous sortez votre stylo.";
        },
      },
      { t: "Refuser", e: "", f: (E) => refuse(E) || "La feuille n'est plus sur la table." },
    ],
  },
  duo_service: {
    t: "Il réclame son service",
    j: 12,
    d: 0,
    txt: (E) => {
      const e = engs(E).find((e) => e.c == "ser" && e.de == "m" && e.x);
      return `${lui(E)} a gardé le papier signé. Il demande : ${min(SERVICE[e?.x]?.[0] || "un service")}.`;
    },
    c: [
      {
        t: "Tenir parole",
        e: "Un point d'influence, confiance des médecins +2.",
        f: (E) => {
          const e = engs(E).find((e) => e.c == "ser" && e.de == "m" && e.x);
          if (!e) return "Le papier a disparu.";
          SERVICE[e.x][1](E);
          O.envoi(E, { k: "tb", a: "serx", i: e.i });
          tenue(E, "ser");
          return "Vous étiez quittes. Vous l'êtes vraiment.";
        },
      },
      {
        t: "Dire que cette signature n'est pas la vôtre",
        e: "200 000 € de pénalité, confiances en baisse, quatre points d'influence de moins.",
        f: (E) => {
          viole(E, "ser");
          return "L'écriture a été comparée. C'était bien la vôtre.";
        },
      },
    ],
  },
  duo_dette: {
    t: "Le prêt arrive à échéance",
    j: 14,
    d: 1,
    txt: (E) => `${lui(E)} vous a prêté ${e0(dette(E).v)}. Il faut lui rendre ${e0(rend(E, dette(E)))}.`,
    c: [
      {
        t: "Rembourser",
        e: "La dette est soldée.",
        si: (E) => M.peutPayer(E, rend(E, dette(E))),
        f: (E) => {
          const e = dette(E),
            s = rend(E, e);
          if (!e.v) return "La dette n'existe plus.";
          M.mouv(E, -e.v, `Remboursement à ${lui(E)}`);
          M.verse(E, e.v - s, "Intérêts d'un prêt");
          fini(E, e);
          O.envoi(E, { k: "tb", a: "rend", i: e.i, s });
          O.points(E, 1);
          return "Remboursé, avec les intérêts. Un point d'influence.";
        },
      },
      {
        t: (E) => (dette(E).p ? "Rembourser quand même, à découvert" : "Demander trois mois de plus"),
        e: (E) => (dette(E).p ? "La caisse passe sous zéro." : "10 % d'intérêts en plus."),
        f: (E) => {
          const e = dette(E),
            s = rend(E, e);
          if (!e.v) return "La dette n'existe plus.";
          if (e.p) {
            M.mouv(E, -e.v, `Remboursement à ${lui(E)}`);
            M.verse(E, e.v - s, "Intérêts d'un prêt");
            fini(E, e);
            O.envoi(E, { k: "tb", a: "rend", i: e.i, s });
            return "Remboursé. La caisse n'a pas aimé.";
          }
          e.p = 1;
          e.dem = 0;
          e.f = E.t + 91;
          O.envoi(E, { k: "tb", a: "tard", i: e.i });
          return "Trois mois de plus. Il a accepté, en soupirant.";
        },
      },
      {
        t: "Ne pas rembourser",
        e: "Vous gardez tout. Confiance de l'ARS −8, cinq points d'influence de moins, et l'autre aura des représailles à moitié prix.",
        f: (E) => {
          const e = dette(E);
          if (!e.v) return "La dette n'existe plus.";
          fini(E, e);
          V.conf(E, "tut", -8);
          D(E).pen = (D(E).pen || 0) + 5;
          O.envoi(E, { k: "tb", a: "faute", i: e.i });
          return "L'argent est resté. La réputation est partie avec le courrier.";
        },
      },
    ],
  },
};

/* ---------- l'écran */
const jrs = (n) => {
  const s = Math.max(1, Math.ceil(n / 7));
  return `${s} semaine${s > 1 ? "s" : ""}`;
};
const col = (E, c, titre) =>
  `<div class="tb${c}"><h3>${titre}</h3>${Object.entries(CL)
    .map(([k, z]) => {
      const L = z.n(E, c == "g");
      return L.length
        ? `<div class="tl"><span>${z.t}</span><div>${L.map((v) => `<button data-du="tb:${c}:${k}:${v}" aria-pressed="${String(br[c][k]) == String(v)}">${z.l(v)}</button>`).join("")}</div></div>`
        : "";
    })
    .join("")}</div>`;
const ENG = {
  paix: "Aucun coup",
  stop: "Aucun terrain",
  aide: "Du renfort à la prochaine catastrophe",
  ser: "Un service",
  pret: "Un prêt",
};
export function ecran(E, n) {
  const d = D(E),
    g = d.neg,
    no = empeche(E),
    L = engs(E),
    ser = L.find((e) => e.c == "ser" && e.de == "l" && !e.at);
  return `${g?.de == "l" ? `<div class="feu"><h3>${n} propose</h3><p><b>Vous recevez</b><br>${dit(g.r)}</p><p><b>Vous donnez</b><br>${dit(g.g)}</p>${g.der ? "<p><b>Dernière offre.</b></p>" : ""}<button class="bt" data-du="tb:ok" ${peut(E, g.g) ? "" : "disabled"}>Signer</button>${g.der ? "" : '<button class="bt" data-du="tb:corr">Modifier sa feuille</button>'}<button class="bt g" data-du="tb:non">Refuser</button></div>` : ""}
 ${g?.de == "m" ? `<p class="gr"><b>${n} lit votre proposition.</b> Vous donnez : ${dit(g.g)}. Vous recevez : ${dit(g.r)}.</p>` : ferme(E) ? `<p class="gr">${no}</p>` : `<button class="bt" data-du="tb:env" ${no ? "disabled" : ""}>Envoyer à ${n}<small>${no || `Vous donnez : ${dit(br.g)}. Vous demandez : ${dit(br.r)}.`}</small></button><div class="tb">${col(E, "g", "Je donne")}${col(E, "r", "Je demande")}</div><button class="co3" data-du="tb:der" aria-pressed="${!!br.der}"><strong>Écrire « dernière offre »</strong><b>${br.der ? "Oui" : "Non"}</b><span>Il ne pourra plus négocier. S'il refuse, personne ne revient à table pendant ${REPOS} jours.</span></button>`}
 ${L.length ? `<h3>Paroles données</h3><dl class="cq">${L.map((e) => `<dt>${e.de == "m" ? "Vous" : n} : ${min(ENG[e.c])}${e.v ? ` de ${e0(e.v)}` : ""}</dt><dd>${e.f > E.t ? jrs(e.f - E.t) : "échu"}</dd>${e.c == "pret" && e.de == "l" ? `<dt><button class="bt" data-du="tb:eff:${e.i}">Effacer sa dette<small>Confiance des habitants +4, un point d'influence.</small></button></dt><dd></dd>` : ""}`).join("")}</dl>` : ""}
 ${
   ser
     ? `<h3>Réclamer le service</h3>${Object.entries(SERVICE)
         .map(([k, s]) => `<button class="bt" data-du="tb:app:${k}">${s[0]}</button>`)
         .join("")}`
     : ""
 }`;
}
export function geste(E, s) {
  const [, a, k, v] = s.split(":");
  if (a == "g" || a == "r") {
    choisit(a, k, v);
    return 0;
  }
  if (a == "der") {
    br.der = br.der ? 0 : 1;
    return 0;
  }
  if (a == "corr") {
    corrige(E);
    return 0;
  }
  return (
    (a == "env"
      ? envoie(E)
      : a == "ok"
        ? accepte(E)
        : a == "non"
          ? refuse(E)
          : a == "app"
            ? reclame(E, k)
            : a == "eff"
              ? efface(E, k)
              : null) || null
  );
}
