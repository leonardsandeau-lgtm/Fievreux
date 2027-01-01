/* Quatre directions à confier : soins, finances, qualité, travaux. Une consigne pour chacune, et les affaires déjà connues se règlent sans vous.
   Une affaire n'est déléguée que si vous l'avez déjà tranchée une fois : on ne confie que ce que l'on a appris.
   Réalité : le directeur d'un hôpital public peut déléguer sa signature (Code de la santé publique, article D. 6143-33). Il reste responsable de ce qui est signé.
   Les personnes sont inventées. Salaires, loyautés et effets : réglages du jeu. Module de règles : aucun dessin importé. */
import * as M from "./moteur.js";
import * as V from "./socle.js";
import * as P from "./relations.js";
import { PRENOMS, NOMS } from "./gens.js";
const AN = 364,
  lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  h = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]),
  min = (s) => s.replace(/^./, (c) => c.toLowerCase());
export const DEBUT = 400;
/* m(h) : l'effet permanent selon le métier, de 1 à 3. K : les cartes, avec l'option retenue pour chaque consigne */
export const DIR = {
  soins: {
    t: "Soins",
    de: "des soins",
    x: "Congés d'été, grippe, canicule, chariots.",
    e: (n) => `Fatigue −${n}.`,
    m: (n) => [["fat", -n]],
    K: {
      ete: { eco: 2, equ: 0, usa: 1 },
      grippe: { eco: 2, equ: 1, usa: 0 },
      canicule: { eco: 1, equ: 0, usa: 0 },
      eau: { eco: 1, equ: 1, usa: 0 },
    },
  },
  finances: {
    t: "Finances",
    de: "des finances",
    x: "Budget des services, tarifs, lits vides.",
    e: (n) => `Frais de structure −${(0.4 * n).toLocaleString("fr")} %.`,
    m: (n) => [["ch", 1 - 0.004 * n]],
    K: {
      arbitrage: { eco: 2, equ: 0, usa: 1 },
      demandes: { eco: 3, equ: 0, usa: 1 },
      tarif: { eco: 1, equ: 0, usa: 0 },
      lits: { eco: 0, equ: 0, usa: 1 },
    },
  },
  qualite: {
    t: "Qualité",
    de: "de la qualité",
    x: "Certification, signes avant-coureurs, exercices.",
    e: (n) => `Confiance des habitants +${n}.`,
    m: (n) => [["usa", n]],
    K: {
      cs_rex: { eco: 2, equ: 2, usa: 0 },
      cs_signe: { eco: 2, equ: 0, usa: 0 },
      certif: { eco: 1, equ: 0, usa: 0 },
      sauvegarde: { eco: 1, equ: 1, usa: 0 },
    },
  },
  technique: {
    t: "Travaux",
    de: "des travaux",
    x: "Toits, machines, normes.",
    e: (n) => `Dépenses médicales −${(0.4 * n).toLocaleString("fr")} %.`,
    m: (n) => [["cv", 1 - 0.004 * n]],
    K: { toit: { eco: 1, equ: 0, usa: 0 }, machine: { eco: 1, equ: 0, usa: 0 }, normes: { eco: 2, equ: 0, usa: 1 } },
  },
};
export const KD = Object.keys(DIR);
const PAR = Object.fromEntries(KD.flatMap((d) => Object.keys(DIR[d].K).map((k) => [k, d])));
export const INS = {
  eco: "Dépenser le moins",
  equ: "Ménager les équipes",
  usa: "Rassurer les habitants",
  idee: "À son idée",
};
/* p : ce que la personne choisit quand elle décide seule */
export const TEMP = {
  econome: {
    t: "Économe",
    p: "eco",
    lo: 66,
    x: [
      "Garde les élastiques des dossiers.",
      "Éteint la lumière en sortant, même quand vous restez.",
      "Connaît le prix du café, tasse comprise.",
    ],
  },
  humain: {
    t: "Proche des équipes",
    p: "equ",
    lo: 60,
    x: [
      "Sait qui a un enfant malade ce matin.",
      "Mange à la cafétéria, et y reste.",
      "Ses réunions finissent à l'heure des relèves.",
    ],
  },
  audacieux: {
    t: "Sûr de ses idées",
    p: "usa",
    lo: 48,
    x: ["A déjà commandé les panneaux.", "Répond avant la fin de la question.", "A un plan. Il manque l'argent."],
  },
  prudent: {
    t: "Prudent",
    p: "",
    lo: 74,
    x: [
      "Demande un écrit, puis l'écrit de l'écrit.",
      "N'a jamais rien cassé, ni rien commencé.",
      "Relit les notes de service à voix haute.",
    ],
  },
};
const KT = Object.keys(TEMP),
  C = (E) => (E.cad ??= { L: {}, J: [], n: 0 }),
  an = (E) => M.annee(E);
