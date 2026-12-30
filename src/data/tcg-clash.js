// 1.193 : MeuhCG 2.0 — Terrains de Clash 3-Terrains, Pouvoirs Signatures, Maîtrise & Arène Draft.
// 0 émoji Unicode : uniquement des icônes SVG du kit.
import { TCG_CARDS, TCG_RARITY_ORDER } from './tcg.js';
import { TCG_UNIQUE_COLORS, TCG_UNIQUES } from './tcg-pouvoirs.js';

export const TCG_CLASH_TURNS = 4;
export const TCG_CLASH_ENERGY = [2, 3, 4, 5];
export const TCG_CLASH_MAX_SLOTS = 4;
export const TCG_CLASH_DECK_SIZE = 8;
// 1.220 : la mise compte dans les deux sens. Doublée, une défaite coûte ce qu'elle aurait fait gagner en plus.
export const TCG_CONSOLATION = 10; // la 1re défaite du jour contre un adversaire
export const TCG_STAKE_REPLAY = 10; // la mise contre un adversaire déjà battu aujourd'hui
export const TCG_STAKE_ARENA = 25;
export const TCG_ARENA_COST = 60;
export const TCG_ARENA_MAX_WINS = 5;
export const TCG_ARENA_MAX_LOSSES = 2;

export const TCG_LOCATIONS = [
    {
        id: 'champ_dore',
        name: 'Champ Doré',
        short: '+3 Potager',
        desc: 'Les cartes Potager gagnent +3 ici.',
        icon: ['item', 'wheat'],
        col: '#3d9942',
        fam: 'potager',
        famBonus: 3,
    },
    {
        id: 'pre_royal',
        name: 'Pré Royal',
        short: '+3 Élevage',
        desc: 'Les cartes Élevage gagnent +3 ici.',
        icon: ['animal', 'cow'],
        col: '#c47b33',
        fam: 'elevage',
        famBonus: 3,
    },
    {
        id: 'table_fete',
        name: 'Table de Fête',
        short: '+3 Terroir',
        desc: 'Les cartes Terroir gagnent +3 ici.',
        icon: ['item', 'cheese'],
        col: '#d98a1c',
        fam: 'terroir',
        famBonus: 3,
    },
    {
        id: 'port_iles',
        name: 'Port des Îles',
        short: '+3 Horizons',
        desc: 'Les cartes Horizons gagnent +3 ici.',
        icon: ['item', 'mango'],
        col: '#1f9aa8',
        fam: 'horizons',
        famBonus: 3,
    },
    {
        id: 'atelier_maitre',
        name: 'Atelier du Maître',
        short: '+3 Ateliers',
        desc: 'Les cartes Ateliers gagnent +3 ici.',
        icon: ['ui', 'gear'],
        col: '#6366c9',
        fam: 'atelier',
        famBonus: 3,
    },
    {
        id: 'place_bourg',
        name: 'Place du Bourg',
        short: '+3 Village',
        desc: 'Les cartes Village gagnent +3 ici.',
        icon: ['ui', 'village'],
        col: '#c94b6b',
        fam: 'village',
        famBonus: 3,
    },
    {
        id: 'la_forge',
        name: 'La Forge',
        short: '1re carte ×2',
        desc: 'Votre 1re carte jouée ici double sa puissance de base.',
        icon: ['machine', 'forge'],
        col: '#d9532f',
        kind: 'doubleFirst',
    },
    {
        id: 'orage_inverse',
        name: 'Orage Inversé',
        short: 'Plus faible gagne',
        desc: 'Ici, le plus petit total remporte le terrain. Un camp sans carte le perd.',
        icon: ['ui', 'bolt'],
        col: '#5b4bdb',
        kind: 'invert',
    },
    {
        id: 'grand_banquet',
        name: 'Grand Banquet',
        short: '3+ cartes : +4',
        desc: 'Avoir au moins 3 cartes ici donne +4 au terrain.',
        icon: ['item', 'honey'],
        col: '#c98212',
        kind: 'banquet',
    },
    {
        id: 'cave_secrete',
        name: 'Cave Secrète',
        short: 'Carte seule : +5',
        desc: 'Si vous n’avez qu’une seule carte ici, elle gagne +5.',
        icon: ['item', 'emerald'],
        col: '#267d62',
        kind: 'soloLoc',
    },
    {
        id: 'le_marche',
        name: 'Grand Marché',
        short: '1re : +1 Énergie',
        desc: 'Votre 1re carte jouée ici donne +1 Énergie au tour suivant.',
        icon: ['ui', 'tcgToken'],
        col: '#b87a08',
        kind: 'marketEnergy',
    },
    {
        id: 'terre_fertile',
        name: 'Terre Fertile',
        short: '+2 chaque tour',
        desc: 'Toutes vos cartes ici gagnent +2 à chaque fin de tour.',
        icon: ['item', 'sunflower'],
        col: '#4a9e38',
        kind: 'growTurn',
    },
    {
        id: 'moule_dor',
        name: 'Moule d’Or',
        short: 'Rare+ : +3',
        desc: 'Les cartes Rare, Holo, Légendaire et Secrète gagnent +3 ici.',
        icon: ['ui', 'star'],
        col: '#d48c00',
        kind: 'rareBoost',
    },
    {
        id: 'grange_hantee',
        name: 'Grange Brumeuse',
        short: '−2 aux cartes',
        desc: 'Chaque carte ici perd −2 (sauf protégée par Rempart).',
        icon: ['item', 'pumpkin'],
        col: '#6e4c7a',
        kind: 'haunted',
    },
    {
        id: 'le_verrou',
        name: 'Le Verrou',
        short: 'Fermé au Tour 4',
        desc: 'Impossible de jouer de nouvelles cartes ici au Tour 4 !',
        icon: ['machine', 'mill'],
        col: '#4e5d73',
        kind: 'lockLast',
    },
    {
        id: 'foire_vallee',
        name: 'Foire de la Vallée',
        short: 'Révélations ×2',
        desc: 'Les pouvoirs Révélation déclenchés ici sont doublés !',
        icon: ['ui', 'sparkle'],
        col: '#c43b7d',
        kind: 'doubleReveal',
    },
];

