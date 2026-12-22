// 1.237 : les Géants : semis, signes et soins, fusion, coupe, grange, cuisine, lignée, tablée et pesée.
import test from 'node:test';
import assert from 'node:assert/strict';
import './helpers.mjs';
import { state } from '../../src/core/state.js';
import { setView } from '../../src/core/view.js';
import { setClock } from '../../src/core/clock.js';
import * as G from '../../src/systems/index.js';
import { GIANT, GIANT_CARES, GIANT_SIGNS, GIANT_SIZES, GIANT_SHAPES, GIANT_SPECIES, GIANT_TEMPERS, giantGroup } from '../../src/data/giants.js';
import { ITEMS } from '../../src/data/items.js';
import { ISLAND } from '../../src/data/island.js';
import { ASIE } from '../../src/data/asie.js';
import { SPR } from '../../src/art/index.js';
import { giantSvg } from '../../src/art/geants.js';

const H = 3600e3;
let T = Date.UTC(2027, 0, 4, 9);
setClock(() => T);
const start = (level = 80) => {
    G.loadGame();
    setView({ started: false, tab: 'farm' });
    Object.assign(state, { level, money: 1e6, giants: null, mastery: {} });
    state.barn.lvl = 25;
    delete state.stats.giants;
    for (const id of ['fertilizer', 'linen', 'wheat', 'wood']) state.inventory[id] = 500;
    state.grid.forEach(p => Object.assign(p, { isUnlocked: p.id < 36, terrain: 'plowed', itemId: null, deco: null, pest: false, giant: undefined }));
};
// l'île et les Terres d'Asie ouvertes, toutes leurs parcelles libres
const lands = () => {
    state.level = 100;
    for (const id of [ISLAND.project, ASIE.project]) state.projects[id] = { given: {}, done: true };
    G.ensureIsland();
    G.ensureAsie();
    for (const z of [state.island, state.asie]) z.plots.forEach(p => Object.assign(p, { open: true, id: null, ready: false, mud: false, giant: undefined }));
    G.ensureAsie();
    state.asie.canals = {};
    state.asie.orchard.forEach(s => (s.tree = null));
    state.asie.water = 100;
};
// la case de départ : au milieu de sa contrée
const cellOf = sp => (GIANT_SPECIES[sp].zone ? 5 : 14);
// sème et garde une fleur sans défaut de vitesse
const sow = (i = 14, temper = 'sobre') => {
    assert.ok(G.sowGiant('pumpkin', i));
    T += GIANT.flowerMs;
    G.giantGrow().flowers = [temper, 'dur', 'calme'];
    assert.ok(G.pickGiantFlower(temper));
    return G.giantGrow();
};
// deux soins par jour pendant n jours ; `how` donne la justesse de chaque soin
const raise = (days, how = () => 'good', merge = true) => {
    for (let k = 0; k < days * 2; k++) {
        const g = G.giantGrow(),
            S = GIANT_SIGNS[g.sign];
        const h = how(k);
        G.careGiant(h === 'good' ? S.good : h === 'bad' ? S.bad : Object.keys(GIANT_CARES).find(c => c !== S.good && c !== S.bad));
        T += 12 * H;
        G.giantTick();
        if (merge && !G.giantBlock()) G.mergeGiant(0);
    }
};

test('les données : chaque signe a un bon et un mauvais geste, chaque taille a sa forme', () => {
    for (const s of Object.values(GIANT_SIGNS)) assert.ok(GIANT_CARES[s.good] && GIANT_CARES[s.bad] && s.good !== s.bad);
    for (const s of GIANT_SIZES) assert.ok(GIANT_SHAPES[s.n].every(([w, h]) => w * h === s.n));
    for (const c of Object.values(GIANT_CARES)) {
        for (const id in c.cost || {}) assert.ok(ITEMS[id], id);
        assert.ok(c.icon[0] === 'item' ? ITEMS[c.icon[1]] : SPR.has.ui[c.icon[1]], c.icon[1]);
    }
    assert.equal(Object.keys(GIANT_TEMPERS).length, 5);
});

