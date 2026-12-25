// 1.265 : la salle du comptoir : places gardées, infusion depuis le salon, patience, produits gardés.
import test from 'node:test';
import assert from 'node:assert/strict';
import './helpers.mjs';
import { state } from '../../src/core/state.js';
import { setView } from '../../src/core/view.js';
import * as G from '../../src/systems/index.js';
import { RECIPES } from '../../src/data/machines.js';
import { SALON_SPOTS, salonScene } from '../../src/art/village/salon.js';

function boot() {
    G.loadGame();
    state.level = 80;
    state.barn.lvl = 60;
    for (const r of Object.values(RECIPES)) if (r.machine === 'counter') for (const k of Object.keys(r.ing)) state.inventory[k] = 50;
    state.machines.push(G.newMachine('counter'));
    setView({ started: true, tab: 'machines', sub: 'counter', hidden: false, salon: true, brewing: false });
    const C = G.ensureCounter();
    Object.assign(C, { lvl: 3, seats: [], queue: [], out: {}, outq: {}, next: 9999 });
    state.inventory.greenTea = 0;
    state.inventory.blackTea = 0;
    return C;
}
const seat = (vid, drink, more = {}) => ({ vid, drink, left: 100, ...more });

test('chaque client garde sa place quand un autre s’en va', () => {
    const C = boot();
    C.seats = [seat('odette', 'greenTea'), seat('paul', 'blackTea'), seat('ines', 'greenTea')];
    assert.deepEqual(G.counterSeats().map(s => s.pos), [0, 1, 2]);
    G.counterSendAway(0);
    assert.deepEqual(G.counterSeats().map(s => s.pos), [1, 2]);
    C.seats.push(seat('lea', 'greenTea'));
    assert.equal(G.counterSeats()[2].pos, 0, 'la place libérée est reprise');
    assert.ok(SALON_SPOTS.length >= 6, 'cinq places et celle du domaine');
    assert.ok(salonScene(3, {}, { seats: 6, guests: ['<g id="x"/>'] }).includes('id="x"'));
});

test('Tout infuser : une boisson par client sans stock, puis service direct depuis le percolateur', () => {
    const C = boot();
    state.inventory.blackTea = 1;
    C.seats = [seat('odette', 'greenTea'), seat('paul', 'blackTea'), seat('ines', 'greenTea')];
    assert.deepEqual(G.counterToInfuse(), ['greenTea', 'greenTea']);
    assert.equal(G.counterInfuseWanted(), 2);
    assert.equal(G.counterToInfuse().length, 0, 'déjà en file : rien à relancer');
    assert.equal(G.autoBrewEta('greenTea'), G.autoBrewTime('greenTea'));
    assert.equal(G.autoBrewEta('blackTea'), null);
    setView({ salon: false });
    G.counterTick(G.autoBrewTime('greenTea') * 2 + 1);
    setView({ salon: true });
    assert.equal(G.counterServableCount(), 3);
    assert.equal(G.counterServe(0), true, 'servi sans récupérer à la main');
    assert.equal(G.counterServeAll(), 2);
    assert.equal(C.seats.length, 0);
});

test('l’appui long remplit la file, sans la dépasser', () => {
    const C = boot();
    assert.equal(G.autoBrewFill('greenTea'), 6);
    assert.equal(C.queue.length, 6);
    assert.equal(G.autoBrewFill('greenTea'), 0);
});

test('la patience ne baisse que dans la salle, hors préparation à la main', () => {
    const C = boot();
    C.seats = [seat('odette', 'greenTea')];
    setView({ salon: false });
    G.counterTick(10);
    assert.equal(C.seats[0].left, 100);
    setView({ salon: true, brewing: true });
    G.counterTick(10);
    assert.equal(C.seats[0].left, 100);
    setView({ brewing: false });
    G.counterTick(10);
    assert.equal(C.seats[0].left, 90);
});

test('Tout servir laisse les produits verrouillés, le service à l’unité reste possible', () => {
    const C = boot();
    state.inventory.greenTea = 3;
    state.inventory.cookies = 1;
    state.locked = { greenTea: true };
    C.seats = [seat('odette', 'greenTea', { treat: 'cookies' })];
    assert.equal(G.counterServableCount(), 0);
    assert.equal(G.counterServeAll(), 0);
    state.locked = { cookies: true };
    assert.equal(G.counterServeAll(), 1);
    assert.equal(state.inventory.cookies, 1, 'la douceur verrouillée reste');
    state.locked = { greenTea: true };
    C.seats = [seat('odette', 'greenTea')];
    assert.equal(G.counterServe(0), true);
    state.locked = {};
});
