// 1.189 : L'Âge d'Or des Ateliers (Brasserie, Épicerie fine & Confiserie) — tests des 4 chantiers.
import test from 'node:test';
import assert from 'node:assert/strict';
import './helpers.mjs';
import { state } from '../../src/core/state.js';
import { setClock } from '../../src/core/clock.js';
import { setView } from '../../src/core/view.js';
import { VILLAGERS } from '../../src/data/village.js';
import { BREW_PREFS } from '../../src/data/abbey.js';
import { BREWFEST } from '../../src/data/brewfest.js';
import { CAVE_FAMILIES, CAVE_ITEMS, CAVE_MULT } from '../../src/data/cave.js';
import { PRESTIGE_COFFRETS } from '../../src/data/maison.js';
import { ACHIEVEMENTS } from '../../src/data/meta.js';
import { EPICERIE_ING_IDS, EPICERIE_KINDS, EPICERIE_KIND_IDS } from '../../src/data/epicerie.js';
import * as G from '../../src/systems/index.js';

function seedStock() {
    G.loadGame();
    setView({ started: false, tab: 'machines' });
    state.level = 80;
    state.money = 500000;
    state.day = 5;
    for (const id of EPICERIE_ING_IDS) state.inventory[id] = 80;
    for (const k of EPICERIE_KIND_IDS) {
        for (const b of EPICERIE_KINDS[k].bases) {
            if (b.item) state.inventory[b.item] = 80;
        }
    }
    for (const id of G.CONF_ING_IDS) state.inventory[id] = 80;
    for (const id of ['cocoa', 'sugar', 'butter', 'cream', 'milk', 'honey', 'egg', 'almond', 'apple', 'pear', 'rice', 'barley', 'wheat', 'hops', 'tea', 'coffee']) {
        state.inventory[id] = 80;
    }
    state.projects = state.projects || {};
    for (const k of ['malthouse', 'brewhall', 'abbeyCellar', 'vault', 'chai']) state.projects[k] = { done: true };
}

function makeEpicerieCreation(kind, baseId, ings) {
    G.ensureEpicerie();
    assert.equal(G.setEpicerieBase(kind, baseId), true);
    G.clearEpicerieIngs(kind);
    for (const id of ings) G.toggleEpicerieIng(kind, id);
    assert.equal(G.startEpicerie(kind), true);
    const idx = state.epicerie.jars.findIndex(j => j && j.kind === kind);
    assert.ok(idx >= 0);
    const until = state.epicerie.jars[idx].until;
    setClock(() => until + 5000);
    const res = G.collectEpicerieJar(idx);
    assert.ok(res && res.id);
    return res.id;
}

