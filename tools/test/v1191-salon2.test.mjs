// 1.191 : Le Salon 2.0 — Percolateur auto, Pauses gourmandes, mini-jeu bonus, décors actifs,
// Thèmes & Service du jour, Carnet des préférées récompensé et plafonds de quantités Comptoir.
import test from 'node:test';
import assert from 'node:assert/strict';
import { clock } from './helpers.mjs';
import { state } from '../../src/core/state.js';
import { setView } from '../../src/core/view.js';
import * as G from '../../src/systems/index.js';
import { ITEMS } from '../../src/data/items.js';
import { RECIPES } from '../../src/data/machines.js';
import { PROJECTS } from '../../src/data/village.js';
import {
    DECORS,
    DECOR_FX,
    SALON_THEMES,
    TREAT_POOL,
    TREAT_MULT,
    HAND_PAY_MULT,
    SALON_DAILY_TIERS,
    FAV_MILESTONES,
    FAVORITE,
} from '../../src/data/counter.js';

function bootSalon(lvl = 80) {
    G.loadGame();
    state.level = lvl;
    state.money = 5e6;
    state.barn.lvl = 60;
    for (const p of Object.values(PROJECTS)) state.projects[p.id] = { given: {}, done: true };
    for (const r of Object.values(RECIPES)) {
        if (r.machine === 'counter') for (const k of Object.keys(r.ing)) state.inventory[k] = 50;
    }
    state.machines.push(G.newMachine('counter'));
    setView({ started: true, tab: 'machines', sub: 'counter', hidden: false });
    return G.ensureCounter();
}

test('données Salon 2.0 : décors, thèmes, douceurs, paliers quotidiens et Carnet cohérents', () => {
    for (const k of Object.keys(DECORS)) assert.ok(DECOR_FX[k] && DECOR_FX[k].label, 'DECOR_FX ' + k);
    assert.equal(SALON_THEMES.length, 4);
    for (const id of TREAT_POOL) assert.ok(ITEMS[id], 'TREAT_POOL item ' + id);
    assert.equal(SALON_DAILY_TIERS.length, 3);
    for (const g of SALON_DAILY_TIERS[1].gift) assert.ok(ITEMS[g], 'daily gift ' + g);
    assert.equal(FAV_MILESTONES.length, 5);
    const ms20 = FAV_MILESTONES.find(m => m.n === 20);
    assert.equal(ms20.ruban, 1, 'palier 20 préférées accorde 1 Ruban de Prestige');
});

test('commandes, montgolfière, train et avion-cargo plafonnent les quantités de boissons du Comptoir', () => {
    bootSalon(90);
    // Vérification directe de qtyFor sur une boisson du Comptoir à très forte cible
    assert.equal(G.qtyFor(ITEMS.greenTea, 100000, 12), 3, 'commande standard plafonnée à 3');
    assert.equal(G.qtyFor(ITEMS.greenTea, 100000, 18), 3, 'commande niv 100 / montgolfière plafonnée à 3');
    assert.equal(G.qtyFor(ITEMS.greenTea, 100000, 25), 4, 'train / cargo plafonné à 4');
    // Un produit non-Comptoir garde son plafond normal
    assert.equal(G.qtyFor(ITEMS.wheat, 100000, 12), 12, 'blé non plafonné');

    // Génération réelle de 40 commandes
    for (let i = 0; i < 40; i++) {
        const o = G.makeOrder();
        if (!o) continue;
        for (const it of o.items || []) {
            if (RECIPES[it.id] && RECIPES[it.id].machine === 'counter') {
                assert.ok(it.qty <= 3, `commande demande ${it.qty} ${it.id} (attendu <= 3)`);
            }
        }
    }
});

test('Percolateur automatique : file 3 à 6 emplacements, annulation, Infuser la carte, progression en direct et hors-ligne', () => {
    const C = bootSalon(60);
    assert.equal(G.autoBrewSlots(), 3, '3 emplacements au niveau 1 du salon');
    C.lvl = 3;
    assert.equal(G.autoBrewSlots(), 6, '6 emplacements au niveau 4 du salon');

    const teaBefore = state.inventory.tea;
    assert.equal(G.autoBrewQueue('greenTea'), true);
    assert.equal(G.autoBrewQueue('blackTea'), true);
    assert.equal(C.queue.length, 2);
    assert.ok(state.inventory.tea < teaBefore, 'ingrédients consommés à la mise en file');

    // Annuler le 2e emplacement rend les ingrédients
    const teaAfterQueue = state.inventory.tea;
    assert.equal(G.autoBrewCancel(0), false, 'impossible d’annuler l’infusion en cours');
    assert.equal(G.autoBrewCancel(1), true);
    assert.equal(C.queue.length, 1);
    assert.equal(state.inventory.tea, teaAfterQueue + RECIPES.blackTea.ing.tea);

    // Progression via counterTick
    const dur = G.autoBrewTime('greenTea');
    assert.ok(dur >= 15);
    G.counterTick(dur + 1);
    assert.equal(C.queue.length, 0);
    assert.ok(G.autoBrewOutCount() >= 1);

    const stockBefore = state.inventory.greenTea || 0;
    const got = G.autoBrewCollect();
    assert.ok(got >= 1);
    assert.equal(state.inventory.greenTea, stockBefore + got);
    assert.equal(G.autoBrewOutCount(), 0);

    // Infuser la carte + progression hors-ligne
    G.toggleCarte('greenTea');
    G.toggleCarte('blackTea');
    const launched = G.autoBrewCarte();
    assert.equal(launched, 2);
    assert.equal(C.queue.length, 2);
    G.counterOffline(600);
    assert.equal(C.queue.length, 0, 'la file termine pendant l’absence');
    assert.ok(G.autoBrewOutCount() >= 2, 'les boissons attendent dans la sortie');
});

