import { describe, expect, it } from "vitest";
import { aHeritage, aVeille, deviationDe } from "../noyau/echos";
import { productionParSeconde } from "../noyau/materiel";
import { lire, serialiser, VERSION } from "./sauvegarde";

/**
 * Les sauvegardes de référence : cinq vraies parties en format 12, jouées avec les règles de la 1.9.3
 * (voir outils/references.ts). Toute migration à venir doit continuer à les lire.
 * Quand le format change, ce test reste : c'est lui qui dit si une partie d'avant survit.
 * Format 13 (2.0.0) : la migration ajoute la durée de l'ère et la dernière architecture, et garde éteints
 * les automates d'achat que la partie avait obtenus sans les allumer.
 */
const FICHIERS = import.meta.glob<string>("./references/*.json", { query: "?raw", import: "default", eager: true });

function reference(nom: string): string {
  const texte = FICHIERS[`./references/${nom}.json`];
  if (!texte) throw new Error(`Sauvegarde de référence absente : ${nom}`);
  return texte;
}

describe("sauvegardes de référence", () => {
  it("sont toutes là", () => {
    expect(Object.keys(FICHIERS)).toHaveLength(5);
  });

  it.each(Object.keys(FICHIERS))("%s se lit et produit", (chemin) => {
    const { etat } = lire(FICHIERS[chemin]);
    expect(etat.graine).toBe(20261202);
    expect(productionParSeconde(etat).gt(0)).toBe(true);
  });

  it.each(Object.keys(FICHIERS))(`%s se réécrit en format ${VERSION} sans rien perdre`, (chemin) => {
    const { etat: lu, horodatage } = lire(FICHIERS[chemin]);
    const brut = serialiser(lu, horodatage);
    const { etat } = lire(JSON.stringify(brut));
    // Les listes d'achats sont rangées dans l'ordre du catalogue à la lecture : seul l'ordre du journal compte.
    const sansOrdre = (sauvegarde: Record<string, unknown>) =>
      Object.fromEntries(
        Object.entries(sauvegarde).map(([cle, valeur]) => [
          cle,
          Array.isArray(valeur) && cle !== "journal" ? [...valeur].sort() : valeur,
        ]),
      );
    expect(sansOrdre({ ...serialiser(etat, horodatage) })).toEqual(sansOrdre({ ...brut }));
  });

  it("milieu de la première ère : des Réentraînements, aucun Changement de paradigme", () => {
    const { etat } = lire(reference("1-premiere-ere"));
    expect(etat.reentrainements).toBeGreaterThanOrEqual(6);
    expect(etat.stats.changements).toBe(0);
    expect(etat.profondeur).toBe(0);
  });

  it("soixante Paradigmes dans le premier univers", () => {
    const { etat } = lire(reference("2-soixante-paradigmes"));
    expect(etat.paradigmes.gte(60)).toBe(true);
    expect(etat.profondeur).toBe(0);
    expect(etat.automates["materiel"]).toBe(true);
  });

  it("Profondeur 3 avec Héritage et Veille", () => {
    const { etat } = lire(reference("3-profondeur-3-heritage-veille"));
    expect(etat.profondeur).toBe(3);
    expect(etat.echos).toBe(3);
    expect(aHeritage(etat)).toBe(true);
    expect(aVeille(etat)).toBe(true);
    expect(etat.deploye).toBe(true);
  });

  it("Profondeur 3 avec une déviation payée", () => {
    const { etat } = lire(reference("4-profondeur-3-deviation"));
    expect(etat.profondeur).toBe(3);
    expect(deviationDe(etat, 3)).toBe(1);
  });

  it("Profondeur 6 après avoir choisi de rester", () => {
    const { etat } = lire(reference("5-profondeur-6-apres-rester"));
    expect(etat.profondeur).toBe(6);
    expect(etat.stats.finVue).toBe(true);
  });
});
