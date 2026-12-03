/**
 * Le joueur simulé des outils : joue une partie complète sans interface et raconte ce qu'il fait.
 * Utilisé par `npm run simuler` (le rapport d'équilibrage) et `npm run lire-sauvegarde`
 * (pour comparer la partie d'un testeur à ce rythme de référence).
 *
 * Il clique 3 fois par seconde pendant les 10 premières minutes de chaque cycle,
 * achète le générateur le plus rentable, réentraîne dès que le gain d'Intuitions permet
 * d'acheter le prochain nœud de l'arbre, puis toutes les 8 minutes une fois l'arbre complet.
 */
import { AMELIORATIONS } from "../src/contenu/ameliorations";
import { ARCHITECTURES } from "../src/contenu/architectures";
import { ARBRE } from "../src/contenu/intuitions";
import { REMINISCENCES } from "../src/contenu/reminiscences";
import { THEOREMES } from "../src/contenu/theoremes";
import { generateursEnJeu } from "../src/noyau/catalogue";
import { descendre, peutDescendre } from "../src/noyau/descente";
import { acheterReminiscence } from "../src/noyau/echos";
import { type EtatJeu, quantite } from "../src/noyau/etat";
import { debloquerJournal, histoirePrincipaleLue } from "../src/noyau/journal";
import { productionParSeconde } from "../src/noyau/materiel";
import { changerDeParadigme, paradigmesAGagner, peutChangerDeParadigme } from "../src/noyau/paradigme";
import { acheterNoeud, intuitionsAGagner, peutAcheterNoeud, reentrainer } from "../src/noyau/prestige";
import { jouerUneSeconde } from "../src/noyau/simulation";
import { acheterTheoreme, totalNiveauxTheoremes } from "../src/noyau/theoremes";
import { loisActives } from "../src/noyau/univers";

const CYCLE_SANS_ARBRE_S = 8 * 60;

export function duree(secondes: number): string {
  const h = Math.floor(secondes / 3600);
  const m = Math.floor((secondes % 3600) / 60);
  const s = Math.floor(secondes % 60);
  return `${h} h ${String(m).padStart(2, "0")} min ${String(s).padStart(2, "0")} s`;
}

export interface OptionsPartie {
  /** Durée de jeu maximale, en secondes. */
  dureeMax: number;
  /** Le joueur dépense ses Échos en Réminiscences après chaque Descente. */
  avecReminiscences?: boolean;
  /** Appelé après chaque seconde : `true` arrête la partie. */
  arreter?: (etat: EtatJeu, t: number, finJournal: number | null) => boolean;
  /**
   * Chaque événement, avec son instant. Une ligne commence par son type sur 10 caractères
   * (« journal    », « PRESTIGE   », « DESCENTE   »...).
   */
  noter: (t: number, texte: string) => void;
}

