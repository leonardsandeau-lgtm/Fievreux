/* L'écran : il montre l'état, il transmet les gestes. */
import * as TF from "./trafic.js";
import * as SU from "./suites.js";
import * as CAL from "./calme.js";
import * as WF from "./wifi.js";
import "./vie.js"; // en premier : elle charge les règles dans le bon ordre
import { SERV, PAT, TRI, C, N, JOUR, ALLEE, SAL, ETAPES, grille, N3 } from "./donnees.js";
import * as BA from "./bassin.js";
import * as TL from "./tel.js";
import * as IG from "./imagerie.js";
import * as RE from "./regles.js";
import * as TJ from "./trajets.js";
import * as CHA from "./chaussee.js";
import * as T3 from "./trio.js";
import { session3, CLE3 } from "./session3.js";
import * as M from "./moteur.js";
import * as CA from "./cadres.js";
import * as GP from "./grands.js";
import { monde, etages } from "./monde.js";
import { icone } from "./icones.js";
import * as V from "./vie.js";
import * as TB from "./table.js";
import * as RU from "./ruses.js";
import * as CT from "./contrat.js";
import * as DP from "./depart.js";
import * as CS from "./crises.js";
import * as VO from "./voies.js";
import * as PC from "./poste.js";
import { plan } from "./criseplan.js";
import { portrait } from "./projets.js";
import * as RF from "./rapport.js";
import * as FQ from "./fichequartier.js";
import * as QA from "./quartiers.js";
import * as ES from "./estacade.js";
import * as AP from "./appuis.js";
import * as GD from "./grande.js";
import * as RG from "./rang.js";
import * as CP from "./coop.js";
import * as CLQ from "./clinique.js";
import * as TU from "./tutoriel.js";
import * as SJ from "./duree.js";
import * as DL from "./duel.js";
import * as DU from "./duo.js";
import * as RV from "./rivaux.js";
import { lit, ecrit } from "./cles.js";
import * as LO from "./lots.js";
import * as CZ from "./curieux.js";
import * as DI from "./direct.js";
import * as QU from "./quidam.js";
import * as MJ from "./minijeux.js";
import { arcade } from "./arcade.js";
import { vif } from "./vif.js";
import { saynetes } from "./saynetes.js";
import * as CO from "./coulisses.js";
import * as CU from "./coups.js";
import * as EC from "./ecologie.js";
import * as MR from "./maire.js";
import * as AS from "./appels.js";
import * as MA from "./mairie.js";
import * as VI from "./ville.js";
import * as GE from "./gens.js";
import * as PG from "./passant.js";
import * as LV from "./leviers.js";
import * as INC from "./incendie.js";
import * as DC from "./deces.js";
import * as TE from "./terrains.js";
import * as SN from "./station.js";
import * as DE from "./demenage.js";
import * as AC from "./acces.js";
import * as EN from "./entrees.js";
import { son, muet, coupe } from "./son.js";
import * as Q from "./metier.js";
import { pupitre, ECRANS } from "./pupitre.js";
import * as NO from "./nouveau.js";
import * as POL from "./politique.js";
import * as SV from "./parties.js";
import * as RS from "./reseau.js";
import * as PL from "./poles.js";
import * as HJ from "./ambulatoire.js";
import * as LG from "./logistique.js";
import * as CH from "./chariots.js";
import * as FX from "./plans.js";
import { JARDINS, MODJ } from "./jardins.js";
import { icoJ } from "./jardinage.js";
import { tribune } from "./tribune.js";
const $ = (i) => document.getElementById(i),
  h = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
/* remplace un contenu sans détruire ce qui n'a pas changé : un clic en cours n'est jamais perdu */
const greffe = (a, b) => {
  const A = [...a.childNodes],
    B = [...b.childNodes];
  B.forEach((n, i) => {
    const o = A[i];
    if (!o) a.append(n);
    else if (o.nodeName != n.nodeName) o.replaceWith(n);
    else if (n.nodeType == 3) {
      if (o.data != n.data) o.data = n.data;
    } else {
      for (const t of [...o.attributes]) if (!n.hasAttribute(t.name) && t.name != "data-ok") o.removeAttribute(t.name);
      for (const t of n.attributes) if (o.getAttribute(t.name) != t.value) o.setAttribute(t.name, t.value);
      if (!o.hasAttribute("data-ok")) greffe(o, n);
    }
  });
  A.slice(B.length).forEach((n) => n.remove());
};
const mets = (d, s) => {
  if (d.der === s) return;
  d.der = s;
  if (E?.duo && (d.id == "fiche" || d.id == "ecran" || d.id == "but")) s = DL.explique(s);
  const t = document.createElement("template");
  t.innerHTML = TL.mots(s);
  TL.habille(t.content, d, ecr);
  greffe(d, t.content);
};
const eur = (k, s) => {
  const v = Math.abs(k),
    t =
      v >= 999.5
        ? `${(v / 1000).toLocaleString("fr", { maximumFractionDigits: v >= 99500 ? 0 : 1, minimumFractionDigits: v >= 99500 ? 0 : 1 })} M€`
        : `${Math.round(v).toLocaleString("fr")} 000 €`.replace(/^0 000 €/, "0 €").replace(/ /g, "\u00a0");
  return (k <= -0.5 ? "−" : s && k >= 0.5 ? "+" : "") + t;
};
const MOISN = [
    "Janvier",
    "Février",
    "Mars",
    "Avril",
    "Mai",
    "Juin",
    "Juillet",
    "Août",
    "Septembre",
    "Octobre",
    "Novembre",
    "Décembre",
  ],
  nb = (n, m) => `${n.toLocaleString("fr")} ${m}${n > 1 ? "s" : ""}`,
  VIT = [0, 1, 3, 8];
const CLE = "hopital-temps-reel",
  calme = matchMedia("(prefers-reduced-motion:reduce)").matches;
let vOn = 0,
  accOn = 0,
  E,
  w,
  sel = null,
  outil = null,
  vue = "",
  survolB = null,
  der = 0,
  t1 = 0,
  pose = null,
  vitA = 1,
  trait = null,
  bloque = 0;
const lis = () => {
    try {
      const s = lit(CLE);
      if (!s) return null;
      const E = M.rouvre(s);
      E.cartes = (E.cartes || []).filter((c) => V.CARTES[c.k]);
      return E;
    } catch {
      return null;
    }
  },
  garde = () => {
    if ((E.seul && !E.termine) || WF.muet) return;
    try {
      ecrit(E.tri ? CLE3 : E.duo ? DL.CLE2 : CLE, M.range(E));
    } catch {}
  };
const enc = (c) => (c == C.J ? " j" : ""),
  bat = (id) => E.bats.find((b) => b.id == id);

/* ---------- le haut : le temps et les deux compteurs */
/* le choix de vitesse des autres, écrit au-dessus de chaque bouton */ const choixV = (i) =>
  E.duo && !salonO
    ? E.tri
      ? ((l) => (l[1] ? l.map((z) => z[0][0]).join(" et ") : l[0]?.[0] || ""))(S2.vLL().filter((z) => z[1] == i))
      : S2.vL() == i
        ? E.duo.lui
        : ""
    : "";
function temps() {
  const m = M.mois(E),
    an = M.annee(E),
    N = E.nuit;
  mets(
    $("temps"),
    `<div class="d"><b>${N ? V.hh(V.heure(E)) : MOISN[m]}</b><span>${N ? "Votre nuit de garde" : vite1 ? (TL.TEL ? "Accéléré" : "Temps calme, accéléré") : TL.TEL ? `An ${an}, semaine ${M.semaine(E)}` : `Année ${an}, semaine ${M.semaine(E)}`}</span></div>${VIT.map((v, i) => `<button data-v="${i}" aria-pressed="${E.vit == i}" aria-label="${i ? `Vitesse ${DL.VITN[i]}` : "Pause"}${choixV(i) ? `, choix de ${h(choixV(i))}` : ""}" title="${i ? `Vitesse ${DL.VITN[i]}` : "Pause"}">${choixV(i) ? `<em>${h(choixV(i))}</em>` : ""}${i ? `<svg viewBox="0 0 ${8 + i * 7} 20" style="width:${8 + i * 7}px">${Array.from({ length: i }, (_, k) => `<path d="M${k * 7} 2l11 8-11 8z"/>`).join("")}</svg>` : '<svg viewBox="0 0 20 20"><path d="M3 2h5v16H3zM12 2h5v16h-5z"/></svg>'}</button>`).join("")}<button data-son aria-label="${muet() ? "Remettre le son" : "Couper le son"}" aria-pressed="false"><svg viewBox="0 0 20 20"><path d="M2 7h4l5-5v16l-5-5H2z"/>${muet() ? '<path d="M13 6.500l1.400-1.400 5 5-1.400 1.400zM18 5.100l1.400 1.400-5 5-1.400-1.400z"/>' : '<path d="M13 6h2v8h-2zM16.500 3.500h2v13h-2z"/>'}</svg></button>`,
  );
}
const vitesse = (i) => {
  if (i) vitA = i;
  E.vit = i;
  temps();
};
function comptes() {
  $("rang").hidden = !!(E.noir || E.nuit);
  mets($("rang"), RG.bouton(E, ouvert?.f == "rang", E.duo && h(E.duo.hM)));
  if (E.noir) {
    mets(
      $("comptes"),
      '<button class="no" data-f="noir"><span>Caisse</span><b>?</b></button><button class="no" data-f="noir"><span>Résultat</span><b>?</b></button>',
    );
    return;
  }
  const r = projection(),
    a = E.argent;
  mets(
    $("comptes"),
    `<button data-f="caisse" class="${a < 0 ? "m" : ""}"><span>Caisse</span><b>${eur(a)}</b></button><button data-f="resultat" class="${r < 0 ? "m" : ""}"><span>Résultat prévu</span><b>${eur(r, 1)}</b></button>`,
  );
}
/* le résultat de l'année au rythme actuel : ce qui est fait, plus le reste de l'année au rythme des huit dernières semaines */
function projection() {
  const f = M.finAnnee(E);
  return f
    ? f.rec + f.dot - f.pers - f.int - f.med - f.ch - f.am - f.fin
    : (M.resultat(E) * 364) / Math.max(7, E.t % 364);
}
const CF = {
  soi: ["Soignants", "#c22d25"],
  med: ["Médecins", "#23479a"],
  usa: ["Usagers", "#197754"],
  tut: ["ARS", "#6a3f9c"],
};
const RI = (E) => E.duo || E.riv;
const conf = () => {
  $("conf").style.visibility = $("vues").style.visibility = E.noir ? "hidden" : "";
  mets(
    $("onglets"),
    Object.entries(ECRANS)
      .filter(([k]) => NO.ouvert(E, k))
      .map(
        ([k, [t, c]]) =>
          `<button data-ec="${k}" aria-pressed="${ecr == k}" title="Touche ${c}">${t}${NO.neuf(E, k) ? '<i class="nv" title="Du nouveau ici"></i>' : ""}</button>`,
      )
      .join("") +
      (!E.duo && E.riv?.R && NO.ouvert(E, "rival")
        ? `<button data-ec="duo" class="riv" aria-pressed="${ecr == "duo"}" title="Touche D">La clinique${NO.neuf(E, "rival") ? '<i class="nv"></i>' : ""}</button>`
        : "") +
      (E.tri
        ? E.tri.L.map(
            (l, i) =>
              `<button data-riv="${i}" class="riv r${i}" aria-pressed="${ecr == "duo" && E.tri.f == i}">${h(l.lui)}<b class="${DU.moyenne(E) >= (l.R?.tt || 0) ? "g" : ""}">${l.R?.tt ?? ""}</b>${l.neg?.de == "l" || l.de ? "<i></i>" : ""}</button>`,
          ).join("")
        : E.duo
          ? `<button data-ec="duo" class="riv" aria-pressed="${ecr == "duo"}" title="Touche D">${h(E.duo.lui)}${(() => {
              const s = E.duo.sc && DU.scores(E);
              return s ? `<b class="${s[0].v >= s[1].v ? "g" : ""}">${s[0].v} à ${s[1].v}</b>` : "";
            })()}${E.duo.af.some((a) => !a.fin && (a.pr || !a.lu)) ? "<i></i>" : ""}</button>`
          : "") +
      `<button data-cf aria-expanded="${!!cOn}" class="jc" aria-label="Les quatre confiances">${Object.entries(CF)
        .map(
          ([k, [n, c]]) =>
            `<i title="${n} : ${Math.round(E.conf[k])}"><i style="height:${E.conf[k]}%;background:${c}"></i></i>`,
        )
        .join(
          "",
        )}<span>${(([k, [n]]) => `${n}<b>${Math.round(E.conf[k])}</b>`)(Object.entries(CF).sort((a, b) => E.conf[a[0]] - E.conf[b[0]])[0])}</span></button>`,
  );
  $("onglets").style.visibility = E.noir || E.nuit ? "hidden" : "";
  $("conf").hidden = !cOn || !!ecr;
  mets(
    $("conf"),
    Object.entries(CF)
      .map(
        ([k, [n, c]]) =>
          `<button data-f="c:${k}" style="--c:${c}"><i style="width:${E.conf[k]}%"></i><span>${n}<b>${Math.round(E.conf[k])}</b></span></button>`,
      )
      .join(""),
  );
};
const VUES = [
  ["", "Services"],
  ["occ", "Occupation"],
  ["fat", "Fatigue"],
  ["mar", "Marge"],
  ["flux", "Flux"],
];
/* le niveau affiché : 0 au sol, 1 en dessous. typeC : le type montré par les rubans */
let bas1 = 0,
  typeC = "";
function niveau(v) {
  if (v == bas1) return;
  if (v && (!RS.ouvertSS(E) || E.nuit || E.noir)) return;
  if (ecr) ecran(ecr);
  if (w.dedans()) sortir();
  prend(null);
  choisit(null);
  bas1 = v;
  document.body.classList.toggle("bas1", !!v);
  for (const e of ETQ.values()) e.remove();
  ETQ.clear();
  for (const e of ETS.values()) e.remove();
  ETS.clear();
  plus = 0;
  vOn = 0;
  vue = "";
  $("bas").der = null;
  barre();
  vues();
  but();
  if (!v) taille();
  if (v) {
    fiche({ f: "sous" });
  }
}
const CLES = [
  ["", "La marge du service"],
  ["rec", "Coût complet, selon les recettes"],
  ["surf", "Coût complet, selon la surface"],
  ["eff", "Coût complet, selon les effectifs"],
];
let cOn = 0,
  ecr = null,
  plus = 0;
const vues = () => {
  if (bas1 && (E.nuit || E.noir)) niveau(0);
  const loin = E.bats.filter((b) => b.k != "arb").length > 3;
  mets(
    $("vues"),
    `<button data-plus aria-expanded="${!!plus}" class="pl">${plus ? "Fermer" : "Menu"}</button>${RS.ouvertSS(E) && !plus ? `<button data-niv="${bas1 ? 0 : 1}" class="nv1" title="Touche N">${bas1 ? "Remonter" : "Niveau -1"}</button>` : ""}${!plus && loin ? `<button data-fxo aria-pressed="${vue == "flux"}" class="fl1">${vue == "flux" ? "Quitter les flux" : "Flux"}</button>` : ""}${bas1 && RS.net(E).cr.size && E.lg ? `<button data-crx class="crx"><b>${RS.net(E).cr.size}</b> ${RS.net(E).cr.size > 1 ? "croisements" : "croisement"}<em>incidents +${LG.surcroit(E)} %</em></button>` : ""}` +
      (!plus
        ? ""
        : `${loin ? `<button data-f="regles">Règles, ${(E.regles || []).length} sur ${V.emplacements(E)}</button>` : ""}${E.jo?.length ? `<button data-f="jo">Nouvelles</button>` : ""}${E.carnet?.length ? `<button data-f="carnet">Carnet, ${E.carnet.length}</button>` : ""}` +
          (loin ? `<button data-vs aria-expanded="${!!(vOn || vue)}">Colorer la carte</button>` : "") +
          (E.butF === (E.etape || 0) && (ETAPES[E.etape || 0] || E.projet)
            ? "<button data-mo>Objectif en cours</button>"
            : "") +
          (E.pem >= 0 ? "" : '<button data-tu="go">Prise en main</button>') +
          "<button data-parties>Enregistrer, ouvrir</button>" +
          (E.duo ? `<button data-env>Envoyer à ${h(E.duo.lui)}</button>` : "") +
          `<button data-rap aria-pressed="${rapide}">Temps calmes ${rapide ? "accélérés" : "normaux"}</button>` +
          `<button data-duo="${E.duo ? "menu" : "debut"}">${E.duo ? (E.tri ? "Partie à trois" : "Partie à deux") : "Jouer à plusieurs"}</button>` +
          "<button data-partie>Partie et réglages</button>" +
          (TL.TEL
            ? ""
            : `<button data-gt aria-pressed="${document.body.classList.contains("gt")}">Textes plus grands</button>`) +
          (TL.TEL
            ? `<button data-son>${muet() ? "Remettre le son" : "Couper le son"}</button><p>Fluidité : ${w?.ips() || "en cours de mesure"}${w?.ips() ? " images par seconde" : ""}</p>`
            : "") +
          VUES.filter((z) => z[0] && loin && (vOn || vue))
            .map(([k, n]) => `<button data-u="${k}" aria-pressed="${vue == k}">${n}</button>`)
            .join("")),
  );
  cles();
};
/* la clé de répartition : les couleurs changent, le résultat de l'hôpital ne bouge pas */
function cles() {
  const d = $("cle");
  d.classList.toggle("fx", vue == "flux");
  document.body.classList.toggle("fxv", vue == "flux" && !ecr);
  if (vue == "flux" && !E.noir && !E.nuit) {
    d.hidden = !!ecr;
    if (!RS.vu(E, typeC.split(":")[0])) typeC = "";
    return mets(d, FX.legende(E, typeC, bas1));
  }
  d.hidden = vue != "mar" || !!E.noir || !!E.nuit;
  if (d.hidden) return;
  if (E.cle) V.apprends(E, "cle");
  const s =
    CLES.map(([k, n]) => `<button data-cle="${k}" aria-pressed="${(E.cle || "") == k}">${n}</button>`).join("") +
    `<p>Le résultat de l'hôpital reste de ${eur(projection(), 1)}, quelle que soit la clé.</p>`;
  mets(d, s);
}
const deg = (x, a = "#197754", b = "#f0b91e", c = "#c22d25") => (x < 0.5 ? mel(a, b, x * 2) : mel(b, c, x * 2 - 1)),
  mel = (a, b, t) => {
    t = Math.max(0, Math.min(1, t));
    const f = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)),
      A = f(a),
      B = f(b);
    return (
      "#" +
      A.map((v, i) =>
        Math.round(v + (B[i] - v) * t)
          .toString(16)
          .padStart(2, "0"),
      ).join("")
    );
  };
const teinte = {
  occ: (b) => (SERV[b.k].lits ? deg((b.oc ?? 0) * 0.95) : "#8d8b85"),
  fat: (b) => (SERV[b.k].S ? deg((b.fat - 25) / 60) : "#8d8b85"),
  mar: (b) => {
    if (SERV[b.k].g != "soin") return "#8d8b85";
    const c = M.comptesDe(E, b),
      m = E.cle ? c.complet : c.marge;
    return m >= 0 ? mel("#d9d7c8", "#197754", 0.35 + m / 2500) : mel("#d9d7c8", "#c22d25", 0.35 - m / 2500);
  },
};
/* ---------- la barre de construction */
/* au-delà de neuf choix, la barre se range en trois familles */
let gpV = "";
let grp = -1;
/* les quartiers, puis ce qui attend un emplacement : tout se pose depuis ici */
const icoQ = (k) =>
  `<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="3" y="3" width="34" height="34" fill="${QA.QUA[k].c}"/>${{ rech: '<circle cx="20" cy="20" r="4" fill="#fff"/><ellipse cx="20" cy="20" rx="13" ry="5" fill="none" stroke="#fff" stroke-width="2.5"/><ellipse cx="20" cy="20" rx="5" ry="13" fill="none" stroke="#fff" stroke-width="2.5"/>', spec: '<path d="M20 7l4 9 9 1-7 6 2 10-8-5-8 5 2-10-7-6 9-1z" fill="#fff"/>', prox: '<path d="M7 20L20 8l13 12v13H7z" fill="#fff"/><rect x="17" y="23" width="6" height="10" fill="#197754"/>', urge: '<path d="M16 8h8v8h8v8h-8v8h-8v-8H8v-8h8z" fill="#fff"/>', parc: '<circle cx="20" cy="16" r="9" fill="#fff"/><rect x="18" y="22" width="4" height="11" fill="#fff"/>', eco: '<path d="M31 9C15 8 8 16 10 30c13 2 22-5 21-21z" fill="#fff"/><path d="M10 31L24 16" stroke="#7a8b1f" stroke-width="2.5"/>' }[k]}</svg>`;
const versT = (n) => {
  const [x, z] = w.noeud(E, n);
  if (ecr) ecran(null);
  sel = null;
  w.regarde(x, z, Math.max(1.15, w.cam()[0]));
  return fiche({ f: "tj:" + n });
};
const barreQ = () =>
  Object.keys(QA.QUA)
    .map((k) => {
      const p = QA.quartier(E, k),
        n = VO.niv(E, k),
        s = p?.ok ? QA.etat(p) : 0;
      return `<button data-qv="${k}" aria-pressed="${ouvert?.f == "q:" + k || (!!p && ouvert?.f == "r:" + p.id)}">${icoQ(k)}<span>${QA.QUA[k].t.replace(/^(Le |La |Les |L')/, "").replace(/^./, (c) => c.toUpperCase())}${p?.att ? "<b>à placer</b>" : s ? `<b>${["", "fragile", "près de céder", "à reprendre"][s]}</b>` : n ? `<b>niveau ${n}</b>` : ""}</span></button>`;
    })
    .join("") +
  RF.listeP(E)
    .filter((p) => p.att && !p.n)
    .map(
      (p) => `<button data-par="${p.id}">${icone("station")}<span>${GE.DOSSIERS[p.k].t}<b>à placer</b></span></button>`,
    )
    .join("");
const versQ = (k) => {
  const p = QA.quartier(E, k);
  if (ecr) ecran(ecr);
  if (p?.att) {
    parT = p.id;
    return prend("par");
  }
  if (!p) return fiche({ f: "q:" + k });
  choisit(null);
  w.regarde((p.x + RF.TP / 2) * M.T, (p.z + RF.TP / 2) * M.T, 1.9);
  fiche({ f: "r:" + p.id });
};
const GR = [
  ["Hospitaliser", ["med", "ger", "chir", "smr", "mat", "rea", "ped", "psy", "pal"]],
  ["Examiner et soigner", ["urg", "uhcd", "ima", "lab", "bloc", "hdj", "dia"]],
  ["Faire tourner", ["allee", "voie", "dep", "dem", "dim", "log", "rh", "ifsi", "arb"]],
  ["Quartiers et projets", []],
];
/* au niveau -1 : ce qu'on creuse, ce qu'on y installe, les machines */
const GRS = [
  ["Galeries", Object.keys(RS.GAL)],
  ["Locaux", ["quai", "vet", "lin", "dec", "cui", "mort", "ste"]],
  ["Machines", ["pom", "ele", "pne", "rob"]],
];
let grS = 0,
  dSS = null;
function barre() {
  if (bas1) {
    $("bas").classList.add("plein");
    if (document.body.classList.contains("bb")) {
      document.body.classList.remove("bb");
      if (w) taille();
    }
    const L = [...Object.keys(RS.GAL), ...RS.permisSS(E)],
      mo = (k) =>
        Math.max(
          0,
          GRS.findIndex((g) => g[1].includes(k)),
        ),
      G = L.length > 7;
    if (outil != dSS) {
      dSS = outil;
      if (outil) grS = mo(outil.replace(/^l:/, ""));
    }
    return mets(
      $("bas"),
      (G
        ? GRS.map(([t], i) => `<button class="gp" data-grs="${i}" aria-pressed="${grS == i}">${t}</button>`).join("")
        : "") +
        L.filter((k) => !G || mo(k) == grS)
          .map((k) => {
            const g = RS.GAL[k],
              o = g ? k : "l:" + k,
              r = !g && RS.sous(E).r.find((r) => r.k == k);
            return `<button data-o="${o}" aria-pressed="${outil == o}">${FX.icoSS(k)}<span>${g?.t || RS.LOC[k].court}<b${r ? ' class="fa"' : ""}>${r ? (E.t < r.f ? "en travaux" : "construit") : g ? `${eur(RS.prixCase(k))} la case` : eur(RS.LOC[k].cout)}</b></span></button>`;
          })
          .join("") +
        (Object.keys(RS.LOC).length > RS.permisSS(E).length
          ? `<p class="sui">Reliez d'autres services pour ouvrir de nouveaux locaux.</p>`
          : ""),
    );
  }
  $("bas").der = null;
  $("bas")
    .querySelectorAll("[data-ok]")
    .forEach((b) => b.removeAttribute("data-ok"));
  const P = M.permis(E),
    nB = E.bats.filter((b) => b.k != "arb").length,
    L = [
      ...(nB > 2 ? ["allee", "voie"] : []),
      ...(nB > 1 ? ["dep", "dem"] : []),
      ...Object.keys(SERV).filter((k) => k != "urg" && P.has(k)),
      ...(nB > 4 ? ["urg"] : []),
    ];
  const G = L.length > 11,
    mo = (k) => GR.findIndex((g) => g[1].includes(k)),
    V1 = G ? L.filter((k) => mo(k) == grp) : L;
  $("bas").classList.toggle("plein", G);
  const bb = G && grp < 0;
  if (bb != document.body.classList.contains("bb")) {
    document.body.classList.toggle("bb", bb);
    if (w) taille();
  }
  mets(
    $("bas"),
    (G
      ? GR.map(([t], i) => `<button class="gp" data-gr="${i}" aria-pressed="${grp == i}">${t}</button>`).join("")
      : "") +
      V1.map((k) => {
        const D = SERV[k],
          ok = !D || P.has(k);
        return `<button data-o="${k}" class="${ok ? "" : "f"}" aria-pressed="${outil == k}">${icone(k, k == "voie" ? VOIE[voieK].c : D?.c, k == "voie" && voieK != "amb")}<span>${D ? D.nom : nomO(k)}</span></button>`;
      }).join("") +
      (G && grp == 3 ? barreQ() : "") +
      (AC.ouvert(E) && G && grp == 1
        ? `<button data-f="heli" aria-pressed="${ouvert?.f == "heli"}">${icone("heli")}<span>Héliport</span></button>`
        : "") +
      (AC.ouvert(E) && G && grp == 2
        ? `<button data-f="acces" aria-pressed="${ouvert?.f == "acces"}">${icone("acces")}<span>Accès à l'île</span></button><button data-tjn="${TJ.pire(E)}" aria-pressed="${!!ouvert?.f?.startsWith("tj:")}"><svg viewBox="0 0 74 58" aria-hidden="true"><path d="M8 58L26 6h22l18 52z" fill="#6f7077"/><path d="M35 10h4v9h-4zM34 27h6v11h-6zM33 46h8v12h-8z" fill="#fff"/><rect x="50" y="2" width="18" height="40" fill="#262624"/><circle cx="59" cy="10" r="5" fill="#c22d25"/><circle cx="59" cy="22" r="5" fill="#f0b91e"/><circle cx="59" cy="34" r="5" fill="#2f9d6c"/></svg><span>Circulation</span></button><button data-f="station" aria-pressed="${ouvert?.f == "station"}">${icone("station")}<span>Station de métro</span></button>`
        : "") +
      (GD.ouvert(E) && G && grp == 2
        ? `<button data-f="grande" aria-pressed="${ouvert?.f == "grande"}">${icone("grande", "#44443f")}<span>Grande maison</span></button>`
        : "") +
      (GP.ouvert(E) && G && grp == 2
        ? `<button data-f="grands" aria-pressed="${ouvert?.f == "grands"}">${icone("grands", "#d06a12")}<span>Grands projets</span></button>`
        : "") +
      (CP.ouvert(E) && G && grp == 2
        ? `<button data-f="coop" aria-pressed="${ouvert?.f == "coop"}">${icone("coop", "#6a3f9c")}<span>Coopérer</span></button>`
        : "") +
      (E.mid && (!G || grp == 2)
        ? `<button data-f="lots" aria-pressed="${ouvert?.f == "lots"}">${icone("ile", "#197754")}<span>Terrains à prendre</span></button>`
        : "") +
      ["o", "n", "e"]
        .filter((c) =>
          nB < 6 || (G && grp != 2)
            ? 0
            : c == "o"
              ? !E.px && E.ile.x0 > 0
              : c == "e"
                ? !(E.mid && !E.px) && E.ile.x1 < M.RIVE(E)
                : E.ile.z0 > 0,
        )
        .map(
          (c) =>
            `<button data-i="${c}">${icone("ile", "#4fae88", c)}<span>${{ o: "Terrain à l'ouest", n: "Terrain au nord", e: "Terrain à l'est" }[c]}</span></button>`,
        )
        .join(""),
  );
}
/* les voies réservées : à qui, et de quelle couleur */
let voieK = "amb";
const VOIE = {
  amb: {
    t: "Ambulances",
    c: "#5b7fa8",
    q: "Du pont au sas des urgences sans croiser personne. Si toute la voie leur est réservée, elles roulent plus vite.",
  },
  pat: { t: "Patients", c: "#8ba3c7", q: "Les patients à pied et les brancards la choisissent, les autres l'évitent." },
  soi: { t: "Soignants", c: "#6fbfa0", q: "Les équipes rejoignent leur poste sans traverser les files." },
  pub: { t: "Public", c: "#c97ab5", q: "Les visiteurs restent loin des brancards." },
  logi: { t: "Logistique", c: "#e0b23c", q: "Repas, linge et déchets passent à l'écart des patients." },
};
const ficheVoie = () =>
  entete("Voie réservée", VOIE[voieK].c) +
  `<section><div class="jar voi">${Object.entries(VOIE)
    .filter(([k]) => k == "amb" || RS.vu(E, k))
    .map(
      ([k, v]) =>
        `<button data-vk="${k}" aria-pressed="${k == voieK}">${icone("voie", v.c, k != "amb")}<span>${v.t}</span></button>`,
    )
    .join(
      "",
    )}</div><p>${VOIE[voieK].q}</p><p>Peignez une allée ou un terrain libre. Repassez sur la voie pour la rendre commune à tous. Si aucun autre chemin n'existe, les autres l'empruntent quand même.</p><dl class="cq"><dt>Une case déjà pavée</dt><dd>${eur(M.MARQUE)}</dd><dt>Une case neuve</dt><dd>${eur(M.MARQUE + ALLEE)}</dd></dl></section>`;
/* la fiche avant de payer : surface, équipes, coût annuel, effet attendu */
let achT = "prom",
  achN = 4,
  achC = "libre",
  p2x = null;
let parT = 0,
  esT = null;
