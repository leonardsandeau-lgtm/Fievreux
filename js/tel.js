/* Le jeu au doigt, sur un téléphone. Même moteur, mêmes écrans : ce fichier et tel.css ne changent que la présentation.
   Sur ordinateur, TEL vaut 0 et rien d'ici n'agit. */
/* #tel, à la fin de l'adresse, force cet affichage pour un essai */
export const TEL = (() => {
  try {
    return location.hash == "#tel" ||
      (matchMedia("(pointer:coarse)").matches &&
        matchMedia("(hover:none)").matches &&
        Math.min(screen.width, screen.height) < 600)
      ? 1
      : 0;
  } catch {
    return 0;
  }
})();
/* ce que l'on peint du doigt, case par case ; le reste se vise, puis se confirme */
export const peinture = (o) => ["allee", "voie", "gal", "gal2", "gal3", "arb"].includes(o);

/* ---------- les mots : aucun texte ne doit parler de souris ni de clavier */
const MOTS = [
  [
    "Glissez avec la souris, approchez avec la molette. Le clic droit fait tourner la vue.",
    "Un doigt déplace la carte. Écartez deux doigts pour approcher, glissez-les ensemble pour tourner.",
  ],
  [
    "Glissez pour déplacer la carte, clic droit pour la tourner, molette pour approcher. Un double clic fait entrer dans un bâtiment. Espace met en pause.",
    "Un doigt déplace la carte, deux doigts l'approchent et la tournent. Touchez un bâtiment ou une personne pour en savoir plus.",
  ],
  [
    "Choisissez Médecine en bas de l'écran, puis un terrain tout près.",
    "Touchez Bâtir, puis Médecine. Touchez ensuite un terrain tout près, et confirmez.",
  ],
  ["Touches 1, 2 et 3 pour la vitesse, espace pour la pause.", "Les flèches, en haut, règlent la vitesse."],
  ["Ouvrez l'écran Flux. Il montre", "Touchez Écrans, puis Flux. Cet écran montre"],
  ["Cliquez sur un service du schéma", "Touchez un service de la liste"],
  ["ou accélérez avec la touche 3", "ou accélérez avec la triple flèche"],
  ["Tracez en gardant le bouton appuyé.", "Tracez avec un doigt. Deux doigts déplacent la carte."],
  ["Les sigles soulignés s'expliquent quand la souris passe dessus.", "Touchez un sigle soulignée pour l'expliquer."],
  [
    "Souris ou flèches pour tourner. Barre d'espace pour la sirène.",
    "Glissez le doigt à gauche ou à droite pour tourner.",
  ],
  ["Visez à la souris.", "Visez du doigt."],
  ["Barre d'espace ou clic.", "Touchez l'écran en rythme."],
  ["Touches 1, 2, 3, ou un clic sur la porte.", "Touchez la bonne porte."],
  ["Flèches ou clics.", "Touchez du côté où vous voulez aller."],
  ["<em>touche T</em>", ""],
  ["<em>touche Suppr</em>", ""],
  ["Un clic sur", "Un appui sur"],
  ["d'un clic", "d'un appui"],
  ["cliquez d'abord sur un", "touchez d'abord un"],
  ["Cliquez sur ", "Touchez "],
  ["cliquez sur ", "touchez "],
  ["cliquer sur ", "toucher "],
  ["Cliquez", "Touchez"],
  ["cliquez", "touchez"],
  ["cliquer", "toucher"],
  ["Tout reste dans le navigateur de cet ordinateur", "Tout reste dans ce téléphone"],
  ["cet ordinateur", "ce téléphone"],
].map((m) => [m[0], m[1].replace("soulignée", "souligné")]);
export const mots = (s) => {
  if (TEL && s) for (const [a, b] of MOTS) if (s.includes(a)) s = s.split(a).join(b);
  return s;
};

/* ---------- les écrans de détail : un panneau par ligne, déplié à la demande ; un tableau large devient une suite de fiches */
const ouverts = new Set(),
  vus = new Set();
const cle = (id, t) =>
  id +
  ":" +
  t
    .replace(/[ :,].*?\d.*$/, "")
    .replace(/[\d\s]+/g, " ")
    .trim();
export function habille(t, d, ecr) {
  if (!TEL) return;
  for (const T of t.querySelectorAll("table")) {
    const H = [...T.querySelectorAll("thead th")];
    if (H.length < 4 || T.classList.contains("tp")) continue;
    T.classList.add("pile");
    T.querySelectorAll("tbody tr").forEach((r) =>
      [...r.children].forEach((c, i) => {
        if (i && H[i]?.textContent) c.dataset.l = H[i].textContent;
        if (!c.textContent.trim() && !c.children.length) c.classList.add("vide");
      }),
    );
  }
  if (d.id != "ecran" || !ecr) return;
  /* un schéma large garde des mots lisibles : il se parcourt du doigt, de côté */
  for (const v of t.querySelectorAll("svg[viewBox]"))
    if (+v.getAttribute("viewBox").split(" ")[2] >= 600 && !v.closest("button")) {
      const c = document.createElement("div");
      c.className = "large";
      v.replaceWith(c);
      c.append(v);
    }
  const L = [...t.querySelectorAll("section.pan")].filter(
    (p) =>
      p.querySelector(":scope>h2,:scope>h3") &&
      !p.classList.contains("bal") &&
      !p.parentElement?.closest("section.pan"),
  );
  L.forEach((p, i) => {
    const h = p.querySelector(":scope>h2,:scope>h3"),
      k = cle(ecr, h.textContent);
    if (!vus.has(k)) {
      vus.add(k);
      if (!i && !t.querySelector(".bal")) ouverts.add(k);
    }
    p.dataset.pli = k;
    h.classList.add("plh");
    p.classList.toggle("plie", !ouverts.has(k));
  });
}
if (TEL)
  document.addEventListener("click", (e) => {
    const h = e.target.closest?.(".plh"),
      p = h?.parentElement;
    if (!p?.dataset.pli) return;
    const k = p.dataset.pli;
    if (ouverts.has(k)) ouverts.delete(k);
    else ouverts.add(k);
    p.classList.toggle("plie", !ouverts.has(k));
  });

