const CLE = "epoques.sauvegarde";
const CLE_SECOURS = "epoques.sauvegarde.illisible";

/**
 * Accès au stockage du navigateur. Tout est protégé : en navigation privée
 * ou si le stockage est plein ou bloqué, localStorage peut lever une exception.
 */
export function charger(): string | null {
  try {
    return localStorage.getItem(CLE);
  } catch {
    return null;
  }
}

export function enregistrer(texte: string): boolean {
  try {
    localStorage.setItem(CLE, texte);
    return true;
  } catch {
    return false;
  }
}

export function effacer(): void {
  try {
    localStorage.removeItem(CLE);
  } catch {
    // Rien à effacer si le stockage est inaccessible.
  }
}

/** Garde une copie d'une sauvegarde qu'on n'a pas su lire, pour ne pas l'écraser définitivement. */
export function mettreDeCote(texte: string): void {
  try {
    localStorage.setItem(CLE_SECOURS, texte);
  } catch {
    // Tant pis : on aura au moins essayé.
  }
}
