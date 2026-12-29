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
    TCG_STAKE_ARENA,
    TCG_STAKE_REPLAY,
    tcgCardClashStats,
    tcgMasteryInfo,
} from '../data/tcg-clash.js';
import { ensureTcg, tcgOwnedCount, tcgAwardLeaguePts, tcgDailyWinsBox, tcgDay, tcgOpponents } from './tcg.js';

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

export function tcgClashCardPower(cardObj, locIdx, side, C) {
    const c = TCG_CARD_BY_ID[cardObj.id];
    if (!c) return 0;
    const loc = C.locs[locIdx];
    const locDef = TCG_LOCATION_BY_ID[loc.id];
    const revealed = loc.revealed;
    const allies = side === 'p' ? loc.pCards : loc.oCards;
    const hasShield = allies.some(x => tcgCardClashStats(TCG_CARD_BY_ID[x.id]).ability.id === 'shield');

    let p = cardObj.base + (cardObj.bonus || 0);
    if (cardObj.malus && !hasShield) p -= cardObj.malus;

    const ab = tcgCardClashStats(c).ability.id;
    // Pouvoirs Continus
    if (ab === 'solo' && allies.length === 1) p += 5;
    if (ab === 'swarm') {
        const sameFam = allies.filter(x => x !== cardObj && TCG_CARD_BY_ID[x.id]?.family === c.family).length;
        p += sameFam * 3;
    }
    if (ab === 'finisher' && cardObj.playedTurn === TCG_CLASH_TURNS) p += 5;
    if (ab === 'shield') p += 2;

    // Effets continus du terrain (si révélé)
    if (revealed && locDef) {
        if (locDef.fam && c.family === locDef.fam) p += locDef.famBonus || 3;
        if (locDef.kind === 'soloLoc' && allies.length === 1) p += 5;
        if (locDef.kind === 'rareBoost' && TCG_RARITY_ORDER.indexOf(c.rarity) >= 2) p += 3;
        if (locDef.kind === 'haunted' && !hasShield) p -= 2;
    }
    return Math.max(0, p);
}

