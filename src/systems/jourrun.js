// La ferme d'un jour : ce qui relie les fermes entre elles. Les points, les rangs, les exploits, le Tour de la vallée
// et les sept fermes d'affilée.
import { state } from '../core/state.js';
import { ITEMS } from '../data/items.js';
import { RARE } from '../data/commerce.js';
import { JOUR_PERKS, JOUR_RANKS, JOUR_FEATS, JOUR_RUN } from '../data/jour3.js';
import { JOUR_TOUR, JOUR_TOUR_GIFT } from '../data/jourtour.js';
import { JOUR_TOUR_CODES } from '../data/jourtourcodes.js';
import { weekKey } from './events.js';
import { jourGoalOf, jourRng, jourScore, jourTimed } from './jour.js';
import { jourFromCode, jourRandom } from './jourgen.js';
import { ensureJour, jourStart } from './jourplay.js';
import { jourBetEnd, jourRivalTalk } from './jour4.js';
import { jourWallGold } from './jourcarnet.js';
import { jourDrawPerks, jourPerk, jourRivalScore, jourStarDone } from './jourplus.js';
import { dailyExtra } from './player.js';

// ---------------- les cadeaux ----------------
// n matériaux rares, chacun son tour ; list : ce qui s'affichera
export function jourGiveRare(n, list, from = 0) {
    for (let k = 0; k < n; k++) {
        const id = RARE[(k + from) % RARE.length];
        state.inventory[id] = (state.inventory[id] || 0) + 1;
        const g = list.find(x => x.icon[1] === id);
        if (g) g.n++;
        else list.push({ icon: ['item', id], name: ITEMS[id].name, n: 1 });
    }
    return list;
}
export function jourGiveDeco(list) {
    const d = dailyExtra({ gift: 'deco' });
    d.give();
    list.push({ icon: d.icon, name: d.name, n: 1 });
    return list;
}

// ---------------- les points et les rangs ----------------
export const JOUR_WORTH = [0, 1, 2, 4, 6]; // ce que vaut chaque médaille
export const jourRankAt = pts => JOUR_RANKS.reduce((a, r, k) => (pts >= r.pts ? k : a), 0);
export const jourRank = () => {
    const pts = ensureJour().pts,
        k = jourRankAt(pts);
    return { k, pts, now: JOUR_RANKS[k], next: JOUR_RANKS[k + 1] || null };
};
// ce qu'une partie finie ajoute au carnet. Rejouer le même code ne compte que si on fait mieux
export function jourScoreUp(p, medal) {
    const J = ensureJour(),
        R = p.R,
        S = J.stats;
    const out = { pts: 0, feats: [], rank: null, gift: [], stars: R.stars.length };
    const plus = (k, n) => (S[k] = (S[k] || 0) + (n || 0));
    if (medal >= 3) plus('gold', 1);
    if (medal >= 4) plus('plat', 1);
    if (R.cfg.v3) {
        plus('harv', R.cnt.harv + R.cnt.pick);
        for (const k of ['gather', 'lots', 'bench', 'meets']) plus(k, R.cnt[k]);
        plus('coins', Math.floor(R.sold));
        plus('perks', R.perks.length - (R.kept || 0));
        plus('fams', R.fams.length);
    }
    if (R.cfg.v4) {
        plus('hours', R.cnt.hours);
        plus('legends', R.perks.filter(id => jourPerk(id).legend).length);
        plus('steps', R.step);
    }
    // le pari de la mi-temps : des points en plus s'il est tenu, ceux des étoiles en moins s'il est perdu
    const bet = (out.bet = jourBetEnd(R, medal));
    if (bet && bet.ok) plus('bets', 1);
    const stars = bet && !bet.ok ? 0 : R.stars.length + (bet ? bet.pts : 0);
    const goal = jourGoalOf(R.cfg);
    if (medal) J.goals[goal] = Math.max(J.goals[goal] || 0, medal);
    const worth = JOUR_WORTH[medal] + (medal ? stars : 0),
        was = J.seen[p.code] || [0, 0];
    plus('stars', Math.max(0, R.stars.length - was[1]));
    out.pts = Math.max(0, worth - was[0]);
    delete J.seen[p.code];
    J.seen[p.code] = [Math.max(worth, was[0]), Math.max(R.stars.length, was[1])];
    for (const k of Object.keys(J.seen).slice(0, Math.max(0, Object.keys(J.seen).length - 80))) delete J.seen[k];
    J.pts += out.pts;
    return out;
}
export const jourFeatNow = stat => {
    const J = ensureJour();
    if (stat === 'n') return J.n;
    if (stat === 'goals') return Object.keys(J.goals).length;
    if (stat === 'tour') return Object.keys(J.tour).length;
    if (stat === 'run') return J.runBest;
    if (stat === 'wall') return jourWallGold();
    return J.stats[stat] || 0;
};
// les exploits atteints, puis les rangs : chacun donne ses cadeaux une seule fois
export function jourClimb(out) {
    const J = ensureJour();
    for (const f of JOUR_FEATS)
        if (!J.feats.includes(f.id) && jourFeatNow(f.stat) >= f.n) {
            J.feats.push(f.id);
            J.pts += f.pts;
            out.pts += f.pts;
            out.feats.push(f.id);
        }
    const k = jourRankAt(J.pts);
    for (; J.rank < k; ) {
        const r = JOUR_RANKS[++J.rank];
        out.rank = r.name;
        jourGiveRare(r.gift, out.gift, J.rank);
        if (r.deco) jourGiveDeco(out.gift);
    }
    return out;
}

