// 1.200 : Données de La Haute Pâtisserie (6e atelier de Créations, niv. 42)
// 3 architectures emblématiques (Entremets, Tarte haute couture, Pièce montée 3 étages),
// 7 couches personnalisables (architecture, base, crème, 0-2 inserts, glaçage style×couleur, 0-2 décors, présentoir),
// 4 axes de texture, 18 Grands Classiques illustrés, Commandes de Cérémonie et passerelles Salon / Table / Camping / Maison.

export let PAT_LVL = 42;
export const setPAT_LVL = v => (PAT_LVL = v); // la ferme de métier (systems/ferme.js)
export const PAT_MAX_CREATIONS = 60;
export const PAT_CARE_REDUCE = 0.15;

export const PAT_SHAPES = [
    {
        id: 'entremet',
        name: 'Entremets Royal',
        short: 'Entremets',
        sub: 'Cylindre glacé aux strates nettes · ×3',
        basePrice: 540,
        time: 300,
        batch: 3,
        lvl: 42,
    },
    {
        id: 'tarte',
        name: 'Tarte Haute Couture',
        short: 'Tarte',
        sub: 'Fond sablé cannelé et dôme crémeux · ×3',
        basePrice: 500,
        time: 280,
        batch: 3,
        lvl: 42,
    },
    {
        id: 'pieceMontee',
        name: 'Pièce Montée',
        short: 'Pièce montée',
        sub: 'Chef-d’œuvre de gala à 3 étages · ×1',
        basePrice: 1320,
        time: 520,
        batch: 1,
        lvl: 50,
    },
];
export const PAT_SHAPE_BY_ID = Object.fromEntries(PAT_SHAPES.map(x => [x.id, x]));

// 8 Bases / Biscuits (tous les IDs vérifiés dans ITEMS)
export const PAT_BASES = [
    { id: 'flour', name: 'Biscuit Joconde', short: 'Joconde', col: '#e8ca8e', colDark: '#b88c46', mult: 1.0, axes: { crisp: 2, melt: 3, fresh: 1, rich: 2 } },
    { id: 'almond', name: 'Dacquoise amande', short: 'Amande', col: '#e2c295', colDark: '#aa7f4b', mult: 1.12, axes: { crisp: 3, melt: 3, fresh: 1, rich: 3 } },
    { id: 'hazelnut', name: 'Feuilletine noisette', short: 'Noisette', col: '#bc8448', colDark: '#7c4e1f', mult: 1.18, axes: { crisp: 5, melt: 2, fresh: 1, rich: 4 } },
    { id: 'pistachio', name: 'Sablé pistache', short: 'Pistache', col: '#8cba68', colDark: '#567f36', mult: 1.24, axes: { crisp: 4, melt: 2, fresh: 2, rich: 3 } },
    { id: 'darkChoc', name: 'Sablé breton cacao', short: 'Cacao', col: '#5c3424', colDark: '#33190f', mult: 1.16, axes: { crisp: 4, melt: 2, fresh: 1, rich: 5 } },
    { id: 'coconut', name: 'Biscuit coco', short: 'Coco', col: '#f2e6cf', colDark: '#bfa984', mult: 1.15, axes: { crisp: 3, melt: 3, fresh: 3, rich: 2 } },
    { id: 'chestnut', name: 'Moelleux châtaigne', short: 'Châtaigne', col: '#9e6d48', colDark: '#694123', mult: 1.18, axes: { crisp: 1, melt: 4, fresh: 1, rich: 4 } },
    { id: 'walnut', name: 'Croquant aux noix', short: 'Noix', col: '#90613a', colDark: '#59361a', mult: 1.14, axes: { crisp: 5, melt: 1, fresh: 1, rich: 4 } },
];
export const PAT_BASE_BY_ID = Object.fromEntries(PAT_BASES.map(x => [x.id, x]));

