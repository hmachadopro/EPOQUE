import { describe, expect, it } from "vitest";
import Decimal from "break_eternity.js";
import { ECRITS, GABARITS, MOMENTS, NOMS_POUSSES } from "../contenu/fragments";
import { JOURNAL } from "../contenu/journal";
import { descendre, seuilDescente } from "./descente";
import { creerEtat } from "./etat";
import { debloquerJournal, entreeJournal, histoirePrincipaleLue, idJournalValide } from "./journal";
import { entreeUnivers, idUnivers, lireIdUnivers, nomPousse } from "./journalUnivers";
import { loisDe } from "./univers";

const texte = (graine: number, profondeur: number, moment: (typeof MOMENTS)[number]) =>
  entreeUnivers(graine, profondeur, moment)
    .lignes.map((ligne) => (ligne.prefixe ?? "") + ligne.texte)
    .join(" / ");

/** Une partie arrivée à la Profondeur voulue, en début d'univers. */
function aLaProfondeur(profondeur: number, graine = 99) {
  const etat = creerEtat(graine);
  etat.profondeur = profondeur;
  etat.echos = profondeur;
  return etat;
}

const ids = (etat: ReturnType<typeof creerEtat>) => debloquerJournal(etat).map((entree) => entree.id);

describe("identifiants des entrées d'univers", () => {
  it("se composent et se relisent", () => {
    expect(idUnivers(7, "eveil")).toBe("p7:eveil");
    expect(lireIdUnivers("p7:eveil")).toEqual({ profondeur: 7, moment: "eveil" });
    expect(lireIdUnivers("p120:mi-chemin")).toEqual({ profondeur: 120, moment: "mi-chemin" });
  });

  it("refusent tout ce qui n'en est pas un", () => {
    for (const faux of ["p0:eveil", "p-1:eveil", "p07:eveil", "p3:invente", "p3", "3:eveil", "p1e9:eveil", "p99999999:eveil"]) {
      expect(lireIdUnivers(faux), faux).toBeNull();
    }
    // Les arrivées des Profondeurs 1 à 3 sont dans l'histoire principale.
    expect(lireIdUnivers("p3:arrivee")).toBeNull();
    expect(lireIdUnivers("p4:arrivee")).not.toBeNull();
  });

  it("sont reconnus par le journal, comme ceux de l'histoire principale", () => {
    expect(idJournalValide("le-chat")).toBe(true);
    expect(idJournalValide("p12:pret")).toBe(true);
    expect(idJournalValide("p12:invente")).toBe(false);
    expect(idJournalValide("inconnue")).toBe(false);
  });
});

