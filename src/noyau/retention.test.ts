import { describe, expect, it } from "vitest";
import Decimal from "break_eternity.js";
import { AMELIORATIONS } from "../contenu/ameliorations";
import { GENERATEURS } from "../contenu/generateurs";
import { ARBRE } from "../contenu/intuitions";
import { JOURNAL } from "../contenu/journal";
import { SUCCES } from "../contenu/succes";
import { THEOREMES } from "../contenu/theoremes";
import { avancer, entrainer } from "./actions";
import {
  acheterMeilleurMateriel,
  ameliorationAbordable,
  materielAbordable,
  toutAcheterAmeliorations,
  toutAcheterMateriel,
  agirAutomates,
  automateActif,
  AUTOMATES,
  basculerAutomate,
  meilleurMateriel,
} from "./automates";
import { descendre, SEUIL_DESCENTE } from "./descente";
import { creerEtat, quantite } from "./etat";
import { productionParSeconde } from "./materiel";
import { changerDeParadigme, SEUIL_PARADIGME } from "./paradigme";
import { depenserIntuitions, reentrainer, SEUIL_REENTRAINEMENT } from "./prestige";
import { peutAcheterTheoreme, totalNiveauxTheoremes } from "./theoremes";
import { BONUS_PAR_SUCCES, debloquerSucces, multiplicateurSucces } from "./succes";
import { pret } from "./pourTests";

const succes = (id: string) => {
  const trouve = SUCCES.find((s) => s.id === id);
  if (!trouve) throw new Error(`Succès ${id} introuvable`);
  return trouve;
};
const automate = (id: string) => {
  const trouve = AUTOMATES.find((a) => a.id === id);
  if (!trouve) throw new Error(`Automate ${id} introuvable`);
  return trouve;
};
const obtenus = (etat: ReturnType<typeof creerEtat>) => debloquerSucces(etat).map((s) => s.id);

describe("statistiques", () => {
  it("comptent les clics, le temps et le Calcul produit", () => {
    const etat = creerEtat();
    etat.materiel["carte-graphique"] = 10; // 10 / s
    entrainer(etat);
    entrainer(etat);
    avancer(etat, 30);
    expect(etat.stats.clics).toBe(2);
    expect(etat.stats.tempsDeJeu).toBe(30);
    expect(etat.stats.calculProduit.toNumber()).toBeCloseTo(302);
  });

  it("le Calcul produit ne baisse pas quand on dépense ou qu'on réentraîne", () => {
    const etat = creerEtat();
    etat.materiel["centre-donnees"] = 100;
    avancer(etat, 3600);
    const produit = etat.stats.calculProduit;
    expect(produit.gte(SEUIL_REENTRAINEMENT)).toBe(true);
    expect(reentrainer(pret(etat))).toBe(true);
    expect(etat.calculTotal.eq(0)).toBe(true);
    expect(etat.stats.calculProduit.eq(produit)).toBe(true);
    expect(etat.stats.reentrainements).toBe(1);
  });

  it("retiennent les Changements de paradigme et les architectures adoptées, sans doublon", () => {
    const etat = creerEtat();
    for (const architecture of ["attention", "attention", "diffusion"]) {
      etat.intuitionsTotales = new Decimal(SEUIL_PARADIGME);
      changerDeParadigme(pret(etat), architecture);
    }
    expect(etat.stats.changements).toBe(3);
    expect(etat.stats.architectures).toEqual(["attention", "diffusion"]);
  });

  it("survivent à une Descente, contrairement aux compteurs de l'univers", () => {
    const etat = creerEtat(4);
    etat.stats.clics = 500;
    etat.stats.reentrainements = 40;
    etat.reentrainements = 40;
    etat.succes.add("cent-pas");
    etat.automates.materiel = true;
    etat.paradigmes = new Decimal(SEUIL_DESCENTE);
    descendre(etat);
    expect(etat.reentrainements).toBe(0);
    expect(etat.stats.clics).toBe(500);
    expect(etat.stats.reentrainements).toBe(40);
    expect(etat.succes.has("cent-pas")).toBe(true);
    expect(etat.automates.materiel).toBe(true);
  });
});

