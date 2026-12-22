// 1.236 : Senteurs : composer, couler et démouler une bougie, la lanterne du champ et ses effets, les ambiances, les coffrets.
import test from 'node:test';
import assert from 'node:assert/strict';
import './helpers.mjs';
import { state } from '../../src/core/state.js';
import { setView } from '../../src/core/view.js';
import { now } from '../../src/core/clock.js';
import * as G from '../../src/systems/index.js';
import { ITEMS } from '../../src/data/items.js';
import { FAMILY_IDS } from '../../src/data/perfume.js';
import { VILLAGERS } from '../../src/data/village.js';
import { AMBIANCES, CANDLE, MOULDS, MOMENTS, WAXES, WICKS, noteFamily, SCENT_FX } from '../../src/data/candles.js';
import { ALL_NOTE_IDS } from '../../src/data/perfume.js';

const NOTE = { hesperide: 'lemon', aromatique: 'mint', floral: 'lavender', boise: 'resin', oriental: 'cinnamon', gourmand: 'vanilla', boreal: 'spruce' };
const start = () => {
    G.loadGame();
    setView({ started: false, tab: 'farm' });
    Object.assign(state, { level: 60, money: 1e6, perfume: null });
    for (const id of [...ALL_NOTE_IDS, 'wax', 'honey', 'resin', 'cottonThread', 'linen', 'hempRope']) state.inventory[id] = 500;
    return G.ensureCandles();
};
const compose = (C, fams, o = {}) => Object.assign(C.draft, { mould: 'pilier', wax: 'abeille', wick: 'coton', ...o, layers: fams.map(f => 'n:' + NOTE[f]) });
// coule la bougie au bon moment et la démoule
const cast = (C, fams, o) => {
    compose(C, fams, o);
    const cid = G.startCandle();
    const i = C.moulds.findIndex(m => m && m.cid === cid);
    while (G.mouldPouring(C.moulds[i])) {
        C.moulds[i].t = now() - C.moulds[i].set;
        G.pourLayer(i);
    }
    C.moulds[i].until = now();
    G.unmould(i);
    return C.made[cid];
};
const age = ms => (state.perfume.candles.lamp.since -= ms);

test('les données : chaque essence a une famille, chaque ambiance est une suite différente et possible', () => {
    for (const id of ALL_NOTE_IDS) assert.ok(FAMILY_IDS.includes(noteFamily(id)), id);
    for (const [f, id] of Object.entries(NOTE)) assert.equal(noteFamily(id), f);
    assert.equal(AMBIANCES.length, 12);
    assert.equal(new Set(AMBIANCES.map(a => a.fams.join())).size, 12);
    for (const f of FAMILY_IDS) assert.ok(AMBIANCES.some(a => a.fams.includes(f)) && SCENT_FX[f] && Object.values(MOULDS).some(m => m.like.includes(f)), f);
    for (const x of [...Object.values(WAXES), ...Object.values(WICKS)]) for (const id in x.cost) assert.ok(ITEMS[id], id);
    for (const m of MOMENTS) assert.ok(m.fams.every(f => FAMILY_IDS.includes(f)));
});

test('couler : les ingrédients partent, les couches se versent une à une, trois bougies sortent du moule', () => {
    const C = start();
    compose(C, ['boise', 'gourmand']);
    const cid = G.startCandle();
    assert.equal(state.inventory.wax, 497);
    assert.equal(state.inventory.vanilla, 498);
    const m = C.moulds[0];
    assert.equal(G.pourPhase(m), 'mix');
    m.t = now() - m.set;
    assert.equal(G.pourPhase(m), 'net');
    m.t = now() - m.set * 4;
    assert.equal(G.pourPhase(m), 'line');
    G.pourLayer(0);
    assert.equal(G.mouldPouring(m), false);
    assert.equal(G.unmould(0), false);
    m.until = now();
    assert.ok(G.unmould(0));
    assert.equal(G.candleStock(cid), CANDLE.n);
    assert.deepEqual(C.made[cid].joints, ['line']);
});

test('une couche versée au bon moment ajoute de la valeur, une autre non', () => {
    const C = start();
    const c = cast(C, ['boise', 'gourmand', 'boreal']);
    assert.equal(c.value, Math.round((c.base * 1.12) / 5) * 5);
});

