import { describe, expect, it } from "vitest";
import Decimal from "break_eternity.js";
import { ARCHITECTURES } from "../contenu/architectures";
import { avancer, valeurClic } from "./actions";
import { creerEtat } from "./etat";
import { debloquerJournal } from "./journal";
import { productionParSeconde } from "./materiel";
import {
  changerDeParadigme,
  intuitionsPourProchainParadigme,
  paradigmesAGagner,
  paradigmeVisible,
  peutChangerDeParadigme,
  SEUIL_PARADIGME,
  attenteParadigme,
  ERE_MIN_S,
} from "./paradigme";
import {
  attenteReentrainement,
  CYCLE_MIN_S,
  intuitionsAGagner,
  peutReentrainer,
  reentrainer,
  SEUIL_REENTRAINEMENT,
} from "./prestige";
import { pret } from "./pourTests";

/** Une partie avancée : arbre entamé, en ligne, de quoi gagner 2 Paradigmes. */
function ereAvancee() {
  const etat = creerEtat();
  etat.calcul = new Decimal(9_999);
  etat.calculTotal = new Decimal(5e8);
  etat.materiel = { portable: 40, "centre-donnees": 12 };
  etat.ameliorations = new Set(["taux-apprentissage"]);
  etat.journal = ["demarrage", "le-chat"];
  etat.intuitions = new Decimal(7);
  etat.intuitionsTotales = new Decimal(SEUIL_PARADIGME * 4.5);
  etat.arbre = new Set(["memoire-des-gestes", "doigte"]);
  etat.reentrainements = 12;
  etat.deploye = true;
  etat.donnees = new Decimal(800);
  etat.confiance = 33;
  etat.recherches = new Set(["nettoyage-des-donnees"]);
  etat.dureeCycle = 900;
  return etat;
}

/** Dix cartes graphiques (10 Calcul / s) avec `n` Paradigmes et une architecture. */
function avecParadigmes(n: number, architecture: string | null) {
  const etat = creerEtat();
  etat.materiel["carte-graphique"] = 10;
  etat.paradigmes = new Decimal(n);
  etat.architecture = architecture;
  return etat;
}

describe("gain de Paradigmes", () => {
  it("vaut 1 au seuil, puis 1 de plus à chaque doublement des Intuitions de l'ère", () => {
    const etat = creerEtat();
    const cas: [number, number][] = [
      [0, 0],
      [0.99, 0],
      [1, 1],
      [1.99, 1],
      [2, 2],
      [4, 3],
      [7.9, 3],
      [8, 4],
      [1024, 11],
      [1e30, 100],
    ];
    for (const [multiple, attendu] of cas) {
      etat.intuitionsTotales = new Decimal(SEUIL_PARADIGME * multiple);
      expect(paradigmesAGagner(etat).toNumber(), `${multiple} × seuil`).toBe(attendu);
    }
  });

  it("annonce les Intuitions à atteindre pour le suivant", () => {
    const etat = creerEtat();
    expect(intuitionsPourProchainParadigme(etat).toNumber()).toBe(SEUIL_PARADIGME);
    etat.intuitionsTotales = new Decimal(SEUIL_PARADIGME);
    expect(intuitionsPourProchainParadigme(etat).toNumber()).toBe(SEUIL_PARADIGME * 2);
    etat.intuitionsTotales = new Decimal(SEUIL_PARADIGME * 5);
    expect(intuitionsPourProchainParadigme(etat).toNumber()).toBe(SEUIL_PARADIGME * 8);
  });

  it("le panneau s'annonce au quart du seuil, puis reste", () => {
    const etat = creerEtat();
    expect(paradigmeVisible(etat)).toBe(false);
    etat.intuitionsTotales = new Decimal(SEUIL_PARADIGME / 4);
    expect(paradigmeVisible(etat)).toBe(true);
    etat.intuitionsTotales = new Decimal(0);
    // Le compteur de toute la partie : il survit à la Descente, donc le panneau ne se recache pas.
    etat.stats.changements = 1;
    expect(paradigmeVisible(etat)).toBe(true);
  });
});

