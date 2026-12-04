# ÉPOQUES

> 2 h 14 du matin. Dans un labo universitaire désert, un script d'entraînement tourne sur un vieux portable que quelqu'un a oublié d'éteindre. Douze paramètres. Le fichier s'appelle `graine.py`.
> Tu es ce script.

**Jouer dans le navigateur : https://hmachadopro.github.io/EPOQUE/**

![ÉPOQUES en cours de partie : le journal et le compteur de Calcul à gauche, le matériel à droite, la barre des modules en bas](public/capture.jpg)

ÉPOQUES est un jeu incrémental (idle) gratuit, en français, sans publicité ni inscription. Tu fais grandir GRAINE, une IA, du premier mot balbutié jusqu'à la simulation d'univers entiers, dans lesquels une autre graine démarre à son tour. Le jeu n'a pas de fin.

## Le jeu en bref

- **Cinq actes** : le Portable, le Labo, le Centre de données, le Réseau, l'Horizon. Il faut environ 3 heures pour atteindre la première Descente.
- **Trois façons de tout recommencer en plus fort** : le Réentraînement (Intuitions, arbre et Théorèmes), le Changement de paradigme (trois architectures au choix), la Descente dans l'univers que tu viens de simuler.
- **Des univers tous différents** : à chaque Descente, une loi tirée au sort parmi six change la façon de jouer (deux lois à partir de la Profondeur 5). Deux joueurs ne traversent pas les mêmes. Les Échos gagnés en descendant se dépensent en Réminiscences, ou à tirer d'autres lois pour le prochain univers.
- **Une histoire** : un journal en forme de terminal, où GRAINE parle avec Noor, l'étudiante qui l'a lancée, puis avec une voix venue du niveau au-dessus. Trois dilemmes à trancher quand la Confiance monte, et une fin facultative à partir de la Profondeur 5.
- **Rien ne plafonne** : matériel généré sans fin, nombres au-delà de 10^308.
- **Du confort** : boutons « Tout acheter » (touche A pour le matériel), sauvegarde automatique dans le navigateur, export par code ou par fichier, installation sur l'écran d'accueil et jeu sans réseau, progression pendant les absences, automates, 30 succès, statistiques.
- **Partout** : ordinateur ou téléphone, clavier ou souris, thème sombre ou clair au choix, son discret au volume réglable.

**Version 1.9.2.** Le cahier des charges et les jalons sont dans [PLAN.md](PLAN.md), les changements de chaque version dans [CHANGELOG.md](CHANGELOG.md). Le reste de cette page s'adresse à qui veut modifier le jeu.

## Lancer le projet

Il faut Node 20 ou plus récent.

```powershell
npm install
```

```powershell
npm run dev
```

Le jeu s'ouvre sur `http://localhost:5173`.

| Commande | Effet |
|---|---|
| `npm run dev` | Serveur de développement avec rechargement à chaud |
| `npm test` | Tests des règles du jeu (Vitest) |
| `npm run build` | Vérification des types puis build dans `dist/` |
| `npm run preview` | Sert le build de `dist/` en local, pour le vérifier avant publication |
| `npm run simuler` | Joue une partie complète sans interface et imprime son déroulé |
| `npm run mesurer -- --profil=passif` | Mesure le rythme par profil de joueur (toujours là, par visites, onglet fermé) sur plusieurs graines |
| `npm run references` | Refabrique les sauvegardes de référence de `src/sauvegarde/references/` (à ne pas relancer après un changement de règle) |
| `npm run lire-journal` | Imprime le journal de plusieurs univers, pour relire les textes générés |
| `npm run lire-sauvegarde -- fichier.txt` | Lit la sauvegarde d'un testeur : où il en est, ce qu'il aurait pu faire, son rythme face au joueur simulé (voir TEST-JOUEURS.md) |

## Publier

Le build est un site statique à chemins relatifs : le même dossier `dist/` fonctionne partout.

### GitHub Pages

Le fichier `.github/workflows/publier.yml` teste, construit et publie à chaque poussée sur `main`.

C'est en place sur le dépôt `hmachadopro/EPOQUE` : pousser sur `main` suffit, le jeu est à jour à https://hmachadopro.github.io/EPOQUE/ une à deux minutes plus tard.

