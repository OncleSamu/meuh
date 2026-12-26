// 1.200 : Le Grand Domaine Viticole — intégrité des données, zéro émoji, SVG bouteille HD + échappement XML,
// vignoble & vendanges (3 stades, vieillissement), assemblage 3 cépages, chai & boucle hors-ligne,
// passerelle Cave & édition d'étiquette, Œnothèque permanente, Carnet 18 Grands Crus, Table d'hôtes, Maison, Armand & Prestige.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { setClock } from '../../src/core/clock.js';
import { state, newState, setState } from '../../src/core/state.js';
import { ITEMS } from '../../src/data/items.js';
import {
    DOMWINE_LVL,
    VINE_TERROIRS,
    VINE_AGES,
    HARVEST_STAGES,
    WINE_FAMILIES,
    WINE_TOUCHES,
    WINE_METHODS,
    WINE_VESSELS,
    BOTTLE_SHAPES,
    BOTTLE_GLASSES,
    BOTTLE_SEALS,
    LABEL_SHAPES,
    LABEL_PAPERS,
    LABEL_CRESTS,
    DOMWINE_CLASSICS,
    DOMWINE_BOOK_TIERS,
} from '../../src/data/domwine.js';
import { domWineSvg, vignobleScene, formatWineYear, toRoman } from '../../src/art/domwine.js';
import * as G from '../../src/systems/index.js';

function boot(lvl = 65) {
    const s = newState();
    s.level = lvl;
    s.money = 5_000_000;
    s.stats.earnedRun = 10_000_000;
    s.inventory.wood = 200;
    s.inventory.stone = 200;
    s.inventory.plank = 200;
    s.inventory.beam = 100;
    s.inventory.ironIngot = 100;
    s.inventory.grape = 40;
    s.inventory.honey = 20;
    s.inventory.blackberry = 20;
    s.inventory.saffron = 20;
    setState(s);
    setClock(() => 1_750_000_000_000);
    G.ensureOrchard();
    return s;
}

test('v1.200 Domaine Viticole : zéro émoji et 100 % des ingrédients valides dans ITEMS', () => {
    const emojiRe = /[\u{1F300}-\u{1FAFF}]/u;
    for (const rel of [
        '../../src/data/domwine.js',
        '../../src/art/domwine.js',
        '../../src/systems/domwine.js',
        '../../src/ui/views/domwine.js',
        '../../src/styles/95-domwine.css',
    ]) {
        const txt = readFileSync(new URL(rel, import.meta.url), 'utf8');
        assert.equal(emojiRe.test(txt), false, `Aucun émoji dans ${rel}`);
    }
    assert.equal(DOMWINE_LVL, 26);
    assert.equal(VINE_TERROIRS.length, 5);
    assert.equal(VINE_AGES.length, 4);
    assert.equal(HARVEST_STAGES.length, 3);
    assert.equal(WINE_FAMILIES.length, 6);
    assert.equal(WINE_METHODS.length, 4);
    assert.equal(WINE_VESSELS.length, 5);
    assert.equal(BOTTLE_SHAPES.length, 6);
    assert.equal(BOTTLE_GLASSES.length, 5);
    assert.equal(BOTTLE_SEALS.length, 6);
    assert.equal(LABEL_SHAPES.length, 4);
    assert.equal(LABEL_PAPERS.length, 4);
    assert.equal(LABEL_CRESTS.length, 7);
    assert.equal(DOMWINE_CLASSICS.length, 18);
    assert.equal(DOMWINE_BOOK_TIERS.length, 5);
    for (const t of WINE_TOUCHES) assert.ok(ITEMS[t.id], `Touche valide dans ITEMS : ${t.id}`);
    for (const tr of VINE_TERROIRS) {
        if (tr.mats) for (const k of Object.keys(tr.mats)) assert.ok(ITEMS[k], `Matériau terroir valide : ${k}`);
    }
});