// 11 Crèmes & Mousses (tous les IDs vérifiés dans ITEMS)
export const PAT_CREAMS = [
    { id: 'vanilla', name: 'Mousse vanille', short: 'Vanille', col: '#faf0d2', colDark: '#d6bf8d', mult: 1.05, axes: { crisp: 0, melt: 4, fresh: 2, rich: 2 } },
    { id: 'darkChoc', name: 'Ganache chocolat noir', short: 'Choc. noir', col: '#4a2417', colDark: '#261008', mult: 1.18, axes: { crisp: 0, melt: 4, fresh: 0, rich: 5 } },
    { id: 'milkChoc', name: 'Crémeux choc. au lait', short: 'Choc. lait', col: '#824d2e', colDark: '#512b16', mult: 1.12, axes: { crisp: 0, melt: 4, fresh: 1, rich: 4 } },
    { id: 'pralines', name: 'Mousseline praliné', short: 'Praliné', col: '#ca8e4e', colDark: '#8f5a24', mult: 1.22, axes: { crisp: 1, melt: 4, fresh: 0, rich: 4 } },
    { id: 'coffee', name: 'Crème moka', short: 'Café', col: '#6e4932', colDark: '#422717', mult: 1.15, axes: { crisp: 0, melt: 3, fresh: 1, rich: 4 } },
    { id: 'tea', name: 'Infusion thé vert', short: 'Thé', col: '#9cba7c', colDark: '#688649', mult: 1.16, axes: { crisp: 0, melt: 3, fresh: 4, rich: 2 } },
    { id: 'caramel', name: 'Caramel beurre salé', short: 'Caramel', col: '#d48936', colDark: '#995714', mult: 1.18, axes: { crisp: 0, melt: 4, fresh: 1, rich: 4 } },
    { id: 'honey', name: 'Mousse au miel', short: 'Miel', col: '#eab94a', colDark: '#b5841d', mult: 1.1, axes: { crisp: 0, melt: 4, fresh: 2, rich: 3 } },
    { id: 'lemon', name: 'Crémeux citron', short: 'Citron', col: '#f5e266', colDark: '#c7ae2c', mult: 1.12, axes: { crisp: 0, melt: 3, fresh: 5, rich: 2 } },
    { id: 'yuzu', name: 'Mousse yuzu', short: 'Yuzu', col: '#ebd156', colDark: '#b89b24', mult: 1.28, axes: { crisp: 0, melt: 3, fresh: 5, rich: 2 } },
    { id: 'champagne', name: 'Sabayon champagne', short: 'Champagne', col: '#f5e2ba', colDark: '#c9ab72', mult: 1.32, axes: { crisp: 0, melt: 4, fresh: 4, rich: 3 } },
];
export const PAT_CREAM_BY_ID = Object.fromEntries(PAT_CREAMS.map(x => [x.id, x]));

