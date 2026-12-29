// Les reines du rucher : traits, vœux, règne, succession, miel mûr, et passage d'une ferme d'avant.
import test from 'node:test';
import assert from 'node:assert/strict';
import { clock, memStore } from './helpers.mjs';
import { state, setState, setStore, fromSave, serializeState } from '../../src/core/state.js';
import { setView } from '../../src/core/view.js';
import * as G from '../../src/systems/index.js';
import { ITEMS } from '../../src/data/items.js';
import { APIARY_RUN } from '../../src/data/apiary.js';
import { HONEY_MAX } from '../../src/data/farm.js';
import { IMPREVUS, IMPREVU_DAYS, REINE_GIVEN, REINES, REINE_COMMON, REINE_FX, REINE_LANDS, REINE_NAMES, REINE_RARE, REINE_TRAITS, VOEUX } from '../../src/data/reines.js';
import { HONEYS } from '../../src/data/honey.js';
import { RIVALS } from '../../src/data/village.js';
import { SPR } from '../../src/art/index.js';

const H = 3600e3,
    DAY = 24 * H,
    HIVE = 7;
const bloom = (j, id) => Object.assign(state.grid[j], { isUnlocked: true, terrain: 'plowed', itemId: id, isReady: true, growProgress: ITEMS[id].time, deco: null });
function farm({ level = 100, lands = true } = {}) {
    setStore(memStore());
    G.loadGame();
    setView({ started: false, tab: 'farm' });
    state.level = level;
    state.barn.lvl = 60;
    G.ensureGenetics();
    state.reines = null;
    Object.assign(state.grid[HIVE], { isUnlocked: true, deco: 'hive', honey: 0, itemId: null });
    G.neighbors(HIVE).forEach(j => Object.assign(state.grid[j], { isUnlocked: true, itemId: null, deco: null }));
    G.neighbors(HIVE)
        .slice(0, 5)
        .forEach(j => bloom(j, 'lavender'));
    if (lands) {
        for (const p of ['ferry', 'oasisWell', 'northStove']) state.projects[p] = { given: {}, done: true };
        G.ensureIsland();
        G.ensureOasis();
        G.ensureNord();
        state.apiary = { island: { hives: 3, honey: 0 }, oasis: { hives: 2, honey: 0 }, nord: { hives: 1, honey: 0 } };
    }
    G.ensureReines();
}
const crown = (land, tr) => {
    const l = G.reineOffer(land);
    if (tr) l[0].tr = tr;
    assert.ok(G.crownReine(land, l[0].id));
    return G.reineOf(land);
};
const reign = land => (G.reineOf(land).days = REINES.days);

test('reines : chaque trait et chaque portrait a son dessin, chaque effet existe', () => {
    for (const t of Object.keys(REINE_TRAITS)) assert.match(SPR.ui('rt_' + t), /^<svg/);
    for (const a of Object.keys(REINE_TRAITS)) for (const b of Object.keys(REINE_TRAITS)) assert.doesNotMatch(SPR.ui(`reine_${a}_${b}_douce`), /undefined|NaN/);
    for (const id of ['ruchette', 'celluleRoyale', 'mielMur']) assert.match(SPR.ui(id), /^<svg/);
    assert.equal(REINE_COMMON.length, 12);
    assert.equal(REINE_RARE.length, 4);
    assert.equal(new Set(REINE_NAMES).size, REINE_NAMES.length);
    for (const v of Object.values(VOEUX)) assert.ok(v.n > 0 && v.t >= 0 && v.t <= 2);
});

test('reines : rien avant le niveau, et le miel d’avant marche comme avant', () => {
    farm({ level: REINES.lvl - 1, lands: false });
    assert.equal(G.reineOffer('farm'), null);
    assert.equal(G.reineTodo('farm'), null);
    G.honeyTick(1e5);
    assert.equal(state.grid[HIVE].honey, HONEY_MAX);
    clock.t += DAY;
    const before = state.inventory.honey;
    assert.ok(G.handleHive(HIVE));
    assert.equal(state.inventory.honey, before + HONEY_MAX);
    assert.equal((state.quality.honey || {}).g || 0, 0, 'pas de miel mûr avant les reines');
});

