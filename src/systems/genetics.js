// La génétique : génomes, croisements de plantes et d'animaux, variétés et races fixées, Salon et commandes de chef.
//
// Un génome : { t: { trait: [[v, d], [v, d]] }, l: { size|color|pattern: [[i, d], [i, d]] }, form, halo }
//   chaque gène a deux versions (allèles) : une valeur (0 à 5, ou un numéro d'apparence) et une dominance (1 ou 0).
//   Le caractère visible : la version dominante, ou la moyenne des deux si elles sont toutes deux dominantes ou récessives.
// Une variété (plantes) : { id, kind: 'plant', base, name, g, gen, fixed, analyzed, born }
//   ses graines (genetics.seeds[id]) se sèment ; ses produits (genetics.stock[id]) font partie du stock de l'espèce.
// Une bête porte son génome (a.g), sa génération (a.gen) et sa race fixée (a.race).
import { labPenBonus } from './buildings.js';
import { founderCoat, crossCoat, legacyCoat } from './coat.js';
import { studBorn } from './stud.js';
import { state, scaleLvl, lvOk } from '../core/state.js';
import { now } from '../core/clock.js';
import { fmt, pickRand, qtyName } from '../core/format.js';
import { emit, toast, sfx, buzz, burst, float, changed } from '../core/bus.js';
import { ITEMS } from '../data/items.js';
import { CHAMPI_BY_ID } from '../data/champi.js';
import { ANIMALS } from '../data/animals.js';
import { RECIPES } from '../data/machines.js';
import {
    FLAVORS,
    PLANT_BASE,
    ANIMAL_BASE,
    PLANT_TRAITS,
    ANIMAL_TRAITS,
    LOOKS,
    GENETICS as GX,
    SALON_CRITERIA,
    SALON_PERIOD,
    FEATURES,
    featuresOf,
    EXTRA_SPECIES,
    extraBase,
    EXTRA_FX as FX,
    LOOK_WEIGHT,
    FINISH_CHANCE,
    FINISH_CHANCE_ANIMAL,
    HALO_CHANCE,
    FINISH_SEASON,
} from '../data/genetics.js';
import { RARE } from '../data/commerce.js';
import { RIVALS } from '../data/village.js';
import { spend, earn, addXp } from './player.js';
import { projectDone, storyOk } from './story.js';
import { isAdult, newAnimal } from './animals.js';
import { placeAnimal, herdFull, fullText } from './pastures.js';
import { unitPrice } from './market.js';
import { backQuality, qual, clampQuality } from './farm.js';
import { QX, QUALITY } from '../data/farm.js';
import { HONEYS } from '../data/honey.js';
import { tip } from './tips.js';
import { domStepSum } from './estate.js';
import { season } from './world.js';
import { fait } from './faits.js';
import { elvNe } from './eleveur.js';

export const FLAVOR_IDS = PLANT_TRAITS.filter(t => t.flavor).map(t => t.id);
export const PLANT_IDS = PLANT_TRAITS.map(t => t.id);
export const ANIMAL_IDS = ANIMAL_TRAITS.map(t => t.id);
// les caractères « de base » (hors discrets 1.22) servent aux scores, aux buts et à la valeur
export const CORE_PLANT = PLANT_TRAITS.filter(t => !t.extra).map(t => t.id);
export const CORE_ANIMAL = ANIMAL_TRAITS.filter(t => !t.extra).map(t => t.id);
const EXTRA_PLANT = PLANT_TRAITS.filter(t => t.extra).map(t => t.id);
const EXTRA_ANIMAL = ANIMAL_TRAITS.filter(t => t.extra).map(t => t.id);
// 1.23 : un caractère peut ne concerner qu'une espèce (la détente, propre au cheval)
const extraFor = type => ANIMAL_TRAITS.filter(t => t.extra && (!t.species || t.species.includes(type))).map(t => t.id);

// ---------------- ouverture ----------------
export const plantLabOpen = () => projectDone(GX.plantProject);
export const breedOpen = () => projectDone(GX.animalProject);
export const labOpen = () => projectDone(GX.labProject);
export const seedbankOpen = () => projectDone(GX.seedbankProject);
export const salonOpen = () => projectDone(GX.salonProject);
export const geneticsOpen = () => plantLabOpen() || breedOpen();
// 1.7 : deux pollinisations à la fois avec la ruche, une portée plus grande avec le laboratoire, plusieurs enclos
export const crossSlots = () => (projectDone(GX.hiveProject) ? GX.crossSlotsHive : 1);
export const litterSize = () => (labOpen() ? GX.litterLab : GX.litter);
export const breedSlots = () => GX.breedPens + (labOpen() ? 1 : 0) + (seedbankOpen() ? 1 : 0) + (labOpen() ? labPenBonus() : 0) + domStepSum('annex', 'breed');
export const isPlant = id => !!(ITEMS[id] && (ITEMS[id].type === 'crop' || ITEMS[id].type === 'tree' || CHAMPI_BY_ID[id]) && FLAVORS[id]);
export const varKind = id => (CHAMPI_BY_ID[id] ? 'champi' : ITEMS[id] && ITEMS[id].type === 'tree' ? 'tree' : 'crop');

export function ensureGenetics() {
    const G = (state.genetics = state.genetics || {});
    G.next = G.next || 1;
    G.vars = G.vars || {};
    G.seeds = G.seeds || {};
    G.stock = G.stock || {};
    // 1.62 : le rang des produits de chaque variété (une ancienne partie part de produits normaux)
    G.q = G.q || {};
    G.rv = G.rv || {};
    G.races = G.races || {};
    if (G.bestFirst === undefined) G.bestFirst = true;
    // 1.7 : plusieurs croisements et élevages à la fois, des portées, un but, des variétés semées par défaut
    if (!G.crosses) G.crosses = G.cross ? [G.cross] : [];
    if (!G.breeds) G.breeds = G.breed ? [G.breed] : [];
    delete G.cross;
    delete G.breed;
    G.litters = G.litters || [];
    G.prefer = G.prefer || {};
    G.salonWon = G.salonWon || {};
    if (G.goal === undefined) G.goal = null;
    state.animals.forEach(a => {
        if (!a.uid) a.uid = 'a' + G.next++;
        if (!a.g) a.g = wildAnimal(a.type, true);
        addFeatures(a.g, a.type, true);
        a.gen = a.gen || 0;
    });
    Object.values(G.races).forEach(r => addFeatures(r.g, r.type, false));
    // 1.24.2 : un cheval d'avant reçoit des gènes de robe et de marques, une seule fois
    // 1.24.5 : ils restent bais, comme leur dessin d'avant (les gènes cachés varient)
    state.animals.forEach(a => a.type === 'horse' && a.g && !a.g.coat && (a.g.coat = legacyCoat()));
    Object.values(G.races).forEach(r => r.type === 'horse' && r.g && !r.g.coat && (r.g.coat = legacyCoat()));
    // 1.22 : caractères discrets et finitions pour les créations d'avant
    state.animals.forEach(a => addExtras(a.g, extraFor(a.type), a.type));
    Object.values(G.races).forEach(r => addExtras(r.g, extraFor(r.type), r.type));
    // 1.200 : répare ou écarte toute variété incomplète (fermes de test ou anciennes sauvegardes sans base ni génome)
    for (const [id, v] of Object.entries(G.vars)) {
        if (!v || typeof v !== 'object') {
            delete G.vars[id];
            continue;
        }
        const base = v.base || v.crop || (v.g && v.g.form);
        if (!base || !ITEMS[base]) {
            delete G.vars[id];
            delete G.seeds[id];
            delete G.stock[id];
            continue;
        }
        v.id = v.id || id;
        v.kind = v.kind || 'plant';
        v.base = base;
        if ('crop' in v) delete v.crop;
        if (!v.g || !v.g.t || !v.g.l) {
            const g = wildPlant(base);
            if (Array.isArray(v.traits)) {
                for (const k of v.traits) {
                    if (g.t[k]) g.t[k] = pair(4);
                }
            }
            v.g = g;
        }
        if ('traits' in v) delete v.traits;
        if ('parents' in v) delete v.parents;
        v.g.form = v.g.form && ITEMS[v.g.form] ? v.g.form : base;
        const fl = FLAVORS[v.g.form] || [0, 0, 0, 0, 0];
        FLAVOR_IDS.forEach((k, j) => {
            if (!v.g.t[k]) v.g.t[k] = pair(fl[j]);
        });
        for (const [k, def] of Object.entries(PLANT_BASE)) {
            if (!v.g.t[k]) v.g.t[k] = pair(def);
        }
        for (const [k, def] of Object.entries(baseLooks(true))) {
            if (!v.g.l[k]) v.g.l[k] = def;
        }
        if (v.g.halo === undefined) v.g.halo = false;
        addExtras(v.g, EXTRA_PLANT, v.g.form);
        v.gen = v.gen || 1;
        v.fixed = v.fixed === undefined ? !!v.name : !!v.fixed;
        v.analyzed = !!v.analyzed;
        v.born = v.born || now();
        if (!v.name && !v.auto) v.auto = ITEMS[base].name;
    }
    // 1.23 : un cheval d'avant a la docilité et la détente d'un cheval sauvage (gène 2) au lieu de 0, une seule fois
    if (!G.v123) {
        G.v123 = true;
        const fixHorse = g => {
            if (!g || !g.t) return;
            for (const k of ['docile', 'jump']) if (g.t[k] && !g.t[k][0][0] && !g.t[k][1][0]) g.t[k] = pair(2);
        };
        state.animals.forEach(a => a.type === 'horse' && fixHorse(a.g));
        Object.values(G.races).forEach(r => r.type === 'horse' && fixHorse(r.g));
    }
}
function addExtras(g, keys, id) {
    if (!g || !g.t) return;
    for (const k of keys) if (!g.t[k]) g.t[k] = pair(extraBase(k, id));
    if (g.l && !g.l.finish) g.l.finish = pair(0);
    if (g.form && g.l && !g.l.morph) g.l.morph = pair(0);
}

// ---------------- génomes ----------------
const pair = (v, d = 1) => [
    [v, d],
    [v, d],
];
const clamp5 = v => Math.max(0, Math.min(5, v));
const baseLooks = plant =>
    plant
        ? { size: pair(1), color: pair(0), pattern: pair(0), finish: pair(0), morph: pair(0) }
        : { size: pair(1), color: pair(0), pattern: pair(0), finish: pair(0) };

