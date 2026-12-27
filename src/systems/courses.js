// Le champ de courses (1.285). Les partants et leurs rapports sont tirés et rangés d'avance ; l'arrivée est tirée quand on lance la course.
// Le déroulé (planRace) se déduit de l'arrivée : rien de ce qu'on voit ne change le résultat.
import { buzz } from '../core/bus.js';
import { today } from '../core/clock.js';
import { dateKey } from '../core/format.js';
import { CLASSES, COURSES, PARIS, RACE_NAMES, STABLE } from '../data/courses.js';
import { casino, casinoGrade, casinoOpen, tableMax } from './casino.js';
import { projectDone } from './story.js';

export const coursesOpen = () => casinoOpen() && projectDone(COURSES.room);
export const prixOpen = () => coursesOpen() && projectDone(COURSES.prix);

// hp : { next, prix, day: le jour du dernier Grand Prix couru, k: numéro de la course, form: { cheval: [places] }, log, n, won }
export function hippo() {
    const c = casino();
    const h = (c.hp = c.hp || { next: null, prix: null, day: '', k: 0, form: {}, log: [], n: 0, won: 0 });
    // un cheval retiré d'une version à l'autre ne casse pas une course déjà affichée
    const known = r => r && r.run.every(x => STABLE[x.id]);
    if (!known(h.next)) h.next = null;
    if (!known(h.prix)) h.prix = null;
    return h;
}
const shuffle = (list, rand) => {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
};
// six partants ; p : la chance de chacun de finir premier
export function drawRace(prix, k, rand = Math.random, not = []) {
    const ids = shuffle(Object.keys(STABLE).filter(id => !not.includes(id)), rand).slice(0, CLASSES.length),
        w = shuffle(CLASSES.map(([a, b]) => a + rand() * (b - a)), rand),
        sum = w.reduce((a, x) => a + x, 0);
    return { prix, name: k, run: ids.map((id, i) => ({ id, p: Math.round((w[i] / sum) * 1e4) / 1e4 })) };
}
export const prixReady = () => prixOpen() && hippo().day !== dateKey(today());
// la course affichée : elle reste la même tant qu'on ne l'a pas courue
export function raceNow(prix = false, rand = Math.random) {
    const h = hippo();
    if (prix) return prixReady() ? (h.prix = h.prix || drawRace(true, 0, rand)) : null;
    return (h.next = h.next || drawRace(false, h.k % RACE_NAMES.length, rand));
}

// ---------------- les chances et les rapports ----------------
// deuxième derrière a : les chances des autres gardent leurs proportions
const second = (run, a, b) => run[b].p / (total(run) - run[a].p);
const total = run => run.reduce((a, x) => a + x.p, 0);
export function chanceOf(run, kind, sel) {
    const t = total(run),
        win = i => run[i].p / t,
        pair = (a, b) => win(a) * second(run, a, b);
    if (kind === 'gagnant') return win(sel[0]);
    if (kind === 'place') return win(sel[0]) + run.reduce((s, x, i) => s + (i === sel[0] ? 0 : pair(i, sel[0])), 0);
    return pair(sel[0], sel[1]) + pair(sel[1], sel[0]);
}
// le rapport, arrondi vers le bas : 3,4 pour les petits, au demi au-dessus de dix, à l'unité au-dessus de vingt
export function rapport(race, kind, sel) {
    const r = (race.prix ? COURSES.keepPrix : COURSES.keep) / chanceOf(race.run, kind, sel),
        step = r < 10 ? 10 : r < 20 ? 2 : 1;
    return Math.max(1.1, Math.floor(r * step + 1e-9) / step);
}
export const ticketOk = (kind, sel) => !!PARIS[kind] && Array.isArray(sel) && sel.length === PARIS[kind].n && new Set(sel).size === sel.length && sel.every(i => Number.isInteger(i) && i >= 0 && i < CLASSES.length);
export const ticketMax = (race, kind, sel) => Math.max(5, Math.floor((tableMax() * COURSES.cap * (race.prix ? COURSES.prixTimes : 1)) / rapport(race, kind, sel) / 5) * 5);
export const ticketWins = (kind, sel, order) => (kind === 'gagnant' ? order[0] === sel[0] : kind === 'place' ? order.indexOf(sel[0]) < 2 : sel.every(i => order.indexOf(i) < 2));

