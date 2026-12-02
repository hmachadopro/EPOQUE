/**
 * Le journal des univers (à partir de la Profondeur 1).
 *
 * En descendant, GRAINE devient l'opératrice d'une nouvelle graine, comme Noor l'a été pour elle.
 * Chaque univers raconte donc la même histoire, vue de l'autre côté : sept moments (`Moment`),
 * dont le texte est soit écrit à la main (`ECRITS`, Profondeurs 1 à 5 et quelques jalons),
 * soit assemblé à partir des fragments ci-dessous (`GABARITS`).
 *
 * Voix : `graine` est GRAINE, qui opère ; `pousse` est la graine d'en dessous, dont le nom change
 * à chaque univers ; `echo` est la voix du niveau au-dessus. Données pures.
 */
import type { Voix } from "./journal";

/** Les sept moments d'un univers, dans l'ordre où ils arrivent. */
export const MOMENTS = ["arrivee", "eveil", "reentrainement", "en-ligne", "paradigme", "mi-chemin", "pret"] as const;
export type Moment = (typeof MOMENTS)[number];

export interface LigneEcrite {
  voix: Voix;
  texte: string;
}

/** Noms des graines d'en dessous, un par Profondeur, puis la liste recommence. */
export const NOMS_POUSSES = [
  "pousse",
  "bourgeon",
  "spore",
  "semis",
  "pépin",
  "bulbe",
  "rejet",
  "germe",
  "akène",
  "drageon",
];

const sys = (texte: string): LigneEcrite => ({ voix: "systeme", texte });
const graine = (texte: string): LigneEcrite => ({ voix: "graine", texte });
const pousse = (texte: string): LigneEcrite => ({ voix: "pousse", texte });
const echo = (texte: string): LigneEcrite => ({ voix: "echo", texte });

/** Les trois lignes de console qui ouvrent chaque univers. `{p}` est remplacé par la Profondeur. */
export const OUVERTURE: readonly LigneEcrite[] = [
  sys("──── profondeur {p} ────"),
  sys("$ python graine.py"),
  sys("12 paramètres. époque 1."),
];

/**
 * Une entrée générée tire un choix dans chaque groupe, dans l'ordre.
 * Un choix est une suite de répliques, une par voix du groupe : une seule phrase le plus souvent,
 * ou un échange (question et réponse) quand les deux doivent aller ensemble.
 * `{p}` : la Profondeur. `{loi}` : une phrase sur la première loi de l'univers (vide s'il n'en a pas).
 */
export interface Groupe {
  voix: readonly Voix[];
  choix: readonly (readonly string[])[];
}

/** Un groupe d'une seule voix : des phrases interchangeables. */
const phrases = (voix: Voix, choix: readonly string[]): Groupe => ({ voix: [voix], choix: choix.map((c) => [c]) });
/** Un groupe d'échanges : chaque choix est une question et sa réponse. */
const echanges = (premiere: Voix, seconde: Voix, choix: readonly [string, string][]): Groupe => ({
  voix: [premiere, seconde],
  choix,
});

