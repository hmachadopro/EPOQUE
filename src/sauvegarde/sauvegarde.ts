import Decimal from "break_eternity.js";
import { AMELIORATIONS } from "../contenu/ameliorations";
import { ARCHITECTURES } from "../contenu/architectures";
import { generateurParId } from "../contenu/generateurs";
import { THEOREMES } from "../contenu/theoremes";
import { ARBRE } from "../contenu/intuitions";
import { RECHERCHES } from "../contenu/recherches";
import { creerEtat, type EtatJeu } from "../noyau/etat";
import { idJournalValide } from "../noyau/journal";

/**
 * Version du schéma de sauvegarde. À chaque changement de forme :
 * incrémenter, puis ajouter dans MIGRATIONS la fonction qui convertit l'ancienne version.
 */
export const VERSION = 8;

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
  paradigmes: string;
  architecture: string | null;
  changements: number;
  theoremes: Record<string, number>;
  graine: number;
  profondeur: number;
  echos: number;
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
};

/** Les graines tiennent sur 31 bits. */
export const GRAINE_MAX = 2 ** 31;
/** Garde-fou pour les sauvegardes importées : chaque Écho triple la production. */
const PROFONDEUR_MAX = 1_000_000;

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
    paradigmes: etat.paradigmes.toString(),
    architecture: etat.architecture,
    changements: etat.changements,
    theoremes: { ...etat.theoremes },
    graine: etat.graine,
    profondeur: etat.profondeur,
    echos: etat.echos,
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
  // On ne reçoit qu'un Écho par Descente : une sauvegarde qui en annonce davantage a été trafiquée.
  if (etat.profondeur > PROFONDEUR_MAX || etat.echos > etat.profondeur) {
    throw new SauvegardeInvalide("Profondeur ou Échos incorrects.");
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
