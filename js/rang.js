/* Le rang de l'hôpital : ce qu'il est devenu aux yeux du territoire, de l'hôpital de proximité au CHU.
   Réalité : un CHU est un centre hospitalier régional lié par convention à une université qui forme des médecins.
   Orléans l'est devenu en octobre 2023, par une convention signée avec les universités d'Orléans et de Tours (CNG, fiche de poste, 2025).
   Les seuils et les effets chiffrés sont des réglages du jeu. */
import { SERV } from "./donnees.js";
import * as M from "./moteur.js";
import * as V from "./socle.js";
import * as P from "./politique.js";
import * as Q from "./metier.js";
import * as PG from "./partage.js";
const vifs = (E) => E.bats.filter((b) => b.ok && b.k != "arb"),
  a = (E, ...K) => K.every((k) => vifs(E).some((b) => b.k == k)),
  nb = (n, m) => `${n.toLocaleString("fr")} ${m}${n > 1 ? "s" : ""}`,
  pc = (x) => Math.round(x * 100);
const antenne = (E) => !!E.par?.L.some((p) => p.k == "chu" && p.ok),
  faculte = (E) => !!E.par?.L.some((p) => p.k == "univ" && p.ok);
const nS = (n) => ({
    t: `${n} services ouverts`,
    v: (E) => `${vifs(E).length} aujourd'hui`,
    ok: (E) => vifs(E).length >= n,
  }),
  cf = (k, nom, n) => ({
    t: `Confiance ${nom} à ${n}`,
    v: (E) => `${Math.round(E.conf[k])} aujourd'hui`,
    ok: (E) => E.conf[k] >= n,
  }),
  sv = (t, ...K) => ({
    t,
    v: (E) => {
      const m = K.filter((k) => !a(E, k));
      return K.length == 1
        ? "pas encore ouvert"
        : m.length == K.length
          ? "aucun des " + m.length
          : "il manque : " + m.map((k) => SERV[k].nom.toLowerCase()).join(", ");
    },
    ok: (E) => a(E, ...K),
  }),
  pt = (n) => ({
    t: `${n} % des patients du territoire soignés chez vous`,
    v: (E) => `${pc(M.part(E))} % aujourd'hui`,
    ok: (E) => M.part(E) * 100 >= n,
  });
/* ---------- un seul CHU. La première convention signée l'emporte. Tous les trois ans, l'université compare les deux dossiers.
   Réalité : la convention entre un CHU et son université est révisée tous les cinq ans (Code de la santé publique, article L. 6142-3). Trois ans ici, pour que l'on voie plusieurs révisions.
   c.m, c.l : le jour où chacun a obtenu le titre, 0 sinon. Seul, l'autre candidat est un hôpital de la région. */
import * as TR from "./trio.js";
const AN = 364,
  D = (E) => E.duo || E.riv,
  C = (E) => D(E)?.titu,
  titre = (E) => !D(E) || !!C(E)?.m,
  tenuL = (E) => !!C(E)?.l && !C(E).m,
  mois = (j) => {
    const n = Math.max(1, Math.ceil(j / 30.4));
    return `${n} mois`;
  },
  REV = 3 * AN,
  lim = (x) => Math.max(0, Math.min(100, x));
const chez = (E) =>
  E.duo ? `chez ${E.tri && C(E)?.lk != null ? TR.nomDe(E, C(E).lk) : E.duo.lui}` : "dans un autre hôpital de la région";