/* ---------- la barre du pouce : quatre entrées, ou la pose d'un bâtiment.
   o.etat() rend ce que l'écran montre ; o.geste(k) exécute */
const I = {
  batir: '<path d="M3 21V9l9-6 9 6v12h-6v-7H9v7z"/>',
  carte: '<path d="M2 5l6-2 8 3 6-2v15l-6 2-8-3-6 2zM8 5v11l8 3V8z" fill-rule="evenodd"/>',
  ecrans: '<path d="M3 13h4v8H3zM10 3h4v18h-4zM17 9h4v12h-4z"/>',
  alertes: '<path d="M12 2l11 19H1zM11 9v6h2V9zm0 7.500v2h2v-2z" fill-rule="evenodd"/>',
  menu: '<path d="M3 5h18v3H3zM3 11h18v3H3zM3 17h18v3H3z"/>',
};
const ic = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
export function pouce(o) {
  if (!TEL) return { image() {}, ferme() {}, onglet: () => "" };
  const B = document.body,
    d = document.createElement("nav"),
    f = document.createElement("div");
  let tab = "";
  B.classList.add("tel");
  d.id = "pouce";
  d.setAttribute("aria-label", "Commandes");
  f.id = "feuille";
  const $ = (i) => document.getElementById(i);
  B.append(f, d);
  f.append($("rang"), $("onglets"), $("conf"));
  const met = (v) => {
    tab = v;
    for (const k of ["batir", "ecrans", "alertes", "menu"]) B.classList.toggle("m-" + k, tab == k);
    o.onglet(tab);
    image();
  };
  let der = "";
  function image() {
    const x = o.etat();
    if (tab == "menu" && !x.plus) {
      tab = "";
      B.classList.remove("m-menu");
    }
    let s;
    if (x.outil)
      s = `<div class="ps"><b>${x.nom}</b><span>${x.info}</span></div><button data-th="aide" aria-label="Détails" aria-pressed="${x.aide}">?</button><button data-th="non" aria-label="${x.peint ? "Terminer" : "Annuler"}">${x.peint ? "Terminer" : "✕"}</button>${x.peint ? "" : `<button data-th="oui" class="oui" ${x.ok ? "" : "disabled"}>Placer ici</button>`}`;
    else {
      const tu = (t) => (t ? " tu" : ""),
        loin = x.ecr || x.dedans;
      s = [
        [
          loin ? "carte" : "batir",
          loin ? "Carte" : "Bâtir",
          0,
          !loin && tab != "batir" && !!document.querySelector("#bas .tu"),
        ],
        ["ecrans", "Écrans", x.neuf ? "•" : 0, tab != "ecrans" && !!document.querySelector("#onglets .tu")],
        ["alertes", "Alertes", x.n],
        ["menu", "Menu", 0],
      ]
        .map(
          ([k, t, n, g]) =>
            `<button data-th="${k}" class="${tu(g)}" aria-pressed="${tab == k || (k == "ecrans" && !!x.ecr && !tab)}">${ic(k)}<span>${t}</span>${n ? `<i>${n}</i>` : ""}</button>`,
        )
        .join("");
    }
    if (s != der) {
      der = s;
      d.innerHTML = s;
    }
    d.hidden = !!x.cache;
  }
  d.addEventListener("click", (e) => {
    const k = e.target.closest("button")?.dataset.th;
    if (!k) return;
    if (["oui", "non", "aide", "carte"].includes(k)) {
      if (k == "carte") met("");
      o.geste(k);
      return image();
    }
    met(tab == k ? "" : k);
  });
  document.addEventListener("click", (e) => {
    if (
      tab &&
      tab != "menu" &&
      e.target.closest("#feuille button:not([data-cf]),#alertes button,#bas button:not([data-gr]):not([data-i])")
    )
      setTimeout(() => met(""), 0);
    else if (tab == "menu" && e.target.closest("#vues button:not([data-rap]):not([data-vs]):not([data-son])"))
      setTimeout(() => met(""), 0);
  });
  $("toile").addEventListener("pointerdown", () => {
    if (tab) met("");
  });
  return {
    image,
    ferme: () => {
      if (tab) met("");
    },
    onglet: () => tab,
  };
}
/* le téléphone peut refuser de garder la partie : mieux vaut le dire que de la perdre */
export const garde = () => {
  try {
    localStorage.setItem("hopital-essai", "1");
    const v = localStorage.getItem("hopital-essai") == "1";
    localStorage.removeItem("hopital-essai");
    return v;
  } catch {
    return false;
  }
};
/* la page à poser sur l'écran d'accueil (outils/iphone.mjs), encore ouverte dans Safari */
export const aPoser = () =>
  !!document.querySelector('link[rel="manifest"]') &&
  !navigator.standalone &&
  !matchMedia("(display-mode: standalone)").matches;
