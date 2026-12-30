// 1.193 : Moteur MeuhCG 2.0 — Clash 3-Terrains (4 tours, Snap ×2, Retraite), Maîtrise & Arène Draft.
import { state } from '../core/state.js';
import { toast, sfx } from '../core/bus.js';
import { VILLAGERS } from '../data/village.js';
import { addFriendship } from './village.js';
import { TCG_CARD_BY_ID, TCG_CARDS, TCG_RARITY_ORDER, TCG_VILLAGER_DUELS } from '../data/tcg.js';
import {
    TCG_ARENA_COST,
    TCG_ARENA_MAX_LOSSES,
    TCG_ARENA_MAX_WINS,
    TCG_ARENA_REWARDS,
    TCG_CLASH_DECK_SIZE,
    TCG_CLASH_ENERGY,
    TCG_CLASH_MAX_SLOTS,
    TCG_CLASH_TURNS,
    TCG_CONSOLATION,
    TCG_LOCATION_BY_ID,
    TCG_LOCATIONS,
    TCG_MONTHS,
    TCG_STAKE_ARENA,
    TCG_STAKE_REPLAY,
    tcgCardClashStats,
    tcgMasteryInfo,
    tcgTemper,
} from '../data/tcg-clash.js';
import { ensureTcg, tcgOwnedCount, tcgAwardLeaguePts, tcgDailyWinsBox, tcgDay, tcgMonth, tcgOpponents } from './tcg.js';

function shuffle(arr) {
    const out = [...arr];
    for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
}

export function tcgCardMastery(cardId) {
    const T = state.tcg;
    const wins = (T && T.mastery && T.mastery[cardId]) || 0;
    return tcgMasteryInfo(wins);
}

// Les 8 cartes du Clash : celles du joueur, complétées par une courbe d'énergie équilibrée
const clashOf = id => tcgCardClashStats(TCG_CARD_BY_ID[id]);
const CLASH_CURVE = { 1: 3, 2: 3, 3: 1, 4: 1 };
export function tcgFillClashDeck(T, start) {
    const chosen = [...start];
    const rest = TCG_CARDS.filter(c => (T.cards[c.id] || 0) > 0 && !chosen.includes(c.id)).sort((a, b) => clashOf(b.id).power - clashOf(a.id).power);
    const count = e => chosen.filter(id => clashOf(id).energy === e).length;
    for (const c of rest) {
        const e = clashOf(c.id).energy;
        if (chosen.length < TCG_CLASH_DECK_SIZE && count(e) < CLASH_CURVE[e]) chosen.push(c.id);
    }
    // pas assez de cartes d'une énergie : les moins chères d'abord
    for (const c of rest.sort((a, b) => clashOf(a.id).energy - clashOf(b.id).energy)) {
        if (chosen.length < TCG_CLASH_DECK_SIZE && !chosen.includes(c.id)) chosen.push(c.id);
    }
    return chosen;
}

// 1.220 : le deck du Clash se choisit (avant : le deck de 5 cartes et trois autres, sans le dire)
export function tcgClashDeck() {
    const T = ensureTcg();
    if (!Array.isArray(T.clashDeck)) {
        const start = (T.deck || []).slice(0, TCG_CLASH_DECK_SIZE);
        if (tcgOwnedCount() < TCG_CLASH_DECK_SIZE) return tcgFillClashDeck(T, start);
        T.clashDeck = tcgFillClashDeck(T, start);
    }
    return T.clashDeck;
}

// 1.292 : trois decks de Clash. Un deck vide se complète tout seul, comme les places libres.
export function tcgSelectClashDeck(idx) {
    const T = ensureTcg();
    if (![0, 1, 2].includes(idx) || idx === T.clashIdx) return false;
    T.clashDecks[T.clashIdx] = [...tcgClashDeck()];
    T.clashIdx = idx;
    T.clashDeck = [...T.clashDecks[idx]];
    sfx('click');
    return true;
}
export const tcgClashDeckName = i => ensureTcg().clashNames[i] || `Deck ${i + 1}`;
export function tcgRenameClashDeck(i, name) {
    const n = String(name || '').trim().slice(0, 14);
    if (!n) return false;
    ensureTcg().clashNames[i] = n;
    return true;
}

export function tcgToggleClashDeck(id) {
    const T = ensureTcg();
    if (!TCG_CARD_BY_ID[id] || !(T.cards[id] > 0)) return false;
    const deck = [...tcgClashDeck()];
    const i = deck.indexOf(id);
    if (i >= 0) deck.splice(i, 1);
    else if (deck.length >= TCG_CLASH_DECK_SIZE) {
        toast(`Votre deck de Clash contient déjà ${TCG_CLASH_DECK_SIZE} cartes : retirez-en une d’abord.`, ['ui', 'meuhcg']);
        return false;
    } else deck.push(id);
    T.clashDeck = deck;
    sfx(i >= 0 ? 'click' : 'pop');
    return true;
}

export function tcgAutoClashDeck() {
    const T = ensureTcg();
    T.clashDeck = tcgFillClashDeck(T, []);
    sfx('level');
    return true;
}

function buildPlayerClashDeck(T) {
    const owned = TCG_CARDS.filter(c => (T.cards[c.id] || 0) > 0);
    if (owned.length < 5) return null;
    const chosen = tcgFillClashDeck(T, tcgClashDeck());
    // moins de 8 cartes différentes : des copies complètent
    for (let i = 0; chosen.length < TCG_CLASH_DECK_SIZE; i++) chosen.push(owned[i % owned.length].id);
    return chosen;
}

// Ce que la partie rapporte ou coûte à la mise actuelle : { mult, win, lose, fold } (lose et fold : négatifs quand on perd)
export function tcgClashStakes(C) {
    const T = ensureTcg();
    const box = tcgDailyWinsBox(T);
    const base = C.arena ? TCG_STAKE_ARENA : box.ids.includes(C.oppId) ? TCG_STAKE_REPLAY : C.reward;
    const mult = C.stake / 2;
    const consolation = C.arena || !box.lost.includes(C.oppId) ? TCG_CONSOLATION : 0;
    const cost = n => -Math.min(T.tokens, Math.round(n)) || 0;
    return {
        mult,
        win: Math.round(base * mult),
        lose: mult > 1 ? cost(base * (mult / 2)) : consolation,
        // refuser une mise doublée par l'adversaire ne coûte rien
        fold: C.pSnapped ? cost((base * mult) / 4) : 0,
        // il faut pouvoir payer la défaite pour doubler
        need: Math.round((base * Math.min(4, mult * 2)) / 2),
    };
}

