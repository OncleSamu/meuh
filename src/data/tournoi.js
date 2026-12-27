// Le tournoi de poker de la semaine (1.284) : neuf joueurs, deux tables, une coupe.
export const TOURNOI = {
    // le tapis de départ de chacun ; ces jetons ne valent rien hors du tournoi
    stack: 1500,
    // les blindes montent toutes les tant de mains
    every: 4,
    blinds: [
        [10, 20], [15, 30], [25, 50], [50, 100], [75, 150], [100, 200], [150, 300], [200, 400], [300, 600], [500, 1000], [800, 1600], [1500, 3000],
    ],
    // plaques pour les trois premiers
    prizes: [4000, 2000, 1000],
    rivals: 8,
    log: 8,
    cup: 'casCoupe',
};
// Célestine, avant et après
export const TOURNOI_SAY = {
    open: 'Une seule coupe pour toute la salle. Personne ne garde ses jetons, sauf le dernier assis.',
    won: ['La coupe est à vous. Je fais graver votre nom.', 'Toute la vallée en parlera au marché.', 'Encore vous ! Je vais manquer de place sur la coupe.'],
    paid: 'Belle partie. Voici de quoi fêter ça.',
    out: 'Les cartes ne voulaient pas. Revenez lundi.',
};