function ficheOutil(k) {
  if (k == "par") {
    const p = RF.listeP(E).find((p) => p.id == parT),
      D = GE.DOSSIERS[p?.k];
    return D
      ? entete(D.t, D.par.c) +
          RF.image(E, p.k, p) +
          `<section><p>${D.x}</p><p><b>Cliquez sur la carte : il faut un carré libre de ${RF.TP} cases sur ${RF.TP}.</b> Une fois posé, il ne se déplace plus.</p>${p.n ? `<p id="lieuq">Il aime avoir à moins de quatre cases : ${QA.ditLieu(QA.lieu(E, p.k.slice(2), -99, -99)).replace(/^.*Il manque /, "")}</p>` : ""}</section>`
      : "";
  }
  if (k == "dep") return ficheDep();
  if (k == "dem")
    return (
      entete("Démolir", "#8f1f19") +
      "<section><p><b>Cliquez sur un bâtiment, un jardin ou une allée.</b></p><p>Rien ne disparaît sans votre confirmation, sauf les allées et les jardins.</p></section>"
    );
  if (k == "vente") return TE.ficheOutil(E, achT, entete, eur, achN, achC);
  if (k == "station") return SN.ficheOutil(E, entete);
  if (k.startsWith("en:")) return EN.ficheOutil(E, k.slice(3), p2x, entete, eur);
  if (k == "pont2") return AC.ficheOutil(E, p2x, entete, eur);
  if (k == "arb" && M.permis(E).has(k))
    return (
      entete("Jardin", SERV.arb.c) +
      `<section>${choixJ(modJ)}<button class="bt" data-jr>Pivoter<em>touche T</em></button><dl class="cq"><dt>Une case</dt><dd>${eur(SERV.arb.cout)}</dd><dt>Entretien</dt><dd>${eur(SERV.arb.ch)} par an</dd></dl><p>Cliquez sur un jardin planté pour le changer, le tourner ou l'enlever.</p></section>`
    );
  if (RS.estGal(k) || k[1] == ":") return FX.ficheOutilSS(E, k, entete, eur);
  const D = SERV[k],
    P = M.permis(E);
  if (k == "voie") return ficheVoie();
  if (k == "allee")
    return (
      entete("Allée", "#8d8b85") +
      `<section><p>Tracez en gardant le bouton appuyé. Les patients marchent, et le trajet compte dans leur attente.</p><p>Un clic sur une allée existante l'enlève.</p><dl class="cq"><dt>Une case</dt><dd>${eur(ALLEE)}</dd></dl></section>`
    );
  if (!P.has(k)) {
    const i = ETAPES.findIndex((e) => e.ouvre.includes(k));
    return (
      entete(D.nom, D.c) + `<section><p>${D.quoi}</p><p><b>Disponible à l'étape « ${ETAPES[i].t} ».</b></p></section>`
    );
  }
  const an = D.S * SAL.S + D.M * SAL.M + D.ch;
  return (
    entete(D.nom, D.c) +
    `<section><p>${D.quoi}</p><dl class="cq">${D.lits ? `<dt>Capacité</dt><dd>${D.lits} ${D.unite}</dd>${BA.compte(k) ? `<dt>Vos patients en rempliraient</dt><dd>${BA.remplis(E, k)[k] ? `environ ${BA.remplis(E, k)[k]}` : k == "chir" ? "aucun sans bloc" : "aucun pour l'instant"}</dd>` : ""}` : ""}<dt class="t">Construction, une fois</dt><dd class="t">${eur(D.cout)}</dd><dt>À la signature</dt><dd>${eur(M.acompte(D.cout))}</dd>${versement(D.cout, D.j / 2)}${D.S ? `<dt class="t">Fonctionnement, chaque année</dt><dd class="t">${eur(an)}</dd><dt>Équipe</dt><dd>${nb(D.S, "soignant")}${D.M ? `, ${nb(D.M, "médecin")}` : ""}</dd>` : D.ch ? `<dt class="t">Fonctionnement, chaque année</dt><dd class="t">${eur(D.ch)}</dd>` : ""}<dt>Chantier</dt><dd>${nb(Math.ceil(D.j / 7), "semaine")}</dd>${D.ars ? `<dt>Accord de l'ARS</dt><dd>${M.accord(E, k) > E.t ? nb(Math.ceil((M.accord(E, k) - E.t) / 7), "semaine") : "obtenu"}</dd>` : ""}</dl>${dossier(outil, D)}${M.peutBatir(E, D.cout) ? `<p>${(M.LIENS[k] || []).length ? `Placez ce service près de : ${M.LIENS[k].map((z) => SERV[z].nom.replace(/^./, (c) => c.toLowerCase())).join(", ")}. Un trajet long garde une place occupée au départ et à l'arrivée.` : "Choisissez un emplacement sur l'île."} L'allée se trace seule.</p>${E.argent - M.reste(E) - D.cout < 0 ? `<p><b>Une fois tout versé, la caisse sera à ${eur(E.argent - M.reste(E) - D.cout)}.</b></p>` : ""}` : manqueArgent(M.manque2(E, D.cout))}</section>`
  );
}
/* le dossier d'autorisation : reçu deux fois par an, et déposable avant le premier mur */
function dossier(k, D) {
  if (!M.AFENETRE.has(k) || E.dos?.[k] != null) return "";
  const f = M.fenetre(E),
    mo = (t) => MOISN[Math.floor(((t % 364) / 364) * 12)].toLowerCase();
  return f.ouverte
    ? `<button class="bt" data-dos="${k}" ${E.argent >= 60 ? "" : "disabled"}>Déposer le dossier maintenant<em>60 000 €</em></button><p>La fenêtre se ferme dans ${nb(Math.ceil((f.a - E.t) / 7), "semaine")}. L'instruction avance pendant que vous préparez le chantier.</p>`
    : `<p><b>Prochaine fenêtre de dépôt en ${mo(f.de)}.</b> Un service bâti sans accord reste vide.</p>`;
}
const entete = (t, c) =>
  `<header class="${enc(c)}" style="--c:${c}"><h2>${t}</h2><button data-x aria-label="Fermer">✕</button></header>`;
/* pas assez en caisse : l'emprunt est proposé là où l'on en a besoin, avec ce qu'il coûtera */
function manqueArgent(m) {
  if (E.gel) return "<p><b>Les chantiers sont gelés tant que la caisse reste sous −1,5 M€.</b></p>";
  const c = M.capEmprunt(E),
    v = [2000, 5000].find((x) => x >= m);
  const R = M.reste(E);
  return (
    `<p><b>Il manque ${eur(m)} en caisse.</b>${R ? ` Sur ${eur(E.argent)}, ${eur(R)} sont réservés aux chantiers en cours.` : ""}</p>` +
    (v && v <= c
      ? `<button class="bt j" data-e="${v}">Emprunter ${eur(v)}<em>${eur(M.annuite(v))} / an</em></button><p>Remboursé en vingt ans. Un service vide laisse l'annuité à votre charge.</p>`
      : `<p>La banque prête au plus ${eur(c)} aujourd'hui. Attendez quelques mois de recettes.</p>` +
        '<button class="bt g" data-moyb>Trouver des moyens</button>')
  );
}
/* ---------- la fiche d'un service */
/* ---------- un service en sommeil : ce qu'il coûte encore, et ses trois suites possibles */
let convO = 0;
function ficheSommeil(b, D) {
  const L = M.possibles(E, b),
    v = M.vide(E, b),
    j = E.t - b.somT;
  return `<section><h3>${b.som == 2 ? "En sommeil" : "Fermeture en cours"}</h3><p>${b.som == 2 ? `Plus d'équipe, un cinquième des charges fixes. L'emprunt et l'amortissement courent toujours.` : `Les admissions sont arrêtées. ${nb(b.occ, "patient")} ${b.occ > 1 ? "terminent leur séjour" : "termine son séjour"}, puis l'équipe partira vers les postes vides.`}</p>${D.g == "tech" && ["ima", "lab"].includes(b.k) ? `<p>La clinique d'en face fait les examens à votre place : ${Math.round(M.ACTE[b.k] * 1000)} € l'acte, et trois heures de plus par patient.</p>` : ""}${D.ars ? `<p><b>${b.cad ? "L'autorisation de l'ARS est caduque. Rouvrir demandera un nouveau dossier." : `Après six mois de sommeil, l'autorisation de l'ARS est perdue. Il reste ${nb(Math.max(1, Math.ceil((182 - j) / 7)), "semaine")}.`}</b></p>` : ""}<button class="bt" data-a="reveil">Rouvrir<em>${nb(SERV[b.k].S * b.niv, "soignant")} à réunir</em></button>${
    L.length
      ? `<button class="bt g" data-a="conv" aria-expanded="${convO == b.id}">Reconvertir le bâtiment</button>${
          convO == b.id
            ? `${v ? "" : "<p>Le bâtiment doit d'abord se vider.</p>"}${L.map((k) => {
                const c = M.prixConv(b, k);
                return `<button class="bt ch g" data-conv="${k}" ${v && M.peutBatir(E, c) ? "" : "disabled"}>${SERV[k].nom}<small>${eur(c)}, ${nb(Math.ceil(SERV[k].j / 14), "semaine")} de travaux${SERV[k].lits ? `, ${SERV[k].lits * Math.min(b.niv, SERV[k].nivs)} ${SERV[k].unite}` : ""}.${SERV[k].ars ? " Autorisation de l'ARS nécessaire." : ""}</small></button>`;
              }).join("")}`
            : ""
        }`
      : ""
  }</section>`;
}
/* ---------- les jardins : le modèle, l'orientation, et le bouton pour l'enlever */
let modJ = "banc",
  rotJ = 0;
const choixJ = (mod) =>
  `<div class="jar">${Object.entries(JARDINS)
    .map(([k, z]) => `<button data-jm="${k}" aria-pressed="${k == mod}">${icoJ(k)}<span>${z.nom}</span></button>`)
    .join("")}</div><p>${JARDINS[mod].quoi}</p>`;
const ficheJardin = (b) =>
  entete(JARDINS[MODJ(b)].nom, SERV.arb.c) +
  `<section>${b.ok ? "" : `<p><b>Plantation, encore ${nb(Math.max(1, Math.ceil(b.ch.f - E.t)), "jour")}.</b></p>`}${choixJ(MODJ(b))}<button class="bt" data-jr>Pivoter<em>touche T</em></button><button class="bt g" data-a="dep">Déplacer<em>${eur(DE.prix(b))}</em></button><button class="bt g" data-a="dem">Enlever<em>touche Suppr</em></button></section>`;
const pivote = () => {
  const b = ouvert?.b && bat(ouvert.b);
  if (outil == "arb") {
    rotJ = (rotJ + 1) % 4;
    pose = null;
    if (posC) bouge(posC);
    fiche();
  } else if (b?.k == "arb") {
    b.rot = ((b.rot || 0) + 1) % 4;
    son("pose");
  } else return 0;
  return 1;
};
const enleveJ = (b) => {
  if (b?.k != "arb" || M.cede(E, b) == null) return 0;
  choisit(null);
  comptes();
  son("pose");
  dit("Jardin enlevé. La case est libre.");
  return 1;
};
/* déplacer et démolir : toujours en haut de la fiche, avant les comptes */
function actes(b) {
  const n = DE.empecheDem(b);
  if (b.dep)
    return `<section><p><b>Déménagement dans ${nb(Math.max(1, Math.ceil((b.dep.f - E.t) / 7 - 0.01)), "semaine")}.</b> Le service travaille ici jusqu'au dernier jour.</p><button class="bt g" data-a="resteici">Arrêter le déménagement</button></section>`;
  if (b.dem)
    return `<section><p><b>Démolition demandée.</b> Elle commence après la sortie du dernier patient.</p><button class="bt g" data-a="reveil">Garder ce bâtiment</button></section>`;
  return `<section class="act">${b.ok && !b.ch ? '<button data-a="dep">Déplacer</button>' : ""}${b.k == "urg" || (n && b.ok) ? "" : `<button data-a="dem">${b.ok ? "Démolir" : "Abandonner le chantier"}</button>`}</section>`;
}
/* le bâtiment à déplacer ; 0 tant qu'il n'est pas choisi */
let depB = 0;
function commenceDep(b) {
  const n = b.k == "arb" || !b.ok || b.dep ? DE.empecheDep(E, b) : "";
  if (n) {
    son("refus");
    return dit(n);
  }
  prend(null);
  depB = b.id;
  prend("dep");
}
function ficheDep() {
  const b = depB && bat(depB);
  if (!b)
    return (
      entete("Déplacer", "#1d4b8f") +
      "<section><p><b>Cliquez sur le bâtiment ou le jardin à déplacer.</b></p></section>"
    );
  const D = SERV[b.k],
    c = DE.prix(b);
  if (b.k == "arb")
    return (
      entete("Déplacer le jardin", D.c) +
      `<section><p><b>Cliquez sur une case libre.</b></p><dl class="cq"><dt>Prix</dt><dd>${eur(c)}</dd></dl></section>`
    );
  return (
    entete(D.nom, D.c) +
    `<section><p><b>Cliquez sur le nouvel emplacement.</b></p><dl class="cq"><dt class="t">Déménagement, démolition comprise</dt><dd class="t">${eur(c)}</dd><dt>À la signature</dt><dd>${eur(M.acompte(c))}</dd>${versement(c, DE.duree(b) / 2)}<dt>Chantier</dt><dd>${nb(Math.ceil(DE.duree(b) / 7), "semaine")}</dd></dl><p>Le service continue ici pendant les travaux. Il déménage avec ses patients, puis l'ancien bâtiment est démoli.</p>${M.peutBatir(E, c) ? "" : manqueArgent(M.manque2(E, c))}</section>`
  );
}
function demandeDem(b) {
  if (b.k == "arb") return enleveJ(b);
  const n = DE.empecheDem(b);
  if (n) {
    son("refus");
    return dit(n, 7000);
  }
  const v = M.vide(E, b),
    nom = SERV[b.k].nom;
  demande(
    b.ok ? "Démolir ce bâtiment ?" : "Abandonner ce chantier ?",
    b.ok
      ? `${nom} : ${v ? "il disparaît tout de suite" : "les admissions s'arrêtent, et les travaux attendent le départ du dernier patient"}. Vous l'aviez payé ${eur(b.val > 1 ? b.val : SERV[b.k].cout)}, la revente du matériel rapporte ${eur(M.reprise(b))}. L'équipe rejoint les postes vides. Vous aurez deux semaines de jeu pour revenir en arrière.`
      : `${nom} : ce qui est déjà payé est perdu. Le second versement n'est pas dû.`,
    b.ok ? "Démolir" : "Abandonner",
    () => {
      const x = DE.demolit(E, b);
      prend(null);
      if (!x) return dit("C'est impossible pour l'instant.");
      if (x[0] == "fait") {
        choisit(null);
        comptes();
        son("pose");
        dit(
          b.ok
            ? `Le bâtiment est démoli. La revente du matériel rapporte ${eur(x[1])}.`
            : "Le chantier est abandonné. Le terrain est libre.",
        );
      } else {
        choisit(b.id);
        dit(`${nom} : ${nb(x[1], "patient")} ${x[1] > 1 ? "doivent" : "doit"} encore sortir.`);
      }
    },
  );
}
/* le clic, outil en main. id : le bâtiment touché */
function toucheDep(c, id) {
  const b = depB && bat(depB);
  if (!b) {
    const z = surBat(c, id);
    return z ? commenceDep(z) : dit("Cliquez sur un bâtiment ou un jardin.");
  }
  if (!c) return;
  const [x, z] = coin(b.k, c);
  if (!M.peutPoser(E, b.k, x, z) || (b.k != "arb" && !M.trace(E, b.k, x, z))) {
    son("refus");
    return dit("La place manque ici. Il faut un terrain libre, relié à une allée.");
  }
  prudent(DE.prix(b), DE.duree(b) / 2, () => {
    if (!DE.deplace(E, b, x, z)) {
      son("refus");
      return dit(DE.empecheDep(E, b) || "La place manque ici.");
    }
    prend(null);
    comptes();
    son("pose");
    choisit(b.id);
    if (b.k == "arb") dit("Le jardin a changé de place.");
  });
}
const surBat = (c, id) => bat(id) || (c && E.bats.find((b) => b.id == -M.caseA(E, ...c))) || null;
function toucheDem(c, id) {
  const b = surBat(c, id);
  if (b) return demandeDem(b);
  if (c && M.enleve(E, ...c)) {
    pose = null;
    son("pose");
    return;
  }
  dit("Cliquez sur un bâtiment, un jardin ou une allée.");
}
let posC = null;
function ficheBat(b) {
  if (b.k == "arb") return ficheJardin(b);
  const D = SERV[b.k],
    n = M.baties(b),
    pl = M.places(E, b),
    pq = M.chaine(E, b),
    mS = Math.max(0, M.cible(b, "S") - b.s),
    mM = Math.max(0, M.cible(b, "M") - b.m);
  let s =
    entete(D.nom, D.c) +
    (entrable(b) && w.dedans()?.id != b.id
      ? `<button class="ent" data-entrer="${b.id}">Entrer dans le bâtiment</button>`
      : "") +
    actes(b);
  if (!b.ok) {
    const r = Math.ceil((b.ch.f - E.t) / 7);
    return (
      s +
      `<section><h3>Chantier, encore ${nb(r, "semaine")}</h3>${b.ars ? `<p>Autorisation de l'ARS dans ${nb(Math.ceil((b.ars - E.t) / 7), "semaine")}.</p>` : ""}<p>Le recrutement commence trois semaines avant l'ouverture : ${nb(D.S, "soignant")}${D.M ? `, ${nb(D.M, "médecin")}` : ""}.</p>${M.relie(E, b) ? "" : "<p><b>Aucune allée ne mène encore au pont.</b></p>"}</section>`
    );
  }
  if (b.som) return s + ficheSommeil(b, D);
  const cv = b.k == "urg" ? M.convertis(E, b) : 0;
  /* l'hôpital de jour montre ses fauteuils dans sa propre image */
  if (n && !(b.k == "hdj" && E.hj)) {
    s += `<section><h3>${b.k == "ima" ? Math.round(IG.occupe(E, b, pl) * pl) : b.occ} ${D.unite == "lits" ? "patients" : b.k == "ima" ? "occupées" : "en cours"}, ${pl} ${D.unite} qui peuvent servir</h3><div class="lits">${Array.from({ length: n }, (_, i) => `<i class="${i < (b.k == "ima" ? Math.round(IG.occupe(E, b, pl) * pl) : b.occ) ? "o" : i < pl ? "" : i < pl + cv ? "a" : i < b.ouv ? "x" : "f"}"></i>`).join("")}</div><p class="leg"><span><i class="o"></i>occupé</span><span><i></i>prêt</span>${cv ? `<span><i class="a"></i>en fauteuils</span>` : ""}<span><i class="x"></i>sans équipe</span><span><i class="f"></i>fermé</span></p>${BA.compte(b.k) ? `<p>En moyenne, ${Math.round((b.oc ?? b.occ / Math.max(1, pl)) * pl)} lits servent.</p>` : ""}${b.garde > 0 && E.t < E.gardeFin ? `<p><b>${nb(b.garde, "lit")} ${b.garde > 1 ? "gardés vides" : "gardé vide"} pour la grippe.</b></p>` : ""}</section>`;
  }
  if (b.k == "urg") {
    s += `<section><button class="bt g" data-f="parcours">Comment circule un patient ?</button></section>`;
    const F = M.fauteuils(E, b),
      L = [1, 2, 3, 4, 5].map((g) => [g, b.file.filter((p) => p.tri == g).length]);
    s += `<section><h3>${b.file.length ? `${nb(b.file.length, "personne")} devant la porte` : "Personne devant la porte"}</h3>${
      b.file.length
        ? `<div class="f5">${L.filter((z) => z[1])
            .map(
              ([g, n]) =>
                `<span style="background:${TRI[g][0]};color:${g == 3 ? "#262624" : "#fff"};flex:${n}" title="Niveau ${g}, ${TRI[g][1]}"><b>${n}</b>niveau ${g}</span>`,
            )
            .join("")}</div>`
        : ""
    }${F ? `<p>Circuit assis : ${b.ass || 0} fauteuils occupés sur ${F}.</p>` : ""}<button class="bt g" data-tri5>Régler le tri et les deux circuits</button></section>`;
  }
  if (b.k == "ima" && b.ok) s += IG.fiche(E, b, eur);
  if (b.k == "hdj") s += HJ.fiche(E, b, eur);
  s += PL.fiche(E, b);
  s += SJ.bouton(E, b);
  s += AP.fiche(E, b, eur);
  if (b.acc?.length)
    s += `<section>${b.acc.map(([t, a]) => `<p><b>${t}</b>, depuis l'année\u00a0${a}.</p>`).join("")}</section>`;
  /* rien ne bloque tant que des lits prêts restent libres */
  if (pq.length && !(D.lits && D.g == "soin" && pl - b.occ > 1 && !b.file.length))
    s += `<section class="pq"><h3>D'où vient le blocage, sur deux semaines</h3><ol>${pq
      .map((z) => {
        const d = bat(z.b);
        return `<li><button data-b="${z.b}"><b>${SERV[d.k].nom}</b>${h(z.t)}</button></li>`;
      })
      .join("")}</ol></section>`;
  s += "<section>";
  if (n)
    s += `<div class="rg"><span>${D.unite[0].toUpperCase() + D.unite.slice(1)} à ouvrir</span><button data-l="-1" aria-label="Fermer">−</button><b>${b.ouv}</b><button data-l="1" aria-label="Ouvrir">+</button></div>`;
  if (D.S)
    s += `<dl class="cq"><dt>Soignants</dt><dd class="${mS ? "m" : ""}">${b.s}${b.is ? ` + ${b.is} intérim` : ""} / ${M.cible(b, "S")}</dd>${D.M ? `<dt>Médecins</dt><dd class="${mM ? "m" : ""}">${b.m}${b.im ? ` + ${b.im} intérim` : ""} / ${M.cible(b, "M")}</dd>` : ""}<dt>Fatigue</dt><dd class="${b.fat > 65 ? "m" : ""}">${Math.round(b.fat)} %</dd></dl>${mS || mM || b.int ? `<button class="bt g" data-a="prio" aria-pressed="${!!b.prio}">Recruter ici d'abord</button><button class="bt g" data-a="int" aria-pressed="${!!b.int}">Intérim<em>${b.int ? eur(((b.is * SAL.S + b.im * SAL.M) * 2.1) / 12) + " / mois" : "double tarif"}</em></button>` : ""}`;
  const vq = M.versQui(E, b);
  if (vq)
    s += `<button class="bt g" data-a="prete">Prêter trois soignants ${SERV[vq.k].de}<em>fatigue +6</em></button>`;
  if (D.g == "soin") {
    const c = M.comptesDe(E, b);
    s += `<h3>Sur un an, au rythme actuel</h3><dl class="cq"><dt>Recettes des séjours</dt><dd>${eur(c.rec)}</dd><dt>Dépenses du service</dt><dd>${eur(-c.dir)}</dd><dt class="t">Marge du service</dt><dd class="t ${c.marge < 0 ? "m" : "p"}">${eur(c.marge, 1)}</dd><dt>Sa part des frais communs, dotations déduites</dt><dd>${eur(c.complet - c.marge, 1)}</dd><dt class="t">Résultat en coût complet</dt><dd class="t ${c.complet < 0 ? "m" : "p"}">${eur(c.complet, 1)}</dd></dl>${c.marge > 0 && c.complet < 0 ? `<p>Le service paraît en déficit, mais il paie une partie des frais communs. Le fermer coûterait à l'hôpital au moins ${eur(c.marge)} par an.</p>` : ""}`;
  }
  if (b.niv < D.nivs && D.lits)
    s += b.ch
      ? `<p><b>Extension en chantier, encore ${nb(Math.ceil((b.ch.f - E.t) / 7), "semaine")}.</b></p>`
      : `<button class="bt" data-a="plus" ${M.peutBatir(E, M.coutTotal(b.k, 2)) ? "" : "disabled"}>Construire un niveau, ${D.lits} ${D.unite} de plus<em>${eur(M.coutTotal(b.k, 2))}</em></button><p>${enDeux(M.coutTotal(b.k, 2), D.j * 0.3)}</p>` +
        (M.peutBatir(E, M.coutTotal(b.k, 2)) ? "" : manqueArgent(M.manque2(E, M.coutTotal(b.k, 2))));
  s += `<button class="bt g" data-fac="${b.id}">Changer la façade</button>`;
  if (b.k != "urg" && !b.ch && !b.dep)
    s += `<button class="bt ch g" data-a="dort">Mettre en sommeil<small>Jusqu'à ${eur(M.economie(E, b))} de dépenses en moins par an. Vous pourrez rouvrir ou reconvertir.</small></button>`;
  if (b.k == "urg") s += ficheAmb() + ficheHel();
  return s + "</section>";
}
function ficheAmb() {
  const L = M.voieAmb(E, 1);
  if (!L) return "";
  const p = M.prixVoie(E, L);
  return `<button class="bt ch g" data-a="vamb" ${E.argent >= p ? "" : "disabled"}>Tracer la voie des ambulances<small>${eur(p)}, ${nb(L.length, "case")}. Aujourd'hui, elles partagent l'allée avec les piétons.</small></button>`;
}
function ficheHel() {
  return AC.ouvert(E) || E.heli
    ? `<button class="bt g" data-f="heli">Héliport${E.heli ? "" : `<em>${M.peutHel(E) ? "à construire" : `${M.ouvertsH(E)} services sur ${M.SEUILHEL}`}</em>`}</button>`
    : "";
}
/* ---------- un patient : ce qu'il a, d'où il vient, ce qu'il attend. Personnages inventés */
const PREN = [
    "Jeanne",
    "Karim",
    "Lucette",
    "Mamadou",
    "Inès",
    "Paul",
    "Fatou",
    "Yvonne",
    "Hugo",
    "Linh",
    "Samir",
    "Colette",
    "Noé",
    "Awa",
    "Gérard",
    "Sofia",
    "Marcel",
    "Leïla",
    "Anne",
    "Ibrahim",
    "Odile",
    "Théo",
    "Rosa",
    "Denis",
  ],
  AGE = {
    chute: [78, 17],
    naissance: [23, 16],
    coeur: [52, 30],
    hanche: [62, 24],
    cataracte: [60, 28],
    chimio: [38, 40],
    bilan: [45, 35],
    enfant: [1, 8],
    fin: [56, 38],
    crise: [18, 50],
    malaise: [34, 50],
  };
const ident = (p) => {
    const [a, n] = AGE[p.k] || [18, 68];
    return `${PREN[(p.id * 7) % PREN.length]}, ${a + ((p.id * 13) % n)} ans`;
  },
  duree = (j) =>
    j < 1 / 24
      ? `${Math.max(5, Math.round(j * 288) * 5)} minutes`
      : j < 1.2
        ? nb(Math.round(j * 24), "heure")
        : nb(Math.round(j), "jour");