// le génome sauvage d'une plante : ses saveurs de base, sans surprise
export function wildPlant(id) {
    const f = FLAVORS[id] || [0, 0, 0, 0, 0];
    const t = {};
    FLAVOR_IDS.forEach((k, j) => (t[k] = pair(f[j])));
    Object.entries(PLANT_BASE).forEach(([k, v]) => (t[k] = pair(v)));
    EXTRA_PLANT.forEach(k => (t[k] = pair(extraBase(k, id))));
    return { t, l: baseLooks(true), form: id, halo: false };
}

// le génome d'une bête : ses caractères de base, avec un peu de variété chez les bêtes déjà là
export function wildAnimal(type, vary) {
    const b = ANIMAL_BASE[type] || [2, 2, 2, 2, 2, 2, 2];
    const t = {};
    extraFor(type).forEach(k => (t[k] = pair(extraBase(k, type))));
    CORE_ANIMAL.forEach((k, j) => {
        const v = b[j];
        if (!vary) return (t[k] = pair(v));
        const alt = Math.random() < 0.35 ? clamp5(v + (Math.random() < 0.5 ? -1 : 1)) : v;
        t[k] = [
            [v, 1],
            [alt, Math.random() < 0.5 ? 1 : 0],
        ];
    });
    const l = baseLooks(false);
    if (vary && Math.random() < 0.25) l.color = [l.color[0], [1 + Math.floor(Math.random() * 6), 0]];
    if (vary && Math.random() < 0.2) l.pattern = [l.pattern[0], [1 + Math.floor(Math.random() * 4), 0]];
    const g = addFeatures({ t, l, halo: false }, type, vary);
    if (type === 'horse') g.coat = founderCoat();
    return g;
}

// cornes, oreilles, toison (1.2) : ajoutés aux génomes des espèces concernées, parfois avec une version cachée
export function addFeatures(g, type, vary) {
    if (!g || !g.l) return g;
    for (const k of featuresOf(type)) {
        if (g.l[k]) continue;
        g.l[k] = pair(0);
        if (vary && Math.random() < 0.3) g.l[k][1] = [1 + Math.floor(Math.random() * (FEATURES[k].list.length - 1)), 0];
        // le mouton est déjà sans cornes : ses versions cachées sont des cornes
        if (type === 'sheep' && k === 'horns' && g.l[k][1][0] === 1) g.l[k][1][0] = 2;
    }
    return g;
}
export const featureOf = (g, k) => (g && g.l && g.l[k] ? expressLook(g.l[k]) : 0);
export const featureLooks = (g, type) => featuresOf(type).map(k => featureOf(g, k));

// le caractère visible d'un gène
export const express = p => (p[0][1] !== p[1][1] ? (p[0][1] ? p[0][0] : p[1][0]) : Math.round((p[0][0] + p[1][0]) / 2));
export const expressLook = p => (p[0][1] !== p[1][1] ? (p[0][1] ? p[0][0] : p[1][0]) : Math.max(p[0][0], p[1][0]));
export const traitOf = (g, k) => (g.t[k] ? express(g.t[k]) : 0);
export const looksOf = g => ({
    size: expressLook(g.l.size),
    color: expressLook(g.l.color),
    pattern: expressLook(g.l.pattern),
    finish: g.l.finish ? expressLook(g.l.finish) : 0,
    morph: g.l.morph ? expressLook(g.l.morph) : 0,
    halo: !!g.halo,
});
// tirage pondéré d'une apparence (les plus rares tombent moins) ; le gros fruit ne concerne que les plantes
const lookPick = (k, n, plant) => {
    const w = Array.from({ length: n }, (_, i) => (LOOK_WEIGHT[k] && LOOK_WEIGHT[k][i] !== undefined ? LOOK_WEIGHT[k][i] : 3));
    if (k === 'size' && !plant) w[6] = 0;
    let r = Math.random() * w.reduce((a, b) => a + b, 0);
    for (let i = 0; i < n; i++) if ((r -= w[i]) < 0) return i;
    return 0;
};
// une finition, avec un coup de pouce à celles de la saison
function finishPick() {
    const fav = FINISH_SEASON[season().id];
    const favs = Array.isArray(fav) ? fav : [fav];
    const w = LOOKS.finish.map((_, i) => (i === 0 ? 0 : favs.includes(i) ? 3 : 1));
    let r = Math.random() * w.reduce((a, b) => a + b, 0);
    for (let i = 0; i < w.length; i++) if ((r -= w[i]) < 0) return i;
    return 1;
}
export const homozygous = p => p[0][0] === p[1][0];
// part des gènes « fixés » (deux versions identiques)
export function stability(g) {
    const genes = Object.values(g.t);
    return genes.filter(homozygous).length / genes.length;
}

// gain de saveur d'une plante sur son espèce de forme (toutes saveurs, ou celles demandées)
export function flavorGain(g, keys = FLAVOR_IDS) {
    const base = FLAVORS[g.form] || [0, 0, 0, 0, 0];
    return keys.reduce((a, k) => a + Math.max(0, traitOf(g, k) - base[FLAVOR_IDS.indexOf(k)]), 0);
}

// ---------------- croisement ----------------
const pick = p => p[Math.random() < 0.5 ? 0 : 1].slice();

// 1.230 : entre deux espèces, une version l'emporte parfois sur l'autre : les jeunes plants d'une portée ne se ressemblent plus tous
const mixDominance = p => {
    if (p[0][0] !== p[1][0] && Math.random() < 0.6) p[Math.random() < 0.5 ? 0 : 1][1] = 0;
    return p;
};
// aim : le caractère visé à l'étable de sélection (un gène de ANIMAL_IDS, ou « robe »)
const better = p => (p[0][0] === p[1][0] ? pick(p) : p[p[0][0] > p[1][0] ? 0 : 1].slice());
function newLook(child, k, animal) {
    const n = (LOOKS[k] || FEATURES[k].list).length;
    const i = LOOKS[k] ? lookPick(k, n, !animal) : Math.floor(Math.random() * n);
    // chez les bêtes, une nouvelle robe se voit deux fois sur trois ; sinon elle reste cachée
    child.l[k][Math.random() < 0.5 ? 0 : 1] = [i, Math.random() < (animal ? 0.67 : 0.5) ? 1 : 0];
}
export function crossGenomes(A, B, rate = GX.mutation, aim = null) {
    const t = {},
        l = {};
    const animal = !A.form;
    for (const k of Object.keys(A.t)) t[k] = [pick(A.t[k]), pick(B.t[k] || A.t[k])];
    for (const k of new Set([...Object.keys(A.l), ...Object.keys(B.l)])) {
        const pa = A.l[k] || (k === 'finish' ? pair(0) : B.l[k]);
        l[k] = [pick(pa), pick(B.l[k] || pa)];
    }
    const child = {
        t,
        l,
        form: A.form === B.form ? A.form : Math.random() < 0.5 ? A.form : B.form,
        halo: (A.halo && Math.random() < 0.5) || (B.halo && Math.random() < 0.5),
    };
    if (A.coat || B.coat) child.coat = crossCoat(A.coat, B.coat);
    if (!animal && A.form !== B.form) for (const k in t) mixDominance(t[k]);
    if (aim && t[aim]) {
        t[aim] = [A, B].map(g => (Math.random() < GX.goalBest ? better(g.t[aim] || A.t[aim]) : pick(g.t[aim] || A.t[aim])));
        if (Math.random() < (animal ? GX.goalUp : GX.goalUpPlant)) {
            const j = t[aim][0][0] <= t[aim][1][0] ? 0 : 1;
            t[aim][j] = [clamp5(Math.max(t[aim][0][0], t[aim][1][0]) + 1), 1];
        }
    } else if (aim === 'robe' && Math.random() < GX.goalRobe) newLook(child, Math.random() < 0.5 ? 'color' : 'pattern', animal);
    let mutated = false;
    if (Math.random() < rate) {
        mutated = true;
        if (Math.random() < HALO_CHANCE[animal ? 'animal' : 'plant']) child.halo = true;
        else if (Math.random() < 0.35) {
            // les finitions sont rares ; sinon une apparence, tirée selon sa rareté
            if (Math.random() < (animal ? FINISH_CHANCE_ANIMAL : FINISH_CHANCE))
                child.l.finish[Math.random() < 0.5 ? 0 : 1] = [finishPick(), Math.random() < 0.5 ? 1 : 0];
            // la moitié des autres surprises d'une bête sont une couleur ou un motif
            else
                newLook(
                    child,
                    animal && Math.random() < 0.5 ? pickRand(['color', 'pattern']) : pickRand(Object.keys(child.l).filter(x => x !== 'finish')),
                    animal,
                );
        } else {
            const k = pickRand(Object.keys(t));
            const j = Math.random() < 0.5 ? 0 : 1;
            t[k][j] = [clamp5(t[k][j][0] + (Math.random() < 0.75 ? 1 + Math.floor(Math.random() * 2) : -1)), Math.random() < 0.5 ? 1 : 0];
        }
    }
    return { g: child, mutated };
}

const mutationRate = () => (projectDone(GX.hiveProject) ? GX.mutationHive : GX.mutation);
export const breedMutationRate = () => (projectDone(GX.hiveProject) ? GX.breedMutationHive : GX.breedMutation);
// une bête dont la robe sort de l'ordinaire : couleur, motif, finition ou auréole
export const oddRobe = g => {
    const l = looksOf(g);
    return !!(l.color || l.pattern || l.finish || l.halo);
};
const sameSpecies = (A, B) => A.form === B.form;
export const sterileChance = (A, B) => (sameSpecies(A, B) ? GX.sterileSame : GX.sterileCross);

// les issues possibles d'un croisement, estimées par tirage : chances et fourchettes de chaque caractère
export function crossPreview(A, B, kind = 'plant', n = 300, aim = null) {
    const keys = kind === 'plant' ? PLANT_IDS : ANIMAL_IDS;
    const range = Object.fromEntries(keys.map(k => [k, [9, -1]]));
    let mut = 0,
        back = 0,
        better = 0,
        stable = 0,
        robe = 0,
        aimed = 0;
    const forms = {};
    const top = aim && aim !== 'robe' ? Math.max(traitOf(A, aim), traitOf(B, aim)) : 0;
    const sig = g => keys.map(k => traitOf(g, k)).join('');
    const sa = sig(A),
        sb = sig(B);
    const goal = g => keys.filter(k => (kind === 'plant' ? FLAVOR_IDS.includes(k) : CORE_ANIMAL.includes(k))).reduce((x, k) => x + traitOf(g, k), 0);
    const best = Math.max(goal(A), goal(B));
    for (let j = 0; j < n; j++) {
        const { g, mutated } = crossGenomes(A, B, kind === 'plant' ? mutationRate() : breedMutationRate(), aim);
        if (mutated) mut++;
        if (stability(g) === 1) stable++;
        if (oddRobe(g)) robe++;
        if (aim && aim !== 'robe' && traitOf(g, aim) > top) aimed++;
        const s = sig(g);
        if (s === sa || s === sb) back++;
        if (goal(g) > best) better++;
        forms[g.form] = (forms[g.form] || 0) + 1;
        keys.forEach(k => {
            const v = traitOf(g, k);
            range[k][0] = Math.min(range[k][0], v);
            range[k][1] = Math.max(range[k][1], v);
        });
    }
    const sterile = kind === 'plant' ? sterileChance(A, B) : 0;
    return {
        sterile,
        mutation: mut / n,
        back: (back / n) * (1 - sterile),
        better: (better / n) * (1 - sterile),
        hybrid: (1 - back / n) * (1 - sterile),
        stable: (stable / n) * (1 - sterile),
        robe: robe / n,
        aimed: aimed / n,
        range,
        forms: Object.fromEntries(Object.entries(forms).map(([k, v]) => [k, v / n])),
    };
}