test('v1.200 Domaine Viticole : domWineSvg rend nom, année (3 formats + libre) et échappe le XML contre XSS', () => {
    assert.equal(toRoman(14), 'XIV');
    assert.equal(formatWineYear({ year: 14, yearFmt: 'an' }), 'AN 14');
    assert.equal(formatWineYear({ year: 14, yearFmt: 'cal' }), '2039');
    assert.equal(formatWineYear({ year: 14, yearFmt: 'roman' }), 'XIV');
    assert.equal(formatWineYear({ year: 14, yearFmt: 'an', customYear: '1989' }), '1989');

    const svg = domWineSvg(
        {
            family: 'red',
            bottle: 'magnum',
            glass: 'antique',
            seal: 'cireOr',
            labelShape: 'ecusson',
            paper: 'parchemin',
            crest: 'couronne',
            name: 'Clos <script> & Co',
            year: 14,
            customYear: '2026',
        },
        'xl',
    );
    assert.ok(svg.includes('<svg'), 'SVG valide');
    assert.ok(!svg.includes('<script>'), 'XSS XML échappé');
    assert.ok(svg.includes('&lt;script&gt;') || svg.includes('&amp;'), 'Caractères spéciaux échappés');
    assert.ok(svg.includes('2026'), 'Année personnalisée affichée sur l’étiquette');

    for (const b of BOTTLE_SHAPES) {
        const out = domWineSvg({ bottle: b.id, name: 'Test ' + b.id, year: 3 }, 'md');
        assert.ok(out.includes('<svg'), `Forme bouteille ${b.id} rendue`);
    }
    const scene = vignobleScene({ calcaire: { unlocked: true }, volcan: { unlocked: true } }, 'automne');
    assert.ok(scene.includes('<svg'), 'Scène vignoble rendue');
});

test('v1.200 Domaine Viticole : cycle complet Vignoble → Chai → Soutirage → Cave → Édition étiquette → Œnothèque → Prestige', () => {
    boot(65);
    const D = G.ensureDomWine();
    assert.equal(G.domWineOpen(), true);
    // 1re parcelle Calcaire prête dès l'ouverture
    assert.equal(G.vinePlotStage('calcaire'), 'maturite');
    const picked = G.harvestVinePlot('calcaire');
    assert.ok(picked >= 4);
    assert.equal(D.plots.calcaire.harvests, 1);

    // Acheter un 2e terroir (Argile)
    assert.equal(G.buyVinePlot('argile'), true);
    assert.ok(G.harvestVinePlot('argile') >= 4);

    // Assemblage bi-terroir + nom et année personnalisés
    G.setDomWineDraft({
        family: 'red',
        blend: [{ src: 't:calcaire', pct: 60 }, { src: 't:argile', pct: 40 }],
        name: 'Clos de la Vallée',
        customYear: '2026',
        bottle: 'bordelaise',
        vessel: 'oak',
    });
    const pv = G.previewDomWine();
    assert.equal(pv.crossBlend, true);
    assert.equal(pv.canCraft, true);
    assert.equal(G.startDomWineVat(0), true);

    // Geste gratuit Soutirer (-15 % temps, +25 % valeur, +1 qualité)
    const beforeEnd = D.vats[0].endAt;
    assert.equal(G.careDomWineVat(0), true);
    assert.ok(D.vats[0].endAt < beforeEnd);
    assert.equal(D.vats[0].cared, true);

    // Avancer le temps et récolter
    const endT = D.vats[0].endAt + 5000;
    setClock(() => endT);
    const got = G.collectDomWineVat(0);
    assert.equal(got, 4);
    const wines = G.myDomWines();
    assert.equal(wines.length, 1);
    const w = wines[0];
    assert.equal(G.domWineStock(w.id), 4);

    // Mettre 2 bouteilles en Cave + vérifier l'édition d'étiquette en Cave
    G.ensureCave();
    assert.equal(G.putDomWineInCave(0, w.id, 2), true);
    assert.equal(G.domWineStock(w.id), 2);
    const lot = state.cave.slots[0];
    assert.equal(lot.id, 'domWine');
    assert.equal(G.lotName(lot), 'Clos de la Vallée');
    assert.equal(G.updateCaveDomWineLabel(lot.uid, { name: 'Réserve Impériale', customYear: 'XIV' }), true);
    assert.equal(lot.name, 'Réserve Impériale');
    assert.equal(lot.dwSnap.customYear, 'XIV');

    // Exposer 1 bouteille dans l'Œnothèque permanente
    assert.equal(G.addToOenotheque(w.id), true);
    assert.equal(D.oenotheque.length, 1);
    assert.equal(G.domWineStock(w.id), 1);

    // Vérifier la conservation de l'Œnothèque et des créations après Prestige
    state.level = 100;
    state.stats.earnedRun = 10_000_000;
    assert.equal(G.doPrestige(), true);
    assert.equal(state.domWine.oenotheque.length, 1, 'Œnothèque conservée au Prestige');
    assert.ok(Object.keys(state.domWine.creations).length >= 1, 'Créations viticoles conservées au Prestige');
    assert.deepEqual(state.domWine.stock, {}, 'Stock remis à zéro au Prestige');
});

