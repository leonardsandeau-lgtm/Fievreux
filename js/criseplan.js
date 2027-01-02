/* La crise jouée sur la carte : chaque lieu montre sa charge, ce qui arrive et ce qu'il supporte ; on clique un lieu, on choisit un ordre, puis on exécute. Affichage seulement : les règles sont dans crises.js et tactique.js. */
import * as CS from "./crises.js";
import * as T from "./tactique.js";
import { INFO } from "./alerte.js";
import * as SI from "./sinistres.js";
import { carte } from "./cartecrise.js";
const h = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]),
  tx = (x, E) => (typeof x == "function" ? x(E) : x),
  lim = (x, a, b) => Math.max(a, Math.min(b, x));
/* le nom de chaque ordre, selon la crise. {v} : le lieu voisin */
const NOM = {
  part: {
    renforcer: ["Renforcer", "2 de moins à l'arrivée"],
    soulager: ["Désengorger", "2 de moins sur place"],
    orienter: ["Transférer vers : {v}", "Ce qui arrive part là-bas, moins 1"],
  },
  aff: {
    renforcer: ["Renforcer", "2 de moins à l'arrivée"],
    soulager: ["Désengorger", "2 de moins sur place"],
    orienter: ["Ouvrir une place : {v}", "Les arrivées partent là-bas, moins 1"],
  },
  front: {
    renforcer: ["Protéger", "2 de moins à l'arrivée"],
    soulager: ["Assainir", "2 de moins sur place. À zéro, le foyer s'éteint"],
    couper: ["Fermer le passage : {v}", "Rien ne passe plus par là"],
  },
  enq: {
    renforcer: ["Renforcer", "2 de moins à l'arrivée"],
    soulager: ["Désengorger", "2 de moins sur place"],
    verifier: ["Vérifier ici", "Deux vérifications au bon endroit règlent la cause"],
  },
  cher: {
    renforcer: ["Sécuriser", "2 de moins à l'arrivée"],
    soulager: ["Calmer", "2 de moins sur place"],
    couper: ["Fermer le passage : {v}", "Personne ne passe plus par là"],
    verifier: ["Fouiller ici", "Deux équipes au bon endroit terminent la recherche"],
  },
};
const DIT = CS.COMPLIC.flatMap((z) => z.c.map((x) => x[0]));
const MOT = {
  part: { renforcer: "Renforcer", soulager: "Désengorger", orienter: "Transférer" },
  aff: { renforcer: "Renforcer", soulager: "Désengorger", orienter: "Orienter" },
  front: { renforcer: "Protéger", soulager: "Assainir", couper: "Fermer" },
  enq: { renforcer: "Renforcer", soulager: "Désengorger", verifier: "Vérifier" },
  cher: { renforcer: "Sécuriser", soulager: "Calmer", couper: "Fermer", verifier: "Fouiller" },
};
const DUR = 4.2; /* secondes d'une résolution à l'écran */
export function plan(o) {
  /* o : E, w, T(taille d'une case), son, eur, finir, hote */
  let on = 0,
    sel = -1,
    moy = 0,
    an = null,
    re = null,
    svg,
    bar,
    men,
    note,
    tit,
    pts,
    LC = [];
  const w = () => o.w(),
    C = () => o.E()?.cs,
    M = () => CS.FAM[C().k].m;
  function monte() {
    if (bar) return;
    svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.id = "pcs";
    svg.setAttribute("aria-hidden", "true");
    men = document.createElement("div");
    men.className = "lcm";
    bar = document.createElement("section");
    bar.id = "pc";
    bar.setAttribute("aria-label", "Point de situation");
    note = document.createElement("div");
    note.id = "pcn";
    note.setAttribute("aria-live", "polite");
    tit = document.createElement("h2");
    tit.id = "pct";
    pts = document.createElement("div");
    pts.id = "pcp";
    document.body.append(bar, note, tit, pts);
    bar.onclick = clic;
    note.onclick = clic;
    men.onclick = clic;
  }
  const mets = (b, s) => {
    if (b && b.der !== s) {
      b.der = s;
      b.innerHTML = s;
    }
  };
  function ouvre(v) {
    const c = C();
    v = v && c && !c.fini && c.tac ? 1 : 0;
    if (v && !on) {
      monte();
      cadre();
    }
    on = v;
    sel = -1;
    if (!v) {
      an = null;
      re = null;
      INFO.ko = INFO.va = [];
    }
    document.body.classList.toggle("pc", !!on);
    if (!on && bar) {
      for (const e of LC) e.hidden = true;
      svg.remove();
      men.remove();
      LC.forEach((e) => e.remove());
    }
  }
  /* la caméra montre tous les lieux à la fois */
  function cadre() {
    const c = C(),
      P = c.S.map((s) => ou(s)),
      x = P.map((p) => p[0]),
      z = P.map((p) => p[2]),
      a = Math.min(...x),
      b = Math.max(...x),
      d = Math.min(...z),
      e = Math.max(...z),
      L = Math.max(b - a, e - d, 14);
    /* un accident au bord de l'île : reculer un peu pour le montrer */
    const r = SI.bord(c.k),
      /* un accident à l'entrée : la remonter au-dessus du panneau de texte */
      v = SI.entree(c.k) && !o.tel ? 0.3 : 0;
    w().regarde(
      (a + b) / 2 + L * (0.06 + r * 0.1),
      (d + e) / 2 + L * (0.1 + r * 0.1 + v),
      lim(o.tel ? 24 / L : 34 / L, 0.45, 2.1) * (1 - r * 0.16),
    );
  }
  const ou = (s) => {
    const p = s.b ? w().pos(s.b) : null,
      q = p || CS.centre(o.E(), s).map((v) => v * o.T);
    return [q[0], p ? w().haut(s.b) + 0.9 : 1.2, q[1]];
  };
  const fin = () => {
    const c = C();
    if (c?.fini) {
      ouvre(0);
      o.finir();
    }
  };
  function execute() {
    const c = C();
    moy = 0;
    if (an || !c) return;
    const r = CS.joue(o.E());
    if (!r) return;
    const H = c.hi.at(-1);
    an = { t: 0, h: H, x: dits(c, H) };
    sel = -1;
    o.son("pose");
  }
  /* la phrase du dégât, pour chaque lieu qui a cédé */
  const dits = (c, H) => {
    const x = {};
    for (const i of H.ced) {
      const l = c.lg.find((z) => z[2].startsWith(c.S[i].n + " : "));
      x[i] = l ? l[2].slice(c.S[i].n.length + 3) : "cède";
    }
    return x;
  };
  function rejoue() {
    const c = C();
    if (!c?.hi?.length) return;
    monte();
    on = 1;
    document.body.classList.add("pc");
    re = 0;
    cadre();
    an = { t: 0, h: c.hi[0], x: {} };
  }
  function clic(e) {
    const b = e.target.closest("button"),
      E = o.E(),
      c = C();
    e.stopPropagation();
    if (!b || !c) return;
    const d = b.dataset;
    if (an && re == null && !d.px) return;
    if (d.px == "m") moy = moy ? 0 : 1;
    else if (d.px == "x") execute();
    else if (d.px == "r") {
      if (re != null) {
        re = null;
        an = null;
        ouvre(0);
        return o.finir();
      }
      ouvre(0);
    } else if (d.an) {
      CS.annule(E, +d.an);
      o.son("clic");
    } else if (d.al) o.son(CS.alerte(E, +d.al) ? "etape" : "refus");
    else if (d.me) o.son(CS.prend(E, d.me) ? "etape" : "refus");
    else if (d.co) {
      CS.tranche(E, +d.co);
      o.son("etape");
      if (c.fini) fin();
    } else if (d.du)
      o.son((d.du == "sec" ? CS.secours(E) : d.du == "env" ? CS.prete(E) : CS.devie(E)) ? "etape" : "refus");
    else if (d.or) {
      const [a, v] = d.or.split(":");
      o.son(CS.ordonne(E, { p: sel, a, ...(v ? { v: +v } : {}) }) ? "pose" : "refus");
      sel = -1;
    } else if (d.li != null) {
      sel = sel == +d.li ? -1 : +d.li;
      o.son("clic");
    }
    peint();
  }
  /* un lieu : des cases, une par unité supportée. Bleu : déjà là. Orange : ce qui arrive. Au-delà : il cède. Au-dessus : la menace annoncée, puis les ordres */
  function lieu(c, i, P, H, ph) {
    const s = c.S[i],
      cap = s.cap,
      off = H ? H.S[i][1] : s.off,
      OR = H ? H.O : CS.ordres(c),
      J = !H;
    if (off) return [`<button data-li="${i}"><b>${h(s.n)}</b><em>fermé</em></button>`, "of"];
    const q0 = H ? H.S[i][0] : s.q,
      so = OR.filter((z) => z.a == "soulager" && z.p == i).length,
      A = (H ? H.A : c.A).filter((z) => z[0] == i).reduce((t, z) => t + z[1], 0);
    let b = Math.max(0, q0 - 2 * (ph === 0 ? 0 : so)),
      f = ph === 0 ? 0 : P.f[i],
      ced = P.ced.includes(i);
    if (ph != null && ph < 2) ced = 0;
    if (ph === 2 && ced) {
      b = cap;
      f = Math.max(1, f);
    }
    const tot = b + f + (ced && b + f <= cap ? 1 : 0);
    let k = "";
    for (let j = 0; j < Math.max(cap, Math.min(tot, cap + 4)); j++)
      k += `<i class="${j < b ? "q" : j < tot ? "a" : ""}${j >= cap ? " x" : ""}"></i>`;
    const foyer = M() == "front" && (H ? H.feu : c.feu).includes(i),
      vu = H ? H.S[i][2] : s.vu,
      lb = H ? 0 : c.eq.filter((e) => e.p == i && !e.o && !(e.ab > c.t)).length,
      tr = M() == "cher" && !H && c.tem == i;
    const t =
      ph === 2 && ced
        ? an.x[i] || "a cédé"
        : ced
          ? "va céder"
          : vu == 2 && M() == "enq"
            ? "la cause est ici"
            : vu == 1 && M() == "enq"
              ? "écarté"
              : tr
                ? c.preuve
                  ? "encore ici"
                  : "aperçu ici"
                : foyer
                  ? "foyer"
                  : "";
    const ord = J
      ? c.eq
          .filter((e) => e.o?.p == i)
          .map(
            (e) =>
              `<button class="ord ${e.o.a}" data-an="${e.i}" aria-label="Annuler : ${NOM[M()][e.o.a][0].replace("{v}", h(c.S[e.o.v ?? 0].n))}">${MOT[M()][e.o.a]}</button>`,
          )
          .join("")
      : OR.filter((z) => z.p == i)
          .map((z) => `<span class="ord ${z.a}">${MOT[M()][z.a]}</span>`)
          .join("");
    return [
      `<div class="lh">${A && !(ph > 1) ? `<span class="men" aria-label="${A} vont arriver">+${A}</span>` : ""}${ord}</div><button data-li="${i}"><b>${h(s.n)}</b><span class="ce">${k}</span>${t ? `<em>${h(t)}</em>` : ""}</button>${lb ? `<u aria-label="${lb} équipe${lb > 1 ? "s" : ""} sans ordre">${"<i></i>".repeat(lb)}</u>` : ""}`,
      (ced ? "ko " : foyer ? "fo " : tr || vu == 2 ? "tr " : vu == 1 && M() == "enq" ? "vu " : "") +
        (ph === 2 && ced ? "pan " : "") +
        (i == sel ? "se" : ""),
    ];
  }
  function peint() {
    const c = C(),
      E = o.E();
    if (!on || !c) return;
    const m = M(),
      H = an?.h,
      J = re != null;
    const P = H ? { f: fOf(c, H), ced: H.ced } : CS.apercu(c),
      ph = H ? (an.t < 1 ? 0 : an.t < 2.3 ? 1 : 2) : null;
    INFO.ko = ph === 2 ? H.ced : [];
    INFO.va = H ? [] : P.ced;
    c.S.forEach((s, i) => {
      let e = LC[i];
      if (!e) {
        e = LC[i] = document.createElement("div");
        e.onclick = clic;
      }
      if (!e.parentNode) o.hote().append(e);
      const [x, k] = lieu(c, i, P, H, ph);
      e.hidden = false;
      const kl = "lcr " + k;
      if (e.className != kl) e.className = kl;
      mets(e, x);
    });
    for (let i = c.S.length; i < LC.length; i++) LC[i].hidden = true;
    /* les ordres possibles sur le lieu choisi */
    if (sel >= 0 && !an && !c.S[sel].off) {
      if (!men.parentNode) o.hote().append(men);
      men.hidden = false;
      mets(
        men,
        CS.equipePour(c, sel)
          ? ((L, bt) => {
              const u = L.filter((z) => z.v == null),
                g = L.filter((z) => z.v != null);
              return (
                u.map((z) => bt(z)).join("") +
                (g.length
                  ? `<div class="vvx ${g[0].a}"><strong>${NOM[m][g[0].a][0].split(" : ")[0]}</strong><span>${NOM[m][g[0].a][1]}</span>${g.map((z) => bt(z, 1)).join("")}</div>`
                  : "")
              );
            })(CS.possibles(c, sel), (z, co) => {
              const N = NOM[m][z.a],
                n = P.ced.length - CS.apercu(c, z).ced.length;
              return `<button class="${z.a}" data-or="${z.a}${z.v != null ? ":" + z.v : ""}"><strong>${co ? h(c.S[z.v].n) : N[0]}</strong>${n > 0 ? `<b>${n > 1 ? `Évite ${n} lieux perdus` : "Évite un lieu perdu"}</b>` : n < 0 ? '<b class="m">Un lieu de plus cédera</b>' : co ? "" : `<span>${N[1]}</span>`}</button>`;
            })
          : `<p>${CS.libres(c) ? "Vos équipes libres sont trop loin. Une équipe agit sur place ou dans un lieu relié." : "Toutes vos équipes ont un ordre. Cliquez un ordre pour l'annuler."}</p>`,
      );
    } else men.hidden = true;
    /* en haut, la crise et ses points. En bas, l'alerte, la prévision, l'exécution */
    const d = c.duo && E.duo?.cs,
      tp = H ? H.t : c.t,
      nl = CS.libres(c),
      n = P.ced.length;
    mets(tit, h(CS.titre(E)));
    mets(
      pts,
      `<div role="img" aria-label="Point ${tp + 1} sur ${c.T}">${Array.from({ length: c.T }, (_, i) => `<i class="${i < tp ? "f" : i == tp ? "n" : ""}${c.hi[i]?.ced.length && (!J || i <= re) && !(H && !J && i == tp) ? " k" : ""}">${i + 1}</i>`).join("")}</div>${E.duo && !c.fini && c.att > CS.ATTENTE * 0.3 ? `<p>Sans ordre, les cadres décident dans ${Math.max(1, Math.ceil(CS.reste(c)))} jours</p>` : ""}`,
    );
    const mo = ["prop", "aide"].map((k) => [k, CS.mesure(E, k)]).filter(([, z]) => z?.t && (!z.si || z.si(E)));
    mets(
      bar,
      J
        ? `<div class="pvn"><strong>${n ? `${n} lieu${n > 1 ? "x ont" : " a"} cédé` : "Aucun lieu n'a cédé"}</strong></div><button data-px="r" class="ex">Revenir au bilan</button>`
        : `<div class="al" role="group" aria-label="Niveau d'alerte">${CS.ALERTE.map((a, i) => `<button data-al="${i}" aria-pressed="${c.niv == i}" ${i <= c.niv || an ? "disabled" : ""}><strong>${a.t}</strong><em>${["Vos équipes", "1 équipe, 30 000 €", "2 équipes, 90 000 €, opérations reportées"][i]}</em></button>`).join("")}</div>
<button class="mxb" data-px="m" aria-expanded="${!!moy}"><strong>Autres moyens</strong></button>${moy && !an ? `<div class="mx">${mo.map(([k, z]) => `<button data-me="${k}" ${c.me[k] != null || (z.c || 0) > E.argent || an ? "disabled" : ""}><strong>${h(z.t)}</strong><em>${c.me[k] != null ? "Fait" : h(z.e)}</em></button>`).join("")}${d ? `<button data-du="sec" ${d.s ? "" : "disabled"}><strong>Appeler les secours</strong><em>${d.s ? `${d.s} équipe${d.s > 1 ? "s" : ""} pour tous` : "Plus aucune"}</em></button><button data-du="env" ${d.env ? "disabled" : ""}><strong>Prêter une équipe</strong><em>${d.env ? "C'est fait" : `À ${h(E.duo.lui)}`}</em></button><button data-du="dev" ${d.dev < 2 ? "" : "disabled"}><strong>Renvoyer un convoi</strong><em>Vers ${h(E.duo.lui)}, le SAMU le note</em></button>` : ""}</div>` : ""}
<div class="pvn${n ? " m" : ""}" aria-live="polite"><strong>${H ? (ph < 2 ? "Les équipes agissent" : n ? `${n} lieu${n > 1 ? "x ont" : " a"} cédé` : "Tout a tenu") : n ? `${n} lieu${n > 1 ? "x vont" : " va"} céder` : "Aucun lieu ne cède"}</strong>${!H && nl ? `<span>${nl} équipe${nl > 1 ? "s" : ""} sans ordre</span>` : ""}</div><button data-px="x" class="ex" ${an || c.co ? "disabled" : ""}>Exécuter</button>`,
    );
    const X = CS.choixEn(c),
      L =
        !c.t && !H
          ? [c.lg.at(-1)]
          : c.lg
              .filter(
                (z) =>
                  !/^(Renfort|Désengorgement|Transferts|Passage fermé|Vérification|Fouille|Aucun ordre|Sans consigne)/.test(
                    z[2],
                  ),
              )
              .filter((z) => !DIT.some((t) => z[2].startsWith(t + ". ")) && (m == "enq" || m == "cher" || z[0] >= c.h))
              .slice(0, m == "enq" || m == "cher" ? 3 : 1);
    mets(
      note,
      J || (o.tel && !X && (sel >= 0 || CS.ordres(c).length))
        ? ""
        : X && !an
          ? `<div class="cho"><p>${h(tx(X.t, E))}</p>${X.c.map(([t, e], i) => `<button data-co="${i}"><strong>${h(t)}</strong><em>${h(e)}</em></button>`).join("")}</div>`
          : `${!c.t && !CS.ordres(c).length && !an ? `<p class="ai">${o.tel ? "Touchez" : "Cliquez"} un lieu menacé, puis choisissez un ordre. Un lieu dont les cases débordent cède, et pèse sur les lieux reliés.</p>` : ""}${L.map((z) => `<p>${h(z[2])}</p>`).join("")}<button data-px="r" class="red">Voir l'hôpital</button>`,
    );
  }
  const fOf = (c, H) => {
    const k = {
      S: H.S.map(([q, off, vu], i) => ({ ...c.S[i], q, off, vu })),
      vo: c.vo,
      A: H.A,
      coupe: H.coupe,
      feu: H.feu,
      preuve: 0,
      ca: c.ca,
      ou: H.ou,
    };
    return T.resout(k, M(), H.O).f;
  };
  let tp = 0;
  function image(dt) {
    const c = C();
    if (!on) return;
    if (!c || (c.fini && !an && re == null)) return c ? fin() : ouvre(0);
    if (an) {
      const a = an.t;
      an.t += dt * (re != null ? 2 : 1);
      if (a < 2.3 && an.t >= 2.3 && an.h.ced.length) o.son("refus");
      if (a < 1 && an.t >= 1) o.son("clic");
      if (an.t >= (an.h.ced.length ? DUR + 0.6 : re != null ? 3 : 2.9)) {
        an = null;
        if (re != null) {
          re++;
          if (re < c.hi.length) an = { t: 0, h: c.hi[re], x: {} };
          else {
            re = null;
            ouvre(0);
            return o.finir();
          }
        } else if (c.fini) return fin();
      }
    }
    tp += dt;
    if (tp > 0.12 || !LC[0]?.parentNode) {
      tp = 0;
      peint();
      if (!on) return;
    }
    /* places à l'écran : les étiquettes se repoussent au lieu de se cacher */
    const W = w(),
      B = bar.offsetHeight,
      Q = c.S.map((s, i) => {
        const p = ou(s),
          [x, y] = W.ecran(...p),
          [gx, gy] = W.ecran(p[0], 0.3, p[2]);
        return { x, y, gx, gy, l: (LC[i]?.offsetWidth || 150) / 2, t: LC[i]?.offsetHeight || 74 };
      });
    const borne = (q) => {
      q.x = lim(q.x, q.l + 8, innerWidth - q.l - 8);
      if (o.tel) {
        q.y = lim(
          q.y,
          q.t / 2 + pts.offsetTop + pts.offsetHeight + 10,
          innerHeight -
            B -
            (sel >= 0 && Q[sel] == q && !men.hidden ? men.offsetHeight : note.offsetHeight) -
            q.t / 2 -
            10,
        );
        return;
      }
      const g =
          q.x - q.l < tit.offsetWidth + 8
            ? tit.offsetHeight
            : q.x + q.l > innerWidth - pts.offsetWidth - 8
              ? pts.offsetHeight
              : 0,
        d = q.x - q.l < note.offsetWidth + 8 ? note.offsetHeight : 0;
      q.y = lim(q.y, q.t / 2 + 72 + g, innerHeight - B - d - q.t / 2 - 10);
    };
    for (let k = 0; k < 12; k++) {
      Q.forEach(borne);
      for (let i = 0; i < Q.length; i++)
        for (let j = 0; j < i; j++) {
          const a = Q[i],
            b = Q[j],
            dx = a.l + b.l + 10 - Math.abs(a.x - b.x),
            dy = (a.t + b.t) / 2 + 10 - Math.abs(a.y - b.y);
          if (dx > 0 && dy > 0) {
            if (dy < dx) {
              const s = ((a.y >= b.y ? 1 : -1) * dy) / 2;
              a.y += s;
              b.y -= s;
            } else {
              const s = ((a.x >= b.x ? 1 : -1) * dx) / 2;
              a.x += s;
              b.x -= s;
            }
          }
        }
    }
    Q.forEach(borne);
    Q.forEach((q, i) => {
      if (LC[i]) LC[i].style.transform = `translate(${q.x.toFixed(0)}px,${q.y.toFixed(0)}px) translate(-50%,-50%)`;
    });
    if (sel >= 0 && !men.hidden) {
      const q = Q[sel],
        mw = men.offsetWidth,
        mh = men.offsetHeight,
        dr = q.x + q.l + 12 + mw < innerWidth - 8;
      men.style.transform = `translate(${(dr ? q.x + q.l + 12 : Math.max(8, q.x - q.l - 12 - mw)).toFixed(0)}px,${lim(q.y - mh / 2, 74, Math.max(74, innerHeight - B - mh - 12)).toFixed(0)}px)`;
    }
    traits(c, Q);
  }
  /* les liaisons : qui est voisin de qui, d'où vient la menace, où part ce que l'on oriente */
  function traits(c, Q) {
    if (!svg.parentNode) o.hote().prepend(svg);
    const H = an?.h,
      cp = H ? H.coupe : c.coupe,
      OR = H ? H.O : CS.ordres(c),
      A = H ? H.A : c.A,
      t = (performance.now() / 40) % 24;
    let s = "";
    const L = (a, b, k, f) => {
      const p = Q[a],
        q = Q[b];
      s += `<path class="${k}" d="M${p.x.toFixed(0)} ${p.y.toFixed(0)}L${q.x.toFixed(0)} ${q.y.toFixed(0)}" ${f ? `stroke-dashoffset="${(-t).toFixed(1)}"` : ""}/>`;
    };
    c.vo.forEach((V, i) =>
      V.forEach((j) => {
        if (j < i || c.S[i].off || c.S[j].off) return;
        const k = T.lien(i, j);
        if (cp.includes(k) || OR.some((z) => z.a == "couper" && T.lien(z.p, z.v) == k)) {
          const p = Q[i],
            q = Q[j],
            x = (p.x + q.x) / 2,
            y = (p.y + q.y) / 2;
          L(i, j, "fm");
          s += `<path class="cx" d="M${x - 11} ${y - 11}l22 22M${x + 11} ${y - 11}l-22 22"/>`;
        } else L(i, j, sel == i || sel == j ? "vo se" : "vo");
      }),
    );
    for (const [i, , d] of A)
      if (
        d != null &&
        !cp.includes(T.lien(i, d)) &&
        !OR.some((z) => z.a == "couper" && T.lien(z.p, z.v) == T.lien(i, d))
      )
        L(d, i, "me", 1);
    for (const z of OR) if (z.a == "orienter") L(z.p, z.v, "or", 1);
    if (svg.der !== s) {
      svg.der = s;
      svg.innerHTML = s;
    }
  }
  const anc = {
    ouvre,
    image,
    rejoue,
    on: () => on,
    anime: () => !!an,
    touche(id) {
      const c = C();
      if (!on || an) return on;
      const i = c.S.findIndex((s) => s.b && s.b == id);
      sel = i == sel ? -1 : i;
      peint();
      return 1;
    },
    peint,
    execute,
    choisit: (i) => {
      sel = i;
      peint();
    },
  };
  /* les crises sur les cases ont leur propre écran ; les autres gardent celui-ci */
  const K = carte(o),
    q = () => (K.on() || C()?.pl ? K : anc);
  return {
    ouvre: (v) => q().ouvre(v),
    image: (dt) => q().image(dt),
    rejoue: () => anc.rejoue(),
    on: () => K.on() || on,
    carte: () => K.on(),
    anime: () => q().anime(),
    touche: (id, c) => q().touche(id, c),
    bouge: (c) => K.bouge(c),
    peint: () => q().peint(),
    execute: () => q().execute(),
    choisit: (i) => anc.choisit(i),
  };
}
