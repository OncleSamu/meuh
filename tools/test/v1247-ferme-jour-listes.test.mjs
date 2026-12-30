// 1.247 : la ferme d'un jour : le reste des buts, départs, contraintes, coups de pouce et événements.
import test from 'node:test';
import assert from 'node:assert/strict';
import './helpers.mjs';
import { state, setStore } from '../../src/core/state.js';
import { setClock } from '../../src/core/clock.js';
import * as G from '../../src/systems/index.js';
import * as J from '../../src/data/jour.js';
import { ITEMS } from '../../src/data/items.js';

let T = Date.UTC(2027, 0, 4, 9);
setClock(() => T);
const seeded = n => G.jourRng(n);
const BASE = G.jourRandom('m10', 1, seeded(5)).cfg;
const FIELD = { crops: ['wheat'], trees: [], beasts: [], machines: [], steps: ['wheat'], first: 20 };
const BREAD = { crops: ['wheat'], trees: [], beasts: [], machines: ['bakery'], steps: ['bread', 'wheat'], first: 80 };
const EGG = { crops: [], trees: [], beasts: ['chicken'], machines: [], steps: ['egg'], first: 60 };
// une ferme de dix minutes faite à la main
const play = (over = {}) => {
    const R = G.newJour({
        ...BASE,
        goal: 'most',
        prod: 'wheat',
        list: ['wheat'],
        terrain: 'field',
        start: 'ready',
        season: 'ete',
        weather: 'cloud',
        rules: [],
        boost: 'fert',
        event: 'star',
        eventAt: 1e9,
        events: undefined,
        daily: undefined,
        reach: undefined,
        asks: [],
        crops: ['wheat', 'corn', 'onion', 'carrot', 'tomato'],
        trees: [],
        beasts: ['chicken', 'cow'],
        extra: [],
        mess: ['wheat', 'corn', 'onion', 'carrot', 'tomato', 'lettuce', 'radish', 'potato', 'peas', 'cabbage', 'egg', 'milk'],
        far: [],
        treasure: 200,
        need: FIELD,
        ...over,
    });
    if (!over.start) {
        R.money = 1000;
        R.seeds = { wheat: 60, corn: 60, onion: 60 };
        R.sel = 'wheat';
    }
    return R;
};
const run = (R, n) => {
    for (let k = 0; k < n; k++) G.jourStep(R);
};
const pen = over => play({ terrain: 'yard', need: EGG, prod: 'egg', list: ['egg'], ...over });
const shop = over => play({ need: BREAD, prod: 'bread', list: ['bread'], ...over });
const raise = R => {
    G.jourSowAll(R);
    G.jourWaterAll(R);
    run(R, 15);
};

test('chaque but, départ, contrainte, coup de pouce et événement peut sortir', () => {
    const rnd = seeded(77),
        int = n => Math.floor(rnd() * n);
    const seen = { goal: new Set(), terrain: new Set(), start: new Set(), rules: new Set(), boost: new Set(), event: new Set() };
    const all = { goal: J.JOUR_GOALS, terrain: J.JOUR_TERRAINS, start: J.JOUR_STARTS, rules: J.JOUR_RULES, boost: J.JOUR_BOOSTS, event: J.JOUR_EVENTS };
    const missing = () => Object.entries(all).flatMap(([k, l]) => l.filter(x => !seen[k].has(x.id)).map(x => `${k} ${x.id}`));
    for (let k = 0; k < 60000 && (k % 500 || missing().length); k++) {
        const f = { v: J.JOUR.version, dur: int(J.JOUR_DURATIONS.length), goal: int(J.JOUR_GOALS.length), prod: int(J.JOUR_PRODUCTS.length) };
        Object.assign(f, { terrain: int(J.JOUR_TERRAINS.length), start: int(J.JOUR_STARTS.length), season: int(4), weather: int(6) });
        Object.assign(f, { r1: 1 + int(J.JOUR_RULES.length), r2: k % 3 ? 0 : 1 + int(J.JOUR_RULES.length), r3: 0, boost: int(J.JOUR_BOOSTS.length), seed: int(65536) });
        const c = G.jourCfg(f, '');
        if (G.jourWhyNot(c)) continue;
        for (const x of ['goal', 'terrain', 'start', 'boost', 'event']) seen[x].add(c[x]);
        (c.events || []).forEach(e => seen.event.add(e.id));
        c.rules.forEach(x => seen.rules.add(x));
    }
    assert.deepEqual(missing(), []);
    assert.deepEqual(
        [40, 36, 71, 37, 57],
        [J.JOUR_GOALS, J.JOUR_STARTS, J.JOUR_RULES, J.JOUR_BOOSTS, J.JOUR_EVENTS].map(l => l.length),
    );
});

