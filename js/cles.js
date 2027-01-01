/* Le rangement des parties dans le navigateur. La carte a grandi : une partie enregistrée ici ne s'ouvre plus dans un fichier plus ancien.
   Ce fichier-ci range donc sous ses propres clés, et lit les anciennes sans jamais y toucher. */
const NEUF = "carte2:";
export const lit = (k) => {
  try {
    return localStorage.getItem(NEUF + k) ?? localStorage.getItem(k);
  } catch {
    return null;
  }
};
export const ecrit = (k, v) => localStorage.setItem(NEUF + k, v);
export const ote = (k) => localStorage.removeItem(NEUF + k);
/* la partie à deux continue peut-être dans l'ancien fichier : entre deux copies de la même partie, la plus avancée */
export function litDuo(k) {
  try {
    const a = localStorage.getItem(NEUF + k),
      b = localStorage.getItem(k);
    if (!a || !b) return a || b;
    const A = JSON.parse(a),
      B = JSON.parse(b);
    return A.duo?.id == B.duo?.id && B.t > A.t + 0.5 ? b : a;
  } catch {
    return null;
  }
}
