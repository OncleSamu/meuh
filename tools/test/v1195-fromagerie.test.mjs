// 1.195 : La Fromagerie d'Artisan — intégrité des données, SVG sur mesure, claies, Affinage Maître,
// mode Boucle hors-ligne, 18 Grands Classiques, Prestige, Table d'hôtes et Coffrets Prestige.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { setClock } from '../../src/core/clock.js';
import { state, newState, setState } from '../../src/core/state.js';
import { ITEMS } from '../../src/data/items.js';
import {
    FROMAGE_LVL,
    FROMAGE_BATCH,
    FROMAGE_SHAPES,
    FROMAGE_BOARDS,
    FROMAGE_SEALS,
    FROMAGE_MILKS,
    FROMAGE_RINDS,
    FROMAGE_HEARTS,
    FROMAGE_CLASSICS,
    FROMAGE_BOOK_TIERS,
} from '../../src/data/fromagerie.js';
import { fromageSvg } from '../../src/art/fromagerie.js';
import * as G from '../../src/systems/index.js';

function boot(lvl = 60) {
    const s = newState();
    s.level = lvl;
    s.money = 500000;
    s.stats.earnedRun = 5000000;
    setState(s);
    setClock(() => 1_700_000_000_000);
    return s;
}

test('v1.195 : zéro émoji Unicode dans les modules Fromagerie et ingrédients 100 % valides dans ITEMS', () => {
    const emojiRe = /[\u{1F300}-\u{1FAFF}]/u;
    for (const rel of [
        '../../src/data/fromagerie.js',
        '../../src/art/fromagerie.js',
        '../../src/systems/fromagerie.js',
        '../../src/ui/views/fromagerie.js',
    ]) {
        const txt = readFileSync(new URL(rel, import.meta.url), 'utf8');
        assert.equal(emojiRe.test(txt), false, `Aucun émoji dans ${rel}`);
    }
    assert.equal(FROMAGE_MILKS.length, 11);
    assert.equal(FROMAGE_RINDS.length, 6);
    assert.equal(FROMAGE_HEARTS.length, 20);
    assert.equal(FROMAGE_SHAPES.length, 6);
    assert.equal(FROMAGE_BOARDS.length, 5);
    assert.equal(FROMAGE_SEALS.length, 5);
    assert.equal(FROMAGE_CLASSICS.length, 18);
    assert.equal(FROMAGE_BOOK_TIERS.length, 5);
    for (const m of FROMAGE_MILKS) assert.ok(ITEMS[m.id], `Lait valide : ${m.id}`);
    for (const r of FROMAGE_RINDS) if (r.need) assert.ok(ITEMS[r.need], `Affinage valide : ${r.need}`);
    for (const h of FROMAGE_HEARTS) assert.ok(ITEMS[h.id], `Cœur valide : ${h.id}`);
    for (const cl of FROMAGE_CLASSICS) {
        assert.ok(FROMAGE_MILKS.some(m => m.id === cl.milk), `Classic milk ${cl.id}`);
        assert.ok(FROMAGE_RINDS.some(r => r.id === cl.rind), `Classic rind ${cl.id}`);
        if (cl.heart) assert.ok(FROMAGE_HEARTS.some(h => h.id === cl.heart), `Classic heart ${cl.id}`);
        assert.ok(FROMAGE_SHAPES.some(s => s.id === cl.shape), `Classic shape ${cl.id}`);
        assert.ok(FROMAGE_BOARDS.some(b => b.id === cl.board), `Classic board ${cl.id}`);
        assert.ok(FROMAGE_SEALS.some(s => s.id === cl.seal), `Classic seal ${cl.id}`);
    }
});