test('semer : une seule case, une seule fois, puis trois fleurs le lendemain', () => {
    start();
    assert.equal(G.sowGiant('pumpkin', 40), false); // case non achetée
    assert.ok(G.sowGiant('pumpkin', 14));
    assert.equal(G.sowGiant('pumpkin', 20), false);
    assert.equal(G.giantStage(), 'seed');
    assert.equal(G.pickGiantFlower(G.giantGrow().flowers[0]), false);
    T += GIANT.flowerMs;
    assert.equal(G.giantStage(), 'flowers');
    assert.equal(new Set(G.giantGrow().flowers).size, 3);
    assert.ok(G.pickGiantFlower(G.giantGrow().flowers[1]));
    assert.ok(G.giantSign());
});

test('ses cases sont protégées des semis, de Théo, des plans et de la pelle', () => {
    start();
    sow(14);
    const p = state.grid[14];
    for (const tool of ['wheat', 'shovel', 'hand', 'fert']) assert.equal(G.plotAction(p, tool, 14), 'giant');
    state.farmhand.lvl = 3;
    assert.ok(!G.handZone().includes(14));
    state.selectedTool = 'wheat';
    G.plantAll();
    assert.equal(p.itemId, null);
    assert.ok(state.grid[15].itemId);
    G.harvestAll();
    assert.ok(p.giant);
});

test('les soins : bon geste, geste inutile, mauvais geste, et huit heures entre deux', () => {
    start();
    const g = sow();
    g.sign = 'soif';
    assert.equal(G.careGiant('eau').res, 'good');
    assert.equal(G.careGiant('eau'), null);
    assert.equal(G.giantSign(), null);
    T += GIANT.careMs;
    g.sign = 'faim';
    assert.equal(G.careGiant('eau').res, 'bad');
    T += GIANT.careMs;
    g.sign = 'tiges';
    assert.equal(G.careGiant('eau').res, 'none');
    assert.equal(G.giantCare(g), 0.5);
    assert.deepEqual(Object.keys(state.stats.giants.signs), ['soif']);
});

test('nourrir un Géant qui grossit trop vite le fend', () => {
    start();
    const g = sow();
    g.kg = 20;
    g.last = T;
    g.sign = 'vite';
    const r = G.careGiant('compost');
    assert.ok(r.cracked && g.scar);
    assert.ok(Math.abs(g.kg - 17) < 0.01);
});

test('sans soin il s’endort après un jour et ne grossit plus', () => {
    start();
    const g = sow();
    G.careGiant(GIANT_SIGNS[g.sign].good);
    T += 24 * H;
    G.giantTick();
    const kg = g.kg;
    T += 72 * H;
    G.giantTick();
    assert.ok(G.giantAsleep());
    assert.equal(g.kg, kg);
});

test('fusionner : jamais tout seul, sur des cases libres, dans les limites du niveau', () => {
    start(19);
    let g = sow(0);
    raise(6, () => 'good', false);
    assert.equal(g.w * g.h, 1);
    assert.ok(g.kg <= 40);
    assert.equal(G.giantBlock(), null);
    assert.equal(G.giantSpots().length, 1); // dans le coin, une seule direction
    state.grid[7].itemId = 'wheat';
    assert.equal(G.giantBlock(), 'room');
    state.grid[7].itemId = null;
    assert.ok(G.mergeGiant(0));
    assert.deepEqual(G.giantCells(), [0, 1, 6, 7]);
    raise(8);
    assert.equal(G.giantBlock(), 'lvl');
    start(80);
    g = sow(14);
    raise(4, () => 'good', false);
    assert.equal(G.giantSpots().length, 4);
});

