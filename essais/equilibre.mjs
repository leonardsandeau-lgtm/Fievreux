// Des joueurs automatiques, sans écran. Usage : node essais/equilibre.mjs [stratégie|toutes] [années] [graine]
// CAISSE=1 ajoute la caisse de chaque mois.
// SAUVE=fichier garde la partie au dernier jour joué, pour la rouvrir dans le jeu
import * as M from "../js/moteur.js";
import * as V from "../js/vie.js";
import * as CS from "../js/crises.js";
import { SERV } from "../js/donnees.js";
import * as PO from "../js/politique.js";
import * as DP from "../js/depart.js";
import * as RP from "../js/rapport.js";
import * as VI from "../js/ville.js";
const [, , qui = "raisonnable", ans = 5, gr = 5] = process.argv;
/* une stratégie : ce qu'elle bâtit, dans l'ordre (+k agrandit), et ce qu'elle fait chaque mois */
const S = {
  raisonnable: {
    plan: ["med", "ima", "lab", "smr", "ger", "dim", "rh", "chir", "bloc", "hdj", "+med", "log", "mat", "dia", "+urg"],
  },
  /* suit le conseil du jeu : agrandit ou dote le service que la chaîne des causes désigne */
  attentif: {
    plan: ["med", "ima", "lab", "smr", "ger", "rh", "chir", "bloc", "hdj", "dim"],
    mois: (E, fini) => {
      if (E.img) {
        E.img.p = E.img.dh > 1.5 ? 1 : 0;
        E.img.g = 1;
      }
      for (const k of ["midi", "pool", "decl", "tri"]) if (!(E.regles || []).some((r) => r.k == k)) V.regle(E, k);
      if (E.t < 330) return;
      const q = M.chaine(E, E.bats[0]).at(-1);
      const b = q && E.bats.find((z) => z.id == q.b);
      if (!b) return;
      if (q.a == "dote") b.int = 1;
      else if (q.a == "agrandir" && fini) {
        const c = M.coutTotal(b.k, 2);
        if (!M.peutPayer(E, c + 300) && M.capEmprunt(E) >= 3000) M.emprunte(E, 3000);
        M.agrandit(E, b);
      }
    },
  },
  /* deux autres caps, avec le même conseil du jeu : le jour, et la proximité sans bloc */
  jour: {
    plan: ["med", "ima", "lab", "smr", "ger", "rh", "chir", "bloc", "hdj", "+bloc", "+hdj", "dim"],
    mois: (E, f) => {
      const r = E.regles || [];
      if (!r.some((z) => z.k == "ambu")) V.regle(E, "ambu");
      S.attentif.mois(E, f);
    },
  },
  proximite: {
    plan: ["med", "ima", "lab", "smr", "ger", "rh", "dim", "+med", "+ger", "+smr", "+urg", "log"],
    mois: (E, f) => S.attentif.mois(E, f),
  },
  territoire: {
    plan: ["med", "ima", "lab", "smr", "ger", "rh", "chir", "bloc", "hdj", "dia", "mat", "+urg", "rea", "dim"],
    mois: (E, f) => S.attentif.mois(E, f),
  },
  /* les quatre services de la version 14, après le reste */
  services: {
    plan: ["med", "ima", "lab", "smr", "ger", "rh", "uhcd", "chir", "bloc", "hdj", "dim", "ped", "pal", "mat", "psy"],
    mois: (E, f) => S.attentif.mois(E, f),
  },
  ambulatoire: {
    plan: ["med", "ima", "lab", "smr", "ger", "chir", "bloc", "hdj", "+hdj", "+bloc", "+hdj"],
    mois: (E) => {
      const c = E.bats.find((b) => b.k == "chir" && b.ok);
      if (c) M.regleLits(E, c, 5);
    },
  },
  fermeDeficitaires: {
    plan: ["med", "ima", "lab", "smr", "ger", "rh", "chir", "bloc", "hdj"],
    mois: (E) => {
      if (E.t % 364 < 340 || M.annee(E) < 2) return;
      for (const b of E.bats)
        if (SERV[b.k].g == "soin" && b.k != "urg" && b.ok && b.c.n > 20 && M.comptesDe(E, b).complet < 0)
          M.regleLits(E, b, 0);
    },
  },
  interim: {
    plan: ["med", "ima", "lab", "smr", "ger", "dim", "rh", "+med", "chir", "bloc", "hdj"],
    mois: (E) => E.bats.forEach((b) => (b.int = 1)),
  },
  rienBatir: { plan: ["med"] },
  urgencesSeules: { plan: ["med", "ima", "lab", "+urg", "+urg"] },
};
/* ACTIF=1 : un joueur qui répond aux votes contre lui, par des rencontres et des promesses */
function defend(E) {
  const m = E.pol?.mo;
  if (!m) return;
  const L = RP.FRONTS[m.k]
    .L(E)
    .filter((z) => E.pol.g[z.q] && RP.voixM(E, z.q) < 3)
    .sort((a, b) => RP.voixM(E, b.q) - RP.voixM(E, a.q));
  for (const z of L) {
    if (RP.peutPromettre(E, z.q)) RP.promet(E, z.q);
    else PO.convainc(E, z.q);
  }
}
function joue2(nom, g) {
  return joue(nom, g, 5);
}
function joue(nom, g, ans2 = ans) {
  M.graine(g);
  const E = process.env.TRAITS ? V.territoire(M.neuf(), g * 7919) : M.neuf();
  if (process.env.TER) VI.fonde(E, process.env.TER);
  const St = S[nom];
  if (process.env.ASSIS)
    (E.fl ??= Object.assign({ prog: 100, heb: 1, tr: 0.8, res: 0, reg: 0, amb: 0, hel: 0 })).assis = +process.env.ASSIS;
  let i = 0,
    m = -1;
  const log = [];
  while (E.t < (+process.env.JOUR || 364 * ans2) && !E.fini) {
    M.avance(E, 0.05);
    V.vie(E);
    M.etape(E);
    if (process.env.IMA) {
      const b = E.bats.find((z) => z.k == "ima" && z.ok);
      if (b) {
        const a = M.annee(E),
          z = ((globalThis.ZZ ??= {})[a] ??= [0, 0, 0, 0, 0]),
          n = M.places(E, b),
          o = (b.salles || []).slice(0, n).filter((f) => f > E.t).length;
        z[0]++;
        z[1] += n ? o / n : 0;
        z[2] += o >= n;
        z[3] += E.img?.dh || 0;
        z[4] += E.img?.dv || 0;
      }
    }
    if (E.cs) CS.robot(E, +(process.env.CRISE ?? 1));
    if (process.env.ACTIF) defend(E);
    if (E.nuit?.q) V.decideNuit(E, E.nuit.i == 2 ? 1 : 0);
    if (M.mois(E) != m) {
      m = M.mois(E);
      if (process.env.CAISSE && !E.al1 && E.argent > 0 && M.avant(E, 0) < 120)
        log.push(`  ALERTE caisse vide, jour ${(E.al1 = E.t | 0)}`);
      if (process.env.CAISSE && !E.al2 && M.avant(E, -4500) < 300)
        log.push(`  ALERTE administration provisoire, jour ${(E.al2 = E.t | 0)}`);
      if (process.env.CAISSE)
        log.push(
          `  mois ${m + 1} caisse ${E.argent | 0} à verser ${M.reste(E) | 0} emprunt possible ${M.capEmprunt(E)} résultat ${M.resultat(E) | 0} dette ${E.dette.reduce((s, d) => s + d.reste, 0) | 0} lits ${E.bats
            .filter((b) => SERV[b.k].lits)
            .map((b) => b.k + b.occ + "/" + M.places(E, b))
            .join(" ")}`,
        );
      St.mois?.(E, i >= St.plan.length);
    }
    const o = St.plan[i];
    for (const c of [...E.cartes])
      if (E.t > c.t0 + 2) {
        if (c.k == "conflit") {
          const G = E.pol.gr;
          if (!G) continue;
          for (const n of [1, 2]) {
            for (const k of ["repos", "plan", "heures", "postes", "prime"]) if (PO.majorite(E) < 50) G.d[k] = n;
          }
          const { u } = PO.coutAccord(E);
          if (PO.majorite(E) >= 50 && (E.argent > u + 200 || G.ph)) {
            PO.signe(E);
            continue;
          }
          if (G.ph) continue;
        }
        V.repond(
          E,
          c,
          c.k == "projet"
            ? +(process.env.PROJET || 0)
            : c.k == "toit"
              ? +(E.argent < 1500)
              : c.k == "arbitrage"
                ? E.argent < 4000
                  ? 2
                  : 0
                : 0,
        );
      }
    if (o && Math.floor(E.t) % 7 == 0 && E.t > (i < 3 ? i * 6 : i * 28)) {
      const k = o.replace("+", ""),
        b0 = o[0] == "+" && E.bats.find((b) => b.k == k);
      if (o[0] != "+" && !M.permis(E).has(k)) {
        if (E.t > i * 28 + 200) i++;
        continue;
      }
      const c = M.coutTotal(k, b0 ? 2 : 1);
      if (!M.peutPayer(E, c + 800) && M.capEmprunt(E) >= 2000) M.emprunte(E, Math.min(5000, M.capEmprunt(E)));
      if (M.peutPayer(E, c + 600)) {
        let ok = 0;
        if (b0) ok = M.agrandit(E, b0);
        else {
          let best = null;
          for (let z = E.ile.z0; z <= E.ile.z1; z++)
            for (let x = E.ile.x0; x <= E.ile.x1; x++)
              if (M.peutPoser(E, k, x, z)) {
                const t = M.trace(E, k, x, z);
                if (!t) continue;
                const v = (process.env.LOIN ? -1 : 1) * (t.length * 2 + Math.abs(x - 14) + Math.abs(z - 16));
                if (!best || v < best[0]) best = [v, x, z];
              }
          if (best) ok = M.construit(E, k, best[1], best[2]);
          else if (M.peutPayer(E, M.prixIle(E) + c)) M.etend(E, "n");
        }
        if (ok) i++;
      }
    }
    for (const e of E.ev)
      if (e[0] == "annee") {
        const p = E.passe.at(-1);
        V.jugeProjet(E, p, E.passe.length);
        log.push(
          `an ${E.passe.length} caisse ${p.argent | 0} rés ${p.res | 0} rec ${p.rec | 0} pers ${p.pers | 0} int ${p.int | 0} ch ${p.ch | 0} sortis ${p.sorties} partis ${p.partis} transf ${p.transf} projet ${E.projet?.ok}/${E.projet?.n} jour ${Math.round((100 * p.jour) / (p.sej || 1))}% graves ${p.graves} arr/dép ${p.entS}/${p.parS} conf ${Object.values(p.conf).map((v) => v | 0)} bâtis ${i}`,
        );
      }
    E.ev = [];
  }
  if (E.fini) log.push(`FAILLITE, jour ${E.t | 0}`);
  for (const b of E.bats) {
    const v = E.pats.filter((p) => (p.b == b.id && p.et != "file") || (p.base == b.id && p.b != b.id)).length;
    if (v != b.occ + (b.ass || 0) || b.res < 0) log.push(`INCOHÉRENT ${b.k} ${v} ${b.occ} ${b.res}`);
  }
  return { E, log };
}
/* un an sans personne, puis les points du départ */
function depart(E) {
  if (E.fini) return "ruine";
  const Z = V.sansVous(E);
  while (!Z.pas(400)) E.ev = [];
  const p = E.projet,
    P = p && V.PROJETS[p.k],
    J = DP.juge(E, P ? [P.t, P.v(E.passe[4]), V.cible(P, 5), P.nom, p.ok, p.n] : null);
  return J.note + " " + J.rang[1] + " " + J.L.map((z) => z.n + "/" + z.max).join(" ");
}
if (qui == "departs") {
  const n = ans == "5" ? "attentif" : ans,
    { E, log } = joue2(n, +gr);
  if (process.env.TRI)
    console.log(
      "tri",
      JSON.stringify(E.passe.map((p) => p.tri)),
      E.passe.map((p) => [p.agg, p.rev]),
    );
  console.log(n, gr, "projet", process.env.PROJET || 0, "|", log.at(-1)?.slice(0, 175), "|", depart(E));
} else if (qui == "toutes")
  for (const n in S) {
    const { E, log } = joue(n, +gr);
    console.log(
      n.padEnd(18),
      E.fini ? "TRÉSOR an " + M.annee(E) : "tient",
      log.filter((l) => l.startsWith("INCO")).join(),
      "\n  ",
      log.filter((l) => l.startsWith("an")).at(-1),
    );
  }
