import { describe, expect, it } from "vitest";
import Decimal from "break_eternity.js";
import { GENERATEURS } from "../contenu/generateurs";
import { CHAMPS_ADDITIFS, LOIS, type Modificateurs, SANS_LOI } from "../contenu/lois";
import { avancer, valeurClic } from "./actions";
import {
  descendre,
  descenteVisible,
  echosAGagner,
  loisDuProchainUnivers,
  peutDescendre,
  seuilDescente,
  SEUIL_DESCENTE,
} from "./descente";
import { creerEtat } from "./etat";
import { debloquerJournal } from "./journal";
import { coutSuivant, productionParSeconde } from "./materiel";
import { combiner, incompatibles, loisActives, loisDe, modificateurs, multiplicateurProfondeur, PROFONDEUR_DEUX_LOIS } from "./univers";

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

/** Une partie à la Profondeur 1, dans un univers qui n'a que la loi `id`. La Profondeur 1 triple la production. */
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

  it("donne une loi jusqu'à la Profondeur 4, deux ensuite, sans doublon", () => {
    for (let graine = 0; graine < 300; graine++) {
      for (const profondeur of [1, 2, 4, PROFONDEUR_DEUX_LOIS, 10, 80]) {
        const ids = loisDe(graine, profondeur).map((l) => l.id);
        expect(new Set(ids).size, `graine ${graine}, profondeur ${profondeur}`).toBe(ids.length);
        expect(ids.length, `graine ${graine}, profondeur ${profondeur}`).toBe(profondeur >= PROFONDEUR_DEUX_LOIS ? 2 : 1);
      }
    }
    expect(PROFONDEUR_DEUX_LOIS).toBe(5);
  });

  it("deux lois qui s'excluent ne tombent jamais ensemble, même après une déviation", () => {
    expect(incompatibles(loi("mains-liees"), loi("gestes-lourds"))).toBe(true);
    expect(incompatibles(loi("gestes-lourds"), loi("mains-liees"))).toBe(true);
    for (let graine = 0; graine < 2000; graine++) {
      for (const deviation of [0, 1, 2]) {
        const ids = loisDe(graine, PROFONDEUR_DEUX_LOIS, deviation).map((l) => l.id);
        expect(ids.includes("mains-liees") && ids.includes("gestes-lourds"), `graine ${graine}`).toBe(false);
      }
    }
  });

  it("une déviation ne redonne jamais une loi du tirage qu'elle remplace", () => {
    for (let graine = 0; graine < 500; graine++) {
      for (const profondeur of [1, PROFONDEUR_DEUX_LOIS]) {
        for (let deviation = 1; deviation <= 3; deviation++) {
          const avant = loisDe(graine, profondeur, deviation - 1).map((l) => l.id);
          const apres = loisDe(graine, profondeur, deviation).map((l) => l.id);
          expect(apres.some((id) => avant.includes(id)), `graine ${graine}, P${profondeur}, déviation ${deviation}`).toBe(false);
        }
      }
    }
  });

  it("toutes les lois du catalogue finissent par sortir", () => {
    const vues = new Set<string>();
    for (let graine = 0; graine < 200; graine++) for (const l of loisDe(graine, 1)) vues.add(l.id);
    expect(vues.size).toBe(LOIS.length);
  });

  it("le catalogue compte 6 lois aux identifiants uniques, sans effet nul ni négatif", () => {
    expect(LOIS.length).toBe(6);
    expect(new Set(LOIS.map((l) => l.id)).size).toBe(6);
    for (const l of LOIS) {
      expect(Object.keys(l.effets).length, l.id).toBeGreaterThan(0);
      for (const [champ, valeur] of Object.entries(l.effets) as [keyof Modificateurs, number][]) {
        if (!CHAMPS_ADDITIFS.includes(champ)) expect(valeur, `${l.id}.${champ}`).toBeGreaterThan(0);
      }
    }
  });

  it("combine les lois : les facteurs se multiplient, les ajouts s'additionnent", () => {
    const m = combiner([loi("mains-liees"), loi("place-manque"), loi("gestes-lourds"), loi("gestes-lourds")]);
    expect(m.production).toBeCloseTo(3);
    expect(m.coutMateriel).toBeCloseTo(0.2);
    expect(m.plafondMateriel).toBe(100);
    expect(m.clicSecondes).toBe(20);
    expect(m.basePaliers).toBe(0);
  });

  it("annonce les lois du prochain univers", () => {
    const etat = creerEtat(555);
    expect(loisDuProchainUnivers(etat).map((l) => l.id)).toEqual(loisDe(555, 1).map((l) => l.id));
    etat.profondeur = 1;
    expect(loisActives(etat).map((l) => l.id)).toEqual(loisDe(555, 1).map((l) => l.id));
  });
});

