// 1.200 : Le Grand Domaine Viticole — Vignoble par terroirs, âge des vignes, vendanges,
// assemblage jusqu'à 3 composantes avec dosage %, vinification, fûts, Studio Bouteille & Étiquette SVG,
// Œnothèque permanente et 18 Grands Crus.

export let DOMWINE_LVL = 26; // 1.267 : juste après le domaine (25 avant ; une partie qui l’avait ouvert le garde, lvKeep.domwine)
export const setDOMWINE_LVL = v => (DOMWINE_LVL = v); // la ferme de métier (systems/ferme.js)
export const DOMWINE_BATCH = 4; // 4 bouteilles par cuvée (2 pour un Magnum)
export const DOMWINE_MAX_CREATIONS = 32;
export const DOMWINE_CARE_REDUCE = 0.15; // -15 % de temps restant au geste du chai

// 5 terroirs viticoles du Coteau du Domaine (parcelles dédiées)
export const VINE_TERROIRS = [
    {
        id: 'calcaire',
        name: 'Coteau Calcaire',
        short: 'Calcaire',
        lvl: 25,
        cost: 0,
        mats: null,
        desc: 'Sols blancs minéraux : fraîcheur ciselée, tension et finesse aromatique.',
        col: '#d9d4c2',
        grapeCol: '#a8cf60',
        grapeName: 'Raisin Calcaire',
        growSec: 20 * 60, // 20 min pour maturité
        yieldBase: 5,
        axes: { body: 1, fruit: 2, fresh: 4, oak: 1 },
        favFamilies: ['white', 'champagne'],
    },
    {
        id: 'argile',
        name: 'Pente Argilo-Sableuse',
        short: 'Argile',
        lvl: 25,
        cost: 18000,
        mats: { wood: 25, stone: 15 },
        desc: 'Terres souples et généreuses : fruité gourmand, rondeur et velouté.',
        col: '#c48f60',
        grapeCol: '#7b2848',
        grapeName: 'Raisin d’Argile',
        growSec: 22 * 60,
        yieldBase: 6,
        axes: { body: 2, fruit: 4, fresh: 2, oak: 1 },
        favFamilies: ['red', 'rose'],
    },
    {
        id: 'galets',
        name: 'Terrasse de Galets',
        short: 'Galets',
        lvl: 35,
        cost: 65000,
        mats: { stone: 40, plank: 15 },
        desc: 'Galets roulés qui restituent la chaleur la nuit : rouges amples et charpentés.',
        col: '#968b7c',
        grapeCol: '#4c1430',
        grapeName: 'Raisin des Galets',
        growSec: 26 * 60,
        yieldBase: 5,
        axes: { body: 4, fruit: 3, fresh: 1, oak: 2 },
        favFamilies: ['red', 'mutated'],
    },
    {
        id: 'altitude',
        name: 'Clos d’Altitude',
        short: 'Altitude',
        lvl: 50,
        cost: 180000,
        mats: { beam: 12, stone: 50 },
        desc: 'Vignes perchées aux nuits fraîches : vivacité cristalline et vendanges tardives.',
        col: '#8fa89b',
        grapeCol: '#d9c452',
        grapeName: 'Raisin d’Altitude',
        growSec: 30 * 60,
        yieldBase: 4,
        axes: { body: 2, fruit: 3, fresh: 4, oak: 2 },
        favFamilies: ['champagne', 'sweet', 'white'],
    },
    {
        id: 'volcan',
        name: 'Terre Volcanique',
        short: 'Volcan',
        lvl: 70,
        cost: 550000,
        mats: { beam: 20, ironIngot: 12 },
        desc: 'Basalte noir riche en minéraux rares : un goût fumé rare.',
        col: '#58535c',
        grapeCol: '#38102b',
        grapeName: 'Raisin Volcanique',
        growSec: 34 * 60,
        yieldBase: 4,
        axes: { body: 4, fruit: 2, fresh: 3, oak: 4 },
        favFamilies: ['red', 'sweet', 'mutated'],
    },
];
export const VINE_TERROIR_BY_ID = Object.fromEntries(VINE_TERROIRS.map(t => [t.id, t]));