// 12 Inserts empilables (0 à 2 couches distinctes visibles en coupe ET en garniture vitrine)
export const PAT_INSERTS = [
    { id: 'strawberry', name: 'Compotée fraise', short: 'Fraise', col: '#d93449', colDark: '#8f1829', mult: 1.1, axes: { fresh: 2, melt: 1 } },
    { id: 'raspberry', name: 'Confit framboise', short: 'Framboise', col: '#be2154', colDark: '#780e31', mult: 1.14, axes: { fresh: 3, melt: 1 } },
    { id: 'cherry', name: 'Griotte confite', short: 'Cerise', col: '#8e152e', colDark: '#520818', mult: 1.14, axes: { fresh: 2, rich: 1 } },
    { id: 'blueberry', name: 'Coulis myrtille', short: 'Myrtille', col: '#4a3885', colDark: '#2a1d54', mult: 1.14, axes: { fresh: 2, rich: 1 } },
    { id: 'passionFruit', name: 'Crémeux passion', short: 'Passion', col: '#f0a01d', colDark: '#ad6b08', mult: 1.2, axes: { fresh: 3, melt: 1 } },
    { id: 'mango', name: 'Brunoise mangue', short: 'Mangue', col: '#f5ae28', colDark: '#b8760e', mult: 1.18, axes: { fresh: 2, melt: 1 } },
    { id: 'pear', name: 'Poire pochée', short: 'Poire', col: '#dcd084', colDark: '#9e9246', mult: 1.1, axes: { fresh: 2, melt: 1 } },
    { id: 'apricot', name: 'Gelée d’abricot', short: 'Abricot', col: '#ea882c', colDark: '#a65410', mult: 1.12, axes: { fresh: 2, melt: 1 } },
    { id: 'fig', name: 'Compote de figue', short: 'Figue', col: '#7e305a', colDark: '#4a1633', mult: 1.18, axes: { rich: 2, melt: 1 } },
    { id: 'cloudberry', name: 'Confit plaquebière', short: 'Plaquebière', col: '#e37e28', colDark: '#9e4c0c', mult: 1.26, axes: { fresh: 3, rich: 1 } },
    { id: 'birchSyrup', name: 'Gelée bouleau', short: 'Bouleau', col: '#ac5f22', colDark: '#6b360d', mult: 1.24, axes: { rich: 2, melt: 1 } },
    { id: 'date', name: 'Caramel de dattes', short: 'Datte', col: '#8c4c24', colDark: '#54290e', mult: 1.22, axes: { rich: 2, melt: 1 } },
];
export const PAT_INSERT_BY_ID = Object.fromEntries(PAT_INSERTS.map(x => [x.id, x]));

// 5 Styles de glaçage
export const PAT_GLAZE_STYLES = [
    { id: 'miroir', name: 'Glaçage miroir', short: 'Miroir', mult: 1.14, desc: 'Lisse et brillant.' },
    { id: 'velours', name: 'Velours poudré', short: 'Velours', mult: 1.16, desc: 'Finition mate au pistolet beurre de cacao.' },
    { id: 'drip', name: 'Drip coulant', short: 'Drip', mult: 1.12, desc: 'Coulées brillantes qui nappent les bords.' },
    { id: 'naked', name: 'Naked cake', short: 'Naked', mult: 1.08, desc: 'Strates apparentes sans glaçage opaque.' },
    { id: 'meringue', name: 'Meringue flambée', short: 'Meringué', mult: 1.15, desc: 'Pointes de meringue dorées au chalumeau.' },
];
export const PAT_GLAZE_STYLE_BY_ID = Object.fromEntries(PAT_GLAZE_STYLES.map(x => [x.id, x]));

// 9 Teintes de glaçage
export const PAT_GLAZE_COLORS = [
    { id: 'ivoire', name: 'Ivoire', fill: '#faf2de', mid: '#ecdcb8', dark: '#bfa87c', shine: '#ffffff' },
    { id: 'cacao', name: 'Cacao noir', fill: '#4f2a1b', mid: '#381b10', dark: '#1e0d06', shine: '#9e6b50' },
    { id: 'rubis', name: 'Rubis', fill: '#ce2c50', mid: '#a31c3c', dark: '#660d22', shine: '#ff9cb2' },
    { id: 'pistache', name: 'Pistache', fill: '#8cc064', mid: '#6ba045', dark: '#416926', shine: '#d1f0b8' },
    { id: 'amethyste', name: 'Améthyste', fill: '#7e50a3', mid: '#5f3780', dark: '#391d52', shine: '#cba9e6' },
    { id: 'caramel', name: 'Caramel', fill: '#dc8832', mid: '#b8681c', dark: '#7a3f09', shine: '#ffd08f' },
    { id: 'citron', name: 'Citron or', fill: '#f5dc54', mid: '#dbb928', dark: '#9c7e0e', shine: '#fff8bf' },
    { id: 'or', name: 'Or impérial', fill: '#e6b442', mid: '#c48f20', dark: '#825909', shine: '#fff0ad' },
    { id: 'nuit', name: 'Bleu nuit', fill: '#32446e', mid: '#212f50', dark: '#11192e', shine: '#849cd1' },
];
export const PAT_GLAZE_COLOR_BY_ID = Object.fromEntries(PAT_GLAZE_COLORS.map(x => [x.id, x]));

