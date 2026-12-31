// Les sept fermes de métier au niveau 100 (src/systems/fermemax.js), en codes à coller dans Réglages › Copies › Importer.
// usage : node tools/dev/fermesmax.mjs dossier
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { setStore } from '../../src/core/state.js';
import * as G from '../../src/systems/index.js';
import { packSave, saveSummary } from '../../src/systems/savecodes.js';
import { buildFermeMax } from '../../src/systems/fermemax.js';
import { FERME_IDS } from '../../src/data/fermes.js';

const out = process.argv[2] || 'fermes-max';
mkdirSync(out, { recursive: true });
setStore(null);
G.loadGame();
for (const id of FERME_IDS) {
    const json = buildFermeMax(id);
    writeFileSync(join(out, `${id}.json`), json);
    writeFileSync(join(out, `${id}.txt`), await packSave(json));
    console.log(id, '·', saveSummary(JSON.parse(json)), '·', Math.round(json.length / 1024), 'ko');
}
