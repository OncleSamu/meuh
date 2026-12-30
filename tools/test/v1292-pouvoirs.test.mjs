// 1.292 : un pouvoir par Légendaire et par Secrète, des adversaires à caractère, une Ligue par mois, trois decks de Clash.
import test from 'node:test';
import assert from 'node:assert/strict';
import { setClock } from '../../src/core/clock.js';
import { state, newState, setState } from '../../src/core/state.js';
import { TCG_CARDS, TCG_CARD_BY_ID, TCG_VILLAGER_DUELS } from '../../src/data/tcg.js';
import { TCG_LOCATION_BY_ID, TCG_MONTHS, TCG_TEMPERS, tcgCardClashStats, tcgTemper } from '../../src/data/tcg-clash.js';
import { TCG_UNIQUES } from '../../src/data/tcg-pouvoirs.js';
import { tcgBackArt } from '../../src/art/tcg-pack.js';
import * as G from '../../src/systems/index.js';
import { seeded } from '../dev/check-tcg.mjs';

const at = (y, m, d) => setClock(() => new Date(y, m, d, 12).getTime());
const real = Math.random;
test.beforeEach(() => at(2026, 11, 30));
test.afterEach(() => (Math.random = real));
const farm = () => {
    setState(newState());
    state.level = 50;
    const T = G.ensureTcg();
    TCG_CARDS.forEach(c => (T.cards[c.id] = 1));
    T.tokens = 1000;
    return T;
};
const put = (id, base = 5) => ({ id, base, bonus: 0, malus: 0, playedTurn: 3 });
const board = (p = [[], [], []], o = [[], [], []], loc = 'le_marche') => ({
    turn: 3, maxTurns: 4, stake: 2, pBonusEnergy: 0, oBonusEnergy: 0, playedIds: [], pHand: [], pDraw: ['v01', 'v02'], oHand: [], oDraw: [],
    locs: [0, 1, 2].map(i => ({ id: loc, revealed: true, pCards: p[i], oCards: o[i], pAura: 0, oAura: 0 })),
});
const play = (C, id, li) => {
    const log = [];
    G.tcgClashResolve(C, { mastery: {} }, [{ cardId: id, locIdx: li }], [], log);
    return log;
};
const power = (C, li, i, side = 'p') => G.tcgClashCardPower(C.locs[li][`${side}Cards`][i], li, side, C);

test('52 pouvoirs, tous différents, un par Légendaire et par Secrète', () => {
    const top = TCG_CARDS.filter(c => 'LS'.includes(c.rarity));
    assert.deepEqual(top.map(c => c.id).sort(), Object.keys(TCG_UNIQUES).sort());
    for (const k of ['name', 'desc', 'short']) assert.equal(new Set(top.map(c => TCG_UNIQUES[c.id][k])).size, 52, k);
    for (const c of top) {
        const a = tcgCardClashStats(c).ability;
        assert.ok(a.short.length <= 20, `${c.name} : « ${a.short} » tient sur la carte`);
        // jouée seule ou accompagnée, sur tous les terrains, elle ne casse rien
        for (const loc of Object.keys(TCG_LOCATION_BY_ID))
            for (const li of [0, 1, 2]) {
                const C = board([[put('v01')], [put('v04')], [put('v02')]], [[put('v08')], [put('v09')], [put('v10')]], loc);
                play(C, c.id, li);
                const b = G.tcgClashEvalBoard(C);
                [...b.pTotals, ...b.oTotals].forEach(n => assert.ok(Number.isFinite(n) && n >= 0, `${c.name} sur ${loc}`));
            }
    }
});

test('quelques pouvoirs, en détail', () => {
    let C = board();
    play(C, 'v40', 0);
    assert.equal(power(C, 0, 0), 16, 'la Citrouille prend +3 dès son premier tour');
    G.tcgClashResolve(C, { mastery: {} }, [], [], []);
    assert.equal(power(C, 0, 0), 19);

    C = board(undefined, [[put('v02', 9), put('v01', 4)], [], []]);
    play(C, 'c34', 0);
    assert.deepEqual([C.locs[0].oCards.length, C.locs[1].oCards.map(x => x.id)], [1, ['v02']], 'le Crabe pousse la plus forte');

    C = board([[put('v01', 4), put('v02', 6)], [], []]);
    play(C, 'a35', 0);
    assert.deepEqual(C.locs[0].pCards.map(x => x.id), ['v02', 'a35'], 'l’Alambic absorbe la plus faible');

    C = board([[], [], []], [[], [], []], 'orage_inverse');
    play(C, 'h40', 0);
    assert.equal(G.tcgClashLocRule(C.locs[0]), null, 'le Nénuphar endort son terrain');
    assert.ok(G.tcgClashLocRule(C.locs[1]), 'et lui seul');

    C = board([[], [], []], [[], [], []]);
    play(C, 'z34', 1);
    assert.ok(C.locs[0].pCards[0].tok && C.locs[2].pCards[0].tok && !C.playedIds.includes('v04'), 'deux œufs, sans maîtrise à la clé');

    C = board();
    play(C, 'm32', 0);
    assert.deepEqual([C.pHand, C.pDraw, C.pBonusEnergy], [['v01'], ['v02'], 1 + 1], 'Milo pioche (et le Marché donne son énergie)');

    C = board(undefined, [[put('z33')], [], []]);
    assert.equal(play(C, 'g35', 0).filter(e => e.label === 'Toutes les saisons').length, 0, 'la Brume du Sika fait taire les Révélations');
});

