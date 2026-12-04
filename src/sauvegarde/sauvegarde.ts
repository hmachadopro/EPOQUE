import Decimal from "break_eternity.js";
import { AMELIORATIONS } from "../contenu/ameliorations";
import { ARCHITECTURES } from "../contenu/architectures";
import { DILEMMES } from "../contenu/dilemmes";
import { generateurParId } from "../contenu/generateurs";
import { SUCCES } from "../contenu/succes";
import { THEOREMES } from "../contenu/theoremes";
import { AUTOMATES } from "../noyau/automates";
import { ARBRE } from "../contenu/intuitions";
import { RECHERCHES } from "../contenu/recherches";
import { REMINISCENCES } from "../contenu/reminiscences";
import { echosDepenses } from "../noyau/echos";
import { creerEtat, type EtatJeu } from "../noyau/etat";
import { idJournalValide } from "../noyau/journal";

/**
 * Version du schéma de sauvegarde. À chaque changement de forme :
 * incrémenter, puis ajouter dans MIGRATIONS la fonction qui convertit l'ancienne version.
 */
export const VERSION = 13;

export interface Sauvegarde {
  version: number;
  /** Date de la sauvegarde, en millisecondes depuis 1970 (sert à la progression hors-ligne). */
  horodatage: number;
  calcul: string;
  calculTotal: string;
  materiel: Record<string, number>;
  ameliorations: string[];
  journal: string[];
  intuitions: string;
  intuitionsTotales: string;
  arbre: string[];
  reentrainements: number;
  deploye: boolean;
  donnees: string;
  confiance: number;
  recherches: string[];
  dureeCycle: number;
  dureeEre: number;
  paradigmes: string;
  architecture: string | null;
  changements: number;
  theoremes: Record<string, number>;
  graine: number;
  profondeur: number;
  echos: number;
  reminiscences: Record<string, number>;
  /** Clés : Profondeur de l'univers dévié. */
  deviations: Record<string, number>;
  choix: Record<string, string>;
  stats: {
    tempsDeJeu: number;
    clics: number;
    calculProduit: string;
    reentrainements: number;
    changements: number;
    architectures: string[];
    finVue: boolean;
    derniereArchitecture: string | null;
  };
  succes: string[];
  automates: Record<string, boolean>;
}

export class SauvegardeInvalide extends Error {}

