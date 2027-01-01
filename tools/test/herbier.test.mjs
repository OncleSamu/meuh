// 1.308 : l'herbier de la carte blanche et les tisanes de voyage.
import test from 'node:test';
import assert from 'node:assert/strict';
import { state, writeSave } from '../../src/core/state.js';
import * as G from '../../src/systems/index.js';
import { BLANCHE, REGIONS } from '../../src/data/blanche.js';
import { HERBIER, HERBS, herbsIn } from '../../src/data/herbier.js';
import { SPR } from '../../src/art/index.js';
import { clock } from './helpers.mjs';

const DAY = 86400000;
// dans ORDER, les semaines n'ont que les anciennes contrées : on part de la 2973, la banquise
const BANQUISE = 2973,
    SAVANE = 2974;
const fresh = (k = BANQUISE, minutes = 720, weather = 'sun') => {
    G.loadGame();
    state.level = 60;
    delete state.blanche;
    state.animals = [];
    state.dog.owned = false;
    state.weather = weather;
    state.gameTimeMinutes = minutes;
    Object.assign(state.inventory, { bread: 30, ratatouille: 30, juice: 30, honey: 30 });
    if (!G.counterOwned()) state.machines.push(G.newMachine('counter'));
    G.newLand('herbes' + k, undefined, k);
};

