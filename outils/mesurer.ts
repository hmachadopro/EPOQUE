/**
 * Mesure du rythme par profil de joueur : `npm run mesurer -- --profil=passif --heures=24`.
 * À lancer avant et après tout changement de règle. Les profils sont décrits dans outils/profils.ts.
 *
 * Réglages (tous facultatifs) :
 *   --profil=passif        un profil, plusieurs séparés par des virgules, ou « tous » (par défaut)
 *   --heures=24            durée maximale de chaque partie, en heures de temps réel (24 par défaut)
 *   --profondeur=2         on s'arrête en arrivant à cette Profondeur (2 par défaut)
 *   --graines=5            nombre de graines, à partir de --graine (1 par défaut)
 *   --graine=20261202      première graine : elle décide des lois de chaque univers
 *   --depart=3             commence à cette Profondeur, dans un état fabriqué
 *   --reminiscences        le joueur dépense ses Échos en Réminiscences
 *   --ratio=1              règle de Réentraînement une fois l'arbre complet (voir profils.ts)
 *   --part=0.5             règle de Changement de paradigme (voir profils.ts)
 *   --detail               une ligne par univers, pour chaque partie
 */
import { duree } from "./partie";
import { type BilanUnivers, type Mesure, mesurer, PROFILS } from "./profils";

declare const process: { argv: string[]; exitCode?: number };

function lireArguments(): Map<string, string> {
  const lus = new Map<string, string>();
  for (const brut of process.argv.slice(2)) {
    const trouve = /^--([a-z]+)(?:=(.*))?$/.exec(brut);
    if (trouve) lus.set(trouve[1], trouve[2] ?? "1");
  }
  return lus;
}

const args = lireArguments();
const nombre = (nom: string, defaut: number): number => {
  const lu = Number(args.get(nom) ?? defaut);
  return Number.isFinite(lu) ? lu : defaut;
};

const choisis = (args.get("profil") ?? "tous").split(",");
const profils = choisis.includes("tous") ? [...PROFILS] : PROFILS.filter((profil) => choisis.includes(profil.id));
const HEURES = nombre("heures", 24);
const PROFONDEUR = nombre("profondeur", 2);
const DEPART = nombre("depart", 0);
const GRAINES = nombre("graines", 1);
const GRAINE = nombre("graine", 20261202);
const RATIO = nombre("ratio", 1);
const PART = nombre("part", 0.5);

