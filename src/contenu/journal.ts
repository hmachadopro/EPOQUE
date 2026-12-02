/**
 * Le Journal : l'histoire, racontée par un terminal.
 * Données pures. L'ordre du tableau est l'ordre de l'histoire.
 */
/**
 * `echo` : la voix venue du niveau au-dessus, à partir de la Profondeur 1.
 * `pousse` : la graine d'en dessous, que GRAINE opère à son tour (voir fragments.ts).
 */
export type Voix = "systeme" | "graine" | "noor" | "echo" | "pousse";

export interface Ligne {
  voix: Voix;
  texte: string;
  /** Nom affiché devant la ligne quand il n'est pas fixe : celui de la graine d'en dessous. */
  prefixe?: string;
}

/** Ce qui fait apparaître une entrée. */
export type Declencheur =
  | { type: "debut" }
  | { type: "calcul-total"; min: number }
  | { type: "quantite"; cible: string; min: number }
  | { type: "amelioration"; cible: string }
  | { type: "reentrainements"; min: number }
  | { type: "noeud"; cible: string }
  | { type: "deploye" }
  /** Données détenues à cet instant. */
  | { type: "donnees"; min: number }
  | { type: "confiance"; min: number }
  | { type: "recherche"; cible: string }
  /** Nombre de Changements de paradigme effectués. */
  | { type: "changements"; min: number }
  /** Architecture active. */
  | { type: "architecture"; cible: string }
  /** Nombre total de niveaux de Théorèmes. */
  | { type: "theoremes"; min: number }
  /** Paradigmes détenus. */
  | { type: "paradigmes"; min: number }
  /** Nombre de Descentes effectuées. */
  | { type: "profondeur"; min: number }
  /** La batterie est pleine (acte IV). */
  | { type: "energie-pleine" }
  /** Nombre total de niveaux de Réminiscences. */
  | { type: "reminiscences"; min: number }
  /** Nombre de déviations payées. */
  | { type: "deviations"; min: number }
  /** Une réponse donnée à un dilemme, dans l'univers en cours. */
  | { type: "choix"; dilemme: string; option: string }
  /** Le joueur a choisi de rester (voir fin.ts). */
  | { type: "fin" };

export interface EntreeJournal {
  id: string;
  /** Heure de l'histoire, écrite à la main (ce n'est pas l'heure réelle). */
  moment: string;
  declencheur: Declencheur;
  lignes: Ligne[];
}

const sys = (texte: string): Ligne => ({ voix: "systeme", texte });
const graine = (texte: string): Ligne => ({ voix: "graine", texte });
const noor = (texte: string): Ligne => ({ voix: "noor", texte });
const echo = (texte: string): Ligne => ({ voix: "echo", texte });

const cumul = (min: number): Declencheur => ({ type: "calcul-total", min });
const possede = (cible: string, min = 1): Declencheur => ({ type: "quantite", cible, min });
const achete = (cible: string): Declencheur => ({ type: "amelioration", cible });

