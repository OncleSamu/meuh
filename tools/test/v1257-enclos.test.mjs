import test from 'node:test';
import assert from 'node:assert/strict';
import { state, writeSave } from '../../src/core/state.js';
import * as G from '../../src/systems/index.js';
import { PEN_BEASTS, PEN_SIZES } from '../../src/data/enclos.js';
import { PUZZLE_PAY } from '../../src/data/puzzles.js';
import { ANIMALS } from '../../src/data/animals.js';
import { penBoardArt } from '../../src/art/enclos.js';
import { clock } from './helpers.mjs';

const fresh = () => {
    G.loadGame();
    state.level = 20;
    delete state.stats.enclos;
};
const solve = size => {
    let r = {};
    for (const q of G.puzzleGame('enclos', size).g.rects) r = G.placePen(size, q);
    return r;
};
// compte les solutions sans passer par la déduction
const count = g => {
    const used = new Array(g.N * g.N).fill(false);
    let n = 0;
    const go = () => {
        if (n > 1) return;
        const c = used.indexOf(false);
        if (c < 0) return void n++;
        const x = c % g.N,
            y = Math.floor(c / g.N);
        for (let w = 1; x + w <= g.N; w++)
            for (let h = 1; y + h <= g.N && w * h <= 8; h++) {
                const r = { x, y, w, h },
                    cells = G.penCells(r, g.N);
                if (cells.some(k => used[k]) || G.penFault(g, r)) continue;
                cells.forEach(k => (used[k] = true));
                go();
                cells.forEach(k => (used[k] = false));
            }
    };
    go();
    return n;
};

test('1.257 : chaque grille a une seule solution, et la même graine donne la même grille', () => {
    for (const t in PEN_BEASTS) assert.ok(ANIMALS[t], t);
    for (const size in PEN_SIZES)
        for (let i = 0; i < 12; i++) {
            const g = G.makePens(size, 500 + i * 97);
            assert.ok(g, size);
            assert.equal(count(g), 1, `${size} ${i}`);
            assert.deepEqual(g, G.makePens(size, 500 + i * 97));
            assert.ok(penBoardArt(g, g.rects).startsWith('<svg'));
        }
});
test('1.257 : un enclos qui ne va pas est refusé avec sa raison, et un nouveau remplace celui qu’il touche', () => {
    fresh();
    const { g, p } = G.puzzleGame('enclos', 'petite');
    assert.equal(G.placePen('petite', { x: 0, y: 0, w: 5, h: 5 }).fault.why, 'many');
    assert.equal(p.pens.length, 0);
    G.placePen('petite', g.rects[0]);
    G.placePen('petite', g.rects[0]);
    assert.equal(p.pens.length, 1);
    assert.ok(G.removePen('petite', g.rects[0].x, g.rects[0].y));
    assert.ok(!G.removePen('petite', 0, 0));
});
test('1.257 : la grille du jour paie une fois, les suivantes sont pour le plaisir', () => {
    fresh();
    const pay = G.puzzlePay('enclos', 'grande'),
        money = state.money;
    assert.ok(pay.coins > G.puzzlePay('enclos', 'petite').coins && pay.xp > 0);
    assert.ok(solve('grande').won);
    assert.equal(state.money, money + pay.coins);
    assert.equal(G.puzzleTodo('enclos'), 2);
    assert.deepEqual(G.placePen('grande', { x: 0, y: 0, w: 1, h: 2 }), {});
    G.nextPuzzle('enclos', 'grande');
    assert.ok(solve('grande').won);
    assert.equal(state.money, money + pay.coins);
    assert.equal(G.puzzleTodo('enclos'), 2);
});
test('1.257 : les indices suffisent à finir, coûtent un quart chacun et laissent toujours un quart', () => {
    fresh();
    const full = G.puzzlePay('enclos', 'moyenne').coins;
    let r,
        n = 0;
    do r = G.penHint('moyenne');
    while (!r.won && n++ < 40);
    assert.ok(r.won);
    assert.ok(Math.abs(r.coins - full * PUZZLE_PAY.min) <= 5);
    assert.equal(G.penHint('moyenne'), null);
});
test('1.257 : la partie en cours survit au rechargement, tout change à minuit et la série se compte', () => {
    fresh();
    G.placePen('petite', G.puzzleGame('enclos', 'petite').g.rects[0]);
    const before = G.puzzleGame('enclos', 'petite').g;
    assert.ok(writeSave());
    G.loadGame();
    assert.equal(G.puzzleGame('enclos', 'petite').p.pens.length, 1);
    solve('petite');
    assert.equal(G.puzzleStreak('enclos'), 1);
    clock.t += 24 * 3600e3;
    assert.equal(G.puzzleGame('enclos', 'petite').p.pens.length, 0);
    assert.notDeepEqual(G.puzzleGame('enclos', 'petite').g.beasts, before.beasts);
    solve('petite');
    assert.equal(G.puzzleStreak('enclos'), 2);
    clock.t += 3 * 24 * 3600e3;
    assert.equal(G.puzzleStreak('enclos'), 0);
});
