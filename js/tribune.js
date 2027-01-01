/* L'écran Politique : qui vous soutient, qui vous combat, ce qui se vote et ce qui se négocie.
   Il lit politique.js et transmet les gestes. Chaque bouton porte data-po="geste:argument". */
import * as RV from "./rivaux.js";
import { SERV } from "./donnees.js";
import * as P from "./politique.js";
import * as MR from "./maire.js";
import * as CQ from "./clinique.js";
import { COOP } from "./coop.js";
import * as R0 from "./rapport.js";
import {
  SYND,
  GENS,
  LIENS,
  CAMPS,
  DOSSIERS,
  SERVICES,
  TRAITS_CHEF,
  PARTICIPATION,
  SOURCE_ELECTIONS,
  qui as leQui,
} from "./gens.js";
import { tetes, portrait, vignette, picto } from "./vignettes.js";
import { estFilm, projette } from "./cinema.js";
import { image } from "./histoires.js";
const J = "#f0b91e",
  R = "#c22d25",
  VE = "#197754",
  N = "#152a63",
  GR = "#8d8b85",
  cap = (s) => s[0].toUpperCase() + s.slice(1),
  n1 = (v) => v.toLocaleString("fr", { maximumFractionDigits: 1 });
const mot = (r) =>
    r >= 72 ? "Allié" : r >= 60 ? "Bien disposé" : r > 28 ? (r >= 42 ? "Neutre" : "Méfiant") : "Adversaire",
  teint = (r) => (r >= 60 ? VE : r >= 42 ? GR : r > 28 ? "#d06a12" : R),
  hum = (r) => (r >= 66 ? "gai" : r <= 28 ? "dur" : r < 42 ? "inquiet" : "neutre");
