import { describe, expect, it } from "vitest";
import Decimal from "break_eternity.js";
import { GENERATEURS } from "../contenu/generateurs";
import { LOIS } from "../contenu/lois";
import { avancer, entrainer, surtension, valeurClic } from "./actions";
import { agirAutomates, AUTOMATES, basculerAutomate, doitReentrainer, meilleurMateriel } from "./automates";
import { descendre, seuilDescente } from "./descente";
import {
  avancerEnergie,
  DUREE_RECHARGE_S,
  DUREE_SURTENSION_S,
  energiePleine,
  energieVisible,
  multiplicateurEnergie,
  secondesAvantPleineCharge,
} from "./energie";
import { creerEtat, quantite } from "./etat";
import { appliquerHorsLigne } from "./horsligne";
import { acheter, coutSuivant, facteurCycle, peutAcheter, placeRestante, productionParSeconde } from "./materiel";
import { changerDeParadigme } from "./paradigme";
import { loisDe } from "./univers";

const automate = (id: string) => AUTOMATES.find((a) => a.id === id)!;
const [portable, carte] = GENERATEURS;

/** Une partie en acte IV : un Changement de paradigme fait, dix cartes graphiques qui tournent. */
function acteIV() {
  const etat = creerEtat();
  etat.changements = 1;
  etat.stats.changements = 1;
  etat.materiel["carte-graphique"] = 10;
  return etat;
}

describe("Énergie", () => {
  it("n'existe pas avant le premier Changement de paradigme", () => {
    const etat = creerEtat();
    etat.materiel["carte-graphique"] = 10;
    expect(energieVisible(etat)).toBe(false);
    avancer(etat, 3600);
    expect(etat.energie).toBe(0);
    etat.energie = 100; // sauvegarde trafiquée
    expect(multiplicateurEnergie(etat)).toBe(1);
    expect(surtension(etat)).toBe(false);
  });

  it("se charge en dix minutes et augmente la production jusqu'à +50 %", () => {
    const etat = acteIV();
    const base = productionParSeconde(etat).toNumber();
    avancerEnergie(etat, DUREE_RECHARGE_S / 2);
    expect(etat.energie).toBeCloseTo(50);
    expect(secondesAvantPleineCharge(etat)).toBeCloseTo(DUREE_RECHARGE_S / 2);
    expect(productionParSeconde(etat).toNumber()).toBeCloseTo(base * 1.25);
    avancerEnergie(etat, 10 * DUREE_RECHARGE_S);
    expect(etat.energie).toBe(100);
    expect(energiePleine(etat)).toBe(true);
    expect(productionParSeconde(etat).toNumber()).toBeCloseTo(base * 1.5);
  });

  it("la surtension vide la batterie contre cinq minutes de production", () => {
    const etat = acteIV();
    etat.energie = 99;
    expect(surtension(etat)).toBe(false);
    expect(etat.calcul.toNumber()).toBe(0);

    etat.energie = 100;
    const pleine = productionParSeconde(etat).toNumber();
    expect(surtension(etat)).toBe(true);
    expect(etat.calcul.toNumber()).toBeCloseTo(pleine * DUREE_SURTENSION_S);
    expect(etat.calculTotal.toNumber()).toBeCloseTo(pleine * DUREE_SURTENSION_S);
    expect(etat.energie).toBe(0);
    expect(productionParSeconde(etat).toNumber()).toBeCloseTo(pleine / 1.5);
  });

  it("une longue absence compte la charge qui monte", () => {
    const etat = acteIV();
    const base = productionParSeconde(etat).toNumber();
    const bilan = appliquerHorsLigne(etat, 3600);
    expect(etat.energie).toBe(100);
    // Dix minutes de montée (+25 % en moyenne), puis cinquante à pleine charge.
    const attendu = base * (600 * 1.25 + 3000 * 1.5);
    expect(bilan.gain.toNumber()).toBeGreaterThan(attendu * 0.98);
    expect(bilan.gain.toNumber()).toBeLessThan(attendu * 1.02);
  });

  it("survit à un Changement de paradigme, pas à une Descente", () => {
    const etat = acteIV();
    etat.energie = 70;
    etat.intuitionsTotales = new Decimal(1_000);
    expect(changerDeParadigme(etat, "attention")).toBe(true);
    expect(etat.energie).toBe(70);
    etat.paradigmes = new Decimal(seuilDescente(etat));
    expect(descendre(etat)).toBe(true);
    expect(etat.energie).toBe(0);
    expect(energieVisible(etat)).toBe(false);
  });

  it("le Disjoncteur déclenche la surtension dès la pleine charge", () => {
    const etat = acteIV();
    expect(automate("energie").debloque(etat)).toBe(false);
    etat.stats.changements = 2;
    basculerAutomate(etat, automate("energie"));
    etat.energie = 80;
    agirAutomates(etat);
    expect(etat.energie).toBe(80);
    etat.energie = 100;
    agirAutomates(etat);
    expect(etat.energie).toBe(0);
    expect(etat.calcul.gt(0)).toBe(true);
  });
});

describe("Réentraîneuse", () => {
  it("attend que le cycle double les Intuitions de l'ère", () => {
    const etat = creerEtat();
    expect(doitReentrainer(etat)).toBe(false);
    etat.calculTotal = new Decimal(1e6); // une Intuition
    expect(doitReentrainer(etat)).toBe(true);
    etat.intuitionsTotales = new Decimal(10);
    expect(doitReentrainer(etat)).toBe(false);
    etat.calculTotal = new Decimal(1e8); // dix Intuitions
    expect(doitReentrainer(etat)).toBe(true);
  });

  it("se débloque au troisième Changement de paradigme et réentraîne seule", () => {
    const etat = creerEtat();
    etat.stats.changements = 2;
    expect(automate("reentrainement").debloque(etat)).toBe(false);
    etat.stats.changements = 3;
    basculerAutomate(etat, automate("reentrainement"));
    etat.calculTotal = new Decimal(4e6);
    agirAutomates(etat);
    expect(etat.reentrainements).toBe(1);
    expect(etat.intuitions.toNumber()).toBe(2);
    expect(etat.calculTotal.toNumber()).toBe(0);
    // Rien à gagner : elle ne touche plus à rien.
    agirAutomates(etat);
    expect(etat.reentrainements).toBe(1);
  });
});

/** Une partie à la Profondeur 1, dans un univers qui n'a que la loi `id`. */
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
    for (let i = 0; i < 15; i++) entrainer(etat);
    expect(etat.calcul.toNumber()).toBe(15);
    expect(acheter(etat, portable)).toBe(true);
    expect(valeurClic(etat).toNumber()).toBe(0);
    entrainer(etat);
    expect(etat.calcul.toNumber()).toBe(0);
    expect(etat.stats.clics).toBe(16);
    // En échange, la production est triplée.
    const ordinaire = creerEtat();
    ordinaire.materiel.portable = 1;
    expect(productionParSeconde(etat).toNumber()).toBeCloseTo(productionParSeconde(ordinaire).toNumber() * 3);
  });

  it("les débuts sont vifs : ×4 pendant cinq minutes, ÷2 ensuite, et le Réentraînement relance", () => {
    const etat = universAvec("debuts-vifs");
    etat.materiel["carte-graphique"] = 10;
    const ordinaire = creerEtat();
    ordinaire.materiel["carte-graphique"] = 10;
    const base = productionParSeconde(ordinaire).toNumber();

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
