import { describe, expect, it } from "vitest";
import Decimal from "break_eternity.js";
import { AMELIORATIONS } from "../contenu/ameliorations";
import { creerEtat } from "./etat";
import { prochainObjectif } from "./objectif";
import { SEUIL_REENTRAINEMENT } from "./prestige";

describe("prochain objectif", () => {
  it("n'existe pas tant que rien n'est en vue", () => {
    expect(prochainObjectif(creerEtat())).toBeNull();
  });

  it("vise le premier matériel dès qu'il apparaît, sans durée tant que rien ne produit", () => {
    const etat = creerEtat();
    etat.calcul = new Decimal(9);
    etat.calculTotal = new Decimal(9);
    const objectif = prochainObjectif(etat);
    expect(objectif?.libelle).toBe("Portable d'occasion");
    expect(objectif?.pret).toBe(false);
    expect(objectif?.secondes).toBeNull();
    expect(objectif?.manque.toNumber()).toBe(6);
  });

  it("annonce ce qui est déjà à portée", () => {
    const etat = creerEtat();
    etat.calcul = new Decimal(20);
    etat.calculTotal = new Decimal(20);
    const objectif = prochainObjectif(etat);
    expect(objectif).toMatchObject({ libelle: "Portable d'occasion", pret: true, secondes: 0 });
  });

  it("estime le temps restant d'après la production", () => {
    const etat = creerEtat();
    etat.materiel.portable = 10; // 1 / s
    etat.calcul = new Decimal(40);
    etat.calculTotal = new Decimal(60); // la Carte graphique (100) est visible
    const objectif = prochainObjectif(etat);
    expect(objectif?.libelle).toBe("Carte graphique");
    expect(objectif?.secondes).toBeCloseTo(60);
  });

  it("choisit le plus proche entre un matériel et une amélioration", () => {
    const etat = creerEtat();
    etat.materiel.portable = 10; // 1 / s ; la Pâte thermique (150) est proposée
    etat.calcul = new Decimal(90);
    etat.calculTotal = new Decimal(260); // Taux d'apprentissage (100) proposé aussi
    // Il manque 10 pour la Carte graphique et pour le Taux d'apprentissage, 60 pour la Pâte thermique.
    const objectif = prochainObjectif(etat);
    expect(objectif?.manque.toNumber()).toBe(10);
    expect(["Carte graphique", "Taux d'apprentissage"]).toContain(objectif?.libelle);
  });

  it("vise la première Intuition quand le Réentraînement est en vue", () => {
    const etat = creerEtat();
    etat.materiel = { portable: 1, "carte-graphique": 1, "baie-serveurs": 1, "cluster-labo": 1, "centre-donnees": 100 };
    etat.ameliorations = new Set(AMELIORATIONS.map((a) => a.id)); // plus rien d'autre à acheter de neuf
    etat.calcul = new Decimal(0);
    etat.calculTotal = new Decimal(SEUIL_REENTRAINEMENT).mul(0.99);
    const objectif = prochainObjectif(etat);
    expect(objectif?.libelle).toBe("une première Intuition");
    expect(objectif?.pret).toBe(false);
    expect(objectif?.secondes).toBeGreaterThan(0);
  });

  it("annonce une Intuition de plus une fois la première acquise", () => {
    const etat = creerEtat();
    etat.materiel = { portable: 1, "carte-graphique": 1, "baie-serveurs": 1, "cluster-labo": 1, "centre-donnees": 100 };
    etat.ameliorations = new Set(AMELIORATIONS.map((a) => a.id));
    etat.calculTotal = new Decimal(SEUIL_REENTRAINEMENT).mul(3.999);
    expect(prochainObjectif(etat)?.libelle).toBe("une Intuition de plus");
  });

  it("au début d'un cycle suivant, ne vise pas encore l'Intuition, trop loin", () => {
    // Juste après un Réentraînement : rien à acheter de neuf, et l'Intuition demande encore tout le cycle.
    const etat = creerEtat();
    etat.reentrainements = 1;
    etat.calculTotal = new Decimal(0);
    // Depuis la 1.9.3, le Portable est de nouveau en vue dès le début du cycle.
    expect(prochainObjectif(etat)?.libelle).toBe("Portable d'occasion");
    etat.materiel = { portable: 1 };
    etat.calculTotal = new Decimal(5);
    expect(prochainObjectif(etat)?.libelle).not.toContain("Intuition");
  });

  it("parle de l'Intuition de ce cycle, et non de la première, après un Réentraînement", () => {
    const etat = creerEtat();
    etat.reentrainements = 2;
    etat.materiel = { portable: 1, "carte-graphique": 1, "baie-serveurs": 1, "cluster-labo": 1, "centre-donnees": 100 };
    etat.ameliorations = new Set(AMELIORATIONS.map((a) => a.id));
    etat.calculTotal = new Decimal(SEUIL_REENTRAINEMENT).mul(0.5);
    expect(prochainObjectif(etat)?.libelle).toBe("l'Intuition de ce cycle");
    etat.calculTotal = new Decimal(SEUIL_REENTRAINEMENT).mul(0.05);
    expect(prochainObjectif(etat)?.libelle).not.toContain("Intuition");
  });

  it("se rabat sur le matériel le plus rentable quand il n'y a rien de neuf", () => {
    const etat = creerEtat();
    // Tout le matériel de départ possédé, aucune amélioration proposée, Réentraînement pas en vue.
    etat.materiel = { portable: 1, "carte-graphique": 1, "baie-serveurs": 1, "cluster-labo": 1, "centre-donnees": 1 };
    etat.calculTotal = new Decimal(40);
    const objectif = prochainObjectif(etat);
    expect(objectif).not.toBeNull();
    expect(objectif?.pret).toBe(false);
    expect(objectif?.secondes).toBeGreaterThan(0);
  });

  it("ne prend pas l'Intuition pour prête quand les grands nombres perdent leur précision", () => {
    const etat = creerEtat();
    etat.reentrainements = 1;
    etat.materiel = { portable: 1 };
    etat.calcul = new Decimal(0);
    etat.calculTotal = new Decimal("1.3e100");
    const objectif = prochainObjectif(etat);
    expect(objectif?.libelle).not.toContain("Intuition");
  });

  it("reste calculable avec des nombres au-delà de 10^308", () => {
    const etat = creerEtat();
    etat.deploye = true;
    etat.reentrainements = 1;
    etat.materiel["substrat-400"] = 5;
    etat.calcul = new Decimal("1e500");
    etat.calculTotal = new Decimal("1e600");
    const objectif = prochainObjectif(etat);
    expect(objectif).not.toBeNull();
    expect(objectif!.manque.isFinite()).toBe(true);
    expect(Number.isNaN(objectif!.secondes)).toBe(false);
  });
});