test('le poids au jour 21 suit le document : parfait, bien soigné, mal soigné', () => {
    const goal = { 1: [40, 35, 30], 4: [230, 195, 160], 6: [390, 330, 265], 9: [640, 540, null], 12: [905, 750, null] };
    const lvls = { 1: 19, 4: 19, 6: 35, 9: 50, 12: 70 };
    for (const n of [1, 4, 6, 9, 12])
        [() => 'good', k => (k % 4 === 3 ? 'bad' : 'good'), k => (k % 2 ? 'bad' : 'good')].forEach((how, q) => {
            start(lvls[n]);
            const g = sow(14, 'sobre');
            // on suit le poids seul : une fente fausserait la comparaison
            const real = Math.random;
            Math.random = () => 0.05;
            raise(20, how, n > 1);
            Math.random = real;
            const want = goal[n][q];
            if (want === null) return assert.ok(g.w * g.h <= 6, `${n} cases, soins à moitié`);
            assert.equal(g.w * g.h, n, `${n} cases, soins ${q}`);
            assert.ok(Math.abs(g.kg - want) / want < 0.13, `${n} cases, soins ${q} : ${Math.round(g.kg)} kg au lieu de ${want}`);
        });
});

test('couper : une place en grange, des graines de lignée, les cases rendues', () => {
    start();
    sow();
    raise(14);
    const before = G.barnUsed();
    const x = G.cutGiant();
    assert.equal(G.barnUsed(), before + 1);
    assert.equal(x.rank, 2);
    assert.equal(x.seeds, 3);
    assert.ok(state.grid.every(p => !p.giant));
    assert.equal(G.giantGrow(), null);
    const s = G.giantSeeds('pumpkin')[0];
    assert.equal(s.gen, 1);
    assert.equal(s.temper, 'sobre');
    G.renameGiantLine(x.line, 'La Rousse');
    assert.equal(G.giantName(x), 'La Rousse');
    assert.ok(G.sowGiant('pumpkin', 8, s.id));
    assert.ok(G.giantGrow().flowers.includes('sobre'));
    assert.equal(G.giantSeeds('pumpkin').length, 2);
});

test('le platine et le diamant demandent la maîtrise du légume', () => {
    start();
    const g = sow();
    Object.assign(g, { good: 20, total: 20 });
    assert.equal(G.giantRank(g), 2);
    state.mastery.pumpkin = 1e7;
    assert.equal(G.giantRank(g), 4);
    g.scar = true;
    assert.equal(G.giantRank(g), 2);
});

test('en cuisine : un kilo donne une part au rang du Géant, et rien ne part sans le demander', () => {
    start();
    sow();
    raise(8);
    const x = G.cutGiant();
    const was = state.inventory.pumpkin || 0,
        gold = G.qual('pumpkin').g || 0;
    G.sellAll && G.sellAll();
    assert.ok(G.giantById(x.id));
    state.inventory.pumpkin = was;
    assert.equal(G.sliceGiant(x.id, 10), 10);
    assert.equal(state.inventory.pumpkin, was + 10);
    assert.equal(G.qual('pumpkin').g, gold + 10);
    assert.equal(G.sellGiant(x.id), false); // entamé, il ne se vend plus entier
    assert.equal(G.giantById(x.id).left, x.kg - 10);
});

test('la grande tablée sert le village, une fois par semaine', () => {
    start();
    sow();
    raise(12);
    const x = G.cutGiant();
    const pts = state.villagers.odette.pts;
    assert.ok(G.feastGiant(x.id) > 0);
    assert.ok(state.villagers.odette.pts > pts);
    assert.equal(G.feastGiant(x.id), false);
});

test('la pesée : le week-end, une fois, et le Géant rentre entier', () => {
    start();
    sow();
    raise(14);
    const x = G.cutGiant();
    while (![0, 6].includes(new Date(T).getDay())) T += 24 * H;
    assert.ok(G.giantFairOpen());
    assert.deepEqual(G.giantRivals('lourd'), G.giantRivals('lourd'));
    const r = G.enterGiantFair(x.id, 'lourd');
    assert.equal(r.list.length, 5);
    assert.ok(r.place >= 1 && r.place <= 5);
    assert.equal(G.enterGiantFair(x.id, 'beau'), null);
    assert.ok(G.giantWhole(G.giantById(x.id)));
    T += 48 * H;
    if ([0, 6].includes(new Date(T).getDay())) T += 24 * H;
    assert.equal(G.giantFairOpen(), false);
});