// 1.261 : un vrai deck pour chaque adversaire. Ses cartes à lui d'abord, mais jamais plus de cartes chères
// qu'il ne peut en jouer (Mamie Odette gardait la moitié de sa main), puis des cartes de ses familles.
const OPP_CURVES = { 1: { 1: 4, 2: 3, 3: 1, 4: 0 }, 2: { 1: 3, 2: 4, 3: 1, 4: 0 }, 3: { 1: 3, 2: 3, 3: 1, 4: 1 }, 4: { 1: 2, 2: 3, 3: 1, 4: 2 } };
export function tcgOppClashDeck(opp) {
    const lvl = Math.max(1, Math.min(4, opp.diff || 2));
    const curve = OPP_CURVES[lvl];
    const own = shuffle((opp.deck || []).filter(id => TCG_CARD_BY_ID[id]));
    const fams = new Set([opp.terrain, ...own.map(id => TCG_CARD_BY_ID[id].family)]);
    const deck = [];
    for (const e of [1, 2, 3, 4]) {
        const mine = own.filter(id => clashOf(id).energy === e).slice(0, curve[e]);
        const rest = TCG_CARDS.filter(c => fams.has(c.family) && clashOf(c.id).energy === e && !own.includes(c.id)).sort((a, b) => clashOf(b.id).power - clashOf(a.id).power);
        // du plus facile au maître : le bas du panier, tout, la moitié haute, le meilleur tiers
        const pool = lvl === 1 ? rest.slice(-Math.ceil(rest.length / 2)) : lvl === 2 ? rest : rest.slice(0, Math.max(curve[e], Math.ceil(rest.length / (lvl === 3 ? 2 : 3))));
        deck.push(...mine, ...shuffle(pool).slice(0, curve[e] - mine.length).map(c => c.id));
    }
    for (const c of shuffle(TCG_CARDS)) {
        if (deck.length >= TCG_CLASH_DECK_SIZE) break;
        if (clashOf(c.id).energy <= 2 && !deck.includes(c.id)) deck.push(c.id);
    }
    return deck;
}

// ---- Ce que chaque carte posée apporte ----
// Un double ou un œuf (tok) n'a que sa puissance : ni énergie, ni pouvoir.
const ab = x => (x.tok || !TCG_CARD_BY_ID[x.id] ? '' : clashOf(x.id).ability.id);
const cardsOf = (loc, side) => (side === 'p' ? loc.pCards : loc.oCards);
const other = side => (side === 'p' ? 'o' : 'p');
const allCards = (C, side) => C.locs.flatMap(l => cardsOf(l, side));
const near = li => [li - 1, li + 1].filter(i => i >= 0 && i < 3);
const famOf = x => TCG_CARD_BY_ID[x.id]?.family;
const cheap = x => !x.tok && clashOf(x.id).energy === 1;

// La règle d'un terrain ouvert. Le Capybara Nénuphar l'endort, pour les deux camps.
export function tcgClashLocRule(loc) {
    if (!loc.revealed || [...loc.pCards, ...loc.oCards].some(x => ab(x) === 'u_h40')) return null;
    return TCG_LOCATION_BY_ID[loc.id] || null;
}

const shielded = (C, li, side) => cardsOf(C.locs[li], side).some(x => ab(x) === 'shield') || allCards(C, side).some(x => ab(x) === 'u_h23');

// Les Continus qui changent la puissance de la carte qui les porte
const OWN = {
    solo: ({ allies }) => (allies.length === 1 ? 5 : 0),
    swarm: ({ x, allies }) => allies.filter(y => y !== x && famOf(y) === famOf(x)).length * 3,
    finisher: ({ x }) => (x.playedTurn === TCG_CLASH_TURNS ? 5 : 0),
    shield: () => 2,
    u_t40: ({ x }) => (x.playedTurn < TCG_CLASH_TURNS ? 5 : 0),
    u_h23: () => 3,
    u_h40: () => 3,
    u_p23: ({ C, side }) => C.locs.filter(l => cardsOf(l, side).length).length * 2,
    u_p40: ({ C, side }) => allCards(C, side).length - 1,
    u_a32: ({ C, side }) => new Set(allCards(C, side).map(famOf)).size,
    u_z31: ({ C, side, x }) => allCards(C, side).filter(y => y !== x && ['atelier', 'village'].includes(famOf(y))).length * 2,
    u_c30: ({ allies }) => (allies.length >= 3 ? 6 : 0),
    u_t24: ({ C, side }) => allCards(C, side).filter(cheap).length * 2,
    u_h24: ({ allies, foes }) => (allies.length <= foes.length ? 6 : 0),
    u_p25: ({ allies }) => (TCG_CLASH_MAX_SLOTS - allies.length) * 3,
    u_f34: ({ C, side, li }) => near(li).reduce((n, i) => n + cardsOf(C.locs[i], side).length, 0) * 2,
    u_a33: ({ C }) => (C.stake > 2 ? 8 : 4),
    u_a34: ({ allies }) => (new Set(allies.map(famOf)).size >= 3 ? 7 : 0),
    u_z33: () => 4,
    u_m33: ({ C, side, x }) => new Set(allCards(C, side).filter(y => y !== x).map(y => TCG_CARD_BY_ID[y.id]?.rarity)).size * 2,
    u_m35: () => 4,
    u_k32: ({ C, side }) => (allCards(C, side).length > allCards(C, other(side)).length ? 8 : 0),
    u_k33: ({ C, side }) => {
        const fams = allCards(C, side).map(famOf);
        return new Set(fams.filter((f, i) => fams.indexOf(f) !== i)).size * 3;
    },
    u_r35: () => 3,
    u_c33: ({ C }) => (C.locs.some(l => tcgClashLocRule(l)?.fam) ? 6 : 0),
};

export function tcgClashCardPower(cardObj, locIdx, side, C) {
    const c = TCG_CARD_BY_ID[cardObj.id];
    if (!c) return 0;
    const loc = C.locs[locIdx];
    const rule = tcgClashLocRule(loc);
    const allies = cardsOf(loc, side);
    const foes = cardsOf(loc, other(side));
    const hasShield = shielded(C, locIdx, side);

    let p = cardObj.base + (cardObj.bonus || 0);
    if (cardObj.malus && !hasShield) p -= cardObj.malus;

    const own = OWN[ab(cardObj)];
    if (own) p += own({ x: cardObj, li: locIdx, side, C, allies, foes });

    // Ce que les autres cartes posées lui donnent ou lui retirent
    const mates = allies.filter(x => x !== cardObj);
    p += mates.filter(x => ab(x) === 'u_g32').length * 3;
    if (ab(cardObj) === 'u_c32' && mates.some(x => famOf(x) === 'elevage')) p += 4;
    if (c.family === 'elevage' && mates.some(x => ab(x) === 'u_c32')) p += 4;
    if (c.family === 'elevage') p += allCards(C, side).filter(x => x !== cardObj && ab(x) === 'u_r31').length * 2;
    if (c.family === TCG_MONTHS[C.month]?.fam) p += 1;
    if (!hasShield) p -= foes.filter(x => ab(x) === 'u_r35' && x.playedTurn < cardObj.playedTurn).length * 4;
    if (!hasShield) p -= allCards(C, other(side)).filter(x => ab(x) === 'u_z32').length;

    // Effets continus du terrain (si révélé)
    if (rule) {
        if (rule.fam && c.family === rule.fam) p += rule.famBonus || 3;
        if (rule.kind === 'soloLoc' && allies.length === 1) p += 5;
        if (rule.kind === 'rareBoost' && TCG_RARITY_ORDER.indexOf(c.rarity) >= 2) p += 3;
        if (rule.kind === 'haunted' && !hasShield) p -= 2;
    }
    return Math.max(allies.some(x => ab(x) === 'u_c35') ? 8 : 0, p);
}