export const ouvert = (E) => E.t >= DEBUT;
export const poste = (E, d) => E.cad?.L[d] || null;
const nomDe = (E, s, g) =>
  `${PRENOMS[g][Math.floor(V.de1(E, "cp" + s) * PRENOMS[g].length)]} ${NOMS[Math.floor(V.de1(E, "cn" + s) * NOMS.length)]}`;
const PEAU = ["#f2cfb0", "#e3b18a", "#c98d63", "#8d5a3b"],
  COIF = { f: ["long", "carre", "chignon", "tresses", "queue", "afro"], h: ["court", "ras", "afro"] },
  CHEV = ["#2a2320", "#5b3a22", "#8a8a86", "#b5672c"],
  HAB = ["#152a63", "#3b3b3a", "#7a2f52", "#2d5c4a"];
/* une personne tirée d'une clé : toujours la même pour la même clé */
export function personne(E, s) {
  const r = (x) => V.de1(E, x + s),
    g = r("cg") < 0.5 ? "f" : "h";
  return {
    n: nomDe(E, s, g),
    f: [
      PEAU[Math.floor(r("f1") * 4)],
      COIF[g][Math.floor(r("f2") * COIF[g].length)],
      CHEV[Math.floor(r("f3") * 4)],
      HAB[Math.floor(r("f4") * 4)],
      "#fff",
      "badge",
    ],
  };
}
/* trois candidatures, jamais deux fois le même caractère. Elles changent à chaque recrutement */
export function candidats(E, d) {
  const n = C(E).n,
    i0 = Math.floor(V.de1(E, "ct" + d + n) * 4);
  return [0, 1, 2].map((i) => {
    const s = d + n + i,
      r = (x) => V.de1(E, x + s),
      { n: nom, f } = personne(E, s),
      tp = KT[(i0 + i) % 4],
      q = 1 + Math.floor(r("ch") * 3);
    return {
      n: nom,
      tp,
      q,
      sal: Math.round((80 + 22 * q + 16 * r("cs")) / 5) * 5,
      x: TEMP[tp].x[Math.floor(r("cx") * 3)],
      f,
    };
  });
}
export function prend(E, d, i) {
  const c = candidats(E, d)[i],
    x = C(E);
  if (!DIR[d] || !c || x.L[d] || !ouvert(E)) return null;
  x.L[d] = { ...c, lo: TEMP[c.tp].lo, ins: "idee", j0: Math.floor(E.t), nb: 0 };
  x.n++;
  V.apprends(E, "cadre");
  return `${c.n} prend la direction ${DIR[d].de}. Donnez une consigne, ou laissez faire.`;
}
export function consigne(E, d, v) {
  const z = poste(E, d);
  if (!z || !INS[v] || z.ins == v) return null;
  if (v == "idee") z.lo = lim(z.lo + 4, 0, 100);
  z.ins = v;
  return `${z.n} : « ${v == "idee" ? "Je vous remercie de votre confiance." : "C'est noté."} »`;
}
const vide = (E, d) => {
  delete C(E).L[d];
  C(E).n++;
};
export function remercie(E, d) {
  const z = poste(E, d);
  if (!z || !M.peutPayer(E, 60)) return null;
  M.verse(E, -60, "Départ d'une direction");
  V.conf(E, "soi", -1);
  vide(E, d);
  return `${z.n} s'en va, avec une plante et un préavis payé. Le poste est à pourvoir.`;
}
/* au-delà d'un seuil, la signature reste la vôtre : le prix est lu dans la phrase de l'option */
const SEUIL = 300,
  cout = (s) => {
    const m = s.match(/([\d,\s\u00a0\u202f]+)\s*(M€|000\s*€)/);
    return m ? parseFloat(m[1].replace(/[\s\u00a0\u202f]/g, "").replace(",", ".")) * (m[2] == "M€" ? 1e3 : 1) : 0;
  };
