# Test avec de vraies personnes

Le but : voir **où** des joueurs réels décrochent, s'ennuient ou ne comprennent plus. On ne corrige rien pendant le test. On observe, on note, et on décide après.

Ce test vient avant de retravailler les dilemmes (voir PLAN.md, « Après les lots »).

## 1. Qui

- 3 à 5 personnes.
- Au moins 2 qui ne jouent jamais aux jeux incrémentaux (Cookie Clicker, etc.), et 1 qui y joue.
- Au moins 2 sur téléphone : le journal, qui porte l'histoire, y est réduit par défaut, et les libellés des onglets y sont plus petits (icônes seules sous 344 px de large).
- Personne qui a déjà vu le jeu.

Dans les notes, chaque testeur est **T1, T2...** : pas de nom, pas de contact. Les fichiers de sauvegarde, les notes brutes et les éventuels enregistrements restent hors du dépôt (dossier `test-joueurs/`, ignoré par git). Les enregistrements sont supprimés une fois l'analyse faite.

## 2. Préparer

- Une fenêtre de **navigation privée**, pour partir d'une partie vierge. Attention : elle efface la partie à sa fermeture (voir § 3, « Pour aller plus loin »).
- Le lien : https://hmachadopro.github.io/EPOQUE/
- Le son de l'appareil à un niveau normal (on veut savoir si le son gêne).
- Un chronomètre, lancé au premier écran.
- La grille du § 5, imprimée ou ouverte à côté.
- Si le testeur est d'accord (le lui demander avant), un enregistrement audio : pendant la séance, on ne note que l'heure et un mot-clé, et on complète après.
- Avant la première séance, faire une fois soi-même le parcours « Enregistrer dans un fichier » sur un iPhone et sur un Android (voir § 3).

## 3. Pendant la séance (45 minutes observées)

En 45 minutes, le joueur simulé voit apparaître l'onglet Prestige (21 min) et fait son premier Réentraînement (36 min). La mise en ligne de GRAINE vient juste après (47 à 50 min). Un humain sera plus lent, et c'est justement ce qu'on mesure.

**Ce qu'on dit au début, et rien de plus :**

> « C'est un jeu. Je ne t'explique rien, c'est voulu. Dis à voix haute ce que tu penses, ce que tu cherches, ce qui t'étonne. Tu peux arrêter quand tu veux, et c'est une information utile aussi. »

**Règles de l'observateur :**

