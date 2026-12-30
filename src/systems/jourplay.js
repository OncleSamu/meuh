// La ferme d'un jour : la partie en cours, gardée à part de la vraie sauvegarde, et le carnet des médailles.
import { state, getStore } from '../core/state.js';
import { now } from '../core/clock.js';
import { JOUR, JOUR_DURATIONS } from '../data/jour.js';
import { jourExtra, jourGoalOf, jourHeld, jourLeft, jourMedal, jourResult, jourStep, jourTimed } from './jour.js';
import { jourWinCards } from './jourcomp.js';
import { jourTitle, jourToday, jourTodayList } from './jourgen.js';
import { jourBegin } from './jourplus.js';
import { jourEndlessBest, jourEndlessUp, jourMonthUp } from './jourcarnet.js';
import { JOUR_WORTH, jourCheck, jourClimb, jourGiveDeco, jourGiveRare, jourRunDrop, jourRunEnd, jourScoreUp, jourTourWin } from './jourrun.js';

// une courte, une longue et une grande peuvent tourner ensemble, chacune sous sa clé
const KEYS = { short: 'meuhJour', long: 'meuhJourL', week: 'meuhJourS' };
export const JOUR_SLOTS = Object.keys(KEYS);
let plays = {}, // par sorte : { R, robot, code, day, at, saved }
    read = false,
    cur = 'short'; // celle qu'on regarde

export const jourOpen = () => state.level >= JOUR.lvl;
export function ensureJour() {
    const J = state.jour && typeof state.jour === 'object' ? state.jour : (state.jour = {});
    J.n = J.n || 0;
    J.medals = Array.isArray(J.medals) ? J.medals : [0, 0, 0, 0];
    if (J.medals.length < 4) J.medals.push(0);
    J.hist = Array.isArray(J.hist) ? J.hist : [];
    // la meilleure médaille de chaque ferme du jour ou de la semaine ; la première a donné son cadeau
    J.days = J.days && typeof J.days === 'object' ? J.days : {};
    J.gifts = J.gifts || 0;
    // 1.276 : les points, les exploits, le Tour et la série. Les médailles déjà gagnées valent les leurs
    if (typeof J.pts !== 'number') J.pts = J.medals[0] + 2 * J.medals[1] + 4 * J.medals[2];
    J.rank = J.rank || 0;
    for (const k of ['stats', 'goals', 'seen', 'tour']) J[k] = J[k] && typeof J[k] === 'object' ? J[k] : {};
    J.feats = Array.isArray(J.feats) ? J.feats : [];
    J.run = J.run && typeof J.run === 'object' ? J.run : null;
    J.runBest = J.runBest || 0;
    // 1.294 : les fermes à un seul essai déjà commencées
    J.once = Array.isArray(J.once) ? J.once : [];
    return J;
}

