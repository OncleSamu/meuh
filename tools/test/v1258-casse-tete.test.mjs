import test from 'node:test';
import assert from 'node:assert/strict';
import { state, writeSave } from '../../src/core/state.js';
import * as G from '../../src/systems/index.js';
import { HIVE_SIZES, PUZZLES, TOUR_SIZES } from '../../src/data/puzzles.js';
import { hiveBoardArt, tourBoardArt } from '../../src/art/puzzles.js';
import './helpers.mjs';

const fresh = () => {
    G.loadGame();
    state.level = 20;
    for (const k in PUZZLES) delete state.stats[k];
};

test('1.258 : la grille du jour des Enclos n’a pas changé depuis la 1.257', () => {
    fresh();
    const D = G.puzzleData('enclos');
    let h = 2166136261;
    for (const c of `${D.day}:petite:0`) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    assert.deepEqual(G.puzzleGame('enclos', 'petite').g, G.makePens('petite', h >>> 1));
});
test('1.258 : chaque grille des Ruches a une seule réponse', () => {
    for (const size in HIVE_SIZES)
        for (let i = 0; i < 10; i++) {
            const g = G.makeHives(size, 40 + i * 53);
            let n = 0;
            const go = (y, l) => {
                if (y === g.N) return void n++;
                for (let x = 0; x < g.N; x++) if (!l.some(k => G.hiveClash(g, k, y * g.N + x))) go(y + 1, [...l, y * g.N + x]);
            };
            go(0, []);
            assert.equal(n, 1, `${size} ${i}`);
            assert.deepEqual(g, G.makeHives(size, 40 + i * 53));
            assert.ok(hiveBoardArt(g).startsWith('<svg'));
        }
});
test('1.258 : chaque grille de La Tournée a un seul trajet, qui respecte les haies et l’ordre des maisons', () => {
    for (const size in TOUR_SIZES)
        for (let i = 0; i < 10; i++) {
            const g = G.makeTour(size, 40 + i * 53);
            assert.equal(new Set(g.path).size, g.N ** 2);
            g.path.slice(1).forEach((c, k) => assert.ok(G.tourNext(c, g.N).includes(g.path[k]) && !g.hedges.includes(G.tourEdge(c, g.path[k]))));
            assert.deepEqual(
                g.path.filter(c => g.stops.includes(c)),
                g.stops,
            );
            assert.equal(G.otherTour(g, g.path, 1e7), null, `${size} ${i}`);
            assert.ok(tourBoardArt(g, g.path).startsWith('<svg'));
        }
});
test('1.258 : Les Ruches signalent les fautes, paient une fois et gardent la partie au rechargement', () => {
    fresh();
    const { g, p } = G.puzzleGame('ruches', 'moyenne');
    G.markHive('moyenne', 0, 2);
    G.markHive('moyenne', 1, 2);
    assert.equal(G.hiveFaults(g, p).why, 'touch');
    assert.equal(G.hiveHint('moyenne').bad, [0, 1].filter(c => !g.sol.includes(c)).length);
    G.clearPuzzle('ruches', 'moyenne');
    G.markHive('moyenne', g.sol[0], 2);
    assert.ok(writeSave());
    G.loadGame();
    assert.deepEqual(G.hivesOf(G.puzzleGame('ruches', 'moyenne').p), [g.sol[0]]);
    const money = state.money,
        pay = G.puzzlePay('ruches', 'moyenne');
    let r;
    for (const c of g.sol) r = G.markHive('moyenne', c, 2);
    assert.ok(r.won);
    assert.equal(state.money, money + pay.coins);
    assert.deepEqual(G.markHive('moyenne', 0, 2), {});
    assert.equal(G.puzzleTodo('ruches'), 2);
    assert.equal(G.puzzleTodo('tournee'), 3);
    G.nextPuzzle('ruches', 'moyenne');
    assert.deepEqual(G.puzzleGame('ruches', 'moyenne').p, { k: 1, hints: 0, won: false, marks: {} });
    assert.notDeepEqual(G.puzzleGame('ruches', 'moyenne').g.zone, g.zone);
});
test('1.258 : le camion suit le doigt, refuse les haies, les détours et le désordre, et la route se rembobine', () => {
    fresh();
    const { g } = G.puzzleGame('tournee', 'petite'),
        p = () => G.puzzleGame('tournee', 'petite').p;
    const [a, b] = g.hedges[0] ? g.hedges[0].split('-').map(Number) : [];
    if (a !== undefined) {
        const i = Math.min(g.path.indexOf(a), g.path.indexOf(b));
        p().path = g.path.slice(0, i + 1);
        assert.equal(G.tourStep('petite', g.path[i] === a ? b : a).why, 'hedge');
    }
    p().path = g.path.slice(0, 6);
    assert.ok(G.tourStep('petite', g.path[4]).ok);
    assert.equal(p().path.length, 5);
    assert.ok(G.tourBack('petite', g.path[1]));
    assert.equal(p().path.length, 2);
    const money = state.money;
    let r;
    for (const c of g.path.slice(2)) r = G.tourTo('petite', c);
    assert.ok(r.won && state.money > money);
});
test('1.258 : les indices de La Tournée ramènent le camion puis finissent la route', () => {
    fresh();
    let r,
        n = 0;
    do r = G.tourHint('grande');
    while (!r.won && n++ < 60);
    assert.ok(r.won);
    assert.equal(G.tourHint('grande'), null);
    for (const [k, d] of Object.entries(PUZZLES))
        assert.ok(
            G.unlocksAt(d.lvl).some(u => u.go === `sheet:${k}`),
            k,
        );
});
