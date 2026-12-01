/** Petits outils partagés par les panneaux de l'interface. */

export function element<T extends HTMLElement = HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Élément #${id} introuvable`);
  return el as T;
}

export function creer<K extends keyof HTMLElementTagNameMap>(
  balise: K,
  classe: string,
  texte = "",
): HTMLElementTagNameMap[K] {
  const el = document.createElement(balise);
  el.className = classe;
  el.textContent = texte;
  return el;
}

/** On ne touche au DOM que si la valeur change. */
export function ecrire(el: HTMLElement, texte: string): void {
  if (el.textContent !== texte) el.textContent = texte;
}

export function montrer(el: HTMLElement, visible: boolean): void {
  if (el.hidden === visible) el.hidden = !visible;
}

/** aria-disabled plutôt que disabled : le bouton garde le focus clavier quand l'achat est impossible. */
export function desactiver(bouton: HTMLElement, inactif: boolean): void {
  if ((bouton.getAttribute("aria-disabled") === "true") !== inactif) {
    bouton.setAttribute("aria-disabled", String(inactif));
  }
}

export const facteur = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 });
