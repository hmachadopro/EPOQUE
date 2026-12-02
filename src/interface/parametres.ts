import type { Son } from "./son";

/**
 * Le panneau Paramètres : volume du son et thème clair ou sombre.
 * Ce sont des préférences de l'appareil, gardées à part de la sauvegarde.
 */
export type Theme = "systeme" | "clair" | "sombre";

const CLE_THEME = "epoques.theme";
/** Couleur de la barre du navigateur sur mobile, accordée au fond de chaque thème. */
const COULEUR_BARRE = { clair: "#f4f1e8", sombre: "#0b0f0c" } as const;

function lireTheme(): Theme {
  try {
    const brut = localStorage.getItem(CLE_THEME);
    return brut === "clair" || brut === "sombre" ? brut : "systeme";
  } catch {
    return "systeme";
  }
}

function ecrireTheme(theme: Theme): void {
  try {
    if (theme === "systeme") localStorage.removeItem(CLE_THEME);
    else localStorage.setItem(CLE_THEME, theme);
  } catch {
    // Sans stockage, le réglage vaut pour cette visite seulement.
  }
}

export function creerParametres(son: Son): void {
  // --- Volume ---
  const curseur = document.getElementById("volume") as HTMLInputElement | null;
  const valeur = document.getElementById("valeur-volume");
  if (!curseur || !valeur) throw new Error("Réglage du volume introuvable");

  const afficherVolume = () => {
    const volume = son.volume();
    curseur.value = String(volume);
    valeur.textContent = volume === 0 ? "coupé" : `${volume} %`;
  };
  // Pendant le glissement, on règle sans bruit ; au relâchement, une note donne à entendre le résultat.
  curseur.addEventListener("input", () => {
    son.reglerVolume(Number(curseur.value));
    afficherVolume();
  });
  curseur.addEventListener("change", () => son.jouer("achat"));
  afficherVolume();

  // --- Thème ---
  const boutons = [...document.querySelectorAll<HTMLButtonElement>("#choix-theme button")];
  const metaCouleur = document.getElementById("couleur-theme");
  const systemeClair = window.matchMedia("(prefers-color-scheme: light)");
  let theme = lireTheme();

  const appliquer = () => {
    const effectif = theme === "systeme" ? (systemeClair.matches ? "clair" : "sombre") : theme;
    // La feuille de style lit cet attribut : il est toujours posé, même pour « Système ».
    document.documentElement.dataset.theme = effectif;
    metaCouleur?.setAttribute("content", COULEUR_BARRE[effectif]);
    for (const bouton of boutons) bouton.setAttribute("aria-pressed", String(bouton.dataset.theme === theme));
  };

  for (const bouton of boutons) {
    bouton.addEventListener("click", () => {
      theme = (bouton.dataset.theme as Theme | undefined) ?? "systeme";
      ecrireTheme(theme);
      appliquer();
    });
  }
  // En mode « Système », on suit le réglage de l'appareil s'il change en cours de partie.
  systemeClair.addEventListener("change", appliquer);
  appliquer();
}
