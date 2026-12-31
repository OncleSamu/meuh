// Les projets de la vallée : choisir une idée, passer par les lieux qu'elle demande, l'inaugurer.
import { state } from '../core/state.js';
import { now } from '../core/clock.js';
import { emit, toast, sfx } from '../core/bus.js';
import { ALL_LIEUX, mesLieux } from '../data/lieux.js';
import { PROJETS, VALLEE } from '../data/projets.js';
import { BLESS } from '../data/blanche.js';
import { VILLAGERS } from '../data/village.js';
import { fmt } from '../core/format.js';
import { faits } from './faits.js';
import { earn, addXp } from './player.js';
import { goalReward } from './events.js';
import { addFriendship } from './village.js';
import { addPhoto } from './style.js';
import { projectDone } from './story.js';
import { BLD_IDS } from '../data/buildings.js';
import { bldNext } from './buildings.js';

const st = k => (state.stats && state.stats[k]) || 0;
const len = o => Object.keys(o || {}).length;
// ce que chaque lieu a déjà vu passer. Un nombre qui ne descend jamais ; sans ligne ici, c'est state.faits qui compte.
const USED = {
    foret: () => st('chopped'),
    greffes: () => st('branches'),
    mer: () => st('seaHauls'),
    ile: () => st('islandHarvest'),
    oasis: () => st('oasisHarvest'),
    nord: () => st('nordHarvest'),
    asie: () => st('asieHarvest'),
    pres: () => st('collected'),
    chien: () => st('dogFinds'),
    robes: () => st('births'),
    foire: () => st('fairSales'),
    ecuries: () => st('trained'),
    lignees: () => st('foals'),
    production: () => st('crafted'),
    levain: () => (state.levain ? state.levain.n + (state.levain.wake || 0) : 0),
    comptoir: () => st('clients'),
    table: () => (state.table && state.table.total) || 0,
    fromagerie: () => st('fromages'),
    brasserie: () => st('beers'),
    patisserie: () => (state.patisserie && state.patisserie.total) || 0,
    epicerie: () => st('epiceries'),
    confiserie: () => st('confiseries'),
    senteurs: () => st('perfumes') + st('candles'),
    labo: () => st('crosses'),
    marque: () => st('coffrets'),
    commandes: () => st('orders'),
    train: () => st('wagons'),
    voisins: () => st('neighborHelps'),
    montgolfiere: () => st('balloons'),
    mamie: () => (state.mamie && state.mamie.n) || 0,
    famille: () => st('dates') + st('familyMeals') + st('kidCares') + st('kidGifts') + st('familyOutings'),
    vignoble: () => Object.values((state.domWine && state.domWine.plots) || {}).reduce((a, p) => a + (p.harvests || 0), 0),
    camping: () => st('campSales'),
    musee: () => faits('musee') + st('geodesCracked'),
    chantier: () => st('bldUps'),
    jour: () => (state.jour && state.jour.n) || 0,
    etal: () => st('stallSales'),
};
for (const k of ['ruches', 'enclos', 'tournee', 'nuit', 'irrigation', 'sentiers']) USED['pz_' + k] = () => (st(k) && st(k).n) || 0;
export const lieuUsed = id => (USED[id] ? USED[id]() : faits(id));

// une ferme d'avant n'a pas ces compteurs : on regarde ce qu'elle garde comme trace, pour ne pas appeler « délaissé » un lieu connu
const TRACES = {
    champ: () => st('harvested'),
    canne: () => st('fish'),
    carriere: () => st('mined'),
    nasses: () => len(state.pond && state.pond.traps),
    mine: () => (state.mineDeep && state.mineDeep.maxFloor > 1 ? 1 : 0),
    blanche: () => (state.blanche && state.blanche.trips) || len(state.blanche && state.blanche.bless),
    champi: () => (state.champi && state.champi.built ? 1 : 0),
    compagnes: () => (state.compan && state.compan.found) || 0,
    gens: () => st('hearts'),
    verger: () => st('orchardQual') || st('odileDone'),
    grange: () => st('earned'),
    magasin: () => 1,
    decos: () => (state.grid || []).filter(p => p.deco).length,
    cave: () => st('caveLots'),
    concours: () => st('contestWins'),
    contrat: () => st('contractsDone'),
    place: () => st('neighborBuys'),
    encheres: () => st('auctionSold'),
    armand: () => (state.income && state.income.trucks) || 0,
    avion: () => st('cargos'),
    nuit: () => st('flies'),
    fetes: () => st('eventsDone'),
    geant: () => len(st('giants').best) + ((state.giants && state.giants.grow) ? 1 : 0),
    defi: () => st('defis'),
    serre: () => (state.greenhouse && state.greenhouse.built ? 1 : 0),
};

