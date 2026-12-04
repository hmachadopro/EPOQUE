import { describe, expect, it } from "vitest";
import Decimal from "break_eternity.js";
import { ARBRE } from "../contenu/intuitions";
import { valeurClic } from "./actions";
import { creerEtat } from "./etat";
import { productionParSeconde } from "./materiel";
import {
  acheterNoeud,
  calculPourProchaineIntuition,
  intuitionsAGagner,
  peutAcheterNoeud,
  peutReentrainer,
  reentrainer,
  SEUIL_REENTRAINEMENT,
} from "./prestige";
import { pret } from "./pourTests";

const noeud = (id: string) => {
  const trouve = ARBRE.find((n) => n.id === id);
  if (!trouve) throw new Error(`Nœud ${id} introuvable`);
  return trouve;
};

function cycleAvance() {
  const etat = creerEtat();
  etat.calcul = new Decimal(5_000);
  etat.calculTotal = new Decimal(SEUIL_REENTRAINEMENT).mul(9.5);
  etat.materiel = { portable: 30, "centre-donnees": 4 };
  etat.ameliorations = new Set(["taux-apprentissage", "pate-thermique"]);
  etat.journal = ["demarrage", "le-chat"];
  return etat;
}

describe("gain d'Intuitions", () => {
  it("vaut ⌊√(cumul / seuil)⌋", () => {
    const etat = creerEtat();
    const cas: [number, number][] = [
      [0, 0],
      [0.99, 0],
      [1, 1],
      [3.99, 1],
      [4, 2],
      [9, 3],
      [100, 10],
      [1e6, 1000],
    ];
    for (const [multiple, attendu] of cas) {
      etat.calculTotal = new Decimal(SEUIL_REENTRAINEMENT).mul(multiple);
      expect(intuitionsAGagner(etat).toNumber(), `${multiple} × seuil`).toBe(attendu);
    }
  });

  it("annonce le cumul à atteindre pour la suivante", () => {
    const etat = creerEtat();
    expect(calculPourProchaineIntuition(etat).toNumber()).toBe(SEUIL_REENTRAINEMENT);
    etat.calculTotal = new Decimal(SEUIL_REENTRAINEMENT).mul(2);
    expect(calculPourProchaineIntuition(etat).toNumber()).toBe(SEUIL_REENTRAINEMENT * 4);
  });
});

describe("réentraînement", () => {
  it("est refusé sous le seuil et ne change rien", () => {
    const etat = creerEtat();
    etat.calculTotal = new Decimal(SEUIL_REENTRAINEMENT).mul(0.5);
    etat.materiel = { portable: 3 };
    expect(peutReentrainer(etat)).toBe(false);
    expect(reentrainer(pret(etat))).toBe(false);
    expect(etat.materiel).toEqual({ portable: 3 });
    expect(etat.reentrainements).toBe(0);
  });

  it("efface le cycle et garde le journal", () => {
    const etat = cycleAvance();
    expect(reentrainer(pret(etat))).toBe(true);
    // Il reste de quoi payer le premier Portable, hors du Calcul produit dans le cycle.
    expect(etat.calcul.eq(15)).toBe(true);
    expect(etat.calculTotal.eq(0)).toBe(true);
    expect(etat.materiel).toEqual({});
    expect(etat.ameliorations.size).toBe(0);
    expect(etat.journal).toEqual(["demarrage", "le-chat"]);
    expect(etat.reentrainements).toBe(1);
  });

  it("crédite les Intuitions gagnées et les cumule d'un cycle à l'autre", () => {
    const etat = cycleAvance(); // 9,5 × seuil → 3
    reentrainer(pret(etat));
    expect(etat.intuitions.toNumber()).toBe(3);
    expect(etat.intuitionsTotales.toNumber()).toBe(3);
    etat.calculTotal = new Decimal(SEUIL_REENTRAINEMENT).mul(4);
    reentrainer(pret(etat));
    expect(etat.intuitions.toNumber()).toBe(5);
    expect(etat.intuitionsTotales.toNumber()).toBe(5);
    expect(etat.reentrainements).toBe(2);
  });

  it("garde l'arbre acquis", () => {
    const etat = cycleAvance();
    reentrainer(pret(etat));
    acheterNoeud(etat, noeud("memoire-des-gestes"));
    etat.calculTotal = new Decimal(SEUIL_REENTRAINEMENT);
    reentrainer(pret(etat));
    expect(etat.arbre.has("memoire-des-gestes")).toBe(true);
  });
});