/* ---------- une affaire arrive : la direction la règle, si elle est de son ressort et si vous la connaissez déjà */
export function traite(E, k) {
  const d = PAR[k],
    z = d && poste(E, d);
  if (!z || !(E.memo || []).some((m) => m.k == k && !m.cad)) return false;
  const K = V.CARTES[k],
    R = DIR[d].K[k],
    T = TEMP[z.tp],
    s = k + Math.floor(E.t);
  K.avant?.(E);
  let vo = z.ins == "idee" ? T.p : z.ins,
    suivi = 1;
  if (z.ins != "idee" && T.p != z.ins && V.de1(E, "cl" + s) > z.lo / 100 + 0.2) {
    vo = T.p;
    suivi = 0;
  }
  let i = vo ? R[vo] : K.d;
  const ok = (n) => K.c[n] && (!K.c[n].si || K.c[n].si(E));
  if (!ok(i)) i = [K.d, ...K.c.keys()].find(ok) ?? K.d;
  if (cout(V.texte(K.c[i].e || "", E)) > SEUIL) return false;
  const t = V.texte(K.t, E),
    o = V.texte(K.c[i].t, E);
  P.pol(E).ctx = t + " : " + min(o);
  const r = K.c[i].f(E);
  P.pol(E).ctx = "";
  (E.memo ??= []).push({ t: E.t, k, i, r, cad: 1 });
  z.nb++;
  z.lo = lim(z.lo + (z.ins == "idee" ? 2 : suivi && T.p != z.ins ? -3 : 1), 0, 100);
  const x = C(E);
  x.J.push({ t: E.t, d, a: t, o, r: V.texte(r, E), s: suivi });
  x.J = x.J.slice(-16);
  E.ev.push([
    "dit",
    `${z.n}, direction ${DIR[d].de}. ${t} : ${min(o)}.${suivi ? "" : " Votre consigne n'a pas été suivie."}`,
  ]);
  return true;
}
export const modifs = (E) =>
  E.cad
    ? KD.flatMap((d) => {
        const z = E.cad.L[d];
        return z ? [...DIR[d].m(z.q).map(([cle, v]) => ({ cle, v })), { cle: "dot", v: -z.sal }] : [];
      })
    : [];
/* ---------- les personnes. Une seule affaire de ce genre à la fois, jamais pendant une crise */
export function passe(E) {
  if (!ouvert(E)) return;
  const x = C(E),
    j = Math.floor(E.t);
  if (!x.dit && !E.nuit && !E.noir) {
    x.dit = 1;
    E.ev.push([
      "dit",
      "Vous pouvez confier quatre directions, dans l'écran Équipes. Les affaires que vous connaissez déjà se régleront sans vous.",
    ]);
  }
  if (E.cartes?.length || E.nuit || E.noir || E.inc || E.cs || j < (x.p || 0) || j % 9 != 4) return;
  for (const d of KD) {
    const z = x.L[d];
    if (!z) continue;
    const a = j - z.j0,
      k =
        z.lo < 40 && z.ins != "idee"
          ? "cad_non"
          : a > 1300 && V.de1(E, "cr" + d + j) < 0.12
            ? "cad_fin"
            : a > 420 && j - (z.of || 0) > 700 && V.de1(E, "co" + d + j) < 0.05
              ? "cad_off"
              : 0;
    if (k) {
      x.q = d;
      x.p = j + 120;
      if (k == "cad_off") z.of = j;
      V.pose(E, k);
      return;
    }
  }
}
const Z = (E) => C(E).L[C(E).q] || { n: "Votre collègue", lo: 50, sal: 0, tp: "prudent", nb: 0 },
  D = (E) => DIR[C(E).q || "soins"],
  face = (E) => (E.duo ? E.duo.hL : "la clinique d'en face");
