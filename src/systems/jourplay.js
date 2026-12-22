// La ferme d'un jour : la partie en cours, gardée à part de la vraie sauvegarde, et le carnet des médailles.
import { state, getStore } from '../core/state.js';
import { now } from '../core/clock.js';
import { JOUR, JOUR_DURATIONS } from '../data/jour.js';
import { jourLeft, jourMedal, jourScore, jourStep, newJour } from './jour.js';
import { jourTitle } from './jourgen.js';

const KEY = 'meuhJour';
let play = null, // { R, robot, code, at, saved }
    read = false;

export const jourOpen = () => state.level >= JOUR.lvl;
export function ensureJour() {
    const J = state.jour && typeof state.jour === 'object' ? state.jour : (state.jour = {});
    J.n = J.n || 0;
    J.medals = Array.isArray(J.medals) ? J.medals : [0, 0, 0];
    J.hist = Array.isArray(J.hist) ? J.hist : [];
    return J;
}

// ---------------- la partie en cours ----------------
export function jourPlay() {
    if (!read) {
        read = true;
        try {
            const raw = getStore() && getStore().getItem(KEY);
            const p = raw && JSON.parse(raw);
            if (p && p.R && p.R.cfg && Array.isArray(p.R.plots) && JOUR_DURATIONS.some(d => d.id === p.R.cfg.dur) && p.v === JOUR.version) play = p;
        } catch {
            play = null; // partie illisible : on en commence une autre
        }
    }
    return play;
}
// pour les tests : oublier ce qui est en mémoire, comme après un rechargement
export const jourForget = () => ((play = null), (read = false));
export function jourWrite() {
    const s = getStore();
    if (!s) return;
    try {
        if (play) s.setItem(KEY, JSON.stringify(play));
        else s.removeItem(KEY);
    } catch {
        // plus de place : la partie continue tant que le jeu reste ouvert
    }
}
export function jourStart({ cfg, robot, code }) {
    play = { v: JOUR.version, R: newJour(cfg), robot, code, at: now(), saved: false };
    read = true;
    jourWrite();
    return play;
}
export function jourQuit() {
    play = null;
    read = true;
    jourWrite();
}
export const jourPaused = R => !!JOUR_DURATIONS.find(d => d.id === R.cfg.dur).pause;

// rattrape le temps passé. shown : l'écran de la ferme d'un jour est ouvert
export function jourSync(shown) {
    const p = jourPlay();
    if (!p || p.R.done) return false;
    const t = now();
    let sec = Math.floor((t - p.at) / 1000);
    if (sec < 0) p.at = t;
    if (sec < 1) return false;
    if (jourPaused(p.R)) {
        // les parties courtes s'arrêtent quand on ferme ; une seconde ou deux de retard se rattrapent
        if (!shown) sec = 0;
        else sec = Math.min(sec, 3);
        p.at = t;
    } else p.at += sec * 1000;
    let changed = false;
    for (let k = 0; k < sec && !p.R.done; k++) if (jourStep(p.R)) changed = true;
    if (p.R.done) record(p);
    return changed;
}
// la partie peut aussi se finir sur un geste (la course)
export function jourSettle() {
    const p = jourPlay();
    if (p && p.R.done) record(p);
}
function record(p) {
    if (p.saved) return;
    p.saved = true;
    const J = ensureJour(),
        medal = jourMedal(p.R, p.robot),
        race = p.R.cfg.goal === 'race';
    const run = {
        code: p.code,
        title: jourTitle(p.R.cfg),
        dur: p.R.cfg.dur,
        goal: p.R.cfg.goal,
        medal,
        score: race ? p.R.doneAt : jourScore(p.R),
        ok: !race || medal > 0,
        at: now(),
    };
    J.n++;
    if (medal) J.medals[medal - 1]++;
    // une ligne par ferme : la meilleure partie reste
    const old = J.hist.find(h => h.code === run.code);
    const better = !old || (race ? run.ok && (!old.ok || run.score < old.score) : run.score > old.score);
    p.record = !!old && better;
    p.best = old && !better ? old.score : run.score;
    J.hist = [better ? run : { ...old, at: run.at }, ...J.hist.filter(h => h !== old)].slice(0, JOUR.keep);
    jourWrite();
}
export function jourSub() {
    if (!jourOpen()) return `Niveau ${JOUR.lvl}`;
    const p = jourPlay();
    if (!p) return 'Une partie à part';
    return p.R.done ? 'Partie finie' : null; // en cours : le temps restant, posé par l'écran
}
export const jourLeftNow = () => {
    const p = jourPlay();
    if (!p || p.R.done) return 0;
    return Math.max(0, jourLeft(p.R) - (jourPaused(p.R) ? 0 : (now() - p.at) / 1000));
};