// ---------------- variétés de plantes ----------------
export const varieties = () => Object.values(state.genetics.vars);
export const variety = id => state.genetics.vars[id];
export const openVarieties = () => varieties().filter(v => !v.fixed);
export const fixedVarieties = () => varieties().filter(v => v.fixed);
export const varName = v =>
    v && v.kind === 'race' ? raceProdName(v) : v && v.kind === 'honey' ? (HONEYS[v.honey] || { name: 'Miel' }).name : v.name || v.auto;
// 1.63 : les produits d'une race fixée (son lait…) se suivent comme ceux d'une variété : genetics.rv[id] = { id, kind: 'race', race, base }
// Ils partagent le stock et les rangs des variétés (genetics.stock, genetics.q) ; vdef lit l'un ou l'autre registre.
export const vdef = id => (state.genetics && (state.genetics.vars[id] || (state.genetics.rv && state.genetics.rv[id]))) || null;
const raceProdName = v => {
    const r = state.genetics.races[v.race];
    return r ? r.name : v.last || 'Race';
};
export function raceProd(rid, base) {
    const G = state.genetics;
    G.rv = G.rv || {};
    const id = 'R' + rid;
    if (!G.rv[id]) G.rv[id] = { id, kind: 'race', race: rid, base };
    const r = G.races[rid];
    if (r) G.rv[id].last = r.name;
    return id;
}
// la valeur d'un produit de race : les bons gènes de la race (comme le goût d'une variété)
export const raceMult = v => {
    const r = state.genetics.races[v.race];
    return r && r.g ? Math.min(2.5, 1 + animalGain({ type: r.type, g: r.g }) / 8) : 1;
};
const gainOf = (id, keys) => {
    const v = vdef(id);
    return v && v.g ? flavorGain(v.g, keys) : 0;
};

// un nom tout trouvé pour un hybride : le début d'une espèce et la fin de l'autre (Fraipiment)
function hybridName(a, b) {
    const na = ITEMS[a].name.split(' ')[0],
        nb = ITEMS[b].name.split(' ')[0].toLowerCase();
    if (a === b) return `${na} n°${state.genetics.next}`;
    const cut = s => s.slice(0, Math.max(3, Math.ceil(s.length / 2)));
    return cut(na) + nb.slice(Math.floor(nb.length / 2));
}

// un parent : une espèce sauvage (id d'objet) ou une variété (id de variété)
export function parentGenome(p) {
    if (state.genetics.vars[p]) return state.genetics.vars[p].g;
    return isPlant(p) ? wildPlant(p) : null;
}
export const parentBase = p => (state.genetics.vars[p] ? state.genetics.vars[p].g.form : p);
export const parentName = p => (state.genetics.vars[p] ? varName(state.genetics.vars[p]) : ITEMS[p] ? `${ITEMS[p].name} (sauvage)` : '?');
export const parentGen = p => (state.genetics.vars[p] ? state.genetics.vars[p].gen : 0);
export const plantParents = () => {
    const chBuilt = !!(state.champi && state.champi.built);
    const wild = Object.keys(FLAVORS).filter(id => {
        const d = ITEMS[id];
        if (!d) return false;
        if (d.type === 'crop' || d.type === 'tree') return lvOk(d) && storyOk(d);
        const sp = CHAMPI_BY_ID[id];
        if (sp) return chBuilt && state.level >= sp.lvl;
        return false;
    });
    return [...varieties().map(v => v.id), ...wild];
};
export const crossCost = () => Math.round(GX.crossCost(scaleLvl()) / 10) * 10;
export const breedCost = () => Math.round(GX.breedCost(scaleLvl()) / 10) * 10;
export const analyzeCost = () => Math.round(GX.analyzeCost(scaleLvl()) / 10) * 10;

// lancer une pollinisation (au labo) : elle prend un peu de temps
export const crossFree = () => plantLabOpen() && state.genetics.crosses.length < crossSlots();
export function startCross(a, b, at, aim = null) {
    const G = state.genetics;
    if (!plantLabOpen() || !crossFree()) return false;
    const A = parentGenome(a),
        B = parentGenome(b);
    if (!A || !B) return false;
    if (openVarieties().length >= GX.maxVarieties) {
        toast(`Déjà ${GX.maxVarieties} variétés en cours : fixez-en ou jetez-en avant d’en créer d’autres`, ['ui', 'flowers']);
        sfx('error');
        return false;
    }
    const cost = crossCost();
    if (state.money < cost) {
        toast(`Il faut ${fmt(cost)} pièces pour ce croisement`, ['ui', 'coin']);
        sfx('error');
        return false;
    }
    spend(cost);
    G.crosses.push({ a, b, until: now() + GX.crossTime * 1000, ...(plantAims().includes(aim) ? { aim } : {}) });
    sfx('plant');
    burst(at, 'sparkle', 10);
    float(at, [`-${fmt(cost)}`, ['ui', 'coin']], 'bad', -14);
    tip('genetics');
    changed('lab');
    return true;
}
export const crossReady = () => !!(state.genetics && state.genetics.crosses.some(c => now() >= c.until));

// 1.7 : récolter un croisement terminé donne une portée de jeunes plants ; on en garde un.
// Renvoie la portée, ou null si toutes les graines sont stériles.
export function finishCross(at) {
    const G = state.genetics;
    const k = G.crosses.findIndex(c => now() >= c.until);
    if (k < 0) return null;
    const c = G.crosses.splice(k, 1)[0];
    const A = parentGenome(c.a),
        B = parentGenome(c.b);
    if (!A || !B) return null;
    const kids = [];
    for (let j = 0; j < litterSize(); j++) {
        if (Math.random() < sterileChance(A, B)) continue;
        const { g, mutated } = crossGenomes(A, B, mutationRate(), c.aim);
        kids.push({ g, mut: mutated });
    }
    state.stats.crosses = (state.stats.crosses || 0) + 1;
    if (!kids.length) {
        toast('Les graines sont stériles : rien n’a germé. Un autre essai ?', ['ui', 'rot']);
        sfx('error');
        changed('lab');
        return null;
    }
    const litter = {
        id: 'L' + G.next++,
        a: c.a,
        b: c.b,
        gen: Math.max(parentGen(c.a), parentGen(c.b)) + 1,
        auto: hybridName(parentBase(c.a), parentBase(c.b)),
        lin: [G.vars[c.a] ? lineSnap(G.vars[c.a], true) : wildSnap(c.a), G.vars[c.b] ? lineSnap(G.vars[c.b], true) : wildSnap(c.b)],
        kids,
        // 1.264 : le but du croisement, et le meilleur des deux parents pour chaque caractère (pour montrer les progrès)
        ...(c.aim ? { aim: c.aim } : {}),
        top: Object.fromEntries(PLANT_IDS.map(k => [k, Math.max(traitOf(A, k), traitOf(B, k))])),
    };
    G.litters.push(litter);
    sfx('level');
    buzz(20);
    burst(at, 'sparkle', 12);
    addXp(40 + scaleLvl() * 4, at);
    if (kids.some(x => x.mut)) toast('Mutation dans la portée : un jeune plant a quelque chose d’unique', ['ui', 'star']);
    changed('lab');
    return litter;
}

// 1.264 : ce qu'on peut viser au jardin : n'importe quel caractère, ou une couleur et un motif nouveaux
export const plantAims = () => [...PLANT_IDS, 'robe'];
export const plantAimName = k => (k === 'robe' ? 'Couleur ou motif' : (PLANT_TRAITS.find(t => t.id === k) || { name: k }).name);
// les caractères où un génome dépasse ses deux parents (top : le meilleur des deux, caractère par caractère)
export const gainsOver = (g, top, keys) => (top ? keys.filter(k => traitOf(g, k) > (top[k] || 0)) : []);
// à quel point un jeune plant répond au but de son croisement : le caractère visible, puis la version cachée
export const aimScore = (g, aim) => (aim === 'robe' ? (oddRobe(g) ? 1 : 0) : aim && g.t[aim] ? traitOf(g, aim) + carried(g, aim) / 10 : 0);
// le meilleur partenaire d'une plante pour un caractère : une plante plus forte qu'elle (même espèce de préférence,
// ses graines sont rarement stériles), sinon elle-même
export function bestPlantMate(p, aim) {
    const A = parentGenome(p);
    if (!A || !aim) return null;
    const own = aimScore(A, aim);
    const form = parentBase(p);
    const score = q => {
        const g = parentGenome(q);
        return aimScore(g, aim) * 10 + (g.form === form ? 15 : varKind(g.form) === varKind(form) ? 1 : 0) + flavorGain(g) / 10;
    };
    const list = plantParents().filter(q => q !== p && Math.floor(aimScore(parentGenome(q), aim)) > Math.floor(own));
    return list.map(q => [q, score(q)]).sort((x, y) => y[1] - x[1])[0]?.[0] || p;
}

