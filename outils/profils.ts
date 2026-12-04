/**
 * Le joueur simulé à profils de visites : il ne joue que lorsqu'il est là.
 * Utilisé par `npm run mesurer`. Le joueur de référence de outils/partie.ts (toujours présent,
 * Réentraînement toutes les 8 minutes, aucun automate) reste à côté, pour comparer avant et après.
 *
 * Pendant une visite, il joue comme un humain appliqué : il clique, achète le meilleur matériel,
 * allume les automates qu'il vient d'obtenir et prend les décisions de prestige.
 * Hors visite, il ne se passe que ce que le jeu fait seul :
 * - onglet resté ouvert : la production tourne et les automates allumés passent une fois par seconde,
 *   avec leur vrai plafond (50 achats par passage) ;
 * - onglet fermé : rien jusqu'au retour, puis le gain hors-ligne du jeu (`appliquerHorsLigne`).
 */
import { AMELIORATIONS } from "../src/contenu/ameliorations";
import { ARCHITECTURES } from "../src/contenu/architectures";
import { ARBRE } from "../src/contenu/intuitions";
import { RECHERCHES } from "../src/contenu/recherches";
import { REMINISCENCES } from "../src/contenu/reminiscences";
import { avancer, entrainer } from "../src/noyau/actions";
import { acheterAmelioration } from "../src/noyau/ameliorations";
import {
  acheterMeilleurMateriel,
  agirAutomates,
  AUTOMATES,
  automateActif,
  relancerApresReinitialisation,
} from "../src/noyau/automates";
import { acheterRecherche, deployer, deploiementVisible } from "../src/noyau/deploiement";
import { descendre, peutDescendre } from "../src/noyau/descente";
import { choisir, dilemmeEnAttente } from "../src/noyau/dilemmes";
import { acheterReminiscence } from "../src/noyau/echos";
import { creerEtat, type EtatJeu } from "../src/noyau/etat";
import { appliquerHorsLigne } from "../src/noyau/horsligne";
import { debloquerJournal } from "../src/noyau/journal";
import { productionParSeconde } from "../src/noyau/materiel";
import { changerDeParadigme, paradigmesAGagner, peutChangerDeParadigme } from "../src/noyau/paradigme";
import { acheterNoeud, intuitionsAGagner, reentrainer } from "../src/noyau/prestige";
import { calculDeRelance } from "../src/noyau/relance";
import { debloquerSucces } from "../src/noyau/succes";
import { acheterTheoremes } from "../src/noyau/theoremes";

/** Un rythme de visites, en secondes. `toutesLes === presence` : le joueur ne part jamais. */
export interface Rythme {
  /** Une visite commence toutes les… */
  toutesLes: number;
  /** …et dure… */
  presence: number;
  /** …dont ce temps passé à cliquer, au début de la visite. */
  clics: number;
}

export interface Profil {
  id: string;
  description: string;
  clicsParSeconde: number;
  /** Tant que l'Acheteuse de matériel n'est pas allumée : il faut être là pour que le jeu avance. */
  avant: Rythme;
  /** Une fois l'Acheteuse allumée. */
  apres: Rythme;
  /** Il clique aussi pendant ce temps au début de chaque cycle, s'il est là (le joueur de référence : 600 s). */
  clicsParCycle?: number;
  /** Entre deux visites, l'onglet est fermé : seul le gain hors-ligne compte. */
  ongletFerme?: boolean;
}

const TOUJOURS: Rythme = { toutesLes: 1, presence: 1, clics: 0 };
const MINUTE = 60;
const HEURE = 3600;

export const PROFILS: readonly Profil[] = [
  {
    id: "acharne",
    description: "toujours là, 3 clics/s pendant les 10 premières minutes de chaque cycle",
    clicsParSeconde: 3,
    avant: TOUJOURS,
    apres: TOUJOURS,
    clicsParCycle: 10 * MINUTE,
  },
  {
    id: "regulier",
    description: "toujours là jusqu'à l'Acheteuse, puis 3 min toutes les 15 min (1 min de clics), onglet ouvert",
    clicsParSeconde: 3,
    avant: TOUJOURS,
    apres: { toutesLes: 15 * MINUTE, presence: 3 * MINUTE, clics: MINUTE },
    clicsParCycle: 10 * MINUTE,
  },
  {
    id: "passif",
    description: "5 min toutes les 15 min jusqu'à l'Acheteuse, puis 3 min par heure, onglet ouvert, 1 clic/s",
    clicsParSeconde: 1,
    avant: { toutesLes: 15 * MINUTE, presence: 5 * MINUTE, clics: 2 * MINUTE },
    apres: { toutesLes: HEURE, presence: 3 * MINUTE, clics: 0 },
  },
  {
    id: "debutant",
    description: "3 min par heure sur téléphone, 1 clic/s, onglet fermé entre deux visites",
    clicsParSeconde: 1,
    avant: { toutesLes: HEURE, presence: 3 * MINUTE, clics: 3 * MINUTE },
    apres: { toutesLes: HEURE, presence: 3 * MINUTE, clics: MINUTE },
    ongletFerme: true,
  },
  {
    id: "absent",
    description: "5 min toutes les 8 h, 1 clic/s, onglet fermé entre deux visites",
    clicsParSeconde: 1,
    avant: { toutesLes: 8 * HEURE, presence: 5 * MINUTE, clics: 5 * MINUTE },
    apres: { toutesLes: 8 * HEURE, presence: 5 * MINUTE, clics: MINUTE },
    ongletFerme: true,
  },
];

