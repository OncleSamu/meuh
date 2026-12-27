// 1.283 : les gages. Un plat se pose, se reprend au même prix ou change de mains ; une vache engagée revient toujours.
import test from 'node:test';
import assert from 'node:assert/strict';
import { memStore } from './helpers.mjs';
import { state, setStore } from '../../src/core/state.js';
import { setView } from '../../src/core/view.js';
import { now, setClock } from '../../src/core/clock.js';
import * as G from '../../src/systems/index.js';
import { CASINO } from '../../src/data/casino.js';
import { POKER_TABLES, SALON } from '../../src/data/cartes.js';
import { PLATE, PLATE_MACHINES, PLAYER_PLATES } from '../../src/data/gages.js';
import { ITEMS } from '../../src/data/items.js';
import { MACHINES } from '../../src/data/machines.js';

function hall(purse = 0) {
    setStore(memStore());
    G.loadGame();
    setView({ started: false, tab: 'farm' });
    state.level = 60;
    for (const id of [CASINO.hall, CASINO.room, SALON.blackjack, SALON.poker]) state.projects[id] = { given: {}, done: true };
    state.casino = null;
    state.quests = [];
    G.casino().purse = purse;
    return G.casino();
}
function cow(name = 'Marguerite') {
    const a = G.newAnimal('cow');
    Object.assign(a, { name, adult: true, sick: false, star: false, race: null, prize: 0 });
    state.animals.push(a);
    return a;
}
const cheese = n => {
    state.inventory.cheese = n;
    state.quality.cheese = { s: 2, g: 1, p: 0, d: 0 };
};
const plate = (cave = 1000) => G.plateFor('cheese', cave);

test('les plats des villageois et les machines existent', () => {
    for (const l of Object.values(PLAYER_PLATES)) for (const [id, n] of l) assert.ok(ITEMS[id] && ITEMS[id].sell && n > 0, id);
    for (const m of PLATE_MACHINES) assert.ok(MACHINES[m], m);
});

test('un plat promis ou verrouillé reste à la grange', () => {
    hall();
    cheese(6);
    assert.equal(G.plateSpare('cheese'), 6);
    state.quests = [{ items: [{ id: 'cheese', qty: 4 }] }];
    assert.equal(G.plateSpare('cheese'), 2);
    state.quests = [{ items: [{ id: 'cheese', qty: 9 }] }];
    assert.equal(G.plateSpare('cheese'), 0);
    state.quests = [];
    state.locked = { cheese: true };
    assert.equal(G.plateSpare('cheese'), 0);
    state.locked = {};
    assert.equal(G.plateSpare('wheat'), 0);
});

test('sans plaque, un plat ouvre la table, et on le reprend avec sa qualité', () => {
    const c = hall(0);
    cheese(6);
    const p = plate();
    assert.equal(p.n, 6);
    assert.equal(G.pokerSit(0), false);
    assert.equal(G.pokerSit(0, Math.random, p), true);
    assert.equal(c.pk.me, p.v);
    assert.equal(state.inventory.cheese, 0);
    assert.equal(G.pokerPlateBack(), true);
    assert.equal(c.pk.me, 0);
    assert.equal(state.inventory.cheese, 6);
    assert.deepEqual({ ...state.quality.cheese }, { s: 2, g: 1, p: 0, d: 0 });
});

test('en partant, le plat rentre si le tapis couvre son prix, sinon il reste', () => {
    const c = hall(0);
    cheese(12);
    const p = plate();
    G.pokerSit(0, Math.random, p);
    c.pk.me = p.v + 40;
    G.pokerLeave();
    assert.equal(c.purse, 40);
    assert.equal(state.inventory.cheese, 12);
    c.purse = 0;
    G.pokerSit(0, Math.random, plate());
    c.pk.me = 30;
    G.pokerLeave();
    assert.equal(c.purse, 30);
    assert.equal(state.inventory.cheese, 6);
});

test('trois plats par jour au plus', () => {
    const c = hall(0);
    cheese(60);
    for (let i = 0; i < PLATE.perDay; i++) {
        assert.equal(G.pokerSit(0, Math.random, plate()), true);
        G.pokerLeave();
    }
    assert.equal(G.pokerSit(0, Math.random, plate()), false);
    c.day = 'hier';
    assert.equal(G.pokerSit(0, Math.random, plate()), true);
});