test('Pause gourmande (y compris sur la dernière unité en stock), Tout servir et bonus À la main', () => {
    const C = bootSalon(80);
    C.lvl = 2;
    state.inventory.greenTea = 5;
    state.inventory.crepes = 1; // exactement 1 en stock pour tester l'ordre devis -> consommation

    const seat = { vid: 'odette', drink: 'greenTea', left: 120, treat: 'crepes' };
    C.seats = [seat];

    const qBase = G.counterQuote(seat, { tier: 0, hand: false, withTreat: false });
    const qForm = G.counterQuote(seat, { tier: 0, hand: false, withTreat: true });
    const qHand = G.counterQuote(seat, { tier: 0, hand: true, withTreat: false });

    assert.ok(qForm > qBase * 2, `Formule + douceur (${qForm}) largement au-dessus du stock (${qBase})`);
    assert.ok(Math.abs(qHand / qBase - HAND_PAY_MULT) < 0.05, `bonus À la main proche de ×${HAND_PAY_MULT}`);

    const inc0 = state.income.counter || 0;
    const pts0 = G.salonServicePts();
    assert.equal(G.counterServe(0, null, true), true);
    assert.equal(state.inventory.crepes, 0, 'douceur consommée');
    assert.equal(state.income.counter - inc0, qForm, 'paiement exact de la formule même sur la dernière douceur en stock');
    assert.equal(G.salonServicePts(), pts0 + 2, '+2 points de service en Pause gourmande');

    // Tout servir en 1 clic
    state.inventory.greenTea = 5;
    state.inventory.blackTea = 5;
    state.inventory.cookies = 2;
    C.seats = [
        { vid: 'odette', drink: 'greenTea', left: 120, treat: 'cookies' },
        { vid: 'paul', drink: 'blackTea', left: 120 },
    ];
    assert.equal(G.counterServableCount(), 2);
    const served = G.counterServeAll();
    assert.equal(served, 2);
    assert.equal(C.seats.length, 0);
    assert.equal(state.inventory.cookies, 1, 'Tout servir utilise automatiquement la douceur en stock');

    // Mini-jeu barista À la main sur client assis
    clock.t += 20000;
    C.seats = [{ vid: 'ines', drink: 'greenTea', left: 120 }];
    const handExpected = G.counterQuote(C.seats[0], { tier: 2, hand: true, withTreat: false });
    const inc1 = state.income.counter || 0;
    const res = G.counterFinish('greenTea', 3, 'ines', null);
    assert.equal(res.stars, 3);
    assert.equal(C.seats.length, 0);
    assert.ok(state.income.counter - inc1 >= handExpected, 'paiement à la main + pourboire doublé');
});

test('Décors actifs, standing, carte à 6 dès le niveau 3, Service du jour et Carnet des préférées', () => {
    const C = bootSalon(80);
    assert.equal(G.carteMax(), 4, 'carte à 4 au niveau 1');
    C.lvl = 1;
    assert.equal(G.carteMax(), 4, 'carte à 4 au niveau 2');
    C.lvl = 2;
    assert.equal(G.carteMax(), 6, 'carte à 6 dès le niveau 3');

    // Standing progresse avec le niveau du salon et du joueur
    const sMult = G.salonStandingMult();
    assert.ok(sMult > 2, `standing élevé au niv 80 / salon 3 (${sMult})`);

    // Effets des décors : plant (+12 % thés/tisanes), sign (+2 clients/jour & arrivées -15 %)
    const sTea = { vid: 'odette', drink: 'greenTea', left: 120 };
    const beforePlant = G.counterQuote(sTea, { tier: 0 });
    const dailyBefore = G.salonDailyMax();
    const everyBefore = G.salonEvery();
    assert.equal(G.buyDecor('plant'), true);
    assert.equal(G.buyDecor('sign'), true);
    const afterPlant = G.counterQuote(sTea, { tier: 0 });
    assert.ok(afterPlant > beforePlant, 'Plantes augmentent le prix des thés');
    assert.equal(G.salonDailyMax(), dailyBefore + DECOR_FX.sign.dailyAdd);
    assert.ok(G.salonEvery() < everyBefore, 'Enseigne accélère les arrivées');

    // Service du jour : 3 paliers réclamables (initialiser la journée courante d'abord)
    G.salonServicePts();
    C.servicePts = 10;
    assert.equal(G.salonDailyClaimableCount(), 3);
    const renBefore = G.renomPts();
    assert.equal(G.claimSalonDaily(0), true);
    assert.equal(G.claimSalonDaily(0), false, 'pas de double réclamation');
    assert.equal(G.claimSalonDaily(1), true);
    assert.equal(G.claimSalonDaily(2), true);
    assert.equal(G.salonDailyClaimableCount(), 0);
    assert.ok(G.renomPts() >= renBefore + 1, 'palier 3 donne du Renom');

    // Carnet des préférées : 20 préférées -> +1 Ruban de Prestige
    const favKeys = Object.keys(FAVORITE).slice(0, 20);
    C.favs = {};
    for (const v of favKeys) C.favs[v] = true;
    assert.equal(G.favDiscoveredCount(), 20);
    assert.equal(G.favMilestoneClaimableCount(), 4);
    const rub0 = (state.prestige && state.prestige.rubans) || 0;
    assert.equal(G.claimFavMilestone(20), true);
    assert.equal(G.claimFavMilestone(20), false);
    assert.equal(state.prestige.rubans, rub0 + 1, '+1 Ruban de Prestige à 20 préférées');
    assert.ok(TREAT_MULT > 2, 'constante TREAT_MULT cohérente');
});
