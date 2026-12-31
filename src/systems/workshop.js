// L'atelier : chaque machine a plusieurs recettes. Une machine a une file de production
// (le premier lot est en cours, les suivants attendent, ingrédients déjà payés)
// et des produits finis qui s'accumulent jusqu'à la récupération.
import { state, lvOk, skill } from '../core/state.js';
import { viewShown } from '../core/view.js';
import { now } from '../core/clock.js';
import { emit, toast, sfx, buzz, burst, float, squish, anchor } from '../core/bus.js';
import { ITEMS } from '../data/items.js';
import { MACHINES, LEGACY_RECIPE, RECIPES } from '../data/machines.js';
import { VILLAGERS } from '../data/village.js';
import { EVENTS, HOLIDAYS } from '../data/world.js';
import { BALANCE, LANE2_LVL } from '../data/progress.js';
import { heartsOf } from './village.js';
import { eventActive, eventProgress } from './events.js';
import { holidayActive } from './holidays.js';
import { storyOk, storyLockText } from './story.js';
import { speedMult, rollYield, addXp, spend } from './player.js';
import { machineBoost, machineSlots } from './home.js';
import { masterySpeed, addMastery } from './mastery.js';
import { clampAllQuality, addQuality } from './farm.js';
import { inBarn, barnBlocked, rollRare } from './barn.js';
import { collect } from './book.js';
import { takeIngredientsFull, giveIngredients, varName, vdef } from './genetics.js';
import { isCepRecipe, cepVarOk, cepFruit, addCepage } from './cepage.js';
import { qtyName } from '../core/format.js';
import { mTimeMult, mExtraYield } from './buildings.js';
import { charTimeMult, charBeforeFinish, charAfterFinish } from './machchar.js';
import { cupHas } from './cup.js';
import { talentSpeed } from './friends.js';
import { kidFx } from './family.js';
import { tip } from './tips.js';
import { afRythme } from './artisanferme.js';
import { scentMult } from './lantern.js';

// les machines de cuisine (le compteur « plats cuisinés »)
export const COOKING = ['kitchen', 'stove', 'deli', 'fishmonger'];
// 1.59 : la liste des recettes d'une machine, rangée une fois (elle était refaite des milliers de fois par seconde)
const byMachine = new Map();
export const recipesOf = type => {
    let l = byMachine.get(type);
    if (!l) byMachine.set(type, (l = Object.values(RECIPES).filter(r => r.machine === type)));
    return l;
};

export const recipeUnlocked = id => {
    const r = RECIPES[id];
    return (
        lvOk(r, r.lvl) &&
        (!r.teacher || heartsOf(r.teacher) >= r.hearts) &&
        (!r.fete || eventActive(r.fete)) &&
        (!r.holiday || holidayActive(r.holiday)) &&
        storyOk(ITEMS[id])
    );
};
export const canCook = id => Object.entries(RECIPES[id].ing).every(([k, n]) => state.inventory[k] >= n);
export const missingFor = id =>
    Object.entries(RECIPES[id].ing)
        .filter(([k, n]) => state.inventory[k] < n)
        .map(([k, n]) => qtyName(n - state.inventory[k], ITEMS[k].name));
export const newMachine = type => ({ type, queue: [], progress: 0, out: {}, last: null, lots: 0 });
export const machineBusy = m => m.queue.length > 0;
export const outCount = m => Object.values(m.out).reduce((a, b) => a + b, 0);
export const machineOutput = m => Object.keys(m.out).find(k => m.out[k] > 0) || m.queue[0] || null;
// durée d'une recette hors caractère (la fournée de nuit) : vitesse générale, moulin du hameau, maîtrise
export const baseRecipeTime = id =>
    (RECIPES[id].time /
        (speedMult() * machineBoost(RECIPES[id].machine) * masterySpeed(id) * (1 + 0.05 * skill('quickHands')) * talentSpeed(RECIPES[id].machine) * kidFx('workshop') * afRythme())) *
    mTimeMult(RECIPES[id].machine);
