import { describe, expect, it } from "vitest";
import { ARBRE } from "../contenu/intuitions";
import { creerEtat } from "./etat";
import { acheterNoeud, reentrainer, SEUIL_REENTRAINEMENT } from "./prestige";
import { simuler } from "./simulation";
import { pret } from "./pourTests";

const MINUTE = 60;
const HEURE = 3600;

/**
 * Garde-fous d'équilibrage : une partie simulée doit rester dans des durées raisonnables.
 * Si un test casse après un changement de coût ou de production, c'est le rythme du jeu qui a bougé.
 */
describe("équilibrage", () => {
  it("le premier Réentraînement arrive entre 25 et 45 minutes", { timeout: 30_000 }, () => {
    const duree = simuler(creerEtat(), { objectif: SEUIL_REENTRAINEMENT, dureeMax: 4 * HEURE });
    expect(duree).not.toBeNull();
    expect(duree!).toBeGreaterThan(25 * MINUTE);
    expect(duree!).toBeLessThan(45 * MINUTE);
  });

  it("le deuxième cycle est nettement plus rapide que le premier", { timeout: 30_000 }, () => {
    const etat = creerEtat();
    const premier = simuler(etat, { objectif: SEUIL_REENTRAINEMENT, dureeMax: 4 * HEURE });
    expect(reentrainer(pret(etat))).toBe(true);
    expect(acheterNoeud(etat, ARBRE[0])).toBe(true); // Mémoire des gestes
    const deuxieme = simuler(etat, { objectif: SEUIL_REENTRAINEMENT, dureeMax: 4 * HEURE });
    expect(deuxieme).not.toBeNull();
    expect(deuxieme!).toBeLessThan(premier! * 0.75);
  });
});