function fichePatient(p) {
  const P = PAT[p.k],
    b = bat(p.b) || bat(p.dest),
    s = p.e[p.i + 1],
    H = (p.h || []).filter((z) => bat(z[0])),
    ou = p.dc
      ? `Décès constaté ${b ? SERV[b.k].de : ""}. ${DC.voie(E, b) ? "La chambre mortuaire est prévenue." : "Le corps reste dans la chambre jusqu'à l'arrivée des pompes funèbres."}`
      : p.et == "file"
        ? `Attend devant la porte ${SERV[b.k].de} depuis ${duree(p.w)}.`
        : p.et == "marche"
          ? p.sort
            ? {
                guéri: "Rentre à la maison.",
                parti: "Repart sans avoir vu de médecin.",
                transféré: `Part vers un autre hôpital : il aurait fallu une place ${p.manq ? SERV[p.manq].de : "ici"}.`,
              }[p.fin] || "Quitte l'hôpital."
            : `En chemin, ${b ? SERV[b.k].de : ""}.`
          : p.et == "bloque"
            ? `Soins terminés ici. Attend une place ${s ? SERV[s[0]].de : "ailleurs"} depuis ${duree(p.w)}.`
            : p.aval
              ? "Pourrait sortir, mais aucun service de réadaptation ne l'attend."
              : `Soins en cours ${b ? SERV[b.k].de : ""}, encore ${duree(Math.max(0.01, p.f))}.`;
  return (
    entete(ident(p), P.col == "#ffffff" ? "#44443f" : P.col) +
    `<section><p class="gr">${P.nom}. ${ou}</p>${p.tri ? `<p class="n5l"><i class="n5" style="background:${TRI[p.tri][0]};color:${p.tri == 3 ? "#262624" : "#fff"}">${p.tri}</i>${TRI[p.tri][1]}. ${p.siege ? "Place assise, dans un fauteuil." : p.et == "file" ? `À voir avant : ${TRI[p.tri][2]}.` : ""}</p>` : ""}${H.length ? `<h3>Son trajet</h3><dl class="cq">${H.map(([i, t, w, h1], k) => `<dt>${SERV[bat(i).k].nom}${h1 ? ", faute de lit dans son service" : ""}</dt><dd class="${w > 0.17 ? "m" : ""}">${w > 0.02 ? `${duree(w)} d'attente` : "sans attendre"}</dd>`).join("")}</dl>` : ""}${
      p.dc
        ? ""
        : p.et != "bloque" && !p.sort && s && !M.permisLa(E, s[0])
          ? `<p><b>Ensuite : ${SERV[s[0]].nom.replace(/^./, (c) => c.toLowerCase())}, qui n'existe pas ici. ${["ima", "lab"].includes(s[0]) ? "Le diagnostic sera plus long, ou se fera ailleurs." : "Cette personne partira vers un autre hôpital."}</b></p>`
          : p.et != "bloque" && !p.sort && s
            ? `<p>Ensuite : ${p.e
                .slice(p.i + 1)
                .map((z) => SERV[z[0]].nom.replace(/^./, (c) => c.toLowerCase()))
                .join(", puis ")}.</p>`
            : ""
    }${p.et == "bloque" && p.cause && bat(p.cause) ? `<button class="bt" data-b="${p.cause}">Voir ce qui bloque ${SERV[bat(p.cause).k].de}</button>` : ""}</section>`
  );
}
/* ---------- l'intérieur d'un service */
const entrable = (b) => b && b.k != "arb" && b.ok && !b.ch;
function entrer(id, e = 0) {
  const b = bat(id);
  if (!entrable(b) || E.nuit?.q) return dit("On entre une fois le chantier terminé.");
  prend(null);
  w.entre(id, e);
  document.body.classList.add("dedans");
  choisit(TL.TEL ? null : id);
  dedans();
}
function sortir() {
  w.sortDe();
  document.body.classList.remove("dedans");
  dedans();
}
function dedans() {
  const d = $("dedans"),
    I = w.dedans();
  d.hidden = !I;
  if (!I) return;
  const b = bat(I.id);
  if (!entrable(b)) return sortir();
  const D = SERV[b.k],
    et = etages(b.k, b.niv);
  mets(
    d,
    `<button data-sortir>Sortir</button>${et > 1 ? Array.from({ length: et }, (_, i) => `<button data-et="${i}" aria-pressed="${I.e == i}">${i ? `Étage ${i}` : "Rez-de-chaussée"}</button>`).join("") : ""}<p>${D.S ? `${I.nt || 0} ${I.nt > 1 ? "soignants présents" : "soignant présent"} sur une équipe de ${b.s} : un poste tenu jour et nuit demande six agents.` : ""}${D.lits && D.g == "soin" ? " Repère jaune : soins terminés, attend une place." : ""}</p>${D.g == "soin" && D.lits ? `<button data-mat="${b.id}" ${E.t < (E.mat0 ?? -99) + 28 ? "disabled" : ""}>Passer la matinée ici</button>` : ""}`,
  );
}
/* ---------- comprendre un compteur */
function ficheRegles() {
  const L = E.regles || [],
    n = V.emplacements(E);
  return (
    entete("Les règles de la maison", "#152a63") +
    `<section><p class="gr">${n > L.length ? `Encore ${n - L.length} à choisir.` : n < 4 ? "Une règle de plus sera possible l'an prochain." : "Pour en ajouter une, il faut en abandonner une."} Un hôpital ne tient que quelques habitudes à la fois.</p>${Object.entries(
      V.REGLES,
    )
      .filter(
        ([k]) =>
          (E.regles || []).some((z) => z.k == k) ||
          ((k != "pool" || !E.pool) && (k != "ambu" || E.bats.some((b) => b.k == "bloc" && b.ok))),
      )
      .map(([k, r]) => {
        const a = L.find((z) => z.k == k),
          j = a && 28 - (E.t - a.t0);
        return `<button class="bt ch g" data-re="${k}" aria-pressed="${!!a}" ${!a && L.length >= n ? "disabled" : ""}>${r.t}<small>${r.e}${r.c ? ` ${r.c} 000 € par an.` : ""}${a && j > 0 ? ` Commence dans ${nb(Math.ceil(j), "jour")}.` : ""}</small></button>`;
      })
      .join("")}</section>`
  );
}
function ficheTransf() {
  const L = Object.entries(E.manq || {})
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);
  return (
    entete("Ceux qui repassent le pont", "#44443f") +
    `<section><p class="gr">${L.length ? "Voici la place qui leur manquait, depuis votre arrivée." : "Personne n'est encore parti faute de place."}</p><dl class="cq">${L.map(([k, n]) => `<dt>${SERV[k].nom}</dt><dd>${n.toLocaleString("fr")}</dd>`).join("")}</dl></section>`
  );
}
/* le second versement, annoncé avant de signer */
function versement(c, d) {
  const s = M.second(E, c, d);
  return `<dt>Le ${s.le}</dt><dd>${eur(s.m)}</dd>${s.ca == null ? "" : `<dt>Caisse prévue ce jour-là</dt><dd class="${s.ca < 0 ? "m" : ""}">${eur(s.ca)}</dd>`}`;
}
function enDeux(c, d) {
  const s = M.second(E, c, d);
  return `${eur(M.acompte(c))} à la signature, puis ${eur(s.m)} le ${s.le}.${s.ca == null ? "" : ` Caisse prévue ce jour-là : <b>${eur(s.ca)}</b>.`}`;
}
/* la liberté de signer reste entière : on confirme seulement quand la caisse doit passer sous zéro d'ici le second versement */
/* agrandir un service dont les lits sont vides paie des équipes sans patients */
function videAvant(b, f) {
  const D = SERV[b.k],
    p = M.places(E, b),
    o = Math.round((b.oc ?? 1) * p);
  if (D.g != "soin" || !D.lits || b.k == "urg" || p < 4 || o >= p * 0.75) return f();
  demande(
    "Agrandir ce service ?",
    `En moyenne, ${o} ${D.unite} sur ${p} servent. Un niveau de plus coûte aussi une équipe, ${eur(D.S * SAL.S + D.M * SAL.M)} par an, même sans patients.`,
    "Agrandir quand même",
    f,
  );
}
function prudent(c, d, f) {
  const s = M.second(E, c, d),
    p = M.acompte(c),
    v = s.ca ?? E.argent - M.reste(E) - c,
    m = E.argent - p;
  if (!c || !M.peutBatir(E, c) || (m >= 0 && v >= 0)) return f();
  demande(
    "Signer sous zéro ?",
    m < 0
      ? `La caisse passera à ${eur(m)} dès la signature. Le second versement, ${eur(s.m)}, tombera le ${s.le}.`
      : `Vous versez ${eur(p)} maintenant et ${eur(s.m)} le ${s.le}. La caisse serait alors à ${eur(v)}.`,
    "Signer quand même",
    f,
  );
}
function ficheChiffre(k) {
  if (k == "clin")
    return (
      entete("La clinique privée", "#c2409a") +
      `<section>${CLQ.etat(E, CP.COOP, E.gs?.n?.clin || 0).replace(/^<h3>.*?<\/h3>/, "")}<button class="bt g" data-ec="politique">Ouvrir la politique</button></section>`
    );
  if (k == "lots" && E.mid) {
    const nM = LO.miens(E).length,
      nL = LO.siens(E).length;
    if (E.tri && LO.bande(E) < 0) T3.regarde(E, 1 - E.tri.f);
    if (E.tri)
      return (
        entete("Terrains à prendre", "#197754") +
        `<section><p>Neuf terrains séparent deux hôpitaux voisins. Le premier qui signe obtient le terrain. Il doit toucher les vôtres. Neuf terrains au plus par hôpital.</p>${[0, 1].map((g) => LO.avecBande(E, g, () => `<h3>Vers ${h(E.duo.hL)}</h3><div class="lots${E.tri.f ? " v" : ""}">${LO.LOTS.map((l) => `<button data-lot="v:${l.id + 9 * g}" class="${LO.qui(E, l.id)}">${l.nom}</button>`).join("")}</div>`) || "").join("")}<dl class="cq gros"><dt>Prochain terrain</dt><dd>${eur(LO.prix(E))}</dd></dl></section>`
      );
    return (
      entete("Terrains à prendre", "#197754") +
      `<section><p>Neuf terrains séparent vos deux hôpitaux. Le premier qui signe obtient le terrain. Il doit toucher les vôtres.</p><div class="lots">${LO.LOTS.map(
        (l) => {
          const o = LO.qui(E, l.id);
          return `<button data-lot="v:${l.id}" class="${o}">${l.nom}</button>`;
        },
      ).join(
        "",
      )}</div><dl class="cq gros"><dt>${h(E.duo.moi)}</dt><dd>${nM}</dd><dt>${h(E.duo.lui)}</dt><dd>${nL}</dd><dt>Prochain terrain</dt><dd>${eur(LO.prix(E))}</dd></dl></section>`
    );
  }
  if (k == "suite") {
    const z = RI(E)?.der;
    if (!z) return "";
    return (
      entete(z.t, "#152a63") +
      `<section><p class="gr">${z.x}</p><button class="bt" data-x>Continuer</button><button class="bt g" data-ec="duo">Voir le score</button></section>`
    );
  }
  if (k == "affaire") {
    const a = E.duo?.af[0];
    if (!a) return "";
    a.lu = 1;
    return (
      entete("Il se passe quelque chose", "#44443f") +
      `<section>${DL.affaire(E, a)}<button class="bt g" data-x>Plus tard</button></section>`
    );
  }
  if (k.startsWith("dur:")) {
    const b = bat(k.slice(4));
    return b ? SJ.fiche(E, b, entete, eur) : "";
  }
  if (k == "grands") return GP.fiche(E, entete, gpV);
  if (k == "grande") return GD.fiche(E, entete, eur);
  if (k == "parcours") return TU.parcours(entete);
  if (k == "coop") return CP.fiche(E, entete, eur);
  if (k == "rang") return RG.fiche(E, entete, eur);
  if (k.startsWith("r:")) {
    const p = RF.listeP(E).find((z) => z.id == k.slice(2));
    return p ? (p.n ? FQ.fiche : RF.fiche)(E, p, entete, eur) : "";
  }
  if (k.startsWith("tj:")) return TJ.fiche(E, k.slice(3), entete, eur);
  if (k.startsWith("rt:")) {
    const [, i, n] = k.split(":"),
      F = E.tri ? S2.fants()[i] : { G: S2.fant() };
    return F?.G ? TJ.ficheL(F.G, n, entete, E.tri ? T3.nomDe(E, F.k) : E.duo.lui) : "";
  }
  if (k == "est") return esT ? ES.fiche(E, esT, entete) : "";
  if (k.startsWith("q:")) {
    const v = k.slice(2),
      p = QA.quartier(E, v);
    return p ? FQ.fiche(E, p, entete, eur) : FQ.ficheN(E, v, entete, eur);
  }
  if (k.startsWith("rl:")) {
    const [, i, id] = k.split(":"),
      p = (E.tri ? S2.fants()[i]?.G : S2.fant())?.par?.L.find((z) => z.id == id);
    return p ? T3.avec(E, E.tri ? +i : null, () => FQ.ficheL(E, p, entete, eur)) : "";
  }
  if (k.startsWith("t:")) {
    const p = TE.liste(E).find((z) => z.id == k.slice(2));
    return p
      ? TE.ficheT(E, p, entete, eur)
      : entete("Terrain", "#7a5a3f") + "<section><p>La vente est abandonnée.</p></section>";
  }
  if (k == "deces") return DC.fiche(E, entete, eur);
  if (k == "station") return SN.fiche(E, entete);
  if (k == "heli") return AC.ficheH(E, entete, eur);
  if (k == "acces") {
    const n = LV.niv(E, "parking");
    return AC.fiche(
      E,
      entete,
      eur,
      `<div class="sg">${[0, 1, 3, 2].map((i) => `<button data-act="${i}" aria-pressed="${n == i}">${LV.REC.parking.n[i]}</button>`).join("")}</div><p>${LV.REC.parking.x[n]}${n ? ` Recette : ${eur(LV.produit(E, "parking"))} par an.` : ""}</p>`,
    ).replace("<section>", () => EN.fiche(E, eur) + "<section>");
  }
  if (k == "sous") return FX.ficheSous(E, entete, eur);
  if (k[0] == "r" && k[1] == ":") {
    const r = RS.sous(E).r.find((z) => z.id == k.slice(2));
    return r ? FX.ficheLocal(E, r, entete, eur) : FX.ficheSous(E, entete, eur);
  }
  if (k.startsWith("fx:")) {
    const t = k.slice(3),
      T = RS.TYPES[t],
      [a, b] = RS.NOUV[t];
    return (
      entete(a, T.c) +
      `<section><p class="gr">${b}</p><button class="bt" data-fxv="${t}">Voir ce flux sur la carte</button><button class="bt g" data-fxe="${t}">Régler ce flux</button></section>`
    );
  }
  if (k == "regles") return ficheRegles();
  if (k == "transf") return ficheTransf();
  if (k == "voisin")
    return (
      entete("La clinique d'en face", "#44443f") +
      `<section><p class="gr">${E.voisinFerme ? "Ses urgences ont fermé. Ses patients passent maintenant par votre pont." : `Sur cent habitants qui ont besoin de soins, ${Math.round(M.part(E) * 100)} viennent chez vous. Les autres préfèrent la clinique.`}</p><p>Ce choix suit la confiance des habitants, donc l'attente et les transferts.</p><dl class="cq"><dt>Patients transférés cette année, faute de place ou de service</dt><dd>${E.an.transf}</dd></dl></section>`
    );
  if (k == "maj") return E.maj ? RE.fiche(E, entete) : "";
  if (k == "jo") return ficheJournal();
  if (k == "carnet") {
    const L = [...(E.carnet || [])].reverse();
    return (
      entete("Carnet", "#262624") +
      `<section>${
        L.length
          ? L.map((k) => {
              const [t, x, u] = V.NOTIONS[k];
              return `<h3>${t}</h3><p>${x}</p><p class="ue">Source : ${u}</p>`;
            }).join("")
          : `<p class="gr">Chaque moment vécu ajoute ici la notion de cours qui l'explique.</p>`
      }</section>`
    );
  }
  if (k == "caisse") {
    const cap = M.capEmprunt(E),
      A = E.dette.reduce((s, d) => s + d.an, 0),
      R = E.dette.reduce((s, d) => s + d.reste, 0);
    return (
      entete("Caisse", E.argent < 0 ? "#c22d25" : "#152a63") +
      `<section>${M.avant(E, -4500) < 400 ? `<p class="gr"><b>À ce rythme, l'hôpital perd ${eur(-M.rythme(E) * 30)} par mois et passe sous administration provisoire ${quandT(M.avant(E, -4500))}.</b></p>` : "<p>L'argent réellement disponible. Un chantier le vide d'un coup, alors qu'il ne pèse que peu à peu sur le résultat.</p>"}${graphe("ar")}<dl class="cq">${M.reste(E) ? `<dt>Reste à verser aux chantiers en cours</dt><dd>${eur(M.reste(E))}</dd>` : ""}<dt>Dette restante</dt><dd>${eur(R)}</dd><dt>Remboursement par an</dt><dd>${eur(A)}</dd></dl>${((L) => (L.length ? `<h3>Ce qui pèse et se corrige</h3>${L.map(([, b, t]) => `<button class="bt ch g" data-b="${b.id}">${SERV[b.k].nom}<small>${t}</small></button>`).join("")}<p>Une équipe en trop rejoint les postes vides, un agent par jour. Sans poste vide, les agents en trop partent vers d'autres hôpitaux, en quelques semaines s'ils sont nombreux.</p>` : ""))(M.leviers(E))}${[1000, 2000, 5000].map((m) => `<button class="bt" data-e="${m}" ${m > cap ? "disabled" : ""}>Emprunter ${eur(m)}<em>${eur(M.annuite(m))} / an</em></button>`).join("")}<p>La banque suit jusqu'à ${eur(cap)}. Au-delà de 30 % de vos recettes, il faut l'accord de l'ARS : dans le jeu, sa confiance à 40 au moins, sans plan de redressement. En réalité, trois critères sont examinés, et l'accord est requis si deux sont dépassés. Taux de 3,5 %, sur vingt ans.</p><p>Sous −1,5 M€, plus aucun chantier. Sous −4,5 M€, l'hôpital passe sous administration provisoire (seuil du jeu).</p></section>`
    );
  }
  if (k == "resultat") {
    const A = E.an,
      L = [
        ["Recettes", A.rec + A.dot],
        ["Séjours et passages", A.rec],
        ["Dotations", A.dot],
        ["Dépenses", -(A.pers + A.int + A.med + A.ch + A.am + A.fin)],
        ["Personnel", -A.pers],
        ["Intérim", -A.int],
        ["Médicaments et matériel", -A.med],
        ["Structure et énergie", -A.ch],
        ["Amortissements", -A.am],
        ["Intérêts", -A.fin],
      ],
      r = M.resultat(E);
    return (
      entete("Résultat", projection() < 0 ? "#c22d25" : "#197754") +
      `<section><p>Ce que l'année rapporte et ce qu'elle coûte, depuis le 1er janvier.</p><dl class="cq">${L.map(([t, v]) => (/^(Rec|Dép)/.test(t) ? `<dt class="t">${t}</dt><dd class="t">${eur(v)}</dd>` : `<dt>${t}</dt><dd>${eur(v)}</dd>`)).join("")}<dt class="t">Résultat à ce jour</dt><dd class="t ${r < 0 ? "m" : "p"}">${eur(r, 1)}</dd><dt class="t">Au 31 décembre, à ce rythme</dt><dd class="t">${eur(projection(), 1)}</dd></dl>${graphe("r")}</section>`
    );
  }
  if (k == "noir")
    return (
      entete("Tableaux éteints", "#262624") +
      "<section><p>Les logiciels sont arrêtés. La caisse et le résultat reviendront avec eux.</p></section>"
    );
  const c = k.slice(2),
    D = {
      soi: [
        "Elle suit la fatigue et les postes vides. Elle commande les départs et le nombre de candidats.",
        [
          ["Fatigue moyenne", Math.round(E.fm || 0) + " %"],
          ["Départs cette année", E.an.parS],
          ["Arrivées cette année", E.an.entS],
          ["Événements déclarés cette année", E.an.decl || 0],
        ],
      ],
      med: [
        "Elle suit les lits disponibles et les patients qui attendent. Elle commande l'arrivée des médecins et l'activité programmée. Elle varie de trois points par semaine au plus, hors décisions.",
        [
          ["Patients bloqués", E.pats.filter((p) => p.et == "bloque").length],
          [
            "Lits vides et prêts",
            E.bats.reduce((s, b) => s + (SERV[b.k].g == "soin" ? Math.max(0, M.libres(E, b)) : 0), 0),
          ],
        ],
      ],
      usa: [
        (E.promesse
          ? `Vous avez promis une maternité : il reste ${nb(Math.ceil((E.promesse - E.t) / 7), "semaine")}. `
          : "") + "Elle suit l'attente et les transferts. Elle commande le nombre de patients qui vous choisissent.",
        [
          ["Habitants, depuis votre arrivée", `+${Math.round((M.croit(E) - 1) * 100)} %`],
          ["Chutes de personnes âgées", `+${Math.round((M.vieillit(E) * M.croit(E) - 1) * 100)} %`],
          ["Attente moyenne aux urgences", duree(E.attU)],
          ["Partis sans être vus, cette année", E.an.partis],
          ["Transférés, cette année", E.an.transf],
          ["Venus aux urgences, par jour", Math.round(M.demande(E))],
        ],
      ],
      tut: [
        "Elle suit la caisse, le résultat, l'attente et les patients envoyés ailleurs. Dans le jeu, elle commande la vitesse des autorisations, les dotations et la limite d'emprunt.",
        [
          ["Patients transférés, par semaine", Math.round((E.trj || 0) * 7)],
          ["Autorisations", E.conf.tut < 40 ? "70 % plus lentes (réglage du jeu)" : "délai normal"],
          ["Dotations par an", eur(M.DOT(E))],
        ],
      ],
    }[c];
  return (
    entete(CF[c][0], CF[c][1]) +
    `<section><h3>Confiance : ${Math.round(E.conf[c])} sur 100</h3><p>${D[0]}</p>${
      c == "usa" && E.cu
        ? `<p><b>${
            E.cu[0][1] > 4
              ? `Ce qui pèse le plus aujourd'hui : ${E.cu
                  .filter((z) => z[1] > 4)
                  .slice(0, 2)
                  .map((z) => z[0][0].toLowerCase() + z[0].slice(1))
                  .join(", puis ")}.`
              : "Rien ne la tire vers le bas aujourd'hui."
          }</b></p>`
        : ""
    }${c != "usa" && E.poids?.[c] ? `<p><b>${E.poids[c].length ? `Ce qui pèse le plus aujourd'hui : ${E.poids[c].join(", puis ")}.` : "Rien ne la tire vers le bas aujourd'hui."}</b></p>` : ""}${graphe(c)}${c == "soi" && E.t % 364 > 90 && (E.an.decl || 0) < (E.t % 364) / 40 ? "<p><b>Presque aucun événement indésirable n'est déclaré. Cela n'est pas rassurant.</b></p>" : ""}<dl class="cq">${D[1].map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join("")}</dl></section>`
  );
}
function graphe(k) {
  const S = E.sem.slice(-104);
  if (S.length < 3) return "";
  const V = S.map((s) => s[k]),
    mx = Math.max(...V, k.length > 2 ? 100 : 0, 0),
    mn = Math.min(...V, 0),
    y = (v) => 110 - ((v - mn) / (mx - mn || 1)) * 100,
    x = (i) => (i / (S.length - 1)) * 360;
  return `<svg viewBox="0 0 360 120" style="width:100%;display:block;margin:0 0 14px;background:#fff" role="img" aria-label="Évolution sur ${S.length} semaines"><path d="M0 ${y(0)}H360" stroke="#d2d1cc" stroke-width="2"/><path d="M${V.map((v, i) => x(i).toFixed(1) + " " + y(v).toFixed(1)).join("L")}" fill="none" stroke="#262624" stroke-width="3"/></svg>`;
}
/* ---------- le panneau de droite */
let ouvert = null;
function fiche(x) {
  if (x) chez(0);
  if (x !== undefined) ouvert = x;
  if (E.nuit && !ouvert?.n) ouvert = { n: 1 };
  if (E.inc && !ouvert?.inc) ouvert = { inc: 1 };
  if (!E.inc && ouvert?.inc) ouvert = null;
  if (!E.cs && ouvert?.cs) ouvert = null;
  if (!E.nuit && ouvert?.n) ouvert = null;
  const f = $("fiche");
  document.body.classList.toggle("fi", !!ouvert);
  if (!TL.TEL) w.decale(ouvert ? 200 : 0);
  else if (!ouvert && !accOn) w.decale(0, 0);
  if (!ouvert) {
    sel = null;
    w.suit(0);
    f.hidden = true;
    f.innerHTML = f.der = "";
    return;
  }
  f.hidden = false;
  const b = ouvert.b && bat(ouvert.b);
  if (ouvert.b && !b) {
    ouvert = null;
    return fiche();
  }
  const c = ouvert.c && (E.cartes || []).find((z) => z.id == ouvert.c);
  if (ouvert.c && !c) {
    ouvert = null;
    return fiche();
  }
  const pt = ouvert.p && E.pats.find((z) => z.id == ouvert.p);
  if (ouvert.p && !pt) {
    w.suit(0);
    return;
  }
  w.suit(ouvert.p || ouvert.g || 0);
  if (pt && pt.et != "marche" && pt.et != "file") sel = pt.b;
  else if (pt) sel = null;
  const s = ouvert.g
    ? PG.fiche(E, ouvert.g, entete)
    : pt
      ? fichePatient(pt)
      : ouvert.n
        ? ficheGarde()
        : ouvert.inc
          ? ficheFeu()
          : ouvert.cs && E.cs
            ? PC.fiche(E, entete, eur)
            : c
              ? ficheCarte(c)
              : E.noir && (ouvert.b || (ouvert.f && !["carnet", "regles"].includes(ouvert.f)))
                ? ficheNoir()
                : ouvert.lot != null
                  ? ficheLot(ouvert.lot)
                  : ouvert.b
                    ? ficheBat(b) + (E.noir ? "" : TR.duo(E, b))
                    : ouvert.res
                      ? ficheRes(ouvert.res)
                      : ouvert.o
                        ? ficheOutil(ouvert.o)
                        : ficheChiffre(ouvert.f);
  if (x !== undefined) {
    f.innerHTML = f.der = "";
    f.scrollTop = 0;
  }
  mets(f, s);
  if (TL.TEL) w.decale(0, f.offsetHeight / 2);
}
const choisit = (id) => {
  sel = id;
  if (id) prend(null);
  fiche(id ? { b: id } : null);
};
/* au doigt : on vise une case, l'ombre du bâtiment s'y pose, puis on confirme */
let viseC = null,
  okV = 0,
  aide = 0;
const vise = (c) => {
  viseC = c;
  pose = null;
  okV = 0;
  bouge(c, 0);
  if (bas1) okV = 1;
  PO.image();
};
/* premier emplacement proposé : la place libre la plus proche du centre de la vue, sans regarder si elle est bonne */
function propose(o) {
  if (!TL.TEL) return;
  viseC = null;
  okV = 0;
  if (!TL.peinture(o) && !bas1 && SERV[o]) {
    const v = w.cam(),
      X = v[1] / M.T,
      Z = v[2] / M.T,
      t = SERV[o].t;
    let b = null,
      m = 1e9;
    for (let z = E.ile.z0; z <= E.ile.z1; z++)
      for (let x = E.ile.x0; x <= E.ile.x1; x++) {
        const d = Math.hypot(x + t / 2 - X, z + t / 2 - Z);
        if (d < m && M.peutPoser(E, o, x, z) && M.trace(E, o, x, z) !== null) {
          m = d;
          b = [x + (t >> 1), z + (t >> 1)];
        }
      }
    if (b) vise(b);
  }
  PO.image();
}
const nomO = (o) =>
  o == "allee"
    ? "Allée"
    : o == "voie"
      ? "Voie réservée"
      : RS.estGal(o)
        ? RS.GAL[o].t
        : SERV[o]?.nom ||
          RS.LOC[o.slice(2)]?.nom ||
          RS.LOC[o.slice(2)]?.court ||
          {
            par: "Le bâtiment du partenaire",
            vente: "La parcelle à céder",
            station: "Station de métro",
            dep: "Déplacer",
            dem: "Démolir",
            pont2: "Second pont",
          }[o] ||
          "Embarcadère";
const PO = TL.pouce({
  etat: () => ({
    outil,
    nom: outil && nomO(outil),
    peint: TL.peinture(outil),
    ok: viseC && okV,
    aide: !!aide,
    info: !outil
      ? ""
      : TL.peinture(outil)
        ? outil == "arb"
          ? "Touchez une case libre."
          : "Tracez avec un doigt."
        : !viseC
          ? "Touchez la carte pour choisir l'endroit."
          : okV
            ? SERV[outil]
              ? eur(SERV[outil].cout)
              : "Touchez ailleurs pour déplacer."
            : "Impossible ici. Touchez un autre endroit.",
    ecr,
    plus,
    dedans: !!w?.dedans(),
    neuf: !!document.querySelector("#onglets .nv"),
    n: $("alertes").children.length,
    cache: !!bloque || !!E?.nuit,
  }),
  geste(k) {
    if (k == "aide") {
      aide = aide ? 0 : 1;
      document.body.classList.toggle("aide", !!aide);
      return fiche();
    }
    if (k == "non") return prend(null);
    if (k == "carte") {
      if (ecr) return ecran(ecr);
      return sortir();
    }
    if (viseC) {
      const c = viseC,
        o = outil;
      touche(c, null, null, null);
      if (outil == o) vise(c);
    }
  },
  onglet(k) {
    if (k) {
      if (outil) prend(null);
      if (ouvert && !E.nuit) choisit(null);
    }
    plus = k == "menu" ? 1 : 0;
    cOn = k == "ecrans" ? 1 : 0;
    conf();
    vues();
  },
});
function prend(o) {
  if (o && w.dedans()) sortir();
  outil = o;
  if (o != "dep") depB = 0;
  document.body.classList.toggle("outil", !!o);
  w.main(TL.TEL ? TL.peinture(o) : !!o);
  w.fantome(null);
  trait = null;
  aide = o && o != "allee" && !RS.estGal(o) && TL.TEL ? +(!SERV[o] || o == "arb" || !M.peutBatir(E, SERV[o].cout)) : 0;
  document.body.classList.toggle("aide", !!aide);
  barre();
  but();
  if (o) {
    sel = null;
    fiche({ o });
    propose(o);
  } else if (ouvert?.o) fiche(null);
}
function dit(t, ms = 5500) {
  const d = $("dit");
  d.textContent = TL.mots(t);
  d.hidden = false;
  d.t0 = performance.now();
  clearTimeout(d.t);
  d.t = setTimeout(() => (d.hidden = true), ms);
}
/* ---------- le but et les alertes : trois au plus, chacune mène à sa cause */
/* les trois premiers gestes : regarder, bâtir, faire passer le temps */
let tuX = {},
  cam0 = "";
/* pendant la pose, le cadre se réduit à son titre : l'ouest de l'île reste libre */
const cadre = (s) => {
  const d = $("but");
  d.hidden = !s;
  mets(d, s);
};
/* la prise en main : ce que l'écran sait, puis le geste attendu et le bouton à entourer */
function guide() {
  for (const e of document.querySelectorAll(".tu")) e.classList.remove("tu");
  if (!TU.actif(E)) return 0;
  const c = w
    .cam()
    .map((v) => Math.round(v * 4))
    .join();
  if (cam0 && c != cam0) tuX.bouge = 1;
  cam0 = c;
  if (ecr == "flux") tuX.flux = 1;
  const p = TU.suit(E, { ...tuX, p: ouvert?.p, b: ouvert?.b && bat(ouvert.b)?.k, f: ouvert?.f, ec: ecr });
  if (!p) return 0;
  cadre(TU.cadre(E, p, outil));
  if (p.v && !outil) {
    const v = [...document.querySelectorAll(p.v)].filter((e) => !$("fiche").contains(e) && !$("but").contains(e));
    (v.length ? v : p.g != null ? [...document.querySelectorAll(`[data-gr="${p.g}"]`)] : []).forEach((e) =>
      e.classList.add("tu"),
    );
  }
  return 1;
}
/* le projet d'établissement, avec sa mesure de l'année et sa cible */
const cap = () => {
    const p = E.projet,
      P = p && V.PROJETS[p.k],
      n = M.annee(E);
    if (!P || E.noir) return "";
    const ok = V.tenu(P, E.an, n);
    return `<p><b>${P.t}</b><br>${(E.t % 364 < 21 && n > 1) || n < 2 ? "Mesuré " : `${V.pct(P.v(E.an))} ${P.nom}, `}${n < 2 ? `dès janvier, cible de ${V.pct(P.but[0])} ${P.nom}.` : E.t % 364 < 21 ? `à partir de fin janvier, cible de ${V.pct(V.cible(P, n))} ${P.nom}.` : `cible de ${V.pct(V.cible(P, n))}.${ok ? "" : V.atteint(P, E.an, n) ? " Trop de patients repartent ailleurs pour qu'elle compte." : " À redresser."}`}</p>`;
  },
  capSeul = () => (E.projet ? { t: "Votre projet d'établissement", d: "" } : null);
/* tant que personne ne reste au lit faute d'aval, l'objectif suit la file jusqu'à sa cause */
const FILE = {
  t: "Suivre la file jusqu'à sa cause",
  d: "Des personnes attendent devant les urgences. Le jeu montre, de service en service, ce qui les retient.",
};
let butR = null;
function but() {
  if (E.inc) return cadre("");
  if (guide()) return;
  const ie = E.etape || 0,
    tot = ie == 3 && !E.avalVu && !E.bats.some((b) => b.k == "smr"),
    e = tot ? FILE : ETAPES[ie] || capSeul();
  if (!e || E.butF === ie) return cadre("");
  const T = `<strong style="padding-right:80px">${e.t}</strong>`;
  if (outil) return cadre(T);
  const X = '<button data-mf class="fb" aria-label="Fermer ce panneau">✕</button>';
  if (butR ?? (ie > 3 || !!TL.TEL)) return cadre(T + '<button data-m aria-label="Déplier">+</button>' + X);
  const u = E.bats.find((b) => b.k == "urg"),
    med = E.bats.find((b) => b.k == "med"),
    L = tot
      ? [u?.id, "b", "Voir les urgences"]
      : ie == 2 && med
        ? [med.id, "b", "Voir la médecine"]
        : ie > 3 && ETAPES[ie]
          ? ["transf", "f", "Voir qui part, et pourquoi"]
          : null;
  cadre(
    T +
      (e.d ? `<p>${e.d}</p>` : "") +
      (e.ok
        ? `<dl>${e.ok
            .map((k) => [k, M.reste1(E, k)])
            .map(([k, r]) => `<dt>${SERV[k].nom}</dt><dd class="${r == "fait" ? "ok" : ""}">${r}</dd>`)
            .join("")}</dl>${e.n ? `<p>Il en faut ${e.n}.</p>` : ""}`
        : "") +
      (L && !E.noir ? `<p><button class="lien" data-${L[1]}="${L[0]}">${L[2]}</button></p>` : "") +
      cap() +
      '<button data-m aria-label="Replier">−</button>' +
      X,
  );
}
/* une carte en attente : bleue, avec le temps qu'il reste pour répondre */
const cartes = () => (E.cartes || []).map((c) => T3.avec(E, c.l, () => carte1(c))).join("");
const carte1 = (c) =>
  `<button class="n" data-c="${c.id}"><strong>${typeof V.CARTES[c.k].t == "function" ? V.CARTES[c.k].t(E) : V.CARTES[c.k].t}</strong>${c.fin - E.t > 400 ? "Négocier" : reste(c) + " pour décider"}</button>`;