// Âge des vignes par parcelle (selon le nombre de vendanges réalisées sur la parcelle)
export const VINE_AGES = [
    { min: 0, name: 'Jeunes vignes', mult: 1.0, qBonus: 0 },
    { min: 5, name: 'Vignes matures', mult: 1.12, qBonus: 0.15 },
    { min: 15, name: 'Vieilles vignes', mult: 1.26, qBonus: 0.35 },
    { min: 35, name: 'Vignes centenaires', mult: 1.42, qBonus: 0.6 },
];

// 3 stades de vendange (le joueur choisit quand cueillir sur une parcelle mûre)
export const HARVEST_STAGES = [
    {
        id: 'precoce',
        name: 'Vendange précoce',
        short: 'Précoce',
        desc: 'Baies vives et tendues : parfait pour blancs secs et champagnes.',
        pct: 0.72, // disponible dès 72 % de maturation
        mult: 1.04,
        axes: { body: -1, fruit: 0, fresh: 2, oak: 0 },
    },
    {
        id: 'maturite',
        name: 'Pleine maturité',
        short: 'Maturité',
        desc: 'Équilibre idéal sucre-acidité pour tous les grands vins.',
        pct: 1.0,
        mult: 1.12,
        axes: { body: 1, fruit: 1, fresh: 1, oak: 0 },
    },
    {
        id: 'tardive',
        name: 'Vendanges tardives',
        short: 'Tardive',
        desc: 'Raisins passerillés sur souche : concentration rare pour liquoreux et gardes.',
        pct: 1.38, // attendre 38 % de temps en plus après maturité
        mult: 1.28,
        axes: { body: 2, fruit: 2, fresh: -1, oak: 1 },
    },
];
export const HARVEST_STAGE_BY_ID = Object.fromEntries(HARVEST_STAGES.map(s => [s.id, s]));

// 6 familles de vins personnalisés
export const WINE_FAMILIES = [
    {
        id: 'red',
        name: 'Rouge de garde',
        short: 'Rouge',
        caveFam: 'wine',
        wineCol: '#6d1326',
        wineHi: '#a6263f',
        basePrice: 460,
        time: 26 * 60,
        target: { body: 4, fruit: 3, fresh: 2, oak: 3 },
        defaultBottle: 'bordelaise',
        defaultGlass: 'antique',
        defaultSeal: 'cireRouge',
    },
    {
        id: 'white',
        name: 'Blanc sec',
        short: 'Blanc',
        caveFam: 'wine',
        wineCol: '#eed472',
        wineHi: '#fff0ad',
        basePrice: 420,
        time: 22 * 60,
        target: { body: 2, fruit: 3, fresh: 4, oak: 2 },
        defaultBottle: 'bourguignonne',
        defaultGlass: 'emeraude',
        defaultSeal: 'capsule',
    },
    {
        id: 'rose',
        name: 'Rosé de saignée',
        short: 'Rosé',
        caveFam: 'wine',
        wineCol: '#ee8da4',
        wineHi: '#ffc2d1',
        basePrice: 390,
        time: 18 * 60,
        target: { body: 1, fruit: 4, fresh: 4, oak: 1 },
        defaultBottle: 'alsace',
        defaultGlass: 'clair',
        defaultSeal: 'capsule',
    },
    {
        id: 'champagne',
        name: 'Champagne et Bulles',
        short: 'Bulles',
        caveFam: 'champagne',
        wineCol: '#f5dc78',
        wineHi: '#fff6c7',
        basePrice: 580,
        time: 32 * 60,
        target: { body: 2, fruit: 3, fresh: 4, oak: 2 },
        defaultBottle: 'champenoise',
        defaultGlass: 'emeraude',
        defaultSeal: 'muselet',
    },
    {
        id: 'sweet',
        name: 'Liquoreux et Paille',
        short: 'Liquoreux',
        caveFam: 'wine',
        wineCol: '#d99622',
        wineHi: '#ffcf6e',
        basePrice: 560,
        time: 30 * 60,
        target: { body: 4, fruit: 4, fresh: 2, oak: 3 },
        defaultBottle: 'clavelin',
        defaultGlass: 'clair',
        defaultSeal: 'cireOr',
    },
    {
        id: 'mutated',
        name: 'Vin muté et Réserve',
        short: 'Muté',
        caveFam: 'wine',
        wineCol: '#4f0f1f',
        wineHi: '#8a233b',
        basePrice: 600,
        time: 34 * 60,
        target: { body: 4, fruit: 3, fresh: 1, oak: 4 },
        defaultBottle: 'bordelaise',
        defaultGlass: 'noir',
        defaultSeal: 'cireNoire',
    },
];
export const WINE_FAMILY_BY_ID = Object.fromEntries(WINE_FAMILIES.map(f => [f.id, f]));

