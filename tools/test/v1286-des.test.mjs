// 1.286 : le craps et le yams. L'avantage exact de chaque mise, des plaques qui ne se perdent pas, et des parties qui finissent.
import test from 'node:test';
import assert from 'node:assert/strict';
import { memStore } from './helpers.mjs';
import { state, setStore } from '../../src/core/state.js';
import { setView } from '../../src/core/view.js';
import * as G from '../../src/systems/index.js';
import { PROJECTS } from '../../src/data/village.js';
import { CRAPS, YAMS, YAMSMEN, YAMS_RULES } from '../../src/data/des.js';
import { PLAYERS } from '../../src/data/cartes.js';

const seeded = s => () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
function hall(purse = 5000) {
    setStore(memStore());
    G.loadGame();
    setView({ started: false, tab: 'farm' });
    state.level = 70;
    for (const id of Object.keys(PROJECTS)) state.projects[id] = { given: {}, done: true };
    state.casino = null;
    G.casino().purse = purse;
    return G.casino();
}
const ALL = [1, 2, 3, 4, 5, 6].flatMap(a => [1, 2, 3, 4, 5, 6].map(b => [a, b]));
const S = 2520;
// le gain moyen d'une mise réglée, calculé sur les trente-six lancers
function edge(k, point) {
    let e = 0,
        q = 0;
    for (const [a, b] of ALL) {
        const r = G.crapsRoll(k === 'cotes' ? { passe: S, cotes: S } : { [k]: S }, point, a, b),
            mine = r.out.filter(x => x.k === k);
        if (mine.length) {
            q++;
            for (const o of mine) e += (o.stake ? o.ret - S : o.ret) / S;
        } else if (!point && r.point) {
            q++;
            e += edge(k, r.point);
        }
    }
    return e / q;
}

test('au craps, chaque mise a l’avantage de la vraie table', () => {
    const near = (k, p, pc) => assert.ok(Math.abs(edge(k, p) * 100 + pc) < 0.01, `${k} ${(edge(k, p) * -100).toFixed(3)}`);
    near('passe', 0, 1.414);
    near('contre', 0, 1.364);
    near('champ', 0, 2.778);
    for (const [k, pc] of [['n4', 6.667], ['n5', 4], ['n9', 4], ['n10', 6.667]]) near(k, 6, pc);
    near('n6', 8, 1.515);
    near('n8', 6, 1.515);
    for (const [k, pc] of [['d4', 11.111], ['d6', 9.091], ['d8', 9.091], ['d10', 11.111]]) near(k, 5, pc);
    near('sept', 0, 16.667);
    near('craps', 0, 11.111);
    near('onze', 0, 11.111);
    for (const p of [4, 5, 6, 8, 9, 10]) near('cotes', p, 0);
});

test('les nombres dorment au premier lancer, et la passe est engagée une fois le point posé', () => {
    const r = G.crapsRoll({ n6: 30, passe: 10 }, 0, 3, 4);
    assert.equal(r.stay.n6, 30);
    const c = hall();
    assert.equal(G.crapsReady(), false);
    G.crapsBet('n6', 30);
    assert.equal(G.crapsReady(), false);
    assert.equal(G.crapsThrow(), null);
    assert.notEqual(G.crapsNo('cotes', 5), '');
    G.crapsBet('passe', 10);
    G.crapsThrow(() => 0.5); // 4 et 4 : le point est 8
    const t = G.crapsTable();
    assert.equal(t.point, 8);
    assert.notEqual(G.crapsNo('passe', 5), '');
    assert.equal(G.crapsNo('cotes', 30), '');
    assert.notEqual(G.crapsNo('cotes', 35), '');
    G.crapsTake();
    assert.deepEqual(t.bets, { passe: 10 });
    assert.equal(c.purse, 4990);
});

