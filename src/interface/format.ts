import Decimal from "break_eternity.js";

/**
 * - `entier` : quantité possédée, arrondie vers le bas (on n'affiche jamais plus que ce qu'on a).
 * - `cout` : prix, arrondi vers le haut (si le prix affiché est atteint, l'achat passe).
 * - `debit` : production par seconde, une décimale sous 100.
 */
export type Mode = "entier" | "cout" | "debit";

/** Échelle longue française : un nom tous les 10^3 à partir de 10^6. */
const NOMS = [
  "million",
  "milliard",
  "billion",
  "billiard",
  "trillion",
  "trilliard",
  "quadrillion",
  "quadrilliard",
  "quintillion",
  "quintilliard",
];

const sansDecimale = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });
const uneDecimale = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 });
const deuxDecimales = new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function petit(n: number, mode: Mode): string {
  if (mode === "debit") return (n < 100 ? uneDecimale : sansDecimale).format(n);
  return sansDecimale.format(mode === "cout" ? Math.ceil(n) : Math.floor(n));
}

function scientifique(valeur: Decimal, exposant: number): string {
  // Au-delà, la mantisse n'a plus de sens : on laisse la bibliothèque écrire le nombre.
  if (!Number.isFinite(exposant) || exposant >= 1e6) return valeur.toString();
  let mantisse = Number(valeur.div(Decimal.pow(10, exposant)).toNumber().toFixed(2));
  if (mantisse >= 10) {
    mantisse = 1;
    exposant += 1;
  }
  return `${deuxDecimales.format(mantisse)}e${exposant}`;
}

/** Durée lisible, deux unités au plus : « 45 s », « 12 min », « 2 h 14 min », « 3 j 4 h ». */
export function formaterDuree(secondes: number): string {
  const s = Math.max(0, Math.floor(secondes));
  if (s < 60) return `${s} s`;
  const minutes = Math.floor(s / 60);
  if (minutes < 60) return `${minutes} min`;
  const heures = Math.floor(minutes / 60);
  if (heures < 24) return minutes % 60 === 0 ? `${heures} h` : `${heures} h ${minutes % 60} min`;
  const jours = Math.floor(heures / 24);
  return heures % 24 === 0 ? `${jours} j` : `${jours} j ${heures % 24} h`;
}

export function formater(valeur: Decimal, mode: Mode = "entier"): string {
  if (valeur.lt(1e6)) return petit(valeur.toNumber(), mode);

  const exposant = valeur.log10().floor().toNumber();
  let rang = Math.floor(exposant / 3) - 2;
  if (rang >= NOMS.length) return scientifique(valeur, exposant);

  let mantisse = Number(valeur.div(Decimal.pow(10, (rang + 2) * 3)).toNumber().toFixed(2));
  if (mantisse >= 1000) {
    // 999,999 millions s'arrondit à 1 000 millions : on passe au nom suivant.
    mantisse = 1;
    rang += 1;
    if (rang >= NOMS.length) return scientifique(valeur, exposant + 1);
  }
  const pluriel = mantisse >= 2 ? "s" : "";
  return `${deuxDecimales.format(mantisse)} ${NOMS[rang]}${pluriel}`;
}
