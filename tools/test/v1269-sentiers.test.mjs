import test from 'node:test';
import assert from 'node:assert/strict';
import { state, writeSave } from '../../src/core/state.js';
import * as G from '../../src/systems/index.js';
import { PUZZLES, TRAIL_BEASTS, TRAIL_SIZES } from '../../src/data/puzzles.js';
import { trailBoardArt, troughArt } from '../../src/art/sentiers.js';
import '../../src/art/index.js';
import './helpers.mjs';

const fresh = () => {
    G.loadGame();
    state.level = 20;
    for (const k in PUZZLES) delete state.stats[k];
};
// compte les réponses en essayant tous les chemins, sans se servir du calcul du jeu (s'arrête à deux)
function routes(N, ends) {
    const seen = new Set(ends.flat());
    let n = 0;
    const go = (i, c) => {
        if (n > 1) return;
        if (i === ends.length) return void n++;
        for (const k of G.tourNext(c, N)) {
            if (k === ends[i][1]) go(i + 1, ends[i + 1] && ends[i + 1][0]);
            else if (!seen.has(k)) {
                seen.add(k);
                go(i, k);
                seen.delete(k);
            }
        }
    };
    go(0, ends[0][0]);
    return n;
}
const endsOf = g => g.sol.map((_, i) => G.trailEnds(g, i));

test('1.269 : chaque grille des Sentiers a une seule réponse, qui couvre tout le pré', () => {
    for (const size in TRAIL_SIZES)
        for (let i = 0; i < 12; i++) {
            const g = G.makeTrails(size, 40 + i * 53),
                { N, pairs } = TRAIL_SIZES[size];
            assert.equal(new Set(g.sol.flat()).size, N * N, `${size} ${i}`);
            assert.equal(g.sol.flat().length, N * N);
            assert.equal(new Set(g.beasts).size, pairs);
            for (const l of g.sol) l.slice(1).forEach((c, k) => assert.ok(G.tourNext(l[k], N).includes(c)));
            assert.equal(G.trailCount(N, endsOf(g)), 1);
            if (size === 'petite') assert.equal(routes(N, endsOf(g)), 1);
            assert.deepEqual(g, G.makeTrails(size, 40 + i * 53));
        }
});
test('1.269 : le compte des réponses est juste, avec zéro, une ou plusieurs', () => {
    const rand = G.puzzleRand(5),
        seen = new Set();
    for (let i = 0; i < 150; i++) {
        const l = [...Array(16).keys()]
                .map(c => [rand(), c])
                .sort((a, b) => a[0] - b[0])
                .map(v => v[1]),
            ends = [0, 1, 2].map(k => [l[2 * k], l[2 * k + 1]]),
            n = routes(4, ends);
        seen.add(n);
        assert.equal(G.trailCount(4, ends), n, JSON.stringify(ends));
    }
    assert.deepEqual([...seen].sort(), [0, 1, 2]);
});
test('1.269 : le sentier suit le doigt, recule, ne croise rien, et la grille finie paie une fois', () => {
    fresh();
    const size = 'moyenne',
        { g } = G.puzzleGame('sentiers', size),
        p = () => G.puzzleGame('sentiers', size).p,
        [a, b] = G.trailEnds(g, 0),
        way = g.sol[0];
    assert.deepEqual(G.trailTake(size, a), { i: 0, changed: false });
    for (const c of way.slice(1)) G.trailTo(size, 0, c);
    assert.ok(G.trailDone(g, p(), 0));
    // revenir sur ses pas, puis reprendre le chemin en son milieu
    G.trailTo(size, 0, way[1]);
    assert.deepEqual(p().paths[0], way.slice(0, 2));
    for (const c of way.slice(2)) G.trailTo(size, 0, c);
    assert.deepEqual(G.trailTake(size, way[1]), { i: 0, changed: true });
    for (const c of way.slice(2)) G.trailTo(size, 0, c);
    // une bête, une mangeoire ou un sentier voisin arrête le doigt
    const whys = new Set();
    for (let i = 1; i < g.sol.length; i++)
        for (const from of G.trailEnds(g, i))
            for (const k of G.tourNext(from, g.N)) {
                G.trailTake(size, from);
                const { why } = G.trailTo(size, i, k);
                if (why) whys.add(why);
                G.trailTake(size, from);
                G.trailDrop(size, i);
            }
    assert.ok(whys.has('cross'), [...whys].join());
    // toucher la bête efface
    G.trailTake(size, b);
    G.trailDrop(size, 0);
    assert.deepEqual(p().paths, {});
    assert.ok(writeSave());
    const money = state.money,
        pay = G.puzzlePay('sentiers', size);
    let w;
    g.sol.forEach((l, i) => {
        const r = i % 2 ? l.slice().reverse() : l;
        G.trailTake(size, r[0]);
        for (const c of r.slice(1)) w = G.trailTo(size, i, c);
    });
    assert.ok(w.won);
    assert.equal(state.money, money + pay.coins);
    assert.deepEqual(G.trailTake(size, a), {});
    assert.equal(G.puzzleTodo('sentiers'), 2);
    G.nextPuzzle('sentiers', size);
    assert.notDeepEqual(G.puzzleGame('sentiers', size).g.sol, g.sol);
});
test('1.269 : un indice pose un sentier pour de bon, coupe ceux qui le gênent, et la partie se recharge', () => {
    fresh();
    const size = 'petite',
        { g } = G.puzzleGame('sentiers', size),
        p = () => G.puzzleGame('sentiers', size).p,
        other = G.trailEnds(g, 1)[0];
    p().paths[1] = [other, g.sol[0][1]];
    const h = G.trailHint(size);
    assert.equal(h.i, 0);
    assert.deepEqual(p().paths, { 0: g.sol[0] });
    assert.ok(G.trailTake(size, g.sol[0][1]).fixed);
    assert.ok(writeSave());
    G.loadGame();
    assert.deepEqual(p().paths, { 0: g.sol[0] });
    let r,
        n = 1;
    do r = G.trailHint(size);
    while (!r.won && n++ < 9);
    assert.equal(n + 1, g.sol.length);
    assert.equal(G.trailHint(size), null);
    const list = g.beasts.map((k, i) => ({ cells: g.sol[i], color: TRAIL_BEASTS[k].color, ends: G.trailEnds(g, i), fixed: 1 }));
    assert.ok(trailBoardArt(g, list).startsWith('<svg'));
    for (const b of Object.values(TRAIL_BEASTS)) assert.ok(troughArt(b.food, b.color).startsWith('<svg'));
});
