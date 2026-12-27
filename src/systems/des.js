// Les règles des jeux de dés (1.286), sans interface ni argent : ce que rend un lancer de craps, ce que vaut une main de yams.
import { CRAPS, TRUE_ODDS, YAMS, YAMS_BONUS, YAMSMEN } from '../data/des.js';

export const die = (rand = Math.random) => 1 + Math.floor(rand() * 6);

// ======================= le craps =======================
const profit = (stake, [a, b]) => Math.floor((stake * a) / b + 1e-9);
// point : 0 au premier lancer. Renvoie ce qui se règle (ret : ce qui revient, mise comprise), ce qui reste posé, et le nouveau point.
export function crapsRoll(bets, point, a, b) {
    const n = a + b,
        out = [],
        stay = {};
    const end = (k, ret) => out.push({ k, stake: bets[k], ret });
    const seven = n === 7,
        made = !!point && n === point,
        craps = n === 2 || n === 3 || n === 12;
    for (const [k, stake] of Object.entries(bets)) {
        const z = CRAPS[k];
        const win = () => end(k, stake + profit(stake, z.pay));
        if (k === 'passe') {
            if (point ? made : seven || n === 11) win();
            else if (point ? seven : craps) end(k, 0);
            else stay[k] = stake;
        } else if (k === 'contre') {
            if (point ? seven : n === 2 || n === 3) win();
            else if (!point && n === 12) end(k, stake);
            else if (point ? made : seven || n === 11) end(k, 0);
            else stay[k] = stake;
        } else if (k === 'cotes') {
            if (made) end(k, stake + profit(stake, TRUE_ODDS[point]));
            else if (seven) end(k, 0);
            else stay[k] = stake;
        } else if (k === 'champ') end(k, [2, 3, 4, 9, 10, 11, 12].includes(n) ? stake * (n === 12 ? 4 : n === 2 ? 3 : 2) : 0);
        else if (z.sums) end(k, z.sums.includes(n) ? stake + profit(stake, z.pay) : 0);
        else if (z.off) {
            if (!point) stay[k] = stake;
            else if (seven) end(k, 0);
            else {
                // une mise de place gagnante est payée et reste posée
                if (n === z.num) out.push({ k, stake: 0, ret: profit(stake, z.pay) });
                stay[k] = stake;
            }
        } else if (n === z.num && a === b) {
            out.push({ k, stake: 0, ret: profit(stake, z.pay) });
            stay[k] = stake;
        } else if (seven || n === z.num) end(k, 0);
        else stay[k] = stake;
    }
    const next = point ? (made || seven ? 0 : point) : TRUE_ODDS[n] ? n : 0;
    return { n, out, stay, point: next, over: point ? made || seven : !next };
}

// ======================= le yams =======================
const tally = d => d.reduce((c, x) => (c[x - 1]++, c), [0, 0, 0, 0, 0, 0]);
const run = c => {
    let best = 0,
        k = 0;
    for (const x of c) best = Math.max(best, (k = x ? k + 1 : 0));
    return best;
};
function scoreTally(box, c) {
    const z = YAMS[box],
        sum = c.reduce((s, x, i) => s + x * (i + 1), 0),
        top = Math.max(...c);
    if (z.face) return c[z.face - 1] * z.face;
    if (box === 'chance') return sum;
    if (box === 'brelan') return top >= 3 ? sum : 0;
    if (box === 'carre') return top >= 4 ? sum : 0;
    if (box === 'yams') return top === 5 ? z.fix : 0;
    // cinq dés pareils font aussi un full
    if (box === 'full') return top === 5 || (top === 3 && c.includes(2)) ? z.fix : 0;
    return run(c) >= (box === 'petite' ? 4 : 5) ? z.fix : 0;
}
export const yamsScore = (box, dice) => scoreTally(box, tally(dice));
export const yamsHigh = card => Object.keys(YAMS).reduce((s, k) => s + (YAMS[k].face ? card[k] || 0 : 0), 0);
export const yamsBonus = card => (yamsHigh(card) >= YAMS_BONUS.from ? YAMS_BONUS.pts : 0);
export const yamsTotal = card => Object.values(card).reduce((s, x) => s + x, 0) + yamsBonus(card);
export const yamsFree = card => Object.keys(YAMS).filter(k => card[k] === undefined);

// ---------------- ce que ferait un villageois ----------------
// toutes les mains de n dés, comptées par face, avec leur probabilité
const FACT = [1, 1, 2, 6, 24, 120];
const hands = Array.from({ length: 6 }, (_, n) => {
    const list = [];
    const go = (i, left, c) => {
        if (i === 5) {
            const t = [...c, left];
            list.push({ c: t, p: FACT[n] / t.reduce((a, x) => a * FACT[x], 1) / 6 ** n });
            return;
        }
        for (let k = 0; k <= left; k++) go(i + 1, left - k, [...c, k]);
    };
    go(0, n, []);
    return list;
});
const key = c => c.reduce((s, x) => s * 6 + x, 0);
const kept = [...hands].flatMap(l => l.map(h => h.c));
const subs = c => kept.filter(k => k.every((x, i) => x <= c[i]));
const size = c => c.reduce((a, x) => a + x, 0);
const plus = (a, b) => a.map((x, i) => x + b[i]);
// l'envie d'une case : ses points, moins ce qu'elle rapporte d'habitude ; en haut, viser le bonus compte aussi
function wish(who, box, c) {
    const z = YAMS[box],
        man = YAMSMEN[who] || {};
    return scoreTally(box, c) - z.par + (z.face ? (c[z.face - 1] - 3) * z.face * 0.35 : 0) + (man.love === box && scoreTally(box, c) ? 4 : 0);
}
export function yamsBox(who, card, dice) {
    const c = tally(dice);
    return yamsFree(card).reduce((b, k) => (b && wish(who, b, c) >= wish(who, k, c) ? b : k), null);
}
// les dés à garder quand il reste `left` lancers : la meilleure espérance, troublée par son caractère
export function yamsKeep(who, card, dice, left, rand = Math.random) {
    const free = yamsFree(card),
        wild = (YAMSMEN[who] || { wild: 0 }).wild;
    let value = new Map(hands[5].map(h => [key(h.c), Math.max(...free.map(k => wish(who, k, h.c)))]));
    let hope;
    for (let l = 1; ; l++) {
        const prev = value;
        hope = new Map(kept.map(k => [key(k), hands[5 - size(k)].reduce((s, h) => s + h.p * prev.get(key(plus(k, h.c))), 0)]));
        if (l >= left) break;
        const h = hope;
        value = new Map(hands[5].map(x => [key(x.c), Math.max(...subs(x.c).map(k => h.get(key(k))))]));
    }
    let best = null,
        top = -Infinity;
    for (const k of subs(tally(dice))) {
        const v = hope.get(key(k)) + (rand() - 0.5) * wild;
        if (v > top) [top, best] = [v, k];
    }
    const need = [...best];
    return dice.map(x => (need[x - 1] > 0 ? !!need[x - 1]-- : false));
}
