// Ce que le caractère de la reine change dans son rucher. Lu par le miel, les ruchers et le pré : ce module ne dépend de rien d'autre.
import { state } from '../core/state.js';
import { now } from '../core/clock.js';
import { REINES, REINE_FX } from '../data/reines.js';
import { season } from './world.js';

export const reinesOpen = () => state.level >= REINES.lvl;
export const reineOf = land => (reinesOpen() && state.reines && state.reines.reign[land]) || null;
export const reineHas = (land, trait) => {
    const q = reineOf(land);
    return !!q && q.tr.includes(trait);
};
export const reineSpeed = land =>
    (reineHas(land, 'travailleuse') ? REINE_FX.travailleuse : 1) *
    (reineHas(land, 'gourmande') ? REINE_FX.gourmande : 1) *
    (reineHas(land, 'frileuse') && season().id === 'ete' ? REINE_FX.frileuse : 1);
export const reineRoom = land => (reineHas(land, 'econome') ? REINE_FX.econome : 0);
// la règle des fleurs du rucher
export const reineRule = (land, rule) => ({
    share: reineHas(land, 'fidele') ? REINE_FX.fidele : rule.share,
    min: reineHas(land, 'curieuse') ? REINE_FX.curieuse : rule.min,
    two: reineHas(land, 'deuxfleurs') ? REINE_FX.deuxfleurs : 0,
});

// ---------------- les pots : chacun prend le nom de la fleur du moment où il se remplit ----------------
// h : une ruche du champ (sa parcelle) ou le rucher d'une contrée. h.hk = { miel: pots }, 'all' pour toutes fleurs.
export function fillPots(h, before, after, kinds, cap, dt, rate) {
    const n = Math.floor(after) - Math.floor(before);
    if (n > 0) {
        h.hk = h.hk || {};
        const got = kinds(), // la fleur n'est cherchée que lorsqu'un pot se remplit
            l = got.length ? got : ['all'];
        for (let k = 0; k < n; k++) {
            const id = l[(Math.floor(before) + k) % l.length];
            h.hk[id] = (h.hk[id] || 0) + 1;
        }
    }
    // pleine : elle commence à mûrir, à l'heure exacte même si l'on était absent
    if (after >= cap) h.full = h.full || now() - Math.max(0, dt - (rate > 0 ? (cap - before) / rate : 0)) * 1000;
    else delete h.full;
}
// une réserve d'avant les reines n'a pas de nom : elle prend celui de la fleur du moment
export function potsOf(h, kinds) {
    const n = Math.floor(h.honey || 0),
        out = {};
    let left = n;
    for (const [k, c] of Object.entries(h.hk || {})) {
        const m = Math.min(c, left);
        if (m > 0) out[k] = m;
        left -= m;
    }
    if (left > 0) {
        const id = (kinds && kinds[0]) || 'all';
        out[id] = (out[id] || 0) + left;
    }
    return out;
}
export function emptyPots(h) {
    h.honey = Math.max(0, h.honey - Math.floor(h.honey));
    delete h.hk;
    delete h.full;
}

// ---------------- le miel mûr ----------------
const ripeMs = (land, rank) => REINES.ripe[rank] / (reineHas(land, 'patiente') ? 2 : 1);
export const ripens = land => reinesOpen() && !reineHas(land, 'gourmande');
export function ripeRank(h, land) {
    if (!h.full || !ripens(land)) return 0;
    const t = now() - h.full;
    return t >= ripeMs(land, 2) ? 2 : t >= ripeMs(land, 1) ? 1 : 0;
}
// l'heure du prochain rang, ou 0
export function ripeNext(h, land) {
    const r = ripeRank(h, land);
    return h.full && ripens(land) && r < 2 ? h.full + ripeMs(land, r + 1) : 0;
}
// Milo attend que le miel soit mûr, si on le lui a demandé
export const miloWaits = (h, land) => !!(reinesOpen() && state.reines && state.reines.milo) && (ripens(land) ? ripeRank(h, land) < 2 : !h.full);