export const TCG_LOCATION_BY_ID = Object.fromEntries(TCG_LOCATIONS.map(l => [l.id, l]));

export const TCG_ABILITIES = {
    reveal_buff: {
        id: 'reveal_buff',
        name: 'Élan',
        kind: 'Révélation',
        short: '+2 alliés ici',
        desc: 'Révélation : donne +2 à chacune de vos autres cartes sur ce terrain.',
        col: '#2e8b57',
    },
    sabotage: {
        id: 'sabotage',
        name: 'Sabotage',
        kind: 'Révélation',
        short: '−3 ennemi ici',
        desc: 'Révélation : retire 3 à la carte adverse la plus forte sur ce terrain.',
        col: '#c93b4b',
    },
    solo: {
        id: 'solo',
        name: 'Solitaire',
        kind: 'Continu',
        short: '+5 si seule',
        desc: 'Continu : +5 si c’est votre seule carte sur ce terrain.',
        col: '#3b73c9',
    },
    swarm: {
        id: 'swarm',
        name: 'Troupeau',
        kind: 'Continu',
        short: '+3 / même fam.',
        desc: 'Continu : +3 par autre carte de sa famille sur ce terrain.',
        col: '#c47b33',
    },
    adjacent: {
        id: 'adjacent',
        name: 'Rayonnement',
        kind: 'Continu',
        short: '+2 terrains voisins',
        desc: 'Continu : donne +2 aux terrains adjacents (gauche et droite).',
        col: '#d98a00',
    },
    energy: {
        id: 'energy',
        name: 'Récolte',
        kind: 'Révélation',
        short: '+1 Énergie, +1',
        desc: 'Révélation : +1 Énergie au tour suivant, et la carte gagne +1.',
        col: '#1f9aa8',
    },
    mirror: {
        id: 'mirror',
        name: 'Embuscade',
        kind: 'Révélation',
        short: '+3 si ennemi ici',
        desc: 'Révélation : gagne +3 si l’adversaire a déjà au moins une carte ici.',
        col: '#7c45c9',
    },
    finisher: {
        id: 'finisher',
        name: 'Apothéose',
        kind: 'Continu',
        short: '+5 au Tour 4',
        desc: 'Continu : gagne +5 si jouée au dernier tour (Tour 4).',
        col: '#b8326a',
    },
    feast: {
        id: 'feast',
        name: 'Festin',
        kind: 'Révélation',
        short: '+2 si combo (2+)',
        desc: 'Révélation : gagne +2 si vous jouez au moins 2 cartes pendant ce tour.',
        col: '#d97218',
    },
    shield: {
        id: 'shield',
        name: 'Rempart',
        kind: 'Continu',
        short: 'Protège +2',
        desc: 'Continu : annule les malus adverses et de terrain ici, et gagne +2.',
        col: '#4a54b5',
    },
    double: {
        id: 'double',
        name: 'Savoir-faire',
        kind: 'Révélation',
        short: '+3 si favorable',
        desc: 'Révélation : gagne +3 si le terrain donne un bonus ou accueille un allié.',
        col: '#5865c4',
    },
    chroma: {
        id: 'chroma',
        name: 'Aura Chroma',
        kind: 'Révélation',
        short: '+2 tous terrains',
        desc: 'Révélation : donne +2 de puissance à vos 3 terrains.',
        col: '#d63384',
    },
};

