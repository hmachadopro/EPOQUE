import type { EntreeJournal } from "../contenu/journal";
import type { EtatJeu } from "../noyau/etat";
import { entreeJournal } from "../noyau/journal";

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
    const prefixe = ligne.voix === "noor" ? "noor> " : ligne.voix === "echo" ? "écho> " : "";
    p.textContent = prefixe + ligne.texte;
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

  let affichees: string[] = [];
  let premierRendu = true;

  return () => {
    const journal = etat.journal;
    const suite = affichees.length <= journal.length && affichees.every((id, i) => journal[i] === id);
    if (suite && affichees.length === journal.length) return;

    if (!suite) {
      fil.replaceChildren();
      affichees = [];
    }
    // Pas d'animation pour ce qui est relu au chargement ou après un import.
    const animer = suite && !premierRendu;
    for (const id of journal.slice(affichees.length)) {
      const entree = entreeJournal(id);
      if (entree) fil.append(construire(entree, animer));
    }
    affichees = [...journal];
    premierRendu = false;
    fil.scrollTop = fil.scrollHeight;
  };
}