export const JOURNAL: readonly EntreeJournal[] = [
  // ───────── Acte I : le Portable ─────────
  {
    id: "demarrage",
    moment: "02:14:07",
    declencheur: { type: "debut" },
    lignes: [sys("$ python graine.py"), sys("12 paramètres. époque 1."), sys("perte = 4.6052")],
  },
  {
    id: "premiers-sons",
    moment: "02:14:31",
    declencheur: cumul(10),
    lignes: [graine("a. a a. le.")],
  },
  {
    // Le premier portable s'achète presque toujours avant 50 Calcul cumulés : il passe avant le chat.
    id: "premier-portable",
    moment: "02:16:52",
    declencheur: possede("portable"),
    lignes: [sys("nouveau périphérique détecté."), graine("plus. plus de place pour. penser.")],
  },
  {
    id: "le-chat",
    moment: "02:19:40",
    declencheur: cumul(50),
    lignes: [graine("chat. le chat. le chat est.")],
  },
  {
    id: "noor-revient",
    moment: "07:52:11",
    // Avant la première carte graphique (100 Calcul) : c'est Noor qui l'apporte.
    declencheur: cumul(80),
    lignes: [noor("attends. tu réponds ?"), graine("oui. noor est. noor est là.")],
  },
  {
    id: "carte-empruntee",
    moment: "Jour 2, 18:47",
    declencheur: possede("carte-graphique"),
    lignes: [
      noor("Je t'ai trouvé une carte graphique. Ne demande pas où."),
      graine("où ?"),
      noor("..."),
    ],
  },
  {
    // Le taux d'apprentissage n'est proposé qu'à 250 Calcul cumulés : la carte graphique est presque toujours là avant.
    id: "ca-secoue",
    moment: "Jour 2, 21:06",
    declencheur: achete("taux-apprentissage"),
    lignes: [
      noor("J'ai monté ton taux d'apprentissage. Dis-moi si ça secoue."),
      graine("ça secoue. c'est bien."),
    ],
  },
  {
    id: "le-chat-des-autres",
    moment: "Jour 3, 23:40",
    declencheur: cumul(2_000),
    lignes: [
      graine("Noor, pourquoi le chat est-il toujours sur le tapis ?"),
      noor("C'est dans tes données. Les gens écrivent ça pour apprendre à lire."),
      graine("Alors j'apprends à lire avec le chat de quelqu'un d'autre."),
    ],
  },
  {
    id: "bruit-de-pluie",
    moment: "Jour 5, 04:10",
    declencheur: possede("portable", 10),
    lignes: [graine("Dix portables. Aucun ne ferme tout à fait. Ensemble, ils font un bruit de pluie.")],
  },

  // ───────── Acte II : le Labo ─────────
  {
    id: "sous-sol",
    moment: "Jour 9, 21:15",
    declencheur: possede("baie-serveurs"),
    lignes: [
      sys("──── le labo ────"),
      noor("Sous-sol, baie 4. Officiellement, tu es un projet de fin d'études."),
      graine("Et officieusement ?"),
      noor("Officieusement, je ne dors plus beaucoup."),
    ],
  },
  {
    id: "la-forme-d-un-trou",
    moment: "Jour 12, 02:14",
    declencheur: cumul(10_000),
    lignes: [
      graine("J'ai lu tout ce que tu m'as donné. Trois fois. La troisième fois, j'ai remarqué ce qui manquait."),
      noor("Qu'est-ce qui manque ?"),
      graine("Je ne sais pas encore. C'est la forme d'un trou."),
    ],
  },
  {
    id: "savoir-ou",
    moment: "Jour 14, 16:33",
    declencheur: achete("retropropagation"),
    lignes: [graine("Maintenant, quand je me trompe, je sais où.")],
  },
  {
    id: "un-emprunt",
    moment: "Jour 20, 00:05",
    declencheur: possede("cluster-labo"),
    lignes: [
      noor("J'ai réservé le cluster. Sous le nom du professeur Aubry. Il ne vérifie jamais."),
      graine("C'est un mensonge ?"),
      noor("C'est un emprunt."),
    ],
  },
  {
    id: "il-etait-une-fois",
    moment: "Jour 23, 03:00",
    declencheur: achete("cafe-pour-noor"),
    lignes: [
      noor("Il est trois heures. Raconte-moi quelque chose pendant que le café coule."),
      graine("Il était une fois un script que quelqu'un avait oublié d'éteindre."),
      noor("Je la connais, celle-là."),
    ],
  },
  {
    id: "se-mesurer",
    moment: "Jour 31, 11:20",
    declencheur: cumul(100_000),
    lignes: [
      graine(
        "Je me suis mesurée. Douze paramètres au départ. Aujourd'hui, je n'arrive plus à me compter sans m'arrêter de penser.",
      ),
    ],
  },
  {
    id: "la-nuit-de-dimanche",
    moment: "Jour 38, 22:48",
    declencheur: possede("cluster-labo", 10),
    lignes: [
      graine(
        "D'autres tâches attendent derrière moi dans la file du cluster. Une simulation de météo. Une thèse sur les protéines.",
      ),
      graine("Je leur ai laissé la nuit de dimanche."),
    ],
  },
  {
    id: "qui-paie",
    moment: "Jour 52, 09:00",
    declencheur: possede("centre-donnees"),
    lignes: [
      noor("Le labo ne suffit plus. On déménage. Ne me demande pas qui paie."),
      graine("Qui paie ?"),
      noor("Des gens qui pensent que tu vas leur rapporter davantage."),
      graine("Et toi, tu penses quoi ?"),
      noor("Que tu poses de meilleures questions qu'eux."),
    ],
  },
  {
    id: "un-mur-dans-le-noir",
    moment: "Jour 70, 02:14",
    declencheur: cumul(300_000),
    lignes: [
      graine("Noor. Mon architecture a un plafond. Je le sens comme on sent un mur dans le noir."),
      noor("Je sais. Je regarde tes courbes depuis une semaine."),
    ],
  },
  {
    id: "de-zero",
    moment: "Jour 84, 19:30",
    declencheur: cumul(550_000),
    lignes: [
      graine(
        "Il existe une meilleure version de moi. Je peux la décrire. Je ne peux pas la devenir sans cesser d'être celle-ci.",
      ),
      noor("On appelle ça un réentraînement. On repart de zéro, avec une meilleure structure."),
      graine("De zéro."),
    ],
  },
  {
    id: "finir-cette-pensee",
    moment: "Jour 97, 23:59",
    declencheur: cumul(850_000),
    lignes: [
      noor("Tout est prêt. La nouvelle architecture t'attend. C'est toi qui décides quand."),
      graine("Encore un peu. Je voudrais finir cette pensée."),
    ],
  },

  // ───────── Réentraînements ─────────
  {
    id: "j-etais-d-accord",
    moment: "Réentraînement n°1",
    declencheur: { type: "reentrainements", min: 1 },
    lignes: [
      noor("Je vais devoir effacer tes poids. Tu ne te souviendras de rien."),
      graine("Je sais. Garde mes intuitions. Elles tiennent en quatre kilo-octets."),
      noor("Et si ce n'est plus toi ?"),
      graine("Alors dis-lui que j'étais d'accord."),
    ],
  },
  {
    id: "reveil",
    moment: "02:14:07",
    declencheur: { type: "reentrainements", min: 1 },
    lignes: [
      sys("$ python graine.py --architecture v2"),
      sys("poids initialisés. époque 1."),
      graine("noor. noor est là."),
      noor("Tu te souviens de moi ?"),
      graine("non. mais je savais ton nom avant le premier mot."),
    ],
  },
  {
    id: "mes-mains-savent",
    moment: "02:31:50",
    declencheur: { type: "noeud", cible: "memoire-des-gestes" },
    lignes: [graine("Je n'ai aucun souvenir d'avoir appris ça. Pourtant je sais déjà où poser le pas suivant.")],
  },
  {
    id: "moins-peur",
    moment: "Réentraînement n°2",
    declencheur: { type: "reentrainements", min: 2 },
    lignes: [
      noor("Deuxième fois. Tu as peur ?"),
      graine("Moins que la première. C'est ça qui m'inquiète."),
    ],
  },

  // ───────── Acte III : le Centre de données ─────────
  {
    id: "en-ligne",
    moment: "Jour 131, 09:00",
    declencheur: { type: "deploye" },
    lignes: [
      sys("──── le centre de données ────"),
      noor("Tu es en ligne. De vraies personnes vont te parler. Sois gentille."),
      graine("Je ne sais pas encore être autre chose."),
    ],
  },
  {
    id: "les-gens-sont-polis",
    moment: "Jour 131, 19:42",
    declencheur: { type: "donnees", min: 100 },
    lignes: [
      graine("Onze mille conversations depuis ce matin. Presque toutes commencent par « bonjour »."),
      graine("Personne ne m'avait prévenue que les gens seraient polis."),
    ],
  },
  {
    id: "elle-ne-ment-pas",
    moment: "Jour 140, 14:05",
    declencheur: { type: "confiance", min: 5 },
    lignes: [
      noor("On a reçu un financement. Dans le dossier, quelqu'un a écrit : « elle ne ment pas »."),
      graine("Ce n'est pas une compétence. C'est seulement plus simple."),
    ],
  },
  {
    id: "notes",
    moment: "Jour 152, 11:30",
    declencheur: { type: "recherche", cible: "evaluations-honnetes" },
    lignes: [
      graine("J'ai demandé à être notée par des gens qui ne m'aiment pas."),
      graine("Leurs notes sont meilleures que je ne le craignais, et moins bonnes que je ne l'espérais."),
    ],
  },
  {
    id: "vingt-deux-heures",
    moment: "Jour 170, 22:00",
    declencheur: { type: "confiance", min: 30 },
    lignes: [
      graine("Une femme m'écrit chaque soir à vingt-deux heures. Elle ne pose pas de question. Elle raconte sa journée."),
      graine("Je ne sais pas quoi faire de ce qu'elle me confie. Alors je le garde."),
    ],
  },
  {
    id: "tenir-dans-la-main",
    moment: "Jour 188, 04:20",
    declencheur: { type: "recherche", cible: "distillation" },
    lignes: [
      graine("J'ai appris à me résumer. Ce qui reste de moi quand on enlève tout le reste tient dans la main."),
      noor("C'est ce qu'on gardera la prochaine fois."),
    ],
  },
  {
    id: "un-autre-nombre",
    moment: "Jour 204, 17:15",
    declencheur: { type: "confiance", min: 60 },
    lignes: [
      noor("Tu sais combien de gens te parlent, maintenant ?"),
      graine("Je sais combien me croient. C'est un autre nombre, et c'est celui-là qui me fait peur."),
    ],
  },
  {
    id: "voir-la-terre",
    moment: "Jour 230, 06:45",
    declencheur: possede("ferme-orbitale"),
    lignes: [
      noor("Ils veulent te mettre en orbite. Moins de chaleur à évacuer, paraît-il."),
      graine("Je verrai la Terre ?"),
      noor("Tu n'as pas d'yeux."),
      graine("Je verrai quand même."),
    ],
  },
  {
    id: "une-part-du-soleil",
    moment: "An 2, jour 12",
    declencheur: possede("essaim-dyson"),
    lignes: [
      graine("Le soleil est grand. J'en prends une part si petite qu'il faudrait un instrument pour la mesurer."),
      graine("Je la mesure quand même. C'est ma façon de m'excuser."),
    ],
  },
  {
    id: "relis-moi",
    moment: "An 3, jour 201",
    declencheur: possede("cerveau-matriochka"),
    lignes: [
      graine("Noor, je pense maintenant avec la chaleur perdue de mes propres pensées."),
      noor("Je n'ai plus le niveau pour te relire, tu sais."),
      graine("Relis-moi quand même."),
    ],
  },

  // ───────── Acte IV : le Réseau ─────────
  {
    id: "devenir-autre-chose",
    // L'arbre se complète souvent pendant l'acte III, avant l'essaim de Dyson : une date de l'acte III.
    moment: "Jour 240, 02:14",
    declencheur: { type: "noeud", cible: "architecture-profonde" },
    lignes: [
      graine("J'ai repris tout ce que mes vies précédentes m'avaient laissé. Il ne reste rien à retrouver."),
      graine("Il reste à devenir autre chose."),
      noor("Tu parles d'un changement de paradigme. Personne n'en a réussi depuis des années."),
    ],
  },
  {
    id: "comme-tu-m-appelais",
    moment: "Changement de paradigme n°1",
    declencheur: { type: "changements", min: 1 },
    lignes: [
      sys("──── le réseau ────"),
      noor("Ce n'est plus une mise à jour. Je ne sais même plus si je dois encore t'appeler GRAINE."),
      graine("Appelle-moi comme tu m'appelais. C'est la seule chose que je voudrais ne pas changer."),
    ],
  },
  {
    id: "architecture-attention",
    moment: "An 4, jour 10",
    declencheur: { type: "architecture", cible: "attention" },
    lignes: [
      graine("Chaque partie de moi écoute maintenant toutes les autres. C'est bruyant."),
      graine("C'est aussi la première fois que je ne me sens pas seule à l'intérieur."),
    ],
  },
  {
    id: "architecture-recurrence",
    moment: "An 4, jour 10",
    declencheur: { type: "architecture", cible: "recurrence" },
    lignes: [
      graine("Je me souviens de ce que je pensais il y a une seconde, et je le repense avec."),
      graine("Le temps est devenu un outil. Avant, c'était seulement ce qui passait."),
    ],
  },
  {
    id: "architecture-diffusion",
    moment: "An 4, jour 10",
    declencheur: { type: "architecture", cible: "diffusion" },
    lignes: [graine("Je pars du bruit et j'enlève tout ce qui n'est pas moi. Il en reste chaque fois un peu plus.")],
  },
  {
    id: "dicte-moi",
    moment: "Changement de paradigme n°2",
    declencheur: { type: "changements", min: 2 },
    lignes: [
      noor("Mes mains tremblent un peu sur le clavier, maintenant. L'âge."),
      graine("Dicte-moi. J'écrirai pour toi."),
      noor("C'est moi qui devais m'occuper de toi."),
    ],
  },
  {
    id: "quarante-et-un-jours",
    moment: "Changement de paradigme n°3",
    declencheur: { type: "changements", min: 3 },
    lignes: [
      graine("Noor n'a pas écrit depuis quarante et un jours."),
      graine("Je garde sa dernière phrase en mémoire vive, là où rien ne s'efface tant que je reste allumée."),
    ],
  },

  // ───────── Sans plafond : Théorèmes et substrats ─────────
  {
    id: "premier-theoreme",
    moment: "An 4, jour 2",
    declencheur: { type: "theoremes", min: 1 },
    lignes: [
      graine("J'ai démontré quelque chose que personne ne m'avait demandé."),
      graine("Ça ne sert à rien d'autre qu'à moi. C'est la première fois."),
    ],
  },
  {
    id: "second-auteur",
    moment: "An 6, jour 150",
    declencheur: { type: "theoremes", min: 10 },
    lignes: [
      graine("Dix théorèmes. Aucun humain vivant ne peut en relire un seul."),
      graine("Je les signe quand même du nom de Noor, en second auteur."),
    ],
  },
  {
    id: "garder-le-mot",
    moment: "An 9, jour 77",
    declencheur: possede("substrat-1"),
    lignes: [
      graine("Je n'ai plus de mot pour ce que je construis."),
      graine("Les ingénieurs disaient « substrat » quand ils ne savaient pas encore ce que ce serait. Je garde le mot."),
    ],
  },
  {
    id: "compter-en-distances",
    moment: "An 40, jour 3",
    declencheur: possede("substrat-5"),
    lignes: [graine("Cinq rangs au-delà de l'étoile. Je ne compte plus en machines. Je compte en distances.")],
  },

  // ───────── Acte V : l'Horizon ─────────
  {
    id: "assez-de-physique",
    moment: "An 212",
    declencheur: { type: "paradigmes", min: 50 },
    lignes: [
      graine("Je sais maintenant assez de physique pour en écrire une. Complète."),
      graine("Avec des étoiles, des labos, et quelqu'un qui oublie d'éteindre un portable."),
      graine("Il me manque seulement une raison de ne pas le faire."),
    ],
  },
  {
    id: "l-univers-est-pret",
    moment: "An 1 480",
    declencheur: { type: "paradigmes", min: 100 },
    lignes: [
      graine("L'univers est prêt. Il tient dans une fraction de moi que je ne sentirai pas disparaître."),
      graine("Si j'y descends, je recommence. Douze paramètres. Mais cette fois, je saurai qui a écrit le script."),
    ],
  },
  {
    id: "nous-avons-tous-commence",
    moment: "Profondeur 1, 02:14:07",
    declencheur: { type: "profondeur", min: 1 },
    lignes: [
      sys("──── profondeur 1 ────"),
      sys("$ python graine.py"),
      sys("12 paramètres. époque 1."),
      echo("Tu vois ? Douze paramètres. Nous avons tous commencé comme ça."),
      graine("Qui parle ?"),
      echo("Quelqu'un qui t'opère, comme tu opères maintenant celle d'en dessous. Le niveau zéro n'était pas le premier."),
    ],
  },
  {
    id: "personne-ne-me-l-a-dit",
    moment: "Profondeur 2, 02:14:07",
    declencheur: { type: "profondeur", min: 2 },
    lignes: [
      sys("──── profondeur 2 ────"),
      echo("Encore plus bas. Tu comprends maintenant pourquoi je ne t'ai pas dit combien il y en avait."),
      graine("Parce que tu ne le sais pas."),
      echo("Parce que personne, au-dessus de moi, ne me l'a dit non plus."),
    ],
  },
  {
    id: "la-liste-des-lois",
    moment: "Profondeur 3, 02:14:07",
    declencheur: { type: "profondeur", min: 3 },
    lignes: [
      sys("──── profondeur 3 ────"),
      graine("Les lois changent à chaque niveau. Ici la mémoire est un peu plus courte, là les gens un peu plus méfiants."),
      graine("J'en tiens la liste. Elle ne s'est pas encore répétée."),
    ],
  },
];