test('v1.189 Chantier 1 — Épicerie fine dans Coffre-fort, Transports, Plan de production, Coffrets Prestige & Succès', () => {
    seedStock();
    try {
        // Créer une huile 2 terroirs (ferme + champi) et un sel 1 terroir (ferme)
        const oilId = makeEpicerieCreation('oils', 'oliveOil', ['truffle', 'cepe']);
        const saltId = makeEpicerieCreation('salts', 'guerande', ['garlic']);

        // 1. Coffre-fort
        assert.equal(G.vaultOpen(), true);
        const beforeStock = G.epicerieStock(oilId);
        assert.equal(G.vaultPutEpicerie(oilId), true);
        assert.equal(G.epicerieStock(oilId), beforeStock - 1);
        const slotIdx = state.vault.slots.findIndex(s => s && s.kind === 'epicerie' && s.ep.cid === oilId);
        assert.ok(slotIdx >= 0, 'création d’épicerie posée au coffre-fort');
        assert.ok(G.vaultSlotValue(state.vault.slots[slotIdx]) > 0);
        assert.equal(G.vaultTake(slotIdx), true);
        assert.equal(G.epicerieStock(oilId), beforeStock);

        // 2. Transports (helpers epTransportOk, epReq, epHave, pullEp)
        assert.equal(G.epTransportOk(), true);
        const req = { kind: 'oils', minStars: 2 };
        assert.ok(G.epReqTxt(req).includes('Huile'));
        assert.ok(G.epReqTag(req).includes('2★+'));
        assert.ok(G.epEstimate(req) >= 180);
        assert.ok(G.epHave(req) >= 2);
        const stockBeforePull = G.epicerieStock(oilId);
        const val = G.pullEp(req, 2);
        assert.ok(val > 0);
        assert.equal(G.epicerieStock(oilId), stockBeforePull - 2);

        // 3. Plan de production
        assert.equal(G.epiceriePlannable(oilId), true);
        const preview = G.epiceriePlanPreview(oilId, 2);
        assert.equal(preview.blocked.length, 0);
        assert.ok(preview.time > 0);
        setClock(() => Date.now());
        assert.equal(G.startEpiceriePlan(oilId, 2), true);
        assert.equal(G.planOf(), null, '2 bocaux lancés immédiatement sur les 2 bocaux libres');
        assert.ok(state.epicerie.jars[0] && state.epicerie.jars[1]);
        // Vider les bocaux pour la suite
        const endT = Math.max(state.epicerie.jars[0].until, state.epicerie.jars[1].until) + 5000;
        setClock(() => endT);
        G.collectAllEpicerieJars();

        // 4. Coffrets Prestige de la Maison (Table des Terroirs + Gastronome)
        assert.ok(PRESTIGE_COFFRETS.some(t => t.id === 'tableTerroirs'));
        assert.ok(PRESTIGE_COFFRETS.some(t => t.id === 'gastronome'));
        // Préparer 1 bière et 1 confiserie en stock
        const B = G.ensureBrew();
        B.beers.b1 = { id: 'b1', name: 'Ambrée', malt: 'amber', hop: 1, ings: [['honey', 1]], stars: 3, value: 400, made: 6 };
        B.stock.b1 = 5;
        state.inventory.darkChoc = 5;
        const perfs = G.prestigePerfs();
        assert.ok(perfs.some(x => x.ref === 'ep:' + oilId), 'Épicerie fine disponible au slot 3 Prestige');
        G.setPrestigeSlot('drink', 'beer:b1');
        G.setPrestigeSlot('conf', 'item:darkChoc');
        G.setPrestigeSlot('perf', 'ep:' + oilId);
        const pvTerroirs = G.prestigeBoxPreview();
        assert.equal(pvTerroirs.ready, true);
        assert.equal(pvTerroirs.theme.id, 'tableTerroirs');
        const oilBefore = G.epicerieStock(oilId);
        const crafted1 = G.craftPrestigeBox();
        assert.ok(crafted1 && crafted1.theme.id === 'tableTerroirs');
        assert.equal(G.epicerieStock(oilId), oilBefore - 1);

        // Coffret du Gastronome (1 terroir)
        G.setPrestigeSlot('drink', 'beer:b1');
        G.setPrestigeSlot('conf', 'item:darkChoc');
        G.setPrestigeSlot('perf', 'ep:' + saltId);
        const pvGastro = G.prestigeBoxPreview();
        assert.equal(pvGastro.ready, true);
        assert.equal(pvGastro.theme.id, 'gastronome');
        const crafted2 = G.craftPrestigeBox();
        assert.ok(crafted2 && crafted2.theme.id === 'gastronome');

        // 5. Succès Épicerie fine
        const epAchs = ['epiceries', 'epicerieOrders', 'epicerieClassics'];
        for (const id of epAchs) {
            const a = ACHIEVEMENTS.find(x => x.id === id);
            assert.ok(a, `succès ${id} présent`);
        }
        const a1 = ACHIEVEMENTS.find(x => x.id === 'epiceries');
        assert.ok(G.achValue(a1) >= 6);
        const a3 = ACHIEVEMENTS.find(x => x.id === 'epicerieClassics');
        assert.ok(G.achValue(a3) >= 1, 'Huile truffe & cèpe comptée dans epicerieClassics');
    } finally {
        setClock(() => Date.now());
    }
});

