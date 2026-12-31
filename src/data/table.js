// 1.192 : La Table d'hôtes — grands menus gastronomiques (Entrée, Plat, Dessert + Boisson & Épicerie fine),
// convives attablés, thèmes culinaires du jour, souhaits d'honneur et Livre d'Or aux 5 Toques.

export let TABLE_LVL = 38;
export const setTABLE_LVL = v => (TABLE_LVL = v); // la ferme de métier (systems/ferme.js)

export const TABLE_CFG = {
    baseSec: 45 * 60, // 45 min de service
    minSec: 12 * 60,
    dailyBase: 3, // 3 services/jour (+1 avec La table d'hôtes du Domaine niv. 2+)
    baseGuests: 3, // 3 à 6 convives selon le Salon (+1 avec La table d'hôtes du Domaine niv. 1+)
    domainePay: [1, 1.15, 1.3, 1.5], // multiplicateur selon niveau de la dépendance Domaine « La table d'hôtes »
    domaineTime: [1, 0.9, 0.8, 0.7],
    basePayMult: 1.55, // valorisation gastronomique des plats dressés à table
    perGuestMult: 0.14, // +14 % par convive au-delà de 3
    toquePayMult: [1, 1.15, 1.35, 1.65, 2.0], // multiplicateur de paiement selon la note (1 à 5 Toques)
};

// Machines autorisées par service (les ingrédients de base non cuisinés sont filtrés dans systems/table.js)
export const TABLE_SLOTS = [
    {
        id: 'starter',
        name: 'Entrée',
        req: true,
        hint: 'Salades, soupes, fromages d’artisan, charcuterie, pains, vapeurs ou conserves fines',
        machines: ['deli', 'marmite', 'saloir', 'smokehouse', 'dairy', 'alpineDairy', 'steamer', 'cannery', 'bakery'],
        allowFromage: true,
    },
    {
        id: 'main',
        name: 'Plat principal',
        req: true,
        hint: 'Plats mijotés, poissons, pâtes, pizzas, galettes, tajines, woks ou plats du Nord',
        machines: ['kitchen', 'stove', 'fishmonger', 'pizzeria', 'pastaworks', 'crepery', 'tajine', 'taigaPot', 'wok', 'earthOven'],
    },
    {
        id: 'dessert',
        name: 'Dessert',
        req: true,
        hint: 'Tartes, gâteaux, glaces, wagashi, douceurs des contrées ou boîte de Confiserie',
        machines: ['pastry', 'icecream', 'confectionery', 'orientalSweets', 'islandBakery', 'tiledStove', 'wagashi', 'berryKettle'],
        allowConf: true,
    },
    {
        id: 'drink',
        name: 'Boisson (accord)',
        req: false,
        hint: 'Bouteille de la Cave, cuvée de Brasserie, boisson du Comptoir, vin, rhum ou jus',
        machines: ['counter', 'winery', 'brewery', 'still', 'rumDistillery', 'juiceBar', 'press'],
        allowCave: true,
        allowBeer: true,
    },
    {
        id: 'spice',
        name: 'Touche d’Épicerie fine',
        req: false,
        hint: 'Un pot d’Épicerie fine relève tout le menu (+20 % à +35 % et +1 Toque)',
        machines: [],
        allowEpicerie: true,
    },
];

// Produits intermédiaires ou non gastronomiques exclus des menus
export const TABLE_EXCLUDE = new Set([
    'paint',
    'ration',
    'feed',
    'flour',
    'sugar',
    'cornmeal',
    'starch',
    'brownSugar',
    'soySauce',
    'butter',
    'cream',
    'sauce',
    'peeledTomatoes',
    'coconutMilk',
    'coffeeBeans',
    'darkChoc',
    'milkChoc',
    'pasta',
    'caramel',
    'beetSyrup',
    'caneSyrup',
    'datePaste',
    'cocoaButter',
]);

