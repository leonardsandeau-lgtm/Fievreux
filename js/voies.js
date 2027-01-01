/* Les voies : sept façons de devenir un grand hôpital, qui se gênent entre elles. Chaque niveau demande des preuves, coûte, rapporte des points chaque semaine et laisse une contrainte.
   Au quatrième niveau, un grand projet unique : un seul des deux hôpitaux le bâtit. Points, seuils, prix et effets : réglages du jeu. */
import * as M from "./moteur.js";
import * as V from "./socle.js";
import * as RF from "./rapport.js";
import * as TR from "./trio.js";
import * as QA from "./quartiers.js";
import {
  sv,
  cf,
  md,
  att,
  qt,
  vert,
  mod,
  libre,
  urg,
  hel,
  ec,
  fait,
  avance,
  PTSN,
  VOIES,
  KV,
  SPEC,
  UNI,
  U,
  vo,
  niv,
  total,
  capacite,
  cleU,
  tenu,
} from "./filieres.js";
export * from "./filieres.js";
const AN = 364,
  lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  D = (E) => E.duo || E.riv,
  jour = (E) => Math.floor(E.t),
  min = (s) => s.replace(/^./, (c) => c.toLowerCase()),
  pl = (n, m) => `${n} ${m}${n > 1 ? "s" : ""}`,
  r1 = (v) => v.toLocaleString("fr", { maximumFractionDigits: 1 });
let O = null;
export const relie = (o) => {
  O = o;
  QA.relie(o);
};

export const etape = (E, v, n = niv(E, v) + 1) => {
  const z = VOIES[v]?.n[n - 1];
  if (!z) return null;
  if (n != 4) return { t: z[0], P: z[1], c: z[2], ef: z[3], e: z[4] };
  const k = cleU(E, v),
    U0 = UNI[k];
  return { t: U0.t, P: U0.P, c: prixU(E, k), ef: [], e: U0.e, u: k };
};
const ouvert = (E, k) => RF.listeP(E).some((p) => p.k == k && p.ok);
/* la course à un projet unique : c.m et c.l, les deux dossiers ; c.o, le gagnant */
export const course = (E, k) => D(E)?.un?.[k] || null;
export const INSTR = 45;
const prixU = (E, k) => Math.round((UNI[k].c * (O?.priorite(E) ? 0.7 : 1) * (D(E)?.reb > E.t ? 0.6 : 1)) / 10) * 10;
export function empeche(E, v) {
  const n = niv(E, v),
    s = etape(E, v);
  if (!s) return "C'est le sommet de cette voie.";
  if (v == "spec" && !vo(E).sp) return "Choisissez d'abord votre spécialité.";
  const c = s.u && course(E, s.u);
  if (c?.o == "l") return `${c.k != null && E.tri ? TR.nomDe(E, c.k) : D(E).lui} l'a obtenu. Il n'y en aura pas deux.`;
  if (c?.m) return "Votre dossier est déposé.";
  if (vo(E).ch)
    return vo(E).ch.f ? "Une autre étape est en préparation." : "Un quartier attend son emplacement sur la carte.";
  {
    const q = QA.quartier(E, v);
    if (n && q?.att) return "Placez d'abord son quartier sur la carte.";
    if (q?.oc) return "Ce quartier est sous l'enseigne d'un autre. Reprenez-le d'abord.";
  }
  if (total(E) >= capacite(E))
    return `Votre hôpital porte ${capacite(E)} niveaux au plus. Montez d'un rang, ou renoncez à une autre voie.`;
  if (!s.P.every((c) => fait(c, E))) return "Il manque des preuves.";
  if (!M.peutPayer(E, s.c)) return "La caisse ne le permet pas.";
  return "";
}
export const force = (E, k) =>
  Math.round(
    UNI[k].P.reduce((s, c) => {
      const v = c.v(E);
      return s + 20 * lim(c.inf ? c.b / Math.max(v, 1) : v / c.b, 0, 1.8);
    }, 0) +
      E.conf.tut * 0.3 +
      (O?.priorite(E) ? 15 : 0) +
      (vo(E).pl || 0),
  );