else {
  const { E, log } = joue(qui, +gr);
  if (process.env.SAUVE) (await import("node:fs")).writeFileSync(process.env.SAUVE, M.range(E));
  console.log(log.join("\n"));
  for (const b of E.bats) {
    const c = M.comptesDe(E, { ...b, c: b.c0 || b.c });
    console.log(
      b.k.padEnd(5),
      "pl",
      M.places(E, b) + "/" + M.baties(b),
      "occ",
      b.occ,
      "file",
      b.file.length,
      "S",
      b.s,
      "M",
      b.m,
      "fat",
      b.fat | 0,
      "n",
      (b.c0 || b.c).n,
      "rec",
      (b.c0 || b.c).rec | 0,
    );
  }
  console.log(
    M.pourquoi(E, E.bats[0])
      .map((z) => z.t)
      .join(" > "),
  );
}
if (process.env.IMA)
  for (const a in globalThis.ZZ) {
    const z = globalThis.ZZ[a];
    console.log(
      "IMAGERIE an",
      a,
      "occupation",
      Math.round((100 * z[1]) / z[0]),
      "% pleine",
      Math.round((100 * z[2]) / z[0]),
      "% attente hospitalisés",
      (z[3] / z[0]).toFixed(1),
      "j, ville",
      (z[4] / z[0]).toFixed(1),
      "j",
    );
  }
