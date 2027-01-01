/* Le numéro d'un joueur est aussi sa place sur la carte : 0 à gauche, 1 au milieu, 2 à droite. Il est tiré au sort au début, et l'ordinateur qui accueille n'a pas de place réservée (hK : son numéro).
   La liaison de la partie à trois. Un ordinateur accueille les deux autres : chaque invité n'est relié qu'à lui, et il fait suivre les messages entre les deux invités.
   Le temps avance quand les trois sont là, à la vitesse du plus lent. Les règles sont dans duo.js et trio.js, la partie à deux garde sa propre session (duel.js). */
import { lien } from "./lien.js";
import { lit } from "./cles.js";
import { W, facteur3, suite } from "./wifi.js";
import { N, grille } from "./donnees.js";
import * as TR from "./trio.js";
import * as D from "./duo.js";
import * as VT from "./vitrine.js";
import * as LO from "./lots.js";
import * as VI from "./ville.js";
import * as M from "./moteur.js";
import * as V from "./vie.js";
export const CLE3 = "hopital-a-trois";
const propre = (s, n = 16) =>
    String(s || "")
      .replace(/[<>&"\\]/g, "")
      .trim()
      .slice(0, n),
  et = (L) => L.join(" et "),
  VITN = ["en pause", "normale", "rapide", "très rapide"];
/* la partie enregistrée. La rouvrir ne doit pas changer la grille de la partie affichée */
export const ancienne3 = () => {
  const a = N,
    s = lit(CLE3);
  if (!s) return null;
  try {
    const E = M.rouvre(s);
    return E.tri ? E : null;
  } catch {
    return null;
  } finally {
    grille(a);
  }
};
export function session3(o) {
  const PROTO = o.proto;
  let etat = "",
    hote = 0,
    neuve = 0,
    F = null,
    I = { serveur: 1 },
    jeu = 0,
    tours = 0,
    plS = "",
    geS = "",
    prop = null,
    offre = 0,
    refus = 0,
    hK = 0;
  const vus = new Map();
  /* S : les liaisons. Chez l'hôte, 1 et 2, une par invité ; chez un invité, 0 seulement. s : ce que l'invité a dit en arrivant, k : son numéro dans la partie */
  const S = {},
    P = {};
  const place = (i) => (S[i] ??= { i, L: null, ok: 0, s: null, k: null });
  const joueur = (k) => (P[k] ??= { la: 0, autre: null, env: 0, aR: 0, fant: null, main: 0 });
  const moi = () => o.moi(),
    moiK = () => o.E().tri?.moi ?? 0;
  const numero = (E, k) => TR.lienDe(E, k);
  /* un message au joueur k ; un invité passe par l'hôte pour joindre l'autre invité */
  const versK = (k, m) => {
    if (hote) {
      const p = Object.values(S).find((p) => p.k == k);
      return p?.L?.envoie(m);
    }
    return k == hK ? S[0]?.L?.envoie(m) : S[0]?.L?.envoie({ k: "pour", a: k, m });
  };
  const aTous = (m) => {
    if (hote) for (const p of Object.values(S)) p.L?.envoie(m);
    else S[0]?.L?.envoie({ k: "tous", m });
  };
  const efface = () => {
    vus.clear();
    plS = geS = "";
  };
  const change = () => o.change();
  const pretes = () => (hote ? [1, 2].every((i) => S[i]?.ok && S[i].s) : !!S[0]?.ok);
  const ensemble = () => jeu && [0, 1, 2].every((k) => k == moiK() || P[k]?.la);
  const faitEtat = () => {
    const a = etat;
    if (etat == "version" || etat == "perdue") return;
    etat = jeu ? (ensemble() ? "ouvert" : "coupe") : F ? "wattente" : "";
    if (etat != a) change();
  };
  const annonce = () => {
    if (!hote || !jeu) return;
    const L = [
      moiK(),
      ...Object.values(S)
        .filter((p) => p.ok && p.s && p.k != null)
        .map((p) => p.k),
    ];
    for (const p of Object.values(S)) p.L?.envoie({ k: "la", L });
  };
  function present(L) {
    for (const k of [0, 1, 2]) {
      if (k == moiK()) continue;
      const p = joueur(k),
        la = L.includes(k) ? 1 : 0;
      if (la && !p.la) {
        p.env = 0;
        p.autre = null;
        efface();
      }
      p.la = la;
    }
    faitEtat();
  }
  const lesMiens = () =>
    present([
      moiK(),
      ...Object.values(S)
        .filter((p) => p.ok && p.s && p.k != null)
        .map((p) => p.k),
    ]);
  /* l'hôte commence quand les deux invités se sont présentés */
  function commence() {
    if (!pretes()) return change();
    const E = o.E(),
      A = neuve ? null : E.tri ? E : ancienne3();
    if (A && !neuve) {
      const k = [S[1].s.nu, S[2].s.nu];
      if (
        S[1].s.id != A.duo.id ||
        S[2].s.id != A.duo.id ||
        k[0] == k[1] ||
        k.some((z) => ![0, 1, 2].includes(z) || z == A.tri.moi)
      ) {
        etat = "perdue";
        return change();
      }
      S[1].k = k[0];
      S[2].k = k[1];
      for (const i of [1, 2]) S[i].L.envoie({ k: "reprend", id: A.duo.id, hk: A.tri.moi });
      hK = A.tri.moi;
      jeu = 1;
      ouvre(A, 1);
      annonce();
      return;
    }
    const id = Date.now().toString(36) + Math.floor(Math.random() * 1e4),
      /* le tirage : pl[0] est la place de l'hôte, pl[1] et pl[2] celles des invités */ pl = [0, 1, 2]
        .map((k) => [Math.random(), k])
        .sort((a, b) => a[0] - b[0])
        .map((z) => z[1]),
      J = [];
    [{ nom: moi(), hop: o.hop() }, ...[1, 2].map((i) => ({ nom: S[i].s.nom, hop: S[i].s.hop }))].forEach(
      (j, i) => (J[pl[i]] = j),
    );
    hK = pl[0];
    J.forEach((j, i) => {
      let n = j.nom,
        x = 2;
      while (J.slice(0, i).some((z) => z.nom == n)) n = `${j.nom} ${x++}`;
      j.nom = n;
    });
    const T0 = VI.fonde(V.territoire(M.neuf(76)), o.ter?.()),
      s = M.range(T0);
    for (const i of [1, 2]) {
      S[i].k = pl[i];
      S[i].L.envoie({ k: "neuf", id, s, J, moi: pl[i], hk: hK });
    }
    D.commence3(T0, { id, moi: hK, J });
    neuve = 0;
    jeu = 1;
    ouvre(T0, 0);
    annonce();
  }
  function ouvre(E, reprise) {
    for (const k of [0, 1, 2])
      if (k != E.tri.moi) {
        const p = joueur(k);
        p.env = 0;
        p.autre = null;
        if (!reprise) p.fant = null;
      }
    efface();
    o.pret(E, reprise);
    if (hote) lesMiens();
  }
  const salut = () => {
    const E = o.E(),
      A = E.tri ? E : ancienne3();
    return { k: "salut", v: PROTO, nom: moi(), hop: o.hop(), id: A?.duo.id || 0, nu: A?.tri.moi || 0 };
  };
  function recu(i, m) {
    const E = o.E();
    if (m.k == "pour" && hote) {
      const d = S[i]?.k;
      if (d != null) versK(m.a, { k: "de", d, m: m.m });
      return;
    }
    if (m.k == "tous" && hote) {
      const d = S[i]?.k;
      if (d == null) return;
      for (const p of Object.values(S)) if (p.i != i) p.L?.envoie({ k: "de", d, m: m.m });
      return traite(d, m.m);
    }
    if (m.k == "de" && !hote) return traite(m.d, m.m);
    if (m.k == "salut") {
      if (m.v != PROTO) {
        etat = "version";
        return change();
      }
      if (!hote) return;
      const p = place(i);
      p.s = {
        nom: propre(m.nom) || "Joueur " + (i + 1),
        hop: propre(m.hop, 26) || "Hôpital " + (i + 1),
        id: m.id,
        nu: +m.nu || 0,
      };
      if (
        jeu &&
        E.tri &&
        p.s.id == E.duo.id &&
        p.s.nu != moiK() &&
        !Object.values(S).some((q) => q != p && q.ok && q.k == p.s.nu)
      ) {
        p.k = p.s.nu;
        p.L.envoie({ k: "reprend", id: E.duo.id, hk: moiK() });
        lesMiens();
        return annonce();
      }
      if (jeu) {
        etat = "perdue";
        return change();
      }
      return commence();
    }
    if (m.k == "neuf" && !hote) {
      hK = +m.hk || 0;
      const T0 = M.rouvre(m.s);
      D.commence3(T0, { id: m.id, moi: m.moi, J: m.J.map((j) => ({ nom: propre(j.nom), hop: propre(j.hop, 26) })) });
      jeu = 1;
      return ouvre(T0, 0);
    }
    if (m.k == "reprend" && !hote) {
      hK = +m.hk || 0;
      let A = E.tri && E.duo.id == m.id ? E : null;
      if (!A) {
        const s = lit(CLE3);
        try {
          A = s && M.rouvre(s);
        } catch {}
      }
      if (A?.tri && A.duo.id == m.id) {
        jeu = 1;
        ouvre(A, 1);
      }
      return;
    }
    if (m.k == "la" && !hote) return jeu && present(m.L);
    traite(hote ? S[i]?.k : hK, m);
  }
  function traite(k, m) {
    const E = o.E();
    if (!E.tri || k == null || !m) return;
    const l = numero(E, k),
      p = joueur(k);
    if (l < 0) return;
    if (m.k == "prop") {
      if ([1, 2, 3].includes(m.v)) prop = { v: m.v, t: Date.now(), k };
      return change();
    }
    if (m.k == "pnon") {
      refus = Date.now();
      offre = 0;
      return change();
    }
    if (m.k == "vu") {
      p.fant = VT.recoit(p.fant, m);
      if (p.fant && p.autre) p.fant.t = p.autre.t;
      if (m.f !== undefined) p.main = m.f;
      return;
    }
    if (m.k != "e" || m.id != E.duo.id) return;
    p.autre = { t: m.t, v: m.v, b: m.b, c: +m.c || 0, al: +m.al || 0, at: performance.now() };
    if (p.fant) p.fant.t = m.t;
    TR.avec(E, l, () => {
      if (m.r) E.duo.R = m.r;
      D.accuse(E, m.a);
      let n = 0;
      for (const x of m.o || []) n += D.recoit(E, x.n, x.m);
      if (m.r) {
        LO.accorde(E, m.r.lo);
        VI.accorde(E, m.r.vi);
      }
      if (n) o.recu();
    });
  }
  setInterval(() => {
    const E = o.E();
    if (!jeu || !E.tri) return;
    const d0 = E.duo;
    for (const k of [0, 1, 2]) {
      const p = P[k],
        l = numero(E, k);
      if (l < 0 || !p?.la) continue;
      TR.avec(E, l, () => {
        const d = E.duo,
          O = d.out.filter((x) => x.n > p.env);
        if (
          versK(k, {
            k: "e",
            id: d.id,
            t: E.t,
            v: E.vit,
            al: o.allure?.() || 0,
            b: o.raison(),
            c: Math.round(o.calme?.() || 0),
            a: d.lu,
            o: O,
            r: p.aR++ % 4 ? 0 : D.resume(E),
          }) &&
          O.length
        )
          p.env = O.at(-1).n;
      });
    }
    const L = Object.values(S)
      .map((p) => p.L)
      .filter(Boolean);
    if (!L.length || L.some((z) => z.charge() > 6000) || !Object.values(P).some((p) => p.la)) return;
    const z = !vus.size,
      M1 = { k: "vu", ...VT.gens(E, vus) },
      p = VT.plan(E),
      g = o.geste?.() || 0,
      gS = JSON.stringify(g);
    if (z) M1.z = 1;
    if (p != plS) {
      plS = p;
      M1.p = p;
    }
    if (M1.p || tours++ % 12 == 0) M1.q = VT.compteurs(E);
    if (gS != geS) {
      geS = gS;
      M1.f = g;
    }
    aTous(M1);
  }, 180);
  /* une place : la liaison se refait toute seule à chaque demande de l'invité */
  const lance = (i) => {
    const p = place(i);
    p.L?.ferme();
    p.ok = 0;
    p.s = null;
    if (hote && jeu) lesMiens();
    p.L = lien({
      recu: (m) => recu(i, m),
      etat(e) {
        if (e == "ouvert") {
          const a = p.ok;
          p.ok = 1;
          if (!hote) {
            p.L.envoie(salut());
          } else if (a) return;
          faitEtat();
          change();
        } else if (e == "coupe") {
          if (!p.ok) return;
          p.ok = 0;
          p.s = null;
          if (hote) {
            if (jeu) {
              lesMiens();
              annonce();
            }
          } else present([]);
          change();
        }
      },
    });
    return p.L;
  };
  const la = () =>
      Object.values(P)
        .filter((p) => p.la && p.autre)
        .map((p) => p.autre),
    tous2 = () => etat == "ouvert" && la().length == 2,
    noms = (E) => (k) => TR.nomDe(E, +k);
  const ecartB = (E) => {
    const a = performance.now(),
      T = la().map((z) => E.t - z.t - z.al * Math.min(0.8, (a - z.at) / 1000)),
      h = Math.max(...T);
    return h > 0.15 ? h : Math.min(...T);
  };
  return {
    tri: 1,
    ter: () => o.ter?.() || "ville",
    etat: () => etat,
    autre: () => (tous2() ? la()[0] : null),
    hote: () => hote,
    info: () => I,
    auto1: () => !!F,
    detail: () => "",
    code: () => "",
    ancienne: ancienne3,
    /* pour la page d'attente : les prénoms déjà arrivés */ arrives: () =>
      Object.values(S)
        .filter((p) => p.ok && p.s)
        .map((p) => p.s.nom),
    auto(nv, h) {
      F?.fin();
      for (const p of Object.values(S)) p.L?.ferme();
      for (const k in S) delete S[k];
      for (const k in P) delete P[k];
      neuve = nv;
      jeu = 0;
      hote = h ? 1 : 0;
      etat = "wattente";
      suite(h ? 3 : 1);
      let vu = "";
      F = facteur3({
        hote,
        ouvert: (i) => !!S[i]?.ok,
        info(x) {
          I = x;
          const s = JSON.stringify(x);
          if (!hote && x.duo) return o.adeux?.();
          if (s != vu) {
            vu = s;
            if (etat != "ouvert") change();
          }
        },
        offre: (i) => lance(i).invite(),
        repond: (c) => lance(0).rejoint(c),
        accepte: (i, c) => S[i]?.L?.accepte(c),
      });
      change();
    },
    coupe() {
      for (const p of Object.values(S)) p.L?.ferme();
    },
    quitte() {
      F?.fin();
      F = null;
      jeu = 0;
      etat = "";
      suite(0);
      for (const p of Object.values(S)) p.L?.ferme();
      for (const k in S) delete S[k];
      for (const k in P) delete P[k];
    },
    vitesse(E, v, VIT) {
      if (!tous2()) return 0;
      return Math.min(v, ...la().map((a) => (a.v ? VIT[a.v] || 0 : 0)));
    },
    allure(E) {
      return tous2() ? D.accord(ecartB(E)) : 1;
    },
    calme: () => (tous2() ? Math.min(...la().map((a) => a.c)) : 0),
    marche: (E) => tous2() && la().every((a) => a.v) && !!E.vit,
    propose(v) {
      aTous({ k: "prop", v });
      offre = Date.now();
    },
    refuse() {
      const k = prop?.k;
      prop = null;
      if (k != null) versK(k, { k: "pnon" });
    },
    accepteV() {
      const v = prop?.v;
      prop = null;
      return v;
    },
    /* l'hôpital du rival regardé, puis les deux */
    fant() {
      const E = o.E();
      return E.tri ? P[E.duo.k]?.fant || null : null;
    },
    fants() {
      const E = o.E();
      return E.tri
        ? E.tri.L.map((l, i) => ({
            i,
            k: l.k,
            G: P[l.k]?.fant || null,
            main: (etat == "ouvert" && P[l.k]?.main) || null,
          }))
        : [];
    },
    main() {
      const E = o.E();
      return (etat == "ouvert" && E.tri && P[E.duo.k]?.main) || null;
    },
    /* la vitesse de chacun, pour les noms sous les boutons */ vL: () => -1,
    vLL: () => {
      const E = o.E();
      return etat == "ouvert" && E.tri ? E.tri.L.filter((l) => P[l.k]?.autre).map((l) => [l.lui, P[l.k].autre.v]) : [];
    },
    dit(E) {
      const v = E.vit;
      if (!E.tri) return ["", []];
      const abs = E.tri.L.filter((l) => !P[l.k]?.la).map((l) => l.lui);
      if (etat != "ouvert" && F)
        return [
          I.occupe
            ? "Le jeu est ouvert dans un autre onglet, ou les trois places sont prises."
            : !I.serveur
              ? "L'ordinateur qui accueille la partie ne répond plus. Le temps est arrêté."
              : `${et(abs)} ${abs.length > 1 ? "ne sont pas reliés" : "n'est pas relié"}. Le temps est arrêté, la reconnexion se fait toute seule.`,
          [],
        ];
      if (etat != "ouvert")
        return [`${TR.eux(E)} ne sont pas connectés. Le temps est arrêté.`, [["Se reconnecter", 'data-duo="debut"']]];
      if (!tous2()) return ["Les deux autres arrivent.", []];
      const A = E.tri.L.map((l) => ({ n: l.lui, ...P[l.k].autre })),
        T = Date.now(),
        lit1 = A.filter((a) => a.b == "regles").map((a) => a.n);
      if (lit1.length)
        return [`${et(lit1)} ${lit1.length > 1 ? "lisent" : "lit"} les règles. La partie commence ensemble.`, []];
      if (prop && T - prop.t > 2e4) prop = null;
      if (prop && prop.v != v)
        return [
          `${TR.nomDe(E, prop.k)} propose la vitesse ${VITN[prop.v]}.`,
          [
            ["Accepter", 'data-vp="oui"'],
            ["Refuser", 'data-vp="non"'],
          ],
        ];
      const non = T - refus < 6e3,
        env = T - offre < 8e3,
        fin = non ? " Un joueur préfère garder sa vitesse." : env ? " Proposition envoyée." : "",
        offrir = (t) => (non || env ? [] : [[t, `data-vp="${v}"`]]),
        arr = A.filter((a) => !a.v).map((a) => a.n),
        m = Math.min(...A.map((a) => a.v));
      if (!v)
        return [
          arr.length > 1
            ? "Tout le monde est en pause."
            : `Vous avez mis en pause. ${et(A.map((a) => a.n))} vous attendent.`,
          [["Repartir", 'data-vp="va"']],
        ];
      if (arr.length)
        return [
          `${et(arr)} ${arr.length > 1 ? "ont" : "a"} mis en pause. Le temps est arrêté.${fin}`,
          offrir("Proposer de repartir"),
        ];
      const loin = A.find((a) => !D.permis(E, a) && E.t > a.t + 3);
      if (loin) return [`${loin.n} a ${Math.round(E.t - loin.t)} jours de retard. Le jeu l'attend.`, []];
      if (v > m)
        return [
          `Le jeu avance en vitesse ${VITN[m]}, celle de ${et(A.filter((a) => a.v == m).map((a) => a.n))}.${fin}`,
          [...offrir(`Proposer ${VITN[v]}`), ["Suivre", `data-v="${m}"`]],
        ];
      return ["", []];
    },
    permis: (E) => la().every((a) => D.permis(E, a)),
    perdu: () => etat != "ouvert",
  };
}