const FAM_ABILITY_POOLS = {
    potager: ['energy', 'reveal_buff', 'feast', 'swarm'],
    elevage: ['swarm', 'solo', 'shield', 'reveal_buff'],
    terroir: ['feast', 'reveal_buff', 'adjacent', 'double'],
    horizons: ['mirror', 'sabotage', 'solo', 'energy'],
    atelier: ['double', 'shield', 'adjacent', 'finisher'],
    village: ['reveal_buff', 'adjacent', 'feast', 'mirror'],
};

function cardHash(id) {
    let h = 2166136261;
    const s = String(id || '');
    for (let i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
}

// 1.292 : chaque Légendaire et chaque Secrète a son pouvoir à elle ; les autres se partagent les douze ci-dessus
const UNIQUES = Object.fromEntries(TCG_CARDS.filter(c => TCG_UNIQUES[c.id]).map(c => [c.id, { ...TCG_UNIQUES[c.id], col: TCG_UNIQUE_COLORS[c.rarity] }]));

export function tcgCardAbility(card) {
    if (!card) return TCG_ABILITIES.reveal_buff;
    if (UNIQUES[card.id]) return UNIQUES[card.id];
    const pool = FAM_ABILITY_POOLS[card.family] || FAM_ABILITY_POOLS.potager;
    return TCG_ABILITIES[pool[cardHash(card.id) % pool.length]];
}

const RARITY_ENERGY = { C: 1, U: 2, R: 2, F: 3, L: 4, S: 4 };

// 1.261 : réglé sur des centaines de milliers de parties simulées (tools/dev/check-tcg.mjs).
// Une Légendaire coûtait autant qu'une Secrète sans en avoir l'Aura : c'était la pire carte à 4 énergies.
const CLASH_FLOOR = { 1: 3, 2: 5, 3: 8, 4: 10 };
const CLASH_LEGEND = 3;

export function tcgCardClashStats(card) {
    if (!card) return { energy: 1, power: 3, ability: TCG_ABILITIES.reveal_buff };
    const energy = RARITY_ENERGY[card.rarity] || 1;
    const avg = Math.round((card.stats[0] + card.stats[1] + card.stats[2]) / 3);
    const power = Math.max(CLASH_FLOOR[energy], avg) + (card.rarity === 'L' ? CLASH_LEGEND : 0);
    const ability = tcgCardAbility(card);
    return { energy, power, ability };
}

export const TCG_MASTERY_TIERS = [
    { level: 1, need: 2, name: 'Relief', short: 'Niv. 1', desc: 'Relief gravé autour de la carte.' },
    { level: 2, need: 5, name: 'Hors cadre', short: 'Niv. 2', desc: 'L’image déborde du cadre.' },
    { level: 3, need: 10, name: 'Reflets', short: 'Niv. 3', desc: 'La carte brille au classeur et en duel.' },
    { level: 4, need: 20, name: 'Sceau d’Or', short: 'MAX', desc: 'Couronne dorée, et +1 Puissance en Clash.' },
];

export function tcgMasteryInfo(wins = 0) {
    const w = Math.max(0, Number(wins) || 0);
    let level = 0;
    let current = null;
    let next = TCG_MASTERY_TIERS[0];
    for (let i = 0; i < TCG_MASTERY_TIERS.length; i++) {
        const t = TCG_MASTERY_TIERS[i];
        if (w >= t.need) {
            level = t.level;
            current = t;
            next = TCG_MASTERY_TIERS[i + 1] || null;
        }
    }
    const prevNeed = current ? current.need : 0;
    const pct = next ? Math.min(100, Math.round(((w - prevNeed) / (next.need - prevNeed)) * 100)) : 100;
    return { level, wins: w, current, next, pct };
}

// 1.292 : le caractère d'un adversaire. sure : à partir de quelles chances il double ; bluff : la part de tours où il double
// sans rien avoir ; fold : sous quelles chances il se couche quand vous avez doublé.
export const TCG_TEMPERS = {
    bluffeur: { id: 'bluffeur', hint: 'Bluffe souvent', sure: 0.75, bluff: 0.35, fold: 0.18 },
    prudent: { id: 'prudent', hint: 'Se couche vite', sure: 0.88, bluff: 0, fold: 0.34 },
    tetu: { id: 'tetu', hint: 'Ne se couche jamais', sure: 0.72, bluff: 0.06, fold: 0 },
    fonceur: { id: 'fonceur', hint: 'Double très tôt', sure: 0.56, bluff: 0.1, fold: 0.08 },
    malin: { id: 'malin', hint: 'Bluffe rarement', sure: 0.78, bluff: 0.1, fold: 0.24 },
};
const TEMPER_OF = {
    v_theo: 'bluffeur', v_lucie: 'fonceur', v_marcel: 'tetu', v_paul: 'prudent', v_odile: 'malin', v_gaston: 'fonceur',
    v_ines: 'bluffeur', v_jules: 'fonceur', v_morgane: 'bluffeur', v_idris: 'malin', v_tuomas: 'tetu', v_mei: 'prudent',
    v_agathe: 'prudent', v_kenji: 'tetu', v_lina: 'malin', v_anatole: 'prudent', v_duval: 'bluffeur', v_odette: 'malin',
};
export const tcgTemper = id => TCG_TEMPERS[TEMPER_OF[id]] || Object.values(TCG_TEMPERS)[cardHash(id) % 5];

// 1.292 : la règle du mois, pour les Clash hors Arène et pour les deux camps. loc : ce terrain est toujours en jeu ;
// fam : +1 à ces cartes ; energy : de quoi jouer plus dès le premier tour. back : le dos de carte à gagner en Ligue Or.
export const TCG_MONTHS = [
    { name: 'Les veillées', desc: 'La Table de Fête est toujours en jeu.', loc: 'table_fete', back: 'mois1', backName: 'Veillée' },
    { name: 'Le grand froid', desc: 'La Grange Brumeuse est toujours en jeu.', loc: 'grange_hantee', back: 'mois2', backName: 'Flocon' },
    { name: 'Les semis', desc: 'Les cartes Potager ont +1.', fam: 'potager', back: 'mois3', backName: 'Jeune pousse' },
    { name: 'Les giboulées', desc: 'L’Orage Inversé est toujours en jeu.', loc: 'orage_inverse', back: 'mois4', backName: 'Giboulée' },
    { name: 'La montée aux alpages', desc: 'Les cartes Élevage ont +1.', fam: 'elevage', back: 'mois5', backName: 'Cloche fleurie' },
    { name: 'Les longues journées', desc: 'Une énergie de plus au premier tour.', energy: 1, back: 'mois6', backName: 'Grand soleil' },
    { name: 'La moisson', desc: 'Le Champ Doré est toujours en jeu.', loc: 'champ_dore', back: 'mois7', backName: 'Gerbe de blé' },
    { name: 'Le grand large', desc: 'Les cartes Horizons ont +1.', fam: 'horizons', back: 'mois8', backName: 'Voilier' },
    { name: 'Les vendanges', desc: 'Les cartes Terroir ont +1.', fam: 'terroir', back: 'mois9', backName: 'Grappe' },
    { name: 'La grande foire', desc: 'La Foire de la Vallée est toujours en jeu.', loc: 'foire_vallee', back: 'mois10', backName: 'Citrouille' },
    { name: 'Les soirées d’atelier', desc: 'Les cartes Ateliers ont +1.', fam: 'atelier', back: 'mois11', backName: 'Lanterne' },
    { name: 'La fête du village', desc: 'Les cartes Village ont +1.', fam: 'village', back: 'mois12', backName: 'Sapin' },
];
export const TCG_MONTH_BACK_RANK = 'or';

export const TCG_ARENA_REWARDS = [
    { wins: 0, tokens: 20, dust: 15, packs: 0, goldPacks: 0, leaguePts: 5, title: 'Coffre d’Initiation' },
    { wins: 1, tokens: 45, dust: 25, packs: 0, goldPacks: 0, leaguePts: 12, title: 'Coffre de Bronze' },
    { wins: 2, tokens: 80, dust: 40, packs: 0, goldPacks: 0, leaguePts: 22, title: 'Coffre d’Argent' },
    { wins: 3, tokens: 115, dust: 60, packs: 1, goldPacks: 0, leaguePts: 36, title: 'Coffre d’Or' },
    { wins: 4, tokens: 160, dust: 100, packs: 1, goldPacks: 0, leaguePts: 56, title: 'Coffre de Platine' },
    { wins: 5, tokens: 220, dust: 150, packs: 0, goldPacks: 1, leaguePts: 90, title: 'Coffre de Champion' },
];

const CHASE_CACHE = {};

export function tcgSeriesChaseCards(seriesId) {
    if (CHASE_CACHE[seriesId]) return CHASE_CACHE[seriesId];
    const pool = seriesId === 'gold' ? TCG_CARDS : TCG_CARDS.filter(c => c.series === seriesId);
    const ranked = [...pool].sort((a, b) => {
        const ra = TCG_RARITY_ORDER.indexOf(a.rarity);
        const rb = TCG_RARITY_ORDER.indexOf(b.rarity);
        if (rb !== ra) return rb - ra;
        const sa = a.stats[0] + a.stats[1] + a.stats[2];
        const sb = b.stats[0] + b.stats[1] + b.stats[2];
        return sb - sa;
    });
    const out = ranked.slice(0, 3);
    CHASE_CACHE[seriesId] = out;
    return out;
}
