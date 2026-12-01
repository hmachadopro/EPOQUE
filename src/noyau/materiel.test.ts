import { describe, expect, it } from "vitest";
import Decimal from "break_eternity.js";
import { GENERATEURS } from "../contenu/generateurs";
import { creerEtat, quantite } from "./etat";
import {
  acheter,
  coutLot,
  coutSuivant,
  estVisible,
  maxAchetable,
  paliersAtteints,
  peutAcheter,
  prochainPalier,
  productionDe,
  productionParSeconde,
  productionUnitaire,
} from "./materiel";

const portable = GENERATEURS[0];
const carte = GENERATEURS[1];

describe("coûts", () => {
  it("le premier exemplaire coûte le prix de base", () => {
    expect(coutSuivant(portable, 0).toNumber()).toBe(15);
  });

  it("chaque exemplaire coûte 15 % de plus", () => {
    expect(coutSuivant(portable, 1).toNumber()).toBeCloseTo(17.25);
    expect(coutSuivant(portable, 10).toNumber()).toBeCloseTo(15 * 1.15 ** 10);
  });

  it("le coût reste calculable bien au-delà de 10^308", () => {
    const cout = coutSuivant(portable, 10_000);
    expect(cout.isFinite()).toBe(true);
    expect(cout.gt("1e600")).toBe(true);
  });

  it("le coût d'un lot est la somme des coûts un par un", () => {
    let somme = new Decimal(0);
    for (let i = 0; i < 10; i++) somme = somme.add(coutSuivant(carte, 7 + i));
    expect(coutLot(carte, 7, 10).toNumber()).toBeCloseTo(somme.toNumber(), 6);
  });

  it("un lot de 1 coûte exactement le prix affiché", () => {
    expect(coutLot(portable, 0, 1).toNumber()).toBe(15);
  });
});

describe("achat", () => {
  it("refuse l'achat sans assez de Calcul et ne change rien", () => {
    const etat = creerEtat();
    etat.calcul = new Decimal(14.99);
    expect(peutAcheter(etat, portable)).toBe(false);
    expect(acheter(etat, portable)).toBe(false);
    expect(etat.calcul.toNumber()).toBe(14.99);
    expect(quantite(etat, portable.id)).toBe(0);
  });

  it("accepte l'achat au prix exact", () => {
    const etat = creerEtat();
    etat.calcul = new Decimal(15);
    expect(acheter(etat, portable)).toBe(true);
    expect(etat.calcul.toNumber()).toBe(0);
  });

  it("l'achat retire le coût et ajoute un exemplaire", () => {
    const etat = creerEtat();
    etat.calcul = new Decimal(40);
    expect(acheter(etat, portable)).toBe(true);
    expect(etat.calcul.toNumber()).toBe(25);
    expect(acheter(etat, portable)).toBe(true);
    expect(etat.calcul.toNumber()).toBeCloseTo(7.75);
    expect(quantite(etat, portable.id)).toBe(2);
    expect(acheter(etat, portable)).toBe(false);
  });

  it("acheter ne touche pas au Calcul cumulé", () => {
    const etat = creerEtat();
    etat.calcul = new Decimal(20);
    etat.calculTotal = new Decimal(20);
    acheter(etat, portable);
    expect(etat.calculTotal.toNumber()).toBe(20);
  });

  it("un lot s'achète en entier ou pas du tout", () => {
    const etat = creerEtat();
    const prix = coutLot(portable, 0, 10);
    etat.calcul = prix.sub(1);
    expect(acheter(etat, portable, 10)).toBe(false);
    expect(quantite(etat, portable.id)).toBe(0);
    etat.calcul = prix.add(1);
    expect(acheter(etat, portable, 10)).toBe(true);
    expect(quantite(etat, portable.id)).toBe(10);
    expect(etat.calcul.toNumber()).toBeCloseTo(1);
  });

  it("refuse une quantité absurde", () => {
    const etat = creerEtat();
    etat.calcul = new Decimal(1e9);
    for (const n of [0, -1, 2.5, NaN]) expect(acheter(etat, portable, n)).toBe(false);
    expect(quantite(etat, portable.id)).toBe(0);
  });
});

