/* Les passants entre deux hôpitaux. Un agent secret marche parmi eux, habillé comme eux : on le reconnaît à ce qu'il dit et à ses gestes, jamais à son costume.
   Un passant dit vrai : le service qu'il cite existe, le nombre de lits est le bon, il va dans le sens qu'il annonce. L'agent, lui, a préparé son histoire dans un autre hôpital.
   En vraies secondes, sur l'écran de chacun, rien n'est enregistré. Réglages du jeu. */
import { SERV } from "./donnees.js";
import * as M from "./moteur.js";
import * as V from "./socle.js";
import * as TR from "./trio.js";
import * as DI from "./direct.js";
const D = (E) => E.duo,
  al = (n) => (Math.random() * n) | 0,
  pris = (L) => L[al(L.length)];
export const ROLE = ["visiteur", "livreur", "soignant", "technicien", "facteur", "ancien", "promeneur", "musicien"];
export const PARLE = 6,
  OCCUPE = 8; /* le temps d'une question ; le temps perdu après une erreur */
export const L = [];
let E0 = null,
  n = 0,
  occ = 0;
export const SIG = { s: 0, i: 0, rt: "c" };
const soins = Object.keys(SERV).filter((k) => SERV[k].g == "soin" && k != "urg" && k != "uhcd");
const ouvert = (E, k) => E.bats.some((b) => b.k == k && b.ok && !b.ch),
  nbLits = (E) => E.bats.reduce((v, b) => v + (SERV[b.k].lits && SERV[b.k].g == "soin" && b.ok ? b.ouv || 0 : 0), 0);
