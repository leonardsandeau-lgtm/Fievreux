/* Ce qui se joue en direct sur la carte : l'étiquette d'une curiosité, l'agent, la vente à la criée, les envois d'un toit à l'autre. */
import * as CZ from "./curieux.js";
import * as DI from "./direct.js";
import * as QU from "./quidam.js";
import * as MJ from "./minijeux.js";
import * as CO from "./coulisses.js";
import * as TR from "./trio.js";
const h = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]),
  lim = (x, a, b) => Math.max(a, Math.min(b, x)),
  e0 = (k) => (k >= 1000 ? `${(k / 1000).toLocaleString("fr")}\u00a0M€` : `${Math.round(k)}\u00a0000\u00a0€`);
export function vif(o) {
  const $ = (i) => document.getElementById(i),
    fais = (c, t = "button") => {
      const b = document.createElement(t);
      b.className = c;
      b.hidden = true;
      return b;
    };
  const cz = fais("sam cz"),
    ag = fais("sam agt"),
    cr = fais("crie", "div"),
    en = fais("envoi", "div"),
    pq = fais("pqs", "div"),
    sg = fais("sam agt");
  pq.setAttribute("aria-live", "polite");
  sg.onclick = () => {
    const p = sgP;
    QU.SIG.s = 0;
    if (p) o.w().regarde(p[0], p[1], 1.7);
  };
  let sgP = null;
  cr.setAttribute("aria-live", "polite");
  let ouv = 0,
    rose = 0,
    agI = 0;
  cz.onclick = () => {
    const E = o.E();
    if (CZ.clique(E)) o.son("pose");
  };
  ag.onclick = () => {
    if (TR.avec(o.E(), agI, () => DI.cache(o.E()))) o.son("pose");
    else o.son("refus");
  };
  cr.onclick = (e) => {
    const j = e.target.closest("[data-mj]");
    if (j) return o.son(MJ.repond(o.E(), +j.dataset.mj) ? "pose" : "refus");
    if (e.target.closest("[data-enc]")) o.son(DI.encherit(o.E()) ? "pose" : "refus");
  };
  en.onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const E = o.E(),
      d = b.dataset;
    e.stopPropagation();
    if (d.fx !== undefined) return ouvre(0);
    if (d.jet) {
      if (DI.jette(E, d.jet)) {
        o.son("pose");
        if (!o.chez()) o.versLui();
      } else o.dit("Une chose à la fois. Encore deux secondes.");
    }
    if (d.ciel !== undefined) ecris();
    if (d.jeu) {
      jx = d.jeu;
      return ouvre(1);
    }
    if (d.mise) {
      const r = MJ.pretA(E);
      if (r) return o.dit(r);
      if (MJ.defie(E, jx, +d.mise)) {
        o.son("pose");
        ouvre(0);
      } else o.dit("Votre caisse ne permet pas cette mise.");
    }
  };
  let jx = "ambu";
  en.onkeydown = (e) => {
    e.stopPropagation();
    if (e.key == "Enter") ecris();
    if (e.key == "Escape") ouvre(0);
  };
  const ecris = () => {
    const i = $("ciel"),
      E = o.E();
    if (!i.value.trim()) return i.focus();
    if (DI.ecritCiel(E, i.value)) {
      o.son("pose");
      i.value = "";
      ouvre(0);
      if (!o.chez()) o.versLui();
    } else o.dit("Votre avion n'est pas encore rentré.");
  };
  function ouvre(v) {
    ouv = v;
    en.hidden = !v;
    if (v) {
      const n = h(o.E().duo.lui),
        t3 = !!o.E().tri;
      en.innerHTML = `<h2>Envoyer à ${n}</h2><div class="jt">${Object.entries(DI.JETS)
        .map(([k, t]) => `<button data-jet="${k}">${t}</button>`)
        .join(
          "",
        )}</div><label for="ciel">Un message tiré par un avion</label><div class="mj"><input id="ciel" maxlength="44" autocomplete="off"><button data-ciel>Envoyer</button></div><h2>${t3 ? "Lancer un défi aux deux" : "Le défier"}</h2><div class="jt">${Object.entries(
        MJ.JEUX,
      )
        .map(([k, J]) => `<button data-jeu="${k}" aria-pressed="${k == jx}">${J.t}</button>`)
        .join(
          "",
        )}</div><p>Le temps s'arrête pour tout le monde. Le vainqueur prend ${t3 ? "toutes les" : "les deux"} mises.</p><div class="jt t3">${MJ.MISES.map((b) => `<button data-mise="${b}">${e0(b)}</button>`).join("")}</div><button data-fx class="fe">Fermer</button>`;
      $("ciel").focus();
    }
  }
  /* une étiquette suit son objet, et reste au bord de l'écran s'il en sort */
  const pose = (b, p, dy) => {
    const [x, y] = o.w().ecran(...p),
      H = innerHeight - $("bas").offsetHeight,
      l = b.offsetWidth / 2 + 8;
    b.style.transform = `translate(${lim(x, l, innerWidth - (o.fiche() ? 410 : 8) - l).toFixed(0)}px,${lim(y - dy, 150, H - 44).toFixed(0)}px) translate(-50%,-50%)`;
  };
  const mets = (b, s) => {
    if (b.der !== s) {
      b.der = s;
      b.innerHTML = s;
    }
  };
  /* la durée qui reste, sans refaire les boutons : un bouton refait sous la souris perd le clic */
  const barre = (f) => {
    const i = cr.querySelector("i");
    if (i) i.style.width = `${(100 * lim(f, 0, 1)).toFixed(0)}%`;
  };
  /* un passant que l'on questionne : ce qu'il dit, puis l'arrêter ou le laisser passer */
  const interroge = () => QU.L.find((z) => z.q > 0);
  pq.onclick = (e) => {
    const b = e.target.closest("button"),
      E = o.E(),
      p = interroge();
    e.stopPropagation();
    if (!b || !p) return;
    if (b.dataset.pq == "ok") {
      QU.laisse(E, p);
      return o.son("clic");
    }
    const r = QU.arrete(E, p);
    if (r == 1) {
      o.son("etape");
      o.dit("Arrêté. Son histoire ne tenait pas.");
    } else if (r) {
      o.son("refus");
      o.dit("Il disait vrai. Il reprend sa route. Confiance des habitants −1.");
    } else o.dit("Trop tard, il est déjà passé.");
  };
  const passant = (E, w, e) => {
    let m = null;
    for (const z of QU.L) {
      const p = w.biz.mar.pos(z.id);
      if (!p || z.fin) continue;
      const [a, b] = w.ecran(p.x, 0.8, p.z),
        d = Math.hypot(a - e.clientX, b - e.clientY);
      if (d < 34 && (!m || d < m[0])) m = [d, z];
    }
    if (!m) return 0;
    const r = QU.demande(E, m[1]);
    if (r == "ici") {
      const [dx, dz] = w.versOeil();
      m[1].an = -Math.atan2(dz, dx);
      o.son("clic");
    } else if (r) o.dit(r);
    return 1;
  };
  return {
    ouvre,
    ouvert: () => ouv,
    /* un clic sur un passant l'arrête un instant et le fait parler */
    touche(e) {
      const E = o.E(),
        w = o.w();
      if (!w.biz) return 0;
      if (E.duo && passant(E, w, e)) return 1;
      if (CZ.encours(E) && !cz.hidden) {
        const p = w.biz.pos();
        if (p) {
          const [x, y] = w.ecran(p[0], p[1] * 0.6, p[2]);
          if (Math.hypot(x - e.clientX, y - e.clientY) < 60) {
            cz.onclick();
            return 1;
          }
        }
      }
      return 0;
    },
    image() {
      const E = o.E(),
        w = o.w(),
        d = E.duo,
        vu = o.vu();
      for (const b of [cz, ag, sg, pq]) if (!b.parentNode) $("etiq").append(b);
      for (const b of [cr, en]) if (!b.parentNode) document.body.append(b);
      const a = CZ.encours(E),
        p = vu && a && !a.fin && a.r > 0.7 && w.biz?.pos();
      cz.hidden = !p;
      if (p) {
        pose(cz, [p[0], p[1] + 0.4, p[2]], 38);
        const n = E.cz.n[a.k];
        cz.disabled = a.m != null;
        mets(
          cz,
          `<strong>${CZ.CUR[a.k].t}</strong>${a.m != null ? "Vous y allez" : d ? "Le premier arrivé décide" : "Aller voir"}`,
        );
      }
      agI = E.tri
        ? Math.max(
            0,
            E.tri.L.findIndex((l) => l.ag),
          )
        : 0;
      const g = d && TR.avec(E, E.tri ? agI : null, () => E.duo.ag),
        q = vu && g && w.biz?.mar.posAg(agI, g);
      ag.hidden = !q;
      if (q) {
        pose(ag, [q.x, 2.1, q.z], 34);
        ag.disabled = g.b > 0 || g.q > 0 || !g.n;
        mets(
          ag,
          `<strong>${g.q > 0 ? "On interroge votre agent" : g.b > 0 ? "Votre agent lit le journal" : "Votre agent"}</strong>${g.q > 0 ? "Il raconte son histoire" : g.b > 0 ? "Personne ne l'aborde" : g.n ? `Lui faire ouvrir son journal, encore ${g.n} fois` : "Il a fini son journal"}`,
        );
      }
      const I = vu && d && interroge(),
        ip = I && w.biz?.mar.pos(I.id);
      pq.hidden = !ip;
      if (ip) {
        pose(pq, [ip.x, 2, ip.z], 66);
        mets(
          pq,
          `<p>« ${I.dit} »</p><button data-pq="ok">Laisser passer</button><button data-pq="ar">L'arrêter</button>`,
        );
      }
      const sv = vu && d && !ip && QU.SIG.s > 0;
      if (sv && sg.hidden) {
        const f = o.fantL(QU.SIG.i);
        sgP = f ? w.biz.mar.ou(QU.SIG.i, f, E, QU.SIG.rt) : null;
      }
      sg.hidden = !(sv && sgP);
      if (!sg.hidden) {
        pose(sg, [sgP[0], 2.4, sgP[1]], 34);
        mets(sg, `<strong>Une personne suspecte</strong>${CO.CHEMIN[QU.SIG.rt].t}`);
      }
      const v = d?.en,
        j = d?.mj;
      cr.hidden = !(j ? j.ph != "jeu" && (j.ph == "prop" || j.x) : v) || o.bloque() || o.arcade();
      if (j && !cr.hidden) {
        const J = MJ.JEUX[j.k],
          f = j.ph == "fin";
        mets(
          cr,
          `<div><strong>${j.b && !f ? (j.de == TR.moi(E) + 1 || (!E.tri && j.mo) ? `Vous défiez ${h(TR.eux(E))}` : `${h(E.tri ? TR.nomDe(E, j.de - 1) : d.lui)} vous défie`) : f ? "Défi" : "Départagez-vous"}</strong><b>${f ? h(j.x) : J.t}</b><span>${f ? "" : `${J.x} Enjeu : ${MJ.enjeu(j)}.`}</span></div>${f ? "" : j.mo ? `<div class="px"><b>${j.mo > 0 ? (E.tri ? "Réponse enregistrée" : `${h(d.lui)} réfléchit`) : "Décliné"}</b></div>` : `<button data-mj="1">Jouer</button><button data-mj="0" class="non">${j.b ? "Décliner" : "Partager l'enjeu"}</button>`}<i></i>`,
        );
        barre(f ? 0 : j.s / MJ.REPONSE);
      } else if (v && !cr.hidden) {
        const L = DI.LOTS[v.l],
          moi = v.q && v.q == TR.moi(E) + 1,
          qui = v.q ? h(TR.nomDe(E, v.q - 1)) : "",
          ok = DI.encheresOk(E),
          px = v.p + (v.q ? DI.PAS : 0);
        mets(
          cr,
          `<div><strong>${v.fin ? (moi ? "Adjugé, pour vous" : v.q ? `Adjugé, pour ${qui}` : "Pas d'acheteur") : "Vente à la criée"}</strong><b>${L.t}</b><span>${L.x}</span></div><div class="px"><b>${e0(v.p)}</b><span>${v.q ? (moi ? "Votre offre" : `Offre de ${qui}`) : "Mise à prix"}</span></div>${v.fin ? "" : `<button data-enc ${ok ? "" : "disabled"}>${moi ? "Vous menez" : `Dire ${e0(px)}`}</button><i></i>`}`,
        );
        barre(v.s / DI.VENTE);
      }
      if (ouv && (!d || o.bloque())) ouvre(0);
      while (DI.vol.length) {
        const z = DI.vol.shift();
        if (!w.biz) continue;
        const U = E.bats.find((b) => b.k == "urg"),
          m = w.pos(U.id) || [0, 0],
          A = [m[0], w.haut(U.id) + 0.4, m[1]],
          R = o.rival(z.a),
          Z = R || [w.VOIS[0], 4, w.VOIS[1]];
        if (z.k == "ciel") {
          w.ciel(z.x, z.de == "m" ? Z : A);
          const nL = E.tri && z.a != null ? TR.nomDe(E, z.a) : d?.lui;
          if (z.de == "l") o.dit(`${nL} vous envoie un avion : « ${z.x} »`, 7000);
        } else {
          w.biz.lance(z.k, z.de == "m" ? A : Z, z.de == "m" ? Z : A);
          if (z.de == "l") {
            o.son("carte");
            o.dit(
              `${E.tri && z.a != null ? TR.nomDe(E, z.a) : d.lui} vous envoie ${DI.JETS[z.k].toLowerCase()}.`,
              4000,
            );
          }
        }
      }
    },
  };
}