test('les contraintes du champ', () => {
    let R = play({ rules: ['max3'] });
    assert.equal(G.jourSowAll(R), 3);
    R.sel = 'corn';
    assert.equal(G.jourSowAll(R), 3);
    R = play({ rules: ['oneCrop'] });
    G.jourTap(R, 0);
    R.sel = 'corn';
    assert.equal(G.jourTap(R, 1), false);
    assert.match(G.jourMsg(R), /autre culture/);
    R = play({ rules: ['byRow'] });
    assert.ok(G.jourTap(R, 0));
    const row = R.plots.filter(p => p.id).length;
    assert.ok(row > 1);
    R.plots[0].id = null;
    assert.equal(G.jourTap(R, 0), false, 'la rangée n’est plus vide');
    R = play({ rules: ['soil'] });
    raise(R);
    G.jourHarvestAll(R);
    assert.equal(G.jourTap(R, 0), false);
    R.sel = 'corn';
    assert.ok(G.jourTap(R, 0));
    R = play({ rules: ['noFert'] });
    assert.equal(G.jourBuyFert(R), false);
});

test('les contraintes du pré', () => {
    let R = pen({ rules: ['oneKind'] });
    assert.equal(G.jourBuyBeast(R, 'cow'), false);
    assert.ok(G.jourBuyBeast(R, 'chicken'));
    R = pen({ rules: ['nap'] });
    G.jourFeedAll(R);
    run(R, 200);
    assert.equal(G.jourGatherAll(R), 2);
    assert.equal(G.jourFeedAll(R), 0);
    run(R, 200);
    assert.equal(G.jourFeedAll(R), 2);
    R = pen({ rules: ['quick'] });
    G.jourFeedAll(R);
    while (!R.beasts[0].ready) G.jourStep(R);
    run(R, 62);
    assert.equal(R.beasts[0].ready, false);
    assert.equal(G.jourGatherAll(R), 0);
});

test('les contraintes de l’atelier', () => {
    let R = shop({ rules: ['oneMach'] });
    assert.equal(G.jourShopMachs(R).length, 0);
    assert.equal(G.jourBuyMach(R, 'mill'), false);
    R = shop({ rules: ['shift'], extra: ['mill'] });
    const shut = new Set();
    for (let k = 0; k < 12; k++) {
        const now = R.machs.map((_, i) => G.jourShut(R, i));
        assert.equal(now.filter(Boolean).length, 1);
        shut.add(now.indexOf(true));
        run(R, 50);
    }
    assert.equal(shut.size, 2);
    R = shop({ rules: ['noRepeat'] });
    R.stock.wheat = 20;
    assert.ok(G.jourCook(R, 0, 'bread'));
    assert.equal(G.jourCook(R, 0, 'bread'), false);
    R = shop({ rules: ['threeRec'] });
    R.stock.wheat = 20;
    R.recs = ['a', 'b', 'c'];
    assert.equal(G.jourCook(R, 0, 'bread'), false);
    R.recs = ['a', 'b', 'bread'];
    assert.ok(G.jourCook(R, 0, 'bread'));
    R = shop({ rules: ['wear'] });
    R.stock.wheat = 28;
    for (let k = 0; k < 400 && !R.machs[0].broken; k++) {
        R.stock.wheat = 20;
        G.jourCook(R, 0, 'bread');
        G.jourStep(R);
    }
    assert.equal(R.machs[0].n, 10);
    assert.ok(G.jourRepair(R, 0));
    R = shop({ rules: ['twice'] });
    const one = G.jourIng(shop(), 'bread').wheat;
    assert.equal(G.jourIng(R, 'bread').wheat, one * 2);
    R = shop({ rules: ['oneQueue'], extra: ['mill'] });
    R.machs[1].q = Array(G.jourSlots(R)).fill('flour');
    R.stock.wheat = 20;
    assert.equal(G.jourCook(R, 0, 'bread'), false);
});