test('devant la maison : du charme jusqu’à la fin de la saison', () => {
    start();
    sow();
    raise(8);
    const x = G.cutGiant(),
        c = G.charmScore();
    G.showGiant(x.id);
    assert.ok(G.charmScore() > c);
    state.day += 1000;
    for (let k = 0; k < 40 && G.giantShown(); k++) state.day += 5;
    assert.equal(G.giantCharm(), 0);
});

test('une sauvegarde rechargée garde le Géant et ses cases', () => {
    start();
    sow();
    raise(5);
    const cells = G.giantCells();
    state.grid[cells[0]].giant = undefined;
    state.grid[30].giant = true;
    G.syncGiantCells();
    assert.ok(state.grid[cells[0]].giant && !state.grid[30].giant);
});

// ---------------- 1.238 : les autres ronds ----------------
test('ronds : chacun s’ouvre à son niveau, se sème, se coupe et se dessine à tous les âges', () => {
    start(20);
    assert.deepEqual(
        G.giantSpecies().map(s => s.id),
        ['pumpkin', 'potimarron', 'lettuce', 'radish', 'carrot', 'beet', 'onion', 'potato', 'turnip', 'parsnip', 'cucumber', 'leek', 'eggplant', 'zucchini', 'sunflower', 'corn', 'rhubarb', 'tomato', 'pepper', 'strawberry'],
    );
    for (const sp of Object.keys(GIANT_SPECIES)) {
        start(80);
        if (GIANT_SPECIES[sp].zone) lands();
        assert.ok(G.sowGiant(sp, cellOf(sp)), sp);
        T += GIANT.flowerMs;
        assert.ok(G.pickGiantFlower(G.giantGrow().flowers[0]));
        raise(6);
        const x = G.cutGiant();
        assert.equal(x.sp, sp);
        const was = state.inventory[sp] || 0;
        assert.equal(G.sliceGiant(x.id, 5), 5);
        assert.equal(state.inventory[sp], was + 5);
        assert.equal(G.giantSeeds(sp).length > 0, true);
        for (const [w, h] of Object.values(GIANT_SHAPES).flat())
            for (const age of [0, 1, 2])
                for (const sign of ['', ...Object.keys(GIANT_SIGNS)])
                    for (const o of [{}, { cut: true, rank: age + 1, eaten: 0.5, scar: true }])
                        assert.ok(!/NaN|undefined|Infinity/.test(giantSvg({ sp, w, h, age, sign, fill: 0.4, ...o })), `${sp} ${w}x${h} ${sign}`);
    }
});
test('pesée : les voisins ne viennent qu’avec des légumes déjà ouverts', () => {
    start(20);
    assert.ok(G.giantRivals('lourd').every(r => ITEMS[r.x.sp].reqLvl <= 20));
    start(80);
    assert.ok(new Set(G.giantRivals('lourd').map(r => r.x.sp)).size >= 4);
});

