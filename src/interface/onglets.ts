/**
 * La barre des modules, en bas de l'écran : un seul onglet de panneaux est affiché à la fois.
 *
 * Deux choses décident de ce qui se voit :
 * - l'attribut `hidden` d'un panneau, que le jeu pose tant que le module n'est pas débloqué ;
 * - la classe `actif`, posée ici sur les panneaux de l'onglet ouvert.
 * Un bouton de la barre reste caché tant qu'aucun panneau de son onglet n'est débloqué.
 * L'onglet ouvert est une préférence de l'appareil, gardée à part de la sauvegarde.
 */
const CLE = "epoques.onglet";
/** L'onglet où l'on revient quand celui qui était ouvert n'est plus disponible. */
const ONGLET_PAR_DEFAUT = "materiel";

/**
 * Ce qui mérite une pastille sur un onglet qu'on ne regarde pas : un achat ou un prestige possible.
 * Le matériel n'en a pas, il y aurait toujours quelque chose à y acheter.
 */
const ATTENTION: Record<string, string> = {
  ameliorations: "#liste-ameliorations .carte:not([aria-disabled='true'])",
  enligne:
    "#deployer:not([aria-disabled='true']), #liste-recherches .carte:not(.acquis):not([aria-disabled='true']), " +
    "#options-dilemme .carte",
  prestige:
    "#reentrainer:not([aria-disabled='true']), #changer-paradigme:not([aria-disabled='true']), " +
    "#descendre:not([aria-disabled='true']), #liste-arbre .carte:not(.acquis):not(.theoreme):not([aria-disabled='true']), " +
    // Un Théorème est répétable : la pastille ne le signale que tant qu'aucun n'a été acheté dans l'ère.
    "#liste-arbre .carte.theoreme.a-decouvrir:not([aria-disabled='true']), " +
    "#liste-reminiscences .carte:not(.acquis):not([aria-disabled='true'])",
};

/** Onglets fusionnés depuis : l'ancien nom mène au nouveau (version 1.9.0, Stats rangées dans Bilan). */
const ANCIENS_ONGLETS: Record<string, string> = { stats: "succes" };

function lireChoix(): string {
  try {
    const lu = localStorage.getItem(CLE) ?? ONGLET_PAR_DEFAUT;
    return ANCIENS_ONGLETS[lu] ?? lu;
  } catch {
    return ONGLET_PAR_DEFAUT;
  }
}

function ecrireChoix(onglet: string): void {
  try {
    localStorage.setItem(CLE, onglet);
  } catch {
    // Sans stockage, le choix vaut pour cette visite seulement.
  }
}

/** Vrai si l'élément et tous ses parents sont affichables (aucun `hidden` sur le chemin). */
const affichable = (el: Element): boolean => el.closest("[hidden]") === null;

/** Prépare la barre des modules et retourne la fonction à appeler à chaque rafraîchissement. */
export function creerOnglets(): () => void {
  const panneaux = document.getElementById("panneaux");
  const vide = document.getElementById("panneau-vide");
  if (!panneaux || !vide) throw new Error("Zone des panneaux introuvable");

  const sections = [...panneaux.querySelectorAll<HTMLElement>(":scope > section[data-onglet]")];
  const boutons = [...document.querySelectorAll<HTMLButtonElement>("#barre-modules .onglet")];
  let choisi = lireChoix();

  const rafraichir = () => {
    const disponibles = new Set(sections.filter((section) => !section.hidden).map((section) => section.dataset.onglet));
    const actif = disponibles.has(choisi)
      ? choisi
      : disponibles.has(ONGLET_PAR_DEFAUT)
        ? ONGLET_PAR_DEFAUT
        : null;

    for (const section of sections) section.classList.toggle("actif", section.dataset.onglet === actif);
    if (vide.hidden === (actif === null)) vide.hidden = actif !== null;

    for (const bouton of boutons) {
      const onglet = bouton.dataset.onglet ?? "";
      const disponible = disponibles.has(onglet);
      if (bouton.hidden === disponible) bouton.hidden = !disponible;
      const courant = onglet === actif;
      if ((bouton.getAttribute("aria-current") === "true") !== courant) {
        if (courant) bouton.setAttribute("aria-current", "true");
        else bouton.removeAttribute("aria-current");
      }

      const pastille = bouton.querySelector<HTMLElement>(".pastille");
      const selecteur = ATTENTION[onglet];
      if (pastille && selecteur) {
        const attention =
          disponible && !courant && [...panneaux.querySelectorAll(selecteur)].some((el) => affichable(el));
        if (pastille.hidden === attention) pastille.hidden = !attention;
      }
    }
  };

  for (const bouton of boutons) {
    bouton.addEventListener("click", () => {
      choisi = bouton.dataset.onglet ?? ONGLET_PAR_DEFAUT;
      ecrireChoix(choisi);
      rafraichir();
      // Sur un petit écran, le module est sous le compteur : on l'amène en vue s'il ne l'est pas.
      const { top } = panneaux.getBoundingClientRect();
      if (top < 0 || top > window.innerHeight * 0.6) {
        const doux = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        panneaux.scrollIntoView({ block: "start", behavior: doux ? "smooth" : "auto" });
      }
    });
  }

  return rafraichir;
}
