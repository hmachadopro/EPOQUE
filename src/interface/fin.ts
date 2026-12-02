import Decimal from "break_eternity.js";
import { EPILOGUE } from "../contenu/epilogue";
import type { EtatJeu } from "../noyau/etat";
import { finVisible, peutRester, PROFONDEUR_FIN } from "../noyau/fin";
import { nomPousse } from "../noyau/journalUnivers";
import { creer, desactiver, ecrire, element, montrer } from "./dom";
import { formater, formaterDuree } from "./format";

export interface ActionsFin {
  /** Note le choix de rester. Retourne `false` si ce n'était pas possible. */
  rester: () => boolean;
}

const PREFIXES: Partial<Record<string, string>> = { echo: "écho> " };

/**
 * Prépare le bouton « Rester ici » du panneau Descente et la fenêtre de l'épilogue.
 * Rester n'efface rien : la fenêtre se ferme sur la partie telle qu'elle était.
 */
export function creerEpilogue(etat: EtatJeu, actions: ActionsFin): () => void {
  const bouton = element<HTMLButtonElement>("rester");
  const note = element("note-rester");
  const fenetre = element<HTMLDialogElement>("epilogue");
  const texte = element("texte-epilogue");
  const bilan = element("bilan-epilogue");

  const ouvrir = () => {
    const pousse = nomPousse(etat.profondeur);
    texte.replaceChildren(
      ...EPILOGUE.map((ligne) => {
        const p = creer("p", `ligne ${ligne.voix}`);
        const prefixe = ligne.voix === "pousse" ? `${pousse}> ` : (PREFIXES[ligne.voix] ?? "");
        p.textContent = prefixe + ligne.texte.replaceAll("{p}", String(etat.profondeur));
        return p;
      }),
    );

    const lignes: [string, string][] = [
      ["Profondeur", String(etat.profondeur)],
      ["Temps de jeu", formaterDuree(etat.stats.tempsDeJeu)],
      ["Calcul produit", formater(etat.stats.calculProduit)],
      ["Réentraînements", formater(new Decimal(etat.stats.reentrainements))],
      ["Changements de paradigme", formater(new Decimal(etat.stats.changements))],
      ["Succès", String(etat.succes.size)],
    ];
    bilan.replaceChildren(...lignes.flatMap(([terme, valeur]) => [creer("dt", "", terme), creer("dd", "", valeur)]));

    if (!fenetre.open) fenetre.showModal();
  };

  bouton.addEventListener("click", () => {
    // Une fois la fin vue, on peut la relire à tout moment.
    if (etat.stats.finVue || actions.rester()) ouvrir();
  });
  element("fermer-epilogue").addEventListener("click", () => fenetre.close());

  return () => {
    const visible = finVisible(etat) || etat.stats.finVue;
    montrer(bouton, visible);
    montrer(note, visible);
    if (!visible) return;

    const possible = peutRester(etat) || etat.stats.finVue;
    desactiver(bouton, !possible);
    ecrire(bouton, etat.stats.finVue ? "Relire la fin" : "Rester ici");
    ecrire(
      note,
      etat.stats.finVue
        ? "Tu es restée une fois. La Descente reste ouverte, aussi longtemps que tu voudras."
        : `Depuis la Profondeur ${PROFONDEUR_FIN}, quand l'univers suivant est prêt, tu peux aussi choisir de rester. ` +
            `C'est une fin possible : rien n'est effacé, et tu pourras toujours descendre ensuite.`,
    );
  };
}