test('choux, feuilles et racines : la place de leur groupe, jamais fendus, leur signe favori', () => {
    for (const sp of Object.keys(GIANT_SPECIES).filter(k => GIANT_SPECIES[k].group !== 'ronds')) {
        const R = giantGroup(sp),
            often = { choux: 'limaces', racines: 'humide', longs: 'courbe', hauts: 'vent', fruites: 'oiseaux' }[GIANT_SPECIES[sp].group];
        start(80);
        if (GIANT_SPECIES[sp].zone) lands();
        assert.ok(G.sowGiant(sp, cellOf(sp)));
        T += GIANT.flowerMs;
        assert.ok(!G.giantGrow().flowers.includes('dur'));
        assert.ok(G.pickGiantFlower(G.giantGrow().flowers[0]));
        const seen = {};
        for (let k = 0; k < 120; k++) {
            const g = G.giantGrow();
            seen[g.sign] = (seen[g.sign] || 0) + 1;
            G.careGiant(GIANT_SIGNS[g.sign].good);
            T += 12 * H;
            G.growGiant(g);
            if (G.giantBlock(g) === null) G.mergeGiant(0);
        }
        const g = G.giantGrow();
        assert.equal(g.w * g.h, R.max);
        assert.equal(G.giantNext(g), null);
        assert.equal(seen.vite, undefined);
        assert.ok(!often || seen[often] > 8, `${sp} ${seen[often]}`);
        assert.ok(g.kg > R.goal * 0.83 && g.kg < R.goal * 1.15, `${sp} ${g.kg}`);
    }
});

test('longs : en ligne seulement, mesurés en mètres, et courbés si on les laisse', () => {
    start(80);
    assert.ok(G.sowGiant('zucchini', 0));
    T += GIANT.flowerMs;
    G.pickGiantFlower(G.giantGrow().flowers[0]);
    const g = G.giantGrow();
    g.kg = 1e4;
    for (const s of G.giantSpots(g)) assert.ok((s.w === 2 && s.h === 1) || (s.w === 1 && s.h === 2));
    assert.ok(G.mergeGiant(0));
    g.kg = 1e4;
    assert.ok(G.giantSpots(g).every(s => s.h === 1 && s.w === 4));
    g.sign = 'courbe';
    T += GIANT.careMs;
    assert.equal(G.careGiant('repos').res, 'bad');
    assert.ok(g.scar);
    assert.equal(G.giantWidth('zucchini', giantGroup('zucchini').goal), 5);
    // les autres groupes ne se courbent jamais
    assert.ok(!giantGroup('pumpkin').straight);
});

test('hauts : en hauteur d’abord, le tuteur contre le vent, et une tablée de 50 parts', () => {
    start(80);
    assert.ok(G.sowGiant('sunflower', 14));
    T += GIANT.flowerMs;
    G.pickGiantFlower(G.giantGrow().flowers[0]);
    const g = G.giantGrow();
    g.kg = 1e4;
    assert.ok(G.giantSpots(g).length && G.giantSpots(g).every(s => s.w === 1 && s.h === 2));
    assert.ok(G.mergeGiant(0));
    g.kg = 1e4;
    assert.ok(G.giantSpots(g).every(s => s.w === 2 && s.h === 2));
    const wood = state.inventory.wood;
    g.sign = 'vent';
    assert.equal(G.careGiant('tuteur').res, 'good');
    assert.equal(state.inventory.wood, wood - 2);
    assert.equal(g.tool, 'tuteur');
    T += GIANT.careMs;
    g.sign = 'vent';
    assert.equal(G.careGiant('repos').res, 'bad');
    assert.ok(g.scar);
    assert.equal(G.giantWidth('sunflower', giantGroup('sunflower').goal), 9);
    T += 48 * H;
    g.kg = 60;
    const x = G.giantById(G.cutGiant().id);
    x.left = 55;
    assert.ok(G.feastGiant(x.id) > 0);
    assert.equal(G.giantById(x.id).left, 5);
    // le tuteur ne se propose pas aux autres
    sow(14);
    assert.equal(G.careGiant('tuteur'), null);
});

