import { describe, expect, it } from "vitest";
import Decimal from "break_eternity.js";
import { creerEtat, gagner, quantite } from "./etat";

describe("état du jeu", () => {
  it("démarre à zéro, sans matériel ni amélioration", () => {
    const etat = creerEtat();
    expect(etat.calcul.toNumber()).toBe(0);
    expect(etat.calculTotal.toNumber()).toBe(0);
    expect(etat.materiel).toEqual({});
    expect(etat.ameliorations.size).toBe(0);
  });

  it("deux états neufs ne partagent rien", () => {
    const a = creerEtat();
    const b = creerEtat();
    a.materiel.portable = 3;
    a.ameliorations.add("mini-lots");
    expect(quantite(b, "portable")).toBe(0);
    expect(b.ameliorations.size).toBe(0);
  });

  it("gagner alimente le Calcul et le cumul", () => {
    const etat = creerEtat();
    gagner(etat, new Decimal(7));
    expect(etat.calcul.toNumber()).toBe(7);
    expect(etat.calculTotal.toNumber()).toBe(7);
  });
});
