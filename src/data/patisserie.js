// 1.200 : Données de La Haute Pâtisserie (6e atelier de Créations, niv. 42)
// 7 couches personnalisables (architecture, base, crème, 0-2 inserts, glaçage style×couleur, 0-2 décors, présentoir),
// 4 axes de texture, 18 Grands Classiques, Commandes de Cérémonie et passerelles Salon / Table / Camping / Maison.

export const PAT_LVL = 42;
export const PAT_MAX_CREATIONS = 60;
export const PAT_CARE_REDUCE = 0.15;

export const PAT_SHAPES = [
    { id: 'entremet', name: 'Entremets rond', short: 'Entremets', basePrice: 520, time: 300, batch: 3, lvl: 42, desc: 'Cylindre net aux strates visibles à la découpe.' },
    { id: 'tarte', name: 'Tarte haute couture', short: 'Tarte', basePrice: 490, time: 280, batch: 3, lvl: 42, desc: 'Fond sablé cannelé et dôme crémeux.' },
    { id: 'buche', name: 'Bûche & Pavé', short: 'Bûche', basePrice: 550, time: 330, batch: 3, lvl: 42, desc: 'Silhouette allongée de fête aux inserts en cœur.' },
    { id: 'parisBrest', name: 'Couronne Paris-Brest', short: 'Paris-Brest', basePrice: 590, time: 350, batch: 3, lvl: 44, desc: 'Couronne de pâte à choux généreusement garnie.' },
    { id: 'religieuse', name: 'Religieuse royale', short: 'Religieuse', basePrice: 570, time: 340, batch: 3, lvl: 46, desc: 'Double chou glacé relié par une collerette.' },
    { id: 'saintHonore', name: 'Saint-Honoré', short: 'St-Honoré', basePrice: 640, time: 380, batch: 2, lvl: 48, desc: 'Couronne de choux caramélisés et chantilly aérienne.' },
    { id: 'pieceMontee', name: 'Pièce montée 3 étages', short: 'Pièce montée', basePrice: 1280, time: 540, batch: 1, lvl: 52, desc: 'Chef-d’œuvre de cérémonie à trois étages superposés.' },
];
export const PAT_SHAPE_BY_ID = Object.fromEntries(PAT_SHAPES.map(x => [x.id, x]));

// 8 Bases / Biscuits (tous les IDs vérifiés dans ITEMS)
export const PAT_BASES = [
    { id: 'flour', name: 'Biscuit Joconde', short: 'Joconde', col: '#e6c88c', colDark: '#c59d56', mult: 1.0, axes: { crisp: 2, melt: 3, fresh: 1, rich: 2 } },
    { id: 'almond', name: 'Dacquoise amande', short: 'Amande', col: '#dfc094', colDark: '#b68e5c', mult: 1.12, axes: { crisp: 3, melt: 3, fresh: 1, rich: 3 } },
    { id: 'hazelnut', name: 'Feuilletine noisette', short: 'Noisette', col: '#b8844c', colDark: '#87592a', mult: 1.18, axes: { crisp: 5, melt: 2, fresh: 1, rich: 4 } },
    { id: 'pistachio', name: 'Sablé pistache', short: 'Pistache', col: '#8db86c', colDark: '#628a44', mult: 1.24, axes: { crisp: 4, melt: 2, fresh: 2, rich: 3 } },
    { id: 'darkChoc', name: 'Sablé breton cacao', short: 'Cacao', col: '#5a3324', colDark: '#381d13', mult: 1.16, axes: { crisp: 4, melt: 2, fresh: 1, rich: 5 } },
    { id: 'coconut', name: 'Biscuit coco', short: 'Coco', col: '#efe3cb', colDark: '#cbb997', mult: 1.15, axes: { crisp: 3, melt: 3, fresh: 3, rich: 2 } },
    { id: 'chestnut', name: 'Moelleux châtaigne', short: 'Châtaigne', col: '#9c6e4a', colDark: '#6f482b', mult: 1.18, axes: { crisp: 1, melt: 4, fresh: 1, rich: 4 } },
    { id: 'walnut', name: 'Croquant aux noix', short: 'Noix', col: '#8e623c', colDark: '#5e3c20', mult: 1.14, axes: { crisp: 5, melt: 1, fresh: 1, rich: 4 } },
];
export const PAT_BASE_BY_ID = Object.fromEntries(PAT_BASES.map(x => [x.id, x]));

