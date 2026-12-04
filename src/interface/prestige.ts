import { ARBRE, type EffetNoeud, type Noeud } from "../contenu/intuitions";
import { type Theoreme, THEOREMES } from "../contenu/theoremes";
import type { EtatJeu } from "../noyau/etat";
import {
  coutTheoreme,
  effetTheoreme,
  niveauTheoreme,
  peutAcheterTheoreme,
  theoremesVisibles,
  totalNiveauxTheoremes,
} from "../noyau/theoremes";
import { perdus } from "../noyau/resets";
import {
  attenteReentrainement,
  calculPourProchaineIntuition,
  intuitionsAGagner,
  peutAcheterNoeud,
  possedeNoeud,
  peutReentrainer,
  prerequisRemplis,
  seuilReentrainement,
} from "../noyau/prestige";
import { creer, desactiver, ecrire, element, enumerer, facteur, montrer } from "./dom";
import { formater } from "./format";

export interface ActionsPrestige {
  reentrainer: () => void;
  acheterNoeud: (noeud: Noeud) => void;
  acheterTheoreme: (theoreme: Theoreme) => void;
  /** Dépense toutes les Intuitions : arbre dans l'ordre, puis Théorèmes. */
  toutDepenser: () => void;
}

const DELAI_CONFIRMATION_MS = 4000;

/** Il y a au moins un élément d'arbre ou un Théorème payable : « Tout dépenser » a quelque chose à faire. */
function depenseAbordable(etat: EtatJeu): boolean {
  return ARBRE.some((noeud) => peutAcheterNoeud(etat, noeud)) || THEOREMES.some((theoreme) => peutAcheterTheoreme(etat, theoreme));
}
/** Le panneau s'annonce quand le cycle atteint cette part du seuil. */
const PART_ANNONCE = 0.1;

/** L'effet d'un nœud, avec sa valeur du moment quand elle dépend de la partie. */
function decrireEffet(effet: EffetNoeud, etat: EtatJeu): string {
  switch (effet.type) {
    case "production":
      return `Toute la production ×${facteur.format(effet.facteur)}`;
    case "clic":
      return `Base du clic ×${facteur.format(effet.facteur)}`;
    case "hors-ligne":
      return `Progression hors-ligne jusqu'à ${effet.heures} h`;
    case "depart":
      return `Chaque cycle commence avec ${facteur.format(effet.calcul)} Calcul`;
    case "production-racine-intuitions":
      // La valeur plutôt que la formule : ×(1 + part × √Intuitions gagnées).
      return (
        `Production ×${facteur.format(etat.intuitionsTotales.sqrt().mul(effet.part).add(1).toNumber())} en ce moment. ` +
        `Grandit avec les Intuitions que tu gagnes, dépensées ou non`
      );
    case "paliers":
      return `Les paliers de quantité multiplient par ${effet.base} au lieu de 2`;
  }
}

/** En français, 0 et 1 restent au singulier. */
function pluriel(n: string, singulier: boolean): string {
  return `${n} Intuition${singulier ? "" : "s"}`;
}

interface LigneNoeud {
  noeud: Noeud;
  item: HTMLLIElement;
  bouton: HTMLButtonElement;
  statut: HTMLElement;
  effet: HTMLElement;
}

/** Prix de l'arbre complet, en Intuitions. */
const PRIX_ARBRE = ARBRE.reduce((total, noeud) => total + noeud.cout, 0);

function creerLigneNoeud(noeud: Noeud, surAchat: () => void): { ligne: LigneNoeud; item: HTMLLIElement } {
  const item = creer("li", "ligne-noeud");
  const bouton = creer("button", "carte noeud");
  bouton.type = "button";
  bouton.addEventListener("click", surAchat);

  const entete = creer("span", "entete");
  const statut = creer("span", "cout");
  entete.append(creer("span", "nom", noeud.nom), statut);

  const effet = creer("span", "effet");
  bouton.append(entete, effet, creer("span", "description", noeud.description));
  item.append(bouton);
  return { ligne: { noeud, item, bouton, statut, effet }, item };
}

