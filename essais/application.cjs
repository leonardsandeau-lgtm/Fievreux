/* L'application fabriquée, sur ce système : ouverture hors connexion, mise à jour, partie conservée, retour arrière.
   Usage : node essais/application.cjs "chemin de l'exécutable" [dossier de l'application, si l'exécutable est electron]   (demande playwright) */
const { _electron } = require("playwright"),
  fs = require("fs"),
  os = require("os"),
  path = require("path"),
  http = require("http"),
  cr = require("crypto");
const D = fs.mkdtempSync(path.join(os.tmpdir(), "maj-")),
  U = path.join(D, "donnees"),
  jeu = fs.readFileSync(path.join(__dirname, "../docs/index.html"), "utf8"),
  { n } = JSON.parse(fs.readFileSync(path.join(__dirname, "../docs/version.json"), "utf8"));
let pub = {};
const S = http.createServer((q, r) => {
  const f = pub[q.url.split("?")[0]];
  r.statusCode = f ? 200 : 404;
  r.end(f);
});
const publie = (v, h) =>
    (pub = {
      "/index.html": h,
      "/version.json": JSON.stringify({ n: v, cle: cr.createHash("sha256").update(h).digest("hex") }),
    }),
  numero = (v) => jeu.replace(`name="version" content="${n}"`, `name="version" content="${v}"`);
const vrai = (x, t) => {
  console.log(x ? "oui" : "NON", t);
  if (!x) process.exitCode = 1;
};
(async () => {
  await new Promise((r) => S.listen(0, "127.0.0.1", r));
  const env = { ...process.env, PLAN_MAJ: `http://127.0.0.1:${S.address().port}/` };
  const ouvre = async () => {
    const t = Date.now(),
      a = await _electron.launch({
        executablePath: process.argv[2],
        args: [
          ...process.argv.slice(3),
          `--user-data-dir=${U}`,
          ...(process.platform == "darwin"
            ? ["--ignore-gpu-blocklist"]
            : ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"]),
          ...(process.platform == "linux" ? ["--no-sandbox"] : []),
        ],
        env,
        timeout: 60000,
      });
    a.process().stderr.on("data", (d) => console.log("moteur :", String(d).slice(0, 300)));
    const p = await a.firstWindow();
    p.on("pageerror", (e) => vrai(0, "erreur : " + e.message));
    p.on("console", (m) => m.type() == "error" && console.log("console :", m.text().slice(0, 300)));
    await p.waitForSelector("#temps button", { state: "attached", timeout: 60000 }).catch(async (e) => {
      console.log(
        "Bloquée à",
        p.url(),
        await p.evaluate(() => document.body?.innerText.slice(0, 600)).catch((x) => x.message),
      );
      throw e;
    });
    await p.waitForTimeout(2000);
    console.log(Math.round((Date.now() - t) / 1000) + " s");
    return [a, p];
  };
  const v = (p) => p.evaluate(() => +document.querySelector("meta[name=version]").content),
    reprise = (p) => p.evaluate(() => !!document.querySelector("#scene [data-s=x]"));
  let [a, p] = await ouvre();
  vrai((await v(p)) == n, "ouverte sans mise à jour disponible");
  console.log(await p.evaluate(() => window.__WIFI.adr));
  await p.click("[data-s=debut][data-sans]");
  await p.waitForTimeout(1000);
  await p.click('[data-v="3"]');
  await p.waitForTimeout(5000);
  await a.close();
  publie(n + 1, numero(n + 1));
  [a, p] = await ouvre();
  vrai((await v(p)) == n + 1, "mise à jour installée");
  vrai(await reprise(p), "partie conservée");
  await a.close();
  publie(n + 2, '<!DOCTYPE html><html><head><meta name="version" content="0"></head><body></body></html>');
  [a, p] = await ouvre();
  vrai((await v(p)) == n + 1, "version cassée écartée");
  vrai(await reprise(p), "partie toujours là");
  await a.close();
  process.exit();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