test('fruités : ils vieillissent plus tôt, et l’épouvantail chasse les oiseaux', () => {
    start(80);
    assert.ok(G.sowGiant('tomato', 14));
    T += GIANT.flowerMs;
    G.giantGrow().flowers = ['sobre', 'gourmand', 'capricieux'];
    G.pickGiantFlower('sobre');
    const g = G.giantGrow();
    assert.equal(G.careGiant('tuteur'), null);
    const { wheat, wood } = state.inventory;
    g.sign = 'oiseaux';
    assert.equal(G.careGiant('epouvantail').res, 'good');
    assert.deepEqual([state.inventory.wheat, state.inventory.wood], [wheat - 3, wood - 1]);
    assert.equal(g.tool, 'epouvantail');
    T += GIANT.careMs;
    g.sign = 'oiseaux';
    assert.equal(G.careGiant('repos').res, 'bad');
    assert.ok(g.scar);
    assert.equal(G.giantAge(g, g.born + 10 * 24 * H), 'prime');
    assert.equal(G.giantAge(g, g.born + 15 * 24 * H), 'old');
    assert.equal(G.giantAge({ ...g, sp: 'pumpkin' }, g.born + 15 * 24 * H), 'prime');
});

test('voyageurs : dans leur contrée seulement, et leurs cases sont protégées', () => {
    start(100);
    assert.equal(G.giantSpecies('ile').length, 0);
    assert.equal(G.sowGiant('pineapple', 5), false);
    lands();
    assert.deepEqual(G.giantSpecies('ile').map(s => s.id), ['pineapple', 'sweetPotato', 'cassava', 'taro', 'ginger']);
    assert.deepEqual(G.giantSpecies('asie').map(s => s.id), ['lotus', 'bambooShoot', 'shiitake']);
    assert.ok(G.giantSpecies('champ').every(s => !s.zone));
    assert.ok(G.sowGiant('pineapple', 5));
    assert.ok(state.island.plots[5].giant && !state.grid[5].giant);
    T += GIANT.flowerMs;
    G.pickGiantFlower(G.giantGrow().flowers[0]);
    const g = G.giantGrow();
    g.kg = 1e4;
    assert.equal(G.giantSpots(g).length, 4);
    assert.ok(G.mergeGiant(3));
    assert.deepEqual(G.giantCells(), [5, 6, 9, 10]);
    assert.equal(G.plantIsland(6, 'pineapple'), false);
    state.island.plots[6].last = 'pineapple';
    G.replantIsland();
    assert.equal(state.island.plots[6].id, null);
    // jamais soif sous les pluies tropicales
    for (let k = 0; k < 80; k++) {
        assert.notEqual(g.sign, 'soif');
        G.careGiant(GIANT_SIGNS[g.sign].good);
        T += 12 * H;
    }
    state.island.plots[0].giant = true;
    delete state.island.plots[5].giant;
    G.syncGiantCells();
    assert.ok(state.island.plots[5].giant && !state.island.plots[0].giant);
    assert.ok(G.cutGiant());
    assert.ok(state.island.plots.every(p => !p.giant));
});
test('voyageurs d’Asie : ils boivent au bassin, et n’ont soif qu’au sec', ctx => {
    // un hasard fixe : un Géant « sobre » a quatre fois moins soif, et faisait échouer la mesure de temps en temps
    const real = Math.random;
    ctx.after(() => (Math.random = real));
    Math.random = G.jourRng(1237);
    const signs = cell => {
        start(100);
        lands();
        assert.ok(G.sowGiant('lotus', cell));
        T += GIANT.flowerMs;
        G.pickGiantFlower(G.giantGrow().flowers[0]);
        const g = G.giantGrow();
        let dry = 0;
        for (let k = 0; k < 80; k++) {
            state.asie.water = 100;
            dry += g.sign === 'soif';
            G.careGiant(GIANT_SIGNS[g.sign].good);
            T += 12 * H;
        }
        return dry;
    };
    state.asie.monsoonAt = 0;
    assert.equal(signs(1), 0); // la rangée du haut boit au bassin
    assert.ok(G.asieDrainLph() > 0);
    assert.equal(G.plantAsie(1, 'lotus'), false);
    assert.equal(G.buildCanal(1), false);
    // plusieurs Géants, donc plusieurs tempéraments : la soif revient souvent
    assert.ok(signs(13) + signs(13) + signs(13) > 24);
});