// garder un jeune plant de la portée : il devient une variété, avec ses graines ; les autres partent au compost
export function keepSeedling(lid, k, at) {
    const G = state.genetics;
    const li = G.litters.findIndex(l => l.id === lid);
    const L = G.litters[li];
    const kid = L && L.kids[k];
    if (!kid) return null;
    if (openVarieties().length >= GX.maxVarieties) {
        toast(`Déjà ${GX.maxVarieties} variétés en cours : fixez-en ou jetez-en d’abord`, ['ui', 'flowers']);
        sfx('error');
        return null;
    }
    G.litters.splice(li, 1);
    const id = 'v' + G.next++;
    const v = {
        id,
        kind: 'plant',
        base: kid.g.form,
        auto: L.auto,
        name: null,
        g: kid.g,
        gen: L.gen,
        fixed: false,
        analyzed: false,
        mut: kid.mut,
        born: now(),
        lin: L.lin,
    };
    G.vars[id] = v;
    G.seeds[id] = (G.seeds[id] || 0) + GX.seedsPerCross;
    state.inventory.fertilizer = (state.inventory.fertilizer || 0) + L.kids.length - 1;
    sfx('pop');
    burst(at, 'sparkle', 10);
    emit('newVariety', id);
    changed('lab');
    return v;
}
export function dropLitter(lid) {
    const G = state.genetics;
    const li = G.litters.findIndex(l => l.id === lid);
    if (li < 0) return false;
    state.inventory.fertilizer = (state.inventory.fertilizer || 0) + G.litters[li].kids.length;
    G.litters.splice(li, 1);
    changed('lab');
    return true;
}

// ---------------- 1.7 : viser un goût (commande du chef, Salon) ----------------
const FI = k => FLAVOR_IDS.indexOf(k);
export function setGoal(from) {
    const G = state.genetics;
    if (!from) G.goal = null;
    else if (from === 'chef') {
        const c = G.chef;
        if (!c || !c.base) return false;
        G.goal = { from, base: c.base, need: { ...c.need } };
    } else if (from === 'salon') {
        const crit = salonCrit();
        if (!crit || crit.kind !== 'plant' || !FLAVOR_IDS.includes(crit.trait)) return false;
        G.goal = { from, base: null, need: { [crit.trait]: 5 }, crit: crit.id };
    } else return false;
    changed('lab');
    return true;
}
// le but tient-il encore ? (la commande du chef a pu changer, le Salon aussi)
function checkGoal() {
    const G = state.genetics,
        o = G.goal;
    if (!o) return false;
    const gone = o.from === 'chef' ? !G.chef || G.chef.base !== o.base : !G.salon || G.salon.crit !== o.crit;
    if (gone) G.goal = null;
    return gone;
}
export const goalOf = () => (state.genetics && state.genetics.goal) || null;
// de 0 à 1 : à quel point un génome s'approche du but
export function goalScore(g, goal = goalOf()) {
    if (!goal || !g) return 0;
    const keys = Object.keys(goal.need);
    const tot = keys.reduce((a, k) => a + goal.need[k], 0);
    const s = keys.reduce((a, k) => a + Math.min(traitOf(g, k), goal.need[k]), 0) / tot;
    return goal.base && g.form !== goal.base ? s * 0.5 : s;
}
const carried = (g, k) => Math.max(g.t[k][0][0], g.t[k][1][0]);
// le meilleur point de départ et le prochain croisement conseillé
export function goalPlan(goal = goalOf()) {
    if (!goal) return null;
    const keys = Object.keys(goal.need);
    const mine = varieties()
        .filter(v => !goal.base || v.g.form === goal.base)
        .sort((x, y) => goalScore(y.g, goal) - goalScore(x.g, goal) || stability(y.g) - stability(x.g));
    const best = mine[0];
    if (best && goalScore(best.g, goal) >= 1) return { done: best.id };
    const wild = Object.keys(FLAVORS).filter(id => ITEMS[id] && ITEMS[id].type === 'crop' && lvOk(ITEMS[id]) && storyOk(ITEMS[id]) && !ITEMS[id].island);
    const byTrait = k => [...wild].sort((x, y) => FLAVORS[y][FI(k)] - FLAVORS[x][FI(k)]);
    const start = best && goalScore(best.g, goal) > goalScore(wildPlant(goal.base || byTrait(keys[0])[0]), goal) ? best.id : goal.base || byTrait(keys[0])[0];
    const g = parentGenome(start);
    const missing = keys.filter(k => carried(g, k) < goal.need[k]);
    // toutes les bonnes versions sont là : il faut les rassembler en recroisant la plante avec elle-même
    if (!missing.length) return { a: start, b: start, self: true, aim: keys.find(k => traitOf(g, k) < goal.need[k]) };
    const k = missing[0];
    const donor = byTrait(k).find(id => id !== parentBase(start));
    return { a: start, b: donor, trait: k, aim: k };
}

// analyser : les versions cachées des gènes deviennent visibles
export function analyze(id, at) {
    const v = state.genetics.vars[id];
    const a = !v && state.animals.find(x => x.uid === id);
    const target = v || a;
    if (!labOpen() || !target || target.analyzed) return false;
    const cost = analyzeCost();
    if (state.money < cost) {
        toast(`Il faut ${fmt(cost)} pièces pour une analyse`, ['ui', 'coin']);
        sfx('error');
        return false;
    }
    spend(cost);
    target.analyzed = true;
    sfx('pop');
    burst(at, 'sparkle', 8);
    changed('lab');
    return true;
}

// une variété se fixe quand elle a assez de générations et que tous ses gènes sont identiques par paires
export const canFix = v => labOpen() && !v.fixed && v.gen >= GX.fixGen && stability(v.g) === 1;
export function fixVariety(id, name, at) {
    const v = state.genetics.vars[id];
    if (!v || !canFix(v)) return false;
    const n = String(name || '')
        .trim()
        .slice(0, 22);
    if (!n) {
        toast('Donnez-lui un nom !');
        return false;
    }
    v.fixed = true;
    v.name = n;
    v.fixedAt = now();
    state.stats.creations = (state.stats.creations || 0) + 1;
    sfx('level');
    buzz(40);
    burst(at, 'sparkle', 20);
    addXp(200 + scaleLvl() * 10, at);
    toast(`« ${n} » entre dans Mes créations !`, ['ui', 'trophy']);
    changed('lab');
    return true;
}

// 1.7 : les variétés sans intérêt (rien gagné, rien en stock, pas visées), proposées au compost
export function junkVarieties() {
    const G = state.genetics;
    const plan = goalPlan();
    const keep = new Set([...(plan ? [plan.a, plan.b, plan.done] : []), ...Object.values(G.prefer || {})]);
    return openVarieties().filter(
        v =>
            !keep.has(v.id) &&
            !v.g.halo &&
            !(G.stock[v.id] > 0) &&
            flavorGain(v.g) === 0 &&
            extraGain(v.g) === 0 &&
            (!goalOf() || goalScore(v.g) < 0.6) &&
            now() - (v.born || 0) > 10 * 60 * 1000,
    );
}
export function compostJunk() {
    const list = junkVarieties();
    list.forEach(v => discardVariety(v.id));
    if (list.length) {
        state.inventory.fertilizer = (state.inventory.fertilizer || 0) + list.length;
        toast(`${list.length} variété${list.length > 1 ? 's' : ''} au compost`, ['ui', 'flowers']);
    }
    return list.length;
}

export function discardVariety(id) {
    const G = state.genetics;
    const v = G.vars[id];
    if (!v || v.fixed) return false;
    delete G.vars[id];
    delete G.seeds[id];
    delete G.stock[id];
    if (G.prefer && G.prefer[v.base] === id) delete G.prefer[v.base];
    if (G.tool === id) G.tool = null;
    if (state.selectedTool === 'var' && !G.tool) state.selectedTool = 'hand';
    changed('lab');
    return true;
}

// 1.187 : supprimer une création fixée (variété ou race) en nettoyant catalogue, préférences et références
export function deleteVariety(id) {
    const G = state.genetics;
    const v = G && G.vars && G.vars[id];
    if (!v) return false;
    if ((G.crosses || []).some(c => c.a === id || c.b === id)) {
        toast('Cette variété est en cours de pollinisation', ['ui', 'flowers']);
        sfx('error');
        return false;
    }
    delete G.vars[id];
    delete G.seeds[id];
    delete G.stock[id];
    if (G.q) delete G.q[id];
    if (G.prefer && G.prefer[v.base] === id) delete G.prefer[v.base];
    if (G.tool === id) {
        G.tool = null;
        if (state.selectedTool === 'var') state.selectedTool = 'hand';
    }
    if (G.cat) {
        if (Array.isArray(G.cat.ids)) G.cat.ids = G.cat.ids.filter(x => x !== id);
        if (Array.isArray(G.cat.orders)) G.cat.orders = G.cat.orders.filter(o => o.vid !== id);
    }
    if (G.goal && G.goal.vid === id) G.goal = null;
    sfx('click');
    toast(`Variété « ${v.name || v.auto || id} » supprimée`, ['ui', 'flowers']);
    changed('lab');
    return true;
}

export function deleteRace(id) {
    const G = state.genetics;
    const r = G && G.races && G.races[id];
    if (!r) return false;
    delete G.races[id];
    if (Array.isArray(state.animals)) {
        for (const a of state.animals) if (a && a.race === id) a.race = null;
    }
    // nettoie les stocks de produits étiquetés par cette race
    const pref = `r:${id}:`;
    for (const k of Object.keys(G.stock || {})) if (k.startsWith(pref)) delete G.stock[k];
    if (G.q) for (const k of Object.keys(G.q)) if (k.startsWith(pref)) delete G.q[k];
    sfx('click');
    toast(`Race « ${r.name || id} » supprimée`, ['ui', 'trophy']);
    changed('lab');
    return true;
}

// racheter des graines / spores d'une variété fixée (conservatoire)
export const seedPrice = v => {
    const d = ITEMS[v.base] || {};
    const base = d.cost || Math.round((d.sell || 80) * 0.6);
    return Math.round(base * GX.seedPriceMult) || 50;
};
export function buyVarietySeeds(id, n = 5, at) {
    const v = state.genetics.vars[id];
    if (!v || !v.fixed || !seedbankOpen()) return false;
    const cost = seedPrice(v) * n;
    if (state.money < cost) {
        toast('Pas assez d’argent', ['ui', 'coin']);
        sfx('error');
        return false;
    }
    spend(cost);
    state.genetics.seeds[id] = (state.genetics.seeds[id] || 0) + n;
    sfx('buy');
    float(at, [`-${fmt(cost)}`, ['ui', 'coin']], 'bad', -14);
    return true;
}

