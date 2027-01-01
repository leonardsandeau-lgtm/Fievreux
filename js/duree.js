/* La durée de séjour, service par service : ce qu'elle est, ce qui l'allonge, et les moyens de la raccourcir.
   Chaque moyen a un prix, et partir trop tôt fait revenir des patients. Un jour gagné ne sert que si le lit est repris.
   Sources : DREES, Les établissements de santé, édition 2026 (37 jours en moyenne en SMR, en hospitalisation complète) ;
   Cochrane CD000313, 2022 (préparer la sortie : 0,7 jour de moins en médecine, un dixième de réadmissions en moins) ;
   Peiris et al., 2013 (rééducation le samedi : 21 jours contre 23, écart non significatif, plus d'autonomie à la sortie) ;
   ATIH, financement SMR (un même tarif dans une zone de trois semaines, réduit en dessous de la borne basse).
   Prix, délais et effets chiffrés : réglages du jeu. */
import { SERV } from "./donnees.js";
import * as M from "./moteur.js";
import * as V from "./socle.js";
const nb = (n, m) => `${n} ${m}${n > 1 ? "s" : ""}`,
  lim = (x, a, b) => Math.max(a, Math.min(b, x)),
  jr = (v) => {
    const n = Math.round(v * 10) / 10;
    return `${(n >= 10 ? Math.round(n) : n).toLocaleString("fr")} ${n >= 2 ? "jours" : "jour"}`;
  },
  pt = (v) => Math.round(v * 100);
export const LITS = ["med", "ger", "chir", "smr"];
/* s : services. c : k€ une fois. a : k€ par an. j : jours de mise en place. d : durée multipliée par. r : risque de retour, en part des sorties. ap : ce qui vient avant */
export const LEV = {
  projet: {
    s: ["smr"],
    t: "Écrire le projet de sortie la première semaine",
    x: "Le retour se prépare dès l'arrivée, avec le patient et ses proches.",
    c: 20,
    a: 60,
    j: 28,
    d: 0.95,
    r: -0.01,
  },
  maison: {
    s: ["smr"],
    t: "Visiter le logement avant le retour",
    x: "Une assistante sociale et un ergothérapeute vont voir l'escalier et la salle de bains, à temps pour les travaux.",
    c: 30,
    a: 140,
    j: 42,
    d: 0.94,
    r: -0.02,
    ap: "projet",
  },
  samedi: {
    s: ["smr"],
    t: "Rééduquer aussi le samedi et le dimanche",
    x: "Les kinésithérapeutes se relaient le week-end. Fatigue de l'hôpital +1.",
    c: 10,
    a: 260,
    j: 42,
    d: 0.94,
    r: 0,
    m: [["fat", 1]],
  },
  partiel: {
    s: ["smr"],
    t: "Finir la rééducation en journée",
    x: "Le patient dort chez lui et revient dans la journée. Il faut un plateau, et des transports.",
    c: 380,
    a: 210,
    j: 84,
    d: 0.88,
    r: 0.02,
    ap: "projet",
  },
  ehpad: {
    s: ["smr", "ger"],
    t: "Une convention avec les maisons de retraite",
    x: "Des places en hébergement temporaire, réservées à vos sorties.",
    c: 10,
    a: 160,
    j: 56,
    d: 0.94,
    r: 0.01,
  },
  suivi: {
    s: ["smr"],
    t: "Une équipe mobile qui suit le patient chez lui",
    x: "Un soignant et un kinésithérapeute passent pendant trois semaines.",
    c: 60,
    a: 230,
    j: 70,
    d: 0.95,
    r: -0.04,
    ap: "maison",
  },
  date: {
    s: ["med", "ger", "chir"],
    t: "Fixer la date de sortie dès l'entrée",
    x: "Examens, transport et ordonnance sont prêts le jour dit.",
    c: 15,
    a: 60,
    j: 28,
    d: 0.97,
    r: 0,
  },
  social: {
    s: ["med", "ger"],
    t: "Une assistante sociale dans le service",
    x: "Aides à domicile et dossiers partent dès la première semaine.",
    c: 0,
    a: 80,
    j: 28,
    d: 0.97,
    r: -0.01,
  },
  marche: {
    s: ["ger"],
    t: "Faire marcher chaque patient, chaque jour",
    x: "Un patient âgé perd vite ses forces au lit. Une équipe s'en charge.",
    c: 20,
    a: 110,
    j: 42,
    d: 0.95,
    r: -0.02,
  },
  raac: {
    s: ["chir"],
    t: "Récupération améliorée après chirurgie",
    x: "Boire, manger et se lever plus tôt après l'opération, avec un patient préparé.",
    c: 90,
    a: 95,
    j: 56,
    d: 0.92,
    r: 0,
  },
  appel: {
    s: ["med", "chir"],
    t: "Appeler le patient deux jours après",
    x: "Une infirmière vérifie le traitement et les douleurs. Le séjour ne change pas.",
    c: 0,
    a: 55,
    j: 14,
    d: 1,
    r: -0.03,
  },
};
/* la consigne de sortie : immédiate et gratuite. C'est la facilité */
export const CONS = [
  ["L'équipe décide", "Le patient sort quand les soignants le jugent prêt.", 1, 0],
  ["Un peu plus tôt", "Séjours plus courts de 6 %. Quatre sorties sur cent reviennent.", 0.94, 0.04],
  [
    "Libérer le lit",
    "Séjours plus courts de 13 %. Onze sorties sur cent reviennent. Confiance des soignants −2.",
    0.87,
    0.11,
  ],
];
const act = (E, b) => M.actif(E, b) && !b.som && b.s >= M.cible(b, "S") * 0.5,
  la = (E, b, k) => b.dv?.[k] && b.dv[k].f <= E.t;
