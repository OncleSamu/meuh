// La carte blanche : une terre inconnue par semaine, explorée case par case avec ce qu'on a cuisiné.
import { ISLAND } from './island.js';

export const BLANCHE = {
    lvl: ISLAND.lvl, // avec le volet Voyages
    N: 9, // cases par côté
    walk: 8, // les pas du départ, sans rien manger
    away: 19, // la merveille est au moins à tant de pas
    bag: 4, // places dans le sac
    easy: 5, // cases faciles après un plat
    see: 2, // portée du regard après une boisson
    far: 3, // portée depuis un belvédère
    pay: { coffre: 0.7, merveille: 4, carte: 3 }, // en part d'une commande du tableau
    xp: 0.16,
    nameMax: 24,
};

// cost : les pas qu'il faut pour entrer dans une case
export const LANDS = {
    P: { name: 'La prairie', cost: 1 },
    F: { name: 'La forêt', cost: 2 },
    H: { name: 'La colline', cost: 2 },
    S: { name: 'Le marais', cost: 3 },
    M: { name: 'La montagne', cost: 3 },
    G: { name: 'Le gué', cost: 2 },
    W: { name: 'La rivière', cost: 1 }, // seulement avec la barque
};

// Ce que chaque sorte de provision fait en chemin
export const FOODS = {
    pain: {
        name: 'Pains et douceurs',
        one: 'un pain ou une douceur',
        steps: 7,
        text: 'pour marcher longtemps',
        by: ['bakery', 'pastry', 'islandBakery', 'earthOven', 'tiledStove', 'crepery', 'pizzeria', 'wagashi', 'orientalSweets', 'confectionery'],
    },
    plat: {
        name: 'Plats',
        one: 'un plat',
        steps: 3,
        text: 'les 5 cases suivantes ne demandent qu’un pas',
        by: ['kitchen', 'marmite', 'stove', 'tajine', 'taigaPot', 'wok', 'pastaworks', 'steamer', 'fishmonger', 'smokehouse', 'deli'],
    },
    boisson: {
        name: 'Boissons',
        one: 'une boisson',
        steps: 2,
        text: 'le temps de la boire, on voit à deux cases à la ronde',
        by: ['press', 'juiceBar', 'counter'],
    },
};
// une recette plus avancée tient mieux au corps : un pas de plus à partir de ces niveaux
export const FOOD_TIERS = [30, 65];

// Les gens qu'on croise : ce qu'ils aimeraient, ce qu'ils offrent
export const MEETS = {
    berger: {
        name: 'Anselme, le berger',
        look: 'berger',
        wants: 'plat',
        ask: 'Trois jours que je mange du pain sec. Si vous avez un plat dans votre sac, je vous dis où dorment les vieux coffres.',
        thanks: 'Que c’est bon ! Les coffres, je vous les marque sur la carte.',
    },
    passeuse: {
        name: 'Maëlle, la passeuse',
        look: 'passeuse',
        wants: 'pain',
        ask: 'Ma barque pour un pain ou une douceur ? Vous pourrez passer la rivière où vous voulez.',
        thanks: 'Marché conclu, la barque est à vous. Une case de rivière ne vous demandera qu’un pas.',
    },
};

export const WONDERS = {
    chene: { name: 'Le chêne creux', text: 'Si large qu’une vache y dormirait.' },
    cascade: { name: 'La grande cascade', text: 'On l’entend bien avant de la voir.' },
    pierres: { name: 'Les pierres levées', text: 'Personne ne sait qui les a dressées là.' },
    epave: { name: 'Le bateau échoué', text: 'Et la mer est à des lieues d’ici.' },
    moulin: { name: 'Le moulin oublié', text: 'Ses ailes tournent encore quand le vent se lève.' },
    source: { name: 'La source chaude', text: 'L’eau fume, même en plein hiver.' },
};

// Les terres : leurs couleurs, leurs merveilles, les terrains qu'on y croise le plus, des idées de noms
export const REGIONS = [
    { id: 'val', wonders: ['chene', 'moulin'], more: 'F', names: ['Le val des Fougères', 'Le bois Dormant', 'La combe verte'] },
    { id: 'lande', wonders: ['pierres', 'epave'], more: 'S', names: ['La lande aux Courlis', 'Les bruyères du Bout', 'Le pays mauve'] },
    { id: 'cimes', wonders: ['cascade', 'source'], more: 'M', names: ['Les cimes blanches', 'Le col du Matin', 'La vallée haute'] },
];

export const FORAGE = {
    P: ['honey', 'lavender', 'strawberry', 'sunflower'],
    F: ['wood', 'hazelnut', 'chestnut', 'resin'],
    H: ['stone', 'coal', 'quartz'],
    S: ['resin', 'peas', 'mint'],
    M: ['quartz', 'amethyst', 'ironOre'],
};
