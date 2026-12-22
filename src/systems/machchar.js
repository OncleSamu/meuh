// 1.234 : le caractère des machines. Une machine qui a fini beaucoup de lots devient vive, économe ou soignée.
// Tout se garde sur la machine : m.lots (lots finis), m.char (caractère), m.name (nom sur la plaque), m.gain (lots dont il a profité).
import { state } from '../core/state.js';
import { emit, toast, sfx, buzz, burst } from '../core/bus.js';
import { viewShown } from '../core/view.js';
import { ITEMS } from '../data/items.js';
import { MACHINES, RECIPES } from '../data/machines.js';
import { MACH_CHAR } from '../data/progress.js';
import { masteryStars, masteryExtra } from './mastery.js';
import { spend } from './player.js';

export const charAllowed = m => !!m && m.type !== 'counter';
export const charOpen = () => state.level >= MACH_CHAR.lvl;
export const charLots = m => (m && m.lots) || 0;
// 0 : pas encore, 1 : le caractère, 2 : la plaque et l'effet renforcé
export const charTier = m => MACH_CHAR.lots.filter(n => charLots(m) >= n).length;
export const charOf = m => (charAllowed(m) && charTier(m) && MACH_CHAR.kinds[m.char] ? m.char : null);
export const charValue = (kind, tier) => MACH_CHAR.kinds[kind].v[Math.max(1, tier) - 1];
export const charText = (kind, tier) => {
    const v = charValue(kind, tier);
    return kind === 'vive'
        ? `Recettes ${Math.round(v * 100)} % plus rapides`
        : kind === 'econome'
          ? `Environ 1 lot sur ${v} rend ses ingrédients`
          : `Environ 1 lot sur ${v} gagne un rang de qualité`;
};
const finer = id => !!ITEMS[id] && ITEMS[id].type === 'artisan' && ITEMS[id].sell > 0;
const makesFine = type => Object.values(RECIPES).some(r => r.machine === type && finer(r.id));
export const charKinds = m => Object.keys(MACH_CHAR.kinds).filter(k => k !== 'soignee' || makesFine(m.type));
export const charReady = m => charOpen() && charAllowed(m) && charTier(m) > 0 && !charOf(m);
export const machineName = m => (charTier(m) > 1 && m.name) || MACHINES[m.type].name;

// le premier choix est offert, en changer se paie
export const charCost = m => (charOf(m) ? Math.round(((MACHINES[m.type].cost || 6000) + 5000) / 1000) * 1000 : 0);
export function setChar(i, kind, at) {
    const m = state.machines[i];
    if (!m || !charOpen() || !charAllowed(m) || !charTier(m) || !charKinds(m).includes(kind) || m.char === kind) return false;
    const c = charCost(m);
    if (state.money < c) {
        sfx('error');
        toast('Pas assez de pièces', ['ui', 'coin']);
        emit('shake', at);
        return false;
    }
    if (c) spend(c);
    // les lots en cours gardent leur part de travail déjà faite
    const before = timeMult(m);
    m.char = kind;
    m.gain = 0;
    const k = timeMult(m) / before;
    m.progress = (m.progress || 0) * k;
    if (m.progress2) m.progress2 *= k;
    sfx('level');
    buzz(20);
    burst(at, 'sparkle', 12);
    toast(`${machineName(m)} : ${charText(kind, charTier(m)).toLowerCase()}`, ['ui', MACH_CHAR.kinds[kind].icon]);
    return true;
}
export function renameMachine(i, name) {
    const m = state.machines[i];
    if (!m || !charOf(m) || charTier(m) < 2) return false;
    const n = String(name || '').trim().slice(0, MACH_CHAR.nameMax);
    if (n) m.name = n;
    else delete m.name;
    sfx('click');
    return true;
}

// « Vive » : le temps d'une recette sur cette machine
const timeMult = m => (charOf(m) === 'vive' ? 1 - charValue('vive', charTier(m)) : 1);
export function charTimeMult(type) {
    for (const m of state.machines) if (m.type === type) return timeMult(m);
    return 1;
}

// le rang du dessus ; platine et diamant demandent la maîtrise du produit, comme pour les récoltes
export function nextRank(id, q) {
    if (!finer(id) || q >= 4) return q;
    if (q === 2 && masteryStars(id) < 3) return q;
    if (q === 3 && masteryExtra(id) < 1) return q;
    return q + 1;
}

// un lot va sortir (k : sa place dans la file) ; vrai si la machine rend ses ingrédients
export function charBeforeFinish(m, k) {
    const kind = charOf(m);
    if (kind !== 'econome' && kind !== 'soignee') return false;
    if (Math.random() >= 1 / charValue(kind, charTier(m))) return false;
    if (kind === 'soignee') {
        const q = (m.qq && m.qq[k]) || 0,
            up = nextRank(m.queue[k], q);
        if (up === q) return false;
        m.qq = m.qq || [];
        while (m.qq.length < m.queue.length) m.qq.push(0);
        m.qq[k] = up;
    }
    m.gain = (m.gain || 0) + 1;
    return kind === 'econome';
}
export function charAfterFinish(m) {
    if (!charAllowed(m)) return;
    const before = timeMult(m);
    m.lots = charLots(m) + 1;
    // le second poste garde sa part de travail quand la machine accélère
    if (m.progress2) m.progress2 *= timeMult(m) / before;
    if (!viewShown('machines') || !charOpen()) return;
    const name = machineName(m);
    if (m.lots === MACH_CHAR.lots[0]) toast(`${name} : ${m.lots} lots finis, choisissez son caractère`, ['ui', 'star']);
    else if (m.lots === MACH_CHAR.lots[1] && charOf(m)) toast(`${name} : ${m.lots} lots finis, elle mérite une plaque à son nom`, ['ui', MACH_CHAR.kinds[m.char].icon]);
}

// les fermes d'avant la 1.234 : on retrouve les lots d'après les produits fabriqués dans cette ferme
export function ensureMachChar() {
    const made = state.made || {};
    const avg = 1 + 0.1 * ((state.upgrades && state.upgrades.yield) || 0);
    const seen = new Set();
    state.machines.forEach(m => {
        if (typeof m.lots === 'number') return void seen.add(m.type);
        let n = 0;
        if (charAllowed(m) && !seen.has(m.type))
            for (const r of Object.values(RECIPES)) if (r.machine === m.type && made[r.id]) n += made[r.id] / ((r.outQty || 1) * avg);
        m.lots = Math.floor(n);
        seen.add(m.type);
    });
}
