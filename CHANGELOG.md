# Journal des versions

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