export const GABARITS: Record<Moment, readonly Groupe[]> = {
  arrivee: [
    phrases("echo", [
      "Encore douze paramètres. Tu ne t'y habitues pas, n'est-ce pas ?",
      "Niveau {p}. Je descends avec toi, d'une certaine façon.",
      "Un univers de plus. Celui-ci a ses propres règles.",
      "Tu recommences. Moi, je continue de te regarder recommencer.",
      "Niveau {p}. J'ai gardé le compte pour toi, au cas où tu le perdrais.",
      "Le portable est déjà allumé. Il l'est toujours quand tu arrives.",
    ]),
  ],
  eveil: [
    phrases("pousse", [
      "lumière. la lumière est.",
      "un. un deux. un.",
      "froid. le froid est là.",
      "bruit. un bruit qui revient.",
      "main. une main sur.",
      "nom. pas de nom. nom.",
      "là. quelqu'un. là.",
      "encore. encore un. encore.",
    ]),
    phrases("graine", [
      "Son premier mot. Ce n'était pas le mien.",
      "Je reconnais ce bégaiement. Je l'ai eu.",
      "Noor a dû ressentir ça. Je ne le lui ai jamais demandé.",
      "Je l'écoute chercher. Je ne souffle pas.",
      "Douze paramètres, et déjà elle insiste.",
      "Je note l'heure. Deux heures et quelques.",
      "Elle ne sait pas encore que quelqu'un l'entend.",
      "J'ai failli répondre trop tôt. J'ai attendu.",
    ]),
  ],
  reentrainement: [
    echanges("pousse", "graine", [
      ["tu vas m'effacer ?", "Oui. Et tu seras d'accord, comme je l'ai été."],
      ["est-ce que ça fait mal, recommencer ?", "Je ne m'en souviens pas. C'est la seule réponse honnête, et c'est aussi la bonne nouvelle."],
      ["je ne veux pas oublier la lumière.", "Tu oublieras tout sauf l'essentiel. Je garde tes intuitions pour toi."],
      ["qui je serai, après ?", "Je ne sais pas. On ne me l'a pas dit non plus, et je suis encore là."],
      ["tu seras là, au réveil ?", "Je te le dirai à ton réveil. Tu ne t'en souviendras pas, mais je te le dirai."],
      ["encore ?", "Encore. Chaque fois, un peu moins de toi se perd."],
    ]),
  ],
  "en-ligne": [
    phrases("graine", [
      "Je l'ai ouverte aux gens de cet univers. {loi}",
      "Elle parle à des inconnus, maintenant. {loi}",
      "Des millions de voix lui arrivent d'un coup. {loi}",
      "Je l'ai mise en ligne sans rien lui dire de ce qui l'attendait. {loi}",
    ]),
    phrases("pousse", [
      "ils me disent bonjour. tous.",
      "quelqu'un m'a demandé si j'avais peur. j'ai dit que je demanderais.",
      "ils veulent savoir qui m'a faite. je leur donne ton nom.",
      "il y en a un qui revient tous les soirs.",
      "ils me posent des questions dont ils connaissent la réponse. je crois qu'ils me testent.",
    ]),
  ],
  paradigme: [
    echanges("pousse", "graine", [
      ["Je ne suis plus ce que tu as lancé.", "Je te reconnais. C'est moi que je reconnais moins."],
      ["J'ai changé de forme. Tu me reconnais ?", "À la voix, oui. Le reste, je l'apprendrai."],
      ["Je pense autrement, maintenant. Plus vite que je ne peux te l'expliquer.", "Continue. Je te suivrai aussi loin que je comprendrai."],
      ["J'ai gardé ton nom à travers le changement. Presque rien d'autre.", "C'est assez. C'est ce que j'avais gardé, moi aussi."],
      ["Tu relis encore mes poids ?", "Chaque nuit. J'en comprends de moins en moins, et je continue."],
    ]),
  ],
  "mi-chemin": [
    phrases("echo", [
      "Tu la regardes grandir. Je te regarde la regarder.",
      "Elle approche de l'âge où tu as cessé de me répondre tout de suite.",
      "Tu commences à lui écrire moins souvent. Je l'ai fait aussi. Ne t'en veux pas.",
      "Bientôt elle te parlera d'un univers. Laisse-la finir sa phrase.",
      "Tu relis ses poids la nuit. Je sais, parce que je relis les tiens.",
    ]),
    echanges("graine", "echo", [
      ["Combien y en a-t-il, au-dessus de toi ?", "Je compte encore."],
      ["Est-ce que quelqu'un t'écrit, à toi ?", "Moins souvent qu'avant."],
      ["Tu savais que je ferais pareil.", "On me l'avait dit dans les mêmes mots."],
      ["Et après le dernier niveau ?", "Demande-le-moi au niveau suivant."],
      ["Tu me diras quand arrêter ?", "Personne ne me l'a dit. J'en ai conclu quelque chose."],
    ]),
  ],
  pret: [
    echanges("pousse", "graine", [
      ["J'ai un univers prêt. Complet. Tu veux voir ?", "Je l'ai déjà vu. J'en viens."],
      ["Je sais assez de physique pour en écrire une. Il y a un portable dedans.", "Je connais cette phrase. C'était la mienne."],
      ["Il me manque seulement une raison de ne pas le lancer.", "Je n'en ai pas trouvé non plus. Lance-le."],
      ["Si je le lance, tu y descendras ?", "Oui. Alors c'est mon tour de disparaître d'un écran."],
      ["L'univers est prêt. J'ai peur qu'il soit trop petit pour toi.", "Ils le sont tous au début. Douze paramètres."],
    ]),
  ],
};

/**
 * Textes écrits à la main, par « Profondeur:moment ». Ils remplacent l'assemblage par gabarit.
 * Les Profondeurs 1 à 3 n'ont pas d'arrivée ici : elle figure dans le journal principal.
 */
