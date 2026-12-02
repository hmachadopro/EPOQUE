import Decimal from "break_eternity.js";
import { CHAMPS_ADDITIFS, type Loi, LOIS, type Modificateurs, SANS_LOI } from "../contenu/lois";
import { deviationDe, facteurEcho } from "./echos";
import type { EtatJeu } from "./etat";

/**
 * Acte V : chaque Profondeur est un univers aux lois tirées au sort.
 * Le tirage ne dépend que de la graine de la partie et de la Profondeur :
 * un même univers a toujours les mêmes lois, et on peut annoncer celles du suivant avant d'y descendre.
 */

/** Générateur pseudo-aléatoire déterministe (mulberry32) : une même graine donne toujours la même suite. */
export function aleatoire(graine: number): () => number {
  let a = graine >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Mélange la graine de la partie et la Profondeur en une graine d'univers. */
export function graineUnivers(graine: number, profondeur: number): number {
  return (Math.imul(graine | 0, 0x9e3779b1) ^ Math.imul(profondeur + 1, 0x85ebca6b)) >>> 0;
}

/**
 * Les lois de l'univers de Profondeur `profondeur` : aucune à la Profondeur 0, une ou deux ensuite,
 * et jusqu'à trois à partir de la Profondeur 3. Jamais deux fois la même dans un univers.
 * `deviation` compte les fois où le joueur a payé un Écho pour retirer ces lois : chaque valeur donne un autre tirage.
 */
export function loisDe(graine: number, profondeur: number, deviation = 0): Loi[] {
  if (profondeur <= 0) return [];
  const hasard = aleatoire((graineUnivers(graine, profondeur) ^ Math.imul(deviation, 0x27d4eb2f)) >>> 0);
  let nombre = 1;
  if (hasard() < 0.5) nombre++;
  if (profondeur >= 3 && hasard() < 0.5) nombre++;

  const restantes = [...LOIS];
  const tirees: Loi[] = [];
  for (let i = 0; i < nombre && restantes.length > 0; i++) {
    const [loi] = restantes.splice(Math.floor(hasard() * restantes.length), 1);
    tirees.push(loi);
  }
  return tirees;
}

/** Combine les effets de plusieurs lois : les facteurs se multiplient, les ajouts s'additionnent. */
export function combiner(lois: readonly Loi[]): Modificateurs {
  const total: Modificateurs = { ...SANS_LOI };
  for (const loi of lois) {
    for (const [champ, valeur] of Object.entries(loi.effets) as [keyof Modificateurs, number][]) {
      if (CHAMPS_ADDITIFS.includes(champ)) total[champ] += valeur;
      else total[champ] *= valeur;
    }
  }
  return total;
}

// Le noyau lit les modificateurs plusieurs fois par tick : on garde le dernier univers calculé.
let cache: { graine: number; profondeur: number; deviation: number; lois: Loi[]; modificateurs: Modificateurs } | null =
  null;

function univers(etat: EtatJeu) {
  const deviation = deviationDe(etat, etat.profondeur);
  if (!cache || cache.graine !== etat.graine || cache.profondeur !== etat.profondeur || cache.deviation !== deviation) {
    const lois = loisDe(etat.graine, etat.profondeur, deviation);
    cache = { graine: etat.graine, profondeur: etat.profondeur, deviation, lois, modificateurs: combiner(lois) };
  }
  return cache;
}

export function loisActives(etat: EtatJeu): Loi[] {
  return univers(etat).lois;
}

export function modificateurs(etat: EtatJeu): Modificateurs {
  return univers(etat).modificateurs;
}

/** Bonus de production des Échos : ×3 par Écho, davantage avec la Réminiscence « Écho long ». */
export function multiplicateurEchos(etat: EtatJeu): Decimal {
  return etat.echos > 0 ? Decimal.pow(facteurEcho(etat), etat.echos) : new Decimal(1);
}