export function monte(E, v) {
  if (empeche(E, v)) return null;
  const s = etape(E, v),
    x = vo(E);
  M.investit(E, null, s.c, s.t);
  if (s.u) {
    const d = D(E),
      f = force(E, s.u);
    x.pl = 0;
    if (!d) {
      x.n[v] = 4;
      RF.obtient(E, s.u);
      return `${s.t} : à vous. Choisissez l'emplacement.`;
    }
    const c = ((d.un ??= {})[s.u] ??= {});
    c.m = { t: E.t, f, c: s.c };
    c.f = Math.min(c.f || 1e9, jour(E) + INSTR);
    O.tous(E, { k: "uni", u: s.u, t: E.t, f });
    return c.l
      ? `Dossier déposé contre celui de ${contre(E, c)}. Le plus solide l'emportera dans ${pl(Math.max(1, c.f - jour(E)), "jour")}.`
      : `Dossier déposé. L'ARS répond dans ${INSTR} jours. ${TR.eux(E)} ${TR.mot(E, "vient de l'apprendre, et peut déposer le sien", "viennent de l'apprendre, et peuvent déposer le leur")}.`;
  }
  if (!niv(E, v)) {
    x.ch = { v, n: 1, f: 0, c: s.c };
    QA.ouvre(E, v);
    return `${QA.QUA[v].t} : choisissez où le bâtir.`;
  }
  x.ch = { v, n: niv(E, v) + 1, f: E.t + 28 };
  return `${s.t} : le quartier s'agrandit, prêt dans quatre semaines.`;
}
/* le quartier n'est pas encore posé : on peut se raviser */
export function annule(E, v) {
  const c = vo(E).ch,
    p = QA.quartier(E, v);
  if (c?.v != v || c.f || !p?.att) return null;
  M.verse(E, c.c, "Quartier abandonné : remboursement");
  vo(E).ch = 0;
  QA.retire(E, v);
  return "C'est remboursé. Le panneau « Ici, bientôt » est rangé.";
}
export function renonce(E, v) {
  if (!niv(E, v) || niv(E, v) > 3 || vo(E).ch?.v == v) return null;
  vo(E).n[v]--;
  if (!vo(E).n[v]) QA.retire(E, v);
  V.conf(E, "soi", -2);
  O?.dit && D(E) && O.note(E, `Voie réduite : ${VOIES[v].t.toLowerCase()}.`);
  return `${VOIES[v].t} : un niveau de moins. Ceux qui l'avaient bâti ont rangé leurs affiches.`;
}
export function choisit(E, s) {
  if (!SPEC[s] || niv(E, "spec") > 3 || vo(E).sp == s) return null;
  const c = niv(E, "spec");
  if (c > 1) {
    if (!M.peutPayer(E, 150)) return null;
    M.verse(E, -150, "Changement de spécialité");
  }
  vo(E).sp = s;
  return `${SPEC[s].t} : c'est écrit sur la porte.`;
}
/* de l'influence contre du poids : une seule fois par dossier */
export const PLAID = 4;
export function plaide(E, v) {
  const x = vo(E),
    d = D(E);
  if (!d || x.pl || !(d.bo >= PLAID)) return null;
  d.bo -= PLAID;
  x.pl = 12;
  const k = cleU(E, v),
    c = course(E, k);
  if (c?.m && !c.o) {
    c.m.f += 12;
    x.pl = 0;
    O.tous(E, { k: "uni", u: k, t: c.m.t, f: c.m.f });
    return "Votre dossier gagne 12 points. Quelqu'un l'a relu à voix haute au bon endroit.";
  }
  return "Votre prochain dossier partira avec 12 points de plus.";
}

export const points = (E) =>
  KV.map((v) => {
    const n = niv(E, v);
    /* ce que vous rapporte le même quartier, pris à un autre */ const q = QA.prises(E)
      .filter((z) => z.v == v)
      .reduce((s, z) => s + PTSN[z.n] / 2, 0);
    if (!n) return q;
    const P = QA.part(E, v);
    /* un projet unique pas encore ouvert vaut le niveau d'avant */ return (
      (n >= 4 && !ouvert(E, cleU(E, v)) ? PTSN[3] : PTSN[n] + (vo(E).an?.[v] ? 1.5 : 0)) * P.f + P.b + q
    );
  });
export const modifs = (E) =>
  E.vo
    ? KV.flatMap((v) => {
        const n = QA.quartier(E, v)?.oc ? 0 : niv(E, v),
          L = [];
        for (let i = 1; i <= n; i++) if (i != 4) for (const [cle, x] of VOIES[v].n[i - 1][3]) L.push({ cle, v: x });
        return L;
      })
    : [];