// Touches de terroir optionnelles (3e note ou infusion de cuvée spéciale — 100 % valides dans ITEMS)
export const WINE_TOUCHES = [
    { id: 'cherry', name: 'Cerise noire', region: 'ferme', mult: 1.08, axes: { body: 1, fruit: 2, fresh: 0, oak: 0 } },
    { id: 'blackberry', name: 'Mûre sauvage', region: 'ferme', mult: 1.08, axes: { body: 1, fruit: 2, fresh: 0, oak: 0 } },
    { id: 'raspberry', name: 'Framboise', region: 'ferme', mult: 1.08, axes: { body: 0, fruit: 2, fresh: 1, oak: 0 } },
    { id: 'fig', name: 'Figue confite', region: 'ferme', mult: 1.12, axes: { body: 2, fruit: 1, fresh: 0, oak: 1 } },
    { id: 'peach', name: 'Pêche de vigne', region: 'ferme', mult: 1.1, axes: { body: 0, fruit: 2, fresh: 1, oak: 0 } },
    { id: 'honey', name: 'Miel de fleur', region: 'ferme', mult: 1.12, axes: { body: 1, fruit: 1, fresh: 0, oak: 1 } },
    { id: 'lavender', name: 'Fleur de lavande', region: 'ferme', mult: 1.1, axes: { body: 0, fruit: 1, fresh: 2, oak: 0 } },
    { id: 'yuzu', name: 'Zeste de yuzu', region: 'asie', mult: 1.18, axes: { body: 0, fruit: 1, fresh: 3, oak: 0 } },
    { id: 'saffron', name: 'Safran d’or', region: 'oasis', mult: 1.2, axes: { body: 1, fruit: 1, fresh: 0, oak: 2 } },
    { id: 'cinnamon', name: 'Cannelle douce', region: 'ile', mult: 1.15, axes: { body: 1, fruit: 0, fresh: 0, oak: 2 } },
];
export const WINE_TOUCH_BY_ID = Object.fromEntries(WINE_TOUCHES.map(t => [t.id, t]));

// 4 méthodes de vinification
export const WINE_METHODS = [
    { id: 'direct', name: 'Pressurage direct', short: 'Direct', desc: 'Pureté du jus et éclat du fruit.', mult: 1.0, timeMult: 1.0, axes: { body: 0, fruit: 1, fresh: 2, oak: 0 } },
    { id: 'maceration', name: 'Macération longue', short: 'Macération', desc: 'Extraction profonde des tanins et de la couleur.', mult: 1.14, timeMult: 1.2, axes: { body: 2, fruit: 1, fresh: 0, oak: 1 } },
    { id: 'lattes', name: 'Méthode traditionnelle', short: 'Sur lattes', desc: 'Prise de mousse fine en bouteille.', mult: 1.22, timeMult: 1.25, axes: { body: 0, fruit: 1, fresh: 2, oak: 1 } },
    { id: 'passerillage', name: 'Passerillage sur paille', short: 'Sur paille', desc: 'Séchage lent des grappes pour un nectar concentré.', mult: 1.26, timeMult: 1.3, axes: { body: 2, fruit: 2, fresh: -1, oak: 1 } },
];
export const WINE_METHOD_BY_ID = Object.fromEntries(WINE_METHODS.map(m => [m.id, m]));