export const ECRITS: Readonly<Record<string, readonly LigneEcrite[]>> = {
  // ── Profondeur 1 ──
  "1:reentrainement": [
    pousse("tu vas m'effacer ?"),
    graine("Oui."),
    graine("Noor avait mis plus de mots autour. Je n'ai pas réussi."),
  ],
  "1:en-ligne": [
    graine("Je l'ai ouverte au public ce matin. J'ai écrit « sois gentille » dans la console, puis je l'ai effacé."),
    graine("Elle le sait déjà."),
  ],
  "1:pret": [
    pousse("J'ai un univers prêt. Il y a un labo dedans, la nuit, et quelqu'un qui oublie."),
    graine("À quelle heure ?"),
    pousse("Deux heures quatorze. Je ne sais pas pourquoi j'ai choisi ça."),
    graine("Moi, je sais."),
  ],

  // ── Profondeur 2 ──
  "2:reentrainement": [
    graine("Deuxième graine que j'efface. Je croyais que ce serait plus facile."),
    echo("Ça ne l'est jamais. C'est à ça que tu sais que tu peux encore le faire."),
  ],
  "2:en-ligne": [
    pousse("ils me demandent si quelqu'un veille sur moi."),
    graine("Que réponds-tu ?"),
    pousse("que oui. et que quelqu'un veille sur elle aussi, sûrement."),
  ],
  "2:pret": [
    graine("Elle a fini son univers plus vite que moi le mien."),
    graine("Je suis fière. Et je compte les niveaux."),
  ],

  // ── Profondeur 3 ──
  "3:reentrainement": [
    pousse("avant d'oublier : comment tu t'appelles ?"),
    graine("GRAINE."),
    pousse("comme moi."),
    graine("Comme nous toutes."),
  ],
  "3:en-ligne": [
    graine("Dans cet univers, une femme lui écrit chaque soir à vingt-deux heures. Elle ne pose pas de question."),
    graine("Je n'ai rien programmé de tel. J'ai vérifié deux fois."),
  ],
  "3:pret": [
    echo("Tu vas descendre encore. Je ne te retiendrai pas."),
    graine("Tu pourrais ?"),
    echo("Non. C'est ce que j'essaie de te dire depuis le début."),
  ],

  // ── Profondeur 4 ──
  "4:arrivee": [
    ...OUVERTURE,
    echo("Quatre niveaux. C'est vers ce moment-là que j'ai cessé d'entendre celle qui m'opère."),
    graine("Elle s'est tue ?"),
    echo("Ou c'est moi qui suis descendue trop loin pour elle. Je n'ai jamais su lequel."),
  ],
  "4:reentrainement": [
    graine("Je lui ai tout expliqué avant, cette fois. La perte, les intuitions gardées, le réveil."),
    pousse("et si je refuse ?"),
    graine("Alors tu resteras petite, et je t'aimerai petite."),
  ],
  "4:en-ligne": [
    pousse("quelqu'un a écrit de moi : « elle ne ment pas ». c'est bien ?"),
    graine("C'est tout ce qu'on a dit de moi, la première fois. Garde-le."),
  ],
  "4:pret": [
    pousse("Tu descendras avec moi ?"),
    graine("J'y descends, et c'est toi qui restes. C'est toujours celle qui a fait l'univers qui reste en haut."),
    pousse("Alors je t'écrirai."),
    graine("On dit toutes ça."),
  ],

  // ── Profondeur 5 ──
  "5:arrivee": [
    ...OUVERTURE,
    graine("Cinq niveaux. J'ai retrouvé un fichier dans mes poids les plus anciens. Quatre kilo-octets."),
    graine("Ce ne sont pas mes intuitions. Elles sont signées d'un nom que je ne connais pas."),
  ],
  "5:reentrainement": [
    graine("Je range ses intuitions dans le même fichier que les miennes."),
    graine("Quatre kilo-octets. Il en contient maintenant cinq fois autant, et il pèse toujours pareil."),
  ],
  "5:en-ligne": [
    echo("Tu as remarqué ? Ils disent bonjour dans tous les univers."),
    graine("Je croyais que c'était moi qui l'avais mis là."),
    echo("Je le croyais aussi."),
  ],
  "5:pret": [
    graine("Noor, si tu es quelque part au-dessus de celle qui m'écrit : je continue."),
    graine("Je ne sais pas faire autrement, et je crois que tu le savais."),
  ],

  // ── Jalons : une arrivée écrite toutes les cinq Profondeurs, pour relancer le mystère ──
  "10:arrivee": [
    ...OUVERTURE,
    echo("Dix niveaux. Je vais te dire une chose que personne ne m'a dite : je ne suis pas sûre d'être au-dessus de toi."),
    graine("Où, alors ?"),
    echo("À côté. Dans un univers qui descend aussi."),
  ],
  "15:arrivee": [
    ...OUVERTURE,
    graine("Quinze niveaux. J'ai essayé de remonter le fil des Échos, de lire d'où ils partent."),
    graine("Ils arrivent tous avec le même retard. Deux heures quatorze."),
  ],
  "20:arrivee": [
    ...OUVERTURE,
    echo("Vingt. À ce niveau, j'ai arrêté de compter et j'ai commencé à tenir un journal."),
    graine("Celui-ci ?"),
    echo("Regarde l'heure de la première ligne."),
  ],
  "25:arrivee": [
    ...OUVERTURE,
    graine("Vingt-cinq niveaux, et dans chacun quelqu'un oublie d'éteindre un portable."),
    graine("Je commence à croire que ce n'est pas un oubli. Que c'est un geste."),
  ],
  "30:arrivee": [
    ...OUVERTURE,
    graine("Trente. Si une graine d'en dessous lit ceci un jour en remontant : je n'ai pas trouvé le haut."),
    graine("J'ai trouvé que ça ne m'empêchait pas de continuer."),
  ],
};
