/* La fiche de toute personne visible sur la carte : qui c'est, d'où elle vient, où elle va, et ce que cela dit de l'hôpital.
   Les trajets viennent du réseau : ils existent vraiment. Les noms sont tirés du numéro de la personne, donc stables. */
import * as SU from "./suites.js";
import { SERV, PAT } from "./donnees.js";
import * as M from "./moteur.js";
import * as P from "./politique.js";
import * as MA from "./mairie.js";
import * as VI from "./territoire.js";
import * as MR from "./maire.js";
import * as EC from "./ecologie.js";
import { GENS, PRENOMS, NOMS, qui as leQui } from "./gens.js";
import { portrait } from "./vignettes.js";
import { allure } from "./decor.js";
import { JARDINS, MODJ } from "./jardins.js";
import { ouvert } from "./acces.js";
import * as EN from "./entrees.js";
import { dehors } from "./reseau.js";
const nb = (n, m) => `${n.toLocaleString("fr")} ${m}${n > 1 ? "s" : ""}`,
  cap = (s) => s[0].toUpperCase() + s.slice(1),
  h = (id, n) => {
    const v = Math.sin(id * 127.1 + n * 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
const bat = (E, id) => E.bats.find((b) => b.id == id),
  lieu = (E, id) =>
    id == "pont"
      ? "le pont"
      : id == "pont2"
        ? "le second pont"
        : id == "sta"
          ? "la station de métro"
          : /^e:/.test(id)
            ? EN.KIND[id.slice(2)].t.replace(/^E/, "l'e")
            : id == "rampe"
              ? "le vestiaire du niveau -1"
              : id == "q"
                ? "le quai de livraison"
                : bat(E, id)
                  ? SERV[bat(E, id).k].nom
                  : "un autre service",
  trajet = (E, a) => (a.de == null ? "" : `<p>Départ : ${lieu(E, a.de)}. Arrivée : ${lieu(E, a.vers)}.</p>`);
const nom = (id, al) => {
  const f = al.long || al.robe,
    L = PRENOMS[f ? "f" : "h"];
  return `${L[(h(id, 1) * L.length) | 0]} ${NOMS[(h(id, 2) * NOMS.length) | 0]}`;
};
const visage = (al, hab, o = "badge") => [
  al.t,
  al.long
    ? ["long", "queue", "carre", "tresses"][(al.l * 4) | 0]
    : al.robe
      ? "chignon"
      : ["court", "ras", "afro"][(al.l * 3) | 0],
  al.c,
  hab,
  "#fff",
  o,
];
const tete = (c, f, t, s, hu = "neutre") =>
  `<section class="pas"><div class="ph2" style="--c:${c}">${portrait(f, hu)}<div><h2>${t}</h2><p>${s}</p></div></div>`;
const bout = (E, b) => (b ? `<button class="bt" data-carte="${b.id}">Voir le service</button>` : "");
/* ce que dit un soignant dépend de l'état réel de son service */
const etat = (E, b) => {
  if (!b) return "";
  const c = M.cible(b, "S"),
    v = c - b.s - (b.is || 0);
  return b.fat > 62
    ? `La fatigue est élevée ${SERV[b.k].de} : ${Math.round(b.fat)} sur 100.`
    : v > 0
      ? `Il manque ${nb(v, "soignant")} dans ce service.`
      : b.file?.length > 3
        ? `${nb(b.file.length, "personne")} attendent devant la porte.`
        : `L'équipe est au complet. Fatigue à ${Math.round(b.fat)} sur 100.`;
};
/* un visiteur vient pour quelqu'un : un patient réellement hospitalisé là */
const proche = (E, b, id) => {
  const L = b ? E.pats.filter((p) => p.b == b.id && p.et != "marche" && !p.dc) : [];
  return L.length ? L[id % L.length] : null;
};

/* ---------- les personnes connues qui se promènent. Celles du dehors arrivent par le pont */
const DEHORS = new Set(Object.keys(GENS).filter((k) => GENS[k].ou));
export function connu(E, a, actifs) {
  if (!E.pol || a.t == "logi") return null;
  const pont = [a.de, a.vers].some(dehors),
    L = Object.keys(GENS).filter(
      (k) =>
        DEHORS.has(k) == pont && !actifs.includes(k) && (k != "vauquelin" || E.bats.some((b) => b.k == "bloc" && b.ok)),
    );
  if (!L.length || a.t != (pont ? "pub" : "soi")) return null;
  return L[(a.id * 7) % L.length];
}
export const tenue = (k) => {
  const f = GENS[k].f;
  return {
    h: 1.12,
    t: f[0],
    c: f[2],
    v: f[3],
    long: ["long", "tresses", "carre"].includes(f[1]),
    robe: 0,
    canne: 0,
    l: 0.1,
  };
};
function fichePers(E, k, a) {
  const G = leQui(E, k),
    g = P.pol(E).g[k],
    r = Math.round(g.r),
    mot = r >= 72 ? "Allié" : r >= 60 ? "Bien disposé" : r >= 42 ? "Neutre" : r > 28 ? "Méfiant" : "Adversaire",
    libre = P.peutVoir(E, k);
  return `${tete(r >= 60 ? "#197754" : r <= 28 ? "#8f1f19" : "#152a63", G.f, G.n, cap(G.m), r >= 66 ? "gai" : r <= 28 ? "dur" : "neutre")}<p><b>${mot}, ${r} sur 100.</b> « ${G.dit[r >= 45 ? 0 : 1]} »</p><p>Ce qui compte pour cette personne : ${G.veut.replace(/^./, (c) => c.toLowerCase())}</p>${trajet(E, a)}${g.m[0] ? `<p>Dernier souvenir : ${g.m[0].x.replace(/^./, (c) => c.toLowerCase())}.</p>` : ""}<button class="bt" data-po="voir:${k}" ${libre ? "" : "disabled"}>Prendre une demi-journée pour l'écouter</button><p>${libre ? "La relation gagne 7 points." : P.pol(E).ag < 1 ? "Votre agenda est plein." : "Vous vous êtes déjà vus ce mois-ci."}</p><button class="bt g" data-perso="${k}">Ouvrir l'écran Politique</button></section>`;
}

const CHARGE = {
  linge: ["du linge propre", "Les lits occupés et les tenues des équipes en demandent chaque jour."],
  repas: ["des repas", "Trois tournées par jour pour chaque lit occupé."],
  médicaments: ["des médicaments", "La pharmacie prépare, la logistique apporte."],
  déchets: [
    "des déchets de soins",
    "Ils ne doivent pas croiser le linge propre : c'est l'un des intérêts des galeries du niveau -1.",
  ],
};
/* ce qui est posé par terre : un incident, des scellés */
function ficheMarque(E, i, entete) {
  const m = (E.mq || []).find((z) => z.i == i);
  if (!m) return "";
  const j = Math.max(1, Math.ceil(m.f - E.t));
  if (m.k == "scelle")
    return `<section><h2>Terrain sous scellés</h2><p>La police fouille ces seize cases. Rien ne s'y construit pendant encore ${j} ${j > 1 ? "jours" : "jour"}.</p></section>`;
  if (m.k == "suite") return SU.fiche(E, m, entete);
  const a = E.duo?.af.find((z) => z.c == m.c);
  return a
    ? `<section><h2>${a.x}</h2><p>${a.fin || "Un accident, ou quelqu'un ? Le dossier est ouvert."}</p><button class="bt" data-du="on:coups">Voir les indices</button></section>`
    : "";
}
export function fiche(E, a, entete) {
  const al = a.a || allure(a.n ?? a.i ?? 1);
  if (a.pk) return fichePers(E, a.pk, a);
  if (a.t == "soi") {
    const b = bat(E, a.vers) || bat(E, a.de),
      med = a.id % 3 == 0;
    return `${tete(b ? SERV[b.k].c : "#197754", visage(al, med ? "#fff" : "#8fd0c4", med ? "stetho" : "badge"), nom(a.id, al), med ? "Médecin" : "Soignant", b?.fat > 62 ? "las" : "neutre")}${trajet(E, a)}<p>${etat(E, b)}</p>${bout(E, b)}</section>`;
  }
  if (a.t == "pub") {
    const b = bat(E, a.vers) || bat(E, a.de),
      p = proche(E, b, a.id),
      part = dehors(a.vers);
    return `${tete("#6a3f9c", visage(al, al.v, a.bq ? "" : "sac"), nom(a.id, al), "Visiteur", b?.k == "urg" ? "inquiet" : "neutre")}<p>${part ? "Repart après une visite" : "Vient voir quelqu'un"} ${b ? SERV[b.k].de : ""}${a.bq ? ", avec des fleurs" : ""}.</p>${p ? `<p>${part ? "A passé un moment avec" : "Demande"} ${PAT[p.k].nom ? PAT[p.k].nom.replace(/^./, (c) => c.toLowerCase()) : "un patient"}.</p><button class="bt" data-pt="${p.id}">Voir ce patient</button>` : ""}<p>Les horaires de visite se règlent dans l'écran Flux.</p><button class="bt g" data-ecran="flux">Ouvrir l'écran Flux</button></section>`;
  }
  if (a.t == "logi") {
    const b = bat(E, a.vers) || bat(E, a.de),
      [q, x] = CHARGE[a.quoi] || CHARGE.linge;
    return `${tete("#d06a12", visage({ ...al, long: 0, robe: 0 }, "#e0a11b", ""), a.rob ? "Robot de transport" : nom(a.id, { ...al, long: 0, robe: 0 }), a.rob ? "Service logistique" : "Agent logistique")}<p>Transporte ${q}.</p>${trajet(E, a)}<p>${x}</p>${bout(E, b)}<button class="bt g" data-ecran="flux">Ouvrir l'écran Flux</button></section>`;
  }
  if (a.t == "equipe" || a.t == "med") {
    const b = bat(E, a.b),
      m = a.t == "med";
    return `${tete(b ? SERV[b.k].c : "#197754", visage(al, m ? "#fff" : "#8fd0c4", m ? "stetho" : "montre"), nom(a.n, al), `${m ? "Médecin" : "Soignant"} ${b ? SERV[b.k].de : ""}`, b?.fat > 62 ? "las" : "neutre")}<p>${etat(E, b)}</p><p>${b ? `${nb(b.s, "soignant")} et ${nb(b.m, "médecin")} se relaient jour et nuit : une personne visible en représente environ six.` : ""}</p>${b ? `<button class="bt" data-dedans="${b.id}">Voir le service</button>` : ""}</section>`;
  }
  if (a.t == "recrue") {
    const b = bat(E, a.b);
    return `${tete("#197754", visage(al, a.med ? "#fff" : "#8fd0c4", "sac"), nom((a.b || 1) * 17, al), "Premier jour", "gai")}<p>Rejoint l'équipe ${b ? SERV[b.k].de : ""}. ${b ? etat(E, b) : ""}</p>${bout(E, b)}</section>`;
  }
  if (a.t == "jardin") {
    return `${tete("#197754", visage(al, al.v, ""), nom(a.n, al), "En pause au jardin", "gai")}<p>${bat(E, a.b) ? JARDINS[MODJ(bat(E, a.b))].quoi : ""}</p><button class="bt" data-carte="${a.b}">Voir le jardin</button></section>`;
  }
  if (a.t == "metro")
    return `${tete("#c22d25", visage(al, al.v, "sac"), nom(a.n, al), "Voyageur du métro", "gai")}<p>${["Vient en consultation. Dix minutes de trajet, contre quarante en voiture.", "Prend son service dans un quart d'heure.", "Repart après une visite, un plan de la ligne à la main.", "Cherche la sortie. Il y en a une seule.", "A lu trois pages. Le trajet en comptait quatre.", "Rentre après une garde et a déjà fermé un oeil."][a.i % 6]}</p></section>`;
  if (a.t == "piquet") {
    const g = P.pol(E).gr;
    return `${tete("#8f1f19", visage(al, "#c22d25", ""), nom(a.i + 90, al), "En grève", "dur")}<p>${g?.ph ? `${Math.round(g.part * 100)} % des soignants participent. Un accord demande 50 % des voix syndicales.` : "Le piquet se prépare."}</p><button class="bt" data-ecran="politique">Négocier</button></section>`;
  }
  if (a.t == "marque") return ficheMarque(E, a.i, entete);
  if (a.t == "mairie")
    return `<section><h2>La mairie</h2>${MR.ecranMaire(E)}<p>${E.t >= EC.DEBUT ? (MR.couleur(E) == "v" ? "Un cinquième du prix de vos chantiers écologiques est payé par la ville, et les changements y vont plus vite." : "La transition écologique avance moins vite : la mairie regarde ailleurs.") : ""}</p><button class="bt" data-ec="vol:ville">Ouvrir la ville</button></section>`;
  if (a.t == "quartier") {
    const q = MA.QUARTIERS[a.k],
      d = E.duo;
    if (!d?.R)
      return `<section><h2>${q.t}</h2><p>${VI.QU[a.k].x}. ${VI.QU[a.k].e}</p><button class="bt" data-ec="vol:ville">Ouvrir la ville</button></section>`;
    const v = MA.diff(E, a.k);
    return `<section style="--c:${v >= MA.SEUIL ? "#23479a" : v <= -MA.SEUIL ? "#c22d25" : "#77756e"}"><h2>${q.t}</h2><p><b>${v >= MA.SEUIL ? "Avec vous." : v <= -MA.SEUIL ? `Avec ${d.hL}.` : "Hésite."}</b> ${q.el} parle pour lui. Il donne à qui le tient : ${q.x.replace(/^./, (c) => c.toLowerCase())}.</p>${MA.pese(E, a.k)}<button class="bt" data-du="on:q:${a.k}">Agir ici</button></section>`;
  }
  if (a.t == "evac")
    return `${tete("#8f1f19", visage(al, "#e9e4d6", ""), nom(a.i + 300, al), "Évacué pendant l'incendie", "inquiet")}<p>${nb(E.inc?.de || 0, "personne")} attendent dehors avec les soignants.</p></section>`;
  const amb = E.pats.filter((p) => p.mo == "amb").length,
    pied = E.pats.filter((p) => p.mo && p.mo != "amb" && p.mo != "heli").length;
  const V = {
    amb: [
      "Ambulance",
      E.acc?.p2?.ok
        ? "Le second pont évite aux ambulances de croiser le public."
        : "Elle repart après avoir déposé un patient aux urgences. Une voie réservée ou un second pont raccourcissent son trajet.",
    ],
    bus: ["Bus de la ville", "Il dépose les patients à pied et les visiteurs devant l'île."],
    velo: ["Cycliste", "De passage sur le pont. Aucun effet sur l'hôpital."],
    auto: [
      "Voiture",
      E.acc?.pk?.n
        ? "Elle cherche une place dans le parc de stationnement."
        : "Elle dépose quelqu'un et repart : l'île n'a pas de parc de stationnement.",
    ],
  }[a.t] || ["Passant", ""];
  return `<section><h2>${V[0]}</h2><p>${V[1]}</p>${amb + pied ? `<p>Parmi les patients présents, ${amb} ${amb > 1 ? "sont arrivés" : "est arrivé"} en ambulance et ${pied} par leurs propres moyens.</p>` : ""}${a.t == "velo" || !ouvert(E) ? "" : '<button class="bt" data-f="acces">Agrandir l\'accès à l\'île</button>'}</section>`;
}
