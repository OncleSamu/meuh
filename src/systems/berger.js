// 1.255 : les sorties du troupeau. Le chien mène trois à huit bêtes sur trois étapes choisies en route ; bergersim.js fait courir tout ce monde.
// Tout se range dans la fiche du chien (state.dog.berger).
import { BERGER, LIEUX, HARD_MULT, TEMPERS, TEMPER_OF, LESSONS, LESSON_MAX, DOG_RANKS, DOG_TITLES, BELLS } from '../data/berger.js';
import { ITEMS } from '../data/items.js';
import { state } from '../core/state.js';
import { now } from '../core/clock.js';
import { dateKey } from '../core/format.js';
import { isAdult } from './animals.js';
import { isAway } from './port.js';
import { barnBlocked } from './barn.js';
import { orderTarget } from './orders.js';
import { animalTrait } from './genetics.js';
import { addXp, earn } from './player.js';
import { newBergerStage, bergerMap, bergerNote } from './bergersim.js';

const B = () => (state.dog.berger ||= { xp: 0, tal: {}, n: 0, best: 0, lieux: {}, day: '', dayN: 0, last: [] });
export const bergerData = () => state.dog.berger || { xp: 0, tal: {}, n: 0, best: 0, lieux: {}, day: '', dayN: 0, last: [] };
export const bergerOpen = () => state.level >= BERGER.lvl;
export const bergerReady = () => bergerOpen() && state.dog.owned && bergerHerd().length >= BERGER.min;

// ---------------- le troupeau ----------------
export const temperOf = a => TEMPERS[TEMPER_OF[a.type]];
// qui peut sortir : les adultes des prés de la ferme, en bonne santé, pas en route ni au box
export const bergerHerd = () => state.animals.filter(a => TEMPER_OF[a.type] && isAdult(a) && !a.sick && !a.box && !isAway(a) && (a.p || 0) < 90);
export const bergerMax = () => BERGER.max + BERGER.more.filter(r => bergerRank() >= r).length;
// le troupeau proposé : celui de la dernière fois, sinon des bêtes de caractères variés
export function bergerPick() {
    const can = bergerHerd(),
        max = bergerMax();
    const last = bergerData().last.map(u => can.find(a => a.uid === u)).filter(Boolean);
    if (last.length >= BERGER.min) return last.slice(0, max).map(a => a.uid);
    const out = [];
    const easy = ['gregaire', 'placide', 'nageur', 'gourmand', 'volage', 'vif'];
    for (let k = 0; k < 8 && out.length < Math.min(max, BERGER.max); k++)
        for (const t of easy) {
            const a = can.find(x => TEMPER_OF[x.type] === t && !out.includes(x.uid));
            if (a && out.length < Math.min(max, BERGER.max)) out.push(a.uid);
        }
    return out;
}
const byUid = uid => state.animals.find(a => a.uid === uid);
const temperCount = list => new Set(list.map(a => TEMPER_OF[a.type])).size;
// un troupeau mêlé est plus difficile à tenir : il vaut plus
export const bergerMix = list => 1 + 0.1 * Math.max(0, temperCount(list) - 1);
export const bergerWorth = list => Math.round(list.reduce((n, a) => n + temperOf(a).pts, 0) * bergerMix(list));

// ---------------- le chien ----------------
export const bergerRank = (xp = bergerData().xp) => DOG_RANKS.filter(x => xp >= x).length;
export const bergerNext = () => DOG_RANKS[bergerRank()] || null;
export const bergerTitle = (r = bergerRank()) => DOG_TITLES[Math.min(DOG_TITLES.length - 1, Math.floor((r - 1) / 2.2))];
export const lessonLvl = id => bergerData().tal[id] || 0;
export const lessonPoints = () => bergerRank() - 1 - Object.values(bergerData().tal).reduce((a, b) => a + b, 0);
export function learnLesson(id) {
    if (!LESSONS[id] || lessonPoints() < 1 || lessonLvl(id) >= LESSON_MAX) return false;
    const t = B().tal;
    t[id] = (t[id] || 0) + 1;
    return true;
}

// ---------------- les cloches ----------------
export const bellOf = a => [...BELLS].reverse().find(b => (a.outs || 0) >= b.n) || null;
export const walkedOn = a => !!a.walk && a.walk > now();
export const walkMult = a => (a && a.walk && a.walk > now() ? BERGER.walk : 1);

// ---------------- une sortie ----------------
const today = () => dateKey(new Date(now()));
export const bergerLeft = () => (bergerData().day === today() ? Math.max(0, BERGER.perDay - bergerData().dayN) : BERGER.perDay);