test('v1.200 Ticket #1 & #3 : Arrachage / Replantation de vigne, vignettes terroir SVG et zoom Étiquette HD', async () => {
    const { domWineLabelSvg, vinePlotSvg } = await import('../../src/art/domwine.js');
    boot(75);
    G.ensureDomWine();
    assert.equal(G.vinePlotPlanted('calcaire'), true);
    assert.equal(G.uprootVinePlot('calcaire'), true);
    assert.equal(G.vinePlotPlanted('calcaire'), false);
    assert.equal(G.vinePlotStage('calcaire'), null);

    const fallowSvg = vinePlotSvg('calcaire', { unlocked: true, plantedAt: 0 }, 'ete');
    assert.ok(fallowSvg.includes('<svg'), 'Vignette jachère rendue');

    assert.equal(G.replantVinePlot('calcaire'), true);
    assert.equal(G.vinePlotPlanted('calcaire'), true);
    const plantedSvg = vinePlotSvg('calcaire', { unlocked: true, plantedAt: 1_750_000_000_000, stage: 'tardive', harvests: 18 }, 'automne');
    assert.ok(plantedSvg.includes('<svg'), 'Vignette terroir mûr rendue');

    const lblSvg = domWineLabelSvg({
        family: 'champagne',
        bottle: 'magnum',
        labelShape: 'arche',
        paper: 'velours',
        crest: 'cerf',
        name: 'Grande Réserve des Coteaux',
        year: 14,
        yearFmt: 'roman',
    });
    assert.ok(lblSvg.includes('<svg') && lblSvg.includes('XIV') && lblSvg.includes('MAGNUM'), 'Étiquette zoomée complète et lisible');
});

test('v1.200 Ticket #6 : Nouvelles branches Domaine (treilles, galerie), Dépendances (orangerie, kiosque) et Rente quotidienne', async () => {
    const { domaineScene, worksScene } = await import('../../src/art/village/domaine.js');
    boot(80);
    for (const k of ['plank', 'paint', 'beam', 'nail', 'tools']) state.inventory[k] = 1000;
    state.money = 1e10;

    const baseGrow = G.vineGrowSec('calcaire');
    assert.equal(G.buyDomaine('treilles'), true);
    assert.ok(G.vineGrowSec('calcaire') < baseGrow, 'Treilles accélère la pousse du vignoble');

    const pvBefore = G.previewDomWine();
    for (let i = 0; i < 8; i++) assert.equal(G.buyDomaine('galerie'), true);
    const pvAfter = G.previewDomWine();
    assert.ok(pvAfter.unitPrice > pvBefore.unitPrice, 'Galerie des artisans valorise les cuvées');
    assert.ok(G.domWineVatCap() >= 3, 'Galerie palier 8 ajoute une cuve au chai');

    assert.equal(G.buyWork('orangerie'), true);
    assert.equal(G.buyWork('kiosque'), true);
    assert.ok(G.workFx('orangerie') > 0 && G.workFx('kiosque') > 0);

    // Rente quotidienne d'intendance : encaissable une fois par jour
    assert.equal(G.domTributeOpen(), true);
    assert.equal(G.domTributeReady(), true);
    const moneyBefore = state.money;
    assert.equal(G.claimDomTribute(), true);
    assert.ok(state.money > moneyBefore, 'Rente quotidienne verse des pièces');
    assert.equal(G.domTributeReady(), false, 'Rente déjà reçue pour ce jour');
    state.day = (state.day || 1) + 1;
    assert.equal(G.domTributeReady(), true, 'Rente à nouveau prête le lendemain');

    const dSvg = domaineScene(state.domaine);
    const wSvg = worksScene(state.works);
    assert.ok(dSvg.includes('data-id="treilles"') && dSvg.includes('data-id="galerie"'));
    assert.ok(wSvg.includes('data-id="orangerie"') && wSvg.includes('data-id="kiosque"'));
});