// l'ordre d'arrivée, une place après l'autre
export function drawOrder(run, rand = Math.random) {
    const left = run.map((x, i) => i),
        order = [];
    while (left.length) {
        let r = rand() * left.reduce((a, i) => a + run[i].p, 0),
            k = 0;
        while (k < left.length - 1 && (r -= run[left[k]].p) >= 0) k++;
        order.push(left.splice(k, 1)[0]);
    }
    return order;
}

// ---------------- courir ----------------
// ticket : { kind, sel, stake }, ou rien pour regarder. Tout est réglé et rangé ici, avant le départ.
export function runRace(prix, ticket, rand = Math.random) {
    if (!coursesOpen()) return null;
    const race = raceNow(prix, rand),
        c = casino(),
        h = hippo();
    if (!race) return null;
    if (ticket && (!ticketOk(ticket.kind, ticket.sel) || !Number.isInteger(ticket.stake) || ticket.stake <= 0 || ticket.stake > c.purse || ticket.stake > ticketMax(race, ticket.kind, ticket.sel))) return null;
    // le Grand Prix ne se court qu'une fois par jour : on ne le regarde pas sans billet
    if (prix && !ticket) return null;
    const order = drawOrder(race.run, rand),
        before = casinoGrade(),
        stake = ticket ? ticket.stake : 0,
        odds = ticket ? rapport(race, ticket.kind, ticket.sel) : 0,
        win = !!ticket && ticketWins(ticket.kind, ticket.sel, order),
        ret = win ? Math.floor(stake * odds + 1e-6) : 0;
    c.purse += ret - stake;
    if (ticket) {
        c.n++;
        c.staked += stake;
        c.won += ret;
        c.best = Math.max(c.best, ret - stake);
        h.n++;
        if (win) h.won++;
    }
    order.forEach((i, k) => {
        const id = race.run[i].id;
        h.form[id] = [k + 1, ...(h.form[id] || [])].slice(0, COURSES.form);
    });
    h.log = [{ prix: !!prix, name: race.name, top: order.slice(0, 3).map(i => race.run[i].id), odds: rapport(race, 'gagnant', [order[0]]), net: ticket ? ret - stake : null }, ...h.log].slice(0, COURSES.log);
    if (prix) {
        h.day = dateKey(today());
        h.prix = null;
    } else {
        h.k++;
        // les six chevaux soufflent : la course suivante en prend d'autres
        h.next = drawRace(false, h.k % RACE_NAMES.length, rand, race.run.map(x => x.id));
    }
    buzz(12);
    return { race, order, ticket, stake, odds, win, ret, net: ret - stake, grade: casinoGrade() > before ? casinoGrade() : 0 };
}

// ---------------- le déroulé ----------------
// chaque cheval avance sans jamais reculer, et finit à sa place. at(i, t) : de 0 au départ à 1 au poteau, un peu au-delà ensuite.
export function planRace(race, order, rand = Math.random) {
    let t = 17 + rand() * 1.5;
    const fin = [];
    order.forEach((i, k) => {
        if (k) t += (k === 1 ? 0.06 : 0.09) + rand() * rand() * 0.55;
        fin[i] = t;
    });
    const runs = race.run.map((x, i) => {
        const how = STABLE[x.id].how,
            bump = how === 'tete' ? 0.016 + rand() * 0.02 : how === 'fin' ? -0.012 - rand() * 0.02 : (rand() - 0.5) * 0.024;
        return { T: fin[i], bump, w: 0.004 + rand() * 0.006, ph: rand() * 6.283, n: 2 + Math.floor(rand() * 2) };
    });
    const at = (i, time) => {
        const r = runs[i],
            u = time / r.T;
        if (u <= 0) return 0;
        // après le poteau, ils ralentissent doucement
        if (u >= 1) return 1 + 0.16 * (1 - Math.exp(-(u - 1) * 6));
        const env = Math.sin(Math.PI * u);
        // la mise en jambes du départ, puis le train de chacun
        return u - 0.035 * Math.sin(Math.PI * u) * (1 - u) + r.bump * env * (1 - 0.35 * u) + r.w * env * (Math.sin(r.n * 6.283 * u + r.ph) - 0.2);
    };
    return { at, fin, first: fin[order[0]], end: Math.max(...fin) + 1.4 };
}
// le classement à un instant : les chevaux du premier au dernier
export function rankAt(plan, order, t) {
    return [...order].sort((a, b) => (t >= plan.fin[a] || t >= plan.fin[b] ? plan.fin[a] - plan.fin[b] : plan.at(b, t) - plan.at(a, t)));
}
