## Arbre de jeu

- Au début de la partie, exactement **9 coups possibles** sont disponibles.
- À chaque tour suivant, le nombre de coups possibles vaut le nombre de cases vides restantes qui ne sont pas encore marquées.
- La longueur maximale d'une partie, mesurée en nombre de coups posés, est **9**.
- Une partie peut se terminer plus tôt lorsqu'un joueur aligne trois de ses symboles.
- Chaque partie ne contient jamais plus d'un vainqueur, et aucun coup n'est autorisé après une victoire ou une partie nulle.

## Résultat possible

- La partie peut se terminer par une **victoire de X**.
- La partie peut se terminer par une **victoire de O**.
- La partie peut se terminer par un **match nul** lorsque les neuf cases sont occupées sans alignement gagnant.

## Jeu parfait

- Avec des joueurs jouant parfaitement, la partie peut se terminer par un match nul.
- L'état initial n'est ni gagnant pour X ni gagnant pour O.

## Alignements

- Trois symboles identiques alignés horizontalement, verticalement ou en diagonale constituent une victoire.
- Chaque ligne, colonne ou diagonale gagnante doit être détectée indépendamment des autres cases du plateau.
- Un alignement déjà présent ne doit pas être modifié par l'ajout d'un symbole adverse sur une autre case.

## Effet des options

- Si une option impose que X commence, X doit placer le premier symbole.
- Si une option impose que O commence, O doit placer le premier symbole.
- Une option d'activation du changement de joueur doit alterner strictement X puis O, puis X, etc., à partir du joueur initial.
- Si une option désactive la possibilité de jouer dans une case déjà occupée, toute tentative sur cette case doit être rejetée et ne doit pas modifier le plateau.

## Vérifications minimales

- Après chaque coup valide, une seule case passe de vide au symbole du joueur courant.
- Le joueur courant change après un coup valide sauf si ce coup termine immédiatement la partie.
- Tous les états atteints depuis l'état initial doivent respecter l'alternance des joueurs et les limites du plateau 3 × 3.