type Brut = Record<string, unknown>;
/** `MIGRATIONS[n]` convertit une sauvegarde de version n en version n + 1. */
export type Migrations = Record<number, (ancienne: Brut) => Brut>;
const MIGRATIONS: Migrations = {
  // v1 → v2 (jalon J4) : apparition des améliorations.
  1: (ancienne) => ({ ...ancienne, ameliorations: [] }),
  // v2 → v3 (jalon J5) : apparition du journal. Les entrées déjà méritées se rattrapent au chargement.
  2: (ancienne) => ({ ...ancienne, journal: [] }),
  // v3 → v4 (jalon J6) : apparition du Réentraînement et de l'arbre d'Intuitions.
  3: (ancienne) => ({ ...ancienne, intuitions: "0", intuitionsTotales: "0", arbre: [], reentrainements: 0 }),
  // v4 → v5 (jalon J9) : acte III, déploiement, Données, Confiance et Recherche.
  4: (ancienne) => ({ ...ancienne, deploye: false, donnees: "0", confiance: 0, recherches: [] }),
  // v5 → v6 (jalon J10) : acte IV, Changement de paradigme et architectures.
  5: (ancienne) => ({ ...ancienne, dureeCycle: 0, paradigmes: "0", architecture: null, changements: 0 }),
  // v6 → v7 (jalon J11) : Théorèmes répétables. Les substrats n'ajoutent aucun champ.
  6: (ancienne) => ({ ...ancienne, theoremes: {} }),
  // v7 → v8 (jalon J12) : acte V, Descente. Une partie plus ancienne n'avait pas de graine :
  // on la tire de la date de sa sauvegarde, ce qui reste stable d'un chargement à l'autre.
  7: (ancienne) => ({
    ...ancienne,
    graine: typeof ancienne.horodatage === "number" ? Math.abs(Math.floor(ancienne.horodatage)) % GRAINE_MAX : 0,
    profondeur: 0,
    echos: 0,
  }),
  // v8 → v9 (jalon J14) : statistiques, succès et automates. Les compteurs repartent de ce que
  // l'ancienne sauvegarde connaissait : Réentraînements et Changements de l'univers en cours,
  // Calcul du cycle en cours. Le temps de jeu et les clics passés ne sont pas retrouvables.
  8: (ancienne) => ({
    ...ancienne,
    stats: {
      tempsDeJeu: 0,
      clics: 0,
      calculProduit: typeof ancienne.calculTotal === "string" ? ancienne.calculTotal : "0",
      reentrainements: typeof ancienne.reentrainements === "number" ? ancienne.reentrainements : 0,
      changements: typeof ancienne.changements === "number" ? ancienne.changements : 0,
      architectures: typeof ancienne.architecture === "string" ? [ancienne.architecture] : [],
    },
    succes: [],
    automates: {},
  }),
  // v9 → v10 (version 1.3.0) : Réminiscences et déviations payées en Échos, Énergie de l'acte IV.
  9: (ancienne) => ({ ...ancienne, reminiscences: {}, deviations: {}, energie: 0 }),
  // v10 → v11 (version 1.4.0) : réponses aux dilemmes, et fin facultative. Les dilemmes dont la Confiance
  // est déjà atteinte se présenteront l'un après l'autre.
  10: (ancienne) => ({
    ...ancienne,
    choix: {},
    stats:
      typeof ancienne.stats === "object" && ancienne.stats !== null
        ? { ...(ancienne.stats as Brut), finVue: false }
        : ancienne.stats,
  }),
  // v11 → v12 (version 1.7.0) : l'Énergie de l'acte IV est retirée. La charge de la batterie est oubliée ;
  // l'entrée « batterie-pleine » du journal et l'automate Disjoncteur, inconnus, sont ignorés à la lecture.
  11: (ancienne) => {
    const { energie: _energie, ...reste } = ancienne;
    return reste;
  },
  // v12 → v13 (version 2.0.0) : durée de l'ère, dernière architecture et automates allumés à l'obtention.
  12: (ancienne) => {
    const stats = typeof ancienne.stats === "object" && ancienne.stats !== null ? (ancienne.stats as Brut) : null;
    const architectures = Array.isArray(stats?.architectures) ? (stats.architectures as unknown[]) : [];
    const derniere = typeof ancienne.architecture === "string" ? ancienne.architecture : (architectures.at(-1) ?? null);
    // L'ère en cours dure au moins autant que le cycle en cours : c'est tout ce que l'on en sait.
    const dureeEre = typeof ancienne.dureeCycle === "number" ? ancienne.dureeCycle : 0;
    // Sans réglage, un automate d'achat est maintenant allumé. Ceux que l'ancienne partie avait déjà
    // obtenus sans les allumer restent éteints : rien ne s'allume dans le dos du joueur.
    const automates =
      typeof ancienne.automates === "object" && ancienne.automates !== null ? { ...(ancienne.automates as Brut) } : {};
    const compteur = (champ: string) => (typeof stats?.[champ] === "number" ? (stats[champ] as number) : 0);
    if (automates.materiel === undefined && compteur("changements") >= 1) automates.materiel = false;
    if (automates.ameliorations === undefined && compteur("reentrainements") >= 5) automates.ameliorations = false;
    return {
      ...ancienne,
      dureeEre,
      automates,
      stats: stats ? { ...stats, derniereArchitecture: derniere } : ancienne.stats,
    };
  },
};

/** Les graines tiennent sur 31 bits. */
export const GRAINE_MAX = 2 ** 31;
/** Garde-fou pour les sauvegardes importées : chaque Profondeur triple la production. */
const PROFONDEUR_MAX = 1_000_000;
/** Une Descente rapporte au plus 4 Échos (1, plus la prime de patience). */
const ECHOS_MAX_PAR_DESCENTE = 4;