/* ---------- chaque jour */
export function passe(E) {
  const x = vo(E),
    d = D(E),
    j = jour(E);
  if ((x.tr0 ?? -1) != E.transf) {
    x.tr0 = E.transf;
    x.tr = E.t;
  }
  QA.passe(E);
  if (x.ch && !x.ch.f) {
    const p = QA.quartier(E, x.ch.v);
    if (!p) x.ch = 0;
    else if (!p.att && p.f) x.ch.f = p.f;
  }
  if (x.ch && x.ch.f && E.t >= x.ch.f) {
    const { v, n } = x.ch;
    x.ch = 0;
    x.n[v] = n;
    x.s[v] = 0;
    const s = etape(E, v, n);
    E.ev.push(["dit", `${n > 1 ? QA.QUA[v].t + " s'agrandit" : QA.QUA[v].t + " ouvre"} : ${min(s.t)}. ${s.e}`]);
    if (d) {
      O.note(E, `${VOIES[v].t}, niveau ${n}.`);
      O.tous(E, { k: "voie", v, n, sp: x.sp || 0 });
    }
  }
  for (const v of KV)
    if (niv(E, v)) {
      /* le quartier montre lui-même, sur la carte, quand les preuves ne tiennent plus */ const ok = tenu(E, v);
      x.s[v] = ok ? Math.max(0, (x.s[v] || 0) - 3) : (x.s[v] || 0) + 1;
      x.s[v] = Math.min(31, x.s[v]);
    }
  if (d)
    for (const k in d.un || {}) {
      const c = d.un[k];
      if (c.o || !c.f || j < c.f) continue;
      /* le message de l'autre a eu le temps d'arriver */ if (j < c.f + 3 && !(c.m && c.l && !E.tri)) continue;
      juge(E, k, c);
    }
}
/* à trois, c.l est le meilleur des dossiers d'en face, et c.L les garde tous */
const contre = (E, c) =>
  c.L
    ? Object.keys(c.L)
        .map((k) => TR.nomDe(E, +k))
        .join(" et ")
    : D(E).lui;
