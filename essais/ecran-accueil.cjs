// La page à poser sur l'écran d'accueil : jeu hors connexion, mise à jour à l'ouverture, partie copiée puis collée. Usage : node essais/ecran-accueil.cjs
const http = require("http"),
  fs = require("fs"),
  path = require("path"),
  { chromium, devices } = require("playwright");
const D = path.join(__dirname, "..", "docs");
let coupe = 0,
  ver = "";
const TY = { html: "text/html", js: "text/javascript", png: "image/png", webmanifest: "application/manifest+json" };
const s = http.createServer((q, r) => {
  if (coupe) return q.socket.destroy();
  let f = q.url.split("?")[0].slice(1);
  if (f.endsWith("/")) f += "index.html";
  try {
    let b = fs.readFileSync(path.join(D, f));
    if (ver && f.endsWith("index.html")) b = b.toString().replace("<title>", "<title>" + ver);
    r.writeHead(200, { "content-type": TY[f.split(".").pop()] || "text/plain" });
    r.end(b);
  } catch {
    r.writeHead(404);
    r.end();
  }
});
s.listen(0, async () => {
  const n = await chromium.launch({
      args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
    }),
    A = `http://localhost:${s.address().port}/iphone/`,
    x = await n.newContext({ ...devices["iPhone 13"], permissions: ["clipboard-read", "clipboard-write"] }),
    er = [];
  let ko = 0;
  const dit = (t, v) => {
    if (!v) ko = 1;
    console.log(v ? "oui" : "NON", t);
  };
  const page = async () => {
    const g = await x.newPage();
    g.on("pageerror", (e) => er.push(e.message));
    await g.goto(A);
    await g.waitForTimeout(2000);
    return g;
  };
  let g = await page();
  dit("consigne pour l'icône affichée dans le navigateur", /Sur l'écran d'accueil/.test(await g.textContent("#scene")));
  await g.evaluate(() => navigator.serviceWorker.ready);
  await g.tap("[data-s=debut]");
  await g.evaluate(() => {
    const E = __jeu.E;
    while (E.t < 30) {
      __jeu.M.avance(E, 0.05);
      E.ev = [];
    }
    E.vit = 0;
  });
  await g.waitForTimeout(300);
  await g.tap("[data-th=menu]");
  await g.tap("[data-parties]");
  await g.tap("[data-copie]");
  await g.waitForTimeout(300);
  const t = await g.evaluate(() => navigator.clipboard.readText());
  dit(`partie copiée (${Math.round(t.length / 1024)} Ko)`, t.length > 1000);
  const j = await g.evaluate(() => __jeu.E.t);
  await g.evaluate(() => localStorage.clear());
  await g.tap("[data-colle]");
  await g.waitForTimeout(500);
  dit("partie collée, même jour", Math.abs((await g.evaluate(() => __jeu.E.t)) - j) < 0.01);
  await g.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", { value: { readText: () => Promise.reject() } });
  });
  await g.tap("[data-th=menu]");
  await g.tap("[data-parties]");
  await g.tap("[data-colle]");
  await g.waitForSelector("#colle");
  await g.fill("#colle", "n'importe quoi");
  await g.waitForTimeout(200);
  dit("texte étranger refusé", /pas une partie/.test(await g.textContent("#dit")));
  await g.fill("#colle", t);
  await g.waitForTimeout(400);
  dit("collage à la main", Math.abs((await g.evaluate(() => __jeu.E.t)) - j) < 0.01);
  await g.close();
  ver = "Neuf ";
  g = await page();
  dit("nouvelle version dès l'ouverture", (await g.title()).startsWith("Neuf"));
  await g.close();
  coupe = 1;
  g = await page();
  dit("même version sans connexion", (await g.title()).startsWith("Neuf"));
  dit("partie retrouvée", /Reprendre/.test(await g.textContent("#scene")));
  dit("aucune erreur", !er.length);
  if (er.length) console.log(er);
  await g.screenshot({ path: "/tmp/accueil.png", scale: "css" });
  await n.close();
  s.close();
  process.exitCode = ko;
});
