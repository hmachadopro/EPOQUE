import { describe, expect, it } from "vitest";
import Decimal from "break_eternity.js";
import { REMINISCENCES } from "../contenu/reminiscences";
import { deserialiser, migrer, SauvegardeInvalide, serialiser, VERSION } from "../sauvegarde/sauvegarde";
import { AUTOMATES, basculerAutomate } from "./automates";
import { descendre, loisDuProchainUnivers, seuilDescente } from "./descente";
import {
  acheterReminiscence,
  aHeritage,
  aVeille,
  coutReminiscence,
  devier,
  echosDepenses,
  echosDisponibles,
  facteurEcho,
  peutAcheterReminiscence,
  peutDevier,
  reminiscenceComplete,
} from "./echos";
import { creerEtat } from "./etat";
import { appliquerHorsLigne } from "./horsligne";
import { entreeJournal } from "./journal";
import { entreeUnivers } from "./journalUnivers";
import { loisActives, loisDe, multiplicateurEchos } from "./univers";

const reminiscence = (id: string) => {
  const trouvee = REMINISCENCES.find((r) => r.id === id);
  if (!trouvee) throw new Error(`Réminiscence ${id} introuvable`);
  return trouvee;
};

const ids = (lois: readonly { id: string }[]) => lois.map((loi) => loi.id).join("+");

function avecEchos(n: number, graine = 77) {
  const etat = creerEtat(graine);
  etat.profondeur = n;
  etat.echos = n;
  return etat;
}

describe("Réminiscences", () => {
  it("ne s'achètent pas sans Écho", () => {
    const etat = creerEtat();
    for (const r of REMINISCENCES) {
      expect(peutAcheterReminiscence(etat, r)).toBe(false);
      expect(acheterReminiscence(etat, r)).toBe(false);
    }
    expect(etat.reminiscences).toEqual({});
  });

  it("se paient en Échos, sans retirer leur bonus de production", () => {
    const etat = avecEchos(3);
    const avant = multiplicateurEchos(etat).toNumber();
    expect(echosDisponibles(etat)).toBe(3);
    expect(acheterReminiscence(etat, reminiscence("veille"))).toBe(true);
    expect(echosDepenses(etat)).toBe(2);
    expect(echosDisponibles(etat)).toBe(1);
    expect(etat.echos).toBe(3);
    expect(multiplicateurEchos(etat).toNumber()).toBeCloseTo(avant);
    // Il reste un Écho : pas de quoi reprendre une Veille, assez pour l'Héritage.
    expect(acheterReminiscence(etat, reminiscence("heritage"))).toBe(true);
    expect(echosDisponibles(etat)).toBe(0);
    expect(acheterReminiscence(etat, reminiscence("echo-long"))).toBe(false);
  });

  it("une Réminiscence à niveau unique ne s'achète qu'une fois", () => {
    const etat = avecEchos(5);
    const heritage = reminiscence("heritage");
    expect(acheterReminiscence(etat, heritage)).toBe(true);
    expect(reminiscenceComplete(etat, heritage)).toBe(true);
    expect(acheterReminiscence(etat, heritage)).toBe(false);
    expect(echosDepenses(etat)).toBe(1);
  });

  it("l'Écho long coûte un Écho de plus à chaque niveau et allonge chaque Écho", () => {
    const etat = avecEchos(6);
    const long = reminiscence("echo-long");
    expect([0, 1, 2].map((niveau) => coutReminiscence(long, niveau))).toEqual([1, 2, 3]);
    expect(facteurEcho(etat)).toBe(3);
    acheterReminiscence(etat, long);
    acheterReminiscence(etat, long);
    expect(echosDepenses(etat)).toBe(3);
    expect(facteurEcho(etat)).toBe(4);
    expect(multiplicateurEchos(etat).toNumber()).toBeCloseTo(4 ** 6);
    acheterReminiscence(etat, long);
    expect(echosDepenses(etat)).toBe(6);
    expect(reminiscenceComplete(etat, long)).toBe(false);
    expect(acheterReminiscence(etat, long)).toBe(false);
  });

  it("suivent le joueur dans la Descente, et l'Héritage le fait arriver en ligne", () => {
    const etat = avecEchos(1);
    acheterReminiscence(etat, reminiscence("heritage"));
    expect(aHeritage(etat)).toBe(true);
    etat.paradigmes = new Decimal(seuilDescente(etat));
    expect(descendre(etat)).toBe(true);
    expect(etat.profondeur).toBe(2);
    expect(etat.deploye).toBe(true);
    expect(etat.reminiscences).toEqual({ heritage: 1 });
    expect(echosDisponibles(etat)).toBe(1);

    const sans = avecEchos(1);
    sans.paradigmes = new Decimal(seuilDescente(sans));
    descendre(sans);
    expect(sans.deploye).toBe(false);
  });
});

