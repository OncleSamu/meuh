// 1.273 : l'audit du menu (livre, statistiques, musée, cadeau du jour, guide)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { state, setStore } from '../../src/core/state.js';
import { ACHIEVEMENTS, BOOK_PAGES } from '../../src/data/meta.js';
import { GUIDE_PAGES } from '../../src/data/guide.js';
import { GEODES } from '../../src/data/mine.js';
import { MUSEUM_EXHIBITS, MUSEUM_EXHIBIT_IDS } from '../../src/data/museum.js';
import * as G from '../../src/systems/index.js';

const farm = (lvl = 100) => {
    setStore(null);
    G.loadGame();
    state.level = lvl;
    state.money = 1e9;
};

test('1.273 : un parfum fabriqué allume tout de suite la pastille du livre', () => {
    farm();
    state.perfume = { creations: { a: { id: 'a', name: 'A', made: 1, stars: 1 }, b: { id: 'b', name: 'B', made: 0, stars: 1 } } };
    const before = G.bookClaimable();
    state.perfume.creations.b.made = 1;
    assert.equal(G.bookClaimable(), before + 1);
});

test('1.273 : la page des variétés ne compte que les variétés fixées', () => {
    farm();
    state.genetics = { vars: {}, races: {}, stock: {} };
    for (let i = 0; i < 12; i++) state.genetics.vars['v' + i] = { id: 'v' + i, base: 'wheat', name: 'V' + i, fixed: i < 2 };
    const page = G.BOOK.find(p => p.id === 'varieties');
    assert.equal(G.pageCount(page), 2);
    assert.equal(G.pageReadyCount(page), 1);
    assert.equal(G.claimPageTier('varieties', 1), false);
});

test('1.273 : le record de cadeaux suivis dépasse sept jours, la semaine de cadeaux tourne toujours', () => {
    farm();
    const real = Date.now;
    const t0 = new Date(2026, 5, 1, 12).getTime();
    try {
        for (let i = 0; i < 20; i++) {
            Date.now = () => t0 + i * 86400000;
            assert.equal(G.dailyDue().streak, (i % 7) + 1);
            assert.ok(G.claimDaily());
        }
        assert.equal(state.records.streak, 20);
        // une ancienne sauvegarde, sans la vraie série, repart de sa case
        delete state.daily.run;
        Date.now = () => t0 + 20 * 86400000;
        assert.equal(G.dailyDue().run, state.daily.streak + 1);
        // un jour manqué : tout repart à un
        Date.now = () => t0 + 22 * 86400000;
        assert.equal(G.dailyDue().run, 1);
        assert.equal(G.dailyDue().streak, 1);
    } finally {
        Date.now = real;
    }
});

test('1.273 : l’origine des pièces nomme les ateliers récents et tait les lignes vides', () => {
    farm();
    assert.deepEqual(G.statsData().sources, []);
    state.income.fromagerie = 300;
    state.income.patisserie = 200;
    state.stats.earned = 600;
    assert.deepEqual(G.statsData().sources, [
        ['Fromagerie', 300],
        ['Pâtisserie', 200],
        ['Autres', 100],
    ]);
});

test('1.273 : le prix d’un doublon du musée suit l’Archéologue chevronné', () => {
    farm();
    const id = MUSEUM_EXHIBIT_IDS[0];
    assert.equal(G.museumDupePrice(id), MUSEUM_EXHIBITS[id].sell);
    state.skills.archMaster = 1;
    assert.equal(G.museumDupePrice(id), MUSEUM_EXHIBITS[id].sell * 2);
});

test('1.273 : chaque géode a son pluriel, et le guide du livre dit les bons nombres', () => {
    for (const g of Object.values(GEODES)) assert.match(g.many, /^Géodes /);
    const text = JSON.stringify(GUIDE_PAGES.find(p => p.id === 'book'));
    assert.ok(text.includes(`${BOOK_PAGES.length} pages`));
    assert.ok(text.includes(`${ACHIEVEMENTS.length} succès`));
});
