// 1.190 : Production 2.0, Vie de Famille 2.0 & Camping 2.0 — tests complets.
import test from 'node:test';
import assert from 'node:assert/strict';
import './helpers.mjs';
import { state } from '../../src/core/state.js';
import { setClock } from '../../src/core/clock.js';
import { setView } from '../../src/core/view.js';
import { MACHINES } from '../../src/data/machines.js';
import { FOYER, TASKS, OUTINGS, FAMILY_MILESTONES } from '../../src/data/family.js';
import { CAMP_UPGRADES, CAMP_EVENTS, CAMPFIRE_WAIT, CAMPFIRE_WAIT_FAST, CRAFT_SOUVENIRS } from '../../src/data/camping.js';
import * as G from '../../src/systems/index.js';
import { MACHINE_CATS } from '../../src/ui/views/workshop.js';

let T = Date.UTC(2026, 11, 3, 12, 0, 0);

function seedWorld() {
    T = Date.UTC(2026, 11, 3, 12, 0, 0);
    setClock(() => T);
    G.loadGame();
    setView({ started: false, tab: 'machines', hidden: false });
    state.level = 80;
    state.money = 1e9;
    state.day = 30;
    for (const k of ['wheat', 'flour', 'milk', 'egg', 'wood', 'plank', 'stone', 'beam', 'nail', 'wool', 'tools', 'soup', 'omelette', 'quiche', 'cider', 'bread', 'spongeCake', 'flowerPot', 'amethystRing', 'apple', 'cookies']) {
        state.inventory[k] = 2000;
    }
    state.projects = state.projects || {};
    for (const p of ['ferry', 'oasisWell', 'northStove', 'asiaSluice']) state.projects[p] = { done: true };
}

test('v1.190 Production 2.0 — couverture des 50 machines, favoris, lot ×3, relance & wantedCounts', () => {
    seedWorld();
    try {
        // 1. Toutes les machines de production (51 - counter = 50) appartiennent à exactement une catégorie
        const prodTypes = Object.keys(MACHINES).filter(k => k !== 'counter');
        for (const k of prodTypes) {
            const matches = Object.entries(MACHINE_CATS).filter(([, s]) => s.has(k));
            assert.equal(matches.length, 1, `machine ${k} classée dans exactement 1 famille`);
        }

        // 2. Favoris, queueBatch ×3 & restartableCount
        state.machines = [G.newMachine('mill'), G.newMachine('bakery')];
        assert.equal(G.toggleMachineFav(0), true);
        assert.equal(state.machines[0].fav, true);
        assert.equal(G.toggleMachineFav(0), false);
        assert.equal(state.machines[0].fav, false);

        const qn = G.queueBatch(0, 'flour', 3);
        assert.equal(qn, 3, 'queueBatch ×3 ajoute 3 lots dans la file');
        assert.equal(state.machines[0].queue.length, 3);

        // Machine à l'arrêt avec m.last faisable compte dans restartableCount
        state.machines[1].last = 'bread';
        assert.equal(G.restartableCount(), 1);

        // 3. wantedCounts inclut le Camping et le Comptoir
        G.buildCamp();
        const g = G.newGuest(T, 12345, { plain: true });
        const wantedItem = g.wants[0].item;
        state.inventory[wantedItem] = 0;
        const wc = G.wantedCounts();
        assert.ok(wc.get(wantedItem) >= 1, 'wantedCounts inclut les envies du Camping');
        assert.ok(G.wantedItems().has(wantedItem));
    } finally {
        setClock(() => Date.now());
    }
});