export const CARTE = {
  cad_non: {
    t: (E) => `${Z(E).n} n'est pas d'accord`,
    j: 21,
    d: 0,
    txt: (E) =>
      `Direction ${D(E).de}. « Vous me demandez de ${min(INS[Z(E).ins] || "décider")}. Je le fais depuis des mois, et je n'y crois pas. »`,
    c: [
      {
        t: "Laisser la main",
        e: "Sa façon de faire, désormais. Sa loyauté remonte nettement.",
        f: (E) => {
          const z = Z(E);
          z.ins = "idee";
          z.lo = lim(z.lo + 30, 0, 100);
          return `${z.n} a remercié deux fois. Un plan complet attendait déjà dans sa mallette.`;
        },
      },
      {
        t: "Maintenir la consigne",
        e: "Sa loyauté remonte un peu, par politesse. Confiance des soignants −2.",
        f: (E) => {
          Z(E).lo = lim(Z(E).lo + 12, 0, 100);
          V.conf(E, "soi", -2);
          return "« C'est vous qui signez. » La phrase a été dite deux fois, la seconde plus lentement.";
        },
      },
      {
        t: "Se séparer",
        e: "60 000 €. Le poste est à pourvoir.",
        si: (E) => M.peutPayer(E, 60),
        f: (E) => remercie(E, C(E).q) || "Le départ est remis à plus tard.",
      },
    ],
  },
  cad_off: {
    t: (E) => `On propose un poste à ${Z(E).n}`,
    j: 14,
    d: 2,
    txt: (E) =>
      `L'offre vient de ${face(E)} : même travail, meilleur bureau. ${Z(E).nb > 1 ? `${Z(E).nb} affaires réglées chez vous, et elles se savent.` : "La réponse est attendue vendredi."}`,
    c: [
      {
        t: "Augmenter son salaire",
        e: "25 000 € par an. Sa loyauté monte.",
        f: (E) => {
          const z = Z(E);
          z.sal += 25;
          z.lo = lim(z.lo + 18, 0, 100);
          return "L'offre a été refusée par téléphone, très poliment, avec le haut-parleur.";
        },
      },
      {
        t: "Promettre plus de liberté",
        e: "Sa façon de faire, désormais.",
        f: (E) => {
          const z = Z(E);
          z.ins = "idee";
          z.lo = lim(z.lo + 12, 0, 100);
          return "La liberté a suffi. Le bureau d'en face donnait sur le parking.";
        },
      },
      {
        t: "Souhaiter bonne chance",
        e: "Le poste est à pourvoir. Confiance des soignants +1.",
        f: (E) => {
          const n = Z(E).n;
          vide(E, C(E).q);
          V.conf(E, "soi", 1);
          return `${n} part vendredi. La personne suivante trouvera un tiroir de biscuits entamés.`;
        },
      },
    ],
  },
  cad_fin: {
    t: (E) => `${Z(E).n} prend sa retraite`,
    j: 28,
    d: 1,
    txt: (E) =>
      `Direction ${D(E).de}. ${Z(E).nb} affaires réglées sans vous déranger, dont ${Math.max(1, Math.round(Z(E).nb / 6))} que vous n'avez jamais comprise${Z(E).nb > 9 ? "s" : ""}.`,
    c: [
      {
        t: "Préparer la relève ensemble",
        e: "70 000 €. Une personne formée sur place prend la suite, avec un très bon niveau.",
        si: (E) => M.peutPayer(E, 70),
        f: (E) => {
          const x = C(E),
            d = x.q,
            ins = Z(E).ins,
            sal = Z(E).sal;
          M.verse(E, -70, "Relève d'une direction");
          vide(E, d);
          const c = candidats(E, d)[0];
          x.L[d] = { ...c, q: 3, sal, lo: 78, ins, j0: Math.floor(E.t), nb: 0 };
          x.n++;
          return `${c.n} prend la suite, avec les clés, les codes et la liste des portes qui coincent.`;
        },
      },
      {
        t: "Faire une belle fête",
        e: "10 000 €. Confiance des soignants +4. Le poste est à pourvoir.",
        f: (E) => {
          M.verse(E, -10, "Pot de départ");
          V.conf(E, "soi", 4);
          vide(E, C(E).q);
          return "Le discours était prévu pour cinq minutes. L'équipe de nuit a vu la fin.";
        },
      },
    ],
  },
};
export const SAVOIR = {
  cadre: [
    "Signer, ou faire signer",
    "Le directeur d'un hôpital public peut déléguer sa signature à ses adjoints. La délégation est écrite, précise ce qu'elle couvre, et le directeur peut la reprendre. Il répond toujours de l'ensemble.",
    "Code de la santé publique, article D. 6143-33",
  ],
};
/* ---------- dans l'écran Équipes */
let vu = "";
export const montre = (d) => {
  vu = vu == d ? "" : d;
};
export function ecran(E, portrait) {
  if (!ouvert(E)) return "";
  const x = C(E),
    et = (n) =>
      `<span class="cdn" role="img" aria-label="Métier : ${n} sur 3">${[1, 2, 3].map((i) => `<i class="${i <= n ? "o" : ""}"></i>`).join("")}</span>`;
  return `<section class="pan cad"><h2>Vos directions</h2><p>Elles règlent les affaires que vous avez déjà tranchées une fois. Au-delà de 300 000 €, on vous demande.</p><div class="cdg">${KD.map(
    (d) => {
      const D = DIR[d],
        z = x.L[d],
        der = [...x.J].reverse().find((q) => q.d == d);
      return `<div class="cdc ${z ? "" : "v"}"><h3>${D.t}</h3>${
        z
          ? `<div class="cdp">${portrait(z.f, z.lo < 42 ? "inquiet" : "neutre")}<div><b>${h(z.n)}</b><span>${TEMP[z.tp].t}</span>${et(z.q)}</div></div><div class="cdi">${Object.entries(
              INS,
            )
              .map(([k, t]) => `<button data-cad="ins:${d}:${k}" aria-pressed="${z.ins == k}">${t}</button>`)
              .join(
                "",
              )}</div><p>${der ? `<b>${h(der.a)}</b> ${h(der.o)}${der.s ? "" : ", contre votre consigne"}.` : D.x}</p><p>${D.e(z.q)} ${z.sal} 000 € par an.</p><button class="bt g" data-cad="non:${d}">Se séparer, 60 000 €</button>`
          : `<p>${D.x}</p>${
              vu == d
                ? candidats(E, d)
                    .map(
                      (c, i) =>
                        `<button class="cdb" data-cad="oui:${d}:${i}">${portrait(c.f, "neutre")}<span><b>${h(c.n)}</b>${TEMP[c.tp].t}, ${c.sal} 000 € par an<br>${c.x}</span>${et(c.q)}</button>`,
                    )
                    .join("")
                : `<button class="bt" data-cad="vois:${d}">Recruter</button>`
            }`
      }</div>`;
    },
  ).join("")}</div></section>`;
}
export function geste(E, s) {
  const [a, d, i] = s.split(":");
  if (a == "vois") {
    montre(d);
    return "";
  }
  if (a == "oui") {
    const r = prend(E, d, +i);
    if (r) vu = "";
    return r;
  }
  if (a == "ins") return consigne(E, d, i) || "";
  return remercie(E, d);
}
