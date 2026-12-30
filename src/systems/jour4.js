// La ferme d'un jour, depuis la 1.294 : l'élan et l'heure dorée, les buts à étapes, le pari et les rivaux à caractère.
// Les listes sont dans data/jour4.js ; la seconde de jeu, dans jour.js, appelle ce qui est ici.
import { ITEMS } from '../data/items.js';
import { JOUR_SOURCE, JOUR_TERRAINS, jourNeeds } from '../data/jour.js';
import { BETS, ELAN, ENDLESS, LAST, RIVAL_TEMPER, TEMPERS } from '../data/jour4.js';
import { add, base, jourAskMore, jourHas, jourK, jourOwn, jourPlotOpen, jourRoom, jourScore, jourSell, jourStock } from './jour.js';
import { jourFx } from './jourfx.js';

// ---------------- l'élan ----------------
export const jourHour = R => R.hourEnd > R.t;
export const jourElanOn = R => !!R.cfg.v4;
const spots = R => Math.max(6, R.plots.filter((p, i) => jourPlotOpen(R, i)).length + R.trees.length + R.beasts.length + R.machs.length);
export function jourElanUp(R, n = 1) {
    if (!jourElanOn(R) || jourHour(R)) return;
    R.elan += ((100 * n) / (ELAN.rounds * spots(R))) * (1 + jourFx(R, 'elan')) * (R.mixed ? 1.5 : 1);
    if (R.elan >= 100) jourHourStart(R);
}
export function jourHourStart(R) {
    const sec = Math.max(8, Math.round(Math.min(base(R), 86400) * ELAN.share * (1 + jourFx(R, 'hour'))));
    R.hourEnd = Math.max(R.hourEnd, R.t) + sec;
    R.elan = 0;
    R.cnt.hours = (R.cnt.hours || 0) + 1;
    R.note = 'L’heure dorée commence : tout ce que vous ramassez compte double.';
}
// la dernière ligne droite
export const jourLast = R => !!R.cfg.v4 && !R.done && R.t >= R.dur * LAST.from;

