// 1.219 : la fournée de nuit. Une recette en grande quantité, lancée avant de quitter la ferme et prête quelques heures plus tard.
// Elle a son propre four : les machines gardent leurs files. Un lot offert tous les quatre lots.
import { state } from '../core/state.js';
import { now } from '../core/clock.js';
import { toast, sfx, buzz } from '../core/bus.js';
import { ITEMS } from '../data/items.js';
import { RECIPES } from '../data/machines.js';
import { NIGHT_BATCH } from '../data/progress.js';
import { hasMachine, recipeUnlocked, baseRecipeTime, canCook, takeLot, finishLots, collectFrom } from './workshop.js';
import { ambOn } from './lantern.js';

export const nbOpen = () => state.level >= NIGHT_BATCH.lvl;
export const nbReady = () => !!state.nbatch && now() >= state.nbatch.until;
// 1.236 : Veillée d'hiver, un lot offert de plus si la bougie brûle au lancement
export const nbExtra = n => Math.floor(n / NIGHT_BATCH.extraEvery) + (state.nbatch ? state.nbatch.bonus || 0 : ambOn('veillee') ? 1 : 0);
const NOT_HERE = new Set(['counter', 'emballerie']);
export const nbRecipes = () =>
    Object.values(RECIPES).filter(r => !NOT_HERE.has(r.machine) && !r.fete && !r.holiday && hasMachine(r.machine) && recipeUnlocked(r.id));
// combien de lots : la durée choisie, le temps de la recette et les ingrédients en grange
export function nbMax(id, k) {
    const d = NIGHT_BATCH.lengths[k];
    if (!d || !RECIPES[id]) return 0;
    const stock = Math.min(...Object.entries(RECIPES[id].ing).map(([x, q]) => Math.floor((state.inventory[x] || 0) / q)));
    return Math.max(0, Math.min(d.lots, stock, Math.max(1, Math.floor((d.hours * 3600) / baseRecipeTime(id)))));
}

export function nbStart(id, k) {
    const d = NIGHT_BATCH.lengths[k],
        r = RECIPES[id];
    if (!nbOpen() || state.nbatch || !d || !r || !nbRecipes().includes(r)) return false;
    const n = nbMax(id, k);
    if (!n) {
        toast('Il manque des ingrédients pour cette fournée', ['item', id]);
        sfx('error');
        return false;
    }
    const bonus = ambOn('veillee') ? 1 : 0;
    const m = { type: r.machine, queue: [], out: {}, progress: 0 };
    for (let j = 0; j < n && canCook(id); j++) takeLot(m, id);
    state.nbatch = { id, n, m, bonus, start: now(), until: now() + d.hours * 3600000 };
    sfx('machine');
    buzz(12);
    toast(`Fournée de nuit lancée : ${ITEMS[id].name}, ${n} lot${n > 1 ? 's' : ''}`, ['item', id]);
    return true;
}

export function nbCollect(at) {
    const b = state.nbatch;
    if (!nbReady()) return 0;
    if (b.m.queue.length) finishLots(b.m, nbExtra(b.n));
    const got = collectFrom(b.m, at);
    if (got) state.nbatch = null; // grange pleine : la fournée attend
    return got;
}
