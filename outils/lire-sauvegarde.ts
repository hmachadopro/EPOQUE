/**
 * Lit la sauvegarde d'un testeur et dit où en était sa partie, et ce qui l'a peut-être bloqué.
 * Lancer avec `npm run lire-sauvegarde -- chemin/vers/epoques-profondeur-0-....txt`
 * (le fichier du bouton « Enregistrer dans un fichier », ou un code copié avec « Exporter »).
 *
 * Pour situer le testeur, l'outil rejoue la même partie avec le joueur simulé (outils/partie.ts)
 * et compare : à quel moment ce joueur de référence a-t-il vu les mêmes entrées de journal ?
 */
import { AMELIORATIONS } from "../src/contenu/ameliorations";
import { ARBRE } from "../src/contenu/intuitions";
import { DILEMMES } from "../src/contenu/dilemmes";
import { JOURNAL } from "../src/contenu/journal";
import { RECHERCHES } from "../src/contenu/recherches";
import { SUCCES } from "../src/contenu/succes";
import { AUTOMATES, ameliorationAbordable, automateAllume, meilleurMateriel } from "../src/noyau/automates";
import { generateursEnJeu } from "../src/noyau/catalogue";
import { peutDescendre } from "../src/noyau/descente";
import { deploiementVisible } from "../src/noyau/deploiement";
import { dilemmeEnAttente } from "../src/noyau/dilemmes";
import { creerEtat, type EtatJeu, quantite } from "../src/noyau/etat";
import { entreeJournal } from "../src/noyau/journal";
import { peutChangerDeParadigme } from "../src/noyau/paradigme";
import { peutAcheterNoeud, peutReentrainer } from "../src/noyau/prestige";
import { peutAcheter } from "../src/noyau/materiel";
import { THEOREMES } from "../src/contenu/theoremes";
import { peutAcheterTheoreme, totalNiveauxTheoremes } from "../src/noyau/theoremes";
import { importer, lire } from "../src/sauvegarde/sauvegarde";
import { duree, jouerPartie } from "./partie";

// Pas de @types/node dans le projet : on décrit le peu de Node dont l'outil a besoin.
declare const process: {
  argv: string[];
  exitCode?: number;
  getBuiltinModule(id: "node:fs"): { readFileSync(chemin: string, encodage: "utf8"): string };
};
const { readFileSync } = process.getBuiltinModule("node:fs");

/** Le joueur de référence ne joue pas plus longtemps que ça : au-delà, la comparaison prend des minutes. */
const REFERENCE_MAX_S = 10 * 3600;
const DERNIERES_ENTREES = 8;

const chemin = process.argv[2];
if (!chemin) {
  console.log("Usage : npm run lire-sauvegarde -- chemin/vers/le-fichier.txt");
  process.exitCode = 1;
} else {
  try {
    // Un fichier enregistré sous Windows peut commencer par une marque d'ordre des octets (BOM).
    analyser(readFileSync(chemin, "utf8").replace(/^﻿/, "").trim());
  } catch (erreur) {
    console.log(`Sauvegarde illisible : ${erreur instanceof Error ? erreur.message : String(erreur)}`);
    process.exitCode = 1;
  }
}

function charger(texte: string): { etat: EtatJeu; horodatage: number } {
  // Le fichier et le bouton Exporter donnent du base64 ; le stockage du navigateur garde le JSON en clair.
  return texte.startsWith("{") ? lire(texte) : importer(texte);
}

function oui(condition: boolean): string {
  return condition ? "oui" : "non";
}

