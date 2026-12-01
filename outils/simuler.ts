/**
 * Rapport d'équilibrage : joue une partie complète sans interface et imprime son déroulé.
 * Lancer avec `npm run simuler`.
 *
 * Le joueur simulé clique 3 fois par seconde pendant les 10 premières minutes de chaque cycle,
 * achète le générateur le plus rentable, réentraîne dès que le gain d'Intuitions permet
 * d'acheter le prochain nœud de l'arbre, et s'arrête quand l'arbre est complet.
 */
import { AMELIORATIONS } from "../src/contenu/ameliorations";
import { ARCHITECTURES } from "../src/contenu/architectures";
import { GENERATEURS } from "../src/contenu/generateurs";
import { ARBRE } from "../src/contenu/intuitions";
import { JOURNAL } from "../src/contenu/journal";
import { creerEtat, quantite } from "../src/noyau/etat";
import { debloquerJournal } from "../src/noyau/journal";
import { productionParSeconde } from "../src/noyau/materiel";
import { changerDeParadigme, paradigmesAGagner, peutChangerDeParadigme } from "../src/noyau/paradigme";
import { acheterNoeud, intuitionsAGagner, peutAcheterNoeud, reentrainer } from "../src/noyau/prestige";
import { jouerUneSeconde } from "../src/noyau/simulation";

const DUREE_MAX = 24 * 3600;
const CYCLE_SANS_ARBRE_S = 8 * 60;

function duree(secondes: number): string {
  const h = Math.floor(secondes / 3600);
  const m = Math.floor((secondes % 3600) / 60);
  const s = secondes % 60;
  return `${h} h ${String(m).padStart(2, "0")} min ${String(s).padStart(2, "0")} s`;
}

const etat = creerEtat();
const lignes: string[] = [];
const noter = (t: number, texte: string) => lignes.push(`${duree(t)}  ${texte}`);
/** Le détail des achats n'est utile que pour le premier cycle : les suivants le répètent. */
const noterAchat = (t: number, texte: string) => {
  if (etat.reentrainements === 0) noter(t, texte);
};

const generateursVus = new Set<string>();
let ameliorationsVues = 0;
let debutCycle = 0;
let debutEre = 0;
let t = 0;

/** Le prochain nœud que le joueur veut : le premier du catalogue qu'il n'a pas. */
const prochainNoeud = () => ARBRE.find((noeud) => !etat.arbre.has(noeud.id));

for (t = 1; t <= DUREE_MAX; t++) {
  jouerUneSeconde(etat, t - debutCycle);

  for (const gen of GENERATEURS) {
    if (!generateursVus.has(gen.id) && quantite(etat, gen.id) > 0) {
      generateursVus.add(gen.id);
      noterAchat(t, `matériel   premier « ${gen.nom} »`);
    }
  }
  if (etat.ameliorations.size > ameliorationsVues) {
    noterAchat(t, `amélior.   ${etat.ameliorations.size} / ${AMELIORATIONS.length} acquises`);
    ameliorationsVues = etat.ameliorations.size;
  }
  for (const entree of debloquerJournal(etat)) noter(t, `journal    ${entree.id}`);

  // Réentraîner dès que le cycle rapporte de quoi acheter le prochain nœud.
  // Une fois l'arbre complet, les Intuitions servent au Changement de paradigme :
  // il réentraîne alors toutes les 8 minutes, tant que le cycle rapporte quelque chose.
  const cible = prochainNoeud();
  const gain = intuitionsAGagner(etat);
  const manque = cible ? Math.max(1, cible.cout - etat.intuitions.toNumber()) : 1;
  const assezLong = cible !== undefined || t - debutCycle >= CYCLE_SANS_ARBRE_S;
  if (assezLong && gain.gte(manque)) {
    const production = productionParSeconde(etat);
    reentrainer(etat);
    noter(
      t,
      `PRESTIGE   n°${etat.reentrainements} après ${duree(t - debutCycle)} de cycle, +${gain.toNumber()} Intuition(s), ` +
        `${production.toNumber().toExponential(2)} Calcul/s`,
    );
    debutCycle = t;
    generateursVus.clear();
    ameliorationsVues = 0;
    for (const noeud of ARBRE) {
      if (peutAcheterNoeud(etat, noeud)) {
        acheterNoeud(etat, noeud);
        if (etat.changements === 0) noter(t, `arbre      ${noeud.nom}`);
      }
    }

    // Changer de paradigme dès que possible, en essayant les architectures l'une après l'autre.
    if (peutChangerDeParadigme(etat)) {
      const paradigmes = paradigmesAGagner(etat).toNumber();
      const architecture = ARCHITECTURES[etat.changements % ARCHITECTURES.length];
      const ere = etat.intuitionsTotales.toNumber();
      changerDeParadigme(etat, architecture.id);
      noter(
        t,
        `PARADIGME  n°${etat.changements} après ${duree(t - debutEre)} d'ère, ${ere} Intuitions, ` +
          `+${paradigmes} Paradigme(s), architecture « ${architecture.nom} »`,
      );
      debutEre = t;
    }
  }
  if (etat.journal.length === JOURNAL.length) break;
}

console.log(lignes.join("\n"));
console.log("");
console.log(`Fin à ${duree(Math.min(t, DUREE_MAX))}`);
console.log(`Réentraînements : ${etat.reentrainements}`);
console.log(`Changements de paradigme : ${etat.changements} (${etat.paradigmes.toString()} Paradigmes)`);
console.log(`Arbre : ${etat.arbre.size} / ${ARBRE.length}`);
console.log(`Journal : ${etat.journal.length} / ${JOURNAL.length}`);
const manquantes = JOURNAL.filter((entree) => !etat.journal.includes(entree.id)).map((entree) => entree.id);
if (manquantes.length > 0) console.log(`Entrées jamais vues : ${manquantes.join(", ")}`);