describe("succès", () => {
  it("une partie neuve n'en a aucun", () => {
    expect(obtenus(creerEtat())).toEqual([]);
  });

  it("s'obtiennent une seule fois, quand la condition est remplie", () => {
    const etat = creerEtat();
    etat.stats.clics = 99;
    expect(obtenus(etat)).toEqual([]);
    etat.stats.clics = 100;
    expect(obtenus(etat)).toEqual(["cent-pas"]);
    expect(obtenus(etat)).toEqual([]);
    etat.stats.clics = 1_000;
    expect(obtenus(etat)).toEqual(["mille-pas"]);
  });

  it("restent acquis quand la condition ne l'est plus", () => {
    const etat = creerEtat();
    etat.materiel.portable = 100;
    expect(obtenus(etat)).toContain("en-serie");
    etat.materiel = {};
    debloquerSucces(etat);
    expect(etat.succes.has("en-serie")).toBe(true);
  });

  it("chacun ajoute 2 % de production", () => {
    const etat = creerEtat();
    etat.materiel["carte-graphique"] = 10;
    expect(multiplicateurSucces(etat)).toBe(1);
    expect(productionParSeconde(etat).toNumber()).toBeCloseTo(10);
    etat.succes = new Set(["cent-pas", "mille-pas", "d-accord", "bonjour", "en-serie"]);
    expect(multiplicateurSucces(etat)).toBeCloseTo(1 + 5 * BONUS_PAR_SUCCES);
    expect(productionParSeconde(etat).toNumber()).toBeCloseTo(11);
  });

  it("reconnaissent chaque type de condition", () => {
    const etat = creerEtat();
    etat.stats.calculProduit = new Decimal("1e310");
    for (const gen of GENERATEURS) etat.materiel[gen.id] = 1;
    etat.materiel["substrat-5"] = 1;
    etat.stats.reentrainements = 100;
    for (const noeud of ARBRE) etat.arbre.add(noeud.id);
    etat.theoremes = { convergence: 25 };
    etat.deploye = true;
    etat.confiance = 100;
    etat.stats.changements = 1;
    etat.stats.architectures = ["attention", "recurrence", "diffusion"];
    etat.profondeur = 10;
    etat.stats.tempsDeJeu = 24 * 3600;
    etat.journal = JOURNAL.map((entree) => entree.id);
    etat.stats.clics = 10_000;
    etat.materiel.portable = 100;
    etat.choix = { "la-question": "verite", "l-offre": "refuser", "l-interrupteur": "donner" };
    etat.stats.finVue = true;
    debloquerSucces(etat);
    const manquants = SUCCES.filter((s) => !etat.succes.has(s.id)).map((s) => s.id);
    expect(manquants).toEqual([]);
    // Tout est obtenu : il n'y a plus rien à accorder.
    expect(debloquerSucces(etat)).toEqual([]);
  });

  it("le Calcul produit se compare au-delà de 10^308", () => {
    const etat = creerEtat();
    etat.stats.calculProduit = new Decimal("1e308");
    expect(obtenus(etat)).not.toContain("au-dela-des-nombres");
    etat.stats.calculProduit = new Decimal("1e309");
    expect(obtenus(etat)).toContain("au-dela-des-nombres");
  });

  it("ont des identifiants uniques et un texte", () => {
    const ids = SUCCES.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const s of SUCCES) {
      expect(s.nom.trim(), s.id).not.toBe("");
      expect(s.description.trim(), s.id).not.toBe("");
    }
    expect(succes("d-accord").condition).toEqual({ type: "reentrainements", min: 1 });
  });
});

