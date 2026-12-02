/**
 * Panneaux repliables : la page compte jusqu'à dix panneaux, chacun peut se réduire à son titre.
 * Le choix est une préférence de l'appareil, gardée à part de la sauvegarde.
 */
const CLE = "epoques.replis";

function lire(): Set<string> {
  try {
    const brut: unknown = JSON.parse(localStorage.getItem(CLE) ?? "[]");
    return new Set(Array.isArray(brut) ? brut.filter((id): id is string => typeof id === "string") : []);
  } catch {
    return new Set();
  }
}

function ecrire(replies: Set<string>): void {
  try {
    localStorage.setItem(CLE, JSON.stringify([...replies]));
  } catch {
    // Sans stockage, les replis valent pour cette visite seulement.
  }
}

/** Ajoute à chaque panneau un bouton qui le replie ou le déplie. */
export function installerReplis(): void {
  const replies = lire();
  for (const section of document.querySelectorAll<HTMLElement>("#panneaux > section")) {
    const entete = section.querySelector<HTMLElement>(":scope > .entete-section");
    const titre = entete?.querySelector("h2");
    if (!entete || !titre || !section.id) continue;

    const bouton = document.createElement("button");
    bouton.type = "button";
    bouton.className = "repli";

    const appliquer = () => {
      const replie = replies.has(section.id);
      section.classList.toggle("replie", replie);
      bouton.setAttribute("aria-expanded", String(!replie));
      bouton.textContent = replie ? "+" : "−";
      bouton.setAttribute("aria-label", `${replie ? "Déplier" : "Replier"} le panneau ${titre.textContent ?? ""}`);
    };

    bouton.addEventListener("click", () => {
      if (replies.has(section.id)) replies.delete(section.id);
      else replies.add(section.id);
      ecrire(replies);
      appliquer();
    });

    entete.append(bouton);
    appliquer();
  }
}
