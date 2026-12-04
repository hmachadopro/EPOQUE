import { describe, expect, it } from "vitest";
import Decimal from "break_eternity.js";
import { creerEtat } from "../noyau/etat";
import {
  deserialiser,
  exporter,
  nomDeFichier,
  importer,
  lire,
  migrer,
  SauvegardeInvalide,
  serialiser,
  VERSION,
} from "./sauvegarde";

function etatExemple() {
  const etat = creerEtat();
  etat.calcul = new Decimal("1234.5");
  etat.calculTotal = new Decimal("98765.25");
  etat.materiel = { portable: 12, "carte-graphique": 3 };
  etat.ameliorations = new Set(["taux-apprentissage", "pate-thermique"]);
  etat.journal = ["demarrage", "premier-portable", "premiers-sons"];
  etat.intuitions = new Decimal(4);
  etat.intuitionsTotales = new Decimal(7);
  etat.arbre = new Set(["memoire-des-gestes", "doigte"]);
  etat.reentrainements = 3;
  etat.deploye = true;
  etat.donnees = new Decimal("321.5");
  etat.confiance = 42.25;
  etat.recherches = new Set(["nettoyage-des-donnees", "distillation"]);
  etat.dureeCycle = 754.5;
  etat.dureeEre = 1_820.25;
  etat.paradigmes = new Decimal(3);
  etat.architecture = "recurrence";
  etat.changements = 2;
  etat.theoremes = { convergence: 4, generalisation: 1 };
  etat.graine = 123_456;
  etat.profondeur = 3;
  etat.echos = 3;
  etat.stats = {
    tempsDeJeu: 86_400.5,
    clics: 4_321,
    calculProduit: new Decimal("7.5e400"),
    reentrainements: 250,
    changements: 31,
    architectures: ["attention", "diffusion"],
    finVue: false,
    derniereArchitecture: "recurrence",
  };
  etat.succes = new Set(["cent-pas", "d-accord"]);
  etat.automates = { materiel: true, reentrainement: false };
  return etat;
}