/* ce que chacun peut dire d'un service, selon son métier */
const DIRE = {
  visiteur: (s) => `Je rends visite à mon oncle, ${s}.`,
  livreur: (s) => `Un colis à remettre ${s}, contre signature.`,
  soignant: (s) => `Je prends mon poste ${s} dans dix minutes.`,
  technicien: (s) => `On m'attend ${s}, pour une porte qui coince.`,
  facteur: (s) => `Du courrier à déposer ${s}.`,
  ancien: (s) => `J'ai rendez-vous ${s}, et je suis en avance.`,
  promeneur: (s) => `Ma sœur travaille ${s}. Je lui apporte son déjeuner.`,
  musicien: (s) => `Je joue cet après-midi ${s}. Trois chansons douces.`,
};
const SENS = {
  v: ["Je vais chez vous, j'ai oublié mon parapluie ce matin.", "Je vais chez vous, puis je rentre avant la nuit."],
  r: [
    "Je sors de chez vous, et je rentre à la maison.",
    "Je viens de chez vous. Je m'en vais, tout va bien.",
    "J'ai fini ma journée chez vous. Je prends l'air avant de rentrer.",
  ],
};
/* ro : le métier. versMoi : il vient. ment : il ment. hs : le service que l'auteur du coup a choisi pour son histoire */
export function propos(E, ro, versMoi, ment, hs) {
  if (hs) return { x: DIRE[ro](SERV[hs].de), faux: !ouvert(E, hs) };
  const la = soins.filter((k) => ouvert(E, k)),
    pas = soins.filter((k) => !ouvert(E, k)),
    lits = nbLits(E),
    r = Math.random();
  if (r < 0.2 && lits > 19) {
    const v = ment
      ? Math.max(8, Math.round(lits * (Math.random() < 0.5 ? 0.55 + Math.random() * 0.15 : 1.35 + Math.random() * 0.4)))
      : lits;
    return { x: `Je compte les lits pour la région. Vous en avez ${v}.`, faux: !!ment };
  }
  if (r < 0.42 || !versMoi || !la.length || (ment && !pas.length))
    return { x: pris(SENS[versMoi != !!ment ? "v" : "r"]), faux: !!ment };
  return { x: DIRE[ro](SERV[pris(ment ? pas : la)].de), faux: !!ment };
}
const naitre = (E, i, ag, r = 0) => {
  const versMoi = !!ag || Math.random() < 0.72,
    ro = ag?.ro != null ? ROLE[ag.ro % ROLE.length] : pris(ROLE),
    d =
      ag && ag.h0 == null
        ? (ag.h0 = propos(E, ro, 1, 1, soins.includes(ag.hs) ? ag.hs : ""))
        : ag
          ? ag.h0
          : propos(E, ro, versMoi, 0);
  const w = {
    id: ++n,
    i,
    ro,
    pe: al(4),
    rt: ag ? ag.rt : pris("ncs"),
    v: versMoi ? 1 : 0,
    r,
    al: ag ? 1 : 0.86 + Math.random() * 0.3,
    b: 0,
    q: 0,
    dit: d.x,
    faux: d.faux,
    ag: ag || null,
    vus: 0,
    pb: 5 + Math.random() * 9,
    fin: 0,
  };
  L.push(w);
  return w;
};
export const libre = () => occ <= 0 && !L.some((w) => w.q > 0);
/* le chemin reste peuplé : il y a toujours plusieurs personnes à regarder */
export function tic(E, dt, ouv) {
  if (E != E0) {
    E0 = E;
    L.length = 0;
    SIG.s = 0;
    occ = 0;
  }
  if (!D(E) || !E.mid) return;
  occ = Math.max(0, occ - dt);
  SIG.s = Math.max(0, SIG.s - dt);
  const K = TR.liens(E).length;
  TR.chacun(E, () => {
    const d = D(E),
      i = E.tri ? TR.liens(E).indexOf(d) : 0,
      a = d.agL;
    if (a && !a.pris && !L.some((w) => w.ag == a)) naitre(E, i, a, a.r);
    const P = L.filter((w) => w.i == i && !w.ag && !w.fin),
      but = K > 1 ? 4 : 5;
    if (P.length < but) {
      d.pqT = (d.pqT ?? 0) - dt;
      if (d.pqT <= 0) {
        const neuf = !d.pqN;
        d.pqN = (d.pqN || 0) + 1;
        d.pqT = d.pqN < but ? 0 : 1.5 + Math.random() * 3;
        naitre(E, i, null, neuf || d.pqN <= but ? Math.random() * DI.TRAJET * 0.8 : 0);
      }
    }
  });
  for (const w of [...L]) {
    if (w.fin) {
      w.f = (w.f || 0) + dt;
      if (w.f > (w.fin == 1 ? 4.4 : 2.6)) {
        if (w.fin == 1) {
          L.splice(L.indexOf(w), 1);
          E.ev.push(["duo", "coup"]);
        } else {
          w.fin = 0;
          w.f = 0;
        }
      }
      continue;
    }
    if (w.q > 0) w.q = Math.max(0, w.q - dt);
    if (w.ag) {
      w.r = w.ag.r;
      w.b = Math.max(0, w.ag.b);
      if (w.ag.pris) {
        w.fin = 1;
        w.f = 0;
      } else if (!TR.liens(E).some((d) => d.agL == w.ag)) L.splice(L.indexOf(w), 1);
      continue;
    }
    if (w.b > 0) w.b -= dt;
    else if (!w.q) {
      w.r += dt * w.al;
      w.pb -= dt;
      if (w.pb < 0) {
        w.pb = 10 + Math.random() * 16;
        if (Math.random() < 0.5 && w.r > 3) w.b = DI.CACHE;
      }
    }
    if (w.r > DI.TRAJET) L.splice(L.indexOf(w), 1);
  }
}
/* une question : il s'arrête et répond. L'auteur du coup voit que son agent est interrogé */
export function demande(E, w) {
  if (!w || w.fin) return "";
  if (w.q > 0) return "ici";
  if (w.b > 0) return "Il lit son journal. Attendez qu'il reparte.";
  if (occ > 0) return "Vos agents de sécurité raccompagnent encore la personne précédente.";
  for (const z of L) if (z.q > 0) laisse(E, z);
  w.q = PARLE;
  w.vus = 1;
  if (w.ag) TR.avec(E, E.tri ? w.i : null, () => DI.questionne(E, PARLE));
  return "ici";
}
export function laisse(E, w) {
  w.q = 0;
  if (w.ag) TR.avec(E, E.tri ? w.i : null, () => DI.questionne(E, 0));
}
export function arrete(E, w) {
  if (!w || w.fin) return 0;
  w.q = 0;
  if (w.ag) {
    const r = TR.avec(E, E.tri ? w.i : null, () => DI.attrape(E));
    if (r) {
      w.fin = 1;
      w.f = 0;
    }
    return r ? 1 : 0;
  }
  w.fin = 2;
  w.f = 0;
  occ = OCCUPE;
  V.conf(E, "usa", -1);
  return 2;
}
/* un signalement : parfois un agent, parfois rien. Plus la surveillance est forte, plus un agent est signalé */
export function signale(E, rt, vrai) {
  if (vrai && Math.random() > [0.25, 0.6, 0.9][D(E).vig]) return;
  SIG.s = 10;
  SIG.rt = rt;
  SIG.i = E.tri ? TR.liens(E).indexOf(D(E)) : 0;
}
/* pour préparer une histoire : deux services qu'il a, deux qu'il n'a pas, à vérifier sur la carte */
export function histoires(E, R, c) {
  const o = new Set((R?.bats || []).filter((b) => b.ok !== false).map((b) => b.k)),
    t = (k) => V.de1(E, "hi" + c + k),
    tri = (f) =>
      soins
        .filter(f)
        .sort((a, b) => t(a) - t(b))
        .slice(0, 2);
  return [...tri((k) => o.has(k)), ...tri((k) => !o.has(k))].sort((a, b) => t("z" + a) - t("z" + b));
}