describe("effets des lois", () => {


  it("les gestes lourds ajoutent 10 secondes de production à chaque clic", () => {
    const etat = universAvec("gestes-lourds");
    etat.materiel[carte.id] = 10; // 10 / s
    expect(valeurClic(etat).toNumber()).toBeCloseTo(1 + 10 * 30);
  });


  it("les données érodées tendent vers un plafond au lieu de monter sans fin", () => {
    const etat = universAvec("donnees-erodees");
    etat.deploye = true;
    etat.materiel["centre-donnees"] = 10; // 1 Donnée / s, 0,2 % perdu par seconde → plafond vers 500
    for (let i = 0; i < 6000; i++) avancer(etat, 1);
    expect(etat.donnees.toNumber()).toBeGreaterThan(450);
    expect(etat.donnees.toNumber()).toBeLessThan(510);
  });



  it("le nombre fait la force : les paliers triplent au lieu de doubler", () => {
    const etat = universAvec("nombre-fait-force");
    etat.materiel[carte.id] = 50; // 2 paliers
    expect(productionParSeconde(etat).toNumber()).toBeCloseTo(50 * 9 * 3);
    etat.arbre.add("architecture-profonde"); // ×3 de l'arbre + 1 de la loi = ×4
    expect(productionParSeconde(etat).toNumber()).toBeCloseTo(50 * 16 * 3);
  });


});

describe("Descente", () => {
  it("demande 100 Paradigmes dans l'univers de départ, puis 250 × 1,15 par Profondeur", () => {
    const etat = creerEtat();
    expect(seuilDescente(etat)).toBe(SEUIL_DESCENTE);
    etat.profondeur = 1;
    expect(seuilDescente(etat)).toBe(288);
    etat.profondeur = 10;
    expect(seuilDescente(etat)).toBe(1012);
  });

  it("s'annonce au quart du seuil, puis reste visible dans les univers suivants", () => {
    const etat = creerEtat();
    etat.paradigmes = new Decimal(24);
    expect(descenteVisible(etat)).toBe(false);
    etat.paradigmes = new Decimal(25);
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

  it("efface l'univers, garde le journal et l'arbre, et donne une Profondeur et un Écho de plus", () => {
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
    // L'arbre se paie une fois : il suit le joueur.
    neuf.arbre = new Set(["memoire-des-gestes"]);
    neuf.stats = etat.stats;
    // Le nouvel univers laisse de quoi payer le premier matériel (voir relance.ts).
    neuf.calcul = new Decimal(15);
    expect(etat).toEqual(neuf);
  });

  it("chaque Profondeur triple la production, les Échos non", () => {
    const etat = creerEtat();
    etat.materiel[carte.id] = 10;
    expect(multiplicateurProfondeur(etat).toNumber()).toBe(1);
    etat.echos = 5;
    expect(productionParSeconde(etat).toNumber()).toBeCloseTo(10);
    etat.profondeur = 2;
    expect(multiplicateurProfondeur(etat).toNumber()).toBe(9);
  });

  it("prime de patience : un Écho de plus à chaque doublement des Paradigmes au-delà du seuil, 4 au plus", () => {
    const etat = creerEtat(7);
    etat.paradigmes = new Decimal(99);
    expect(echosAGagner(etat)).toBe(0);
    etat.paradigmes = new Decimal(100);
    expect(echosAGagner(etat)).toBe(1);
    etat.paradigmes = new Decimal(199);
    expect(echosAGagner(etat)).toBe(1);
    etat.paradigmes = new Decimal(200);
    expect(echosAGagner(etat)).toBe(2);
    etat.paradigmes = new Decimal(800);
    expect(echosAGagner(etat)).toBe(4);
    etat.paradigmes = new Decimal(1e9);
    expect(echosAGagner(etat)).toBe(4);
    expect(descendre(etat)).toBe(true);
    expect(etat.echos).toBe(4);
  });

  it("le nouvel univers applique ses lois dès l'arrivée", () => {
    const etat = creerEtat(graineAvecSeule("place-manque"));
    etat.paradigmes = new Decimal(SEUIL_DESCENTE);
    expect(coutSuivant(carte, 0, etat).toNumber()).toBeCloseTo(100);
    descendre(etat);
    expect(coutSuivant(carte, 0, etat).toNumber()).toBeCloseTo(20);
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