// ---------------- au champ : semer et récolter une variété ----------------
// les gènes de culture jouent sur la pousse, la soif, la saison et le rendement
export const varGrowth = vid => {
    const v = state.genetics && state.genetics.vars[vid];
    return v ? (1 + (traitOf(v.g, 'speed') - 2) * GX.geneSpeed) / (1 + traitOf(v.g, 'late') * FX.lateTime) : 1;
};
// 1.48 : à l'oasis, une plante qui résiste à la soif boit moins (15 % par point au-dessus de 2)
export const varThirst = vid => {
    const v = vid && state.genetics && state.genetics.vars[vid];
    return v ? Math.max(0.4, Math.min(1.3, 1 - (traitOf(v.g, 'drought') - 2) * 0.15)) : 1;
};
// 1.51 : au Grand Nord, une plante rustique pousse mieux hors d'un poêle (20 % par point de rusticité au-dessus de 2)
export const varCold = vid => {
    const v = vid && state.genetics && state.genetics.vars[vid];
    return v ? Math.max(1, Math.min(1.8, 1 + (traitOf(v.g, 'hardy') - 2) * 0.2)) : 1;
};
export const varHardy = vid => {
    const v = state.genetics && state.genetics.vars[vid];
    return v ? 1 + Math.max(0, traitOf(v.g, 'hardy') - 2) * GX.geneHardy : 1;
};
export const varSelfWater = vid => {
    const v = state.genetics && state.genetics.vars[vid];
    return v ? Math.random() < Math.max(0, traitOf(v.g, 'drought') - 2) * GX.geneDrought : false;
};
export const varExtra = vid => {
    const v = state.genetics && state.genetics.vars[vid];
    if (!v) return 0;
    let n = Math.random() < Math.max(0, traitOf(v.g, 'yield') - 2) * GX.geneYield ? 1 : 0;
    if (Math.random() < traitOf(v.g, 'calibre') * FX.calibre) n++;
    return n;
};
// 1.22 : caractères discrets des plantes (un point = quelques pour cent)
const varTrait = (vid, k) => {
    const v = state.genetics && state.genetics.vars[vid];
    return v ? traitOf(v.g, k) : 0;
};
export const varRegrow = vid => Math.random() < varTrait(vid, 'regrow') * FX.regrow;
export const varPestGuard = vid => Math.random() < varTrait(vid, 'pest') * FX.pest;
// qualité : la maturation lente améliore les chances, le gros calibre les réduit un peu
export const varQuality = vid => varTrait(vid, 'late') * FX.lateQ - varTrait(vid, 'calibre') * FX.calibreQ;
export const animalPestGuard = a => Math.random() < animalTrait(a, 'health') * FX.health;
export const varLuck = vid => varTrait(vid, 'luck') * FX.luck;
// 1.62 : verger et contrées : Maturation lente et Calibre jouent sur la qualité, la Chance donne parfois de l'or
export function varRank(vid, x, r = Math.random()) {
    if (vid) x += varQuality(vid);
    if (vid && Math.random() < varLuck(vid) * 4) return 2;
    return r < x * 0.35 ? 2 : r < x ? 1 : 0;
}
// part du bonus de bon sol accordée à une variété sur un mauvais sol (0 à 0,75)
export const varSoilShare = vid => Math.min(1, varTrait(vid, 'soilfit') * FX.soilfit);
// bonus de vitesse de la docilité (par cœur) et de la sociabilité (selon les voisines de la même espèce, plafonné)
export const animalDocile = a => (a.love || 0) * animalTrait(a, 'docile') * FX.docile;
export const animalSocial = a => {
    const pts = animalTrait(a, 'social');
    if (!pts) return 0;
    const mates = state.animals.filter(b => b !== a && b.type === a.type && (b.p || 0) === (a.p || 0) && isAdult(b)).length;
    return Math.min(FX.socialCap, mates * pts * FX.social);
};
export const animalCurious = a => Math.random() < animalTrait(a, 'curious') * FX.curious;
export const animalFertile = (a, b) => ((animalTrait(a, 'fertile') + animalTrait(b, 'fertile')) / 2) * FX.fertile;
// une variété qui n'a rien de plus que son espèce (saveurs ou caractères discrets)
export const extraGain = g => EXTRA_PLANT.reduce((x, k) => x + Math.max(0, traitOf(g, k) - extraBase(k, g.form)), 0);

// prendre une graine de variété pour semer ; renvoie l'espèce à planter, ou null
export function takeVarSeed(vid) {
    const G = state.genetics;
    const v = G.vars[vid];
    if (!v || !(G.seeds[vid] > 0)) return null;
    G.seeds[vid]--;
    return v.base;
}

// 1.7 : semer sa variété par défaut. Quand on sème l'espèce, c'est la variété préférée qui pousse :
// avec ses graines s'il en reste, sinon (variété fixée et conservatoire) en payant la différence de prix.
export function setPrefer(vid) {
    const G = state.genetics,
        v = G.vars[vid];
    if (!v) return false;
    if (G.prefer[v.base] === vid) delete G.prefer[v.base];
    else G.prefer[v.base] = vid;
    return true;
}
export const preferOf = base => {
    const G = state.genetics;
    const vid = G && G.prefer && G.prefer[base];
    return vid && G.vars[vid] ? vid : null;
};
export function preferSeed(base) {
    const vid = preferOf(base);
    if (!vid) return null;
    const G = state.genetics,
        v = G.vars[vid];
    if (G.seeds[vid] > 0) {
        G.seeds[vid]--;
        return vid;
    }
    const extra = Math.max(0, seedPrice(v) - (ITEMS[base].cost || 0));
    if (v.fixed && seedbankOpen() && state.money >= extra) {
        spend(extra);
        return vid;
    }
    return null;
}
export const varTraitOf = (vid, k) => varTrait(vid, k);
export function canUseVarSeed(vid) {
    const G = state.genetics,
        v = G && G.vars[vid];
    if (!v) return false;
    return (G.seeds[vid] || 0) > 0 || (v.fixed && seedbankOpen() && state.money >= seedPrice(v));
}
export function useVarSeed(vid) {
    const G = state.genetics,
        v = G && G.vars[vid];
    if (!v) return false;
    if (G.seeds[vid] > 0) {
        G.seeds[vid]--;
        return true;
    }
    const cost = seedPrice(v);
    if (v.fixed && seedbankOpen() && state.money >= cost) {
        spend(cost);
        return true;
    }
    return false;
}

// une récolte de variété : ses produits gardent leur nom, et parfois une graine tombe
// 1.62 : rank = le rang de toute la récolte (0 à 4), ou un tableau [normal, argent, or, platine, diamant] (verger)
export function harvestVariety(vid, qty, rank = 0) {
    const G = state.genetics;
    const v = vdef(vid);
    if (!v) return;
    G.stock[vid] = (G.stock[vid] || 0) + qty;
    // 1.87 : le total récolté de la variété, par rang (pour sa fiche du livre)
    const h = (v.harv = v.harv || { n: 0, s: 0, g: 0, p: 0, d: 0 });
    h.n += qty;
    if (Array.isArray(rank)) for (let r = 1; r <= 4; r++) h[QK[r]] += rank[r] || 0;
    else if (rank > 0) h[QK[rank]] += qty;
    const vq = varQual(vid);
    if (Array.isArray(rank)) for (let r = 1; r <= 4; r++) vq[QK[r]] += rank[r] || 0;
    else if (rank > 0) vq[QK[rank]] += qty;
    if (v.kind !== 'race' && Math.random() < GX.seedDrop + varTrait(vid, 'seedy') * FX.seedy) G.seeds[vid] = (G.seeds[vid] || 0) + 1;
}

// ---------------- 1.62 : le rang des produits d'une variété ----------------
// genetics.q[vid] = { s, g, p, d } : combien de ses produits sont en argent, or, platine, diamant (le reste est normal).
// Ils font partie des rangs de l'espèce (state.quality) comme ses produits font partie du stock de l'espèce.
export const QK = [null, 's', 'g', 'p', 'd'];
export function varQual(vid) {
    const G = state.genetics;
    G.q = G.q || {};
    const q = (G.q[vid] = G.q[vid] || { s: 0, g: 0, p: 0, d: 0 });
    for (let r = 1; r <= 4; r++) q[QK[r]] = Math.max(0, q[QK[r]] || 0);
    return q;
}
export const varRanked = vid => [1, 2, 3, 4].reduce((a, r) => a + varQual(vid)[QK[r]], 0);
// combien d'unités de la variété à chaque rang : [normal, argent, or, platine, diamant]
export function varRanks(vid) {
    const G = state.genetics,
        q = varQual(vid);
    const out = [0, q.s, q.g, q.p, q.d];
    out[0] = Math.max(0, (G.stock[vid] || 0) - varRanked(vid));
    return out;
}
const varsOfBase = base => Object.keys(state.genetics.stock).filter(vid => vdef(vid) && vdef(vid).base === base && state.genetics.stock[vid] > 0);
// les unités de l'espèce qui ne sont d'aucune variété, à chaque rang
export function plainRanks(base) {
    const G = state.genetics,
        inv = state.inventory[base] || 0,
        q = state.quality[base] || {};
    const out = [0, q.s || 0, q.g || 0, q.p || 0, q.d || 0];
    out[0] = Math.max(0, inv - out[1] - out[2] - out[3] - out[4]);
    if (G) for (const vid of varsOfBase(base)) varRanks(vid).forEach((n, r) => (out[r] = Math.max(0, out[r] - n)));
    return out;
}
// retire n unités d'une variété (les plus hauts rangs d'abord si best, sinon les plus bas), de son stock, de ses rangs
// et de ceux de l'espèce ; renvoie [normal, argent, or, platine, diamant] pris. Le stock de l'espèce est laissé à l'appelant.
export function takeVarUnits(vid, n, best = false) {
    const G = state.genetics,
        v = vdef(vid);
    const got = [0, 0, 0, 0, 0];
    if (!v) return got;
    const have = varRanks(vid),
        vq = varQual(vid);
    const order = best ? [4, 3, 2, 1, 0] : [0, 1, 2, 3, 4];
    for (const r of order) {
        const t = Math.min(n, have[r]);
        if (!t) continue;
        n -= t;
        got[r] += t;
        G.stock[vid] -= t;
        if (r) {
            vq[QK[r]] -= t;
            const bq = state.quality[v.base];
            if (bq) bq[QK[r]] = Math.max(0, (bq[QK[r]] || 0) - t);
        }
    }
    return got;
}

// 1.63 : retire n unités d'un rang précis d'une variété (pour le coffre) ; l'espèce perd aussi ces rangs, pas son stock
export function takeVarRank(vid, r, n) {
    const G = state.genetics,
        v = vdef(vid);
    if (!v || n < 1 || varRanks(vid)[r] < n) return false;
    G.stock[vid] -= n;
    if (r) {
        varQual(vid)[QK[r]] -= n;
        const bq = qual(v.base);
        bq[QK[r]] = Math.max(0, bq[QK[r]] - n);
    }
    return true;
}
// et les rend (au retour du coffre)
export function giveVarRank(vid, r, n) {
    const G = state.genetics;
    if (!vdef(vid) || n < 1) return false;
    G.stock[vid] = (G.stock[vid] || 0) + n;
    if (r) varQual(vid)[QK[r]] += n;
    return true;
}
export const vdefMult = v => (!v ? 1 : v.kind === 'race' ? raceMult(v) : v.kind === 'honey' ? (HONEYS[v.honey] || { mult: 1 }).mult : varietyMult(v));

