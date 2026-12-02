import type { BilanHorsLigne } from "../noyau/horsligne";
import { TAILLE_MAX_FICHIER } from "../sauvegarde/sauvegarde";
import { formater, formaterDuree } from "./format";

export interface ActionsSauvegarde {
  /** Retourne `false` si le navigateur refuse l'écriture. */
  sauvegarder: () => boolean;
  exporter: () => string;
  /** Nom proposé pour le fichier de sauvegarde. */
  nomDeFichier: () => string;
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

  // --- Fichier : la même chose que le code, sans copier-coller ---
  element("telecharger").addEventListener("click", () => {
    const lien = document.createElement("a");
    const adresse = URL.createObjectURL(new Blob([actions.exporter()], { type: "text/plain" }));
    lien.href = adresse;
    lien.download = actions.nomDeFichier();
    document.body.append(lien);
    lien.click();
    lien.remove();
    // Le navigateur a besoin de l'adresse le temps de lancer le téléchargement.
    setTimeout(() => URL.revokeObjectURL(adresse), 10_000);
    annoncer(`Fichier « ${lien.download} » envoyé dans tes téléchargements.`);
  });

  const selecteur = element<HTMLInputElement>("fichier-sauvegarde");
  element("charger").addEventListener("click", () => selecteur.click());
  selecteur.addEventListener("change", () => {
    const fichier = selecteur.files?.[0];
    // On vide le champ : choisir deux fois de suite le même fichier doit le relire.
    selecteur.value = "";
    if (!fichier) return;
    if (fichier.size > TAILLE_MAX_FICHIER) {
      annoncer("Ce fichier est trop gros pour être une sauvegarde d'ÉPOQUES.");
      return;
    }
    fichier.text().then(
      (texte) => {
        try {
          actions.importer(texte);
          annoncer(`Partie chargée depuis « ${fichier.name} ».`);
        } catch (erreur) {
          const raison = erreur instanceof Error ? erreur.message : "Import impossible.";
          annoncer(`${raison} La partie en cours n'a pas été touchée.`);
        }
      },
      () => annoncer("Lecture du fichier impossible."),
    );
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
