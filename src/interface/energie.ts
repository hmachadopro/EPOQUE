import {
  BONUS_PLEINE_CHARGE,
  CAPACITE_ENERGIE,
  DUREE_SURTENSION_S,
  energiePleine,
  energieVisible,
  multiplicateurEnergie,
  secondesAvantPleineCharge,
} from "../noyau/energie";
import type { EtatJeu } from "../noyau/etat";
import { desactiver, ecrire, element, facteur, montrer } from "./dom";
import { formaterDuree } from "./format";

export interface ActionsEnergie {
  surtension: () => void;
}

/** Prépare la jauge d'Énergie (acte IV), sous le bouton Entraîner, et retourne sa fonction de rafraîchissement. */
export function creerPanneauEnergie(etat: EtatJeu, actions: ActionsEnergie): () => void {
  const bloc = element("energie");
  const etatEnergie = element("etat-energie");
  const jauge = element("jauge-energie");
  const niveau = element("niveau-energie");
  const bouton = element<HTMLButtonElement>("surtension");

  bouton.addEventListener("click", () => {
    if (energiePleine(etat)) actions.surtension();
  });

  let largeur = "";
  return () => {
    montrer(bloc, energieVisible(etat));
    if (bloc.hidden) return;

    const charge = Math.floor(Math.min(etat.energie, CAPACITE_ENERGIE));
    const pleine = energiePleine(etat);
    const bonus = `production +${facteur.format((multiplicateurEnergie(etat) - 1) * 100)} %`;
    ecrire(
      etatEnergie,
      pleine
        ? `pleine · ${bonus}`
        : `${charge} % · ${bonus} · pleine dans ${formaterDuree(Math.ceil(secondesAvantPleineCharge(etat)))}`,
    );

    const nouvelleLargeur = `${charge}%`;
    if (largeur !== nouvelleLargeur) {
      largeur = nouvelleLargeur;
      niveau.style.width = nouvelleLargeur;
      jauge.setAttribute("aria-valuenow", String(charge));
    }
    bloc.classList.toggle("pleine", pleine);

    desactiver(bouton, !pleine);
    ecrire(
      bouton,
      pleine
        ? `Surtension : ${DUREE_SURTENSION_S / 60} min de production d'un coup`
        : `Surtension (à pleine charge, +${BONUS_PLEINE_CHARGE * 100} % en attendant)`,
    );
  };
}
