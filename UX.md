# L'UX de Meuh

Ce guide décrit le jeu tel qu'il est en 1.204, d'après son code et ses écrans. Il sert de référence pour tout changement visible.
Si le jeu et ce guide se contredisent, vérifier à l'écran, puis corriger le guide.

## 1. L'esprit

- Un jeu de ferme doux, en bois, papier et encre, dessiné à la main. Riche en contenu, jamais minimaliste.
- Pensé pour un téléphone tenu d'une main (390 px de large). Il doit tenir à 340 px et s'élargir sur ordinateur.
- Le contenu d'abord : ce qu'on vient faire est visible sans défiler. Les réglages et les explications passent après.
- On étend ce qui existe. Avant d'inventer un composant, chercher celui qui fait déjà ce travail (partie 4).

## 2. La structure

De haut en bas, toujours dans cet ordre :

1. **En-tête** : niveau, pièces, grange, menu. Il ne change jamais.
2. **Volets** de l'onglet (`TABS` dans `src/ui/app.js`), tous visibles d'un coup, avec le « ? » qui ouvre la page du guide (`HELP`).
3. **Onglets internes** si la page a plusieurs usages (`innerTabs()`), quatre de préférence. Pas de niveau supplémentaire, sauf dans Créations.
4. **La vue** : des cartes empilées, espacées de 10 px.
5. **Barre d'outils** au Champ, dans les Prés et dans les écrans de culture seulement.
6. **Cinq onglets** : Ferme, Animaux, Atelier, Village, Marché. Pas de sixième.

Où mettre une nouveauté : dans le volet qui traite déjà le sujet, puis dans un onglet interne, et en dernier recours dans un nouveau volet.
Un détail ou un choix s'ouvre dans un **tiroir** qui monte du bas (`defineSheet`), jamais dans une page à part.

Ordre dans une vue : l'état et l'action groupée, la recherche et les filtres, le contenu, les améliorations, l'aide.
Une page dépasse rarement trois hauteurs d'écran : au-delà, onglets internes, lignes courtes ou pages.

Sur grand écran (`body.wide`), le champ reste à gauche et l'onglet ouvert s'affiche à droite.

## 3. Couleurs, texte, formes

Utiliser les variables de `src/styles/00-base.css`, pas de nouvelle couleur en dur quand une variable existe.

| Rôle | Variable |
|---|---|
| Texte et contours | `--ink`, `--line` |
| Texte secondaire | `--ink-soft` |
| Papier des cartes | `--paper`, `--paper-l` |
| Bois (barres, boutons neutres) | `--wood`, `--wood-d`, `--wood-l`, `--wood-ll` |
| Produire, valider, prêt | `--leaf`, `--leaf-l`, `--leaf-d` |
| Argent, récompense, choix actif | `--gold`, `--gold-d` |
| Manque, danger, urgence | `--red`, `--red-l` |
| Eau, pêche | `--water`, `--blue-l` |

- Une seule police, Nunito, en gras : 700 pour le texte, 800 pour les boutons, 900 pour les titres et les chiffres.
- Tailles en `rem`, pour suivre le réglage de taille du texte : titre de tiroir 1.25, titre de carte 1, bouton 0.95 (petit 0.84), sous-titre 0.82, détail 0.72. Rien de nouveau sous 0.68.
- Contour d'encre de 2 à 3 px, coins arrondis (cartes 16 px, boutons 13 px, étiquettes en pilule), ombre pleine dessous. Un bouton s'enfonce quand on appuie.
- Un texte posé sur le ciel ou le paysage a toujours son propre fond.
- **Thème sombre** : `tools/dark.mjs` le fabrique à partir des styles clairs. Écrire le clair, vérifier le sombre, et ne retoucher `99-dark.css` que si le résultat est illisible.
- **Nuit et saisons** : tout paysage suit l'heure et la saison de la ferme, pas celles du téléphone.

## 4. Les composants

Presque tout est dans `src/ui/kit.js`. Ne pas réécrire à la main ce qu'il fabrique.

