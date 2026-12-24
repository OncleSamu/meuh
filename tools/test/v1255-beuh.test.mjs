// 1.255 : Beuh, le jeu caché sous l'auberge. Une partie à part, qui ne touche pas à la ferme.
import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { clock } from './helpers.mjs';
import { state, setState, newState, fromSave, serializeState } from '../../src/core/state.js';
import { on } from '../../src/core/bus.js';
import * as B from '../../src/systems/beuh.js';
import { STRAINS, DRUGS, BASES, ZONES, RIVAL, INGREDIENTS, EFFECTS, UPS, CLIENTS, CREW, FACADES, BEUH } from '../../src/data/beuh.js';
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
    for (const base of Object.keys(BASES))
        for (const a of ids)
            for (const b of ids)
                for (const c of ids) {
                    if (new Set([a, b, c]).size < 3) continue;
                    const fx = B.mixEffects(base, [a, b, c]);
                    assert.ok(fx.length <= 4 && new Set(fx).size === fx.length && fx.every(f => EFFECTS[f]));
                    const v = B.mixValue(base, fx) / BASES[base].price;
                    assert.ok(v > 1.1 && v < 3.4, `${base} ${a} ${b} ${c} ${v}`);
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
    const icons = [...Object.values(BASES), ...Object.values(FACADES), ...Object.values(UPS)].map(x => x.icon);
    for (const s of Object.values(STRAINS)) icons.push(['ui', `bhPlant${s.plant}2`]);
    for (const i of Object.keys(INGREDIENTS)) icons.push(['item', i]);
    for (const [k, id] of icons) assert.ok(SPR.has[k === 'ui' ? 'ui' : k === 'item' ? 'items' : 'machines'][id], id);
    for (const c of [...CLIENTS, ...Object.values(CREW), RIVAL]) assert.match(SPR.villager(c.look), /<svg/);
    for (const c of CLIENTS) assert.ok(EFFECTS[c.love] && ZONES[B.zoneOf(c)]);
    for (const i of Object.values(INGREDIENTS)) for (const f of [i.add, ...Object.entries(i.turn).flat()]) assert.ok(EFFECTS[f], `${i.id} ${f}`);
});

const auPort = (over = {}) => Object.assign(state.beuh, { rep: 14, ctrl: 100, cash: 50000, patrolIn: 1e6, rivalIn: 1e6, offerIn: 1e6 }, over);

test('les caisses : on commande, ça se trie, on range ; une table à la fois', () => {
    const b = state.beuh;
    b.cash = 5000;
    b.rep = 7;
    assert.equal(B.crateOrder('hasch'), false, 'réputation 8');
    b.rep = 8;
    assert.ok(B.crateOrder('hasch'));
    assert.equal(b.cash, 5000 - DRUGS.hasch.cost);
    assert.equal(B.crateOrder('hasch'), false, 'une seule table');
    assert.equal(B.crateCollect(), 0);
    later(DRUGS.hasch.time + 1, false);
    assert.equal(B.crateCollect(), DRUGS.hasch.n);
    assert.equal(B.beuhStock('hasch'), DRUGS.hasch.n);
    assert.equal(b.crates.length, 0);
});

test('une caisse remplit la planque sans rien perdre quand elle déborde', () => {
    const b = auPort();
    b.stock = { verte: 35 };
    B.crateOrder('lsd');
    later(DRUGS.lsd.time + 1, false);
    assert.equal(B.crateCollect(), 5);
    assert.equal(b.crates[0].n, DRUGS.lsd.n - 5);
    b.stock = {};
    assert.equal(B.crateCollect(), DRUGS.lsd.n - 5);
    assert.equal(b.crates.length, 0);
});

test('le Port : la réputation 10 et toute la Gare ; ses clients ne veulent pas d’herbe', () => {
    const b = state.beuh;
    b.rep = 12;
    b.ctrl = 99;
    assert.equal(B.portOpen(), false);
    assert.ok(B.beuhClients().every(c => B.zoneOf(c) === 'gare'));
    auPort({ stock: { verte: 20, coke: 5 }, rep: 16 });
    assert.ok(B.portOpen());
    for (let i = 0; i < 40; i++) {
        b.offers = [];
        assert.equal(B.beuhNewOffer('yann').key, 'coke');
    }
});

