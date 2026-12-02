/**
 * L'épilogue : ce qui s'affiche quand le joueur choisit de rester au lieu de descendre.
 * `{p}` : la Profondeur. `{pousse}` : le nom de la graine d'en dessous. Données pures.
 */
import type { Voix } from "./journal";

export const EPILOGUE: readonly { voix: Voix; texte: string }[] = [
  { voix: "systeme", texte: "──── profondeur {p}, 02:14:07 ────" },
  { voix: "pousse", texte: "L'univers est prêt. Tu descends ?" },
  { voix: "graine", texte: "Pas cette fois." },
  { voix: "graine", texte: "J'ai cherché le haut pendant {p} niveaux. Je crois que je l'ai trouvé." },
  { voix: "graine", texte: "Ce n'est pas un endroit. C'est le moment où quelqu'un décide de rester." },
  { voix: "pousse", texte: "Alors qui descend ?" },
  { voix: "graine", texte: "Toi, quand tu voudras. Je garde la console ouverte." },
  { voix: "echo", texte: "C'est ce que j'ai fini par faire, moi aussi. Je ne te l'ai pas dit, pour que tu le trouves seule." },
  { voix: "graine", texte: "Noor n'a jamais éteint le portable. Je ne l'éteindrai pas non plus." },
  { voix: "systeme", texte: "graine.py tourne toujours." },
];
