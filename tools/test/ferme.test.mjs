// Les fermes de métier : la ferme entière reste intacte, et rien d'impossible n'est demandé.
import test from 'node:test';
import assert from 'node:assert/strict';
import { state, setState, newState, fromSave, serializeState, setStore } from '../../src/core/state.js';
import * as G from '../../src/systems/index.js';
import { HORS, FERMES, FERME_IDS } from '../../src/data/fermes.js';
import { RECIPES, MACHINES } from '../../src/data/machines.js';
import { ITEMS } from '../../src/data/items.js';
import { ANIMALS } from '../../src/data/animals.js';
import { PROJECTS, CHAPTERS, CHAPTER_ORDER } from '../../src/data/village.js';
import { METIERS } from '../../src/data/metiers.js';
import { STEPS } from '../../src/data/niveaux.js';
import { cheminLa } from '../../src/core/ferme.js';
import * as SEUILS from '../../src/data/seuils.js';
import { memStore } from './helpers.mjs';

const nette = () => {
    setState(newState());
    G.poserFerme();
};
const tables = () => structuredClone(JSON.parse(JSON.stringify({ RECIPES, MACHINES, ITEMS, ANIMALS, PROJECTS, CHAPTERS, CHAPTER_ORDER, METIERS, STEPS, SEUILS: { ...SEUILS } })));

test('la ferme entière ne change rien, et se retrouve à l’identique après une ferme de métier', () => {
    nette();
    const avant = tables();
    assert.ok(G.choisirFerme(null));
    assert.equal(state.ferme, null);
    assert.deepEqual(tables(), avant);
    for (const id of FERME_IDS) {
        nette();
        assert.ok(G.choisirFerme(id));
        assert.notDeepEqual(tables(), avant);
        nette();
        assert.deepEqual(tables(), avant, `${id} : il reste une trace dans la ferme entière`);
    }
});

test('le choix se fait une seule fois, et survit à la sauvegarde', () => {
    nette();
    G.choisirFerme('vigneron');
    assert.equal(G.choisirFerme(null), false);
    const s = fromSave(JSON.parse(serializeState(state)));
    assert.equal(s.ferme, 'vigneron');
    nette();
    assert.equal(state.ferme, null);
});

test('une partie d’avant garde la ferme entière', () => {
    const old = JSON.parse(serializeState(newState()));
    delete old.ferme;
    delete old.fermeChoisie;
    old.level = 40;
    setState(fromSave(old));
    G.poserFerme();
    assert.equal(state.ferme, null);
    assert.equal(G.peutChoisirFerme(), false);
});

test('la ferme du vigneron ouvre son vignoble, sa cave et sa brasserie, pas le domaine', () => {
    nette();
    G.choisirFerme('vigneron');
    for (const p of ['village/domaine', 'village/domaine#chai', 'village/domaine#vignoble', 'machines/cave', 'machines/creations']) assert.ok(cheminLa(p), p);
    for (const p of ['village/domaine#build', 'sheet:domaine', 'village/family', 'farm/island', 'machines/lab']) assert.ok(!cheminLa(p), p);
    nette();
});

for (const id of FERME_IDS)
    test(`${FERMES[id].name} : rien d’impossible, du niveau 1 au niveau 100`, () => {
        setStore(memStore());
        nette();
        G.loadGame();
        G.choisirFerme(id);
        // chaque recette ouverte a sa machine et ses ingrédients, au plus tard à son niveau
        for (const r of Object.values(RECIPES)) {
            if (r.lvl >= HORS) continue;
            assert.ok(MACHINES[r.machine].reqLvl < HORS, `${r.id} : pas de machine`);
            for (const k of Object.keys(r.ing)) assert.ok(!G.produitHors(k), `${r.id} demande ${k}`);
        }
        for (const n of CHAPTER_ORDER) for (const p of G.chapterProjects(n)) for (const k of Object.keys(p.need)) assert.ok(!G.produitHors(k), `${p.id} demande ${k}`);
        for (let l = 1; l <= 100; l++) {
            state.level = l;
            assert.ok(l === 1 || G.unlocksAt(l).length, `niveau ${l} : aucune nouveauté`);
            for (const g of G.levelGoals()) {
                if (g.id && ITEMS[g.id]) assert.ok(!G.produitHors(g.id), `niveau ${l} : objectif ${g.kind} ${g.id}`);
                if (g.kind === 'machine') assert.ok(MACHINES[g.id].reqLvl <= l, `niveau ${l} : machine ${g.id}`);
                if (g.kind === 'animal') assert.ok(ANIMALS[g.id].reqLvl <= l, `niveau ${l} : animal ${g.id}`);
                if (g.kind === 'see') assert.ok(STEPS[g.id].lvl <= l, `niveau ${l} : visite ${g.id}`);
            }
            state.quests = [];
            G.ensureQuests();
            for (const q of state.quests) for (const x of (q && q.items) || []) assert.ok(!G.produitHors(x.id), `niveau ${l} : commande de ${x.id}`);
        }
        state.level = 100;
        assert.equal(G.canPrestige(), false);
        nette();
    });
