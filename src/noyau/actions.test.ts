import { describe, expect, it } from "vitest";
import { avancer, entrainer, perte, valeurClic } from "./actions";
import { creerEtat } from "./etat";

describe("clic", () => {
  it("un clic vaut 1 au départ et alimente le Calcul et le cumul", () => {
    const etat = creerEtat();
    entrainer(etat);
    entrainer(etat);
    entrainer(etat);
    expect(etat.calcul.toNumber()).toBe(3);
    expect(etat.calculTotal.toNumber()).toBe(3);
  });

  it("les améliorations de clic se multiplient entre elles", () => {
    const etat = creerEtat();
    etat.ameliorations.add("taux-apprentissage"); // ×2
    expect(valeurClic(etat).toNumber()).toBe(2);
    etat.ameliorations.add("mini-lots"); // ×2
    etat.ameliorations.add("momentum"); // ×5
    expect(valeurClic(etat).toNumber()).toBe(20);
  });

  it("la rétropropagation ajoute 1 % de la production par seconde", () => {
    const etat = creerEtat();
    etat.materiel["baie-serveurs"] = 10; // 80 / s
    expect(valeurClic(etat).toNumber()).toBe(1);
    etat.ameliorations.add("retropropagation");
    expect(valeurClic(etat).toNumber()).toBeCloseTo(1.8);
  });
});

describe("temps", () => {
  it("sans matériel, le temps ne produit rien", () => {
    const etat = creerEtat();
    avancer(etat, 3600);
    expect(etat.calcul.eq(0)).toBe(true);
  });

  it("avancer ajoute production × temps écoulé", () => {
    const etat = creerEtat();
    etat.materiel["carte-graphique"] = 4; // 4 × 1 / s
    avancer(etat, 2.5);
    expect(etat.calcul.toNumber()).toBeCloseTo(10);
    expect(etat.calculTotal.toNumber()).toBeCloseTo(10);
  });

  it("un long temps écoulé donne le même résultat que plusieurs petits pas", () => {
    const a = creerEtat();
    const b = creerEtat();
    a.materiel["baie-serveurs"] = 3;
    b.materiel["baie-serveurs"] = 3;
    avancer(a, 3600);
    for (let i = 0; i < 36000; i++) avancer(b, 0.1);
    expect(a.calcul.toNumber()).toBeCloseTo(b.calcul.toNumber(), 3);
  });

  it("ignore un temps négatif ou nul", () => {
    const etat = creerEtat();
    etat.materiel["carte-graphique"] = 5;
    avancer(etat, -3);
    avancer(etat, 0);
    expect(etat.calcul.eq(0)).toBe(true);
  });
});

describe("perte affichée", () => {
  it("part de ln(100) et décroît", () => {
    const etat = creerEtat();
    const debut = perte(etat);
    expect(debut).toBeCloseTo(4.6052, 4);
    entrainer(etat);
    expect(perte(etat)).toBeLessThan(debut);
  });
});