test('v1.190 Vie de Famille 2.0 — Véranda, Grande Cuisine (Repas de fête), 3 nouveaux postes, Tout choyer, Sorties & Album', () => {
    seedWorld();
    try {
        assert.ok(FOYER.some(r => r.id === 'veranda'));
        assert.ok(FOYER.some(r => r.id === 'kitchen'));
        for (const id of ['creations', 'cave', 'voyages']) assert.ok(TASKS.some(t => t.id === id), `tâche ${id}`);

        // Marier directement via state + build rooms
        const F = G.ensureFamily();
        F.spouse = 'gaspard';
        F.wedDay = 1;
        F.aff = 60;
        F.affAt = T;
        F.wordAt = 0;
        F.basketAt = 0;
        assert.equal(G.buildRoom('veranda'), true);
        assert.equal(G.buildRoom('kitchen'), true);

        // 1. La Véranda ajoute au moins 1 produit rare au panier et ralentit la baisse de tendresse
        const basket = G.takeBasket();
        assert.ok(basket && Object.keys(basket).length >= 1);
        const affBefore = G.affection();
        T += 24 * 3600 * 1000;
        const affAfter = G.affection();
        assert.ok(affBefore - affAfter <= 10, `Véranda réduit l’érosion de tendresse (${affBefore} -> ${affAfter})`);

        // 2. La Grande Cuisine : Repas de fête avec 1 création Brasserie → boost speedMult() +15 %
        const B = G.ensureBrew();
        B.beers.b1 = { id: 'b1', name: 'Bière Dorée', malt: 'pale', hop: 1, ings: [['honey', 1]], stars: 3, value: 400, made: 6 };
        B.stock.b1 = 2;
        const baseSpeed = G.speedMult();
        assert.equal(G.mealFeastCan(), true);
        assert.equal(G.familyMeal(null, true), true);
        assert.equal(B.stock.b1, 1, '1 création consommée par le Repas de fête');
        assert.ok(G.speedMult() > baseSpeed * 1.14, 'speedMult augmenté par l’élan familial');
        assert.ok(G.familyFeastLeft() > 0);

        // 3. Nouveaux postes ados/adultes : creations, cave, voyages accélèrent réellement leurs systèmes
        F.kids.push({
            id: 'k1',
            name: 'Louise',
            girl: true,
            born: T - 300 * 3600000,
            bornDay: 1,
            at: T,
            grow: 240,
            joy: 90,
            care: {},
            find: 0,
            task: 'field',
            look: 'h1',
        });
        const caveBefore = G.caveStep('redWine');
        const vivBefore = G.vivierCycleMs();
        assert.equal(G.setTask('k1', 'cave'), true);
        assert.ok(G.caveStep('redWine') < caveBefore, 'poste Cave & Verger accélère la cave');
        assert.equal(G.setTask('k1', 'voyages'), true);
        assert.ok(G.vivierCycleMs() < vivBefore, 'poste Contrées & Pêche accélère le vivier');
        assert.equal(G.setTask('k1', 'creations'), true);
        assert.ok(G.kidFx('creations') > 1, 'poste Aux créations actif');

        // 4. Tout choyer en 1 clic
        F.wordAt = 0;
        F.aff = 70;
        F.affAt = T;
        F.basketAt = 0;
        F.kids[0].joy = 70;
        F.kids[0].care = {};
        const count = G.careAllFamilyCount();
        assert.ok(count >= 3, `au moins 3 gestes gratuits prêts (${count})`);
        const done = G.careAllFamily();
        assert.equal(done, count);
        assert.equal(G.careAllFamilyCount(), 0);

        // 5. Sorties en famille (toutes les 5 destinations ouvertes)
        assert.equal(G.outingsOpen().length, OUTINGS.length);
        assert.equal(G.outingCan('asie'), true);
        const got = G.goOuting('asie');
        assert.ok(got && Object.keys(got).length >= 1);
        assert.equal(G.outingCan('asie'), false, 'cooldown actif après sortie');
        assert.ok(G.familyAlbum().some(e => e.title.includes('Asie')), 'sortie inscrite dans l’Album de famille');

        // 6. Jalons de l’Album de famille réclamables
        assert.equal(FAMILY_MILESTONES.length, 6);
        assert.equal(G.milestoneClaimable('wed'), true);
        const mBefore = state.money;
        assert.equal(G.claimMilestone('wed'), true);
        assert.ok(state.money > mBefore);
        assert.equal(G.claimMilestone('wed'), false, 'réclamable une seule fois');
    } finally {
        setClock(() => Date.now());
    }
});