export function tcgClashEvalBoard(C) {
    const pTotals = [0, 0, 0];
    const oTotals = [0, 0, 0];

    for (let i = 0; i < 3; i++) {
        const loc = C.locs[i];
        const locDef = tcgClashLocRule(loc);
        let pt = loc.pAura || 0;
        let ot = loc.oAura || 0;
        for (const cardObj of loc.pCards) pt += tcgClashCardPower(cardObj, i, 'p', C);
        for (const cardObj of loc.oCards) ot += tcgClashCardPower(cardObj, i, 'o', C);
        if (locDef && locDef.kind === 'banquet') {
            if (loc.pCards.length >= 3) pt += 4;
            if (loc.oCards.length >= 3) ot += 4;
        }
        pTotals[i] = Math.max(0, pt);
        oTotals[i] = Math.max(0, ot);
    }

    // Les Continus qui donnent à des terrains entiers
    for (const [side, totals] of [['p', pTotals], ['o', oTotals]]) {
        C.locs.forEach((loc, i) => {
            for (const x of cardsOf(loc, side)) {
                const a = ab(x);
                if (a === 'adjacent') near(i).forEach(k => (totals[k] += 2));
                if (a === 'u_z30') for (let k = i + 1; k < 3; k++) totals[k] += 3;
                if (a === 'u_r30') C.locs.forEach((l, k) => cardsOf(l, side).length === 1 && (totals[k] += 4));
                if (a === 'u_p24') C.locs.forEach((l, k) => cardsOf(l, side).length >= 2 && (totals[k] += 3));
            }
        });
    }

    const winners = [0, 1, 2].map(i => {
        const loc = C.locs[i];
        const locDef = tcgClashLocRule(loc);
        const pt = pTotals[i];
        const ot = oTotals[i];
        if (pt === ot) {
            const p = loc.pCards.some(x => ab(x) === 'u_m35');
            const o = loc.oCards.some(x => ab(x) === 'u_m35');
            return p === o ? 'draw' : p ? 'p' : 'o';
        }
        if (locDef && locDef.kind === 'invert') {
            // Orage Inversé : le plus petit total NON NUL gagne (si un camp est à 0, il perd)
            if (pt === 0) return 'o';
            if (ot === 0) return 'p';
            return pt < ot ? 'p' : 'o';
        }
        return pt > ot ? 'p' : 'o';
    });

    const pWins = winners.filter(w => w === 'p').length;
    const oWins = winners.filter(w => w === 'o').length;
    const pSum = pTotals[0] + pTotals[1] + pTotals[2];
    const oSum = oTotals[0] + oTotals[1] + oTotals[2];
    return { pTotals, oTotals, winners, pWins, oWins, pSum, oSum };
}

export function tcgStartClash(oppId, opts = {}) {
    const T = ensureTcg();
    const opps = tcgOpponents();
    const opp = opps.find(o => o.id === oppId) || opps[0];
    if (!opp) return null;

    let pDeck;
    if (opts.arena && T.arena && Array.isArray(T.arena.deck) && T.arena.deck.length === TCG_CLASH_DECK_SIZE) {
        pDeck = shuffle(T.arena.deck);
    } else {
        const built = buildPlayerClashDeck(T);
        if (!built) {
            toast('Il vous faut au moins 5 cartes pour lancer un Clash.', ['ui', 'meuhcg']);
            return null;
        }
        pDeck = shuffle(built);
    }
    const oDeck = shuffle(tcgOppClashDeck(opp));

    // la règle du mois ne vaut pas en Arène
    const month = opts.arena ? null : tcgMonth() % 12;
    const rule = TCG_MONTHS[month] || {};
    const three = shuffle(TCG_LOCATIONS).slice(0, 3);
    if (rule.loc && !three.some(l => l.id === rule.loc)) three[Math.floor(Math.random() * 3)] = TCG_LOCATION_BY_ID[rule.loc];
    const extra = rule.energy || 0;
    const pickedLocs = three
        .map((l, idx) => ({
            id: l.id,
            revealed: idx === 0,
            pCards: [],
            oCards: [],
            pAura: 0,
            oAura: 0,
        }));

    T.clash = {
        oppId: opp.id,
        oppName: opp.name,
        oppRole: opp.role,
        oppArt: opp.art,
        oppDiff: opp.diff || 2,
        oppDiffLabel: opp.diffLabel || 'Moyen',
        reward: Math.max(30, opp.reward || 50),
        quote: opp.quote || '« Trois terrains, quatre tours : montre-moi ta stratégie ! »',
        winQuote: opp.winQuote || '« Superbe lecture des terrains ! »',
        loseQuote: opp.loseQuote || '« J’avais préparé ce dernier tour ! »',
        liveQuote: opp.quote || '« Trois terrains, quatre tours : montre-moi ta stratégie ! »',
        arena: !!opts.arena,
        turn: 1,
        maxTurns: TCG_CLASH_TURNS,
        month,
        energyMax: TCG_CLASH_ENERGY[0] + extra,
        energyLeft: TCG_CLASH_ENERGY[0] + extra,
        pBonusEnergy: 0,
        oBonusEnergy: extra,
        stake: 2,
        pSnapped: false,
        oSnapped: false,
        pHand: pDeck.slice(0, 4),
        pDraw: pDeck.slice(4),
        oHand: oDeck.slice(0, 4),
        oDraw: oDeck.slice(4),
        staged: [], // [{ cardId, locIdx, energy }]
        playedIds: [],
        locs: pickedLocs,
        lastLog: [],
        comboCount: 0,
        done: false,
        result: null, // 'win' | 'lose' | 'draw' | 'retreat'
        gainTokens: 0,
        leagueGain: 0,
        leagueUp: null,
        masteryUps: [],
    };
    sfx('tcgFlip');
    return T.clash;
}

export function tcgClashStage(handIdx, locIdx) {
    const T = ensureTcg();
    const C = T.clash;
    if (!C || C.done) return false;
    const cardId = C.pHand[handIdx];
    const loc = C.locs[locIdx];
    if (!cardId || !loc) return false;
    const card = TCG_CARD_BY_ID[cardId];
    if (!card) return false;
    if (tcgClashLocRule(loc)?.kind === 'lockLast' && C.turn >= C.maxTurns) {
        toast('Le Verrou est fermé au dernier tour !', ['ui', 'tcgDuel']);
        sfx('error');
        return false;
    }
    const stagedHere = C.staged.filter(s => s.locIdx === locIdx).length;
    if (loc.pCards.length + stagedHere >= TCG_CLASH_MAX_SLOTS) {
        toast('Ce terrain est déjà complet (4 cartes max).', ['ui', 'tcgDuel']);
        sfx('error');
        return false;
    }
    const st = tcgCardClashStats(card);
    if (st.energy > C.energyLeft) {
        toast(`Pas assez d’énergie (${C.energyLeft}/${st.energy}).`, ['ui', 'bolt']);
        sfx('error');
        return false;
    }
    C.pHand.splice(handIdx, 1);
    C.energyLeft -= st.energy;
    C.staged.push({ cardId, locIdx, energy: st.energy, at: handIdx });
    sfx('pop');
    return true;
}

// 1.249 : la carte reprise retrouve sa place dans la main
const backToHand = (C, item) => C.pHand.splice(Math.min(item.at ?? C.pHand.length, C.pHand.length), 0, item.cardId);

export function tcgClashUnstage(stagedIdx) {
    const T = ensureTcg();
    const C = T.clash;
    if (!C || C.done || !C.staged[stagedIdx]) return false;
    const item = C.staged.splice(stagedIdx, 1)[0];
    backToHand(C, item);
    C.energyLeft += item.energy;
    sfx('click');
    return true;
}