// durée réelle sur la machine, avec son caractère
export const recipeTime = id => (baseRecipeTime(id) * charTimeMult(RECIPES[id].machine)) / scentMult('hesperide');
export const machinePct = m => (m.queue.length ? Math.min(1, m.progress / recipeTime(m.queue[0])) : 0);
export const machinePct2 = m => (m.lane2 && m.queue.length > 1 ? Math.min(1, (m.progress2 || 0) / recipeTime(m.queue[1])) : 0);
export const machineLeft = m => (m.queue.length ? Math.max(0, recipeTime(m.queue[0]) - m.progress) : 0);
export const recipeLockText = r =>
    !lvOk(r, r.lvl)
        ? `Niveau ${r.lvl}`
        : !storyOk(ITEMS[r.id])
          ? storyLockText(ITEMS[r.id])
          : r.holiday
            ? `Pendant ${HOLIDAYS[r.holiday].name}`
            : r.fete
              ? `Pendant la fête : ${EVENTS[r.fete].name}`
              : `${VILLAGERS[r.teacher].name} · ${r.hearts} cœur${r.hearts > 1 ? 's' : ''} d’amitié`;
export const hasMachine = type => state.machines.some(m => m.type === type);

// Anciennes sauvegardes : une recette unique et des compteurs deviennent une file et un stock par recette
export function ensureMachineData() {
    state.machines.forEach(m => {
        if (Array.isArray(m.queue) && m.out && typeof m.out === 'object') return;
        const rid = m.recipe || LEGACY_RECIPE[m.type] || null;
        const progress = m.progress || 0;
        const queue = m.isActive && rid ? Array(1 + (+m.queue || 0)).fill(rid) : [];
        const n = typeof m.out === 'number' ? m.out : m.isReady ? 1 : 0;
        Object.keys(m).forEach(k => k !== 'type' && delete m[k]);
        Object.assign(m, { queue, progress: queue.length ? progress : 0, out: n && rid ? { [rid]: n } : {}, last: rid });
    });
}

// 1.3.1 : des recettes ont changé de machine ; la « boucle » d'une machine ne relance plus une recette partie ailleurs.
// 1.8 : plus aucune machine offerte au chargement (un cadeau trop gros, et sans recette au bon niveau) :
// la nouvelle machine s'achète au magasin quand son niveau arrive.
export function ensureRecipeMoves() {
    state.machines.forEach(m => {
        if (m.last && RECIPES[m.last] && RECIPES[m.last].machine !== m.type) m.last = null;
    });
    delete state.pendingGift131;
    state.moved131 = true;
}

// une recette en file, avec la qualité promise par ses ingrédients
function pushJob(m, id, { q, vid, takes }, fw = false) {
    m.queue.push(id);
    m.used = now(); // 1.38 : la dernière fois qu'on s'en est servi (tri de l'atelier)
    m.qq = m.qq || [];
    while (m.qq.length < m.queue.length - 1) m.qq.push(0);
    m.qq.push(q || 0);
    // 1.62 : un vin de cépage garde sa variété jusqu'à la sortie
    if (vid || m.qv) {
        m.qv = m.qv || [];
        while (m.qv.length < m.queue.length - 1) m.qv.push(null);
        m.qv.push(vid);
    }
    if (fw || m.qfw) {
        m.qfw = m.qfw || [];
        while (m.qfw.length < m.queue.length - 1) m.qfw.push(0);
        m.qfw.push(fw ? 1 : 0);
    }
    // 1.299 : les rangs et les variétés pris, pour les rendre tels quels si le lot est annulé
    if (takes.length || m.qt) {
        m.qt = m.qt || [];
        while (m.qt.length < m.queue.length - 1) m.qt.push(null);
        m.qt.push(takes.length ? takes : null);
    }
}
// 1.62 : le cépage choisi à la machine, s'il convient à cette recette et qu'il y a assez de ses fruits
const cepPick = (m, id) => (m.cep && isCepRecipe(id) && cepVarOk(id, m.cep) ? m.cep : null);
const takeFor = (m, id) => {
    const vid = cepPick(m, id);
    const { q, takes } = takeIngredientsFull(id, vid ? { [cepFruit(id)]: vid } : null);
    return { q, vid, takes };
};

// 1.219 : la fournée de nuit prend ses lots et les rend comme une machine
export function takeLot(m, id) {
    const t = takeFor(m, id);
    clampAllQuality();
    pushJob(m, id, t);
}
export function finishLots(m, extra = 0) {
    const id = m.queue[0];
    while (m.queue.length) finishJob(m, 0);
    m.out[id] += extra;
}

