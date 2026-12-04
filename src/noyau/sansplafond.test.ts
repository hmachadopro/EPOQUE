import { describe, expect, it } from "vitest";
import Decimal from "break_eternity.js";
import { GENERATEURS, generateurParId, rangSubstrat, substrat } from "../contenu/generateurs";
import { ARBRE } from "../contenu/intuitions";
import { THEOREMES } from "../contenu/theoremes";
import { avancer, valeurClic } from "./actions";
import { generateursEnJeu, rangMaxPossede } from "./catalogue";
import { donneesParSeconde } from "./deploiement";
import { creerEtat } from "./etat";
import { debloquerJournal } from "./journal";
import { acheter, coutSuivant, estVisible, maxAchetable, productionParSeconde } from "./materiel";
import { changerDeParadigme, SEUIL_PARADIGME } from "./paradigme";
import {
  acheterTheoreme,
  coutTheoreme,
  effetTheoreme,
  niveauTheoreme,
  peutAcheterTheoreme,
  theoremesVisibles,
  totalNiveauxTheoremes,
} from "./theoremes";
import { pret } from "./pourTests";

const theoreme = (id: string) => {
  const trouve = THEOREMES.find((t) => t.id === id);
  if (!trouve) throw new Error(`Théorème ${id} introuvable`);
  return trouve;
};

const DERNIER = GENERATEURS[GENERATEURS.length - 1];

function arbreComplet() {
  const etat = creerEtat();
  for (const noeud of ARBRE) etat.arbre.add(noeud.id);
  return etat;
}

describe("substrats", () => {
  it("prolongent le catalogue : chaque rang coûte 25 fois plus et produit 4 fois plus", () => {
    const un = substrat(1);
    expect(new Decimal(un.coutBase).div(DERNIER.coutBase).toNumber()).toBeCloseTo(25);
    expect(new Decimal(un.productionBase).div(DERNIER.productionBase).toNumber()).toBeCloseTo(4);
    const ratio = new Decimal(substrat(8).coutBase).div(substrat(7).coutBase).toNumber();
    expect(ratio).toBeCloseTo(25);
  });

  it("rendent toujours le même objet pour un même rang", () => {
    expect(substrat(3)).toBe(substrat(3));
    expect(generateurParId("substrat-3")).toBe(substrat(3));
  });

  it("ont un nom à chaque rang, sans doublon sur les 300 premiers", () => {
    const noms = new Set<string>();
    for (let rang = 1; rang <= 300; rang++) {
      const nom = substrat(rang).nom;
      expect(nom.trim(), `rang ${rang}`).not.toBe("");
      noms.add(nom);
    }
    expect(noms.size).toBe(300);
    expect(substrat(1).nom).toBe("Cerveau d'étoile à neutrons");
    expect(substrat(31).nom).toBe("Cerveau d'étoile à neutrons, génération 2");
  });

  it("restent calculables bien au-delà de 10^308", () => {
    const lointain = substrat(1000);
    expect(new Decimal(lointain.coutBase).isFinite()).toBe(true);
    expect(new Decimal(lointain.coutBase).gt("1e1000")).toBe(true);
    expect(new Decimal(lointain.productionBase).gt("1e600")).toBe(true);
    expect(coutSuivant(lointain, 50).isFinite()).toBe(true);
  });

  it("reconnaissent leurs identifiants, et seulement eux", () => {
    expect(rangSubstrat("substrat-1")).toBe(1);
    expect(rangSubstrat("substrat-250")).toBe(250);
    for (const faux of ["substrat-0", "substrat-", "substrat--2", "substrat-1.5", "substrat-01", "substrat-999999999", "portable"]) {
      expect(rangSubstrat(faux), faux).toBeNull();
    }
    expect(generateurParId("portable")).toBe(GENERATEURS[0]);
    expect(generateurParId("inconnu")).toBeUndefined();
  });
});

