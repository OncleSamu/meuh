// Ce que les merveilles de la carte blanche apportent à la ferme : lu partout, donc sans rien importer d'autre que l'état et les données.
import { state } from '../core/state.js';
import { BLANCHE, WONDERS } from '../data/blanche.js';
import { PROJETS } from '../data/projets.js';

// combien de fois chaque merveille a été trouvée (trois au plus comptent)
export const wonderLvl = id => Math.min(BLANCHE.blessMax, (state.blanche && state.blanche.bless && state.blanche.bless[id]) || 0);
// le bonus d'un bienfait : 0.02 pour +2 %
export const wonderBonus = key => {
    let n = 0;
    if (state.blanche && state.blanche.bless) for (const id in WONDERS) if (WONDERS[id].bless === key) n += WONDERS[id].pct * wonderLvl(id);
    return n / 100;
};
export const blessing = key => {
    let n = 100 * wonderBonus(key);
    // un projet de la vallée inauguré laisse aussi son bienfait
    const fini = state.projets && state.projets.fini;
    if (fini) for (const id in fini) if (PROJETS[id] && PROJETS[id].bless === key) n += PROJETS[id].pct * fini[id];
    return n / 100;
};
