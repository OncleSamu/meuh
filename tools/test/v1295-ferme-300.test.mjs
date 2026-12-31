// 1.295 : la ronde de la ferme, et les retouches de la ferme de base.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { state } from '../../src/core/state.js';
import { nb } from '../../src/core/format.js';
import { hush, emit, on } from '../../src/core/bus.js';
import { frenchSpaces } from '../../src/ui/typo.js';
import { empty, emptyGo, lab } from '../../src/ui/kit.js';
import { GUIDE_PAGES as GUIDE } from '../../src/data/guide.js';
import * as G from '../../src/systems/index.js';

const NB = '\u00a0';
function farm(level = 30) {
    G.loadGame();
    state.level = level;
    state.tutorial = { ...(state.tutorial || {}), done: true };
    for (const k in state.inventory) state.inventory[k] = 0;
    for (const p of state.grid.slice(0, 3)) Object.assign(p, { isUnlocked: true, itemId: 'wheat', isReady: true, isWatered: true, progress: 100 });
    return state;
}

test('la ronde ouvre au niveau 12 et ne compte que ce qui attend', () => {
    farm(11);
    assert.equal(G.rondeOpen(), false);
    assert.equal(G.rondeTodo(), 0);
    farm(12);
    assert.equal(G.rondeOpen(), true);
    assert.ok(G.rondePlan().some(x => x.stop.id === 'field' && x.n >= 3));
});

test('un arrêt fait le même geste que son écran, et rend ce qui est entré', () => {
    farm();
    const before = state.inventory.wheat || 0;
    const r = G.rondeRun('field');
    assert.ok(r.done >= 3);
    assert.equal((state.inventory.wheat || 0) - before, r.got.wheat);
    assert.ok(r.xp > 0);
    assert.equal(G.rondePlan().some(x => x.stop.id === 'field'), false);
    assert.equal(G.rondeRun('field').done, 0);
});

test('la grange pleine : la ronde laisse le reste et le dit', () => {
    farm();
    state.inventory.wheat = G.barnCap();
    const r = G.rondeRun('field');
    assert.equal(r.full, true);
    assert.equal(r.done, 0);
    assert.equal(state.inventory.wheat, G.barnCap());
    assert.deepEqual(G.rondeSum([r]).full, ['field']);
});

test('les arrêts s’éteignent ; ceux qui dépensent le sont au départ', () => {
    farm();
    for (const id of ['stoves', 'replant', 'restart']) assert.equal(G.rondeOn(G.rondeStop(id)), false, id);
    G.rondeToggle('field');
    assert.equal(G.rondePlan().some(x => x.stop.id === 'field'), false);
    G.rondeToggle('field');
    assert.equal(G.rondePlan().some(x => x.stop.id === 'field'), true);
});

test('la ronde ne touche ni au camping, ni aux enfants, ni aux commandes', () => {
    assert.ok(!G.RONDE_STOPS.some(x => /camp|kid|enfant|order/i.test(x.id)));
});

test('le bilan compte la ronde dans les statistiques', () => {
    farm();
    G.rondeEnd([G.rondeRun('field')]);
    assert.equal(state.stats.rondes, 1);
    assert.ok(state.stats.rondeBest >= 3);
    const tiles = G.statsData().groups.flatMap(g => g[1]).map(t => t[0]);
    assert.ok(tiles.includes('Rondes faites'));
    // rien de fait : pas de ronde comptée
    G.rondeEnd([G.rondeRun('field')]);
    assert.equal(state.stats.rondes, 1);
});

test('hush retient les annonces, même si le geste échoue', () => {
    let n = 0;
    on('toast', () => n++);
    hush(() => emit('toast', { text: 'a' }));
    assert.equal(n, 0);
    assert.throws(() => hush(() => { throw new Error('x'); }));
    emit('toast', { text: 'b' });
    assert.equal(n, 1);
});

test('la typographie : unités, numéros et points médians restent collés', () => {
    assert.equal(frenchSpaces('gagne 20 % ici'), `gagne 20${NB}% ici`);
    assert.equal(frenchSpaces('dès le niveau 12'), `dès le niveau${NB}12`);
    assert.equal(frenchSpaces('blé · orge'), `blé${NB}· orge`);
});

test('les petits outils d’écriture', () => {
    assert.equal(nb(1, 'robe', 'robes'), '1 robe');
    assert.equal(nb(3, 'robe', 'robes'), '3 robes');
    assert.equal(lab('Récolter', 4), 'Récolter (4)');
    assert.equal(lab('Récolter', 0), 'Récolter');
    assert.ok(empty('x').includes('class="empty"'));
    assert.ok(emptyGo('x', 'Voir', 'farm/field').includes('data-to="farm/field"'));
});

const files = dir => readdirSync(dir, { withFileTypes: true }).flatMap(f => (f.isDirectory() ? files(`${dir}/${f.name}`) : f.name.endsWith('.js') ? [`${dir}/${f.name}`] : []));
test('un écran vide mène à un écran qui existe', async () => {
    const root = new URL('../../src/', import.meta.url).pathname;
    const src = files(root).map(f => readFileSync(f, 'utf8'));
    const all = src.join('\n');
    const TABS = /const TABS[\s\S]*?\n\];/.exec(all)[0];
    let n = 0;
    for (const m of all.matchAll(/emptyGo\([\s\S]{5,240}?, '([a-z]+(?:\/|:)[\w#/-]+)'\)/g)) {
        n++;
        const to = m[1];
        if (to.startsWith('sheet:')) assert.ok(all.includes(`defineSheet('${to.slice(6)}'`), to);
        else {
            const [tab, sub] = to.split('#')[0].split('/');
            assert.ok(TABS.includes(`'${tab}'`), to);
            assert.ok(TABS.includes(`['${sub}'`) || ['brew', 'fromagerie', 'epicerie', 'confiserie', 'perfume', 'patisserie'].includes(sub), to);
        }
    }
    assert.ok(n >= 25, `${n} écrans vides`);
});

test('le guide raconte la ronde et le clavier', () => {
    const t = JSON.stringify(GUIDE.find(p => p.id === 'screens'));
    assert.ok(t.includes('La ronde de la ferme') && t.includes('Au clavier'));
});

test('1.295 : chaque « Effacer la recherche » vise le champ de son écran', () => {
    const root = new URL('../../src/ui/', import.meta.url);
    let seen = 0;
    for (const f of ['toolbar.js', ...['views', 'sheets'].flatMap(d => readdirSync(new URL(d, root)).map(x => `${d}/${x}`))]) {
        if (!f.endsWith('.js')) continue;
        const s = readFileSync(new URL(f, root), 'utf8');
        const keys = [...s.matchAll(/(?:searchBox|listBar)\(('[^']+'|\w+)/g)].map(m => m[1]);
        for (const [, k] of s.matchAll(/noHit\(('[^']+'|\w+)/g)) {
            seen++;
            assert.ok(keys.includes(k), `${f} : ${k}`);
        }
    }
    assert.ok(seen >= 40, `${seen} recherches`);
});