test('herbier : les données se tiennent, trois plantes par contrée', () => {
    for (const r of REGIONS.map(x => x.id)) {
        assert.equal(herbsIn(r).length, 3);
    }
    for (const id in HERBS) {
        const [a, b] = HERBS[id].days;
        assert.ok(a >= 1 && b >= a);
        assert.ok(SPR.ui('bl_h_' + id).includes('<path') && SPR.ui('bl_th_' + id).includes('<path'));
    }
});
test('herbier : trois plantes par expédition, jamais sur une autre trouvaille, et les rares à leur heure', () => {
    for (const [k, minutes, weather, rare, there] of [
        [BANQUISE, 720, 'sun', 'pavot', false],
        [BANQUISE, 1380, 'sun', 'pavot', true],
        [SAVANE, 720, 'sun', 'lispluie', false],
        [SAVANE, 720, 'rain', 'lispluie', true],
    ]) {
        fresh(k, minutes, weather);
        for (let i = 0; i < 6; i++) {
            assert.ok(G.mapGo());
            const { D, land } = G.mapGame();
            assert.equal(D.herbs.length, HERBIER.perTrip);
            for (const h of D.herbs) assert.ok(!land.obj[h.at] && !'WG'.includes(land.t[h.at]) && h.at !== land.treasure && HERBS[h.id].in === land.region.id);
            assert.equal(
                D.herbs.some(h => h.id === rare),
                there,
            );
            G.mapBack();
            assert.equal(D.herbs.length, 0);
            D.day = '';
        }
    }
});
test('herbier : cueillir prend une place du sac, et la plante part sous presse au retour', () => {
    fresh();
    for (let i = 0; i < BLANCHE.bag; i++) G.bagAdd('bread');
    G.mapGo();
    const { D } = G.mapGame();
    assert.equal(G.mapPick(), null);
    D.at = D.herbs[0].at;
    assert.equal(G.mapPick(), null); // le sac est plein
    G.mapEat(0);
    const id = G.mapPick();
    assert.ok(HERBS[id]);
    assert.equal(G.bagRoom(), 0);
    assert.ok(writeSave());
    G.loadGame();
    assert.deepEqual(G.mapGame().D.trip.herbs, [id]);
    G.mapBack();
    assert.equal(G.herbPressCount(), 1);
    assert.equal(G.herbOut(0), null); // pas le jour même
});
test('herbier : le bon moment donne deux brins, la première va sur la page, une plus belle la remplace', () => {
    fresh();
    G.herbPress(['linaigrette', 'linaigrette']);
    clock.t += DAY;
    let r = G.herbOut(0);
    assert.deepEqual([r.how, r.first, r.dry, G.herbKnown('linaigrette')], ['early', true, 1, 1]);
    G.herbPress(['linaigrette', 'linaigrette']);
    clock.t += 2 * DAY;
    r = G.herbOut(0);
    assert.deepEqual([r.how, r.first, r.page, r.dry, G.herbKnown('linaigrette')], ['nice', false, true, 2, 2]);
    G.herbPress(['linaigrette']);
    clock.t += 9 * DAY;
    r = G.herbOut(0);
    assert.deepEqual([r.how, r.page, r.dry, G.herbKnown('linaigrette')], ['late', false, 1, 2]);
});
test('tisanes : un brin et du miel, deux tasses si elle est parfaite', () => {
    fresh();
    const H = G.herbier();
    assert.ok(!G.teaCan('pavot'));
    H.got.pavot = 2;
    H.dry.pavot = 2;
    assert.equal(G.teaMake('pavot'), 1);
    assert.equal(G.teaMake('pavot', 3), 2);
    assert.equal(state.inventory.honey, 30 - 2 * HERBIER.honey);
    assert.equal(G.teaMake('pavot', 3), 0);
    assert.equal(G.teaCount('pavot'), 3);
});
test('tisanes : chacune aide pour une seule expédition', () => {
    const go = (k, tea, full) => {
        fresh(k);
        const H = G.herbier();
        H.tea[tea] = 1;
        if (full) for (const id of herbsIn(HERBS[tea].in)) H.got[id] = 1;
        G.pickTea(tea);
        const size = G.bagSize();
        G.mapGo();
        assert.equal(G.teaCount(tea), 0);
        return { ...G.mapGame(), size };
    };
    assert.equal(go(BANQUISE, 'saxifrage').D.trip.steps, BLANCHE.walk + 5);
    assert.equal(go(BANQUISE, 'saxifrage', true).D.trip.steps, BLANCHE.walk + 5 + HERBIER.page);
    assert.equal(go(BANQUISE, 'linaigrette').D.trip.easy, 6);
    const p = go(BANQUISE, 'pavot').D;
    const before = p.peek.length;
    G.mapStep(G.mapEdge().find(c => G.mapCost(c)));
    assert.ok(p.peek.length > before);
    assert.equal(go(SAVANE, 'immortelle').size, BLANCHE.bag + 1);
    const l = go(SAVANE, 'lionne').D;
    l.at = l.wild.at;
    l.wild.bold = false;
    assert.ok(!G.mapTame().fled);
    const { land } = go(SAVANE, 'lispluie');
    assert.equal(G.mapCost(land.t.indexOf('W')), 2);
    G.mapBack();
    assert.equal(G.mapTea(), '');
    assert.equal(G.mapCost(land.t.indexOf('W')), 0);
});
test('herbier : il passe d’une semaine à l’autre, et une expédition interrompue ne perd pas ses plantes', () => {
    fresh();
    G.herbier().got.pavot = 2;
    G.mapGo();
    const { D } = G.mapGame();
    D.at = D.herbs[0].at;
    assert.ok(G.mapPick());
    clock.t += 7 * DAY;
    G.mapGame();
    assert.equal(G.herbKnown('pavot'), 2);
    assert.equal(G.herbPressCount(), 1);
});
test('tisanes : les trente autres font ce qu’elles disent', () => {
    const go = (tea, k = BANQUISE, bag = []) => {
        fresh(k);
        G.herbier().tea[tea] = 1;
        G.pickTea(tea);
        bag.forEach(id => G.bagAdd(id));
        G.mapGo();
        return G.mapGame();
    };
    for (const id in HERBS) {
        const { D } = go(id);
        assert.equal(D.trip.tea, id);
        assert.equal(D.trip.steps, BLANCHE.walk + (HERBS[id].fx.steps || 0));
        assert.equal(D.trip.easy, HERBS[id].fx.easy || 0);
        assert.equal(D.herbs.length, HERBIER.perTrip + (HERBS[id].fx.herb || 0));
        // un terrain plus facile, et pas les autres
        if (HERBS[id].fx.cheap) {
            const { land } = G.mapGame();
            for (const k of 'FHSM') {
                const c = land.t.indexOf(k);
                if (c >= 0) assert.equal(G.mapCost(c) === 1, HERBS[id].fx.cheap.includes(k), id + k);
            }
        }
    }
    const shown = (g, k) => g.D.peek.filter(c => g.land.obj[c] && g.land.obj[c].k === k).length;
    assert.equal(shown(go('etoile'), 'coffre'), 2);
    assert.equal(shown(go('cristal'), 'borne'), 3);
    assert.ok(go('joubarbe').D.peek.length > go('lanterne').D.peek.length);
    assert.ok(go('lueur').D.nose.length >= go('rossolis').D.nose.length);
    const plain = go('ajonc', BANQUISE, ['bread', 'ratatouille']) && [G.mapEat(0).steps, G.mapEat(0).easy];
    assert.equal(go('gentiane', BANQUISE, ['bread']) && G.mapEat(0).steps, plain[0] + 2);
    assert.equal(go('orchidee', BANQUISE, ['ratatouille']) && G.mapEat(0).easy, plain[1] + 4);
    // à bout de pas, une seule fois
    const { D } = go('jericho');
    D.trip.steps = 1;
    assert.equal(G.mapStep(G.mapEdge().find(c => G.mapCost(c) === 1)).rest, 8);
    assert.equal(D.trip.steps, 8);
    D.trip.steps = 1;
    assert.ok(!G.mapStep(G.mapEdge().find(c => G.mapCost(c) === 1)).rest);
    const { land } = go('ballon');
    assert.ok([...'FHSM'].every(k => land.t.indexOf(k) < 0 || G.mapCost(land.t.indexOf(k)) <= 2));
});
