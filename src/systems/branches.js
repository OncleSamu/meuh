// 1.235 : les branches greffées d'un arbre, et la page « Greffes » du carnet du verger.
// Un arbre greffé : t.br = [{ id, n, f, c }] où n = fruits tombés depuis la greffe (la branche prend à BRANCH.takes),
// f = fruits donnés par la branche, c = la bouture d'origine (rendue si on retire la branche ou si l'arbre tombe) ;
// t.tn = à qui le tour, t.gl = l'espèce des fruits au sol, du plus ancien au plus récent.
import { state } from '../core/state.js';
import { view } from '../core/view.js';
import { toast, sfx, buzz, burst, changed } from '../core/bus.js';
import { ITEMS } from '../data/items.js';
import { GRAFTS, MATURE } from '../data/orchard.js';
import { BRANCH, BLENDS, BLEND_FX, BLEND_TIERS, blendFor, isNeighbor, linkKey } from '../data/branches.js';
import { earn } from './player.js';
import { tip } from './tips.js';
import { slotsOf, matOf, treeStage, lifeMax, cuttingPlain } from './orchard.js';

export const branchOpen = () => state.level >= BRANCH.lvl;
export function ensureGrafts() {
    const g = (state.orchard.greffes ||= { links: {}, tries: {}, blends: {}, hints: {}, tiers: 0 });
    return g;
}

// ---------------- l'arbre ----------------
const taken = b => b.n >= BRANCH.takes;
export const branchTaken = taken;
export const takenBranches = t => (t.br ? t.br.filter(taken) : []);
// les espèces que l'arbre donne à tour de rôle
export const treeFruits = t => [t.id, ...takenBranches(t).map(b => b.id)];
export const turnId = t => {
    if (!t.br) return t.id;
    const l = treeFruits(t);
    return l[(t.tn || 0) % l.length];
};
// la variété du labo portée par le tronc ou par la branche
export const varOf = (t, id) => (id === t.id ? t.v : ((t.br || []).find(b => b.id === id)?.c || {}).v) || null;
export const treeBlend = t => {
    const l = takenBranches(t);
    return l.length === 2 ? blendFor(t.id, l[0].id, l[1].id) : null;
};
export const blendFx = t => {
    const b = t.br && treeBlend(t);
    return b ? BLEND_FX[b.fx] : null;
};
export const branchLife = t => takenBranches(t).length * BRANCH.life;
// les fruits au sol par espèce : [[id, n]]
export function groundOf(t) {
    if (!t.gl) return t.ground ? [[t.id, t.ground]] : [];
    const l = groundList(t);
    return [...new Set(l)].map(id => [id, l.filter(x => x === id).length]);
}
// une entrée par fruit au sol ; les plus vieux partent les premiers (pourris, gelés)
export function groundList(t) {
    if (!t.gl) return Array(t.ground).fill(t.id);
    const l = t.gl.slice(-t.ground || t.gl.length);
    return t.ground ? [...Array(Math.max(0, t.ground - l.length)).fill(t.id), ...l] : [];
}
// n fruits de l'espèce viennent de tomber (t.ground est déjà à jour)
export function branchFell(t, id, n) {
    if (!t.br && !t.gl) return;
    t.gl = [...(t.gl || Array(Math.max(0, t.ground - n)).fill(t.id)), ...Array(n).fill(id)].slice(-t.ground);
    if (!t.br) return;
    for (const b of t.br) {
        const was = taken(b);
        b.n++;
        if (b.id === id) b.f = (b.f || 0) + 1;
        if (!was && taken(b)) branchTakes(t, b);
    }
    t.tn = ((t.tn || 0) + 1) % treeFruits(t).length;
    const bl = treeBlend(t);
    if (bl && t.br.every(b => b.f)) findBlend(bl);
}
function branchTakes(t, b) {
    const g = ensureGrafts(),
        k = linkKey(t.id, b.id);
    const fresh = !g.links[k];
    g.links[k] = 1;
    if (view.started)
        toast(`La branche a pris : ${ITEMS[t.id].seedName.toLowerCase()} et ${ITEMS[b.id].name.toLowerCase()}${fresh ? ', un voisinage de plus au carnet' : ''}`, ['item', b.id]);
    changed('orchard');
}
function findBlend(bl) {
    const g = ensureGrafts();
    if (g.blends[bl.id]) return;
    g.blends[bl.id] = 1;
    if (view.started) {
        sfx('level');
        toast(`Mélange trouvé : ${bl.name}`, ['ui', 'orchardBook']);
    }
    changed('orchard');
}

