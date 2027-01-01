// Traverse les grands moments du jeu dans Chromium : cartes, panne, certification, départ. Rend les erreurs de page
const { ouvre } = require("./outil.cjs");
(async () => {
  const o = await ouvre();
  const { g } = o;
  g.setDefaultTimeout(4000);
  const S = (n) => g.screenshot({ path: (process.env.CAPTURES || require("os").tmpdir()) + "/" + n + ".png" });
  const run = async (f, x) => {
    try {
      return await g.evaluate(f, x);
    } catch (e) {
      console.log("ERR", e.message.slice(0, 400));
    }
  };
  await g.click("[data-s=debut]");
  await run(() => {
    window.av = (j) => {
      const J = __jeu,
        E = J.E;
      while (E.t < j) {
        J.M.avance(E, 0.05);
        J.V.vie(E);
        J.M.etape(E);
        if (E.nuit?.q) J.V.decideNuit(E, 1) ?? J.V.decideNuit(E, 2);
        if (E.derniere && !E.lc) {
          E.lc = 1;
          J.V.retiens(E, 0);
        }
        if (E.t < j - 0.1) E.ev = [];
      }
    };
    const J = __jeu,
      E = J.E,
      M = J.M;
    E.argent = 60000;
    E.etape = 7;
    for (const [k, x, z] of [
      ["med", 9, 16],
      ["ima", 16, 13],
      ["lab", 13, 13],
      ["smr", 9, 12],
      ["ger", 13, 9],
      ["bloc", 16, 9],
      ["chir", 8, 8],
      ["hdj", 6, 16],
    ])
      M.construit(E, k, x, z);
    E.argent = 40000;
    av(364 + 252);
    J.nouvelles();
    J.tout();
  });
  await g.waitForTimeout(900);
  await S("w1");
  await run(() => {
    const J = __jeu,
      E = J.E;
    J.fiche(null);
    J.V.pose(E, "cyber");
    J.nouvelles();
  });
  await g.waitForTimeout(500);
  await S("w2");
  await g.click('[data-r="0"]');
  await g.waitForTimeout(1500);
  await S("w3");
  await run(() => {
    const J = __jeu,
      E = J.E;
    J.fiche(null);
    av(1456 + 109);
    E.noir = 0;
    E.cartes = [];
    J.V.visite(E);
    J.nouvelles();
  });
  await g.waitForTimeout(900);
  await S("w4");
  for (let i = 0; i < 9; i++) {
    const b = await g.$("[data-vi]");
    if (!b) break;
    await b.click();
    await g.waitForTimeout(500);
    if (i == 1) await S("w5");
  }
  await S("w6");
  await run(() => {
    const J = __jeu,
      E = J.E;
    J.ferme();
    av(1820.03);
    J.nouvelles();
  });
  await g.waitForTimeout(500);
  await S("w7");
  await g.click('[data-s="partir"]').catch(() => console.log("pas partir"));
  for (let i = 0; i < 30 && !(await run(() => __jeu.E.termine)); i++) await g.waitForTimeout(500);
  await g.waitForTimeout(300);
  await S("w8");
  console.log(o.er);
  await o.fin();
})();
