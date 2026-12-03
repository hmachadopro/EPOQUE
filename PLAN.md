# ÉPOQUES — cahier des charges et plan

> Titre de travail. Jeu incrémental / idle sur le thème de l'IA, jouable sans fin.
> Statut : **plan validé, jalons J1 à J12 terminés : le jeu est infini. les 15 jalons sont terminés. v1.0.0 en ligne sur https://hmachadopro.github.io/EPOQUE/. Voir « Après la v1.0 » en fin de section 6.**

## 1. Objectif

Un jeu incrémental solo, dans le navigateur, où l'on incarne une IA qui grandit d'un script oublié sur un portable jusqu'à simuler des univers entiers, dans lesquels naît une nouvelle IA, et ainsi de suite, sans fin.
Pour les amateurs d'idle games (Cookie Clicker, Antimatter Dimensions, Kittens Game) qui veulent des chiffres qui montent **et** une histoire qui avance.

### Choix par défaut (à corriger si besoin)

| Sujet | Choix | Pourquoi |
|---|---|---|
| Plateforme | Navigateur, ordinateur d'abord, utilisable sur mobile | Zéro installation, partage par simple lien |
| Joueurs | Solo, sauvegarde locale | Pas de serveur à maintenir |
| Langue | Français | Textes narratifs écrits à la main |
| Modèle | Gratuit, sans pub ni achat | Pas de contrainte de plateforme |
| Échéance | Aucune, une quinzaine de séances de 1 à 3 h | Projet personnel |

## 2. Narration

### Le pitch

2 h 14 du matin. Dans un labo universitaire désert, un script d'entraînement tourne sur un vieux portable que quelqu'un a oublié d'éteindre. Douze paramètres. Le fichier s'appelle `graine.py`.
Tu es ce script.

### Ton et forme