| Besoin | À utiliser |
|---|---|
| Bouton | `btn()` |
| Bloc : dessin, titre, sous-titre, action à droite | `card()` |
| Ligne qui mène ailleurs, interrupteur | `navRow()`, `toggle()` |
| Liste d'informations | `lines()` |
| Étiquette, coût, minuterie, jauge | `chip()`, `costRow()`, `timer()`, `bar()` |
| Titre de partie, liste vide | `section()`, `empty()` |
| Liste vide avec le bouton qui mène au bon écran | `emptyGo()` |
| Recherche ou filtre sans résultat, avec « Effacer la recherche » | `noHit()` dans `pager.js` |
| Verbe et nombre d'un bouton : « Récolter (4) » | `lab()` |
| Prochaine commande d'un atelier | `nextAsk()` |
| Bloc repliable | `foldCard()` dans `fold.js` |
| Recherche et tri | `listBar()` dans `pager.js` |
| Filtres, longues listes | `filterChips()`, `page()` dans `pager.js` |
| Icône | `ico([sorte, id])` dans `icons.js` |
| Achat important | `askBuy()` dans `sheets/askbuy.js` |
| Geste sans retour | `confirmTap()` dans `confirm.js` |
| Message bref, grand moment | `toast()`, `pushMoment()` |

### Boutons

| Couleur | Sens | Exemples |
|---|---|---|
| Vert | produire, récolter, livrer, acheter, valider | Récolter, Livrer, Construire |
| Or | recevoir ou gagner, et le coup de pouce | Réclamer, Encaisser, Vendre, Nourrir, Meilleur accord, Planifier |
| Bleu | l'eau | Arroser, Lancer la ligne |
| Rouge | sans retour | Recommencer à zéro |
| Neutre | tout le reste | Annuler, Épingler, Jeter |
| Discret (`ghost`) | défaire ou écarter, sans importance pour la partie | Vider, Retirer, Faire partir |

- L'action principale est à droite, ou sur toute la largeur. Annuler est à gauche et reste neutre.
- Un verbe court, puis le nombre concerné : « Tout récolter (4) ».
- Un prix se met dans le bouton, avec la pièce : « 50 [pièce] ».
- Une action impossible : bouton grisé si on voit pourquoi à côté, sinon une phrase d'état (`state-line`) qui dit quoi faire.
- Cible au doigt de 34 px de haut au moins, 44 si possible. Un petit dessin peut garder sa taille et recevoir une zone sensible plus large (voir `.sub-help::after`).

### Pastilles

- Rouge avec un chiffre : quelque chose presse ou attend d'être ramassé.
- Point doré : il y a à faire, sans urgence.
- Elles passent par `tabDot()` et les comptes de `src/ui/todo.js`.

### Listes

- Recherche dès qu'une liste dépasse une douzaine d'éléments. Elle ignore accents et majuscules, et se met dans son propre bloc, sinon le clavier se ferme.
- Une ligne par élément : dessin à gauche, nom et détail au milieu, un ou deux boutons à droite.
- Au-delà d'une quinzaine d'éléments, `page(clé, liste, pas, { foot: true })` : 12 lignes ou 15 vignettes par page, les numéros sous la liste. Ne jamais couper une liste sans le dire (`slice`).
- Ce qui reste à découvrir se compte (« Encore 12 à trouver »), au lieu de remplir des lignes de « ? ».

### Pages longues

- Un seul sujet par onglet interne. Les terres lointaines ont toutes les mêmes : cultures, verger, bêtes, transport (`v-isle`, `v-oasis`, `v-nord`, `v-asie`). Un raccourci vise la terre et l'onglet : `farm/island#nord-trade`.
- Ce qu'on règle rarement (bonus, explications, seconde activité) se replie avec `foldCard()` : une ligne avec son résumé.
- Les ateliers de création suivent `src/ui/studio.js` : la création reste en haut, les étapes en dessous, une à la fois.
- Un choix à faire en plusieurs temps montre un temps à la fois (paquet : les produits, puis la qualité et la boîte).
- Une information n'apparaît qu'une fois par écran. L'élément choisi a sa fiche, la liste montre les autres.
- Les styles communs de cette mise au propre sont dans `src/styles/97-epure.css`.

## 5. Les gestes

- Appui court : l'action évidente. Appui long : la fiche du produit, ou répéter le geste (remplir une file, frapper un arbre).
- Un geste répété souvent mérite un « Tout … ». Il ne touche jamais aux produits verrouillés ni à ceux gardés pour une commande ou un plan.
- Un tiroir se ferme par la croix, le fond, un glissement vers le bas, Échap ou le bouton retour du téléphone. `sheets.js` s'en charge.
- Suppression : le premier appui change le libellé (« Touchez encore pour supprimer »), le second valide.
- Un grand moment est réservé aux vraies étapes (niveau, amitié, rénovation). Le reste est un message bref.
- Rien ne bouge sous le doigt : un bouton garde sa place et sa taille quand son état change.
- « Animations réduites » (`html.calm`) coupe toute nouvelle animation. Une animation sans fin n'utilise que `transform` et `opacity`.

