// 1.292 : le pouvoir unique de chacune des 52 Légendaires et Secrètes. Ce que chacun fait est dans systems/tcg-clash.js :
// une Révélation agit une fois, quand la carte se retourne ; un Continu compte tant qu'elle est posée.
// Réglé avec tools/dev/check-tcg.mjs uniques.
const R = 'Révélation';
const K = 'Continu';
const p = (name, kind, short, text) => ({ name, kind, short, desc: `${kind} : ${text}` });

const POWERS = {
    // ---- Légendaires ----
    v23: p('Soupe du soir', R, '+2 aux cartes à 1', 'vos cartes à 1 énergie gagnent +2, sur les trois terrains.'),
    v40: p('Toujours plus grosse', K, '+3 par tour', 'gagne +3 à la fin de chaque tour, dès celui où elle est posée.'),
    t23: p('À la vôtre', R, '+6 si vous menez', 'gagne +6 si vous menez déjà sur un autre terrain.'),
    t40: p('Mise en cave', K, '+5 avant le tour 4', 'gagne +5 si elle est posée avant le dernier tour.'),
    h23: p('Sérénité', K, 'Aucun malus', 'vos cartes ne subissent aucun malus, sur les trois terrains, et il gagne +3.'),
    h40: p('Eau calme', K, 'Endort le terrain', 'la règle de ce terrain ne compte plus, pour personne, et il gagne +3.'),
    p23: p('Triple galop', K, '+2 par terrain', 'gagne +2 par terrain où vous avez une carte.'),
    p40: p('Grande parade', K, '+1 par carte', 'gagne +1 par autre carte à vous, sur les trois terrains.'),
    f32: p('Sève nouvelle', R, '+4 aux Potager', 'vos autres cartes Potager gagnent +4, sur les trois terrains.'),
    n32: p('Grands fonds', R, '−5 à la plus faible', 'la carte adverse la plus faible de ce terrain perd 5.'),
    a32: p('Tout le monde passe', K, '+1 par famille', 'gagne +1 par famille différente parmi vos cartes posées.'),
    g30: p('Double regard', R, 'Double une carte', 'double la puissance de départ de votre autre carte la plus forte ici.'),
    g31: p('Coup de chapeau', R, '−2 aux ennemis ici', 'chaque carte adverse de ce terrain perd 2.'),
    g32: p('Monument', K, '+3 aux alliés ici', 'vos autres cartes de ce terrain ont +3, même celles posées après elle.'),
    z30: p('Eau des terrasses', K, '+3 à droite', 'donne +3 à chaque terrain situé à sa droite.'),
    z31: p('Assemblage', K, '+2 par artisan', 'gagne +2 par autre carte Ateliers ou Village à vous, sur les trois terrains.'),
    z32: p('À l’ombre', K, '−1 aux ennemis', 'toutes les cartes adverses ont −1, sur les trois terrains.'),
    m30: p('Bons soins', R, '+2 aux plus faibles', 'votre carte la plus faible de chaque terrain gagne +2.'),
    m31: p('Relance', R, 'Rejoue un pouvoir', 'gagne +3, et rejoue la Révélation de votre dernière carte posée ici avant lui.'),
    m32: p('Bras chargés', R, 'Pioche, +1 Énergie', 'gagne +2, vous fait piocher une carte et vous donne +1 Énergie au tour suivant.'),
    c30: p('Deux voisins', K, '+6 si 2 alliés ici', 'gagne +6 si au moins deux autres de vos cartes sont ici.'),
    c31: p('Première moisson', R, '+6 si première', 'gagne +6 si c’est votre première carte sur ce terrain.'),
    c32: p('Couvée', K, '+4 avec un Élevage', 'avec une autre carte Élevage à vous ici, les deux gagnent +4.'),
    // ---- Secrètes ----
    v24: p('Veines d’or', R, 'Répare et +2', 'efface les malus de toutes vos cartes, et chacune gagne +2.'),
    v25: p('Clair de lune', R, '+7 où ça manque', 'donne +7 au terrain où vous avez le plus de retard.'),
    t24: p('Toute la ruche', K, '+2 par carte à 1', 'gagne +2 par carte à 1 énergie que vous avez posée.'),
    t25: p('Double récolte', R, '+2 Énergie, +4', 'gagne +4, et vous donne +2 Énergie au tour suivant.'),
    h24: p('Mandarine', K, '+6 si pas plus', 'gagne +6 si vous n’avez pas plus de cartes ici que l’adversaire.'),
    h25: p('Aurore boréale', R, '+3 aux deux autres', 'donne +3 à chacun des deux autres terrains.'),
    p24: p('Éventail', K, '+3 par paire', 'donne +3 à chaque terrain où vous avez au moins deux cartes.'),
    p25: p('Serre secrète', K, '+3 par place libre', 'gagne +3 par place encore libre de votre côté.'),
    f33: p('Jumelles', R, 'Un double à côté', 'pose sa jumelle, à 6 de puissance, sur un terrain voisin.'),
    f34: p('Vrilles', K, '+2 par voisine', 'gagne +2 par carte à vous sur les terrains voisins.'),
    f35: p('Nectar', R, '+2 aux plus fortes', 'votre carte la plus forte de chaque terrain gagne +2.'),
    n33: p('Lucioles', R, '+3, ou +9 si mené', 'gagne +3, ou +9 si l’adversaire mène sur ce terrain.'),
    n34: p('Coup de pince', R, 'Vole 3', 'prend 3 à la carte adverse la plus forte de ce terrain.'),
    n35: p('Strates', R, '+2 par carte ici', 'gagne +2 par carte déjà posée sur ce terrain, des deux côtés.'),
    a33: p('Valeur sûre', K, '+8 si mise doublée', 'gagne +4, ou +8 tant que la mise est doublée.'),
    a34: p('Accord parfait', K, '+7 si 3 familles', 'gagne +7 si vos cartes d’ici comptent trois familles différentes.'),
    a35: p('Distillation', R, 'Absorbe une carte', 'retire votre autre carte la plus faible d’ici, et gagne deux fois sa puissance.'),
    g33: p('Parade de nuit', R, '−3 aux voisins', 'chaque carte adverse des terrains voisins perd 3.'),
    g34: p('Galop polaire', R, '+3 par terrain perdu', 'gagne +3 par terrain où vous ne menez pas.'),
    g35: p('Toutes les saisons', R, '+2 tous terrains', 'donne +2 à vos trois terrains.'),
    z33: p('Brume rose', K, 'Bloque ici', 'les Révélations adverses ne font plus rien sur ce terrain, et il gagne +4.'),
    z34: p('Œufs de lune', R, 'Pond deux œufs', 'pond un œuf à 3 de puissance sur chacun des deux autres terrains.'),
    z35: p('Éclosion', R, '+4 partout, tour 4', 'au dernier tour, donne +4 à vos trois terrains.'),
    m33: p('Belle vitrine', K, '+2 par rareté', 'gagne +2 par rareté différente parmi vos autres cartes posées.'),
    m34: p('Souffle du drake', R, '−6 à la plus forte', 'la carte adverse la plus forte, sur les trois terrains, perd 6.'),
    m35: p('Inusable', K, 'Gagne l’égalité', 'gagne +4, et une égalité sur ce terrain vous revient.'),
    c33: p('Couleur du ciel', K, '+6 selon les lieux', 'gagne +6 si l’un des terrains ouverts favorise une famille.'),
    c34: p('Pas de côté', R, 'Pousse une carte', 'pousse la carte adverse la plus forte d’ici sur un terrain voisin, s’il y a de la place.'),
    c35: p('Dans le noir', K, 'Au moins 8 ici', 'chacune de vos cartes de ce terrain vaut au moins 8.'),
};

export const TCG_UNIQUES = Object.fromEntries(Object.entries(POWERS).map(([id, x]) => [id, { id: `u_${id}`, ...x, unique: true }]));
export const TCG_UNIQUE_COLORS = { L: '#b87400', S: '#d63384' };