// ---------------- pendant la partie ----------------
// les défis réussis depuis la dernière fois ; vrai s'il y en a un de plus
export function jourCheck(p) {
    const R = p.R;
    if (!R.cfg.v3) return false;
    const his = jourRivalScore(R);
    if (his > 0 && !jourTimed(R.cfg)) {
        const lead = jourScore(R) > his;
        if (R.lead !== undefined && lead !== R.lead && !R.done) jourRivalTalk(R, lead ? 1 : 2);
        R.lead = lead;
    }
    let any = false;
    for (const s of R.cfg.stars || [])
        if (!R.stars.includes(s.id) && jourStarDone(R, s, p.robot)) {
            R.stars.push(s.id);
            R.news = s;
            any = true;
        }
    return any;
}
// le défi qui vient d'être réussi, à montrer une fois
export const jourStarNews = R => {
    const s = R.news;
    R.news = null;
    return s || null;
};

// ---------------- le Tour de la vallée ----------------
const key = (id, k) => `${id}:${k}`;
const CODES = {};
for (const c of JOUR_TOUR) (JOUR_TOUR_CODES[c.id] || []).forEach((code, k) => (CODES[code] = [c.id, k]));
export const jourTourOf = code => CODES[code] || null;
export const jourTourMedal = (id, k) => ensureJour().tour[key(id, k)] || 0;
export const jourTourDone = id => [0, 1, 2, 3, 4, 5].filter(k => jourTourMedal(id, k)).length;
export const jourTourCount = () => JOUR_TOUR.reduce((a, c) => a + jourTourDone(c.id), 0);
// quatre médailles dans un lieu ouvrent le suivant ; dans un lieu, une ferme ouvre la suivante
export const jourTourOpen = i => i === 0 || jourTourDone(JOUR_TOUR[i - 1].id) >= 4;
export const jourTourStepOpen = (i, k) => jourTourOpen(i) && (k === 0 || jourTourMedal(JOUR_TOUR[i].id, k - 1) > 0);
export const jourTourFarm = (id, k) => jourFromCode(JOUR_TOUR_CODES[id][k]);
// le lieu où en est le joueur
export const jourTourAt = () => {
    for (let i = JOUR_TOUR.length - 1; i > 0; i--) if (jourTourOpen(i)) return i;
    return 0;
};
export function jourTourWin(code, medal) {
    const at = jourTourOf(code);
    if (!at || !medal) return null;
    const J = ensureJour(),
        [id, k] = at,
        before = jourTourDone(id);
    J.tour[key(id, k)] = Math.max(jourTourMedal(id, k), medal);
    if (before === 6 || jourTourDone(id) < 6) return { id, k };
    const gift = jourGiveRare(JOUR_TOUR_GIFT.rare, [], k);
    jourGiveDeco(gift);
    return { id, k, done: true, gift };
}