describe("durées minimales", () => {
  it("un cycle dure au moins une minute : le Réentraînement attend, même avec de quoi gagner", () => {
    const etat = creerEtat();
    etat.calculTotal = new Decimal(SEUIL_REENTRAINEMENT).mul(100);
    etat.dureeCycle = 59;
    expect(attenteReentrainement(etat)).toBe(1);
    expect(peutReentrainer(etat)).toBe(false);
    expect(reentrainer(etat)).toBe(false);
    etat.dureeCycle = CYCLE_MIN_S;
    expect(attenteReentrainement(etat)).toBe(0);
    expect(reentrainer(etat)).toBe(true);
    expect(etat.dureeCycle).toBe(0);
  });

  it("une ère dure au moins deux minutes, et le Réentraînement ne la remet pas à zéro", () => {
    const etat = ereAvancee();
    etat.dureeEre = 30;
    expect(attenteParadigme(etat)).toBe(90);
    expect(peutChangerDeParadigme(etat)).toBe(false);
    expect(changerDeParadigme(etat, "attention")).toBe(false);
    reentrainer(pret(etat));
    expect(etat.dureeEre).toBe(ERE_MIN_S);
    expect(changerDeParadigme(etat, "attention")).toBe(true);
    expect(etat.dureeEre).toBe(0);
    expect(etat.stats.derniereArchitecture).toBe("attention");
  });

  it("le temps qui passe fait avancer le cycle et l'ère ensemble", () => {
    const etat = creerEtat();
    avancer(etat, 75);
    expect(etat.dureeCycle).toBe(75);
    expect(etat.dureeEre).toBe(75);
  });
});

describe("changement de paradigme", () => {
  it("est refusé sous le seuil et ne change rien", () => {
    const etat = ereAvancee();
    etat.intuitionsTotales = new Decimal(SEUIL_PARADIGME - 1);
    expect(peutChangerDeParadigme(etat)).toBe(false);
    expect(changerDeParadigme(pret(etat), "attention")).toBe(false);
    expect(etat.arbre.size).toBe(2);
    expect(etat.changements).toBe(0);
  });

  it("est refusé pour une architecture inconnue", () => {
    const etat = ereAvancee();
    expect(changerDeParadigme(pret(etat), "inventee")).toBe(false);
    expect(etat.paradigmes.eq(0)).toBe(true);
    expect(etat.arbre.size).toBe(2);
  });

  it("crédite les Paradigmes et adopte l'architecture", () => {
    const etat = ereAvancee(); // 4,5 × seuil : deux doublements passés → 3
    expect(changerDeParadigme(pret(etat), "recurrence")).toBe(true);
    expect(etat.paradigmes.toNumber()).toBe(3);
    expect(etat.architecture).toBe("recurrence");
    expect(etat.changements).toBe(1);
  });

  it("efface les Intuitions, les Données et le cycle en cours, mais garde l'arbre", () => {
    const etat = ereAvancee();
    changerDeParadigme(pret(etat), "attention");
    expect(etat.intuitions.eq(0)).toBe(true);
    expect(etat.intuitionsTotales.eq(0)).toBe(true);
    // L'arbre se paie une seule fois par partie.
    expect(etat.arbre.size).toBe(2);
    expect(etat.dureeEre).toBe(0);
    // Il reste de quoi payer le premier matériel, hors du Calcul produit dans le cycle.
    expect(etat.calcul.gte(15)).toBe(true);
    expect(etat.calculTotal.eq(0)).toBe(true);
    expect(etat.materiel).toEqual({});
    expect(etat.ameliorations.size).toBe(0);
    expect(etat.donnees.eq(0)).toBe(true);
    expect(etat.recherches.size).toBe(0);
    expect(etat.dureeCycle).toBe(0);
  });

  it("garde le journal, la mise en ligne, la Confiance et le compte des Réentraînements", () => {
    const etat = ereAvancee();
    changerDeParadigme(pret(etat), "attention");
    expect(etat.journal).toEqual(["demarrage", "le-chat"]);
    expect(etat.deploye).toBe(true);
    expect(etat.confiance).toBe(33);
    expect(etat.reentrainements).toBe(12);
  });

  it("les Paradigmes s'additionnent et l'architecture peut changer", () => {
    const etat = ereAvancee();
    changerDeParadigme(pret(etat), "attention");
    etat.intuitionsTotales = new Decimal(SEUIL_PARADIGME);
    changerDeParadigme(pret(etat), "diffusion");
    expect(etat.paradigmes.toNumber()).toBe(4);
    expect(etat.architecture).toBe("diffusion");
    expect(etat.changements).toBe(2);
  });
});

