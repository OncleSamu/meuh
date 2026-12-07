// 1.200 : La Haute Pâtisserie — intégrité des données, zéro émoji, 3 architectures emblématiques,
// visibilité de chacune des 7 couches en Vitrine et En coupe, geste Glacer, Carnet & savoir-faire,
// Commandes de Cérémonie, Vitrine du Salon, Table d'hôtes et Prestige.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { setClock } from '../../src/core/clock.js';
import { state, newState, setState } from '../../src/core/state.js';
import { ITEMS } from '../../src/data/items.js';
import {
    PAT_LVL,
    PAT_SHAPES,
    PAT_BASES,
    PAT_CREAMS,
    PAT_INSERTS,
    PAT_GLAZE_STYLES,
    PAT_GLAZE_COLORS,
    PAT_DECORS,
    PAT_STANDS,
    PAT_CLASSICS,
    PAT_BOOK_TIERS,
} from '../../src/data/patisserie.js';
import { patisserieSvg } from '../../src/art/patisserie.js';
import * as G from '../../src/systems/index.js';

function boot(lvl = 65) {
    const s = newState();
    s.level = lvl;
    s.money = 5_000_000;
    s.stats.earnedRun = 10_000_000;
    for (const k of [
        'egg', 'cream', 'butter', 'sugar', 'flour', 'almond', 'hazelnut', 'pistachio', 'darkChoc', 'vanilla',
        'strawberry', 'raspberry', 'cherry', 'passionFruit', 'lavender', 'saffron', 'champagne', 'coffee',
        'bread', 'soup', 'cake', 'tea', 'lemon',
    ]) {
        s.inventory[k] = 50;
    }
    setState(s);
    setClock(() => 1_750_000_000_000);
    return s;
}

// Normalise les IDs uniques par SVG pour comparer la géométrie et les couleurs réelles
const normSvg = svg => svg.replace(/-(?:st|gl|gz|gzt|cl|tcl|pm)-\d+/g, '-ID');

test('v1.200 Haute Pâtisserie : zéro émoji, 3 architectures et 100 % des ingrédients valides dans ITEMS', () => {
    const emojiRe = /[\u{1F300}-\u{1FAFF}]/u;
    for (const rel of [
        '../../src/data/patisserie.js',
        '../../src/art/patisserie.js',
        '../../src/systems/patisserie.js',
        '../../src/ui/views/patisserie.js',
        '../../src/styles/95-patisserie.css',
    ]) {
        const txt = readFileSync(new URL(rel, import.meta.url), 'utf8');
        assert.equal(emojiRe.test(txt), false, `Aucun émoji dans ${rel}`);
    }
    assert.equal(PAT_LVL, 42);
    assert.deepEqual(PAT_SHAPES.map(s => s.id), ['entremet', 'tarte', 'pieceMontee']);
    assert.equal(PAT_BASES.length, 8);
    assert.equal(PAT_CREAMS.length, 11);
    assert.equal(PAT_INSERTS.length, 12);
    assert.equal(PAT_GLAZE_STYLES.length, 5);
    assert.equal(PAT_GLAZE_COLORS.length, 9);
    assert.equal(PAT_DECORS.length, 8);
    assert.equal(PAT_STANDS.length, 6);
    assert.equal(PAT_CLASSICS.length, 18);
    assert.equal(PAT_BOOK_TIERS.length, 5);
    for (const b of PAT_BASES) assert.ok(ITEMS[b.id], `Base valide : ${b.id}`);
    for (const c of PAT_CREAMS) assert.ok(ITEMS[c.id], `Crème valide : ${c.id}`);
    for (const ins of PAT_INSERTS) assert.ok(ITEMS[ins.id], `Insert valide : ${ins.id}`);
    for (const d of PAT_DECORS) if (d.item) assert.ok(ITEMS[d.item], `Décor valide : ${d.item}`);
    for (const cl of PAT_CLASSICS) {
        assert.ok(['entremet', 'tarte', 'pieceMontee'].includes(cl.shape), `Classique ${cl.id} sur une des 3 architectures`);
    }
});