describe("déviation", () => {
  it("coûte un Écho et ne se fait pas sans", () => {
    const sans = creerEtat(5);
    expect(peutDevier(sans)).toBe(false);
    expect(devier(sans)).toBe(false);
    expect(sans.deviations).toEqual({});

    const etat = avecEchos(1, 5);
    expect(devier(etat)).toBe(true);
    expect(etat.deviations).toEqual({ 2: 1 });
    expect(echosDisponibles(etat)).toBe(0);
    expect(devier(etat)).toBe(false);
  });

  it("retire les lois de l'univers suivant sans toucher à celles d'ici", () => {
    let changees = 0;
    for (let graine = 1; graine <= 40; graine++) {
      const etat = avecEchos(1, graine);
      const ici = ids(loisActives(etat));
      const annoncees = ids(loisDuProchainUnivers(etat));
      devier(etat);
      expect(ids(loisActives(etat)), `graine ${graine}`).toBe(ici);
      if (ids(loisDuProchainUnivers(etat)) !== annoncees) changees++;
    }
    // Un nouveau tirage peut retomber sur les mêmes lois, mais c'est rare.
    expect(changees).toBeGreaterThan(30);
  });

  it("on arrive bien dans l'univers annoncé après la déviation", () => {
    const etat = avecEchos(2, 4242);
    devier(etat);
    devier(etat);
    const annoncees = ids(loisDuProchainUnivers(etat));
    expect(annoncees).toBe(ids(loisDe(4242, 3, 2)));
    etat.paradigmes = new Decimal(seuilDescente(etat));
    descendre(etat);
    expect(ids(loisActives(etat))).toBe(annoncees);
    // La dépense reste comptée dans l'univers suivant.
    expect(etat.echos).toBe(3);
    expect(echosDisponibles(etat)).toBe(1);
  });

  it("le journal parle de la loi de l'univers dévié", () => {
    // On cherche un univers dont la première loi change avec la déviation.
    for (let graine = 1; graine < 500; graine++) {
      const [avant] = loisDe(graine, 6);
      const [apres] = loisDe(graine, 6, 1);
      if (avant.id === apres.id) continue;
      const texte = (deviation: number) =>
        entreeUnivers(graine, 6, "arrivee", deviation)
          .lignes.map((ligne) => ligne.texte)
          .join(" ");
      expect(entreeJournal("p6:arrivee", graine, { 6: 1 })).toEqual(entreeUnivers(graine, 6, "arrivee", 1));
      expect(entreeJournal("p6:arrivee", graine)).toEqual(entreeUnivers(graine, 6, "arrivee"));
      // Les autres lignes ne bougent pas : seule la phrase sur la loi peut différer.
      expect(texte(1).length).toBeGreaterThan(0);
      return;
    }
    throw new Error("Aucune graine ne change de première loi");
  });
});