// 8 Décors du dessus (0 à 2 combinables)
export const PAT_DECORS = [
    { id: 'fruits', name: 'Couronne de fruits', short: 'Fruits frais', col: '#d93449', col2: '#6b1224', mult: 1.08, item: null },
    { id: 'macarons', name: 'Macarons fins', short: 'Macarons', col: '#ea9cb2', col2: '#9e4d66', mult: 1.12, item: null },
    { id: 'copeaux', name: 'Copeaux chocolat', short: 'Copeaux', col: '#5c2e1c', col2: '#2e140a', mult: 1.07, item: null },
    { id: 'feuilleOr', name: 'Feuille d’or', short: 'Feuille d’or', col: '#f7d154', col2: '#a87810', mult: 1.16, item: null },
    { id: 'rosaces', name: 'Rosaces chantilly', short: 'Rosaces', col: '#fffaf0', col2: '#cbbba0', mult: 1.06, item: null },
    { id: 'choux', name: 'Choux caramélisés', short: 'Choux', col: '#dfa85a', col2: '#8a4c12', mult: 1.1, item: null },
    { id: 'fleurs', name: 'Fleurs de lavande', short: 'Lavande', col: '#9e74cc', col2: '#5f3b8c', mult: 1.12, item: 'lavender' },
    { id: 'epices', name: 'Filaments de safran', short: 'Safran', col: '#de5220', col2: '#8c2808', mult: 1.18, item: 'saffron' },
];
export const PAT_DECOR_BY_ID = Object.fromEntries(PAT_DECORS.map(x => [x.id, x]));

// 6 Présentoirs (rendus avec boutons visuels SVG comme les plateaux de la Fromagerie)
export const PAT_STANDS = [
    { id: 'porcelaine', name: 'Porcelaine bord or', short: 'Porcelaine', mult: 1.0 },
    { id: 'dore', name: 'Socle or et ruban', short: 'Socle or', mult: 1.05 },
    { id: 'marbre', name: 'Plateau marbre', short: 'Marbre', mult: 1.06 },
    { id: 'bois', name: 'Rondin de chêne', short: 'Chêne', mult: 1.02 },
    { id: 'pied', name: 'Présentoir sur pied', short: 'Sur pied', mult: 1.08 },
    { id: 'cloche', name: 'Cloche en verre', short: 'Cloche', mult: 1.12 },
];
export const PAT_STAND_BY_ID = Object.fromEntries(PAT_STANDS.map(x => [x.id, x]));

