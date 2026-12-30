// La ferme d'un jour, depuis la 1.294 : ce qui reste dans le carnet. La saison du mois, la ferme sans fin, le mur des
// trophées et les cartes postales.
import { today } from '../core/clock.js';
import { JOUR_GOALS } from '../data/jour.js';
import { ENDLESS, MONTHS, MONTH_STEPS, POSTS } from '../data/jour4.js';
import { weekKey } from './events.js';
import { jourGoalOf, jourResult } from './jour.js';
import { jourTitle } from './jourgen.js';
import { ensureJour } from './jourplay.js';
import { jourGiveDeco, jourGiveRare } from './jourrun.js';

// ---------------- la saison du mois ----------------
const monthKey = () => `${today().getFullYear()}-${String(today().getMonth() + 1).padStart(2, '0')}`;
// J.month : { key, pts, step }. Un nouveau mois repart de zéro
export function jourMonth() {
    const J = ensureJour(),
        key = monthKey();
    if (!J.month || J.month.key !== key) J.month = { key, pts: 0, step: 0 };
    const M = MONTHS[today().getMonth()];
    return { ...M, ...J.month, next: MONTH_STEPS[J.month.step] || null, days: new Date(today().getFullYear(), today().getMonth() + 1, 0).getDate() - today().getDate() };
}
export const jourFeatured = goal => jourMonth().goals.includes(goal);
// les points d'une ferme comptent aussi pour le mois, le double pour un but à l'honneur
export function jourMonthUp(goal, pts) {
    const now = jourMonth(),
        M = ensureJour().month,
        S = ensureJour().stats;
    if (!pts) return null;
    const twice = now.goals.includes(goal),
        out = { pts: pts * (twice ? 2 : 1), twice, name: now.name, gift: [] };
    M.pts += out.pts;
    for (; M.step < MONTH_STEPS.length && M.pts >= MONTH_STEPS[M.step].pts; M.step++) {
        jourGiveRare(MONTH_STEPS[M.step].gift, out.gift, M.step);
        if (MONTH_STEPS[M.step].deco) jourGiveDeco(out.gift);
        out.step = M.step + 1;
        if (M.step + 1 === MONTH_STEPS.length) S.months = (S.months || 0) + 1;
    }
    return out;
}

// ---------------- la ferme sans fin ----------------
export const jourEndlessBest = () => ensureJour().stats.endless || 0;
// des points quand la médaille monte ; des matériaux à la première médaille de la semaine
export function jourEndlessUp(R, medal, worth) {
    const J = ensureJour(),
        was = J.endMedal || 0,
        out = { pts: Math.max(0, worth[medal] - worth[was]), feats: [], rank: null, gift: [], stars: 0 };
    J.endMedal = Math.max(was, medal);
    J.stats.endless = Math.max(jourEndlessBest(), R.step);
    J.pts += out.pts;
    if (medal && J.endWeek !== weekKey()) {
        J.endWeek = weekKey();
        jourGiveRare(ENDLESS.gift, out.gift, J.n);
    }
    return out;
}

// ---------------- le mur des trophées ----------------
// la plus belle médaille de chaque but
export const jourWall = () => JOUR_GOALS.map(g => ({ ...g, medal: ensureJour().goals[g.id] || 0 }));
export const jourWallGold = () => jourWall().filter(g => g.medal >= 3).length;

// ---------------- les cartes postales ----------------
export const jourPosts = () => {
    const J = ensureJour();
    return (J.posts = Array.isArray(J.posts) ? J.posts : []);
};
export const jourHasPost = code => jourPosts().some(x => x.code === code);
// garde le souvenir d'une ferme finie ; faux quand l'album est plein
export function jourPostKeep(p, medal) {
    const c = p.R.cfg;
    if (jourHasPost(p.code)) return !!(ensureJour().posts = jourPosts().filter(x => x.code !== p.code));
    if (jourPosts().length >= POSTS) return false;
    jourPosts().unshift({
        code: p.code,
        title: jourTitle(c),
        dur: c.dur,
        goal: jourGoalOf(c),
        prod: c.prod,
        terrain: c.terrain,
        season: c.season,
        weather: c.weather,
        medal,
        score: jourResult(p.R),
        at: today().getTime(),
    });
    return true;
}
export const jourPostDrop = code => (ensureJour().posts = jourPosts().filter(x => x.code !== code));