describe("arbre d'Intuitions", () => {
  it("un nœud coûte des Intuitions et ne s'achète qu'une fois", () => {
    const etat = creerEtat();
    etat.intuitions = new Decimal(3);
    const racine = noeud("memoire-des-gestes");
    expect(acheterNoeud(etat, racine)).toBe(true);
    expect(etat.intuitions.toNumber()).toBe(2);
    expect(acheterNoeud(etat, racine)).toBe(false);
    expect(etat.intuitions.toNumber()).toBe(2);
  });

  it("refuse un nœud sans assez d'Intuitions", () => {
    const etat = creerEtat();
    expect(acheterNoeud(etat, noeud("memoire-des-gestes"))).toBe(false);
    expect(etat.arbre.size).toBe(0);
  });

  it("refuse un nœud dont les prérequis manquent", () => {
    const etat = creerEtat();
    etat.intuitions = new Decimal(100);
    expect(peutAcheterNoeud(etat, noeud("doigte"))).toBe(false);
    acheterNoeud(etat, noeud("memoire-des-gestes"));
    expect(peutAcheterNoeud(etat, noeud("doigte"))).toBe(true);
    // Architecture profonde demande Résonance ET Bagages.
    acheterNoeud(etat, noeud("doigte"));
    acheterNoeud(etat, noeud("resonance"));
    expect(peutAcheterNoeud(etat, noeud("architecture-profonde"))).toBe(false);
    acheterNoeud(etat, noeud("bagages"));
    expect(peutAcheterNoeud(etat, noeud("architecture-profonde"))).toBe(true);
  });

  it("tous les prérequis existent et précèdent leur nœud", () => {
    const vus = new Set<string>();
    for (const n of ARBRE) {
      for (const requis of n.prerequis) expect(vus.has(requis), `${n.id} ← ${requis}`).toBe(true);
      expect(vus.has(n.id), n.id).toBe(false);
      expect(n.cout, n.id).toBeGreaterThan(0);
      vus.add(n.id);
    }
  });
});

describe("effets de l'arbre", () => {
  it("Mémoire des gestes triple la production", () => {
    const etat = creerEtat();
    etat.materiel["carte-graphique"] = 10;
    expect(productionParSeconde(etat).toNumber()).toBe(10);
    etat.arbre.add("memoire-des-gestes");
    expect(productionParSeconde(etat).toNumber()).toBe(30);
  });

  it("Doigté multiplie le clic par 5, en plus des améliorations", () => {
    const etat = creerEtat();
    etat.arbre.add("doigte");
    expect(valeurClic(etat).toNumber()).toBe(5);
    etat.ameliorations.add("taux-apprentissage");
    expect(valeurClic(etat).toNumber()).toBe(10);
  });

  it("Résonance suit la racine des Intuitions gagnées, dépensées ou non", () => {
    const etat = creerEtat();
    etat.materiel["carte-graphique"] = 10;
    etat.arbre.add("resonance");
    etat.intuitionsTotales = new Decimal(16); // 1 + 0,5 × 4 = ×3
    etat.intuitions = new Decimal(0);
    expect(productionParSeconde(etat).toNumber()).toBeCloseTo(30);
    // Cent fois plus d'Intuitions ne donnent que dix fois plus de bonus.
    etat.intuitionsTotales = new Decimal(1600); // 1 + 0,5 × 40 = ×21
    expect(productionParSeconde(etat).toNumber()).toBeCloseTo(210);
  });

  it("Architecture profonde triple les paliers au lieu de les doubler", () => {
    const etat = creerEtat();
    etat.materiel["carte-graphique"] = 50; // 2 paliers
    expect(productionParSeconde(etat).toNumber()).toBe(200);
    etat.arbre.add("architecture-profonde");
    expect(productionParSeconde(etat).toNumber()).toBe(450);
  });

  it("Bagages offre du Calcul au début du cycle, sans compter dans le cumul", () => {
    const etat = cycleAvance();
    etat.arbre.add("bagages");
    reentrainer(pret(etat));
    expect(etat.calcul.toNumber()).toBe(1_000);
    expect(etat.calculTotal.eq(0)).toBe(true);
  });
});
