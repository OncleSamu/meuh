// 1.217 : la crique aux Alizés, sur l'île : trois bêtes, leurs six produits, quatorze recettes et l'agrandissement.
// Les niveaux définitifs vivent dans data/levels.js ; ceux-ci servent de repère.

// id, nom, produit, prix, production (s), niveau, xp, second produit, croissance du petit (s), prénoms, gènes de base
export const COVE_BEASTS = [
    [
        'flamingo',
        'Flamant rose',
        'pinkFeather',
        9000,
        1250,
        44,
        19,
        'flamingoEgg',
        1000,
        ['Rosalie', 'Goyave', 'Échassine', 'Pamela', 'Corail', 'Alizé'],
        '3422322',
    ],
    [
        'coconutCrab',
        'Crabe de cocotier',
        'cocoFiber',
        12000,
        1350,
        48,
        21,
        'copra',
        1100,
        ['Pince-Mi', 'Pince-Moi', 'Casse-Noix', 'Coco', 'Bernard', 'Clac-Clac'],
        '2232233',
    ],
    [
        'pearlOyster',
        'Huître perlière',
        'nacre',
        18000,
        1500,
        54,
        24,
        'culturedPearl',
        1300,
        ['Margarita', 'Opaline', 'Nacrée', 'Sirène', 'Bijou', 'Ondine'],
        '4322213',
    ],
];

// id, nom, vente
export const COVE_PRODUCTS = [
    ['pinkFeather', 'Plume de flamant', 360],
    ['flamingoEgg', 'Œuf de flamant', 320],
    ['cocoFiber', 'Fibre de coco', 390],
    ['copra', 'Copra', 420],
    ['nacre', 'Nacre', 460],
    ['culturedPearl', 'Perle de culture', 780],
];
export const COVE_GOODS = COVE_PRODUCTS.map(p => p[0]);

// id, nom, machine, ingrédients, temps (s), niveau
export const COVE_RECIPES = [
    ['carnivalHat', 'Coiffe de carnaval', 'tailor', { pinkFeather: 3, cloth: 1 }, 420, 44],
    ['flamingoCustard', 'Crème renversée des îles', 'islandBakery', { flamingoEgg: 2, coconut: 1, sugar: 1 }, 340, 44],
    ['pinkBoa', 'Boa de plumes roses', 'tailor', { pinkFeather: 5 }, 480, 45],
    ['coveOmelette', 'Omelette de la crique', 'kitchen', { flamingoEgg: 2, shrimp: 2 }, 300, 46],
    ['cocoBrush', 'Brosse en fibre de coco', 'sawmill', { cocoFiber: 2, wood: 1 }, 320, 48],
    ['copraBiscuit', 'Sablés au copra', 'islandBakery', { copra: 2, flour: 2, sugar: 1 }, 360, 48],
    ['hammock', 'Hamac des îles', 'tailor', { cocoFiber: 4, cloth: 1 }, 520, 49],
    ['copraSoap', 'Savon au copra', 'soapworks', { copra: 2, tiare: 1 }, 380, 50],
    ['alizeCake', 'Gâteau des Alizés', 'islandBakery', { flamingoEgg: 2, copra: 1, flour: 2 }, 420, 51],
    ['nacreComb', 'Peigne de nacre', 'jewelry', { nacre: 2, tiare: 1 }, 400, 54],
    ['nacreBox', 'Coffret de nacre', 'sawmill', { nacre: 2, culturedPearl: 1, wood: 1 }, 420, 54],
    ['pearlNecklace', 'Collier de perles', 'jewelry', { culturedPearl: 2, nacre: 1 }, 560, 55],
    ['carnivalMask', 'Loup de carnaval', 'jewelry', { nacre: 1, pinkFeather: 2 }, 400, 56],
    ['nacreChimes', 'Carillon de nacre', 'sawmill', { nacre: 2, cocoFiber: 1, culturedPearl: 1 }, 440, 57],
];

export const COVE = {
    key: 96, // le numéro de « pré » de la crique (ferme : 0..19, oasis : 99, Grand Nord : 98, Asie : 97)
    project: 'ferry', // ouverte avec l'île : aucun chantier de plus
    name: 'La crique aux Alizés',
    cap: [12, 20], // places, puis la crique agrandie
    upCost: { coins: 90000, plank: 50, beam: 25 },
    pearlChance: 1 / 3, // une huître adulte à la crique : chance d'une perle de plus à chaque plongée au lagon
};