/* à deux, le temps ne s'arrête pas : le délai s'écrit en vraies secondes */
const reste = (c) => {
  if (!E.duo) return nb(Math.max(1, Math.ceil(c.fin - E.t)), "jour");
  const s = Math.max(1, Math.ceil(Math.max(((c.fin - E.t) * JOUR) / (VIT[E.vit] || 1), 36 - (c.r || 0))));
  return s > 90 ? `${Math.round(s / 60)} minutes` : nb(s, "seconde");
};
function ficheCarte(c) {
  return T3.avec(E, c.l, () => ficheCarte1(c));
}
function ficheCarte1(c) {
  const C = V.CARTES[c.k],
    te = entete(typeof C.t == "function" ? C.t(E) : C.t, C.crise ? "#8f1f19" : "#152a63");
  if (c.k == "conflit") return te + TR.carteConflit(E);
  return (
    te +
    TR.imageDe(E, c) +
    `<section>${c.ca ? `<p class="cause">${c.ca}</p>` : ""}<p class="gr">${V.texte(C.txt, E)}</p>${C.c
      .map((o, i) => [o, i])
      .sort((a, b) => V.de1(E, c.k + a[1] + (E.grain ? "" : c.id)) - V.de1(E, c.k + b[1] + (E.grain ? "" : c.id)))
      .map(([o, i]) => {
        const e = typeof o.e == "function" ? o.e(E) : o.e;
        return `<button class="bt ch" data-r="${i}" ${o.si && !o.si(E) ? "disabled" : ""}>${V.texte(o.t, E)}<small>${e || "Aucune dépense."}</small></button>`;
      })
      .join("")}<p>Sans réponse dans ${reste(c)} : ${V.texte(C.c[C.d].t, E).toLowerCase()}.</p></section>`
  );
}
/* l'incendie : un seul écran, l'heure, le feu, la fumée, les personnes, puis les ordres */
function ficheFeu() {
  const I = E.inc,
    b = bat(I.b),
    ja = (t, v, c) =>
      `<div class="fj"><span>${t}</span><i class="jg"><i style="width:${Math.round(v)}%;background:${c}"></i></i></div>`,
    te = `<header style="--c:${I.fini && !I.mo ? "#197754" : "#8f1f19"}"><h2>${INC.heure(I)}. ${I.fini ? INC.NOMN[I.nv] : I.su ? `Incendie ${b ? SERV[b.k].de : ""}` : `Alarme ${b ? SERV[b.k].de : ""}`}</h2></header>`,
    log = `<h3>Main courante</h3><dl class="mc">${I.log
      .slice(0, I.fini ? 40 : 7)
      .map(([h1, t]) => `<dt>${h1}</dt><dd>${t}</dd>`)
      .join("")}</dl>`;
  if (I.fini) {
    const R = I.res;
    return (
      te +
      `<section>${I.nv ? `<p class="gr">${I.mo ? `${nb(I.mo, "personne")} ${I.mo > 1 ? "sont mortes" : "est morte"}.` : "Aucun mort."} ${I.bl ? `${nb(I.bl, "blessé")}.` : "Aucun blessé."}</p><dl class="cq"><dt>La moitié des lits fermée</dt><dd>${nb(R.j, "jour")}</dd><dt>Reste à votre charge</dt><dd>${eur(R.cout)}</dd><dt>Pompiers prévenus</dt><dd>${I.fait.pomp != null ? `minute ${Math.round(I.fait.pomp)}` : "jamais"}</dd><dt>ARS, préfecture et police</dt><dd class="${I.fait.ars != null ? "p" : "m"}">${I.fait.ars != null ? "informées" : "non informées"}</dd><dt>Familles</dt><dd class="${I.fait.fam != null ? "p" : "m"}">${I.fait.fam != null ? "appelées" : "non appelées"}</dd></dl>` : `<p class="gr">Tout le monde va bien. ${I.fait.pomp != null ? "Les pompiers repartent, et préfèrent cela à l'inverse." : "Le service reprend."}</p>`}<button class="bt" data-inc="fin">Reprendre</button>${log}</section>`
    );
  }
  /* chaque ordre garde sa place : un clic ne doit jamais tomber sur le voisin */
  const bo = (f) =>
      Object.entries(INC.ORD)
        .filter(([, o]) => o.f == f)
        .map(([k, o]) => {
          const q = I.q[f],
            en = q?.k == k,
            fa = I.fait[k] != null || (k == "verif" && I.su),
            non = k == "guide" && I.fait.pomp == null;
          return `<button class="oi${en ? " en" : ""}" data-inc="${k}" title="${o.x}" ${q || fa || non ? "disabled" : ""}>${o.t}<em>${en ? `encore ${Math.max(1, Math.ceil(q.r))} min` : fa ? "fait" : `${o.d} min`}</em></button>`;
        })
        .join(""),
    z = INC.danger(I);
  return (
    te +
    `<section>${I.su ? ja("Feu", I.I, "#c22d25") + ja("Fumée", I.S, "#44443f") : ""}<div class="fg"><div><b>${z}</b>en zone de danger</div><div><b>${I.ev + I.de}</b>à l'abri</div><div><b>${I.bl}</b>${I.bl > 1 ? "blessés" : "blessé"}</div><div class="${I.mo ? "r" : ""}"><b>${I.mo}</b>${I.mo > 1 ? "morts" : "mort"}</div></div>${I.arr != null ? `<p class="gr">${I.la ? (I.at ? "Les pompiers attaquent le feu." : "Les pompiers s'installent.") : `Pompiers dans ${nb(Math.max(1, Math.ceil(I.arr - I.m)), "minute")}.`}</p>` : ""}<h3>Patients</h3><div class="sg v">${INC.MODES.map((t, i) => `<button data-inc="mode:${i}" aria-pressed="${I.mode == i}">${t}</button>`).join("")}</div><div class="od"><div><h3>Sécurité</h3>${bo("sec")}</div><div><h3>Téléphone</h3>${bo("tel")}</div></div><p>Une tâche et un appel à la fois. L'ordre compte.</p><h3>Soignants en renfort</h3><div class="sg">${[
      0, 4, 8, 12, 16,
    ]
      .slice(0, 2 + (bat(I.b)?.niv || 1))
      .map(
        (v) =>
          `<button data-inc="ren:${v}" aria-pressed="${I.ren == v}" ${v < I.ren ? "disabled" : ""}>${v || "Aucun"}</button>`,
      )
      .join(
        "",
      )}</div><p>${I.eq + I.renA} soignants sur place. Les renforts quittent d'autres services, qui s'en ressentiront.</p>${log}</section>`
  );
}
function ficheNoir() {
  return (
    entete("Les écrans sont noirs", "#262624") +
    `<section><p class="gr">Les compteurs reviendront dans ${nb(Math.ceil((E.noir - E.t) / 7), "semaine")}. D'ici là, l'île dit tout : une fenêtre jaune est un lit occupé, une fenêtre éteinte un lit sans équipe, une file devant la porte une attente.</p></section>`
  );
}
/* la garde : le panneau ne se ferme pas, le temps attend la décision */
function ficheGarde() {
  const N = E.nuit,
    g = V.gardes(E)[N.i],
    L = N.log.map(([h1, t]) => `<dt>${h1}</dt><dd>${t}</dd>`).join("");
  return `<header style="--c:#152a63"><h2>${N.q ? V.hh(g.h) + ". " + g.t(E) : V.hh(V.heure(E))}</h2></header><section>${N.q ? `<p class="gr">${g.x(E)}</p>${g.c.map((o, i) => (o.si && !o.si(E) ? "" : `<button class="bt ch" data-g="${i}">${V.texte(o.t, E)}${o.e ? `<small>${V.texte(o.e, E)}</small>` : ""}</button>`)).join("")}` : `<p class="gr">${E.pats.filter((p) => p.et == "bloque").length} patients attendent un lit. ${E.bats.reduce((s, b) => s + (SERV[b.k].g == "soin" && b.k != "urg" ? Math.max(0, M.libres(E, b)) : 0), 0)} lits sont libres dans l'hôpital.</p>`}${L ? `<h3>Main courante</h3><dl class="mc">${L}</dl>` : ""}</section>`;
}
/* la faillite s'annonce : la date où la caisse sera vide, puis celle de l'administration provisoire */
const quandT = (j) =>
  j < 14
    ? "dans les deux semaines"
    : `en ${MOISN[Math.floor((((E.t + j) % 364) / 364) * 12)].toLowerCase()}${Math.floor((E.t + j) / 364) > Math.floor(E.t / 364) ? " prochain" : ""}`;
function alerteCaisse() {
  const f = M.avant(E, -4500),
    v = M.avant(E, 0),
    B = (t, x) => `<button data-f="caisse"><strong>${t}</strong>${x}</button>`;
  if (E.al?.f && f < 400)
    return B(
      `Administration provisoire ${quandT(f)}`,
      `C'est la date où la caisse passera sous −4,5 M€, le seuil du jeu, à ce rythme.${E.gel ? " Les chantiers sont déjà gelés." : ""}`,
    );
  if (E.gel) return B("Chantiers gelés", "La caisse est sous −1,5 M€.");
  return E.al?.v && v < 150
    ? B(`Caisse vide ${quandT(v)}`, "C'est la date prévue à ce rythme, chantiers en cours compris.")
    : "";
}
/* une seule fois par an, le jeu ralentit et ouvre la caisse : chantiers gelés, ou faillite à moins de dix mois */
function previent() {
  if (ecr || E.nuit || E.noir || ouvert || outil || bloque || E.seul) return;
  const n = M.annee(E);
  if (E.prevenu != n && (E.gel || E.al?.f)) {
    E.prevenu = n;
    son("refus");
    if (E.vit > 1 && !E.duo) {
      vAvant = 0;
      vitesse(1);
    }
    fiche({ f: "caisse" });
  }
}
function regrets() {
  const c = M.regret(E);
  return c
    ? `<button data-regret><strong>Annuler la démolition</strong>${SERV[c.b.k].nom}. Encore ${nb(Math.max(1, Math.ceil(M.DEDIT - E.t + c.t)), "jour")} pour revenir en arrière.</button>`
    : "";
}
const AL = new Map();
function alertes() {
  if (E.noir || E.nuit) {
    const s = E.nuit ? "" : rappelCrise() + cartes();
    mets($("alertes"), s);
    return;
  }
  const L = [];
  for (const b of E.bats) {
    if (SERV[b.k].g == "appui" && b.k == "arb") continue;
    const m = M.manque(E, b);
    if (m == "allee") L.push([90, b, "Aucune allée ne mène au pont."]);
    if (b.file.length > 7) {
      const p = M.chaine(E, b),
        q = p[p.length - 1];
      L.push([
        60 + b.file.length,
        b,
        `${b.file.length} personnes devant la porte.${q && q.b != b.id ? ` La cause est ${SERV[bat(q.b).k].de}.` : ""}`,
      ]);
    } else if (b.ok && !b.ars && m == "dote" && M.places(E, b) < b.ouv * 0.6)
      L.push([40, b, `${M.places(E, b)} ${M.un(M.places(E, b), b)} sur ${b.ouv || 1}, faute de personnel.`]);
    if (b.fat > 72) L.push([35 + b.fat / 10, b, `Fatigue à ${Math.round(b.fat)} %. Des départs se préparent.`]);
  }
  /* une alerte paraît après deux jours de suite, et part après deux jours calmes */
  for (const z of L) {
    const k = z[1].id,
      a = AL.get(k) || { d: E.t, on: 0 };
    a.v = E.t;
    a.z = z;
    if (z[0] == 90 || E.t - a.d >= 2) a.on = 1;
    AL.set(k, a);
  }
  for (const [k, a] of AL) if (E.t - a.v >= 2 || E.t < a.v || !bat(k)) AL.delete(k);
  L.length = 0;
  for (const a of AL.values()) if (a.on) L.push(a.z);
  const vu = new Set(),
    A = L.sort((a, b) => b[0] - a[0])
      .filter((z) => !vu.has(z[1].id) && vu.add(z[1].id))
      .slice(0, Math.max(1, 3 - (E.cartes?.length || 0))),
    s =
      rappelCrise() +
      regrets() +
      cartes() +
      boutonAttend() +
      boutonJournal() +
      alerteCaisse() +
      A.map(([, b, t]) => `<button data-b="${b.id}"><strong>${SERV[b.k].nom}</strong>${t}</button>`).join("");
  mets($("alertes"), s);
}
/* ---------- étiquettes sur la carte */
const ETQ = new Map(),
  ETS = new Map();
function etiqBas() {
  const vus = new Set(),
    P = 2.2,
    pris = [],
    /* les locaux du sous-sol d'abord ; un service de surface ne s'affiche que là où il reste de la place */
    met = (k, x, z, t, c, cl, y = 1.6) => {
      const [X, Y] = w.ecran(x * P, y, z * P),
        l = t.replace(/<[^>]*>/g, "").length * (cl == "su" ? 3.4 : 4.6) + 14;
      if (cl == "su" && pris.some(([a, b, m]) => Math.abs(a - X) < m + l && Math.abs(b - Y) < 30)) return;
      pris.push([X, Y, l]);
      vus.add(k);
      let e = ETS.get(k);
      if (!e) {
        e = document.createElement("button");
        e.dataset.et1 = k;
        $("etiq").append(e);
        ETS.set(k, e);
      }
      const cn = "et" + enc(c) + (cl ? " " + cl : "");
      if (e.className != cn) {
        e.className = cn;
        e.style.setProperty("--c", c);
      }
      mets(e, t);
      e.style.transform = `translate(${X.toFixed(0)}px,${Y.toFixed(0)}px) translate(-50%,-50%)`;
    },
    n = RS.net(E);
  for (const r of RS.sous(E).r) {
    const D = RS.LOC[r.k],
      s = Math.ceil((r.f - E.t) / 7);
    met(
      "r:" + r.id,
      r.x + D.w / 2,
      r.z + 0.2,
      `${D.court}${s > 0 ? `<i>${s} sem.</i>` : n.R[r.id] == null ? "<i>sans galerie</i>" : ""}`,
      D.c,
      "",
      2.6,
    );
  }
  for (const b of E.bats)
    if (b.k != "arb") {
      const D = SERV[b.k],
        t = D.t / 2,
        pres = w.C.zoom > 1.5 || RS.estGal(outil) || touches.has(b.id);
      /* vue d'ensemble : seuls les services encore sans galerie sont nommés */
      if (!pres && n.P[b.id] != null) continue;
      const f = n.fautes[b.id];
      met(
        "b:" + b.id,
        b.x + t,
        b.z + t,
        D.nom +
          (f
            ? `<i>${f[0] && f[1] ? "circuits mêlés" : f[1] ? "pas de galerie sale" : "pas de galerie propre"}</i>`
            : ""),
        D.c,
        touches.has(b.id) ? "" : "su",
      );
    }
  for (const [k, e] of ETS)
    if (!vus.has(k)) {
      e.remove();
      ETS.delete(k);
    }
}
function etiquettes() {
  if (bas1) return etiqBas();
  if (w.dedans()) {
    $("etiq").style.visibility = "hidden";
    return;
  }
  $("etiq").style.visibility = "";
  const FB = vue == "flux" ? TF.parBatiment(E, typeC) : {};
  /* au doigt, seuls les sept lieux les plus fréquentés portent leur nom */
  const seuilF = TL.TEL ? Object.values(FB).sort((a, b) => b - a)[6] || 0 : 0;
  const vus = new Set();
  /* le même ennui dans plus de trois bâtiments : une seule étiquette, avec leur nombre */
  const memes = {};
  for (const b of E.bats) if (b.ok && b.hs > E.t && b.hsT) (memes[b.hsT] ??= []).push(b.id);
  for (const b of E.bats) {
    const D = SERV[b.k],
      p = w.pos(b.id);
    if (!p || b.k == "arb" || (E.noir && sel != b.id && survolB != b.id)) continue;
    const m = M.manque(E, b),
      bl = E.pats.filter((q) => q.et == "bloque" && q.b == b.id).length,
      ic0 = !b.ok
        ? `${Math.ceil((b.ch.f - E.t) / 7)} sem.`
        : m == "allee"
          ? "sans allée"
          : m == "ars"
            ? `ARS ${Math.ceil((b.ars - E.t) / 7)} sem.`
            : b.hs > E.t && !E.sx?.some((z) => z.k == "ouv" && z.b == b.id)
              ? memes[b.hsT]?.length > 3
                ? memes[b.hsT][0] == b.id
                  ? `${memes[b.hsT].length} bâtiments : ${b.hsT}`
                  : ""
                : b.hsT || "en panne"
              : b.clos > E.t
                ? "fermé aux entrées"
                : b.file.length > 4
                  ? `${b.file.length} attendent`
                  : bl > 2
                    ? `${bl} bloqués`
                    : m == "dote" && M.places(E, b) < b.ouv * 0.8
                      ? "sans équipe"
                      : "",
      ic = E.noir ? "" : ic0,
      nf = (FB[b.id] || 0) >= seuilF ? FB[b.id] : 0,
      on = vue == "flux" ? nf > 0.5 || survolB == b.id || sel == b.id : ic || survolB == b.id || sel == b.id,
      li = outil && pose ? liens.find((z) => z.id == b.id) : null;
    if (!on && !li) continue;
    vus.add(b.id);
    let e = ETQ.get(b.id);
    if (!e) {
      e = document.createElement("button");
      e.className = "et" + enc(D.c);
      e.style.setProperty("--c", D.c);
      e.dataset.b = b.id;
      $("etiq").append(e);
      ETQ.set(b.id, e);
    }
    const s = li
      ? `${D.nom}<i class="${li.d <= 5 ? "p" : li.d <= 10 ? "m" : "l"}">${nb(li.d, "case")}${li.d0 && li.d0 != li.d ? ` au lieu de ${li.d0}` : ""}</i>`
      : vue == "flux"
        ? D.nom + (nf ? `<i>${Math.max(1, Math.round(nf))}</i>` : "")
        : (survolB == b.id || sel == b.id || !ic || ic == "sans équipe" ? D.nom : "") +
          (ic ? (survolB == b.id || sel == b.id || ic == "sans équipe" ? `<i>${ic}</i>` : ic) : "") +
          (sel == b.id && entrable(b) && !E.nuit ? '<i class="en">Entrer</i>' : "");
    e.classList.toggle("li", !!li);
    e.classList.toggle("ff", vue == "flux");
    if (vue == "flux") e.style.setProperty("--f", TF.teinte(typeC) || D.c);
    mets(e, s);
    const [x, y] = w.ecran(p[0], w.haut(b.id) + 2.4, p[1]);
    e.style.transform = `translate(${x.toFixed(0)}px,${y.toFixed(0)}px) translate(-50%,-50%)`;
  }
  for (const [i, e] of ETQ)
    if (!vus.has(i)) {
      e.remove();
      ETQ.delete(i);
    }
  etiqQ();
}
/* un quartier fragile, en travaux ou à reprendre porte une étiquette */
const ETT = new Map();
function etiqT() {
  const vus = new Set(),
    o = ouvert?.f?.startsWith("tj:") || vue == "flux",
    pose1 = (k, t, c, j, d, x, y, z) => {
      vus.add(k);
      let e = ETT.get(k);
      if (!e) {
        e = document.createElement("button");
        Object.assign(e.dataset, d);
        $("etiq").append(e);
        ETT.set(k, e);
      }
      const cn = "et" + (j ? " j" : "");
      if (e.className != cn) e.className = cn;
      if (e.c != c) {
        e.c = c;
        e.style.setProperty("--c", c);
      }
      mets(e, t);
      const [a, b] = w.ecran(x, y, z);
      /* une alerte au bord du cadre reste lisible en entier */
      const l = e.offsetWidth / 2 + 6,
        W = $("etiq").clientWidth || innerWidth,
        A = a > -l && a < W + l ? Math.max(l, Math.min(W - l, a)) : a;
      e.style.transform = `translate(${A.toFixed(0)}px,${b.toFixed(0)}px) translate(-50%,-50%)`;
    };
  if (!E.noir && !E.nuit && !outil && !chezO) {
    /* ce qu'une crise a laissé à régler */
    for (const s of E.sx || []) {
      const m = E.mq?.find((m) => m.s == s.i && m.k == "suite");
      if (m)
        pose1(
          "sx" + s.i,
          SU.mot(E, s),
          SU.TEINTE[s.k],
          s.k == "ouv",
          { sx: m.i },
          (m.x + 0.5) * M.T,
          2.6,
          (m.z + 0.5) * M.T,
        );
    }
    for (const n of TJ.KN) {
      const c = TJ.niveau(E, n),
        s = TJ.etat(c),
        W = E.tj?.w?.n == n && E.tj.w;
      if (!o && s < 2 && !W) continue;
      /* un circuit de la logistique part de l'intérieur : le pont ne le concerne pas */
      if (vue == "flux" && typeC.startsWith("logi")) continue;
      const [x, z] = w.noeud(E, n);
      pose1(
        n,
        W
          ? `travaux, ${nb(Math.max(1, Math.ceil(W.f - E.t)), "jour")}`
          : (o ? TJ.NOEUD[n].t.replace(/^(La |Le )/, "").replace(/^./, (c) => c.toUpperCase()) + "<i>" : "") +
              (s == 2 ? `bouché, ${Math.round(TJ.perte(c))} min perdues` : `${Math.round(c * 100)} %`) +
              (o ? "</i>" : ""),
        ["#197754", "#f0b91e", "#c22d25"][W ? 1 : s],
        W || s == 1,
        { tjn: n },
        x,
        4.4,
        z,
      );
    }
    const a = w.amb();
    if (a && E.tj?.b && !E.tj.b.ok)
      pose1("b", "Ambulance bloquée<i>Ouvrir la route</i>", "#c22d25", 0, { tjb: "1" }, a[0], 3, a[1]);
  }
  for (const [k, e] of ETT)
    if (!vus.has(k)) {
      e.remove();
      ETT.delete(k);
    }
}
const ETQQ = new Map();
function etiqQ() {
  etiqT();
  const vus = new Set();
  if (!E.noir && !E.nuit && !outil)
    for (const p of RF.listeP(E)) {
      if (!p.n || p.x == null) continue;
      const s = p.ok ? QA.etat(p) : 0,
        t = !p.ok
          ? `${Math.max(1, Math.ceil(p.f - E.t))} jours`
          : p.oc
            ? `à reprendre, ${Math.round(p.so)} sur 50`
            : p.rd > E.t
              ? `on recrute chez vous, ${Math.round(p.so)} sur 100`
              : s
                ? `${s > 1 ? "près de céder" : "fragile"}, ${Math.round(p.so)} sur 100`
                : "";
      if (!t) continue;
      vus.add(p.id);
      let e = ETQQ.get(p.id);
      if (!e) {
        e = document.createElement("button");
        e.dataset.qv = p.k.slice(2);
        $("etiq").append(e);
        ETQQ.set(p.id, e);
      }
      const c = s > 1 || p.oc ? "#c22d25" : s || p.rd > E.t ? "#f0b91e" : QA.QUA[p.k.slice(2)].c,
        cn = "et" + (c == "#f0b91e" ? " j" : "");
      if (e.className != cn || e.c != c) {
        e.className = cn;
        e.c = c;
        e.style.setProperty("--c", c);
      }
      mets(e, t);
      const [x, y] = w.ecran((p.x + 1.5) * M.T, 5, (p.z + 1.5) * M.T);
      e.style.transform = `translate(${x.toFixed(0)}px,${y.toFixed(0)}px) translate(-50%,-50%)`;
    }
  for (const [k, e] of ETQQ)
    if (!vus.has(k)) {
      e.remove();
      ETQQ.delete(k);
    }
}
const vois = document.createElement("button");
vois.className = "et";
vois.style.setProperty("--c", "#44443f");
vois.dataset.f = "voisin";
/* à trois, une étiquette par rival */
const vois3 = [0, 1].map((i) => {
  const b = document.createElement("button");
  b.className = vois.className + " r" + i;
  b.dataset.va = i;
  return b;
});
function voisins3() {
  vois3.forEach((b, i) => {
    const l = E.tri?.L[i];
    if (!l || bas1) {
      b.hidden = true;
      return;
    }
    if (!b.parentNode) $("etiq").append(b);
    const m = T3.avec(E, i, () => LO.maison(E, 1)),
      [x, y] = w.ecran(...((p) => [p[0], 6, p[1]])(milieuDe(m)));
    b.style.transform = `translate(${x.toFixed(0)}px,${y.toFixed(0)}px) translate(-50%,-50%)`;
    b.hidden = !!E.nuit || !!E.noir || (!!ouvert && x > innerWidth - 690);
    mets(b, `${h(l.hL)}, ${Math.round((100 / 3) * (l.R?.pt ?? 1))} % des habitants`);
  });
}
function voisin() {
  voisins3();
  if (bas1 || E.tri) {
    vois.hidden = true;
    return;
  }
  if (!vois.parentNode) $("etiq").append(vois);
  const [x, y] = w.ecran(w.VOIS[0], 6, w.VOIS[1]);
  vois.style.transform = `translate(${x.toFixed(0)}px,${y.toFixed(0)}px) translate(-50%,-50%)`;
  vois.hidden = !!E.nuit || !!E.noir || (!!ouvert && x > innerWidth - 690);
  mets(
    vois,
    E.duo
      ? `${h(E.duo.hL)}, ${100 - DU.partDe(E)} % des habitants`
      : E.voisinFerme
        ? "Clinique, urgences fermées"
        : `Clinique, ${Math.round(100 - M.part(E) * 100)} % des patients`,
  );
}
let sous = {};
function sou(id, v, m) {
  if ((E.noir && !m) || bas1) return;
  const s = (sous[id] ??= { v: 0, t: 0 });
  s.v += v;
  const n = performance.now();
  if ((n - s.t < (CAL.rapide(E) ? 3000 : 900) && !m) || Math.abs(s.v) < 2) return;
  s.t = n;
  const p = w.pos(id);
  if (!p) return;
  const [x, y] = w.ecran(p[0], w.haut(id) + 1.6, p[1]),
    e = document.createElement("span");
  e.className = "so" + (m ? " m" : "");
  e.textContent = m || eur(s.v, 1);
  s.v = 0;
  e.style.left = x - 30 + "px";
  e.style.top = y + "px";
  $("etiq").append(e);
  setTimeout(() => e.remove(), 1500);
}
/* ---------- la crise en cours : une fiche, un rappel à gauche, une étiquette par lieu */
const PLC = plan({
  E: () => E,
  w: () => w,
  T: M.T,
  son,
  eur,
  tel: TL.TEL,
  hote: () => $("etiq"),
  finir: () => {
    comptes();
    conf();
    if (!bloque) fiche({ cs: 1 });
  },
});
let csVu = 0;
/* la crise s'ouvre d'elle-même : tout le reste se range, la carte devient le plan de crise */
function planCrise() {
  if (!E.cs || E.cs.fini || !E.cs.tac) return;
  csVu = E.cs.n;
  if (ecr) ecran(ecr);
  if (bas1) niveau(0);
  if (w.dedans()) sortir();
  chez(0);
  prend(null);
  sel = null;
  fiche(null);
  PLC.ouvre(1);
}
function crise(a) {
  if (a == 1) {
    if (csVu == E.cs?.n) return;
    son("refus");
    planCrise();
  } else if (a == 4 || a == 3) {
    comptes();
    conf();
  } else if (a == 6) {
    if (!PLC.on()) {
      son("refus");
      dit(`${CS.titre(E)} : la crise attend vos ordres.`, 8000);
    }
  } else if (a == 9) {
    son("etape");
    comptes();
    conf();
    if (!PLC.on() && !ecr && !bloque) fiche({ cs: 1 });
  }
}
const rappelCrise = () => {
  const c = E.cs;
  return !c || PLC.on() || ouvert?.cs
    ? ""
    : `<button class="crx" data-crx><strong>${CS.titre(E)}</strong>${c.fini ? "La crise est finie. Lire le bilan." : E.duo ? `Donnez vos ordres. Les cadres décident dans ${Math.max(1, Math.ceil(CS.reste(c)))} jours.` : "La crise attend vos ordres. Ouvrir le plan."}</button>`;
};
/* ---------- ce qui vient d'arriver */
const SAY = saynetes(calme),
  /* une scène attend que l'écran soit libre */ SAYQ =
    []; /* en vitesse rapide, seul l'important s'affiche ; le reste attend dans le journal */
const annonce = (t, ms, oui) => {
  const vu = oui || ouvert?.f == "jo" || !CAL.rapide(E) || CAL.grave(t);
  CAL.note(E, t, vu);
  if (vu) dit(t, ms);
};
function nouvelles() {
  const so = E.ev.filter((z) => z[0] == "sortie");
  for (const [k, a, b] of E.ev) {
    if (k == "saynete") {
      if (!E.duo?.sansS && !document.hidden && !E.nuit && !E.noir && !AR?.actif?.())
        (SAYQ.length > 1 && SAYQ.shift(),
          SAYQ.push({
            ...a,
            n: E.duo?.n || 0,
            txt:
              a.res == "vu"
                ? DU.COUPS[a.c] && (typeof DU.COUPS[a.c].tr == "function" ? DU.COUPS[a.c].tr(E) : DU.COUPS[a.c].tr)
                : "",
          }));
      continue;
    }
    const B = a && bat(a);
    if (k == "crise") crise(a);
    else if (k == "feu") {
      if (bas1) niveau(0);
      if (ecr) ecran(ecr);
      if (w.dedans()) sortir();
      prend(null);
      son("refus");
      if (E.vit != 1 && E.vit && !E.duo) vitesse(1);
      w.va(a);
      fiche({ inc: 1 });
    } else if (k == "feufin") {
      son("etape");
      comptes();
      conf();
      fiche();
    } else if (k == "flux") {
      if (!CAL.rapide(E) && !ouvert && !outil && !ecr && !bloque && !bas1) {
        son("carte");
        fiche({ f: "fx:" + a });
      } else annonce(b[0] + ".", 7000);
      conf();
    } else if (k == "heli") {
      w.heli(a);
      if (E.vit < 3) dit("L'hélicoptère se pose sur le toit des urgences.");
    } else if (k == "sou") {
      if (B) sou(a, b);
      if (E.vit < 3) son("sou");
    } else if (k == "ouvre" && B) {
      son("ouvre");
      annonce(
        `${SERV[B.k].nom} : ${B.niv > 1 ? "le nouveau niveau ouvre" : B.ars ? "le bâtiment est prêt, l'autorisation de l'ARS se fait attendre" : "les portes ouvrent"}.`,
        5500,
        1,
      );
      barre();
    } else if (k == "ars" && B)
      annonce(`L'ARS autorise l'activité : ${SERV[B.k].nom.replace(/^./, (c) => c.toLowerCase())}.`, 5500, 1);
    else if (k == "recrue" && B) w.arrive(E, B, b == "M" ? "#23479a" : "#ffffff");
    else if (k == "part" && B) {
      if (E.vit < 3) sou(a, 0, "un départ");
    } else if (k == "grave" && B && E.vit < 3) sou(a, 0, "trop attendu");
    else if (k == "promo") annonce("Dix-huit diplômés de votre école cherchent un poste.");
    else if (k == "annee") {
      if (!E.seul) bilan(a);
    } else if (k == "carte") {
      if (CAL.garde(E, a, V.CARTES)) {
        alertes();
        continue;
      }
      son("carte");
      const c = E.cartes.find((z) => z.id == a);
      if (c && (V.CARTES[c.k].crise || (E.cartes.length == 1 && !ouvert && !outil && !ecr))) {
        if (ecr) ecran(ecr);
        if (w.dedans()) sortir();
        prend(null);
        sel = null;
        fiche({ c: a });
        if (E.vit > 1 && !E.duo) {
          vAvant = E.vit;
          vitesse(1);
        }
      }
    } else if (k == "reponse") {
      dit(b, 6500);
      barre();
    } else if (k == "dit") annonce(a, 5000);
    else if (k == "curio" || k == "crie") son("carte");
    else if (k == "cug") son("etape");
    else if (k == "nuit") {
      son("nuit");
      soiree();
    } else if (k == "garde") fiche({ n: 1 });
    else if (k == "matin") matin();
    else if (k == "visite") visite(0);
    else if (k == "duo") {
      if (a == "an") montreC = b;
      else if (a == "coup") {
        son("refus");
        if (!ouvert && !outil && !ecr && !bloque && !w.dedans()) fiche({ f: "affaire" });
      } else if (a == "gage") gageC = 1;
      else if (a == "table") {
        duoOn = "table";
        if (E.tri) {
          const i = E.tri.L.findIndex((l) => l.neg?.de == "l");
          if (i >= 0) T3.regarde(E, i);
        }
        fiche(null);
        if (ecr != "duo") ecran("duo");
      } else if (a == "suite") {
        if (CAL.rapide(E)) {
          conf();
          continue;
        }
        son("carte");
        if (!ouvert && !outil && !ecr && !bloque && !w.dedans() && !E.nuit) fiche({ f: "suite" });
      } else son("carte");
      conf();
    }
  }
  E.ev.length = 0;
  const e = M.etape(E);
  if (e) {
    son("etape");
    const s = ETAPES[E.etape]?.ouvre[0];
    if (s)
      grp =
        grp < 0
          ? -1
          : Math.max(
              0,
              GR.findIndex((g) => g[1].includes(s)),
            );
    barre();
    but();
    dit(
      `Étape franchie : ${e.t[0].toLowerCase() + e.t.slice(1)}.${e.prime ? ` ${eur(e.prime, 1)} de crédits.` : ""}`,
      5200,
    );
  }
  if (so.length) {
    const cx = (z) => `Caisse : ${eur(z[1])}. ${z[2]}.`,
      vus = so.filter((z) => {
        const vu = !CAL.rapide(E) || CAL.grosse(z[1]);
        CAL.note(E, cx(z), vu);
        return vu;
      }),
      t = vus.map(cx).join(" "),
      d = $("dit");
    if (t) dit(!d.hidden && d.t0 > performance.now() - 300 ? d.textContent + " " + t : t, 9000);
    comptes();
  }
  decide();
}
/* les décisions gardées : une seule interruption pour toutes. Puis la vitesse choisie revient, une fois la dernière fiche fermée */
function decide() {
  const libre = !ouvert && !outil && !ecr && !bloque && !w.dedans() && !E.nuit && !E.noir && !E.inc;
  if (libre && !E.cartes.length && CAL.point(E)) {
    const v = E.vit;
    son("carte");
    CAL.rend(E);
    if (v > 1 && !E.duo) {
      vitesse(1);
      vAvant = v;
    }
    fiche({ c: E.cartes[0].id });
    alertes();
  } else if (vAvant && E.vit == 1 && libre) {
    const v = vAvant;
    vAvant = 0;
    vitesse(v);
  }
}
/* joN : les messages pas encore lus à l'ouverture, en gras */
let joN = new Set();
const ficheJournal = () => {
  const L = E.jo || [];
  let q = "";
  return (
    entete("Nouvelles", "#152a63") +
    `<section>${
      L.length
        ? L.map((z) => {
            const a = quand(z.t),
              t = a == q ? "" : `<h3>${(q = a)}</h3>`;
            return `${t}<p>${joN.has(z.t + z.x) ? `<b>${z.x}</b>` : z.x}</p>`;
          }).join("")
        : '<p class="gr">Rien pour le moment.</p>'
    }</section>`
  );
};
const quand = (t) => `Année ${Math.floor(t / 364) + 1}, semaine ${Math.floor((t % 364) / 7) + 1}`;
/* ce qui attend votre avis, sans arrêter la partie */
const boutonAttend = () => {
  const n = CAL.attend(E);
  return n ? `<button class="n" data-att><strong>${nb(n, "question")} sans urgence</strong></button>` : "";
};
const boutonJournal = () => {
  const n = CAL.neufs(E);
  return n && ouvert?.f != "jo"
    ? `<button class="n jo" data-f="jo"><strong>${nb(n, "nouvelle")}</strong></button>`
    : "";
};
/* ---------- scènes plein écran */
function scene(s, c = "#152a63") {
  chez(0);
  if (bas1) niveau(0);
  if (ecr) ecran(ecr);
  if (w?.dedans()) sortir();
  bloque = 1;
  const d = $("scene");
  d.className = cote() ? "cote" : "";
  d.style.setProperty("--c", c);
  d.innerHTML = TL.mots(`<div class="in">${E.duo ? DL.explique(s) : s}</div>`);
  TL.habille(d, d);
  d.hidden = false;
  if (!cote()) (d.querySelector(".ch button") || d.querySelector("button"))?.focus({ preventScroll: true });
  d.scrollTop = 0;
}
/* à deux, une page s'ouvre à côté de la carte et le temps continue. Seules les règles du début attendent */
let regl = 0,
  autoB = 0,
  terN = "ville";