// Production en boucle : la machine relance sa dernière recette tant qu'il y a les ingrédients
export function loopRefill(m) {
    if (!m.loop || !m.last || m.queue.length >= machineSlots(m.type)) return false;
    const r = RECIPES[m.last];
    if (!r || !recipeUnlocked(r.id) || !canCook(r.id)) return false;
    const t = takeFor(m, r.id);
    if (!m.queue.length) m.progress = 0;
    if (m.queue.length < 2) m.progress2 = 0;
    pushJob(m, r.id, t);
    return true;
}

// 1.133 : lancer une recette sans bruit (pour le plan de production) ; faux si la file est pleine ou s'il manque un ingrédient
export function queueQuiet(i, id) {
    const m = state.machines[i],
        r = RECIPES[id];
    if (!m || !r || r.machine !== m.type || !recipeUnlocked(id) || m.queue.length >= machineSlots(m.type) || !canCook(id)) return false;
    const t = takeFor(m, id);
    clampAllQuality();
    if (!m.queue.length) m.progress = 0;
    if (m.queue.length < 2) m.progress2 = 0;
    pushJob(m, id, t);
    m.last = id;
    return true;
}

// 1.136 : un appui long sur une recette remplit toute la file (tant qu'il y a de la place et des ingrédients)
export function fillQueue(i, id, at) {
    return queueBatch(i, id, 99, at);
}

// 1.190 : lancement par lot (×1, ×3, Max) et épinglage de machines favorites
export function queueBatch(i, id, count = 1, at) {
    const k = Math.max(1, +count || 1);
    if (!queueRecipe(i, id, at)) return 0;
    let n = 1;
    while (n < k && queueQuiet(i, id)) n++;
    if (n > 1) toast(`${ITEMS[id].name} ×${n} dans la file`, ['item', id]);
    return n;
}

export function toggleMachineFav(i) {
    const m = state.machines[i];
    if (!m) return false;
    m.fav = !m.fav;
    sfx('pop');
    toast(m.fav ? `Favori ajouté : ${MACHINES[m.type].name}` : `Favori retiré : ${MACHINES[m.type].name}`, ['machine', m.type]);
    return m.fav;
}

export const restartableCount = () =>
    state.machines.filter(m => m && m.type !== 'counter' && !machineBusy(m) && m.last && RECIPES[m.last] && recipeUnlocked(m.last) && canCook(m.last)).length;

// 1.136 : les programmes de l'atelier. On enregistre les files du moment, on les relance d'un geste.
export const PRESET_MAX = 3;
export const presets = () => (state.presets ||= []);
const presetJobs = () => state.machines.map(m => ({ type: m.type, ids: m.queue.slice() })).filter(j => j.ids.length);
export const presetCanSave = () => presetJobs().length > 0;
export function savePreset(k) {
    const jobs = presetJobs();
    if (k < 0 || k >= PRESET_MAX || !jobs.length) {
        toast('Lancez d’abord des recettes : le programme retient les files en cours', ['machine', 'mill']);
        sfx('error');
        return false;
    }
    presets()[k] = { jobs, i: state.machines.map((m, i) => (m.queue.length ? i : -1)).filter(i => i >= 0) };
    sfx('buy');
    toast(`Programme ${k + 1} enregistré`, ['ui', 'loop']);
    return true;
}
export function dropPreset(k) {
    if (!presets()[k]) return false;
    presets()[k] = null;
    return true;
}
// combien de lots le programme lancerait maintenant, et combien il en contient
export const presetSize = k => (presets()[k] ? presets()[k].jobs.reduce((a, j) => a + j.ids.length, 0) : 0);
export function runPreset(k, at) {
    const p = presets()[k];
    if (!p) return 0;
    let n = 0;
    p.jobs.forEach((j, x) => {
        // la même machine si elle est toujours là, sinon une autre du même type
        let i = p.i[x];
        if (!state.machines[i] || state.machines[i].type !== j.type) i = state.machines.findIndex(m => m.type === j.type);
        if (i < 0) return;
        j.ids.forEach(id => {
            if (queueQuiet(i, id)) n++;
        });
    });
    const all = presetSize(k);
    if (!n) {
        toast('Rien à lancer : files pleines ou ingrédients manquants', ['ui', 'loop']);
        squish(at);
        sfx('error');
        return 0;
    }
    sfx('machine');
    toast(n < all ? `Programme ${k + 1} : ${n} lots lancés sur ${all} (le reste manque d’ingrédients ou de place)` : `Programme ${k + 1} : ${n} lot${n > 1 ? 's' : ''} lancé${n > 1 ? 's' : ''}`, ['ui', 'loop']);
    return n;
}