describe("sauvegarde", () => {
  it("un aller-retour redonne le même état", () => {
    const sauvegarde = serialiser(etatExemple(), 1_000);
    const { etat, horodatage } = deserialiser(JSON.parse(JSON.stringify(sauvegarde)));
    expect(horodatage).toBe(1_000);
    expect(etat.calcul.toNumber()).toBe(1234.5);
    expect(etat.calculTotal.toNumber()).toBe(98765.25);
    expect(etat.materiel).toEqual({ portable: 12, "carte-graphique": 3 });
    expect([...etat.ameliorations].sort()).toEqual(["pate-thermique", "taux-apprentissage"]);
  });

  it("relit une vraie sauvegarde du jalon J3 (version 1, sans améliorations)", () => {
    const v1 =
      '{"version":1,"horodatage":1796155882464,"calcul":"16","calculTotal":"131","materiel":{"portable":1,"carte-graphique":1}}';
    const { etat, horodatage } = lire(v1);
    expect(horodatage).toBe(1796155882464);
    expect(etat.calcul.toNumber()).toBe(16);
    expect(etat.materiel).toEqual({ portable: 1, "carte-graphique": 1 });
    expect(etat.ameliorations.size).toBe(0);
  });

  it("relit une vraie sauvegarde du jalon J4 (version 2, sans journal)", () => {
    const v2 =
      '{"version":2,"horodatage":1796156165234,"calcul":"170.01241945263598","calculTotal":"920.0374300000075","materiel":{"portable":12,"carte-graphique":2},"ameliorations":["taux-apprentissage"]}';
    const { etat } = lire(v2);
    expect(etat.materiel).toEqual({ portable: 12, "carte-graphique": 2 });
    expect([...etat.ameliorations]).toEqual(["taux-apprentissage"]);
    expect(etat.journal).toEqual([]);
  });

  it("conserve le prestige : Intuitions, arbre et nombre de Réentraînements", () => {
    const { etat } = deserialiser(JSON.parse(JSON.stringify(serialiser(etatExemple(), 1_000))));
    expect(etat.intuitions.toNumber()).toBe(4);
    expect(etat.intuitionsTotales.toNumber()).toBe(7);
    expect([...etat.arbre]).toEqual(["memoire-des-gestes", "doigte"]);
    expect(etat.reentrainements).toBe(3);
  });

  it("relit une sauvegarde du jalon J5 (version 3, sans prestige)", () => {
    const v3 =
      '{"version":3,"horodatage":1796156339000,"calcul":"23","calculTotal":"60","materiel":{"portable":1},"ameliorations":[],"journal":["demarrage","premiers-sons","premier-portable"]}';
    const { etat } = lire(v3);
    expect(etat.journal).toEqual(["demarrage", "premiers-sons", "premier-portable"]);
    expect(etat.intuitions.eq(0)).toBe(true);
    expect(etat.arbre.size).toBe(0);
    expect(etat.reentrainements).toBe(0);
  });

  it("conserve l'acte III : déploiement, Données, Confiance et Recherche", () => {
    const { etat } = deserialiser(JSON.parse(JSON.stringify(serialiser(etatExemple(), 1_000))));
    expect(etat.deploye).toBe(true);
    expect(etat.donnees.toNumber()).toBe(321.5);
    expect(etat.confiance).toBe(42.25);
    expect([...etat.recherches]).toEqual(["nettoyage-des-donnees", "distillation"]);
  });

  it("relit une sauvegarde de la v0.1.0 (version 4, avant l'acte III)", () => {
    const v4 =
      '{"version":4,"horodatage":1796156667985,"calcul":"705.6","calculTotal":"1325.1","materiel":{"portable":10,"carte-graphique":2},"ameliorations":["taux-apprentissage"],"journal":["demarrage","premiers-sons"],"intuitions":"2","intuitionsTotales":"3","arbre":["memoire-des-gestes"],"reentrainements":2}';
    const { etat } = lire(v4);
    expect(etat.reentrainements).toBe(2);
    expect([...etat.arbre]).toEqual(["memoire-des-gestes"]);
    expect(etat.deploye).toBe(false);
    expect(etat.donnees.eq(0)).toBe(true);
    expect(etat.confiance).toBe(0);
    expect(etat.recherches.size).toBe(0);
  });

  it("conserve l'acte IV : Paradigmes, architecture, changements et durée du cycle", () => {
    const { etat } = deserialiser(JSON.parse(JSON.stringify(serialiser(etatExemple(), 1_000))));
    expect(etat.paradigmes.toNumber()).toBe(3);
    expect(etat.architecture).toBe("recurrence");
    expect(etat.changements).toBe(2);
    expect(etat.dureeCycle).toBe(754.5);
  });

  it("relit une sauvegarde de la v0.2.0 (version 5, avant l'acte IV)", () => {
    const v5 =
      '{"version":5,"horodatage":1796158001000,"calcul":"24747","calculTotal":"60000","materiel":{"portable":20,"carte-graphique":2,"baie-serveurs":2},"ameliorations":[],"journal":["demarrage"],"intuitions":"1","intuitionsTotales":"4","arbre":["memoire-des-gestes"],"reentrainements":3,"deploye":true,"donnees":"120","confiance":12.5,"recherches":["nettoyage-des-donnees"]}';
    const { etat } = lire(v5);
    expect(etat.deploye).toBe(true);
    expect(etat.confiance).toBe(12.5);
    expect(etat.paradigmes.eq(0)).toBe(true);
    expect(etat.architecture).toBeNull();
    expect(etat.changements).toBe(0);
    expect(etat.dureeCycle).toBe(0);
  });

  it("une architecture inconnue redevient « aucune »", () => {
    const base = serialiser(etatExemple(), 1_000);
    expect(deserialiser({ ...base, architecture: "supprimee" }).etat.architecture).toBeNull();
    expect(deserialiser({ ...base, architecture: null }).etat.architecture).toBeNull();
  });

  it("conserve les Théorèmes et les substrats", () => {
    const etat = etatExemple();
    etat.materiel = { "cerveau-matriochka": 3, "substrat-1": 12, "substrat-40": 2 };
    const relu = deserialiser(JSON.parse(JSON.stringify(serialiser(etat, 1_000)))).etat;
    expect(relu.theoremes).toEqual({ convergence: 4, generalisation: 1 });
    expect(relu.materiel).toEqual({ "cerveau-matriochka": 3, "substrat-1": 12, "substrat-40": 2 });
  });

  it("ignore un substrat au rang absurde et un Théorème inconnu", () => {
    const base = serialiser(etatExemple(), 1_000);
    const { etat } = deserialiser({
      ...base,
      materiel: { portable: 2, "substrat-0": 5, "substrat-abc": 5, "substrat-999999999": 5, "substrat-07": 5 },
      theoremes: { convergence: 2, invente: 9 },
    });
    expect(etat.materiel).toEqual({ portable: 2 });
    expect(etat.theoremes).toEqual({ convergence: 2 });
  });

  it("relit une sauvegarde de la v0.3.0 (version 6, avant les Théorèmes)", () => {
    const v6 =
      '{"version":6,"horodatage":1796158442000,"calcul":"0","calculTotal":"0","materiel":{},"ameliorations":[],"journal":["demarrage"],"intuitions":"0","intuitionsTotales":"0","arbre":[],"reentrainements":8,"deploye":true,"donnees":"0","confiance":20,"recherches":[],"dureeCycle":12,"paradigmes":"2","architecture":"recurrence","changements":1}';
    const { etat } = lire(v6);
    expect(etat.paradigmes.toNumber()).toBe(2);
    expect(etat.architecture).toBe("recurrence");
    expect(etat.theoremes).toEqual({});
  });

  it("conserve l'acte V : graine, Profondeur et Échos", () => {
    const { etat } = deserialiser(JSON.parse(JSON.stringify(serialiser(etatExemple(), 1_000))));
    expect(etat.graine).toBe(123_456);
    expect(etat.profondeur).toBe(3);
    expect(etat.echos).toBe(3);
  });

  it("relit une sauvegarde de la v0.4.0 (version 7) et lui donne une graine stable", () => {
    const v7 =
      '{"version":7,"horodatage":1796159660529,"calcul":"0","calculTotal":"0","materiel":{"substrat-1":3},"ameliorations":[],"journal":["demarrage"],"intuitions":"0","intuitionsTotales":"0","arbre":[],"reentrainements":8,"deploye":true,"donnees":"0","confiance":20,"recherches":[],"dureeCycle":12,"paradigmes":"2","architecture":"recurrence","changements":1,"theoremes":{"convergence":2}}';
    const premiere = lire(v7).etat;
    expect(premiere.profondeur).toBe(0);
    expect(premiere.echos).toBe(0);
    expect(premiere.theoremes).toEqual({ convergence: 2 });
    expect(Number.isSafeInteger(premiere.graine)).toBe(true);
    expect(premiere.graine).toBe(lire(v7).etat.graine);
  });

  it("conserve les entrées d'univers du journal et écarte les fausses", () => {
    const base = serialiser(etatExemple(), 1_000);
    const { etat } = deserialiser({
      ...base,
      journal: ["demarrage", "p1:eveil", "p1:eveil", "p2:pret", "p2:invente", "p0:eveil", "p3:arrivee", "p4:arrivee"],
    });
    expect(etat.journal).toEqual(["demarrage", "p1:eveil", "p2:pret", "p4:arrivee"]);
  });

  it("conserve statistiques, succès et réglage des automates", () => {
    const { etat } = deserialiser(JSON.parse(JSON.stringify(serialiser(etatExemple(), 1_000))));
    expect(etat.stats.tempsDeJeu).toBe(86_400.5);
    expect(etat.stats.clics).toBe(4_321);
    expect(etat.stats.calculProduit.eq("7.5e400")).toBe(true);
    expect(etat.stats.reentrainements).toBe(250);
    expect(etat.stats.changements).toBe(31);
    expect(etat.stats.architectures).toEqual(["attention", "diffusion"]);
    expect([...etat.succes]).toEqual(["cent-pas", "d-accord"]);
    expect(etat.automates).toEqual({ materiel: true, reentrainement: false });
    expect(etat.stats.derniereArchitecture).toBe("recurrence");
    expect(etat.dureeEre).toBe(1_820.25);
  });

  it("relit une sauvegarde de la v0.6.0 (version 8) et amorce ses statistiques", () => {
    const v8 =
      '{"version":8,"horodatage":1796196954000,"calcul":"12","calculTotal":"5000000","materiel":{"portable":3},"ameliorations":[],"journal":["demarrage","p1:eveil"],"intuitions":"0","intuitionsTotales":"0","arbre":[],"reentrainements":7,"deploye":true,"donnees":"0","confiance":20,"recherches":[],"dureeCycle":12,"paradigmes":"2","architecture":"recurrence","changements":3,"theoremes":{},"graine":20261202,"profondeur":1,"echos":1}';
    const { etat } = lire(v8);
    expect(etat.profondeur).toBe(1);
    expect(etat.journal).toEqual(["demarrage", "p1:eveil"]);
    expect(etat.stats.reentrainements).toBe(7);
    expect(etat.stats.changements).toBe(3);
    expect(etat.stats.architectures).toEqual(["recurrence"]);
    expect(etat.stats.calculProduit.toNumber()).toBe(5_000_000);
    expect(etat.stats.clics).toBe(0);
    expect(etat.succes.size).toBe(0);
    // Acheteuse et Intendante étaient déjà obtenues (3 Changements, 7 Réentraînements) sans être allumées :
    // la migration vers la version 13 les garde éteintes.
    expect(etat.automates).toEqual({ materiel: false, ameliorations: false });
    expect(etat.stats.derniereArchitecture).toBe("recurrence");
    expect(etat.dureeEre).toBe(12);
  });

  it("relit une sauvegarde de la v1.6 (version 11) et oublie l'Énergie", () => {
    const etatV11 = etatExemple();
    etatV11.journal = ["demarrage", "batterie-pleine", "premiers-sons"];
    const v11 = {
      ...serialiser(etatV11, 1_000),
      version: 11,
      energie: 73.5,
      automates: { materiel: true, energie: true, reentrainement: false },
    } as Record<string, unknown>;
    // Une batterie déjà retirée par la migration doit être relue pareil.
    expect(migrer({ ...v11 })).not.toHaveProperty("energie");
    const { etat } = lire(JSON.stringify(v11));
    expect(etat).not.toHaveProperty("energie");
    expect(etat.journal).toEqual(["demarrage", "premiers-sons"]);
    // L'Intendante, obtenue (250 Réentraînements) mais jamais allumée, reste éteinte.
    expect(etat.automates).toEqual({ materiel: true, ameliorations: false, reentrainement: false });
    expect(etat.profondeur).toBe(3);
    // Réenregistrée, elle ne garde aucune trace de la batterie.
    expect(serialiser(etat, 2_000)).not.toHaveProperty("energie");
  });

  it("passe une partie de la 1.9 (version 12) aux règles de la 2.0", () => {
    const etatV12 = etatExemple();
    etatV12.architecture = null;
    etatV12.stats.reentrainements = 1;
    etatV12.stats.changements = 0;
    const v12 = serialiser(etatV12, 1_000) as unknown as Record<string, unknown>;
    v12.version = 12;
    v12.automates = {};
    delete v12.dureeEre;
    delete (v12.stats as Record<string, unknown>).derniereArchitecture;
    const { etat } = deserialiser(v12);
    // L'ère en cours est au moins aussi longue que le cycle en cours.
    expect(etat.dureeEre).toBe(754.5);
    // Sans architecture en place, l'Aiguilleuse reprendra la dernière adoptée.
    expect(etat.stats.derniereArchitecture).toBe("diffusion");
    // Aucun automate d'achat n'était encore obtenu : ils s'allumeront d'eux-mêmes.
    expect(etat.automates).toEqual({});
  });

  it("refuse une dernière architecture qui n'est ni un texte ni vide, et oublie une inconnue", () => {
    const base = serialiser(etatExemple(), 1_000);
    const avec = (valeur: unknown) => ({ ...base, stats: { ...base.stats, derniereArchitecture: valeur } });
    expect(() => deserialiser(avec(12))).toThrow(SauvegardeInvalide);
    expect(deserialiser(avec("inventee")).etat.stats.derniereArchitecture).toBe(null);
    expect(deserialiser(avec(null)).etat.stats.derniereArchitecture).toBe(null);
  });

  it("ignore un succès, une architecture adoptée ou un automate inconnus", () => {
    const base = serialiser(etatExemple(), 1_000);
    const { etat } = deserialiser({
      ...base,
      succes: ["cent-pas", "invente", "cent-pas"],
      automates: { materiel: true, invente: true },
      stats: { ...base.stats, architectures: ["diffusion", "inventee", "diffusion"] },
    });
    expect([...etat.succes]).toEqual(["cent-pas"]);
    expect(etat.automates).toEqual({ materiel: true });
    expect(etat.stats.architectures).toEqual(["diffusion"]);
  });

  it("refuse plus de 4 Échos par Descente", () => {
    const base = serialiser(etatExemple(), 1_000);
    expect(deserialiser({ ...base, profondeur: 2, echos: 8 }).etat.echos).toBe(8);
    expect(() => deserialiser({ ...base, profondeur: 2, echos: 9 })).toThrow(SauvegardeInvalide);
    expect(() => deserialiser({ ...base, profondeur: 1e9, echos: 0 })).toThrow(SauvegardeInvalide);
  });

  it("ignore un nœud de l'arbre inconnu ou sans ses prérequis", () => {
    const base = serialiser(etatExemple(), 1_000);
    const { etat } = deserialiser({ ...base, arbre: ["resonance", "memoire-des-gestes", "invente"] });
    expect([...etat.arbre]).toEqual(["memoire-des-gestes"]);
  });

  it("garde l'ordre du journal, sans doublon ni entrée inconnue", () => {
    const base = serialiser(etatExemple(), 1_000);
    expect(deserialiser(base).etat.journal).toEqual(["demarrage", "premier-portable", "premiers-sons"]);
    const { etat } = deserialiser({ ...base, journal: ["le-chat", "supprimee", "demarrage", "le-chat"] });
    expect(etat.journal).toEqual(["le-chat", "demarrage"]);
  });

  it("ignore une amélioration inconnue ou en double", () => {
    const base = serialiser(etatExemple(), 1_000);
    const { etat } = deserialiser({ ...base, ameliorations: ["mini-lots", "mini-lots", "supprimee"] });
    expect([...etat.ameliorations]).toEqual(["mini-lots"]);
  });

  it("conserve les nombres au-delà de 10^308", () => {
    const etat = creerEtat();
    etat.calcul = new Decimal("3.5e5000");
    etat.calculTotal = new Decimal("1e1000000000000");
    const relu = lire(JSON.stringify(serialiser(etat, 0))).etat;
    expect(relu.calcul.eq("3.5e5000")).toBe(true);
    expect(relu.calculTotal.eq("1e1000000000000")).toBe(true);
  });

  it("porte le numéro de version courant", () => {
    expect(serialiser(creerEtat(), 0).version).toBe(VERSION);
  });

  it("le code d'export se réimporte", () => {
    const code = exporter(etatExemple(), 42);
    expect(code).toMatch(/^[A-Za-z0-9+/=]+$/);
    const { etat, horodatage } = importer(`  ${code}\n`);
    expect(horodatage).toBe(42);
    expect(etat.materiel.portable).toBe(12);
  });

  it("refuse ce qui n'est pas une sauvegarde", () => {
    for (const mauvais of [null, 12, "texte", [], {}]) {
      expect(() => deserialiser(mauvais)).toThrow(SauvegardeInvalide);
    }
    expect(() => lire("{pas du json")).toThrow(SauvegardeInvalide);
    expect(() => importer("")).toThrow(SauvegardeInvalide);
    expect(() => importer("ceci n'est pas du base64 !")).toThrow(SauvegardeInvalide);
    expect(() => importer(btoa("bonjour"))).toThrow(SauvegardeInvalide);
  });

  it("refuse les valeurs trafiquées", () => {
    const base = serialiser(etatExemple(), 1_000);
    const cas: object[] = [
      { ...base, calcul: "-5" },
      { ...base, calcul: "NaN" },
      { ...base, calcul: 12 },
      { ...base, calculTotal: "Infinity" },
      { ...base, horodatage: "hier" },
      { ...base, materiel: null },
      { ...base, materiel: { portable: -1 } },
      { ...base, materiel: { portable: 2.5 } },
      { ...base, materiel: { portable: "beaucoup" } },
      { ...base, ameliorations: "mini-lots" },
      { ...base, ameliorations: [1, 2] },
      { ...base, ameliorations: undefined },
      { ...base, journal: "demarrage" },
      { ...base, journal: [null] },
      { ...base, intuitions: "-1" },
      { ...base, intuitionsTotales: 7 },
      { ...base, arbre: {} },
      { ...base, reentrainements: -2 },
      { ...base, reentrainements: 1.5 },
      { ...base, reentrainements: "3" },
      { ...base, deploye: "oui" },
      { ...base, donnees: "-3" },
      { ...base, confiance: -1 },
      { ...base, confiance: "beaucoup" },
      { ...base, confiance: null },
      { ...base, recherches: [3] },
      { ...base, dureeCycle: -5 },
      { ...base, dureeCycle: "longtemps" },
      { ...base, paradigmes: "-1" },
      { ...base, paradigmes: 3 },
      { ...base, architecture: 7 },
      { ...base, architecture: undefined },
      { ...base, changements: 1.5 },
      { ...base, theoremes: [] },
      { ...base, theoremes: null },
      { ...base, theoremes: { convergence: -1 } },
      { ...base, theoremes: { convergence: 2.5 } },
      { ...base, materiel: { "substrat-3": -4 } },
      { ...base, graine: -1 },
      { ...base, graine: "abc" },
      { ...base, profondeur: 1.5 },
      { ...base, echos: -1 },
      { ...base, echos: undefined },
      { ...base, stats: null },
      { ...base, stats: { ...base.stats, clics: -3 } },
      { ...base, stats: { ...base.stats, tempsDeJeu: "longtemps" } },
      { ...base, stats: { ...base.stats, calculProduit: "-1" } },
      { ...base, stats: { ...base.stats, architectures: "attention" } },
      { ...base, succes: "cent-pas" },
      { ...base, automates: [] },
      { ...base, automates: { materiel: "oui" } },
    ];
    for (const mauvais of cas) {
      expect(() => deserialiser(mauvais), JSON.stringify(mauvais)).toThrow(SauvegardeInvalide);
    }
  });

  it("ignore un générateur inconnu sans échouer", () => {
    const base = serialiser(etatExemple(), 1_000);
    const { etat } = deserialiser({ ...base, materiel: { portable: 2, "truc-supprime": 9 } });
    expect(etat.materiel).toEqual({ portable: 2 });
  });
});