/* le territoire de départ */ const cote = () => !!E?.duo && !salonO && !regl;
/* le budget reconduit : les objectifs moyens proposés par l'ARS, et la prévision du jeu */
function reconduit() {
  const L = CT.propose(E);
  autoB = 0;
  if (L.length)
    CT.signe(
      E,
      L.slice(0, 3).map((o) => ({ ...o, n: 1 })),
    );
  E.bil = 0;
  obj = null;
  dit("Budget reconduit, avec trois objectifs moyens. " + (V.depose(E, { ...CT.prevoit(E) }) || ""), 7000);
  ferme();
  garde();
}
const ferme = () => {
  accOn = 0;
  regl = 0;
  $("scene").hidden = true;
  bloque = 0;
  tout();
};
const CLP = "hopital-photos",
  clp = () => (E?.duo ? CLP + "-2" : CLP),
  photos = () => {
    try {
      return JSON.parse(localStorage.getItem(clp())) || {};
    } catch {
      return {};
    }
  };
let PH = {};
const prends = (n) => {
  try {
    PH = { ...photos(), ...PH, [n]: w.photo(E) };
    localStorage.setItem(clp(), JSON.stringify(PH));
  } catch (e) {
    console.warn(e);
  }
};
function bilan(n) {
  const P = E.passe,
    a = P[n - 1],
    p = P[n - 2];
  if (!a) return;
  if (E.duo) autoB = performance.now() + 12e4;
  E.bil = n;
  garde();
  if (!PH[n]) prends(n);
  const X = V.explique(E, n),
    J = V.juge(E, a),
    Pj = V.jugeProjet(E, a, n),
    Oj = CT.juge(E, n);
  const L = [
    ["Séjours et passages", "rec"],
    ["Dotations", "dot"],
    ["Personnel", "pers", -1],
    ["Intérim", "int", -1],
    ["Médicaments et matériel", "med", -1],
    ["Structure et énergie", "ch", -1],
    ["Amortissements", "am", -1],
    ["Intérêts", "fin", -1],
  ];
  scene(
    `${PH[n] ? `<img class="ph" src="${PH[n]}" alt="L'île à la fin de l'année ${n}">` : ""}<h1>Année ${n} : ${eur(a.res, 1)}</h1><p>${a.res > -(a.rec + a.dot) * 0.002 ? "Le compte financier est équilibré." : `Le déficit représente ${((-a.res / (a.rec + a.dot)) * 100).toLocaleString("fr", { maximumFractionDigits: 1 })} % des produits. À partir de 3 %, l'ARS demande un plan de redressement.`} ${nb(a.sorties, "patient")} soignés jusqu'au bout, ${a.partis ? `${nb(a.partis, "personne")} ${a.partis > 1 ? "parties sans être vues" : "partie sans être vue"}` : "aucun départ sans soins"}, ${nb(a.transf, "transfert")}.</p>${Pj && Pj.an == n ? `<p><b>${V.PROJETS[E.projet.k].t} : ${Pj.ok ? "cible tenue" : "cible manquée"}.</b> ${V.pct(Pj.v)} ${V.PROJETS[E.projet.k].nom}, pour une cible de ${V.pct(Pj.but)}. ${Pj.ok ? "L'ARS verse 600 000 €." : Pj.fuite ? "Trop de patients sont repartis ailleurs pour que la cible compte." : "L'ARS attend mieux l'an prochain."}</p>` : ""}<div class="tb"><span></span><b>Année ${n}</b><b>${p ? `Année ${n - 1}` : ""}</b>${L.filter(
      (z) => a[z[1]] > 0.5 || (p && p[z[1]] > 0.5),
    )
      .map(
        ([t, k, s]) => `<span>${t}</span><b>${eur(a[k] * (s || 1))}</b><span>${p ? eur(p[k] * (s || 1)) : ""}</span>`,
      )
      .join(
        "",
      )}</div>${X.length ? `<h2>Ce qui a fait bouger le résultat</h2><div class="tb d">${X.map(([v, t]) => `<span>${t}</span><b>${eur(v, 1)}</b>`).join("")}</div>` : ""}${Oj ? `<h2>Vos objectifs</h2><div class="tb"><span></span><b>Visé</b><b>Obtenu</b>${Oj.map((o) => `<span>${CT.OBJ[o.k].t}<br>${o.ok ? "Tenu" : "Manqué"}, ${eur(o.m, 1)}</span><b>${CT.OBJ[o.k].f(o.but)}</b><span>${CT.OBJ[o.k].f(o.v)}</span>`).join("")}</div>` : ""}${J ? `<h2>Votre prévision</h2><div class="tb"><span></span><b>Prévu</b><b>Réel</b>${J.li.map((z) => `<span>${z.t}</span><b>${eur(z.v)}</b><span>${eur(z.r)}</span>`).join("")}</div><p>${J.ok == 3 ? "Les trois lignes tombent à moins de 10 % : l'ARS vous croit, et ajoute 300 000 € de crédits." : J.ok < 2 ? `${J.ok ? "Une seule ligne tombe" : "Aucune ligne ne tombe"} à moins de 10 %. L'ARS relira vos prochaines prévisions deux fois.` : "Deux lignes sur trois tombent à moins de 10 %."}</p>` : ""}<div class="ch"><button data-s="${n == 5 && !E.duo ? "partir" : "an"}"><strong>${n == 5 && !E.duo ? "Quitter l'hôpital" : `Préparer l'année ${n + 1}`}</strong></button>${E.duo ? '<button class="s" data-s="reconduit"><strong>Reconduire le budget</strong><span id="aub">sans rien changer</span></button>' : ""}</div>`,
    a.res >= 0 ? "#197754" : a.res > -(a.rec + a.dot) * 0.03 ? "#152a63" : "#8f1f19",
  );
}
/* ---------- la nuit de garde et son lendemain */
function soiree() {
  prend(null);
  sel = null;
  garde();
  scene(
    `<h1>17 h, vous êtes de garde</h1><p>${E.nuit?.s ? "Les urgences sont calmes. Le pont est mouillé, et le brouillard monte." : "La grippe remplit les urgences."} Le temps passe à l'heure : les patients, les lits et les équipes sont ceux de votre hôpital, ce soir.</p><p>Les médecins décident qui est soigné d'abord et qui peut sortir. Vous décidez des moyens.</p><div class="ch"><button data-s="garde"><strong>Prendre la garde</strong></button></div>`,
  );
}
function matin() {
  const N = E.derniere,
    R = N.res;
  fiche(null);
  scene(
    `<h1>7 h, la relève</h1><p>${R.gr ? `${nb(R.gr, "patient grave").replace("patient graves", "patients graves")} ${R.gr > 1 ? "ont" : "a"} trop attendu.` : "Aucun patient grave n'a trop attendu."} ${R.tr ? `${nb(R.tr, "transfert")} vers un autre hôpital.` : "Aucun transfert."} ${R.pa ? `${nb(R.pa, "personne")} ${R.pa > 1 ? "sont parties" : "est partie"} sans être ${R.pa > 1 ? "vues" : "vue"}.` : ""}</p>${N.s ? "" : `<p>${E.pret == 1 && N.gardes ? `Les ${N.gardes} lits gardés depuis l'alerte grippe ont ouvert dès 17 h.` : E.pret == 2 ? "Les équipes avaient été vaccinées : elles ont pris la garde moins fatiguées." : "Rien n'avait été préparé avant la vague : la nuit a commencé sans lit d'avance."}</p>`}<dl class="mc">${N.log.map(([h1, t]) => `<dt>${h1}</dt><dd>${t}</dd>`).join("")}</dl><h2>Ce que l'hôpital retient</h2><div class="ch">${V.LECONS.map((l, i) => ((l.s && !N.s) || l.no?.(E) || (E.lecons?.includes(l.t) && !l.t.startsWith("Classer")) ? "" : `<button data-le="${i}" class="${l.t.startsWith("Classer") ? "s" : ""}"><strong>${l.t}</strong>${l.e}</button>`)).join("")}</div>`,
    "#23479a",
  );
}
/* ---------- la certification : on refait le trajet sur la carte */
function visite(i) {
  const v = E.visite;
  if (E.duo)
    return scene(
      `<h1>${v.note}</h1><p>La certification est passée. ${v.ok} points conformes sur ${v.sur}, relevés sur le trajet d'un seul patient : ${v.p.toLowerCase()}.</p><div class="tb d">${v.pas
        .map((z) => {
          const b = bat(z.b);
          return b
            ? z.q
                .map(
                  ([o, t]) =>
                    `<span>${SERV[b.k].nom} : ${t.replace(/^./, (c) => c.toLowerCase())}</span><b>${o ? "Conforme" : "Écart"}</b>`,
                )
                .join("")
            : "";
        })
        .join("")}</div><div class="ch"><button data-s="x"><strong>Fermer</strong></button></div>`,
      v.note.startsWith("Certifié") && !v.note.includes("sous") ? "#197754" : v.note[0] == "N" ? "#8f1f19" : "#23479a",
    );
  if (i >= v.pas.length) {
    fiche(null);
    sel = null;
    bloque = 0;
    scene(
      `<h1>${v.note}</h1><p>${v.ok} points conformes sur ${v.sur}, relevés sur le trajet d'un seul patient. Les évaluateurs n'ont ouvert aucun classeur.</p><div class="ch"><button data-s="x"><strong>Reprendre</strong></button></div>`,
      v.note.startsWith("Certifié") && !v.note.includes("sous") ? "#197754" : v.note[0] == "N" ? "#8f1f19" : "#23479a",
    );
    return;
  }
  bloque = 2;
  const z = v.pas[i],
    b = bat(z.b);
  sel = z.b;
  w.va(z.b);
  if (!b) return visite(i + 1);
  document.body.classList.add("fi");
  w.decale(200);
  ouvert = null;
  const f = $("fiche");
  f.hidden = false;
  f.der = "";
  f.innerHTML = `<header class="${enc(SERV[b.k].c)}" style="--c:${SERV[b.k].c}"><h2>${SERV[b.k].nom}</h2></header><section><p class="gr">${i ? "Le trajet continue ici." : `Les évaluateurs ont tiré un dossier : ${v.p.toLowerCase()}. Ils refont son trajet.`}</p><dl class="cq">${z.q.map(([o, t]) => `<dt>${t}</dt><dd class="${o ? "p" : "m"}">${o ? "Conforme" : "Écart"}</dd>`).join("")}</dl><button class="bt" data-vi="${i + 1}">${i + 1 < v.pas.length ? "Suivre le patient" : "Entendre la décision"}</button></section>`;
}
/* ---------- l'année à venir : trois objectifs avec l'ARS, puis le budget. Les années passées sont toujours sous les yeux */
let prev = null,
  obj = null;
/* les années passées, en barres : la dernière en jaune */
const passe = (o) => {
  const A = E.passe.slice(-4),
    V1 = A.map((a) => o.v(a)),
    mx = Math.max(...V1.map(Math.abs), 1e-6);
  return `<div class="hi">${V1.map((v, i) => `<span><b>${o.f(v)}</b><i style="height:${Math.max(3, (Math.abs(v) / mx) * 34).toFixed(0)}px;background:${i == A.length - 1 ? "#f0b91e" : v < 0 ? "#e08a80" : "#8ba3c7"}"></i>an ${E.passe.length - A.length + i + 1}</span>`).join("")}</div>`;
};
const conseil = (c, b) => {
  const a = b && c.a,
    t = `<strong>${c.t}</strong>${c.e}`;
  return a
    ? `<button ${a.b ? `data-carte="${a.b}"` : a.o ? `data-cta="${a.o}"` : a.regles ? "data-regles" : `data-ecran="${a.ecr}"`}>${t}</button>`
    : `<p>${t}</p>`;
};
function objectifs() {
  const L = CT.propose(E),
    n = M.annee(E),
    [t, x] = V.ANNEES[n - 1] || ["Continuer", ""];
  if (!L.length) return budget();
  obj = L.map((o, i) => ({ ...o, n: i < 3 ? 1 : -1 }));
  scene(`<h1>Année ${n} : ${t.toLowerCase()}</h1><p>${x}</p><div id="ob"></div>`);
  peintO();
}
function peintO() {
  const n = obj.filter((o) => o.n >= 0).length,
    g = obj.reduce((s, o) => s + (o.n >= 0 ? CT.PALIERS[o.n][1] : 0), 0);
  $("ob").innerHTML = `<h2>Trois objectifs avec l'ARS</h2>${obj
    .map((o, i) => {
      const O = CT.OBJ[o.k];
      return `<section class="ob${o.n >= 0 ? " on" : ""}"><h3>${O.t}</h3>${passe(O)}<div class="pa">${CT.PALIERS.map(([p, m], j) => `<button data-ob="${i}:${j}" aria-pressed="${o.n == j}" ${n > 2 && o.n < 0 ? "disabled" : ""}><span>${p}</span><b>${O.f(o.L[j])}</b><span>${eur(m)}</span></button>`).join("")}</div>${
        o.n >= 0
          ? `<div class="co2">${
              CT.conseils(E, o.k)
                .slice(0, 2)
                .map((c) => conseil(c))
                .join("") || "<p>Rien d'urgent à corriger ici.</p>"
            }</div>`
          : ""
      }</section>`;
    })
    .join(
      "",
    )}<p>${n < 3 ? `Encore ${3 - n} à choisir.` : `${n > 2 ? "Pour changer, cliquez d'abord sur un palier déjà choisi. " : ""}Jusqu'à ${eur(g)} de crédits si tout est tenu. Un objectif manqué coûte un tiers de sa somme. Les conseils restent dans l'écran Budget toute l'année.`}</p><div class="ch"><button data-s="objectifs" ${n < 3 ? "disabled" : ""}><strong>Préparer le budget</strong></button></div>`;
}
const LB = [
  ["act", "Recettes de l'activité", "rec", (a) => a.rec],
  ["pers", "Personnel et intérim", "pers", (a) => a.pers + a.int],
  ["dep", "Médical, hôtelier, énergie", "dep", (a) => a.med + a.ch],
];
function budget() {
  prev = CT.prevoit(E);
  const O = CT.ouvertures(E),
    K = E.bats.filter((b) => b.ch && SERV[b.k].S).map((b) => SERV[b.k].nom),
    A = E.passe.slice(-3),
    n0 = E.passe.length - A.length;
  scene(
    `<h1>Le budget de l'année ${M.annee(E)}</h1><p>La proposition prolonge le rythme de vos dernières semaines${K.length ? `, avec ${K.length > 1 ? "les chantiers en cours" : "le chantier en cours"} : ${K.join(", ").toLowerCase()}` : ""}. Ajoutez ce que vous comptez ouvrir, et corrigez si vous en savez plus.</p>${O.length ? `<div class="ou">${O.map((o, i) => `<button data-ou="${i}" aria-pressed="false">${o.t}</button>`).join("")}</div>` : ""}<table class="tp"><thead><tr><th></th>${A.map((_, i) => `<th>An ${n0 + i + 1}</th>`).join("")}<th>Votre prévision</th><th></th></tr></thead><tbody>${LB.map(([k, l, , f]) => `<tr><th><label for="c-${k}">${l}</label></th>${A.map((a) => `<td>${eur(f(a))}</td>`).join("")}<td><b id="o-${k}"></b></td><td class="cu1"><input type="range" id="c-${k}" data-cu="${k}" min="-30" max="60" step="1" value="0"></td></tr>`).join("")}<tr><th>Résultat</th>${A.map((a) => `<td>${eur(a.res, 1)}</td>`).join("")}<td><b id="o-res"></b></td><td></td></tr></tbody></table><p id="pr"></p><div class="ch"><button class="s" data-s="an"><strong>Revoir les objectifs</strong></button><button data-s="budget"><strong>Transmettre à l'ARS</strong></button></div>`,
  );
  prev.O = O;
  calcB();
}
function calcB() {
  const b = prev.base;
  for (const [k, , q] of LB)
    $("o-" + k).textContent =
      eur(b[q] * (1 + prev[k] / 100)) + (prev[k] ? ` (${prev[k] > 0 ? "+" : "−"}${Math.abs(prev[k])} %)` : "");
  const t = V.totalPrevu(prev),
    pr = b.rec * (1 + prev.act / 100) + b.dot;
  $("o-res").textContent = eur(t, 1);
  const o = obj?.find((z) => z.k == "res" && z.n >= 0),
    v = t / pr;
  document.querySelectorAll("[data-ou]").forEach((e, i) => e.setAttribute("aria-pressed", prev.ouv.includes(i)));
  $("pr").innerHTML =
    `Avec ${eur(b.dot)} de dotations, et ${eur(b.am + b.fin)} d'amortissements et d'intérêts. ${t < -pr * 0.03 ? "<b>Au-delà de 3 % de déficit, l'ARS demandera un plan de redressement.</b> " : ""}${o ? `Votre objectif de résultat est de ${CT.OBJ.res.f(o.L[o.n])} des recettes : cette prévision donne <b>${CT.OBJ.res.f(v)}</b>. ` : ""}Dans un an, l'ARS comparera chaque ligne, à 10 % près.`;
}
document.addEventListener("input", (e) => {
  const D = e.target.dataset || {};
  if (D.env) {
    Q.regleEnv(E, D.env, +e.target.value);
    e.target.parentNode.querySelector("b").textContent = `${e.target.value} %, ${eur(Q.envAn(E, D.env))}`;
  }
  if (D.fl) {
    Q.flux(E).prog = +e.target.value;
    e.target.parentNode.querySelector("b").textContent = e.target.value + " %";
  }
  const k = D.cu;
  if (k) {
    prev[k] = +e.target.value;
    calcB();
  }
});
/* ---------- le départ : l'hôpital vit un an sans vous */
function partir() {
  E.bil = 0;
  const S = V.sansVous(E);
  scene(
    `<h1>Vous rendez les clés</h1><p>L'hôpital continue. Personne ne répond à votre place, personne ne règle rien.</p><div class="ba"><i id="ba"></i></div>`,
  );
  const f = () => {
    const fini = S.pas(160);
    E.ev.length = 0;
    $("ba").style.width = Math.min(100, S.frac() * 100) + "%";
    if (!fini) return requestAnimationFrame(f);
    E.termine = 1;
    garde();
    montreBilan();
  };
  requestAnimationFrame(f);
}
function montreBilan() {
  const p = E.projet,
    P = p && V.PROJETS[p.k],
    J = DP.juge(E, P ? [P.t, P.v(E.passe[4]), V.cible(P, 5), P.nom, p.ok, p.n] : null),
    ph = [0, 1, 2, 3, 4, 5]
      .filter((i) => PH[i])
      .map(
        (i) =>
          `<figure><img src="${PH[i]}" alt=""><figcaption>${i ? `Année ${i}` : "Le premier jour"}</figcaption></figure>`,
      )
      .join("");
  scene(
    DP.page(E, J, ph ? `<div class="fi">${ph}</div>` : "") +
      `<div class="ch"><button data-s="libre" class="s"><strong>Continuer sur cette île</strong></button><button data-s="neuf" data-sur="1"><strong>Nouvel hôpital</strong></button></div>`,
    J.rang[2],
  );
}
function accueil(a) {
  if (E.duo) return gesteS("menu");
  if (bas1) niveau(0);
  accOn = 1;
  const T = (E.traits || []).map((k) => V.TRAITS[k]);
  scene(
    `<h1>Plan blanc</h1><p>Vous dirigez l'hôpital de Port-Clair. ${T.map((t) => t.x).join(" ")}</p><p>Chaque patient garde sa place tant que la suivante n'est pas libre. Bâtissez ce qui manque derrière les urgences.</p><p>Vous avez cinq ans. Le bilan comptera les patients, les équipes, les comptes, le chemin parcouru, puis une année sans vous.</p><p>Glissez pour déplacer la carte, clic droit pour la tourner, molette pour approcher. Un double clic fait entrer dans un bâtiment. Espace met en pause.</p>${TL.TEL && !TL.garde() ? "<p><b>Ce navigateur refuse de garder la partie : elle sera perdue à la fermeture de la page.</b></p>" : ""}${TL.TEL && TL.aPoser() ? "<p><b>Pour avoir l'icône : touchez Partager, puis « Sur l'écran d'accueil ». Jouez ensuite depuis l'icône : une partie commencée ici n'y apparaît pas.</b></p>" : ""}${a ? "" : VI.choix((terN = E.vi?.ter || "ville"))}<div class="ch">${a ? `<button data-s="x"><strong>Reprendre</strong>${MOISN[M.mois(a)]}, année ${M.annee(a)}</button><button class="s" data-s="neuf" data-sur="1"><strong>Nouvel hôpital</strong></button>` : `<button data-s="debut"><strong>Commencer</strong>avec la prise en main</button><button class="s" data-s="debut" data-sans="1"><strong>Commencer</strong>sans aide</button><button class="s" data-parties><strong>Ouvrir une partie</strong>enregistrée</button>`}<button class="s" data-duo="debut"><strong>Jouer à deux</strong>sur le même Wi-Fi</button></div>${a && DP.peut(E) ? '<div class="ch"><button class="s" data-bilanfin><strong>Revoir le bilan des cinq ans</strong></button></div>' : ""}${a ? '<div class="ch"><button class="s" data-parties><strong>Enregistrer ou ouvrir</strong>cinq emplacements</button></div>' : ""}`,
  );
  $("scene").className = "acc";
  if (TL.TEL) w.decale(0, innerHeight * 0.3);
  else w.decale(-300);
}
function finie() {
  scene(
    `<h1>Administration provisoire</h1><p>La caisse est tombée sous −4,5 M€. L'ARS confie l'hôpital à un administrateur. Vos recettes couvraient ${Math.round((100 * (E.an.rec + E.an.dot)) / Math.max(1, E.an.pers + E.an.int + E.an.med + E.an.ch + E.an.fin + E.an.am))} % de vos charges.</p><p>Le seuil est celui du jeu. En réalité, l'ARS le décide quand un plan de redressement échoue, ou quand la sécurité des patients est gravement en cause.</p><div class="ch"><button data-s="neuf"><strong>Recommencer</strong></button></div>`,
    "#8f1f19",
  );
}
/* ---------- les gestes */
document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  const d = b.dataset;
  if (b.closest(".cz,.agt,.crie,.envoi")) return;
  son("clic");
  if (d.gt !== undefined) {
    const g = document.body.classList.toggle("gt");
    try {
      localStorage.setItem("plan-blanc-textes", g ? "grands" : "");
    } catch {}
    return vues();
  }
  if (d.att !== undefined) {
    prend(null);
    sel = null;
    CAL.rend(E);
    if (E.cartes.length) fiche({ c: E.cartes.at(-1).id });
    return alertes();
  }
  if (d.env !== undefined) {
    plus = 0;
    vues();
    return VF.ouvre(1);
  }
  if (d.rap !== undefined) {
    rapide = !rapide;
    try {
      localStorage.setItem("hopital-calme", rapide ? "oui" : "non");
    } catch {}
    return vues();
  }
  if (d.son !== undefined) {
    coupe();
    vues();
    return temps();
  }
  if (d.cle !== undefined) {
    E.cle = d.cle;
    V.apprends(E, "cle");
    peint();
    return vues();
  }
  if (d.hj) {
    HJ.regle(E, d.hj);
    son("clic");
    return fiche();
  }
  if (d.img) {
    IG.regle(E, d.img);
    son("clic");
    return fiche();
  }
  if (d.chez !== undefined) return chez(0);
  if (d.riv !== undefined) {
    const a = E.tri?.f;
    T3.regarde(E, +d.riv);
    son("clic");
    if (ecr == "duo") {
      if (a == +d.riv && b.closest("#onglets")) return ecran("duo");
      conf();
      return peint();
    }
    return ecran("duo");
  }
  if (d.va !== undefined) {
    T3.regarde(E, +d.va);
    chezO = 0;
    return S2.fant() ? chez(1) : ecran("duo");
  }
  if (d.copie !== undefined) return void copie();
  if (d.colle !== undefined) return void colle();
  if (d.lot) {
    const [a, n] = d.lot.split(":"),
      i = n % 9,
      g = (n / 9) | 0;
    if (a == "v") {
      const l = LO.LOTS[i];
      w.regarde((l.x + g * LO.DX + 2) * M.T, (l.z + 2) * M.T, 1.1);
      return fiche({ lot: +n });
    }
    if (LO.avecBande(E, g, () => (a == "p" ? LO.prend(E, i) : LO.reprend(E, i, S2.fant())))) {
      son("pose");
      comptes();
      garde();
    } else son("refus");
    return fiche();
  }
  if (d.sam) {
    if (AS.accepte(E)) son("clic");
    return;
  }
  if (d.vp) {
    if (d.vp == "va") vitesse(vitA);
    else if (d.vp == "oui") vitesse(S2.accepteV() || E.vit);
    else if (d.vp == "non") S2.refuse();
    else S2.propose(+d.vp);
    son("clic");
    return lienE();
  }
  if (d.gage) return gageur(d.gage);
  if (d.ec == "bilan" || d.ec?.includes(":")) {
    if (d.ec.startsWith("vol:")) {
      volV = d.ec.slice(4);
      son("clic");
      if (ecr != "ville") return ecran("ville");
      $("ecran").scrollTop = 0;
      return peint();
    }
    const r = EC.geste(E, d.ec);
    if (r) {
      son("etape");
      dit(r, 6500);
      comptes();
      conf();
      garde();
    } else son("refus");
    return peint();
  }
  if (d.vi) {
    const r = VI.demande(E);
    if (r) {
      son("pose");
      dit(r, 7000);
      comptes();
      garde();
    } else son("refus");
    return peint();
  }
  if (d.te) {
    terN = d.te;
    if (!salonO) VI.fonde(E, terN);
    b.parentElement.querySelectorAll("button").forEach((z) => z.setAttribute("aria-pressed", z == b));
    const x = $("tex");
    if (x) x.textContent = VI.TER[terN].x;
    son("clic");
    return;
  }
  if (d.duo) return gesteS(d.duo, b);
  if (d.du) return gesteD(d.du);
  if (d.qv) return versQ(d.qv);
  if (d.tjn) return versT(d.tjn);
  if (d.tjb) {
    const r = TJ.ouvreRoute(E);
    if (r) {
      son("pose");
      dit(r);
    }
    return etiquettes();
  }
  if (d.tj || d.tjx) {
    const r = d.tj ? TJ.amenage(E, d.tj) : TJ.enleve(E, d.tjx);
    son(r ? "pose" : "refus");
    if (r) dit(r);
    comptes();
    return fiche();
  }
  if (d.par) {
    parT = +d.par;
    if (ecr) ecran(ecr);
    prend("par");
    return;
  }
  if (d.tu) {
    if (d.tu == "lu") {
      tuX.lu = 1;
      fiche(null);
    } else if (d.tu == "stop") {
      E.pem = -1;
      dit("Vous pouvez la relancer depuis Menu.");
    } else if (d.tu == "passe") {
      E.pem++;
      if (E.pem >= TU.PAS.length) E.pem = -1;
    } else {
      E.pem = 0;
      tuX = {};
      cam0 = "";
      plus = 0;
      vues();
    }
    return but();
  }
  if (d.co) {
    const [g, k] = d.co.split(":"),
      r = CP[g](E, k);
    if (r) {
      son("etape");
      dit(r);
      comptes();
    } else son("refus");
    return fiche();
  }
  if (d.sjl) {
    const [i, k] = d.sjl.split(":"),
      r = SJ.lance(E, bat(+i), k);
    if (r) {
      son("etape");
      dit(r);
      comptes();
    } else son("refus");
    return fiche();
  }
  if (d.sjc) {
    const [i, k] = d.sjc.split(":");
    SJ.consigne(E, bat(+i), +k);
    return fiche();
  }
  if (d.sja) {
    const [i, k] = d.sja.split(":");
    SJ.arrete(E, bat(+i), k);
    return fiche();
  }
  if (d.am) {
    const [i, k] = d.am.split(":"),
      r = AP.lance(E, bat(+i), k);
    if (r) {
      son("etape");
      dit(r);
      comptes();
    } else son("refus");
    return fiche();
  }
  if (d.md) {
    const [i, k] = d.md.split(":");
    AP.regleMode(E, bat(+i), +k);
    return fiche();
  }
  if (d.rem) {
    const r = GD.remede(E, d.rem);
    if (r) {
      son("etape");
      dit(r);
      comptes();
    } else son("refus");
    return fiche();
  }
  if (d.reno) {
    const r = GD.renove(E, bat(+d.reno));
    if (r) {
      son("pose");
      dit(r);
      comptes();
    } else son("refus");
    return fiche();
  }
  if (d.perso) {
    TR.montre(d.perso);
    return ecran("politique");
  }
  if (d.dedans) {
    return fiche({ b: +d.dedans });
  }
  if (d.bilanfin !== undefined) return montreBilan();
  if (d.regret !== undefined) {
    const n = M.annule(E);
    if (n) {
      choisit(n.id);
      dit(`${SERV[n.k].nom} : le bâtiment est de retour.`);
    }
    return alertes();
  }
  if (d.partie !== undefined) {
    prend(null);
    choisit(null);
    return accueil(E);
  }
  if (d.niv) return niveau(+d.niv);
  if (d.fx) {
    PU.type(d.fx);
    return peint();
  }
  /* les filtres de flux : la carte pâlit, puis un seul flux se colore */
  if (d.fxo !== undefined) {
    vue = vue == "flux" ? "" : "flux";
    typeC = "";
    fiche(null);
    return vues();
  }
  if (d.fxl !== undefined) {
    typeC = typeC == d.fxl ? (d.fxl.split(":")[1] ? "logi" : "") : d.fxl;
    return cles();
  }
  if (d.fxv) {
    if (ecr) ecran(ecr);
    fiche(null);
    sel = null;
    vue = "flux";
    typeC = d.fxv;
    return vues();
  }
  if (d.fxe) {
    PU.type(d.fxe);
    return ecr == "flux" ? peint() : ecran("flux");
  }
  if (d.fxr) {
    const [a, i] = d.fxr.split(":");
    RS.regl(E)[a] = +i;
    E.netV = (E.netV || 0) + 1;
    V.apprends(E, "f_" + { arm: "soi", vis: "pub", liv: "logi" }[a]);
    return peint();
  }
  if (d.crx != null) {
    PU.type("logi");
    CH.choisit("dec");
    return ecran("flux");
  }
  if (d.lg) {
    LG.regle(E, d.lg);
    son("clic");
    return peint();
  }
  if (d.lgs) {
    CH.choisit(d.lgs);
    return peint();
  }
  if (d.ssp) {
    E.ss.pat = +d.ssp;
    E.netV = (E.netV || 0) + 1;
    return fiche();
  }
  if (d.ssr) {
    const r = RS.sous(E).r.find((z) => z.id == d.ssr);
    return demande(
      "Enlever ce local ?",
      `${RS.LOC[r.k].nom} : il faudra payer à nouveau pour le reconstruire.`,
      "Enlever",
      () => {
        RS.retire(E, r.id);
        comptes();
        fiche({ f: "sous" });
      },
    );
  }
  if (d.et1) {
    const [a, i] = d.et1.split(":");
    return (a == "r" ? fiche({ f: d.et1 }) : niveau(0), a == "b" && (choisit(+i), w.va(+i)));
  }
  if (d.parties !== undefined) {
    if (ecr) ecran(ecr);
    prend(null);
    choisit(null);
    return parties();
  }
  if (d.case) {
    const [a, i] = d.case.split(":");
    return gesteP(a, i);
  }
  if (d.sauve !== undefined) return enregistre();
  if (d.ouvrir !== undefined) return $("fich").click();
  if (d.ec) return ecran(d.ec);
  if (d.cf !== undefined) {
    if (ecr) ecran(ecr);
    cOn = !cOn;
    return conf();
  }
  if (d.plus !== undefined) {
    plus = !plus;
    if (!plus) {
      vOn = 0;
      vue = "";
    }
    return vues();
  }
  if (d.q) {
    TR.choisit(d.q);
    return peint();
  }
  if (d.sx) return fiche({ g: { t: "marque", i: +d.sx } });
  if (d.su) {
    const r = SU.geste(E, d.su);
    if (r) {
      dit(r, 7000);
      son("etape");
      ferme();
    }
    comptes();
    conf();
    return;
  }
  if (d.po) {
    const r = TR.geste(E, d.po);
    if (r) {
      dit(r, 7000);
      son("etape");
    }
    E.ev = E.ev.filter((z) => z[0] != "reponse");
    comptes();
    conf();
    alertes();
    peint();
    if (ouvert) fiche();
    return;
  }
  if (d.carte) {
    const i = +d.carte;
    if (ecr) ecran(ecr);
    choisit(i);
    w.va(i);
    return;
  }
  if (d.pt) {
    ecran(ecr);
    return fiche({ p: +d.pt });
  }
  if (d.regles !== undefined) {
    ecran(ecr);
    return choisitF("regles");
  }
  if (d.pl) {
    const B = bat(+PU.foc());
    if (B) M.regleLits(E, B, B.ouv + +d.pl * (SERV[B.k].lits > 9 && !e.shiftKey ? 2 : 1));
    return peint();
  }
  if (d.fr) {
    Q.flux(E).res = +d.fr;
    return peint();
  }
  if (d.fh) {
    Q.flux(E).heb = +d.fh;
    return peint();
  }
  if (d.ft) {
    Q.flux(E).tr = +d.ft;
    return peint();
  }
  if (d.fs) {
    Q.flux(E).assis = +d.fs;
    V.apprends(E, "assis");
    return peint();
  }
  if (d.fu) {
    Q.flux(E).uh = +d.fu;
    V.apprends(E, "uhcd");
    return peint();
  }
  if (d.tri5 !== undefined) {
    V.apprends(E, "tri5");
    return ecran("flux");
  }
  if (d.tri) {
    PU.tri(d.tri);
    return peint();
  }
  {
    const f = d.cy
      ? () => Q.changeCycle(E, d.cy)
      : d.cyv
        ? () => Q.changeCycle(E, d.cyv, 1)
        : d.acte
          ? () => Q.agit(E, d.acte)
          : d.ana
            ? () => Q.analyse(E, d.ana)
            : d.exo
              ? () => Q.exerce(E, d.exo)
              : d.mat
                ? () => Q.matinee(E, bat(+d.mat))
                : 0;
    if (f) {
      const r = f();
      if (r) {
        dit(r, 8000);
        son("etape");
      }
      comptes();
      peint();
      if (ouvert) fiche();
      return;
    }
  }
  if (d.gp) {
    const [a, k] = d.gp.split(":");
    if (a == "voir") gpV = gpV == k ? "" : k;
    else {
      const r = a == "lance" ? GP.lance(E, k) : GP.abandonne(E);
      if (r) dit(r, 6500);
      else son("refus");
      comptes();
      conf();
    }
    return fiche();
  }
  if (d.pol) {
    const r = PL.geste(E, d.pol);
    if (r) dit(r);
    son("clic");
    comptes();
    return peint();
  }
  if (d.cad) {
    const r = CA.geste(E, d.cad);
    if (r) dit(r);
    else if (r === null) {
      son("refus");
    } else son("clic");
    return peint();
  }
  if (d.eq) {
    const [a, i] = d.eq.split(":"),
      B = bat(+i);
    if (a == "prio") {
      const v = !B.prio;
      E.bats.forEach((z) => (z.prio = 0));
      B.prio = v ? 1 : 0;
    }
    if (a == "int") B.int = B.int ? 0 : 1;
    if (a == "prete") {
      const r = M.prete(E, B);
      if (r) dit(`${nb(r.n, "soignant")} ${r.n > 1 ? "partent" : "part"} ${SERV[r.z.k].de}.`);
    }
    return peint();
  }
  if (d.jr !== undefined) return void pivote();
  if (d.vk) {
    voieK = d.vk;
    pose = null;
    barre();
    return void fiche({ o: "voie" });
  }
  if (d.jm) {
    const B = ouvert?.b && bat(ouvert.b);
    if (B?.k == "arb") {
      B.mod = d.jm;
      son("pose");
    } else {
      modJ = d.jm;
      pose = null;
    }
    return fiche();
  }
  if (d.fac) {
    const B = bat(+d.fac);
    B.st = (B.st ?? B.id) + 1;
    son("pose");
    return;
  }
  if (d.entrer) return entrer(+d.entrer);
  if (d.sortir !== undefined) return sortir();
  if (d.et) {
    w.etage(+d.et);
    return dedans();
  }
  if (d.grs != null) {
    grS = +d.grs;
    return barre();
  }
  if (d.gr) {
    grp = grp == +d.gr ? -1 : +d.gr;
    prend(null);
    return barre();
  }
  if (d.vs !== undefined) {
    vOn = !(vOn || vue);
    vue = "";
    return vues();
  }
  if (d.v) {
    vAvant = 0;
    return vitesse(+d.v);
  }
  if (d.f) {
    if (d.f == "voisin" && E.duo) return S2.fant() ? chez(1) : ecr == "duo" ? 0 : ecran("duo");
    if ((d.f == "deces" || d.f == "voisin" || d.f.startsWith("dur:")) && ecr) ecran(ecr);
    return choisitF(d.f);
  }
  if (d.u !== undefined) {
    vue = vue == d.u ? "" : d.u;
    return vues();
  }
  if (d.o) return prend(outil == d.o ? null : d.o);
  if (d.x !== undefined) {
    prend(null);
    return choisit(null);
  }
  if (d.mf !== undefined) {
    E.butF = E.etape || 0;
    but();
    return dit("Panneau fermé. Il se rouvre depuis Menu, « Objectif en cours ».", 5000);
  }
  if (d.mo !== undefined) {
    E.butF = null;
    butR = false;
    plus = 0;
    vues();
    return but();
  }
  if (d.m !== undefined) {
    butR = !(butR ?? ((E.etape || 0) > 2 || !!TL.TEL));
    return but();
  }
  if (d.i) {
    const p = M.prixIle(E);
    if (b.dataset.ok) {
      if (M.etend(E, d.i)) {
        dit("La mer a reculé. Le terrain est à vous.");
        setTimeout(() => w.centre(), 60);
      } else dit("La caisse ne le permet pas.");
    } else {
      b.dataset.ok = 1;
      b.lastChild.textContent = eur(p) + " ?";
      return;
    }
    return barre();
  }
  if (d.re) {
    const r = V.regle(E, d.re);
    if (r) dit(r);
    son("etape");
    vues();
    return fiche();
  }
  if (d.c) return (prend(null), (sel = null), fiche({ c: +d.c }));
  if (d.r) {
    const c = E.cartes.find((z) => z.id == ouvert.c);
    let r = null;
    if (c) r = V.repond(E, c, +d.r);
    comptes();
    if (r && !E.nuit && !E.noir) {
      E.ev = E.ev.filter((z) => z[0] != "reponse");
      barre();
      return fiche({ res: { c: { k: c.k }, r, q: V.texte(V.CARTES[c.k].c[+d.r].t, E) } });
    }
    return fiche(null);
  }
  if (d.g) {
    V.decideNuit(E, +d.g);
    return fiche();
  }
  if (d.le) {
    V.retiens(E, +d.le);
    return ferme();
  }
  if (d.vi) return visite(+d.vi);
  if (d.b) {
    const i = +d.b;
    if (sel == i && !w.dedans() && b.classList.contains("et") && entrable(bat(i))) return entrer(i);
    if (w.dedans() && w.dedans().id != i) entrable(bat(i)) ? entrer(i) : sortir();
    choisit(i);
    if (!w.dedans()) w.va(i);
    return;
  }
  if (d.dos) {
    const j = M.deposeDossier(E, d.dos);
    if (j) dit(`Dossier déposé. Réponse dans ${nb(Math.ceil((j - E.t) / 7), "semaine")}.`);
    V.apprends(E, "dossier");
    comptes();
    return fiche();
  }
  if (d.e) {
    if (M.emprunte(E, +d.e)) {
      comptes();
      fiche();
      peint();
      dit(`${eur(+d.e)} versés en caisse.`);
    }
    return;
  }
  if (d.l) {
    const B = bat(ouvert.b);
    M.regleLits(E, B, B.ouv + +d.l * (SERV[B.k].lits > 9 && !e.shiftKey ? 2 : 1));
    return fiche();
  }
  if (d.conv) {
    const B = bat(ouvert.b),
      k = d.conv;
    return demande(
      "Reconvertir ce bâtiment ?",
      `${SERV[B.k].nom} devient ${SERV[k].nom}. ${eur(M.prixConv(B, k))} et ${nb(Math.ceil(SERV[k].j / 14), "semaine")} de travaux. Le service actuel ne pourra pas être rétabli sans payer à nouveau.`,
      "Lancer les travaux",
      () => {
        const n = M.convertit(E, B, k);
        if (n) {
          convO = 0;
          choisit(n.id);
          dit(`Les travaux commencent : ${SERV[n.k].nom.toLowerCase()}.`);
        }
      },
    );
  }
  if (d.dort) {
    const B = bat(+d.dort);
    if (M.dort(E, B)) (V.apprends(E, "sommeil"), dit(`${SERV[B.k].nom} : les admissions s'arrêtent.`));
    return peint();
  }
  if (d.moitie) {
    const B = bat(+d.moitie);
    M.regleLits(E, B, Math.max(1, Math.ceil(M.baties(B) / 2)));
    dit(`${SERV[B.k].nom} : la moitié reste ouverte.`);
    return peint();
  }
  if (d.reveil) {
    M.reveille(E, bat(+d.reveil));
    return peint();
  }
  if (d.fg) {
    Q.flux(E).reg = +d.fg;
    return peint();
  }
  if (d.fa) {
    Q.flux(E).amb = +d.fa;
    return peint();
  }
  if (d.fl0) {
    Q.flux(E).hel = +d.fl0;
    return peint();
  }
  if (d.had) {
    M.relais(E, "had", +d.had);
    V.apprends(E, "relais");
    return peint();
  }
  if (d.ville) {
    M.relais(E, "ville", +d.ville);
    V.apprends(E, "relais");
    return peint();
  }
  if (d.a) {
    const B = bat(ouvert.b);
    if (d.a == "prio") {
      const v = !B.prio;
      E.bats.forEach((z) => (z.prio = 0));
      B.prio = v ? 1 : 0;
    }
    if (d.a == "prete") {
      const r = M.prete(E, B);
      if (r)
        dit(
          `${nb(r.n, "soignant")} partent renforcer ${SERV[r.z.k].nom.replace(/^./, (c) => c.toLowerCase())}.`.replace(
            /^1 soignant partent/,
            "1 soignant part",
          ),
        );
    }
    if (d.a == "int") B.int = B.int ? 0 : 1;
    if (d.a == "plus") {
      videAvant(B, () =>
        prudent(M.coutTotal(B.k, 2), SERV[B.k].j * 0.3, () => {
          if (M.agrandit(E, B)) {
            son("pose");
            comptes();
            dit("Le chantier commence sur le toit.");
          } else {
            son("refus");
            dit("La caisse ne le permet pas.");
          }
          if (ouvert) fiche();
        }),
      );
    }
    if (d.a == "dort" && M.dort(E, B)) (V.apprends(E, "sommeil"), dit(`${SERV[B.k].nom} : les admissions s'arrêtent.`));
    if (d.a == "reveil" && M.reveille(E, B)) dit(`${SERV[B.k].nom} rouvre dès que l'équipe est réunie.`);
    if (d.a == "conv") convO = convO == B.id ? 0 : B.id;
    if (d.a == "vamb" && M.traceAmb(E)) {
      son("pose");
      comptes();
      dit("Les ambulances ont leur voie, du pont au sas.");
    }
    if (d.a == "dem") return demandeDem(B);
    if (d.a == "dep") return commenceDep(B);
    if (d.a == "resteici")
      return demande(
        "Arrêter le déménagement ?",
        "Ce qui est déjà payé est perdu. Le service reste où il est, et le terrain réservé redevient libre.",
        "Arrêter",
        () => {
          DE.renonce(E, B);
          comptes();
          fiche();
        },
      );
    return fiche();
  }
  if (d.ob) {
    const [i, j] = d.ob.split(":").map(Number);
    obj[i].n = obj[i].n == j ? -1 : j;
    return peintO();
  }
  if (d.ou) {
    CT.ajoute(prev, prev.O[+d.ou].k, +d.ou);
    return calcB();
  }
  if (d.ter !== undefined) {
    if (ecr) ecran(ecr);
    return prend("vente");
  }
  if (d.ta) {
    achT = d.ta;
    return fiche();
  }
  if (d.tn) {
    achN = +d.tn;
    pose = null;
    return fiche();
  }
  if (d.tc) {
    achC = d.tc;
    return fiche();
  }
  if (d.sta !== undefined) {
    if (ecr) ecran(ecr);
    return prend("station");
  }
  if (d.hel !== undefined) {
    if (M.heliport(E)) {
      V.apprends(E, "heliport");
      son("pose");
      comptes();
      dit("L'héliport ouvrira dans huit semaines.");
    } else son("refus");
    return fiche();
  }
  if (d.act !== undefined) {
    LV.regleRec(E, "parking", +d.act);
    son("pose");
    comptes();
    return fiche();
  }
  if (d.ac) {
    if (d.ac == "voir") {
      if (ecr) ecran(ecr);
      return fiche({ f: "acces" });
    }
    if (d.ac.startsWith("en:")) {
      p2x = null;
      return prend(d.ac);
    }
    if (d.ac == "pose") {
      p2x = null;
      return prend("pont2");
    }
    if (d.ac == "parc") {
      if (AC.batitP(E)) {
        son("pose");
        dit("Le chantier du parc commence.");
      } else {
        son("refus");
        dit("La caisse ne le permet pas.");
      }
    } else AC.usage(E, d.ac.slice(2));
    comptes();
    return fiche();
  }
  if (d.trx) {
    if (TE.renonce(E, +d.trx)) dit("Le projet est abandonné. Le terrain reste à l'hôpital.");
    return fiche(null);
  }
  if (d.dc) {
    const [k, n] = d.dc.split(":");
    DC.regle(E, k, +n);
    son("pose");
    comptes();
    return fiche();
  }
  if (d.crx != null) return E.cs?.fini ? fiche({ cs: 1 }) : planCrise();
  if (d.cz) {
    const r = PC.geste(E, d.cz);
    if (r == "plan") return planCrise();
    if (r == "revoir") {
      fiche(null);
      return PLC.rejoue();
    }
    if (r == "fin") {
      son("etape");
      comptes();
      conf();
      nouvelles();
    }
    return fiche(null);
  }
  if (d.inc) {
    if (d.inc == "fin") {
      INC.range(E);
      comptes();
      conf();
      return fiche(null);
    }
    const [k, v] = d.inc.split(":");
    v === undefined ? INC.ordre(E, k) : INC.regle(E, k, +v);
    son("pose");
    return fiche();
  }
  if (d.moyb !== undefined) {
    PU.plie(1);
    return ecr == "budget" ? peint() : ecran("budget");
  }
  if (d.moy !== undefined) {
    PU.plie();
    return peint();
  }
  if (d.lev || d.col !== undefined) {
    const r = d.lev ? LV.signe(E, d.lev) : LV.collecte(E);
    if (r) {
      son("etape");
      dit(r, 7000);
      comptes();
      conf();
    }
    return peint();
  }
  if (d.rec) {
    const [k, n] = d.rec.split(":");
    LV.regleRec(E, k, +n);
    return peint();
  }
  if (d.cta) {
    if (ecr) ecran(ecr);
    if (M.permis(E).has(d.cta)) {
      grp = GR.findIndex((g) => g[1].includes(d.cta));
      prend(d.cta);
    }
    return;
  }
  if (d.ecran) return ecr == d.ecran ? 0 : ecran(d.ecran);
  if (d.s == "reconduit") return reconduit();
  if (d.s == "an") return objectifs();
  if (d.s == "objectifs") return budget();
  if (d.s == "budget") {
    E.bil = 0;
    {
      const { O: _o, ouv: _v, b0: _b, ...B } = prev;
      if (obj)
        CT.signe(
          E,
          obj.filter((o) => o.n >= 0),
        );
      obj = null;
      dit(V.depose(E, B), 6000);
    }
    garde();
    return ferme();
  }
  if (d.s == "partir") return partir();
  if (d.s == "libre") {
    E.seul = 0;
    tout();
    return ferme();
  }
  if (d.s == "garde") {
    ferme();
    if (!E.vit) vitesse(1);
    return fiche({ n: 1 });
  }
  if (d.s) {
    if (d.sans) E.pem = -1;
    if (d.tu2) E.pem = 0;
    if (d.sur) {
      delete d.sur;
      b.innerHTML = "<strong>Oui, recommencer</strong>La partie en cours est mise de côté.";
      return;
    }
    if (d.s == "neuf") {
      deCote();
      E = V.territoire(M.neuf());
      AL.clear();
      sel = null;
      ouvert = null;
      PH = {};
      try {
        localStorage.removeItem(CLP);
      } catch {}
      setTimeout(() => prends(0), 900);
      ferme();
      return accueil(null);
    }
    ferme();
    if (d.s == "x" && E.bil) bilan(E.bil);
    return;
  }
});
/* ---------- les écrans de détail : ils couvrent la carte, le temps continue */
const PU = pupitre({ eur, nb, duree, projection, ident, graphe, conseil }),
  TR = tribune({ eur, nb });
