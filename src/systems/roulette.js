// La roulette européenne (1.280) : la règle pure, sans état ni interface.
// Une mise est une clé : 'rouge', 'd1', 'c2'… ou la liste des numéros couverts, triée : '17', '17,20', '16,17,19,20'.
import { ANNOUNCES, INSIDE_NAMES, OUTSIDE, REDS, REGULARS, WHEEL } from '../data/casino.js';

const EVEN = new Set(['rouge', 'noir', 'pair', 'impair', 'manque', 'passe']);
export const isEvenBet = k => EVEN.has(k);
export const colorOf = n => (n === 0 ? 'vert' : REDS.has(n) ? 'rouge' : 'noir');
export const numKey = list => [...list].sort((a, b) => a - b).join(',');

// toutes les mises permises sur les numéros
const INSIDE = new Set();
for (let n = 0; n <= 36; n++) INSIDE.add(String(n));
for (let r = 0; r < 12; r++) {
    const a = r * 3 + 1;
    INSIDE.add(numKey([a, a + 1])).add(numKey([a + 1, a + 2])).add(numKey([a, a + 1, a + 2]));
    if (r < 11) {
        for (let c = 0; c < 3; c++) INSIDE.add(numKey([a + c, a + c + 3]));
        INSIDE.add(numKey([a, a + 1, a + 3, a + 4])).add(numKey([a + 1, a + 2, a + 4, a + 5]));
        INSIDE.add(numKey([a, a + 1, a + 2, a + 3, a + 4, a + 5]));
    }
}
for (const l of [[0, 1], [0, 2], [0, 3], [0, 1, 2], [0, 2, 3], [0, 1, 2, 3]]) INSIDE.add(numKey(l));

export const betValid = k => !!OUTSIDE[k] || INSIDE.has(k);
export const betNums = k => (OUTSIDE[k] ? OUTSIDE[k].nums : k.split(',').map(Number));
export const betOdds = k => 36 / betNums(k).length - 1;
export const betName = k => (OUTSIDE[k] ? OUTSIDE[k].name : `${INSIDE_NAMES[betNums(k).length]} ${betNums(k).join('-')}`);
// ce que la table rend pour une mise, mise comprise. Au zéro, les chances simples récupèrent la moitié (« la partage »).
export function betReturn(k, stake, n) {
    if (betNums(k).includes(n)) return stake * (betOdds(k) + 1);
    return n === 0 && isEvenBet(k) ? stake / 2 : 0;
}
export const stakeOf = bets => Object.values(bets).reduce((a, b) => a + b, 0);
export const returnOf = (bets, n) => Math.floor(Object.entries(bets).reduce((a, [k, v]) => a + betReturn(k, v, n), 0));
// la limite d'une position : autant de fois la limite d'un plein que de numéros couverts, pour un gain possible toujours égal
export const betMax = (k, base) => base * betNums(k).length;

export function announceBets(id, chip) {
    const o = {};
    for (const [k, n] of ANNOUNCES[id].bets) o[k] = (o[k] || 0) + n * chip;
    return o;
}
// un numéro et ses deux voisins de chaque côté sur le cylindre
export function neighborNums(n, w = 2) {
    const i = WHEEL.indexOf(n);
    return Array.from({ length: 2 * w + 1 }, (_, d) => WHEEL[(i + d - w + 37) % 37]);
}

// « 17, noir, impair et manque »
export function callOf(n) {
    if (n === 0) return 'Zéro !';
    return `${n}, ${colorOf(n)}, ${n % 2 ? 'impair' : 'pair'} et ${n > 18 ? 'passe' : 'manque'}`;
}