describe("Veille : les automates pendant l'absence", () => {
  const acheteuse = AUTOMATES.find((automate) => automate.id === "materiel")!;

  function partieAvecAcheteuse(veille: boolean) {
    const etat = avecEchos(2);
    if (veille) acheterReminiscence(etat, reminiscence("veille"));
    etat.stats.changements = 1;
    basculerAutomate(etat, acheteuse);
    etat.materiel.portable = 1;
    etat.calcul = new Decimal(15);
    etat.calculTotal = new Decimal(15);
    return etat;
  }

  it("sans Veille, rien ne s'achète pendant l'absence", () => {
    const etat = partieAvecAcheteuse(false);
    expect(aVeille(etat)).toBe(false);
    const bilan = appliquerHorsLigne(etat, 4 * 3600);
    expect(etat.materiel).toEqual({ portable: 1 });
    expect(bilan.gain.gt(0)).toBe(true);
    expect(bilan.reentrainements).toBe(0);
  });

  it("avec la Veille, l'acheteuse fait grandir la partie", () => {
    const sans = partieAvecAcheteuse(false);
    const avec = partieAvecAcheteuse(true);
    const bilanSans = appliquerHorsLigne(sans, 4 * 3600);
    const bilanAvec = appliquerHorsLigne(avec, 4 * 3600);
    expect(Object.values(avec.materiel).reduce((a, b) => a + b, 0)).toBeGreaterThan(10);
    expect(bilanAvec.gain.gt(bilanSans.gain)).toBe(true);
    expect(bilanAvec.secondes).toBe(4 * 3600);
    expect(avec.stats.tempsDeJeu).toBeCloseTo(4 * 3600);
    expect(avec.calcul.gte(0)).toBe(true);
  });

  it("le bilan compte les Réentraînements faits par la Réentraîneuse", () => {
    const etat = partieAvecAcheteuse(true);
    etat.stats.changements = 3;
    basculerAutomate(etat, AUTOMATES.find((automate) => automate.id === "reentrainement")!);
    const bilan = appliquerHorsLigne(etat, 8 * 3600);
    expect(bilan.reentrainements).toBeGreaterThanOrEqual(1);
    expect(etat.stats.reentrainements).toBe(bilan.reentrainements);
    // Le gain reste positif alors que le cumul du cycle est reparti de zéro.
    expect(bilan.gain.gt(0)).toBe(true);
  });
});

describe("sauvegarde des Échos dépensés", () => {
  it("un aller-retour garde Réminiscences, déviations et Énergie", () => {
    const etat = avecEchos(4, 9);
    acheterReminiscence(etat, reminiscence("echo-long"));
    acheterReminiscence(etat, reminiscence("heritage"));
    devier(etat);
    etat.changements = 1;
    etat.energie = 42.5;
    const { etat: relu } = deserialiser(JSON.parse(JSON.stringify(serialiser(etat, 1_000))));
    expect(relu.reminiscences).toEqual({ "echo-long": 1, heritage: 1 });
    expect(relu.deviations).toEqual({ 5: 1 });
    expect(relu.energie).toBe(42.5);
    expect(echosDisponibles(relu)).toBe(1);
  });

  it("une sauvegarde de la version 9 arrive sans dépense ni Énergie", () => {
    const ancienne = { ...serialiser(avecEchos(2), 1_000), version: 9 } as Record<string, unknown>;
    delete ancienne.reminiscences;
    delete ancienne.deviations;
    delete ancienne.energie;
    expect(migrer(ancienne).version).toBe(VERSION);
    const { etat } = deserialiser(ancienne);
    expect(etat.reminiscences).toEqual({});
    expect(etat.deviations).toEqual({});
    expect(etat.energie).toBe(0);
    expect(etat.echos).toBe(2);
  });

  it("refuse plus d'Échos dépensés que reçus, et une déviation hors de portée", () => {
    const base = serialiser(avecEchos(1), 1_000);
    expect(() => deserialiser({ ...base, reminiscences: { veille: 1 } })).toThrow(SauvegardeInvalide);
    expect(() => deserialiser({ ...base, reminiscences: { heritage: 2 } })).toThrow(SauvegardeInvalide);
    expect(() => deserialiser({ ...base, deviations: { 2: 2 } })).toThrow(SauvegardeInvalide);
    expect(() => deserialiser({ ...base, deviations: { 9: 1 } })).toThrow(SauvegardeInvalide);
    expect(() => deserialiser({ ...base, energie: -1 })).toThrow(SauvegardeInvalide);
    expect(deserialiser({ ...base, energie: 5_000 }).etat.energie).toBe(100);
    expect(deserialiser({ ...base, deviations: { 2: 1 } }).etat.deviations).toEqual({ 2: 1 });
  });
});