test('un villageois qui perd gros laisse son plat au gagnant, un joueur à sec aussi', () => {
    const run = me => {
        const c = hall(5000);
        G.pokerSit(0);
        G.pokerNew();
        const k = c.pk,
            h = k.h;
        const [w, l] = me ? [0, 1] : [1, 0];
        k.seats.forEach(x => (x.plat = null));
        if (me) k.seats[0].plat = { id: 'cheese', n: 2 };
        else k.plat = { id: 'cheese', n: 6, v: 540, q: {} };
        state.inventory.cheese = 0;
        // tout le monde se couche sauf le gagnant et le perdant, qui sont à tapis
        h.p.forEach((x, i) => Object.assign(x, { fold: i !== w && i !== l, bet: 0, put: i === w || i === l ? 500 : 0, stack: i === l ? 0 : 1000, allin: i === l }));
        h.board = [0, 14, 28, 42, 5];
        h.p[w].c = [12, 25];
        h.p[l].c = [9, 23];
        h.st = 3;
        h.ph = 'street';
        G.pokerNext();
        return k;
    };
    const a = run(true);
    assert.equal(a.went.to, 'me');
    assert.equal(state.inventory.cheese, 2);
    assert.equal(a.seats[0].plat, null);
    const b = run(false);
    assert.equal(b.went.from, 'me');
    assert.equal(b.plat, null);
    assert.equal(state.inventory.cheese, 0);
    assert.equal(G.pokerNew(), false);
});

test('l’avance se joue, mais ne se revend pas et n’achète pas de lot', () => {
    const c = hall(0);
    const a = cow();
    assert.equal(G.pledgeCow(a.uid), true);
    const n = G.pledgeLoan();
    assert.equal(c.purse, n);
    assert.equal(G.plaqueSellMax(), 0);
    c.purse = n + 70;
    assert.equal(G.plaqueSellMax(), 70);
    assert.ok(G.animalSellBlock(a));
    assert.equal(G.pledgePay(), true);
    assert.equal(c.purse, 70);
    assert.equal(G.pledgeReady(), false, 'une seule avance par jour');
});

test('l’avance perdue, la vache part puis rentre toujours', () => {
    const c = hall(0);
    const a = cow();
    G.pledgeCow(a.uid);
    assert.equal(G.pledgeSettle(), null);
    c.purse = 0;
    c.pk = { t: 0 };
    assert.equal(G.pledgeSettle(), null, 'des plaques sont encore sur la table');
    c.pk = null;
    assert.equal(G.pledgeSettle(), a);
    assert.ok(G.isAway(a) && a.pawn > now());
    assert.equal(state.animals.includes(a), true);
    const t = a.pawn;
    G.gageTick();
    assert.ok(a.pawn);
    setClock(() => t + 1000);
    G.gageTick();
    setClock(() => Date.now());
    assert.equal(G.isAway(a), false);
});

test('un plat rapporté la fait rentrer tout de suite', () => {
    const c = hall(0);
    const a = cow();
    cheese(3);
    G.pledgeCow(a.uid);
    c.purse = 0;
    G.pledgeSettle();
    assert.equal(G.pawnBack('cheese'), true);
    assert.equal(G.isAway(a), false);
    assert.equal(state.inventory.cheese, 2);
});

test('le lendemain, l’avance se rembourse seule si la bourse suffit', () => {
    for (const [purse, left] of [
        [5000, false],
        [60, true],
    ]) {
        const c = hall(0);
        const a = cow();
        G.pledgeCow(a.uid);
        const n = c.gage.n;
        c.purse = purse;
        c.gage.day = 'hier';
        G.gageTick();
        assert.equal(c.gage, null);
        assert.equal(!!a.pawn, left);
        assert.equal(c.purse, left ? purse : purse - n);
    }
});

test('une bête primée, de race, malade ou petite ne s’engage pas', () => {
    hall(0);
    for (const x of [{ star: true }, { race: 'x' }, { prize: 1 }, { sick: true }, { adult: false }, { away: 5 }]) assert.equal(G.pledgeCan(Object.assign(cow(), x)), false);
    assert.equal(G.pledgeCan(cow()), true);
});

test('aucune table ne s’ouvre avec un plat trop petit', () => {
    hall(0);
    for (const t of POKER_TABLES) assert.equal(G.pokerSitWith(t.id, t.bb * PLATE.seat - 1).ok, false);
});