test('v1.195 : fromageSvg génère des SVG sur mesure distincts sans collision d’ID de gradient', () => {
    const svgA = fromageSvg({ milk: 'milk', rind: 'fleurie', heart: 'truffle', shape: 'meule', board: 'or', seal: 'royal', classic: true }, 'lg');
    const svgB = fromageSvg({ milk: 'goatMilk', rind: 'cendree', heart: 'lavender', shape: 'buche', board: 'ardoise', seal: 'vallee' }, 'md');
    const svgC = fromageSvg({ milk: 'alpineMilk', rind: 'pressee', heart: 'walnut', shape: 'pyramide', board: 'cloche', seal: 'alpage' }, 'sm');
    assert.ok(svgA.includes('<svg class="fm-svg lg"'));
    assert.ok(svgB.includes('<svg class="fm-svg"'));
    assert.ok(svgC.includes('<svg class="fm-svg sm"'));
    // Vérifier absence de collision d'IDs de dégradés
    const idA = svgA.match(/id="fr-r-(\d+)"/)?.[1];
    const idB = svgB.match(/id="fr-r-(\d+)"/)?.[1];
    assert.ok(idA && idB && idA !== idB, 'Chaque SVG possède ses propres IDs de gradient');
    // Vérifier présence des détails spécifiques (ligne de cendre, cloche en verre, ruban plateau d'or)
    assert.ok(svgB.includes('stroke-dasharray="4.5 1.4"'), 'Ligne de cendre rendue sur croûte cendrée');
    assert.ok(svgC.includes('rgba(216,243,255,0.22)'), 'Cloche en verre rendue sur support cloche');
    for (const sh of FROMAGE_SHAPES) {
        const out = fromageSvg({ milk: 'sheepMilk', rind: 'persillee', heart: 'fig', shape: sh.id, board: 'feuille', seal: 'abbaye' });
        assert.ok(out.startsWith('<svg') && out.endsWith('</svg>'), `SVG valide pour moule ${sh.id}`);
    }
});

test('v1.195 : cycle complet claie, Retourner & Brosser (Affinage Maître), Grand Classique et Carnet', () => {
    let t = 1_700_000_000_000;
    boot(FROMAGE_LVL);
    setClock(() => t);
    state.inventory.milk = 10;
    state.inventory.truffle = 4;

    G.setFromageMilk('milk');
    G.setFromageRind('fleurie');
    G.setFromageHeart('truffle');
    G.setFromageShape('meule');
    G.setFromageBoard('or');
    G.setFromageSeal('royal');

    const pv = G.fromagePreview();
    assert.equal(pv.classic?.id, 'brie_truffe', 'Grand Classique Brie Royal à la Truffe détecté');
    assert.equal(pv.stars, 3);
    assert.equal(pv.can, true);

    assert.equal(G.fromageStart(null, 'Mon Brie Truffé', false, true), true);
    assert.equal(state.inventory.milk, 7, '3 laits de vache consommés');
    assert.equal(state.inventory.truffle, 3, '1 truffe consommée');

    const sh = state.fromagerie.shelves[0];
    const beforeUntil = sh.until;
    assert.equal(G.fromageShelfCanCare(sh), true);
    assert.equal(G.fromageCare(0), true);
    assert.equal(sh.cared, true);
    assert.ok(sh.until < beforeUntil, 'Retourner raccourcit le temps restant de 15 %');

    // Avancer le temps et récolter
    t = sh.until + 1000;
    assert.equal(G.fromageShelfReady(sh), true);
    const res = G.fromageCollect(0, true);
    assert.ok(res);
    assert.equal(res.qty, FROMAGE_BATCH);
    assert.equal(res.q, 1, 'Affinage Maître octroie +1 qualité');
    assert.equal(G.fromageStock(res.id), FROMAGE_BATCH);
    assert.equal(state.fromagerie.book.brie_truffe, true, 'Grand Classique inscrit au Carnet');
    assert.equal(G.fromageOf(res.id).name, 'Mon Brie Truffé');
    const prog = G.fromageIngredientProgress();
    assert.equal(prog.milksDone, 1, 'Lait travaillé suivi au Carnet');
    assert.equal(prog.rindsDone, 1, 'Croûte travaillée suivie au Carnet');
    assert.equal(prog.heartsDone, 1, 'Cœur travaillé suivi au Carnet');
    assert.equal(prog.shapesDone, 1, 'Moule travaillé suivi au Carnet');

    // Renommer & vendre
    assert.equal(G.fromageRename(res.id, 'Brie Suprême'), true);
    assert.equal(G.fromageOf(res.id).name, 'Brie Suprême');
    const moneyBefore = state.money;
    assert.equal(G.fromageSell(res.id, 1), true);
    assert.ok(state.money > moneyBefore);
    assert.equal(G.fromageStock(res.id), 1);

    // Paliers Carnet (simuler 12 classiques pour tester le Ruban de Prestige)
    for (let i = 0; i < 12; i++) state.fromagerie.book[FROMAGE_CLASSICS[i].id] = true;
    const rubBefore = state.prestige.rubans;
    assert.equal(G.fromageBookClaim('fm4'), true);
    assert.equal(state.prestige.rubans, rubBefore + 1, 'Palier 12/18 offre +1 Ruban de Prestige');
});

