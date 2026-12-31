// 1.195 : La Fromagerie d’Artisan (Atelier › Créations) — 11 laits des 6 terroirs,
// 6 croûtes/affinages, 20 cœurs de terroir, 6 moules, 5 supports, 5 sceaux et 18 Grands Classiques.
// 0 émoji Unicode : uniquement des dessins vectoriels SVG.

export let FROMAGE_LVL = 34;
export const setFROMAGE_LVL = v => (FROMAGE_LVL = v); // la ferme de métier (systems/ferme.js)
export const FROMAGE_BATCH = 2; // 2 fromages par claie d'affinage
export const FROMAGE_MAX_CREATIONS = 32;
export const FROMAGE_CARE_REDUCE = 0.15; // -15 % de temps restant au retournement/brossage

// 6 formes / moules de fromages authentiques (chacune a son rendu SVG dédié dans src/art/fromagerie.js)
export const FROMAGE_SHAPES = [
    { id: 'meule', name: 'Grande Meule', sub: 'Meule alpine entamée', bonus: 1.06 },
    { id: 'tomme', name: 'Tomme Fermière', sub: 'Dôme rustique de terroir', bonus: 1.02 },
    { id: 'buche', name: 'Bûche Affineur', sub: 'Cylindre tranché sur chant', bonus: 1.04 },
    { id: 'pyramide', name: 'Pyramide du Val', sub: 'Facette tronquée de caractère', bonus: 1.05 },
    { id: 'coeur', name: 'Cœur de Vallée', sub: 'Moule cœur fermier tendre', bonus: 1.03 },
    { id: 'etoile', name: 'Étoile d’Alpage', sub: 'Moule festonné de prestige', bonus: 1.08 },
];

// 5 supports / présentations dessinés sous et autour du fromage
export const FROMAGE_BOARDS = [
    { id: 'planche', name: 'Planche de chêne', col: '#b8763e' },
    { id: 'ardoise', name: 'Ardoise des monts', col: '#4a5568' },
    { id: 'feuille', name: 'Feuille de châtaignier', col: '#4b8f42' },
    { id: 'cloche', name: 'Cloche en verre', col: '#6aaed6' },
    { id: 'or', name: 'Plateau d’or et ruban', col: '#d49a24' },
];

// 5 sceaux / cachets d'artisan imprimés sur la meule ou le plateau
export const FROMAGE_SEALS = [
    { id: 'vallee', name: 'Vallée', col: '#2f8545', accent: '#c9f2c7' },
    { id: 'alpage', name: 'Alpage', col: '#c98816', accent: '#fff0b3' },
    { id: 'abbaye', name: 'Abbaye', col: '#8c2238', accent: '#ffd6de' },
    { id: 'royal', name: 'Couronne d’or', col: '#b87408', accent: '#ffe885' },
    { id: 'terroir', name: 'Cachet cire', col: '#5c3c24', accent: '#f3dfbe' },
];

// 11 laits réels de la ferme et des contrées (2 unités consommées par fournée)
export const FROMAGE_MILKS = [
    { id: 'milk', name: 'Lait de vache', short: 'Vache', region: 'ferme', paste: '#fff1bf', pasteShade: '#efd586', mult: 1.0, qty: 3, time: 18 * 60 },
    { id: 'goatMilk', name: 'Lait de chèvre', short: 'Chèvre', region: 'ferme', paste: '#fffdf4', pasteShade: '#ebe3ce', mult: 1.15, qty: 2, time: 20 * 60 },
    { id: 'sheepMilk', name: 'Lait de brebis', short: 'Brebis', region: 'ferme', paste: '#fdf5db', pasteShade: '#e5d4a6', mult: 1.25, qty: 2, time: 22 * 60 },
    { id: 'buffaloMilk', name: 'Lait de bufflonne', short: 'Bufflonne', region: 'ferme', paste: '#fffefa', pasteShade: '#e8e5da', mult: 1.32, qty: 2, time: 24 * 60 },
    { id: 'alpineMilk', name: 'Lait d’alpage', short: 'Alpage', region: 'alpage', paste: '#ffe588', pasteShade: '#e6bc47', mult: 1.38, qty: 2, time: 26 * 60 },
    { id: 'donkeyMilk', name: 'Lait d’ânesse', short: 'Ânesse', region: 'ferme', paste: '#fffcf5', pasteShade: '#e6dec9', mult: 1.42, qty: 2, time: 26 * 60 },
    { id: 'camelMilk', name: 'Lait de chamelle', short: 'Chamelle', region: 'oasis', paste: '#fce9c7', pasteShade: '#dfb882', mult: 1.45, qty: 2, time: 28 * 60 },
    { id: 'zebuMilk', name: 'Lait de zébu', short: 'Zébu', region: 'oasis', paste: '#fae4b4', pasteShade: '#dcb36c', mult: 1.42, qty: 2, time: 28 * 60 },
    { id: 'reindeerMilk', name: 'Lait de renne', short: 'Renne', region: 'nord', paste: '#f7e6c4', pasteShade: '#d6b888', mult: 1.48, qty: 2, time: 30 * 60 },
    { id: 'yakMilk', name: 'Lait de yack', short: 'Yack', region: 'nord', paste: '#ffe296', pasteShade: '#d9a742', mult: 1.52, qty: 2, time: 30 * 60 },
    { id: 'sikaMilk', name: 'Lait de sika', short: 'Sika', region: 'asie', paste: '#fdf0d8', pasteShade: '#dec398', mult: 1.55, qty: 2, time: 32 * 60 },
];

