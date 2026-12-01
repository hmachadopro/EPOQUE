import { type Generateur, GENERATEURS, rangSubstrat, substrat } from "../contenu/generateurs";
import type { EtatJeu } from "./etat";

/** Rang du plus haut substrat possédé, 0 si aucun. */
export function rangMaxPossede(etat: EtatJeu): number {
  let max = 0;
  for (const [id, quantite] of Object.entries(etat.materiel)) {
    if (quantite <= 0) continue;
    const rang = rangSubstrat(id);
    if (rang !== null && rang > max) max = rang;
  }
  return max;
}

/**
 * Les générateurs qui comptent pour cette partie : le catalogue écrit à la main,
 * puis, une fois GRAINE en ligne, les substrats jusqu'au premier qu'on ne possède pas encore.
 * La liste s'allonge donc d'un rang à chaque nouveau substrat acheté, sans jamais finir.
 */
export function generateursEnJeu(etat: EtatJeu): Generateur[] {
  const liste = [...GENERATEURS];
  if (!etat.deploye) return liste;
  const dernier = rangMaxPossede(etat) + 1;
  for (let rang = 1; rang <= dernier; rang++) liste.push(substrat(rang));
  return liste;
}