test('les contraintes de l’argent et de la grange', () => {
    let R = play({ rules: ['debt'] });
    assert.equal(R.debt, 400);
    R.stock.wheat = 100;
    const cash = Math.floor(G.jourSellPrice(R, 'wheat', 100) * 100);
    G.jourSell(R, 'wheat', 100);
    assert.equal(R.money + (400 - R.debt), 1000 + cash);
    assert.equal(400 - R.debt, Math.min(400, Math.floor(cash / 2)));
    R = play({ rules: ['byTen'] });
    R.stock.wheat = 27;
    assert.ok(G.jourSell(R, 'wheat', 27));
    assert.equal(R.stock.wheat, 7);
    assert.equal(G.jourSell(R, 'wheat', 7), false);
    R = play({ rules: ['swing'] });
    const seen = new Set();
    for (let k = 0; k < 20; k++) {
        const p = G.jourSellPrice(R, 'wheat', 1) / ITEMS.wheat.sell;
        assert.ok(p >= 0.5 && p <= 1.5);
        seen.add(p);
        run(R, 30);
    }
    assert.ok(seen.size > 10);
    R = play({ rules: ['spoil'] });
    R.stock.wheat = 100;
    run(R, 30);
    assert.equal(R.stock.wheat, 90);
    R = play({ rules: ['kinds'] });
    for (const id of ['corn', 'onion', 'carrot', 'tomato', 'egg']) R.stock[id] = 1;
    raise(R);
    assert.equal(G.jourHarvestAll(R), 0);
    assert.match(G.jourMsg(R) || '', /cinq sortes|^$/);
    R.stock.egg = 0;
    assert.ok(G.jourHarvestAll(R) > 0);
    R = play({ rules: ['flush'] });
    R.stock.wheat = 9;
    run(R, 300);
    assert.equal(G.jourStock(R), 0);
    R = play({ rules: ['rent'] });
    R.stock.wheat = 50;
    run(R, 30);
    assert.equal(R.money, 990);
});

test('les contraintes du rythme', () => {
    let R = play({ rules: ['night'] });
    let nights = 0;
    for (let k = 0; k < 8; k++) {
        nights += G.jourNight(R);
        run(R, 75);
    }
    assert.equal(nights, 4);
    R = play({ rules: ['lastQ'] });
    raise(R);
    G.jourHarvestAll(R);
    assert.equal(G.jourScore(R), 0);
    raise(R);
    run(R, 440);
    G.jourHarvestAll(R);
    assert.equal(G.jourScore(R), 24);
    R = play({ rules: ['toll'], toll: { id: 'wheat', n: 5 } });
    R.stock.wheat = 7;
    run(R, 150);
    assert.equal(R.stock.wheat, 2);
    assert.match(G.jourNote(R), /partie/);
    assert.equal(R.dur, 600);
    run(R, 150);
    assert.equal(R.dur, 540);
    R = play({ rules: ['pause'] });
    let stops = 0;
    for (let k = 0, was = false; k < 600; k++) {
        const now = G.jourBreak(R);
        if (now && !was) {
            stops++;
            assert.equal(G.jourTap(R, 0), false);
        }
        was = now;
        run(R, 1);
    }
    assert.equal(stops, 7);
    R = play({ rules: ['wait'] });
    assert.ok(G.jourTap(R, 0));
    assert.equal(G.jourTap(R, 1), false);
    run(R, 2);
    assert.ok(G.jourTap(R, 1));
});

test('chaque départ donne ce qu’il promet', () => {
    let R = play({ start: 'one' });
    assert.deepEqual([R.money, R.seeds], [10, { wheat: 1 }]);
    R = play({ start: 'trunk', far: J.JOUR_FAR.slice(0, 6).map(x => x.id || x) });
    assert.equal(G.jourStock(R), 12);
    R = play({ start: 'heir', extra: ['mill', 'bakery', 'dairy'] });
    assert.equal(R.machs.length, 3);
    R = shop({ start: 'oldMach' });
    const slow = G.jourLotTime(R, 'bread', R.machs[0]);
    run(R, 300);
    assert.equal(slow, 2 * G.jourLotTime(R, 'bread', R.machs[0]));
    R = shop({ start: 'loan' });
    R.machs[0].out = { bread: 2 };
    run(R, 300);
    assert.equal(R.machs.length, 0);
    assert.equal(R.stock.bread, 2);
    R = pen({ start: 'pair' });
    assert.equal(R.beasts.length, 4);
    const purse = R.money;
    G.jourFeedAll(R);
    assert.deepEqual([R.hay, R.money], [16, purse]);
    R = play({ start: 'mamie' });
    assert.equal(R.stock.fertilizer, 10);
    for (const g of J.JOUR_GOALS) assert.ok(J.JOUR_TIPS[g.id], g.id);
    R = play({ start: 'helper' });
    R.sel = 'wheat';
    G.jourSowAll(R);
    run(R, 120);
    assert.ok(R.stock.wheat >= 6, 'Théo arrose et récolte');
    R = play({ start: 'safe' });
    run(R, 149);
    const m = R.money;
    run(R, 1);
    assert.equal(R.money, m + 600);
    R = play({ start: 'queue' });
    assert.equal(R.orders.length, 3);
    R = play({ start: 'running' });
    assert.ok(R.plots.some(p => p.id && p.wet) && R.plots.some(p => p.id && !p.wet) && G.jourStock(R) === 10);
});

