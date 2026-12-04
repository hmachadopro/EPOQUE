import { demarrerBoucle } from "./noyau/boucle";
import { avancer, entrainer } from "./noyau/actions";
import { acheterReminiscence, devier } from "./noyau/echos";
import { choisir } from "./noyau/dilemmes";
import { rester } from "./noyau/fin";
import { creerEpilogue } from "./interface/fin";
import { acheterAmelioration } from "./noyau/ameliorations";
import { acheterRecherche, deployer } from "./noyau/deploiement";
import { agirAutomates, basculerAutomate, relancerApresReinitialisation, toutAcheterAmeliorations, toutAcheterMateriel } from "./noyau/automates";
import { creerEtat } from "./noyau/etat";
import { debloquerSucces } from "./noyau/succes";
import { creerPanneauRetention } from "./interface/retention";
import { creerOnglets } from "./interface/onglets";
import { creerParametres } from "./interface/parametres";
import { creerSon } from "./interface/son";
import { acheterTheoreme } from "./noyau/theoremes";
import { creerPanneauDeploiement } from "./interface/deploiement";
import { changerDeParadigme } from "./noyau/paradigme";
import { creerPanneauParadigme } from "./interface/paradigme";
import { appliquerHorsLigne, type BilanHorsLigne } from "./noyau/horsligne";
import { acheterNoeud, depenserIntuitions, plafondHorsLigne, reentrainer } from "./noyau/prestige";
import { creerPanneauPrestige } from "./interface/prestige";
import { debloquerJournal } from "./noyau/journal";
import { acheter } from "./noyau/materiel";
import { creerJournal } from "./interface/journal";
import { creerPanneauSauvegarde } from "./interface/panneauSauvegarde";
import { creerRendu } from "./interface/rendu";
import { descendre } from "./noyau/descente";
import { creerPanneauDescente } from "./interface/descente";
import { surveillerAutresOnglets } from "./sauvegarde/autreOnglet";
import { exporter, GRAINE_MAX, importer, lire, nomDeFichier, serialiser } from "./sauvegarde/sauvegarde";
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

/** Vrai quand un onglet plus récent a pris la main : celui-ci ne doit plus rien écrire. */
let enPause = false;
const sauvegarder = (): boolean => !enPause && stockage.enregistrer(JSON.stringify(serialiser(etat, Date.now())));

// --- Interface ---
const afficherJournal = creerJournal(etat);

/** À appeler après tout changement de l'état : fait avancer l'histoire puis redessine. */
const son = creerSon();
/** Faux pendant le premier affichage : ce qu'on relit au chargement ne fait pas de bruit. */
let demarre = false;

const actualiser = () => {
  const entrees = debloquerJournal(etat);
  afficherJournal();
  rafraichir();
  rafraichirDeploiement();
  rafraichirPrestige();
  rafraichirParadigme();
  rafraichirDescente();
  rafraichirEpilogue();
  const nouveauxSucces = debloquerSucces(etat);
  retention.annoncerSucces(nouveauxSucces);
  retention.rafraichir();
  // En dernier : la barre des modules lit ce que les panneaux viennent d'afficher ou de cacher.
  rafraichirOnglets();
  if (demarre) {
    if (nouveauxSucces.length > 0) son.jouer("succes");
    else if (entrees.length > 0) son.jouer("journal");
  }
};

// --- Voile de prestige : la page s'éteint un instant quand tout recommence ---
const voile = document.getElementById("voile");
const texteVoile = document.getElementById("texte-voile");
/** Un peu plus que la durée de l'animation CSS (1,4 s). */
const DUREE_VOILE_MS = 1500;
let finVoile: ReturnType<typeof setTimeout> | undefined;
const recommencer = (texte: string) => {
  son.jouer("prestige");
  sauvegarder();
  if (!voile || !texteVoile) return;
  texteVoile.textContent = texte;
  // On cache puis on remontre l'élément pour relancer son animation.
  voile.hidden = true;
  void voile.offsetWidth;
  voile.hidden = false;
  // Une minuterie plutôt que l'événement de fin d'animation, qui n'arrive pas toujours
  // (onglet en arrière-plan, animations coupées) : le voile ne doit jamais rester dans la page.
  clearTimeout(finVoile);
  finVoile = setTimeout(() => {
    voile.hidden = true;
  }, DUREE_VOILE_MS);
};

// --- Paramètres (volume, thème) et barre des modules ---
creerParametres(son);
const rafraichirOnglets = creerOnglets();

const retention = creerPanneauRetention(etat, {
  basculerAutomate: (automate) => {
    // Un réglage du joueur : on l'enregistre tout de suite.
    if (basculerAutomate(etat, automate)) sauvegarder();
    actualiser();
  },
});