test('v1.200 Haute Pâtisserie : chaque couche modifie visiblement le sprite SVG en Vitrine ET En coupe', () => {
    const baseCfg = {
        shape: 'entremet',
        base: 'almond',
        cream: 'vanilla',
        inserts: ['strawberry'],
        glazeStyle: 'miroir',
        glazeCol: 'rubis',
        decors: ['fruits'],
        stand: 'porcelaine',
    };

    // IDs uniques entre deux appels consécutifs
    const a = patisserieSvg(baseCfg, 'lg', { cut: false });
    const b = patisserieSvg(baseCfg, 'lg', { cut: false });
    assert.notEqual(a, b, 'IDs de gradients uniques par SVG');

    for (const cut of [false, true]) {
        const ref = normSvg(patisserieSvg(baseCfg, 'lg', { cut }));
        const mode = cut ? 'En coupe' : 'Vitrine';
        assert.notEqual(normSvg(patisserieSvg({ ...baseCfg, shape: 'tarte' }, 'lg', { cut })), ref, `Architecture tarte visible (${mode})`);
        assert.notEqual(normSvg(patisserieSvg({ ...baseCfg, shape: 'pieceMontee' }, 'lg', { cut })), ref, `Architecture pieceMontee visible (${mode})`);
        assert.notEqual(normSvg(patisserieSvg({ ...baseCfg, base: 'pistachio' }, 'lg', { cut })), ref, `Base visible (${mode})`);
        assert.notEqual(normSvg(patisserieSvg({ ...baseCfg, cream: 'darkChoc' }, 'lg', { cut })), ref, `Crème visible (${mode})`);
        assert.notEqual(normSvg(patisserieSvg({ ...baseCfg, inserts: [] }, 'lg', { cut })), ref, `Insert 1 visible (${mode})`);
        assert.notEqual(normSvg(patisserieSvg({ ...baseCfg, inserts: ['strawberry', 'passionFruit'] }, 'lg', { cut })), ref, `Insert 2 visible (${mode})`);
        assert.notEqual(normSvg(patisserieSvg({ ...baseCfg, glazeStyle: 'velours' }, 'lg', { cut })), ref, `Style velours visible (${mode})`);
        assert.notEqual(normSvg(patisserieSvg({ ...baseCfg, glazeStyle: 'drip' }, 'lg', { cut })), ref, `Style drip visible (${mode})`);
        assert.notEqual(normSvg(patisserieSvg({ ...baseCfg, glazeStyle: 'naked' }, 'lg', { cut })), ref, `Style naked visible (${mode})`);
        assert.notEqual(normSvg(patisserieSvg({ ...baseCfg, glazeStyle: 'meringue' }, 'lg', { cut })), ref, `Style meringue visible (${mode})`);
        assert.notEqual(normSvg(patisserieSvg({ ...baseCfg, glazeCol: 'pistache' }, 'lg', { cut })), ref, `Couleur glaçage visible (${mode})`);
        assert.notEqual(normSvg(patisserieSvg({ ...baseCfg, decors: ['macarons', 'feuilleOr'] }, 'lg', { cut })), ref, `Décors visibles (${mode})`);
        assert.notEqual(normSvg(patisserieSvg({ ...baseCfg, stand: 'cloche' }, 'lg', { cut })), ref, `Présentoir visible (${mode})`);
    }

    // Vue Vitrine vs Vue En coupe distinctes sur les 3 architectures
    for (const sh of PAT_SHAPES) {
        const v = normSvg(patisserieSvg({ ...baseCfg, shape: sh.id, inserts: ['strawberry', 'passionFruit'] }, 'lg', { cut: false }));
        const c = normSvg(patisserieSvg({ ...baseCfg, shape: sh.id, inserts: ['strawberry', 'passionFruit'] }, 'lg', { cut: true }));
        assert.ok(v.includes('<svg') && c.includes('EN COUPE'));
        assert.notEqual(v, c, `Vitrine et En coupe distinctes pour ${sh.id}`);
    }
});

