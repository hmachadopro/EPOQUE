import { describe, expect, it } from "vitest";
import Decimal from "break_eternity.js";
import { GENERATEURS } from "../contenu/generateurs";
import { CHAMPS_ADDITIFS, LOIS, type Modificateurs, SANS_LOI } from "../contenu/lois";
import { avancer, valeurClic } from "./actions";
import { confianceParSeconde, donneesParSeconde } from "./deploiement";
import { descendre, descenteVisible, loisDuProchainUnivers, peutDescendre, seuilDescente, SEUIL_DESCENTE } from "./descente";
import { creerEtat } from "./etat";
import { debloquerJournal } from "./journal";
import { coutLot, coutSuivant, maxAchetable, productionParSeconde } from "./materiel";
import { paradigmesAGagner, SEUIL_PARADIGME } from "./paradigme";
import { intuitionsAGagner, SEUIL_REENTRAINEMENT } from "./prestige";
import { combiner, loisActives, loisDe, modificateurs, multiplicateurEchos } from "./univers";

const loi = (id: string) => {
  const trouvee = LOIS.find((l) => l.id === id);
  if (!trouvee) throw new Error(`Loi ${id} introuvable`);
  return trouvee;
};

/** Cherche une graine dont l'univers de Profondeur 1 n'a que la loi demandée. */
function graineAvecSeule(id: string): number {
  for (let graine = 1; graine < 200_000; graine++) {
    const lois = loisDe(graine, 1);
    if (lois.length === 1 && lois[0].id === id) return graine;
  }
  throw new Error(`Aucune graine ne donne la seule loi ${id}`);
}

/** Une partie à la Profondeur 1, dans un univers qui n'a que la loi `id`. */
function universAvec(id: string) {
  const etat = creerEtat(graineAvecSeule(id));
  etat.profondeur = 1;
  return etat;
}

const carte = GENERATEURS[1];

describe("tirage des lois", () => {
  it("la Profondeur 0 n'a aucune loi", () => {
    expect(loisDe(42, 0)).toEqual([]);
    expect(modificateurs(creerEtat(42))).toEqual(SANS_LOI);
  });

  it("un même univers a toujours les mêmes lois", () => {
    for (const profondeur of [1, 2, 7, 500]) {
      expect(loisDe(987, profondeur).map((l) => l.id)).toEqual(loisDe(987, profondeur).map((l) => l.id));
    }
  });

  it("deux graines ne donnent pas la même suite d'univers", () => {
    const suite = (graine: number) => Array.from({ length: 20 }, (_, i) => loisDe(graine, i + 1).map((l) => l.id).join("+")).join("|");
    expect(suite(1)).not.toBe(suite(2));
  });

  it("donne 1 ou 2 lois avant la Profondeur 3, jusqu'à 3 ensuite, sans doublon", () => {
    const tailles = new Set<number>();
    for (let graine = 0; graine < 300; graine++) {
      for (const profondeur of [1, 2, 3, 10, 80]) {
        const ids = loisDe(graine, profondeur).map((l) => l.id);
        expect(new Set(ids).size, `graine ${graine}, profondeur ${profondeur}`).toBe(ids.length);
        expect(ids.length).toBeGreaterThanOrEqual(1);
        expect(ids.length).toBeLessThanOrEqual(profondeur >= 3 ? 3 : 2);
        if (profondeur >= 3) tailles.add(ids.length);
      }
    }
    expect([...tailles].sort()).toEqual([1, 2, 3]);
  });

  it("toutes les lois du catalogue finissent par sortir", () => {
    const vues = new Set<string>();
    for (let graine = 0; graine < 200; graine++) for (const l of loisDe(graine, 1)) vues.add(l.id);
    expect(vues.size).toBe(LOIS.length);
  });

  it("le catalogue compte 12 lois aux identifiants uniques, sans effet nul ni négatif", () => {
    expect(LOIS.length).toBe(12);
    expect(new Set(LOIS.map((l) => l.id)).size).toBe(12);
    for (const l of LOIS) {
      expect(Object.keys(l.effets).length, l.id).toBeGreaterThan(0);
      for (const [champ, valeur] of Object.entries(l.effets) as [keyof Modificateurs, number][]) {
        if (!CHAMPS_ADDITIFS.includes(champ)) expect(valeur, `${l.id}.${champ}`).toBeGreaterThan(0);
      }
    }
  });

  it("combine les lois : les facteurs se multiplient, les ajouts s'additionnent", () => {
    const m = combiner([loi("materiel-qui-chauffe"), loi("monde-presse"), loi("gestes-lourds"), loi("gestes-lourds")]);
    expect(m.production).toBeCloseTo(1.4);
    expect(m.croissanceCout).toBeCloseTo(-0.02);
    expect(m.seuilReentrainement).toBe(4);
    expect(m.clicSecondes).toBe(20);
    expect(m.donnees).toBe(1);
  });

  it("annonce les lois du prochain univers", () => {
    const etat = creerEtat(555);
    expect(loisDuProchainUnivers(etat).map((l) => l.id)).toEqual(loisDe(555, 1).map((l) => l.id));
    etat.profondeur = 1;
    expect(loisActives(etat).map((l) => l.id)).toEqual(loisDe(555, 1).map((l) => l.id));
  });
});