function analyser(texte: string): void {
  const { etat, horodatage } = charger(texte);
  const s = etat.stats;
  const minutes = s.tempsDeJeu / 60;

  console.log(`Sauvegarde du ${new Date(horodatage).toLocaleString("fr-FR")}, graine ${etat.graine}`);
  console.log(`Temps de jeu : ${duree(s.tempsDeJeu)} (absences et onglet en arrière-plan compris)`);
  console.log(`Clics : ${s.clics}${minutes >= 1 ? `, soit ${Math.round(s.clics / minutes)} par minute en moyenne` : ""}`);

  console.log("\n── Où en est la partie");
  console.log(`Réentraînements : ${s.reentrainements} sur toute la partie, ${etat.reentrainements} dans cet univers`);
  console.log(`Arbre d'Intuitions : ${etat.arbre.size} / ${ARBRE.length} nœuds, Théorèmes : ${totalNiveauxTheoremes(etat)} niveau(x)`);
  console.log(
    `En ligne : ${oui(etat.deploye)}` +
      (etat.deploye ? `, Confiance ${Math.floor(etat.confiance)}, Recherches ${etat.recherches.size} / ${RECHERCHES.length} dans ce cycle` : ""),
  );
  for (const dilemme of DILEMMES) {
    const option = dilemme.options.find((o) => o.id === etat.choix[dilemme.id]);
    if (option) console.log(`Dilemme « ${dilemme.nom} » : ${option.nom}`);
  }
  console.log(`Changements de paradigme : ${s.changements} sur toute la partie, ${etat.changements} dans cet univers`);
  console.log(`Profondeur : ${etat.profondeur}${s.finVue ? ", a choisi de rester (fin vue)" : ""}`);
  console.log(`Succès : ${etat.succes.size} / ${SUCCES.length}`);
  const automates = AUTOMATES.filter((a) => a.debloque(etat));
  if (automates.length > 0) {
    const etats = automates.map((a) => `${a.nom} ${automateAllume(etat, a) ? "allumé" : "éteint"}`);
    console.log(`Automates débloqués : ${etats.join(", ")}`);
  }

  console.log("\n── Le cycle en cours");
  console.log(`Durée : ${duree(etat.dureeCycle)}`);
  const possedes = generateursEnJeu(etat).filter((g) => quantite(etat, g.id) > 0);
  const plusGros = possedes.at(-1);
  console.log(`Matériel le plus avancé : ${plusGros ? `${plusGros.nom} (${quantite(etat, plusGros.id)})` : "aucun"}`);
  console.log(`Améliorations : ${etat.ameliorations.size} / ${AMELIORATIONS.length}`);

  console.log("\n── Ce que le testeur aurait pu faire au moment de la sauvegarde");
  const indices: string[] = [];
  if (peutReentrainer(etat) && s.reentrainements === 0) indices.push("Réentraîner : jamais fait, alors que c'était possible.");
  if (ARBRE.some((noeud) => peutAcheterNoeud(etat, noeud))) indices.push("Acheter un nœud de l'arbre : des Intuitions dorment.");
  if (totalNiveauxTheoremes(etat) === 0 && THEOREMES.some((theoreme) => peutAcheterTheoreme(etat, theoreme))) {
    indices.push("Acheter un Théorème : abordable, et aucun dans cet univers.");
  }
  if (deploiementVisible(etat) && !etat.deploye) indices.push("Mettre GRAINE en ligne : proposé, pas fait.");
  if (dilemmeEnAttente(etat)) indices.push("Répondre au dilemme en attente.");
  if (peutChangerDeParadigme(etat)) indices.push("Changer de paradigme.");
  if (peutDescendre(etat)) indices.push("Descendre.");
  for (const automate of automates) {
    if (!automateAllume(etat, automate)) indices.push(`Allumer l'automate « ${automate.nom} » : il est éteint.`);
  }
  // Comme l'Acheteuse : on ne reproche que de ne pas avoir pris le meilleur achat quand il était payable.
  const meilleur = meilleurMateriel(etat);
  if (meilleur && peutAcheter(etat, meilleur)) indices.push(`Acheter du matériel : « ${meilleur.nom} », le plus rentable, était payable.`);
  if (ameliorationAbordable(etat)) indices.push("Acheter une amélioration abordable.");
  console.log(indices.length > 0 ? indices.map((i) => `- ${i}`).join("\n") : "Rien : il n'y avait plus qu'à attendre.");

  comparer(etat);
}

/** Rejoue la partie avec le joueur simulé et la même graine, puis situe les dernières entrées du testeur. */
function comparer(etat: EtatJeu): void {
  const principales = JOURNAL.filter((entree) => etat.journal.includes(entree.id)).length;
  console.log(`\n── Journal : ${etat.journal.length} entrées, dont ${principales} / ${JOURNAL.length} de l'histoire principale`);

  const vues = new Map<string, number>();
  const aTrouver = new Set(etat.journal);
  const reference = creerEtat(etat.graine);
  // Les univers déviés par le testeur ont d'autres lois : la référence joue les mêmes.
  reference.deviations = { ...etat.deviations };
  if (etat.profondeur > 0) console.log("(Rejeu de la partie de référence : cela peut prendre une minute.)");
  // Certaines entrées ne viendront jamais pour le joueur simulé (il donne toujours la première réponse
  // aux dilemmes) : on s'arrête quand il a dépassé la Profondeur du testeur, ou au bout de REFERENCE_MAX_S.
  const fin = jouerPartie(reference, {
    dureeMax: REFERENCE_MAX_S,
    avecReminiscences: Object.keys(etat.reminiscences).length > 0,
    arreter: (ref) => aTrouver.size === 0 || ref.profondeur > etat.profondeur,
    noter: (t, ligne) => {
      if (!ligne.startsWith("journal")) return;
      const id = ligne.slice(11);
      if (!vues.has(id)) vues.set(id, t);
      aTrouver.delete(id);
    },
  });

  const coupe = fin.t >= REFERENCE_MAX_S;
  console.log("Dernières entrées apparues chez le testeur, et quand le joueur simulé les voit :");
  for (const id of etat.journal.slice(-DERNIERES_ENTREES)) {
    const t = vues.get(id);
    const premiere = entreeJournal(id, etat.graine, etat.deviations)?.lignes[0]?.texte ?? "";
    const extrait = premiere.length > 60 ? `${premiere.slice(0, 59)}…` : premiere;
    console.log(`  ${t === undefined ? (coupe ? `(après ${REFERENCE_MAX_S / 3600} h)` : "(jamais)").padStart(16) : duree(t).padStart(16)}  ${id}  « ${extrait} »`);
  }

  const derniere = [...etat.journal].reverse().find((id) => vues.has(id));
  if (derniere === undefined) return;
  const t = vues.get(derniere) ?? 0;
  const rapport = t > 0 ? etat.stats.tempsDeJeu / t : 0;
  console.log(
    `\nLe joueur simulé atteint « ${derniere} » à ${duree(t)}. Le testeur avait ${duree(etat.stats.tempsDeJeu)} de jeu à la sauvegarde` +
      (rapport >= 1
        ? ` : il a été au plus ${rapport.toFixed(1).replace(".", ",")} fois plus lent.`
        : " : il a été plus rapide que le joueur simulé."),
  );
  if (coupe) console.log(`(Le joueur simulé s'est arrêté à ${REFERENCE_MAX_S / 3600} h de jeu.)`);
  if (Object.keys(etat.deviations).length > 0) console.log("(Le testeur a dévié des univers : la référence joue les mêmes lois.)");
  console.log("(Le joueur simulé clique 3 fois par seconde pendant 10 minutes par cycle et achète au mieux : c'est un rythme plancher.)");
}