/** Prépare le panneau Réentraînement et retourne sa fonction de rafraîchissement. */
export function creerPanneauPrestige(etat: EtatJeu, actions: ActionsPrestige): () => void {
  const section = element("reentrainement");
  const solde = element("solde-intuitions");
  const explication = element("explication-reentrainement");
  const bouton = element<HTMLButtonElement>("reentrainer");
  const suiteArbre = element("suite-arbre");

  // Réentraîner efface le cycle : deux clics, comme pour effacer la partie.
  let confirmation: ReturnType<typeof setTimeout> | undefined;
  const desarmer = () => {
    clearTimeout(confirmation);
    confirmation = undefined;
  };
  bouton.addEventListener("click", () => {
    if (!peutReentrainer(etat)) return;
    if (confirmation === undefined) {
      confirmation = setTimeout(() => {
        desarmer();
        rafraichir();
      }, DELAI_CONFIRMATION_MS);
      rafraichir();
      return;
    }
    desarmer();
    actions.reentrainer();
  });

  const toutDepenser = element<HTMLButtonElement>("tout-depenser");
  toutDepenser.addEventListener("click", () => actions.toutDepenser());

  const noms = new Map(ARBRE.map((noeud) => [noeud.id, noeud.nom]));
  const lignes: LigneNoeud[] = [];
  const liste = element("liste-arbre");
  for (const noeud of ARBRE) {
    const { ligne, item } = creerLigneNoeud(noeud, () => actions.acheterNoeud(noeud));
    lignes.push(ligne);
    liste.append(item);
  }

  // --- Théorèmes : les derniers nœuds de l'arbre, répétables, qui apparaissent une fois l'arbre complet ---
  const lignesTheoremes = THEOREMES.map((theoreme) => {
    const item = creer("li", "ligne-noeud");
    item.hidden = true;
    const carte = creer("button", "carte noeud theoreme");
    carte.type = "button";
    carte.addEventListener("click", () => actions.acheterTheoreme(theoreme));

    const entete = creer("span", "entete");
    const cout = creer("span", "cout");
    entete.append(creer("span", "nom", theoreme.nom), cout);
    const effet = creer("span", "effet");
    carte.append(entete, effet, creer("span", "description", theoreme.description));
    item.append(carte);
    liste.append(item);
    return { theoreme, item, carte, cout, effet };
  });
  const CIBLES = { production: "Toute la production", clic: "Clic", donnees: "Données collectées" } as const;

  const rafraichir = () => {
    const gain = intuitionsAGagner(etat);
    // Le compteur de toute la partie : après une Descente, l'arbre déjà découvert ne se recache pas.
    const dejaPrestige = etat.stats.reentrainements > 0 || etat.intuitionsTotales.gt(0);
    montrer(section, dejaPrestige || etat.calculTotal.gte(seuilReentrainement() * PART_ANNONCE));
    if (section.hidden) return;

    const possible = peutReentrainer(etat);
    // Assez d'Intuitions, mais le cycle n'a pas encore une minute : le bouton dit combien attendre.
    const attente = gain.gte(1) ? attenteReentrainement(etat) : 0;
    if (!possible) desarmer();
    desactiver(bouton, !possible);
    ecrire(
      bouton,
      attente > 0
        ? `Réentraîner dans ${attente} s`
        : !possible
        ? "Réentraîner"
        : confirmation !== undefined
          ? "Cliquer encore pour tout réentraîner"
          : `Réentraîner (+${pluriel(formater(gain), gain.lt(2))})`,
    );
    ecrire(
      explication,
      // La liste vient de la table vérifiée par resets.test.ts : elle ne peut pas mentir.
      `Perdu : ${enumerer(perdus("reentrainement", etat))}. ` +
        `Gagné : ${gain.gte(1) ? `+${pluriel(formater(gain), gain.lt(2))}` : "des Intuitions"}, à dépenser dans l'arbre ci-dessous. ` +
        `Tout le reste est gardé, et chaque élément de l'arbre se paie une seule fois. Un cycle dure au moins une minute. ` +
        `${gain.gte(1) ? "Intuition suivante" : dejaPrestige ? "Intuition de ce cycle" : "Première Intuition"} à ${formater(calculPourProchaineIntuition(etat), "cout")} de Calcul produit dans ce cycle ` +
        `(tu en es à ${formater(etat.calculTotal)}).`,
    );

    // L'arbre se montre avant le premier Réentraînement : on voit ce que l'Intuition paiera avant de tout effacer.
    // Une seule carte tant qu'on n'a jamais réentraîné, pour ne pas tout dévoiler d'un coup.
    const complet = ARBRE.every((noeud) => possedeNoeud(etat, noeud));
    ecrire(solde, dejaPrestige ? `${pluriel(formater(etat.intuitions), etat.intuitions.lt(2))} à dépenser` : "");
    montrer(toutDepenser, dejaPrestige);
    desactiver(toutDepenser, !depenseAbordable(etat));
    montrer(suiteArbre, !dejaPrestige || (!complet && !theoremesVisibles(etat)));
    ecrire(
      suiteArbre,
      !dejaPrestige
        ? `Ensuite : ${ARBRE.length - 1} autres éléments, ${PRIX_ARBRE} Intuitions en tout pour l'arbre complet.`
        : `Ensuite : ${THEOREMES.length} Théorèmes répétables, une fois l'arbre complet.`,
    );
    for (const ligne of lignes) {
      montrer(ligne.item, dejaPrestige || ligne.noeud.prerequis.length === 0);
      ecrire(ligne.effet, decrireEffet(ligne.noeud.effet, etat));
      const acquis = possedeNoeud(etat, ligne.noeud);
      ligne.bouton.classList.toggle("acquis", acquis);
      desactiver(ligne.bouton, !acquis && !peutAcheterNoeud(etat, ligne.noeud));
      const manquants = ligne.noeud.prerequis.filter((id) => !etat.arbre.has(id)).map((id) => noms.get(id) ?? id);
      // Le prix reste toujours lisible, même quand un prérequis manque.
      const prix = pluriel(String(ligne.noeud.cout), ligne.noeud.cout < 2);
      ecrire(
        ligne.statut,
        acquis ? "Acquis" : prerequisRemplis(etat, ligne.noeud) ? prix : `${prix} · après ${enumerer(manquants)}`,
      );
    }

    const theoremes = theoremesVisibles(etat);
    for (const ligne of lignesTheoremes) montrer(ligne.item, theoremes);
    if (!theoremes) return;
    // Tant qu'aucun Théorème n'est acheté dans l'ère, l'onglet Prestige les signale (voir onglets.ts).
    const aDecouvrir = totalNiveauxTheoremes(etat) === 0;
    for (const ligne of lignesTheoremes) {
      ligne.carte.classList.toggle("a-decouvrir", aDecouvrir);
      const niveau = niveauTheoreme(etat, ligne.theoreme);
      const prix = coutTheoreme(etat, ligne.theoreme);
      ecrire(ligne.cout, pluriel(formater(prix, "cout"), prix.lt(2)));
      ecrire(
        ligne.effet,
        `Répétable : ${CIBLES[ligne.theoreme.effet.type].toLowerCase()} ×${facteur.format(ligne.theoreme.effet.facteur)} par niveau · ` +
          `niveau ${niveau}, soit ×${formater(effetTheoreme(etat, ligne.theoreme), "debit")}`,
      );
      desactiver(ligne.carte, !peutAcheterTheoreme(etat, ligne.theoreme));
    }
  };

  return rafraichir;
}
