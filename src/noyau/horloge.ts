/**
 * L'horloge du récit : les heures du journal ne reculent jamais.
 *
 * Chaque entrée porte une heure écrite à la main (« Jour 5, 04:10 »), mais elle paraît quand
 * le joueur remplit son déclencheur, dans un ordre qui varie d'une partie à l'autre. Si une entrée
 * arrive après une autre plus tardive dans l'histoire, on garde son heure du jour (le motif de
 * 02:14 survit) et on avance son jour juste assez pour qu'elle suive la précédente.
 *
 * Les moments qui ne sont pas des dates (« Réentraînement n°1 », « Profondeur 3, 02:14:07 »)
 * restent tels quels et ne font pas avancer l'horloge.
 */

const JOURS_PAR_AN = 365;
const SECONDES_PAR_JOUR = 86_400;

interface DateRecit {
  /** Jour de l'histoire, à partir de 1 (la nuit où le script démarre). */
  jour: number;
  /** Secondes depuis minuit, ou null pour une date sans heure (« An 2, jour 12 »). */
  secondes: number | null;
  /** L'heure écrite avait des secondes (« 02:14:07 »). */
  avecSecondes: boolean;
}

const entier = (texte: string) => Number(texte.replace(/\D/g, ""));

/** Lit un moment écrit à la main. Retourne null pour ce qui n'est pas une date. */
export function lireDate(moment: string): DateRecit | null {
  let m = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(moment);
  if (m) return { jour: 1, secondes: heure(m[1], m[2], m[3]), avecSecondes: m[3] !== undefined };
  m = /^Jour (\d+), (\d{2}):(\d{2})$/.exec(moment);
  if (m) return { jour: Number(m[1]), secondes: heure(m[2], m[3]), avecSecondes: false };
  m = /^An ([\d\s  ]+), jour (\d+)$/.exec(moment);
  if (m) return { jour: (entier(m[1]) - 1) * JOURS_PAR_AN + Number(m[2]), secondes: null, avecSecondes: false };
  m = /^An ([\d\s  ]+)$/.exec(moment);
  if (m) return { jour: (entier(m[1]) - 1) * JOURS_PAR_AN + 1, secondes: null, avecSecondes: false };
  return null;
}

function heure(h: string, min: string, s = "0"): number {
  return Number(h) * 3600 + Number(min) * 60 + Number(s);
}

const cle = (date: DateRecit) => date.jour * SECONDES_PAR_JOUR + (date.secondes ?? 0);
const deux = (n: number) => String(n).padStart(2, "0");

function ecrire(date: DateRecit): string {
  if (date.jour > JOURS_PAR_AN) {
    const an = Math.floor((date.jour - 1) / JOURS_PAR_AN) + 1;
    return `An ${an}, jour ${((date.jour - 1) % JOURS_PAR_AN) + 1}`;
  }
  if (date.secondes === null) return `Jour ${date.jour}`;
  const h = Math.floor(date.secondes / 3600);
  const min = Math.floor((date.secondes % 3600) / 60);
  const s = date.secondes % 60;
  if (date.jour === 1) return `${deux(h)}:${deux(min)}${date.avecSecondes ? `:${deux(s)}` : ""}`;
  return `Jour ${date.jour}, ${deux(h)}:${deux(min)}`;
}

export class HorlogeRecit {
  private derniere: DateRecit | null = null;

  /** Le moment à afficher pour l'entrée suivante du journal, dans l'ordre où le joueur les lit. */
  dater(moment: string): string {
    const date = lireDate(moment);
    if (!date) return moment;
    const precedente = this.derniere;
    if (!precedente || cle(date) >= cle(precedente)) {
      this.derniere = date;
      return moment;
    }
    // Même heure du jour, au premier jour qui ne passe pas avant l'entrée précédente.
    const avancee: DateRecit = { ...date, jour: precedente.jour };
    if (cle(avancee) < cle(precedente)) avancee.jour++;
    this.derniere = avancee;
    return ecrire(avancee);
  }
}

/** Date une suite de moments dans l'ordre de lecture. */
export function daterSuite(moments: readonly string[]): string[] {
  const horloge = new HorlogeRecit();
  return moments.map((moment) => horloge.dater(moment));
}
