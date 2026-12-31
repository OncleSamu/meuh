// 1.307 : une seule ferme. La ferme d'origine se rouvre, et seules les parties des fermes de métier et d'essai s'effacent.
import test from 'node:test';
import assert from 'node:assert/strict';
import { state, SAVE_KEY, BACKUP_KEY, setStore, writeSave, newState, serializeState } from '../../src/core/state.js';
import * as G from '../../src/systems/index.js';
import { fermeRendue } from '../../src/systems/game.js';
import { uneSeuleFerme, effacerRetirees } from '../../src/systems/parties.js';
import { memStore } from './helpers.mjs';

const CLOUD = 'meuh_cloud_v1';
const partie = (plus, playSec = 0) => {
    const s = JSON.parse(serializeState(newState()));
    return JSON.stringify({ ...s, ...plus, stats: { ...s.stats, playSec } });
};
const colis = (save, code = null) => JSON.stringify({ at: 1, [SAVE_KEY]: save, [BACKUP_KEY]: JSON.stringify([{ at: 1, data: save }]), [BACKUP_KEY + '_at']: '1', [CLOUD]: code });
const ORIGINE = partie({ level: 62, money: 987654, ferme: null, fermeChoisie: true }, 90000);
const METIER = partie({ level: 9, money: 4321, ferme: 'vigneron', fermeChoisie: true, vigno: { m: 3 } }, 500);
const ESSAI = partie({ level: 100, money: 5e7, ferme: 'pecheur', essai: true }, 0);
const code = JSON.stringify({ token: 'MEUH-AAAA-BBBB-CCCC' });
const appareil = (ouverte, cote, cloud = null) => {
    const s = memStore();
    s.setItem(SAVE_KEY, ouverte);
    if (cloud) s.setItem(CLOUD, cloud);
    cote.forEach((c, i) => s.setItem('meuhFerme_' + (i + 1), c));
    if (cote.length) s.setItem('meuhFermes', JSON.stringify(cote.map((_, i) => String(i + 1))));
    setStore(s);
    return s;
};
const toutes = s => [...s.m.values()].join('\n');

for (const [nom, ouverte] of [['de métier', METIER], ['d’essai', ESSAI]]) // prettier-ignore
    test(`une ferme ${nom} est ouverte : la ferme d’origine revient avec ses copies et son code`, () => {
        const s = appareil(ouverte, [colis(METIER), colis(ORIGINE, code)]);
        G.loadGame();
        assert.equal(fermeRendue, 'rouverte');
        assert.equal(state.level, 62);
        assert.equal(state.money, 987654);
        assert.equal(s.getItem(CLOUD), code);
        assert.equal(JSON.parse(s.getItem(BACKUP_KEY))[0].data, ORIGINE);
        const liste = JSON.parse(s.getItem('meuhFermes'));
        assert.deepEqual(liste, ['2'], 'seul le paquet de la ferme d’origine reste');
        assert.equal(JSON.parse(s.getItem('meuhFerme_2'))[SAVE_KEY], ORIGINE);
        assert.equal([...s.m.keys()].filter(k => k.startsWith('meuhFerme_')).length, 1);
        // au lancement suivant, plus rien ne bouge
        writeSave();
        G.loadGame();
        assert.equal(fermeRendue, '');
        assert.equal(state.level, 62);
    });

test('la ferme d’origine est déjà ouverte : elle reste, et seules les fermes de métier s’effacent', () => {
    const s = appareil(ORIGINE, [colis(METIER), colis(ORIGINE), 'illisible', colis(ESSAI)], code);
    const avant = s.getItem('meuhFerme_2');
    G.loadGame();
    assert.equal(fermeRendue, '');
    assert.equal(state.level, 62);
    assert.equal(s.getItem('meuhFerme_2'), avant);
    assert.equal(s.getItem('meuhFerme_3'), 'illisible');
    assert.deepEqual(JSON.parse(s.getItem('meuhFermes')), ['2', '3']);
    assert.equal(s.getItem('meuhFerme_1'), null);
    assert.equal(s.getItem('meuhFerme_4'), null);
    assert.equal(s.getItem(CLOUD), code);
});