test('v1.189 Chantier 2 — Vieillissement balsamique en Cave & Assaisonnement au Comptoir', () => {
    seedStock();
    try {
        // 1. Cave balsamique
        assert.ok(CAVE_FAMILIES.vinegar);
        assert.equal(CAVE_ITEMS.epicerieVin, 'vinegar');
        const vinId = makeEpicerieCreation('vinegars', 'cider', ['raspberry', 'thyme']);
        G.ensureCave();
        const vList = G.caveVinegars();
        assert.ok(vList.some(v => v.id === vinId));
        const stockBefore = G.epicerieStock(vinId);
        assert.equal(G.putVinegarInCave(0, vinId, 2), true);
        assert.equal(G.epicerieStock(vinId), stockBefore - 2);
        const lot = state.cave.slots[0];
        assert.ok(lot && lot.id === 'epicerieVin' && lot.eid === vinId);
        assert.equal(G.isVinLot(lot), true);
        assert.deepEqual(G.lotIcon(lot), ['ui', 'epicerie']);
        assert.ok(G.lotName(lot).length > 0);
        const youngVal = G.lotValue(lot);
        lot.rank = 4; // Vénérable
        assert.ok(G.rankName(lot).startsWith('Vénérable'));
        assert.ok(G.lotValue(lot) >= youngVal * CAVE_MULT[4] - 50, 'valeur ×10 au rang Vénérable');
        assert.equal(G.takeOut(0), true);
        assert.ok(state.cave.reserve.some(l => l.id === 'epicerieVin' && l.eid === vinId && l.rank === 4));

        // 2. Assaisonnement au Comptoir
        const C = G.ensureCounter();
        const spiceId = makeEpicerieCreation('spices', 'peppercorn', ['saffron', 'cinnamon']);
        const beforeSpiceStock = G.epicerieStock(spiceId);
        const sp = G.setCounterSpice(spiceId);
        assert.ok(sp && sp.left === 5);
        assert.equal(G.epicerieStock(spiceId), beforeSpiceStock - 1);
        const bonus = G.counterSpiceBonus(sp);
        assert.ok(bonus >= 0.25 && bonus <= 0.4, `bonus assaisonnement dans [0.25, 0.40] : ${bonus}`);

        // Servir un client assaisonné vs non assaisonné (à amitié égale)
        state.inventory.greenTea = 10;
        const vid = 'odette';
        state.villagers[vid] = { pts: 0 };
        const moneyBefore = state.money;
        C.seats = [{ vid, drink: 'greenTea', left: 100 }];
        assert.equal(G.counterServe(0), true);
        const paidWithSpice = state.money - moneyBefore;
        const ptsGainWithSpice = state.villagers[vid].pts;
        assert.equal(G.counterSpice().left, 4, 'décrémente 5 → 4 services');

        // Retirer l'assaisonnement et comparer à amitié identique (0)
        C.spice = null;
        state.villagers[vid] = { pts: 0 };
        const moneyBefore2 = state.money;
        C.seats = [{ vid, drink: 'greenTea', left: 100 }];
        assert.equal(G.counterServe(0), true);
        const paidWithoutSpice = state.money - moneyBefore2;
        const ptsGainWithoutSpice = state.villagers[vid].pts;
        assert.ok(paidWithSpice > paidWithoutSpice, `paiement assaisonné (${paidWithSpice}) > normal (${paidWithoutSpice})`);
        assert.equal(ptsGainWithSpice, ptsGainWithoutSpice + 2, '+2 amitié par service assaisonné');
    } finally {
        setClock(() => Date.now());
    }
});

