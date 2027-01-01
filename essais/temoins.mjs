/* Parties témoins : des joueurs automatiques rejouent les mêmes parties, et l'empreinte de tout ce qu'ils écrivent est comparée à la dernière enregistrée.
   Après une réorganisation du code, tout doit être identique. Après un changement de règle, les écarts sont normaux : les relire, puis enregistrer.
   Usage : node essais/temoins.mjs            compare
           node essais/temoins.mjs --enregistre */
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { cpus, tmpdir } from "node:os";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";

const dossier = new URL(".", import.meta.url).pathname;
const fichier = join(dossier, "temoins.json");
/* remplacée par une vraie partie de la version 18, au jour 1 092 */
const PARTIE = "partie";
const ESSAIS = [
  ["equilibre", "attentif", "5"],
  ["equilibre", "raisonnable", "5"],
  ["equilibre", "rienBatir", "3"],
  ["duel", "attentif", "raisonnable", "2", "7"],
  ["trio", "attentif", "raisonnable", "1", "3"],
  ["crises", "0"],
  ["crises", "1"],
  ["crises", "2"],
  ["crises", "3"],
  ["politique"],
  ["incendie", PARTIE],
  ["quartiers"],
  ["sousSol", PARTIE, "120"],
  ["rattrapage"],
  ["propos", "1"],
  ["dessins"],
];
const tmp = mkdtempSync(join(tmpdir(), "temoins-"));
const partie = join(tmp, "partie.json");
writeFileSync(partie, gunzipSync(readFileSync(join(dossier, "parties/v18-seul.json.gz"))));

const joue = ([nom, ...args], i) =>
  new Promise((fini) => {
    const h = createHash("sha256");
    const sauve = join(tmp, `${i}.json`);
    const p = spawn(
      process.execPath,
      [
        "--import",
        join(dossier, "graine.mjs"),
        join(dossier, nom + ".mjs"),
        ...args.map((a) => (a === PARTIE ? partie : a)),
      ],
      {
        env: { ...process.env, CAISSE: "1", SAUVE: sauve },
      },
    );
    let erreur = "";
    p.stdout.on("data", (d) => h.update(d));
    p.stderr.on("data", (d) => (erreur += d));
    p.on("close", (code) => {
      if (existsSync(sauve)) h.update(readFileSync(sauve));
      fini({ cle: [nom, ...args].join(" "), code, erreur, empreinte: h.digest("hex").slice(0, 16) });
    });
  });

const file = ESSAIS.map((e, i) => [e, i]);
const resultats = [];
await Promise.all(
  Array.from({ length: Math.max(2, cpus().length) }, async () => {
    for (let t; (t = file.shift());) resultats.push(await joue(...t));
  }),
);
rmSync(tmp, { recursive: true });

const avant = existsSync(fichier) ? JSON.parse(readFileSync(fichier, "utf8")) : {};
let ecarts = 0;
for (const { cle, code, erreur, empreinte } of resultats.sort((a, b) => a.cle.localeCompare(b.cle))) {
  const meme = avant[cle] === empreinte && !code;
  if (!meme) ecarts++;
  console.log(
    meme ? "oui" : "NON",
    cle,
    code ? `arrêté, code ${code}\n${erreur.slice(0, 600)}` : meme ? "" : `${avant[cle]} puis ${empreinte}`,
  );
}
if (process.argv.includes("--enregistre")) {
  writeFileSync(
    fichier,
    JSON.stringify(Object.fromEntries(resultats.map((r) => [r.cle, r.empreinte]).sort()), null, 1) + "\n",
  );
  console.log("Témoins enregistrés.");
} else process.exit(ecarts ? 1 : 0);