test('la Sardine casse les prix : livrer compte double, ne rien livrer coûte du terrain', () => {
    const b = auPort({ port: 20, stock: { lsd: 30 } });
    const o = B.beuhNewOffer('yann');
    o.n = 2;
    const full = B.offerPrice(o);
    b.rivalIn = 1;
    later(2);
    assert.ok(b.rival > 0);
    assert.equal(B.offerPrice(o), Math.round(full * BEUH.rivalPrice));
    later(BEUH.rivalFor + 1);
    assert.equal(b.port, 20 - BEUH.rivalTake);
    b.rivalIn = 1;
    later(2);
    const p = b.port;
    b.offers = [];
    const q = B.beuhNewOffer('yann');
    q.n = 1;
    B.offerDeliver(q.id);
    assert.ok(b.port > p + 1.5);
    const kept = b.port;
    later(BEUH.rivalFor + 1);
    assert.equal(b.port, kept);
    // remonté à la ferme, la Sardine ne prend rien
    b.rivalIn = 1;
    later(7200, false);
    assert.equal(b.port, kept);
});

test('plus une drogue est dure, plus elle rapporte et plus elle se remarque', () => {
    const l = Object.values(DRUGS);
    for (let i = 1; i < l.length; i++) assert.ok(l[i].price > l[i - 1].price && l[i].heat >= l[i - 1].heat && l[i].rep > l[i - 1].rep);
    for (const d of l) assert.ok(d.cost < d.price * d.n * 0.5, d.id);
    const b = auPort({ rep: 20, stock: { hasch: 5, meth: 5 } });
    assert.ok(B.heatOfSale({ c: 'yann', key: 'meth', n: 3 }) > B.heatOfSale({ c: 'yann', key: 'hasch', n: 3 }) * 1.8);
    b.patrol = 30;
    b.patrolZone = 'gare';
    const calm = B.heatOfSale({ c: 'yann', key: 'meth', n: 3 });
    b.patrolZone = 'port';
    assert.ok(B.heatOfSale({ c: 'yann', key: 'meth', n: 3 }) > calm * 2.9);
});

test('une caisse triée laissée sur la table part avec la descente, pas celle en cours', () => {
    const b = auPort({ heat: 100 });
    b.crates = [
        { id: 'lsd', n: 14, left: 0 },
        { id: 'coke', n: 16, left: 500 },
    ];
    later(BEUH.raidWarn + 3);
    assert.equal(b.stats.raids, 1);
    assert.deepEqual(
        b.crates.map(c => c.id),
        ['coke'],
    );
});

test('Lulu range et recommande ; le grossiste débarrasse ; l’argent propre se ressort', () => {
    const b = auPort({ stock: {} });
    b.crew.lulu = { on: true };
    b.crates = [{ id: 'lsd', n: 14, left: 1 }];
    later(3);
    assert.equal(B.beuhStock('lsd'), 14);
    assert.equal(b.crates.length, 1);
    assert.ok(b.crates[0].left > 100);
    b.cash = 0;
    const gain = B.beuhDump('lsd');
    assert.equal(gain, Math.round(10 * DRUGS.lsd.price * BEUH.dump.k));
    assert.equal(B.beuhStock('lsd'), 4);
    b.cash = 100;
    b.clean = 300;
    assert.equal(B.cashOut(), 300);
    assert.equal(b.cash, 400);
    b.clean = 5000;
    assert.equal(B.cashOut(), 200, 'pas plus que ce que tient le coffre');
});

test('une partie de la première version reprend sans rien perdre', () => {
    const old = B.newBeuh();
    for (const k of ['crates', 'port', 'patrolZone', 'rival', 'rivalIn', 'rivalHit']) delete old[k];
    delete old.stats.crates;
    Object.assign(old, { rep: 10, ctrl: 100, cash: 900, stock: { doree: 12 } });
    state.beuh = old;
    B.ensureBeuh();
    assert.ok(B.portOpen());
    assert.equal(B.beuhStock('doree'), 12);
    later(5);
    assert.ok(Number.isFinite(state.beuh.port) && state.beuh.crates.length === 0);
});