// ---------------- sept fermes d'affilée ----------------
// J.run : { seed, n, lives, dur, perks, step, codes, ids }. step : 'path' (deux fermes), 'play', 'perk' (un avantage à garder), 'won', 'lost'
export const jourRun = () => ensureJour().run;
const luck = (r, salt) => jourRng(r.seed * 131 + r.n * 17 + r.lives * 5 + salt);
export const jourRunAim = r => JOUR_RUN.aims[Math.min(r.n, JOUR_RUN.farms - 1)];
export const jourRunLevel = r => JOUR_RUN.levels[Math.min(r.n, JOUR_RUN.farms - 1)];
function paths(r) {
    const rnd = luck(r, 1 + (r.salt || 0));
    r.codes = [0, 1].map(() => {
        for (;;) {
            const x = jourRandom(r.dur, jourRunLevel(r), rnd, true);
            if (x && !(jourTimed(x.cfg) && jourRunAim(r) > 1 && x.robot < 20)) return x.code;
        }
    });
    r.step = 'path';
}
export function jourRunStart(dur = JOUR_RUN.dur, seed = Math.floor(Math.random() * 1e6)) {
    const J = ensureJour();
    J.run = { roll: 1, seed, n: 0, lives: JOUR_RUN.lives, dur, perks: [], step: 'path', codes: [], ids: [] };
    paths(J.run);
    return J.run;
}
// deux autres chemins, une fois par série
export const jourRunCanRoll = () => !!jourRun() && jourRun().step === 'path' && jourRun().roll > 0;
export function jourRunRoll() {
    if (!jourRunCanRoll()) return false;
    const r = jourRun();
    r.roll--;
    r.salt = (r.salt || 0) + 101;
    paths(r);
    return true;
}
export function jourRunPlay(k) {
    const r = jourRun();
    if (!r || r.step !== 'path') return false;
    const x = jourFromCode(r.codes[k]);
    r.step = 'play';
    return jourStart({ ...x, run: true, perks: r.perks });
}
// une ferme de la série est finie : assez bien, on garde un avantage ; sinon, un cœur de moins
export function jourRunEnd(medal) {
    const J = ensureJour(),
        r = J.run;
    if (!r || r.step !== 'play') return null;
    if (medal < jourRunAim(r)) {
        r.lives--;
        if (r.lives > 0) paths(r);
        else r.step = 'lost';
        return { ok: false, lives: r.lives, over: r.step === 'lost', n: r.n };
    }
    r.n++;
    J.runBest = Math.max(J.runBest, r.n);
    if (r.n < JOUR_RUN.farms) {
        const pool = JOUR_PERKS.filter(p => p.keep && !['shine', 'orders'].includes(p.need) && !r.perks.includes(p.id));
        r.ids = jourDrawPerks(luck(r, 3), pool);
        r.step = 'perk';
        return { ok: true, n: r.n };
    }
    r.step = 'won';
    J.stats.runs = (J.stats.runs || 0) + 1;
    const gift = [];
    if (J.runWeek !== weekKey()) {
        J.runWeek = weekKey();
        jourGiveRare(JOUR_RUN.gift, gift, J.stats.runs);
        jourGiveDeco(gift);
    }
    return { ok: true, n: r.n, won: true, gift };
}
// l'avantage gardé, ou un cœur rendu
export function jourRunKeep(id) {
    const r = jourRun();
    if (!r || r.step !== 'perk') return false;
    if (id === 'heart') {
        if (r.lives >= JOUR_RUN.lives) return false;
        r.lives++;
    } else {
        if (!r.ids.includes(id) || !jourPerk(id)) return false;
        r.perks.push(id);
    }
    paths(r);
    return true;
}
export const jourRunStop = () => (ensureJour().run = null);
// une ferme de la série introuvable (sauvegarde reprise ailleurs) : deux nouveaux chemins, sans perdre de cœur
export const jourRunLost = () => jourRun() && jourRun().step === 'play' && (paths(jourRun()), true);
// arrêter une ferme en route compte comme une ferme manquée
export const jourRunDrop = () => jourRunEnd(0);
