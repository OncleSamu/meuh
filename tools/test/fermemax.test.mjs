// Les fermes de métier au niveau 100 : elles s'ouvrent, tournent, et ne touchent pas à la partie en cours.
import test from 'node:test';
import assert from 'node:assert/strict';
import { state, SAVE_KEY, setStore, writeSave } from '../../src/core/state.js';
import * as G from '../../src/systems/index.js';
import { FERME_IDS } from '../../src/data/fermes.js';
import { ITEMS } from '../../src/data/items.js';
import { buildFermeMax } from '../../src/systems/fermemax.js';
import { memStore } from './helpers.mjs';

const depart = () => {
    const s = memStore();
    setStore(s);
    G.cloudStop(false);
    G.loadGame();
    state.level = 40;
    state.money = 123456;
    writeSave();
    return s;
};
const faux = (o, p = '') =>
    Object.entries(o || {}).flatMap(([k, v]) =>
        typeof v === 'number' ? (Number.isFinite(v) ? [] : [p + k]) : v && typeof v === 'object' ? faux(v, `${p}${k}.`) : [],
    );

for (const id of FERME_IDS)
    test(`${id} : la ferme au niveau 100 s'ouvre et tourne`, () => {
        const s = depart(),
            avant = state,
            niveaux = JSON.stringify(Object.values(ITEMS).map(i => i.reqLvl));
        const json = buildFermeMax(id);
        assert.equal(state, avant, 'la partie en cours est rendue');
        assert.equal(state.money, 123456);
        assert.equal(JSON.stringify(Object.values(ITEMS).map(i => i.reqLvl)), niveaux, 'les niveaux de la partie en cours aussi');
        s.setItem(SAVE_KEY, json);
        G.loadGame();
        assert.equal(state.ferme, id);
        assert.equal(state.level, 100);
        for (let k = 0; k < 60; k++) G.gameTick();
        assert.deepEqual(faux(state), []);
        for (const [k, n] of Object.entries(state.inventory)) {
            assert.ok(n >= 0, k);
            if (n > 0) assert.equal(G.produitHors(k), false, `${k} n'est pas de cette ferme`);
        }
        assert.ok(G.barnSpace() > 1000, 'il reste de la place en grange');
        assert.equal(G.skillPoints(), 0);
    });

test('ouvrir un essai met la vraie ferme de côté, et un autre essai le remplace', () => {
    const s = depart();
    assert.equal(G.essayerFerme(buildFermeMax('vigneron')), '');
    G.cloudStop(false);
    G.loadGame();
    assert.equal(state.ferme, 'vigneron');
    assert.equal(G.autresFermes().length, 1);
    assert.equal(G.essayerFerme(buildFermeMax('artisan')), '');
    G.loadGame();
    assert.equal(state.ferme, 'artisan');
    const [vraie, ...reste] = G.autresFermes();
    assert.equal(reste.length, 0);
    assert.equal(G.changerFerme(vraie.id), '');
    G.cloudStop(false);
    G.loadGame();
    assert.equal(state.level, 40);
    assert.equal(state.money, 123456);
    assert.ok(s.getItem(SAVE_KEY));
});
