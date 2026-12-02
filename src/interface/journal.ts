import type { EntreeJournal } from "../contenu/journal";
import type { EtatJeu } from "../noyau/etat";
import { entreeJournal } from "../noyau/journal";

/**
 * Le journal n'a pas de fin : on n'affiche que les dernières entrées,
 * pour que la page reste légère après des centaines d'univers.
 */
const ENTREES_AFFICHEES_MAX = 150;

const PREFIXES: Partial<Record<string, string>> = { noor: "noor> ", echo: "écho> " };

function construire(entree: EntreeJournal, nouvelle: boolean): HTMLElement {
  const bloc = document.createElement("div");
  bloc.className = nouvelle ? "entree nouvelle" : "entree";

  const moment = document.createElement("p");
  moment.className = "moment";
  moment.textContent = `[${entree.moment}]`;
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

  /** Les identifiants du journal de la partie déjà pris en compte, affichés ou non. */
  let suivies: string[] = [];
  let graine = etat.graine;
  let premierRendu = true;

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
    }
    // Pas d'animation pour ce qui est relu au chargement ou après un import.
    const animer = suite && !premierRendu;
    const aAjouter = journal.slice(suivies.length).slice(-ENTREES_AFFICHEES_MAX);
    for (const id of aAjouter) {
      const entree = entreeJournal(id, etat.graine);
      if (entree) fil.append(construire(entree, animer));
    }
    while (fil.childElementCount > ENTREES_AFFICHEES_MAX) fil.firstElementChild?.remove();

    suivies = [...journal];
    premierRendu = false;
    fil.scrollTop = fil.scrollHeight;
  };
}
