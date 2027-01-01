// Appuie au hasard sur tous les boutons pendant cinq ans de jeu, et rend les erreurs de page
const { ouvre } = require("./outil.cjs");
(async () => {
  const o = await ouvre({ W: 1300, H: 800 }),
    g = +process.argv[2] || 1;
  await o.g.click("[data-s=debut]");
  const r = await o.g.evaluate(async (g) => {
    const J = __jeu,
      A = () => {
        g = (g * 16807) % 2147483647;
        return g / 2147483647;
      };
    let n = 0,
      err = [];
    const T0 = performance.now(),
      vus = {};
    while (performance.now() - T0 < 42000 && !J.E.termine) {
      const E = J.E;
      try {
        for (let q = 0; q < 50 && !E.nuit?.q && document.querySelector("#scene").hidden; q++) {
          J.M.avance(E, E.nuit?.t0 ? 0.01 : 0.05);
          J.V.vie(E);
          if (E.ev.some((e) => ["annee", "nuit", "matin", "visite", "garde"].includes(e[0]))) break;
        }
        J.nouvelles();
        if (E.fini) {
          err.push("fin caisse an " + J.M.annee(E));
          break;
        }
        if (A() < 0.12) {
          const P = [...J.M.permis(E)],
            k = P[(A() * P.length) | 0],
            x = (E.ile.x0 + A() * 12) | 0,
            z = (E.ile.z0 + A() * 12) | 0;
          if (E.argent > 3000) J.M.construit(E, k, x, z);
        }
        const S = document.querySelector("#scene"),
          L = [...(S.hidden ? document : S).querySelectorAll("button:not([disabled])")].filter(
            (b) =>
              b.offsetParent &&
              !["libre"].includes(b.dataset.s) &&
              !(b.dataset.s == "neuf" && !E.fini) &&
              !b.dataset.v &&
              b.dataset.a != "dem",
          );
        const b = L[(A() * L.length) | 0];
        if (b) {
          vus[Object.keys(b.dataset)[0]] = 1;
          b.click();
          n++;
        }
        for (const b of E.bats) {
          const v = E.pats.filter((p) => (p.b == b.id && p.et != "file") || (p.base == b.id && p.b != b.id)).length;
          if (v != b.occ + (b.ass || 0) || b.res < 0) {
            err.push(`${b.k} occ ${b.occ} vrai ${v} res ${b.res} j${E.t | 0}`);
            b.occ = v;
          }
        }
        if (!isFinite(E.argent)) throw Error("caisse");
      } catch (e) {
        err.push(String(e.stack).slice(0, 240));
        if (err.length > 5) break;
      }
      if (n % 12 == 0) await new Promise((r) => setTimeout(r, 0));
    }
    const s = J.M.range(J.E);
    J.M.avance(J.M.rouvre(s), 0.05);
    return { n, an: J.M.annee(J.E), err: err.slice(0, 8), vus: Object.keys(vus).join(), octets: s.length };
  }, g);
  console.log(JSON.stringify(r, null, 1), o.er);
  await o.fin();
})();