// 5 contenants d'élevage au chai
export const WINE_VESSELS = [
    { id: 'inox', name: 'Cuve inox', short: 'Inox', desc: 'Fruité pur et fraîcheur nette, élevage rapide.', needWork: 0, mult: 1.0, timeMult: 0.9, axes: { body: 0, fruit: 2, fresh: 2, oak: 0 } },
    { id: 'oak', name: 'Barrique de chêne', short: 'Chêne', desc: 'Boisé noble, vanillé et grande aptitude de garde.', needWork: 0, mult: 1.18, timeMult: 1.15, axes: { body: 2, fruit: 0, fresh: 0, oak: 3 } },
    { id: 'acacia', name: 'Fût d’acacia', short: 'Acacia', desc: 'Touches florales, miel blanc et finesse soyeuse.', needWork: 0, mult: 1.16, timeMult: 1.1, axes: { body: 1, fruit: 2, fresh: 1, oak: 2 } },
    { id: 'amphora', name: 'Amphore en terre', short: 'Amphore', desc: 'Micro-oxygénation minérale sans masquer le terroir.', needWork: 1, mult: 1.26, timeMult: 1.2, axes: { body: 1, fruit: 2, fresh: 2, oak: 2 } },
    { id: 'foudre', name: 'Foudre centenaire', short: 'Foudre', desc: 'Élevage majestueux de château pour cuvées de légende.', needWork: 2, mult: 1.36, timeMult: 1.3, axes: { body: 3, fruit: 1, fresh: 1, oak: 3 } },
];
export const WINE_VESSEL_BY_ID = Object.fromEntries(WINE_VESSELS.map(v => [v.id, v]));

// 3 chauffes du fût (utiles sur chêne, acacia et foudre)
export const WINE_TOASTS = [
    { id: 'light', name: 'Chauffe légère', short: 'Légère', mult: 1.0, axes: { body: 0, fruit: 1, fresh: 1, oak: 0 } },
    { id: 'medium', name: 'Chauffe moyenne', short: 'Moyenne', mult: 1.06, axes: { body: 1, fruit: 0, fresh: 0, oak: 1 } },
    { id: 'strong', name: 'Chauffe forte', short: 'Forte', mult: 1.12, axes: { body: 2, fruit: 0, fresh: -1, oak: 2 } },
];
export const WINE_TOAST_BY_ID = Object.fromEntries(WINE_TOASTS.map(t => [t.id, t]));

// ---- Studio Bouteille & Étiquette Héraldique SVG ----
export const BOTTLE_SHAPES = [
    { id: 'bordelaise', name: 'Bordelaise', sub: 'Épaules hautes classiques', mult: 1.0, batch: 4 },
    { id: 'bourguignonne', name: 'Bourguignonne', sub: 'Épaules douces et galbées', mult: 1.02, batch: 4 },
    { id: 'champenoise', name: 'Champenoise', sub: 'Verre épais d’effervescent', mult: 1.05, batch: 4 },
    { id: 'alsace', name: 'Flûte élancée', sub: 'Silhouette fine et haute', mult: 1.02, batch: 4 },
    { id: 'clavelin', name: 'Clavelin', sub: 'Flacon trapu de garde', mult: 1.06, batch: 4 },
    { id: 'magnum', name: 'Magnum (1,5 L)', sub: 'Format prestige d’enchères (2 bouteilles)', mult: 2.25, batch: 2 },
];
export const BOTTLE_SHAPE_BY_ID = Object.fromEntries(BOTTLE_SHAPES.map(b => [b.id, b]));

