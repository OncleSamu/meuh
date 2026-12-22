// 1.236 : la lanterne du champ. Une seule bougie brûle à la fois, aussi jeu fermé ; la couche allumée décide de l'effet.
// Ce module ne lit que l'état et les données : tous les autres systèmes peuvent lui demander un effet.
import { state } from '../core/state.js';
import { now } from '../core/clock.js';
import { SCENT_FX } from '../data/candles.js';

export const lamp = () => (state.perfume && state.perfume.candles && state.perfume.candles.lamp) || null;
export const lampOn = () => !!(lamp() && lamp().on);
export const lampLeft = (t = now()) => {
    const l = lamp();
    return l ? Math.max(0, l.on ? l.left - (t - l.since) : l.left) : 0;
};
// la couche qui brûle quand il reste `left` ms ; 0 est celle du haut
export const layerAt = (l, left) => Math.min(l.layers.length - 1, Math.max(0, Math.floor((1 - left / l.total) * l.layers.length + 1e-9)));
export const lampLayer = () => (lamp() ? layerAt(lamp(), lampLeft()) : 0);

// pendant le calcul d'une absence, les effets valent leur moyenne sur la durée écoulée
let span = null;
export const lampSpan = (from, to) => (span = to > from ? { from, to, memo: {} } : null);
export const lampSpanEnd = () => (span = null);

// part du temps [from, to] où `test(couche)` est vrai ; les bougies rallumées s'enchaînent
function share(l, from, to, test) {
    let sum = 0,
        end = l.since + l.left,
        start = end - l.total,
        more = l.again && l.cid ? state.perfume.candles.stock[l.cid] || 0 : 0;
    const n = l.layers.length,
        step = l.total / n;
    for (;;) {
        for (let k = 0; k < n; k++) {
            if (!test(l.layers[k])) continue;
            const a = Math.max(from, start + k * step, l.since),
                b = Math.min(to, start + (k + 1) * step);
            if (b > a) sum += b - a;
        }
        if (end >= to || more <= 0) break;
        more--;
        start = end;
        end += l.total;
    }
    return sum / (to - from);
}
function shareOf(key, test) {
    const l = lamp();
    if (!l || !l.on) return 0;
    if (span) return (span.memo[key] ??= share(l, span.from, span.to, test));
    const left = lampLeft();
    return left > 0 && test(l.layers[layerAt(l, left)]) ? 1 : 0;
}

// la force d'une couche : étoiles × cire × mèche (« amitié » se compte en points entiers)
export const scentPower = (fam, stars, power) => {
    const F = SCENT_FX[fam];
    const x = F.per * stars * power;
    return F.flat ? Math.max(1, Math.round(x)) : Math.round(x * 10) / 10;
};
// l'effet en cours pour une famille : un pourcentage, ou des points d'amitié pour les fleurs
export function scentFx(fam) {
    const l = lamp();
    if (!l || !l.on || !l.stars) return 0;
    return shareOf(fam, x => x.fam === fam) * scentPower(fam, l.stars, l.power);
}
export const scentMult = fam => 1 + scentFx(fam) / 100;
export const giftScent = () => Math.round(scentFx('floral'));

// l'ambiance vaut pour toute la bougie ; ambShare donne sa part du temps pendant une absence
export const ambShare = id => {
    const l = lamp();
    return l && l.on && l.amb === id ? shareOf('amb', () => true) : 0;
};
export const ambOn = id => ambShare(id) > 0;
// un bonus donné une seule fois par bougie allumée
export function ambOnce(id) {
    if (!ambOn(id) || lamp().used) return false;
    lamp().used = true;
    return true;
}
