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
    assert.equal(DOMWINE_LVL, 25);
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
