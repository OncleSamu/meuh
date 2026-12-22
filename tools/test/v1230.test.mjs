// 1.230 : l'onglet Élever du labo, le caractère visé à la naissance, la première portée variée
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
const cow = (rich, uid) => {
    const a = G.newAnimal('cow');
    Object.assign(a, { uid, adult: true, sick: false, g: G.wildAnimal('cow', false), gen: 0, p: 0 });
    a.g.t.rich = [
        [rich, 1],
        [rich, 1],
    ];
    state.animals.push(a);
    return a;
};

test('viser un caractère le fait progresser plus vite', () => {
    const mean = aim => {
        let n = 0;
        for (let i = 0; i < 4000; i++) {
            const A = G.wildAnimal('cow', false),
                B = G.wildAnimal('cow', false);
            A.t.rich[0] = [4, 1];
            n += G.traitOf(G.crossGenomes(A, B, 0, aim).g, 'rich');
        }
        return n / 4000;
    };
    assert.ok(mean('rich') > mean(null) + 0.1);
    const top = G.wildAnimal('cow', false);
    top.t.rich = [
        [5, 1],
        [5, 1],
    ];
    for (let i = 0; i < 200; i++) assert.equal(G.traitOf(G.crossGenomes(top, top, 0, 'rich').g, 'rich'), 5, 'jamais au-delà de 5');
});

test('le meilleur partenaire suit le caractère visé, et le but reste attaché à la naissance', () => {
    const a = cow(3, 'ca'),
        b = cow(5, 'cb');
    cow(4, 'cc');
    assert.equal(G.bestMate('ca', 'rich').uid, 'cb');
    while (G.herdFull('cow')) G.buyPasture();
    G.buyPasture();
    assert.ok(G.startBreed(a.uid, b.uid, null, 'rich'));
    assert.equal(state.genetics.breeds.at(-1).aim, 'rich');
    assert.notEqual((G.bestMate('cc', 'rich') || {}).uid, 'cb', 'une bête déjà à l’élevage n’est pas proposée');
    const n = state.animals.length;
    clock.t += (GENETICS.breedTime + 1) * 1000;
    G.breedTick();
    assert.ok(state.animals.length > n);
    assert.equal(G.startBreed(a.uid, b.uid, null, 'inconnu') && state.genetics.breeds.at(-1).aim, undefined);
});

test('la première portée entre deux espèces est variée, les graines d’une même espèce non', () => {
    const sig = g =>
        Object.keys(g.t)
            .map(k => G.traitOf(g, k))
            .join('');
    const many = (x, y) => new Set(Array.from({ length: 60 }, () => sig(G.crossGenomes(G.wildPlant(x), G.wildPlant(y), 0).g))).size;
    assert.ok(many('strawberry', 'pepper') > 5);
    assert.equal(many('strawberry', 'strawberry'), 1);
});

test('l’auréole reste plus rare qu’une robe', () => {
    const w = G.wildAnimal('cow', false);
    let robe = 0,
        halo = 0;
    for (let i = 0; i < 20000; i++) {
        const l = G.looksOf(G.crossGenomes(w, w, G.breedMutationRate()).g);
        if (l.color || l.pattern) robe++;
        if (l.halo) halo++;
    }
    assert.ok(robe > halo * 2 && halo > 0);
});