test('le grand choix : trois lots, et le temps attend', () => {
    const R = play({ start: 'choice', lots: ['coins', 'seeds', 'plots', 'fert', 'mess', 'clerk'] });
    run(R, 50);
    assert.equal(R.t, 0);
    assert.equal(G.jourTap(R, 0), false);
    const money = R.money;
    G.jourChoose(R, 'coins');
    G.jourChoose(R, 'plots');
    G.jourChoose(R, 'plots');
    assert.deepEqual(R.picks, ['coins'], 'un lot se repose');
    G.jourChoose(R, 'plots');
    G.jourChoose(R, 'fert');
    assert.equal(R.choose, null);
    assert.deepEqual([R.money - money, R.plots.length, R.stock.fertilizer], [200, 16, 10]);
    run(R, 5);
    assert.equal(R.t, 5);
    for (const x of J.JOUR_LOTS) {
        const Q = pen({ start: 'choice', extra: ['mill'], lots: J.JOUR_LOTS.map(l => l.id) });
        const was = JSON.stringify({ ...Q, picks: 0, choose: 0 });
        const rest = J.JOUR_LOTS.filter(l => l !== x).slice(0, 2);
        for (const l of [x, ...rest]) assert.ok(G.jourChoose(Q, l.id));
        assert.notEqual(JSON.stringify({ ...Q, picks: 0, choose: 0 }), was);
    }
});

test('chaque événement fait ce qu’il dit', () => {
    const at = (id, R) => {
        R.ev = { id, at: R.t + 1, until: 0, seen: false, item: null };
        run(R, 1);
        assert.ok(R.ev.seen, id);
        return R;
    };
    const p0 = G.jourSellPrice(play(), 'wheat', 1);
    let R = at('rainbow', play());
    raise(R);
    const money = R.money;
    G.jourHarvestAll(R);
    assert.equal(R.money, money + 5 * 2 * ITEMS.wheat.sell);
    R = play();
    G.jourTap(R, 0);
    R.sel = 'corn';
    G.jourTap(R, 1);
    at('wind', R);
    assert.deepEqual([R.plots[0].id, R.plots[1].id], ['corn', 'wheat']);
    R = at('escape', pen());
    assert.ok(G.jourAway(R, R.beasts[0]));
    assert.equal(G.jourFeedAll(R), 1);
    run(R, 70);
    assert.ok(!G.jourAway(R, R.beasts[0]));
    assert.equal(at('birth', pen()).beasts.length, 3);
    R = pen();
    R.beasts.forEach(b => (b.ready = true));
    assert.ok(at('fox', R).beasts.every(b => !b.ready));
    for (const [id, k] of [
        ['fair', 1.5],
        ['school', 2],
    ])
        assert.equal(G.jourSellPrice(at(id, play()), 'wheat', 1), p0 * k, id);
    R = at('bulk', play());
    assert.deepEqual([G.jourSellPrice(R, 'wheat', 19), G.jourSellPrice(R, 'wheat', 20)], [p0, 2 * p0]);
    assert.equal(G.jourSellPrice(at('critic', shop()), 'bread', 1), 2 * G.jourSellPrice(shop(), 'bread', 1));
    assert.equal(G.jourSeedPrice(at('peddler', play()), 'corn'), Math.round(G.jourSeedPrice(play(), 'corn') / 2));
    for (const id of ['buyer', 'granny']) assert.equal(at(id, play()).orders.length, 1);
    R = play({ barter: 'corn' });
    R.stock.wheat = 10;
    assert.deepEqual([at('barter', R).stock.wheat, R.stock.corn], [5, 5]);
    R = at('noWater', play());
    G.jourSowAll(R);
    assert.equal(G.jourWaterAll(R), 0);
    run(R, 61);
    assert.equal(G.jourWaterAll(R), 12);
    assert.equal(G.jourLotTime(at('goldMach', shop()), 'bread'), G.jourLotTime(shop(), 'bread') / 2);
    assert.equal(G.jourStock(at('parcel', play())), 10);
    // la prime
    R = play();
    raise(R);
    at('contest', R);
    const purse = R.money;
    G.jourHarvestAll(R);
    assert.equal(R.money, purse + 200);
    R = play({ bonus: { id: 'wheat', n: 6 } });
    raise(R);
    at('bonus', R);
    G.jourHarvestAll(R);
    assert.equal(R.money, purse + 200);
    R = play();
    raise(R);
    G.jourWaterAll(at('swarm', R));
});

