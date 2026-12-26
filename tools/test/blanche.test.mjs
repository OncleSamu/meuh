import test from 'node:test';
import assert from 'node:assert/strict';
import { state, writeSave } from '../../src/core/state.js';
import * as G from '../../src/systems/index.js';
import { BLANCHE, LANDS } from '../../src/data/blanche.js';
import { clock } from './helpers.mjs';

const DAY = 86400000;
const fresh = () => {
    G.loadGame();
    state.level = 60;
    delete state.blanche;
    Object.assign(state.inventory, { bread: 30, ratatouille: 30, juice: 30 });
};
const bag = (...ids) => ids.forEach(id => assert.ok(G.bagAdd(id), id));

test('carte blanche : 150 terres, toutes finissables à pied et la même pour une même semaine', () => {
    for (let i = 0; i < 150; i++) {
        const l = G.makeLand('t' + i),
            got = new Set([l.start]);
        for (const c of got) for (const n of G.mapNear(c)) if (l.t[n] !== 'W') got.add(n);
        assert.equal(got.size, l.t.filter(k => k !== 'W').length);
        const n = k => Object.values(l.obj).filter(o => o.k === k).length;
        assert.deepEqual(['merveille', 'borne', 'coffre', 'berger', 'passeuse', 'vue'].map(n), [1, 3, 3, 1, 1, 1]);
        assert.ok(Object.values(l.obj).every(o => o.k !== 'cueille' || o.id));
        assert.deepEqual(l, G.makeLand('t' + i));
    }
});
test('carte blanche : le sac se prend dans la grange, le reste y retourne, une expédition par jour', () => {
    fresh();
    bag('bread', 'juice', 'ratatouille');
    assert.equal(state.inventory.bread, 30);
    assert.ok(G.mapGo());
    assert.equal(state.inventory.bread, 29);
    const r = G.mapEat(0);
    assert.equal(r.k, 'pain');
    assert.equal(G.mapGame().D.trip.steps, BLANCHE.walk + r.steps);
    assert.ok(writeSave());
    G.loadGame();
    assert.equal(G.mapGame().D.trip.bag.length, 2);
    assert.equal(G.mapBack().left, 2);
    assert.equal(state.inventory.juice, 30);
    assert.ok(!G.mapGo());
    clock.t += DAY;
    assert.ok(G.mapGo());
});
test('carte blanche : les pas, la rivière, les bornes et la merveille', () => {
    fresh();
    G.mapGo();
    const { D, land } = G.mapGame();
    D.trip.steps = 500;
    let won = 0,
        guard = 0;
    while (guard++ < 200) {
        const c = G.mapEdge().find(k => G.mapCost(k));
        if (c === undefined) break;
        const before = D.trip.steps,
            r = G.mapStep(c);
        assert.equal(before - D.trip.steps, LANDS[land.t[c]].cost);
        if (r.obj && r.obj.k === 'borne') assert.equal(r.dist, G.mapDist(c, land.goal));
        if (!D.won) assert.ok(!G.mapGuess().length || G.mapGuess().includes(land.goal));
        if (r.obj && r.obj.k === 'merveille') won++;
    }
    assert.equal(won, 1);
    assert.ok(D.full);
    assert.ok(G.nameLand('  Le   val  '));
    assert.equal(D.name, 'Le val');
    clock.t += 7 * DAY;
    assert.equal(G.mapGame().D.atlas[0].name, 'Le val');
    assert.equal(G.mapGame().D.seen.length, 1);
});
test('carte blanche : la passeuse prête sa barque contre un pain, pas contre autre chose', () => {
    fresh();
    bag('juice', 'bread');
    G.mapGo();
    const { D, land } = G.mapGame();
    D.at = +Object.keys(land.obj).find(c => land.obj[c].k === 'passeuse');
    D.seen.push(D.at);
    const w = G.mapNear(D.at).find(c => land.t[c] === 'W');
    assert.equal(G.mapStep(w).why, 'water');
    assert.equal(G.mapGive(0), null);
    assert.equal(G.mapGive(1).who, 'passeuse');
    assert.equal(G.mapStep(w).cost, 1);
});
// combien de jours pour un joueur qui suit les bornes ?
test('carte blanche : la merveille demande plusieurs jours, la semaine suffit', () => {
    const days = [],
        full = [];
    for (let i = 0; i < 40; i++) {
        fresh();
        G.newLand('r' + i);
        let d = 0,
            w = 0;
        while (!G.mapGame().D.full && d < 14) {
            d++;
            clock.t += 60000;
            const { D, land } = G.mapGame();
            D.day = '';
            bag('bread', 'bread', 'ratatouille', 'juice');
            G.mapGo();
            for (;;) {
                const give = D.trip.bag.findIndex((_, k) => G.mapGive(k));
                if (give >= 0) continue;
                const goal = G.mapGuess();
                const c = G.mapEdge()
                    .filter(k => G.mapCost(k) && G.mapCost(k) <= D.trip.steps)
                    .map(k => [k, G.mapCost(k) - (land.obj[k] ? 2 : 0) + (goal.length ? Math.min(...goal.map(g => G.mapDist(g, k))) * 1.2 : -G.mapDist(k, land.start) * 0.3)])
                    .sort((a, b) => a[1] - b[1])[0];
                if (c) G.mapStep(c[0]);
                else if (!G.mapEat(0)) break;
                if (D.won && !w) w = d;
            }
            G.mapBack();
        }
        days.push(w);
        full.push(d);
    }
    const avg = l => l.reduce((a, b) => a + b, 0) / l.length;
    console.log('merveille', avg(days), Math.max(...days), 'carte', avg(full), Math.max(...full));
    assert.ok(avg(days) >= 1.7 && avg(days) <= 4);
    assert.ok(Math.max(...full) <= 7);
});