// 6 croûtes & styles d'affinage (avec ingrédient optionnel pour cendrée et croûtes lavées)
export const FROMAGE_RINDS = [
    {
        id: 'fleurie',
        name: 'Croûte fleurie',
        short: 'Fleurie',
        desc: 'Duvet blanc velouté et cœur fondant.',
        need: null,
        col: '#faf5e8',
        colDark: '#dcd2bd',
        mult: 1.0,
        timeMult: 1.0,
    },
    {
        id: 'pressee',
        name: 'Pâte pressée cuite',
        short: 'Pressée',
        desc: 'Croûte dorée ferme et jolis yeux dans la pâte.',
        need: null,
        col: '#d99834',
        colDark: '#a66816',
        mult: 1.12,
        timeMult: 1.15,
    },
    {
        id: 'persillee',
        name: 'Pâte persillée (Bleu)',
        short: 'Persillée',
        desc: 'Veines bleu-vert aromatiques de caractère.',
        need: null,
        col: '#d6cbb8',
        colDark: '#9e9380',
        mult: 1.18,
        timeMult: 1.2,
    },
    {
        id: 'cendree',
        name: 'Croûte cendrée',
        short: 'Cendrée',
        desc: 'Poudrée au charbon végétal + ligne de cendre au cœur.',
        need: 'coal',
        col: '#59606b',
        colDark: '#363b42',
        mult: 1.22,
        timeMult: 1.1,
    },
    {
        id: 'lavee_vin',
        name: 'Lavée au vin',
        short: 'Au vin',
        desc: 'Croûte pourpre frottée au vin rouge du domaine.',
        need: 'redWine',
        col: '#8f293c',
        colDark: '#591624',
        mult: 1.32,
        timeMult: 1.25,
    },
    {
        id: 'lavee_biere',
        name: 'Lavée à la bière',
        short: 'À la bière',
        desc: 'Croûte cuivrée monastique brossée à la bière ambrée.',
        need: 'amberBeer',
        col: '#c46c22',
        colDark: '#85430f',
        mult: 1.3,
        timeMult: 1.22,
    },
];