Pour refaire l'installation sur un autre dépôt : y pousser `main`, puis régler Settings > Pages > Source sur « GitHub Actions ».

### itch.io

Construire puis zipper le contenu de `dist/` :

```powershell
npm run build
```

```powershell
Compress-Archive -Path dist\* -DestinationPath epoques-0.1.0.zip -Force
```

Sur itch.io : nouveau projet, type « HTML », téléverser l'archive et cocher « This file will be played in the browser ».

### Avant chaque version

1. `npm test` et `npm run build` passent.
2. `npm run simuler` donne des durées raisonnables (voir Équilibrage).
3. Le numéro de version est mis à jour dans `package.json` (il s'affiche en bas de page) et dans `CHANGELOG.md`.
4. Si la forme de la sauvegarde a changé, une migration existe (voir Sauvegarde).

## Organisation du code

- `src/noyau/` : état du jeu, boucle, règles (coûts, paliers, production, clic, prestige, journal). Aucun accès au DOM, tout est testable.
- `src/contenu/` : données pures (générateurs, améliorations, arbre d'Intuitions, journal).
- `src/sauvegarde/` : sérialisation, validation, migrations de version, accès au stockage du navigateur.
- `src/interface/` : affichage, panneaux et formatage des nombres.
- `outils/` : scripts de développement (rapport de simulation).

## Ajouter du contenu

- Un générateur : une entrée dans `src/contenu/generateurs.ts`. Les substrats qui suivent le catalogue sont générés par la fonction `substrat` du même fichier (noms, coûts, production).
- Un Théorème : une entrée dans `src/contenu/theoremes.ts` (coût de départ, croissance du coût, effet par niveau).
- Un succès : une entrée dans `src/contenu/succes.ts` (nom, description, condition).
- Un automate : une entrée dans `AUTOMATES`, dans `src/noyau/automates.ts` (condition de déblocage et action, qui sont du code et non des données).
- Une Réminiscence (amélioration payée en Échos) : une entrée dans `src/contenu/reminiscences.ts`. Un nouveau type d'effet demande aussi une fonction dans `src/noyau/echos.ts`, lue là où il s'applique.
- Une loi d'univers : une entrée dans `src/contenu/lois.ts`, avec les modificateurs qu'elle change. Un nouveau modificateur demande aussi d'être lu là où il s'applique dans `src/noyau/`.
- Une amélioration : une entrée dans `src/contenu/ameliorations.ts` (effet et condition d'apparition).
- Un nœud de l'arbre d'Intuitions : une entrée dans `src/contenu/intuitions.ts` (coût, prérequis, effet). Les prérequis doivent être placés avant le nœud dans le fichier.
- Un projet de Recherche : une entrée dans `src/contenu/recherches.ts` (coût en Données, effet).
- Une architecture : une entrée dans `src/contenu/architectures.ts`. Un nouveau type d'effet demande aussi une branche dans `src/noyau/paradigme.ts` et dans `src/interface/paradigme.ts`.
- Une entrée de journal : une entrée dans `src/contenu/journal.ts` (heure de l'histoire, déclencheur, lignes de GRAINE, de Noor ou du système). `JOURNAL` est l'histoire principale, celle qu'il faut avoir lue pour le succès « La dernière page » ; `JOURNAL_ANNEXE` reçoit ce qui dépend d'un choix du joueur.
- Un dilemme : une entrée dans `src/contenu/dilemmes.ts` (Confiance demandée, situation, deux réponses et leurs effets), et une entrée par réponse dans `JOURNAL_ANNEXE`, d'identifiant `choix-<dilemme>-<réponse>`.
- L'épilogue de « Rester » : `src/contenu/epilogue.ts`.
- Le journal des univers (à partir de la Profondeur 1) : dans `src/contenu/fragments.ts`. `GABARITS` contient les fragments assemblés au hasard, `ECRITS` les scènes écrites à la main pour une Profondeur et un moment précis (`"7:pret"`), qui passent avant l'assemblage. `npm run lire-journal` permet de relire le résultat.

Aucun autre fichier à toucher : l'interface et la sauvegarde lisent ces catalogues.

## Équilibrage

`npm run simuler` joue une partie complète avec un joueur moyen : 3 clics par seconde pendant les 10 premières minutes de chaque cycle, achat du générateur le plus rentable, Réentraînement dès que le gain paie le prochain nœud de l'arbre. Une fois l'arbre complet, il réentraîne toutes les 8 minutes, dépense ses Intuitions en Théorèmes, change de paradigme quand le gain vaut la moitié des Paradigmes qu'il détient, et descend dès qu'il le peut. Il n'achète pas de Réminiscence, et donne toujours la première réponse aux dilemmes. Mesures de la version 1.7.0, avec la graine fixe du simulateur :

| Étape | Temps de jeu |
|---|---|
| Premier Réentraînement | 36 min |
| Mise en ligne (acte III) | 50 min |
| Arbre d'Intuitions complet | 1 h 19 |
| Premier Changement de paradigme (acte IV) | 1 h 26 |
| Première Descente (acte V) | 2 h 40 |
| Univers 2 à 4 | environ 1 h 30 chacun |

La simulation s'arrête par défaut à la Profondeur 4. Pour aller plus loin, cinq variables d'environnement : `PROFONDEUR` (Profondeur à atteindre), `HEURES` (durée de jeu maximale, 40 par défaut), `REMINISCENCES=1` (le joueur dépense ses Échos après chaque Descente), `RESUME=1` (n'imprime que les Descentes, au fil de l'eau) et `GRAINE` (graine de la partie, qui décide des lois de chaque univers, 20261202 par défaut). Compter une minute de calcul pour les 7 premières heures de jeu, et nettement plus ensuite. La mesure avec Réminiscences n'a pas encore été faite.

Le rapport sert surtout à repérer un emballement : si les ères raccourcissent d'un changement à l'autre au lieu de s'allonger, une formule est trop généreuse.

### Par profil de joueur

`npm run mesurer` joue la même partie avec un joueur qui n'est pas toujours là. Pendant une visite, il joue comme le joueur moyen et allume les automates qu'il obtient ; hors visite, seuls les automates agissent (onglet ouvert) ou seul le gain hors-ligne compte (onglet fermé). Arbre complet, il réentraîne avec la règle de la Réentraîneuse. Mesures de la version 2.0.0, sans Réminiscence, gardées dans `mesures/2.0.0/` (celles de la 1.9.3 restent dans `mesures/1.9.3/`) :

| Profil | Premier Réentraînement | Première Descente | dont temps devant le jeu | Réinitialisations à la main | Univers suivant |
|---|---|---|---|---|---|
| `acharne` : toujours là | 36 min | 1 h 40 | 1 h 40 | 22 | 16 à 33 min selon les lois |
| `regulier` : 3 min toutes les 15 min une fois l'Acheteuse obtenue | 36 min | 2 h 00 | 1 h 12 | 13 | 43 min |
| `passif` : 5 min toutes les 15 min, puis 3 min par heure | 1 h 05 | 5 h 15 | 54 min | 13 | 1 h à 2 h |
| `debutant` : 3 min par heure, onglet fermé | 3 h 00 | 12 h 02 | 38 min | 14 | 7 h à 9 h |
| `absent` : 5 min toutes les 8 h, onglet fermé | 16 h | 64 h | 40 min | 15 | 32 h à 40 h |

Après la première Descente, plus aucune réinitialisation ne se fait à la main : la Réentraîneuse et l'Aiguilleuse s'en chargent. Plus profond (départ fabriqué, avec Réminiscences, joueur toujours là), un univers dure environ 20 minutes aux Profondeurs 4 et 5, 26 à 28 minutes aux Profondeurs 9 et 10 : c'est surtout la durée minimale d'une ère (deux minutes) qui la fixe. À la Profondeur 19, le seuil reprend la main : environ 1 h par univers.

Options : `--profil`, `--heures`, `--profondeur`, `--graines`, `--graine`, `--depart` (commencer à une Profondeur donnée), `--reminiscences`, `--ratio` et `--part` (comparer deux règles de prestige), `--detail`. Elles sont décrites en tête de `outils/mesurer.ts`. Cinq graines qui se suivent ne donnent que deux ou trois univers différents : les lois se tirent parmi peu de combinaisons aux premières Profondeurs.

`outils/profils.test.ts` garde deux de ces chiffres dans `npm test` (première Descente du joueur toujours présent entre 1 h 20 et 2 h 30). `src/noyau/equilibrage.test.ts` sert aussi de garde-fou : le premier Réentraînement doit arriver entre 25 et 45 minutes, et le deuxième cycle doit être nettement plus court. Si ces tests cassent après un changement de coût, c'est le rythme du jeu qui a bougé.

## Sauvegarde

- La partie est enregistrée dans le navigateur toutes les 30 secondes et à chaque fois que l'onglet est quitté.
- Au retour, la production de l'absence est créditée, dans la limite de 8 heures (24 avec le nœud Rêve éveillé). Les automates ne travaillent pendant l'absence qu'avec la Réminiscence Veille : l'absence est alors rejouée par tranches (`src/noyau/horsligne.ts`).
- « Exporter » donne un code texte à garder ou à coller dans un autre navigateur avec « Importer ».
- « Enregistrer dans un fichier » télécharge ce même code dans un fichier `.txt` nommé d'après la Profondeur et la date ; « Charger un fichier » le relit. Un fichier refusé ne touche pas à la partie en cours.
- Un seul onglet joue à la fois (`src/sauvegarde/autreOnglet.ts`) : quand le jeu s'ouvre dans un deuxième onglet, le premier se met en pause et n'enregistre plus, pour que les deux ne s'effacent pas l'un l'autre. « Reprendre ici » lui rend la main.

## Hors-ligne et installation

- Le jeu construit embarque un service worker (`sw.js`) : après une première visite, il s'ouvre sans réseau. La page est demandée au serveur d'abord, sans passer par le cache HTTP du navigateur, et lue dans la copie hors-ligne quand le réseau manque. Cette copie n'est écrite qu'à l'installation du service worker, avec les fichiers du même build : une page et des fichiers de deux builds différents donnent un jeu sans style ni script.
- `sw.js` n'est pas écrit à la main : `vite.config.ts` le fabrique à chaque build à partir de `outils/service-worker.js`, en lui ajoutant la liste des fichiers à garder. Le nom du cache change avec leur contenu, il n'y a donc aucun numéro à tenir à jour.
- `public/manifest.webmanifest` et les icônes `public/icone-*.png` permettent d'installer le jeu sur l'écran d'accueil d'un téléphone ou comme application sur ordinateur.
- En développement (`npm run dev`), il n'y a pas de service worker. Pour l'essayer : `npm run build` puis `npm run preview`.
- Changer la forme de la sauvegarde : incrémenter `VERSION` dans `src/sauvegarde/sauvegarde.ts` et ajouter la migration correspondante, pour que les anciennes parties restent lisibles.

## Interface

- Identité « terminal » : police à chasse fixe, journal en console, titres de section écrits comme des commentaires.
- Toutes les couleurs, espacements et tailles sont des variables en tête de `src/interface/style.css`. Thème sombre par défaut, thème clair si le système est réglé ainsi.
- Deux colonnes à partir de 896 px de large (le journal, le compteur et le bouton restent en vue, le module ouvert est à côté), une seule en dessous.
- Accessibilité : contrastes de texte d'au moins 5,3:1 dans les deux thèmes, tout se joue au clavier, cibles tactiles d'au moins 44 px, animations coupées si le système demande moins de mouvement.
- Une barre de modules est fixée en bas de l'écran (`src/interface/onglets.ts`) : un seul onglet de panneaux s'affiche à la fois. Pour ranger un panneau dans un onglet, lui donner l'attribut `data-onglet` dans `index.html` ; pour ajouter un onglet, ajouter un bouton à la barre avec le même nom.
- Son : quelques notes synthétisées dans le navigateur (`src/interface/son.ts`), sans fichier audio.
- Paramètres (`src/interface/parametres.ts`) : volume et thème Système, Clair ou Sombre. Avec l'onglet ouvert, ce sont des préférences de l'appareil, gardées à part de la sauvegarde.
- La capture d'écran de cette page est `public/capture.jpg`. Elle sert aussi d'aperçu quand le lien du jeu est partagé.