function juge(E, k, c) {
  if (E.tri) {
    const r = TR.rangs(
      E,
      (p) => {
        const z = p == E.tri.moi ? c.m : c.L?.[p];
        return z ? z.f * 1e7 - z.t : -1e12;
      },
      V.de1(E, "eg" + k),
    );
    c.k = r[0].k;
    if (r[0].l >= 0) return TR.avec(E, r[0].l, () => juge1(E, k, c, 0));
  }
  return juge1(E, k, c);
}
function juge1(E, k, c, gg) {
  const d = D(E),
    moi =
      gg === 0
        ? false
        : E.tri
          ? true
          : c.m &&
            (!c.l ||
              c.m.f > c.l.f ||
              (c.m.f == c.l.f && (c.m.t < c.l.t || (c.m.t == c.l.t && V.de1(E, "eg" + k) < 0.5 == !!d.hote)))),
    U0 = UNI[k],
    sc = c.m && c.l ? ` ${c.m.f} points contre ${c.l.f}.` : "";
  c.o = moi ? "m" : "l";
  c.an = M.annee(E);
  if (moi) {
    vo(E).n[U0.v] = 4;
    vo(E).s[U0.v] = 0;
    RF.obtient(E, k);
    O.dit(E, `${U0.t} : c'est vous.${sc} Il n'y en aura pas d'autre. Choisissez l'emplacement.`);
    O.gagne(E, 1);
    E.ev.push(["duo", "suite"]);
  } else {
    if (c.m) {
      M.verse(E, Math.round(c.m.c * 0.8), "Dossier non retenu : remboursement");
    }
    O.dit(E, `${U0.t} : l'ARS choisit ${d.hL}.${sc}${c.m ? " Vous récupérez huit dixièmes de la somme." : ""}`);
    if (c.m || niv(E, U0.v) > 1) {
      d.ripK = k;
      V.pose(E, "duo_riposte");
    }
    E.ev.push(["duo", "suite"]);
  }
}
export const RECU = {
  ...QA.RECU,
  grogne(E) {
    O.perdQ(E, 3, 10);
  },
  voie(E, m) {
    if (!VOIES[m.v]) return;
    const d = D(E);
    (d.voL ??= {})[m.v] = m.n;
    if (m.sp) d.spL = m.sp;
    O.dit(
      E,
      `${d.lui} avance : ${VOIES[m.v].t.toLowerCase()}, niveau ${m.n}.${m.n == 3 ? " Il peut maintenant viser le projet unique de cette voie." : ""}`,
    );
  },
  uni(E, m) {
    const d = D(E),
      U0 = UNI[m.u];
    if (!U0?.uni) return;
    const c = ((d.un ??= {})[m.u] ??= {}),
      neuf = E.tri ? !c.L?.[d.k] : !c.l;
    if (E.tri) {
      (c.L ??= {})[d.k] = { t: m.t, f: m.f };
      c.l = Object.values(c.L).sort((a, b) => b.f - a.f || a.t - b.t)[0];
    } else c.l = { t: m.t, f: m.f };
    c.f = Math.min(c.f || 1e9, Math.floor(m.t) + INSTR);
    if (neuf && !c.o) {
      O.dit(
        E,
        `${d.lui} dépose un dossier : ${U0.t}. ${c.m ? "Le plus solide l'emportera." : `Vous avez ${pl(Math.max(1, c.f - jour(E)), "jour")} pour déposer le vôtre, dans l'onglet Voies.`}`,
      );
      E.ev.push(["duo", "suite"]);
    }
  },
};
const rk = (E) => UNI[D(E)?.ripK] || UNI.u_prox;
export const CARTE = {
  duo_riposte: {
    t: "Que faites-vous de cette défaite ?",
    j: 21,
    d: 1,
    txt: (E) => `${rk(E).t} ira chez ${D(E).lui}. Vos équipes avaient déjà choisi la couleur des murs.`,
    c: [
      {
        t: "Devenir son antenne",
        e: "200 000 €. Cette voie vous rapporte 1,5 point de plus par semaine, sans le bâtiment.",
        si: (E) => M.peutPayer(E, 200) && niv(E, rk(E).v) > 0,
        f: (E) => {
          M.verse(E, -200, "Antenne d'un projet unique");
          (vo(E).an ??= {})[rk(E).v] = 1;
          return "Vous partagez ses patients, ses protocoles et, en réunion, sa façon de dire « nous ».";
        },
      },
      {
        t: "Rebondir ailleurs",
        e: "Votre prochain projet unique coûtera 40 % de moins, pendant deux ans.",
        f: (E) => {
          D(E).reb = E.t + 2 * AN;
          return "L'équipe a gardé la maquette. Il suffit de changer le nom.";
        },
      },
      {
        t: "Raconter comment il l'a obtenu",
        e: "Il perd du soutien dans trois quartiers. Vous perdez 2 points de confiance de l'ARS.",
        f: (E) => {
          V.conf(E, "tut", -2);
          O.envoi(E, { k: "grogne" });
          return "La ville adore les histoires de dossiers. L'ARS, un peu moins.";
        },
      },
    ],
  },
};