export function toggleLoop(i) {
    const m = state.machines[i];
    if (!m) return;
    m.loop = !m.loop;
    if (m.loop && !m.last) {
        toast('Lancez d’abord une recette : la machine la répétera ensuite', ['machine', m.type]);
        m.loop = false;
    } else
        toast(m.loop ? `${MACHINES[m.type].name} : production en boucle (${ITEMS[m.last].name.toLowerCase()})` : 'Production en boucle arrêtée', [
            'machine',
            m.type,
        ]);
    sfx('click');
    loopRefill(m);
}

// 1.37.1 : un deuxième poste de travail (acheté une fois par machine) fait tourner deux lots à la fois :
// le lot de tête (progress) et le suivant de la file (progress2).
export { LANE2_LVL };
export const lane2Cost = type => Math.round((((MACHINES[type].cost || 6000) * 6 + 30000) * (cupHas(4) ? 0.5 : 1)) / 1000) * 1000;
export const lane2Open = () => state.level >= LANE2_LVL;
export function buyLane2(i, at) {
    const m = state.machines[i];
    if (!m || m.lane2) return false;
    const c = lane2Cost(m.type);
    if (!lane2Open() || state.money < c) {
        sfx('error');
        toast(!lane2Open() ? `Le deuxième poste s’ouvre au niveau ${LANE2_LVL}` : 'Pas assez de pièces', ['ui', 'coin']);
        emit('shake', at);
        return false;
    }
    spend(c);
    m.lane2 = true;
    m.progress2 = 0;
    sfx('level');
    buzz(20);
    burst(at, 'sparkle', 12);
    toast(`${MACHINES[m.type].name} : deux lots à la fois`, ['machine', m.type]);
    return true;
}
const laneB = m => !!m.lane2 && m.queue.length > 1;

// ce qu'un lot avait pris (undefined : un lot lancé avant la 1.299)
function pullTakes(m, k) {
    if (!m.qt) return undefined;
    const t = m.qt.splice(k, 1)[0];
    if (!m.qt.some(Boolean)) delete m.qt;
    return t || undefined;
}

// une recette terminée : elle attend dans la sortie de la machine
function finishJob(m, k) {
    const id = m.queue.splice(k, 1)[0];
    const q = (m.qq || []).splice(k, 1)[0] || 0;
    const vid = m.qv ? m.qv.splice(k, 1)[0] : null;
    if (m.qv && !m.qv.some(Boolean)) delete m.qv;
    if (m.qfw) {
        m.qfw.splice(k, 1);
        if (!m.qfw.some(Boolean)) delete m.qfw;
    }
    pullTakes(m, k);
    const n = 1 + (Math.random() < 0.04 * skill('doubleBatch') ? 1 : 0);
    m.out[id] = (m.out[id] || 0) + n;
    // 1.62 : les lots de cépage (leur variété et leur rang), mis à part à la récupération
    if (vid) {
        m.outv = m.outv || {};
        (m.outv[id] = m.outv[id] || []).push({ vid, q, n });
    }
    // la qualité du lot (de meilleurs ingrédients) suit le produit jusqu'à la récupération
    if (q && !vid) {
        m.outq = m.outq || {};
        const o = (m.outq[id] = m.outq[id] || { s: 0, g: 0 });
        const key = ['s', 's', 'g', 'p', 'd'][q];
        o[key] = (o[key] || 0) + n;
    }
}

// un lot sort de la machine : son caractère peut rendre les ingrédients ou relever la qualité
function endJob(m, k) {
    const lot = { id: m.queue[k], q: (m.qq && m.qq[k]) || 0, vid: m.qv ? m.qv[k] : null, fw: !!(m.qfw && m.qfw[k]), takes: (m.qt && m.qt[k]) || undefined };
    const back = charBeforeFinish(m, k);
    finishJob(m, k);
    if (back) giveBack(lot);
    charAfterFinish(m);
}

// rend les ingrédients d'un lot (annulé, ou épargné par une machine économe)
function giveBack({ id, q, vid, fw, takes }) {
    if (takes) return giveIngredients(id, takes);
    // les fruits d'une variété lui sont rendus (en produits normaux)
    if (vid && vdef(vid)) state.genetics.stock[vid] = (state.genetics.stock[vid] || 0) + (RECIPES[id].ing[cepFruit(id)] || 0);
    Object.entries(RECIPES[id].ing).forEach(([key, n]) => {
        state.inventory[key] += n;
        if (!fw && q > 0) addQuality(key, q, n);
    });
}

