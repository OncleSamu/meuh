// 1.264 : viser un caractère au jardin, le meilleur partenaire d'une plante, les progrès de la portée et des naissances
import test from 'node:test';
import assert from 'node:assert/strict';
import { setClock } from '../../src/core/clock.js';
import { state, setStore } from '../../src/core/state.js';
import * as G from '../../src/systems/index.js';
import { PROJECTS } from '../../src/data/village.js';
import { GENETICS } from '../../src/data/genetics.js';

const clock = { t: 1.75e12 };
setClock(() => clock.t);
setStore(null);
G.loadGame();
state.level = 60;
state.money = 1e9;
for (const p of Object.values(PROJECTS)) state.projects[p.id] = { given: {}, done: true };
G.normalizeState();
G.ensureGenetics();

const crossesTo5 = aim => {
    let plant = G.wildPlant('strawberry'),
        n = 0;
    while (G.traitOf(plant, 'speed') < 5 && n < 60) {
        n++;
        const kids = Array.from({ length: 4 }, () => G.crossGenomes(plant, plant, GENETICS.mutationHive, aim).g);
        plant = [plant, ...kids].sort((a, b) => G.aimScore(b, 'speed') - G.aimScore(a, 'speed'))[0];
    }
    return n;
};

test('une plante atteint 5 en pousse rapide en une dizaine de croisements quand on la vise', () => {
    const med = aim => Array.from({ length: 60 }, () => crossesTo5(aim)).sort((a, b) => a - b)[30];
    const aimed = med('speed');
    assert.ok(aimed >= 4 && aimed <= 20, `médiane ${aimed}`);
    assert.ok(med(null) > aimed * 2);
});

test('le but suit le croisement jusqu’à la portée, avec le meilleur des parents', () => {
    let L = null;
    for (let i = 0; i < 20 && !L; i++) {
        assert.ok(G.startCross('strawberry', 'strawberry', null, 'yield'));
        clock.t += (GENETICS.crossTime + 1) * 1000;
        L = G.finishCross();
    }
    assert.equal(L.aim, 'yield');
    assert.equal(L.top.yield, 2);
    const kid = G.wildPlant('strawberry');
    kid.t.yield = [
        [3, 1],
        [3, 1],
    ];
    assert.deepEqual(G.gainsOver(kid, L.top, G.PLANT_IDS), ['yield']);
    assert.deepEqual(G.gainsOver(kid, undefined, G.PLANT_IDS), [], 'une portée d’avant la 1.264 n’a pas de repère');
    assert.ok(G.startCross('strawberry', 'strawberry', null, 'inconnu'));
    assert.equal(state.genetics.crosses.at(-1).aim, undefined);
});

test('le meilleur partenaire est plus fort sur le but, ou la plante elle-même', () => {
    const mate = G.bestPlantMate('strawberry', 'spicy');
    assert.ok(G.traitOf(G.parentGenome(mate), 'spicy') >= 4);
    assert.equal(G.bestPlantMate('strawberry', 'yield'), 'strawberry', 'aucune espèce sauvage n’a plus de rendement');
    assert.equal(G.bestPlantMate('strawberry', null), null);
});

test('les dernières naissances gardent quatre petits au plus, et oublient ceux qui sont partis', () => {
    const [a, b] = ['x1', 'x2'].map(uid => {
        const c = G.newAnimal('cow');
        Object.assign(c, { uid, adult: true, sick: false, g: G.wildAnimal('cow', false), gen: 0, p: 0 });
        state.animals.push(c);
        return c;
    });
    for (let i = 0; i < 6; i++) {
        while (G.herdFull('cow')) if (!G.buyPasture()) break;
        if (G.herdFull('cow')) state.animals = state.animals.filter(x => x === a || x === b);
        assert.ok(G.startBreed(a.uid, b.uid, null, 'rich'));
        clock.t += (GENETICS.breedTime + 1) * 1000;
        G.breedTick();
    }
    const list = G.lastBorn();
    assert.ok(list.length > 0 && list.length <= 4);
    state.animals = state.animals.filter(x => x !== list[0].a);
    assert.equal(G.lastBorn().length, list.length - 1);
});
