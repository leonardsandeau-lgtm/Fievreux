/* La rivalité en direct : les agents qui traversent la carte, la vente à la criée, et ce que l'on se lance d'un toit à l'autre.
   Les durées sont en vraies secondes. Aucun coup ne vise un patient. */
import * as M from "./moteur.js";
import * as V from "./socle.js";
import * as TR from "./trio.js";
import * as QU from "./quidam.js";
const D = (E) => E.duo,
  lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  min = (s) => s.replace(/^./, (c) => c.toLowerCase()),
  e0 = (k) => (k >= 1000 ? `${(k / 1000).toLocaleString("fr")}\u00a0M€` : `${Math.round(k)}\u00a0000\u00a0€`);
let O = null;
export const relie = (o) => (O = o);

/* ---------- l'agent : un coup secret part de chez l'un et marche jusque chez l'autre, qui peut l'attraper d'un clic */
export const TRAJET = 32,
  CACHE = 3.6;
export function envoie(E, x) {
  const d = D(E);
  d.agN = (d.agN || 0) + 1;
  d.ag = { ...x, i: d.agN, r: 0, b: 0, n: 3, t: E.t };
  O.envoi(E, {
    k: "ag",
    i: d.agN,
    rt: x.rt || "c",
    ro: (d.ag.ro = (d.agN * 5 + Math.floor(E.t)) & 7),
    hs: x.hs || "",
    h: d.prud == 2 ? 1 : 0,
  });
}
export const cache = (E) => {
  const a = D(E).ag;
  if (!a || a.b > 0 || a.q > 0 || !a.n || a.r > TRAJET - 1) return 0;
  a.b = CACHE;
  a.n--;
  O.envoi(E, { k: "agb", i: a.i, r: a.r });
  return 1;
};
/* interrogé : il s'arrête, des deux côtés. L'auteur le voit, et ne peut rien faire */
export const questionne = (E, q) => {
  const a = D(E)?.agL;
  if (!a || a.pris) return 0;
  a.q = q;
  a.b = 0;
  O.envoi(E, { k: "agq", i: a.i, q, r: a.r });
  return 1;
};
/* attrapé : le coup ne porte pas, et la preuve est faite */
export const attrape = (E) => {
  const a = D(E)?.agL;
  if (!a || a.pris || a.b > 0 || a.r > TRAJET) return 0;
  a.pris = 1;
  a.r1 = a.r;
  O.envoi(E, { k: "agp", i: a.i });
  return 1;
};
const arrive = (E, ar) => {
  const a = D(E).ag;
  D(E).ag = null;
  O.porte(E, a, ar);
};

/* ---------- la vente à la criée : l'hôte tient le marteau */
const urg = (E) => E.bats.find((b) => b.k == "urg" && b.ok);
export const LOTS = [
  {
    t: "Un urgentiste qui fait aussi le café",
    x: "Un médecin de plus aux urgences.",
    p: 60,
    f: (E) => {
      const b = urg(E);
      if (b) b.m++;
      V.conf(E, "soi", 2);
    },
  },
  {
    t: "Trois infirmiers et leur table de ping-pong",
    x: "Trois soignants de plus.",
    p: 50,
    f: (E) => {
      E.volantS = (E.volantS || 0) + 3;
    },
  },
  {
    t: "La première page du journal, tout l'été",
    x: "Confiance des habitants +6 pendant quatre mois.",
    p: 40,
    f: (E) => V.effet(E, "usa", 6, 120),
  },
  {
    t: "Un contrat d'électricité au prix d'autrefois",
    x: "Frais de structure −5 % pendant un an.",
    p: 60,
    f: (E) => V.effet(E, "ch", 0.95, 364),
  },
  {
    t: "Le meilleur boulanger du port, à demeure",
    x: "Fatigue −5 pendant six mois.",
    p: 50,
    f: (E) => V.effet(E, "fat", -5, 182),
  },
  {
    t: "La recruteuse que tout le monde s'arrache",
    x: "Un quart de candidats en plus pendant six mois.",
    p: 50,
    f: (E) => V.effet(E, "rec", 1.25, 182),
  },
  {
    t: "Une caisse fermée, sans étiquette",
    x: "Personne ne sait ce qu'elle contient. Elle bouge un peu.",
    p: 30,
    f: (E, n) => {
      if (V.de1(E, "cs" + n) < 0.5) {
        M.verse(E, 300, "La caisse mystère");
        return "Elle contenait 300 000 € et un mot d'excuse.";
      }
      V.conf(E, "soi", 3);
      return "Elle contenait une oie. Les équipes l'ont adoptée. Confiance des soignants +3.";
    },
  },
  {
    t: "Un vieux tableau, « Port-Clair sous la pluie »",
    x: "L'ARS le cherche depuis vingt ans. Confiance de l'ARS +6.",
    p: 40,
    f: (E) => V.conf(E, "tut", 6),
  },
];
export const PAS = 20,
  VENTE = 22,
  RELANCE = 7;