export function tcgClashEvalBoard(C) {
    const pTotals = [0, 0, 0];
    const oTotals = [0, 0, 0];

    for (let i = 0; i < 3; i++) {
        const loc = C.locs[i];
        const locDef = TCG_LOCATION_BY_ID[loc.id];
        let pt = loc.pAura || 0;
        let ot = loc.oAura || 0;
        for (const cardObj of loc.pCards) pt += tcgClashCardPower(cardObj, i, 'p', C);
        for (const cardObj of loc.oCards) ot += tcgClashCardPower(cardObj, i, 'o', C);
        if (loc.revealed && locDef && locDef.kind === 'banquet') {
            if (loc.pCards.length >= 3) pt += 4;
            if (loc.oCards.length >= 3) ot += 4;
        }
        pTotals[i] = Math.max(0, pt);
        oTotals[i] = Math.max(0, ot);
    }

    // Pouvoir Continu : Rayonnement (adjacent) donne +2 aux terrains voisins
    for (let i = 0; i < 3; i++) {
        const loc = C.locs[i];
        const pAdj = loc.pCards.filter(x => tcgCardClashStats(TCG_CARD_BY_ID[x.id]).ability.id === 'adjacent').length;
        const oAdj = loc.oCards.filter(x => tcgCardClashStats(TCG_CARD_BY_ID[x.id]).ability.id === 'adjacent').length;
        if (pAdj > 0) {
            if (i > 0) pTotals[i - 1] += pAdj * 2;
            if (i < 2) pTotals[i + 1] += pAdj * 2;
        }
        if (oAdj > 0) {
            if (i > 0) oTotals[i - 1] += oAdj * 2;
            if (i < 2) oTotals[i + 1] += oAdj * 2;
        }
    }

    const winners = [0, 1, 2].map(i => {
        const loc = C.locs[i];
        const locDef = TCG_LOCATION_BY_ID[loc.id];
        const pt = pTotals[i];
        const ot = oTotals[i];
        if (pt === ot) return 'draw';
        if (loc.revealed && locDef && locDef.kind === 'invert') {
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

    const pickedLocs = shuffle(TCG_LOCATIONS)
        .slice(0, 3)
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
        energyMax: TCG_CLASH_ENERGY[0],
        energyLeft: TCG_CLASH_ENERGY[0],
        pBonusEnergy: 0,
        oBonusEnergy: 0,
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
    const locDef = TCG_LOCATION_BY_ID[loc.id];
    if (loc.revealed && locDef && locDef.kind === 'lockLast' && C.turn >= C.maxTurns) {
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
const trial = C => ({ ...C, playedIds: [], locs: C.locs.map(l => ({ ...l, pCards: cards2(l.pCards), oCards: cards2(l.oCards) })) });

// Les chances de l'adversaire de tenir deux terrains, vu le plateau : un même écart pèse plus lourd en fin de partie
const AI_SPREAD = [0, 9, 7, 5.5, 1.2];
function aiChances(C) {
    const b = tcgClashEvalBoard(C);
    const [x, y, z] = b.oTotals.map((mine, i) => {
        const his = b.pTotals[i];
        const loc = C.locs[i];
        const invert = loc.revealed && TCG_LOCATION_BY_ID[loc.id]?.kind === 'invert';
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
                const closed = loc.revealed && TCG_LOCATION_BY_ID[loc.id]?.kind === 'lockLast' && C.turn >= TCG_CLASH_TURNS;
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

function resolvePlayedCard(C, T, side, play, sidePlayedCount, log) {
    const loc = C.locs[play.locIdx];
    const locDef = TCG_LOCATION_BY_ID[loc.id];
    const locName = loc.revealed && locDef ? locDef.name : `Terrain ${play.locIdx + 1}`;
    const c = TCG_CARD_BY_ID[play.cardId];
    if (!c) return 0;
    const st = tcgCardClashStats(c);
    const masteryLvl = side === 'p' ? tcgMasteryInfo((T.mastery && T.mastery[c.id]) || 0).level : 0;
    const base = st.power + (masteryLvl >= 4 ? 1 : 0);

    const sideCards = side === 'p' ? loc.pCards : loc.oCards;
    const oppCards = side === 'p' ? loc.oCards : loc.pCards;
    const isFirstHere = sideCards.length === 0;
    const cardObj = { id: c.id, base, bonus: 0, malus: 0, playedTurn: C.turn };
    sideCards.push(cardObj);
    if (side === 'p' && !C.playedIds.includes(c.id)) C.playedIds.push(c.id);

    let combos = 0;

    // Bonus de terrain à la pose
    if (loc.revealed && locDef) {
        if (locDef.kind === 'doubleFirst' && isFirstHere) {
            cardObj.bonus += base;
            combos++;
            log.push({ who: side, cardName: c.name, locIdx: play.locIdx, locName, label: `${locDef.name} ×2`, delta: `+${base}`, kind: 'loc' });
        }
        if (locDef.kind === 'marketEnergy' && isFirstHere) {
            if (side === 'p') C.pBonusEnergy = (C.pBonusEnergy || 0) + 1;
            else C.oBonusEnergy = (C.oBonusEnergy || 0) + 1;
            combos++;
            log.push({ who: side, cardName: c.name, locIdx: play.locIdx, locName, label: locDef.name, delta: '+1 Énergie', kind: 'energy' });
        }
    }

    // Pouvoirs Révélation (doublés sur Foire de la Vallée !)
    const mult = loc.revealed && locDef && locDef.kind === 'doubleReveal' ? 2 : 1;
    const ab = st.ability;
    if (ab.id === 'reveal_buff') {
        const others = sideCards.filter(x => x !== cardObj);
        if (others.length) {
            const add = 2 * mult;
            others.forEach(x => (x.bonus += add));
            combos++;
            log.push({ who: side, cardName: c.name, locIdx: play.locIdx, locName, label: ab.name, delta: `+${add} ×${others.length}`, kind: 'buff' });
        }
    } else if (ab.id === 'sabotage') {
        const oppHasShield = oppCards.some(x => tcgCardClashStats(TCG_CARD_BY_ID[x.id]).ability.id === 'shield');
        if (oppCards.length && !oppHasShield) {
            const target = [...oppCards].sort((a, b) => b.base + b.bonus - (a.base + a.bonus))[0];
            const dmg = 3 * mult;
            target.malus = (target.malus || 0) + dmg;
            combos++;
            log.push({ who: side, cardName: c.name, locIdx: play.locIdx, locName, label: ab.name, delta: `−${dmg}`, kind: 'hit' });
        }
    } else if (ab.id === 'energy') {
        const gain = 1 * mult;
        cardObj.bonus += gain;
        if (side === 'p') C.pBonusEnergy = (C.pBonusEnergy || 0) + gain;
        else C.oBonusEnergy = (C.oBonusEnergy || 0) + gain;
        combos++;
        log.push({ who: side, cardName: c.name, locIdx: play.locIdx, locName, label: ab.name, delta: `+${gain} Énergie`, kind: 'energy' });
    } else if (ab.id === 'mirror') {
        if (oppCards.length > 0) {
            const add = 3 * mult;
            cardObj.bonus += add;
            combos++;
            log.push({ who: side, cardName: c.name, locIdx: play.locIdx, locName, label: ab.name, delta: `+${add}`, kind: 'buff' });
        }
    } else if (ab.id === 'feast') {
        if (sidePlayedCount >= 2) {
            const add = 2 * mult;
            cardObj.bonus += add;
            combos++;
            log.push({ who: side, cardName: c.name, locIdx: play.locIdx, locName, label: ab.name, delta: `+${add}`, kind: 'buff' });
        }
    } else if (ab.id === 'double') {
        const fav = (loc.revealed && locDef && locDef.fam === c.family) || sideCards.length >= 2;
        if (fav) {
            const add = 3 * mult;
            cardObj.bonus += add;
            combos++;
            log.push({ who: side, cardName: c.name, locIdx: play.locIdx, locName, label: ab.name, delta: `+${add}`, kind: 'buff' });
        }
    } else if (ab.id === 'chroma') {
        const add = 2 * mult;
        C.locs.forEach(l => {
            if (side === 'p') l.pAura = (l.pAura || 0) + add;
            else l.oAura = (l.oAura || 0) + add;
        });
        combos++;
        log.push({ who: side, cardName: c.name, locIdx: play.locIdx, locName, label: ab.name, delta: `+${add} ×3 terrains`, kind: 'chroma' });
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
        const locDef = TCG_LOCATION_BY_ID[loc.id];
        if (loc.revealed && locDef && locDef.kind === 'growTurn') {
            if (loc.pCards.length) {
                loc.pCards.forEach(x => (x.bonus += 2));
                log.push({ who: 'p', cardName: locDef.name, locIdx: li, locName: locDef.name, label: 'Croissance', delta: '+2/carte', kind: 'loc' });
            }
            if (loc.oCards.length) {
                loc.oCards.forEach(x => (x.bonus += 2));
            }
        }
    }
    return combos;
}

// 1.249 : le plateau qu'on aurait avec les cartes posées ce tour (et celle qu'on tient), sans compter ce que l'adversaire jouera
export function tcgClashPreview(C, extra = null) {
    const sim = JSON.parse(JSON.stringify(C));
    tcgClashResolve(sim, ensureTcg(), extra ? [...sim.staged, extra] : sim.staged, [], []);
    return tcgClashEvalBoard(sim);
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
    return { side, l: play.locIdx, pTotals, oTotals, winners, pw: { p: force('p'), o: force('o') }, fx: fx.map(e => `${e.label} ${e.delta.replace(' ×1', '')}`) };
}

function playTurn() {
    const T = ensureTcg();
    const C = T.clash;
    if (!C || C.done) return false;

    const pPlays = [...C.staged];
    C.staged = [];
    const oPlays = tcgClashAiPlays(C);

    const log = [];
    const steps = [boardStep(C, null, { locIdx: -1 }, [])];
    const combos = tcgClashResolve(C, T, pPlays, oPlays, log, (side, play, from) => steps.push(boardStep(C, side, play, log.slice(from))));
    C.show = { turn: C.turn, stake: C.stake, steps };

    C.lastLog = log.slice(-6);
    C.comboCount = combos;

    const board = tcgClashEvalBoard(C);

    // Fin du Tour 4 -> résolution finale de la partie !
    if (C.turn >= C.maxTurns) {
        C.done = true;
        let result = 'draw';
        if (board.pWins > board.oWins) result = 'win';
        else if (board.oWins > board.pWins) result = 'lose';
        else if (board.pSum > board.oSum) result = 'win';
        else if (board.oSum > board.pSum) result = 'lose';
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
    C.turn++;
    // Révélation progressive des terrains : Tour 2 -> Terrain 2, Tour 3 -> Terrain 3
    if (C.turn === 2 && C.locs[1]) C.locs[1].revealed = true;
    if (C.turn === 3 && C.locs[2]) C.locs[2].revealed = true;

    // Pioche de 1 carte pour chaque camp
    C.show.drew = C.pDraw.length > 0;
    if (C.pDraw.length) C.pHand.push(C.pDraw.shift());
    if (C.oDraw.length) C.oHand.push(C.oDraw.shift());

    // Énergie du nouveau tour + bonus accumulé
    const baseE = TCG_CLASH_ENERGY[C.turn - 1] || 5;
    C.energyMax = baseE + (C.pBonusEnergy || 0);
    C.energyLeft = C.energyMax;
    C.pBonusEnergy = 0;

    // Contre-Snap IA au Tour 3 ou 4 si elle mène sur au moins 2 terrains !
    if (!C.oSnapped && C.turn >= 3 && board.oWins >= 2) {
        C.oSnapped = true;
        C.stake = Math.min(8, C.stake * 2);
        C.liveQuote = `« MEUH ! Je contrôle ${board.oWins} terrains : je passe la mise à ×${C.stake / 2} ! Tu suis ou tu te couches ? »`;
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
    return true;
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
