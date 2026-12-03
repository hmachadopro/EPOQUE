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
import {
  calculPourProchaineIntuition,
  intuitionsAGagner,
  peutAcheterNoeud,
  possedeNoeud,
  prerequisRemplis,
  seuilReentrainement,
} from "../noyau/prestige";
import { creer, desactiver, ecrire, element, facteur, montrer } from "./dom";
import { formater } from "./format";

export interface ActionsPrestige {
  reentrainer: () => void;
  acheterNoeud: (noeud: Noeud) => void;
  acheterTheoreme: (theoreme: Theoreme) => void;
}

const DELAI_CONFIRMATION_MS = 4000;
/** Le panneau s'annonce quand le cycle atteint cette part du seuil. */
const PART_ANNONCE = 0.1;

function decrireEffet(effet: EffetNoeud): string {
  switch (effet.type) {
    case "production":
      return `Toute la production ×${facteur.format(effet.facteur)}`;
    case "clic":
      return `Clic ×${facteur.format(effet.facteur)}`;
    case "hors-ligne":
      return `Progression hors-ligne jusqu'à ${effet.heures} h`;
    case "depart":
      return `Chaque cycle commence avec ${facteur.format(effet.calcul)} Calcul`;
    case "production-racine-intuitions":
      return `Production ×(1 + ${facteur.format(effet.part)} × √Intuitions gagnées dans l'ère)`;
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
  bouton: HTMLButtonElement;
  statut: HTMLElement;
}

function creerLigneNoeud(noeud: Noeud, surAchat: () => void): { ligne: LigneNoeud; item: HTMLLIElement } {
  const item = creer("li", "ligne-noeud");
  const bouton = creer("button", "carte noeud");
  bouton.type = "button";
  bouton.addEventListener("click", surAchat);

  const entete = creer("span", "entete");
  const statut = creer("span", "cout");
  entete.append(creer("span", "nom", noeud.nom), statut);

  bouton.append(entete, creer("span", "effet", decrireEffet(noeud.effet)), creer("span", "description", noeud.description));
  item.append(bouton);
  return { ligne: { noeud, bouton, statut }, item };
}

/** Prépare le panneau Réentraînement et retourne sa fonction de rafraîchissement. */
export function creerPanneauPrestige(etat: EtatJeu, actions: ActionsPrestige): () => void {
  const section = element("reentrainement");
  const solde = element("solde-intuitions");
  const explication = element("explication-reentrainement");
  const bouton = element<HTMLButtonElement>("reentrainer");
  const zoneArbre = element("zone-arbre");

  // Réentraîner efface le cycle : deux clics, comme pour effacer la partie.
  let confirmation: ReturnType<typeof setTimeout> | undefined;
  const desarmer = () => {
    clearTimeout(confirmation);
    confirmation = undefined;
  };
  bouton.addEventListener("click", () => {
    if (intuitionsAGagner(etat).lt(1)) return;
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
    const dejaPrestige = etat.reentrainements > 0 || etat.intuitionsTotales.gt(0);
    montrer(section, dejaPrestige || etat.calculTotal.gte(seuilReentrainement() * PART_ANNONCE));
    if (section.hidden) return;

    const possible = gain.gte(1);
    if (!possible) desarmer();
    desactiver(bouton, !possible);
    ecrire(
      bouton,
      !possible
        ? "Réentraîner"
        : confirmation !== undefined
          ? "Cliquer encore pour tout réentraîner"
          : `Réentraîner (+${pluriel(formater(gain), gain.lt(2))})`,
    );
    ecrire(
      explication,
      `Efface le Calcul, le matériel et les améliorations. Le journal, les Intuitions et l'arbre restent. ` +
        `${possible ? "Intuition suivante" : etat.reentrainements === 0 ? "Première Intuition" : "Intuition de ce cycle"} à ${formater(calculPourProchaineIntuition(etat), "cout")} Calcul cumulé ` +
        `(tu en es à ${formater(etat.calculTotal)}).`,
    );

    montrer(zoneArbre, dejaPrestige);
    if (!dejaPrestige) return;
    ecrire(solde, `${pluriel(formater(etat.intuitions), etat.intuitions.lt(2))} à dépenser`);
    for (const ligne of lignes) {
      const acquis = possedeNoeud(etat, ligne.noeud);
      ligne.bouton.classList.toggle("acquis", acquis);
      desactiver(ligne.bouton, !acquis && !peutAcheterNoeud(etat, ligne.noeud));
      const manquants = ligne.noeud.prerequis.filter((id) => !etat.arbre.has(id)).map((id) => noms.get(id) ?? id);
      ecrire(
        ligne.statut,
        acquis
          ? "Acquis"
          : !prerequisRemplis(etat, ligne.noeud)
            ? `Demande : ${manquants.join(", ")}`
            : pluriel(String(ligne.noeud.cout), ligne.noeud.cout < 2),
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