test('essayer un coup ne change jamais la vraie partie', () => {
    const T = farm();
    for (const id of Object.keys(TCG_UNIQUES)) {
        T.clash = null;
        const C = G.tcgStartClash('v_theo');
        C.turn = 3;
        C.locs[0].pCards.push(put('v01'));
        C.locs[0].oCards.push(put('v08'));
        const before = JSON.stringify(C);
        G.tcgClashPreview(C, { cardId: id, locIdx: 0 });
        assert.equal(JSON.stringify(C), before, TCG_CARD_BY_ID[id].name);
        C.oHand = [id];
        const locs = JSON.stringify(C.locs);
        G.tcgClashAiPlays(C);
        assert.equal(JSON.stringify(C.locs), locs, TCG_CARD_BY_ID[id].name);
    }
});

test('le caractère se voit : le prudent se couche, le têtu jamais, le bluffeur double sans jeu', () => {
    Math.random = seeded(11);
    const T = farm();
    const seen = {};
    for (const o of TCG_VILLAGER_DUELS)
        for (let g = 0; g < 25; g++) {
            T.clash = null;
            T.tokens = 1000;
            const C = G.tcgStartClash(o.id);
            G.tcgClashSnap();
            while (!C.done) {
                for (let k = 0; k < C.pHand.length; k++)
                    if (tcgCardClashStats(TCG_CARD_BY_ID[C.pHand[k]]).energy <= C.energyLeft && G.tcgClashStage(k, (C.turn + k) % 3)) k = -1;
                G.tcgClashEndTurn();
            }
            const s = (seen[tcgTemper(o.id).id] ||= { fold: 0, double: 0, n: 0 });
            s.n++;
            if (C.folded) {
                s.fold++;
                assert.equal(C.result, 'win');
                assert.equal(C.stake, 2, 'la mise revient à son niveau d’avant');
                assert.ok(C.gainTokens > 0);
            }
            if (C.oSnapped) s.double++;
        }
    assert.equal(Object.keys(seen).length, Object.keys(TCG_TEMPERS).length, 'les cinq caractères sont joués');
    assert.equal(seen.tetu.fold, 0);
    assert.ok(seen.prudent.fold / seen.prudent.n > 0.15, JSON.stringify(seen));
    assert.ok(seen.bluffeur.double / seen.bluffeur.n > seen.prudent.double / seen.prudent.n, JSON.stringify(seen));
});

test('la Ligue repart chaque mois et rend ce qui était dû', () => {
    const T = farm();
    T.leaguePts = 320;
    T.leagueClaimed = { bronze: true };
    const { tokens, freePacks } = T;
    at(2027, 0, 1);
    G.ensureTcg();
    assert.deepEqual([T.leaguePts, T.leagueClaimed, T.leagueLast], [0, {}, { rank: 'argent', given: 1 }]);
    assert.deepEqual([T.tokens - tokens, T.freePacks - freePacks], [120, 2]);
    G.ensureTcg();
    assert.equal(T.tokens - tokens, 120, 'une seule fois');
    G.tcgAwardLeaguePts(T, 700);
    assert.deepEqual(T.leagueBacks, ['mois1']);
    assert.ok(G.tcgSetCardBack('mois1') && !G.tcgSetCardBack('mois2'));
});

test('une ancienne partie garde ce que ses points valaient', () => {
    const T = farm();
    delete T.leagueMonth;
    T.leaguePts = 900;
    T.leagueClaimed = { bronze: true, argent: true, or: true, cristal: true };
    const { freeGoldPacks } = T;
    G.ensureTcg();
    assert.deepEqual(T.leagueLast, { rank: 'maitre', given: 1 });
    assert.equal(T.freeGoldPacks - freeGoldPacks, 2);
});

test('douze mois, douze dos, et la règle vaut hors Arène seulement', () => {
    const T = farm();
    assert.equal(new Set(TCG_MONTHS.map(m => tcgBackArt(m.back))).size, 12);
    TCG_MONTHS.forEach(m => assert.ok(!/undefined|NaN/.test(tcgBackArt(m.back)), m.name));
    TCG_MONTHS.forEach((m, i) => {
        at(2027, i, 10);
        T.clash = null;
        const C = G.tcgStartClash('v_theo');
        if (m.loc) assert.ok(C.locs.some(l => l.id === m.loc), m.name);
        assert.equal(new Set(C.locs.map(l => l.id)).size, 3);
        if (m.energy) assert.deepEqual([C.energyLeft, C.oBonusEnergy], [3, 1]);
        if (m.fam) {
            const x = put(TCG_CARDS.find(c => c.family === m.fam && !TCG_UNIQUES[c.id]).id);
            const D = board([[x], [], []]);
            const base = power(D, 0, 0);
            assert.equal(power({ ...D, month: i }, 0, 0), base + 1);
        }
    });
});

test('trois decks de Clash, chacun son nom', () => {
    const T = farm();
    const first = [...G.tcgClashDeck()];
    assert.ok(G.tcgSelectClashDeck(1));
    assert.deepEqual(G.tcgClashDeck(), []);
    G.tcgToggleClashDeck('v01');
    assert.ok(G.tcgRenameClashDeck(1, '  Potager  '));
    G.ensureTcg();
    assert.equal(G.tcgClashDeckName(1), 'Potager');
    const C = G.tcgStartClash('v_theo');
    assert.ok([...C.pHand, ...C.pDraw].includes('v01'));
    G.tcgSelectClashDeck(0);
    assert.deepEqual(G.tcgClashDeck(), first);
    assert.deepEqual(T.clashDecks[1], ['v01']);
});
