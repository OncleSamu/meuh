// 1.200 : La Haute Pâtisserie — intégrité des données, zéro émoji, double vue SVG Vitrine / En coupe,
// 7 couches personnalisables, geste Glacer, boucle hors-ligne, Commandes de Cérémonie, Vitrine du Salon,
// Table d'hôtes (Dessert Signature + Accord Dessert & Boisson), Coffrets Prestige, Armand et Prestige.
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
        'bread', 'soup', 'cake', 'tea',
    ]) {
        s.inventory[k] = 50;
    }
    setState(s);
    setClock(() => 1_750_000_000_000);
    return s;
}

test('v1.200 Haute Pâtisserie : zéro émoji et 100 % des ingrédients valides dans ITEMS', () => {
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
    assert.equal(PAT_SHAPES.length, 7);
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
});

test('v1.200 Haute Pâtisserie : patisserieSvg rend distinctement la vue Vitrine et la vue En coupe pour les 7 architectures', () => {
    const cfg = {
        shape: 'pieceMontee',
        base: 'pistachio',
        cream: 'vanilla',
        inserts: ['strawberry', 'passionFruit'],
        glazeStyle: 'miroir',
        glazeCol: 'rubis',
        decors: ['macarons', 'feuilleOr'],
        stand: 'cloche',
    };
    const vitrine = patisserieSvg(cfg, 'xl', { cut: false });
    const coupe = patisserieSvg(cfg, 'xl', { cut: true });
    assert.ok(vitrine.includes('<svg'));
    assert.ok(coupe.includes('EN COUPE'));
    assert.notEqual(vitrine, coupe, 'Vue Vitrine et vue En coupe sont distinctes');
    // Les deux inserts sont visibles en coupe
    assert.ok(coupe.includes('#d43548'), 'Insert fraise visible en coupe');
    assert.ok(coupe.includes('#eb9e1f'), 'Insert passion visible en coupe');

    for (const sh of PAT_SHAPES) {
        const s1 = patisserieSvg({ ...cfg, shape: sh.id }, 'md', { cut: false });
        const s2 = patisserieSvg({ ...cfg, shape: sh.id }, 'md', { cut: true });
        assert.ok(s1.includes('<svg') && s2.includes('<svg'), `Architecture ${sh.id} rendue dans les 2 modes`);
    }
});

test('v1.200 Haute Pâtisserie : dressage, Glacer, Grand Classique, Vitrine Salon, Table d’hôtes, Cérémonie & Prestige', () => {
    boot(65);
    const P = G.ensurePatisserie();
    assert.equal(G.patisserieOpen(), true);

    // Configurer le Grand Classique « Fraisier Royal » (entremet + almond + vanilla + strawberry)
    G.setPatDraft({
        shape: 'entremet',
        base: 'almond',
        cream: 'vanilla',
        inserts: ['strawberry'],
        glazeStyle: 'miroir',
        glazeCol: 'rubis',
        decors: ['fruits', 'feuilleOr'],
        stand: 'cloche',
        name: '',
    });
    const pv = G.previewPat();
    assert.ok(pv.classic && pv.classic.id === 'fraisier', 'Grand Classique Fraisier Royal détecté');
    assert.equal(pv.canCraft, true);
    assert.equal(G.saveCurrentPatRecipe(), true);
    assert.equal(P.saved.length, 1);

    // Lancer le dressage, appliquer Glacer, puis récolter
    assert.equal(G.startPatSlot(0), true);
    const tEnd0 = P.slots[0].endAt;
    assert.equal(G.carePatSlot(0), true);
    assert.ok(P.slots[0].endAt < tEnd0);
    const endT = P.slots[0].endAt + 5000;
    setClock(() => endT);
    assert.equal(G.collectPatSlot(0), 3);
    assert.equal(G.patBookCount(), 1, 'Fraisier Royal enregistré au Carnet');

    const pat = G.myPatisseries()[0];
    assert.equal(G.patStock(pat.id), 3);

    // Vitrine du Salon : exposer le gâteau booste salonPatBonus()
    assert.equal(G.salonPatBonus(), 1.0);
    assert.equal(G.setSalonPatSlot(0, pat.id), true);
    assert.ok(G.salonPatBonus() > 1.1, 'Bonus Vitrine du Salon actif');

    // Table d'hôtes : Dessert Haute Pâtisserie + Accord Dessert & Boisson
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
                { kind: 'glazeCol', val: 'rubis', text: 'Teinte Rubis' },
                { kind: 'insert', val: 'strawberry', text: 'Insert Fraise' },
            ],
            expiresAt: 1_900_000_000_000,
        },
    ];
    assert.equal(G.patMatchesOrder(pat, P.orders[0]), true);
    assert.equal(G.deliverPatOrder('pto_test', pat.id), true);
    assert.equal(G.patStock(pat.id), 2);

    // Prestige : livre de recettes, carnet et créations conservés ; stock et vitrine remis à zéro
    state.level = 100;
    state.stats.earnedRun = 10_000_000;
    assert.equal(G.doPrestige(), true);
    assert.equal(state.patisserie.saved.length, 1, 'Livre de recettes conservé au Prestige');
    assert.equal(state.patisserie.book.fraisier, true, 'Carnet conservé au Prestige');
    assert.deepEqual(state.patisserie.stock, {}, 'Stock remis à zéro au Prestige');
});
