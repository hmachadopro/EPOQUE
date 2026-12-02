import type { BilanHorsLigne } from "../noyau/horsligne";
import { formater, formaterDuree } from "./format";

export interface ActionsSauvegarde {
  /** Retourne `false` si le navigateur refuse l'écriture. */
  sauvegarder: () => boolean;
  exporter: () => string;
  /** Lève une erreur avec un message lisible si le code est invalide. */
  importer: (code: string) => void;
  effacer: () => void;
}

export interface PanneauSauvegarde {
  /** Met à jour la ligne d'état après une tentative de sauvegarde. */
  signalerSauvegarde: (reussie: boolean) => void;
  afficherBilan: (bilan: BilanHorsLigne) => void;
  annoncer: (texte: string) => void;
}

const DELAI_CONFIRMATION_MS = 4000;

function element<T extends HTMLElement = HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Élément #${id} introuvable`);
  return el as T;
}

export function creerPanneauSauvegarde(actions: ActionsSauvegarde): PanneauSauvegarde {
  const etat = element("etat-sauvegarde");
  const message = element("message-sauvegarde");
  const code = element<HTMLTextAreaElement>("code-sauvegarde");
  const boutonEffacer = element<HTMLButtonElement>("effacer");
  const bilan = element("bilan-hors-ligne");
  const texteBilan = element("texte-bilan");

  const annoncer = (texte: string) => {
    message.textContent = texte;
  };

  const signalerSauvegarde = (reussie: boolean) => {
    etat.textContent = reussie
      ? `Sauvegardé à ${new Date().toLocaleTimeString("fr-FR")}`
      : "Sauvegarde impossible : le navigateur bloque le stockage. Utilise l'export.";
  };

  element("sauvegarder").addEventListener("click", () => {
    signalerSauvegarde(actions.sauvegarder());
    annoncer("");
  });

  element("exporter").addEventListener("click", () => {
    code.value = actions.exporter();
    code.select();
    // Le presse-papiers peut être refusé par le navigateur : le code reste sélectionné dans la zone.
    const copie = navigator.clipboard?.writeText(code.value);
    if (copie) {
      copie.then(
        () => annoncer("Code copié dans le presse-papiers."),
        () => annoncer("Code prêt : copie-le depuis la zone ci-dessous."),
      );
    } else {
      annoncer("Code prêt : copie-le depuis la zone ci-dessous.");
    }
  });

  element("importer").addEventListener("click", () => {
    try {
      actions.importer(code.value);
      code.value = "";
      annoncer("Sauvegarde importée.");
    } catch (erreur) {
      annoncer(erreur instanceof Error ? erreur.message : "Import impossible.");
    }
  });

  // Effacement en deux clics plutôt qu'une boîte de dialogue : pas de suppression par accident.
  let confirmation: ReturnType<typeof setTimeout> | undefined;
  const desarmer = () => {
    clearTimeout(confirmation);
    confirmation = undefined;
    boutonEffacer.textContent = "Effacer la partie";
  };
  boutonEffacer.addEventListener("click", () => {
    if (confirmation === undefined) {
      boutonEffacer.textContent = "Cliquer encore pour tout effacer";
      confirmation = setTimeout(desarmer, DELAI_CONFIRMATION_MS);
      return;
    }
    desarmer();
    actions.effacer();
    annoncer("Partie effacée.");
  });

  element("fermer-bilan").addEventListener("click", () => {
    bilan.hidden = true;
  });

  const afficherBilan = (b: BilanHorsLigne) => {
    const plafond = b.plafonne ? ` (seules ${formaterDuree(b.secondes)} comptent)` : "";
    const veille =
      b.reentrainements > 0
        ? ` Tes automates ont réentraîné ${b.reentrainements} fois.`
        : "";
    texteBilan.textContent = `Pendant ton absence de ${formaterDuree(b.absence)}${plafond}, l'entraînement a continué : +${formater(b.gain)} Calcul.${veille}`;
    bilan.hidden = false;
  };

  return { signalerSauvegarde, afficherBilan, annoncer };
}