test('reines : une ferme d’avant garde tout, et chaque rucher installé a une reine au trait rare parmi trois', () => {
    farm();
    state.inventory.honey = 40;
    state.apiary.island.honey = 12;
    state.grid[HIVE].honey = 3;
    const save = JSON.parse(serializeState());
    delete save.reines;
    setState(fromSave(save));
    G.normalizeState();
    assert.equal(state.inventory.honey, 40);
    assert.equal(state.apiary.island.honey, 12);
    assert.equal(state.grid[HIVE].honey, 3);
    assert.deepEqual(Object.keys(state.reines.gift).sort(), ['farm', 'island', 'nord', 'oasis']);
    for (const l of Object.keys(state.reines.gift)) {
        const offer = G.reineOffer(l);
        assert.equal(offer.length, 3);
        assert.equal(offer.filter(q => q.tr.some(t => REINE_TRAITS[t].r)).length, 1);
        assert.equal(G.reineOffer(l), offer, 'le tirage ne se relance pas');
    }
    // une réserve sans nom prend celui de la fleur du moment
    assert.deepEqual(G.potsOf(state.grid[HIVE], ['lavender']), { lavender: 3 });
    // un nouveau joueur n'a pas ce cadeau
    farm({ level: 5, lands: false });
    state.level = 30;
    assert.ok(!G.reineOffer('farm').some(q => q.tr.some(t => REINE_TRAITS[t].r)));
});

test('reines : chaque pot prend la fleur du moment où il se remplit', () => {
    farm({ lands: false });
    const p = state.grid[HIVE];
    p.honey = 0;
    const rate = G.honeyRate(HIVE) * G.speedMult();
    G.honeyTick(2.01 / rate);
    assert.deepEqual(p.hk, { lavender: 2 });
    G.neighbors(HIVE)
        .slice(0, 5)
        .forEach(j => bloom(j, 'wheat'));
    G.honeyTick(1 / rate);
    assert.deepEqual(p.hk, { lavender: 2, all: 1 });
    const n = state.inventory.honey;
    G.handleHive(HIVE);
    assert.equal(state.inventory.honey, n + 3);
    assert.equal(state.genetics.stock[G.honeyProd('lavender')], 2);
    assert.ok(p.honey < 1 && !p.hk);
});

test('reines : une ruche pleine mûrit, aussi pendant une absence', () => {
    farm();
    const p = state.grid[HIVE];
    G.honeyTick(1e5);
    assert.ok(p.full && clock.t - p.full > 20 * H, 'pleine depuis longtemps');
    assert.equal(G.ripeRank(p, 'farm'), 2);
    delete p.full;
    G.honeyTick(1);
    assert.equal(G.ripeRank(p, 'farm'), 0);
    clock.t += 2 * H;
    assert.equal(G.ripeRank(p, 'farm'), 1);
    G.handleHive(HIVE);
    assert.equal(state.quality.honey.s, HONEY_MAX);
    crown('farm', ['patiente', 'gourmande']);
    assert.equal(G.ripens('farm'), false);
    G.reineOf('farm').tr = ['patiente', 'econome'];
    p.honey = G.hiveCap();
    G.honeyTick(1);
    clock.t += 4 * H + 2000;
    assert.equal(G.hiveCap(), HONEY_MAX + REINE_FX.econome);
    assert.equal(G.ripeRank(p, 'farm'), 2);
});

