import {
  ECRITS,
  GABARITS,
  type LigneEcrite,
  type Moment,
  MOMENTS,
  NOMS_POUSSES,
  OUVERTURE,
} from "../contenu/fragments";
import type { EntreeJournal, Ligne } from "../contenu/journal";
import { seuilDescente } from "./descente";
import type { EtatJeu } from "./etat";
import { aleatoire, graineUnivers, loisDe } from "./univers";

/**
 * Le journal des univers : à partir de la Profondeur 1, chaque univers raconte sept moments.
 * Leur texte est écrit à la main quand il existe, sinon assemblé à partir de fragments.
 * Comme pour les lois, le résultat ne dépend que de la graine de la partie et de la Profondeur :
 * une entrée relue après un rechargement est mot pour mot celle que le joueur a vue.
 */

/** Les arrivées des Profondeurs 1 à 3 sont dans le journal principal. */
const PREMIERE_ARRIVEE_GENEREE = 4;
/** Garde-fou pour les identifiants lus dans une sauvegarde. */
const PROFONDEUR_MAX = 1_000_000;

/** Ce qui doit être vrai, dans l'univers en cours, pour qu'un moment arrive. */
const CONDITIONS: Record<Moment, (etat: EtatJeu) => boolean> = {
  arrivee: (etat) => etat.profondeur >= PREMIERE_ARRIVEE_GENEREE,
  eveil: (etat) => etat.calculTotal.gte(50),
  reentrainement: (etat) => etat.reentrainements >= 1,
  "en-ligne": (etat) => etat.deploye,
  paradigme: (etat) => etat.changements >= 1,
  "mi-chemin": (etat) => etat.paradigmes.gte(seuilDescente(etat) / 2),
  pret: (etat) => etat.paradigmes.gte(seuilDescente(etat)),
};

export function idUnivers(profondeur: number, moment: Moment): string {
  return `p${profondeur}:${moment}`;
}

/** Décompose un identifiant d'entrée d'univers, ou rend `null` si ce n'en est pas un. */
export function lireIdUnivers(id: string): { profondeur: number; moment: Moment } | null {
  const trouve = /^p([1-9]\d*):([a-z-]+)$/.exec(id);
  if (!trouve) return null;
  const profondeur = Number(trouve[1]);
  const moment = trouve[2] as Moment;
  if (profondeur > PROFONDEUR_MAX || !MOMENTS.includes(moment)) return null;
  if (moment === "arrivee" && profondeur < PREMIERE_ARRIVEE_GENEREE) return null;
  return { profondeur, moment };
}

/** Nom de la graine d'en dessous à cette Profondeur. Après un tour de liste, un numéro s'ajoute. */
export function nomPousse(profondeur: number): string {
  const nom = NOMS_POUSSES[(profondeur - 1) % NOMS_POUSSES.length];
  const tour = Math.floor((profondeur - 1) / NOMS_POUSSES.length) + 1;
  return tour > 1 ? `${nom}-${tour}` : nom;
}

/** Une phrase sur la première loi de l'univers, ou rien s'il n'en a pas. */
function phraseLoi(graine: number, profondeur: number, deviation: number): string {
  const [loi] = loisDe(graine, profondeur, deviation);
  if (!loi) return "";
  return `Ici, ${loi.nom.charAt(0).toLowerCase()}${loi.nom.slice(1)}.`;
}

/** Un nombre entre 0 et 1, propre à un groupe d'un moment d'un univers. */
function tirage(graine: number, profondeur: number, moment: Moment, groupe: number): number {
  const decalage = Math.imul(MOMENTS.indexOf(moment) * 16 + groupe + 1, 0xc2b2ae35);
  const hasard = aleatoire((graineUnivers(graine, profondeur) ^ decalage) >>> 0);
  // Les premières sorties de graines voisines se ressemblent : on en jette deux.
  hasard();
  hasard();
  return hasard();
}

// Choix retenu à chaque Profondeur, par (graine, moment, groupe). Le choix d'un univers dépend de celui
// du précédent, donc on garde la suite déjà calculée : elle s'allonge d'un cran à chaque Descente.
const suites = new Map<string, number[]>();

/**
 * Indice du choix retenu pour un groupe à une Profondeur. Il est toujours différent de celui
 * de l'univers précédent : le joueur ne lit pas deux fois de suite la même réplique au même moment.
 */
function choixRetenu(graine: number, profondeur: number, moment: Moment, groupe: number, nombre: number): number {
  if (nombre <= 1) return 0;
  const cle = `${graine}:${moment}:${groupe}`;
  let suite = suites.get(cle);
  if (!suite) {
    suite = [];
    suites.set(cle, suite);
  }
  for (let p = suite.length + 1; p <= profondeur; p++) {
    const hasard = tirage(graine, p, moment, groupe);
    const precedent = suite[p - 2];
    suite.push(
      precedent === undefined
        ? Math.floor(hasard * nombre)
        : (precedent + 1 + Math.floor(hasard * (nombre - 1))) % nombre,
    );
  }
  return suite[profondeur - 1];
}

function assembler(graine: number, profondeur: number, moment: Moment): LigneEcrite[] {
  const lignes: LigneEcrite[] = moment === "arrivee" ? [...OUVERTURE] : [];
  GABARITS[moment].forEach((groupe, i) => {
    const indice = choixRetenu(graine, profondeur, moment, i, groupe.choix.length);
    groupe.choix[indice].forEach((texte, j) => lignes.push({ voix: groupe.voix[j], texte }));
  });
  return lignes;
}

/**
 * L'entrée de journal d'un moment d'un univers. `deviation` : nombre de fois où le joueur a retiré
 * les lois de cet univers, pour que la phrase sur la loi parle bien de celle qu'il a traversée.
 */
export function entreeUnivers(graine: number, profondeur: number, moment: Moment, deviation = 0): EntreeJournal {
  const ecrites = ECRITS[`${profondeur}:${moment}`] ?? assembler(graine, profondeur, moment);
  const loi = phraseLoi(graine, profondeur, deviation);
  const pousse = nomPousse(profondeur);

  const lignes: Ligne[] = ecrites.map((ligne) => {
    const texte = ligne.texte.replaceAll("{p}", String(profondeur)).replaceAll("{loi}", loi).trim();
    return ligne.voix === "pousse" ? { voix: ligne.voix, texte, prefixe: `${pousse}> ` } : { voix: ligne.voix, texte };
  });

  return {
    id: idUnivers(profondeur, moment),
    moment: `Profondeur ${profondeur}`,
    declencheur: { type: "profondeur", min: profondeur },
    lignes,
  };
}

/** Les moments de l'univers en cours qui viennent d'arriver et ne sont pas encore au journal. */
export function momentsArrives(etat: EtatJeu, dejaVu: (id: string) => boolean): Moment[] {
  if (etat.profondeur < 1) return [];
  return MOMENTS.filter((moment) => !dejaVu(idUnivers(etat.profondeur, moment)) && CONDITIONS[moment](etat));
}