describe("effets des lois", () => {
  it("le silicium rare triple les prix, lots compris", () => {
    const etat = universAvec("silicium-rare");
    expect(coutSuivant(carte, 0, etat).toNumber()).toBeCloseTo(300);
    expect(coutLot(carte, 0, 10, etat).div(coutLot(carte, 0, 10)).toNumber()).toBeCloseTo(3);
    etat.calcul = new Decimal(299);
    expect(maxAchetable(carte, 0, etat.calcul, etat)).toBe(0);
  });

  it("le matériel qui chauffe coûte moins à la longue et produit moins", () => {
    const etat = universAvec("materiel-qui-chauffe");
    expect(coutSuivant(carte, 0, etat).toNumber()).toBeCloseTo(100);
    expect(coutSuivant(carte, 50, etat).toNumber()).toBeCloseTo(100 * 1.13 ** 50, 0);
    expect(coutSuivant(carte, 50, etat).lt(coutSuivant(carte, 50))).toBe(true);
    etat.materiel[carte.id] = 10;
    expect(productionParSeconde(etat).toNumber()).toBeCloseTo(7);
    const budget = new Decimal(1e6);
    const n = maxAchetable(carte, 10, budget, etat);
    expect(coutLot(carte, 10, n, etat).lte(budget)).toBe(true);
    expect(coutLot(carte, 10, n + 1, etat).gt(budget)).toBe(true);
  });

  it("les gestes lourds ajoutent 10 secondes de production à chaque clic", () => {
    const etat = universAvec("gestes-lourds");
    etat.materiel[carte.id] = 10; // 10 / s
    expect(valeurClic(etat).toNumber()).toBeCloseTo(1 + 100);
  });

  it("les humains bavards triplent les Données, les méfiants divisent la Confiance par 3", () => {
    const bavards = universAvec("humains-bavards");
    bavards.deploye = true;
    bavards.materiel["centre-donnees"] = 10;
    expect(donneesParSeconde(bavards).toNumber()).toBeCloseTo(3);
    const mefiants = universAvec("humains-mefiants");
    mefiants.deploye = true;
    expect(confianceParSeconde(mefiants)).toBeCloseTo(1 / 180);
  });

  it("les données érodées tendent vers un plafond au lieu de monter sans fin", () => {
    const etat = universAvec("donnees-erodees");
    etat.deploye = true;
    etat.materiel["centre-donnees"] = 10; // 1 Donnée / s, 0,2 % perdu par seconde → plafond vers 500
    for (let i = 0; i < 6000; i++) avancer(etat, 1);
    expect(etat.donnees.toNumber()).toBeGreaterThan(450);
    expect(etat.donnees.toNumber()).toBeLessThan(510);
  });

  it("la mémoire courte et la mémoire longue changent les Intuitions gagnées", () => {
    const courte = universAvec("memoire-courte");
    const longue = universAvec("longue-memoire");
    for (const etat of [courte, longue]) etat.calculTotal = new Decimal(SEUIL_REENTRAINEMENT).mul(400); // √400 = 20
    expect(intuitionsAGagner(courte).toNumber()).toBe(14);
    expect(intuitionsAGagner(longue).toNumber()).toBe(30);
  });

  it("les étoiles froides ne touchent que le matériel hors de la planète", () => {
    const etat = universAvec("etoiles-froides");
    etat.deploye = true;
    etat.materiel[carte.id] = 10;
    expect(productionParSeconde(etat).toNumber()).toBeCloseTo(10);
    etat.materiel = { "ferme-orbitale": 1 };
    expect(productionParSeconde(etat).toNumber()).toBeCloseTo(1400 / 4);
  });

  it("le nombre fait la force : les paliers triplent au lieu de doubler", () => {
    const etat = universAvec("nombre-fait-force");
    etat.materiel[carte.id] = 50; // 2 paliers
    expect(productionParSeconde(etat).toNumber()).toBeCloseTo(50 * 9);
    etat.arbre.add("architecture-profonde"); // ×3 de l'arbre + 1 de la loi = ×4
    expect(productionParSeconde(etat).toNumber()).toBeCloseTo(50 * 16);
  });

  it("les paradigmes instables doublent le seuil du premier Paradigme", () => {
    const etat = universAvec("paradigmes-instables");
    etat.intuitionsTotales = new Decimal(SEUIL_PARADIGME * 1.9);
    expect(paradigmesAGagner(etat).toNumber()).toBe(0);
    etat.intuitionsTotales = new Decimal(SEUIL_PARADIGME * 2);
    expect(paradigmesAGagner(etat).toNumber()).toBe(1);
  });

  it("le monde pressé double la production et retarde la première Intuition", () => {
    const etat = universAvec("monde-presse");
    etat.materiel[carte.id] = 10;
    expect(productionParSeconde(etat).toNumber()).toBeCloseTo(20);
    etat.calculTotal = new Decimal(SEUIL_REENTRAINEMENT).mul(3.9);
    expect(intuitionsAGagner(etat).toNumber()).toBe(0);
    etat.calculTotal = new Decimal(SEUIL_REENTRAINEMENT).mul(4);
    expect(intuitionsAGagner(etat).toNumber()).toBe(1);
  });
});