let O = null;
export const relie = (o) => {
  O = o;
};
export const PARTS = [
  ["La confiance des médecins", 0.25, (E) => E.conf.med],
  ["Le nombre de médecins", 0.2, (E) => E.bats.reduce((s, b) => s + (b.m || 0), 0) / 0.7],
  ["La recherche", 0.25, (E) => 25 * (E.vo?.n?.rech || 0)],
  ["Le score de qualité", 0.15, (E) => Q.score(E)],
  ["La confiance de l'ARS", 0.15, (E) => E.conf.tut],
];
export const dossier = (E) => Math.round(PARTS.reduce((s, [, p, v]) => s + p * lim(v(E)), 0) + (faculte(E) ? 5 : 0));
const candidat = (E) => titre(E) || (rang(E) >= 3 && RANGS[4].q.slice(0, 3).every((q) => q.ok(E)));
/* chacun annonce sa signature, puis son dossier au jour de la révision. Les deux ordinateurs tirent la même conclusion */
function convention(E) {
  const d = D(E);
  if (!d || (E.duo && !TR.liens(E).every((l) => l.R))) return;
  const c = (d.titu ??= { m: 0, l: 0, rv: 0, n: 0, s: {} }),
    f = E.par?.L.find((p) => p.k == "univ"),
    j = Math.floor(E.t);
  if (!c.vu && f && !c.m) {
    c.vu = 1;
    const vieux = E.rang == 4;
    if (!c.l || vieux) {
      c.m = vieux ? E.rangs?.[4] || j : f.t0;
      c.x = vieux ? 1 : 0;
      O.tous(E, { k: "chu", t: c.m, x: c.x });
      c.rv ||= Math.floor(c.m) + REV;
      while (c.rv <= j) c.rv += REV;
      if (vieux && c.l) c.rv = Math.min(c.rv, j + AN);
    } else {
      E.chuP = 1;
      O.dit(
        E,
        `L'université avait déjà signé ${chez(E)}. Votre faculté ouvre comme antenne : une partie des avantages, et 5 points de plus à la prochaine révision.`,
      );
    }
  }
  if (E.rang == 4 && !titre(E)) perd(E);
  if ((!c.m && !c.l) || !c.rv) return;
  if (j == c.rv - 90 && (c.m || rang(E) >= 3))
    O.dit(
      E,
      `L'université rejuge le titre de CHU dans trois mois. ${
        candidat(E)
          ? `Votre dossier : ${dossier(E)} sur 100.`
          : `Pour concourir, il vous manque : ${RANGS[4].q
              .slice(0, 3)
              .filter((q) => !q.ok(E))
              .map((q) => q.t.replace(/^./, (z) => z.toLowerCase()))
              .join(", ")}.`
      } Détail sous le nom de votre hôpital, en haut à droite.`,
    );
  if (j < c.rv) return;
  if (c.s.m == null) {
    c.s.m = candidat(E) ? dossier(E) : 0;
    O.tous(E, { k: "chuS", n: c.n, s: c.s.m });
    if (!E.duo) c.s.l = Math.round(44 + 22 * V.de1(E, "chu" + c.n));
  }
  juge(E);
}
function juge(E) {
  const d = D(E),
    c = d.titu;
  let G = null;
  if (E.tri) {
    if (c.s.m == null || !E.tri.L.every((l) => c.s.L?.[l.k] != null)) return;
    const B = (k) => (k == E.tri.moi ? c.s.m + (c.m ? 6 : 0) : c.s.L[k] + (c.l && c.lk == k ? 6 : 0));
    G = TR.rangs(E, B, V.de1(E, "chue" + c.n));
    c.s.l = G.find((z) => z.l >= 0).v - (c.l && !c.m ? 6 : 0);
  }
  if (c.s.m == null || c.s.l == null) return;
  const seul1 = !!c.m != !!c.l,
    a = c.s.m + (seul1 && c.m ? 6 : 0),
    b = c.s.l + (seul1 && c.l ? 6 : 0),
    moi = G ? G[0].l < 0 : a > b || (a == b && V.de1(E, "chue" + c.n) < 0.5 == !!d.hote),
    av = !!c.m,
    j = c.rv;
  c.s = {};
  c.n++;
  c.rv += REV;
  const sc = `${a} contre ${b}`;
  if (!a && !b) return;
  if (G) c.lk = moi ? null : G[0].k;
  c.m = moi ? c.m || j : 0;
  c.l = moi ? 0 : c.l || j;
  if (moi && !av) {
    c.g = 1;
    E.chuP = 0;
    if (rang(E) == 3) {
      E.rang = 4;
      (E.rangs ??= {})[4] = j;
    }
  }
  if (!moi && av) perd(E);
  if (moi) PG.gagne(E, 3);
  if (moi || av || rang(E) >= 3)
    O.dit(
      E,
      moi
        ? `Titre de CHU : ${av ? "vous le gardez" : "il est à vous"}, ${sc}. L'université revient dans trois ans. 3 points d'influence.`
        : `Titre de CHU : ${av ? "vous le perdez" : "il reste " + chez(E)}, ${sc}. ${av ? `Il part ${chez(E)}. Votre faculté devient son antenne, et une partie des avantages reste.` : "L'université revient dans trois ans."}`,
    );
  E.ev.push(["duo", "suite"]);
}
function perd(E) {
  E.rang = 3;
  E.chuP = 1;
  V.conf(E, "med", -3);
}
export const RECU = {
  chu(E, m) {
    const d = D(E),
      c = (d.titu ??= { m: 0, l: 0, rv: 0, n: 0, s: {} });
    if (E.tri) {
      if (c.l && c.l <= m.t) return;
      c.lk = d.k;
    }
    c.l = m.t;
    c.rv = c.rv ? Math.min(c.rv, Math.floor(m.t) + REV) : Math.floor(m.t) + REV;
    const j = Math.floor(E.t);
    while (c.rv <= j) c.rv += REV;
    /* deux signatures presque le même jour : la plus ancienne l'emporte. Deux CHU d'une partie ancienne se départagent à la révision */
    if (c.m && !c.x && !m.x) {
      const moi = c.m < m.t || (c.m == m.t && !!d.hote);
      if (moi) {
        c.l = 0;
        c.lk = null;
      } else {
        c.m = 0;
        E.chuP = 1;
        if (E.rang == 4) perd(E);
      }
      O.dit(
        E,
        moi
          ? `Vous avez signé avec l'université avant ${d.lui}. Le titre de CHU est à vous.`
          : `${d.lui} a signé avec l'université avant vous. Votre faculté devient une antenne.`,
      );
      return;
    }
    if (!c.m)
      O.dit(
        E,
        `${d.lui} signe avec l'université : ${d.hL} portera seul le titre de CHU. Prochaine révision dans ${mois(c.rv - E.t)}. D'ici là, préparez votre dossier.`,
      );
    else O.dit(E, "Il y a deux CHU dans la même ville. L'université n'en gardera qu'un, à la prochaine révision.");
  },
  chuS(E, m) {
    const c = D(E).titu;
    if (!c) return;
    if (m.n != c.n) return;
    if (E.tri) (c.s.L ??= {})[D(E).k] = m.s;
    else c.s.l = m.s;
    if (c.s.m != null) juge(E);
  },
};
/* m : effets, une fois le rang atteint. Ils remplacent ceux du rang précédent */
export const RANGS = [
  {
    t: "Hôpital de proximité",
    c: "#6f7f8c",
    x: "Des urgences, et bientôt de la médecine. Le reste traverse le pont.",
    e: "",
    m: [],
    q: [],
  },
  {
    t: "Centre hospitalier",
    c: "#23479a",
    x: "On vient ici pour être soigné, plus seulement pour être orienté.",
    e: "Candidats +3 %, 60 000 € par an de l'ARS.",
    m: [
      ["rec", 1.03],
      ["dot", 60],
    ],
    q: [nS(5), sv("Médecine, imagerie et laboratoire", "med", "ima", "lab"), cf("usa", "des usagers", 45)],
  },
  {
    t: "Hôpital de recours",
    c: "#197754",
    x: "Les hôpitaux voisins vous envoient ce qu'ils ne savent pas faire.",
    e: "Candidats médecins +6 %, 140 000 € par an de l'ARS, 3 % de patients en plus.",
    m: [
      ["rec", 1.03],
      ["recM", 1.06],
      ["dot", 140],
      ["vague", 1.03],
    ],
    q: [nS(9), sv("Chirurgie et bloc opératoire", "chir", "bloc"), cf("tut", "de l'ARS", 45), pt(60)],
  },
  {
    t: "Centre hospitalier régional",
    c: "#d06a12",
    x: "Les soins les plus lourds de la région se font sur l'île.",
    e: "Candidats médecins +10 %, 240 000 € par an de l'ARS, 6 % de patients en plus.",
    m: [
      ["rec", 1.04],
      ["recM", 1.1],
      ["dot", 240],
      ["vague", 1.06],
    ],
    q: [nS(11), sv("Soins critiques", "rea"), cf("tut", "de l'ARS", 50), cf("med", "des médecins", 50), pt(65)],
  },
  {
    t: "Centre hospitalier universitaire",
    c: "#6a3f9c",
    x: "On y soigne, on y enseigne et on y cherche, souvent dans le même couloir.",
    e: "Candidats médecins +30 %, 900 000 € par an pour l'enseignement et la recherche, 8 % de patients en plus. Séjours plus longs de 2 %.",
    m: [
      ["rec", 1.06],
      ["recM", 1.3],
      ["dot", 900],
      ["vague", 1.08],
      ["los", 1.02],
    ],
    q: [
      sv("École d'infirmiers", "ifsi"),
      {
        t: "Une antenne du CHU voisin, ou votre plateau de recherche",
        v: () => "à négocier dans l'écran Politique",
        ok: (E) => antenne(E) || (E.vo?.n?.rech || 0) >= 3,
      },
      cf("med", "des médecins", 60),
      {
        t: "Convention votée avec l'université, faculté bâtie",
        v: (E) => (E.par?.L.some((p) => p.k == "univ") ? "faculté en chantier" : "à négocier dans l'écran Politique"),
        ok: (E) => faculte(E) || !!C(E)?.g,
      },
      {
        t: "Le titre : un seul CHU à la fois",
        v: (E) => (tenuL(E) ? `il est ${chez(E)}, révision dans ${mois(C(E).rv - E.t)}` : "attribué à la signature"),
        ok: (E) => titre(E),
      },
    ],
  },
];
export const rang = (E) => E.rang || 0;
/* la convention avec l'université se négocie dès que tout le reste est prêt */
export const peutUniv = (E) => rang(E) >= 3 && !C(E)?.l && !C(E)?.m && RANGS[4].q.slice(0, 3).every((q) => q.ok(E));
export const modifs = (E) =>
  RANGS[rang(E)].m
    .map(([cle, v]) => ({ cle, v }))
    .concat(
      E.chuP && rang(E) < 4
        ? [
            { cle: "recM", v: 1.1 },
            { cle: "dot", v: 250 },
          ]
        : [],
    );