export function ensureProjets() {
    if (!state.projets) state.projets = { cur: null, side: {}, fini: {}, vu: {} };
    return state.projets;
}
export const projetsOn = () => state.level >= VALLEE.lvl && projetsOpen().length > 0;
const lieu = id => ALL_LIEUX.find(l => l.id === id);
export const stepOpen = s => {
    const l = lieu(s.lieu);
    return state.level >= l.lvl && (!l.need || projectDone(l.need));
};
export const projetOpen = p => state.level >= p.lvl && p.steps.every(stepOpen);
export const projetsOpen = () => Object.values(PROJETS).filter(projetOpen);
export const projetTimes = id => ensureProjets().fini[id] || 0;
// un projet mis de côté garde tout ce qu'on a déjà fait
export const aside = id => ensureProjets().side[id] || null;
// les idées qu'on propose : les projets commencés, puis ceux qu'on n'a pas encore réalisés, trois à la fois
export const projetsIdeas = () =>
    projetsOpen()
        .filter(p => projetTimes(p.id) < VALLEE.max)
        .sort((a, b) => !!aside(b.id) - !!aside(a.id) || projetTimes(a.id) - projetTimes(b.id) || freshCount(b) - freshCount(a) || a.lvl - b.lvl)
        .slice(0, 3);

// ---------------- les lieux délaissés ----------------
function lookAround(t = now()) {
    const V = ensureProjets();
    for (const l of mesLieux()) {
        const n = lieuUsed(l.id),
            v = V.vu[l.id];
        if (!v) V.vu[l.id] = [n, n || (TRACES[l.id] && TRACES[l.id]()) ? t : 0];
        else if (n !== v[0]) V.vu[l.id] = [n, t];
    }
}
export const lieuAway = (id, t = now()) => {
    const v = ensureProjets().vu[id];
    return !v || t - v[1] >= VALLEE.away;
};
export const freshCount = p => p.steps.filter(s => stepOpen(s) && lieuAway(s.lieu)).length;

// une ferme d'avant les tableaux : les lieux où elle a déjà fait quelque chose ne sont pas « à découvrir »
export function knownLieux() {
    const m = {};
    for (const l of mesLieux()) if (lieuUsed(l.id) || (TRACES[l.id] && TRACES[l.id]())) m[l.id] = 1;
    return m;
}