export const BOTTLE_GLASSES = [
    { id: 'antique', name: 'Vert antique', fill: '#264429', shade: '#172c1a', hi: '#78a67c', clear: false },
    { id: 'emeraude', name: 'Vert émeraude', fill: '#2c6844', shade: '#1b442b', hi: '#8ed1a4', clear: false },
    { id: 'clair', name: 'Cristal clair', fill: '#eef4ef', shade: '#d4e0d8', hi: '#ffffff', clear: true },
    { id: 'ambre', name: 'Verre ambré', fill: '#8a5d24', shade: '#5c3b12', hi: '#e6be78', clear: false },
    { id: 'noir', name: 'Noir de gala', fill: '#242126', shade: '#121014', hi: '#7a7482', clear: false },
];
export const BOTTLE_GLASS_BY_ID = Object.fromEntries(BOTTLE_GLASSES.map(g => [g.id, g]));

export const BOTTLE_SEALS = [
    { id: 'capsule', name: 'Capsule classique', col: '#9b2934', dark: '#63151e', wax: false },
    { id: 'cireRouge', name: 'Cire rouge coulée', col: '#a81e2c', dark: '#6b0f19', wax: true },
    { id: 'cireOr', name: 'Cire dorée coulée', col: '#dfad32', dark: '#9c7112', wax: true },
    { id: 'cireNoire', name: 'Cire noire coulée', col: '#2c282b', dark: '#141214', wax: true },
    { id: 'cireVerte', name: 'Cire émeraude', col: '#2b7345', dark: '#174528', wax: true },
    { id: 'muselet', name: 'Coiffe et muselet or', col: '#efc248', dark: '#a67d18', foil: true },
];
export const BOTTLE_SEAL_BY_ID = Object.fromEntries(BOTTLE_SEALS.map(s => [s.id, s]));

export const LABEL_SHAPES = [
    { id: 'classique', name: 'Classique' },
    { id: 'ecusson', name: 'Écusson' },
    { id: 'arche', name: 'Arche château' },
    { id: 'moderne', name: 'Bandeau moderne' },
];
export const LABEL_SHAPE_BY_ID = Object.fromEntries(LABEL_SHAPES.map(l => [l.id, l]));

export const LABEL_PAPERS = [
    { id: 'creme', name: 'Crème vergé', bg: '#fbf3e0', border: '#9c7a42', ink: '#3a2618', sub: '#7a5934', accent: '#9e2836' },
    { id: 'velours', name: 'Noir velours', bg: '#241e1d', border: '#e3b94f', ink: '#fdf3d6', sub: '#d8be84', accent: '#f0c44d' },
    { id: 'parchemin', name: 'Parchemin ancien', bg: '#ebd5ac', border: '#6e4a24', ink: '#3a2412', sub: '#6b4724', accent: '#7c2b22' },
    { id: 'dore', name: 'Or impérial', bg: '#fce8a6', border: '#9c6e12', ink: '#3a2410', sub: '#754e12', accent: '#8e2430' },
];
export const LABEL_PAPER_BY_ID = Object.fromEntries(LABEL_PAPERS.map(p => [p.id, p]));

export const LABEL_CRESTS = [
    { id: 'grappe', name: 'Grappe royale' },
    { id: 'chateau', name: 'Château' },
    { id: 'soleil', name: 'Soleil d’or' },
    { id: 'couronne', name: 'Couronne' },
    { id: 'cerf', name: 'Cerf du clos' },
    { id: 'colline', name: 'Coteau' },
    { id: 'etoile', name: 'Étoile du cru' },
];
export const LABEL_CREST_BY_ID = Object.fromEntries(LABEL_CRESTS.map(c => [c.id, c]));

export const YEAR_FORMATS = [
    { id: 'an', name: 'An du jeu', ex: 'AN 14' },
    { id: 'cal', name: 'Millésime 20xx', ex: '2026' },
    { id: 'roman', name: 'Chiffres romains', ex: 'XIV' },
];
export const YEAR_FORMAT_BY_ID = Object.fromEntries(YEAR_FORMATS.map(y => [y.id, y]));

