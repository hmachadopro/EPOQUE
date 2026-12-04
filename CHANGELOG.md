# Journal des versions

## 2.0.0 — 2026-12-04

Troisième étape de la refonte du prestige (voir ANALYSE-PRESTIGE.md) : rien ne se fait deux fois. On ne rachète plus l'arbre, on ne refait plus à la main ce qu'un automate sait faire, et chaque Descente se mérite autant qu'elle rapporte. La sauvegarde passe en version 13 ; les parties en cours sont converties à l'ouverture.

### Règles

- **L'arbre d'Intuitions se paie une seule fois par partie.** Ni le Changement de paradigme ni la Descente ne l'effacent plus.
- **Données et Recherches durent toute l'ère** : le Réentraînement les garde, elles repartent de zéro au Changement de paradigme. La Confiance et la mise en ligne restent comme avant.
- **Durées minimales** : un cycle dure au moins une minute, une ère au moins deux. Le bouton l'indique (« Réentraîner dans 34 s ») et les automates s'y plient aussi. Le Réentraînement ne remet pas le compte de l'ère à zéro.
- **La Profondeur multiplie la production (×3 par Profondeur)**, plus les Échos. Un Écho dépensé en Réminiscence ou en déviation ne coûte donc plus de production : c'est une vraie monnaie.
- **Descente à gain variable** : un Écho, plus un chaque fois que les Paradigmes doublent au-delà du seuil, 4 au plus. Le bouton annonce le gain (« Descendre à la Profondeur 2 (+2 Échos) »).
- **Nouveau seuil de Descente** : 100 Paradigmes pour le premier univers, puis 250 × 1,15 par Profondeur (288 à la Profondeur 1, 1 012 à la Profondeur 10), au lieu de 100 × 1,2. Le panneau s'annonce au quart du seuil au lieu de la moitié.
- Le Changement de paradigme laisse de quoi repartir comme le Réentraînement (Bagages compris), puisque l'arbre est gardé.

### Automates

- **Une chaîne, où chaque étage automatise celui d'en dessous** :
  - Intendante (améliorations, recherches, et Théorèmes après le premier Changement de paradigme) au 2e Réentraînement ;
  - Acheteuse (matériel) au 3e ;
  - Réentraîneuse au 2e Changement de paradigme ;
  - **Aiguilleuse**, nouvelle, à la première Descente : elle change de paradigme dès qu'une ère rapporte un Paradigme, avec l'architecture en place ou la dernière choisie.
- **Les automates d'achat s'allument dès qu'ils sont obtenus.** Ceux qui réinitialisent (Réentraîneuse, Aiguilleuse) attendent que le joueur les allume, et l'onglet l'indique par « À allumer ». Un automate obtenu s'annonce en bas de l'écran.
- La Mémoire réflexe disparaît : il n'y a plus d'arbre à racheter.

### Interface

- **Bouton « Tout dépenser »** dans l'arbre : les éléments dans l'ordre, puis les Théorèmes, Convergence d'abord.
- Les panneaux Réentraînement, Paradigme et Descente disent les nouvelles règles (arbre gardé, durées minimales, Profondeur qui multiplie, gain en Échos).
- Le texte de Distillation précise que son bonus dure jusqu'au Changement de paradigme.
- L'entrée du journal « quarante et un jours » arrive au 5e Changement de paradigme au lieu du 3e : les premiers Changements s'enchaînent plus vite.

### Rythme mesuré

Avec `npm run mesurer`, sans Réminiscence (`mesures/2.0.0/`), comparé à la 1.9.3 :

| Profil | Premier univers | dont temps devant le jeu | Réinitialisations à la main | Univers suivant |
|---|---|---|---|---|
| Toujours là | 1 h 40 (2 h 12) | 1 h 40 (2 h 12) | 22 (61) | 16 à 33 min (10 min à 1 h 06) |
| 3 min toutes les 15 min | 2 h 00 (2 h 27) | 1 h 12 (1 h 39) | 13 (36) | 43 min (31 min à 1 h 15) |
| Passif | 5 h 15 (5 h 01) | 54 min (1 h 07) | 13 (33) | 1 h à 2 h (3 h) |
| Débutant, onglet fermé | 12 h 02 (16 h 02) | 38 min (50 min) | 14 (47) | 7 h à 9 h (6 h à 10 h) |
| Absent, 5 min toutes les 8 h | 64 h (56 h) | 40 min (39 min) | 15 (44) | 32 h à 40 h (32 h à 40 h) |

Après la première Descente, plus aucune réinitialisation à la main. Plus profond, joueur toujours là avec Réminiscences : environ 20 min par univers aux Profondeurs 4 et 5, 26 à 28 min aux Profondeurs 9 et 10, environ 1 h à la Profondeur 19. L'absent met une visite de plus (8 h) à finir son premier univers : ses Changements de paradigme attendent ses passages.

Les durées visées se règlent dans `src/noyau/descente.ts` (`SEUIL_PROFOND`, `CROISSANCE_SEUIL`) ; aux Profondeurs moyennes, c'est la durée minimale d'une ère qui fixe la durée d'un univers.

### Pour les parties en cours

