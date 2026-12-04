import Decimal from "break_eternity.js";
import type { Loi } from "../contenu/lois";
import { type Reminiscence, REMINISCENCES } from "../contenu/reminiscences";
import { descenteVisible, echosAGagner, loisDuProchainUnivers, peutDescendre, seuilDescente } from "../noyau/descente";
import {
  COUT_DEVIATION,
  coutReminiscence,
  echosDisponibles,
  facteurProfondeur,
  niveauReminiscence,
  peutAcheterReminiscence,
  peutDevier,
  reminiscenceComplete,
} from "../noyau/echos";
import type { EtatJeu } from "../noyau/etat";
import { gardes, sortDe } from "../noyau/resets";
import { loisActives, multiplicateurProfondeur } from "../noyau/univers";
import { creer, desactiver, ecrire, element, enumerer, facteur, montrer } from "./dom";
import { formater } from "./format";

export interface ActionsDescente {
  descendre: () => void;
  /** Tire d'autres lois pour le prochain univers, contre un Écho. */
  devier: () => void;
  acheterReminiscence: (reminiscence: Reminiscence) => void;
}

const echos = (n: number): string => `${n} Écho${n < 2 ? "" : "s"}`;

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
  const boutonDevier = element<HTMLButtonElement>("devier");
  const zoneReminiscences = element("zone-reminiscences");
  const disponibles = element("echos-disponibles");

  // Une déviation dépense un Écho pour de bon : deux clics, comme la Descente.
  let confirmationDeviation: ReturnType<typeof setTimeout> | undefined;
  const desarmerDeviation = () => {
    clearTimeout(confirmationDeviation);
    confirmationDeviation = undefined;
  };
  boutonDevier.addEventListener("click", () => {
    if (!peutDevier(etat)) return;
    if (confirmationDeviation === undefined) {
      confirmationDeviation = setTimeout(() => {
        desarmerDeviation();
        rafraichir();
      }, DELAI_CONFIRMATION_MS);
      rafraichir();
      return;
    }
    desarmerDeviation();
    actions.devier();
  });

  const lignesReminiscences = REMINISCENCES.map((reminiscence) => {
    const item = creer("li", "ligne-reminiscence");
    const carte = creer("button", "carte");
    carte.type = "button";
    carte.addEventListener("click", () => actions.acheterReminiscence(reminiscence));
    const entete = creer("span", "entete");
    const cout = creer("span", "cout");
    entete.append(creer("span", "nom", reminiscence.nom), cout);
    const niveau = creer("span", "effet");
    carte.append(entete, niveau, creer("span", "description", reminiscence.description));
    item.append(carte);
    element("liste-reminiscences").append(item);
    return { reminiscence, carte, cout, niveau };
  });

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

    // Un seul compteur d'Échos, celui des Échos à dépenser, dans la zone des Réminiscences.
    ecrire(solde, etat.profondeur > 0 ? `Profondeur ${etat.profondeur}` : "");
    ecrire(
      ici,
      etat.profondeur === 0
        ? "Tu es dans l'univers de départ, à la Profondeur 0."
        : `Tu es à la Profondeur ${etat.profondeur}. Elle multiplie ta production par ${formater(multiplicateurProfondeur(etat), "debit")}.`,
    );
    afficherLois(loisIci, loisActives(etat), "Aucune loi particulière ici.");

    ecrire(titreSuivant, `Univers suivant : Profondeur ${etat.profondeur + 1}`);
    afficherLois(loisSuivantes, loisDuProchainUnivers(etat), "Aucune loi particulière.");
    ecrire(
      explication,
      // « Gardé » vient de la table vérifiée par resets.test.ts ; la mise en ligne survit avec Héritage.
      `Perdu : tout cet univers, Paradigmes${sortDe("descente", "deploye", etat) === "efface" ? ", Confiance et mise en ligne" : " et Confiance"} compris. ` +
        `Tu recommences au Portable, dans l'univers que tu viens de simuler. ` +
        `Gardé : ${enumerer(gardes("descente", etat))}. ` +
        `Gagné : une Profondeur de plus, qui multiplie toute ta production par ${facteur.format(facteurProfondeur(etat))} pour toujours, ` +
        `et des Échos à dépenser en Réminiscences : un, plus un chaque fois que tes Paradigmes doublent au-delà du seuil (4 au plus). ` +
        `Il faut ${formater(new Decimal(seuil), "cout")} Paradigmes (tu en as ${formater(etat.paradigmes)}).`,
    );

    // Dévier : seulement quand on a de quoi payer, pour ne pas montrer un bouton mort avant la première Descente.
    const deviable = peutDevier(etat);
    if (!deviable) desarmerDeviation();
    montrer(boutonDevier, etat.echos > 0);
    desactiver(boutonDevier, !deviable);
    ecrire(
      boutonDevier,
      confirmationDeviation !== undefined
        ? `Cliquer encore pour dépenser ${echos(COUT_DEVIATION)}`
        : `Tirer d'autres lois (${echos(COUT_DEVIATION)})`,
    );

    montrer(zoneReminiscences, etat.echos > 0);
    if (etat.echos > 0) {
      const libres = echosDisponibles(etat);
      ecrire(disponibles, `${echos(libres)} à dépenser`);
      for (const ligne of lignesReminiscences) {
        const niveau = niveauReminiscence(etat, ligne.reminiscence);
        const complete = reminiscenceComplete(etat, ligne.reminiscence);
        ligne.carte.classList.toggle("acquis", complete);
        desactiver(ligne.carte, !complete && !peutAcheterReminiscence(etat, ligne.reminiscence));
        ecrire(ligne.cout, complete ? "Acquise" : echos(coutReminiscence(ligne.reminiscence, niveau)));
        ecrire(
          ligne.niveau,
          ligne.reminiscence.niveauMax === 1 ? "" : `Niveau ${niveau}${niveau > 0 ? "" : " (pas encore acquise)"}`,
        );
      }
    }

    desactiver(bouton, !possible);
    ecrire(
      bouton,
      !possible
        ? "Descendre"
        : confirmation !== undefined
          ? "Cliquer encore pour tout quitter et descendre"
          : `Descendre à la Profondeur ${etat.profondeur + 1} (+${echos(echosAGagner(etat))})`,
    );
  };

  return rafraichir;
}