const lotDe = (E, n) => {
  const r = Math.floor(n / LOTS.length);
  return LOTS.map((_, i) => [V.de1(E, "lo" + r + "_" + i), i]).sort((a, b) => a[0] - b[0])[n % LOTS.length][1];
};
const publie = (E) => {
  const v = D(E).en;
  O.tous(E, { k: "en", i: v.i, l: v.l, p: v.p, q: v.q, s: Math.round(v.s * 10) / 10 });
};
export const encheresOk = (E) => {
  const v = D(E)?.en,
    moi = TR.moi(E) + 1;
  return !!v && !v.fin && v.q != moi && M.peutPayer(E, v.p + (v.q ? PAS : 0));
};
export function encherit(E) {
  const d = D(E),
    v = d?.en;
  if (!encheresOk(E)) return 0;
  const p = v.p + (v.q ? PAS : 0);
  if (TR.chef(E)) mise(E, 1, p);
  else TR.avec(E, TR.lienDe(E, 0), () => O.envoi(E, { k: "enb", i: v.i, p }));
  return 1;
}
function mise(E, q, p) {
  const v = D(E).en;
  if (!v || v.fin || v.q == q || p != v.p + (v.q ? PAS : 0)) return;
  v.q = q;
  v.p = p;
  v.s = Math.max(v.s, RELANCE);
  publie(E);
}
function adjuge(E) {
  const d = D(E),
    v = d.en,
    L = LOTS[v.l],
    g = v.q == TR.moi(E) + 1;
  v.fin = 1;
  v.s = 4;
  d.enR = 0;
  if (!v.q) return O.dit(E, `${L.t} : personne n'a levé la main. Le lot repart sur sa charrette.`);
  if (g) {
    M.verse(E, -v.p, "Vente à la criée");
    const x = L.f(E, v.i);
    O.dit(E, `Adjugé pour ${e0(v.p)} : ${min(L.t)}. ${x || L.x}`);
    E.ev.push(["cug"]);
  } else O.dit(E, `${TR.nomDe(E, v.q - 1)} l'emporte pour ${e0(v.p)} : ${min(L.t)}.`);
}

