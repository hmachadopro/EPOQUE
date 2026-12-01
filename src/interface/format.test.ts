import { describe, expect, it } from "vitest";
import Decimal from "break_eternity.js";
import { formater, formaterDuree, type Mode } from "./format";

/** Intl utilise des espaces insécables : on les normalise pour comparer. */
const f = (valeur: number | string, mode?: Mode) => formater(new Decimal(valeur), mode).replace(/\s/g, " ");

describe("formaterDuree", () => {
  it("garde deux unités au plus", () => {
    expect(formaterDuree(0)).toBe("0 s");
    expect(formaterDuree(45.9)).toBe("45 s");
    expect(formaterDuree(60)).toBe("1 min");
    expect(formaterDuree(12 * 60 + 30)).toBe("12 min");
    expect(formaterDuree(3600)).toBe("1 h");
    expect(formaterDuree(2 * 3600 + 14 * 60)).toBe("2 h 14 min");
    expect(formaterDuree(24 * 3600)).toBe("1 j");
    expect(formaterDuree(3 * 24 * 3600 + 4 * 3600 + 50)).toBe("3 j 4 h");
    expect(formaterDuree(-10)).toBe("0 s");
  });
});

describe("formater", () => {
  it("arrondit une quantité vers le bas", () => {
    expect(f(0)).toBe("0");
    expect(f(14.99)).toBe("14");
    expect(f(1234.9)).toBe("1 234");
    expect(f(999_999.9)).toBe("999 999");
  });

  it("arrondit un coût vers le haut", () => {
    expect(f(15, "cout")).toBe("15");
    expect(f(17.25, "cout")).toBe("18");
  });

  it("garde une décimale pour un petit débit", () => {
    expect(f(0, "debit")).toBe("0");
    expect(f(0.1, "debit")).toBe("0,1");
    expect(f(4.3, "debit")).toBe("4,3");
    expect(f(260, "debit")).toBe("260");
  });

  it("nomme les grands nombres en échelle longue", () => {
    expect(f(1e6)).toBe("1,00 million");
    expect(f(1.5e6)).toBe("1,50 million");
    expect(f(2e6)).toBe("2,00 millions");
    expect(f(1.23e9)).toBe("1,23 milliard");
    expect(f(456e12)).toBe("456,00 billions");
    expect(f("7.5e33")).toBe("7,50 quintilliards");
  });

  it("passe au nom suivant quand l'arrondi atteint 1 000", () => {
    expect(f(999_999_999)).toBe("1,00 milliard");
  });

  it("passe en notation scientifique après les noms", () => {
    expect(f("1e36")).toBe("1,00e36");
    expect(f("1.234e100")).toBe("1,23e100");
    expect(f("9.999e35")).toBe("999,90 quintilliards");
    expect(f("9.99999e35")).toBe("1,00e36");
  });

  it("affiche les nombres au-delà de 10^308", () => {
    expect(f("3.5e500")).toBe("3,50e500");
    expect(f("1e1000000000")).toMatch(/^1e1000000000$/);
  });
});