// ---------------- le projet en cours ----------------
export const projetCur = () => {
    const c = ensureProjets().cur;
    return c && PROJETS[c.id] ? { ...PROJETS[c.id], c } : null;
};
export const stepNeed = s => (s.big ? Math.round((s.n * (1 + state.level / 40)) / 5) * 5 || s.n : s.n);
export function startProjet(id) {
    const V = ensureProjets(),
        p = PROJETS[id];
    if (!p || V.cur || !projetOpen(p) || projetTimes(id) >= VALLEE.max) return false;
    lookAround();
    if (V.side[id]) {
        V.cur = V.side[id];
        delete V.side[id];
    } else {
        V.cur = { id, at: now(), base: {}, need: {}, dbl: {}, done: {} };
        for (const s of p.steps) {
            V.cur.base[s.lieu] = lieuUsed(s.lieu);
            V.cur.need[s.lieu] = stepNeed(s);
            if (lieuAway(s.lieu)) V.cur.dbl[s.lieu] = 1;
        }
    }
    sfx('level');
    emit('changed', 'vallee');
    return true;
}
// une étape qui attend son jour ne bloque pas la vallée : on passe à une autre idée, et on revient
export function pauseProjet() {
    const V = ensureProjets();
    if (!V.cur) return false;
    V.side[V.cur.id] = V.cur;
    V.cur = null;
    sfx('click');
    emit('changed', 'vallee');
    return true;
}
export const stepActText = (s, c) => s.act.replace('{n}', fmt(c ? c.need[s.lieu] : stepNeed(s)));
export const stepDone = (s, c) => !!c.done[s.lieu];
export const stepGot = (s, c) => (stepDone(s, c) ? c.need[s.lieu] : Math.max(0, Math.min(c.need[s.lieu], lieuUsed(s.lieu) - c.base[s.lieu])));
export const projetN = p => p.steps.filter(s => stepDone(s, p.c)).length;
export const projetReady = () => {
    const p = projetCur();
    return !!p && projetN(p) === p.steps.length;
};
// l'étape à montrer dans un lieu : celle du projet en cours qui n'est pas finie
export const stepAt = id => {
    const p = projetCur();
    const s = p && p.steps.find(x => x.lieu === id);
    return s && stepOpen(s) && !stepDone(s, p.c) ? s : null;
};
// ce qui reste à faire, les lieux délaissés d'abord, ce qui dépend d'une visite en dernier
export const stepsLeft = p =>
    p.steps
        .filter(s => stepOpen(s) && !stepDone(s, p.c))
        .sort((a, b) => (a.when ? 1 : 0) - (b.when ? 1 : 0) || (p.c.dbl[b.lieu] || 0) - (p.c.dbl[a.lieu] || 0));
export const stepPay = (s, c) => {
    const r = goalReward(),
        k = c.dbl[s.lieu] ? VALLEE.fresh : 1;
    return { coins: r.coins * k, xp: r.xp * k };
};
// un lieu où il ne reste vraiment rien à faire ne doit pas bloquer un projet
const NOTHING = {
    chantier: () => {
        const more = n => n && n.lvl <= state.level;
        return !BLD_IDS.some(id => more(bldNext('b', id))) && !(state.machines || []).some(m => more(bldNext('m', m.type)));
    },
};
export const projetPay = () => ({ coins: goalReward().coins * 8, xp: goalReward().xp * 4 });

export function projetTick() {
    if (state.level < VALLEE.lvl) return false;
    lookAround();
    const p = projetCur();
    if (!p) return false;
    let changed = false;
    for (const s of p.steps) {
        // une nouvelle ferme repart de zéro : l'étape en cours aussi
        if (lieuUsed(s.lieu) < p.c.base[s.lieu]) p.c.base[s.lieu] = lieuUsed(s.lieu);
        if (stepDone(s, p.c) || !stepOpen(s) || (stepGot(s, p.c) < p.c.need[s.lieu] && !(NOTHING[s.lieu] && NOTHING[s.lieu]()))) continue;
        p.c.done[s.lieu] = now();
        const r = stepPay(s, p.c);
        earn(r.coins);
        addXp(r.xp);
        const left = p.steps.length - projetN(p);
        toast(`${p.name} : ${s.thing.toLowerCase()}, c’est fait. ${left ? `Encore ${left} étape${left > 1 ? 's' : ''}` : 'Vous pouvez inaugurer !'}`, s.icon);
        sfx('level');
        changed = true;
    }
    if (changed) emit('changed', 'vallee');
    return changed;
}
export function openProjet(at) {
    const V = ensureProjets(),
        p = projetCur();
    if (!p || !projetReady()) return false;
    V.fini[p.id] = projetTimes(p.id) + 1;
    V.cur = null;
    const r = projetPay();
    earn(r.coins, at);
    addXp(r.xp, at);
    addFriendship(p.vid, 10, at);
    addPhoto('ui', p.center, p.name, `Inauguré avec ${VILLAGERS[p.vid].name}`);
    emit('celebrate', {
        icon: ['ui', p.center],
        title: `${p.name} est ouvert !`,
        sub: `« ${p.after} »`,
        lines: [
            [['ui', 'coin'], `${fmt(r.coins)} pièces`],
            [BLESS[p.bless].icon, `${BLESS[p.bless].name} : +${p.pct} %, pour de bon`],
        ],
    });
    sfx('level');
    emit('confetti');
    emit('changed', 'vallee');
    return true;
}