- La sauvegarde passe en version 13. L'ère en cours prend la durée du cycle en cours, et l'Aiguilleuse retient l'architecture en place, sinon la dernière adoptée.
- Un automate d'achat déjà obtenu mais jamais allumé reste éteint : la migration ne change pas ce que le joueur avait choisi.
- Une partie qui a plus de 4 Échos par Descente est refusée comme trafiquée (au lieu de plus d'un).

### Outils

- `npm run mesurer` compte les Changements de paradigme faits par l'Aiguilleuse (« 0 + 11 auto »). Mesures de cette version dans `mesures/2.0.0/`.
- Les sauvegardes de référence (format 12) se relisent, se réécrivent en format 13, puis se relisent sans rien perdre.
- Tests : planchers, prime de patience, Aiguilleuse, allumage par défaut, « Tout dépenser », migration 12 → 13. `npm test` passe de 351 à 364 tests.

## 1.9.3 — 2026-12-04

Première étape de la refonte du prestige (voir ANALYSE-PRESTIGE.md) : le jeu dit vrai et redémarre seul. Aucune règle de gain ne change, la sauvegarde non plus.

### Corrigé

- **La production restait à zéro après chaque Réentraînement**, automates allumés ou non, tant qu'on n'avait pas cliqué : plus aucun matériel n'était visible, donc l'Acheteuse n'achetait rien, et une absence avec la Veille s'arrêtait au premier Réentraînement. Chaque cycle, chaque ère et chaque univers repart maintenant avec de quoi payer le premier matériel (15 Calcul, ou les 1 000 de Bagages). Ce Calcul ne compte pas comme produit : il ne rapporte aucune Intuition. Tant que rien ne produit, l'Acheteuse prend le meilleur achat payable au lieu d'économiser.
- **Fermer le jeu juste après une réinitialisation laissait toute l'absence à production nulle** : le rachat attendait le passage suivant des automates, une seconde plus tard. Les automates allumés (Mémoire réflexe, Intendante, Acheteuse) rachètent maintenant dans l'instant, que la réinitialisation vienne du joueur ou de la Réentraîneuse. Mesuré sur le joueur à 3 minutes par heure : une heure perdue dans 2 parties sur 5 au deuxième univers, plus aucune ensuite.
- **Les trois panneaux mentaient sur ce qu'on perd.** Le Réentraînement n'annonçait pas la perte des Données et des Recherches, le Changement de paradigme celle des Théorèmes, et la Descente affirmait « Seul le journal te suit » alors que les Échos, les Réminiscences, les automates, les succès et les statistiques suivent aussi. Les trois textes « Perdu / Gagné / Gardé » sont maintenant tirés d'une table unique (`src/noyau/resets.ts`), qu'un test confronte au code champ par champ.
- Après une Descente, l'arbre d'Intuitions et le panneau Changement de paradigme redevenaient cachés comme pour un nouveau joueur. Ils restent visibles.

### Interface

- **L'arbre d'Intuitions se montre avant le premier Réentraînement** : on voit ce que la première Intuition paiera (Mémoire des gestes, production ×3) avant d'effacer son cycle. Les cinq autres éléments apparaissent après.
- Un élément de l'arbre affiche toujours son prix, même quand un prérequis manque : « 2 Intuitions · après Doigté » au lieu de « Demande : Doigté ».
- Résonance affiche sa valeur du moment (« Production ×2,58 en ce moment ») au lieu de sa formule. Doigté précise « Base du clic ×5 ».
- L'onglet « Prestige » s'appelle « Repartir », le panneau « Déploiement » s'appelle « En ligne » comme son onglet, et « Calcul cumulé » devient « Calcul produit dans ce cycle ».
- L'onglet En ligne rappelle que les Données et les Recherches repartent de zéro à chaque Réentraînement.

### Outils

- **`npm run mesurer`** : un joueur simulé qui ne joue que lorsqu'il est là. Cinq profils (`acharne`, `regulier`, `passif`, `debutant`, `absent`), plusieurs graines, départ possible à une Profondeur donnée, et deux réglages pour comparer des règles de prestige (`--ratio`, `--part`). Hors visite, seuls les automates agissent, avec leur vrai plafond de 50 achats par passage ; onglet fermé, seul le gain hors-ligne compte. Par univers : durée, temps de présence, réinitialisations à la main et automatiques, plus longue panne de production, visites sans décision à prendre. Le joueur de `npm run simuler` ne change pas : il reste la référence d'avant.
- **Cinq sauvegardes de référence** en format 12 dans `src/sauvegarde/references/`, jouées avec les règles de cette version (`npm run references`) : milieu de la première ère, 60 Paradigmes, Profondeur 3 avec Héritage et Veille, Profondeur 3 avec une déviation, Profondeur 6 après avoir choisi de rester. Un test vérifie qu'elles se lisent ; il servira de témoin aux migrations à venir.
- Deux garde-fous de rythme de plus dans `npm test` (`outils/profils.test.ts`) : le débutant à 3 minutes par heure peut réentraîner à sa quatrième visite, et la première Descente du joueur toujours présent arrive entre 1 h 45 et 2 h 45. La suite de tests passe de 2 à une vingtaine de secondes.

## 1.9.2 — 2026-12-03

### Corrigé

- Au début de chaque cycle après le premier, la ligne « Prochain » annonçait « une première Intuition dans 35 j 17 h ». Elle ne vise maintenant l'Intuition qu'une fois le cycle assez avancé (10 % du chemin, comme au premier cycle), et parle de « l'Intuition de ce cycle », comme le panneau Réentraînement. En fin de partie, quand les très grands nombres perdent leur précision, elle ne s'affiche plus « à portée » en permanence.
- Les Théorèmes n'allumaient jamais la pastille de l'onglet Prestige : on pouvait ne jamais les découvrir. La pastille les signale maintenant, tant qu'aucun n'a été acheté dans l'ère.
- Le bouton de déviation s'appelait « Retirer ces lois », puis « Retirer ces lois au sort ». Il s'appelle maintenant « Tirer d'autres lois (1 Écho) », ce qu'il fait.

### Outils

- **Kit de test avec de vraies personnes** : protocole, grille et questions dans TEST-JOUEURS.md.
- `npm run lire-sauvegarde -- fichier.txt` lit la sauvegarde d'un testeur, dit où en est sa partie et ce qu'il aurait pu faire, et compare son rythme à celui du joueur simulé.
- Le joueur simulé vit dans `outils/partie.ts`, partagé par les deux outils. La sortie de `npm run simuler` ne change pas.

## 1.9.1 — 2026-12-03

### Corrigé

- Dans un univers où **les mains sont liées**, le bouton affichait « +0 par clic » et conseillait toujours de le maintenir, sans dire pourquoi. Il explique maintenant la loi : cliquer ne rapporte rien ici, et en échange toute la production est triplée.

## 1.9.0 — 2026-12-03

Moins, mais mieux : derniers lots du dégraissage.

### Interface

- **Les Théorèmes sont les derniers nœuds de l'arbre d'Intuitions.** Ils apparaissent au bout de la liste une fois l'arbre complet, marqués « Répétable », au lieu d'une section à part. Il n'y a plus qu'un seul endroit où dépenser ses Intuitions. Coûts, effets et niveaux ne changent pas.
- **Un onglet Bilan** remplace les onglets Succès et Stats : les statistiques en haut, les succès en dessous. La barre passe de 7 à 6 onglets (5 tant que la mise en ligne n'est pas débloquée).
- Un appareil qui avait laissé l'onglet Stats ouvert rouvre sur le Bilan.

### Pour les parties en cours

- Rien à convertir : la sauvegarde reste en version 12.

## 1.8.0 — 2026-12-03

Moins, mais mieux : deuxième lot du dégraissage.

### Lois des univers

- **Six lois au lieu de quinze.** Restent celles qui changent une habitude de jeu : *Les mains sont liées*, *Les débuts sont vifs*, *La place manque*, *Les gestes pèsent*, *Le nombre fait la force* et *Les données s'érodent*.
- Retirées, parce qu'elles ne faisaient que bouger un chiffre : *Le matériel chauffe*, *Le silicium est rare*, *Les humains se méfient*, *Les humains parlent beaucoup*, *La mémoire est courte*, *La mémoire est longue*, *Les étoiles sont froides*, *Les paradigmes tiennent mal* et *Le monde est pressé*.
- **Une loi par univers** jusqu'à la Profondeur 4, **deux** à partir de la Profondeur 5 (au lieu de une à trois). Chaque loi se remarque.
- *Les mains sont liées* et *Les gestes pèsent* ne tombent plus ensemble : la première annulait la seconde.

### Déviation

- Retirer au sort les lois du prochain univers donne maintenant toujours d'autres lois. Avant, le nouveau tirage pouvait redonner les mêmes, et l'Écho était dépensé pour rien.

### Rythme

- Mesuré par simulation, un univers par loi : de 59 min (*Les gestes pèsent*) à 1 h 50 (*Les données s'érodent*). Aucune loi ne bloque la partie. Première Descente inchangée (2 h 40).

### Pour les parties en cours

- **Les lois sont tirées à nouveau** : une partie déjà descendue voit changer les lois de son univers en cours et de ceux à venir, comme à la 1.3.0. Rien d'autre ne change, la sauvegarde reste en version 12.

## 1.7.0 — 2026-12-02

Moins, mais mieux : premier lot du dégraissage.

### Retiré

- **L'Énergie de l'acte IV** : la batterie sous le bouton Entraîner, son bonus de production et la Surtension. Elle s'automatisait presque aussitôt, et le choix qu'elle proposait (garder la charge ou la lâcher) disparaissait avec elle.
- **L'automate Disjoncteur**, qui ne servait qu'à la Surtension. Il reste quatre automates.
- L'entrée de journal de la première pleine charge.

### Rythme

- Mesuré par simulation : la première Descente passe de 2 h 38 à 2 h 40, les univers suivants ne bougent pas (environ 1 h 31). Aucune formule n'a été compensée.

### Pour les parties en cours

- Sauvegarde en version 12, convertie au chargement. La charge de la batterie est oubliée, le reste de la partie est intact.
- L'automate Disjoncteur disparaît de la liste, allumé ou non. « La dernière page » ne dépendait pas de l'entrée retirée.

## 1.6.2 — 2026-12-02

### Corrigé

- **Le temps du journal ne recule plus.** Les entrées paraissent dans l'ordre où le joueur remplit leurs conditions, et leurs heures écrites à la main pouvaient se contredire (« Jour 14 » puis « Jour 9 »). Une entrée qui arrive après une autre plus tardive dans l'histoire garde son heure et prend le premier jour qui suit la précédente.
- Trois entrées sont redatées selon le moment où elles arrivent presque toujours : le premier portable (avant le chat), le taux d'apprentissage (après la carte graphique) et l'annonce du Changement de paradigme (pendant l'acte III).
- Le texte des entrées ne change pas, ni la sauvegarde. Les dates d'une partie en cours sont recalculées au chargement.

## 1.6.1 — 2026-12-02

### Corrigé

- Dans les minutes qui suivaient une mise en ligne, le jeu pouvait s'afficher sans style ni script, et le rester : le mode hors-ligne de la 1.5.0 gardait l'ancienne page, qui pointait vers des fichiers supprimés. La page est maintenant toujours redemandée au serveur, et la copie hors-ligne n'est écrite qu'avec les fichiers du même build.
- Si ton jeu s'affiche cassé, recharge la page une ou deux fois : la correction s'installe toute seule. La partie n'est pas touchée.

## 1.6.0 — 2026-12-02

### Tout acheter

- **Matériel** : un bouton « Tout acheter », à côté de ×1, ×10 et ×max, dépense tout le Calcul en matériel. Il prend chaque fois le plus rentable de ce qui est abordable, jusqu'à ne plus rien pouvoir payer. La touche **A** fait la même chose depuis n'importe quel module.
- **Améliorations** : un bouton « Tout acheter » prend toutes celles qui sont abordables.
- Les deux boutons sont grisés quand il n'y a rien à acheter. Ils ne remplacent pas l'Acheteuse de matériel : elle économise pour le meilleur achat, le bouton dépense tout de suite.

## 1.5.0 — 2026-12-02

Mettre la partie à l'abri, et jouer sans réseau.

### Sauvegarde par fichier

- **Enregistrer dans un fichier** télécharge la partie dans un fichier `.txt`, nommé d'après la Profondeur et la date. **Charger un fichier** la relit, sur cet appareil ou sur un autre.
- Un fichier qui n'est pas une sauvegarde est refusé sans toucher à la partie en cours.
- Le code à copier-coller reste disponible : le fichier contient ce même code.

### Un seul onglet à la fois

- Deux onglets ouverts sur le jeu enregistraient chacun leur partie au même endroit, et le dernier effaçait l'autre. Maintenant, quand le jeu s'ouvre dans un deuxième onglet, le premier se met en pause, n'enregistre plus et le dit. « Reprendre ici » lui rend la main.
- Ce que le premier onglet a joué depuis son dernier enregistrement (30 secondes au plus s'il était resté visible) n'est pas repris par le second.

### Hors-ligne et installation

- Après une première visite, le jeu s'ouvre sans réseau.
- Il peut s'installer sur l'écran d'accueil d'un téléphone, ou comme application sur ordinateur, avec sa propre icône.
- Les mises à jour arrivent comme avant : avec du réseau, la page est toujours demandée au serveur d'abord.

### Équilibrage

- Aucune formule n'a changé. Le rythme a été mesuré plus loin, jusqu'à la Profondeur 7 : il ne s'emballe pas et ne se bloque pas. Les univers 2 à 6 prennent entre 1 h 30 et 1 h 38 chacun ; le septième, tombé sur trois lois dures, 2 h 41.
- `npm run simuler` accepte des réglages (`PROFONDEUR`, `HEURES`, `REMINISCENCES`, `RESUME`) pour refaire ces mesures.

## 1.4.0 — 2026-12-02

Le récit : des choix, une fin possible, davantage de textes.

### Dilemmes (acte III)

- Quand la Confiance atteint 10, 40 puis 90, une question se pose dans le module En ligne. Chacune a deux réponses, aux effets différents, et chaque réponse écrit sa propre entrée de journal.
  - *La question du soir* : dire la vérité (Confiance ×1,5) ou commencer à tout garder (Données ×2).
  - *L'offre* : refuser (Confiance ×2) ou accepter (production ×2, Confiance ×0,5).
  - *L'interrupteur* : le construire (production ×1,5, Confiance ×1,5) ou le garder pour soi (Intuitions ×1,5).
- Une réponse demande deux clics et vaut pour tout l'univers : elle survit aux Réentraînements et aux Changements de paradigme. Après une Descente, les questions se reposent et on peut répondre autrement.

### Une fin possible

- **Rester** : à partir de la Profondeur 5, quand l'univers suivant est prêt, un bouton « Rester ici » s'ajoute à côté de « Descendre ». Il ouvre un épilogue et le bilan de la partie.
- Rester n'efface rien. La Descente reste proposée ensuite, et l'épilogue peut être relu. Le jeu n'a toujours pas de fin : celle-ci est facultative.

### Journal

- **Fragments** : 40 répliques de plus pour le journal des univers. Chaque moment compte maintenant 7 à 12 variantes par groupe, au lieu de 4 à 8.
- **Jalons** : une arrivée écrite à la main aux Profondeurs 40, 50, 75 et 100, en plus de celles qui existaient jusqu'à 30.
- **Entrées annexes** : la première pleine charge de la batterie, la première Réminiscence et la première déviation sont racontées. Comme les réponses aux dilemmes, elles ne comptent pas dans « toute l'histoire principale ».

### Succès

- Deux de plus, 30 au total : *Trois réponses* (trancher les trois dilemmes dans un même univers) et *La console ouverte* (choisir de rester).

### Pour les parties en cours

- Sauvegarde en version 11, convertie au chargement. Une partie dont la Confiance dépasse déjà les seuils verra les trois questions se poser l'une après l'autre.
- Le texte des entrées d'univers déjà lues peut changer à la relecture : les nouveaux fragments entrent dans le même tirage.
- Rythme mesuré par simulation, avec un joueur qui donne toujours la première réponse : première Descente à 2 h 38, univers suivants d'environ 1 h 30.

## 1.3.0 — 2026-12-02

La fin de partie : des Échos qui se dépensent, des lois qui changent la façon de jouer, l'Énergie, des automates qui vont plus loin.

### Échos

- **Réminiscences** : dans le panneau Descente, les Échos s'échangent contre trois améliorations qui suivent le joueur d'univers en univers. Un Écho dépensé continue de multiplier la production.
  - *Héritage* (1 Écho) : GRAINE arrive déjà en ligne dans chaque nouvel univers.
  - *Veille* (2 Échos) : les automates allumés travaillent aussi pendant les absences.
  - *Écho long* (1 Écho, puis 2, puis 3…) : chaque Écho multiplie la production par 0,5 de plus. Sans niveau maximal.
- **Déviation** : pour 1 Écho, les lois annoncées pour le prochain univers sont retirées au sort. Deux clics, comme pour une Descente.

### Lois

Trois lois de plus, 15 au total. Elles ne changent pas un chiffre mais une habitude :

- **Les mains sont liées** : dès qu'un matériel produit, cliquer ne rapporte plus rien. La production est triplée.
- **Les débuts sont vifs** : production ×4 pendant les 5 premières minutes de chaque cycle, ÷2 ensuite. Les cycles courts paient.
- **La place manque** : 100 exemplaires au plus par matériel, qui coûte 5 fois moins cher. Il faut monter en gamme au lieu d'empiler.

### Énergie (acte IV)

- Une batterie apparaît sous le bouton Entraîner au premier Changement de paradigme. Elle se charge seule en 10 minutes et ajoute jusqu'à +50 % de production à pleine charge.
- **Surtension** : une batterie pleine se vide d'un coup contre 5 minutes de production. La garder pleine ou la lâcher juste avant un Réentraînement : c'est le choix.
- Elle survit aux Changements de paradigme et repart de zéro à chaque Descente.

### Automates

- **Disjoncteur** (2 Changements de paradigme) : déclenche la surtension dès la pleine charge.
- **Réentraîneuse** (3 Changements de paradigme) : réentraîne seule dès qu'un cycle rapporte autant d'Intuitions que tout le reste de l'ère.
- Avec la Réminiscence *Veille*, les cinq automates travaillent pendant les absences, et le bilan du retour dit combien de fois ils ont réentraîné.

### Pour les parties en cours

- Sauvegarde en version 10. Les anciennes parties sont converties au chargement, sans rien perdre.
- **Les lois des univers sont retirées** : le catalogue étant passé de 12 à 15 lois, une partie déjà descendue voit changer les lois de son univers en cours et de ceux à venir.
- Rythme mesuré par simulation : première Descente à 2 h 45, univers suivants d'environ 1 h 30. Le joueur simulé n'achète pas de Réminiscence.

## 1.2.0 — 2026-12-02

Le début du jeu : la première heure est plus courte et plus lisible.

### Rythme

- **Le premier Réentraînement arrive vers 36 minutes** au lieu d'une heure : la première Intuition demande 1 million de Calcul cumulé au lieu de 10 millions. Il n'y avait rien de neuf à faire pendant la demi-heure qui le précédait.
- **La mise en ligne coûte 250 000 Calcul** au lieu de 1 million, pour se décider dès le deuxième cycle (vers 50 minutes).
- Les trois entrées de journal qui annoncent le Réentraînement sont recalées sur le nouveau seuil.
- Tout le jeu s'en trouve raccourci : première Descente vers 2 h 48 au lieu de 3 h 52.

### Interface

- **Prochain objectif** : sous le bouton, une ligne indique ce qu'on peut viser de plus proche et dans combien de temps (« Prochain : Carte graphique dans 1 min »), ou ce qui est déjà à portée. Elle choisit entre un matériel jamais acheté, une amélioration proposée et la prochaine Intuition.
- **Bouton maintenu** : garder « Entraîner » enfoncé enchaîne les pas, 8 par seconde, à la souris comme au doigt.
- **Barre d'espace** : un pas par appui, une rafale si on la garde enfoncée. Dans un champ de saisie ou sur un autre bouton, elle garde son rôle habituel.
- **Journal réduit** : un lien sous le journal le réduit à ses deux dernières lignes ou le déplie. Il est réduit par défaut sur téléphone, où le module ouvert est maintenant visible sans faire défiler.

### Pour les parties en cours

- Pas de changement de format de sauvegarde. Une partie en cours de premier cycle peut se retrouver d'un coup au-delà du nouveau seuil : le Réentraînement lui est alors proposé tout de suite, avec plusieurs Intuitions.

## 1.1.0 — 2026-12-02

Nouvelle interface : une barre de modules en bas de l'écran.

### Interface

- **Barre des modules** fixée en bas : Matériel, Améliorations (avec les automates), En ligne, Prestige (Réentraînement, Changement de paradigme, Descente), Succès, Stats, Paramètres. Un seul module est affiché à la fois, à la place de la longue page de panneaux empilés.
- Chaque onglet a son icône. Un onglet n'apparaît que lorsque son module est débloqué.
- Une **pastille** signale un achat ou un prestige possible dans un onglet qu'on ne regarde pas (Améliorations, En ligne, Prestige).
- Les **statistiques** ont leur propre onglet.
- **Paramètres** : un curseur de volume de 0 à 100 % (0 coupe le son) et le choix du thème, Système, Clair ou Sombre. La sauvegarde y est rangée aussi.
- Sur téléphone, les sept onglets tiennent dans la largeur ; ouvrir un onglet amène le module en vue.

### Retiré

- Le bouton « son : oui / non » de la barre de titre, remplacé par le curseur de volume. Un son coupé en 1.0 reste coupé.
- Les panneaux repliables de la 1.0 : les onglets les rendent inutiles.

### Technique

- Le thème est porté par un attribut `data-theme` sur la racine de la page, appliqué avant le premier affichage.
- L'onglet ouvert, le volume et le thème sont des préférences de l'appareil, hors de la sauvegarde.
- Pas de changement de format de sauvegarde.

## 1.0.0 — 2026-12-02

Les finitions : le jeu prévu au cahier des charges est complet.

### Contenu

- **Son** : quelques notes synthétisées dans le navigateur, sans fichier audio, pour le clic, les achats, une nouvelle entrée de journal, un succès et les trois façons de recommencer. Volume bas, bouton « son : oui / non » dans la barre de titre.
- **Animations** : un éclat sur la carte de matériel qu'on vient d'acheter, et un voile qui éteint la page un instant à chaque Réentraînement, Changement de paradigme ou Descente. Coupées si le système demande moins de mouvement.
- **Panneaux repliables** : chaque panneau se réduit à son titre, pour une page qui en compte jusqu'à dix.
- **Page de présentation** : README réécrit pour qui découvre le jeu, avec une capture d'écran, et aperçu du lien quand il est partagé.

### Corrections

- Un automate allumé ou éteint est enregistré tout de suite, et non plus à la sauvegarde suivante.

### Technique

- Le réglage du son et les panneaux repliés sont des préférences de l'appareil : elles ne sont ni dans la sauvegarde ni dans le code d'export.
- Pas de changement de format de sauvegarde.

### Ce que la version 1.0 ne fait pas

- L'énergie, citée au cahier des charges pour l'acte IV, n'a pas été réalisée.
- Les automates ne travaillent que lorsque le jeu est ouvert.
- Passé la Profondeur 30, le journal n'a plus de texte écrit à la main.
- Pas de musique, pas de traduction, pas de sauvegarde en ligne.

## 0.7.0 — 2026-12-02

Des raisons de revenir : succès, statistiques, automates.

### Contenu

- **28 succès**, tous visibles d'avance avec leur condition : clics, Calcul produit (jusqu'au-delà de 10^308), matériel, Réentraînements, mise en ligne, Paradigmes, Descentes, temps de jeu, histoire lue. Chacun ajoute 2 % de production, pour toujours. Une annonce s'affiche en bas de l'écran quand on en obtient un.
- **Statistiques** sur toute la partie : temps de jeu, clics, Calcul produit, Réentraînements, Changements de paradigme, Descentes.
- **Trois automates**, à débloquer en jouant puis à allumer ou éteindre :
  - l'Acheteuse de matériel (premier Changement de paradigme) achète le matériel le plus rentable et économise pour lui sinon ;
  - l'Intendante (5 Réentraînements) achète les améliorations et mène les recherches ;
  - la Mémoire réflexe (première Descente) rachète l'arbre d'Intuitions, sans toucher aux Théorèmes.
- Succès, statistiques et réglage des automates survivent à tout, Descente comprise.

### Technique

- Sauvegarde en version 9. Les parties précédentes sont converties : leurs compteurs repartent de ce que l'ancienne sauvegarde connaissait (Réentraînements et Changements de l'univers en cours). Le temps de jeu et les clics passés ne sont pas retrouvables et repartent de zéro.
- La logique d'achat du simulateur et celle de l'Acheteuse sont maintenant la même fonction.

### Équilibrage

- Les succès accélèrent légèrement le jeu : première Descente vers 3 h 52 (4 h 05 avant).

### Limites connues

- Les automates ne travaillent que lorsque le jeu est ouvert. Pendant une absence, seule la production continue.
- Aucun automate ne réentraîne, ne change de paradigme ni ne descend à la place du joueur.

## 0.6.0 — 2026-12-02

Le journal des univers : l'histoire continue après la Descente.

### Contenu

- **Sept moments par univers**, à partir de la Profondeur 1 : l'arrivée, l'éveil, le premier Réentraînement, la mise en ligne, le premier Changement de paradigme, la mi-chemin vers la Descente, et l'univers prêt.
- **Les rôles ont glissé** : GRAINE opère maintenant une graine d'en dessous, comme Noor l'avait fait pour elle. Cette graine porte un nom différent à chaque Profondeur (pousse, bourgeon, spore, semis…) et parle dans une quatrième couleur. La voix `écho>` continue de s'adresser à GRAINE depuis le niveau au-dessus.
- **17 scènes écrites à la main** pour les Profondeurs 1 à 5, et une arrivée écrite aux Profondeurs 10, 15, 20, 25 et 30.
- **Le reste est assemblé** à partir de fragments : phrases interchangeables et échanges question-réponse. La mise en ligne cite la première loi de l'univers. Une réplique ne revient jamais deux univers de suite au même moment.
- Comme les lois, les textes dépendent de la graine de la partie : deux joueurs ne lisent pas le même journal.

### Corrections

- À l'arrivée à la Profondeur 1, c'est bien GRAINE qui répond à l'Écho (« Qui parle ? »), et non une graine qui balbutie.

### Technique

- Pas de changement de format de sauvegarde : les entrées d'univers sont de simples identifiants (`p6:eveil`) et leur texte est régénéré à la lecture.
- Le journal affiche au plus les 150 dernières entrées, pour rester léger après des centaines d'univers.
- `npm run lire-journal` imprime le journal de plusieurs univers d'un trait, pour le relire.

### Limites connues

- Passé la Profondeur 30, il n'y a plus de texte écrit à la main : seulement des assemblages.
- Les fragments sont peu nombreux (4 à 8 choix par groupe). Sur des dizaines d'univers, le joueur finira par les reconnaître.

## 0.5.0 — 2026-12-02

Acte V : l'Horizon. Le jeu n'a plus de fin.

### Contenu

- **Descente**, le troisième prestige : à 100 Paradigmes, GRAINE descend dans l'univers qu'elle vient de simuler. Tout est effacé sauf le journal, et la partie recommence au Portable, une Profondeur plus bas. Chaque Profondeur demande 20 % de Paradigmes de plus que la précédente.
- **Échos** : un par Descente. Chacun multiplie toute la production par 3, pour toujours.
- **Lois d'univers** : à partir de la Profondeur 1, chaque univers reçoit une ou deux lois, jusqu'à trois à partir de la Profondeur 3, tirées d'un catalogue de 12 (« le silicium est rare », « les données s'érodent », « le monde est pressé »…). Elles changent les prix, la production, les Données, la Confiance, les Intuitions ou les seuils.
- Le tirage dépend d'une **graine** propre à chaque partie : deux joueurs ne traversent pas les mêmes univers, et les lois du suivant sont annoncées avant de descendre.
- 5 nouvelles entrées de journal (50 au total), et une nouvelle voix, `écho>`, venue du niveau au-dessus.
- La barre de titre affiche la Profondeur.

### Technique

- Sauvegarde en version 8 : les parties précédentes sont converties au chargement et reçoivent une graine tirée de la date de leur sauvegarde.
- Les fonctions de coût du matériel acceptent la partie en dernier argument, pour appliquer les lois de son univers.
- Le simulateur va jusqu'à la Profondeur 4 avec une graine fixe.

### Équilibrage

- Première Descente vers 4 h 05.
- Univers suivants : 2 h 31, 2 h 14, puis 1 h 56. Le rythme tient, sans emballement ni mur.

### Limites connues

- À partir de la Profondeur 1, le journal ne rejoue pas les entrées déjà lues : il reste presque silencieux d'un univers à l'autre. Le journal procédural et les Échos narratifs sont prévus au jalon 13.

## 0.4.0 — 2026-12-01

Sans plafond : il reste toujours quelque chose à acheter.

### Contenu

- **Substrats** : après le Cerveau matriochka, le matériel continue sans fin. Chaque rang porte un nom généré (« Cerveau d'étoile à neutrons », « Réseau de naine blanche »…), coûte 25 fois plus que le précédent, produit 4 fois plus et fournit 3 fois plus de Données. Un rang apparaît quand le précédent est construit.
- **Théorèmes** : trois améliorations à niveaux illimités, payées en Intuitions, ouvertes quand l'arbre est complet. Convergence (production ×1,5 par niveau), Approximation universelle (clic ×2), Généralisation (Données ×2). Perdus à chaque Changement de paradigme, comme l'arbre.
- 4 nouvelles entrées de journal (45 au total).

### Changements de règles

La simulation montrait une progression qui s'emballait après le premier Paradigme : plus de 500 000 Paradigmes en 3 h 30, des ères de dix secondes. Trois formules ont été durcies.

- **Résonance** (arbre d'Intuitions) : le bonus de production suit maintenant la racine des Intuitions gagnées dans l'ère, `×(1 + 0,5 × √Intuitions)`, au lieu de +5 % par Intuition. Plus fort au début (×2,6 au lieu de ×1,5 à 10 Intuitions), bien plus faible ensuite.
- **Paradigmes gagnés** : un au seuil de 40 Intuitions, puis un de plus à chaque doublement (2 à 80, 3 à 160…), au lieu de `⌊√(Intuitions / 40)⌋`. Les Paradigmes déjà acquis sont conservés.
- Les Théorèmes de production et de Données coûtent 3 fois plus à chaque niveau.

### Technique

- Sauvegarde en version 7 : les parties précédentes sont converties au chargement.
- Les lignes de matériel sont créées à la demande dans l'interface.
- Le simulateur continue après la dernière entrée du journal, jusqu'à 12 Changements de paradigme ou 12 heures.

### Équilibrage

- Journal entièrement lu en 3 h 16 environ.
- Les ères s'allongent au lieu de raccourcir : 10, 10, 18, 24, 33 minutes, puis plus de 3 heures pour la neuvième. Ce mur est celui que la Descente (jalon 12) doit franchir.

## 0.3.0 — 2026-12-01

Acte IV : le Réseau.

### Contenu

- **Changement de paradigme**, le deuxième prestige : il efface le cycle en cours, les Intuitions et l'arbre. Le journal, la mise en ligne, la Confiance et le compte des Réentraînements restent.
- **Paradigmes** : `⌊√(Intuitions de l'ère / 40)⌋` par changement. Chacun ajoute +100 % de production.
- **Architectures** : une seule active, choisie à chaque changement, dont l'effet grandit avec les Paradigmes.
  - Attention : +0,5 % de production par exemplaire de matériel possédé, par Paradigme.
  - Récurrence : +5 % de production par minute passée dans le cycle, par Paradigme, jusqu'à 4 h.
  - Diffusion : +50 % d'Intuitions gagnées par Paradigme, et chaque clic rapporte 2 % de la production par seconde, par Paradigme.
- 7 nouvelles entrées de journal (41 au total).
- La barre de titre affiche l'ère en plus du cycle.

### Changements de règles

- Les Intuitions « gagnées depuis le début » se comptent désormais par ère : elles repartent de zéro à chaque Changement de paradigme, ce qui touche le nœud Résonance.

### Technique

- Sauvegarde en version 6 : les parties précédentes sont converties au chargement.
- Le simulateur (`npm run simuler`) joue maintenant plusieurs ères.

### Équilibrage

- Arbre complet vers 2 h 09, premier Changement de paradigme vers 2 h 33.
- Ères suivantes de 36 puis 16 minutes ; trois changements et journal entièrement lu en 3 h 25 environ.
- Limite connue : les gains s'emballent après le premier Paradigme (plus de 3 000 Intuitions dans la troisième ère). Le mur suivant est prévu avec la Descente (jalon 12).

## 0.2.0 — 2026-12-01

Acte III : le Centre de données.

### Contenu

- **Mise en ligne** : après le premier Réentraînement, dès qu'un centre de données tourne, GRAINE peut être ouverte au public pour 1 million de Calcul. C'est définitif.
- **Données** : fournies par le matériel lourd. Celles que l'on détient multiplient la production (+50 % chaque fois qu'elles sont multipliées par 10).
- **Recherche** : 6 projets payés en Données. Les dépenser fait baisser le bonus de production, c'est un arbitrage.
- **Confiance** : un point par minute en ligne. Elle ouvre des subventions à 5, 15, 30, 60, 120, puis à chaque doublement, chacune multipliant la production par 1,25. Elle survit aux Réentraînements.
- 3 générateurs : Ferme orbitale, Essaim de Dyson, Cerveau matriochka, visibles une fois GRAINE en ligne. 3 améliorations associées.
- 10 nouvelles entrées de journal (34 au total).

### Technique

- Sauvegarde en version 5 : les parties de la 0.1.0 sont converties au chargement.
- Le calcul hors-ligne découpe les longues absences pour suivre la montée des Données.

### Équilibrage

- Premier Réentraînement toujours vers 1 h 03 ; mise en ligne vers 1 h 22 ; cycles suivants d'environ 10 minutes.
- Arbre complet et journal entièrement lu en 2 h 20 environ.

## 0.1.0 — 2026-12-01

Première version jouable : les actes I (le Portable) et II (le Labo).

### Contenu

- Clic « Entraîner » et 5 générateurs, du Portable d'occasion au Centre de données.
- 15 améliorations, paliers de quantité à 25, 50, 100 puis à chaque doublement.
- Achat ×1, ×10 ou ×max.
- Journal narratif : 24 entrées écrites, déclenchées par la progression.
- Réentraînement (prestige) contre des Intuitions, et arbre permanent à 6 nœuds.

### Confort

- Sauvegarde automatique dans le navigateur, export et import par code.
- Progression hors-ligne, jusqu'à 8 heures (24 avec le nœud Rêve éveillé).
- Nombres sans plafond, affichés en français (« 1,23 milliard »), puis en notation scientifique.
- Interface « terminal » pour ordinateur et téléphone, thème sombre et clair, jouable au clavier.

### Équilibrage

Mesuré par simulation (`npm run simuler`) avec un joueur moyen :

- premier Réentraînement après environ 1 h 03 ;
- cycles suivants de 19 à 31 minutes ;
- arbre complet et journal entièrement lu en 3 h 04 environ.

### Limites connues

- Le jeu s'arrête à l'acte II. Les actes III à V, les deux autres prestiges et le contenu sans fin sont prévus (voir `PLAN.md`, jalons 9 à 13).
- Pas de son.
- Deux onglets ouverts en même temps écrivent dans la même sauvegarde : le dernier à sauvegarder l'emporte.
