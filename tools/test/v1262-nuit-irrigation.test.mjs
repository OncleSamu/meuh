import test from 'node:test';
import assert from 'node:assert/strict';
import { state, writeSave } from '../../src/core/state.js';
import * as G from '../../src/systems/index.js';
import { NIGHT_SIZES, PIPE_SIZES, PUZZLES } from '../../src/data/puzzles.js';
import { nightBoardArt, nightSignsArt, pipeArt, soilArt } from '../../src/art/puzzles2.js';
import './helpers.mjs';

const fresh = () => {
    G.loadGame();
    state.level = 20;
    for (const k in PUZZLES) delete state.stats[k];
};
// compte les réponses d'une grille sans se servir de la déduction du jeu (s'arrête à deux)
function nights(g) {
    const { N } = g,
        v = [];
    let n = 0;
    const ok = c => {
        const x = c % N,
            y = Math.floor(c / N),
            a = v[c];
        if (g.start[c] && g.start[c] !== a) return false;
        if ((x > 1 && v[c - 1] === a && v[c - 2] === a) || (y > 1 && v[c - N] === a && v[c - 2 * N] === a)) return false;
        const row = v.slice(y * N).filter(k => k === a).length,
            col = v.filter((k, i) => i % N === x && k === a).length;
        return row <= N / 2 && col <= N / 2 && g.signs.every(([p, q, same]) => q !== c || (v[p] === a) === same);
    };
    const go = c => {
        if (n > 1) return;
        if (c === N * N) return void n++;
        for (const a of [1, 2]) {
            v[c] = a;
            if (ok(c)) go(c + 1);
            v.length = c;
        }
    };
    go(0);
    return n;
}
function floods(g) {
    const { N } = g,
        v = [];
    let n = 0;
    const go = c => {
        if (n > 1) return;
        if (c === N * N) return void (G.pipeWet(g, v).size === N * N && n++);
        const x = c % N,
            y = Math.floor(c / N);
        for (const m of new Set([0, 1, 2, 3].map(r => G.pipeTurn(g.sol[c], r)))) {
            if ((x === N - 1 && m & 2) || (y === N - 1 && m & 4)) continue;
            if (!!(m & 1) !== !!(y && v[c - N] & 4) || !!(m & 8) !== !!(x && v[c - 1] & 2)) continue;
            v[c] = m;
            go(c + 1);
        }
    };
    go(0);
    return n;
}

test('1.262 : chaque grille de Jour et Nuit a une seule réponse', () => {
    for (const size in NIGHT_SIZES)
        for (let i = 0; i < 10; i++) {
            const g = G.makeNight(size, 40 + i * 53);
            assert.equal(nights(g), 1, `${size} ${i}`);
            assert.equal(G.nightFaults(g, { marks: Object.fromEntries(g.sol.map((v, c) => [c, v])) }).why, null);
            assert.deepEqual(g, G.makeNight(size, 40 + i * 53));
            assert.ok(nightBoardArt(g, c => g.sol[c]).startsWith('<svg') && nightSignsArt(g).startsWith('<svg'));
        }
});
test('1.262 : chaque potager de L’Irrigation a une seule réponse', () => {
    for (const size in PIPE_SIZES)
        for (let i = 0; i < 10; i++) {
            const g = G.makePipes(size, 40 + i * 53);
            assert.equal(floods(g), 1, `${size} ${i}`);
            assert.ok(G.pipeWet(g, g.start).size < g.N ** 2);
            assert.deepEqual(g, G.makePipes(size, 40 + i * 53));
            assert.ok(soilArt(g, new Set()).startsWith('<svg') && pipeArt(g.sol[0], true).startsWith('<svg'));
        }
});
test('1.262 : Jour et Nuit nomme les fautes, garde les cases données, paie une fois et se recharge', () => {
    fresh();
    const size = 'moyenne',
        { g } = G.puzzleGame('nuit', size),
        at = (start, signs = []) => G.nightFaults({ N: 4, signs, start }, { marks: {} }).why;
    assert.deepEqual(at({ 0: 1, 1: 1, 2: 1 }), { t: 'three', v: 1 });
    assert.deepEqual(at({ 0: 2, 4: 2, 12: 2 }), { t: 'many', v: 2, row: false });
    assert.deepEqual(at({ 0: 1, 1: 1 }, [[0, 1, false]]), { t: 'sign', same: false });
    const given = +Object.keys(g.start)[0],
        free = g.sol.map((v, c) => c).filter(c => !g.start[c]);
    G.markNight(size, given, 3 - g.start[given]);
    assert.deepEqual(G.puzzleGame('nuit', size).p.marks, {});
    G.markNight(size, free[0], 3 - g.sol[free[0]]);
    assert.equal(G.nightHint(size).bad, 1);
    const r = G.nightHint(size);
    assert.equal(r.v, g.sol[r.cell]);
    assert.ok(writeSave());
    G.loadGame();
    assert.deepEqual(G.puzzleGame('nuit', size).p.marks, { [r.cell]: r.v });
    const money = state.money,
        pay = G.puzzlePay('nuit', size);
    let w;
    for (const c of free) w = G.markNight(size, c, g.sol[c]);
    assert.ok(w.won);
    assert.equal(state.money, money + pay.coins);
    assert.deepEqual(G.markNight(size, free[0], 1), {});
    assert.equal(G.puzzleTodo('nuit'), 2);
});
test('1.262 : les tuyaux tournent, ceux des indices restent en place, et le potager arrosé paie une fois', () => {
    fresh();
    const size = 'petite',
        { g } = G.puzzleGame('irrigation', size),
        p = () => G.puzzleGame('irrigation', size).p;
    assert.equal(G.pipeTurn(8), 1);
    const h = G.pipeHint(size);
    assert.equal(p().pipes[h.cell], g.sol[h.cell]);
    assert.ok(G.turnPipe(size, h.cell).fixed);
    G.clearPuzzle('irrigation', size);
    assert.deepEqual(p().pipes, g.start);
    const money = state.money,
        pay = G.puzzlePay('irrigation', size);
    let w = {};
    for (let c = 0; c < g.N ** 2; c++) while (p().pipes[c] !== g.sol[c]) w = G.turnPipe(size, c);
    assert.ok(w.won);
    assert.equal(state.money, money + pay.coins);
    assert.deepEqual(G.turnPipe(size, 0), {});
    G.nextPuzzle('irrigation', size);
    assert.notDeepEqual(G.puzzleGame('irrigation', size).g.sol, g.sol);
    let n = 0,
        r;
    do r = G.pipeHint(size);
    while (!r.won && n++ < 60);
    assert.ok(r.won);
});