export function tcgClashClearStaged() {
    const T = ensureTcg();
    const C = T.clash;
    if (!C || C.done || !C.staged.length) return false;
    while (C.staged.length) {
        const item = C.staged.pop();
        backToHand(C, item);
        C.energyLeft += item.energy;
    }
    sfx('click');
    return true;
}

export function tcgClashSnap() {
    const T = ensureTcg();
    const C = T.clash;
    if (!C || C.done || C.pSnapped) return false;
    const { need } = tcgClashStakes(C);
    if (T.tokens < need) {
        toast(`Il faut ${need} jetons pour doubler la mise : c’est ce que coûterait une défaite.`, ['ui', 'tcgToken']);
        sfx('error');
        return false;
    }
    C.pSnapped = true;
    C.stake = Math.min(8, C.stake * 2);
    C.liveQuote =
        C.stake >= 8
            ? '« Mise ×4 ! Tu oses tout miser sur ce plateau ? »'
            : '« MEUH ! Tu doubles la mise ? Je relève le défi ! »';
    sfx('tcgSnap');
    toast(`MEUH ! Mise doublée : ×${C.stake / 2}`, ['ui', 'tcgSnap']);
    return true;
}

export function tcgClashRetreat() {
    const T = ensureTcg();
    const C = T.clash;
    if (!C || C.done) return false;
    const { fold } = tcgClashStakes(C);
    C.done = true;
    C.result = 'retreat';
    C.staged = [];
    C.gainTokens = fold;
    T.tokens += fold;
    C.leagueGain = 0;
    C.liveQuote = '« Sage retraite ! Mieux vaut limiter la casse face à une mauvaise main. »';
    if (C.arena && T.arena && T.arena.phase === 'play') {
        T.arena.losses = (T.arena.losses || 0) + 1;
        if (T.arena.losses >= TCG_ARENA_MAX_LOSSES) T.arena.phase = 'done';
    }
    sfx('tcgRetreat');
    return true;
}

// Copie de la partie pour essayer un coup sans y toucher
const cards2 = list => list.map(x => ({ ...x }));
const trial = C => ({ ...C, trial: true, playedIds: [], locs: C.locs.map(l => ({ ...l, pCards: cards2(l.pCards), oCards: cards2(l.oCards) })) });

// Les chances de l'adversaire de tenir deux terrains, vu le plateau : un même écart pèse plus lourd en fin de partie
const AI_SPREAD = [0, 9, 7, 5.5, 1.2];
function aiChances(C) {
    const b = tcgClashEvalBoard(C);
    const [x, y, z] = b.oTotals.map((mine, i) => {
        const his = b.pTotals[i];
        const loc = C.locs[i];
        const invert = tcgClashLocRule(loc)?.kind === 'invert';
        if (invert && !mine) return 0.15;
        if (invert && !his) return 0.7;
        return 1 / (1 + Math.exp(((invert ? mine - his : his - mine) * 1.6) / AI_SPREAD[C.turn]));
    });
    return x * y + x * z + y * z - 2 * x * y * z + 0.002 * (b.oSum - b.pSum) + 0.03 * (C.oBonusEnergy || 0);
}

// 1.261 : l'adversaire essaie ses cartes une par une et garde le meilleur coup. Il ne voit pas ce que vous préparez.
// L'étourderie baisse avec la difficulté : un débutant pose souvent à côté, un maître presque jamais.
const AI_SLIPS = { 1: 0.5, 2: 0.4, 3: 0.2, 4: 0.06 };
export function tcgClashAiPlays(C) {
    let rem = (TCG_CLASH_ENERGY[C.turn - 1] || 5) + (C.oBonusEnergy || 0);
    C.oBonusEnergy = 0;
    const slip = AI_SLIPS[C.oppDiff] ?? 0.25;
    const plays = [];
    const T = ensureTcg();
    const hand = C.oHand.map((id, idx) => ({ id, idx, energy: clashOf(id).energy }));
    const odds = list => {
        const sim = trial(C);
        tcgClashResolve(sim, T, [], list, []);
        return aiChances(sim);
    };
    let now = odds(plays);
    for (;;) {
        let best = null;
        for (const h of hand) {
            if (h.energy > rem || plays.some(p => p.idx === h.idx)) continue;
            for (let li = 0; li < 3; li++) {
                const loc = C.locs[li];
                const closed = tcgClashLocRule(loc)?.kind === 'lockLast' && C.turn >= TCG_CLASH_TURNS;
                if (closed || loc.oCards.length + plays.filter(p => p.locIdx === li).length >= TCG_CLASH_MAX_SLOTS) continue;
                const play = { cardId: h.id, locIdx: li, idx: h.idx };
                const real = odds([...plays, play]);
                const score = real + h.energy * 0.004 + (Math.random() - 0.5) * slip;
                if (!best || score > best.score) best = { play, real, score, energy: h.energy };
            }
        }
        // une carte qui dessert son camp reste en main
        if (!best || best.real < now - (C.turn >= TCG_CLASH_TURNS ? 0.001 : 0.08) - slip / 4) break;
        plays.push(best.play);
        rem -= best.energy;
        now = best.real;
    }
    C.oHand = C.oHand.filter((_, i) => !plays.some(p => p.idx === i));
    return plays;
}

const byForce = (C, li, side, list) => [...list].sort((a, b) => tcgClashCardPower(b, li, side, C) - tcgClashCardPower(a, li, side, C));
const leads = (C, side) => tcgClashEvalBoard(C).winners.map(w => w === side);
const addEnergy = (C, side, n) => {
    const k = side === 'p' ? 'pBonusEnergy' : 'oBonusEnergy';
    C[k] = (C[k] || 0) + n;
};
const addAura = (C, li, side, n) => {
    const k = side === 'p' ? 'pAura' : 'oAura';
    C.locs[li][k] = (C.locs[li][k] || 0) + n;
};
const hurt = (C, li, side, x, n) => {
    if (shielded(C, li, side)) return false;
    x.malus = (x.malus || 0) + n;
    return true;
};
const roomAt = (C, li, side) => cardsOf(C.locs[li], side).length < TCG_CLASH_MAX_SLOTS;