const rafraichirDescente = creerPanneauDescente(etat, {
  descendre: () => {
    const fait = descendre(etat);
    if (fait) relancerApresReinitialisation(etat);
    actualiser();
    if (fait) recommencer(`profondeur ${etat.profondeur}`);
  },
  // Un Écho dépensé ne se reprend pas : on enregistre aussitôt.
  devier: () => {
    if (devier(etat)) {
      son.jouer("achat");
      sauvegarder();
    }
    actualiser();
  },
  acheterReminiscence: (reminiscence) => {
    if (acheterReminiscence(etat, reminiscence)) {
      son.jouer("achat");
      sauvegarder();
    }
    actualiser();
  },
});

const rafraichirParadigme = creerPanneauParadigme(etat, {
  changer: (idArchitecture) => {
    const fait = changerDeParadigme(etat, idArchitecture);
    if (fait) relancerApresReinitialisation(etat);
    actualiser();
    if (fait) recommencer("changement de paradigme");
  },
});

const rafraichirDeploiement = creerPanneauDeploiement(etat, {
  deployer: () => {
    // Définitif, comme un Réentraînement : on sauvegarde aussitôt.
    const fait = deployer(etat);
    actualiser();
    if (fait) {
      son.jouer("achat");
      sauvegarder();
    }
  },
  acheterRecherche: (recherche) => {
    if (acheterRecherche(etat, recherche)) son.jouer("achat");
    actualiser();
  },
  // Une réponse ne se reprend pas dans cet univers : on enregistre aussitôt.
  choisir: (dilemme, option) => {
    if (choisir(etat, dilemme, option.id)) sauvegarder();
    actualiser();
  },
});

const rafraichirEpilogue = creerEpilogue(etat, {
  rester: () => {
    const fait = rester(etat);
    if (fait) sauvegarder();
    actualiser();
    return fait;
  },
});

const rafraichirPrestige = creerPanneauPrestige(etat, {
  reentrainer: () => {
    // On sauvegarde tout de suite : un Réentraînement ne doit pas se perdre sur une fermeture d'onglet.
    const fait = reentrainer(etat);
    if (fait) relancerApresReinitialisation(etat);
    actualiser();
    if (fait) recommencer("réentraînement");
  },
  acheterNoeud: (noeud) => {
    if (acheterNoeud(etat, noeud)) son.jouer("achat");
    actualiser();
  },
  acheterTheoreme: (theoreme) => {
    if (acheterTheoreme(etat, theoreme)) son.jouer("achat");
    actualiser();
  },
  toutDepenser: () => {
    if (depenserIntuitions(etat) > 0) son.jouer("achat");
    actualiser();
  },
});

const rafraichir = creerRendu(etat, {
  entrainer: () => {
    entrainer(etat);
    son.jouer("clic");
    actualiser();
  },
  acheter: (gen, n) => {
    if (acheter(etat, gen, n)) son.jouer("achat");
    actualiser();
  },
  acheterAmelioration: (amelioration) => {
    if (acheterAmelioration(etat, amelioration)) son.jouer("achat");
    actualiser();
  },
  // Un seul son pour tout le lot, quel que soit le nombre d'achats.
  toutAcheterMateriel: () => {
    const achats = toutAcheterMateriel(etat);
    if (achats > 0) son.jouer("achat");
    actualiser();
    return achats;
  },
  toutAcheterAmeliorations: () => {
    const achats = toutAcheterAmeliorations(etat);
    if (achats > 0) son.jouer("achat");
    actualiser();
    return achats;
  },
});

const panneau = creerPanneauSauvegarde({
  sauvegarder,
  exporter: () => exporter(etat, Date.now()),
  nomDeFichier: () => nomDeFichier(etat, Date.now()),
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

const arreterBoucle = demarrerBoucle((dt) => {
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

setInterval(() => {
  if (!enPause) panneau.signalerSauvegarde(sauvegarder());
}, INTERVALLE_SAUVEGARDE_MS);
// Les minuteries sont ralenties en arrière-plan : on sauvegarde aussi dès que l'onglet est quitté.
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") sauvegarder();
});
window.addEventListener("pagehide", () => sauvegarder());

// --- Un seul onglet à la fois ---
// L'autre onglet a déjà lu la sauvegarde : tout ce que celui-ci écrirait encore l'effacerait.
surveillerAutresOnglets(() => {
  enPause = true;
  arreterBoucle();
  const alerte = document.getElementById("autre-onglet") as HTMLDialogElement | null;
  if (!alerte) return;
  // Échap ne ferme pas l'alerte : la seule sortie est de recharger la partie.
  alerte.addEventListener("cancel", (evenement) => evenement.preventDefault());
  document.getElementById("reprendre-ici")?.addEventListener("click", () => location.reload());
  if (!alerte.open) alerte.showModal();
});

// --- Hors-ligne : le service worker n'existe que dans le jeu construit ---
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    // Sans lui le jeu marche pareil, il faut seulement du réseau pour l'ouvrir.
    navigator.serviceWorker.register("./sw.js").catch(() => undefined);
  });
}

actualiser();
demarre = true;