// 20 cœurs / garnitures de terroir (1 unité consommée ; 0 = pur lait nature)
export const FROMAGE_HEARTS = [
    { id: 'truffle', name: 'Truffe noire', short: 'Truffe', region: 'ferme', style: 'truffle', col: '#2d2522', col2: '#6b5b52', mult: 1.45 },
    { id: 'walnut', name: 'Noix du verger', short: 'Noix', region: 'ferme', style: 'nut', col: '#8f592c', col2: '#d4a36a', mult: 1.2 },
    { id: 'hazelnut', name: 'Noisette grillée', short: 'Noisette', region: 'ferme', style: 'nut', col: '#a86a32', col2: '#e0b67e', mult: 1.18 },
    { id: 'almond', name: 'Amande douce', short: 'Amande', region: 'ferme', style: 'nut', col: '#d4a974', col2: '#f2dec0', mult: 1.16 },
    { id: 'chestnut', name: 'Châtaigne', short: 'Châtaigne', region: 'ferme', style: 'nut', col: '#7d401e', col2: '#c98856', mult: 1.2 },
    { id: 'thyme', name: 'Thym des collines', short: 'Thym', region: 'ferme', style: 'herb', col: '#4a853c', col2: '#8bc46c', mult: 1.14 },
    { id: 'basil', name: 'Basilic frais', short: 'Basilic', region: 'ferme', style: 'herb', col: '#2e8b44', col2: '#6bd17b', mult: 1.14 },
    { id: 'mint', name: 'Menthe fraîche', short: 'Menthe', region: 'ferme', style: 'herb', col: '#2a9d78', col2: '#7be0ba', mult: 1.14 },
    { id: 'lavender', name: 'Fleur de lavande', short: 'Lavande', region: 'ferme', style: 'flower', col: '#7d56c2', col2: '#c2a6f5', mult: 1.22 },
    { id: 'garlic', name: 'Ail des champs', short: 'Ail', region: 'ferme', style: 'herb', col: '#8ab058', col2: '#f5efd8', mult: 1.15 },
    { id: 'honey', name: 'Miel doré', short: 'Miel', region: 'ferme', style: 'honey', col: '#e39b18', col2: '#ffe169', mult: 1.22 },
    { id: 'fig', name: 'Figue confite', short: 'Figue', region: 'ferme', style: 'berry', col: '#6d2a5c', col2: '#d96b8a', mult: 1.24 },
    { id: 'espelette', name: 'Piment d’Espelette', short: 'Espelette', region: 'ferme', style: 'spice', col: '#c92a2a', col2: '#f57c42', mult: 1.26 },
    { id: 'saffron', name: 'Safran d’or', short: 'Safran', region: 'oasis', style: 'spice', col: '#d9480f', col2: '#ffd43b', mult: 1.42 },
    { id: 'pistachio', name: 'Pistache', short: 'Pistache', region: 'oasis', style: 'nut', col: '#6fa842', col2: '#b8e07c', mult: 1.28 },
    { id: 'cumin', name: 'Cumin doré', short: 'Cumin', region: 'oasis', style: 'spice', col: '#a66f28', col2: '#e3b868', mult: 1.2 },
    { id: 'turmeric', name: 'Curcuma', short: 'Curcuma', region: 'oasis', style: 'spice', col: '#e08e0b', col2: '#ffda59', mult: 1.22 },
    { id: 'lingonberry', name: 'Airelles du Nord', short: 'Airelles', region: 'nord', style: 'berry', col: '#b81d3a', col2: '#f26d85', mult: 1.28 },
    { id: 'yuzu', name: 'Zeste de yuzu', short: 'Yuzu', region: 'asie', style: 'citrus', col: '#e6b800', col2: '#fff08a', mult: 1.34 },
    { id: 'wasabi', name: 'Touche de wasabi', short: 'Wasabi', region: 'asie', style: 'herb', col: '#6ab04c', col2: '#badc58', mult: 1.32 },
];

export const FROMAGE_MILK_BY_ID = Object.fromEntries(FROMAGE_MILKS.map(x => [x.id, x]));
export const FROMAGE_RIND_BY_ID = Object.fromEntries(FROMAGE_RINDS.map(x => [x.id, x]));
export const FROMAGE_HEART_BY_ID = Object.fromEntries(FROMAGE_HEARTS.map(x => [x.id, x]));
export const FROMAGE_SHAPE_BY_ID = Object.fromEntries(FROMAGE_SHAPES.map(x => [x.id, x]));
export const FROMAGE_BOARD_BY_ID = Object.fromEntries(FROMAGE_BOARDS.map(x => [x.id, x]));
export const FROMAGE_SEAL_BY_ID = Object.fromEntries(FROMAGE_SEALS.map(x => [x.id, x]));

