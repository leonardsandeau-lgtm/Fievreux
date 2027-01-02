/* Une crise jouée sur les cases de la carte, tour par tour : essayer un geste, lire son effet, valider, puis passer au tour suivant. Le même écran sert à toutes les crises de ce type. Affichage seulement.
   Chaque crise fournit ses règles (voir PLANS dans crises.js) et sa vue, VU :
   but, joue (ce qui avance), fin (le dernier tour) ; act : les gestes { t, s, dit } ; surLieu(E, j, id) et libres : les gestes offerts ; zone : les gestes qui se posent sur une case ;
   touche(E, j, i) : le petit geste sur une case ; moyens(E, j) : [dessin, mot, disponible, explication] ; lieux(E, j, w) : [id, nom, nombre, état, couleur, case] ; dit(E, j, w) : [phrase, couleur] ; guide(E, j) : l'étape montrée au premier jeu ; montre(E, j, w) : ce que la carte dessine. */
import * as CS from "./crises.js";
import { VUE } from "./eaux.js";
const h = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]),
  lim = (x, a, b) => Math.max(a, Math.min(b, x)),
  /* un texte de la crise peut dépendre de la partie en cours */
  tx = (v, j) => (typeof v == "function" ? v(j) : v);
const IC = {
  sac: '<path d="M1 8h21v17H1zM24 13h8l5 6v6H24z" fill="#152a63"/><path d="M4 2h15v6H4z" fill="#e0a100"/><circle cx="9" cy="27" r="5"/><circle cx="29" cy="27" r="5"/>',
  equipe:
    '<g fill="#c22d25"><circle cx="10" cy="7" r="5"/><path d="M3 14h14v18H3z"/></g><g fill="#152a63"><circle cx="28" cy="7" r="5"/><path d="M21 14h14v18H21z"/></g>',
  pelle:
    '<path d="M2 25h21v7H2zM5 12h13v12H5z"/><path d="M17 17 27 3l8 12-3 2-6-8-7 10z" fill="#e0a100"/><path d="M28 15h9v9h-6z"/>',
  barriere:
    '<path d="M4 12h4v20H4zM30 12h4v20h-4z"/><path d="M1 8h36v10H1z" fill="#c22d25"/><path d="M8 8h7l-5 10H3zM22 8h7l-5 10h-7z" fill="#fff"/>',
  brancard:
    '<path d="M2 15h34v6H2z" fill="#152a63"/><circle cx="8" cy="10" r="5" fill="#c22d25"/><path d="M14 8h20v7H14z" fill="#c22d25"/><circle cx="9" cy="28" r="4"/><circle cx="29" cy="28" r="4"/>',
  cable: '<path d="M4 2h6v8h8V2h6v8h3v9a9 9 0 0 1-9 9v5h-8v-5a9 9 0 0 1-9-9v-9h3z" fill="#e0a100"/>',
  eclair: '<path d="M21 1 6 19h10l-4 14 18-20H19z" fill="#e0a100"/>',
  tube: '<path d="M11 2h16v5h-3v20a5 5 0 0 1-10 0V7h-3z" fill="#152a63"/><path d="M16 15h6v12a3 3 0 0 1-6 0z" fill="#c22d25"/>',
  barque:
    '<path d="M1 18h36l-6 11H7z" fill="#152a63"/><path d="M8 8h9v9H8z" fill="#c22d25"/><path d="M20 8h9v9h-9z" fill="#f0b91e"/>',
  vent: '<path d="M1 8h23v5H1zM1 16h32v5H1zM1 24h17v5H1z" fill="#152a63"/><path d="m24 3 10 7.500-10 7.500z" fill="#c22d25"/>',
  rideau:
    '<path d="M2 3h34v6H2z" fill="#152a63"/><path d="M5 11h4v20H5zM13 11h4v14h-4zM21 11h4v20h-4zM29 11h4v14h-4z" fill="#3f86b5"/>',
};
const PERS =
  '<svg viewBox="0 0 12 18" aria-hidden="true"><circle cx="6" cy="4" r="3.500"/><path d="M1 9h10v9H1z"/></svg>';
