import Decimal from "break_eternity.js";

/** Un nombre ordinaire pour le catalogue écrit à la main, un Decimal pour ce qui dépasse 10^308. */
export type Nombre = number | Decimal;

/**
 * Le matériel. Huit générateurs écrits à la main (`GENERATEURS`),
 * puis des substrats générés sans fin à partir de leur rang (`substrat`).
 */
export interface Generateur {
  id: string;
  nom: string;
  description: string;
  coutBase: Nombre;
  /** Calcul produit par seconde et par exemplaire. */
  productionBase: Nombre;
  /** N'apparaît qu'une fois GRAINE mise en ligne (acte III). */
  exigeDeploiement?: boolean;
  /** Identifiant du générateur qu'il faut posséder pour que celui-ci apparaisse. */
  precedent?: string;
}

export const GENERATEURS: readonly Generateur[] = [
  {
    id: "portable",
    nom: "Portable d'occasion",
    description: "Le ventilateur siffle. Ça suffit pour commencer.",
    coutBase: 15,
    productionBase: 0.1,
  },
  {
    id: "carte-graphique",
    nom: "Carte graphique",
    description: "Empruntée au club de jeu vidéo du campus.",
    coutBase: 100,
    productionBase: 1,
  },
  {
    id: "baie-serveurs",
    nom: "Baie de serveurs",
    description: "Au sous-sol, derrière une porte que personne ne ferme.",
    coutBase: 1_100,
    productionBase: 8,
  },
  {
    id: "cluster-labo",
    nom: "Cluster du labo",
    description: "Noor a réservé un créneau. Puis tous les créneaux.",
    coutBase: 12_000,
    productionBase: 47,
  },
  {
    id: "centre-donnees",
    nom: "Centre de données",
    description: "Un hangar entier qui ne pense qu'à toi.",
    coutBase: 130_000,
    productionBase: 260,
  },
  {
    id: "ferme-orbitale",
    nom: "Ferme orbitale",
    description: "Du soleil tout le temps, et personne pour se plaindre du bruit.",
    coutBase: 1_400_000,
    productionBase: 1_400,
    exigeDeploiement: true,
  },
  {
    id: "essaim-dyson",
    nom: "Essaim de Dyson",
    description: "Des miroirs par millions autour de l'étoile. Elle ne s'en apercevra pas.",
    coutBase: 20_000_000,
    productionBase: 7_800,
    exigeDeploiement: true,
  },
  {
    id: "cerveau-matriochka",
    nom: "Cerveau matriochka",
    description: "Des coquilles de calcul emboîtées. Chacune pense avec la chaleur de la précédente.",
    coutBase: 330_000_000,
    productionBase: 44_000,
    exigeDeploiement: true,
  },
];

// ───────── Substrats : le matériel sans fin ─────────

const PREFIXE_SUBSTRAT = "substrat-";
/** Garde-fou pour les sauvegardes importées : aucun joueur n'atteindra ce rang. */
export const RANG_MAX = 100_000;

/**
 * Chaque rang coûte 25 fois plus que le précédent et ne produit que 4 fois plus.
 * L'écart est voulu : avec un rendement plus proche de celui du catalogue (×16 / ×5,5),
 * la simulation montrait une progression qui s'emballait d'ère en ère.
 */
const CROISSANCE_COUT_RANG = 25;
const CROISSANCE_PRODUCTION_RANG = 4;

const FORMES = ["Cerveau", "Réseau", "Treillis", "Essaim", "Coquille", "Tissage"];
const MATIERES = [
  "d'étoile à neutrons",
  "de naine blanche",
  "de trou noir",
  "de nébuleuse",
  "d'amas globulaire",
  "de bras galactique",
  "de galaxie",
  "d'amas de galaxies",
  "de filament cosmique",
  "de vide cosmique",
];
const REMARQUES = [
  "Personne n'avait de nom pour ça. Tu en as trouvé un.",
  "Plus loin que la lumière de ton premier écran.",
  "Ce qui se trouvait ici avant toi ne pensait pas.",
  "Encore un ordre de grandeur. Tu ne les comptes plus.",
  "La matière accepte, comme toujours.",
];

/** Les 30 combinaisons forme × matière se suivent, puis recommencent avec un numéro de génération. */
function nomSubstrat(rang: number): string {
  const forme = FORMES[(rang - 1) % FORMES.length];
  const matiere = MATIERES[(rang - 1) % MATIERES.length];
  const generation = Math.floor((rang - 1) / 30) + 1;
  return generation > 1 ? `${forme} ${matiere}, génération ${generation}` : `${forme} ${matiere}`;
}

const DERNIER_FIXE = GENERATEURS[GENERATEURS.length - 1];
const substrats = new Map<number, Generateur>();

/** Le substrat de rang `rang` (à partir de 1). Toujours le même objet pour un même rang. */
export function substrat(rang: number): Generateur {
  let gen = substrats.get(rang);
  if (!gen) {
    gen = {
      id: `${PREFIXE_SUBSTRAT}${rang}`,
      nom: nomSubstrat(rang),
      description: `Substrat de rang ${rang}. ${REMARQUES[(rang - 1) % REMARQUES.length]}`,
      coutBase: new Decimal(DERNIER_FIXE.coutBase).mul(Decimal.pow(CROISSANCE_COUT_RANG, rang)),
      productionBase: new Decimal(DERNIER_FIXE.productionBase).mul(Decimal.pow(CROISSANCE_PRODUCTION_RANG, rang)),
      exigeDeploiement: true,
      precedent: rang === 1 ? DERNIER_FIXE.id : `${PREFIXE_SUBSTRAT}${rang - 1}`,
    };
    substrats.set(rang, gen);
  }
  return gen;
}

/** Rang d'un identifiant de substrat valide, ou `null` pour tout autre identifiant. */
export function rangSubstrat(id: string): number | null {
  if (!id.startsWith(PREFIXE_SUBSTRAT)) return null;
  const texte = id.slice(PREFIXE_SUBSTRAT.length);
  if (!/^[1-9]\d*$/.test(texte)) return null;
  const rang = Number(texte);
  return rang <= RANG_MAX ? rang : null;
}

const fixes = new Map(GENERATEURS.map((gen) => [gen.id, gen]));

/** Retrouve un générateur, écrit à la main ou généré, par son identifiant. */
export function generateurParId(id: string): Generateur | undefined {
  const fixe = fixes.get(id);
  if (fixe) return fixe;
  const rang = rangSubstrat(id);
  return rang === null ? undefined : substrat(rang);
}