describe("migrations", () => {
  const migrations = {
    1: (s: Record<string, unknown>) => ({ ...s, ajoutV2: true }),
    2: (s: Record<string, unknown>) => ({ ...s, ajoutV3: "oui" }),
  };

  it("enchaîne les migrations jusqu'à la version cible", () => {
    expect(migrer({ version: 1, a: 1 }, migrations, 3)).toEqual({ version: 3, a: 1, ajoutV2: true, ajoutV3: "oui" });
    expect(migrer({ version: 2, a: 1 }, migrations, 3)).toEqual({ version: 3, a: 1, ajoutV3: "oui" });
  });

  it("ne touche pas une sauvegarde déjà à jour", () => {
    expect(migrer({ version: 3, a: 1 }, migrations, 3)).toEqual({ version: 3, a: 1 });
  });

  it("refuse une version future, absente ou sans migration", () => {
    expect(() => migrer({ version: 4 }, migrations, 3)).toThrow(/plus récente/);
    expect(() => migrer({}, migrations, 3)).toThrow(SauvegardeInvalide);
    expect(() => migrer({ version: 1.5 }, migrations, 3)).toThrow(SauvegardeInvalide);
    expect(() => migrer({ version: 1 }, {}, 3)).toThrow(/Migration manquante/);
  });
});

describe("fichier de sauvegarde", () => {
  it("porte la Profondeur et la date locale dans son nom", () => {
    const etat = creerEtat(1);
    etat.profondeur = 7;
    const moment = new Date(2026, 11, 2, 9, 5).getTime();
    expect(nomDeFichier(etat, moment)).toBe("epoques-profondeur-7-2026-12-02-09h05.txt");
  });

  it("contient un code que l'import relit, même avec un retour à la ligne final", () => {
    const etat = etatExemple();
    const relu = importer(`${exporter(etat, 42)}\r\n`);
    expect(relu.horodatage).toBe(42);
    expect(relu.etat.profondeur).toBe(etat.profondeur);
    expect(relu.etat.calcul.eq(etat.calcul)).toBe(true);
  });

  it("refuse un fichier qui n'est pas une sauvegarde", () => {
    expect(() => importer("Liste de courses : pain, lait.")).toThrow(SauvegardeInvalide);
    expect(() => importer("")).toThrow(SauvegardeInvalide);
  });
});