// 18 Grands Classiques de la Haute Pâtisserie (tous sur les 3 architectures, avec recette visuelle complète pour le Carnet)
export const PAT_CLASSICS = [
    {
        id: 'fraisier',
        name: 'Fraisier Royal',
        shape: 'entremet',
        base: 'almond',
        cream: 'vanilla',
        insert: 'strawberry',
        glazeStyle: 'naked',
        glazeCol: 'ivoire',
        decors: ['fruits', 'feuilleOr'],
        stand: 'porcelaine',
        desc: 'Dacquoise amande, mousseline vanille et fraises fraîches en strates nettes.',
    },
    {
        id: 'opera',
        name: 'Opéra de la Vallée',
        shape: 'entremet',
        base: 'almond',
        cream: 'coffee',
        glazeStyle: 'miroir',
        glazeCol: 'cacao',
        decors: ['feuilleOr'],
        stand: 'dore',
        desc: 'Biscuit Joconde amande, moka intense et glaçage miroir grand cacao.',
    },
    {
        id: 'foretNoire',
        name: 'Forêt-Noire Impériale',
        shape: 'entremet',
        base: 'darkChoc',
        cream: 'darkChoc',
        insert: 'cherry',
        glazeStyle: 'drip',
        glazeCol: 'cacao',
        decors: ['copeaux', 'fruits'],
        stand: 'bois',
        desc: 'Sablé cacao, ganache noire profonde et cœur griotte confite.',
    },
    {
        id: 'tarteCitron',
        name: 'Tarte Citron Meringuée',
        shape: 'tarte',
        base: 'flour',
        cream: 'lemon',
        glazeStyle: 'meringue',
        glazeCol: 'citron',
        decors: ['rosaces'],
        stand: 'porcelaine',
        desc: 'Fond sablé doré, crémeux citron vif et pointes de meringue flambées.',
    },
    {
        id: 'tartePraline',
        name: 'Tarte Grand Praliné',
        shape: 'tarte',
        base: 'hazelnut',
        cream: 'pralines',
        glazeStyle: 'miroir',
        glazeCol: 'caramel',
        decors: ['choux', 'feuilleOr'],
        stand: 'dore',
        desc: 'Feuilletine noisette craquante, mousseline praliné et choux caramélisés.',
    },
    {
        id: 'tarteChocCaramel',
        name: 'Tarte Chocolat Beurre Salé',
        shape: 'tarte',
        base: 'darkChoc',
        cream: 'caramel',
        glazeStyle: 'miroir',
        glazeCol: 'cacao',
        decors: ['copeaux', 'feuilleOr'],
        stand: 'marbre',
        desc: 'Pâte bretonne au cacao, caramel beurre salé coulant et miroir noir.',
    },
    {
        id: 'montBlanc',
        name: 'Mont-Blanc des Alpages',
        shape: 'entremet',
        base: 'chestnut',
        cream: 'vanilla',
        glazeStyle: 'meringue',
        glazeCol: 'ivoire',
        decors: ['rosaces'],
        stand: 'bois',
        desc: 'Moelleux châtaigne, nuage vanille et couronne de meringue dorée.',
    },
    {
        id: 'framboisier',
        name: 'Framboisier Pistache',
        shape: 'entremet',
        base: 'pistachio',
        cream: 'vanilla',
        insert: 'raspberry',
        glazeStyle: 'velours',
        glazeCol: 'rubis',
        decors: ['macarons', 'fruits'],
        stand: 'pied',
        desc: 'Sablé pistache croquant, confit framboise et velours rubis éclatant.',
    },
    {
        id: 'exotique',
        name: 'Soleil des Tropiques',
        shape: 'entremet',
        base: 'coconut',
        cream: 'vanilla',
        insert: 'passionFruit',
        glazeStyle: 'miroir',
        glazeCol: 'citron',
        decors: ['macarons', 'feuilleOr'],
        stand: 'pied',
        desc: 'Biscuit coco torréfié, insert fruit de la passion et miroir solaire.',
    },
    {
        id: 'yuzuImperial',
        name: 'Tarte Yuzu et Thé Vert',
        shape: 'tarte',
        base: 'pistachio',
        cream: 'yuzu',
        glazeStyle: 'velours',
        glazeCol: 'pistache',
        decors: ['macarons'],
        stand: 'marbre',
        desc: 'Sablé pistache, mousse yuzu ciselée et fini velours thé vert.',
    },
    {
        id: 'royaleChoc',
        name: 'Trianon Feuilletine',
        shape: 'entremet',
        base: 'hazelnut',
        cream: 'darkChoc',
        glazeStyle: 'miroir',
        glazeCol: 'cacao',
        decors: ['copeaux', 'feuilleOr'],
        stand: 'cloche',
        desc: 'Croustillant praliné noisette sous une ganache noire miroir.',
    },
    {
        id: 'nordique',
        name: 'Aurore Nordique',
        shape: 'entremet',
        base: 'almond',
        cream: 'vanilla',
        insert: 'cloudberry',
        glazeStyle: 'velours',
        glazeCol: 'ivoire',
        decors: ['fruits', 'feuilleOr'],
        stand: 'cloche',
        desc: 'Neige de vanille et cœur rare à la plaquebière du Grand Nord.',
    },
    {
        id: 'tartePoire',
        name: 'Tarte Belle-Hélène',
        shape: 'tarte',
        base: 'almond',
        cream: 'darkChoc',
        insert: 'pear',
        glazeStyle: 'drip',
        glazeCol: 'cacao',
        decors: ['copeaux'],
        stand: 'porcelaine',
        desc: 'Poires pochées fondantes nappées de chocolat noir sur pâte d’amande.',
    },
    {
        id: 'veloursFigue',
        name: 'Velours Figue et Miel',
        shape: 'entremet',
        base: 'walnut',
        cream: 'honey',
        insert: 'fig',
        glazeStyle: 'velours',
        glazeCol: 'amethyste',
        decors: ['fleurs'],
        stand: 'marbre',
        desc: 'Croquant aux noix, mousse au miel doré et compote de figues violettes.',
    },
    {
        id: 'myrtilleNuit',
        name: 'Tarte Nuit d’Alpage',
        shape: 'tarte',
        base: 'almond',
        cream: 'vanilla',
        insert: 'blueberry',
        glazeStyle: 'velours',
        glazeCol: 'nuit',
        decors: ['fruits', 'fleurs'],
        stand: 'bois',
        desc: 'Coulis sauvage de myrtilles d’altitude sous un velours bleu nuit.',
    },
    {
        id: 'oasisDattes',
        name: 'Mille-Nuits de l’Oasis',
        shape: 'entremet',
        base: 'pistachio',
        cream: 'honey',
        insert: 'date',
        glazeStyle: 'miroir',
        glazeCol: 'or',
        decors: ['epices', 'feuilleOr'],
        stand: 'dore',
        desc: 'Pistache, miel, caramel de dattes et filaments de safran impérial.',
    },
    {
        id: 'pieceMariage',
        name: 'Pièce Montée du Domaine',
        shape: 'pieceMontee',
        base: 'almond',
        cream: 'champagne',
        insert: 'strawberry',
        glazeStyle: 'miroir',
        glazeCol: 'ivoire',
        decors: ['macarons', 'feuilleOr'],
        stand: 'pied',
        desc: 'Trois étages de sabayon au champagne et fraises, dressés pour les mariages.',
    },
    {
        id: 'pieceRoyale',
        name: 'Pièce Montée Or et Choux',
        shape: 'pieceMontee',
        base: 'hazelnut',
        cream: 'pralines',
        insert: 'raspberry',
        glazeStyle: 'drip',
        glazeCol: 'or',
        decors: ['choux', 'feuilleOr'],
        stand: 'cloche',
        desc: 'Trois étages praliné-framboise couronnés de choux caramélisés et d’or.',
    },
];

