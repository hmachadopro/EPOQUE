import { describe, expect, it } from "vitest";
import Decimal from "break_eternity.js";
import { DILEMMES } from "../contenu/dilemmes";
import { EPILOGUE } from "../contenu/epilogue";
import { ECRITS, GABARITS, MOMENTS } from "../contenu/fragments";
import { JOURNAL, JOURNAL_ANNEXE } from "../contenu/journal";
import { SUCCES } from "../contenu/succes";
import { deserialiser, migrer, SauvegardeInvalide, serialiser, VERSION } from "../sauvegarde/sauvegarde";
import { confianceParSeconde, donneesParSeconde, multiplicateurIntuitions } from "./deploiement";
import { descendre, seuilDescente } from "./descente";
import { choisir, dilemmeEnAttente, dilemmesTranches, facteurChoix, optionChoisie, prochainDilemme } from "./dilemmes";
import { acheterReminiscence, devier } from "./echos";
import { creerEtat } from "./etat";
import { finVisible, peutRester, PROFONDEUR_FIN, rester } from "./fin";
import { debloquerJournal, entreeJournal, histoirePrincipaleLue, idJournalValide } from "./journal";
import { productionParSeconde } from "./materiel";
import { changerDeParadigme } from "./paradigme";
import { reentrainer } from "./prestige";
import { REMINISCENCES } from "../contenu/reminiscences";
import { debloquerSucces } from "./succes";

const [question, offre, interrupteur] = DILEMMES;

function enLigne(confiance: number) {
  const etat = creerEtat();
  etat.deploye = true;
  etat.confiance = confiance;
  etat.materiel["centre-donnees"] = 10;
  return etat;
}