/* ---------- ce que l'on se lance */
export const JETS = { fleurs: "Des fleurs", tarte: "Une tarte", confettis: "Des confettis", poisson: "Un poisson" };
export const vol = []; /* ce que l'écran doit dessiner : {de:"m" ou "l", k, x} */
const net = (s) =>
  String(s || "")
    .replace(/[<>&"\\]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 44);
let jetT = 0;
const pret = (s) => {
  const n = Date.now();
  if (n < jetT) return 0;
  jetT = n + s * 1000;
  return 1;
};
export function jette(E, k) {
  if (!JETS[k] || !pret(2.5)) return 0;
  O.envoi(E, { k: "jet", j: k });
  vol.push({ de: "m", k, a: D(E).k });
  return 1;
}
export function ecritCiel(E, t) {
  t = net(t);
  if (!t || !pret(12)) return 0;
  O.tous(E, { k: "ciel", x: t });
  vol.push({ de: "m", k: "ciel", x: t });
  O.note(E, `Votre avion : « ${t} »`);
  return 1;
}

/* les deux agents entre deux hôpitaux : le mien, et le sien */
function marche(E, dt) {
  const d = D(E),
    a = d.ag,
    b = d.agL;
  if (a) {
    if (a.q > 0) a.q -= dt;
    else if (a.b > 0) a.b -= dt;
    else a.r += dt;
    if (a.r > TRAJET + 1.4) arrive(E, 0);
  }
  if (b) {
    if (b.pris) {
      b.r1 += dt;
      if (b.r1 > b.r + 4.6) d.agL = null;
    } else {
      if (b.q > 0) b.q -= dt;
      else if (b.b > 0) b.b -= dt;
      else b.r += dt;
      if (b.r > TRAJET + 0.2) d.agL = null;
    }
  }
}
/* ---------- à chaque image, en vraies secondes */
export function tic(E, dt, libre) {
  const d = D(E);
  if (!d) return;
  O.figurant?.(E, libre);
  QU.tic(E, dt, libre);
  TR.chacun(E, () => marche(E, dt));
  const v = d.en;
  if (v) {
    v.s -= dt;
    if (v.fin) {
      if (v.s <= 0) d.en = null;
    } else if (v.s <= 0 && TR.chef(E)) {
      O.tous(E, { k: "enf", i: v.i, q: v.q, p: v.p });
      adjuge(E);
    } else if (v.s < -8) d.en = null;
  } else {
    d.enR = (d.enR || 0) + dt;
    if (TR.chef(E) && libre && E.t > 60 && d.enR > (d.enP || 300)) {
      d.enI = (d.enI || 0) + 1;
      const l = lotDe(E, d.enI);
      d.enR = 0;
      d.enP = 380 + Math.random() * 200;
      d.en = { i: d.enI, l, p: LOTS[l].p, q: 0, s: VENTE };
      publie(E);
      E.ev.push(["crie"]);
    }
  }
}
/* sans écran, pour les essais : un agent arrive au bout de quelques jours */
export function passe(E) {
  const a = D(E)?.ag;
  if (a && a.r < 1 && E.t - a.t > 6) arrive(E, 0);
}

export const RECU = {
  ag(E, m) {
    D(E).agL = {
      i: m.i,
      r: 0,
      b: 0,
      rt: "ncs".includes(m.rt) ? m.rt : "c",
      ro: +m.ro || 0,
      hs: String(m.hs || ""),
      h: m.h ? 1 : 0,
    };
    O.signale?.(E, D(E).agL.rt, 1);
  },
  agb(E, m) {
    const b = D(E).agL;
    if (b && b.i == m.i && !b.pris) {
      b.b = CACHE;
      b.r = +m.r || b.r;
    }
  },
  agq(E, m) {
    const a = D(E).ag;
    if (a && a.i == m.i) {
      a.q = +m.q || 0;
      a.r = +m.r || a.r;
      if (a.q) E.ev.push(["duo", "coup"]);
    }
  },
  agp(E, m) {
    const a = D(E).ag;
    if (a && a.i == m.i) {
      E.ev.push(["duo", "coup"]);
      arrive(E, 1);
    }
  },
  en(E, m) {
    const d = D(E);
    if (TR.chef(E) || !LOTS[m.l]) return;
    const n = d.en?.i != m.i;
    d.en = { i: m.i, l: m.l, p: +m.p, q: m.q, s: +m.s };
    if (n) E.ev.push(["crie"]);
  },
  enb(E, m) {
    const d = D(E);
    if (TR.chef(E) && d.en?.i == m.i) mise(E, TR.lui(E) + 1, +m.p);
  },
  enf(E, m) {
    const d = D(E);
    if (TR.chef(E) || !d.en || d.en.i != m.i || d.en.fin) return;
    d.en.q = m.q;
    d.en.p = +m.p;
    adjuge(E);
  },
  jet(E, m) {
    if (JETS[m.j]) vol.push({ de: "l", k: m.j, a: D(E).k });
  },
  ciel(E, m) {
    const t = net(m.x);
    if (t) {
      vol.push({ de: "l", k: "ciel", x: t, a: D(E).k });
      O.note(E, `Son avion : « ${t} »`);
    }
  },
};
