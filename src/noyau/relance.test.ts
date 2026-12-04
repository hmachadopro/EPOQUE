import { describe, expect, it } from "vitest";
import Decimal from "break_eternity.js";
import { GENERATEURS } from "../contenu/generateurs";
import { ARBRE } from "../contenu/intuitions";
import { avancer } from "./actions";
import { agirAutomates, relancerApresReinitialisation, toutAcheterMateriel } from "./automates";
import { descendre } from "./descente";
import { creerEtat, type EtatJeu } from "./etat";
import { appliquerHorsLigne } from "./horsligne";
import { estVisible, productionParSeconde } from "./materiel";
import { changerDeParadigme } from "./paradigme";
import { intuitionsAGagner, reentrainer, SEUIL_REENTRAINEMENT } from "./prestige";
import { loisDe } from "./univers";
import { pret } from "./pourTests";

/**
 * Jusqu'à la 1.9.2, la production restait à zéro après chaque réinitialisation tant que le joueur
 * n'avait pas cliqué : aucun matériel n'était visible, donc l'Acheteuse n'achetait rien.
 * Ces tests partent du cas réel, sans poser de Calcul à la main.
 */

const gen = (id: string) => {
  const trouve = GENERATEURS.find((g) => g.id === id);
  if (!trouve) throw new Error(`Générateur ${id} introuvable`);
  return trouve;
};

/** Une partie avancée, tous les automates débloqués et allumés, prête à réentraîner. */
function partieAutomatisee(arbreComplet: boolean): EtatJeu {
  const etat = creerEtat();
  etat.stats.changements = 3;
  etat.stats.reentrainements = 5;
  etat.automates = { materiel: true, ameliorations: true, reentrainement: true };
  if (arbreComplet) etat.arbre = new Set(ARBRE.map((noeud) => noeud.id));
  etat.calculTotal = new Decimal(SEUIL_REENTRAINEMENT).mul(100);
  etat.materiel = { portable: 50, "carte-graphique": 20 };
  return etat;
}

/** Fait tourner le jeu ouvert, sans un seul clic. */
function tournerSeul(etat: EtatJeu, secondes: number): void {
  for (let t = 0; t < secondes; t++) {
    avancer(etat, 1);
    agirAutomates(etat);
  }
}

