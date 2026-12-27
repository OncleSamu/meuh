// 1.285 : les courses de chevaux. Des rapports justes, une arrivée tirée au départ, un Grand Prix par jour.
import test from 'node:test';
import assert from 'node:assert/strict';
import { memStore } from './helpers.mjs';
import { state, setStore } from '../../src/core/state.js';
import { setView } from '../../src/core/view.js';
import * as G from '../../src/systems/index.js';
import { PROJECTS, CHAPTERS, CHAPTER_ORDER } from '../../src/data/village.js';
import { CLASSES, COURSES, SILKS, STABLE } from '../../src/data/courses.js';
import { ROBES } from '../../src/art/haras/robes.js';

const seeded = s => () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
function field(purse = 5000) {
    setStore(memStore());
    G.loadGame();
    setView({ started: false, tab: 'farm' });
    state.level = 70;
    for (const id of Object.keys(PROJECTS)) state.projects[id] = { given: {}, done: true };
    state.casino = null;
    G.casino().purse = purse;
    return G.casino();
}

test('vingt-quatre chevaux, six casaques, et un chapitre à sa place', () => {
    assert.equal(Object.keys(STABLE).length, 24);
    assert.equal(new Set(Object.values(STABLE).map(h => h.name)).size, 24);
    for (const h of Object.values(STABLE)) assert.ok(ROBES[h.robe] && ['tete', 'train', 'fin'].includes(h.how));
    assert.equal(SILKS.length, CLASSES.length);
    const at = CHAPTER_ORDER.indexOf(COURSES.ch);
    assert.equal(CHAPTER_ORDER[at - 1], 29);
    assert.ok(CHAPTERS[CHAPTER_ORDER[at + 1] - 1].lvl >= CHAPTERS[COURSES.ch - 1].lvl);
});

test('les chances se complètent, et le guichet ne rend jamais plus que sa part', () => {
    for (let s = 1; s < 200; s++) {
        for (const prix of [false, true]) {
            const r = G.drawRace(prix, 0, seeded(s)),
                keep = prix ? COURSES.keepPrix : COURSES.keep,
                idx = r.run.map((x, i) => i);
            const sum = (k, sels) => sels.reduce((a, x) => a + G.chanceOf(r.run, k, x), 0);
            const pairs = idx.flatMap(a => idx.filter(b => b > a).map(b => [a, b]));
            assert.ok(Math.abs(sum('gagnant', idx.map(i => [i])) - 1) < 1e-9);
            assert.ok(Math.abs(sum('place', idx.map(i => [i])) - 2) < 1e-9);
            assert.ok(Math.abs(sum('couple', pairs) - 1) < 1e-9);
            for (const [k, sels] of [['gagnant', idx.map(i => [i])], ['place', idx.map(i => [i])], ['couple', pairs]])
                for (const sel of sels) {
                    const back = G.chanceOf(r.run, k, sel) * G.rapport(r, k, sel);
                    assert.ok(back <= keep + 1e-9 && back > keep * 0.8, `${k} ${back}`);
                }
        }
    }
});

test('l’arrivée suit les chances annoncées', () => {
    const rand = seeded(7),
        r = G.drawRace(false, 0, rand),
        n = 20000,
        win = Array(6).fill(0);
    let place = 0;
    for (let i = 0; i < n; i++) {
        const o = G.drawOrder(r.run, rand);
        win[o[0]]++;
        if (G.ticketWins('place', [2], o)) place++;
    }
    win.forEach((w, i) => assert.ok(Math.abs(w / n - G.chanceOf(r.run, 'gagnant', [i])) < 0.015));
    assert.ok(Math.abs(place / n - G.chanceOf(r.run, 'place', [2])) < 0.015);
});

test('la course affichée ne change pas tant qu’elle n’est pas courue, et la bourse est juste', () => {
    const c = field(),
        rand = seeded(3);
    for (let i = 0; i < 60; i++) {
        c.purse = 5000;
        const r = G.raceNow(false, rand);
        assert.equal(G.raceNow(false, rand), r);
        const t = { kind: ['gagnant', 'place', 'couple'][i % 3], sel: i % 3 === 2 ? [0, 1] : [0], stake: 5 },
            res = G.runRace(false, t, rand);
        assert.equal(res.win, G.ticketWins(t.kind, t.sel, res.order));
        assert.equal(res.ret, res.win ? Math.floor(5 * res.odds + 1e-6) : 0);
        assert.equal(c.purse, 5000 - 5 + res.ret);
        const next = G.raceNow(false, rand);
        assert.ok(next.run.every(x => !r.run.some(y => y.id === x.id)), 'les chevaux soufflent une course');
    }
    assert.equal(c.n, 60);
    assert.equal(c.hp.log.length, COURSES.log);
});

test('un billet impossible est refusé sans toucher à la bourse', () => {
    const c = field(100),
        r = G.raceNow(false, seeded(5));
    for (const t of [{ kind: 'gagnant', sel: [0], stake: 105 }, { kind: 'gagnant', sel: [], stake: 5 }, { kind: 'couple', sel: [1, 1], stake: 5 }, { kind: 'gagnant', sel: [9], stake: 5 }, { kind: 'gagnant', sel: [0], stake: 0 }, { kind: 'quinte', sel: [0], stake: 5 }]) assert.equal(G.runRace(false, t), null);
    c.purse = 1e6;
    assert.equal(G.runRace(false, { kind: 'gagnant', sel: [0], stake: G.ticketMax(r, 'gagnant', [0]) + 5 }), null);
    assert.equal(c.purse, 1e6);
    assert.equal(G.raceNow(false), r);
    const res = G.runRace(false, null, seeded(6));
    assert.equal(c.purse, 1e6);
    assert.equal(c.n, 0);
    assert.equal(res.order.length, 6);
});

test('un seul Grand Prix par jour, et jamais sans billet', () => {
    const c = field();
    assert.equal(G.prixReady(), true);
    assert.equal(G.runRace(true, null), null);
    assert.ok(G.runRace(true, { kind: 'place', sel: [2], stake: 25 }, seeded(2)));
    assert.equal(G.prixReady(), false);
    assert.equal(G.raceNow(true), null);
    assert.equal(G.runRace(true, { kind: 'place', sel: [2], stake: 25 }), null);
    c.hp.day = '';
    assert.equal(G.prixReady(), true);
    state.projects[COURSES.prix].done = false;
    assert.equal(G.prixReady(), false);
});

test('personne ne recule, et chacun passe le poteau à sa place', () => {
    for (let s = 1; s < 120; s++) {
        const rand = seeded(s),
            r = G.drawRace(false, 0, rand),
            o = G.drawOrder(r.run, rand),
            p = G.planRace(r, o, rand);
        for (let i = 0; i < 6; i++) {
            let last = 0;
            for (let t = 0; t < p.end; t += 0.1) {
                const x = p.at(i, t);
                assert.ok(x >= last - 1e-9);
                last = x;
            }
            assert.ok(Math.abs(p.at(i, p.fin[i]) - 1) < 1e-6);
        }
        assert.deepEqual(G.rankAt(p, o, p.end), o);
        assert.equal(G.rankAt(p, o, p.first + 0.001)[0], o[0]);
    }
});