export function passe(E) {
  convention(E);
  if (E.rang == null && E.t > 420) {
    E.rang = 0;
    while (E.rang < 3 && RANGS[E.rang + 1].q.every((q) => q.ok(E))) E.rang++;
    (E.rangs ??= {})[E.rang] = Math.floor(E.t);
    if (E.rang && !E.seul)
      E.ev.push([
        "dit",
        `Votre hôpital a désormais un rang : ${RANGS[E.rang].t.toLowerCase()}. Il s'affiche en haut à droite.`,
      ]);
    return;
  }
  const R = RANGS[rang(E) + 1];
  if (
    !R ||
    E.seul ||
    E.nuit ||
    E.noir ||
    E.inc ||
    E.cartes?.length ||
    E.t < (E.rangs?.[rang(E)] ?? -99) + 90 ||
    !R.q.every((q) => q.ok(E))
  )
    return;
  E.rang = rang(E) + 1;
  (E.rangs ??= {})[E.rang] = Math.floor(E.t);
  P.journal(E, `Nouveau statut : ${R.t.toLowerCase()}.`, R.c);
  V.apprends(E, E.rang == 4 ? "chu" : "rang");
  V.pose(E, "rang");
}
const R0 = (E) => RANGS[rang(E)],
  MOT = [
    "",
    "Le maire demande si le mot « centre » est définitif.",
    "Trois directeurs voisins vous appellent par votre prénom. L'un d'eux se trompe.",
    "La région change les panneaux de l'autoroute. L'un indique encore l'ancien parking.",
    "Le premier professeur demande où se trouve son bureau. Il y en a quatre à partager.",
  ];