// Avance une machine de dt secondes ; renvoie le nombre de lots terminés
export function advanceMachine(m, dt) {
    let done = 0;
    loopRefill(m);
    if (!m.lane2) m.progress2 = 0;
    for (let guard = 0; m.queue.length && dt > 1e-9 && guard < 5000; guard++) {
        const needA = Math.max(0, recipeTime(m.queue[0]) - m.progress);
        const needB = laneB(m) ? Math.max(0, recipeTime(m.queue[1]) - (m.progress2 || 0)) : Infinity;
        const step = Math.min(dt, needA, needB);
        m.progress += step;
        if (laneB(m)) m.progress2 = (m.progress2 || 0) + step;
        dt -= step;
        if (m.progress >= recipeTime(m.queue[0]) - 1e-9) {
            // le lot de tête est fini : celui du second poste passe en tête avec son avance
            const hadB = laneB(m);
            endJob(m, 0);
            m.progress = hadB ? m.progress2 || 0 : 0;
            m.progress2 = 0;
            done++;
            loopRefill(m);
        } else if (laneB(m) && m.progress2 >= recipeTime(m.queue[1]) - 1e-9) {
            endJob(m, 1);
            m.progress2 = 0;
            done++;
            loopRefill(m);
        }
    }
    if (!m.queue.length) m.progress = m.progress2 = 0;
    return done;
}

export function workshopTick() {
    let changed = false;
    state.machines.forEach(m => {
        if (loopRefill(m)) changed = true;
        if (advanceMachine(m, 1)) {
            changed = true;
            if (viewShown('machines')) sfx('pop');
        }
    });
    return changed;
}

export function queueRecipe(i, id, at) {
    const m = state.machines[i],
        r = RECIPES[id];
    if (!m || !r) return false;
    if (!recipeUnlocked(id)) {
        toast(
            r.teacher
                ? `Recette de ${VILLAGERS[r.teacher].name} : gagnez ${r.hearts} cœur${r.hearts > 1 ? 's' : ''} d’amitié`
                : !storyOk(ITEMS[id])
                  ? storyLockText(ITEMS[id])
                  : `Recette débloquée au niveau ${r.lvl}`,
            ['ui', 'lock'],
        );
        sfx('error');
        return false;
    }
    if (m.queue.length >= machineSlots(m.type)) {
        toast('La file de cette machine est pleine', ['machine', m.type]);
        sfx('error');
        return false;
    }
    if (!canCook(id)) {
        toast(`Il manque ${missingFor(id).join(', ')}`, ['item', Object.keys(r.ing).find(k => state.inventory[k] < r.ing[k])]);
        sfx('error');
        emit('shake', at);
        return false;
    }
    const t = takeFor(m, id);
    let q = t.q;
    let fw = false;
    // 1.14 : le bois fruitier parfume le fumoir : un lot sur quatre sort en argent
    if (m.type === 'smokehouse' && !q && state.inventory.fruitWood > 0 && Math.random() < 0.25) {
        state.inventory.fruitWood--;
        q = 1;
        fw = true;
        toast('Le bois fruitier parfume le lot : il sortira en argent', ['item', 'fruitWood']);
    }
    clampAllQuality();
    if (!m.queue.length) m.progress = 0;
    if (m.queue.length < 2) m.progress2 = 0;
    pushJob(m, id, { ...t, q }, fw);
    if (t.vid) toast(`${ITEMS[id].name} ${vdef(t.vid).kind === 'race' ? 'de race' : 'de cépage'} : ${varName(vdef(t.vid))}`, ['item', id]);
    m.last = id;
    sfx('machine');
    buzz(8);
    burst(at, 'smoke', 4);
    float(at, [m.queue.length === 1 ? 'Lancé !' : 'En file'], '', -20);
    return true;
}

export function cancelQueued(i, k) {
    const m = state.machines[i];
    if (!m || k < 1 || !m.queue[k]) return false;
    const id = m.queue.splice(k, 1)[0];
    const q = m.qq ? m.qq.splice(k, 1)[0] || 0 : 0;
    const vid = m.qv ? m.qv.splice(k, 1)[0] : null;
    if (m.qv && !m.qv.some(Boolean)) delete m.qv;
    const fw = m.qfw ? !!m.qfw.splice(k, 1)[0] : false;
    if (m.qfw && !m.qfw.some(Boolean)) delete m.qfw;
    if (k === 1) m.progress2 = 0;
    if (fw) state.inventory.fruitWood = (state.inventory.fruitWood || 0) + 1;
    giveBack({ id, q, vid, fw, takes: pullTakes(m, k) });
    sfx('click');
    toast(`${ITEMS[id].name} retiré de la file, ingrédients rendus`, ['item', id]);
    return true;
}

