/* Hasard et horloge fixes : à charger avant un essai pour que deux passages donnent exactement le même texte. Usage : node --import ./essais/graine.mjs essai.mjs */
let s = 20270101;
Math.random = () => {
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
Date.now = () => 1798761600000;
performance.now = () => 0;
