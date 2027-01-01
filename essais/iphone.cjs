// Essaie le jeu dans Safari, sur le simulateur d'iPhone d'un Mac (Xcode). Usage : node essais/iphone.cjs "iPhone 16"
// Une page de contrôle joue seule et renvoie ce qu'elle constate ; l'application est mise en arrière-plan puis reprise.
const http = require("http"),
  fs = require("fs"),
  path = require("path"),
  { execFileSync } = require("child_process");
const R = path.join(__dirname, ".."),
  nom = process.argv[2] || "iPhone 16",
  L = [];
const TY = { html: "text/html", js: "text/javascript", css: "text/css", woff2: "font/woff2" },
  W = (ms) => new Promise((r) => setTimeout(r, ms)),
  sim = (...a) => execFileSync("xcrun", ["simctl", ...a], { encoding: "utf8" });
const ESSAI = `<script>(()=>{const dis=(k,v)=>fetch("/dit",{method:"POST",body:JSON.stringify([k,v])}),er=[];addEventListener("error",e=>er.push(String(e.error&&e.error.stack||e.message).slice(0,300)));document.addEventListener("visibilitychange",()=>dis(document.hidden?"cache":"visible",{jour:window.__jeu?.E.t,heure:new Date().toISOString()}));
const W=ms=>new Promise(r=>setTimeout(r,ms)),q=s=>document.querySelector(s);addEventListener("load",async()=>{await W(2500);const J=window.__jeu;if(!J)return dis("echec",er);
const suite=q("[data-s=x]");dis("ouverture",{ua:navigator.userAgent,taille:[innerWidth,innerHeight,devicePixelRatio],tel:document.body.className,barre:q("#pouce")&&q("#pouce").getBoundingClientRect().toJSON(),toile:[q("#toile").width,q("#toile").height],bord:document.documentElement.scrollWidth,partie:!!suite,jour:J.E.t,er});
if(suite){suite.click();await W(4000);return dis("reprise",{jour:J.E.t,ips:J.w().ips(),er})}
q("[data-s=debut]").click();J.E.pem=-1;await W(600);q("[data-th=batir]").click();await W(200);q("[data-o=med]").click();await W(600);q("[data-th=oui]").click();await W(300);q('[data-v="3"]').click();
for(let i=0;i<4;i++){await W(5000);const b=q("#fiche [data-r]")||q("#fiche [data-x]");if(b)b.click();dis("jeu",{jour:+J.E.t.toFixed(1),ips:J.w().ips(),services:J.E.bats.map(b=>b.k),garde:!!localStorage.length,er})}
q("[data-th=ecrans]").click();await W(300);q("#onglets [data-ec=flux]").click();await W(700);dis("flux",{large:q("#ecran").scrollWidth,vu:q("#ecran").clientWidth,services:document.querySelectorAll(".tls").length});q("[data-th=carte]").click();await W(300);dis("pret",{jour:J.E.t})})})()</script>`;
(async () => {
  const s = http
    .createServer((r, o) => {
      if (r.url == "/dit") {
        let b = "";
        r.on("data", (d) => (b += d)).on("end", () => {
          const x = JSON.parse(b);
          L.push(x);
          console.log(
            "::notice title=" + x[0] + "::" + JSON.stringify(x[1]).replace(/%/g, "%25").replace(/\n/g, "%0A"),
          );
          o.end();
        });
        return;
      }
      const f = r.url.split("?")[0].slice(1) || "index.html";
      try {
        let b = fs.readFileSync(path.join(R, f));
        if (f == "index.html") b = b.toString().replace("</body>", () => ESSAI + "</body>");
        o.writeHead(200, { "content-type": TY[f.split(".").pop()] || "text/plain" });
        o.end(b);
      } catch {
        o.writeHead(404);
        o.end();
      }
    })
    .listen(8330);
  const att = async (k, ms) => {
    const f = Date.now() + ms;
    while (Date.now() < f) {
      if (L.some((x) => x[0] == k)) return 1;
      await W(500);
    }
    throw Error("Rien reçu : " + k);
  };
  try {
    try {
      sim("boot", nom);
    } catch (e) {
      console.log(String(e.message).slice(0, 200));
    }
    sim("bootstatus", nom, "-b");
    await W(5000);
    sim("openurl", nom, "http://localhost:8330/");
    await att("pret", 150000);
    /* arrière-plan, puis retour */ sim("launch", nom, "com.apple.Preferences");
    await W(8000);
    sim("launch", nom, "com.apple.mobilesafari");
    await W(4000);
    /* fermeture complète, puis réouverture */ sim("terminate", nom, "com.apple.mobilesafari");
    await W(2000);
    sim("openurl", nom, "http://localhost:8330/?suite");
    await att("reprise", 90000);
    const jour = (k) => L.filter((x) => x[0] == k).pop()?.[1].jour,
      c = L.find((x) => x[0] == "cache"),
      v = L.slice(L.indexOf(c)).find((x) => x[0] == "visible");
    if (!c || !v || v[1].jour - c[1].jour > 0.5)
      throw Error("Le temps a passé en arrière-plan : " + JSON.stringify([c, v]));
    if (jour("reprise") < v[1].jour) throw Error("Partie perdue à la fermeture");
    console.log("oui");
  } catch (e) {
    console.log("::error::" + String(e.message).slice(0, 500));
    process.exitCode = 1;
  }
  s.close();
  process.exit();
})();
