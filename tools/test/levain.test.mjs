import test from 'node:test';
import assert from 'node:assert/strict';
import { state, fromSave, serializeState } from '../../src/core/state.js';
import { setClock } from '../../src/core/clock.js';
import * as G from '../../src/systems/index.js';
import { ITEMS } from '../../src/data/items.js';
import { RECIPES } from '../../src/data/machines.js';
import { VILLAGERS } from '../../src/data/village.js';
import { LEVAIN, LEVAIN_BREADS, LEVAIN_EXTRAS, LEVAIN_FLOURS, LEVAIN_KINDS, LEVAIN_TIERS } from '../../src/data/levain.js';
import { LEVAIN_MOODS } from '../../src/art/levain.js';
import { SPR } from '../../src/art/index.js';
import './helpers.mjs';

const DAY = 86400000;
let t = new Date(2027, 0, 4, 10).getTime();
const fresh = () => {
    t = new Date(2027, 0, 4, 10).getTime();
    setClock(() => t);
    G.loadGame();
    state.level = 30;
    state.levain = null;
    state.machines = [G.newMachine('bakery')];
    for (const id of [...Object.keys(LEVAIN_FLOURS), ...Object.keys(LEVAIN_EXTRAS), ...LEVAIN_BREADS]) state.inventory[id] = 500;
};
const days = (n, flour = 'flour', extra = null) => {
    for (let i = 0; i < n; i++) {
        t += DAY;
        assert.ok(G.feedLevain(flour, extra), 'repas ' + i);
    }
};

test('levain : les produits, les pains et les habitants existent, chaque habitant a un seul goût', () => {
    for (const id of [...Object.keys(LEVAIN_FLOURS), ...Object.keys(LEVAIN_EXTRAS)]) assert.ok(ITEMS[id], id);
    for (const id of LEVAIN_BREADS) assert.ok(RECIPES[id] && ITEMS[id].sell, id);
    const fans = Object.values(LEVAIN_KINDS).flatMap(k => k.fans);
    assert.deepEqual([...fans].sort(), Object.keys(VILLAGERS).sort());
    for (const m of LEVAIN_MOODS) for (const k in LEVAIN_KINDS) for (let i = 0; i < LEVAIN_TIERS.length; i++) assert.match(SPR.ui(`lv_${m}_${k}_${i}`), /^<svg/);
});

test('levain : fermé avant son niveau et sans four à pain', () => {
    fresh();
    state.level = LEVAIN.lvl - 1;
    assert.equal(G.feedLevain('flour'), false);
    state.level = LEVAIN.lvl;
    state.machines = [];
    assert.equal(G.feedLevain('flour'), false);
    assert.equal(state.levain, null);
});

test('levain : un repas par jour, qui prend la farine et la douceur', () => {
    fresh();
    assert.ok(G.feedLevain('flour', 'honey'));
    assert.equal(state.inventory.flour, 500 - LEVAIN.flour);
    assert.equal(state.inventory.honey, 499);
    assert.equal(G.feedLevain('flour'), false);
    assert.equal(G.levainHungry(), false);
    t += DAY;
    assert.equal(G.levainMood(), 'faim');
    state.inventory.flour = 1;
    assert.equal(G.feedLevain('flour'), false);
    assert.equal(state.inventory.flour, 1);
    state.inventory.honey = 0;
    assert.equal(G.feedLevain('ryeFlour', 'honey'), false);
    assert.equal(state.inventory.ryeFlour, 500);
});

test('levain : son goût suit ses repas', () => {
    fresh();
    G.feedLevain('flour');
    assert.equal(G.levainKind(), 'doux');
    days(8, 'ryeFlour');
    assert.equal(G.levainKind(), 'corse');
    days(12, 'flour', 'honey');
    assert.equal(G.levainKind(), 'parfume');
    assert.equal(G.levainKindAfter('flour', 'honey'), 'parfume');
    state.levain.t = { doux: 3, corse: 3, parfume: 3 };
    assert.equal(G.levainKind(), 'equilibre');
    assert.equal(G.levainPct(), LEVAIN_TIERS[G.levainTier()].pct + LEVAIN.balanced);
});