test('les étoiles : moule, accord et ambiance', () => {
    const C = start();
    compose(C, ['boise']);
    assert.equal(G.candlePreview().stars, 2);
    compose(C, ['floral']);
    assert.equal(G.candlePreview().stars, 1);
    compose(C, ['boise', 'gourmand', 'boreal']);
    assert.equal(G.candlePreview().stars, 3);
    compose(C, ['hesperide', 'gourmand']);
    assert.equal(G.candlePreview().stars, 1);
});

test('le nom et le détail d’une ambiance restent cachés jusqu’à la première bougie démoulée', () => {
    const C = start();
    compose(C, ['boise', 'gourmand', 'boreal']);
    assert.doesNotMatch(G.candlePreview().name, /Veillée/);
    const c = cast(C, ['boise', 'gourmand', 'boreal']);
    assert.equal(c.name, 'Veillée d’hiver');
    assert.equal(G.ambCount(), 1);
});

test('la lanterne : l’effet suit la couche qui brûle, puis s’arrête', () => {
    const C = start();
    const c = cast(C, ['hesperide', 'aromatique'], { mould: 'fleur' });
    const before = G.recipeTime('bread');
    assert.ok(G.lightCandle(c.id));
    assert.equal(G.candleStock(c.id), CANDLE.n - 1);
    const pct = 2 * c.stars;
    assert.equal(G.scentFx('hesperide'), pct);
    assert.ok(Math.abs(G.recipeTime('bread') - before / (1 + pct / 100)) < 1e-9);
    assert.equal(G.scentFx('aromatique'), 0);
    age(c.ms / 2 + 1);
    assert.equal(G.scentFx('hesperide'), 0);
    assert.equal(G.scentFx('aromatique'), pct);
    age(c.ms / 2);
    G.lampTick();
    assert.equal(G.lamp(), null);
    assert.equal(G.recipeTime('bread'), before);
});

test('la cire et la mèche changent la durée et la force', () => {
    const C = start();
    assert.equal(cast(C, ['boise'], { wax: 'miel' }).ms, 4.8 * 3600000);
    assert.equal(cast(C, ['boise'], { wick: 'lin' }).ms, 8 * 3600000);
    const c = cast(C, ['hesperide'], { wax: 'resine', wick: 'chanvre' });
    assert.equal(c.ms, 2 * 3600000);
    G.lightCandle(c.id);
    assert.equal(G.scentFx('hesperide'), Math.round(2 * c.stars * 1.65 * 10) / 10);
});

test('éteindre garde le reste, et une bougie entamée se rallume avant une neuve', () => {
    const C = start();
    const c = cast(C, ['floral']);
    G.lightCandle(c.id);
    age(3600000);
    G.lampSwitch(false);
    assert.equal(G.giftScent(), 0);
    assert.ok(Math.abs(G.lampLeft() - 3 * 3600000) < 50);
    G.lampRemove();
    assert.equal(G.lamp(), null);
    G.lightCandle(c.id);
    assert.equal(G.candleStock(c.id), CANDLE.n - 1);
    assert.ok(Math.abs(G.lampLeft() - 3 * 3600000) < 50);
});

test('« Rallumer la même » enchaîne les bougies, jusqu’à la dernière', () => {
    const C = start();
    const c = cast(C, ['floral']);
    G.lightCandle(c.id);
    G.lampAgain();
    age(c.ms * 1.5);
    G.lampTick();
    assert.equal(G.candleStock(c.id), CANDLE.n - 2);
    assert.ok(Math.abs(G.lampLeft() - c.ms / 2) < 50);
    age(c.ms * 3);
    G.lampTick();
    assert.equal(G.lamp(), null);
    assert.equal(G.candleStock(c.id), 0);
});

test('pendant une absence, l’effet compte pour sa part du temps', () => {
    const C = start();
    const c = cast(C, ['hesperide', 'aromatique']);
    G.lightCandle(c.id);
    age(c.ms);
    G.lampSpan(now() - 2 * c.ms, now());
    assert.ok(Math.abs(G.scentFx('hesperide') - (2 * c.stars) / 4) < 0.01);
    G.lampSpanEnd();
    state.lastSaved = now() - 2 * c.ms;
    assert.ok(G.offlineProgress());
    assert.equal(G.lamp(), null);
});

