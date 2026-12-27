// 1.284 : le tournoi de poker de la semaine. Les jetons se conservent, chacun a une place, et la coupe ne se donne qu'une fois.
import test from 'node:test';
import assert from 'node:assert/strict';
import { memStore } from './helpers.mjs';
import { state, setStore } from '../../src/core/state.js';
import { setView } from '../../src/core/view.js';
import * as G from '../../src/systems/index.js';
import { PROJECTS } from '../../src/data/village.js';
import { DECOS } from '../../src/data/farm.js';
import { TOURNOI } from '../../src/data/tournoi.js';

const seeded = s => () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
function hall() {
    setStore(memStore());
    G.loadGame();
    setView({ started: false, tab: 'farm' });
    state.level = 60;
    for (const id of Object.keys(PROJECTS)) state.projects[id] = { given: {}, done: true };
    state.casino = null;
    G.casino().purse = 500;
    return G.casino();
}
// jouer une main : suivre toujours, ou se coucher toujours
function hand(rand, what) {
    assert.equal(G.trnNew(rand), true);
    const h = G.trnTable().h;
    for (let i = 0; i < 500 && h.ph !== 'end'; i++) {
        if (h.ph === 'act' && h.cur === 0) G.trnMe(what === 'fold' && !G.pokerLegal(h, 0).check ? 'fold' : 'call');
        else G.trnNext(rand);
    }
    assert.equal(h.ph, 'end');
    assert.equal(h.rake, 0, 'la maison ne garde rien au tournoi');
}
const chips = k => k.me + [...k.seats, ...k.other].reduce((a, x) => a + x.stack, 0);

test('l’inscription ne touche pas la bourse, une fois par semaine', () => {
    const c = hall();
    assert.equal(G.trnReady(), true);
    assert.equal(G.trnStart(seeded(1)), true);
    assert.equal(c.purse, 500);
    assert.equal(G.trnTable().seats.length, 4);
    assert.equal(G.trnTable().other.length, 4);
    assert.equal(G.trnStart(), false);
    c.tn.cur = null;
    assert.equal(G.trnReady(), false);
    c.tn.week = 'avant';
    assert.equal(G.trnReady(), true);
});

test('les jetons se conservent, et neuf joueurs ont neuf places', () => {
    for (let s = 1; s <= 8; s++) {
        const c = hall(),
            rand = seeded(s);
        G.trnStart(rand);
        const k = G.trnTable(),
            all = chips(k);
        while (!k.done) {
            hand(rand, s % 2 ? 'call' : 'fold');
            if (!k.done) {
                assert.equal(chips(k), all);
                const places = k.seats.map(x => x.place);
                assert.equal(new Set(places).size, places.length);
                assert.ok(k.n < 200);
            }
        }
        assert.equal(new Set(k.out).size, 9);
        assert.equal(k.done.place, 9 - k.out.indexOf('me'));
        assert.equal(c.purse, 500 + (TOURNOI.prizes[k.done.place - 1] || 0));
        assert.equal(c.tn.log.length, 1);
    }
});

test('à cinq joueurs, une seule table, et les tables restent équilibrées', () => {
    hall();
    const rand = seeded(4);
    G.trnStart(rand);
    const k = G.trnTable();
    k.other.slice(0, 2).forEach(x => ((x.stack = 0), k.out.push(x.id)));
    k.me += 3000;
    hand(rand, 'fold');
    assert.ok(Math.abs(k.seats.length + 1 - k.other.length) <= 2);
    k.other.concat(k.seats.slice(0, 1)).forEach(x => (x.stack ||= 0));
    while (!k.done && k.seats.length + k.other.length > 4) hand(rand, 'fold');
    if (!k.done && k.seats.length + k.other.length <= 4) {
        hand(rand, 'fold');
        assert.equal(k.other.length, 0);
        assert.equal(k.final, true);
    }
});

test('les blindes montent toutes les quelques mains', () => {
    assert.equal(G.trnLevel(0), 0);
    assert.equal(G.trnLevel(TOURNOI.every - 1), 0);
    assert.equal(G.trnLevel(TOURNOI.every), 1);
    assert.equal(G.trnLevel(9999), TOURNOI.blinds.length - 1);
});

test('la première victoire donne la coupe, les suivantes s’y gravent', () => {
    const c = hall();
    assert.ok(DECOS[TOURNOI.cup]);
    let wins = 0;
    for (let s = 1; s < 120 && wins < 2; s++) {
        const rand = seeded(s);
        c.tn = { ...G.trn(), cur: null, week: '' };
        G.trnStart(rand);
        const k = G.trnTable();
        k.me = 60000;
        for (const x of [...k.seats, ...k.other]) x.stack = 40;
        while (!k.done) hand(rand, 'call');
        if (k.done.place === 1) {
            assert.equal(k.done.cup, wins === 0);
            wins++;
        }
    }
    assert.equal(wins, 2);
    assert.equal(c.tn.wins, 2);
    assert.equal(state.decorInv[TOURNOI.cup], 1);
});