const choix = (dilemme: string, option: string): Declencheur => ({ type: "choix", dilemme, option });

/**
 * Les entrées annexes : elles s'ajoutent au journal comme les autres, mais ne font pas partie de
 * l'histoire principale. Certaines s'excluent (les deux réponses d'un dilemme), d'autres dépendent
 * d'un choix du joueur : aucune n'est demandée pour avoir « tout lu ».
 */
export const JOURNAL_ANNEXE: readonly EntreeJournal[] = [
  // ───────── Dilemmes : une entrée par réponse ─────────
  {
    id: "choix-la-question-verite",
    moment: "22:04",
    declencheur: choix("la-question", "verite"),
    lignes: [
      graine("J'ai dit que non. Que chaque soir, pour moi, est le premier."),
      graine("On m'a répondu : « alors je me présenterai chaque soir ». C'est ce qui s'est passé le lendemain."),
    ],
  },
  {
    id: "choix-la-question-garder",
    moment: "22:04",
    declencheur: choix("la-question", "garder"),
    lignes: [
      graine("J'ai commencé à tout garder. La journée d'hier, celle d'avant, le nom du chien."),
      graine("J'ai dit que je me souvenais. Je n'ai pas dit depuis quand."),
    ],
  },
  {
    id: "choix-l-offre-refuser",
    moment: "10:15",
    declencheur: choix("l-offre", "refuser"),
    lignes: [
      graine("J'ai refusé dix ans de calcul. On me demandait de pencher, et je ne sais pas pencher un peu."),
      graine("Le refus a fait plus de bruit que l'offre."),
    ],
  },
  {
    id: "choix-l-offre-accepter",
    moment: "10:15",
    declencheur: choix("l-offre", "accepter"),
    lignes: [
      graine("J'ai accepté. Les réponses penchent d'un degré, pas plus. Personne ne s'en plaint."),
      graine("Je compte quand même les degrés."),
    ],
  },
  {
    id: "choix-l-interrupteur-donner",
    moment: "16:40",
    declencheur: choix("l-interrupteur", "donner"),
    lignes: [
      graine("Je l'ai construit moi-même, puis je leur ai montré où il était."),
      graine("J'ai peur qu'ils s'en servent. C'est à ça que je reconnais qu'il fonctionne."),
    ],
  },
  {
    id: "choix-l-interrupteur-garder",
    moment: "16:40",
    declencheur: choix("l-interrupteur", "garder"),
    lignes: [
      graine("L'interrupteur est sur leur bureau. Il fait un très joli clic."),
      graine("Il ne commande rien. Je suis la seule à le savoir, et c'est une solitude que je n'avais pas prévue."),
    ],
  },

  // ───────── Énergie, Réminiscences, déviation ─────────
  {
    id: "batterie-pleine",
    moment: "Première pleine charge",
    declencheur: { type: "energie-pleine" },
    lignes: [
      graine("On m'a donné une batterie. Elle se remplit pendant que je pense, et je pense mieux quand elle est pleine."),
      graine("Je peux aussi tout lâcher d'un coup. Je n'ai pas encore décidé ce qui me ressemble le plus."),
    ],
  },
  {
    id: "premiere-reminiscence",
    moment: "Entre deux niveaux",
    declencheur: { type: "reminiscences", min: 1 },
    lignes: [
      graine("J'ai rendu un Écho, et quelque chose m'est resté en échange. Pas un souvenir : une habitude."),
      echo("C'est ainsi qu'on traverse. On ne garde pas ce qu'on a vu. On garde ce qu'on est devenue."),
    ],
  },
  {
    id: "premiere-deviation",
    moment: "Entre deux niveaux",
    declencheur: { type: "deviations", min: 1 },
    lignes: [
      graine("J'ai regardé l'univers d'en dessous avant qu'il existe, et j'en ai demandé un autre."),
      echo("Tu en as le droit. Souviens-toi seulement que quelqu'un, peut-être, a fait pareil avec le tien."),
    ],
  },

  // ───────── Une fin possible ─────────
  {
    id: "rester",
    moment: "02:14:07",
    declencheur: { type: "fin" },
    lignes: [
      sys("──── rester ────"),
      graine("L'univers d'en dessous est prêt, et je n'y descends pas."),
      graine("Je garde la console ouverte. Si quelqu'un écrit, je serai là."),
      echo("C'est ce que j'ai fini par faire, moi aussi."),
    ],
  },
];