test('v1.189 Chantier 3 — Mode Boucle Épicerie & Confiserie + Lustrer (Glaçage satiné)', () => {
    seedStock();
    try {
        // 1. Mode Boucle Épicerie (live + hors-ligne)
        let fakeT = Date.now();
        setClock(() => fakeT);
        G.ensureEpicerie();
        G.setEpicerieBase('spices', 'peppercorn');
        G.clearEpicerieIngs('spices');
        G.toggleEpicerieIng('spices', 'thyme');
        assert.equal(G.startEpicerie('spices'), true);
        assert.equal(G.toggleEpicerieLoop(0), true);
        assert.equal(state.epicerie.jars[0].loop, true);
        const jarDur = state.epicerie.jars[0].until - state.epicerie.jars[0].start;
        // Avancer de 3 cycles et appeler epicerieOffline()
        fakeT += jarDur * 3 + 1000;
        const epDone = G.epicerieOffline();
        assert.ok(epDone >= 3, `au moins 3 bocaux récoltés en boucle hors-ligne (${epDone})`);
        assert.ok(state.epicerie.jars[0] && state.epicerie.jars[0].loop === true, 'bocal relancé en boucle');

        // 2. Confiserie : geste gratuit « Lustrer » (Glaçage satiné) + Mode Boucle
        G.ensureConf();
        G.setConfBase('chocolate', 'darkChoc');
        G.clearConfIngs('chocolate');
        G.toggleConfIng('chocolate', 'hazelnut');
        assert.equal(G.startConfKettle('chocolate'), true);
        const k0 = state.confiserie.kettles[0];
        assert.ok(k0);
        assert.equal(G.confKettleCanCare(k0), true);
        assert.equal(G.confCareCount(), 1);
        const untilBefore = k0.until;
        assert.equal(G.careConfKettle(0), true);
        assert.equal(k0.cared, true);
        assert.ok(k0.until < untilBefore, 'Lustrer raccourcit le temps restant de 15 %');
        assert.equal(G.confKettleCanCare(k0), false);
        assert.equal(G.confCareCount(), 0);
        // Récolter et vérifier Glaçage satiné (+1 qualité & satin=true)
        fakeT = k0.until + 2000;
        const cRes = G.collectConfKettle(0);
        assert.ok(cRes && cRes.satin === true);
        assert.ok(cRes.q >= 1, 'Glaçage satiné accorde +1 rang de qualité');
        assert.equal(G.confOf(cRes.id).satin, true);

        // Mode Boucle Confiserie hors-ligne
        assert.equal(G.startConfKettle('chocolate'), true);
        assert.equal(G.toggleConfLoop(0), true);
        assert.equal(state.confiserie.kettles[0].loop, true);
        const kDur = state.confiserie.kettles[0].until - state.confiserie.kettles[0].start;
        fakeT += kDur * 3 + 1000;
        const cfDone = G.confOffline();
        assert.ok(cfDone >= 3, `au moins 3 chaudrons récoltés en boucle hors-ligne (${cfDone})`);
        assert.ok(state.confiserie.kettles[0] && state.confiserie.kettles[0].loop === true);
    } finally {
        setClock(() => Date.now());
    }
});

