// 1.196 : Armand accepte les variétés génétiques et les créations des 5 ateliers artisanaux.
import test from 'node:test';
import assert from 'node:assert/strict';
import './helpers.mjs';
import { state } from '../../src/core/state.js';
import { setClock } from '../../src/core/clock.js';
import * as G from '../../src/systems/index.js';
import { ARMAND } from '../../src/data/commerce.js';

const BASE_TIME = Math.floor(Date.UTC(2026, 9, 12) / ARMAND.every) * ARMAND.every;

function setupVisit(lvl = 40) {
    G.loadGame();
    state.level = lvl;
    state.tutorial.done = true;
    state.settings.reserve = true;
    state.armand = null;
    state.estate = state.estate || {};
    state.estate.armand = 3; // 4 places disponibles
    setClock(() => BASE_TIME + 1000);
    G.armandTick();
}

function seedVariety(id = 'v1', base = 'tomato', fixed = true) {
    state.genetics = state.genetics || { vars: {}, stock: {}, q: {}, races: {}, rv: {} };
    state.genetics.vars[id] = {
        id,
        base,
        name: 'Tomate Écarlate',
        fixed,
        gen: 3,
        g: {
            form: base,
            t: {
                sweet: [[6, 1], [6, 1]],
                tart: [[3, 1], [3, 1]],
                aroma: [[5, 1], [5, 1]],
                spice: [[1, 1], [1, 1]],
                crisp: [[4, 1], [4, 1]],
            },
            l: {
                size: [[1, 1], [1, 1]],
                color: [[2, 1], [2, 1]],
                pattern: [[0, 1], [0, 1]],
            },
            halo: true,
        },
    };
    state.genetics.stock[id] = 30;
    state.genetics.q = state.genetics.q || {};
    state.genetics.q[id] = { s: 4, g: 12, p: 2, d: 0 };
    state.inventory[base] = 35;
    state.quality[base] = { s: 4, g: 12, p: 2, d: 0 };
    return 'var:' + id;
}

function seedAllWorkshops() {
    state.brew = {
        beers: { b1: { id: 'b1', name: 'Abbaye Dorée', malt: 'barley', stars: 4, value: 900, made: 10 } },
        stock: { b1: 20 },
        q: { b1: { s: 2, g: 8, p: 1, d: 0 } },
        vats: [],
        demand: {},
        fav: {},
    };
    state.fromagerie = {
        creations: { f1: { id: 'f1', name: 'Comté des Cimes', milk: 'cow', rind: 'washed', hearts: ['truffle'], shape: 'meule', stars: 5, value: 3200, made: 6 } },
        stock: { f1: 20 },
        q: { f1: { s: 1, g: 9, p: 2, d: 1 } },
        shelves: [],
        demand: {},
    };
    state.epicerie = {
        creations: { e1: { id: 'e1', name: 'Huile aux Cèpes', kind: 'oil', base: 'oliveOil', vessel: 'cruet', ings: ['truffle'], stars: 4, value: 2100, made: 8 } },
        stock: { e1: 20 },
        q: { e1: { s: 2, g: 6, p: 0, d: 0 } },
        jars: [],
        demand: {},
    };
    state.confiserie = {
        creations: { c1: { id: 'c1', name: 'Praline Royale', kind: 'choco', base: 'cocoa', mold: 'ballotin', ings: ['hazelnut'], stars: 4, value: 1800, made: 8 } },
        stock: { c1: 20 },
        q: { c1: { s: 3, g: 7, p: 0, d: 0 } },
        kettles: [],
        demand: {},
    };
    state.perfume = {
        creations: { p1: { id: 'p1', name: 'Brume d’Oranger', head: 'orange', heart: 'rose', base: 'vanilla', method: 'enfleurage', conc: 'extrait', bottle: 'teardrop', cap: 'gold', stars: 5, value: 5500, made: 4 } },
        stock: { p1: 20 },
        q: { p1: { s: 1, g: 10, p: 1, d: 0 } },
        vats: [],
        demand: {},
    };
    return ['brew:b1', 'fromage:f1', 'epicerie:e1', 'conf:c1', 'perfume:p1'];
}

test('1.196 : variété génétique chez Armand — sélection, humeur or, réserve marché, livraison et fidélité', () => {
    try {
        setupVisit(35);
        const ref = seedVariety('v1', 'tomato', true);
        assert.ok(G.armandCandidates().includes(ref), 'la variété apparaît dans les candidats');
        const info = G.armandInfo(ref);
        assert.equal(info.kind, 'var');
        assert.equal(info.group, 'gen');
        assert.equal(info.name, 'Tomate Écarlate');
        assert.equal(G.armandStock(ref), 30);

        assert.ok(G.setFlagship(ref, 0));
        const o = G.armandOrder(0);
        assert.ok(o && o.id === ref);
        assert.ok(o.qty >= 6 && o.qty <= 400, `quantité variété raisonnable : ${o.qty}`);

        // Dialogue spécifique génétique
        const line = G.armandSay(0);
        assert.ok(line.length > 10);

        // Réduire la quantité pour tester une livraison complète avec nos 30 unités
        o.qty = 20;
        delete o.mood;
        // 14 unités or+ (12 g + 2 p) >= qty / 2 (10) -> bonus d'humeur or (+10)
        assert.equal(G.armandMood(0), ARMAND.talk.mood + ARMAND.talk.goldMood);

        assert.equal(G.armandTalk(0, 'yes'), 'yes');
        // Planificateur ne planifie pas une variété génétique
        assert.equal(G.canPlanOrder('armand', 0), false);
        // Marché réserve la plante de base (tomato)
        assert.ok(G.reservedQty('tomato') >= 20, 'le marché réserve le stock de base');

        const moneyBefore = state.money;
        assert.ok(G.deliverArmand(null, 0, 10));
        assert.equal(o.got, 10);
        assert.equal(state.genetics.stock.v1, 20);
        assert.equal(state.inventory.tomato, 25);
        assert.ok(state.money > moneyBefore);
        // Les 12 unités ordinaires partent d'abord, donc les 12 or et 2 platine sont préservés
        assert.equal(state.genetics.q.v1.g, 12);
        assert.equal(state.genetics.q.v1.p, 2);

        // Livrer le reste (10 unités) -> commande terminée + fidélité +1
        assert.ok(G.deliverArmand(null, 0));
        assert.ok(o.done);
        assert.equal(state.genetics.stock.v1, 10);
        assert.equal(state.inventory.tomato, 15);
        assert.equal(G.armandFid(ref), 1);
    } finally {
        setClock(() => Date.now());
    }
});