// Les Révélations. Chacune agit sur le plateau et rend ce qu'il faut en dire (rien si elle n'a rien fait).
// k vaut 2 sur la Foire de la Vallée.
const REVEAL = {
    reveal_buff({ x, mine, k }) {
        const others = mine.filter(y => y !== x);
        others.forEach(y => (y.bonus += 2 * k));
        return others.length && { delta: `+${2 * k} ×${others.length}` };
    },
    sabotage({ C, li, foe, theirs, k }) {
        const target = [...theirs].sort((a, b) => b.base + b.bonus - (a.base + a.bonus))[0];
        return target && hurt(C, li, foe, target, 3 * k) && { delta: `−${3 * k}`, kind: 'hit' };
    },
    energy({ C, x, side, k }) {
        x.bonus += k;
        addEnergy(C, side, k);
        return { delta: `+${k} Énergie`, kind: 'energy' };
    },
    mirror: ({ x, theirs, k }) => theirs.length && gain(x, 3 * k),
    feast: ({ x, count, k }) => count >= 2 && gain(x, 2 * k),
    double: ({ x, mine, rule, k }) => ((rule && rule.fam === famOf(x)) || mine.length >= 2) && gain(x, 3 * k),
    u_v23({ C, side, k }) {
        const l = allCards(C, side).filter(cheap);
        l.forEach(y => (y.bonus += 2 * k));
        return l.length && { delta: `+${2 * k} ×${l.length}` };
    },
    u_t23: ({ C, x, li, side, k }) => leads(C, side).some((w, i) => w && i !== li) && gain(x, 6 * k),
    u_f32({ C, x, side, k }) {
        const l = allCards(C, side).filter(y => y !== x && famOf(y) === 'potager');
        l.forEach(y => (y.bonus += 4 * k));
        return l.length && { delta: `+${4 * k} ×${l.length}` };
    },
    u_n32({ C, li, foe, theirs, k }) {
        const t = byForce(C, li, foe, theirs).pop();
        return t && hurt(C, li, foe, t, 5 * k) && { delta: `−${5 * k}`, kind: 'hit' };
    },
    u_g30({ C, x, li, side, mine, k }) {
        const t = byForce(C, li, side, mine.filter(y => y !== x))[0];
        if (!t) return null;
        t.bonus += t.base * k;
        return { delta: `+${t.base * k}` };
    },
    u_g31({ C, li, foe, theirs, k }) {
        const n = theirs.filter(y => hurt(C, li, foe, y, 2 * k)).length;
        return n && { delta: `−${2 * k} ×${n}`, kind: 'hit' };
    },
    u_m30({ C, side, k }) {
        C.locs.forEach((l, i) => {
            const t = byForce(C, i, side, cardsOf(l, side)).pop();
            if (t) t.bonus += 2 * k;
        });
        return { delta: `+${2 * k}` };
    },
    u_m31(ctx) {
        const { x, mine } = ctx;
        const y = mine.slice(0, mine.indexOf(x)).reverse().find(z => REVEAL[ab(z)] && ab(z) !== 'u_m31');
        const done = y && REVEAL[ab(y)]({ ...ctx, x: y });
        x.bonus += 3 * ctx.k;
        return done ? { ...done, delta: `${clashOf(y.id).ability.name} ${done.delta}` } : { delta: `+${3 * ctx.k}` };
    },
    u_m32({ C, x, side, k }) {
        x.bonus += 2 * k;
        const [hand, draw] = side === 'p' ? ['pHand', 'pDraw'] : ['oHand', 'oDraw'];
        const got = (C[draw] || []).slice(0, k);
        if (got.length) {
            C[hand] = [...C[hand], ...got];
            C[draw] = C[draw].slice(k);
        }
        addEnergy(C, side, k);
        return { delta: `+${k} Énergie`, kind: 'energy' };
    },
    u_c31: ({ x, mine, k }) => mine.length === 1 && gain(x, 6 * k),
    u_v24({ C, side, k }) {
        const l = allCards(C, side);
        l.forEach(y => {
            y.malus = 0;
            y.bonus += 2 * k;
        });
        return { delta: `+${2 * k} ×${l.length}` };
    },
    u_v25({ C, side, foe, k }) {
        const b = tcgClashEvalBoard(C);
        const late = [0, 1, 2].map(i => b[`${foe}Totals`][i] - b[`${side}Totals`][i]);
        addAura(C, late.indexOf(Math.max(...late)), side, 7 * k);
        return { delta: `+${7 * k}`, kind: 'chroma' };
    },
    u_t25({ C, x, side, k }) {
        x.bonus += 4 * k;
        addEnergy(C, side, 2 * k);
        return { delta: `+${2 * k} Énergie`, kind: 'energy' };
    },
    u_h25({ C, li, side, k }) {
        C.locs.forEach((_, i) => i !== li && addAura(C, i, side, 3 * k));
        return { delta: `+${3 * k} ×2 terrains`, kind: 'chroma' };
    },
    u_f33({ C, x, li, side, k }) {
        const to = near(li).reverse().find(i => roomAt(C, i, side));
        if (to == null) return null;
        cardsOf(C.locs[to], side).push(token(C, x.id, 6 * k));
        return { delta: `+1 carte à ${6 * k}`, kind: 'chroma' };
    },
    u_f35({ C, side, k }) {
        C.locs.forEach((l, i) => {
            const t = byForce(C, i, side, cardsOf(l, side))[0];
            if (t) t.bonus += 2 * k;
        });
        return { delta: `+${2 * k}` };
    },
    u_n33: ({ C, x, li, foe, k }) => gain(x, (leads(C, foe)[li] ? 9 : 3) * k),
    u_n34({ C, x, li, foe, theirs, k }) {
        const t = byForce(C, li, foe, theirs)[0];
        return t && hurt(C, li, foe, t, 3 * k) && gain(x, 3 * k);
    },
    u_n35: ({ x, mine, theirs, k }) => mine.length + theirs.length > 1 && gain(x, (mine.length + theirs.length - 1) * 2 * k),
    u_a35({ C, x, li, side, mine, k }) {
        const t = byForce(C, li, side, mine.filter(y => y !== x)).pop();
        if (!t) return null;
        const n = tcgClashCardPower(t, li, side, C) * 2 * k;
        mine.splice(mine.indexOf(t), 1);
        return gain(x, n);
    },
    u_g33({ C, li, foe, k }) {
        let n = 0;
        near(li).forEach(i => cardsOf(C.locs[i], foe).forEach(y => (n += hurt(C, i, foe, y, 3 * k) ? 1 : 0)));
        return n && { delta: `−${3 * k} ×${n}`, kind: 'hit' };
    },
    u_g34({ C, x, side, k }) {
        const n = leads(C, side).filter(w => !w).length;
        return n && gain(x, 3 * n * k);
    },
    u_g35: ({ C, side, k }) => everywhere(C, side, 2 * k),
    u_z34({ C, li, side, k }) {
        const to = [0, 1, 2].filter(i => i !== li && roomAt(C, i, side));
        to.forEach(i => cardsOf(C.locs[i], side).push(token(C, 'v04', 3 * k)));
        return to.length && { delta: `+${to.length} œuf${to.length > 1 ? 's' : ''}`, kind: 'chroma' };
    },
    u_z35: ({ C, side, k }) => C.turn >= TCG_CLASH_TURNS && everywhere(C, side, 4 * k),
    u_m34({ C, foe, k }) {
        const all = C.locs.flatMap((l, i) => cardsOf(l, foe).map(y => ({ y, i, f: tcgClashCardPower(y, i, foe, C) })));
        const t = all.sort((a, b) => b.f - a.f)[0];
        return t && hurt(C, t.i, foe, t.y, 6 * k) && { delta: `−${6 * k}`, kind: 'hit' };
    },
    u_r32({ C, x, side, k }) {
        const n = leads(C, side).filter(Boolean).length;
        return n && gain(x, 3 * n * k);
    },
    u_r33({ C, x, side, k }) {
        const all = C.locs.flatMap((l, i) => cardsOf(l, side).filter(y => y !== x).map(y => ({ y, f: tcgClashCardPower(y, i, side, C) })));
        const t = all.sort((a, b) => a.f - b.f)[0];
        return t && gain(t.y, 7 * k);
    },
    u_r34({ C, x, li, foe, theirs, k }) {
        const eaten = shielded(C, li, foe) ? 0 : theirs.reduce((n, y) => n + Math.max(0, y.bonus), 0);
        if (eaten) theirs.forEach(y => (y.bonus = Math.min(0, y.bonus)));
        x.bonus += 3 * k;
        return eaten ? { delta: `−${eaten}`, kind: 'hit' } : { delta: `+${3 * k}` };
    },
    // 1.293 : les pouvoirs de chance. À l'essai (aperçu, réflexion de l'adversaire), on compte la moyenne : rien ne trahit le tirage.
    u_k30: ({ C, x, k }) => gain(x, (C.trial ? 7 : die() + die()) * k),
    u_k31({ C, side, k }) {
        if (C.trial) C.locs.forEach((_, i) => addAura(C, i, side, (7 / 3) * k));
        else addAura(C, Math.floor(Math.random() * 3), side, 7 * k);
        return { delta: `+${7 * k}`, kind: 'chroma' };
    },
    u_k34: ({ C, x, k }) => gain(x, (C.trial ? (x.base + 3) / 2 : Math.random() < 0.5 ? x.base : 3) * k),
    u_k35({ C, side, k }) {
        const l = allCards(C, side);
        for (let i = 0; i < 4; i++) l[C.trial ? i % l.length : Math.floor(Math.random() * l.length)].bonus += 2 * k;
        return { delta: `4 fois +${2 * k}` };
    },
    u_c34({ C, li, foe, theirs }) {
        const t = byForce(C, li, foe, theirs)[0];
        const to = near(li).find(i => roomAt(C, i, foe));
        if (!t || to == null || shielded(C, li, foe)) return null;
        theirs.splice(theirs.indexOf(t), 1);
        cardsOf(C.locs[to], foe).push(t);
        return { delta: 'poussée', kind: 'hit' };
    },
};
const die = () => 1 + Math.floor(Math.random() * 6);
const token = (C, id, base) => ({ id, tok: true, base, bonus: 0, malus: 0, playedTurn: C.turn });
function gain(x, n) {
    x.bonus += n;
    return { delta: `+${n}` };
}
function everywhere(C, side, n) {
    C.locs.forEach((_, i) => addAura(C, i, side, n));
    return { delta: `+${n} ×3 terrains`, kind: 'chroma' };
}

