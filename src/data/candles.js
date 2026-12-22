// 1.236 : Senteurs. Les bougies composées dans le même atelier que les parfums : moules, cires, mèches, effets et ambiances.
import { PERFUME_NOTES } from './perfume.js';

export const CANDLE = {
    n: 3, // bougies par coulée
    qty: 2, // essences par couche
    layers: 3,
    moulds: 2, // moules au départ
    maxMoulds: 4,
    setSec: 300, // une couche prend en cinq minutes
    early: 0.6, // avant 60 % de la prise, les couleurs se mêlent
    late: 3, // au-delà de trois fois la prise, un trait se voit
    finalSec: 2400, // la prise complète avant de démouler
    neat: 0.06, // + 6 % de valeur par couche coulée au bon moment
    priceMult: 1.9,
    perfumeShare: 0.55, // part du prix d'un flacon versé dans une couche
    harmony: [0.9, 1.05, 1.35, 1.8],
    demandHalf: 21600,
    demandPer: 0.04,
    demandFloor: 0.55,
    duo: 1.2, // un coffret parfum et bougie de la même famille
};

// like : les familles que ce moule met en valeur (celle de la première couche)
export const MOULDS = {
    pilier: { id: 'pilier', name: 'Pilier', like: ['boise', 'oriental'], desc: 'Droit et sobre' },
    pot: { id: 'pot', name: 'Pot en terre', like: ['aromatique', 'boise'], desc: 'Posé dans une terre cuite' },
    ruche: { id: 'ruche', name: 'Ruche', like: ['gourmand', 'floral'], desc: 'Une petite ruche en paille' },
    etoile: { id: 'etoile', name: 'Étoile', like: ['boreal', 'oriental'], desc: 'Pour les longues nuits' },
    fleur: { id: 'fleur', name: 'Fleur', like: ['floral', 'hesperide'], desc: 'Cinq pétales de cire' },
    vache: { id: 'vache', name: 'Vache', like: ['gourmand', 'aromatique'], desc: 'La bougie de la maison' },
};
export const MOULD_IDS = Object.keys(MOULDS);

export const WAXES = {
    abeille: { id: 'abeille', name: 'Abeille', col: '#f3d48a', cost: { wax: 3 }, time: 1, power: 1, short: 'simple', desc: 'La cire de la ferme, sans rien ajouter.' },
    miel: { id: 'miel', name: 'Miel', col: '#eeb84a', cost: { wax: 3, honey: 2 }, time: 1.2, power: 1, short: '+20 % de durée', desc: 'Elle fond moins vite : la bougie dure 20 % de plus.' },
    resine: { id: 'resine', name: 'Résine', col: '#d9a05a', cost: { wax: 3, resin: 4 }, time: 1, power: 1.1, short: '+10 % d’effet', desc: 'Elle porte mieux les senteurs : effet 10 % plus fort.' },
};
export const WAX_IDS = Object.keys(WAXES);

export const WICKS = {
    coton: { id: 'coton', name: 'Coton', cost: { cottonThread: 1 }, hours: 4, power: 1, short: '4 h', desc: 'Une flamme régulière pendant 4 heures.' },
    lin: { id: 'lin', name: 'Lin', cost: { linen: 1 }, hours: 8, power: 0.6, short: '8 h, doux', desc: 'Une petite flamme pendant 8 heures, avec 40 % d’effet en moins.' },
    chanvre: { id: 'chanvre', name: 'Chanvre', cost: { hempRope: 1 }, hours: 2, power: 1.5, short: '2 h, vif', desc: 'Une grande flamme pendant 2 heures, avec 50 % d’effet en plus.' },
};
export const WICK_IDS = Object.keys(WICKS);

// l'effet d'une couche selon sa famille ; le nombre d'étoiles de la bougie le multiplie
export const SCENT_FX = {
    hesperide: { per: 2, icon: ['machine', 'mill'], text: n => `Machines ${n} % plus rapides` },
    aromatique: { per: 2, icon: ['item', 'carrot'], text: n => `Cultures du champ ${n} % plus rapides` },
    boreal: { per: 2, icon: ['animal', 'cow'], text: n => `Bêtes ${n} % plus rapides` },
    boise: { per: 10 / 3, icon: ['item', 'wood'], text: n => `Trouvailles au bois et à la mine +${n} %` },
    oriental: { per: 10 / 3, icon: ['ui', 'stall'], text: n => `Clients de l’étal ${n} % plus rapides` },
    gourmand: { per: 5, icon: ['ui', 'coin'], text: n => `Pourboires du comptoir +${n} %` },
    floral: { per: 1, flat: true, icon: ['ui', 'heart'], text: n => `Amitié +${n} à chaque cadeau du jour` },
};

const TOP = ['hesperide', 'floral', 'boise', 'oriental', 'gourmand'];
export const noteFamily = id => {
    const n = PERFUME_NOTES[id];
    if (!n) return 'floral';
    if (n.tag === 'boreal' || n.tag === 'aromatique') return n.tag;
    return TOP[n.v.indexOf(Math.max(...n.v))];
};