/** Durée courte pour un tableau : « 2 h 05 », « 36 min », « 45 s », ou un tiret. */
function court(secondes: number | null): string {
  if (secondes === null) return "—";
  if (secondes < 60) return `${Math.round(secondes)} s`;
  const minutes = Math.round(secondes / 60);
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, "0")}`;
}

function mediane(valeurs: number[]): number {
  const triees = [...valeurs].sort((a, b) => a - b);
  const milieu = Math.floor(triees.length / 2);
  return triees.length % 2 === 1 ? triees[milieu] : (triees[milieu - 1] + triees[milieu]) / 2;
}

/** Médiane sur les graines, avec l'étendue. « 3/5 » rappelle combien de parties y sont arrivées. */
function resume(valeurs: (number | null)[], ecrire: (valeur: number) => string = court): string {
  const atteintes = valeurs.filter((valeur): valeur is number => valeur !== null);
  if (atteintes.length === 0) return "jamais";
  const part = atteintes.length < valeurs.length ? ` (${atteintes.length}/${valeurs.length})` : "";
  if (valeurs.length === 1) return ecrire(atteintes[0]);
  return `${ecrire(mediane(atteintes))} [${ecrire(Math.min(...atteintes))} à ${ecrire(Math.max(...atteintes))}]${part}`;
}

function tableau(entetes: string[], lignes: string[][]): string {
  const largeurs = entetes.map((entete, i) => Math.max(entete.length, ...lignes.map((ligne) => ligne[i].length)));
  const rendre = (ligne: string[]) => ligne.map((cellule, i) => cellule.padEnd(largeurs[i])).join("  ");
  return [rendre(entetes), rendre(largeurs.map((largeur) => "-".repeat(largeur))), ...lignes.map(rendre)].join("\n");
}

function ligneUnivers(mesure: Mesure, univers: BilanUnivers, toujoursLa: boolean): string[] {
  return [
    String(mesure.graine),
    `P${univers.profondeur}${univers.termine ? "" : " (en cours)"}`,
    court(univers.duree),
    court(univers.pretApres),
    court(univers.presence),
    toujoursLa ? "—" : String(univers.visites),
    String(univers.clics),
    String(univers.reentrainementsManuels),
    String(univers.reentrainementsAutomatiques),
    `${univers.changements}${univers.changementsAutomatiques > 0 ? ` + ${univers.changementsAutomatiques} auto` : ""}`,
    court(univers.productionNulle),
    court(univers.plusLonguePanne),
    court(univers.plusLongCycle),
    toujoursLa ? "—" : String(univers.visitesSansDecision),
  ];
}

if (profils.length === 0) {
  console.log(`Profil inconnu. Profils : ${PROFILS.map((profil) => profil.id).join(", ")}, ou « tous ».`);
  process.exitCode = 1;
} else {
  console.log(
    `Jusqu'à la Profondeur ${PROFONDEUR}, ${HEURES} h au plus, ${GRAINES} graine(s) à partir de ${GRAINE}` +
      `${DEPART > 0 ? `, départ fabriqué à la Profondeur ${DEPART}` : ""}` +
      `${args.has("reminiscences") ? ", avec Réminiscences" : ""}, ratio ${RATIO}, part ${PART}.\n`,
  );
  const synthese: string[][] = [];
  for (const profil of profils) {
    const debut = Date.now();
    const mesures: Mesure[] = [];
    for (let i = 0; i < GRAINES; i++) {
      mesures.push(
        mesurer(profil, {
          graine: GRAINE + i,
          dureeMax: HEURES * 3600,
          profondeurVisee: PROFONDEUR,
          profondeurDepart: DEPART,
          avecReminiscences: args.has("reminiscences"),
          ratioReentrainement: RATIO,
          partParadigmes: PART,
        }),
      );
    }
    const toujoursLa = profil.avant.presence >= profil.avant.toutesLes && profil.apres.presence >= profil.apres.toutesLes;
    console.log(`── ${profil.id} : ${profil.description} (${Math.round((Date.now() - debut) / 1000)} s de calcul)`);
    if (args.has("detail") || GRAINES === 1) {
      console.log(
        tableau(
          ["graine", "univers", "durée", "prêt après", "présence", "visites", "clics", "réentr. main", "réentr. auto", "paradigmes", "prod. nulle", "plus longue panne", "plus long cycle", "visites vides"],
          mesures.flatMap((mesure) => mesure.univers.map((univers) => ligneUnivers(mesure, univers, toujoursLa))),
        ),
      );
    }
    for (const mesure of mesures) {
      if (mesure.profondeur < PROFONDEUR) {
        console.log(`   graine ${mesure.graine} : arrêtée à ${duree(mesure.fin)}, Profondeur ${mesure.profondeur}`);
      }
    }
    console.log("");

    /** L'univers de cette Profondeur dans chaque partie, s'il a été quitté. */
    const univers = (profondeur: number) =>
      mesures.map((mesure) => mesure.univers.find((u) => u.profondeur === profondeur && u.termine) ?? null);
    const premier = univers(DEPART);
    synthese.push([
      profil.id,
      resume(mesures.map((mesure) => mesure.premierReentrainement)),
      resume(mesures.map((mesure) => mesure.premierChangement)),
      resume(mesures.map((mesure) => mesure.reentraineuse)),
      resume(premier.map((u) => u?.duree ?? null)),
      resume(premier.map((u) => u?.presence ?? null)),
      resume(premier.map((u) => (u ? u.reentrainementsManuels + u.changements + 1 : null)), String),
      resume(premier.map((u) => u?.plusLonguePanne ?? null)),
      ...Array.from({ length: Math.max(0, PROFONDEUR - DEPART - 1) }, (_, i) =>
        resume(univers(DEPART + 1 + i).map((u) => u?.duree ?? null)),
      ),
    ]);
  }
  console.log("── Synthèse (médiane [du plus court au plus long] sur les graines)");
  console.log(
    tableau(
      [
        "profil",
        "1er Réentraînement",
        "1er paradigme",
        "Réentraîneuse",
        `univers P${DEPART}`,
        "dont présence",
        "resets à la main",
        "plus longue panne",
        ...Array.from({ length: Math.max(0, PROFONDEUR - DEPART - 1) }, (_, i) => `univers P${DEPART + 1 + i}`),
      ],
      synthese,
    ),
  );
}