describe("catalogue en jeu", () => {
  it("se limite au catalogue écrit tant que GRAINE n'est pas en ligne", () => {
    const etat = creerEtat();
    etat.materiel["substrat-4"] = 1;
    expect(generateursEnJeu(etat).length).toBe(GENERATEURS.length);
  });

  it("propose un rang de plus que le plus haut possédé", () => {
    const etat = creerEtat();
    etat.deploye = true;
    expect(generateursEnJeu(etat).map((g) => g.id).slice(GENERATEURS.length)).toEqual(["substrat-1"]);
    etat.materiel["substrat-1"] = 2;
    etat.materiel["substrat-2"] = 1;
    expect(rangMaxPossede(etat)).toBe(2);
    expect(generateursEnJeu(etat).map((g) => g.id).slice(GENERATEURS.length)).toEqual([
      "substrat-1",
      "substrat-2",
      "substrat-3",
    ]);
  });

  it("un substrat n'apparaît qu'une fois le rang précédent construit", () => {
    const etat = creerEtat();
    etat.deploye = true;
    etat.calculTotal = new Decimal("1e60");
    expect(estVisible(etat, substrat(1))).toBe(false);
    etat.materiel[DERNIER.id] = 1;
    expect(estVisible(etat, substrat(1))).toBe(true);
    expect(estVisible(etat, substrat(2))).toBe(false);
    etat.materiel["substrat-1"] = 1;
    expect(estVisible(etat, substrat(2))).toBe(true);
  });

  it("un substrat s'achète, produit et fournit des Données", () => {
    const etat = creerEtat();
    etat.deploye = true;
    etat.materiel[DERNIER.id] = 1;
    const un = substrat(1);
    etat.calcul = new Decimal(un.coutBase);
    const avant = productionParSeconde(etat);
    const donneesAvant = donneesParSeconde(etat);
    expect(acheter(etat, un)).toBe(true);
    expect(etat.calcul.eq(0)).toBe(true);
    expect(productionParSeconde(etat).sub(avant).toNumber()).toBeCloseTo(new Decimal(un.productionBase).toNumber());
    expect(donneesParSeconde(etat).sub(donneesAvant).toNumber()).toBeCloseTo(2.7 * 3);
    expect(new Decimal(un.productionBase).toNumber()).toBeCloseTo(44_000 * 4);
  });

  it("l'achat maximal fonctionne à un rang lointain", () => {
    const loin = substrat(400);
    const budget = new Decimal(loin.coutBase).mul(1000);
    const n = maxAchetable(loin, 0, budget);
    expect(n).toBeGreaterThan(10);
  });

  it("une partie avec un substrat lointain avance sans produire de nombre invalide", () => {
    const etat = creerEtat();
    etat.deploye = true;
    // Au rang 600, un exemplaire produit environ 10^366 par seconde : au-delà de ce qu'un nombre ordinaire contient.
    for (let rang = 1; rang <= 600; rang++) etat.materiel[`substrat-${rang}`] = 10;
    avancer(etat, 60);
    expect(etat.calcul.isFinite()).toBe(true);
    expect(etat.calcul.gt("1e360")).toBe(true);
    expect(etat.donnees.isFinite()).toBe(true);
  });
});