test('v1.200 Ticket #7 : Pâtisseries (pt) et Vins du Domaine (dw) intégrés dans Commandes, Train, Cargo, Montgolfière, Bateau et Armand', () => {
    setClock(() => Date.now());
    const s = JSON.parse(G.buildTestFarm100());
    setState(s);

    // 1. Pâtisseries et Vins disponibles pour les transports
    assert.equal(G.ptTransportOk(), true, 'Haute Pâtisserie éligible aux transports');
    assert.equal(G.dwTransportOk(), true, 'Vins du Domaine éligibles aux transports');

    const ptReq = { shape: null, minStars: 1 };
    const dwReq = { family: null, minStars: 1 };
    assert.ok(G.ptHave(ptReq) >= 3, 'Stock pâtisserie détecté');
    assert.ok(G.dwHave(dwReq) >= 3, 'Stock vin du domaine détecté');

    // 2. Commandes villageoises (panneau) avec pt et dw
    s.quests[0] = {
        id: 901,
        vid: 'claire',
        title: 'Réception sucrée-salée',
        items: [
            { id: 'patisserieCustom', qty: 1, pt: ptReq },
            { id: 'domWineCustom', qty: 1, dw: dwReq },
        ],
        coins: 2500,
        xp: 400,
    };
    assert.equal(G.checkQuestReady(s.quests[0]), true, 'Commande villageoise pt + dw reconnue prête');
    assert.equal(G.turnInQuest(0), true, 'Livraison commande villageoise pt + dw réussie');

    // 3. Train de marchandises avec wagons spécialisés pt et dw
    const ptReq2 = { shape: null, minStars: 1 };
    const dwReq2 = { family: null, minStars: 1 };
    s.truck = {
        status: 'here',
        arrivesAt: 0,
        leavesAt: Date.now() + 600_000,
        bonusCoins: 1000,
        bonusXp: 200,
        slots: [
            { id: 'patisserieCustom', qty: 1, pt: ptReq2, coins: 900, xp: 120, loaded: false },
            { id: 'domWineCustom', qty: 1, dw: dwReq2, coins: 1100, xp: 140, loaded: false },
        ],
    };
    assert.equal(G.loadSlot(0), true, 'Wagon Haute Pâtisserie chargé');
    assert.equal(G.loadSlot(1), true, 'Wagon Grand Domaine chargé');

    // 4. Montgolfière express avec pt et dw
    s.balloon = {
        status: 'here',
        leavesAt: Date.now() + 300_000,
        arriveAt: 0,
        gold: 1800,
        xp: 260,
        mats: [],
        items: [
            { id: 'patisserieCustom', qty: 1, pt: { shape: null, minStars: 1 } },
            { id: 'domWineCustom', qty: 1, dw: { family: null, minStars: 1 } },
        ],
    };
    assert.equal(G.sendBalloon(), true, 'Montgolfière express pt + dw envoyée');

    // 5. Avion-cargo avec soutes spécialisées pt et dw
    // l'avion reste 24 heures sur 48 : on se place à un moment où il est posé, quelle que soit l'heure du test
    let wait = 0;
    while (!G.cargoHere(Date.now() + wait) && wait < 48 * 3600_000) wait += 3600_000;
    setClock(() => Date.now() + wait);
    s.cargo = {
        status: 'here',
        arrivesAt: 0,
        leavesAt: Date.now() + 600_000,
        done: false,
        bonusCoins: 2000,
        bonusXp: 300,
        rare: 'voucher',
        holds: [
            { id: 'patisserieCustom', qty: 1, got: 0, pt: { shape: null, minStars: 1 }, coins: 1000, xp: 150 },
            { id: 'domWineCustom', qty: 1, got: 0, dw: { family: null, minStars: 1 }, coins: 1200, xp: 160 },
        ],
    };
    assert.equal(G.loadHold(0), true, 'Soute cargo Haute Pâtisserie chargée');
    assert.equal(G.loadHold(1), true, 'Soute cargo Grand Domaine chargée');
    setClock(() => Date.now());

    // 6. Bateau de livraison avec caisses pt et dw
    const ptReq3 = { shape: null, minStars: 1 };
    const dwReq3 = { family: null, minStars: 1 };
    s.boat = {
        status: 'here',
        leavesAt: Date.now() + 600_000,
        arriveAt: 0,
        line: 0,
        tokens: 2,
        coins: 2000,
        xp: 300,
        items: [
            { id: 'patisserieCustom', qty: 1, pt: ptReq3, loaded: false },
            { id: 'domWineCustom', qty: 1, dw: dwReq3, loaded: false },
        ],
    };
    assert.equal(G.loadBoatCrate(0), true, 'Caisse bateau Pâtisserie chargée');
    assert.equal(G.loadBoatCrate(1), true, 'Caisse bateau Vin du Domaine chargée');

    // 7. Armand accepte patisserie et domwine avec leurs vrais rangs de qualité
    const cands = G.armandCandidates();
    assert.ok(cands.some(id => id.startsWith('patisserie:')), 'Pâtisserie proposée à Armand');
    assert.ok(cands.some(id => id.startsWith('domwine:')), 'Vin du Domaine proposé à Armand');
});