// 11 Crèmes & Mousses (tous les IDs vérifiés dans ITEMS)
export const PAT_CREAMS = [
    { id: 'vanilla', name: 'Mousse vanille', short: 'Vanille', col: '#f7edd0', colDark: '#decba0', mult: 1.05, axes: { crisp: 0, melt: 4, fresh: 2, rich: 2 } },
    { id: 'darkChoc', name: 'Ganache chocolat noir', short: 'Choc. noir', col: '#4a2518', colDark: '#2c130b', mult: 1.18, axes: { crisp: 0, melt: 4, fresh: 0, rich: 5 } },
    { id: 'milkChoc', name: 'Crémeux choc. au lait', short: 'Choc. lait', col: '#7d4a2d', colDark: '#542e19', mult: 1.12, axes: { crisp: 0, melt: 4, fresh: 1, rich: 4 } },
    { id: 'pralines', name: 'Mousseline praliné', short: 'Praliné', col: '#c68b4c', colDark: '#96612b', mult: 1.22, axes: { crisp: 1, melt: 4, fresh: 0, rich: 4 } },
    { id: 'coffee', name: 'Crème moka', short: 'Café', col: '#6c4832', colDark: '#472c1c', mult: 1.15, axes: { crisp: 0, melt: 3, fresh: 1, rich: 4 } },
    { id: 'tea', name: 'Infusion thé vert', short: 'Thé', col: '#9fb87e', colDark: '#718a52', mult: 1.16, axes: { crisp: 0, melt: 3, fresh: 4, rich: 2 } },
    { id: 'caramel', name: 'Caramel beurre salé', short: 'Caramel', col: '#cf8636', colDark: '#9e5d18', mult: 1.18, axes: { crisp: 0, melt: 4, fresh: 1, rich: 4 } },
    { id: 'honey', name: 'Mousse au miel', short: 'Miel', col: '#e5b54a', colDark: '#ba8924', mult: 1.1, axes: { crisp: 0, melt: 4, fresh: 2, rich: 3 } },
    { id: 'lemon', name: 'Crémeux citron', short: 'Citron', col: '#f2df68', colDark: '#cdb638', mult: 1.12, axes: { crisp: 0, melt: 3, fresh: 5, rich: 2 } },
    { id: 'yuzu', name: 'Mousse yuzu', short: 'Yuzu', col: '#e8cf58', colDark: '#bfa42e', mult: 1.28, axes: { crisp: 0, melt: 3, fresh: 5, rich: 2 } },
    { id: 'champagne', name: 'Sabayon champagne', short: 'Champagne', col: '#f2dfb6', colDark: '#ccb27e', mult: 1.32, axes: { crisp: 0, melt: 4, fresh: 4, rich: 3 } },
];
export const PAT_CREAM_BY_ID = Object.fromEntries(PAT_CREAMS.map(x => [x.id, x]));

