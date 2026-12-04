import { describe, expect, it } from "vitest";
import Decimal from "break_eternity.js";
import { RECHERCHES } from "../contenu/recherches";
import { avancer } from "./actions";
import {
  acheterRecherche,
  confianceParSeconde,
  COUT_DEPLOIEMENT,
  deployer,
  deploiementVisible,
  donneesParSeconde,
  multiplicateurDonnees,
  multiplicateurProductionDeploiement,
  peutDeployer,
  prochaineSubvention,
  seuilSubvention,
  subventionsObtenues,
} from "./deploiement";
import { creerEtat } from "./etat";
import { debloquerJournal } from "./journal";
import { productionParSeconde } from "./materiel";
import { intuitionsAGagner, reentrainer, SEUIL_REENTRAINEMENT } from "./prestige";
import { pret } from "./pourTests";

const recherche = (id: string) => {
  const trouvee = RECHERCHES.find((r) => r.id === id);
  if (!trouvee) throw new Error(`Recherche ${id} introuvable`);
  return trouvee;
};

/** Une partie en ligne, avec 10 centres de données (1 Donnée par seconde). */
function enLigne() {
  const etat = creerEtat();
  etat.reentrainements = 1;
  etat.deploye = true;
  etat.materiel["centre-donnees"] = 10;
  return etat;
}

describe("mise en ligne", () => {
  it("n'est proposée qu'après un Réentraînement, avec un centre de données", () => {
    const etat = creerEtat();
    etat.calcul = new Decimal(COUT_DEPLOIEMENT * 10);
    etat.materiel["centre-donnees"] = 3;
    expect(deploiementVisible(etat)).toBe(false);
    expect(deployer(etat)).toBe(false);
    etat.reentrainements = 1;
    expect(deploiementVisible(etat)).toBe(true);
    expect(peutDeployer(etat)).toBe(true);
  });

  it("coûte du Calcul et ne se fait qu'une fois", () => {
    const etat = creerEtat();
    etat.reentrainements = 1;
    etat.materiel["centre-donnees"] = 1;
    etat.calcul = new Decimal(COUT_DEPLOIEMENT - 1);
    expect(deployer(etat)).toBe(false);
    expect(etat.deploye).toBe(false);
    etat.calcul = new Decimal(COUT_DEPLOIEMENT * 3);
    expect(deployer(etat)).toBe(true);
    expect(etat.deploye).toBe(true);
    expect(etat.calcul.toNumber()).toBe(COUT_DEPLOIEMENT * 2);
    expect(deployer(etat)).toBe(false);
    expect(etat.calcul.toNumber()).toBe(COUT_DEPLOIEMENT * 2);
  });

  it("reste visible une fois faite, même sans centre de données", () => {
    const etat = creerEtat();
    etat.deploye = true;
    expect(deploiementVisible(etat)).toBe(true);
  });
});

describe("Données", () => {
  it("ne s'accumulent pas hors ligne", () => {
    const etat = creerEtat();
    etat.materiel["centre-donnees"] = 10;
    avancer(etat, 100);
    expect(etat.donnees.eq(0)).toBe(true);
    expect(etat.confiance).toBe(0);
  });

  it("viennent du matériel lourd, pas des portables", () => {
    const etat = enLigne();
    expect(donneesParSeconde(etat).toNumber()).toBeCloseTo(1);
    etat.materiel.portable = 500;
    expect(donneesParSeconde(etat).toNumber()).toBeCloseTo(1);
    etat.materiel["ferme-orbitale"] = 10;
    expect(donneesParSeconde(etat).toNumber()).toBeCloseTo(4);
  });

  it("s'accumulent avec le temps", () => {
    const etat = enLigne();
    avancer(etat, 5);
    expect(etat.donnees.toNumber()).toBeCloseTo(5);
  });

  it("donnent +50 % de production par facteur 10", () => {
    const etat = enLigne();
    expect(multiplicateurDonnees(etat)).toBe(1);
    etat.donnees = new Decimal(9);
    expect(multiplicateurDonnees(etat)).toBeCloseTo(1.5);
    etat.donnees = new Decimal(999);
    expect(multiplicateurDonnees(etat)).toBeCloseTo(2.5);
  });

  it("multiplient vraiment la production de Calcul", () => {
    const etat = enLigne();
    const avant = productionParSeconde(etat).toNumber();
    etat.donnees = new Decimal(999);
    expect(productionParSeconde(etat).toNumber()).toBeCloseTo(avant * 2.5);
  });

  it("un long temps écoulé reste proche de plusieurs petits pas", () => {
    const a = enLigne();
    const b = enLigne();
    avancer(a, 3600);
    for (let i = 0; i < 3600; i++) avancer(b, 1);
    expect(a.donnees.toNumber()).toBeCloseTo(b.donnees.toNumber(), 3);
    const ecart = a.calculTotal.sub(b.calculTotal).abs().div(b.calculTotal).toNumber();
    expect(ecart).toBeLessThan(0.02);
  });
});