// 1.278 : la contrée d'un plat. Les machines des terres lointaines ne cuisinent que des plats de chez elles…
export const TABLE_MACHINE_REGION = {
    islandBakery: 'island',
    rumDistillery: 'island',
    earthOven: 'oasis',
    tajine: 'oasis',
    orientalSweets: 'oasis',
    tiledStove: 'nord',
    taigaPot: 'nord',
    berryKettle: 'nord',
    wok: 'asie',
    steamer: 'asie',
    wagashi: 'asie',
};
// … les autres (Comptoir, Alambic, Poissonnerie…) suivent leurs ingrédients : une culture ou un produit ouvert par un chantier de là-bas,
export const TABLE_PROJECT_REGION = [
    ['asia', 'asie'],
    ['north', 'nord'],
    ['oasis', 'oasis'],
];
// et les poissons, que rien d'autre ne rattache à leurs eaux
export const TABLE_FISH_REGION = {
    koi: 'asie',
    unagi: 'asie',
    fugu: 'asie',
    sweetfish: 'asie',
    arcticChar: 'nord',
    arcticCod: 'nord',
    halibut: 'nord',
    kingCrab: 'nord',
};
export const TABLE_REGION_NAMES = { valley: 'Vallée', island: 'Île', oasis: 'Oasis', nord: 'Grand Nord', asie: 'Asie' };

// 6 thèmes gastronomiques en rotation quotidienne (filtrés aux contrées déjà ouvertes par le joueur)
export const TABLE_THEMES = [
    {
        id: 'valley',
        name: 'Terroir de la Vallée',
        mult: 1.45,
        txt: '2 plats de la vallée (cuisine, fromagerie, boulangerie, charcuterie, pâtisserie) → ×1,45',
    },
    {
        id: 'sea',
        name: 'Table des Embruns',
        mult: 1.45,
        txt: 'Un plat de poissonnerie, fumoir ou mer au menu → ×1,45',
    },
    {
        id: 'island',
        name: 'Escapade des Îles',
        mult: 1.5,
        region: 'island',
        txt: 'Au moins 1 spécialité de l’Île (plat, dessert, rhum ou jus) → ×1,5',
    },
    {
        id: 'oasis',
        name: 'Banquet de l’Oasis',
        mult: 1.5,
        region: 'oasis',
        txt: 'Au moins 1 spécialité de l’Oasis (tajine, four en terre, douceur ou thé) → ×1,5',
    },
    {
        id: 'nord',
        name: 'Veillée du Grand Nord',
        mult: 1.5,
        region: 'nord',
        txt: 'Au moins 1 spécialité du Grand Nord (taïga, poêle en faïence, baies) → ×1,5',
    },
    {
        id: 'asie',
        name: 'Saveurs d’Asie',
        mult: 1.55,
        region: 'asie',
        txt: 'Au moins 1 spécialité des Terres d’Asie (wok, vapeur, wagashi, saké ou thé) → ×1,55',
    },
];

// Souhaits d'Invité d'honneur / Critique gastronomique (filtrés selon les ateliers ouverts)
export const TABLE_WISHES = [
    { id: 'terroir', label: 'Un menu Accord Terroir ou Tour des Terroirs', mult: 1.35, bonusPts: 2, renom: 1 },
    { id: 'toques4', label: 'Un menu d’exception (4 Toques ou plus)', mult: 1.35, bonusPts: 2, renom: 1 },
    { id: 'cave', label: 'Une bouteille affinée de la Cave en accord', need: 'cave', mult: 1.4, bonusPts: 2, renom: 1 },
    { id: 'brew', label: 'Une bière, cidre, hydromel ou saké de Brasserie', need: 'brew', mult: 1.35, bonusPts: 2, renom: 1 },
    { id: 'conf', label: 'Une boîte de Confiserie maison en dessert', need: 'conf', mult: 1.35, bonusPts: 2, renom: 1 },
    { id: 'epicerie', label: 'Une touche d’Épicerie fine sur le menu', need: 'epicerie', mult: 1.35, bonusPts: 2, renom: 1 },
];

// 5 Toques permanentes du Livre d'Or (paliers réclamables, conservés au Prestige)
export const TABLE_TOQUES = [
    { n: 1, pts: 6, name: 'Table conviviale', permBonus: 0.1, coins: 80000, renom: 1 },
    { n: 2, pts: 18, name: 'Bonne adresse', permBonus: 0.2, coins: 220000, renom: 1 },
    { n: 3, pts: 40, name: 'Table réputée', permBonus: 0.3, coins: 550000, renom: 2 },
    { n: 4, pts: 75, name: 'Grande Maison', permBonus: 0.4, coins: 1200000, renom: 2, ruban: 1 },
    { n: 5, pts: 130, name: 'Table Légendaire', permBonus: 0.5, coins: 2500000, renom: 3 },
];