function ficheRes({ c, r, q }) {
  const C = V.CARTES[c.k],
    [t, l] = r.split("<em>");
  return (
    entete(typeof C.t == "function" ? "Votre réponse" : C.t, "#152a63") +
    TR.imageDe(E, c, 1) +
    `<section><p>${q}.</p><p class="gr">${t}</p>${l ? `<p class="reg">${l.replace("</em>", "")}</p>` : ""}${vAvant && E.cartes?.length ? `<button class="bt" data-c="${E.cartes[0].id}">Décision suivante${E.cartes.length > 1 ? `, encore ${E.cartes.length}` : ""}</button>` : '<button class="bt" data-x>Continuer</button>'}</section>`
  );
}
function ecran(k) {
  chez(0);
  ecr = ecr == k ? null : k;
  if (ecr) {
    NO.vu(E, ecr);
    if (w.dedans()) sortir();
    prend(null);
    choisit(null);
    cOn = 0;
    $("ecran").scrollTop = 0;
  }
  document.body.classList.toggle("ec", !!ecr);
  peint();
  conf();
}
let glisseC = 0;
function peint() {
  try {
    peint0();
  } catch (e) {
    $("ecran").der = "";
    ecr = null;
    document.body.classList.remove("ec");
    $("ecran").hidden = true;
    conf();
    panne(e);
  }
}
/* l'écran Ville a deux volets : la ville elle-même, et la transition écologique quand elle commence */
let volV = "ville";
const ecranVille = () => {
  const e = E.t >= EC.DEBUT;
  if (!e) volV = "ville";
  return `${e ? `<div class="sg vol"><button data-ec="vol:ville" aria-pressed="${volV == "ville"}">La ville</button><button data-ec="vol:eco" aria-pressed="${volV == "eco"}">Écologie, ${Math.round(EC.note(E))} sur 100</button></div>` : ""}${volV == "eco" ? EC.ecran(E, eur) : VI.ecran(E, eur, MR.ecranMaire(E) + (RI(E)?.R && (E.duo || NO.ouvert(E, "rival")) ? MA.ecran(E, quar) : ""))}`;
};
function peint0() {
  const d = $("ecran");
  d.hidden = !ecr;
  if (!ecr) {
    d.innerHTML = d.der = "";
    return;
  }
  if (E.nuit || E.noir) return ecran(ecr);
  if (ecr == "duo" && !RI(E)) return ecran(ecr);
  if (!glisseC)
    mets(
      d,
      ecr == "duo"
        ? DL.ecranDuo(E, duoOn, S2, eur, { quar, mise })
        : ecr == "ville"
          ? ecranVille()
          : ecr == "politique"
            ? TR.ecran(E)
            : PU.html(E, ecr),
    );
}
addEventListener(
  "pointerdown",
  (e) => {
    if (e.target.matches?.("#ecran input")) glisseC = 1;
  },
  true,
);
addEventListener(
  "pointerup",
  () => {
    glisseC = 0;
  },
  true,
);
$("ecran").addEventListener("click", (e) => {
  const n = e.target.closest(".nd");
  if (n?.dataset.q) {
    TR.choisit(n.dataset.q);
    peint();
  } else if (n) {
    PU.foc(n.dataset.n);
    peint();
  }
});
$("ecran").addEventListener("keydown", (e) => {
  const n = e.target.closest(".nd");
  if (n && (e.key == "Enter" || e.key == " ")) {
    e.preventDefault();
    e.stopPropagation();
    n.dataset.q ? TR.choisit(n.dataset.q) : PU.foc(n.dataset.n);
    peint();
  }
});
/* une partie passe d'un navigateur à l'autre par un fichier */
let depot = null;
globalThis.claude
  ?.use?.("downloads")
  .then((d) => (depot = d))
  .catch(() => {});
function enregistre() {
  const nom = `plan-blanc-annee-${M.annee(E)}-semaine-${M.semaine(E)}.json`,
    F = new Blob([M.range(E)], { type: "application/json" });
  if (globalThis.claude?.use) {
    if (!depot) return dit("L'enregistrement n'est pas disponible dans cette page.");
    return depot.save({ filename: nom, data: F }).then(
      () => dit("Partie enregistrée dans vos téléchargements."),
      () => dit("Le fichier n'a pas été enregistré."),
    );
  }
  const u = URL.createObjectURL(F),
    l = document.createElement("a");
  l.href = u;
  l.download = nom;
  document.body.append(l);
  l.click();
  l.remove();
  setTimeout(() => URL.revokeObjectURL(u), 4000);
  dit("Partie enregistrée dans vos téléchargements.");
}
$("fich").addEventListener("change", async (e) => {
  const f = e.target.files[0];
  e.target.value = "";
  if (f) recoit(await f.text(), "Ce fichier ne contient");
});
const recoit = (s, q) => {
  try {
    const N = M.rouvre(s);
    if (!Array.isArray(N.bats) || !Array.isArray(N.g) || !isFinite(N.t)) throw 0;
    deCote();
    change(N);
  } catch {
    dit(q + " pas une partie de ce jeu.");
  }
};
/* au téléphone, la partie passe d'une page à l'autre par le presse-papiers : aucun fichier à retrouver */
const copie = () =>
  navigator.clipboard.writeText(M.range(E)).then(
    () => dit("Partie copiée. Ouvrez l'autre jeu, puis « Coller une partie ».", 7000),
    () => dit("La copie a été refusée. Essayez « Copier dans un fichier ».", 6000),
  );
const colle = () =>
  (navigator.clipboard?.readText?.() || Promise.reject()).then(
    (t) => recoit(t, "Le texte copié ne contient"),
    () => {
      scene(
        '<h1>Coller une partie</h1><p>Touchez le cadre, puis « Coller ».</p><textarea id="colle" rows="4" aria-label="Partie copiée"></textarea><div class="ch"><button class="s" data-parties><strong>Annuler</strong></button></div>',
      );
      $("colle").addEventListener("input", (e) => recoit(e.target.value, "Le texte collé ne contient"));
    },
  );
/* ---------- les emplacements : cinq parties nommées. La partie automatique reste à part */
const resume = () => ({ an: M.annee(E), mois: M.mois(E), caisse: Math.round(E.argent), d: Date.now() }),
  dateD = (d) =>
    new Date(d).toLocaleString("fr", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
const range = (i, nom) => {
  let ph = null;
  try {
    ph = w.photo(E, 360, 150);
  } catch {}
  return SV.garde(i, M.range(E), { ...resume(), nom, ph });
};
const nomP = () => E.nomP || `Port-Clair, année ${M.annee(E)}`;
/* avant d'ouvrir une autre partie ou d'en commencer une, celle qui est en cours est mise de côté */
const deCote = () => {
  if (E.t > 7) range("avant", nomP());
};
function parties() {
  const I = SV.index(),
    L = (z, x) =>
      `<span>Année ${z.an}, ${MOISN[z.mois].toLowerCase()}</span><b>${eur(z.caisse)}</b><small>${x}</small>`;
  scene(
    `<h1>Vos parties</h1><div class="cs"><div class="ca auto"><div class="vg" style="background:#23479a"></div><div class="nm"><strong>Partie en cours</strong>${L({ ...resume() }, "enregistrée toute seule, toutes les quinze secondes")}</div><button data-s="x">Reprendre</button></div>${Array.from(
      { length: SV.NB },
      (_, k) => k + 1,
    )
      .map((i) => {
        const z = I[i];
        return z
          ? `<div class="ca"><div class="vg">${z.ph ? `<img src="${z.ph}" alt="">` : ""}</div><div class="nm"><input data-nomp="${i}" value="${h(z.nom)}" maxlength="40" aria-label="Nom de la partie ${i}">${L(z, dateD(z.d))}</div><button data-case="ouvre:${i}">Ouvrir</button><button data-case="garde:${i}" class="s">Remplacer</button><button data-case="efface:${i}" class="s">Effacer</button></div>`
          : `<div class="ca vide"><div class="vg"><b>${i}</b></div><button data-case="garde:${i}">Enregistrer la partie en cours ici</button></div>`;
      })
      .join(
        "",
      )}${I.avant ? `<div class="ca"><div class="vg">${I.avant.ph ? `<img src="${I.avant.ph}" alt="">` : ""}</div><div class="nm"><strong>Avant le dernier changement de partie</strong>${L(I.avant, dateD(I.avant.d))}</div><button data-case="ouvre:avant">Reprendre celle-ci</button></div>` : ""}</div><div class="ch">${TL.TEL ? '<button class="s" data-copie><strong>Copier la partie</strong>pour l\'ouvrir ailleurs sur ce téléphone</button><button class="s" data-colle><strong>Coller une partie</strong>copiée ailleurs</button>' : ""}<button class="s" data-sauve><strong>Copier</strong>la partie en cours dans un fichier</button><button class="s" data-ouvrir><strong>Ouvrir</strong>un fichier</button><button class="s" data-s="x"><strong>Revenir au jeu</strong></button></div>`,
  );
}
function change(N) {
  if (E.duo && N.duo?.id != E.duo.id) S2.quitte();
  E = N;
  E.cartes = (E.cartes || []).filter((c) => V.CARTES[c.k]);
  PH = {};
  AL.clear();
  sel = null;
  ouvert = null;
  E.pem ??= -1;
  E.vit = 0;
  garde();
  ferme();
  dit("Partie ouverte, en pause. Espace pour reprendre.", 6000);
}
function gesteP(a, i) {
  const I = SV.index(),
    z = I[i],
    met = () => {
      const nom = z?.nom && E.nomP == z.nom ? z.nom : nomP();
      if (range(i, nom)) {
        son("pose");
        parties();
        dit(`Partie enregistrée dans l'emplacement ${i}.`);
      } else dit("Le navigateur n'a plus de place. Effacez un emplacement, ou copiez la partie dans un fichier.", 8000);
    };
  if (a == "garde")
    return z
      ? demande(
          "Remplacer cette partie ?",
          `« ${h(z.nom)} », année ${z.an}, sera remplacée par la partie en cours, année ${M.annee(E)}.`,
          "Remplacer",
          met,
        )
      : met();
  if (a == "efface")
    return demande(
      "Effacer cette partie ?",
      `« ${h(z.nom)} », année ${z.an}, ne pourra pas être retrouvée.`,
      "Effacer",
      () => {
        SV.efface(i);
        parties();
      },
    );
  if (a == "ouvre") {
    let N;
    try {
      N = M.rouvre(SV.ouvre(i));
      if (!Array.isArray(N.bats)) throw 0;
    } catch {
      return dit("Cette partie ne s'ouvre pas.");
    }
    if (i != "avant" || E.t > 7) deCote();
    N.nomP = z.nom;
    change(N);
  }
}
document.addEventListener("change", (e) => {
  const i = e.target.dataset?.nomp;
  if (i) {
    const v = e.target.value.trim() || `Partie ${i}`;
    SV.renomme(i, v);
    e.target.value = v;
  }
});
/* une question avant ce qui ne se défait pas : le temps s'arrête, et le premier bouton est celui qui ne change rien */
function demande(t, x, oui, f) {
  const d = $("demande"),
    a = bloque;
  bloque = 1;
  d.innerHTML = `<h2>${t}</h2><p>${x}</p><div><button data-non><strong>Ne rien changer</strong></button><button data-oui class="ro">${oui}</button></div>`;
  d.onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    e.stopPropagation();
    const o = b.dataset.oui !== undefined;
    d.close();
    if (o) f();
  };
  d.onclose = () => {
    bloque = a;
  };
  d.onkeydown = (e) => e.stopPropagation();
  d.showModal();
  d.querySelector("button").focus();
}
const choisitF = (f) => {
  if (f == "caisse" || f == "resultat") return ecr == "budget" ? 0 : ecran("budget");
  prend(null);
  sel = null;
  if (f == "jo") {
    joN = new Set((E.jo || []).filter((z) => !z.lu).map((z) => z.t + z.x));
    CAL.lit(E);
    fiche({ f });
    return alertes();
  }
  fiche({ f });
};
/* ---------- chez l'autre : une seconde île, en lecture seule. On regarde, on revient d'un clic ou d'Échap */
/* aller voir l'autre : la caméra traverse la carte, et revient. Tout reste sur la même carte */
let chezO = 0;
const milieuDe = (m) => [((m.x0 + m.x1 + 1) / 2) * M.T, ((m.z0 + m.z1 + 1) / 2) * M.T];
function chez(v) {
  v = v && S2.fant() ? 1 : 0;
  if (v == chezO) return;
  if (v) {
    if (ecr) ecran(ecr);
    if (bas1) niveau(0);
    if (w.dedans()) sortir();
    prend(null);
    fiche(null);
    if (!$("chez")) {
      const b = document.createElement("div");
      b.id = "chez";
      document.body.append(b);
    }
  }
  chezO = v;
  document.body.classList.toggle("chez", !!v);
  w.regarde(...milieuDe(LO.maison(E, v)), 1.3);
}
function barreChez(G) {
  $("chez").classList.toggle("v", E.tri?.f == 1);
  const d = E.duo,
    r = d.R,
    s = G.bats.filter((b) => b.ok && b.k != "arb").length,
    o = G.bats.reduce((a, b) => a + (b.occ || 0), 0);
  mets(
    $("chez"),
    `<div><b>${h(d.hL)}</b><span>${nb(s, "service")} ${s > 1 ? "ouverts" : "ouvert"}, ${nb(Math.round(r?.lits || 0), "lit")}, ${nb(o, "patient")} ${o > 1 ? "installés" : "installé"}</span></div><button data-chez>Revenir chez moi</button>`,
  );
}
const chezLui = (G, id) => {
  const z = G.bats.find((z) => z.id == id);
  if (z)
    dit(
      `${h(E.duo.hL)}, ${SERV[z.k].nom}${z.ok ? (M.baties(z) && SERV[z.k].lits ? ` : ${z.occ || 0} ${z.occ > 1 ? "places occupées" : "place occupée"} sur ${M.places(G, z)}` : "") : ", en chantier"}.`,
    );
};
/* ce que l'on tient au bout de la souris : l'autre le voit aussi */
let geste = null;
const montreG = (f) => {
  geste = f ? { k: f.k, mod: f.mod, rot: f.rot, n: f.n, x: f.x, z: f.z, ok: f.ok ? 1 : 0 } : null;
};
const autreV = (G, v) => {
  const d = E.duo;
  return {
    E: G,
    main: S2.main(),
    rose: d.gaL?.k == "rose",
    vit: v,
    inc: G.inc,
    feu: G.inc?.vrai && G.inc.I > 0.6 ? G.inc.b : 0,
    tempete: G.pontF > G.t,
    piquet: G.pi,
  };
};