const pickLieu = (rand, ok) => {
    const l = Object.keys(LIEUX).filter(ok);
    return l[Math.floor(rand() * l.length)];
};
// deux chemins au choix ; la toute première étape est toujours le pré, pour apprendre
export function bergerPaths(run) {
    const { step, seen, rand } = run;
    const can = k => !seen.includes(k) && (k !== 'tri' || new Set(run.herd.map(a => a.type)).size > 1);
    const roll = id => ({ id, seed: Math.floor(rand() * 1e9) });
    if (step === 0 && !bergerData().n) return [roll('pre')];
    const hard = k => LIEUX[k].hard;
    const a = pickLieu(rand, k => can(k) && (step === 0 ? hard(k) <= 2 : step === 1 ? hard(k) === 2 : hard(k) >= 2));
    const b = pickLieu(rand, k => can(k) && k !== a && (step === 0 ? hard(k) === 2 : hard(k) === 3));
    return [roll(a), roll(b)];
}
export function newBergerRun(uids, rand = Math.random) {
    if (!bergerReady()) return null;
    const can = new Set(bergerHerd().map(a => a.uid));
    const herd = [...new Set(uids)]
        .filter(u => can.has(u))
        .slice(0, bergerMax())
        .map(byUid);
    if (herd.length < BERGER.min) return null;
    const run = {
        rand,
        step: 0,
        seen: [],
        calm: 100,
        rested: false,
        herd: herd.map(a => ({ uid: a.uid, type: a.type, temper: TEMPER_OF[a.type], name: a.name, docile: animalTrait(a, 'docile'), social: animalTrait(a, 'social') })),
        started: herd.length,
        mix: bergerMix(herd),
        pts: 0,
        notes: [],
        finds: [],
        paid: bergerLeft() > 0,
        over: false,
    };
    B().last = herd.map(a => a.uid);
    run.paths = bergerPaths(run);
    return run;
}
export const bergerFindCount = () => 2 + lessonLvl('flair');
export const bergerRunMap = (run, k) => bergerMap(run.paths[k].id, run.paths[k].seed, { finds: bergerFindCount() });
// souffler : du calme retrouvé, moins de temps pour l'étape suivante
export function bergerRest(run) {
    if (run.rested || run.over || !run.step) return false;
    run.rested = true;
    run.calm = Math.min(100, run.calm + BERGER.rest.calm);
    return true;
}
export function startBergerStage(run, k = 0) {
    const map = bergerRunMap(run, k);
    run.seen.push(map.id);
    run.stage = newBergerStage(map, run.herd, { tal: bergerData().tal, calm: run.calm, secs: run.rested ? -BERGER.rest.secs : 0, rand: run.rand });
    run.rested = false;
    return run.stage;
}
// l'étape est finie : les retardataires rentrent seuls à la ferme, les autres continuent
export function endBergerStage(run) {
    const s = run.stage;
    if (!s || !s.done || s.counted) return null;
    s.counted = true;
    const note = { ...bergerNote(s), id: s.id };
    const here = s.beasts.filter(b => b.in);
    note.pts = Math.round(here.reduce((n, b) => n + b.T.pts, 0) * HARD_MULT[LIEUX[s.id].hard] * run.mix * (0.7 + 0.3 * (s.calm / 100)));
    note.lost = s.beasts.filter(b => !b.in).map(b => b.name);
    run.pts += note.pts;
    run.notes.push(note);
    run.calm = s.calm;
    run.herd = run.herd.filter(a => here.some(b => b.uid === a.uid));
    run.finds.push(...s.map.finds.filter(f => f.got).map(f => bergerFind(f, run.rand)));
    const D = B();
    D.lieux[s.id] = Math.max(D.lieux[s.id] || 0, note.stars);
    run.step++;
    run.over = run.step >= BERGER.stages || !run.herd.length;
    if (!run.over) run.paths = bergerPaths(run);
    return note;
}

// ce que le chien ramasse : des pièces, ou de quoi remplir la grange
function bergerFind(f, rand) {
    if (f.coins) return { coins: Math.round(20 + orderTarget() * 0.12) };
    const r = rand();
    if (r < 0.5) return { id: ['plank', 'nail', 'paint'][Math.floor(rand() * 3)], n: 1 };
    if (r < 0.65) return { id: 'feed', n: 4 };
    const crops = Object.values(ITEMS).filter(i => i.type === 'crop' && !i.island && !i.exotic && state.level >= i.reqLvl);
    return { id: crops[Math.floor(rand() * crops.length)].id, n: 3 };
}

// le retour : la paie, les trouvailles, et ce que gagnent le chien et les bêtes
export function finishBerger(run, at) {
    if (!run.over || run.done) return null;
    run.done = true;
    const D = B();
    const home = run.herd.length;
    const stars = run.notes.reduce((n, x) => n + x.stars, 0);
    if (D.day !== today()) [D.day, D.dayN] = [today(), 0];
    const full = D.dayN < BERGER.perDay;
    D.dayN++;
    D.n++;
    const rec = run.pts > D.best && D.best > 0;
    D.best = Math.max(D.best, run.pts);
    const k = Math.min(BERGER.topRatio, run.pts / BERGER.ref) * (full ? 1 : BERGER.after);
    const coins = Math.round((orderTarget() * BERGER.coins * k) / 5) * 5;
    const xp = Math.round(coins * BERGER.xp);
    // les trouvailles : regroupées, et seulement si la grange a de la place
    let found = 0;
    const got = {};
    for (const f of run.finds) {
        if (f.coins) found += f.coins;
        else if (!barnBlocked(true)) {
            state.inventory[f.id] = (state.inventory[f.id] || 0) + f.n;
            got[f.id] = (got[f.id] || 0) + f.n;
        } else found += Math.round(20 + orderTarget() * 0.08);
    }
    const bells = [];
    for (const h of run.herd) {
        const a = byUid(h.uid);
        if (!a) continue;
        const before = bellOf(a);
        a.outs = (a.outs || 0) + 1;
        a.walk = now() + BERGER.walkMs;
        const bell = bellOf(a);
        if (bell !== before) bells.push({ name: a.name, bell });
    }
    const r0 = bergerRank();
    const dogXp = Math.round((stars + home) * (full ? 1 : 0.4));
    D.xp += dogXp;
    state.stats.herded = (state.stats.herded || 0) + home;
    earn(coins + found, at);
    addXp(xp, at);
    return { coins, xp, found, got, home, stars, rec, bells, dogXp, rankUp: bergerRank() > r0 ? bergerRank() : 0, full, pts: run.pts };
}
