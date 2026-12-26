// Ce que les merveilles de la carte blanche apportent à la ferme : lu partout, donc sans rien importer d'autre que l'état et les données.
import { state } from '../core/state.js';
import { BLANCHE, WONDERS } from '../data/blanche.js';

// combien de fois chaque merveille a été trouvée (trois au plus comptent)
export const wonderLvl = id => Math.min(BLANCHE.blessMax, (state.blanche && state.blanche.bless && state.blanche.bless[id]) || 0);
// le bonus d'un bienfait : 0.02 pour +2 %
export const blessing = key => {
    if (!state.blanche || !state.blanche.bless) return 0;
    let n = 0;
    for (const id in WONDERS) if (WONDERS[id].bless === key) n += WONDERS[id].pct * wonderLvl(id);
    return n / 100;
};