test('une ferme entière à peine commencée laisse la place à la ferme d’origine, une seule fois', () => {
    const s = appareil(partie({ level: 1 }), [colis(ORIGINE)]);
    G.loadGame();
    assert.equal(state.level, 62);
    // recommencer à zéro plus tard ne ramène pas l'ancienne
    s.setItem(SAVE_KEY, partie({ level: 1 }));
    G.loadGame();
    assert.equal(state.level, 1);
});

test('sans ferme d’origine, la ferme de métier devient une ferme entière', () => {
    const s = appareil(METIER, []);
    G.loadGame();
    assert.equal(fermeRendue, 'entiere');
    assert.equal(state.level, 9);
    assert.equal(state.money, 4321);
    assert.equal(JSON.parse(s.getItem(SAVE_KEY)).ferme, null);
    assert.equal(JSON.parse(s.getItem(SAVE_KEY)).vigno.m, 3);
    // une ferme de métier avec, de côté, une ferme jamais commencée : on garde celle qui a été jouée
    appareil(METIER, [colis(partie({ level: 1 }))]);
    G.loadGame();
    assert.equal(state.level, 9);
});

test('rien ne s’efface tant que la ferme d’origine n’est pas ouverte', () => {
    for (const ouverte of [METIER, 'abîmée', partie({ level: 1 }), partie({ level: 9, exMetier: true })]) {
        const s = appareil(ouverte, [colis(METIER), colis(ESSAI)]);
        assert.equal(effacerRetirees(), 0);
        assert.equal(JSON.parse(s.getItem('meuhFermes')).length, 2);
    }
    // une ferme de métier convertie garde les autres de côté, au lancement suivant aussi
    const s = appareil(METIER, [colis(ESSAI)]);
    G.loadGame();
    writeSave();
    G.loadGame();
    assert.ok(s.getItem('meuhFerme_1'));
});

test('une partie neuve ou sans rien de côté ne fait rien', () => {
    setStore(memStore());
    assert.equal(uneSeuleFerme(), '');
    appareil(ORIGINE, []);
    assert.equal(uneSeuleFerme(), '');
});

test('appareil plein : rien ne bouge et rien ne se perd', () => {
    const s = appareil(METIER, [colis(ORIGINE, code)]);
    const dit = s.setItem,
        avant = toutes(s);
    s.setItem = (k, v) => {
        if (k.startsWith('meuhFerme_')) throw new Error('plein');
        dit(k, v);
    };
    assert.equal(uneSeuleFerme(), 'place');
    assert.equal(toutes(s), avant);
    // la place manque juste pour les copies de secours : la ferme revient quand même
    s.setItem(BACKUP_KEY, JSON.stringify([{ at: 1, data: 'x'.repeat(5000) }]));
    s.setItem = (k, v) => {
        if (k.startsWith('meuhFerme_') && v.includes('xxxx')) throw new Error('plein');
        dit(k, v);
    };
    assert.equal(uneSeuleFerme(), 'rouverte');
    assert.equal(JSON.parse(s.getItem(SAVE_KEY)).level, 62);
    assert.ok(toutes(s).includes(JSON.stringify(METIER).slice(1, -1)));
});

test('la synchro ne remplace pas la ferme par une ferme de métier sans demander', async () => {
    const s = appareil(ORIGINE, [], JSON.stringify({ token: 'MEUH-AAAA-BBBB-CCCC', lastSyncAt: 1000 }));
    G.loadGame();
    let recharge = 0;
    G.cloudSetHooks({ onReload: () => recharge++ });
    G.cloudSetFetcher(async () => ({ ok: true, json: async () => ({ ok: true, found: true, updated_at: 9e12, payload: METIER }) }));
    const r = await G.cloudSync({ autoApply: true, silent: true });
    assert.equal(r.action, 'conflict');
    assert.equal(recharge, 0);
    assert.equal(JSON.parse(s.getItem(SAVE_KEY)).level, 62);
    G.cloudDismissConflict();
});
