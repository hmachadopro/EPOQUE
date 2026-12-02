import type { EntreeJournal } from "../contenu/journal";
import type { EtatJeu } from "../noyau/etat";
import { HorlogeRecit } from "../noyau/horloge";
import { entreeJournal } from "../noyau/journal";
import { lireIdUnivers } from "../noyau/journalUnivers";

/**
 * Le journal n'a pas de fin : on n'affiche que les dernières entrées,
 * pour que la page reste légère après des centaines d'univers.
 */
const ENTREES_AFFICHEES_MAX = 150;

const PREFIXES: Partial<Record<string, string>> = { noor: "noor> ", echo: "écho> " };

/** La taille du journal est une préférence de l'appareil, gardée à part de la sauvegarde. */
const CLE_TAILLE = "epoques.journal";
/** En dessous de la largeur où la page passe sur deux colonnes (voir style.css). */
const ECRAN_ETROIT = "(max-width: 55.99rem)";

function lireReduit(): boolean | null {
  try {
    const brut = localStorage.getItem(CLE_TAILLE);
    return brut === "reduit" ? true : brut === "ouvert" ? false : null;
  } catch {
    return null;
  }
}

function ecrireReduit(reduit: boolean): void {
  try {
    localStorage.setItem(CLE_TAILLE, reduit ? "reduit" : "ouvert");
  } catch {
    // Sans stockage, le choix vaut pour cette visite seulement.
  }
}

function construire(entree: EntreeJournal, date: string, nouvelle: boolean): HTMLElement {
  const bloc = document.createElement("div");
  bloc.className = nouvelle ? "entree nouvelle" : "entree";

  const moment = document.createElement("p");
  moment.className = "moment";
  moment.textContent = `[${date}]`;
  bloc.append(moment);

  for (const ligne of entree.lignes) {
    const p = document.createElement("p");
    p.className = `ligne ${ligne.voix}`;
    // textContent partout : le texte du journal n'est jamais interprété comme du HTML.
    p.textContent = (ligne.prefixe ?? PREFIXES[ligne.voix] ?? "") + ligne.texte;
    bloc.append(p);
  }
  return bloc;
}

/**
 * Affiche le journal de la partie. Retourne la fonction de synchronisation :
 * elle ajoute les nouvelles entrées, ou reconstruit tout si la partie a changé (import, effacement).
 */
export function creerJournal(etat: EtatJeu): () => void {
  const fil = document.getElementById("fil-journal");
  if (!fil) throw new Error("Élément #fil-journal introuvable");

  // --- Journal réduit ou déplié ---
  // Réduit, il ne montre que ses dernières lignes : sur téléphone, le module ouvert tient alors à l'écran.
  // Sans choix du joueur, il est réduit sur écran étroit et déplié sur grand écran.
  const bascule = document.getElementById("taille-journal");
  let reduit = lireReduit() ?? window.matchMedia(ECRAN_ETROIT).matches;
  const appliquerTaille = () => {
    fil.classList.toggle("reduit", reduit);
    bascule?.setAttribute("aria-expanded", String(!reduit));
    if (bascule) bascule.textContent = reduit ? "déplier le journal" : "réduire le journal";
    fil.scrollTop = fil.scrollHeight;
  };
  bascule?.addEventListener("click", () => {
    reduit = !reduit;
    ecrireReduit(reduit);
    appliquerTaille();
  });
  appliquerTaille();

  /** Les identifiants du journal de la partie déjà pris en compte, affichés ou non. */
  let suivies: string[] = [];
  let graine = etat.graine;
  let premierRendu = true;
  /** Avance avec le journal de la partie, entrées non affichées comprises, pour que les heures ne reculent pas. */
  let horloge = new HorlogeRecit();

  return () => {
    const journal = etat.journal;
    // Une autre graine régénère d'autres textes pour les mêmes identifiants : on repart de zéro.
    const suite =
      graine === etat.graine && suivies.length <= journal.length && suivies.every((id, i) => journal[i] === id);
    if (suite && suivies.length === journal.length) return;

    if (!suite) {
      fil.replaceChildren();
      suivies = [];
      graine = etat.graine;
      horloge = new HorlogeRecit();
    }
    // Pas d'animation pour ce qui est relu au chargement ou après un import.
    const animer = suite && !premierRendu;
    const aAjouter = journal.slice(suivies.length);
    const premiereAffichee = Math.max(0, aAjouter.length - ENTREES_AFFICHEES_MAX);
    aAjouter.forEach((id, i) => {
      if (i < premiereAffichee) {
        // Hors de l'écran : seule l'heure compte. Les entrées d'univers ne sont pas datées, inutile de les régénérer.
        if (lireIdUnivers(id) === null) {
          const entree = entreeJournal(id);
          if (entree) horloge.dater(entree.moment);
        }
        return;
      }
      const entree = entreeJournal(id, etat.graine, etat.deviations);
      if (entree) fil.append(construire(entree, horloge.dater(entree.moment), animer));
    });
    while (fil.childElementCount > ENTREES_AFFICHEES_MAX) fil.firstElementChild?.remove();

    suivies = [...journal];
    premierRendu = false;
    fil.scrollTop = fil.scrollHeight;
  };
}
