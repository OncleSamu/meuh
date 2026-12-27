// 1.280 : le casino du Trèfle d'or. Les paiements, l'avantage de la maison, la course de la bille, la caisse et les lots.
import test from 'node:test';
import assert from 'node:assert/strict';
import { memStore } from './helpers.mjs';
import { state, setStore } from '../../src/core/state.js';
import { setView } from '../../src/core/view.js';
import * as G from '../../src/systems/index.js';
import { ANNOUNCES, CASINO, GRADES, LOTS, OUTSIDE, PLAQUE, REGULARS, WHEEL } from '../../src/data/casino.js';
import { DECOS } from '../../src/data/farm.js';

function hall() {
    setStore(memStore());
    G.loadGame();
    setView({ started: false, tab: 'farm' });
    state.level = 60;
    state.money = 1e7;
    for (const id of [CASINO.hall, CASINO.room]) state.projects[id] = { given: {}, done: true };
    state.casino = null;
    return G.casino();
}
const fixed = n => () => (WHEEL.indexOf(n) + 0.5) / 37;

test('1.280 : le cylindre porte 37 numéros, et les couleurs alternent', () => {
    assert.equal(new Set(WHEEL).size, 37);
    assert.equal(WHEEL[0], 0);
    for (let i = 1; i < 36; i++) assert.notEqual(G.colorOf(WHEEL[i]), G.colorOf(WHEEL[i + 1]));
    assert.equal(WHEEL.filter(n => G.colorOf(n) === 'rouge').length, 18);
});

test('1.280 : chaque mise paie comme dans un vrai casino', () => {
    const odds = { 17: 35, '17,20': 17, '16,17,18': 11, '16,17,19,20': 8, '0,1,2,3': 8, '13,14,15,16,17,18': 5, d2: 2, c1: 2, rouge: 1, passe: 1 };
    for (const [k, o] of Object.entries(odds)) {
        assert.ok(G.betValid(k), k);
        assert.equal(G.betOdds(k), o, k);
    }
    for (const k of ['1,3', '3,4', '37', '1,2,4', '', '2,1']) assert.ok(!G.betValid(k), k);
    assert.equal(G.betReturn('17', 10, 17), 360);
    assert.equal(G.betReturn('rouge', 10, 0), 5, 'la partage');
    assert.equal(G.betReturn('d1', 10, 0), 0);
});

test('1.280 : la maison garde 1/37 des mises, et la moitié sur les chances simples', () => {
    for (const k of ['17', '17,20', '0,1,2', '0,1,2,3', '1,2,3,4,5,6', ...Object.keys(OUTSIDE)]) {
        const back = WHEEL.reduce((a, n) => a + G.betReturn(k, 1, n), 0) / 37;
        assert.ok(Math.abs(1 - back - (G.isEvenBet(k) ? 0.5 : 1) / 37) < 1e-9, k);
    }
});

test('1.280 : les annonces couvrent leurs numéros, et les habitués ne misent que des mises permises', () => {
    const cover = id => new Set(Object.keys(G.announceBets(id, 5)).flatMap(G.betNums)).size;
    assert.deepEqual([cover('voisins'), cover('tiers'), cover('orphelins')], [17, 12, 8]);
    for (const id of Object.keys(ANNOUNCES)) for (const k of Object.keys(G.announceBets(id, 5))) assert.ok(G.betValid(k), k);
    assert.deepEqual(G.neighborNums(0), [3, 26, 0, 32, 15]);
    for (const id of Object.keys(REGULARS))
        for (let i = 0; i < 40; i++) for (const [k, v] of Object.entries(G.regularBets({ id, run: i % 7 }))) assert.ok(G.betValid(k) && v > 0, `${id} ${k}`);
});

test('1.280 : la bille finit toujours dans la case du numéro tiré, sans saut brusque', () => {
    for (const n of WHEEL) {
        const p = G.planSpin(n, { start: 123 });
        const rel = (((p.ball(p.dur) - p.rotor(p.dur)) % 360) + 360) % 360;
        assert.ok(Math.abs(rel - WHEEL.indexOf(n) * G.POCKET) < 1e-6, String(n));
        for (let t = 0.01; t < p.dur + 0.5; t += 0.01) {
            assert.ok(Math.abs(p.ball(t) - p.ball(t - 0.01)) < 12, `${n} angle ${t}`);
            assert.ok(Math.abs(p.radius(t) - p.radius(t - 0.01)) < 6, `${n} rayon ${t}`);
        }
    }
});

test('1.280 : la caisse a ses limites du jour, à l’achat comme à la reprise', () => {
    const c = hall(),
        lim = G.plaqueBuyLimit(),
        m = state.money;
    assert.ok(G.buyPlaques(lim));
    assert.equal(state.money, m - lim * PLAQUE);
    assert.equal(G.buyPlaques(1), false);
    c.purse = lim * 10;
    assert.ok(G.sellPlaques(G.plaqueSellMax()));
    assert.equal(c.sold, G.plaqueSellLimit());
    assert.equal(G.sellPlaques(1), false);
    c.day = 'hier';
    assert.equal(G.plaqueBuyMax(), lim);
    assert.ok(G.casinoGift());
    assert.equal(G.casinoGift(), false, 'un cadeau par jour');
});

test('1.280 : un lancer règle la bourse, garde le numéro et refuse ce qui dépasse', () => {
    const c = hall();
    c.purse = 100;
    assert.equal(G.rouletteSpin({ 17: 101 }), null, 'bourse');
    assert.equal(G.rouletteSpin({}), null);
    assert.equal(G.rouletteSpin({ 17: 1.5 }), null);
    const r = G.rouletteSpin({ 17: 10, rouge: 10 }, [], fixed(17));
    assert.equal(r.n, 17);
    assert.equal(c.purse, 100 - 20 + 360);
    assert.equal(c.rl.hist[0], 17);
    c.purse = 1e6;
    assert.equal(G.rouletteSpin({ 17: G.tableMax() + 1 }), null, 'limite de table');
});

test('1.280 : la carte de membre monte avec les parties et ouvre les lots, une seule fois chacun', () => {
    const c = hall();
    for (const l of LOTS) assert.ok(DECOS[l.id], l.id);
    c.purse = 1e6;
    assert.ok(G.takeCasinoLot(LOTS[0].id));
    assert.equal(G.takeCasinoLot(LOTS[0].id), false);
    assert.equal(state.decorInv[LOTS[0].id], 1);
    const last = LOTS[LOTS.length - 1];
    assert.equal(G.takeCasinoLot(last.id), false);
    c.n = GRADES[GRADES.length - 1].n;
    assert.ok(G.takeCasinoLot(last.id));
});

test('1.280 : trois habitués différents s’assoient dès la première ouverture, puis se relaient', () => {
    const c = hall();
    c.purse = 1e6;
    const seen = new Set();
    for (let i = 0; i < 120; i++) {
        const others = G.rouletteOthers();
        assert.equal(new Set(others.map(o => o.id)).size, 3);
        for (const o of others) seen.add(o.id);
        const r = G.rouletteSpin({ rouge: 5 }, others);
        assert.equal(r.others.length, 3);
    }
    assert.ok(seen.size > 3);
});
