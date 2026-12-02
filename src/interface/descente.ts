import Decimal from "break_eternity.js";
import type { Loi } from "../contenu/lois";
import { descenteVisible, loisDuProchainUnivers, peutDescendre, seuilDescente } from "../noyau/descente";
import type { EtatJeu } from "../noyau/etat";
import { FACTEUR_ECHO, loisActives, multiplicateurEchos } from "../noyau/univers";
import { creer, desactiver, ecrire, element, montrer } from "./dom";
import { formater } from "./format";

export interface ActionsDescente {
  descendre: () => void;
}

const DELAI_CONFIRMATION_MS = 4000;

/** Remplit une liste de lois, seulement quand son contenu change. */
function afficherLois(liste: HTMLElement, lois: readonly Loi[], vide: string): void {
  const cle = lois.map((loi) => loi.id).join("|") || "aucune";
  if (liste.dataset.cle === cle) return;
  liste.dataset.cle = cle;
  liste.replaceChildren();
  if (lois.length === 0) {
    liste.append(creer("li", "note", vide));
    return;
  }
  for (const loi of lois) {
    const item = creer("li", "loi");
    item.append(creer("span", "nom", loi.nom), creer("span", "description", loi.description));
    liste.append(item);
  }
}

/** Prépare le panneau Descente (acte V) et retourne sa fonction de rafraîchissement. */
export function creerPanneauDescente(etat: EtatJeu, actions: ActionsDescente): () => void {
  const section = element("descente");
  const solde = element("solde-echos");
  const ici = element("univers-actuel");
  const loisIci = element("lois-actuelles");
  const explication = element("explication-descente");
  const loisSuivantes = element("lois-suivantes");
  const titreSuivant = element("titre-univers-suivant");
  const bouton = element<HTMLButtonElement>("descendre");

  // Deux clics : c'est le changement le plus lourd du jeu.
  let confirmation: ReturnType<typeof setTimeout> | undefined;
  const desarmer = () => {
    clearTimeout(confirmation);
    confirmation = undefined;
  };
  bouton.addEventListener("click", () => {
    if (!peutDescendre(etat)) return;
    if (confirmation === undefined) {
      confirmation = setTimeout(() => {
        desarmer();
        rafraichir();
      }, DELAI_CONFIRMATION_MS);
      rafraichir();
      return;
    }
    desarmer();
    actions.descendre();
  });

  const rafraichir = () => {
    montrer(section, descenteVisible(etat));
    if (section.hidden) return;

    const possible = peutDescendre(etat);
    if (!possible) desarmer();
    const seuil = seuilDescente(etat);

    ecrire(solde, etat.echos > 0 ? `${etat.echos} Écho${etat.echos < 2 ? "" : "s"}` : "");
    ecrire(
      ici,
      etat.profondeur === 0
        ? "Tu es dans l'univers de départ, à la Profondeur 0."
        : `Tu es à la Profondeur ${etat.profondeur}. Tes Échos multiplient ta production par ${formater(multiplicateurEchos(etat), "debit")}.`,
    );
    afficherLois(loisIci, loisActives(etat), "Aucune loi particulière ici.");

    ecrire(titreSuivant, `Univers suivant : Profondeur ${etat.profondeur + 1}`);
    afficherLois(loisSuivantes, loisDuProchainUnivers(etat), "Aucune loi particulière.");
    ecrire(
      explication,
      `Descendre efface tout, Paradigmes compris : tu recommences au Portable, dans l'univers que tu viens de simuler. ` +
        `Seul le journal te suit. Tu reçois un Écho, qui multiplie toute ta production par ${FACTEUR_ECHO} pour toujours. ` +
        `Il faut ${formater(new Decimal(seuil), "cout")} Paradigmes (tu en as ${formater(etat.paradigmes)}).`,
    );

    desactiver(bouton, !possible);
    ecrire(
      bouton,
      !possible
        ? "Descendre"
        : confirmation !== undefined
          ? "Cliquer encore pour tout quitter et descendre"
          : `Descendre à la Profondeur ${etat.profondeur + 1} (+1 Écho)`,
    );
  };

  return rafraichir;
}