test('reines : les traits agissent, sans jamais produire moins', () => {
    farm();
    const slots = G.slotsOf('nordV');
    slots[0].open = true;
    slots[0].tree = { id: 'spruce', age: ITEMS.spruce.time * 2, drops: 0, ground: 0, prog: 0 };
    state.day = 1;
    const base = G.apiaryRate('nord');
    const q = crown('nord', ['douce', 'feconde']);
    for (const t of Object.keys(REINE_TRAITS)) {
        q.tr = [t];
        assert.ok(G.apiaryRate('nord') >= base - 1e-12, t);
        assert.ok(G.apiaryCap('nord') >= APIARY_RUN.cap, t);
    }
    q.tr = ['travailleuse'];
    assert.ok(Math.abs(G.apiaryRate('nord') / base - 1.2) < 1e-9);
    state.day = 37; // hiver
    assert.equal(G.apiaryRate('nord'), 0);
    q.tr = ['rustique'];
    assert.ok(Math.abs(G.apiaryRate('nord') / base - 0.5) < 1e-9);
    q.tr = ['douce'];
    assert.equal(G.reineFriend(['honey']), 1);
    assert.equal(G.reineFriend(['wheat']), 0);
    crown('farm', ['fidele', 'curieuse']);
    assert.equal(G.judge({ total: 7, by: { lavender: 3 } }).kind, 'lavender');
    G.reineOf('farm').tr = ['deuxfleurs'];
    assert.deepEqual(G.judge({ total: 12, by: { lavender: 4, mint: 4 } }).kinds.sort(), ['lavender', 'mint']);
    G.reineOf('farm').tr = ['douce'];
    assert.equal(G.judge({ total: 7, by: { lavender: 3 } }).kind, null);
    // la règle d'origine : ce qu'il manque
    for (let total = 1; total < 20; total++)
        for (let n = 1; n <= total; n++) {
            const j = G.judge({ total, by: { lavender: n } });
            if (!j.kind) assert.equal(j.need, Math.max(0, 4 - n, Math.ceil(total * 0.5 - n), total - 2 * n));
        }
});

test('reines : un règne compte les jours de récolte, pas les absences', () => {
    farm();
    const q = crown('island');
    for (let d = 1; d <= REINES.days; d++) {
        assert.equal(G.reineReady('island'), false);
        clock.t += DAY * (d === 3 ? 9 : 1);
        for (let k = 0; k < 2; k++) {
            state.apiary.island.honey = 4;
            assert.ok(G.harvestApiary('island'));
        }
        assert.equal(q.days, d);
    }
    assert.equal(G.reineTodo('island'), 'heir');
    assert.equal(q.n, 8 * REINES.days);
});

test('reines : les vœux sont possibles, avancent et paient', () => {
    for (let k = 0; k < 60; k++) {
        farm();
        for (const land of ['farm', 'island', 'oasis', 'nord']) {
            const q = crown(land);
            assert.deepEqual(q.voeux.map(G.voeuTier), [0, 1, 2], land);
            assert.equal(new Set(q.voeux.map(w => VOEUX[w.id].ev)).size, 3, 'trois vœux différents');
            assert.ok(q.tr.every(t => !REINE_TRAITS[t].lands || REINE_TRAITS[t].lands.includes(land)), 'un trait qui sert ici');
            for (const w of q.voeux) {
                assert.doesNotMatch(G.voeuText(w), /[{}]|undefined/);
                if (w.kind) assert.equal(G.HONEYS[w.kind].land || 'farm', land);
                if (q.tr.includes('gourmande')) assert.ok(!['argent', 'or'].includes(w.id));
            }
        }
    }
    const q = G.reineOf('farm');
    const go = (id, more = {}) => (q.voeux = [{ id, n: VOEUX[id].n, got: 0, ...more }]);
    const got = (pots, ranks = [0, 0, 0, 0, 0], full = 0) => G.reineHarvest('farm', { pots, ranks, full, n: Object.values(pots).reduce((a, b) => a + b, 0) });
    const money = state.money;
    go('pots', { n: 6 });
    got({ all: 4 });
    assert.equal(q.voeux[0].got, 4);
    got({ all: 4 });
    assert.ok(G.voeuDone(q.voeux[0]) && state.money > money);
    const paid = state.money;
    got({ all: 4 });
    assert.equal(state.money, paid, 'payé une seule fois');
    go('pur');
    got({ lavender: 5 });
    got({ all: 1, lavender: 3 });
    assert.equal(q.voeux[0].got, 0);
    go('varies');
    got({ lavender: 1, mint: 1 });
    got({ mint: 1 });
    assert.equal(q.voeux[0].got, 2);
    go('or');
    got({ all: 5 }, [0, 2, 3, 0, 0]);
    assert.equal(q.voeux[0].got, 3);
    go('cadeau');
    G.reineGift('odette', 'honey');
    G.reineGift('odette', 'honey');
    G.reineGift('gaston', 'wheat');
    assert.equal(q.voeux[0].got, 1);
    // les trois avancent ensemble
    q.voeux = [{ id: 'pots', n: 20, got: 0 }, { id: 'fleurs', n: 20, got: 0 }, { id: 'or', n: 20, got: 0 }];
    got({ all: 3, lavender: 4 }, [5, 0, 2, 0, 0]);
    assert.deepEqual(q.voeux.map(w => w.got), [7, 4, 2]);
    go('livrer');
    G.reineDeliver([{ id: 'honey', qty: 3 }, { id: 'wheat', qty: 9 }]);
    assert.equal(q.voeux[0].got, 3);
});

