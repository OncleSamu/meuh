// Équilibre du Clash (MeuhCG) : deux joueurs attentifs s'affrontent avec les vraies règles du jeu, et l'on compte les victoires.
//   node tools/dev/check-tcg.mjs cartes [parties] [graine]        taux de victoire des decks contenant chaque carte, à courbe égale
//   node tools/dev/check-tcg.mjs uniques [parties] [graine]       les 64 Légendaires et Secrètes, avec leur pouvoir à elles
//   node tools/dev/check-tcg.mjs adversaires [parties] [graine]   chaque adversaire contre un débutant et une collection complète
import { newState, setState, state } from '../../src/core/state.js';
import { TCG_CARDS, TCG_RARITIES, TCG_RARITY_ORDER, TCG_VILLAGER_DUELS } from '../../src/data/tcg.js';
import { TCG_CLASH_ENERGY, TCG_LOCATIONS, tcgCardClashStats } from '../../src/data/tcg-clash.js';
import * as G from '../../src/systems/index.js';
import { tcgClashAiPlays, tcgClashEvalBoard, tcgClashLocRule, tcgClashResolve, tcgFillClashDeck, tcgOppClashDeck } from '../../src/systems/tcg-clash.js';

/** Un hasard qui se rejoue à l'identique. */
export function seeded(seed) {
    let s = (seed * 2654435761) >>> 0;
    return () => {
        s = (s + 0x6d2b79f5) >>> 0;
        let t = Math.imul(s ^ (s >>> 15), 1 | s);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}
const shuffle = list => {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
};
const ST = Object.fromEntries(TCG_CARDS.map(c => [c.id, tcgCardClashStats(c)]));
const NO_MASTERY = { mastery: {} };
const copy = C => ({ ...C, trial: true, playedIds: [], locs: C.locs.map(l => ({ ...l, pCards: l.pCards.map(x => ({ ...x })), oCards: l.oCards.map(x => ({ ...x })) })) });
const mirror = C => ({ ...C, locs: C.locs.map(l => ({ ...l, pCards: l.oCards, oCards: l.pCards, pAura: l.oAura, oAura: l.pAura })), pBonusEnergy: C.oBonusEnergy, oBonusEnergy: C.pBonusEnergy });

// La chance de tenir deux terrains sur trois ; plus la partie avance, plus un écart de points compte.
const SPREAD = [0, 9, 7, 5.5, 1.2];
function chances(C) {
    const b = tcgClashEvalBoard(C);
    const [x, y, z] = b.pTotals.map((mine, i) => {
        const gap = mine - b.oTotals[i];
        if (tcgClashLocRule(C.locs[i])?.kind === 'invert') {
            if (!mine) return 0.15;
            if (!b.oTotals[i]) return 0.7;
            return 1 / (1 + Math.exp((gap / SPREAD[C.turn]) * 1.6));
        }
        return 1 / (1 + Math.exp((-gap / SPREAD[C.turn]) * 1.6));
    });
    return x * y + x * z + y * z - 2 * x * y * z + 0.002 * (b.pSum - b.oSum) + 0.03 * (C.pBonusEnergy || 0);
}
// Le joueur ajoute carte après carte ce qui améliore le plus ses chances ; `slip` le rend plus ou moins étourdi.
function bestPlays(C, hand, energy, slip) {
    const plays = [];
    const left = [...hand];
    const value = list => {
        const S = copy(C);
        tcgClashResolve(S, NO_MASTERY, list, [], []);
        return chances(S);
    };
    let now = value(plays);
    for (;;) {
        let best = null;
        for (const id of new Set(left)) {
            if (ST[id].energy > energy) continue;
            C.locs.forEach((loc, locIdx) => {
                if (loc.pCards.length + plays.filter(p => p.locIdx === locIdx).length >= 4) return;
                if (tcgClashLocRule(loc)?.kind === 'lockLast' && C.turn >= 4) return;
                const v = value([...plays, { cardId: id, locIdx }]) + (Math.random() - 0.5) * slip + ST[id].energy * 0.004;
                if (!best || v > best.v) best = { v, id, locIdx };
            });
        }
        if (!best || best.v < now - (C.turn < 4 ? 0.08 : 0.001 + slip)) return { plays, left };
        plays.push({ cardId: best.id, locIdx: best.locIdx });
        energy -= ST[best.id].energy;
        left.splice(left.indexOf(best.id), 1);
        now = best.v;
    }
}

/** Une partie de quatre tours : 1 si le premier deck gagne, 0 s'il perd, 0,5 à égalité. diff : l'adversaire du jeu joue à la place du second joueur. */
export function clashGame(mine, theirs, { slip = 0, diff = 0 } = {}) {
    const mDraw = shuffle(mine);
    const tDraw = shuffle(theirs);
    let hand = mDraw.splice(0, 4);
    let other = tDraw.splice(0, 4);
    const locs = shuffle(TCG_LOCATIONS).slice(0, 3);
    const C = { oppDiff: diff || 2, turn: 1, maxTurns: 4, pBonusEnergy: 0, oBonusEnergy: 0, playedIds: [], locs: locs.map((l, i) => ({ id: l.id, revealed: !i, pCards: [], oCards: [], pAura: 0, oAura: 0 })) };
    for (C.turn = 1; C.turn <= 4; C.turn++) {
        if (C.turn === 2 || C.turn === 3) C.locs[C.turn - 1].revealed = true;
        const energy = TCG_CLASH_ENERGY[C.turn - 1];
        const mE = energy + C.pBonusEnergy;
        C.pBonusEnergy = 0;
        const a = bestPlays(C, hand, mE, slip);
        let b;
        if (diff) {
            C.oHand = other;
            b = { plays: tcgClashAiPlays(C), left: null };
            b.left = C.oHand;
        } else {
            const tE = energy + C.oBonusEnergy;
            C.oBonusEnergy = 0;
            b = bestPlays(mirror(C), other, tE, slip);
        }
        tcgClashResolve(C, NO_MASTERY, a.plays, b.plays, []);
        hand = [...a.left, ...mDraw.splice(0, 1)];
        other = [...b.left, ...tDraw.splice(0, 1)];
    }
    C.turn = 4;
    const e = tcgClashEvalBoard(C);
    const d = e.pWins - e.oWins || e.pSum - e.oSum;
    return d > 0 ? 1 : d < 0 ? 0 : 0.5;
}

/** Un deck au hasard, à la courbe d'énergie la plus courante. */
const randomDeck = () => [3, 3, 1, 1].flatMap((n, i) => shuffle(TCG_CARDS.filter(c => ST[c.id].energy === i + 1)).slice(0, n)).map(c => c.id);

/** Le deck que le jeu compose après `packs` boosters. */
export function deckAfter(packs) {
    setState(newState());
    state.level = 50;
    const T = G.ensureTcg();
    T.freePacks = packs;
    const sets = [...new Set(TCG_CARDS.map(c => c.series))];
    for (let i = 0; i < packs; i++) {
        G.tcgOpenPack(sets[i % (packs < 12 ? 3 : sets.length)]);
        G.tcgClosePack();
    }
    return tcgFillClashDeck(T, []);
}

/** Taux de victoire du joueur contre un adversaire du jeu. */
export function rateAgainst(opp, packs, games, slip, decks = 6) {
    let won = 0;
    for (let d = 0; d < decks; d++) {
        const deck = deckAfter(packs);
        for (let i = 0; i < games / decks; i++) won += clashGame(deck, tcgOppClashDeck(opp), { slip, diff: opp.diff });
    }
    return won / games;
}

const pc = x => `${(x * 100).toFixed(1)} %`.padStart(7);
function cardsReport(games) {
    const w = {};
    const n = {};
    for (let i = 0; i < games; i++) {
        const a = randomDeck();
        const b = randomDeck();
        const r = clashGame(a, b);
        for (const [deck, res] of [[a, r], [b, 1 - r]])
            for (const id of deck) {
                w[id] = (w[id] || 0) + res;
                n[id] = (n[id] || 0) + 1;
            }
    }
    const rate = c => w[c.id] / n[c.id];
    const list = TCG_CARDS.filter(c => n[c.id]).sort((a, b) => rate(b) - rate(a));
    const line = c => console.log(` ${pc(rate(c))}  ${c.id} ${c.name} (${TCG_RARITIES[c.rarity].name}, ${ST[c.id].ability.name})`);
    console.log('Les plus fortes');
    list.slice(0, 8).forEach(line);
    console.log('Les plus faibles');
    list.slice(-8).forEach(line);
    console.log('Par rareté');
    for (const r of TCG_RARITY_ORDER) {
        const l = list.filter(c => c.rarity === r);
        console.log(` ${pc(l.reduce((s, c) => s + rate(c), 0) / l.length)}  ${TCG_RARITIES[r].name}`);
    }
}
/** Chaque carte à 4 énergies jouée dans un deck au hasard, contre des decks au hasard : la mesure la plus fine pour régler les pouvoirs uniques. */
function uniquesReport(games) {
    const out = [];
    for (const c of TCG_CARDS.filter(x => ST[x.id].energy === 4)) {
        let won = 0;
        for (let i = 0; i < games; i++) won += clashGame([...randomDeck().filter(id => ST[id].energy < 4), c.id], randomDeck());
        out.push([won / games, c]);
    }
    out.sort((a, b) => b[0] - a[0]);
    for (const [r, c] of out) console.log(`${pc(r)}  ${c.id} ${c.name} (${TCG_RARITIES[c.rarity].name}, ${ST[c.id].power}, ${ST[c.id].ability.name})`);
}
function oppsReport(games) {
    console.log('   début  complète');
    for (const o of [...TCG_VILLAGER_DUELS].sort((a, b) => a.diff - b.diff)) console.log(`${pc(rateAgainst(o, 3, games, 0))} ${pc(rateAgainst(o, 600, games, 0.1))}  ${o.name} (${o.diffLabel})`);
}

if (process.argv[1] && import.meta.url.endsWith('/check-tcg.mjs') && process.argv[1].endsWith('check-tcg.mjs')) {
    const [, , mode = 'cartes', n, seed = '1'] = process.argv;
    Math.random = seeded(+seed);
    if (mode === 'adversaires') oppsReport(+n || 60);
    else if (mode === 'uniques') uniquesReport(+n || 600);
    else cardsReport(+n || 30000);
}