function resolvePlayedCard(C, T, side, play, sidePlayedCount, log) {
    const loc = C.locs[play.locIdx];
    const c = TCG_CARD_BY_ID[play.cardId];
    if (!c) return 0;
    const st = tcgCardClashStats(c);
    const masteryLvl = side === 'p' ? tcgMasteryInfo((T.mastery && T.mastery[c.id]) || 0).level : 0;
    const base = st.power + (masteryLvl >= 4 ? 1 : 0);

    const mine = cardsOf(loc, side);
    const theirs = cardsOf(loc, other(side));
    const isFirstHere = mine.length === 0;
    const cardObj = { id: c.id, base, bonus: 0, malus: 0, playedTurn: C.turn };
    mine.push(cardObj);
    if (side === 'p' && !C.playedIds.includes(c.id)) C.playedIds.push(c.id);
    const rule = tcgClashLocRule(loc);
    const locName = loc.revealed ? TCG_LOCATION_BY_ID[loc.id]?.name : `Terrain ${play.locIdx + 1}`;

    let combos = 0;
    const say = (label, delta, kind) => {
        combos++;
        log.push({ who: side, cardName: c.name, locIdx: play.locIdx, locName, label, delta, kind });
    };

    // Bonus de terrain à la pose
    if (rule?.kind === 'doubleFirst' && isFirstHere) {
        cardObj.bonus += base;
        say(`${rule.name} ×2`, `+${base}`, 'loc');
    }
    if (rule?.kind === 'marketEnergy' && isFirstHere) {
        addEnergy(C, side, 1);
        say(rule.name, '+1 Énergie', 'energy');
    }

    // Révélations : doublées sur la Foire de la Vallée, muettes dans la brume du Sika adverse
    const reveal = REVEAL[st.ability.id];
    if (reveal && !theirs.some(x => ab(x) === 'u_z33')) {
        const done = reveal({ C, x: cardObj, li: play.locIdx, side, foe: other(side), mine, theirs, rule, count: sidePlayedCount, k: rule?.kind === 'doubleReveal' ? 2 : 1 });
        if (done) say(st.ability.name, done.delta, done.kind || 'buff');
    }
    return combos;
}

// onCard(camp, coup, début du journal) : après chaque carte, pour que l'arène les révèle une à une
export function tcgClashResolve(C, T, pPlays, oPlays, log, onCard = null) {
    let combos = 0;
    const put = (side, play, count) => {
        const from = log.length;
        combos += resolvePlayedCard(C, T, side, play, count, log);
        if (onCard) onCard(side, play, from);
    };
    // Résoudre terrain par terrain (0 -> 1 -> 2)
    for (let li = 0; li < 3; li++) {
        for (const p of pPlays.filter(x => x.locIdx === li)) {
            put('p', p, pPlays.length);
        }
        for (const o of oPlays.filter(x => x.locIdx === li)) {
            put('o', o, oPlays.length);
        }
        // Effet fin de tour : Terre Fertile (+2 à toutes les cartes présentes)
        const loc = C.locs[li];
        const locDef = tcgClashLocRule(loc);
        if (locDef && locDef.kind === 'growTurn') {
            if (loc.pCards.length) {
                loc.pCards.forEach(x => (x.bonus += 2));
                log.push({ who: 'p', cardName: locDef.name, locIdx: li, locName: locDef.name, label: 'Croissance', delta: '+2/carte', kind: 'loc' });
            }
            if (loc.oCards.length) {
                loc.oCards.forEach(x => (x.bonus += 2));
            }
        }
    }
    // La Citrouille Géante grossit
    for (const l of C.locs) for (const x of [...l.pCards, ...l.oCards]) if (ab(x) === 'u_v40') x.bonus += 3;
    return combos;
}

// 1.249 : le plateau qu'on aurait avec les cartes posées ce tour (et celle qu'on tient), sans compter ce que l'adversaire jouera
export function tcgClashPreview(C, extra = null) {
    const sim = { ...JSON.parse(JSON.stringify(C)), trial: true };
    tcgClashResolve(sim, ensureTcg(), extra ? [...sim.staged, extra] : sim.staged, [], []);
    // un pouvoir de chance compte sa moyenne : on n’affiche pas de demi-point
    const b = tcgClashEvalBoard(sim);
    return { ...b, pTotals: b.pTotals.map(Math.round) };
}

// Les sons et messages de fin de tour. L'arène les garde pour la fin des révélations : ils diraient le résultat trop tôt.
let cues = [];
const cue = fn => cues.push(fn);
export function tcgClashCue() {
    const list = cues;
    cues = [];
    list.forEach(fn => fn());
}

export function tcgClashEndTurn({ hold = false } = {}) {
    tcgClashCue();
    const ok = playTurn();
    if (!hold) tcgClashCue();
    return ok;
}

// Ce que l'arène montre après une carte : les totaux, la force de chaque carte et les pouvoirs qui viennent de jouer
function boardStep(C, side, play, fx) {
    const { pTotals, oTotals, winners } = tcgClashEvalBoard(C);
    const force = who => C.locs.map((l, li) => l[`${who}Cards`].map(x => tcgClashCardPower(x, li, who, C)));
    // les cartes en place à cet instant : une carte peut être poussée ou absorbée plus tard
    const at = who => C.locs.map(l => l[`${who}Cards`].map(x => ({ ...x })));
    return { side, l: play.locIdx, pTotals, oTotals, winners, pw: { p: force('p'), o: force('o') }, at: { p: at('p'), o: at('o') }, turned: play.cardId, fx: fx.map(e => `${e.label} ${e.delta.replace(' ×1', '')}`) };
}