describe("Théorèmes", () => {
  it("s'ouvrent quand l'arbre d'Intuitions est complet", () => {
    const etat = creerEtat();
    etat.intuitions = new Decimal(1000);
    expect(theoremesVisibles(etat)).toBe(false);
    expect(acheterTheoreme(etat, theoreme("convergence"))).toBe(false);
    for (const noeud of ARBRE) etat.arbre.add(noeud.id);
    expect(theoremesVisibles(etat)).toBe(true);
    expect(peutAcheterTheoreme(etat, theoreme("convergence"))).toBe(true);
  });

  it("coûtent des Intuitions, de plus en plus cher à chaque niveau", () => {
    const etat = arbreComplet();
    const convergence = theoreme("convergence"); // 5, puis ×3
    etat.intuitions = new Decimal(100);
    expect(coutTheoreme(etat, convergence).toNumber()).toBe(5);
    expect(acheterTheoreme(etat, convergence)).toBe(true);
    expect(etat.intuitions.toNumber()).toBe(95);
    expect(coutTheoreme(etat, convergence).toNumber()).toBe(15);
    acheterTheoreme(etat, convergence);
    acheterTheoreme(etat, convergence);
    expect(niveauTheoreme(etat, convergence)).toBe(3);
    expect(etat.intuitions.toNumber()).toBe(35);
    expect(coutTheoreme(etat, convergence).toNumber()).toBe(135);
  });

  it("refusent l'achat sans assez d'Intuitions", () => {
    const etat = arbreComplet();
    etat.intuitions = new Decimal(4);
    expect(acheterTheoreme(etat, theoreme("convergence"))).toBe(false);
    expect(totalNiveauxTheoremes(etat)).toBe(0);
    expect(etat.intuitions.toNumber()).toBe(4);
  });

  it("n'ont pas de niveau maximal", () => {
    const etat = arbreComplet();
    const convergence = theoreme("convergence");
    etat.intuitions = new Decimal("1e400");
    for (let i = 0; i < 500; i++) expect(acheterTheoreme(etat, convergence)).toBe(true);
    expect(niveauTheoreme(etat, convergence)).toBe(500);
    expect(coutTheoreme(etat, convergence).isFinite()).toBe(true);
    expect(effetTheoreme(etat, convergence).gt("1e80")).toBe(true);
  });

  it("Convergence multiplie la production par 1,5 par niveau", () => {
    const etat = arbreComplet();
    etat.arbre = new Set(); // pas de bonus d'arbre dans ce calcul
    etat.materiel["carte-graphique"] = 10;
    etat.theoremes.convergence = 2;
    expect(productionParSeconde(etat).toNumber()).toBeCloseTo(10 * 1.5 ** 2);
  });

  it("Approximation universelle double le clic par niveau", () => {
    const etat = creerEtat();
    etat.theoremes["approximation-universelle"] = 3;
    expect(valeurClic(etat).toNumber()).toBeCloseTo(8);
  });

  it("Généralisation double les Données par niveau", () => {
    const etat = creerEtat();
    etat.deploye = true;
    etat.materiel["centre-donnees"] = 10;
    etat.theoremes.generalisation = 2;
    expect(donneesParSeconde(etat).toNumber()).toBeCloseTo(4);
  });

  it("restent visibles une fois entamés, et sont perdus au Changement de paradigme", () => {
    const etat = creerEtat();
    etat.theoremes.convergence = 3;
    expect(theoremesVisibles(etat)).toBe(true);
    etat.intuitionsTotales = new Decimal(SEUIL_PARADIGME);
    changerDeParadigme(pret(etat), "attention");
    expect(etat.theoremes).toEqual({});
    expect(theoremesVisibles(etat)).toBe(false);
  });

  it("ont des identifiants uniques, des coûts et des effets croissants", () => {
    const ids = THEOREMES.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const t of THEOREMES) {
      expect(t.coutBase, t.id).toBeGreaterThan(0);
      expect(t.croissance, t.id).toBeGreaterThan(1);
      expect(t.effet.facteur, t.id).toBeGreaterThan(1);
    }
  });
});

describe("journal sans plafond", () => {
  it("réagit au premier Théorème et au premier substrat", () => {
    const etat = arbreComplet();
    etat.deploye = true;
    debloquerJournal(etat);
    etat.intuitions = new Decimal(50);
    acheterTheoreme(etat, theoreme("convergence"));
    expect(debloquerJournal(etat).map((e) => e.id)).toEqual(["premier-theoreme"]);
    etat.materiel["substrat-1"] = 1;
    expect(debloquerJournal(etat).map((e) => e.id)).toEqual(["garder-le-mot"]);
  });
});