test('v1.200 Haute Pâtisserie : dressage, Glacer, Carnet + Savoir-faire, Favori/Renommer, Salon, Table, Cérémonie & Prestige', () => {
    boot(65);
    const P = G.ensurePatisserie();
    assert.equal(G.patisserieOpen(), true);

    // Charger un Grand Classique directement depuis le Carnet
    assert.equal(G.loadPatClassic('fraisier'), true);
    const pv = G.previewPat();
    assert.ok(pv.classic && pv.classic.id === 'fraisier', 'Grand Classique Fraisier Royal détecté');
    assert.equal(pv.stars, 3);
    assert.equal(pv.canCraft, true);
    assert.equal(G.saveCurrentPatRecipe(), true);
    assert.equal(P.saved.length, 1);

    // Lancer le dressage, appliquer Glacer, puis récolter
    assert.equal(G.startPatSlot(0), true);
    const tEnd0 = P.slots[0].endAt;
    assert.equal(G.patCareCount(), 1);
    assert.equal(G.carePatSlot(0), true);
    assert.ok(P.slots[0].endAt < tEnd0);
    const endT = P.slots[0].endAt + 5000;
    setClock(() => endT);
    assert.equal(G.patReadyCount(), 1);
    assert.equal(G.collectPatSlot(0), 3);
    assert.equal(G.patBookCount(), 1, 'Fraisier Royal enregistré au Carnet');

    // Suivi des ingrédients & savoir-faire travaillés dans le Carnet
    const prog = G.patIngredientProgress();
    assert.equal(prog.basesDone, 1);
    assert.equal(prog.creamsDone, 1);
    assert.equal(prog.insertsDone, 1);
    assert.equal(prog.shapesDone, 1);

    const pat = G.myPatisseries()[0];
    assert.equal(G.patStock(pat.id), 3);
    assert.equal(G.togglePatFav(pat.id), true);
    assert.equal(G.renamePat(pat.id, 'Fraisier d’Or'), true);
    assert.equal(pat.name, 'Fraisier d’Or');

    // Vitrine du Salon : exposer le gâteau booste salonPatBonus()
    assert.equal(G.salonPatBonus(), 1.0);
    assert.equal(G.setSalonPatSlot(0, pat.id), true);
    assert.ok(G.salonPatBonus() > 1.1, 'Bonus Vitrine du Salon actif');

    // Table d'hôtes : Dessert Haute Pâtisserie
    state.machines.push(G.newMachine('counter'));
    G.ensureTable();
    const dCands = G.tableCandidates('dessert');
    assert.ok(dCands.some(c => c.ref === 'pat:' + pat.id), 'Pâtisserie disponible en Dessert à la Table d’hôtes');

    // Commande de Cérémonie correspondante
    P.orders = [
        {
            id: 'pto_test',
            vid: 'odette',
            ceremony: 'mariage',
            title: 'Mariage au village',
            mult: 2.1,
            renom: 2,
            qty: 1,
            reqs: [
                { kind: 'shape', val: 'entremet', text: 'Entremets' },
                { kind: 'insert', val: 'strawberry', text: 'Insert Fraise' },
            ],
            expiresAt: 1_900_000_000_000,
        },
    ];
    assert.equal(G.patOrdersReady(), 1);
    assert.equal(G.patMatchesOrder(pat, P.orders[0]), true);
    assert.equal(G.deliverPatOrder('pto_test', pat.id), true);
    assert.equal(G.patStock(pat.id), 2);

    // Prestige : livre de recettes, carnet, ingrédients travaillés et créations conservés ; stock et vitrine remis à zéro
    state.level = 100;
    state.stats.earnedRun = 10_000_000;
    assert.equal(G.doPrestige(), true);
    assert.equal(state.patisserie.saved.length, 1, 'Livre de recettes conservé au Prestige');
    assert.equal(state.patisserie.book.fraisier, true, 'Carnet conservé au Prestige');
    assert.equal(state.patisserie.usedBases.almond, true, 'Savoir-faire conservé au Prestige');
    assert.deepEqual(state.patisserie.stock, {}, 'Stock remis à zéro au Prestige');
});

test('v1.200 Ferme de test niveau 100 : buildTestFarm100 passe tout le cycle loadGame() sans erreur', async () => {
    boot(12);
    const prevLvl = state.level;
    const json = G.buildTestFarm100();
    assert.equal(state.level, prevLvl, 'État courant inchangé après génération');
    const { save } = await G.readCode(json);
    assert.equal(save.level, 100);
    assert.equal(save.money, 50_000_000);
    assert.equal(Object.keys(save.domWine.plots).length, 5);
    assert.equal(Object.keys(save.domWine.book).length, 3);
    assert.equal(Object.keys(save.patisserie.book).length, 3);
    assert.ok(save.patisserie.slots.filter(Boolean).length >= 2);
    // Vérifier le chargement complet via replaceSave + loadGame + offlineProgress (comme au vrai redémarrage)
    const { setStore } = await import('../../src/core/state.js');
    const mem = new Map();
    setStore({ getItem: k => mem.get(k) || null, setItem: (k, v) => mem.set(k, v), removeItem: k => mem.delete(k) });
    assert.equal(G.replaceSave(json), true);
    G.loadGame();
    assert.equal(G.loadIssue, null, 'Aucune restauration / erreur au chargement');
    assert.equal(state.level, 100);
    assert.equal(state.renown, 120);
    G.offlineProgress();
    G.ensureQuests();
    G.checkNewAchievements();
    // Les 2 variétés de raisin du Labo ont un schéma complet (base, génome, fixée) et remontent au Chai
    assert.equal(state.genetics.vars.gv1.base, 'grape');
    assert.equal(state.genetics.vars.gv1.fixed, true);
    assert.equal(G.junkVarieties().length, 0);
    assert.equal(G.fixedVarieties().length, 2);
    assert.ok(G.domWineSources().some(x => x.src === 'v:gv1'), 'Cépage du Labo visible dans le Chai');

    // Non-régression : une sauvegarde contenant d'anciennes variétés incomplètes (sans g ni base) est réparée sur place
    state.genetics.vars.broken1 = { id: 'broken1', crop: 'grape', name: 'Pinot Ancien', traits: ['sweet', 'yield'], gen: 2 };
    state.genetics.vars.broken2 = { id: 'broken2', crop: 'unknown_item_xyz', name: 'Invalide' };
    G.ensureGenetics();
    assert.equal(state.genetics.vars.broken1.base, 'grape');
    assert.equal(state.genetics.vars.broken1.fixed, true);
    assert.ok(state.genetics.vars.broken1.g && state.genetics.vars.broken1.g.t && state.genetics.vars.broken1.g.l);
    assert.equal(state.genetics.vars.broken2, undefined, 'Variété sans espèce valide écartée proprement');
    assert.doesNotThrow(() => {
        G.junkVarieties();
        G.varieties();
        G.fixedVarieties();
        G.plantParents();
        G.salonCandidates();
    });
});