/* ---------- les terrains du milieu */
function ficheLot(n) {
  const g = (n / 9) | 0;
  return (
    LO.avecBande(E, g, () => ficheLot1(n % 9, n)) ||
    entete(LO.LOTS[n % 9].nom, "#197754") +
      `<section><p>Ce terrain se trouve entre ${E.tri.L.map((l) => h(l.hL)).join(" et ")}. Vous n'y touchez pas.</p></section>`
  );
}
function ficheLot1(id, n9) {
  const l = LO.LOTS[id],
    o = LO.qui(E, id),
    v = LO.sur(E, id),
    G = S2.fant(),
    n = h(E.duo.lui),
    mil =
      id == LO.MILIEU
        ? "<p><b>Les habitants passent par ici.</b> Dans le jeu, celui qui tient la place attire 4 % de patients en plus, et l'autre 4 % en moins.</p>"
        : "",
    t = o ? (o == "m" ? "À vous" : "À " + n) : "Terrain libre";
  let x;
  if (!o) {
    const no = LO.empeche(E, id);
    x = `<dl class="cq gros"><dt>Prix</dt><dd>${eur(LO.prix(E))}</dd><dt>Surface</dt><dd>${l.w} × ${l.h} cases</dd></dl>${TB.promis(E, "stop") ? "<p><b>Vous avez promis de n'acheter aucun terrain.</b></p>" : ""}<p>Le premier qui signe l'obtient. Chaque terrain de plus coûte 250 000 € de plus.</p><button class="bt" data-lot="p:${n9}" ${no ? "disabled" : ""}>Prendre ce terrain</button>${no ? `<p>${no}</p>` : ""}`;
  } else if (o == "m")
    x = v
      ? `<p>${LO.bati(E, id) ? `Il est construit : ${n} ne peut plus le reprendre.` : `<b>Rien n'est construit dessus.</b> ${n} peut demander à le reprendre. Un bâtiment le protège.`}</p>`
      : "<p>La demande est partie. Réponse dans un instant.</p>";
  else {
    const no = LO.empecheR(E, id, G);
    x = `<dl class="cq gros"><dt>Prix d'une demande</dt><dd>${eur(LO.prixR(E))}</dd></dl><p>Une seule demande par an, et seulement sur un terrain sans bâtiment. ${n} peut céder et toucher la moitié, ou payer pour garder. En cas de refus, vous récupérez neuf dixièmes de la somme.</p><button class="bt" data-lot="r:${n9}" ${no ? "disabled" : ""}>Demander à le reprendre</button>${no ? `<p>${no}</p>` : ""}`;
  }
  return (
    entete(l.nom, o == "m" ? "#23479a" : o == "l" ? (E.tri?.f ? "#6a3f9c" : "#c22d25") : "#197754") +
    `<section><p class="gr"><b>${t}</b></p>${mil}${x}</section>`
  );
}
const enLot = (c) => {
  const l = E.mid && c ? LO.lotG(E, ...c) : null;
  return l && { ...l, n: l.id + 9 * l.g };
};
/* l'étiquette de l'appel du SAMU reste à l'écran, même quand la ville n'y est pas */
const sam = document.createElement("button");
sam.className = "sam";
sam.dataset.sam = "1";
let samN = 0;
function samuE() {
  const a = E.duo && !bas1 && !E.nuit && !E.noir && !bloque && !ecr && AS.encours(E);
  if (!a) {
    sam.hidden = true;
    return;
  }
  if (!sam.parentNode) $("etiq").append(sam);
  sam.hidden = false;
  const [x, y] = w.ecran(w.APP[0], 5.2, w.APP[1]),
    H = innerHeight - $("bas").offsetHeight;
  sam.style.transform = `translate(${Math.max($("alertes").childElementCount && y > H - 60 - 80 * $("alertes").childElementCount ? $("alertes").offsetWidth + sam.offsetWidth / 2 + 8 : 190, Math.min(innerWidth - (ouvert ? 600 : 190), x)).toFixed(0)}px,${Math.max(150, Math.min(H - 60, y)).toFixed(0)}px) translate(-50%,-50%)`;
  const de = AS.demande(E);
  sam.disabled = de;
  if (samN != a.n) {
    samN = a.n;
    son("carte");
  }
  mets(sam, `<strong>${a.nom}</strong>${de ? "Réponse envoyée au SAMU" : `${a.K.length} patients. Les prendre`}`);
}

/* le clavier : flèches et Entrée posent un bâtiment quand un outil est pris, sinon elles déplacent la carte */
let souris = 0;
document.addEventListener(
  "pointerdown",
  (e) => {
    souris = 1;
    if (PLC.on() && e.target.closest?.("#onglets,#comptes")) PLC.ouvre(0);
  },
  true,
);
let curs = null;
document.addEventListener("keydown", (e) => {
  if (/INPUT|TEXTAREA/.test(e.target.tagName)) {
    if (e.key == "Enter" && e.target.id == "gnom") gageur("nom");
    return;
  }
  const k = e.key;
  if (k == "Tab") souris = 0;
  if (PLC.on() && !bloque) {
    if (k == "Escape") {
      e.preventDefault();
      PLC.touche(0) || PLC.ouvre(0);
    } else if (k == "Enter" && !e.target.matches("button")) {
      e.preventDefault();
      if (!e.repeat) PLC.execute();
    }
    if (!k.startsWith("Arrow") && !"+-=ae".includes(k)) return;
  }
  if (chezO && !" 123".includes(k)) {
    if (k == "Escape") {
      e.preventDefault();
      chez(0);
    } else if (k == "a" || k == "e") w.tourne(k == "a" ? -Math.PI / 4 : Math.PI / 4);
    else if (k.startsWith("Arrow"))
      w.glisse(...{ ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, -3], ArrowDown: [0, 3] }[k]);
    else if ("+=".includes(k)) w.zoom(1.25);
    else if (k == "-") w.zoom(0.8);
    return;
  }
  /* après un clic, la barre d'espace met en pause au lieu de rejouer le bouton */ if (
    k == " " &&
    !souris &&
    e.target.matches("button:focus-visible")
  )
    return;
  if (outil && !bloque && (k.startsWith("Arrow") || k == "Enter")) {
    e.preventDefault();
    curs ??= [(E.ile.x0 + E.ile.x1) >> 1, (E.ile.z0 + E.ile.z1) >> 1];
    if (k == "Enter") {
      if (!e.repeat) {
        if (RS.estGal(outil)) return clavierGal();
        if (outil == "allee" || outil == "voie") bouge(curs, 1);
        touche(curs, null, null, null);
        trait = null;
      }
      return;
    }
    const [x, z] = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k];
    curs = [Math.max(E.ile.x0, Math.min(E.ile.x1, curs[0] + x)), Math.max(E.ile.z0, Math.min(E.ile.z1, curs[1] + z))];
    bouge(curs, outil == "allee" || outil == "voie" || RS.estGal(outil) ? 0 : undefined);
    return;
  }
  if (k == " " && (!bloque || cote())) {
    e.preventDefault();
    vAvant = 0;
    vitesse(E.vit ? 0 : vitA);
  } else if ("123".includes(k) && (!bloque || cote())) {
    vAvant = 0;
    vitesse(+k);
  } else if (k == "Escape") {
    if (ecr) ecran(ecr);
    else if (w.dedans()) sortir();
    else if (outil) prend(null);
    else if (bas1 && !ouvert) niveau(0);
    else choisit(null);
  } else if (!bloque && !E.nuit && !E.noir && Object.values(ECRANS).some((z) => z[1].toLowerCase() == k.toLowerCase()))
    ecran(Object.keys(ECRANS).find((z) => ECRANS[z][1].toLowerCase() == k.toLowerCase()));
  else if (k == "d" && RI(E) && !bloque && !E.nuit && !E.noir) ecran("duo");
  else if (k == "s" && !bloque && !E.nuit && !e.metaKey && !e.ctrlKey) {
    if (ecr) ecran(ecr);
    prend(null);
    choisit(null);
    parties();
  } else if (k == "t" && !bloque && pivote());
  else if ((k == "Delete" || k == "Backspace") && !bloque && ouvert?.b && bat(ouvert.b)) demandeDem(bat(ouvert.b));
  else if (k == "n" && !bloque) niveau(bas1 ? 0 : 1);
  else if (k == "a") w.tourne(-Math.PI / 4);
  else if (k == "e") w.tourne(Math.PI / 4);
  else if (k.startsWith("Arrow") && !bloque) {
    const v = { ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, -3], ArrowDown: [0, 3] }[k];
    w.glisse(...v);
  } else if (k == "+" || k == "=") w.zoom(1.25);
  else if (k == "-") w.zoom(0.8);
});
/* l'emplacement visé, ou le plus proche qui convient, à deux cases près */
const coin = (k, c) => {
  const t = SERV[k].t,
    X = c[0] - (t >> 1),
    Z = c[1] - (t >> 1);
  let b = [X, Z],
    m = 9;
  for (let j = -2; j < 3; j++)
    for (let i = -2; i < 3; i++) {
      const d = Math.hypot(i, j);
      if (d < m && M.peutPoser(E, k, X + i, Z + j)) {
        m = d;
        b = [X + i, Z + j];
      }
    }
  return b;
};
let vAvant = 0,
  liens = [];
/* creuser : on appuie n'importe où sur l'île, on glisse, le tracé et son prix suivent, on relâche. Un clic sur une galerie la rebouche, ou change son usage */
let gal0 = null,
  touches = new Set();
function galerie(i, etat) {
  const n = RS.GAL[outil].n;
  if (etat == 1) gal0 = i;
  if (!RS.creusable(E, i) && gal0 == null) return w.fantomeBas({ x: i % N, z: (i / N) | 0, ok: 0 });
  const a = gal0 ?? i,
    L = n == 4 ? [i] : RS.tracee(E, a, i, n),
    p = RS.prixTrace(E, L, n),
    ok = L.length && E.argent >= p && !(n == 4 && p && RS.ponts(E) >= RS.MAXPONT);
  touches = new Set(
    gal0 == null || etat == 3
      ? []
      : E.bats.filter((b) => b.k != "arb" && L.some((c) => E.g[c] == -b.id)).map((b) => b.id),
  );
  if (etat == 3) {
    const seul = a == i,
      g = RS.sous(E).g[i];
    gal0 = null;
    pose = null;
    prixGal(null);
    if (seul && g == n) {
      if (RS.comble(E, i % N, (i / N) | 0)) son("clic");
    } else if (p && RS.creuseTrace(E, L, n)) {
      son("pose");
      const vus = RS.net(E).A;
      if (!vus.has(i) && !E.vus.galS) {
        E.vus.galS = 1;
        dit("Cette galerie n'est pas encore reliée. Prolongez-la jusqu'à la rampe, au bout du pont.");
      }
    } else if (!ok) {
      son("refus");
      dit(
        !L.length
          ? "On ne peut pas creuser ici."
          : E.argent < p
            ? "La caisse ne le permet pas."
            : "Trois passages superposés au plus.",
      );
    }
    comptes();
    barre();
    return w.fantomeBas({ x: i % N, z: (i / N) | 0, ok: 1 });
  }
  const s = [a, i, outil, p].join();
  if (s == pose) return;
  pose = s;
  w.fantomeBas({ L: L.length ? L : [i], ok, c: RS.GAL[outil].c, x: i % N, z: (i / N) | 0 });
  prixGal(gal0 != null && p ? [i, p, ok, touches.size] : null);
}
/* le prix du tracé, à côté du curseur */
function prixGal(v) {
  let e = $("pgal");
  if (!v) return e?.remove();
  if (!e) {
    e = document.createElement("div");
    e.id = "pgal";
    $("etiq").append(e);
  }
  const [X, Y] = w.ecran(((v[0] % N) + 0.5) * M.T, 1.6, (((v[0] / N) | 0) + 0.5) * M.T);
  e.textContent = (v[3] ? nb(v[3], "service") + ", " : "") + eur(v[1]);
  e.className = v[2] ? "" : "m";
  e.style.transform = `translate(${X.toFixed(0)}px,${(Y - (TL.TEL ? 78 : 44)).toFixed(0)}px) translate(-50%,-50%)`;
}
/* au clavier : Entrée au départ, Entrée à l'arrivée */
function clavierGal() {
  const i = curs[1] * N + curs[0];
  galerie(i, gal0 == null ? 1 : 3);
}
function bouge(c, etat) {
  if (PLC.on()) return PLC.bouge(c);
  if (etat == 3 && !(bas1 && RS.estGal(outil))) return;
  if (etat == 3 && !c) c = pose ? [+pose.split(",")[1] % N, (+pose.split(",")[1] / N) | 0] : null;
  if (!outil || !c) {
    if (!outil && pose) {
      pose = null;
      w.fantome(null);
    }
    return;
  }
  if (bas1) {
    const [x, z] = c;
    if (RS.estGal(outil)) return galerie(z * N + x, etat);
    const k = outil.slice(2),
      D = RS.LOC[k],
      X = x - (D.w >> 1),
      Z = z - (D.h >> 1),
      s = X + "," + Z;
    if (s != pose) {
      pose = s;
      w.fantomeBas({ x: X, z: Z, w: D.w, h: D.h, ok: RS.peutLocal(E, k, X, Z) && M.peutPayer(E, D.cout) });
    }
    return;
  }
  if (outil == "voie") {
    const v = M.caseA(E, ...c),
      i = c[1] * N + c[0],
      a = E.vr?.[i] == voieK;
    if (etat == 1) trait = a ? "moins" : "plus";
    if (etat && a == (trait == "moins") && (v === 1 || trait == "plus")) {
      if (M.reserve(E, ...c, voieK)) comptes();
      else if (etat == 1) {
        son("refus");
        dit(
          v !== 0 && v !== 1
            ? "La place manque ici."
            : E.argent < M.MARQUE + ALLEE
              ? "La caisse ne le permet pas."
              : "Cette case, devant le pont, reste commune à tous.",
        );
      }
    }
    const s = c.join() + v;
    if (s != pose) {
      pose = s;
      w.fantome({ x: c[0], z: c[1], ok: v === 0 || v === 1 });
    }
    return;
  }
  if (outil?.startsWith("en:")) {
    const x = EN.vise(E, c),
      s = x + outil;
    if (s != pose) {
      pose = s;
      p2x = x;
      const L = x != null && EN.trace(E, x);
      w.fantome(
        L
          ? {
              ponton: { k: outil.slice(3), c: x, e: EN.rive(E, x), ok: 1 },
              x: x % N,
              z: (x / N) | 0,
              ok: M.peutPayer(E, EN.prix(E, L)),
              trace: L,
            }
          : { x: c[0], z: c[1], ok: 0 },
      );
      fiche();
    }
    return;
  }
  if (outil == "pont2") {
    const x = AC.vise(E, c),
      s = x + "p";
    if (s != pose) {
      pose = s;
      p2x = x;
      const L = x != null && AC.trace(E, x);
      w.fantome(
        L
          ? {
              axe: { c: x, e: x % N == E.ile.x1 ? 1 : 0 },
              x: x % N,
              z: (x / N) | 0,
              ok: M.peutPayer(E, AC.prix2(E, L)),
              trace: L,
            }
          : { x: c[0], z: c[1], ok: 0 },
      );
      fiche();
    }
    return;
  }
  if (outil == "par") {
    const [x, z] = RF.coinP(E, c),
      s = x + "," + z;
    if (s != pose) {
      pose = s;
      const ok = RF.libreP(E, x, z),
        q = RF.listeP(E).find((p) => p.id == parT),
        e = document.getElementById("lieuq");
      if (q?.n && e)
        e.innerHTML = ok ? `<b>Ici : ${QA.ditLieu(QA.lieu(E, q.k.slice(2), x, z))}</b>` : "La place manque ici.";
      w.fantome({ x, z, n: RF.TP, ok });
    }
    return;
  }
  if (outil == "vente") {
    const [x, z] = TE.coin(E, c, achN),
      s = x + "," + z;
    if (s != pose) {
      pose = s;
      w.fantome({ x, z, n: achN, ok: TE.libre(E, x, z, achN) });
    }
    return;
  }
  if (outil == "dem" || (outil == "dep" && !depB)) {
    const b = E.bats.find((b) => b.id == -M.caseA(E, ...c)),
      al = !b && outil == "dem" && M.caseA(E, ...c) === 1,
      s = b ? "b" + b.id : c.join();
    if (s != pose) {
      pose = s;
      w.fantome(
        b || al
          ? { ...(b ? { k: b.k, mod: MODJ(b), x: b.x, z: b.z } : { x: c[0], z: c[1] }), ok: outil == "dep" }
          : null,
      );
    }
    return;
  }
  if (outil == "dep") {
    const b = bat(depB);
    if (!b) return;
    const [x, z] = coin(b.k, c),
      s = x + "," + z;
    if (s == pose) return;
    pose = s;
    const ok = M.peutPoser(E, b.k, x, z),
      tr = ok && b.k != "arb" ? M.trace(E, b.k, x, z) : [];
    const va = ok && tr !== null;
    liens = va && SERV[b.k].g != "appui" ? M.essai(E, b.k, x, z, tr || []) : [];
    if (liens.length) {
      const D0 = new Map(M.essai(E, b.k, b.x, b.z, []).map((l) => [l.id, l.d]));
      for (const l of liens) l.d0 = D0.get(l.id);
    }
    w.fantome({ k: b.k, mod: b.mod, rot: b.rot, x, z, ok: va && M.peutBatir(E, DE.prix(b)), trace: tr || [], liens });
    return;
  }
  if (outil == "station") {
    const [x, z] = SN.coin(E, c),
      s = x + "," + z;
    if (s != pose) {
      pose = s;
      w.fantome({ x, z, n: SN.TS, ok: SN.libre(E, x, z) });
    }
    return;
  }
  if (outil == "allee") {
    const v = M.caseA(E, ...c);
    if (etat == 1) trait = v === 1 ? "moins" : "plus";
    if ((etat == 2 && trait == "plus") || (etat == 1 && trait == "plus")) {
      if (M.allee(E, ...c)) comptes();
    }
    const s = c.join() + v;
    if (s != pose) {
      pose = s;
      w.fantome({ x: c[0], z: c[1], ok: v === 0 || v === 1 });
    }
    return;
  }
  posC = c;
  if (!M.permis(E).has(outil)) return;
  const [x, z] = coin(outil, c),
    s = x + "," + z;
  if (s == pose) return;
  pose = s;
  const ok = M.peutPoser(E, outil, x, z),
    tr = ok && outil != "arb" ? M.trace(E, outil, x, z) : [];
  liens = ok && tr !== null && SERV[outil].g != "appui" ? M.essai(E, outil, x, z, tr || []) : [];
  w.fantome({
    k: outil,
    mod: modJ,
    rot: rotJ,
    x,
    z,
    ok: ok && tr !== null && M.peutBatir(E, SERV[outil].cout),
    trace: tr || [],
    liens,
  });
}
let tPl = 0;
function touche(c, id, e, pa, riv, ri) {
  if (PLC.on()) return PLC.touche(id, c);
  if (E?.tri && riv && !bas1 && !outil && !id) T3.regarde(E, ri);
  if (outil == "dem") return toucheDem(c, id);
  if (outil == "dep" && !depB) return toucheDep(c, id);
  if (TL.TEL && outil && e && !TL.peinture(outil)) {
    if (c) vise(c);
    return;
  }
  if (!bas1 && !outil && !w.dedans() && VF.touche(e)) return;
  const G = E.duo && S2.fant();
  if (!bas1 && !outil && !id && riv && G) return chezLui(G, riv);
  if (!bas1 && !outil && !id && !pa && c && E.duo && !w.dedans()) {
    const F = E.tri ? S2.fants().map((f) => f.G) : [G];
    for (let i = 0; i < F.length; i++) {
      const p = F[i] && RF.enP(F[i], ...c);
      if (p?.n) {
        if (E.tri) T3.regarde(E, i);
        son("clic");
        sel = null;
        return fiche({ f: `rl:${i}:${p.id}` });
      }
    }
  }
  if (!bas1 && !outil && !id && !pa && !w.dedans() && !E.noir && !E.nuit) {
    const X = w.point();
    if (X)
      for (const Z of [chezO ? null : E, ...(E.duo ? (E.tri ? S2.fants().map((f) => f.G) : [G]) : [])]) {
        const t = Z && ES.sous(Z, ...X, Z.mid ? LO.maison(Z) : Z.ile);
        if (t) {
          son("clic");
          sel = null;
          esT = t;
          return fiche({ f: "est" });
        }
      }
    if (X && !chezO) {
      let n = CHA.sous(E, ...X, w.axeCO());
      if (n) {
        son("clic");
        sel = null;
        return fiche({ f: "tj:" + n });
      }
      const F = E.duo ? (E.tri ? S2.fants().map((f) => f.G) : [S2.fant()]) : [];
      for (let i = 0; i < F.length; i++) {
        const R = F[i] && w.rival(i);
        n = R && CHA.sous(F[i], ...X, R.axeCO());
        if (n) {
          if (E.tri) T3.regarde(E, i);
          son("clic");
          sel = null;
          return fiche({ f: `rt:${i}:${n}` });
        }
      }
    }
  }
  if (!bas1 && !outil && !id && !pa && !w.dedans()) {
    const l = enLot(c);
    if (l && (LO.avecBande(E, l.g, () => LO.qui(E, l.id)) != "m" || !E.g[c[1] * N + c[0]])) {
      sel = null;
      return fiche({ lot: l.n });
    }
  }
  if (
    !bas1 &&
    !outil &&
    !id &&
    !pa &&
    c &&
    !chezO &&
    !w.dedans() &&
    !E.noir &&
    !bloque &&
    w.surClinique((c[0] + 0.5) * M.T, (c[1] + 0.5) * M.T)
  ) {
    son("clic");
    return fiche({ f: "clin" });
  }
  if (
    !bas1 &&
    !outil &&
    !id &&
    !pa &&
    !riv &&
    !chezO &&
    !w.dedans() &&
    !E.nuit &&
    !E.noir &&
    !bloque &&
    c &&
    c[1] >= 39 &&
    c[1] <= 65 &&
    c[0] >= -2 &&
    c[0] <= (E.tri ? 80 : E.mid ? 54 : 28)
  ) {
    son("clic");
    if (ecr != "ville") ecran("ville");
    return;
  }
  if (chezO) return;
  if (bas1) {
    if (!outil && pa && typeof pa == "object") return fiche({ g: pa });
    if (!c) return;
    const [x, z] = c;
    if (RS.estGal(outil)) return;
    if (outil) {
      const k = outil.slice(2),
        D = RS.LOC[k],
        r = RS.poseLocal(E, k, x - (D.w >> 1), z - (D.h >> 1));
      if (!r) {
        son("refus");
        return dit(M.peutPayer(E, D.cout) ? "La place manque ici." : "La caisse ne le permet pas.");
      }
      son("pose");
      comptes();
      prend(null);
      return fiche({ f: "r:" + r.id });
    }
    const r = RS.localEn(E, z * N + x);
    return fiche({ f: r ? "r:" + r.id : "sous" });
  }
  if (outil && c) {
    if (outil == "voie") return;
    if (outil.startsWith("en:")) {
      const k = outil.slice(3),
        x = EN.vise(E, c),
        L = x != null && EN.trace(E, x);
      if (!L) {
        son("refus");
        return dit(
          "Impossible ici : il faut une rive libre, un peu à l'écart des ponts, et un chemin libre vers une allée.",
        );
      }
      if (!M.peutPayer(E, EN.prix(E, L))) {
        son("refus");
        return dit("La caisse ne le permet pas.");
      }
      return demande(
        "Construire l'embarcadère ici ?",
        `${eur(EN.prix(E, L))}, allée comprise. ${EN.DUR / 7} semaines de travaux. Il ne se déplace pas ensuite.`,
        "Construire",
        () => {
          const p = EN.batit(E, k, x);
          prend(null);
          if (p) {
            son("pose");
            comptes();
            fiche({ f: "acces" });
          }
        },
      );
    }
    if (outil == "pont2") {
      const x = AC.vise(E, c),
        L = x != null && AC.trace(E, x);
      if (!L) {
        son("refus");
        return dit("Impossible ici : il faut une rive libre et un chemin libre vers les urgences.");
      }
      if (!M.peutPayer(E, AC.prix2(E, L))) {
        son("refus");
        return dit("La caisse ne le permet pas.");
      }
      return demande(
        "Construire le second pont ici ?",
        `${eur(AC.prix2(E, L))}, voie comprise. ${AC.DUR2 / 7} semaines de travaux. Il ne se déplace pas ensuite.`,
        "Construire",
        () => {
          const p = AC.batit2(E, x);
          prend(null);
          if (p) {
            son("pose");
            comptes();
            fiche({ f: "acces" });
          }
        },
      );
    }
    if (outil == "par") {
      const [x, z] = RF.coinP(E, c),
        p = RF.placeP(E, parT, x, z);
      if (!p) {
        son("refus");
        return dit("Il faut un carré libre de trois cases sur trois, sans allée ni galerie.");
      }
      prend(null);
      son("pose");
      fiche({ f: "r:" + p.id });
      return dit("Le terrain est réservé, les travaux commencent.");
    }
    if (outil == "vente") {
      const [x, z] = TE.coin(E, c, achN);
      if (!TE.libre(E, x, z, achN)) {
        son("refus");
        return dit(
          `Il faut un carré libre de ${["trois", "quatre", "cinq"][achN - 3]} cases sur ${["trois", "quatre", "cinq"][achN - 3]}, sans allée ni galerie.`,
        );
      }
      const bail = achC == "bail";
      return demande(
        bail ? "Louer cette parcelle ?" : "Vendre cette parcelle ?",
        `${eur(TE.prix(achT, achN, achC))} dans dix semaines${bail ? `, puis ${eur(TE.loyer(achT, achN))} par an` : ""}. ${TE.aspect(achT, achN, achC, TE.tailleVille(E))}. Vous ne pourrez plus y bâtir.`,
        bail ? "Signer le bail" : "Vendre",
        () => {
          const p = TE.vend(E, x, z, achT, achN, achC);
          prend(null);
          if (p) {
            son("pose");
            conf();
            fiche({ f: "t:" + p.id });
            dit(`Avis ${p.avis} du conseil de surveillance. La signature se prépare.`, 6000);
          }
        },
      );
    }
    if (outil == "dep") return toucheDep(c, id);
    if (outil == "station") {
      const [x, z] = SN.coin(E, c);
      if (!SN.libre(E, x, z)) {
        son("refus");
        return dit("Il faut trois cases libres sur trois, au bord d'une allée.");
      }
      return demande(
        "Placer la station ici ?",
        `À ${SN.distance(E, x, z)} cases des urgences. Elle ne se déplace pas ensuite.`,
        "Placer",
        () => {
          const p = SN.pose(E, x, z);
          prend(null);
          if (p) {
            son("pose");
            comptes();
            fiche({ f: "station" });
            dit("Les travaux de la station commencent.");
          }
        },
      );
    }
    if (outil == "allee") {
      if (trait == "moins" && M.enleve(E, ...c)) pose = null;
      return;
    }
    if (!M.permis(E).has(outil)) return;
    if (outil == "arb") {
      const j = E.bats.find((b) => b.k == "arb" && b.x == c[0] && b.z == c[1]);
      if (j) {
        prend(null);
        return choisit(j.id);
      }
    }
    const [x, z] = coin(outil, c);
    if (!M.peutPoser(E, outil, x, z)) {
      son("refus");
      return dit(
        M.scelle(E, x, z, SERV[outil].t) ? "Terrain sous scellés : la police y travaille." : "La place manque ici.",
      );
    }
    const o1 = outil;
    return prudent(o1 == "arb" ? 0 : M.coutTotal(o1), SERV[o1].j / 2, () => {
      const b = M.construit(E, o1, x, z);
      if (!b) {
        son("refus");
        return dit("La caisse ne le permet pas.");
      }
      if (o1 == "arb") {
        b.mod = modJ;
        b.rot = rotJ;
      }
      const k = o1;
      pose = null;
      comptes();
      son("pose");
      if (k == "arb") return;
      V.apprends(E, "poste");
      prend(null);
      choisit(b.id);
      barre();
      if (E.vit == 0) dit("Le chantier démarrera quand le temps reprendra.");
      else if (E.bats.length == 2) dit("Préparez la suite, ou accélérez avec la touche 3.", 5200);
    });
  }
  const qq = pa && typeof pa == "object" ? pa : 0;
  if (qq) {
    sel = null;
    return fiche({ g: qq });
  }
  if (w.dedans()) return pa ? ((sel = null), fiche({ p: pa })) : fiche({ b: w.dedans().id });
  if (pa && !E.nuit && bat(id)?.k != "arb") {
    sel = null;
    return fiche({ p: pa });
  }
  const pr = c && !id && RF.enP(E, ...c);
  if (pr) {
    choisit(null);
    return fiche({ f: "r:" + pr.id });
  }
  if (c && !id && SN.en(E, ...c)) {
    choisit(null);
    return fiche({ f: "station" });
  }
  const tr = c && !id && TE.en(E, ...c);
  if (tr) {
    choisit(null);
    return fiche({ f: "t:" + tr.id });
  }
  if (c && !id && c[1] > 39) {
    const z = w.sousV(c);
    if (z) {
      sel = null;
      return fiche({ g: { t: z.mairie ? "mairie" : "quartier", k: z.k } });
    }
  }
  choisit(id || null);
}
/* ---------- la boucle */
/* la ville ne change qu'une fois par jour */ let vC = "",
  vV = null;
