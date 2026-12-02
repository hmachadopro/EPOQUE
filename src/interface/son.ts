/**
 * Le son du jeu : quelques notes synthétisées dans le navigateur, sans aucun fichier audio.
 * Ondes carrées et triangulaires, pour rester dans le ton du terminal.
 * Le réglage (allumé ou coupé) est une préférence de l'appareil, gardée à part de la sauvegarde.
 */
export type NomSon = "clic" | "achat" | "journal" | "succes" | "prestige";

export interface Son {
  jouer: (nom: NomSon) => void;
  estActif: () => boolean;
  /** Allume ou coupe le son. Retourne le nouvel état. */
  basculer: () => boolean;
}

const CLE = "epoques.son";
/** Volume général : volontairement bas, le jeu se joue souvent en fond. */
const VOLUME = 0.05;
/** Écart minimal entre deux sons de clic, pour qu'une rafale ne sature pas. */
const ECART_CLICS_MS = 45;

function lirePreference(): boolean {
  try {
    return localStorage.getItem(CLE) !== "non";
  } catch {
    return true;
  }
}

function ecrirePreference(actif: boolean): void {
  try {
    localStorage.setItem(CLE, actif ? "oui" : "non");
  } catch {
    // Sans stockage, le réglage vaut pour cette visite seulement.
  }
}

export function creerSon(): Son {
  let actif = lirePreference();
  let contexte: AudioContext | null = null;
  let dernierClic = 0;

  /** Le contexte audio n'est créé qu'au premier son : les navigateurs exigent un geste du joueur avant. */
  const obtenirContexte = (): AudioContext | null => {
    if (contexte) return contexte;
    try {
      contexte = new AudioContext();
    } catch {
      contexte = null;
    }
    return contexte;
  };

  /** Une note : fréquence de départ, éventuellement glissée vers `frequenceFin`, avec une enveloppe courte. */
  const note = (
    ctx: AudioContext,
    frequence: number,
    debut: number,
    duree: number,
    forme: OscillatorType = "square",
    volume = 1,
    frequenceFin?: number,
  ) => {
    const oscillateur = ctx.createOscillator();
    const gain = ctx.createGain();
    const t0 = ctx.currentTime + debut;
    oscillateur.type = forme;
    oscillateur.frequency.setValueAtTime(frequence, t0);
    if (frequenceFin) oscillateur.frequency.exponentialRampToValueAtTime(frequenceFin, t0 + duree);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(VOLUME * volume, t0 + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duree);
    oscillateur.connect(gain).connect(ctx.destination);
    oscillateur.start(t0);
    oscillateur.stop(t0 + duree + 0.02);
  };

  const jouer = (nom: NomSon) => {
    if (!actif) return;
    if (nom === "clic") {
      const maintenant = performance.now();
      if (maintenant - dernierClic < ECART_CLICS_MS) return;
      dernierClic = maintenant;
    }
    const ctx = obtenirContexte();
    if (!ctx) return;
    if (ctx.state === "suspended") void ctx.resume();

    switch (nom) {
      case "clic":
        note(ctx, 880, 0, 0.04, "square", 0.5, 660);
        break;
      case "achat":
        note(ctx, 523, 0, 0.07, "triangle", 1);
        note(ctx, 784, 0.06, 0.1, "triangle", 1);
        break;
      case "journal":
        note(ctx, 330, 0, 0.12, "triangle", 0.7);
        break;
      case "succes":
        note(ctx, 523, 0, 0.1, "square", 0.7);
        note(ctx, 659, 0.09, 0.1, "square", 0.7);
        note(ctx, 784, 0.18, 0.1, "square", 0.7);
        note(ctx, 1047, 0.27, 0.22, "square", 0.7);
        break;
      case "prestige":
        // Une longue descente, puis un accord qui remonte : on efface, on recommence.
        note(ctx, 660, 0, 0.7, "sawtooth", 0.6, 55);
        note(ctx, 262, 0.7, 0.5, "triangle", 1);
        note(ctx, 392, 0.7, 0.5, "triangle", 0.8);
        note(ctx, 523, 0.7, 0.5, "triangle", 0.6);
        break;
    }
  };

  return {
    jouer,
    estActif: () => actif,
    basculer: () => {
      actif = !actif;
      ecrirePreference(actif);
      if (actif) jouer("achat");
      return actif;
    },
  };
}