// 12 Inserts empilables (0 à 2 couches distinctes visibles en coupe — tous vérifiés dans ITEMS)
export const PAT_INSERTS = [
    { id: 'strawberry', name: 'Compotée fraise', short: 'Fraise', col: '#d43548', mult: 1.1, axes: { fresh: 2, melt: 1 } },
    { id: 'raspberry', name: 'Confit framboise', short: 'Framboise', col: '#b82252', mult: 1.14, axes: { fresh: 3, melt: 1 } },
    { id: 'cherry', name: 'Griotte confite', short: 'Cerise', col: '#8c162e', mult: 1.14, axes: { fresh: 2, rich: 1 } },
    { id: 'blueberry', name: 'Coulis myrtille', short: 'Myrtille', col: '#46367e', mult: 1.14, axes: { fresh: 2, rich: 1 } },
    { id: 'passionFruit', name: 'Crémeux passion', short: 'Passion', col: '#eb9e1f', mult: 1.2, axes: { fresh: 3, melt: 1 } },
    { id: 'mango', name: 'Brunoise mangue', short: 'Mangue', col: '#f0a828', mult: 1.18, axes: { fresh: 2, melt: 1 } },
    { id: 'pear', name: 'Poire pochée', short: 'Poire', col: '#d8cc84', mult: 1.1, axes: { fresh: 2, melt: 1 } },
    { id: 'apricot', name: 'Gelée d’abricot', short: 'Abricot', col: '#e6862e', mult: 1.12, axes: { fresh: 2, melt: 1 } },
    { id: 'fig', name: 'Compote de figue', short: 'Figue', col: '#7b3058', mult: 1.18, axes: { rich: 2, melt: 1 } },
    { id: 'cloudberry', name: 'Confit plaquebière', short: 'Plaquebière', col: '#df7c2a', mult: 1.26, axes: { fresh: 3, rich: 1 } },
    { id: 'birchSyrup', name: 'Gelée bouleau', short: 'Bouleau', col: '#a85e24', mult: 1.24, axes: { rich: 2, melt: 1 } },
    { id: 'date', name: 'Caramel de dattes', short: 'Datte', col: '#8a4b24', mult: 1.22, axes: { rich: 2, melt: 1 } },
];
export const PAT_INSERT_BY_ID = Object.fromEntries(PAT_INSERTS.map(x => [x.id, x]));

// 5 Styles de glaçage
export const PAT_GLAZE_STYLES = [
    { id: 'miroir', name: 'Glaçage miroir', short: 'Miroir', mult: 1.14, desc: 'Reflet brillant ultra-lisse.' },
    { id: 'velours', name: 'Velours poudré', short: 'Velours', mult: 1.16, desc: 'Finition mate au pistolet beurre de cacao.' },
    { id: 'drip', name: 'Drip coulant', short: 'Drip', mult: 1.12, desc: 'Gouttes gourmandes qui nappent les bords.' },
    { id: 'naked', name: 'Naked cake', short: 'Naked', mult: 1.08, desc: 'Couches apparentes sans glaçage opaque.' },
    { id: 'meringue', name: 'Meringue flambée', short: 'Meringué', mult: 1.15, desc: 'Pointes de meringue dorées au chalumeau.' },
];
export const PAT_GLAZE_STYLE_BY_ID = Object.fromEntries(PAT_GLAZE_STYLES.map(x => [x.id, x]));

// 9 Teintes de glaçage
export const PAT_GLAZE_COLORS = [
    { id: 'ivoire', name: 'Ivoire', fill: '#f8f0dc', dark: '#d8caa6', shine: '#ffffff' },
    { id: 'cacao', name: 'Cacao noir', fill: '#3d2015', dark: '#210f08', shine: '#8b5a42' },
    { id: 'rubis', name: 'Rubis', fill: '#b82546', dark: '#7c122a', shine: '#f28ca2' },
    { id: 'pistache', name: 'Pistache', fill: '#7ead5c', dark: '#547c38', shine: '#c2e3a8' },
    { id: 'amethyste', name: 'Améthyste', fill: '#6c428c', dark: '#462660', shine: '#b996d4' },
    { id: 'caramel', name: 'Caramel', fill: '#c97b2c', dark: '#8f4f12', shine: '#f3be7c' },
    { id: 'citron', name: 'Citron or', fill: '#ebd04b', dark: '#ba9d1e', shine: '#fff3a8' },
    { id: 'or', name: 'Or impérial', fill: '#d8a63c', dark: '#9c6e14', shine: '#ffe69a' },
    { id: 'nuit', name: 'Bleu nuit', fill: '#283454', dark: '#151c30', shine: '#6d82b3' },
];
export const PAT_GLAZE_COLOR_BY_ID = Object.fromEntries(PAT_GLAZE_COLORS.map(x => [x.id, x]));