function playTurn() {
    const T = ensureTcg();
    const C = T.clash;
    if (!C || C.done) return false;

    const pPlays = [...C.staged];
    C.staged = [];
    const oPlays = tcgClashAiPlays(C);
    const held = C.pHand.length;

    const log = [];
    const steps = [boardStep(C, null, { locIdx: -1 }, [])];
    const combos = tcgClashResolve(C, T, pPlays, oPlays, log, (side, play, from) => steps.push(boardStep(C, side, play, log.slice(from))));
    C.show = { turn: C.turn, stake: C.stake, steps };

    C.lastLog = log.slice(-6);
    C.comboCount = combos;

    const board = tcgClashEvalBoard(C);

    // Fin du Tour 4 -> résolution finale de la partie !
    if (C.turn >= C.maxTurns) {
        let result = 'draw';
        if (board.pWins > board.oWins) result = 'win';
        else if (board.oWins > board.pWins) result = 'lose';
        else if (board.pSum > board.oSum) result = 'win';
        else if (board.oSum > board.pSum) result = 'lose';
        return finishClash(C, T, result);
    }

    // Vous avez doublé et il se voit perdu : il se couche, et la partie se paie à la mise d'avant
    const temper = tcgTemper(C.oppId);
    const odds = aiChances(C);
    if (C.pSnapped && !C.oSnapped && temper.fold && odds < temper.fold) {
        C.folded = true;
        C.stake /= 2;
        finishClash(C, T, 'win');
        C.liveQuote = '« Je me couche. Tu as trop de jeu pour moi. »';
        return true;
    }
    nextTurn(C, combos, board, odds, temper, held);
    return true;
}

function finishClash(C, T, result) {
    C.done = true;
    C.result = result;
    const { lose } = tcgClashStakes(C);
    const stakeMult = C.stake / 2; // 1 pour ×2, 2 pour ×4, 4 pour ×8
    if (C.arena && T.arena && T.arena.phase === 'play') {
        if (result === 'win') {
            T.wins++;
            T.arena.wins = Math.min(TCG_ARENA_MAX_WINS, (T.arena.wins || 0) + 1);
            C.gainTokens = Math.round(25 * stakeMult);
            T.tokens += C.gainTokens;
            const lg = tcgAwardLeaguePts(T, Math.round(18 * stakeMult));
            C.leagueGain = lg.gain;
            C.leagueUp = lg.up ? lg.up.name : null;
            if (T.arena.wins >= TCG_ARENA_MAX_WINS) T.arena.phase = 'done';
            cue(() => sfx('tcgSecret'));
        } else if (result === 'draw') {
            C.gainTokens = 15;
            T.tokens += C.gainTokens;
            cue(() => sfx('pop'));
        } else {
            T.losses++;
            T.arena.losses = (T.arena.losses || 0) + 1;
            C.gainTokens = lose;
            T.tokens += C.gainTokens;
            if (T.arena.losses >= TCG_ARENA_MAX_LOSSES) T.arena.phase = 'done';
            cue(() => sfx('error'));
        }
        return true;
    }

    const box = tcgDailyWinsBox(T);
    const alreadyToday = box.ids.includes(C.oppId);
    if (result === 'win') {
        T.wins++;
        const first = !T.beaten[C.oppId];
        T.beaten[C.oppId] = (T.beaten[C.oppId] || 0) + 1;
        const masteryUps = [];
        for (const cid of C.playedIds) {
            const before = tcgMasteryInfo(T.mastery[cid] || 0).level;
            T.mastery[cid] = (T.mastery[cid] || 0) + 1;
            const after = tcgMasteryInfo(T.mastery[cid]).level;
            if (after > before && TCG_CARD_BY_ID[cid]) {
                masteryUps.push({ id: cid, name: TCG_CARD_BY_ID[cid].name, level: after });
            }
        }
        C.masteryUps = masteryUps;

        if (!alreadyToday) {
            box.ids.push(C.oppId);
            C.gainTokens = Math.round(C.reward * stakeMult);
            C.training = false;
            if (VILLAGERS[C.oppId]) {
                addFriendship(C.oppId, 2);
                C.friendGain = 2;
            }
        } else {
            C.gainTokens = Math.round(10 * stakeMult);
            C.training = true;
        }
        T.tokens += C.gainTokens;
        if (first) {
            C.firstWinPack = true;
            T.freePacks++;
        }
        const basePts = alreadyToday ? 8 : C.oppDiff >= 4 ? 35 : C.oppDiff >= 3 ? 25 : 18;
        const lg = tcgAwardLeaguePts(T, Math.round(basePts * stakeMult));
        C.leagueGain = lg.gain;
        C.leagueUp = lg.up ? lg.up.name : null;
        C.liveQuote = C.winQuote;
        cue(() => sfx(C.stake >= 4 ? 'tcgSecret' : 'tcgRare'));
    } else if (result === 'draw') {
        C.gainTokens = Math.round(C.reward * 0.4);
        T.tokens += C.gainTokens;
        const lg = tcgAwardLeaguePts(T, 6);
        C.leagueGain = lg.gain;
        C.leagueUp = lg.up ? lg.up.name : null;
        C.liveQuote = '« Égalité parfaite sur la vallée ! Quelle tension ! »';
        cue(() => sfx('pop'));
    } else {
        T.losses++;
        C.gainTokens = lose;
        T.tokens += C.gainTokens;
        if (!box.lost.includes(C.oppId)) box.lost.push(C.oppId);
        C.liveQuote = C.loseQuote;
        cue(() => sfx('error'));
    }
    return true;
}

// Passage au tour suivant
function nextTurn(C, combos, board, odds, temper, held) {
    C.turn++;
    // Révélation progressive des terrains : Tour 2 -> Terrain 2, Tour 3 -> Terrain 3
    if (C.turn === 2 && C.locs[1]) C.locs[1].revealed = true;
    if (C.turn === 3 && C.locs[2]) C.locs[2].revealed = true;

    // Pioche de 1 carte pour chaque camp
    // (celles que Milo a fait piocher comptent aussi)
    C.show.drew = C.pHand.length - held + (C.pDraw.length > 0 ? 1 : 0);
    if (C.pDraw.length) C.pHand.push(C.pDraw.shift());
    if (C.oDraw.length) C.oHand.push(C.oDraw.shift());

    // Énergie du nouveau tour + bonus accumulé
    const baseE = TCG_CLASH_ENERGY[C.turn - 1] || 5;
    C.energyMax = baseE + (C.pBonusEnergy || 0);
    C.energyLeft = C.energyMax;
    C.pBonusEnergy = 0;

    // Il double quand il se croit devant, ou au bluff : sa réplique est la même, à vous de deviner
    if (!C.oSnapped && (odds > temper.sure || Math.random() < temper.bluff)) {
        C.oSnapped = true;
        C.stake = Math.min(8, C.stake * 2);
        C.liveQuote = `« MEUH ! Je passe la mise à ×${C.stake / 2}. Tu suis, ou tu te couches ? »`;
        cue(() => sfx('tcgSnap'));
        const said = `${C.oppName} double la mise : ×${C.stake / 2}`;
        cue(() => toast(said, ['ui', 'tcgSnap']));
    } else if (combos >= 2) {
        C.liveQuote = '« Ouah, quel enchaînement de combos sur le plateau ! »';
        cue(() => sfx('tcgCombo'));
    } else if (board.pWins >= 2) {
        C.liveQuote = '« Tu prends l’avantage… mais tout peut basculer au prochain tour ! »';
        cue(() => sfx('tcgWin'));
    } else {
        C.liveQuote = `« Tour ${C.turn}/${C.maxTurns} ! Un nouveau terrain s’ouvre, prépare tes combos ! »`;
        cue(() => sfx('tcgFlip'));
    }
}

