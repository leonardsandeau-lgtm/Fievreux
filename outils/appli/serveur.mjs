/* Le jeu servi à la fenêtre et, à deux, à l'autre ordinateur du même Wi-Fi. Mêmes règles que outils/lanceur.pl, sans Perl : marche aussi sous Windows.
   Tant que personne ne joue à deux, il n'écoute que cet ordinateur ; le réseau s'ouvre quand le salon à deux s'ouvre. */
import http from "node:http";
import net from "node:net";
import os from "node:os";
import dgram from "node:dgram";
import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
let jeu = "",
  version = "",
  port = 0,
  maison = null,
  ouvrant = 0;
const jeton = randomBytes(16).toString("hex"),
  B = {},
  ESSAI = process.env.PLAN_ESSAI || ""; // essai sur un seul ordinateur : une adresse à lui, vue comme celle de l'invité
const nom = (() => {
  if (process.platform != "darwin") return "";
  try {
    return execFileSync("/usr/sbin/scutil", ["--get", "LocalHostName"], { encoding: "utf8" }).replace(
      /[^A-Za-z0-9-]/g,
      "",
    );
  } catch {
    return "";
  }
})();
/* l'adresse sur le Wi-Fi : aucun message n'est envoyé, on demande seulement quel chemin serait pris */
const ip = () =>
  ESSAI
    ? Promise.resolve(ESSAI)
    : new Promise((r) => {
        const u = dgram.createSocket("udp4"),
          fin = (a) => {
            try {
              u.close();
            } catch {}
            r(a);
          };
        u.once("error", () => fin(""));
        try {
          u.connect(9, "192.0.2.1", () => {
            let a = "";
            try {
              a = u.address().address;
            } catch {}
            fin(a == "0.0.0.0" ? "" : a);
          });
        } catch {
          fin("");
        }
      });
const STYLE =
  '<meta charset="utf-8"><meta name="viewport" content="width=device-width"><style>body{margin:0;min-height:100vh;background:#152a63;color:#fff;font:20px/1.5 "Avenir Next",Avenir,"Segoe UI",sans-serif;display:grid;place-content:center;padding:40px;box-sizing:border-box}main{max-width:620px}h1{font-size:56px;line-height:1;margin:0 0 24px}</style>';
const page = (t, p) =>
  `<!DOCTYPE html><html lang="fr"><title>Plan blanc</title>${STYLE}<main><h1>${t}</h1><p>${p}</p></main></html>`;