// 18 Grands Classiques du Maître Fromager (détectés automatiquement selon Lait + Croûte + Cœur !)
export const FROMAGE_CLASSICS = [
    { id: 'brie_truffe', name: 'Brie Royal à la Truffe', milk: 'milk', rind: 'fleurie', heart: 'truffle', shape: 'meule', board: 'or', seal: 'royal', desc: 'Le joyau crémeux de la vallée, strié de truffe noire.' },
    { id: 'buche_cendree', name: 'Bûche Cendrée du Chevrier', milk: 'goatMilk', rind: 'cendree', heart: null, shape: 'buche', board: 'ardoise', seal: 'vallee', desc: 'Un grand classique au lait de chèvre et charbon végétal.' },
    { id: 'pyramide_thym', name: 'Pyramide au Thym des Collines', milk: 'goatMilk', rind: 'fleurie', heart: 'thyme', shape: 'pyramide', board: 'feuille', seal: 'vallee', desc: 'Frais, parfumé et moulé à la louche.' },
    { id: 'coeur_lavande', name: 'Cœur Fermier Miel et Lavande', milk: 'goatMilk', rind: 'fleurie', heart: 'lavender', shape: 'coeur', board: 'feuille', seal: 'terroir', desc: 'Tendre cœur fleuri aux notes de Provence.' },
    { id: 'tomme_abbaye', name: 'Tomme Lavée de l’Abbaye', milk: 'milk', rind: 'lavee_biere', heart: null, shape: 'tomme', board: 'planche', seal: 'abbaye', desc: 'Brossée chaque matin à la bière ambrée.' },
    { id: 'comte_alpage', name: 'Grande Meule d’Alpage', milk: 'alpineMilk', rind: 'pressee', heart: null, shape: 'meule', board: 'planche', seal: 'alpage', desc: 'Pâte pressée dorée aux arômes de fleurs d’estive.' },
    { id: 'bleu_noix', name: 'Bleu d’Alpage aux Noix', milk: 'alpineMilk', rind: 'persillee', heart: 'walnut', shape: 'tomme', board: 'ardoise', seal: 'alpage', desc: 'Persillage franc adouci par le croquant des noix.' },
    { id: 'brebis_espelette', name: 'Tomme de Brebis à l’Espelette', milk: 'sheepMilk', rind: 'pressee', heart: 'espelette', shape: 'tomme', board: 'planche', seal: 'terroir', desc: 'Chaleur basque sur une pâte de brebis fondante.' },
    { id: 'roquefort_figue', name: 'Bleu de Brebis aux Figues', milk: 'sheepMilk', rind: 'persillee', heart: 'fig', shape: 'meule', board: 'ardoise', seal: 'abbaye', desc: 'Alliance sucrée-salée de haute gastronomie.' },
    { id: 'epoisses_vin', name: 'Rond Lavé au Vin Rouge', milk: 'milk', rind: 'lavee_vin', heart: 'garlic', shape: 'tomme', board: 'planche', seal: 'abbaye', desc: 'Croûte rubis puissante relevée d’une pointe d’ail.' },
    { id: 'bufflonne_basilic', name: 'Cœur de Bufflonne au Basilic', milk: 'buffaloMilk', rind: 'fleurie', heart: 'basil', shape: 'coeur', board: 'feuille', seal: 'vallee', desc: 'Onctuosité lactée et fraîcheur d’été.' },
    { id: 'anesse_miel', name: 'Étoile d’Ânesse au Miel d’Or', milk: 'donkeyMilk', rind: 'fleurie', heart: 'honey', shape: 'etoile', board: 'cloche', seal: 'royal', desc: 'Rarissime fromage délicat nappé de miel doré.' },
    { id: 'chamelle_safran', name: 'Pyramide des Sables au Safran', milk: 'camelMilk', rind: 'pressee', heart: 'saffron', shape: 'pyramide', board: 'or', seal: 'royal', desc: 'Éclat d’or et parfums précieux de l’Oasis.' },
    { id: 'zebu_pistache', name: 'Tomme du Zébu aux Pistaches', milk: 'zebuMilk', rind: 'fleurie', heart: 'pistachio', shape: 'tomme', board: 'planche', seal: 'terroir', desc: 'Cœur vert croquant sous une croûte douce.' },
    { id: 'renne_airelles', name: 'Bûche Boréale aux Airelles', milk: 'reindeerMilk', rind: 'cendree', heart: 'lingonberry', shape: 'buche', board: 'ardoise', seal: 'alpage', desc: 'Douceur du Grand Nord ponctuée de baies rubis.' },
    { id: 'yack_noisette', name: 'Meule du Yack aux Noisettes', milk: 'yakMilk', rind: 'pressee', heart: 'hazelnut', shape: 'meule', board: 'planche', seal: 'alpage', desc: 'Fromage de haute montagne riche et noisetté.' },
    { id: 'sika_yuzu', name: 'Étoile de Sika au Yuzu', milk: 'sikaMilk', rind: 'fleurie', heart: 'yuzu', shape: 'etoile', board: 'cloche', seal: 'royal', desc: 'Finesse impériale parfumée aux agrumes d’Asie.' },
    { id: 'sika_wasabi', name: 'Pyramide Impériale au Wasabi', milk: 'sikaMilk', rind: 'cendree', heart: 'wasabi', shape: 'pyramide', board: 'ardoise', seal: 'terroir', desc: 'Contraste audacieux entre cendre douce et pointe vive.' },
];

export const FROMAGE_BOOK_TIERS = [
    { id: 'fm1', need: 3, name: 'Apprenti Fromager', coins: 25000, renom: 1, rubans: 0, desc: '3 Grands Classiques au Carnet' },
    { id: 'fm2', need: 6, name: 'Affineur de la Vallée', coins: 65000, renom: 2, rubans: 0, desc: '6 Grands Classiques au Carnet' },
    { id: 'fm3', need: 9, name: 'Maître des Claies', coins: 140000, renom: 3, rubans: 0, desc: '9 Grands Classiques au Carnet' },
    { id: 'fm4', need: 12, name: 'Grand Maître Fromager', coins: 280000, renom: 5, rubans: 1, desc: '12 Grands Classiques (+1 Ruban !)' },
    { id: 'fm5', need: 18, name: 'Légende de la Fromagerie', coins: 550000, renom: 8, rubans: 1, desc: 'Les 18 Grands Classiques réunis !' },
];