export function tcgEndClash() {
    const T = ensureTcg();
    T.clash = null;
    return true;
}

// ==================== ARÈNE DRAFT (8 CHOIX × 3 CARTES · 5 VICTOIRES / 2 DÉFAITES) ====================
export function tcgArenaFreeReady() {
    const T = state.tcg;
    const day = tcgDay();
    if (!T) return true;
    return day > (T.arenaFreeDay || 0);
}

export function tcgDraftChoices(pickIdx, alreadyPicked) {
    // Courbe de draft super fun : 1-2 C/U, 3-5 R/F, 6-7 F/L, 8 L/S !
    const rarSets = [
        ['C', 'U'],
        ['C', 'U'],
        ['U', 'R'],
        ['R', 'F'],
        ['R', 'F'],
        ['F', 'L'],
        ['F', 'L'],
        ['L', 'S'],
    ];
    const allowed = rarSets[pickIdx] || ['R', 'F'];
    const used = new Set(alreadyPicked || []);
    const pool = shuffle(TCG_CARDS.filter(c => allowed.includes(c.rarity) && !used.has(c.id)));
    const fallback = shuffle(TCG_CARDS.filter(c => !used.has(c.id)));
    const picks = [];
    for (const c of [...pool, ...fallback]) {
        if (picks.length >= 3) break;
        if (!picks.includes(c.id)) picks.push(c.id);
    }
    return picks;
}

export function tcgArenaStatus() {
    const T = ensureTcg();
    const freeReady = tcgArenaFreeReady();
    const A = T.arena;
    if (!A) {
        return {
            active: false,
            phase: 'idle',
            freeReady,
            cost: TCG_ARENA_COST,
            canStart: freeReady || T.tokens >= TCG_ARENA_COST,
            wins: 0,
            losses: 0,
            maxWins: TCG_ARENA_MAX_WINS,
            maxLosses: TCG_ARENA_MAX_LOSSES,
            deck: [],
            choices: [],
            pickNum: 0,
            reward: TCG_ARENA_REWARDS[0],
            nextReward: TCG_ARENA_REWARDS[1],
        };
    }
    const wins = Math.min(TCG_ARENA_MAX_WINS, A.wins || 0);
    return {
        active: true,
        phase: A.phase,
        freeReady,
        cost: TCG_ARENA_COST,
        canStart: false,
        wins,
        losses: A.losses || 0,
        maxWins: TCG_ARENA_MAX_WINS,
        maxLosses: TCG_ARENA_MAX_LOSSES,
        deck: A.deck || [],
        choices: A.choices || [],
        pickNum: (A.deck || []).length,
        opps: (A.oppIds || []).map(id => TCG_VILLAGER_DUELS.find(v => v.id === id)).filter(Boolean),
        reward: TCG_ARENA_REWARDS[wins] || TCG_ARENA_REWARDS[0],
        nextReward: TCG_ARENA_REWARDS[Math.min(TCG_ARENA_MAX_WINS, wins + 1)],
    };
}

export function tcgArenaStart() {
    const T = ensureTcg();
    if (T.arena) return false;
    const free = tcgArenaFreeReady();
    if (free) {
        T.arenaFreeDay = tcgDay();
    } else {
        if (T.tokens < TCG_ARENA_COST) {
            toast(`Il faut ${TCG_ARENA_COST} jetons pour entrer dans l’Arène.`, ['ui', 'tcgArena']);
            sfx('error');
            return false;
        }
        T.tokens -= TCG_ARENA_COST;
    }
    const easy = shuffle(TCG_VILLAGER_DUELS.filter(v => v.diff === 1));
    const med = shuffle(TCG_VILLAGER_DUELS.filter(v => v.diff === 2));
    const hard = shuffle(TCG_VILLAGER_DUELS.filter(v => v.diff >= 3));
    const oppIds = [
        (easy[0] || TCG_VILLAGER_DUELS[0]).id,
        (med[0] || TCG_VILLAGER_DUELS[1]).id,
        (med[1] || hard[0] || TCG_VILLAGER_DUELS[2]).id,
        (hard[0] || TCG_VILLAGER_DUELS[3]).id,
        (hard[1] || hard[0] || TCG_VILLAGER_DUELS[4]).id,
    ];
    T.arena = {
        phase: 'draft',
        deck: [],
        choices: tcgDraftChoices(0, []),
        wins: 0,
        losses: 0,
        oppIds,
    };
    sfx('tcgFlip');
    return true;
}

export function tcgArenaPick(choiceIdx) {
    const T = ensureTcg();
    const A = T.arena;
    if (!A || A.phase !== 'draft' || !A.choices || !A.choices[choiceIdx]) return false;
    const cid = A.choices[choiceIdx];
    A.deck.push(cid);
    if (A.deck.length >= TCG_CLASH_DECK_SIZE) {
        A.phase = 'play';
        A.choices = [];
        sfx('tcgRare');
        toast('Deck d’Arène prêt (8 cartes) ! Lancez votre 1er match !', ['ui', 'tcgArena']);
    } else {
        A.choices = tcgDraftChoices(A.deck.length, A.deck);
        sfx('pop');
    }
    return true;
}

export function tcgArenaNextMatch() {
    const T = ensureTcg();
    const A = T.arena;
    if (!A || A.phase !== 'play') return null;
    const idx = Math.min((A.oppIds || []).length - 1, A.wins || 0);
    const oppId = (A.oppIds && A.oppIds[idx]) || TCG_VILLAGER_DUELS[0].id;
    return tcgStartClash(oppId, { arena: true });
}

export function tcgArenaClaim() {
    const T = ensureTcg();
    const A = T.arena;
    if (!A) return false;
    const wins = Math.min(TCG_ARENA_MAX_WINS, A.wins || 0);
    const rew = TCG_ARENA_REWARDS[wins] || TCG_ARENA_REWARDS[0];
    T.tokens += rew.tokens;
    T.dust += rew.dust;
    if (rew.packs) T.freePacks += rew.packs;
    if (rew.goldPacks) T.freeGoldPacks = (T.freeGoldPacks || 0) + rew.goldPacks;
    if (rew.leaguePts) tcgAwardLeaguePts(T, rew.leaguePts);
    T.arena = null;
    T.clash = null;
    sfx(wins >= 3 ? 'tcgSecret' : 'level');
    const parts = [`+${rew.tokens} jetons`, `+${rew.dust} poussière`];
    if (rew.packs) parts.push(`+${rew.packs} booster`);
    if (rew.goldPacks) parts.push(`+${rew.goldPacks} Booster Doré`);
    toast(`${rew.title} : ${parts.join(', ')} !`, ['ui', 'tcgArena']);
    return true;
}