// les 12 ambiances : trois couches dans l'ordre, de la première brûlée à la dernière
const A = (id, name, fams, fx, hint) => ({ id, name, fams, fx, hint });
export const AMBIANCES = [
    A('marche', 'Matin de marché', ['hesperide', 'floral', 'gourmand'], 'Prix du grossiste +3 %', 'Un zeste, un bouquet, puis l’odeur des brioches sur la place.'),
    A('gouter', 'Goûter de Mamie', ['gourmand', 'hesperide', 'floral'], 'Haute Pâtisserie vendue 5 % plus cher', 'Le gâteau sort du four, on presse un citron, les fleurs sont sur la table.'),
    A('veillee', 'Veillée d’hiver', ['boise', 'gourmand', 'boreal'], 'Un lot offert de plus dans la fournée de nuit', 'La bûche, le chocolat chaud, et la neige derrière la vitre.'),
    A('pluie', 'Jardin après la pluie', ['aromatique', 'floral', 'boreal'], 'La canicule sèche la terre deux fois moins vite', 'Les herbes mouillées, les corolles, puis l’air froid.'),
    A('menage', 'Grand ménage', ['hesperide', 'aromatique', 'boreal'], 'Ni pucerons ni corbeaux au champ', 'Du citron, du thym, et la fenêtre ouverte sur le givre.'),
    A('sieste', 'Sieste au pré', ['aromatique', 'gourmand', 'floral'], 'Les câlins aux bêtes comptent double', 'L’herbe coupée, une tartine, des pâquerettes.'),
    A('cabane', 'Cabane au fond des bois', ['boise', 'boreal', 'aromatique'], 'Le bûcheron rapporte une charge de plus', 'Le rondin, le sapin, puis la tisane sur le poêle.'),
    A('souk', 'Souk du soir', ['oriental', 'gourmand', 'boise'], 'Une offre de plus chez Zéphyr', 'Les épices en tas, les dattes, les coffres en bois.'),
    A('epices', 'Route des épices', ['oriental', 'boise', 'aromatique'], 'Caravanes et traîneaux 10 % plus rapides', 'La cannelle, le bois des selles, puis le thé à l’étape.'),
    A('nuit', 'Nuit d’été', ['floral', 'oriental', 'hesperide'], 'Deux fois plus de lucioles', 'Un jasmin ouvert, une pincée de poivre, une citronnade.'),
    A('fete', 'Soir de fête', ['gourmand', 'oriental', 'floral'], 'Expérience +3 %', 'Le sucre, le pain d’épices, puis les guirlandes de fleurs.'),
    A('gel', 'Premier gel', ['boreal', 'hesperide', 'boise'], 'L’hiver ralentit deux fois moins les cultures', 'Le givre, une orange, et le feu qu’on rallume.'),
];
export const ambianceOf = fams => AMBIANCES.find(a => fams.length === 3 && a.fams.every((f, k) => f === fams[k])) || null;
export const AMB_TIERS = [
    { n: 3, coins: 30000, rare: 2 },
    { n: 7, coins: 80000, rare: 4 },
    { n: 12, coins: 150000, ruban: 1 },
];

// les commandes décrivent un moment ; la bougie doit porter les deux familles
export const MOMENTS = [
    { id: 'feu', text: 'une soirée d’hiver au coin du feu', fams: ['boise', 'boreal'] },
    { id: 'dimanche', text: 'un dimanche matin, la fenêtre ouverte', fams: ['hesperide', 'aromatique'] },
    { id: 'bain', text: 'un long bain après les foins', fams: ['floral', 'aromatique'] },
    { id: 'noces', text: 'une table de noces', fams: ['floral', 'hesperide'] },
    { id: 'conte', text: 'une histoire lue à voix basse', fams: ['gourmand', 'boise'] },
    { id: 'voyage', text: 'le souvenir d’un voyage lointain', fams: ['oriental', 'hesperide'] },
    { id: 'cuisine', text: 'une cuisine où mijote un ragoût', fams: ['oriental', 'gourmand'] },
    { id: 'neige', text: 'la première neige', fams: ['boreal', 'floral'] },
    { id: 'biblio', text: 'une vieille bibliothèque', fams: ['boise', 'oriental'] },
    { id: 'enfants', text: 'un goûter d’enfants', fams: ['gourmand', 'hesperide'] },
];
export const CANDLE_ORDERS = { max: 2, every: 3000, payMult: 1.75 };
export const CANDLE_GIFT = { base: 3, star3: 1, amb: 1, matchNote: 1 };

// les bougies de la Savonnerie brûlent aussi dans la lanterne, pour le décor seulement
export const PLAIN_CANDLES = ['candle', 'scentedCandle', 'resinCandle', 'patchouliCandle'];
export const PLAIN_COL = { candle: '#f3d48a', scentedCandle: '#e3a6c6', resinCandle: '#d9a05a', patchouliCandle: '#a5764a' };
export const PLAIN_HOURS = 4;
