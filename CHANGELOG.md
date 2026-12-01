# Journal des versions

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
