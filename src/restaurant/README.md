# Restaurant — phase 1 expérimentale

Onglet autonome. Catalogue dérivé de RECIPES et ITEMS, moteur sans navigateur, interface dans ui.js.
Service d'entraînement uniquement : ingrédients virtuels, aucun gain, aucune modification de stock ou de sauvegarde de ferme. Carte, préférences et record conservés séparément dans localStorage (meuhRestaurantLab).
Les catégories et postes sont des heuristiques initiales à affiner recette par recette.
Carte de 1 à 6 recettes, trois clients simultanés, deux postes par type, quatre assiettes.
Retrait : supprimer les raccords dans main.js, ui/app.js, index.html, puis ce dossier, l'exception eslint.config.js, le test restaurant et la clé locale meuhRestaurantLab. La publication automatique reste indépendante du restaurant.

La scène arcade (scene.js) utilise les sprites du jeu, des équipements SVG originaux et le glisser-déposer tactile/souris, avec alternative par touches successives.
