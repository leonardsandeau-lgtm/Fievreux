/* L'écran des mini-jeux : une toile en deux dimensions par-dessus la carte. Le décor, l'heure et le temps qu'il fait changent à chaque fois. */
import { jeux2 } from "./arcade2.js";
const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  mix = (a, b, t) => a + (b - a) * t;
const N = "#14255e",
  J = "#f0b81f",
  R = "#c62828",
  V = "#1b7f56",
  B = "#efece3",
  E0 = "#262624",
  CI = "#7fb0d8";
const alea = (s) => {
  let a = (s * 2654435761) >>> 0 || 7;
  return () => {
    a ^= a << 13;
    a >>>= 0;
    a ^= a >>> 17;
    a ^= a << 5;
    a >>>= 0;
    return a / 4294967296;
  };
};
export function arcade(o) {
  let toile = null,
    c = null,
    jeu = null,
    cle = "",
    W = 0,
    H = 0,
    souris = null,
    touches = {},
    der = 0,
    envT = 0,
    t0 = 0,
    dernier = null;
  const T = { g: ["ArrowLeft", "q", "Q", "a", "A"], d: ["ArrowRight", "d", "D"] };
  const bas = (e) => {
      if (!jeu) return;
      touches[e.key] = 1;
      if (e.key == " " && !e.repeat) jeu.action?.();
      if (!e.repeat) jeu.touche?.(e.key.length == 1 ? e.key.toLowerCase() : e.key);
      if (!e.metaKey && !e.ctrlKey) {
        e.stopImmediatePropagation();
        e.preventDefault();
      }
    },
    haut = (e) => {
      delete touches[e.key];
    },
    bouge = (e) => {
      souris = [e.clientX, e.clientY];
      if (e.type == "pointerdown") jeu?.action?.(1);
    };
  const taille = () => {
    const p = Math.min(2, devicePixelRatio || 1);
    W = innerWidth;
    H = innerHeight;
    toile.width = W * p;
    toile.height = H * p;
    c.setTransform(p, 0, 0, p, 0, 0);
  };
  function ouvre(m) {
    if (!toile) {
      toile = document.createElement("canvas");
      toile.className = "arcade";
      toile.setAttribute("role", "img");
    }
    document.body.append(toile);
    c = toile.getContext("2d");
    taille();
    cle = m.i;
    souris = null;
    touches = {};
    jeu = ({ feu, ambu, ...AU }[m.k] || ambu)(m.g);
    t0 = performance.now() + 3000;
    der = 0;
    dernier = null;
    toile.setAttribute("aria-label", o.regle(m).t);
    addEventListener("keydown", bas, true);
    addEventListener("keyup", haut, true);
    addEventListener("resize", taille);
    toile.addEventListener("pointermove", bouge);
    toile.addEventListener("pointerdown", bouge);
  }
  function ferme() {
    if (!jeu) return;
    jeu = null;
    cle = "";
    toile.remove();
    removeEventListener("keydown", bas, true);
    removeEventListener("keyup", haut, true);
    removeEventListener("resize", taille);
  }
  /* ---------- dessin commun */
  const rect = (x, y, l, h, k) => {
      c.fillStyle = k;
      c.fillRect(x, y, l, h);
    },
    rond = (x, y, r, k) => {
      c.fillStyle = k;
      c.beginPath();
      c.arc(x, y, Math.max(0, r), 0, 7);
      c.fill();
    },
    poly = (p, k) => {
      c.fillStyle = k;
      c.beginPath();
      p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.closePath();
      c.fill();
    },
    texte = (s, x, y, t, k, al = "left", g = 800, f = "Jost") => {
      c.font = `${g} ${t}px ${f},sans-serif`;
      c.textAlign = al;
      c.textBaseline = "middle";
      c.fillStyle = k;
      c.fillText(s, x, y);
    };
  const nuage = (x, y, s, k) => {
    for (const [a, b, r] of [
      [0, 0, 30],
      [34, -12, 38],
      [74, 0, 28],
      [36, 10, 34],
    ])
      rond(x + a * s, y + b * s, r * s, k);
  };
  const pluie = (t, n = 140) => {
    c.strokeStyle = "rgba(235,242,250,.5)";
    c.lineWidth = 2;
    c.beginPath();
    for (let i = 0; i < n; i++) {
      const x = ((i * 97.3 + t * 160) % (W + 80)) - 40,
        y = ((i * 61.7 + t * (900 + (i % 5) * 60)) % (H + 60)) - 30;
      c.moveTo(x, y);
      c.lineTo(x - 5, y + 22);
    }
    c.stroke();
  };

  const AU = jeux2({
    rect,
    rond,
    poly,
    texte,
    nuage,
    alea,
    lim,
    mix,
    o,
    get W() {
      return W;
    },
    get H() {
      return H;
    },
    get c() {
      return c;
    },
    get souris() {
      return souris;
    },
    temps: () => (cle == "e" ? null : (performance.now() - t0) / 1e3),
  });
  /* ---------- la course d'ambulances, vue du ciel */
  function ambu(g) {
    const r = alea(g + 11),
      L = 820,
      DL = 9.4,
      f = [r() * 6, r() * 6, r() * 6],
      moment = ["jour", "soir", "nuit"][Math.floor(r() * 3)],
      mouille = r() < 0.35;
    const ax = (y) => {
      const k = lim(y / 70) * lim((L + 60 - y) / 110);
      return k * (13 * Math.sin(y * 0.017 + f[0]) + 7 * Math.sin(y * 0.036 + f[1]) + 2.5 * Math.sin(y * 0.071 + f[2]));
    };
    const PAL = {
      jour: { sol: "#d9cfb4", herbe: "#7fae62", route: "#6d6e73", trot: "#c9c5b8" },
      soir: { sol: "#cf9f78", herbe: "#7b8b56", route: "#5e5663", trot: "#b99a8b" },
      nuit: { sol: "#3a4567", herbe: "#33573f", route: "#33374c", trot: "#59607d" },
    }[moment];
    const murs = ["#e2a33c", "#c8553d", "#e9dfc6", "#5d8aa8", "#b9c4a4", "#d98c6a", "#8d6a9f"],
      toits = ["#b5452c", "#7c8792", "#d8d2c0", "#3f6a5c", "#a5573a"];
    const mai = [],
      arb = [],
      lamp = [];
    for (const s of [-1, 1])
      for (let y = -60; y < L + 130;) {
        const w = 11 + r() * 10;
        if (r() < 0.14 && y > 40) {
          for (let i = 0; i < 5; i++) arb.push([s, 17 + r() * 18, y + r() * w, 1.6 + r() * 1.7]);
          mai.push({ s, y, w, parc: 1 });
        } else
          mai.push({
            s,
            y,
            w: w - 1.2,
            p: 9 + r() * 9,
            h: 3 + r() * (r() < 0.2 ? 16 : 8),
            m: murs[Math.floor(r() * 7)],
            t: toits[Math.floor(r() * 5)],
            pt: r() < 0.45,
            cl: r(),
          });
        y += w;
      }
    for (let y = -20; y < L + 60; y += 19)
      for (const s of [-1, 1]) {
        if (r() < 0.55) arb.push([s, 12.6, y + r() * 4, 1.3 + r() * 0.5]);
        lamp.push([s, 11.4, y + 9]);
      }
    arb.sort((a, b) => b[2] - a[2]);
    const CL = ["#c62828", "#e9e4d6", "#27539a", "#f0b81f", "#3e8e6b", "#8e5ea2", "#2e2e2c"],
      aut = [];
    for (let y = 62; y < L - 60; y += 15 + r() * 15) {
      const v = r() < 0.22 ? 0 : 7 + r() * 5;
      aut.push({
        y0: y,
        x0: [-6.6, -2.2, 2.2, 6.6][Math.floor(r() * 4)],
        v,
        c: CL[Math.floor(r() * 7)],
        l: r() < 0.16 ? 8.4 : 4.3,
        e: 0,
        h: 0,
      });
    }
    const cones = [],
      oies = [];
    for (const y of [190 + r() * 40, 470 + r() * 60]) {
      const s = r() < 0.5 ? -1 : 1;
      for (let i = 0; i < 7; i++) cones.push({ x: s * (9 - i * 0.95), y: y + i * 2.6, h: 0, r: 0 });
    }
    for (const y of [330 + r() * 50, 640 + r() * 50]) oies.push({ y, s: r() < 0.5 ? -1 : 1, h: 0 });
    const S = { x: 0, y: 0, v: 0, vx: 0, a: 0, si: 3, st: 0, choc: 0, fini: 0 };
    let vit = 0;
    const cam = () => {
      const u = Math.min(W / 56, H / 62);
      return { u, cx: ax(S.y + 10) * 0.75 + S.x * 0.25, cy: S.y };
    };
    let K;
    const pr = (x, y, z = 0) => {
      const s = 1 + z * 0.021;
      return [W / 2 + (x - K.cx) * K.u * s, H * 0.74 - (y - K.cy) * K.u * s];
    };
    const boite = (x, y, l, L2, h, a, k, k2, z = 0) => {
      const q = [
          [-l / 2, -L2 / 2],
          [l / 2, -L2 / 2],
          [l / 2, L2 / 2],
          [-l / 2, L2 / 2],
        ].map(([a0, b0]) => [x + a0 * Math.cos(a) + b0 * Math.sin(a), y - a0 * Math.sin(a) + b0 * Math.cos(a)]),
        b = q.map((p) => pr(p[0], p[1], z)),
        t = q.map((p) => pr(p[0], p[1], z + h));
      for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4;
        poly([b[i], b[j], t[j], t[i]], k2);
      }
      poly(t, k);
      return t;
    };
    const assombrit = (h, f0) => {
      const n = parseInt(h.slice(1), 16),
        q = (v) => Math.round(v * f0);
      return `rgb(${q(n >> 16)},${q((n >> 8) & 255)},${q(n & 255)})`;
    };
    const J0 = moment == "nuit" ? 0.5 : moment == "soir" ? 0.86 : 1,
      T0 = (h, f0 = 1) => assombrit(h, f0 * J0);
    const auto = (x, y, a, co, l) => {
      boite(x + 0.35, y - 0.35, 2, l, 0.02, a, "rgba(0,0,0,.25)", "rgba(0,0,0,0)");
      for (const e of l > 6 ? [-0.33, 0, 0.33] : [-0.3, 0.3])
        boite(x + e * l * Math.sin(a), y + e * l * Math.cos(a), 2.2, 0.8, 0.6, a, E0, E0);
      boite(x, y, 2, l, 1, a, T0(co), T0(co, 0.72), 0.3);
      if (l > 6) {
        boite(x - 0.7 * Math.sin(a), y - 0.7 * Math.cos(a), 2.1, l - 2.2, 1.9, a, T0("#e9e4d6"), T0("#b9b4a6"), 0.6);
      } else {
        boite(x - 0.2 * Math.sin(a), y - 0.2 * Math.cos(a), 1.75, l * 0.5, 0.8, a, T0(co, 1.0), "#2d4258", 1.2);
      }
      for (const s of [-0.7, 0.7]) {
        const p = pr(x + s * Math.cos(a) - (l / 2) * Math.sin(a), y - s * Math.sin(a) - (l / 2) * Math.cos(a), 0.9);
        rond(p[0], p[1], K.u * 0.2, "#e5382c");
      }
    };
    const samu = (x, y, a, al, on, t, co) => {
      c.globalAlpha = al;
      boite(x + 0.4, y - 0.4, 2.3, 5.6, 0.02, a, "rgba(0,0,0,.28)", "rgba(0,0,0,0)");
      for (const e of [-1.7, 1.7]) boite(x + e * Math.sin(a), y + e * Math.cos(a), 2.45, 0.95, 0.6, a, E0, E0);
      boite(x, y, 2.2, 5.6, 0.9, a, "#f4f2ea", co, 0.3);
      boite(x - 0.75 * Math.sin(a), y - 0.75 * Math.cos(a), 2.2, 4.1, 1.7, a, "#ffffff", "#cfd3d6", 1.1);
      const f1 = 2.0;
      boite(x + f1 * Math.sin(a), y + f1 * Math.cos(a), 1.9, 1.1, 0.75, a, "#33506e", "#33506e", 1.1);
      const m = (u0, v0) => pr(x + u0 * Math.cos(a) + v0 * Math.sin(a), y - u0 * Math.sin(a) + v0 * Math.cos(a), 2.82);
      poly([m(-0.3, -2), m(0.3, -2), m(0.3, -0.2), m(-0.3, -0.2)], co);
      poly([m(-0.9, -1.4), m(0.9, -1.4), m(0.9, -0.8), m(-0.9, -0.8)], co);
      const b = ((t * 7) | 0) % 2;
      for (const s of [-1, 1]) {
        const p = m(s * 0.7, 0.9),
          l = on ? (b ? s > 0 : s < 0) : 0;
        if (l) {
          c.globalAlpha = al * 0.28;
          rond(p[0], p[1], K.u * 3.4, "#6db4ff");
        }
        c.globalAlpha = al;
        rond(p[0], p[1], K.u * 0.34, l ? "#e8f5ff" : "#2f7fd6");
      }
      c.globalAlpha = 1;
    };
    return {
      fini: () => S.fini,
      part: () => lim(S.y / L),
      etat: () => [+S.x.toFixed(2), +S.y.toFixed(1), +S.a.toFixed(2)],
      lit: (p) => p && lim(p[1] / L),
      restant: () => 45e3 + (L - S.y) * 40,
      action(clic) {
        if (clic || S.fini || S.st > 0 || !S.si || vit <= 0) return;
        S.si--;
        S.st = 2.4;
        o.son("sirene");
      },
      pas(t, d) {
        vit = t;
        if (S.fini) {
          S.y += S.v * d;
          S.v *= Math.exp(-2.2 * d);
          return;
        }
        const c0 = ax(S.y);
        let k = (T.d.some((x) => touches[x]) ? 1 : 0) - (T.g.some((x) => touches[x]) ? 1 : 0);
        if (k) souris = null;
        else if (souris) {
          K = cam();
          k = lim(((souris[0] - W / 2) / K.u + K.cx - S.x) / 2.6, -1, 1);
        }
        const ad = mouille ? 3.2 : 7;
        S.vx += (k * 19 * (0.35 + 0.65 * lim(S.v / 20)) - S.vx) * Math.min(1, d * ad);
        const hors = Math.abs(S.x - c0) > DL - 0.8;
        S.v += ((hors ? 11 : S.st > 0 ? 34 : 29) - S.v) * Math.min(1, d * (hors ? 3.2 : 1.15));
        S.x += S.vx * d;
        S.y += S.v * d;
        S.x = lim(S.x, c0 - DL - 1.6, c0 + DL + 1.6);
        const pente = (ax(S.y + 1) - ax(S.y - 1)) / 2;
        S.x += pente * S.v * d * 0.55;
        S.a = Math.atan2(S.vx + pente * S.v * 0.55, Math.max(9, S.v)) * 0.8;
        S.st = Math.max(0, S.st - d);
        S.choc = Math.max(0, S.choc - d);
        const heurte = (o0, f0) => {
          o0.h = 1;
          S.v *= f0;
          S.choc = 0.35;
          o.son("refus");
        };
        for (const a of aut) {
          const y = a.y0 + a.v * t;
          a.y = y;
          a.x = ax(y) + a.x0 + a.e;
          const dy = y - S.y;
          if (S.st > 0 && dy > 0 && dy < 58) a.e += ((a.x0 > 0 ? 8.7 : -8.7) - a.x0 - a.e) * Math.min(1, d * 3.2);
          if (!a.h && Math.abs(dy) < (a.l + 5.2) / 2 && Math.abs(a.x - S.x) < 2.05) {
            heurte(a, 0.34);
            a.k = Math.sign(a.x - S.x) || 1;
          }
          if (a.h) {
            a.h += d;
            a.e += (a.k || 1) * d * Math.max(0, 5 - a.h * 4);
          }
        }
        for (const q of cones)
          if (!q.h && Math.abs(q.y - S.y) < 2.8 && Math.abs(ax(q.y) + q.x - S.x) < 1.4) {
            heurte(q, 0.86);
            q.k = (Math.sign(q.x + ax(q.y) - S.x) || 1) * 9;
          }
        for (const q of cones)
          if (q.h && q.h < 2) {
            q.h += d;
            q.x += q.k * d;
            q.y += 22 * d * Math.max(0, 1.4 - q.h);
            q.r += d * 14;
          }
        for (const q of oies)
          if (!q.h && Math.abs(q.y - S.y) < 3) {
            heurte(q, 0.62);
            o.son("carte");
          } else if (q.h) q.h += d;
        if (S.y >= L) S.fini = t;
      },
      dessine(t, adv) {
        K = cam();
        if (S.choc > 0 && !o.calme()) {
          K.cx += Math.sin(t * 70) * S.choc * 0.9;
        }
        const y0 = S.y - 26,
          y1 = S.y + (H * 0.74) / K.u + 14;
        rect(0, 0, W, H, PAL.sol);
        const bande = (a, b, k) => {
          const g0 = [],
            d0 = [];
          for (let y = y0; y <= y1; y += 2.5) {
            g0.push(pr(ax(y) + a, y));
            d0.unshift(pr(ax(y) + b, y));
          }
          poly([...g0, ...d0], k);
        };
        bande(-34, 34, PAL.herbe);
        bande(-DL - 3.4, DL + 3.4, PAL.trot);
        bande(-DL, DL, PAL.route);
        bande(-DL + 0.25, -DL + 0.5, "rgba(255,255,255,.7)");
        bande(DL - 0.5, DL - 0.25, "rgba(255,255,255,.7)");
        for (const x of [-4.4, 0, 4.4])
          for (let y = Math.floor(y0 / 7) * 7; y < y1; y += 7)
            poly(
              [
                pr(ax(y) + x - 0.12, y),
                pr(ax(y) + x + 0.12, y),
                pr(ax(y + 3) + x + 0.12, y + 3),
                pr(ax(y + 3) + x - 0.12, y + 3),
              ],
              "rgba(255,255,255,.6)",
            );
        for (const y of [118, 268, 415, 560, 706])
          if (y > y0 && y < y1)
            for (let x = -8.4; x < 9; x += 1.75)
              poly(
                [pr(ax(y) + x, y), pr(ax(y) + x + 0.9, y), pr(ax(y) + x + 0.9, y + 3.2), pr(ax(y) + x, y + 3.2)],
                "rgba(255,255,255,.82)",
              );
        if (L < y1) {
          for (let i = 0; i < 12; i++)
            for (let j = 0; j < 2; j++)
              poly(
                [
                  [0, 0],
                  [1, 0],
                  [1, 1],
                  [0, 1],
                ].map(([a, b]) => pr(ax(L) - DL + ((i + a) * DL) / 6, L + (j + b) * 1.5)),
                (i + j) % 2 ? "#fff" : R,
              );
        }
        if (mouille)
          for (let i = 0; i < 26; i++) {
            const y = (i * 37) % L;
            if (y > y0 && y < y1) {
              const p = pr(ax(y) + ((i * 5.3) % 15) - 7.5, y);
              c.save();
              c.translate(p[0], p[1]);
              c.scale(1.9, 0.8);
              rond(0, 0, K.u * 1.1, "rgba(170,200,230,.22)");
              c.restore();
            }
          }
        for (const q of oies)
          if (q.y > y0 && q.y < y1)
            for (let i = 0; i < 6; i++) {
              const x0 = lim(((t * 1.5 + i * 1.7 + 3) % 22) - 11, -10.5, 10.5) * q.s,
                f0 = q.h ? q.h * 9 : 0,
                z = q.h ? Math.min(12, q.h * 13) : 0,
                x = ax(q.y) + x0 + (i - 2.5) * f0 * 0.5,
                y = q.y + f0,
                p = pr(x, y, z + 0.6);
              if (q.h > 1.6) continue;
              const b = Math.sin(t * (q.h ? 26 : 9) + i);
              rond(p[0], p[1], K.u * 0.62, "#fff");
              rond(p[0] + q.s * K.u * 0.62, p[1] - K.u * 0.3, K.u * 0.3, "#fff");
              rond(p[0] + q.s * K.u * 0.95, p[1] - K.u * 0.28, K.u * 0.15, "#ef8a1d");
              if (q.h)
                for (const s of [-1, 1])
                  poly(
                    [
                      [p[0], p[1]],
                      [p[0] + s * K.u * 1.5, p[1] + b * K.u * 0.7],
                      [p[0] + s * K.u * 0.4, p[1] + K.u * 0.5],
                    ],
                    "#e4e4df",
                  );
            }
        for (const q of cones)
          if (q.y > y0 && q.y < y1 && q.h < 2) {
            const x = q.h ? ax(q.y) + q.x : ax(q.y) + q.x,
              b = pr(x, q.y),
              z = pr(x + Math.sin(q.r) * 1.1, q.y + Math.cos(q.r) * 0.1, 1.7);
            rond(b[0], b[1], K.u * 0.62, "#d9571e");
            rond(mix(b[0], z[0], 0.5), mix(b[1], z[1], 0.5), K.u * 0.4, "#fff");
            rond(z[0], z[1], K.u * 0.22, "#d9571e");
          }
        const V0 = [];
        for (const a of aut)
          if (a.y > y0 - 6 && a.y < y1 + 6)
            V0.push([
              a.y,
              () =>
                auto(
                  a.x,
                  a.y,
                  (a.h ? (a.k || 1) * lim(a.h * 1.5, 0, 0.6) : 0) + Math.atan((ax(a.y + 1) - ax(a.y - 1)) / 2),
                  a.c,
                  a.l,
                ),
            ]);
        if (adv) V0.push([adv[1], () => samu(adv[0], adv[1], adv[2] || 0, 0.55, 1, t + 0.4, N)]);
        V0.push([S.y, () => samu(S.x, S.y, S.a, 1, 1, t, R)]);
        V0.sort((a, b) => b[0] - a[0]).forEach((v) => v[1]());
        if (S.st > 0) {
          const p = pr(S.x, S.y + 3);
          c.strokeStyle = "#bfe0ff";
          c.lineWidth = 4;
          for (let i = 0; i < 3; i++) {
            const q = (t * 1.6 + i / 3) % 1;
            c.globalAlpha = 1 - q;
            c.beginPath();
            c.arc(p[0], p[1], K.u * (3 + q * 26), -2.3, -0.84);
            c.stroke();
          }
          c.globalAlpha = 1;
        }
        /* les bords : maisons, arbres, lampadaires, du plus loin au plus près */
        const D0 = [];
        for (const m of mai) if (m.y + m.w > y0 && m.y < y1 + 8) D0.push([m.y + m.w / 2, () => maison(m)]);
        for (const [s, x, y, q] of arb)
          if (y > y0 && y < y1 + 4)
            D0.push([
              y,
              () => {
                const X0 = ax(y) + s * x,
                  p = pr(X0, y),
                  z = pr(X0, y, 3.4);
                c.strokeStyle = T0("#6b4a2f");
                c.lineWidth = K.u * 0.4;
                c.beginPath();
                c.moveTo(...p);
                c.lineTo(...z);
                c.stroke();
                const k =
                  moment == "soir"
                    ? ["#8a8f3f", "#a9a64c"]
                    : moment == "nuit"
                      ? ["#234a38", "#2f6148"]
                      : ["#4e8c46", "#6bab57"];
                rond(z[0], z[1], K.u * q, k[0]);
                rond(z[0] - K.u * q * 0.25, z[1] - K.u * q * 0.3, K.u * q * 0.68, k[1]);
              },
            ]);
        for (const [s, x, y] of lamp)
          if (y > y0 && y < y1 + 4)
            D0.push([
              y,
              () => {
                const X0 = ax(y) + s * x,
                  p = pr(X0, y),
                  z = pr(X0 - s * 0.9, y, 5.4);
                c.strokeStyle = "#2f2f33";
                c.lineWidth = K.u * 0.18;
                c.beginPath();
                c.moveTo(...p);
                c.lineTo(...z);
                c.stroke();
                if (moment != "jour") {
                  c.globalAlpha = 0.1;
                  rond(...pr(X0 - s * 2.6, y), K.u * 3.8, "#ffd98a");
                  c.globalAlpha = 1;
                }
                rond(z[0], z[1], K.u * 0.34, moment == "jour" ? "#e9e4d6" : "#fff1c4");
              },
            ]);
        D0.sort((a, b) => b[0] - a[0]).forEach((v) => v[1]());
        if (L + 8 < y1) {
          const y = L + 14,
            X0 = ax(y);
          for (const s of [-1, 1]) boite(X0 + s * (DL + 1), y, 1.6, 3, 7, 0, T0("#e9e4d6"), T0("#c9c4b6"));
          const a = pr(X0 - DL - 2, y, 7),
            b = pr(X0 + DL + 2, y, 7);
          rect(a[0], a[1] - K.u * 4.4, b[0] - a[0], K.u * 4.4, R);
          texte("Urgences", W / 2 + (X0 - K.cx) * K.u * 1.147, a[1] - K.u * 2.1, K.u * 2.9, "#fff", "center");
        }
        if (mouille) pluie(t);
      },
      gens() {
        texte("Sirène", 28, H - 34, 20, "#fff");
        for (let i = 0; i < 3; i++) {
          rond(120 + i * 34, H - 35, 12, i < S.si ? "#6db4ff" : "rgba(255,255,255,.25)");
        }
      },
    };
    function maison(m) {
      const s = m.s,
        a = ax(m.y + m.w / 2),
        x = a + s * (14.6 + (m.parc ? 0 : m.p / 2));
      if (m.parc) return;
      const h = m.h,
        t = boite(x, m.y + m.w / 2, m.p, m.w, h, 0, T0(m.t), T0(m.m, 0.8)); /* la façade tournée vers la rue */
      const xf = x - (s * m.p) / 2,
        n = Math.max(1, Math.floor(m.w / 2.6)),
        e = Math.max(1, Math.floor(h / 3));
      poly([pr(xf, m.y, 0), pr(xf, m.y + m.w, 0), pr(xf, m.y + m.w, h), pr(xf, m.y, h)], T0(m.m));
      for (let i = 0; i < n; i++)
        for (let j = 0; j < e; j++) {
          const ya = m.y + ((i + 0.25) * m.w) / n,
            yb = m.y + ((i + 0.75) * m.w) / n,
            za = ((j + 0.28) * h) / e,
            zb = ((j + 0.8) * h) / e,
            al0 = (Math.sin(m.y * 7 + i * 3 + j * 11) + 1) / 2;
          poly(
            [pr(xf, ya, za), pr(xf, yb, za), pr(xf, yb, zb), pr(xf, ya, zb)],
            j == 0 && m.cl < 0.5 ? T0("#33506e") : moment == "jour" ? "#3c5a76" : al0 > 0.45 ? "#ffd479" : "#27324f",
          );
        }
      if (m.cl < 0.5) {
        const ya = m.y + 0.6,
          yb = m.y + m.w - 0.6,
          k = [R, V, N, J][Math.floor(m.cl * 8)];
        for (let i = 0; i < 6; i++) {
          const p = ya + ((yb - ya) * i) / 6,
            q = ya + ((yb - ya) * (i + 1)) / 6;
          poly(
            [pr(xf, p, 2.9), pr(xf, q, 2.9), pr(xf - s * 1.7, q, 2.3), pr(xf - s * 1.7, p, 2.3)],
            T0(i % 2 ? "#f4f0e2" : k),
          );
        }
      }
      if (m.pt) {
        const z = h + 2.6,
          A = pr(x, m.y, z),
          B0 = pr(x, m.y + m.w, z);
        poly([t[0], t[3], B0, A], T0(m.t, 0.86));
        poly([t[1], t[2], B0, A], T0(m.t, 1.05));
        const w = pr(x + m.p * 0.22, m.y + m.w * 0.7, z + 0.6);
        rect(w[0] - K.u * 0.6, w[1] - K.u * 0.6, K.u * 1.2, K.u * 1.2, T0("#8d4a35"));
      } else {
        boite(x + m.p * 0.15, m.y + m.w * 0.35, 2.4, 2.4, 1.3, 0, T0("#d8d2c0"), T0("#a9a493"), h);
        if (m.cl > 0.7) {
          const p = pr(x - m.p * 0.15, m.y + m.w * 0.7, h);
          rond(p[0], p[1], K.u * 1.5, T0("#6bab57"));
        }
      }
    }
  }

  /* ---------- l'exercice à la caserne : une tour d'entraînement, une lance, du vent */
  function feu(g) {
    const r = alea(g + 5),
      NB = 14,
      moment = ["jour", "soir", "nuit"][Math.floor(r() * 3)],
      CO = 4,
      ET = 5,
      ordre = [];
    {
      let av = -1;
      for (let i = 0; i < NB + 4; i++) {
        let k;
        do k = Math.floor(r() * CO * ET);
        while (k == av || ordre.slice(-4).includes(k));
        ordre.push(k);
        av = k;
      }
    }
    const p1 = r() * 6,
      p2 = r() * 6,
      vent = (t) => (Math.sin(t * 0.55 + p1) + 0.6 * Math.sin(t * 1.3 + p2)) * 330;
    const S = { f: [], i: 0, n: 0, g: [], va: [], fini: 0, em: 0 };
    const pousse = () => {
      if (S.i < NB) S.f.push({ k: ordre[S.i++], h: 0.35, n: 0 });
    };
    pousse();
    pousse();
    pousse();
    const geo = () => {
        const h = Math.min(H * 0.61, 720),
          l = h * 0.66,
          x = W * 0.64 - l / 2 + Math.min(80, W * 0.04),
          y = H * 0.86 - h;
        return { h, l, x, y, sol: H * 0.86, u: h / 700 };
      },
      fen = (k) => {
        const G = geo(),
          i = k % CO,
          j = Math.floor(k / CO);
        return [G.x + (G.l * (i + 0.5)) / CO, G.y + G.h * 0.1 + (G.h * 0.86 * (j + 0.5)) / ET];
      },
      bec = () => {
        const G = geo();
        return [Math.max(110, G.x - 330 * G.u), G.sol - 128 * G.u];
      };
    const vise = () => {
        const b = bec(),
          s = souris || [W * 0.5, H * 0.4];
        return Math.atan2(s[1] - b[1], Math.max(10, s[0] - b[0]));
      },
      CIEL = {
        jour: ["#8cc3e0", "#f4f0e2", "#7fae62", "#6b9a52"],
        soir: ["#eaa15f", "#ffd9a0", "#6d7a4a", "#59663d"],
        nuit: ["#1d2b57", "#3d4b80", "#2b4a3a", "#223c30"],
      }[moment];
    const br = (k) =>
      moment == "nuit" ? { "#d8d2c0": "#7d83a0", "#b9b2a0": "#646a88", "#c62828": "#8e2330" }[k] || k : k;
    return {
      fini: () => S.fini,
      part: () => S.n / NB,
      etat: () => S.n,
      lit: (p) => lim((p || 0) / NB),
      restant: () => 45e3 + (NB - S.n) * 1e3,
      pas(t, d) {
        const G = geo(),
          b = bec(),
          a = vise(),
          q = 1050 * Math.sqrt(G.u) * Math.sqrt(Math.max(1, W / 1440));
        S.a = a;
        if (!S.fini) {
          S.em += d * 85;
          while (S.em > 1) {
            S.em--;
            const e = a + (Math.random() - 0.5) * 0.045,
              v = q * (0.97 + Math.random() * 0.06);
            S.g.push([
              b[0] + Math.cos(a) * 62 * G.u,
              b[1] + Math.sin(a) * 62 * G.u,
              Math.cos(e) * v,
              Math.sin(e) * v,
              0,
            ]);
          }
        }
        const w = vent(t);
        for (const x of S.g) {
          x[4] += d;
          x[2] += w * d * G.u;
          x[3] += 820 * G.u * d;
          x[0] += x[2] * d;
          x[1] += x[3] * d;
          for (const f of S.f) {
            const [fx, fy] = fen(f.k);
            if (Math.hypot(x[0] - fx, x[1] - fy) < 40 * G.u) {
              f.h -= 0.034;
              x[4] = 9;
              if (Math.random() < 0.3) S.va.push([x[0], x[1], 0]);
              break;
            }
          }
        }
        S.g = S.g.filter((x) => x[4] < 3 && x[1] < G.sol + 10 && x[0] < W + 60);
        for (const f of S.f) {
          f.n += d;
          f.h = Math.min(1, f.h + d * 0.16);
        }
        const m = S.f.filter((f) => f.h <= 0);
        if (m.length) {
          S.f = S.f.filter((f) => f.h > 0);
          for (const f of m) {
            S.n++;
            o.son("pose");
            const [x, y] = fen(f.k);
            for (let i = 0; i < 8; i++) S.va.push([x + (Math.random() - 0.5) * 50, y + (Math.random() - 0.5) * 30, 0]);
            pousse();
          }
          if (S.n >= NB && !S.fini) S.fini = t;
        }
        for (const v of S.va) {
          v[2] += d;
          v[1] -= 60 * d;
          v[0] += w * 0.12 * d;
        }
        S.va = S.va.filter((v) => v[2] < 1.1);
      },
      dessine(t) {
        const G = geo(),
          u = G.u;
        rect(0, 0, W, H, CIEL[0]);
        rond(
          W * 0.2,
          H * (moment == "soir" ? 0.62 : 0.24),
          moment == "soir" ? 150 : 76,
          moment == "nuit" ? "#e9ecf5" : moment == "soir" ? "#f7c04a" : "#fbe38a",
        );
        if (moment == "nuit")
          for (let i = 0; i < 60; i++) rond((i * 173.7) % W, (i * 97.1) % (H * 0.55), 1 + (i % 3) * 0.6, "#cdd6f2");
        for (let i = 0; i < 4; i++)
          nuage(
            ((i * W * 0.31 + t * (vent(t) > 0 ? 14 : 9)) % (W + 300)) - 180,
            H * (0.12 + 0.09 * (i % 3)),
            0.8 + (i % 2) * 0.5,
            moment == "nuit" ? "#334274" : CIEL[1],
          );
        /* la ville au loin, puis la cour */
        for (let i = 0; i < 26; i++) {
          const h = 60 + ((i * 53) % 7) * 22,
            x = (i * W) / 25 - 20;
          rect(x, G.sol - h, W / 25 + 3, h, moment == "nuit" ? "#27376a" : moment == "soir" ? "#c47b57" : "#a7c6cf");
          for (let j = 0; j < h / 26 - 1; j++)
            rect(
              x + 12 + (i % 2) * 14,
              G.sol - h + 12 + j * 26,
              9,
              12,
              moment == "nuit" ? ((i + j) % 3 ? "#1f2d58" : "#ffd479") : "rgba(255,255,255,.35)",
            );
        }
        rect(0, G.sol - 8, W, H, CIEL[2]);
        rect(0, G.sol + 34 * u, W, H, moment == "nuit" ? "#3a405c" : "#8b8c90");
        for (let x = -40; x < W; x += 150) rect(x, G.sol + 88 * u, 80, 8, "rgba(255,255,255,.6)");
        /* la tour */
        rect(G.x - 14 * u, G.y - 26 * u, G.l + 28 * u, 26 * u, br("#c62828"));
        rect(G.x, G.y, G.l, G.h, br("#d8d2c0"));
        rect(G.x + G.l, G.y + 20 * u, 58 * u, G.h - 20 * u, br("#b9b2a0"));
        texte("École du feu", G.x + G.l / 2, G.y + 30 * u, 34 * u, moment == "nuit" ? "#e9e4d6" : N, "center");
        for (let j = 1; j <= ET; j++)
          rect(G.x, G.y + G.h * 0.1 + (G.h * 0.86 * j) / ET - 7 * u, G.l, 7 * u, br("#b9b2a0"));
        for (let j = 0; j < 16; j++) rect(G.x + G.l + 12 * u, G.y + 50 * u + j * 40 * u, 34 * u, 6 * u, "#7c7768");
        for (let k = 0; k < CO * ET; k++) {
          const [x, y] = fen(k),
            f = S.f.find((f) => f.k == k);
          rect(x - 34 * u, y - 46 * u, 68 * u, 92 * u, br("#b9b2a0"));
          rect(x - 28 * u, y - 40 * u, 56 * u, 80 * u, f ? "#5a2414" : "#2f3540");
          rect(x - 40 * u, y + 44 * u, 80 * u, 8 * u, "#efece3");
          if (f) {
            c.globalAlpha = 0.3;
            rond(x, y, (60 + Math.sin(t * 9 + k) * 5) * u * f.h + 14 * u, "#ff9b3d");
            c.globalAlpha = 1;
            const h = (34 + 62 * f.h) * u;
            for (const [e, k0, z] of [
              [1, "#e5482c", 1],
              [0.68, "#f59a2c", 0.8],
              [0.38, "#ffe07a", 0.55],
            ]) {
              const l = 30 * u * e,
                s = Math.sin(t * 11 + k * 3 + e * 4) * 9 * u + vent(t) * 0.03;
              c.fillStyle = k0;
              c.beginPath();
              c.moveTo(x - l, y + 40 * u);
              c.quadraticCurveTo(x - l * 1.35, y + 40 * u - h * z * 0.5, x + s - l * 0.2, y + 40 * u - h * z);
              c.quadraticCurveTo(x + l * 1.35, y + 40 * u - h * z * 0.5, x + l, y + 40 * u);
              c.fill();
            }
          }
        }
        /* le drapeau dit le vent */
        {
          const w = lim(vent(t) / 480, -1, 1),
            x = G.x + G.l / 2,
            y = G.y - 26 * u,
            h = 96 * u;
          rect(x - 3 * u, y - h, 6 * u, h, E0);
          const n = 9,
            l = 96 * u * w,
            p = [],
            q = [];
          for (let i = 0; i <= n; i++) {
            const o0 = Math.sin(t * 9 - i * 0.9) * 6 * u * Math.abs(w) * (i / n),
              dr = (((1 - Math.abs(w)) * i) / n) * 46 * u;
            p.push([x + (l * i) / n, y - h + o0 + dr]);
            q.unshift([x + (l * i) / n, y - h + 44 * u + o0 + dr]);
          }
          poly([...p, ...q], J);
        }
        /* le camion et l'équipe */
        {
          const b = bec(),
            x = b[0] - 84 * u,
            y = G.sol + 26 * u,
            cr = "#c62828";
          rect(x - 300 * u, y - 150 * u, 250 * u, 118 * u, cr);
          rect(x - 300 * u, y - 150 * u, 250 * u, 20 * u, "#f4f2ea");
          rect(x - 300 * u, y - 74 * u, 250 * u, 14 * u, J);
          rect(x - 372 * u, y - 128 * u, 72 * u, 96 * u, cr);
          rect(x - 364 * u, y - 120 * u, 46 * u, 40 * u, "#33506e");
          for (let i = 0; i < 3; i++) rect(x - 286 * u + i * 80 * u, y - 122 * u, 66 * u, 42 * u, "#e9e4d6");
          for (let i = 0; i < 9; i++) rect(x - 290 * u + i * 27 * u, y - 172 * u, 6 * u, 18 * u, "#8d9197");
          rect(x - 300 * u, y - 176 * u, 252 * u, 6 * u, "#8d9197");
          for (const e of [-330, -120]) {
            rond(x + e * u, y - 26 * u, 31 * u, E0);
            rond(x + e * u, y - 26 * u, 13 * u, "#b9b4a6");
          }
          rond(x - 336 * u, y - 136 * u, 9 * u, ((t * 6) | 0) % 2 ? "#bfe0ff" : "#2f7fd6");
          const [X0, Y0] = b,
            s0 = G.sol + 22 * u,
            a = S.a || 0;
          c.strokeStyle = "#e9dfc6";
          c.lineWidth = 13 * u;
          c.lineCap = "round";
          c.beginPath();
          c.moveTo(x - 60 * u, y - 60 * u);
          c.bezierCurveTo(x - 20 * u, s0 + 20 * u, X0 - 70 * u, s0 + 6 * u, X0 - 26 * u, Y0 + 34 * u);
          c.lineTo(X0, Y0);
          c.stroke();
          const pomp = (px, k) => {
            rect(px - 19 * u, s0 - 52 * u, 15 * u, 52 * u, "#1d2a52");
            rect(px + 4 * u, s0 - 52 * u, 15 * u, 52 * u, "#1d2a52");
            rect(px - 22 * u, s0 - 6 * u, 24 * u, 10 * u, E0);
            rect(px + 2 * u, s0 - 6 * u, 24 * u, 10 * u, E0);
            rect(px - 25 * u, s0 - 122 * u, 50 * u, 76 * u, "#1d2a52");
            rect(px - 25 * u, s0 - 92 * u, 50 * u, 8 * u, J);
            rect(px - 25 * u, s0 - 66 * u, 50 * u, 8 * u, J);
            rond(px, s0 - 140 * u, 19 * u, k);
            c.fillStyle = "#e2e4e6";
            c.beginPath();
            c.arc(px, s0 - 144 * u, 24 * u, Math.PI, 0);
            c.fill();
            rect(px - 28 * u, s0 - 146 * u, 60 * u, 7 * u, "#c9ccd0");
          };
          pomp(X0 - 88 * u, "#8d5a3a");
          pomp(X0 - 16 * u, "#eec1a0");
          c.strokeStyle = "#1d2a52";
          c.lineWidth = 15 * u;
          for (const d of [-16, -88]) {
            c.beginPath();
            c.moveTo(X0 + d * u, s0 - 106 * u);
            c.lineTo(X0 + (d > -20 ? 22 : -52) * u * Math.cos(a), Y0 + (d > -20 ? 22 : -40) * u * Math.sin(a));
            c.stroke();
          }
          c.save();
          c.translate(X0, Y0);
          c.rotate(a);
          rect(-34 * u, -7 * u, 70 * u, 14 * u, "#6b6f76");
          rect(34 * u, -10 * u, 28 * u, 20 * u, cr);
          c.restore();
        }
        c.lineCap = "round";
        for (const [k, l] of [
          ["#5f9fd6", 11],
          ["#d8ecfb", 5],
        ]) {
          c.strokeStyle = k;
          c.lineWidth = l * u;
          c.beginPath();
          for (const x of S.g) {
            c.moveTo(x[0], x[1]);
            c.lineTo(x[0] - x[2] * 0.02, x[1] - x[3] * 0.02);
          }
          c.stroke();
        }
        for (const v of S.va) {
          c.globalAlpha = (1 - v[2] / 1.1) * 0.6;
          rond(v[0], v[1], (9 + v[2] * 26) * u, "#fff");
        }
        c.globalAlpha = 1;
        if (souris && !S.fini) {
          c.strokeStyle = "#fff";
          c.lineWidth = 4;
          c.beginPath();
          c.arc(souris[0], souris[1], 17, 0, 7);
          c.stroke();
          rond(souris[0], souris[1], 4, "#fff");
        }
      },
      gens() {},
    };
  }

  /* ---------- le bandeau, le décompte, la fin */
  function bandeau(m, t, moi, lui) {
    const J1 = o.regle(m),
      l = W / 2;
    rect(0, 0, W, 76, N);
    rect(0, 0, l * moi, 76, V);
    rect(l, 0, l * lui, 76, R);
    rect(l - 2, 0, 4, 76, "#fff");
    const e = W < 700;
    texte("Vous", e ? 14 : 24, 38, e ? 20 : 28, "#fff");
    texte(o.lui(), l + (e ? 14 : 24), 38, e ? 20 : 28, "#fff");
    if (t < 0) {
      const n = Math.ceil(-t);
      if (e) {
        /* écran étroit : le décompte au-dessus, le texte coupé en lignes */ const L = [];
        c.font = "600 19px Nunito Sans,sans-serif";
        for (const p of [J1.x, J1.a]) {
          let q = "";
          for (const k of p.replace(/ ([:?!;])/g, "\u00a0$1").split(" ")) {
            if (q && c.measureText(q + " " + k).width > W - 48) {
              L.push(q);
              q = k;
            } else q = q ? q + " " + k : k;
          }
          L.push(q);
        }
        const h = 190 + L.length * 27,
          y = H / 2 - h / 2;
        rect(0, y, W, h, N);
        texte(String(n), W / 2, y + 64, 100, J, "center");
        texte(J1.t, W / 2, y + 138, 28, "#fff", "center");
        L.forEach((k, i) => texte(k, W / 2, y + 174 + i * 27, 19, "#fff", "center", 600, "Nunito Sans"));
        return;
      }
      rect(0, H / 2 - 150, W, 300, N);
      texte(String(n), W / 2 - Math.min(W * 0.3, 380), H / 2 + 8, 230, J, "center");
      texte(J1.t, W / 2 - Math.min(W * 0.3, 380) + 130, H / 2 - 62, Math.min(58, W * 0.04), "#fff");
      texte(J1.x, W / 2 - Math.min(W * 0.3, 380) + 130, H / 2 + 4, 25, "#fff", "left", 600, "Nunito Sans");
      texte(J1.a, W / 2 - Math.min(W * 0.3, 380) + 130, H / 2 + 44, 25, "#fff", "left", 600, "Nunito Sans");
    }
  }
  return {
    actif: () => !!jeu,
    image(ms) {
      const m = o.etat();
      if (!m || m.ph == "prop" || (m.ph == "fin" && (!jeu || m.r === undefined))) {
        if (jeu) ferme();
        return;
      }
      if (m.ph == "jeu" && (!jeu || cle != m.i)) ouvre(m);
      if (!jeu) return;
      const now = performance.now(),
        t = (now - t0) / 1e3,
        d = Math.min(0.2, der ? (now - der) / 1e3 : 0);
      der = now;
      if (t > 0) {
        let r = d;
        while (r > 1e-4) {
          const p = Math.min(r, 1 / 60);
          jeu.pas(t - r + p, p);
          r -= p;
        }
      }
      if (m.ph == "jeu") {
        if (m.sm == null) {
          if (jeu.fini()) o.score(jeu.fini() * 1e3);
          else if (t > 45) o.score(jeu.restant());
        }
        if (now > envT && t > 0) {
          envT = now + 110;
          o.avance(jeu.etat());
        }
      }
      let a = m.p;
      if (Array.isArray(a)) {
        if (!dernier) dernier = [...a];
        const k = Math.min(1, d * 9);
        for (let i = 0; i < 3; i++) dernier[i] += (a[i] - dernier[i]) * k;
        if (a[1] < dernier[1] + 30) dernier[1] = Math.max(dernier[1], a[1]);
        a = dernier;
      } else if (Array.isArray(m.p) == false && typeof m.p != "number") a = null;
      if (m.seul) a = null;
      jeu.dessine(Math.max(0, t), a);
      jeu.gens();
      const lui = m.seul ? m.p : m.sl != null && m.sl < 45e3 ? 1 : jeu.lit(m.p) || 0;
      bandeau(m, t, jeu.fini() ? 1 : jeu.part(), lui);
      if (m.ph == "fin" || m.sm != null) {
        const f = m.ph == "fin",
          k = f ? (m.r > 0 ? V : m.r < 0 ? R : N) : N;
        rect(0, H / 2 - 110, W, 220, k);
        texte(
          f ? m.x : `Arrivé. ${o.lui()} joue encore.`,
          W / 2,
          H / 2 - (f && m.x2 ? 24 : 0),
          W < 700 ? Math.min(24, (W * 1.75) / Math.max(16, (f ? m.x : "Arrivé.").length)) : Math.min(60, W * 0.042),
          "#fff",
          "center",
        );
        if (f && m.x2) texte(m.x2, W / 2, H / 2 + 44, W < 700 ? 19 : 26, "#fff", "center", 600, "Nunito Sans");
      }
    },
    /* pour les essais */
    essai: (k, g, t = 8) => {
      ouvre({ i: "e", k, g });
      t0 = performance.now() - t * 1e3;
      return jeu;
    },
  };
}
