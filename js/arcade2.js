/* Trois autres mini-jeux : garder un rythme, décider vite, se faufiler. Mêmes règles d'écran que js/arcade.js, qui les appelle.
   Fréquence du massage : 100 à 120 par minute (Conseil européen de réanimation ; manuel MSD, réanimation de l'adulte).
   Tri : échelle FRENCH de la Société française de médecine d'urgence, V1.2, ramenée à trois portes. Niveaux 1 et 2 à gauche, 3 au milieu, 4 et 5 à droite. */
const N = "#14255e",
  J = "#f0b81f",
  R = "#c62828",
  V = "#1b7f56",
  B = "#efece3",
  E0 = "#262624",
  CI = "#7fb0d8",
  OR = "#e0752d",
  VI = "#6a3f9c";
const PEAU = ["#f0c9a8", "#d9a077", "#a86a45", "#7a4a2e"],
  CHE = ["#2a1c16", "#6b3f22", "#b5651d", "#d9d6cd", "#1c1c1e"];
export const CASTRI = [
  [1, "Le cœur s'est arrêté. Un voisin masse depuis six minutes."],
  [1, "Le bras gauche ne répond plus, depuis une heure."],
  [1, "Piqûre de guêpe. La gorge gonfle, l'air siffle."],
  [1, "L'électrocardiogramme montre un infarctus."],
  [1, "Deux mois, et 38,9 °C de fièvre."],
  [1, "Convulse sans s'arrêter."],
  [1, "Accouche. Maintenant."],
  [1, "Ne répond plus quand on l'appelle."],
  [1, "Respire quarante-deux fois par minute."],
  [1, "Coupure profonde. Le sang coule encore."],
  [2, "Mal au ventre depuis ce matin."],
  [2, "Une douleur au côté, qui descend jusqu'à l'aine."],
  [2, "N'arrive plus à uriner depuis cette nuit."],
  [2, "Chute de sa hauteur, douleur à la hanche."],
  [2, "Un éclat de métal dans l'œil."],
  [2, "Un peu de sang en toussant."],
  [2, "Eau bouillante sur le mollet."],
  [3, "Cheville tordue. Marche dessus."],
  [3, "Mal à la gorge depuis deux jours."],
  [3, "Besoin d'un certificat pour le judo."],
  [3, "N'a plus d'ordonnance pour sa tension."],
  [3, "Un moustique. Un seul."],
  [3, "Mal à une dent depuis lundi."],
  [3, "Mal au bas du dos depuis le déménagement."],
  [3, "Un pansement à refaire."],
  [3, "Une égratignure au genou."],
];
export function jeux2(A) {
  const { rect, rond, poly, texte, nuage, alea, lim, mix, o } = A,
    ell = (x, y, a, b, k, r = 0) => {
      const c = A.c;
      c.fillStyle = k;
      c.beginPath();
      c.ellipse(x, y, Math.max(0, a), Math.max(0, b), r, 0, 7);
      c.fill();
    },
    trait = (p, l, k) => {
      const c = A.c;
      c.strokeStyle = k;
      c.lineWidth = l;
      c.lineCap = c.lineJoin = "round";
      c.beginPath();
      p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.stroke();
    };
  const mots = (s, x, y, t, k, larg, al = "left", g = 800, ih = 1.15) => {
    const c = A.c;
    c.font = `${g} ${t}px Jost,sans-serif`;
    const L = [""];
    for (const m of s.split(" ")) {
      const e = (L.at(-1) + " " + m).trim();
      if (c.measureText(e).width > larg && L.at(-1)) L.push(m);
      else L[L.length - 1] = e;
    }
    L.forEach((l, i) => texte(l, x, y + (i - (L.length - 1) / 2) * t * ih, t, k, al, g));
    return L.length;
  };

  /* ---------- le massage cardiaque : garder entre 100 et 120 par minute, sans métronome au bout de dix coups */
  function mass(g) {
    const r = alea(g + 23),
      NB = 60,
      moment = ["jour", "soir", "nuit"][Math.floor(r() * 3)],
      lieu = Math.floor(r() * 3),
      S = { n: 0, t: 0, der: -9, cad: 0, p: 0, jug: null, jt: -9, fini: 0, suite: 0, cx: [], f: 0 };
    const SPEC = Array.from({ length: 9 }, (_, i) => ({
      c: [R, V, J, N, OR, VI, CI, "#c98d63", "#4fae88"][i],
      p: PEAU[Math.floor(r() * 4)],
      h: CHE[Math.floor(r() * 5)],
      t: 0.9 + r() * 0.25,
      d: r() * 6,
    }));
    let vit = 0;
    const appuie = () => {
      if (S.fini || vit <= 0) return;
      /* l'heure de l'appui, pas celle de l'image : un ordinateur lent n'est pas désavantagé */ const h =
          A.temps() ?? vit,
        d = h - S.der;
      S.der = h;
      S.p = 1;
      if (d < 0.18) return;
      if (d > 1.6) {
        S.cad = 0;
        S.suite = 0;
        S.jug = S.n ? "On reprend" : "";
        S.jt = vit;
        return;
      }
      const m = 60 / d;
      S.cad = m;
      S.ai = S.ai == null ? m : S.ai;
      const ok = d >= 0.488 && d <= 0.612;
      S.jug = ok ? "" : d < 0.488 ? "Trop vite" : "Trop lent";
      S.jt = vit;
      if (ok) {
        S.n++;
        S.suite++;
        S.cx.push([vit, 1]);
        o.son("sou");
        if (S.n >= NB) S.fini = vit;
      } else {
        S.suite = 0;
        S.cx.push([vit, 0]);
        o.son("refus");
      }
    };
    return {
      fini: () => S.fini,
      part: () => S.n / NB,
      etat: () => S.n,
      lit: (p) => lim((p || 0) / NB),
      restant: () => 45e3 + (NB - S.n) * 300,
      action: appuie,
      pas(t, d) {
        vit = t;
        S.p = Math.max(0, S.p - d * 5.2);
        if (S.cad) S.ai += (S.cad - S.ai) * Math.min(1, d * 9);
        S.cx = S.cx.filter((x) => t - x[0] < 1);
      },
      dessine(t) {
        const W = A.W,
          H = A.H,
          c = A.c,
          u = Math.min(H / 820, W / 1300),
          nu = moment == "nuit",
          so = moment == "soir",
          sol = H * 0.7;
        /* le lieu : un gymnase, une place de marché, une plage */
        if (lieu == 0) {
          rect(0, 0, W, H, nu ? "#2b3a63" : so ? "#d8b48a" : "#e4ddca");
          for (let i = 0; i < 6; i++) {
            const x = W * (0.04 + i * 0.165);
            rect(x, H * 0.13, W * 0.12, H * 0.2, nu ? "#17213f" : so ? "#f3b45c" : "#a9d3ea");
            rect(x + W * 0.058, H * 0.13, 5, H * 0.2, B);
          }
          rect(0, H * 0.4, W, 16 * u, R);
          for (let i = 0; i < 14; i++)
            rect((i * W) / 13 - 8 * u, H * 0.44, 16 * u, sol - H * 0.44, nu ? "#3d4b73" : "#b98a5a");
          for (let j = 0; j < 6; j++)
            rect(0, H * 0.45 + (j * (sol - H * 0.46)) / 6, W, 9 * u, nu ? "#53618b" : "#d6a873");
          rect(0, sol, W, H, nu ? "#6a5745" : "#d19b5e");
          for (let i = 0; i < 9; i++)
            poly(
              [
                [(i * W) / 8 - 30 * u, H],
                [(i * W) / 8 - 26 * u, H],
                [W / 2 + ((i * W) / 8 - W / 2) * 0.62, sol],
                [W / 2 + ((i * W) / 8 - W / 2) * 0.62 - 2, sol],
              ],
              "rgba(90,50,20,.25)",
            );
          c.strokeStyle = "#fff";
          c.lineWidth = 8 * u;
          c.beginPath();
          c.ellipse(W / 2, H * 0.88, W * 0.36, H * 0.15, 0, 0, 7);
          c.stroke();
          rect(W * 0.02, H * 0.42, 14 * u, sol - H * 0.4, E0);
          rect(W * 0.02, H * 0.3, 120 * u, 86 * u, B);
          rect(W * 0.02 + 34 * u, H * 0.3 + 34 * u, 52 * u, 38 * u, R);
          rect(W * 0.02 + 40 * u, H * 0.3 + 40 * u, 40 * u, 26 * u, B);
        } else if (lieu == 1) {
          rect(0, 0, W, H, nu ? "#1d2b57" : so ? "#eaa15f" : "#9ccbe6");
          if (!nu) rond(W * 0.82, H * 0.2, 60 * u, so ? "#f7c04a" : "#fbe38a");
          for (let i = 0; i < 3; i++)
            nuage(((i * W * 0.4 + t * 8) % (W + 300)) - 160, H * (0.12 + i * 0.05), 0.8, nu ? "#334274" : "#f4f0e2");
          for (let i = 0; i < 9; i++) {
            const l = W / 8.4,
              x = i * l - 20,
              h = (200 + ((i * 67) % 5) * 34) * u,
              k = ["#e9c9a8", "#d98c6a", "#efe0c0", "#c9d8bd", "#e2a33c"][i % 5];
            rect(x, sol - h - 40 * u, l + 2, h + 50 * u, nu ? "#33406f" : k);
            poly(
              [
                [x - 6, sol - h - 40 * u],
                [x + l / 2, sol - h - 110 * u],
                [x + l + 8, sol - h - 40 * u],
              ],
              nu ? "#26315a" : "#a5492f",
            );
            for (let j = 0; j < 6; j++)
              rect(
                x + l * (0.16 + (j % 3) * 0.27),
                sol - h + 10 * u + ((j / 3) | 0) * 78 * u,
                l * 0.15,
                44 * u,
                nu ? ((i + j) % 3 ? "#ffd479" : "#1f2d58") : "#4c6a86",
              );
          }
          for (let i = 0; i < 6; i++) {
            const x = (i * W) / 5.4 - 60 * u,
              l = W / 7;
            rect(x + 8 * u, sol - 120 * u, 8 * u, 130 * u, E0);
            rect(x + l - 8 * u, sol - 120 * u, 8 * u, 130 * u, E0);
            for (let k = 0; k < 7; k++)
              poly(
                [
                  [x + (k * l) / 7, sol - 150 * u],
                  [x + ((k + 1) * l) / 7, sol - 150 * u],
                  [x + ((k + 1) * l) / 7 + (k - 3) * 3 * u, sol - 104 * u],
                  [x + (k * l) / 7 + (k - 3) * 3 * u, sol - 104 * u],
                ],
                k % 2 ? B : [R, V, N, OR][i % 4],
              );
            rect(x + 6 * u, sol - 40 * u, l - 12 * u, 50 * u, "#a8703f");
            for (let k = 0; k < 9; k++)
              rond(x + 20 * u + (k * (l - 40 * u)) / 8, sol - 46 * u, 12 * u, [J, R, V, OR][(k + i) % 4]);
          }
          rect(0, sol, W, H, nu ? "#4a5072" : "#cfc4ab");
          for (let j = 0; j < 7; j++)
            for (let i = 0; i < 22; i++)
              rect(((i + (j % 2) * 0.5) * W) / 21 - 20, sol + j * j * 7 * u + 10 * u, W / 24, 3, "rgba(90,80,60,.22)");
        } else {
          rect(0, 0, W, H, nu ? "#1b2a55" : so ? "#f0a765" : "#a6d8ee");
          rond(W * 0.2, H * (so ? 0.4 : 0.18), so ? 90 * u : 60 * u, nu ? "#e9ecf5" : so ? "#fbd36b" : "#fbe38a");
          rect(0, H * 0.4, W, H * 0.3, nu ? "#27457c" : so ? "#c97a5f" : "#4f9fc9");
          for (let i = 0; i < 16; i++)
            rect(
              ((i * 211 + t * 20 * (1 + (i % 3))) % (W + 160)) - 80,
              H * 0.42 + i * 15 * u,
              (60 + i * 7) * u,
              4 * u,
              "rgba(255,255,255,.4)",
            );
          poly(
            [
              [W * 0.62, H * 0.42],
              [W * 0.62 + 70 * u, H * 0.42],
              [W * 0.62 + 56 * u, H * 0.42 + 18 * u],
              [W * 0.62 + 12 * u, H * 0.42 + 18 * u],
            ],
            R,
          );
          poly(
            [
              [W * 0.62 + 36 * u, H * 0.41],
              [W * 0.62 + 36 * u, H * 0.26],
              [W * 0.62 + 84 * u, H * 0.4],
            ],
            B,
          );
          rect(0, sol - H * 0.08, W, H, nu ? "#7c7568" : "#ecd59f");
          for (let i = 0; i < 5; i++) {
            const x = W * (0.05 + i * 0.23);
            if (x > W * 0.3 && x < W * 0.7) continue;
            rect(x, sol - 150 * u, 7 * u, 150 * u, B);
            c.fillStyle = [R, J, V, N, OR][i];
            c.beginPath();
            c.arc(x + 3 * u, sol - 140 * u, 90 * u, Math.PI, 0);
            c.fill();
          }
          rect(W * 0.86, sol - 250 * u, 90 * u, 90 * u, B);
          rect(W * 0.86, sol - 270 * u, 90 * u, 24 * u, R);
          for (const e of [4, 78]) rect(W * 0.86 + e * u, sol - 160 * u, 9 * u, 190 * u, "#a8703f");
        }
        /* le public, qui tape des mains à contretemps quand la série est belle */
        SPEC.forEach((s, i) => {
          const x = W * (0.06 + i * 0.11),
            y = sol + 6 * u - (i % 2) * 16 * u,
            h = s.t,
            q = S.suite > 9 ? Math.sin(t * 8.6 + s.d) : Math.sin(t * 1.5 + s.d) * 0.2;
          if (Math.abs(x - W / 2) < 200 * u) return;
          const Y = y - Math.max(0, q) * 7 * u;
          rect(x - 16 * u, Y - 52 * u * h, 13 * u, 56 * u * h, E0);
          rect(x + 3 * u, Y - 52 * u * h, 13 * u, 56 * u * h, E0);
          rect(x - 22 * u, Y - 124 * u * h, 44 * u, 76 * u * h, s.c);
          const m = S.suite > 9 ? 10 + Math.abs(q) * 16 : 26;
          for (const e of [-1, 1])
            trait(
              [
                [x + e * 22 * u, Y - 114 * u * h],
                [x + e * (26 + m * 0.3) * u, Y - 88 * u * h],
                [x + e * m * u, Y - (S.suite > 9 ? 104 : 62) * u * h],
              ],
              10 * u,
              s.c,
            );
          rond(x, Y - 146 * u * h, 21 * u, s.p);
          c.fillStyle = s.h;
          c.beginPath();
          c.arc(x, Y - 150 * u * h, 22 * u, Math.PI, 0);
          c.fill();
          rond(x - 7 * u, Y - 146 * u * h, 2.4 * u, E0);
          rond(x + 7 * u, Y - 146 * u * h, 2.4 * u, E0);
        });
        /* le mannequin et vous. p : l'enfoncement */
        const p = S.p,
          X = W / 2,
          Y = H * 0.86,
          s = u * 1.5,
          e = p * 15 * s;
        ell(X, Y + 20 * s, 250 * s, 20 * s, "rgba(0,0,0,.18)");
        rect(X - 236 * s, Y + 2 * s, 472 * s, 16 * s, N);
        /* le corps allongé, tête à gauche */ ell(X - 168 * s, Y - 26 * s, 30 * s, 27 * s, "#e8c3a2");
        c.fillStyle = "#7a4a2e";
        c.beginPath();
        c.ellipse(X - 180 * s, Y - 28 * s, 27 * s, 28 * s, 0, 1.75, 4.6);
        c.fill();
        rond(X - 160 * s, Y - 39 * s, 2.6 * s, E0);
        rect(X - 148 * s, Y - 24 * s, 18 * s, 18 * s, "#e8c3a2");
        c.fillStyle = "#3b6fb0";
        c.beginPath();
        c.moveTo(X - 134 * s, Y);
        c.lineTo(X - 134 * s, Y - 34 * s);
        c.quadraticCurveTo(X - 90 * s, Y - 56 * s, X - 46 * s, Y - 54 * s + e);
        c.quadraticCurveTo(X + 10 * s, Y - 52 * s, X + 48 * s, Y - 40 * s);
        c.lineTo(X + 48 * s, Y);
        c.fill();
        rect(X + 46 * s, Y - 38 * s, 130 * s, 34 * s, "#33415f");
        rect(X + 172 * s, Y - 40 * s, 40 * s, 20 * s, E0);
        rect(X + 196 * s, Y - 58 * s, 16 * s, 38 * s, E0);
        trait(
          [
            [X - 112 * s, Y - 26 * s],
            [X - 60 * s, Y - 10 * s],
            [X - 8 * s, Y - 8 * s],
          ],
          15 * s,
          "#33609b",
        );
        rond(X - 4 * s, Y - 8 * s, 9 * s, "#e8c3a2");
        /* la secouriste, à genoux derrière, bras tendus */ const mx = X - 46 * s,
          my = Y - 60 * s + e,
          ex = mx + 2 * s,
          ey = my - 104 * s + e * 0.35;
        rect(ex - 26 * s, Y - 44 * s, 64 * s, 46 * s, "#1d2a52");
        c.fillStyle = R;
        c.beginPath();
        c.moveTo(ex - 34 * s, ey);
        c.lineTo(ex + 34 * s, ey);
        c.lineTo(ex + 30 * s, Y - 38 * s);
        c.lineTo(ex - 22 * s, Y - 38 * s);
        c.fill();
        rect(ex - 31 * s, ey + 44 * s, 62 * s, 9 * s, "#f4f2ea");
        rond(ex, ey - 32 * s, 25 * s, "#c98d63");
        c.fillStyle = "#1c1c1e";
        c.beginPath();
        c.arc(ex, ey - 36 * s, 27 * s, Math.PI * 0.95, Math.PI * 2.05);
        c.fill();
        rond(ex + 22 * s, ey - 50 * s, 11 * s, "#1c1c1e");
        rond(ex - 9 * s, ey - 29 * s, 2.8 * s, E0);
        rond(ex + 9 * s, ey - 29 * s, 2.8 * s, E0);
        for (const q of [-1, 1])
          trait(
            [
              [ex + q * 30 * s, ey + 10 * s],
              [mx + q * 7 * s, my - 2 * s],
            ],
            15 * s,
            R,
          );
        for (const q of [-1, 1])
          trait(
            [
              [ex + q * 14 * s, ey + 58 * s],
              [mx + q * 6 * s, my - 6 * s],
            ],
            11 * s,
            "#c98d63",
          );
        ell(mx, my, 17 * s, 10 * s, "#c98d63");
        /* la jauge : tout l'enjeu se lit ici */
        const et = W < 700,
          L = et ? W - 60 : Math.min(W * 0.62, 860 * u + 100),
          x0 = W / 2 - L / 2,
          y0 = 106,
          m2x = (m) => x0 + L * lim((m - 60) / 100);
        rect(x0 - 14, y0 - 14, L + 28, 84, "#fff");
        rect(x0, y0, L, 56, "#d9d6cb");
        rect(m2x(100), y0, m2x(120) - m2x(100), 56, V);
        texte("Trop lent", x0 + (et ? 10 : 18), y0 + 28, et ? 17 : 22, E0);
        texte("Trop vite", x0 + L - (et ? 10 : 18), y0 + 28, et ? 17 : 22, E0, "right");
        texte("100 à 120", (m2x(100) + m2x(120)) / 2, y0 + 28, et ? 12 : 22, "#fff", "center");
        if (S.cad) {
          const a = m2x(S.ai);
          poly(
            [
              [a - 15, y0 - 16],
              [a + 15, y0 - 16],
              [a, y0 + 10],
            ],
            E0,
          );
          rect(a - 3, y0, 6, 56, E0);
        }
        /* dix coups de métronome, puis il faut le garder en tête */ if (S.n < 10 && !S.fini) {
          const q = ((t * 110) / 60) % 1;
          c.globalAlpha = 1 - q;
          c.strokeStyle = J;
          c.lineWidth = 12 * u;
          c.beginPath();
          c.arc(mx, my, (24 + q * 70) * s, 0, 7);
          c.stroke();
          c.globalAlpha = 1;
        }
        if (S.jug && t - S.jt < 0.7) {
          rect(W / 2 - 140, y0 + 84, 280, 50, R);
          texte(S.jug, W / 2, y0 + 110, 34, "#fff", "center");
        } else if (S.suite > 9) {
          rect(W / 2 - 140, y0 + 84, 280, 50, V);
          texte(`${S.suite} d'affilée`, W / 2, y0 + 110, 34, "#fff", "center");
        }
      },
      gens() {
        rect(0, A.H - 72, 216, 72, N);
        texte(`${S.n} sur ${NB}`, 24, A.H - 35, 34, "#fff");
      },
    };
  }

  /* ---------- le tri : lire, décider, une seconde de trop se paie */
  function tri(g) {
    const r = alea(g + 31),
      NB = 14,
      S = { i: 0, t0: 0, fini: 0, gel: 0, mot: null, anim: 0, so: null, ju: 0, f: 0 },
      pris = new Set(),
      file = [],
      portes = [
        ["Tout de suite", R],
        ["Dans l'heure et demie", OR],
        ["Après", V],
      ];
    /* cinq graves, quatre au milieu, cinq qui peuvent attendre, mélangés */ for (const [n, k] of [
      [5, 1],
      [4, 2],
      [5, 3],
    ])
      for (let i = 0; i < n; i++) {
        const L = CASTRI.map((x, j) => [x, j]).filter(([x, j]) => x[0] == k && !pris.has(j)),
          [x, j] = L[Math.floor(r() * L.length)];
        pris.add(j);
        file.push({
          k,
          t: x[1],
          c: [R, V, J, N, OR, VI, CI, "#c98d63"][Math.floor(r() * 8)],
          p: PEAU[Math.floor(r() * 4)],
          h: CHE[Math.floor(r() * 5)],
          co: Math.floor(r() * 4),
        });
      }
    for (let i = file.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [file[i], file[j]] = [file[j], file[i]];
    }
    let vit = 0;
    const geo = () => {
      const W = A.W,
        H = A.H,
        l = Math.min(W * 0.27, 420),
        e = Math.min(26, W * 0.02);
      return portes.map((p, i) => [W / 2 + (i - 1) * (l + e) - l / 2, H * 0.66, l, H * 0.3]);
    };
    const choisit = (k) => {
      if (S.fini || vit <= 0 || S.gel > 0 || S.anim > 0) return;
      const f = file[S.i];
      if (!f) return;
      if (f.k == k) {
        S.so = { ...f, k, t: 0 };
        S.anim = 0.22;
        S.ju++;
        o.son("pose");
        S.i++;
        if (S.i >= NB) S.fini = vit;
      } else {
        S.gel = 2.4;
        S.f++;
        S.mot = `La bonne porte : ${portes[f.k - 1][0].toLowerCase()}.`;
        o.son("refus");
      }
    };
    const pers = (x, y, s, f, t, pe = 0) => {
      const c = A.c;
      rect(x - 46 * s, y - 30 * s, 38 * s, 120 * s, "#33415f");
      rect(x + 8 * s, y - 30 * s, 38 * s, 120 * s, "#33415f");
      c.fillStyle = f.c;
      c.beginPath();
      c.moveTo(x - 62 * s, y - 20 * s);
      c.lineTo(x - 54 * s, y - 150 * s);
      c.quadraticCurveTo(x, y - 176 * s, x + 54 * s, y - 150 * s);
      c.lineTo(x + 62 * s, y - 20 * s);
      c.fill();
      const m = f.k == 1 ? 1 : f.k == 2 ? 0.5 : 0;
      trait(
        [
          [x - 54 * s, y - 136 * s],
          [x - 78 * s, y - 84 * s],
          [x - (f.k < 3 ? 20 : 70) * s, y - (f.k < 3 ? 70 : 36) * s],
        ],
        24 * s,
        f.c,
      );
      trait(
        [
          [x + 54 * s, y - 136 * s],
          [x + 80 * s, y - 86 * s],
          [x + (f.k == 1 ? 24 : 76) * s, y - (f.k == 1 ? 96 : 36) * s],
        ],
        24 * s,
        f.c,
      );
      rond(x - (f.k < 3 ? 20 : 70) * s, y - (f.k < 3 ? 70 : 36) * s, 13 * s, f.p);
      rond(x + (f.k == 1 ? 24 : 76) * s, y - (f.k == 1 ? 96 : 36) * s, 13 * s, f.p);
      rect(x - 14 * s, y - 180 * s, 28 * s, 24 * s, f.p);
      const hy = y - 222 * s + Math.sin(t * 3) * 2 * s * m;
      if (f.co == 1) ell(x, hy + 14 * s, 58 * s, 74 * s, f.h);
      rond(x, hy, 50 * s, f.p);
      c.fillStyle = f.h;
      c.beginPath();
      c.arc(x, hy - 8 * s, 53 * s, Math.PI * (f.co == 2 ? 1.08 : 0.98), Math.PI * (f.co == 2 ? 1.92 : 2.02));
      c.fill();
      if (f.co == 3) rond(x, hy - 58 * s, 20 * s, f.h);
      const cl = Math.sin(t * 1.3 + f.p.length) > 0.96 ? 0.12 : 1;
      for (const e of [-1, 1]) ell(x + e * 18 * s, hy + 2 * s, 5 * s, 6.5 * s * cl, E0);
      trait(
        f.k == 1
          ? [
              [x - 14 * s, hy + 28 * s],
              [x, hy + 22 * s],
              [x + 14 * s, hy + 28 * s],
            ]
          : f.k == 2
            ? [
                [x - 13 * s, hy + 26 * s],
                [x + 13 * s, hy + 24 * s],
              ]
            : [
                [x - 12 * s, hy + 22 * s],
                [x, hy + 27 * s],
                [x + 12 * s, hy + 22 * s],
              ],
        5 * s,
        "#5a2a1c",
      );
      if (f.k == 1)
        for (const e of [-1, 1]) {
          ell(x + e * 36 * s, hy - 18 * s + ((t * 26 + e * 9) % 22) * s, 4 * s, 7 * s, "#8fc7ea");
        }
      for (const e of [-1, 1])
        trait(
          [
            [x + e * 27 * s, hy - (f.k == 1 ? 20 : 15) * s],
            [x + e * 10 * s, hy - (f.k == 1 ? 14 : 17) * s],
          ],
          5 * s,
          f.h,
        );
    };
    return {
      /* pour les essais */ auto(t) {
        const f = file[S.i];
        if (f && t > (S.au ?? 1.5)) {
          choisit(f.k);
          S.au = t + 2.1;
        }
      },
      fini: () => S.fini,
      part: () => S.i / NB,
      etat: () => S.i,
      lit: (p) => lim((p || 0) / NB),
      restant: () => 45e3 + (NB - S.i) * 2500,
      action(clic) {
        if (!clic || !A.souris) return;
        const [x, y] = A.souris;
        geo().forEach(([a, b, l, h], i) => {
          if (x >= a && x <= a + l && y >= b - 20 && y <= b + h) choisit(i + 1);
        });
      },
      touche(k) {
        const i = { 1: 1, 2: 2, 3: 3, "&": 1, é: 2, '"': 3, ArrowLeft: 1, ArrowDown: 2, ArrowUp: 2, ArrowRight: 3 }[k];
        if (i) choisit(i);
      },
      pas(t, d) {
        vit = t;
        S.gel = Math.max(0, S.gel - d);
        S.anim = Math.max(0, S.anim - d);
        if (S.so) {
          S.so.t += d;
          if (S.so.t > 0.5) S.so = null;
        }
      },
      dessine(t) {
        const W = A.W,
          H = A.H,
          c = A.c,
          u = Math.min(H / 860, W / 1320);
        rect(0, 0, W, H, "#dfe8ea");
        /* la salle : des fenêtres, une horloge, des chaises, un comptoir */ for (let i = 0; i < 5; i++) {
          const x = W * (0.03 + i * 0.2);
          rect(x, H * 0.13, W * 0.15, H * 0.22, "#b6d8e8");
          rect(x, H * 0.27, W * 0.15, H * 0.08, "#8dbb74");
          rect(x + W * 0.073, H * 0.13, 6, H * 0.22, "#fff");
          rect(x - 6, H * 0.35, W * 0.15 + 12, 10, "#fff");
        }
        rect(0, H * 0.56, W, H, "#c3cfd0");
        for (let i = 0; i < 12; i++)
          poly(
            [
              [(i * W) / 11 - 2, H],
              [(i * W) / 11 + 2, H],
              [W / 2 + ((i * W) / 11 - W / 2) * 0.8, H * 0.56],
            ],
            "rgba(60,80,90,.12)",
          );
        const X = W * 0.3,
          Y = H * 0.52;
        for (let i = file.length - 1; i > S.i; i--) {
          const j = i - S.i;
          if (j > 4) continue;
          c.globalAlpha = 1;
          pers(X - 160 * u - j * 112 * u, Y - 18 * u, 0.62 * u, file[i], t + i * 2);
        }
        const f = file[S.i];
        if (f) {
          const k = S.anim / 0.22;
          pers(X - 90 * u * k, Y + 24 * u, 1.05 * u, f, t, 1);
        }
        rect(X - 210 * u, Y + 20 * u, 430 * u, 120 * u, "#f4f1e8");
        rect(X - 222 * u, Y + 8 * u, 454 * u, 20 * u, "#b98a5a");
        rect(X - 190 * u, Y + 52 * u, 390 * u, 60 * u, N);
        texte("Accueil", X, Y + 83 * u, 36 * u, "#fff", "center");
        /* la fiche */ if (f) {
          const l = Math.min(W * 0.5, 700),
            x = W * 0.47,
            y = H * 0.17,
            h = H * 0.34;
          rect(x, y, l, h, "#fff");
          poly(
            [
              [x, y + h * 0.4],
              [x - 40 * u, y + h * 0.52],
              [x, y + h * 0.62],
            ],
            "#fff",
          );
          if (S.gel > 0) {
            rect(x, y, l, h, R);
            mots(S.mot, x + l / 2, y + h / 2, Math.min(44, 44 * u + 6), "#fff", l - 80 * u, "center");
          } else mots(f.t, x + 50 * u, y + h / 2, Math.min(52, 46 * u + 8), N, l - 100 * u);
        }
        geo().forEach(([x, y, l, h], i) => {
          const s = A.souris,
            su = s && s[0] >= x && s[0] <= x + l && s[1] >= y,
            k = portes[i][1];
          rect(x - 10, y - 10, l + 20, h + 20, "#fff");
          rect(x, y, l, h, k);
          rect(x + l / 2 - 2, y + h * 0.42, 4, h * 0.58, "rgba(255,255,255,.55)");
          for (const e of [-1, 1])
            rect(
              x + l / 2 + e * l * 0.19 - l * 0.09,
              y + h * 0.5,
              l * 0.18,
              h * 0.22,
              su ? "#fff" : "rgba(255,255,255,.35)",
            );
          if (W < 700) {
            const M = i == 1 ? ["Dans", "l'heure", "et demie"] : i ? ["Après"] : ["Tout", "de suite"];
            M.forEach((m, j) => texte(m, x + l / 2, y + h * 0.14 + j * 22, 19, "#fff", "center"));
          } else texte(portes[i][0], x + l / 2, y + h * 0.2, Math.min(38, l * 0.082), "#fff", "center");
          texte(String(i + 1), x + 34, y + h - 34, 40, "#fff");
          if (S.so && S.so.k == i + 1) {
            c.globalAlpha = 1 - S.so.t * 2;
            pers(x + l / 2, y + h * 0.86, 0.7 * u, S.so, t);
            c.globalAlpha = 1;
          }
        });
        if (S.gel > 0) {
          c.globalAlpha = 0.55;
          rect(0, H * 0.64, W, H, "#dfe8ea");
          c.globalAlpha = 1;
        }
      },
      gens() {},
    };
  }

  /* ---------- le brancard express : traverser l'hôpital sans rien heurter */
  function coul(g) {
    const r = alea(g + 47),
      NR = 32,
      NC = 11,
      S = { x: 5, y: 0, vx: 5, vy: 0, fini: 0, ko: 0, cd: 0, n: 0, dir: 0, se: 0 };
    /* chaque rang : un hall calme, un couloir où tout circule, ou des portes d'ascenseur */
    const T0 = [
        ["lit", 2.1],
        ["repas", 1.6],
        ["robot", 1],
        ["menage", 1.3],
        ["famille", 1.5],
      ],
      RG = Array.from({ length: NR + 1 }, (_, i) => {
        if (i == 0 || i == NR || i % 5 == 0)
          return { k: "hall", pl: [0, 1, 2].map(() => Math.floor(r() * NC)).filter((x) => x != 5 && x > 2) };
        if (i % 5 == 3 && i < NR - 2 && r() < 0.75) {
          const o0 = Math.floor(r() * 3);
          return {
            k: "porte",
            ph: r() * 3,
            pe: 2.3 + r() * 0.8,
            tr: [2, 5, 8].map((x, j) => [x, j == o0 ? 1 : r() < 0.5 ? 1 : 0, j * 0.9]),
          };
        }
        const n = 2 + Math.floor(r() * 2),
          v = (1.5 + r() * 1.4 + i * 0.03) * (r() < 0.5 ? -1 : 1),
          [t, l] = T0[Math.floor(r() * T0.length)];
        return { k: "flux", t, l, v, o: Array.from({ length: n }, (_, j) => (j * (NC + 4)) / n + r() * 1.4) };
      }),
      LG = NC + 4;
    let vit = 0;
    const obst = (R0, t) => R0.o.map((a) => ((((a + R0.v * t) % LG) + LG) % LG) - 2),
      ouvert = (R0, q, t) => q[1] && (t + R0.ph + q[2]) % R0.pe < R0.pe * 0.62;
    const libre = (x, y, t) => {
      const R0 = RG[y];
      if (!R0 || x < 0 || x >= NC) return 0;
      if (R0.k == "hall") return !R0.pl.includes(x);
      if (R0.k == "porte") {
        const q = R0.tr.find((z) => z[0] == x);
        return q ? (ouvert(R0, q, t) ? 1 : 0) : 0;
      }
      return 1;
    };
    const bouge = (dx, dy) => {
      if (S.fini || S.ko > 0 || S.cd > 0 || vit <= 0) return;
      const x = S.x + dx,
        y = S.y + dy;
      if (y < 0 || x < 0 || x >= NC) return;
      S.dir = dx;
      if (!libre(x, y, vit)) {
        S.se = 0.18;
        S.cd = 0.12;
        o.son("refus");
        return;
      }
      S.x = x;
      S.y = y;
      S.cd = 0.105;
      S.n++;
      if (y >= NR) S.fini = vit;
    };
    const cam = () => {
        const W = A.W,
          H = A.H,
          u = Math.min(W / (NC + (W < 700 ? 1.6 : 5)), (H - 90) / 8.6);
        return { u, x: W / 2 - (NC * u) / 2, y: H - u * 2.4 + S.vy * u };
      },
      P = (K, x, y) => [K.x + (x + 0.5) * K.u, K.y - y * K.u];
    const lit = (x, y, u, t, moi, al = 1) => {
      const c = A.c;
      c.globalAlpha = al;
      ell(x, y + u * 0.36, u * 0.44, u * 0.1, "rgba(0,0,0,.2)");
      for (const e of [-0.34, 0.34]) {
        rond(x + e * u, y + u * 0.34, u * 0.07, E0);
      }
      rect(x - u * 0.42, y - u * 0.02, u * 0.84, u * 0.26, "#8d9197");
      rect(x - u * 0.44, y - u * 0.16, u * 0.88, u * 0.2, "#fff");
      rect(x - u * 0.14, y - u * 0.2, u * 0.58, u * 0.24, moi);
      rect(x - u * 0.42, y - u * 0.24, u * 0.24, u * 0.12, "#dfe3e6");
      rond(x - u * 0.26, y - u * 0.26, u * 0.12, PEAU[1]);
      c.fillStyle = CHE[1];
      c.beginPath();
      c.arc(x - u * 0.28, y - u * 0.28, u * 0.12, Math.PI * 0.8, Math.PI * 1.9);
      c.fill();
      /* le brancardier derrière */ const yy = y - u * 0.36 + Math.abs(Math.sin(t * 9)) * u * 0.02;
      rect(x - u * 0.13, yy - u * 0.2, u * 0.26, u * 0.22, V);
      rond(x, yy - u * 0.32, u * 0.12, PEAU[2]);
      c.fillStyle = E0;
      c.beginPath();
      c.arc(x, yy - u * 0.34, u * 0.125, Math.PI, 0);
      c.fill();
      c.globalAlpha = 1;
    };
    return {
      /* pour les essais : un joueur prudent, qui regarde une demi-seconde devant lui */ auto(t) {
        if (t < (S.au || 0) || S.ko > 0) return;
        S.au = t + 0.16;
        const sur = (x, y, a, b) => {
          for (let q = a; q <= b; q += 0.05) {
            const R0 = RG[y];
            if (
              (R0.k == "flux" &&
                obst(R0, t + q).some((o0) => x + 0.42 > o0 - R0.l * 0.5 && x - 0.42 < o0 + R0.l * 0.5)) ||
              (R0.k != "flux" && !libre(x, y, t + q))
            )
              return 0;
          }
          return 1;
        };
        const n = S.y + 1;
        if (n <= NR && sur(S.x, n, 0, 0.36)) return bouge(0, 1);
        const ici = RG[S.y].k != "flux" || sur(S.x, S.y, 0, 0.3);
        const cible =
            RG[n]?.k == "porte"
              ? RG[n].tr.filter((q) => q[1]).sort((a, b) => Math.abs(a[0] - S.x) - Math.abs(b[0] - S.x))[0][0]
              : RG[n]?.k == "hall" && RG[n].pl.includes(S.x)
                ? S.x + (S.x < 5 ? 1 : -1)
                : S.x,
          d = Math.sign(cible - S.x);
        if (d && sur(S.x + d, S.y, 0, 0.3)) return bouge(d, 0);
        if (!ici) {
          for (const d of [1, -1]) if (S.x + d >= 0 && S.x + d < NC && sur(S.x + d, S.y, 0, 0.3)) return bouge(d, 0);
          if (sur(S.x, S.y - 1, 0, 0.3)) bouge(0, -1);
        }
      },
      fini: () => S.fini,
      part: () => lim(S.y / NR),
      etat: () => [S.x, S.y, 0],
      lit: (p) => p && lim(p[1] / NR),
      restant: () => 45e3 + (NR - S.y) * 900,
      touche(k) {
        const m = {
          ArrowLeft: [-1, 0],
          q: [-1, 0],
          a: [-1, 0],
          ArrowRight: [1, 0],
          d: [1, 0],
          ArrowUp: [0, 1],
          z: [0, 1],
          w: [0, 1],
          " ": [0, 1],
          ArrowDown: [0, -1],
          s: [0, -1],
        }[k];
        if (m) bouge(...m);
      },
      action(clic) {
        if (!clic || !A.souris) return;
        const K = cam(),
          [x, y] = P(K, S.vx, S.vy),
          dx = A.souris[0] - x,
          dy = y - A.souris[1];
        if (Math.abs(dx) > Math.abs(dy) * 1.2) bouge(Math.sign(dx), 0);
        else bouge(0, dy < -K.u * 0.5 ? -1 : 1);
      },
      pas(t, d) {
        vit = t;
        S.cd = Math.max(0, S.cd - d);
        S.ko = Math.max(0, S.ko - d);
        S.se = Math.max(0, S.se - d);
        S.vx += (S.x - S.vx) * Math.min(1, d * 22);
        S.vy += (S.y - S.vy) * Math.min(1, d * 22);
        if (S.fini || S.ko > 0) return;
        const R0 = RG[S.y];
        if (
          (R0.k == "flux" && obst(R0, t).some((a) => S.x + 0.36 > a - R0.l * 0.5 && S.x - 0.36 < a + R0.l * 0.5)) ||
          (R0.k == "porte" && !libre(S.x, S.y, t))
        ) {
          S.ko = 0.75;
          o.son("refus");
          let y = Math.max(0, S.y - 1);
          while (y > 0 && RG[y].k != "hall") y--;
          S.y = y;
          S.x = 5;
        }
      },
      dessine(t, adv) {
        const W = A.W,
          H = A.H,
          c = A.c,
          K = cam(),
          u = K.u,
          X0 = K.x,
          X1 = K.x + NC * u;
        rect(0, 0, W, H, "#24365f"); /* les murs et les chambres de part et d'autre */
        for (let y = Math.max(-3, Math.floor(S.vy) - 3); y <= S.vy + (W < 700 ? Math.ceil(H / u) : 9); y++) {
          const [, Y] = P(K, 0, y),
            t0 = Y - u * 0.5;
          const R0 = RG[y];
          for (const s of [0, 1]) {
            const a = s ? X1 : 0,
              l = s ? W - X1 : X0;
            rect(a, t0, l, u + 1, ((y % 2) + 2) % 2 ? "#d8d2c0" : "#cfc8b4");
            if (R0?.k != "flux") {
              const k = [CI, J, "#4fae88", OR][(((y * 3 + s) % 4) + 4) % 4];
              rect(s ? a + u * 0.35 : X0 - u * 1.55, t0 + u * 0.12, u * 1.2, u * 0.76, "#b98a5a");
              rect(s ? a + u * 0.42 : X0 - u * 1.48, t0 + u * 0.18, u * 1.06, u * 0.64, k);
              rond(s ? a + u * 0.55 : X0 - u * 0.55, t0 + u * 0.5, u * 0.05, E0);
            } else {
              rect(s ? a : X0 - u * 0.6, t0 + u * 0.08, u * 0.6, u * 0.84, "#8b929b");
            }
          }
          if (!R0) {
            rect(X0, t0, NC * u, u + 1, "#e6e2d6");
            continue;
          }
          if (R0.k == "hall") {
            rect(X0, t0, NC * u, u + 1, "#e9dfc6");
            for (let i = 0; i < NC; i++) if ((i + y) % 2) rect(X0 + i * u, t0, u, u + 1, "#e1d5b7");
            for (const x of R0.pl) {
              const [a, b] = P(K, x, y);
              rect(a - u * 0.2, b, u * 0.4, u * 0.3, "#b5532f");
              rond(a - u * 0.12, b - u * 0.12, u * 0.22, "#2f8a63");
              rond(a + u * 0.14, b - u * 0.16, u * 0.2, "#4fae88");
              rond(a, b - u * 0.32, u * 0.19, "#6bbf8b");
            }
            if (y % 5 == 0 && y > 0 && y < NR)
              texte(
                ["Radiologie", "Cardiologie", "Pédiatrie", "Laboratoire", "Maternité", "Réadaptation"][y / 5 - 1] || "",
                X0 + u * 0.2,
                t0 + u * 0.24,
                u * 0.26,
                N,
              );
          } else if (R0.k == "porte") {
            rect(X0, t0, NC * u, u + 1, "#7f8792");
            rect(X0, t0, NC * u, u * 0.1, "#5e6570");
            for (const q of R0.tr) {
              const [a] = P(K, q[0], y),
                op = ouvert(R0, q, t),
                z = ((t + R0.ph + q[2]) % R0.pe) / R0.pe,
                w = op ? Math.min(1, z * 9, (0.62 - z) * 9) : 0;
              rect(a - u * 0.46, t0, u * 0.92, u + 1, op || w ? "#f3e9c8" : "#4b525d");
              const L = u * 0.45 * (1 - w);
              rect(a - u * 0.45, t0 + u * 0.1, L, u * 0.9, "#c3cad2");
              rect(a + u * 0.45 - L, t0 + u * 0.1, L, u * 0.9, "#c3cad2");
              rond(a, t0 + u * 0.05, u * 0.07, q[1] ? (op && z < 0.45 ? "#4fd08a" : op ? J : R) : "#33373d");
              if (!q[1]) texte("En panne", a, t0 + u * 0.55, u * 0.17, E0, "center");
            }
          } else {
            rect(X0, t0, NC * u, u + 1, "#cfe0e4");
            rect(X0, t0, NC * u, 3, "#a9c3ca");
            for (let i = 0; i < NC; i += 2) rect(X0 + (i + 0.6) * u, t0 + u * 0.47, u * 0.7, u * 0.06, "#a9c3ca");
            c.save();
            c.beginPath();
            c.rect(X0 - u * 0.6, t0, NC * u + u * 1.2, u + 1);
            c.clip();
            const s = Math.sign(R0.v);
            obst(R0, t).forEach((a, i) => {
              const [x, b] = P(K, a, y),
                l = R0.l * u;
              ell(x, b + u * 0.36, l * 0.46, u * 0.09, "rgba(0,0,0,.2)");
              if (R0.t == "lit") {
                for (const e of [-0.36, 0.36]) rond(x + e * l, b + u * 0.32, u * 0.08, E0);
                rect(x - l * 0.45, b - u * 0.02, l * 0.9, u * 0.26, "#8d9197");
                rect(x - l * 0.46, b - u * 0.2, l * 0.92, u * 0.22, "#fff");
                rect(x - l * 0.2 * (s > 0 ? 1 : 1.3), b - u * 0.24, l * 0.6, u * 0.26, [CI, J, "#f2a7c0"][i % 3]);
                rond(x + s * l * 0.33, b - u * 0.28, u * 0.13, PEAU[i % 4]);
              } else if (R0.t == "repas") {
                for (const e of [-0.34, 0.34]) rond(x + e * l, b + u * 0.34, u * 0.07, E0);
                rect(x - l * 0.44, b - u * 0.4, l * 0.88, u * 0.68, "#c3cad2");
                for (let k = 0; k < 3; k++)
                  for (let j = 0; j < 3; j++) {
                    rect(x - l * 0.38 + k * l * 0.26, b - u * 0.34 + j * u * 0.2, l * 0.22, u * 0.15, "#7f8792");
                    rect(
                      x - l * 0.35 + k * l * 0.26,
                      b - u * 0.3 + j * u * 0.2,
                      l * 0.1,
                      u * 0.07,
                      [R, V, J][(k + j) % 3],
                    );
                  }
              } else if (R0.t == "robot") {
                rect(x - l * 0.42, b - u * 0.26, l * 0.84, u * 0.54, N);
                rect(x - l * 0.42, b - u * 0.34, l * 0.84, u * 0.1, "#fff");
                rond(x + s * l * 0.2, b - u * 0.04, u * 0.07, "#8ff0c0");
                rond(x + s * l * 0.38, b - u * 0.04, u * 0.07, "#8ff0c0");
                rect(x - 2, b - u * 0.56, 4, u * 0.24, E0);
                rond(x, b - u * 0.58, u * 0.06, ((t * 3) | 0) % 2 ? J : R);
              } else if (R0.t == "menage") {
                rect(x - l * 0.4, b - u * 0.18, l * 0.8, u * 0.46, J);
                rect(x - l * 0.44, b + u * 0.2, l * 0.88, u * 0.12, E0);
                rect(x - l * 0.1, b - u * 0.52, u * 0.24, u * 0.36, V);
                rond(x + u * 0.03, b - u * 0.6, u * 0.12, PEAU[(i + 2) % 4]);
                c.globalAlpha = 0.4;
                rect(x - s * l * 0.45 - (s > 0 ? l * 0.8 : 0), b + u * 0.24, l * 0.8, u * 0.07, "#8fc7ea");
                c.globalAlpha = 1;
              } else
                for (let k = 0; k < 3; k++) {
                  const X = x + (k - 1) * l * 0.3,
                    h = [0.9, 1.05, 0.62][k],
                    q = Math.abs(Math.sin(t * 7 + k * 2)) * u * 0.05,
                    co = [R, N, J][(k + i) % 3];
                  rect(X - u * 0.1, b + u * 0.04 - q * 0.2, u * 0.08, u * 0.28, E0);
                  rect(X + u * 0.03, b + u * 0.04 - q * 0.2, u * 0.08, u * 0.28, E0);
                  rect(X - u * 0.14, b + u * 0.08 - u * 0.34 * h - q, u * 0.28, u * 0.34 * h, co);
                  rond(X, b - u * 0.02 - u * 0.36 * h - q, u * 0.13, PEAU[(i + k) % 4]);
                  c.fillStyle = CHE[(k + i) % 5];
                  c.beginPath();
                  c.arc(X, b - u * 0.04 - u * 0.36 * h - q, u * 0.135, Math.PI, 0);
                  c.fill();
                }
            });
            c.restore();
          }
          if (y == NR) {
            const [a, b] = P(K, 5, y);
            rect(X0, t0 - u * 0.2, NC * u, u * 0.2, V);
            texte("Arrivée", W / 2, t0 + u * 0.42, u * 0.42, V, "center");
          }
          if (adv && Math.round(adv[1]) == y && (adv[1] != S.y || adv[0] != S.x)) {
            const [a, b] = P(K, adv[0], adv[1]);
            lit(a, b, u, t, "#b8b2a6", 0.5);
          }
        }
        const [x, y] = P(K, S.vx, S.vy),
          z = S.se > 0 ? Math.sin(S.se * 60) * u * 0.06 : 0;
        if (!(S.ko > 0 && ((t * 12) | 0) % 2)) lit(x + z, y, u, t, R);
        if (S.ko > 0) texte("Pardon !", x, y - u * 0.8, u * 0.42, R, "center");
      },
      gens() {},
    };
  }
  return { mass, tri, coul };
}