- Ne pas aider, ne pas montrer, ne pas répondre à « je dois faire quoi ? » : renvoyer la question (« Qu'est-ce que tu chercherais ? »).
- Une attente normale du jeu n'est pas un blocage : on note seulement ce que fait le testeur pendant ce temps. Il est **bloqué** quand il cherche activement une action (clics au hasard, ouverture des onglets, question à voix haute) sans rien trouver.
- S'il est bloqué **plus de 3 minutes**, demander « Qu'est-ce que tu essaies de faire ? ». Si cela ne suffit pas, donner l'aide la plus petite possible, et noter **AIDE** dans la grille avec l'heure.
- Noter l'heure du chronomètre à chaque moment de la grille, et chaque phrase marquante **mot pour mot**.
- Noter quand le testeur regarde ailleurs (téléphone, autre onglet) : c'est un décrochage.
- S'il veut arrêter avant 45 minutes, le laisser arrêter. Noter l'heure et la dernière chose qu'il regardait.

**Pour finir, dans cet ordre :**

1. Poser la question 7 du § 6 (reprendre sa partie ailleurs), **sans indice**.
2. Puis dire seulement : « Enregistre ta partie dans un fichier. » Ne pas nommer l'onglet. Noter le temps mis pour trouver (le bouton est dans **Param.**, « Enregistrer dans un fichier »). En cas d'échec, montrer, et noter **AIDE**.
3. Poser les autres questions du § 6.
4. Récupérer le fichier `epoques-profondeur-0-....txt` et le ranger dans `test-joueurs/T1/`.

**Sur téléphone, où est le fichier ?**
- **iPhone (Safari)** : accepter « Télécharger » quand Safari le demande. Le fichier est dans l'app **Fichiers**, dossier **Téléchargements**. L'envoyer par AirDrop ou par mail. Attention : le jeu affiche « envoyé dans tes téléchargements » même si l'on a refusé la demande de Safari.
- **Android (Chrome)** : le fichier va dans **Téléchargements** (app Fichiers). L'envoyer par mail ou par message.
- **Solution de secours** : dans **Param.**, bouton **Exporter**, puis copier le code de la zone de texte et l'envoyer par message. L'observateur colle ce code dans un fichier `.txt` : l'outil du § 4 le lit de la même façon.

**Pour aller plus loin (facultatif) :** proposer au testeur de continuer seul pendant quelques jours, puis d'envoyer son fichier. Cela couvre la mise en ligne, le Changement de paradigme (vers 1 h 20 de jeu chez le simulateur) et la première Descente (vers 2 h 25), hors de portée d'une séance.
- La navigation privée efface la partie à la fermeture, **sans prévenir**. Avant de fermer, le testeur enregistre son fichier (étape 2 ci-dessus).
- Il continue ensuite sur **son** appareil, dans une fenêtre **normale**, toujours le même navigateur : **Param.**, « Charger un fichier », puis il choisit le fichier de la séance.
- À la fin, il envoie le nouveau fichier, et on lui pose les questions de la partie B de la grille.

## 4. Après la séance : lire la sauvegarde

```
npm run lire-sauvegarde -- test-joueurs/T1/epoques-profondeur-0-....txt
```

L'outil donne :
- où en est la partie (Réentraînements, arbre, mise en ligne, dilemmes et réponses, Paradigmes, automates) ;
- ce que le testeur **aurait pu faire** au moment de la sauvegarde (un nœud achetable, un automate jamais allumé, la mise en ligne proposée...) ;
- les dernières entrées du journal apparues chez lui, avec l'heure à laquelle le joueur simulé les voit, et l'écart de rythme.

Limites à garder en tête :
- le temps de jeu compte aussi les absences et l'onglet laissé en arrière-plan ;
- le journal dit quelles entrées sont **apparues**, pas lesquelles ont été lues ;
- la sauvegarde ne garde aucune heure par étape : pendant la séance, la grille de l'observateur est la seule chronologie ; pour la suite à distance, on n'a que l'état final et les réponses du testeur.

## 5. Grille d'observation (une par testeur)

Testeur : T__ · Appareil : ordinateur / téléphone · Joue aux jeux incrémentaux : oui / non · Date : ____

Colonne « Simulé » : quand le joueur simulé y arrive (graine fixe, 3 clics par seconde pendant 10 minutes, achats optimaux). C'est un rythme plancher, pas un objectif.

### A. Pendant la séance

| # | Moment | Simulé | Heure réelle | Ce qu'il faut regarder |
|---|---|---|---|---|
| 1 | Premier clic sur « Entraîner » | 0:00 | | Hésite-t-il ? Lit-il l'en-tête (« graine.py », « perte ») ? Ouvre-t-il Bilan ou Param. d'abord ? |
| 2 | Premier achat (Portable d'occasion) | 0:05 | | Comprend-il que le chiffre / s vient du matériel ? |
| 3 | Découvre le maintien du bouton ou la barre d'espace | — | | Ou jamais ? Se plaint-il de devoir cliquer ? |
| 4 | Ouvre l'onglet **Amélio.** | 1:10 | | A-t-il vu la pastille ? Combien de temps après son apparition ? |
| 5 | Utilise ×10, ×max ou **Tout acheter** | — | | Ou achète-t-il carte par carte ? |
| 6 | Attentes : aucun achat abordable de 4:40 à 10:44, puis rien dans le journal de 14:47 à 21:27 | 4:40–21:27 | | Que fait-il pendant l'attente ? Regarde-t-il ailleurs ? |
| 7 | L'onglet **Prestige** apparaît (bouton grisé) | 21:27 | | L'ouvre-t-il ? Que dit-il de « Efface le Calcul, le matériel... » ? |
| 8 | Le journal explique le Réentraînement (« On appelle ça un réentraînement ») | 32:08 | | Lit-il le journal ? Sur téléphone, l'a-t-il déplié ? |
| 9 | Réentraîner devient possible | 36:28 | | Combien de temps avant qu'il le remarque ? |
| 10 | **Premier Réentraînement** (deux clics) | 36:28 | | Hésitation, peur de tout perdre, confirmation de 4 s ratée ou double-clic par réflexe ? |
| 11 | Achète le nœud **Mémoire des gestes** | 36:28 | | Ou repart-il sur Matériel sans le dépenser ? |
| 12 | Réaction au retour à zéro | 36:29 | | « J'ai tout perdu ? » Lit-il la ligne « Prochain : ... » ? |
| 13 | L'onglet **En ligne** apparaît (si la séance va jusque-là) | 47:31 | | Comprend-il qu'il faut économiser 250 k pour la mise en ligne ? |
| — | **Arrêt** | — | | Heure, et dernière chose regardée. Arrêt choisi ou fin de séance ? |
| — | **AIDE** donnée | — | | Heure, et quelle aide. |

Phrases marquantes (mot pour mot, avec l'heure) :

&nbsp;

### B. Suite à distance (si le testeur continue seul)

Personne ne chronomètre : cocher ce que dit l'outil du § 4, et demander au testeur, au retour du fichier : « Qu'as-tu fait en premier ? Où as-tu bloqué ? Quand as-tu arrêté, et pourquoi ? »

| # | Moment | Simulé | Atteint ? | Ce qu'il faut demander |
|---|---|---|---|---|
| 14 | **Mise en ligne** de GRAINE | 50:12 | | As-tu compris les Données, la Confiance, les subventions ? |
| 15 | Premier dilemme (Confiance 10) | 1:00:12 | | As-tu choisi selon l'histoire ou selon les chiffres ? Qu'as-tu compris de « une réponse par univers » ? |
| 16 | Premier automate (Intendante, au 2e Réentraînement, allumée d'office) | 50:45 | | As-tu vu l'annonce ? As-tu compris qu'elle achète à ta place ? |
| 17 | Le panneau **Changement de paradigme** apparaît | 1:12:09 | | Savais-tu quoi faire pour atteindre 40 Intuitions dans l'ère ? |
| 18 | Les **Théorèmes** apparaissent sous l'arbre | 1:12:09 | | Les as-tu vus ? Achetés ? |
| 19 | Premier Changement de paradigme | 1:20:09 | | As-tu choisi l'architecture ou laissé celle par défaut ? |
| 20 | Première Descente | 2:24:09 | | Qu'as-tu pensé perdre et garder ? As-tu dépensé ton Écho ? |

## 6. Questions de fin (10 minutes)

Poser dans l'ordre, sans relancer avec la « bonne » réponse. La question 7 est posée en premier (voir § 3).

1. Raconte-moi ce qui se passe dans le jeu, comme à quelqu'un qui n'y a pas joué.
2. Qui sont GRAINE et Noor ?
3. À quel moment as-tu eu le plus envie de continuer ? Et le moins ?
4. Y a-t-il eu un moment où tu ne savais pas quoi faire ? Combien de temps, à ton avis ?
5. Quand tu as réentraîné (ou pas), qu'est-ce que tu pensais perdre et garder ?
6. Le son t'a-t-il aidé ou gêné ?
7. Si tu voulais reprendre ta partie sur un autre appareil, que ferais-tu ?
8. De 1 à 5, à quel point as-tu envie de rejouer demain ? Pourquoi ?

## 7. Ce qu'on cherche à confirmer ou à écarter

Ce sont des **hypothèses**, tirées d'une lecture du jeu et du simulateur. L'observateur les garde pour lui : les dire au testeur fausserait le test.

**Début (0 à 20 min)**
- Aucun écran ne dit le but du jeu. Le jargon de l'en-tête (« graine.py », « perte 4.6052 », « cycle 1 ») n'est pas expliqué.
- « ×2 à 10 » sur les cartes de matériel est obscur.
- Un nouvel onglet n'est signalé que par une petite pastille dans la barre du bas.
- Deux attentes : aucun achat abordable entre 4:40 et 10:44, puis aucun texte entre 14:47 et 21:27.

**Premier Réentraînement (21 à 50 min)**
- Le panneau apparaît 15 minutes avant d'être utilisable, et il dit ce qu'on perd sans dire ce qu'on gagne. L'arbre reste caché jusque-là.
- La confirmation en deux clics change seulement le texte du bouton pendant 4 s : clic unique sans suite, ou double-clic par réflexe.
- Le deuxième cycle rejoue le premier pendant environ 14 min sans nouveau texte.

**Mise en ligne et dilemmes (47 min à 1 h 30)**
- Trois ressources arrivent ensemble (Données, Confiance, subventions). Depuis la 2.0.0, Données et Recherches durent toute l'ère : comprend-il qu'elles repartent de zéro au Changement de paradigme ?
- Le premier dilemme parle d'« univers » avant que la notion existe.
- Le panneau Paradigme ne dit pas qu'il faut des cycles plus longs pour gagner assez d'Intuitions.

**Au-delà (pour les testeurs qui continuent seuls)**
- Les automates d'achat s'allument d'eux-mêmes ; la Réentraîneuse et l'Aiguilleuse attendent qu'on les allume (« À allumer »), dans l'onglet Amélio. et non Repartir. L'annonce suffit-elle pour les trouver ?
- Les boutons de réinitialisation attendent une minute par cycle et deux par ère (« Réentraîner dans N s ») : est-ce vécu comme une gêne ?
- Les Théorèmes sont signalés par une pastille seulement tant qu'aucun n'est acheté dans l'ère : les rachète-t-il après chaque Changement de paradigme, ou laisse-t-il faire l'Intendante et « Tout dépenser » ?
- La première Descente apporte cinq mots nouveaux d'un coup : Écho, Réminiscence, loi, Profondeur, déviation.
- La dernière ère avant chaque Descente, sans texte ni nouveau Paradigme, s'allonge : 24, 32, 32, puis 40 minutes.

## 8. Faire le bilan

Après tous les testeurs, une ligne par problème :

| Problème | Vu chez | Sur combien de testeurs concernés | Gravité (bloque / ralentit / gêne) |
|---|---|---|---|

« Testeurs concernés » : ceux qui ont atteint ce moment, ou qui utilisaient l'appareil en cause (un problème de téléphone se compte sur les testeurs sur téléphone).

Règles de décision :
- Un problème qui **bloque** est à corriger, même vu une seule fois.
- Les autres sont à corriger s'ils touchent **au moins la moitié** des testeurs concernés, et au moins 2.
- Le reste est noté, pas traité.

Les corrections passent ensuite dans PLAN.md, avant le travail sur les dilemmes.