test('reines : la succession, les sœurs et les ruchettes', () => {
    farm();
    const q = crown('farm', ['fidele', 'feconde']);
    crown('oasis', ['sobre', 'patiente']);
    assert.equal(G.birthReines('farm', 'wild'), false, 'pas avant la fin du règne');
    reign('farm');
    q.voeux = [{ id: 'or', n: 1, got: 1 }];
    assert.ok(G.reineKeeps(q));
    assert.equal(G.birthReines('farm', 'nord'), false, 'pas de reine au Nord');
    assert.ok(G.birthReines('farm', 'oasis', 'fidele'));
    const l = state.reines.birth.farm.list;
    assert.equal(l.length, 4, 'Féconde');
    for (const d of l) {
        assert.ok(d.tr.includes('fidele') && d.tr.length === 2 && d.gen === 2 && d.mom === q.id);
        assert.ok(['sobre', 'patiente'].some(t => d.tr.includes(t)) || REINE_RARE.some(t => d.tr.includes(t)));
    }
    assert.equal(new Set(l.map(d => d.name)).size, 4);
    assert.equal(G.reineOf('farm'), q, 'elle règne tant que rien n’est choisi');
    assert.ok(G.crownReine('farm', l[0].id));
    assert.equal(state.reines.tree[0].id, q.id);
    assert.equal(G.reineTodo('farm'), null, 'rien d’autre à décider');
    const sis = state.reines.nucs.slice();
    assert.equal(sis.length, 3, 'ses sœurs prennent les ruchettes');
    assert.equal(state.reines.birth.farm, undefined);
    // une reine en ruchette peut régner sur un rucher vide
    assert.ok(G.reineOffer('nord'));
    assert.ok(G.crownReine('nord', sis[0].id));
    assert.equal(state.reines.nucs.length, 2);
    // une seule place libre : la sœur au trait rare la prend
    reign('farm');
    assert.ok(G.birthReines('farm', 'wild'));
    const b = state.reines.birth.farm.list;
    b.forEach((d, k) => (d.tr = k === 2 ? ['royale', 'douce'] : ['fidele', 'douce']));
    G.crownReine('farm', b[0].id);
    assert.equal(state.reines.nucs.length, REINES.nucs);
    assert.equal(state.reines.nucs[2].id, b[2].id);
});

test('reines : l’échange, une fois par règne', () => {
    farm();
    const a = crown('farm'),
        b = crown('island');
    assert.ok(G.swapReines('farm', 'island'));
    assert.equal(G.reineOf('farm'), b);
    assert.equal(G.reineOf('island'), a);
    assert.equal(G.swapReines('farm', 'island'), false);
    assert.deepEqual(G.reineSwapsOf('farm'), []);
});

