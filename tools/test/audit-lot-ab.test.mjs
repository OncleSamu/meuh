// Tests de non-régression pour l’audit code & performances (Lots A + B).
import test from 'node:test';
import assert from 'node:assert/strict';
import { clock, memStore } from './helpers.mjs';
import { state, fromSave, serializeState, setStore } from '../../src/core/state.js';
import { loadGame } from '../../src/systems/game.js';
import { on, emit } from '../../src/core/bus.js';
import { fmt, formatDuration } from '../../src/core/format.js';
import { esc } from '../../src/ui/dom.js';
import * as G from '../../src/systems/index.js';

function freshFarm(over = {}) {
    setStore(memStore());
    loadGame();
    Object.assign(state, over);
    return state;
}

test('esc() échappe les guillemets simples et doubles contre les injections XSS', () => {
    const out = esc(`<img src="x" onerror='alert(1)'> & "test"`);
    assert.equal(out.includes('<'), false);
    assert.equal(out.includes('>'), false);
    assert.equal(out.includes('"'), false);
    assert.equal(out.includes("'"), false);
    assert.ok(out.includes('&#39;'));
    assert.ok(out.includes('&quot;'));
});

test('fmt() et formatDuration() ne retournent jamais NaN', () => {
    assert.equal(fmt(NaN), '0');
    assert.equal(fmt(Infinity), '∞');
    assert.equal(fmt(-Infinity), '∞');
    assert.equal(formatDuration(NaN), '0 s');
    assert.equal(formatDuration(-5), '0 s');
    assert.equal(formatDuration(Infinity), '0 s');
});

test('earn(), spend() et addXp() ignorent NaN, Infinity et valeurs négatives, et bornent la boucle de renommée', () => {
    freshFarm({ money: 100, level: 100 });
    G.earn(NaN);
    G.earn(Infinity);
    G.earn(-50);
    assert.equal(state.money, 100);

    G.spend(NaN);
    G.spend(-10);
    G.spend(Infinity);
    assert.equal(state.money, 100);

    const prevXp = state.xp;
    G.addXp(NaN);
    G.addXp(-100);
    G.addXp(Infinity);
    assert.equal(state.xp, prevXp);

    // XP géant au niveau 100 : ne boucle pas indéfiniment et garde un state sain
    G.addXp(1e15);
    assert.ok(Number.isFinite(state.xp));
    assert.ok(Number.isFinite(state.renown));
    assert.ok(state.renown <= 50);
});

test('bus.emit() tolère un désabonnement pendant la diffusion', () => {
    const seen = [];
    const off1 = on('__test_evt__', () => {
        seen.push(1);
        off1();
    });
    const off2 = on('__test_evt__', () => seen.push(2));
    emit('__test_evt__');
    off2();
    assert.deepEqual(seen, [1, 2]);
});

test('fromSave() protège contre la pollution de prototype, les valeurs négatives et les slots corrompus', () => {
    const polluted = JSON.parse(
        '{"money":-999,"level":5,"__proto__":{"polluted":true},"inventory":{"__proto__":{"x":1},"wheat":3},"seeds":{},"grid":[null,{"isUnlocked":true}]}',
    );
    const s = fromSave(polluted);
    assert.equal(({}).polluted, undefined);
    assert.equal(s.money, 0);
    assert.equal(s.inventory.wheat, 3);
    assert.equal(s.inventory.feed, 0);
    assert.equal(s.seeds.wheat, 0);
    assert.ok(s.grid[0] && typeof s.grid[0] === 'object');
    assert.equal(s.grid[1].isUnlocked, true);
});

test('serializeState() omet les clés à zéro et fromSave() ne ressuscite pas feed/wheat', () => {
    freshFarm();
    state.inventory.feed = 0;
    state.seeds.wheat = 0;
    state.inventory.carrot = 7;
    const raw = serializeState();
    const parsed = JSON.parse(raw);
    assert.equal('feed' in parsed.inventory, false);
    assert.equal('wheat' in parsed.seeds, false);
    assert.equal(parsed.inventory.carrot, 7);

    const restored = fromSave(parsed);
    assert.equal(restored.inventory.feed, 0);
    assert.equal(restored.seeds.wheat, 0);
    assert.equal(restored.inventory.carrot, 7);
});

test('readCode() rejette null, tableaux, montants NaN et payloads trop gros', async () => {
    await assert.rejects(() => G.readCode('null'));
    await assert.rejects(() => G.readCode('[]'));
    await assert.rejects(() => G.readCode('{"money":"beaucoup"}'));
    await assert.rejects(() => G.readCode('MEUH0:' + 'x'.repeat(6_000_000)));
});