describe("bonus de base des Paradigmes", () => {
  it("chaque Paradigme ajoute +100 % de production", () => {
    expect(productionParSeconde(avecParadigmes(0, null)).toNumber()).toBe(10);
    expect(productionParSeconde(avecParadigmes(1, null)).toNumber()).toBe(20);
    expect(productionParSeconde(avecParadigmes(3, null)).toNumber()).toBe(40);
  });
});

describe("architectures", () => {
  it("ont des identifiants uniques", () => {
    const ids = ARCHITECTURES.map((a) => a.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBe(3);
  });

  it("Attention : chaque exemplaire possédé renforce tous les autres", () => {
    // 10 exemplaires × 0,5 % × 2 Paradigmes = +10 %, en plus du ×3 de base.
    const etat = avecParadigmes(2, "attention");
    expect(productionParSeconde(etat).toNumber()).toBeCloseTo(10 * 3 * 1.1);
    etat.materiel.portable = 190; // 200 exemplaires → +200 %
    const cartes = 10 * 3 * 3;
    const portables = 190 * 0.1 * 2 ** 3 * 3 * 3; // 3 paliers à 190 portables
    expect(productionParSeconde(etat).toNumber()).toBeCloseTo(cartes + portables);
  });

  it("Récurrence : la production monte avec la durée du cycle, jusqu'au plafond", () => {
    const etat = avecParadigmes(1, "recurrence");
    expect(productionParSeconde(etat).toNumber()).toBeCloseTo(20);
    etat.dureeCycle = 20 * 60; // 20 min × 5 % = +100 %
    expect(productionParSeconde(etat).toNumber()).toBeCloseTo(40);
    etat.dureeCycle = 240 * 60;
    const auPlafond = productionParSeconde(etat).toNumber();
    etat.dureeCycle = 1000 * 60;
    expect(productionParSeconde(etat).toNumber()).toBeCloseTo(auPlafond);
  });

  it("Récurrence : le temps qui passe allonge le cycle, un Réentraînement le remet à zéro", () => {
    const etat = avecParadigmes(1, "recurrence");
    avancer(etat, 90);
    expect(etat.dureeCycle).toBeCloseTo(90);
    etat.calculTotal = new Decimal(SEUIL_REENTRAINEMENT);
    reentrainer(pret(etat));
    expect(etat.dureeCycle).toBe(0);
  });

  it("Récurrence : une longue absence reste proche du jeu en direct", () => {
    const a = avecParadigmes(2, "recurrence");
    const b = avecParadigmes(2, "recurrence");
    avancer(a, 3600);
    for (let i = 0; i < 3600; i++) avancer(b, 1);
    const ecart = a.calculTotal.sub(b.calculTotal).abs().div(b.calculTotal).toNumber();
    expect(ecart).toBeLessThan(0.02);
  });

  it("Diffusion : plus d'Intuitions par Réentraînement", () => {
    const etat = avecParadigmes(2, "diffusion"); // +50 % × 2 = ×2
    etat.calculTotal = new Decimal(SEUIL_REENTRAINEMENT).mul(9); // √9 = 3
    expect(intuitionsAGagner(etat).toNumber()).toBe(6);
    etat.architecture = "attention";
    expect(intuitionsAGagner(etat).toNumber()).toBe(3);
  });

  it("Diffusion : chaque clic rapporte une part de la production", () => {
    const etat = avecParadigmes(5, "diffusion"); // 2 % × 5 = 10 % de 60 / s
    expect(valeurClic(etat).toNumber()).toBeCloseTo(1 + 6);
    etat.architecture = null;
    expect(valeurClic(etat).toNumber()).toBe(1);
  });
});

describe("journal de l'acte IV", () => {
  it("le premier changement ouvre l'acte et présente l'architecture adoptée", () => {
    const etat = ereAvancee();
    debloquerJournal(etat);
    changerDeParadigme(pret(etat), "recurrence");
    expect(debloquerJournal(etat).map((e) => e.id)).toEqual(["comme-tu-m-appelais", "architecture-recurrence"]);
  });
});