const RIEN = {
  nadia: ["confiance des soignants +3", "confiance des soignants −3"],
  patrice: ["4 % de candidats en plus", "5 % de candidats en moins"],
  francoise: ["fatigue −2", "fatigue +2"],
  thomas: ["confiance des soignants +1", "confiance des soignants −2"],
  roche: ["séjours 1,5 % plus courts", "séjours 2 % plus longs"],
  vauquelin: ["chirurgie 5 % plus rapide", "chirurgie 4 % plus lente"],
  odile: ["fatigue −2", "fatigue +3"],
  victor: ["frais de structure −1,5 %", "frais de structure +1,5 %"],
  castaing: ["confiance de l'ARS +5", "confiance de l'ARS −6"],
  maire: ["confiance des habitants +3", "confiance des habitants −4"],
  kergoat: ["8 % de candidats médecins en plus", "7 % de candidats en moins"],
  solene: ["confiance des habitants +3", "confiance des habitants −3"],
};
const court = (k) => GENS[k].n.replace("Docteur ", "").replace("Édouard de", "de");
export function tribune({ nb, eur }) {
  let qui = null,
    essai = null;
  const bt = (a, t, x = "", ok = 1, c = "g") =>
      `<button class="bt ch ${c}" data-po="${a}" ${ok ? "" : "disabled"}>${t}${x ? `<small>${x}</small>` : ""}</button>`,
    barre = (v, c) =>
      `<i class="jg"><i style="width:${Math.max(0, Math.min(100, v)).toFixed(1)}%;background:${c}"></i></i>`;

  /* ---------- le cercle : plus une personne est proche de vous, plus elle vous soutient */
  const ANG = {
    roche: -106,
    vauquelin: -74,
    victor: -47,
    odile: -133,
    nadia: 197,
    patrice: 163,
    francoise: 132,
    thomas: 104,
    solene: 76,
    maire: 48,
    kergoat: 17,
    castaing: -17,
  };
  function place(E, k) {
    const r = P.pol(E).g[k].r,
      d = 112 + (100 - r) * 1.55,
      a = (ANG[k] * Math.PI) / 180;
    return [500 + Math.cos(a) * d * 1.72, 292 + Math.sin(a) * d * 0.98];
  }
  function cercle(E) {
    const g = P.pol(E).g,
      el = (r, c) => {
        const d = 112 + (100 - r) * 1.55;
        return `<ellipse cx="500" cy="292" rx="${(d * 1.72).toFixed(0)}" ry="${(d * 0.98).toFixed(0)}" fill="${c}"/>`;
      };
    let li = "";
    for (const [a, b] of LIENS) {
      const v = P.lien(E, a, b),
        gu = v <= -60,
        vif = qui == a || qui == b;
      if (!gu && !vif) continue;
      const [x, y] = place(E, a),
        [X, Y] = place(E, b);
      li += `<path d="M${x.toFixed(0)} ${(y - 4).toFixed(0)}L${X.toFixed(0)} ${(Y - 4).toFixed(0)}" stroke="${v < -20 ? R : v > 10 ? VE : GR}" stroke-width="${(3 + Math.abs(v) / 11).toFixed(1)}" ${gu ? 'stroke-dasharray="14 8"' : ""} opacity="${vif ? 1 : 0.7}"/>`;
    }
    const ordre = Object.keys(GENS).sort((a, b) => place(E, a)[1] - place(E, b)[1]);
    return `<svg viewBox="0 0 1000 590" class="po ce" role="group" aria-label="Les douze personnes, plus proches de vous quand elles vous soutiennent"><rect width="1000" height="590" fill="#d9ddea"/>${el(28, "#e8ebf3")}${el(72, "#cfe5da")}${li}
 <g>${picto("mallette", 500, 300)}<text x="500" y="324" text-anchor="middle" class="cv">Vous</text></g>
 ${ordre
   .map((k) => {
     const [x, y] = place(E, k),
       r = g[k].r;
     return `<g class="nd pe" data-q="${k}" role="button" tabindex="0" aria-pressed="${qui == k}" aria-label="${leQui(E, k).n}, ${mot(r)}"><circle cx="${x.toFixed(0)}" cy="${(y - 6).toFixed(0)}" r="35" fill="${qui == k ? J : teint(r)}"/><clipPath id="cp-${k}"><circle cx="${x.toFixed(0)}" cy="${(y - 6).toFixed(0)}" r="30"/></clipPath><circle cx="${x.toFixed(0)}" cy="${(y - 6).toFixed(0)}" r="30" fill="#fff"/><g clip-path="url(#cp-${k})">${tetes(leQui(E, k).f, hum(r), +x.toFixed(0), +(y + 108).toFixed(0), 0.98)}</g><text x="${x.toFixed(0)}" y="${(y + 46).toFixed(0)}" text-anchor="middle" class="cn">${leQui(E, k).n.replace("Docteur ", "Dr ").replace("Édouard de ", "").split(" ").slice(-1)[0].replace("Floc'h", "Le Floc'h")}</text></g>`;
   })
   .join("")}
 <text x="18" y="30" class="cz2" fill="${R}">Adversaires, au bord</text><text x="982" y="30" class="cz2" fill="${VE}" text-anchor="end">Alliés, au centre</text></svg>`;
  }

  /* ---------- une personne */
  function personne(E) {
    const k = qui,
      G = leQui(E, k),
      p = P.pol(E),
      att = k == "vauquelin" && G.m != GENS[k].m,
      g = p.g[k],
      e = P.effetAmi(E, k),
      Lk = LIENS.filter(([a, b]) => a == k || b == k);
    return `<section class="pan"><div class="ph2" style="--c:${teint(g.r)}">${portrait(G.f, hum(g.r))}<div><h2>${G.n}</h2><p>${cap(G.m)}</p><b>${mot(g.r)}, ${Math.round(g.r)} sur 100</b></div></div><p class="gr"><b>Ce qui compte pour ${k == "odile" || k == "nadia" || k == "francoise" || k == "vauquelin" || k == "castaing" || k == "solene" ? "elle" : "lui"}.</b> ${G.veut}</p>${att ? "<p>Son appui comptera quand le bloc ouvrira.</p>" : e ? `<p><b>${g.r > 50 ? "Vous y gagnez" : "Vous le payez"} : ${RIEN[k][g.r > 50 ? 0 : 1]}.</b></p>` : `<p>Allié à partir de 72 : ${RIEN[k][0]}. Adversaire sous 28 : ${RIEN[k][1]}.</p>`}
 ${bt("voir:" + k, "Prendre une demi-journée pour l'écouter", p.ag < 1 ? "Votre agenda est plein." : E.t < (g.vu ?? -99) + 28 ? "Vous venez de vous voir." : "La relation gagne 7 points.", P.peutVoir(E, k))}
 ${att ? "" : bt("aide:" + k, SERVICES[k][0], (p.sv[k] && E.t < p.sv[k] + 364 ? "Déjà demandé cette année. " : g.r < 60 ? "Il faut une relation de 60. " : "") + SERVICES[k][1] + " La relation perd 18 points.", P.pretService(E, k))}
 ${k == "kergoat" ? CQ.etat(E, COOP, E.gs?.n?.clin || 0) : ""}
 ${p.dos ? avisDe(E, k) : ""}
 ${g.m.length ? `<h3>Ce dont ${G.n.split(" ")[0] == "Docteur" ? "le docteur " + G.n.split(" ").pop() : G.n.split(" ")[0]} se souvient</h3><ul class="mm">${g.m.map((m) => `<li><b style="color:${m.v > 0 ? VE : R}">${m.v > 0 ? "+" : "−"}${Math.abs(m.v)}</b>${m.x}</li>`).join("")}</ul>` : ""}
 <h3>Ses relations</h3>${Lk.map(([a, b, , x]) => {
   const o = a == k ? b : a,
     v = P.lien(E, a, b);
   return `<div class="lk"><button class="ln" data-q="${o}">${leQui(E, o).n}</button><span style="color:${v < -20 ? R : v > 10 ? VE : "inherit"}">${v <= -60 ? "En guerre" : v < -20 ? "Se supportent mal" : v > 35 ? "Proches" : v > 10 ? "S'entendent" : "Se croisent"}</span>${v <= -60 && x ? `<p>${x}</p>` : ""}${v < 10 ? `<div class="sg"><button data-po="paix:${a}:${b}" ${p.ag < 1 ? "disabled" : ""}>Les réunir, une demi-journée</button><button data-po="raison:${k}:${o}" ${E.t < (p.trT ?? -99) + 28 ? "disabled" : ""}>Donner raison à ${G.n.split(" ").pop()}</button></div>` : ""}</div>`;
 }).join("")}</section>`;
  }
  const avisDe = (E, k) => {
    const p = P.pol(E),
      d = p.dos,
      v = P.sens(P.avis(E, d.k, k)),
      dit = !!P.instances(E, d.k).find((i) => i.L.some((z) => z.q == k));
    return dit
      ? bt(
          "convainc:" + k,
          `Le convaincre sur le dossier en cours`,
          `Son vote aujourd'hui : ${["contre", "abstention", "pour"][v + 1]}. Une demi-journée.`,
          p.ag >= 1 && (d.vu?.[k] || 0) < 2 && !d.v,
        )
      : "";
  };

  /* rallier une voix : du temps, ou une promesse mesurée plus tard */
  const rallier = (E, L) =>
    L.length
      ? `<h3>Voix à gagner</h3><div class="rl">${L.map(([k, v]) => {
          const d = R0.cours(E),
            p = P.pol(E),
            fois = (d.vu?.[k] || 0) >= (p.dos ? 2 : 1),
            pr = R0.peutPromettre(E, k),
            dj = (d.pr || {})[k];
          return `<div><button class="ln" data-q="${k}">${leQui(E, k).n}</button><em style="color:${v > 0 ? VE : v < 0 ? R : GR}">${["contre", "indécis", "pour"][v + 1]}</em><button class="bt g" data-po="convainc:${k}" ${p.ag < 1 || fois ? "disabled" : ""}>Convaincre<small>${fois ? "Déjà fait" : "Une demi-journée"}</small></button><button class="bt g" data-po="promet:${k}" ${pr ? "" : "disabled"}>Promettre<small>${dj ? "Déjà promis" : R0.PROM[k].ok(E, R0.PROM[k].b(E), { n0: E.nid }) ? "Rien à promettre aujourd'hui" : `${cap(R0.texteP(E, k))}, d'ici ${Math.round(R0.PROM[k].j / 30)} mois`}</small></button></div>`;
        }).join("")}</div>`
      : "";
  const campagne = (d) =>
    d.camp?.length
      ? `<h3>La campagne</h3><ul class="mm">${d.camp
          .slice(0, 4)
          .map(
            (c) =>
              `<li><b style="color:${c.v > 0 ? VE : R}">${c.v > 0 ? "+" : "−"}${Math.abs(c.v)}</b>${court(c.a)} auprès de ${court(c.b)}</li>`,
          )
          .join("")}</ul>`
      : "";
  const promesses = (E) => {
    const L = R0.promesses(E);
    return L.length
      ? `<section class="pan"><h2>Vos promesses</h2>${L.map((p) => {
          const Q = R0.PROM[p.k],
            ok = Q.ok(E, p.b, p);
          return `<div class="pj"><b>${leQui(E, p.k).n}</b><em>${nb(Math.max(1, Math.ceil((p.fin - E.t) / 7)), "semaine")}</em><span>${cap(Q.t(p.b))}</span><em style="color:${ok ? VE : R}">${cap(Q.e(E))}</em></div>`;
        }).join(
          "",
        )}<p>Tenue, la relation gagne 10 points. Manquée, elle en perd 24, et les autres s'éloignent.</p></section>`
      : "";
  };
  function motion(E) {
    const m = P.pol(E).mo;
    if (!m) return "";
    const F = R0.FRONTS[m.k],
      u = R0.urneM(E),
      j = Math.max(1, Math.ceil(m.fin - E.t)),
      V = u.L.filter((z) => GENS[z.q] && z.v < 1).map((z) => [z.q, z.v]);
    return `<section class="pan mo"><h2>${F.t}</h2><p class="gr">${F.x}</p><div class="g2 ff"><div>${hemi({ ...u, vous: 1 }, 260)}</div><div><p><b>Vote dans ${nb(j, "jour")}.</b> En vert, ceux qui vous soutiennent.</p><p><b>Si vous perdez.</b> ${F.perte}</p></div></div>${rallier(E, V)}${campagne(m)}${bt("cede", `Céder : ${F.cede[0].toLowerCase()}`, F.cede[1])}</section>`;
  }
  const chantiersP = (E) => {
    const L = R0.listeP(E).filter((p) => !p.n);
    return L.length
      ? `<section class="pan"><h2>Vos partenariats</h2>${L.map((p) => {
          const D = DOSSIERS[p.k];
          return `<div class="pj"><b>${D.t}</b><em style="color:${p.ok ? VE : GR}">${p.ok ? "Ouvert" : p.att ? "À placer" : `${nb(Math.max(1, Math.ceil((p.f - E.t) / 7)), "semaine")} de travaux`}</em>${p.att ? `<button class="bt" data-par="${p.id}">Choisir l'emplacement</button>` : ""}</div>`;
        }).join("")}</section>`
      : "";
  };
  /* le climat entre les fronts : qui approche du vote contre vous */
  const fronts = (E) => {
    const s = R0.seuilF(E),
      N = { social: "Le personnel", medical: "Les médecins", ville: "La ville" };
    return `<section class="pan"><h2>Qui pourrait voter contre vous</h2>${R0.humeur(E)
      .map(
        ({ k, v }) =>
          `<div class="ur c"><div><b>${N[k]}</b>${barre(v, v < s ? R : v < s + 6 ? J : VE)}<span>${v < s ? "Mécontentement suffisant pour demander un vote." : v < s + 6 ? "À surveiller." : "Relations correctes."}</span></div></div>`,
      )
      .join("")}</section>`;
  };

  /* ---------- les instances : un siège, une couleur */
  const hemi = (i, w = 210) => {
    const L = i.L.flatMap((z) => Array.from({ length: z.n }, () => z.v)).sort((a, b) => b - a),
      n = L.length,
      h = w * 0.52;
    return `<svg viewBox="0 0 ${w} ${h + 30}" class="he" role="img" aria-label="${i.p} pour, ${i.c} contre, ${n - i.p - i.c} abstentions">${L.map(
      (v, q) => {
        const a = Math.PI * (1 - (q + 0.5) / n),
          r = w * 0.41;
        return `<circle cx="${(w / 2 + Math.cos(a) * r).toFixed(1)}" cy="${(h - Math.sin(a) * r * 1.02 + 4).toFixed(1)}" r="${Math.min(11.5, (w * 1.05) / n).toFixed(1)}" fill="${v > 0 ? VE : v < 0 ? R : "#b9b6ac"}"/>`;
      },
    ).join(
      "",
    )}<text x="${w / 2}" y="${h + 26}" text-anchor="middle" class="hv">${i.vous ? `${i.p} avec vous, ${i.c} contre` : `${i.p} pour, ${i.c} contre`}</text></svg>`;
  };
  const assemblees = (E, k) =>
    `<div class="g3">${P.instances(E, k)
      .filter((i) => !i.par)
      .map((i) => `<div><h3>${i.t}</h3>${hemi(i)}</div>`)
      .join("")}</div>${P.instances(E, k)
      .filter((i) => i.par)
      .map(
        (i) =>
          `<div class="pt1"><div><h3>${i.t}</h3><p>${i.ok ? "Majorité favorable aujourd'hui." : "Pas de majorité aujourd'hui."} Son accord est obligatoire.</p></div>${hemi(i)}</div>`,
      )
      .join("")}`;
  function dossier(E) {
    const p = P.pol(E),
      d = p.dos,
      L = P.prets(E);
    if (d) {
      const D = DOSSIERS[d.k],
        j = Math.max(0, Math.ceil(d.fin - E.t)),
        I = P.instances(E, d.k),
        V = [...new Set(I.flatMap((i) => i.L.filter((z) => GENS[z.q] && z.v <= 0).map((z) => z.q)))],
        vx = (k) => P.sens(P.avis(E, d.k, k));
      return `<section class="pan"><h2>${D.t}</h2>${R0.image(E, d.k)}<p class="gr">${D.x}</p>${assemblees(E, d.k)}<p><b>${d.v ? "Les avis sont rendus. Votre décision est attendue." : `Votes dans ${nb(j, "jour")}.`}</b> ${eur(D.c)} à la mise en œuvre, ${D.an + (d.cc ? D.cc[1] : 0) < 0 ? `${eurP(-(D.an + (d.cc ? D.cc[1] : 0)))} de recettes par an` : `${eurP(D.an + (d.cc ? D.cc[1] : 0))} par an`}.</p>
  ${I[0].unanime ? `<p><b>Le comité social s'apprête à voter contre à l'unanimité. La loi imposerait une seconde délibération.</b></p>` : ""}${
    !d.v
      ? rallier(
          E,
          V.sort((a, b) => P.avis(E, d.k, b) - P.avis(E, d.k, a))
            .slice(0, 6)
            .map((k) => [k, vx(k)]),
        )
      : ""
  }${campagne(d)}
  ${d.cc ? `<p><b>Concession accordée.</b> ${D.cc[0]}.</p>` : !d.v ? bt("concede", `Concéder : ${D.cc[0].toLowerCase()}`, D.cc[1] < 0 ? `${eurP(-D.cc[1])} de recettes par an.` : `${eurP(D.cc[1])} par an de plus.`) : ""}${d.v ? "" : bt("retire", "Retirer le dossier", "Six semaines avant le suivant.")}</section>`;
    }
    const at = E.t < (p.dosT ?? -99) + 42 || !!p.mo,
      bloc = (t, x, L) =>
        `<section class="pan"><h2>${t}</h2><p>${x} ${p.mo ? "Pas avant le vote en cours." : p.gr ? "Pas pendant un conflit." : at ? `Le prochain, dans ${nb(Math.ceil((p.dosT + 42 - E.t) / 7), "semaine")}.` : "Un seul dossier à la fois."}</p>${
          L.map((k) => {
            const D = DOSSIERS[k];
            return essai == k
              ? `<div class="ouv"><h3>${D.t}</h3>${R0.image(E, k)}<p>${D.x}</p>${assemblees(E, k)}<p>Votes estimés aujourd'hui. ${eur(D.c)} à la mise en œuvre, ${D.an < 0 ? `${eurP(-D.an)} de recettes par an` : `${eurP(D.an)} par an`}.</p>${D.par ? "" : ""}${bt("ouvre:" + k, "Inscrire à l'ordre du jour", "Votes dans six semaines.", !at && !p.gr, "")}</div>`
              : `<button class="ln l2" data-po="essai:${k}">${D.t}<span>${eur(D.c)}</span></button>`;
          }).join("") || "<p>Rien à proposer aujourd'hui.</p>"
        }</section>`;
    return (
      bloc(
        "Construire avec des partenaires",
        "Le partenaire vote aussi, et son accord est obligatoire. S'il accepte, le projet se bâtit sur la carte.",
        L.filter((k) => DOSSIERS[k].par),
      ) +
      bloc(
        "Ouvrir une réforme",
        "Un changement durable, soumis aux trois instances.",
        L.filter((k) => !DOSSIERS[k].par),
      )
    );
  }
  const eurP = (v) => `${Math.round(v)}\u00a0000\u00a0€`;

  /* ---------- le climat, les syndicats, les courants */
  const urnes = (E) => {
    const p = P.pol(E),
      S = P.sieges(E),
      L = Object.keys(SYND).sort((a, b) => p.sy[b] - p.sy[a]);
    return `<section class="pan"><h2>Le poids des syndicats</h2>${L.map((k) => `<div class="ur"><b>${SYND[k].t}</b><div><span>${SYND[k].n}</span>${barre(p.sy[k] * 2.4, SYND[k].c)}</div><b>${n1(p.sy[k])} %</b><em>${nb(S[k], "siège")}</em></div>`).join("")}<p>Syndicats inventés. Poids calés sur les élections hospitalières de décembre 2026 (${PARTICIPATION} % de votants), avec un écart local tiré au sort.</p></section>`;
  };
  const courants = (E) =>
    `<section class="pan"><h2>Les courants</h2>${Object.entries(CAMPS)
      .map(([k, c]) => {
        const v = P.pol(E).cp[k];
        return `<div class="ur c"><div><b>${c.t}</b><span>${c.x}</span>${barre(v, c.c)}<span>${v >= 68 ? `Satisfaits : ${c.at}.` : v <= 32 ? `En colère : ${c.bt}.` : "Ni pour, ni contre."}</span></div></div>`;
      })
      .join("")}</section>`;
  const journalH = (E) => {
    const L = P.pol(E).jl;
    return `<section class="pan"><h2>Ce qui s'est passé</h2>${
      L.length
        ? `<ul class="jn">${L.slice(0, 9)
            .map(
              (z) =>
                `<li style="--c:${z.c}"><b>${Math.floor((E.t - z.t) / 7) < 1 ? "Cette semaine" : `Il y a ${nb(Math.floor((E.t - z.t) / 7), "semaine")}`}</b>${z.x}</li>`,
            )
            .join("")}</ul>`
        : "<p>Rien encore. Cela ne durera pas.</p>"
    }</section>`;
  };
  const agenda = (n) =>
    [0, 1, 2].map((i) => `<i style="background:${i < n ? J : "rgba(255,255,255,.22)"}"></i>`).join("");
  function ecran(E) {
    const p = P.pol(E),
      u = P.palier(E),
      t = ["Calme", "Des tracts circulent", "Assemblée générale", "Préavis de grève", "Grève"][u];
    if (qui && !GENS[qui]) qui = null;
    return `<div class="g4 hd pl4"><div><b>${t}</b>${barre(p.ten, u > 2 ? R : u ? J : "#5fae86")}</div><div><b class="ag" aria-label="${nb(Math.floor(p.ag), "demi-journée")} libres">${agenda(p.ag)}</b>demi-journées libres dans votre agenda</div><div><b>${nb(Object.values(p.g).filter((g) => g.r >= 72).length, "allié")}</b>${nb(Object.values(p.g).filter((g) => g.r <= 28).length, "adversaire")}</div><div><b>${E.an.grJ || 0}</b>jours de grève cette année</div></div>
 <div class="g2 gf pf"><div><section class="pan nu">${cercle(E)}</section>${E.t > 150 ? MR.ecranConseil(E) : ""}<div class="g2 ff"><div>${fronts(E)}${urnes(E)}</div>${courants(E)}</div></div><div>${motion(E)}${p.gr ? `<section class="pan ng">${conflit(E)}</section>` : ""}${qui ? `${personne(E)}` : ""}${promesses(E)}${p.mo ? "" : dossier(E)}${chantiersP(E)}${journalH(E)}</div></div>`;
  }

  /* ---------- la négociation */
  function conflit(E) {
    const p = P.pol(E),
      g = p.gr;
    if (!g) return "";
    const S = P.signent(E),
      m = P.majorite(E),
      c = P.coutAccord(E),
      j = Math.floor(E.t - (g.ph ? g.t1 : g.t0));
    return `<h2>${g.ph ? `Grève, jour ${j + 1}` : "Préavis de grève"}</h2><p class="gr">${g.ph ? `${Math.round(g.part * 100)} % des soignants participent, ${Math.round((E.gp || 0) * 100)} % manquent dans les services.` : `Déposé par ${SYND[g.s].t}. La grève commence dans ${nb(Math.max(1, Math.ceil(g.t0 + 6 - E.t)), "jour")}. La loi oblige à négocier d'ici là.`}</p>
 ${Object.entries(P.REVEND)
   .map(
     ([k, r]) =>
       `<h4>${r.t}</h4><div class="sg">${r.n.map((t, i) => `<button data-po="offre:${k}:${i}" aria-pressed="${(g.d[k] || 0) == i}">${t}${r.c[i] ? `<small>${r.c[i]}\u00a0000\u00a0€${r.an ? " par an" : ""}</small>` : ""}</button>`).join("")}</div>`,
   )
   .join("")}
 <h3>Qui signe</h3>${Object.keys(SYND)
   .sort((a, b) => p.sy[b] - p.sy[a])
   .map((k) => {
     const o = P.offreS(E, k),
       s = P.seuil(E, k),
       ok = S.includes(k);
     return `<div class="si ${ok ? "on" : ""}"><b>${SYND[k].t}</b>${barre((o / s) * 100, ok ? "#fff" : SYND[k].c)}<em>${ok ? "signe" : `${Math.round(Math.min(99, (o / s) * 100))} %`}</em></div>`;
   })
   .join("")}
 <div class="ma"><i style="width:${m.toFixed(0)}%"></i><b>${Math.round(m)} % des voix</b><u></u></div><p>Il faut 50 % des suffrages.</p>
 ${bt("signe", m >= 50 ? "Signer l'accord" : "Aucun accord valable à ce stade", `${eur(c.u)} maintenant, ${eurP(c.a)} par an.`, m >= 50, "")}
 <h4>Assignations pendant la grève</h4><div class="sg">${["Minimum", "Renforcées", "Presque tous"].map((t, i) => `<button data-po="assigne:${i}" aria-pressed="${g.as == i}" ${i == 2 && g.annule ? "disabled" : ""}>${t}</button>`).join("")}</div><p>${["Les patients urgents seulement. L'absence est maximale.", "Le service d'un dimanche. Un tiers des grévistes travaille.", g.annule ? "Le juge a annulé ce choix." : "Au-delà du nécessaire, un juge peut suspendre en quelques jours."][g.as]}</p>`;
  }
  const carteConflit = (E) => `${vignette("greve")}<section>${conflit(E)}</section>`;

  /* ---------- ceux qui dirigent un service, dans la fiche du bâtiment */
  function duo(E, b) {
    if (SERV[b.k].g != "soin" || !b.ok || !SERV[b.k].M) return "";
    const { m, c, e } = P.chefs(E, b),
      p = P.pol(E),
      un = (z, r) =>
        `<div>${portrait(z.v, e < 35 ? "dur" : e > 70 ? "gai" : "neutre")}<div><b>${z.n}</b><span>${r}. ${TRAITS_CHEF[z.t][0][z.f]}.</span><span>${TRAITS_CHEF[z.t][1]}</span></div></div>`;
    return `<section class="duo"><h3>${e < 35 ? "Ils ne se parlent plus" : e > 70 ? "Un duo solide" : "Ceux qui dirigent"}</h3>${un(m, m.f ? "Cheffe de service" : "Chef de service")}${un(c, "Cadre de santé")}<p>${[b.chF ? `Fatigue visée ${b.chF > 0 ? "+" : "−"}${n1(Math.abs(b.chF))}` : "", Math.abs((b.chL || 1) - 1) > 0.002 ? `séjours ${b.chL < 1 ? "−" : "+"}${n1(Math.abs(b.chL - 1) * 100)} %` : ""].filter(Boolean).join(", ") || "Aucun effet particulier"}.</p>${e < 70 ? bt("duo:" + b.id, "Les réunir, porte fermée", p.ag < 1 ? "Votre agenda est plein." : "Une demi-journée.", p.ag >= 1) : ""}${bt("chef:" + b.id, "Changer les responsables", "40 000 €. L'équipe se fatigue le temps du tuilage.", E.argent >= 40)}</section>`;
  }

  /* ---------- l'image et le texte d'une décision */
  const imageDe = (E, c, fin) => {
    if (c.k == "duo_sit" && (E.duo || E.riv)) {
      const s = "s:" + RV.sujet(E);
      if (estFilm(s)) return projette(E, s, fin);
    }
    if (estFilm(c.k)) return projette(E, c.k, fin);
    const k = c.k.replace(/^h:/, ""),
      i = c.k.startsWith("h:") ? image(k) : null;
    return vignette(k, i);
  };

  /* ---------- les gestes. Rend le message à dire, ou "" */
  function geste(E, s) {
    const [a, x, y] = s.split(":"),
      p = P.pol(E),
      b = () => E.bats.find((z) => z.id == +x);
    switch (a) {
      case "voir":
        return P.rencontre(E, x);
      case "aide":
        return P.service(E, x);
      case "paix":
        return P.reconcilie(E, x, y);
      case "raison":
        return P.tranche(E, x, y);
      case "convainc":
        return P.convainc(E, x);
      case "promet":
        return R0.promet(E, x);
      case "cede": {
        const r = R0.cede(E);
        E.cartes = (E.cartes || []).filter((c) => c.k != "front");
        return r;
      }
      case "concede":
        return P.concede(E);
      case "retire":
        return P.retire(E);
      case "essai":
        essai = essai == x ? null : x;
        return "";
      case "ouvre":
        essai = null;
        return P.ouvre(E, x);
      case "offre":
        if (p.gr) p.gr.d[x] = +y;
        return "";
      case "assigne":
        P.assigne(E, +x);
        return "";
      case "signe":
        return P.signe(E);
      case "duo":
        return P.accorde(E, b());
      case "chef":
        return P.remplaceCadre(E, b());
    }
    return "";
  }
  return {
    ecran,
    duo,
    geste,
    carteConflit,
    imageDe,
    choisit: (k) => {
      qui = qui == k ? null : k;
    },
    montre: (k) => {
      qui = k;
    },
  };
}