test('levain : les pains montent avec son âge, le reste ne bouge pas', () => {
    fresh();
    state.market.f = {};
    state.market.hot = null;
    const pain = G.unitPrice('oatBread'),
        tarte = G.unitPrice('lemonTart');
    G.feedLevain('flour');
    let last = G.unitPrice('oatBread');
    assert.ok(last > pain);
    for (const T of LEVAIN_TIERS.slice(1)) {
        state.levain.n = T.at;
        const p = G.unitPrice('oatBread');
        assert.ok(p > last, T.name);
        assert.ok(Math.abs(p / pain - (1 + T.pct / 100)) < 0.01);
        last = p;
    }
    assert.equal(G.unitPrice('lemonTart'), tarte);
    state.inventory.oatBread = 1;
    assert.equal(G.sellBatch('oatBread', 1, false).gain, last);
});

test('levain : il s’endort après trois jours oubliés, garde tout, et deux repas le réveillent', () => {
    fresh();
    G.feedLevain('flour');
    days(6);
    const { n, t: gout } = structuredClone(state.levain);
    t += 3 * DAY;
    assert.equal(G.levainAsleep(), false);
    t += DAY;
    assert.equal(G.levainAsleep(), true);
    assert.equal(G.levainPct(), 0);
    assert.equal(G.levainFan('odette'), false);
    assert.equal(state.levain.n, n);
    assert.deepEqual(state.levain.t, gout);
    assert.ok(G.feedLevain('flour'));
    assert.equal(G.levainMood(), 'dort');
    assert.equal(G.feedLevain('flour'), false);
    t += DAY;
    assert.ok(G.feedLevain('flour'));
    assert.equal(G.levainAsleep(), false);
    assert.equal(state.levain.n, n + 1);
});

test('levain : un morceau par jour et par ferme, à partir de « Mûr », puis un seul repas le réveille', () => {
    fresh();
    G.feedLevain('flour');
    assert.equal(G.shareLevain(0), false);
    days(LEVAIN_TIERS[LEVAIN.shareTier].at);
    assert.ok(G.shareLevain(0));
    assert.ok(state.neighbors[0].pts >= LEVAIN.sharePts);
    assert.equal(G.shareLevain(1), false);
    days(1);
    assert.equal(G.shareLevain(0), false);
    assert.ok(G.shareLevain(1));
    t += 10 * DAY;
    assert.equal(G.levainAsleep(), true);
    assert.ok(G.feedLevain('flour'));
    assert.equal(G.levainAsleep(), false);
});

test('levain : un pain offert à qui aime son goût rapproche davantage', () => {
    const gift = vid => {
        const v = state.villagers[vid];
        Object.assign(v, { pts: 0, hearts: 0, giftDay: 0 });
        G.giveGift(vid, 'bread');
        return v.pts;
    };
    fresh();
    state.day = 30;
    state.skills = {};
    const sans = [gift('paul'), gift('yann')];
    G.feedLevain('flour');
    assert.ok(gift('paul') > sans[0]);
    assert.equal(gift('yann'), sans[1]);
});

test('levain : une horloge reculée ne bloque rien, et la sauvegarde le garde', () => {
    fresh();
    G.feedLevain('flour');
    t -= 5 * DAY;
    assert.equal(G.levainAsleep(), false);
    assert.ok(G.feedLevain('flour'));
    G.renameLevain('  Germaine ');
    const s = fromSave(JSON.parse(serializeState(state)));
    assert.equal(s.levain.name, 'Germaine');
    assert.equal(s.levain.n, 2);
    assert.equal(fromSave({ level: 3 }).levain, null);
});

test('levain : il suit la ferme au prestige', () => {
    fresh();
    G.feedLevain('flour');
    G.renameLevain('Germaine');
    state.level = 100;
    state.stats.earnedRun = 1e9;
    const avant = structuredClone(state.levain);
    assert.ok(G.doPrestige(null, 'none'));
    assert.deepEqual(state.levain, avant);
});