export interface OptionsMesure {
  graine: number;
  /** Durée maximale, en secondes de temps réel (présences et absences). */
  dureeMax: number;
  /** On s'arrête en arrivant à cette Profondeur. */
  profondeurVisee: number;
  /** La partie commence à cette Profondeur, dans un état fabriqué (voir `etatDeDepart`). */
  profondeurDepart?: number;
  /** Il dépense ses Échos en Réminiscences après chaque Descente. */
  avecReminiscences?: boolean;
  /**
   * Arbre complet, il réentraîne quand le cycle rapporte au moins `ratio` fois les Intuitions de l'ère.
   * 1 est la règle de la Réentraîneuse du jeu.
   */
  ratioReentrainement?: number;
  /** Il change de paradigme quand le gain vaut au moins cette part des Paradigmes détenus (0,5 pour la référence). */
  partParadigmes?: number;
}

/** Ce qui s'est passé dans un univers, de l'arrivée à la Descente. */
export interface BilanUnivers {
  profondeur: number;
  /** Faux pour le dernier univers d'une mesure arrêtée avant sa Descente. */
  termine: boolean;
  /** Temps réel passé dans l'univers. */
  duree: number;
  /** Temps réel avant que la Descente soit possible, ou `null`. La différence avec `duree` est de l'attente. */
  pretApres: number | null;
  /** Temps passé devant le jeu. */
  presence: number;
  visites: number;
  clics: number;
  reentrainementsManuels: number;
  reentrainementsAutomatiques: number;
  changementsAutomatiques: number;
  changements: number;
  /** Secondes pendant lesquelles rien ne produisait (chaque réinitialisation en coûte une). */
  productionNulle: number;
  /** Plus longue suite de secondes sans production. */
  plusLonguePanne: number;
  /** Plus longue durée sans aucune réinitialisation. */
  plusLongCycle: number;
  /** Visites pendant lesquelles il n'y avait aucune décision à prendre. */
  visitesSansDecision: number;
}

export interface Mesure {
  profil: string;
  graine: number;
  /** Premiers instants de la partie, en secondes de temps réel, ou `null` s'ils n'arrivent pas. */
  premierReentrainement: number | null;
  premierChangement: number | null;
  acheteuse: number | null;
  reentraineuse: number | null;
  univers: BilanUnivers[];
  fin: number;
  profondeur: number;
}

/**
 * Une partie qui commence à `profondeur`, comme si le joueur venait d'y descendre.
 * État fabriqué : arbre complet, tous les automates acquis et allumés, Attention comme dernière architecture,
 * un Écho par Profondeur.
 * Il lui manque les succès et le journal d'une vraie partie : ses durées sont un peu pessimistes.
 */
export function etatDeDepart(graine: number, profondeur: number, avecReminiscences: boolean): EtatJeu {
  const etat = creerEtat(graine);
  if (profondeur <= 0) return etat;
  etat.profondeur = profondeur;
  etat.echos = profondeur;
  etat.stats.reentrainements = 50 * profondeur;
  etat.stats.changements = 8 * profondeur;
  for (const automate of AUTOMATES) etat.automates[automate.id] = true;
  for (const noeud of ARBRE) etat.arbre.add(noeud.id);
  etat.stats.derniereArchitecture = ARCHITECTURES[0].id;
  if (avecReminiscences) acheterReminiscences(etat);
  if (etat.reminiscences["heritage"]) etat.deploye = true;
  etat.calcul = etat.calcul.add(calculDeRelance(etat));
  return etat;
}