test('reines : cent générations, trois traits au plus, un arbre borné et une sauvegarde qui se relit', () => {
    farm();
    crown('oasis');
    crown('farm');
    let rare = 0;
    for (let k = 0; k < 100; k++) {
        reign('farm');
        assert.ok(G.birthReines('farm', k % 2 ? 'wild' : 'oasis'));
        const l = state.reines.birth.farm.list;
        for (const d of l) {
            assert.ok(d.tr.length >= 2 && d.tr.length <= 4 && new Set(d.tr).size === d.tr.length, d.tr.join());
            assert.ok(d.tr.every(t => REINE_TRAITS[t]));
            if (d.gen >= REINES.gen3) assert.ok(d.tr.length >= 3);
        }
        if (l.some(d => d.tr.some(t => REINE_TRAITS[t].r))) rare++;
        G.crownReine('farm', l[0].id);
        assert.ok(state.reines.nucs.length <= REINES.nucs);
        assert.ok(state.reines.tree.length <= REINES.treeMax);
    }
    assert.ok(rare > 0);
    const back = fromSave(JSON.parse(serializeState()));
    assert.deepEqual(back.reines, JSON.parse(JSON.stringify(state.reines)));
    assert.ok(JSON.stringify(state.reines).length < 40000);
    assert.equal(Object.keys(REINE_LANDS).length, 5);
});

test('reines : Milo laisse mûrir si on le lui demande', () => {
    farm();
    const p = state.grid[HIVE];
    p.honey = HONEY_MAX;
    G.honeyTick(1);
    assert.equal(G.miloWaits(p, 'farm'), false);
    G.toggleMiloRipe();
    assert.equal(G.miloWaits(p, 'farm'), true);
    clock.t += 9 * H;
    assert.equal(G.miloWaits(p, 'farm'), false);
});

test('rucher : une ferme de l’essai du 29 décembre se relit', () => {
    farm();
    const q = crown('farm');
    q.voeu = { id: 'pots', n: 30, got: 12 };
    delete q.voeux;
    state.reines.birth.island = { list: [{ id: 900, name: 'Iris', tr: ['douce', 'sobre'], gen: 2 }], crowned: true };
    G.ensureReines();
    assert.deepEqual(q.voeux, [{ id: 'pots', n: 30, got: 12 }]);
    assert.ok(!('voeu' in q));
    assert.equal(state.reines.birth.island, undefined);
    assert.equal(state.reines.nucs[0].id, 900);
});

test('rucher : tout récolter relève chaque rucher, même sous une culture, et laisse mûrir si on le demande', () => {
    farm();
    state.grid[HIVE].itemId = 'wheat';
    state.grid[HIVE].honey = 3;
    state.apiary.island.honey = 6.5;
    state.animals = [Object.assign(G.newAnimal('bees'), { adult: true, stack: 2 })];
    assert.equal(G.ruchersReady(), 3 + 6 + 2);
    assert.equal(G.rucherReady('farm'), 5);
    const honey = state.inventory.honey,
        wax = state.inventory.wax;
    const all = ['farm', 'island', 'oasis', 'nord', 'asie'];
    assert.ok(G.harvestRuchers(all, null, true) >= 9);
    assert.ok(state.inventory.honey >= honey + 9 && state.inventory.wax >= wax + 2);
    assert.equal(G.ruchersReady(), 0);
    assert.equal(G.harvestRuchers(all, null, true), 0);
    // laisser mûrir : le geste groupé attend, le bouton du rucher non
    G.toggleMiloRipe();
    state.grid[HIVE].honey = HONEY_MAX;
    state.apiary.island.honey = 4;
    G.honeyTick(1);
    assert.equal(G.ruchersReady(), 0);
    assert.equal(G.harvestRuchers(all, null, true), 0);
    clock.t += 9 * H;
    assert.equal(G.ruchersReady(), HONEY_MAX);
    assert.equal(G.harvestRuchers(['island']), 4);
    // une grange pleine ne perd rien
    state.barn.lvl = 0;
    for (const id of Object.keys(ITEMS)) state.inventory[id] = 999;
    assert.equal(G.harvestRuchers(all), 0);
    assert.equal(state.grid[HIVE].honey, HONEY_MAX);
});