// des unités de variétés d'une espèce sont parties (vendues avec l'espèce) : got = [normal, argent, or, platine, diamant].
// Les moins bonnes variétés d'abord ; l'espèce a déjà perdu ces unités et ces rangs.
export function dropVarRanks(base, got) {
    const G = state.genetics;
    const list = varsOfBase(base).sort((x, y) => gainOf(x) - gainOf(y));
    const dropped = [];
    for (let r = 0; r <= 4; r++) {
        let left = got[r] || 0;
        for (const vid of list) {
            if (left <= 0) break;
            const t = Math.min(left, varRanks(vid)[r]);
            if (!t) continue;
            G.stock[vid] -= t;
            if (r) varQual(vid)[QK[r]] -= t;
            dropped.push([vid, r, t]);
            left -= t;
        }
    }
    return dropped;
}

// les produits de variété font partie du stock de l'espèce : quand le stock baisse, ils partent en dernier.
// 1.62 : même chose pour les rangs : une variété ne garde pas plus d'unités d'un rang que l'espèce n'en a.
export function clampVarieties() {
    const G = state.genetics;
    if (!G) return;
    const by = {};
    for (const [vid, n] of Object.entries(G.stock)) {
        const v = vdef(vid);
        if (!v || n <= 0) {
            delete G.stock[vid];
            if (G.q) delete G.q[vid];
            continue;
        }
        (by[v.base] = by[v.base] || []).push(vid);
    }
    if (G.q) for (const vid of Object.keys(G.q)) if (!(G.stock[vid] > 0)) delete G.q[vid];
    for (const [base, list] of Object.entries(by)) {
        clampQuality(base);
        // les moins bonnes d'abord
        list.sort((x, y) => gainOf(x) - gainOf(y));
        let over = list.reduce((a, vid) => a + G.stock[vid], 0) - (state.inventory[base] || 0);
        for (const vid of list) {
            if (over <= 0) break;
            const d = Math.min(over, G.stock[vid]);
            G.stock[vid] -= d;
            over -= d;
        }
        // une variété n'a pas plus d'unités classées que de produits (les plus bas rangs partent d'abord)
        for (const vid of list) {
            const vq = varQual(vid);
            let x = varRanked(vid) - Math.max(0, G.stock[vid]);
            for (let r = 1; r <= 4 && x > 0; r++) {
                const d = Math.min(x, vq[QK[r]]);
                vq[QK[r]] -= d;
                x -= d;
            }
        }
        const bq = state.quality[base] || {};
        // chaque rang : pas plus que l'espèce
        for (let r = 1; r <= 4; r++) {
            let o = list.reduce((a, vid) => a + varQual(vid)[QK[r]], 0) - (bq[QK[r]] || 0);
            for (const vid of list) {
                if (o <= 0) break;
                const vq = varQual(vid),
                    d = Math.min(o, vq[QK[r]]);
                vq[QK[r]] -= d;
                o -= d;
            }
        }
        // les unités normales : pas plus que les normales de l'espèce
        const baseNormal = Math.max(0, (state.inventory[base] || 0) - [1, 2, 3, 4].reduce((a, r) => a + (bq[QK[r]] || 0), 0));
        let o = list.reduce((a, vid) => a + varRanks(vid)[0], 0) - baseNormal;
        for (const vid of list) {
            if (o <= 0) break;
            const d = Math.min(o, varRanks(vid)[0]);
            G.stock[vid] -= d;
            o -= d;
        }
    }
}

// revendre des produits de variété, à prix d'or selon leur goût
export const varietyMult = v => Math.min(GX.varietySellCap, 1 + flavorGain(v.g) / GX.varietySellDiv + (v.g.halo ? 0.3 : 0));
export const varietyPrice = v => Math.round(unitPrice(v.base) * varietyMult(v));
// 1.62 : ce que rapporte tout le stock d'une variété, chaque unité au prix de son rang
export const varietyValue = v => varRanks(v.id).reduce((a, c, r) => a + Math.round(sortPrice(v) * QUALITY[r].mult) * c, 0);
// 1.67 : le prix d'une unité d'une variété (son goût), d'une race (ses gènes) ou d'un miel de fleur
export const sortPrice = v => (v && v.g && v.kind !== 'race' ? varietyPrice(v) : Math.round(unitPrice(v.base) * vdefMult(v)));
export function sellVariety(id, n, at) {
    clampVarieties();
    const G = state.genetics,
        v = vdef(id);
    n = Math.min(n, G.stock[id] || 0, state.inventory[v ? v.base : ''] || 0);
    if (!v || n <= 0) return 0;
    // 1.62 : chaque unité au prix de son rang ; les plus basses partent d'abord
    const got = takeVarUnits(id, n, false);
    const gain = got.reduce((a, c, r) => a + Math.round(sortPrice(v) * QUALITY[r].mult) * c, 0);
    state.inventory[v.base] -= n;
    state.income.market += gain;
    earn(gain, at);
    sfx('coin');
    toast(`${n} × ${varName(v).toLowerCase()} : ${fmt(gain)} pièces`, ['item', v.kind === 'honey' ? 'honey_' + v.honey : v.base]);
    return gain;
}

// ---------------- l'atelier : de meilleurs ingrédients font de meilleurs plats ----------------
// le goût qu'une recette recherche : les deux saveurs les plus fortes de ses plantes
export function recipeTaste(rid) {
    const r = RECIPES[rid];
    const sum = [0, 0, 0, 0, 0];
    let plants = 0;
    for (const k of Object.keys(r.ing))
        if (FLAVORS[k]) {
            plants++;
            FLAVORS[k].forEach((v, j) => (sum[j] += v));
        }
    if (!plants) return [];
    return FLAVOR_IDS.map((k, j) => [k, sum[j]])
        .filter(x => x[1] > 0)
        .sort((x, y) => y[1] - x[1])
        .slice(0, 2)
        .map(x => x[0]);
}

// 1.62 : ce qu'apporte une unité de variété : son goût, et son rang par-dessus (moitié du goût, plafonné au diamant)
export const varUnitPts = (r, gain) => (r ? Math.min(4, r + gain / 2) : gain);
// le plan des ingrédients d'une recette, sans rien prendre. Avec « meilleurs ingrédients d'abord » : les unités de variété
// qui apportent le plus, puis les plus hauts rangs de l'espèce. pick = { espèce: variété } impose une variété (vins de cépage).
// Renvoie { takes: [[espèce, variété|null, rang, n]], points, units, q, vars: { variété: n } }
export function planIngredients(rid, pick = null) {
    const r = RECIPES[rid];
    const G = state.genetics;
    const best = !!(G && G.bestFirst);
    const taste = recipeTaste(rid);
    const out = { takes: [], points: 0, units: 0, q: 0, vars: {} };
    if (!r) return out;
    if (G) clampVarieties();
    for (const [k, n] of Object.entries(r.ing)) {
        out.units += n;
        let left = n;
        const forced = pick && pick[k] && vdef(pick[k]) ? pick[k] : null;
        // 1.63 : aussi les produits d'une race (le lait d'une race fixée pour un fromage de race)
        if (G && (best || forced)) {
            const cands = [];
            // les produits de race ne servent que choisis (fromage de race) : on les garde pour ça
            for (const vid of forced ? [forced] : varsOfBase(k).filter(x => !vdef(x).kind || vdef(x).kind === 'plant')) {
                const gain = Math.min(QX.varCap, gainOf(vid, taste.length ? taste : FLAVOR_IDS));
                varRanks(vid).forEach((c, rk) => c > 0 && cands.push([vid, rk, c, varUnitPts(rk, gain)]));
            }
            cands.sort((x, y) => y[3] - x[3]);
            for (const [vid, rk, c, pts] of cands) {
                if (left <= 0) break;
                const t = Math.min(left, c);
                left -= t;
                out.points += t * pts;
                out.takes.push([k, vid, rk, t]);
                out.vars[vid] = (out.vars[vid] || 0) + t;
            }
        }
        if (best && left > 0) {
            const free = plainRanks(k);
            for (const rk of [4, 3, 2, 1]) {
                const t = Math.min(left, free[rk]);
                if (!t) continue;
                left -= t;
                out.points += t * rk;
                out.takes.push([k, null, rk, t]);
            }
        }
    }
    out.q = scoreTier(out.units ? out.points / out.units : 0);
    return out;
}

// prend les ingrédients d'une recette ; renvoie la qualité du lot (0 à 4)
export function takeIngredients(rid, pick = null) {
    return takeIngredientsFull(rid, pick).q;
}
// la même chose, avec les variétés utilisées (pour un vin de cépage)
export function takeIngredientsFull(rid, pick = null) {
    const r = RECIPES[rid];
    const pl = planIngredients(rid, pick);
    for (const [k, vid, rk, t] of pl.takes) {
        if (vid) {
            // les unités de ce rang précis
            const G = state.genetics,
                vq = varQual(vid);
            G.stock[vid] -= t;
            if (rk) {
                vq[QK[rk]] -= t;
                qual(k)[QK[rk]] -= t;
            }
        } else qual(k)[QK[rk]] -= t;
    }
    // 1.65 : les rangs ne dépassent jamais le stock, même sans recalage derrière (production en boucle)
    for (const [k, n] of Object.entries(r.ing)) {
        state.inventory[k] -= n;
        clampQuality(k);
    }
    return { q: pl.q, vars: pl.vars, takes: pl.takes };
}
// 1.299 : rend les ingrédients d'un lot annulé, chacun avec son rang et sa variété
export function giveIngredients(rid, takes) {
    for (const [k, n] of Object.entries(RECIPES[rid].ing)) state.inventory[k] = (state.inventory[k] || 0) + n;
    for (const [k, vid, rk, n] of takes) {
        backQuality(k, rk, n);
        if (vid) giveVarRank(vid, rk, n);
    }
}

export const scoreTier = score => (score >= QX.diamScore ? 4 : score >= QX.platScore ? 3 : score >= GX.goldScore ? 2 : score >= GX.silverScore ? 1 : 0);