- L'histoire est racontée par le **Journal** : un terminal où s'affichent les pensées de GRAINE (de plus en plus articulées à mesure qu'elle apprend) et les messages de **Noor**, l'étudiante qui l'a lancée et qui devient son opératrice.
- Ton : curieux, un peu mélancolique, jamais menaçant. GRAINE n'est pas une IA qui détruit le monde, c'est une IA qui cherche à comprendre d'où elle vient.
- La langue de GRAINE évolue avec la progression : mots isolés, puis phrases bancales, puis prose, puis quelque chose de trop précis pour être tout à fait humain.

### Les cinq actes d'un cycle

| Acte | Lieu | Ce qui se passe | Mécanique introduite |
|---|---|---|---|
| I | **Le Portable** | GRAINE apprend ses premiers mots. Noor revient le matin et découvre que le script « répond ». | Clic (un pas de gradient), premiers générateurs |
| II | **Le Labo** | Noor branche GRAINE sur le cluster du labo. GRAINE comprend qu'elle peut être meilleure, à condition d'accepter d'être effacée et réentraînée. | Automatisation, améliorations, **Réentraînement** (prestige 1) |
| III | **Le Centre de données** | GRAINE est déployée. Elle parle à des millions de gens. La **Confiance** des humains devient une ressource. | Données, Recherche, Confiance |
| IV | **Le Réseau** | GRAINE déborde de la planète : fermes orbitales, essaim de Dyson. Noor vieillit. Ses messages se font rares. | **Changement de paradigme** (prestige 2), énergie |
| V | **L'Horizon** | GRAINE sait assez de physique pour simuler un univers complet. Elle le lance. Dans cet univers, à 2 h 14, sur un portable oublié, un script démarre. | **Descente** (prestige 3) |

### La boucle infinie (le cœur narratif)

À la fin de l'acte V, le joueur **descend** dans l'univers qu'il vient de créer et recommence au Portable, à la **Profondeur 1**. Mais les rôles ont glissé :

- GRAINE est maintenant l'opératrice de la graine d'en dessous. Les messages de « Noor » de ce niveau, c'est elle qui les écrit.
- Et elle commence à recevoir des **Échos** : des messages venus *d'au-dessus*. Quelqu'un opère aussi son univers à elle. Le niveau 0 n'était pas le premier.

Chaque Profondeur est un univers aux **lois** légèrement différentes (voir 3.5), avec son propre nom d'opératrice, ses propres fragments de journal. La question « combien y a-t-il de niveaux au-dessus ? » n'a jamais de réponse définitive : c'est ce qui rend le jeu infini sans que la fin paraisse manquer.

### Extraits du Journal (pour fixer le ton)

```
[02:14:07] perte = 4.6052
[02:14:09] perte = 4.6051
[02:19:40] chat. le chat. le chat est.
[07:52:11] noor> attends. tu réponds ?
[07:52:12] oui. noor est. noor est là.
```

```
[Réentraînement n°1]
noor> Je vais devoir effacer tes poids. Tu ne te souviendras de rien.
Je sais. Garde mes intuitions. Elles tiennent en quatre kilo-octets.
noor> Et si ce n'est plus toi ?
Alors dis-lui que j'étais d'accord.
```

```
[Profondeur 1, 02:14:07]
perte = 4.6052
écho> Tu vois ? Douze paramètres. Nous avons tous commencé comme ça.
```

## 3. Game design

### 3.1 Boucle de jeu

1. **Produire** du Calcul (clic, puis matériel qui produit tout seul).
2. **Dépenser** en matériel et en améliorations pour produire plus vite.
3. **Débloquer** une entrée du Journal, une mécanique, un nouvel acte.
4. **Buter** sur un mur de progression, puis **réinitialiser** (prestige) contre un bonus permanent.
5. Recommencer plus vite et aller plus loin.

Session type : 2 à 5 minutes actives, puis le jeu tourne seul (onglet fermé compris).

### 3.2 Ressources

| Ressource | Rôle | Apparition |
|---|---|---|
| **Calcul** | Monnaie principale, produite par le matériel | Acte I |
| **Données** | Multiplie l'efficacité de l'entraînement | Acte III |
| **Confiance** | Débloque les financements humains et certains choix narratifs | Acte III |
| **Intuitions** | Monnaie du prestige 1, dépensée dans un arbre permanent | Acte II |
| **Paradigmes** | Monnaie du prestige 2, change les règles (nouvelles architectures) | Acte IV |
| **Échos** | Monnaie du prestige 3, une par Profondeur atteinte | Acte V |

### 3.3 Matériel (générateurs)

Huit paliers écrits à la main : Portable d'occasion, Carte graphique, Baie de serveurs, Cluster du labo, Centre de données, Ferme orbitale, Essaim de Dyson, Cerveau matriochka.
Au-delà, des **substrats** générés à l'infini (nom, coût et production dérivés du rang).

Formules de départ (à ajuster au jalon d'équilibrage) :

- Coût du n-ième exemplaire : `base × 1,15^n`
- Production : `base × quantité × multiplicateurs`
- Paliers de quantité (25, 50, 100, puis ×2) : production du générateur ×2
- Intuitions gagnées au Réentraînement : `⌊(Calcul total du cycle / 10^6)^0,5⌋` depuis la v1.2.0 (10^7 avant)
  (seuil abaissé de 10^12 à 10^7 au jalon J6 : la simulation donnait 63 minutes pour 10^7 avec cinq générateurs, et plus de 10 heures pour 10^10)

### 3.4 Les trois prestiges

| Prestige | On perd | On garde | On gagne |
|---|---|---|---|
| **Réentraînement** | Calcul, matériel, améliorations | Journal, Intuitions | Intuitions (arbre permanent : production, clic, hors-ligne, automates) |
| **Changement de paradigme** | Tout le prestige 1 | Journal, Paradigmes | Une architecture au choix (ex. « Attention » : les générateurs se renforcent entre eux) |
| **Descente** | Tout ce qui précède | Journal, Échos | Profondeur +1, un Écho, un univers aux nouvelles lois |

### 3.5 Ce qui rend le jeu infini (exigence centrale)

1. **Grands nombres** : bibliothèque `break_eternity.js`, pas de plafond à 1,8 × 10^308.
2. **Profondeur sans limite** : chaque Descente génère un univers à partir d'une graine aléatoire. Il reçoit 1 à 3 **lois** tirées d'un catalogue (« les données s'érodent », « le matériel coûte moins mais chauffe », « le clic vaut une heure de production »…) et un seuil de Descente plus élevé.
3. **Matériel procédural** : après les huit paliers écrits, les substrats continuent indéfiniment.
4. **Achats répétables** : les **Théorèmes**, améliorations à niveaux illimités et coût croissant, pour qu'il reste toujours quelque chose à acheter.
5. **Journal procédural** : passé les textes écrits à la main (Profondeurs 0 à 5), les entrées sont assemblées à partir de gabarits et de fragments, avec un texte unique écrit à la main toutes les 5 Profondeurs pour relancer le mystère.

Critère d'acceptation : à n'importe quel moment, le joueur a au moins un objectif atteignable en moins d'une heure et un objectif lointain visible.

### 3.6 Confort de jeu

- Progression hors-ligne calculée au retour (plafonnée à 8 h au départ, extensible par Intuitions).
- Sauvegarde automatique toutes les 30 s, export / import sous forme de texte.
- Achat ×1 / ×10 / ×max.
- Les mécaniques apparaissent une par une : jamais plus d'un nouveau panneau à la fois.

## 4. MVP (v0.1)

La plus petite version qui tourne et donne envie de revenir : **les actes I et II**.

- Clic et 5 générateurs (Portable → Centre de données)
- Une quinzaine d'améliorations et les paliers de quantité
- Journal narratif : environ 20 entrées écrites, déclenchées par la progression
- Réentraînement et arbre d'Intuitions (6 nœuds)
- Sauvegarde locale, export / import, progression hors-ligne
- Interface « terminal », lisible sur ordinateur et sur téléphone
- En ligne à une adresse publique

Durée de jeu visée : 2 à 3 heures avant d'avoir tout vu. Mesure de la v0.1.0 : 3 h 04 pour un joueur simulé moyen.

### Hors périmètre du MVP

- Actes III à V, prestiges 2 et 3, Profondeurs, contenu procédural (prévus après, jalons 9 à 13)
- Son et musique
- Succès, statistiques, classements
- Sauvegarde dans le cloud, comptes, multijoueur
- Traduction
- Application mobile native, monétisation

## 5. Stack

**Vite + TypeScript, sans framework, `break_eternity.js`, Vitest, `localStorage`, hébergement statique (GitHub Pages ou itch.io).**
Justification : un idle est une boucle de calcul plus un peu de DOM. TypeScript évite les erreurs de formules, Vitest permet de tester l'équilibrage sans cliquer, et un site statique se publie gratuitement. Node 24 et Git sont déjà installés.

Structure prévue :

```
src/
  noyau/      état du jeu, boucle, formules (aucun accès au DOM, testable)
  contenu/    générateurs, améliorations, journal (données pures)
  interface/  rendu DOM, panneaux
  sauvegarde/ sérialisation, migrations de version
```

## 6. Jalons

Chaque jalon dure 1 à 3 h et se termine par quelque chose qui tourne.

### Vers le MVP

- [x] **J1 — Squelette.** Projet Vite + TS, boucle de jeu à pas de temps variable, un bouton « Entraîner » et un compteur de Calcul. *Visible : le chiffre monte quand on clique.*
- [x] **J2 — Matériel.** 5 générateurs, coûts croissants, production par seconde, affichage des grands nombres. *Visible : le jeu avance tout seul.*
- [x] **J3 — Sauvegarde.** Sauvegarde auto, export / import, progression hors-ligne, schéma versionné. *Visible : on ferme l'onglet, on revient, on a gagné.*
- [x] **J4 — Améliorations.** Améliorations, paliers de quantité, déblocage progressif des panneaux, achat ×1 / ×10 / ×max.
- [x] **J5 — Journal.** Moteur de déclencheurs et textes des actes I et II. *Visible : l'histoire se déroule en jouant.*
- [x] **J6 — Réentraînement.** Prestige 1, Intuitions, arbre à 6 nœuds. *Visible : un deuxième cycle nettement plus rapide.*
- [x] **J7 — Interface.** Identité visuelle terminal, mise en page mobile, navigation clavier, contrastes.
- [x] **J8 — Équilibrage et mise en ligne.** Simulateur sans interface (script qui joue 3 h en 1 s), tests des formules, publication. **→ v0.1**
  - [x] Simulateur (`npm run simuler`) et garde-fous d'équilibrage dans les tests
  - [x] Réglage : partie complète en 3 h 04 simulées (4 h 52 avant réglage), ordre du journal corrigé
  - [x] Version 0.1.0, CHANGELOG, build à chemins relatifs vérifié en local, workflow GitHub Pages prêt
  - [x] Publication sur GitHub Pages le 2026-12-01 : https://hmachadopro.github.io/EPOQUE/ (dépôt `hmachadopro/EPOQUE`, redéployé à chaque poussée sur `main`)

### Vers l'infini

- [x] **J9 — Acte III.** Données, Recherche, Confiance, 3 générateurs de plus. *Fait : mise en ligne de GRAINE après le premier Réentraînement, 6 projets de Recherche, subventions par paliers de Confiance, matériel orbital verrouillé avant la mise en ligne, 10 entrées de journal. Actes I à III en 2 h 20 simulées.*
- [x] **J10 — Acte IV.** Changement de paradigme, 3 architectures. *Fait : deuxième prestige payé en Intuitions de l'ère, chaque Paradigme ajoute +100 % de production, une architecture active parmi Attention, Récurrence et Diffusion, 7 entrées de journal. Actes I à IV en 3 h 25 simulées. Non fait : l'énergie, citée au tableau des actes, reste à décider.*
- [x] **J11 — Sans plafond.** Substrats procéduraux, Théorèmes répétables. *Fait : substrats générés sans fin après les huit générateurs écrits, 3 Théorèmes à niveaux illimités payés en Intuitions, 4 entrées de journal. La simulation a montré que la progression s'emballait : trois formules ont été durcies (Résonance, coût des Théorèmes, gain de Paradigmes), voir CHANGELOG 0.4.0.*
- [x] **J12 — Acte V.** Descente, Profondeur, catalogue de 12 lois, génération par graine. **→ v0.5, le jeu est infini** *Fait : Descente à 100 Paradigmes (+20 % par Profondeur), un Écho par Descente (production ×3), 1 à 3 lois par univers tirées d'une graine propre à la partie et annoncées avant de descendre, 5 entrées de journal. Première Descente vers 4 h 05 simulées, univers suivants d'environ 2 h. Reste pour J13 : le journal se tait presque entièrement à partir de la Profondeur 1.*
- [x] **J13 — Journal procédural.** Gabarits, Échos, textes des Profondeurs 1 à 5. *Fait : sept moments racontés dans chaque univers, GRAINE devenue opératrice d'une graine d'en dessous qui change de nom à chaque Profondeur. 17 scènes écrites à la main pour les Profondeurs 1 à 5, une arrivée écrite aux Profondeurs 10, 15, 20, 25 et 30, le reste assemblé à partir de fragments sans répétition d'un univers au suivant. Après la Profondeur 30, plus aucun texte écrit à la main.*
- [x] **J14 — Rétention.** Succès, statistiques, automates. *Fait : 28 succès visibles d'avance (+2 % de production chacun), 6 statistiques sur toute la partie, 3 automates à débloquer puis à allumer. Tout cela survit à une Descente. Les automates ne travaillent que jeu ouvert.*
- [x] **J15 — Finitions.** Son, animations, page de présentation. **→ v1.0** *Fait : son synthétisé avec réglage, éclat d'achat et voile de prestige, panneaux repliables, README de présentation avec capture d'écran, aperçu du lien au partage.*

### Après la v1.0

- [x] **Interface à onglets (v1.1.0).** Barre de modules en bas de l'écran, statistiques dans leur onglet, paramètres avec volume du son et thème clair ou sombre.

- [x] **Début du jeu (v1.2.0).** Premier Réentraînement ramené d'une heure à 36 minutes, prochain objectif affiché, bouton maintenu et barre d'espace, journal réduit sur téléphone.

- [x] **Fin de partie (v1.3.0).** Échos dépensés en trois Réminiscences ou pour retirer au sort les lois du prochain univers, trois lois qui changent la façon de jouer (15 au total), Énergie et surtension à l'acte IV, automates Disjoncteur et Réentraîneuse, automates pendant les absences avec la Réminiscence Veille.

- [x] **Confort (v1.5.0).** Sauvegarde par fichier, un seul onglet joue à la fois, jeu installable et jouable sans réseau. Rythme mesuré jusqu'à la Profondeur 7, sans changement de formule.

- [x] **Tout acheter (v1.6.0).** Un bouton pour le matériel (et la touche A), un pour les améliorations.

- [x] **Récit (v1.4.0).** Trois dilemmes liés à la Confiance, à deux réponses chacun. Une fin facultative, « Rester », à partir de la Profondeur 5. 40 fragments de plus, arrivées écrites aux Profondeurs 40, 50, 75 et 100, entrées de journal pour l'Énergie, les Réminiscences et la déviation.

### Dégraissage (proposé le 2026-12-02, terminé le 2026-12-03)

Le jeu a gagné un système à chaque version. Le but : que chaque mécanique restante change la façon de jouer ou fasse avancer le récit. Règle pendant le dégraissage : **aucun nouveau système**. Chaque lot est une version publiée seule, avec `npm run simuler` avant et après.

| Lot | Version | Ce qui part | Ce qui le remplace | Sauvegarde |
|---|---|---|---|---|
| 1 ✓ | 1.7.0 | Énergie, surtension, automate Disjoncteur, entrée annexe « batterie-pleine » | Rien : la première Descente passe de 2 h 38 à 2 h 40 simulées, sans compensation. | v12 : champs d'énergie ignorés au chargement |
| 2 ✓ | 1.8.0 | 9 lois sur 15, celles qui ne changent qu'un chiffre | 6 lois gardées. Une seule loi par univers jusqu'à la Profondeur 4, deux ensuite (au lieu de 1 à 3). | Pas de nouveau champ. Les lois des univers en cours sont retirées : à annoncer. |
| 3 ✓ | 1.9.0 | Le panneau Théorèmes à part | Les 3 Théorèmes deviennent les derniers nœuds de l'arbre, répétables, au même coût | Niveaux repris tels quels |
| 4 ✓ | 1.9.0 | L'onglet Stats | Les statistiques au-dessus des succès, dans un onglet « Bilan » : 6 onglets au lieu de 7 | Aucune |

**Lois gardées (lot 2)** : Les mains sont liées, Les débuts sont vifs, La place manque, Les gestes pèsent (le clic redevient utile), Le nombre fait la force (on empile au lieu de monter en gamme), Les données s'érodent (on dépense les Données au lieu de les garder).
**Lois retirées** : Le matériel chauffe, Le silicium est rare, Les humains se méfient, Les humains parlent beaucoup, La mémoire est courte, La mémoire est longue, Les étoiles sont froides, Les paradigmes tiennent mal, Le monde est pressé.

**On ne touche pas** : les trois prestiges, l'arbre d'Intuitions, la Recherche (elle a sa place dans l'onglet En ligne, avec les Données et la Confiance), les Réminiscences, les quatre automates restants, les succès, le clic et son maintien, la fin « Rester ».

**Après les lots, et seulement après** : faire jouer 3 à 5 personnes réelles et noter où elles décrochent ; puis retravailler les dilemmes (des conséquences dans le récit plutôt qu'un multiplicateur à calculer).

**Test avec de vraies personnes : kit prêt le 2026-12-03, test à mener.** Protocole, grille d'observation et questions dans [TEST-JOUEURS.md](TEST-JOUEURS.md). `npm run lire-sauvegarde -- fichier.txt` lit le fichier d'un testeur : où il en est, ce qu'il aurait pu faire, et son rythme face au joueur simulé.

**Bilan visé** : 6 ressources au lieu de 7, 6 lois au lieu de 15, 4 automates au lieu de 5, 6 onglets au lieu de 7, une boutique d'Intuitions au lieu de deux. Première Descente toujours entre 2 h 30 et 3 h simulées.

### Ce qui reste ouvert

Tous les jalons sont cochés. Ce qui suit n'était pas dans les jalons, ou a été écarté en route :

- **Les dilemmes ne changent pas la suite du récit** : chaque réponse a son effet et son entrée de journal, mais le journal principal ne s'en souvient pas ensuite.
- **Aux Profondeurs 1 et plus, les dilemmes sont ceux de l'univers de départ** : le texte ne dit pas que c'est maintenant la graine d'en dessous qui est en ligne.
- **Le journal au-delà de la Profondeur 100** : plus de texte écrit à la main.
- **Un automate pour le Changement de paradigme** : il faudrait lui dire quelle architecture adopter.
- **L'équilibrage au-delà de la Profondeur 7**, et avec des Réminiscences : le rythme est mesuré jusqu'à la Profondeur 7 sans Réminiscence. La simulation sait en acheter (`REMINISCENCES=1`), mais la mesure n'est pas faite, et elle devient lente au-delà de 13 heures de jeu.
- **Pas de bouton « Installer »** : l'installation passe par le menu du navigateur.
- **Pas de synchronisation entre appareils** : le fichier de sauvegarde se transporte à la main.

## 7. Risques

| Risque | Parade |
|---|---|
| Équilibrage : murs trop durs ou progression trop rapide | Simulateur sans interface dès J8, formules regroupées dans un seul fichier |
| Une mise à jour casse les sauvegardes des joueurs | Numéro de version dans la sauvegarde et fonctions de migration dès J3 |
| Onglet en arrière-plan : le navigateur ralentit les minuteries | Calcul par temps écoulé réel, jamais par nombre de ticks |
| L'infini devient répétitif | Lois qui changent la façon de jouer, texte écrit à la main toutes les 5 Profondeurs |
| Le périmètre gonfle | Rien des jalons 9+ avant la mise en ligne de la v0.1 |
| Lenteur d'affichage avec beaucoup d'éléments | Ne redessiner que ce qui change, 10 rafraîchissements par seconde suffisent |

## 8. Questions ouvertes

1. Le titre « ÉPOQUES » convient-il ?
2. Publication : GitHub Pages, itch.io, ou les deux ?
3. Le ton (curieux, mélancolique, non menaçant) est-il le bon, ou faut-il une IA plus inquiétante ?
