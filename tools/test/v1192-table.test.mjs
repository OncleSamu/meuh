// 1.192 : La Table d'hôtes — menus complets, accords Cave/Brasserie/Confiserie/Épicerie,
// Thèmes du jour adaptés aux contrées, Souhait d'honneur, service hors-ligne et Livre d'Or aux 5 Toques.
import test from 'node:test';
import assert from 'node:assert/strict';
import { clock } from './helpers.mjs';
import { state } from '../../src/core/state.js';
import { setView } from '../../src/core/view.js';
import * as G from '../../src/systems/index.js';
import { PROJECTS } from '../../src/data/village.js';
import { TABLE_LVL, TABLE_SLOTS, TABLE_THEMES, TABLE_TOQUES, TABLE_MACHINE_REGION } from '../../src/data/table.js';
import { sprite } from '../../src/art/index.js';
import { ITEMS } from '../../src/data/items.js';
import { RECIPES } from '../../src/data/machines.js';

function bootTable(lvl = 80) {
    G.loadGame();
    state.level = lvl;
    state.money = 5e6;
    state.barn.lvl = 60;
    for (const p of Object.values(PROJECTS)) state.projects[p.id] = { given: {}, done: true };
    state.machines.push(G.newMachine('counter'));
    setView({ started: true, tab: 'machines', sub: 'counter', hidden: false });
    G.ensureCounter();
    return G.ensureTable();
}

test('données & icônes Table d’hôtes cohérentes', () => {
    assert.equal(TABLE_SLOTS.length, 5);
    assert.equal(TABLE_THEMES.length, 6);
    assert.equal(TABLE_TOQUES.length, 5);
    assert.equal(TABLE_TOQUES.find(m => m.n === 4).ruban, 1, '4e Toque accorde 1 Ruban de Prestige');
    assert.ok(sprite('ui', 'tableHotes'), 'icône tableHotes');
    assert.ok(sprite('ui', 'toque'), 'icône toque');
});

test('ouverture niveau 38 + Comptoir et thèmes restreints aux contrées ouvertes', () => {
    G.loadGame();
    state.level = TABLE_LVL - 1;
    state.machines.push(G.newMachine('counter'));
    assert.equal(G.tableOpen(), false, 'fermée avant le niveau 38');
    state.level = TABLE_LVL;
    assert.equal(G.tableOpen(), true, 'ouverte au niveau 38 avec le Comptoir');
    // Sans contrées ouvertes, le thème du jour reste toujours dans la vallée ou la mer
    const th = G.tableTheme();
    assert.ok(!th.region, `thème sans région verrouillée (${th.id})`);
});

test('candidats excluent les produits non gastronomiques et intègrent Cave, Brasserie, Confiserie & Épicerie', () => {
    bootTable(85);
    state.inventory.paint = 5;
    state.inventory.ration = 5;
    state.inventory.salad = 3;
    state.inventory.ratatouille = 3;
    state.inventory.pie = 3;
    state.inventory.redWine = 3;

    // Bouteille vieillie en Cave (réserve)
    G.ensureCave();
    state.cave.reserve.push({ uid: 991, id: 'redWine', n: 2, rank: 3, q: 2 });

    // Confiserie maison en stock
    G.ensureConf();
    state.confiserie.creations.cf_test = { id: 'cf_test', name: 'Pralines royales', stars: 3, value: 900 };
    state.confiserie.stock.cf_test = 2;

    // Épicerie fine en stock
    G.ensureEpicerie();
    state.epicerie.creations.ep_test = { id: 'ep_test', name: 'Fleur de sel truffée', stars: 3, cuvee: true, value: 850 };
    state.epicerie.stock.ep_test = 2;

    const starters = G.tableCandidates('starter');
    assert.ok(starters.some(x => x.id === 'salad'), 'salade en Entrée');
    assert.ok(!starters.some(x => x.id === 'paint' || x.id === 'ration'), 'peinture/ration exclues');

    const desserts = G.tableCandidates('dessert');
    assert.ok(desserts.some(x => x.ref === 'conf:cf_test'), 'Confiserie proposée en Dessert');

    const drinks = G.tableCandidates('drink');
    assert.ok(drinks.some(x => x.ref === 'cave:991'), 'bouteille de Cave proposée en Boisson');

    const spices = G.tableCandidates('spice');
    assert.ok(spices.some(x => x.ref === 'ep:ep_test'), 'Épicerie fine proposée en Touche');
});

test('Meilleur accord auto, lancement, consommation exacte (1 unité), progression hors-ligne et encaissement', () => {
    const T = bootTable(85);
    state.inventory.salad = 2;
    state.inventory.ratatouille = 2;
    state.inventory.pie = 2;
    state.inventory.greenTea = 2;

    G.ensureCave();
    state.cave.reserve.push({ uid: 777, id: 'redWine', n: 1, rank: 3, q: 2 });
    G.ensureEpicerie();
    state.epicerie.creations.ep1 = { id: 'ep1', name: 'Huile basilic', stars: 3, value: 600 };
    state.epicerie.stock.ep1 = 1;

    const picked = G.tableAutoCompose();
    assert.ok(picked >= 3, 'au moins Entrée, Plat et Dessert choisis');
    const pv = G.tablePreview();
    assert.equal(pv.ready, true);
    assert.ok(pv.toques >= 3 && pv.toques <= 5, `note entre 3 et 5 Toques (${pv.toques})`);
    assert.ok(pv.coins > 0, 'gain estimé positif');

    assert.equal(G.tableStart(), true);
    assert.ok(T.active, 'service actif lancé');
    assert.equal(state.inventory.salad, 1, '1 seule unité consommée');
    assert.equal(state.inventory.ratatouille, 1);
    assert.equal(state.inventory.pie, 1);
    assert.equal(state.epicerie.stock.ep1, 0, 'touche Épicerie consommée');
    assert.equal(state.cave.reserve.find(l => l.uid === 777), undefined, 'dernière bouteille de réserve retirée proprement');

    // Fin hors-ligne
    clock.t += T.active.dur * 1000 + 5000;
    assert.equal(G.tableOffline(), 1, 'service prêt après absence');
    assert.ok(T.ready && !T.active);
    assert.ok(G.tableWaiting() >= 1);

    const inc0 = state.income.counter || 0;
    const ren0 = G.renomPts();
    const res = G.tableCollect();
    assert.ok(res);
    assert.equal(state.income.counter - inc0, res.coins, 'paiement versé');
    assert.ok(G.renomPts() >= ren0 + 1, 'Renom gagné');
    assert.equal(T.total, 1);
    assert.equal(T.history.length, 1);
    assert.ok(T.pts >= res.toques);
});