export const CARTE = {
  rang: {
    t: (E) => `Vous dirigez un ${R0(E).t.toLowerCase()}`,
    j: 21,
    d: 1,
    txt: (E) => `${R0(E).x} ${MOT[rang(E)]}`,
    c: [
      {
        t: "Fêter la nouvelle avec les équipes",
        e: "30 000 €. Confiance des soignants +4, fatigue −2 pendant deux mois.",
        f: (E) => {
          M.verse(E, -30);
          V.conf(E, "soi", 4);
          V.effet(E, "fat", -2, 60);
          return "Il restait du gâteau pour l'équipe de nuit. C'est une première.";
        },
      },
      {
        t: "Ouvrir les portes aux habitants",
        e: "30 000 €. Confiance des habitants +4.",
        f: (E) => {
          M.verse(E, -30);
          V.conf(E, "usa", 4);
          return "Six cents visiteurs. Le bloc factice a eu plus de succès que le discours.";
        },
      },
      {
        t: "Écrire à l'ARS pour demander davantage",
        e: "200 000 € versés une fois. Confiance de l'ARS −3.",
        f: (E) => {
          M.verse(E, 200);
          V.conf(E, "tut", -3);
          return "L'ARS verse, et note que vous n'avez pas attendu une semaine.";
        },
      },
    ],
  },
};
export const SAVOIR = {
  rang: [
    "Tous les hôpitaux publics n'ont pas le même rôle",
    "Les centres hospitaliers régionaux ont une vocation régionale liée à leur haute spécialisation. Leur liste est fixée par décret. Les autres hôpitaux publics sont des centres hospitaliers. Dans le jeu, « hôpital de recours » est une étape inventée entre les deux.",
    "DREES, Les établissements de santé, édition 2025, annexe 2",
  ],
  chu: [
    "Comment un hôpital devient CHU",
    "La convention avec l'université est révisée tous les cinq ans (Code de la santé publique, article L. 6142-3). Dans le jeu, tous les trois ans, et un seul hôpital garde le titre. Un CHU est un centre hospitalier régional qui a signé une convention avec une université formant des médecins, des pharmaciens ou des dentistes. Orléans l'est devenu en octobre 2023, vingt mois après la décision du Premier ministre.",
    "DREES, édition 2025, annexe 2 ; CNG, fiche de poste du CHU d'Orléans, 2025",
  ],
};