// ---------------- les parties en cours ----------------
const slotOf = cfg => JOUR_DURATIONS.find(d => d.id === cfg.dur).slot;
function load() {
    if (read) return;
    read = true;
    for (const slot of JOUR_SLOTS)
        try {
            const raw = getStore() && getStore().getItem(KEYS[slot]);
            const p = raw && JSON.parse(raw);
            if (p && p.R && p.R.cfg && Array.isArray(p.R.plots) && JOUR_DURATIONS.some(d => d.id === p.R.cfg.dur) && p.v <= JOUR.version) {
                p.R = { ...jourExtra(), boosted: !!p.R.boost, ...p.R };
                plays[slot] = p;
            }
        } catch {
            delete plays[slot]; // partie illisible : on en commence une autre
        }
}
export function jourPlay(slot = cur) {
    load();
    return plays[slot] || null;
}
export const jourCur = () => cur;
export const jourGo = slot => (cur = slot);
export const jourSlot = cfg => slotOf(cfg);
export const jourPlays = () => JOUR_SLOTS.filter(k => jourPlay(k));
// pour les tests : oublier ce qui est en mémoire, comme après un rechargement
export const jourForget = () => ((plays = {}), (read = false), (cur = 'short'));
export function jourWrite() {
    const s = getStore();
    if (!s) return;
    load();
    try {
        for (const slot of JOUR_SLOTS)
            if (plays[slot]) s.setItem(KEYS[slot], JSON.stringify(plays[slot]));
            else s.removeItem(KEYS[slot]);
    } catch {
        // plus de place : la partie continue tant que le jeu reste ouvert
    }
}
// un seul essai : cette ferme a déjà été jouée
export const jourSpent = ({ cfg, code }) => cfg.rules.includes('once') && (ensureJour().once.includes(code) || ensureJour().hist.some(h => h.code === code));
// une partie de cette sorte tourne déjà : il faut la finir ou l'abandonner
export const jourBusy = cfg => {
    const p = jourPlay(slotOf(cfg));
    return !!p && !p.R.done;
};
// run : une des sept fermes d'affilée, avec les avantages gardés
export function jourStart({ cfg, robot, code, day, run = false, perks = [] }) {
    load();
    cur = slotOf(cfg);
    // l'essai compte dès le départ : abandonner n'en rend pas un second
    if (cfg.rules.includes('once')) ensureJour().once = [code, ...ensureJour().once.filter(c => c !== code)].slice(0, 60);
    plays[cur] = { v: JOUR.version, R: jourBegin(cfg, perks), robot, code, run, day: run || cfg.endless ? null : day || dayOf(code), at: now(), saved: false };
    jourWrite();
    return plays[cur];
}
// un code rejoué peut être celui d'une ferme d'aujourd'hui
const dayOf = code => {
    const x = jourTodayList().map(t => jourToday(t.id)).find(t => t.code === code);
    return x ? x.day : null;
};
export function jourQuit(slot = cur) {
    load();
    if (plays[slot] && plays[slot].run && !plays[slot].R.done) jourRunDrop();
    delete plays[slot];
    jourWrite();
}
export const jourPaused = R => !!JOUR_DURATIONS.find(d => d.id === R.cfg.dur).pause;