test('v1.195 : mode Boucle hors-ligne, Terroirs croisés et préservation au Prestige', () => {
    let t = 1_700_000_000_000;
    boot(100);
    setClock(() => t);
    state.inventory.sikaMilk = 12;
    state.inventory.walnut = 12;

    // Lait d'Asie + Noix de la Vallée = Terroirs croisés (+20 %)
    G.setFromageMilk('sikaMilk');
    G.setFromageRind('fleurie');
    G.setFromageHeart('walnut');
    const pv = G.fromagePreview();
    assert.equal(pv.crossTerroir, true, 'Terroirs croisés détecté entre Asie et Ferme');

    assert.equal(G.fromageStart(null, 'Tomme Sika-Noix', true, true), true);
    // Avancer de 4 heures hors-ligne → plusieurs fournées en boucle récoltées !
    t += 4 * 3600 * 1000;
    const count = G.fromagerieOffline();
    assert.ok(count >= 3, `Plusieurs cycles bouclés hors-ligne (${count})`);
    const created = G.myFromages()[0];
    assert.ok(created && G.fromageStock(created.id) >= FROMAGE_BATCH * 3);

    // Prestige : créations & carnet conservés, stock & claies remis à zéro
    state.fromagerie.book.brie_truffe = true;
    assert.equal(G.doPrestige(null, null), true);
    assert.ok(state.fromagerie.creations[created.id], 'Création conservée au Prestige');
    assert.equal(state.fromagerie.book.brie_truffe, true, 'Carnet conservé au Prestige');
    assert.equal(Object.keys(state.fromagerie.stock).length, 0, 'Stock vidé au Prestige');
    assert.equal(state.fromagerie.shelves.length, 0, 'Claies vidées au Prestige');
});

test('v1.195 : intégration Table d’hôtes (Accord Fromage & Cuvée +20 %) et Coffrets Prestige Maison', () => {
    let t = 1_700_000_000_000;
    boot(70);
    setClock(() => t);
    state.machines.push(G.newMachine('counter'));
    G.ensureCounter();
    G.ensureCave();
    state.cave.reserve.push({ uid: 'v1', id: 'redWine', n: 3, rank: 2, stage: 2, name: 'Grand Cru' });
    state.inventory.milk = 10;
    state.inventory.truffle = 4;
    state.inventory.ratatouille = 4;
    state.inventory.pie = 4;
    state.inventory.darkChoc = 4;

    // Produire un fromage d'artisan
    G.fromageLoadClassic('brie_truffe');
    assert.equal(G.fromageStart(null, '', false, true), true);
    t = state.fromagerie.shelves[0].until + 1000;
    const res = G.fromageCollect(0, true);
    assert.ok(res && G.fromageStock(res.id) === 2);

    // 1. Table d'hôtes : entrée fromage + plat + dessert + vin de la Cave
    const starters = G.tableCandidates('starter');
    assert.ok(starters.some(x => x.ref === 'fromage:' + res.id), 'Fromage d’artisan proposé en Entrée à la Table');
    assert.equal(G.tableSetSlot('starter', 'fromage:' + res.id), true);
    assert.equal(G.tableSetSlot('main', 'item:ratatouille'), true);
    assert.equal(G.tableSetSlot('dessert', 'item:pie'), true);
    assert.equal(G.tableSetSlot('drink', 'cave:v1'), true);
    const tpv = G.tablePreview();
    assert.equal(tpv.ready, true);
    assert.ok(tpv.tags.some(tg => tg.id === 'fromageAccord'), 'Accord Fromage & Cuvée +20 % activé');
    assert.equal(G.tableStart(), true);
    assert.equal(G.fromageStock(res.id), 1, '1 fromage consommé au service de la Table d’hôtes');

    // 2. Maison : Coffrets Prestige utilise le 2e fromage dans le slot signature
    const perfs = G.prestigePerfs();
    assert.ok(perfs.some(x => x.ref === 'fm:' + res.id), 'Fromage d’artisan éligible aux Coffrets Prestige');
    assert.equal(G.setPrestigeSlot('drink', 'cave:0'), true);
    assert.equal(G.setPrestigeSlot('conf', 'item:darkChoc'), true);
    assert.equal(G.setPrestigeSlot('perf', 'fm:' + res.id), true);
    const box = G.craftPrestigeBox();
    assert.ok(box, 'Coffret Prestige assemblé avec un fromage d’artisan');
    assert.equal(G.fromageStock(res.id), 0, 'Fromage consommé pour le Coffret Prestige');
});