test('les ambiances agissent : fournée de nuit, câlins, bûcheron une seule fois', () => {
    const C = start();
    const n = G.nbExtra(8);
    G.lightCandle(cast(C, ['boise', 'gourmand', 'boreal']).id);
    assert.equal(G.nbExtra(8), n + 1);
    G.lightCandle(cast(C, ['boise', 'boreal', 'aromatique']).id);
    assert.equal(G.nbExtra(8), n);
    assert.equal(G.ambOnce('cabane'), true);
    assert.equal(G.ambOnce('cabane'), false);
});

test('les paliers des ambiances : 3, 7 puis 12 avec un ruban', () => {
    const C = start();
    const r = state.prestige.rubans;
    assert.equal(G.claimAmbTier(), false);
    AMBIANCES.forEach(a => (C.amb[a.id] = true));
    while (G.claimAmbTier());
    assert.equal(C.tiers, 3);
    assert.equal(state.prestige.rubans, r + 1);
});

test('vendre, offrir et livrer une bougie', () => {
    const C = start();
    const c = cast(C, ['boise', 'boreal']);
    const p = G.candlePrice(c.id);
    const m = state.money;
    assert.equal(G.sellCandle(c.id, 1), p);
    assert.equal(state.money, m + p);
    assert.ok(G.candlePrice(c.id) < p);
    const vid = Object.keys(VILLAGERS).find(v => state.villagers[v]);
    state.villagers[vid].giftDay = 0;
    assert.ok(G.giftCandle(vid, c.id));
    assert.equal(G.giftCandle(vid, c.id), false);
    C.orders = [{ id: 'x', vid, moment: 'feu', minStars: 1, qty: 1 }];
    assert.equal(G.candleOrdersReady(), 1);
    assert.ok(G.deliverCandleOrder('x'));
    assert.equal(G.candleStock(c.id), 0);
});

test('un coffret vend la bougie et un parfum de la même famille, 20 % plus cher', () => {
    const C = start();
    const c = cast(C, ['floral']);
    assert.equal(G.candleDuo(c.id), null);
    const P = state.perfume;
    P.creations.p1 = { id: 'p1', name: 'Test', family: 'floral', stars: 2, value: 1000, made: 3, color: '#d972a6', conc: 'fraiche' };
    P.stock.p1 = 2;
    const duo = G.candleDuo(c.id),
        want = G.candlePrice(c.id) + G.perfumePrice('p1') + duo.bonus,
        m = state.money;
    assert.ok(G.sellDuo(c.id));
    assert.equal(state.money, m + want);
    assert.equal(P.stock.p1, 1);
});

test('un parfum maison peut parfumer une couche : un flacon part', () => {
    const C = start();
    state.perfume.creations.p1 = { id: 'p1', name: 'Brise', family: 'floral', stars: 3, value: 1000, made: 3, color: '#d972a6' };
    state.perfume.stock.p1 = 1;
    Object.assign(C.draft, { mould: 'fleur', wax: 'abeille', wick: 'coton', layers: ['p:p1'] });
    assert.equal(G.candlePreview().stars, 3);
    assert.ok(G.startCandle());
    assert.equal(state.perfume.stock.p1, 0);
    assert.equal(G.candlePreview().miss.length, 1);
});

test('une bougie de la Savonnerie brûle pour le décor, sans effet', () => {
    start();
    state.inventory.candle = 1;
    assert.ok(G.lightPlain('candle'));
    assert.equal(state.inventory.candle, 0);
    assert.ok(G.lampOn());
    for (const f of FAMILY_IDS) assert.equal(G.scentFx(f), 0);
});

test('une nouvelle ferme garde les recettes et les ambiances, pas le stock ni la bougie allumée', () => {
    const C = start();
    const c = cast(C, ['boise', 'gourmand', 'boreal']);
    G.lightCandle(c.id);
    state.stats.prestiges = (state.stats.prestiges || 0) + 1;
    const D = G.ensureCandles();
    assert.equal(G.candleStock(c.id), 0);
    assert.equal(D.lamp, null);
    assert.ok(D.made[c.id] && D.amb.veillee);
});
