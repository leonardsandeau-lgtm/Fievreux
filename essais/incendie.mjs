// L'incendie selon la conduite. Usage : node essais/incendie.mjs partie.json
import { readFileSync } from "fs";
import "../js/vie.js";
import * as M from "../js/moteur.js";
import * as I from "../js/incendie.js";
const s = readFileSync(process.argv[2], "utf8");
const L = {
  bonne: [["pomp", "samu", "ars", "fam"], ["portes", "ext", "guide", "des"], 1, 8],
  verifie: [["pomp", "samu", "ars"], ["verif", "portes", "des"], 1, 4],
  extincteur: [["pomp", "samu"], ["ext", "portes", "des"], 1, 4],
  lente: [[], ["verif"], 0, 0],
  dehors: [["pomp"], ["portes"], 2, 8],
  rien: [[], [], -1, 0],
};
for (const k in L) {
  const [tel, sec, mode, ren] = L[k];
  let n = 0,
    mo = 0,
    bl = 0,
    z = 0,
    nv = [0, 0, 0, 0],
    du = 0,
    mx = 0;
  for (let i = 0; i < 300; i++) {
    const E = M.rouvre(s);
    E.t += i * 0.01;
    I.commence(E, null, 1);
    const J = E.inc;
    J.s = i * 7919 + 13;
    J.I = J.pic = 3 + ((i % 17) / 16) ** 2 * 13;
    J.cr = 0.095 + ((i % 13) / 12) * 0.075;
    let g = 9999;
    while (!J.fini && g--) {
      if (k == "verifie" && !J.su) {
        I.ordre(E, "verif");
      } else {
        for (const o of tel) I.ordre(E, o);
        for (const o of sec) I.ordre(E, o);
        if (J.m > 1.5 && mode >= 0 && J.mode < 0) I.regle(E, "mode", mode);
        if (J.m > 1.5 && ren && !J.ren) I.regle(E, "ren", ren);
      }
      I.pas(E, 0.25);
    }
    n++;
    mo += J.mo;
    bl += J.bl;
    if (J.mo) z++;
    nv[J.nv]++;
    du += J.m;
    mx = Math.max(mx, J.mo);
  }
  console.log(
    k.padEnd(11),
    "morts",
    (mo / n).toFixed(2),
    "max",
    mx,
    "part avec mort",
    (z / n).toFixed(2),
    "blessés",
    (bl / n).toFixed(1),
    "niveaux",
    nv.join("/"),
    "durée",
    Math.round(du / n),
  );
}