describe("relance après une réinitialisation", () => {
  it("une partie neuve commence toujours à zéro, Portable caché", () => {
    const etat = creerEtat();
    expect(etat.calcul.eq(0)).toBe(true);
    expect(estVisible(etat, gen("portable"))).toBe(false);
  });

  it("après un Réentraînement, le Portable est payable et visible, sans rien compter comme produit", () => {
    const etat = partieAutomatisee(false);
    expect(reentrainer(pret(etat))).toBe(true);
    expect(etat.calcul.eq(15)).toBe(true);
    expect(etat.calculTotal.eq(0)).toBe(true);
    expect(estVisible(etat, gen("portable"))).toBe(true);
    // 15 Calcul ne montrent pas la Carte graphique (100) : la liste ne s'ouvre pas d'un coup.
    expect(estVisible(etat, gen("carte-graphique"))).toBe(false);
  });

  it("avec Bagages, on repart avec 1 000 Calcul et le matériel qu'ils laissent entrevoir", () => {
    const etat = partieAutomatisee(true);
    reentrainer(pret(etat));
    expect(etat.calcul.eq(1_000)).toBe(true);
    expect(estVisible(etat, gen("baie-serveurs"))).toBe(true);
  });

  it("une carte de matériel apparue ne disparaît plus quand on dépense le Calcul de départ", () => {
    const etat = partieAutomatisee(true);
    reentrainer(pret(etat));
    const visibles = () => GENERATEURS.filter((g) => estVisible(etat, g)).map((g) => g.id);
    const auDepart = visibles();
    for (let i = 0; i < 40; i++) {
      toutAcheterMateriel(etat, 1);
      for (const id of auDepart) expect(visibles()).toContain(id);
    }
    // Le solde est passé sous la moitié du prix de la Baie (550) : c'est là que la carte disparaissait.
    expect(etat.calcul.lt(550)).toBe(true);
  });

  it("le Calcul de départ ne rapporte aucune Intuition, même avec un gros bonus", () => {
    const etat = partieAutomatisee(true);
    etat.paradigmes = new Decimal(500);
    etat.architecture = "diffusion";
    reentrainer(pret(etat));
    expect(intuitionsAGagner(etat).eq(0)).toBe(true);
  });

  it("après un Réentraînement, les automates relancent la production sans clic", () => {
    const etat = partieAutomatisee(true);
    reentrainer(pret(etat));
    tournerSeul(etat, 3_600);
    expect(productionParSeconde(etat).gt(0)).toBe(true);
    // La Réentraîneuse a pu enchaîner les cycles : c'était impossible avant.
    expect(etat.stats.reentrainements).toBeGreaterThan(6);
  });

  it("sans Bagages non plus, la production ne reste pas à zéro", () => {
    const etat = partieAutomatisee(false);
    reentrainer(pret(etat));
    tournerSeul(etat, 600);
    expect(productionParSeconde(etat).gt(0)).toBe(true);
  });

  it("après un Changement de paradigme, les automates relancent la production sans clic", () => {
    const etat = partieAutomatisee(true);
    etat.intuitionsTotales = new Decimal(80);
    expect(changerDeParadigme(pret(etat), "attention")).toBe(true);
    // L'arbre est gardé : Bagages laisse 1 000 Calcul pour repartir.
    expect(etat.calcul.eq(1_000)).toBe(true);
    tournerSeul(etat, 600);
    expect(productionParSeconde(etat).gt(0)).toBe(true);
  });

  it("après une Descente, les automates relancent la production, quelle que soit la loi", () => {
    // Une graine par loi possible à la Profondeur 1 : « La place manque » change le prix du matériel.
    const vues = new Set<string>();
    for (let graine = 1; graine < 5_000 && vues.size < 6; graine++) {
      const [loi] = loisDe(graine, 1);
      if (!loi || vues.has(loi.id)) continue;
      vues.add(loi.id);
      const etat = partieAutomatisee(true);
      etat.graine = graine;
      etat.paradigmes = new Decimal(1_000);
      expect(descendre(etat)).toBe(true);
      expect(estVisible(etat, gen("portable"))).toBe(true);
      tournerSeul(etat, 600);
      expect(productionParSeconde(etat).gt(0), `loi ${loi.id}`).toBe(true);
    }
    expect(vues.size).toBe(6);
  });

  it("une absence de 8 h avec la Veille enchaîne plusieurs Réentraînements", () => {
    const etat = partieAutomatisee(true);
    etat.reminiscences = { veille: 1 };
    reentrainer(pret(etat));
    const bilan = appliquerHorsLigne(etat, 8 * 3_600);
    expect(bilan.reentrainements).toBeGreaterThanOrEqual(2);
    expect(productionParSeconde(etat).gt(0)).toBe(true);
  });
});

describe("rachat immédiat après une réinitialisation", () => {
  function pretAReentrainer() {
    const etat = creerEtat(1);
    etat.calculTotal = new Decimal(1e9);
    etat.stats.reentrainements = 3;
    etat.stats.changements = 2;
    etat.automates = { materiel: true, reentrainement: true };
    return pret(etat);
  }

  it("la Réentraîneuse laisse une partie qui produit, sans attendre le passage suivant", () => {
    const etat = pretAReentrainer();
    agirAutomates(etat);
    expect(etat.stats.reentrainements).toBe(4); // 3 avant, et le sien
    expect(productionParSeconde(etat).gt(0)).toBe(true);
  });

  it("après un Réentraînement à la main, l'Acheteuse allumée rachète aussitôt", () => {
    const etat = pretAReentrainer();
    etat.automates = { materiel: true };
    expect(reentrainer(pret(etat))).toBe(true);
    relancerApresReinitialisation(etat);
    expect(productionParSeconde(etat).gt(0)).toBe(true);
  });

  it("automates d'achat éteints, rien n'est acheté à la place du joueur", () => {
    const etat = pretAReentrainer();
    etat.automates = { materiel: false, ameliorations: false };
    expect(reentrainer(pret(etat))).toBe(true);
    relancerApresReinitialisation(etat);
    expect(productionParSeconde(etat).lte(0)).toBe(true);
    expect(etat.calcul.eq(15)).toBe(true);
  });
});
