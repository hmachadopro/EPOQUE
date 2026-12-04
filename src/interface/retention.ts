import Decimal from "break_eternity.js";
import { type Succes, SUCCES } from "../contenu/succes";
import { type Automate, automateActif, AUTOMATES } from "../noyau/automates";
import { aVeille } from "../noyau/echos";
import type { EtatJeu } from "../noyau/etat";
import { BONUS_PAR_SUCCES, multiplicateurSucces, possedeSucces } from "../noyau/succes";
import { creer, ecrire, element, facteur, montrer } from "./dom";
import { formater, formaterDuree } from "./format";

export interface ActionsRetention {
  basculerAutomate: (automate: Automate) => void;
}

export interface PanneauRetention {
  rafraichir: () => void;
  /** Annonce brièvement des succès qui viennent d'être obtenus. */
  annoncerSucces: (nouveaux: readonly Succes[]) => void;
}

const DUREE_ANNONCE_MS = 5000;
/** Une annonce d'automate se lit en entier : elle dit où l'allumer ou l'éteindre. */
const DUREE_ANNONCE_AUTOMATE_MS = 9000;

/** Prépare les panneaux Automates, Succès et Statistiques. */
export function creerPanneauRetention(etat: EtatJeu, actions: ActionsRetention): PanneauRetention {
  // --- Automates ---
  const sectionAutomates = element("automates");
  const modeAutomates = element("mode-automates");
  const lignesAutomates = AUTOMATES.map((automate) => {
    const item = creer("li", "ligne-automate");
    const carte = creer("button", "carte automate");
    carte.type = "button";
    carte.addEventListener("click", () => actions.basculerAutomate(automate));

    const entete = creer("span", "entete");
    const etatAutomate = creer("span", "cout");
    entete.append(creer("span", "nom", automate.nom), etatAutomate);
    const detail = creer("span", "description");
    carte.append(entete, detail);
    item.append(carte);
    element("liste-automates").append(item);
    return { automate, carte, etatAutomate, detail };
  });

  // --- Succès ---
  const compteSucces = element("compte-succes");
  const lignesSucces = SUCCES.map((succes) => {
    const item = creer("li", "succes");
    item.append(creer("span", "nom", succes.nom), creer("span", "description", succes.description));
    element("liste-succes").append(item);
    return { succes, item };
  });

  // --- Statistiques ---
  const stats = element("liste-statistiques");
  const ligneStat = (libelle: string): HTMLElement => {
    const terme = creer("dt", "", libelle);
    const valeur = creer("dd", "");
    stats.append(terme, valeur);
    return valeur;
  };
  const statTemps = ligneStat("Temps de jeu");
  const statClics = ligneStat("Clics");
  const statCalcul = ligneStat("Calcul produit");
  const statReentrainements = ligneStat("Réentraînements");
  const statChangements = ligneStat("Changements de paradigme");
  const statDescentes = ligneStat("Descentes");

  // --- Annonces (succès, nouvel automate) ---
  const annonce = element("annonce-succes");
  let minuterie: ReturnType<typeof setTimeout> | undefined;
  const annoncer = (texte: string, dureeMs: number) => {
    annonce.textContent = texte;
    annonce.hidden = false;
    clearTimeout(minuterie);
    minuterie = setTimeout(() => {
      annonce.hidden = true;
    }, dureeMs);
  };
  const annoncerSucces = (nouveaux: readonly Succes[]) => {
    if (nouveaux.length === 0) return;
    // Au-delà de trois (une ancienne partie qui rattrape tout d'un coup), on ne donne que le nombre.
    annoncer(
      nouveaux.length === 1
        ? `Succès : ${nouveaux[0].nom}`
        : nouveaux.length <= 3
          ? `${nouveaux.length} succès : ${nouveaux.map((succes) => succes.nom).join(", ")}`
          : `${nouveaux.length} succès obtenus`,
      DUREE_ANNONCE_MS,
    );
  };

  // Les automates déjà obtenus au chargement ne s'annoncent pas. Plusieurs d'un coup (une sauvegarde
  // importée) non plus : l'annonce sert à dire « celui-ci vient d'arriver, il est dans Améliorations ».
  const automatesConnus = new Set(AUTOMATES.filter((automate) => automate.debloque(etat)).map((automate) => automate.id));
  const annoncerNouveauxAutomates = () => {
    const nouveaux = AUTOMATES.filter((automate) => automate.debloque(etat) && !automatesConnus.has(automate.id));
    for (const automate of nouveaux) automatesConnus.add(automate.id);
    if (nouveaux.length === 1) annoncer(`${nouveaux[0].annonce} (onglet Améliorations)`, DUREE_ANNONCE_AUTOMATE_MS);
  };

  const rafraichir = () => {
    // Les automates apparaissent quand le premier est débloqué ; les suivants montrent leur condition.
    annoncerNouveauxAutomates();
    const unDebloque = AUTOMATES.some((automate) => automate.debloque(etat));
    montrer(sectionAutomates, unDebloque);
    if (unDebloque) {
      ecrire(modeAutomates, aVeille(etat) ? "actifs même pendant tes absences" : "actifs quand le jeu est ouvert");
      for (const ligne of lignesAutomates) {
        const debloque = ligne.automate.debloque(etat);
        const actif = automateActif(etat, ligne.automate);
        ligne.carte.setAttribute("aria-pressed", String(actif));
        ligne.carte.setAttribute("aria-disabled", String(!debloque));
        // Un automate qui réinitialise attend que le joueur l'allume : on le dit, plutôt qu'« Éteint ».
        const jamaisRegle = etat.automates[ligne.automate.id] === undefined;
        ecrire(
          ligne.etatAutomate,
          !debloque ? "Verrouillé" : actif ? "Allumé" : jamaisRegle ? "À allumer" : "Éteint",
        );
        ecrire(ligne.detail, debloque ? ligne.automate.description : `Pour l'obtenir : ${ligne.automate.condition}`);
      }
    }

    const obtenus = etat.succes.size;
    ecrire(
      compteSucces,
      `${obtenus} / ${SUCCES.length} · production ×${facteur.format(multiplicateurSucces(etat))} ` +
        `(+${facteur.format(BONUS_PAR_SUCCES * 100)} % chacun)`,
    );
    for (const ligne of lignesSucces) {
      ligne.item.classList.toggle("obtenu", possedeSucces(etat, ligne.succes));
    }

    ecrire(statTemps, formaterDuree(etat.stats.tempsDeJeu));
    ecrire(statClics, formater(new Decimal(etat.stats.clics)));
    ecrire(statCalcul, formater(etat.stats.calculProduit));
    ecrire(statReentrainements, formater(new Decimal(etat.stats.reentrainements)));
    ecrire(statChangements, formater(new Decimal(etat.stats.changements)));
    ecrire(statDescentes, formater(new Decimal(etat.profondeur)));
  };

  return { rafraichir, annoncerSucces };
}