// ce que donnerait un lot lancé maintenant, sans rien prendre : { q, d, p, g, s } (rang du lot, unités d'ingrédients de chaque qualité utilisées)
export function previewBatch(rid, pick = null) {
    const out = { q: 0, d: 0, p: 0, g: 0, s: 0 };
    const G = state.genetics;
    if (!RECIPES[rid] || !G || (!G.bestFirst && !pick)) return out;
    const pl = planIngredients(rid, pick);
    for (const [, , rk, t] of pl.takes) if (rk) out[QK[rk]] += t;
    out.q = pl.q;
    return out;
}

// ---------------- les bêtes ----------------
export const animalBase = (a, k) => (EXTRA_ANIMAL.includes(k) ? extraBase(k, a.type) : (ANIMAL_BASE[a.type] || [])[CORE_ANIMAL.indexOf(k)] || 2);
export const animalTrait = (a, k) => (a && a.g && a.g.t[k] ? traitOf(a.g, k) : animalBase(a, k));
export const animalSpeedGene = a => 1 + (animalTrait(a, 'speed') - 2) * 0.05;
export const animalYieldGene = a => Math.max(0, animalTrait(a, 'yield') - 2) * 0.05;
export const animalSaves = a => Math.random() < Math.max(0, animalTrait(a, 'appetite') - 2) * 0.07;
export const animalRobust = a => animalTrait(a, 'robust') >= 4;
// la qualité d'un produit dépend de la richesse, de la douceur et de l'arôme gagnés sur l'espèce
export function animalQuality(a) {
    const gain = ['rich', 'soft', 'aroma'].reduce((x, k) => x + Math.max(0, animalTrait(a, k) - animalBase(a, k)), 0);
    if (!gain) return 0;
    const r = Math.random();
    return r < gain * 0.08 ? 2 : r < gain * 0.2 ? 1 : 0;
}
export const animalGain = a => CORE_ANIMAL.reduce((x, k) => x + Math.max(0, animalTrait(a, k) - animalBase(a, k)), 0);

export const breedable = (a, b) => a && b && a !== b && a.type === b.type && isAdult(a) && isAdult(b) && !a.sick && !b.sick;
export const animalByUid = uid => state.animals.find(a => a.uid === uid);

// 1.230 : ce qu'on peut viser à l'étable : un caractère de l'espèce, ou une nouvelle robe
export const breedAims = type => [...CORE_ANIMAL, ...extraFor(type).filter(k => (EXTRA_SPECIES[k] || {})[type]), ...(type === 'horse' ? [] : ['robe'])];
export const aimName = k => (k === 'robe' ? 'Robe' : (ANIMAL_TRAITS.find(t => t.id === k) || { name: k }).name);
// le meilleur partenaire d'une bête : le plus fort sur le caractère visé, puis sur l'ensemble de ses gènes
export function bestMate(uid, aim = null) {
    const a = animalByUid(uid);
    if (!a) return null;
    const score = b => (aim === 'robe' ? (oddRobe(b.g) ? 100 : 0) : aim ? animalTrait(b, aim) * 100 : 0) + animalGain(b) * 2 + (b.love || 0) * 0.1;
    return state.animals.filter(b => breedable(a, b) && !breeding(b.uid)).sort((x, y) => score(y) - score(x))[0] || null;
}
// 1.264 : les dernières naissances encore à la ferme
export const lastBorn = () => (state.genetics.born || []).map(x => ({ ...x, a: animalByUid(x.uid) })).filter(x => x.a);
export const raceReady = () => state.animals.filter(a => isAdult(a) && canFixRace(a));

export function startBreed(ua, ub, at, aim = null) {
    const G = state.genetics;
    const a = animalByUid(ua),
        b = animalByUid(ub);
    if (!breedOpen() || G.breeds.length >= breedSlots() || !breedable(a, b) || breeding(ua) || breeding(ub)) return false;
    if (herdFull(a.type)) {
        toast(`${fullText(a.type)} : il faut une place pour le petit`, ['ui', 'flowers']);
        sfx('error');
        return false;
    }
    const cost = breedCost();
    if (state.money < cost) {
        toast(`Il faut ${fmt(cost)} pièces`, ['ui', 'coin']);
        sfx('error');
        return false;
    }
    spend(cost);
    G.breeds.push({ a: ua, b: ub, type: a.type, until: now() + GX.breedTime * 1000, ...(aim && breedAims(a.type).includes(aim) ? { aim } : {}) });
    sfx(a.type);
    burst(at, 'sparkle', 10);
    float(at, [`-${fmt(cost)}`, ['ui', 'coin']], 'bad', -14);
    tip('genetics');
    changed('lab');
    return true;
}

// la lignée (1.2) : parents et grands-parents, en petites fiches qui survivent à la vente des bêtes
const snapLooks = g =>
    g && g.l ? { l: JSON.parse(JSON.stringify(g.l)), halo: !!g.halo, coat: g.coat ? JSON.parse(JSON.stringify(g.coat)) : undefined } : null;
// 1.119 : les caractères visibles, un chiffre par gène (dans l'ordre de PLANT_IDS / ANIMAL_IDS)
export const traitKey = (g, ids) => (g && g.t ? ids.map(k => Math.min(9, g.t[k] ? express(g.t[k]) : 0)).join('') : undefined);
export function lineSnap(x, deep) {
    if (!x) return null;
    const isVar = !!x.kind;
    const s = isVar
        ? { n: varName(x), b: x.base, g: snapLooks(x.g), gen: x.gen || 0, k: traitKey(x.g, PLANT_IDS) }
        : x.t
          ? { n: x.name || x.n, t: x.t, g: x.g, gen: x.gen || 0, k: x.k }
          : { n: x.name, t: x.type, g: snapLooks(x.g), gen: x.gen || 0, u: x.uid, k: traitKey(x.g, ANIMAL_IDS) };
    if (s.k === undefined) delete s.k;
    if (deep && x.lin) s.lin = x.lin.map(y => y && { n: y.n, t: y.t, b: y.b, g: y.g, gen: y.gen, ...(y.k ? { k: y.k } : {}) });
    return s;
}
// une plante sauvage dans une lignée : son espèce, génération 0
const wildSnap = id => ({ n: ITEMS[id] ? ITEMS[id].name : id, b: id, g: null, gen: 0 });

// la naissance : un petit dont les gènes viennent des deux parents ; parfois des jumeaux (1.7)
export const breeding = uid => !!(state.genetics && state.genetics.breeds.some(b => b.a === uid || b.b === uid));
export const breedFree = () => breedOpen() && state.genetics.breeds.length < breedSlots();
export function breedTick() {
    const G = state.genetics;
    if (!G || !G.breeds || !G.breeds.length) return false;
    let ch = false;
    for (const c of [...G.breeds]) {
        if (now() < c.until || herdFull(c.type)) continue;
        G.breeds.splice(G.breeds.indexOf(c), 1);
        ch = true;
        const a = animalByUid(c.a),
            b = animalByUid(c.b);
        if (!a || !b) continue;
        const n = Math.random() < GX.twins + animalFertile(a, b) ? 2 : 1;
        const born = [];
        for (let j = 0; j < n && !herdFull(c.type); j++) born.push(birth(a, b, c.type, c.aim));
        if (!born.length) continue;
        const [baby] = born;
        // 1.264 : les dernières naissances, avec ce que chaque petit a gagné sur ses deux parents
        const top = Object.fromEntries(ANIMAL_IDS.map(k => [k, Math.max(animalTrait(a, k), animalTrait(b, k))]));
        G.born = [...born.map(x => ({ uid: x.uid, up: gainsOver(x.g, top, ANIMAL_IDS) })), ...(G.born || [])].slice(0, 4);
        const up = c.aim && c.aim !== 'robe' && animalTrait(baby, c.aim) > Math.max(animalTrait(a, c.aim), animalTrait(b, c.aim));
        const e = c.type === 'chicken' || c.type === 'cow' || c.type === 'goat' ? 'e' : '';
        toast(
            born.length > 1
                ? `Des jumeaux ! ${baby.name} et ${born[1].name} sont nés à l’étable de sélection`
                : `${baby.name} est né${e} à l’étable de sélection${up ? ` : ${aimName(c.aim).toLowerCase()} en progrès !` : baby.mut ? ' : une mutation !' : ''}`,
            ['animal', c.type],
        );
        sfx(c.type);
        addXp((60 + scaleLvl() * 5) * born.length);
    }
    return ch;
}
function birth(a, b, type, aim = null) {
    const G = state.genetics;
    const { g, mutated } = crossGenomes(a.g, b.g, breedMutationRate(), aim);
    const baby = newAnimal(type);
    baby.uid = 'a' + G.next++;
    baby.g = g;
    baby.gen = Math.max(a.gen || 0, b.gen || 0) + 1;
    baby.parents = [a.name, b.name];
    baby.lin = [lineSnap(a, true), lineSnap(b, true)];
    if (type === 'horse') studBorn(baby, a, b);
    if (mutated) baby.mut = true;
    if (a.race && a.race === b.race) baby.race = a.race;
    elvNe(baby, a, b);
    placeAnimal(baby);
    state.animals.push(baby);
    fait('selection');
    state.stats.births = (state.stats.births || 0) + 1;
    return baby;
}

// 1.7 : ce que les gènes d'une bête lui apportent, en mots simples
export function geneEffects(a) {
    if (!a || !a.g) return [];
    const up = k => Math.max(0, animalTrait(a, k) - animalBase(a, k));
    const out = [];
    const q = up('rich') + up('soft') + up('aroma');
    if (q) out.push(`produits de meilleure qualité (+${q})`);
    if (animalTrait(a, 'yield') > 2) out.push(`+${Math.round(animalYieldGene(a) * 100)} % de produits`);
    if (animalTrait(a, 'speed') > 2) out.push(`produit ${Math.round((animalSpeedGene(a) - 1) * 100)} % plus vite`);
    if (animalTrait(a, 'appetite') > 2) out.push(`mange moins (${Math.round((animalTrait(a, 'appetite') - 2) * 7)} % de repas offerts)`);
    if (animalRobust(a)) out.push('presque jamais malade');
    return out;
}