// ---------------- les buts à étapes ----------------
const open = T => (T.shape ? T.shape.split('x').length - 1 : T.checker ? T.plots / 2 : T.plots);
// soixante petits buts écrits d'avance, chacun plus grand que le précédent, jamais deux fois la même sorte de suite
export function jourStages(rnd, cfg) {
    const T = JOUR_TERRAINS.find(t => t.id === cfg.terrain),
        has = id => cfg.rules.includes(id),
        plots = Math.min(24, open(T)) * (T.times ? 2 : 1),
        n = cfg.need;
    const raw = cfg.list.filter(id => !jourNeeds(id).machines.length),
        cooked = cfg.list.filter(id => jourNeeds(id).machines.length && !has('noMach'));
    const some = l => l[Math.floor(rnd() * l.length)];
    const worth = (raw.length ? raw : cfg.crops).reduce((a, id) => a + ITEMS[id].sell, 0) / Math.max(1, raw.length || cfg.crops.length);
    const size = Math.max(6, plots + T.trees * 1.5 || plots, n.beasts.length ? 4 : 0);
    const small = has('small') || has('kinds');
    const make = {
        harv: plots && (k => ({ n: plots * 0.75 * k })),
        pick: T.trees && (k => ({ n: T.trees * 0.7 * k })),
        gather: n.beasts.length && (k => ({ n: 3 * k })),
        make: raw.length && (k => ({ id: some(raw), n: size * 0.7 * k })),
        cook: cooked.length && (k => ({ id: some(cooked), n: 1.2 * k })),
        lots: cooked.length && (k => ({ n: 1.5 * k })),
        sold: !has('noSell') && !has('fairDays') && !has('thirty') && (k => ({ n: size * worth * 0.9 * k })),
        kinds: plots >= 6 && !has('oneCrop') && !has('kinds') && (k => ({ n: Math.min(5, 2 + k * 0.6) })),
        stock: !small && (k => ({ n: Math.min(150, size * 1.6 * k) })),
        serve: !small && raw.length > 1 && (k => ({ n: Math.min(6, 1.6 * k) })),
    };
    const kinds = Object.keys(make).filter(k => make[k]);
    const out = [];
    for (let i = 0; i < 60; i++) {
        const k = some(kinds.length > 1 && i ? kinds.filter(x => x !== out[i - 1].k) : kinds),
            x = make[k](1 + i * 0.16);
        const v = Math.max(k === 'cook' || k === 'lots' ? 1 : 2, x.n);
        out.push({ k, ...x, n: v >= 1000 ? Math.round(v / 100) * 100 : v >= 100 ? Math.round(v / 10) * 10 : v >= 30 ? Math.round(v / 5) * 5 : Math.round(v) });
    }
    return out;
}
const total = {
    harv: R => R.cnt.harv,
    pick: R => R.cnt.pick,
    gather: R => R.cnt.gather,
    lots: R => R.cnt.lots,
    sold: R => Math.floor(R.sold),
    serve: R => R.served,
};
const amount = (R, s) => (s.id ? R.made[s.id] || 0 : total[s.k](R));
export const jourStage = R => {
    const L = R.cfg.stages,
        k = R.step + R.skips;
    if (!L) return null;
    // la liste reprend du début, chaque fois plus grande ; ce qui ne peut pas grandir reste tel quel
    const s = L[k % L.length],
        more = ['kinds', 'stock', 'serve'].includes(s.k) ? 1 : 1 + Math.floor(k / L.length) * 9;
    return more > 1 ? { ...s, n: s.n * more } : s;
};
// où en est le but du moment : ce qui est fait depuis qu'il est tombé, ou ce qui est en grange
export function jourStageNow(R) {
    const s = jourStage(R);
    if (s.k === 'stock') return Math.min(s.n, jourStock(R));
    if (s.k === 'kinds') return Math.min(s.n, Object.keys(R.made).filter(id => R.made[id] > (R.mark.made[id] || 0)).length);
    return Math.max(0, Math.min(s.n, amount(R, s) - R.mark.n));
}
export function jourStageMark(R) {
    const s = jourStage(R);
    if (!s) return;
    R.mark = { made: s.k === 'kinds' ? { ...R.made } : {}, n: ['stock', 'kinds'].includes(s.k) ? 0 : amount(R, s) };
}
// un but réussi en appelle un autre ; il laisse des pièces, de l'élan, et un avantage tous les cinq
export function jourStageCheck(R) {
    if (!R.cfg.stages || R.done) return false;
    if (!R.mark) jourStageMark(R);
    let any = false;
    for (let k = 0; k < 5 && jourStageNow(R) >= jourStage(R).n; k++) {
        const bonus = Math.round((30 + R.step * 10) / 5) * 5 * jourK(R);
        R.step++;
        R.money += bonus;
        R.stageNews = { n: R.step, bonus };
        if (R.cfg.endless) {
            const back = ENDLESS.back(R.step);
            R.dur += back;
            R.stageNews.back = back;
        }
        jourElanUp(R, spots(R) / 2);
        if (R.step % 5 === 0) jourAskMore(R);
        jourStageMark(R);
        any = true;
    }
    return any;
}
// un but qui ne convient pas se passe, une fois tous les quatre buts réussis
export const jourSkipLeft = R => 1 + Math.floor(R.step / 4) - R.skips;
export function jourStageSkip(R) {
    if (!R.cfg.stages || R.done || jourSkipLeft(R) < 1) return false;
    R.skips++;
    jourStageMark(R);
    return true;
}
const SAY = {
    harv: n => `Récolter ${n} parcelles`,
    pick: n => `Cueillir ${n} arbres`,
    gather: n => `Ramasser ${n} fois au pré`,
    lots: n => `Sortir ${n} lot${n > 1 ? 's' : ''} de l’atelier`,
    sold: n => `Gagner ${n} pièces au marché`,
    kinds: n => `Sortir ${n} produits différents`,
    stock: n => `Avoir ${n} produits en grange`,
    serve: n => `Servir ${n} clients`,
};
export const jourStageText = (s, plural) => {
    const n = String(s.n).replace(/(?=(\d{3})+$)(?<=\d)/g, ' ');
    return s.id ? `Sortir ${n} ${s.n > 1 ? plural(s.id) : ITEMS[s.id].name.toLowerCase()}` : SAY[s.k](n);
};
const ICON = {
    harv: ['ui', 'jMoisson'],
    pick: ['ui', 'basket'],
    gather: ['ui', 'trough'],
    lots: ['ui', 'jFourneaux'],
    sold: ['ui', 'coin'],
    kinds: ['ui', 'crate'],
    stock: ['ui', 'granary'],
    serve: ['ui', 'copperBell'],
};
export const jourStageIcon = s => (s.id ? ['item', s.id] : ICON[s.k]);
// ce que le robot veut faire pour ce but
export function jourStageWants(R) {
    const s = jourStage(R);
    if (s.id) return { [s.id]: 1 };
    if (s.k === 'lots') return { [R.cfg.list.find(id => jourNeeds(id).machines.length)]: 1 };
    if (s.k === 'serve') {
        const w = {};
        for (const o of R.orders) w[o.id] = (w[o.id] || 0) + o.n;
        return w;
    }
    if (s.k === 'gather') return Object.fromEntries(R.cfg.list.filter(id => jourNeeds(id).beasts.length).map(id => [id, 1]));
    const own = [...jourOwn(R)].sort((a, b) => JOUR_SOURCE[a].time - JOUR_SOURCE[b].time);
    if (s.k === 'kinds') return Object.fromEntries([...new Set([...own, ...R.cfg.crops])].filter(id => !(R.made[id] > (R.mark.made[id] || 0))).map(id => [id, 1]));
    return Object.fromEntries(own.slice(0, 2).map((id, k) => [id, 2 - k]));
}