// ---------------- les gestes ----------------
export const branchCan = t => branchOpen() && matOf(t) >= MATURE.at && ['adult', 'old'].includes(treeStage(t));
export const branchFree = t => (t.br || []).length < BRANCH.max;
// 'ok' (voisins connus), 'no' (essai raté déjà noté) ou '' (à découvrir)
export function pairKnown(a, b) {
    const g = ensureGrafts(),
        k = linkKey(a, b);
    return g.links[k] ? 'ok' : g.tries[k] ? 'no' : '';
}
// la meilleure bouture d'une espèce à sacrifier : sans greffon d'abord, puis la moins mûre
function cuttingIndex(id) {
    let best = -1;
    const l = state.orchard.cuttings || [];
    const rank = c => (cuttingPlain(c) ? 0 : 1000) + (c.mat || 0);
    l.forEach((c, k) => c.id === id && (best < 0 || rank(c) < rank(l[best])) && (best = k));
    return best;
}
// les boutures qu'on peut tenter sur cet arbre : [{ id, n, known, special }]
export function branchChoices(t) {
    const on = [t.id, ...(t.br || []).map(b => b.id)];
    const l = state.orchard.cuttings || [];
    const order = { ok: 0, '': 1, no: 2 };
    return [...new Set(l.map(c => c.id))]
        .filter(id => !on.includes(id))
        .map(id => ({ id, n: l.filter(c => c.id === id).length, known: pairKnown(t.id, id), special: !l.some(c => c.id === id && cuttingPlain(c)) }))
        .sort((a, b) => order[a.known] - order[b.known] || ITEMS[a.id].reqLvl - ITEMS[b.id].reqLvl);
}
export function graftBranch(k, id, at, z = 'farm') {
    const slot = slotsOf(z)[k],
        t = slot && slot.tree;
    if (!t || !branchCan(t) || !branchFree(t) || !branchChoices(t).some(c => c.id === id)) return false;
    if ((state.inventory.resin || 0) < BRANCH.resin) {
        sfx('error');
        toast(`Il faut ${BRANCH.resin} résines pour lier la branche`, ['item', 'resin']);
        return false;
    }
    if (!isNeighbor(t.id, id)) {
        ensureGrafts().tries[linkKey(t.id, id)] = 1;
        sfx('error');
        toast(`${ITEMS[id].name} et ${ITEMS[t.id].name.toLowerCase()} ne sont pas voisins : la bouture revient`, ['item', 'cutting']);
        changed('orchard');
        return false;
    }
    state.inventory.resin -= BRANCH.resin;
    const [c] = state.orchard.cuttings.splice(cuttingIndex(id), 1);
    (t.br ||= []).push({ id, n: 0, f: 0, c });
    state.stats.branches = (state.stats.branches || 0) + 1;
    sfx('plant');
    buzz(12);
    burst(at, 'leaf', 8);
    toast(`Branche greffée : elle prendra après ${BRANCH.takes} fruits tombés`, ['item', id]);
    tip('branches');
    changed('orchard');
    return true;
}
// retirer une branche rend sa bouture ; un arbre trop vieux ne tiendrait pas sans elle
export const branchHolds = (t, b) => taken(b) && t.drops >= lifeMax(t) - BRANCH.life;
export function removeBranch(k, id, at, z = 'farm') {
    const slot = slotsOf(z)[k],
        t = slot && slot.tree;
    const b = t && (t.br || []).find(x => x.id === id);
    if (!b) return false;
    if (treeStage(t) !== 'dead' && branchHolds(t, b)) {
        sfx('error');
        toast('L’arbre est trop vieux : il ne tiendrait pas sans cette branche', ['item', id]);
        return false;
    }
    t.br = t.br.filter(x => x !== b);
    if (!t.br.length) delete t.br;
    t.tn = 0;
    // la branche emporte sa variété : ses fruits au sol restent, sans elle
    (state.orchard.cuttings ||= []).push(b.c);
    sfx('tap');
    burst(at, 'leaf', 5);
    changed('orchard');
    return true;
}
// un arbre abattu rend les boutures de ses branches
export function returnBranches(t) {
    if (!t.br) return 0;
    (state.orchard.cuttings ||= []).push(...t.br.map(b => b.c));
    return t.br.length;
}

// ---------------- la page du carnet ----------------
export const blendLvl = b => Math.max(BRANCH.lvl, ...[b.trunk, ...b.br].map(id => ITEMS[id].reqLvl));
export const blendCount = () => Object.keys(ensureGrafts().blends).length;
export const linkCount = () => Object.keys(ensureGrafts().links).length;
export const blendTier = () => BLEND_TIERS[ensureGrafts().tiers] || null;
export const blendTierReady = () => branchOpen() && !!blendTier() && blendCount() >= blendTier().n;
export function claimBlends(at) {
    const t = blendTier();
    if (!blendTierReady()) return false;
    ensureGrafts().tiers++;
    earn(t.coins, at);
    if (t.fert) state.inventory.fertilizer = (state.inventory.fertilizer || 0) + t.fert;
    if (t.graft) state.inventory[GRAFTS[t.graft].item] = (state.inventory[GRAFTS[t.graft].item] || 0) + 1;
    if (t.ruban) state.prestige.rubans += t.ruban;
    sfx('level');
    buzz(30);
    toast(`Carnet du verger : récompense des ${t.n} mélanges`, ['ui', 'orchardBook']);
    changed('orchard');
    return true;
}
// Odile souffle un mélange après son défi ; elle ne parle que de fruits déjà ouverts
export function odileHint() {
    if (!branchOpen()) return null;
    const g = ensureGrafts();
    const l = BLENDS.filter(b => !g.blends[b.id] && !g.hints[b.id] && blendLvl(b) <= state.level);
    if (!l.length) return null;
    const b = l[Math.floor(Math.random() * l.length)];
    g.hints[b.id] = 1;
    return b.hint;
}