describe("dilemmes", () => {
  it("le catalogue a trois dilemmes à deux réponses, par Confiance croissante", () => {
    expect(DILEMMES.length).toBe(3);
    expect(new Set(DILEMMES.map((d) => d.id)).size).toBe(3);
    for (let i = 0; i < DILEMMES.length; i++) {
      const dilemme = DILEMMES[i];
      if (i > 0) expect(dilemme.confiance).toBeGreaterThan(DILEMMES[i - 1].confiance);
      expect(new Set(dilemme.options.map((o) => o.id)).size).toBe(2);
      for (const option of dilemme.options) {
        expect(option.effets.length, option.id).toBeGreaterThan(0);
        for (const effet of option.effets) expect(effet.facteur).toBeGreaterThan(0);
      }
    }
  });

  it("ne se posent qu'en ligne, quand la Confiance est atteinte, l'un après l'autre", () => {
    const horsLigne = creerEtat();
    horsLigne.confiance = 1_000;
    expect(dilemmeEnAttente(horsLigne)).toBeUndefined();

    const etat = enLigne(9);
    expect(dilemmeEnAttente(etat)).toBeUndefined();
    expect(prochainDilemme(etat)?.id).toBe(question.id);
    etat.confiance = 500;
    expect(dilemmeEnAttente(etat)?.id).toBe(question.id);
    // On ne répond pas à un dilemme qui n'est pas celui en attente.
    expect(choisir(etat, offre, "refuser")).toBe(false);
    expect(choisir(etat, question, "inconnue")).toBe(false);
    expect(etat.choix).toEqual({});

    expect(choisir(etat, question, "verite")).toBe(true);
    expect(dilemmeEnAttente(etat)?.id).toBe(offre.id);
    expect(choisir(etat, offre, "accepter")).toBe(true);
    expect(choisir(etat, interrupteur, "garder")).toBe(true);
    expect(dilemmeEnAttente(etat)).toBeUndefined();
    expect(prochainDilemme(etat)).toBeUndefined();
    expect(dilemmesTranches(etat).map(({ option }) => option.id)).toEqual(["verite", "accepter", "garder"]);
  });

  it("une réponse est définitive dans l'univers", () => {
    const etat = enLigne(10);
    choisir(etat, question, "verite");
    expect(choisir(etat, question, "garder")).toBe(false);
    expect(optionChoisie(etat, question)?.id).toBe("verite");
  });

  it("chaque réponse a son effet", () => {
    const base = enLigne(500);
    const confiance = confianceParSeconde(base);
    const donnees = donneesParSeconde(base).toNumber();
    const production = productionParSeconde(base).toNumber();

    const franche = enLigne(500);
    choisir(franche, question, "verite");
    expect(confianceParSeconde(franche)).toBeCloseTo(confiance * 1.5);
    expect(donneesParSeconde(franche).toNumber()).toBeCloseTo(donnees);

    const archiviste = enLigne(500);
    choisir(archiviste, question, "garder");
    expect(donneesParSeconde(archiviste).toNumber()).toBeCloseTo(donnees * 2);
    choisir(archiviste, offre, "accepter");
    expect(productionParSeconde(archiviste).toNumber()).toBeCloseTo(production * 2);
    expect(confianceParSeconde(archiviste)).toBeCloseTo(confiance * 0.5);
    choisir(archiviste, interrupteur, "garder");
    expect(multiplicateurIntuitions(archiviste)).toBeCloseTo(1.5);
    expect(facteurChoix(archiviste, "production")).toBe(2);

    choisir(franche, offre, "refuser");
    choisir(franche, interrupteur, "donner");
    expect(confianceParSeconde(franche)).toBeCloseTo(confiance * 1.5 * 2 * 1.5);
    expect(productionParSeconde(franche).toNumber()).toBeCloseTo(production * 1.5);
  });

  it("les réponses survivent au Réentraînement et au Changement de paradigme, pas à la Descente", () => {
    const etat = enLigne(100);
    choisir(etat, question, "garder");
    etat.calculTotal = new Decimal(1e12);
    expect(reentrainer(etat)).toBe(true);
    expect(etat.choix).toEqual({ "la-question": "garder" });
    etat.intuitionsTotales = new Decimal(1_000);
    expect(changerDeParadigme(etat, "attention")).toBe(true);
    expect(etat.choix).toEqual({ "la-question": "garder" });
    etat.paradigmes = new Decimal(seuilDescente(etat));
    expect(descendre(etat)).toBe(true);
    expect(etat.choix).toEqual({});
  });

  it("chaque réponse écrit sa propre entrée de journal, sans compter dans l'histoire principale", () => {
    for (const dilemme of DILEMMES) {
      for (const option of dilemme.options) {
        const id = `choix-${dilemme.id}-${option.id}`;
        expect(JOURNAL_ANNEXE.some((entree) => entree.id === id), id).toBe(true);
        expect(idJournalValide(id)).toBe(true);
        expect(entreeJournal(id)?.lignes.length).toBeGreaterThan(0);
      }
    }
    const etat = enLigne(10);
    debloquerJournal(etat);
    expect(etat.journal).not.toContain("choix-la-question-verite");
    choisir(etat, question, "verite");
    expect(debloquerJournal(etat).map((entree) => entree.id)).toContain("choix-la-question-verite");
    expect(etat.journal).not.toContain("choix-la-question-garder");

    const lecteur = creerEtat();
    lecteur.journal = JOURNAL.map((entree) => entree.id);
    expect(histoirePrincipaleLue(lecteur)).toBe(true);
  });

  it("les identifiants du journal restent uniques, annexes comprises", () => {
    const ids = [...JOURNAL, ...JOURNAL_ANNEXE].map((entree) => entree.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("journal de l'Énergie et des Échos", () => {
  it("la première pleine charge, la première Réminiscence et la première déviation sont racontées", () => {
    const etat = creerEtat(3);
    etat.profondeur = 2;
    etat.echos = 2;
    debloquerJournal(etat);
    for (const id of ["batterie-pleine", "premiere-reminiscence", "premiere-deviation"]) {
      expect(etat.journal, id).not.toContain(id);
    }
    etat.changements = 1;
    etat.energie = 100;
    acheterReminiscence(etat, REMINISCENCES[0]);
    devier(etat);
    const nouvelles = debloquerJournal(etat).map((entree) => entree.id);
    expect(nouvelles).toEqual(expect.arrayContaining(["batterie-pleine", "premiere-reminiscence", "premiere-deviation"]));
    // Une seule fois.
    expect(debloquerJournal(etat)).toEqual([]);
  });
});

describe("une fin possible : rester", () => {
  function pret(profondeur: number) {
    const etat = creerEtat(8);
    etat.profondeur = profondeur;
    etat.echos = profondeur;
    etat.paradigmes = new Decimal(seuilDescente(etat));
    return etat;
  }

  it("n'est pas proposée avant la Profondeur 5, ni tant que l'univers suivant n'est pas prêt", () => {
    const tot = pret(PROFONDEUR_FIN - 1);
    expect(finVisible(tot)).toBe(false);
    expect(rester(tot)).toBe(false);
    expect(tot.stats.finVue).toBe(false);

    const pasPret = pret(PROFONDEUR_FIN);
    pasPret.paradigmes = new Decimal(1);
    expect(finVisible(pasPret)).toBe(true);
    expect(peutRester(pasPret)).toBe(false);
    expect(rester(pasPret)).toBe(false);
  });

  it("rester n'efface rien et laisse la Descente ouverte", () => {
    const etat = pret(PROFONDEUR_FIN);
    etat.materiel.portable = 12;
    etat.calcul = new Decimal(777);
    expect(rester(etat)).toBe(true);
    expect(etat.stats.finVue).toBe(true);
    expect(etat.profondeur).toBe(PROFONDEUR_FIN);
    expect(etat.materiel.portable).toBe(12);
    expect(etat.calcul.toNumber()).toBe(777);

    expect(debloquerJournal(etat).map((entree) => entree.id)).toContain("rester");
    expect(debloquerSucces(etat).map((succes) => succes.id)).toContain("console-ouverte");

    expect(descendre(etat)).toBe(true);
    expect(etat.profondeur).toBe(PROFONDEUR_FIN + 1);
    // Le choix appartient au joueur : il le suit plus bas.
    expect(etat.stats.finVue).toBe(true);
  });

  it("l'épilogue a du texte pour chaque voix qu'il emploie, sans gabarit oublié", () => {
    expect(EPILOGUE.length).toBeGreaterThan(5);
    for (const ligne of EPILOGUE) {
      expect(ligne.texte.replaceAll("{p}", "5")).not.toMatch(/[{}]/);
      expect(ligne.texte.trim()).toBe(ligne.texte);
    }
  });

  it("les succès du récit existent", () => {
    expect(SUCCES.some((succes) => succes.id === "trois-reponses")).toBe(true);
    const etat = enLigne(500);
    choisir(etat, question, "verite");
    choisir(etat, offre, "refuser");
    expect(debloquerSucces(etat).map((s) => s.id)).not.toContain("trois-reponses");
    choisir(etat, interrupteur, "donner");
    expect(debloquerSucces(etat).map((s) => s.id)).toContain("trois-reponses");
  });
});

describe("fragments étoffés", () => {
  it("chaque groupe offre au moins sept choix, tous distincts dès leurs premiers mots", () => {
    for (const moment of MOMENTS) {
      for (const groupe of GABARITS[moment]) {
        expect(groupe.choix.length, moment).toBeGreaterThanOrEqual(7);
        // Le test de non-répétition compare les 25 premiers caractères : deux choix ne doivent pas s'y confondre.
        for (let voix = 0; voix < groupe.voix.length; voix++) {
          const debuts = groupe.choix.map((choix) => choix[voix].replaceAll("{p}", "12").slice(0, 25));
          expect(new Set(debuts).size, `${moment}, voix ${voix}`).toBe(debuts.length);
        }
      }
    }
  });

  it("des arrivées écrites jalonnent la descente jusqu'à la Profondeur 100", () => {
    for (const profondeur of [10, 15, 20, 25, 30, 40, 50, 75, 100]) {
      expect(ECRITS[`${profondeur}:arrivee`], String(profondeur)).toBeDefined();
    }
  });
});

describe("sauvegarde du récit", () => {
  it("un aller-retour garde les réponses et la fin vue", () => {
    const etat = enLigne(100);
    choisir(etat, question, "garder");
    choisir(etat, offre, "refuser");
    etat.stats.finVue = true;
    const { etat: relu } = deserialiser(JSON.parse(JSON.stringify(serialiser(etat, 1_000))));
    expect(relu.choix).toEqual({ "la-question": "garder", "l-offre": "refuser" });
    expect(relu.stats.finVue).toBe(true);
  });

  it("une sauvegarde de la version 10 arrive sans réponse, et les dilemmes se posent", () => {
    const ancienne = { ...serialiser(enLigne(50), 1_000), version: 10 } as Record<string, unknown>;
    delete ancienne.choix;
    const stats = { ...(ancienne.stats as Record<string, unknown>) };
    delete stats.finVue;
    ancienne.stats = stats;
    expect(migrer(ancienne).version).toBe(VERSION);
    const { etat } = deserialiser(ancienne);
    expect(etat.choix).toEqual({});
    expect(etat.stats.finVue).toBe(false);
    expect(dilemmeEnAttente(etat)?.id).toBe(question.id);
  });

  it("ignore une réponse inconnue et refuse une réponse mal formée", () => {
    const base = serialiser(enLigne(50), 1_000);
    expect(deserialiser({ ...base, choix: { "la-question": "inventee", autre: "x" } }).etat.choix).toEqual({});
    expect(() => deserialiser({ ...base, choix: { "la-question": 3 } })).toThrow(SauvegardeInvalide);
    expect(() => deserialiser({ ...base, choix: [] })).toThrow(SauvegardeInvalide);
  });
});
