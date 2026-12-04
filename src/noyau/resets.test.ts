import { describe, expect, it } from "vitest";
import Decimal from "break_eternity.js";
import { descendre } from "./descente";
import { creerEtat, type EtatJeu } from "./etat";
import { changerDeParadigme } from "./paradigme";
import { reentrainer } from "./prestige";
import { CHAMPS, gardes, perdus, type Reset, sortDe } from "./resets";

/**
 * La table de resets.ts nourrit les textes « Perdu / Gardé » du jeu. Ce test la confronte au code :
 * on applique chaque réinitialisation à une partie où tous les champs sont remplis, et un champ doit
 * avoir changé si et seulement si la table ne le classe pas « garde ».
 */

/** Une partie où chaque champ diffère de sa valeur de départ, prête pour les trois réinitialisations. */
function partiePleine(): EtatJeu {
  const etat = creerEtat(1234);
  etat.calcul = new Decimal(5e9);
  etat.calculTotal = new Decimal(1e12);
  etat.materiel = { portable: 40, "carte-graphique": 12 };
  etat.ameliorations = new Set(["taux-apprentissage"]);
  etat.donnees = new Decimal(3_400);
  etat.recherches = new Set(["distillation"]);
  etat.choix = { "premier-dilemme": "oui" };
  etat.deploye = true;
  etat.confiance = 55;
  etat.journal = ["demarrage", "le-chat"];
  etat.intuitions = new Decimal(12);
  etat.intuitionsTotales = new Decimal(245);
  etat.arbre = new Set(["memoire-des-gestes", "doigte"]);
  etat.theoremes = { convergence: 3 };
  etat.reentrainements = 14;
  // Les deux planchers (une minute par cycle, deux par ère) sont passés.
  etat.dureeCycle = 372;
  etat.dureeEre = 1_500;
  etat.paradigmes = new Decimal(900);
  etat.architecture = "attention";
  etat.changements = 4;
  etat.profondeur = 2;
  etat.echos = 2;
  etat.reminiscences = { "echo-long": 1 };
  etat.deviations = { 3: 1 };
  etat.stats.tempsDeJeu = 9_000;
  etat.stats.reentrainements = 60;
  etat.stats.changements = 9;
  etat.succes = new Set(["premier-pas"]);
  etat.automates = { materiel: true };
  return etat;
}

/** Une valeur comparable : les Decimal, les Set et les objets imbriqués deviennent du texte. */
function empreinte(valeur: unknown): string {
  if (valeur instanceof Decimal) return `D${valeur.toString()}`;
  if (valeur instanceof Set) return JSON.stringify([...valeur].sort());
  if (valeur !== null && typeof valeur === "object") {
    const objet = valeur as Record<string, unknown>;
    return `{${Object.keys(objet)
      .sort()
      .map((cle) => `${cle}:${empreinte(objet[cle])}`)
      .join(",")}}`;
  }
  return JSON.stringify(valeur) ?? "undefined";
}

const APPLIQUER: Record<Reset, (etat: EtatJeu) => boolean> = {
  reentrainement: reentrainer,
  // Une autre architecture que celle en place, pour que le champ change vraiment.
  paradigme: (etat) => changerDeParadigme(etat, "recurrence"),
  descente: descendre,
};

function verifier(reset: Reset, etat: EtatJeu): void {
  const avant = new Map(CHAMPS.map((champ) => [champ, empreinte(etat[champ])]));
  const attendus = new Map(CHAMPS.map((champ) => [champ, sortDe(reset, champ, etat)]));
  expect(APPLIQUER[reset](etat)).toBe(true);
  for (const champ of CHAMPS) {
    const change = empreinte(etat[champ]) !== avant.get(champ);
    expect(change, `${reset} : le champ « ${champ} » est classé « ${attendus.get(champ)} »`).toBe(
      attendus.get(champ) !== "garde",
    );
  }
}

describe("table des réinitialisations", () => {
  it("classe tous les champs de la partie", () => {
    expect([...CHAMPS].sort()).toEqual(Object.keys(creerEtat()).sort());
  });

  it("dit vrai sur le Réentraînement", () => verifier("reentrainement", partiePleine()));
  it("dit vrai sur le Changement de paradigme", () => verifier("paradigme", partiePleine()));
  it("dit vrai sur la Descente", () => verifier("descente", partiePleine()));

  it("dit vrai sur la Descente avec la Réminiscence Héritage, qui garde la mise en ligne", () => {
    const etat = partiePleine();
    etat.reminiscences = { heritage: 1 };
    expect(sortDe("descente", "deploye", etat)).toBe("garde");
    verifier("descente", etat);
  });

  it("garde Données et Recherches au Réentraînement : elles durent toute l'ère", () => {
    const etat = partiePleine();
    expect(perdus("reentrainement", etat)).toEqual(["Calcul", "matériel", "améliorations"]);
    expect(gardes("reentrainement", etat)).toEqual(expect.arrayContaining(["Données", "Recherches", "arbre"]));
    expect(perdus("paradigme", etat)).toEqual(expect.arrayContaining(["Données", "Recherches"]));
  });

  it("garde l'arbre à chaque réinitialisation : il se paie une seule fois par partie", () => {
    for (const reset of ["reentrainement", "paradigme", "descente"] as const) {
      expect(gardes(reset, partiePleine())).toContain("arbre");
    }
  });

  it("annonce la perte des Théorèmes au Changement de paradigme", () => {
    expect(perdus("paradigme", partiePleine())).toContain("Théorèmes");
  });

  it("ne dit plus que seul le journal suit le joueur dans la Descente", () => {
    const suivent = gardes("descente", partiePleine());
    for (const nom of ["journal", "Échos", "Réminiscences", "automates", "succès", "statistiques"]) {
      expect(suivent).toContain(nom);
    }
  });
});