// 8 Décors du dessus (0 à 2 combinables)
export const PAT_DECORS = [
    { id: 'fruits', name: 'Couronne de fruits', short: 'Fruits frais', mult: 1.08, item: null },
    { id: 'macarons', name: 'Macarons fins', short: 'Macarons', mult: 1.12, item: null },
    { id: 'copeaux', name: 'Copeaux chocolat', short: 'Copeaux', mult: 1.07, item: null },
    { id: 'feuilleOr', name: 'Feuille d’or', short: 'Feuille d’or', mult: 1.16, item: null },
    { id: 'rosaces', name: 'Rosaces chantilly', short: 'Rosaces', mult: 1.06, item: null },
    { id: 'choux', name: 'Choux caramélisés', short: 'Choux', mult: 1.1, item: null },
    { id: 'fleurs', name: 'Fleurs de lavande', short: 'Fleurs', mult: 1.12, item: 'lavender' },
    { id: 'epices', name: 'Éclats de safran', short: 'Safran', mult: 1.18, item: 'saffron' },
];
export const PAT_DECOR_BY_ID = Object.fromEntries(PAT_DECORS.map(x => [x.id, x]));

// 6 Présentoirs
export const PAT_STANDS = [
    { id: 'porcelaine', name: 'Porcelaine blanche', short: 'Porcelaine', mult: 1.0 },
    { id: 'dore', name: 'Socle or fin', short: 'Socle or', mult: 1.05 },
    { id: 'marbre', name: 'Plateau marbre', short: 'Marbre', mult: 1.06 },
    { id: 'bois', name: 'Rondin rustique', short: 'Bois', mult: 1.02 },
    { id: 'pied', name: 'Présentoir sur pied', short: 'Sur pied', mult: 1.08 },
    { id: 'cloche', name: 'Cloche en verre', short: 'Cloche', mult: 1.12 },
];
export const PAT_STAND_BY_ID = Object.fromEntries(PAT_STANDS.map(x => [x.id, x]));

