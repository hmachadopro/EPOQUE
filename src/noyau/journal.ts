import { type Declencheur, type EntreeJournal, JOURNAL } from "../contenu/journal";
import { type EtatJeu, quantite } from "./etat";
import { totalNiveauxTheoremes } from "./theoremes";

export function declencheurRempli(etat: EtatJeu, declencheur: Declencheur): boolean {
  switch (declencheur.type) {
    case "debut":
      return true;
    case "calcul-total":
      return etat.calculTotal.gte(declencheur.min);
    case "quantite":
      return quantite(etat, declencheur.cible) >= declencheur.min;
    case "amelioration":
      return etat.ameliorations.has(declencheur.cible);
    case "reentrainements":
      return etat.reentrainements >= declencheur.min;
    case "noeud":
      return etat.arbre.has(declencheur.cible);
    case "deploye":
      return etat.deploye;
    case "donnees":
      return etat.donnees.gte(declencheur.min);
    case "confiance":
      return etat.confiance >= declencheur.min;
    case "recherche":
      return etat.recherches.has(declencheur.cible);
    case "changements":
      return etat.changements >= declencheur.min;
    case "architecture":
      return etat.architecture === declencheur.cible;
    case "theoremes":
      return totalNiveauxTheoremes(etat) >= declencheur.min;
    case "paradigmes":
      return etat.paradigmes.gte(declencheur.min);
    case "profondeur":
      return etat.profondeur >= declencheur.min;
  }
}

/**
 * Ajoute au journal de la partie les entrées dont le déclencheur vient d'être rempli,
 * dans l'ordre de l'histoire. Retourne les nouvelles entrées.
 */
export function debloquerJournal(etat: EtatJeu): EntreeJournal[] {
  const nouvelles: EntreeJournal[] = [];
  for (const entree of JOURNAL) {
    if (etat.journal.includes(entree.id)) continue;
    if (!declencheurRempli(etat, entree.declencheur)) continue;
    etat.journal.push(entree.id);
    nouvelles.push(entree);
  }
  return nouvelles;
}

const parId = new Map(JOURNAL.map((entree) => [entree.id, entree]));

export function entreeJournal(id: string): EntreeJournal | undefined {
  return parId.get(id);
}