/* ---------- le bouton, la fiche */
const SIL = [
  [1, 1],
  [2, 2],
  [3, 3],
  [4, 3],
  [5, 4],
];
/* une silhouette qui grandit avec le rang */
export const dessin = (n, c, h = 40) => {
  const [w, e] = SIL[n],
    W = w * 13 + 6;
  return `<svg viewBox="0 0 71 56" height="${h}" aria-hidden="true">${Array.from({ length: w }, (_, i) => {
    const H = 12 + (((i * 7) % 3) + e) * 8 - (i % 2 ? 6 : 0),
      x = (71 - W) / 2 + 3 + i * 13;
    return `<rect x="${x}" y="${54 - H}" width="12" height="${H}" fill="${c}"/><rect x="${x + 3}" y="${58 - H}" width="6" height="4" fill="#fff" opacity=".8"/>`;
  }).join(
    "",
  )}<rect x="0" y="54" width="71" height="2" fill="${c}"/>${n == 4 ? `<path d="M35 0l15 6-15 6-15-6z" fill="#f0b91e"/>` : ""}</svg>`;
};
const faits = (E, R) => R.q.filter((q) => q.ok(E)).length;
export function bouton(E, ouv, nom) {
  const n = rang(E),
    R = RANGS[n],
    S = RANGS[n + 1];
  return `<button data-f="rang" aria-pressed="${ouv}" style="--c:${R.c}">${dessin(n, "#fff", 34)}<b>${nom || R.t}</b>${S ? `<i class="qr" aria-label="Rang suivant : ${faits(E, S)} conditions sur ${S.q.length}">${S.q.map((q) => `<i class="${q.ok(E) ? "o" : ""}"></i>`).join("")}</i>` : ""}</button>`;
}
export function fiche(E, entete, eur) {
  const n = rang(E),
    R = RANGS[n],
    S = RANGS[n + 1],
    B = vifs(E),
    av = E.passe?.at(-1),
    prem = E.passe?.[0],
    lits = B.reduce((s, b) => s + (SERV[b.k].lits ? M.places(E, b) : 0), 0),
    ag = B.reduce((s, b) => s + b.s + b.m, 0);
  return (
    entete(R.t, R.c) +
    `<section class="rgs"><div class="ech">${RANGS.map((r, i) => `<span class="${i == n ? "ici" : ""}">${dessin(i, i <= n ? r.c : "#c9c7bf", 44)}</span>`).join("")}</div><p class="gr">${R.x}</p>${R.e ? `<p><b>${R.e}</b></p>` : ""}</section>` +
    (S
      ? `<section><h3>Pour devenir ${S.t.toLowerCase()}</h3>${S.q
          .map((q) => {
            const o = q.ok(E);
            return `<div class="amf ${o ? "ok" : ""}"><b>${q.t}</b><span>${o ? "Rempli" : q.v(E)}</span></div>`;
          })
          .join(
            "",
          )}${n == 3 ? `<button class="bt" data-ec="politique">Ouvrir l'écran Politique</button>` : ""}<p>Vous y gagnerez : ${S.e.charAt(0).toLowerCase() + S.e.slice(1)}</p></section>`
      : "") +
    (C(E)?.rv && n >= 3
      ? `<section><h3>Le titre de CHU</h3><p class="gr"><b>${titre(E) && C(E).l ? "Deux titulaires, pour l'instant." : titre(E) ? "Il est à vous." : `Il est ${chez(E)}.`}</b> L'université compare les dossiers dans ${mois(C(E).rv - E.t)}. Un seul hôpital le gardera.</p><dl class="cq">${PARTS.map(([t, p, v]) => `<dt>${t}, ${Math.round(p * 100)} %</dt><dd>${Math.round(lim(v(E)))}</dd>`).join("")}<dt><b>Votre dossier</b></dt><dd><b>${dossier(E)} sur 100</b></dd></dl><p>Le titulaire part avec 6 points d'avance.${E.chuP ? " En attendant, votre antenne apporte 10 % de candidats médecins et 250 000 € par an." : ""}</p></section>`
      : "") +
    (n
      ? `<section><button class="bt" data-f="coop">Coopérations<em>${(E.coop || []).length} signées</em></button></section>`
      : "") +
    `<section><h3>Votre poids dans la région</h3><dl class="cq"><dt>Patients du territoire soignés chez vous</dt><dd>${pc(M.part(E))} %</dd>${av ? `<dt>Patients soignés l'an dernier</dt><dd>${av.sorties.toLocaleString("fr")}</dd>` : ""}${av && prem != av ? `<dt>La première année</dt><dd>${prem.sorties.toLocaleString("fr")}</dd>` : ""}<dt>Services ouverts</dt><dd>${B.length}</dd><dt>Places ouvertes</dt><dd>${lits.toLocaleString("fr")}</dd><dt>Soignants et médecins</dt><dd>${Math.round(ag).toLocaleString("fr")}</dd></dl></section>`
  );
}
/* le mât à l'entrée : un drapeau de plus à chaque rang */