test('les nouveaux buts comptent bien', () => {
    let R = play({ goal: 'exact', n: 1000 + 2 * ITEMS.wheat.sell, list: [] });
    R.stock.wheat = 2;
    G.jourSell(R, 'wheat', 1);
    assert.equal(R.done, false);
    G.jourSell(R, 'wheat', 1);
    assert.ok(R.done, 'la somme pile arrête la partie');
    assert.equal(G.jourMedal(R, 100), 4, 'pile avant les deux tiers : le platine');
    R = play({ goal: 'happy' });
    R.stock.wheat = 50;
    assert.equal(G.jourMood(R, R.orders[0]), 5);
    G.jourServe(R, 0);
    assert.equal(G.jourScore(R), 5);
    run(R, 60);
    assert.ok(G.jourMood(R, R.orders[0]) < 5);
    R = play({ goal: 'deal', list: [] });
    R.stock.wheat = 30;
    G.jourSell(R, 'wheat', 10);
    G.jourSell(R, 'wheat', 20);
    assert.equal(G.jourScore(R), Math.floor(20 * ITEMS.wheat.sell));
    R = play({ goal: 'streak', list: [] });
    raise(R);
    G.jourHarvestAll(R);
    assert.equal(G.jourScore(R), 12);
    run(R, G.jourGrace(R) + 2);
    assert.equal(R.streak, 0);
    assert.equal(G.jourScore(R), 12);
    R = play({ goal: 'ripe', list: [] });
    G.jourTap(R, 0);
    R.sel = 'onion';
    G.jourTap(R, 1);
    G.jourWaterAll(R);
    run(R, 150);
    assert.equal(G.jourScore(R), 2);
    R = play({ goal: 'flock', terrain: 'yard', list: [] });
    const a = G.jourBeastPrice(R, 'chicken');
    G.jourBuyBeast(R, 'chicken');
    assert.ok(G.jourBeastPrice(R, 'chicken') > a);
    assert.equal(G.jourScore(R), 1);
    R = play({ goal: 'taps', n: 20 });
    raise(R);
    G.jourHarvestAll(R);
    assert.ok(R.done);
    assert.equal(G.jourResult(R), 3);
    R = play({ goal: 'frugal', n: 20 });
    raise(R);
    G.jourHarvestAll(R);
    assert.equal(G.jourResult(R), 12);
    assert.equal(G.jourMedal(R, 12), 3);
    R = play({ goal: 'menu', list: ['wheat', 'corn'] });
    R.made.wheat = 1;
    assert.equal(G.jourScore(R), 1);
});

test('l’objectif secret reste caché jusqu’à mi-temps, sauf avec l’indice', () => {
    let x;
    for (let k = 0; !x; k++) {
        const y = G.jourRandom('m10', 1, seeded(900 + k));
        if (y.cfg.goal === 'secret' && y.cfg.start !== 'choice') x = y;
    }
    const R = G.newJour({ ...x.cfg, asks: [] });
    assert.equal(G.jourKnown(R), false);
    assert.ok(x.cfg.trio[x.cfg.real] && x.cfg.trio.length === 3);
    assert.doesNotMatch(G.jourTitle(x.cfg), /undefined/);
    R.hint = true;
    assert.ok(G.jourKnown(R));
    R.hint = false;
    run(R, 300);
    assert.ok(G.jourKnown(R));
});

test('une partie commencée avant la 1.247 se poursuit', () => {
    const m = {};
    setStore({ getItem: k => (k in m ? m[k] : null), setItem: (k, v) => (m[k] = String(v)), removeItem: k => delete m[k] });
    G.loadGame();
    state.jour = null;
    G.jourForget();
    G.jourStart(G.jourFromCode('VVJN-MVRQ-RNU6-SE24'));
    G.jourWrite();
    const p = JSON.parse(m.meuhJour);
    p.v = 1;
    for (const k of ['used', 'hearts', 'sold', 'best', 'relay', 'streak', 'top', 'recs', 'lastG', 'debt', 'extra', 'golden', 'clerk', 'choose', 'picks'])
        delete p.R[k];
    m.meuhJour = JSON.stringify(p);
    G.jourForget();
    T += 1000;
    G.jourSync(true);
    const { R } = G.jourPlay();
    assert.equal(R.t, 1);
    assert.deepEqual([R.extra, R.recs, R.choose], [0, [], null]);
    assert.ok(Number.isFinite(G.jourRoom(R)));
});
