import { describe, expect, it } from "vitest";
import Decimal from "break_eternity.js";
import { GENERATEURS } from "../contenu/generateurs";
import { LOIS } from "../contenu/lois";
import { avancer, clicLie, entrainer, valeurClic } from "./actions";
import { meilleurMateriel } from "./automates";
import { creerEtat, quantite } from "./etat";
import { acheter, coutSuivant, facteurCycle, peutAcheter, placeRestante, productionParSeconde } from "./materiel";
import { loisDe } from "./univers";

const [portable, carte] = GENERATEURS;

/** Une partie à la Profondeur 1, dans un univers qui n'a que la loi `id`. La Profondeur 1 triple la production. */
function universAvec(id: string) {
  for (let graine = 1; graine < 200_000; graine++) {
    const lois = loisDe(graine, 1);
    if (lois.length === 1 && lois[0].id === id) {
      const etat = creerEtat(graine);
      etat.profondeur = 1;
      return etat;
    }
  }
  throw new Error(`Aucune graine ne donne la seule loi ${id}`);
}

describe("lois qui changent la façon de jouer", () => {
  it("le catalogue les contient", () => {
    for (const id of ["mains-liees", "debuts-vifs", "place-manque"]) {
      expect(LOIS.some((loi) => loi.id === id), id).toBe(true);
    }
  });

  it("les mains sont liées : le clic lance la machine, puis ne rapporte plus rien", () => {
    const etat = universAvec("mains-liees");
    expect(valeurClic(etat).toNumber()).toBe(1);
    expect(clicLie(etat)).toBe(false);
    for (let i = 0; i < 15; i++) entrainer(etat);
    expect(etat.calcul.toNumber()).toBe(15);
    expect(acheter(etat, portable)).toBe(true);
    expect(valeurClic(etat).toNumber()).toBe(0);
    expect(clicLie(etat)).toBe(true);
    expect(clicLie(creerEtat())).toBe(false);
    entrainer(etat);
    expect(etat.calcul.toNumber()).toBe(0);
    expect(etat.stats.clics).toBe(16);
    // En échange, la production est triplée (et la Profondeur 1 triple encore).
    const ordinaire = creerEtat();
    ordinaire.materiel.portable = 1;
    expect(productionParSeconde(etat).toNumber()).toBeCloseTo(productionParSeconde(ordinaire).toNumber() * 3 * 3);
  });

  it("les débuts sont vifs : ×4 pendant cinq minutes, ÷2 ensuite, et le Réentraînement relance", () => {
    const etat = universAvec("debuts-vifs");
    etat.materiel["carte-graphique"] = 10;
    const ordinaire = creerEtat();
    ordinaire.materiel["carte-graphique"] = 10;
    const base = productionParSeconde(ordinaire).toNumber() * 3; // la Profondeur 1 triple

    expect(facteurCycle(etat)).toBe(4);
    expect(productionParSeconde(etat).toNumber()).toBeCloseTo(base * 4);
    // Une absence à cheval sur la limite compte les deux régimes.
    avancer(etat, 600);
    expect(etat.calcul.toNumber()).toBeCloseTo(base * (300 * 4 + 300 * 0.5), -1);
    expect(facteurCycle(etat)).toBe(0.5);
    etat.dureeCycle = 0;
    expect(facteurCycle(etat)).toBe(4);
    expect(facteurCycle(ordinaire)).toBe(1);
  });

  it("la place manque : cent exemplaires au plus, cinq fois moins chers", () => {
    const etat = universAvec("place-manque");
    expect(coutSuivant(carte, 0, etat).toNumber()).toBeCloseTo(coutSuivant(carte, 0).toNumber() / 5);
    etat.calcul = new Decimal(1e30);
    etat.calculTotal = new Decimal(1e30);
    etat.materiel.portable = 95;
    expect(placeRestante(etat, portable)).toBe(5);
    expect(peutAcheter(etat, portable, 5)).toBe(true);
    expect(peutAcheter(etat, portable, 6)).toBe(false);
    expect(acheter(etat, portable, 5)).toBe(true);
    expect(acheter(etat, portable)).toBe(false);
    expect(quantite(etat, "portable")).toBe(100);
    expect(placeRestante(creerEtat(), portable)).toBe(Infinity);
  });

  it("l'acheteuse saute un matériel complet au lieu de s'y arrêter", () => {
    const etat = universAvec("place-manque");
    etat.calculTotal = new Decimal(1e6);
    for (const gen of GENERATEURS) etat.materiel[gen.id] = 100;
    etat.materiel[carte.id] = 99;
    expect(meilleurMateriel(etat)?.id).not.toBe(portable.id);
    etat.materiel[carte.id] = 100;
    // Tout le catalogue écrit est plein : il reste les substrats, qui n'ont pas de fin.
    const suivant = meilleurMateriel(etat);
    if (suivant) expect(placeRestante(etat, suivant)).toBeGreaterThan(0);
  });
});