describe("achat maximal", () => {
  it("vaut 0 sans assez de Calcul pour un seul", () => {
    expect(maxAchetable(portable, 0, new Decimal(14))).toBe(0);
  });

  it("vaut 1 au prix exact", () => {
    expect(maxAchetable(portable, 0, new Decimal(15))).toBe(1);
  });

  it("est le plus grand lot abordable, à l'unité près", () => {
    for (const [possedes, calcul] of [
      [0, 100],
      [3, 1_000],
      [12, 50_000],
      [40, 1e9],
      [0, 1e30],
    ]) {
      const budget = new Decimal(calcul);
      const n = maxAchetable(carte, possedes, budget);
      expect(n).toBeGreaterThan(0);
      expect(coutLot(carte, possedes, n).lte(budget)).toBe(true);
      expect(coutLot(carte, possedes, n + 1).gt(budget)).toBe(true);
    }
  });

  it("fonctionne avec un budget au-delà de 10^308", () => {
    const budget = new Decimal("1e1000");
    const n = maxAchetable(portable, 0, budget);
    expect(coutLot(portable, 0, n).lte(budget)).toBe(true);
    expect(coutLot(portable, 0, n + 1).gt(budget)).toBe(true);
  });
});

describe("paliers", () => {
  it("se déclenchent à 25, 50, 100, puis doublent", () => {
    const attendus: [number, number][] = [
      [0, 0],
      [24, 0],
      [25, 1],
      [49, 1],
      [50, 2],
      [99, 2],
      [100, 3],
      [199, 3],
      [200, 4],
      [400, 5],
      [799, 5],
      [800, 6],
    ];
    for (const [possedes, paliers] of attendus) expect(paliersAtteints(possedes), `${possedes}`).toBe(paliers);
  });

  it("annoncent le prochain seuil", () => {
    expect(prochainPalier(0)).toBe(25);
    expect(prochainPalier(25)).toBe(50);
    expect(prochainPalier(50)).toBe(100);
    expect(prochainPalier(100)).toBe(200);
    expect(prochainPalier(350)).toBe(400);
  });

  it("chaque palier double la production du générateur", () => {
    const etat = creerEtat();
    etat.materiel[carte.id] = 24;
    expect(productionDe(etat, carte).toNumber()).toBe(24);
    etat.materiel[carte.id] = 25;
    expect(productionDe(etat, carte).toNumber()).toBe(50);
    etat.materiel[carte.id] = 100;
    expect(productionDe(etat, carte).toNumber()).toBe(800);
  });
});

describe("production", () => {
  it("additionne tous les générateurs", () => {
    const etat = creerEtat();
    expect(productionParSeconde(etat).toNumber()).toBe(0);
    etat.materiel[portable.id] = 10; // 10 × 0,1
    etat.materiel[carte.id] = 3; // 3 × 1
    expect(productionParSeconde(etat).toNumber()).toBeCloseTo(4);
  });

  it("une amélioration de générateur ne touche que le sien", () => {
    const etat = creerEtat();
    etat.materiel[portable.id] = 10;
    etat.materiel[carte.id] = 3;
    etat.ameliorations.add("pate-thermique"); // portable ×2
    expect(productionDe(etat, portable).toNumber()).toBeCloseTo(2);
    expect(productionDe(etat, carte).toNumber()).toBeCloseTo(3);
  });

  it("cumule améliorations, paliers et bonus global", () => {
    const etat = creerEtat();
    etat.materiel[carte.id] = 25; // palier ×2
    etat.ameliorations.add("pilotes-a-jour"); // ×2
    etat.ameliorations.add("refroidissement-liquide"); // ×2
    etat.ameliorations.add("cafe-pour-noor"); // ×1,25
    expect(productionUnitaire(etat, carte).toNumber()).toBeCloseTo(10);
    expect(productionParSeconde(etat).toNumber()).toBeCloseTo(250);
  });
});

describe("apparition", () => {
  it("un générateur apparaît à la moitié de son prix, et reste visible une fois possédé", () => {
    const etat = creerEtat();
    expect(estVisible(etat, portable)).toBe(false);
    etat.calculTotal = new Decimal(8);
    expect(estVisible(etat, portable)).toBe(true);
    expect(estVisible(etat, carte)).toBe(false);
    etat.materiel[carte.id] = 1;
    expect(estVisible(etat, carte)).toBe(true);
  });

  it("le matériel hors de la planète attend la mise en ligne", () => {
    const ferme = GENERATEURS.find((g) => g.id === "ferme-orbitale")!;
    const etat = creerEtat();
    etat.calculTotal = new Decimal(1e12);
    expect(estVisible(etat, ferme)).toBe(false);
    etat.deploye = true;
    expect(estVisible(etat, ferme)).toBe(true);
  });

  it("les générateurs sont classés par prix et par production croissants", () => {
    for (let i = 1; i < GENERATEURS.length; i++) {
      expect(new Decimal(GENERATEURS[i].coutBase).gt(GENERATEURS[i - 1].coutBase)).toBe(true);
      expect(new Decimal(GENERATEURS[i].productionBase).gt(GENERATEURS[i - 1].productionBase)).toBe(true);
    }
  });
});