function acheterReminiscences(etat: EtatJeu): void {
  for (let achats = 0; achats < 50; achats++) {
    if (!REMINISCENCES.some((reminiscence) => acheterReminiscence(etat, reminiscence))) break;
  }
}

function nouveauBilan(profondeur: number): BilanUnivers {
  return {
    profondeur,
    termine: false,
    duree: 0,
    pretApres: null,
    presence: 0,
    visites: 0,
    clics: 0,
    reentrainementsManuels: 0,
    reentrainementsAutomatiques: 0,
    changementsAutomatiques: 0,
    changements: 0,
    productionNulle: 0,
    plusLonguePanne: 0,
    plusLongCycle: 0,
    visitesSansDecision: 0,
  };
}

/** Joue une partie avec ce profil et retourne ce qui a été mesuré. */
export function mesurer(profil: Profil, options: OptionsMesure): Mesure {
  const ratio = options.ratioReentrainement ?? 1;
  const part = options.partParadigmes ?? 0.5;
  const etat = etatDeDepart(options.graine, options.profondeurDepart ?? 0, options.avecReminiscences === true);
  const acheteuseDeMateriel = AUTOMATES.find((automate) => automate.id === "materiel")!;
  const reentraineuse = AUTOMATES.find((automate) => automate.id === "reentrainement")!;

  const mesure: Mesure = {
    profil: profil.id,
    graine: options.graine,
    premierReentrainement: null,
    premierChangement: null,
    acheteuse: null,
    reentraineuse: null,
    univers: [],
    fin: 0,
    profondeur: etat.profondeur,
  };

  let bilan = nouveauBilan(etat.profondeur);
  let debutUnivers = 0;
  let debutCycle = 0;
  let dernierReset = 0;
  /** Compteurs du jeu au dernier relevé, pour voir ce que les automates ont fait seuls. */
  let reentrainementsVus = etat.stats.reentrainements;
  let changementsVus = etat.stats.changements;
  let t = 0;
  let panne = 0;

  /** À appeler après chaque durée jouée : compte le temps sans production. */
  const releverProduction = (secondes: number) => {
    if (productionParSeconde(etat).lte(0)) {
      bilan.productionNulle += secondes;
      panne += secondes;
      bilan.plusLonguePanne = Math.max(bilan.plusLonguePanne, panne);
    } else {
      panne = 0;
    }
  };

  const noterReset = (instant: number) => {
    bilan.plusLongCycle = Math.max(bilan.plusLongCycle, instant - dernierReset);
    dernierReset = instant;
    debutCycle = instant;
  };

  /** Relève les Réentraînements faits par les automates depuis le dernier passage. */
  const releverAutomates = (instant: number) => {
    const changes = etat.stats.changements - changementsVus;
    if (changes > 0) {
      bilan.changementsAutomatiques += changes;
      changementsVus = etat.stats.changements;
      if (mesure.premierChangement === null) mesure.premierChangement = instant;
    }
    const faits = etat.stats.reentrainements - reentrainementsVus;
    if (faits > 0) {
      bilan.reentrainementsAutomatiques += faits;
      reentrainementsVus = etat.stats.reentrainements;
      if (mesure.premierReentrainement === null) mesure.premierReentrainement = instant;
      noterReset(instant);
    }
  };

  const releverPret = (instant: number) => {
    if (bilan.pretApres === null && peutDescendre(etat)) bilan.pretApres = instant - debutUnivers;
  };

  /** Les décisions du joueur présent. Retourne vrai s'il a réinitialisé quelque chose. */
  const decider = (instant: number): boolean => {
    let agi = false;

    for (const automate of AUTOMATES) {
      if (automate.debloque(etat) && etat.automates[automate.id] === undefined) etat.automates[automate.id] = true;
    }
    if (mesure.acheteuse === null && automateActif(etat, acheteuseDeMateriel)) mesure.acheteuse = instant;
    if (mesure.reentraineuse === null && automateActif(etat, reentraineuse)) mesure.reentraineuse = instant;

    // Réentraîner : dès que le cycle paie le prochain élément de l'arbre, puis selon le ratio.
    const cible = ARBRE.find((noeud) => !etat.arbre.has(noeud.id));
    const gain = intuitionsAGagner(etat);
    const voulu = cible
      ? Math.max(1, cible.cout - etat.intuitions.toNumber())
      : etat.intuitionsTotales.mul(ratio).max(1);
    if (gain.gte(voulu) && reentrainer(etat)) {
      bilan.reentrainementsManuels++;
      reentrainementsVus = etat.stats.reentrainements;
      if (mesure.premierReentrainement === null) mesure.premierReentrainement = instant;
      noterReset(instant);
      agi = true;
    }
    for (const noeud of ARBRE) acheterNoeud(etat, noeud);
    if (ARBRE.every((noeud) => etat.arbre.has(noeud.id))) acheterTheoremes(etat);

    if (peutChangerDeParadigme(etat) && paradigmesAGagner(etat).gte(etat.paradigmes.mul(part).max(1))) {
      const architecture = ARCHITECTURES[etat.changements % ARCHITECTURES.length];
      if (changerDeParadigme(etat, architecture.id)) {
        bilan.changements++;
        changementsVus = etat.stats.changements;
        if (mesure.premierChangement === null) mesure.premierChangement = instant;
        noterReset(instant);
        agi = true;
      }
    }

    // Comme dans le jeu : après une réinitialisation à la main, les automates allumés rachètent aussitôt.
    if (agi) relancerApresReinitialisation(etat);

    releverPret(instant);
    if (peutDescendre(etat)) {
      debloquerJournal(etat);
      bilan.duree = instant - debutUnivers;
      bilan.plusLongCycle = Math.max(bilan.plusLongCycle, instant - dernierReset);
      bilan.termine = true;
      mesure.univers.push(bilan);
      descendre(etat);
      if (options.avecReminiscences) acheterReminiscences(etat);
      relancerApresReinitialisation(etat);
      bilan = nouveauBilan(etat.profondeur);
      debutUnivers = instant;
      dernierReset = instant;
      debutCycle = instant;
      agi = true;
    }
    return agi;
  };

  /** Une seconde devant le jeu. Retourne vrai si une décision de prestige a été prise. */
  const secondePresente = (instant: number, clique: boolean): boolean => {
    avancer(etat, 1);
    if (clique) {
      for (let c = 0; c < profil.clicsParSeconde; c++) entrainer(etat);
      bilan.clics += profil.clicsParSeconde;
    }
    debloquerSucces(etat);
    debloquerJournal(etat);
    for (const amelioration of AMELIORATIONS) acheterAmelioration(etat, amelioration);
    deployer(etat);
    for (const recherche of RECHERCHES) acheterRecherche(etat, recherche);
    const dilemme = dilemmeEnAttente(etat);
    if (dilemme) choisir(etat, dilemme, dilemme.options[0].id);
    // Tant que la mise en ligne est proposée mais pas faite, il économise pour elle.
    if (!deploiementVisible(etat) || etat.deploye) acheterMeilleurMateriel(etat, 1000);
    agirAutomates(etat);
    releverAutomates(instant);
    return decider(instant);
  };

  /** Une seconde d'onglet ouvert sans personne devant. */
  const secondeSeule = (instant: number) => {
    avancer(etat, 1);
    agirAutomates(etat);
    debloquerSucces(etat);
    debloquerJournal(etat);
    releverAutomates(instant);
    releverPret(instant);
  };

  while (t < options.dureeMax && etat.profondeur < options.profondeurVisee) {
    const rythme = automateActif(etat, acheteuseDeMateriel) ? profil.apres : profil.avant;
    const debutVisite = t;
    bilan.visites++;
    let decisions = 0;
    const univers = etat.profondeur;
    for (let s = 0; s < rythme.presence && t < options.dureeMax; s++) {
      t++;
      const clique = s < rythme.clics || t - debutCycle <= (profil.clicsParCycle ?? 0);
      if (secondePresente(t, clique)) decisions++;
      bilan.presence++;
      releverProduction(1);
      if (etat.profondeur >= options.profondeurVisee) break;
    }
    // Une visite sans décision n'est comptée que si on n'a pas changé d'univers en route.
    if (decisions === 0 && etat.profondeur === univers) bilan.visitesSansDecision++;
    if (etat.profondeur >= options.profondeurVisee) break;

    const absence = Math.min(debutVisite + rythme.toutesLes, options.dureeMax) - t;
    if (absence <= 0) continue;
    if (profil.ongletFerme) {
      releverProduction(absence);
      appliquerHorsLigne(etat, absence);
      t += absence;
      debloquerSucces(etat);
      debloquerJournal(etat);
      releverAutomates(t);
      releverPret(t);
    } else {
      for (let s = 0; s < absence; s++) {
        t++;
        secondeSeule(t);
        releverProduction(1);
      }
    }
  }

  bilan.duree = t - debutUnivers;
  bilan.plusLongCycle = Math.max(bilan.plusLongCycle, t - dernierReset);
  if (bilan.duree > 0) mesure.univers.push(bilan);
  mesure.fin = t;
  mesure.profondeur = etat.profondeur;
  return mesure;
}
