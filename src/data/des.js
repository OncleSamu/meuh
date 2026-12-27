// Les jeux de dés du Trèfle d'or (1.286) : la table de craps et le yams. Ils se jouent dans le cercle, à côté du poker.
export const DES = { room: 'casinoCercle' };

// ---------------- le craps ----------------
// pay : [gain, pour mise]. once : jouée sur un seul lancer. off : au repos tant qu'aucun point n'est posé.
export const CRAPS = {
    passe: { name: 'Passe', pay: [1, 1], text: 'Gagne sur 7 ou 11, perd sur 2, 3 ou 12. Ensuite, le point doit sortir avant le 7.' },
    contre: { name: 'Contre', pay: [1, 1], text: 'L’inverse de la passe. Le 12 du premier lancer rend la mise.' },
    cotes: { name: 'Cotes', text: 'Derrière la passe, payées au vrai prix : la maison n’y gagne rien.' },
    champ: { name: 'Champ', pay: [1, 1], once: true, text: '3, 4, 9, 10 ou 11 au prochain lancer. Le 2 paie double, le 12 triple.' },
    n4: { name: 'Le 4', num: 4, pay: [9, 5], off: true },
    n5: { name: 'Le 5', num: 5, pay: [7, 5], off: true },
    n6: { name: 'Le 6', num: 6, pay: [7, 6], off: true },
    n8: { name: 'Le 8', num: 8, pay: [7, 6], off: true },
    n9: { name: 'Le 9', num: 9, pay: [7, 5], off: true },
    n10: { name: 'Le 10', num: 10, pay: [9, 5], off: true },
    d4: { name: 'Double 2', num: 4, pay: [7, 1] },
    d6: { name: 'Double 3', num: 6, pay: [9, 1] },
    d8: { name: 'Double 4', num: 8, pay: [9, 1] },
    d10: { name: 'Double 5', num: 10, pay: [7, 1] },
    sept: { name: 'Le 7', sums: [7], pay: [4, 1], once: true, text: 'Un 7 au prochain lancer.' },
    craps: { name: 'Craps', sums: [2, 3, 12], pay: [7, 1], once: true, text: '2, 3 ou 12 au prochain lancer.' },
    onze: { name: 'Le 11', sums: [11], pay: [15, 1], once: true, text: 'Un 11 au prochain lancer.' },
};
// les cotes paient ce que vaut vraiment le point ; au plus trois fois la mise de passe
export const TRUE_ODDS = { 4: [2, 1], 5: [3, 2], 6: [6, 5], 8: [6, 5], 9: [3, 2], 10: [2, 1] };
export const ODDS_TIMES = 3;
export const STICK = {
    open: ['Les dés sont à vous.', 'Nouveau lancer, faites vos jeux.'],
    first: 'Bienvenue au craps. Posez une plaque sur la passe, puis lancez.',
    roll: 'Les dés roulent…',
    point: 'Le point est {n}.',
    made: '{n}, le point est fait ! La passe gagne.',
    out: 'Sept. Les dés changent de main.',
    seven: 'Sept d’entrée, la passe gagne !',
    onze: 'Onze, la passe gagne !',
    craps: '{n}, craps. La passe perd.',
    again: '{n}. Le point est toujours {p}.',
};

// ---------------- le yams ----------------
// haut : la somme des dés du chiffre ; bas : les figures
export const YAMS = {
    uns: { name: 'As', face: 1, par: 2.1 },
    deux: { name: 'Deux', face: 2, par: 5.3 },
    trois: { name: 'Trois', face: 3, par: 8.6 },
    quatre: { name: 'Quatre', face: 4, par: 12.2 },
    cinq: { name: 'Cinq', face: 5, par: 15.7 },
    six: { name: 'Six', face: 6, par: 19.2 },
    brelan: { name: 'Brelan', par: 21.7, text: 'Trois dés pareils : la somme des cinq dés' },
    carre: { name: 'Carré', par: 13.1, text: 'Quatre dés pareils : la somme des cinq dés' },
    full: { name: 'Full', fix: 25, par: 22.6, text: 'Trois dés pareils et deux autres pareils' },
    petite: { name: 'Petite suite', fix: 30, par: 29.5, text: 'Quatre dés qui se suivent' },
    grande: { name: 'Grande suite', fix: 40, par: 32.7, text: 'Cinq dés qui se suivent' },
    yams: { name: 'Yams', fix: 50, par: 16.9, text: 'Cinq dés pareils' },
    chance: { name: 'Chance', par: 22, text: 'La somme des cinq dés' },
};
export const YAMS_BONUS = { from: 63, pts: 35 };
export const YAMS_TABLES = [
    { id: 0, name: 'La table du salon', stake: 100, grade: 0 },
    { id: 1, name: 'La table du cercle', stake: 500, grade: 1 },
    { id: 2, name: 'La grande table', stake: 2000, grade: 3 },
];
// la maison garde 5 % du pot ; une partie en vaut cinq sur la carte de membre, parce qu'elle est longue
export const YAMS_RULES = { rolls: 3, rivals: 2, rake: 0.05, games: 5 };
// Leur façon de jouer. wild : leurs erreurs de jugement ; love : la case qu'ils visent trop.
export const YAMSMEN = {
    marcel: { wild: 7, love: 'brelan', style: 'Marcel garde toujours ses brelans.', good: ['Belle prise !'], bad: ['Le filet est vide.'] },
    odette: { wild: 4, love: 'full', style: 'Odette joue depuis soixante ans, et elle compte juste.', good: ['Comme au bon vieux temps.'], bad: ['Ce n’est rien, mon petit.'] },
    gaston: { wild: 8, love: 'yams', style: 'Gaston ne pense qu’au yams.', good: ['C’est cuit à point !'], bad: ['Trop salé.'] },
    paul: { wild: 3.5, love: 'grande', style: 'Paul a calculé toutes les chances dans son cahier.', good: ['Comme prévu.'], bad: ['Une anomalie statistique.'] },
    morgane: { wild: 6, love: 'petite', style: 'Morgane suit les suites, comme les étoiles.', good: ['Cap tenu !'], bad: ['Vent contraire.'] },
    rose: { wild: 7, love: 'six', style: 'Rose aime les six : ils ont le plus de pétales.', good: ['Quel bouquet !'], bad: ['Fané.'] },
    hugues: { wild: 6.5, love: 'chance', style: 'Frère Hugues s’en remet à la chance.', good: ['Un petit miracle.'], bad: ['Patience et prière.'] },
    lucie: { wild: 4.5, love: 'carre', style: 'Lucie remplit sa grille au propre.', good: ['Très bien !'], bad: ['À revoir.'] },
};