test('buy() valide qty et force qty=1 pour animal, machine et placedeco', () => {
    freshFarm({ money: 100000, level: 20 });
    assert.equal(G.buy('seed', 'wheat', 0), false);
    assert.equal(G.buy('seed', 'wheat', -5), false);
    assert.equal(G.buy('seed', 'wheat', NaN), false);
    const before = state.animals.length;
    assert.equal(G.buy('animal', 'chicken', 5), true);
    assert.equal(state.animals.length, before + 1);
});

test('undoSale() restaure les variétés consommées et se vide lors du reset prestige', () => {
    freshFarm({ money: 1000, level: 30 });
    const vid = 'v_test_wheat';
    state.genetics.vars[vid] = { id: vid, base: 'wheat', name: 'Blé test', g: { taste: 5, l: [1, 0, 0, 0, 0, 0] } };
    state.inventory.wheat = 2;
    G.giveVarRank(vid, 0, 2);
    assert.equal(state.genetics.stock[vid], 2);

    G.sellItem('wheat', 2);
    assert.equal(state.inventory.wheat, 0);
    assert.equal(state.genetics.stock[vid] || 0, 0);

    assert.equal(G.undoSale(), true);
    assert.equal(state.inventory.wheat, 2);
    assert.equal(state.genetics.stock[vid], 2);

    // un reset (prestige) vide la dernière vente annulable
    G.sellItem('wheat', 1);
    assert.ok(G.pendingSale());
    emit('reset');
    assert.equal(G.pendingSale(), null);
});

test('workshop : buyLane2 émet spend, cancelQueued rend la qualité, restartAllMachines ignore counter', () => {
    freshFarm({ money: 500000, level: 40 });
    const spent = [];
    const off = on('spend', n => spent.push(n));
    state.machines.push({ type: 'mill', queue: [], out: {}, startedAt: 0, loop: false, last: 'flour' });
    state.machines.push({ type: 'counter', queue: [], out: {}, startedAt: 0, loop: false, last: 'flour' });
    const mi = state.machines.findIndex(m => m.type === 'mill');
    assert.equal(G.buyLane2(mi), true);
    off();
    assert.ok(spent.length === 1 && spent[0] > 0);

    // annulation d'un lot en file restaure la qualité
    state.inventory.wheat = 6;
    G.addQuality('wheat', 2, 6);
    state.genetics.bestFirst = true;
    assert.equal(G.queueRecipe(mi, 'flour'), true);
    assert.equal(G.queueRecipe(mi, 'flour'), true);
    const qBeforeCancel = G.haveQ('wheat', 2);
    assert.equal(G.cancelQueued(mi, 1), true);
    assert.equal(G.haveQ('wheat', 2), qBeforeCancel + 3);

    // restartAllMachines ne relance jamais counter
    state.machines[mi].queue = [];
    state.machines[mi].startedAt = 0;
    state.inventory.wheat = 10;
    const restarted = G.restartAllMachines();
    assert.equal(restarted, 1);
    const ctr = state.machines.find(m => m.type === 'counter');
    assert.equal(ctr.queue.length, 0);
});

test('cloudLinkToken() renvoie ok:false si le push échoue', async () => {
    const store = memStore();
    setStore(store);
    freshFarm({ money: 500 });
    const origFetch = globalThis.fetch;
    globalThis.fetch = async (url, opts) => {
        if (opts && opts.method === 'PATCH') return { ok: false, status: 500, json: async () => ({}) };
        return { ok: true, status: 200, json: async () => ({ id: 'g1', files: {} }) };
    };
    try {
        const res = await G.cloudLinkToken('ghp_fake_token_123');
        assert.equal(res.ok, false);
    } finally {
        globalThis.fetch = origFetch;
    }
});

test('bookProgress() et bookClaimable() restent cohérents avec le cache après découverte', () => {
    freshFarm({ level: 10 });
    const c0 = G.bookClaimable();
    const p0 = G.bookProgress();
    G.record('wheat', 1);
    G.record('carrot', 1);
    const c1 = G.bookClaimable();
    const p1 = G.bookProgress();
    assert.ok(p1.found >= p0.found);
    assert.ok(c1 >= c0);
});

test('dailyDue() gère correctement le changement de jour calendaire (y compris passage heure d’été)', () => {
    const prevT = clock.t;
    try {
        // 29 mars 2026 : changement d'heure d'été en Europe (journée de 23 h)
        clock.t = Date.UTC(2026, 2, 29, 10, 0, 0);
        freshFarm();
        const d1 = G.dailyDue();
        assert.ok(d1 && d1.streak === 1);
        G.claimDaily();
        assert.equal(G.dailyDue(), null);
        // lendemain : streak passe à 2
        clock.t = Date.UTC(2026, 2, 30, 10, 0, 0);
        const d2 = G.dailyDue();
        assert.ok(d2 && d2.streak === 2);
    } finally {
        clock.t = prevT;
    }
});