test('1.196 : les 5 ateliers de créations chez Armand — candidats, quantités, négociation et livraison', () => {
    try {
        setupVisit(45);
        const refs = seedAllWorkshops();
        const cands = G.armandCandidates();
        for (const ref of refs) {
            assert.ok(cands.includes(ref), `${ref} doit être candidat`);
            const info = G.armandInfo(ref);
            assert.equal(info.group, 'creation');
            assert.ok(info.goPath && info.goPath.startsWith('machines/'));
            const q = G.armandQty(ref);
            assert.ok(q >= 4 && q <= 60, `${ref} quantité ${q} hors [4..60]`);
            assert.equal(q % 2, 0, `${ref} quantité paire`);
        }

        // Tester chaque création en slot 0 (sélection, négociation, livraison complète, fidélité)
        for (const ref of refs) {
            setupVisit(45);
            seedAllWorkshops();
            assert.ok(G.setFlagship(ref, 0), `setFlagship(${ref})`);
            const o = G.armandOrder(0);
            assert.ok(o && o.id === ref);
            const qtyBefore = o.qty;
            // Réduire la quantité avec 'less' respecte negMin = 2
            if (qtyBefore <= 20) {
                o.qty = Math.min(o.qty, 12);
            } else {
                o.qty = 12;
            }
            const target = o.qty;
            assert.equal(G.armandTalk(0, 'yes'), 'yes');
            assert.equal(G.canPlanOrder('armand', 0), false);

            const money0 = state.money;
            assert.ok(G.deliverArmand(null, 0, 4), `livraison partielle ${ref}`);
            assert.equal(o.got, 4);
            assert.equal(G.armandStock(ref), 16);
            assert.ok(state.money > money0);

            assert.ok(G.deliverArmand(null, 0), `livraison finale ${ref}`);
            assert.ok(o.done);
            assert.equal(G.armandStock(ref), 20 - target);
            assert.equal(G.armandFid(ref), 1);
        }
    } finally {
        setClock(() => Date.now());
    }
});

test('1.196 : négociation « moins de quantité » sur une création à 4 unités descend à 2 unités', () => {
    try {
        setupVisit(22);
        seedAllWorkshops();
        assert.ok(G.setFlagship('perfume:p1', 0));
        const o = G.armandOrder(0);
        o.qty = 4;
        assert.equal(G.armandTalk(0, 'less'), 'yes');
        assert.equal(o.qty, 2);
        assert.equal(o.half, true);
    } finally {
        setClock(() => Date.now());
    }
});

test('1.196 : suppression d’une création phare ne provoque aucune erreur', () => {
    try {
        setupVisit(40);
        seedAllWorkshops();
        assert.ok(G.setFlagship('fromage:f1', 0));
        assert.ok(G.armandOrder(0));
        delete state.fromagerie.creations.f1;
        assert.equal(G.armandInfo('fromage:f1'), null);
        assert.equal(G.armandFlagship(0), null);
        assert.equal(G.armandOrder(0), null);
        assert.equal(G.deliverArmand(null, 0), false);
    } finally {
        setClock(() => Date.now());
    }
});

test('1.196 : produit de race animale fixée (genetics.rv) accepté chez Armand', () => {
    try {
        setupVisit(40);
        state.genetics = state.genetics || { vars: {}, stock: {}, q: {}, races: {}, rv: {} };
        state.genetics.races.r1 = { id: 'r1', type: 'cow', name: 'Normande d’Or', g: G.wildAnimal('cow') };
        state.genetics.rv.Rr1 = { id: 'Rr1', kind: 'race', race: 'r1', base: 'milk', last: 'Normande d’Or' };
        state.genetics.stock.Rr1 = 15;
        state.inventory.milk = 20;
        const ref = 'var:Rr1';
        assert.ok(G.armandCandidates().includes(ref));
        const info = G.armandInfo(ref);
        assert.equal(info.kind, 'var');
        assert.equal(info.tag, 'Race fixée');
        assert.ok(G.setFlagship(ref, 0));
        const o = G.armandOrder(0);
        o.qty = 10;
        assert.equal(G.armandTalk(0, 'yes'), 'yes');
        assert.ok(G.deliverArmand(null, 0));
        assert.ok(o.done);
        assert.equal(state.genetics.stock.Rr1, 5);
        assert.equal(state.inventory.milk, 10);
    } finally {
        setClock(() => Date.now());
    }
});