describe("Recherche", () => {
  it("se paie en Données et ne s'achète qu'une fois", () => {
    const etat = enLigne();
    const nettoyage = recherche("nettoyage-des-donnees");
    etat.donnees = new Decimal(49);
    expect(acheterRecherche(etat, nettoyage)).toBe(false);
    etat.donnees = new Decimal(80);
    expect(acheterRecherche(etat, nettoyage)).toBe(true);
    expect(etat.donnees.toNumber()).toBe(30);
    expect(acheterRecherche(etat, nettoyage)).toBe(false);
  });

  it("est impossible hors ligne", () => {
    const etat = creerEtat();
    etat.donnees = new Decimal(1e6);
    expect(acheterRecherche(etat, recherche("nettoyage-des-donnees"))).toBe(false);
  });

  it("les bonus de Données se multiplient", () => {
    const etat = enLigne();
    etat.recherches.add("nettoyage-des-donnees"); // ×2
    etat.recherches.add("augmentation-de-donnees"); // ×3
    expect(donneesParSeconde(etat).toNumber()).toBeCloseTo(6);
  });

  it("l'apprentissage par transfert double la production", () => {
    const etat = enLigne();
    const avant = productionParSeconde(etat).toNumber();
    etat.recherches.add("apprentissage-par-transfert");
    expect(productionParSeconde(etat).toNumber()).toBeCloseTo(avant * 2);
  });

  it("la distillation augmente les Intuitions gagnées de moitié", () => {
    const etat = enLigne();
    etat.calculTotal = new Decimal(SEUIL_REENTRAINEMENT).mul(16); // √16 = 4
    expect(intuitionsAGagner(etat).toNumber()).toBe(4);
    etat.recherches.add("distillation");
    expect(intuitionsAGagner(etat).toNumber()).toBe(6);
  });
});

describe("Confiance et subventions", () => {
  it("monte d'un point par minute en ligne", () => {
    const etat = enLigne();
    expect(confianceParSeconde(etat)).toBeCloseTo(1 / 60);
    avancer(etat, 600);
    expect(etat.confiance).toBeCloseTo(10);
  });

  it("monte plus vite avec la Recherche", () => {
    const etat = enLigne();
    etat.recherches.add("evaluations-honnetes"); // ×2
    etat.recherches.add("interpretabilite"); // ×3
    expect(confianceParSeconde(etat)).toBeCloseTo(6 / 60);
  });

  it("les seuils sont 5, 15, 30, 60, 120, puis doublent sans fin", () => {
    expect([0, 1, 2, 3, 4, 5, 6, 7].map(seuilSubvention)).toEqual([5, 15, 30, 60, 120, 240, 480, 960]);
  });

  it("compte les subventions obtenues et annonce la suivante", () => {
    const etat = enLigne();
    expect(subventionsObtenues(etat)).toBe(0);
    expect(prochaineSubvention(etat)).toBe(5);
    etat.confiance = 30;
    expect(subventionsObtenues(etat)).toBe(3);
    expect(prochaineSubvention(etat)).toBe(60);
    etat.confiance = 500;
    expect(subventionsObtenues(etat)).toBe(7);
  });

  it("chaque subvention multiplie la production par 1,25", () => {
    const etat = enLigne();
    etat.confiance = 15;
    expect(multiplicateurProductionDeploiement(etat).toNumber()).toBeCloseTo(1.25 ** 2);
  });

  it("ne compte pas tant que GRAINE n'est pas en ligne", () => {
    const etat = creerEtat();
    etat.confiance = 100;
    etat.donnees = new Decimal(1e6);
    expect(multiplicateurProductionDeploiement(etat).toNumber()).toBe(1);
  });
});

describe("Réentraînement en acte III", () => {
  it("garde Données, Recherches, le déploiement et la Confiance", () => {
    const etat = enLigne();
    etat.calculTotal = new Decimal(SEUIL_REENTRAINEMENT).mul(4);
    etat.donnees = new Decimal(5_000);
    etat.confiance = 42;
    etat.recherches.add("nettoyage-des-donnees");
    expect(reentrainer(pret(etat))).toBe(true);
    expect(etat.donnees.eq(5_000)).toBe(true);
    expect([...etat.recherches]).toEqual(["nettoyage-des-donnees"]);
    expect(etat.deploye).toBe(true);
    expect(etat.confiance).toBe(42);
  });
});

describe("journal de l'acte III", () => {
  it("s'ouvre à la mise en ligne", () => {
    const etat = creerEtat();
    debloquerJournal(etat);
    etat.reentrainements = 1;
    etat.materiel["centre-donnees"] = 1;
    etat.calcul = new Decimal(COUT_DEPLOIEMENT);
    debloquerJournal(etat);
    deployer(etat);
    expect(debloquerJournal(etat).map((e) => e.id)).toEqual(["en-ligne"]);
  });
});