// ---------------- les habitués ----------------
// seat : { id, run } ; run compte leurs pertes de suite
const pick = (rand, list) => list[Math.floor(rand() * list.length)];
export function regularBets(seat, rand = Math.random) {
    const how = REGULARS[seat.id].how,
        o = {};
    const put = (k, v) => (o[k] = (o[k] || 0) + v);
    if (how === 'dixsept') {
        put('17', 25);
        if (rand() < 0.5) put(pick(rand, ['17,20', '14,17', '16,17', '17,18']), 25);
    } else if (how === 'double') put('rouge', 25 * 2 ** Math.min(5, seat.run || 0));
    else if (how === 'douzaines') {
        const skip = pick(rand, ['d1', 'd2', 'd3']);
        for (const d of ['d1', 'd2', 'd3']) if (d !== skip) put(d, 50);
    } else if (how === 'voisins' || how === 'orphelins') Object.assign(o, announceBets(how, how === 'voisins' ? 5 : 10));
    else if (how === 'chevaux') {
        const list = [...INSIDE].filter(k => betNums(k).length === 2);
        for (let i = 0; i < 4; i++) put(pick(rand, list), 10);
    } else if (how === 'carres') {
        const list = [...INSIDE].filter(k => betNums(k).length === 4);
        for (let i = 0; i < 2; i++) put(pick(rand, list), 25);
    } else {
        put('pair', 50);
        put(pick(rand, ['passe', 'manque']), 50);
    }
    return o;
}

// ---------------- la bille ----------------
// Le numéro est tiré avant ; la course de la bille est ensuite calculée à rebours pour finir dans sa case.
// Tous les angles sont en degrés, dans le sens des aiguilles d'une montre, 0 en haut.
export const POCKET = 360 / 37;
export const R_TRACK = 171,
    R_DEFLECT = 146,
    R_POCKET = 105;
const HOPS = [
    // cases restant à parcourir à la fin du saut, durée, hauteur du rebond
    [5, 0.3, 17],
    [2, 0.24, 11],
    [-1, 0.2, 6],
    [0, 0.17, 3],
];
export function planSpin(n, { start = 0, dur = 7.6, rand = Math.random } = {}) {
    const hop = HOPS.reduce((a, h) => a + h[1], 0),
        fall = dur - hop, // la bille touche le plateau tournant
        w0 = 95, // vitesse du plateau au départ, en degrés par seconde
        w1 = 26,
        turns = 6 + Math.floor(rand() * 2);
    const target = WHEEL.indexOf(n) * POCKET;
    const rotor = t => start + (t < dur ? w0 * t - ((w0 - w1) * t * t) / (2 * dur) : ((w0 + w1) / 2) * dur + w1 * (t - dur));
    const firstLand = 9 * POCKET; // au premier contact, il reste neuf cases
    const total = turns * 360 + rand() * 360;
    // l'angle de la bille par rapport au plateau : elle tourne en sens inverse et ralentit
    const rel = t => {
        if (t >= dur) return target;
        if (t <= fall) return target + firstLand + total * (1 - t / fall) ** 1.9 + ((fall - t) * firstLand) / 1.1;
        let from = 9,
            u = t - fall;
        for (const [to, d] of HOPS) {
            if (u <= d) return target + (from + ((to - from) * u) / d) * POCKET;
            u -= d;
            from = to;
        }
        return target;
    };
    const leave = fall * 0.72,
        hit = fall * 0.9;
    const radius = t => {
        if (t >= dur) return R_POCKET;
        if (t <= leave) return R_TRACK;
        if (t <= hit) return R_TRACK - (R_TRACK - R_DEFLECT) * ((t - leave) / (hit - leave)) ** 1.6;
        if (t <= fall) {
            const u = (t - hit) / (fall - hit);
            return R_DEFLECT + (R_POCKET + 6 - R_DEFLECT) * u + Math.sin(u * Math.PI) * 5;
        }
        let u = t - fall;
        for (const [, d, h] of HOPS) {
            if (u <= d) return R_POCKET + 4 * (1 - u / d) * (h > 15 ? 1 : 0) + Math.sin((u / d) * Math.PI) * h;
            u -= d;
        }
        return R_POCKET;
    };
    // les instants où la bille sonne : le losange, puis chaque rebond
    const clicks = [hit, fall];
    for (const [, d] of HOPS) clicks.push(clicks[clicks.length - 1] + d);
    return { n, dur, fall, leave, hit, clicks, rotor, radius, ball: t => rotor(t) + rel(t) };
}