// rattrape le temps passé dans toutes les parties. shown : l'écran de la partie regardée est ouvert
export function jourSync(shown) {
    let changed = false;
    for (const slot of JOUR_SLOTS) if (syncOne(jourPlay(slot), shown && slot === cur) && slot === cur) changed = true;
    return changed;
}
function syncOne(p, shown) {
    if (!p || p.R.done) return false;
    const t = now();
    let sec = Math.floor((t - p.at) / 1000);
    if (sec < 0) p.at = t;
    if (sec < 1) return false;
    // le grand choix : le temps ne part qu'une fois les lots pris
    if (p.R.choose || jourHeld(p.R)) return !(p.at = t);
    if (jourPaused(p.R)) {
        // les parties courtes s'arrêtent quand on ferme ; une seconde ou deux de retard se rattrapent
        if (!shown) sec = 0;
        else sec = Math.min(sec, 3);
        p.at = t;
    } else p.at += sec * 1000;
    let changed = false;
    // une longue absence avance à grands pas, puis finit seconde par seconde
    const big = JOUR_DURATIONS.find(d => d.id === p.R.cfg.dur).step || 1;
    while (sec > 0 && !p.R.done) {
        const dt = sec > 600 ? big : 1;
        if (jourStep(p.R, dt)) changed = true;
        sec -= dt;
    }
    if (jourCheck(p)) changed = true;
    if (p.R.done) record(p);
    return changed;
}
// la partie peut aussi se finir sur un geste (la course)
export function jourSettle() {
    const p = jourPlay();
    if (p) jourCheck(p);
    if (p && p.R.done) record(p);
}
// le cadeau de la première médaille : des matériaux rares, et une décoration pour la grande
export const jourGift = kind => JOUR.today.find(t => t.id === kind);
export const jourDayMedal = day => ensureJour().days[day] || 0;
// l'argent, l'or et le platine ajoutent chacun la moitié du cadeau ; faire mieux plus tard donne la différence
export const jourGiftSize = (t, medal) => (medal ? t.gift + (medal - 1) * Math.ceil(t.gift / 2) : 0);
function reward(p, medal) {
    const J = ensureJour();
    if (!p.day || !medal) return;
    p.cards = jourWinCards(p.R.cfg);
    const was = J.days[p.day] || 0;
    J.days[p.day] = Math.max(was, medal);
    // un mois de fermes du jour, pas plus
    const keys = Object.keys(J.days);
    for (const k of keys.slice(0, Math.max(0, keys.length - 100))) delete J.days[k];
    if (medal <= was) return;
    const G = jourGift(p.day.split(':')[0]);
    if (G.weekend && !was) J.stats.champs = (J.stats.champs || 0) + 1;
    p.gift = jourGiveRare(jourGiftSize(G, medal) - jourGiftSize(G, was), [], J.gifts + was);
    if (was) return;
    if (G.deco) jourGiveDeco(p.gift);
    J.gifts++;
}
function record(p) {
    if (p.saved) return;
    p.saved = true;
    const J = ensureJour(),
        medal = jourMedal(p.R, p.robot),
        timed = !!jourTimed(p.R.cfg);
    const run = {
        code: p.code,
        title: jourTitle(p.R.cfg),
        dur: p.R.cfg.dur,
        goal: jourGoalOf(p.R.cfg),
        medal,
        score: jourResult(p.R),
        ok: !timed || medal > 0,
        at: now(),
    };
    J.n++;
    if (medal) J.medals[medal - 1]++;
    // la ferme sans fin a son propre record : son code donnerait une ferme de trois minutes
    if (p.R.cfg.endless) {
        p.best = Math.max(jourEndlessBest(), p.R.step);
        p.record = p.R.step > jourEndlessBest() && jourEndlessBest() > 0;
        p.report = jourEndlessUp(p.R, medal, JOUR_WORTH);
        p.report.month = jourMonthUp('stages', p.report.pts);
        jourClimb(p.report);
        return jourWrite();
    }
    reward(p, medal);
    // ce que la partie apporte au carnet, à lire dans son bilan
    p.report = jourScoreUp(p, medal);
    p.report.tour = jourTourWin(p.code, medal);
    if (p.run) p.report.run = jourRunEnd(medal);
    p.report.month = jourMonthUp(jourGoalOf(p.R.cfg), p.report.pts);
    jourClimb(p.report);
    // une ligne par ferme : la meilleure partie reste
    const old = J.hist.find(h => h.code === run.code);
    const better = !old || (timed ? run.ok && (!old.ok || run.score < old.score) : run.score > old.score);
    p.record = !!old && better;
    p.best = old && !better ? old.score : run.score;
    J.hist = [better ? run : { ...old, at: run.at }, ...J.hist.filter(h => h !== old)].slice(0, JOUR.keep);
    jourWrite();
}
// le temps qui reste, à la seconde près même quand la partie n'a pas encore rattrapé son retard
export const jourLeftNow = (slot = cur) => {
    const p = jourPlay(slot);
    if (!p || p.R.done) return 0;
    return Math.max(0, jourLeft(p.R) - (jourPaused(p.R) || p.R.choose || jourHeld(p.R) ? 0 : (now() - p.at) / 1000));
};
// une partie finie dont le bilan n'a pas été lu
export const jourEnded = () => (jourOpen() ? jourPlays().filter(k => !jourLeftNow(k) && !jourPlay(k).seen) : []);
// sous la tuile du menu : la partie qui finit la première
export function jourSub() {
    if (!jourOpen()) return { text: `Niveau ${JOUR.lvl}` };
    if (jourEnded().length) return { text: 'Partie finie' };
    const on = jourPlays().filter(k => jourLeftNow(k) > 0);
    // sans montre, le menu ne dit pas l'heure non plus
    if (on.some(k => jourPlay(k).R.cfg.rules.includes('blind'))) return { text: 'En cours' };
    return on.length ? { slot: on.sort((a, b) => jourLeftNow(a) - jourLeftNow(b))[0] } : { text: 'Une partie à part' };
}