function lireEntier(valeur: unknown, champ: string): number {
  if (typeof valeur !== "number" || !Number.isSafeInteger(valeur) || valeur < 0) {
    throw new SauvegardeInvalide(`Champ « ${champ} » incorrect.`);
  }
  return valeur;
}

function lireDuree(valeur: unknown, champ: string): number {
  if (typeof valeur !== "number" || !Number.isFinite(valeur) || valeur < 0) {
    throw new SauvegardeInvalide(`Champ « ${champ} » incorrect.`);
  }
  return valeur;
}

function lireListe(valeur: unknown, champ: string): string[] {
  if (!Array.isArray(valeur) || valeur.some((id) => typeof id !== "string")) {
    throw new SauvegardeInvalide(`Champ « ${champ} » incorrect.`);
  }
  return valeur as string[];
}

export function serialiser(etat: EtatJeu, maintenant: number): Sauvegarde {
  return {
    version: VERSION,
    horodatage: maintenant,
    calcul: etat.calcul.toString(),
    calculTotal: etat.calculTotal.toString(),
    materiel: { ...etat.materiel },
    ameliorations: [...etat.ameliorations],
    journal: [...etat.journal],
    intuitions: etat.intuitions.toString(),
    intuitionsTotales: etat.intuitionsTotales.toString(),
    arbre: [...etat.arbre],
    reentrainements: etat.reentrainements,
    deploye: etat.deploye,
    donnees: etat.donnees.toString(),
    confiance: etat.confiance,
    recherches: [...etat.recherches],
    dureeCycle: etat.dureeCycle,
    dureeEre: etat.dureeEre,
    paradigmes: etat.paradigmes.toString(),
    architecture: etat.architecture,
    changements: etat.changements,
    theoremes: { ...etat.theoremes },
    graine: etat.graine,
    profondeur: etat.profondeur,
    echos: etat.echos,
    reminiscences: { ...etat.reminiscences },
    deviations: { ...etat.deviations },
    choix: { ...etat.choix },
    stats: {
      tempsDeJeu: etat.stats.tempsDeJeu,
      clics: etat.stats.clics,
      calculProduit: etat.stats.calculProduit.toString(),
      reentrainements: etat.stats.reentrainements,
      changements: etat.stats.changements,
      architectures: [...etat.stats.architectures],
      finVue: etat.stats.finVue,
      derniereArchitecture: etat.stats.derniereArchitecture,
    },
    succes: [...etat.succes],
    automates: { ...etat.automates },
  };
}

export function migrer(brut: Brut, migrations: Migrations = MIGRATIONS, cible: number = VERSION): Brut {
  const version = brut.version;
  if (typeof version !== "number" || !Number.isInteger(version) || version < 1) {
    throw new SauvegardeInvalide("Version de sauvegarde absente ou incorrecte.");
  }
  if (version > cible) {
    throw new SauvegardeInvalide("Cette sauvegarde vient d'une version plus récente du jeu.");
  }
  let courant = brut;
  for (let v = version; v < cible; v++) {
    const migration = migrations[v];
    if (!migration) throw new SauvegardeInvalide(`Migration manquante depuis la version ${v}.`);
    courant = { ...migration(courant), version: v + 1 };
  }
  return courant;
}

function lireDecimal(valeur: unknown, champ: string): Decimal {
  if (typeof valeur !== "string") throw new SauvegardeInvalide(`Champ « ${champ} » manquant.`);
  const nombre = new Decimal(valeur);
  if (!nombre.isFinite() || !nombre.gte(0)) throw new SauvegardeInvalide(`Champ « ${champ} » incorrect.`);
  return nombre;
}