test('au craps, les plaques ne se créent ni ne se perdent', () => {
    const c = hall(20000),
        rand = seeded(9),
        keys = Object.keys(CRAPS);
    let sum = c.purse;
    for (let i = 0; i < 3000; i++) {
        const k = keys[Math.floor(rand() * keys.length)];
        if (!G.crapsNo(k, 5)) G.crapsBet(k, 5);
        assert.equal(c.purse + G.crapsStaked(), sum);
        const r = G.crapsThrow(rand);
        if (r) sum += r.net;
        assert.equal(c.purse + G.crapsStaked(), sum);
        assert.ok(c.purse >= 0);
    }
    assert.ok(c.n > 300);
});

test('au yams, chaque main vaut ses points', () => {
    const s = (k, ...d) => G.yamsScore(k, d);
    assert.equal(s('six', 6, 6, 1, 6, 2), 18);
    assert.equal(s('brelan', 3, 3, 3, 4, 5), 18);
    assert.equal(s('carre', 3, 3, 3, 4, 5), 0);
    assert.equal(s('carre', 2, 2, 2, 2, 5), 13);
    assert.equal(s('full', 2, 2, 5, 5, 5), 25);
    assert.equal(s('full', 2, 2, 5, 5, 4), 0);
    assert.equal(s('full', 4, 4, 4, 4, 4), 25);
    assert.equal(s('petite', 3, 4, 5, 6, 3), 30);
    assert.equal(s('petite', 1, 2, 3, 5, 6), 0);
    assert.equal(s('grande', 5, 4, 3, 2, 1), 40);
    assert.equal(s('grande', 1, 2, 3, 4, 6), 0);
    assert.equal(s('yams', 1, 1, 1, 1, 1), 50);
    assert.equal(s('chance', 1, 2, 3, 4, 6), 16);
    assert.equal(G.yamsBonus({ uns: 3, deux: 6, trois: 9, quatre: 12, cinq: 15, six: 18 }), 35);
    assert.equal(G.yamsBonus({ uns: 2, deux: 6, trois: 9, quatre: 12, cinq: 15, six: 18, chance: 30 }), 0);
});

test('un villageois garde ce qu’il faut', () => {
    assert.deepEqual(Object.keys(YAMSMEN).sort(), Object.keys(PLAYERS).sort());
    assert.deepEqual(G.yamsKeep('x', {}, [6, 6, 6, 6, 2], 1), [true, true, true, true, false]);
    const only = Object.fromEntries(Object.keys(YAMS).filter(k => k !== 'grande').map(k => [k, 0]));
    const k = G.yamsKeep('x', only, [2, 3, 4, 5, 5], 2);
    assert.equal(k.filter(Boolean).length, 4);
    assert.equal(G.yamsBox('x', {}, [1, 2, 3, 4, 5]), 'grande');
});

test('une partie de yams va au bout, et le pot est juste', () => {
    for (let s = 1; s <= 6; s++) {
        const c = hall(),
            rand = seeded(s);
        assert.equal(G.yamsStart(0, rand), true);
        assert.equal(c.purse, 4900);
        assert.equal(G.yamsStart(0, rand), false);
        const g = G.yamsGame();
        assert.equal(g.pl.length, YAMS_RULES.rivals + 1);
        for (let i = 0; i < 2000 && !g.done; i++) {
            if (g.turn) assert.notEqual(G.yamsStep(rand), '');
            else {
                assert.equal(G.yamsWrite('chance'), false, 'pas de case avant le premier lancer');
                G.yamsThrow(rand);
                G.yamsHold(0);
                G.yamsThrow(rand);
                assert.equal(G.yamsWrite(G.yamsBox('paul', g.pl[0].card, g.dice)), true);
            }
        }
        assert.ok(g.done);
        for (const p of g.pl) assert.equal(G.yamsFree(p.card).length, 0);
        assert.equal(Math.max(...g.done.tot), g.done.tot[g.done.first[0]]);
        assert.equal(c.purse, 4900 + g.done.ret);
        assert.equal(g.done.ret, g.done.first.includes(0) ? Math.floor(285 / g.done.first.length) : 0);
        assert.equal(c.n, YAMS_RULES.games);
        assert.equal(G.yamsLeave(), true);
        assert.equal(G.yamsGame(), null);
    }
});