test('reines : elles suivent la ferme au prestige, et reprennent leur règne au niveau des reines', () => {
    farm();
    const q = crown('farm', ['fidele', 'douce']);
    q.days = 4;
    state.reines.nucs.push({ id: 901, name: 'Iris', tr: ['douce', 'econome'], gen: 2 });
    state.stats.earnedRun = 1e9;
    const avant = structuredClone(state.reines);
    assert.ok(G.doPrestige(null, 'none'));
    assert.deepEqual(state.reines, avant);
    assert.equal(G.reineOf('farm'), null, 'pas avant son niveau');
    G.honeyTick(60);
    G.ruchersReady();
    state.level = REINES.lvl;
    assert.equal(G.reineOf('farm').name, q.name);
    assert.equal(G.reineOf('farm').days, 4);
});

test('rucher : un imprévu par règne au plus, il attend, et chaque réponse donne ce qu’elle promet', () => {
    farm();
    const q = crown('farm', ['douce', 'econome']);
    assert.ok(q.evDay >= IMPREVU_DAYS[0] && q.evDay <= IMPREVU_DAYS[1]);
    let seen = 0;
    for (let d = 0; d < 9; d++) {
        G.reineHarvest('farm', { pots: { all: 1 }, ranks: [1, 0, 0, 0, 0], n: 1, full: 0 });
        if (q.ev) {
            seen++;
            assert.ok(['ev', 'heir'].includes(G.reineTodo('farm')));
            if (d > 6) assert.ok(G.answerImprevu('farm', 1));
        }
        clock.t += DAY;
    }
    assert.ok(seen > 1 && !q.ev && !q.evDay);
    const inv = id => state.inventory[id] || 0;
    const ask = (id, k, land = 'farm') => {
        G.reineOf(land).ev = { id, vid: 'odette' };
        const v = G.imprevuView(land);
        assert.doesNotMatch(v.text + v.does[k].gain, /[{}]|undefined/);
        const ok = G.answerImprevu(land, k);
        assert.equal(!!G.reineOf(land).ev, !ok);
        return ok;
    };
    for (const id of Object.keys(IMPREVUS)) assert.match(SPR.ui('rv_' + id), /^<svg/);
    state.inventory.honey = 2;
    assert.equal(ask('ours', 0), false, 'pas assez de miel');
    assert.ok(ask('essaim', 0));
    assert.equal(inv('honey'), 12);
    const rares = state.stats.rares || 0;
    assert.ok(ask('ours', 0));
    assert.equal(inv('honey'), 9);
    assert.equal(state.stats.rares, rares + 2);
    const wax = inv('wax'),
        jelly = inv('royalJelly'),
        pts = state.villagers.odette.pts;
    assert.ok(ask('ours', 1) && ask('floraison', 1) && ask('asile', 1) && ask('essaim', 1));
    assert.equal(inv('wax'), wax + 11);
    assert.equal(inv('royalJelly'), jelly + 2);
    assert.ok(state.villagers.odette.pts >= pts + 6);
    for (const id of ['apiculteur', 'ecole']) {
        const m = state.money;
        assert.ok(ask(id, 1));
        assert.ok(state.money > m);
    }
    const all = () => Object.values(state.villagers).reduce((a, v) => a + v.pts, 0),
        before = all();
    assert.ok(ask('ecole', 0));
    assert.ok(all() >= before + 9);
    q.days = 6;
    assert.ok(ask('apiculteur', 0));
    assert.equal(q.days, REINES.days);
    assert.equal(ask('apiculteur', 0), false, 'le règne est fini');
    // la floraison remplit les ruches, au champ comme dans une contrée
    crown('island', ['douce', 'econome']);
    assert.ok(ask('floraison', 0) && ask('floraison', 0, 'island'));
    assert.equal(state.grid[HIVE].honey, G.hiveCap());
    assert.equal(G.rucherReady('island'), G.apiaryCap('island'));
    for (let k = 0; k < REINES.nucs; k++) assert.ok(ask('asile', 0));
    assert.equal(state.reines.nucs.length, REINES.nucs);
    assert.equal(ask('asile', 0), false, 'les ruchettes sont prises');
});