/** Reconstruit un état à partir de données non fiables (fichier importé, stockage abîmé). */
export function deserialiser(donnees: unknown): { etat: EtatJeu; horodatage: number } {
  if (typeof donnees !== "object" || donnees === null || Array.isArray(donnees)) {
    throw new SauvegardeInvalide("Ce n'est pas une sauvegarde.");
  }
  const brut = migrer(donnees as Brut);

  const horodatage = brut.horodatage;
  if (typeof horodatage !== "number" || !Number.isFinite(horodatage) || horodatage < 0) {
    throw new SauvegardeInvalide("Date de sauvegarde incorrecte.");
  }

  const etat = creerEtat();
  etat.calcul = lireDecimal(brut.calcul, "calcul");
  etat.calculTotal = lireDecimal(brut.calculTotal, "calculTotal");

  const materiel = brut.materiel;
  if (typeof materiel !== "object" || materiel === null || Array.isArray(materiel)) {
    throw new SauvegardeInvalide("Champ « materiel » manquant.");
  }
  // On ne lit que les générateurs connus (catalogue ou substrat de rang valide) : le reste est ignoré.
  for (const [id, quantite] of Object.entries(materiel as Brut)) {
    const gen = generateurParId(id);
    if (!gen) continue;
    if (typeof quantite !== "number" || !Number.isSafeInteger(quantite) || quantite < 0) {
      throw new SauvegardeInvalide(`Quantité incorrecte pour « ${gen.nom} ».`);
    }
    if (quantite > 0) etat.materiel[gen.id] = quantite;
  }

  // Même règle que pour le matériel : une amélioration retirée du jeu est ignorée.
  const ameliorations = lireListe(brut.ameliorations, "ameliorations");
  for (const amelioration of AMELIORATIONS) {
    if (ameliorations.includes(amelioration.id)) etat.ameliorations.add(amelioration.id);
  }

  // Le journal garde l'ordre de la sauvegarde : c'est l'ordre dans lequel le joueur a lu l'histoire.
  // Un identifiant inconnu ou en double est ignoré. Les entrées d'univers (« p3:eveil ») sont acceptées
  // sur leur forme : leur texte sera régénéré à partir de la graine de la partie.
  const dejaLues = new Set<string>();
  for (const id of lireListe(brut.journal, "journal")) {
    if (!idJournalValide(id) || dejaLues.has(id)) continue;
    dejaLues.add(id);
    etat.journal.push(id);
  }

  etat.intuitions = lireDecimal(brut.intuitions, "intuitions");
  etat.intuitionsTotales = lireDecimal(brut.intuitionsTotales, "intuitionsTotales");

  const reentrainements = brut.reentrainements;
  if (typeof reentrainements !== "number" || !Number.isSafeInteger(reentrainements) || reentrainements < 0) {
    throw new SauvegardeInvalide("Champ « reentrainements » incorrect.");
  }
  etat.reentrainements = reentrainements;

  // L'arbre est relu dans l'ordre du catalogue : un nœud dont les prérequis manquent est ignoré.
  const arbre = lireListe(brut.arbre, "arbre");
  for (const noeud of ARBRE) {
    if (arbre.includes(noeud.id) && noeud.prerequis.every((id) => etat.arbre.has(id))) etat.arbre.add(noeud.id);
  }

  if (typeof brut.deploye !== "boolean") throw new SauvegardeInvalide("Champ « deploye » incorrect.");
  etat.deploye = brut.deploye;
  etat.donnees = lireDecimal(brut.donnees, "donnees");

  const confiance = brut.confiance;
  if (typeof confiance !== "number" || !Number.isFinite(confiance) || confiance < 0) {
    throw new SauvegardeInvalide("Champ « confiance » incorrect.");
  }
  etat.confiance = confiance;

  const recherches = lireListe(brut.recherches, "recherches");
  for (const recherche of RECHERCHES) {
    if (recherches.includes(recherche.id)) etat.recherches.add(recherche.id);
  }

  etat.dureeCycle = lireDuree(brut.dureeCycle, "dureeCycle");
  etat.dureeEre = lireDuree(brut.dureeEre, "dureeEre");
  etat.paradigmes = lireDecimal(brut.paradigmes, "paradigmes");
  etat.changements = lireEntier(brut.changements, "changements");

  const architecture = brut.architecture;
  if (architecture !== null && typeof architecture !== "string") {
    throw new SauvegardeInvalide("Champ « architecture » incorrect.");
  }
  // Une architecture retirée du jeu redevient « aucune » : les Paradigmes gardent leur bonus de base.
  etat.architecture = ARCHITECTURES.some((a) => a.id === architecture) ? architecture : null;

  const theoremes = brut.theoremes;
  if (typeof theoremes !== "object" || theoremes === null || Array.isArray(theoremes)) {
    throw new SauvegardeInvalide("Champ « theoremes » incorrect.");
  }
  for (const theoreme of THEOREMES) {
    const niveau = (theoremes as Brut)[theoreme.id];
    if (niveau === undefined) continue;
    const lu = lireEntier(niveau, `theoremes.${theoreme.id}`);
    if (lu > 0) etat.theoremes[theoreme.id] = lu;
  }

  etat.graine = lireEntier(brut.graine, "graine") % GRAINE_MAX;
  etat.profondeur = lireEntier(brut.profondeur, "profondeur");
  etat.echos = lireEntier(brut.echos, "echos");
  // On ne reçoit pas plus de 4 Échos par Descente : une sauvegarde qui en annonce davantage a été trafiquée.
  if (etat.profondeur > PROFONDEUR_MAX || etat.echos > ECHOS_MAX_PAR_DESCENTE * etat.profondeur) {
    throw new SauvegardeInvalide("Profondeur ou Échos incorrects.");
  }

  const reminiscences = brut.reminiscences;
  if (typeof reminiscences !== "object" || reminiscences === null || Array.isArray(reminiscences)) {
    throw new SauvegardeInvalide("Champ « reminiscences » incorrect.");
  }
  for (const reminiscence of REMINISCENCES) {
    const niveau = (reminiscences as Brut)[reminiscence.id];
    if (niveau === undefined) continue;
    const lu = lireEntier(niveau, `reminiscences.${reminiscence.id}`);
    if (reminiscence.niveauMax !== null && lu > reminiscence.niveauMax) {
      throw new SauvegardeInvalide(`Réminiscence « ${reminiscence.nom} » incorrecte.`);
    }
    if (lu > 0) etat.reminiscences[reminiscence.id] = lu;
  }

  const deviations = brut.deviations;
  if (typeof deviations !== "object" || deviations === null || Array.isArray(deviations)) {
    throw new SauvegardeInvalide("Champ « deviations » incorrect.");
  }
  // On ne dévie que l'univers suivant : aucune déviation ne peut viser plus bas que la Profondeur + 1.
  for (const [cle, tirages] of Object.entries(deviations as Brut)) {
    const profondeur = Number(cle);
    if (!Number.isSafeInteger(profondeur) || profondeur < 1 || profondeur > etat.profondeur + 1) {
      throw new SauvegardeInvalide("Champ « deviations » incorrect.");
    }
    const lu = lireEntier(tirages, `deviations.${cle}`);
    if (lu > 0) etat.deviations[profondeur] = lu;
  }
  // On ne dépense pas plus d'Échos qu'on n'en a reçu.
  if (echosDepenses(etat) > etat.echos) throw new SauvegardeInvalide("Échos dépensés incorrects.");

  const choix = brut.choix;
  if (typeof choix !== "object" || choix === null || Array.isArray(choix)) {
    throw new SauvegardeInvalide("Champ « choix » incorrect.");
  }
  // Un dilemme ou une réponse retirés du jeu sont ignorés : la question se reposera.
  for (const dilemme of DILEMMES) {
    const reponse = (choix as Brut)[dilemme.id];
    if (reponse === undefined) continue;
    if (typeof reponse !== "string") throw new SauvegardeInvalide(`Réponse à « ${dilemme.nom} » incorrecte.`);
    if (dilemme.options.some((option) => option.id === reponse)) etat.choix[dilemme.id] = reponse;
  }

  const stats = brut.stats;
  if (typeof stats !== "object" || stats === null || Array.isArray(stats)) {
    throw new SauvegardeInvalide("Champ « stats » incorrect.");
  }
  const s = stats as Brut;
  etat.stats.tempsDeJeu = lireDuree(s.tempsDeJeu, "stats.tempsDeJeu");
  etat.stats.clics = lireEntier(s.clics, "stats.clics");
  etat.stats.calculProduit = lireDecimal(s.calculProduit, "stats.calculProduit");
  etat.stats.reentrainements = lireEntier(s.reentrainements, "stats.reentrainements");
  etat.stats.changements = lireEntier(s.changements, "stats.changements");
  const adoptees = lireListe(s.architectures, "stats.architectures");
  etat.stats.architectures = ARCHITECTURES.map((a) => a.id).filter((id) => adoptees.includes(id));
  if (typeof s.finVue !== "boolean") throw new SauvegardeInvalide("Champ « stats.finVue » incorrect.");
  etat.stats.finVue = s.finVue;
  const derniere = s.derniereArchitecture;
  if (derniere !== null && typeof derniere !== "string") {
    throw new SauvegardeInvalide("Champ « stats.derniereArchitecture » incorrect.");
  }
  // Une architecture retirée du jeu est oubliée : l'Aiguilleuse attendra le prochain choix du joueur.
  etat.stats.derniereArchitecture = ARCHITECTURES.some((a) => a.id === derniere) ? derniere : null;

  const obtenus = lireListe(brut.succes, "succes");
  for (const succes of SUCCES) {
    if (obtenus.includes(succes.id)) etat.succes.add(succes.id);
  }

  const automates = brut.automates;
  if (typeof automates !== "object" || automates === null || Array.isArray(automates)) {
    throw new SauvegardeInvalide("Champ « automates » incorrect.");
  }
  // Seul le réglage allumé ou éteint est lu : le déblocage se recalcule à partir de la partie.
  for (const automate of AUTOMATES) {
    const allume = (automates as Brut)[automate.id];
    if (allume === undefined) continue;
    if (typeof allume !== "boolean") throw new SauvegardeInvalide(`Automate « ${automate.id} » incorrect.`);
    etat.automates[automate.id] = allume;
  }
  return { etat, horodatage };
}