describe("automates", () => {
  it("sont verrouillés au départ, et ne s'allument pas tant qu'ils le sont", () => {
    const etat = creerEtat();
    for (const a of AUTOMATES) {
      expect(a.debloque(etat), a.id).toBe(false);
      expect(basculerAutomate(etat, a), a.id).toBe(false);
      expect(automateActif(etat, a), a.id).toBe(false);
    }
    expect(etat.automates).toEqual({});
  });

  it("s'éteignent et se rallument, et ne travaillent qu'allumés", () => {
    const etat = creerEtat();
    etat.stats.reentrainements = 3; // l'Acheteuse est obtenue, et allumée d'elle-même
    etat.calcul = new Decimal(1_000);
    etat.calculTotal = new Decimal(1_000);
    agirAutomates(etat);
    expect(Object.keys(etat.materiel).length).toBeGreaterThan(0);

    const apres = { ...etat.materiel };
    expect(basculerAutomate(etat, automate("materiel"))).toBe(true);
    expect(automateActif(etat, automate("materiel"))).toBe(false);
    etat.calcul = new Decimal(1e9);
    agirAutomates(etat);
    expect(etat.materiel).toEqual(apres);

    basculerAutomate(etat, automate("materiel"));
    agirAutomates(etat);
    expect(etat.materiel).not.toEqual(apres);
  });

  it("un réglage allumé ne sert à rien si l'automate n'est pas débloqué", () => {
    const etat = creerEtat();
    etat.automates.materiel = true; // sauvegarde trafiquée
    etat.calcul = new Decimal(1e6);
    etat.calculTotal = new Decimal(1e6);
    agirAutomates(etat);
    expect(etat.materiel).toEqual({});
  });

  it("l'acheteuse choisit le matériel le plus rentable et économise pour lui", () => {
    const etat = creerEtat();
    etat.calculTotal = new Decimal(1e6); // tout le catalogue de départ est visible
    const meilleur = meilleurMateriel(etat);
    expect(meilleur).not.toBeNull();
    // Avec trop peu de Calcul pour le meilleur, elle n'achète rien d'autre à la place.
    etat.calcul = new Decimal(10);
    expect(acheterMeilleurMateriel(etat)).toBe(0);
    expect(etat.calcul.toNumber()).toBe(10);
    etat.calcul = new Decimal(1e6);
    expect(acheterMeilleurMateriel(etat, 3)).toBe(3);
  });

  it("« Tout acheter » dépense jusqu'à ne plus rien pouvoir payer, sans économiser", () => {
    const etat = creerEtat();
    etat.calculTotal = new Decimal(1e6);
    // Trop peu pour le plus rentable : il prend quand même ce qui est abordable.
    etat.calcul = new Decimal(40);
    expect(materielAbordable(etat)).toBe(true);
    const achats = toutAcheterMateriel(etat);
    expect(achats).toBeGreaterThan(0);
    expect(materielAbordable(etat)).toBe(false);
    expect(etat.calcul.gte(0)).toBe(true);
    // Plus rien d'abordable : un deuxième clic ne fait rien.
    const reste = etat.calcul.toNumber();
    expect(toutAcheterMateriel(etat)).toBe(0);
    expect(etat.calcul.toNumber()).toBe(reste);
  });

  it("« Tout acheter » s'arrête à la limite demandée et ne fait rien sans Calcul", () => {
    const etat = creerEtat();
    etat.calculTotal = new Decimal(1e6);
    expect(toutAcheterMateriel(etat)).toBe(0);
    etat.calcul = new Decimal(1e6);
    expect(toutAcheterMateriel(etat, 5)).toBe(5);
  });

  it("« Tout acheter » des améliorations prend toutes celles qui sont abordables", () => {
    const etat = creerEtat();
    expect(ameliorationAbordable(etat)).toBe(false);
    expect(toutAcheterAmeliorations(etat)).toBe(0);
    etat.calcul = new Decimal(1e30);
    etat.calculTotal = new Decimal(1e30);
    etat.stats.clics = 1e6;
    const achats = toutAcheterAmeliorations(etat);
    expect(achats).toBeGreaterThan(0);
    expect(etat.ameliorations.size).toBe(achats);
    expect(ameliorationAbordable(etat)).toBe(false);
  });

  it("l'intendante achète améliorations et recherches abordables", () => {
    const etat = creerEtat();
    etat.stats.reentrainements = 2; // l'Intendante est obtenue, et allumée d'elle-même
    etat.calcul = new Decimal(2_000);
    etat.calculTotal = new Decimal(2_000);
    etat.deploye = true;
    etat.donnees = new Decimal(60);
    agirAutomates(etat);
    expect(etat.ameliorations.has("taux-apprentissage")).toBe(true);
    expect(etat.ameliorations.has("mini-lots")).toBe(true);
    expect(etat.recherches.has("nettoyage-des-donnees")).toBe(true);
    // Elle ne dépense pas ce qu'elle n'a pas.
    expect(etat.calcul.gte(0)).toBe(true);
    expect(etat.ameliorations.size).toBeLessThan(AMELIORATIONS.length);
  });

  it("« Tout dépenser » prend l'arbre dans l'ordre, puis les Théorèmes, Convergence d'abord", () => {
    const etat = creerEtat();
    etat.intuitions = new Decimal(3);
    expect(depenserIntuitions(etat)).toBe(3);
    expect([...etat.arbre]).toEqual(["memoire-des-gestes", "doigte", "reve-eveille"]);
    expect(etat.intuitions.toNumber()).toBe(0);
    expect(depenserIntuitions(etat)).toBe(0);
    etat.intuitions = new Decimal(1_000);
    depenserIntuitions(etat);
    expect(etat.arbre.size).toBe(ARBRE.length);
    expect(etat.theoremes.convergence ?? 0).toBeGreaterThan(0);
    // Il ne reste pas de quoi payer le moins cher des Théorèmes.
    expect(THEOREMES.some((theoreme) => peutAcheterTheoreme(etat, theoreme))).toBe(false);
  });

  it("l'Intendante ne prend les Théorèmes qu'après le premier Changement de paradigme", () => {
    const etat = creerEtat();
    etat.stats.reentrainements = 2;
    etat.arbre = new Set(ARBRE.map((noeud) => noeud.id));
    etat.intuitions = new Decimal(100);
    agirAutomates(etat);
    expect(etat.theoremes).toEqual({});
    etat.stats.changements = 1;
    agirAutomates(etat);
    expect(totalNiveauxTheoremes(etat)).toBeGreaterThan(0);
  });

  it("l'acheteuse fait avancer une partie toute seule", () => {
    const etat = creerEtat();
    etat.stats.reentrainements = 3;
    etat.calcul = new Decimal(15);
    etat.calculTotal = new Decimal(15);
    for (let t = 0; t < 600; t++) {
      avancer(etat, 1);
      agirAutomates(etat);
    }
    // Sans un seul clic, dix minutes suffisent à peine à lancer la machine : l'important est qu'elle tourne.
    expect(quantite(etat, "portable")).toBeGreaterThanOrEqual(2);
    expect(productionParSeconde(etat).toNumber()).toBeGreaterThan(0.1);
    expect(etat.calcul.gte(0)).toBe(true);
  });
});
