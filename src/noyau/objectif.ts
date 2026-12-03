import Decimal from "break_eternity.js";
import { AMELIORATIONS } from "../contenu/ameliorations";
import { estDisponible } from "./ameliorations";
import { meilleurMateriel } from "./automates";
import { generateursEnJeu } from "./catalogue";
import { type EtatJeu, quantite } from "./etat";
import { coutSuivant, estVisible, productionParSeconde } from "./materiel";
import { calculPourProchaineIntuition, intuitionsAGagner } from "./prestige";

/**
 * Le prochain objectif : ce que le joueur peut viser de plus proche.
 * Le cahier des charges demande qu'il y ait toujours un but à portée ; cette ligne le rend visible.
 */
export interface Objectif {
  /** Ce qu'on vise : un nom de matériel, d'amélioration, ou « une Intuition ». */
  libelle: string;
  /** Vrai si c'est achetable ou faisable tout de suite. */
  pret: boolean;
  /** Temps restant au rythme actuel, ou `null` si rien ne produit encore. */
  secondes: number | null;
  /** Calcul qui manque encore. */
  manque: Decimal;
}

/** La prochaine Intuition devient l'objectif affiché quand le cycle a fait ce chemin vers elle. */
const PART_INTUITION = 0.1;

interface Candidat {
  libelle: string;
  manque: Decimal;
}

/** Ce qui vaut d'être visé : nouveautés d'abord, la routine ensuite. */
function candidats(etat: EtatJeu): Candidat[] {
  const liste: Candidat[] = [];
  const manque = (cout: Decimal, possede: Decimal) => Decimal.max(cout.sub(possede), 0);

  // Une amélioration proposée et pas encore achetée.
  for (const amelioration of AMELIORATIONS) {
    if (!estDisponible(etat, amelioration)) continue;
    liste.push({ libelle: amelioration.nom, manque: manque(new Decimal(amelioration.cout), etat.calcul) });
  }
  // Un matériel visible dont on n'a encore aucun exemplaire.
  for (const gen of generateursEnJeu(etat)) {
    if (quantite(etat, gen.id) > 0 || !estVisible(etat, gen)) continue;
    liste.push({ libelle: gen.nom, manque: manque(coutSuivant(gen, 0, etat), etat.calcul) });
  }
  // La prochaine Intuition, une fois en vue dans ce cycle. Elle se compte en Calcul cumulé.
  // Au début d'un cycle, elle est encore loin : la viser afficherait des jours d'attente.
  // Au-delà de 1e40 environ, la cible n'est plus distincte du Calcul cumulé (précision des grands
  // nombres) : elle paraîtrait prête en permanence et cacherait tout le reste. On l'écarte alors.
  const cible = calculPourProchaineIntuition(etat);
  if (cible.gt(etat.calculTotal) && etat.calculTotal.gte(cible.mul(PART_INTUITION))) {
    const gain = intuitionsAGagner(etat);
    liste.push({
      libelle: gain.gte(1)
        ? "une Intuition de plus"
        : etat.reentrainements === 0
          ? "une première Intuition"
          : "l'Intuition de ce cycle",
      manque: manque(cible, etat.calculTotal),
    });
  }
  return liste;
}

export function prochainObjectif(etat: EtatJeu): Objectif | null {
  let liste = candidats(etat);

  // Rien de neuf à viser : on se rabat sur le prochain exemplaire du matériel le plus rentable.
  if (liste.length === 0) {
    const meilleur = meilleurMateriel(etat);
    if (!meilleur) return null;
    const cout = coutSuivant(meilleur, quantite(etat, meilleur.id), etat);
    liste = [{ libelle: meilleur.nom, manque: Decimal.max(cout.sub(etat.calcul), 0) }];
  }

  // Le plus proche : celui auquel il manque le moins. Un objectif déjà à portée passe donc devant.
  const proche = liste.reduce((a, b) => (b.manque.lt(a.manque) ? b : a));
  const pret = proche.manque.lte(0);
  const production = productionParSeconde(etat);
  const secondes = pret ? 0 : production.gt(0) ? proche.manque.div(production).toNumber() : null;
  return { libelle: proche.libelle, pret, secondes, manque: proche.manque };
}
