import { describe, expect, it } from "vitest";
import { creerEtat } from "./etat";
import { appliquerHorsLigne } from "./horsligne";

const HUIT_HEURES = 8 * 3600;

function avecCartes(n: number) {
  const etat = creerEtat();
  etat.materiel["carte-graphique"] = n; // 1 / s chacune
  return etat;
}

describe("progression hors-ligne", () => {
  it("crédite production × durée d'absence", () => {
    const etat = avecCartes(5);
    const bilan = appliquerHorsLigne(etat, 600);
    expect(bilan.gain.toNumber()).toBeCloseTo(3000);
    expect(etat.calcul.toNumber()).toBeCloseTo(3000);
    expect(bilan.plafonne).toBe(false);
  });

  it("plafonne à 8 heures", () => {
    const etat = avecCartes(1);
    const bilan = appliquerHorsLigne(etat, 3 * 24 * 3600);
    expect(bilan.secondes).toBe(HUIT_HEURES);
    expect(bilan.absence).toBe(3 * 24 * 3600);
    expect(bilan.gain.toNumber()).toBeCloseTo(HUIT_HEURES);
    expect(bilan.plafonne).toBe(true);
  });

  it("le nœud Rêve éveillé porte le plafond à 24 heures", () => {
    const etat = avecCartes(1);
    etat.arbre.add("reve-eveille");
    const bilan = appliquerHorsLigne(etat, 3 * 24 * 3600);
    expect(bilan.secondes).toBe(24 * 3600);
    expect(bilan.plafonne).toBe(true);
    expect(appliquerHorsLigne(avecCartes(1), 20 * 3600).plafonne).toBe(true);
    const sansPlafond = avecCartes(1);
    sansPlafond.arbre.add("reve-eveille");
    expect(appliquerHorsLigne(sansPlafond, 20 * 3600).plafonne).toBe(false);
  });

  it("ne donne rien pour une durée négative ou invalide", () => {
    for (const duree of [-500, NaN, -Infinity]) {
      const etat = avecCartes(5);
      const bilan = appliquerHorsLigne(etat, duree);
      expect(bilan.gain.eq(0)).toBe(true);
      expect(etat.calcul.eq(0)).toBe(true);
    }
  });

  it("ne donne rien sans matériel", () => {
    const etat = creerEtat();
    expect(appliquerHorsLigne(etat, 3600).gain.eq(0)).toBe(true);
  });
});