export const collectMachine = (i, at, quiet) => collectFrom(state.machines[i], at, quiet);
export function collectFrom(m, at, quiet) {
    if (!m || !outCount(m)) return 0;
    // la nourriture du moulin ne va pas dans la grange
    if (Object.keys(m.out).some(id => m.out[id] && inBarn(id)) && barnBlocked()) return 0;
    let xp = 0,
        total = 0,
        k = 0;
    for (const [id, n] of Object.entries(m.out)) {
        if (!n) continue;
        const r = RECIPES[id];
        if (!r) {
            delete m.out[id];
            continue;
        }
        let qty = 0;
        const per = [];
        for (let j = 0; j < n; j++) {
            const x = rollYield() * (r.outQty || 1) + mExtraYield(m.type);
            per.push(x);
            qty += x;
        }
        state.inventory[id] += qty;
        // les lots faits de meilleurs ingrédients sortent en argent ou en or
        const oq = m.outq && m.outq[id];
        if (oq) {
            let j = 0;
            for (const [r, f] of [
                [4, 'd'],
                [3, 'p'],
                [2, 'g'],
                [1, 's'],
            ])
                for (let g = 0; g < (oq[f] || 0) && j < per.length; g++) {
                    if (r >= 2) state.stats.goldDishes = (state.stats.goldDishes || 0) + per[j];
                    addQuality(id, r, per[j++]);
                }
            delete m.outq[id];
        }
        // 1.62 : les lots de cépage quittent la grange pour le stock des cuvées de cépage
        const ov = m.outv && m.outv[id];
        if (ov) {
            let j = per.length;
            for (const b of ov)
                for (let g = 0; g < b.n && j > 0; g++) {
                    const x = per[--j];
                    state.inventory[id] -= x;
                    addCepage(id, b.vid, x, b.q);
                }
            delete m.outv[id];
        }
        state.stats.crafted += qty;
        if (COOKING.includes(m.type)) state.stats.cooked += qty;
        collect('k_' + id);
        addMastery(id, qty);
        if (id === 'ration') tip('meatRation');
        eventProgress('craft', id, qty);
        xp += r.xp * n;
        total += qty;
        emit('float', { at, parts: [`+${qty}`, ['item', id]], cls: '', dy: -20 - k * 4, delay: k * 180 });
        emit('fly', { at, item: id, qty: Math.min(qty, 2), to: id === 'feed' ? 'animals' : 'market' });
        k++;
    }
    m.out = {};
    rollRare(BALANCE.rareDrop * 1.5, at);
    burst(at, 'sparkle', 8);
    addXp(xp, at);
    if (!quiet) {
        sfx('harvest');
        buzz(12);
    }
    return total;
}

export function collectAllMachines(at) {
    let n = 0;
    state.machines.forEach((m, i) => {
        if (outCount(m)) n += collectMachine(i, anchor('machine', i), true) ? 1 : 0;
    });
    if (!n) {
        if (!barnBlocked(true)) toast('Aucun produit à récupérer');
        squish(at);
        return 0;
    }
    sfx('harvest');
    buzz(15);
    return n;
}

// Relance la dernière recette de chaque machine à l'arrêt
export function restartAllMachines(at) {
    let n = 0;
    state.machines.forEach((m, i) => {
        const id = m.last;
        if (m.type === 'counter' || machineBusy(m) || !id || !RECIPES[id] || !recipeUnlocked(id) || !canCook(id)) return;
        const t = takeFor(m, id);
        pushJob(m, id, t);
        m.progress = 0;
        burst(anchor('machine', i), 'smoke', 5, -20);
        n++;
    });
    if (!n) {
        toast('Aucune machine à l’arrêt ne peut relancer sa dernière recette');
        squish(at);
        return 0;
    }
    clampAllQuality();
    sfx('machine');
    toast(`${n} machine${n > 1 ? 's' : ''} relancée${n > 1 ? 's' : ''}`, ['machine', 'mill']);
    return n;
}
