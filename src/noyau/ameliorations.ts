import { AMELIORATIONS, type Amelioration } from "../contenu/ameliorations";
import { type EtatJeu, quantite } from "./etat";

export function possede(etat: EtatJeu, amelioration: Amelioration): boolean {
  return etat.ameliorations.has(amelioration.id);
}

export function conditionRemplie(etat: EtatJeu, amelioration: Amelioration): boolean {
  const condition = amelioration.condition;
  switch (condition.type) {
    case "quantite":
      return quantite(etat, condition.cible) >= condition.min;
    case "calcul-total":
      return etat.calculTotal.gte(condition.min);
  }
}

/** Proposée au joueur : condition remplie et pas encore achetée. */
export function estDisponible(etat: EtatJeu, amelioration: Amelioration): boolean {
  return !possede(etat, amelioration) && conditionRemplie(etat, amelioration);
}

export function peutAcheterAmelioration(etat: EtatJeu, amelioration: Amelioration): boolean {
  return estDisponible(etat, amelioration) && etat.calcul.gte(amelioration.cout);
}

/** Retourne `false` sans rien changer si l'achat est impossible. */
export function acheterAmelioration(etat: EtatJeu, amelioration: Amelioration): boolean {
  if (!peutAcheterAmelioration(etat, amelioration)) return false;
  etat.calcul = etat.calcul.sub(amelioration.cout);
  etat.ameliorations.add(amelioration.id);
  return true;
}

/** Les effets des améliorations possédées. */
function* effetsActifs(etat: EtatJeu) {
  for (const amelioration of AMELIORATIONS) {
    if (possede(etat, amelioration)) yield amelioration.effet;
  }
}

export function multiplicateurGenerateur(etat: EtatJeu, idGenerateur: string): number {
  let facteur = 1;
  for (const effet of effetsActifs(etat)) {
    if (effet.type === "generateur" && effet.cible === idGenerateur) facteur *= effet.facteur;
  }
  return facteur;
}

export function multiplicateurGlobal(etat: EtatJeu): number {
  let facteur = 1;
  for (const effet of effetsActifs(etat)) {
    if (effet.type === "global") facteur *= effet.facteur;
  }
  return facteur;
}

export function multiplicateurClic(etat: EtatJeu): number {
  let facteur = 1;
  for (const effet of effetsActifs(etat)) {
    if (effet.type === "clic") facteur *= effet.facteur;
  }
  return facteur;
}

/** Part de la production par seconde ajoutée à chaque clic. */
export function partClicProduction(etat: EtatJeu): number {
  let part = 0;
  for (const effet of effetsActifs(etat)) {
    if (effet.type === "clic-production") part += effet.part;
  }
  return part;
}