const villeV = () => {
  const k = [Math.floor(E.t), VI.lignesDe(E).length, E.vi?.ter, E.mid, E.grain, E.duo?.id].join();
  if (k != vC) {
    vC = k;
    vV = VI.vue(E);
  }
  return vV;
};
/* ce que la ville montre de la politique : qui tient quel quartier, une campagne, une permanence, un cortège */ let ciK =
    "",
  ciV = {};
const KQ = ["port", "vieille", "campus", "halles", "hauts"],
  citV = () => {
    const k = Math.floor(E.t * 2);
    if (k != ciK || !ciV.t) {
      ciK = k;
      ciV = {
        t: 1,
        q: RI(E)?.R
          ? KQ.map((z) => {
              const v = MA.diff(E, z);
              return v >= MA.SEUIL ? 1 : v <= -MA.SEUIL ? -1 : 0;
            })
          : null,
        camp: MR.campagne(E),
        perm: E.duo?.per?.f > E.t ? E.duo.per.k : null,
        greve: Math.max(E.pol?.gr?.ph ? 0.15 + (E.pol.gr.part || 0) : 0, E.nat?.f > E.t ? 0.1 + (E.nat.p || 0) : 0),
      };
    }
    return ciV;
  };
const taille = () => {
  w?.taille(innerWidth, TL.TEL ? $("toile").clientHeight : innerHeight - $("bas").offsetHeight);
};
function tout() {
  temps();
  comptes();
  conf();
  vues();
  barre();
  but();
  alertes();
  fiche(ouvert);
  garde();
}
const v0 = (v) => (E.duo ? S2.vitesse(E, v, VIT) : v);
/* ---------- la partie à deux */
let montreC = 0,
  gageC = 0,
  quar = "port",
  mise = 100,
  duoOn = "voies",
  salonE = {},
  derLien = null;
const SO = {
  atrois() {
    if (WF.W?.de == "h") return;
    S2.quitte();
    SX = S3;
    S3.auto(0, 0);
  },
  adeux() {
    S3.quitte();
    SX = SD;
    SD.auto(0);
  },
  proto: DL.PROTO,
  moi: () => SD.moi(),
  hop: () => SD.hop(),
  E: () => E,
  ter: () => terN,
  geste: () => geste,
  recu() {
    garde();
    nouvelles();
    conf();
    if (ecr) peint();
    if (ouvert) fiche();
  },
  change() {
    if (salonO || !E.duo) peintSalon();
    lienE();
  },
  raison: () => (regl ? "regles" : ""),
  calme: () => calS,
  allure: () => allure,
  pret(N, reprise) {
    /* la grille de la partie affichée : relire une ancienne sauvegarde l'avait changée */ grille(N.tri ? N3 : 50);
    if (reprise && N == E && !salonO && !bloque) {
      lienE();
      return dit(
        E.tri ? "Tout le monde est là. La partie reprend." : `${E.duo.lui} est de retour. La partie reprend.`,
        5000,
      );
    }
    salonO = 0;
    if (!E.duo) garde();
    if (N != E) {
      PH = {};
      AL.clear();
      sel = null;
      ouvert = null;
      E = N;
      grp = -1;
      PH = reprise ? photos() : {};
      if (!reprise) setTimeout(() => prends(0), 900);
    }
    E.vit = 1;
    garde();
    ferme();
    chezO = 0;
    document.body.classList.remove("chez");
    w.regarde(...milieuDe(LO.maison(E)), 1.15);
    dit(
      reprise
        ? `${T3.eux(E)} ${T3.mot(E, "est", "sont")} là. La partie reprend.`
        : `${T3.eux(E)} ${T3.mot(E, "est", "sont")} là. Le même terrain, la même caisse, le même jour. Bâtissez.`,
      7000,
    );
    if (!reprise) regles2();
  },
};
/* SD : la session à deux ; S3 : à trois. S2 est celle qui sert */
const SD = DL.session(SO),
  S3 = session3(SO);
let SX = SD;
const S2 = new Proxy({}, { get: (_, k) => SX[k] ?? SD[k] });
let salonO = 0;
const peintSalon = () => {
  salonO = 1;
  lienE();
  const t = $("drep")?.value || "";
  scene(DL.salon(S2, salonE));
  if ($("drep")) $("drep").value = t;
  const f = $("scene").querySelector("textarea:not([readonly])");
  f?.focus();
};
function regles2() {
  regl = 1;
  scene(
    `<h1>${h(E.duo.hM)} contre ${h(
      T3.liens(E)
        .map((l) => l.hL)
        .join(" et "),
    )}</h1><p><b>Le but :</b> gagner l'année. Mille points se partagent un peu chaque jour, sur six épreuves : patients, qualité, équipes, comptes, soutien de la ville, écologie. L'hôpital qui fait mieux prend la plus grande part.</p><p><b>Comment gagner :</b> les malades arrivent aux urgences, puis ont besoin d'examens et d'un lit. Bâtissez ce qui manque, et recrutez. Le panneau jaune dit toujours quoi faire ensuite.</p><p><b>La carte :</b> ${E.tri ? "vos trois hôpitaux sont sur la même terre, avec neuf terrains entre deux voisins" : "vos deux hôpitaux sont sur la même terre, avec neuf terrains entre eux"}. Le premier qui signe prend le terrain. Quand le SAMU appelle, le premier qui répond reçoit les blessés.</p><p><b>La rivalité :</b> tout est dans ${E.tri ? `les onglets ${h(T3.eux(E))}` : `l'onglet ${h(E.duo.lui)}`}, en haut. Les autres écrans arrivent un par un, quand ils servent.</p><p>Les sigles soulignés s'expliquent quand la souris passe dessus.</p><div class="ch"><button data-s="x" data-tu2="1"><strong>Commencer</strong>avec la prise en main</button><button class="s" data-s="x"><strong>Commencer</strong>sans aide</button></div>`,
  );
}
function lienE() {
  const [t0, L] = E.duo && !salonO ? S2.dit(E) : ["", []],
    t = t0 && t0 + L.join("|");
  $("lien").className = ecr || bloque ? "b" : "";
  if (t === derLien) return;
  derLien = t;
  const d = $("lien");
  d.hidden = !t;
  d.innerHTML = t ? `<span>${h(t0)}</span>${L.map(([x, g]) => `<button ${g}>${h(x)}</button>`).join("")}` : "";
}
async function gesteS(a, b) {
  salonE = { codes: salonE.codes };
  const nom = $("dnom");
  if (nom) S2.nomme(nom.value, $("dhop").value);
  const besoin = () => {
    const v = S2.moi() ? (S2.hop() ? "" : "dhop") : "dnom";
    if (!v) return 0;
    salonE.er = v == "dnom" ? "Écrivez d'abord votre prénom." : "Donnez un nom à votre hôpital.";
    peintSalon();
    $(v).focus();
    return 1;
  };
  try {
    if (a == "codes") {
      S2.quitte();
      salonE.codes = 1;
      return peintSalon();
    }
    if (a == "adresse") {
      const t = $("dadr");
      t.select();
      let ok = 1;
      try {
        await navigator.clipboard.writeText(t.value);
      } catch {
        ok = document.execCommand("copy");
      }
      b.innerHTML = `<strong>${ok ? "Copiée" : "Appuyez sur Cmd et C"}</strong>`;
      return;
    }
    if (a == "passage") {
      await WF.demande();
      salonE.pa = 1;
      return peintSalon();
    }
    if (a == "wr" || a == "wn") {
      if (besoin()) return;
      SX = SD;
      return S2.auto(a == "wn" ? 1 : 0);
    }
    if (a == "wr3" || a == "wn3") {
      if (besoin()) return;
      S2.quitte();
      SX = S3;
      return S3.auto(a == "wn3" ? 1 : 0, 1);
    }
    if (a == "debut") {
      S2.quitte();
      SX = SD;
      plus = 0;
      vues();
      return peintSalon();
    }
    if (a == "micro") {
      S2.quitte();
      S2.autrement();
      return peintSalon();
    }
    if (a == "sort") {
      S2.quitte();
      SX = SD;
      salonE = {};
      salonO = 0;
      if (E.duo) {
        garde();
        const N = lis();
        E = N || V.territoire(M.neuf());
        PH = N ? photos() : {};
        AL.clear();
        sel = null;
        ouvert = null;
        ferme();
        return accueil(N);
      }
      return accueil(E.t > 0.2 ? E : null);
    }
    if (a == "menu") {
      plus = 0;
      vues();
      const S = S2.dit(E)[0];
      return scene(
        `<h1>${h([E.duo.hM, ...T3.liens(E).map((l) => l.hL)].join(", "))}</h1><p>Année ${M.annee(E)}. ${S || (E.tri ? "Les trois ordinateurs sont reliés." : "Les deux ordinateurs sont reliés.")} La partie s'enregistre toute seule sur chaque ordinateur. Pour la reprendre un autre soir : « Jouer à plusieurs », puis « Reprendre ».</p><div class="ch"><button data-s="x"><strong>Revenir au jeu</strong></button><button class="s" data-duo="fichier"><strong>Enregistrer un fichier</strong>dans vos téléchargements</button><button class="s" data-duo="sort"><strong>Quitter</strong>et revenir à ma partie à un joueur</button></div>`,
      );
    }
    if (a == "fichier") {
      const u = URL.createObjectURL(new Blob([M.range(E)], { type: "application/json" })),
        l = document.createElement("a");
      l.href = u;
      l.download = `plan-blanc-annee-${M.annee(E)}.json`;
      l.click();
      setTimeout(() => URL.revokeObjectURL(u), 9000);
      b.innerHTML = "<strong>Enregistré</strong>dans vos téléchargements";
      return;
    }
    if (a == "copie") {
      const t = $("dcode");
      t.select();
      let ok = 1;
      try {
        await navigator.clipboard.writeText(t.value);
      } catch {
        ok = document.execCommand("copy");
      }
      b.innerHTML = `<strong>${ok ? "Copié" : "Appuyez sur Cmd et C"}</strong>`;
      return;
    }
    if (a == "cree" || a == "neuve" || a == "reprend") {
      if (besoin()) return;
      peintSalon();
      return await S2.cree(a != "reprend");
    }
    if (a == "invite") {
      if (besoin()) return;
      salonE.et = "rejoint";
      return peintSalon();
    }
    if (a == "rejoint") {
      const c = $("dinv").value;
      try {
        await S2.rejoint(c);
      } catch (x) {
        salonE = {
          et: "rejoint",
          er:
            x == "autre"
              ? "Ce code est le vôtre, ou une réponse. Collez le premier code, celui de la personne qui crée la partie."
              : "Le code est incomplet. Copiez-le de nouveau en entier.",
        };
        peintSalon();
        $("dinv").value = c;
      }
      return;
    }
    if (a == "accepte") {
      const c = $("drep").value;
      try {
        await S2.accepte(c);
      } catch (x) {
        salonE.er =
          x == "autre"
            ? "Ce code est le vôtre. Collez celui que l'autre joueur vous renvoie."
            : "Le code est incomplet. Copiez-le de nouveau en entier.";
        peintSalon();
        $("drep").value = c;
      }
    }
  } catch (x) {
    console.error(x);
    salonE.er = "Ce navigateur n'a pas pu préparer la liaison. Ouvrez le jeu avec Chrome.";
    peintSalon();
  }
}
/* le gage choisi par le vainqueur ; un nom se tape d'abord */
function gageur(k) {
  const v = k == "nom" ? $("gnom")?.value : "";
  if (k == "nom" && $("gnom") == null) {
    $("gl").innerHTML =
      `<p><label for="gnom">Le nouveau nom de son hôpital, pour un an</label><input id="gnom" maxlength="26" value="${["Hôpital des Pantoufles", "Clinique du Grand Canard", "Hôpital Saint-Frigo", "Centre hospitalier du Bof"][(Math.random() * 4) | 0]}"></p><div class="ch"><button data-gage="nom"><strong>Rebaptiser</strong></button></div>`;
    return $("gnom").focus();
  }
  const r = RV.gage(E, k, v);
  if (!r) return son("refus");
  son("ouvre");
  dit(r, 5000);
  garde();
  if (ecr) peint();
  else ferme();
}
const bande = document.createElement("div");
bande.id = "bande";
function banderole() {
  const M1 = E.duo?.gaM?.k == "banderole",
    L1 = E.duo?.gaL?.k == "banderole";
  bande.hidden = !(M1 || L1) || !!ecr || !!bloque || !!w.dedans() || bas1;
  if (bande.hidden) return;
  if (!bande.parentNode) $("etiq").append(bande);
  const u = E.bats.find((b) => b.k == "urg"),
    p = M1 ? w.pos(u.id) : w.VOIS,
    [x, y] = w.ecran(p[0], M1 ? w.haut(u.id) + 3.2 : 9.5, p[1]);
  bande.style.transform = `translate(${x.toFixed(0)}px,${y.toFixed(0)}px) translate(-50%,-50%) rotate(-3deg)`;
  mets(bande, "Ici, les goélands sont prioritaires");
}
function gesteD(s) {
  const [a, k, z] = s.split(":"),
    d = RI(E);
  if (!d) return;
  const tbR = a == "tb" ? TB.geste(E, s) : null;
  if (tbR === 0) {
    son("clic");
    return peint();
  }
  if (a == "qu") {
    quar = k;
    volV = "ville";
    if (ecr != "ville") return ecran("ville");
  } else if (a == "voie") DL.VOIE.k = k;
  else if (a == "mise") mise = +k;
  else if (a == "on" && k == "q") {
    quar = z;
    volV = "ville";
    return ecran("ville");
  } else if (a == "on") {
    duoOn = k;
    NO.vu(E, "d:" + (DL.ONG[k] || k));
    if (ecr != "duo") return ecran("duo");
    $("ecran").scrollTop = 0;
    if (k == "affaires" || k == "coups") d.af.forEach((x) => (x.lu = 1));
    conf();
  } else if (E.duo && CU.regle(E, a, k, z));
  else if (a == "prud") d.prud = +k;
  else if (a == "vig") d.vig = +k;
  else if (a == "acc") d.acc = +k;
  else if (a == "mot") {
    dit(DU.parle(E, +k) ? "Envoyé." : "Laissez-lui le temps de répondre.");
  } else {
    const go = () => {
      const r =
        a == "lance"
          ? DU.lance(E, k)
          : a == "enquete"
            ? DU.enquete(E, k)
            : a == "accuse"
              ? CO.conclut(E, k, z)
              : a == "punit"
                ? DU.punit(E, k, z)
                : a == "propose"
                  ? DU.propose(E, k)
                  : a == "defi"
                    ? RV.propose(E, k, mise)
                    : a == "cof"
                      ? MA.cofinance(E)
                      : a == "souf"
                        ? MR.souffler(E)
                        : a == "ville"
                          ? MA.agit(E, k, z)
                          : a == "influe"
                            ? MA.influe(E, k)
                            : a == "monte"
                              ? VO.monte(E, k)
                              : a == "renonce"
                                ? VO.renonce(E, k)
                                : a == "annule"
                                  ? VO.annule(E, k)
                                  : a == "qtenir"
                                    ? QA.tenir(E, k)
                                    : a == "qsout"
                                      ? QA.soutien(E, k)
                                      : a == "raid"
                                        ? QA.raid(E, k)
                                        : a == "spec"
                                          ? VO.choisit(E, k)
                                          : a == "plaide"
                                            ? VO.plaide(E, k)
                                            : a == "quitte"
                                              ? DU.quitte(E, k)
                                              : a == "trahit"
                                                ? DU.trahit(E, k)
                                                : a == "rs"
                                                  ? RU.geste(E, s)
                                                  : a == "tb"
                                                    ? tbR
                                                    : null;
      if (r) {
        if (a == "monte") {
          const q = QA.quartier(E, k);
          if (q?.att) {
            if (ecr) ecran(ecr);
            parT = q.id;
            prend("par");
            son("etape");
            comptes();
            garde();
            return dit(r, 7000);
          }
        }
        son("etape");
        dit(r, 7000);
        comptes();
        conf();
        garde();
      } else son("refus");
      peint();
      if (ouvert) fiche();
    };
    if (a == "trahit") return demande("Trahir cette alliance ?", DU.PACTES[k].tx, "Trahir", go);
    go();
  }
  if (ecr) peint();
  if (ouvert) fiche();
}
/* l'explication d'un sigle suit la souris */
document.addEventListener("pointerover", (e) => {
  const a = e.target.closest?.("[data-ab]"),
    d = $("sigle");
  d.hidden = !a;
  if (!a) return;
  d.textContent = DL.SIGLES[a.dataset.ab];
  const r = a.getBoundingClientRect();
  d.style.left = Math.max(8, Math.min(innerWidth - 330, r.left)) + "px";
  const bas = r.bottom + 130 > innerHeight;
  d.style.top = bas ? "" : r.bottom + 6 + "px";
  d.style.bottom = bas ? innerHeight - r.top + 6 + "px" : "";
});
let allure = 0; /* fait vivre l'hôpital pendant dt vraies secondes */
/* les temps calmes : personne n'a rien à décider, rien n'est ouvert. Les semaines passent alors plus vite, puis tout reprend au premier événement.
   À deux, il faut que les deux soient au calme. Les gens et les véhicules gardent leur allure */
try {
  if (!TL.TEL && localStorage.getItem("plan-blanc-textes") == "grands") document.body.classList.add("gt");
} catch {}
let calS = 0,
  vite1 = 0,
  rapide = (() => {
    try {
      return localStorage.getItem("hopital-calme") != "non";
    } catch {
      return true;
    }
  })();
const occupe = () =>
  !rapide ||
  !!(outil || (ouvert && !chezO) || ecr || (bloque && !cote()) || regl || bas1 || w?.dedans()) ||
  (E.cartes || []).some((c) => !c.p) ||
  !!(E.inc && !E.inc.fini) ||
  !!(E.cs && !E.cs.fini) ||
  !!E.nuit ||
  !!E.noir ||
  !!E.duo?.en ||
  E.seul;
const elan = (v, dt) => {
  calS = occupe() ? 0 : calS + dt;
  const c = E.duo ? Math.min(calS, S2.calme()) : calS,
    f = c < 6 ? 1 : c < 22 ? 3 : 6,
    r = v ? Math.max(v, Math.min(8, v * f)) : 0;
  vite1 = v && r > v ? 1 : 0;
  return r;
};
function vit(dt) {
  const A2 = !!E.duo && !salonO;
  /* les règles ont changé depuis la dernière fois : on le dit une fois, quand rien d'autre n'est ouvert */
  if (E.maj && !E.maj.vu && !ouvert && !ecr && !bloque && !E.cs && !E.nuit && !E.inc && !salonO) {
    E.maj.vu = 1;
    fiche({ f: "maj" });
  }
  if (A2) {
    if (S2.marche(E) && !regl) {
      for (const c of E.cartes || []) c.r = (c.r ?? 0) + dt;
      if (E.inc && !E.inc.fini) {
        INC.pas(E, dt);
        nouvelles();
      }
      if (E.inc && INC.aDeux(E, dt)) {
        comptes();
        conf();
        fiche(null);
      }
    }
    if (autoB) {
      const s = Math.ceil((autoB - performance.now()) / 1000);
      if (!E.bil || !bloque) autoB = 0;
      else if (s <= 0) reconduit();
      else {
        const x = $("aub");
        if (x) x.textContent = `automatique dans ${nb(s, "seconde")}`;
      }
    }
  } else if (E.inc && !E.inc.fini && E.vit && !bloque && !document.hidden) {
    INC.pas(E, dt * [0, 1, 2, 4][E.vit]);
    nouvelles();
  }
  const v = A2
    ? regl || MJ.joue(E)
      ? 0
      : elan(v0(VIT[E.vit]), dt)
    : bloque || PLC.on() || document.hidden || E.nuit?.q || E.inc || MJ.joue(E)
      ? 0
      : E.nuit
        ? v0(E.vit ? 0.2 * Math.max(1, E.vit) : 0)
        : elan(v0(VIT[E.vit]), dt);
  if (A2 ? S2.marche(E) && !regl : v) direct(dt);
  if (RI(E) && !bloque && montreC) {
    const n = montreC;
    montreC = 0;
    scene(...DL.classement(E, n));
  }
  if (E.duo && !bloque && gageC && !montreC) {
    gageC = 0;
    scene(...DL.gageRecu(E));
  }
  banderole();
  const ac = A2 && v ? S2.allure(E) : 1;
  allure = (v * ac) / JOUR;
  CS.rythme(v * ac);
  if (v) {
    let r = (dt * v * ac) / JOUR;

    while (r > 0) {
      const p = Math.min(r, 0.05);
      M.tourne(() => {
        M.avance(E, p);
        V.vie(E, p);
      });
      r -= p;
      if ((E.nuit && r > 0.02) || E.nuit?.q) break;
    }
    nouvelles();
    if (E.fini && !bloque) finie();
  }
  return (vite1 ? Math.min(v, VIT[E.vit]) : v) * (ac < 0.03 ? 0 : Math.min(1, ac));
}
function direct(dt) {
  const L = calS > 3 && (!E.duo || S2.calme() > 3) && !E.duo?.en && !CZ.encours(E);
  CZ.tic(E, dt, L && !E.duo?.mj);
  if (E.duo) {
    DI.tic(E, dt, L && !E.duo.mj);
    MJ.tic(E, dt, L);
  }
}
const AR = arcade({
  etat: () => {
    if (E?.seulJ) MJ.ticSeul(E);
    return E && MJ.partie(E);
  },
  regle: (m) => {
    const r = m.seul
      ? {
          ...MJ.JEUX[m.k],
          x:
            MJ.JEUX[m.k].x.replace(/,? avant lui/, "") +
            ` Temps à battre : ${(m.but / 1e3).toLocaleString("fr", { maximumFractionDigits: 1 })} secondes.`,
        }
      : MJ.JEUX[m.k];
    return TL.TEL ? { ...r, x: TL.mots(r.x), a: TL.mots(r.a) } : r;
  },
  lui: () => E.duo?.lui || (TL.TEL ? "Temps visé" : "Temps à battre"),
  score: (s) => MJ.score(E, s),
  avance: (p) => MJ.avance(E, p),
  son: (k) => son(k),
  calme: () => matchMedia("(prefers-reduced-motion: reduce)").matches,
});
const VF = vif({
  arcade: () => AR.actif(),
  E: () => E,
  w: () => w,
  son,
  dit: (t, n) => dit(t, n || 4000),
  fiche: () => !!ouvert,
  chez: () => chezO,
  versLui: () => chez(1),
  fantL: (i) => (E.tri ? S2.fants()[i]?.G : S2.fant()),
  bloque: () => (!!bloque && !cote()) || salonO || !!E.nuit || !!E.noir,
  vu: () => !bas1 && !E.nuit && !E.noir && !bloque && !ecr && !w.dedans(),
  rival: (a) => {
    const i = E.tri ? Math.max(0, a == null ? E.tri.f : T3.lienDe(E, a)) : 0,
      R = w.rival(i),
      u = (E.tri ? S2.fants()[i]?.G : S2.fant())?.bats.find((b) => b.k == "urg"),
      p = u && R?.pos(u.id);
    return p ? [p[0], R.haut(u.id) + 0.4, p[1]] : null;
  },
});
const curioV = () => {
  const a = CZ.encours(E);
  if (!a) return null;
  const C = CZ.CUR[a.k];
  return { ...a, l: C.l, d: C.d, n: E.cz.n[a.k] };
};
/* un onglet caché ne dessine plus : à deux, son hôpital continue quand même */
let derC = 0;
setInterval(() => {
  const n = performance.now(),
    dt = Math.min(1.5, (n - derC) / 1000);
  derC = n;
  if (document.hidden && E?.duo && !salonO) vit(dt);
}, 250);
/* une erreur ne doit jamais arrêter le jeu : l'image suivante est demandée d'abord, et le joueur lit ce qui s'est passé. La même erreur n'est montrée qu'une fois */
const vues0 = new Set();
function panne(e) {
  const t = String(e?.stack || e?.message || e || "erreur inconnue")
      .split("\n")
      .slice(0, 4)
      .join("\n"),
    k = t.split("\n")[0];
  console.error(e);
  if (vues0.has(k)) return;
  vues0.add(k);
  const d = $("panne");
  d.hidden = false;
  d.innerHTML = `<h2>Le jeu a rencontré une erreur</h2><p>Votre partie est enregistrée. Si l'image semble figée, reprenez la partie : la page se recharge et continue au même jour.</p><pre>${h(t)}</pre><div><button data-pn="re">Reprendre la partie</button><button data-pn="co">Copier l'erreur</button><button data-pn="fe">Continuer sans recharger</button></div>`;
  d.onclick = (v) => {
    const b = v.target.closest("[data-pn]")?.dataset.pn;
    if (!b) return;
    v.stopPropagation();
    if (b == "re") location.reload();
    else if (b == "fe") d.hidden = true;
    else {
      const x = `Plan blanc, année ${M.annee(E)}, semaine ${M.semaine(E)}\n${t}`;
      navigator.clipboard?.writeText(x).then(
        () => (v.target.textContent = "Copié"),
        () => {},
      );
    }
  };
}
addEventListener("error", (e) => {
  if (e.error) panne(e.error);
});
const tente = (f) => {
  try {
    return f();
  } catch (e) {
    panne(e);
  }
};
function boucle(ms) {
  requestAnimationFrame(boucle);
  tente(() => trame(ms));
}
function trame(ms) {
  const dt = Math.min(0.1, (ms - der) / 1000);
  der = ms;
  const v = tente(() => vit(dt)) || 0;
  const G = E.duo && !salonO ? S2.fant() : null;
  if (chezO) G ? barreChez(G) : chez(0);
  if (SAYQ.length && !ecr && !bloque && !SAY.en()) SAY.joue(SAYQ.shift());
  SAY.image(ms);
  w.image(E, ms, {
    curio: curioV(),
    ag: E.duo?.ag,
    agL: E.duo?.agL,
    ags: E.tri ? S2.fants().map((f) => ({ i: f.i, G: f.G, ag: E.tri.L[f.i].ag, agL: E.tri.L[f.i].agL })) : null,
    gar: E.duo ? CO.garde(E) : "",
    ville: villeV(),
    cit: citV(),
    autre: G && E.mid && !E.tri ? autreV(G, v) : null,
    autres:
      E.tri && !salonO
        ? S2.fants().map((f) => f.G && T3.avec(E, f.i, () => ({ ...autreV(f.G, v), main: f.main, site: f.k })))
        : null,
    sel,
    vue: E.noir ? null : teinte[vue],
    tj: vue == "flux" || !!ouvert?.f?.startsWith("tj:"),
    flux: vue == "flux" && !E.noir,
    plat: PLC.carte(),
    type: typeC,
    fb: vue == "flux" && sel ? sel : 0,
    sous: bas1,
    duo: E.duo && {
      m: E.duo.gaM?.k,
      l: E.duo.gaL?.k,
      q: Object.keys(MA.QUARTIERS).map((k) => {
        const v = MA.diff(E, k);
        return v >= MA.SEUIL ? 1 : v <= -MA.SEUIL ? -1 : 0;
      }),
    },
    vit: E.inc && !E.inc.fini && !E.duo ? (E.vit ? 1 : 0) : v,
    anime: v || accOn || (E.inc && E.vit),
    feu: E.inc?.vrai && E.inc.I > 0.6 ? E.inc.b : 0,
    inc: E.inc,
    tempete: E.pontF > E.t,
    couvert: (bloque && !cote()) || document.hidden,
    objet: E.cartes?.some((c) => c.k == "banderole"),
    piquet: E.pol?.gr?.ph || E.nat?.f > E.t ? 1 : 0,
    car: !!E.nuit?.v0,
    nuit: E.inc
      ? E.inc.h < 7 || E.inc.h > 20
        ? 1
        : 0
      : E.nuit
        ? Math.max(0, Math.min(1, (V.heure(E) - 17.5) / 1.5, (31 - V.heure(E)) / 1.2))
        : undefined,
  });
  etiquettes();
  if (E.cs?.tac && !E.cs.fini && csVu != E.cs.n && !bloque && !salonO) crise(1);
  PLC.image(Math.min(0.5, (ms - tPl) / 1000));
  tPl = ms;
  voisin();
  samuE();
  VF.image();
  AR.image(ms);
  if (ms - t1 > 420) {
    t1 = ms;
    if (bloque == 2) lienE();
    if (!bloque || cote()) {
      dedans();
      if (ecr) peint();
      temps0();
      comptes();
      conf();
      alertes();
      previent();
      vues();
      but();
      lienE();
      if (ouvert) fiche();
    }
    PO.image();
  }
}
let tD = "",
  sT = 0;
function temps0() {
  const s = [
    M.mois(E),
    M.semaine(E),
    E.vit,
    E.duo && (E.tri ? S2.vLL().join() : S2.vL()),
    E.nuit && Math.floor(V.heure(E) * 6),
    E.noir > 0,
    vite1,
  ].join();
  if (s != tD) {
    tD = s;
    temps();
  }
  if (performance.now() - sT > 15000) {
    sT = performance.now();
    garde();
  }
}
const a = lis();
E = a || V.territoire(M.neuf());
try {
  w = monde($("toile"), {
    calme,
    tel: TL.TEL,
    touche,
    bouge: TL.TEL
      ? (c, e) => {
          if (TL.peinture(outil)) bouge(c, e);
        }
      : bouge,
    double: (id) => {
      if (id && !outil && !bas1) entrer(id);
    },
    survol: (id) => {
      survolB = outil || bas1 || w.dedans() ? null : id;
      $("toile").style.cursor = outil ? "crosshair" : id ? "pointer" : "grab";
    },
  });
  {
    const f0 = w.fantome;
    w.fantome = (f) => {
      okV = f?.ok ? 1 : 0;
      montreG(f);
      f0(f);
    };
  }
  w.perdu(() => location.reload());
  addEventListener("resize", taille);
  taille();
  tout();
  if (WF.recoit()) {
    WF.passage((t, x, L) => {
      scene(
        `<h1>${t}</h1><p>${x}</p><div class="ch">${L.map(([n], i) => `<button data-pas="${i}"><strong>${n}</strong></button>`).join("")}</div>`,
      );
      $("scene")
        .querySelectorAll("[data-pas]")
        .forEach((z, i) => (z.onclick = L[i][1]));
    });
    scene("<h1>Passage de la partie…</h1>");
  } else if (WF.W) {
    const s = WF.suite();
    plus = 0;
    peintSalon();
    if (s && S2.moi() && S2.hop()) {
      if (s == 3 && WF.W.de == "h") {
        SX = S3;
        S3.auto(0, 1);
      } else S2.auto(0);
    }
  } else accueil(a);
  if (TL.TEL)
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) garde();
    });
  addEventListener("pagehide", () => {
    garde();
    if (WF.W) S2.coupe();
  });
  requestAnimationFrame((t) => {
    der = t;
    boucle(t);
  });
} catch (e) {
  $("petit").style.display = "grid";
  $("petit").firstChild.textContent = TL.mots("La 3D n'a pas pu démarrer sur cet ordinateur.");
  console.error(e);
}
PH = a ? photos() : {};
if (!a && w) setTimeout(() => prends(0), 900);
RF.relie(portrait);
window.__jeu = {
  QA,
  RF,
  portrait,
  QU,
  DI,
  EC,
  MR,
  SAY,
  CO,
  VO,
  MA,
  EN,
  CS,
  TR,
  VI,
  TE,
  SN,
  AC,
  MJ,
  AR,
  DU,
  S2,
  LO,
  AS,
  INC,
  P: POL,
  RS,
  bilan,
  V,
  nouvelles,
  budget,
  visite,
  get E() {
    return E;
  },
  M,
  w: () => w,
  ferme,
  prend,
  choisit,
  fiche,
  tout,
  vue: (v) => {
    vue = v;
    vues();
  },
};
