// Mes fermes : changer de ferme ne perd rien, et ne mélange pas les synchros.
import test from 'node:test';
import assert from 'node:assert/strict';
import { state, SAVE_KEY, BACKUP_KEY, setStore, writeSave } from '../../src/core/state.js';
import * as G from '../../src/systems/index.js';
import { memStore, clock } from './helpers.mjs';

const CLOUD = 'meuh_cloud_v1';
const depart = () => {
    const s = memStore();
    setStore(s);
    G.cloudStop(false);
    G.loadGame();
    state.level = 40;
    state.money = 123456;
    state.me = { ...(state.me || {}), farm: 'Les Tilleuls' };
    writeSave();
    s.setItem(BACKUP_KEY, JSON.stringify([{ at: clock.t, data: s.getItem(SAVE_KEY) }]));
    s.setItem(CLOUD, JSON.stringify({ token: 'MEUH-AAAA-BBBB-CCCC' }));
    return s;
};
const ouvrir = id => {
    const err = G.changerFerme(id);
    if (!err) {
        G.cloudStop(false);
        G.loadGame();
    }
    return err;
};

test('une ferme mise de côté revient telle quelle, avec ses copies et son code', () => {
    const s = depart();
    const secours = s.getItem(BACKUP_KEY);
    assert.equal(ouvrir(), '');
    assert.equal(state.level, 1);
    assert.equal(s.getItem(CLOUD), null, 'la ferme neuve n’a pas de code de synchro');
    assert.equal(G.choisirFerme('vigneron'), true);
    state.level = 7;
    writeSave();
    const [a] = G.autresFermes();
    assert.match(a.name, /Les Tilleuls/);
    assert.equal(ouvrir(a.id), '');
    assert.equal(state.level, 40);
    assert.equal(state.money, 123456);
    assert.equal(state.ferme, null);
    assert.equal(s.getItem(BACKUP_KEY), secours);
    assert.match(s.getItem(CLOUD), /AAAA/);
    const [b] = G.autresFermes();
    assert.equal(ouvrir(b.id), '');
    assert.equal(state.ferme, 'vigneron');
    assert.equal(state.level, 7);
});

test('sans place, rien ne bouge', () => {
    const s = depart();
    const dit = s.setItem;
    s.setItem = (k, v) => {
        if (k.startsWith('meuhFerme_')) throw new Error('plein');
        dit(k, v);
    };
    assert.match(G.changerFerme(), /place/);
    s.setItem = dit;
    assert.equal(JSON.parse(s.getItem(SAVE_KEY)).level, 40);
    assert.match(s.getItem(CLOUD), /AAAA/);
    assert.equal(G.autresFermes().length, 0);
});

test('trois fermes au plus, et rien ne part au cloud pendant le changement', async () => {
    depart();
    assert.equal(ouvrir(), '');
    clock.t += 1000;
    assert.equal(ouvrir(), '');
    assert.match(G.changerFerme(), /3 fermes/);
    let envois = 0;
    G.cloudSetFetcher(async () => (envois++, { ok: true, json: async () => ({ ok: true }) }));
    const vieille = G.autresFermes().find(f => /Tilleuls/.test(f.name));
    assert.equal(G.changerFerme(vieille.id), '');
    await G.cloudPush({ force: true, keepalive: true });
    assert.equal(envois, 0);
    G.cloudStop(false);
    assert.equal(G.autresFermes().length, 2);
    assert.ok(G.effacerFerme(G.autresFermes()[0].id));
    assert.equal(G.autresFermes().length, 1);
});