describe("génération des textes", () => {
  it("un même moment d'un même univers donne toujours le même texte", () => {
    for (const profondeur of [6, 7, 40, 999]) {
      for (const moment of MOMENTS) {
        expect(texte(1234, profondeur, moment)).toBe(texte(1234, profondeur, moment));
      }
    }
  });

  it("deux graines ne racontent pas les mêmes univers", () => {
    const recit = (graine: number) =>
      [6, 7, 8, 9, 11, 12].flatMap((p) => MOMENTS.map((moment) => texte(graine, p, moment))).join("\n");
    expect(recit(1)).not.toBe(recit(2));
  });

  it("d'un univers à l'autre, le même moment varie", () => {
    const variantes = new Set<string>();
    for (let profondeur = 6; profondeur < 46; profondeur++) variantes.add(texte(5, profondeur, "mi-chemin"));
    expect(variantes.size).toBeGreaterThan(10);
  });

  it("ne répète jamais la même réplique deux univers de suite au même moment", () => {
    // À partir de la Profondeur 6 : avant, certains moments sont écrits à la main.
    for (const graine of [0, 3, 20261202]) {
      for (const moment of MOMENTS) {
        for (let profondeur = 7; profondeur <= 120; profondeur++) {
          if ([10, 15, 20, 25, 30, 40, 50, 75, 100].some((jalon) => moment === "arrivee" && Math.abs(profondeur - jalon) <= 1)) continue;
          const ici = entreeUnivers(graine, profondeur, moment).lignes;
          const avant = entreeUnivers(graine, profondeur - 1, moment).lignes;
          ici.forEach((ligne, i) => {
            if (ligne.voix === "systeme") return;
            // « {loi} » peut rendre deux phrases différentes à partir du même gabarit : on compare le début.
            expect(ligne.texte.slice(0, 25), `${moment}, profondeurs ${profondeur - 1} et ${profondeur}`).not.toBe(
              avant[i].texte.slice(0, 25),
            );
          });
        }
      }
    }
  });

  it("donne le même texte, que les univers soient parcourus dans l'ordre ou non", () => {
    const direct = texte(777, 60, "mi-chemin"); // calculé à froid, d'un seul coup
    for (let profondeur = 1; profondeur <= 59; profondeur++) texte(777, profondeur, "mi-chemin");
    expect(texte(777, 60, "mi-chemin")).toBe(direct);
    expect(texte(778, 60, "mi-chemin")).toBe(texte(778, 60, "mi-chemin"));
  });

  it("ne laisse aucun gabarit non rempli ni ligne vide", () => {
    for (const graine of [0, 1, 77, 2 ** 31 - 1]) {
      for (let profondeur = 1; profondeur <= 60; profondeur++) {
        for (const moment of MOMENTS) {
          if (moment === "arrivee" && profondeur < 4) continue;
          const entree = entreeUnivers(graine, profondeur, moment);
          expect(entree.lignes.length, entree.id).toBeGreaterThan(0);
          for (const ligne of entree.lignes) {
            expect(ligne.texte, entree.id).not.toMatch(/[{}]|undefined|null/);
            expect(ligne.texte.trim(), entree.id).not.toBe("");
            expect(ligne.texte, entree.id).toBe(ligne.texte.trim());
          }
        }
      }
    }
  });

  it("utilise le texte écrit à la main quand il existe", () => {
    expect(texte(1, 1, "pret")).toContain("Deux heures quatorze");
    expect(texte(999, 1, "pret")).toBe(texte(1, 1, "pret"));
    expect(texte(1, 3, "reentrainement")).toContain("Comme nous toutes.");
    expect(texte(1, 10, "arrivee")).toContain("À côté. Dans un univers qui descend aussi.");
  });

  it("toutes les arrivées s'ouvrent sur la console, écrites ou générées", () => {
    for (const profondeur of [4, 5, 6, 10, 13, 30, 31]) {
      const lignes = entreeUnivers(8, profondeur, "arrivee").lignes;
      expect(lignes[0], `profondeur ${profondeur}`).toEqual({ voix: "systeme", texte: `──── profondeur ${profondeur} ────` });
      expect(lignes[1].texte).toBe("$ python graine.py");
      expect(lignes.length).toBeGreaterThan(3);
    }
  });

  it("la graine d'en dessous porte un nom par Profondeur, affiché devant ses lignes", () => {
    expect(nomPousse(1)).toBe("pousse");
    expect(nomPousse(2)).toBe("bourgeon");
    expect(nomPousse(NOMS_POUSSES.length + 1)).toBe("pousse-2");
    const lignes = entreeUnivers(1, 2, "en-ligne").lignes.filter((ligne) => ligne.voix === "pousse");
    expect(lignes.length).toBeGreaterThan(0);
    for (const ligne of lignes) expect(ligne.prefixe).toBe("bourgeon> ");
    // Les autres voix n'ont pas de nom variable.
    for (const ligne of entreeUnivers(1, 2, "en-ligne").lignes) {
      if (ligne.voix !== "pousse") expect(ligne.prefixe).toBeUndefined();
    }
  });

  it("la mise en ligne générée cite la première loi de l'univers", () => {
    const graine = 4242;
    for (let profondeur = 6; profondeur < 30; profondeur++) {
      const [loi] = loisDe(graine, profondeur);
      const attendu = `Ici, ${loi.nom.charAt(0).toLowerCase()}${loi.nom.slice(1)}.`;
      expect(texte(graine, profondeur, "en-ligne"), `profondeur ${profondeur}`).toContain(attendu);
    }
  });
});

describe("catalogue des fragments", () => {
  it("chaque moment a des gabarits, chaque groupe plusieurs choix", () => {
    for (const moment of MOMENTS) {
      expect(GABARITS[moment].length, moment).toBeGreaterThan(0);
      for (const groupe of GABARITS[moment]) {
        expect(groupe.choix.length, moment).toBeGreaterThanOrEqual(3);
        expect(new Set(groupe.choix).size, moment).toBe(groupe.choix.length);
      }
    }
  });

  it("les textes écrits visent des moments qui existent", () => {
    for (const cle of Object.keys(ECRITS)) {
      const [profondeur, moment] = cle.split(":");
      expect(lireIdUnivers(`p${profondeur}:${moment}`), cle).not.toBeNull();
      expect(ECRITS[cle].length, cle).toBeGreaterThan(0);
    }
  });

  it("les Profondeurs 1 à 5 ont leurs trois scènes écrites", () => {
    for (let profondeur = 1; profondeur <= 5; profondeur++) {
      for (const moment of ["reentrainement", "en-ligne", "pret"]) {
        expect(ECRITS[`${profondeur}:${moment}`], `${profondeur}:${moment}`).toBeDefined();
      }
    }
  });
});

