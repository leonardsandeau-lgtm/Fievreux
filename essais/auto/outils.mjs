/* Ce que les essais automatiques partagent : rouvrir une vraie partie de la version 18, la faire vivre, lancer un essai écrit. */
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import * as M from "../../js/moteur.js";
import * as V from "../../js/vie.js";

export const PARTIES = ["seul", "deux-0", "deux-1", "trois-0", "trois-1", "trois-2"];
const racine = new URL("../../", import.meta.url).pathname;
export const brute = (n) => gunzipSync(readFileSync(`${racine}essais/parties/v18-${n}.json.gz`)).toString();
export const partie = (n) => {
  M.graine(5);
  return M.rouvre(brute(n));
};
/* chaque question reçoit la réponse prévue par défaut */
export const vit = (E, jours, chaque) => {
  for (let i = 0; i < jours * 20; i++) {
    M.avance(E, 0.05);
    V.vie(E, 0.05);
    E.ev = [];
    if (chaque && i % 20 == 19) chaque(E);
  }
  return E;
};
/* les nombres qui ne devraient jamais apparaître dans une partie */
export const casses = (o, ou = "E", vus = new Set()) => {
  if (typeof o == "number") return Number.isNaN(o) ? [ou] : [];
  if (!o || typeof o != "object" || ArrayBuffer.isView(o) || vus.has(o)) return [];
  vus.add(o);
  return Object.entries(o).flatMap(([k, v]) => casses(v, `${ou}.${k}`, vus));
};
export const lance = (args) =>
  new Promise((fini) => {
    const p = spawn(process.execPath, args, { cwd: racine });
    let t = "";
    p.stdout.on("data", (d) => (t += d));
    p.stderr.on("data", (d) => (t += d));
    p.on("close", (code) => fini({ code, t }));
  });
