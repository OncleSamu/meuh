// 1.188 : L'Épicerie fine + classement des champignons & poissons de mer (Grange et Marché).
import test from 'node:test';
import assert from 'node:assert/strict';
import './helpers.mjs';
import { state } from '../../src/core/state.js';
import { setClock } from '../../src/core/clock.js';
import { setView } from '../../src/core/view.js';
import { ITEMS } from '../../src/data/items.js';
import { VILLAGERS } from '../../src/data/village.js';
import {
    EPICERIE_LVL,
    EPICERIE_TERROIR_IDS,
    EPICERIE_KINDS,
    EPICERIE_KIND_IDS,
    EPICERIE_VESSELS,
    EPICERIE_INGS,
    EPICERIE_ING_IDS,
    EPICERIE_CLASSICS,
    EPICERIE_CARNET,
    EPICERIE_VILLAGERS,
    EPICERIE_PREFS,
} from '../../src/data/epicerie.js';
import '../../src/art/index.js';
import { epicerieSvg, epicerieUiIcon } from '../../src/art/epicerie.js';
import * as G from '../../src/systems/index.js';

test('v1.188 — données et dessins de L’Épicerie fine cohérents', () => {
    assert.equal(EPICERIE_LVL, 46);
    assert.equal(EPICERIE_KIND_IDS.length, 4);
    assert.equal(EPICERIE_TERROIR_IDS.length, 6);
    assert.equal(EPICERIE_ING_IDS.length, 60);
    assert.equal(EPICERIE_CLASSICS.length, 24);
    assert.equal(Object.keys(EPICERIE_VESSELS).length, 12);

    // Chaque aromate et chaque base item existe dans ITEMS
    for (const id of EPICERIE_ING_IDS) {
        assert.ok(ITEMS[id], `aromate manquant dans ITEMS : ${id}`);
    }
    for (const k of EPICERIE_KIND_IDS) {
        const kd = EPICERIE_KINDS[k];
        assert.equal(kd.vessels.length, 3);
        for (const b of kd.bases) {
            if (b.item) assert.ok(ITEMS[b.item], `base manquante dans ITEMS : ${b.item}`);
        }
        assert.equal(EPICERIE_CLASSICS.filter(c => c.kind === k).length, 6);
    }
    for (const cl of EPICERIE_CLASSICS) {
        for (const id of cl.need) assert.ok(EPICERIE_INGS[id], `ingrédient de classique inconnu : ${id}`);
    }
    // Tous les 12 contenants + l'icône d'onglet produisent du SVG valide avec étiquettes d'ingrédients (1, 2 ou 3)
    for (const [vId, v] of Object.entries(EPICERIE_VESSELS)) {
        const out = epicerieSvg({ kind: v.kind, vessel: vId, ings: ['truffle', 'yuzu', 'cepe'], cuvee: true, stars: 3 });
        assert.ok(out.includes('<svg') && out.includes('</svg>'), `SVG invalide pour ${vId}`);
        const subs = (out.match(/<g transform="translate\(/g) || []).length;
        assert.ok(subs >= 3, `étiquette d'ingrédients manquante sur ${vId} (${subs})`);
    }
    for (const vid of [...EPICERIE_VILLAGERS, ...Object.keys(EPICERIE_PREFS)]) {
        assert.ok(VILLAGERS[vid], `villageois inconnu dans Épicerie : ${vid}`);
    }
    assert.ok(epicerieUiIcon().includes('<path'), 'icône ui.epicerie valide');
});

test('v1.188 — cycle complet Épicerie fine (Terroirs croisés, Agiter/Cuvée, Classiques, Comptoir, Cadeaux, Carnet, Suppression, Prestige)', () => {
    G.loadGame();
    setView({ started: false, tab: 'machines' });
    state.level = 30;
    assert.equal(G.epicerieOpen(), false);
    assert.equal(G.epicerieJarCount(), 0);

    state.level = 65;
    state.money = 100000;
    assert.equal(G.epicerieOpen(), true);
    assert.equal(G.epicerieJarCount(), 2);
    G.ensureEpicerie();

    // Donner du stock de tous les ingrédients et bases
    for (const id of EPICERIE_ING_IDS) state.inventory[id] = 30;
    for (const k of EPICERIE_KIND_IDS) {
        for (const b of EPICERIE_KINDS[k].bases) {
            if (b.item) state.inventory[b.item] = 30;
        }
    }

    // Bonus Terroirs croisés : 1 vs 2 vs 3 terroirs
    assert.equal(G.epicerieTerroirMult(1), 1);
    assert.equal(G.epicerieTerroirMult(2), 1.15);
    assert.equal(G.epicerieTerroirMult(3), 1.3);

    // Composition Huile truffe & cèpe (Grand Classique + 2 terroirs : ferme + champi)
    assert.equal(G.setEpicerieBase('oils', 'oliveOil'), true);
    assert.equal(G.setEpicerieVessel('oils', 'oilAmphora'), true);
    G.clearEpicerieIngs('oils');
    G.toggleEpicerieIng('oils', 'truffle');
    G.toggleEpicerieIng('oils', 'cepe');
    const pv = G.epiceriePreview('oils');
    assert.equal(pv.can, true);
    assert.equal(pv.harmony.classic.id, 'huileTruffeCepe');
    assert.equal(pv.harmony.stars, 3);
    assert.equal(pv.harmony.terroirs.length, 2);
    assert.equal(pv.harmony.terroirMult, 1.15);

    // Lancement de l'infusion + geste gratuit « Agiter » (Cuvée d'épicier)
    assert.equal(G.startEpicerie('oils'), true);
    const jar0 = state.epicerie.jars[0];
    assert.ok(jar0);
    assert.equal(G.epicerieJarCanCare(jar0), true);
    const beforeUntil = jar0.until;
    assert.equal(G.careEpicerieJar(0), true);
    assert.equal(jar0.cared, true);
    assert.ok(jar0.until < beforeUntil, 'Agiter raccourcit le temps restant');
    assert.equal(G.epicerieJarCanCare(jar0), false);

    // Avancer le temps et récolter
    let fakeT = jar0.until + 2000;
    setClock(() => fakeT);
    try {
        assert.equal(G.epicerieJarReady(jar0), true);
        const res = G.collectEpicerieJar(0);
        assert.ok(res);
        assert.equal(res.qty, 3);
        assert.equal(res.cuvee, true);
        assert.ok(res.q >= 1, 'Cuvée octroie +1 qualité');
        assert.equal(state.epicerie.carnet.huileTruffeCepe, true);

        const cid = res.id;
        const creation = G.epicerieOf(cid);
        assert.ok(creation);
        assert.equal(creation.cuvee, true);
        assert.equal(G.epicerieStock(cid), 3);

        // Renommer, favori, vente
        assert.equal(G.renameEpicerie(cid, 'Or Noir de la Vallée'), true);
        assert.equal(G.epicerieOf(cid).name, 'Or Noir de la Vallée');
        assert.equal(G.toggleEpicerieFav(cid), true);
        assert.equal(G.isEpicerieFav(cid), true);
        const moneyBefore = state.money;
        assert.equal(G.sellEpicerie(cid, 1), true);
        assert.ok(state.money > moneyBefore);
        assert.equal(G.epicerieStock(cid), 2);

        // Offrande à un villageois (Lucie adore les huiles)
        assert.equal(G.giftEpicerie('lucie', cid), true);
        assert.equal(G.giftEpicerie('lucie', cid), false, 'une seule offrande par jour et par villageois');
        assert.equal(G.epicerieStock(cid), 1);

        // Commande du Comptoir
        state.epicerie.stock[cid] = 5;
        state.epicerie.orders = [{ id: 'eo_test', vid: 'lucie', kind: 'oils', minStars: 2, minTerroirs: 2, minQ: 0, qty: 2 }];
        assert.equal(G.epicerieOrderMatches(state.epicerie.orders[0]).length, 1);
        const payEst = G.epicerieOrderPay(state.epicerie.orders[0], cid);
        assert.ok(payEst > 0);
        assert.equal(G.deliverEpicerieOrder('eo_test', cid), true);
        assert.equal(state.epicerie.orders.length, 0);
        assert.equal(G.epicerieStock(cid), 3);

        // Carnet : 16 Grands Classiques débloquent +1 Ruban de prestige
        for (const cl of EPICERIE_CLASSICS.slice(0, 16)) state.epicerie.carnet[cl.id] = true;
        const rubBefore = state.prestige.rubans || 0;
        assert.ok(G.epicerieCarnetClaimable() >= 4);
        assert.equal(G.claimEpicerieCarnet(EPICERIE_CARNET.ribbonAt), true);
        assert.equal(state.prestige.rubans, rubBefore + 1);

        // Suppression sécurisée : bloquée si la création est en bocal, réussie sinon
        G.loadEpicerieDraft(cid);
        assert.equal(G.startEpicerie('oils'), true);
        assert.equal(G.deleteEpicerie(cid), false, 'refuse tant qu’un bocal infuse cette création');
        state.epicerie.jars = state.epicerie.jars.map(() => null);
        assert.equal(G.deleteEpicerie(cid), true);
        assert.equal(G.epicerieOf(cid), null);

        // Hors-ligne (epicerieOffline)
        // 1.218 : « Meilleur accord » ne propose que des recettes déjà créées
        assert.equal(G.epicerieBestAccord('salts'), false);
        G.clearEpicerieIngs('salts');
        G.toggleEpicerieIng('salts', 'truffle');
        assert.equal(G.startEpicerie('salts'), true);
        state.epicerie.jars[0].ready = true;
        assert.ok(G.collectEpicerieJar(0));
        G.clearEpicerieIngs('salts');
        assert.equal(G.epicerieBestAccord('salts'), true);
        assert.equal(G.startEpicerie('salts'), true);
        const saltJar = state.epicerie.jars[0];
        fakeT = saltJar.until + 5000;
        assert.equal(G.epicerieOffline(), 1);
        assert.equal(saltJar.ready, true);
        const saltRes = G.collectEpicerieJar(0);
        assert.ok(saltRes);

        // Conservation au Prestige (créations & Carnet gardés ; stock, bocaux et commandes vidés)
        state.stats.earnedRun = 1000000;
        state.level = 100;
        assert.equal(G.doPrestige(), true);
        assert.ok(state.epicerie.creations[saltRes.id], 'création conservée après Prestige');
        assert.equal(Object.keys(state.epicerie.carnet).length, 17, 'Carnet conservé après Prestige');
        assert.equal(Object.keys(state.epicerie.stock).length, 0, 'stock vidé après Prestige');
        assert.equal(state.epicerie.jars.length, 0, 'bocaux vidés après Prestige');
    } finally {
        setClock(() => Date.now());
    }
});

test('v1.188 — champignons classés en Récoltes et poissons de mer en Pêche (jamais en Bêtes)', () => {
    G.loadGame();
    state.settings.reserve = false;
    const champiIds = ['parisMush', 'oysterGrey', 'oysterGold', 'oysterPink', 'chanterelle', 'trompette', 'piedMouton', 'cepe', 'enoki', 'morille', 'lionMane', 'reishi'];
    for (const id of champiIds) {
        assert.ok(ITEMS[id], `champignon présent : ${id}`);
        assert.equal(ITEMS[id].champi, true, `${id} porte le drapeau champi: true`);
    }
    const seaIds = ['sardine', 'mackerel', 'shrimp', 'seabass', 'lobster', 'squid', 'bream', 'skate', 'tuna', 'monkfish', 'swordfish'];
    for (const id of seaIds) {
        assert.equal(ITEMS[id].sea, true, `${id} porte le drapeau sea: true`);
    }

    // Vérifier que sellAllPreview passe bien (it.type, it) au filtre
    state.inventory = { parisMush: 4, cepe: 2, milk: 5, tuna: 3 };
    const isHarvest = (t, it) => t === 'crop' || t === 'tree' || !!(it && it.champi);
    const isFish = (t, it) => t === 'fish' || !!(it && it.sea);
    const isAnimal = (t, it) => t === 'product' && !(it && (it.champi || it.sea));

    assert.equal(G.sellAllPreview(isHarvest).count, 6, 'Récoltes contient les champignons (4 + 2)');
    assert.equal(G.sellAllPreview(isFish).count, 3, 'Pêche contient les poissons de mer (3)');
    assert.equal(G.sellAllPreview(isAnimal).count, 5, 'Bêtes ne contient que le lait (5), ni champignons ni poissons de mer');
});