/* ce que donnent ensemble les moyens en place */
function calcule(E, b) {
  let d = CONS[b.cs || 0][2],
    r = CONS[b.cs || 0][3];
  if (act(E, b))
    for (const k in b.dv || {})
      if (la(E, b, k)) {
        d *= LEV[k].d;
        r += LEV[k].r;
      }
  /* sous la borne basse de la réadaptation, le tarif baisse avec les jours qui manquent */
  b.dl = Math.max(0.55, d);
  b.dr = lim(r, 0, 0.3);
  b.dz = b.k == "smr" ? Math.min(1, (b.dl * (E.m?.los || 1)) / BORNE) : 1;
}
export const BORNE = 0.7,
  COUT = 2; // k€ pour chaque retour
export function modifs(E) {
  const m = [];
  for (const b of E.bats) {
    if (!b.ok || b.som) continue;
    for (const k in b.dv || {})
      if (la(E, b, k)) {
        m.push({ cle: "dot", v: -LEV[k].a });
        for (const [cle, v] of LEV[k].m || []) m.push({ cle, v });
      }
    if (b.cs == 2) m.push({ cle: "soi", v: -2 });
  }
  return m;
}
export function lance(E, b, k) {
  const L = LEV[k];
  if (
    !L ||
    !L.s.includes(b.k) ||
    b.dv?.[k] ||
    (L.ap && !la(E, b, L.ap)) ||
    E.argent < L.c ||
    Object.values(b.dv || {}).some((z) => z.f > E.t)
  )
    return null;
  M.verse(E, -L.c, "Durée de séjour : amélioration");
  (b.dv ??= {})[k] = { f: E.t + L.j };
  V.apprends(E, "duree");
  return `${L.t} : en place dans ${nb(Math.round(L.j / 7), "semaine")}.`;
}
export const arrete = (E, b, k) => {
  if (!b.dv?.[k]) return;
  for (const z in b.dv) if (LEV[z].ap == k) arrete(E, b, z);
  delete b.dv[k];
  calcule(E, b);
};
export function consigne(E, b, i) {
  b.cs = i;
  calcule(E, b);
  if (i) V.apprends(E, "duree");
}
/* une sortie : parfois, le patient revient par les urgences */
export function sortie(E, p, b) {
  if (!b?.dr) return;
  const n = (E.dn = (E.dn || 0) + 1);
  if (V.de1(E, "rt" + n) < b.dr) {
    (E.ret ??= []).push({
      t: E.t + 3 + V.de1(E, "rj" + n) * 18,
      k: b.k == "ger" || b.k == "smr" ? "chute" : "infection",
      b: b.id,
    });
    b.rv = (b.rv || 0) + 1;
    E.an.ret = (E.an.ret || 0) + 1;
  }
}
export function passe(E) {
  for (const b of E.bats)
    if (LITS.includes(b.k) && b.ok) {
      calcule(E, b);
      for (const k in b.dv || {})
        if (!b.dv[k].d && b.dv[k].f <= E.t) {
          b.dv[k].d = 1;
          E.ev.push(["dit", `${SERV[b.k].nom} : « ${LEV[k].t} » est en place.`]);
        }
    }
  if (E.ret?.length && !(E.pontF > E.t) && !E.nuit) {
    const L = E.ret.filter((z) => z.t <= E.t);
    if (L.length) {
      E.ret = E.ret.filter((z) => z.t > E.t);
      for (const z of L) {
        M.arrive(E, z.k);
        M.verse(E, -COUT, "Retour d'un patient sorti trop tôt");
        V.conf(E, "usa", -0.15);
        V.conf(E, "tut", -0.03);
      }
    }
  }
}
export const SAVOIR = {
  duree: [
    "Un jour gagné ne vaut que par le lit repris",
    "Un séjour plus court ne rapporte rien si le lit reste vide : le personnel et les murs sont déjà payés. Il compte quand un patient attend la place. En réadaptation, le tarif est le même dans une zone de trois semaines, puis baisse si le séjour est trop court. Un séjour complet y dure 37 jours en moyenne en France ; le jeu le ramène à une vingtaine. Préparer la sortie raccourcit un peu et évite des retours, là où une consigne sèche fait l'inverse.",
    "DREES, Les établissements de santé, édition 2026 ; ATIH, financement SMR ; revue Cochrane CD000313, 2022",
  ],
};
/* ce qu'un jour gagné apporterait ici */
function utile(E, b) {
  const n = M.places(E, b),
    o = b.oc ?? (n ? b.occ / n : 0),
    att = E.pats.filter((p) => p.et == "bloque" && p.cause == b.id).length,
    av = E.pats.filter((p) => p.b == b.id && (p.et == "bloque" || p.aval)).length;
  if (av > 2)
    return `<b>${nb(av, "patient")} ${av > 1 ? "ont" : "a"} fini ici et ${av > 1 ? "attendent" : "attend"} une place ailleurs.</b> Le séjour s'allonge à cause du service d'après.`;
  if (att)
    return `<b>${nb(att, "patient")} ${att > 1 ? "attendent" : "attend"} un lit ici.</b> Chaque jour gagné leur ouvre une place.`;
  return o > 0.85
    ? `<b>Lits occupés à ${pt(Math.min(1, o))} %.</b> Un jour gagné sera vite repris.`
    : `<b>Lits occupés à ${pt(o)} %.</b> Raccourcir maintenant viderait des lits déjà payés.`;
}
export const duree = (b) => (b.sjM ? jr(b.sjM) : "");
export function bouton(E, b) {
  return LITS.includes(b.k) && b.ok
    ? `<section><button class="bt g" data-f="dur:${b.id}">Durée de séjour<em>${duree(b) || "à mesurer"}</em></button></section>`
    : "";
}
export function fiche(E, b, entete, eur) {
  const D = SERV[b.k],
    L = Object.entries(LEV).filter((z) => z[1].s.includes(b.k)),
    enc = Object.values(b.dv || {}).some((z) => z.f > E.t),
    md = E.regles?.some((r) => r.k == "midi"),
    g = 1 - (b.dl || 1),
    pl = M.places(E, b);
  return (
    entete("Durée de séjour", D.c) +
    `<section><h3>${b.sjM ? `${jr(b.sjM)} ${D.de}` : "Encore aucun séjour terminé"}</h3>${b.sjA > 0.15 ? `<p>Dont ${jr(b.sjA)} à attendre une place ailleurs, soins terminés.</p>` : ""}<p>${utile(E, b)}</p>${g > 0.005 ? `<p>Vos moyens raccourcissent les soins de ${pt(g)} %, soit ${jr(pl * g)} de lit par jour : ${nb(Math.max(1, Math.round((pl * g) / (1 - g))), "lit")} de plus, sans bâtir.</p>` : ""}${b.dr > 0 ? `<p><b>${pt(b.dr)} sorties sur cent reviennent aux urgences.</b> Dans le jeu, chacune coûte 2 000 €.${b.rv ? ` ${nb(b.rv, "retour")} jusqu'ici.` : ""}</p>` : ""}${b.dz < 0.995 ? `<p><b>Séjours sous la borne basse : tarif réduit de ${pt(1 - b.dz)} %.</b></p>` : ""}</section>
 <section><h3>La consigne de sortie</h3><div class="sg">${CONS.map((z, i) => `<button data-sjc="${b.id}:${i}" aria-pressed="${(b.cs || 0) == i}">${z[0]}</button>`).join("")}</div><p>${CONS[b.cs || 0][1]}</p></section>
 <section><h3>Mieux préparer la sortie</h3>${act(E, b) ? "" : "<p><b>Sans la moitié de son équipe, rien de tout cela n'agit.</b></p>"}${L.map(
   ([k, A]) => {
     const z = b.dv?.[k],
       bl = A.ap && !la(E, b, A.ap),
       ef = [
         A.d < 1 ? `séjours ${pt(1 - A.d)} % plus courts` : "",
         A.r > 0
           ? `${pt(A.r)} ${A.r > 0.015 ? "retours" : "retour"} de plus sur cent sorties`
           : A.r < 0
             ? `rattrape ${pt(-A.r)} ${A.r < -0.015 ? "retours" : "retour"} sur cent sorties`
             : "",
       ]
         .filter(Boolean)
         .join(", ");
     return z
       ? `<div class="amf ${z.f <= E.t ? "ok" : ""}"><b>${A.t}</b><span>${z.f <= E.t ? eur(A.a) + " par an" : `Encore ${nb(Math.max(1, Math.ceil((z.f - E.t) / 7)), "semaine")}`}</span>${z.f <= E.t ? `<button class="bt g" data-sja="${b.id}:${k}">Arrêter</button>` : ""}</div>`
       : `<button class="bt ch g" data-sjl="${b.id}:${k}" ${bl || enc || E.argent < A.c ? "disabled" : ""}>${A.t}<small>${A.x} ${ef[0].toUpperCase() + ef.slice(1)}.<br><b>${A.c ? `${eur(A.c)}, puis ` : ""}${eur(A.a)} par an.</b>${bl ? ` D'abord : ${LEV[A.ap].t.replace(/^./, (c) => c.toLowerCase())}.` : enc ? " Un seul à la fois." : ""}</small></button>`;
   },
 ).join("")}</section>
 <section><h3>Ailleurs dans l'hôpital</h3>${md ? '<div class="amf ok"><b>Sorties préparées avant midi</b><span>En place</span></div>' : '<button class="bt g" data-regles>Sorties préparées avant midi<em>une règle de la maison</em></button>'}<button class="bt g" data-ecran="flux">Hospitalisation à domicile et places louées en ville<em>écran Flux</em></button><button class="bt g" data-b="${b.id}">Revenir au service</button></section>`
  );
}
/* tous les services d'un coup d'œil, pour l'écran des flux */
export function tableau(E) {
  const B = E.bats.filter((b) => LITS.includes(b.k) && b.ok && b.sjM);
  if (!B.length) return "";
  return `<section class="pan"><h2>La durée de séjour</h2><table class="tt"><thead><tr><th>Service</th><th>Séjour moyen</th><th>Dont attente d'une place</th><th>Lits occupés</th><th>Retours</th><th></th></tr></thead><tbody>${B.map((b) => `<tr><td>${SERV[b.k].nom}</td><td><b>${jr(b.sjM)}</b></td><td class="${b.sjA > 1 ? "m" : ""}">${b.sjA > 0.15 ? jr(b.sjA) : "aucune"}</td><td>${pt(Math.min(1, b.oc ?? 0))} %</td><td>${b.dr > 0 ? `${pt(b.dr)} sur cent` : "rares"}</td><td><button class="bt g" data-f="dur:${b.id}">Agir</button></td></tr>`).join("")}</tbody></table></section>`;
}
