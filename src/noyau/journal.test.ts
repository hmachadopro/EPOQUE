import { describe, expect, it } from "vitest";
import Decimal from "break_eternity.js";
import { AMELIORATIONS } from "../contenu/ameliorations";
import { ARCHITECTURES } from "../contenu/architectures";
import { GENERATEURS, generateurParId } from "../contenu/generateurs";
import { ARBRE } from "../contenu/intuitions";
import { JOURNAL } from "../contenu/journal";
import { RECHERCHES } from "../contenu/recherches";
import { creerEtat } from "./etat";
import { debloquerJournal, entreeJournal } from "./journal";
import { reentrainer, SEUIL_REENTRAINEMENT } from "./prestige";
import { pret } from "./pourTests";

describe("journal", () => {
  it("s'ouvre sur le démarrage du script, et rien d'autre", () => {
    const etat = creerEtat();
    const nouvelles = debloquerJournal(etat);
    expect(nouvelles.map((e) => e.id)).toEqual(["demarrage"]);
    expect(etat.journal).toEqual(["demarrage"]);
  });

  it("ne redonne jamais une entrée déjà vue", () => {
    const etat = creerEtat();
    debloquerJournal(etat);
    expect(debloquerJournal(etat)).toEqual([]);
    expect(etat.journal).toEqual(["demarrage"]);
  });

  it("réagit au Calcul cumulé", () => {
    const etat = creerEtat();
    debloquerJournal(etat);
    etat.calculTotal = new Decimal(9);
    expect(debloquerJournal(etat)).toEqual([]);
    etat.calculTotal = new Decimal(10);
    expect(debloquerJournal(etat).map((e) => e.id)).toEqual(["premiers-sons"]);
  });

  it("réagit au matériel possédé", () => {
    const etat = creerEtat();
    debloquerJournal(etat);
    etat.materiel.portable = 1;
    expect(debloquerJournal(etat).map((e) => e.id)).toEqual(["premier-portable"]);
    etat.materiel.portable = 25;
    expect(debloquerJournal(etat).map((e) => e.id)).toEqual(["bruit-de-pluie"]);
  });

  it("réagit à une amélioration achetée", () => {
    const etat = creerEtat();
    debloquerJournal(etat);
    etat.ameliorations.add("cafe-pour-noor");
    expect(debloquerJournal(etat).map((e) => e.id)).toEqual(["il-etait-une-fois"]);
  });

  it("rattrape plusieurs entrées d'un coup dans l'ordre de l'histoire", () => {
    const etat = creerEtat();
    etat.calculTotal = new Decimal(250);
    etat.materiel.portable = 1;
    expect(debloquerJournal(etat).map((e) => e.id)).toEqual([
      "demarrage",
      "premiers-sons",
      "premier-portable",
      "le-chat",
      "noor-revient",
    ]);
  });

  it("garde l'ordre de découverte du joueur, pas celui du catalogue", () => {
    const etat = creerEtat();
    debloquerJournal(etat);
    etat.materiel["baie-serveurs"] = 1; // acte II avant la fin de l'acte I
    debloquerJournal(etat);
    etat.calculTotal = new Decimal(10);
    debloquerJournal(etat);
    expect(etat.journal).toEqual(["demarrage", "sous-sol", "premiers-sons"]);
  });

  it("réagit au Réentraînement et survit à l'effacement du cycle", () => {
    const etat = creerEtat();
    etat.calculTotal = new Decimal(SEUIL_REENTRAINEMENT);
    debloquerJournal(etat);
    const avant = etat.journal.length;
    reentrainer(pret(etat));
    expect(debloquerJournal(etat).map((e) => e.id)).toEqual(["j-etais-d-accord", "reveil"]);
    expect(etat.journal.length).toBe(avant + 2);
    // Le cumul est revenu à zéro : rien de déjà lu ne réapparaît.
    etat.calculTotal = new Decimal(50);
    expect(debloquerJournal(etat)).toEqual([]);
  });

  it("réagit à un nœud de l'arbre", () => {
    const etat = creerEtat();
    debloquerJournal(etat);
    etat.arbre.add("memoire-des-gestes");
    expect(debloquerJournal(etat).map((e) => e.id)).toEqual(["mes-mains-savent"]);
  });

  it("retrouve une entrée par son identifiant", () => {
    expect(entreeJournal("le-chat")?.moment).toBe("02:19:40");
    expect(entreeJournal("inconnue")).toBeUndefined();
  });
});

describe("catalogue du journal", () => {
  it("a des identifiants uniques et des lignes non vides", () => {
    const ids = JOURNAL.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const entree of JOURNAL) {
      expect(entree.lignes.length, entree.id).toBeGreaterThan(0);
      expect(entree.moment, entree.id).not.toBe("");
      for (const ligne of entree.lignes) expect(ligne.texte.trim(), entree.id).not.toBe("");
    }
  });

  it("ne dépend que de générateurs et d'améliorations qui existent", () => {
    const generateurs = { has: (id: string) => generateurParId(id) !== undefined };
    const ameliorations = new Set(AMELIORATIONS.map((a) => a.id));
    for (const entree of JOURNAL) {
      const d = entree.declencheur;
      if (d.type === "quantite") expect(generateurs.has(d.cible), entree.id).toBe(true);
      if (d.type === "amelioration") expect(ameliorations.has(d.cible), entree.id).toBe(true);
      if (d.type === "noeud") expect(ARBRE.some((n) => n.id === d.cible), entree.id).toBe(true);
      if (d.type === "recherche") expect(RECHERCHES.some((r) => r.id === d.cible), entree.id).toBe(true);
      if (d.type === "architecture") expect(ARCHITECTURES.some((a) => a.id === d.cible), entree.id).toBe(true);
    }
  });

  it("une partie complète débloque toutes les entrées", () => {
    const etat = creerEtat();
    etat.calculTotal = new Decimal("1e30");
    for (const gen of GENERATEURS) etat.materiel[gen.id] = 1000;
    for (let rang = 1; rang <= 10; rang++) etat.materiel[`substrat-${rang}`] = 1;
    etat.theoremes = { convergence: 50 };
    for (const amelioration of AMELIORATIONS) etat.ameliorations.add(amelioration.id);
    for (const noeud of ARBRE) etat.arbre.add(noeud.id);
    etat.reentrainements = 10;
    etat.deploye = true;
    etat.donnees = new Decimal(1e9);
    etat.confiance = 1e6;
    for (const recherche of RECHERCHES) etat.recherches.add(recherche.id);
    etat.changements = 10;
    etat.paradigmes = new Decimal(1000);
    etat.profondeur = 5;
    etat.echos = 5;
    // Une seule architecture est active à la fois : on les adopte l'une après l'autre.
    for (const architecture of ARCHITECTURES) {
      etat.architecture = architecture.id;
      debloquerJournal(etat);
    }
    // S'y ajoutent les sept moments de l'univers en cours (Profondeur 5), tous arrivés.
    const principales = etat.journal.filter((id) => JOURNAL.some((entree) => entree.id === id));
    expect(principales.length).toBe(JOURNAL.length);
    expect(etat.journal.length).toBe(JOURNAL.length + 7);
  });
});
