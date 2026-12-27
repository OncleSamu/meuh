// Les règles des machines à sous (1.282) : le tirage des arrêts, les lignes gagnantes, les tours gratuits, le taux de retour exact.
// Des fonctions pures : l'argent et la sauvegarde sont dans systems/galerie.js.
import { SLOTS } from '../data/galerie.js';

const mod = (n, k) => ((n % k) + k) % k;
// les arrêts : la rangée du haut de chaque rouleau, tirée avec la même chance partout sur la bande
export const drawStops = (m, rand = Math.random) => m.strips.map(s => Math.floor(rand() * s.length));
// ce qui se voit : par rouleau, du haut vers le bas
export const windowOf = (m, stops) => m.strips.map((s, i) => Array.from({ length: m.rows }, (_, r) => s[mod(stops[i] + r, s.length)]));

const fits = (pat, syms) => pat.every((p, i) => p === '*' || p === syms[i]);
// une ligne : { n: rouleaux qui comptent, mul: fois la mise de la ligne, sym } ou null
export function linePay(m, syms) {
    if (m.pays) {
        const hit = m.pays.find(([pat]) => fits(pat, syms));
        return hit ? { n: hit[0].filter(p => p !== '*').length, mul: hit[1], sym: hit[0][0] } : null;
    }
    let best = null;
    // le joker remplace tout, sauf le soleil : une suite de jokers peut payer pour elle-même ou pour le symbole suivant
    const run = sym => {
        let n = 0;
        while (n < syms.length && (syms[n] === sym || syms[n] === m.wild)) n++;
        return n;
    };
    const first = syms.find(x => x !== m.wild) || m.wild;
    for (const sym of new Set([m.wild, first])) {
        if (!m.table[sym]) continue;
        const n = sym === m.wild ? syms.findIndex(x => x !== m.wild) : run(sym),
            k = n < 0 ? syms.length : n;
        const mul = k >= 3 ? m.table[sym][k - 3] : 0;
        if (mul && (!best || mul > best.mul)) best = { n: k, mul, sym };
    }
    return best;
}
// tout ce que paie un arrêt. coin : la mise par ligne ; mul : 2 pendant les tours gratuits ; pot : le jackpot du moment
export function payStops(m, stops, coin, { mul = 1, pot = 0 } = {}) {
    const win = windowOf(m, stops),
        hits = [];
    m.lines.forEach((l, i) => {
        const p = linePay(m, l.map((r, k) => win[k][r]));
        if (p) hits.push({ line: i, n: p.n, sym: p.sym, pay: p.mul === 'jackpot' ? pot : p.mul * coin * mul, ...(p.mul === 'jackpot' ? { jackpot: true } : {}) });
    });
    // un seul jackpot par tour, même si deux lignes l'annoncent
    hits.filter(h => h.jackpot).slice(1).forEach(h => (h.pay = 0));
    let suns = 0,
        free = 0;
    if (m.scatter) {
        suns = win.flat().filter(x => x === m.scatter).length;
        if (suns >= 3) {
            hits.push({ line: -1, n: suns, sym: m.scatter, pay: m.scatters[Math.min(5, suns)] * coin * m.lines.length * mul });
            free = m.free;
        }
    }
    return { win, hits, suns, free, pay: hits.reduce((a, h) => a + h.pay, 0) };
}
export const stakeAt = (m, coin) => coin * m.lines.length;

// ---------------- le taux de retour, calculé et non mesuré ----------------
// Les rouleaux sont indépendants : on parcourt toutes les combinaisons d'une ligne avec leur probabilité.
export function reelReturn(m, pot = m.jackpot ? m.jackpot.seed : 0) {
    const odds = m.strips.map(s => {
        const o = {};
        s.forEach(x => (o[x] = (o[x] || 0) + 1 / s.length));
        return Object.entries(o);
    });
    let line = 0,
        jack = 0,
        hit = 0;
    const walk = (i, syms, p) => {
        if (i === odds.length) {
            const w = linePay(m, syms);
            if (!w) return;
            hit += p;
            if (w.mul === 'jackpot') jack += p;
            else line += p * w.mul;
            return;
        }
        for (const [s, q] of odds[i]) walk(i + 1, [...syms, s], p * q);
    };
    walk(0, [], 1);
    let scat = 0,
        pFree = 0;
    if (m.scatter) {
        // combien de soleils dans chaque fenêtre, puis le total des cinq rouleaux
        let dist = [1];
        for (const s of m.strips) {
            const q = Array(m.rows + 1).fill(0);
            s.forEach((_, a) => q[Array.from({ length: m.rows }, (__, r) => s[(a + r) % s.length]).filter(x => x === m.scatter).length]++);
            const next = Array(dist.length + m.rows).fill(0);
            dist.forEach((a, i) => q.forEach((b, j) => (next[i + j] += (a * b) / s.length)));
            dist = next;
        }
        dist.forEach((p, n) => {
            if (n >= 3) {
                scat += p * m.scatters[Math.min(5, n)];
                pFree += p;
            }
        });
    }
    const base = line + scat,
        // un tour gratuit peut en rendre d'autres : la suite se somme
        free = pFree ? (pFree * m.free * base * m.freeMul) / (1 - pFree * m.free) : 0;
    const jackpot = m.jackpot ? (jack * m.lines.length * pot) / stakeAt(m, m.coins[0]) : 0;
    return { total: base + free + jackpot, line, scat, free, jackpot, pLine: hit, pFree, pJack: 1 - (1 - jack) ** m.lines.length };
}
export const slotOf = id => SLOTS[id];
