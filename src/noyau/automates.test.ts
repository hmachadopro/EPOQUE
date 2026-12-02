import { describe, expect, it } from "vitest";
import Decimal from "break_eternity.js";
import { agirAutomates, AUTOMATES, basculerAutomate, doitReentrainer } from "./automates";
import { creerEtat } from "./etat";

const automate = (id: string) => AUTOMATES.find((a) => a.id === id)!;

describe("Réentraîneuse", () => {
  it("attend que le cycle double les Intuitions de l'ère", () => {
    const etat = creerEtat();
    expect(doitReentrainer(etat)).toBe(false);
    etat.calculTotal = new Decimal(1e6); // une Intuition
    expect(doitReentrainer(etat)).toBe(true);
    etat.intuitionsTotales = new Decimal(10);
    expect(doitReentrainer(etat)).toBe(false);
    etat.calculTotal = new Decimal(1e8); // dix Intuitions
    expect(doitReentrainer(etat)).toBe(true);
  });

  it("se débloque au troisième Changement de paradigme et réentraîne seule", () => {
    const etat = creerEtat();
    etat.stats.changements = 2;
    expect(automate("reentrainement").debloque(etat)).toBe(false);
    etat.stats.changements = 3;
    basculerAutomate(etat, automate("reentrainement"));
    etat.calculTotal = new Decimal(4e6);
    agirAutomates(etat);
    expect(etat.reentrainements).toBe(1);
    expect(etat.intuitions.toNumber()).toBe(2);
    expect(etat.calculTotal.toNumber()).toBe(0);
    // Rien à gagner : elle ne touche plus à rien.
    agirAutomates(etat);
    expect(etat.reentrainements).toBe(1);
  });
});
