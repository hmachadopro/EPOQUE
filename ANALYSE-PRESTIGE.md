# ÉPOQUES : analyse du système de prestige et pistes de refonte

Analyse menée les 3 et 4 décembre 2026 sur la version 1.9.2 du jeu (dépôt `epoques/`).

## Où en est ce document

| Étape | État |
|---|---|
| Lecture du code par six lecteurs (trois couches de prestige, rythme, interface, décisions du joueur) | Terminée |
| Recoupement par un critique (contradictions, affirmations vérifiées ou invalidées) | Terminé |
| Quatre refontes indépendantes (clarté, simplification radicale, vrais choix, rythme) | Terminées |
| Fusion en 20 pistes et 3 scénarios | Terminée |
| Contre-expertise « joueur débutant » | Terminée |
| Contre-expertise « faisabilité dans le code » | Terminée |
| Contre-expertise « game design et équilibrage » | Terminée (4 décembre) |
| Recommandation | Rédigée ci-dessous |
| Choix d'un scénario | **À toi de trancher** |

Aucun fichier du jeu n'a été modifié pendant ce travail. Tout a été fait en lecture seule ; les essais ont tourné sur des copies hors du projet.

### Ce qu'il faut savoir avant de lire les chiffres

- **Aucun vrai joueur n'a été observé.** L'incompréhension et l'ennui sont déduits du code, des textes affichés et d'un joueur simulé. Le classement des causes est un jugement argumenté, pas une mesure.
- **Les durées viennent du simulateur du projet**, sur une seule graine (20261202), avec un joueur qui clique 3 fois par seconde et achète au mieux chaque seconde. Un humain sera plus lent.
- **Les chiffres des scénarios B et C viennent de prototypes** qui émulent les nouvelles règles par-dessus le code actuel. Ils donnent un ordre de grandeur.
- **Les efforts en heures sont des estimations** des concepteurs, jamais mesurées.
- Les scripts et prototypes cités comme « dossier temporaire de session » ne sont pas dans le projet et peuvent disparaître à un redémarrage de la machine.

## Synthèse

### Le système actuel en trois lignes

| Couche | Action | Période | Monnaie | Condition | Formule cachée |
|---|---|---|---|---|---|
| 1 | Réentraîner | cycle | Intuitions | 1 million de Calcul produit dans le cycle | racine carrée du Calcul |
| 2 | Changer de paradigme | ère | Paradigmes | 40 Intuitions gagnées dans l'ère | logarithme base 2 des Intuitions |
| 3 | Descendre | univers (Profondeur) | Échos | 100 Paradigmes, puis +20 % par Profondeur | toujours +1 Écho |

Chaque couche efface la précédente. Les trois panneaux sont empilés dans un seul onglet nommé « Prestige », mot qui n'apparaît dans aucun des trois.

### Pourquoi le joueur ne comprend pas

1. Trois réinitialisations emboîtées, chacune avec sa monnaie, son nom de période et une formule jamais montrée.
2. Les textes « ce qui est effacé / ce qui reste » sont faux ou incomplets dans les trois panneaux. Le Réentraînement efface aussi les Données et les Recherches sans le dire ; le Paradigme ne cite pas les Théorèmes ; la Descente affirme « Seul le journal te suit » alors que succès, automates, Réminiscences et Échos suivent aussi.
3. On ne voit pas ce qu'on pourra acheter avant d'avoir réinitialisé, et tout redevient caché après chaque Descente.
4. Rien n'indique quand il vaut la peine de réinitialiser. La pastille de l'onglet s'allume dès +1 Intuition.
5. Après un Réentraînement, l'écran se vide et la production reste à zéro sans explication (voir le défaut ci-dessous).
6. Deux compteurs sous le même nom : Intuitions « à dépenser » et « gagnées dans l'ère », Échos totaux et Échos disponibles.
7. Les effets sont écrits en formules, sans leur valeur actuelle.
8. Dix-sept mots métaphoriques à apprendre, jamais définis.
9. Les automates sont éteints par défaut, rangés dans un autre onglet, débloqués par quatre conditions sans lien.
10. Le guide « Prochain » ne pointe jamais vers une couche haute.

### Pourquoi le joueur s'ennuie

1. Aucune décision exclusive : tout finit par s'acheter, dans le même ordre. L'arbre de 6 nœuds est une liste.
2. Chaque ère oblige à racheter l'arbre et les Théorèmes à l'identique. Sur 43 Réentraînements avant la première Descente, 28 sont des cycles de 3 s à 2 min 27 s qui ne servent qu'à cela.
3. Chaque univers rejoue la même partie et ne raccourcit pas (1 h 42 à la Profondeur 3).
4. Plus aucune mécanique nouvelle après la première Descente (vers 2 h 40).
5. Les automates ne savent pas enchaîner les cycles, et aucun ne couvre les couches hautes.
6. Les rares choix (architecture, dilemmes) ne changent presque rien au résultat.
7. Les Paradigmes ne se dépensent pas et la Descente paie un forfait : attendre ne rapporte rien.
8. De longs tunnels d'attente (dernière ère de 25 à 40 min).
9. Le jeu promet de « tourner seul » mais récompense les cycles courts répétés et punit le joueur patient.
10. Le récit et les succès s'épuisent tôt.

### Un défaut à corriger tout de suite, indépendant de la refonte

Après un Réentraînement, la production reste à zéro tant que le joueur n'a pas cliqué, même avec les automates allumés. Une absence de 8 h avec la Réminiscence Veille s'arrête au premier Réentraînement. La cause est connue : le matériel non possédé n'est visible que selon le Calcul produit dans le cycle, qui vient d'être remis à zéro, et l'Acheteuse ignore le matériel non visible (`src/noyau/materiel.ts:143`, `src/noyau/prestige.ts:61-62`, `src/noyau/automates.ts:40`). Les tests ne le voient pas parce qu'ils posent 15 de Calcul avant de lancer les automates. C'est la piste P1 ; sa correction a été exécutée sur une copie du code et fonctionne.

### Les 20 pistes en un coup d'œil

Le tableau des pistes avec les verdicts des trois contre-experts se trouve dans la partie II. En résumé :

- **P1 à P8** : clarté et confort, sans changer une règle de fond (correctif du blocage, fiche Perdu / Gardé / Gagné, vitrine avant de repartir, repère « bon moment », valeurs à la place des formules, vocabulaire et rangement, Théorèmes en un clic, simulateur à profils).
- **P9 à P16** : on resserre les règles (rien ne se rachète deux fois, chaîne d'automates, vrai hors-ligne, Descente à gain variable, Écho comme vraie monnaie, choix de la loi du prochain univers, boutique d'Échos, paliers de Profondeur annoncés).
- **P17 à P20** : refontes profondes (arbre à réglages exclusifs, architectures qui changent la boucle, Paradigmes dépensables et Serments, modèle à deux resets). **Les trois contre-experts les rejettent toutes les quatre**, pour des raisons différentes : trop de mots nouveaux et de choix irréversibles pour un débutant ; effort sous-estimé et rien de mesuré côté code ; faux choix à réponse unique et modèle instable côté équilibrage.

### Les trois scénarios

| Scénario | Principe | Effort estimé | Ce qu'il traite |
|---|---|---|---|
| A. Clarifier | Aucune règle ne change. Le jeu dit la vérité, montre avant de demander, indique un repère. | 30 à 40 h | L'incompréhension. Laisse entières six causes d'ennui. |
| B. Resserrer | Trois couches gardées, mais rien ne se fait deux fois, chaque couche automatise la précédente, trois vrais choix à l'étage de la Descente. | 55 à 75 h, dont la moitié est le scénario A | Les deux reproches. |
| C. Refondre | Deux resets au lieu de trois, une règle affichée en permanence (« un zéro de plus à ton record = 1 Intuition »). | 70 à 100 h | Le meilleur décompte de concepts, mais jamais simulé. |

### Ce que disent les trois contre-experts

Les trois recommandent **le scénario B, en forme réduite et corrigée**. Aucun ne retient A comme destination ni C comme prochaine étape.

**Ce sur quoi ils sont unanimes**

- Le premier lot, une version 1.9.3 sans migration de sauvegarde : P1 (correctif du blocage), P2 volet A (fiches honnêtes), P3 (vitrine). C'est le seul ensemble vérifié de bout en bout par exécution.
- P13 (c'est la Profondeur qui multiplie, l'Écho devient une monnaie pure) est à garder telle quelle.
- P17, P18, P19 et P20 sont à écarter.
- P8 (le simulateur à profils) doit passer avant tout changement de règle.

**Ce que la contre-expertise a corrigé dans les chiffres**

- Les durées avantageuses du scénario B étaient fausses. Le prototype achetait 1 000 exemplaires par seconde, l'Acheteuse réelle en achète 50. Avec le plafond réel : première Descente à 2 h 02 (13 à 17 réinitialisations manuelles au lieu de 49), Profondeur 10 à 6 h 03 au lieu de 4 h 22.
- Le repère « bon moment » de P4, suivi à la lettre sans automates, demande 118 Réentraînements pour la première Descente. Il ne doit pas être livré avant la chaîne d'automates (P10).
- Dire honnêtement ce qu'on perd, sans dire pourquoi cela vaut le coup, rend chaque réinitialisation perdante à la lecture. La fiche doit donner le temps de retour : « ton dernier univers a été prêt en 23 min (le précédent : 2 h 02) ».

**Ce que l'expert équilibrage a trouvé, et que personne n'avait vu**

1. **Garder l'arbre retire le seul frein de la formule des Paradigmes.** Aujourd'hui, relancer une ère coûte plusieurs minutes de rachat. Sans ce coût, la meilleure stratégie est de changer de paradigme sans arrêt : 37 ères en 6 min 28 s à la Profondeur 10, une toutes les 10 secondes. Les micro-cycles ne disparaissent pas, ils montent d'un étage.
2. **L'automate de Changement de paradigme se bloque en profondeur.** Avec la règle proposée (changer quand le gain atteint 25 % des Paradigmes détenus), il reste coincé à la Profondeur 18 : 1 350 Paradigmes sur 2 663 après 4 h. Le jeu « qui tourne seul » s'arrête seul.
3. **Le remède aux deux : des planchers de durée à la place des ratios.** Un Réentraînement demande un cycle d'au moins 60 s, un Changement de paradigme une ère d'au moins 120 s, pour le bouton comme pour l'automate. Mesuré : plus de blocage jusqu'à la Profondeur 22 au moins, 14 à 82 Réentraînements automatiques par univers au lieu de 121 à 753, et une durée d'univers qui progresse de 12 % par Profondeur.
4. **Attendre un Écho de plus (P12) n'est pas un arbitrage.** La réponse est toujours « descends tout de suite » : à 3 h 15 de jeu, descendre dès que possible donne la Profondeur 4 et 5 Échos, attendre chaque fois le deuxième Écho donne la Profondeur 2 et 4 Échos. À garder comme petite prime pour qui revient tard, plafonnée à 4 Échos, sans la présenter comme un choix.
5. **Un Écho vaut 0,17 à 0,27 Profondeur.** Personne n'avait calculé ce taux, alors que toutes les récompenses nouvelles sont en Échos. Une loi rude payée +1 Écho n'est rentable que si elle rallonge l'univers de moins de 20 %. La prime des portes (P14) doit donc être calculée à partir de la durée mesurée, jamais fixée à la main.
6. **Les trois architectures sont un faux choix.** Attention gagne toujours. Avec les automates tels qu'écrits, Récurrence devient même un piège (2,2 fois plus lente à la Profondeur 6), parce que la Réentraîneuse remet son bonus à zéro toutes les 5 à 15 s. Un correctif d'une ligne existe : compter les minutes d'ère et non de cycle.
7. **Deux Théorèmes sur trois sont morts.** Seule Convergence compte.
8. **La boutique d'Échos proposée est un ordre d'achat, pas un choix** : Élan niveau 1, puis Écho long pour toujours, pour tous les joueurs.

### Le constat de fond

Le scénario B supprime bien les corvées, et c'est mesuré. Mais une fois que chaque couche automatise la précédente, **il ne reste aucune décision dans le cycle ni dans l'ère**. À partir de la Profondeur 1, une visite se résume à un clic sur « Descendre » et un achat d'Écho long : une vingtaine de secondes. Avec des univers prêts en 12 à 18 minutes, le jeu impose de repasser toutes les 15 minutes pour un clic sans choix. C'est ce qui avait fait retirer l'Énergie : automatiser un choix le fait disparaître.

Autrement dit, la moitié « trop compliqué » de ta demande a une réponse solide. La moitié « on s'ennuie » n'est résolue par aucun scénario tel qu'écrit. Elle demande une décision de conception : **toute la décision du jeu doit être portée par la Descente**, sous la forme d'un choix répété dont la bonne réponse change avec la loi de l'univers (porte, répartition des Échos, architecture).

### Recommandation

Le scénario B réduit, en cinq étapes. Les quatre premières traitent la compréhension et les corvées ; la cinquième est celle qui répond à l'ennui, et c'est la moins mesurée.

| Étape | Contenu | Ce que ça change pour le joueur | Solidité |
|---|---|---|---|
| 1. Version 1.9.3 | P1, P2 volet A, P3, deux textes de P5 (Résonance, Doigté), renommages de P6. Aucune migration. | La production redémarre seule. Les trois panneaux disent vrai. On voit l'arbre avant de réentraîner. | P1, P2 volet A et P3 exécutés sur une copie du code. |
| 2. Mesurer avant de toucher aux règles | P8 : simulateur à profils (débutant, passif, par sessions), démarrage à une Profondeur donnée, comparaison d'options, 5 graines. Sauvegardes de référence en version 12. Test avec trois vrais débutants sur téléphone. | Rien à l'écran. | Outillage. |
| 3. Version 2.0.0 : rien ne se fait deux fois | P9 (arbre acquis pour l'univers, Données et Recherches gardées), P10 avec les planchers 60 s et 120 s, P7, P13, P12 en prime plafonnée. Tu choisis la durée visée d'un univers, le seuil s'en déduit. | 13 à 17 réinitialisations manuelles dans le premier univers au lieu de 49, aucune ensuite. Un seul compteur d'Échos. | Règles émulées et mesurées sur une graine. À confirmer avec l'étape 2. |
| 4. Version 2.1.0 : le jeu tourne vraiment seul | P11 (l'absence rejoue les automates, sans Réminiscence à acheter), bilan d'absence de P2, P4 réduit (ligne « Plus loin », pastille, deux durées sur le bouton Descendre). | La promesse du plan est tenue, onglet fermé compris. | Coût de calcul à régler (achats par lots). |
| 5. Version 2.2.0 : la Descente devient la décision | P14 (deux portes à partir de la Profondeur 3, prime calculée), P15 (Écho long, Longue veille, reprise gratuite de ses Échos avant chaque Descente, et deux Réminiscences dont la valeur dépend de la loi), P16 volets A et B, architectures rééquilibrées, but lointain affiché. | À chaque Descente, un choix dont la bonne réponse dépend de l'univers. | Non simulé. C'est l'étape à prototyper avant de s'y engager. |

Écartés : P17, P18, P19 et P20 tels qu'écrits, la Descente automatique (elle efface les scènes des univers traversés), l'Atlas, Élan avant mesure, les lois nouvelles, le lexique de 450 mots.

Une idée de P19 mérite d'être gardée pour plus tard, après le test avec de vrais joueurs : trois défis choisis (« Serments »), récompensés par autre chose qu'un Écho.

### Les décisions qui te reviennent

1. **Lever la règle de `PLAN.md:233`** (« on ne touche pas : les trois prestiges, l'arbre, les Réminiscences, les quatre automates »). Tout ce qui dépasse l'étape 1 la contredit.
2. **La durée d'un univers, donc le rythme du récit.** Avec le seuil actuel, le scénario B amène la fin (Profondeur 5) entre 3 h 15 et 3 h 47 selon les mesures, au lieu de 9 h 25, et les 17 scènes écrites seraient lues en 1 h 15 environ. Les entrées qui racontent la mort de Noor, aujourd'hui espacées de 14 et 10 min, tomberaient à 12 puis 2 min. L'expert équilibrage propose de relever le seuil pour viser au moins 30 minutes par univers ; il propose aussi de déplacer la fin « Rester » à la Profondeur 10.
3. **Que fait le joueur pendant ses 2 à 5 minutes de présence ?** Aucune piste ne donne de rôle au clic une fois l'Acheteuse en place. Soit on l'assume (le jeu devient un jeu de choix à la Descente), soit il faut une idée nouvelle.
4. **Les architectures et les dilemmes** : leur donner un enjeu, ou cesser de les présenter comme des choix.
5. **Le hors-ligne complet est-il gratuit** (promesse du plan) ou reste-t-il un achat à 2 Échos ?
6. **Faire tester par de vrais joueurs.** Trois personnes sur téléphone, environ 3 h, dès la 1.9.3.

### Ce qui manque encore

- Un profil de joueur passif ou par sessions dans le simulateur : toutes les durées publiées valent pour un joueur présent en continu.
- Des mesures sur plusieurs graines et au-delà de la Profondeur 22.
- Une simulation de l'étape 5 (portes, boutique, architectures rééquilibrées) : rien n'y est mesuré.
- Des sauvegardes de référence en version 12 pour tester les migrations.
- Des tests d'interface : cinq pistes sur vingt ne sont vérifiables par aucun test existant.
- Un dessin de ce que le joueur regarde quand le jeu tourne seul (un Réentraînement automatique toutes les quelques dizaines de secondes).

---
## Sommaire du détail

- Partie I : diagnostic vérifié dans le code
- Partie II : les 20 pistes, avec les verdicts des trois contre-experts
- Partie III : les trois scénarios, les désaccords, les avis et les angles morts
- Annexe A : cartes détaillées des six lecteurs (mécaniques, règles exactes, frictions, limites, chiffres)
- Annexe B : les quatre refontes d'origine, avant fusion

---
# Partie I : diagnostic vérifié dans le code

Cette partie est le rendu du critique de complétude, qui a relu le code pour trancher entre les six lecteurs. Les chemins sont relatifs au dossier `epoques/`.

## I.1 Ce que chaque couche efface, garde et donne

### 1. Réentraînement (mot affiché : « Réentraîner » ; période : « cycle »)

**Condition.** Gain d'au moins 1 Intuition, soit ⌊√(Calcul cumulé du cycle / 1 000 000) × bonus⌋ ≥ 1 (src/noyau/prestige.ts:14, 34-36). Le panneau s'annonce à 10 % du seuil (src/interface/prestige.ts:31, 135). Deux clics en moins de 4 s (src/interface/prestige.ts:29, 90-102).

**Efface.** calcul (remis à 0, ou à 1 000 avec le nœud Bagages), calculTotal, materiel, ameliorations, donnees, recherches, dureeCycle (src/noyau/prestige.ts:52-70 ; calculDeDepart l.143-149). Le texte du panneau n'annonce que « le Calcul, le matériel et les améliorations » (src/interface/prestige.ts:151) : Données et Recherches perdues ne sont dites nulle part à l'écran (seul src/contenu/recherches.ts:3 le dit, en commentaire).

**Garde.** intuitions, intuitionsTotales, arbre, theoremes, journal, deploye (mise en ligne), confiance et donc subventions, choix (dilemmes), paradigmes, architecture, changements, profondeur, echos, reminiscences, deviations, stats, succes, réglage des automates.

**Donne.** Les Intuitions du cycle, ajoutées aux deux compteurs (à dépenser et « de l'ère ») ; reentrainements +1 (numéro de cycle).

**Monnaies et mots.** Monnaie : Intuitions, en deux compteurs (« N Intuitions à dépenser », src/interface/prestige.ts:158 ; intuitionsTotales pour la Résonance et le seuil de paradigme). Dépense : arbre de 6 nœuds à coûts 1, 1, 1, 1, 2, 4 (src/contenu/intuitions.ts) puis 3 Théorèmes répétables (src/contenu/theoremes.ts), visibles seulement une fois l'arbre complet (src/noyau/theoremes.ts:28-30).

### 2. Changement de paradigme (mots affichés : « Paradigme », « architecture » ; période : « ère »)

**Condition.** Gain d'au moins 1 Paradigme, soit ⌊log2(Intuitions de l'ère / 40)⌋ + 1 ≥ 1, donc 40 Intuitions gagnées dans l'ère (src/noyau/paradigme.ts:15, 34-39, 65). Panneau visible dès 10 Intuitions de l'ère ou après un premier changement (src/noyau/paradigme.ts:18, 51-53). Il faut choisir une architecture parmi trois ; choix par défaut = la précédente (src/interface/paradigme.ts:55).

**Efface.** Tout ce que le Réentraînement efface, plus intuitions, intuitionsTotales, arbre, theoremes ; le Calcul repart de 0 puisque Bagages est perdu (src/noyau/paradigme.ts:63-86). Effets de bord non annoncés : le plafond hors-ligne retombe de 24 h à 8 h, le clic perd Doigté, la Résonance repart de zéro. Le texte dit « le cycle en cours, les Intuitions et l'arbre » (src/interface/paradigme.ts:126-129) sans citer les Théorèmes.

**Garde.** journal, deploye, confiance, choix, reentrainements (le numéro de cycle ne repart pas), Paradigmes cumulés, stats, succes, automates, echos, reminiscences, deviations, profondeur.

**Donne.** ⌊log2(I/40)⌋ + 1 Paradigmes, cumulés : production ×(Paradigmes + 1) (src/noyau/paradigme.ts:100-102) ; l'architecture choisie, dont l'effet grandit avec les Paradigmes (l.104-126) ; changements +1, qui débloque l'Acheteuse à 1 et la Réentraîneuse à 3 (src/noyau/automates.ts:108, 139).

**Monnaies et mots.** Monnaie : Paradigmes. Ils ne se dépensent pas : aucun achat ne les consomme, ils servent de multiplicateur et de jauge pour la Descente. Trois architectures : Attention, Récurrence, Diffusion (src/contenu/architectures.ts).

### 3. Descente (mots affichés : « Descendre », « Écho », « Profondeur », « univers », « loi », « Réminiscence », « dévier »)

**Condition.** Paradigmes ≥ ⌈100 × 1,2^Profondeur⌉ (src/noyau/descente.ts:13-17, 20-30). Panneau visible à 50 % du seuil ou dès Profondeur > 0 (l.24-26).

**Efface.** Tout l'état de l'univers est recréé par creerEtat(graine) : Calcul, matériel, améliorations, Données, Recherches, Intuitions, arbre, Théorèmes, Paradigmes, architecture, changements, reentrainements, confiance, choix des dilemmes, et la mise en ligne sauf avec la Réminiscence Héritage (src/noyau/descente.ts:41-56, l.53).

**Garde.** graine, journal, stats, succes (et leur bonus de +2 % chacun, src/noyau/succes.ts:10, 69-71), réglage des automates, reminiscences, deviations, echos (src/noyau/descente.ts:44-53). Le texte du panneau affirme pourtant « Seul le journal te suit » (src/interface/descente.ts:138-141).

**Donne.** Exactement +1 Écho et +1 Profondeur, quel que soit l'excédent de Paradigmes. Chaque Écho multiplie la production par 3, ou par 3 + 0,5 × niveau d'Écho long (src/noyau/echos.ts:12, 73-81). Le nouvel univers tire une loi, deux à partir de la Profondeur 5 (src/noyau/univers.ts:30, 39-53). L'automate Mémoire réflexe se débloque à la Profondeur 1 (src/noyau/automates.ts:129).

**Monnaies et mots.** Monnaie : Échos, en deux compteurs (total, qui multiplie toujours, et disponibles = total − dépensés, src/noyau/echos.ts:42-44). Dépense : 3 Réminiscences (Héritage 1 Écho, Veille 2, Écho long 1 puis +1 par niveau, sans plafond ; src/contenu/reminiscences.ts) et la déviation à 1 Écho (src/noyau/echos.ts:14, 100-105).

## I.2 Les dix causes d'incompréhension, classées

- [Tous les chemins sont relatifs à ] 1. FRICTION DE COMPRÉHENSION - Trois réinitialisations emboîtées dans un seul onglet, chacune avec sa monnaie, son nom de période et sa formule cachée. Preuve : trois sections data-onglet="prestige" empilées (index.html:168-223) ; racine carrée pour les Intuitions (src/noyau/prestige.ts:34-36), logarithme base 2 pour les Paradigmes (src/noyau/paradigme.ts:34-39), exponentielle 1,2^Profondeur pour la Descente (src/noyau/descente.ts:13-17). Aucune des trois formules n'est montrée ; l'en-tête affiche cycle / ère / profondeur côte à côte (src/interface/rendu.ts:291-293).
- 2. FRICTION DE COMPRÉHENSION - Les textes « ce qui est effacé / ce qui reste » sont faux ou incomplets dans les trois panneaux. Preuve : Réentraînement annonce Calcul, matériel, améliorations (src/interface/prestige.ts:151) alors que Données et Recherches sont aussi effacées (src/noyau/prestige.ts:61-68) ; Paradigme ne cite pas les Théorèmes (src/interface/paradigme.ts:126-129 contre src/noyau/paradigme.ts:73-84) ; Descente affirme « Seul le journal te suit » (src/interface/descente.ts:138-141) alors que succès, automates, Réminiscences, déviations, Échos et statistiques sont recopiés (src/noyau/descente.ts:44-53). La formule date de la version 0.5.0 (CHANGELOG.md:333) et survit aussi dans src/noyau/descente.ts:38, src/noyau/etat.ts:52 et l'intitulé du test src/noyau/descente.test.ts:183.
- 3. FRICTION DE COMPRÉHENSION - On ne voit pas ce qu'on va pouvoir acheter avant d'avoir réinitialisé, et tout redevient caché après chaque Descente. Preuve : l'arbre n'est montré que si dejaPrestige (src/interface/prestige.ts:134, 156) ; les Théorèmes seulement une fois l'arbre complet (src/noyau/theoremes.ts:28-30) ; la zone Réminiscences seulement si echos > 0 (src/interface/descente.ts:156). Après une Descente, reentrainements et intuitionsTotales valent de nouveau 0 (src/noyau/descente.ts:43) : l'arbre et le panneau Paradigme (src/noyau/paradigme.ts:51-53) disparaissent comme pour un nouveau joueur. Constat non relevé par les lecteurs.
- 4. FRICTION DE COMPRÉHENSION - Rien n'indique quand il vaut la peine de réinitialiser. Preuve : la pastille de l'onglet Prestige s'allume dès que l'un des trois boutons est actif, donc dès +1 Intuition (src/interface/onglets.ts:23-28) ; le bouton affiche seulement « Réentraîner (+N Intuitions) » (src/interface/prestige.ts:147) ; aucun taux par minute, aucun âge de cycle, aucune comparaison avec le cycle précédent dans les trois fichiers src/interface/prestige.ts, paradigme.ts, descente.ts. La seule règle de bon moment existante est interne à l'automate (gain ≥ Intuitions de l'ère, src/noyau/automates.ts:150-153) et n'est pas montrée au joueur avant 3 Changements de paradigme.
- 5. FRICTION DE COMPRÉHENSION ET LIMITE DE JOUABILITÉ - Après un Réentraînement, l'écran se vide sans explication et la production reste à zéro. Preuve : un matériel non possédé n'est visible que si calculTotal ≥ la moitié de son coût (src/noyau/materiel.ts:137-144), or calculTotal est remis à 0 (src/noyau/prestige.ts:61-62) ; le panneau Matériel est alors masqué (src/interface/rendu.ts:325) et la ligne « Prochain » renvoie null (src/noyau/objectif.ts:70-73). Vérification relancée en lecture seule : après Réentraînement avec Bagages, calcul 1 000, calculTotal 0, Portable non visible, meilleurMateriel = null ; une heure de jeu ouvert avec automates allumés et zéro clic laisse production 0 et matériel vide ; deux clics suffisent à relancer. Le message d'aide (index.html:82-84) dit seulement « Entraîne GRAINE ».
- 6. FRICTION DE COMPRÉHENSION - Double comptabilité des monnaies sous le même nom. Preuve : Intuitions « à dépenser » (src/interface/prestige.ts:158) contre Intuitions « gagnées dans l'ère » qui pilotent la Résonance (src/interface/prestige.ts:44) et le seuil de paradigme (src/noyau/paradigme.ts:34-39) ; Échos totaux qui multiplient toujours contre Échos disponibles = total − dépensés, recalculés et non stockés (src/noyau/echos.ts:35-44). Le récit contredit l'interface : « J'ai rendu un Écho » (src/contenu/journal.ts:613) alors qu'un Écho dépensé continue de multiplier.
- 7. FRICTION DE COMPRÉHENSION - Les effets sont écrits en formules ou en taux, sans la valeur actuelle. Preuve : Résonance affichée « Production ×(1 + part × √Intuitions gagnées dans l'ère) » (src/interface/prestige.ts:44) ; descriptions d'architecture statiques (src/interface/paradigme.ts:18-33) pour des effets qui dépendent du nombre de Paradigmes (src/noyau/paradigme.ts:104-126) ; bonus des Données en 1 + 0,5 × log10(Données + 1) (src/noyau/deploiement.ts:111-113). Seuls les Théorèmes donnent le résultat (« niveau N, soit ×X », src/interface/prestige.ts:184-188).
- 8. FRICTION DE COMPRÉHENSION - Vocabulaire abondant, métaphorique, jamais défini : Réentraînement, Intuition, Théorème, Paradigme, architecture, ère, cycle, Descente, Profondeur, univers, loi, Écho, Réminiscence, déviation, plus Données, Confiance, subvention. Preuve : l'onglet s'appelle « Prestige » (index.html:340, 346), mot qui n'apparaît dans aucun des trois panneaux ; aucun glossaire ni aide dans index.html ; la statistique « Descentes » affiche en réalité la Profondeur (src/interface/retention.ts:117) ; un prérequis manquant remplace le prix par « Demande : … » (src/interface/prestige.ts:164-171).
- 9. FRICTION DE COMPRÉHENSION - Les automates, seul remède à la répétition, sont éteints par défaut, rangés dans un autre onglet et débloqués par quatre conditions sans lien entre elles. Preuve : section automates dans data-onglet="ameliorations" (index.html:127-133) ; conditions « changer de paradigme 1 fois », « réentraîner 5 fois », « descendre 1 fois », « changer de paradigme 3 fois » (src/noyau/automates.ts:102-144) ; éteints tant que le joueur ne les allume pas (l.156-158). L'outil de lecture des sauvegardes de test prévoit déjà ces oublis : nœud non acheté, Théorème, automate jamais allumé (outils/lire-sauvegarde.ts:101-119).
- 10. FRICTION DE COMPRÉHENSION - Le guide « Prochain » ne pointe jamais vers une couche supérieure, et les grands nombres sont durs à lire. Preuve : les candidats se limitent aux améliorations, au matériel et à la prochaine Intuition (src/noyau/objectif.ts:34-65) : jamais Théorème, Paradigme, Descente, Réminiscence ni mise en ligne. Les nombres passent par l'échelle longue française (million, milliard, billion … quintilliard) puis la notation « 1,75e36 » (src/interface/format.ts:11-22, 56-72), alors que les Intuitions atteignent 1,2 × 10^14 dès le premier univers et 1,75 × 10^25 à la Profondeur 3 dans la simulation relancée (outils/partie.ts).

## I.3 Les dix causes d'ennui, classées

- 1. LIMITE DE JOUABILITÉ - Aucune décision exclusive : tout finit par s'acheter, dans le même ordre. Preuve : l'arbre a 6 nœuds en chaîne de prérequis, coûts 1, 1, 1, 1, 2, 4 (src/contenu/intuitions.ts:5-20), les 3 Théorèmes sont répétables sans arbitrage (src/contenu/theoremes.ts), les 18 améliorations et 6 recherches sont toutes cumulables (src/contenu/ameliorations.ts, recherches.ts), « Tout acheter » va jusqu'à 2 000 achats (src/noyau/automates.ts:66). PLAN.md:245-249 liste encore ce sujet parmi les points ouverts.
- 2. LIMITE DE JOUABILITÉ - Chaque ère oblige à racheter à l'identique l'arbre puis les Théorèmes, par micro-cycles. Preuve : le Changement de paradigme vide arbre et Théorèmes (src/noyau/paradigme.ts:75). Simulation relancée (outils/partie.ts, joueur simulé) : 43 Réentraînements avant la première Descente, dont 28 cycles de 3 s à 2 min 27 s servant uniquement à regagner 10 Intuitions pour l'arbre (6 premiers cycles + 28 micro-cycles + 9 cycles de 8 min). Un clic n'achète qu'un niveau de Théorème (src/interface/prestige.ts:119, src/noyau/theoremes.ts:36-41), pour 41 à 98 niveaux par cycle long dans cette simulation. L'automate qui rachète l'arbre n'arrive qu'après la première Descente et « ne touche pas aux Théorèmes » (src/noyau/automates.ts:124-133).
- 3. LIMITE DE JOUABILITÉ - Chaque univers rejoue la même partie, et ne raccourcit pas. Preuve : la Descente recrée l'état complet (src/noyau/descente.ts:43) avec le même catalogue ; le seuil monte de 20 % par Profondeur (src/noyau/descente.ts:13-17) pendant que le gain reste +1 Écho. Simulation relancée : 6 Changements de paradigme dans le premier univers comme dans celui de la Profondeur 3, lequel dure encore 1 h 42 min 21 s, avec une dernière ère de 40 min 20 s contre 24 min 42 s au premier univers.
- 4. LIMITE DE JOUABILITÉ - Plus aucune mécanique nouvelle après la première Descente. Preuve : la dernière couche (Échos, 3 Réminiscences, déviation, lois) est entièrement découverte à la Profondeur 1 ; ensuite seuls changent le seuil et le tirage de lois (6 lois en tout, src/contenu/lois.ts ; deux lois à partir de la Profondeur 5, src/noyau/univers.ts:30). La fin est à la Profondeur 5 et « Rester » ne pose qu'un drapeau (src/noyau/fin.ts). PLAN.md:221 inscrit « aucun nouveau système » dans la phase de dégraissage. Première Descente à 2 h 40 min 04 s, fin de simulation à 7 h 46 min 03 s en Profondeur 4.
- 5. LIMITE DE JOUABILITÉ - Les automates ne peuvent pas enchaîner les cycles, et aucun ne couvre les couches hautes : il reste au joueur des gestes mécaniques. Preuve : meilleurMateriel ignore le matériel non visible (src/noyau/automates.ts:40), donc l'Acheteuse n'achète rien après un Réentraînement tant que le joueur n'a pas cliqué ; vérification relancée : une absence de 8 h avec la Réminiscence Veille s'arrête après un seul Réentraînement, production 0 au retour. Aucun automate pour les Théorèmes, le Changement de paradigme, la Descente, la mise en ligne ou les dilemmes (src/noyau/automates.ts:102-144). Les tests ne voient pas le blocage car ils posent calculTotal = 15 (src/noyau/retention.test.ts:305-319, src/noyau/echos.test.ts:174-215).
- 6. LIMITE DE JOUABILITÉ - Les rares choix ne changent presque rien au résultat. Preuve dans le code : les trois architectures sont des multiplicateurs de même nature qui s'effacent ou se rechoisissent librement à chaque ère (src/noyau/paradigme.ts:104-126, src/contenu/architectures.ts), les trois dilemmes sont posés une fois par univers à Confiance 10, 40, 90 (src/contenu/dilemmes.ts ; « une réponse par univers », index.html:153). Chiffres des lecteurs, non re-mesurés par moi : première Descente entre 2 h 37 et 2 h 42 quelle que soit l'architecture, 27 s d'écart selon les dilemmes ; PLAN.md:235 prévoit d'ailleurs de retravailler les dilemmes.
- 7. LIMITE DE JOUABILITÉ - Les Paradigmes n'ont pas de boutique et la Descente paie un forfait : pas d'arbitrage, pas de défi récompensé. Preuve : aucun achat ne consomme de Paradigmes (src/noyau/paradigme.ts en entier : multiplicateur l.100-102 et jauge de Descente) ; descendre donne toujours echos + 1 (src/noyau/descente.ts:41-56), que l'on ait le seuil juste ou bien plus ; le garde-fou de sauvegarde suppose même echos ≤ profondeur (src/sauvegarde/sauvegarde.ts:320). Attendre plus longtemps avant de descendre ne rapporte donc rien.
- 8. LIMITE DE JOUABILITÉ - Longs tunnels d'attente sans rien à faire ni à lire. Preuve : la Confiance monte de 1/60 par seconde, sans action possible (src/noyau/deploiement.ts:30) ; simulation relancée : dernière ère de 24 min 42 s au premier univers, 40 min 20 s à la Profondeur 3, faites de cycles de 8 min identiques. Chiffre de lecteur non re-mesuré : 1 h 28 de dernière ère à la Profondeur 6. Le bilan d'absence ne raconte que « +X Calcul » et le nombre de Réentraînements (src/interface/panneauSauvegarde.ts:140-148).
- 9. LIMITE DE JOUABILITÉ - Le jeu contredit sa propre promesse de jeu « qui tourne seul ». Preuve : PLAN.md:87 vise « 2 à 5 minutes actives, puis le jeu tourne seul (onglet fermé compris) » ; or le gain en racine carrée (src/noyau/prestige.ts:34-36) rend les cycles courts répétés plus rentables qu'une longue attente, l'absence sans Veille ne fait qu'avancer la production sans acheter (src/noyau/horsligne.ts:43), le plafond hors-ligne est de 8 h (src/noyau/prestige.ts:16), aucun auto-clic n'existe (src/main.ts) et la Veille coûte 2 Échos, soit deux Descentes (src/contenu/reminiscences.ts). Le joueur patient est donc le moins récompensé.
- 10. LIMITE DE JOUABILITÉ - Le récit et les succès, seules récompenses non chiffrées, s'épuisent tôt. Preuve : 50 entrées principales et 9 annexes (src/contenu/journal.ts), 17 scènes écrites pour les Profondeurs 1 à 5 puis des arrivées générées (src/contenu/fragments.ts:206-349), 30 succès à +2 % chacun (src/contenu/succes.ts ; src/noyau/succes.ts:10). Simulation relancée : histoire principale entièrement lue à 6 h 03 min 43 s. Chiffres de lecteurs non re-mesurés : 47 entrées sur 50 et 20 succès sur 30 dès la première Descente. S'y ajoute la faible variété des lois : rien n'empêche la même loi deux univers de suite (src/noyau/univers.ts:39-53).

## I.4 Contradictions entre lecteurs, tranchées

- Récit « écrit à la main jusqu'à la Profondeur 3 » (lecteur 5) contre « 17 scènes pour les Profondeurs 1 à 5 » (lecteur 3) : les deux sont vrais, ils parlent de deux fichiers. Le journal principal (50 entrées) s'arrête à l'entrée de Profondeur 3 (src/contenu/journal.ts:532-540) ; les scènes d'univers vont jusqu'à la Profondeur 5 puis des arrivées aux Profondeurs 10, 15, 20, 25, 30, 40, 50, 75, 100 (src/contenu/fragments.ts:206-349).
- Arbre complet à « 1 h 19 » (README.md:116, mesure de la version 1.7.0) contre 1 h 17 min 58 s : la simulation relancée sur le code actuel (1.9.2) donne 1 h 17 min 58 s, comme TEST-JOUEURS.md:115. Le README est en retard.
- « 28 micro-cycles » contre « 26 Réentraînements de moins d'une minute » : même partie simulée, deux seuils de comptage. Le relevé donne 28 cycles de 3 s à 2 min 27 s, dont 26 sous la minute ; total 43 = 6 + 28 + 9.
- « 6 Changements de paradigme par univers » contre « 12 » : dépend de la politique de jeu, pas d'une règle. 6 vient du joueur simulé (changement si le gain atteint la moitié des Paradigmes détenus, outils/partie.ts:120) ; 12 vient d'une partie pilotée par la règle de la Réentraîneuse (src/noyau/automates.ts:150-153).
- Diffusion à 123 Paradigmes, « 19,7 » contre « 20,7 » : 19,68 fois la production pour la part due aux clics seule, 20,68 en comptant la production passive. Même calcul, deux présentations.
- Dilemmes tranchés à 1 h 25 min 56 s contre 57 s : une seconde d'écart selon que l'on date le choix ou le succès qui le suit. Sans portée.
- Seuil du Réentraînement à 1e7 « jusqu'à la 1.1.0 » contre « avant la 1.2.0 » : même information (src/noyau/prestige.ts:11, PLAN.md:110). Valeur actuelle : 1e6 (src/noyau/prestige.ts:14).
- Coût d'Écho long « 1 puis +1 » contre « 1 + niveau » : identique, coutBase + haussePrix × niveau (src/noyau/echos.ts:21-23, src/contenu/reminiscences.ts:51-52).
- Durée d'un univers « d'environ 1 h 37 » présentée comme une propriété du jeu : c'est le produit de la constante de 8 minutes du simulateur (outils/partie.ts:27, 120), pas une règle. Un vrai joueur peut être bien plus lent ou plus rapide.

## I.5 Affirmations invalidées ou confirmées
Plusieurs concernent la documentation du projet (README, PLAN, TEST-JOUEURS), qui est en retard sur le code.

- Lecteur 5 : « 9 succès portent sur les prestiges ». Faux : sa propre liste en compte 10 (src/contenu/succes.ts:116-189), 11 avec « Rester ».
- TEST-JOUEURS.md:139 : palier affiché « ×2 à 10 ». Faux : les paliers sont à 25, 50, 100 puis doublement (src/noyau/materiel.ts:78-92), la carte affiche « ×base à prochainPalier » (src/interface/rendu.ts:319-322), et c'est ainsi depuis la 0.1.0 (CHANGELOG.md:444). Le guide de test fera chercher aux testeurs un texte qui n'existe pas.
- PLAN.md:117 : arbre « permanent » qui donnerait des automates. Faux sur les deux points : aucun nœud ne donne d'automate (src/contenu/intuitions.ts:5-20) et l'arbre est effacé à chaque Changement de paradigme (src/noyau/paradigme.ts:75). Le commentaire src/contenu/intuitions.ts:3 (« Un nœud acheté l'est pour toujours ») est faux lui aussi.
- PLAN.md:124 : « 1 à 3 lois » par univers. Obsolète : une loi, deux à partir de la Profondeur 5 (src/noyau/univers.ts:30, 42).
- README.md:14 : « environ 3 heures pour atteindre la première Descente ». La simulation relancée donne 2 h 40 min 04 s pour le joueur simulé ; README.md:121 indique lui-même que la mesure avec Réminiscences n'est pas faite.
- « Seul le journal te suit » (src/interface/descente.ts:138-141) et « Efface tout sauf le journal » (src/noyau/descente.ts:38, src/noyau/etat.ts:52, src/noyau/descente.test.ts:183) : faux depuis les versions 0.7.0 et 1.3.0 ; le code recopie journal, stats, succès, automates, Réminiscences, déviations et Échos (src/noyau/descente.ts:44-53).
- Commentaire src/noyau/prestige.ts:49-50 (« Efface le cycle (Calcul, matériel, améliorations) ») : incomplet, Données et Recherches sont aussi effacées (l.61-68).
- « Première Descente toujours entre 2 h 30 et 3 h simulées » (PLAN.md:239) présenté comme un garde-fou : ce n'est pas vérifié par le code. Seuls deux garde-fous existent en test : premier Réentraînement entre 25 et 45 min, deuxième cycle sous 75 % du premier (src/noyau/equilibrage.test.ts:15-30).
- Affirmations vérifiées et CONFIRMÉES : 30 succès et 17 types de condition (src/contenu/succes.ts) ; 50 entrées principales et 9 annexes ; 17 scènes écrites ; total des 18 améliorations = 3 532 410 250 (recalculé) ; blocage de la production après Réentraînement (relancé) ; règle de la pastille (src/interface/onglets.ts:23-28) ; textes des trois panneaux.
- Chiffres de lecteurs que je n'ai PAS pu re-mesurer et qu'il faut traiter comme non confirmés : 3 727 niveaux de Théorèmes en 14 h ; 47 entrées sur 50 et 20 succès sur 30 à la première Descente ; première Descente entre 2 h 37 et 2 h 42 selon l'architecture ; 27 s d'écart selon les dilemmes ; 1 h 28 de dernière ère à la Profondeur 6.

## I.6 Réponses aux questions ouvertes

- Le blocage après Réentraînement est-il voulu ? Non, d'après le code : les tests de parties automatisées posent calcul = 15 et calculTotal = 15 avant de lancer les automates (src/noyau/retention.test.ts:305-319, src/noyau/echos.test.ts:174-215), ce qui contourne le cas réel, et PLAN.md:87 promet un jeu qui tourne seul. Cause exacte : src/noyau/materiel.ts:143 (visibilité sur calculTotal) + src/noyau/prestige.ts:61-62 (calculTotal remis à 0) + src/noyau/automates.ts:40 (matériel non visible ignoré). C'est un défaut indépendant de la refonte, corrigeable seul.
- Peut-on changer le système de prestige sans casser les sauvegardes ? Oui, avec une migration. La lecture est tolérante : nœud, Théorème, architecture, automate ou Réminiscence inconnus sont ignorés (src/sauvegarde/sauvegarde.ts:273-277, 303, 309-314) ; les migrations sont numérotées (l.69-124, version 12 à la l.20) et il existe un précédent de retrait d'un système entier, l'Énergie, en v11 vers v12. Deux garde-fous devront changer si le gain d'Échos devient variable : echos > profondeur et echosDepenses > echos rejettent la sauvegarde (l.320, 352) ; une Réminiscence au-dessus de son niveau maximal est refusée (l.332-334).
- Quel style de jeu est visé ? PLAN.md:87 : sessions de 2 à 5 minutes actives puis jeu qui tourne seul, onglet fermé compris ; PLAN.md:129 : un objectif atteignable en moins d'une heure et un objectif lointain visible ; PLAN.md:136 : jamais plus d'un nouveau panneau à la fois. Le code actuel va à l'inverse sur le premier point (voir cause d'ennui 9).
- La refonte est-elle permise par le plan ? PLAN.md:233 dit « On ne touche pas : les trois prestiges, l'arbre d'Intuitions, la Recherche, les Réminiscences, les quatre automates restants, les succès… » : c'est la règle de la phase de dégraissage. La demande de l'utilisateur la contredit explicitement ; c'est à lui de la lever, et le plan devra être mis à jour en conséquence.
- Le récit dépend-il des couches de prestige ? Oui, fortement : 18 des 50 entrées principales se déclenchent sur un état de prestige (reentrainements ×3, nœud ×2, changements ×3, architecture ×3, theoremes ×2, paradigmes ×2, profondeur ×3 ; src/noyau/journal.ts:6-47), plus 3 annexes et 4 des 7 moments d'univers (src/noyau/journalUnivers.ts:28-36). Sont câblés en dur : les nœuds « memoire-des-gestes » et « architecture-profonde », les seuils 1 et 10 Théorèmes, 50 et 100 Paradigmes (src/contenu/journal.ts:277, 391, 456, 465, 491, 501). Toute fusion ou suppression de couche oblige à recâbler ces déclencheurs.
- Une même loi peut-elle revenir deux univers de suite ? Oui : loisDe n'écarte que le tirage précédent de la même Profondeur après une déviation (src/noyau/univers.ts:39-53 ; test src/noyau/descente.test.ts:75-85). Une deuxième déviation peut redonner le premier tirage, pour 1 Écho de plus.
- Les simulations existantes permettent-elles de juger une refonte ? En partie. outils/partie.ts et src/noyau/simulation.ts modélisent un joueur à 3 clics par seconde pendant 600 s par cycle (src/noyau/simulation.ts:19), des cycles de 8 min après l'arbre (outils/partie.ts:27) et n'évaluent Paradigme et Descente que juste après un Réentraînement (l.91-156). Il n'existe aucun profil de joueur passif ; il faudra en ajouter un pour mesurer l'ennui d'un joueur « idle ».
- Y a-t-il des retours de vrais joueurs ? Non : TEST-JOUEURS.md décrit un protocole et des hypothèses (l.133-158), et PLAN.md:237 note le test comme restant à mener. Tous les horaires cités viennent du joueur simulé.
- La confirmation est-elle cohérente entre les achats irréversibles ? Non : une Réminiscence s'achète en un clic sans confirmation (src/interface/descente.ts:86) alors que dévier en demande deux (l.68-80), pour le même prix d'un Écho non remboursable.

## I.7 Ce qui n'a pas été couvert

- Racine de tous les chemins cités : . Aucun fichier du projet n'a été modifié, créé ou supprimé ; aucun commit. Les vérifications par exécution ont été faites depuis le dossier temporaire de session, en lecture seule sur le projet.
- Non lus, touchant de près le sujet : src/contenu/epilogue.ts (texte de fin, lié à la Profondeur 5 et à « Rester ») et outils/lire-journal.ts.
- Non lu : src/interface/style.css. Conséquence : je ne peux rien affirmer sur la hiérarchie visuelle des trois panneaux de prestige (taille, couleur, ordre réel à l'écran, comportement sur mobile), qui pèse pourtant sur la compréhension.
- Non lus : src/interface/dom.ts, src/interface/son.ts, src/interface/parametres.ts (un réglage pourrait toucher aux confirmations ou aux notifications), src/sauvegarde/stockage.ts, src/sauvegarde/autreOnglet.ts, src/noyau/horloge.ts, outils/service-worker.js, vite.config.ts.
- Lus en partie seulement : src/contenu/journal.ts (lignes 70-215 et 294-384 non lues ; les déclencheurs ont été relevés par recherche de motif, pas le texte de chaque entrée), src/contenu/fragments.ts (structure et début), src/noyau/sansplafond.test.ts (60 premières lignes), CHANGELOG.md (recherche de motif, pas de lecture suivie).
- Fichiers de test : lus par extraits ciblés (equilibrage, retention, echos, descente). Je n'ai pas inventorié tous les tests qui casseraient lors d'une refonte ; cet inventaire reste à faire avant de chiffrer le travail.
- Comportement au-delà de la Profondeur 4 : non simulé par moi. Ce qui est dit sur la Profondeur 5 et suivantes vient de la lecture du code (deux lois, fin, arrivées générées) ou des lecteurs, pas d'une partie rejouée.
- Aucune donnée de vrai joueur n'existe dans le dépôt : l'incompréhension et l'ennui sont déduits du code, des textes affichés et du joueur simulé. Le classement des causes est un jugement argumenté, pas une mesure.
- Jeu réellement affiché dans un navigateur : non lancé. Les constats d'interface (panneaux cachés, pastille, textes) viennent de la lecture de index.html et de src/interface/, pas d'une observation à l'écran.

---
# Partie II : les 20 pistes

Liste fusionnée à partir des quatre refontes. Chaque piste porte les verdicts des trois contre-experts.

## II.1 Tableau d'ensemble

| Piste | Titre | Famille | Effort annoncé | Débutant | Code | Équilibrage |
|---|---|---|---|---|---|---|
| P1 | Le cycle redémarre seul après chaque reset (correctif du blocage) | correctif | petit | modifier | modifier | modifier |
| P2 | Avant et après chaque reset : fiche Perdu / Gardé / Gagné tirée du code, confirmation chiffrée, bilan | clarte | moyen | modifier | modifier | modifier |
| P3 | Vitrine : voir ce qu'on achètera avant de repartir, ne plus rien recacher après une Descente | clarte | petit | modifier | garder | garder |
| P4 | Repère « bon moment » sur les trois boutons, pastille qui veut dire quelque chose, ligne « Plus loin » | clarte | moyen | modifier | modifier | modifier |
| P5 | La valeur actuelle à la place des formules, soldes dits en clair, détail de la production | clarte | moyen | modifier | garder | garder |
| P6 | Un seul nom par chose, lexique, et l'onglet rangé en étages avec automates et lois à leur place | clarte | gros | modifier | modifier | modifier |
| P7 | Gestes sans décision : Théorèmes en un clic, automates allumés à l'obtention | simplification | petit | modifier | modifier | modifier |
| P8 | Simulateur à profils de visites et garde-fous chiffrés | rythme | moyen | garder | modifier | modifier |
| P9 | Rien ne se rachète deux fois : l'arbre acquis pour l'univers, Données et Recherches gardées au Réentraînement | simplification | moyen | modifier | modifier | modifier |
| P10 | Chaîne d'automates : chaque couche automatise la précédente, y compris le Changement de paradigme | rythme | moyen | modifier | modifier | modifier |
| P11 | Un vrai hors-ligne : l'absence rejoue les automates, sans Réminiscence à acheter | rythme | moyen | garder | modifier | modifier |
| P12 | Descente à gain variable : attendre ou pousser rapporte des Échos | choix | petit | modifier | modifier | modifier |
| P13 | L'Écho devient une vraie monnaie : c'est la Profondeur qui multiplie | simplification | petit | garder | garder | garder |
| P14 | Les portes : le joueur choisit la loi de son prochain univers, et une loi rude se paie en Échos | choix | moyen | modifier | modifier | modifier |
| P15 | Boutique d'Échos refaite : des Réminiscences à niveaux, de quoi dépenser sur la durée | choix | moyen | modifier | modifier | modifier |
| P16 | Paliers de Profondeur visibles à l'avance et objectifs longs (records, succès de construction, Atlas, Sonde) | rythme | gros | modifier | modifier | modifier |
| P17 | L'arbre devient trois réglages exclusifs, les Théorèmes tombent tout seuls | choix | moyen | rejeter | rejeter | rejeter |
| P18 | Trois architectures = trois rapports au Réentraînement | choix | moyen | rejeter | rejeter | rejeter |
| P19 | Principes (les Paradigmes se dépensent) et Serments (contrainte volontaire payée +1 Écho) | choix | gros | rejeter | rejeter | rejeter |
| P20 | Modèle à deux resets : « un zéro de plus à ton record = 1 Intuition », le Paradigme devient un palier | simplification | gros | rejeter | rejeter | rejeter |

## II.2 Détail de chaque piste

### P1. Le cycle redémarre seul après chaque reset (correctif du blocage)

Famille : correctif · Effort annoncé : petit · Origine : clarte 1, fusion 7, profondeur 8, rythme 1

**Problème résolu.** Incompréhension 5 ; ennui 5 et 9. Défaut indépendant de la refonte, relevé par les quatre concepteurs : après un Réentraînement la production reste à 0 tant que le joueur n'a pas cliqué, et une absence de 8 h avec Veille s'arrête au premier Réentraînement.

**Règles concrètes.** Chemins relatifs à . (a) Après Réentraînement, Changement de paradigme et Descente : calcul = max(Calcul de départ donné par Bagages, 15) ; 15 = prix du Portable. calculTotal reste à 0, donc ni le gain d'Intuitions ni les déclencheurs de journal lus sur calculTotal (src/noyau/journal.ts:11, src/noyau/journalUnivers.ts:30) ne bougent. (b) Visibilité (src/noyau/materiel.ts:143) : un matériel jamais possédé apparaît si max(calculTotal, calcul) >= la moitié de son prix. Avec Bagages (1 000 Calcul) : Portable (15), Carte graphique (100) et Baie (1 100, car 1 000 >= 550) sont visibles. (c) Acheteuse (src/noyau/automates.ts:55-63, relu : elle s'arrête dès que le meilleur achat n'est pas payable) : si la production vaut 0, elle achète le meilleur matériel abordable (meilleurMateriel(etat, true)). Le prototype du concepteur rythme montre que sans (c) les univers sous la loi « La place manque » restent bloqués 1 h 15 à la Profondeur 5. (d) Tests : retirer la mise en scène calcul = 15 / calculTotal = 15 (src/noyau/retention.test.ts:305-319, src/noyau/echos.test.ts:174-215) ; ajouter « après reentrainer(), 3 600 s d'automates sans clic donnent une production > 0 » et « 8 h d'absence avec Veille et Réentraîneuse font au moins 2 Réentraînements ». Texte en début de cycle : « Noor a laissé de quoi rallumer un Portable. » Mesure : 603 clics de relance par univers joué aux automates, 0 après. Variantes des autres concepteurs, équivalentes pour le joueur : calculTotal = 15 aussi (rythme, plus simple mais avance d'une seconde les entrées lues sur calculTotal) ; 1 Portable offert (profondeur) ; visibilité jugée sur le record de l'univers (fusion).

**Dépendances.** aucune

**Incompatible avec.** rien

#### Contre-expertise joueur débutant : modifier

**Raisons.** Indispensable : c'est le seul écran vide que 100 % des débutants rencontrent. Mais la variante (b) retenue fait clignoter le matériel : avec Bagages, la Baie est visible à 1 000 Calcul (1 000 >= 550), puis disparaît dès que le joueur dépense et repasse sous 550, puisque calculTotal reste à 0. Une carte qui apparaît puis s'efface est pire qu'une carte absente. Le texte « Noor a laissé de quoi rallumer un Portable » est faux dans le récit dès le 3e Changement (Noor n'écrit plus) et dans tout univers de Profondeur >= 1 (c'est la voix écho> qui opère).

**Preuve.** src/noyau/materiel.ts:137-144 (visibilité sur calculTotal, sans mémoire) ; src/contenu/generateurs.ts:28-42 (15, 100, 1 100) ; src/contenu/journal.ts:443-449 et 508-518 ; src/noyau/automates.ts:55-63 (l'Acheteuse s'arrête si le meilleur n'est pas payable).

**Correction demandée.** Prendre la variante rythme : calcul = calculTotal = max(Bagages, 15). La valeur est monotone, donc rien ne disparaît. Texte neutre : « Il reste de quoi rallumer un Portable. » Élargir (c) : si le meilleur achat n'est pas payable dans les 60 s au rythme actuel, l'Acheteuse prend le meilleur abordable. Ajouter le test « aucune carte de matériel visible ne redevient cachée au cours d'un cycle ».

#### Contre-expertise faisabilité dans le code : modifier

**Raisons.** Le diagnostic et les trois règles sont justes, je les ai exécutées sur une copie corrigée du code (hors projet). Code actuel : après reentrainer() avec arbre complet, 3 600 s d'automates sans clic = 3 600 s à production nulle ; 8 h d'absence avec Veille = 1 Réentraînement. Avec (a)+(b)+(c) : production 8,5e15 après 1 h, 19 Réentraînements ; 8 h avec Veille = 15 Réentraînements. La règle (c) est bien indispensable : sans elle, sous « La place manque », après un Changement de paradigme (15 Calcul, Carte graphique à 20 visible et meilleur ratio) la production reste à 0 pendant 3 600 s. Deux défauts : la visibilité (b) sur max(calculTotal, calcul) n'est pas monotone (une carte apparaît puis disparaît), et le garde-fou « 0 seconde à production nulle » est inatteignable. La variante « calculTotal = Calcul de départ » est à écarter : elle donne des Intuitions gratuites sous Diffusion.

**Preuve.** (dossier temporaire de session)/faisabilite/e1.mjs. Scintillement mesuré : Baie visible au départ (1 000 >= 550), invisible après 4 Cartes graphiques (Calcul 501, cumul 0). Production nulle : 18 s pour 19 resets (1 s par reset, les automates passent une fois par seconde, src/main.ts:257-268). Intuitions gratuites : prestige.ts:34-36 donne ⌊√(1000/1e6) × bonus⌋ >= 1 dès bonus >= 32, soit Diffusion à 62 Paradigmes (41 avec le dilemme de l'interrupteur). Tests touchés : retention.test.ts:305-319 et echos.test.ts:174-215 (restent verts, mise en scène à retirer) ; materiel.test.ts:206-211 et objectif.test.ts:10 exigent que le Portable reste caché dans une partie neuve.

**Correction demandée.** (b) devient : un matériel jamais possédé est visible si calculTotal + départ >= moitié du prix, avec départ = max(calculDeDepart(etat), 15) si reentrainements > 0 ou changements > 0 ou profondeur > 0, sinon 0 (materiel.ts:143 ; materiel.ts importe déjà prestige.ts, pas de cycle d'import). Vérifié sur copie : plus de scintillement, mêmes chiffres, partie neuve inchangée, aucun champ de sauvegarde. Garde-fou réécrit : « au plus 1 passage d'automates (1 s) à production nulle par reset ». Garder calculTotal à 0 après un reset. Effort petit confirmé : prestige.ts:61, paradigme.ts:78, descente.ts:43, materiel.ts:143, automates.ts:55-63. Aucun déclencheur de journal touché.

#### Contre-expertise game design et équilibrage : modifier

**Raisons.** Correctif sans décision à juger, indispensable à tout le reste. Côté équilibrage, une seule variante tient : celle de l'expert code (calculTotal reste à 0, visibilité jugée sur calculTotal + Calcul de départ). La variante « calculTotal = Calcul de départ » ouvre un gain gratuit : ⌊√(1000/1e6) × bonus⌋ vaut 1 dès que le bonus d'Intuitions atteint 32, soit Diffusion à 62 Paradigmes, donc des Intuitions à chaque reset sans rien produire. Le garde-fou « 0 seconde à production nulle » est faux par construction (1 passage d'automates par reset).

**Preuve.** src/noyau/prestige.ts:35 (racine du Calcul cumulé × bonus) ; src/noyau/paradigme.ts:116-120 (Diffusion ×(1 + 0,5 × Paradigmes)) ; mes 30 simulations avec amorce à 15 Calcul : « secondes à production nulle 0 » partout ((dossier temporaire de session)/adverse/B/*.txt).

**Correction demandée.** Prendre la règle de l'expert code telle quelle. Ajouter au test de non-blocage une ligne d'équilibrage : « après un reset, intuitionsAGagner(etat) vaut 0 tant que rien n'a été produit, quelle que soit l'architecture ».

### P2. Avant et après chaque reset : fiche Perdu / Gardé / Gagné tirée du code, confirmation chiffrée, bilan

Famille : clarte · Effort annoncé : moyen · Origine : clarte 2, clarte 9, fusion 6, fusion 7, rythme 2, rythme 7

**Problème résolu.** Incompréhension 2 (textes effacé / gardé faux dans les trois panneaux), 1 et 4 (aucun récapitulatif, aucune comparaison avec le cycle précédent) ; ennui 8 en partie (bilan d'absence muet) ; confirmations incohérentes entre achats irréversibles.

**Règles concrètes.** VOLET A (petit, sans sauvegarde). Nouveau fichier src/contenu/resets.ts : pour chaque reset, un objet « satisfies Record<keyof EtatJeu, 'efface' | 'garde' | 'gagne'> », un libellé joueur par champ et une condition « déjà découvert » (pas de « Paradigmes » avant 10 Intuitions de l'ère, pas d'« Échos » avant le panneau Descente). Test resets.test.ts : état où chaque champ diffère du défaut, on applique chaque reset, un champ est modifié si et seulement s'il est classé efface ou gagne ; un champ non classé empêche la compilation. Textes générés, par exemple avec les règles actuelles : « Perdu : Calcul, matériel, améliorations, Données, Recherches. / Gardé : Intuitions, arbre, Théorèmes, mise en ligne, Confiance, Paradigmes, Échos, automates, succès, journal. / Gagné : +N Intuitions. » Changement de paradigme : ajouter « Tant que l'arbre n'est pas racheté : base du clic ×1 au lieu de ×5, absences comptées 8 h au lieu de 24 h ». Onglet En ligne : « Les Données et les Recherches repartent de zéro à chaque Réentraînement. La Confiance reste. » Supprimer « Seul le journal te suit » (src/interface/descente.ts:138-141) et corriger les commentaires faux (src/noyau/descente.ts:38, etat.ts:52, prestige.ts:49-50, src/contenu/intuitions.ts:3, intitulé de descente.test.ts:183). Si les règles changent (P9, P20), seule la table change. VOLET B (moyen, champs en plus dans la sauvegarde). Confirmation : premier clic = fiche avec les vrais chiffres + boutons Confirmer / Annuler, délai 4 000 -> 8 000 ms (« Tu perds : 61 milliards de Calcul, 392 exemplaires, 18 améliorations, 3 400 Données, 6 Recherches. Tu gagnes : +245 Intuitions »). Même double clic pour une Réminiscence que pour tout achat d'Écho. Après le reset, une ligne reste jusqu'au suivant : « Cycle 14 : 8 min 02 s, +235 Intuitions. Cycle précédent : 7 min 49 s, +2. » ; de même pour l'ère et l'univers. Champs : dureeEre, dureeUnivers, et dans stats dernierCycle, cyclePrecedent, derniereEre, dernierUnivers ({ duree, gain } ou null). Bilan d'absence (src/interface/panneauSauvegarde.ts:140-148) : « Pendant ton absence de 7 h 40 : +X Calcul, 12 Réentraînements, +3 400 Intuitions. Prêt maintenant : changer de paradigme (+4 Paradigmes). » La dernière ligne est toujours la décision qui attend. Variante fusion : deux clics pour les 3 premiers Réentraînements, un seul ensuite.

**Dépendances.** P4 pour la ligne « Prêt maintenant » du bilan d'absence

**Incompatible avec.** rien

#### Contre-expertise joueur débutant : modifier

**Raisons.** Volet A : dire vrai est non négociable, mais la ligne « Gardé » proposée cite 10 noms (13 mots), dont plusieurs que le débutant n'a jamais vus. Volet B : un délai de 8 000 ms avec des boutons Confirmer / Annuler est contradictoire : la fiche de 20 mots s'efface pendant qu'un lecteur lent la lit, et un délai plus long augmente le risque de double appui involontaire sur téléphone. La ligne « Cycle 14 : … Cycle précédent : … » devient du bruit dès que la Réentraîneuse tourne (cycles de 20 à 60 s mesurés). Enfin la fiche honnête rend la Descente absurde à lire : on perd ×201 (200 Paradigmes) pour gagner ×3, et rien ne dit pourquoi cela vaut le coup.

**Preuve.** Comptage : panneau Réentraînement actuel = 35 mots (src/interface/prestige.ts:147-158) ; avec les textes proposés par P2 + P4 + P5 = environ 95 mots. Simulation relancée (repère appliqué dès le 1er cycle) : cycles de 20 à 49 s dès la 2e ère.

**Correction demandée.** Fiche en 2 lignes : « Perdu : … » complet, « Gagné : +N Intuitions (production ×3 avec le premier élément de l'arbre) », puis « Tout le reste est gardé. » Pas de minuterie : la fiche reste jusqu'à Annuler, et Confirmer n'est pas placé sous le doigt du premier appui. Bilan de cycle seulement après un reset manuel. Ajouter un champ « temps de retour » : « La dernière fois, tu es revenu à ce niveau en 2 min 10 s. » Garder le bilan d'absence tel quel (3 lignes au plus, la dernière est la décision). Le livrer dans la même version que P10, pas une version après.

#### Contre-expertise faisabilité dans le code : modifier

**Raisons.** Faisable. Les lignes citées sont exactes (interface/descente.ts:139, noyau/descente.ts:38, etat.ts:52, prestige.ts:49-50). « satisfies Record<keyof EtatJeu, …> » compile (TypeScript 7, strict). Mais trois classes ne suffisent pas pour que le test « modifié si et seulement si classé » passe : reentrainer() modifie aussi reentrainements, stats et dureeCycle (prestige.ts:56-68), descendre() modifie deploye selon Héritage (descente.ts:53). Volet B : BilanHorsLigne ne porte que gain et reentrainements (horsligne.ts:8-17) ; le bilan « Cycle 14 : 8 min 02 s » devient illisible dès que la Réentraîneuse tourne. Aucun test automatique ne couvre l'interface (seul format.test.ts existe dans src/interface).

**Preuve.** prestige.ts:56-68 ; descente.ts:43-54 ; horsligne.ts:8-17 ; relance du prototype avec le vrai plafond de l'Acheteuse : 160 à 279 Réentraînements automatiques par univers, soit un toutes les 5 à 15 s ((dossier temporaire de session)/faisabilite/r1-base-cap50.txt).

**Correction demandée.** Quatre classes : efface, garde, gagne, compteur (modifié mais non affiché : reentrainements, stats, dureeCycle, changements, profondeur). Une entrée peut être une fonction de l'état (deploye à la Descente). Le test compare serialiser(avant) et serialiser(après) champ par champ. Volet B : ajouter intuitions et changements à BilanHorsLigne ; dès que la Réentraîneuse est allumée, la ligne de bilan passe à l'ère (« Ère 4 : 12 min, 34 Réentraînements, +35 Paradigmes »), pas au cycle. Champs dureeEre et dureeUnivers : migration additive, à grouper avec la v13.

#### Contre-expertise game design et équilibrage : modifier

**Raisons.** Aucun effet sur les nombres. Mais une fiche exacte rend visible un défaut d'équilibrage ressenti : la Descente affiche une perte énorme (×201 de Paradigmes) contre ×3. Ce qui vaut vraiment le coup, c'est la vitesse du retour (univers de 2 h 02 puis 23, 15, 12 min dans ma mesure), et la fiche ne le dit pas. Dès que la Réentraîneuse tourne, un bilan par cycle n'a plus de sens : avec les règles de P10 telles qu'écrites, un univers compte 121 à 263 Réentraînements automatiques.

**Preuve.** (dossier temporaire de session)/adverse/B/plancher-plein-regulier.txt (durées d'univers) ; mur-d06.txt et mur-d10.txt (121 et 263 Réentraînements par univers).

**Correction demandée.** Ligne « Gagné » en effet et en temps, tirée des records du joueur : « +1 Profondeur : production ×3. Ton dernier univers a été prêt en 23 min (le précédent : 2 h 02). » Bilan au niveau de la couche que le joueur pilote encore : cycle avant la Réentraîneuse, ère ensuite, univers à partir de la Profondeur 1.

### P3. Vitrine : voir ce qu'on achètera avant de repartir, ne plus rien recacher après une Descente

Famille : clarte · Effort annoncé : petit · Origine : clarte 3, fusion 3, rythme 5

**Problème résolu.** Incompréhension 3 : arbre caché avant le premier Réentraînement, Réminiscences cachées avant le premier Écho, tout redevient caché après chaque Descente.

**Règles concrètes.** (a) Arbre visible, grisé, dès l'apparition du panneau Réentraînement (100 000 de Calcul produit dans le cycle). Titre : « Arbre d'Intuitions · 10 Intuitions pour tout prendre (0 / 6) ». Chaque carte montre toujours son prix : « 1 Intuition » ou « 2 Intuitions · après Doigté » (remplace « Demande : … », src/interface/prestige.ts:164-171). Accroche avant le premier Réentraînement : « Ta première Intuition paie Mémoire des gestes : toute la production ×3. » (b) Théorèmes, tant que l'arbre est incomplet : une seule ligne « Ensuite : 3 Théorèmes répétables, à partir de 3 Intuitions ». (c) Réminiscences et choix des lois affichés grisés, avec leurs prix, dès que le panneau Descente apparaît (50 % du seuil). (d) Déjà vu : les conditions d'affichage lisent les statistiques, qui survivent à la Descente : arbre visible si stats.reentrainements > 0 (au lieu de etat.reentrainements, src/interface/prestige.ts:134) ; panneau Paradigme visible si stats.changements > 0 ou 10 Intuitions de l'ère (src/noyau/paradigme.ts:51-53). (e) Test : paradigmeVisible reste vrai juste après descendre(). Les cartes grisées portent aria-disabled et n'allument pas la pastille.

**Dépendances.** aucune

**Incompatible avec.** rien

#### Contre-expertise joueur débutant : modifier

**Raisons.** Bonne idée, mais (a) montre 6 cartes d'un coup à quelqu'un qui n'a jamais réentraîné, dont Résonance avec sa formule brute et le mot « ère », 45 minutes avant que ce mot existe. Dans le scénario A, les chaînes corrigées (P5) n'arrivent que deux versions plus tard : le lot 1.9.3 expose donc la formule plus tôt qu'aujourd'hui. Pour un joueur par sessions, le panneau apparaît pendant une absence : il découvre au retour le bilan, le panneau et 6 cartes en même temps, après 6 à 9 minutes de présence.

**Preuve.** src/interface/prestige.ts:44 (« Production ×(1 + 0,5 × √Intuitions gagnées dans l'ère) ») ; mesure hors projet : sessions de 3 min par heure à 1 clic/s, première Intuition possible à la 4e visite (9 min de présence, 3 h d'horloge) ; avec 4 h entre les visites, à la 3e (6 min de présence).

**Correction demandée.** Avant le premier Réentraînement : une seule carte entière (Mémoire des gestes, 1 Intuition, production ×3) et une ligne « Ensuite : 5 autres éléments, 10 Intuitions en tout ». Les 6 cartes avec leurs prix après le premier Réentraînement. Livrer dans le même lot les deux chaînes de P5 (Résonance en valeur actuelle, Doigté « Base du clic ×5 »). Garder (b), (d), (e) ; (c) suit le calendrier de P16.

#### Contre-expertise faisabilité dans le code : garder

**Raisons.** Lecture du code exacte et changement sans risque. dejaPrestige lit bien etat.reentrainements et intuitionsTotales (interface/prestige.ts:134), remis à 0 par creerEtat à chaque Descente (descente.ts:43). paradigmeVisible n'est appelé que par interface/paradigme.ts:106 et les tests. stats.changements et stats.reentrainements survivent à la Descente (descente.ts:48). Les cartes grisées portent déjà aria-disabled via desactiver(), donc le sélecteur de pastille (onglets.ts:25) ne s'allume pas. Aucun champ de sauvegarde, aucun déclencheur de journal.

**Preuve.** interface/prestige.ts:134, 156 ; noyau/paradigme.ts:51-53 ; noyau/descente.ts:43-48 ; interface/onglets.ts:23-28.

**Correction demandée.** Rien sur le fond. Écrire le test (e) dans paradigme.test.ts et un second pour l'arbre après descendre(). Reporter le point (c) (Réminiscences grisées) au moment où le catalogue d'Échos est figé, sinon il sera refait.

#### Contre-expertise game design et équilibrage : garder

**Raisons.** Pur affichage, aucun effet d'équilibrage. Montrer les prix avant de repartir révèle que l'arbre est une formalité de 10 Intuitions (un cycle en rapporte 235 dès la première ère) : c'est honnête et cela prépare P9, où l'arbre ne se paie qu'une fois. Rien à redire de ma lentille ; je suis les réserves des deux autres experts sur le nombre de cartes montrées avant le premier Réentraînement.

**Preuve.** cartes-resume.txt, couche 1 : arbre 10 Intuitions, +235 au 7e cycle ; src/contenu/intuitions.ts:33-82.

### P4. Repère « bon moment » sur les trois boutons, pastille qui veut dire quelque chose, ligne « Plus loin »

Famille : clarte · Effort annoncé : moyen · Origine : clarte 4, clarte 5, fusion 7, profondeur 8, profondeur 9

**Problème résolu.** Incompréhension 4 (rien n'indique quand réinitialiser), 10 (« Prochain » ne vise jamais une couche haute), 1 (formules cachées, dites en une phrase) ; ennui 8 en partie.

**Règles concrètes.** Nouveau fichier src/noyau/repere.ts, source unique pour l'écran, la pastille, la ligne « Plus loin » et les automates. RÉENTRAÎNER : bon moment si gain >= 1 et gain >= Intuitions de l'ère (règle de doitReentrainer, src/noyau/automates.ts:150-153). Trois états : trop tôt « Première Intuition à 1 million de Calcul produit dans ce cycle (tu en es à 420 000) » ; possible « +180 Intuitions. Bon moment à +245 : encore 28 milliards de Calcul, environ 2 min » ; bon moment « ce cycle double tes Intuitions de l'ère (+245 pour 245) ». Cible de Calcul = (Intuitions de l'ère / bonus)² × 1 million. Phrase fixe : « 4 fois plus de Calcul donne 2 fois plus d'Intuitions. » Chrono : « Cycle en cours : 6 min 12 s ». CHANGER DE PARADIGME : bon moment si gain >= 1 et (gain >= ⌈Paradigmes / 2⌉ ou Paradigmes + gain >= seuil de Descente) ; phrase fixe « +1 Paradigme chaque fois que tes Intuitions de l'ère doublent ». DESCENDRE : jauge Paradigmes / seuil ; avec le forfait actuel « Descends dès que c'est possible : c'est toujours +1 Écho » ; avec P12 « Descendre (+2 Échos) · 3e Écho à 480 Paradigmes ». PASTILLE (src/interface/onglets.ts:23-28) : allumée seulement sur bon moment, Descente possible, élément d'arbre achetable, Réminiscence à niveau unique achetable ; Écho long ne l'allume plus. LIGNE « PLUS LOIN » sous « Prochain » : capSuivant(etat) dans src/noyau/objectif.ts, premier cas vrai : (1) Descente possible ; (2) Réminiscence à niveau unique payable ; (3) Changement au bon moment ; (4) arbre ou Théorème payable ; (5) Réentraînement au bon moment ; (6) pas encore en ligne après 1 Réentraînement (250 000 Calcul) ; (7) jalon suivant (« compléter l'arbre : 4 / 6, encore 6 Intuitions », « descendre à 100 Paradigmes : tu en as 43, +12 prêts »…). Un test par règle, une dizaine. Mesures existantes : règle de doublement = première Descente à 2 h 14 min 53 s, contre 2 h 40 min 04 s (cycles de 8 min) et 4 h 03 (16 min). Écrire « repère », pas « meilleur moment ». Variantes : taux affiché « X Intuitions par minute, cycle précédent Y » (profondeur) ; « prochaine Intuition dans environ 4 min » (fusion, à utiliser avec P20, où les trois règles ci-dessus sont à réécrire).

**Dépendances.** P8 pour re-mesurer le repère de la couche 2

**Incompatible avec.** rien

#### Contre-expertise joueur débutant : modifier

**Raisons.** Le repère tient, y compris dans la première ère, ce que personne n'avait mesuré. Mais il est trop bavard (repère + phrase fixe + chrono = 3 lignes), son texte est absurde au premier Réentraînement (« double tes Intuitions de l'ère : +1 pour 0 ») et emploie « ère » avant que le mot existe. Surtout, suivi à la lettre sans automates, il demande 118 Réentraînements pour la première Descente : la pastille « bon moment » se rallume toutes les 20 à 60 s et redevient permanente. Les phrases fixes (« 4 fois plus de Calcul donne 2 fois plus d'Intuitions ») énoncent une formule sans dire quoi faire.

**Preuve.** Simulation relancée hors projet (moteur du projet, graine 20261202, repères P4 dès le 1er cycle) : première ère en 5 cycles (+1, +1, +2, +4, +8), arbre complet à 1 h 15 min 55 s (référence 1 h 17 min 58 s), première Descente à 2 h 08 min 25 s (référence 2 h 40 min 04 s), 118 Réentraînements, 11 Changements. Sortie : (dossier temporaire de session)/debutant/p4.txt

**Correction demandée.** Une ligne de 12 mots au plus, trois états : « Trop tôt : première Intuition dans 4 min », « Tu peux réentraîner : +3 Intuitions », « Bon moment : +8 Intuitions ». Phrases fixes et chrono derrière le « ? » du panneau. Dès que la Réentraîneuse est allumée, l'étage 1 n'allume plus jamais la pastille. Ne pas livrer P4 avant P10 (ordre du scénario A à inverser). « Plus loin » : garder, 60 caractères au plus, affichée seulement à partir de l'apparition du panneau Réentraînement.

#### Contre-expertise faisabilité dans le code : modifier

**Raisons.** Faisable, formules justes (cible = (Intuitions de l'ère / bonus)² × 1e6 découle de prestige.ts:34-36). Quatre points à corriger. (1) La pastille est un pur sélecteur CSS (onglets.ts:18-29) : il faut poser une classe sur les boutons, pas appeler repere.ts depuis onglets.ts. (2) repere.ts ne doit pas importer automates.ts (objectif.ts importe déjà automates.ts) : doitReentrainer doit déménager dans repere.ts. (3) La règle de la couche 2 (moitié des Paradigmes) est la constante arbitraire du joueur simulé (outils/partie.ts:120) alors que l'Aiguilleuse de P10 prend 25 % : deux chiffres pour la même décision. (4) Au-delà de 1e40 de Calcul cumulé la cible n'est plus distincte du cumul (objectif.ts:50-53) : « encore X Calcul, environ 2 min » serait faux. Dans le scénario B, le repère de la couche 1 ne sert que de 0 h 36 à 1 h 17, ensuite la Réentraîneuse décide.

**Preuve.** interface/onglets.ts:18-29 ; noyau/objectif.ts:50-53 ; outils/partie.ts:120 ; noyau/automates.ts:150-153 ; premières fois mesurées (r1-base-cap50.txt) : 1er Réentraînement 0 h 36 min 22 s, Réentraîneuse 1 h 17 min 46 s.

**Correction demandée.** Classe « bon-moment » posée par les trois panneaux sur leur bouton, classe « niveau-unique » sur les cartes de Réminiscence ; ATTENTION.prestige ne garde que ces sélecteurs. Une seule constante PART_CHANGEMENT (0,25) partagée par le repère et l'Aiguilleuse. Masquer la durée restante au-delà de 1e40. Dans B : livrer la ligne « Plus loin », le repère des couches 2 et 3 et la pastille ; pour la couche 1, seulement la phrase fixe et le chrono. Effort moyen confirmé, une dizaine de tests de noyau.

#### Contre-expertise game design et équilibrage : modifier

**Raisons.** Un repère « bon moment » n'ajoute pas une décision, il affiche la réponse. Or les trois réponses sont uniques : couche 1, doubler les Intuitions de l'ère ; couche 2, changer le plus tôt possible (mesuré : à la Profondeur 10, changer à 10 % des Paradigmes détenus boucle l'univers en 6 min 28 s, à 25 % en 34 min 37 s, donc la règle « moitié des Paradigmes » proposée ici est la plus mauvaise des trois) ; couche 3, descendre tout de suite (voir P12). Une décision à réponse unique s'automatise, elle ne s'affiche pas. Le repère n'a d'utilité qu'entre l'apparition d'une couche et l'arrivée de son automate.

**Preuve.** (dossier temporaire de session)/adverse/B/aig-d10-r10.txt (6 min 28 s, 37 ères) contre mur-d10.txt (34 min 37 s, 20 ères), même graine, même univers ; plein-attente1.txt contre plein-attente2.txt pour la couche 3.

**Correction demandée.** Garder la ligne « Plus loin » et la pastille. Repères : une seule source partagée avec les automates (jamais deux chiffres pour la même décision). Avec les planchers de P10 corrigée, le repère des couches 1 et 2 devient un simple compte à rebours (« Changement possible dans 1 min 12 s »). Couche 3 : afficher les deux durées, pas un conseil : « 2e Écho dans environ 10 min · un nouvel univers en prend environ 15 ».

### P5. La valeur actuelle à la place des formules, soldes dits en clair, détail de la production

Famille : clarte · Effort annoncé : moyen · Origine : clarte 6, fusion 4

**Problème résolu.** Incompréhension 7 (effets en formules ou en taux), 6 (double comptabilité des monnaies), 10 (grands nombres).

**Règles concrètes.** Résonance (src/interface/prestige.ts:44) : « Production ×8,8 en ce moment. Grandit avec tes Intuitions de l'ère, dépensées ou non. » Doigté : « Base du clic ×5 ». Architectures : nouvelle fonction facteurArchitecture(etat, architecture, paradigmes) ; chaque carte donne aujourd'hui et après (exemple à 3 Paradigmes, 392 exemplaires, +12 prêts : « Attention : ×6,9 aujourd'hui, ×30,4 après ce changement, avec ton matériel actuel » ; « Récurrence : ×1 au début d'un cycle, ×2,2 après 8 min, ×37 au plafond de 4 h »). Données : « Bonus actuel : production ×2,5. Prochain +0,5 à 10 000 Données. » et « Dépenser 90 % de tes Données ne retire que 0,5 au bonus. » Écho long : « Niveau 0 : ×3 par Écho, soit ×27 avec tes 3 Échos. Niveau 1 : ×3,5, soit ×42,9. » Soldes : « 12 à dépenser · 245 gagnées dans cette ère. Dépenser ne retarde pas le Paradigme. » et, tant que P13 n'est pas fait, « 3 Échos : production ×27 · 1 à dépenser. Un Écho dépensé continue de multiplier. » Bouton : « +235 Intuitions (dont Distillation ×1,5, Diffusion ×2,5) ». Détail de la production dans l'onglet Bilan : Arbre, Théorèmes, En ligne, Paradigmes, Architecture, Échos, Lois, Succès, chacun avec son ×N (fonctions déjà présentes dans productionUnitaire, src/noyau/materiel.ts:108-123). Grands nombres (src/interface/format.ts:11-22) : noms jusqu'à « billion » (moins de 10^15) puis « 1,75e25 », derrière un seul réglage ; mettre à jour format.test.ts.

**Dépendances.** aucune

**Incompatible avec.** rien

#### Contre-expertise joueur débutant : modifier

**Raisons.** Remplacer une formule par sa valeur retire des mots : à garder (Résonance, Doigté, architectures « aujourd'hui / après », Données, Écho long). Trois sous-points en ajoutent : le libellé du bouton avec décomposition (environ 70 caractères, 3 lignes sur un écran de 360 px) ; la phrase « Dépenser ne retarde pas le Paradigme », qui explique la double comptabilité au lieu de la supprimer ; le passage à « 1,75e25 » dès 10^15 avec un réglage en plus. Le Calcul dépasse 10^15 dans le premier univers : le débutant rencontrerait la notation « e » vers 1 h 30 au lieu de bien plus tard, sans qu'elle soit jamais expliquée.

**Preuve.** src/interface/format.ts:11-22 et 56-72 (noms jusqu'à 10^36 aujourd'hui) ; src/interface/paradigme.ts:18-33 (taux composés) ; src/interface/deploiement.ts:185-190 (phrase dissuasive sur les Données).

**Correction demandée.** Garder les remplacements. Décomposition du gain dans le détail du Bilan, pas sur le bouton. Les cartes d'architecture affichent la valeur à la place du taux (le taux passe derrière « ? »). Ne pas changer l'échelle des nombres ni ajouter de réglage ; à la première apparition d'une notation en « e », une ligne unique : « 1,75e25 = 1,75 suivi de 25 zéros ». Détail de la production : à faire en dernier.

#### Contre-expertise faisabilité dans le code : garder

**Raisons.** Tous les exemples chiffrés sont exacts au regard du code : Attention ×6,9 puis ×30,4 (1 + P × 0,005 × 392), Récurrence ×2,2 à 8 min et ×37 à 240 min pour 3 Paradigmes, Écho long 3,5³ = 42,9, Données ×2,5 à 999. Les facteurs existent déjà un par un dans productionUnitaire (materiel.ts:108-123). Seule fonction nouvelle : séparer l'architecture du ×(Paradigmes + 1) dans paradigme.ts:100-112. L'échelle « billion » = moins de 1e15 est juste (format.ts:11-22).

**Preuve.** noyau/paradigme.ts:100-112 ; noyau/materiel.ts:108-123 ; noyau/deploiement.ts:111-113 ; interface/format.ts:11-22 ; format.test.ts (8 tests à mettre à jour).

**Correction demandée.** À livrer en dernier : la moitié des textes dépend des règles finales (Échos qui multiplient ou non, arbre gardé ou non). Paliers et multiplicateurs par générateur restent hors du détail global, à dire en une ligne.

#### Contre-expertise game design et équilibrage : garder

**Raisons.** Indispensable à l'équilibrage lui-même : le détail de la production est l'outil qui montre quel multiplicateur pèse. Il va exposer deux faux choix qu'il faudra assumer ou corriger : l'affichage « aujourd'hui / après » des architectures montrera Attention très au-dessus de Récurrence dès que les cycles sont courts (à 200 Paradigmes : ×1 001 pour 1 000 exemplaires contre ×21 après 2 min de cycle), et les trois Théorèmes afficheront qu'un seul compte (Convergence).

**Preuve.** src/noyau/paradigme.ts:102-109 (Attention : Paradigmes × 0,005 × exemplaires ; Récurrence : Paradigmes × 0,05 × minutes de cycle) ; src/contenu/theoremes.ts:19-44.

**Correction demandée.** À livrer après le gel des règles, comme le dit l'expert code. Ajouter dans le Bilan une ligne « Ce cycle / cette ère / cet univers : durée » pour que le joueur lise lui-même le rythme.

### P6. Un seul nom par chose, lexique, et l'onglet rangé en étages avec automates et lois à leur place

Famille : clarte · Effort annoncé : gros · Origine : clarte 7, clarte 8, fusion 6, rythme 3, profondeur 8

**Problème résolu.** Incompréhension 8 (vocabulaire abondant jamais défini), 1 (trois resets empilés), 9 (automates rangés ailleurs) ; lois rappelées seulement en bas de l'onglet.

**Règles concrètes.** Deux volets de taille moyenne. VOLET VOCABULAIRE. Grille : Réentraîner / Intuitions / cycle ; Changer de paradigme / Paradigmes / ère ; Descendre / Échos / univers (la Profondeur est son numéro). Renommages d'affichage seulement, aucun identifiant ne change : onglet « Prestige » -> « Repartir » (fusion propose « Réentraîner ») ; « Calcul cumulé » -> « Calcul produit dans ce cycle » ; panneau « Déploiement » -> « En ligne » ; élément « Architecture profonde » -> « Réseau profond » (identifiant architecture-profonde gardé) ; « paliers de quantité » -> « paliers » avec « ×2 à 25 exemplaires » ; statistique « Descentes » -> « Profondeur atteinte » ; « une réponse par univers » -> « réponse définitive » avant le panneau Descente ; en-tête « Profondeur 2 · ère 3 · cycle 14 (6 min 12 s) ». Lexique : src/contenu/lexique.ts, 18 entrées de 25 mots au plus, chacune avec sa condition d'apparition, troisième section de l'onglet Bilan, un « ? » par titre de panneau. Garde-fou : test qui échoue si index.html ou src/interface contiennent « Calcul cumulé », « Prestige », « Déploiement » ou « Seul le journal ». VOLET RANGEMENT. Trois en-têtes toujours visibles (« 1 · Réentraîner · +180 Intuitions · 73 % », « 2 · Changer de paradigme · +2 Paradigmes », « 3 · Descendre · 43 / 100 Paradigmes »), un seul étage déplié : le plus haut dont le repère est « bon moment », sinon le plus bas ; choix manuel gardé (clé epoques.etage). Ordre identique dans chaque étage : solde, fiche, repère, bouton, boutique. Au plus 9 cartes à l'écran au lieu de 17 à 19. Replier par une classe, pas par l'attribut hidden (sinon la pastille s'éteint). Aucune architecture présélectionnée au premier Changement (src/interface/paradigme.ts:55). Automates : section déplacée de data-onglet=ameliorations vers l'onglet des resets (index.html:127-133), chacun sous la couche qu'il pilote. Lois : une ligne sous l'en-tête, dans tous les onglets, « Loi : Les débuts sont vifs · ×4 encore 3 min 12 s » ; « Les données s'érodent » rappelée à côté des Données. À partir de la Profondeur 5, « Rester » sous un séparateur. style.css n'a été lu par personne : coût de l'accordéon à confirmer.

**Dépendances.** P4 pour l'étage déplié par défaut

**Incompatible avec.** rien

#### Contre-expertise joueur débutant : modifier

**Raisons.** Les renommages sont de vrais retraits (un nom par chose) : à garder. Le lexique, lui, ajoute jusqu'à 450 mots (18 entrées de 25 mots) dans l'onglet Bilan, où un débutant en difficulté dans l'onglet des resets n'ira pas : c'est l'aveu que les mots restent trop nombreux. L'en-tête « Profondeur 2 · ère 3 · cycle 14 (6 min 12 s) » passe sur deux lignes sur téléphone, à côté de « graine.py » et « perte ». Un accordéon qui se déplie seul déplace des boutons destructeurs sous le pouce. Conflit de textes : P6 écrit « réponse définitive » alors que P9 (e) ajoute « Changer de réponse ». Enfin P10 annonce « tu peux l'éteindre ici » alors que le déplacement des automates n'arrive, dans le scénario B, que trois versions plus tard.

**Preuve.** src/interface/style.css:176-192 et 321-353 (une seule colonne sous 56rem : en-tête, journal, compteur, puis panneaux) ; index.html:127-133 (automates dans data-onglet=ameliorations) et 153 ; src/interface/onglets.ts:52 (repli par classe : exact).

**Correction demandée.** Volet vocabulaire sans lexique : un « ? » par titre de panneau, 3 définitions de 15 mots au plus, et le test anti-anciens mots. Chrono dans l'étage 1, pas dans l'en-tête. Rangement : pas d'accordéon tant que le panneau Paradigme n'existe pas ; l'étage déplié n'est choisi qu'à l'ouverture de l'onglet, jamais pendant qu'il est affiché. Ligne « Loi » seulement si la loi dépend du temps ou touche le panneau affiché. Déplacer la section Automates (un attribut) dans la même version que P7 et P10.

#### Contre-expertise faisabilité dans le code : modifier

**Raisons.** Le garde-fou tel qu'écrit ne peut jamais passer : la piste dit « aucun identifiant ne change », or « Prestige » est dans des identifiants de src/interface (creerPanneauPrestige et ActionsPrestige, interface/prestige.ts:23 et 77), « prestige » dans index.html:168-196 et 339, et « Déploiement » dans des commentaires. « Chaque automate sous la couche qu'il pilote » demande de réécrire la liste unique #liste-automates (index.html:127-133, interface/retention.ts) : l'Intendante et l'Acheteuse ne pilotent aucun reset. La remarque sur hidden et la pastille est exacte (onglets.ts:52, 89). style.css fait 1 174 lignes et aucun test d'interface n'existe : l'effort « gros » du volet rangement est un minimum.

**Preuve.** interface/prestige.ts:23, 77 ; index.html:127-133, 137, 168-196, 339-346 ; interface/onglets.ts:52, 89 ; src/interface/style.css : 1 174 lignes.

**Correction demandée.** Garde-fou limité au texte visible : nœuds de texte et aria-label de index.html, et chaînes passées à ecrire() ou creer() dans src/interface. Volet vocabulaire (moyen) : à garder, après gel des règles. Volet rangement : les quatre automates restent une seule liste, déplacée telle quelle en tête de l'onglet des resets (changer data-onglet de la section suffit) ; l'accordéon à trois étages est repoussé après le test avec de vrais joueurs.

#### Contre-expertise game design et équilibrage : modifier

**Raisons.** Pas d'effet sur les nombres. Un point de conception : un étage entièrement tenu par des automates ne doit plus occuper l'écran. Dans le scénario B, dès la Profondeur 1, les étages 1 et 2 ne contiennent plus aucune décision (arbre offert, Théorèmes achetés par l'Intendante, Réentraîneuse et Aiguilleuse allumées). Les garder dépliés, c'est montrer 9 cartes où il n'y a rien à faire.

**Preuve.** Liste des gestes restants par univers dans ma mesure du scénario B : 0 reset manuel à partir de la Profondeur 1 (plancher-plein-regulier.txt, « gestes de reset manuels 0 »).

**Correction demandée.** Volet vocabulaire : garder, avec les corrections des deux autres experts. Rangement : pas d'accordéon, mais une règle simple : un étage dont le reset est automatisé se réduit à une ligne de bilan (« Ère 7 : 2 min, +52 Paradigmes · tenue par l'Aiguilleuse ») avec un bouton « Ouvrir ».

### P7. Gestes sans décision : Théorèmes en un clic, automates allumés à l'obtention

Famille : simplification · Effort annoncé : petit · Origine : clarte 10, rythme 2, rythme 3

**Problème résolu.** Ennui 2 et 5 (359 achats de Théorèmes à la main par univers joué aux automates, jusqu'à 326 niveaux dans une ère) ; incompréhension 9 (automates livrés éteints).

**Règles concrètes.** (a) Bouton « ×max » sur chaque Théorème et « Tout dépenser » dans l'en-tête de l'arbre : éléments d'arbre dans l'ordre du catalogue, puis le Théorème le moins cher, répété, 2 000 achats au plus par clic. Nouvelle fonction acheterTheoremeMax dans src/noyau/theoremes.ts. Sans regret : le Paradigme compte les Intuitions gagnées, pas le solde. (b) Un automate s'allume à l'obtention, avec une annonce (« Nouvel automate : Intendante. Elle est allumée. Tu peux l'éteindre ici. ») ; test etat.automates[id] !== false au lieu de === true (src/noyau/automates.ts:157). Pour les sauvegardes existantes, la migration écrit false pour chaque automate sans réglage : rien ne s'allume dans le dos du joueur, la pastille signale un automate obtenu et éteint. Aucune condition de déblocage ne change dans cette piste (c'est P10). Vérifié par le concepteur clarté : aucun déclencheur de journal ni condition de succès ne porte sur les automates.

**Dépendances.** migration de sauvegarde (version 13) pour le volet b

**Incompatible avec.** P17 (les Théorèmes y deviennent automatiques : le volet a est sans objet)

#### Contre-expertise joueur débutant : modifier

**Raisons.** (a) retire des centaines de gestes sans décision, mais « ×max » sur chacun des 3 Théorèmes plus « Tout dépenser » font 4 boutons pour une seule intention. (b) Un automate d'achat qui s'allume seul ne surprend pas ; un automate de reset qui s'allume seul fait disparaître le matériel du débutant sans qu'il ait rien demandé. L'annonce ne peut pas passer par la bannière des succès : c'est un élément unique dont le texte est remplacé, et un succès tombe au même instant. Défaut de code à prévoir : avec « absent = allumé », le premier appui sur l'interrupteur laisse l'automate allumé.

**Preuve.** src/noyau/automates.ts:157 (=== true) et 163 (etat.automates[id] = !etat.automates[id] : undefined devient true) ; src/interface/retention.ts:68-80 (une seule annonce, écrasée).

**Correction demandée.** Un seul bouton « Tout dépenser » dans l'en-tête de l'arbre. Automates d'achat allumés à l'obtention ; automates de reset (Réentraîneuse, puis Aiguilleuse) présentés par une carte fixe en haut de l'étage : « Réentraîneuse obtenue. Elle réentraîne à ta place au bon moment. [Allumer] [Plus tard] ». Réécrire basculerAutomate à partir de l'état lu (allumé ou non), avec un test.

#### Contre-expertise faisabilité dans le code : modifier

**Raisons.** Volet (a) sans problème (boucle de 2 000 achats au plus, 326 niveaux au maximum par ère). Volet (b) : deux erreurs de lecture. basculerAutomate écrit « !etat.automates[id] » (automates.ts:163) : si « non réglé » veut dire allumé, le premier clic écrit true et l'automate reste allumé. Et la migration qui écrit false « pour chaque automate sans réglage » éteint aussi ceux que l'ancien joueur n'a pas encore débloqués : ils arriveront éteints, le contraire de la règle. La pastille pour « automate obtenu et éteint » contredit P4 (pastille permanente pour qui veut le laisser éteint). Une Réentraîneuse allumée d'office efface le cycle sans la confirmation en deux clics.

**Preuve.** noyau/automates.ts:156-165 ; sauvegarde.ts:386-396 (seuls les automates connus sont lus) ; outils/lire-sauvegarde.ts:90 et 113 lisent automates[id] comme un booléen ; 15 appels de test allument un automate par basculerAutomate (retention.test.ts ×10, echos.test.ts ×3, automates.test.ts ×2) et s'inverseront.

**Correction demandée.** Nouvelle fonction automateAllume(etat, a) = etat.automates[a.id] !== false, utilisée par automateActif, basculerAutomate (= !automateAllume), retention.ts et lire-sauvegarde.ts. Migration v12 vers v13 : écrire false seulement pour les automates déjà débloqués dans la sauvegarde brute (stats.changements >= 1 : materiel ; stats.reentrainements >= 5 : ameliorations ; stats.changements >= 3 : reentrainement). Pas de pastille : une annonce unique. Les automates qui font un reset (Réentraîneuse, puis Aiguilleuse) s'allument après un clic « Compris » sur leur annonce, pas tout seuls.

#### Contre-expertise game design et équilibrage : modifier

**Raisons.** Bon retrait de gestes sans décision. Mais « le Théorème le moins cher, répété » officialise deux Théorèmes morts : Approximation ne multiplie que la base du clic, Généralisation ajoute environ 0,15 à un bonus logarithmique. Seule Convergence compte (×1,5 pour un prix ×3, soit un exposant de 0,37 sur les Intuitions). Le bouton dépensera donc une part des Intuitions sur du bruit. Et un automate de reset allumé d'office retire la décision de la couche 41 minutes après que le joueur l'a apprise (premier Réentraînement à 36 min 22 s, Réentraîneuse à 1 h 17 min 46 s).

**Preuve.** src/contenu/theoremes.ts:19-44 ; src/noyau/theoremes.ts:16-22 ; plancher-plein-regulier.txt (premières fois).

**Correction demandée.** « Tout dépenser » : arbre, puis Convergence tant qu'elle est payable, puis le reste. Trancher le sort des deux autres Théorèmes : soit leur donner un effet qui compte, soit (après P9) n'afficher qu'une ligne « Théorèmes : production ×N ». Automates de reset : première activation par un clic du joueur (accord avec les deux autres experts).

### P8. Simulateur à profils de visites et garde-fous chiffrés

Famille : rythme · Effort annoncé : moyen · Origine : rythme 9, fusion 10, profondeur 10, clarte 4

**Problème résolu.** Condition de mesure de tout ce qui change une règle. Le joueur simulé actuel (3 clics par seconde pendant 600 s, Réentraînement toutes les 8 min) fabrique les durées publiées et ne ressemble ni à un joueur passif ni au jeu automatisé ; ennui 2, 3, 8, 9 côté mesure.

**Règles concrètes.** Dans outils/partie.ts : supprimer la constante CYCLE_SANS_ARBRE_S ; ajouter ProfilVisites { toutesLes, presence, clics } en secondes. Profils : acharné (toujours présent) ; régulier (présent jusqu'à l'Acheteuse, puis 180 s toutes les 900 s dont 60 s de clics) ; passif (300 s toutes les 900 s jusqu'à l'Acheteuse, puis 180 s toutes les 3 600 s) ; absent (300 s toutes les 8 h, le reste par appliquerHorsLigne) ; « suit les repères » (P4). Hors visite, seul agirAutomates agit. Commande : npm run simuler -- --profil=passif --heures=24. Colonnes par univers : durée, « prêt après », resets manuels, clics, secondes à production nulle, plus long silence, Échos gagnés. Garde-fous communs dans src/noyau/equilibrage.test.ts : 1er Réentraînement entre 25 et 45 min (existant) ; 0 seconde à production nulle après un reset ; inscrire enfin la première Descente (PLAN.md:239 l'annonce sans la tester). Garde-fous propres à chaque scénario : voir les scénarios. Point de départ possible : le prototype hors projet du concepteur rythme, (dossier temporaire de session)/refonte-rythme/proto.mjs (dossier temporaire, à recopier si on veut le garder ; une seule graine, règles émulées). Les durées de README.md et TEST-JOUEURS.md devront être régénérées.

**Dépendances.** P1

**Incompatible avec.** rien

#### Contre-expertise joueur débutant : garder

**Raisons.** Aucun effet à l'écran, mais c'est la seule protection contre un nouvel aller-retour emballement / mur. Il manque le profil qui me ressemble : les quatre profils achètent tous au mieux chaque seconde et cliquent 3 fois par seconde. Le garde-fou « premier Réentraînement entre 25 et 45 min » ne décrit que ce joueur-là.

**Preuve.** Mesure hors projet avec simuler() du projet : première Intuition à 36 min 28 s (3 clics/s pendant 600 s), 44 min 08 s (1 clic/s pendant 600 s), 50 min 39 s (1 clic/s pendant 120 s), 58 min 47 s (1 clic/s pendant 30 s). Script : (dossier temporaire de session)/debutant/premier.ts

**Correction demandée.** Ajouter le profil « débutant » : 1 clic/s, sessions de 180 s toutes les 3 600 s, suit la pastille avec une visite de retard. Garde-fous : première Intuition possible au plus tard à la 4e visite et en moins de 60 min de présence continue à 1 clic/s ; après le premier Réentraînement, aucune visite sans une action possible.

#### Contre-expertise faisabilité dans le code : modifier

**Raisons.** Indispensable et à faire avant toute règle. La raison est plus forte que celle donnée : le joueur simulé et le prototype achètent jusqu'à 1 000 exemplaires par seconde (simulation.ts:49, proto.mjs) alors que l'Acheteuse réelle en achète 50 (automates.ts:29). J'ai relancé le prototype rythme, même configuration que sa mesure finale, avec ce plafond réel hors des visites : Profondeur 10 à 6 h 02 min 56 s au lieu de 4 h 22 min 23 s ; univers de 43, 30, 17, 15, 14, 16, 30, 45, 30 min au lieu de 35, 13, 10, 9, 6, 7, 9, 13, 7 ; aucune Descente à 2 Échos. Supprimer CYCLE_SANS_ARBRE_S casserait la comparaison avant et après et outils/lire-sauvegarde.ts. Les garde-fous de B représentent des dizaines d'heures simulées : 8 h d'automates coûtent 105 s de calcul.

**Preuve.** (dossier temporaire de session)/faisabilite/proto2.mjs, r0-base-cap1000.txt (reproduit la mesure d'origine : 2 h 00 min 00 s, 283 Paradigmes, 216 Réentraînements) et r1-base-cap50.txt ; e2.mjs : 28 800 passes en 104,7 s ; equilibrage.test.ts (délai de 30 s par test).

**Correction demandée.** Étape 0, avant tout changement de règle : produire avec le simulateur 1.9.2 cinq sauvegardes v12 de référence (milieu de première ère, 60 Paradigmes, Profondeur 2 avec Héritage et Veille, Profondeur 3 avec une déviation, Profondeur 6 après Rester) et les ranger dans les tests ; après, ce ne sera plus possible. Garder le profil « référence 8 min » à côté des nouveaux. Hors visite, appeler agirAutomates (plafond réel), jamais acheterMeilleurMateriel(etat, 1000). Dans vitest : les 2 garde-fous existants plus la première Descente (une vingtaine de secondes). Le reste dans une commande à part, « npm run garde-fous ».

#### Contre-expertise game design et équilibrage : modifier

**Raisons.** C'est la piste la plus importante, et il lui manque ce qui aurait évité mes trois découvertes. (1) Aucun test de stratégie dominante : on mesure des durées, jamais « l'option A bat-elle toujours l'option B ». (2) Aucun balayage en profondeur : le prototype s'arrête à la Profondeur 10, le blocage est à 18. (3) Aucun test de sensibilité des règles d'automate : un seul ratio a été essayé à la Profondeur 1 et déclaré sans importance. (4) Une seule graine, donc un seul ordre de lois.

**Preuve.** Blocage : mur-d18.txt (1 350 Paradigmes sur 2 663 après 4 h, ère en cours depuis 3 h 09). Sensibilité : aig-d10-r10.txt contre mur-d10.txt (×5,3). Mes mesures tiennent en 30 parties d'un univers chacune grâce à un état « téléporté » à la Profondeur voulue (protoB.mjs et protoC.mjs dans (dossier temporaire de session)/adverse).

**Correction demandée.** Ajouter quatre commandes. (a) --profondeur=N : démarre un univers à la Profondeur N (arbre complet, automates allumés) et mesure sa durée ; à lancer pour 2, 6, 10, 14, 18, 22, 26, 30. (b) --comparer=architecture|porte|attente : joue chaque option pure et échoue si la meilleure bat la deuxième de plus de 15 % ou si la pire perd plus de 40 %. (c) --regle : balaie chaque constante d'automate sur trois valeurs et échoue si la durée varie de plus de 30 %. (d) 5 graines au lieu d'une. Garde-fou nouveau : durée d'univers automatisé multipliée par 1,05 à 1,20 par Profondeur entre 2 et 30, sans jamais dépasser 12 h avant la Profondeur 30.

### P9. Rien ne se rachète deux fois : l'arbre acquis pour l'univers, Données et Recherches gardées au Réentraînement

Famille : simplification · Effort annoncé : moyen · Origine : rythme 2, fusion 6, clarte 10, profondeur 1

**Problème résolu.** Ennui 2 et 3 (28 des 43 Réentraînements avant la première Descente ne servent qu'à racheter l'arbre) ; incompréhension 2 (le texte actuel du Réentraînement devient vrai sans être réécrit) et 3.

**Règles concrètes.** Une ligne par couche : Réentraîner efface Calcul, matériel, améliorations. Changer de paradigme efface en plus Données, Recherches, Intuitions non dépensées, Théorèmes. Descendre efface en plus arbre, Paradigmes, architecture, Confiance. Détail : (a) dans changerDeParadigme, supprimer la ligne qui vide etat.arbre (src/noyau/paradigme.ts:75) ; (b) dans reentrainer, ne plus vider donnees ni recherches (src/noyau/prestige.ts:61-68) ; (c) les Théorèmes restent liés à l'ère mais ne demandent plus de clic : « Acheter le maximum » (P7) et l'Intendante les rachète seule dès le 1er Changement ; (d) à partir de la Profondeur 1, on arrive en ligne avec l'arbre complet ; (e) réponses aux dilemmes mémorisées et rejouées seules aux mêmes seuils de Confiance, bouton « Changer de réponse » dans l'onglet En ligne. Conséquences : l'automate Mémoire réflexe n'a plus d'objet ; le plafond hors-ligne ne retombe plus de 24 h à 8 h à chaque Changement. Mesures au prototype rythme (émulé, une graine, joueur régulier) : 14 resets manuels au lieu de 49, 4 323 clics au lieu de 23 262, 0 clic de Théorème au lieu de 296. Variante écartée par la mesure : garder aussi les Théorèmes au Changement donne une première Descente à 1 h 31 et des ères de moins d'une minute (retour de l'emballement de la 0.4.0). Les ères accélèrent (Données cumulées, Distillation gardée) : le seuil de la première Descente doit être relevé (P12). Variante minimale (clarté) : garder le rachat mais donner Mémoire réflexe au 2e Changement et lui faire racheter aussi les Théorèmes.

**Dépendances.** P1 ; P8 ; P12 (seuil relevé)

**Incompatible avec.** P17 (arbre sans dépense ; son réglage Bagages « la moitié des Données survit » n'a plus de sens si toutes survivent) ; P20 (qui absorbe et dépasse cette piste)

#### Contre-expertise joueur débutant : modifier

**Raisons.** C'est la meilleure simplification pour un débutant : la règle devient emboîtée et se dit en trois lignes, et le texte actuel du Réentraînement devient vrai. Trois défauts. (d) contredit la règle : « Descendre efface l'arbre » mais « on arrive avec l'arbre complet », donc la fiche mentirait de nouveau. Une fois l'arbre acquis et les Théorèmes rachetés par l'Intendante, les Intuitions sont une monnaie gagnée et dépensée sans le joueur, qui garde pourtant 2 compteurs et 9 cartes à l'écran : la complexité est déplacée, pas retirée. Une chaîne non listée devient fausse : la Recherche « Intuitions du prochain Réentraînement ×1,5 » vaudra pour tous ceux de l'ère.

**Preuve.** src/noyau/paradigme.ts:73-76 et src/noyau/prestige.ts:61-68 (lignes à retirer : exact) ; src/interface/deploiement.ts:50 ; prototype rythme : 14 resets manuels au lieu de 49, 4 323 clics au lieu de 23 262.

**Correction demandée.** Dire vrai : « L'arbre se paie une fois. À partir de la Profondeur 1, tu le gardes en descendant » (classer l'arbre en « gardé » dans la table de P2). Quand un étage est entièrement automatisé, le replier en une ligne (« Arbre complet · Théorèmes ×39, tenus par l'Intendante »). À mesurer avec P8 avant de figer : remplacer l'achat des Théorèmes par la règle automatique de P17 (un Théorème à chaque triplement), ce qui supprime 3 cartes et le compteur « à dépenser » une fois l'arbre complet. Corriger deploiement.ts:50 et trancher entre « réponse définitive » et « Changer de réponse ».

#### Contre-expertise faisabilité dans le code : modifier

**Raisons.** Les points (a) et (b) sont deux suppressions de lignes exactes (paradigme.ts:75 ; prestige.ts:66-67) et le journal n'en souffre pas (le déclencheur « noeud » lit etat.arbre, journal.ts:18-19). L'automate « arbre » retiré est ignoré à la lecture (sauvegarde.ts:391-396), donc pas de code de migration. Le point (e), dilemmes rejoués seuls, est à sortir : choix est effacé à la Descente par conception et un test le vérifie (recit.test.ts:105-117), le succès « trois réponses » compte les clés de choix (succes.ts:44-45), il faudrait un champ nouveau et un bouton « Changer de réponse » qui contredit « réponse définitive », pour 3 clics par univers, alors que PLAN.md:235 prévoit de refaire les dilemmes. Coût de récit non relevé : les Changements n°2 et n°3 se suivent à 2 min.

**Preuve.** r1-base-cap50.txt : première Descente à 2 h 02 min 18 s (seuil 200, 235 Paradigmes), 17 resets manuels, ères de 78, 12, 2, 1, 12… min. journal.ts:433-450 : « Mes mains tremblent » (changements 2) puis « Noor n'a pas écrit depuis quarante et un jours » (changements 3). Tests à reprendre : paradigme.test.ts (18 tests), prestige.test.ts (15), deploiement.test.ts, descente.test.ts, retention.test.ts:290-303, sansplafond.test.ts.

**Correction demandée.** Garder (a), (b), (c), (d) ; retirer (e). L'Intendante n'achète les Théorèmes que si stats.changements >= 1, pour que « premier-theoreme » (journal.ts:456) reste un geste du joueur. Recâbler une entrée de plus : « quarante-et-un-jours » passe de changements 3 à changements 5 (journal.ts:445). Pour (d), descente.ts importe ARBRE et le moment d'univers « en-ligne » devient « deploye et donnees >= 50 » (journalUnivers.ts:32).

#### Contre-expertise game design et équilibrage : modifier

**Raisons.** Supprime bien le rachat (ennui 2), mais retire aussi le seul frein de la formule des Paradigmes. Le gain en log2 a été réglé en 0.4.0 quand une ère coûtait plusieurs minutes de rachat d'arbre. Avec l'arbre gardé, relancer une ère coûte quelques secondes, donc la meilleure stratégie est de changer de paradigme sans arrêt : 37 ères en 6 min 28 s à la Profondeur 10, une toutes les 10 s. C'est l'emballement de la 0.4.0 (« ères de 10 s ») qui revient, automatisé. Les 28 micro-cycles ne disparaissent pas, ils montent d'un étage. Autre effet : dans le premier univers, entre la Réentraîneuse (1 h 17 min 46 s) et la Descente (2 h 02), le joueur n'a plus que 6 clics sur « Changer de paradigme » en 44 minutes et aucune nouveauté pendant 29 minutes (panneau Descente vers 1 h 47), ce qui viole le garde-fou des 20 minutes du scénario.

**Preuve.** aig-d10-r10.txt : 37 ères, 163 Réentraînements, 6 min 28 s ; mur-d06.txt : 17 ères et 121 Réentraînements en 6 min 57 s ; plancher-plein-regulier.txt : ères du premier univers 78, 12, 2, 13, 2, 13, 2 min ; CHANGELOG (0.4.0) cité dans cartes-resume.txt ; src/noyau/paradigme.ts:38.

**Correction demandée.** Garder (a), (b), (c), (d), retirer (e) comme le dit l'expert code. Ne jamais livrer P9 sans les deux planchers de P10 corrigée (ère d'au moins 120 s, cycle d'au moins 60 s). Premier univers : annoncer le panneau Descente à 25 % du seuil (50 Paradigmes sur 200, vers 1 h 32) au lieu de 50 %, avec la liste « Ce qui t'attend en dessous », pour couper le trou de 29 minutes.

### P10. Chaîne d'automates : chaque couche automatise la précédente, y compris le Changement de paradigme

Famille : rythme · Effort annoncé : moyen · Origine : rythme 3, clarte 10, fusion 7, profondeur 8

**Problème résolu.** Incompréhension 9 (quatre conditions sans lien, automates éteints) ; ennui 2, 5 et 9 (aucun automate pour les couches hautes, le jeu ne tourne pas seul).

**Règles concrètes.** Version la plus précise (rythme, mesurée au prototype). Intendante : 1er Réentraînement (au lieu du 5e). Acheteuse : 2e Réentraînement (au lieu du 1er Changement). Réentraîneuse : 1er Changement de paradigme (au lieu du 3e), règle inchangée (gain >= Intuitions de l'ère, au moins 1). Aiguilleuse (nouvelle) : Profondeur 1 ; change de paradigme quand le gain atteint 25 % des Paradigmes détenus, au moins 1, en gardant l'architecture ; le ratio pèse peu (univers de Profondeur 1 prêt en 35 à 43 min avec 0,5, 0,1 ou 0,25), donc pas de réglage exposé. Mémoire réflexe : supprimée si P9. Tout automate débloqué est allumé (P7), affiché avec son interrupteur sous la couche qu'il pilote (P6), annoncé par une ligne (« L'Aiguilleuse change de paradigme à ta place. Tu peux l'éteindre ici. »). La pastille ne s'allume plus que pour une décision qu'aucun automate ne prend. Jamais automatisés : acheter une Réminiscence, choisir une architecture, répondre une première fois à un dilemme. Premières fois mesurées : 0 h 36 min 23 s, 0 h 50 min 40 s, 1 h 17 min 46 s, 2 h 00. VARIANTES. Clarté : conditions actuelles gardées, Mémoire réflexe au 2e Changement, Aiguilleuse facultative à la 1re Descente. Profondeur : consignes à trois crans (Réentraîneuse à 25 % / 100 % / 400 % des Intuitions de l'ère ; « Passeuse » à 10 % / 25 % / 50 % des Paradigmes, vendue 2 Échos au lieu d'être offerte). Fusion (avec P20) : Intendante au Paradigme 1, Acheteuse au 2, Réentraîneuse au 3, Mémoire réflexe à la Profondeur 2 ; Réentraîneuse réglable « quand la prochaine Intuition est à plus de 1 / 5 / 15 / 60 min ». La Descente automatique (Sonde) est dans P16.

**Dépendances.** P1 ; P7 ; P8 ; P9 pour la suppression de Mémoire réflexe

**Incompatible avec.** P18 (la Réentraîneuse à règle fixe est sans effet sous Récurrence et inutile sous Diffusion : prendre alors la variante à consignes)

#### Contre-expertise joueur débutant : modifier

**Raisons.** La chaîne se dit en une phrase, ce que les quatre conditions actuelles ne permettent pas. Mais le calendrier mesuré empile les nouveautés : au premier Réentraînement arrivent ensemble l'Intuition, l'arbre, l'Intendante et le panneau Automates ; au premier Changement de paradigme arrivent ensemble Paradigme, architecture, Théorèmes et une Réentraîneuse allumée d'office qui réinitialise toute seule. Cela contredit la règle « jamais plus d'un nouveau panneau à la fois ». Les consignes à crans (variante profondeur) et le réglage en minutes (variante fusion) ajoutent une décision sur un automate censé en retirer une.

**Preuve.** Premières fois du prototype rythme : 0 h 36 min 23 s (Intendante = premier Réentraînement), 1 h 17 min 46 s (Réentraîneuse = premier Changement) ; src/noyau/deploiement.ts:39-41 (le panneau En ligne arrive aussi après le 1er Réentraînement) ; PLAN.md:136.

**Correction demandée.** Intendante au 2e Réentraînement, Acheteuse au 3e, Réentraîneuse au 2e Changement de paradigme, Aiguilleuse à la Profondeur 1 ; les deux dernières demandent « Allumer / Plus tard » (voir P7). Une phrase dans l'onglet : « Chaque étage que tu franchis automatise celui d'en dessous. » Règles fixes, aucun réglage. À re-mesurer avec P8 : ces décalages changent les 2 h 00 du prototype.

#### Contre-expertise faisabilité dans le code : modifier

**Raisons.** Les conditions de déblocage lisent des compteurs de toute la partie (automates.ts:108, 118, 139), donc la chaîne tient après une Descente. Trois problèmes. (1) L'Aiguilleuse « garde l'architecture », or après chaque Descente etat.architecture vaut null (creerEtat, etat.ts:124) : elle ne peut rien faire tant que le joueur n'a pas fait le premier Changement de l'univers à la main, et le garde-fou « 8 h d'absence à la Profondeur 1 : Descente prête au retour » échoue. PLAN.md:247 le disait déjà. (2) La vitesse du jeu automatisé dépend du plafond de 50 achats par passage, que personne n'a traité : voir P8. (3) Chaque achat coûte cher en calcul, donc relever le plafond sans acheter par lots n'est pas possible sur téléphone.

**Preuve.** etat.ts:124 ; PLAN.md:247 ; automates.ts:29, 35-63 ; e2.mjs : 46,4 s pour 630 passes à 2 000 achats, soit environ 0,3 ms par achat (ordre de grandeur, environ 130 000 achats) ; r1-base-cap50.txt contre r0-base-cap1000.txt.

**Correction demandée.** Nouveau champ stats.derniereArchitecture (survit à la Descente ; migration : architecture courante, sinon dernière de stats.architectures) : l'Aiguilleuse l'utilise, un sélecteur à trois boutons sur sa carte permet d'en changer. Elle ne s'active qu'une fois ce champ non nul. Acheteuse par lots : acheter(etat, gen, n) avec n = min(maxAchetable, exemplaires jusqu'au prochain palier, place restante) (materiel.ts:38-73, déjà écrit), 50 lots par passage. Écran : quand la Réentraîneuse est allumée, le panneau Matériel affiche une ligne « La Réentraîneuse enchaîne les cycles : 34 dans cette ère » au lieu de la liste qui se vide toutes les 10 s. Pas de variante à consignes.

#### Contre-expertise game design et équilibrage : modifier

**Raisons.** Trois défauts mesurés. (1) L'Aiguilleuse à 25 % se bloque en profondeur : le gain d'une ère sature (chaque Paradigme de plus demande 4 fois plus de Calcul) alors que 25 % des Paradigmes détenus continue de monter. À la Profondeur 18 : 1 350 Paradigmes sur 2 663 après 4 h, 304 prêts pour 338 exigés, +12 en 2 h 30. Le jeu « qui tourne seul » s'arrête seul. (2) « Le ratio pèse peu » est faux hors de la Profondeur 1 : ×5,3 à la Profondeur 10 entre 10 % et 25 %. Un automate 5 fois plus lent que la main recrée la corvée : le joueur l'éteindra et cliquera toutes les 10 s. (3) Il ne reste aucune décision : architecture dominée (Profondeur 6, automates de la piste : Attention 4 min 27 s, Diffusion 5 min 46 s, rotation 6 min 57 s, Récurrence 9 min 39 s, car la Réentraîneuse remet le bonus de Récurrence à zéro toutes les 5 à 15 s), dilemmes à 27 s près, boutique à un seul article.

**Preuve.** mur-d18.txt, mur-d22.txt (1 598 sur 5 521 après 4 h) ; aig-d10-r10.txt ; archi-d06-attention.txt, archi-d06-diffusion.txt, archi-d06-recurrence.txt ; essais antérieurs A-cap50.txt contre A-cap50-min120.txt (plafond réel de 50 achats : 251 Réentraînements et Descente à 2 h 45, contre 39 Réentraînements et 2 h 30 avec un cycle d'au moins 120 s) ; src/noyau/paradigme.ts:108 (Récurrence lit dureeCycle).

**Correction demandée.** Remplacer les deux règles à ratio par deux planchers qui valent pour le bouton comme pour l'automate : un Réentraînement demande un cycle d'au moins 60 s, un Changement de paradigme une ère d'au moins 120 s. Réentraîneuse : gain >= Intuitions de l'ère ET cycle >= 60 s. Aiguilleuse : change dès que l'ère a 120 s et rapporte au moins 1 Paradigme. Mesuré avec ces règles (un univers, joueur absent) : 17 min 32 s à la Profondeur 2, 14 min à 6, 20 min à 10, 32 min à 14, 50 min à 18, 1 h 22 à 22, soit ×1,12 par Profondeur, sans blocage, avec 14 à 82 Réentraînements par univers au lieu de 121 à 753. Partie complète du joueur régulier : première Descente à 2 h 02, Profondeur 5 à 3 h 15, 10 à 4 h 45, 13 à 6 h 15. Variantes essayées et moins bonnes à la Profondeur 18 : ère de 5 min, 1 h 10 ; « aucun Paradigme depuis 60 s », 2 h 17 ; depuis 120 s, 3 h 13. Calendrier de déblocage : celui de l'expert débutant.

### P11. Un vrai hors-ligne : l'absence rejoue les automates, sans Réminiscence à acheter

Famille : rythme · Effort annoncé : moyen · Origine : rythme 7, fusion 7

**Problème résolu.** Ennui 5, 8 et 9 : la promesse « le jeu tourne seul, onglet fermé compris » (PLAN.md:87) coûte aujourd'hui 2 Échos (Veille) et s'arrête quand même au premier Réentraînement.

**Règles concrètes.** Toute absence d'au moins 60 s rejoue les automates débloqués et allumés. Tranches = min(600, ⌈secondes / 30⌉) (aujourd'hui 120 tranches d'au moins 60 s, src/noyau/horsligne.ts:20-21) ; par tranche : avancer(dt), puis jusqu'à 4 passes d'automates tant que la passe précédente a fait un reset. Calcul par lots de 40 tranches par image avec un voile « GRAINE a tourné sans toi… 37 % ». Même fonction pour un onglet en arrière-plan dès que le saut dépasse 5 s. Plafond : 8 h, 24 h avec Rêve éveillé, puis 48 h et 96 h avec la Réminiscence Longue veille (P15). Veille devient un acquis gratuit et est remboursée (2 Échos). Bilan au retour : voir P2. Garde-fou : 8 h hors-ligne donnent au moins 60 % des Paradigmes de 8 h en direct. Mesures au prototype rythme (automates passant chaque seconde, cas idéal) : avec 3 min de présence par heure, première Descente à 4 h 00 puis Profondeur 2 à 5 h 00 avec 2 Échos ; avec un passage toutes les 4 h, première Descente à 8 h 02. Coût de calcul : environ 6 ms par passe au prototype, donc 3 à 4 s pour 600 tranches sur téléphone ; garder le plafond de 50 achats de matériel par passe. L'écart entre tranches de 30 à 48 s et jeu en direct n'est pas mesuré.

**Dépendances.** P1 ; P10

**Incompatible avec.** variante profondeur de P15 (où Veille reste une Réminiscence payante à 2 Échos)

#### Contre-expertise joueur débutant : garder

**Raisons.** Retire un concept (Veille) et une phrase fausse, et tient la promesse du jeu pour le joueur par sessions, qui est le débutant type sur téléphone. Deux précautions d'écran. Le voile de progression ne doit pas réutiliser la classe du voile de prestige, masquée quand le système demande moins d'animations : la page paraîtrait figée 3 à 4 s. La mention « actifs quand le jeu est ouvert » devient fausse.

**Preuve.** src/interface/style.css:814-817 (.voile en display: none sous prefers-reduced-motion) ; index.html:130 ; src/noyau/horsligne.ts:20-21 et 36-44 (120 tranches, Veille exigée : exact).

**Correction demandée.** Barre de progression en texte (« GRAINE a tourné sans toi… 37 % »), visible aussi en mouvement réduit. Remplacer index.html:130 par « actifs même quand le jeu est fermé ». Bilan d'absence de P2 livré dans la même version.

#### Contre-expertise faisabilité dans le code : modifier

**Raisons.** Le principe est bon, mais deux chiffres de la piste sont faux une fois mesurés sur le vrai code. Coût : 600 tranches avec 4 passes et 50 achats = 15,6 s de calcul sur un PC de bureau (24,9 ms par passe, pas 6 ms) ; 46 s avec 2 000 achats. Fidélité : « garder le plafond de 50 achats par passe » est précisément ce qui ruine l'absence, car 50 achats toutes les 48 s remplacent 50 achats par seconde. Le garde-fou « 60 % des Paradigmes » ne détecte rien, à cause du log2. Enfin l'absence rejouée n'appelle ni debloquerJournal ni debloquerSucces (seul actualiser le fait, main.ts:72 et 80), et le voile « par lots de 40 tranches par image » demande de rendre asynchrone un démarrage aujourd'hui synchrone (main.ts:51).

**Preuve.** e2.mjs, même état de départ (Profondeur 1, arbre complet, 10 Paradigmes, 4 automates, aucun clic). 8 h en direct : 44 Réentraînements, 1,57e14 Intuitions de l'ère, 42 Paradigmes à gagner. 600 tranches / 50 achats : 5,9e10 Intuitions (2 660 fois moins), 31 Paradigmes (74 %, le garde-fou passe). 600 tranches / 2 000 achats : 8,45e13, 41 Paradigmes. 120 tranches / 50 achats (Veille actuelle corrigée par P1) : 1,07e7, 19 Paradigmes. 1 h : direct 6,1e11 et 34 Paradigmes ; 120 tranches / 50 achats : 2,07e6 et 16 Paradigmes (47 %).

**Correction demandée.** Prérequis : l'achat par lots de P10. Par tranche : avancer, puis passes d'automates sans plafond d'exemplaires (50 lots), jusqu'à 4 si un reset a eu lieu, puis debloquerSucces et debloquerJournal. Garde-fous : log10(Intuitions de l'ère) après 8 h hors-ligne >= 90 % de celui du direct ; 8 h rejouées en moins de 1 s dans vitest. Si ce second garde-fou tient, pas de voile ni de calcul asynchrone ; sinon, descendre à 240 tranches. Même fonction dans la boucle quand dt > 5 s (main.ts:260-270). Veille : la retirer de REMINISCENCES suffit, la dépense se recompte (echos.ts:35-40) et l'identifiant inconnu est ignoré (sauvegarde.ts:328-336). Effort : moyen seulement si le lot d'achats est compté dans P10, gros sinon.

#### Contre-expertise game design et équilibrage : modifier

**Raisons.** L'absence rejouera les automates, mais aucun ne descend : passé le seuil, l'univers ne rapporte plus que la prime de P12. Mesuré à la Profondeur 6 avec les planchers : univers prêt en 14 min ; ensuite 2 Échos à 30 min, 3 à 1 h, 4 à 1 h 30, 5 à 2 h 30, toujours 5 à 3 h 30 (extrapolation : 6 à 8 h). Un joueur qui clique « Descendre » toutes les 15 minutes fait dans les mêmes 8 h 32 Descentes, donc 32 Profondeurs et 32 Échos. La promesse « le jeu tourne seul » est tenue à la lettre et fausse en valeur : la cadence qui paie est un passage toutes les 15 minutes pour un clic sans choix, de la Profondeur 1 à la Profondeur 17 environ. C'est une boucle de corvée, pas un jeu en sessions.

**Preuve.** plancher-absence-d06.txt (jalons toutes les 30 min, seuil 299 : 815, 1 785, 2 805, 3 857, 4 928, 6 023, 7 128 Paradigmes) ; plancher-plein-regulier.txt (univers prêts en 12 à 24 min jusqu'à la Profondeur 12).

**Correction demandée.** Garder P11 avec les corrections de l'expert code (achats par lots, journal débloqué). Ajouter une règle de conception : la durée d'un univers automatisé doit être de l'ordre de l'intervalle entre deux visites. Avec les planchers, durée = 2 min × seuil / gain moyen par ère, donc elle se règle directement par le seuil. Cible à proposer au créateur : au moins 30 min aux Profondeurs 1 à 5, 45 min à 10, 1 h 30 à 20 (au lieu de 12 à 16 min). Garde-fou : sur le profil « 3 min toutes les heures », le joueur ne doit pas atteindre moins de 40 % de la Profondeur du profil régulier après 8 h.

### P12. Descente à gain variable : attendre ou pousser rapporte des Échos

Famille : choix · Effort annoncé : petit · Origine : rythme 4, profondeur 4, fusion 5

**Problème résolu.** Ennui 7 (forfait de +1 Écho, aucun arbitrage sur le moment de descendre), 3 (l'univers ne raccourcit pas), 9 (le joueur patient est le moins récompensé).

**Règles concrètes.** Trois versions exclusives ; le forfait actuel (clarté) reste la quatrième. VERSION A (rythme, la seule mesurée, à prendre avec P9 et P10). Seuil : 200 Paradigmes dans l'univers de départ, puis ⌈100 × 1,2^Profondeur⌉ inchangé (120, 144, 173, 208, 249…). Échos gagnés = 1 + ⌊log2(Paradigmes / seuil)⌋ + prime des lois de l'univers quitté (P14) + 1 par palier lointain atteint (P16). Exemple : seuil 120, 425 Paradigmes au retour d'une heure d'absence = 2 Échos. Bouton : « Descendre (+2 Échos) » et dessous « 3e Écho à 480 Paradigmes ». Le jeu note l'instant où le seuil est atteint (« prêt après 13 min 26 s »), qui sert aux records. Mesures au prototype, joueur régulier : première Descente à 2 h 00 min 00 s (283 Paradigmes, 8 ères ; 1 h 46 si le seuil reste à 100), puis univers prêts après 35 min 14 s, 13 min 26 s, 9 min 43 s, 8 min 58 s, 6 min 01 s ; Profondeur 10 à 4 h 22. Si c'est trop court, balayer la croissance du seuil entre 1,2 et 1,4 avec pour cible 12 à 25 min entre les Profondeurs 2 et 10. Garde-fou de sauvegarde : « echos > profondeur » (src/sauvegarde/sauvegarde.ts:320) devient « echos > 80 × (profondeur + 1) ». Point non traité par les concepteurs, règle proposée : une sauvegarde de Profondeur 0 qui a déjà 100 Paradigmes ou plus garde le seuil 100 pour cet univers. VERSION B (profondeur). Seuil ⌈100 × 1,1^Profondeur⌉ (100, 110, 121, 134, 147, 162, 260 à la Profondeur 10). Liste à cocher sur le bouton, 1 à 4 Échos : +1 univers quitté, +1 loi rude, +1 Serment tenu (P19), +1 Paradigmes au double du seuil ; jusqu'à 6 à partir de la Profondeur 5. Cible : pousser au double coûte 50 à 70 % de temps en plus. Garde-fou : Échos <= 6 × Profondeur. VERSION C (fusion, exige P20). Descente au Paradigme 10 à toute Profondeur ; gain = Paradigme − 9 (1 au Paradigme 10, 3 au 12), +1 si loi rude, +1 si deux lois prises. Indicateur : « Si tu descends maintenant : 3 Échos en 1 h 12, soit 2,5 par heure. Univers précédent : 1,8 par heure. »

**Dépendances.** P8 ; version A : P9 et P10 ; version C : P20

**Incompatible avec.** rien

#### Contre-expertise joueur débutant : modifier

**Raisons.** Version A seulement : une ligne lisible, formule jamais montrée. Mais « 3e Écho à 480 Paradigmes » sans durée est un appât : dans le premier univers, sans Aiguilleuse, passer de 200 à 400 Paradigmes demande environ 5 ères de plus (gains mesurés de +38 et +42 par ère de 16 à 25 min), soit près de 2 h pour +1 Écho, alors qu'un nouvel univers est prêt en 35 min. Le débutant prudent attendra et s'ennuiera. La version B (liste de 4 à 6 cases à cocher sur le bouton) et la version C (exige P20) ajoutent plus qu'elles ne retirent.

**Preuve.** Simulation de référence : gains de +3, +12, +12, +16, +38, +42 Paradigmes par ère, dernières ères de 16 min 39 s et 24 min 42 s ; prototype rythme : univers de Profondeur 1 prêt en 35 min 14 s.

**Correction demandée.** Écrire la durée ou se taire : « Descendre maintenant : +1 Écho. Le 2e demanderait environ 2 h de plus. » Repère « bon moment » = maintenant, sauf si l'Écho suivant coûte moins de 25 % du temps déjà passé dans l'univers. Ne jamais afficher la formule du seuil (200 puis 120) : seulement la jauge.

#### Contre-expertise faisabilité dans le code : modifier

**Raisons.** Version A : faisable en trois endroits (descente.ts:20-22 et 46 ; sauvegarde.ts:320). Version B dépend de P19 et version C de P20, que je rejette. Trois corrections. (1) « Une sauvegarde de Profondeur 0 avec 100 Paradigmes garde le seuil 100 » ne peut pas se calculer à la volée : un nouveau joueur passe lui aussi par 100 en route vers 200. Il faut un champ écrit par la migration. (2) Aucun nouveau type de déclencheur n'est nécessaire : l'histoire principale ne se joue qu'à la Profondeur 0, deux valeurs de données suffisent. (3) Le « choix » n'apparaît pas tout seul : en descendant dès qu'il est présent, le joueur régulier ne gagne jamais 2 Échos.

**Preuve.** r1-base-cap50.txt : 10 Descentes, 10 Échos, Paradigmes au départ entre 1,02 et 1,19 fois le seuil. Sans P13, 2 Échos valent ×9 : r0-base-cap1000.txt, univers suivant prêt en 13 min 26 s ; avec P13 : r2-p13-cap1000.txt, 21 min 20 s. journal.ts:491 et 501 ; journalUnivers.ts:34-35 lit déjà seuilDescente.

**Correction demandée.** Version A seulement, livrée avec P13. Champ seuilFige (nombre ou null, effacé à la Descente), écrit à 100 par la migration si profondeur = 0 et paradigmes >= 100. journal.ts:491 passe à min 100 et journal.ts:501 à min 200. Gain = 1 + min(5, ⌊log2(Paradigmes / seuil)⌋) + primes. Garde-fou de sauvegarde : echos > 12 × profondeur rejette (au lieu de 80 × (profondeur + 1)). Le bouton affiche toujours « 2e Écho à 240 Paradigmes, environ 9 min ». Garde-fou de simulation : attendre le doublement coûte entre 30 et 70 % de temps d'univers en plus ; en dehors, changer la base du logarithme.

#### Contre-expertise game design et équilibrage : modifier

**Raisons.** La version A ne crée pas d'arbitrage : la réponse est toujours « descends tout de suite ». Preuve directe, joueur régulier, même graine : à 3 h 15, descendre dès que possible donne la Profondeur 4 et 5 Échos gagnés ; attendre chaque fois le 2e Écho donne la Profondeur 2 et 4 Échos, donc moins des deux. Raison de fond : doubler ses Paradigmes prend à peu près le temps d'un univers entier, qui rapporte lui aussi 1 Écho, plus 1 Profondeur. Pour que l'attente devienne rentable il faudrait qu'un Écho vaille 1,67 Profondeur ; il en vaut 0,17 à 0,27 (voir P13). En plus le prix du 2e Écho est illisible : +30 min dans l'univers de départ, +4 min 43 s à la Profondeur 1, +6 à 7 min à la 2, +11 min 50 s (+90 %) à la 3. C'est l'heure du passage qui décide, pas le joueur. Ce que la piste fait réellement : une petite prime pour celui qui revient tard.

**Preuve.** plein-attente1.txt et plein-attente2.txt ((dossier temporaire de session)/adverse/B) : instants « prêt » 7 200 puis 9 000 s ; 1 973 puis 2 256 s ; 1 102 puis 1 479 s. Essai à la Profondeur 3, joueur absent : 789 puis 1 499 s. Calcul du point d'équilibre : (1 + E) / 1,12 = E / 0,7 donne E = 1,67.

**Correction demandée.** Garder la règle (trois endroits de code) en l'appelant par son nom : « prime de patience ». Gain = 1 + min(3, ⌊log2(Paradigmes / seuil)⌋) : 4 Échos au plus par Descente. Jamais de pastille ni de « bon moment » pour elle. Texte du bouton avec les deux durées (voir P4). Garde-fou de sauvegarde : echos > 5 × profondeur rejette. Seuil de l'univers de départ à 200 : oui, c'est un réglage de P9, pas de P12. La vraie décision de la Descente doit venir de la porte (P14) et de la boutique (P15).

### P13. L'Écho devient une vraie monnaie : c'est la Profondeur qui multiplie

Famille : simplification · Effort annoncé : petit · Origine : profondeur 4, fusion 5

**Problème résolu.** Incompréhension 6 : deux compteurs d'Échos (total qui multiplie toujours, disponibles) et un récit qui contredit l'interface (« J'ai rendu un Écho », src/contenu/journal.ts:613, alors qu'un Écho dépensé multiplie encore). Borne aussi le risque d'emballement quand le gain d'Échos devient variable.

**Règles concrètes.** « Chaque Profondeur multiplie la production par 3 » (3 + 0,5 par niveau d'Écho long), à la place de « chaque Écho » (src/noyau/echos.ts:12, 73-81). Sans effet sur une sauvegarde honnête, où Échos = Profondeur. Un seul compteur affiché : les Échos à dépenser. Un Écho dépensé est parti, ce qui rend la phrase du journal exacte. Écho long se lit « chaque Profondeur multiplie par 0,5 de plus ». Garde-fou « echosDepenses > echos » inchangé ; celui sur la Profondeur suit P12. Variante fusion (plus radicale, avec P20) : aucun multiplicateur passif ; seule la Réminiscence Écho long multiplie (×3 par niveau, 1 Écho par niveau) ; migration : niveau d'Écho long = ⌈Échos × ln(3 + 0,5 × ancien niveau) / ln 3⌉ (8 Échos et Écho long 2 : 4^8 = 65 536 devient niveau 11, soit 177 147). Position inverse (clarté, rythme) : garder ×3 par Écho dépensé ou non, et l'expliquer par la phrase de P5. Attention : le prototype rythme a été mesuré avec ×3 par Écho ; avec P13 et des Descentes à 2 Échos, les univers seront un peu plus longs que ses mesures.

**Dépendances.** aucune

**Incompatible avec.** position clarté et rythme (×3 par Écho) : à trancher par le créateur

#### Contre-expertise joueur débutant : garder

**Raisons.** Deux compteurs deviennent un, la phrase « Un Écho dépensé continue de multiplier ta production » disparaît, et le journal redevient exact. La récompense de la Descente se lit en deux phrases à une idée chacune. La variante fusion est à rejeter : un Écho non dépensé n'y fait rien, donc un premier Écho mis dans Héritage ne donne aucun multiplicateur, au moment où le débutant découvre le plus de mots nouveaux.

**Preuve.** index.html:217-220 et src/contenu/reminiscences.ts:50 (deux chaînes à réécrire) ; src/noyau/echos.ts:12, 73-81 ; src/interface/descente.ts:138-141.

**Correction demandée.** Texte du panneau : « Profondeur +1 : production ×3 pour toujours. +1 Écho à dépenser. » Écho long : « Chaque Profondeur multiplie par 3,5 au lieu de 3. »

#### Contre-expertise faisabilité dans le code : garder

**Raisons.** Une ligne de règle (univers.ts:94-96 : exposant etat.profondeur au lieu de etat.echos) et quatre textes (interface/descente.ts:130 et 139, contenu/reminiscences.ts:3 et 50, etat.ts:57). Vérifié : sans effet sur une sauvegarde honnête, puisque descendre() augmente profondeur et echos ensemble (descente.ts:45-46) et que sauvegarde.ts:320 interdit echos > profondeur. Obligatoire avec P12 : sinon la Descente à 2 Échos multiplie par 9 et le rythme s'emballe. Rend vraie la phrase « J'ai rendu un Écho » (journal.ts:613) sans y toucher. Enlève l'intérêt de trafiquer les Échos d'une sauvegarde. La variante fusion (conversion en niveaux d'Écho long) est une migration avec perte, à écarter.

**Preuve.** univers.ts:94-96 ; descente.ts:45-46 ; mesure : après une Descente à 2 Échos, univers suivant prêt en 21 min 20 s avec P13 contre 13 min 26 s sans (r2-p13-cap1000.txt contre r0-base-cap1000.txt). Tests à reprendre : echos.test.ts (15 tests), descente.test.ts.

**Correction demandée.** Aucune sur le fond. Renommer multiplicateurEchos en multiplicateurProfondeur pour que le code dise la règle.

#### Contre-expertise game design et équilibrage : garder

**Raisons.** Obligatoire dès que le gain d'Échos varie : sans elle, 2 Échos valent ×9 et le rythme s'emballe (mesure de l'expert code : 13 min 26 s contre 21 min 20 s). Les nombres tiennent : (3 + 0,5 × niveau)^Profondeur ne dépend plus du nombre d'Échos gagnés. Conséquence que personne n'a chiffrée : l'Écho devient une petite monnaie. Avec Écho long seul débouché, un Écho vaut 27 % d'une Profondeur à la Profondeur 5, 17 % à la 10 et à la 20. Toutes les récompenses « +1 Écho » du projet (prime de loi, patience, Atlas, paliers lointains, Serments) sont donc 4 à 6 fois plus faibles qu'une Descente : à compter avant de les distribuer.

**Preuve.** Valeur marginale d'un Écho = Profondeur × ln((3,5 + 0,5 L) / (3 + 0,5 L)) / (L + 1), contre ln(3 + 0,5 L) pour une Profondeur : 0,33 contre 1,25 (Profondeur 5, niveau 1) ; 0,26 contre 1,50 (Profondeur 10, niveau 3) ; 0,29 contre 1,70 (Profondeur 20, niveau 5). src/noyau/echos.ts:12, 21-23, 73-81 ; src/noyau/univers.ts:95.

**Correction demandée.** Aucune sur la règle. Écrire le taux de change dans le simulateur de P8 (« 1 Écho = X Profondeur ») et s'en servir pour toute prime.

### P14. Les portes : le joueur choisit la loi de son prochain univers, et une loi rude se paie en Échos

Famille : choix · Effort annoncé : moyen · Origine : profondeur 5, rythme 6, fusion 5

**Problème résolu.** Ennui 3 (chaque univers rejoue la même partie), 6 (lois subies), 10 (la même loi peut revenir deux univers de suite) ; incompréhension 8 (mot « déviation ») ; la difficulté d'une loi n'est pas récompensée.

**Règles concrètes.** Socle commun aux trois concepteurs. Le panneau Descente montre plusieurs univers avec la phrase de leur loi ; il faut en choisir un pour activer Descendre ; le choix est gratuit. La déviation à 1 Écho disparaît et les Échos payés sont rendus. Mécanisme existant réutilisé : la porte k est le tirage loisDe(graine, Profondeur + 1, k) (src/noyau/univers.ts:39-53) ; on retient les premiers indices dont la première loi n'est ni une loi de l'univers en cours ni celle d'une autre porte ; le champ deviations note la porte prise, donc les univers déjà traversés et leurs textes ne changent pas. Plus jamais la même loi deux univers de suite. NOMBRE DE PORTES : 2 (profondeur, fusion) ou 3 à partir de la Profondeur 3 (rythme). PRIME : +1 Écho par loi rude à la sortie (profondeur, fusion) ou poids 0, 1, 2 (rythme : 0 pour « Les gestes pèsent » et « Le nombre fait la force » ; 1 pour « Les mains sont liées », « Les débuts sont vifs », « La place manque » ; 2 pour « Les données s'érodent » ; recalage au simulateur : 0 si la durée de l'univers sous cette loi est au plus la médiane, 1 jusqu'à 1,3 fois, 2 au-delà). Texte d'une porte : « Les données s'érodent. +2 Échos à la sortie. » et une ligne « Favorise : … / Gêne : … ». Garanties (profondeur) : aucune loi commune aux portes ; les deux portes de la toute première Descente sont douces ; ensuite une porte douce et une porte rude. VOLET FACULTATIF (profondeur) : catalogue porté à 9 lois. Retouches : « Les gestes pèsent » = 100 clics lourds par cycle valant 30 s de production chacun ; « Les données s'érodent » durcie à 1 % par seconde. Nouvelles lois rudes : « L'oubli est profond » (chaque Changement coûte 10 % des Paradigmes), « Le temps est compté » (un cycle cesse de produire après 10 min), « Le matériel s'use » (+25 % par exemplaire au lieu de +15 %). Dans ce cas, enregistrer les lois de l'univers en cours dans la sauvegarde. Rappel : 9 lois sur 15 ont été retirées en 1.8.0 « parce qu'elles ne faisaient que bouger un chiffre ». Viser +30 à +50 % de durée d'univers pour une loi rude.

**Dépendances.** P12 pour la prime en Échos ; P8 pour recaler les poids

**Incompatible avec.** rien

#### Contre-expertise joueur débutant : modifier

**Raisons.** Retirer la déviation enlève un mot, un bouton et une confirmation, et interdire la même loi deux fois de suite ne coûte rien à comprendre. Mais obliger à choisir une porte dès la première Descente impose un choix irréversible entre deux lois à quelqu'un qui n'a jamais vu une loi. Trois lignes par porte (« loi », « +2 Échos », « Favorise / Gêne ») font 6 à 9 lignes sur téléphone. Les poids 0, 1, 2 et les 3 lois nouvelles ajoutent des mots, alors que 9 lois sur 15 ont déjà été retirées.

**Preuve.** src/contenu/journal.ts:532-539 : l'entrée de Profondeur 3 dit déjà « J'en tiens la liste. Elle est courte, et elle revient » : elle sert d'accroche aux portes sans réécriture ; src/contenu/lois.ts:59-100 (descriptions déjà en clair).

**Correction demandée.** Première et deuxième Descentes : une loi imposée, comme aujourd'hui. Deux portes à partir de la Profondeur 3, une ligne chacune (« Les données s'érodent · +1 Écho »), prime unique de +1, choix modifiable jusqu'à la confirmation de la Descente. Six lois existantes, sans retouche.

#### Contre-expertise faisabilité dans le code : modifier

**Raisons.** Le socle est faisable et le mécanisme réutilisé existe bien (univers.ts:39-53). J'ai énuméré 3 000 graines sur 12 Profondeurs : les portes existent toujours, mais l'indice retenu monte jusqu'à 11 (2 portes) et 22 (3 portes). Conséquence que la piste ne dit pas assez fort : echosDepenses compte encore 1 Écho par déviation (echos.ts:38), donc une porte d'indice 22 vaut 22 Échos dépensés et sauvegarde.ts:352 rejette la partie. Deuxième point : « plus jamais la même loi deux univers de suite » n'est vrai que pour la première loi. Le volet des 9 lois est à rejeter : ajouter une entrée à LOIS change tous les tirages (univers.ts:45-48), donc la loi de l'univers en cours et la phrase de loi des entrées de journal déjà lues (journalUnivers.ts:61-65).

**Preuve.** (dossier temporaire de session)/faisabilite/e4.mjs : 36 000 univers, 0 échec, indice maximal 11 puis 22 ; dans 14 903 cas (2 portes) la seconde loi d'une porte répète une loi de l'univers quitté. Avec 6 lois dont 2 en cours, 3 portes de 2 lois toutes distinctes sont impossibles (4 lois restantes). PLAN.md:226 : en 1.8.0 les lois des univers en cours avaient déjà changé, « à annoncer ».

**Correction demandée.** Dans le même commit : supprimer la ligne des déviations dans echosDepenses (c'est aussi le remboursement, sans code de migration), retirer devier et son bouton (main.ts:133-139, interface/descente.ts:62-80 et 144-154). Deux portes, recherche bornée à 64 indices. Promesse écrite : « la loi principale change toujours ». Aucun recâblage ni réécriture : « premiere-deviation » (journal.ts:620, déviations >= 1) se déclenche quand le joueur prend une porte d'indice >= 1 et son texte reste juste. Tests à réécrire : echos.test.ts (16 références à devier), recit.test.ts:147-161. Poids des primes fixés après P9 et P10, pas avant. Pas de nouvelles lois.

#### Contre-expertise game design et équilibrage : modifier

**Raisons.** C'est la seule décision qui peut survivre à l'automatisation, mais telle quelle elle a une réponse évidente dans les deux sens. Avec un Écho à 0,25 Profondeur, une loi rude à +30 ou +50 % de durée pour +1 Écho est toujours perdante : 1,5 unité en 1,4 T contre 1,25 en T. Le point d'équilibre est à +20 % de durée par Écho de prime. Et sous automates, trois lois sur six sont des cadeaux purs : « Les mains sont liées » (×3, personne ne clique), « Le nombre fait la force », « Les débuts sont vifs » (×4 quand les cycles durent moins de 5 min) ; « Les gestes pèsent » ne fait rien pour un joueur absent. Les lois ne changent plus une habitude puisqu'il n'y a plus d'habitudes : elles redeviennent ce que la 1.8.0 a supprimé, un chiffre qui bouge. Exception utile : « La place manque » plafonne les exemplaires, donc affaiblit Attention ; c'est le seul couple loi × architecture qui existe.

**Preuve.** src/contenu/lois.ts:59-100 ; src/noyau/materiel.ts:97-105 ; mur-d10.txt : sous « Les débuts sont vifs », la règle à 25 % force des cycles longs à ×0,5 (34 min 37 s) quand des ères courtes gardent le ×4 (6 min 28 s) : c'est une interaction loi × règle d'automate, pas un choix du joueur. Calcul de la prime : (1 + E(1 + p)) / (1 + s) = 1 + E avec E = 0,25 donne p = 5 s.

**Correction demandée.** Deux portes à partir de la Profondeur 3 (accord avec les deux autres experts), six lois existantes. Prime calculée, jamais fixée à la main : prime = arrondi(5 × surcoût de durée mesuré par P8 sous cette loi, automates allumés), bornée à 0..3, recalculée après P9 et P10. Une loi qui raccourcit l'univers a une prime de 0 et ne peut pas être proposée en face d'une autre loi à prime 0 (sinon le choix est évident). Garde-fou : sur 5 graines, la porte « la plus payante » et la porte « la plus légère » finissent à moins de 15 % l'une de l'autre en Profondeur + 0,25 × Échos par heure.

### P15. Boutique d'Échos refaite : des Réminiscences à niveaux, de quoi dépenser sur la durée

Famille : choix · Effort annoncé : moyen · Origine : rythme 6, profondeur 7, fusion 5

**Problème résolu.** Ennui 4 (boutique épuisée en trois Descentes : Héritage 1, Veille 2, puis seulement Écho long), 1 (aucun choix durable) ; incohérence de confirmation entre achats d'Échos.

**Règles concrètes.** Trois catalogues exclusifs. CATALOGUE RYTHME (va avec P9, P11, P12 version A). Écho long inchangé (1, 2, 3… Échos). Élan : chaque univers commence avec 10 % du seuil en Paradigmes par niveau, 5 niveaux, coûts 2, 3, 4, 5, 6 (20 Échos pour partir à 50 % ; plafonner à 3 niveaux si un univers passe sous 3 min). Longue veille : plafond hors-ligne 48 h (2 Échos) puis 96 h (4 Échos). Héritage et Veille retirées et remboursées, puisqu'elles deviennent des acquis gratuits. Tout achat d'Écho demande la même confirmation en deux clics. CATALOGUE PROFONDEUR (exige P13). Héritage 1, Veille 2, Passeuse 2 (automate de Changement de paradigme à consigne), Racines 2 (arbre entièrement ouvert à l'arrivée), Avance 3 (10 % du seuil en Paradigmes), Double serment 3 (à partir de la Profondeur 5), Écho long 1, 2, 3… ; total hors Écho long : 13 Échos. Règle affichée : « Au moment de descendre, tu peux tous les reprendre et les replacer » (bouton « Tout reprendre », plus de confirmation). Parade à l'emballement : Écho long plafonné à 10 niveaux. CATALOGUE FUSION (exige P20). Écho long ×3 par niveau à 1 Écho ; Héritage 1 ; Racines, 3 niveaux à 2, 3 et 4 Échos, chaque univers commençant avec 3 Intuitions déjà gagnées par niveau, ouverte à la Profondeur 2 ; Veille supprimée. Dans les trois cas : vérifier que les moments de journal d'univers (éveil, premier Réentraînement, mise en ligne) se déclenchent encore dans l'ordre quand on arrive équipé, avec 15 s d'écart.

**Dépendances.** P12 (plus d'un Écho par Descente) ; P11 pour Longue veille ; P13 pour le catalogue profondeur ; P20 pour le catalogue fusion

**Incompatible avec.** rien

#### Contre-expertise joueur débutant : modifier

**Raisons.** Catalogue rythme seulement : 3 articles, bilan de mots nul (Héritage et Veille sortent, Élan et Longue veille entrent). Deux risques. Si les Réminiscences n'ouvrent qu'à la Profondeur 2, le premier Écho ne sert à rien pendant un univers entier : la récompense est vide. « 10 % du seuil en Paradigmes par niveau » est une formule. Les catalogues profondeur (7 articles, exige P13 et P19) et fusion (exige P20) ajoutent des noms.

**Preuve.** src/contenu/reminiscences.ts:28-56 ; src/interface/descente.ts:86 (achat en un clic sans confirmation aujourd'hui).

**Correction demandée.** Boutique ouverte dès la Profondeur 1 avec Écho long seul (1 Écho, utilisable tout de suite) ; Élan et Longue veille à la Profondeur 2. Élan affiché en valeur : « Tu commences chaque univers avec 12 Paradigmes sur 120 », plafonné à 3 niveaux. Reprendre au catalogue profondeur une seule règle, qui supprime le regret : « Avant chaque Descente, tu peux reprendre tes Échos et les replacer. »

#### Contre-expertise faisabilité dans le code : modifier

**Raisons.** Catalogue rythme : faisable, la lecture tolère déjà les niveaux (sauvegarde.ts:328-336) et le remboursement d'Héritage et de Veille est automatique. Mais Élan pose trois problèmes non émulés. Commencer un univers avec 50 % du seuil déclenche le moment « mi-chemin » à la première seconde (journalUnivers.ts:34), avant « éveil ». Ces Paradigmes offerts comptent dans le doublement qui paie les Échos (P12) : boucle qui s'entretient. Et l'Aiguilleuse attend 25 % des Paradigmes détenus, donc une première ère très longue. Longue veille : plafondHorsLigne ne lit que l'arbre (prestige.ts:122-128). Les catalogues profondeur et fusion dépendent de pistes rejetées.

**Preuve.** journalUnivers.ts:28-36 ; prestige.ts:122-128 ; contenu/reminiscences.ts:28-56 ; echos.ts:35-44. Aucune mesure d'Élan n'existe (le fichier de résultat du prototype a « avance » à 0).

**Correction demandée.** Première livraison : Écho long (inchangé) et Longue veille (48 h pour 2 Échos, 96 h pour 4 de plus), plus la même confirmation en deux clics partout. Élan plus tard, après mesure, limité à 3 niveaux (30 % du seuil), avec deux règles : les Échos se calculent sur les Paradigmes gagnés dans l'univers, pas détenus ; « mi-chemin » exige changements >= 1. Tests à reprendre : echos.test.ts (10 références à héritage, 6 à veille).

#### Contre-expertise game design et équilibrage : modifier

**Raisons.** Le catalogue rythme ne crée pas de choix, il crée un ordre d'achat. Élan niveau 1 saute les premières ères, qui pèsent lourd avec la règle à 25 % (à la Profondeur 3, les 8 premières ères donnent 22 Paradigmes en 4 min sur 13) : très rentable pour 2 Échos. Les niveaux suivants sautent de moins en moins, pendant qu'un niveau d'Écho long raccourcit toutes les ères. Résultat : Élan 1, puis Écho long pour toujours, pour tous les joueurs. Avec les planchers de P10 corrigée, Élan vaut exactement sa part du seuil en temps (10 % = 10 % de durée) et devient encore plus facile à classer. Longue veille est un achat de confort à 6 Échos, épuisé à la Profondeur 6. « Tout finit par s'acheter dans le même ordre » (ennui 1) est reconduit à l'étage des Échos. Élan n'a jamais été simulé.

**Preuve.** Essai à la Profondeur 3 (règle à 25 %) : ères +2, +1, +1, +1, +2, +2, +4, +5 puis 13 ères pour le reste ; minere120-d10.txt : 10 ères de 2 min, +44 à +85 chacune (10 % du seuil = une ère). src/contenu/reminiscences.ts:28-56.

**Correction demandée.** Première livraison : Écho long et Longue veille seulement, même confirmation partout. Pour qu'il y ait un choix : (1) la règle du concepteur profondeur, « avant chaque Descente tu reprends tes Échos et tu les replaces », sans frais ; (2) deux Réminiscences dont la valeur dépend de la loi, écrites avec les champs de lois déjà dans le code (aucun effet nouveau) : « Mémoire des mains », 3 niveaux à 2, 3, 4 Échos, +5 s de production par clic et par niveau (champ clicSecondes ; nulle sous « Les mains sont liées ») ; « Grand nombre », 2 niveaux à 3 et 5 Échos, +0,5 sur la base des paliers par niveau (champ basePaliers ; faible sous « La place manque »). Valeurs de départ non mesurées. Garde-fou P8 : avec 10 Échos, la meilleure répartition doit changer sous au moins 3 lois sur 6 ; sinon ne livrer que la première ligne.

### P16. Paliers de Profondeur visibles à l'avance et objectifs longs (records, succès de construction, Atlas, Sonde)

Famille : rythme · Effort annoncé : gros · Origine : rythme 5, rythme 8, profondeur 9, profondeur 10, fusion 5

**Problème résolu.** Ennui 4 (tout arrive à la première Descente puis plus rien pendant 6 h 45), 8 (tunnels sans but), 10 (succès et récit épuisés tôt : 20 succès sur 30 à la première Descente) ; incompréhension 3 et 8 (cinq mots nouveaux d'un coup).

**Règles concrètes.** Quatre volets livrables séparément. VOLET A, CALENDRIER (moyen). Liste « Ce qui t'attend en dessous » dans le panneau Descente dès son apparition : les trois prochains paliers nommés, les suivants en « … ». Version rythme : Profondeur 1 = Aiguilleuse, départ équipé, première loi ; 2 = Réminiscences ; 3 = portes ; 4 = double architecture (champ architectureSecondaire ; seul palier qui touche l'équilibrage, à mesurer, sinon le remplacer) ; 5 = deuxième loi, « Rester », Atlas ; 6 = Sonde ; 8 = portes à trois lois. Version fusion : 1 = Échos, Écho long, Héritage, premier choix de loi ; 2 = Racines et Mémoire réflexe ; 3 = lois rudes à prime ; 4 = « prendre les deux lois : +1 Écho » ; 5 = Rester et trois records. Version profondeur : portes rudes au départ de la Profondeur 1, Serments au départ de la 2, Double serment à la 5. Une courte annonce à écrire par palier (7 environ). Début sans trous : aucun silence de plus de 6 min (ni achat nouveau, ni texte) dans le premier cycle, en ajoutant deux améliorations bon marché et deux lignes de journal ; trous mesurés aujourd'hui : aucun achat de 4 min 40 s à 10 min 44 s, aucun texte de 14 min 47 s à 21 min 27 s. VOLET B, RECORDS ET SUCCÈS (petit). Trois records dans le Bilan, rappelés dans le panneau Descente : univers le plus court, le moins d'ères, le plus de Paradigmes en descendant ; bilan de trois lignes après chaque Descente. Dix à douze succès qui demandent de jouer autrement (finir un univers avec une seule architecture, descendre avec 3 ou 4 Échos d'un coup, un univers sans clic, un univers en moins d'une heure, 5 portes rudes…), +2 % chacun (douze succès = environ ×1,27 permanent, à compter). VOLET C, ATLAS DES LOIS (gros, rythme). Pour chacune des 6 lois, 4 marques : « Traversé », « Vite » (seuil atteint en moins de 15 min), « Éclair » (moins de 6 min), « Sans les mains » (aucun clic) ; 24 marques, +1 Écho chacune ; une rangée complète augmente de 1 la prime de cette loi. Champs dureeUnivers, clicsUnivers, atlas. VOLET D, SONDE ET PALIERS LOINTAINS (rythme). Sonde à la Profondeur 6 : descend dès N Échos à gagner (N parmi 1, 2, 3, 5) et prend la porte « la plus payante », « la plus légère » ou « la première ». Paliers à 10, 15, 20, 25, 30, 40, 50, 75, 100 : l'arrivée déjà écrite (src/contenu/fragments.ts) plus +1 Écho par Descente, cumulatif. Volets C et D non émulés par le prototype ; simulation de 40 h à faire avant de figer les seuils ; à livrer après un test avec de vrais joueurs.

**Dépendances.** P10 (Aiguilleuse, Sonde) ; P12 ; P14 (Atlas, portes) ; P15 ; P8

**Incompatible avec.** P18 pour le palier « double architecture » ; positions clarté et fusion, pour qui la Descente n'est jamais automatisée (Sonde)

#### Contre-expertise joueur débutant : modifier

**Raisons.** Le volet A est le vrai remède à la surcharge de la première Descente (une dizaine de mots d'un coup aujourd'hui), à condition d'en retirer la double architecture (deux taux composés à la fois, non mesurée) et la Sonde. Le sous-point « début sans trous » vise un joueur présent en continu : pour un joueur par sessions, ces trous se passent hors du jeu. Volet C : 24 marques, 4 mots nouveaux, 24 Échos injectés sans mesure. Volet D : 12 combinaisons de consigne pour automatiser la dernière décision du jeu.

**Preuve.** Mesure hors projet : sessions de 3 min par heure, première Intuition possible à la 4e visite ; trous cités (4 min 40 s à 10 min 44 s, 14 min 47 s à 21 min 27 s) mesurés sur un joueur présent 36 min d'affilée.

**Correction demandée.** Garder A (3 lignes au plus : Profondeur 1 = Aiguilleuse et Écho long, 2 = Élan et Longue veille, 3 = portes, 5 = deuxième loi et Rester) et B réduit aux 3 records. Mesurer les trous de début avec le profil débutant avant d'écrire deux améliorations. Rejeter C et D jusqu'au test avec de vrais joueurs.

#### Contre-expertise faisabilité dans le code : modifier

**Raisons.** Volets A et B faisables, C et D à rejeter pour l'instant. La Sonde (D) casse le récit : les moments d'un univers ne sont créés que pour l'univers en cours, au moment où debloquerJournal passe (journal.ts:71-73, journalUnivers.ts:137-140). Un univers traversé par un automate pendant une absence ne laisse aucune entrée, scènes écrites des Profondeurs 4 et 5 comprises. Le palier « double architecture » ouvre une dimension d'équilibrage de plus, sans mesure. Deux améliorations bon marché en début de partie déplacent le seul garde-fou qui existe. L'Atlas (24 Échos, 4 champs, 24 conditions) est un système entier.

**Preuve.** journal.ts:71-73 ; journalUnivers.ts:137-140 ; fragments.ts:257-297 ; equilibrage.test.ts:15-20 (1er Réentraînement entre 25 et 45 min, mesuré 36 min 28 s) ; succes.ts:69-71 : 42 succès donneraient ×1,84 au lieu de ×1,60.

**Correction demandée.** Volet A sans la double architecture : Profondeur 1 = Aiguilleuse et arrivée équipée, 2 = Longue veille, 3 = portes, 5 = deuxième loi et Rester. Remesurer le premier Réentraînement après l'ajout des deux améliorations. Volet B : 3 records et 6 succès de construction au lieu de 12 (champs dureeUnivers et clicsUnivers, même migration que P2). Volets C et D : seulement après le test avec de vrais joueurs ; la Sonde, si elle vient un jour, ne descend jamais pendant une absence.

#### Contre-expertise game design et équilibrage : modifier

**Raisons.** Volet A : étaler les nouveautés est juste, mais avec le rythme réel de B tout le calendrier est consommé en 4 h 30 : Profondeur 5 à 3 h 15, Profondeur 8 à 4 h 01. Le tunnel « plus rien de neuf » est déplacé de 2 h 40 à 4 h, pas supprimé. Volet B : presque tous les succès « de construction » proposés tombent tout seuls une fois les automates en place : « un univers sans clic » (0 clic dans mes parties absentes), « un univers en moins d'une heure » (tous jusqu'à la Profondeur 18), « une seule architecture » (c'est le réglage mémorisé). Volet C : sur les 4 marques de l'Atlas, « Traversé », « Vite » (moins de 15 min) et « Sans les mains » sont obtenues sans rien faire jusqu'à la Profondeur 9 : 18 Échos offerts. Volet D : la Sonde supprime le dernier clic du jeu et, d'après l'expert code, efface les scènes des univers traversés.

**Preuve.** plancher-plein-regulier.txt : Descentes à 2 h 02, 2 h 30, 2 h 45, 3 h 00, 3 h 15, 3 h 30, 3 h 45, 4 h 01, 4 h 17, 4 h 45 ; univers prêts en 12 à 18 min des Profondeurs 2 à 9 ; « clics 0 » dans tous les fichiers du profil absent.

**Correction demandée.** Volet A sans double architecture ni Sonde, calendrier de l'expert code. Volet B : 3 records tenus par loi (6 lois × « prêt le plus vite ») et 6 succès qui vont contre le réglage par défaut : boucler un univers avec chacune des trois architectures sous « La place manque », en 6 ères au plus, avec l'Aiguilleuse éteinte, sans acheter d'Écho long pendant 3 Descentes. Objectif lointain gratuit : la ligne « Plus loin » affiche la prochaine arrivée écrite (« Profondeur 15 : quelqu'un t'y attend »), les textes existent déjà aux Profondeurs 10, 15, 20, 25, 30, 40, 50, 75, 100. Volets C et D : rejetés tant que P8 ne sait pas les simuler.

### P17. L'arbre devient trois réglages exclusifs, les Théorèmes tombent tout seuls

Famille : choix · Effort annoncé : moyen · Origine : profondeur 1

**Problème résolu.** Ennui 1 (aucune décision exclusive), 2 (rachat de l'arbre et des Théorèmes) ; incompréhension 6 (deux compteurs d'Intuitions), 3 et 7 (arbre caché, formule de Résonance).

**Règles concrètes.** Les Intuitions ne se dépensent plus : compteur unique « Intuitions de l'ère » (champ intuitionsTotales ; le champ intuitions est retiré). Ouverture, jugée sur le meilleur total atteint dans l'univers, puis acquise jusqu'à la Descente : 1 Intuition = tronc Mémoire des gestes (production ×3) ; 2 = ligne Mains ; 4 = ligne Matière ; 10 = ligne Monde (arbre complet au même moment qu'aujourd'hui, vers 1 h 18 simulée). MAINS : Doigté « chaque clic rapporte 0,25 s de production » (bouton maintenu à 8 pas par seconde : ×3) OU Rêve éveillé « sans clic depuis 60 s, production ×2 ; absences comptées 24 h ». MATIÈRE : Architecture profonde (paliers ×3 au lieu de ×2) OU Envergure « ×1,08 par type de matériel possédé » (8 types : ×1,85 ; 25 types : ×6,8). MONDE : Bagages « la moitié de tes Données survit au Réentraînement » OU Renom « chaque subvention ×1,4 au lieu de ×1,25 » (8 subventions : ×2,48 de mieux). Chaque carte affiche « Aujourd'hui : ×N ». Règle affichée : « Un réglage changé s'applique au prochain Réentraînement ou Changement de paradigme. » ; premier choix d'une ligne : immédiat. THÉORÈMES AUTOMATIQUES : « Chaque fois que tes Intuitions de l'ère triplent (5, 15, 45, 135…), GRAINE prouve un Théorème : production ×2,5. » Nombre = ⌊log3(Intuitions / 5)⌋ + 1. Contrôle sur la simulation existante : 245 Intuitions = 4 Théorèmes = ×39 (environ ×30 aujourd'hui) ; 1,24 × 10^14 Intuitions = 29 Théorèmes = ×3,5 × 10^11 (environ ×4,8 × 10^11 aujourd'hui). Résonance, les trois Théorèmes distincts et Mémoire réflexe disparaissent. Garde-fou à ajouter : aucune option n'est la meilleure dans plus de 70 % des 27 situations (3 architectures × 9 lois). Envergure ×1,08 et Renom ×1,4 sont des estimations non simulées. Journal : le déclencheur « noeud architecture-profonde » devient « les trois lignes ouvertes » ; « theoremes 1 et 10 » lisent les Théorèmes automatiques (1 à 5 Intuitions, 10 à 98 415). Migration : Mains = doigte si possédé, sinon reve-eveille ; Matière = architecture-profonde ; Monde = bagages ; trois lignes ouvertes si l'ancien arbre était complet ou si changements >= 1 ; theoremes recalculés (la production peut bouger d'un facteur de quelques unités au chargement).

**Dépendances.** P1 ; P8

**Incompatible avec.** P7 volet Théorèmes ; P9 ; P20

#### Contre-expertise joueur débutant : rejeter

**Raisons.** Bilan de mots défavorable : 8 mots nouveaux (réglage, ligne, tronc, Mains, Matière, Monde, Envergure, Renom) pour 6 retirés. Les choix exclusifs sont écrits en formules (« ×1,08 par type de matériel », « 0,25 s de production par clic », « ×1,4 au lieu de ×1,25 ») : on remplace « tout acheter » par « comparer des taux ». Les Intuitions restent à 10^14 mais n'achètent plus rien. Envergure et Renom ne sont pas simulés. Incompatible avec P9.

**Preuve.** Texte de la piste : 6 options en 3 lignes, plus la règle « un réglage changé s'applique au prochain Réentraînement ou Changement de paradigme ».

**Correction demandée.** Ne garder qu'une idée, à tester sur le scénario B : les Théorèmes automatiques (« Chaque fois que tes Intuitions de l'ère triplent, GRAINE prouve un Théorème : production ×2,5 »), en une phrase.

#### Contre-expertise faisabilité dans le code : rejeter

**Raisons.** L'effort « moyen » est très sous-estimé et rien n'est mesuré. Il faut six types d'effet nouveaux dans quatre fichiers de noyau : clic payé en secondes de production (actions.ts:20-28), bonus d'inactivité qui exige de mémoriser l'instant du dernier clic (nouveau champ), Envergure (materiel.ts), Renom (FACTEUR_SUBVENTION, deploiement.ts:33), demi-Données au Réentraînement (prestige.ts:66). Le champ intuitions disparaît alors qu'il est lu par l'arbre, les Théorèmes, la Mémoire réflexe, la sauvegarde et 8 fichiers de tests. Quatre déclencheurs de journal sont à recâbler. La migration change la production « d'un facteur de quelques unités » au chargement. ×1,08 et ×1,4 sont des estimations, et le garde-fou des 27 situations suppose un simulateur qui n'existe pas. Incompatible avec P9, seule voie mesurée.

**Preuve.** noyau/actions.ts:20-28 ; noyau/prestige.ts:83-92 et 96-149 ; noyau/theoremes.ts:32-41 ; sauvegarde.ts:264-277 et 305-314 ; références de tests : intuitionsTotales dans 8 fichiers, theoremes dans 5 ; journal.ts:277, 391, 456, 465.

**Correction demandée.** À ressortir après le test avec de vrais joueurs si « aucun choix exclusif » reste le premier reproche. Forme réduite possible alors : une seule ligne à deux options (Doigté ou Rêve éveillé), sans toucher aux Théorèmes ni au champ intuitions.

#### Contre-expertise game design et équilibrage : rejeter

**Raisons.** Les trois « choix exclusifs » n'en sont pas. Mains : Doigté (présent) contre Rêve éveillé (absent) est un interrupteur de contexte ; comme un réglage changé s'applique au prochain Réentraînement et que la Réentraîneuse en fait un toutes les 5 à 60 s, le joueur bascule en arrivant et en partant : une corvée de plus. Matière : paliers ×3 au lieu de ×2 vaut ×1,5 par palier, soit ×7,6 à ×17 sur un matériel de 400 à 1 600 exemplaires, contre ×1,85 à ×6,8 pour Envergure : Architecture profonde gagne partout sauf sous « La place manque ». Monde : Bagages perd son sens avec P9. Les Théorèmes automatiques, eux, tiennent en nombres (exposant 0,83 sur les Intuitions contre 0,87 aujourd'hui avec Convergence et Résonance).

**Preuve.** src/noyau/materiel.ts:78-92 (paliers à 25, 50, 100 puis doublement) ; calcul : 1,5^5 = 7,6 ; 1,5^7 = 17 ; 1,08^8 = 1,85 ; 1,08^25 = 6,8 ; ln 2,5 / ln 3 = 0,83 ; ln 1,5 / ln 3 + 0,5 = 0,87.

**Correction demandée.** Garder une seule idée pour plus tard : après P9, remplacer les trois Théorèmes par la règle « chaque triplement des Intuitions de l'ère : production ×2,5 », à mesurer avec P8 et en recâblant les deux entrées de journal « theoremes 1 et 10 ».

### P18. Trois architectures = trois rapports au Réentraînement

Famille : choix · Effort annoncé : moyen · Origine : profondeur 2

**Problème résolu.** Ennui 6 (l'architecture ne change presque rien : première Descente entre 2 h 37 et 2 h 42 quelle qu'elle soit, chiffre de lecteur non re-mesuré), 9 (joueur patient le moins récompensé), 2 et 8 ; incompréhension 7.

**Règles concrètes.** Aucune carte présélectionnée. Identifiants attention, recurrence, diffusion gardés : les trois entrées de journal liées restent câblées. ATTENTION : « Tu réentraînes quand tu veux. » +0,5 % de production par exemplaire et par Paradigme, inchangé (12 Paradigmes, 1 000 exemplaires : ×61). DIFFUSION : « Réentraînement automatique toutes les 5 minutes. » Intuitions ×(1 + 0,5 × Paradigmes), inchangé (12 Paradigmes : ×7) ; le cycle se termine seul à 300 s si le gain vaut au moins 1 Intuition ; la part de production par clic (2 % par Paradigme) est retirée. RÉCURRENCE : « Tu ne réentraînes plus : les Intuitions arrivent en continu. » Intuitions de l'ère = ⌊√(Calcul cumulé depuis le début de l'ère / 1 000 000) × bonus⌋ à chaque tick ; +5 % par minute et par Paradigme, plafond 240 min, sans jamais retomber à zéro (12 Paradigmes : ×37 après 1 h, ×145 après 4 h). Prix naturel de Récurrence : une seule racine sur l'ère rapporte environ 1,7 fois moins d'Intuitions qu'une suite de cycles, soit environ 0,8 Paradigme de moins par ère. Cibles de réglage : profil actif, Diffusion ou Attention finit l'ère 20 à 30 % plus vite que Récurrence ; profil absent (8 h), Récurrence fait au moins 2 fois mieux ; au moins 15 % d'écart entre la meilleure et la moins bonne dans chaque profil. Risques relevés par le concepteur : trois boucles à équilibrer au lieu d'une (précédents : emballement de la 0.4.0, puis mur) ; sous Diffusion, 24 h d'absence demandent 288 Réentraînements. Variante fusion (dans P20) : 1 niveau d'architecture à placer par Paradigme, définitif jusqu'à la Descente.

**Dépendances.** P1 ; P8 ; variante à consignes de P10

**Incompatible avec.** P16 palier « double architecture » ; P20 ; règle fixe de la Réentraîneuse dans P10

#### Contre-expertise joueur débutant : rejeter

**Raisons.** La règle de base (réentraîner) existerait en trois versions selon un choix fait au premier Changement de paradigme : à la main, automatique toutes les 5 minutes, ou supprimée. Les fiches de P2, les repères de P4 et les automates de P10 devraient exister chacun en trois variantes. Pour un débutant qui vient d'apprendre à réentraîner, c'est tripler la règle qu'il maîtrise à peine.

**Preuve.** src/interface/paradigme.ts:55 (présélection actuelle d'Attention) ; mesure des lecteurs : première Descente entre 2 h 37 et 2 h 42 quelle que soit l'architecture.

**Correction demandée.** Ne retenir que « aucune carte présélectionnée » et l'affichage « aujourd'hui / après » de P5.

#### Contre-expertise faisabilité dans le code : rejeter

**Raisons.** Trois architectures deviennent trois boucles de jeu, donc trois chemins de code pour la Réentraîneuse, l'Aiguilleuse, les repères, le hors-ligne et le simulateur. Récurrence sans Réentraînement demande un cumul d'ère nouveau et laisse le matériel grossir pendant toute l'ère. Diffusion impose un reset toutes les 300 s que le joueur ne peut pas éteindre : 288 resets pour 24 h d'absence, alors que l'absence rejouée coûte déjà 15 à 46 s de calcul pour 8 h. La piste se justifie par un chiffre non re-mesuré (2 h 37 à 2 h 42 selon l'architecture) et le concepteur signale lui-même le risque d'emballement. Elle interdit la règle fixe de la Réentraîneuse, mesurée, et les trois entrées de journal d'architecture n'y gagnent rien.

**Preuve.** noyau/paradigme.ts:100-126 ; noyau/automates.ts:150-153 ; noyau/horsligne.ts:36-44 ; e2.mjs (15,6 s et 46,4 s pour 8 h rejouées) ; critique.json, cause d'ennui 6 (« chiffres de lecteurs, non re-mesurés »).

**Correction demandée.** Aucune maintenant. Préalable à toute reprise : mesurer avec le simulateur de P8 la première Descente par architecture pure. Si l'écart reste sous 5 %, traiter le problème par les chiffres existants (parExemplaire, parMinute, architectures.ts:29-43), pas par trois boucles.

#### Contre-expertise game design et équilibrage : rejeter

**Raisons.** Le diagnostic est le bon et il s'aggrave dans le scénario B : avec la Réentraîneuse de la piste P10, l'architecture devient un piège (Récurrence 2,2 fois plus lente qu'Attention à la Profondeur 6). Mais le remède triple l'équilibrage sans garantir un choix : Diffusion à reset imposé toutes les 5 min et Récurrence sans reset sont deux boucles dont l'une sera la plus rapide pour chaque profil, et le joueur prendra celle-là une fois pour toutes. Avec les planchers de P10 corrigée, l'écart retombe à 11 ou 12 % (Profondeur 10 : Attention 18 min, Récurrence 20, Diffusion 20 ; Profondeur 18 : 48 contre 54 min) : Attention gagne toujours, de peu. Faux choix dans les deux cas.

**Preuve.** archi-d06-*.txt ; plancher-archi-d10-attention.txt, -recurrence.txt, -diffusion.txt ; plancher-archi-d18-attention.txt, -recurrence.txt ; essais antérieurs A-attention.txt, A-diffusion.txt, A-recurrence.txt (Profondeur 5 atteinte à 3 h 15, 3 h 30, 4 h 00).

**Correction demandée.** Version à une ligne et deux constantes, à mesurer avec P8 : Récurrence compte les minutes d'ère et non de cycle (src/noyau/paradigme.ts:108), pour ne plus être remise à zéro par la Réentraîneuse. Puis régler parMinute et parExemplaire (src/contenu/architectures.ts:29, 36) jusqu'à tenir trois cibles : écart de moins de 15 % sur le profil régulier ; Récurrence première sur le profil absent ; Attention dernière sous « La place manque ». Si les trois cibles ne tiennent pas ensemble, mémoriser l'architecture, cesser de la présenter comme un choix et le dire.

### P19. Principes (les Paradigmes se dépensent) et Serments (contrainte volontaire payée +1 Écho)

Famille : choix · Effort annoncé : gros · Origine : profondeur 3, profondeur 6

**Problème résolu.** Ennui 7 (les Paradigmes n'ont pas de boutique, aucun défi récompensé), 4 (plus de mécanique nouvelle après la première Descente), 6 et 10 ; « ni risque, ni défi choisi ».

**Règles concrètes.** Deux volets indépendants, deux mots nouveaux. VOLET PRINCIPES (moyen). Ligne dans le panneau Paradigme à partir du 2e Changement de l'univers. Quatre Principes, un achat chacun par univers, perdus à la Descente ; prix en part du seuil de Descente S : 5 %, 10 %, 15 %, 30 % (Profondeur 0 : 5, 10, 15, 30 Paradigmes). Continuité (5 %) : chaque ère démarre avec la moitié des Théorèmes de la précédente (plancher, pas cumul). Seuil bas (10 %) : premier Paradigme d'une ère à 10 Intuitions au lieu de 40, soit +2 Paradigmes par Changement, remboursé en 5 Changements. Double réglage (15 %) : dans une ligne de l'arbre, les deux options actives (exige P17). Troisième porte (30 %) : un univers de plus proposé à la Descente (exige P14). Un seul nombre de Paradigmes : dépenser le fait baisser, production et jauge comprises. Exemple : 15 Paradigmes (×16) ; acheter Seuil bas ramène à 5 (×6, soit −62 % sur le moment). Achat en deux clics avec « Tu passes de 15 à 5 Paradigmes ». La simulation doit montrer au moins un profil où ne rien acheter est le plus rapide. VOLET SERMENTS (moyen, plus 7 textes à écrire). Dans le panneau Descente au départ de la Profondeur 2 ; un Serment au plus par univers, prêté en descendant, non retirable ; rompu : seule perte, le +1 Écho. Six Serments : Mains vides (ne dépense aucun Paradigme), Ermite (ne mets pas GRAINE en ligne ; environ ×6 de production en moins), Trois voies (jamais deux fois de suite la même architecture), Sans filet (aucun automate allumé), Tronc nu (sans les lignes de l'arbre), Pas à pas (5 Changements de paradigme au plus ; le joueur simulé en fait 6). Un drapeau par Serment, levé à la première infraction. Récompense : +1 Écho, une entrée de journal annexe et un succès la première fois ; objectif long « Tenir les six Serments » à 6 cases. Cible : un Serment allonge l'univers de 25 à 50 %. Ermite fait sauter le moment « en-ligne » et les dilemmes : à vérifier dans journalUnivers. Sans filet va contre les sessions de 2 à 5 minutes : il doit rester le moins rentable.

**Dépendances.** P12 version B ; P14 ; P17 pour Double réglage et Tronc nu ; P18 pour que Trois voies ait un coût ; P8

**Incompatible avec.** P20 pour les Principes (les Paradigmes n'y sont plus une monnaie) ; les Serments y sont adaptables sauf Mains vides

#### Contre-expertise joueur débutant : rejeter

**Raisons.** Principes : dépenser des Paradigmes fait baisser la production et la jauge de Descente (15 vers 5, soit -62 %) de façon irréversible ; c'est un piège pour qui ne sait pas encore à quoi servent les Paradigmes. Serments : 6 noms nouveaux, dont deux dépendent de P17 et P18, et « Sans filet » va contre les sessions de 2 à 5 minutes. Au total 2 mots, 10 noms et 7 textes ajoutés, rien de retiré.

**Preuve.** Exemple de la piste elle-même : « 15 Paradigmes (×16) ; acheter Seuil bas ramène à 5 (×6) ».

**Correction demandée.** À reconsidérer après le test avec de vrais joueurs, sous la forme de 3 Serments au plus, à partir de la Profondeur 5.

#### Contre-expertise faisabilité dans le code : rejeter

**Raisons.** Principes : dépenser des Paradigmes fait baisser à la fois la production (paradigme.ts:100-102), la jauge de Descente (descente.ts:28-30) et le gain d'Échos de P12 : trois effets à expliquer pour un seul achat, et « Double réglage » dépend de P17, rejetée. Serments : le chiffrage est faux pour Ermite. Sans mise en ligne il n'y a pas de substrats (catalogue.ts:21-27), et j'ai mesuré que le Calcul d'un cycle ne suit plus la production qu'avec une pente de 1,03 à 1,2 au lieu de 1,8 : gagner un zéro coûte ×7 à ×9,5 de production au lieu de ×3,6. Ce n'est pas « environ ×6 en moins » ni +25 à 50 % de durée, c'est un mur. « Sans filet » contredit les sessions de 2 à 5 minutes. Six drapeaux, sept textes, deux mots nouveaux, dépendance à P17 et P18.

**Preuve.** (dossier temporaire de session)/faisabilite/e3.mjs : cycle de 480 s sans mise en ligne, multiplicateur 1e14 vers 1e26 : Calcul produit 1e23,7 vers 1e36,5 (pente 1,03) ; avec mise en ligne : 1e34,9 vers 1e56,9 (pente 1,78). noyau/catalogue.ts:21-27.

**Correction demandée.** Après le test avec de vrais joueurs, garder au plus deux Serments simples à vérifier par un drapeau (Trois voies, Pas à pas), payés +1 Écho, sans Principes.

#### Contre-expertise game design et équilibrage : rejeter

**Raisons.** Principes : jamais une décision, soit un achat obligatoire, soit un piège, selon la règle d'automate. « Seuil bas » rend +2 Paradigmes par Changement : avec la règle à 25 % (17 à 37 ères par univers) il rapporte 34 à 74 Paradigmes pour un prix de 14 à 62, donc on l'achète toujours ; avec des ères de 2 min (7 à 41 ères) il rapporte 14 à 82 pour 14 à 552, donc on ne l'achète plus après la Profondeur 2. « Continuité » rend la moitié des Théorèmes, variante que le concepteur rythme a mesurée comme un emballement. Serments : c'est la bonne famille pour l'après 10 heures (un défi choisi), mais payée +1 Écho, soit 0,2 Profondeur, pour 25 à 50 % de durée en plus : personne de rationnel n'en prête un. Trois des six dépendent de pistes rejetées, un contredit le jeu en sessions, un est un mur (mesure de l'expert code).

**Preuve.** Nombre d'ères par univers : mur-d06.txt (17), aig-d10-r10.txt (37), minere120-d06.txt (7), minere120-d22.txt (41) ; seuils src/noyau/descente.ts:21 ; taux de change de P13.

**Correction demandée.** Rien maintenant. Après le test avec de vrais joueurs : 3 Serments vérifiables par un drapeau (« 6 Changements de paradigme au plus », « architecture imposée : la moins adaptée à la loi », « Aiguilleuse éteinte »), récompensés par autre chose qu'un Écho : une marque définitive par loi et, la première fois, un niveau d'Écho long offert.

### P20. Modèle à deux resets : « un zéro de plus à ton record = 1 Intuition », le Paradigme devient un palier

Famille : simplification · Effort annoncé : gros · Origine : fusion 1, fusion 2, fusion 3, fusion 4

**Problème résolu.** Incompréhension 1, 3, 4, 6, 7, 8, 10 (trois resets, trois formules cachées, doubles compteurs, grands nombres) ; ennui 1, 2, 5, 6, 7, 9 (rachat à l'identique, micro-cycles, joueur patient puni, Paradigmes sans usage).

**Règles concrètes.** Quatre règles qui ne tiennent qu'ensemble. (1) LA RÈGLE. cran = ⌊log10(Calcul produit dans le cycle)⌋ − 5 (0 sous 1 000 000) ; gain au Réentraînement = max(0, cran − Intuitions déjà gagnées dans l'univers). Le gain se mesure au record : refaire le même cycle ne rapporte rien, un cycle de 8 h rapporte autant que dix cycles atteignant le même record. Texte permanent : « Un zéro de plus à ton record = 1 Intuition. 3 Intuitions = 1 Paradigme. 10 Paradigmes = la Descente. » Lignes d'état : « Ton record : 14 zéros (9 Intuitions gagnées) », « Ce cycle : 15 zéros, +1 Intuition si tu réentraînes », « Prochaine Intuition dans environ 4 min », bouton grisé « Encore ×40 pour battre ton record ». Repères : 1re Intuition à 10^6 (garde-fou 25 à 45 min conservé), Paradigme 1 à 10^8, 5 à 10^20, 10 à 10^35, 12 à 10^41. Les Intuitions restent de petits entiers (30 au Paradigme 10 au lieu de 1,2 × 10^14). (2) PARADIGME = PALIER. Paradigme = ⌊Intuitions gagnées dans l'univers / 3⌋, franchi par le Réentraînement, sans rien effacer de plus ; voile et entrée de journal conservés. Le Réentraînement n'efface que Calcul, matériel, améliorations. Récompenses fixes : Paradigme 1 = architecture + Intendante + Théorèmes ; 2 = Acheteuse ; 3 = Réentraîneuse ; 5 = volet Descendre visible ; 10 = Descente ; 11 et plus = +1 Écho chacun. Supprimés : bouton et panneau Changement de paradigme, mot « ère », champs paradigmes, changements, intuitionsTotales, multiplicateur ×(Paradigmes + 1). (3) UN SEUL ARBRE, sans prérequis, prix visibles, gardé jusqu'à la Descente : Mémoire des gestes 1 Intuition (×3), Doigté 1 (clic ×5), Rêve éveillé 1 (absences 24 h), Bagages 1 (cycle commencé avec 1 % du record), Architecture profonde 2 (paliers ×3), Résonance 3 (×2 par Paradigme franchi, rentable face à 3 Théorèmes dès le Paradigme 5), Théorèmes répétables à 1 Intuition = ×3, ouverts au Paradigme 1, boutons « +1 » et « max ». Budget au Paradigme 10 : 30 Intuitions = 9 pour les six lignes uniques + 21 Théorèmes ; avant le Paradigme 1, 3 Intuitions pour quatre lignes à 1 : premier vrai choix à 36 min. Approximation et Généralisation supprimés ; bonus d'Intuitions (Distillation, dilemme de l'interrupteur, Diffusion) convertis en production. (4) ARCHITECTURES EN NIVEAUX : 1 niveau à placer par Paradigme, définitif jusqu'à la Descente, deux clics ; le choix peut attendre sans rien bloquer. Attention +0,5 % par exemplaire et par niveau (1 000 exemplaires, niveau 4 : ×21) ; Récurrence +5 % par minute de cycle et par niveau, plafond 240 min ; Diffusion 1 s de production par clic et par niveau, 5 clics par seconde au plus. Cible : 12 à 20 Réentraînements avant la première Descente au lieu de 43, 21 à 30 achats de Théorèmes par univers au lieu de 296 à 987. Calibrage par le calcul, pas par simulation : environ ×3,7 de production par zéro à durée égale ; arbre + 21 Théorèmes + 1 niveau par Paradigme donnent environ ×57 par Paradigme pour ×51 nécessaires. Quatre réglages autorisés, dans cet ordre : effet d'un Théorème (3), Intuitions par Paradigme (3), effet d'Écho long (3), pas de la Règle (10). Pas de remboursement de l'Arbre ; si les tests montrent de la frustration : « replanter une fois par Paradigme ».

**Dépendances.** P1 ; P8 ; P12 version C pour la Descente

**Incompatible avec.** P9 (absorbée) ; P17 ; P18 ; P19 volet Principes ; versions A et B de P12 ; règles de repère de P4 (à réécrire)

#### Contre-expertise joueur débutant : rejeter

**Raisons.** C'est la plus forte réduction (3 resets vers 2, 8 compteurs vers 5, 13 mots), mais elle échange la charge de compréhension contre une charge de regret et n'est pas mesurée. (1) « Un zéro de plus » ne se lit pas dans le jeu : il affiche « 61 milliards », « 610 milliards », « 6,10 billions », et « 14 zéros » vaut 9 Intuitions. (2) Le premier choix est un piège sans remboursement, mesuré ci-contre. (3) Dix niveaux d'architecture définitifs entre trois taux : s'ils pèsent, on regrette ; s'ils pèsent moins de 20 %, le choix est décoratif. (4) Le récit dit du Changement de paradigme « Ce n'est plus une mise à jour. Je ne sais même plus si je dois encore t'appeler GRAINE », alors qu'il n'effacerait plus rien ; le voile censé porter ce moment est masqué en mouvement réduit et le journal est replié sur téléphone. (5) Avant la Réentraîneuse, une visite peut n'offrir aucune action : bouton grisé « Encore ×40 ».

**Preuve.** Mesure hors projet avec le moteur du projet (2e Intuition à 10^7 selon le premier achat) : Mémoire des gestes 19 min 12 s ; Doigté 38 min 08 s ; Bagages à 1 % du record 42 min 01 s ; Rêve éveillé 48 min 10 s. Script : (dossier temporaire de session)/debutant/p20choix.ts. src/interface/format.ts:56-72 ; src/contenu/journal.ts:399-406 ; src/interface/style.css:814-817 ; src/interface/journal.ts:18 et 68.

**Correction demandée.** Si le créateur veut y revenir : prototype dans P8 avant toute ligne de règle ; écrire « 10 fois ton record = 1 Intuition » avec une jauge ; première Intuition imposée sur Mémoire des gestes ; « replanter une fois par Paradigme » dès la première version.

#### Contre-expertise faisabilité dans le code : rejeter

**Raisons.** Je l'ai vérifiée honnêtement : le calibrage « ×3,7 de production par zéro » est confirmé par la mesure une fois en ligne et dans les substrats (pente 1,78 à 1,80, soit ×3,6 par zéro, à 480 s comme à 1 800 s). Ce n'est donc pas une idée cassée. Mais elle n'est pas réalisable comme prochaine étape. (1) Sous 1e15 de Calcul la pente vaut 4,8 à 5,8 : un seul Théorème ×3 rapporte 2 à 3 zéros, donc les Intuitions 1 à 9 et les Paradigmes 1 à 3 (Intendante, Acheteuse, Réentraîneuse, Théorèmes, architecture) arrivent en rafale, contre la règle « un panneau à la fois » et contre les trois entrées sur Noor (journal.ts:398-450). (2) Migration avec perte, et formule non définie pour 0 Intuition de l'ère (log10(0)), l'état le plus fréquent. (3) Rien ne garantit qu'une partie convertie puisse battre le record qu'on lui attribue avec un arbre plus faible. (4) Trois champs retirés, 9 déclencheurs, 3 succès, simulateur et trois panneaux réécrits, sans une heure simulée.

**Preuve.** e3.mjs, en ligne, cycle de 480 s : multiplicateur 1e1,06 vers 1e2,11 : Calcul 1e8,15 vers 1e13,24 (pente 4,82) ; au-delà de 1e3 : pentes 1,78 à 1,90. Références de tests : intuitionsTotales 27 fois dans 8 fichiers, paradigmes 33 fois dans 8 fichiers ; paradigme.test.ts (18 tests) à supprimer, prestige.test.ts (15), sansplafond.test.ts (21), sauvegarde.test.ts (36) à reprendre. succes.ts:32-35 (changements, architectures).

**Correction demandée.** Si le créateur veut garder cette piste ouverte : une journée de prototype sur une copie du projet, avec le simulateur de P8, pour mesurer les instants des Paradigmes 1 à 10. Rien dans le jeu avant ce chiffre. La règle « le gain se mesure au record » peut aussi s'essayer seule, plus tard, sans supprimer le Changement de paradigme.

#### Contre-expertise game design et équilibrage : rejeter

**Raisons.** Le modèle n'a pas d'amortisseur. Un zéro de plus coûte ×3,6 de production (mesure de l'expert code) et chaque Intuition rend un multiplicateur fixe : si le rendu dépasse 3,6 le jeu s'emballe, s'il est en dessous il se fige, et l'équilibre exact n'existe pas puisque les deux sont des exponentielles. Mesuré : avec le Théorème à ×3 de la piste, Paradigme 10 à 1 h 55 min 49 s et Paradigme 12 à 2 h 00 min 30 s, par cycles de 37 à 68 s ; à ×2 sans architecture, la 15e Intuition demande un cycle de 3 h 16 et on n'en a que 19 après 10 h ; à ×2 avec Attention, Paradigme 10 à 3 h 51 puis le 11e à 5 h 56 et le 12e à 9 h 51. Entre 2 et 3, on passe du mur à l'emballement. Les « vrais choix » sont des ordres d'achat (tout l'arbre est pris à 9 Intuitions sur 30) ou une répartition où Attention gagne. Et « +1 Écho par Paradigme au-delà de 10 » coûte 2 h puis 4 h : réponse unique, descendre à 10.

**Preuve.** Essais antérieurs sur ma lentille, réutilisés : (dossier temporaire de session)/adverse/p20-THEO_3_ARCHI_none.txt, p20-THEO_2_ARCHI_none.txt, p20-THEO_2_ARCHI_attention.txt, p20-THEO_1.5_ARCHI_attention.txt (script p20.mjs, moteur du projet, une graine).

**Correction demandée.** Si le créateur veut garder l'idée « répéter le même cycle ne rapporte rien », l'essayer seule, sans supprimer de couche, et avec un rendement décroissant (prix des Théorèmes croissant, comme aujourd'hui) : c'est la décroissance qui stabilise, pas la règle du record.

---
# Partie III : scénarios, désaccords et avis

## III.1 Les trois scénarios

### A. Clarifier

**Principe.** Aucune règle de fond ne change : mêmes trois couches, mêmes formules, mêmes seuils, mêmes monnaies. Le jeu dit enfin la vérité sur ce qu'il fait (fiches tirées du code), montre ce qu'on achètera avant de repartir, indique un repère de bon moment, affiche des valeurs au lieu de formules, et retire les gestes sans décision (clic de relance, Théorèmes niveau par niveau, automates éteints). C'est la proposition du concepteur clarté, à laquelle s'ajoutent la règle de l'Acheteuse trouvée par le prototype rythme (P1 c) et deux profils de simulation pour re-mesurer.

**Pistes.** P1 ; P2 ; P3 ; P4 ; P5 ; P6 ; P7 ; P8 (seulement les profils « suit les repères » et passif, et le garde-fou « 0 seconde à production nulle »)

**Modèle final vu par le joueur.** COUCHES (inchangées). 1. Réentraîner (cycle) : dès 1 Intuition, soit 1 million de Calcul produit dans le cycle ; 4 fois plus de Calcul = 2 fois plus d'Intuitions. Perdu : Calcul, matériel, améliorations, Données, Recherches. Le cycle repart avec au moins 15 Calcul. 2. Changer de paradigme (ère) : 40 Intuitions de l'ère, puis +1 Paradigme à chaque doublement. Perdu en plus : Intuitions, arbre, Théorèmes. Gagné : production ×(Paradigmes + 1) et une architecture. 3. Descendre (univers, numéroté par la Profondeur) : 100, 120, 144, 173, 208 Paradigmes. Perdu : tout l'univers. Gagné : toujours +1 Écho, ×3 pour toujours. MONNAIES : Calcul (solde, et « Calcul produit dans ce cycle ») ; Intuitions (« 12 à dépenser · 245 gagnées dans cette ère ») ; Paradigmes (un nombre, jamais dépensé, avec sa jauge « 27 sur 100 ») ; Échos (« 3 Échos : production ×27 · 1 à dépenser ») ; Données et Confiance. MOTS À APPRENDRE (15, tous définis dans le lexique au moment où leur panneau apparaît) : Réentraîner, Intuition, cycle, arbre d'Intuitions, Théorème, Changer de paradigme, Paradigme, ère, architecture, Descendre, Écho, univers (Profondeur), loi, Réminiscence, automate. DISPARAISSENT : « Prestige », « Calcul cumulé », « Déploiement », « déviation », « Seul le journal te suit », la formule brute de Résonance, l'écran vide après un Réentraînement.

**Effort total.** 3 petites pistes, 3 moyennes, 1 grosse en deux volets. Estimation de ma part, non mesurée : noyau (1.9.3) en 4 à 5 séances de 2 à 3 h ; scénario complet en 12 à 16 séances, soit 30 à 40 h. Aucune formule à rééquilibrer.

**Ce que le joueur gagne.** Il comprend ce qu'il perd, ce qu'il garde et ce qu'il gagne avant chaque reset, voit les prix avant de repartir, sait quand repartir, et ne fait plus les 603 clics de relance ni les 359 achats de Théorèmes par univers. Une absence avec Veille enchaîne réellement les cycles. Rien n'est recaché après une Descente.

**Ce que ça coûte.** RÉCIT : 0 déclencheur recâblé sur 18 ; une seule suggestion de texte (« J'ai rendu un Écho » -> « J'ai confié un Écho », src/contenu/journal.ts:613). SAUVEGARDE : migration 12 -> 13 purement additive, lecture tolérante ; un export 13 ne se relit pas en 1.9.2 (admis par le projet). TESTS : nouveaux resets.test.ts, une dizaine de cas dans objectif.test.ts, 2 tests de non-blocage, test de chargement d'une sauvegarde 12 ; à récrire retention.test.ts:305-319, echos.test.ts:174-215, format.test.ts ; relancer equilibrage.test.ts (écart attendu de quelques secondes). PLAN.md:233 n'a pas à être levé. CE QUI RESTE ENTIER : les causes d'ennui 1, 3, 4, 6, 7 et 10 (pas de choix exclusif, univers identiques d'environ 1 h 30, rien de neuf après la première Descente, Paradigmes sans usage, Descente au forfait, récit épuisé). Effet pervers signalé par le concepteur lui-même : le repère de la couche 1 officialise la stratégie la plus répétitive (133 Réentraînements de 9 à 60 s dans la mesure).

**Ordre de livraison proposé par la fusion.**

- Version 1.9.3, sans migration : P1 (correctif), P2 volet A (fiches et test), P3 (vitrine). Trois petites pistes, soit le noyau en 4 à 5 séances.
- Version 1.10.0, sauvegarde en version 13 (champs en plus seulement, écrits une fois pour toutes : automates à false explicite, durées et bilans à 0 ou null) : P7 (Théorèmes en un clic, automates allumés à l'obtention), P4 (repère, pastille, « Plus loin »), profils de P8 pour re-mesurer la première Descente.
- Version 1.11.0 : P5 (valeurs actuelles, détail de la production) et P6 volet vocabulaire (renommages, lexique, test anti-anciens mots), avec TEST-JOUEURS.md, README.md et outils/lire-sauvegarde.ts alignés dans le même lot.
- Version 1.12.0 : P6 volet rangement (trois étages, automates et lois à leur place) et P2 volet B (confirmation chiffrée, bilan après reset, bilan d'absence).
- Ensuite : mener le test avec de vrais joueurs (TEST-JOUEURS.md), qui n'a jamais eu lieu, avant de décider de B ou de C.

### B. Resserrer

**Principe.** On garde les trois couches, leurs noms et leurs formules de gain, mais plus rien ne se fait deux fois : l'arbre est acquis pour l'univers, les Données et les Recherches survivent au Réentraînement, chaque couche automatise la précédente, l'absence rejoue les automates gratuitement. On ajoute trois choix qui comptent, tous à l'étage de la Descente : partir au seuil ou laisser doubler pour un Écho de plus, choisir sa porte (loi douce ou loi rude payée), composer sa boutique d'Échos. Socle : le modèle du concepteur rythme, le seul prototypé (hors projet, une graine, règles émulées), habillé par les pistes de clarté. Choix d'assemblage de ma part, à valider : j'y joins P13 (la Profondeur multiplie, l'Écho se dépense) pour supprimer la double comptabilité et borner l'emballement ; le prototype ne l'a pas mesuré.

**Pistes.** P1 ; P8 ; P9 ; P10 ; P7 ; P12 version A ; P13 ; P11 ; P14 ; P15 catalogue rythme ; P16 volets A et B (volets C et D en option finale) ; P2 ; P3 ; P4 ; P5 ; P6

**Modèle final vu par le joueur.** COUCHES. 1. Réentraîner (cycle) : formule inchangée. Perdu : Calcul, matériel, améliorations, et rien d'autre. Le cycle repart seul. Automatisé par l'Intendante (1er Réentraînement), l'Acheteuse (2e), la Réentraîneuse (1er Changement de paradigme). 2. Changer de paradigme (ère) : 40 Intuitions de l'ère puis +1 par doublement, inchangé. Perdu en plus : Données, Recherches, Intuitions non dépensées, Théorèmes (rachetés seuls). L'arbre se paie une fois par univers. Automatisé par l'Aiguilleuse à la Profondeur 1. 3. Descendre (univers) : 200 Paradigmes dans l'univers de départ, puis 120, 144, 173, 208… Gagné : +1 Profondeur (production ×3 par Profondeur) et des Échos : 1 au seuil, +1 à chaque doublement des Paradigmes au-delà, plus la prime d'une loi rude. On choisit sa porte avant de descendre. À partir de la Profondeur 1, on arrive en ligne, arbre complet, dilemmes mémorisés. 4. Absence : rejoue les automates, 8 h, 24 h avec Rêve éveillé, 48 h puis 96 h avec Longue veille. MONNAIES : Calcul ; Intuitions (à dépenser / gagnées dans l'ère) ; Paradigmes (multiplicateur, jauge de Descente, mesure du gain d'Échos) ; Échos (un seul compteur, se dépensent en Écho long, Élan, Longue veille) ; Données et Confiance. MOTS : les 15 du scénario A, moins « déviation », plus un mot par palier : palier, Aiguilleuse, porte, Élan, Longue veille (puis Atlas et Sonde si l'option finale est prise). DISPARAISSENT : le rachat de l'arbre, le clic de relance, le clic par Théorème, Mémoire réflexe, Héritage et Veille (acquis gratuits, remboursés), la déviation payante (remboursée), le forfait de 1 Écho, le double compteur d'Échos.

**Effort total.** Sur 16 pistes : 5 petites, 9 moyennes, 2 grosses (dont une partiellement). Estimation de ma part, non mesurée : 55 à 75 h en 5 à 6 versions, dont environ la moitié est le scénario A. Trois petites migrations numérotées (le projet en compte déjà 12).

**Ce que le joueur gagne.** Cibles tirées du prototype rythme (à re-mesurer avec le vrai code) : première Descente vers 2 h 00 au lieu de 2 h 40, avec 14 resets manuels au lieu de 49 et 4 323 clics au lieu de 23 262 ; univers suivants prêts en 35 min puis 13, 10, 9 et 6 min au lieu de 1 h 33 à 1 h 50 ; un joueur qui passe 3 min par heure atteint la première Descente à 4 h 00 et gagne des Échos en plus grâce à ses absences. Une nouveauté par Descente jusqu'à la Profondeur 5 ou 6 au lieu de tout à la première. Garde-fous à inscrire : régulier, première Descente entre 1 h 45 et 2 h 30 ; passif au plus 2 fois plus lent ; aucun écart de plus de 20 min entre deux nouveautés avant la première Descente ; Profondeur 1 prête en 25 à 45 min, Profondeurs 2 à 5 en 8 à 25 min ; au plus 20 resets manuels dans le premier univers et 3 gestes par univers ensuite ; acharné au plus 1,3 fois plus rapide que le régulier ; 8 h d'absence à la Profondeur 1 : Descente prête au retour.

**Ce que ça coûte.** RÉCIT : 16 déclencheurs sur 18 inchangés. 2 recâblés : « paradigmes 50 » et « paradigmes 100 » (src/contenu/journal.ts:491 et 501) passent à 50 % et 100 % du seuil de Descente, soit 100 et 200. Annexe de la première déviation (journal.ts:620) : déclenchée par la première porte choisie, texte à réécrire. Moment d'univers « en-ligne » : condition « en ligne et 50 Données » pour ne plus tomber à la première seconde. Relire « theoremes 1 » et « theoremes 10 », désormais déclenchées par l'Intendante. Environ 7 annonces de palier et 2 lignes de journal de début à écrire. SAUVEGARDE : v13 (retirer l'automate « arbre », ajouter l'Aiguilleuse, Héritage remboursée, garde-fou « echos > profondeur » remplacé par « echos > 80 × (profondeur + 1) », seuil 100 conservé pour un univers de départ déjà à 100 Paradigmes ou plus), v14 (Veille remboursée), v15 (déviations remboursées, valeurs gardées pour ne pas changer les univers traversés). Trois sauvegardes de test au moins : milieu d'ère à la Profondeur 0, Profondeur 2 avec Héritage et Veille, Profondeur 6 après « Rester ». TESTS qui casseront à coup sûr (inventaire complet non fait) : paradigme, prestige, descente, echos, retention, recit, sansplafond, automates, horsligne, equilibrage. DOCUMENTS : PLAN.md:233 à lever, durées de README.md et TEST-JOUEURS.md à régénérer. RISQUES : le milieu de partie devient très rapide (Profondeur 5 vers 3 h 30 au lieu de 9 h 25), donc les 17 scènes écrites sont lues en 1 h 30 environ ; parade : croissance du seuil entre 1,2 et 1,4. Le seuil n'est plus monotone (200 puis 120), à expliquer au joueur. Rien n'est mesuré au-delà de la Profondeur 10 (mur attendu vers 15 à 20). Élan, les portes, l'Atlas et le découpage hors-ligne ne sont pas émulés par le prototype. Aucune décision nouvelle dans le cycle ni dans l'ère : les causes d'ennui 1 et 6 ne sont traitées qu'à l'étage de la Descente. Option si l'on veut un choix dans l'ère : ajouter plus tard P18 (en renonçant alors au palier « double architecture » et à la règle fixe de la Réentraîneuse).

**Ordre de livraison proposé par la fusion.**

- Version 1.9.3, sans migration : P1, P2 volet A, P3. Identique au premier lot du scénario A, publiable tout de suite.
- Outil, sans version : P8 (profils acharné, régulier, passif, absent), puis re-mesure de la référence actuelle (2 h 40 min 04 s, 43 Réentraînements, 6 Changements).
- Version 2.0.0, sauvegarde en version 13 : P9 (persistance), P10 (chaîne d'automates), P7 (Théorèmes en un clic, automates allumés), P12 version A (seuil 200, Échos variables), P13 (la Profondeur multiplie) ; table de P2 mise à jour, 2 déclencheurs de journal recâblés ; PLAN.md:233 levé par écrit.
- Version 2.1.0, sauvegarde en version 14 (Veille remboursée, champs de bilan) : P11 (hors-ligne complet), P2 volet B (confirmation chiffrée, bilans), P4 (repère, pastille, « Plus loin »).
- Test avec de vrais joueurs sur la 2.1.0 avant d'ajouter du contenu.
- Version 2.2.0, sauvegarde en version 15 (déviations remboursées, champs des portes) : P14 (portes, 6 lois existantes, sans le volet des 3 lois nouvelles), P15 (Élan, Longue veille), P16 volet A (calendrier des paliers, début sans trous).
- Version 2.3.0 : P5 (valeurs actuelles), P6 (vocabulaire, lexique, étages).
- Version 2.4.0, facultative, après mesure sur 40 h simulées : P16 volets B, C, D (records, succès de construction, Atlas, Sonde, paliers lointains).

### C. Refondre

**Principe.** Nouveau modèle de prestige, celui du concepteur fusion : deux resets au lieu de trois, deux monnaies à un seul compteur chacune, une règle affichée en permanence (« Un zéro de plus à ton record = 1 Intuition. 3 Intuitions = 1 Paradigme. 10 Paradigmes = la Descente. »). Le Changement de paradigme devient un palier franchi pendant un Réentraînement. Le gain se mesure au record : attendre ne coûte rien, répéter ne rapporte rien. Les Intuitions sont rares (30 par univers), donc l'ordre d'achat de l'Arbre et la répartition des 10 niveaux d'architecture sont de vraies décisions. J'y assemble les choix de Descente compatibles (portes, Échos variables, boutique, paliers). Autre candidat à une refonte, incompatible avec celui-ci et listé dans les désaccords : garder trois couches et y ajouter P17, P18 et P19 (modèle du concepteur profondeur).

**Pistes.** P1 ; P8 ; P20 ; P10 variante fusion (échelle par Paradigme) ; P11 ; P12 version C ; P13 variante fusion ; P14 (2 portes, lois rudes à +1 Écho) ; P15 catalogue fusion ; P16 volet A version fusion et volet B ; P2 ; P3 ; P4 (repères réécrits) ; P5 (réduit : la plupart des formules ont disparu) ; P6 (lexique de 13 mots, deux volets au lieu de trois étages)

**Modèle final vu par le joueur.** RESET 1, Réentraîner (cycle) : possible quand le Calcul produit dans le cycle dépasse le record de l'univers d'au moins un zéro (première fois : 1 million). Perdu : Calcul, matériel, améliorations. Gardé : tout le reste. Gagné : 1 Intuition par zéro gagné. PALIER, Paradigme : toutes les 3 Intuitions, sans rien effacer ; 1 niveau d'architecture à placer ; Paradigme 1 = Intendante et Théorèmes, 2 = Acheteuse, 3 = Réentraîneuse (à partir de là le jeu tourne seul, cible : avant 2 h), 5 = volet Descendre, 10 = Descente. RESET 2, Descendre (univers) : au Paradigme 10 à toute Profondeur. Perdu : tout l'univers. Gagné : (Paradigme − 9) Échos, +1 si loi rude, +1 si deux lois prises ; choix de la loi suivante parmi 2. MONNAIES : Intuitions (un compteur, petit entier, dépensées dans un Arbre de 6 lignes uniques et une ligne Théorèmes à 1 Intuition = ×3, gardé jusqu'à la Descente) ; Échos (un compteur ; un Écho dépensé est parti, un Écho non dépensé ne fait rien ; Écho long ×3 par niveau, Héritage, Racines) ; Calcul, Données, Confiance inchangés ; les Paradigmes ne sont plus une monnaie mais un numéro de palier. MOTS (13) : Réentraîner, cycle, record, Intuition, Arbre, Théorème, Paradigme, architecture, Descendre, univers (Profondeur), Écho, Réminiscence, loi. DISPARAISSENT : le reset « Changement de paradigme », « ère », les deux compteurs « gagnées dans l'ère » et « Échos totaux », les trois formules (racine, log2, 100 × 1,2^Profondeur), les Théorèmes Approximation et Généralisation, les prérequis de l'Arbre, Veille, la déviation, la perte des Données et des Recherches à chaque Réentraînement. En-tête : « Profondeur 2 · Paradigme 4/10 · 2 Intuitions · 1 Écho ».

**Effort total.** 3 grosses pistes, 8 moyennes, 4 petites. Le concepteur fusion estime 25 à 35 h pour la 2.0.0 et 12 à 18 h pour la 2.1.0 (estimation personnelle, non mesurée). En comptant le calibrage au simulateur, que ce chiffre ne couvre pas, et les pistes de clarté, je retiens plutôt 70 à 100 h. Deux migrations qui convertissent des valeurs, pas seulement des champs.

**Ce que le joueur gagne.** Une règle qui tient en une phrase et qu'il lit sur une jauge ; plus jamais de rachat ; 12 à 20 Réentraînements avant la première Descente au lieu de 43 ; un premier vrai choix à 36 min (3 Intuitions pour quatre lignes à 1) ; dix choix d'architecture par univers ; le joueur patient n'est plus puni. Cibles, non mesurées : Paradigme 1 entre 1 h et 1 h 30, Paradigme 3 avant 2 h, Descente possible entre 2 h 15 et 3 h, pas plus de 15 min sans Intuition entre les Paradigmes 1 et 10, chaque univers au plus 90 % du précédent, Profondeur 5 entre 6 et 9 h, écart de moins de 20 % entre les trois architectures pures et la répartition 4/3/3. Après la Profondeur 5, le jeu s'assume comme un jeu de records.

**Ce que ça coûte.** RÉCIT : 9 déclencheurs sur 18 recâblés, aucun texte supprimé, identifiants d'entrées gardés (pas de migration du tableau journal). Inchangés : j-etais-d-accord, reveil, mes-mains-savent, moins-peur, premier-theoreme, second-auteur, les trois arrivées de Profondeur. Recâblés : devenir-autre-chose (nœud architecture-profonde -> 2 Intuitions gagnées dans l'univers) ; comme-tu-m-appelais, dicte-moi, quarante-et-un-jours (changements 1, 2, 3 -> Paradigme 1, 2, 3) ; les trois entrées d'architecture (architecture active -> niveau >= 1) ; assez-de-physique (50 Paradigmes -> Paradigme 5) ; l-univers-est-pret (100 -> Paradigme 10). Soit 3 lignes de données (journal.ts:391, 491, 501), 3 cas dans src/noyau/journal.ts:28-35, 3 conditions dans src/noyau/journalUnivers.ts:33-35. Annexe de la déviation : déclenchée au premier choix de la seconde loi. Succès : « Rien à retrouver », « Vingt-cinq preuves » (demande le Paradigme 12), « Autre chose » redéfinis. À faire avant publication : chercher « ère », les nombres de Paradigmes et « cent » dans les textes non relus (journal.ts lignes 70 à 215, fragments.ts). SAUVEGARDE v12 -> v13 : avec T = ⌈100 × 1,2^Profondeur⌉, si Paradigmes >= 1 alors Paradigme = max(1, ⌊10 × Paradigmes / T⌋) et Intuitions gagnées = 3 × Paradigme ; sinon min(5, 1 + ⌊2 × log10(Intuitions de l'ère)⌋) ; Arbre et Théorèmes vidés et intégralement rendus ; cycle en cours clos comme par un Réentraînement ; copie de secours de la sauvegarde brute ; message « Le jeu a changé. Tes Intuitions te sont rendues : replante ton Arbre. » v13 -> v14 : conversion des Échos en niveaux d'Écho long, +2 Échos si Veille était achetée, garde-fous sur les Échos réécrits. Cinq sauvegardes de référence à tester. TESTS : prestige, paradigme, descente, echos, retention, sansplafond au minimum ; inventaire non fait. RISQUES : calibrage par le calcul seulement, alors que le projet a déjà oscillé entre emballement (0.3.0, 0.4.0) et mur ; gain logarithmique, donc attentes longues possibles en fin d'univers ; le Changement de paradigme perd son poids de sacrifice, à porter par le voile et le journal ; les joueurs existants voient leurs grands nombres devenir de petits entiers et perdent le cycle en cours ; PLAN.md:233 à lever ; aucun contenu nouveau dans un univers.

**Ordre de livraison proposé par la fusion.**

- Version 1.9.3, sans migration : P1, P2 volet A, P3. Identique aux deux autres scénarios.
- Outil : P8 avec le profil passif (3 min toutes les 2 h) et les garde-fous du modèle, AVANT d'écrire les règles : aucun chiffre de P20 n'a été simulé.
- Version 2.0.0, sauvegarde en version 13 : P20 (Règle, palier, Arbre unique, architectures en niveaux), P10 variante fusion, P11, textes et lexique (P2, P4 réécrit, P6), recâblage de 9 déclencheurs, première migration. État transitoire assumé : la Descente garde l'ancien modèle d'Échos avec le seuil fixe du Paradigme 10.
- Test avec de vrais joueurs sur la 2.0.0.
- Version 2.1.0, sauvegarde en version 14 : P12 version C, P13 variante fusion, P14, P15 catalogue fusion, P16 (étalement sur les Profondeurs 1 à 5, trois records), seconde migration.
- Ensuite, après mesure : P5, puis éventuellement les Serments de P19 adaptés (sans Mains vides).

## III.2 Désaccords entre concepteurs, non tranchés

- Combien de resets ? Trois, avec leurs noms et leurs formules (clarté, profondeur, rythme), ou deux, le Changement de paradigme devenant un simple palier (fusion). C'est le désaccord qui sépare les scénarios B et C.
- Faut-il toucher aux règles ? Clarté soutient que l'incompréhension se traite sans changer une formule (0 déclencheur de journal recâblé, sauvegarde seulement enrichie) et reconnaît laisser entières six causes d'ennui. Les trois autres jugent que l'ennui vient des règles elles-mêmes.
- Comment gagner des Intuitions ? Racine carrée du Calcul du cycle, inchangée (clarté, profondeur, rythme), ce qui garde les cycles courts plus rentables qu'une longue attente ; ou record en nombre de zéros (fusion), qui supprime l'intérêt de répéter mais rend chaque Intuition lourde et n'a jamais été simulé. Le repère « bon moment » de clarté officialise même les cycles courts (133 Réentraînements de 9 à 60 s).
- Que devient l'arbre ? Racheté à chaque ère mais automatisé plus tôt (clarté) ; acheté une fois par univers, contenu inchangé (rythme) ; transformé en trois lignes de deux réglages exclusifs, sans dépense d'Intuitions (profondeur) ; liste sans prérequis avec des Intuitions rares, où l'ordre d'achat est le choix (fusion). Les deux dernières visions sont incompatibles entre elles.
- Que deviennent les Théorèmes ? Trois Théorèmes gardés avec un bouton « max » et un automate (clarté, rythme) ; un palier automatique à chaque triplement des Intuitions (profondeur) ; une seule ligne à 1 Intuition = ×3 (fusion). Sur leur conservation d'une ère à l'autre : rythme l'a mesurée et écartée (première Descente à 1 h 31, ères de moins d'une minute), alors que profondeur la vend en partie par le Principe « Continuité ».
- Les Données et les Recherches survivent-elles au Réentraînement ? Oui pour fusion et rythme. Non pour clarté ; et profondeur en fait un réglage d'arbre (« la moitié de tes Données survit »), qui n'a plus de sens si elles survivent toutes.
- Jusqu'où automatiser ? Changement de paradigme : offert à la Profondeur 1 (rythme), vendu 2 Échos (profondeur), facultatif (clarté), sans objet (fusion). Descente : automatisée par la Sonde à la Profondeur 6 (rythme), jamais automatisée (clarté, fusion). Tous citent le précédent de l'Énergie, retirée parce qu'elle « s'automatisait presque aussitôt », mais en tirent des conclusions opposées.
- Automates à règle fixe ou à consigne ? Rythme : règles fixes, rien à régler (le ratio de l'Aiguilleuse pèse peu dans sa mesure). Profondeur : des consignes à trois crans qui sont elles-mêmes la décision. Fusion : un réglage en minutes pour la Réentraîneuse. Et à la migration : rallumer tous les automates en le disant (rythme) ou ne rien allumer dans le dos du joueur (clarté).
- Que fait un Écho ? Il multiplie par 3 même dépensé, et on l'explique (clarté, rythme) ; c'est la Profondeur qui multiplie et l'Écho devient une monnaie pure, reprenable à chaque Descente (profondeur) ; plus rien ne multiplie passivement, seul l'achat d'Écho long compte (fusion). J'ai retenu la deuxième position dans le scénario B sans qu'elle soit mesurée : au créateur de confirmer.
- Combien d'Échos par Descente, et à quel seuil ? Forfait de 1, seuil inchangé (clarté). 1 + un par doublement des Paradigmes, sans plafond, seuil 200 puis 100 × 1,2^Profondeur (rythme). 1 à 4 selon quatre cases à cocher, seuil 100 × 1,1^Profondeur (profondeur). Paradigme − 9, seuil fixe de 10 Paradigmes (fusion). Illimité contre plafonné, et quatre seuils différents.
- Quelle durée pour un univers ? Rythme vise et mesure des univers de 6 à 35 minutes (Profondeur 5 vers 3 h 30), en acceptant que les 17 scènes écrites soient lues en 1 h 30. Profondeur vise 50 à 90 minutes par univers. Fusion vise une Profondeur 5 entre 6 et 9 h. Clarté laisse environ 1 h 30 à 1 h 50. Le rythme du récit, que le créateur juge important, dépend directement de ce choix.
- Le hors-ligne complet est-il un droit ou un achat ? Gratuit et par défaut (rythme, fusion), au nom de la promesse du plan ; ou Réminiscence Veille à 2 Échos conservée (clarté, profondeur), ce qui en fait un arbitrage de boutique.
- Que doit être l'architecture ? Inchangée, avec une double architecture en palier (rythme) ; inchangée mais chiffrée (clarté) ; trois façons de jouer l'ère, dont une sans Réentraînement et une à Réentraînement automatique (profondeur) ; dix niveaux à répartir définitivement (fusion). Sur Diffusion : part de production par clic retirée (profondeur) ou gardée et plafonnée à 5 clics par seconde (fusion).
- Lois : combien de portes et quelle prime ? Deux portes (profondeur, fusion) ou trois (rythme). +1 Écho par loi rude (profondeur, fusion) ou poids 0, 1, 2 recalé sur la durée mesurée (rythme). Le classement diffère : « Les débuts sont vifs » est douce pour profondeur, rude pour fusion, de poids 1 pour rythme. Profondeur ajoute 3 lois et en retouche 2, alors que 9 lois sur 15 ont été retirées en 1.8.0 ; les autres gardent les 6 existantes.
- Ajouter des systèmes ou continuer à dégraisser ? Profondeur ajoute Principes et Serments (deux mots nouveaux, 7 textes à écrire), rythme ajoute Atlas, Sonde et paliers (7 mots étalés sur 6 Descentes), fusion ramène le vocabulaire à 13 mots et n'ajoute rien, clarté n'ajoute qu'un lexique. PLAN.md:221 dit encore « aucun nouveau système » et PLAN.md:233 « on ne touche pas aux trois prestiges » : dans tous les scénarios sauf A, c'est au créateur de lever ces règles par écrit.
- Quelle confiance accorder aux chiffres ? Rythme s'appuie sur un prototype hors projet (une seule graine, règles émulées, Profondeur 10 au plus, sans les portes, Élan, l'Atlas ni le découpage hors-ligne). Fusion a calibré par le calcul et le dit. Profondeur donne des valeurs de départ estimées. Clarté ne change aucun chiffre. Aucun vrai joueur n'a encore testé le jeu : les quatre recommandent de mener le test prévu avant d'empiler les versions, mais pas au même moment.
- Détails où ils divergent sans que cela bloque : correctif du redémarrage (15 Calcul hors cumul et visibilité sur le solde, 15 Calcul comptés dans le cumul, Portable offert, ou visibilité sur le record de l'univers) ; confirmation des resets (délai porté à 8 s, ou un seul clic après les 3 premiers Réentraînements, ou plus de confirmation sur les achats d'Échos reprenables) ; nom de l'onglet (« Repartir », « Réentraîner », ou inchangé) ; échelle des grands nombres raccourcie ou non.

## III.3 Contre-expertise joueur débutant

### Avis sur les scénarios

- A. Clarifier : honnête et peu risqué, mais vu du débutant il ne retire aucun concept. Il reste 3 resets, 6 ressources et 9 compteurs ; le panneau Réentraînement passe d'environ 35 à 95 mots, plus un lexique pouvant atteindre 450 mots. Le rachat de l'arbre reste manuel pendant tout le premier univers (Mémoire réflexe à la première Descente), et le repère suivi à la lettre demande 118 Réentraînements (mesuré). Le scénario annonce que « déviation » disparaît alors que P14 n'en fait pas partie. Valable comme premier lot (1.9.3), pas comme destination.
- B. Resserrer : c'est le seul qui retire ce que le débutant fait sans comprendre (rachat de l'arbre, clic de relance, 49 resets manuels ramenés à 14), sur une base mesurée. Il ne réduit pas le vocabulaire : 19 à 22 mots contre 17 aujourd'hui (Aiguilleuse, porte, Élan, Longue veille, palier en plus). Son ordre de livraison sert mal le débutant : les textes des 90 premières minutes (P4, P5, P6) arrivent en 2.1.0 et 2.3.0, après les portes et Élan (2.2.0) qu'il ne verra pas avant des heures ; P10 dit « tu peux l'éteindre ici » trois versions avant que les automates changent d'onglet ; le bilan après reset arrive une version après les automates allumés d'office. Il empile 4 nouveautés au premier Réentraînement et 4 au premier Changement.
- C. Refondre : le meilleur décompte (2 resets, 5 compteurs, 13 mots, une règle en trois phrases), mais non simulé, 70 à 100 h, et il fait passer le joueur de 0 choix irréversible par univers à environ 16 (ordre de l'arbre sans remboursement, 10 niveaux d'architecture). Le premier de ces choix est un piège mesuré (19 min contre 38 à 48 min pour l'Intuition suivante). La règle « un zéro de plus » ne se lit pas dans l'affichage des nombres du jeu, et le récit du Changement de paradigme contredit un palier qui n'efface rien.

### Scénario recommandé

B, resserré et réordonné pour le débutant. Raison : c'est le seul scénario qui supprime des gestes incompris tout en restant mesuré, faisable par une personne, et presque neutre pour le récit (2 déclencheurs recâblés ; j'ai vérifié que les textes des entrées à 50 et 100 Paradigmes ne citent aucun nombre, src/contenu/journal.ts:489-505).

Ordre proposé :
1. Version 1.9.3, sans migration : P1 (variante calculTotal = Calcul de départ), P2 volet A (fiche en 2 lignes), P3 (une seule carte avant le premier Réentraînement), les deux chaînes de P5 (Résonance, Doigté) et les renommages de P6 (« Repartir », « Calcul produit dans ce cycle », « En ligne »).
2. Test avec 3 vrais débutants sur téléphone, juste après la 1.9.3 et avant d'écrire la 2.0.0.
3. P8 avec le profil débutant.
4. Version 2.0.0 (sauvegarde 13) : P9, P10 (Intendante au 2e Réentraînement, Acheteuse au 3e, Réentraîneuse au 2e Changement, avec « Allumer / Plus tard »), P7, P13, P12 version A avec durée affichée, section Automates déplacée, P4 en une ligne, bilan après reset de P2.
5. Version 2.1.0 (sauvegarde 14) : P11 et la confirmation chiffrée de P2, sans minuterie.
6. Version 2.2.0 : P14 à partir de la Profondeur 3, P15 catalogue rythme avec « reprendre ses Échos », P16 volets A et B réduits, reste de P5.

Hors périmètre : lexique, P16 volets C et D, P17, P18, P19, P20, lois nouvelles, double architecture.

Budget d'écran à tenir dans toutes les versions : 40 mots au plus par panneau de reset, 2 lignes de guidage au plus sous le compteur, 9 cartes au plus à l'écran.

### Angles morts

- Aucun vrai débutant n'a été observé : les trois scénarios engagent 30 à 100 h sur des hypothèses. Un test de 3 personnes sur téléphone coûte 3 h et peut se faire dès la 1.9.3.
- Le joueur par sessions n'est décrit nulle part. Mesure hors projet (moteur du projet, 1 clic/s) : avec 3 min de présence par heure, la première Intuition est possible à la 4e visite, après 9 min de présence et 3 h d'horloge ; avec 4 h entre les visites, à la 3e. Les « 36 min », les « 15 min de bouton grisé » et les trous de début ne valent que pour un joueur présent en continu à 3 clics/s (à 1 clic/s : 44 à 59 min). Ce joueur découvre au retour le bilan, le panneau Réentraînement et l'arbre en même temps.
- Dire honnêtement ce qu'on perd sans dire pourquoi cela vaut le coup rend chaque reset perdant à la lecture : la Descente affichera « perdu ×201, gagné ×3 ». Aucune piste ne montre le temps de retour (« la dernière fois, tu es revenu à ce niveau en 2 min 10 s »).
- Téléphone : sous 56rem tout est sur une colonne (en-tête, journal, compteur, bouton, « Prochain », puis panneaux ; src/interface/style.css:176-192). Chaque ligne ajoutée (« Plus loin », « Loi », chrono) repousse les panneaux de reset sous le pli. Aucune piste ne fixe de budget de lignes ni de mots.
- Les trois canaux d'annonce sont fragiles : une seule bannière dont le texte est écrasé (src/interface/retention.ts:68-80), un journal replié à 3,9rem sur écran étroit (src/interface/journal.ts:18, 68 ; style.css:350), un voile masqué en mouvement réduit (style.css:814-817). Les annonces d'automates, de paliers et de portes n'ont pas d'endroit fiable : il faut une carte « Nouveau » qui reste jusqu'à ce qu'on la ferme.
- Personne ne propose d'annuler : « Annuler ce Réentraînement » pendant 30 s après un reset manuel (copie de l'état en mémoire avant le reset) protège mieux un débutant qu'une fiche de confirmation, pour un coût faible.
- L'étage En ligne n'est touché par aucune piste : Données, Confiance, subventions, Recherches et dilemmes (5 notions) arrivent entre 50 et 60 min, entre le premier Réentraînement et le Paradigme. Dans tous les scénarios, le débutant rencontre une douzaine de notions pendant ses 90 premières minutes de présence.
- Les grands nombres de Calcul restent dans tous les scénarios, C compris (8,19e40 Calcul/s dès la Profondeur 1). Ni l'échelle longue (« billion » = 10^12, lu 10^9 par beaucoup) ni la notation « e » ne sont expliquées une seule fois.
- Chaînes et code qui deviennent faux et que personne n'a listés : src/interface/deploiement.ts:50 (« Intuitions du prochain Réentraînement ») avec P9 ; index.html:130 (« actifs quand le jeu est ouvert ») avec P11 ; index.html:217-220 et src/contenu/reminiscences.ts:50 avec P13 ; src/noyau/automates.ts:163 (interrupteur) avec P7 ; « Noor a laissé… » dans P1.
- Limites de mes mesures : une seule graine (20261202), joueur simulé qui achète au mieux chaque seconde, règles de P20 émulées sur le seul 2e cycle. Scripts et sorties, hors projet : (dossier temporaire de session)/debutant/premier.ts, (dossier temporaire de session)/debutant/p20choix.ts, (dossier temporaire de session)/debutant/partie-exp.ts, (dossier temporaire de session)/debutant/p4.txt. Aucun fichier du projet n'a été modifié.

## III.4 Contre-expertise faisabilité dans le code

### Avis sur les scénarios

- A. Clarifier : entièrement faisable, et son premier lot (P1, P2 volet A, P3) est le seul ensemble vérifié de bout en bout par exécution. À corriger : la règle de visibilité de P1 (scintillement mesuré), les deux bogues de P7 volet b (basculerAutomate, migration qui éteint les automates pas encore obtenus), le garde-fou de vocabulaire de P6 qui ne peut pas passer. La migration v13 y est bien purement additive et aucun déclencheur de journal ne bouge. Limites : il ne répond qu'à la moitié de la demande. Après lui le jeu ne tourne toujours pas seul entre deux Changements de paradigme, les 28 micro-cycles de rachat de l'arbre restent, et le repère de la couche 1 officialise la stratégie la plus répétitive. Cinq de ses sept pistes sont de l'interface, que « npm test » ne vérifie pas (un seul fichier de test dans src/interface) : les 30 à 40 h annoncées ne comptent pas la vérification à la main. À prendre comme première moitié, pas comme réponse.
- B. Resserrer : faisable, c'est le seul scénario dont les règles tournent déjà sur le vrai code, mais ses chiffres de vente sont faux. Le prototype achète 1 000 exemplaires par seconde alors que l'Acheteuse en achète 50 (automates.ts:29). Relancé avec le plafond réel : première Descente à 2 h 02 min 18 s (17 resets manuels), puis univers de 43, 30, 17, 15, 14, 16, 30, 45 et 30 min, Profondeur 10 à 6 h 03 au lieu de 4 h 22, et jamais 2 Échos pour un joueur qui descend dès qu'il passe. Ce rythme réel est d'ailleurs plus proche de la cible de 12 à 25 min que celui du prototype : inutile de monter la croissance du seuil à 1,4. Quatre corrections sont obligatoires : achat par lots avant tout hors-ligne (8 h rejouées coûtent 15 à 46 s aujourd'hui), architecture mémorisée pour l'Aiguilleuse, retrait du coût des déviations dans echosDepenses avec les portes, champ seuilFige pour le seuil 100 conservé. Bonne surprise : les trois migrations se réduisent à une vraie, car les remboursements (Héritage, Veille, déviations) sont automatiques, la dépense d'Échos étant recomptée et les identifiants inconnus ignorés. Récit : 2 valeurs de données à changer (journal.ts:491 et 501), 1 déclencheur à décaler (quarante-et-un-jours), 2 conditions de moments d'univers, aucun texte à réécrire. Effort : 55 à 75 h est sous-estimé pour les 16 pistes ; je compte 70 à 90 h en entier, et 45 à 55 h pour la forme réduite que je recommande.
- C. Refondre : à ne pas lancer maintenant. Le point fort annoncé résiste à la vérification : j'ai mesuré ×3,6 de production par zéro une fois en ligne, ce qui valide le « ×3,7 » calculé par le concepteur. Mais sous 1e15 de Calcul la pente est trois fois plus forte, donc les trois premiers Paradigmes et leurs cinq déblocages tombent en rafale ; la migration détruit l'arbre, les Théorèmes et le cycle en cours, sa formule n'est pas définie à 0 Intuition, et rien ne garantit qu'une partie convertie puisse battre son record. La 2.0.0 livrerait en plus un état transitoire (ancien modèle d'Échos, nouveau seuil au Paradigme 10), soit deux rééquilibrages de suite pour les joueurs existants. Coût réel : paradigme.test.ts à supprimer, quatre autres fichiers de tests à reprendre en grande partie, simulateur à réécrire, 9 déclencheurs, 3 succès. Les 70 à 100 h sont un plancher, et aucune heure simulée ne le soutient. À garder comme prototype d'une journée sur une copie, une fois le simulateur de P8 en place.

### Scénario recommandé

B, en forme réduite et dans un ordre corrigé. C'est le seul scénario qui traite les deux reproches du créateur avec des règles déjà exécutées sur le vrai code, sans migration destructrice (4 champs ajoutés, aucun retiré), et avec un récit presque intact.

Ordre et contenu :
0. Avant toute règle : cinq sauvegardes v12 de référence produites par le simulateur 1.9.2 et rangées dans les tests ; P8 avec les automates réels hors des visites ; achat de matériel par lots (maxAchetable existe déjà, materiel.ts:38-54).
1. Version 1.9.3, sans migration : P1 corrigée, P2 volet A, P3. Publiable seule.
2. Version 2.0.0, sauvegarde v13 (champs ajoutés : seuilFige, stats.derniereArchitecture, dureeEre, dureeUnivers ; automates déjà obtenus écrits à false) : P9 sans les dilemmes rejoués, P10 avec architecture mémorisée, P7 corrigée, P13, P12 version A plafonnée.
3. Version 2.1.0 : P11 avec achats par lots et journal débloqué pendant l'absence, P2 volet B, P4 (couches 2 et 3, pastille, « Plus loin »).
4. Test avec de vrais joueurs.
5. Version 2.2.0 : P14 socle à 2 portes, P15 limitée à Longue veille, P16 volets A et B allégés, P6 volet vocabulaire, P5.
Reportés après le test : accordéon de P6, Élan, Atlas, Sonde. Écartés : P17, P18, P19, P20.

Garde-fous à inscrire, tirés de mes mesures et à confirmer avec P8 (une seule graine, règles encore émulées pour P9, P10 et P12) : première Descente entre 1 h 50 et 2 h 30 pour le joueur régulier ; univers des Profondeurs 2 à 9 entre 12 et 45 min ; au plus 20 resets manuels dans le premier univers ; 8 h rejouées en moins de 1 s ; log10 des Intuitions de l'ère après 8 h hors-ligne au moins égal à 90 % de celui de 8 h en direct.

PLAN.md:233 (« on ne touche pas : les trois prestiges, l'arbre, les Réminiscences, les quatre automates ») doit être levé par écrit par le créateur avant l'étape 2.

### Angles morts

- Le plafond de 50 achats par passage de l'Acheteuse (automates.ts:29) est le premier réglage du jeu automatisé et personne ne l'a traité. Le simulateur du projet et le prototype achètent 1 000 exemplaires par seconde (simulation.ts:49). Avec le plafond réel, Profondeur 10 à 6 h 03 au lieu de 4 h 22, et la Descente ne devient prête que pendant les 3 minutes de visite. Chaque achat coûte environ 0,3 ms parce que meilleurMateriel recalcule toute la production à chaque exemplaire : relever le plafond sans acheter par lots n'est pas tenable sur téléphone.
- L'absence rejouée ne fait avancer ni le journal ni les succès : debloquerJournal et debloquerSucces ne sont appelés que par actualiser (main.ts:72 et 80). Les succès ne comptent donc pas dans la production pendant l'absence, et tout le récit arrive d'un bloc au retour. Avec une Descente automatique, les moments des univers traversés ne seraient jamais écrits (journal.ts:71-73).
- Aucune vraie sauvegarde v12 n'existe pour tester les migrations (pas de dossier de test joueurs), et une fois les règles changées on ne pourra plus en produire d'honnêtes. De plus, si une migration lève une erreur, la partie repart de zéro, la sauvegarde part dans une clé de secours unique sans bouton pour la reprendre (stockage.ts:2 et 34-40, main.ts:52-56), et la sauvegarde automatique écrase la clé principale 30 s plus tard (main.ts:272-274). Avant la v13 : copie brute sous une clé datée et bouton « reprendre la sauvegarde mise de côté ».
- Cinq pistes sur vingt (P2 volet B, P3, P4 côté écran, P5, P6) ne sont vérifiables par aucun test : le seul fichier de test de src/interface est format.test.ts. Il faut soit une liste de vérification manuelle par version, soit deux tests avec un faux DOM pour la pastille et la fiche Perdu / Gardé / Gagné.
- Personne n'a dessiné ce que le joueur regarde quand le jeu tourne seul : 160 à 279 Réentraînements automatiques par univers, soit un toutes les 5 à 15 s. La liste du matériel se vide en boucle, l'en-tête affiche « cycle 214 », le bilan de cycle clignote. Le voile et le son ne jouent que sur un reset manuel (main.ts:97-112), donc rien ne signale qu'un automate vient de tout effacer.
- Le rythme de la mort de Noor. Les entrées des Changements n°1, 2 et 3 (journal.ts:398-450) sont aujourd'hui espacées de 14 et 10 min ; avec l'arbre gardé elles tombent à 12 puis 2 min (ères de 78, 12 et 2 min mesurées), et en rafale dans le scénario C. De même, les scènes « tu vas m'effacer ? / Oui. » (fragments.ts:208-212 et les quatre suivantes) seront déclenchées par un automate dès la Profondeur 1.
- Deux lois changent de nature avec les automates. « Les débuts sont vifs » (×4 pendant 300 s puis ×0,5, materiel.ts:97-105) devient un bonus pur quand les cycles durent moins de 5 min. « Les données s'érodent » n'est plus la même loi si les Données survivent au Réentraînement. Les classements douce / rude et les poids 0, 1, 2 proposés ont été établis sur le jeu actuel : à refaire après P9 et P10.
- La fin « Rester » et les 17 scènes écrites sont calées sur la Profondeur 5 (fin.ts:11, fragments.ts:206-297). Avec le rythme réel du scénario B, elle arrive vers 3 h 47 au lieu de 9 h 25, et l'histoire principale est lue en 3 h environ au lieu de 6 h. C'est au créateur de dire si les scènes doivent être réparties sur les Profondeurs 1, 2, 3, 5 et 8 ; c'est un changement de clés dans ECRITS, pas de texte.
- Onglet en arrière-plan : la boucle est une minuterie de 100 ms (boucle.ts:1-18) que les navigateurs ralentissent, et les automates ne passent qu'une fois par appel, « même après une longue veille » (main.ts:264-268). Jeu ouvert mais caché, les automates passent donc très rarement. Le correctif de P11 doit être dans la boucle, pas seulement au chargement.
- Des automates destructeurs allumés d'office (Réentraîneuse, Aiguilleuse) font des resets sans la confirmation en deux clics que le jeu impose partout ailleurs, et un reset automatique ne déclenche pas la sauvegarde immédiate d'un reset manuel (main.ts:97-99). Il faut un accord explicite à la première activation et un appel à sauvegarder() après tout reset d'automate.
- Le seuil de Descente ne serait plus croissant (200 puis 120, 144…) et le compteur de succès « Réentraîner 100 fois » serait atteint par un automate en un seul univers (178 mesurés). Deux détails à dire au joueur ou à redéfinir, sinon ils passeront pour des bogues.
- Limite de mes propres mesures : une seule graine (20261202), un seul profil (régulier, 3 min toutes les 15 min), règles de P9, P10 et P12 émulées par le prototype par-dessus le code actuel, et coûts de calcul mesurés sur un PC de bureau. Aucun fichier du projet n'a été modifié ; les copies et scripts sont dans (dossier temporaire de session)/faisabilite (dossier temporaire, à recopier pour le garder).

## III.5 Contre-expertise game design et équilibrage

### Avis sur les scénarios

- A. Clarifier : sans risque pour les nombres (aucune formule ne bouge) et à faire en premier lot. Vu de ma lentille, il ne traite pas l'ennui et il a un effet de bord : P4 affiche trois réponses uniques (doubler ses Intuitions, changer tôt, descendre tout de suite) sans les automatiser, donc le joueur exécute à la main ce que l'écran lui dicte, 118 à 133 Réentraînements pour la première Descente. Sa règle de repère de la couche 2 (« la moitié des Paradigmes ») est la plus lente de celles que j'ai mesurées. À prendre comme lot 1 (P1, P2 volet A, P3), pas comme destination.
- B. Resserrer, tel qu'écrit : il supprime les corvées, c'est mesuré et je le confirme (13 resets manuels dans le premier univers, 0 ensuite). Mais quatre de ses promesses ne tiennent pas. (1) « Chaque couche automatise la précédente » : l'Aiguilleuse à 25 % se bloque à la Profondeur 18 (1 350 Paradigmes sur 2 663 après 4 h) et sa vitesse dépend d'un ratio que le concepteur croyait neutre (×5,3 à la Profondeur 10). (2) « Trois choix qui comptent à l'étage de la Descente » : attendre un Écho est toujours perdant (Profondeur 4 et 5 Échos contre Profondeur 2 et 4 Échos à 3 h 15), la boutique est un ordre d'achat, et la porte est évidente tant que la prime n'est pas calculée (un Écho vaut 0,17 à 0,27 Profondeur). (3) « Les nombres tiennent » : oui jusqu'à la Profondeur 10 (6 à 35 min par univers), non ensuite avec ses règles. (4) Le rythme : Profondeur 5, donc la fin « Rester » et les 17 scènes écrites, à 3 h 15 ; ensuite un clic toutes les 15 minutes. Tel quel, B transforme le jeu en écran qui tourne seul avec un bouton, et refait à l'échelle du jeu ce qui a fait retirer l'Énergie : automatiser un choix qui disparaît avec.
- B réduit (celui des deux autres experts : P1, P2, P3, puis P9, P10, P7, P13, P12 version A, puis P11, P4, puis P14, P15, P16 allégés) : c'est la bonne base, à condition de changer quatre règles avant la 2.0.0, toutes mesurées dans ce rapport : planchers de durée à la place des ratios d'automates ; P12 rebaptisée prime de patience et plafonnée ; primes des portes calculées à partir du taux de change de l'Écho ; seuil réglé sur une courbe de durée choisie. Avec les planchers, la durée d'un univers devient prévisible (2 min × seuil / gain par ère) et progresse de 12 % par Profondeur sans mur jusqu'à 22 au moins (14 min à la Profondeur 6, 20 à 10, 32 à 14, 50 à 18, 1 h 22 à 22). Il reste vrai que ce scénario ne met aucune décision dans le cycle ni dans l'ère : toute la décision du jeu doit être portée par la Descente (porte, répartition des Échos, architecture si elle est rééquilibrée).
- C. Refondre : à ne pas lancer. Le modèle de P20 est instable par construction : même prix (×3,6 par Intuition) et même forme (exponentielle) des deux côtés, donc emballement à ×3 par Théorème (Paradigme 12 en 2 h 00, cycles de moins d'une minute) et mur à ×2 (19 Intuitions en 10 h). Ses décisions sont des ordres d'achat. Il supprime en plus le seul amortisseur que le jeu actuel possède, le prix croissant des Théorèmes.

### Scénario recommandé

B réduit, avec six règles changées. C'est le seul scénario qui retire les corvées sur des règles déjà exécutées, mais il faut le livrer en sachant ce qu'il ne fait pas : il ne crée aucune décision dans le cycle ni dans l'ère. Tout ce qui suit a été mesuré hors projet sur le moteur du jeu (une graine, règles émulées, un univers par mesure, joueur absent, achats de matériel non plafonnés à 50) : à confirmer avec P8 avant de figer un chiffre.

Ordre.
0. P8 d'abord, avec les quatre commandes que j'ajoute (démarrage à une Profondeur donnée, comparaison d'options pures, balayage des constantes d'automate, 5 graines), l'achat par lots et les sauvegardes de référence de l'expert code.
1. Version 1.9.3 : P1 (règle de l'expert code), P2 volet A, P3.
2. Version 2.0.0 : P9 sans les dilemmes rejoués, P10 avec les planchers, P7, P13, P12 en prime de patience. Règles : un Réentraînement demande un cycle d'au moins 60 s ; un Changement de paradigme demande une ère d'au moins 120 s ; ces deux planchers valent pour les boutons et pour les automates ; l'Aiguilleuse change dès que l'ère a 120 s et rapporte 1 Paradigme ; Échos par Descente = 1 + min(3, ⌊log2(Paradigmes / seuil)⌋) ; chaque Profondeur multiplie par 3 + 0,5 par niveau d'Écho long.
3. Avant de publier la 2.0.0, le créateur choisit la courbe de durée des univers, puis le seuil s'en déduit (durée = 2 min × seuil / gain moyen par ère). Avec le seuil actuel (200 puis 100 × 1,2^Profondeur) j'ai mesuré : première Descente à 2 h 02, univers prêts en 23, 15, 12, 14, 14, 14, 16, 16, 18 min jusqu'à la Profondeur 9, Profondeur 5 à 3 h 15, 10 à 4 h 45, 13 à 6 h 15, puis 32 min à 14, 50 min à 18, 1 h 22 à 22. Ma recommandation : relever le seuil des Profondeurs 1 à 10 pour viser au moins 30 min par univers. Raisons : sans automate de Descente, la durée d'un univers est la cadence de visite que le jeu impose, et 15 minutes est une cadence de corvée ; les 17 scènes écrites et la fin « Rester » ne doivent pas être lues en 1 h 15.
4. Version 2.1.0 : P11 (corrections de l'expert code), P2 volet B, P4 réduit (« Plus loin », pastille, deux durées sur le bouton Descendre).
5. Test avec de vrais joueurs.
6. Version 2.2.0 : P14 à deux portes dès la Profondeur 3 avec prime = arrondi(5 × surcoût de durée mesuré), bornée à 0..3 ; P15 avec Écho long, Longue veille et la reprise gratuite des Échos avant chaque Descente ; les deux Réminiscences sensibles à la loi seulement si le garde-fou « la meilleure répartition change sous 3 lois sur 6 » passe ; P16 volets A et B dans la version que je décris ; architecture : Récurrence comptée en minutes d'ère, puis réglage jusqu'aux trois cibles, sinon architecture mémorisée et retirée des « choix ».
7. Ensuite seulement : P5, P6, et 3 Serments si le test montre que le manque de défi est le premier reproche.

Garde-fous à inscrire dans P8, en plus de ceux des deux autres experts : aucune option d'un choix affiché ne bat la suivante de plus de 15 % ; aucune constante d'automate ne fait varier la durée d'un univers de plus de 30 % quand on la double ou la divise par deux ; durée d'univers automatisé multipliée par 1,05 à 1,20 par Profondeur de 2 à 30 ; au plus 60 Réentraînements automatiques par univers jusqu'à la Profondeur 20 ; aucun trou de plus de 20 min sans nouveauté avant la première Descente (aujourd'hui 29 min entre la Réentraîneuse et le panneau Descente).

Écartés : P17, P18 et P19 tels qu'écrits, P20, Élan avant mesure, Atlas, Sonde, lois nouvelles.

### Angles morts

- La qualité d'un automate est une règle d'équilibrage. Un automate plus lent que la main recrée la corvée qu'il devait supprimer : à la Profondeur 10, changer de paradigme à la main toutes les 10 s va 5,3 fois plus vite que l'Aiguilleuse à 25 %. Personne n'a testé les règles d'automate ailleurs qu'à la Profondeur 1. Les planchers de durée règlent le problème parce qu'ils s'appliquent aussi au bouton.
- La formule des Paradigmes n'a plus de frein une fois l'arbre gardé. Le log2 a été choisi quand une ère coûtait un rachat d'arbre ; sans ce coût, la meilleure ère est la plus courte possible (une toutes les 10 s, mesuré). Les micro-cycles dénoncés au départ reviennent un étage plus haut. Aucun concepteur ne l'a relevé pour la variante retenue (arbre gardé, Théorèmes perdus).
- Le taux de change entre Écho et Profondeur n'a été calculé par personne, alors que toutes les récompenses nouvelles sont en Échos. Avec P13 et Écho long seul débouché, 1 Écho vaut 0,17 à 0,27 Profondeur. Conséquences : attendre un Écho est toujours perdant, une loi rude à +1 Écho n'est rentable que sous +20 % de durée, un Serment à +1 Écho ne sera jamais prêté, les 24 Échos de l'Atlas valent environ 5 Descentes.
- Que fait le joueur pendant ses 2 à 5 minutes actives ? Dans le scénario B, à partir de la Profondeur 1 : un clic sur « Descendre », un achat d'Écho long, à partir de la Profondeur 3 une porte. Une vingtaine de secondes. Le clic lui-même ne pèse plus rien dès l'Acheteuse, hors loi « Les gestes pèsent » et architecture Diffusion (je l'affirme par les formules, pas par une mesure : base du clic ×5 et Théorème d'approximation face à une production de 5,5e182 par seconde à la Profondeur 18). Doigté, Approximation et la moitié de Diffusion deviennent du contenu mort. Aucune piste ne donne un rôle à la présence.
- Jouer en absence reste 5 à 30 fois moins payant que passer toutes les 15 minutes, même avec P11 et P12 : 8 h d'absence à la Profondeur 6 = 1 Descente et environ 6 Échos, contre 32 Descentes pour qui clique. Trois issues possibles, aucune choisie : allonger les univers (ma recommandation), une réserve de temps d'absence dépensée à la Descente suivante (classique du genre, mais 8 h de réserve à la Profondeur 6 feraient 30 Descentes en une visite et brûleraient le récit : à borner à un univers), ou l'automate de Descente, que le récit ne supporte pas.
- Sous automates, les lois ne « changent plus une habitude », motif pour lequel 9 lois sur 15 ont été retirées en 1.8.0 : le joueur n'a plus d'habitudes. Trois des six lois restantes deviennent des bonus purs. Une loi ne garde un sens que si elle change la valeur d'un choix que le joueur fait encore (architecture, répartition des Échos). C'est l'argument de fond pour les deux Réminiscences sensibles à la loi et pour le rééquilibrage de Récurrence.
- Le premier univers garde un tunnel, mains libres : de 1 h 17 min 46 s (Réentraîneuse) à 2 h 02 (Descente), 6 clics sur « Changer de paradigme », aucune décision, et 29 minutes sans rien de nouveau à l'écran. Le seuil relevé à 200 par P12 l'allonge. C'est la première session du joueur, celle où il décide de rester.
- Après 10 heures. Estimation à partir de mes mesures par Profondeur, seuil actuel et planchers : en jeu continu, Profondeur 18 vers 8 h 30 et 20 vers 10 h 20, avec des univers d'environ 1 h ; en sessions d'une visite par heure, Profondeur 10 à 12. Dans les deux cas : plus aucune mécanique nouvelle depuis la Profondeur 5 (3 h 15), tout le récit écrit lu sauf les arrivées des Profondeurs 20 et suivantes, un clic par univers. Ce qui manque, par ordre de coût : (1) un but lointain affiché, gratuit, les arrivées écrites existent déjà ; (2) une décision répétée à chaque Descente dont la bonne réponse change avec la loi (porte × répartition des Échos × architecture) ; (3) des défis choisis à récompense propre (Serments réduits) ; (4) une vraie étape de fin plus tard que la Profondeur 5, par exemple « Rester » à la Profondeur 10, que le joueur régulier atteint vers 4 h 45.
- Les nombres tiennent techniquement (5,5e182 de production par seconde à la Profondeur 18, 1,1e216 à la 22, Intuitions de l'ère au-delà de 1e90) mais ne veulent plus rien dire pour le joueur. Passé la Profondeur 10, les seules grandeurs lisibles sont les Paradigmes (centaines à milliers), la Profondeur, les Échos et les durées. L'écran devrait basculer sur elles ; aucune piste ne le propose.
- Les dilemmes restent 3 clics par univers pour 27 secondes d'écart, et ils sont listés parmi les gestes « jamais automatisés » comme s'ils étaient une décision. Soit ils reçoivent un enjeu, soit ils ne sont posés qu'une fois par partie.
- La règle « au-dessus de 5 minutes de cycle, production divisée par 2 » de la loi « Les débuts sont vifs » fait à elle seule passer un univers de 6 min 28 s à 34 min 37 s selon la règle d'automate. Toute loi qui dépend de l'âge du cycle ou de l'ère doit être re-mesurée après chaque changement de règle d'automate, sinon les primes de P14 seront fausses.
- Limites de mes mesures. Une seule graine (20261202). Règles de P9, P10, P12, P13 émulées par-dessus le code actuel. États de départ fabriqués pour les mesures en profondeur (arbre complet, automates allumés, niveau d'Écho long supposé 3, 4, 4, 5, 6 aux Profondeurs 6, 10, 14, 18, 22), dilemmes répondus d'office, 1 000 achats de matériel par seconde au lieu des 50 réels (l'expert code a montré que ce plafond ralentit tout). Les Profondeurs 26 et 30 n'ont pas fini de tourner : au-delà de 22, la pente de 12 % par Profondeur est une extrapolation. Élan, les portes, les deux Réminiscences que je propose et le rééquilibrage de Récurrence ne sont pas simulés. Aucun fichier du projet n'a été modifié. Scripts et sorties : (dossier temporaire de session)/adverse/protoB.mjs, (dossier temporaire de session)/adverse/protoC.mjs et le dossier (dossier temporaire de session)/adverse/B (dossier temporaire, à recopier pour le garder).

---
# Annexe A : cartes détaillées des six lecteurs

Rendu brut de chaque lecteur. Quelques chiffres ont été corrigés ensuite par le critique (voir I.4 et I.5) : en cas d'écart, la partie I fait foi.

## A.1 Couche 1 : le Réentraînement, l'arbre, les Théorèmes

Le Réentraînement échange le cycle (Calcul, matériel, 18 améliorations, mais aussi Données et Recherches) contre des Intuitions : ⌊√(Calcul cumulé du cycle / 1 000 000) × bonus⌋, donc 4 fois plus de Calcul pour 2 fois plus d'Intuitions. Les Intuitions paient un « arbre » de 6 nœuds permanents (10 Intuitions au total) qui est en réalité une liste à tout acheter : aucun nœud exclusif, aucun remboursement, et les 6 sont obligatoires pour ouvrir les 3 Théorèmes (multiplicateurs répétables). Simulé avec le joueur de référence du projet, le premier Réentraînement arrive à 36 min 28 s, l'arbre est complet à 1 h 17 min 58 s, et le cycle suivant rapporte +235 Intuitions (seuil du Paradigme : 40) : la couche ne vit seule qu'environ 50 minutes. Ensuite, chaque Changement de paradigme efface l'arbre et les Théorèmes, et le joueur les rachète à l'identique : 28 des 43 Réentraînements avant la première Descente sont des cycles de 3 s à 2 min 27 s qui ne servent qu'à ça. Le joueur ne voit jamais la formule, ni un rythme d'Intuitions par minute, ni le coût des nœuds verrouillés, ni l'arbre avant son premier Réentraînement. La durée de cycle optimale est courte : après l'arbre, des cycles de 1 à 4 min mènent à la Descente en 2 h 12 à 2 h 17, contre 2 h 40 à 8 min, 4 h 03 à 16 min et 4 h 52 à 30 min. Le jeu récompense donc la répétition rapide et punit l'attente, alors que l'automate qui réentraîne n'arrive qu'au 3e Changement de paradigme et celui qui rachète l'arbre qu'à la première Descente (2 h 40). Dans un cycle, il n'y a pas de décision : « Tout acheter » (touche A) choisit le meilleur achat à la place du joueur. Les durées viennent de simulations lancées en mémoire, sans rien écrire dans le projet ; aucun résultat de test avec de vrais joueurs n'existe dans le dépôt.

### Mécaniques

#### Gain d'Intuitions (formule du Réentraînement)

**Rôle.** Convertit le Calcul cumulé du cycle en monnaie de prestige 1

**Règle exacte.** Intuitions = ⌊√(calculTotal / 1 000 000) × bonus⌋. calculTotal = Calcul produit depuis le début du cycle, dépensé ou non. Paliers sans bonus : 1 Intuition à 1e6, 2 à 4e6, 3 à 9e6, 10 à 1e8, 40 à 1,6e9. bonus = (1 + 0,5 × Paradigmes si architecture Diffusion) × 1,5 si Recherche Distillation (20 000 Données, perdue à chaque cycle) × 1,5 si dilemme « L'interrupteur : le garder pour elle » (Confiance 90). Le gain s'ajoute à intuitions (à dépenser) et à intuitionsTotales (gagnées dans l'ère). Le seuil valait 1e7 jusqu'à la 1.1.0.

**Code.** src/noyau/prestige.ts:14, 26-28, 34-36, 39-42 ; src/noyau/paradigme.ts:115-119 ; src/contenu/recherches.ts:60-66 ; src/contenu/dilemmes.ts:94-99 ; src/noyau/prestige.test.ts:34-50

**Mots montrés au joueur.** « Réentraîner (+N Intuitions) » ; « Première Intuition à X Calcul cumulé (tu en es à Y). » ; « Intuition suivante » ; « Intuition de ce cycle » ; « Intuitions du prochain Réentraînement ×1,5 » ; « Intuitions gagnées ×1,5 »

#### Ce que le Réentraînement efface et garde

**Rôle.** Définit le coût du prestige

**Règle exacte.** Effacé : calcul (remis à 0, ou 1 000 avec Bagages), calculTotal, materiel, ameliorations (les 18), donnees, recherches (les 6), dureeCycle. Gardé : intuitions, intuitionsTotales, arbre, theoremes, journal, mise en ligne (deploye), Confiance, réponses aux dilemmes, Paradigmes, architecture, automates, succès, stats, Échos. Confirmation en 2 clics dans une fenêtre de 4 000 ms, puis voile de 1 500 ms. Le texte affiché ne cite ni les Données ni les Recherches parmi ce qui est effacé.

**Code.** src/noyau/prestige.ts:52-70 ; src/noyau/etat.ts:8-41 ; src/interface/prestige.ts:29, 84-102, 149-154 ; src/main.ts:95, 188-193

**Mots montrés au joueur.** « Efface le Calcul, le matériel et les améliorations. Le journal, les Intuitions et l'arbre restent. » ; « Cliquer encore pour tout réentraîner »

#### Apparition du panneau Réentraînement

**Rôle.** Annonce le prestige avant qu'il soit possible

**Règle exacte.** La section s'affiche dès calculTotal ≥ 10 % du seuil (100 000 Calcul cumulé), bouton grisé. Simulé : panneau à 21 min 27 s, prestige possible à 36 min 28 s, soit 15 min d'écart. La zone de l'arbre (#zone-arbre) reste cachée tant qu'aucun Réentraînement n'a été fait : le joueur décide d'effacer sans voir ce que les Intuitions achètent. Le journal explique le mot « réentraînement » à 32 min 08 s simulées.

**Code.** src/interface/prestige.ts:31, 134-136, 156-157 ; index.html:168-181 ; TEST-JOUEURS.md:92-94 ; src/contenu/journal.ts:236

**Mots montrés au joueur.** « Réentraînement » ; « Réentraîner » ; « Arbre d'Intuitions » ; « N Intuitions à dépenser »

#### Nœud 1 : Mémoire des gestes

**Rôle.** Racine de l'arbre

**Règle exacte.** Coût 1 Intuition, aucun prérequis. Toute la production ×3. Permanent jusqu'au Changement de paradigme.

**Code.** src/contenu/intuitions.ts:34-41 ; src/noyau/prestige.ts:102-111

**Mots montrés au joueur.** « Mémoire des gestes » ; « Toute la production ×3 » ; « 1 Intuition » ; « Acquis »

#### Nœud 2 : Doigté

**Rôle.** Bonus de clic, et passage obligé vers Résonance

**Règle exacte.** Coût 1, prérequis Mémoire des gestes. Multiplie par 5 la base du clic seulement : valeurClic = base × multiplicateurs + production/s × part, et la part de production n'est pas multipliée. Sans effet sous la loi « Les mains sont liées » (clic à 0).

**Code.** src/contenu/intuitions.ts:42-49 ; src/noyau/prestige.ts:113-119 ; src/noyau/actions.ts:15-28

**Mots montrés au joueur.** « Doigté » ; « Clic ×5 » ; « Demande : Mémoire des gestes »

#### Nœud 3 : Rêve éveillé

**Rôle.** Confort hors-ligne

**Règle exacte.** Coût 1, prérequis Mémoire des gestes. Plafond hors-ligne de 8 h à 24 h (le même plafond borne aussi un pas de boucle en jeu ouvert). Aucun effet en jeu actif. N'est sur le chemin d'aucun autre nœud, mais obligatoire pour ouvrir les Théorèmes (ARBRE.every).

**Code.** src/contenu/intuitions.ts:50-57 ; src/noyau/prestige.ts:16, 122-128 ; src/noyau/theoremes.ts:28-30 ; src/main.ts:262

**Mots montrés au joueur.** « Rêve éveillé » ; « Progression hors-ligne jusqu'à 24 h »

#### Nœud 4 : Bagages

**Rôle.** Démarrage de cycle, et prérequis d'Architecture profonde

**Règle exacte.** Coût 1, prérequis Mémoire des gestes. Chaque cycle commence avec 1 000 Calcul, qui ne comptent pas dans le Calcul cumulé. Montant fixe : négligeable dès que la production dépasse quelques milliers par seconde (2,32e3/s à la fin du tout premier cycle simulé).

**Code.** src/contenu/intuitions.ts:58-65 ; src/noyau/prestige.ts:61, 143-149 ; src/noyau/prestige.test.ts:183-189

**Mots montrés au joueur.** « Bagages » ; « Chaque cycle commence avec 1 000 Calcul »

#### Nœud 5 : Résonance

**Rôle.** Bonus de production qui grandit avec les Intuitions de l'ère

**Règle exacte.** Coût 2, prérequis Doigté. Production ×(1 + 0,5 × √intuitionsTotales), Intuitions gagnées dans l'ère, dépensées ou non. Valeurs : ×2,58 à 10 Intuitions, ×3 à 16, ×4,16 à 40, ×21 à 1 600. Repart de zéro à chaque Changement de paradigme. La valeur actuelle du bonus n'est pas affichée sur le nœud.

**Code.** src/contenu/intuitions.ts:66-73 ; src/noyau/prestige.ts:106-108 ; src/interface/prestige.ts:43-44 ; src/noyau/prestige.test.ts:163-173

**Mots montrés au joueur.** « Résonance » ; « Production ×(1 + 0,5 × √Intuitions gagnées dans l'ère) »

#### Nœud 6 : Architecture profonde

**Rôle.** Sommet de l'arbre, le nœud le plus fort

**Règle exacte.** Coût 4, prérequis Résonance ET Bagages. Chaque palier de quantité multiplie par 3 au lieu de 2. Paliers à 25, 50, 100 exemplaires, puis à chaque doublement (200, 400…). La loi « Le nombre fait la force » ajoute 1 à cette base. Simulé : le cycle qui suit son achat passe de +4 à +235 Intuitions en 8 min.

**Code.** src/contenu/intuitions.ts:74-81 ; src/noyau/prestige.ts:131-141 ; src/noyau/materiel.ts:78-84, 112 ; src/interface/rendu.ts:321

**Mots montrés au joueur.** « Architecture profonde » ; « Les paliers de quantité multiplient par 3 au lieu de 2 » ; « Demande : Résonance, Bagages » ; « ×2 à 25 (sur les cartes de matériel) »

#### Structure de l'arbre

**Rôle.** Détermine s'il y a un choix

**Règle exacte.** 6 nœuds, 10 Intuitions au total (1+1+1+1+2+4). Aucun nœud exclusif, aucune branche qui en ferme une autre, pas de remboursement, pas de niveaux. Seul degré de liberté : l'ordre entre Doigté, Rêve éveillé et Bagages (1 Intuition chacun). Affiché comme une liste plate (<ul class="liste">), dans l'ordre du catalogue. Un nœud dont le prérequis manque affiche « Demande : … » à la place de son coût. Effacé par chaque Changement de paradigme et chaque Descente.

**Code.** src/contenu/intuitions.ts:33-82 ; src/noyau/prestige.ts:74-92 ; src/interface/prestige.ts:104-111, 159-172 ; index.html:179 ; src/noyau/paradigme.ts:73-76

**Mots montrés au joueur.** « Arbre d'Intuitions » ; « Demande : … » ; « Acquis »

#### Théorèmes (3 achats répétables)

**Rôle.** Dépense sans fin des Intuitions une fois l'arbre complet

**Règle exacte.** Visibles quand les 6 nœuds sont acquis (ou qu'un niveau est déjà acheté). Coût = ⌈coutBase × croissance^niveau⌉. Convergence : 5, 15, 45, 135… pour production ×1,5 par niveau. Approximation universelle : 3, 6, 12, 24… pour clic ×2 par niveau (base du clic seulement). Généralisation : 4, 12, 36, 108… pour Données collectées ×2 par niveau (les Données ne donnent que +50 % de production par ×10 détenues, soit environ +0,15 sur ce multiplicateur par niveau). Tous remis à zéro au Changement de paradigme. Ajoutés au bout de la même liste que l'arbre depuis la 1.9.0.

**Code.** src/contenu/theoremes.ts:19-44 ; src/noyau/theoremes.ts:13-19, 28-30, 44-46 ; src/interface/prestige.ts:113-130, 174-190 ; src/noyau/paradigme.ts:76 ; src/noyau/deploiement.ts:111-113 ; src/noyau/actions.ts:22-27

**Mots montrés au joueur.** « Théorème de convergence » ; « Théorème d'approximation universelle » ; « Théorème de généralisation » ; « Répétable : toute la production ×1,5 par niveau · niveau N, soit ×X »

#### Automate Intendante

**Rôle.** Achète améliorations et recherches

**Règle exacte.** Débloquée à 5 Réentraînements (stats, toute la partie). Achète chaque seconde toute amélioration et toute recherche abordable, donc dépense les Données dès que possible. Éteinte par défaut.

**Code.** src/noyau/automates.ts:113-123, 156-158 ; src/main.ts:257-268

**Mots montrés au joueur.** « Intendante » ; « Pour l'obtenir : Réentraîner 5 fois. » ; « Verrouillé / Éteint / Allumé »

#### Automate Acheteuse de matériel

**Rôle.** Achète le matériel au meilleur ratio prix / production

**Règle exacte.** Débloquée au 1er Changement de paradigme. Au plus 50 achats par passage, un passage par seconde. Économise pour le meilleur achat au lieu de se rabattre sur un moins bon.

**Code.** src/noyau/automates.ts:29, 35-63, 103-112

**Mots montrés au joueur.** « Acheteuse de matériel » ; « Pour l'obtenir : Changer de paradigme une première fois. »

#### Automate Mémoire réflexe

**Rôle.** Rachète l'arbre d'Intuitions

**Règle exacte.** Débloquée à la première Descente (profondeur ≥ 1 ; 2 h 40 simulées). Rachète les 6 nœuds dès que possible. Ne touche pas aux Théorèmes : ils restent à racheter à la main après chaque Changement de paradigme, sans fin.

**Code.** src/noyau/automates.ts:124-133

**Mots montrés au joueur.** « Mémoire réflexe » ; « Ne touche pas aux Théorèmes. » ; « Pour l'obtenir : Descendre une première fois. »

#### Automate Réentraîneuse

**Rôle.** Réentraîne à la place du joueur

**Règle exacte.** Débloquée au 3e Changement de paradigme. Réentraîne quand gain ≥ 1 ET gain ≥ intuitionsTotales (le cycle double les Intuitions de l'ère). Règle fixe, non réglable. Sans confirmation ni voile.

**Code.** src/noyau/automates.ts:134-153 ; src/noyau/automates.test.ts:8-35

**Mots montrés au joueur.** « Réentraîneuse » ; « Réentraîne toute seule dès qu'un cycle rapporte autant d'Intuitions que tout le reste de l'ère. » ; « Pour l'obtenir : Changer de paradigme 3 fois. »

#### Cadre commun des automates

**Rôle.** Où ils sont et quand ils travaillent

**Règle exacte.** Section rangée dans l'onglet Améliorations (data-onglet="ameliorations"), pas dans Prestige. Elle n'apparaît que lorsqu'un automate est débloqué. Chaque automate débloqué est éteint tant que le joueur ne l'allume pas. Un passage par seconde, jeu ouvert uniquement, sauf Réminiscence Veille (2 Échos) qui rejoue l'absence en 120 tranches au plus. Le réglage survit à tout.

**Code.** index.html:127-133 ; src/interface/retention.ts:87-100 ; src/noyau/automates.ts:156-172 ; src/noyau/horsligne.ts:20-44 ; src/contenu/reminiscences.ts:38-46

**Mots montrés au joueur.** « Automates » ; « actifs quand le jeu est ouvert » ; « actifs même pendant tes absences »

#### Boucle d'un cycle (matériel et améliorations)

**Rôle.** Ce que le joueur refait après chaque Réentraînement

**Règle exacte.** 8 générateurs écrits (Portable 15 Calcul pour 0,1/s jusqu'à Cerveau matriochka 330 000 000 pour 44 000/s ; les 3 derniers demandent la mise en ligne), puis substrats sans fin (coût ×25 et production ×4 par rang). Chaque exemplaire coûte 15 % de plus. 18 améliorations à prix fixe : 4 de clic, 13 « ×2 » sur un générateur, 1 globale ×1,25. La production est le produit de 10 facteurs. Bouton « Tout acheter » (touche A) : prend chaque fois le plus rentable, jusqu'à 2 000 achats.

**Code.** src/contenu/generateurs.ts:23-83, 96-97 ; src/noyau/materiel.ts:14, 108-123 ; src/contenu/ameliorations.ts:30-191 ; src/noyau/automates.ts:66-81 ; index.html:95-102

**Mots montrés au joueur.** « Tout acheter » ; « ×1 / ×10 / ×max » ; « N / 18 acquises » ; « +X / s chacun · ×2 à 25 »

#### Lien avec le Changement de paradigme

**Rôle.** Ce que la couche suivante lit et efface

**Règle exacte.** Le panneau Paradigme apparaît à 10 Intuitions gagnées dans l'ère (25 % de 40), soit exactement le prix de l'arbre. 1 Paradigme à 40 Intuitions de l'ère, puis +1 à chaque doublement. Le Changement remet à zéro intuitions, intuitionsTotales, arbre et theoremes, en plus du cycle.

**Code.** src/noyau/paradigme.ts:15, 18, 34-39, 51-53, 63-86 ; src/interface/paradigme.ts:124-130

**Mots montrés au joueur.** « Premier Paradigme à 40 Intuitions gagnées dans l'ère (tu en es à N). » ; « Efface tout : le cycle en cours, les Intuitions et l'arbre. »

#### Ligne « Prochain » et pastille

**Rôle.** Seuls guides vers le Réentraînement

**Règle exacte.** La ligne sous le bouton Entraîner vise l'Intuition seulement quand le cycle a fait 10 % du chemin vers elle, et choisit toujours l'objectif auquel il manque le moins de Calcul. La pastille de l'onglet Prestige s'allume dès que le bouton Réentraîner est actif (gain ≥ 1), qu'un nœud est achetable, ou qu'un Théorème n'a jamais été acheté dans l'ère.

**Code.** src/noyau/objectif.ts:26, 52-63, 78-83 ; src/interface/onglets.ts:23-28 ; src/interface/rendu.ts:278-290

**Mots montrés au joueur.** « Prochain : une première Intuition dans X » ; « Prochain : l'Intuition de ce cycle dans X » ; « À portée : une Intuition de plus »

### Frictions de compréhension

- **[forte]** Avant son premier Réentraînement, le joueur ne peut pas voir ce que les Intuitions achètent : l'arbre est caché tant qu'aucun prestige n'a été fait. Le panneau dit ce qu'on perd, pas ce qu'on gagne, et il reste affiché 15 minutes simulées avec un bouton grisé. *Preuve : src/interface/prestige.ts:156-157 (montrer(zoneArbre, dejaPrestige)) ; TEST-JOUEURS.md:92-94 et 144*
- **[forte]** La formule de gain n'est affichée nulle part. Le joueur voit « +N Intuitions » et le Calcul cumulé de la prochaine, jamais que doubler ses Intuitions demande 4 fois plus de Calcul. Il doit le déduire pour décider quand réentraîner. *Preuve : src/noyau/prestige.ts:34-36 contre le texte de src/interface/prestige.ts:147-153*
- **[forte]** Aucune indication du bon moment pour réentraîner : pas d'Intuitions par minute, pas de comparaison avec le cycle précédent. La pastille de l'onglet Prestige s'allume dès +1 Intuition et le reste. Or le bon moment change selon la phase : réentraîner dès +1 pendant la première ère, cycles de 1 à 4 min ensuite. *Preuve : src/interface/onglets.ts:23-25 ; src/interface/prestige.ts:141-148 ; simulations de cette analyse (voir faits chiffrés)*
- **[moyenne]** Le texte du panneau est incomplet sur ce qui est effacé : les Données et les Recherches partent aussi, et l'onglet En ligne ne le dit pas non plus. La Recherche Distillation (×1,5 Intuitions) est donc à racheter à chaque cycle sans que rien l'annonce. *Preuve : src/noyau/prestige.ts:65-67 contre « Efface le Calcul, le matériel et les améliorations. » (src/interface/prestige.ts:151) ; TEST-JOUEURS.md:150*
- **[moyenne]** Deux compteurs d'Intuitions coexistent : « à dépenser » et « gagnées dans l'ère ». Le second pilote Résonance, le seuil du Paradigme et la Réentraîneuse, mais il n'est affiché que dans le panneau Paradigme, jamais dans le panneau Réentraînement. *Preuve : src/noyau/etat.ts:30-33 ; src/interface/prestige.ts:158 (« N Intuitions à dépenser ») ; src/interface/paradigme.ts:129*
- **[moyenne]** Résonance est décrite par une formule avec racine carrée, utilise le mot « ère » alors que le joueur n'a encore jamais changé de paradigme (l'en-tête n'affiche « ère » qu'après), et n'indique pas le multiplicateur obtenu. *Preuve : « Production ×(1 + 0,5 × √Intuitions gagnées dans l'ère) » (src/interface/prestige.ts:44) ; src/interface/rendu.ts:292*
- **[moyenne]** Un nœud verrouillé cache son coût : « Demande : Résonance, Bagages » remplace le prix. Le joueur ne peut pas savoir qu'Architecture profonde coûte 4 ni que l'arbre entier coûte 10, donc il ne peut pas planifier. *Preuve : src/interface/prestige.ts:164-171*
- **[moyenne]** L'« arbre » est une liste verticale de cartes dans l'ordre du catalogue. Les liens ne sont lisibles que par le texte « Demande : … ». Les Théorèmes s'ajoutent au bout de la même liste avec un autre format de carte (« Répétable… niveau N, soit ×X »). *Preuve : index.html:179 (<ul id="liste-arbre" class="liste">) ; src/interface/prestige.ts:106-129*
- **[faible]** Le libellé de la cible change selon l'état (« Première Intuition », « Intuition de ce cycle », « Intuition suivante ») et repose sur « Calcul cumulé », une grandeur différente du compteur Calcul principal et visible seulement dans ce panneau. *Preuve : src/interface/prestige.ts:152-153*
- **[moyenne]** Trois multiplicateurs du gain d'Intuitions vivent dans trois écrans différents (Recherche Distillation, dilemme de l'interrupteur, architecture Diffusion). Le bouton n'affiche que le total, sans décomposition. *Preuve : src/noyau/prestige.ts:26-28 ; src/interface/deploiement.ts:34 et 50 ; src/interface/paradigme.ts:29*
- **[moyenne]** Le clic est multiplié par Doigté et par le Théorème d'approximation universelle, mais seule sa base l'est : la part « % de la production par seconde » ne l'est pas. Les textes « Clic ×5 » et « clic ×2 par niveau » laissent croire à un gain proportionnel. *Preuve : src/noyau/actions.ts:22-27 ; src/interface/prestige.ts:38 et 186*
- **[moyenne]** Les automates liés au prestige sont dans l'onglet Améliorations, s'obtiennent par trois couches différentes (5 Réentraînements, 1 Paradigme, 3 Paradigmes, 1 Descente) et arrivent éteints. Rien dans l'onglet Prestige ne signale leur existence. *Preuve : index.html:127 ; src/noyau/automates.ts:107, 117, 128, 139, 156-158 ; TEST-JOUEURS.md:155*
- **[faible]** La règle de la Réentraîneuse (« autant d'Intuitions que tout le reste de l'ère ») s'appuie sur le compteur que le panneau Réentraînement n'affiche pas, et le joueur ne peut pas la régler. *Preuve : src/noyau/automates.ts:137, 150-153*
- **[moyenne]** Les Théorèmes disparaissent à chaque Changement de paradigme. Leur pastille ne se rallume que tant qu'aucun n'est racheté dans l'ère, et la Mémoire réflexe les ignore : le joueur doit penser seul à les racheter, puis à remonter leurs niveaux. *Preuve : src/noyau/paradigme.ts:76 ; src/interface/onglets.ts:26-27 ; src/noyau/automates.ts:127*
- **[faible]** « Paliers de quantité » (Architecture profonde) renvoie à une règle affichée seulement en abrégé sur les cartes de matériel (« ×2 à 25 »). Le protocole de test la note déjà comme obscure. *Preuve : src/interface/rendu.ts:321 ; src/interface/prestige.ts:46 ; TEST-JOUEURS.md:139*
- **[moyenne]** Vocabulaire à retenir pour cette seule couche : Calcul, Calcul cumulé, cycle, Réentraînement, Intuitions (à dépenser / gagnées dans l'ère), arbre, nœud, paliers de quantité, Théorème, niveau, automate. Les deux couches suivantes ajoutent ère, Paradigme, architecture, Écho, Réminiscence, loi, Profondeur dans le même onglet. *Preuve : index.html:168-223 (trois sections sous data-onglet="prestige") ; TEST-JOUEURS.md:157*

### Limites de jouabilité

- **[forte]** L'arbre n'est pas un choix : 6 nœuds, 10 Intuitions, tout est à prendre et tout est obligatoire pour ouvrir les Théorèmes. Le jeu fournit lui-même un automate qui « rachète les nœuds dès que les Intuitions le permettent ». *Preuve : src/contenu/intuitions.ts:33-82 ; src/noyau/theoremes.ts:28-30 ; src/noyau/automates.ts:124-133*
- **[forte]** Les coûts de l'arbre sont fixes alors que les gains explosent : l'arbre coûte 10 Intuitions et un seul cycle de 8 min en rapporte 235 (ère 1), 93 876 (ère 2), 131 811 (ère 3). Dès la deuxième ère, il se paie en un cycle de moins d'une minute : c'est une formalité, pas une progression. *Preuve : Simulation de référence : PRESTIGE n°7, n°14, n°21. Variante « arbre en une fois » : +10 Intuitions en 57 s (ère 3), +13 en 15 s (ère 4).*
- **[forte]** Le rachat de l'arbre après chaque Changement de paradigme est une corvée manuelle : 28 des 43 Réentraînements avant la première Descente sont des cycles de 3 s à 2 min 27 s qui ne servent qu'à ça. Chacun demande 2 clics de confirmation, un voile de 1,5 s, un clic par nœud et le rachat du matériel. L'automate qui le fait n'arrive qu'à la première Descente. *Preuve : Simulation de référence : PRESTIGE n°8-13, 15-20, 22-26, 28-32, 35-40 ; src/interface/prestige.ts:29 ; src/main.ts:95 ; src/noyau/automates.ts:129*
- **[forte]** La stratégie la plus rapide est la plus répétitive. Après l'arbre, des cycles de 1 à 4 min battent les cycles de 8 min, et la règle de doublement donne 133 Réentraînements pour la première Descente (cycles de 9 à 60 s). Les cycles longs sont punis : 4 h 03 à 16 min et 4 h 52 à 30 min, contre 2 h 12 à 2 h 17. *Preuve : Simulations paramétrées de cette analyse sur outils/partie.ts (constante CYCLE_SANS_ARBRE_S de la ligne 27 variée de 60 à 1 800 s) ; gain en racine : src/noyau/prestige.ts:35*
- **[forte]** La couche Réentraînement s'épuise en 50 minutes environ : premier prestige à 36 min 28 s, arbre complet à 1 h 17 min 58 s, premier Paradigme possible un cycle plus tard (245 Intuitions dans l'ère, pour un seuil de 40). Après cela, elle n'apporte plus rien de neuf : les mêmes 6 nœuds et 3 Théorèmes pour toute la partie. *Preuve : Simulation de référence : PRESTIGE n°1 à n°7 et PARADIGME n°1 ; src/noyau/paradigme.ts:15*
- **[forte]** Dans un cycle, il n'y a pas de décision d'achat : le jeu calcule le meilleur ratio prix / production et « Tout acheter » (touche A) l'applique. Les 18 améliorations sont toutes à prendre, au même prix à chaque cycle. L'Intendante (5 Réentraînements) puis l'Acheteuse (1er Paradigme) retirent ensuite ces gestes. *Preuve : src/noyau/automates.ts:35-49, 73-81, 89-95 ; index.html:95-102 et 113-120 ; src/contenu/ameliorations.ts:30-191*
- **[forte]** Chaque cycle rejoue exactement le même contenu dans le même ordre (8 générateurs, 18 améliorations). Le deuxième cycle dure 14 min 22 s avec pour seule nouveauté un ×3 ; les suivants 8 min 21 s, 7 min 04 s, 7 min 49 s. Aucun nœud n'ouvre un nouveau générateur, une nouvelle amélioration ou une nouvelle action. *Preuve : Simulation de référence : PRESTIGE n°2 à n°5 ; TEST-JOUEURS.md:146 ; types d'effets limités à 6 dans src/contenu/intuitions.ts:5-20*
- **[moyenne]** Les Théorèmes n'offrent pas de vrai choix : ce sont 3 multiplicateurs, et seul Convergence (production ×1,5) pèse. Approximation ne multiplie que la base du clic ; Généralisation n'ajoute qu'environ +0,15 au multiplicateur des Données par niveau. Le joueur simulé achète en boucle tout ce qui est abordable (8 niveaux d'un coup à la découverte, jusqu'à 98 à 132 niveaux en fin d'univers). *Preuve : src/contenu/theoremes.ts:19-44 ; src/noyau/actions.ts:22-27 ; src/noyau/deploiement.ts:111-113 ; outils/partie.ts:108-115 ; simulation : « théorèmes 8 niveaux », « 98 niveaux », « 132 niveaux »*
- **[moyenne]** Trois des six nœuds perdent presque toute valeur après la première ère et restent des passages obligés : Bagages (1 000 Calcul fixes), Doigté (base du clic seulement, nul sous « Les mains sont liées ») et Rêve éveillé (aucun effet en jeu actif). *Preuve : src/contenu/intuitions.ts:42-65 ; src/noyau/actions.ts:15-23*
- **[moyenne]** Attentes pures dans le premier cycle : aucun achat abordable de 4 min 40 s à 10 min 44 s, puis aucun texte de journal de 14 min 47 s à 21 min 27 s, et le bouton Réentraîner reste grisé de 21 min 27 s à 36 min 28 s. *Preuve : TEST-JOUEURS.md:91-94 et 141 ; simulation de référence (Baie de serveurs à 4 min 40 s, événement suivant à 10 min 44 s)*
- **[moyenne]** Jouer en idle ne paie pas dans cette couche : hors-ligne, le matériel ne s'achète pas, la production reste plate, et le gain en racine écrase les longs cycles. Les automates ne tournent pas pendant l'absence sans la Réminiscence Veille (2 Échos, donc après deux Descentes). Seule l'architecture Récurrence (acte IV) valorise un cycle long. *Preuve : src/noyau/horsligne.ts:36-44 ; src/contenu/reminiscences.ts:38-46 ; src/contenu/architectures.ts:31-37*
- **[moyenne]** La Réentraîneuse supprime la dernière décision de la couche (quand réentraîner) avec une règle fixe. Une fois les quatre automates allumés, cycle, arbre et Réentraînement tournent seuls : il ne reste au joueur que les Théorèmes et le Changement de paradigme. *Preuve : src/noyau/automates.ts:102-144 ; PLAN.md:248 (pas d'automate pour le Changement de paradigme)*
- **[moyenne]** Aucun objectif propre au Réentraînement en dehors de l'arbre : les succès liés sont 1, 10 et 100 Réentraînements et « Compléter l'arbre ». Pas de défi, de contrainte ni de variante de cycle dans cette couche ; les lois d'univers n'arrivent qu'à la Profondeur 1. *Preuve : src/contenu/succes.ts:116-138 ; src/contenu/lois.ts:1-4*

### Faits chiffrés

- Seuil : 1 000 000 de Calcul cumulé pour la 1re Intuition (src/noyau/prestige.ts:14) ; il valait 10^7 avant la 1.2.0 (CHANGELOG.md:205).
- Formule : ⌊√(Calcul cumulé / 1e6) × bonus⌋, soit 1 Intuition à 1e6, 2 à 4e6, 3 à 9e6, 10 à 1e8, 40 à 1,6e9, 1 000 à 1e12 (src/noyau/prestige.test.ts:36-45).
- Arbre : 6 nœuds, coûts 1, 1, 1, 1, 2, 4, soit 10 Intuitions (src/contenu/intuitions.ts:33-82).
- Théorèmes : Convergence 5 × 3^n (production ×1,5), Approximation 3 × 2^n (clic ×2), Généralisation 4 × 3^n (Données ×2) (src/contenu/theoremes.ts:19-44).
- Bonus d'Intuitions : Distillation ×1,5 pour 20 000 Données ; dilemme de l'interrupteur ×1,5 ; Diffusion ×(1 + 0,5 × Paradigmes).
- Paradigme : 1 à 40 Intuitions de l'ère, +1 à chaque doublement ; panneau visible à 10 Intuitions (src/noyau/paradigme.ts:15-18, 34-39).
- Automates : Intendante à 5 Réentraînements, Acheteuse à 1 Changement de paradigme, Réentraîneuse à 3 Changements, Mémoire réflexe à 1 Descente (src/noyau/automates.ts:102-144).
- Confirmation du Réentraînement : 2 clics en 4 000 ms ; voile de 1 500 ms (src/interface/prestige.ts:29 ; src/main.ts:95).
- Panneau Réentraînement visible à 100 000 de Calcul cumulé, soit 10 % du seuil (src/interface/prestige.ts:31, 135).
- Hors-ligne : plafond de 8 h, 24 h avec Rêve éveillé (src/noyau/prestige.ts:16 ; src/contenu/intuitions.ts:56).
- Joueur simulé du projet : 3 clics par seconde pendant les 10 premières minutes de chaque cycle, achats optimaux chaque seconde, Réentraînement dès que le gain paie le prochain nœud, puis toutes les 8 min une fois l'arbre complet (outils/partie.ts:6-8, 27 ; src/noyau/simulation.ts:19).
- Simulation de référence (graine 20261202, lancée en mémoire sans rien écrire dans le projet) : 1er Réentraînement à 36 min 28 s (+1) ; cycles suivants de 14 min 22 s, 8 min 21 s, 7 min 04 s (+1 chacun), 7 min 49 s (+2), 3 min 54 s (+4) ; arbre complet à 1 h 17 min 58 s.
- Même simulation : le 7e cycle (8 min) rapporte +235 Intuitions, d'où 245 dans l'ère, +3 Paradigmes à 1 h 25 min 58 s et 8 niveaux de Théorèmes d'un coup.
- Même simulation : première Descente à 2 h 40 min 04 s après 43 Réentraînements et 6 Changements de paradigme, dont 28 Réentraînements de 3 s à 2 min 27 s qui ne servent qu'à racheter l'arbre.
- Durée du cycle après l'arbre, puis temps jusqu'à la première Descente : 60 s donne 2 h 12 min 28 s (71 Réentraînements) ; 120 s donne 2 h 16 min 49 s (62) ; 240 s donne 2 h 14 min 06 s (45) ; 480 s donne 2 h 40 min 04 s (43) ; 960 s donne 4 h 03 min 04 s (42) ; 1 800 s donne 4 h 51 min 36 s (31).
- Règle de la Réentraîneuse appliquée dès l'arbre complet : Descente à 2 h 14 min 53 s, 133 Réentraînements, 11 Changements de paradigme, cycles de 9 à 60 s.
- Attendre 10 Intuitions pour payer tout l'arbre d'un coup dès le premier cycle : 1er Réentraînement à 1 h 43 min 46 s, Descente à 3 h 09 min 59 s. Dans la première ère, réentraîner dès +1 est donc plus rapide.
- Contenu d'un cycle : 8 générateurs écrits (5 avant la mise en ligne), 18 améliorations, substrats sans fin à coût ×25 et production ×4 par rang, prix +15 % par exemplaire.
- Le plan prévoyait des automates parmi les récompenses de l'arbre (PLAN.md:117) ; aucun nœud n'en donne. PLAN.md:233 range l'arbre et les trois prestiges dans « On ne touche pas ».

### Questions ouvertes du lecteur

- Les durées viennent d'un joueur simulé qui clique 3 fois par seconde et achète parfaitement. Aucun résultat de test réel n'existe dans le dépôt : TEST-JOUEURS.md est un protocole, sans dossier test-joueurs/. Où les vrais joueurs décrochent-ils ?
- PLAN.md:233 classe l'arbre d'Intuitions et les trois prestiges dans « On ne touche pas ». La refonte demandée lève-t-elle cette contrainte, et jusqu'où (arbre seul, ou aussi le fait que le Changement de paradigme efface l'arbre) ?
- L'arbre doit-il encore être effacé à chaque Changement de paradigme ? C'est la source des 28 cycles de rachat sur 43 ; le garder acquis, ou n'en effacer qu'une partie, changerait tout le rythme mesuré.
- Quel style de jeu faut-il récompenser : cycles actifs courts (ce que la formule en racine favorise aujourd'hui) ou jeu idle avec longues absences ? Les simulations montrent que les deux ne sont pas viables en même temps avec la formule actuelle.
- Les sauvegardes existantes (format v12, arbre stocké comme liste d'identifiants, Théorèmes par niveau) doivent-elles être converties si les nœuds changent ? Voir src/sauvegarde/sauvegarde.ts.
- Les garde-fous d'équilibrage (premier Réentraînement entre 25 et 45 min, deuxième cycle sous 75 % du premier, première Descente entre 2 h 30 et 3 h) restent-ils des cibles pour la refonte ? Voir src/noyau/equilibrage.test.ts:15-30 et PLAN.md:239.
- TEST-JOUEURS.md:139 cite « ×2 à 10 » sur les cartes de matériel alors que le code affiche le premier palier à 25 (src/noyau/materiel.ts:78-80) : le protocole est-il en retard sur le code ?

## A.2 Couche 2 : le Changement de paradigme et le système En ligne

Périmètre lu en entier : noyau/paradigme.ts, contenu/architectures.ts, interface/paradigme.ts, noyau/deploiement.ts, interface/deploiement.ts, contenu/recherches.ts, noyau/etat.ts, les deux fichiers de tests, plus les fichiers voisins nécessaires (prestige.ts, materiel.ts, actions.ts, dilemmes, theoremes, automates.ts, objectif.ts, onglets.ts, descente.ts, index.html, main.ts, outils/partie.ts, PLAN.md, TEST-JOUEURS.md, CHANGELOG.md). Aucun fichier du projet n'a été modifié (git status vide) ; j'ai seulement exécuté le joueur simulé du projet (outils/simuler.ts, graine 20261202) depuis le dossier temporaire, sans build dans le projet, pour obtenir des durées réelles. Le système En ligne (acte III) s'ouvre après le 1er Réentraînement pour 250 000 Calcul et ajoute d'un coup trois ressources : Données (multiplicateur logarithmique de production, remises à zéro à chaque Réentraînement), Recherches (6 projets fixes, perdus à chaque Réentraînement) et Confiance (jauge de temps pur, jamais remise à zéro dans l'univers, subventions ×1,25 à seuils doublants, 3 dilemmes). Le Changement de paradigme (acte IV) se déclenche à 40 Intuitions gagnées dans l'ère, donne +1 Paradigme par doublement, efface tout le prestige 1 (Intuitions, arbre, Théorèmes) en plus du cycle, et garde journal, mise en ligne, Confiance, réponses aux dilemmes. Un Paradigme ne s'achète rien : il vaut +100 % de production et sert de coefficient à l'une des 3 architectures (Attention, Récurrence, Diffusion), choisie uniquement au moment du changement. Côté compréhension, le joueur doit mémoriser trois listes « effacé / gardé » différentes dont les textes affichés sont incomplets, et deviner des formules en chaîne jamais montrées (Calcul → racine → Intuitions → log2 → Paradigmes ; Données → log10 → bonus). Côté jouabilité, la simulation montre une ère type : 5 à 6 micro-Réentraînements obligatoires pour racheter l'arbre à l'identique, puis 1 à 3 cycles d'attente où les automates font tous les achats ; les 6 Recherches se rachètent en quelques secondes à chaque cycle, les 3 dilemmes sont tous tranchés avant le premier Changement, et l'architecture Récurrence est très largement dominée par Attention en jeu actif. La structure « 6 Changements puis Descente » se répète à l'identique d'un univers à l'autre (2 h 40, puis 1 h 50, puis 1 h 33 simulées). Limite de mes mesures : le joueur simulé applique une règle fixe de cycles de 8 minutes (outils/partie.ts:27), ce n'est pas une règle du jeu, et aucun test avec de vrais joueurs n'a encore été mené (PLAN.md:237).

### Mécaniques

#### Mise en ligne (déploiement)

**Rôle.** Ouvre l'acte III : active Données, Confiance, Recherches, dilemmes, et rend visible le matériel orbital et les substrats.

**Règle exacte.** Panneau visible si déjà déployé, ou si reentrainements >= 1 ET au moins 1 Centre de données (coût de base 130 000 Calcul). Coût : 250 000 Calcul, payé une seule fois. Survit au Réentraînement et au Changement de paradigme ; perdue à la Descente sauf Réminiscence Héritage (1 Écho). Sans déploiement : Données/s = 0, Confiance/s = 0, multiplicateur = 1. Simulé : mise en ligne à 50 min 12 s.

**Code.** src/noyau/deploiement.ts:18, 39-53 ; src/contenu/generateurs.ts:53-57 ; src/noyau/descente.ts:53

**Mots montrés au joueur.** « En ligne (onglet) » ; « Déploiement (titre du panneau) » ; « Mettre GRAINE en ligne (250 000 Calcul) » ; « C'est définitif : la mise en ligne survit aux Réentraînements. »

#### Données

**Rôle.** Ressource de cycle : multiplie la production tant qu'on la détient, et sert de monnaie pour les Recherches.

**Règle exacte.** Gain par seconde et par exemplaire : Centre de données 0,1 ; Ferme orbitale 0,3 ; Essaim de Dyson 0,9 ; Cerveau matriochka 2,7 ; substrat de rang r : 2,7 × 3^r ; tout le reste 0. Multiplié par Recherches (×2, ×3), dilemme (×2), Théorème de généralisation (×2 par niveau). Bonus de production = 1 + 0,5 × log10(Données + 1) : ×2,5 à 999, ×4 à 1 million. Remises à 0 à chaque Réentraînement ET à chaque Changement de paradigme. Loi « Les données s'érodent » : -0,2 % par seconde. Conséquence calculée : doubler le débit de Données n'ajoute que +0,15 au bonus (0,5 × log10(2)).

**Code.** src/noyau/deploiement.ts:21-27, 89-113, 152-159 ; src/noyau/prestige.ts:66 ; src/noyau/paradigme.ts:82

**Mots montrés au joueur.** « X Données » ; « +X Données / s, fournies par le matériel lourd. » ; « Celles que tu détiens multiplient ta production par X : les dépenser en Recherche fait baisser ce bonus. »

#### Recherche

**Rôle.** 6 achats uniques payés en Données, valables pour le cycle en cours seulement.

**Règle exacte.** Nettoyage des données 50 (Données ×2) ; Évaluations honnêtes 200 (Confiance ×2) ; Apprentissage par transfert 500 (production ×2) ; Augmentation de données 2 000 (Données ×3) ; Interprétabilité 5 000 (Confiance ×3) ; Distillation 20 000 (Intuitions du prochain Réentraînement ×1,5). Total 27 750 Données. Toutes perdues à chaque Réentraînement et à chaque Changement de paradigme. L'automate Intendante (5 Réentraînements) les achète seul dès qu'elles sont abordables.

**Code.** src/contenu/recherches.ts:24-67 ; src/noyau/deploiement.ts:57-83 ; src/noyau/prestige.ts:67 ; src/noyau/automates.ts:113-123

**Mots montrés au joueur.** « Recherche » ; « N / 6 menées » ; « Menée » ; « Données collectées ×2 » ; « Confiance gagnée ×2 » ; « Toute la production ×2 » ; « Intuitions du prochain Réentraînement ×1,5 »

#### Confiance et subventions

**Rôle.** Jauge qui monte avec le temps passé en ligne ; chaque seuil franchi donne un multiplicateur de production permanent dans l'univers.

**Règle exacte.** +1 par minute (1/60 par seconde), multiplié par les Recherches Confiance (×2, ×3, perdues à chaque Réentraînement) et par les dilemmes (×1,5 ; ×2 ou ×0,5 ; ×1,5). Seuils des subventions : 5, 15, 30, 60, 120, puis doublement (240, 480, 960, 1 920…). Chaque subvention : production ×1,25. Jamais dépensée, jamais remise à zéro par Réentraînement ni Changement de paradigme ; remise à 0 par la Descente. Monte aussi hors ligne. Simulé : 8 subventions (×5,96) à la première Descente, Confiance 1 815 ; la 9e est à 1 920.

**Code.** src/noyau/deploiement.ts:30-34, 117-149 ; src/noyau/etat.ts:26-27

**Mots montrés au joueur.** « Confiance : X (+Y / min). » ; « N subventions obtenues, soit une production ×Z. » ; « Prochaine à N de Confiance. »

#### Dilemmes

**Rôle.** Trois choix narratifs à deux réponses, déclenchés par la Confiance, qui posent un multiplicateur pour tout l'univers.

**Règle exacte.** Confiance 10 « La question du soir » : Confiance ×1,5 OU Données ×2. Confiance 40 « L'offre » : Confiance ×2 OU (production ×2 et Confiance ×0,5). Confiance 90 « L'interrupteur » : (production ×1,5 et Confiance ×1,5) OU Intuitions ×1,5. Deux clics sur la même carte, délai 4 s. Réponse définitive pour l'univers : survit aux Réentraînements et aux Changements de paradigme, se rejoue après une Descente. Simulé : les trois sont tranchés à 1 h 00, 1 h 20 et 1 h 25 min 56 s, soit avant le premier Changement de paradigme (1 h 25 min 58 s).

**Code.** src/contenu/dilemmes.ts:32-102 ; src/noyau/dilemmes.ts:26-53 ; src/interface/deploiement.ts:103-152

**Mots montrés au joueur.** « Dilemme » ; « une réponse par univers » ; « Cliquer encore pour répondre » ; « Une question se posera à N de Confiance. »

#### Changement de paradigme : déclenchement et gain

**Rôle.** Deuxième prestige : convertit les Intuitions gagnées dans l'ère en Paradigmes.

**Règle exacte.** Seuil : 40 Intuitions gagnées dans l'ère (intuitionsTotales, dépensées ou non). Gain = floor(log2(Intuitions de l'ère / 40)) + 1 : 1 à 40, 2 à 80, 3 à 160, 11 à 40 960. Panneau visible à 25 % du seuil (10 Intuitions, soit exactement le coût total de l'arbre 1+1+1+1+2+4) ou dès qu'un changement a été fait. Deux clics, délai 4 s. Comme Intuitions = floor(racine(Calcul cumulé du cycle / 1 000 000) × bonus), il faut environ ×4 de Calcul pour +1 Paradigme. Refusé si le gain est inférieur à 1 : on ne peut pas changer d'architecture sans gagner au moins 1 Paradigme.

**Code.** src/noyau/paradigme.ts:15, 18, 34-57, 63-65 ; src/noyau/prestige.ts:14, 34-36 ; src/interface/paradigme.ts:16, 89-103

**Mots montrés au joueur.** « Changement de paradigme » ; « Changer de paradigme (+N Paradigmes, « Attention ») » ; « Cliquer encore pour tout effacer et adopter « Attention » » ; « Premier Paradigme à 40 Intuitions gagnées dans l'ère (tu en es à X). » ; « Paradigme suivant à X Intuitions gagnées dans l'ère »

#### Ce qui est effacé et gardé (comparaison des resets)

**Rôle.** Ce que le joueur doit mémoriser pour décider quand appuyer.

**Règle exacte.** RÉENTRAÎNEMENT efface : Calcul (repart à 1 000 avec le nœud Bagages, sinon 0), Calcul cumulé, matériel, améliorations, Données, Recherches, durée du cycle. Garde : Intuitions, arbre, Théorèmes, mise en ligne, Confiance, réponses aux dilemmes, Paradigmes, architecture. CHANGEMENT DE PARADIGME efface tout cela PLUS Intuitions disponibles, Intuitions de l'ère, arbre (6 nœuds), Théorèmes ; le Calcul repart à 0 (plus de Bagages). Garde : journal, mise en ligne, Confiance (donc subventions), réponses aux dilemmes, compteur de Réentraînements, Paradigmes (cumulés), automates, succès, statistiques. Effets de bord : le plafond hors-ligne retombe de 24 h à 8 h (nœud Rêve éveillé perdu), le clic retombe à +1. DESCENTE : état neuf, garde seulement journal, statistiques, succès, automates, Réminiscences, déviations, graine, Échos + 1.

**Code.** src/noyau/prestige.ts:52-70, 122-128, 143-149 ; src/noyau/paradigme.ts:63-86 ; src/noyau/descente.ts:41-56 ; src/noyau/paradigme.test.ts:113-135

**Mots montrés au joueur.** « Efface le Calcul, le matériel et les améliorations. Le journal, les Intuitions et l'arbre restent. » ; « Efface tout : le cycle en cours, les Intuitions et l'arbre. Restent le journal, la mise en ligne et la Confiance. » ; « Descendre efface tout, Paradigmes compris »

#### Paradigmes (bonus de base)

**Rôle.** Monnaie du prestige 2 ; ne se dépense nulle part.

**Règle exacte.** Production × (Paradigmes + 1) : ×2 avec 1, ×4 avec 3. Sert aussi de coefficient à l'architecture active et de condition de Descente : 100 Paradigmes, +20 % par Profondeur (120, 144…), panneau Descente visible à 50 %. Il n'existe aucune boutique ni arbre payé en Paradigmes : la valeur n'est lue que par les multiplicateurs, le seuil de Descente et deux entrées de journal (50 et 100).

**Code.** src/noyau/paradigme.ts:100-112 ; src/noyau/descente.ts:13-30 ; src/contenu/journal.ts:491, 501

**Mots montrés au joueur.** « N Paradigmes » ; « Chaque Paradigme ajoute +100 % de production, et renforce l'architecture que tu adoptes. »

#### Architecture Attention

**Rôle.** Bonus de production proportionnel au nombre total d'exemplaires de matériel.

**Règle exacte.** Production × (1 + Paradigmes × 0,005 × total des exemplaires possédés, tous matériels confondus), en plus du ×(Paradigmes + 1). Exemple du test : 2 Paradigmes, 10 exemplaires = +10 %. Mesuré en simulation en fin de cycle de 8 min : 1 007 exemplaires avec 3 Paradigmes = ×16,1 ; 3 964 exemplaires avec 43 Paradigmes = ×853. Présélectionnée par défaut au premier changement (première de la liste).

**Code.** src/contenu/architectures.ts:24-30 ; src/noyau/paradigme.ts:90-106 ; src/interface/paradigme.ts:55

**Mots montrés au joueur.** « Attention » ; « +0,5 % de production par exemplaire de matériel possédé, par Paradigme » ; « Chaque partie de toi écoute toutes les autres. Pour qui achète beaucoup de matériel. »

#### Architecture Récurrence

**Rôle.** Bonus de production qui monte avec la durée du cycle en cours.

**Règle exacte.** Production × (1 + Paradigmes × 0,05 × minutes écoulées dans le cycle), plafonné à 240 minutes, soit au maximum ×(1 + 12 × Paradigmes). La durée du cycle compte les absences et repart de 0 à chaque Réentraînement et à chaque Changement. Exemple du test : 1 Paradigme, 20 min = +100 %. Seuil d'égalité avec Attention (calcul) : il faut plus de 0,1 minute de cycle par exemplaire possédé ; au-delà de 2 400 exemplaires, Attention gagne toujours. Mesuré en simulation : 15 Paradigmes, cycle de 8 min = ×7,0, là où Attention aurait donné ×79,5 avec les 1 047 exemplaires présents.

**Code.** src/contenu/architectures.ts:31-37 ; src/noyau/paradigme.ts:107-110 ; src/noyau/actions.ts:44-54 ; src/noyau/prestige.ts:68

**Mots montrés au joueur.** « Récurrence » ; « +5 % de production par minute passée dans le cycle, par Paradigme (jusqu'à 4 h) » ; « Pour les longs cycles et les absences. »

#### Architecture Diffusion

**Rôle.** Bonus sur les Intuitions gagnées et sur le clic.

**Règle exacte.** Intuitions gagnées au Réentraînement × (1 + 0,5 × Paradigmes) ; chaque clic ajoute (0,02 × Paradigmes) × production par seconde. Aucun bonus direct de production. Exemples des tests : 2 Paradigmes = Intuitions ×2 ; 5 Paradigmes = chaque clic vaut 10 % de la production par seconde. Calcul : bouton maintenu = 8 pas par seconde, donc 0,16 × Paradigmes secondes de production par seconde ; dès 7 Paradigmes, maintenir le bouton rapporte plus que la production passive. Sous la loi « Les mains sont liées », la partie clic vaut 0.

**Code.** src/contenu/architectures.ts:38-44 ; src/noyau/paradigme.ts:114-126 ; src/noyau/actions.ts:15-28 ; src/interface/rendu.ts:34-36

**Mots montrés au joueur.** « Diffusion » ; « +50 % d'Intuitions gagnées par Paradigme, et chaque clic rapporte 2 % de la production par seconde, par Paradigme » ; « Pour qui réentraîne souvent et clique. »

#### Choix de l'architecture (interface)

**Rôle.** Seule décision propre à la couche 2.

**Règle exacte.** Trois cartes, une seule retenue. Choix par défaut : celle cliquée, sinon l'architecture active, sinon Attention. Le choix n'est appliqué qu'au moment du Changement et reste figé toute l'ère. Statuts affichés : « Active », « Prochaine », « Active, conservée ». La carte affiche un taux fixe, jamais la valeur actuelle du bonus, ni le nombre d'exemplaires, ni la durée du cycle. Succès « Toutes les formes » (+2 % de production) pour avoir adopté les trois au moins une fois. Une entrée de journal par architecture, la première fois.

**Code.** src/interface/paradigme.ts:18-33, 53-55, 132-141 ; src/contenu/succes.ts:164-169 ; src/contenu/journal.ts:408-431

**Mots montrés au joueur.** « Architecture à adopter » ; « Active » ; « Prochaine » ; « Active, conservée »

#### Ère

**Rôle.** Période entre deux Changements de paradigme ; unité de compte des Intuitions.

**Règle exacte.** intuitionsTotales = Intuitions gagnées depuis le dernier Changement de paradigme, dépensées ou non. Sert au gain de Paradigmes et au nœud Résonance (production × (1 + 0,5 × racine(Intuitions de l'ère))). L'en-tête affiche « ère N · cycle M » seulement après le premier Changement ; le numéro de cycle n'est pas remis à zéro par ère (exemple : ère 2 · cycle 8).

**Code.** src/noyau/etat.ts:32-33 ; src/noyau/prestige.ts:106-108 ; src/interface/rendu.ts:291-293

**Mots montrés au joueur.** « Intuitions gagnées dans l'ère » ; « ère 2 · cycle 8 »

#### Théorèmes et arbre : ce que chaque ère oblige à refaire

**Rôle.** Lien entre couche 1 et couche 2 : tout le contenu payé en Intuitions est perdu à chaque Changement.

**Règle exacte.** Arbre : 6 nœuds, coût total 10 Intuitions, ordre imposé par les prérequis. Théorèmes visibles seulement quand l'arbre est complet : Convergence (5 × 3^niveau, production ×1,5), Approximation universelle (3 × 2^niveau, clic ×2), Généralisation (4 × 3^niveau, Données ×2, soit +0,15 sur le bonus des Données par niveau). Tout repart de 0 à chaque Changement. L'automate qui rachète l'arbre (Mémoire réflexe) n'existe qu'après la première Descente et ne touche pas aux Théorèmes. La pastille de l'onglet ne signale les Théorèmes que tant qu'aucun n'est acheté dans l'ère.

**Code.** src/contenu/intuitions.ts:33-82 ; src/contenu/theoremes.ts:19-44 ; src/noyau/theoremes.ts:28-30 ; src/noyau/paradigme.ts:73-76 ; src/noyau/automates.ts:125-133 ; src/interface/onglets.ts:26-27

**Mots montrés au joueur.** « Arbre d'Intuitions » ; « Répétable : toute la production ×1,5 par niveau · niveau N, soit ×X »

#### Automates débloqués par la couche 2

**Rôle.** Suppriment les achats répétitifs, mais aussi les décisions qui restaient.

**Règle exacte.** Acheteuse de matériel : débloquée au 1er Changement de paradigme, achète le matériel le plus rentable et économise sinon. Réentraîneuse : débloquée au 3e Changement, réentraîne quand le gain du cycle est au moins égal aux Intuitions de l'ère (donc +1 Paradigme au moins par passage). Intendante (5 Réentraînements) : améliorations et Recherches. Tous éteints par défaut, rangés dans l'onglet Amélio., actifs seulement jeu ouvert sauf Réminiscence Veille (2 Échos). Aucun automate ne change de paradigme.

**Code.** src/noyau/automates.ts:102-158 ; index.html:127-133 ; PLAN.md:248

**Mots montrés au joueur.** « Acheteuse de matériel » ; « Réentraîneuse » ; « Pour l'obtenir : Changer de paradigme une première fois. » ; « Verrouillé / Éteint / Allumé » ; « actifs quand le jeu est ouvert »

### Frictions de compréhension

- **[forte]** Le texte du Changement de paradigme dit « Efface tout » puis liste trois exceptions, et il est incomplet dans les deux sens : il ne dit pas que les Théorèmes, les Données et les Recherches partent, ni que les Paradigmes déjà acquis, les réponses aux dilemmes, les automates et les succès restent. Le joueur ne peut pas savoir ce qu'il risque avant d'avoir essayé. *Preuve : Texte affiché : « Efface tout : le cycle en cours, les Intuitions et l'arbre. Restent le journal, la mise en ligne et la Confiance. » (src/interface/paradigme.ts:126) contre la liste réelle dans src/noyau/paradigme.ts:67-84*
- **[forte]** Deux listes « effacé / gardé » à mémoriser, formulées différemment, et celle du Réentraînement omet que les Données et les Recherches sont perdues. L'onglet En ligne ne le dit nulle part non plus : l'information n'existe que dans un commentaire de code. *Preuve : « Efface le Calcul, le matériel et les améliorations. Le journal, les Intuitions et l'arbre restent. » (src/interface/prestige.ts:151) ; effacement réel src/noyau/prestige.ts:65-67 ; commentaire src/contenu/recherches.ts:3 ; hypothèse déjà notée dans TEST-JOUEURS.md:150*
- **[forte]** L'effet d'une architecture est écrit comme un taux à multiplier trois fois de tête (« par exemplaire, par Paradigme »). Aucun écran ne montre le bonus réel en cours, ni ce que donnerait chacune des trois avec les Paradigmes à venir, ni le total d'exemplaires, ni la durée du cycle dont dépend Récurrence. *Preuve : src/interface/paradigme.ts:18-33 (texte statique) et :139 (statut limité à « Active » / « Prochaine ») ; dureeCycle et le total d'exemplaires ne sont lus par aucun fichier de src/interface (recherche dans tout src)*
- **[forte]** La règle de gain (+1 Paradigme à chaque doublement des Intuitions de l'ère) n'est jamais énoncée : seul le prochain seuil s'affiche. La chaîne complète Calcul → racine → Intuitions → log2 → Paradigmes est invisible, si bien que les Intuitions explosent à l'écran pour un gain presque plat. *Preuve : src/noyau/paradigme.ts:34-39 et src/noyau/prestige.ts:34-36 ; affichage src/interface/paradigme.ts:128-129. Simulation : 245 Intuitions = +3 Paradigmes, 93 886 = +12, 2 608 174 = +16, 1,24 × 10^14 = +42*
- **[forte]** Rien n'aide à décider QUAND changer. La pastille de l'onglet Prestige s'allume dès qu'un seul Paradigme est gagnable (et dès qu'un Réentraînement est possible), donc elle reste allumée presque en permanence. La ligne « Prochain : … » ne connaît ni Paradigme, ni Données, ni Confiance, ni Recherche. *Preuve : src/interface/onglets.ts:23-24 ; candidats de l'objectif limités aux améliorations, au matériel neuf et à la prochaine Intuition : src/noyau/objectif.ts:34-65*
- **[moyenne]** À l'apparition du panneau, l'objectif paraît hors de portée : « Premier Paradigme à 40 Intuitions (tu en es à 10) » alors que les cycles précédents rapportaient 1 à 4 Intuitions. Rien ne dit que l'arbre complet change l'échelle : le cycle suivant en rapporte 235. *Preuve : Simulation : Réentraînements n°1 à 6 = +1, +1, +1, +1, +2, +4 Intuitions ; n°7 (8 min) = +235. Seuil d'annonce src/noyau/paradigme.ts:18. Hypothèse déjà notée dans TEST-JOUEURS.md:152*
- **[moyenne]** Vocabulaire utilisé avant d'être défini : « ère » apparaît dans le panneau Paradigme et dans le nœud Résonance avant tout Changement (l'en-tête n'affiche l'ère qu'ensuite) ; « univers » apparaît dans le premier dilemme bien avant la Descente. *Preuve : « Intuitions gagnées dans l'ère » (src/interface/paradigme.ts:128-129, src/interface/prestige.ts:44) ; ère affichée seulement si changements > 0 (src/interface/rendu.ts:292) ; « une réponse par univers » (index.html:153)*
- **[moyenne]** Un même système porte trois noms : onglet « En ligne », panneau « Déploiement », bouton « Mettre GRAINE en ligne ». Et l'onglet Prestige empile trois resets (Réentraînement, Changement de paradigme, Descente) avec trois paragraphes d'avertissement, deux boutiques et la liste des architectures. *Preuve : index.html:137, 145, 328-333 ; panneaux empilés dans le même onglet : index.html:168-223*
- **[moyenne]** Les Données sont opaques : la formule du bonus (logarithmique) n'est pas montrée, « matériel lourd » n'est pas défini et aucune carte de matériel n'indique ce qu'elle rapporte en Données. Le joueur ne peut pas voir qu'un « Données ×2 » (Recherche, dilemme, Théorème) n'ajoute que +0,15 au bonus. *Preuve : src/noyau/deploiement.ts:21-26 et 111-113 ; texte « fournies par le matériel lourd » (src/interface/deploiement.ts:187) ; carte de matériel sans Données : src/interface/rendu.ts:319-322*
- **[moyenne]** Le texte présente un arbitrage qui dissuade d'acheter (« les dépenser en Recherche fait baisser ce bonus ») alors qu'acheter est presque toujours le bon choix : dépenser 90 % de ses Données ne retire que 0,5 au bonus, et une Recherche comme Transfert donne ×2. *Preuve : src/interface/deploiement.ts:188-189 ; formule src/noyau/deploiement.ts:111-113 ; src/contenu/recherches.ts:40-45*
- **[moyenne]** Le rythme de Confiance affiché chute sans explication après chaque Réentraînement, parce que les deux Recherches qui l'accélèrent (×2 et ×3) sont perdues avec le cycle alors que la Confiance elle-même est gardée. *Preuve : src/noyau/deploiement.ts:117-124 ; src/noyau/prestige.ts:67. Simulation : +27 / min en fin de cycle, +4,5 / min juste après un Réentraînement*
- **[moyenne]** Le choix d'architecture peut passer inaperçu et ne se corrige pas : « Attention » est présélectionnée, le bouton de changement est sous les cartes, et il faut gagner au moins 1 Paradigme (donc refaire une ère) pour en changer. *Preuve : src/interface/paradigme.ts:55 ; src/noyau/paradigme.ts:65 ; ordre du panneau index.html:188-193 ; question prévue dans TEST-JOUEURS.md:119*
- **[moyenne]** Les automates gagnés grâce à la couche 2 (Acheteuse au 1er Changement, Réentraîneuse au 3e) arrivent éteints, dans un autre onglet (Amélio.), sans annonce dans le panneau Paradigme. *Preuve : src/noyau/automates.ts:108, 139, 156-158 ; index.html:127-133 ; hypothèse notée dans TEST-JOUEURS.md:155*
- **[moyenne]** Trois ressources nouvelles arrivent en même temps à la mise en ligne (Données, Confiance, subventions) avec la Recherche, puis les dilemmes dix minutes après, ce qui contredit la règle du cahier des charges « jamais plus d'un nouveau panneau à la fois ». *Preuve : index.html:147-165 (tout le bloc apparaît d'un coup) ; PLAN.md:136 ; TEST-JOUEURS.md:149*

### Limites de jouabilité

- **[forte]** Chaque ère commence par le rachat à l'identique de l'arbre : 6 nœuds, 10 Intuitions, ordre imposé, donc 5 à 6 micro-Réentraînements sans aucun choix, chacun avec deux clics de confirmation et un voile de 1,5 s. L'automate qui le fait n'arrive qu'après la première Descente. *Preuve : Simulation, premier univers : 28 des 43 Réentraînements sont des micro-cycles de 3 s à 2 min 27 s (n°8-13, 15-20, 22-26, 28-32, 35-40). src/noyau/paradigme.ts:75-76 ; src/noyau/automates.ts:129 ; src/interface/prestige.ts:29 ; src/main.ts:95*
- **[forte]** Une fois l'arbre racheté, l'ère n'est plus que de l'attente : l'Acheteuse choisit le matériel, l'Intendante achète améliorations et Recherches, et il ne reste aucune décision avant le bouton de Changement. *Preuve : Simulation : entre l'arbre complet (1 h 17 min 58 s) et la première Descente (2 h 40 min 04 s), 72 minutes sur 82 sont neuf cycles de 8 min où le joueur simulé ne fait qu'acheter le plus rentable (ce que fait l'Acheteuse, même fonction : src/noyau/automates.ts:55-63). La durée de 8 min est la règle du joueur simulé (outils/partie.ts:27), pas du jeu*
- **[forte]** Les Paradigmes ne s'échangent contre rien. Les Intuitions ont un arbre, les Échos ont les Réminiscences, mais le prestige 2 ne donne qu'un nombre qui grossit deux multiplicateurs. Il n'y a rien à débloquer, à planifier ou à viser entre 1 et 100 Paradigmes. *Preuve : etat.paradigmes n'est lu que par src/noyau/paradigme.ts:100-126, src/noyau/descente.ts:25-29 et deux déclencheurs de journal (src/contenu/journal.ts:491, 501)*
- **[forte]** Le choix d'architecture est pauvre : 3 options fixes pour toute la partie, aucune nouvelle ne se débloque, et Récurrence est très largement dominée en jeu actif. Elle est en plus contredite par le reste du jeu (chaque Réentraînement remet son bonus à zéro, alors que l'ère en impose 5 à 6 d'entrée). *Preuve : src/contenu/architectures.ts:23-45. Simulation, même état de fin de cycle : 15 Paradigmes, 1 047 exemplaires, 8 min : Récurrence ×7,0 contre ×79,5 pour Attention ; 81 Paradigmes, 4 620 exemplaires : ×33,3 contre ×1 872. Égalité seulement au-delà de 0,1 min par exemplaire, plafond 240 min*
- **[forte]** Les 6 Recherches sont les mêmes du début à la fin, se rachètent à l'identique à chaque cycle, et deviennent instantanées dès la deuxième ère. L'arbitrage Données contre Recherche annoncé n'existe plus. *Preuve : Simulation : les 6 Recherches (27 750 Données au total) sont toutes menées 59 s, 46 s, 25 s, 10 s puis 2 s après le début des cycles de 8 min des ères 2 à 6, avec 7,7 millions à 6 × 10^18 Données en fin de cycle. Liste fixe : src/contenu/recherches.ts:24-67 ; achat automatique : src/noyau/automates.ts:119-122*
- **[moyenne]** À l'inverse, pendant la demi-heure qui suit la mise en ligne, le système En ligne ne donne presque rien à faire : les Données repartent de zéro à chaque Réentraînement et restent minuscules. *Preuve : Simulation, fins de cycle 2 à 6 (50 min à 1 h 18) : 3,7 ; 14,5 ; 11,6 ; 5,6 ; 86,8 Données, bonus ×1,34 à ×1,97, 0 ou 1 Recherche sur 6. Le cycle 7 monte d'un coup à 13 300 Données et 6 Recherches sur 6*
- **[moyenne]** La Confiance est une attente pure : aucune action ne la fait monter en dehors de deux Recherches et des dilemmes, et les seuils des subventions doublent, donc chaque subvention demande autant de temps que toutes les précédentes réunies pour un même ×1,25. *Preuve : src/noyau/deploiement.ts:30-34, 127-130. Simulation : subventions à 55 min, 1 h 03, 1 h 13, 1 h 24, 1 h 32, 1 h 37, 1 h 48, 2 h 07 ; plus aucune pendant les 33 dernières minutes de l'univers (la 9e est à 1 920, Confiance finale 1 815)*
- **[moyenne]** Les dilemmes, seules vraies décisions de l'onglet En ligne, sont épuisés très tôt : 3 par univers, tous tranchés avant le premier Changement de paradigme. Ensuite l'onglet n'offre plus aucun choix jusqu'à la Descente, et les mêmes trois questions reviennent dans chaque univers. *Preuve : Simulation : réponses à 1 h 00 min 12 s, 1 h 20 min 13 s, 1 h 25 min 56 s ; premier Changement à 1 h 25 min 58 s ; Descente à 2 h 40. src/contenu/dilemmes.ts:32-102 ; limite reconnue dans PLAN.md:245-246*
- **[moyenne]** La structure d'un univers se répète sans variation de fond : 6 Changements de paradigme de forme identique, puis Descente. Seule la loi de l'univers change. *Preuve : Simulation, durées des ères. Univers 1 : 1 h 26, 14 min, 10 min, 8 min, 17 min, 25 min. Univers 2 : 34 min, 10 min, 9 min, 8 min, 16 min, 32 min. Univers 3 : 19 min, 9 min, 9 min, 8 min, 16 min, 32 min. Les deux dernières ères s'allongent sans texte ni nouveauté (TEST-JOUEURS.md:158)*
- **[moyenne]** Avec Diffusion, le jeu « idle » devient « maintenir le bouton » : dès 7 Paradigmes, le bouton maintenu rapporte plus que toute la production passive, et l'écart grandit linéairement. *Preuve : Calcul à partir du code : 8 pas par seconde (src/interface/rendu.ts:34-36) × 0,02 × Paradigmes (src/contenu/architectures.ts:43) = 0,16 × Paradigmes secondes de production par seconde ; à 123 Paradigmes : environ 19,7 fois la production passive*
- **[faible]** Chaque ère redémarre plus bas qu'un cycle normal : 0 Calcul et +1 par clic (le nœud Bagages et les bonus de clic sont perdus), donc 15 clics à la main avant le premier Portable, à refaire après chaque Changement. *Preuve : src/noyau/paradigme.ts:78 (calcul à 0) contre src/noyau/prestige.ts:61 (calcul de départ) ; Portable à 15 Calcul : src/contenu/generateurs.ts:25-30*
- **[faible]** Aucun automate ne couvre le Changement de paradigme : en fin de partie c'est le seul geste manuel qui reste dans la boucle, et il se résume à deux clics sur un bouton, le choix d'architecture étant déjà mémorisé. *Preuve : src/noyau/automates.ts:102-144 (quatre automates, aucun pour le paradigme) ; PLAN.md:248 ; src/interface/paradigme.ts:55*

### Faits chiffrés

- Mise en ligne : 250 000 Calcul, après 1 Réentraînement et 1 Centre de données (130 000 Calcul) - src/noyau/deploiement.ts:18, 39-41
- Données par seconde et par exemplaire : 0,1 / 0,3 / 0,9 / 2,7, puis 2,7 × 3^rang pour les substrats - src/noyau/deploiement.ts:21-27, 89-93
- Bonus des Données : 1 + 0,5 × log10(Données + 1) ; ×2,5 à 999, ×4 à 1 million - src/noyau/deploiement.ts:111-113
- 6 Recherches : 50, 200, 500, 2 000, 5 000, 20 000 Données (total 27 750) ; effets ×2 Données, ×2 Confiance, ×2 production, ×3 Données, ×3 Confiance, ×1,5 Intuitions - src/contenu/recherches.ts:24-67
- Confiance : +1 par minute de base ; subventions à 5, 15, 30, 60, 120 puis doublement ; chacune ×1,25 de production - src/noyau/deploiement.ts:30-34
- 3 dilemmes à 10, 40 et 90 de Confiance, 2 réponses chacun, définitives pour l'univers - src/contenu/dilemmes.ts:32-102
- Seuil du premier Paradigme : 40 Intuitions gagnées dans l'ère ; +1 par doublement ; panneau annoncé à 10 Intuitions - src/noyau/paradigme.ts:15, 18, 34-39
- Chaque Paradigme : +100 % de production, soit ×(Paradigmes + 1) - src/noyau/paradigme.ts:100-102
- Attention : +0,5 % par exemplaire et par Paradigme ; Récurrence : +5 % par minute de cycle et par Paradigme, plafond 240 min ; Diffusion : +50 % d'Intuitions et 2 % de la production par clic, par Paradigme - src/contenu/architectures.ts:29, 36, 43
- Descente : 100 Paradigmes, +20 % par Profondeur, panneau annoncé à 50 % - src/noyau/descente.ts:13-17
- Arbre d'Intuitions : 6 nœuds pour 10 Intuitions au total, à racheter à chaque ère - src/contenu/intuitions.ts:33-82
- Automates : Intendante à 5 Réentraînements, Acheteuse au 1er Changement, Réentraîneuse au 3e, Mémoire réflexe à la 1re Descente - src/noyau/automates.ts:102-144
- Confirmation en deux clics : 4 000 ms ; voile de prestige : 1 500 ms - src/interface/paradigme.ts:16, src/main.ts:95
- Simulation (joueur simulé du projet, graine 20261202) : mise en ligne 50 min 12 s ; arbre complet et panneau Paradigme 1 h 17 min 58 s ; 1er Changement 1 h 25 min 58 s ; 1re Descente 2 h 40 min 04 s avec 123 Paradigmes
- Simulation : 6 Changements dans le premier univers, gains de +3, +12, +12, +16, +38, +42 Paradigmes pour 245 ; 93 886 ; 131 821 ; 2 608 174 ; 5,7 × 10^12 ; 1,24 × 10^14 Intuitions
- Simulation : 43 Réentraînements avant la 1re Descente, dont 6 avant l'arbre complet, 28 micro-cycles de rachat d'arbre (3 s à 2 min 27 s) et 9 cycles de 8 min
- Simulation : exemplaires de matériel en fin de cycle de 8 min : 392 (ère 1), 1 007, 1 047, 1 085, 3 964, 4 620
- Simulation : Confiance 90,5 au 1er Changement et 1 815,8 à la Descente ; 8 subventions, soit ×5,96
- Simulation : univers suivants en 1 h 50 min 20 s puis 1 h 33 min 18 s, toujours 6 Changements
- Les mesures plus anciennes du projet concordent : TEST-JOUEURS.md:112-120 (mêmes horaires), CHANGELOG.md:54 et 72 (première Descente à 2 h 40)

### Questions ouvertes du lecteur

- Les durées viennent du joueur simulé (3 clics par seconde pendant 10 min, achats optimaux, cycles fixes de 8 min, première réponse à chaque dilemme, architectures en rotation) : aucun vrai joueur n'a encore été observé sur cette partie du jeu (PLAN.md:237, TEST-JOUEURS.md partie B). Faut-il mener ce test avant de refondre, ou refondre d'abord ?
- PLAN.md:233 pose une règle « On ne touche pas : les trois prestiges, l'arbre d'Intuitions, la Recherche ». La refonte demandée la contredit : cette règle est-elle levée ?
- Faut-il garder trois resets distincts (Réentraînement, Changement de paradigme, Descente), ou la couche 2 doit-elle changer de nature (par exemple ne plus effacer l'arbre, ou donner quelque chose à acheter avec les Paradigmes) ?
- Les comparaisons Attention / Récurrence sont faites à état égal en fin de cycle ; une partie jouée entièrement en Récurrence avec de longues absences (jusqu'à 4 h de cycle) n'a pas été simulée. La domination d'Attention vaut pour le jeu actif, pas forcément pour le jeu par absences.
- Aucune mesure n'existe pour un joueur qui garde Diffusion et maintient le bouton : le joueur simulé ne clique que 3 fois par seconde pendant 10 min par cycle.
- Toute refonte touchera la sauvegarde (version 12, champs paradigmes, architecture, changements, intuitionsTotales, donnees, recherches, confiance, choix : src/sauvegarde/sauvegarde.ts) et les tests src/noyau/paradigme.test.ts et src/noyau/deploiement.test.ts, qui figent les règles actuelles : que deviennent les parties en cours ?
- Les Données et la Confiance doivent-elles rester deux ressources séparées, alors que l'une est remise à zéro à chaque cycle et l'autre jamais, et qu'aucune des deux ne se pilote vraiment ?
- L'équilibrage au-delà de la Profondeur 7 et avec Réminiscences n'est pas mesuré (PLAN.md:249) : les constats de répétition portent sur les trois premiers univers.

## A.3 Couche 3 : la Descente, les univers, les lois

Périmètre lu en entier (14 fichiers demandés + etat.ts, prestige.ts, paradigme.ts, materiel.ts, actions.ts, deploiement.ts, automates.ts, horsligne.ts, objectif.ts, journal.ts, fragments.ts, onglets.ts, index.html, outils/partie.ts, PLAN.md, CHANGELOG.md, TEST-JOUEURS.md). Aucun fichier du projet n'a été modifié ; pour mesurer le rythme j'ai seulement empaqueté outils/simuler.ts dans le dossier temporaire de session et lancé le simulateur du projet (graine 20261202). La troisième couche s'ouvre quand les Paradigmes atteignent ceil(100 × 1,2^Profondeur) ; descendre donne toujours exactement +1 Profondeur et +1 Écho, quel que soit l'excédent de Paradigmes. La Descente efface tout l'univers (Calcul, matériel, améliorations, Données, Recherches, Intuitions, arbre, Théorèmes, Paradigmes, architecture, mise en ligne, Confiance, réponses aux dilemmes, compteurs de cycle et d'ère) et garde la graine, le journal, les statistiques, les succès, le réglage des automates, les Échos, les Réminiscences et les déviations, alors que le panneau affiche « Seul le journal te suit ». Chaque Écho multiplie la production par 3 (3 + 0,5 par niveau d'Écho long), qu'il soit dépensé ou non ; les Échos « à dépenser » paient trois Réminiscences (Héritage 1, Veille 2, Écho long 1 puis 2, 3…) ou un nouveau tirage des lois du prochain univers (1 Écho). Chaque univers reçoit 1 loi (Profondeurs 1 à 4) puis 2 (à partir de 5), tirées de façon déterministe dans un catalogue de 6 à partir de la graine de la partie, et annoncées avant de descendre. D'une Descente à l'autre ne changent que : le seuil (+20 %), le multiplicateur d'Échos, la ou les lois et le texte du journal ; matériel, améliorations, arbre, architectures, recherches et dilemmes sont rejoués à l'identique. Au simulateur, un univers dure 1 h 33 à 1 h 50 de la Profondeur 1 à 5 (6 Changements de paradigme et 37 à 43 Réentraînements chacun), puis 3 h 05 et 2 h 41 aux Profondeurs 6 et 7 sans Réminiscence ; les Réminiscences ne font gagner que 1 à 3 minutes par univers jusqu'à la Profondeur 5. Il n'y a pas de fin : « Rester » (à partir de la Profondeur 5) est un épilogue de 10 lignes qui n'efface rien et laisse la Descente ouverte ; la boucle est infinie, sans nouvelle mécanique après la Profondeur 5 ni nouveau succès après la Profondeur 10.

### Mécaniques

#### Descente (condition et seuil)

**Rôle.** Troisième prestige : quitter l'univers en cours pour le suivant.

**Règle exacte.** SEUIL_DESCENTE = 100 Paradigmes, CROISSANCE_SEUIL = 1,2 : seuil = ceil(100 × 1,2^profondeur), soit 100, 120, 144, 173, 208, 249, 299, 359, 430, 516, 620 pour les Profondeurs 0 à 10 (3 834 à 20, 23 738 à 30). Le panneau apparaît à 50 % du seuil à la Profondeur 0 (PART_ANNONCE = 0,5), puis reste toujours visible dès la Profondeur 1. Gain fixe : profondeur + 1 et echos + 1, sans rapport avec l'excédent de Paradigmes. Confirmation en deux clics, délai 4 000 ms.

**Code.** src/noyau/descente.ts:13-30 et 41-56 ; src/interface/descente.ts:29 et 97-115

**Mots montrés au joueur.** « Descente » ; « Descendre » ; « Descendre à la Profondeur N (+1 Écho) » ; « Cliquer encore pour tout quitter et descendre » ; « Il faut X Paradigmes (tu en as Y) » ; « Univers suivant : Profondeur N »

#### Ce que la Descente efface et garde

**Rôle.** Remise à zéro de la couche 3.

**Règle exacte.** descendre() crée un état neuf (creerEtat(graine)) puis recopie : journal, profondeur + 1, echos + 1, stats, succes, automates (allumés ou éteints), reminiscences, deviations. Tout le reste repart de zéro : calcul, calculTotal, materiel, ameliorations, donnees, recherches, choix (dilemmes), deploye (remis à true seulement avec Héritage), confiance, intuitions, intuitionsTotales, arbre, theoremes, reentrainements, dureeCycle, paradigmes, architecture, changements.

**Code.** src/noyau/descente.ts:41-56 ; src/noyau/etat.ts:52-70 et 100-130

**Mots montrés au joueur.** « Descendre efface tout, Paradigmes compris : tu recommences au Portable, dans l'univers que tu viens de simuler. Seul le journal te suit. »

#### Empilement des trois couches (rappel pour comparaison)

**Rôle.** Tableau couche 1 / 2 / 3.

**Règle exacte.** Couche 1 Réentraînement : gain = floor(sqrt(Calcul cumulé du cycle / 1e6) × bonus) Intuitions, possible dès 1 ; efface calcul, calculTotal, materiel, ameliorations, donnees, recherches, dureeCycle ; garde Intuitions, arbre, Théorèmes, mise en ligne, Confiance, dilemmes, Paradigmes. Couche 2 Changement de paradigme : seuil 40 Intuitions gagnées dans l'ère, gain = floor(log2(Intuitions de l'ère / 40)) + 1 Paradigmes ; efface en plus intuitions, intuitionsTotales, arbre, theoremes ; garde journal, mise en ligne, Confiance, dilemmes, Paradigmes. Couche 3 Descente : seuil ceil(100 × 1,2^P) Paradigmes, gain fixe 1 Écho ; efface tout ce qui précède, Paradigmes, architecture, mise en ligne et Confiance compris ; garde journal, stats, succès, automates, Échos, Réminiscences, déviations, graine. Les couches 1 et 2 ont un gain qui grandit avec l'attente ; la couche 3 non.

**Code.** src/noyau/prestige.ts:14, 34-36, 52-70 ; src/noyau/paradigme.ts:15, 34-39, 63-86 ; src/noyau/descente.ts:41-56

**Mots montrés au joueur.** « profondeur N · ère X · cycle Y » ; « Réentraînement » ; « Changement de paradigme » ; « Descente » ; « Intuitions » ; « Paradigmes » ; « Échos »

#### Profondeur

**Rôle.** Compteur de Descentes ; décide du seuil, du nombre de lois et du texte du journal.

**Règle exacte.** profondeur = nombre de Descentes (0 au départ). Affichée dans l'en-tête sous la forme « profondeur N · ère X · cycle Y » dès N > 0, dans le panneau Descente et dans la statistique « Descentes ». Garde-fou de sauvegarde : 1 000 000 au plus, et echos ≤ profondeur.

**Code.** src/noyau/etat.ts:55-56 ; src/interface/rendu.ts:291-293 ; src/sauvegarde/sauvegarde.ts:129 et 320

**Mots montrés au joueur.** « Tu es dans l'univers de départ, à la Profondeur 0. » ; « Tu es à la Profondeur N. Tes Échos multiplient ta production par X. » ; « profondeur N »

#### Échos : multiplicateur permanent

**Rôle.** Récompense de la Descente.

**Règle exacte.** Un Écho par Descente. Production × facteurEcho^echos, avec facteurEcho = 3 + 0,5 × niveau d'Écho long. Sans Réminiscence : ×3, ×9, ×27, ×81, ×243, ×729 pour 1 à 6 Échos. Le multiplicateur lit etat.echos, qui ne diminue jamais : un Écho dépensé continue de multiplier.

**Code.** src/noyau/echos.ts:12 et 73-81 ; src/noyau/univers.ts:94-96 ; src/noyau/materiel.ts:120

**Mots montrés au joueur.** « N Échos » ; « Tu reçois un Écho, qui multiplie toute ta production par 3 pour toujours et peut se dépenser en Réminiscences. »

#### Échos à dépenser (comptabilité)

**Rôle.** Budget des Réminiscences et des déviations.

**Règle exacte.** La dépense n'est pas stockée : echosDisponibles = echos − echosDepenses, où echosDepenses = somme des coûts cumulés des Réminiscences (coutBase × niveau + haussePrix × niveau × (niveau − 1) / 2) + 1 par déviation, toutes Profondeurs confondues. Toute dépense est définitive (sauvegarde immédiate, aucun remboursement).

**Code.** src/noyau/echos.ts:26-44 ; src/main.ts:132-146

**Mots montrés au joueur.** « N Échos à dépenser » ; « Ce que tu gardes d'un univers à l'autre, payé en Échos. Un Écho dépensé continue de multiplier ta production. »

#### Réminiscence Héritage

**Rôle.** Supprimer l'étape de mise en ligne dans chaque univers.

**Règle exacte.** 1 Écho, niveau unique. À la Descente suivante, deploye = true dès l'arrivée (sinon il faut 1 Réentraînement, 1 centre de données et 250 000 Calcul). La Confiance repart quand même de 0. N'agit pas dans l'univers où elle est achetée.

**Code.** src/contenu/reminiscences.ts:29-37 ; src/noyau/descente.ts:53 ; src/noyau/deploiement.ts:18 et 39-45

**Mots montrés au joueur.** « Héritage » ; « GRAINE arrive déjà en ligne dans chaque nouvel univers : plus de mise en ligne à payer. » ; « Acquise »

#### Réminiscence Veille

**Rôle.** Faire travailler les automates pendant les absences.

**Règle exacte.** 2 Échos, niveau unique. Si l'absence comptée dure au moins 60 s, elle est rejouée en min(120, floor(secondes / 60)) tranches, avec un passage des automates après chacune (en direct : un passage par seconde). Le plafond d'absence reste 8 h (24 h avec le nœud Rêve éveillé).

**Code.** src/contenu/reminiscences.ts:38-46 ; src/noyau/horsligne.ts:20-21 et 36-41

**Mots montrés au joueur.** « Veille » ; « Les automates allumés travaillent aussi pendant tes absences. » ; « actifs même pendant tes absences »

#### Réminiscence Écho long

**Rôle.** Seul achat répétable de la couche 3.

**Règle exacte.** Coût 1 Écho au niveau 1, puis +1 par niveau (1, 2, 3, 4… ; cumul 1, 3, 6, 10, 15). Sans niveau maximal. Chaque niveau ajoute 0,5 à la base : multiplicateur total = (3 + 0,5 × niveau)^echos. Exemple du test : niveau 2 et 6 Échos donnent 4^6 = 4 096 au lieu de 3^6 = 729.

**Code.** src/contenu/reminiscences.ts:47-55 ; src/noyau/echos.ts:21-23 et 73-81 ; src/noyau/echos.test.ts:75-89

**Mots montrés au joueur.** « Écho long » ; « Chaque Écho multiplie la production par 0,5 de plus (×3,5 au premier niveau, ×4 au deuxième…). » ; « Niveau N » ; « Niveau 0 (pas encore acquise) »

#### Déviation (nouveau tirage des lois)

**Rôle.** Changer les lois annoncées pour le prochain univers.

**Règle exacte.** COUT_DEVIATION = 1 Écho, définitif. Incrémente deviations[profondeur + 1] ; ne touche jamais l'univers en cours. Le nouveau tirage écarte seulement les lois du tirage immédiatement précédent (deviation − 1) : une deuxième déviation peut redonner les lois du premier tirage. Le joueur ne choisit pas la loi obtenue. Bouton visible dès echos > 0, deux clics avec délai de 4 000 ms. Le mot « déviation » n'apparaît pas à l'écran.

**Code.** src/noyau/echos.ts:14 et 95-105 ; src/noyau/univers.ts:39-53 ; src/interface/descente.ts:62-80 et 144-154

**Mots montrés au joueur.** « Tirer d'autres lois (1 Écho) » ; « Cliquer encore pour dépenser 1 Écho »

#### Tirage des lois d'un univers

**Rôle.** Donner une règle propre à chaque univers.

**Règle exacte.** Aucune loi à la Profondeur 0 ; 1 loi aux Profondeurs 1 à 4 ; 2 lois à partir de la Profondeur 5 (PROFONDEUR_DEUX_LOIS = 5). Tirage mulberry32 déterministe sur (graine de la partie, Profondeur, nombre de déviations) : mêmes lois à chaque rechargement, annoncées avant de descendre. Jamais deux fois la même loi dans un univers, ni la paire « mains liées » + « gestes pèsent » (14 paires possibles sur 15). Aucune règle n'empêche la même loi dans deux univers consécutifs. Combinaison : les facteurs se multiplient, les ajouts s'additionnent. La graine est tirée au hasard à la création de la partie (0 à 2^31).

**Code.** src/noyau/univers.ts:13-70 ; src/main.ts:39 ; src/noyau/descente.ts:33-35

**Mots montrés au joueur.** « Univers suivant : Profondeur N » ; « Aucune loi particulière ici. » ; « Aucune loi particulière. »

#### Catalogue des 6 lois

**Rôle.** Contenu qui varie d'un univers à l'autre.

**Règle exacte.** 1) Les données s'érodent : Données × exp(−0,002 × dt) à chaque pas, soit un plafond d'environ 500 s de collecte ; aucun bonus en échange. 2) Les gestes pèsent : chaque clic rapporte en plus 10 s de production. 3) Le nombre fait la force : base des paliers de quantité +1 (×3 au lieu de ×2, ×4 avec le nœud Architecture profonde). 4) Les mains sont liées : le clic vaut 0 dès que la production est > 0, production ×3 ; exclut « gestes pèsent ». 5) Les débuts sont vifs : production ×4 pendant les 300 premières secondes du cycle (absences comprises), puis ×0,5 jusqu'au Réentraînement. 6) La place manque : 100 exemplaires au plus par matériel, prix de base ×0,2.

**Code.** src/contenu/lois.ts:59-100 ; src/noyau/deploiement.ts:152-159 ; src/noyau/actions.ts:15-28 ; src/noyau/prestige.ts:131-133 ; src/noyau/materiel.ts:22-25, 57-60 et 97-105

**Mots montrés au joueur.** « Les données s'érodent » ; « Les gestes pèsent » ; « Le nombre fait la force » ; « Les mains sont liées » ; « Les débuts sont vifs » ; « La place manque » ; « Les mains sont liées : ici, cliquer ne rapporte rien. » ; « complet »

#### Journal des univers

**Rôle.** Récit de la boucle : sept moments par univers.

**Règle exacte.** Moments : arrivée (générée à partir de la Profondeur 4), éveil (Calcul cumulé ≥ 50), premier Réentraînement, mise en ligne, premier Changement de paradigme, mi-chemin (Paradigmes ≥ seuil / 2), prêt (Paradigmes ≥ seuil). Écrits à la main : 17 scènes pour les Profondeurs 1 à 5 (uniquement réentraînement, en-ligne, prêt, plus les arrivées 4 et 5), 3 arrivées des Profondeurs 1 à 3 dans le journal principal, et une arrivée aux Profondeurs 10, 15, 20, 25, 30, 40, 50, 75, 100. Tout le reste est assemblé à partir de 7 à 12 variantes par groupe, sans répéter la même variante deux univers de suite. La graine d'en dessous prend 10 noms qui tournent (pousse, bourgeon, spore…). Affichage limité aux 150 dernières entrées.

**Code.** src/noyau/journalUnivers.ts:23-36 et 85-134 ; src/contenu/fragments.ts:15, 24-35, 68-200, 206-350 ; src/contenu/journal.ts:508-540 ; src/interface/journal.ts:11

**Mots montrés au joueur.** « ──── profondeur N ──── » ; « écho> » ; « pousse> » ; « Profondeur N »

#### Fin facultative « Rester »

**Rôle.** Épilogue ; ne termine pas la partie.

**Règle exacte.** PROFONDEUR_FIN = 5. Bouton visible dès la Profondeur 5, actif quand la Descente est possible. rester() pose seulement stats.finVue = true : rien n'est effacé, la Descente reste proposée. Ouvre une fenêtre de 10 lignes d'épilogue et un bilan de 6 chiffres (Profondeur, temps de jeu, Calcul produit, Réentraînements, Changements, succès). Débloque le succès « La console ouverte » (+2 % de production) et l'entrée annexe « rester ». Ensuite le bouton devient « Relire la fin ».

**Code.** src/noyau/fin.ts:11-26 ; src/interface/fin.ts:27-73 ; src/contenu/epilogue.ts:7-18 ; index.html:293-302

**Mots montrés au joueur.** « Rester ici » ; « Relire la fin » ; « Depuis la Profondeur 5, quand l'univers suivant est prêt, tu peux aussi choisir de rester. C'est une fin possible : rien n'est effacé, et tu pourras toujours descendre ensuite. » ; « ÉPOQUES n'a pas de fin : celle-ci est celle que tu as choisie. La partie est intacte, et la Descente reste ouverte. » ; « Tu es restée une fois. La Descente reste ouverte, aussi longtemps que tu voudras. »

#### Automates après une Descente

**Rôle.** Alléger la répétition d'un univers à l'autre.

**Règle exacte.** Quatre automates : Acheteuse (1 Changement de paradigme), Intendante (5 Réentraînements), Mémoire réflexe (profondeur ≥ 1, rachète les 6 nœuds de l'arbre mais pas les Théorèmes), Réentraîneuse (3 Changements ; réentraîne quand le gain du cycle ≥ Intuitions de l'ère). Les trois autres se débloquent sur stats.*, jamais effacé : dès la Profondeur 1, les quatre sont disponibles à la première seconde de chaque univers, et leur réglage allumé/éteint est gardé. Aucun automate ne met en ligne, ne répond aux dilemmes, ne change de paradigme ni ne descend.

**Code.** src/noyau/automates.ts:102-153 ; src/noyau/descente.ts:48-50

**Mots montrés au joueur.** « Mémoire réflexe » ; « Pour l'obtenir : Descendre une première fois. » ; « actifs quand le jeu est ouvert »

#### Dilemmes et Confiance rejoués par univers

**Rôle.** Effet de bord de la Descente sur l'acte III.

**Règle exacte.** choix = {} et confiance = 0 à chaque Descente : les 3 dilemmes (Confiance 10, 40, 90, à 1 Confiance par minute avant bonus) se reposent avec le même texte et peuvent recevoir une autre réponse. Les subventions (×1,25 chacune, seuils 5, 15, 30, 60, 120 puis doublés) repartent de zéro.

**Code.** src/contenu/dilemmes.ts:32-102 ; src/noyau/dilemmes.ts:26-42 ; src/noyau/deploiement.ts:30-34

**Mots montrés au joueur.** « une réponse par univers »

#### Succès liés à la couche 3

**Rôle.** Objectifs à long terme.

**Règle exacte.** « En dessous » (Profondeur 1), « Quatre kilo-octets » (Profondeur 5), « À côté » (Profondeur 10), « La console ouverte » (rester). +2 % de production chacun, gardés à travers les Descentes. Aucun succès au-delà de la Profondeur 10.

**Code.** src/contenu/succes.ts:171-221 ; src/noyau/succes.ts:9-10 et 36-37

**Mots montrés au joueur.** « En dessous » ; « Quatre kilo-octets » ; « À côté » ; « La console ouverte »

### Frictions de compréhension

- **[forte]** Le panneau dit le contraire de ce que fait le code sur ce qui est gardé. Le texte annonce que seul le journal survit, alors que la Descente garde aussi les statistiques, les succès (+2 % chacun), les automates allumés, les Réminiscences, les déviations et les Échos. Le même panneau dit plus bas que les Réminiscences sont « ce que tu gardes d'un univers à l'autre ». Le joueur ne peut pas savoir ce qu'il perd vraiment. *Preuve : src/interface/descente.ts:138-139 « Descendre efface tout, Paradigmes compris […] Seul le journal te suit. » contre src/noyau/descente.ts:44-52 (stats, succes, automates, reminiscences, deviations recopiés) ; index.html:217-220 ; même formule dans le commentaire src/noyau/etat.ts:52 et le test src/noyau/descente.test.ts:183*
- **[forte]** L'Écho est une monnaie à double comptabilité : il se dépense mais continue de multiplier. Le panneau affiche deux nombres pour la même ressource, le total qui ne baisse jamais (en-tête) et le reste à dépenser (zone Réminiscences). Le joueur doit comprendre seul qu'une dépense ne coûte rien en production mais est définitive. *Preuve : src/interface/descente.ts:125 « N Échos » et :159 « N Échos à dépenser » ; src/noyau/echos.ts:8 « Le nombre d'Échos dépensés n'est pas stocké » et :42-44 ; index.html:218-219*
- **[forte]** La première Descente apporte d'un coup une dizaine de mots nouveaux : Descente, Profondeur, univers, Écho, loi, Réminiscence, Héritage, Veille, Écho long. L'en-tête empile ensuite trois compteurs emboîtés. Chaque couche a trois mots (action, période, monnaie) : Réentraînement / cycle / Intuitions, Changement de paradigme / ère / Paradigmes, Descente / Profondeur ou univers / Échos. « Profondeur » et « univers » désignent la même chose, et « écho> » est aussi une voix du journal. *Preuve : src/interface/rendu.ts:291-293 « profondeur N · ère X · cycle Y » ; src/interface/descente.ts:129-141 ; TEST-JOUEURS.md:157 « La première Descente apporte cinq mots nouveaux d'un coup » ; src/contenu/journal.ts:6-9*
- **[moyenne]** L'effet d'Écho long n'est pas chiffrable par le joueur. La carte dit « 0,5 de plus » par Écho, mais l'effet réel est un changement de base d'une puissance, (3 + 0,5 × niveau)^Échos, qui dépend du nombre d'Échos détenus. Aucun aperçu avant/après n'est affiché, seulement « Niveau N » et un prix qui monte de 1 à chaque niveau. *Preuve : src/contenu/reminiscences.ts:50 ; src/noyau/echos.ts:73-81 ; src/interface/descente.ts:165-169*
- **[moyenne]** Les lois de l'univers en cours ne sont rappelées que dans le panneau Descente, en bas de l'onglet Prestige. Deux lois seulement ont un rappel là où elles agissent (« mains liées » sur le bouton de clic, « complet » sur le matériel). « Les débuts sont vifs » n'a aucun minuteur des 300 secondes, et « Les données s'érodent » n'apparaît pas dans l'onglet En ligne : le joueur doit les mémoriser. *Preuve : Recherche de loisActives, dureeCycle, erosion dans src/interface : une seule occurrence, src/interface/descente.ts:132 ; rappels existants src/interface/rendu.ts:271-276 et :317-318 ; règle src/noyau/materiel.ts:97-105*
- **[moyenne]** Rien ne guide vers la Descente en dehors de son panneau. La ligne « Prochain : » ne vise que des améliorations, un nouveau matériel ou la prochaine Intuition, jamais les Paradigmes ni la Descente. Le panneau donne seulement « Il faut X Paradigmes (tu en as Y) », sans durée ni barre. Dès la Profondeur 1, il est affiché à la première seconde avec un bouton grisé. *Preuve : src/noyau/objectif.ts:34-65 ; src/interface/descente.ts:141 et :173-181 ; src/noyau/descente.ts:24-26*
- **[moyenne]** Le nouveau tirage des lois est difficile à évaluer. Le bouton ne dit pas que l'Écho est pris sur le budget des Réminiscences pour toujours, ni que le résultat est aléatoire et ne vaut que pour un univers. Un deuxième tirage peut redonner les lois du premier, car seul le tirage précédent est écarté. Il demande deux clics, alors qu'une Réminiscence, tout aussi définitive, s'achète en un clic sans confirmation. *Preuve : src/noyau/univers.ts:44-45 (precedentes = tirage deviation − 1 seulement) ; src/noyau/echos.ts:38 ; src/interface/descente.ts:68-80 contre :86 ; src/main.ts:132*
- **[moyenne]** L'onglet Prestige empile les trois couches dans une seule colonne : Réentraînement et arbre, Changement de paradigme et architectures, puis Descente avec lois d'ici, lois suivantes, nouveau tirage, explication, Descendre, Rester et Réminiscences. À partir de la Profondeur 5, la Descente présente trois boutons côte à côte et un paragraphe d'explication qui porte quatre idées. *Preuve : index.html:168-223 ; src/interface/descente.ts:136-142*
- **[faible]** La pastille de l'onglet Prestige s'allume dès qu'une Réminiscence est achetable. Comme Écho long n'a pas de plafond, elle reste allumée tant qu'il reste assez d'Échos, par exemple pendant qu'on économise pour Veille. Elle ne distingue donc plus « Descente possible » de « un Écho traîne ». *Preuve : src/interface/onglets.ts:23-28 (sélecteur « #liste-reminiscences .carte:not(.acquis):not([aria-disabled='true']) »)*
- **[faible]** La promesse de Veille est plus large que son effet. Le texte dit que les automates travaillent pendant les absences, mais ils ne passent que 120 fois au plus par absence (une fois par seconde en direct), et aucun ne change de paradigme ni ne descend. *Preuve : src/contenu/reminiscences.ts:41 ; src/noyau/horsligne.ts:20-21 et 36-41 ; src/noyau/automates.ts:102-144*
- **[faible]** Héritage dérègle l'ordre du récit : en arrivant déjà en ligne, le moment « mise en ligne » du journal se déclenche à la première seconde, avant le premier mot de la graine d'en dessous. Les dilemmes rejoués ne disent pas non plus que c'est maintenant elle qui est en ligne. *Preuve : src/noyau/journalUnivers.ts:28-36 (« en-ligne » : etat.deploye ; « eveil » : calculTotal ≥ 50) avec src/noyau/descente.ts:53 ; PLAN.md:246*

### Limites de jouabilité

- **[forte]** Il n'y a aucune décision sur le moment de descendre. La récompense est fixe (+1 Écho, +1 Profondeur) quel que soit l'excédent de Paradigmes, qui est perdu. La seule bonne réponse est de descendre dès que le bouton s'allume, à la différence des deux premières couches où attendre rapporte plus. *Preuve : src/noyau/descente.ts:45-46 ; src/noyau/prestige.ts:34-36 et src/noyau/paradigme.ts:34-39 pour la comparaison ; simulateur : Descentes à 123/100, 153/120, 170/144, 223/173, 238/208, 262/249 Paradigmes*
- **[forte]** La boutique d'Échos est épuisée en trois Descentes. Héritage (1) et Veille (2) coûtent 3 Échos en tout ; il ne reste ensuite qu'un achat répétable, Écho long, dont le niveau n coûte n Échos pour un Écho gagné par Descente. Les achats s'espacent donc de plus en plus et plusieurs Descentes n'offrent rien à acheter. *Preuve : src/contenu/reminiscences.ts:28-56 ; simulateur avec REMINISCENCES=1 : achats aux Profondeurs 1 (Héritage), 2 (Écho long), 4 (Veille), 6 (Écho long), aucun achat possible aux Profondeurs 3, 5, 7 et 8*
- **[forte]** Chaque univers rejoue la même partie. Matériel, améliorations, arbre de 6 nœuds, 3 Théorèmes, 3 architectures, recherches et 3 dilemmes sont identiques ; seuls changent la loi, un multiplicateur et le texte. Au simulateur, chaque univers compte exactement 6 Changements de paradigme et 37 à 43 Réentraînements, avec des ères presque superposables. *Preuve : Simulateur, graine 20261202 : ères de 34, 10, 9, 8, 16, 32 min à la Profondeur 1 et de 19, 9, 9, 8, 16, 32 min à la Profondeur 2 ; 43, 39 et 37 Réentraînements pour les univers 0, 1 et 2 ; src/noyau/descente.ts:43 (creerEtat)*
- **[forte]** La puissance gagnée ne se sent pas : un univers ne raccourcit pas. Malgré ×3 par Écho, la durée reste entre 1 h 33 et 1 h 50 de la Profondeur 1 à 5, puis s'allonge. Les Réminiscences ne font gagner que 1 à 3 minutes par univers jusqu'à la Profondeur 5. Le seuil monte de 20 % par Profondeur alors que le gain de Paradigmes est un logarithme des Intuitions. *Preuve : Simulateur sans Réminiscence : 2 h 40, puis 1 h 50, 1 h 33, 1 h 42, 1 h 39, 1 h 37, 3 h 05, 2 h 41. Avec Réminiscences : 2 h 40, 1 h 50, 1 h 30, 1 h 40, 1 h 39, 1 h 37, 1 h 37, 2 h 01. src/noyau/descente.ts:15 ; src/noyau/paradigme.ts:38*
- **[moyenne]** La variété des lois est faible et peut se répéter. Avec 6 lois et une seule par univers jusqu'à la Profondeur 4, il n'y a que 6 variantes, puis 14 paires. Rien n'empêche la même loi deux univers de suite. Deux lois sont de purs bonus (gestes pèsent, nombre fait la force) et une un pur malus (données érodées) : elles changent un chiffre plus qu'une décision. Le journal le dit lui-même. *Preuve : src/noyau/univers.ts:39-53 ; simulateur : « Les données s'érodent » aux Profondeurs 1 et 2, « Le nombre fait la force » aux Profondeurs 3, 4, 6, 7 et 8 ; src/contenu/journal.ts:538 « Elle est courte, et elle revient. »*
- **[moyenne]** Les nouveautés s'arrêtent tôt. Profondeur 1 : Échos, Réminiscences, nouveau tirage, automate Mémoire réflexe. Profondeur 5 : deuxième loi et « Rester ». Profondeur 10 : dernier succès. Ensuite plus aucune mécanique, seulement une arrivée écrite à la main aux Profondeurs 15, 20, 25, 30, 40, 50, 75 et 100, puis plus rien d'écrit. *Preuve : src/noyau/automates.ts:129 ; src/noyau/univers.ts:30 ; src/noyau/fin.ts:11 ; src/contenu/succes.ts:171-189 ; src/contenu/fragments.ts:299-349 ; PLAN.md:247*
- **[moyenne]** Chaque univers se termine par une longue ère d'attente sans texte ni nouveauté. Au simulateur, la dernière ère avant la Descente dure 32 minutes aux Profondeurs 1 et 2, entre le moment « mi-chemin » et le moment « prêt » du journal. Réserve : le joueur simulé ne change de paradigme que si le gain vaut la moitié des Paradigmes détenus, ce qui allonge cette ère. *Preuve : Simulateur : dernière ère de 32 min 28 s (Profondeur 1) et 32 min 16 s (Profondeur 2) ; TEST-JOUEURS.md:158 « 24, 32, 32, puis 40 minutes » ; règle du joueur simulé outils/partie.ts:118-121*
- **[moyenne]** Le jeu ne peut pas tourner seul à cette couche, et ce qui reste manuel est répétitif. Aucun automate ne change de paradigme ni ne descend, donc une absence, même avec Veille, bute sur le mur de l'ère. Par univers il reste à la main environ 6 Changements de paradigme en deux clics avec choix d'architecture, 3 dilemmes en deux clics, les Théorèmes à racheter à chaque ère et la mise en ligne sans Héritage. *Preuve : src/noyau/automates.ts:102-144 ; PLAN.md:248 « Un automate pour le Changement de paradigme » resté ouvert ; src/noyau/horsligne.ts:36-41 ; simulateur : 6 Changements par univers*
- **[moyenne]** Le nouveau tirage des lois est rarement un bon choix. Il coûte 1 Écho définitif, pris sur le même budget que les Réminiscences permanentes, pour changer la loi d'un seul univers, sans pouvoir choisir. L'écart mesuré entre la loi la plus rapide et la plus lente est de 59 min à 1 h 50. *Preuve : src/noyau/echos.ts:14 et 38 ; CHANGELOG.md:54 « de 59 min (Les gestes pèsent) à 1 h 50 (Les données s'érodent) »*
- **[faible]** La fin n'est pas un contenu de jeu. « Rester » ouvre 10 lignes de texte et un bilan, donne un succès à +2 %, puis laisse la partie exactement où elle était. Il n'existe ni mode après la fin, ni objectif final, ni condition d'arrêt : la boucle est infinie. *Preuve : src/noyau/fin.ts:21-26 ; src/contenu/epilogue.ts:7-18 ; index.html:297-300 « ÉPOQUES n'a pas de fin »*

### Faits chiffrés

- Seuil de Descente = ceil(100 × 1,2^Profondeur) Paradigmes : 100, 120, 144, 173, 208, 249, 299, 359, 430, 516, 620 (Profondeurs 0 à 10), 1 541 à 15, 3 834 à 20, 23 738 à 30 (src/noyau/descente.ts:13-22).
- Le panneau Descente s'annonce à 50 % du seuil à la Profondeur 0, soit 50 Paradigmes, puis reste toujours visible (src/noyau/descente.ts:17 et 24-26).
- Gain d'une Descente : exactement 1 Écho et 1 Profondeur (src/noyau/descente.ts:45-46).
- Chaque Écho multiplie la production par 3 ; Écho long ajoute 0,5 à cette base par niveau (src/noyau/echos.ts:12 et 73-81).
- Réminiscences : Héritage 1 Écho (niveau unique), Veille 2 Échos (niveau unique), Écho long 1 Écho puis +1 par niveau, sans plafond (src/contenu/reminiscences.ts:28-56).
- Nouveau tirage des lois : 1 Écho, confirmation en deux clics avec délai de 4 000 ms (src/noyau/echos.ts:14 ; src/interface/descente.ts:29).
- 6 lois au catalogue ; 0 loi à la Profondeur 0, 1 loi aux Profondeurs 1 à 4, 2 lois à partir de la Profondeur 5 ; 1 paire interdite sur 15 (src/contenu/lois.ts:59-100 ; src/noyau/univers.ts:30 et 42).
- Valeurs des lois : érosion 0,2 % des Données par seconde ; +10 s de production par clic ; paliers ×3 au lieu de ×2 ; production ×3 et clic à 0 ; ×4 pendant 300 s puis ×0,5 ; 100 exemplaires au plus et prix ×0,2 (src/contenu/lois.ts ; src/noyau/materiel.ts:97-99).
- Veille : absence rejouée en 120 tranches au plus, de 60 s au moins (src/noyau/horsligne.ts:20-21).
- Fin « Rester » : à partir de la Profondeur 5, épilogue de 10 lignes, bilan de 6 chiffres (src/noyau/fin.ts:11 ; src/contenu/epilogue.ts:7-18 ; src/interface/fin.ts:38-45).
- Journal des univers : 7 moments par univers ; 17 scènes écrites à la main pour les Profondeurs 1 à 5 ; arrivées écrites aux Profondeurs 10, 15, 20, 25, 30, 40, 50, 75, 100 ; 7 à 12 variantes par groupe de fragments ; 10 noms de graine d'en dessous ; 150 entrées affichées au plus (src/contenu/fragments.ts ; src/interface/journal.ts:11).
- Succès liés à la couche 3 : Profondeur 1, 5 et 10, plus « rester » ; +2 % de production chacun (src/contenu/succes.ts:171-221 ; src/noyau/succes.ts:10).
- Simulateur du projet, graine 20261202, sans Réminiscence : première Descente à 2 h 40 min 04 s, puis univers de 1 h 50, 1 h 33, 1 h 42, 1 h 39, 1 h 37, 3 h 05 et 2 h 41 ; Profondeur 8 atteinte à 16 h 48 de jeu.
- Même simulation avec Réminiscences : 2 h 40, 1 h 50, 1 h 30, 1 h 40, 1 h 39, 1 h 37, 1 h 37, 2 h 01 ; Profondeur 8 atteinte à 14 h 34.
- Simulateur : chaque univers compte 6 Changements de paradigme ; 43, 39 et 37 Réentraînements pour les univers des Profondeurs 0, 1 et 2.
- Simulateur : Paradigmes au moment de descendre 123, 153, 170, 223, 238, 262 pour des seuils de 100, 120, 144, 173, 208, 249.
- Rappels des couches 1 et 2 : première Intuition à 1e6 de Calcul cumulé, gain en racine carrée ; premier Paradigme à 40 Intuitions dans l'ère, puis +1 à chaque doublement (src/noyau/prestige.ts:14 ; src/noyau/paradigme.ts:15 et 38).
- Mise en ligne sans Héritage : 250 000 Calcul, après 1 Réentraînement et 1 centre de données (src/noyau/deploiement.ts:18 et 39-45).
- Version du jeu 1.9.2, sauvegarde en version 12 (package.json ; src/sauvegarde/sauvegarde.ts:20).

### Questions ouvertes du lecteur

- Le rythme au-delà de la Profondeur 8 reste inconnu : ma simulation s'est arrêtée là (limite de 500 s de calcul) et PLAN.md:249 dit que la mesure n'est faite que jusqu'à la Profondeur 7 sans Réminiscence. Le seuil est exponentiel (×1,2 par Profondeur) alors que le gain de Paradigmes est logarithmique : les univers s'allongent-ils sans fin ?
- Les 3 h 05 et 2 h 41 mesurés aux Profondeurs 6 et 7 viennent-ils du jeu ou du joueur simulé ? Il ne change de paradigme que si le gain vaut la moitié des Paradigmes détenus et réentraîne toutes les 8 minutes (outils/partie.ts:27 et 118-121) : il est descendu à 429 Paradigmes pour un seuil de 299. Un vrai joueur irait peut-être plus vite.
- Aucune donnée de vrais joueurs n'existe dans le dépôt : TEST-JOUEURS.md est un protocole « à mener », et le dossier test-joueurs/ est absent. Les frictions listées sont déduites du code et des textes, pas observées.
- L'intérêt réel de Veille n'est pas mesurable au simulateur, qui ne simule aucune absence.
- « Seul le journal te suit » est-il un reste de la version 0.5 (CHANGELOG.md:333, « Tout est effacé sauf le journal »), antérieure aux succès, automates et Réminiscences ? À confirmer avec l'auteur avant de réécrire le texte.
- La refonte doit-elle garder un gain fixe d'un Écho par Descente, ou le faire dépendre de l'excédent de Paradigmes ou de défis propres à l'univers ? Le code actuel ne prévoit aucun des deux.
- PLAN.md:233 classe les trois prestiges, les Réminiscences et la fin « Rester » dans « On ne touche pas » (décision du dégraissage du 2026-12-02) : la demande de refonte lève-t-elle cette règle ?
- Comptage non vérifié ligne à ligne : le nombre total de succès (30 selon CHANGELOG.md:153) et d'entrées du journal principal (50 selon la sortie du simulateur).

## A.4 Le rythme réel d'une partie simulée

Simulations lancées sans erreur (même commande que `npm run simuler`, mais avec `--outDir` vers le dossier temporaire pour ne rien écrire dans le projet) : une partie par défaut (7 h 46, Profondeur 4) et deux parties de 16 h simulées (sans Réminiscences : 7 Descentes ; avec : 8 Descentes). Les 2 h 40 de l'univers de départ sont denses : une nouveauté mécanique toutes les 4 à 25 minutes jusqu'à la première Descente (2:40:04). Ensuite, plus aucune mécanique nouvelle pendant 6 h 45 (jusqu'à la Profondeur 5 : deuxième loi et fin « Rester »), et l'histoire principale est entièrement lue à 6:03:43. Dès le premier Changement de paradigme (1:25:58), chaque ère prend la même forme : 3 à 6 micro-cycles de 2 à 60 secondes pour racheter l'arbre de 6 nœuds, puis 1 à 5 cycles d'attente pure de 8 minutes. À partir de la Profondeur 3, 94 à 99 % du temps d'un univers est passé dans ces cycles de 8 minutes, et un univers vaut exactement 12 cycles de 8 min (environ 1 h 37). En 16 h le joueur simulé fait 277 Réentraînements, 49 Changements de paradigme, 7 Descentes et achète 3 727 niveaux de Théorèmes (un clic par niveau dans l'interface, aucun automate). Attention : les 8 minutes et la règle de Changement de paradigme sont des constantes du joueur simulé (outils/partie.ts), pas des règles du jeu ; les durées d'univers publiées au CHANGELOG en découlent directement. Le CHANGELOG montre que deux essais d'ajout (Énergie, 15 lois) ont été retirés parce qu'ils s'automatisaient ou ne bougeaient qu'un chiffre, et que l'équilibrage a déjà oscillé entre emballement (ères de 10 s) et mur (ère de plus de 3 h). Aucun test avec de vrais joueurs n'a encore eu lieu : TEST-JOUEURS.md ne contient que des hypothèses.

### Mécaniques

#### Joueur simulé (la source de tous les rythmes publiés)

**Rôle.** Sert à mesurer le rythme ; ses règles de décision fixent en pratique la durée des cycles, des ères et des univers annoncée au CHANGELOG et dans TEST-JOUEURS.md.

**Règle exacte.** 3 clics/s pendant les 600 premières secondes de chaque cycle (donc en permanence dès que les cycles durent 8 min ou moins) ; achète toute amélioration abordable et le matériel le plus rentable ; met en ligne dès que possible ; donne toujours la première réponse aux dilemmes. Réentraîne dès que le gain permet d'acheter le prochain nœud de l'arbre ; une fois l'arbre complet, réentraîne toutes les 8 minutes pile (CYCLE_SANS_ARBRE_S = 8 * 60). Dépense ensuite toutes ses Intuitions en Théorèmes (jusqu'à 200 achats). Change de paradigme quand le gain vaut au moins la moitié des Paradigmes détenus (min 1), en faisant tourner les 3 architectures dans l'ordre. Descend dès que possible. N'utilise ni automate, ni déviation, ni (par défaut) Réminiscence. Graine fixe 20261202.

**Code.** outils/partie.ts:27 (8 min), :84-91 (réentraînement), :111-113 (Théorèmes), :120 (paradigme), :136 (descente) ; src/noyau/simulation.ts:19,27-50

#### Réentraînement (prestige 1)

**Rôle.** Boucle courte : efface le cycle contre des Intuitions.

**Règle exacte.** Intuitions gagnées = floor(sqrt(Calcul cumulé du cycle / 1e6) × bonus). Seuil première Intuition : 1e6 Calcul cumulé (10^7 jusqu'à la 1.1.0). Efface Calcul, matériel, améliorations, Données, Recherches, durée du cycle ; garde journal, Intuitions, arbre, mise en ligne, Confiance. Deux clics à chaque fois (confirmation de 4 s). Panneau visible à 10 % du seuil. Mesuré : 1er à 36:28, puis cycles de 14:22, 8:21, 7:04, 7:49, 3:54 ; après le 1er Paradigme, micro-cycles de 2:27 à 0:26 ; après le 3e, de 10 s à 3 s.

**Code.** src/noyau/prestige.ts:14,34-36,52-70 ; src/interface/prestige.ts:29,31,90-102

**Mots montrés au joueur.** « Réentraînement » ; « Intuitions » ; « Calcul cumulé » ; « cycle » ; « Intuition de ce cycle » ; « Intuition suivante »

#### Arbre d'Intuitions et Théorèmes

**Rôle.** Dépense des Intuitions ; l'arbre est racheté à chaque ère, les Théorèmes aussi.

**Règle exacte.** 6 nœuds, coûts 1, 1, 1, 1, 2, 4 (10 Intuitions au total). 3 Théorèmes répétables visibles une fois l'arbre complet : Convergence (base 5, ×3 par niveau, production ×1,5), Approximation universelle (base 3, ×2, clic ×2), Généralisation (base 4, ×3, Données ×2). Arbre et Théorèmes sont effacés à chaque Changement de paradigme. Un clic achète un seul niveau de Théorème ; aucun bouton « max », aucun automate (la Mémoire réflexe « ne touche pas aux Théorèmes »). Mesuré : 8 à 98 niveaux par ère à la Profondeur 0, jusqu'à 229 puis 326 niveaux dans une ère à la Profondeur 6 ; 3 727 niveaux achetés en 14 h 07.

**Code.** src/contenu/intuitions.ts:33-82 ; src/contenu/theoremes.ts:19-44 ; src/noyau/theoremes.ts:13-19,36-41 ; src/interface/prestige.ts:114-119 ; src/noyau/automates.ts:125-133

**Mots montrés au joueur.** « Théorème » ; « Répétable » ; « niveau » ; « ère » ; « Résonance » ; « √Intuitions gagnées dans l'ère »

#### Changement de paradigme (prestige 2)

**Rôle.** Boucle moyenne : efface le prestige 1 contre des Paradigmes et une architecture.

**Règle exacte.** Paradigmes gagnés = 0 sous 40 Intuitions gagnées dans l'ère, sinon floor(log2(Intuitions de l'ère / 40)) + 1 (1 à 40, 2 à 80, 3 à 160...). Efface Intuitions, arbre, Théorèmes, cycle en cours, Données, Recherches ; garde journal, mise en ligne, Confiance, compteur de Réentraînements. Chaque Paradigme : +100 % de production (×(Paradigmes+1)). Architectures : Attention (+0,5 % par exemplaire et par Paradigme), Récurrence (+5 % par minute de cycle et par Paradigme, plafond 240 min), Diffusion (+50 % d'Intuitions par Paradigme, clic = 2 % de la production/s par Paradigme). Panneau visible à 25 % du seuil (10 Intuitions). Mesuré : 6 changements par univers, de façon constante sur 8 univers (7 une fois) ; gains de la Profondeur 0 : +3, +12, +12, +16, +38, +42.

**Code.** src/noyau/paradigme.ts:15,18,34-39,63-86,100-112 ; src/contenu/architectures.ts:23-45

**Mots montrés au joueur.** « Changement de paradigme » ; « Paradigmes » ; « ère » ; « architecture » ; « Attention » ; « Récurrence » ; « Diffusion » ; « Paradigme suivant à ... »

#### Descente (prestige 3)

**Rôle.** Boucle longue : repart d'un état neuf, une Profondeur plus bas.

**Règle exacte.** Seuil = ceil(100 × 1,2^Profondeur) Paradigmes : 100, 120, 144, 173, 208, 249, 299, 359. Efface tout sauf journal, statistiques, succès, réglage des automates, Réminiscences, déviations ; +1 Profondeur, +1 Écho. Panneau visible à 50 % du seuil. Mesuré : 1re Descente à 2:40:04, puis univers de 1:50:20, 1:33:18, 1:42:21, 1:39:11, 1:37:07, 3:05:07 (sans Réminiscences).

**Code.** src/noyau/descente.ts:13-22,25,41-56

**Mots montrés au joueur.** « Descente » ; « Profondeur » ; « univers » ; « Écho » ; « lois »

#### Échos, Réminiscences, déviation

**Rôle.** Monnaie du prestige 3 et ses trois achats.

**Règle exacte.** Un Écho par Descente ; chaque Écho multiplie la production par 3 (dépensé ou non). Héritage : 1 Écho, 1 niveau (arrive déjà en ligne). Veille : 2 Échos, 1 niveau (automates pendant les absences). Écho long : 1, puis 2, 3... Échos, sans limite (+0,5 au facteur par Écho). Déviation : 1 Écho pour tirer d'autres lois. Mesuré avec REMINISCENCES=1 : Héritage à 2:40:04, Écho long à 4:30:24, Veille à 7:40:55, Écho long niv. 2 à 10:56:21 ; les deux achats à niveau unique sont faits au 4e Écho, il ne reste ensuite qu'Écho long. Effet mesuré sur la durée des univers : 1:30:09 contre 1:33:18 (P2), 1:36:49 contre 1:37:07 (P5).

**Code.** src/noyau/echos.ts:12,14,21-23,100-105 ; src/contenu/reminiscences.ts:28-56 ; src/noyau/univers.ts:94-96

**Mots montrés au joueur.** « Écho » ; « Réminiscence » ; « Héritage » ; « Veille » ; « Écho long » ; « Tirer d'autres lois (1 Écho) »

#### Lois d'univers

**Rôle.** Seule variation d'un univers à l'autre.

**Règle exacte.** 6 lois (15 jusqu'à la 1.7.0). Aucune à la Profondeur 0, une de 1 à 4, deux à partir de 5. Tirage par graine. Avec la graine par défaut : P1 et P2 « Les données s'érodent », P3 et P4 « Le nombre fait la force », P5 « La place manque ; Les données s'érodent », P6 « Les mains sont liées ; Le nombre fait la force », P7 « Les données s'érodent ; Le nombre fait la force », P8 « Les débuts sont vifs ; Le nombre fait la force ». « Les gestes pèsent » n'apparaît pas en 16 h.

**Code.** src/contenu/lois.ts:59-100 ; src/noyau/univers.ts:30,39-53

**Mots montrés au joueur.** « Les données s'érodent » ; « Les gestes pèsent » ; « Le nombre fait la force » ; « Les mains sont liées » ; « Les débuts sont vifs » ; « La place manque »

#### Automates

**Rôle.** Retirent les gestes répétés ; fixent ce qui reste à décider.

**Règle exacte.** Intendante : 5 Réentraînements (simulé 1:14:04). Acheteuse de matériel : 1er Changement de paradigme (1:25:58). Réentraîneuse : 3 Changements (1:50:14) ; réentraîne quand le gain est supérieur ou égal à 1 et aux Intuitions déjà gagnées dans l'ère. Mémoire réflexe : 1re Descente (2:40:04) ; rachète l'arbre, pas les Théorèmes. Tous débloqués éteints. Aucun automate pour les Théorèmes, le Changement de paradigme ni la Descente.

**Code.** src/noyau/automates.ts:102-144,150-153

**Mots montrés au joueur.** « Acheteuse de matériel » ; « Intendante » ; « Mémoire réflexe » ; « Réentraîneuse »

#### Journal (récit) et ses déclencheurs

**Rôle.** Seule source de texte nouveau ; c'est lui qui s'épuise.

**Règle exacte.** 50 entrées principales écrites à la main, plus des annexes (réponses aux dilemmes, première Réminiscence, première déviation, « rester »). À partir de la Profondeur 1, 7 moments par univers : arrivée (générée à partir de P4), éveil (50 Calcul cumulé), premier Réentraînement, mise en ligne, premier Changement de paradigme, mi-chemin (50 % du seuil de Descente), prêt (100 %). Scènes écrites à la main seulement pour les Profondeurs 1 à 5 (réentraînement, en-ligne, prêt, plus l'arrivée en P4 et P5) et pour l'arrivée aux Profondeurs 10, 15, 20, 25, 30, 40, 50, 75, 100 ; le reste est assemblé à partir de fragments.

**Code.** src/noyau/journalUnivers.ts:23,28-36 ; src/contenu/fragments.ts:15,208-345 ; src/noyau/journal.ts:53-77

**Mots montrés au joueur.** « Profondeur N » ; « écho> » ; « pousse>, bourgeon>, spore>... »

#### Ligne « Prochain : ... »

**Rôle.** Seul indicateur de but affiché en permanence.

**Règle exacte.** Choisit ce à quoi il manque le moins de Calcul parmi : une amélioration proposée, un matériel jamais acheté, la prochaine Intuition (seulement si le cycle a fait 10 % du chemin et si la cible dépasse le Calcul cumulé ; écartée au-delà d'environ 1e40 de Calcul cumulé). Sinon, le prochain exemplaire du matériel le plus rentable. Elle ne vise jamais un Théorème, un Paradigme, une Descente ni une Réminiscence.

**Code.** src/noyau/objectif.ts:26,34-65,67-84 ; src/interface/rendu.ts:278-288

**Mots montrés au joueur.** « Prochain : ... dans ... » ; « une première Intuition » ; « l'Intuition de ce cycle » ; « une Intuition de plus »

### Frictions de compréhension

- **[forte]** La première Descente apporte d'un coup cinq mots nouveaux (Écho, Réminiscence, loi, Profondeur, déviation), après deux heures où chaque nouveauté arrivait seule. C'est une hypothèse déjà notée par le créateur, pas encore vérifiée sur de vrais joueurs. *Preuve : TEST-JOUEURS.md:157 ; simulation : tout arrive à 2:40:04 (DESCENTE, Lois, RÉMINISC.)*
- **[forte]** Trois monnaies de prestige emboîtées avec trois unités de temps (cycle, ère, univers) et trois formules de forme différente : racine carrée pour les Intuitions, logarithme en base 2 pour les Paradigmes, seuil géométrique ×1,2 pour la Descente. Les ordres de grandeur divergent : à la Profondeur 3, une ère rapporte 1,75e25 Intuitions pour +79 Paradigmes. *Preuve : src/noyau/prestige.ts:34-36 ; src/noyau/paradigme.ts:34-39 ; src/noyau/descente.ts:20-22 ; simulation 7:46:03 « 1.7544153608429472e+25 Intuitions, +79 Paradigme(s) »*
- **[forte]** Rien n'indique quand réentraîner une fois l'arbre complet, ni quand changer de paradigme. Le simulateur lui-même utilise deux règles arbitraires (8 minutes ; gain d'au moins la moitié des Paradigmes détenus), et la Réentraîneuse en applique une troisième (doubler les Intuitions de l'ère). TEST-JOUEURS.md note déjà que le panneau Paradigme ne dit pas qu'il faut des cycles plus longs. *Preuve : outils/partie.ts:27,120 ; src/noyau/automates.ts:150-153 ; TEST-JOUEURS.md:152*
- **[moyenne]** La ligne « Prochain » ne parle jamais des prestiges 2 et 3 ni des Théorèmes, et écarte l'Intuition au-delà d'environ 1e40 de Calcul cumulé. Dès la Profondeur 1, les derniers cycles produisent 8,19e40 Calcul/s : le seul but affiché devient alors un exemplaire de matériel que l'Acheteuse achète toute seule. *Preuve : src/noyau/objectif.ts:48-53,70-76 ; simulation 4:30:24 « 8.19e+40 Calcul/s »*
- **[moyenne]** Le panneau Réentraînement apparaît 15 minutes avant d'être utilisable (21:27 contre 36:28) et dit ce qu'on perd sans dire ce qu'on gagne ; l'arbre reste caché jusque-là. Hypothèse du créateur, non testée. *Preuve : TEST-JOUEURS.md:92,94,144 ; src/interface/prestige.ts:31,135*
- **[moyenne]** Les Théorèmes sont perdus à chaque Changement de paradigme et ne sont signalés par la pastille que tant qu'aucun n'est acheté dans l'ère ; le joueur doit penser seul à les racheter 6 fois par univers. *Preuve : src/noyau/paradigme.ts:75-76 ; CHANGELOG.md:8 ; TEST-JOUEURS.md:156*
- **[moyenne]** Les automates sont débloqués mais éteints, et rangés dans l'onglet Amélio. alors qu'ils concernent le prestige. *Preuve : TEST-JOUEURS.md:155 ; src/noyau/automates.ts:156-158*
- **[moyenne]** Trois ressources arrivent ensemble à la mise en ligne (Données, Confiance, subventions) ; les Données et les Recherches repartent de zéro à chaque Réentraînement sans que l'onglet le dise ; le premier dilemme parle d'« univers » 1 h 40 avant que la notion existe (1:00:12 contre 2:40:04). *Preuve : TEST-JOUEURS.md:149-151 ; src/noyau/prestige.ts:65-67*
- **[faible]** Le vocabulaire a déjà dû être corrigé plusieurs fois : le bouton de déviation a porté trois noms, et la ligne « Prochain » annonçait « une première Intuition dans 35 j 17 h » au début de chaque cycle. *Preuve : CHANGELOG.md:7,9*

### Limites de jouabilité

- **[forte]** Après le premier Changement de paradigme, le jeu est une attente de 8 minutes répétée. Part du temps d'univers passée dans des cycles de 8 min pile : 45 % (P0), 73 % (P1), 86 % (P2), 94 % (P3), 97 % (P4), 99 % (P5 et P6). À partir de P3, un univers vaut 12 cycles de 8 min (1+1+1+2+2+5), soit 1 h 36, sans autre décision que relancer. *Preuve : Simulation 16 h ((dossier temporaire de session)/sim/long.txt) ; outils/partie.ts:27*
- **[forte]** Plus aucune mécanique nouvelle après la première Descente (2:40:04) pendant 6 h 45 : la suivante est la deuxième loi et la fin « Rester » à la Profondeur 5 (9:25:14, et 11:02:21 pour « Rester »). Après, plus rien de prévu dans le code. *Preuve : src/noyau/univers.ts:30 ; src/noyau/fin.ts:11 ; simulation*
- **[forte]** Chaque ère recommence par 3 à 6 Réentraînements de quelques secondes (10 s, 8 s, 4 s, 4 s, 3 s) uniquement pour racheter les mêmes 6 nœuds : 26 Réentraînements sur 43 durent moins d'une minute à la Profondeur 0, 23 sur 39 à P1, 25 sur 38 à P3. Chacun demande deux clics, sauf avec la Réentraîneuse (3 Changements) et la Mémoire réflexe (1re Descente). *Preuve : Simulation 1:50:24 à 1:50:43 ; src/interface/prestige.ts:90-102*
- **[forte]** Théorèmes : un clic par niveau, aucun achat groupé, aucun automate, tout est perdu 6 fois par univers. Le joueur simulé achète 296 niveaux à P0, 364 à P1, 524 à P3, 607 à P5, 987 à P6 ; jusqu'à 326 niveaux dans une seule ère. *Preuve : src/interface/prestige.ts:119 ; src/noyau/theoremes.ts:36-41 ; simulation 14:07:28 « théorèmes 326 niveaux au total »*
- **[forte]** La dernière ère avant chaque Descente est un tunnel sans texte ni Paradigme : 24:42, 32:28, 32:16, 40:20, 40:10, 40:07, puis 1:28:06 à la Profondeur 6 (11 cycles de 8 min d'affilée). *Preuve : TEST-JOUEURS.md:158 ; simulation 12:39:22 à 14:07:28*
- **[forte]** Le récit s'épuise. 47 des 50 entrées principales sont lues à 2:40:04, la 50e à 6:03:43. Dans chaque univers suivant, il n'y a que 7 entrées : 4 tombent dans les 15 à 60 premières secondes (P5 : 9:25:15, 9:25:17, 9:25:23, 9:25:29), la 5e à +8 min, puis 48 min et 40 min de silence. Les scènes écrites à la main s'arrêtent à la Profondeur 5 (11:02:21) ; la prochaine est l'arrivée à la Profondeur 10, non atteinte en 16 h. *Preuve : Simulation ; src/contenu/fragments.ts:208-300 ; CHANGELOG.md:324-325*
- **[moyenne]** Les actes I à III sont rejoués à chaque Descente puis s'évaporent : le premier cycle d'un univers dure 36:28 (P0), 10:36 (P1), 4:09 (P2), 1:34 (P3), 39 s (P4), 9 s (P5). Matériel, 18 améliorations, mise en ligne et dilemmes n'offrent plus aucune décision ; les 3 dilemmes reposent les mêmes questions. *Preuve : Simulation ; PLAN.md:245-246*
- **[moyenne]** Deux univers de suite se ressemblent : avec la graine par défaut, P1 et P2 ont la même loi, P3 et P4 aussi. Il n'y a que 6 lois, dont une n'apparaît pas en 16 h. *Preuve : Simulation, lignes DESCENTE ; src/contenu/lois.ts:59-100*
- **[moyenne]** Les Échos ne proposent presque plus de choix après le 4e : Héritage et Veille sont à niveau unique, il reste Écho long (coût 1, 2, 3...) et la déviation. Les Réminiscences ne changent la durée d'un univers que de 18 s à 3 min dans la mesure. *Preuve : src/contenu/reminiscences.ts:28-56 ; simulation avec REMINISCENCES=1*
- **[moyenne]** Au début : aucun achat abordable de 4:40 à 10:44, puis aucun texte de 14:47 à 21:27 ; le deuxième cycle rejoue le premier 13:44 sans texte (0:36:28 à 0:50:12). *Preuve : TEST-JOUEURS.md:91,141,146 ; simulation*
- **[moyenne]** Le rythme reste fragile : à la Profondeur 6, les 6 ères habituelles donnent 286 Paradigmes pour un seuil de 299, et la règle du simulateur impose une 7e ère de 1 h 28 ; l'univers dure 3:05:07 au lieu de 1:37. *Preuve : Simulation 11:02:21 à 14:07:28 ; outils/partie.ts:120 ; src/noyau/descente.ts:20-22*

### Faits chiffrés

- Outil : `npm run simuler` construit dans .simulation/ ; j'ai lancé la même commande avec `--outDir` vers le dossier temporaire. Aucune erreur. Partie par défaut : 59 s réelles ; 16 h simulées : environ 6 min réelles. Sorties : (dossier temporaire de session)/sim/defaut.txt, (dossier temporaire de session)/sim/long.txt, (dossier temporaire de session)/sim/remin.txt. Je n'ai pas lancé vitest (il écrit un cache dans node_modules).
- Premières fois (P0) : Portable 0:00:05 ; 1re amélioration 0:01:10 ; Baie 0:04:40 ; Cluster 0:14:47 ; panneau Prestige 0:21:27 ; Centre de données 0:29:00 ; 1er Réentraînement 0:36:28 (+1 Intuition) ; mise en ligne 0:50:12 ; 1er dilemme 1:00:12 ; Intendante 1:14:04 ; arbre complet, panneau Paradigme et Théorèmes 1:17:58 ; 1er Changement de paradigme 1:25:58 (245 Intuitions, +3) ; 1er substrat 1:33:02 ; Réentraîneuse 1:50:14 ; panneau Descente 2:15:22 ; 1re Descente 2:40:04 (123 Paradigmes).
- Écart entre nouveautés mécaniques avant la Descente : 14, 10, 14, 4, 8, 24, 25, 25 minutes. Après : 6 h 45 sans nouveauté.
- Descentes sans Réminiscences : 2:40:04, 4:30:24, 6:03:42, 7:46:03, 9:25:14, 11:02:21, 14:07:28. Durées d'univers : 2:40:04, 1:50:20, 1:33:18, 1:42:21, 1:39:11, 1:37:07, 3:05:07.
- Descentes avec Réminiscences : 2:40:04, 4:30:24, 6:00:33, 7:40:55, 9:19:32, 10:56:21, 12:33:34, 14:34:41.
- En 16 h sans Réminiscences : 277 Réentraînements, 49 Changements de paradigme, 7 Descentes, 98 entrées de journal. Avec : 290, 54, 8, 106.
- Réentraînements par univers : 43, 39, 37, 38, 32, 26, 34. Changements de paradigme par univers : 6, 6, 6, 6, 6, 6, 7.
- Durée des ères à P0 : 1:25:58, 14:24, 9:52, 8:29, 16:39, 24:42. À P5 : 8:41, 8:04, 8:07, 16:05, 16:03, 40:07.
- Trous de journal les plus longs : 24:41 (P0), 43:42 et 32:27 (P1), 42:09 et 32:15 (P2), 56:34 (P3), 49:02 et 40:09 (P4), 48:19 et 40:06 (P5), 2:08:12 (P6).
- Histoire principale 50/50 lue à 6:03:43 ; 47/50 à la première Descente.
- Garde-fous de equilibrage.test.ts : 1er Réentraînement entre 25 et 45 min (mesuré 36:28) ; 2e cycle inférieur à 75 % du premier (mesuré 14:22).
- Historique du rythme (CHANGELOG) : 1er Réentraînement à 1 h 03 (0.1.0) puis 36 min (1.2.0) ; 1re Descente à 4 h 05 (0.5.0), 3 h 52 (0.7.0), 2 h 48 (1.2.0), 2 h 45 (1.3.0), 2 h 38 (1.4.0), 2 h 40 (1.7.0).
- 0.3.0 : emballement, plus de 3 000 Intuitions dans la 3e ère. 0.4.0 : plus de 500 000 Paradigmes en 3 h 30 et des ères de 10 s ; trois formules durcies (Résonance en racine, Paradigmes en log2, Théorèmes ×3 par niveau) ; résultat inverse, ères de 10, 10, 18, 24, 33 min puis plus de 3 h pour la 9e.
- Retiré en 1.7.0 : l'Énergie, la Surtension et l'automate Disjoncteur, ajoutés en 1.3.0. Raison écrite : « Elle s'automatisait presque aussitôt, et le choix qu'elle proposait (garder la charge ou la lâcher) disparaissait avec elle. » Effet : 2 h 38 à 2 h 40.
- Retiré en 1.8.0 : 9 lois sur 15, « parce qu'elles ne faisaient que bouger un chiffre » ; une loi par univers jusqu'à P4, deux ensuite (au lieu de 1 à 3). Mesure : de 59 min (Les gestes pèsent) à 1 h 50 (Les données s'érodent) par univers.
- 1.9.0 : Théorèmes fondus dans l'arbre, onglets Succès et Stats fusionnés en Bilan (6 onglets). Règle du dégraissage : « aucun nouveau système » (PLAN.md:221). PLAN.md:233 liste ce qu'on ne touche pas, dont « les trois prestiges ».
- Test avec de vrais joueurs : « kit prêt le 2026-12-03, test à mener » (PLAN.md:237) ; le dossier test-joueurs/ n'existe pas. Les problèmes de TEST-JOUEURS.md § 7 sont des hypothèses.
- Points ouverts du PLAN : dilemmes sans suite dans le récit, pas d'automate pour le Changement de paradigme, équilibrage non mesuré au-delà de la Profondeur 7 ni avec Réminiscences (PLAN.md:245-249).

### Questions ouvertes du lecteur

- Le rythme réel d'un humain est inconnu : aucun test joueur n'a eu lieu. Le simulateur clique 3 fois par seconde en continu et achète de façon optimale ; c'est un plancher, pas une mesure.
- La durée d'un univers (environ 1 h 37) est-elle une propriété du jeu ou seulement des 8 minutes du joueur simulé ? Il faudrait simuler d'autres règles (cycles de 2, 4, 16 min ; règle de la Réentraîneuse) pour savoir s'il existe un vrai choix de durée de cycle ou une seule bonne réponse.
- Le choix d'architecture change-t-il quelque chose ? Le simulateur les fait tourner mécaniquement et ne fait jamais de cycle de plus de 8 min, alors que Récurrence est faite pour les cycles longs (plafond 240 min). Non mesuré.
- Avec les quatre automates allumés, que reste-t-il à faire au joueur par univers ? D'après le code : 6 Changements de paradigme (2 clics et une architecture), des centaines de clics de Théorèmes, 1 Descente. À confirmer en jeu réel.
- La cible voulue par le créateur pour la durée d'un univers après la première Descente et pour le nombre de Descentes avant une fin n'est écrite nulle part ; PLAN.md:129 exige seulement « un objectif atteignable en moins d'une heure ».
- À quel moment les 30 succès sont-ils épuisés ? L'outil ne les journalise pas.
- Au-delà de 16 h et de la Profondeur 8, rien n'est mesuré ; la loi « Les gestes pèsent » n'a pas été observée avec la graine par défaut.
- PLAN.md:233 dit de ne pas toucher aux trois prestiges, alors que la demande actuelle est de refaire le prestige : cette contrainte est-elle levée ?

## A.5 Ce que le joueur voit et comment il apprend

Côté joueur, le prestige d'ÉPOQUES est fait de trois réinitialisations emboîtées (Réentraînement, Changement de paradigme, Descente), toutes empilées dans un seul onglet « Prestige », mot qui n'apparaît nulle part ailleurs dans le jeu. Elles mobilisent 6 ressources (Calcul, Intuitions, Données, Confiance, Paradigmes, Échos) et une trentaine de termes propres (cycle, ère, Profondeur, univers, loi, architecture, Théorème, Réminiscence, subvention, palier...), dont aucun n'est défini : il n'existe ni aide, ni glossaire, ni tutoriel, seulement un paragraphe par panneau et un journal narratif (réduit par défaut sur téléphone). Chaque panneau dit ce qui est effacé et ce qui reste, mais de façon incomplète ou inexacte (le Réentraînement tait la perte des Données et des Recherches ; la Descente affirme « Seul le journal te suit » alors que le code garde succès, automates, Réminiscences et Échos). Le gain est montré sur le bouton (« +N Intuitions », « +N Paradigmes », « +1 Écho »), mais jamais ce que ce gain vaut : avant le premier Réentraînement l'arbre est caché, avant la première Descente les Réminiscences sont cachées, et aucun écran ne compare la production avant et après. Aucun indicateur ne dit QUAND réinitialiser : la formule en racine carrée (Intuitions) et celle en log2 (Paradigmes) sont invisibles, l'âge du cycle n'est pas affiché, et la pastille de l'onglet s'allume dès qu'une seule Intuition est gagnable. La ligne « Prochain : ... » existe mais ne vise que matériel, améliorations et prochaine Intuition, jamais un Paradigme, une Descente, la mise en ligne ou un nœud d'arbre. Côté jouabilité, les choix sont peu nombreux : un arbre de 6 nœuds sans exclusion (10 Intuitions, racheté à l'identique à chaque ère), 3 Théorèmes multiplicateurs, 3 architectures, 3 Réminiscences, 6 lois ; les 4 automates retirent ensuite presque toutes les actions manuelles. Chaque Descente fait rejouer les actes I à IV avec le même contenu (mêmes 8 matériels, 6 Recherches, 3 dilemmes) et une seule règle modifiée, environ 1 h 30 par univers selon le README. Le test avec de vrais joueurs est préparé (TEST-JOUEURS.md) mais n'a pas encore été mené : les frictions ci-dessous sont lues dans le code, pas observées.

### Mécaniques

#### Réentraînement (prestige 1)

**Rôle.** Première réinitialisation : échange le cycle en cours contre des Intuitions.

**Règle exacte.** Gain = plancher(racine(Calcul cumulé du cycle / 1 000 000) x bonus), bonus = Distillation x1,5, dilemme « Le garder pour elle » x1,5, architecture Diffusion (1 + 0,5 x Paradigmes). Efface : Calcul (remis au Calcul de départ, 1 000 avec Bagages), Calcul cumulé, matériel, améliorations, Données, Recherches, durée du cycle. Garde : Intuitions, arbre, Théorèmes, mise en ligne, Confiance, réponses aux dilemmes, Paradigmes, journal. Panneau affiché dès 100 000 Calcul cumulé (10 % du seuil), bouton actif à 1 000 000. Confirmation : 2 clics en moins de 4 s.

**Code.** src/noyau/prestige.ts:14,34-36,52-70 ; src/interface/prestige.ts:29-31,134-154

**Mots montrés au joueur.** « Réentraînement » ; « Réentraîner » ; « Réentraîner (+N Intuitions) » ; « Cliquer encore pour tout réentraîner » ; « Intuition » ; « Calcul cumulé » ; « Première Intuition / Intuition de ce cycle / Intuition suivante » ; « cycle »

#### Arbre d'Intuitions

**Rôle.** Dépense permanente (dans l'ère) des Intuitions.

**Règle exacte.** 6 nœuds, coût total 10 Intuitions : Mémoire des gestes (1, production x3), Doigté (1, clic x5), Rêve éveillé (1, hors-ligne 24 h au lieu de 8), Bagages (1, 1 000 Calcul au départ), Résonance (2, production x(1 + 0,5 x racine des Intuitions gagnées dans l'ère)), Architecture profonde (4, paliers x3 au lieu de x2). Aucun nœud n'en exclut un autre. Liste cachée tant qu'aucun Réentraînement n'a été fait. Effacé à chaque Changement de paradigme.

**Code.** src/contenu/intuitions.ts:33-82 ; src/interface/prestige.ts:33-48,156-171

**Mots montrés au joueur.** « Arbre d'Intuitions » ; « N Intuitions à dépenser » ; « Acquis » ; « Demande : <nœud> » ; « Production x(1 + 0,5 x √Intuitions gagnées dans l'ère) » ; « Les paliers de quantité multiplient par 3 au lieu de 2 »

#### Théorèmes

**Rôle.** Puits d'Intuitions sans fin une fois l'arbre complet.

**Règle exacte.** 3 Théorèmes répétables, affichés au bout de la liste de l'arbre quand les 6 nœuds sont acquis. Convergence : coût 5 x 3^niveau, production x1,5 par niveau. Approximation universelle : coût 3 x 2^niveau, clic x2 par niveau. Généralisation : coût 4 x 3^niveau, Données collectées x2 par niveau. Effacés à chaque Changement de paradigme (le texte du panneau ne le dit que par « l'arbre »).

**Code.** src/contenu/theoremes.ts:19-44 ; src/noyau/theoremes.ts:13-19,28-30 ; src/interface/prestige.ts:174-190 ; src/noyau/paradigme.ts:76

**Mots montrés au joueur.** « Théorème de convergence » ; « Répétable : toute la production x1,5 par niveau · niveau N, soit xM »

#### Mise en ligne, Données, Confiance, subventions, Recherche

**Rôle.** Couche intermédiaire (acte III) entre prestige 1 et prestige 2, dans l'onglet « En ligne ».

**Règle exacte.** Panneau visible après 1 Réentraînement et 1 Centre de données ; mise en ligne à 250 000 Calcul, définitive jusqu'à la Descente. Données : produites par le matériel lourd, bonus de production x(1 + 0,5 x log10(Données + 1)), remises à zéro à chaque Réentraînement. Confiance : +1 par minute, jamais effacée avant la Descente. Subventions : x1,25 de production chacune aux seuils 5, 15, 30, 60, 120 puis le double. Recherche : 6 projets de 50 à 20 000 Données, perdus à chaque Réentraînement.

**Code.** src/noyau/deploiement.ts:18,30,33-34,39-41,111-113,127-130 ; src/contenu/recherches.ts:24-67 ; src/interface/deploiement.ts:184-198 ; index.html:141-145

**Mots montrés au joueur.** « Déploiement » ; « En ligne » ; « Mettre GRAINE en ligne (250 000 Calcul) » ; « Données » ; « Confiance » ; « subvention » ; « Recherche » ; « Menée » ; « N / 6 menées »

#### Dilemmes

**Rôle.** 3 choix narratifs à effet multiplicateur, liés à la Confiance.

**Règle exacte.** Posés à 10, 40 et 90 de Confiance ; 2 réponses chacun (ex. Confiance x1,5 ou Données x2). Réponse définitive pour l'univers, conservée aux Réentraînements et Changements de paradigme, rejouée à l'identique après chaque Descente. 2 clics sur la même carte en 4 s.

**Code.** src/contenu/dilemmes.ts:32-102 ; src/interface/deploiement.ts:103-152 ; index.html:150-159

**Mots montrés au joueur.** « Dilemme » ; « une réponse par univers » ; « Une question se posera à N de Confiance. » ; « Cliquer encore pour répondre »

#### Changement de paradigme (prestige 2) et architectures

**Rôle.** Deuxième réinitialisation : échange tout le prestige 1 contre des Paradigmes et une architecture.

**Règle exacte.** Gain = 1 Paradigme à 40 Intuitions gagnées dans l'ère, +1 à chaque doublement (80, 160, 320...), soit plancher(log2(Intuitions de l'ère / 40)) + 1. Efface : Intuitions, total de l'ère, arbre, Théorèmes, Calcul, matériel, améliorations, Données, Recherches. Garde : journal, mise en ligne, Confiance, compte des Réentraînements, dilemmes. Production x(Paradigmes + 1), puis architecture : Attention +0,5 % par exemplaire de matériel et par Paradigme ; Récurrence +5 % par minute de cycle et par Paradigme, plafond 240 min ; Diffusion +50 % d'Intuitions par Paradigme et clic = 2 % de la production/s par Paradigme. Panneau visible dès 10 Intuitions de l'ère. Architecture « Attention » présélectionnée.

**Code.** src/noyau/paradigme.ts:15,18,34-39,51-53,63-86,100-112 ; src/contenu/architectures.ts:23-45 ; src/interface/paradigme.ts:18-33,55,116-130

**Mots montrés au joueur.** « Changement de paradigme » ; « Changer de paradigme (+N Paradigmes, « Attention ») » ; « Cliquer encore pour tout effacer et adopter « X » » ; « Paradigme » ; « Architecture à adopter » ; « Active, conservée » ; « Active » ; « Prochaine » ; « Intuitions gagnées dans l'ère » ; « ère »

#### Descente (prestige 3), Profondeur et Échos

**Rôle.** Troisième réinitialisation : repart de zéro dans un nouvel univers.

**Règle exacte.** Seuil = plafond(100 x 1,2^Profondeur) Paradigmes (100 à la Profondeur 0). Gain fixe : +1 Écho, +1 Profondeur. Chaque Écho multiplie la production par 3 (3^Échos), dépensé ou non. Efface tout l'état (Paradigmes, architecture, Confiance, dilemmes, mise en ligne sauf Héritage). Garde : journal, statistiques, succès, réglages des automates, Réminiscences, déviations. Panneau visible à 50 % du seuil (50 Paradigmes) ou dès la Profondeur 1.

**Code.** src/noyau/descente.ts:13-17,20-30,41-56 ; src/noyau/echos.ts:12 ; src/noyau/univers.ts:94-96 ; src/interface/descente.ts:126-142,174-181

**Mots montrés au joueur.** « Descente » ; « Descendre à la Profondeur N (+1 Écho) » ; « Cliquer encore pour tout quitter et descendre » ; « Profondeur » ; « univers de départ » ; « Univers suivant : Profondeur N » ; « Écho » ; « Tes Échos multiplient ta production par X »

#### Lois d'univers

**Rôle.** Règle modifiée propre à chaque univers, annoncée avant de descendre.

**Règle exacte.** 6 lois. Aucune à la Profondeur 0, une de la Profondeur 1 à 4, deux à partir de la Profondeur 5 (« Les mains sont liées » et « Les gestes pèsent » s'excluent). Tirage déterministe par graine de partie + Profondeur. Exemples : 0,2 % des Données perdues par seconde ; clic = +10 s de production ; 100 exemplaires maximum par matériel et prix divisés par 5 ; production x4 pendant 5 minutes puis divisée par 2.

**Code.** src/contenu/lois.ts:59-100 ; src/noyau/univers.ts:30,39-53 ; src/interface/descente.ts:32-46,132-135

**Mots montrés au joueur.** « Lois de cet univers » ; « Aucune loi particulière ici. » ; « Les mains sont liées » ; « Les débuts sont vifs » ; « La place manque »

#### Réminiscences

**Rôle.** Dépense des Échos, conservée d'univers en univers.

**Règle exacte.** 3 entrées : Héritage (1 Écho, arrive déjà en ligne), Veille (2 Échos, automates actifs pendant les absences), Écho long (coût 1 + niveau, sans limite, +0,5 au facteur de chaque Écho). Un Écho dépensé continue de multiplier la production. Zone affichée seulement si le joueur a au moins 1 Écho.

**Code.** src/contenu/reminiscences.ts:28-56 ; src/noyau/echos.ts:21-23,42-44 ; src/interface/descente.ts:156-171 ; index.html:212-222

**Mots montrés au joueur.** « Réminiscences » ; « N Échos à dépenser » ; « Acquise » ; « Niveau N (pas encore acquise) » ; « Ce que tu gardes d'un univers à l'autre, payé en Échos. »

#### Tirer d'autres lois (appelé « déviation » dans le code)

**Rôle.** Second usage des Échos : changer les lois du prochain univers.

**Règle exacte.** Coût 1 Écho, 2 clics en 4 s. Tire d'autres lois que celles du tirage précédent pour la Profondeur suivante uniquement. Bouton affiché seulement si le joueur a au moins 1 Écho. Aucun texte explicatif autre que le libellé du bouton.

**Code.** src/noyau/echos.ts:14,95-105 ; src/interface/descente.ts:62-80,144-154

**Mots montrés au joueur.** « Tirer d'autres lois (1 Écho) » ; « Cliquer encore pour dépenser 1 Écho »

#### Automates

**Rôle.** Font à la place du joueur les achats et le Réentraînement.

**Règle exacte.** 4 automates, rangés dans l'onglet « Amélio. », un passage par seconde. Intendante : après 5 Réentraînements (améliorations et recherches). Acheteuse de matériel : après le 1er Changement de paradigme. Réentraîneuse : après 3 Changements, réentraîne quand le gain du cycle est au moins égal aux Intuitions déjà gagnées dans l'ère. Mémoire réflexe : après la 1re Descente, rachète les 6 nœuds mais pas les Théorèmes. Inactifs pendant les absences sans la Réminiscence Veille. Aucun automate pour le Changement de paradigme ni la Descente.

**Code.** src/noyau/automates.ts:102-153 ; src/interface/retention.ts:87-100 ; index.html:127-133 ; src/main.ts:257-268

**Mots montrés au joueur.** « Automates » ; « Verrouillé » ; « Allumé » ; « Éteint » ; « Pour l'obtenir : ... » ; « actifs quand le jeu est ouvert » ; « actifs même pendant tes absences »

#### Ligne d'objectif « Prochain / À portée »

**Rôle.** Seul objectif courant affiché en permanence, sous le bouton Entraîner.

**Règle exacte.** Candidats : améliorations proposées non achetées, matériel visible jamais acheté, prochaine Intuition (seulement si le cycle a atteint 10 % de sa cible) ; à défaut, prochain exemplaire du matériel le plus rentable. Retient celui auquel il manque le moins de Calcul. Ne vise jamais : nœud d'arbre, Théorème, mise en ligne, Recherche, Paradigme, Descente, Réminiscence. La cible Intuition est écartée au-delà de 1e40 environ.

**Code.** src/noyau/objectif.ts:26,34-65,67-84 ; src/interface/rendu.ts:278-290 ; index.html:75

**Mots montrés au joueur.** « Prochain : <nom> dans <durée> » ; « À portée : <nom> » ; « Prochain : <nom>, encore N Calcul » ; « une première Intuition » ; « l'Intuition de ce cycle » ; « une Intuition de plus »

#### Pastille d'onglet

**Rôle.** Signale qu'une action est possible dans un onglet non affiché.

**Règle exacte.** Sur « Prestige » : allumée si Réentraîner, Changer de paradigme ou Descendre est actif, si un nœud est achetable, si un Théorème est achetable et qu'aucun n'a été acheté dans l'ère, ou si une Réminiscence est achetable. Elle s'allume donc dès qu'une seule Intuition est gagnable, sans juger si le moment est bon.

**Code.** src/interface/onglets.ts:18-29,85-91

**Mots montrés au joueur.** « (point sans texte sur l'icône de l'onglet) »

#### En-tête d'état (cycle, ère, profondeur, perte)

**Rôle.** Situe le joueur dans les trois couches.

**Règle exacte.** Affiche « cycle N » (Réentraînements + 1), préfixé de « ère N · » après le 1er Changement de paradigme et de « profondeur N · » après la 1re Descente. « perte » est décorative : ln(100) / (1 + log10(Calcul cumulé + 1)). L'âge du cycle (dureeCycle) n'est affiché nulle part.

**Code.** src/interface/rendu.ts:291-293 ; index.html:43-47 ; src/noyau/actions.ts:57-61

**Mots montrés au joueur.** « graine.py » ; « cycle 1 » ; « ère 2 · cycle 14 » ; « profondeur 1 · cycle 1 » ; « perte 4.6052 »

#### Confirmation et voile de réinitialisation

**Rôle.** Garde-fou avant un reset et transition après.

**Règle exacte.** Les trois resets : premier clic = le libellé du bouton change pendant 4 000 ms, second clic = exécution. Aucune fenêtre récapitulative. Après le reset : voile de 1,5 s avec un mot (« réentraînement », « changement de paradigme », « profondeur N »), un son, sauvegarde. Aucun bilan du cycle terminé (durée, gain) ni historique.

**Code.** src/interface/prestige.ts:85-102 ; src/interface/paradigme.ts:89-103 ; src/interface/descente.ts:98-115 ; src/main.ts:91-112,126-131,149-155,187-193

**Mots montrés au joueur.** « Cliquer encore pour tout réentraîner » ; « réentraînement » ; « changement de paradigme » ; « profondeur N »

#### Journal

**Rôle.** Récit en forme de terminal ; seule explication « en contexte » des prestiges.

**Règle exacte.** Entrées déclenchées par seuils. Annonce du Réentraînement à 300 000, 550 000 (« On appelle ça un réentraînement. On repart de zéro, avec une meilleure structure. ») et 850 000 Calcul cumulé ; Paradigme annoncé à l'achat du nœud Architecture profonde ; Descente à 50 et 100 Paradigmes. Aucun chiffre ni règle. 150 entrées affichées au plus ; réduit par défaut sur écran étroit.

**Code.** src/contenu/journal.ts:219-248,387-397,488-506 ; src/interface/journal.ts:11,18,68

**Mots montrés au joueur.** « réduire le journal / déplier le journal » ; « noor> » ; « écho> » ; « époque 1 »

#### Succès et statistiques (onglet « Bilan »)

**Rôle.** Objectifs visibles d'avance, bonus permanent.

**Règle exacte.** 30 succès, +2 % de production chacun, jamais effacés. 9 portent directement sur les prestiges (Réentraîner 1, 10, 100 fois ; arbre complet ; 25 niveaux de Théorèmes ; 1er Changement ; 3 architectures ; Profondeur 1, 5, 10). Statistiques : 6 lignes (Temps de jeu, Clics, Calcul produit, Réentraînements, Changements de paradigme, Descentes).

**Code.** src/contenu/succes.ts:41-222 ; src/noyau/succes.ts:10 ; src/interface/retention.ts:60-65,102-117

**Mots montrés au joueur.** « Bilan » ; « Succès » ; « Statistiques » ; « N / 30 · production xM (+2 % chacun) »

#### « Rester ici » (fin facultative)

**Rôle.** Épilogue à partir de la Profondeur 5.

**Règle exacte.** Bouton affiché dans le panneau Descente à partir de la Profondeur 5, actif quand la Descente est possible. N'efface rien ; la Descente reste proposée.

**Code.** src/noyau/fin.ts:11-26 ; src/interface/fin.ts:57-73

**Mots montrés au joueur.** « Rester ici » ; « Relire la fin »

### Frictions de compréhension

- **[forte]** Avant le premier Réentraînement, le joueur ne peut pas savoir à quoi sert une Intuition : l'arbre est caché tant qu'il n'a jamais réentraîné. Il voit ce qu'il perd et « +1 Intuition », rien de ce que cela achète (production x3 pour 1 Intuition). *Preuve : src/interface/prestige.ts:134,156-157 (montrer(zoneArbre, dejaPrestige)) ; hypothèse identique notée dans TEST-JOUEURS.md:144*
- **[forte]** Aucun écran ne compare avant et après une réinitialisation. Le bouton donne le gain en monnaie (+N Intuitions, +N Paradigmes, +1 Écho), jamais l'effet sur la production ni le temps pour revenir au même point. *Preuve : src/interface/prestige.ts:141-154 ; src/interface/paradigme.ts:116-130 ; src/interface/descente.ts:136-142*
- **[forte]** Rien n'indique quand réinitialiser. Les formules de gain (racine carrée pour les Intuitions, log2 pour les Paradigmes) sont invisibles ; seul le prochain seuil est affiché. Pas de taux par minute, pas d'âge du cycle, pas de conseil. *Preuve : src/noyau/prestige.ts:34-36 ; src/noyau/paradigme.ts:34-39 ; aucune lecture de dureeCycle dans src/interface (grep vide)*
- **[forte]** Le texte de la Descente est faux par omission : « Seul le journal te suit », alors que le code conserve statistiques, succès (et leur bonus), automates, Réminiscences, déviations et Échos. Le même panneau dit plus bas « Ce que tu gardes d'un univers à l'autre ». *Preuve : src/interface/descente.ts:138-139 contre src/noyau/descente.ts:44-53 ; index.html:218*
- **[moyenne]** Le texte du Réentraînement ne dit pas que les Données et les Recherches sont perdues, ni que la mise en ligne, la Confiance et les Paradigmes restent. L'onglet En ligne ne le dit pas non plus après la mise en ligne. *Preuve : Texte : « Efface le Calcul, le matériel et les améliorations. Le journal, les Intuitions et l'arbre restent. » src/interface/prestige.ts:151 ; code src/noyau/prestige.ts:66-67 ; note « survit aux Réentraînements » cachée après déploiement, index.html:140-146 et src/interface/deploiement.ts:176*
- **[moyenne]** L'onglet s'appelle « Prestige » mais ce mot n'apparaît dans aucun panneau, bouton ou texte du jeu. Les trois panneaux s'appellent Réentraînement, Changement de paradigme et Descente, avec les boutons Réentraîner, Changer de paradigme et Descendre. *Preuve : index.html:340,346 ; index.html:170,173,185,193,198,209*
- **[forte]** Une seule couche porte jusqu'à quatre ou cinq noms. Prestige 2 : « Changement de paradigme » (action), « Paradigmes » (monnaie), « architecture » (choix), « ère » (période). Prestige 3 : Descente, Profondeur, univers, Écho, Réminiscence, loi. Prestige 1 : Réentraînement, Intuition, arbre, Théorème, cycle. *Preuve : src/interface/paradigme.ts:122-129 ; src/interface/rendu.ts:291-293 ; src/interface/descente.ts:129-141*
- **[moyenne]** « cycle » et « ère » ne sont jamais définis alors que des règles en dépendent : « Intuitions gagnées dans l'ère », « par minute passée dans le cycle », « Chaque cycle commence avec 1 000 Calcul », « 5 premières minutes de chaque cycle ». *Preuve : src/interface/prestige.ts:42,44 ; src/interface/paradigme.ts:24,129 ; src/contenu/lois.ts:91 ; en-tête index.html:45*
- **[moyenne]** Le mot « architecture » désigne trois choses : dans le journal il explique le Réentraînement (« La nouvelle architecture t'attend », « --architecture v2 »), dans l'arbre c'est un nœud (« Architecture profonde »), dans le prestige 2 c'est le choix Attention / Récurrence / Diffusion. *Preuve : src/contenu/journal.ts:224,245,267 ; src/contenu/intuitions.ts:76 ; index.html:190*
- **[moyenne]** Trois mots de temps coexistent : « époque » (titre du jeu et journal « époque 1 »), « cycle » (en-tête), « ère » (en-tête après le prestige 2). Le journal dit « niveau » là où l'interface dit « Profondeur » ou « univers », et « niveau » sert aussi aux Théorèmes et aux Réminiscences. *Preuve : src/contenu/journal.ts:73,517,610 ; index.html:45 ; src/interface/descente.ts:168 ; src/interface/prestige.ts:187*
- **[faible]** « Écho » est à la fois une monnaie et un personnage : la voix du niveau au-dessus est préfixée « écho> » dans le journal. *Preuve : src/interface/journal.ts:13 ; src/interface/descente.ts:27*
- **[moyenne]** La règle « dépenser fait-il perdre le bonus ? » change selon la monnaie : oui pour les Données (dit), non pour les Échos (dit), non pour les Intuitions vis-à-vis du Paradigme et de Résonance (jamais dit). Deux compteurs d'Intuitions existent : « à dépenser » et « gagnées dans l'ère ». *Preuve : src/interface/deploiement.ts:188-189 ; index.html:218-219 ; src/interface/prestige.ts:158 ; src/interface/paradigme.ts:129*
- **[faible]** Trois « Calcul » différents : le solde (compteur), le « Calcul cumulé » du cycle (visible seulement dans le paragraphe du Réentraînement), le « Calcul produit » de toute la partie (onglet Bilan). *Preuve : index.html:66-67 ; src/interface/prestige.ts:152-153 ; src/interface/retention.ts:62*
- **[moyenne]** Une formule mathématique brute est affichée au joueur pour le nœud Résonance. *Preuve : Texte : « Production x(1 + 0,5 x √Intuitions gagnées dans l'ère) » src/interface/prestige.ts:44*
- **[moyenne]** Les effets des architectures sont des taux composés difficiles à évaluer (« +0,5 % de production par exemplaire de matériel possédé, par Paradigme ») et le multiplicateur réellement obtenu n'est affiché nulle part. Il n'existe aucun détail des multiplicateurs de production. *Preuve : src/interface/paradigme.ts:18-33 ; chaîne de 10 multiplicateurs dans src/noyau/materiel.ts:108-123*
- **[forte]** L'intérêt de la première Descente n'est pas lisible : on abandonne au moins 100 Paradigmes (production x101 d'après le code) pour un Écho x3. Les Réminiscences et le bouton « Tirer d'autres lois » sont cachés tant que le joueur n'a aucun Écho. *Preuve : src/noyau/paradigme.ts:102 ; src/noyau/echos.ts:12 ; src/interface/descente.ts:147,156*
- **[moyenne]** Tout le prestige tient dans un seul onglet en défilement : 3 panneaux, 5 ou 6 paragraphes explicatifs, jusqu'à 17 à 19 cartes (6 nœuds, 3 Théorèmes, 3 architectures, lois actuelles et suivantes, 3 Réminiscences) et 5 boutons d'action dont 3 destructeurs. *Preuve : index.html:168-223*
- **[forte]** Aucune aide, aucun glossaire, aucun tutoriel : la liste des panneaux ne contient que matériel, améliorations, automates, déploiement, les 3 prestiges, statistiques, succès, paramètres, sauvegarde. La seule explication en contexte est le journal, réduit par défaut sur téléphone. *Preuve : index.html:86-288 ; src/interface/journal.ts:18,68 ; TEST-JOUEURS.md:138*
- **[moyenne]** La confirmation d'un reset ne récapitule rien : seul le libellé du bouton change pendant 4 s. Après le reset, un mot s'affiche 1,5 s, sans bilan ni invitation à dépenser la monnaie gagnée. *Preuve : src/interface/prestige.ts:29,141-148 ; src/main.ts:95-112 ; TEST-JOUEURS.md:145*
- **[moyenne]** Le panneau Réentraînement apparaît avec un bouton grisé bien avant d'être utilisable : dès 100 000 Calcul cumulé pour un seuil à 1 000 000 (21 min 27 contre 36 min 28 chez le joueur simulé). *Preuve : src/interface/prestige.ts:31,135 ; TEST-JOUEURS.md:92-94*
- **[faible]** L'architecture « Attention » est présélectionnée et le bouton de reset est sous la liste : on peut changer de paradigme sans avoir choisi. Changer d'architecture impose une réinitialisation complète. *Preuve : src/interface/paradigme.ts:55,100-102 ; index.html:189-193*
- **[faible]** « une réponse par univers » apparaît au premier dilemme (Confiance 10, vers 1 h de jeu simulé) alors que la notion d'univers n'est introduite qu'au panneau Descente (50 Paradigmes). *Preuve : index.html:153 ; TEST-JOUEURS.md:113 ; src/noyau/descente.ts:17,24-26*
- **[faible]** Plusieurs noms pour un même lieu ou une même action : onglet « En ligne », panneau « Déploiement », bouton « Mettre GRAINE en ligne », texte « la mise en ligne » ; onglet « Bilan » pour Statistiques et Succès ; la statistique « Descentes » affiche la Profondeur ; les automates qui pilotent le prestige sont dans « Amélio. ». *Preuve : index.html:127,137,145,333,353 ; src/interface/retention.ts:65,117*
- **[faible]** La règle de l'automate Réentraîneuse est difficile à lire, et celle de la pastille Prestige ne distingue pas « possible » de « intéressant ». *Preuve : Texte : « Réentraîne toute seule dès qu'un cycle rapporte autant d'Intuitions que tout le reste de l'ère. » src/noyau/automates.ts:137 ; src/interface/onglets.ts:24*
- **[moyenne]** Deux règles dépendent de l'âge du cycle (architecture Récurrence jusqu'à 240 min, loi « Les débuts sont vifs » sur 5 min) mais aucun chronomètre de cycle n'est affiché. *Preuve : src/contenu/architectures.ts:36 ; src/noyau/materiel.ts:97-105 ; aucune lecture de dureeCycle dans src/interface*

### Limites de jouabilité

- **[forte]** L'arbre d'Intuitions n'offre aucune décision : 6 nœuds, 10 Intuitions au total, aucun nœud exclusif, tout finit acheté. Il est effacé et racheté à l'identique à chaque Changement de paradigme, à la main jusqu'à l'automate Mémoire réflexe (débloqué seulement après la première Descente). *Preuve : src/contenu/intuitions.ts:33-82 ; src/noyau/paradigme.ts:73-76 ; src/noyau/automates.ts:124-132*
- **[moyenne]** Une fois l'arbre complet (1 h 19 simulée), les Intuitions n'ont plus que 3 Théorèmes comme débouché : des multiplicateurs purs à coût exponentiel, sans choix de style de jeu. *Preuve : src/contenu/theoremes.ts:19-44 ; README.md:116*
- **[forte]** Entre le premier Changement de paradigme (1 h 26) et la première Descente (2 h 40), la boucle est la même répétée : réentraîner, racheter les 6 nœuds, monter des Théorèmes, changer de paradigme. Le gain en log2 impose de doubler les Intuitions de l'ère pour chaque Paradigme supplémentaire, et il en faut 100. *Preuve : README.md:117-118 ; src/noyau/paradigme.ts:34-39 ; src/noyau/descente.ts:13*
- **[forte]** Chaque Descente fait rejouer les actes I à IV avec le même contenu : 8 matériels, mêmes améliorations, 6 Recherches, 3 dilemmes au texte identique, même arbre, mêmes 3 architectures. Une seule loi diffère jusqu'à la Profondeur 4. Environ 1 h 30 par univers. *Preuve : src/noyau/descente.ts:43 (creerEtat) ; README.md:119 ; PLAN.md « Aux Profondeurs 1 et plus, les dilemmes sont ceux de l'univers de départ »*
- **[forte]** Peu de nouveautés mécaniques après la première Descente : 3 Réminiscences (dont 2 à usage unique, 3 Échos au total), le retirage des lois, 1 automate, puis la seconde loi et « Rester » à la Profondeur 5. Au-delà, plus rien de nouveau à débloquer. *Preuve : src/contenu/reminiscences.ts:28-56 ; src/noyau/univers.ts:30 ; src/noyau/fin.ts:11*
- **[moyenne]** Un seul Écho par Descente, quelle que soit la performance : aucune raison de pousser un univers plus loin que le seuil, donc pas d'arbitrage « descendre maintenant ou plus tard ». *Preuve : src/noyau/descente.ts:46 ; src/interface/descente.ts:180*
- **[forte]** Avec les 4 automates allumés, matériel, améliorations, recherches, Réentraînement et arbre se font seuls. Il reste au joueur : Théorèmes, Changement de paradigme, 3 dilemmes par univers, Descente, Réminiscences. Entre deux, c'est de l'attente. *Preuve : src/noyau/automates.ts:102-144 ; PLAN.md « Un automate pour le Changement de paradigme » listé comme non fait*
- **[moyenne]** L'architecture Récurrence récompense l'attente pure : son bonus monte pendant 240 minutes de cycle. *Preuve : src/contenu/architectures.ts:32-37 ; src/noyau/paradigme.ts:107-110*
- **[moyenne]** Attentes sans action en début de partie relevées par le simulateur : aucun achat abordable de 4 min 40 à 10 min 44, aucun texte de journal de 14 min 47 à 21 min 27, et le deuxième cycle rejoue le premier pendant environ 14 minutes sans nouveau texte. *Preuve : TEST-JOUEURS.md:91,141,146 (hypothèses tirées du simulateur, test réel non mené)*
- **[moyenne]** Aucun objectif de moyen ou long terme n'est affiché hors de l'onglet Prestige : la ligne « Prochain » ne vise jamais un Paradigme, une Descente, la mise en ligne, une Recherche ou un nœud. En fin de partie elle retombe sur « prochain exemplaire du matériel le plus rentable ». *Preuve : src/noyau/objectif.ts:34-65,70-76*
- **[moyenne]** Aucun retour sur ses propres parties : pas de durée du cycle, pas de bilan après reset, pas d'historique ni de record. Les statistiques se limitent à 6 compteurs globaux. *Preuve : src/interface/retention.ts:60-65 ; src/main.ts:97-112*
- **[moyenne]** Les choix structurants sont rares : 3 architectures (choix refait à chaque ère, effet toujours proportionnel aux Paradigmes), 3 dilemmes à 2 réponses qui ne changent qu'un multiplicateur, 6 lois subies (retirables contre 1 Écho). *Preuve : src/contenu/architectures.ts:23-45 ; src/contenu/dilemmes.ts:32-102 ; src/contenu/lois.ts:59-100*
- **[faible]** Hors Réminiscence Veille (2 Échos, donc pas avant la 2e Descente), les automates ne travaillent pas pendant les absences : le retour hors-ligne crédite du Calcul mais ne fait avancer aucune couche de prestige. *Preuve : src/noyau/horsligne.ts:36-44 ; src/contenu/reminiscences.ts:39-45*
- **[faible]** Le récit écrit à la main, principal moteur de curiosité, s'arrête à la Profondeur 3 pour l'histoire principale ; ensuite le journal est assemblé à partir de fragments (7 moments par univers). *Preuve : src/contenu/journal.ts:531-540 ; src/noyau/journalUnivers.ts:16-17,23*

### Faits chiffrés

- 3 réinitialisations, 6 ressources (Calcul, Intuitions, Données, Confiance, Paradigmes, Échos), 6 onglets (Matériel, Amélio., En ligne, Prestige, Bilan, Param.) : index.html:314-366
- Seuil de la première Intuition : 1 000 000 de Calcul cumulé dans le cycle (src/noyau/prestige.ts:14) ; panneau visible à 10 % (src/interface/prestige.ts:31)
- Intuitions gagnées = plancher(racine(Calcul cumulé / 1e6) x bonus) : src/noyau/prestige.ts:34-36
- Arbre : 6 nœuds, coûts 1, 1, 1, 1, 2, 4, soit 10 Intuitions : src/contenu/intuitions.ts:33-82
- Théorèmes : 3, coûts de base 5, 3, 4 et croissance x3, x2, x3 par niveau : src/contenu/theoremes.ts:19-44
- Mise en ligne : 250 000 Calcul (src/noyau/deploiement.ts:18) ; Confiance +1 par minute (ligne 30) ; subvention x1,25 aux seuils 5, 15, 30, 60, 120 (lignes 33-34)
- Recherche : 6 projets à 50, 200, 500, 2 000, 5 000 et 20 000 Données : src/contenu/recherches.ts:24-67
- Dilemmes : 3, à 10, 40 et 90 de Confiance : src/contenu/dilemmes.ts:36,57,81
- Premier Paradigme à 40 Intuitions gagnées dans l'ère, puis +1 à chaque doublement (80, 160...) : src/noyau/paradigme.ts:15,34-39 ; panneau visible à 25 % soit 10 Intuitions (ligne 18)
- Chaque Paradigme : +100 % de production, soit x(Paradigmes + 1) : src/noyau/paradigme.ts:102
- Architectures : 3 (Attention 0,5 % par exemplaire ; Récurrence 5 % par minute, plafond 240 min ; Diffusion +50 % d'Intuitions et 2 % de production/s par clic), toutes par Paradigme : src/contenu/architectures.ts:23-45
- Descente : 100 Paradigmes, +20 % par Profondeur (src/noyau/descente.ts:13-15) ; panneau visible à 50 % (ligne 17) ; gain fixe de 1 Écho (ligne 46)
- Écho : production x3 chacun (src/noyau/echos.ts:12) ; retirage des lois : 1 Écho (ligne 14)
- Réminiscences : 3 (Héritage 1 Écho, Veille 2 Échos, Écho long 1 + niveau, +0,5 par niveau) : src/contenu/reminiscences.ts:28-56
- Lois : 6 ; une par univers des Profondeurs 1 à 4, deux à partir de la Profondeur 5 : src/contenu/lois.ts:59-100, src/noyau/univers.ts:30
- Automates : 4, débloqués à 5 Réentraînements, 1 Changement de paradigme, 3 Changements, 1 Descente : src/noyau/automates.ts:102-144
- Succès : 30, +2 % de production chacun : src/contenu/succes.ts, src/noyau/succes.ts:10
- Confirmation des trois resets : 2 clics en 4 000 ms (src/interface/prestige.ts:29, paradigme.ts:16, descente.ts:29) ; voile de 1 500 ms (src/main.ts:95)
- Hors-ligne : 8 h, 24 h avec le nœud Rêve éveillé : src/noyau/prestige.ts:16, src/contenu/intuitions.ts:56
- Rythme simulé (README.md:112-119, mesures de la version 1.7.0) : premier Réentraînement 36 min, mise en ligne 50 min, arbre complet 1 h 19, premier Changement de paradigme 1 h 26, première Descente 2 h 40, univers 2 à 4 environ 1 h 30 chacun
- Rythme simulé de l'interface (TEST-JOUEURS.md:92-98,115-118) : onglet Prestige visible à 21 min 27, journal qui explique le Réentraînement à 32 min 08, Réentraînement possible à 36 min 28, panneau Paradigme à 1 h 17 min 58
- Durée d'un univers selon la loi, par simulation : de 59 min à 1 h 50 (CHANGELOG.md, version 1.8.0)
- Version du jeu : 1.9.2 (README.md:22) ; sauvegarde en version 12 (CHANGELOG.md, 1.9.0)
- Paliers de quantité du matériel : 25, 50, 100 puis le double, x2 chacun (x3 avec le nœud Architecture profonde) : src/noyau/materiel.ts:76-92

### Questions ouvertes du lecteur

- Le test avec 3 à 5 vraies personnes est préparé mais pas mené (PLAN.md, « test à mener ») : les frictions listées viennent de la lecture du code et des hypothèses de TEST-JOUEURS.md, aucune n'est observée sur un joueur.
- PLAN.md pose comme règle du dégraissage « On ne touche pas : les trois prestiges, l'arbre d'Intuitions, les Réminiscences ». La refonte demandée lève-t-elle cette règle, et jusqu'où (renommer et mieux expliquer, ou changer le nombre de couches) ?
- Faut-il garder trois couches de réinitialisation ? Le récit en dépend (actes II, IV et V, entrées de journal déclenchées par reentrainements, changements, profondeur dans src/contenu/journal.ts).
- Toute modification des couches touche la sauvegarde (version 12, migrations dans src/sauvegarde/sauvegarde.ts) : que deviennent les parties en cours ?
- Le rythme n'est mesuré que jusqu'à la Profondeur 7 et sans Réminiscences (README.md:121, PLAN.md) : l'ennui signalé « au bout d'un moment » se situe-t-il avant la première Descente (2 h 40) ou dans les univers suivants ?
- Les mesures de rythme du README datent de la version 1.7.0 ; elles n'ont pas été refaites dans ce passage (lecture seule, aucun script lancé).
- La fin de la demande (« propose les mois ») est ambiguë : probablement « propose-les-moi », mais cela peut aussi vouloir dire un calendrier par mois.

## A.6 Les décisions du joueur à moyen et long terme

Périmètre : profondeur de jeu après la première heure. Tous les chemins cités sont relatifs à  (lecture seule, aucun fichier du projet touché ; `git status` vide après analyse). Tel qu'il est codé, ÉPOQUES n'a aucun choix exclusif durable : l'arbre (6 nœuds, 10 Intuitions au total), les 18 améliorations et les 6 recherches s'achètent TOUS à chaque fois, et dès 1 h 32 de jeu simulé un cycle épuise tout son contenu fini en 2 à 37 secondes, le reste du cycle n'étant plus que l'empilement de substrats générés. Les trois seuls vrais choix (architecture, réponses aux dilemmes, ordre de dépense des Échos) ne pèsent presque rien : en rejouant le joueur simulé du projet, la première Descente tombe entre 2 h 37 min 34 s et 2 h 42 min 27 s quelle que soit l'architecture, et à 27 secondes près quelles que soient les réponses aux dilemmes. Chaque univers a la même forme (6 Changements de paradigme, 26 à 43 Réentraînements, 1 h 33 à 1 h 50 jusqu'à la Profondeur 6), avec les mêmes 8 matériels, les mêmes 18 améliorations, le même arbre et les mêmes 3 dilemmes ; seule change une loi tirée parmi 6, qui peut se répéter deux univers de suite. Les quatre automates ne suppriment pas les dernières actions, ils laissent les plus mécaniques : acheter les Théorèmes un niveau à la fois (environ 360 à 490 clics par univers, mesure hors projet), cliquer « Changer de paradigme », et surtout relancer chaque cycle à la main, car après tout Réentraînement le matériel est invisible tant que le Calcul cumulé du cycle est à 0 : l'Acheteuse n'achète rien et la production reste à 0 sans clic (vérifié : 1 h de jeu ouvert sans clic = production 0 ; une absence de 8 h avec Veille + Réentraîneuse = 1 Réentraînement puis plus rien). Les succès (30) sont des jalons du chemin unique : 20 sont obtenus à la première Descente (2 h 40), 25 à 11 h, aucun ne demande de jouer autrement. Il n'y a ni risque, ni défi choisi, ni récompense différente selon la difficulté de la loi. Toutes les listes finies sont vues vers 1 h 50, les derniers systèmes arrivent à la première Descente (2 h 40), et après la Profondeur 3 (environ 6 h) plus rien de nouveau n'apparaît hormis des niveaux d'« Écho long » et des textes.

### Mécaniques

#### Clic « Entraîner »

**Rôle.** Seule action jamais automatisée ; amorce obligatoire de chaque cycle

**Règle exacte.** Valeur = (améliorations de clic × nœud Doigté ×5 × Théorème clic ×2/niveau) + production/s × part, où part = 0,01 (amélioration Rétropropagation) + 0,02 × Paradigmes (architecture Diffusion) + 10 (loi « Les gestes pèsent »). Bouton maintenu ou Espace : 1 pas toutes les 125 ms, soit 8/s. Sous la loi « Les mains sont liées », le clic vaut 0 dès qu'un matériel produit. Calcul dérivé des constantes (non mesuré) : bouton maintenu = production ×81 sous « Les gestes pèsent », et environ ×20,7 avec Diffusion à 123 Paradigmes.

**Code.** src/noyau/actions.ts:15-28 ; src/interface/rendu.ts:35-36,166-194 ; src/noyau/paradigme.ts:122-126 ; src/contenu/lois.ts:68-72

**Mots montrés au joueur.** « Entraîner » ; « +N par clic » ; « Maintiens pour enchaîner (ou Espace). » ; « Les mains sont liées : ici, cliquer ne rapporte rien. »

#### Matériel et substrats

**Rôle.** Production de Calcul ; seul puits de dépense sans fin

**Règle exacte.** 8 générateurs écrits (coût de base 15 à 330 000 000 ; les 3 derniers exigent la mise en ligne), puis substrats infinis : chaque rang coûte ×25 et produit ×4 (donc rendement de plus en plus mauvais), Données ×3 par rang. Prix ×1,15 par exemplaire. Paliers à 25, 50, 100 puis doublement : production ×2 (×3 avec le nœud Architecture profonde, +1 avec la loi « Le nombre fait la force »). Un générateur n'apparaît que si on en possède ou si le Calcul CUMULÉ du cycle atteint la moitié de son prix ; un substrat exige en plus le rang précédent. Aucune amélioration ne vise les substrats. Achat ×1, ×10, ×max, « Tout acheter » (touche A, jusqu'à 2 000 achats, prend le meilleur ratio prix/production abordable).

**Code.** src/contenu/generateurs.ts:23-83,96-97,132-147 ; src/noyau/materiel.ts:14,78-92,137-144 ; src/noyau/automates.ts:35-81 ; src/noyau/catalogue.ts:20-26

**Mots montrés au joueur.** « +N / s chacun · ×2 à 25 » ; « ×10 » ; « ×max » ; « Tout acheter » ; « complet » ; « Substrat de rang N »

#### Améliorations

**Rôle.** Multiplicateurs à acheter une fois par cycle

**Règle exacte.** 18 au total : 4 de clic, 2 par générateur pour les 5 premiers (à 10 et 40 exemplaires, ×2 chacune), 1 par générateur orbital (à 10 exemplaires, ×2), 1 globale ×1,25. Coût total 3 532 410 250 Calcul, la plus chère 3,3 milliards. Aucune n'en exclut une autre. Toutes perdues à chaque Réentraînement.

**Code.** src/contenu/ameliorations.ts:30-191 ; src/noyau/ameliorations.ts:8-33 ; src/noyau/prestige.ts:64

**Mots montrés au joueur.** « N / 18 acquises » ; « Tout acheter » ; « Toute la production ×1,25 » ; « Clic ×2 »

#### Réentraînement et arbre d'Intuitions

**Rôle.** Prestige 1 et boutique permanente dans l'ère

**Règle exacte.** Intuitions = ⌊√(Calcul cumulé / 1 000 000) × bonus⌋. Efface Calcul, Calcul cumulé, matériel, améliorations, Données, recherches. Arbre : 6 nœuds, coûts 1,1,1,1,2,4 = 10 Intuitions, prérequis en chaîne, aucun nœud exclusif : production ×3 ; clic ×5 ; hors-ligne 24 h ; 1 000 Calcul au départ ; production ×(1 + 0,5 × √Intuitions de l'ère) ; paliers ×3. Dépenser des Intuitions ne retarde pas le Paradigme, qui compte les Intuitions gagnées dans l'ère. Confirmation en deux clics sous 4 s.

**Code.** src/noyau/prestige.ts:14,34-70,102-149 ; src/contenu/intuitions.ts:33-82 ; src/interface/prestige.ts:29,84-102 ; outils/partie.ts:108-109

**Mots montrés au joueur.** « Réentraîner (+N Intuitions) » ; « Cliquer encore pour tout réentraîner » ; « N Intuitions à dépenser » ; « Acquis » ; « Demande : … » ; « Intuition de ce cycle »

#### Théorèmes

**Rôle.** Puits d'Intuitions répétable une fois l'arbre complet

**Règle exacte.** 3 Théorèmes à niveaux illimités : Convergence (production ×1,5/niveau, coût 5 × 3^niveau), Approximation universelle (clic ×2, coût 3 × 2^niveau), Généralisation (Données ×2, coût 4 × 3^niveau). Visibles quand les 6 nœuds sont acquis. Perdus à chaque Changement de paradigme. Un clic = un niveau, pas d'achat multiple, aucun automate. La pastille de l'onglet ne les signale que tant qu'aucun n'est acheté dans l'ère.

**Code.** src/contenu/theoremes.ts:19-44 ; src/noyau/theoremes.ts:13-41 ; src/noyau/paradigme.ts:76 ; src/interface/prestige.ts:114-129,177-189 ; src/interface/onglets.ts:26-27 ; src/noyau/automates.ts:127

**Mots montrés au joueur.** « Répétable : toute la production ×1,5 par niveau · niveau N, soit ×… »

#### Mise en ligne, Données, Recherche, Confiance, subventions

**Rôle.** Couche « acte III » : ressources passives

**Règle exacte.** Mise en ligne : 250 000 Calcul, après 1 Réentraînement et 1 Centre de données, définitive dans l'univers (à refaire après chaque Descente sans Héritage). Données/s par exemplaire : 0,1 / 0,3 / 0,9 / 2,7 puis ×3 par rang ; production × (1 + 0,5 × log10(Données + 1)). 6 recherches payées en Données (50, 200, 500, 2 000, 5 000, 20 000 = 27 750) : Données ×2 et ×3, Confiance ×2 et ×3, production ×2, Intuitions ×1,5 ; perdues à chaque Réentraînement. Confiance : 1 par minute en ligne × recherches × dilemmes, purement fonction du temps ; subventions ×1,25 à 5, 15, 30, 60, 120 puis à chaque doublement. La Confiance survit aux Réentraînements et Paradigmes, repart à 0 à la Descente.

**Code.** src/noyau/deploiement.ts:18,21-34,39-53,95-159 ; src/contenu/recherches.ts:24-67 ; src/noyau/prestige.ts:65-67 ; src/interface/deploiement.ts:184-198

**Mots montrés au joueur.** « Mettre GRAINE en ligne (250 000 Calcul) » ; « les dépenser en Recherche fait baisser ce bonus » ; « N subventions obtenues, soit une production ×… » ; « Prochaine à N de Confiance » ; « N / 6 menées »

#### Dilemmes

**Rôle.** Choix narratifs à effet chiffré, une réponse par univers

**Règle exacte.** 3 dilemmes, 2 réponses chacun, posés à 10, 40 et 90 de Confiance. La question du soir : Confiance ×1,5 ou Données ×2. L'offre : Confiance ×2 ou (production ×2 et Confiance ×0,5). L'interrupteur : (production ×1,5 et Confiance ×1,5) ou Intuitions ×1,5. Réponse définitive pour l'univers, deux clics ; rejoués à l'identique après chaque Descente (même texte).

**Code.** src/contenu/dilemmes.ts:32-102 ; src/noyau/dilemmes.ts:26-53 ; src/interface/deploiement.ts:30-39,103-151 ; PLAN.md:245-246

**Mots montrés au joueur.** « Une question se posera à 10 de Confiance. » ; « Cliquer encore pour répondre » ; « Confiance gagnée ×1,5 » ; « Toute la production ×2 · Confiance gagnée ×0,5 »

#### Changement de paradigme et architectures

**Rôle.** Prestige 2 ; seul « build » du jeu

**Règle exacte.** Paradigmes gagnés = 1 à 40 Intuitions de l'ère puis +1 à chaque doublement (2 à 80, 3 à 160…). Efface Intuitions, arbre, Théorèmes et cycle ; Calcul remis à 0. Production × (Paradigmes + 1). Une architecture active parmi 3, rechoisie à chaque changement : Attention ×(1 + Paradigmes × 0,005 × exemplaires possédés) ; Récurrence ×(1 + Paradigmes × 0,05 × minutes de cycle, plafond 240 min) ; Diffusion Intuitions ×(1 + 0,5 × Paradigmes) et clic +2 % de la production/s par Paradigme. Aucun automate (il faudrait lui dire quelle architecture adopter).

**Code.** src/noyau/paradigme.ts:15,34-39,63-126 ; src/contenu/architectures.ts:23-45 ; src/interface/paradigme.ts:18-33,116-130 ; PLAN.md:248

**Mots montrés au joueur.** « Changer de paradigme (+N Paradigmes, « Attention ») » ; « Cliquer encore pour tout effacer et adopter « … » » ; « Active, conservée » ; « Prochaine » ; « Pour qui achète beaucoup de matériel » ; « Paradigme suivant à N Intuitions gagnées dans l'ère »

#### Descente, lois, Échos, Réminiscences, déviation

**Rôle.** Prestige 3 et source de variété entre univers

**Règle exacte.** Seuil : ⌈100 × 1,2^Profondeur⌉ Paradigmes (100, 120, 144, 173, 208, 249…). Tout repart d'un état neuf sauf journal, statistiques, succès, automates, Réminiscences, déviations ; +1 Écho. Chaque Écho : production ×3 (dépensé ou non). Lois : 6 au catalogue, 1 par univers aux Profondeurs 1 à 4, 2 à partir de 5, tirage par graine ; rien n'empêche la même loi deux univers de suite. Réminiscences : Héritage (1 Écho, arrive déjà en ligne), Veille (2 Échos, automates pendant les absences), Écho long (1, puis 2, puis 3… : +0,5 au facteur par Écho, sans limite). Déviation : 1 Écho pour tirer d'autres lois pour le prochain univers.

**Code.** src/noyau/descente.ts:13-56 ; src/contenu/lois.ts:59-100 ; src/noyau/univers.ts:30-53,94-96 ; src/contenu/reminiscences.ts:28-56 ; src/noyau/echos.ts:12-14,21-44,95-105

**Mots montrés au joueur.** « Descendre à la Profondeur N (+1 Écho) » ; « Cliquer encore pour tout quitter et descendre » ; « Tirer d'autres lois (1 Écho) » ; « N Échos à dépenser » ; « Univers suivant : Profondeur N » ; « Aucune loi particulière ici. »

#### Automates

**Rôle.** Font les achats répétitifs à la place du joueur

**Règle exacte.** 4 automates, un passage par seconde jeu ouvert. Intendante (5 Réentraînements) : toutes améliorations et recherches abordables. Acheteuse de matériel (1 Changement de paradigme) : meilleur ratio prix/production parmi le matériel VISIBLE, 50 achats au plus par passage, économise sinon. Réentraîneuse (3 Changements) : réentraîne si gain ≥ 1 et gain ≥ Intuitions de l'ère. Mémoire réflexe (1 Descente) : rachète les nœuds, pas les Théorèmes. Débloqués pour toujours (comptés sur les statistiques), éteints par défaut, rangés dans l'onglet Améliorations. Non automatisés : clic, mise en ligne, dilemmes, Théorèmes, Changement de paradigme, Descente, Échos.

**Code.** src/noyau/automates.ts:29,35-63,102-153,168-172 ; src/main.ts:256-268 ; src/noyau/descente.ts:48-50 ; src/interface/retention.ts:87-99 ; index.html:127

**Mots montrés au joueur.** « Verrouillé » ; « Éteint » ; « Allumé » ; « Pour l'obtenir : Changer de paradigme 3 fois. » ; « actifs quand le jeu est ouvert » ; « actifs même pendant tes absences »

#### Succès

**Rôle.** Objectifs visibles d'avance, bonus permanent

**Règle exacte.** 30 succès, +2 % de production chacun, additif (×1,60 au maximum). 17 types de condition, tous des seuils du parcours normal : clics (100 / 1 000 / 10 000), Calcul produit (10^6 à plus de 10^308), 100 exemplaires, 8 matériels, substrat rang 1 et 5, 1 / 10 / 100 Réentraînements, arbre complet, 25 niveaux de Théorèmes, mise en ligne, 100 de Confiance, 1 Changement, 3 architectures, Profondeur 1 / 5 / 10, 1 h et 24 h de jeu, histoire lue, 3 dilemmes, « Rester ».

**Code.** src/contenu/succes.ts:41-222 ; src/noyau/succes.ts:10,12-49,69-71

**Mots montrés au joueur.** « N / 30 · production ×… (+2 % chacun) » ; « Succès : … »

#### Progression hors-ligne

**Rôle.** Créditer les absences

**Règle exacte.** Plafond 8 h, 24 h avec le nœud Rêve éveillé (nœud perdu à chaque Changement de paradigme). Sans Veille : production × durée, aucun achat. Avec Veille : l'absence est rejouée en 120 tranches au plus, d'au moins 60 s, les automates passant une fois par tranche (donc 50 achats de matériel et 1 Réentraînement au plus par tranche). Jamais de Changement de paradigme ni de Descente.

**Code.** src/noyau/horsligne.ts:20-44 ; src/noyau/prestige.ts:16,122-128 ; src/noyau/paradigme.ts:75

**Mots montrés au joueur.** « Progression hors-ligne jusqu'à 24 h »

#### Ligne « Prochain objectif »

**Rôle.** Donner un but proche

**Règle exacte.** Candidats : une amélioration proposée, un matériel visible jamais acheté, la prochaine Intuition (seulement si le cycle a fait 10 % du chemin). Sinon, le prochain exemplaire du matériel le plus rentable. Elle retient celui auquel il manque le moins de Calcul. Elle ne parle jamais de Théorème, de Paradigme, de Descente, de dilemme ni de succès. Elle disparaît si aucun matériel n'est visible.

**Code.** src/noyau/objectif.ts:26,34-84 ; src/interface/rendu.ts:278-290

**Mots montrés au joueur.** « Prochain : Carte graphique dans 1 min » ; « À portée : … » ; « l'Intuition de ce cycle »

#### Fin facultative « Rester » et horloge du récit

**Rôle.** Épilogue ; datation du journal (aucun effet de jeu)

**Règle exacte.** À partir de la Profondeur 5, quand la Descente est possible, « Rester » pose un drapeau (succès « La console ouverte ») sans rien effacer ni arrêter. horloge.ts ne fait que redater les entrées du journal pour que les heures ne reculent pas : aucune règle de jeu.

**Code.** src/noyau/fin.ts:11-26 ; src/noyau/horloge.ts:60-78

**Mots montrés au joueur.** « Rester ici »

### Frictions de compréhension

- **[forte]** Après chaque Réentraînement, le joueur voit « 1 000 Calcul » (nœud Bagages) mais le panneau Matériel est caché et la ligne « Prochain » disparaît : un matériel jamais possédé n'apparaît que si le Calcul CUMULÉ du cycle atteint la moitié de son prix, et ce cumul vient d'être remis à 0. Rien n'explique qu'il faut cliquer pour faire réapparaître le Portable. *Preuve : src/noyau/prestige.ts:61-62 (calcul = départ, calculTotal = 0) ; src/noyau/materiel.ts:143 ; src/interface/rendu.ts:325 ; src/noyau/objectif.ts:71-73. Vérifié par script hors projet : Portable visible = false, meilleurMateriel = null juste après un Réentraînement avec l'arbre complet.*
- **[forte]** Quand changer de paradigme ? Le gain est logarithmique (1 à 40 Intuitions, 2 à 80, 3 à 160) alors qu'il faut 100 Paradigmes pour descendre. Le panneau n'affiche que le seuil du Paradigme suivant ; la règle utilisée par le joueur simulé (changer quand le gain vaut la moitié des Paradigmes détenus) n'est écrite nulle part pour le joueur. *Preuve : src/noyau/paradigme.ts:34-39 ; src/interface/paradigme.ts:124-130 ; outils/partie.ts:118-121 ; TEST-JOUEURS.md:152 (« Le panneau Paradigme ne dit pas qu'il faut des cycles plus longs »)*
- **[moyenne]** Deux compteurs d'Intuitions à distinguer : « à dépenser » et « gagnées dans l'ère ». Dépenser ne retarde pas le Paradigme et rien d'autre ne consomme les Intuitions, mais l'interface ne le dit pas : un joueur prudent peut thésauriser pour rien. *Preuve : src/noyau/etat.ts:30-33 ; outils/partie.ts:108-109 (« Cela ne retarde pas le Changement de paradigme, qui compte les Intuitions gagnées, pas celles qui restent ») ; src/interface/prestige.ts:158 ; src/interface/paradigme.ts:128-129*
- **[forte]** Les Théorèmes sont perdus à chaque Changement de paradigme et doivent être rachetés niveau par niveau après chaque Réentraînement, mais la pastille ne les signale que jusqu'au premier achat de l'ère. Le joueur doit se souvenir d'y revenir, alors qu'ils sont indispensables (voir limites). *Preuve : src/interface/onglets.ts:26-27 ; src/interface/prestige.ts:177-180 ; src/noyau/paradigme.ts:76 ; TEST-JOUEURS.md:156*
- **[moyenne]** Les automates sont débloqués par quatre conditions sans rapport entre elles (5 Réentraînements, 1 Changement, 3 Changements, 1 Descente), arrivent éteints, et sont rangés dans l'onglet Améliorations et non Prestige. La règle de la Réentraîneuse (« dès qu'un cycle rapporte autant d'Intuitions que tout le reste de l'ère ») demande de connaître la notion d'ère et de cumul. *Preuve : src/noyau/automates.ts:107-139 ; index.html:127 ; src/interface/retention.ts:97-98 ; TEST-JOUEURS.md:155*
- **[moyenne]** Les trois architectures sont décrites par des formules dans trois unités différentes (par exemplaire, par minute, par Paradigme), impossibles à comparer de tête, alors que leur effet mesuré sur le rythme est quasi nul. *Preuve : src/interface/paradigme.ts:20-31 (« +0,5 % de production par exemplaire de matériel possédé, par Paradigme », « +5 % de production par minute passée dans le cycle, par Paradigme (jusqu'à 4 h) ») ; mesure : première Descente entre 2 h 37 min 34 s et 2 h 42 min 27 s selon l'architecture*
- **[moyenne]** Les dilemmes s'affichent comme des multiplicateurs à arbitrer (Confiance ×2 contre production ×2 et Confiance ×0,5), ce que le plan du projet reconnaît lui-même comme « un multiplicateur à calculer ». Le premier parle d'« univers » avant que la notion existe. *Preuve : src/interface/deploiement.ts:37-39 ; PLAN.md:235 ; TEST-JOUEURS.md:151*
- **[moyenne]** Le texte des Données annonce un arbitrage (« les dépenser en Recherche fait baisser ce bonus »), mais les Données et les recherches sont de toute façon perdues à chaque Réentraînement, ce que l'onglet ne dit pas, et l'Intendante achète toutes les recherches sans tenir compte de cet arbitrage. *Preuve : src/interface/deploiement.ts:187-189 ; src/noyau/prestige.ts:65-67 ; src/noyau/automates.ts:120-121 ; TEST-JOUEURS.md:150*
- **[moyenne]** La ligne « Prochain » ne montre jamais d'objectif à moyen ou long terme : ni Théorème, ni Paradigme, ni Descente, ni succès. Passé la première heure elle n'annonce plus que le prochain exemplaire ou le prochain substrat. *Preuve : src/noyau/objectif.ts:34-76*
- **[faible]** Le plafond hors-ligne de 24 h dépend d'un nœud de l'arbre (Rêve éveillé) effacé à chaque Changement de paradigme : il retombe à 8 h sans avertissement jusqu'au rachat. *Preuve : src/noyau/prestige.ts:122-128 ; src/noyau/paradigme.ts:75*
- **[faible]** La première Descente apporte cinq mots nouveaux d'un coup (Écho, Réminiscence, loi, Profondeur, déviation). *Preuve : TEST-JOUEURS.md:157 ; src/interface/descente.ts:136-154*

### Limites de jouabilité

- **[forte]** Les automates ne peuvent pas enchaîner deux cycles : après tout Réentraînement, aucun matériel n'est visible (cumul du cycle à 0), donc l'Acheteuse n'achète rien et la production reste à 0 jusqu'à un clic manuel. Pendant une absence avec Veille, la Réentraîneuse réentraîne une fois puis tout s'arrête : le joueur retrouve un cycle vide. *Preuve : src/noyau/automates.ts:40 (ignore le matériel non visible) + src/noyau/materiel.ts:143 + src/noyau/prestige.ts:61-62. Vérifié par script hors projet (scratchpad, code du projet non modifié) : 3 600 s de jeu ouvert, 4 automates allumés, arbre complet, 0 clic → production 0, Calcul 1 000, matériel {} ; 2 clics relancent. Absence de 8 h avec Veille + Réentraîneuse → 1 Réentraînement, production au retour 0, matériel {}. Aucun test du projet ne couvre ce cas (src/noyau/echos.test.ts:206-215 vérifie seulement réentraînements ≥ 1).*
- **[forte]** Aucun choix exclusif, aucun build dans un cycle : les 6 nœuds, les 18 améliorations et les 6 recherches s'achètent tous, dans un ordre dicté par les prix. Un cycle se résume à « tout acheter puis attendre ». *Preuve : src/contenu/intuitions.ts:33-82 (10 Intuitions au total, alors qu'un cycle en rapporte jusqu'à 123 741 176 391 700 avant la première Descente) ; mesure avec le joueur simulé du projet : à partir de 1 h 32 les 18 améliorations sont toutes achetées en 37 s de cycle, puis en 2 à 3 s ; les 6 recherches en 2 à 59 s ; le reste des cycles de 8 min n'est que l'achat de substrats (rang 4 à 17).*
- **[forte]** Le choix d'architecture, seul « build » du jeu, ne change presque pas le rythme. *Preuve : Mesure hors projet avec le joueur simulé d'outils/partie.ts (graine 20261202), architecture forcée : rotation 2 h 40 min 04 s ; toujours Attention 2 h 39 min 15 s ; toujours Récurrence 2 h 42 min 27 s ; toujours Diffusion 2 h 37 min 34 s. 6 Changements de paradigme dans tous les cas. Réserve : ce joueur réentraîne toutes les 8 min et clique 3 fois/s pendant 10 min par cycle (src/noyau/simulation.ts:19).*
- **[forte]** Les dilemmes ne changent pas la façon de jouer : effet chiffré négligeable, tous posés tôt, identiques dans chaque univers. *Preuve : Mesure hors projet : premières réponses → première Descente à 2 h 40 min 04 s ; secondes réponses → 2 h 39 min 37 s (27 s d'écart). Les trois sont tranchés à 1 h 25 min 57 s (succès « Trois réponses »), soit 36 min après la mise en ligne, puis plus rien jusqu'à la Descente. PLAN.md:245-246 : le journal ne s'en souvient pas et le texte est celui de l'univers de départ à toutes les Profondeurs.*
- **[forte]** Tous les univers ont la même forme. Ce qui rend deux cycles identiques : mêmes 8 matériels dans le même ordre, mêmes 18 améliorations aux mêmes seuils, même arbre racheté en entier, mêmes 3 Théorèmes, mêmes 3 dilemmes, même arc de 7 moments de journal. *Preuve : Mesure avec le joueur simulé jusqu'à la Profondeur 6 : univers de 2 h 40, 1 h 50, 1 h 33, 1 h 42, 1 h 39, 1 h 37 ; exactement 6 Changements de paradigme par univers ; 43, 39, 37, 38, 32, 26 Réentraînements. src/contenu/fragments.ts:15 (7 moments par univers). outils/partie.ts:53 : « Le détail des achats n'est utile que pour le premier cycle : les suivants le répètent. »*
- **[forte]** La seule variété entre univers est une loi parmi 6, et elle peut se répéter : le tirage n'écarte pas la loi de l'univers précédent. *Preuve : src/noyau/univers.ts:39-53 (seules les lois d'un tirage dévié de la même Profondeur sont écartées). Graine de référence 20261202 : Profondeur 1 et 2 = « Les données s'érodent », 3 et 4 = « Le nombre fait la force ».*
- **[forte]** Avec les 4 automates allumés, ce qui reste au joueur est mécanique et sans décision : relancer chaque cycle par un clic, acheter les Théorèmes un niveau à la fois, cliquer « Changer de paradigme », répondre à 3 dilemmes, descendre. *Preuve : Mesure hors projet (un univers joué par agirAutomates une fois par seconde, comme src/main.ts:256-268) : Profondeur 1, Descente possible après 1 h 40 min 52 s, 178 Réentraînements automatiques, 179 débuts de cycle bloqués et 603 clics pour les relancer, 359 achats de Théorèmes, 12 Changements de paradigme, 3 dilemmes, 1 mise en ligne ; Profondeur 2 : 491 achats de Théorèmes, 222 cycles bloqués. Sans acheter de Théorème : pas de Descente en 8 h (108 Paradigmes sur 120). Pas d'achat multiple de Théorème : src/interface/prestige.ts:119.*
- **[forte]** Longues attentes sans décision ni texte, surtout la dernière ère avant chaque Descente. *Preuve : TEST-JOUEURS.md:158 : « La dernière ère avant chaque Descente, sans texte ni nouveau Paradigme, s'allonge : 24, 32, 32, puis 40 minutes ». Mesure hors projet avec automates : dernière ère de 25 min 46 s (Profondeur 1) et 1 h 01 min 15 s (Profondeur 2). Début de partie : aucun achat abordable de 4:40 à 10:44, aucun texte de 14:47 à 21:27 (TEST-JOUEURS.md:91).*
- **[moyenne]** Les succès ne donnent pas de buts après la première Descente et n'invitent jamais à jouer autrement : ce sont des jalons du chemin unique, avec un bonus marginal. *Preuve : Mesure avec le joueur simulé : 20/30 à 2 h 40 min, puis 5 seulement en 8 h 22 (en-dessous 2 h 40, cent-vies 4 h 58, derniere-page 6 h 03, dix-puissance-50 7 h 35, cinq-niveaux 9 h 25) ; restants à 11 h 02 : googol, 10^308, Profondeur 10, 24 h de jeu, « Rester ». Bonus +2 % additif (src/noyau/succes.ts:10) contre ×3 par Écho (src/noyau/echos.ts:12).*
- **[forte]** Contenu fini épuisé tôt : tout est vu vers 1 h 50, les derniers systèmes arrivent à 2 h 40, et la boutique d'Échos n'a que 3 articles. *Preuve : Joueur simulé : arbre complet 1 h 17 min 58 s ; 8 matériels 1 h 23 min 30 s ; 3 dilemmes 1 h 25 min 57 s ; 6 recherches dans un cycle vers 1 h 25 ; 18 améliorations dans un cycle vers 1 h 32 ; premier substrat 1 h 33 ; 3 architectures 1 h 50 min 15 s ; histoire principale (50 entrées) lue à 6 h 03. src/contenu/reminiscences.ts:28-56 : Héritage (1) + Veille (2) = 3 Échos, puis seul Écho long reste, à 1, 2, 3… Échos le niveau.*
- **[moyenne]** Ni risque, ni échec, ni défi choisi, et la difficulté d'une loi n'est pas récompensée : un univers lent rapporte le même Écho unique qu'un univers rapide. *Preuve : src/noyau/descente.ts:46 (neuf.echos = etat.echos + 1, quelle que soit la loi) ; CHANGELOG.md:54 (« un univers par loi : de 59 min (Les gestes pèsent) à 1 h 50 (Les données s'érodent) ») ; aucune condition de type défi dans src/contenu/succes.ts:6-31.*
- **[moyenne]** Hors-ligne peu utile avant la Réminiscence Veille (2 Échos, donc pas avant la Profondeur 2) : sans elle l'absence ne fait que production × durée, alors qu'en jeu actif la production change de plusieurs ordres de grandeur d'un cycle à l'autre. Avec Veille, l'absence s'arrête de toute façon au premier Réentraînement automatique (voir premier point) et ne change jamais de paradigme. *Preuve : src/noyau/horsligne.ts:36-44 ; src/contenu/reminiscences.ts:38-46 ; joueur simulé : 6,64e8 Calcul/s à la fin de l'ère 1, 1,79e13 à la fin de l'ère 2 (14 min plus tard).*
- **[moyenne]** Dans l'univers de départ, l'arbre se rachète à la main après chacun des 6 Changements de paradigme (la Mémoire réflexe n'arrive qu'à la première Descente) : 6 micro-cycles de quelques secondes, chacun avec un Réentraînement en deux clics et un nœud à acheter. *Preuve : src/noyau/automates.ts:128-129 ; joueur simulé : après chaque Paradigme, 5 à 6 cycles de 3 s à 2 min 27 s rapportant 1 à 8 Intuitions (ex. 1 h 50 min 24 s à 1 h 50 min 43 s : cycles de 10, 8, 4, 4, 3 s) ; src/interface/prestige.ts:84-102 (confirmation en deux clics).*
- **[moyenne]** Le nombre de Paradigmes a peu d'effet direct : +100 % additif chacun. Son rôle réel est de servir de porte vers la Descente, ce qui fait de l'ère une barre de progression plus qu'une décision. *Preuve : src/noyau/paradigme.ts:102 (facteur = Paradigmes + 1). Calcul dérivé : passer de 81 à 123 Paradigmes (dernière ère de 24 min 42 s du joueur simulé) multiplie la production par 124/82, soit environ 1,5.*
- **[faible]** Dans deux contextes, le levier le plus fort est de garder un bouton enfoncé, ce qui n'est pas une décision ; dans un troisième, le clic est supprimé. *Preuve : Calcul dérivé des constantes, non mesuré : loi « Les gestes pèsent » = 10 s de production par clic × 8 clics/s (src/contenu/lois.ts:70-71, src/interface/rendu.ts:36) ; Diffusion = 0,02 × Paradigmes par clic (src/noyau/paradigme.ts:125) ; loi « Les mains sont liées » : src/noyau/actions.ts:15-21. Le joueur simulé ne modélise pas le maintien (3 clics/s pendant 600 s : src/noyau/simulation.ts:19).*

### Faits chiffrés

- Contenu fini : 8 générateurs écrits + substrats infinis (×25 coût, ×4 production par rang) ; 18 améliorations (total 3 532 410 250 Calcul) ; 6 nœuds d'arbre (10 Intuitions) ; 3 Théorèmes à niveaux illimités ; 6 recherches (27 750 Données) ; 3 architectures ; 3 dilemmes à 2 réponses ; 6 lois ; 3 Réminiscences ; 4 automates ; 30 succès ; 50 entrées de journal principal + 9 annexes ; 7 moments de journal par univers.
- Seuils : première Intuition à 1 000 000 de Calcul cumulé (src/noyau/prestige.ts:14) ; mise en ligne 250 000 Calcul (src/noyau/deploiement.ts:18) ; premier Paradigme à 40 Intuitions de l'ère (src/noyau/paradigme.ts:15) ; Descente à ⌈100 × 1,2^Profondeur⌉ Paradigmes (src/noyau/descente.ts:13-22) ; dilemmes à 10, 40, 90 de Confiance ; subventions à 5, 15, 30, 60, 120 puis doublement.
- Rythme du joueur simulé du projet (graine 20261202, rejoué hors projet, identique à TEST-JOUEURS.md) : 1er Réentraînement 36 min 28 s ; mise en ligne vers 50 min ; Intendante 1 h 14 min 04 s ; arbre complet et Théorèmes 1 h 17 min 58 s ; 1er Paradigme et Acheteuse 1 h 25 min 58 s ; Réentraîneuse (3e Paradigme) 1 h 50 min 14 s ; 1re Descente et Mémoire réflexe 2 h 40 min 04 s.
- Univers de départ du joueur simulé : 43 Réentraînements, 6 Changements de paradigme (gains 3, 12, 12, 16, 38, 42 = 123 Paradigmes), ères de 1 h 26, 14 min 24 s, 9 min 52 s, 8 min 29 s, 16 min 39 s, 24 min 42 s ; 23 262 clics ; 7 améliorations sur 18 achetées au premier cycle.
- Univers suivants (joueur simulé) : Profondeur 2 à 4 h 30 min 24 s, 3 à 6 h 03 min 42 s, 4 à 7 h 46 min 03 s, 5 à 9 h 25 min 14 s, 6 à 11 h 02 min 21 s ; 215 Réentraînements et 36 Changements au total ; 25/30 succès.
- Architecture forcée, première Descente : Attention 2 h 39 min 15 s (146 Paradigmes), Récurrence 2 h 42 min 27 s (105), Diffusion 2 h 37 min 34 s (129), rotation 2 h 40 min 04 s (123). Réponses aux dilemmes : 2 h 40 min 04 s (premières) contre 2 h 39 min 37 s (secondes).
- Épuisement du contenu d'un cycle : toutes les améliorations en 37 s (cycle 14), 23 s, 11 s, 6 s, 3 s, 2 s ; toutes les recherches en 448 s (cycle 7) puis 59 s, 46 s, 25 s, 10 s, 2 s ; rang de substrat atteint en 8 min : 4, 4, 4, 8, 15, 6, 12, 17.
- Univers joué par les 4 automates (mesure hors projet, Profondeur 1) : 1 h 40 min 52 s, 178 Réentraînements automatiques, 179 débuts de cycle sans production, 603 clics de relance, 359 achats de Théorèmes, 12 Changements de paradigme, 3 dilemmes, 1 mise en ligne, 1 achat d'Écho. Sans Théorèmes : 108 Paradigmes sur 120 après 8 h.
- Blocage vérifié : après un Réentraînement avec arbre complet, Calcul = 1 000, Calcul cumulé = 0, Portable invisible, production 0 après 3 600 s d'automates sans clic ; valeur d'un clic 5, 2 clics pour relancer. Absence de 8 h avec Veille : 1 Réentraînement, production 0 au retour.
- Automates : un passage par seconde (src/main.ts:257), 50 achats de matériel au plus par passage (src/noyau/automates.ts:29) ; « Tout acheter » 2 000 achats (src/noyau/automates.ts:66) ; hors-ligne avec Veille 120 tranches d'au moins 60 s (src/noyau/horsligne.ts:20-21) ; plafond hors-ligne 8 h, 24 h avec Rêve éveillé.
- Lois, durée d'un univers selon le CHANGELOG.md:54 : de 59 min (« Les gestes pèsent ») à 1 h 50 (« Les données s'érodent ») ; 1 loi par univers jusqu'à la Profondeur 4, 2 ensuite (src/noyau/univers.ts:30).
- Journal : textes écrits à la main pour les Profondeurs 1 à 5 (17 scènes), puis une arrivée écrite aux Profondeurs 10, 15, 20, 25, 30, 40, 50, 75, 100 ; le reste est assemblé à partir de 7 à 12 variantes par groupe (src/contenu/fragments.ts:68-350).
- Scripts de mesure (hors projet, lisent le code TypeScript du projet sans le modifier) : (dossier temporaire de session)/sim/run.mjs, long.mjs, auto.mjs, auto2.mjs, blocage.mjs, prep.mjs. Fichiers clés lus : src/noyau/automates.ts, materiel.ts, prestige.ts, paradigme.ts, descente.ts, deploiement.ts, dilemmes.ts, succes.ts, horsligne.ts, objectif.ts, univers.ts, echos.ts, theoremes.ts, simulation.ts ; src/contenu/*.ts ; outils/partie.ts ; CHANGELOG.md ; PLAN.md ; TEST-JOUEURS.md.

### Questions ouvertes du lecteur

- Le blocage après chaque Réentraînement (matériel invisible tant que le Calcul cumulé du cycle est à 0, donc automates et Veille à l'arrêt) est-il voulu ? Il rend la Réentraîneuse et la Veille incapables d'enchaîner des cycles, et il n'est couvert par aucun test.
- Aucun vrai joueur n'a encore été observé (PLAN.md:237 : « test à mener ») : tous les temps cités sont ceux d'un joueur simulé qui achète de façon optimale, réentraîne toutes les 8 minutes et clique 3 fois/s pendant 10 minutes par cycle. Un humain sera plus lent et pourrait tirer plus de la Diffusion ou des « gestes qui pèsent » en gardant le bouton enfoncé.
- Le rythme au-delà de la Profondeur 7 et avec des Réminiscences n'est pas mesuré par le projet (PLAN.md:249) ; je n'ai mesuré que jusqu'à la Profondeur 6 sans Réminiscence, et deux univers avec automates.
- Faut-il garder trois couches de remise à zéro si la deuxième (Paradigme) sert surtout de porte vers la troisième et que son choix d'architecture ne pèse pas sur le rythme ? La question relève de la refonte du prestige, hors de ce périmètre.
- Les lois doivent-elles devenir des défis choisis avec une récompense proportionnelle, plutôt qu'un tirage imposé qui rapporte toujours 1 Écho ? Aujourd'hui la déviation coûte 1 Écho pour changer de loi sans rien y gagner d'autre.
- Les Théorèmes doivent-ils rester manuels ? Ils sont indispensables (pas de Descente en 8 h sans eux dans ma mesure) mais ne demandent aucun choix : tout s'achète, un clic par niveau.
- Le plan prévoit de retravailler les dilemmes « avec des conséquences dans le récit plutôt qu'un multiplicateur à calculer » (PLAN.md:235) : cette piste n'est pas commencée.

---
# Annexe B : les quatre refontes d'origine

Chaque concepteur a travaillé seul, sous un angle imposé. La fusion (partie II) a gardé la version la plus précise de chaque idée ; les variantes écartées sont ici.

## B.1 Angle « clarté sans casser »

**Vision.** Les trois couches, leurs formules, leurs seuils et leurs monnaies restent exactement ce qu'ils sont : aucune des 18 entrées de journal liées au prestige n'est à recâbler, et la sauvegarde ne reçoit que des champs en plus (version 13). Ce qui change, c'est que chaque couche se présente de la même façon, dans le même ordre : une fiche « Perdu / Gardé / Gagné » tirée d'une table unique vérifiée par un test, la boutique visible avant de repartir, un repère « bon moment » sur le bouton, et les effets donnés en valeur actuelle plutôt qu'en formule. Une règle de cohérence tient l'ensemble : le repère affiché, la pastille de l'onglet, la ligne « Plus loin » et les automates appellent la même fonction, donc le jeu ne dit jamais deux choses différentes. Le vocabulaire est ramené à une grille de trois mots par couche (action, gain, période) et un lexique s'ouvre au fil des découvertes. Limite assumée de cet angle : il traite à fond l'incompréhension et retire les gestes mécaniques (blocage de début de cycle, Théorèmes niveau par niveau, automates éteints), mais il n'ajoute ni décision exclusive ni contenu nouveau ; les causes d'ennui 1, 3, 4, 6, 7 et 10 de la critique restent entières. Vérifié par moi en lecture seule dans le code (aucun fichier modifié) : textes des trois panneaux, règle de visibilité du matériel, règle de la pastille, candidats de « Prochain », migrations, et absence de toute mention des automates dans le journal et les succès.

### Modèle cible

**Couches.**

- 1. RÉENTRAÎNER (période : cycle ; gain : Intuitions). Condition inchangée : gain d'au moins 1 Intuition, soit 1 million de Calcul produit dans le cycle ; 4 fois plus de Calcul = 2 fois plus d'Intuitions (1 à 1 million, 2 à 4 millions, 10 à 100 millions). Efface : Calcul, matériel, améliorations, Données, Recherches. Garde : Intuitions, arbre, Théorèmes, mise en ligne, Confiance et subventions, réponses aux dilemmes, Paradigmes, architecture, Échos, Réminiscences, automates, succès, statistiques, journal. Gagne : +N Intuitions. Seul ajustement : le cycle repart avec au moins 15 Calcul (prix du premier Portable) pour que la production redémarre sans clic. Dépense inchangée : arbre de 6 éléments (1, 1, 1, 1, 2, 4 = 10 Intuitions) puis 3 Théorèmes répétables.
- 2. CHANGER DE PARADIGME (période : ère ; gain : Paradigmes). Condition inchangée : 40 Intuitions gagnées dans l'ère pour le premier Paradigme, puis +1 à chaque doublement (80, 160, 320...). Efface : tout ce qu'efface un Réentraînement, plus les Intuitions (dépensées ou non), l'arbre et les Théorèmes ; conséquences dites à l'écran : base du clic ×1 au lieu de ×5, absences comptées 8 h au lieu de 24 h, tant que l'arbre n'est pas racheté. Garde : Paradigmes déjà gagnés, mise en ligne, Confiance, réponses aux dilemmes, numéro de cycle, Échos, Réminiscences, automates, succès, statistiques, journal. Gagne : +N Paradigmes, production ×(Paradigmes + 1), et l'architecture choisie parmi Attention, Récurrence, Diffusion. Les Paradigmes ne se dépensent toujours pas : ils multiplient et servent de jauge vers la Descente.
- 3. DESCENDRE (période : univers, numéroté par la Profondeur ; gain : Échos). Condition inchangée : Paradigmes ≥ ⌈100 × 1,2^Profondeur⌉, soit 100, 120, 144, 173, 208. Efface : tout l'univers (Calcul, matériel, améliorations, Données, Recherches, Intuitions, arbre, Théorèmes, Paradigmes, architecture, numéros de cycle et d'ère, Confiance, réponses aux dilemmes, mise en ligne sauf avec Héritage). Garde : Échos, Réminiscences, tirages de lois payés, automates et leur réglage, succès (+2 % chacun), statistiques, journal, graine. Gagne : toujours +1 Écho et +1 Profondeur, quel que soit l'excédent de Paradigmes ; chaque Écho multiplie la production par 3 (3 + 0,5 par niveau d'Écho long), dépensé ou non. Dépense inchangée : Héritage 1 Écho, Veille 2, Écho long 1 puis +1 par niveau, nouveau tirage des lois 1 Écho.

**Monnaies.**

- Calcul : ressource du cycle. Deux nombres affichés seulement : le solde, et « Calcul produit dans ce cycle » (ancien « Calcul cumulé »).
- Intuitions : affichées « 12 à dépenser · 245 gagnées dans cette ère », avec la phrase « Dépenser ne retarde pas le Paradigme ».
- Paradigmes : un seul nombre, jamais dépensé, toujours affiché avec sa jauge « 27 sur 100 pour descendre ».
- Échos : affichés « 3 Échos : production ×27 · 1 à dépenser », avec la phrase « Un Écho dépensé continue de multiplier ».
- Données et Confiance (onglet En ligne) : inchangées, avec la mention « Les Données et les Recherches repartent de zéro à chaque Réentraînement ; la Confiance reste ».

**Mots que le joueur doit apprendre.**

- Réentraîner
- Intuition
- cycle
- arbre d'Intuitions
- Théorème
- Changer de paradigme
- Paradigme
- ère
- architecture
- Descendre
- Écho
- univers (son numéro : Profondeur)
- loi
- Réminiscence
- automate

**Ce qui disparaît.**

- Le mot « Prestige » (onglet renommé « Repartir »).
- « Calcul cumulé », « Déploiement » comme titre de panneau, « déviation / dévier », « paliers de quantité », « Demande : ... » à la place du prix, « Intuitions gagnées dans l'ère » dans sa forme longue.
- La phrase « Seul le journal te suit » et les trois textes « efface / reste » écrits à la main (remplacés par les fiches générées), ainsi que les commentaires faux de src/noyau/descente.ts:38, src/noyau/etat.ts:52, src/noyau/prestige.ts:49-50, src/contenu/intuitions.ts:3.
- La formule brute de Résonance « ×(1 + 0,5 × √Intuitions...) » et les taux d'architecture non calculés.
- L'arbre caché avant le premier Réentraînement, les Réminiscences cachées avant le premier Écho, et la disparition de l'arbre et du panneau Paradigme après chaque Descente.
- La pastille allumée dès +1 Intuition ou dès qu'un Écho traîne.
- L'écran vide et la production à zéro après un Réentraînement.
- L'achat des Théorèmes un niveau par clic et les automates livrés éteints.
- Le nom de l'élément d'arbre « Architecture profonde », renommé « Réseau profond » (identifiant inchangé) pour que « architecture » ne désigne plus qu'Attention, Récurrence, Diffusion.
- L'empilement des trois panneaux ouverts en même temps dans une seule colonne.

### Parcours du joueur

Les horaires sont ceux du joueur simulé du projet (graine 20261202), repris de l'analyse existante. Les règles de fond ne changeant pas, ils restent valables à quelques minutes près, sauf là où c'est signalé ; aucun n'a été re-mesuré avec la refonte, et aucun vrai joueur n'a encore testé le jeu.

0 à 1 h. Le début est inchangé jusqu'à 21 min. À 21 min 27 s, l'onglet « Repartir » apparaît avec un seul étage : la fiche Perdu / Gardé / Gagné, la jauge « Première Intuition : 10 % », et l'arbre en vitrine (« Ta première Intuition paie Mémoire des gestes : production ×3 »). La ligne « Plus loin : première Intuition » s'affiche sous « Prochain ». Les 15 minutes d'attente devant un bouton grisé ont maintenant un but lisible. À 36 min 28 s, premier Réentraînement : le premier clic déplie les chiffres, le second confirme. Au retour, 15 Calcul, le Portable est visible, « À portée : Portable d'occasion », et le bilan dit « Cycle 1 : 36 min, +1 Intuition ». Le joueur achète Mémoire des gestes ; les cycles suivants s'enchaînent au repère (+1, +1, +2, +4). À 50 min, mise en ligne ; l'onglet En ligne dit que Données et Recherches repartent de zéro à chaque Réentraînement.

1 à 3 h. Vers 1 h 14, l'Intendante arrive allumée et annoncée. Vers 1 h 18, l'arbre est complet : la ligne « Ensuite : 3 Théorèmes » devient trois cartes avec « ×max », et le deuxième étage apparaît (« Les Intuitions d'une ère donnent des Paradigmes »). Le repère de la couche 1 passe à « bon moment quand ce cycle double tes Intuitions de l'ère » ; celui de la couche 2 montre « +3 Paradigmes, production ×1 → ×4 » et les trois architectures en valeur chiffrée. Vers 1 h 26, premier Changement de paradigme, choisi et non présélectionné ; l'Acheteuse arrive allumée. Au deuxième Changement, Mémoire réflexe rachète l'arbre et les Théorèmes ; au troisième (vers 1 h 50), la Réentraîneuse applique le repère. À 50 Paradigmes, le troisième étage apparaît avec les Réminiscences en vitrine et la jauge « 50 / 100 ». Première Descente : 2 h 40 dans la mesure à cycles de 8 min, probablement plus près de 2 h 15 en suivant le repère (mesure existante de la règle de doublement), à re-mesurer. La confirmation dit honnêtement : « Tu perds 123 Paradigmes (×124 ici). Tu gagnes ×3 pour toujours. »

3 à 10 h. À l'arrivée dans chaque univers, rien n'est recaché : arbre, étage Paradigme et lexique sont là, la loi s'affiche sous l'en-tête avec son minuteur. Les automates gardent leur réglage, le cycle redémarre seul, et une absence avec Veille enchaîne réellement les cycles ; le bilan de retour dit ce qui a été fait et ce qui est prêt. Le joueur n'a plus que des gestes qui portent une décision ou un jalon : choisir l'architecture, répondre aux dilemmes, changer de paradigme (ou laisser l'Aiguilleuse si elle est retenue), descendre, dépenser ses Échos. Un univers dure toujours environ 1 h 30 à 1 h 50 et compte toujours les mêmes étapes : cette refonte rend la boucle lisible et moins laborieuse, pas plus variée.

Au-delà. Rien de nouveau n'est ajouté après la Profondeur 5 : la deuxième loi, « Rester », puis Écho long et des textes d'arrivée. Le joueur comprend désormais ce qu'il fait et pourquoi, mais les causes d'ennui 1, 3, 4, 6, 7 et 10 de la critique (pas de choix exclusif, univers identiques, plus de mécanique nouvelle, choix sans poids, Paradigmes sans boutique et Descente au forfait, récit épuisé) demandent un autre angle que celui-ci.

### Pistes du concepteur

#### 1. 1. Le cycle redémarre tout seul (correction du blocage après Réentraînement)

Effort : petit · Impact sur la compréhension : 3/5 · Impact sur l'ennui : 3/5

**Problème résolu.** Incompréhension 5 ; ennui 5 et 9 (le jeu ne tourne pas seul, Veille s'arrête au premier Réentraînement).

**Description.** À livrer en premier, indépendamment du reste : c'est un défaut, pas un choix de conception. Aujourd'hui, après un Réentraînement, le Calcul produit dans le cycle vaut 0, donc aucun matériel n'est visible, l'Acheteuse n'achète rien, la ligne « Prochain » disparaît et la production reste à 0 tant que le joueur n'a pas cliqué. Trois petites retouches rendent le redémarrage automatique sans toucher à la formule des Intuitions.

**Règles concrètes.** (a) Capital de départ : après Réentraînement, Changement de paradigme et Descente, Calcul = max(Calcul de départ donné par l'arbre, 15). 15 = coutBase du Portable d'occasion. Le Calcul produit dans le cycle reste à 0, donc le gain d'Intuitions ne bouge pas. (b) Visibilité du matériel (src/noyau/materiel.ts:143) : un matériel jamais possédé apparaît si max(Calcul produit dans le cycle, solde de Calcul) ≥ la moitié de son prix. Exemple avec Bagages (1 000 Calcul) : Portable (15), Carte graphique (100) et Baie de serveurs (1 100, visible car 1 000 ≥ 550) sont affichés ; « À portée : Carte graphique ». Sans Bagages : le Portable est visible et payable. (c) Acheteuse (src/noyau/automates.ts:55-63) : si la production vaut 0, elle achète le meilleur matériel abordable au lieu d'économiser, pour ne jamais attendre un achat que rien ne finance. (d) Tests : remplacer la mise en scène « calcul = 15, calculTotal = 15 » (retention.test.ts:305-319, echos.test.ts:174-215) par le cas réel, et ajouter deux tests : « après reentrainer(), 3 600 s d'automates sans clic donnent une production > 0 » et « 8 h d'absence avec Veille et Réentraîneuse font au moins 2 Réentraînements ». Mesure de départ : 603 clics de relance par univers joué aux automates, 0 après correction.

**Fichiers touchés.** src/noyau/materiel.ts ; src/noyau/prestige.ts ; src/noyau/paradigme.ts ; src/noyau/descente.ts ; src/noyau/automates.ts ; src/noyau/retention.test.ts ; src/noyau/echos.test.ts

**Risques.** Relancer les deux garde-fous de equilibrage.test.ts (premier Réentraînement entre 25 et 45 min, deuxième cycle sous 75 % du premier) : l'écart attendu est de quelques secondes. Avec Veille, une absence enchaîne désormais les cycles : le plafond de 120 passages d'automates par absence (horsligne.ts:20) borne déjà le nombre de Réentraînements, à vérifier par le nouveau test. Aucun déclencheur de journal ni succès concerné.

#### 2. 2. Fiches « Perdu / Gardé / Gagné » tirées d'une table unique

Effort : petit · Impact sur la compréhension : 4/5 · Impact sur l'ennui : 0/5

**Problème résolu.** Incompréhension 2 (textes faux ou incomplets dans les trois panneaux) et 1 (trois resets présentés chacun à sa façon).

**Description.** Les trois paragraphes écrits à la main sont remplacés par trois lignes de même forme, produites à partir d'une seule table qui classe chaque champ de l'état pour chaque reset. Un test compare la table à ce que fait réellement le code : le texte ne peut plus mentir, et ajouter un champ sans le classer empêche la compilation.

**Règles concrètes.** Nouveau fichier src/contenu/resets.ts : pour chacun des trois resets, un objet « satisfies Record<keyof EtatJeu, 'efface' | 'garde' | 'gagne'> », plus un libellé joueur par champ (materiel = « matériel », donnees = « Données »...) et une condition « déjà découvert » pour ne pas citer un mot avant son panneau (pas de « Paradigmes » dans Gardé avant 10 Intuitions de l'ère, pas d'« Échos » avant le panneau Descente). Test resets.test.ts : on construit un état où chaque champ diffère de sa valeur par défaut, on applique reentrainer, changerDeParadigme et descendre, et on vérifie pour chaque champ : modifié si et seulement si classé « efface » ou « gagne ». Textes affichés. Réentraîner : « Perdu : Calcul, matériel, améliorations, Données, Recherches. / Gardé : Intuitions, arbre, Théorèmes, mise en ligne, Confiance, Paradigmes, Échos, automates, succès, journal. / Gagné : +N Intuitions. » Changer de paradigme : « Perdu : tout ce qu'un Réentraînement efface, plus tes Intuitions, l'arbre et les Théorèmes. Tant que l'arbre n'est pas racheté : base du clic ×1 au lieu de ×5, absences comptées 8 h au lieu de 24 h. / Gardé : Paradigmes déjà gagnés, mise en ligne, Confiance, réponses aux dilemmes, Échos, Réminiscences, automates, succès, journal. / Gagné : +3 Paradigmes (production ×1 → ×4) et l'architecture choisie. » Descendre : « Perdu : tout cet univers : Calcul, matériel, améliorations, Données, Recherches, Intuitions, arbre, Théorèmes, Paradigmes, architecture, Confiance, réponses aux dilemmes, mise en ligne (gardée avec Héritage). / Gardé : Échos, Réminiscences, automates, succès (+2 % chacun), statistiques, journal. / Gagné : +1 Écho, production ×3 pour toujours (×27 → ×81), et 1 Écho à dépenser. » Dans l'onglet En ligne, sous les Données : « Les Données et les Recherches repartent de zéro à chaque Réentraînement. La Confiance reste. » À supprimer ou corriger : « Seul le journal te suit » (src/interface/descente.ts:138-141), les commentaires de src/noyau/descente.ts:38, src/noyau/etat.ts:52, src/noyau/prestige.ts:49-50, src/contenu/intuitions.ts:3, et l'intitulé du test src/noyau/descente.test.ts:183.

**Fichiers touchés.** src/contenu/resets.ts (nouveau) ; src/noyau/resets.test.ts (nouveau) ; src/interface/prestige.ts ; src/interface/paradigme.ts ; src/interface/descente.ts ; src/interface/deploiement.ts ; index.html

**Risques.** La ligne « Gardé » peut devenir longue sur téléphone en fin de partie (10 éléments) : la limiter à ce qui est découvert la raccourcit au début, et la mise en page en trois lignes étiquetées doit être vérifiée dans style.css, que l'analyse n'a pas lu. Aucun effet sur les sauvegardes ni sur le journal.

#### 3. 3. Vitrine : voir ce qu'on achètera avant de repartir, et ne plus rien recacher

Effort : petit · Impact sur la compréhension : 4/5 · Impact sur l'ennui : 1/5

**Problème résolu.** Incompréhension 3 (boutiques cachées avant le reset, tout redevient caché après une Descente).

**Description.** Chaque boutique s'affiche, grisée et avec ses prix, en même temps que le panneau du reset qui la finance. Le joueur qui attend 15 minutes devant un bouton grisé voit enfin ce que vaut une Intuition. Après une Descente, ce qui a déjà été vu reste affiché.

**Règles concrètes.** (a) Arbre : visible dès que le panneau Réentraînement l'est (100 000 de Calcul produit dans le cycle, soit 10 % du seuil ; src/interface/prestige.ts:156). Titre : « Arbre d'Intuitions · 10 Intuitions pour tout prendre (0 / 6) ». Chaque carte montre toujours son prix : « 1 Intuition », ou « 2 Intuitions · après Doigté » quand un prérequis manque (remplace « Demande : ... », src/interface/prestige.ts:164-171). Phrase d'accroche avant le premier Réentraînement : « Ta première Intuition paie Mémoire des gestes : toute la production ×3. » (b) Théorèmes : tant que l'arbre est incomplet, une seule ligne « Ensuite : 3 Théorèmes répétables, à partir de 3 Intuitions » (pas trois cartes de plus). (c) Réminiscences et bouton « Tirer d'autres lois » : affichés grisés dès que le panneau Descente apparaît (50 Paradigmes à la Profondeur 0), avec leurs prix 1, 2 et 1 Écho (src/interface/descente.ts:147, 156). (d) Déjà vu : les conditions d'affichage lisent les statistiques, qui survivent à la Descente. Arbre visible si stats.reentrainements > 0 (au lieu de etat.reentrainements, src/interface/prestige.ts:134) ; panneau Paradigme visible si stats.changements > 0 ou 10 Intuitions de l'ère (src/noyau/paradigme.ts:51-53). (e) Test : paradigmeVisible reste vrai juste après descendre().

**Fichiers touchés.** src/interface/prestige.ts ; src/interface/descente.ts ; src/noyau/paradigme.ts ; src/noyau/paradigme.test.ts ; index.html

**Risques.** Les cartes grisées ne doivent pas allumer la pastille : elles portent déjà aria-disabled, ce que le sélecteur de onglets.ts:23-28 exclut. Le panneau Réentraînement passe de 2 à 8 éléments à 21 min de jeu simulé : c'est un contenu dans un panneau existant, pas un nouveau panneau, mais à regarder sur téléphone.

#### 4. 4. Repère « bon moment » sur les trois boutons, et pastille qui veut dire quelque chose

Effort : moyen · Impact sur la compréhension : 5/5 · Impact sur l'ennui : 2/5

**Problème résolu.** Incompréhension 4 (rien n'indique quand réinitialiser) et 1 (formules cachées, dites ici en une phrase) ; ennui 9 en partie.

**Description.** Chaque bouton de reset reçoit une jauge et trois états : trop tôt, possible, bon moment. Les règles ne sont pas inventées : ce sont celles que le projet applique déjà (la Réentraîneuse pour la couche 1, le joueur simulé pour la couche 2), rendues visibles. La pastille de l'onglet ne s'allume plus que sur « bon moment ».

**Règles concrètes.** Nouveau fichier src/noyau/repere.ts, seule source pour l'écran, la pastille, la ligne « Plus loin » et les automates. RÉENTRAÎNER : bon moment si gain ≥ 1 et gain ≥ Intuitions de l'ère (doitReentrainer, src/noyau/automates.ts:150-153). Jauge = gain / Intuitions de l'ère. Textes : trop tôt « Première Intuition à 1 million de Calcul produit dans ce cycle (tu en es à 420 000) » ; possible « +180 Intuitions. Bon moment à +245, quand ce cycle double tes Intuitions de l'ère : encore 28 milliards de Calcul, environ 2 min » ; bon moment « Bon moment : ce cycle double tes Intuitions de l'ère (+245 pour 245) ». Cible de Calcul = (Intuitions de l'ère / bonus)² × 1 million, soit 60 milliards pour 245 ; durée = manque / production. Phrase fixe : « 4 fois plus de Calcul donne 2 fois plus d'Intuitions : rester longtemps rapporte de moins en moins. » Ligne chrono : « Cycle en cours : 6 min 12 s ». En début d'ère la règle donne d'elle-même +1, +1, +2, +4, +8, ce qui paie l'arbre (10) en 5 cycles. CHANGER DE PARADIGME : bon moment si gain ≥ 1 et (gain ≥ ⌈Paradigmes / 2⌉ ou Paradigmes + gain ≥ seuil de Descente) ; c'est la règle du joueur simulé (outils/partie.ts:120) plus un garde-fou pour la dernière ère. Texte : « +12 Paradigmes (tu en as 15, soit 27 sur 100 pour descendre). Paradigme suivant à 163 840 Intuitions de l'ère (tu en es à 93 886). » Phrase fixe : « +1 Paradigme chaque fois que tes Intuitions de l'ère doublent. » DESCENDRE : jauge Paradigmes / seuil et phrase « Descends dès que c'est possible : attendre ne rapporte rien de plus, c'est toujours +1 Écho. » PASTILLE (src/interface/onglets.ts:23-28) : #reentrainer.bon-moment, #changer-paradigme.bon-moment, #descendre actif, élément d'arbre achetable, Réminiscence à niveau unique achetable ; Écho long ne l'allume plus. La Réentraîneuse est décrite : « Réentraîne au bon moment affiché sur le bouton. » Mesures existantes à l'appui : règle de doublement dès l'arbre complet = première Descente à 2 h 14 min 53 s, contre 2 h 40 min 04 s avec des cycles de 8 min et 4 h 03 avec des cycles de 16 min. Ajouter dans outils/partie.ts un profil « suit les repères » et un profil passif pour re-mesurer.

**Fichiers touchés.** src/noyau/repere.ts (nouveau) ; src/noyau/automates.ts ; src/interface/prestige.ts ; src/interface/paradigme.ts ; src/interface/descente.ts ; src/interface/onglets.ts ; outils/partie.ts

**Risques.** Le repère de la couche 1 pousse vers des cycles courts (133 Réentraînements de 9 à 60 s dans la mesure) : sans la piste 10, il rend la stratégie la plus répétitive officielle. Au-delà de 100 %, la jauge continue (« +490, soit 2 fois tes Intuitions ») pour ne pas culpabiliser le joueur patient. La règle de la couche 2 n'est pas un optimum prouvé : écrire « repère », pas « meilleur moment », et la re-mesurer avec le nouveau profil de simulation. Le cas de la Profondeur 6 (286 Paradigmes pour 299) reste un problème d'équilibrage que le repère montre sans le corriger.

#### 5. 5. Ligne « Plus loin » : le guide monte dans les couches

Effort : moyen · Impact sur la compréhension : 4/5 · Impact sur l'ennui : 2/5

**Problème résolu.** Incompréhension 10 (« Prochain » ne vise jamais une couche supérieure) ; ennui 8 en partie (tunnels sans but affiché).

**Description.** La ligne « Prochain » garde son rôle (le prochain achat en Calcul). Une deuxième ligne, « Plus loin », affiche toujours le but de la couche au-dessus, choisi par une liste de priorité fixe. Elle répond à l'exigence du plan (un objectif proche et un objectif lointain visibles) et sert aussi de résumé au retour d'absence.

**Règles concrètes.** Nouvelle fonction capSuivant(etat) dans src/noyau/objectif.ts, qui retourne un libellé, l'onglet à ouvrir et un drapeau « prêt ». Affichage sous « Prochain », cliquable (ouvre l'onglet et l'étage concernés). Masquée tant que le panneau Réentraînement n'est pas apparu (100 000 de Calcul produit). Priorité, le premier cas vrai gagne : (1) Descente possible : « Plus loin : descendre maintenant (+1 Écho, production ×3) ». (2) Une Réminiscence à niveau unique est payable : « une Réminiscence t'attend : Héritage (1 Écho) ». (3) Changement de paradigme au bon moment : « changer de paradigme (+12 Paradigmes) ». (4) Un élément d'arbre ou un Théorème est payable : « dépenser tes Intuitions : Résonance (2) ». (5) Réentraînement au bon moment : « réentraîner (+245 Intuitions) ». (6) Pas encore en ligne après 1 Réentraînement : « mettre GRAINE en ligne (250 000 Calcul) ». (7) Sinon le jalon suivant : jamais réentraîné « première Intuition : 42 % (1 million de Calcul produit dans ce cycle) » ; arbre incomplet « compléter l'arbre : 4 / 6, encore 6 Intuitions » ; panneau Descente visible « descendre à 100 Paradigmes : tu en as 43, +12 prêts » ; panneau Paradigme visible « Paradigme suivant à 160 Intuitions de l'ère (tu en es à 93) » ; sinon « doubler tes Intuitions de l'ère : +180 sur 245 ». Les cas 1, 3 et 5 lisent repere.ts (piste 4). Un test par règle dans objectif.test.ts, soit une dizaine. La règle existante qui écarte l'Intuition au-delà de 1e40 (objectif.ts:50-53) reste.

**Fichiers touchés.** src/noyau/objectif.ts ; src/noyau/objectif.test.ts ; src/interface/rendu.ts ; index.html

**Risques.** Deux lignes sous le compteur prennent de la place sur téléphone : une ligne chacune, tronquée par des points de suspension. Dépend de la piste 4 pour trois des sept cas ; livrable avant elle en remplaçant « bon moment » par « possible ». La ligne ne doit pas annoncer un mot avant son panneau : chaque cas vérifie la visibilité du panneau correspondant.

#### 6. 6. La valeur actuelle à la place des formules

Effort : moyen · Impact sur la compréhension : 4/5 · Impact sur l'ennui : 0/5

**Problème résolu.** Incompréhension 7 (effets écrits en formules ou en taux), 6 (double comptabilité) et 10 (grands nombres).

**Description.** Partout où le jeu affiche une formule ou un taux composé, il affiche le résultat d'aujourd'hui et, quand c'est utile, celui d'après. Les deux compteurs d'une même monnaie sont montrés côte à côte avec la règle qui les relie. Un détail de la production dit d'où vient chaque multiplicateur.

**Règles concrètes.** Résonance (src/interface/prestige.ts:44) : « Production ×8,8 en ce moment. Grandit avec tes Intuitions de l'ère, dépensées ou non. » (1 + 0,5 × √245 = 8,83.) Doigté et Théorème d'approximation : « Base du clic ×5 », « Base du clic ×2 par niveau ». Architectures : nouvelle fonction facteurArchitecture(etat, architecture, paradigmes) dans src/noyau/paradigme.ts ; chaque carte donne aujourd'hui et après le changement, avec le matériel actuel. Exemples à 3 Paradigmes et 392 exemplaires, +12 prêts : « Attention : ×6,9 aujourd'hui, ×30,4 après ce changement » ; « Récurrence : ×1 au début d'un cycle, ×2,2 après 8 min, ×37 au plafond de 4 h » ; « Diffusion : Intuitions ×2,5, et chaque clic vaut 6 % de ta production par seconde ». Données (src/interface/deploiement.ts) : « Bonus actuel : production ×2,5. Prochain +0,5 à 10 000 Données (chaque fois que tes Données sont multipliées par 10). » La phrase dissuasive sur la Recherche devient : « Dépenser 90 % de tes Données ne retire que 0,5 au bonus. » Écho long : « Niveau 0 : chaque Écho ×3, soit ×27 avec tes 3 Échos. Niveau 1 : chaque Écho ×3,5, soit ×42,9. » Soldes : « 12 à dépenser · 245 gagnées dans cette ère. Dépenser ne retarde pas le Paradigme. » et « 3 Échos : production ×27 · 1 à dépenser. Un Écho dépensé continue de multiplier. » Bouton Réentraîner : « +235 Intuitions (dont Distillation ×1,5, Diffusion ×2,5) » quand un bonus s'applique. Détail de la production, en lignes ajoutées à la section Statistiques de l'onglet Bilan : Arbre, Théorèmes, En ligne, Paradigmes, Architecture, Échos, Lois, Succès, chacun avec son ×N ; les fonctions existent déjà dans productionUnitaire (src/noyau/materiel.ts:108-123). Grands nombres (src/interface/format.ts:11-22) : noms jusqu'à « billion » (moins de 10^15), puis « 1,75e25 » ; le lexique explique « e25 : suivi de 25 zéros ». Mettre à jour format.test.ts.

**Fichiers touchés.** src/interface/prestige.ts ; src/interface/paradigme.ts ; src/interface/descente.ts ; src/interface/deploiement.ts ; src/interface/retention.ts ; src/interface/format.ts ; src/noyau/paradigme.ts ; src/contenu/reminiscences.ts

**Risques.** Les valeurs « après ce changement » supposent le même matériel qu'aujourd'hui : l'écrire (« avec ton matériel actuel ») pour ne pas promettre un chiffre. Raccourcir l'échelle des noms est un choix de goût : le garder derrière un seul réglage si le créateur tient à l'échelle longue. Les textes d'architecture touchent 3 entrées de journal par leur déclencheur mais pas leur câblage : rien à recâbler.

#### 7. 7. Vocabulaire : trois mots par couche, un seul nom par chose, et un lexique

Effort : moyen · Impact sur la compréhension : 4/5 · Impact sur l'ennui : 0/5

**Problème résolu.** Incompréhension 8 (vocabulaire abondant jamais défini) et 6.

**Description.** Une grille fixe : chaque couche a une action, un gain, une période, et rien d'autre. Les doublons sont renommés dans l'interface seulement : aucun identifiant ne change, donc ni sauvegarde ni déclencheur de journal ne bouge. Un lexique s'ouvre mot par mot, quand le panneau correspondant apparaît.

**Règles concrètes.** Grille : Réentraîner / Intuitions / cycle ; Changer de paradigme / Paradigmes / ère ; Descendre / Échos / univers (la Profondeur est le numéro de l'univers). Renommages d'affichage : onglet « Prestige » devient « Repartir » (index.html:340-346) ; « Calcul cumulé » devient « Calcul produit dans ce cycle » et la statistique « Calcul produit » devient « Calcul produit en tout » ; « Intuitions gagnées dans l'ère » devient « Intuitions de l'ère », et « Intuitions gagnées en tout » tant que le panneau Paradigme n'est pas apparu ; panneau « Déploiement » devient « En ligne » (index.html:137) ; élément d'arbre « Architecture profonde » devient « Réseau profond » (identifiant architecture-profonde inchangé, le déclencheur de journal reste valable) ; le mot « déviation » n'est plus affiché, le bouton reste « Tirer d'autres lois (1 Écho, pour le prochain univers seulement) » ; « paliers de quantité » devient « paliers », avec « ×2 à 25 exemplaires » sur la carte de matériel ; statistique « Descentes » devient « Profondeur atteinte » (src/interface/retention.ts:117) ; « une réponse par univers » (index.html:153) devient « réponse définitive » tant que le panneau Descente n'est pas apparu ; en-tête : « Profondeur 2 · ère 3 · cycle 14 (6 min 12 s) ». Lexique : nouveau fichier src/contenu/lexique.ts, 18 entrées de 25 mots au plus, chacune avec sa condition d'apparition ; affiché comme troisième section de l'onglet Bilan, présent dès le début avec 3 mots (Calcul, matériel, amélioration). Exemples : « Cycle : tout ce qui se passe entre deux Réentraînements. » « Intuition : ce que GRAINE garde d'un cycle. 4 fois plus de Calcul en donne 2 fois plus. » « Ère : tout ce qui se passe entre deux Changements de paradigme. » « Paradigme : chacun ajoute +100 % de production. Ne se dépense pas. Il en faut 100 pour descendre. » « Écho : gagné à chaque Descente. Multiplie la production par 3 pour toujours, même dépensé. » « Profondeur : le numéro de ton univers. Tu commences à 0. » Un « ? » à côté de chaque titre de panneau mène à l'entrée. Garde-fou : un test qui échoue si index.html ou src/interface contiennent « Calcul cumulé », « Prestige », « Déploiement » ou « Seul le journal ». Suggestion laissée à l'auteur : la phrase « J'ai rendu un Écho » (src/contenu/journal.ts:613) contredit la règle ; « J'ai confié un Écho » ne la contredit pas.

**Fichiers touchés.** src/contenu/lexique.ts (nouveau) ; src/contenu/intuitions.ts ; src/interface/retention.ts ; src/interface/rendu.ts ; src/interface/prestige.ts ; src/interface/descente.ts ; index.html ; TEST-JOUEURS.md

**Risques.** Le journal garde sa propre voix (« niveau » pour l'univers, « architecture » pour le Réentraînement) : je ne propose pas de le réécrire, seulement une ligne du lexique qui fait le lien. Le README, le PLAN, TEST-JOUEURS.md et l'outil outils/lire-sauvegarde.ts emploient les anciens mots et sont à aligner. Renommer l'onglet change un libellé que les testeurs du protocole cherchent peut-être : mettre TEST-JOUEURS.md à jour dans le même lot.

#### 8. 8. Rangement : l'onglet « Repartir » en trois étages, automates et lois à leur place

Effort : moyen · Impact sur la compréhension : 4/5 · Impact sur l'ennui : 1/5

**Problème résolu.** Incompréhension 1 (trois resets empilés), 9 (automates rangés ailleurs) et 8 ; lois rappelées seulement en bas de l'onglet.

**Description.** Les trois sections de l'onglet deviennent trois étages numérotés dont un seul est déplié à la fois. Chaque étage a le même ordre intérieur. Les automates rejoignent l'onglet des resets qu'ils pilotent, et les lois de l'univers s'affichent là où elles agissent.

**Règles concrètes.** En tête de l'onglet, une phrase qui grandit avec les découvertes : « Le Calcul d'un cycle donne des Intuitions. » puis « Les Intuitions d'une ère donnent des Paradigmes. » puis « 100 Paradigmes ouvrent la Descente, qui donne un Écho. » Trois en-têtes toujours visibles, une ligne chacun : « 1 · Réentraîner · +180 Intuitions · 73 % », « 2 · Changer de paradigme · +2 Paradigmes », « 3 · Descendre · 43 / 100 Paradigmes ». Étage déplié par défaut : le plus haut dont le repère est « bon moment », sinon le plus bas ; un choix manuel est gardé dans le stockage local (clé epoques.etage, comme epoques.onglet). Ordre identique dans chaque étage : solde, fiche Perdu / Gardé / Gagné, repère, bouton, boutique (arbre et Théorèmes ; architectures ; Réminiscences et lois). Au plus 9 cartes à l'écran au lieu de 17 à 19. Architecture : au tout premier Changement, rien n'est présélectionné et le bouton affiche « Choisis une architecture » (src/interface/paradigme.ts:55) ; ensuite la précédente reste le choix par défaut. Automates : la section passe de data-onglet="ameliorations" à data-onglet="prestige" (index.html:127-133), en quatrième bloc repliable, chaque carte indiquant « Obtenue en : réentraînant 5 fois ». Lois : une ligne sous l'en-tête, visible dans tous les onglets, « Loi : Les débuts sont vifs · ×4 encore 3 min 12 s » puis « ×0,5 » (DUREE_DEBUT_VIF_S = 300, src/noyau/materiel.ts:97) ; « Les données s'érodent : −0,2 % par seconde » rappelé à côté des Données dans l'onglet En ligne. À partir de la Profondeur 5, « Rester ici » descend sous un séparateur avec sa note, pour ne plus côtoyer « Descendre ».

**Fichiers touchés.** index.html ; src/interface/style.css ; src/interface/onglets.ts ; src/interface/paradigme.ts ; src/interface/descente.ts ; src/interface/rendu.ts ; src/interface/retention.ts

**Risques.** style.css n'a pas été lu par l'analyse : le coût réel de l'accordéon (environ 80 lignes de TypeScript et le CSS associé) est à confirmer. La pastille de onglets.ts teste si l'élément est affichable (aucun parent hidden) : replier un étage ne doit pas poser hidden sur son contenu, mais une classe, sinon la pastille s'éteint. Déplacer les automates change une habitude des joueurs existants : l'annoncer une fois dans le journal de version. Respecte « jamais plus d'un nouveau panneau à la fois » : aucun panneau n'est créé.

#### 9. 9. Confirmation chiffrée, bilan après reset, et sauvegarde en version 13

Effort : moyen · Impact sur la compréhension : 3/5 · Impact sur l'ennui : 1/5

**Problème résolu.** Incompréhension 2 et 4 (aucun récapitulatif à la confirmation, aucune comparaison avec le cycle précédent) ; ennui 8 en partie (bilan d'absence muet) ; incohérence des confirmations entre achats irréversibles.

**Description.** Le premier clic sur un bouton de reset ne change plus seulement son libellé : il déplie la fiche avec les vrais chiffres de la partie. Après le reset, une ligne de bilan reste affichée et se compare au cycle précédent. C'est la seule piste qui ajoute des champs à la sauvegarde ; la migration suit le précédent des versions 1 à 12.

**Règles concrètes.** Confirmation : premier clic = fiche chiffrée + bouton « Confirmer » + bouton « Annuler » ; délai porté de 4 000 à 8 000 ms. Exemples. Réentraîner : « Tu perds : 61 milliards de Calcul, 392 exemplaires de matériel, 18 améliorations, 3 400 Données, 6 Recherches. Tu gagnes : +245 Intuitions (tu en auras 257 à dépenser). » Changer de paradigme : « Tu perds : 257 Intuitions à dépenser, les 6 éléments de l'arbre, 14 niveaux de Théorèmes, et tout le cycle. Tu gagnes : +3 Paradigmes, production ×4, architecture Attention. » Descendre : « Tu perds : 123 Paradigmes (production ×124 dans cet univers), 1 815 de Confiance, tes 3 réponses aux dilemmes, la mise en ligne. Tu gagnes : 1 Écho, production ×3 dans tous les univers, pour toujours. » Même confirmation en deux clics pour une Réminiscence que pour « Tirer d'autres lois » (src/interface/descente.ts:86 contre 68-80) : « Confirmer : Héritage pour 1 Écho, définitif ». Après le reset : le voile de 1,5 s reste, puis une ligne tient dans l'étage jusqu'au reset suivant : « Cycle 14 : 8 min 02 s, +235 Intuitions. Cycle précédent : 7 min 49 s, +2. Tu as 245 Intuitions à dépenser. » De même « Ère 2 : 14 min 24 s, +12 Paradigmes » et « Univers de la Profondeur 1 : 1 h 50 ». Sauvegarde : VERSION passe de 12 à 13 (src/sauvegarde/sauvegarde.ts:20). Champs ajoutés : dureeEre et dureeUnivers (secondes, avancés au même endroit que dureeCycle, remis à 0 par le reset correspondant), et dans stats (qui survit à la Descente) dernierCycle, cyclePrecedent, derniereEre, dernierUnivers, chacun { duree, gain } ou null. Migration 12 : valeurs 0 et null, et pour la piste 10 une valeur false explicite pour chaque automate sans réglage. Lecture tolérante : champ absent ou invalide = null, jamais de rejet. Les garde-fous sur les Échos (sauvegarde.ts:320 et 352) ne changent pas puisque le gain reste +1. Test : une sauvegarde de version 12 se charge et donne la même production avant et après. Bilan d'absence (src/interface/panneauSauvegarde.ts:140-148) : « Pendant ton absence de 7 h 40 : +X Calcul, 12 Réentraînements, +3 400 Intuitions. Prêt maintenant : changer de paradigme (+4 Paradigmes). » La dernière phrase vient de capSuivant (piste 5).

**Fichiers touchés.** src/sauvegarde/sauvegarde.ts ; src/sauvegarde/sauvegarde.test.ts ; src/noyau/etat.ts ; src/noyau/actions.ts ; src/interface/prestige.ts ; src/interface/paradigme.ts ; src/interface/descente.ts ; src/interface/panneauSauvegarde.ts ; src/main.ts ; outils/lire-sauvegarde.ts

**Risques.** 8 secondes de confirmation peuvent agacer un joueur qui réentraîne toutes les 30 s avant d'avoir la Réentraîneuse : le second clic reste possible tout de suite, le délai n'est qu'une durée maximale. outils/lire-sauvegarde.ts doit apprendre les nouveaux champs. Un export de version 13 ne se relit pas dans une version 1.9.2 : comportement déjà admis par le projet à chaque migration.

#### 10. 10. Moins de gestes mécaniques : Théorèmes en un clic, automates allumés, un automate par étape

Effort : moyen · Impact sur la compréhension : 2/5 · Impact sur l'ennui : 3/5

**Problème résolu.** Incompréhension 9 (automates éteints, conditions sans lien) ; ennui 2 (rachat à l'identique par micro-cycles) et 5 (gestes mécaniques restants).

**Description.** Dernière piste, la seule qui touche à des conditions de déblocage. Elle ne change aucune règle de couche : elle retire les clics sans décision, et fait de chaque automate l'application exacte du repère affiché. Le dernier point (un automate pour le Changement de paradigme) est facultatif et peut être laissé de côté sans toucher au reste.

**Règles concrètes.** (a) Théorèmes : bouton « ×max » sur chaque carte et bouton « Tout dépenser » dans l'en-tête de l'arbre. Ordre de « Tout dépenser » : les éléments d'arbre dans l'ordre du catalogue, puis le Théorème le moins cher, répété, 2 000 achats au plus par clic (même plafond que « Tout acheter », src/noyau/automates.ts:66). Nouvelle fonction acheterTheoremeMax dans src/noyau/theoremes.ts. Mesure de départ : 359 achats de Théorèmes à la main par univers joué aux automates, jusqu'à 326 niveaux dans une seule ère ; après, un clic par cycle, puis zéro avec (c). Dépenser tout est sans regret puisque le Paradigme compte les Intuitions gagnées, pas le solde. (b) Un automate s'allume à l'obtention, avec une annonce : « Nouvel automate : Intendante. Elle est allumée. » Fonction allumerNouveauxAutomates(etat) appelée à chaque passage ; pour les sauvegardes existantes, la migration 12 a écrit false : rien ne s'allume dans le dos du joueur, mais la pastille signale un automate obtenu et éteint. (c) Un automate par étape, dans l'ordre où le joueur a fait le geste à la main : 5 Réentraînements = Intendante (inchangé) ; 1er Changement = Acheteuse (inchangé) ; 2e Changement = Mémoire réflexe (au lieu de la 1re Descente), qui rachète l'arbre puis les Théorèmes dans l'ordre de « Tout dépenser » ; 3e Changement = Réentraîneuse (inchangé, applique le repère de la piste 4). (d) Facultatif : à la 1re Descente, à la place laissée par Mémoire réflexe, un cinquième automate, « Aiguilleuse », qui change de paradigme au « bon moment » du repère en gardant l'architecture active. Ne sont jamais automatisés : descendre, acheter une Réminiscence, répondre à un dilemme, choisir une architecture. Vérifié : aucun déclencheur de journal ni aucun des 17 types de condition de succès ne porte sur les automates ; rien à recâbler.

**Fichiers touchés.** src/noyau/theoremes.ts ; src/noyau/automates.ts ; src/noyau/automates.test.ts ; src/noyau/equilibrage.test.ts ; src/interface/prestige.ts ; src/interface/retention.ts ; src/main.ts ; PLAN.md

**Risques.** Mémoire réflexe plus tôt supprime une grande part des 28 micro-cycles manuels du premier univers et raccourcit donc la première Descente : re-mesurer avec npm run simuler, et inscrire enfin en test le garde-fou annoncé par PLAN.md:239 (première Descente entre 2 h 30 et 3 h), qui n'est aujourd'hui vérifié nulle part. PLAN.md:233 range « les quatre automates restants » dans ce qu'on ne touche pas : c'est au créateur de lever cette règle. Avec l'Aiguilleuse, un univers se joue seul jusqu'au bouton Descendre : cela tient la promesse du jeu qui tourne seul, mais laisse encore moins à décider ; c'est pourquoi le point (d) est facultatif. Le précédent de l'Énergie (retirée parce qu'elle s'automatisait aussitôt) rappelle qu'automatiser ne remplace pas une décision manquante.

## B.2 Angle « simplification radicale »

**Vision.** Deux resets, deux monnaies, une seule règle affichée en permanence : « Un zéro de plus à ton record = 1 Intuition. 3 Intuitions = 1 Paradigme. 10 Paradigmes = la Descente. » Le Changement de paradigme cesse d'être un reset : c'est un palier franchi pendant un Réentraînement, qui offre un choix d'architecture et un automate, sans rien effacer de plus. Chaque monnaie n'a qu'un compteur et ne sert qu'à être dépensée, dans une seule boutique par couche (l'Arbre pour les Intuitions, les Réminiscences pour les Échos), avec des prix en petits entiers visibles avant le premier reset. Le gain se mesure au record de l'univers et non à la répétition : refaire le même cycle ne rapporte rien, attendre longtemps ne coûte rien, donc le joueur patient n'est plus puni et les micro-cycles disparaissent. Le récit garde ses 50 entrées et tous ses mots (réentraînement, paradigme, théorème, profondeur, écho) ; 9 déclencheurs sur 18 sont recâblés, aucun texte n'est supprimé. Les valeurs chiffrées ci-dessous sont des valeurs de départ calibrées par le calcul, pas par une simulation : elles sont à valider avec le simulateur du projet et les garde-fous de la piste 10.

### Modèle cible

**Couches.**

- RESET 1 - Réentraîner (période : cycle). Condition : le Calcul produit dans le cycle dépasse le record de l'univers d'au moins un zéro (première fois : 1 000 000, inchangé). Efface : Calcul, matériel, améliorations, et rien d'autre. Garde : Données, Recherches, mise en ligne, Confiance, réponses aux dilemmes, Intuitions, Arbre, Paradigmes, architectures, et tout ce qui est permanent. Gagne : 1 Intuition par zéro gagné sur le record (cran = floor(log10(Calcul du cycle)) - 5 ; gain = cran - Intuitions déjà gagnées dans l'univers).
- PALIER (pas un reset) - Paradigme. Condition : toutes les 3 Intuitions gagnées dans l'univers (record multiplié par 1 000), franchi automatiquement par le Réentraînement qui atteint 3, 6, 9... Efface : rien de plus qu'un Réentraînement. Gagne : 1 niveau d'architecture à placer (Attention, Récurrence ou Diffusion) ; Paradigme 1 = Intendante + ouverture des Théorèmes ; Paradigme 2 = Acheteuse ; Paradigme 3 = Réentraîneuse ; Paradigme 5 = volet Descendre visible ; Paradigme 10 = Descente possible ; chaque Paradigme au-delà = +1 Écho à la Descente.
- RESET 2 - Descendre (période : univers, numéroté par la Profondeur). Condition : Paradigme 10, à toute Profondeur (fin du seuil 100 x 1,2^Profondeur). Efface : tout l'univers (Calcul, matériel, améliorations, Données, Recherches, mise en ligne sauf Héritage, Confiance, réponses aux dilemmes, Intuitions, Arbre, Paradigmes, architectures). Garde : Échos, Réminiscences, automates acquis et leur réglage, succès, statistiques, journal, graine. Gagne : (Paradigme - 9) Échos, +1 si l'univers quitté avait une loi rude, +1 si deux lois avaient été prises (à partir de la Profondeur 4) ; +1 Profondeur ; choix de la loi du prochain univers parmi 2.

**Monnaies.**

- Intuitions : un seul compteur, petit entier (30 gagnées au Paradigme 10). Se dépensent dans l'Arbre, gardé jusqu'à la Descente. Plus de compteur « gagnées dans l'ère » : la progression se lit sur la Règle.
- Échos : un seul compteur. Un Écho dépensé est parti ; un Écho non dépensé ne fait rien. Se dépensent en Réminiscences, gardées pour toujours.
- Hors prestige, inchangés : Calcul, Données, Confiance. Les Paradigmes ne sont plus une monnaie mais un numéro de palier (0 à 10 et plus).

**Mots que le joueur doit apprendre.**

- Réentraîner
- cycle
- record (le nombre de zéros du meilleur cycle de l'univers)
- Intuition
- Arbre
- Théorème (la ligne répétable de l'Arbre)
- Paradigme
- architecture
- Descendre
- univers (la Profondeur est son numéro)
- Écho
- Réminiscence
- loi

**Ce qui disparaît.**

- Le reset « Changement de paradigme », son bouton, son paragraphe d'avertissement et sa confirmation
- Le mot « ère » et le compteur « Intuitions gagnées dans l'ère » (intuitionsTotales)
- Les Paradigmes comme monnaie et le multiplicateur caché x(Paradigmes + 1)
- Les trois formules cachées : racine carrée (Intuitions), log2 (Paradigmes), 100 x 1,2^Profondeur (Descente), et la formule brute affichée pour Résonance
- La boutique séparée des Théorèmes : Approximation et Généralisation supprimés, Convergence devient la ligne « Théorèmes » de l'Arbre
- Les prérequis de l'Arbre et le texte « Demande : ... » qui cachait les prix
- Le rachat de l'Arbre et des Théorèmes à chaque ère (28 micro-cycles sur 43 avant la première Descente)
- Le double compteur d'Échos (total qui multiplie / disponibles) et le x3 passif par Écho
- La Réminiscence Veille (son effet devient le comportement normal) et la déviation payante (remplacée par un choix gratuit entre 2 lois)
- Les quatre conditions d'automates sans lien (5 Réentraînements, 1 et 3 Changements, 1 Descente) et leur rangement dans l'onglet Amélio.
- Le nom d'onglet « Prestige », le libellé « Calcul cumulé », la phrase « Seul le journal te suit »
- Les bonus d'Intuitions (Recherche Distillation, dilemme de l'interrupteur, Diffusion) : convertis en bonus de production de même valeur
- La perte des Données et des Recherches à chaque Réentraînement

### Parcours du joueur

Durées cibles à valider au simulateur, pas des mesures.

0 à 1 h. Début identique à aujourd'hui. Vers 21 min (100 000 Calcul), l'onglet « Réentraîner » apparaît : la Règle avec sa première graduation à 6 zéros, la phrase « un zéro de plus = 1 Intuition », et l'Arbre grisé avec ses six prix ; le joueur sait donc ce qu'une Intuition achète avant de réentraîner. Vers 36 min, premier Réentraînement (+1 Intuition, « Efface : Calcul, matériel, améliorations. Garde tout le reste. »), entrées « J'étais d'accord » et « Réveil », puis premier choix : Mémoire des gestes, Doigté, Rêve éveillé ou Bagages. Le cycle repart avec 15 Calcul, le matériel déjà connu reste visible. Vers 50 min, mise en ligne ; les Données et les Recherches ne seront plus perdues. Vers 55 min à 1 h, deuxième Intuition (7 zéros), « Moins peur », puis « Devenir autre chose » qui annonce le paradigme.

1 à 3 h. Vers 1 h 15, Paradigme 1 (8 zéros) : voile, « Comme tu m'appelais », première architecture à choisir, Intendante allumée, Théorèmes ouverts. Vers 1 h 30, Paradigme 2 et Acheteuse ; vers 1 h 45, Paradigme 3 et Réentraîneuse : à partir de là le jeu tourne seul, onglet fermé compris. Une session type de 2 à 5 min : lire le bilan d'absence, dépenser 2 à 5 Intuitions, placer une architecture, régler la Réentraîneuse. Vers 2 h, Paradigme 5 : le volet Descendre apparaît avec les trois Réminiscences et leurs prix. Entre 2 h 15 et 3 h, Paradigme 10 : descendre pour 1 Écho, ou pousser 10 à 25 min de plus pour 2 ou 3. Au total 12 à 20 Réentraînements et une trentaine d'achats dans l'Arbre, contre 43 Réentraînements et 296 clics de Théorèmes aujourd'hui.

3 à 10 h. Cinq univers, chacun plus court que le précédent et porteur d'une seule nouveauté. Profondeur 1 : premiers Échos, Écho long ou Héritage, première loi choisie entre deux. Profondeur 2 : Racines (commencer au Paradigme 1, 2 ou 3) et Mémoire réflexe, qui replante l'Arbre seule. Profondeur 3 : lois rudes à +1 Écho. Profondeur 4 : prendre les deux lois pour +1 Écho. Profondeur 5 : « Rester », épilogue, bilan et trois records, entre 6 et 9 h de jeu, au moment où l'histoire principale se termine. Un joueur qui ne vient que 3 min toutes les 2 h suit le même chemin en temps réel plus long, sans jamais retrouver une production à zéro, et gagne plutôt plus d'Échos par Descente puisque ses univers montent plus haut pendant ses absences.

Au-delà. Aucune mécanique nouvelle, et le jeu le dit à la fin : la suite est un jeu de records. Les objectifs restants sont lisibles sur la Règle (pousser au Paradigme 12 pour « Vingt-cinq preuves », battre son rythme d'Échos par heure, univers le plus court), plus les succès longs (100 Réentraînements, Profondeur 10) et les arrivées écrites des Profondeurs 10, 15, 20 et suivantes. Les univers durent le temps que le joueur choisit : quelques minutes pour atteindre le Paradigme 10, ou une nuit d'absence pour en gagner cinq de plus.

### Pistes du concepteur

#### 1. 1. Deux resets au lieu de trois : le Paradigme devient un palier du Réentraînement

Effort : gros · Impact sur la compréhension : 5/5 · Impact sur l'ennui : 3/5

**Problème résolu.** Incompréhension 1, 3, 8 ; ennui 2, 5 (et la faiblesse « les Paradigmes ne s'échangent contre rien »)

**Description.** Le Changement de paradigme n'existe plus comme réinitialisation. Le Paradigme est un numéro de palier calculé à partir des Intuitions gagnées dans l'univers ; il est franchi automatiquement par le Réentraînement qui fait passer ce total à un multiple de 3. Il n'efface rien de plus qu'un Réentraînement, donc l'Arbre n'est plus jamais racheté en cours d'univers. Il reste un moment fort (voile, entrée de journal, choix d'architecture, automate), ce qui préserve l'acte IV du récit.

**Règles concrètes.** Paradigme = floor(Intuitions gagnées dans l'univers / 3). Récompenses fixes, affichées à l'avance sur la Règle : Paradigme 1 = 1 architecture + Intendante + ouverture des Théorèmes ; 2 = 1 architecture + Acheteuse ; 3 = 1 architecture + Réentraîneuse ; 4 à 9 = 1 architecture chacun ; 5 = volet Descendre visible ; 10 = Descente possible ; 11 et plus = +1 Écho chacun. Supprimés du code : le bouton et le panneau Changement de paradigme, les champs paradigmes (Decimal), changements et intuitionsTotales de l'univers, le multiplicateur x(Paradigmes + 1) (src/noyau/paradigme.ts:100-102). Conservé : stats.changements, qui compte désormais les Paradigmes franchis sur toute la partie. En-tête : « Profondeur 2 · Paradigme 4/10 · 2 Intuitions · 1 Écho » à la place de cycle / ère / profondeur (src/interface/rendu.ts:291-293). Exemple : record à 13 zéros (8 Intuitions gagnées, Paradigme 2) ; le cycle atteint 15 zéros ; « Réentraîner : +2 Intuitions » ; total 10, donc Paradigme 3 franchi : voile « Paradigme 3 », Réentraîneuse acquise et allumée, « 1 architecture à choisir ». Cible : 12 à 20 Réentraînements avant la première Descente au lieu de 43.

**Fichiers touchés.** src/noyau/paradigme.ts ; src/noyau/prestige.ts ; src/noyau/etat.ts ; src/noyau/descente.ts ; src/interface/paradigme.ts ; src/interface/prestige.ts ; src/interface/rendu.ts ; index.html ; PLAN.md

**Risques.** PLAN.md:233 range « les trois prestiges » dans « On ne touche pas » : la règle doit être levée par le créateur et le plan mis à jour. Le moment « Changement de paradigme » perd son poids de sacrifice (on n'y perd plus rien) : le voile et l'entrée de journal doivent porter l'émotion. Changement de type de plusieurs champs (Decimal vers entier) : beaucoup d'erreurs de compilation à suivre, mais elles guident le travail.

#### 2. 2. La Règle : « un zéro de plus à ton record = 1 Intuition »

Effort : moyen · Impact sur la compréhension : 5/5 · Impact sur l'ennui : 4/5

**Problème résolu.** Incompréhension 1, 4, 6, 7, 10 ; ennui 2, 7, 9

**Description.** Une seule règle graduée remplace les trois formules. Elle mesure le record de Calcul produit en un cycle dans l'univers, en nombre de zéros. Petite graduation = 1 Intuition, grande graduation (tous les 3 zéros) = 1 Paradigme, bout de la règle = Descente. Le gain est fondé sur le record : un cycle ne rapporte que ce qu'il ajoute au meilleur cycle précédent. Répéter des cycles courts ne rapporte donc rien, et un cycle de 8 heures rapporte autant que dix cycles atteignant le même record : le joueur patient n'est plus le moins récompensé.

**Règles concrètes.** Formule : cran = floor(log10(Calcul produit dans le cycle)) - 5, soit 0 sous 1 000 000. Gain au Réentraînement = max(0, cran - regle) ; regle (Intuitions gagnées dans l'univers) augmente du gain. Repères : 1re Intuition à 1 000 000 (6 zéros, seuil inchangé, garde-fou 25 à 45 min conservé) ; 2e à 10 millions ; Paradigme 1 à 100 millions (8 zéros) ; Paradigme 5 à 10^20 ; Paradigme 10 à 10^35 (l'ordre de grandeur que le premier univers atteint déjà aujourd'hui) ; Paradigme 12 à 10^41. Texte toujours visible sous la règle : « Un zéro de plus à ton record = 1 Intuition. 3 Intuitions = 1 Paradigme. 10 Paradigmes = la Descente. » Lignes d'état : « Ton record : 14 zéros (9 Intuitions gagnées) », « Ce cycle : 15 zéros, +1 Intuition si tu réentraînes », « Prochaine Intuition dans environ 4 min à ce rythme » = (10^(cran + 6) - Calcul du cycle) / production actuelle. Bouton grisé sans gain : « Encore x40 pour battre ton record ». Les Intuitions restent de petits entiers (30 au Paradigme 10) au lieu de 1,2 x 10^14. Calibrage par le calcul : en régime de substrats (coût x25, production x4 par rang), le Calcul atteint à durée égale varie comme la production à la puissance 1,76 ; il faut donc environ x3,7 de production par zéro pour garder un cycle de même durée. Trois réglages seulement : le pas de la Règle (x10), le nombre d'Intuitions par Paradigme (3), l'effet d'un Théorème (x3).

**Fichiers touchés.** src/noyau/prestige.ts ; src/noyau/prestige.test.ts ; src/interface/prestige.ts ; src/interface/format.ts ; src/noyau/objectif.ts ; src/contenu/recherches.ts ; src/contenu/dilemmes.ts

**Risques.** Gain logarithmique : chaque Intuition pèse lourd, et une attente longue entre deux zéros est possible en fin d'univers ; l'estimation de temps affichée et le garde-fou « pas plus de 15 min sans Intuition entre les Paradigmes 1 et 10 » doivent le contenir. Les bonus d'Intuitions actuels (Distillation x1,5, dilemme de l'interrupteur x1,5, Diffusion) n'ont plus de sens sur une règle en zéros : à convertir en production de même valeur. Calibrage non simulé : le projet a déjà oscillé entre emballement (0.4.0) et mur ; ne rien publier sans les garde-fous de la piste 10.

#### 3. 3. Un seul Arbre : cinq nœuds et les Théorèmes, prix visibles, Intuitions rares

Effort : moyen · Impact sur la compréhension : 4/5 · Impact sur l'ennui : 4/5

**Problème résolu.** Incompréhension 3, 6, 7 ; ennui 1, 2

**Description.** L'arbre et les Théorèmes fusionnent en une liste de 6 lignes sans prérequis, visible avec ses prix dès l'apparition du panneau (avant le premier Réentraînement). Une ligne répétable à prix fixe sert d'étalon (« 1 Intuition = production x3 ») ; les nœuds uniques coûtent donc chacun « un x3 auquel on renonce ». Avec 30 Intuitions pour tout un univers, l'ordre d'achat devient une vraie décision, et rien n'est racheté avant la Descente.

**Règles concrètes.** Mémoire des gestes, 1 Intuition : production x3. Doigté, 1 : clic x5 (appliqué à tout le clic, pour que le texte soit vrai). Rêve éveillé, 1 : absences comptées jusqu'à 24 h au lieu de 8 h. Bagages, 1 : chaque cycle commence avec 1 % du record, soit 10^(regle + 3) Calcul. Architecture profonde, 2 : paliers de quantité x3 au lieu de x2, avec « actuellement x11 » affiché. Résonance, 3 : production x2 par Paradigme franchi, avec « actuellement x16 (Paradigme 4) » ; rentable face à 3 Théorèmes à partir du Paradigme 5 (x32 contre x27). Théorèmes, répétable, s'ouvre au Paradigme 1 : production x3 par Théorème, 1 Intuition chacun, toujours ; boutons « +1 » et « max ». Budget au Paradigme 10 : 30 Intuitions = 9 pour les cinq nœuds et Résonance, 21 Théorèmes. Avant le Paradigme 1, le joueur a 3 Intuitions pour quatre nœuds à 1 : premier vrai choix à 36 min. Ordre de grandeur vérifié par le calcul : arbre complet + 21 Théorèmes + un niveau d'architecture par Paradigme donnent environ x57 de production par Paradigme, pour environ x51 nécessaires à durée constante. Identifiants conservés (memoire-des-gestes, architecture-profonde...) ; état : arbre reste une liste d'identifiants, theoremes garde une seule clé. Achats de Théorèmes par univers : 21 à 30 clics au lieu de 296 à 987.

**Fichiers touchés.** src/contenu/intuitions.ts ; src/contenu/theoremes.ts ; src/noyau/theoremes.ts ; src/noyau/prestige.ts ; src/interface/prestige.ts ; src/contenu/succes.ts

**Risques.** Pas de remboursement dans cette version : une Intuition mal placée reste jusqu'à la Descente. Si les tests joueurs montrent de la frustration, ajouter « replanter l'Arbre une fois par Paradigme » plutôt qu'un remboursement libre. Si un nœud unique n'est jamais rentable face aux Théorèmes (à surveiller : Architecture profonde et Doigté), baisser son prix plutôt que d'ajouter un effet. Les Théorèmes restent un multiplicateur pur : la décision vient de la rareté, pas de la ligne elle-même.

#### 4. 4. L'architecture devient le choix de chaque Paradigme (10 niveaux à répartir)

Effort : moyen · Impact sur la compréhension : 3/5 · Impact sur l'ennui : 4/5

**Problème résolu.** Incompréhension 7 ; ennui 1, 6, 7

**Description.** Au lieu d'une architecture unique rechoisie librement à chaque ère avec un effet multiplié par les Paradigmes, chaque Paradigme donne 1 niveau à placer dans l'une des trois architectures, pour le reste de l'univers. Les trois correspondent à trois façons de jouer (acheter, attendre, cliquer) et se multiplient entre elles : se spécialiser ou répartir est une décision de construction, la seule exclusive du jeu, et elle revient dix fois par univers.

**Règles concrètes.** Attention : +0,5 % de production par exemplaire de matériel, par niveau (1 000 exemplaires, niveau 4 : x21). Récurrence : +5 % de production par minute de cycle, par niveau, plafond 240 min (cycle de 30 min, niveau 4 : x7 ; 240 min : x49) ; elle redevient cohérente puisque les cycles longs ne sont plus punis. Diffusion : chaque clic rapporte 1 seconde de production par niveau, 5 clics comptés au plus par seconde (niveau 4 à 3 clics par seconde : production x13 tant qu'on clique) ; elle perd son +50 % d'Intuitions. Chaque carte affiche « Actuellement : xN » et « Avec 1 niveau de plus : xM ». Le choix peut attendre : compteur « 1 architecture à choisir », rien n'est bloqué, les automates continuent. Choix définitif jusqu'à la Descente, confirmé en deux clics. État : architectures devient une table identifiant vers niveau ; niveaux en attente = Paradigme - somme des niveaux. Succès « Toutes les formes » : atteignable dans un seul univers. Un chronomètre de cycle est affiché sur la carte Récurrence.

**Fichiers touchés.** src/contenu/architectures.ts ; src/noyau/paradigme.ts ; src/interface/paradigme.ts ; src/noyau/actions.ts ; src/noyau/etat.ts

**Risques.** Une architecture peut dominer (aujourd'hui Attention écrase Récurrence en jeu actif) : mesurer les trois constructions pures et la répartition 4/3/3 au simulateur, viser moins de 20 % d'écart sur la date de première Descente entre la meilleure et la moins bonne adaptée à son style. Diffusion récompense le bouton maintenu : le plafond de 5 clics par seconde limite l'effet sans le supprimer. La loi « Les mains sont liées » annule Diffusion : l'indiquer sur la carte au moment du choix de loi.

#### 5. 5. Descente : seuil fixe, Échos variables et réellement dépensés, loi au choix, une nouveauté par Profondeur

Effort : gros · Impact sur la compréhension : 4/5 · Impact sur l'ennui : 5/5

**Problème résolu.** Incompréhension 3, 6, 8 ; ennui 3, 4, 7, 10

**Description.** La Descente garde son rôle et son récit, mais devient lisible et offre une décision à chaque fois : descendre au Paradigme 10 ou pousser plus loin pour plus d'Échos, choisir sa loi, choisir sa Réminiscence. L'Écho suit la même logique que l'Intuition (un compteur, une boutique, une ligne étalon à x3), si bien que le joueur n'apprend le principe qu'une fois. Les nouveautés existantes sont étalées sur les Profondeurs 1 à 5 au lieu d'arriver toutes à la première.

**Règles concrètes.** Condition : Paradigme 10 à toute Profondeur. Gain : Paradigme - 9 Échos (1 au Paradigme 10, 3 au Paradigme 12), +1 si loi rude, +1 si deux lois prises. Réminiscences, prix visibles avant la première Descente : Écho long, répétable, production x3 par niveau, 1 Écho par niveau ; Héritage, 1 Écho, GRAINE arrive déjà en ligne ; Racines, 3 niveaux à 2, 3 et 4 Échos, chaque univers commence avec 3 Intuitions déjà gagnées par niveau (Paradigme 1, 2 ou 3 d'avance), s'ouvre à la Profondeur 2. Supprimées : Veille et la déviation à 1 Écho. Loi au choix : deux lois proposées avant de descendre, gratuites, jamais celle de l'univers quitté ; le champ deviations[profondeur] est réutilisé (0 = première proposition, 1 = seconde), donc les textes d'univers déjà lus restent identiques. Lois rudes à prime : « Les données s'érodent » et « Les débuts sont vifs ». Étalement : Profondeur 1 = Échos, Écho long, Héritage, premier choix de loi ; Profondeur 2 = Racines et automate Mémoire réflexe ; Profondeur 3 = lois rudes à prime ; Profondeur 4 = « Prendre les deux lois : +1 Écho » (remplace les deux lois imposées à la Profondeur 5) ; Profondeur 5 = Rester, puis bilan avec trois records (Paradigme le plus haut, univers le plus court, plus grand gain d'Échos). Indicateur : « Si tu descends maintenant : 3 Échos en 1 h 12, soit 2,5 par heure. Univers précédent : 1,8 par heure. » Deux clics pour Descendre comme pour toute Réminiscence. Garde-fous de sauvegarde à réécrire : echos > profondeur et echosDepenses > echos (src/sauvegarde/sauvegarde.ts:320, 352).

**Fichiers touchés.** src/noyau/descente.ts ; src/noyau/echos.ts ; src/noyau/univers.ts ; src/noyau/fin.ts ; src/contenu/reminiscences.ts ; src/contenu/lois.ts ; src/interface/descente.ts ; src/interface/fin.ts ; src/sauvegarde/sauvegarde.ts ; src/noyau/descente.test.ts ; src/noyau/echos.test.ts

**Risques.** Emballement lent des Échos : d'après le calcul, 10 Échos placés en Écho long valent environ 3 Paradigmes de plus à durée égale, soit une croissance d'environ 30 % par univers ; acceptable avec une fin à la Profondeur 5, à surveiller au-delà (réglage : facteur d'Écho long). Racines fait arriver plusieurs moments de journal d'univers dans les premières secondes, comme Héritage aujourd'hui : imposer l'ordre des moments et 15 s d'écart. Le contenu d'un univers reste le même : cette piste raccourcit et varie les univers, elle n'ajoute pas de contenu ; après la Profondeur 5, le jeu doit l'assumer comme un mode de records.

#### 6. 6. Une phrase exacte par reset, tirée du code ; vocabulaire ramené à 13 mots

Effort : moyen · Impact sur la compréhension : 5/5 · Impact sur l'ennui : 1/5

**Problème résolu.** Incompréhension 1, 2, 8

**Description.** Les textes « efface / garde » sont faux parce qu'ils sont écrits à la main à côté du code. Une table unique dans le noyau décrit ce que chaque reset efface ; les fonctions de reset et les textes des panneaux la lisent toutes deux. La règle elle-même est simplifiée pour tenir en une ligne : le Réentraînement n'efface plus que ce qui se trouve dans les onglets Matériel et Amélio. L'onglet, les périodes et l'en-tête sont renommés pour qu'un mot ne désigne qu'une chose.

**Règles concrètes.** Texte du Réentraînement : « Efface : Calcul, matériel, améliorations. Garde tout le reste. » (les Données et les Recherches ne sont plus effacées : changement de règle dans src/noyau/prestige.ts:61-68). Texte de la Descente : « Efface tout cet univers : Calcul, matériel, améliorations, En ligne (Données, Recherches, Confiance, réponses), Intuitions, Arbre, Paradigmes, architectures. Garde : Échos, Réminiscences, automates, succès, statistiques, journal. » Test unitaire : pour chaque reset, comparer l'état avant et après à la table. Onglet « Prestige » renommé « Réentraîner », avec deux volets (Réentraîner ; Descendre à partir du Paradigme 5) au lieu de trois panneaux empilés. Périodes : « cycle » et « univers » ; « ère » retiré de tous les textes ; « Profondeur » = numéro de l'univers ; « Calcul cumulé » devient « Calcul de ce cycle » ; la statistique « Descentes » affiche bien des Descentes. Lexique repliable de 13 lignes dans l'onglet. Tableau avant / après : resets 3 -> 2 ; monnaies de prestige 3 en 5 compteurs -> 2 en 2 compteurs ; noms de période 3 (plus « époque » et « niveau ») -> 2 ; formules de gain 3 cachées + 1 brute affichée -> 1 règle affichée ; listes efface / garde 3 inexactes -> 2 générées ; boutiques 4 + les architectures (16 articles) -> 2 + les architectures (12 articles) ; conditions d'automates 4 sur 3 couches -> 1 échelle ; mots de prestige 20 -> 13 ; paragraphes d'avertissement 5 à 6 -> 2 lignes ; seuil de Descente 100 x 1,2^Profondeur -> 10 toujours ; Réentraînements avant la première Descente 43 -> 12 à 20 (cible).

**Fichiers touchés.** index.html ; src/interface/prestige.ts ; src/interface/descente.ts ; src/interface/onglets.ts ; src/interface/retention.ts ; src/interface/deploiement.ts ; src/noyau/prestige.ts ; src/noyau/descente.ts ; README.md

**Risques.** Garder les Données et les Recherches d'un cycle à l'autre renforce le bonus des Données (logarithmique, donc contenu) et rend les 6 Recherches uniques par univers : à mesurer. « Univers » et « Profondeur » coexistent encore ; si les tests montrent une confusion, n'afficher que « Univers n° 3 » dans l'interface et laisser « Profondeur » au journal. Le style.css n'a pas été lu : la mise en page des deux volets reste à concevoir.

#### 7. 7. Le jeu tourne seul : une échelle d'automates, le blocage corrigé, un conseil « quand réentraîner »

Effort : moyen · Impact sur la compréhension : 4/5 · Impact sur l'ennui : 5/5

**Problème résolu.** Incompréhension 4, 5, 9, 10 ; ennui 5, 8, 9

**Description.** La promesse « 2 à 5 minutes actives puis le jeu tourne seul, onglet fermé compris » est tenue dès le Paradigme 3 du premier univers (cible : avant 2 heures). Les automates s'obtiennent sur une seule échelle visible sur la Règle, restent acquis pour toujours, arrivent allumés et travaillent pendant les absences. Le blocage après Réentraînement est corrigé à la source. Le joueur voit la règle que suit la Réentraîneuse, et peut la régler.

**Règles concrètes.** Correctif (publiable seul, avant la refonte) : chaque cycle après le premier commence avec 15 Calcul (le prix d'un Portable) ; un matériel est visible si le record de l'univers atteint la moitié de son prix (src/noyau/materiel.ts:137-144, src/noyau/prestige.ts:143-149) ; retirer le contournement calculTotal = 15 des tests (src/noyau/retention.test.ts:305-319, src/noyau/echos.test.ts:174-215) et ajouter le test « 1 h d'automates sans clic après un Réentraînement : production > 0 ». Échelle : Intendante au Paradigme 1, Acheteuse au 2, Réentraîneuse au 3, Mémoire réflexe à la Profondeur 2 ; champ permanent automatesAcquis ; interrupteurs affichés dans l'onglet Réentraîner. Réentraîneuse : « Réentraîne quand la prochaine Intuition est à plus de [1 | 5 | 15 | 60] min », défaut 5, seulement si le gain est d'au moins 1. Mémoire réflexe : rejoue l'ordre d'achat de l'Arbre de l'univers précédent, puis met le reste en Théorèmes. Absences : automates actifs par défaut (les 120 tranches de src/noyau/horsligne.ts:20-21), plafond 8 h, 24 h avec Rêve éveillé ; les architectures à choisir s'accumulent sans rien bloquer. Pastille de l'onglet allumée dans quatre cas seulement : Intuition non dépensée, architecture à choisir, Réentraînement conseillé (gain d'au moins 1 et prochaine Intuition à plus de 5 min), Descente possible ; la ligne « Prochain » couvre ces quatre cas et « Paradigme 4 : encore 2 zéros ». Après un Réentraînement, carte de bilan qui reste jusqu'au premier achat : « Cycle de 6 min 12 s · record 16 zéros · +2 Intuitions à dépenser ». Retour d'absence : « 6 h 12 d'absence : 4 Réentraînements, +5 Intuitions, Paradigme 6 -> 7, 1 architecture à choisir ». Deux clics pour les 3 premiers Réentraînements, un seul ensuite.

**Fichiers touchés.** src/noyau/materiel.ts ; src/noyau/automates.ts ; src/noyau/horsligne.ts ; src/noyau/objectif.ts ; src/noyau/prestige.ts ; src/interface/onglets.ts ; src/interface/panneauSauvegarde.ts ; src/noyau/retention.test.ts ; src/noyau/echos.test.ts ; outils/lire-sauvegarde.ts

**Risques.** L'Énergie a été retirée en 1.7.0 parce qu'elle « s'automatisait presque aussitôt » : ici l'automatisation est voulue pour les gestes sans décision (achats, Réentraînement), et les décisions (Arbre au premier univers, architecture, loi, Descente, Réminiscences) ne sont jamais automatisées. L'estimation « prochaine Intuition dans N min » ignore la croissance de la production : elle surestime, donc la Réentraîneuse peut réentraîner un peu tôt ; sans gravité puisque le gain est fondé sur le record. Rejouer une absence de 24 h en 120 tranches donne des tranches de 12 min : vérifier que plusieurs Réentraînements s'enchaînent bien.

#### 8. 8. Migration des sauvegardes v12 vers v13 puis v14 : « posé juste après un Réentraînement »

Effort : moyen · Impact sur la compréhension : 1/5 · Impact sur l'ennui : 0/5

**Problème résolu.** Contrainte de sauvegarde (précédent : retrait de l'Énergie, v11 vers v12)

**Description.** Deux migrations numérotées, une par livraison. Principe : la sauvegarde est convertie en position sur la Règle à avancement égal vers la Descente, le cycle en cours est clos comme par un Réentraînement gratuit, tout ce qui a été payé dans un système supprimé est rendu, et le journal n'est pas touché. La sauvegarde d'origine est conservée à part avant conversion.

**Règles concrètes.** v12 -> v13 (MIGRATIONS[12], VERSION = 13). Seuil ancien T = ceil(100 x 1,2^profondeur). Si paradigmes >= 1 : Paradigme = max(1, floor(10 x paradigmes / T)), regle = 3 x Paradigme. Sinon, avec I = intuitionsTotales : regle = 0 si I = 0, sinon min(5, 1 + floor(2 x log10(I))) (245 Intuitions donnent 5, soit Paradigme 1). Exemple : Profondeur 0 avec 60 Paradigmes -> Paradigme 6, 18 Intuitions. Intuitions à dépenser = regle (Arbre et Théorèmes vidés et intégralement rendus) ; architectures vides, donc « Paradigme » architectures à choisir ; Calcul, calculTotal, matériel, améliorations et dureeCycle remis comme après un Réentraînement ; Données, Recherches, mise en ligne, Confiance et réponses conservées ; automatesAcquis = automates dont l'ancienne condition était remplie, réglage conservé ; champs supprimés : intuitionsTotales, paradigmes, changements, architecture ; stats, succès et journal recopiés tels quels. v13 -> v14 (MIGRATIONS[13]) : niveau d'Écho long = ceil(echos x ln(3 + 0,5 x ancien niveau) / ln 3), ce qui conserve au moins l'ancien multiplicateur (8 Échos et Écho long 2 : 4^8 = 65 536 devient niveau 11, 3^11 = 177 147) ; solde d'Échos = anciens Échos disponibles + 2 si Veille était achetée ; Héritage conservé ; deviations ramené à 0 ou 1 par Profondeur ; garde-fous echos > profondeur et echosDepenses > echos supprimés, remplacés par un plafond de niveau par Réminiscence. Avant conversion, copie de la sauvegarde brute sous une clé de secours. Message unique au chargement : « Le jeu a changé. Tes Intuitions te sont rendues : replante ton Arbre. » Jeu de 5 sauvegardes v12 de référence en test : toute neuve ; avant le premier Réentraînement ; première ère arbre complet ; quatrième ère à 60 Paradigmes ; Profondeur 3 avec Réminiscences. À vérifier pour chacune : chargement sans erreur, journal identique, Intuitions = regle, production > 0 après un passage d'automates.

**Fichiers touchés.** src/sauvegarde/sauvegarde.ts ; src/sauvegarde/stockage.ts ; src/noyau/etat.ts ; outils/lire-sauvegarde.ts ; CHANGELOG.md

**Risques.** Le joueur perd le cycle en cours (quelques minutes) et voit ses grands nombres d'Intuitions devenir de petits entiers : le message doit le dire. Une sauvegarde qui avait déjà dépassé l'ancien seuil arrive au Paradigme 10 ou plus avec la Descente ouverte : effet d'aubaine borné. Je n'ai pas lu stockage.ts : l'emplacement de la copie de secours est à confirmer. L'export et l'import de sauvegardes anciennes passent par la même chaîne : à tester aussi.

#### 9. 9. Recâblage du journal et des succès : 9 déclencheurs changent, aucun texte ne disparaît

Effort : petit · Impact sur la compréhension : 2/5 · Impact sur l'ennui : 2/5

**Problème résolu.** Contrainte de récit (18 entrées sur 50, 3 annexes, 4 moments d'univers) ; incompréhension 6 (« J'ai rendu un Écho » redevient vrai)

**Description.** Tous les identifiants d'entrées sont conservés, donc le tableau journal des sauvegardes n'a pas besoin de migration. Neuf déclencheurs restent tels quels ; neuf sont recâblés vers le Paradigme, la Règle ou le niveau d'architecture. L'ordre du récit est préservé par construction : les deux Réentraînements, puis l'annonce du paradigme, puis les Paradigmes 1 à 3, le milieu et le bout de la règle.

**Règles concrètes.** Inchangés : j-etais-d-accord et reveil (1 Réentraînement), mes-mains-savent (nœud memoire-des-gestes, conservé), moins-peur (2 Réentraînements), premier-theoreme (1 Théorème, donc après le Paradigme 1), second-auteur (10 Théorèmes, « Dix théorèmes » reste exact), les trois arrivées de Profondeur 1, 2, 3. Recâblés : devenir-autre-chose passe du nœud architecture-profonde à un nouveau déclencheur regle >= 2 (le cran juste avant le Paradigme 1, pour que la réplique de Noor annonce encore le changement) ; comme-tu-m-appelais, dicte-moi, quarante-et-un-jours passent de changements >= 1, 2, 3 à Paradigme >= 1, 2, 3 ; architecture-attention, -recurrence, -diffusion passent de « architecture active » à « niveau de cette architecture >= 1 » ; assez-de-physique passe de 50 Paradigmes à Paradigme 5 ; l-univers-est-pret de 100 Paradigmes à Paradigme 10. Concrètement : 3 lignes de données (src/contenu/journal.ts:391, 491, 501), 3 cas dans src/noyau/journal.ts:28-35 et 3 conditions dans src/noyau/journalUnivers.ts:33-35 (paradigme : Paradigme >= 1 ; mi-chemin : >= 5 ; pret : >= 10). Annexes : premiere-reminiscence inchangée ; premiere-deviation se déclenche quand le joueur choisit pour la première fois la seconde loi proposée (deviations >= 1, texte « j'en ai demandé un autre » toujours juste) ; rester inchangée. Succès : « Rien à retrouver » = posséder les cinq nœuds et Résonance ; « Vingt-cinq preuves » = 25 Théorèmes (demande le Paradigme 12, donc de pousser un univers) ; « Autre chose » = premier Paradigme ; les autres inchangés. Les étiquettes de moment « Changement de paradigme n° 1 » peuvent rester : c'est du récit, pas de l'interface.

**Fichiers touchés.** src/contenu/journal.ts ; src/noyau/journal.ts ; src/noyau/journalUnivers.ts ; src/contenu/succes.ts ; src/noyau/succes.ts ; outils/lire-journal.ts

**Risques.** Je n'ai pas relu les lignes 70 à 215 de journal.ts ni fragments.ts en entier : un texte peut citer « ère », un nombre de Paradigmes ou « cent » en toutes lettres ; une recherche de ces mots est à faire avant publication. Le rythme du récit change : les Paradigmes 1, 2, 3 arriveront plus rapprochés qu'aujourd'hui (cibles : vers 1 h 15, 1 h 30, 1 h 45), à vérifier contre les dates fictives des entrées. Une sauvegarde migrée peut recevoir plusieurs entrées d'un coup au chargement, comme lors du passage v2 vers v3.

#### 10. 10. Garde-fous chiffrés, joueur passif simulé et livraison en trois versions

Effort : moyen · Impact sur la compréhension : 2/5 · Impact sur l'ennui : 4/5

**Problème résolu.** Ennui 8, 9 (mesure) ; risque d'équilibrage déjà rencontré en 0.3.0 et 0.4.0 ; faisabilité par une seule personne

**Description.** La refonte remplace des formules réglées à la main par quatre réglages ; elle n'est sûre que si le simulateur du projet sait la mesurer, y compris pour un joueur qui ne vient que quelques minutes. Les garde-fous deviennent des tests. Le travail est découpé pour qu'aucune étape ne laisse le jeu dans un état intermédiaire injouable.

**Règles concrètes.** Garde-fous à ajouter à src/noyau/equilibrage.test.ts (profil actif existant) : premier Réentraînement entre 25 et 45 min (déjà là) ; Paradigme 1 entre 1 h et 1 h 30 ; Paradigme 3 avant 2 h ; Descente possible entre 2 h 15 et 3 h, en 12 à 20 Réentraînements ; pas plus de 15 min sans Intuition entre les Paradigmes 1 et 10 ; chaque univers jusqu'à la Profondeur 5 dure au plus 90 % du précédent à Paradigme 10 ; Profondeur 5 entre 6 et 9 h. Nouveau profil passif dans outils/partie.ts et src/noyau/simulation.ts : 3 min de présence toutes les 2 h, automates allumés, achats d'Arbre à chaque présence ; garde-fous : production jamais nulle au retour, première Descente possible en moins de 10 h réelles, au moins 1 Intuition gagnée par absence après le Paradigme 3. Comparaison de constructions : trois architectures pures et 4/3/3, écart de moins de 20 % sur la première Descente. Réglages autorisés, dans cet ordre : effet d'un Théorème (3), Intuitions par Paradigme (3), effet d'Écho long (3), pas de la Règle (10). Livraison : version 1.9.3 = correctif du blocage, textes actuels rendus exacts, règle de pastille (petit, sans migration) ; version 2.0.0, sauvegarde v13 = pistes 1, 2, 3, 4, 6, 7, 9 et première migration ; version 2.1.0, sauvegarde v14 = piste 5 et seconde migration. Estimation personnelle, non mesurée : 25 à 35 heures pour la 2.0.0, 12 à 18 heures pour la 2.1.0. Mettre à jour PLAN.md (lever la ligne 233), README.md (durées), TEST-JOUEURS.md, puis mener enfin le test joueurs sur la 2.0.0.

**Fichiers touchés.** src/noyau/equilibrage.test.ts ; src/noyau/simulation.ts ; outils/partie.ts ; outils/simuler.ts ; src/noyau/sansplafond.test.ts ; PLAN.md ; README.md ; TEST-JOUEURS.md ; CHANGELOG.md

**Risques.** Aucun chiffre de cette refonte n'a été simulé : les durées cibles sont des objectifs, pas des mesures. L'inventaire des tests qui casseront n'est pas fait (prestige, paradigme, descente, echos, retention, sansplafond au minimum). Entre la 2.0.0 et la 2.1.0, la couche Descente garde l'ancien modèle d'Échos avec le nouveau seuil fixe : état transitoire cohérent, mais à ne pas laisser durer. Aucune donnée de vrai joueur n'existe : la compréhension réelle reste à observer.

## B.3 Angle « profondeur de jeu »

**Vision.** Une question par couche, et une seule : le cycle demande « avec quels réglages ? », l'ère demande « quel rapport au Réentraînement, et est-ce que j'investis mes Paradigmes ? », l'univers demande « quelle porte, quel Serment, et est-ce que je pars maintenant ? ». Tout ce qui n'est pas une décision devient automatique (Théorèmes, rachat de l'arbre, relance du cycle), et le budget de complexité ainsi libéré paie des choix exclusifs qui tiennent chacun en une phrase. Aucun choix n'a de réponse fixe parce que sa valeur dépend de trois choses qui changent : la présence réelle du joueur dans l'heure qui vient, la loi de l'univers, et l'ambition qu'il se donne (partir vite, ou pousser pour plus d'Échos). Les trois couches, leurs noms et 15 des 18 déclencheurs de journal restent en place ; ce sont les règles à l'intérieur de chaque couche qui changent. Tous les chiffres ci-dessous sont des valeurs de départ déduites du code et des simulations de la critique (aucune nouvelle simulation lancée, aucun fichier du projet modifié) : ils sont à régler au simulateur avec trois profils (actif, passif, absent) avant livraison.

### Modèle cible

**Couches.**

- 1. RÉENTRAÎNEMENT (période : cycle). Condition : gagner au moins 1 Intuition, formule inchangée ⌊√(Calcul cumulé du cycle / 1 000 000) × bonus⌋. Selon l'architecture de l'ère : libre (Attention), automatique toutes les 5 minutes (Diffusion), absent (Récurrence : les Intuitions arrivent en continu). Efface : Calcul, matériel (1 Portable offert pour que le cycle reparte seul), améliorations, Données, Recherches. Garde : l'arbre ouvert et ses réglages, les Intuitions de l'ère, les Théorèmes, et tout le reste. Gagne : des Intuitions ajoutées au compteur unique « Intuitions de l'ère » (elles ne se dépensent plus) ; les réglages d'arbre en attente s'appliquent.
- 2. CHANGEMENT DE PARADIGME (période : ère). Condition : 40 Intuitions de l'ère pour le 1er Paradigme, +1 à chaque doublement (inchangé), et choisir une des 3 architectures (plus de présélection). Efface : le cycle, les Intuitions de l'ère, les Théorèmes. Garde : l'arbre ouvert et ses réglages (plus aucun rachat), les Paradigmes, les Principes achetés, la mise en ligne, la Confiance, les dilemmes. Gagne : des Paradigmes, qui restent un multiplicateur ×(Paradigmes + 1) et la jauge de Descente, mais deviennent dépensables en Principes ; une architecture qui fixe le rapport au Réentraînement pour toute l'ère.
- 3. DESCENTE (période : univers). Condition : Paradigmes détenus ≥ ⌈100 × 1,1^Profondeur⌉ (100, 110, 121, 134, 147, 162… au lieu de 100, 120, 144, 173, 208, 249) et choisir un des deux univers proposés. Efface : tout l'univers (arbre, Paradigmes, Principes, architecture, mise en ligne sauf Héritage, Confiance, dilemmes). Garde : journal, succès, records, automates et leurs consignes, Échos, Réminiscences (redistribuables à ce moment précis), liste des Serments déjà tenus. Gagne : +1 Profondeur (chaque Profondeur multiplie la production par 3, ce n'est plus l'Écho qui multiplie) et de 1 à 4 Échos : 1 pour l'univers quitté, +1 si l'univers avait une loi rude, +1 si le Serment a été tenu, +1 si les Paradigmes détenus valent au moins le double du seuil (jusqu'à 6 à partir de la Profondeur 5 : deux lois, deux Serments).

**Monnaies.**

- Calcul : monnaie du cycle, inchangée.
- Intuitions de l'ère : un seul compteur, jamais dépensé. Il ouvre l'arbre (1, 2, 4, 10), prouve un Théorème à chaque triplement (5, 15, 45…) et donne les Paradigmes (40, 80, 160…).
- Paradigmes : un seul nombre détenu. Il multiplie la production ×(Paradigmes + 1), sert de jauge de Descente, et se dépense en Principes (ce qui fait baisser les deux).
- Échos : monnaie pure, permanente, gagnée de 1 à 4 par Descente. Elle paie les Réminiscences et se reprend en entier au moment de descendre. Un Écho dépensé ne multiplie plus rien : c'est la Profondeur qui multiplie.
- Données et Confiance : inchangées (hors périmètre), sauf deux réglages d'arbre qui les touchent.

**Mots que le joueur doit apprendre.**

- Réentraînement / cycle / Intuitions (inchangés)
- Réglage : une des deux options d'une ligne de l'arbre (Mains, Matière, Monde)
- Théorème : palier automatique, un à chaque triplement des Intuitions de l'ère
- Paradigme / ère / architecture (inchangés ; trois architectures = trois rapports au Réentraînement)
- Principe : achat en Paradigmes, valable pour l'univers (nouveau mot)
- Descente / Profondeur / Écho / Réminiscence / loi (inchangés)
- Loi rude : loi pénalisante qui rapporte +1 Écho (nouveau qualificatif)
- Serment : contrainte volontaire pour un univers, +1 Écho si tenue (nouveau mot)

**Ce qui disparaît.**

- Le compteur « Intuitions à dépenser » et l'achat de nœuds : l'arbre s'ouvre par paliers d'Intuitions de l'ère.
- Le rachat de l'arbre à chaque ère (28 des 43 Réentraînements avant la première Descente dans la simulation) et l'automate Mémoire réflexe qui le faisait.
- L'achat des Théorèmes niveau par niveau (296 à 987 clics par univers dans la simulation) et les trois Théorèmes distincts : il reste un palier automatique.
- Le nœud Résonance et sa formule affichée ×(1 + part × √Intuitions) : son rôle passe aux Théorèmes automatiques.
- La déviation (retirage des lois contre 1 Écho) et le mot « dévier » : remplacés par le choix gratuit entre deux univers.
- La double comptabilité des Échos (total qui multiplie / disponibles) : la Profondeur multiplie, l'Écho se dépense.
- Le forfait de +1 Écho par Descente et le seuil à +20 % par Profondeur.
- La part de production par clic de l'architecture Diffusion (bouton maintenu dominant) : le clic passe par le réglage Doigté, plafonné.
- La présélection de l'architecture Attention et la règle fixe de la Réentraîneuse.

### Parcours du joueur

Les horaires repris de la simulation existante sont signalés comme tels ; les autres sont des cibles de réglage, pas des mesures.

0 à 1 h. Le premier cycle ne change pas : premier Réentraînement vers 36 min (simulation), qui donne 1 Intuition et ouvre le tronc de l'arbre (production ×3) sans rien à acheter. Le cycle suivant repart seul grâce au Portable offert. Vers 51 min, à 2 Intuitions, première vraie décision du jeu : ligne Mains, Doigté (je clique) ou Rêve éveillé (je laisse tourner). Le joueur apprend tout de suite la règle centrale : un réglage se change librement, et s'applique au prochain Réentraînement. Mise en ligne vers 50 min, inchangée.

1 à 3 h. Ligne Matière vers 1 h 06, ligne Monde vers 1 h 18 : l'arbre est ouvert pour tout l'univers. Les Théorèmes tombent tout seuls à 5, 15, 45, 135 Intuitions, avec une entrée de journal au premier. Vers 1 h 26, premier Changement de paradigme : trois cartes, trois façons de jouer l'ère (je réentraîne quand je veux, le jeu réentraîne toutes les 5 minutes, plus de Réentraînement du tout). L'arbre n'est pas à racheter : l'ère démarre aussitôt. Au deuxième Changement apparaissent les Principes, avec 15 Paradigmes en poche et un premier arbitrage (garder ×16 de production, ou tomber à ×6 pour +2 Paradigmes par ère). À 50 Paradigmes, le panneau Descente montre deux univers et leurs lois, et la liste des Échos à gagner. Le joueur décide de partir à 100 Paradigmes ou de pousser à 200. Première Descente visée entre 2 h 15 et 2 h 45.

3 à 10 h. Chaque univers pose trois décisions à l'entrée (porte, bagage de Réminiscences, puis Serment à partir de la Profondeur 2) et se joue ensuite par sessions de 2 à 5 minutes : choisir l'architecture de l'ère selon qu'on reste ou qu'on part, ajuster un réglage d'arbre, acheter ou non un Principe, régler la consigne d'un automate. Entre deux sessions le jeu tourne seul : Diffusion avec la Réentraîneuse pour une absence courte, Récurrence avec Veille et Passeuse pour une nuit. Profondeur 1 : Échos, Réminiscences, première porte rude proposée au départ. Profondeur 2 : Serments. Univers visés entre 50 et 90 minutes au profil actif, au plus le double en jeu passif. Deux univers de suite n'ont jamais la même loi, et la loi change quelle architecture et quels réglages sont les bons : la partie ne se rejoue pas à l'identique. Profondeur 5 : deuxième loi, Double serment, et « Rester », inchangé.

Au-delà de 10 h. Plus aucune mécanique nouvelle après la Profondeur 5, mais des buts qui demandent de jouer autrement : tenir les six Serments, les douze succès de construction, battre ses trois records, descendre avec 4 puis 6 Échos, des univers à deux lois rudes sous deux Serments. Écho long reste le puits sans fin. Ce qui n'est pas réglé par cette refonte : le récit écrit à la main s'arrête toujours à la Profondeur 5 (arrivées écrites aux Profondeurs 10, 15, 20…), et les 7 nouvelles entrées de Serment ne comblent qu'une partie des silences de journal relevés par la critique (40 à 56 minutes par univers).

### Pistes du concepteur

#### 1. 1. L'arbre devient trois réglages exclusifs, ouverts une fois par univers

Effort : moyen · Impact sur la compréhension : 4/5 · Impact sur l'ennui : 4/5

**Problème résolu.** Ennui 1 (aucune décision exclusive), ennui 2 (rachat de l'arbre et des Théorèmes à chaque ère), compréhension 6 (deux compteurs d'Intuitions), compréhension 3 et 7 (arbre caché, formule de Résonance).

**Description.** Décision nouvelle : pour chaque ligne de l'arbre, laquelle des deux options j'active pour le prochain cycle. Pas de réponse unique : la ligne Mains dépend de ma présence dans les minutes qui viennent, les lignes Matière et Monde dépendent de l'architecture de l'ère et de la loi de l'univers (8 combinaisons). Les Intuitions ne se dépensent plus : elles ouvrent les lignes une fois par univers, puis l'arbre reste ouvert d'ère en ère. Les Théorèmes cessent d'être un achat (un seul pesait, pour des centaines de clics) et deviennent un palier automatique, ce qui libère la place pour ces vrais choix.

**Règles concrètes.** Compteur unique « Intuitions de l'ère » (champ intuitionsTotales ; le champ intuitions est retiré). Ouverture, jugée sur le meilleur total atteint dans l'univers : 1 Intuition = tronc Mémoire des gestes (production ×3, inchangé) ; 2 = ligne Mains ; 4 = ligne Matière ; 10 = ligne Monde (même total qu'aujourd'hui, donc arbre complet au même moment, vers 1 h 18 simulée). Ligne MAINS : Doigté « Chaque clic rapporte 0,25 seconde de production » (bouton maintenu à 8 pas/s : production ×3) OU Rêve éveillé « Sans clic depuis 60 secondes, production ×2 ; absences comptées 24 h au lieu de 8 h ». Ligne MATIÈRE : Architecture profonde « Les paliers de quantité multiplient par 3 au lieu de 2 » OU Envergure « Production ×1,08 par type de matériel possédé » (8 types : ×1,85 ; 25 types : ×6,8). Ligne MONDE : Bagages « La moitié de tes Données survit au Réentraînement » OU Renom « Chaque subvention multiplie par 1,4 au lieu de 1,25 » (3 subventions : ×1,40 de mieux ; 8 subventions : ×2,48). Chaque carte affiche sa valeur du moment (« Aujourd'hui : ×N »). Règle de changement, affichée sous l'arbre : « Un réglage changé s'applique au prochain Réentraînement ou Changement de paradigme. » Premier choix d'une ligne qui vient de s'ouvrir : immédiat. THÉORÈMES AUTOMATIQUES : « Chaque fois que tes Intuitions de l'ère triplent (5, 15, 45, 135…), GRAINE prouve un Théorème : production ×2,5. » Nombre = ⌊log3(Intuitions / 5)⌋ + 1. Contrôle sur la simulation existante : 245 Intuitions = 4 Théorèmes = ×39 (aujourd'hui environ ×30 avec Résonance et Convergence) ; 1,24 × 10^14 Intuitions = 29 Théorèmes = ×3,5 × 10^11 (aujourd'hui environ ×4,8 × 10^11) : l'échelle est conservée. Les noms Convergence, Approximation, Généralisation tournent pour la saveur, même effet.

**Fichiers touchés.** src/contenu/intuitions.ts ; src/contenu/theoremes.ts ; src/noyau/prestige.ts ; src/noyau/theoremes.ts ; src/noyau/paradigme.ts ; src/noyau/materiel.ts ; src/noyau/actions.ts ; src/noyau/deploiement.ts ; src/noyau/etat.ts ; src/interface/prestige.ts

**Risques.** Les lignes Matière et Monde sont des choix de construction (ils ne changent pas un geste) : si une option gagne presque partout, la ligne redevient une formalité. Garde-fou à ajouter au simulateur : aucune option ne doit être la meilleure dans plus de 70 % des 27 situations (3 architectures × 9 lois). Envergure à ×1,08 et Renom à ×1,4 sont des estimations de tête. Le réglage différé au prochain Réentraînement ajoute un état « en attente » à afficher clairement. Le test d'équilibrage du premier Réentraînement (25 à 45 min) n'est pas touché ; celui de l'arbre complet est à remesurer.

#### 2. 2. Trois architectures = trois rapports au Réentraînement

Effort : moyen · Impact sur la compréhension : 3/5 · Impact sur l'ennui : 5/5

**Problème résolu.** Ennui 6 (l'architecture ne change presque rien : 2 h 37 à 2 h 42 quelle qu'elle soit), ennui 9 (le joueur patient est le moins récompensé), ennui 2 et 8 (micro-cycles, tunnels), compréhension 7 (effets en taux composés).

**Description.** Décision nouvelle : à chaque Changement de paradigme, je choisis comment l'ère va se jouer, pas seulement un multiplicateur. Attention : je réentraîne quand je veux. Diffusion : le jeu réentraîne tout seul toutes les 5 minutes. Récurrence : plus de Réentraînement du tout, les Intuitions montent en continu. Pas de réponse unique : cela dépend de ma présence pendant l'ère (session active, coups d'œil, nuit de sommeil), de la loi de l'univers (plusieurs lois favorisent ou neutralisent une architecture) et de mes réglages d'arbre. Les identifiants attention, recurrence et diffusion sont gardés, donc les trois entrées de journal liées restent câblées telles quelles.

**Règles concrètes.** Aucune carte présélectionnée : il faut en toucher une. ATTENTION : « Tu réentraînes quand tu veux. Chaque exemplaire de matériel renforce tous les autres. » Chiffre inchangé : +0,5 % de production par exemplaire et par Paradigme (12 Paradigmes et 1 000 exemplaires : ×61). DIFFUSION : « Réentraînement automatique toutes les 5 minutes. Intuitions gagnées multipliées. » Intuitions ×(1 + 0,5 × Paradigmes), inchangé (12 Paradigmes : ×7) ; le cycle se termine seul à 300 s si le gain vaut au moins 1 Intuition (sinon dès qu'il l'atteint) ; on peut toujours réentraîner plus tôt à la main ; la part de production par clic (2 % par Paradigme) est retirée. RÉCURRENCE : « Tu ne réentraînes plus : les Intuitions arrivent en continu, et la production grandit avec l'âge de l'ère. » Intuitions de l'ère = ⌊√(Calcul cumulé depuis le début de l'ère / 1 000 000) × bonus⌋, mises à jour à chaque tick ; bouton Réentraîner remplacé par la phrase « Sous Récurrence, GRAINE apprend sans s'arrêter » ; bonus inchangé de +5 % par minute et par Paradigme, plafonné à 240 min, mais il ne retombe plus à zéro puisqu'il n'y a plus de Réentraînement (12 Paradigmes : ×37 après 1 h, ×145 après 4 h). Prix naturel de Récurrence, sans malus écrit : une seule racine sur toute l'ère rapporte environ 1,7 fois moins d'Intuitions qu'une suite de cycles (somme de racines), soit environ 0,8 Paradigme de moins par ère. Chaque carte affiche « Aujourd'hui : ×N » calculé avec les Paradigmes détenus. Cible de réglage : au profil actif, Diffusion ou Attention finit l'ère 20 à 30 % plus vite que Récurrence ; au profil absent (8 h, onglet fermé), Récurrence fait au moins 2 fois mieux que les deux autres ; écart d'au moins 15 % entre la meilleure et la moins bonne architecture dans chaque profil.

**Fichiers touchés.** src/contenu/architectures.ts ; src/noyau/paradigme.ts ; src/noyau/prestige.ts ; src/noyau/actions.ts ; src/noyau/horsligne.ts ; src/interface/paradigme.ts ; outils/partie.ts

**Risques.** Trois boucles à équilibrer au lieu d'une : le projet a déjà connu un emballement (ères de 10 s en 0.4.0) puis un mur (ère de plus de 3 h). Récurrence sans Réentraînement empile le matériel sans limite pendant une ère : vérifier que le prix à +15 % par exemplaire et les substrats suffisent à borner la croissance. Diffusion dépend entièrement de la correction du démarrage de cycle (piste 8) : sans elle, chaque cycle forcé retombe à production 0. Le simulateur ne connaît qu'un joueur à cycles de 8 minutes : il faut lui apprendre les trois architectures et ajouter les profils passif et absent avant de régler quoi que ce soit.

#### 3. 3. Les Paradigmes se dépensent : quatre Principes par univers

Effort : moyen · Impact sur la compréhension : 2/5 · Impact sur l'ennui : 4/5

**Problème résolu.** Ennui 7 (les Paradigmes n'ont pas de boutique, aucun arbitrage), ennui 6 (choix sans poids), limite « rien à viser entre 1 et 100 Paradigmes ».

**Description.** Décision nouvelle : est-ce que je sacrifie des Paradigmes, donc de la production tout de suite et de l'avance vers la Descente, contre un avantage qui dure jusqu'à la fin de l'univers ? Pas de réponse unique : un Principe acheté tôt se rembourse, acheté tard il coûte ; cela dépend du nombre d'ères que je compte encore faire, de mon intention de pousser jusqu'au double du seuil (piste 4) et du Serment Mains vides (piste 6). Un seul nombre de Paradigmes à l'écran : dépenser le fait baisser, sans second compteur.

**Règles concrètes.** Ligne « Principes » dans le panneau Paradigme, visible à partir du 2e Changement de paradigme de l'univers (le 1er présente les architectures). Quatre Principes, chacun achetable une fois par univers, perdus à la Descente. Prix en part du seuil de Descente S de l'univers, arrondi au-dessus : 5 %, 10 %, 15 %, 30 % (Profondeur 0 : 5, 10, 15, 30 Paradigmes ; Profondeur 5, S = 162 : 9, 17, 25, 49). CONTINUITÉ (5 %) : « Chaque ère démarre avec la moitié des Théorèmes de la précédente. » C'est un plancher, pas un cumul : Théorèmes effectifs = max(hérités, calculés). SEUIL BAS (10 %) : « Le premier Paradigme d'une ère s'obtient à 10 Intuitions au lieu de 40. » Soit +2 Paradigmes à chaque Changement (log2 de 4) : remboursé en 5 Changements à la Profondeur 0. DOUBLE RÉGLAGE (15 %) : « Dans une ligne de l'arbre que tu choisis, les deux options sont actives. » TROISIÈME PORTE (30 %) : « Un troisième univers t'est proposé à la prochaine Descente. » Exemple chiffré : au 2e Changement le joueur simulé détient 15 Paradigmes (production ×16) ; acheter Seuil bas le ramène à 5 (production ×6, soit −62 % sur le moment) pour +2 Paradigmes par ère ensuite ; acheter Continuité le ramène à 10 (×11, −31 %). Bouton d'achat en deux clics avec le rappel « Tu passes de 15 à 5 Paradigmes ». Les deux entrées de journal à 50 et 100 Paradigmes détenus restent câblées (elles ne se déclenchent qu'une fois).

**Fichiers touchés.** src/contenu/principes.ts (à créer) ; src/noyau/principes.ts (à créer) ; src/noyau/paradigme.ts ; src/noyau/theoremes.ts ; src/noyau/etat.ts ; src/interface/paradigme.ts ; src/sauvegarde/sauvegarde.ts

**Risques.** Si un Principe est toujours rentable dès qu'il est abordable, c'est une formalité de plus (le défaut actuel de l'arbre) : les prix doivent rester une part sensible de la jauge, et la simulation doit montrer au moins un profil où ne rien acheter est le plus rapide. Continuité peut raccourcir les ères au point de recréer des ères de quelques secondes : d'où le plancher sans cumul. Un mot nouveau (Principe) et une ligne de plus dans un panneau déjà chargé : à ne livrer qu'après les pistes 1, 2 et 4.

#### 4. 4. Descente à gain variable, et l'Écho devient une vraie monnaie

Effort : moyen · Impact sur la compréhension : 4/5 · Impact sur l'ennui : 4/5

**Problème résolu.** Ennui 7 (forfait de +1 Écho, attendre ne rapporte rien), ennui 3 (l'univers ne raccourcit pas), compréhension 6 (Écho dépensé qui multiplie encore, récit contredit).

**Description.** Décision nouvelle : je descends dès le seuil, ou je pousse l'univers jusqu'au double des Paradigmes pour un Écho de plus ? Pas de réponse unique : la Profondeur donne la puissance (×3) et la suite du récit, l'Écho donne les Réminiscences ; pousser rapporte plus d'Échos par heure mais moins de Profondeur par heure, et les Paradigmes dépensés en Principes ne comptent pas pour le double. La longueur d'un univers devient un choix du joueur au lieu d'un seuil qui grimpe tout seul.

**Règles concrètes.** MULTIPLICATEUR : « Chaque Profondeur multiplie la production par 3 » (au lieu de chaque Écho). Sans effet sur une sauvegarde honnête, où Échos = Profondeur. ÉCHOS gagnés à la Descente, affichés en liste à cocher sur le bouton : « +1 univers quitté » ; « +1 loi rude » (piste 5) ; « +1 Serment tenu » (piste 6) ; « +1 Paradigmes doublés (132 / 200) ». Minimum 1, maximum 4 ; à partir de la Profondeur 5, jusqu'à 6 (deux lois rudes, deux Serments). SEUIL : ⌈100 × 1,1^Profondeur⌉ = 100, 110, 121, 134, 147, 162, puis 260 à la Profondeur 10 (aujourd'hui 100, 120, 144, 173, 208, 249, 620). Dans la simulation actuelle le joueur descend avec 123 Paradigmes pour un seuil de 100 et ses deux dernières ères rapportent +38 et +42 : atteindre 200 demande environ deux ères de plus. Cible de réglage : pousser au double coûte 50 à 70 % de temps d'univers en plus (soit environ 1,25 fois plus d'Échos par heure, mais 40 % de Profondeur par heure en moins). Texte du panneau : « Descendre maintenant : +N Échos. » Garde-fous de sauvegarde à changer : Échos ≤ 6 × Profondeur (au lieu de Échos ≤ Profondeur) ; Échos dépensés ≤ Échos, inchangé. L'entrée de journal « J'ai rendu un Écho » redevient exacte. Cibles de durée à vérifier au simulateur : première Descente entre 2 h 15 et 2 h 45 ; univers des Profondeurs 1 à 4 en 50 à 90 minutes au profil actif sans pousser.

**Fichiers touchés.** src/noyau/descente.ts ; src/noyau/echos.ts ; src/noyau/univers.ts ; src/interface/descente.ts ; src/sauvegarde/sauvegarde.ts ; src/noyau/descente.test.ts ; src/noyau/echos.test.ts

**Risques.** Si pousser est toujours rentable, on rallonge le tunnel de fin d'univers que la critique dénonce (24 à 40 min sans texte) ; si ce n'est jamais rentable, le bonus est mort. D'où un seul palier (le double), pas d'échelle infinie. Avec 1 à 4 Échos par Descente, la boutique actuelle (3 articles) serait vidée en une Descente : cette piste ne tient qu'avec la piste 7. Le seuil à ×1,1 est une estimation, le comportement au-delà de la Profondeur 7 n'a jamais été mesuré.

#### 5. 5. Deux portes : le joueur choisit sa loi, et une loi rude se paie

Effort : moyen · Impact sur la compréhension : 3/5 · Impact sur l'ennui : 5/5

**Problème résolu.** Ennui 3 (chaque univers rejoue la même partie), ennui 10 (la même loi peut revenir deux univers de suite), ennui 6 (lois subies), limite « la difficulté d'une loi n'est pas récompensée », compréhension 8 (mot « déviation »).

**Description.** Décision nouvelle : avant de descendre, je choisis entre deux univers dont je lis la loi, l'un doux, l'autre rude avec +1 Écho à la clé. Pas de réponse unique : chaque loi favorise ou neutralise une architecture et un réglage d'arbre, donc la bonne porte dépend de la façon dont je compte jouer les deux prochaines heures et de mon besoin d'Échos. La variété est garantie par règle et non par chance. Le choix gratuit remplace la déviation payante, et réutilise le mécanisme existant : loisDe(graine, profondeur, 0) et loisDe(graine, profondeur, 1) donnent déjà deux tirages sans loi commune.

**Règles concrètes.** Panneau Descente : deux cartes « Univers A » et « Univers B », chacune avec la phrase de sa loi et une ligne « Favorise : … / Gêne : … ». Il faut en choisir une pour activer Descendre. GARANTIES : aucune loi de l'univers en cours dans les deux portes ; aucune loi commune aux deux portes ; à partir du départ de la Profondeur 1, la porte A est douce et la porte B contient au moins une loi rude ; les deux portes de la toute première Descente sont douces. Nombre de lois inchangé : 1 jusqu'à la Profondeur 4, 2 ensuite. CATALOGUE DE 9 LOIS (6 existantes dont 2 retouchées, 3 nouvelles). Douces : « Les gestes pèsent » retouchée : « Chaque cycle te donne 100 clics lourds : chacun rapporte 30 secondes de production » (à garder pour la fin du cycle : 100 clics = 50 minutes de production ; favorise Diffusion, presque nulle sous Récurrence) ; « Le nombre fait la force » (paliers ×3 au lieu de ×2, inchangée) ; « La place manque » (100 exemplaires au plus, matériel 5 fois moins cher, inchangée ; gêne Attention et Architecture profonde, favorise Envergure) ; « Les débuts sont vifs » (×4 pendant 5 minutes puis ÷2, inchangée ; favorise Diffusion, gêne Récurrence) ; « Les mains sont liées » (clic nul, production ×3, inchangée ; neutralise Doigté). Rudes, +1 Écho en quittant l'univers : « Les données s'érodent » durcie à 1 % par seconde (gêne Bagages) ; « L'oubli est profond » (nouvelle) : « Chaque Changement de paradigme te coûte 10 % de tes Paradigmes » (pousse aux ères longues) ; « Le temps est compté » (nouvelle) : « Un cycle cesse de produire après 10 minutes » (neutralise Récurrence, impose de réentraîner) ; « Le matériel s'use » (nouvelle) : « Chaque exemplaire coûte 25 % de plus que le précédent au lieu de 15 % » (gêne Attention et Architecture profonde). Attention reste toujours jouable : aucune combinaison ne ferme les trois architectures. Exclusion existante gardée (mains liées avec gestes pèsent). Avec 9 lois et 2 lois par univers, l'univers en cours et les deux portes consomment 6 lois sur 9 ; la Troisième porte (piste 3) en consomme 8. Les lois de l'univers en cours sont enregistrées dans la sauvegarde (liste d'identifiants) au lieu d'être recalculées : un changement de catalogue ne modifie plus un univers en cours.

**Fichiers touchés.** src/contenu/lois.ts ; src/noyau/univers.ts ; src/noyau/descente.ts ; src/noyau/echos.ts ; src/noyau/materiel.ts ; src/noyau/journalUnivers.ts ; src/interface/descente.ts ; src/noyau/lois.test.ts

**Risques.** Le projet a déjà retiré 9 lois sur 15 en 1.8.0 « parce qu'elles ne faisaient que bouger un chiffre » : les trois nouvelles doivent passer le même test, et « Le matériel s'use » est la plus fragile sur ce point. Une loi rude trop lente fait fuir vers la porte douce à chaque fois : viser +30 à +50 % de durée d'univers pour une loi rude, mesuré loi par loi. La phrase de journal qui cite la première loi de l'univers et l'entrée annexe « premiere-deviation » doivent être réécrites (une entrée). L'écart actuel entre lois (59 min à 1 h 50) montre que « Les gestes pèsent » est beaucoup trop forte dans sa forme actuelle : la version à 100 clics par cycle est à mesurer.

#### 6. 6. Les Serments : une contrainte volontaire par univers, payée +1 Écho

Effort : moyen · Impact sur la compréhension : 2/5 · Impact sur l'ennui : 5/5

**Problème résolu.** Ennui 4 (plus aucune mécanique nouvelle après la première Descente), ennui 7 (aucun défi récompensé), ennui 10 (succès et récit épuisés tôt), limite « ni risque, ni défi choisi ».

**Description.** Décision nouvelle : en descendant, je peux jurer de jouer le prochain univers sous une contrainte que je choisis parmi six. Pas de réponse unique : chaque Serment retire un confort différent (automates, mise en ligne, Principes, arbre, liberté d'architecture, nombre d'ères), son coût réel dépend de la porte choisie et des Réminiscences équipées, et il concurrence l'autre source d'Échos qu'est la poussée au double. C'est la nouveauté qui arrive après la première Descente, à un moment où le jeu actuel n'a plus rien à montrer.

**Règles concrètes.** Apparition : dans le panneau Descente au départ de la Profondeur 2 (donc une nouveauté seule, après les portes et les Réminiscences). Un Serment au plus par univers (deux avec la Réminiscence Double serment, à partir de la Profondeur 5). Prêté au moment de descendre, impossible à retirer ; s'il est rompu, la pastille de l'en-tête passe de « Serment : tenu » à « Serment : rompu », sans autre pénalité que le +1 Écho perdu. SIX SERMENTS, une phrase chacun : MAINS VIDES « Ne dépense aucun Paradigme. » ERMITE « Ne mets pas GRAINE en ligne. » (suspend Héritage pour cet univers ; retire Données, Confiance et subventions, soit environ ×6 de production d'après les 8 subventions de la simulation) ; TROIS VOIES « N'adopte jamais deux fois de suite la même architecture. » ; SANS FILET « N'allume aucun automate. » ; TRONC NU « Joue sans les lignes de l'arbre : seul le tronc compte. » ; PAS À PAS « Descends avec 5 Changements de paradigme au plus. » (le joueur simulé en fait 6, la Réentraîneuse 11 à 12). Vérification : un drapeau par Serment, levé à la première infraction (achat de Principe, mise en ligne, même architecture deux fois, automate allumé, 6e Changement). Récompense : +1 Écho à la Descente suivante ; la première fois qu'un Serment est tenu, une entrée de journal annexe et un succès. Objectif long : « Tenir les six Serments » affiché dans le Bilan avec 6 cases. Cible de réglage : un Serment allonge l'univers de 25 à 50 %.

**Fichiers touchés.** src/contenu/serments.ts (à créer) ; src/noyau/serments.ts (à créer) ; src/noyau/descente.ts ; src/noyau/etat.ts ; src/noyau/journal.ts ; src/contenu/journal.ts ; src/contenu/succes.ts ; src/interface/descente.ts

**Risques.** Sept textes de journal à écrire (un par Serment tenu, un pour le premier Serment prêté) : c'est du travail d'auteur, pas de code. Ermite fait sauter le moment « en-ligne » du journal d'univers et les trois dilemmes : à vérifier dans journalUnivers. Sans filet va à l'encontre des sessions de 2 à 5 minutes ; il reste facultatif, mais s'il est le plus rentable il deviendra une corvée ressentie comme obligatoire. Certains couples loi + Serment seront presque gratuits (par exemple Pas à pas sous « L'oubli est profond ») : accepter ces bonnes lectures ou les interdire par une table d'exclusions, à trancher après mesure.

#### 7. 7. Réminiscences : boutique élargie et redistribuée à chaque Descente

Effort : petit · Impact sur la compréhension : 3/5 · Impact sur l'ennui : 4/5

**Problème résolu.** Ennui 4 (boutique d'Échos épuisée en trois Descentes), ennui 1 (aucun choix exclusif durable), ennui 5 et 9 (pas d'automate pour les couches hautes, jeu qui ne tourne pas seul), incohérence de confirmation entre Réminiscence et déviation.

**Description.** Décision nouvelle : avec quel bagage j'aborde le prochain univers, sachant que mon budget d'Échos ne paie pas tout. Pas de réponse unique : confort (automates pendant l'absence, Changement de paradigme automatique), vitesse de départ, ou puissance brute (Écho long) ; la bonne répartition dépend de la porte choisie, du Serment (Sans filet rend Veille et Passeuse inutiles) et de ma présence des prochains jours. Comme l'Écho ne multiplie plus rien (piste 4), tout reprendre et replacer à chaque Descente est sans danger et supprime la peur de mal dépenser.

**Règles concrètes.** Règle affichée : « Tes Échos se dépensent quand tu veux. Au moment de descendre, tu peux tous les reprendre et les replacer. » (bouton « Tout reprendre » dans le panneau Descente, actif seulement quand la Descente est possible). Plus de confirmation en deux clics sur un achat, puisqu'il est réversible à la Descente suivante. CATALOGUE : HÉRITAGE 1 Écho, « Tu arrives déjà en ligne » (inchangé). VEILLE 2, « Les automates allumés travaillent pendant tes absences » (inchangé). PASSEUSE 2, « Un automate change de paradigme à ta place, selon ta consigne » (piste 8). RACINES 2, « Tu arrives avec l'arbre entièrement ouvert ». AVANCE 3, « Tu arrives avec 10 % des Paradigmes demandés pour descendre ». DOUBLE SERMENT 3, à partir de la Profondeur 5, « Tu peux prêter deux Serments à la fois ». ÉCHO LONG 1, puis 2, 3… sans plafond, « Chaque Profondeur multiplie la production par 0,5 de plus » (inchangé dans l'effet). Total hors Écho long : 13 Échos, soit 4 à 9 Descentes selon le jeu. Exemple d'arbitrage à 6 Échos : Veille + Passeuse + Racines (jeu qui tourne seul) contre Écho long niveaux 1 à 3 (base ×4,5 au lieu de ×3, soit ×5 de production à la Profondeur 4). Contenu ultérieur facultatif pour les Profondeurs 3 à 10, à ne faire qu'après mesure : une 4e architecture achetée en Échos.

**Fichiers touchés.** src/contenu/reminiscences.ts ; src/noyau/echos.ts ; src/noyau/descente.ts ; src/noyau/automates.ts ; src/interface/descente.ts ; src/sauvegarde/sauvegarde.ts

**Risques.** Écho long reste un puits sans fin : avec 3 à 4 Échos par Descente il peut prendre le dessus sur tout le reste (niveau 10 = base ×8 par Profondeur). À surveiller au-delà de la Profondeur 7, zone jamais mesurée ; un plafond à 10 niveaux est la parade simple. La redistribution libre retire tout engagement durable : c'est voulu (le choix se rejoue à chaque univers), mais si une répartition domine, il ne reste aucune décision. Racines retire le début de partie de chaque univers : vérifier que les moments de journal d'univers (éveil, premier Réentraînement) se déclenchent toujours.

#### 8. 8. Des automates à consigne, et un cycle qui repart seul

Effort : moyen · Impact sur la compréhension : 4/5 · Impact sur l'ennui : 4/5

**Problème résolu.** Ennui 5 (les automates ne peuvent pas enchaîner les cycles, rien pour les couches hautes), ennui 9 (promesse du jeu qui tourne seul), compréhension 5 (écran vide et production 0 après Réentraînement), compréhension 4 et 9 (rien n'indique quand réinitialiser, automates rangés ailleurs).

**Description.** Décision nouvelle : au lieu de faire le geste, je règle la consigne de l'automate (réentraîner tôt ou tard, changer de paradigme souvent ou rarement) et je compare le résultat grâce à un taux affiché. Pas de réponse unique : une consigne courte va plus vite en temps réel mais multiplie les ères, ce qui coûte sous la loi « L'oubli est profond », casse le Serment Pas à pas et éloigne du double de Paradigmes ; une consigne longue fait l'inverse. Le correctif du démarrage de cycle est un prérequis des pistes 2 et 7, et un défaut indépendant de la refonte selon la critique.

**Règles concrètes.** PRÉREQUIS : « Chaque cycle démarre avec 1 Portable offert », et le premier matériel est toujours visible. Supprime le blocage vérifié (production 0 après 1 h d'automates sans clic ; absence de 8 h avec Veille arrêtée après un seul Réentraînement). Les tests qui posent calcul = 15 pour contourner le cas (retention.test.ts, echos.test.ts) sont à récrire sur le cas réel. RÉENTRAÎNEUSE, trois crans au choix : « Réentraîner quand le cycle rapporte 25 % / 100 % / 400 % des Intuitions de l'ère » ; cran par défaut 100 % (la règle actuelle : gain ≥ Intuitions de l'ère). Sans effet sous Récurrence, inutile sous Diffusion. PASSEUSE (Réminiscence, piste 7), trois crans : « Changer de paradigme quand le gain vaut 10 % / 25 % / 50 % de tes Paradigmes » ; défaut 50 % (la règle du joueur simulé) ; elle garde l'architecture en cours, donc elle rompt le Serment Trois voies. TAUX AFFICHÉ dans le panneau Réentraînement : « Ce cycle : X Intuitions par minute. Cycle précédent : Y. » et dans le panneau Paradigme : « Cette ère : X Paradigmes par heure. Ère précédente : Y. » L'automate Mémoire réflexe (rachat de l'arbre) est retiré, l'arbre n'étant plus racheté. Les automates s'affichent dans l'onglet Prestige, chacun sous la couche qu'il pilote, avec sa consigne. La pastille de l'onglet ne s'allume plus qu'en cas de décision en attente : ligne d'arbre à choisir, architecture à choisir, Descente possible.

**Fichiers touchés.** src/noyau/automates.ts ; src/noyau/materiel.ts ; src/noyau/prestige.ts ; src/noyau/horsligne.ts ; src/interface/onglets.ts ; src/interface/prestige.ts ; src/noyau/retention.test.ts ; src/noyau/echos.test.ts ; index.html

**Risques.** Le précédent de l'Énergie pèse ici : retirée en 1.7.0 parce qu'« elle s'automatisait presque aussitôt, et le choix disparaissait avec elle ». Une consigne à trois crans peut finir réglée une fois pour toutes ; c'est acceptable seulement parce que les lois, les Serments et le double de Paradigmes en changent la bonne valeur d'un univers à l'autre. Avec Veille, l'absence est rejouée en 120 tranches au plus : sous Diffusion (un Réentraînement toutes les 5 min), 8 h d'absence demanderaient 96 Réentraînements, ce qui tient dans la limite, mais 24 h non (288) : relever le nombre de tranches ou accepter l'approximation.

#### 9. 9. Des objectifs à moyen terme : « Prochain » monte d'un étage, records et succès de construction

Effort : petit · Impact sur la compréhension : 3/5 · Impact sur l'ennui : 3/5

**Problème résolu.** Ennui 10 (succès et récit épuisés tôt, 20 succès sur 30 à la première Descente), ennui 8 (tunnels sans but), compréhension 10 (« Prochain » ne vise jamais une couche haute), compréhension 4.

**Description.** Décision nouvelle : quel but je me donne pour cet univers (un record à battre, un succès qui demande de jouer autrement, le quatrième Écho), ce qui oriente ensuite la porte, le Serment et le bagage. Pas de réponse unique : les buts se contredisent (le plus vite, le moins d'ères, le plus de Paradigmes). Aucun panneau nouveau : tout tient dans la ligne « Prochain » et l'onglet Bilan existants.

**Règles concrètes.** LIGNE « PROCHAIN » : quand le cycle n'a plus de nouveauté à viser, elle affiche le plus proche des buts d'étage supérieur au lieu du prochain exemplaire : « Ligne Matière à 4 Intuitions », « Théorème n° 7 à 3 645 Intuitions », « Paradigme suivant à 160 Intuitions », « Descente à 110 Paradigmes (tu en as 84) », « Quatrième Écho à 220 Paradigmes ». TROIS RECORDS par joueur, dans le Bilan, rappelés dans le panneau Descente : « Univers le plus court : 58 min », « Le moins d'ères : 5 », « Le plus de Paradigmes en descendant : 231 ». Après chaque Descente, un bilan de trois lignes compare l'univers quitté aux records. DOUZE SUCCÈS DE CONSTRUCTION (+2 % chacun, comme les 30 existants) : finir un univers en n'ayant adopté que Récurrence ; que Diffusion ; que Attention ; descendre avec 4 Échos d'un coup ; descendre avec le double de Paradigmes ; choisir 5 portes rudes ; tenir un premier Serment ; tenir les six Serments ; finir un univers en 5 Changements de paradigme au plus ; finir un univers en moins d'une heure ; acheter les quatre Principes dans un même univers ; descendre sans avoir acheté un seul Principe. Le succès existant « Compléter l'arbre » devient « Ouvrir les trois lignes de l'arbre » ; « 25 niveaux de Théorèmes » devient « 25 Théorèmes dans une ère » (atteint vers 1,4 × 10^12 Intuitions de l'ère, soit la 5e ère de la simulation).

**Fichiers touchés.** src/noyau/objectif.ts ; src/contenu/succes.ts ; src/noyau/succes.ts ; src/noyau/etat.ts ; src/interface/retention.ts ; src/interface/descente.ts ; src/noyau/objectif.test.ts

**Risques.** Douze succès à +2 % ajoutent environ ×1,27 de production permanente : à compter dans l'équilibrage. Le record « univers le plus court » compte les absences dans le temps de jeu actuel (tempsDeJeu inclut les absences) : il favorise le joueur actif ; les deux autres records sont là pour le joueur patient. La ligne « Prochain » écarte déjà l'Intuition au-delà de 1e40 pour une raison de précision : les nouveaux candidats se comptent en Intuitions et en Paradigmes, pas en Calcul, donc ne sont pas touchés, mais c'est à tester.

#### 10. 10. Migration v13, recâblage du journal et ordre de livraison en cinq versions

Effort : gros · Impact sur la compréhension : 3/5 · Impact sur l'ennui : 2/5

**Problème résolu.** Contraintes de sauvegarde et de récit ; compréhension 2 (textes « effacé / gardé » faux, à récrire puisque les règles changent) ; faisabilité par une personne ; règle « jamais plus d'un nouveau panneau à la fois ».

**Description.** Ce qui rend la refonte livrable. La décision ici est celle du créateur : dans quel ordre livrer pour que chaque version soit jouable et mesurable seule. La migration suit le précédent du retrait de l'Énergie (v11 vers v12) : une fonction qui retire ou convertit des champs, la lecture tolérante faisant le reste.

**Règles concrètes.** MIGRATION v12 vers v13 : retirer intuitions ; convertir arbre en lignes ouvertes (tronc si memoire-des-gestes ; Mains = doigte si possédé, sinon reve-eveille ; Matière = architecture-profonde si possédé ; Monde = bagages si possédé ; les trois lignes sont ouvertes si l'ancien arbre était complet ou si changements ≥ 1) ; retirer theoremes (recalculés depuis intuitionsTotales) ; garder echos tel quel (égal à la Profondeur dans toute sauvegarde honnête, donc aucune perte de production) ; enregistrer les lois de l'univers en cours calculées avec l'ancienne fonction et l'ancienne déviation, pour qu'un univers commencé ne change pas de loi ; vider deviations, ce qui rend les Échos payés en déviations ; ajouter principes = [], serments = [], records vides ; l'automate « arbre » est ignoré à la lecture (déjà toléré). Garde-fous à changer : Échos ≤ 6 × Profondeur. JOURNAL, les 18 déclencheurs de prestige : 15 restent câblés sans y toucher (reentrainements ×3, noeud memoire-des-gestes qui devient le tronc, changements ×3, architecture ×3 grâce aux identifiants gardés, paradigmes 50 et 100, profondeur ×3) ; 3 sont recâblés : noeud architecture-profonde devient « les trois lignes de l'arbre ouvertes » (sinon un joueur ayant choisi Envergure ne lirait jamais l'entrée), theoremes 1 et 10 lisent le nombre de Théorèmes automatiques de l'ère (1 à 5 Intuitions, 10 à 98 415 Intuitions, soit la 3e ère de la simulation). Annexes : premiere-reminiscence inchangée ; premiere-deviation à récrire en « première porte rude » ; 7 entrées à écrire pour les Serments. Les 4 moments d'univers liés au prestige restent valables. Textes « effacé / gardé » des trois panneaux à récrire à partir du tableau des couches de ce document. ORDRE DE LIVRAISON : 2.0 correctif du démarrage de cycle + arbre à trois lignes + Théorèmes automatiques + migration (aucun panneau nouveau) ; 2.1 architectures et consignes d'automates ; 2.2 Descente variable, Écho monnaie, deux portes, Réminiscences redistribuées ; 2.3 Principes ; 2.4 Serments, records, succès de construction. ORDRE D'APPARITION POUR UN NOUVEAU JOUEUR, une nouveauté à la fois : tronc, ligne Mains, ligne Matière, ligne Monde, architectures (1er Changement), Principes (2e Changement), deux portes douces (50 Paradigmes), Échos et Réminiscences (Profondeur 1), porte rude (départ de la Profondeur 1), Serments (départ de la Profondeur 2), deuxième loi et Double serment (Profondeur 5). GARDE-FOUS à ajouter dans equilibrage.test.ts : première Descente entre 2 h 15 et 2 h 45 ; univers des Profondeurs 1 à 4 entre 50 et 90 min au profil actif ; profil passif au plus 2 fois plus lent que l'actif ; écart d'au moins 15 % entre architectures par profil.

**Fichiers touchés.** src/sauvegarde/sauvegarde.ts ; src/sauvegarde/sauvegarde.test.ts ; src/noyau/journal.ts ; src/contenu/journal.ts ; src/noyau/etat.ts ; src/noyau/simulation.ts ; outils/partie.ts ; outils/lire-sauvegarde.ts ; src/noyau/equilibrage.test.ts ; PLAN.md ; CHANGELOG.md

**Risques.** C'est le poste le plus lourd : l'inventaire des tests qui casseront n'a pas été fait (zone non couverte de la critique) et le simulateur doit apprendre trois architectures, trois profils et les consignes avant tout réglage. PLAN.md:233 interdit encore de toucher aux trois prestiges et à l'arbre : le créateur doit lever cette règle par écrit. Une sauvegarde chargée en pleine ère perd ses niveaux de Théorèmes achetés au profit du calcul automatique : la production peut bouger d'un facteur de quelques unités au chargement, à annoncer dans le message de mise à jour. Aucun vrai joueur n'a encore testé le jeu : mener le test prévu (TEST-JOUEURS.md) sur la 2.0 avant d'empiler les versions suivantes.

## B.4 Angle « rythme et long terme »

**Vision.** Les trois resets restent (Réentraînement, Changement de paradigme, Descente), mais ils obéissent à une seule règle de rythme : ce que le joueur a fait une fois à la main, la couche suivante le fait ensuite pour lui, allumée d'office, onglet fermé compris. Rien ne se rachète deux fois : l'arbre est acquis pour tout l'univers, les Théorèmes se rachètent seuls, la production ne retombe jamais à zéro après un reset. L'unité de jeu devient la visite : 2 à 5 minutes pour prendre une décision (changer de paradigme, choisir une porte, descendre, dépenser des Échos), puis le jeu avance seul, et attendre rapporte (un Écho de plus à chaque doublement des Paradigmes au-delà du seuil). Le long terme est une liste visible de paliers de Profondeur : une nouveauté à chaque Descente jusqu'à la Profondeur 6, puis un Atlas d'objectifs par loi, une Sonde qui descend seule et des paliers lointains calés sur les arrivées déjà écrites (10, 15, 20... 100). J'ai prototypé ces règles hors projet, en les émulant par-dessus le code actuel sans rien y écrire : première Descente à 2 h 00 au lieu de 2 h 40, avec 4 323 clics au lieu de 23 262 et 14 resets manuels au lieu de 49, puis des univers prêts en 35, 13, 10, 9 et 6 minutes au lieu de 1 h 33 à 1 h 50. Ces chiffres viennent d'une seule graine et de règles émulées : ils fixent la cible, ils devront être re-mesurés une fois le code écrit.

### Modèle cible

**Couches.**

- 1. RÉENTRAÎNEMENT (période : cycle). Condition : gagner au moins 1 Intuition, formule inchangée ⌊√(Calcul cumulé du cycle / 1 000 000) × bonus⌋. Efface : Calcul, matériel, améliorations, et rien d'autre (le texte actuel du panneau devient vrai). Garde : Données, Recherches, Intuitions, arbre, Théorèmes, et tout ce qui est au-dessus. Gagne : les Intuitions du cycle. Nouveau : chaque cycle démarre avec au moins 15 Calcul comptés dans le cumul, donc le Portable est visible et payable tout de suite. Automatisé par : Intendante au 1er Réentraînement, Acheteuse au 2e, Réentraîneuse au 1er Changement de paradigme (règle fixe : réentraîner quand le cycle rapporte au moins autant d'Intuitions que tout le reste de l'ère, et au moins 1).
- 2. CHANGEMENT DE PARADIGME (période : ère). Condition inchangée : 40 Intuitions gagnées dans l'ère, puis +1 Paradigme à chaque doublement. Efface : le cycle, les Données, les Recherches, les Intuitions non dépensées, les Théorèmes. Garde : l'arbre (les 6 nœuds ne se paient qu'une fois par univers), les Paradigmes, l'architecture, la Confiance, les réponses aux dilemmes. Gagne : les Paradigmes et le choix d'architecture. Les Théorèmes ont un bouton « Acheter le maximum » et l'Intendante les rachète seule dès le 1er Changement. Automatisé par : Aiguilleuse à la Profondeur 1 (règle fixe : changer quand le gain atteint 25 % des Paradigmes détenus, au moins 1, en gardant l'architecture choisie).
- 3. DESCENTE (période : univers ; compteur : Profondeur). Condition : Paradigmes ≥ seuil, soit 200 dans l'univers de départ puis ⌈100 × 1,2^Profondeur⌉ comme aujourd'hui (120, 144, 173, 208, 249...). Efface : tout l'univers. Garde : Échos, Réminiscences, paliers, automates et leurs réglages, réponses aux dilemmes (rejouées seules), succès, journal, Atlas. Gagne : +1 Profondeur et des Échos = 1 au seuil, +1 à chaque doublement des Paradigmes au-delà (2 Échos à 2 fois le seuil, 3 à 4 fois), plus le poids des lois de l'univers quitté. À partir de la Profondeur 1, on arrive déjà en ligne avec l'arbre complet. Automatisé par : Sonde à la Profondeur 6 (consigne réglable : descendre dès N Échos à gagner).
- PALIERS DE PROFONDEUR (liste affichée dans le panneau Descente, les trois prochains visibles). P1 : Aiguilleuse, départ équipé (en ligne, arbre complet, dilemmes mémorisés), première loi. P2 : Réminiscences (boutique d'Échos : Écho long, Élan, Longue veille). P3 : les trois portes (choisir son prochain univers). P4 : double architecture (deux architectures actives). P5 : deuxième loi, « Rester », Atlas des lois. P6 : Sonde. P8 : portes à trois lois. P10, 15, 20, 25, 30, 40, 50, 75, 100 : arrivée écrite existante et +1 Écho par Descente, cumulatif.
- HORS-LIGNE (pas un reset, mais la quatrième règle du modèle). Toute absence rejoue les automates débloqués, sans Réminiscence à acheter : jusqu'à 600 tranches d'au moins 30 s, avec jusqu'à 4 passes d'automates par tranche. Plafond : 8 h, 24 h avec le nœud Rêve éveillé (désormais gardé tout l'univers et offert dès la Profondeur 1), 48 h puis 96 h avec la Réminiscence Longue veille.

**Monnaies.**

- Calcul : inchangé. Seul changement : le plancher de 15 Calcul en début de cycle.
- Intuitions : inchangées. Elles paient l'arbre une fois par univers, puis les Théorèmes de l'ère.
- Paradigmes : inchangés dans leur gain. Ils servent de multiplicateur, de jauge de Descente, et maintenant de mesure du gain d'Échos (chaque doublement au-delà du seuil vaut un Écho de plus).
- Échos : gain variable (1 + doublements + poids des lois + paliers lointains). Ils multiplient toujours la production par 3 chacun, et se dépensent en Réminiscences. Choisir une porte ne coûte rien : la déviation payante disparaît.
- Données et Confiance : inchangées, sauf que les Données et les Recherches survivent au Réentraînement.

**Mots que le joueur doit apprendre.**

- Gardés tels quels : cycle, ère, univers, Profondeur, Réentraîner, Changer de paradigme, Descendre, Intuition, arbre, Théorème, Paradigme, architecture, Écho, loi, Réminiscence, automate
- Nouveaux, un par palier : palier (P1), Aiguilleuse (P1), Élan et Longue veille (P2), porte (P3), Atlas (P5), Sonde (P6)
- Supprimés : déviation, Héritage, Veille, Mémoire réflexe
- Bilan : 7 mots nouveaux étalés sur 6 Descentes, 4 mots retirés

**Ce qui disparaît.**

- Les micro-cycles de rachat de l'arbre : 28 des 43 Réentraînements avant la première Descente dans la simulation actuelle
- Le clic par niveau de Théorème (296 niveaux à la main dans le premier univers, 3 727 en 14 h)
- Le clic de relance après chaque reset et les cycles à production nulle
- L'automate Mémoire réflexe (l'arbre est gardé) et le rangement des automates dans l'onglet Améliorations
- Les Réminiscences Héritage et Veille, devenues des acquis gratuits, remboursées par la migration
- La déviation à 1 Écho, remplacée par un choix gratuit entre trois portes ; les Échos dépensés sont rendus
- Le forfait de 1 Écho par Descente et le garde-fou de sauvegarde « Échos ≤ Profondeur »
- La constante de 8 minutes du joueur simulé, remplacée par des profils de visites
- La chute du plafond hors-ligne de 24 h à 8 h à chaque Changement de paradigme

### Parcours du joueur

Les horaires entre parenthèses sont mesurés sur mon prototype hors projet (règles émulées, une seule graine, joueur régulier : présent en continu jusqu'à l'Acheteuse, puis 3 minutes toutes les 15 minutes). Le reste est la cible.

0 à 1 h. Le premier cycle est inchangé : Portable, améliorations, Baie, Cluster, Centre de données, avec deux améliorations et deux lignes de journal ajoutées pour qu'aucun silence ne dépasse 6 minutes. Premier Réentraînement à 0 h 36 (0 h 36 min 22 s) : l'arbre s'ouvre et l'Intendante arrive, allumée. Le cycle repart tout seul, sans clic de relance. Deuxième Réentraînement et mise en ligne vers 0 h 50 (0 h 50 min 01 s et 0 h 50 min 40 s) : l'Acheteuse arrive. À partir de là, le joueur choisit ses nœuds, lance des Recherches (qui ne sont plus perdues au Réentraînement), répond au premier dilemme à 1 h 00, et peut s'absenter sans que tout s'arrête.

1 à 3 h. Arbre complet à 1 h 15 (1 h 15 min 01 s), acheté pour tout l'univers : Théorèmes avec « Acheter le maximum ». Premier Changement de paradigme à 1 h 18 (1 h 17 min 45 s) : choix d'architecture, et la Réentraîneuse prend les Réentraînements en charge. Ensuite une visite égale un Changement de paradigme : deuxième et troisième architectures vers 1 h 30 et 1 h 45, panneau Descente à 100 Paradigmes avec la liste des paliers. Première Descente à 2 h 00 (2 h 00 min 00 s, 283 Paradigmes pour un seuil de 200, 14 resets manuels et 4 323 clics depuis le début, contre 49 resets et 23 262 clics aujourd'hui). Profondeur 1 : on arrive en ligne avec l'arbre, l'Aiguilleuse change de paradigme seule, une loi s'applique. Le joueur regarde les Paradigmes monter et revient descendre : univers prêt après 35 minutes (35 min 14 s), Descente à 2 h 45 avec 2 Échos parce qu'il a laissé doubler. Profondeur 2 : la boutique de Réminiscences s'ouvre.

3 à 10 h. Une Descente et un palier par visite : P3 à 3 h 00 (trois portes), P4 à 3 h 15 (double architecture), P5 à 3 h 30 (deuxième loi, Rester, Atlas), P6 à 3 h 45 (Sonde). Les univers sont prêts en 13, 10, 9 puis 6 minutes. La Sonde enchaîne alors seule : P7 à 3 h 52, P8 à 4 h 02, P9 à 4 h 15, P10 à 4 h 22, avec des univers de 7 à 13 minutes. Le joueur ne fait plus de gestes de reset : il règle la consigne de la Sonde, choisit quelles lois viser pour l'Atlas, dépense ses Échos en Élan, Écho long et Longue veille. Au-delà de P10 rien n'est mesuré ; l'attendu est un ralentissement progressif (seuil 1 541 à P15, 3 834 à P20), avec une arrivée écrite à P15 et P20.

Au-delà. Le jeu se joue en visites espacées : le bilan d'absence dit ce que la Sonde a fait et quelle décision attend. Objectifs : les 24 marques de l'Atlas, les paliers lointains (P25, 30, 40, 50, 75, 100, chacun avec son arrivée écrite et +1 Écho par Descente), dix succès nouveaux, « Rester » quand on le souhaite.

Le joueur passif. Avec 3 minutes par heure : premier Réentraînement à 1 h 00, premier Changement à 2 h 00, première Descente à 4 h 00, Profondeur 2 à 5 h 00 avec 2 Échos (mesuré). Avec un passage toutes les 4 heures : première Descente à 8 h 02 (mesuré). Il met donc deux à quatre fois plus de temps d'horloge, mais le même nombre de visites, et ses longues absences lui rapportent des Échos en plus.

Comment vérifier. D'abord avec le simulateur existant, tel quel, pour la référence : npm run simuler donne 2 h 40 min 04 s, 43 Réentraînements, 6 Changements. Puis, piste 9 faite, avec les quatre profils (acharné, régulier, passif, absent) et les neuf garde-fous chiffrés de equilibrage.test.ts. Le prototype qui a produit les mesures ci-dessus est (dossier temporaire de session)/refonte-rythme/proto.mjs ; il ne modifie pas le projet, et il n'émule ni les portes, ni Élan, ni la double architecture, ni l'Atlas, ni le découpage hors-ligne en tranches.

### Pistes du concepteur

#### 1. 1. Le plancher de cycle : la production ne retombe plus jamais à zéro

Effort : petit · Impact sur la compréhension : 3/5 · Impact sur l'ennui : 4/5

**Problème résolu.** Incompréhension 5 ; ennui 5 et 9

**Description.** Corriger le blocage qui suit chaque reset et qui casse toute la chaîne d'automates. C'est un défaut indépendant de la refonte, à livrer en premier : sans lui, aucune des pistes suivantes ne peut tourner seule. Le prototype a montré que la cause connue (matériel invisible quand le cumul vaut 0) n'est pas la seule : l'Acheteuse se bloque aussi en « économisant » pour un achat qu'elle ne pourra jamais payer faute de production.

**Règles concrètes.** Règle A : après un Réentraînement, un Changement de paradigme ou une Descente, calcul = max(15, Calcul de départ du nœud Bagages) et calculTotal = calcul. 15 est le prix du Portable ; ce cumul vaut 0,004 Intuition, donc aucun effet sur le gain. Règle B : quand la production est nulle, l'Acheteuse achète le meilleur matériel abordable au lieu d'économiser pour le plus rentable (meilleurMateriel(etat, true)). Texte du panneau Matériel en début de cycle : « Noor a laissé de quoi rallumer un Portable. » Mesure au prototype : sans la règle B, les univers soumis à la loi « La place manque » restent bloqués jusqu'à un clic, 1 h 15 à la Profondeur 5 et 1 h 11 à la Profondeur 9 ; avec A et B, 0 seconde à production nulle sur 10 univers et la Profondeur 5 est prête en 6 min 01 s. Tests à réécrire : ceux qui posent calcul = 15 à la main (retention.test.ts lignes 305 à 319, echos.test.ts lignes 174 à 215) doivent partir d'un vrai reset. Nouveau test : 3 600 s d'automates sans aucun clic après un Réentraînement donnent une production strictement positive.

**Fichiers touchés.** src/noyau/prestige.ts ; src/noyau/paradigme.ts ; src/noyau/descente.ts ; src/noyau/automates.ts ; src/noyau/retention.test.ts ; src/noyau/echos.test.ts

**Risques.** Faible. Un cumul de départ non nul peut faire apparaître une entrée de journal « calcul-total » une seconde plus tôt. Vérifier la loi « Les mains sont liées », où le clic ne rapporte rien dès qu'un matériel produit.

#### 2. 2. Ce qui persiste : une ligne par couche, plus aucun rachat à la main

Effort : moyen · Impact sur la compréhension : 4/5 · Impact sur l'ennui : 5/5

**Problème résolu.** Ennui 2 et 3 ; incompréhension 2 et 3

**Description.** Redéfinir ce que chaque reset efface pour que le joueur ne refasse jamais deux fois le même achat. L'arbre devient ce que son commentaire de code prétend déjà (« un nœud acheté l'est pour toujours », vrai désormais à l'échelle de l'univers). Les Théorèmes restent liés à l'ère, mais ne demandent plus aucun clic. Le texte du Réentraînement devient exact sans être réécrit.

**Règles concrètes.** Tableau à afficher tel quel dans les trois panneaux. Réentraîner efface Calcul, matériel, améliorations. Changer de paradigme efface en plus Données, Recherches, Intuitions non dépensées, Théorèmes. Descendre efface en plus arbre, Paradigmes, architecture, Confiance. Jamais effacé : Échos, Réminiscences, paliers, automates, succès, journal, Atlas. Détail : (a) dans changerDeParadigme, supprimer la ligne qui vide etat.arbre ; (b) dans reentrainer, ne plus vider donnees ni recherches ; (c) Théorèmes : bouton « Acheter le maximum » (boucle jusqu'à 400 achats), et l'Intendante le fait seule dès le 1er Changement de paradigme ; (d) à partir de la Profondeur 1, la Descente donne l'arbre complet et la mise en ligne ; (e) les réponses aux dilemmes sont mémorisées et rejouées seules aux mêmes seuils de Confiance, avec un bouton « Changer de réponse » dans l'onglet En ligne. Mesure au prototype, premier univers, joueur régulier : 14 resets manuels (Réentraînements et Changements confondus) contre 43 Réentraînements et 6 Changements aujourd'hui ; 4 323 clics contre 23 262 ; 0 clic de Théorème contre 296. Variante écartée par la mesure : garder aussi les Théorèmes au Changement de paradigme donne une première Descente à 1 h 31 avec des ères de moins d'une minute dès la troisième, soit le retour de l'emballement de la version 0.4.0.

**Fichiers touchés.** src/noyau/paradigme.ts ; src/noyau/prestige.ts ; src/noyau/descente.ts ; src/noyau/theoremes.ts ; src/noyau/dilemmes.ts ; src/interface/prestige.ts ; src/interface/paradigme.ts ; src/interface/descente.ts ; src/contenu/intuitions.ts

**Risques.** Les Données cumulées sur toute une ère et la Recherche Distillation (×1,5 Intuitions) gardée accélèrent chaque ère : c'est pris en compte dans les mesures du prototype, mais le seuil de la première Descente doit monter à 200 (piste 4) pour compenser. Garder l'arbre retire son rôle à la Mémoire réflexe : son nom peut être réutilisé pour le palier P1.

#### 3. 3. La chaîne d'automates : chaque couche automatise la précédente, allumée d'office

Effort : moyen · Impact sur la compréhension : 4/5 · Impact sur l'ennui : 5/5

**Problème résolu.** Incompréhension 9 ; ennui 2, 5 et 9

**Description.** Remplacer les quatre conditions de déblocage sans lien par une seule logique lisible, avancer tous les automates, en ajouter deux pour les couches hautes, et les ranger là où ils agissent. Le joueur ne règle rien : les règles sont fixes et bonnes, sauf la Sonde qui porte une vraie préférence.

**Règles concrètes.** Intendante : 1er Réentraînement (au lieu du 5e). Acheteuse : 2e Réentraînement (au lieu du 1er Changement). Réentraîneuse : 1er Changement de paradigme (au lieu du 3e), règle inchangée (gain ≥ Intuitions de l'ère, au moins 1). Aiguilleuse (nouvelle) : Profondeur 1, change de paradigme quand le gain atteint 25 % des Paradigmes détenus, au moins 1, sans changer d'architecture. Sonde (nouvelle) : Profondeur 6, descend dès que la Descente rapporte N Échos (N au choix parmi 1, 2, 3, 5 ; 1 par défaut) et prend la porte selon une consigne (« la plus payante », « la plus légère », « la première »). Mémoire réflexe : supprimée. Un automate débloqué est allumé (tester etat.automates[id] !== false au lieu de === true). Chaque automate est une ligne avec interrupteur sous le panneau de la couche qu'il pilote dans l'onglet Prestige ; l'Intendante et l'Acheteuse restent dans leurs onglets d'achat. Texte d'annonce au déblocage, une ligne dans le journal : « L'Aiguilleuse change de paradigme à ta place. Tu peux l'éteindre ici. » La pastille de l'onglet Prestige ne s'allume plus que pour une décision qu'aucun automate ne prend. Mesures au prototype : premières fois à 0 h 36 min 23 s (Intendante), 0 h 50 min 40 s (Acheteuse), 1 h 17 min 46 s (Réentraîneuse), 2 h 00 (Aiguilleuse). Le ratio de l'Aiguilleuse pèse peu : univers de Profondeur 1 prêt en 35 à 43 minutes avec 0,5, 0,1 et 0,25, donc pas de réglage à exposer.

**Fichiers touchés.** src/noyau/automates.ts ; src/noyau/automates.test.ts ; src/interface/prestige.ts ; src/interface/paradigme.ts ; src/interface/descente.ts ; src/interface/onglets.ts ; index.html ; outils/lire-sauvegarde.ts

**Risques.** Donner l'Acheteuse au 2e Réentraînement vide les cycles 3 à 6 de leurs gestes : il reste l'arbre, la mise en ligne, la Recherche et les dilemmes, ce qui correspond à la cible « 2 à 5 minutes actives » mais doit être confirmé par le test avec de vrais joueurs. Un automate allumé d'office peut surprendre : l'annonce au journal et l'interrupteur visible sont obligatoires.

#### 4. 4. La Descente paie au mérite : seuil relevé au départ, Échos variables

Effort : petit · Impact sur la compréhension : 2/5 · Impact sur l'ennui : 4/5

**Problème résolu.** Ennui 3, 7 et 9

**Description.** Une fois la chaîne d'automates en place, les univers raccourcissent d'eux-mêmes, et fortement : le constat « un univers ne raccourcit pas » venait de la friction et de la constante de 8 minutes du joueur simulé, pas des formules. Il faut donc rallonger un peu le premier univers, et surtout faire de l'attente un choix payant pour que le joueur absent ne soit pas le perdant.

**Règles concrètes.** Seuil de Descente : 200 Paradigmes dans l'univers de départ (au lieu de 100), puis ⌈100 × 1,2^Profondeur⌉ inchangé. Échos gagnés = 1 + ⌊log2(Paradigmes / seuil)⌋ + poids des lois de l'univers quitté (piste 6) + 1 par palier lointain atteint (piste 7). Exemple : seuil 120, 425 Paradigmes au retour d'une heure d'absence, donc 2 Échos au lieu de 1. Le bouton affiche « Descendre (+2 Échos) » et dessous « 3e Écho à 480 Paradigmes ». Le jeu note l'instant où le seuil est atteint (« prêt après 13 min 26 s ») : c'est lui qui sert aux records de l'Atlas, pas l'instant du clic. Mesures au prototype, joueur régulier : première Descente à 2 h 00 min 00 s (283 Paradigmes, 8 ères) ; avec un seuil resté à 100 elle tombait à 1 h 46, soit 29 minutes seulement de deuxième couche. Univers suivants prêts après 35 min 14 s (P1), 13 min 26 s (P2), 9 min 43 s (P3), 8 min 58 s (P4), 6 min 01 s (P5), 7 min 25 s, 9 min 23 s, 13 min 13 s, 7 min 22 s (P6 à P9) ; Profondeur 10 à 4 h 22. Un joueur qui clique en permanence atteint la première Descente à 1 h 47 que le seuil soit 100 ou 200 : le seuil règle surtout le nombre de visites d'un joueur normal. Garde-fou de sauvegarde à remplacer : « echos > profondeur » devient « echos > 80 × (profondeur + 1) ».

**Fichiers touchés.** src/noyau/descente.ts ; src/noyau/descente.test.ts ; src/noyau/etat.ts ; src/interface/descente.ts ; src/sauvegarde/sauvegarde.ts

**Risques.** Le milieu de partie est maintenant rapide : Profondeur 5 vers 3 h 30 au lieu de 9 h 25. C'est voulu (plus dense), mais les 17 scènes écrites sont lues en 1 h 30. Si c'est trop court, balayer CROISSANCE entre 1,2 et 1,4 au simulateur avec pour cible des univers de 12 à 25 minutes entre P2 et P10. Rien n'est mesuré au-delà de la Profondeur 10 : le mur attendu se situe vers P15 à P20 (seuils 1 541 et 3 834).

#### 5. 5. Le calendrier des paliers : une nouveauté par Descente, visible à l'avance

Effort : moyen · Impact sur la compréhension : 4/5 · Impact sur l'ennui : 5/5

**Problème résolu.** Ennui 4, 8 et 10 ; incompréhension 3

**Description.** Remplacer « tout arrive à la première Descente puis plus rien pendant 6 h 45 » par une liste de paliers de Profondeur, affichée dans le panneau Descente dès son apparition. Elle étale aussi les mots nouveaux : un par Descente au lieu de cinq d'un coup. Les trous du tout début sont traités par la même logique de calendrier.

**Règles concrètes.** Avant la première Descente (cible, mesures du prototype entre parenthèses) : 1er Réentraînement et Intendante à 0 h 36 (0 h 36 min 22 s) ; mise en ligne et Acheteuse à 0 h 50 (0 h 50 min 01 s et 0 h 50 min 40 s) ; premier dilemme à 1 h 00 ; arbre complet et Théorèmes à 1 h 15 (1 h 15 min 01 s) ; 1er Changement et Réentraîneuse à 1 h 18 (1 h 17 min 45 s) ; deuxième et troisième architectures vers 1 h 30 et 1 h 45 ; panneau Descente à 100 Paradigmes ; Descente à 2 h 00. Paliers : P1 Aiguilleuse, départ équipé, première loi. P2 Réminiscences. P3 les trois portes. P4 double architecture (une seconde architecture active, champ architectureSecondaire, trois paires possibles). P5 deuxième loi, « Rester », Atlas. P6 Sonde. P8 portes à trois lois. P10 à P100 paliers lointains. Affichage : « Ce qui t'attend en dessous » avec les trois prochains paliers nommés et les suivants en « ... ». Mesuré : un joueur qui passe toutes les 15 minutes franchit un palier par visite de P2 à P6 (2 h 45, 3 h 00, 3 h 15, 3 h 30, 3 h 45). Début sans trous : la simulation actuelle relève aucun achat abordable de 4 min 40 s à 10 min 44 s et aucun texte de 14 min 47 s à 21 min 27 s ; règle : aucun silence de plus de 6 minutes (ni achat nouveau, ni texte) dans le premier cycle, à tenir en ajoutant deux améliorations bon marché et deux lignes de journal aux seuils que le simulateur indiquera.

**Fichiers touchés.** src/noyau/descente.ts ; src/noyau/paradigme.ts ; src/noyau/univers.ts ; src/interface/descente.ts ; src/interface/paradigme.ts ; src/contenu/ameliorations.ts ; src/contenu/journal.ts

**Risques.** La double architecture est le seul palier qui touche l'équilibrage : à mesurer avant de la garder, sinon la remplacer par un quatrième Théorème. Sept paliers demandent sept courtes annonces à écrire. La règle « jamais plus d'un nouveau panneau à la fois » est tenue : aucun palier n'ouvre plus d'une zone, et l'Atlas va dans l'onglet Bilan.

#### 6. 6. Les trois portes et la boutique d'Échos refaite

Effort : moyen · Impact sur la compréhension : 3/5 · Impact sur l'ennui : 4/5

**Problème résolu.** Ennui 6, 7 et 10 ; incompréhension 6

**Description.** Donner aux Échos de quoi choisir et de quoi acheter sur la durée. La déviation (payer un Écho pour un tirage au hasard, rarement rentable) devient un choix gratuit entre trois univers dont la dureté est payée. La boutique, épuisée en trois Descentes aujourd'hui, reçoit deux Réminiscences à niveaux qui raccourcissent les univers et allongent les absences.

**Règles concrètes.** Portes, à partir du palier P3 : le panneau Descente montre trois univers. La porte k est le tirage loisDe(graine, Profondeur + 1, k) déjà existant ; on retient les trois premiers indices dont la première loi n'est ni une loi de l'univers en cours ni celle d'une autre porte. L'algorithme de tirage ne change pas, donc les univers déjà traversés et leurs entrées de journal restent identiques, et le champ deviations sert tel quel à noter la porte prise. Plus jamais la même loi deux univers de suite. Poids des lois, payé en Échos en quittant l'univers : 0 pour « Les gestes pèsent » et « Le nombre fait la force », 1 pour « Les mains sont liées », « Les débuts sont vifs », « La place manque », 2 pour « Les données s'érodent » (valeurs de départ tirées des durées du CHANGELOG 1.8.0, de 59 min à 1 h 50). Règle de recalage au simulateur : 0 si la durée de l'univers sous cette loi est au plus la médiane, 1 jusqu'à 1,3 fois, 2 au-delà. Texte d'une porte : « Les données s'érodent. +2 Échos à la sortie. » Réminiscences : Écho long inchangé (coût 1, 2, 3...). Élan : chaque univers commence avec 10 % du seuil en Paradigmes par niveau, 5 niveaux, coûts 2, 3, 4, 5, 6, soit 20 Échos pour partir à 50 %. Longue veille : plafond hors-ligne 48 h (2 Échos) puis 96 h (4 Échos). Héritage et Veille sont retirées et remboursées. Tout achat d'Écho demande la même confirmation en deux clics.

**Fichiers touchés.** src/noyau/univers.ts ; src/noyau/echos.ts ; src/noyau/descente.ts ; src/contenu/reminiscences.ts ; src/contenu/lois.ts ; src/interface/descente.ts ; src/noyau/echos.test.ts ; src/noyau/lois.test.ts

**Risques.** Élan n'est pas mesuré : partir à 50 % du seuil peut ramener un univers sous 3 minutes ; plafonner à 3 niveaux si le simulateur le montre. Les poids des lois sont à recaler dans le nouveau rythme, où les écarts entre lois ne sont pas encore connus. L'entrée de journal annexe liée à la première déviation (« J'ai rendu un Écho ») doit être réécrite pour la première porte choisie.

#### 7. 7. Un vrai hors-ligne : l'absence rejoue les automates et laisse une décision au retour

Effort : moyen · Impact sur la compréhension : 3/5 · Impact sur l'ennui : 5/5

**Problème résolu.** Ennui 5, 8 et 9

**Description.** Tenir la promesse du plan (« le jeu tourne seul, onglet fermé compris ») sans la faire payer deux Descentes. Aujourd'hui une absence ne fait qu'ajouter du Calcul, et même avec Veille elle s'arrête au premier Réentraînement. Avec les pistes 1 à 3, il suffit de faire passer toute la chaîne d'automates pendant l'absence et de raconter ce qui s'est passé.

**Règles concrètes.** Toute absence d'au moins 60 s rejoue les automates débloqués et allumés, sans Réminiscence. Tranches = min(600, ⌈secondes / 30⌉) ; pour chaque tranche : avancer(dt), puis jusqu'à 4 passes d'automates tant que la passe précédente a fait un reset (sinon un seul Réentraînement par tranche freinerait trop). Calcul par lots de 40 tranches par image avec un voile « GRAINE a tourné sans toi... 37 % ». Même fonction pour un onglet en arrière-plan dès que le saut dépasse 5 s. Plafond : 8 h, 24 h avec Rêve éveillé, 48 h et 96 h avec Longue veille. Bilan au retour, à la place de « +X Calcul » : « Pendant ton absence (7 h 42) : 212 Réentraînements, 31 Changements de paradigme (+412 Paradigmes). T'attend : Descente prête, +3 Échos. » La dernière ligne est toujours la décision qui attend le joueur. Mesures au prototype, où les automates passent chaque seconde (cas idéal) : un joueur qui ne vient que 3 minutes par heure atteint la première Descente à 4 h 00 (contre 2 h 00 pour un passage toutes les 15 minutes), puis la Profondeur 2 à 5 h 00 avec 2 Échos ; avec un passage toutes les 4 heures, première Descente à 8 h 02. Le joueur passif est donc borné par son propre nombre de visites (4 visites, puis 1 par univers), plus par le jeu. Garde-fou : 8 h hors-ligne doivent donner au moins 60 % des Paradigmes de 8 h en direct.

**Fichiers touchés.** src/noyau/horsligne.ts ; src/noyau/horsligne.test.ts ; src/noyau/prestige.ts ; src/main.ts ; src/interface/panneauSauvegarde.ts

**Risques.** Temps de calcul : le prototype coûte environ 6 ms par passe complète, donc 600 tranches peuvent prendre 3 à 4 secondes sur un téléphone ; d'où le calcul par lots et le voile, et un plafond de 50 achats de matériel par passe comme aujourd'hui. L'écart entre tranches de 30 à 48 s et jeu en direct n'est pas mesuré. La première heure reste lente pour un joueur passif (1er Réentraînement à 1 h 00) : c'est le prix de l'apprentissage, avant le premier automate.

#### 8. 8. Fin de partie rejouable : Atlas des lois, Sonde, paliers lointains

Effort : gros · Impact sur la compréhension : 1/5 · Impact sur l'ennui : 5/5

**Problème résolu.** Ennui 3, 4 et 10

**Description.** Au-delà de la Profondeur 5, les univers durent 6 à 13 minutes et la Sonde les enchaîne : la Descente devient le battement du jeu, comme le Réentraînement l'est devenu plus tôt. Il faut donc des objectifs à l'échelle de plusieurs univers, sans quatrième reset et sans contenu lourd à écrire. L'Atlas réutilise les six lois existantes ; les paliers lointains réutilisent les arrivées déjà écrites.

**Règles concrètes.** Atlas (palier P5, section de l'onglet Bilan) : pour chacune des 6 lois, 4 marques. « Traversé » : quitter un univers soumis à cette loi. « Vite » : seuil atteint en moins de 15 minutes. « Éclair » : en moins de 6 minutes. « Sans les mains » : aucun clic dans l'univers. Soit 24 marques, +1 Écho chacune, une seule fois. Une rangée complète augmente de 1 le poids de cette loi pour toujours. Un univers à deux lois compte pour les deux. Le temps retenu est l'instant où le seuil est atteint, absences comprises, donc un joueur passif peut tout obtenir. Repères mesurés : seuil atteint en 13 min 26 s à P2, 9 min 43 s à P3, 6 min 01 s à P5 ; « Vite » s'obtient dès P2 ou P3, « Éclair » demande P6 et plus ou des niveaux d'Élan. Nouveaux champs : dureeUnivers, clicsUnivers, atlas. Sonde (P6) : consigne à deux réglages, décrite en piste 3 ; elle travaille aussi hors-ligne. Paliers lointains à P10, 15, 20, 25, 30, 40, 50, 75, 100 : l'arrivée écrite existante, plus +1 Écho à chaque Descente, cumulatif (à P30, une Descente au seuil vaut 6 Échos). P8 : portes à trois lois. « Rester » garde son épilogue et affiche en dessous « Ce qu'il reste en dessous : Atlas 9 sur 24, prochain palier Profondeur 15 ». Dix succès nouveaux calés sur ces objectifs (première rangée d'Atlas, Atlas complet, 3 Échos en une Descente, un univers sans clic, Profondeur 15, 20, 30, 50 Descentes par la Sonde...).

**Fichiers touchés.** src/noyau/etat.ts ; src/noyau/descente.ts ; src/noyau/automates.ts ; src/noyau/fin.ts ; src/noyau/succes.ts ; src/contenu/succes.ts ; src/interface/retention.ts ; src/interface/fin.ts

**Risques.** C'est la partie la moins vérifiée : le prototype s'arrête à la Profondeur 10 et n'émule ni l'Atlas, ni Élan, ni les portes. Avec 3^Échos de production et des Échos plus nombreux, un emballement des Paradigmes reste possible : le gain par ère est un logarithme, donc le risque est limité, mais il faut une simulation de 40 h avant de figer les seuils. À livrer en dernier, après le test avec de vrais joueurs sur les pistes 1 à 7.

#### 9. 9. Le simulateur à profils de visites, et les garde-fous de la chronologie cible

Effort : moyen · Impact sur la compréhension : 1/5 · Impact sur l'ennui : 3/5

**Problème résolu.** Ennui 2, 3, 8 et 9 (mesure) ; condition de toutes les autres pistes

**Description.** Le joueur simulé actuel clique 3 fois par seconde pendant les 10 premières minutes de chaque cycle et réentraîne toutes les 8 minutes : il ne ressemble ni à un joueur passif ni au jeu automatisé, et sa constante fabrique les durées publiées. Le remplacer par des profils de visites qui utilisent les vrais automates du jeu, et inscrire la chronologie cible dans des tests. À faire juste après la piste 1, avant tout réglage.

**Règles concrètes.** Dans outils/partie.ts : supprimer CYCLE_SANS_ARBRE_S ; ajouter ProfilVisites { toutesLes, presence, clics } en secondes. Profils : acharné (toujours présent, clique sans arrêt) ; régulier (présent en continu jusqu'à l'Acheteuse, puis 180 s toutes les 900 s dont 60 s de clics) ; passif (300 s toutes les 900 s jusqu'à l'Acheteuse, puis 180 s toutes les 3 600 s) ; absent (une visite de 300 s toutes les 8 h, le reste passant par appliquerHorsLigne). Hors visite, seul agirAutomates agit ; pendant une visite, le joueur fait à la main ce qui n'est pas automatisé. Commande : npm run simuler -- --profil=passif --heures=24. Colonnes du rapport par univers : durée, « prêt après », resets manuels, clics, secondes à production nulle, plus long silence, Échos gagnés. Garde-fous dans equilibrage.test.ts : (1) 1er Réentraînement entre 25 et 45 min, existant ; (2) régulier, première Descente entre 1 h 45 et 2 h 30 ; (3) passif, première Descente au plus 2 fois celle du régulier ; (4) aucun écart de plus de 20 min entre deux nouveautés avant la première Descente ; (5) seuil de P1 atteint en 25 à 45 min, P2 à P5 en 8 à 25 min, chaque univers au plus aussi long que le précédent à 20 % près ; (6) 0 seconde à production nulle après un reset ; (7) au plus 20 resets manuels dans le premier univers et 3 gestes par univers ensuite ; (8) acharné au plus 1,3 fois plus rapide que le régulier ; (9) absence de 8 h à P1 : Descente prête au retour. Point de départ : mon prototype, qui lit le code du projet sans rien y écrire, (dossier temporaire de session)/refonte-rythme/proto.mjs, avec ses sorties dans le même dossier (J-regulier-final.txt, K-passif-1h-final.txt, L-passif-4h-final.txt, I-reg-ratio01.txt, D-regulier-theogarde.txt, A-regulier.txt). Ce dossier temporaire peut être vidé : le recopier si besoin.

**Fichiers touchés.** outils/partie.ts ; outils/simuler.ts ; src/noyau/simulation.ts ; src/noyau/equilibrage.test.ts ; README.md ; TEST-JOUEURS.md

**Risques.** Les mesures du prototype reposent sur une seule graine (20261202), sur des règles émulées autour des fonctions existantes, sur un joueur qui répond toujours la première option aux dilemmes et qui ne descend que pendant ses visites. Les garde-fous 2, 3 et 5 passent dans le prototype ; 4, 7, 8 et 9 restent à mesurer avec le vrai code. Les durées publiées dans README.md et TEST-JOUEURS.md deviendront fausses et devront être régénérées.

#### 10. 10. Migration de sauvegarde v12 vers v13, recâblage du journal et ordre de livraison

Effort : moyen · Impact sur la compréhension : 2/5 · Impact sur l'ennui : 1/5

**Problème résolu.** Contraintes de sauvegarde et de récit ; incompréhension 2

**Description.** Ce modèle garde les trois couches, l'arbre, les Théorèmes et les architectures : il ne casse presque rien du récit. Sur les 18 entrées du journal principal déclenchées par un état de prestige, 16 gardent leur déclencheur tel quel. La migration suit le précédent du retrait de l'Énergie (v11 vers v12) et s'appuie sur la lecture tolérante déjà en place.

**Règles concrètes.** MIGRATIONS[12] : (a) retirer « heritage » et « veille » de reminiscences ; les Échos dépensés étant recomptés à partir des achats, le remboursement est automatique (1 et 2 Échos) ; (b) COUT_DEVIATION passe à 0, ce qui rend les Échos des déviations ; les valeurs de deviations sont gardées pour que les lois et les textes des univers déjà traversés ne changent pas ; (c) automates : retirer « arbre », ajouter « paradigme » et « descente », mettre tous les automates à allumé et le dire dans une note de version affichée une fois ; (d) nouveaux champs à leur valeur neutre : architectureSecondaire null, dureeUnivers 0 avec un drapeau qui exclut l'univers en cours des records, clicsUnivers 0, atlas vide, reponsesMemorisees copiées depuis choix ; (e) l'arbre, les Théorèmes, les Paradigmes et les Échos sont gardés tels quels ; (f) garde-fou « echos > profondeur » remplacé par « echos > 80 × (profondeur + 1) ». Trois sauvegardes v12 de test : milieu d'ère à la Profondeur 0, Profondeur 2 avec Héritage et Veille, Profondeur 6 après « Rester ». Journal : les deux entrées « paradigmes 50 » et « paradigmes 100 » (journal.ts lignes 491 et 501) passent à 50 % et 100 % du seuil de Descente, soit 100 et 200 ; l'entrée annexe « deviations » (ligne 620) se déclenche à la première porte choisie et son texte est réécrit ; le moment d'univers « en-ligne » ne doit plus tomber à la première seconde quand on arrive déjà en ligne (condition : en ligne et 50 Données). Les entrées « theoremes 1 » et « theoremes 10 » se déclencheront par les achats de l'Intendante : relire leur texte. Sept annonces courtes à écrire pour les paliers. Ordre de livraison : piste 1, puis 9, puis 2, 3 et 4 ensemble avec cette migration (version 2.0.0), puis 7, puis 5 et 6, puis 8. PLAN.md ligne 233 (« on ne touche pas : les trois prestiges... ») doit être levée par le créateur, et le commentaire « Efface tout sauf le journal » corrigé dans descente.ts, etat.ts et descente.test.ts.

**Fichiers touchés.** src/sauvegarde/sauvegarde.ts ; src/noyau/etat.ts ; src/noyau/journal.ts ; src/noyau/journalUnivers.ts ; src/contenu/journal.ts ; src/noyau/recit.test.ts ; PLAN.md ; CHANGELOG.md

**Risques.** Je n'ai pas inventorié tous les tests qui casseront (paradigme.test.ts, prestige.test.ts, descente.test.ts, echos.test.ts, retention.test.ts, recit.test.ts, sansplafond.test.ts sont concernés à coup sûr). Rallumer tous les automates à la migration peut contrarier un joueur qui en avait éteint un exprès : la note de version doit le dire. Une sauvegarde v13 ne sera plus lisible par une version 1.x, comme à chaque migration.