test('v1.190 Camping 2.0 — Tout vendre, Tout ramasser, Souvenir artisanal, Veillées au Feu de Camp & 3 aménagements', () => {
    seedWorld();
    try {
        assert.equal(CAMP_EVENTS.length, 7);
        for (const id of ['chalets', 'brasero', 'terroirs']) assert.ok(CAMP_UPGRADES[id], `aménagement ${id}`);

        G.buildCamp();
        assert.equal(G.buyUp('shop'), true);

        // 1. Tout vendre + Souvenir artisanal
        const g = G.newGuest(T, 99999, { star: 0 });
        assert.ok(g.craft && CRAFT_SOUVENIRS[g.craft], 'campeur remarquable reçoit un souhait Souvenir artisanal');
        for (const w of g.wants) state.inventory[w.item] = 50;
        // Injecter la qualité argent pour remarquable
        state.quality = state.quality || {};
        for (const w of g.wants) state.quality[w.item] = { s: 50, g: 0, p: 0, d: 0 };
        const soldN = G.sellAllTo(0);
        assert.equal(soldN, g.wants.length, 'sellAllTo vend toutes les envies en 1 clic');

        // Créer une création du bon atelier pour le Souvenir artisanal
        if (g.craft === 'brew') {
            const B = G.ensureBrew();
            B.beers.b2 = { id: 'b2', name: 'Cidre Royal', value: 500 };
            B.stock.b2 = 2;
        } else if (g.craft === 'epicerie') {
            const E = G.ensureEpicerie();
            E.creations.e2 = { id: 'e2', name: 'Sel Fumé', value: 500 };
            E.stock.e2 = 2;
        } else if (g.craft === 'confiserie') {
            const C = G.ensureConf();
            C.creations.c2 = { id: 'c2', name: 'Truffe Noire', value: 500 };
            C.stock.c2 = 2;
        } else {
            const P = G.ensurePerfume();
            P.creations.p2 = { id: 'p2', name: 'Brise d’Été', value: 500 };
            P.stock.p2 = 2;
        }
        const repBefore = G.campRep();
        assert.equal(G.canSellCraft(g), true);
        assert.equal(G.sellCraftTo(0), true);
        assert.equal(G.campRep(), repBefore + 2);
        assert.equal(G.canSellCraft(g), false);

        // 2. Veillée au Feu de Camp (Contes & Cidre + visite enfant marié + Brasero)
        const F = G.ensureFamily();
        F.kids.push({ id: 'k2', name: 'Arthur', girl: false, born: T - 300 * 3600000, grow: 240, joy: 90, care: {}, spouse: { name: 'Lola', look: 'h2' } });
        state.camping.res = [{ id: 1, name: 'Hector', job: 'boulanger', fr: 20, likes: ['bread'], loved: 'bread', bk: 0, stories: [] }];
        const leaveBefore = g.leave;
        const repBeforeFire = G.campRep();
        assert.equal(G.campfireWait(), CAMPFIRE_WAIT);
        assert.equal(G.campfireCan('contes'), true);
        assert.equal(G.runCampfire('contes'), true);
        assert.ok(g.leave > leaveBefore, 'Contes & Cidre prolonge le séjour des campeurs');
        assert.ok(state.camping.res[0].fr >= 35, 'la veillée monte l’amitié des résidents');
        assert.equal(G.campRep(), repBeforeFire + 3 + 2, '+3 réputation + 2 visite familiale');

        // 3. Brasero réduit le cooldown à 8 h & Comptoir des Terroirs double le plafond caisse (16 h)
        const cap8 = G.tillCap();
        assert.equal(G.buyUp('brasero'), true);
        assert.equal(G.campfireWait(), CAMPFIRE_WAIT_FAST);
        assert.equal(G.buyUp('terroirs'), true);
        assert.ok(G.tillCap() >= cap8 * 2, 'Comptoir des Terroirs double au moins le plafond de la caisse');
        assert.equal(G.buyUp('chalets'), true);

        // 4. Tout ramasser au camping (caisse + panier résident)
        T += 4 * 3600000;
        G.campTick();
        assert.ok(G.campCollectCount() >= 2, 'caisse + panier résident prêts');
        assert.ok(G.collectAllCamp() >= 2);
        assert.equal(G.campCollectCount(), 0);
    } finally {
        setClock(() => Date.now());
    }
});