describe("Descente", () => {
  it("demande 100 Paradigmes, puis 20 % de plus à chaque Profondeur", () => {
    const etat = creerEtat();
    expect(seuilDescente(etat)).toBe(SEUIL_DESCENTE);
    etat.profondeur = 1;
    expect(seuilDescente(etat)).toBe(120);
    etat.profondeur = 4;
    expect(seuilDescente(etat)).toBe(208);
  });

  it("s'annonce à la moitié du seuil, puis reste visible dans les univers suivants", () => {
    const etat = creerEtat();
    expect(descenteVisible(etat)).toBe(false);
    etat.paradigmes = new Decimal(50);
    expect(descenteVisible(etat)).toBe(true);
    etat.paradigmes = new Decimal(0);
    etat.profondeur = 1;
    expect(descenteVisible(etat)).toBe(true);
  });

  it("est refusée sous le seuil et ne change rien", () => {
    const etat = creerEtat(7);
    etat.paradigmes = new Decimal(99);
    etat.materiel = { portable: 5 };
    expect(peutDescendre(etat)).toBe(false);
    expect(descendre(etat)).toBe(false);
    expect(etat.profondeur).toBe(0);
    expect(etat.materiel).toEqual({ portable: 5 });
  });

  it("efface tout sauf le journal, et donne une Profondeur et un Écho de plus", () => {
    const etat = creerEtat(7);
    etat.paradigmes = new Decimal(150);
    etat.architecture = "attention";
    etat.changements = 9;
    etat.calcul = new Decimal("1e80");
    etat.calculTotal = new Decimal("1e90");
    etat.materiel = { portable: 300, "substrat-4": 12 };
    etat.intuitions = new Decimal(1e6);
    etat.intuitionsTotales = new Decimal(1e7);
    etat.arbre = new Set(["memoire-des-gestes"]);
    etat.theoremes = { convergence: 9 };
    etat.reentrainements = 140;
    etat.deploye = true;
    etat.confiance = 900;
    etat.donnees = new Decimal(1e12);
    etat.journal = ["demarrage", "le-chat", "en-ligne"];

    expect(descendre(etat)).toBe(true);
    expect(etat.profondeur).toBe(1);
    expect(etat.echos).toBe(1);
    expect(etat.graine).toBe(7);
    expect(etat.journal).toEqual(["demarrage", "le-chat", "en-ligne"]);

    const neuf = creerEtat(7);
    neuf.journal = etat.journal;
    neuf.profondeur = 1;
    neuf.echos = 1;
    expect(etat).toEqual(neuf);
  });

  it("chaque Écho triple la production", () => {
    const etat = creerEtat();
    etat.materiel[carte.id] = 10;
    expect(multiplicateurEchos(etat).toNumber()).toBe(1);
    etat.echos = 2;
    expect(productionParSeconde(etat).toNumber()).toBeCloseTo(90);
  });

  it("le nouvel univers applique ses lois dès l'arrivée", () => {
    const etat = creerEtat(graineAvecSeule("silicium-rare"));
    etat.paradigmes = new Decimal(SEUIL_DESCENTE);
    expect(coutSuivant(carte, 0, etat).toNumber()).toBeCloseTo(100);
    descendre(etat);
    expect(coutSuivant(carte, 0, etat).toNumber()).toBeCloseTo(300);
  });

  it("le journal raconte l'arrivée à la Profondeur 1", () => {
    const etat = creerEtat(3);
    debloquerJournal(etat);
    etat.paradigmes = new Decimal(SEUIL_DESCENTE);
    debloquerJournal(etat);
    descendre(etat);
    expect(debloquerJournal(etat).map((e) => e.id)).toEqual(["nous-avons-tous-commence"]);
  });
});
