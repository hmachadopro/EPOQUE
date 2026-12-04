import { describe, expect, it } from "vitest";
import Decimal from "break_eternity.js";
import {
  agirAutomates,
  architectureAiguilleuse,
  AUTOMATES,
  automateActif,
  automateAllume,
  basculerAutomate,
  doitReentrainer,
} from "./automates";
import { creerEtat } from "./etat";
import { SEUIL_PARADIGME } from "./paradigme";
import { CYCLE_MIN_S } from "./prestige";
import { pret } from "./pourTests";

const automate = (id: string) => AUTOMATES.find((a) => a.id === id)!;

describe("Réentraîneuse", () => {
  it("attend que le cycle double les Intuitions de l'ère, et dure au moins une minute", () => {
    const etat = creerEtat();
    expect(doitReentrainer(etat)).toBe(false);
    etat.calculTotal = new Decimal(1e6); // une Intuition
    expect(doitReentrainer(etat)).toBe(false); // le cycle vient de commencer
    etat.dureeCycle = CYCLE_MIN_S;
    expect(doitReentrainer(etat)).toBe(true);
    etat.intuitionsTotales = new Decimal(10);
    expect(doitReentrainer(etat)).toBe(false);
    etat.calculTotal = new Decimal(1e8); // dix Intuitions
    expect(doitReentrainer(etat)).toBe(true);
  });

  it("s'obtient au deuxième Changement de paradigme, reste éteinte, puis réentraîne seule une fois allumée", () => {
    const etat = creerEtat();
    etat.stats.changements = 1;
    expect(automate("reentrainement").debloque(etat)).toBe(false);
    etat.stats.changements = 2;
    etat.calculTotal = new Decimal(4e6);
    pret(etat);
    // Obtenue mais éteinte : elle efface ce que le joueur a sous les yeux, c'est à lui de l'allumer.
    agirAutomates(etat);
    expect(etat.reentrainements).toBe(0);
    expect(basculerAutomate(etat, automate("reentrainement"))).toBe(true);
    agirAutomates(etat);
    expect(etat.reentrainements).toBe(1);
    expect(etat.intuitions.toNumber()).toBe(2);
    expect(etat.calculTotal.toNumber()).toBe(0);
    // Le cycle repart de zéro : elle attend sa minute.
    etat.calculTotal = new Decimal(1e9);
    agirAutomates(etat);
    expect(etat.reentrainements).toBe(1);
  });
});

describe("allumage", () => {
  it("les automates d'achat s'allument dès qu'ils sont obtenus, ceux qui réinitialisent non", () => {
    const etat = creerEtat();
    for (const id of ["ameliorations", "materiel"]) expect(automateAllume(etat, automate(id)), id).toBe(true);
    for (const id of ["reentrainement", "paradigme"]) expect(automateAllume(etat, automate(id)), id).toBe(false);
    // Allumé ne suffit pas : il faut l'avoir obtenu.
    expect(automateActif(etat, automate("materiel"))).toBe(false);
    etat.stats.reentrainements = 3;
    expect(automateActif(etat, automate("materiel"))).toBe(true);
  });

  it("le joueur peut éteindre un automate d'achat, et le rallumer", () => {
    const etat = creerEtat();
    expect(basculerAutomate(etat, automate("materiel"))).toBe(false); // pas encore obtenu
    expect(etat.automates).toEqual({});
    etat.stats.reentrainements = 3;
    basculerAutomate(etat, automate("materiel"));
    expect(etat.automates).toEqual({ materiel: false });
    expect(automateActif(etat, automate("materiel"))).toBe(false);
    basculerAutomate(etat, automate("materiel"));
    expect(automateActif(etat, automate("materiel"))).toBe(true);
  });

  it("chaque étage automatise celui d'en dessous, dans l'ordre", () => {
    const etat = creerEtat();
    const debloques = () => AUTOMATES.filter((a) => a.debloque(etat)).map((a) => a.id);
    etat.stats.reentrainements = 2;
    expect(debloques()).toEqual(["ameliorations"]);
    etat.stats.reentrainements = 3;
    expect(debloques()).toEqual(["ameliorations", "materiel"]);
    etat.stats.changements = 2;
    expect(debloques()).toEqual(["ameliorations", "materiel", "reentrainement"]);
    etat.profondeur = 1;
    expect(debloques()).toEqual(["ameliorations", "materiel", "reentrainement", "paradigme"]);
  });

  it("chaque automate a son annonce", () => {
    for (const a of AUTOMATES) expect(a.annonce, a.id).toContain(a.nom.split(" ")[0]);
  });
});

describe("Aiguilleuse", () => {
  /** Une ère qui rapporte un Paradigme, à la Profondeur 1, sans architecture en place (début d'univers). */
  function universNeuf() {
    const etat = creerEtat();
    etat.profondeur = 1;
    etat.intuitionsTotales = new Decimal(SEUIL_PARADIGME);
    etat.stats.derniereArchitecture = "recurrence";
    return etat;
  }

  it("reprend l'architecture en place, sinon la dernière choisie", () => {
    const etat = universNeuf();
    expect(architectureAiguilleuse(etat)).toBe("recurrence");
    etat.architecture = "attention";
    expect(architectureAiguilleuse(etat)).toBe("attention");
    etat.architecture = null;
    etat.stats.derniereArchitecture = null;
    expect(architectureAiguilleuse(etat)).toBe(null);
  });

  it("change de paradigme seule, une fois allumée et l'ère assez longue", () => {
    const etat = universNeuf();
    basculerAutomate(etat, automate("paradigme"));
    agirAutomates(etat);
    expect(etat.changements).toBe(0); // l'ère vient de commencer
    pret(etat);
    agirAutomates(etat);
    expect(etat.changements).toBe(1);
    expect(etat.architecture).toBe("recurrence");
    expect(etat.paradigmes.toNumber()).toBe(1);
  });

  it("ne fait rien sans architecture connue", () => {
    const etat = universNeuf();
    etat.stats.derniereArchitecture = null;
    basculerAutomate(etat, automate("paradigme"));
    agirAutomates(pret(etat));
    expect(etat.changements).toBe(0);
  });
});
