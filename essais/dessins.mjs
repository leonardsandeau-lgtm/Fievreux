/* Tous les bâtiments dessinés à la demande, dans toutes leurs variantes, sans écran : aucun ne doit lever d'erreur ni donner une forme vide ou invalide. */
const cv = () => ({
  width: 1,
  height: 1,
  style: {},
  getContext: () =>
    new Proxy(
      {},
      {
        get: (t, k) =>
          k == "measureText"
            ? () => ({ width: 10 })
            : k == "createLinearGradient" || k == "createRadialGradient"
              ? () => ({ addColorStop() {} })
              : () => {},
        set: () => true,
      },
    ),
});
globalThis.document = {
  createElement: cv,
  createElementNS: cv,
  querySelector: () => null,
  getElementById: () => null,
  addEventListener() {},
};
globalThis.window = globalThis;
globalThis.matchMedia = () => ({ matches: false });
globalThis.addEventListener = () => {};
await import("../js/vie.js");
const T = await import("../js/trois.js"),
  PR = await import("../js/projets.js"),
  GE = await import("../js/gens.js"),
  _VO = await import("../js/voies.js"),
  LT = await import("../js/lotis.js"),
  { Lot, grue } = await import("../js/formes.js"),
  VE = await import("../js/vert.js"),
  _CI = await import("../js/citoyens.js"),
  _CT = await import("../js/cite.js");
let n = 0,
  ko = 0;
const essaie = (nom, f) => {
  n++;
  try {
    const g = new T.Group();
    f(g);
    let v = 0,
      bad = 0;
    g.traverse((o) => {
      const A = o.geometry?.attributes?.position;
      if (!A) return;
      v += A.count;
      for (let i = 0; i < A.array.length; i++)
        if (!Number.isFinite(A.array[i])) {
          bad = 1;
          break;
        }
    });
    if (!v || bad) {
      ko++;
      console.log("KO", nom, v ? "valeurs invalides" : "vide");
    }
    return v;
  } catch (e) {
    ko++;
    console.log("KO", nom, e.message);
  }
};
const noms = Object.keys(GE.DOSSIERS).filter((k) => GE.DOSSIERS[k].par);
for (const k of noms)
  for (let g = 0; g < 4; g++)
    for (const m of [0, 5])
      for (const e of [9, 0.05, 0.35, 0.65, 0.9])
        essaie(`${k} taille ${g} mois ${m} avancement ${e}`, (P) => {
          const M = PR.projet(
            P,
            { k, id: 3, ok: e > 1 ? 1 : 0, cc: 1, x: 4, z: 4 },
            GE.DOSSIERS[k].par.c,
            { g, m, e: Math.min(1, e), x0: 0, x1: 10, z: 0, pt: [5] },
            grue,
          );
          PR.anime(M, 3, 0);
        });
let L = 0;
for (const a of ["prom", "ville", "clin"])
  for (const ct of ["libre", "charte", "bail"])
    for (let g = 0; g < 4; g++)
      for (const t of [3, 4, 5])
        for (const et of [0, 1, 2])
          for (const h of [0, 1])
            for (const id of [1, 2]) {
              const v = essaie(`terrain ${a} ${ct} ${g} ${t} étape ${et}`, (P) => {
                const q = new Lot();
                LT.dessine(q, { id, x: 3, z: id, a, ct, g, n: t, ok: et > 0 ? 1 : 0, b: et > 1 ? 1 : 0 }, t * 2.2, h);
                q.fin(P);
              });
              L = Math.max(L, v);
            }
for (const k of VE.GENRES) essaie("écologie " + k, (P) => VE.vert(P).essai(k));
console.log(`${n} dessins, ${ko} en échec, le plus lourd des terrains : ${(L / 3) | 0} triangles`);
process.exit(ko ? 1 : 0);