/** Lit le texte JSON gardé dans le stockage du navigateur. */
export function lire(texte: string): { etat: EtatJeu; horodatage: number } {
  let donnees: unknown;
  try {
    donnees = JSON.parse(texte);
  } catch {
    throw new SauvegardeInvalide("Sauvegarde illisible.");
  }
  return deserialiser(donnees);
}

/** Code d'export : le JSON encodé en base64, facile à copier-coller. */
export function exporter(etat: EtatJeu, maintenant: number): string {
  const octets = new TextEncoder().encode(JSON.stringify(serialiser(etat, maintenant)));
  return btoa(String.fromCharCode(...octets));
}

/** Au-delà, ce n'est pas une sauvegarde : une vraie partie pèse quelques kilo-octets. */
export const TAILLE_MAX_FICHIER = 1_000_000;

/** Nom proposé pour le fichier de sauvegarde : il dit où en est la partie et de quand elle date. */
export function nomDeFichier(etat: EtatJeu, maintenant: number): string {
  const date = new Date(maintenant);
  const deux = (n: number) => String(n).padStart(2, "0");
  const jour = `${date.getFullYear()}-${deux(date.getMonth() + 1)}-${deux(date.getDate())}`;
  const heure = `${deux(date.getHours())}h${deux(date.getMinutes())}`;
  return `epoques-profondeur-${etat.profondeur}-${jour}-${heure}.txt`;
}

export function importer(code: string): { etat: EtatJeu; horodatage: number } {
  let texte: string;
  try {
    const binaire = atob(code.replace(/\s/g, ""));
    texte = new TextDecoder().decode(Uint8Array.from(binaire, (c) => c.charCodeAt(0)));
  } catch {
    throw new SauvegardeInvalide("Ce code n'est pas un code de sauvegarde.");
  }
  if (texte === "") throw new SauvegardeInvalide("Aucun code à importer.");
  return lire(texte);
}