test('synergie dépendance Domaine La table d’hôtes et 5 Toques du Livre d’Or (Ruban de Prestige à la 4e Toque)', () => {
    const T = bootTable(90);
    const dur0 = G.tableDuration();
    const max0 = G.tableDailyMax();
    const g0 = G.tableGuestsCount();

    state.estate = state.estate || { works: {} };
    state.estate.works = state.estate.works || {};
    state.estate.works.table = 3;

    assert.ok(G.tableDuration() < dur0, 'dépendance Domaine accélère les services');
    assert.equal(G.tableDailyMax(), max0 + 1, '+1 service/jour dès niv. 2');
    assert.equal(G.tableGuestsCount(), g0 + 1, '+1 convive dès niv. 1');

    // Réclamation des 4 premières Toques -> +1 Ruban de Prestige + bonus permanent +40 %
    T.pts = 80;
    assert.equal(G.tableToqueClaimableCount(), 4);
    const rub0 = (state.prestige && state.prestige.rubans) || 0;
    assert.equal(G.tableClaimToque(1), true);
    assert.equal(G.tableClaimToque(1), false);
    assert.equal(G.tableClaimToque(2), true);
    assert.equal(G.tableClaimToque(3), true);
    assert.equal(G.tableClaimToque(4), true);
    assert.equal(state.prestige.rubans, rub0 + 1, '+1 Ruban de Prestige à la 4e Toque');
    assert.equal(G.tableToquesPermBonus(), 0.4, '+40 % bonus permanent à la 4e Toque');
    assert.equal(G.tableToqueLevel(), 4);
});

test('1.278 : les plats des contrées comptent pour leur contrée, thèmes compris', () => {
    bootTable(100);
    const plats = {
        oasis: ['harissa', 'vegTajine', 'halva', 'dateTea'],
        nord: ['smokedArcticCod', 'salmonSoup', 'karelianPie', 'spruceTea'],
        asie: ['shiitakeBao', 'shiitakeNoodles', 'yuzuMochi', 'yuzuTea'],
    };
    for (const [reg, ids] of Object.entries(plats)) for (const id of ids) {
        assert.ok(ITEMS[id], id);
        assert.equal(G.itemRegion(id), reg, id);
    }
    for (const [m, reg] of Object.entries(TABLE_MACHINE_REGION)) for (const r of Object.values(RECIPES)) if (r.machine === m) assert.equal(G.itemRegion(r.id), reg, r.id);
    assert.equal(G.itemRegion('pie'), 'valley');
    assert.equal(G.itemRegion('unagiSushi'), 'asie', 'l’anguille passe avant le sésame');
    for (const id of ['shiitakeBao', 'shiitakeNoodles', 'yuzuMochi']) state.inventory[id] = 5;
    while (G.tableTheme().id !== 'asie') clock.t += 86400000;
    const pv = G.tablePreview({ starter: 'item:shiitakeBao', main: 'item:shiitakeNoodles', dessert: 'item:yuzuMochi' });
    assert.ok(pv.themeHit, 'un menu d’Asie réussit le thème Asie');
    assert.ok(pv.tags.some(t => t.id === 'terroir'), 'et fait un accord de terroir');
});

test('1.278 : « Meilleur accord » trouve le menu qui rapporte le plus, chaque jour, et laisse ce qui est verrouillé', () => {
    bootTable(100);
    const ids = ['salad', 'smokedArcticCod', 'shiitakeBao', 'ratatouille', 'salmonSoup', 'shiitakeNoodles', 'grilledSardines', 'pie', 'halva', 'yuzuMochi', 'greenTea', 'dateTea'];
    for (const id in state.inventory) state.inventory[id] = 0;
    for (const id of ids) state.inventory[id] = 40;
    for (let d = 0; d < 6; d++) {
        clock.t += 86400000;
        G.tableAutoCompose();
        const got = G.tablePreview().coins;
        let best = 0;
        for (const a of G.tableCandidates('starter'))
            for (const b of G.tableCandidates('main'))
                for (const c of G.tableCandidates('dessert'))
                    for (const k of G.tableCandidates('drink')) best = Math.max(best, G.tablePreview({ starter: a.ref, main: b.ref, dessert: c.ref, drink: k.ref }).coins);
        assert.ok(best > 0);
        assert.equal(got, best, G.tableTheme().id);
    }
    const first = G.ensureTable().draft.main.slice(5);
    G.toggleLock(first);
    assert.ok(G.isLocked(first));
    G.tableAutoCompose();
    assert.notEqual(G.ensureTable().draft.main, 'item:' + first);
    G.toggleLock(first);
});