## 6. Les mots

- Le jeu **vouvoie**. Seuls les personnages et le tutoriel peuvent tutoyer.
- Des phrases courtes et concrètes, avec des mots de ferme. On dit ce qui se passe et ce qu'on y gagne.
- **Pas de texte « IA »** : pas de superlatif (« ultra-soigné », « irrésistible »), pas de vocabulaire technique (« SVG », « HD », « 2.0 »), pas de tiret cadratin pour relier deux idées, pas de Majuscules À Chaque Mot.
- **Pas d'emoji** : une image est un dessin du jeu, avec `ico()`. Les signes ★, ♥ et ✓ existent déjà comme caractères ; préférer un dessin pour tout ajout.
- Dire ce qui manque et comment l'obtenir : « Il manque 14 laits », avec « Y aller ».
- Verrou : « S'ouvre au niveau 36 », ou « niv. 36 » quand la place manque.
- Liste vide : une phrase qui dit quoi faire pour la remplir.
- Nombres par `fmt()`, durées par `formatDuration()`, pourcentages par `pct()` (« 25 % », avec l'espace). Pluriels accordés.
- Apostrophe courbe (’). Les espaces insécables sont posées toutes seules par `typo.js`.
- Une astuce (`hint()`) se ferme d'un appui. Les explications longues vont dans le guide du fermier.

Un même mot pour un même geste : **Récolter** (plantes, créations), **Ramasser** (bêtes, paniers), **Récupérer** (machines, résultats), **Réclamer** (récompenses, paliers), **Encaisser** (argent), **Livrer** (commandes).

## 7. Les dessins

- Tout est en SVG écrit dans `src/art`, avec les outils de `kit.js` (`P`, `C`, `E`, `R`, `L`, `F`, `HL`, `SHADOW`). Aucune image externe.
- Cadre de 64 × 64 pour les objets. Contour `#3a2618`, environ 2 à 2,5, bouts et angles ronds.
- Volume en aplats : une couleur, une ombre plus foncée, un reflet blanc en haut à gauche, une ombre douce au sol.
- On reconnaît l'objet à la taille d'une icône (24 px), et deux produits voisins ne se confondent pas : la silhouette compte plus que le détail.
- Partir du dessin existant le plus proche. Un dessin chargé plus tard remplace le précédent : vérifier l'ordre dans `src/art/index.js`.
- **Planche avant et après montrée à Samuel, et son accord, avant tout push.**

## 8. Avant de proposer un changement

- [ ] L'écran a été comparé à deux écrans voisins : mêmes composants, mêmes couleurs de boutons, mêmes mots.
- [ ] Vu en clair et en sombre, à 390 et 340 px, et sur grand écran.
- [ ] Vu avec beaucoup de contenu, avec rien, et verrouillé.
- [ ] Rien n'est coupé ni illisible, et le premier contenu utile se voit sans défiler.
- [ ] Textes relus : vouvoiement, pas d'emoji, pas de texte « IA ».
- [ ] Sprites validés par Samuel.
- [ ] Guide du fermier, notes de version et liste des niveaux à jour (voir `ARCHITECTURE.md`).

Une ferme de test complète : `node tools/dev/fullsave.mjs sortie.json`, puis Réglages › Copies › Importer.

## 9. Ce que Samuel a refusé

- La refonte isométrique (« ultra minimaliste, on a l'impression d'y perdre beaucoup ») et Meuh 2.
- « La ville » et sa carte : les habitants restent dans Villageois.
- Des boutons d'un autre style que ceux du jeu (les anciens −10, −, +, +10 du plan).
- « Servir tout le monde » au camping, les soins groupés des enfants et le plan depuis une commande lors de l'audit 1.135. Certains gestes proches ont été ajoutés depuis : demander avant d'aller plus loin.

## 10. Écarts connus, à ne pas recopier

Relevés en 1.203, corrigés pour la plupart de 1.204 à 1.211. Retirer la ligne quand c'est corrigé.

- Textes sous 0.68 rem : les volets de l'Atelier et de Créations sur petit téléphone.