export function carte(o) {
  let on = 0,
    sel = 0,
    act = "",
    pos = -1,
    rate = 0,
    info = -1,
    an = null,
    ret = null,
    bar,
    tit,
    pts,
    msg,
    tp = 1,
    LC = [];
  const C = () => o.E()?.cs,
    P = () => CS.plan(C()),
    V = () => P().VU;
  function monte() {
    if (bar) return;
    const cree = (t, id) => {
      const e = document.createElement(t);
      e.id = id;
      e.onclick = clic;
      document.body.append(e);
      return e;
    };
    msg = cree("div", "kcm");
    msg.setAttribute("aria-live", "polite");
    bar = cree("section", "kc");
    bar.setAttribute("aria-label", "Moyens et gestes");
    tit = cree("h2", "kct");
    pts = cree("div", "kcp");
  }
  const mets = (b, s) => {
    if (b.der !== s) {
      b.der = s;
      b.innerHTML = s;
    }
  };
  function ouvre(v) {
    const c = C();
    v = v && c?.pl && !c.fini ? 1 : 0;
    if (v && !on) {
      monte();
      cadre();
      ret = null;
    }
    on = v;
    lache();
    if (!v) {
      an = null;
      Object.assign(VUE, { w: null, pv: null, an: null, cib: [], zone: [], rive: [], sel: 0, cur: -1 });
    }
    document.body.classList.toggle("kc", !!on);
    if (!on) for (const e of LC) e.remove();
    if (on) peint();
  }
  const lache = () => {
    sel = 0;
    act = "";
    pos = -1;
    rate = 0;
    info = -1;
  };
  /* l'île entière, aussi grande que l'écran le permet entre les bandeaux du haut et du bas */
  /* la crue, la fumée et les barques se jouent sur toute l'île ; ailleurs, l'image se resserre sur ce qui est bâti */
  function cadre() {
    const E = o.E(),
      I = E.ile,
      W = o.w(),
      [x0, y0] = W.ecran(0, 0, 0),
      [x1, y1] = W.ecran(1, 0, 0),
      [x2, y2] = W.ecran(0, 0, 1),
      z = W.cam()[0],
      n = V().nord ? 6 : 0,
      C4 = [
        [I.x0, I.z0 - n],
        [I.x1 + 1, I.z0 - n],
        [I.x0, I.z1 + 1],
        [I.x1 + 1, I.z1 + 1],
      ],
      q = V().cadre?.(C().cr),
      L = q || C4,
      X = L.map(([x, z]) => (x * (x1 - x0) + z * (x2 - x0)) * o.T),
      Y = L.map(([x, z]) => (x * (y1 - y0) + z * (y2 - y0)) * o.T),
      a = [Math.min(...X), Math.max(...X), Math.min(...Y), Math.max(...Y)],
      haut = o.tel ? 130 : 150,
      bas = o.tel ? 250 : 190,
      k = lim(
        z * Math.min((innerWidth * (q ? 0.86 : 0.97)) / (a[1] - a[0]), (innerHeight - haut - bas) / (a[3] - a[2])),
        0.4,
        2.1,
      ),
      /* le milieu de la place libre est plus haut que celui de l'écran */
      mx = (a[0] + a[1]) / 2,
      my = (a[2] + a[3]) / 2 + (((bas - haut) / 2) * z) / k,
      dt = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
    W.regarde((mx * (y2 - y0) - my * (x2 - x0)) / dt, (my * (x1 - x0) - mx * (y1 - y0)) / dt, k);
  }
  const guide = () => (an ? null : V().guide(o.E(), C().cr));
  /* la partie telle qu'elle serait avec le geste essayé */
  function essai() {
    const w = P().copie(C().cr);
    if (act && (!V().zone.includes(act) || pos >= 0)) P().decide(o.E(), w, act, V().zone.includes(act) ? pos : sel);
    return w;
  }
  function execute() {
    const c = C(),
      E = o.E();
    if (an || !c || c.fini || act || bloc()) return;
    const av = P().copie(c.cr),
      r = CS.joue(E);
    if (!r) return;
    an = { t: 0, j: av, r: r.r, T: r.T, L: r.L, v: r.v, d: r.d || Math.min(3.4, 1.1 + (r.r?.neuves?.length || 0) / 9) };
    lache();
    o.son("pose");
    peint();
  }
  /* ce qui empêche de passer au tour suivant */
  const bloc = () => {
    const g = guide();
    return g && !g.tour ? g.q : act ? "Validez ou annulez d'abord" : "";
  };
  function clic(e) {
    const b = e.target.closest("button"),
      c = C(),
      E = o.E();
    e.stopPropagation();
    if (!b || !c || an) return;
    const d = b.dataset,
      i0 = info;
    info = -1;
    if (d.kx == "tour") return execute();
    else if (d.kx == "non") {
      if (act && sel) act = "";
      else lache();
      pos = -1;
    } else if (d.kx == "ok") {
      if (P().decide(E, c.cr, act, V().zone.includes(act) ? pos : sel)) {
        c.act = 1;
        lache();
        o.son("etape");
      } else o.son("refus");
    } else if (d.kx == "voir") return ouvre(0);
    else if (d.ki) info = i0 == +d.ki ? -1 : +d.ki;
    else if (d.kb) o.son(CS.blanc(E) ? "etape" : "refus");
    else if (d.kd) o.son((d.kd == "sec" ? CS.secours(E) : CS.prete(E)) ? "etape" : "refus");
    else if (d.ka && V().net?.includes(d.ka)) {
      /* un petit geste, sans validation : la barque se charge caisse par caisse */
      const ok = P().decide(E, c.cr, d.ka, sel);
      if (ok) c.act = 1;
      o.son(ok ? "pose" : "refus");
      if (d.ka == "vide" || V().plein?.(c.cr, sel)) sel = 0;
    } else if (d.ka) {
      act = d.ka;
      pos = -1;
      rate = 0;
      if (tx(V().libres, c.cr).includes(act)) sel = 0;
      o.son("clic");
    } else if (d.kl) return void touche(+d.kl);
    peint();
  }
  function touche(id, xz) {
    if (!on || an) return on;
    const c = C(),
      j = c.cr,
      E = o.E(),
      g = guide();
    if (!id && !xz) {
      const q = act || sel || info >= 0;
      lache();
      peint();
      return q ? 1 : 0;
    }
    let i = xz ? P().rang(j, xz[0], xz[1]) : -1;
    if (!id && i >= 0 && V().lieuEn) id = V().lieuEn(j, i);
    info = -1;
    if (g) {
      if (g.cib && !id) {
        /* une marge pour le doigt */
        const p = P().xz(j, i);
        i = g.cib
          .filter((k) => !g.faits?.includes(k))
          .map((k) => [k, Math.hypot(P().xz(j, k)[0] - p[0], P().xz(j, k)[1] - p[1])])
          .filter((z) => z[1] < 2.3)
          .sort((a, b) => a[1] - b[1])[0]?.[0];
        if (i >= 0) o.son(V().touche(E, j, i) ? "pose" : "refus");
      } else if (g.bat && id == g.bat && !act) {
        sel = id;
        o.son("clic");
      }
    } else if (act && V().zone.includes(act)) {
      if (i < 0) return 1;
      pos = V().ancre ? V().ancre(j, i, act) : i;
      rate = pos < 0 ? 1 : 0;
      o.son(rate ? "refus" : "clic");
    } else if (act) return 1;
    else if (id && !(xz && V().partout)) {
      sel = sel == id || !V().surLieu(E, j, id).length ? 0 : id;
      o.son("clic");
    } else if (sel) sel = 0;
    else if (i >= 0) {
      const r = V().touche(E, j, i);
      o.son(r ? "pose" : "refus");
      if (r) c.act = 1;
    }
    peint();
    return 1;
  }
  const bt = (d, t, s, x = "") => `<button ${d} ${x}><strong>${h(t)}</strong>${s ? `<em>${h(s)}</em>` : ""}</button>`;
  function peint() {
    const c = C();
    if (!on || !c?.pl) return;
    const E = o.E(),
      vu = V(),
      j = an ? an.j : c.cr,
      w = an ? an.j : essai(),
      g = guide();
    Object.assign(
      VUE,
      { an: an && { j: an.j, r: an.r, t: an.t, d: an.d }, w },
      an ? { pv: null, cib: [], zone: [], rive: [] } : ((m) => ({ cib: [], ...m, m }))(vu.montre(E, j, w, act, pos)),
    );
    if (g?.cib) VUE.cib = g.cib;
    VUE.sel = an ? 0 : sel || g?.bat || 0;
    /* en haut : le but et les tours */
    const pe =
      j.per && !vu.muet?.(j) ? `${j.per} ${vu.mal ? tx(vu.mal, j) : `patient${j.per > 1 ? "s" : ""} en danger`}` : "";
    tit.className = pe ? "r" : "";
    mets(tit, `${h(pe || tx(vu.but, j))}<span class="o${c.it || 0}">Vigilance ${CS.VIGILANCE[c.it || 0]}</span>`);
    const n = an ? an.j.t : Math.min(c.t, c.T - 1);
    mets(
      pts,
      `<div role="img" aria-label="Tour ${n + 1} sur ${c.T}"><b>Tour</b>${Array.from({ length: c.T }, (_, i) => `<i class="${i < n ? "f" : i == n ? "n" : ""}">${i + 1}</i>`).join("")}</div>${E.duo && !c.fini && c.att > CS.ATTENTE * 0.3 ? `<p>Sans ordre, les cadres décident dans ${Math.max(1, Math.ceil(CS.reste(c)))} jours</p>` : ""}`,
    );
    /* la phrase : ce qui arrive, ou l'effet réel du geste essayé */
    const A = vu.act[act],
      M = an ? null : vu.moyens(E, j);
    let m = an
      ? [
          an.t < an.d ? tx(vu.joue, j) : an.L.slice(0, 2).join(" ") || an.v || vu.rien,
          an.t < an.d ? "" : an.L.length ? "r" : "v",
        ]
      : info >= 0
        ? [M[info][3], ""]
        : act
          ? [
              vu.zone.includes(act) && pos < 0
                ? rate
                  ? A.non
                  : A.ou
                : A.dit(E, j, w, vu.zone.includes(act) ? pos : sel),
              "",
            ]
          : g?.m
            ? [g.m, g.tour ? "v" : "r"]
            : sel
              ? [vu.lieu(E, j, sel), ""]
              : vu.dit(E, j, w);
    if (!an && c.it > 1 && !c.t && !c.cr.xt && !act && !sel && info < 0 && !c.act)
      m = [
        "Vigilance rouge : tout sauver sera impossible. Touchez un service pour voir ce que coûterait son sacrifice.",
        "r",
      ];
    if (!an && ret && !act && !sel && info < 0 && !g && !j.fa) m = [ret + " " + m[0], m[1] || "r"];
    mets(msg, `<p>${h(m[0])}</p>`);
    msg.className = m[1];
    /* en bas : les moyens, les gestes, le tour suivant */
    const offre = an || (g && !g.act) ? [] : act ? [] : sel ? vu.surLieu(E, j, sel) : g ? [] : tx(vu.libres, j),
      geste = (k) => {
        const q = P().manque(E, j, k, sel);
        return bt(
          `data-ka="${k}"`,
          tx(vu.act[k].t, j),
          q || vu.act[k].s,
          (q ? "disabled " : "") +
            (g?.act == k ? 'class="ici"' : k == "extreme" ? 'class="xt"' : "") +
            (vu.act[k].c && !q ? ` style="--c:${vu.act[k].c}"` : ""),
        );
      },
      d = c.duo && E.duo?.cs,
      pret = act && (!vu.zone.includes(act) || pos >= 0),
      q = an ? "" : bloc();
    mets(
      bar,
      `<div class="my">${(M || vu.moyens(E, c.cr)).map(([k, t, ok], i) => `<button data-ki="${i}" class="${ok ? "" : "n"}" aria-pressed="${info == i}"><svg viewBox="0 0 38 34" aria-hidden="true">${IC[k]}</svg><span>${h(t)}</span></button>`).join("")}</div>
<div class="gs">${act ? bt('data-kx="non"', "Annuler") + (pret ? bt('data-kx="ok"', "Valider", "", `class="v${g?.act ? " ici" : ""}"`) : "") : offre.map(geste).join("") + (sel && !g ? bt('data-kx="non"', "Retour") : "") + (!sel && !g && !an ? bt('data-kb="1"', "Plan blanc", c.niv > 1 ? "Déclenché" : 90 > E.argent ? "90 000 €, caisse vide" : "1 équipe de plus, 90 000 €", c.niv > 1 || 90 > E.argent ? "disabled" : "") + (d ? bt('data-kd="sec"', "Appeler les secours", d.s ? "1 équipe, réserve commune" : "Plus aucune équipe", d.s ? "" : "disabled") + bt('data-kd="env"', "Prêter une équipe", d.env ? "C'est fait" : `À ${E.duo.lui}`, d.env ? "disabled" : "") : "") : "")}</div>
<button data-kx="tour" class="ex${g?.tour ? " ici" : ""}" ${an || q ? "disabled" : ""}>${an ? h(tx(vu.joue, j)) : h(q || (c.t == c.T - 1 ? vu.fin : "Tour suivant"))}</button>`,
    );
    /* un nom par lieu, avec ses patients et son état */
    const L = vu.lieux(E, j, w);
    L.forEach((z, i) => {
      let e = LC[i];
      if (!e) {
        e = LC[i] = document.createElement("div");
        e.onclick = clic;
      }
      if (!e.parentNode) o.hote().append(e);
      e.hidden = false;
      const k = `kl ${z[4] || (z[3] ? "" : z[2] ? "c p" : "c")}${z[0] == (sel || g?.bat) ? " se" : ""}`;
      if (e.className != k) e.className = k;
      e.z = z;
      mets(
        e,
        `<button data-kl="${z[0]}" title="${h(z[1])}"><b><u>${h(z[1].replace(/ \(.*\)/, ""))}</u>${z[2] ? `<span>${PERS}${z[2]}</span>` : ""}</b>${z[3] ? `<em>${h(z[3])}</em>` : ""}</button>`,
      );
    });
    for (let i = L.length; i < LC.length; i++) LC[i].hidden = true;
  }
  function image(dt) {
    const c = C();
    if (!on) return;
    if (!c?.pl || (c.fini && !an)) {
      ouvre(0);
      return c?.fini ? o.finir() : undefined;
    }
    if (an) {
      const a = an.t;
      an.t += dt;
      VUE.an && (VUE.an.t = an.t);
      if (a < an.d && an.t >= an.d) {
        o.son(an.L.length ? "refus" : "etape");
        tp = 1;
      }
      if (an.t >= an.d + (c.fini ? 2.2 : 0.5)) {
        ret = an.L.length ? an.L.slice(0, 2).join(" ") : "";
        an = null;
        tp = 1;
        if (c.fini) {
          ouvre(0);
          return o.finir();
        }
      }
    }
    tp += dt;
    if (tp > 0.25) {
      tp = 0;
      peint();
    }
    place();
  }
  /* les noms se repoussent au lieu de se recouvrir */
  function place() {
    const W = o.w(),
      j = C().cr,
      Q = LC.filter((e) => !e.hidden && e.parentNode).map((e) => {
        const [id, , , , , i] = e.z;
        let p;
        if (i != null) {
          const q = P().xz(j, i);
          p = [(q[0] + 0.5) * o.T, 2, (q[1] + 0.5) * o.T];
        } else {
          const q = W.pos(id) || [0, 0];
          p = [q[0], W.haut(id) + 0.5, q[1]];
        }
        const [x, y] = W.ecran(...p);
        return { e, x, y: y - e.offsetHeight / 2, l: e.offsetWidth / 2, t: e.offsetHeight };
      }),
      haut = pts.offsetTop + pts.offsetHeight + 4,
      bas = innerHeight - bar.offsetHeight - (o.tel ? msg.offsetHeight : 0) - 4;
    /* les cases à toucher restent dégagées */
    for (const i of VUE.cib || []) {
      const q = P().xz(j, i),
        [x, y] = W.ecran((q[0] + 0.5) * o.T, 0.1, (q[1] + 0.5) * o.T);
      Q.unshift({ f: 1, x, y, l: 24, t: 30 });
    }
    for (let k = 0; k < 24; k++)
      for (let a = 0; a < Q.length; a++) {
        const A = Q[a];
        if (A.f) continue;
        A.x = lim(A.x, A.l + 4, innerWidth - A.l - 4);
        A.y = lim(A.y, haut + A.t / 2, bas - A.t / 2);
        for (let b = 0; b < a; b++) {
          const B = Q[b],
            dx = A.l + B.l + 4 - Math.abs(A.x - B.x),
            dy = (A.t + B.t) / 2 + 4 - Math.abs(A.y - B.y);
          if (dx <= 0 || dy <= 0) continue;
          if (B.f) {
            if (dy < dx) A.y += (A.y > B.y + 20 ? 1 : -1) * dy;
            else A.x += (A.x >= B.x ? 1 : -1) * dx;
            continue;
          }
          if (dy < dx) {
            const s = ((A.y >= B.y ? 1 : -1) * dy) / 2;
            A.y += s;
            B.y -= s;
          } else {
            const s = ((A.x >= B.x ? 1 : -1) * dx) / 2;
            A.x += s;
            B.x -= s;
          }
        }
      }
    for (const q of Q)
      if (q.e) q.e.style.transform = `translate(${q.x.toFixed(0)}px,${q.y.toFixed(0)}px) translate(-50%,-50%)`;
  }
  return {
    ouvre,
    image,
    on: () => on,
    anime: () => !!an,
    touche,
    bouge: (xz) => {
      if (on) VUE.cur = xz && !an && !guide() ? P().rang(C().cr, xz[0], xz[1]) : -1;
    },
    peint,
    execute: () => (act ? bar.querySelector("[data-kx=ok]")?.click() : execute()),
  };
}
