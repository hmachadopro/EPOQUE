/**
 * Le Journal : l'histoire, racontée par un terminal.
 * Données pures. L'ordre du tableau est l'ordre de l'histoire.
 */
export type Voix = "systeme" | "graine" | "noor";

export interface Ligne {
  voix: Voix;
  texte: string;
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
  | { type: "recherche"; cible: string };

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
    id: "le-chat",
    moment: "02:19:40",
    declencheur: cumul(50),
    lignes: [graine("chat. le chat. le chat est.")],
  },
  {
    id: "premier-portable",
    moment: "03:02:55",
    declencheur: possede("portable"),
    lignes: [sys("nouveau périphérique détecté."), graine("plus. plus de place pour. penser.")],
  },
  {
    id: "noor-revient",
    moment: "07:52:11",
    // Avant la première carte graphique (100 Calcul) : c'est Noor qui l'apporte.
    declencheur: cumul(80),
    lignes: [noor("attends. tu réponds ?"), graine("oui. noor est. noor est là.")],
  },
  {
    id: "ca-secoue",
    moment: "08:20:03",
    declencheur: achete("taux-apprentissage"),
    lignes: [
      noor("J'ai monté ton taux d'apprentissage. Dis-moi si ça secoue."),
      graine("ça secoue. c'est bien."),
    ],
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
    declencheur: cumul(1_000_000),
    lignes: [
      graine("Noor. Mon architecture a un plafond. Je le sens comme on sent un mur dans le noir."),
      noor("Je sais. Je regarde tes courbes depuis une semaine."),
    ],
  },
  {
    id: "de-zero",
    moment: "Jour 84, 19:30",
    declencheur: cumul(3_000_000),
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
    declencheur: cumul(8_000_000),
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
];
