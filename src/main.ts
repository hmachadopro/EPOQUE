import { demarrerBoucle } from "./noyau/boucle";
import { avancer, entrainer } from "./noyau/actions";
import { acheterAmelioration } from "./noyau/ameliorations";
import { acheterRecherche, deployer } from "./noyau/deploiement";
import { agirAutomates, basculerAutomate } from "./noyau/automates";
import { creerEtat } from "./noyau/etat";
import { debloquerSucces } from "./noyau/succes";
import { creerPanneauRetention } from "./interface/retention";
import { acheterTheoreme } from "./noyau/theoremes";
import { creerPanneauDeploiement } from "./interface/deploiement";
import { changerDeParadigme } from "./noyau/paradigme";
import { creerPanneauParadigme } from "./interface/paradigme";
import { appliquerHorsLigne, type BilanHorsLigne } from "./noyau/horsligne";
import { acheterNoeud, plafondHorsLigne, reentrainer } from "./noyau/prestige";
import { creerPanneauPrestige } from "./interface/prestige";
import { debloquerJournal } from "./noyau/journal";
import { acheter } from "./noyau/materiel";
import { creerJournal } from "./interface/journal";
import { creerPanneauSauvegarde } from "./interface/panneauSauvegarde";
import { creerRendu } from "./interface/rendu";
import { descendre } from "./noyau/descente";
import { creerPanneauDescente } from "./interface/descente";
import { exporter, GRAINE_MAX, importer, lire, serialiser } from "./sauvegarde/sauvegarde";
import * as stockage from "./sauvegarde/stockage";

const INTERVALLE_SAUVEGARDE_MS = 30_000;
/** En dessous, on ne dérange pas le joueur avec un bilan d'absence. */
const SEUIL_BILAN_S = 60;

/** Chaque nouvelle partie tire sa graine : c'est elle qui décidera des lois de ses univers. */
const nouvellePartie = () => creerEtat(Math.floor(Math.random() * GRAINE_MAX));

const etat = nouvellePartie();

// --- Chargement ---
let bilan: BilanHorsLigne | null = null;
let sauvegardeIllisible = false;
const texteSauvegarde = stockage.charger();
if (texteSauvegarde !== null) {
  try {
    const { etat: charge, horodatage } = lire(texteSauvegarde);
    Object.assign(etat, charge);
    bilan = appliquerHorsLigne(etat, (Date.now() - horodatage) / 1000);
  } catch {
    // On ne jette pas une sauvegarde qu'on n'a pas su lire : elle part dans une clé de secours.
    stockage.mettreDeCote(texteSauvegarde);
    sauvegardeIllisible = true;
  }
}

const sauvegarder = (): boolean => stockage.enregistrer(JSON.stringify(serialiser(etat, Date.now())));

// --- Interface ---
const afficherJournal = creerJournal(etat);

/** À appeler après tout changement de l'état : fait avancer l'histoire puis redessine. */
const actualiser = () => {
  debloquerJournal(etat);
  afficherJournal();
  rafraichir();
  rafraichirDeploiement();
  rafraichirPrestige();
  rafraichirParadigme();
  rafraichirDescente();
  retention.annoncerSucces(debloquerSucces(etat));
  retention.rafraichir();
};

const retention = creerPanneauRetention(etat, {
  basculerAutomate: (automate) => {
    basculerAutomate(etat, automate);
    actualiser();
  },
});

const rafraichirDescente = creerPanneauDescente(etat, {
  descendre: () => {
    const fait = descendre(etat);
    actualiser();
    if (fait) sauvegarder();
  },
});

const rafraichirParadigme = creerPanneauParadigme(etat, {
  changer: (idArchitecture) => {
    const fait = changerDeParadigme(etat, idArchitecture);
    actualiser();
    if (fait) sauvegarder();
  },
});

const rafraichirDeploiement = creerPanneauDeploiement(etat, {
  deployer: () => {
    // Définitif, comme un Réentraînement : on sauvegarde aussitôt.
    const fait = deployer(etat);
    actualiser();
    if (fait) sauvegarder();
  },
  acheterRecherche: (recherche) => {
    acheterRecherche(etat, recherche);
    actualiser();
  },
});

const rafraichirPrestige = creerPanneauPrestige(etat, {
  reentrainer: () => {
    // On sauvegarde tout de suite : un Réentraînement ne doit pas se perdre sur une fermeture d'onglet.
    const fait = reentrainer(etat);
    actualiser();
    if (fait) sauvegarder();
  },
  acheterNoeud: (noeud) => {
    acheterNoeud(etat, noeud);
    actualiser();
  },
  acheterTheoreme: (theoreme) => {
    acheterTheoreme(etat, theoreme);
    actualiser();
  },
});

const rafraichir = creerRendu(etat, {
  entrainer: () => {
    entrainer(etat);
    actualiser();
  },
  acheter: (gen, n) => {
    acheter(etat, gen, n);
    actualiser();
  },
  acheterAmelioration: (amelioration) => {
    acheterAmelioration(etat, amelioration);
    actualiser();
  },
});

const panneau = creerPanneauSauvegarde({
  sauvegarder,
  exporter: () => exporter(etat, Date.now()),
  importer: (code) => {
    // Pas de gain hors-ligne à l'import : la partie reprend exactement où le code l'a laissée.
    Object.assign(etat, importer(code).etat);
    actualiser();
    panneau.signalerSauvegarde(sauvegarder());
  },
  effacer: () => {
    Object.assign(etat, nouvellePartie());
    stockage.effacer();
    actualiser();
  },
});

if (sauvegardeIllisible) {
  panneau.annoncer("La sauvegarde précédente était illisible. Une copie a été mise de côté, la partie repart de zéro.");
}
if (bilan && bilan.absence >= SEUIL_BILAN_S && bilan.gain.gt(0)) panneau.afficherBilan(bilan);

// --- Boucle et sauvegarde automatique ---
/** Les automates travaillent une fois par seconde de temps réel, pas à chaque rafraîchissement. */
const PERIODE_AUTOMATES_S = 1;
let depuisAutomates = 0;

demarrerBoucle((dt) => {
  // Même plafond que hors-ligne : un ordinateur mis en veille onglet ouvert ne doit pas rapporter plus.
  avancer(etat, Math.min(dt, plafondHorsLigne(etat)));
  depuisAutomates += dt;
  if (depuisAutomates >= PERIODE_AUTOMATES_S) {
    // Un seul passage, même après une longue veille : ils ne rattrapent pas le temps perdu.
    depuisAutomates = 0;
    agirAutomates(etat);
  }
  actualiser();
});

setInterval(() => panneau.signalerSauvegarde(sauvegarder()), INTERVALLE_SAUVEGARDE_MS);
// Les minuteries sont ralenties en arrière-plan : on sauvegarde aussi dès que l'onglet est quitté.
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") sauvegarder();
});
window.addEventListener("pagehide", () => sauvegarder());

actualiser();