const PRIVE = /^(127|10|192\.168|169\.254|172\.(1[6-9]|2\d|3[01]))\./;
/* à trois (l'hôte écrit "tri":1), les invités ont deux places, i et j ; l'hôte lit les deux boîtes, chaque invité ne lit que la sienne et celle de l'hôte */
function boite(R, sid, lui, corps) {
  const T = Date.now() / 1000,
    vif = (b) => b && T - b.t < 75;
  if (R == "i" && vif(B.h) && /"tri":1[,}]/.test(B.h.m)) {
    const a = B.i,
      c = B.j;
    R =
      c && (c.sid == sid || c.vieux.has(sid))
        ? "j"
        : a && (a.sid == sid || a.vieux.has(sid) || a.ip == lui)
          ? "i"
          : c?.ip == lui
            ? "j"
            : !a || T - a.t >= 20
              ? "i"
              : "j";
  } else if (R == "i" && B.j && !B.i && B.j.sid == sid) {
    B.i = B.j;
    delete B.j;
  }
  let b = B[R];
  /* le dernier onglet ouvert l'emporte ; un troisième ordinateur attend que l'invité soit parti */
  if (b && b.sid != sid && (b.vieux.has(sid) || (b.ip != lui && T - b.t < 20))) return '{"r":"occupe","m":null}';
  if (!b || b.sid != sid) b = B[R] = { sid, ip: lui, vieux: new Set(b && b.ip == lui ? [...b.vieux, b.sid] : []) };
  b.t = T;
  b.m = corps;
  const a = B[R == "h" ? "i" : "h"];
  return `{"r":"ok","m":${vif(a) ? a.m : "null"}${R == "h" ? `,"L":[${vif(B.i) ? B.i.m : "null"},${vif(B.j) ? B.j.m : "null"}]` : ""}}`;
}
async function traite(q, r) {
  const rend = (code, type, corps = "", plus = {}) => {
    r.writeHead(code, {
      "Content-Type": type,
      "Content-Length": Buffer.byteLength(corps),
      "Cache-Control": "no-store",
      Connection: "close",
      "X-Content-Type-Options": "nosniff",
      ...plus,
    });
    r.end(q.method == "HEAD" ? "" : corps);
  };
  const v4 = (a) => (a || "").replace(/^::ffff:/, ""),
    lui0 = v4(q.socket.remoteAddress),
    ici = v4(q.socket.localAddress),
    hote = (q.headers.host || "").toLowerCase().replace(/:\d+$/, ""),
    lui =
      ESSAI && hote != "localhost"
        ? "10.0.0." + (hote.length + [...hote].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 200, 7))
        : lui0,
    R = (ESSAI ? hote == "localhost" : lui == ici || lui.startsWith("127.")) ? "h" : "i",
    ch = q.url.split("?")[0];
  /* seulement le réseau de la maison, et seulement sous nos propres noms */
  if (
    !PRIVE.test(lui) ||
    (!ESSAI && !["localhost", "127.0.0.1", ici, nom && nom.toLowerCase() + ".local"].includes(hote))
  )
    return rend(403, "text/plain");
  if (ch == "/version") return rend(200, "text/plain", "plan-blanc " + version);
  if (q.method == "POST") {
    if (q.headers["x-plan"] != "1") return rend(403, "text/plain");
    if (ch == "/ouvre" && R == "h") {
      await ouvre();
      return rend(204, "text/plain");
    }
    if (ch != "/w") return rend(404, "text/plain");
    let c = "";
    q.setEncoding("utf8");
    for await (const x of q) {
      c += x;
      if (c.length > 60000) return q.destroy();
    }
    const sid = /^[a-z0-9]{1,12}$/.exec(q.headers["x-sid"] || "")?.[0];
    if (!sid || !/^\{[^]*\}$/.test(c)) return rend(400, "text/plain");
    try {
      JSON.parse(c);
    } catch {
      return rend(400, "text/plain");
    }
    if (R == "h") await ouvre();
    return rend(200, "application/json", boite(R, sid, lui, c));
  }
  if (q.method != "GET" && q.method != "HEAD") return rend(405, "text/plain");
  if (ch == "/") {
    if (R == "h" && hote != "localhost") return rend(302, "text/plain", "", { Location: `http://localhost:${port}/` });
    const a = await ip(),
      IP = a && `http://${a}:${port}`,
      w = JSON.stringify({
        de: R,
        adr: nom ? `http://${nom}.local:${port}` : IP || "Aucun réseau",
        ip: nom ? IP : "",
        jeton,
        trois: 1,
      }).replace(/</g, "\\u003c");
    return rend(
      200,
      "text/html; charset=utf-8",
      jeu.replace("<head>", () => `<head><script>window.__WIFI=${w}</script>`),
      { "X-Frame-Options": "DENY" },
    );
  }
  if (ch == "/passage")
    return rend(
      200,
      "text/html; charset=utf-8",
      page(
        "Partie de l'ancien fichier",
        "Une partie jouée avec l'ancien fichier se récupère avec « Jouer ensemble », pas avec l'application.",
      ),
    );
  if (ch == "/ailleurs")
    return rend(
      200,
      "text/html; charset=utf-8",
      page("Le jeu continue dans l'autre onglet", "Vous pouvez fermer celui-ci."),
    );
  rend(ch == "/favicon.ico" ? 204 : 404, "text/plain");
}
const ecoute = (a, p) =>
  new Promise((oui, non) => {
    const s = http.createServer((q, r) =>
      traite(q, r).catch((e) => {
        console.error(e);
        r.destroy();
      }),
    );
    s.maxConnections = 60;
    s.requestTimeout = 15000;
    s.once("error", non);
    s.listen(p, a, () => {
      s.on("error", console.error);
      oui(s);
    });
  });
/* l'autre ordinateur peut entrer : à refaire si l'adresse a changé */
async function ouvre() {
  if (ouvrant) return;
  ouvrant = 1;
  try {
    const a = await ip();
    if (a && PRIVE.test(a) && maison?.a != a) {
      maison?.s.close();
      maison = null;
      maison = { a, s: await ecoute(a, port) };
    }
  } catch (e) {
    console.error("Réseau fermé :", e.message);
  } finally {
    ouvrant = 0;
  }
}
const pris = (p) =>
  new Promise((r) => {
    const c = net.connect(p, "127.0.0.1"),
      f = (x) => {
        c.destroy();
        r(x);
      };
    c.once("connect", () => f(1));
    c.once("error", () => f(0));
    c.setTimeout(1000, () => f(1));
  });
/* rend le port, ou 0 */
export async function demarre() {
  for (let p = 8321; p < 8341; p++) {
    if (await pris(p)) continue;
    try {
      await ecoute("127.0.0.1", p);
      return (port = p);
    } catch {}
  }
  return 0;
}
export const sert = (texte, v) => {
  jeu = texte;
  version = v;
};
export const reseau = () => maison?.a || "";