/** Joue jusqu'à `dureeMax` ou jusqu'à ce que `arreter` le demande. Retourne la dernière seconde jouée. */
export function jouerPartie(etat: EtatJeu, options: OptionsPartie): { t: number; finJournal: number | null } {
  const { noter } = options;
  /** Le détail des achats n'est utile que pour le premier cycle : les suivants le répètent. */
  const noterAchat = (t: number, texte: string) => {
    if (etat.reentrainements === 0 && etat.profondeur === 0) noter(t, texte);
  };

  const generateursVus = new Set<string>();
  let ameliorationsVues = 0;
  let debutCycle = 0;
  let debutEre = 0;
  let debutUnivers = 0;
  let finJournal: number | null = null;
  let t = 0;

  /** Le prochain nœud que le joueur veut : le premier du catalogue qu'il n'a pas. */
  const prochainNoeud = () => ARBRE.find((noeud) => !etat.arbre.has(noeud.id));

  for (t = 1; t <= options.dureeMax; t++) {
    jouerUneSeconde(etat, t - debutCycle);

    for (const gen of generateursEnJeu(etat)) {
      if (!generateursVus.has(gen.id) && quantite(etat, gen.id) > 0) {
        generateursVus.add(gen.id);
        noterAchat(t, `matériel   premier « ${gen.nom} »`);
      }
    }
    if (etat.ameliorations.size > ameliorationsVues) {
      noterAchat(t, `amélior.   ${etat.ameliorations.size} / ${AMELIORATIONS.length} acquises`);
      ameliorationsVues = etat.ameliorations.size;
    }
    for (const entree of debloquerJournal(etat)) noter(t, `journal    ${entree.id}`);

    // Réentraîner dès que le cycle rapporte de quoi acheter le prochain nœud.
    // Une fois l'arbre complet, les Intuitions servent au Changement de paradigme :
    // il réentraîne alors toutes les 8 minutes, tant que le cycle rapporte quelque chose.
    const cible = prochainNoeud();
    const gain = intuitionsAGagner(etat);
    const manque = cible ? Math.max(1, cible.cout - etat.intuitions.toNumber()) : 1;
    const assezLong = cible !== undefined || t - debutCycle >= CYCLE_SANS_ARBRE_S;
    if (assezLong && gain.gte(manque)) {
      const production = productionParSeconde(etat);
      reentrainer(etat);
      noter(
        t,
        `PRESTIGE   n°${etat.reentrainements} après ${duree(t - debutCycle)} de cycle, +${gain.toNumber()} Intuition(s), ` +
          `${production.toNumber().toExponential(2)} Calcul/s`,
      );
      debutCycle = t;
      generateursVus.clear();
      ameliorationsVues = 0;
      for (const noeud of ARBRE) {
        if (peutAcheterNoeud(etat, noeud)) {
          acheterNoeud(etat, noeud);
          if (etat.changements === 0 && etat.profondeur === 0) noter(t, `arbre      ${noeud.nom}`);
        }
      }
      // Arbre complet : il dépense toutes ses Intuitions en Théorèmes. Cela ne retarde pas
      // le Changement de paradigme, qui compte les Intuitions gagnées, pas celles qui restent.
      const avant = totalNiveauxTheoremes(etat);
      for (let achats = 0; achats < 200; achats++) {
        if (!THEOREMES.some((theoreme) => acheterTheoreme(etat, theoreme))) break;
      }
      const niveaux = totalNiveauxTheoremes(etat);
      if (niveaux > avant) noter(t, `théorèmes  ${niveaux} niveaux au total`);
      for (const entree of debloquerJournal(etat)) noter(t, `journal    ${entree.id}`);

      // Changer de paradigme quand le gain vaut au moins la moitié des Paradigmes déjà détenus
      // (dès le premier possible au début), en essayant les architectures l'une après l'autre.
      const assezDeParadigmes = paradigmesAGagner(etat).gte(etat.paradigmes.div(2).max(1));
      if (peutChangerDeParadigme(etat) && assezDeParadigmes) {
        const paradigmes = paradigmesAGagner(etat).toNumber();
        const architecture = ARCHITECTURES[etat.changements % ARCHITECTURES.length];
        const ere = etat.intuitionsTotales.toNumber();
        changerDeParadigme(etat, architecture.id);
        noter(
          t,
          `PARADIGME  n°${etat.changements} après ${duree(t - debutEre)} d'ère, ${ere} Intuitions, ` +
            `+${paradigmes} Paradigme(s), architecture « ${architecture.nom} »`,
        );
        debutEre = t;
      }

      // Descendre dès que les Paradigmes le permettent. Un vrai joueur lit d'abord le journal :
      // on le fait avancer avant de quitter l'univers.
      if (peutDescendre(etat)) {
        for (const entree of debloquerJournal(etat)) noter(t, `journal    ${entree.id}`);
        const paradigmes = etat.paradigmes.toNumber();
        descendre(etat);
        const lois = loisActives(etat).map((loi) => loi.nom).join(" ; ") || "aucune loi";
        noter(
          t,
          `DESCENTE   vers la Profondeur ${etat.profondeur} après ${duree(t - debutUnivers)} d'univers, ` +
            `${paradigmes} Paradigmes. Lois : ${lois}`,
        );
        debutUnivers = t;
        debutEre = t;
        if (options.avecReminiscences) {
          for (let achats = 0; achats < 50; achats++) {
            const achetee = REMINISCENCES.find((reminiscence) => acheterReminiscence(etat, reminiscence));
            if (!achetee) break;
            noter(t, `RÉMINISC.  ${achetee.nom}`);
          }
        }
      }
    }
    // On continue après la dernière entrée du journal, pour voir si le rythme tient sur la durée.
    if (finJournal === null && histoirePrincipaleLue(etat)) finJournal = t;
    if (options.arreter?.(etat, t, finJournal)) break;
  }
  return { t, finJournal };
}