export const PAT_BOOK_TIERS = [
    { id: 't3', need: 3, n: 3, name: 'Commis Pâtissier', title: 'Commis Pâtissier', coins: 60000, renom: 1, rubans: 0 },
    { id: 't6', need: 6, n: 6, name: 'Chef de Partie', title: 'Chef de Partie', coins: 180000, renom: 2, rubans: 0 },
    { id: 't10', need: 10, n: 10, name: 'Maître Pâtissier', title: 'Maître Pâtissier', coins: 450000, renom: 3, rubans: 1 },
    { id: 't14', need: 14, n: 14, name: 'Artisan d’Or', title: 'Artisan d’Or', coins: 950000, renom: 4, rubans: 0 },
    { id: 't18', need: 18, n: 18, name: 'Grand Maître Sucré', title: 'Grand Maître Sucré', coins: 2200000, renom: 6, rubans: 1 },
];

export const PAT_CEREMONIES = [
    { id: 'mariage', name: 'Mariage au village', mult: 2.1, renom: 2 },
    { id: 'banquet', name: 'Banquet du comice', mult: 1.95, renom: 2 },
    { id: 'anniv', name: 'Gâteau d’anniversaire', mult: 1.85, renom: 1 },
    { id: 'salon', name: 'Réception au Salon', mult: 1.8, renom: 1 },
    { id: 'camping', name: 'Veillée du Camping', mult: 1.9, renom: 1 },
    { id: 'domaine', name: 'Dîner du Grand Domaine', mult: 2.0, renom: 2 },
];
