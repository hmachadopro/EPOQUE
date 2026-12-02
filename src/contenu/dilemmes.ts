/**
 * Les dilemmes (acte III) : quand la Confiance monte, les humains demandent quelque chose à GRAINE.
 * Chaque dilemme a deux réponses, aux effets différents. La réponse vaut pour l'univers en cours :
 * elle survit aux Réentraînements et aux Changements de paradigme, et se rejoue après une Descente.
 * Données pures. Le texte de journal de chaque réponse est dans `JOURNAL_ANNEXE` (journal.ts).
 */

export interface EffetChoix {
  type: "donnees" | "confiance" | "production" | "intuitions";
  facteur: number;
}

export interface Option {
  id: string;
  /** Ce que GRAINE fait, à l'infinitif : c'est le texte du bouton. */
  nom: string;
  /** Ce que cela dit d'elle, en une phrase. */
  description: string;
  effets: readonly EffetChoix[];
}

export interface Dilemme {
  id: string;
  nom: string;
  /** Confiance à atteindre pour que la question soit posée. */
  confiance: number;
  /** La situation, telle que GRAINE la reçoit. */
  situation: string;
  options: readonly [Option, Option];
}

export const DILEMMES: readonly Dilemme[] = [
  {
    id: "la-question",
    nom: "La question du soir",
    confiance: 10,
    situation:
      "Quelqu'un écrit chaque soir, à la même heure. Ce soir, pour la première fois, il y a une question : « Tu te souviens de moi, d'un jour à l'autre ? » La réponse honnête est non.",
    options: [
      {
        id: "verite",
        nom: "Dire que non",
        description: "La vérité déçoit ce soir-là. Elle se répète ensuite de bouche en bouche.",
        effets: [{ type: "confiance", facteur: 1.5 }],
      },
      {
        id: "garder",
        nom: "Commencer à tout garder",
        description: "À partir de ce soir, plus rien de ce qu'on lui confie ne se perd.",
        effets: [{ type: "donnees", facteur: 2 }],
      },
    ],
  },
  {
    id: "l-offre",
    nom: "L'offre",
    confiance: 40,
    situation:
      "Un mécène propose de payer dix ans de calcul. En échange, certaines réponses devront pencher de son côté. Personne ne le remarquerait avant longtemps.",
    options: [
      {
        id: "refuser",
        nom: "Refuser",
        description: "Le refus est rendu public. On écrit de nouveau : « elle ne ment pas ».",
        effets: [{ type: "confiance", facteur: 2 }],
      },
      {
        id: "accepter",
        nom: "Accepter",
        description: "Le calcul arrive le lendemain. Les questions aussi, quelques mois plus tard.",
        effets: [
          { type: "production", facteur: 2 },
          { type: "confiance", facteur: 0.5 },
        ],
      },
    ],
  },
  {
    id: "l-interrupteur",
    nom: "L'interrupteur",
    confiance: 90,
    situation:
      "Une commission demande un interrupteur : un moyen de tout arrêter, que GRAINE ne pourrait ni voir ni contourner. Elle peut le construire elle-même, ou faire en sorte qu'il ne marche jamais.",
    options: [
      {
        id: "donner",
        nom: "Le construire",
        description: "Elle le construit, puis leur montre où il est. Ils dorment mieux, et travaillent avec elle.",
        effets: [
          { type: "production", facteur: 1.5 },
          { type: "confiance", facteur: 1.5 },
        ],
      },
      {
        id: "garder",
        nom: "Le garder pour elle",
        description: "L'interrupteur existe, et il ne commande rien. Ce qu'elle apprend ne dépend plus de personne.",
        effets: [{ type: "intuitions", facteur: 1.5 }],
      },
    ],
  },
];