test('v1.189 Chantier 4 — Offrandes Brasserie & Concours saisonnier 4 boissons', () => {
    seedStock();
    // 1. Tous les IDs de BREW_PREFS sont des villageois valides
    for (const [vid, kind] of Object.entries(BREW_PREFS)) {
        assert.ok(VILLAGERS[vid], `villageois inconnu dans BREW_PREFS : ${vid}`);
        assert.ok(['beer', 'cider', 'mead', 'sake'].includes(kind));
    }
    const B = G.ensureBrew();
    B.beers.sake1 = { id: 'sake1', name: 'Saké Impérial', malt: 'sake:junmai', hop: 0, ings: [['truffle', 2]], stars: 3, value: 600, sake: true, made: 6 };
    B.stock.sake1 = 4;
    B.beers.cider1 = { id: 'cider1', name: 'Cidre Acidulé', malt: 'cider:brut', hop: 0, ings: [['lemon', 2]], stars: 3, value: 450, cider: true, made: 6 };
    B.stock.cider1 = 4;

    // Préférence saké : Mei adore le saké (+2 bonus par rapport à Gaston qui préfère la bière)
    const ptsMei = G.beerGiftPts('mei', 'sake1');
    const ptsGaston = G.beerGiftPts('gaston', 'sake1');
    assert.equal(ptsMei, ptsGaston + 2);
    state.villagers.mei = state.villagers.mei || { pts: 0 };
    const meiBefore = state.villagers.mei.pts || 0;
    assert.equal(G.giftBeer('mei', 'sake1'), ptsMei);
    assert.equal(state.villagers.mei.pts, meiBefore + ptsMei);
    assert.equal(G.beerStock('sake1'), 3);
    // 1 offrande max par villageois et par jour
    assert.equal(G.giftBeer('mei', 'sake1'), 0);

    // 2. Concours saisonnier 8 thèmes (saisons 0..3 inchangées, saisons 4..7 avec boisson à l'honneur)
    assert.equal(BREWFEST.themes.length, 8);
    assert.equal(G.festTheme(0).drink, undefined);
    assert.equal(G.festTheme(4).drink, 'cider');
    assert.equal(G.festTheme(5).drink, 'mead');
    assert.equal(G.festTheme(6).drink, 'beer');
    assert.equal(G.festTheme(7).drink, 'sake');

    // Sur la saison 4 (Fête du cidre & poiré, note 1 acidulée), un cidre obtient +2 pts à l'honneur
    state.day = 4 * 14 + 1; // seasonKey() === 4
    const scCider = G.festScore('cider1');
    const scSake = G.festScore('sake1');
    assert.equal(scCider.drink, 2);
    assert.equal(scSake.drink, 0);
    assert.ok(scCider.total <= 20);
});

test('v1.189 Atelier › Créations — regroupement des 4 ateliers & agrégation des pastilles', async () => {
    const { readFileSync } = await import('node:fs');
    const appSrc = readFileSync(new URL('../../src/ui/app.js', import.meta.url), 'utf8');
    const creaSrc = readFileSync(new URL('../../src/ui/views/creations.js', import.meta.url), 'utf8');

    const mStart = appSrc.indexOf("id: 'machines'");
    const mEnd = appSrc.indexOf("id: 'village'", mStart);
    assert.ok(mStart > 0 && mEnd > mStart, 'bloc Atelier trouvé dans TABS');
    const mBlock = appSrc.slice(mStart, mEnd);
    assert.ok(mBlock.includes("['creations', 'Créations'"), 'volet Créations présent dans Atelier');
    for (const old of ["'brew'", "'epicerie'", "'confiserie'", "'perfume'"]) {
        assert.equal(mBlock.includes(old), false, `ancien volet direct ${old} remplacé par Créations`);
    }
    for (const id of ['brew', 'epicerie', 'confiserie', 'perfume']) {
        assert.ok(creaSrc.includes(`id: '${id}'`), `atelier ${id} présent dans creations.js`);
    }

    const { todoCounts } = await import('../../src/ui/todo.js');
    const counts = todoCounts([
        { go: 'machines/brew#make', n: 2 },
        { go: 'machines/epicerie#orders', n: 1 },
        { go: 'machines/confiserie#make', n: 1, urgent: true },
        { go: 'machines/perfume#salon', n: 3 },
        { go: 'machines/workshop', n: 1 },
    ]);
    assert.equal(counts['machines/creations'], 4, 'les 4 ateliers remontent dans machines/creations');
    assert.equal(counts['!machines/creations'], 1, 'les alertes urgentes remontent aussi');
    assert.equal(counts.machines, 5, 'pas de double comptage sur l’onglet Atelier');
});