/* ---------- l'écran */
const barre = (v, c) => `<i class="jg"><i style="width:${(100 * lim(v)).toFixed(0)}%;background:${c}"></i></i>`;
export function resume(E) {
  const x = E.vo;
  return x
    ? { n: x.n, sp: x.sp || 0, q: QA.resume(E), p: Math.round(points(E).reduce((a, b) => a + b, 0) * 10) / 10 }
    : { n: {}, sp: 0, p: 0 };
}
/* l'étape suivante d'une voie : preuves, prix, bouton. La même chose dans l'onglet et sur la carte */
export function bloc(E, v, eur) {
  const d = D(E),
    L = d?.R?.vo?.n || d?.voL || {},
    x = vo(E),
    W = VOIES[v],
    n = niv(E, v),
    s = etape(E, v),
    no = empeche(E, v),
    c = s?.u && course(E, s.u),
    q = QA.quartier(E, v);
  if (q?.att)
    return `<p><b>${QA.QUA[v].t} attend son emplacement.</b></p><button class="bt" data-par="${q.id}">Choisir sur la carte</button>${x.ch?.v == v ? `<button class="bt g" data-du="annule:${v}">Abandonner et être remboursé</button>` : ""}`;
  return `${
    v == "spec" && n < 4
      ? `<div class="sg">${Object.entries(SPEC)
          .map(([k, z]) => `<button data-du="spec:${k}" aria-pressed="${x.sp == k}">${z.t}</button>`)
          .join("")}</div>`
      : ""
  }
 ${
   x.ch?.v == v
     ? `<p class="gr"><b>En travaux : ${min(etape(E, v, x.ch.n).t)}.</b> Encore ${pl(Math.max(1, Math.ceil((x.ch.f || q?.f || E.t) - E.t)), "jour")}.</p>`
     : s
       ? `${s.u ? RF.image(E, s.u) : ""}<h3>${s.u ? "Projet unique : " : `Niveau ${n + 1} : `}${s.u ? s.t : min(s.t)}</h3>${s.u ? `<p>${UNI[s.u].x}</p>` : ""}<p>${s.e} ${r1(PTSN[n + 1])} points par semaine.</p><div class="pv">${s.P.map((p) => `<span>${p.t}${p.inf ? ", au plus" : ""}</span><b class="${fait(p, E) ? "ok" : ""}">${p.f(p.v(E))}${fait(p, E) ? "" : ` / ${p.f(p.b)}`}</b>${barre(avance(p, E), fait(p, E) ? "#197754" : W.c)}`).join("")}</div>
 ${s.u && d ? `<p>${c?.o == "l" ? `<b>${c.k != null && E.tri ? TR.nomDe(E, c.k) : d.lui} l'a obtenu.</b>` : c?.m || c?.l ? `<b>Réponse dans ${pl(Math.max(1, c.f - jour(E)), "jour")}.</b> ${c.m ? `Votre dossier : ${c.m.f} points.` : "Vous n'avez pas déposé de dossier."} ${E.tri ? E.tri.L.map((l) => (c.L?.[l.k] ? `Celui de ${l.lui} : ${c.L[l.k].f}.` : `${l.lui} n'a rien déposé.`)).join(" ") : c.l ? `Celui de ${d.lui} : ${c.l.f}.` : `${d.lui} n'a rien déposé.`}` : `Un seul des ${TR.mot(E, "deux", "trois")} hôpitaux l'aura. ${d.lui} en est au niveau ${L[v] || 0} de cette voie.`}</p>${c?.o || x.pl ? "" : `<button class="co3" data-du="plaide:${v}" ${d.bo >= PLAID ? "" : "disabled"}><strong>Faire relire le dossier</strong><b>${PLAID} points d'influence</b><span>12 points de plus pour votre dossier.</span></button>`}` : ""}
 <button class="co3" data-du="monte:${v}" ${no ? "disabled" : ""}><strong>${s.u ? "Déposer le dossier" : n ? "Agrandir le quartier" : "Ouvrir ce quartier"}</strong><b>${eur(s.c)}</b><span>${no || (s.u ? "Refusé, il est remboursé à huit dixièmes." : n ? "Le quartier s'agrandit en quatre semaines." : "Vous choisirez l'endroit, puis quatre semaines de travaux.")}</span></button>`
       : ""
 }
 ${n && n < 4 ? `<button class="bt g" data-du="renonce:${v}">Renoncer à un niveau<small>Libère une place pour une autre voie. Confiance des soignants −2.</small></button>` : ""}`;
}
export function ecran(E, sel, eur) {
  const d = D(E),
    L = d?.R?.vo?.n || d?.voL || {},
    x = vo(E),
    v = VOIES[sel] ? sel : "rech",
    W = VOIES[v],
    n = niv(E, v),
    q = QA.quartier(E, v),
    pts = points(E)[KV.indexOf(v)];
  return `<p class="gr"><b>${total(E)} niveaux sur ${capacite(E)}.</b> On ne peut pas exceller partout. Chaque voie est un quartier, à bâtir et à défendre sur la carte.</p><div class="vv">${KV.map((k) => `<button data-du="voie:${k}" aria-pressed="${k == v}" style="--c:${VOIES[k].c}"><b>${VOIES[k].t}</b><span><i>${Array.from({ length: 5 }, (_, i) => `<i class="${i < niv(E, k) ? "o" : ""}"></i>`).join("")}</i>${d ? `<i class="r">${Array.from({ length: 5 }, (_, i) => `<i class="${i < (L[k] || 0) ? "o" : ""}"></i>`).join("")}</i>` : ""}</span></button>`).join("")}</div>
 <h3>${W.t}</h3>${q?.ok ? `<button class="bt" data-qv="${v}">Aller voir ${min(QA.QUA[v].t)}</button>` : ""}<p>${W.x} ${W.con}</p>${n ? `<p><b>Niveau ${n}. ${r1(pts)} points par semaine.</b>${x.s[v] > 0 ? " Les preuves faiblissent, le quartier aussi." : ""}</p>` : ""}
 ${bloc(E, v, eur)}`;
}