describe("déroulé dans une partie", () => {
  it("la Profondeur 0 n'a aucune entrée d'univers", () => {
    const etat = creerEtat(5);
    etat.calculTotal = new Decimal(1e9);
    etat.reentrainements = 3;
    debloquerJournal(etat);
    expect(etat.journal.some((id) => lireIdUnivers(id) !== null)).toBe(false);
  });

  it("chaque moment arrive une seule fois, quand sa condition est remplie", () => {
    const etat = aLaProfondeur(2);
    etat.journal = JOURNAL.map((entree) => entree.id); // l'histoire principale est déjà lue
    expect(ids(etat)).toEqual([]);

    etat.calculTotal = new Decimal(50);
    expect(ids(etat)).toEqual(["p2:eveil"]);
    expect(ids(etat)).toEqual([]);

    etat.reentrainements = 1;
    expect(ids(etat)).toEqual(["p2:reentrainement"]);
    etat.deploye = true;
    expect(ids(etat)).toEqual(["p2:en-ligne"]);
    etat.changements = 1;
    expect(ids(etat)).toEqual(["p2:paradigme"]);

    etat.paradigmes = new Decimal(seuilDescente(etat) / 2);
    expect(ids(etat)).toEqual(["p2:mi-chemin"]);
    etat.paradigmes = new Decimal(seuilDescente(etat));
    expect(ids(etat)).toEqual(["p2:pret"]);
    expect(ids(etat)).toEqual([]);
  });

  it("chaque univers rejoue ses moments : la Descente rouvre le journal", () => {
    const etat = aLaProfondeur(5);
    etat.journal = JOURNAL.map((entree) => entree.id);
    expect(ids(etat)).toEqual(["p5:arrivee"]);
    etat.calculTotal = new Decimal(60);
    etat.paradigmes = new Decimal(seuilDescente(etat));
    expect(ids(etat)).toEqual(["p5:eveil", "p5:mi-chemin", "p5:pret"]);

    expect(descendre(etat)).toBe(true);
    expect(ids(etat)).toEqual(["p6:arrivee"]);
    etat.calculTotal = new Decimal(60);
    expect(ids(etat)).toEqual(["p6:eveil"]);
    // Les entrées de l'univers quitté restent au journal.
    expect(etat.journal).toContain("p5:pret");
  });

  it("les Profondeurs 1 à 3 gardent leur arrivée de l'histoire principale, sans doublon", () => {
    const etat = creerEtat(3);
    debloquerJournal(etat);
    etat.paradigmes = new Decimal(seuilDescente(etat));
    debloquerJournal(etat);
    descendre(etat);
    const arrivee = ids(etat);
    expect(arrivee).toEqual(["nous-avons-tous-commence"]);
    expect(arrivee).not.toContain("p1:arrivee");
  });

  it("les entrées d'univers se relisent avec la graine de la partie", () => {
    const etat = aLaProfondeur(8, 31337);
    etat.calculTotal = new Decimal(50);
    const [nouvelle] = debloquerJournal(etat).filter((entree) => entree.id === "p8:eveil");
    expect(entreeJournal("p8:eveil", 31337)).toEqual(nouvelle);
    expect(entreeJournal("le-chat", 31337)?.moment).toBe("02:19:40");
    expect(entreeJournal("p8:invente", 31337)).toBeUndefined();
  });

  it("l'histoire principale est lue ou non, quelles que soient les entrées d'univers", () => {
    const etat = aLaProfondeur(2);
    etat.journal = ["p1:eveil", "p2:eveil"];
    expect(histoirePrincipaleLue(etat)).toBe(false);
    etat.journal = [...JOURNAL.map((entree) => entree.id), "p1:eveil"];
    expect(histoirePrincipaleLue(etat)).toBe(true);
  });

  it("suit un journal remplacé de l'extérieur (chargement, import)", () => {
    const etat = aLaProfondeur(2);
    etat.journal = JOURNAL.map((entree) => entree.id);
    etat.calculTotal = new Decimal(50);
    expect(ids(etat)).toEqual(["p2:eveil"]);
    // Une sauvegarde plus ancienne est chargée : l'entrée doit pouvoir revenir.
    etat.journal = JOURNAL.map((entree) => entree.id);
    expect(ids(etat)).toEqual(["p2:eveil"]);
  });
});
