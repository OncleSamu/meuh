// 1.282 : les machines à sous. Les bandes, les lignes, le taux de retour, les tours gratuits, le jackpot et la bourse.
import test from 'node:test';
import assert from 'node:assert/strict';
import { clock, memStore } from './helpers.mjs';
import { state, setStore } from '../../src/core/state.js';
import { setView } from '../../src/core/view.js';
import * as G from '../../src/systems/index.js';
import { CASINO } from '../../src/data/casino.js';
import { GALERIE, NEIGHBORS, SLOTS } from '../../src/data/galerie.js';
import '../../src/art/index.js';
import { reelImage, symbols, SYMBOL_NAMES } from '../../src/art/casino/machines.js';

function hall(purse = 50000) {
    setStore(memStore());
    G.loadGame();
    setView({ started: false, tab: 'farm' });
    state.level = 62;
    for (const id of [CASINO.hall, GALERIE.room, GALERIE.jackpot]) state.projects[id] = { given: {}, done: true };
    state.casino = null;
    G.casino().purse = purse;
    return G.casino();
}
const seeded = s => () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
// un hasard qui arrête chaque rouleau avec ce symbole sur cette rangée
const aim = (m, want) => {
    const q = m.strips.map((s, i) => {
        const [sym, row] = want[i],
            at = s.findIndex((_, k) => s[(k + row) % s.length] === sym);
        assert.ok(at >= 0, sym);
        return (at + 0.5) / s.length;
    });
    return () => (q.length ? q.shift() : 0.5);
};

test('1.282 : chaque symbole a son dessin et son nom, chaque bande son image', () => {
    for (const m of Object.values(SLOTS)) {
        m.strips.forEach((s, i) => {
            assert.ok(s.every(x => symbols[x] && SYMBOL_NAMES[x]), m.id);
            assert.ok(reelImage(m.id, i).startsWith('data:image/svg+xml'));
        });
        assert.ok(m.lines.every(l => l.length === m.strips.length && l.every(r => r >= 0 && r < m.rows)));
        assert.equal(new Set(m.lines.map(String)).size, m.lines.length);
    }
    for (const id of Object.keys(NEIGHBORS)) assert.ok(G.regularColor(id), id);
});

test('1.282 : le taux de retour calculé est honnête, et le hasard le suit', () => {
    for (const m of Object.values(SLOTS)) {
        const r = G.reelReturn(m);
        assert.ok(r.total > 0.93 && r.total < 0.98, `${m.id} ${r.total}`);
        // sans jackpot ni tours gratuits : ce que le tirage rend vraiment
        const rand = seeded(m.id.length * 7);
        let won = 0;
        const N = 150000;
        for (let i = 0; i < N; i++) won += G.payStops(m, G.drawStops(m, rand), 1, { pot: 0 }).pay;
        const real = won / (N * m.lines.length);
        assert.ok(Math.abs(real - r.line - r.scat) < 0.05, `${m.id} ${real} / ${r.line + r.scat}`);
    }
    // même plein, le jackpot ne rend pas la machine folle
    assert.ok(G.reelReturn(SLOTS.trefle, SLOTS.trefle.jackpot.cap).total < 1.5);
});

test('1.282 : le joker remplace, ne compte pas pour un soleil, et la meilleure lecture gagne', () => {
    const m = SLOTS.recolte;
    assert.equal(G.linePay(m, ['ble', 'vache', 'ble', 'mais', 'mais']).mul, m.table.ble[0]);
    assert.equal(G.linePay(m, ['vache', 'vache', 'vache', 'ble', 'mais']).mul, m.table.vache[0], 'trois vaches valent mieux que quatre blés');
    assert.equal(G.linePay(m, ['vache', 'vache', 'ble', 'ble', 'ble']).mul, m.table.ble[2]);
    assert.equal(G.linePay(m, ['vache', 'vache', 'vache', 'vache', 'vache']).mul, m.table.vache[2]);
    assert.equal(G.linePay(m, ['vache', 'vache', 'soleil', 'ble', 'ble']), null);
    assert.equal(G.linePay(m, ['mais', 'ble', 'ble', 'ble', 'ble']), null, 'il faut partir de la gauche');
    const c = SLOTS.cerises;
    assert.equal(G.linePay(c, ['cerise', 'cerise', 'sept']).n, 2);
    assert.equal(G.linePay(c, ['cerise', 'sept', 'cerise']).n, 1);
    assert.equal(G.linePay(c, ['prune', 'cerise', 'cerise']), null);
});