test('rucher : une reine offerte à un voisin envoie un pot toutes les 12 h, quatre au plus', () => {
    farm();
    G.ensureNeighbors();
    state.reines.nucs = [
        { id: 901, name: 'Iris', tr: ['douce', 'econome'], gen: 2 },
        { id: 902, name: 'Flore', tr: ['douce', REINE_RARE[0]], gen: 3 },
    ];
    const pts = state.neighbors[1].pts;
    assert.equal(G.giveReine(999, 1), false);
    assert.equal(G.giveReine(901, RIVALS.length), false);
    assert.ok(G.giveReine(901, 1));
    assert.equal(state.neighbors[1].pts, pts + REINE_GIVEN.pts);
    assert.equal(state.reines.nucs.length, 1);
    assert.ok(HONEYS[G.givenTo(1).kind]);
    assert.equal(G.friendPots(), 0);
    clock.t += 1.5 * REINE_GIVEN.every;
    assert.equal(G.friendPots(), 1);
    const honey = state.inventory.honey || 0;
    assert.equal(G.harvestRuchers(['voisins']), 1);
    assert.equal(state.inventory.honey, honey + 1);
    clock.t += REINE_GIVEN.every / 2;
    assert.equal(G.friendPots(), 1, 'le pot commencé continue');
    clock.t += 90 * DAY;
    assert.equal(G.friendPots(), REINE_GIVEN.max);
    assert.equal(G.friendNext(1), 0);
    assert.equal(G.harvestFriends(), REINE_GIVEN.max);
    assert.equal(G.friendPots(), 0);
    // une autre reine prend sa place
    assert.ok(G.giveReine(902, 1));
    assert.equal(G.givenTo(1).name, 'Flore');
    assert.equal(G.friendRank(G.givenTo(1)), 2);
    // sous le niveau des reines, après un prestige, elles attendent
    clock.t += 2 * DAY;
    state.level = REINES.lvl - 1;
    assert.equal(G.friendPots(), 0);
});

test('rucher : un règne accompli laisse un pot à garder, à offrir ou à vendre', () => {
    farm();
    const end = days => {
        const q = G.reineOf('farm') || crown('farm', ['douce', 'econome']);
        q.kinds = { lavender: 5 };
        q.days = days;
        state.reines.birth.farm = { list: [{ ...q, id: q.id + 500, name: 'Fille ' + q.id, gen: q.gen + 1 }] };
        assert.ok(G.crownReine('farm', q.id + 500));
        return q;
    };
    end(REINES.days - 1);
    assert.equal(G.reinePots().length, 0, 'pas de pot pour un règne interrompu');
    const a = end(REINES.days),
        b = end(REINES.days);
    assert.equal(G.reinePots().length, 2);
    const [pa, pb] = G.reinePots();
    assert.equal(pa.best, 'lavender');
    assert.ok(G.potPrice(pb) > G.potPrice(pa), 'une plus longue lignée vaut plus');
    assert.match(SPR.ui('reinePot_lavender'), /^<svg/);
    const pts = state.villagers.odette.pts;
    assert.equal(G.giftPot(a.id, 'personne'), false);
    assert.ok(G.giftPot(a.id, 'odette'));
    assert.ok(state.villagers.odette.pts >= pts + G.potPts(pa));
    assert.equal(G.sellPot(a.id), false);
    const m = state.money,
        price = G.potPrice(pb);
    assert.ok(G.sellPot(b.id));
    assert.ok(state.money >= m + price);
    assert.equal(G.reinePots().length, 0);
});
