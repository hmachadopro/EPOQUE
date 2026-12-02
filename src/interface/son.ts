/**
 * Le son du jeu : quelques notes synthétisées dans le navigateur, sans aucun fichier audio.
 * Ondes carrées et triangulaires, pour rester dans le ton du terminal.
 * Le volume est une préférence de l'appareil, gardée à part de la sauvegarde.
 */
export type NomSon = "clic" | "achat" | "journal" | "succes" | "prestige";

export interface Son {
  jouer: (nom: NomSon) => void;
  /** Volume réglé par le joueur, de 0 (coupé) à 100. */
  volume: () => number;
  reglerVolume: (volume: number) => void;
}

const CLE = "epoques.volume";
/** Ancien réglage « oui / non » de la version 1.0, relu une fois pour ne pas rallumer un son coupé. */
const ANCIENNE_CLE = "epoques.son";
const VOLUME_PAR_DEFAUT = 50;
/** Gain réel au volume 100 : volontairement bas, le jeu se joue souvent en fond. */
const GAIN_MAX = 0.1;
/** Écart minimal entre deux sons de clic, pour qu'une rafale ne sature pas. */
const ECART_CLICS_MS = 45;

const borner = (volume: number): number => Math.min(100, Math.max(0, Math.round(volume)));

function lireVolume(): number {
  try {
    const brut = localStorage.getItem(CLE);
    if (brut !== null && brut.trim() !== "" && Number.isFinite(Number(brut))) return borner(Number(brut));
    return localStorage.getItem(ANCIENNE_CLE) === "non" ? 0 : VOLUME_PAR_DEFAUT;
  } catch {
    return VOLUME_PAR_DEFAUT;
  }
}

function ecrireVolume(volume: number): void {
  try {
    localStorage.setItem(CLE, String(volume));
  } catch {
    // Sans stockage, le réglage vaut pour cette visite seulement.
  }
}

export function creerSon(): Son {
  let volume = lireVolume();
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
    force = 1,
    frequenceFin?: number,
  ) => {
    const oscillateur = ctx.createOscillator();
    const gain = ctx.createGain();
    const t0 = ctx.currentTime + debut;
    oscillateur.type = forme;
    oscillateur.frequency.setValueAtTime(frequence, t0);
    if (frequenceFin) oscillateur.frequency.exponentialRampToValueAtTime(frequenceFin, t0 + duree);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime((GAIN_MAX * volume * force) / 100, t0 + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duree);
    oscillateur.connect(gain).connect(ctx.destination);
    oscillateur.start(t0);
    oscillateur.stop(t0 + duree + 0.02);
  };

  const jouer = (nom: NomSon) => {
    if (volume <= 0) return;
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
    volume: () => volume,
    reglerVolume: (nouveau) => {
      volume = borner(nouveau);
      ecrireVolume(volume);
    },
  };
}
