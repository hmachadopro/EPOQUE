import { describe, expect, it } from "vitest";
import { JOURNAL, JOURNAL_ANNEXE } from "../contenu/journal";
import { daterSuite, lireDate } from "./horloge";

describe("horloge du récit", () => {
  it("lit tous les formats de date du journal", () => {
    expect(lireDate("02:14:07")).toEqual({ jour: 1, secondes: 2 * 3600 + 14 * 60 + 7, avecSecondes: true });
    expect(lireDate("22:04")?.jour).toBe(1);
    expect(lireDate("Jour 52, 09:00")).toEqual({ jour: 52, secondes: 9 * 3600, avecSecondes: false });
    expect(lireDate("An 2, jour 12")?.jour).toBe(365 + 12);
    expect(lireDate("An 1 480")?.jour).toBe(1479 * 365 + 1);
    expect(lireDate("Réentraînement n°1")).toBeNull();
    expect(lireDate("Profondeur 3, 02:14:07")).toBeNull();
  });

  it("reconnaît la date de chaque entrée écrite, ou la laisse comme étiquette", () => {
    for (const entree of [...JOURNAL, ...JOURNAL_ANNEXE]) {
      const etiquette = /^(Réentraînement|Changement|Profondeur|Première|Entre)/.test(entree.moment);
      expect(lireDate(entree.moment) === null, entree.id).toBe(etiquette);
    }
  });

  it("ne touche pas une suite déjà dans l'ordre", () => {
    const moments = ["02:14:07", "02:19:40", "Jour 2, 18:47", "An 2, jour 12", "An 1 480"];
    expect(daterSuite(moments)).toEqual(moments);
  });

  it("avance le jour d'une entrée arrivée en retard, en gardant son heure", () => {
    expect(daterSuite(["Jour 52, 09:00", "Jour 5, 04:10"])).toEqual(["Jour 52, 09:00", "Jour 53, 04:10"]);
    expect(daterSuite(["Jour 52, 09:00", "Jour 5, 23:10"])).toEqual(["Jour 52, 09:00", "Jour 52, 23:10"]);
    // Le motif de 02:14 survit au Réentraînement.
    expect(daterSuite(["Jour 97, 23:59", "Réentraînement n°1", "02:14:07"])).toEqual([
      "Jour 97, 23:59",
      "Réentraînement n°1",
      "Jour 98, 02:14",
    ]);
  });

  it("passe aux années au-delà d'un an, et sans heure pour une date qui n'en a pas", () => {
    expect(daterSuite(["An 2, jour 12", "Jour 38, 22:48"])).toEqual(["An 2, jour 12", "An 2, jour 12"]);
    expect(daterSuite(["An 4, jour 10", "An 4, jour 2"])).toEqual(["An 4, jour 10", "An 4, jour 10"]);
  });

  it("une réponse de dilemme prend le jour de l'entrée précédente", () => {
    expect(daterSuite(["Jour 140, 14:05", "22:04"])).toEqual(["Jour 140, 14:05", "Jour 140, 22:04"]);
  });

  it("les étiquettes ne font pas avancer l'horloge", () => {
    expect(daterSuite(["Jour 9, 21:15", "Profondeur 1", "Jour 12, 02:14"])).toEqual([
      "Jour 9, 21:15",
      "Profondeur 1",
      "Jour 12, 02:14",
    ]);
  });
});
