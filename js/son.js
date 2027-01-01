/* Quelques sons brefs, fabriqués ici. Coupés d'un bouton, ils le restent d'une partie à l'autre. */
let X = null,
  mut = (() => {
    try {
      return localStorage.getItem("hopital-son") == "non";
    } catch {
      return false;
    }
  })();
const ctx = () => {
  if (!X) {
    try {
      X = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      return null;
    }
  }
  if (X.state == "suspended" || X.state == "interrupted") X.resume();
  return X;
};
const note = (f, t, d, v = 0.08, o = "triangle", g = f) => {
  const c = X,
    a = c.createOscillator(),
    n = c.createGain(),
    h = c.currentTime + t;
  a.type = o;
  a.frequency.setValueAtTime(f, h);
  a.frequency.exponentialRampToValueAtTime(g, h + d);
  n.gain.setValueAtTime(0, h);
  n.gain.linearRampToValueAtTime(v, h + 0.012);
  n.gain.exponentialRampToValueAtTime(0.0004, h + d);
  a.connect(n).connect(c.destination);
  a.start(h);
  a.stop(h + d + 0.03);
};
const S = {
  sirene: () => {
    for (let i = 0; i < 4; i++) {
      note(660, i * 0.5, 0.26, 0.06, "square");
      note(495, i * 0.5 + 0.25, 0.26, 0.06, "square");
    }
  },
  pose: () => {
    note(150, 0, 0.16, 0.16, "sine", 70);
    note(420, 0.05, 0.07, 0.05, "square", 300);
  },
  ouvre: () => [523, 659, 784].forEach((f, i) => note(f, i * 0.09, 0.35)),
  carte: () => {
    note(660, 0, 0.18);
    note(495, 0.14, 0.3);
  },
  grave: () => {
    note(220, 0, 0.35, 0.09, "sawtooth", 160);
  },
  etape: () => [392, 523, 659, 784, 1047].forEach((f, i) => note(f, i * 0.08, 0.4, 0.07)),
  nuit: () => {
    note(196, 0, 1.4, 0.09, "sine");
    note(233, 0.25, 1.4, 0.07, "sine");
  },
  clic: () => note(880, 0, 0.05, 0.03, "sine"),
  sou: () => note(1180, 0, 0.09, 0.012, "sine", 1500),
  refus: () => {
    note(180, 0, 0.12, 0.07, "square", 150);
  },
};
let der = {};
export function son(k) {
  if (mut || !ctx()) return;
  const n = performance.now();
  if (n - (der[k] || 0) < (k == "sou" ? 700 : 90)) return;
  der[k] = n;
  S[k]?.();
}
export const muet = () => mut;
export function coupe() {
  mut = !mut;
  try {
    localStorage.setItem("hopital-son", mut ? "non" : "oui");
  } catch {}
  return mut;
}