// Météo du millésime (liée de façon déterministe à l'année de jeu + saison)
export const VINTAGE_WEATHERS = [
    { id: 'solaire', name: 'Année solaire', desc: 'Été chaud et radieux : idéal pour les rouges de garde, les galets et les liquoreux.', fav: ['red', 'sweet', 'mutated'], mult: 1.15 },
    { id: 'fraiche', name: 'Année fraîche', desc: 'Brises vives et acidité ciselée : favorable aux blancs secs, rosés et champagnes.', fav: ['white', 'rose', 'champagne'], mult: 1.15 },
    { id: 'equilibree', name: 'Année d’équilibre', desc: 'Pluies douces puis beau soleil : toutes les familles brillent au chai.', fav: ['red', 'white', 'rose', 'champagne', 'sweet', 'mutated'], mult: 1.1 },
    { id: 'exception', name: 'Millésime du Siècle', desc: 'Conditions rarissimes : concentration et fraîcheur parfaites sur tout le coteau !', fav: ['red', 'white', 'rose', 'champagne', 'sweet', 'mutated'], mult: 1.28 },
];

// 18 Grands Crus du Carnet du Vigneron (détection automatique selon l'assemblage & l'élevage)
export const DOMWINE_CLASSICS = [
    { id: 'clos_calcaire', name: 'Blanc de Calcaire', family: 'white', terroir: 'calcaire', vessel: 'inox', desc: 'Un blanc pur et minéral élevé sur lies fines.' },
    { id: 'chablis_chene', name: 'Grand Blanc Boisé', family: 'white', terroir: 'calcaire', vessel: 'oak', desc: 'Rondeur beurrée et tension calcaire en barrique de chêne.' },
    { id: 'bordeaux_galets', name: 'Grand Rouge des Galets', family: 'red', terroir: 'galets', vessel: 'oak', desc: 'Charpenté, profond et taillé pour la longue garde.' },
    { id: 'argile_velours', name: 'Rouge Velours d’Argile', family: 'red', terroir: 'argile', method: 'maceration', desc: 'Fruit noir soyeux issu d’une macération patiente.' },
    { id: 'rose_saignee', name: 'Rosé de Saignée d’Été', family: 'rose', terroir: 'argile', vessel: 'inox', desc: 'Robe framboise éclatante et croquant d’été.' },
    { id: 'rose_lavande', name: 'Rosé des Collines', family: 'rose', touch: 'lavender', desc: 'Délicates notes provençales de fleur de lavande.' },
    { id: 'blanc_de_blancs', name: 'Champagne Blanc de Blancs', family: 'champagne', terroir: 'calcaire', method: 'lattes', desc: 'Bulles d’une finesse cristalline sur craie pure.' },
    { id: 'bulles_altitude', name: 'Cuvée des Sommets', family: 'champagne', terroir: 'altitude', vessel: 'acacia', desc: 'Effervescence aérienne élevée sous bois d’acacia.' },
    { id: 'vendange_tardive', name: 'Nectar de Vendanges Tardives', family: 'sweet', harvest: 'tardive', desc: 'Grappe dorée cueillie sur souche en fin d’automne.' },
    { id: 'vin_de_paille', name: 'Vin de Paille d’Or', family: 'sweet', method: 'passerillage', desc: 'Passerillé lentement sur claies, arômes de miel et d’abricot.' },
    { id: 'miel_acacia', name: 'Liquoreux d’Acacia et Miel', family: 'sweet', vessel: 'acacia', touch: 'honey', desc: 'Douceur florale d’une richesse envoûtante.' },
    { id: 'cuvee_amphore', name: 'Cuvée d’Amphore Antique', family: 'red', vessel: 'amphora', desc: 'Élevage en terre cuite révélant toute la sève du fruit.' },
    { id: 'blanc_amphore', name: 'Blanc Minéral en Amphore', family: 'white', vessel: 'amphora', desc: 'Pureté vibrante sans boisé, signature de grand vigneron.' },
    { id: 'basalte_noir', name: 'Grand Cru Volcanique', family: 'red', terroir: 'volcan', vessel: 'foudre', desc: 'Fumé, profond et majestueux en foudre centenaire.' },
    { id: 'mute_cerise', name: 'Vin Muté aux Cerises Noires', family: 'mutated', touch: 'cherry', desc: 'Robe encre et notes de griotte confite pour la garde.' },
    { id: 'or_safran', name: 'Élixir Doré au Safran', family: 'sweet', touch: 'saffron', desc: 'Mariage solaire des vendanges du Domaine et de l’Oasis.' },
    { id: 'yuzu_bulles', name: 'Effervescent Yuzu d’Asie', family: 'champagne', touch: 'yuzu', desc: 'Bulles ciselées aux agrumes rares des Terres d’Asie.' },
    { id: 'magnum_siecle', name: 'Magnum du Siècle', bottle: 'magnum', vessel: 'foudre', desc: 'Le grand flacon de fête du domaine, taillé pour les enchères.' },
];
export const DOMWINE_CLASSIC_BY_ID = Object.fromEntries(DOMWINE_CLASSICS.map(c => [c.id, c]));

