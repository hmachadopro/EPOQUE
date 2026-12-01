# Journal des versions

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