// ---------------- la criée ----------------
// tout ce qui ne sert pas au but, d'un seul geste
export const jourSurplus = R => {
    const keep = new Set(['reserve', 'piles'].includes(R.cfg.goal) ? Object.keys(R.stock) : R.cfg.need.steps);
    return Object.keys(R.stock).filter(id => R.stock[id] > 0 && id !== 'fertilizer' && ITEMS[id].sell && !keep.has(id));
};
export function jourSellSurplus(R) {
    let n = 0;
    const g = R.gest;
    for (const id of jourSurplus(R)) if (jourSell(R, id, R.stock[id])) n++;
    // un seul geste, comme les boutons « Tout »
    if (n) R.gest = g + 1;
    return n;
}

// ---------------- le pari ----------------
export const jourBets = R => BETS.map((b, k) => ({ ...b, k }));
export function jourBetTake(R, k) {
    const a = R.asks[0];
    if (!a || a.k !== 'bet' || R.done) return false;
    R.asks.shift();
    R.bet = BETS[k] ? BETS[k].medal : 0;
    return true;
}
// null : pas de pari ; sinon tenu ou non, et ce qu'il vaut
export const jourBetEnd = (R, medal) => {
    const b = R.bet && BETS.find(x => x.medal === R.bet);
    return b ? { ok: medal >= b.medal, pts: b.pts, medal: b.medal } : null;
};

// ---------------- les rivaux ----------------
export const jourTemper = cfg => (cfg.v4 && cfg.rival ? TEMPERS[RIVAL_TEMPER[cfg.rival]] : null);
// la courbe du robot, jouée avec le caractère du rival ; la fin ne change pas
export function jourTemperTrace(cfg, trace) {
    const t = jourTemper(cfg),
        end = trace[40];
    if (!t) return trace;
    const at = u => trace[Math.max(0, Math.min(40, Math.round(u * 40)))];
    const f = {
        line: k => Math.round((at(k / 40) + (end * k) / 40) / 2),
        early: k => at(Math.pow(k / 40, 0.72)),
        late: k => at(Math.pow(k / 40, 1.5)),
        burst: k => at((Math.floor(k / 8) * 8) / 40),
    }[t.curve];
    return trace.map((_, k) => (k === 40 ? end : Math.min(f(k), Math.max(end, 0))));
}
// aux tiers de la partie, le farceur gêne celui qui est devant, le bon voisin aide celui qui est derrière
export function jourRivalAct(R, his) {
    const t = jourTemper(R.cfg);
    if (!t || !t.act || R.robot) return false;
    const mine = jourScore(R);
    if (t.act === 'trick' && mine > his) {
        const p = R.plots.filter(x => x.id && !x.ready && x.wet).slice(0, 4);
        if (R.plots.length && !jourFx(R, 'guard')) {
            p.forEach(x => (x.wet = false));
            if (p.length) R.said = 'J’ai fermé ton robinet. Quelques pousses ont soif.';
            else R.said = 'J’ai cherché une farce, et je n’ai rien trouvé.';
        } else R.said = 'J’avais une farce, mais tout est bien gardé chez toi.';
        return true;
    }
    if (t.act === 'help' && mine < his) {
        const own = jourOwn(R).slice(0, 2);
        if (R.plots.length) own.forEach(id => add(R.seeds, id, 4));
        else own.forEach(id => jourStock(R) + 2 <= jourRoom(R) && add(R.stock, id, 2));
        R.said = R.plots.length ? 'Tiens, huit graines de chez moi. Accroche-toi.' : 'Tiens, un panier de chez moi. Accroche-toi.';
        return true;
    }
    return false;
}
// ce que dit le rival : quatre fois au plus dans une partie, pour ne pas devenir pénible
export function jourRivalTalk(R, k) {
    const t = jourTemper(R.cfg);
    if (!t || R.saidN >= 4 || R.said) return;
    R.saidN++;
    R.said = t.lines[k];
}
export const jourSaid = R => {
    const m = R.said;
    R.said = null;
    return m || null;
};
// son mot de la fin : il a perdu, ou gagné
export const jourRivalLast = (R, his) => (jourTemper(R.cfg) ? jourTemper(R.cfg).lines[jourScore(R) > his ? 3 : 4] : null);
// la prochaine cloche, dans combien de secondes ; null après la huitième
export const jourBellIn = R => (R.t < (base(R) / 9) * 8 ? base(R) / 9 - (R.t % (base(R) / 9)) : null);
export const jourIsDish = id => !!JOUR_SOURCE[id] && JOUR_SOURCE[id].kind === 'recipe';
export const jourVeiled = R => jourHas(R, 'veil') && !R.done && R.t < base(R) / 2;
