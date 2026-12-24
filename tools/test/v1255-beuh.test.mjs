// 1.255 : Beuh, le jeu caché sous l'auberge. Une partie à part, qui ne touche pas à la ferme.
import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { clock } from './helpers.mjs';
import { state, setState, newState, fromSave, serializeState } from '../../src/core/state.js';
import { on } from '../../src/core/bus.js';
import * as B from '../../src/systems/beuh.js';
import { STRAINS, INGREDIENTS, EFFECTS, UPS, CLIENTS, CREW, FACADES, BEUH } from '../../src/data/beuh.js';
import { SPR } from '../../src/art/index.js';
import { packSave, unpackSave } from '../../src/systems/savecodes.js';

const later = (sec, live = true) => {
    for (let k = 0; k < sec; k += live ? 1 : sec) {
        clock.t += (live ? 1 : sec) * 1000;
        B.beuhTick(live);
    }
};
beforeEach(() => {
    setState(newState());
    state.beuh = B.newBeuh();
});

test('la trappe : quatre appuis rapides, au niveau 100, auberge rénovée', () => {
    state.beuh = null;
    state.level = 99;
    state.projects.inn = { done: true, stage: 2 };
    for (let i = 0; i < 6; i++) assert.equal(B.beuhKnock(), 0);
    state.level = 100;
    state.projects = {};
    assert.equal(B.beuhKnock(), 0, 'auberge en ruine');
    state.projects.inn = { done: true };
    assert.equal(B.beuhKnock(), 1);
    assert.equal(B.beuhKnock(), 2);
    clock.t += 5000;
    assert.equal(B.beuhKnock(), 1, 'trop lent : on recommence');
    B.beuhKnock();
    B.beuhKnock();
    assert.equal(B.beuhKnock(), BEUH.knocks);
    assert.ok(B.beuhFound());
    assert.equal(B.beuhKnock(), 0, 'déjà ouverte');
});

test('de la graine au client, sans toucher à la ferme', () => {
    const before = { money: state.money, inv: JSON.stringify(state.inventory), xp: state.xp };
    assert.equal(B.beuhPlantAll(), 4);
    assert.equal(state.beuh.cash, BEUH.cash - 4 * STRAINS.verte.seed);
    B.beuhWaterAll();
    later(STRAINS.verte.grow + 1);
    assert.equal(B.beuhReady(), 4);
    const n = B.beuhCutAll();
    assert.ok(n >= 8 && n <= 12);
    B.beuhDryAll();
    later(BEUH.dryTime + 1);
    assert.equal(B.beuhCollectDry(), n);
    assert.equal(B.beuhStock('verte'), n);
    state.beuh.offers = [];
    const o = B.beuhNewOffer('dede');
    o.n = 2;
    const cash = state.beuh.cash;
    assert.equal(B.offerDeliver(o.id), o.base);
    assert.equal(state.beuh.cash, cash + o.base);
    assert.equal(B.beuhStock('verte'), n - 2);
    assert.ok(state.beuh.heat > 0);
    assert.deepEqual({ money: state.money, inv: JSON.stringify(state.inventory), xp: state.xp }, before);
});

test('un plant assoiffé pousse, mais moins vite', () => {
    B.beuhPlant(0);
    B.beuhPlant(1);
    B.beuhWater(0);
    later(30);
    const [a, b] = state.beuh.pots;
    assert.ok(a.p > b.p * 2 && b.p > 0);
});

test('sans un sou, une graine de verte reste possible', () => {
    state.beuh.cash = 0;
    assert.ok(B.beuhPlant(0));
    state.beuh.strain = 'violette';
    assert.equal(B.beuhPlant(1), false);
});

test('le labo : l’ordre des ingrédients compte, quatre effets au plus', () => {
    assert.deepEqual(B.mixEffects('violette', ['honey', 'islandChili']), ['vache', 'moustache', 'chevre']);
    assert.notDeepEqual(B.mixEffects('verte', ['milk', 'coffee']), B.mixEffects('verte', ['coffee', 'milk']));
    const ids = Object.keys(INGREDIENTS);
    for (const base of Object.keys(STRAINS))
        for (const a of ids)
            for (const b of ids)
                for (const c of ids) {
                    if (new Set([a, b, c]).size < 3) continue;
                    const fx = B.mixEffects(base, [a, b, c]);
                    assert.ok(fx.length <= 4 && new Set(fx).size === fx.length && fx.every(f => EFFECTS[f]));
                    const v = B.mixValue(base, fx) / STRAINS[base].price;
                    assert.ok(v > 1.1 && v < 3.2, `${base} ${a} ${b} ${c} ${v}`);
                }
});

