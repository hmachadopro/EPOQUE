import { type Declencheur, type EntreeJournal, JOURNAL, JOURNAL_ANNEXE } from "../contenu/journal";
import { energiePleine } from "./energie";
import { type EtatJeu, quantite } from "./etat";
import { entreeUnivers, lireIdUnivers, momentsArrives } from "./journalUnivers";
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
    case "energie-pleine":
      return energiePleine(etat);
    case "reminiscences":
      return Object.values(etat.reminiscences).reduce((total, niveau) => total + niveau, 0) >= declencheur.min;
    case "deviations":
      return Object.values(etat.deviations).reduce((total, tirages) => total + tirages, 0) >= declencheur.min;
    case "choix":
      return etat.choix[declencheur.dilemme] === declencheur.option;
    case "fin":
      return etat.stats.finVue;
  }
}

/**
 * Ajoute au journal de la partie les entrées dont le déclencheur vient d'être rempli,
 * dans l'ordre de l'histoire. Retourne les nouvelles entrées.
 */
export function debloquerJournal(etat: EtatJeu): EntreeJournal[] {
  const vues = entreesVues(etat);
  const nouvelles: EntreeJournal[] = [];
  const ajouter = (entree: EntreeJournal) => {
    etat.journal.push(entree.id);
    vues.add(entree.id);
    nouvelles.push(entree);
  };

  // L'histoire principale, écrite à la main.
  for (const entree of JOURNAL) {
    if (!vues.has(entree.id) && declencheurRempli(etat, entree.declencheur)) ajouter(entree);
  }
  // Les entrées annexes : réponses aux dilemmes, Énergie, Réminiscences, fin.
  for (const entree of JOURNAL_ANNEXE) {
    if (!vues.has(entree.id) && declencheurRempli(etat, entree.declencheur)) ajouter(entree);
  }
  // Puis les sept moments de l'univers en cours, à partir de la Profondeur 1.
  for (const moment of momentsArrives(etat, (id) => vues.has(id))) {
    ajouter(entreeUnivers(etat.graine, etat.profondeur, moment, etat.deviations[etat.profondeur] ?? 0));
  }
  // L'ensemble a suivi les ajouts : on note la taille de la liste pour le reconnaître au prochain appel.
  if (cacheVues) cacheVues.taille = etat.journal.length;
  return nouvelles;
}

// Le journal est consulté à chaque tick et grossit sans fin : on garde un ensemble des entrées vues,
// refait seulement quand la liste de la partie a changé sans passer par ici (chargement, import).
let cacheVues: { liste: string[]; taille: number; ensemble: Set<string> } | null = null;

function entreesVues(etat: EtatJeu): Set<string> {
  if (!cacheVues || cacheVues.liste !== etat.journal || cacheVues.taille !== etat.journal.length) {
    cacheVues = { liste: etat.journal, taille: etat.journal.length, ensemble: new Set(etat.journal) };
  }
  return cacheVues.ensemble;
}

const parId = new Map([...JOURNAL, ...JOURNAL_ANNEXE].map((entree) => [entree.id, entree]));

/** Vrai si toutes les entrées de l'histoire principale ont été lues. */
export function histoirePrincipaleLue(etat: EtatJeu): boolean {
  const vues = new Set(etat.journal);
  return JOURNAL.every((entree) => vues.has(entree.id));
}

/** Un identifiant que le jeu sait afficher : entrée de l'histoire principale ou moment d'un univers. */
export function idJournalValide(id: string): boolean {
  return parId.has(id) || lireIdUnivers(id) !== null;
}

/**
 * Retrouve une entrée par son identifiant. Les entrées d'univers sont régénérées à partir de la graine
 * de la partie : il faut donc la fournir pour relire celles-là, avec les déviations payées par le joueur.
 */
export function entreeJournal(
  id: string,
  graine = 0,
  deviations: Readonly<Record<number, number>> = {},
): EntreeJournal | undefined {
  const fixe = parId.get(id);
  if (fixe) return fixe;
  const univers = lireIdUnivers(id);
  if (!univers) return undefined;
  return entreeUnivers(graine, univers.profondeur, univers.moment, deviations[univers.profondeur] ?? 0);
}