// 18 Grands Classiques de la Haute Pâtisserie (+30 % valeur, Carnet +2 Rubans)
export const PAT_CLASSICS = [
    { id: 'fraisier', name: 'Fraisier Royal', shape: 'entremet', base: 'almond', cream: 'vanilla', insert: 'strawberry', hint: 'Entremets · Amande · Vanille · Fraise' },
    { id: 'opera', name: 'Opéra de la Vallée', shape: 'buche', base: 'almond', cream: 'coffee', glazeCol: 'cacao', hint: 'Bûche · Amande · Café · Glaçage cacao' },
    { id: 'foretNoire', name: 'Forêt-Noire Impériale', shape: 'entremet', base: 'darkChoc', cream: 'darkChoc', insert: 'cherry', hint: 'Entremets · Cacao · Choc. noir · Cerise' },
    { id: 'tarteCitron', name: 'Tarte Citron Meringuée', shape: 'tarte', cream: 'lemon', glazeStyle: 'meringue', hint: 'Tarte · Crémeux citron · Meringue flambée' },
    { id: 'parisBrestClassique', name: 'Paris-Brest Grand Cru', shape: 'parisBrest', base: 'hazelnut', cream: 'pralines', hint: 'Paris-Brest · Noisette · Mousseline praliné' },
    { id: 'saintHonoreVanille', name: 'Saint-Honoré Caramel', shape: 'saintHonore', cream: 'vanilla', glazeCol: 'caramel', hint: 'Saint-Honoré · Vanille · Teinte caramel' },
    { id: 'religieuseChoc', name: 'Religieuse Grand Cacao', shape: 'religieuse', cream: 'darkChoc', glazeCol: 'cacao', hint: 'Religieuse · Choc. noir · Teinte cacao' },
    { id: 'montBlanc', name: 'Mont-Blanc des Alpages', shape: 'entremet', base: 'chestnut', cream: 'vanilla', glazeStyle: 'meringue', hint: 'Entremets · Châtaigne · Vanille · Meringue' },
    { id: 'framboisier', name: 'Framboisier Pistache', shape: 'entremet', base: 'pistachio', insert: 'raspberry', glazeCol: 'rubis', hint: 'Entremets · Pistache · Framboise · Rubis' },
    { id: 'exotique', name: 'Soleil des Tropiques', shape: 'entremet', base: 'coconut', insert: 'passionFruit', glazeCol: 'citron', hint: 'Entremets · Coco · Passion · Citron or' },
    { id: 'yuzuImperial', name: 'Nuage Yuzu & Thé', shape: 'tarte', cream: 'yuzu', glazeCol: 'pistache', hint: 'Tarte · Mousse yuzu · Teinte pistache' },
    { id: 'royaleChoc', name: 'Trianon Feuilletine', shape: 'entremet', base: 'hazelnut', cream: 'darkChoc', glazeStyle: 'miroir', hint: 'Entremets · Noisette · Choc. noir · Miroir' },
    { id: 'bucheNoel', name: 'Bûche d’Hiver Nordique', shape: 'buche', cream: 'vanilla', insert: 'cloudberry', hint: 'Bûche · Vanille · Insert plaquebière' },
    { id: 'tartePoire', name: 'Belle-Hélène Dorée', shape: 'tarte', base: 'almond', cream: 'darkChoc', insert: 'pear', hint: 'Tarte · Amande · Choc. noir · Poire' },
    { id: 'veloursFigue', name: 'Velours Figue & Miel', shape: 'entremet', cream: 'honey', insert: 'fig', glazeStyle: 'velours', hint: 'Entremets · Miel · Figue · Velours' },
    { id: 'myrtilleNuit', name: 'Nuit d’Alpage', shape: 'entremet', insert: 'blueberry', glazeCol: 'nuit', hint: 'Entremets · Insert myrtille · Bleu nuit' },
    { id: 'couronneOasis', name: 'Mille-Nuits de l’Oasis', shape: 'parisBrest', base: 'pistachio', insert: 'date', hint: 'Paris-Brest · Pistache · Caramel de dattes' },
    { id: 'pieceMariage', name: 'Pièce Montée du Domaine', shape: 'pieceMontee', cream: 'champagne', glazeCol: 'ivoire', hint: 'Pièce montée · Sabayon champagne · Ivoire' },
];

export const PAT_BOOK_TIERS = [
    { n: 3, title: 'Commis Pâtissier', coins: 60000, renom: 1, rubans: 0 },
    { n: 6, title: 'Chef de Partie', coins: 180000, renom: 2, rubans: 0 },
    { n: 10, title: 'Maître Pâtissier', coins: 450000, renom: 3, rubans: 1 },
    { n: 14, title: 'Artisan d’Or', coins: 950000, renom: 4, rubans: 0 },
    { n: 18, title: 'Grand Maître Sucré', coins: 2200000, renom: 6, rubans: 1 },
];

export const PAT_CEREMONIES = [
    { id: 'mariage', name: 'Mariage au village', mult: 2.1, renom: 2 },
    { id: 'banquet', name: 'Banquet du comice', mult: 1.95, renom: 2 },
    { id: 'anniv', name: 'Gâteau d’anniversaire', mult: 1.85, renom: 1 },
    { id: 'salon', name: 'Réception au Salon', mult: 1.8, renom: 1 },
    { id: 'camping', name: 'Veillée du Camping', mult: 1.9, renom: 1 },
    { id: 'domaine', name: 'Dîner du Grand Domaine', mult: 2.0, renom: 2 },
];
