import { describe, expect, it } from "vitest";
import Decimal from "break_eternity.js";
import { AMELIORATIONS } from "../contenu/ameliorations";
import { GENERATEURS } from "../contenu/generateurs";
import { acheterAmelioration, estDisponible, peutAcheterAmelioration, possede } from "./ameliorations";
import { creerEtat } from "./etat";

const parId = (id: string) => {
  const trouvee = AMELIORATIONS.find((a) => a.id === id);
  if (!trouvee) throw new Error(`Amélioration ${id} introuvable`);
  return trouvee;
};

describe("améliorations", () => {
  it("n'est proposée qu'une fois sa condition de cumul remplie", () => {
    const etat = creerEtat();
    const taux = parId("taux-apprentissage");
    etat.calculTotal = new Decimal(249);
    expect(estDisponible(etat, taux)).toBe(false);
    etat.calculTotal = new Decimal(250);
    expect(estDisponible(etat, taux)).toBe(true);
  });

  it("n'est proposée qu'une fois sa condition de quantité remplie", () => {
    const etat = creerEtat();
    const pate = parId("pate-thermique");
    etat.materiel.portable = 9;
    expect(estDisponible(etat, pate)).toBe(false);
    etat.materiel.portable = 10;
    expect(estDisponible(etat, pate)).toBe(true);
  });

  it("refuse l'achat sans assez de Calcul", () => {
    const etat = creerEtat();
    const taux = parId("taux-apprentissage");
    etat.calculTotal = new Decimal(99);
    etat.calcul = new Decimal(99);
    expect(peutAcheterAmelioration(etat, taux)).toBe(false);
    expect(acheterAmelioration(etat, taux)).toBe(false);
    expect(etat.calcul.toNumber()).toBe(99);
    expect(possede(etat, taux)).toBe(false);
  });

  it("refuse l'achat si la condition n'est pas remplie, même avec le Calcul", () => {
    const etat = creerEtat();
    etat.calcul = new Decimal(1e9);
    expect(acheterAmelioration(etat, parId("pate-thermique"))).toBe(false);
  });

  it("l'achat retire le coût et ne peut pas se répéter", () => {
    const etat = creerEtat();
    const taux = parId("taux-apprentissage");
    etat.calculTotal = new Decimal(500);
    etat.calcul = new Decimal(500);
    expect(acheterAmelioration(etat, taux)).toBe(true);
    expect(etat.calcul.toNumber()).toBe(400);
    expect(possede(etat, taux)).toBe(true);
    expect(estDisponible(etat, taux)).toBe(false);
    expect(acheterAmelioration(etat, taux)).toBe(false);
    expect(etat.calcul.toNumber()).toBe(400);
  });
});

describe("catalogue", () => {
  it("a des identifiants uniques", () => {
    const ids = AMELIORATIONS.map((a) => a.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("ne vise que des générateurs qui existent", () => {
    const connus = new Set(GENERATEURS.map((g) => g.id));
    for (const a of AMELIORATIONS) {
      if (a.effet.type === "generateur") expect(connus.has(a.effet.cible), a.id).toBe(true);
      if (a.condition.type === "quantite") expect(connus.has(a.condition.cible), a.id).toBe(true);
    }
  });

  it("a des coûts et des effets positifs", () => {
    for (const a of AMELIORATIONS) {
      expect(a.cout, a.id).toBeGreaterThan(0);
      if (a.effet.type === "clic-production") expect(a.effet.part, a.id).toBeGreaterThan(0);
      else expect(a.effet.facteur, a.id).toBeGreaterThan(1);
    }
  });
});