export const canFixRace = a => labOpen() && a && !a.race && (a.gen || 0) >= GX.fixGen && a.g && stability(a.g) === 1;
export function fixRace(uid, name, at) {
    const a = animalByUid(uid);
    if (!canFixRace(a)) return false;
    const n = String(name || '')
        .trim()
        .slice(0, 22);
    if (!n) return false;
    const G = state.genetics;
    const id = 'r' + G.next++;
    G.races[id] = { id, type: a.type, name: n, g: JSON.parse(JSON.stringify(a.g)), born: now() };
    a.race = id;
    state.stats.creations = (state.stats.creations || 0) + 1;
    sfx('level');
    buzz(40);
    burst(at, 'sparkle', 20);
    addXp(250 + scaleLvl() * 10, at);
    toast(`La race « ${n} » entre dans Mes créations !`, ['ui', 'trophy']);
    return true;
}
export const racePrice = r => Math.round(ANIMALS[r.type].cost * GX.babyPriceMult);
export function buyRaceBaby(rid, at) {
    const r = state.genetics.races[rid];
    if (!r || !seedbankOpen()) return false;
    if (herdFull(r.type)) {
        toast('Tous vos prés sont pleins', ['ui', 'flowers']);
        sfx('error');
        return false;
    }
    const cost = racePrice(r);
    if (state.money < cost) {
        toast('Pas assez d’argent', ['ui', 'coin']);
        sfx('error');
        return false;
    }
    spend(cost);
    const baby = newAnimal(r.type);
    baby.uid = 'a' + state.genetics.next++;
    baby.g = JSON.parse(JSON.stringify(r.g));
    baby.gen = GX.fixGen;
    baby.race = rid;
    placeAnimal(baby);
    state.animals.push(baby);
    sfx(r.type);
    float(at, [`-${fmt(cost)}`, ['ui', 'coin']], 'bad', -14);
    toast(`Un petit de la race « ${r.name} » arrive au pré`, ['animal', r.type]);
    return true;
}

// ---------------- commande de chef : un goût précis ----------------
// « un fruit sucré 4 et épicé 3 » : une variété de l'espèce, qui atteint ces saveurs
export function ensureChef() {
    const G = state.genetics;
    if (!plantLabOpen()) return false;
    const t = now();
    if (G.chef && t < G.chef.until) return false;
    if (G.chef && !G.chef.done && t >= G.chef.until) G.chef = { wait: t + 30 * 60 * 1000 };
    if (G.chef && G.chef.wait && t < G.chef.wait) return false;
    const pool = Object.keys(FLAVORS).filter(id => ITEMS[id].type === 'crop' && lvOk(ITEMS[id]) && !ITEMS[id].island && storyOk(ITEMS[id]));
    const base = pickRand(pool);
    const f = FLAVORS[base];
    const order = FLAVOR_IDS.map((k, j) => [k, f[j]]).sort((x, y) => y[1] - x[1]);
    const need = { [order[0][0]]: Math.min(5, order[0][1] + 1 + (Math.random() < 0.4 ? 1 : 0)) };
    if (Math.random() < 0.6) need[order[1][0]] = Math.min(5, order[1][1] + 1);
    G.chef = { base, need, qty: 5, gold: Math.round(ITEMS[base].sell * 5 * 9 + scaleLvl() * 200), until: t + GX.chefHours * 3600 * 1000 };
    return true;
}
export const chefMatches = v => {
    const c = state.genetics.chef;
    return !!(c && c.base && v.base === c.base && Object.entries(c.need).every(([k, n]) => traitOf(v.g, k) >= n));
};
export function deliverChef(vid, at) {
    const G = state.genetics,
        c = G.chef,
        v = G.vars[vid];
    clampVarieties();
    if (!c || !c.base || !v || !chefMatches(v) || (G.stock[vid] || 0) < c.qty) return false;
    takeVarUnits(vid, c.qty, false);
    state.inventory[v.base] -= c.qty;
    earn(c.gold, at);
    state.income.orders += c.gold;
    const mat = pickRand(RARE);
    state.inventory[mat] = (state.inventory[mat] || 0) + 2;
    addXp(150 + scaleLvl() * 8, at);
    G.chef = { wait: now() + 60 * 60 * 1000, done: true };
    if (G.goal && G.goal.from === 'chef') G.goal = null;
    sfx('level');
    burst(at, 'sparkle', 16);
    toast(`Le chef est ravi : ${fmt(c.gold)} pièces et ${qtyName(2, ITEMS[mat].name)}`, ['ui', 'star']);
    return true;
}

// ---------------- le Salon de l'agriculture ----------------
const salonSeed = t => Math.floor(t / SALON_PERIOD);
// 1.45.2 : l'ancien Salon devient le concours du potager (variétés seulement), ouvert avec le labo des plantes ;
// les bêtes, elles, vont au Comice agricole (comice.js)
const PLANT_CRITS = SALON_CRITERIA.filter(c => c.kind === 'plant');
export const potagerOpen = () => plantLabOpen();
export function ensureSalon() {
    if (!potagerOpen()) return false;
    const G = state.genetics;
    const t = now();
    const k = salonSeed(t);
    // 1.47.2 : un ancien Salon sur un critère de bête (cornes, robe, lait…) est remplacé tout de suite par un critère de plante
    const animalCrit = G.salon && !PLANT_CRITS.some(c => c.id === G.salon.crit);
    if (G.salon && G.salon.k === k && !animalCrit) return false;
    // l'ancien Salon se termine : on remet les prix
    if (G.salon && G.salon.entry && !G.salon.paid && !animalCrit) awardSalon(G.salon);
    const crit = PLANT_CRITS[k % PLANT_CRITS.length];
    const lvlBoost = Math.min(1.2, (state.level - GX.lvl) * 0.08);
    const rivals = RIVALS.slice(0, 3).map((r, j) => ({
        name: `${r.owner} · ${r.name}`,
        score: Math.round((2.8 + j * 0.6 + lvlBoost + Math.random() * 0.8) * 10) / 10,
    }));
    G.salon = { k, crit: crit.id, end: (k + 1) * SALON_PERIOD, rivals, entry: null, paid: false };
    return true;
}
export const salonCrit = () => SALON_CRITERIA.find(c => c.id === ((state.genetics && state.genetics.salon) || {}).crit);

// la note d'une création pour le critère du Salon
export function salonScore(crit, target) {
    if (!target) return 0;
    const g = target.g;
    if (crit.trait === 'looks') {
        const l = looksOf(g);
        // 1.22 : les apparences rares et les finitions comptent davantage
        const sz = l.size === 3 || (l.size === 6 && g.form) ? 2 : l.size === 2 || l.size === 5 ? 1 : 0;
        const s =
            sz +
            (l.color >= 9 ? 1.6 : l.color ? 1.2 : 0) +
            (l.pattern >= 8 ? 1.3 : l.pattern ? 1 : 0) +
            (l.finish ? 1.5 : 0) +
            (l.morph ? 1.3 : 0) +
            (l.halo ? 1.5 : 0);
        return Math.round(s * 10) / 10;
    }
    // cornes et toison : plus le trait est marqué, mieux c'est, puis la robustesse ou la douceur départagent
    if (crit.trait === 'horns') return featureOf(g, 'horns') >= 2 ? featureOf(g, 'horns') + traitOf(g, 'robust') / 2 : 0;
    if (crit.trait === 'coat') return featureOf(g, 'coat') ? 2 + featureOf(g, 'coat') + traitOf(g, 'soft') / 2 : traitOf(g, 'soft') / 2;
    return traitOf(g, crit.trait) + (g.halo ? 0.5 : 0);
}
export function salonCandidates() {
    const crit = salonCrit();
    if (!crit) return [];
    if (crit.kind === 'plant') return varieties().map(v => ({ id: v.id, name: varName(v), score: salonScore(crit, v) }));
    return state.animals
        .filter(
            a =>
                a.g &&
                (crit.id !== 'richMilk' || ['cow', 'goat', 'buffalo', 'donkey', 'ewe', 'yak'].includes(a.type)) &&
                (crit.id !== 'softWool' || ['sheep', 'alpaca', 'rabbit', 'mohairGoat'].includes(a.type)) &&
                (crit.trait !== 'horns' || FEATURES.horns.species.includes(a.type)) &&
                (crit.trait !== 'coat' || FEATURES.coat.species.includes(a.type)),
        )
        .map(a => ({ id: a.uid, name: a.name, score: salonScore(crit, a) }));
}
export function enterSalon(id) {
    const G = state.genetics;
    if (!G.salon || G.salon.paid) return false;
    const c = salonCandidates().find(x => x.id === id);
    if (!c) return false;
    G.salon.entry = c;
    sfx('pop');
    toast(`${c.name} est inscrite au concours du potager (note ${String(c.score).replace('.', ',')})`, ['ui', 'trophy']);
    return true;
}
export const salonRank = s => (s.entry ? 1 + s.rivals.filter(r => r.score > s.entry.score).length : 0);
function awardSalon(s) {
    s.paid = true;
    const r = salonRank(s);
    if (!r) return;
    const coins = Math.round(([0, 12000, 6000, 3000, 1000][r] * (1 + scaleLvl() * 0.05)) / 10) * 10;
    const G = state.genetics;
    const first = r === 1 && !G.salonWon[s.crit];
    const rub = r === 1 ? (first ? GX.salonFirstRuban : GX.salonRuban) : 0;
    if (r === 1) G.salonWon[s.crit] = (G.salonWon[s.crit] || 0) + 1;
    earn(Math.round(coins), null);
    state.prestige.rubans += rub;
    state.stats.salonWins = (state.stats.salonWins || 0) + (r === 1 ? 1 : 0);
    emit('salonResult', { rank: r, coins: Math.round(coins), rub });
}
export function salonTick() {
    const G = state.genetics;
    if (!G || !potagerOpen()) return false;
    if (G.salon && !G.salon.paid && now() >= G.salon.end) {
        if (G.salon.entry) awardSalon(G.salon);
        else G.salon.paid = true;
    }
    return ensureSalon();
}

// ---------------- la seconde de jeu ----------------
export function geneticsTick() {
    if (!state.genetics) return false;
    let ch = false;
    for (const c of state.genetics.crosses || [])
        if (now() >= c.until && !c.told) {
            c.told = true;
            toast('Le croisement est prêt : découvrez la portée au labo', ['ui', 'flowers']);
            ch = true;
        }
    if (checkGoal()) ch = true;
    if (breedTick()) ch = true;
    if (ensureChef()) ch = true;
    if (salonTick()) ch = true;
    return ch;
}

// renommer une variété ou une race (1.2)
const cleanName = name =>
    String(name || '')
        .trim()
        .slice(0, 22);
export function renameVariety(id, name) {
    const v = state.genetics && state.genetics.vars[id],
        n = cleanName(name);
    if (!v || !n) return false;
    v.name = n;
    toast(`Variété renommée : ${n}`, ['ui', 'pencil']);
    return true;
}
export function renameRace(id, name) {
    const r = state.genetics && state.genetics.races[id],
        n = cleanName(name);
    if (!r || !n) return false;
    r.name = n;
    toast(`Race renommée : ${n}`, ['ui', 'pencil']);
    return true;
}