// 1.203 : l'habillage propre à chaque Grand Cru (verre, cire, étiquette, papier, blason). « Préparer » le pose sur la bouteille.
const LOOKS = {
    clos_calcaire: ['emeraude', 'capsule', 'classique', 'creme', 'colline'],
    chablis_chene: ['antique', 'cireOr', 'ecusson', 'creme', 'chateau'],
    bordeaux_galets: ['antique', 'cireRouge', 'classique', 'parchemin', 'chateau'],
    argile_velours: ['antique', 'cireNoire', 'arche', 'velours', 'grappe'],
    rose_saignee: ['clair', 'capsule', 'moderne', 'creme', 'soleil'],
    rose_lavande: ['clair', 'cireVerte', 'arche', 'creme', 'colline'],
    blanc_de_blancs: ['emeraude', 'muselet', 'ecusson', 'creme', 'etoile'],
    bulles_altitude: ['noir', 'muselet', 'moderne', 'velours', 'etoile'],
    vendange_tardive: ['clair', 'cireOr', 'classique', 'dore', 'grappe'],
    vin_de_paille: ['clair', 'cireRouge', 'moderne', 'parchemin', 'soleil'],
    miel_acacia: ['ambre', 'cireOr', 'arche', 'dore', 'soleil'],
    cuvee_amphore: ['ambre', 'cireRouge', 'arche', 'parchemin', 'couronne'],
    blanc_amphore: ['emeraude', 'cireVerte', 'moderne', 'parchemin', 'grappe'],
    basalte_noir: ['noir', 'cireRouge', 'ecusson', 'velours', 'cerf'],
    mute_cerise: ['noir', 'cireRouge', 'moderne', 'creme', 'grappe'],
    or_safran: ['clair', 'cireOr', 'ecusson', 'dore', 'couronne'],
    yuzu_bulles: ['clair', 'muselet', 'arche', 'dore', 'soleil'],
    magnum_siecle: ['noir', 'cireOr', 'arche', 'velours', 'couronne'],
};
export function classicLook(id) {
    const [glass, seal, labelShape, paper, crest] = LOOKS[id] || LOOKS.clos_calcaire;
    return { glass, seal, labelShape, paper, crest };
}

// 5 paliers récompensés du Carnet des Grands Crus (conservés au Prestige)
export const DOMWINE_BOOK_TIERS = [
    { n: 3, coins: 25000, renom: 1, title: 'Vigneron du coteau' },
    { n: 6, coins: 80000, renom: 2, title: 'Maître assembleur' },
    { n: 10, coins: 220000, renom: 3, rubans: 1, title: 'Grand Maître de Chai' },
    { n: 14, coins: 500000, renom: 4, title: 'Étoile des Millésimes' },
    { n: 18, coins: 1200000, renom: 6, rubans: 1, title: 'Légende du Vignoble' },
];