test('1.282 : la bourse suit chaque tour, et la mise reste dans les limites de la carte', () => {
    const c = hall(100000),
        rand = seeded(4);
    assert.ok(G.coinsAllowed('cerises').every(v => v <= G.tableMax()));
    assert.equal(G.setCoin('cerises', 1000), false);
    assert.ok(G.setCoin('cerises', 50));
    for (const id of Object.keys(SLOTS))
        for (let i = 0; i < 300; i++) {
            const before = c.purse,
                r = G.reelSpin(id, rand);
            assert.ok(r);
            assert.equal(c.purse, before - r.stake + r.pay);
            assert.ok(Number.isInteger(c.purse));
            if (r.wasFree) assert.equal(r.stake, 0);
        }
    c.purse = 0;
    G.reelState('cerises').free = null;
    assert.equal(G.reelSpin('cerises', rand), null);
});

test('1.282 : trois soleils donnent dix tours gratuits doublés, qui survivent à la fermeture', () => {
    const c = hall(1000),
        m = SLOTS.recolte;
    G.setCoin('recolte', 5);
    const r = G.reelSpin('recolte', aim(m, [['soleil', 1], ['soleil', 1], ['soleil', 1], ['ble', 1], ['ble', 1]]));
    assert.equal(r.free, 10);
    assert.equal(r.left, 10);
    state.casino = JSON.parse(JSON.stringify(state.casino));
    G.casino().purse = 0;
    assert.equal(G.setCoin('recolte', 10), false, 'la mise ne change pas pendant les tours gratuits');
    // cinq blés à la troisième rangée de chaque rouleau : payés double
    const f = G.reelSpin('recolte', aim(m, m.strips.map(() => ['ble', 1])));
    assert.equal(f.stake, 0);
    assert.ok(f.hits.some(h => h.line === 0 && h.pay === m.table.ble[2] * 5 * m.freeMul));
    const left = f.left;
    let n = 0;
    while (G.reelState('recolte').free && n++ < 200) G.reelSpin('recolte', seeded(n));
    assert.ok(left === 9 && n >= 9);
    assert.ok(c.purse >= 0);
});

test('1.282 : le jackpot monte avec les mises et avec le temps, tombe, puis repart', () => {
    const c = hall(10000),
        m = SLOTS.trefle,
        j = m.jackpot;
    assert.equal(G.jackpotNow(), j.seed);
    G.reelSpin('trefle', aim(m, [['prune', 1], ['cloche', 1], ['fer', 1]]));
    assert.equal(G.jackpotNow(), Math.floor(j.seed + 125 * j.part));
    clock.t += 5 * 3600e3;
    const pot = G.jackpotNow();
    assert.equal(pot, Math.floor(j.seed + 125 * j.part + 5 * j.hour));
    c.day = '';
    const before = G.casino().purse;
    const r = G.reelSpin('trefle', aim(m, m.strips.map(() => ['trefle', 1])));
    assert.ok(r.jackpot);
    assert.ok(G.casino().purse > before + j.seed);
    assert.equal(G.jackpotNow(), j.seed);
    clock.t += 9999 * 3600e3;
    assert.equal(G.jackpotNow(), j.cap);
});

test('1.282 : quatre tours payés comptent pour une partie, et le chapitre suit celui des cartes', () => {
    const c = hall(5000);
    const n = c.n;
    for (let i = 0; i < 8; i++) G.reelSpin('cerises', seeded(i));
    assert.equal(c.n, n + 2);
    assert.equal(G.chapterAfter(GALERIE.ch), 28);
});
