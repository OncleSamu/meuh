// 1.267 : les 100 niveaux refaits. Rien ne se referme dans une partie en cours, trois objectifs et un cadeau à chaque niveau.
import test from 'node:test';
import assert from 'node:assert/strict';
import { memStore } from './helpers.mjs';
import { state, setStore, lvOk, writeSave } from '../../src/core/state.js';
import { setView } from '../../src/core/view.js';
import * as G from '../../src/systems/index.js';
import { ITEMS } from '../../src/data/items.js';
import { ANIMALS } from '../../src/data/animals.js';
import { MACHINES, RECIPES } from '../../src/data/machines.js';
import { DECOS } from '../../src/data/farm.js';
import { MAX_LEVEL } from '../../src/data/progress.js';
import { LEVELS } from '../../src/data/levels.js';
import { LATER_1267 } from '../../src/data/legacy-levels.js';
import { STEPS, LEVEL_DECOS, LEVEL_GIFTS, levelCoins } from '../../src/data/niveaux.js';

const fresh = lvl => {
    setStore(memStore());
    G.loadGame();
    setView({ started: true, tab: 'farm' });
    state.tutorial.done = true;
    state.level = lvl;
    state.lvGoals = null;
};
// une partie d'avant la 1.267, rechargée au niveau voulu
const older = lvl => {
    fresh(lvl);
    state.lv1267 = false;
    state.lvKeep = {};
    writeSave();
    G.loadGame();
};

test('la grille : chaque recette a son niveau dans levels.js', () => {
    for (const r of Object.values(RECIPES)) assert.equal(LEVELS.recipes[r.id], r.lvl, r.id);
});

test('une partie en cours garde tout ce qu’elle avait ouvert', () => {
    const tables = { items: [ITEMS, 'reqLvl'], animals: [ANIMALS, 'reqLvl'], recipes: [RECIPES, 'lvl'] };
    for (const lvl of [20, 41, 63, 95]) {
        older(lvl);
        assert.equal(state.lv1267, true);
        for (const [k, [table, field]] of Object.entries(tables))
            for (const [id, was] of Object.entries(LATER_1267[k])) {
                assert.ok(table[id][field] > was, `${id} arrive plus tard`);
                assert.equal(lvOk(table[id], table[id][field]), was <= lvl || table[id][field] <= lvl, `${id} au niveau ${lvl}`);
            }
    }
    older(25);
    assert.ok(G.domWineOpen(), 'le Grand Domaine Viticole, ouvert au 25 avant');
    fresh(25);
    assert.equal(G.domWineOpen(), false);
});

test('trois objectifs par niveau, une grande étape se découvre en l’ouvrant', () => {
    fresh(11);
    for (let l = 11; l < MAX_LEVEL; l++) {
        state.level = l;
        const list = G.makeGoals(l);
        assert.equal(list.length, 3, `niveau ${l}`);
        for (const g of list) assert.ok(!/undefined|NaN|\[object/.test(G.lvGoalText(g)), G.lvGoalText(g));
        for (const g of list) assert.ok(G.lvGoalIcon(g)[1], `niveau ${l} : icône`);
        for (const [id, st] of Object.entries(STEPS)) if (st.lvl === l) assert.ok(list.some(g => g.kind === 'see' && g.id === id), `niveau ${l} : ${id}`);
        for (const m of Object.values(MACHINES)) if (m.reqLvl === l && !G.hasMachine(m.id)) state.machines.push(G.newMachine(m.id));
    }
    state.level = 34;
    state.lvGoals = null;
    const see = G.levelGoals().find(g => g.kind === 'see');
    assert.equal(see.id, 'fromagerie');
    G.seeStep('machines/creations', { creations: 'brew' });
    assert.equal(G.goalDone(see), false, 'un autre atelier ne compte pas');
    G.seeStep('machines/creations', { creations: 'fromagerie' });
    assert.ok(G.goalDone(see));
    state.level = 25;
    state.lvGoals = null;
    G.levelGoals();
    G.seeStep('farm/field', {}, 'domaine');
    assert.ok(G.goalDone(G.levelGoals().find(g => g.id === 'domaine')));
});

test('la serre du niveau 15 est à construire', () => {
    fresh(15);
    const g = G.levelGoals().find(x => x.id === 'greenhouse');
    assert.match(G.lvGoalText(g), /^Construire la serre/);
    G.seeStep('farm/field');
    assert.equal(G.goalDone(g), false);
    state.greenhouse.built = true;
    assert.ok(G.goalDone(g));
});

test('un cadeau à chaque niveau, plus beau tous les dix', () => {
    fresh(2);
    for (let l = 2; l <= MAX_LEVEL; l++) {
        const list = G.levelGift(l);
        assert.ok(list.length >= 2, `niveau ${l}`);
        for (const x of list) assert.ok(!/undefined|NaN/.test(x.name), x.name);
        assert.ok(!list.some(x => /ruban/i.test(x.name)));
        if (l % 10 === 0) {
            assert.ok(DECOS[LEVEL_DECOS[l]], `niveau ${l} : décoration`);
            assert.equal(list.length, 3);
            assert.ok(levelCoins(l) > levelCoins(l - 1) * 2);
        }
    }
    for (const g of LEVEL_GIFTS.filter(Boolean)) if (g.id || g.seed) assert.ok(ITEMS[g.id || g.seed], g.id || g.seed);
    state.level = 10;
    state.lvGoals = { lvl: 10, list: [] };
    const money = state.money,
        nails = state.inventory.fertilizer || 0;
    state.xp = G.getXpReq(10);
    G.checkLevel();
    assert.equal(state.level, 11);
    assert.equal(state.money, money + levelCoins(11));
    assert.equal(state.inventory.fertilizer, nails + 3);
});

test('un objectif ne demande ni champignon ni prise de mer qu’on n’a jamais eus', () => {
    fresh(54);
    for (const m of Object.values(MACHINES)) if (m.reqLvl <= 54) state.machines.push(G.newMachine(m.id));
    assert.ok(!G.makeGoals(54).some(g => g.id === 'pheasantPate'), 'le cèpe demande la champignonnière');
    state.level = 14;
    assert.ok(!G.makeGoals(14).some(g => g.kind === 'make' && Object.keys((RECIPES[g.id] || { ing: {} }).ing).some(k => ITEMS[k].type === 'fish')));
});
