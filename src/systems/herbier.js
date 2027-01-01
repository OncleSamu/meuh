// L'herbier : la presse, les pages et les tisanes de voyage.
// Rangé dans state.blanche.herbier : { press: [{ id, day, n }], got: { id: 1 passée, 2 belle }, dry: { id: brins }, tea: { id: tasses } }.
import { state } from '../core/state.js';
import { today } from '../core/clock.js';
import { dateKey } from '../core/format.js';
import { HERBIER, HERBS, herbsIn } from '../data/herbier.js';
import { payItems } from './orders.js';
import { counterOwned } from './counter.js';
import { isNight } from './world.js';

const dayNo = key => {
    const [y, m, d] = key.split('-').map(Number);
    return Math.round(Date.UTC(y, m - 1, d) / 86400000);
};
export function herbier() {
    const B = (state.blanche = state.blanche || {}),
        H = (B.herbier = B.herbier || {});
    for (const k of ['got', 'dry', 'tea']) H[k] = H[k] || {};
    H.press = H.press || [];
    return H;
}
// les plantes qu'on peut croiser en partant maintenant
export const herbsOut = region =>
    herbsIn(region).filter(id => {
        const w = HERBS[id].when;
        return !w || (w === 'night' ? isNight() : state.weather === 'rain' || state.weather === 'storm');
    });
export const herbKnown = id => herbier().got[id] || 0;
export const herbPageFull = region => {
    const l = herbsIn(region);
    return l.length > 0 && l.every(herbKnown);
};

// ---------------- la presse ----------------
// les plantes du même jour se rangent ensemble
export function herbPress(ids) {
    const { press } = herbier(),
        day = dateKey(today());
    for (const id of ids) {
        const p = press.find(x => x.id === id && x.day === day);
        if (p) p.n++;
        else press.push({ id, day, n: 1 });
    }
}
export const herbPressed = () => herbier().press.map((p, i) => ({ ...p, i, since: Math.max(0, dayNo(dateKey(today())) - dayNo(p.day)) }));
export const herbPressCount = () => herbier().press.reduce((a, p) => a + p.n, 0);
// sortir une plante : la première va sur sa page, les autres se gardent en brins
export function herbOut(i) {
    const H = herbier(),
        p = herbPressed()[i];
    if (!p || p.since < 1) return null;
    const [a, b] = HERBS[p.id].days,
        how = p.since < a ? 'early' : p.since > b ? 'late' : 'nice',
        nice = how === 'nice',
        was = H.got[p.id] || 0,
        region = HERBS[p.id].in,
        full = herbPageFull(region);
    H.press.splice(i, 1);
    // la page garde la première, et la change pour une plus belle
    const page = !was || (nice && was < 2);
    if (page) H.got[p.id] = nice ? 2 : 1;
    const dry = (p.n - (page ? 1 : 0)) * (nice ? HERBIER.nice : 1);
    H.dry[p.id] = (H.dry[p.id] || 0) + dry;
    return { id: p.id, n: p.n, how, first: !was, page, dry, full: !full && herbPageFull(region) };
}

// ---------------- les tisanes ----------------
export const teaList = () => (state.blanche ? Object.keys(HERBS).filter(herbKnown) : []);
export const teaCount = id => herbier().tea[id] || 0;
export const teaCan = id => counterOwned() && herbKnown(id) > 0 && (herbier().dry[id] || 0) >= 1 && (state.inventory.honey || 0) >= HERBIER.honey;
// stars : la note du mini-jeu ; sans lui, une seule tasse
export function teaMake(id, stars = 0) {
    if (!teaCan(id)) return 0;
    const H = herbier(),
        n = stars === 3 ? HERBIER.perfect : 1;
    H.dry[id]--;
    payItems([{ id: 'honey', qty: HERBIER.honey }]);
    H.tea[id] = (H.tea[id] || 0) + n;
    return n;
}
