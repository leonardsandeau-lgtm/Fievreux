/* Quatre des cinq écrans de détail : flux, budget, équipes, qualité. Chacun montre l'état, puis donne les leviers qui agissent dessus. */
import * as IG from "./imagerie.js";
import * as RC from "./recettes.js";
import { TEL } from "./tel.js";
import * as CA from "./cadres.js";
import * as PL from "./poles.js";
import { portrait } from "./vignettes.js";
import * as CX from "./annee.js";
import * as EN from "./entrees.js";
import * as BA from "./bassin.js";
import { SERV, PAT, TRI } from "./donnees.js";
import * as M from "./moteur.js";
import * as SJ from "./duree.js";
import * as V from "./socle.js";
import * as Q from "./metier.js";
import * as FX from "./plans.js";
import * as RS from "./reseau.js";
import * as CT from "./contrat.js";
import * as LV from "./leviers.js";
import * as TE from "./terrains.js";
const AN = 364,
  pc = (v, d = 0) => (v * 100).toLocaleString("fr", { maximumFractionDigits: d }) + " %",
  ln = (v) => Math.round(v).toLocaleString("fr");
const J = "#f0b91e",
  R = "#c22d25",
  VE = "#197754",
  N = "#152a63",
  GR = "#d2d1cc";
export const ECRANS = {
  flux: ["Flux", "F"],
  budget: ["Budget", "B"],
  equipes: ["Équipes", "R"],
  qualite: ["Qualité", "Q"],
  ville: ["Ville", "V"],
  politique: ["Politique", "P"],
};
export function pupitre({ eur, nb, duree, projection, ident, graphe, conseil }) {
  let foc = null,
    typeF = "pat";
  const barre = (v, c = N, m = 1) =>
      `<i class="jg"><i style="width:${Math.max(0, Math.min(100, (v / m) * 100)).toFixed(1)}%;background:${c}"></i></i>`,
    etat = (v, a, b) => (v >= b ? R : v >= a ? J : VE);
  const choix = (att, L, cur) =>
    `<div class="sg">${L.map(([k, t]) => `<button data-${att}="${k}" aria-pressed="${String(cur) == String(k)}">${t}</button>`).join("")}</div>`;

  /* ---------- les flux : le chemin des patients, de gauche à droite */
  const COL = {
    urg: 1,
    ima: 2,
    lab: 2,
    bloc: 3,
    med: 4,
    ger: 4,
    chir: 4,
    rea: 4,
    mat: 4,
    hdj: 4,
    dia: 4,
    psy: 4,
    ped: 4,
    smr: 5,
    uhcd: 3,
    pal: 5,
  };
  /* en imagerie, on compte les salles occupées et le délai d'un rendez-vous, pas les lits */
  const ima = (E, b) =>
    b.k == "ima" && E.img && !b.som && M.places(E, b)
      ? { n: Math.round(IG.occupe(E, b, M.places(E, b)) * M.places(E, b)), q: Math.round(E.img.dv) }
      : null;
  function schema(E) {
    const H = 620,
      W = 1000,
      LN = 132,
      HN = 62,
      pos = {},
      cols = {};
    const T = E.bats.filter((b) => SERV[b.k].lits && b.ok);
    for (const b of T) (cols[COL[b.k]] ??= []).push(b);
    const xs = { 1: 118, 2: 290, 3: 462, 4: 634, 5: 806 };
    for (const c in cols) {
      const L = cols[c].sort((a, b) => Object.keys(COL).indexOf(a.k) - Object.keys(COL).indexOf(b.k)),
        e = Math.min(116, (H - 20) / L.length);
      L.forEach((b, i) => (pos[b.id] = [xs[c], H / 2 + (i - (L.length - 1) / 2) * e - HN / 2]));
    }
    pos.vp = [0, H / 2 - 150, 78, 130];
    pos.va = [0, H / 2, 78, 96];
    pos.vh = [0, H / 2 + 116, 78, 52];
    pos.vg = [0, H / 2 + 188, 78, 70];
    pos.d = [W - 10, 40, 78, 190];
    pos.t = [W - 10, H / 2 - 20, 78, 110];
    pos.p = [W - 10, H - 150, 78, 90];
    const F = Object.entries(E.flux || {})
        .map(([k, v]) => {
          const [a, b] = k.split(">");
          return { a, b, v: v * 0.245 * 1 };
        })
        .filter((f) => f.v > 0.15 && pos[f.a] && pos[f.b]),
      mx = Math.max(8, ...F.map((f) => f.v)),
      ep = (v) => Math.max(1.5, Math.min(46, (v / mx) * 46));
    const so = {},
      en = {};
    for (const f of F) {
      so[f.a] = (so[f.a] || 0) + ep(f.v);
      en[f.b] = (en[f.b] || 0) + ep(f.v);
    }
    const os = {},
      oe = {},
      la = (k) => pos[k][2] || LN,
      ha = (k) => pos[k][3] || HN;
    F.sort((x, y) => pos[x.b][1] - pos[y.b][1]);
    const blo = {};
    for (const p of E.pats)
      if (p.et == "bloque" && p.b && p.cause) blo[p.b + ">" + p.cause] = (blo[p.b + ">" + p.cause] || 0) + 1;
    let li = "",
      tx = "";
    for (const f of F) {
      const e = ep(f.v),
        A = pos[f.a],
        Z = pos[f.b],
        y0 = A[1] + ha(f.a) / 2 - so[f.a] / 2 + (os[f.a] = (os[f.a] || 0) + e) - e / 2,
        y1 = Z[1] + ha(f.b) / 2 - en[f.b] / 2 + (oe[f.b] = (oe[f.b] || 0) + e) - e / 2,
        ret = Z[0] <= A[0],
        x0 = ret && f.b != "t" ? A[0] : A[0] + la(f.a),
        x1 = ret ? Z[0] + la(f.b) : Z[0],
        n = blo[f.a + ">" + f.b] || 0,
        c = n > 2 ? R : n ? J : f.b == "t" ? "#8f1f19" : f.b == "p" ? "#77756e" : f.b == "d" ? VE : "#8ba3c7",
        k = (x1 - x0) / 2,
        vif = foc && (f.a == foc || f.b == foc);
      li += `<path d="M${x0.toFixed(0)} ${y0.toFixed(1)}C${(x0 + k).toFixed(0)} ${y0.toFixed(1)} ${(x1 - k).toFixed(0)} ${y1.toFixed(1)} ${x1.toFixed(0)} ${y1.toFixed(1)}" fill="none" stroke="${c}" stroke-width="${e.toFixed(1)}" opacity="${foc ? (vif ? 0.9 : 0.16) : n ? 0.85 : 0.5}"/>`;
      /* un nombre ne recouvre jamais un service : il passe juste au-dessus */ const mx1 = (x0 + x1) / 2,
        o1 = Object.keys(pos).find(
          (q) =>
            mx1 > pos[q][0] - 50 &&
            mx1 < pos[q][0] + la(q) + 50 &&
            (y0 + y1) / 2 > pos[q][1] - 6 &&
            (y0 + y1) / 2 < pos[q][1] + ha(q) + 14,
        ),
        my = o1 ? pos[o1][1] - 8 : (y0 + y1) / 2 + 4;
      if (n > 1 || (vif && f.v >= 0.5))
        tx += `<text x="${mx1.toFixed(0)}" y="${my.toFixed(0)}" text-anchor="middle" class="fl">${vif ? ln(f.v) + (n > 1 ? `, ${n} bloqués` : "") : `${n} bloqués`}</text>`;
    }
    let no = "";
    for (const b of T) {
      const [x, y] = pos[b.id],
        D = SERV[b.k],
        pl = M.places(E, b),
        as = M.fauteuils(E, b),
        I = ima(E, b),
        o = I ? I.n / pl : pl + as ? Math.min(1, (b.occ + (as ? b.ass || 0 : 0)) / (pl + as)) : 1,
        m = M.manque(E, b),
        f = I ? 0 : b.file.length,
        t = b.som
          ? "en sommeil"
          : I
            ? `${I.n}/${pl}`
            : f
              ? `${b.occ}/${pl}`
              : m == "arret"
                ? "arrêt partiel"
                : m == "ars"
                  ? "attend l'ARS"
                  : as
                    ? `${b.occ}/${pl} et ${b.ass || 0}/${as}`
                    : `${b.occ} sur ${pl}`;
      no += `<g class="nd" data-n="${b.id}" aria-pressed="${foc == b.id}" role="button" tabindex="0" aria-label="${D.nom}"><rect x="${x}" y="${y.toFixed(1)}" width="${LN}" height="${HN}" fill="${foc == b.id ? "#262624" : "#fff"}"/><rect x="${x}" y="${y.toFixed(1)}" width="${LN}" height="24" fill="${D.c}"/><text x="${x + 8}" y="${(y + 17).toFixed(1)}" class="nn" fill="${D.c == J ? "#262624" : "#fff"}">${D.nom.replace(" (SMR)", "").replace("Bloc opératoire", "Bloc")}</text><text x="${x + 8}" y="${(y + 43).toFixed(1)}" class="nv" fill="${foc == b.id ? "#fff" : "#262624"}">${t}</text>${f ? `<text x="${x + LN - 8}" y="${(y + 43).toFixed(1)}" text-anchor="end" class="nv" fill="${foc == b.id ? "#fff" : R}">${f} dehors</text>` : I && I.q ? `<text x="${x + LN - 8}" y="${(y + 43).toFixed(1)}" text-anchor="end" class="nv" fill="${foc == b.id ? "#fff" : I.q > 21 ? R : "#262624"}">délai ${I.q} j</text>` : ""}<rect x="${x + 8}" y="${(y + 50).toFixed(1)}" width="${LN - 16}" height="7" fill="${GR}"/><rect x="${x + 8}" y="${(y + 50).toFixed(1)}" width="${((LN - 16) * o).toFixed(1)}" height="7" fill="${etat(o, 0.86, 0.97)}"/></g>`;
    }
    const s = (k, a) => F.filter((f) => f[a] == k).reduce((s, f) => s + f.v, 0),
      bout = (k, t, n, c) => {
        const [x, y, l, h] = pos[k];
        return `<rect x="${x}" y="${y}" width="${l}" height="${h}" fill="${c}"/><text x="${x + l / 2}" y="${y + h / 2 - 4}" text-anchor="middle" class="bn" fill="#fff">${ln(n)}</text><text x="${x + l / 2}" y="${y + h / 2 + 18}" text-anchor="middle" class="bt2" fill="#fff">${t}</text>`;
      };
    return `<svg viewBox="0 -4 1072 ${H + 8}" class="sk" role="img" aria-label="Le trajet des patients entre les services">${li}${[
      ["vp", "à pied", "#44443f"],
      ["va", "ambulance", N],
      ["vh", "hélico", "#6a3f9c"],
      ["vg", "prévus", "#77756e"],
    ]
      .filter((z) => s(z[0], "a") > 0.4 || z[0] == "vp")
      .map(([k, t, c]) => bout(k, t, s(k, "a"), c))
      .join(
        "",
      )}${bout("d", "rentrent", s("d", "b"), VE)}${bout("t", "transférés", s("t", "b"), "#8f1f19")}${bout("p", "partis", s("p", "b"), "#77756e")}${no}${tx}</svg>`;
  }
  /* au téléphone, le schéma devient une liste, du pont à la sortie. Le détail s'ouvre sous le service touché */
  function liste(E, d) {
    const T = E.bats.filter((b) => SERV[b.k].lits && b.ok).sort((a, b) => COL[a.k] - COL[b.k]),
      blo = {},
      S = (k, a) => Object.entries(E.flux || {}).reduce((s, [f, v]) => s + (f.split(">")[a] == k ? v * 0.245 : 0), 0);
    for (const p of E.pats)
      if (p.et == "bloque" && p.b && p.cause) {
        const o = (blo[p.b] ??= {});
        o[p.cause] = (o[p.cause] || 0) + 1;
      }
    const bout = (L, a, m) =>
      `<div class="tlb">${
        L.map(([k, t, c]) => [t, S(k, a), c])
          .filter((z) => z[1] > 0.4)
          .map(([t, n, c]) => `<span style="background:${c}"><b>${ln(n)}</b>${t}</span>`)
          .join("") || `<p>${m}</p>`
      }</div>`;
    return `<div class="flx"><h4>Ils arrivent</h4>${bout(
      [
        ["vp", "à pied", "#44443f"],
        ["va", "en ambulance", N],
        ["vh", "en hélicoptère", "#6a3f9c"],
        ["vg", "prévus", "#77756e"],
      ],
      0,
      "Personne cette semaine.",
    )}${T.map((b) => {
      const D = SERV[b.k],
        pl = M.places(E, b),
        as = M.fauteuils(E, b),
        I = ima(E, b),
        o = I ? I.n / pl : pl + as ? Math.min(1, (b.occ + (as ? b.ass || 0 : 0)) / (pl + as)) : 1,
        m = M.manque(E, b),
        f = I ? 0 : b.file.length,
        on = foc == b.id;
      return `<div class="nd tls" data-n="${b.id}" role="button" tabindex="0" aria-pressed="${on}" style="--c:${D.c}"><b>${D.nom}</b><em class="${f > 4 ? "m" : ""}">${I ? (I.q ? `rendez-vous sous ${nb(I.q, "jour")}` : "") : f ? nb(f, "personne") + " dehors" : ""}</em><span>${b.som ? "en sommeil" : m == "ars" ? "attend l'ARS" : m == "arret" ? "arrêt partiel" : `${I ? I.n + " salles" : b.occ} sur ${pl}${as ? ` et ${b.ass || 0} sur ${as}` : ""}`}</span>${barre(o, etat(o, 0.86, 0.97))}${Object.entries(
        blo[b.id] || {},
      )
        .map(([z, n]) => [E.bats.find((q) => q.id == +z), n])
        .filter((z) => z[0] && z[1] > 1)
        .map(([z, n]) => `<strong class="${n > 2 ? "r" : ""}">${n} attendent une place ${SERV[z.k].de}</strong>`)
        .join("")}</div>${on ? `<div class="tld">${d}</div>` : ""}`;
    }).join("")}<h4>Ils partent</h4>${bout(
      [
        ["d", "rentrent", VE],
        ["t", "transférés", "#8f1f19"],
        ["p", "sans être vus", "#77756e"],
      ],
      1,
      "Personne cette semaine.",
    )}</div>`;
  }
  const relais = (E, k) => {
    const r = E.rel?.[k];
    return !r?.n
      ? ""
      : E.t < r.t
        ? ` <b>Ouverture dans ${nb(Math.ceil((r.t - E.t) / 7), "semaine")}.</b>`
        : ` <b>${M.prises(E, k)} sur ${r.n} servent.</b>`;
  };
  /* le tri à l'entrée : cinq niveaux, deux circuits */
  /* les réglages suivent la taille de l'hôpital ; une valeur choisie avant un changement de taille reste proposée */
  const crans = (L, cur, dit) => [...new Set([...L, +cur || 0])].sort((a, b) => a - b).map((n) => [n, dit(n)]),
    litsB = (E) => E.bats.filter((b) => b.ok && SERV[b.k].unite == "lits").reduce((s, b) => s + M.baties(b), 0);
  function accueil(E, f) {
    const U = E.bats.find((b) => b.k == "urg" && b.ok);
    if (!U) return "";
    const A = E.an.tri || [],
      n = [1, 2, 3, 4, 5].map((g) => A[g] || 0),
      T = n.reduce((a, b) => a + b, 0),
      cv = M.convertis(E, U),
      F = M.fauteuils(E, U),
      bl = E.pats.filter((p) => p.et == "bloque" && p.b == U.id && !p.siege).length;
    const uh = E.bats.find((b) => b.k == "uhcd" && b.ok);
    return `<section class="pan"><h2>Le tri à l'entrée des urgences</h2><table class="tt tri5"><thead><tr><th>Niveau</th><th></th><th>Patients</th><th>À voir avant</th><th>Vus à temps</th><th>Devant la porte</th></tr></thead><tbody>${[
      1, 2, 3, 4, 5,
    ]
      .map((g) => {
        const v = n[g - 1],
          q = v ? (A[g + 5] || 0) / v : 1,
          d = U.file.filter((p) => p.tri == g).length;
        return `<tr><td><i class="n5" style="background:${TRI[g][0]};color:${g == 3 ? "#262624" : "#fff"}">${g}</i></td><td>${TRI[g][1]}</td><td>${T ? pc(v / T) : ""}</td><td>${TRI[g][2]}</td><td>${v ? `${barre(q, etat(1 - q, 0.12, 0.3))}<b>${pc(q)}</b>` : ""}</td><td class="${d && g < 3 ? "m" : ""}">${d || ""}</td></tr>`;
      })
      .join("")}</tbody></table>
 <h4>Circuit assis, pour les niveaux 4 et 5 et les plus valides du niveau 3</h4>${choix(
   "fs",
   crans(
     [0, 2, 4, 6, 9].map((n) => n * U.niv),
     f.assis || 0,
     (n) => (n ? `${n} box` : "Aucun"),
   ),
   f.assis || 0,
 )}<p>${cv ? `${cv} box ${cv > 1 ? "portent" : "porte"} ${F} fauteuils : <b>${U.ass || 0} occupés</b>. Il reste ${M.places(E, U)} box pour les malades couchés${bl > 1 ? `, dont <b>${bl} gardés par des patients qui attendent un lit</b>` : ""}.` : `Un box converti reçoit trois fauteuils. Les cas légers cessent d'attendre derrière les malades couchés, qui ont alors moins de box.${bl > 1 ? ` En ce moment, ${bl} box sont gardés par des patients qui attendent un lit.` : ""}`}</p>${
   uh
     ? `<h4>Lits de courte durée</h4>${choix(
         "fu",
         [
           [0, "Surveiller, un jour au plus"],
           [1, "Y faire attendre une place"],
         ],
         f.uh || 0,
       )}<p>${f.uh ? `Les box se libèrent plus vite. Mais un malade à surveiller trouve l'unité pleine, et l'unité se remplit de gens qui attendent ailleurs.${E.an.uha ? ` ${nb(E.an.uha, "patient")} cette année.` : ""}` : "Personne n'y attend une chambre. C'est la règle du métier, et la plus difficile à tenir un soir d'hiver."}</p>`
     : ""
 }${E.an.agg ? `<p>${nb(E.an.agg, "patient")} ${E.an.agg > 1 ? "ont" : "a"} trop attendu cette année : ${E.an.agg > 1 ? "leur séjour sera" : "son séjour sera"} plus long.${E.an.rev ? ` ${nb(E.an.rev, "erreur")} de tri ${E.an.rev > 1 ? "rattrapées" : "rattrapée"} en salle d'attente.` : ""}</p>` : ""}</section>`;
  }
  /* la population et les lits qu'elle remplit : à lire avant de bâtir */
  function habitants(E) {
    const R = BA.remplis(E),
      K = ["med", "ger", "chir", "smr"].filter((k) => R[k] || E.bats.some((b) => b.k == k && b.ok));
    if (!K.length) return "";
    const L = (k) => E.bats.filter((b) => b.k == k && b.ok).reduce((s, b) => s + M.places(E, b), 0),
      mx = Math.max(1, ...K.map((k) => Math.max(R[k] || 0, L(k))));
    return `<section class="pan"><h2>${BA.habitants(E).toLocaleString("fr")} habitants comptent sur vous</h2><table class="tt hab"><thead><tr><th></th><th></th><th>Lits remplis en moyenne</th><th>Lits prêts</th></tr></thead><tbody>${K.map(
      (k) => {
        const r = R[k] || 0,
          l = L(k);
        return `<tr><td>${SERV[k].nom}</td><td><i class="hb"><i style="width:${(l / mx) * 100}%"></i><i style="width:${(r / mx) * 100}%;background:${SERV[k].c}"></i></i></td><td>${r}</td><td class="${l > r * 1.6 + 4 ? "m" : ""}">${l}</td></tr>`;
      },
    ).join(
      "",
    )}</tbody></table><p>Comptez un quart de lits en plus pour l'hiver et les jours chargés. Au-delà, vous payez des équipes sans patients.</p></section>`;
  }
  function flux(E) {
    if (!RS.vu(E, typeF)) typeF = "pat";
    if (typeF != "pat") return FX.ecranType(E, typeF, { eur, choix });
    const f = Q.flux(E),
      b = foc && E.bats.find((z) => z.id == +foc);
    if (foc && !b) foc = null;
    const at = E.pats
      .filter((p) => (p.et == "bloque" || p.et == "file") && E.bats.some((z) => z.id == (p.b || p.dest)))
      .sort((a, c) => c.w - a.w)
      .slice(0, 6);
    let d;
    if (b) {
      const D = SERV[b.k],
        pl = M.places(E, b),
        c = M.chaine(E, b),
        bl = E.pats.filter((p) => p.et == "bloque" && p.b == b.id).length;
      d = `<h3>${D.nom}</h3><dl class="cq"><dt>Occupation moyenne</dt><dd>${pc(Math.min(1, b.oc ?? 0))}</dd><dt>Attente avant d'entrer</dt><dd>${(b.wt || 0) < 0.01 ? "aucune" : duree(b.wt)}</dd><dt>Soins terminés, sans place ailleurs</dt><dd class="${bl > 2 ? "m" : ""}">${bl}</dd></dl>${c.length ? `<p class="cz">${c.map((z) => `<b>${SERV[E.bats.find((q) => q.id == z.b).k].nom}.</b> ${z.t}`).join("<br>")}</p>` : "<p>Rien ne bloque ici.</p>"}<div class="rg"><span>${D.unite[0].toUpperCase() + D.unite.slice(1)} à ouvrir, sur ${M.baties(b)}</span><button data-pl="-1" aria-label="Fermer">−</button><b>${b.ouv}</b><button data-pl="1" aria-label="Ouvrir">+</button></div>${pl < b.ouv && !(b.hs > E.t) ? `<p>${pl} seulement ont une équipe.</p>` : ""}<button class="bt" data-carte="${b.id}">Voir sur la carte</button>`;
    } else
      d = `<h3>Ceux qui attendent le plus</h3>${at.length ? `<div class="la">${at.map((p) => `<button data-pt="${p.id}"><b>${ident(p)}</b><span>${PAT[p.k].nom}, ${SERV[E.bats.find((z) => z.id == (p.b || p.dest)).k].de}</span><em>${duree(p.w)}</em></button>`).join("")}</div>` : "<p>Personne n'attend une place en ce moment.</p>"}<p>Cliquez sur un service du schéma pour voir ce qui le bloque et régler ses lits.</p>`;
    return `${RS.vus(E).length > 1 ? FX.onglets(E, "pat") : ""}<div class="g2 gf"><div><section class="pan"><h2>Une semaine de patients</h2>${TEL ? liste(E, d) : schema(E)}<p class="leg"><span><i style="background:#8ba3c7"></i>passage libre</span><span><i style="background:${J}"></i>quelques patients bloqués</span><span><i style="background:${R}"></i>passage bloqué</span></p></section>${habitants(E)}${SJ.tableau(E)}${accueil(E, f)}<div class="g2 ff"><section class="pan"><h3>Accueil aux urgences</h3><h4>Petites blessures</h4>${choix(
      "fg",
      [
        [0, "Venir librement"],
        [1, "Orienter vers la ville"],
      ],
      f.reg || 0,
    )}<p>Orienter coûte 90 000 € par an. Un quart des blessures légères ne vient plus.</p><h4>Ambulances quand la file s'allonge</h4>${choix(
      "fa",
      [
        [0, "Tout accueillir"],
        [1, "Détourner"],
      ],
      f.amb || 0,
    )}<p>Dès trois personnes devant la porte, les cas les moins graves vont ailleurs.${E.an.det ? ` ${nb(E.an.det, "ambulance")} cette année.` : " Les habitants et l'ARS le remarquent."}</p>${
      E.heli
        ? `<h4>Lit de soins critiques pour l'hélicoptère</h4>${choix(
            "fl0",
            crans(
              E.bats.some((z) => z.k == "rea" && z.ok && z.niv > 1) ? [0, 1, 2] : [0, 1],
              f.hel || 0,
              (n) => ["Aucun", "Un lit gardé", "Deux lits gardés"][n],
            ),
            f.hel || 0,
          )}`
        : ""
    }</section><section class="pan"><h3>Trouver de l'aval sans bâtir</h3><h4>Hospitalisation à domicile</h4>${choix(
      "had",
      crans(
        M.RELAIS.had.n.filter((n, i) => i < 3 || n <= litsB(E) * M.RELAIS.had.p),
        E.rel?.had?.n || 0,
        (n) => n || "Aucune place",
      ),
      E.rel?.had?.n || 0,
    )}<p>12 000 € la place par an, sous quatre semaines. Le séjour finit à la maison, un tiers plus tôt.${relais(E, "had")}</p><h4>Places de réadaptation louées en ville</h4>${choix(
      "ville",
      crans(
        M.RELAIS.ville.n.filter((n, i) => i < 3 || n <= litsB(E) * M.RELAIS.ville.p),
        E.rel?.ville?.n || 0,
        (n) => n || "Aucune place",
      ),
      E.rel?.ville?.n || 0,
    )}<p>38 000 € la place par an, sous trois semaines. Elles servent quand vos lits de réadaptation sont pleins.${relais(E, "ville")}</p></section></div></div><div>${TEL && b ? "" : `<section class="pan">${d}</section>`}${RS.vus(E).length > 1 ? EN.panneau(E) : ""}<section class="pan"><h3>Régler les flux</h3><label class="cur"><span>Activité programmée</span><b>${f.prog} %</b><input type="range" data-fl="prog" min="50" max="130" step="10" value="${f.prog}"></label><p>Moins d'opérations prévues laisse des lits aux urgences, et des recettes en moins.</p><h4>Lits gardés pour les urgences</h4>${choix(
      "fr",
      crans(
        [0, 2, 4, 6].map((n) => n * Math.max(1, Math.round(litsB(E) / 60))),
        f.res,
        (n) => n || "Aucun",
      ),
      f.res,
    )}<h4>Héberger dans un autre service</h4>${choix(
      "fh",
      Q.HEB.map((t, i) => [i, t]),
      f.heb,
    )}<h4>Attente aux urgences avant un transfert</h4>${choix("ft", Q.TRF, f.tr)}</section></div></div>`;
  }

  /* ---------- le budget : l'année, la caisse, les enveloppes, les services */
  /* Les titres sont ceux du cadre de l'EPRD. Part des patients et des complémentaires dans les séjours : 7 %, d'après la DREES (comptes 2024 des hôpitaux publics). */
  const PAT2 = 0.07;
  function comptesTitres(A) {
    const g = A.rec || 0;
    return {
      r: [
        [
          "1",
          "Versé par l'assurance maladie",
          [
            ["Séjours et passages", g * (1 - PAT2)],
            ["Dotations", A.dot - (A.exP || 0) - (A.prop || 0)],
            ["Conventions, primes et dons", (A.exP || 0) - (A.ces || 0), 1],
          ],
        ],
        ["2", "Payé par les patients et les complémentaires", [["Séjours et passages", g * PAT2]]],
        [
          "3",
          "Recettes de la maison",
          [
            ["Chambres, stationnement, examens", A.prop || 0],
            ["Ventes de terrains", A.ces || 0, 1],
          ],
        ],
      ],
      d: [
        [
          "1",
          "Personnel",
          [
            ["Équipes", A.pers],
            ["Intérim", A.int],
          ],
        ],
        ["2", "À caractère médical", [["Médicaments et matériel", A.med]]],
        [
          "3",
          "À caractère hôtelier et général",
          [
            ["Énergie, repas, entretien, direction", A.ch - (A.exM || 0)],
            ["Mesures et imprévus", A.exM || 0],
          ],
        ],
        [
          "4",
          "Amortissements et finances",
          [
            ["Amortissements", A.am],
            ["Intérêts des emprunts", A.fin],
          ],
        ],
      ],
    };
  }
  const som = (T) => T.reduce((s, t) => s + t[2].reduce((a, l) => a + l[1], 0), 0),
    tot = (t) => t[2].reduce((a, l) => a + l[1], 0);
  const CR = ["#197754", "#5fae86", "#f0b91e"],
    CD = ["#a8431a", "#d8662a", "#e8935f", "#f0bd9c"];
  function courbe(E) {
    const S = E.sem.slice(-78);
    if (S.length < 4) return "<p>La courbe commence après quatre semaines.</p>";
    const r = M.rythme(E),
      t0 = E.t,
      D = E.bats.filter((b) => b.du).map((b) => b.du),
      fut = Array.from({ length: 53 }, (_, i) => {
        const j = i * 7;
        return E.argent + r * j - D.filter((d) => d.t <= t0 + j).reduce((s, d) => s + d.m, 0);
      }),
      A = [...S.map((s) => s.ar), ...fut],
      mx = Math.max(1000, ...A),
      mn = Math.min(0, ...A),
      X = (i) => (i / (A.length - 1)) * 700,
      Y = (v) => 190 - ((v - mn) / (mx - mn || 1)) * 172,
      tr = (L, o) => L.map((v, i) => `${X(i + o).toFixed(1)} ${Y(v).toFixed(1)}`).join("L"),
      k = S.length;
    return `<svg viewBox="0 0 700 214" class="cb" role="img" aria-label="La caisse, passée et prévue"><rect x="${X(k)}" y="0" width="${700 - X(k)}" height="196" fill="#eceae3"/><path d="M0 ${Y(0)}H700" stroke="#8d8b85" stroke-width="2"/>${mn < -1500 ? `<path d="M0 ${Y(-1500)}H700" stroke="${J}" stroke-width="2"/>` : ""}${mn < -4500 ? `<path d="M0 ${Y(-4500)}H700" stroke="${R}" stroke-width="2"/>` : ""}<path d="M${tr(
      S.map((s) => s.ar),
      0,
    )}" fill="none" stroke="#262624" stroke-width="3.5"/><path d="M${tr(fut, k)}" fill="none" stroke="${r < 0 ? R : VE}" stroke-width="3.5" stroke-dasharray="9 6"/><text x="0" y="212" class="ax">il y a ${nb(Math.round(k / 4.33), "mois").replace("moiss", "mois")}</text><text x="${X(k) + 6}" y="212" class="ax">aujourd'hui</text><text x="700" y="212" text-anchor="end" class="ax">dans un an, à ce rythme : ${eur(fut.at(-1))}</text></svg>`;
  }
  /* ce qui coûte sans servir : la réponse à un bâtiment ouvert trop tôt */
  function corrige(E) {
    const L = M.peuUtiles(E),
      S = E.bats.filter((b) => b.som);
    return L.length || S.length
      ? `<section class="pan"><h2>Payés, mais peu utilisés</h2>${L.map(({ b, oc, v }) => `<div class="pu"><button class="ln" data-carte="${b.id}">${SERV[b.k].nom}</button><p>${Math.round(oc * 100)} % servent en moyenne. ${CT.PLATEAU.has(b.k) ? `Les autres services en dépendent. Ouvert à moitié, environ ${eur(CT.moitie(b))} de moins par an.` : `En sommeil, jusqu'à ${eur(v)} de dépenses en moins par an, et ses recettes avec.`}</p><div class="sg">${b.ouv > M.baties(b) / 2 ? `<button data-moitie="${b.id}">Ouvrir à moitié</button>` : ""}${CT.PLATEAU.has(b.k) ? "" : `<button data-dort="${b.id}">Mettre en sommeil</button>`}</div></div>`).join("")}${S.map((b) => `<div class="pu"><button class="ln" data-carte="${b.id}">${SERV[b.k].nom}</button><p>En sommeil depuis ${nb(Math.max(1, Math.round((E.t - b.somT) / 7)), "semaine")}. La fiche du bâtiment permet de le reconvertir ou de le céder.</p><div class="sg"><button data-reveil="${b.id}">Rouvrir</button></div></div>`).join("")}</section>`
      : "";
  }
  let tri = "complet";
  /* trouver des moyens : l'argent de l'ARS engage, celui de la maison déplaît */
  let mo = null;
  const plie = (v) => (mo = v || !mo),
    lien = (a) =>
      !a || !Object.values(a)[0]
        ? ""
        : a.b
          ? `data-carte="${a.b}"`
          : a.o
            ? `data-cta="${a.o}"`
            : a.regles
              ? "data-regles"
              : `data-ecran="${a.ecr}"`;
  function moyens(E) {
    const L = E.lev?.L || [],
      O = LV.offres(E),
      non = LV.peutSigner(E),
      tot = LV.recettes(E);
    if (!mo)
      return `<button class="pan mo0" data-moy><h2>Trouver des moyens</h2><span>${L.length ? `${nb(L.length, "convention")} en cours` : non ? "Recettes de la maison" : `${nb(O.length, "projet")} de l'ARS à étudier`}${tot ? `, ${eur(tot)} par an de recettes propres` : ""}</span></button>`;
    return `<section class="pan"><button class="mo0" data-moy aria-expanded="true"><h2>Trouver des moyens</h2><span>Replier</span></button><div class="g2 gm"><div><h3>Projets de l'ARS</h3>${L.map(
      (p) => {
        const P = LV.PROJ[p.k],
          [ok, t] = LV.suivi(E, p);
        return `<div class="lv en"><strong>${P.t}</strong><b style="background:${ok ? VE : R}">${ok ? "En bonne voie" : "À redresser"}</b><p>${t} Encore ${nb(Math.max(1, Math.ceil((p.fin - E.t) / 7)), "semaine")}. Solde à recevoir : ${eur(p.m - p.ac)}. En cas d'échec, ${eur(p.ac)} à rendre.</p>${lien(P.a(E, p)) ? `<button ${lien(P.a(E, p))}>Agir</button>` : ""}</div>`;
      },
    ).join("")}${non && (O.length || E.t < 120) ? `<p><b>${non}</b></p>` : ""}${O.map((p) => {
      const P = LV.PROJ[p.k];
      return `<div class="lv"><strong>${P.t}</strong><em>${eur(p.m)}</em><p>${P.x(p)}</p><button data-lev="${p.k}" ${non ? "disabled" : ""}>Signer, et recevoir ${eur(Math.round(p.m * 0.6))}</button></div>`;
    }).join(
      "",
    )}${!O.length && !L.length && E.t >= 120 ? "<p>Aucun projet ne correspond à votre situation pour l'instant.</p>" : ""}</div>
 <div><h3>Recettes de la maison</h3>${Object.entries(LV.REC)
   .filter(([, z]) => !z.si || z.si(E))
   .map(([k, z]) => {
     const n = LV.niv(E, k);
     return `<div class="lv"><strong>${z.t}</strong><em>${n ? `${eur(LV.produit(E, k))} par an` : ""}</em>${choix(
       "rec",
       z.n.map((t, i) => [`${k}:${i}`, t]),
       `${k}:${n}`,
     )}<p>${z.x[n]}</p></div>`;
   })
   .join(
     "",
   )}<div class="lv"><strong>Collecte auprès des habitants</strong><em>${E.lev?.colF ? "" : `environ ${eur(LV.attendu(E))}`}</em><p>${E.lev?.colF ? `Résultat dans ${nb(Math.ceil((E.lev.colF - E.t) / 7), "semaine")}.` : `Une fois par an. ${eur(LV.PRIXCOL)} de frais. Le montant suit la confiance des habitants.`}</p>${E.lev?.colF ? "" : `<button data-col ${LV.peutCol(E) && E.argent >= LV.PRIXCOL ? "" : "disabled"}>Lancer la collecte</button>`}</div><div class="lv"><strong>Céder un terrain</strong><em>${TE.liste(E).length ? `${nb(TE.liste(E).length, "parcelle")} sur ${TE.MAXT}` : "vente ou bail"}</em><p>${TE.peut(E) || "Votre décision, après avis du conseil de surveillance. L'argent arrive une seule fois. Le terrain ne revient pas, et l'ARS ne compte pas cette recette dans vos objectifs."}</p><button data-ter ${TE.peut(E) ? "disabled" : ""}>Choisir la parcelle sur la carte</button></div></div></div></section>`;
  }
  /* les trois objectifs de l'année : où l'on en est, et quoi faire */
  function contrat(E) {
    const C = E.ct;
    if (!C || C.an != M.annee(E)) return "";
    const tot = E.t % AN < 28;
    return `<section class="pan"><h2>Vos objectifs avec l'ARS</h2><div class="cts">${C.L.map((o) => {
      const O = CT.OBJ[o.k],
        v = CT.mesure(E, o.k),
        ok = CT.tenu(o, v);
      return `<div><h3>${O.t}</h3><p class="ctv"><b style="background:${tot ? "#8d8b85" : ok ? VE : R}">${tot ? "Mesuré dès février" : O.f(v)}</b><span>visé : ${O.f(o.but)}<br>l'an dernier : ${O.f(o.av)}</span></p>${
        CT.conseils(E, o.k)
          .map((c) => conseil(c, 1))
          .join("") || "<p>Rien d'urgent à corriger ici.</p>"
      }</div>`;
    }).join("")}</div></section>`;
  }
  /* du résultat à la caisse : pourquoi une année excédentaire peut vider la caisse */
  function versCaisse(E) {
    const P = M.passage(E),
      an = M.annee(E),
      fin = an * AN,
      D = M.dus(E),
      J = [...(E.jn || [])].reverse().slice(0, 8),
      cp = E.dette.reduce((s, d) => {
        let r = d.reste,
          c = 0;
        for (let i = E.t % AN; i < AN; i++) {
          const k = Math.min(r, d.an / AN - (r * 0.035) / AN);
          c += k;
          r -= k;
        }
        return s + c;
      }, 0),
      fc = M.caisseLe(E, fin),
      l = (t, v, c = "") =>
        `<tr class="${c}"><td>${t}</td><td class="${v < 0 ? "m" : ""}">${eur(v, c ? 0 : 1)}</td></tr>`;
    return `<section class="pan"><h2>Du résultat à la caisse</h2><p>Un chantier sort de la caisse en deux versements. Le résultat, lui, n'en compte chaque année qu'une petite part : l'amortissement. L'hôpital peut donc être en excédent avec une caisse vide.</p><div class="g2 ff"><div><h3>Depuis le 1er janvier</h3><table class="tt vc"><tbody>${l("Caisse au 1er janvier", P.ini, "ti")}${l("Résultat à ce jour", P.res)}${l("Amortissements, comptés mais non payés", P.am)}${P.emp > 0.5 ? l("Emprunts reçus", P.emp) : ""}${P.cap < -0.5 ? l("Emprunts remboursés, hors intérêts", P.cap) : ""}${l(P.inv > 0 ? "Aides et ventes, moins les chantiers et les terrains" : "Chantiers, terrains et matériel", P.inv)}${l("Caisse aujourd'hui", P.fin, "to")}</tbody></table></div>
 <div><h3>À venir d'ici le 31 décembre</h3><table class="tt vc"><tbody>${D.map((d) => `<tr><td>${M.dateDe(E, d.t)}. ${SERV[d.b.k].nom}, second versement</td><td class="m">${eur(-d.m)}</td></tr>`).join("") || "<tr><td>Aucun versement de chantier</td><td></td></tr>"}${cp > 0.5 ? `<tr><td>Emprunts à rembourser, hors intérêts</td><td class="m">${eur(-cp)}</td></tr>` : ""}${fc == null ? "" : l("Caisse prévue au 31 décembre, sans nouveau chantier", fc, "to")}</tbody></table></div></div>
 <h3>Les derniers mouvements</h3>${J.length ? `<table class="tt vc"><tbody>${J.map((z) => `<tr><td>${M.dateDe(E, z.t)}. ${z.x}</td><td class="${z.m < 0 ? "m" : ""}">${eur(z.m, 1)}</td></tr>`).join("")}</tbody></table>` : "<p>Aucun mouvement hors du courant.</p>"}</section>`;
  }
  /* les recettes de chaque semaine, et ce qui s'est dégradé quand elles baissent */
  function semaines(E) {
    const L = E.rc || [];
    if (L.length < 4) return "";
    const m = Math.max(...L.map((z) => z.r), 1),
      b = RC.baisse(E),
      C = RC.causes(E);
    return `<section class="pan"><h2>Recettes, semaine par semaine</h2><div class="rcb" role="img" aria-label="Recettes des ${L.length} dernières semaines, de ${eur(L[0].r)} à ${eur(L.at(-1).r)}">${L.map((z, i) => `<i style="height:${((z.r / m) * 100).toFixed(1)}%;background:${b && i >= L.length - 3 ? R : CR[0]}" title="${eur(z.r)}"></i>`).join("")}</div>${b ? `<p><b>${Math.round(b * 100)} % de moins sur les trois dernières semaines.</b></p>` : `<p>${eur(L.at(-1).r)} la semaine dernière.</p>`}${b && C.length ? `<h3>Ce qui a changé en même temps</h3><table class="tt"><thead><tr><th></th><th>Avant</th><th>Maintenant</th></tr></thead><tbody>${C.map((c) => `<tr><td>${c.t}</td><td>${c.a}</td><td class="m">${c.b}</td></tr>`).join("")}</tbody></table>` : ""}</section>`;
  }
  function budget(E) {
    const A = E.an,
      F = M.finAnnee(E),
      P = E.passe.at(-1),
      e = E.eprd && E.eprd.an == M.annee(E) ? E.eprd : null,
      b = e?.base,
      pv = {
        rec: b && b.rec * (1 + e.act / 100),
        dot: b?.dot,
        pers: b && b.pers * (1 + e.pers / 100),
        med: b && b.dep * (1 + e.dep / 100),
        am: b?.am,
        fin: b?.fin,
      },
      R0 = M.resultat(E),
      cap = M.capEmprunt(E),
      S = E.bats
        .filter((z) => SERV[z.k].g == "soin" && z.ok)
        .map((z) => ({ b: z, c: M.comptesDe(E, z) }))
        .sort((x, y) => y.c[tri] - x.c[tri]),
      mx = Math.max(300, ...S.map((z) => Math.abs(z.c[tri])));
    const N = comptesTitres(A),
      Z =
        F &&
        comptesTitres({
          ...F,
          exP: A.exP,
          exM: A.exM,
          ces: A.ces,
          prop: (A.prop || 0) + (LV.recettes(E) * (AN - (E.t % AN))) / AN,
        }),
      X = P && comptesTitres(P),
      /* la prévision transmise à l'ARS regroupe les titres 2 et 3 : partagés comme l'an dernier */
      pm = P ? P.med / Math.max(1, P.med + P.ch) : 0.5,
      Vp = e && {
        r: [pv.rec * (1 - PAT2) + pv.dot - LV.recettes(E), pv.rec * PAT2, LV.recettes(E)],
        d: [pv.pers, pv.med * pm, pv.med * (1 - pm), pv.am + pv.fin],
      },
      B = Z || N,
      tr = som(B.r),
      td = som(B.d),
      gd = Math.max(tr, td, 1),
      sol = tr - td,
      bande = (T, C, t, n) =>
        `<div class="bq"><span>${n}</span><b>${eur(t)}</b><i class="bl">${T.map((z, i) => `<i style="width:${((tot(z) / gd) * 100).toFixed(2)}%;background:${C[i]}" title="${z[1]} : ${eur(tot(z))}"></i>`).join("")}</i></div>`,
      table = (c, C, n) => {
        const S = som(B[c]);
        return `<section class="pan co" style="--co:${C[0]}"><h2>${n}</h2><table class="tt"><thead><tr><th></th><th>Part</th><th>À ce jour</th><th>Fin d'année</th><th>${e ? "Prévision transmise" : "L'an dernier"}</th></tr></thead><tbody>${N[c].map((t, i) => `<tr class="ti"><td><i style="background:${C[i]}"></i>Titre ${t[0]}. ${t[1]}</td><td>${Math.round((tot(B[c][i]) / Math.max(1, S)) * 100)} %</td><td>${eur(tot(t))}</td><td>${Z ? eur(tot(Z[c][i])) : ""}</td><td>${Vp ? eur(Vp[c][i]) : X ? eur(tot(X[c][i])) : ""}</td></tr>${t[2].length > 1 ? t[2].map((l, k) => (l[2] && !l[1] && !X?.[c][i][2][k]?.[1] ? "" : `<tr class="li"><td>${l[0]}</td><td></td><td>${eur(l[1])}</td><td>${Z ? eur(Z[c][i][2][k][1]) : ""}</td><td>${!Vp && X ? eur(X[c][i][2][k][1]) : ""}</td></tr>`)).join("") : ""}`).join("")}<tr class="to"><td>Total</td><td></td><td>${eur(som(N[c]))}</td><td>${Z ? eur(som(Z[c])) : ""}</td><td>${Vp ? eur(Vp[c].reduce((a, b) => a + b, 0)) : X ? eur(som(X[c])) : ""}</td></tr></tbody></table>${
          c == "d"
            ? "<p>Moyenne des hôpitaux publics en 2024 : 61 % pour le titre 1, 22 % pour le titre 2, 10 % pour le titre 3, 7 % pour le titre 4 (DREES).</p>"
            : !A.rec
              ? ""
              : `<h4>Les services qui rapportent le plus cette année</h4>${E.bats
                  .filter((z) => z.c.rec > 0)
                  .sort((x, y) => y.c.rec - x.c.rec)
                  .slice(0, 4)
                  .map(
                    (z, _, L) =>
                      `<button class="rs" data-carte="${z.id}"><span>${SERV[z.k].nom}</span><i class="jg"><i style="width:${((z.c.rec / L[0].c.rec) * 100).toFixed(1)}%;background:${C[0]}"></i></i><b>${eur(z.c.rec)}</b></button>`,
                  )
                  .join("")}`
        }</section>`;
      };
    return `${CX.bandeau(E)}${contrat(E)}${moyens(E)}<section class="pan bal"><div><h2>L'année ${M.annee(E)}${Z ? ", à ce rythme" : ""}</h2>${bande(B.r, CR, tr, "Recettes")}${bande(B.d, CD, td, "Dépenses")}</div><div class="solde" style="background:${sol < 0 ? R : VE}"><span>${sol < 0 ? "Déficit prévu" : "Excédent prévu"}</span><b>${eur(Math.abs(sol))}</b><span>${eur(R0, 1)} à ce jour</span></div></section>${semaines(E)}
 ${versCaisse(E)}<div class="g2 ff">${table("r", CR, "Recettes")}${table("d", CD, "Dépenses")}</div>
 <div class="g2"><div><section class="pan"><h2>La caisse : ${eur(E.argent)}</h2>${courbe(E)}<div class="g4"><div><b>${eur(M.reste(E))}</b>à verser aux chantiers</div><div><b>${eur(E.dette.reduce((s, d) => s + d.reste, 0))}</b>de dette</div><div><b>${eur(E.dette.reduce((s, d) => s + d.an, 0))}</b>remboursés par an</div><div><b>${eur(cap)}</b>d'emprunt possible</div></div><div class="sg em">${[1000, 2000, 5000].map((m) => `<button data-e="${m}" ${m > cap ? "disabled" : ""}>Emprunter ${eur(m)}</button>`).join("")}</div></section><section class="pan"><h2>Les services</h2>${choix(
   "tri",
   [
     ["complet", "Coût complet"],
     ["marge", "Marge"],
     ["rec", "Recettes"],
   ],
   tri,
 )}<div class="sv">${S.map(({ b: z, c }) => {
   const v = c[tri];
   return `<button data-carte="${z.id}"><span>${SERV[z.k].nom}</span><i class="jd"><i style="${v < 0 ? `right:50%` : `left:50%`};width:${((Math.abs(v) / mx) * 50).toFixed(1)}%;background:${v < 0 ? R : VE}"></i></i><b>${eur(v, 1)}</b></button>`;
 }).join("")}</div>${
   tri == "complet"
     ? `<h4>Partager les frais communs selon</h4>${choix(
         "cle",
         [
           ["rec", "les recettes"],
           ["surf", "la surface"],
           ["eff", "les effectifs"],
         ],
         E.cle || "rec",
       )}<p>Le résultat de l'hôpital ne change pas : seule la répartition change.</p>`
     : ""
 }</section></div>
 <div>${corrige(E)}<section class="pan"><h2>Vos enveloppes</h2>${Object.entries(Q.ENV)
   .map(
     ([k, v]) =>
       `<label class="cur"><span>${v.t}</span><b>${Q.env(E, k)} %, ${eur(Q.envAn(E, k))}</b><input type="range" data-env="${k}" min="50" max="150" step="10" value="${Q.env(E, k)}"></label><p>${v.x}</p>`,
   )
   .join("")}</section>
 </div></div>`;
  }

  /* ---------- les équipes */
  function equipes(E) {
    const T = E.bats.filter((b) => b.ok && SERV[b.k].S),
      S = T.reduce((s, b) => s + b.s, 0),
      C = T.reduce((s, b) => s + M.cible(b, "S"), 0),
      Md = T.reduce((s, b) => s + b.m, 0),
      Cm = T.reduce((s, b) => s + M.cible(b, "M"), 0),
      ab = T.reduce((s, b) => s + (b.ab || 0.07) * b.s, 0) / Math.max(1, S),
      cyc = E.cyc || "j";
    return `<div class="g4 hd"><div><b>${S} / ${C}</b>soignants</div><div><b>${Md} / ${Cm}</b>médecins</div><div><b>${pc(ab, 1)}</b>d'absents</div><div><b>${Math.round(E.fm || 30)} %</b>de fatigue moyenne</div><div><b>${E.an.entS}</b>arrivées cette année</div><div><b>${E.an.parS}</b>départs cette année</div><div><b>${Math.round(Q.comp(E))}</b>de compétence sur 100</div></div>${CA.ecran(E, portrait)}${PL.ecran(E, portrait)}
 <div class="g2 ge"><section class="pan"><h2>Service par service</h2><table class="tt eq"><thead><tr><th></th><th>Soignants</th><th>Médecins</th><th>Absents</th><th>Fatigue</th><th></th></tr></thead><tbody>${T.map(
   (b) => {
     const s = M.cible(b, "S"),
       m = M.cible(b, "M"),
       v = M.versQui(E, b);
     return `<tr><td><button class="ln" data-carte="${b.id}">${SERV[b.k].nom}</button></td><td class="${b.s < s ? "m" : ""}">${b.s}${b.is ? ` + ${b.is}` : ""} / ${s}</td><td class="${b.m < m ? "m" : ""}">${m ? `${b.m}${b.im ? ` + ${b.im}` : ""} / ${m}` : ""}</td><td class="${(b.ab || 0) > 0.11 ? "m" : ""}">${pc(b.ab || 0.07)}</td><td>${barre(b.fat, etat(b.fat, 50, 68), 100)}</td><td class="ac">${b.s < s || b.m < m || b.prio ? `<button data-eq="prio:${b.id}" aria-pressed="${!!b.prio}">Recruter d'abord</button>` : ""}${b.s < s || b.m < m || b.int ? `<button data-eq="int:${b.id}" aria-pressed="${!!b.int}">Intérim</button>` : ""}${v && b.s >= s ? `<button data-eq="prete:${b.id}" title="Trois soignants ${SERV[v.k].de}">Prêter 3</button>` : ""}</td></tr>`;
   },
 ).join(
   "",
 )}</tbody></table>${E.volantS > 0 ? `<p>${nb(E.volantS, "agent")} sans poste ${E.volantS > 1 ? "attendent" : "attend"} une affectation.</p>` : ""}</section>
 <div><section class="pan"><h2>Le temps de travail</h2>${Object.entries(Q.CYCLES)
   .map(
     ([k, c]) =>
       `<div class="cy ${cyc == k ? "on" : ""}"><h3>${c.t}</h3><p>${c.x}</p>${cyc == k || E.cycP ? "" : `<div class="sg"><button data-cy="${k}">Consulter, puis appliquer dans huit semaines</button><button data-cyv="${k}">Appliquer dès lundi</button></div>`}</div>`,
   )
   .join(
     "",
   )}${E.cycP ? `<p><b>${Q.CYCLES[E.cycP.k].t} : début dans ${nb(Math.ceil((E.cycP.t - E.t) / 7), "semaine")}.</b></p>` : ""}${E.cycV ? "<p><b>Un recours est en cours devant le tribunal administratif.</b></p>" : ""}</section>
 <section class="pan"><h2>Agir</h2>${Object.entries(Q.ACTES)
   .map(([k, a]) => {
     const p = Q.pret(E, k),
       o = !a.si || a.si(E);
     return `<button class="bt ch g" data-acte="${k}" ${p && o && E.argent >= a.c ? "" : "disabled"}>${a.t}<small>${p ? a.x : a.uni ? "En place." : `Possible à nouveau dans ${nb(Math.ceil((E.acte[k] + a.rep - E.t) / 7), "semaine")}.`}</small></button>`;
   })
   .join(
     "",
   )}<button class="bt ch g" data-regles>Les règles de la maison<small>${(E.regles || []).length} sur ${V.emplacements(E)} choisies.</small></button></section></div></div>`;
  }

  /* ---------- la qualité */
  function qualite(E) {
    const sc = Q.score(E),
      d = E.an.decl || 0,
      T = E.bats.filter((b) => b.ok && SERV[b.k].lits && SERV[b.k].g == "soin");
    return `<div class="g2"><div><section class="pan"><h2>Ce que les équipes ont déclaré</h2><p>Trois événements de même nature permettent une analyse. ${Q.places(E) > 1 ? "Deux analyses peuvent" : "Une seule analyse peut"} avancer à la fois.</p>${Object.entries(
      Q.TYPES,
    )
      .map(([k, t]) => {
        const n = Q.dossiers(E, k).length,
          p = E.proto?.[k] || 0,
          a = (E.ana || []).find((z) => z.k == k),
          ok = n >= Q.SEUILA && !a && p < 3 && (E.ana || []).length < Q.places(E);
        return `<div class="ei"><div><h3>${t.t}</h3><span class="pt">${Array.from({ length: Math.min(n, 12) }, () => "<i></i>").join("") || "aucun dossier"}</span><p>${p ? `${t.p}. Appliqué au niveau ${p} sur 3 : ${p * 22} % d'événements en moins.` : "Aucune règle commune pour l'instant."}</p></div><button class="bt" data-ana="${k}" ${ok ? "" : "disabled"}>${a ? `Réponse dans ${nb(Math.max(1, Math.ceil(a.fin - E.t)), "jour")}` : p > 2 ? "Acquis" : n < Q.SEUILA ? `Encore ${Q.SEUILA - n}` : "Analyser"}</button></div>`;
      })
      .join(
        "",
      )}${E.an.perdu ? `<p>${nb(E.an.perdu, "dossier")} ${E.an.perdu > 1 ? "sont restés" : "est resté"} sans suite cette année. Chaque dossier oublié décourage le suivant.</p>` : ""}</section></div>
 <div><section class="pan"><h2>Le circuit du décès</h2><p>${nb((E.morts || []).filter((m) => m.t > E.t - AN).length, "personne")} en douze mois. L'accompagnement, l'annonce, la chambre mortuaire et la relecture des dossiers se règlent ici.</p><button class="bt" data-f="deces">Ouvrir le circuit</button></section><section class="pan"><h2>Le score de l'année : ${sc} sur 100</h2>${barre(sc, etat(100 - sc, 45, 65), 100)}<p>Fin novembre, au-dessus de 35, chaque point rapporte 9 000 €. Aujourd'hui : ${eur(Math.max(0, sc - 35) * 9)}.${E.ifaq ? ` L'an ${E.ifaq.an} : ${eur(E.ifaq.v)}.` : ""} Il monte avec les règles tirées des analyses, la compétence, l'hygiène, les déclarations et les exercices. La fatigue le fait baisser.</p>${E.visite ? `<p><b>${E.visite.note}</b>, à la dernière visite.</p>` : ""}</section>
 <section class="pan"><h2>Ce que chaque service déclare</h2><table class="tt"><thead><tr><th></th><th>Déclarés</th><th>Constatés sur place</th></tr></thead><tbody>${T.map((b) => `<tr><td>${SERV[b.k].nom}</td><td class="${!b.deA && E.t % AN > 120 ? "m" : ""}">${b.deA || 0}</td><td>${b.vuT && E.t - b.vuT < 60 ? b.eiA || 0 : "?"}</td></tr>`).join("")}</tbody></table><p>${E.t % AN > 90 && d < (E.t % AN) / 40 ? "<b>Presque rien n'est déclaré. Cela n'est pas rassurant.</b> " : ""}Pour connaître le nombre réel, entrez dans un service et passez-y une matinée.</p></section>
 <section class="pan"><h2>S'exercer avant la crise</h2>${Object.entries(Q.EXOS)
   .map(([k, [t, c]]) => {
     const f = (E.exo?.[k] ?? -999) + AN,
       v = E.t < f;
     return `<button class="bt ch g" data-exo="${k}" ${v || E.argent < 45 || E.t < (E.exo0 ?? -99) + 56 ? "disabled" : ""}>${t}<small>${c}. ${v ? `Équipes prêtes encore ${nb(Math.ceil((f - E.t) / 30.4), "mois").replace("moiss", "mois")}.` : "45 000 €. Les dégâts seront réduits pendant un an."}</small></button>`;
   })
   .join(
     "",
   )}${E.t < (E.exo0 ?? -99) + 56 ? "<p>Un exercice tous les deux mois au plus.</p>" : ""}</section></div></div>`;
  }
  const VUE = { flux, budget, equipes, qualite };
  return {
    html: (E, k) => VUE[k](E),
    foc: (v) => {
      if (v !== undefined) foc = foc == v ? null : v;
      return foc;
    },
    tri: (v) => (tri = v),
    type: (v) => (typeF = v),
    plie,
  };
}