test('un mélange se découvre une fois et garde son nom', () => {
    const b = state.beuh;
    b.stock.verte = 12;
    b.cash = 500;
    assert.ok(B.beuhMix('verte', ['honey', 'milk']));
    assert.equal(b.mixes.length, 1);
    later(BEUH.mixTime + 1);
    assert.ok(B.beuhCollectMix());
    const id = b.mixes[0].id;
    assert.equal(B.beuhStock(id), 10);
    B.beuhRenameMix(id, '  La   Belle  ');
    assert.equal(B.product(id).name, 'La Belle');
    b.stock.verte = 3;
    B.beuhMix('verte', ['honey', 'milk']);
    assert.equal(b.mixes.length, 1);
});

test('négocier : la chance baisse avec le prix, deux refus et le client raccroche', t => {
    state.beuh.offers = [];
    const o = B.beuhNewOffer('dede');
    let last = 2;
    for (const k of [1, 1.1, 1.3, 1.6, 2]) {
        o.ask = o.base * k;
        const p = B.offerChance(o);
        assert.ok(p < last);
        last = p;
    }
    t.mock.method(Math, 'random', () => 0.999);
    B.offerPropose(o.id);
    assert.equal(o.tries, 1);
    o.ask = o.base * 2;
    B.offerPropose(o.id);
    assert.equal(B.offerOf(o.id), undefined);
});

test('la descente prévient, épargne la cachette, l’argent propre et les pots', () => {
    const b = state.beuh;
    b.heat = 100;
    b.patrolIn = 1e6;
    b.stock = { verte: 30 };
    b.clean = 777;
    b.cash = 1600;
    later(2);
    assert.ok(b.raid > 0);
    let seen = 0;
    const off = on('beuhRaid', () => seen++);
    later(BEUH.raidWarn + 1);
    off();
    assert.equal(seen, 1);
    assert.equal(b.stock.verte, 30 - Math.ceil(20 * BEUH.raidTake));
    assert.equal(b.clean, 777);
    assert.ok(b.cash < 1600 && b.cash >= 600);
    assert.equal(b.pots.length, 4);
    // le liquide qui dépasse du coffre fait déjà remonter la pression d’un cheveu
    assert.ok(b.heat < BEUH.raidAfter + 1, `pression ${b.heat}`);
});

test('remonté à la ferme : la cave pousse, mais ni appel ni descente', () => {
    const b = state.beuh;
    B.beuhPlantAll();
    b.heat = 99;
    b.stock = { verte: 30 };
    b.facades.laverie = { in: 450, out: 0 };
    later(3600, false);
    assert.equal(B.beuhReady(), 4);
    assert.equal(b.stats.raids, 0);
    assert.equal(b.offers.length, 0);
    assert.equal(b.stock.verte, 30);
    assert.ok(Math.abs(b.facades.laverie.out - 405) < 1);
    // la paye de l'équipe ne vide pas la caisse pendant l'absence
    b.crew.momo = { on: true };
    b.cash = 100;
    later(36000, false);
    assert.equal(b.cash, 100);
    later(60);
    assert.ok(b.cash < 100);
    b.offers = [];
    // une descente annoncée attend le retour
    b.raid = 20;
    later(3600, false);
    assert.equal(b.raid, 20);
});

test('la sauvegarde et son code emportent la cave ; une cave abîmée ne casse rien', async () => {
    state.beuh.cash = 1234;
    state.beuh.stock = { verte: 5 };
    const back = fromSave(JSON.parse(await unpackSave(await packSave(serializeState()))));
    assert.equal(back.beuh.cash, 1234);
    setState(back);
    B.ensureBeuh();
    assert.equal(B.beuhStock('verte'), 5);
    for (const bad of [
        'x',
        [],
        {
            pots: 'non',
            cash: 'NaN',
            stock: { rien: 3 },
            offers: [{ c: 'zzz' }],
            mixes: [null, { base: 'x' }],
            draft: 3,
            ups: { lampes: 99 },
            mixing: { id: 'm9' },
        },
    ]) {
        state.beuh = bad;
        assert.doesNotThrow(() => B.ensureBeuh());
        if (state.beuh) {
            assert.equal(state.beuh.cash, 0);
            assert.equal(B.beuhUsed(), 0);
            later(5);
        }
    }
    // une vieille sauvegarde n'a pas de cave
    const old = fromSave({ level: 40 });
    assert.equal(old.beuh, null);
});

test('chaque produit, client, façade et amélioration a son dessin', () => {
    const icons = [...Object.values(STRAINS), ...Object.values(FACADES), ...Object.values(UPS)].map(x => x.icon);
    for (const s of Object.values(STRAINS)) icons.push(['ui', `bhPlant${s.plant}2`]);
    for (const i of Object.keys(INGREDIENTS)) icons.push(['item', i]);
    for (const [k, id] of icons) assert.ok(SPR.has[k === 'ui' ? 'ui' : k === 'item' ? 'items' : 'machines'][id], id);
    for (const c of [...CLIENTS, ...Object.values(CREW)]) assert.match(SPR.villager(c.look), /<svg/);
    for (const c of CLIENTS) assert.ok(EFFECTS[c.love]);
});
