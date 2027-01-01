// Ouvre le jeu dans Chromium. PW : chemin de playwright s'il n'est pas global
const http = require("http"),
  fs = require("fs"),
  path = require("path"),
  { chromium } = require(process.env.PW || "playwright");
const R = path.join(__dirname, "..");
const TY = { html: "text/html", js: "text/javascript", css: "text/css", woff2: "font/woff2" };
exports.ouvre = async ({ W = 1440, H = 900 } = {}) => {
  const srv = http.createServer((q, r) => {
    let f = q.url.split("?")[0].slice(1) || "index.html";
    try {
      const b = fs.readFileSync(path.join(R, f));
      r.writeHead(200, { "content-type": TY[f.split(".").pop()] || "text/plain" });
      r.end(b);
    } catch {
      r.writeHead(404);
      r.end();
    }
  });
  await new Promise((r) => srv.listen(0, r));
  const nav = await chromium.launch(),
    g = await nav.newPage({ viewport: { width: W, height: H } }),
    er = [];
  g.on("pageerror", (e) => er.push(String(e.stack).slice(0, 400)));
  g.on("console", (m) => m.type() == "error" && er.push(m.text().slice(0, 300)));
  await g.goto(`http://127.0.0.1:${srv.address().port}/`);
  await g.waitForTimeout(1200);
  return {
    g,
    er,
    J: (f) => g.evaluate(f),
    fin: async () => {
      await nav.close();
      srv.close();
    },
  };
};
