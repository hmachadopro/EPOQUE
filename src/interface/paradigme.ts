import { type Architecture, ARCHITECTURES, type EffetArchitecture } from "../contenu/architectures";
import type { EtatJeu } from "../noyau/etat";
import {
  architectureActive,
  attenteParadigme,
  intuitionsPourProchainParadigme,
  paradigmesAGagner,
  paradigmeVisible,
  peutChangerDeParadigme,
} from "../noyau/paradigme";
import { perdus } from "../noyau/resets";
import { creer, desactiver, ecrire, element, enumerer, facteur, montrer } from "./dom";
import { formater } from "./format";

export interface ActionsParadigme {
  changer: (idArchitecture: string) => void;
}

const DELAI_CONFIRMATION_MS = 4000;

function decrireEffet(effet: EffetArchitecture): string {
  switch (effet.type) {
    case "attention":
      return `+${facteur.format(effet.parExemplaire * 100)} % de production par exemplaire de matériel possédé, par Paradigme`;
    case "recurrence":
      return (
        `+${facteur.format(effet.parMinute * 100)} % de production par minute passée dans le cycle, par Paradigme ` +
        `(jusqu'à ${effet.plafondMinutes / 60} h)`
      );
    case "diffusion":
      return (
        `+${facteur.format(effet.intuitions * 100)} % d'Intuitions gagnées par Paradigme, ` +
        `et chaque clic rapporte ${facteur.format(effet.clic * 100)} % de la production par seconde, par Paradigme`
      );
  }
}

/** En français, 0 et 1 restent au singulier. */
function pluriel(n: string, singulier: boolean): string {
  return `${n} Paradigme${singulier ? "" : "s"}`;
}

interface LigneArchitecture {
  architecture: Architecture;
  bouton: HTMLButtonElement;
  statut: HTMLElement;
}

/** Prépare le panneau Changement de paradigme (acte IV) et retourne sa fonction de rafraîchissement. */
export function creerPanneauParadigme(etat: EtatJeu, actions: ActionsParadigme): () => void {
  const section = element("paradigme");
  const solde = element("solde-paradigmes");
  const explication = element("explication-paradigme");
  const bouton = element<HTMLButtonElement>("changer-paradigme");

  /** Architecture retenue pour le prochain changement. Réglage d'interface, non sauvegardé. */
  let choisie: string | null = null;
  const choix = () => choisie ?? etat.architecture ?? ARCHITECTURES[0].id;

  let confirmation: ReturnType<typeof setTimeout> | undefined;
  const desarmer = () => {
    clearTimeout(confirmation);
    confirmation = undefined;
  };

  const lignes: LigneArchitecture[] = [];
  const liste = element("liste-architectures");
  for (const architecture of ARCHITECTURES) {
    const item = creer("li", "ligne-architecture");
    const carte = creer("button", "carte architecture");
    carte.type = "button";
    carte.addEventListener("click", () => {
      choisie = architecture.id;
      desarmer();
      rafraichir();
    });

    const entete = creer("span", "entete");
    const statut = creer("span", "cout");
    entete.append(creer("span", "nom", architecture.nom), statut);
    carte.append(
      entete,
      creer("span", "effet", decrireEffet(architecture.effet)),
      creer("span", "description", `${architecture.description} ${architecture.style}.`),
    );
    item.append(carte);
    liste.append(item);
    lignes.push({ architecture, bouton: carte, statut });
  }

  // Deux clics, comme le Réentraînement : ce changement efface bien davantage.
  bouton.addEventListener("click", () => {
    if (paradigmesAGagner(etat).lt(1)) return;
    if (confirmation === undefined) {
      confirmation = setTimeout(() => {
        desarmer();
        rafraichir();
      }, DELAI_CONFIRMATION_MS);
      rafraichir();
      return;
    }
    desarmer();
    const adoptee = choix();
    choisie = null;
    actions.changer(adoptee);
  });

  const rafraichir = () => {
    montrer(section, paradigmeVisible(etat));
    if (section.hidden) return;

    const gain = paradigmesAGagner(etat);
    const possible = peutChangerDeParadigme(etat);
    // Assez d'Intuitions, mais l'ère n'a pas encore deux minutes : le bouton dit combien attendre.
    const attente = gain.gte(1) ? attenteParadigme(etat) : 0;
    if (!possible) desarmer();
    const retenue = ARCHITECTURES.find((architecture) => architecture.id === choix()) ?? ARCHITECTURES[0];

    ecrire(solde, etat.paradigmes.gt(0) ? pluriel(formater(etat.paradigmes), etat.paradigmes.lt(2)) : "");
    desactiver(bouton, !possible);
    ecrire(
      bouton,
      attente > 0
        ? `Changer de paradigme dans ${attente} s`
        : !possible
        ? "Changer de paradigme"
        : confirmation !== undefined
          ? `Cliquer encore pour tout effacer et adopter « ${retenue.nom} »`
          : `Changer de paradigme (+${pluriel(formater(gain), gain.lt(2))}, « ${retenue.nom} »)`,
    );
    ecrire(
      explication,
      // La liste vient de la table vérifiée par resets.test.ts : elle ne peut pas mentir.
      `Perdu : ${enumerer(perdus("paradigme", etat))}. ` +
        `Gagné : ${gain.gte(1) ? `+${pluriel(formater(gain), gain.lt(2))}` : "des Paradigmes"} et l'architecture choisie. ` +
        `Tout le reste est gardé, l'arbre d'Intuitions compris. Une ère dure au moins deux minutes. ` +
        `Chaque Paradigme ajoute +100 % de production, et renforce l'architecture que tu adoptes. ` +
        `${gain.gte(1) ? "Paradigme suivant" : "Premier Paradigme"} à ${formater(intuitionsPourProchainParadigme(etat), "cout")} ` +
        `Intuitions gagnées dans l'ère (tu en es à ${formater(etat.intuitionsTotales)}).`,
    );

    const active = architectureActive(etat);
    for (const ligne of lignes) {
      const estRetenue = ligne.architecture.id === retenue.id;
      const estActive = ligne.architecture.id === active?.id;
      ligne.bouton.setAttribute("aria-pressed", String(estRetenue));
      ecrire(
        ligne.statut,
        estActive && estRetenue ? "Active, conservée" : estActive ? "Active" : estRetenue ? "Prochaine" : "",
      );
    }
  };

  return rafraichir;
}
