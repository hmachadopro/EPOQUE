/**
 * Deux onglets ouverts sur la même partie enregistrent chacun la leur au même endroit :
 * le dernier qui écrit efface l'autre. Pour l'éviter, l'onglet le plus récent garde la main
 * et prévient les autres, qui se mettent en pause.
 */

const NOM_CANAL = "epoques.onglets";
const OUVERTURE = "ouverture";

/** Ce qu'on utilise d'un BroadcastChannel : assez peu pour le remplacer dans les tests. */
export interface Canal {
  postMessage(message: unknown): void;
  onmessage: ((evenement: { data: unknown }) => void) | null;
}

function ouvrirCanal(): Canal | null {
  try {
    const diffusion = new BroadcastChannel(NOM_CANAL);
    const canal: Canal = { onmessage: null, postMessage: (message) => diffusion.postMessage(message) };
    diffusion.onmessage = (evenement) => canal.onmessage?.({ data: evenement.data });
    return canal;
  } catch {
    // Vieux navigateur ou contexte sans canal : on joue sans cette protection.
    return null;
  }
}

/**
 * Annonce cet onglet aux autres, puis appelle `surRemplacement` (une seule fois)
 * le jour où un onglet plus récent s'annonce à son tour.
 */
export function surveillerAutresOnglets(surRemplacement: () => void, canal: Canal | null = ouvrirCanal()): void {
  if (!canal) return;
  let remplace = false;
  canal.onmessage = (evenement) => {
    if (remplace || evenement.data !== OUVERTURE) return;
    remplace = true;
    surRemplacement();
  };
  canal.postMessage(OUVERTURE);
}
